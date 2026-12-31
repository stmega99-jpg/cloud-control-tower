// Every number that shapes the difficulty. Distances are in logical pixels
// (1920x1080 canvas), times in seconds.

export const LANES = 3;
export const RING_Y = 890; // center of the landing ring
export const SPAWN_Y = 40; // hidden behind the HUD strip
export const VISIBLE_Y = 150; // a cloud can be pressed only once the player can see it

// Distance between the cloud center and the ring center. GOOD_PX is also the
// radius of the drawn ring, so "center inside the ring" is exactly what counts.
export const PERFECT_PX = 40;
export const GOOD_PX = 105;

export const POINTS = { perfect: 100, good: 50, gold: 300, bounce: 60, early: -30, merged: -50 };

export const LEVEL_SECONDS = 10;
export const SPEED_BLEND_SECONDS = 1; // the fall speed glides to the next level

// One row per 10 s of play. The last row also covers longer rounds.
export const LEVELS = [
  { speed: 330, interval: 0.72, red: 0.20, double: 0.00 },
  { speed: 400, interval: 0.66, red: 0.28, double: 0.08 },
  { speed: 480, interval: 0.62, red: 0.34, double: 0.12 },
  { speed: 570, interval: 0.58, red: 0.40, double: 0.18 },
  { speed: 670, interval: 0.55, red: 0.45, double: 0.24 },
];

// Hits in a row for each step of the score multiplier.
export const COMBO_STEP = 5;

export const INTERVAL_JITTER = 0.15; // +-15 %
export const MIN_LANE_GAP_PX = 340; // between two clouds in one lane

// One gold cloud per 15 s block, starting at 15 s, so every round offers the same number.
export const GOLD_BLOCK_SECONDS = 15;
export const GOLD_SPREAD_SECONDS = 9;
