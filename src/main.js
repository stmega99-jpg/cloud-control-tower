import { loadConfig } from './shared/config.js';
import { createBus } from './shared/bus.js';
import { createAudio } from './booth/audio.js';
import { createScene as createAttract } from './booth/attract.js';
import { createScene as createCountdown } from './game/countdown.js';
import { createScene as createPlay } from './game/play.js';
import { createScene as createResult } from './game/result.js';
import { createScene as createInitials } from './board/initials.js';

const WIDTH = 1920;
const HEIGHT = 1080;
const LANES = 3;
const MAX_DT = 0.1; // seconds; a hidden tab pauses the game instead of jumping ahead

// Physical key codes, so the lanes stay side by side on any keyboard layout.
const KEY_TO_LANE = {
  KeyA: 0, KeyS: 1, KeyD: 2,
  Digit1: 0, Digit2: 1, Digit3: 2,
  Numpad1: 0, Numpad2: 1, Numpad3: 2,
  ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2,
};

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const config = loadConfig();
const bus = createBus();
const audio = createAudio(config);

const ctx = { canvas, g, width: WIDTH, height: HEIGHT, go, config, bus, audio };

const scenes = {
  attract: createAttract(ctx),
  countdown: createCountdown(ctx),
  play: createPlay(ctx),
  result: createResult(ctx),
  initials: createInitials(ctx),
};

let current = null;
let currentName = '';
let pending = null;
let lastFrame = performance.now();
let lastInput = lastFrame;

// The switch happens at the start of the next frame, so a scene can safely call
// go() from any of its own methods. Input is ignored until the switch is done.
function go(name, params = {}) {
  if (!Object.hasOwn(scenes, name)) throw new Error(`Unknown scene: ${name}`);
  pending = { name, params };
}

function applyPending() {
  if (!pending) return;
  const { name, params } = pending;
  current?.exit();
  pending = null; // a go() made inside exit() is dropped: the switch is already decided
  current = scenes[name];
  currentName = name;
  lastInput = performance.now(); // every scene gets a full idle period
  current.enter(params);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(Math.max((now - lastFrame) / 1000, 0), MAX_DT);
  lastFrame = now;

  if (currentName !== 'attract' && now - lastInput >= config.attractIdleSeconds * 1000) {
    go('attract');
  }
  applyPending();

  current.update(dt);
  g.save();
  g.clearRect(0, 0, WIDTH, HEIGHT);
  current.draw(g);
  g.restore();
}

function pressLane(lane) {
  if (current && !pending) current.onLane(lane);
}

window.addEventListener('keydown', (e) => {
  lastInput = performance.now();
  if (e.repeat || !current || pending) return;
  if (e.target instanceof Element && e.target.closest('input, select, textarea')) return;

  current.onAnyKey(e);

  // Shortcuts such as Shift+Ctrl+S must not press a lane.
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const lane = KEY_TO_LANE[e.code];
  if (lane === undefined) return;
  e.preventDefault();
  pressLane(lane);
});

// The whole window takes presses, so on a wide phone the black side bars count for
// the outer lanes and both thumbs can rest at the screen edges.
window.addEventListener('pointerdown', (e) => {
  lastInput = performance.now();
  const onGame = e.target === canvas || e.target === document.body || e.target === document.documentElement;
  if (e.button !== 0 || !onGame) return; // the staff panel keeps its own presses
  const rect = canvas.getBoundingClientRect();
  const lane = Math.floor(((e.clientX - rect.left) / rect.width) * LANES);
  pressLane(Math.min(Math.max(lane, 0), LANES - 1));
});

window.addEventListener('contextmenu', (e) => {
  if (e.target === canvas || e.target === document.body) e.preventDefault(); // long press
});

// Settings changed in another window. ctx.config stays the same object.
bus.on('config', (msg) => {
  Object.assign(config, msg.config);
  audio.setMuted(!config.sound);
});

// Lets the page reload without a network (see sw.js).
navigator.serviceWorker?.register('./sw.js').catch((err) => console.warn('Offline cache unavailable.', err));

go('attract');
requestAnimationFrame(frame);
