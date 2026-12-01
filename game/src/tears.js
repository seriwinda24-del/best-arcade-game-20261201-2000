// Tears: the scrolling cloth damage the player repairs. Each tear is a
// diagonal slit with two stitch pairs on it — a wide mint pair near the front
// (safe, 10 points) and a narrow gold pair at the trailing tip (risky, 50).
// Stitching the mint pair seals the whole tear at once; waiting for the gold
// tip pays 5x but a tear whose gold tip scrolls past the line escapes and
// costs a life. One tear, one decision, readable at a glance.

import { VIEW, TUNING, wavePlan } from './config.js';
import { range, chance } from './random.js';

let tearId = 0;

export function makeTear(rng, plan, x, anchorY) {
  const length = plan.longTears
    ? range(rng, TUNING.minTearLength * 1.15, TUNING.maxTearLength * 1.25)
    : range(rng, TUNING.minTearLength, TUNING.maxTearLength);
  // The slit leans: the front (mint) end sits higher than the trailing tip.
  const lean = range(rng, 18, 46) * (chance(rng, 0.5) ? 1 : -1);
  return {
    id: tearId++,
    x,
    anchorY,
    length,
    lean,
    // Mint pair: front of the slit, generous window, 10 points.
    mint: { dx: 0, dy: -length * 0.28, tolerance: TUNING.safeTolerance },
    // Gold pair: the tip, trailing behind, tight window, 50 points.
    gold: {
      dx: -TUNING.tipTrail,
      dy: length * 0.3,
      tolerance: plan.goldTolerance,
    },
    state: 'open', // open | stitched | escaped
    flash: 0,
  };
}

export function pairPosition(tear, pair) {
  return { x: tear.x + pair.dx, y: tear.anchorY + pair.dy };
}

export function createTearField(rng) {
  const field = {
    tears: [],
    spawnTimer: 0,
    toSpawn: 0,
    waveActive: false,
    plan: wavePlan(1),

    startWave(wave) {
      this.plan = wavePlan(wave);
      this.toSpawn = this.plan.tearCount;
      this.spawnTimer = 0.4;
      this.waveActive = true;
    },

    spawnOne() {
      const y = range(
        this.rng,
        VIEW.hudHeight + 70,
        VIEW.height - 70,
      );
      const tear = makeTear(this.rng, this.plan, VIEW.width + 60, y);
      this.tears.push(tear);
      if (this.plan.twins && chance(this.rng, this.plan.twinChance)) {
        const twinY = Math.max(
          VIEW.hudHeight + 60,
          Math.min(VIEW.height - 60, y + (chance(this.rng, 0.5) ? 190 : -190)),
        );
        this.tears.push(
          makeTear(this.rng, this.plan, VIEW.width + 130, twinY),
        );
        this.toSpawn = Math.max(0, this.toSpawn - 1);
      }
    },

    update(dt) {
      if (this.toSpawn > 0) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.spawnOne();
          this.toSpawn -= 1;
          this.spawnTimer = this.plan.spawnGap;
        }
      }
      for (const tear of this.tears) {
        tear.x -= this.plan.speed * dt;
        if (tear.flash > 0) tear.flash -= dt;
      }
      this.tears = this.tears.filter(
        (t) => (t.state === 'open' || t.flash > 0),
      );
    },

    // The stitch attempt: the nearest pair whose centre is at the stitch line
    // and whose y the needle covers. Returns the hit, or null.
    tryStitch(needleY) {
      let best = null;
      let bestDist = Infinity;
      for (const tear of this.tears) {
        if (tear.state !== 'open') continue;
        for (const kind of ['mint', 'gold']) {
          const pair = tear[kind];
          const pos = pairPosition(tear, pair);
          if (Math.abs(pos.x - VIEW.stitchX) > TUNING.lineWindow) continue;
          const dy = Math.abs(needleY - pos.y);
          if (dy > pair.tolerance) continue;
          const dist = Math.abs(pos.x - VIEW.stitchX) + dy;
          if (dist < bestDist) {
            bestDist = dist;
            best = { tear, kind, pos };
          }
        }
      }
      return best;
    },

    // Tears whose gold tip has scrolled past the escape line, still open.
    escapedTears() {
      return this.tears.filter(
        (t) =>
          t.state === 'open' &&
          pairPosition(t, t.gold).x < TUNING.escapeX,
      );
    },

    // A wave is done when nothing is left to spawn and no tear is open.
    waveDone() {
      return (
        this.waveActive &&
        this.toSpawn === 0 &&
        !this.tears.some((t) => t.state === 'open')
      );
    },

    clear() {
      this.tears = [];
      this.toSpawn = 0;
      this.waveActive = false;
    },
  };
  field.rng = rng;
  return field;
}
