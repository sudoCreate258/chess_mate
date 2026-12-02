# Twin Coach roadmap, by use case
Status: done / next / blocked (on what) / idea.

## 1. Get my games in
- done: Pull new games (Lichess amirdalv13, chess.com amirdalv13_chess), PGN import with dedup.
- blocked (needs the status line from a real phone, Study -> Data -> Pull new games): auto-pull on open; db mirror of added games with merge-on-load (design in docs/db-mirror.md).
- idea: provider registry beyond phase 0; PGN library providers.

## 2. Review a game, one moment at a time
- done: Twin coach persona reads live game counts.
- next: pulled games may lack blunder fields (rows 9-11): check and backfill with a targeted engine pass.
- idea: store each moment's answer so dissections resume where they stopped.

## 3. Daily drills (the weekly periodization)
- done: Drill now, Queen scan, Prophylaxis and Opening-drill hints, Wednesday puzzles, puzzle "What did the last move give up?" line, Pins and Removes the defender filters.
- next: a pin check inside Queen scan.
- idea: the 70/30 games-to-puzzles ratio shown on Today's targets, with a warning when puzzles overtake games.

## 4. Track weaknesses
- done: baseline of verified weak spots (twincoach-baseline).
- next: log chess.com advanced stats (tactics themes, endgames) into the Twin; fix the Games page "left synopsis counts 138" text; settle how draws are counted (persona lists draws separately, Study's Record counts them as losses).
- idea: Probe tab for the cognitive-load gauge.

## 5. Platform
- done: deterministic offline tests with real assertions on key flows; phone focus layout; desktop two-column layout.
- next: remove the 3.5 s load-time banner shift (banner is now below the board; confirm); startup profiling (~3 s main-thread task).
- idea: block consolidation.

Open decision: none.
