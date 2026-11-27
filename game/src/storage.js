// Persistent localStorage records for high scores, best distance, escapes, and unlocked badges.

const STORAGE_KEY = 'off_the_menu_turkey_escape_v1';

const DEFAULT_SAVE = {
  bestScore: 0,
  bestDistance: 0,
  escapes: 0,
  runs: 0,
  achievements: [],
};

export function loadSaveData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, achievements: [] };
    const parsed = JSON.parse(raw);
    return {
      bestScore: Number(parsed.bestScore) || 0,
      bestDistance: Number(parsed.bestDistance) || 0,
      escapes: Number(parsed.escapes) || 0,
      runs: Number(parsed.runs) || 0,
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements.slice(0, 12) : [],
    };
  } catch {
    return { ...DEFAULT_SAVE, achievements: [] };
  }
}

export function saveRunData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function recordRunSummary(save, summary) {
  const next = {
    bestScore: Math.max(save.bestScore, Math.floor(summary.score)),
    bestDistance: Math.max(save.bestDistance, Math.floor(summary.distanceMeters)),
    escapes: save.escapes + (summary.escaped ? 1 : 0),
    runs: save.runs + 1,
    achievements: [...save.achievements],
  };

  const newlyUnlocked = [];
  const grant = (id) => {
    if (!next.achievements.includes(id)) {
      next.achievements.push(id);
      newlyUnlocked.push(id);
    }
  };

  if (summary.escaped) grant('first_escape');
  if (summary.closeCalls >= 4) grant('close_shave');
  if (summary.hiddenDodges >= 1) grant('ghost_hay');
  if (summary.farmerSlips >= 1) grant('chef_nightmare');
  if (summary.escaped && summary.livesLeft >= 3) grant('iron_plume');
  if (summary.cornCollected >= 25) grant('corn_bandit');

  saveRunData(next);
  return { save: next, newlyUnlocked };
}

export function computeStarRating(summary) {
  if (!summary.escaped) {
    return summary.distanceMeters >= 550 ? 2 : summary.distanceMeters >= 240 ? 1 : 0;
  }
  let stars = 1;
  if (summary.score >= 3200 || summary.closeCalls >= 3) stars = 2;
  if (summary.score >= 4800 && summary.livesLeft >= 2) stars = 3;
  return stars;
}
