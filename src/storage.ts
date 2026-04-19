const LEVEL_KEY = 'tap-arrow-away:level';
const BEST_KEY = 'tap-arrow-away:best';

export function loadCurrentLevel(): number {
  try {
    const v = localStorage.getItem(LEVEL_KEY);
    if (!v) return 1;
    const n = parseInt(v, 10);
    if (!Number.isFinite(n) || n < 1) return 1;
    return n;
  } catch {
    return 1;
  }
}

export function saveCurrentLevel(level: number): void {
  try {
    localStorage.setItem(LEVEL_KEY, String(level));
    const best = loadBest();
    if (level > best) localStorage.setItem(BEST_KEY, String(level));
  } catch {
    // storage unavailable; silently ignore
  }
}

export function loadBest(): number {
  try {
    const v = localStorage.getItem(BEST_KEY);
    if (!v) return 1;
    const n = parseInt(v, 10);
    return Number.isFinite(n) && n >= 1 ? n : 1;
  } catch {
    return 1;
  }
}
