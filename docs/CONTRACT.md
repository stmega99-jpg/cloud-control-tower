# Shared contract between parallel agents

## Folder layout and ownership
- index.html, src/main.js, src/shared/**  -> Session 0 (scaffold). Others touch only if needed, minimally.
- src/game/**                             -> Session A (game core)
- src/board/**, spectator.html            -> Session B (leaderboard + spectator board)
- src/booth/**                            -> Session C (attract mode, staff panel, sound)
- tests/**                                -> each session adds its own test file: tests/game.test.js, tests/board.test.js, tests/booth.test.js
- docs/AI_SHOWCASE.md                     -> written at the end

## Scene interface (src/main.js runs the loop)
Each scene module exports `createScene(ctx)` returning
`{ enter(params), update(dt), draw(g), onLane(laneIndex), onAnyKey(e), exit() }`.
`ctx` = `{ canvas, g, width:1920, height:1080, go(sceneName, params), config, bus, audio }`.
Scene names: "attract", "countdown", "play", "result", "initials".
Scene files (Session 0 creates a stub in each, so the loop runs from the first commit; the owner replaces it):
- src/game/countdown.js, src/game/play.js, src/game/result.js -> Session A
- src/board/initials.js -> Session B
- src/booth/attract.js -> Session C (its demo uses its own light animation, not the real game code)

## Audio (src/booth/audio.js, owner Session C)
Export `createAudio(config)` returning `{ play(name), setMuted(bool) }`. Names: "land", "perfect", "bounce", "merged", "miss", "combo", "tick", "start", "end". Session 0 creates a silent stub.

## Top board widget (src/board/widget.js, owner Session B)
Export `drawTopBoard(g, x, y, count)` for the attract scene. Session 0 creates a stub that draws nothing.

## Config (src/shared/config.js)
localStorage key "cc.config.v1":
`{ roundSeconds:45, targetScore:10000, targetIcon:"star", sound:true, attractIdleSeconds:20 }`
Export `loadConfig()`, `saveConfig(cfg)`, `DEFAULT_CONFIG`.

## Leaderboard storage (src/shared/storage.js)
localStorage key "cc.board.v1": array of `{ initials:"ABC", score:Number, bestCombo:Number, ts:Number }`, sorted by score desc. Kept: the all-time top 50 plus today's top 50 (so at most 100), so the Today view never empties when the all-time board is full.
Export `loadBoard()`, `addResult(entry)` (returns rank 1-based or null), `clearToday()`, `exportBoard()`.

## Bus (src/shared/bus.js)
BroadcastChannel name "cloud-control". Export `createBus()` returning `{ post(msg), on(type, fn) }`.
Messages:
- `{ type:"live", score, combo, timeLeft, phase }` (play scene, max 10 per second)
- `{ type:"result", initials, score, bestCombo, rank }`
- `{ type:"config", config }`
- `{ type:"boardChanged" }`

## Result handoff
play.exit -> go("result", { score, bestCombo, perfects, bounced, merged })
result -> go("initials", { score, bestCombo })
initials -> addResult(...) -> bus.post result + boardChanged -> go("attract")
