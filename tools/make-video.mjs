// Builds a draft of the demo video from the running game: node tools/make-video.mjs
// Needs Chrome and ffmpeg. Writes media/draft.mp4, media/captions.srt and media/shots/*.png.
// The script of the final video is docs/submission/VIDEO-SCRIPT.md.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, serve, sleep } from './browser.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'media');
const SHOTS = path.join(OUT, 'shots');
fs.mkdirSync(OUT, { recursive: true });
for (const name of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, name), { recursive: true, force: true }); // keep the folder: it may be open
fs.mkdirSync(SHOTS, { recursive: true });

const ffmpeg = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { cwd: OUT });
const duration = (file) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { cwd: OUT }));

const VIDEO = ['-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p'];
const AUDIO = ['-c:a', 'aac', '-ar', '48000', '-ac', '2'];
const SILENCE = ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'];

const segments = []; // { file, captions: [[from, to, text]] } with times inside the segment

function still(name, png, seconds, caption) {
  ffmpeg(['-loop', '1', '-i', png, ...SILENCE, '-t', String(seconds), ...VIDEO, ...AUDIO, `${name}.mp4`]);
  segments.push({ file: `${name}.mp4`, captions: [[0, seconds, caption]] });
}

const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function card(browser, name, title, lines, seconds, caption = '', style = '') {
  const html = `<body style="margin:0;width:1920px;height:1080px;display:flex;flex-direction:column;justify-content:center;align-items:center;
    background:linear-gradient(#0d1536,#1f2f73 60%,#5a4b9c);color:#f4f9ff;font:40px system-ui,'Segoe UI',sans-serif;text-align:center">
    <h1 style="font-size:96px;margin:0 0 40px">${esc(title)}</h1>
    ${lines.map((line) => `<div style="margin:${style ? 3 : 10}px 80px;white-space:pre;${style}">${esc(line)}</div>`).join('')}</body>`;
  const page = await browser.open(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  await page.shot(path.join(SHOTS, `${name}.png`));
  still(name, path.join(SHOTS, `${name}.png`), seconds, caption);
}

async function waitFor(page, scene, ms) {
  const end = Date.now() + ms;
  let now = '';
  while (Date.now() < end) {
    now = await page.evaluate('__demo.scene()');
    if (now === scene) return;
    await sleep(100);
  }
  throw new Error(`Waited for ${scene}, still in ${now}`);
}

async function saveRecording(page, name) {
  const size = await page.evaluate('__demo.stop()');
  const parts = [];
  const STEP = 3 * 1024 * 1024;
  for (let from = 0; from < size; from += STEP) parts.push(Buffer.from(await page.evaluate(`__demo.slice(${from}, ${STEP})`), 'base64'));
  fs.writeFileSync(path.join(OUT, `${name}.webm`), Buffer.concat(parts));
  ffmpeg(['-i', `${name}.webm`, ...VIDEO, ...AUDIO, `${name}.mp4`]);
  fs.rmSync(path.join(OUT, `${name}.webm`));
  return `${name}.mp4`;
}

const server = await serve(ROOT);
const browser = await launch();
try {
  const before = fs.readFileSync(path.join(ROOT, 'tools', 'demo-player.js'), 'utf8');
  const game = await browser.open(server.url, { before });
  // A target score and a few obviously made-up entries, so the boards are not empty.
  await game.evaluate(`localStorage.setItem('cc.config.v1', JSON.stringify({ targetScore: 15000 }));
    localStorage.setItem('cc.board.v1', JSON.stringify([['CPU', 26000, 60], ['BOT', 21500, 48], ['DEM', 8200, 18]]
      .map(([initials, score, bestCombo], i) => ({ initials, score, bestCombo, ts: Date.now() - 60000 * (i + 1) }))));
    location.reload()`);
  await sleep(1500);

  await card(browser, '01-title', 'Cloud Control Tower', ['A 45-second booth game', 'Footage below is played by an automated demo player'], 6);

  // Attract mode.
  await game.evaluate('__demo.record()');
  await sleep(5000);
  await game.shot(path.join(SHOTS, 'attract.png'));
  await sleep(7000);
  segments.push({ file: await saveRecording(game, '02-attract'), captions: [[0.5, 11.5, 'An idle screen teaches by showing. Any lane starts.']] });

  // One full round with the big screen open in a second window.
  const board = await browser.open(`${server.url}spectator.html`);
  await game.evaluate('__demo.record()');
  await sleep(600);
  await game.evaluate("__demo.press('KeyS')");
  await waitFor(game, 'countdown', 4000);
  await sleep(1000);
  await game.shot(path.join(SHOTS, 'countdown.png'));
  await waitFor(game, 'play', 8000);
  await game.evaluate('__demo.playing = true');
  await sleep(27000);
  await game.shot(path.join(SHOTS, 'play.png'));
  await waitFor(game, 'result', 30000);
  await game.evaluate('__demo.playing = false');
  await sleep(3500);
  await game.shot(path.join(SHOTS, 'result.png'));
  await game.evaluate("__demo.press('KeyS')");
  await waitFor(game, 'initials', 12000);
  await sleep(800);
  for (const code of ['KeyD', 'KeyD', 'KeyS', 'KeyD']) {
    await game.evaluate(`__demo.press('${code}')`);
    await sleep(350);
  }
  await game.shot(path.join(SHOTS, 'initials.png'));
  await game.evaluate("__demo.press('KeyS'); __demo.press('KeyS')");
  await waitFor(game, 'attract', 12000);
  await sleep(3000);
  segments.push({
    file: await saveRecording(game, '03-round'),
    captions: [
      [3.5, 13, 'Blue: press when it is inside the ring. Red: throw it back before it lands.'],
      [15, 27, 'A clean streak multiplies the score. The sky speeds up.'],
      [29, 40, 'Three lanes, one action each: keys or touch. No reading needed.'],
      [49, 57, 'Score, rank, and the points missing to pass the next player.'],
    ],
  });
  await board.shot(path.join(SHOTS, 'spectator.png'));

  // The big screen during another round, as a sequence of screenshots.
  await game.evaluate("__demo.press('KeyS')");
  await waitFor(game, 'play', 12000);
  await game.evaluate('__demo.playing = true');
  await sleep(8000);
  const frames = [];
  const started = Date.now();
  while (Date.now() - started < 12000) {
    const file = `frame-${String(frames.length).padStart(3, '0')}.png`;
    const at = Date.now();
    await board.shot(path.join(OUT, file));
    frames.push({ file, at });
    await sleep(120);
  }
  await board.shot(path.join(SHOTS, 'spectator-live.png'));
  const list = frames.map(({ file, at }, i) => `file '${file}'\nduration ${(((frames[i + 1]?.at ?? at + 250) - at) / 1000).toFixed(3)}`);
  fs.writeFileSync(path.join(OUT, 'frames.txt'), `${list.join('\n')}\n`);
  ffmpeg(['-f', 'concat', '-i', 'frames.txt', ...SILENCE, '-shortest', ...VIDEO, ...AUDIO, '04-spectator.mp4']);
  frames.forEach(({ file }) => fs.rmSync(path.join(OUT, file)));
  fs.rmSync(path.join(OUT, 'frames.txt'));
  segments.push({ file: '04-spectator.mp4', captions: [[0, 11.5, 'A second screen lets the crowd follow the round live.']] });

  // Staff panel (Shift+Ctrl+S).
  await game.evaluate('__demo.playing = false');
  await game.evaluate("window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS', key: 'S', ctrlKey: true, shiftKey: true, bubbles: true }))");
  await sleep(800);
  await game.shot(path.join(SHOTS, 'staff.png'));
  still('05-staff', path.join(SHOTS, 'staff.png'), 8, 'Staff set a target score and round length, and export the board.');

  // How it was built. Replace with a screen recording of JetBrains Air (see the video script).
  const log = execFileSync('git', ['log', '--reverse', '--format=%s%x09%(trailers:key=Co-authored-by,valueonly,separator=%x2C)', '46ff556'], { cwd: ROOT, encoding: 'utf8' });
  const rows = log.trim().split('\n').map((row) => {
    const [subject, by] = row.split('\t');
    const author = by ? by.replace(/\s*<[^>]*>/g, '') : 'Codex';
    return `${subject.slice(0, 52).padEnd(54)}${author.padEnd(18)}`;
  });
  await card(browser, '06-built', 'Built by parallel agents', ['JetBrains Air inside WebStorm 2026.3', '', ...rows], 12,
    'Claude Agent, Codex and Junie worked side by side, each in its own folder.', 'font:26px Consolas,monospace');
  await card(browser, '07-end', 'Cloud Control Tower', ['stmega99-jpg.github.io/cloud-control-tower', '', 'Original art and sound. No dependencies. Works offline after the first load.'], 8);

  const errors = [...game.errors, ...board.errors];
  if (errors.length) throw new Error(`Console errors:\n${errors.join('\n')}`);
} finally {
  await browser.close();
  server.close();
}

// Join the segments and burn in the captions.
const stamp = (seconds) => new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23).replace('.', ',');
const subtitles = [];
let offset = 0;
for (const { file, captions } of segments) {
  const length = duration(file);
  for (const [from, to, text] of captions) {
    if (text && from < length) subtitles.push(`${subtitles.length + 1}\n${stamp(offset + from)} --> ${stamp(offset + Math.min(to, length))}\n${text}\n`);
  }
  offset += length;
}
fs.writeFileSync(path.join(OUT, 'captions.srt'), subtitles.join('\n'));
fs.writeFileSync(path.join(OUT, 'list.txt'), segments.map(({ file }) => `file '${file}'`).join('\n'));
ffmpeg(['-f', 'concat', '-i', 'list.txt', '-c', 'copy', 'joined.mp4']);
ffmpeg(['-i', 'joined.mp4', '-vf', "subtitles=captions.srt:force_style='Fontsize=16,Outline=2,MarginV=6,Alignment=2'", ...VIDEO, '-c:a', 'copy', '-movflags', '+faststart', 'draft.mp4']);
fs.rmSync(path.join(OUT, 'list.txt'));
fs.rmSync(path.join(OUT, 'joined.mp4'));
console.log(`media/draft.mp4: ${duration('draft.mp4').toFixed(1)} s`);
