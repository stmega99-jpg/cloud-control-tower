import { COMBO_STEP, GOOD_PX, PERFECT_PX } from './tuning.js';

// Multiplier for the current combo: x1 (0-4), x2 (5-9), x3 (10-14), x4 (15+).
export function multiplier(combo) {
  return Math.min(4, 1 + Math.floor(combo / COMBO_STEP));
}

// The smallest score gain that passes the next player up: { gap, rank } or null for first place.
// scores are the other results on the board; an equal earlier score stays ahead.
export function nextRank(scores, score) {
  const ahead = scores.filter((other) => other >= score);
  if (ahead.length === 0) return null;
  const gap = Math.min(...ahead) - score + 10; // every score is a multiple of 10
  const rank = 1 + scores.filter((other) => other >= score + gap).length;
  return { gap, rank };
}

// What a press does to a cloud. offset = cloud y - ring y, negative above the ring.
export function judgePress(kind, offset) {
  if (kind === 'red') return offset < -GOOD_PX ? 'bounce' : 'merged';
  if (offset < -GOOD_PX) return 'early';
  if (Math.abs(offset) <= PERFECT_PX) return 'perfect';
  return offset <= GOOD_PX ? 'good' : 'miss';
}

// What happens to a cloud nobody pressed: null while it is still in play.
export function judgeFall(kind, offset) {
  if (kind === 'red') return offset >= -GOOD_PX ? 'merged' : null;
  return offset > GOOD_PX ? 'miss' : null;
}
