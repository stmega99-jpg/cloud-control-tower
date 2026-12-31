# Devpost text description

The sections below are the text for the submission form.

**Project name:** Cloud Control Tower

**Elevator pitch:** A 45-second booth game: you run a sky control tower, land the clean cloud agents, bounce the buggy ones, and fight for the leaderboard.

**Category:** Best Event Mini Game

**Try it:** https://stmega99-jpg.github.io/cloud-control-tower/
**Big screen:** https://stmega99-jpg.github.io/cloud-control-tower/spectator.html (open in a second window of the same browser)
**Code:** https://github.com/stmega99-jpg/cloud-control-tower

## Inspiration

A booth game has to be understood in a few seconds, end fast so the line keeps moving, and give people a reason to try again. The theme comes from how agent-assisted work feels: several agents come back at once, and a human decides what gets merged and what gets sent back.

## What it does

- Cloud agents fly down three lanes. A round blue cloud is clean work: press when it is inside the landing ring. A spiky red storm is a bug: press before it lands to throw it back.
- Gold clouds are rare and worth more. A combo multiplier grows every five clean actions (up to x4), and the sky gets faster every ten seconds.
- No reading is needed during play. Meaning comes from shape, color, motion and sound, and red and blue also differ in shape.
- One action per lane: three keys, or three touch areas. On a phone held in landscape both thumbs work at once, side bars included; held upright, a turning-phone icon asks for a turn.
- The result screen shows what to beat next, without words: an arrow, the points missing and the place they would buy. The leader gets a crown.
- A leaderboard with three initials, a second window for a big screen that follows the current round, and a hidden staff panel (target score, round length, sound, board reset and export).
- Runs from static files with no server code, no tracking and no accounts. After the first load it also reloads without a network.

## How we built it

Plain HTML, CSS and JavaScript ES modules with the Canvas 2D API and Web Audio. No framework, no build step, no runtime dependency. All art is drawn in code and all sound is synthesized.

The game was built in **JetBrains Air** inside **WebStorm 2026.3**. What each JetBrains tool did:

- **JetBrains Air** ran the agent sessions (Claude Agent, Codex and Junie) in parallel on one project.
- **Junie** built the attract demo, the staff panel and all of the sound.
- **WebStorm** held the project and Air in one window, and its built-in web server runs the game during development.

How the sessions fitted together:

- A shared rule file (`.junie/AGENTS.md`), a design (`docs/DESIGN.md`) and an interface contract (`docs/CONTRACT.md`) gave each part of the game its own folder.
- Three sessions then worked side by side in one working copy: the game core (Claude Agent), the leaderboard and spectator board (Codex), and attract mode, staff panel and sound (Junie).
- A fourth session integrated the parts, played the whole flow in a headless browser with the spectator window open, and fixed what it found.

The author chose the idea, set the difficulty and decided that the score never drops below zero. Fun was judged with bots, AI blind reviews and a little human playtesting.

## Challenges

- Parallel agents in one folder only work if ownership and interfaces are written down first. The integration pass still found real bugs that no single part showed: offline reload, touch audio, an accidental restart and a "today" board that could empty itself.
- A rule that is clear to its author is not clear to a first-time player. We later prototyped two different rule sets and had a separate agent judge them from a silent ten-second recording and screenshots. Neither passed, so neither shipped.

## Accomplishments

- A complete loop a stranger can walk up to: attract demo, countdown, play, result, initials, leaderboard, and back.
- Pure game logic without DOM access, covered by `node --test`.
- A repeatable check for new ideas: bots measure whether thinking beats button mashing, a blind reviewer reports what a player cannot see, and the idea is dropped if it fails.

## What we learned

Agents are fast at building, so the slow and valuable part is deciding what not to ship. Writing the pass condition before the test is what made that decision possible.

## What's next

Testing with more players in a booth-like setup.
