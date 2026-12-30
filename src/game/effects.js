import { COLORS, circle, drawCloud, drawIcon, drawText, laneX, swayX } from './art.js';
import { RING_Y } from './tuning.js';

const TAU = Math.PI * 2;
const GLITCH_SECONDS = 0.4;
const random = (min, max) => min + Math.random() * (max - min);

// Short-lived visuals. Each item has age, life and draw(g, k), k running from 0 to 1.
export function createEffects() {
  let items = [];
  let glitch = 0;

  const add = (life, draw) => items.push({ age: 0, life, draw });

  function burst(x, y, count, colors, power = 420, icon = null) {
    for (let i = 0; i < count; i++) {
      const angle = random(0, TAU);
      const speed = random(0.3, 1) * power;
      const size = random(6, 15);
      const color = colors[i % colors.length];
      const life = random(0.45, 0.9);
      add(life, (g, k) => {
        const reach = speed * life * (1 - (1 - k) ** 2);
        g.globalAlpha = 1 - k;
        drawIcon(g, icon ?? 'star', x + Math.cos(angle) * reach, y + Math.sin(angle) * reach + 160 * k * k, size, color);
      });
    }
  }

  function ripple(x, y, from, to, color) {
    add(0.45, (g, k) => {
      g.globalAlpha = 1 - k;
      g.strokeStyle = color;
      g.lineWidth = 14 * (1 - k) + 1;
      circle(g, x, y, from + (to - from) * k);
      g.stroke();
    });
  }

  function points(x, y, value, color) {
    if (value === 0) return;
    add(0.8, (g, k) => {
      g.globalAlpha = Math.min(1, 2 - 2 * k);
      drawText(g, value > 0 ? `+${value}` : `−${-value}`, x, y - 70 * k, 52, color);
    });
  }

  function land(event, x) {
    const gold = event.kind === 'gold';
    const perfect = event.type === 'perfect';
    const color = gold ? COLORS.gold : COLORS.blue;
    add(0.22, (g, k) => drawCloud(g, event.kind, x, event.y + (RING_Y - event.y) * k, { scale: 1 - k, alpha: 1 - k * 0.5 }));
    burst(x, RING_Y, gold ? 44 : perfect ? 24 : 10, [color, COLORS.white, COLORS.gold], perfect || gold ? 520 : 340);
    ripple(x, RING_Y, 60, perfect || gold ? 230 : 160, color);
    points(x + 165, RING_Y - 60, event.points, perfect || gold ? COLORS.gold : COLORS.white);
  }

  function bounce(event, x) {
    const side = Math.random() < 0.5 ? -1 : 1;
    add(0.65, (g, k) => drawCloud(g, 'red', x + side * 260 * k, event.y - 1100 * k * (0.4 + k), {
      angle: side * 9 * k, scale: 1 - 0.4 * k, alpha: 1 - k ** 3,
    }));
    ripple(x, event.y, 40, 150, COLORS.red);
    burst(x, event.y + 30, 8, [COLORS.red, '#ffe27a'], 320, 'bolt');
    points(x + 150, event.y, event.points, COLORS.white);
  }

  function early(event, x) {
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * TAU;
      add(0.55, (g, k) => {
        g.globalAlpha = 0.75 * (1 - k);
        g.fillStyle = COLORS.gray;
        circle(g, x + Math.cos(angle) * (30 + 90 * k), event.y + Math.sin(angle) * (20 + 60 * k), 34 * (1 - k * 0.6));
        g.fill();
      });
    }
    points(x + 150, event.y, event.points, COLORS.gray);
  }

  function miss(event, x) {
    add(0.5, (g, k) => drawCloud(g, event.kind, x, event.y + 190 * k, { alpha: 0.6 * (1 - k), scale: 1 - 0.2 * k }));
  }

  function merged(event, x) {
    glitch = GLITCH_SECONDS;
    burst(x, RING_Y, 18, [COLORS.red, '#7a1230'], 460, 'bolt');
    ripple(x, RING_Y, 90, 260, COLORS.red);
    points(x + 165, RING_Y - 60, event.points, COLORS.red);
  }

  const byType = { perfect: land, good: land, bounce, early, miss, merged };

  return {
    clear() {
      items = [];
      glitch = 0;
    },
    show(event) {
      byType[event.type](event, laneX(event.lane) + swayX(event.kind, event.age));
    },
    burst,
    ripple,
    update(dt) {
      glitch = Math.max(0, glitch - dt);
      for (const item of items) item.age += dt;
      items = items.filter((item) => item.age < item.life);
    },
    draw(g) {
      for (const item of items) {
        g.save();
        item.draw(g, item.age / item.life);
        g.restore();
      }
    },
    // Moves the picture while a bug is being merged. Call before drawing the world.
    shake(g) {
      const k = glitch / GLITCH_SECONDS;
      if (k > 0) g.translate(random(-22, 22) * k, random(-14, 14) * k);
    },
    // Tears the finished picture into shifted strips. Call after drawing the world.
    drawGlitch(g, canvas) {
      const k = glitch / GLITCH_SECONDS;
      if (k <= 0) return;
      for (let i = 0; i < 9; i++) {
        const y = Math.floor(random(0, 1020));
        const h = Math.floor(random(14, 60));
        g.drawImage(canvas, 0, y, 1920, h, random(-90, 90) * k, y, 1920, h);
      }
      g.fillStyle = `rgba(255,60,80,${0.2 * k})`;
      g.fillRect(0, 0, 1920, 1080);
    },
  };
}
