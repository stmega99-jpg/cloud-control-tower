import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createScene } from '../src/board/initials.js';
import { latestResults, todayBoard } from '../src/board/rankings.js';
import { addResult, loadBoard } from '../src/shared/storage.js';

beforeEach(() => {
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, String(value)),
    },
  });
});

function submit(initials, score, ts) {
  return addResult({ initials, score, bestCombo: 1, ts });
}

test('ranking uses descending score and keeps earlier submissions ahead on ties', () => {
  assert.equal(submit('ONE', 50, 1), 1);
  assert.equal(submit('TWO', 100, 2), 1);
  assert.equal(submit('THR', 50, 3), 3);
  assert.equal(submit('NEG', -30, 4), 4);
  assert.deepEqual(loadBoard().map(e => e.initials), ['TWO', 'ONE', 'THR', 'NEG']);
});

test('a full board rejects the 51st tied result and evicts only the lowest score', () => {
  for (let i = 1; i <= 50; i++) submit('OLD', i, i);
  assert.equal(submit('TIE', 1, 51), null);
  assert.equal(submit('LOW', 0, 52), null);
  assert.equal(submit('NEW', 51, 53), 1);
  assert.deepEqual(loadBoard().map(e => e.score), Array.from({ length: 50 }, (_, i) => 51 - i));
});

test('today uses local midnight, preserves ranks and filters before slicing', () => {
  const now = new Date(2026, 0, 1, 12);
  const midnight = new Date(2026, 0, 1).getTime();
  for (let i = 1; i <= 10; i++) submit('OLD', 500, midnight - i);
  submit('JAN', 100, midnight);
  submit('SUN', 200, now.getTime());
  submit('END', 100, new Date(2026, 0, 2).getTime() - 1);
  submit('NXT', 300, new Date(2026, 0, 2).getTime());
  const all = loadBoard();
  assert.deepEqual(todayBoard(all, now).map(e => e.initials), ['SUN', 'JAN', 'END']);
  assert.equal(all.length, 14);
});

test('last five are chronological, newest first, without changing ranks', () => {
  for (let i = 1; i <= 6; i++) submit('RUN', 7 - i, i);
  const board = loadBoard();
  assert.deepEqual(latestResults(board).map(e => e.score), [1, 2, 3, 4, 5]);
  assert.equal(board[0].score, 6);
});

function startEntry() {
  const events = [];
  const scene = createScene({
    audio: { play() {} },
    bus: { post: msg => events.push(msg) },
    go: name => events.push(name),
  });
  scene.enter({ score: 800, bestCombo: 6 });
  return { scene, events };
}

test('lane selection wraps both ways, saves once and publishes the final rank in order', () => {
  addResult({ initials: 'TOP', score: 900, bestCombo: 7 });
  const { scene, events } = startEntry();
  for (const lane of [0, 1, 0, 2, 1, 2]) scene.onLane(lane);
  assert.deepEqual(events, []);
  scene.onLane(1);
  scene.update(10);
  assert.deepEqual(events, [
    { type: 'result', initials: 'ZAB', score: 800, bestCombo: 6, rank: 2 },
    { type: 'boardChanged' },
    'attract',
  ]);
  const board = loadBoard();
  assert.equal(board.length, 2);
  assert.equal(board[1].initials, 'ZAB');
  assert.equal(board[1].bestCombo, 6);
  assert.ok(Number.isFinite(board[1].ts));
});

test('timeout uses the visible letters after ten seconds and the next round starts fresh', () => {
  const { scene, events } = startEntry();
  scene.update(9);
  scene.onLane(2);
  for (let i = 0; i < 9; i++) scene.update(0.1);
  assert.equal(events.length, 0);
  scene.update(0.1);
  assert.equal(events[0].initials, 'BAA');
  assert.equal(events[2], 'attract');
  scene.exit();
  scene.enter({ score: 100, bestCombo: 1 });
  scene.update(10);
  assert.deepEqual(loadBoard().map(e => e.initials), ['BAA', 'AAA']);
});
