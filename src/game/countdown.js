import { COLORS, circle, drawCloud, drawIcon, drawLane, drawScenery, laneX, swayX } from './art.js';
import { LANES, RING_Y } from './tuning.js';

const BEATS = 3;
const BEAT_SECONDS = 0.8;

// 3-2-1 as three lights going out, with a silent reminder of both rules below:
// a blue cloud goes down into the ring, a red one is thrown back up.
export function createScene(ctx) {
  let time = 0;
  let beat = 0;
  let presses = [];

  function arrow(g, x, y, down, color) {
    const k = (time * 1.6) % 1;
    g.save();
    g.globalAlpha = 1 - k;
    g.translate(x, y + (down ? 1 : -1) * 60 * k);
    g.scale(1, down ? 1 : -1);
    g.strokeStyle = color;
    g.lineWidth = 16;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-34, -18);
    g.lineTo(0, 16);
    g.lineTo(34, -18);
    g.stroke();
    g.restore();
  }

  return {
    enter() {
      time = 0;
      beat = 0;
      presses = new Array(LANES).fill(0);
      ctx.audio.play('tick');
    },
    update(dt) {
      time += dt;
      presses = presses.map((p) => Math.max(0, p - dt * 5));
      const now = Math.floor(time / BEAT_SECONDS);
      if (now >= BEATS) ctx.go('play');
      else if (now > beat) {
        beat = now;
        ctx.audio.play('tick');
      }
    },
    draw(g) {
      drawScenery(g);
      for (let lane = 0; lane < LANES; lane++) drawLane(g, lane, { press: presses[lane] });

      drawCloud(g, 'blue', laneX(0), 600);
      arrow(g, laneX(0), 705, true, COLORS.blue);
      drawCloud(g, 'red', laneX(2) + swayX('red', time), 640);
      arrow(g, laneX(2), 500, false, COLORS.red);
      drawIcon(g, 'star', laneX(0), RING_Y, 30, COLORS.gold);

      const k = Math.min(1, (time % BEAT_SECONDS) / BEAT_SECONDS);
      const left = BEATS - beat;
      for (let i = 0; i < BEATS; i++) {
        const x = 960 + (i - 1) * 250;
        g.lineWidth = 10;
        g.strokeStyle = COLORS.dim;
        circle(g, x, 330, 90);
        g.stroke();
        if (i >= left) continue;
        const last = i === left - 1; // this light shrinks during the current beat
        g.fillStyle = last ? COLORS.gold : COLORS.white;
        circle(g, x, 330, 78 * (last ? 1 - k * k : 1));
        g.fill();
      }
    },
    // Trying the keys is fine here: the lane lights up, nothing is skipped.
    onLane(lane) {
      presses[lane] = 1;
    },
    onAnyKey() {},
    exit() {},
  };
}
