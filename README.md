# Cloud Control Tower

A 45-second arcade game where you run a sky control tower: your cloud agents fly back on three lanes, you land the clean ones and bounce the buggy ones, and the booth leaderboard shows who runs the calmest tower.

> Status: scaffold. The scenes are placeholders and the game itself is not built yet.

## How to run

There is no build step and nothing to install. The game uses ES modules, so open it through a web server, not as a `file://` page.

- **WebStorm built-in server:** open `index.html` in the editor and click a browser icon in its top-right corner.
- **GitHub Pages:** in the repository settings, open Pages and deploy from the `main` branch, folder `/ (root)`.

For the big screen, open `spectator.html` from the same address in a second window of the same browser.

## Controls

| Lane | Keyboard | Mouse / touch |
|---|---|---|
| Left | `A`, `1` or `Left` | press the left third |
| Middle | `S`, `2` or `Down` | press the middle third |
| Right | `D`, `3` or `Right` | press the right third |

## Tests

With Node.js installed, run `node --test`.

## How JetBrains tools were used

## License

[MIT](LICENSE)
