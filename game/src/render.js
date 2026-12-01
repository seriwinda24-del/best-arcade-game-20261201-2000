// All drawing: the woven cloth, the tears and eyelets, the needle, the HUD
// and every screen. Nothing here changes game state; it only paints it.

import { VIEW, PALETTE, TUNING } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCloth(ctx, time) {
  ctx.fillStyle = PALETTE.cloth;
  ctx.fillRect(0, VIEW.hudHeight, VIEW.width, VIEW.height - VIEW.hudHeight);
  // Woven threads: faint horizontal lines drifting with the scroll.
  ctx.strokeStyle = PALETTE.weave;
  ctx.lineWidth = 1;
  const offset = (time * 12) % 14;
  for (let y = VIEW.hudHeight + 6 - offset; y < VIEW.height; y += 14) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  // Vertical weave, fainter.
  ctx.strokeStyle = 'rgba(38,44,82,0.55)';
  for (let x = 7; x < VIEW.width; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, VIEW.hudHeight);
    ctx.lineTo(x, VIEW.height);
    ctx.stroke();
  }
  // Faint woven diamond lattice, so the cloth reads as fabric, not void.
  ctx.strokeStyle = 'rgba(245,235,215,0.05)';
  ctx.lineWidth = 1;
  for (let gy = VIEW.hudHeight + 20; gy < VIEW.height; gy += 72) {
    for (let gx = 36; gx < VIEW.width; gx += 72) {
      ctx.beginPath();
      ctx.moveTo(gx, gy - 12);
      ctx.lineTo(gx + 12, gy);
      ctx.lineTo(gx, gy + 12);
      ctx.lineTo(gx - 12, gy);
      ctx.closePath();
      ctx.stroke();
    }
  }
  // Cream tapestry border at the cloth's lower edge.
  ctx.fillStyle = PALETTE.creamDim;
  ctx.fillRect(0, VIEW.height - 10, VIEW.width, 4);
  ctx.fillStyle = PALETTE.crimson;
  for (let x = 12; x < VIEW.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, VIEW.height - 10);
    ctx.lineTo(x + 8, VIEW.height - 2);
    ctx.lineTo(x + 16, VIEW.height - 10);
    ctx.closePath();
    ctx.fill();
  }
}

