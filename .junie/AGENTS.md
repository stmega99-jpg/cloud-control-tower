# Cloud Control Tower — rules for every coding agent (Junie, Claude Agent, others in JetBrains Air)

## What we are building
A 45-second booth mini game for the Cloud9 x JetBrains "Sky's The Limit" Hackathon 2026, Category 3 (Event Mini Game).
Full spec: docs/DESIGN.md. Shared interfaces: docs/CONTRACT.md. Do not change CONTRACT.md without saying so in your final message.

## Hard rules
- Plain HTML + CSS + JavaScript ES modules. No build step, no framework, no npm runtime dependency. Must run by opening index.html through WebStorm's built-in server or any static host (GitHub Pages).
- Works fully offline after first load. No network calls, no external CDNs, no analytics, no personal data collection.
- All art is original and drawn in code (Canvas 2D / CSS / SVG). No logos or names of Cloud9, JetBrains, Riot or any other brand inside the game. No third-party images, fonts or music.
- The player never has to read text during play. Meaning comes from shape, color, motion and sound. Red/blue must also differ in shape (color-blind safe).
- Target 1920x1080 logical canvas, scaled to fit any screen; 60 fps on a normal laptop.
- Input: keyboard (A/S/D, 1/2/3, Left/Down/Right) and pointer/touch on a lane. One action per lane.
- Keep pure game logic (scoring, timing, spawning) in modules without DOM access so it can be tested with `node --test` if Node is available.
- Stay inside your assigned folder (see docs/CONTRACT.md "Ownership"). If you must touch a shared file, keep the change minimal and list it.
- Commit small, with clear English messages. Do not rewrite git history.
- Do the steps you can do yourself (create files, run tests, take screenshots, run git). Only hand a step to the human when it truly needs them.

## Definition of done for any task
- The page loads with no console errors.
- Your part works end to end in the browser, checked by you.
- Tests for pure logic pass (if Node exists).
- Final message lists: what you built, files changed, how you checked it, anything not done.
