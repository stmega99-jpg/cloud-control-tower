# Cloud Control Tower — game design

## One line
A 45-second arcade game where you run a sky control tower: your cloud agents fly back on three lanes, you land the clean ones and bounce the buggy ones, and the booth leaderboard shows who runs the calmest tower.

## Why (for the write-up)
Booths need a game anyone understands in 5 seconds, that ends fast so the line moves, and that people replay to beat a score. The theme mirrors how JetBrains Air works: several agents run in parallel, and the human reviews what comes back and decides what to merge.

## Core loop (one round = 45 s)
- Three vertical lanes. Cloud agents fly down each lane toward a landing ring at the bottom.
- Blue cloud = clean work: round, soft shape. Press the lane exactly when it is inside the landing ring to LAND it.
  - Perfect window: +100, Good window: +50. Combo +1.
  - Pressing too early (blue still above the ring) = you rejected good work: -30, combo resets, small "puff" effect.
  - Letting a blue pass the ring = missed: combo resets.
- Red cloud = buggy work: jagged storm shape, small zigzag motion. Press its lane any time BEFORE it reaches the ring to BOUNCE it: +60, combo +1.
  - If a red reaches the ring = bug merged: -50, combo resets, short screen glitch + shake.
- Gold cloud (rare, from 15 s on): long shape; land it in the ring for +300.
- If two clouds are in one lane, a press acts on the lowest one.
- Combo multiplier: x1 (0-4), x2 (5-9), x3 (10-14), x4 (15+).
- The sky is busy from the start: usually two or three clouds are on screen.
- Difficulty ramps every 10 s: faster fall, more clouds, more reds, sometimes two lanes at once.
- Spawning is seeded per round so a round is fair but not identical.
- Score never goes below 0.

## Flow (scenes)
1. Attract mode (idle): auto-playing demo round with a ghost hand, top-5 board, "press any lane" pulse. Returns here after 20 s idle anywhere.
2. Countdown 3-2-1 (shapes, not words).
3. Play 45 s. HUD: score, combo, timer ring, target score line (if set).
4. Result: score count-up, best combo, rank on today's board, beat-the-target burst, and the points still missing to pass the next player (a crown for the leader).
5. Initials: 3 letters picked with the lane keys (left/right = change, middle = next). Skip after 10 s.
6. Back to attract.

## Booth features
- Local leaderboard (top 50) saved in the browser (localStorage). Today and All-time views.
- Spectator board: second window (spectator.html) for a big screen: live score of the current round, top 10, last 5 results. Updates through BroadcastChannel.
- Staff panel: opened with Shift+Ctrl+S. Set target score (10000 unless changed, blank for none) and its label icon, round length (default 45), sound on/off, reset today's board (with confirm), export board as JSON.
- Phones: landscape, both thumbs; the whole screen takes presses, including the side bars. Held upright, a turning-phone icon asks for a turn.
- Sound: short synth effects with Web Audio (no files). Mute button.

## Not in scope
Accounts, servers, online leaderboard, 3D, text dialogue, any brand logo.
