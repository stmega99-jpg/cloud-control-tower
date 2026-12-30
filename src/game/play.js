// Stub scene. Owner: Session A.
export function createScene(ctx) {
  const { width, height } = ctx;

  return {
    enter(params) {
      ctx.bus.post({ type: 'live', score: 0, combo: 0, timeLeft: ctx.config.roundSeconds, phase: 'play' });
    },
    update(dt) {},
    draw(g) {
      g.fillStyle = '#276749';
      g.fillRect(0, 0, width, height);
      // One landing ring per lane
      g.strokeStyle = '#ffffff';
      g.lineWidth = 16;
      for (let lane = 0; lane < 3; lane++) {
        g.beginPath();
        g.arc((width / 3) * (lane + 0.5), 860, 110, 0, Math.PI * 2);
        g.stroke();
      }
    },
    onLane(laneIndex) {
      ctx.go('result', { score: 1200, bestCombo: 7, perfects: 5, bounced: 3, merged: 1 });
    },
    onAnyKey(e) {},
    exit() {},
  };
}
