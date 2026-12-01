# Mirroring added games to the artifact db (design, not built)

Status: proposal. Nothing here is implemented yet. It covers games the twin adds at runtime. The bundled `GAMES` table is not covered.

## Problem

Games the twin adds at runtime live only in the browser that added them:

| Writer | Code | Where the rows go |
|---|---|---|
| Add games (pasted PGN) | block70 `parsePgns` → `addRows` | `localStorage["twincoach-added"]` |
| Pull new games (Lichess, chess.com) | block83 `pullAll` | same store; cursors in `localStorage["twincoach-pull"]` |
| Coach inbox | block76 `pull` reads db `import/queue` | same store, capped at the last 3000 |

At load, block70 runs `addRows(lj("twincoach-added", []))`, which unions the rows into `GAMES` by id.

A second device, a cleared browser, or a fresh artifact view starts without those games. It also starts without the pull cursors, so it re-fetches from the oldest cursor.

The db is already reachable (`window.claude.use("db")`), but it is only used for one-off documents:
- `export/latest`: a snapshot the twin writes;
- `import/queue`: written by the coach session, read by the twin;
- `daily/current`: read by the twin.

## Goal

Every game added on any device ends up in every device's twin:
- Writes mirror the local store to the db.
- Loads merge the db into the local store.
- No game is ever lost to a concurrent write.
- With no db (a plain static view), behaviour is exactly as today.

## Data model

A row stays as it is: the `GAMES` array `[id, date, col, res, term, tc, opening, oppElo, myElo, …, sans, opp_name]`.
- `id` is `"a" + hash(date + white + black + sans.length)` (block70 `hash`), so the same game parsed twice gets the same id.
- Rows describe finished games and never change after they are written.

Store the rows sharded by month, as JSON strings. Every existing db document stores JSON as a string field (`json`), presumably because the store rejects nested arrays, and a row is an array.

```
added/index     {v:1, months:{"2026-11":{n:37, h:"k3x9a"}, ...}, cursors:{lichess:1764460800000, chesscom:"2026-11"}, t:ISO}
added/2026-11   {v:1, json:"{\"aq81x\":[...row...], ...}", n:37, t:ISO}
```

- **Shard key:** the row's `date` (`YYYY.MM.DD`) gives `YYYY-MM`. A month of rapid games (around 100 rows of 0.5–0.8 KB) is under 100 KB.
- **`h`:** a hash of the month's sorted ids. A load fetches only the months whose `h` differs from the local value.
- **`cursors`:** each provider's furthest pull point, so a new device does not re-pull from scratch.

## Merge rule

The rows form a grow-only set keyed by id:

- **Union** of local and remote rows, by `id`. A secondary key, `date + "|" + sans` (what block83 `seen()` already uses), catches the same game written under two ids. In that case keep the lexicographically smaller id, so every device makes the same choice.
- **Same id, different row** shouldn't happen. If it does, keep the row whose JSON sorts higher. The rule only has to be deterministic, not smart, so every device converges on the same row.
- **Cursors** merge by taking the maximum per provider.
- **Deletes:** there is no delete in the UI today, so none are needed. If one is added later, use tombstones (`{id: {del: ISO}}`), which win over rows, rather than removing keys.

Union is commutative, associative and idempotent. The order in which devices write therefore doesn't matter, as long as no write drops another device's rows. The write path below makes sure of that.

## Load path (merge-on-load)

This runs about 2.5 s after load, alongside the coach inbox pull:

1. `db.doc("added/index").get()`. If there is no db, or the call fails, stop. That is today's behaviour.
2. For each month where the remote `h` differs from the local month's hash, `get` the month doc and `JSON.parse` its `json`. **On a parse error, skip that month and mark it "do not write"**. A month the twin can't read must never be overwritten, or its rows would be lost.
3. Union the remote rows into `localStorage["twincoach-added"]`, then call `window.__data.add(newRows)` so `GAMES` updates without a reload.
4. Merge the cursors into `twincoach-pull` by maximum.
5. If the local store has ids that are missing remotely (games added offline, or added before the mirror existed), schedule a write for those months.

The first run on a device with an existing local store is the migration step: step 5 uploads everything.

## Write path

This is triggered after any local add: paste, provider pull, or coach inbox. It is debounced by 3 s so that a pull of 100 games makes one write per month.

1. For each touched month, `get` the month doc (step 2 of the load path, with the same parse-error guard).
2. Union the local rows into it. If nothing changed, skip the month.
3. `set` the month doc, then update the index entry (`n`, `h`) and the cursors with the same read, union, `set` cycle.
4. **Verify:** `get` the month again. If any id written in step 3 is missing (another device's `set` landed in between), repeat from step 1, at most 3 times. Then leave it for the next load, whose step 5 will retry.

This assumes only `get` and `set`, the calls the code uses today. If the db offers transactions or a field-level merge, steps 1–4 collapse into one transactional update and the verify loop goes away. That is the first open question.

## Interaction with what exists

- **`import/queue`** stays the coach-to-twin channel. The twin never clears it, because it doesn't own it. Rows the inbox pulls go into the local store and then mirror like any other add.
- **The 3000-row cap** in block76 stays for localStorage. The db shards have no cap.
- **`export/latest`** is unchanged. It is a one-way snapshot for the coach session, not a sync channel.
- **Provider pulls** read the merged cursors, so after a pull on the phone, the desktop starts from where the phone stopped.

## Failure modes

| Case | Behaviour |
|---|---|
| No db (static view, outside the artifact) | No-op; local only, as today |
| db call rejects or times out | No-op for this load; retry on the next add or load |
| Month doc can't be parsed | Never written; the twin shows "Mirror: 2026-11 unreadable" in Study > Data |
| Concurrent writes from two devices | Verify loop, then the next load's step 5 |
| Doc too large | Unknown limit (see open questions); if it is under ~100 KB, shard by ISO week instead of month |

## Privacy

Rows hold opponent names and ratings. They stay in the artifact's own db, the same place `export/latest` already puts them. Nothing goes to any other service, and no game data goes in this repo (`data/private/` stays gitignored).

## How to test (when built)

Tests stub `window.claude.use` (see `CLAUDE.md`). The stub would return a fake db: `doc(path)` with `get`/`set` over a shared in-memory map, injected into two pages in one Playwright context.

1. Add on page A, reload page B: B has the games, and `GAMES` grows by the same count.
2. Both pages add different games within the same debounce window: after the verify loop, both month docs hold the union.
3. A month doc holding invalid JSON is never overwritten, and its rows are not lost locally.
4. No db (`use` resolves `null`): no errors, and the behaviour is identical to today's tests.
5. Cursors: a pull on A advances the cursor on B (max merge).

## Open questions

1. Does the artifact db support transactions or field-level merge on `set`? If so, use them and drop the verify loop.
2. What is the per-document size limit? It decides month vs week shards.
3. Should the mirror be opt-in at first (`localStorage["twincoach-mirror"] = "1"`) until it has run on Mike's phone and desktop for a week?
4. Should spar records (`twincoach-spars`) and puzzle progress (`twincoach-pz`) use the same mechanism later? Puzzle progress is not a grow-only set: ratings and streaks need last-writer-wins per field, so they need a different merge rule.
