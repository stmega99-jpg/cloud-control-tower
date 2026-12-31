# AI workflow log: build, measure, blind-judge, discard

Material for an article about how this game was made. All work described here happened on 2026-12-31. The two prototypes were never published; their numbers come from rerunning their bots on the local branches.

## The short version

A working booth game took about 40 minutes of parallel agent work. Two attempts to make it more interesting were then built, measured and thrown away, because they failed a test whose pass condition was written first. Neither replaced the published game, which was polished instead.

## 1. Build: four sessions, one folder

| Step | Who | What |
|---|---|---|
| 00:22 | Claude Agent | Scaffold: scene loop, shared modules, stubs, interface contract |
| 00:28-00:47 | Claude Agent, Codex, Junie, side by side | Game core; leaderboard and spectator board; attract mode, staff panel, sound |
| 01:04 | Claude Agent | Integration: full flow in headless Chrome with the spectator window open |

Times are from the git history. All sessions ran in JetBrains Air inside WebStorm 2026.3.

What made parallel work in one folder possible: one rule file every agent reads, one folder per session, and a written contract for scene interface, messages and storage.

What the integration pass still found, none of it visible inside a single part: the page did not reload offline, the attract demo used different art from the game, the "today" board could empty once the all-time board was full, touch devices did not unlock audio, and a late press could restart a round by accident.

## 2. The verdict nobody wanted

The first version worked and was judged "ordinary" by the author. The brief changed from "add features" to "change the play". Plans were written, and one agent was asked to attack them. A two-player co-op design lost in a paper test: one of the two roles had nothing to do for about two thirds of the round.

## 3. The method for new ideas

1. **Write the pass condition first.**
2. **Bots.** Pure rule modules with no DOM let scripts play thousands of rounds. A fixed habit (always do the same thing) must score far below a player who thinks.
3. **Blind review.** A fresh agent with no project context gets only a silent ten-second recording and stills with neutral file names. It says what the game is, what it cannot tell, and whether it would stop at a booth.
4. **Human playtest.**
5. **Fail means discard.** No moving the goalposts and re-reviewing.

The author could not judge how fun the game is, so bots and AI blind reviews stood in for that judgement, together with playtesting by a person. They are stand-ins: playtests with more players are what would settle it.

## 4. Attempt one: a radar over falling clouds

Rule: clouds hide their contents, a sweeping radar shows them for a moment, and merging an unread cloud is a gamble that raises a trust multiplier.

| Bot | Score, % of a sharp reader |
|---|---|
| Opens every sealed cloud | 35% |
| Merges every sealed cloud | 45% |

- Bots: the fixed habits lost clearly. But gambling on an unread cloud beat opening it by only about 2% for a sharp reader and 7% for an average one.
- Human playtest of the first build: could not understand what was going on.
- After reworking the first ten seconds to teach by play, the blind reviewer understood the basic rules, saw no gamble, missed the second-screen idea and would not stop.
- **Failed.**

## 5. Attempt two: trust or verify

Rule: no falling and no timer. Clue bars say how many bugs a group of parcels holds. Open a parcel for one star, or stamp it unopened for three.

| Bot (2000 games) | Stars after the lesson, % of a full reader |
|---|---|
| Combines clues and weighs the stake | 100% |
| Combines clues, stamps only when sure | 97% |
| Reads one clue at a time | 80% |
| Ignores clues, minds the stake | 66% |
| Always opens | 50% |
| Coin flip | 45% |
| Always stamps | 32% |
| Somebody in the crowd shouts every answer | 109% |

- Bots: **passed.** Reading clues clearly beat every habit. The same table also showed two weak spots: the gamble was worth only about 3% and the crowd could add only about 9%.
- Blind review: both reviewers put "open it or gamble on it" into their one-line description, which attempt one never achieved. But the stakes were a guess, the clue icons were too small and seemed to change meaning after a reveal, and both said they would not stop.
- **Failed.** The work returned to the published game.

## 6. What went wrong in the process itself

- One blind reviewer reported that it had opened the stills before answering the question meant for the recording alone. A second reviewer was run with the recording only. Protocol breaches are only visible if the reviewer is asked to report them.
- A multi-line edit failed silently on Windows line endings, so one bot table was briefly stale. Rerun the numbers after confirming the change is really in the file.
- Bots measure whether thinking pays. They say nothing about whether a stranger wants to think. That needed the blind review.

## 7. What this is good for

Agents make building cheap, which makes it tempting to ship whatever was built. A pass condition written in advance, a reviewer with no context and a branch that can be abandoned cost little and keep that from happening.

## 8. Back to the published game: measure, then polish

The same scripting approach was used on the game that stayed. A script played 600 rounds per setting and player skill before any number was changed.

| Good player | Before | After |
|---|---|---|
| Clouds on screen, average | 1.7 | 2.4 |
| Time with one cloud or none | 37% | 16% |
| Score earned in first / middle / last 15 s | 12% / 36% / 52% | 18% / 38% / 44% |
| Presses per second, first / middle / last 15 s | 0.90 / 1.41 / 1.88 | 1.23 / 1.68 / 1.95 |

The difficulty had been called right, so the change is mostly in the quiet opening and the end stays close to what it was. The author accepted the busier opening; it has not been tested with other players. The default target score was then set to 10,000, which about 40% of simulated average players and 99% of good ones pass.
