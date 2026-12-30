# Cloud Control Tower

A 45-second arcade game where you run a sky control tower: your cloud agents fly back on three lanes, you land the clean ones and bounce the buggy ones, and the booth leaderboard shows who runs the calmest tower.

> Status: playable end to end. Open items are marked TODO below.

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

## Tests

With Node.js installed, run `node --test`.

## How JetBrains tools were used

Draft, based on the git history of 2026-12-31 and the files in this repository.

- **One shared brief.** The rules (`.junie/AGENTS.md`), the design and an interface contract (`docs/CONTRACT.md`) give each part of the game its own folder, so several agents can work in the same working copy.
- **Scaffold first.** A first commit set up the scene loop, the shared modules and stubs (co-authored by Claude Opus 5.6).
- **Three parts side by side**, committed between 00:28 and 00:47 (UTC+9):
  - Game core and play scenes: commits co-authored by Claude Opus 5.6.
  - Leaderboard and spectator board: TODO confirm which agent (these commits have no co-author line).
  - Attract mode, staff panel and sound: commits co-authored by Junie.
- **Integration pass.** Claude Agent (Claude Sonnet 5.6) ran the tests, played the whole flow with the spectator window open in headless Chrome, fixed what it found and took the screenshots in `docs/screenshots/`.
- **IDE.** The repository holds a WebStorm project (`.idea/`). TODO: confirm that the agents ran in JetBrains Air and describe how they were launched.
- TODO: confirm what the team did by hand (design, review, merge decisions).

## Screenshots

| | |
|---|---|
| ![Attract](docs/screenshots/attract.png) | ![Countdown](docs/screenshots/countdown.png) |
| ![Play](docs/screenshots/play.png) | ![Result](docs/screenshots/result.png) |
| ![Initials](docs/screenshots/initials.png) | ![Spectator board](docs/screenshots/spectator.png) |

## License

[MIT](LICENSE)
