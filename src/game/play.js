import {
  COLORS, COMBO_COLORS, HUD_H, circle, drawCloud, drawIcon, drawLane, drawScenery, drawText, laneX, swayX,
} from './art.js';
import { createEffects } from './effects.js';
import { createRound } from './round.js';
import { multiplier } from './rules.js';
import { COMBO_STEP, GOOD_PX, LANES, RING_Y } from './tuning.js';

const LIVE_INTERVAL = 0.1; // at most 10 "live" messages per second
const OUTRO_SECONDS = 1;
const LAST_TICKS = 3; // the final seconds are audible
const SOUNDS = { perfect: 'perfect', good: 'land', bounce: 'bounce', early: 'miss', miss: 'miss', merged: 'merged' };

export function createScene(ctx) {
  const effects = createEffects();
  let round = null;
  let presses = [];
  let pulse = 0; // HUD jump on every hit
  let lost = 0; // HUD flash when a combo breaks
  let sinceLive = 0;
  let outro = 0;

  const hasTarget = () => Number.isFinite(ctx.config.targetScore) && ctx.config.targetScore > 0;

  function postLive() {
    sinceLive = 0;
    ctx.bus.post({
      type: 'live',
      score: round.score,
      combo: round.combo,
      timeLeft: Math.max(0, round.seconds - round.time),
      phase: round.done ? 'end' : 'play',
    });
  }

  function handle(event) {
    effects.show(event);
    ctx.audio.play(SOUNDS[event.type]);
    if (event.combo > 0) pulse = 1;
    if (event.lostCombo > 0) lost = 1;
    if (event.levelUp) {
      ctx.audio.play('combo');
      effects.ripple(1805, HUD_H / 2, 75, 260, COMBO_COLORS[multiplier(event.combo) - 1]);
    }
    if (hasTarget() && round.score >= ctx.config.targetScore && round.score - event.points < ctx.config.targetScore) {
      effects.burst(560, 70, 30, [COLORS.gold, COLORS.white], 460, ctx.config.targetIcon);
    }
  }

  function drawHud(g) {
    g.fillStyle = COLORS.panel;
    g.fillRect(-40, -40, 2000, HUD_H + 40);
    g.fillStyle = COLORS.dim;
    g.fillRect(-40, HUD_H - 5, 2000, 5);

    // Score, with the target line under it
    const { targetScore, targetIcon } = ctx.config;
    const target = hasTarget();
    drawText(g, String(round.score), 60, target ? 52 : 70, 84 + 8 * pulse, COLORS.white, 'left');
    if (target) {
      const k = Math.min(1, Math.max(0, round.score / targetScore));
      g.fillStyle = COLORS.dim;
      g.fillRect(60, 104, 460, 14);
      g.fillStyle = k >= 1 ? COLORS.gold : COLORS.blue;
      g.fillRect(60, 104, 460 * k, 14);
      drawIcon(g, targetIcon, 560, 100, 30, k >= 1 ? COLORS.gold : COLORS.gray);
    }

    // Timer ring
    const left = Math.max(0, 1 - round.time / round.seconds);
    const hurry = round.seconds - round.time <= 5 && !round.done;
    g.lineWidth = 16;
    g.strokeStyle = COLORS.dim;
    circle(g, 960, 68, 48);
    g.stroke();
    g.strokeStyle = hurry ? COLORS.red : COLORS.white;
    g.beginPath();
    g.arc(960, 68, 48 + (hurry ? 4 * Math.abs(Math.sin(round.time * Math.PI)) : 0), -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
    g.stroke();

    // Combo: number, multiplier and lights that fill up to the next multiplier
    const factor = multiplier(round.combo);
    const color = lost > 0 ? COLORS.red : COMBO_COLORS[factor - 1];
    drawText(g, `×${factor}`, 1850, 68, 76 + 20 * pulse, color, 'right');
    if (round.combo > 0) drawText(g, String(round.combo), 1690, 46, 56 + 14 * pulse, color, 'right');
    const lit = factor === 4 ? COMBO_STEP : round.combo % COMBO_STEP;
    for (let i = 0; i < COMBO_STEP; i++) {
      g.fillStyle = i < lit ? color : COLORS.dim;
      circle(g, 1690 - (COMBO_STEP - 1 - i) * 44, 104, 14);
      g.fill();
    }
  }

  return {
    enter() {
      round = createRound({ seed: Math.floor(Math.random() * 2 ** 32), seconds: ctx.config.roundSeconds });
      effects.clear();
      presses = new Array(LANES).fill(0);
      pulse = lost = outro = 0;
      ctx.audio.play('start');
      postLive();
    },
    update(dt) {
      const before = round.seconds - round.time;
      round.update(dt).forEach(handle);
      const after = round.seconds - round.time;
      for (let s = 1; s <= LAST_TICKS; s++) if (before > s && after <= s) ctx.audio.play('tick');

      effects.update(dt);
      presses = presses.map((p) => Math.max(0, p - dt * 6));
      pulse = Math.max(0, pulse - dt * 6);
      lost = Math.max(0, lost - dt * 3);

      sinceLive += dt;
      if (sinceLive >= LIVE_INTERVAL) postLive();

      if (!round.done) return;
      if (outro === 0) ctx.audio.play('end');
      outro += dt;
      if (outro >= OUTRO_SECONDS) {
        const { score, bestCombo, perfects, bounced, merged } = round;
        ctx.go('result', { score, bestCombo, perfects, bounced, merged });
      }
    },
    draw(g) {
      g.save();
      effects.shake(g);
      drawScenery(g);
      for (let lane = 0; lane < LANES; lane++) {
        const ready = round.clouds.some((c) => c.lane === lane && c.kind !== 'red' && Math.abs(c.y - RING_Y) <= GOOD_PX);
        drawLane(g, lane, { press: presses[lane], ready });
      }
      for (const cloud of round.clouds) {
        drawCloud(g, cloud.kind, laneX(cloud.lane) + swayX(cloud.kind, cloud.age), cloud.y);
      }
      drawHud(g);
      effects.draw(g);
      g.restore();
      effects.drawGlitch(g, ctx.canvas);
      if (outro > 0) {
        g.fillStyle = `rgba(10,18,48,${0.75 * Math.min(1, outro / OUTRO_SECONDS)})`;
        g.fillRect(0, 0, ctx.width, ctx.height);
      }
    },
    onLane(lane) {
      if (round.done) return;
      presses[lane] = 1;
      const event = round.press(lane);
      if (event) handle(event);
    },
    onAnyKey() {},
    exit() {},
  };
}
