// Score, combo multiplier, lives and the floating "+50" popups.
// Scoring pays for risk: a gold tip is worth 5x a safe stitch, and a chain of
// clean stitches multiplies everything.

import { TUNING } from './config.js';

export function createScoring() {
  return {
    score: 0,
    best: 0,
    combo: 0,
    multiplier: 1,
    lives: TUNING.lives,
    popups: [],

    loadBest() {
      try {
        this.best = Number(window.localStorage.getItem('hemshift-best') || 0) || 0;
      } catch {
        this.best = 0;
      }
    },

    saveBest() {
      if (this.score <= this.best) return;
      this.best = this.score;
      try {
        window.localStorage.setItem('hemshift-best', String(this.best));
      } catch {
        // Storage may be blocked; the best score simply does not persist.
      }
    },

    addPoints(base, x, y, label) {
      const gained = base * this.multiplier;
      this.score += gained;
      this.combo += 1;
      this.multiplier = Math.min(
        TUNING.maxMultiplier,
        1 + Math.floor(this.combo / TUNING.comboStep),
      );
      this.popups.push({ x, y, text: `+${gained}${label ? ' ' + label : ''}`, life: 1 });
      return gained;
    },

    breakCombo() {
      this.combo = 0;
      this.multiplier = 1;
    },

    loseLife() {
      this.lives = Math.max(0, this.lives - 1);
      this.breakCombo();
      return this.lives;
    },

    reset() {
      this.score = 0;
      this.combo = 0;
      this.multiplier = 1;
      this.lives = TUNING.lives;
      this.popups = [];
    },

    update(dt) {
      for (const p of this.popups) {
        p.life -= dt * 0.9;
        p.y -= 34 * dt;
      }
      this.popups = this.popups.filter((p) => p.life > 0);
    },
  };
}
