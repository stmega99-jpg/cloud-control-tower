const SOUNDS = {
  land: [{ frequency: 480, end: 640, duration: 0.13, type: 'sine' }],
  perfect: [
    { frequency: 660, end: 880, duration: 0.12, type: 'sine' },
    { frequency: 990, end: 1320, duration: 0.17, delay: 0.07, type: 'sine' },
  ],
  bounce: [{ frequency: 420, end: 170, duration: 0.19, type: 'triangle' }],
  merged: [
    { frequency: 180, end: 65, duration: 0.3, type: 'sawtooth' },
    { frequency: 95, end: 48, duration: 0.28, type: 'square', volume: 0.45 },
  ],
  miss: [{ frequency: 350, end: 150, duration: 0.24, type: 'triangle' }],
  combo: [
    { frequency: 523, end: 659, duration: 0.12, type: 'sine' },
    { frequency: 784, end: 1046, duration: 0.2, delay: 0.1, type: 'sine' },
  ],
  tick: [{ frequency: 880, end: 720, duration: 0.055, type: 'sine', volume: 0.6 }],
  start: [
    { frequency: 392, end: 523, duration: 0.1, type: 'triangle' },
    { frequency: 587, end: 784, duration: 0.17, delay: 0.09, type: 'triangle' },
  ],
  end: [
    { frequency: 784, end: 587, duration: 0.14, type: 'sine' },
    { frequency: 523, end: 392, duration: 0.27, delay: 0.13, type: 'sine' },
  ],
};

export function createAudio(config, environment = globalThis) {
  let muted = !config.sound;
  let activated = false;
  let context = null;
  let output = null;

  function onInput(event) {
    // Browsers do not count a touch as a user gesture until the finger lifts.
    if (event?.type === 'pointerdown' && event.pointerType === 'touch') return;
    activated = true;
    if (context?.state === 'suspended') context.resume().catch(() => {});
  }

  environment.addEventListener?.('keydown', onInput, true);
  environment.addEventListener?.('pointerdown', onInput, true);
  environment.addEventListener?.('pointerup', onInput, true);

  function getContext() {
    if (context) return context;
    const AudioContext = environment.AudioContext || environment.webkitAudioContext;
    if (!AudioContext) return null;
    try {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = muted ? 0 : 1;
      output.connect(context.destination);
      return context;
    } catch (error) {
      context = null;
      output = null;
      return null;
    }
  }

  return {
    play(name) {
      if (!activated || muted || !Object.hasOwn(SOUNDS, name)) return;
      const audio = getContext();
      if (!audio) return;
      for (const note of SOUNDS[name]) {
        const start = audio.currentTime + (note.delay || 0);
        const finish = start + note.duration;
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = note.type;
        oscillator.frequency.setValueAtTime(note.frequency, start);
        oscillator.frequency.exponentialRampToValueAtTime(note.end, finish);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.09 * (note.volume || 1), start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, finish);
        oscillator.connect(gain);
        gain.connect(output);
        oscillator.start(start);
        oscillator.stop(finish + 0.01);
      }
    },
    setMuted(value) {
      muted = Boolean(value);
      if (output) output.gain.value = muted ? 0 : 1;
    },
  };
}
