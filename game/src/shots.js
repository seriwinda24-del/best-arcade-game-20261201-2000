// Deterministic staged states for the screenshots (?shot=...). Each stage
// builds its state through the game's own objects — real tears, real scoring,
// real HUD — and then holds the frame still. No pixels are faked: the render
// path is the same one players see.

import { VIEW, TUNING } from './config.js';
import { makeTear } from './tears.js';

function placeTear(field, rng, x, y, length) {
  const tear = makeTear(rng, field.plan, x, y);
  tear.length = length;
  return tear;
}

export function applyShot(game, shot, rng) {
  const { scoring, tears } = game;
  scoring.loadBest();

  if (shot === 'start') {
    game.phase = 'title';
    // One slow practice tear drifting in clear of the title text, low left.
    tears.plan = { speed: 40, goldTolerance: TUNING.goldTolerance };
    const t = placeTear(tears, rng, 170, 470, 120);
    tears.tears = [t];
    game.needleY = 300;
    return;
  }

  if (shot === 'play') {
    game.phase = 'playing';
    game.wave = 2;
    scoring.score = 210;
    scoring.combo = 4;
    scoring.multiplier = 2;
    tears.plan = { speed: 0, goldTolerance: TUNING.goldTolerance };
    // A gold tip exactly on the stitch line under the needle, a mint pair
    // already stitched into a bright seam, and the next tear approaching.
    const gold = placeTear(tears, rng, VIEW.stitchX + TUNING.tipTrail, 300, 140);
    const sealed = placeTear(tears, rng, 190, 430, 120);
    sealed.state = 'stitched';
    sealed.flash = 1;
    const next = placeTear(tears, rng, 700, 210, 110);
    tears.tears = [gold, sealed, next];
    game.needleY = 300 + 140 * 0.3;
    scoring.popups.push({ x: VIEW.stitchX + 130, y: 180, text: '+50 GOLD', life: 1 });
    return;
  }

  if (shot === 'late') {
    game.phase = 'playing';
    game.wave = 5;
    scoring.score = 840;
    scoring.combo = 7;
    scoring.multiplier = 3;
    scoring.lives = 1;
    tears.plan = { speed: 0, goldTolerance: TUNING.goldTolerance - 3 };
    // The gold-vs-safe conflict: two tears at once, one gold tip at the line,
    // one mint pair arriving just behind it.
    const a = placeTear(tears, rng, VIEW.stitchX + TUNING.tipTrail, 260, 150);
    const b = placeTear(tears, rng, VIEW.stitchX + 90, 430, 130);
    const c = placeTear(tears, rng, 760, 180, 120);
    tears.tears = [a, b, c];
    game.needleY = 260 + 150 * 0.3;
    // No wave banner here: the HUD already says WAVE 05, and the banner
    // would cover the tear at the stitch line.
    return;
  }

  if (shot === 'end') {
    game.phase = 'gameover';
    game.wave = 6;
    scoring.score = 840;
    scoring.best = 840;
    scoring.lives = 0;
    tears.plan = { speed: 0, goldTolerance: TUNING.goldTolerance };
    const escaped = placeTear(tears, rng, 120, 300, 140);
    escaped.state = 'escaped';
    escaped.flash = 0.8;
    tears.tears = [escaped];
    return;
  }
}
