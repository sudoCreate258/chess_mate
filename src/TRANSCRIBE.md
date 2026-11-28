# Transcription protocol (read fully before starting)

Goal: turn chess screenshots (chess.com / lichess analysis screens, taken on the user's phone/tablet) into
machine-verified game records. A game is only accepted when it REPLAYS LEGALLY through chesslite.

Tools (already written, do not modify):  /tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/
  python3 -I check_game.py games_or_raw/xyz.json     -> replays, shows first illegal ply + all legal moves + flags
Always run python with -I.  No internet, no pip.  Do NOT try to install anything.  No chess engine exists.

## Step 1. Look at every image in your list (Read tool on each path). Group screenshots into games.
A game usually spans several screenshots: the move-list pane scrolls, so one screenshot shows a window of moves
(often the board is the position at some move, the list is partially scrolled). Consecutive screenshots of the
same game overlap. Stitch the windows into ONE full move list from move 1 to the last move. Some screenshots are
variations (a line in parentheses, e.g. "(4... g6)") - those are engine/alternate lines, NOT the played game;
keep them out of `san`, record them in `variations_seen`.
Non-chess screenshots (astrology text, etc.): create a record with "not_a_game": true and one-line "overlay_text".

## Step 2. Reading the move list
- chess.com uses figurine notation: a piece ICON replaces N/B/R/Q/K (knight head = N, bishop mitre = B, rook tower = R,
  queen crown = Q, king cross = K). Pawn moves have no icon. Convert to standard SAN: Nf3, Bxe5, Qh5+, exd5, O-O.
- Lichess screens use letters/figurines too. "x" = capture. "+" check "#" mate. "=Q" promotion.
- Zero-vs-O: castling is O-O / O-O-O in output.
- Do not "complete" or "fix" moves from chess knowledge. Transcribe only what is printed. If a glyph is unreadable,
  record your best reading and list it in `uncertain`.
- Engine evals (e.g. "+0.32", "-4.12", "-M3") and platform annotations (lichess "Blunder. Qe4 was best") ARE data:
  record them in `evals_seen` / `platform_annotations` with the ply they belong to when determinable. Sign: positive
  favors White, negative favors Black (both sites).
- Arrows/circles drawn on the board in red/blue/green are the USER's own retroactive "better move" marks. Record
  from/to squares (and colour) in `user_marks`. Squares: read file letters/rank numbers from the board edges.
- Text overlays (black boxes with captions, videos/floating windows) are not chess; ignore, but note meaningful text.

## Step 3. Which side is the user?  The user ALWAYS views from the bottom of the board (their own side).
 - Bottom-left corner square label a1 / files read a b c d e f g h left-to-right along the bottom => user is WHITE.
 - Files along the bottom read h g f e d c b a (right-to-left) => board is flipped => user is BLACK.
 - On lichess game screens the username at the bottom is the user ("amirdalv13"); white pieces at the bottom => White.
Record `user_color` ("w"/"b") and `color_evidence`. If you cannot see the orientation, "unknown" (do not guess).

## Step 4. Result
Only from evidence on the screenshots: the last move being "#" (mover wins), a mate eval like "-M3" with the last
move, lichess result text, etc. A game that ends with no mate usually ended by resignation/time which the screenshot
does not show -> result "unknown" unless something shows it. `user_result` = "win"/"loss"/"draw"/"unknown" from the
user's perspective. Record `result_evidence`. The orchestrator will fill unknown results from the user's chat messages.

## Step 5. Write one JSON file per game to your output dir (given in your task), then validate
{
 "id": "<chunk>_<nn>",
 "source_images": ["/mnt/user-data/attachments/.../file.jpg", ...],
 "platform": "chess.com" | "lichess" | "unknown",
 "time_control": "15+10" | null,
 "opening_name": "as printed on screen or null",
 "user_color": "w"|"b"|"unknown", "color_evidence": "...",
 "user_result": "win"|"loss"|"draw"|"unknown", "result_evidence": "...",
 "opponent": null | "name",
 "san": ["e4","e5", ...],                 # FULL played game, plies in order, standard SAN
 "complete": true|false,                    # true = list reaches the end of the game as shown (mate or last visible move)
 "evals_seen": [{"ply": 29, "eval": "-5.75", "note": "engine line shown: 29...Re5 30.Bd3"}],
 "platform_annotations": [{"ply": 21, "text": "Blunder. Qe4 was best"}],
 "user_marks": [{"from":"d4","to":"d3","color":"red","note":"arrow on board at ply N position"}],
 "variations_seen": ["4...g6 5.Qf3 ..."],
 "overlay_text": null | "...",
 "uncertain": [{"ply": 12, "reason": "glyph unclear, N vs B"}],
 "not_a_game": false
}
Then run: python3 -I check_game.py <your json files>. If a game is ILLEGAL at ply k, the transcription (or your
stitching) is wrong at/before k: re-open the relevant image, compare with the legal-move list printed, correct, rerun.
Repeat until every game is OK. A game that cannot be made legal after honest re-reading: keep the longest legal
prefix in `san`, set `complete`:false and explain in `uncertain`. NEVER invent moves to make it legal.
Overlapping screenshots of the same game must produce ONE json file. If a game continues in screenshots that are
not in your list, set complete:false and say so (the orchestrator merges across chunks).

## Final report (your last message, <= 200 words)
List: number of games, per game: id, user_color, user_result, opening, plies, complete?, OK/ILLEGAL; and any
screenshots you could not place. No prose analysis of the chess.
