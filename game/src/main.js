// HEM SHIFT — game loop and state machine.
// Phases: title → playing → banner (between waves) → playing … → gameover.
// The needle moves every frame the pointer or keys say so; a stitch press is
// answered the same frame it arrives.

import { VIEW, TUNING, wavePlan } from './config.js';
import { makeRng } from './random.js';
import { createInput } from './input.js';
import { createScoring } from './scoring.js';
import { createTearField, pairPosition } from './tears.js';
import { render } from './render.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export function createGame(seed) {
  const rng = makeRng(seed);
  const input = createInput(canvas);
  const scoring = createScoring();
  scoring.loadBest();
  const tears = createTearField(rng);

  const game = {
    time: 0,
    phase: 'title',
    wave: 1,
    needleY: (VIEW.height + VIEW.hudHeight) / 2,
    frozen: 0,
    banner: null,
    scoring,
    tears,
    rng,
    input,
    deathReason: '',
    shotMode: null,
  };

  function startRun() {
    scoring.reset();
    tears.clear();
    game.wave = 1;
    game.deathReason = '';
    tears.startWave(1);
    game.banner = {
      text: 'WAVE 01',
      sub: 'Stitch every tear before it escapes',
      age: 0,
    };
    game.phase = 'banner';
    game.bannerTime = 0;
  }

  function startWave(wave) {
    game.wave = wave;
    tears.startWave(wave);
    const plan = wavePlan(wave);
    game.banner = {
      text: `WAVE ${String(wave).padStart(2, '0')}`,
      sub:
        wave >= 5
          ? 'Faster cloth · tighter gold tips · twin tears'
          : wave >= 3
            ? 'Twin tears arrive — watch both stitch lines'
            : 'Stitch every tear before it escapes',
      age: 0,
    };
    game.phase = 'banner';
    game.bannerTime = 0;
    void plan;
  }

  function endRun(reason) {
    game.deathReason = reason;
    game.phase = 'gameover';
    scoring.saveBest();
    sfx.gameOver();
  }

  function stitchAttempt() {
    if (game.frozen > 0) return;
    const hit = tears.tryStitch(game.needleY);
    if (!hit) {
      // A snag: nothing at the line. Brief freeze, combo lost, no life lost.
      game.frozen = TUNING.snagFreeze;
      scoring.breakCombo();
      sfx.snag();
      return;
    }
    const { tear, kind, pos } = hit;
    tear.state = 'stitched';
    tear.flash = 1;
    if (kind === 'gold') {
      scoring.addPoints(TUNING.goldPoints, pos.x, pos.y, 'GOLD');
      sfx.gold();
    } else {
      scoring.addPoints(TUNING.safePoints, pos.x, pos.y, '');
      sfx.stitch();
    }
  }

  function update(dt) {
    game.time += dt;
    if (input.consumeMute()) sfx.toggleMute();

    if (game.phase === 'title') {
      if (input.consumeAnyKey()) {
        sfx.unlock();
        startRun();
      }
      return;
    }
    if (game.phase === 'gameover') {
      if (input.consumeAnyKey()) startRun();
      return;
    }
    if (game.phase === 'paused') {
      if (input.consumePause()) game.phase = game.pausedFrom || 'playing';
      return;
    }
    if (input.consumePause()) {
      game.pausedFrom = game.phase;
      game.phase = 'paused';
      return;
    }

    // Needle follows the pointer; arrow keys nudge it.
    const st = input.state;
    if (st.pointerInside) game.needleY = st.pointerY;
    if (st.up) game.needleY -= TUNING.arrowSpeed * dt;
    if (st.down) game.needleY += TUNING.arrowSpeed * dt;
    game.needleY = Math.max(
      VIEW.hudHeight + 30,
      Math.min(VIEW.height - 24, game.needleY),
    );
    if (game.frozen > 0) game.frozen -= dt;

    if (game.phase === 'banner') {
      game.bannerTime += dt;
      if (game.banner) game.banner.age = game.bannerTime;
      if (game.bannerTime >= TUNING.bannerTime) {
        game.banner = null;
        game.phase = 'playing';
      }
      return;
    }

    // Playing.
    if (input.consumePress()) stitchAttempt();
    tears.update(dt);
    scoring.update(dt);

    for (const tear of tears.escapedTears()) {
      tear.state = 'escaped';
      tear.flash = 0.8;
      const left = scoring.loseLife();
      sfx.escape();
      game.deathReason = 'A gold-tipped tear slipped past the stitch line.';
      if (left <= 0) {
        endRun(game.deathReason);
        return;
      }
    }

    if (tears.waveDone()) {
      const bonus = TUNING.waveBonus * game.wave;
      scoring.score += bonus;
      scoring.popups.push({
        x: VIEW.width / 2,
        y: 200,
        text: `WAVE BONUS +${bonus}`,
        life: 1,
      });
      sfx.waveClear();
      startWave(game.wave + 1);
    }
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!game.shotMode) update(dt);
    render(ctx, game);
    requestAnimationFrame(frame);
  }

  // Screenshot staging (?shot=start|play|late|end): the game builds a fixed,
  // deterministic state with its own real code and holds it still, so the
  // screenshots are true renders of the game.
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    game.shotMode = shot;
    applyShot(game, shot, rng);
  }

  requestAnimationFrame(frame);

  // Debug handle for automated play-tests (read-only state view).
  window.HEMSHIFT_DEBUG = {
    get phase() {
      return game.phase;
    },
    get score() {
      return scoring.score;
    },
    get lives() {
      return scoring.lives;
    },
    get wave() {
      return game.wave;
    },
    get needleY() {
      return game.needleY;
    },
    get tears() {
      return tears.tears.map((t) => ({
        x: Math.round(t.x),
        y: Math.round(t.anchorY),
        state: t.state,
      }));
    },
    start: startRun,
    press: stitchAttempt,
  };
  return game;
}

createGame(20261201);
