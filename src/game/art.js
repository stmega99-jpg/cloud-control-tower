import { createRng } from './spawner.js';
import { GOOD_PX, LANES, PERFECT_PX, RING_Y } from './tuning.js';

export const HUD_H = 140;
export const FONT = 'system-ui, "Segoe UI", sans-serif';
export const COLORS = {
  blue: '#63c7ff', red: '#ff5a5f', gold: '#ffd24a', white: '#f4f9ff', panel: '#0a1230', dim: '#3a4a7d', gray: '#a9b4cc',
};
// Color of the combo for x1..x4.
export const COMBO_COLORS = ['#f4f9ff', '#7be0c3', '#ffd24a', '#ff9d5c'];

const TAU = Math.PI * 2;
const LANE_W = 1920 / LANES;
export const laneX = (lane) => LANE_W * (lane + 0.5);

function sprite(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  g.translate(width / 2, height / 2);
  paint(g);
  return canvas;
}

export function circle(g, x, y, r) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
}

function verticalGradient(g, from, to, ...stops) {
  const gradient = g.createLinearGradient(0, from, 0, to);
  stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color));
  return gradient;
}

// ---- Clouds -------------------------------------------------------------

function paintPuffs(g, puffs, outline, fill) {
  for (const [grow, style] of [[8, outline], [0, fill]]) {
    g.fillStyle = style;
    for (const [x, y, r] of puffs) {
      circle(g, x, y, r + grow);
      g.fill();
    }
  }
}

function paintFace(g, y, happy) {
  g.fillStyle = g.strokeStyle = '#10204a';
  g.lineWidth = 6;
  g.lineCap = 'round';
  for (const side of [-1, 1]) {
    circle(g, side * 24, y, 7);
    g.fill();
    if (!happy) {
      g.beginPath();
      g.moveTo(side * 38, y - 22);
      g.lineTo(side * 14, y - 12);
      g.stroke();
    }
  }
  g.beginPath();
  if (happy) g.arc(0, y + 8, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  else g.arc(0, y + 28, 13, 1.15 * Math.PI, 1.85 * Math.PI);
  g.stroke();
}

function paintBlue(g) {
  const puffs = [[-52, 14, 36], [52, 14, 36], [-22, -14, 42], [26, -12, 40], [0, 20, 42]];
  paintPuffs(g, puffs, '#1c5fa8', verticalGradient(g, -56, 62, '#ffffff', '#9bdcff', '#4fb4f5'));
  paintFace(g, 6, true);
}

function paintRed(g) {
  g.beginPath();
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU;
    const r = i % 2 === 0 ? 1 : 0.68;
    g.lineTo(Math.cos(a) * 100 * r, Math.sin(a) * 72 * r - 6);
  }
  g.closePath();
  g.lineJoin = 'miter';
  g.lineWidth = 10;
  g.strokeStyle = '#7a1230';
  g.stroke();
  g.fillStyle = verticalGradient(g, -76, 66, '#ff8f7a', '#ff4d57', '#c2214a');
  g.fill();
  // Lightning bolt
  g.beginPath();
  for (const [x, y] of [[8, 46], [-20, 80], [-2, 80], [-12, 112], [24, 70], [6, 70], [22, 46]]) g.lineTo(x, y);
  g.closePath();
  g.lineWidth = 6;
  g.stroke();
  g.fillStyle = '#ffe27a';
  g.fill();
  paintFace(g, -4, false);
}

function paintGold(g) {
  const puffs = [[-128, 10, 30], [-84, -4, 40], [-36, -12, 46], [20, -12, 46], [72, -4, 42], [124, 10, 30], [0, 12, 40]];
  paintPuffs(g, puffs, '#a8650b', verticalGradient(g, -58, 54, '#fffbe0', '#ffdc5e', '#ffb020'));
  paintFace(g, 2, true);
}

const clouds = {
  blue: sprite(240, 180, paintBlue),
  red: sprite(240, 260, paintRed),
  gold: sprite(360, 180, paintGold),
};

export function drawCloud(g, kind, x, y, { scale = 1, angle = 0, alpha = 1 } = {}) {
  const image = clouds[kind];
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(angle);
  g.scale(scale, scale);
  g.drawImage(image, -image.width / 2, -image.height / 2);
  g.restore();
}