function drawStitchLine(ctx, time) {
  const x = VIEW.stitchX;
  const pulse = 0.55 + 0.25 * Math.sin(time * 3);
  ctx.save();
  ctx.strokeStyle = `rgba(245,235,215,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(x, VIEW.hudHeight + 8);
  ctx.lineTo(x, VIEW.height - 14);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = PALETTE.hudMuted;
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('S T I T C H   L I N E', x, VIEW.hudHeight + 22);
}

function tearPath(ctx, tear) {
  // A wide jagged rip: a spine from the wide top end to the trailing tip,
  // with two frayed lips offset perpendicular to the spine.
  const top = { x: tear.x + 14, y: tear.anchorY - tear.length / 2 };
  const bottom = {
    x: tear.x - TUNING.tipTrail - 6,
    y: tear.anchorY + tear.length / 2,
  };
  const mid = {
    x: tear.x - TUNING.tipTrail / 2,
    y: tear.anchorY + tear.lean * 0.4,
  };
  const spine = [top, mid, bottom];
  const half = 11;
  const left = [];
  const right = [];
  for (let i = 0; i < spine.length; i++) {
    const p = spine[i];
    const q = spine[Math.min(i + 1, spine.length - 1)];
    const r = spine[Math.max(i - 1, 0)];
    let dx = q.x - r.x;
    let dy = q.y - r.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    // Perpendicular, with a jagged bite so the rip looks torn, not cut.
    const bite = (i === 1 ? 5 : 0) + (i === 0 ? 2 : 0);
    const px = -dy;
    const py = dx;
    left.push({ x: p.x + px * (half + bite), y: p.y + py * (half + bite) });
    right.push({ x: p.x - px * (half - bite * 0.5), y: p.y - py * (half - bite * 0.5) });
  }
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  ctx.lineTo(left[1].x, left[1].y);
  ctx.lineTo(left[2].x, left[2].y);
  ctx.lineTo(right[2].x, right[2].y);
  ctx.lineTo(right[1].x, right[1].y);
  ctx.lineTo(right[0].x, right[0].y);
  ctx.closePath();
  return { spine, left, right };
}

function drawEyelet(ctx, pos, kind, time, urgent) {
  const isGold = kind === 'gold';
  const r = isGold ? 13 : 16;
  const colour = isGold ? PALETTE.gold : PALETTE.mint;
  const dark = isGold ? PALETTE.goldDark : PALETTE.mintDark;
  ctx.save();
  if (isGold) {
    const tw = 0.75 + 0.25 * Math.sin(time * 6 + pos.x * 0.05);
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = 14 * tw;
  }
  if (urgent) {
    ctx.strokeStyle = PALETTE.danger;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r + 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.stroke();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Value tag to the left of the pair, clear of the needle and its aim ring.
  ctx.fillStyle = isGold ? PALETTE.gold : PALETTE.mint;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(isGold ? '50' : '10', pos.x - r - 8, pos.y + 5);
}

function drawTear(ctx, tear, time) {
  const urgent =
    tear.state === 'open' &&
    tear.x - TUNING.tipTrail < VIEW.stitchX + 120;
  ctx.save();
  if (tear.state === 'stitched') {
    // A sealed tear: bright cross-stitches along the slit's spine.
    ctx.globalAlpha = Math.max(0, tear.flash);
    ctx.strokeStyle = PALETTE.thread;
    ctx.lineWidth = 4;
    const { spine } = tearPath(ctx, tear);
    for (let i = 0; i < spine.length - 1; i++) {
      const a = spine[i];
      const b = spine[i + 1];
      const steps = 4;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t;
        ctx.beginPath();
        ctx.moveTo(x - 8, y - 8);
        ctx.lineTo(x + 8, y + 8);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }
  const { spine, left, right } = tearPath(ctx, tear);
  ctx.fillStyle = PALETTE.crimson;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.crimsonDark;
  ctx.stroke();
  // Cream frayed lips along both sides of the slit.
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 1.5;
  for (const lip of [left, right]) {
    ctx.beginPath();
    ctx.moveTo(lip[0].x, lip[0].y);
    ctx.lineTo(lip[1].x, lip[1].y);
    ctx.lineTo(lip[2].x, lip[2].y);
    ctx.stroke();
  }
  ctx.restore();
  void spine;

  const mintPos = { x: tear.x, y: tear.anchorY - tear.length * 0.28 };
  const goldPos = {
    x: tear.x - TUNING.tipTrail,
    y: tear.anchorY + tear.length * 0.3,
  };
  drawEyelet(ctx, mintPos, 'mint', time, false);
  drawEyelet(ctx, goldPos, 'gold', time, urgent);
}

function drawNeedle(ctx, needleY, frozen, time) {
  const x = VIEW.stitchX;
  ctx.save();
  // Thread trailing up from the needle's eye.
  ctx.strokeStyle = PALETTE.thread;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 52, needleY - 30);
  ctx.quadraticCurveTo(x - 96, needleY - 64, x - 72, needleY - 108);
  ctx.stroke();
  // The needle: a long blade whose tip points at the stitch point and whose
  // body runs up-left, so the eyelet it aims at stays visible.
  ctx.translate(x - 6, needleY);
  ctx.rotate(-0.55);
  ctx.fillStyle = frozen ? '#8a90a8' : PALETTE.needle;
  ctx.beginPath();
  ctx.moveTo(-72, -3.5);
  ctx.lineTo(-8, -2.5);
  ctx.lineTo(6, 0);
  ctx.lineTo(-8, 2.5);
  ctx.lineTo(-72, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(43,29,14,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(-64, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.thread;
  ctx.beginPath();
  ctx.arc(-64, 0, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Aim ring: shows the stitch tolerance around the needle tip.
  ctx.save();
  ctx.strokeStyle = frozen
    ? 'rgba(138,144,168,0.7)'
    : 'rgba(245,235,215,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, needleY, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPopups(ctx, popups) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Verdana, sans-serif';
  for (const p of popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.restore();
}

function drawSpool(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  if (!filled) ctx.globalAlpha = 0.35;
  ctx.fillStyle = filled ? PALETTE.thread : '#5a6080';
  ctx.fillRect(-9, -8, 18, 16);
  ctx.fillStyle = filled ? '#ff8ba0' : '#3a4060';
  ctx.fillRect(-11, -10, 22, 4);
  ctx.fillRect(-11, 6, 22, 4);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-9, -8, 18, 16);
  ctx.restore();
}

export function drawHud(ctx, scoring, wave) {
  ctx.fillStyle = PALETTE.hudBand;
  ctx.fillRect(0, 0, VIEW.width, VIEW.hudHeight);
  ctx.fillStyle = PALETTE.thread;
  ctx.fillRect(0, VIEW.hudHeight - 3, VIEW.width, 3);

  ctx.textBaseline = 'alphabetic';
  // Wave, top-left.
  ctx.fillStyle = PALETTE.hudMuted;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WAVE', 20, 24);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText(String(wave).padStart(2, '0'), 20, 52);

  // Score, top-centre.
  ctx.fillStyle = PALETTE.hudMuted;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('S C O R E', VIEW.width / 2, 24);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 30px Verdana, sans-serif';
  ctx.fillText(
    String(scoring.score).padStart(4, '0'),
    VIEW.width / 2,
    54,
  );
  if (scoring.multiplier > 1) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.fillText(
      `COMBO x${scoring.multiplier}`,
      VIEW.width / 2 + 118,
      50,
    );
  }

  // Lives (spools), top-right.
  ctx.fillStyle = PALETTE.hudMuted;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('SPOOLS', VIEW.width - 20, 24);
  for (let i = 0; i < TUNING.lives; i++) {
    drawSpool(ctx, VIEW.width - 30 - i * 30, 44, i < scoring.lives);
  }
}

function centreText(ctx, text, y, font, colour) {
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillStyle = colour;
  ctx.fillText(text, VIEW.width / 2, y);
}

function drawTitle(ctx, scoring, time) {
  ctx.fillStyle = 'rgba(13,15,30,0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const bob = Math.sin(time * 1.6) * 6;
  centreText(ctx, 'HEM SHIFT', 190 + bob, 'bold 72px Georgia, serif', PALETTE.cream);
  centreText(
    ctx,
    '— repair the moving tapestry —',
    228 + bob,
    'italic 20px Georgia, serif',
    PALETTE.hudMuted,
  );
  centreText(
    ctx,
    'Move the needle with your MOUSE or ↑ ↓ keys.',
    320,
    'bold 19px Verdana, sans-serif',
    PALETTE.cream,
  );
  centreText(
    ctx,
    'CLICK or press SPACE on an eyelet at the stitch line.',
    350,
    'bold 19px Verdana, sans-serif',
    PALETTE.cream,
  );
  centreText(
    ctx,
    'Mint eyelet = 10 safe points.  Gold tip = 50 — but miss it and the tear escapes.',
    380,
    '16px Verdana, sans-serif',
    PALETTE.mint,
  );
  centreText(
    ctx,
    'A tear that scrolls past costs one spool. Three spools, then the cloth is ruined.',
    408,
    '16px Verdana, sans-serif',
    PALETTE.hudMuted,
  );
  const blink = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.save();
  ctx.globalAlpha = blink;
  centreText(
    ctx,
    'CLICK OR PRESS SPACE TO START',
    480,
    'bold 22px Verdana, sans-serif',
    PALETTE.gold,
  );
  ctx.restore();
  if (scoring.best > 0) {
    centreText(
      ctx,
      `BEST  ${String(scoring.best).padStart(4, '0')}`,
      530,
      'bold 16px Verdana, sans-serif',
      PALETTE.hudMuted,
    );
  }
  centreText(
    ctx,
    'M mute  ·  P pause',
    566,
    '13px Verdana, sans-serif',
    PALETTE.hudMuted,
  );
}

function drawBanner(ctx, text, sub, time) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, time * 4);
  centreText(ctx, text, 250, 'bold 54px Georgia, serif', PALETTE.cream);
  if (sub) centreText(ctx, sub, 292, 'bold 18px Verdana, sans-serif', PALETTE.gold);
  ctx.restore();
}

function drawGameOver(ctx, scoring, wave) {
  ctx.fillStyle = 'rgba(13,15,30,0.86)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  centreText(ctx, 'THE CLOTH IS RUINED', 170, 'bold 52px Georgia, serif', PALETTE.crimson);
  centreText(ctx, 'GAME OVER', 220, 'bold 24px Verdana, sans-serif', PALETTE.cream);
  centreText(ctx, 'FINAL SCORE', 300, 'bold 14px Verdana, sans-serif', PALETTE.hudMuted);
  centreText(
    ctx,
    String(scoring.score).padStart(4, '0'),
    360,
    'bold 64px Verdana, sans-serif',
    PALETTE.gold,
  );
  centreText(
    ctx,
    `WAVE REACHED  ${wave}    ·    BEST  ${String(Math.max(scoring.best, scoring.score)).padStart(4, '0')}`,
    410,
    'bold 16px Verdana, sans-serif',
    PALETTE.cream,
  );
  const reason =
    scoring.lives === 0
      ? 'All three spools are spent — too many tears escaped.'
      : '';
  if (reason) centreText(ctx, reason, 446, '15px Verdana, sans-serif', PALETTE.hudMuted);
  centreText(
    ctx,
    'PRESS SPACE TO RETRY — INSTANT RESTART',
    500,
    'bold 20px Verdana, sans-serif',
    PALETTE.mint,
  );
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(13,15,30,0.7)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  centreText(ctx, 'PAUSED', 280, 'bold 56px Georgia, serif', PALETTE.cream);
  centreText(ctx, 'Press P to resume', 330, '18px Verdana, sans-serif', PALETTE.hudMuted);
}

export function render(ctx, game) {
  const { time, scoring, wave, tears, needleY, frozen, phase, banner } = game;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawCloth(ctx, time);
  drawStitchLine(ctx, time);
  for (const tear of tears.tears) drawTear(ctx, tear, time);
  if (phase === 'playing' || phase === 'banner' || phase === 'paused') {
    drawNeedle(ctx, needleY, frozen, time);
  }
  drawPopups(ctx, scoring.popups);
  drawHud(ctx, scoring, wave);
  if (banner) drawBanner(ctx, banner.text, banner.sub, banner.age);
  if (phase === 'title') drawTitle(ctx, scoring, time);
  if (phase === 'gameover') drawGameOver(ctx, scoring, wave);
  if (phase === 'paused') drawPaused(ctx);
}
