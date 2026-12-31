# Methodology

How Cloud Control Tower was designed, built and checked. The longer log, with numbers, is in [AI_SHOWCASE.md](../AI_SHOWCASE.md).

## The category challenge, and the answer

Category 3 asks for a mini game for an event booth. Each need of a booth was turned into a design rule:

| A booth needs | What the game does |
|---|---|
| Passers-by who understand it at a glance | The idle screen shows every move with a ghost hand and the real game art. Shape, color, motion and sound carry the rules, with no reading during play. |
| A line that keeps moving | A round lasts 45 seconds, initials are skipped after 10 seconds, and the screen returns to the demo when nobody plays. |
| A reason to play again | A leaderboard, a target score, and a result screen that shows the points missing to pass the next player. |
| Something for the crowd to watch | A second window for a big screen follows the round live. |
| Little work for staff | One hidden panel sets the target, round length and sound, and resets or exports the board. |
| Any machine, unreliable network | Static files in a browser, played by keys, mouse or touch. It reloads offline after the first load, and scores stay on the booth machine. |

## 1. Constraints first

The brief was written before any code, in files that every agent reads:

- `.junie/AGENTS.md`: no dependencies, no network calls, no personal data, original art only, no reading during play, pure logic tested with `node --test`.
- `docs/DESIGN.md`: the rules of the game and what is out of scope.
- `docs/CONTRACT.md`: folder ownership, scene interface, message and storage formats.

## 2. Parallel build in JetBrains Air

A scaffold commit set up the scene loop, shared modules and stubs. Three agent sessions then replaced their own stubs in the same working copy, inside WebStorm 2026.3: game core (Claude Agent), leaderboard and spectator board (Codex), attract mode, staff panel and sound (Junie).

## 3. Integration and verification

One session ran the tests and played the full flow in headless Chrome with a second spectator window, reading what each frame drew to decide when to press. It checked console errors, frame rate, offline reload and every input method (keys, mouse, touch).

## 4. Testing ideas before shipping them

For later rule changes, each idea had to pass gates written down in advance:

1. **Bots:** a player who thinks must score clearly more than fixed strategies.
2. **Blind review:** a separate agent sees only a silent ten-second recording and screenshots, then says what the game is, what it cannot tell, and whether it would stop at the booth.
3. **Human playtest.**

A failed idea stays on a local branch and the published game stays as it was.

## 5. Human decisions

The author chose the idea, kept the difficulty, set the score floor at zero and decided what to publish. Bots and AI blind reviews gave evidence for those decisions, together with playtesting by a person.

## Limits

- The bot and blind-review checks are stand-ins, not real players. A blind review by an AI shows what is unreadable, not what is fun.
- So far the only human playtests were the author's own, and none were at a real booth.
