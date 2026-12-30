import {
  GOLD_BLOCK_SECONDS, GOLD_SPREAD_SECONDS, GOOD_PX, INTERVAL_JITTER, LANES, LEVELS,
  LEVEL_SECONDS, MIN_LANE_GAP_PX, RING_Y, SPAWN_Y, SPEED_BLEND_SECONDS,
} from './tuning.js';

// Small seeded random generator (mulberry32), returns numbers in [0, 1).
export function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const levelIndex = (time) => Math.min(LEVELS.length - 1, Math.max(0, Math.floor(time / LEVEL_SECONDS)));

export const levelAt = (time) => LEVELS[levelIndex(time)];

// All clouds share one speed, so clouds in a lane never catch up with each other.
export function speedAt(time) {
  const i = levelIndex(time);
  if (i === 0) return LEVELS[0].speed;
  const blend = Math.min(1, (time - i * LEVEL_SECONDS) / SPEED_BLEND_SECONDS);
  return LEVELS[i - 1].speed + (LEVELS[i].speed - LEVELS[i - 1].speed) * blend;
}

// The full plan of a round, sorted by time: [{ time, lane, kind }].
// The same seed and length always give the same plan, whatever the frame rate.
export function planSpawns(seed, seconds) {
  const rng = createRng(seed);
  const goldTimes = [];
  for (let t = GOLD_BLOCK_SECONDS; t < seconds; t += GOLD_BLOCK_SECONDS) {
    goldTimes.push(t + rng() * GOLD_SPREAD_SECONDS);
  }

  // Clouds that could not reach the ring before the end are not sent.
  const fallSeconds = (RING_Y + GOOD_PX - SPAWN_Y) / speedAt(Math.max(0, seconds - 3));
  const lastTime = seconds - fallSeconds - 0.1;

  const plan = [];
  const laneTimes = new Array(LANES).fill(-Infinity);

  const send = (time, level) => {
    const free = laneTimes.flatMap((t, lane) => ((time - t) * speedAt(time) >= MIN_LANE_GAP_PX ? [lane] : []));
    if (free.length === 0) return;
    const lane = free[Math.floor(rng() * free.length)];
    let kind = rng() < level.red ? 'red' : 'blue';
    // Every round opens with one of each, so a new player meets both rules at once.
    if (plan.length === 0) kind = 'blue';
    else if (plan.length === 1) kind = 'red';
    else if (goldTimes.length > 0 && time >= goldTimes[0]) {
      kind = 'gold';
      goldTimes.shift();
    }
    laneTimes[lane] = time;
    plan.push({ time, lane, kind });
  };

  let time = 0.2;
  while (time <= lastTime) {
    const level = levelAt(time);
    send(time, level);
    if (rng() < level.double) send(time, level);
    time += level.interval * (1 + (rng() * 2 - 1) * INTERVAL_JITTER);
  }
  return plan;
}
