import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeFall, judgePress, multiplier, nextRank } from '../src/game/rules.js';
import { createRound } from '../src/game/round.js';
import { levelAt, planSpawns, speedAt } from '../src/game/spawner.js';
import { GOOD_PX, LEVELS, MIN_LANE_GAP_PX, PERFECT_PX, RING_Y } from '../src/game/tuning.js';

const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 1);

// A round with hand-placed clouds: [kind, lane, y].
function roundWith(...clouds) {
  const round = createRound({ seconds: 45, plan: [] });
  round.clouds.push(...clouds.map(([kind, lane, y]) => ({ kind, lane, y, age: 0 })));
  return round;
}

function hit(round, kind = 'blue', y = RING_Y) {
  round.clouds.push({ kind, lane: 0, y, age: 0 });
  return round.press(0);
}

test('hit windows: blue and gold', () => {
  for (const kind of ['blue', 'gold']) {
    assert.equal(judgePress(kind, 0), 'perfect');
    assert.equal(judgePress(kind, -PERFECT_PX), 'perfect');
    assert.equal(judgePress(kind, PERFECT_PX), 'perfect');
    assert.equal(judgePress(kind, -PERFECT_PX - 1), 'good');
    assert.equal(judgePress(kind, GOOD_PX), 'good');
    assert.equal(judgePress(kind, -GOOD_PX), 'good');
    assert.equal(judgePress(kind, -GOOD_PX - 1), 'early');
    assert.equal(judgeFall(kind, GOOD_PX), null);
    assert.equal(judgeFall(kind, GOOD_PX + 1), 'miss');
  }
});

test('hit windows: red can be bounced until it reaches the ring', () => {
  assert.equal(judgePress('red', -700), 'bounce');
  assert.equal(judgePress('red', -GOOD_PX - 1), 'bounce');
  assert.equal(judgeFall('red', -GOOD_PX - 1), null);
  assert.equal(judgeFall('red', -GOOD_PX), 'merged');
});

test('scoring: points of every outcome', () => {
  const cases = [
    ['blue', RING_Y, 'perfect', 100],
    ['blue', RING_Y - 80, 'good', 50],
    ['blue', RING_Y - 300, 'early', -30],
    ['red', RING_Y - 300, 'bounce', 60],
    ['gold', RING_Y, 'perfect', 300],
    ['gold', RING_Y + 80, 'good', 300],
  ];
  for (const [kind, y, type, points] of cases) {
    const round = roundWith();
    const event = hit(round, kind, y);
    assert.equal(event.type, type);
    assert.equal(event.points, points);
    assert.equal(round.score, Math.max(0, points));
    assert.equal(round.clouds.length, 0);
  }
});

test('scoring: a merged red costs 50, a missed blue costs only the combo', () => {
  const red = roundWith(['red', 0, RING_Y - GOOD_PX - 1]);
  red.combo = 12;
  red.score = 200;
  assert.deepEqual(red.update(0.05).map((e) => e.type), ['merged']);
  assert.deepEqual([red.score, red.combo, red.merged], [150, 0, 1]);

  const blue = roundWith(['blue', 0, RING_Y + GOOD_PX - 1]);
  blue.combo = 12;
  const [event] = blue.update(0.05);
  assert.deepEqual([event.type, event.lostCombo, blue.score, blue.combo], ['miss', 12, 0, 0]);
});

test('scoring: penalties never take the score below zero', () => {
  const round = roundWith(['red', 1, RING_Y - GOOD_PX - 1]);
  round.score = 20;
  assert.equal(hit(round, 'blue', 400).points, -30);
  assert.equal(round.score, 0);
  round.update(0.05);
  assert.deepEqual([round.score, round.merged], [0, 1]);
  hit(round);
  assert.equal(round.score, 100); // no hidden debt to pay back
});

