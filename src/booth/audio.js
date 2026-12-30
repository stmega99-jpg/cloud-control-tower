// Stub: silent. Owner: Session C.
// Names: "land", "perfect", "bounce", "merged", "miss", "combo", "tick", "start", "end".
export function createAudio(config) {
  let muted = !config.sound;
  return {
    play(name) {},
    setMuted(value) {
      muted = value;
    },
  };
}
