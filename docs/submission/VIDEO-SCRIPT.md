# Demo video script (target 2:00, hard limit 3:00)

English captions, no narration needed. Upload to YouTube with visibility set to **Public**, as the rules require.

`node tools/make-video.mjs` builds a draft from the running game into `media/draft.mp4` (needs Chrome and ffmpeg). The footage is played by an automated demo player and the draft says so on screen. Replace shots with real ones where marked.

| # | Time | Picture | Caption | Source |
|---|---|---|---|---|
| 1 | 0:00-0:06 | Title card | Cloud Control Tower: a 45-second booth game | draft |
| 2 | 0:06-0:18 | Attract mode | An idle screen that teaches by showing. Any lane starts. | draft |
| 3 | 0:18-1:07 | One full round: countdown and play | Blue: land it in the ring. Red: throw it back before it lands. / Streaks multiply your score. The sky speeds up. | draft; better: a person playing, filmed with hands visible |
| 4 | 1:07-1:17 | Result and initials | Score, rank, and the points missing to pass the next player. | draft |
| 5 | 1:17-1:29 | Spectator board during a round | A second screen for the crowd follows the round live. | draft |
| 6 | 1:29-1:37 | Staff panel | Staff set a target score and round length, and export the board. | draft |
| 7 | 1:37-1:54 | **JetBrains Air in WebStorm with the parallel sessions** | Built by parallel agents in JetBrains Air inside WebStorm: Claude Agent, Codex and Junie, each owning one folder. | **record by hand** (the draft shows the git history instead) |
| 8 | optional | Tests running in the WebStorm terminal | Pure game logic is tested. Ideas had to beat bots and a blind review to ship. | **record by hand** (not in the current cut) |
| 9 | 1:54-2:02 | End card | Play it in your browser. Original art and sound, no dependencies. | draft |

## Shots only a person can record

- **Air sessions (shot 7):** open Air in WebStorm, show the session list with the Claude Agent, Codex and Junie sessions, then scroll one of them. 15 seconds. Close anything private first.
- **Tests (shot 8):** run `node --test` in the WebStorm terminal. 8 seconds.
- **A real player (shot 3, optional):** a phone held in landscape with both thumbs, or a laptop. Ask before filming anyone, and keep faces out.

Record with Windows `Win`+`Alt`+`R` (Game Bar) or any screen recorder.
