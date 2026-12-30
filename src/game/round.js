import { judgeFall, judgePress, multiplier } from './rules.js';
import { planSpawns, speedAt } from './spawner.js';
import { LANES, POINTS, RING_Y, SPAWN_Y, VISIBLE_Y } from './tuning.js';

const STEP = 1 / 120; // small fixed steps keep the result independent of the frame rate

// The state of one round. update() and press() return what happened as events:
// { type, kind, lane, y, age, points, combo, lostCombo, levelUp }
// type: "perfect" | "good" | "bounce" | "early" | "miss" | "merged"
export function createRound({ seed, seconds, plan = planSpawns(seed, seconds) }) {
  let next = 0;

  const round = {
    seconds,
    time: 0,
    clouds: [], // { kind, lane, y, age }
    score: 0,
    combo: 0,
    bestCombo: 0,
    perfects: 0,
    bounced: 0,
    merged: 0,
    done: false,
    update,
    press,
  };

  function resolve(cloud, type) {
    round.clouds.splice(round.clouds.indexOf(cloud), 1);
    const before = round.combo;
    const hit = type === 'perfect' || type === 'good' || type === 'bounce';
    let points = 0;

    if (hit) {
      // The multiplier the player sees on screen at the moment of the press counts.
      const base = cloud.kind === 'gold' ? POINTS.gold : POINTS[type];
      points = base * multiplier(before);
      round.combo += 1;
      round.bestCombo = Math.max(round.bestCombo, round.combo);
    } else {
      points = POINTS[type] ?? 0; // penalties are never multiplied
      round.combo = 0;
    }
    round.score = Math.max(0, round.score + points); // never below zero
    if (type === 'perfect') round.perfects += 1;
    if (type === 'bounce') round.bounced += 1;
    if (type === 'merged') round.merged += 1;

    return {
      type,
      kind: cloud.kind,
      lane: cloud.lane,
      y: cloud.y,
      age: cloud.age,
      points,
      combo: round.combo,
      lostCombo: hit ? 0 : before,
      levelUp: multiplier(round.combo) > multiplier(before),
    };
  }

  function update(dt) {
    const events = [];
    let left = dt;
    while (left > 1e-9 && !round.done) {
      const step = Math.min(STEP, left, seconds - round.time);
      left -= step;
      const fall = speedAt(round.time) * step;
      round.time += step;
      for (const cloud of [...round.clouds]) {
        cloud.y += fall;
        cloud.age += step;
        const outcome = judgeFall(cloud.kind, cloud.y - RING_Y);
        if (outcome) events.push(resolve(cloud, outcome));
      }
      while (next < plan.length && plan[next].time <= round.time) {
        const { lane, kind } = plan[next++];
        round.clouds.push({ kind, lane, y: SPAWN_Y, age: 0 });
      }
      if (round.time >= seconds - 1e-9) round.done = true;
    }
    return events;
  }

  // Acts on the lowest visible cloud of the lane. Returns null if there is none.
  function press(lane) {
    if (round.done || lane < 0 || lane >= LANES) return null;
    let lowest = null;
    for (const cloud of round.clouds) {
      if (cloud.lane === lane && cloud.y >= VISIBLE_Y && (!lowest || cloud.y > lowest.y)) lowest = cloud;
    }
    return lowest && resolve(lowest, judgePress(lowest.kind, lowest.y - RING_Y));
  }

  return round;
}
