import { drawTopBoard } from '../board/widget.js';
import { createStaffPanel } from './staff.js';

const LANE_X = [310, 960, 1610];
const LANE_OFFSETS = [0, 1.15, 2.3];
const EVENT_TYPES = ['clean', 'storm', 'clean', 'storm', 'gold'];
const LOOP_SECONDS = 10;

function drawCloud(g, x, y, scale = 1, color = '#b7f4ff', alpha = 1) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.globalAlpha = alpha;
  g.fillStyle = color;
  g.shadowColor = color;
  g.shadowBlur = 24;
  g.beginPath();
  g.arc(-38, 5, 31, 0, Math.PI * 2);
  g.arc(-8, -15, 45, 0, Math.PI * 2);
  g.arc(30, 0, 36, 0, Math.PI * 2);
  g.arc(2, 15, 37, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawStorm(g, x, y, scale = 1, rotation = 0, alpha = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rotation);
  g.scale(scale, scale);
  g.globalAlpha = alpha;
  g.fillStyle = '#ff7188';
  g.shadowColor = '#ff456f';
  g.shadowBlur = 22;
  g.beginPath();
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 === 0 ? 48 : 34;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius * 0.78;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
  g.restore();
}

function drawGold(g, x, y, scale = 1, alpha = 1) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.globalAlpha = alpha;
  g.fillStyle = '#ffd878';
  g.shadowColor = '#ffcb57';
  g.shadowBlur = 26;
  g.beginPath();
  g.ellipse(0, 0, 72, 31, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.82)';
  g.beginPath();
  g.arc(-27, -7, 5, 0, Math.PI * 2);
  g.arc(0, 8, 4, 0, Math.PI * 2);
  g.arc(29, -5, 5, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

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
  const { width, height } = ctx;
  let time = 0;
  let pulseTime = 0;
  createStaffPanel(ctx);

  return {
    enter(params) {},
    update(dt) {
      time = (time + dt) % LOOP_SECONDS;
      pulseTime += dt;
    },
    draw(g) {
      const sky = g.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#111b43');
      sky.addColorStop(0.58, '#17648c');
      sky.addColorStop(1, '#102f54');
      g.fillStyle = sky;
      g.fillRect(0, 0, width, height);
      const sun = g.createRadialGradient(width / 2, 365, 20, width / 2, 365, 620);
      sun.addColorStop(0, 'rgba(128,235,255,.18)');
      sun.addColorStop(1, 'rgba(128,235,255,0)');
      g.fillStyle = sun;
      g.fillRect(0, 0, width, height);

      for (let lane = 0; lane < LANE_X.length; lane += 1) {
        const x = LANE_X[lane];
        g.save();
        g.strokeStyle = 'rgba(177,239,255,.15)';
        g.lineWidth = 2;
        g.setLineDash([12, 18]);
        g.beginPath();
        g.moveTo(x, 112);
        g.lineTo(x, 898);
        g.stroke();
        g.restore();
        drawRing(g, x, 850, 106, (Math.sin(pulseTime * 2.4 + lane) + 1) / 2, '#7ce9ff', 0.58);

        const laneTime = (time + LANE_OFFSETS[lane]) % LOOP_SECONDS;
        const segment = Math.floor(laneTime / 2) % EVENT_TYPES.length;
        const progress = (laneTime % 2) / 2;
        const kind = EVENT_TYPES[segment];
        let y = 180 + Math.min(progress / 0.76, 1) * 670;
        let scale = 1;
        let alpha = 1;
        let handAlpha = 0;

        if (kind === 'storm') {
          if (progress < 0.62) {
            y = 180 + (progress / 0.62) * 610;
          } else {
            const bounce = (progress - 0.62) / 0.38;
            y = 790 - bounce * 445;
            scale = 1 - bounce * 0.2;
            alpha = 1 - bounce * 0.16;
          }
          handAlpha = Math.max(0, 1 - Math.abs(progress - 0.61) / 0.24);
          if (handAlpha > 0) drawHand(g, x + 40, 772, 0.82, handAlpha * 0.72);
          drawStorm(g, x, y, scale, Math.sin(pulseTime * 12 + lane) * 0.13, alpha);
        } else if (kind === 'gold') {
          if (progress > 0.76) {
            const landed = (progress - 0.76) / 0.24;
            y = 850;
            scale = 1 - landed * 0.45;
            alpha = 1 - landed * 0.35;
          }
          handAlpha = Math.max(0, 1 - Math.abs(progress - 0.72) / 0.22);
          if (handAlpha > 0) drawHand(g, x + 40, 772, 0.82, handAlpha * 0.72);
          drawGold(g, x, y, scale, alpha);
        } else {
          if (progress > 0.76) {
            const landed = (progress - 0.76) / 0.24;
            y = 850 - Math.sin(landed * Math.PI) * 26;
            scale = 1 - landed * 0.38;
            alpha = 1 - landed * 0.24;
          }
          handAlpha = Math.max(0, 1 - Math.abs(progress - 0.72) / 0.22);
          if (handAlpha > 0) drawHand(g, x + 40, 772, 0.82, handAlpha * 0.72);
          drawCloud(g, x, y, scale, '#b7f4ff', alpha);
        }
      }

      const cuePulse = (Math.sin(pulseTime * 4) + 1) / 2;
      for (let lane = 0; lane < LANE_X.length; lane += 1) {
        const active = lane === Math.floor(pulseTime / 1.7) % LANE_X.length;
        const x = LANE_X[lane];
        drawRing(g, x, 1000, 37, active ? cuePulse : 0.25, active ? '#d9fbff' : '#74dfff', active ? 0.95 : 0.48);
        if (active) drawHand(g, x, 1002, 0.43 + cuePulse * 0.05, 0.84);
        else {
          g.fillStyle = 'rgba(221,250,255,.82)';
          g.beginPath();
          g.moveTo(x, 982);
          g.lineTo(x - 11, 1002);
          g.lineTo(x + 11, 1002);
          g.closePath();
          g.fill();
        }
      }

      drawTopBoard(g, 1400, 120, 5);
    },
    onLane(laneIndex) {
      if (laneIndex >= 0 && laneIndex < LANE_X.length) {
        ctx.audio.play('start');
        ctx.go('countdown');
      }
    },
    onAnyKey(e) {},
    exit() {},
  };
}
