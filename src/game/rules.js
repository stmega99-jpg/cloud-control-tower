import { GOOD_PX, PERFECT_PX } from './tuning.js';

// Multiplier for the current combo: x1 (0-9), x2 (10-19), x3 (20-29), x4 (30+).
export function multiplier(combo) {
  return Math.min(4, 1 + Math.floor(combo / 10));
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
