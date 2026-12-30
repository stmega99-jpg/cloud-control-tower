// Stub scene. Owner: Session A.
export function createScene(ctx) {
  const { width, height } = ctx;

  return {
    enter(params) {},
    update(dt) {},
    draw(g) {
      g.fillStyle = '#b7791f';
      g.fillRect(0, 0, width, height);
      // Triangle
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(width / 2, height / 2 - 200);
      g.lineTo(width / 2 + 220, height / 2 + 180);
      g.lineTo(width / 2 - 220, height / 2 + 180);
      g.fill();
    },
    onLane(laneIndex) {
      ctx.go('play');
    },
    onAnyKey(e) {},
    exit() {},
  };
}
