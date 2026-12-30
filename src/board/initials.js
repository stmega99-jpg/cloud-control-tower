import { addResult } from '../shared/storage.js';
import { drawSky } from './sky.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LIMIT = 10;
const INK = '#0b1c49';
const GOLD = '#ffda57';

function card(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, 32);
  g.fill();
}

function chevron(g, x, y, direction) {
  g.strokeStyle = '#fff';
  g.lineWidth = 15;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x, y - 25);
  g.lineTo(x + direction * 25, y);
  g.lineTo(x, y + 25);
  g.stroke();
}

function stroke(g, points) {
  g.strokeStyle = '#fff';
  g.lineWidth = 15;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  for (const [i, [x, y]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y);
  g.stroke();
}

// Go to the next letter.
function arrow(g, x, y) {
  stroke(g, [[x - 50, y], [x + 40, y]]);
  stroke(g, [[x + 12, y - 26], [x + 40, y], [x + 12, y + 26]]);
}

// Save.
function check(g, x, y) {
  stroke(g, [[x - 40, y], [x - 12, y + 26], [x + 40, y - 26]]);
}

export function createScene(ctx) {
  const { width, height } = ctx;
  let result, letters, slot, remaining, sky, finished;

  function finish() {
    if (finished) return;
    finished = true;
    const entry = { ...result, initials: letters.join('') };
    const rank = addResult(entry);
    ctx.bus.post({ type: 'result', ...entry, rank });
    ctx.bus.post({ type: 'boardChanged' });
    ctx.go('attract');
  }

  return {
    enter({ score, bestCombo }) {
      result = { score, bestCombo };
      finished = false;
      letters = ['A', 'A', 'A'];
      slot = 0;
      remaining = LIMIT;
    },
    update(dt) {
      remaining = Math.max(0, remaining - dt);
      if (remaining <= 1e-9) finish();
    },
    onLane(lane) {
      if (finished) return;
      if (lane === 1) {
        if (slot === letters.length - 1) return finish();
        slot++;
      } else {
        const index = ALPHABET.indexOf(letters[slot]) + lane - 1;
        letters[slot] = ALPHABET.at(index % ALPHABET.length);
      }
      ctx.audio.play('tick');
    },
    draw(g) {
      if (!sky) {
        sky = document.createElement('canvas');
        sky.width = width;
        sky.height = height;
        drawSky(sky.getContext('2d'), width, height);
      }
      g.drawImage(sky, 0, 0);
      const cx = width / 2;
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.fillStyle = GOLD;
      g.font = '900 46px Arial, sans-serif';
      g.fillText(`${result.score.toLocaleString('en-US')} PTS`, cx, 110);
      g.font = 'italic 900 102px "Arial Black", sans-serif';
      g.fillStyle = '#fff';
      g.fillText('ENTER INITIALS', cx, 226);

      for (const [i, letter] of letters.entries()) {
        const active = i === slot;
        const x = cx + (i - 1) * 340;
        const y = active ? 322 : 354;
        card(g, x - 134, y + 14, 268, 292, INK);
        card(g, x - 134, y, 268, 292, active ? GOLD : i < slot ? '#76f5dd' : '#eef6ff');
        g.fillStyle = i > slot ? '#7991be' : INK;
        g.font = '900 194px "Arial Black", sans-serif';
        g.fillText(letter, x, y + 154);
        if (active) {
          chevron(g, x - 156, y + 146, -1);
          chevron(g, x + 156, y + 146, 1);
        }
      }

      card(g, cx - 324, 746, 554, 22, INK);
      if (remaining > 0) card(g, cx - 324, 746, 554 * remaining / LIMIT, 22, GOLD);
      g.fillStyle = '#fff';
      g.font = 'bold 42px Arial, sans-serif';
      g.fillText(`${Math.ceil(remaining)}s`, cx + 294, 758);

      for (let i = 0; i < 3; i++) {
        const x = width * (i + 0.5) / 3;
        card(g, x - 228, 886, 456, 124, INK);
        card(g, x - 204, 906, 90, 84, i === 1 ? GOLD : '#e1edff');
        g.font = '900 50px Arial, sans-serif';
        g.fillStyle = INK;
        g.fillText('ASD'[i], x - 159, 951);
        if (i !== 1) chevron(g, x + 55, 948, i - 1);
        else if (slot < letters.length - 1) arrow(g, x + 55, 948);
        else check(g, x + 55, 948);
      }
    },
    onAnyKey() {},
    exit() { finished = true; },
  };
}
