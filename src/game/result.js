import { loadBoard } from '../shared/storage.js';
import { COLORS, COMBO_COLORS, circle, drawCloud, drawIcon, drawScenery, drawText } from './art.js';
import { createEffects } from './effects.js';
import { multiplier } from './rules.js';

const COUNT_SECONDS = 1.6;
const LOCK_SECONDS = 0.6; // presses left over from the round must not skip the result
const AUTO_SECONDS = 9; // moves on by itself, so the score is not lost to the idle timer
const BURST_EVERY = 0.45;
const BURSTS = 5;

function rankToday(score) {
  const today = new Date().toDateString();
  return 1 + loadBoard().filter((e) => new Date(e.ts).toDateString() === today && e.score >= score).length;
}

export function createScene(ctx) {
  const effects = createEffects();
  let result = null;
  let rank = 1;
  let time = 0;
  let countEnd = COUNT_SECONDS;
  let bursts = 0;
  let leaving = false;

  const counted = () => time >= countEnd;

  function next() {
    if (leaving) return;
    leaving = true;
    ctx.go('initials', { score: result.score, bestCombo: result.bestCombo });
  }

  function stat(g, x, icon, value) {
    icon(x - 62);
    drawText(g, String(value), x + 40, 850, 72, COLORS.white, 'left');
  }

  return {
    enter(params) {
      result = { score: 0, bestCombo: 0, perfects: 0, bounced: 0, merged: 0, ...params };
      rank = rankToday(result.score);
      time = 0;
      countEnd = COUNT_SECONDS;
      bursts = 0;
      leaving = false;
      effects.clear();
    },
    update(dt) {
      time += dt;
      effects.update(dt);
      const target = ctx.config.targetScore;
      const beaten = Number.isFinite(target) && target > 0 && result.score >= target;
      if (beaten && bursts < BURSTS && time >= countEnd + bursts * BURST_EVERY) {
        if (bursts === 0) ctx.audio.play('combo');
        const x = [960, 420, 1500, 620, 1300][bursts];
        const y = [330, 300, 300, 560, 560][bursts];
        effects.burst(x, y, 46, [COLORS.gold, COLORS.white, COLORS.blue], 760, ctx.config.targetIcon);
        effects.ripple(x, y, 60, 420, COLORS.gold);
        bursts += 1;
      }
      if (time >= AUTO_SECONDS) next();
    },
    draw(g) {
      drawScenery(g);
      g.fillStyle = 'rgba(10,18,48,0.72)';
      g.fillRect(0, 0, ctx.width, ctx.height);

      const k = Math.min(1, time / countEnd);
      const shown = Math.round(result.score * (1 - (1 - k) ** 3));
      const pop = counted() ? Math.max(0, 1 - (time - countEnd) * 4) : 0;
      const target = ctx.config.targetScore;
      const hasTarget = Number.isFinite(target) && target > 0;
      const beaten = hasTarget && counted() && result.score >= target;
      drawText(g, String(shown).replace('-', '−'), 960, 330, 230 + 40 * pop, beaten ? COLORS.gold : COLORS.white);

      if (hasTarget) {
        g.fillStyle = COLORS.dim;
        g.fillRect(610, 490, 700, 20);
        g.fillStyle = beaten ? COLORS.gold : COLORS.blue;
        g.fillRect(610, 490, 700 * Math.min(1, Math.max(0, shown / target)), 20);
        drawIcon(g, ctx.config.targetIcon, 1370, 498, beaten ? 48 + 20 * pop : 40, beaten ? COLORS.gold : COLORS.gray);
      }

      if (counted()) {
        // Best combo: linked lights; rank: a podium with the player's place on it
        const color = COMBO_COLORS[multiplier(result.bestCombo) - 1];
        g.lineWidth = 14;
        g.strokeStyle = color;
        for (const dx of [0, 44]) {
          circle(g, 560 + dx, 650, 30);
          g.stroke();
        }
        drawText(g, String(result.bestCombo), 670, 652, 110, color, 'left');

        const medal = [COLORS.gold, '#d5deee', '#e0975a'][rank - 1] ?? COLORS.dim;
        g.fillStyle = medal;
        g.fillRect(1190, 650, 60, 50);
        g.fillRect(1250, 610, 60, 90);
        g.fillRect(1310, 670, 60, 30);
        drawText(g, String(rank), 1410, 652, 110, rank <= 3 ? medal : COLORS.white, 'left');
      }

      stat(g, 520, (x) => {
        drawCloud(g, 'blue', x - 20, 850, { scale: 0.75 });
        drawIcon(g, 'star', x + 40, 805, 26, COLORS.gold);
      }, result.perfects);
      stat(g, 960, (x) => {
        drawCloud(g, 'red', x - 20, 850, { scale: 0.7 });
        drawIcon(g, 'bolt', x + 46, 800, 24, COLORS.white);
      }, result.bounced);
      stat(g, 1400, (x) => {
        g.strokeStyle = COLORS.white;
        g.lineWidth = 8;
        circle(g, x - 20, 850, 72);
        g.stroke();
        drawCloud(g, 'red', x - 20, 850, { scale: 0.5 });
      }, result.merged);
      effects.draw(g);
    },
    // The first press finishes the count-up, the next one moves on.
    onLane() {
      if (time < LOCK_SECONDS) return;
      if (counted()) next();
      else countEnd = time;
    },
    onAnyKey() {},
    exit() {},
  };
}
