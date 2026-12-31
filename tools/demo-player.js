// Injected into the game page by tools/make-video.mjs. It watches what each frame draws
// (cloud sprites and text), presses keys like a slightly imperfect player, and records
// the canvas with the game's own sound. It changes nothing in the game.
(() => {
  const proto = CanvasRenderingContext2D.prototype;
  const { fillText, drawImage } = proto;
  let texts = [];
  let clouds = [];
  const demo = { texts: [], clouds: [], playing: false, skill: 0.97 };
  window.__demo = demo;

  proto.fillText = function (text, ...rest) {
    if (this.canvas.id === 'game') texts.push(String(text));
    return fillText.call(this, text, ...rest);
  };
  proto.drawImage = function (image, ...rest) {
    if (this.canvas.id === 'game' && rest.length === 2 && image.width <= 360) {
      const m = this.getTransform();
      const kind = image.width === 360 ? 'gold' : image.height === 260 ? 'red' : image.height === 180 ? 'blue' : null;
      if (kind && Math.abs(m.a - 1) < 0.01) clouds.push({ kind, x: m.e, y: m.f });
    }
    return drawImage.call(this, image, ...rest);
  };

  // One shared audio context, so everything that reaches the speakers also reaches the recorder.
  const RealContext = window.AudioContext;
  let context = null;
  let tap = null;
  function sharedContext() {
    if (!context) {
      context = new RealContext();
      tap = context.createMediaStreamDestination();
      // A silent source: without one the sound track never starts and the recording stays empty.
      const silence = context.createOscillator();
      const mute = context.createGain();
      mute.gain.value = 0.0001;
      silence.connect(mute);
      mute.connect(tap);
      silence.start();
    }
    return context;
  }
  window.AudioContext = function SharedAudioContext() { return sharedContext(); };
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (target, ...rest) {
    if (target instanceof AudioDestinationNode) connect.call(this, tap);
    return connect.call(this, target, ...rest);
  };

  const press = (code) => window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true }));
  demo.press = press;
  const KEYS = ['KeyA', 'KeyS', 'KeyD'];
  const quietUntil = [0, 0, 0];

  function play(now) {
    const lowest = [null, null, null];
    for (const c of clouds) {
      const lane = Math.min(2, Math.max(0, Math.floor(c.x / 640)));
      if (c.y >= 150 && (!lowest[lane] || c.y > lowest[lane].y)) lowest[lane] = c;
    }
    lowest.forEach((cloud, lane) => {
      if (!cloud || now < quietUntil[lane]) return;
      const due = cloud.kind === 'red' ? cloud.y > 470 && cloud.y < 760 : cloud.y > 855 && cloud.y < 935;
      if (!due) return;
      // Now and then the demo player lets one go, so misses and merged bugs show too.
      quietUntil[lane] = now + (Math.random() < demo.skill ? 160 : 700);
      if (quietUntil[lane] - now === 160) press(KEYS[lane]);
    });
  }

  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => raf((time) => {
    texts = [];
    clouds = [];
    callback(time);
    demo.texts = texts;
    demo.clouds = clouds;
    if (demo.playing) play(performance.now());
  });

  demo.scene = () => {
    const t = demo.texts;
    if (t.includes('ENTER INITIALS')) return 'initials';
    if (t.some((s) => s.startsWith('TOP '))) return 'attract';
    if (t.some((s) => /^×[1-4]$/.test(s))) return 'play';
    if (demo.clouds.length === 2 && t.length === 0) return 'countdown';
    return t.length ? 'result' : 'other';
  };

  let recorder = null;
  let chunks = [];
  demo.record = async () => {
    const canvas = document.getElementById('game');
    const stream = canvas.captureStream(30);
    // A key that does nothing in the game, so that its sounds are unlocked.
    press('ShiftLeft');
    await sharedContext().resume();
    for (const track of tap.stream.getAudioTracks()) stream.addTrack(track);
    chunks = [];
    recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9,opus', videoBitsPerSecond: 8e6 });
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.start(1000);
  };
  demo.stop = async () => {
    const done = new Promise((resolve) => { recorder.onstop = resolve; });
    recorder.stop();
    await done;
    demo.file = new Uint8Array(await new Blob(chunks).arrayBuffer());
    return demo.file.length;
  };
  demo.slice = (from, size) => {
    let text = '';
    const part = demo.file.subarray(from, from + size);
    for (let i = 0; i < part.length; i += 0x8000) text += String.fromCharCode(...part.subarray(i, i + 0x8000));
    return btoa(text);
  };
})();
