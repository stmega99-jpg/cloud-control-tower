// loadBoard already orders ties by submission. Filter before taking the top ten.
export function todayBoard(board, now = new Date()) {
  const day = now.toDateString();
  return board.filter(entry => new Date(entry.ts).toDateString() === day);
}

export function latestResults(board) {
  return [...board].sort((a, b) => b.ts - a.ts).slice(0, 5);
}

export function formatScore(score) {
  return score.toLocaleString('en-US').replace('-', '−');
}
