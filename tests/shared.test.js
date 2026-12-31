import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, loadConfig, saveConfig } from '../src/shared/config.js';
import { addResult, clearToday, exportBoard, loadBoard } from '../src/shared/storage.js';

beforeEach(() => {
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, String(value)),
      removeItem: (key) => data.delete(key),
    },
  });
});

const entry = (score, extra = {}) => ({ initials: 'ABC', score, bestCombo: 1, ts: Date.now(), ...extra });

test('config: defaults match the contract', () => {
  assert.deepEqual(loadConfig(), {
    roundSeconds: 45, targetScore: 10000, targetIcon: 'star', sound: true, attractIdleSeconds: 20,
  });
});

test('config: saved values win, missing ones use the defaults', () => {
  saveConfig({ roundSeconds: 30, sound: false });
  assert.deepEqual(loadConfig(), { ...DEFAULT_CONFIG, roundSeconds: 30, sound: false });
});

test('config: changing a loaded config does not change the defaults', () => {
  loadConfig().roundSeconds = 1;
  assert.equal(loadConfig().roundSeconds, 45);
});

test('config and board: broken saved data falls back', (t) => {
  t.mock.method(console, 'warn', () => {});
  localStorage.setItem('cc.config.v1', '{oops');
  localStorage.setItem('cc.board.v1', '{oops');
  assert.deepEqual(loadConfig(), DEFAULT_CONFIG);
  assert.deepEqual(loadBoard(), []);
});

test('board: sorted by score, addResult returns the rank', () => {
  assert.equal(addResult(entry(100)), 1);
  assert.equal(addResult(entry(300)), 1);
  assert.equal(addResult(entry(200)), 2);
  assert.deepEqual(loadBoard().map((e) => e.score), [300, 200, 100]);
});

test('board: on a tie the earlier result stays ahead', () => {
  addResult(entry(100, { initials: 'OLD' }));
  assert.equal(addResult(entry(100, { initials: 'NEW' })), 2);
  assert.deepEqual(loadBoard().map((e) => e.initials), ['OLD', 'NEW']);
});

test('board: keeps 50, a score below them gets null', () => {
  for (let i = 1; i <= 50; i++) addResult(entry(i * 10));
  assert.equal(addResult(entry(5)), null);
  assert.equal(loadBoard().length, 50);
  assert.equal(addResult(entry(505)), 1);
  assert.equal(loadBoard().length, 50);
  assert.equal(loadBoard().at(-1).score, 20);
});

test('board: clearToday removes only today', () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  addResult(entry(100));
  addResult(entry(50, { ts: yesterday.getTime() }));
  clearToday();
  assert.deepEqual(loadBoard().map((e) => e.score), [50]);
});

test('board: exportBoard returns the board as JSON text', () => {
  addResult(entry(100));
  assert.deepEqual(JSON.parse(exportBoard()), loadBoard());
});

test("board: today's result is kept when the all-time top 50 is full of older scores", () => {
  for (let i = 0; i < 50; i++) addResult({ initials: 'OLD', score: 5000, bestCombo: 1, ts: 1 });
  assert.equal(addResult({ initials: 'NOW', score: 900, bestCombo: 1 }), null);
  assert.equal(loadBoard().length, 51);
  assert.equal(loadBoard().at(-1).initials, 'NOW');
});

test('offline: sw.js lists every file the pages load', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const root = new URL('../', import.meta.url);
  const sw = readFileSync(new URL('sw.js', root), 'utf8');
  const sources = readdirSync(new URL('src/', root), { recursive: true })
    .map((f) => `src/${f.replaceAll('\\', '/')}`)
    .filter((f) => /\.(js|css)$/.test(f));
  for (const file of ['index.html', 'spectator.html', ...sources]) assert.ok(sw.includes(`'${file}'`), file);
});
