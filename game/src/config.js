// HEM SHIFT — configuration: canvas, palette, tuning, wave schedules.
// One place for every number the rest of the game reads.

export const VIEW = {
  width: 960,
  height: 600,
  hudHeight: 64,
  stitchX: 300,
};

export const PALETTE = {
  cloth: '#1b1f3b',
  clothDark: '#141830',
  weave: '#262c52',
  cream: '#f5ebd7',
  creamDim: '#cfc4a8',
  crimson: '#e63946',
  crimsonDark: '#8f1d27',
  gold: '#ffc233',
  goldDark: '#b97f0e',
  mint: '#5ee6a8',
  mintDark: '#1f7a4d',
  brass: '#c9a227',
  brassDark: '#2b1d0e',
  needle: '#e8ecf4',
  thread: '#ff4d6d',
  hudBand: '#0d0f1e',
  hudText: '#ffffff',
  hudMuted: '#9aa3c7',
  danger: '#ff5964',
};

export const TUNING = {
  lives: 3,
  // Needle travel: mouse is 1:1, arrows move this fast (px per second).
  arrowSpeed: 620,
  // A stitch pair counts when its centre is this close to the stitch line.
  lineWindow: 30,
  // How far the needle may be from a pair's y and still stitch it.
  safeTolerance: 30,
  goldTolerance: 13,
  // A wrong press freezes the needle this long (seconds).
  snagFreeze: 0.35,
  // Tear front (mint pair) trails the gold tip by this many px.
  tipTrail: 78,
  // Tear escape line: a tear is lost once its gold pair passes this x.
  escapeX: 96,
  // Base scroll speed (px/s) and per-wave growth.
  baseSpeed: 58,
  speedPerWave: 9,
  maxSpeed: 148,
  // Tears per wave and spawn gap.
  baseTearCount: 6,
  tearsPerWave: 2,
  baseSpawnGap: 1.55,
  minSpawnGap: 0.72,
  spawnGapPerWave: 0.07,
  // Points.
  safePoints: 10,
  goldPoints: 50,
  waveBonus: 25,
  // Combo: every 3 chained stitches raises the multiplier, capped here.
  comboStep: 3,
  maxMultiplier: 4,
  // Tear sizes.
  minTearLength: 84,
  maxTearLength: 168,
  // How long the wave banner shows (seconds).
  bannerTime: 1.6,
};

// Wave schedule: one entry per wave; later waves reuse the last entry's shape.
export function wavePlan(wave) {
  const w = Math.max(1, wave);
  return {
    wave: w,
    tearCount: TUNING.baseTearCount + TUNING.tearsPerWave * (w - 1),
    speed: Math.min(
      TUNING.maxSpeed,
      TUNING.baseSpeed + TUNING.speedPerWave * (w - 1),
    ),
    spawnGap: Math.max(
      TUNING.minSpawnGap,
      TUNING.baseSpawnGap - TUNING.spawnGapPerWave * (w - 1),
    ),
    // From wave 3, some spawns arrive as a staggered twin pair.
    twins: w >= 3,
    twinChance: w >= 5 ? 0.45 : 0.3,
    // From wave 5 the gold tip gets tighter and tears get longer.
    goldTolerance:
      w >= 5 ? TUNING.goldTolerance - 3 : TUNING.goldTolerance,
    longTears: w >= 5,
  };
}
