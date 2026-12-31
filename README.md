# Cloud Control Tower

A 45-second arcade game where you run a sky control tower: your cloud agents fly back on three lanes, you land the clean ones and bounce the buggy ones, and the booth leaderboard shows who runs the calmest tower.

**Play it:** https://stmega99-jpg.github.io/cloud-control-tower/ (big screen: [spectator board](https://stmega99-jpg.github.io/cloud-control-tower/spectator.html))

## How to run

There is no build step and nothing to install. The game uses ES modules, so open it through a web server, not as a `file://` page.

- **WebStorm built-in server:** open `index.html` in the editor and click a browser icon in its top-right corner.
- **GitHub Pages:** in the repository settings, open Pages and deploy from the `main` branch, folder `/ (root)`.

For the big screen, open `spectator.html` from the same address in a second window of the same browser.

After the first load the game also reloads without a network (a small service worker, `sw.js`, keeps a copy of the files).

Booth staff: `Shift`+`Ctrl`+`S` opens the settings panel (target score, round length, sound, board reset and export).

## Controls

| Lane | Keyboard | Mouse / touch |
|---|---|---|
| Left | `A`, `1` or `Left` | press the left third |
| Middle | `S`, `2` or `Down` | press the middle third |
| Right | `D`, `3` or `Right` | press the right third |

On a phone, play in landscape; the black side bars count for the outer lanes.

## At the booth

- The game starts an attract demo by itself and returns to it when nobody is playing.
- The leaderboard is stored in the browser of the booth machine. Nothing is sent anywhere.
- The target score to beat is 10,000 until staff change it.
- `Shift`+`Ctrl`+`S`: target score, round length, sound, board reset and export.

## Tests and tools

With Node.js installed, run `node --test`.

`node tools/make-video.mjs` (needs Chrome and ffmpeg) lets an automated player run the game and builds a draft demo video in `media/`. The tool is not part of the game.

## Documents

- [Game design](docs/DESIGN.md) and [shared contract](docs/CONTRACT.md)
- [Methodology](docs/submission/METHODOLOGY.md), [description text](docs/submission/DESCRIPTION.md), [video script](docs/submission/VIDEO-SCRIPT.md)
- [How the AI agents were used, with numbers](docs/AI_SHOWCASE.md)

## How JetBrains tools were used

All agent sessions (Claude Agent, Codex and Junie) ran in JetBrains Air inside WebStorm 2026.3, in parallel in the same folder. Times and co-author notes below come from the git history of 2026-12-31.

- **One shared brief.** The rules (`.junie/AGENTS.md`), the design and an interface contract (`docs/CONTRACT.md`) give each part of the game its own folder, so several agents can work in the same working copy.
- **Scaffold first.** A first commit set up the scene loop, the shared modules and stubs (co-authored by Claude Opus 5.6).
- **Three parts side by side**, committed between 00:28 and 00:47:
  - Game core and play scenes: commits co-authored by Claude Opus 5.6.
  - Leaderboard and spectator board: built by Codex.
  - Attract mode, staff panel and sound: commits co-authored by Junie.
- **Integration pass.** A Claude Agent session (Claude Sonnet 5.6) ran the tests, played the whole flow with the spectator window open in headless Chrome, fixed what it found and took the screenshots in `docs/screenshots/`.
- **Human decisions.** A human chose the game idea, playtested it, decided to keep the current difficulty, and set the score floor at 0.

## Screenshots

| | |
|---|---|
| ![Attract](docs/screenshots/attract.png) | ![Countdown](docs/screenshots/countdown.png) |
| ![Play](docs/screenshots/play.png) | ![Result](docs/screenshots/result.png) |
| ![Initials](docs/screenshots/initials.png) | ![Spectator board](docs/screenshots/spectator.png) |

## License

[MIT](LICENSE)
