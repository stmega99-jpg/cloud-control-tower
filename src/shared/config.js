const KEY = 'cc.config.v1';

export const DEFAULT_CONFIG = Object.freeze({
  roundSeconds: 45,
  targetScore: 10000,
  targetIcon: 'star',
  sound: true,
  attractIdleSeconds: 20,
});

// Always returns a new object. Missing or unreadable values fall back to the defaults.
export function loadConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      return { ...DEFAULT_CONFIG, ...saved };
    }
  } catch (err) {
    console.warn('Config could not be read, using defaults.', err);
  }
  return { ...DEFAULT_CONFIG };
}

export function saveConfig(cfg) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cfg));
  } catch (err) {
    console.warn('Config could not be saved.', err);
  }
}
