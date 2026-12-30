const KEY = 'cc.board.v1';
const MAX_ENTRIES = 50;

const byScoreDesc = (a, b) => b.score - a.score;

function save(board) {
  try {
    localStorage.setItem(KEY, JSON.stringify(board));
  } catch (err) {
    console.warn('Board could not be saved.', err);
  }
}

// All-time board, best score first.
export function loadBoard() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) {
      return saved
        .filter((e) => e && Number.isFinite(e.score))
        .sort(byScoreDesc)
        .slice(0, MAX_ENTRIES);
    }
  } catch (err) {
    console.warn('Board could not be read, starting empty.', err);
  }
  return [];
}

// Returns the 1-based all-time rank, or null if the score did not make the board.
// On a tie the earlier result keeps the better rank.
export function addResult({ initials, score, bestCombo, ts = Date.now() }) {
  const entry = { initials, score, bestCombo, ts };
  const board = [...loadBoard(), entry].sort(byScoreDesc).slice(0, MAX_ENTRIES);
  const index = board.indexOf(entry);
  if (index === -1) return null;
  save(board);
  return index + 1;
}

// Removes the results of the current local calendar day.
export function clearToday() {
  const today = new Date().toDateString();
  save(loadBoard().filter((e) => new Date(e.ts).toDateString() !== today));
}

// The board as a JSON string.
export function exportBoard() {
  return JSON.stringify(loadBoard(), null, 2);
}