test('combo multiplier: steps at 5, 10 and 15, then stays x4', () => {
  const expected = { 0: 1, 4: 1, 5: 2, 9: 2, 10: 3, 14: 3, 15: 4, 99: 4 };
  for (const [combo, value] of Object.entries(expected)) assert.equal(multiplier(Number(combo)), value);
});

test('combo multiplier: applies to gains, not to penalties', () => {
  const round = roundWith();
  for (let i = 0; i < 4; i++) hit(round);
  assert.equal(round.score, 400);
  assert.equal(hit(round).levelUp, true); // the 5th hit still pays x1 and turns x2 on
  assert.equal(round.score, 500);
  assert.equal(hit(round).points, 200);
  assert.equal(hit(round, 'red', 400).points, 120);
  assert.equal(hit(round, 'gold').points, 600);
  assert.equal(hit(round, 'blue', 400).points, -30);
  assert.deepEqual([round.combo, round.bestCombo, round.perfects, round.bounced], [0, 8, 7, 1]);
});

test('next rank: the smallest gain that passes the player above', () => {
  assert.equal(nextRank([], 500), null);
  assert.equal(nextRank([100, 200], 500), null);
  assert.deepEqual(nextRank([900, 700, 100], 500), { gap: 210, rank: 2 });
  assert.deepEqual(nextRank([900, 500], 500), { gap: 10, rank: 2 }); // an earlier equal score stays ahead
  assert.deepEqual(nextRank([700, 700, 300], 500), { gap: 210, rank: 1 }); // passing a tie passes both
});

test('lowest-cloud rule: a press takes the lowest cloud of that lane only', () => {
  const round = roundWith(['blue', 1, 300], ['red', 1, 600], ['blue', 0, 800]);
  assert.equal(round.press(1).kind, 'red');
  assert.deepEqual(round.clouds.map((c) => [c.lane, c.y]), [[1, 300], [0, 800]]);
});

test('a press on an empty lane or a cloud behind the HUD does nothing', () => {
  const round = roundWith(['blue', 0, 60]);
  assert.equal(round.press(0), null);
  assert.equal(round.press(2), null);
  assert.deepEqual([round.score, round.clouds.length], [0, 1]);
});

test('seeded spawn: the same seed repeats, another seed differs', () => {
  assert.deepEqual(planSpawns(42, 45), planSpawns(42, 45));
  assert.notDeepEqual(planSpawns(42, 45), planSpawns(43, 45));
});

test('seeded spawn: lanes keep their gap and two gold clouds come after 15 s', () => {
  for (const seed of SEEDS) {
    const plan = planSpawns(seed, 45);
    const last = {};
    for (const { time, lane } of plan) {
      if (lane in last) assert.ok((time - last[lane]) * speedAt(time) >= MIN_LANE_GAP_PX);
      last[lane] = time;
    }
    const gold = plan.filter((s) => s.kind === 'gold');
    assert.equal(gold.length, 2);
    assert.ok(gold.every((s) => s.time >= 15));
  }
});

test('difficulty: every level is faster, denser and has more reds', () => {
  for (let i = 1; i < LEVELS.length; i++) {
    const [a, b] = [levelAt(i * 10 - 1), levelAt(i * 10)];
    assert.ok(b.speed > a.speed && b.interval < a.interval && b.red > a.red && b.double > a.double);
  }
});

test('round: ends on time with an empty sky, then ignores presses', () => {
  for (const seed of SEEDS) {
    const round = createRound({ seed, seconds: 45 });
    while (!round.done) round.update(1 / 60);
    assert.ok(Math.abs(round.time - 45) < 1e-6);
    assert.equal(round.clouds.length, 0);
    assert.equal(round.press(0), null);
  }
});

test('round: the frame rate does not change the result', () => {
  const play = (fps) => {
    const round = createRound({ seed: 5, seconds: 45 });
    const events = [];
    while (!round.done) events.push(...round.update(1 / fps));
    return events.map((e) => `${e.type}${e.lane}`);
  };
  assert.deepEqual(play(30), play(144));
});