// Horizontal wobble: a sharp zigzag for red, a slow sway for the others.
export function swayX(kind, age) {
  if (kind !== 'red') return Math.sin(age * 2) * 5;
  const phase = (age * 1.7 + 0.25) % 1;
  return (Math.abs(phase * 4 - 2) - 1) * 34;
}

// ---- Scenery ------------------------------------------------------------

let scenery = null;

function paintScenery(g) {
  g.translate(-960, -540);
  g.fillStyle = verticalGradient(g, 0, 1080, '#0d1536', '#1f2f73', '#5a4b9c', '#c9709a');
  g.fillRect(0, 0, 1920, 1080);
  const rng = createRng(7); // the same sky in every scene
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 110; i++) {
    g.globalAlpha = 0.15 + rng() * 0.5;
    circle(g, rng() * 1920, HUD_H + rng() ** 1.5 * 560, 1 + rng() * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  // Skyline of control towers
  g.fillStyle = '#141b45';
  for (let i = 0; i < 25; i++) {
    const h = 24 + rng() * 60;
    g.fillRect(i * 80, 1080 - h, 66, h);
  }
  for (let lane = 0; lane < LANES; lane++) {
    const x = laneX(lane);
    g.fillStyle = 'rgba(255,255,255,0.055)';
    g.fillRect(x - 190, HUD_H, 380, 1080 - HUD_H);
    g.fillStyle = 'rgba(255,255,255,0.28)';
    for (let y = HUD_H + 30; y < RING_Y - 130; y += 60) {
      circle(g, x - 190, y, 4);
      g.fill();
      circle(g, x + 190, y, 4);
      g.fill();
    }
  }
}

export function drawScenery(g) {
  scenery ??= sprite(1920, 1080, paintScenery);
  g.drawImage(scenery, 0, 0);
}

// press: 0..1 flash after a key press; ready: a cloud is inside the ring.
export function drawLane(g, lane, { press = 0, ready = false } = {}) {
  const x = laneX(lane);
  if (press > 0) {
    g.fillStyle = `rgba(255,255,255,${0.16 * press})`;
    g.fillRect(x - 190, HUD_H, 380, 1080 - HUD_H);
  }
  g.fillStyle = ready ? 'rgba(99,199,255,0.30)' : 'rgba(10,18,48,0.45)';
  circle(g, x, RING_Y, GOOD_PX);
  g.fill();
  g.strokeStyle = COLORS.white;
  g.lineWidth = ready ? 14 : 9;
  circle(g, x, RING_Y, GOOD_PX + press * 8);
  g.stroke();
  g.lineWidth = 4;
  g.globalAlpha *= 0.6;
  circle(g, x, RING_Y, PERFECT_PX);
  g.stroke();
  g.globalAlpha /= 0.6;
}

// ---- Icons and text -----------------------------------------------------

export function drawText(g, text, x, y, size, color = COLORS.white, align = 'center') {
  g.font = `800 ${size}px ${FONT}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(text, x, y);
}

const ICONS = {
  star(g) {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 1 : 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
  },
  heart(g) {
    g.moveTo(0, 0.9);
    g.bezierCurveTo(-1.6, -0.2, -0.8, -1.3, 0, -0.45);
    g.bezierCurveTo(0.8, -1.3, 1.6, -0.2, 0, 0.9);
  },
  crown(g) {
    for (const [x, y] of [[-1, 0.7], [-1, -0.6], [-0.45, 0], [0, -0.9], [0.45, 0], [1, -0.6], [1, 0.7]]) g.lineTo(x, y);
  },
  bolt(g) {
    for (const [x, y] of [[0.25, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.25, 1], [0.6, -0.2], [0.05, -0.2]]) g.lineTo(x, y);
  },
};

// Unknown names fall back to the star.
export function drawIcon(g, name, x, y, r, color) {
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  g.beginPath();
  (Object.hasOwn(ICONS, name) ? ICONS[name] : ICONS.star)(g);
  g.closePath();
  g.restore();
  g.fillStyle = color;
  g.fill();
}
