// Stub scene. Owner: Session C.
import { drawTopBoard } from '../board/widget.js';

export function createScene(ctx) {
  const { width, height } = ctx;

  return {
    enter(params) {},
    update(dt) {},
    draw(g) {
      g.fillStyle = '#2b6cb0';
      g.fillRect(0, 0, width, height);
      // Cloud
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(width / 2 - 150, height / 2 + 30, 110, 0, Math.PI * 2);
      g.arc(width / 2, height / 2 - 40, 160, 0, Math.PI * 2);
      g.arc(width / 2 + 160, height / 2 + 20, 120, 0, Math.PI * 2);
      g.fill();
      drawTopBoard(g, 1400, 120, 5);
    },
    onLane(laneIndex) {
      ctx.go('countdown');
    },
    onAnyKey(e) {},
    exit() {},
  };
}
