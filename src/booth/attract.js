import { drawTopBoard } from '../board/widget.js';
import { drawCloud, drawLane, drawScenery, laneX, swayX } from '../game/art.js';
import { RING_Y } from '../game/tuning.js';
import { createStaffPanel } from './staff.js';

const LANE_OFFSETS = [0, 1.15, 2.3];
const EVENT_TYPES = ['blue', 'red', 'blue', 'red', 'gold'];
const LOOP_SECONDS = 10;
const ENTRY_LOCK_SECONDS = 0.6;
const START_Y = 180;
const PRESS_RED_Y = 650; // well above the ring, as the real rule demands
const CUE_Y = 1040;

function drawHand(g, x, y, scale = 1, alpha = 0.72) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.globalAlpha = alpha;
  g.fillStyle = '#effcff';
  g.strokeStyle = '#79dfff';
  g.lineWidth = 3;
  g.shadowColor = '#69dfff';
  g.shadowBlur = 18;
  g.beginPath();
  g.moveTo(-20, 31);
  g.lineTo(-20, -4);
  g.quadraticCurveTo(-20, -13, -13, -13);
  g.quadraticCurveTo(-6, -13, -6, -5);
  g.lineTo(-6, -38);
  g.quadraticCurveTo(-6, -49, 2, -49);
  g.quadraticCurveTo(10, -49, 10, -39);
  g.lineTo(10, -13);
  g.lineTo(15, -20);
  g.quadraticCurveTo(20, -27, 26, -21);
  g.quadraticCurveTo(31, -17, 26, -10);
  g.lineTo(12, 19);
  g.quadraticCurveTo(7, 31, -4, 31);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

function drawRing(g, x, y, radius, pulse, color = '#7ce9ff', alpha = 1) {
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = color;
  g.lineWidth = 5;
  g.shadowColor = color;
  g.shadowBlur = 22;
  g.beginPath();
  g.ellipse(x, y, radius * (1 + pulse * 0.12), radius * 0.32 * (1 + pulse * 0.12), 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

export function createScene(ctx) {
  let time = 0;
  let pulseTime = 0;
  let lock = 0;
  createStaffPanel(ctx);

  return {
    enter() {
      lock = ENTRY_LOCK_SECONDS;
    },
    update(dt) {
      time = (time + dt) % LOOP_SECONDS;
      pulseTime += dt;
      lock -= dt;
    },
    draw(g) {
      drawScenery(g);

      for (let lane = 0; lane < LANE_OFFSETS.length; lane += 1) {
        const x = laneX(lane);
        const laneTime = (time + LANE_OFFSETS[lane]) % LOOP_SECONDS;
        const kind = EVENT_TYPES[Math.floor(laneTime / 2) % EVENT_TYPES.length];
        const progress = (laneTime % 2) / 2;
        const pressAt = kind === 'red' ? 0.6 : 0.74;
        const done = Math.max(0, (progress - pressAt) / (1 - pressAt)); // 0 until the ghost hand presses
        const fallTo = kind === 'red' ? PRESS_RED_Y : RING_Y;
        let y = START_Y + Math.min(progress / pressAt, 1) * (fallTo - START_Y);
        let scale = 1;
        if (kind === 'red') y -= done * 520;
        else scale = 1 - done;

        const press = done > 0 ? Math.max(0, 1 - done * 3) : 0;
        drawLane(g, lane, { press, ready: kind !== 'red' && done === 0 && RING_Y - y < 105 });
        if (scale > 0) drawCloud(g, kind, x + swayX(kind, laneTime), y, { scale, alpha: 1 - done * 0.5 });
        const handAlpha = Math.max(0, 1 - Math.abs(progress - pressAt) / 0.2);
        if (handAlpha > 0) drawHand(g, x + 70, RING_Y + 30, 1.1, handAlpha * 0.9);
      }

      const cuePulse = (Math.sin(pulseTime * 4) + 1) / 2;
      for (let lane = 0; lane < LANE_OFFSETS.length; lane += 1) {
        const active = lane === Math.floor(pulseTime / 1.7) % LANE_OFFSETS.length;
        const x = laneX(lane);
        drawRing(g, x, CUE_Y, 34, active ? cuePulse : 0.25, active ? '#d9fbff' : '#74dfff', active ? 0.95 : 0.48);
        if (active) drawHand(g, x, CUE_Y + 2, 0.43 + cuePulse * 0.05, 0.84);
        else {
          g.fillStyle = 'rgba(221,250,255,.82)';
          g.beginPath();
          g.moveTo(x, CUE_Y - 12);
          g.lineTo(x - 11, CUE_Y + 6);
          g.lineTo(x + 11, CUE_Y + 6);
          g.closePath();
          g.fill();
        }
      }

      drawTopBoard(g, 1400, 120, 5);
    },
    onLane(laneIndex) {
      if (lock <= 0 && laneIndex >= 0 && laneIndex < LANE_OFFSETS.length) {
        ctx.audio.play('start');
        ctx.go('countdown');
      }
    },
    onAnyKey(e) {},
    exit() {},
  };
}
