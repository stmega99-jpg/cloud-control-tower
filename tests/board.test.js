import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createScene } from '../src/board/initials.js';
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
