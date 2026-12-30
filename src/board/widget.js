import { loadBoard } from '../shared/storage.js';
import { formatScore, latestResults } from './rankings.js';

let board = [];
let newest;
let refreshAt = 0;

// The attract loop paints every frame. Poll infrequently so same-window
// changes (including a staff reset) are visible without a bus round trip.
export function drawTopBoard(g, x, y, count) {
  const now = performance.now();
  if (now >= refreshAt) {
    board = loadBoard();
    newest = latestResults(board)[0];
    refreshAt = now + 500;
  }

  const ranks = Array.from({ length: count }, (_, i) => i);
  const latestRank = board.indexOf(newest);
  if (latestRank >= count) ranks.push(latestRank);

  g.save();
  g.translate(x, y);
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.fillStyle = '#0a1637f2';
  g.strokeStyle = '#87ddff90';
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(0, 0, 452, 92 + ranks.length * 62, 26);
  g.fill();
  g.stroke();

  g.fillStyle = '#8fe8ff';
  g.font = 'italic 900 33px system-ui';
  g.fillText(`TOP ${count}`, 32, 41);
  g.textAlign = 'right';
  g.font = 'bold 21px system-ui';
  g.fillText('ALL-TIME', 418, 43);

  ranks.forEach((index, row) => {
    const entry = board[index];
    const highlight = entry && entry === newest;
    const cy = 104 + row * 62;
    g.fillStyle = highlight ? '#ffda57' : '#1a3056';
    g.beginPath();
    g.roundRect(16, cy - 28, 420, 56, 14);
    g.fill();
    g.textAlign = 'center';
    g.font = 'bold 28px system-ui';
    g.fillStyle = highlight ? '#0a1637' : ['#ffda57', '#d9eaff', '#ffac7f'][index] ?? '#a0b6df';
    g.fillText(String(index + 1), 52, cy);
    g.textAlign = 'left';
    g.font = '900 32px system-ui';
    g.fillStyle = highlight ? '#0a1637' : entry ? '#ffffff' : '#89a2ca';
    g.fillText(entry?.initials ?? '– – –', 94, cy, 106);
    if (highlight) {
      g.font = '900 18px system-ui';
      g.fillText('NEW', 214, cy);
    }
    g.textAlign = 'right';
    g.font = 'bold 32px system-ui';
    g.fillText(entry ? formatScore(entry.score) : '—', 418, cy, 144);
  });
  g.restore();
}
