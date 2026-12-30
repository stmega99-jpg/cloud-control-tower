// Stub scene. Owner: Session A.
export function createScene(ctx) {
  const { width, height } = ctx;
  let result = { score: 0, bestCombo: 0 };

  return {
    enter(params) {
      result = { ...result, ...params };
    },
    update(dt) {},
    draw(g) {
      g.fillStyle = '#6b46c1';
      g.fillRect(0, 0, width, height);
      // Star
      g.fillStyle = '#ffffff';
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 240 : 100;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        g.lineTo(width / 2 + Math.cos(a) * r, height / 2 + Math.sin(a) * r);
      }
      g.fill();
    },
    onLane(laneIndex) {
      ctx.go('initials', { score: result.score, bestCombo: result.bestCombo });
    },
    onAnyKey(e) {},
    exit() {},
  };
}
