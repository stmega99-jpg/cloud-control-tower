import { createBus } from '../shared/bus.js';
import { loadBoard } from '../shared/storage.js';
import { formatScore, latestResults, todayBoard } from './rankings.js';
import { drawSky } from './sky.js';

navigator.serviceWorker?.register('./sw.js').catch((err) => console.warn('Offline cache unavailable.', err));

const bus = createBus();
const get = id => document.getElementById(id);
const sky = document.querySelector('canvas');
drawSky(sky.getContext('2d'), sky.width, sky.height);

let today = true;
let board = loadBoard();
let recent = latestResults(board);

function drawRows(body, entries, count, ranked) {
  body.replaceChildren();
  for (let i = 0; i < count; i++) {
    const row = body.insertRow();
    const entry = entries[i];
    if (!entry) row.className = 'empty';
    if (ranked) {
      const cell = row.insertCell();
      const rank = entry && i < 3 ? cell.appendChild(document.createElement('span')) : cell;
      rank.textContent = i + 1;
    }
    row.insertCell().textContent = entry?.initials ?? '– – –';
    row.insertCell().textContent = entry ? `${entry.bestCombo}×` : '—';
    row.insertCell().textContent = entry ? formatScore(entry.score) : '—';
  }
}

function drawRanks() {
  get('today').classList.toggle('active', today);
  get('all').classList.toggle('active', !today);
  get('ranks').closest('table').setAttribute('aria-label', today ? 'Top 10 today' : 'All-time top 10');
  drawRows(get('ranks'), today ? todayBoard(board) : board, 10, true);
}

function drawRecent() {
  drawRows(get('recent'), recent, 5, false);
}

function updateClock() {
  const now = new Date();
  document.querySelector('time').textContent = now.toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
}

updateClock();
drawRanks();
drawRecent();
setInterval(() => {
  today = !today;
  drawRanks();
  updateClock();
}, 15000);

function showRound(label, score, combo, timeLeft, live = false) {
  get('status').textContent = label;
  get('status').classList.toggle('live', live);
  const seconds = Math.max(0, Math.ceil(timeLeft));
  get('timer').textContent = Number.isFinite(seconds)
    ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
    : '–:––';
  const points = formatScore(score);
  get('score').style.fontSize = `${Math.min(142, 790 / points.length)}rem`;
  get('score').textContent = points;
  get('combo').textContent = `${combo}×`;
}

let stale, celebration;
bus.on('live', ({ score, combo, timeLeft, phase }) => {
  const playing = phase === 'play';
  get('record').hidden = true;
  get('combo-label').textContent = 'Combo';
  showRound(playing ? 'Live score' : 'Final score', score, combo, timeLeft, playing);
  // A closed game window or an abandoned round won't send a result.
  clearTimeout(stale);
  stale = setTimeout(() => showRound('Standby', 0, 0), playing ? 3000 : 22000);
});

function celebrate({ initials, score }) {
  const banner = get('record');
  banner.textContent = `${initials} · ${formatScore(score)}`;
  banner.hidden = false;
  clearTimeout(celebration);
  celebration = setTimeout(() => { banner.hidden = true; }, 5000);
  const colors = ['#ffda57', '#83ffeb', '#ff8a68', '#fff'];
  const screen = document.querySelector('main');
  for (let i = 0; i < 90; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 1.6}s`;
    screen.append(piece);
    setTimeout(() => piece.remove(), 5000);
  }
}

bus.on('result', result => {
  clearTimeout(stale);
  showRound(`${result.initials} · Final score`, result.score, result.bestCombo);
  get('combo-label').textContent = 'Best combo';
  // A result is still recent even when it misses the all-time cutoff.
  recent = [result, ...recent].slice(0, 5);
  drawRecent();
  if (result.rank === 1) celebrate(result);
});

bus.on('boardChanged', () => {
  const previous = board;
  board = loadBoard();
  drawRanks();
  if (todayBoard(previous).length > 0 && todayBoard(board).length === 0) {
    // Staff cleared today's board.
    recent = latestResults(board);
    drawRecent();
    get('record').hidden = true;
    showRound('Standby', 0, 0);
    get('combo-label').textContent = 'Combo';
  }
});
