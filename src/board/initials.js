// Stub scene. Owner: Session B.
export function createScene(ctx) {
  const { width, height } = ctx;
  let result = { score: 0, bestCombo: 0 };

  return {
    enter(params) {
      result = { ...result, ...params };
    },
    update(dt) {},
    draw(g) {
      g.fillStyle = '#c05621';
      g.fillRect(0, 0, width, height);
      // Three letter slots
      g.fillStyle = '#ffffff';
      for (let slot = 0; slot < 3; slot++) {
        g.fillRect(width / 2 - 370 + slot * 260, height / 2 - 110, 220, 220);
      }
    },
    onLane(laneIndex) {
      // The stub does not call addResult(), so test runs never fill the real board.
      ctx.bus.post({ type: 'result', initials: 'AAA', ...result, rank: null });
      ctx.bus.post({ type: 'boardChanged' });
      ctx.go('attract');
    },
    onAnyKey(e) {},
    exit() {},
  };
}
