import test from 'node:test';
import assert from 'node:assert/strict';
import { validateConfig } from '../src/booth/staff.js';
import { createAudio } from '../src/booth/audio.js';

const current = { roundSeconds: 45, targetScore: null, targetIcon: 'star', sound: true, attractIdleSeconds: 20, custom: 'kept' };
const valid = { targetScore: '1200', roundSeconds: '60', targetIcon: 'crown', sound: false };

test('staff settings validate and preserve unrelated config', () => {
  assert.deepEqual(validateConfig(valid, current), {
    ...current, targetScore: 1200, roundSeconds: 60, targetIcon: 'crown', sound: false,
  });
  assert.equal(current.targetScore, null);
  assert.equal(validateConfig({ ...valid, targetScore: '  ' }, current).targetScore, null);
  for (const targetIcon of ['star', 'heart', 'crown', 'bolt']) {
    assert.equal(validateConfig({ ...valid, targetIcon }, current).targetIcon, targetIcon);
  }
});

test('staff settings reject malformed and out-of-range values', () => {
  for (const targetScore of ['0', '-1', '1.5', '1e3', '1000000001', 'NaN']) {
    assert.throws(() => validateConfig({ ...valid, targetScore }, current), /Target score/);
  }
  for (const roundSeconds of ['', '0', '-1', '1.5', '1e2', '3601']) {
    assert.throws(() => validateConfig({ ...valid, roundSeconds }, current), /Round length/);
  }
  assert.throws(() => validateConfig({ ...valid, targetIcon: 'unknown' }, current), /icon/);
  assert.throws(() => validateConfig({ ...valid, sound: 'false' }, current), /sound/);
  assert.equal(validateConfig({ ...valid, targetScore: '1', roundSeconds: '1' }, current).roundSeconds, 1);
  assert.equal(validateConfig({ ...valid, targetScore: '1000000000', roundSeconds: '3600' }, current).targetScore, 1000000000);
});

function audioEnvironment() {
  const listeners = {};
  const contexts = [];
  const parameter = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  class FakeAudioContext {
    constructor() {
      this.currentTime = 1;
      this.state = 'running';
      this.destination = {};
      this.oscillators = [];
      this.gains = [];
      contexts.push(this);
    }
    createGain() {
      const gain = { gain: parameter(), connect() {} };
      this.gains.push(gain);
      return gain;
    }
    createOscillator() {
      const oscillator = { frequency: parameter(), connect() {}, start() {}, stop() {} };
      this.oscillators.push(oscillator);
      return oscillator;
    }
    resume() { this.state = 'running'; return Promise.resolve(); }
  }
  return {
    contexts,
    listeners,
    AudioContext: FakeAudioContext,
    addEventListener(type, handler) { listeners[type] = handler; },
  };
}

test('audio is gesture unlocked, lazy, and implements every contract sound', () => {
  const environment = audioEnvironment();
  const audio = createAudio({ sound: true }, environment);
  audio.play('land');
  assert.equal(environment.contexts.length, 0);
  environment.listeners.keydown();
  audio.play('not-a-sound');
  assert.equal(environment.contexts.length, 0);
  for (const name of ['land', 'perfect', 'bounce', 'merged', 'miss', 'combo', 'tick', 'start', 'end']) {
    const before = environment.contexts[0]?.oscillators.length || 0;
    audio.play(name);
    assert.ok(environment.contexts[0].oscillators.length > before, `${name} creates sound`);
  }
  assert.equal(environment.contexts.length, 1);
  environment.contexts[0].state = 'suspended';
  environment.listeners.pointerdown();
  assert.equal(environment.contexts[0].state, 'running');
});

test('muting silences existing output and prevents new notes', () => {
  const environment = audioEnvironment();
  const audio = createAudio({ sound: false }, environment);
  environment.listeners.pointerdown();
  audio.play('land');
  assert.equal(environment.contexts.length, 0);
  audio.setMuted(false);
  audio.play('land');
  const context = environment.contexts[0];
  assert.equal(context.gains[0].gain.value, 1);
  const count = context.oscillators.length;
  audio.setMuted(true);
  assert.equal(context.gains[0].gain.value, 0);
  audio.play('perfect');
  assert.equal(context.oscillators.length, count);
  audio.setMuted(false);
  assert.equal(context.gains[0].gain.value, 1);
  audio.play('perfect');
  assert.ok(context.oscillators.length > count);
});

test('audio degrades gracefully when Web Audio is unavailable', () => {
  const listeners = {};
  const audio = createAudio({ sound: true }, { addEventListener(type, fn) { listeners[type] = fn; } });
  listeners.keydown();
  assert.doesNotThrow(() => audio.play('land'));
});