# Demo video script (target 2:20, hard limit 3:00)

English captions, no narration needed. Upload to YouTube as public or unlisted as the rules require.

`node tools/make-video.mjs` builds a draft from the running game into `media/draft.mp4` (needs Chrome and ffmpeg). The footage is played by an automated demo player and the draft says so on screen. Replace shots with real ones where marked.

| # | Time | Picture | Caption | Source |
|---|---|---|---|---|
| 1 | 0:00-0:06 | Title card | Cloud Control Tower: a 45-second booth game | draft |
| 2 | 0:06-0:18 | Attract mode | An idle screen that teaches by showing. Any lane starts. | draft |
| 3 | 0:18-1:05 | One full round: countdown and play | Blue: land it in the ring. Red: throw it back before it lands. / Streaks multiply your score. The sky speeds up. | draft; better: a person playing, filmed with hands visible |
| 4 | 1:05-1:18 | Result and initials | Score, rank, and the points missing to pass the next player. | draft |
| 5 | 1:18-1:32 | Spectator board during a round | A second screen for the crowd follows the round live. | draft |
| 6 | 1:32-1:42 | Staff panel | Staff set a target score and round length, and export the board. | draft |
| 7 | 1:42-2:00 | **JetBrains Air in WebStorm with the parallel sessions** | Built by parallel agents in JetBrains Air inside WebStorm: Claude Agent, Codex and Junie, each owning one folder. | **record by hand** (the draft shows the git history instead) |
| 8 | 2:00-2:12 | Tests running in the WebStorm terminal | Pure game logic is tested. Ideas had to beat bots and a blind review to ship. | **record by hand** (optional) |
| 9 | 2:12-2:20 | End card | Play it in your browser. Original art and sound, no dependencies. | draft |

## Shots only a person can record

- **Air sessions (shot 7):** open Air in WebStorm, show the session list with the Claude Agent, Codex and Junie sessions, then scroll one of them. 15 seconds. Close anything that shows your name, email or other projects.
- **Tests (shot 8):** run `node --test` in the WebStorm terminal. 8 seconds.
- **A real player (shot 3, optional):** a phone held in landscape with both thumbs, or a laptop. Ask before filming anyone, and keep faces out.

Record with Windows `Win`+`Alt`+`R` (Game Bar) or any screen recorder.
