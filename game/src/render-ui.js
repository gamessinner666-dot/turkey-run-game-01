// Sleek dark-walnut & burnished-gold HUD, open-air sunset Title Crest, Pause Overlay, and S-Rank End Screens.

import { ACHIEVEMENT_DEFS, GAME_CONFIG, PALETTE, TURKEY_HATS } from './config.js';
import { getFarmerHudBadge } from './farmer.js';
import { drawBarnHound, drawFarmerCharacter, drawTurkeyCharacter } from './render-actors.js';

function drawWalnutPanel(ctx, x, y, w, h, fill = PALETTE.hudPanel, border = PALETTE.hudGold, radius = 14) {
  ctx.save();
  ctx.fillStyle = 'rgba(14, 6, 3, 0.45)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 4, w, h, radius);
  ctx.fill();

  ctx.fillStyle = fill;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawButton(ctx, input, id, x, y, w, h, label, bgColor, textColor = '#fff9ec', fontSize = 22) {
  input.registerHitbox(id, x, y, w, h);
  const hovered = input.isHovered(id);
  ctx.save();
  const dy = hovered ? -2 : 0;

  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.roundRect(x, y + 5, w, h, 14);
  ctx.fill();

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = hovered ? '#ffe394' : PALETTE.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(x, y + dy, w, h, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.beginPath();
  ctx.roundRect(x + 6, y + dy + 5, w - 12, h * 0.34, 8);
  ctx.fill();

  ctx.fillStyle = textColor;
  ctx.font = `900 ${fontSize}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.strokeText(label, x + w * 0.5, y + dy + h * 0.65);
  ctx.fillText(label, x + w * 0.5, y + dy + h * 0.65);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawFeatherLifeIcon(ctx, x, y, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.fillStyle = active ? '#f7b22c' : 'rgba(255, 232, 198, 0.14)';
  ctx.strokeStyle = active ? PALETTE.ink : 'rgba(255, 220, 175, 0.32)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (active) {
    ctx.fillStyle = '#db3822';
    ctx.beginPath();
    ctx.ellipse(0, -8, 4.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGameplayHud(ctx, state, input, audio) {
  const W = GAME_CONFIG.width;
  const H = GAME_CONFIG.height;
  const t = state.turkey;

  // Top dark roasted-walnut HUD header ribbon (high contrast against bright flames & action!)
  ctx.fillStyle = 'rgba(30, 14, 7, 0.94)';
  ctx.fillRect(0, 0, W, 108);
  ctx.fillStyle = PALETTE.hudGold;
  ctx.fillRect(0, 106, W, 3);

  // 1. Left: FEATHERS + DASH + CORN DECOYS
  drawWalnutPanel(ctx, 16, 12, 318, 84, '#361b0f', '#c99342', 12);
  ctx.fillStyle = '#e7c78f';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('FEATHERS', 30, 30);
  for (let i = 0; i < GAME_CONFIG.maxLives; i++) {
    drawFeatherLifeIcon(ctx, 44 + i * 26, 52, i < t.lives);
  }

  // Dash bar
  const dashReady = 1 - t.dashCooldown / GAME_CONFIG.dashCooldown;
  ctx.fillStyle = '#e7c78f';
  ctx.fillText('FEATHER DASH [SHIFT]', 126, 30);
  ctx.fillStyle = '#1d0d06';
  ctx.beginPath();
  ctx.roundRect(126, 37, 192, 16, 8);
  ctx.fill();
  ctx.fillStyle = dashReady >= 0.99 ? '#f7bd38' : '#c96822';
  ctx.beginPath();
  ctx.roundRect(128, 39, Math.max(0, 188 * dashReady), 12, 6);
  ctx.fill();

  // Decoy button
  input.registerHitbox('hud_decoy', 126, 61, 192, 26);
  ctx.fillStyle = t.decoys > 0 ? '#3f7c37' : '#57463c';
  ctx.strokeStyle = '#e7b154';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(126, 61, 192, 26, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff9eb';
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`CORN DECOYS x${t.decoys} [Q]`, 222, 78);
  ctx.textAlign = 'left';

  // 2. Center: FARMER ALERT BADGE + 4-STAGE ESCAPE PROGRESS BAR
  drawWalnutPanel(ctx, 348, 12, 566, 84, '#361b0f', '#c99342', 12);

  const badge = getFarmerHudBadge(state.farmer);
  ctx.fillStyle = badge.color;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(362, 22, 188, 30, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff8eb';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(badge.text, 456, 42);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe3a8';
  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.fillText(state.currentStage.fullName, 562, 42);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff5dc';
  ctx.font = '900 15px "Trebuchet MS", sans-serif';
  const distText =
    state.mode === 'story'
      ? `${Math.floor(state.distanceMeters)}m / ${GAME_CONFIG.storyGoalMeters}m`
      : `${Math.floor(state.distanceMeters)}m · ENDLESS`;
  ctx.fillText(distText, 900, 42);
  ctx.textAlign = 'left';

  // 4-segment progress track
  const barX = 362;
  const barY = 60;
  const barW = 538;
  const barH = 14;
  ctx.fillStyle = '#1b0c06';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 7);
  ctx.fill();

  const progress =
    state.mode === 'story'
      ? Math.min(1, state.distanceMeters / GAME_CONFIG.storyGoalMeters)
      : (state.distanceMeters % 1200) / 1200;

  const fillGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  fillGrad.addColorStop(0, '#f2a929');
  fillGrad.addColorStop(0.5, '#e65b22');
  fillGrad.addColorStop(1, '#4ab856');
  ctx.fillStyle = fillGrad;
  ctx.beginPath();
  ctx.roundRect(barX + 2, barY + 2, Math.max(12, (barW - 4) * progress), barH - 4, 5);
  ctx.fill();

  ctx.strokeStyle = '#2b140a';
  ctx.lineWidth = 2;
  for (let s = 1; s <= 3; s++) {
    const dx = barX + (barW * s) / 4;
    ctx.beginPath();
    ctx.moveTo(dx, barY);
    ctx.lineTo(dx, barY + barH);
    ctx.stroke();
  }
  ctx.fillStyle = '#d4b483';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText('1. FARMYARD', barX + 12, barY + 27);
  ctx.fillText('2. RED BARN', barX + 150, barY + 27);
  ctx.fillText('3. PANTRY', barX + 292, barY + 27);
  ctx.fillText('4. KITCHEN → DOOR', barX + 412, barY + 27);

  // Pin + mini Farmer & Hound threat pips on the progress track (live Chase Radar!)
  const pinX = barX + 6 + (barW - 12) * progress;
  const farmerLagPx = Math.min(44, Math.max(14, ((state.turkey.x - state.farmer.x) / 600) * 44));
  ctx.fillStyle = '#e03a22';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(Math.max(barX + 8, pinX - farmerLagPx), barY + barH * 0.5, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff5d6';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(pinX, barY + barH * 0.5, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3. Right: CLOSE SHAVE STREAK + SCORE + BEST + SFX & PAUSE
  drawWalnutPanel(ctx, 928, 12, 336, 84, '#361b0f', '#c99342', 12);

  if (state.combo > 1) {
    ctx.fillStyle = '#c83420';
    ctx.strokeStyle = '#ffd76b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(942, 22, 114, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6dc';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`SHAVE x${state.combo}`, 999, 38);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#e7c78f';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText('SCORE', 944, 34);
  }

  ctx.fillStyle = '#ffe58f';
  ctx.font = '900 32px "Trebuchet MS", sans-serif';
  ctx.fillText(Math.floor(state.score).toLocaleString(), 942, 76);

  ctx.fillStyle = '#d4b483';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(`BEST ${Math.max(state.save.bestScore, Math.floor(state.score)).toLocaleString()}`, 1068, 82);

  drawButton(ctx, input, 'hud_mute', 1152, 22, 48, 36, audio.isMuted() ? 'OFF' : 'SFX', '#6b3b1e', '#fff6e0', 13);
  drawButton(ctx, input, 'hud_pause', 1206, 22, 46, 36, 'II', '#8f431e', '#fff6e0', 15);

  // Bottom compact keycap control hint bar
  ctx.fillStyle = 'rgba(24, 11, 5, 0.88)';
  ctx.strokeStyle = '#c99342';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 465, H - 40, 930, 30, 15);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8dfae';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'A / D Pace  ·  SPACE / Click Jump & Hold Flutter  ·  S / E Hide in Cover  ·  SHIFT / R-Click Dash  ·  Q Corn Decoy  ·  P Pause',
    W * 0.5,
    H - 20,
  );
  ctx.textAlign = 'left';

  if (state.stageBannerTimer > 0) {
    const alpha = Math.min(1, state.stageBannerTimer * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    drawWalnutPanel(ctx, W * 0.5 - 280, 124, 560, 74, 'rgba(43, 21, 11, 0.94)', '#f2c152', 16);
    ctx.fillStyle = '#ffe278';
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.currentStage.fullName, W * 0.5, 156);
    ctx.fillStyle = '#f8e2ba';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText(state.currentStage.subtitle, W * 0.5, 182);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

export function drawTitleScreen(ctx, state, input, audio) {
  const W = GAME_CONFIG.width;
  const H = GAME_CONFIG.height;
  const G = GAME_CONFIG.groundY;

  // Dramatic sunset lighting overlay leaving the entire autumn farmyard diorama WIDE OPEN!
  const topGrad = ctx.createLinearGradient(0, 0, 0, 360);
  topGrad.addColorStop(0, 'rgba(34, 14, 6, 0.62)');
  topGrad.addColorStop(1, 'rgba(34, 14, 6, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 360);

  // Live animated farmyard chase showdown right in the foreground!
  const demoTurkey = {
    ...state.turkey,
    grounded: false,
    vy: -60,
    runCycle: state.time * 10,
    wingPhase: state.time * 14,
    squashX: 1,
    squashY: 1,
    hidden: false,
    dashTimer: 0,
    invulnTimer: 0,
  };
  const demoFarmer = {
    ...state.farmer,
    aiState: 'chase',
    runCycle: state.time * 9,
  };
  drawFarmerCharacter(ctx, demoFarmer, 0, 0, state.time, 1.48, { x: 205, y: G - 6 });
  drawBarnHound(ctx, { ...state.hound, aiState: 'chase', runCycle: state.time * 10, barkTimer: 0 }, 0, state.time, 1.32, {
    x: 345,
    y: G - 4,
  });
  drawTurkeyCharacter(
    ctx,
    demoTurkey,
    0,
    state.time,
    1.62,
    { x: 1030, y: G - 36 - Math.abs(Math.sin(state.time * 3.2)) * 26 },
    state.hatIndex || 0,
  );

  // Sculpted open-air wood-and-gold Title Crest floating cleanly in the sunset sky!
  drawWalnutPanel(ctx, W * 0.5 - 405, 36, 810, 304, 'rgba(43, 21, 11, 0.92)', '#f2c152', 24);

  // Top crimson ribbon
  ctx.fillStyle = '#c4321e';
  ctx.strokeStyle = '#ffe082';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 216, 16, 432, 38, 19);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff6de';
  ctx.font = '900 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ A 4-STAGE THANKSGIVING TURKEY ESCAPE ★', W * 0.5, 41);

  // Huge bold comic hand-lettered title ("OFF THE MENU!")
  ctx.font = '900 88px "Trebuchet MS", sans-serif';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 14;
  ctx.strokeText('OFF THE MENU!', W * 0.5, 142);
  const titleGrad = ctx.createLinearGradient(0, 68, 0, 152);
  titleGrad.addColorStop(0, '#fff099');
  titleGrad.addColorStop(0.55, '#f59c24');
  titleGrad.addColorStop(1, '#d63e1c');
  ctx.fillStyle = titleGrad;
  ctx.fillText('OFF THE MENU!', W * 0.5, 142);

  // Crisp 4-stage journey pills
  const stages = ['1. FARMYARD', '2. RED BARN', '3. PANTRY', '4. 425°F KITCHEN'];
  const pillColors = ['#c9671e', '#a83e20', '#8f2d1e', '#c82d1f'];
  stages.forEach((label, i) => {
    const px = W * 0.5 - 344 + i * 174;
    ctx.fillStyle = pillColors[i];
    ctx.strokeStyle = '#f2c152';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px, 168, 164, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff7e4';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(label, px + 82, 187);
  });

  // 3 Distinct Playable Modes!
  drawButton(ctx, input, 'btn_story', W * 0.5 - 374, 214, 240, 62, '▶ PLAY ESCAPE', '#d94520', '#fff8e6', 22);
  drawButton(ctx, input, 'btn_rush', W * 0.5 - 120, 214, 240, 62, 'ROAST RUSH 1.5x', '#b52822', '#ffe999', 20);
  drawButton(ctx, input, 'btn_endless', W * 0.5 + 134, 214, 240, 62, '∞ ENDLESS FEAST', '#3b8440', '#fff8e6', 20);

  // Best score + interactive Hat Wardrobe toggle!
  const hatDef = TURKEY_HATS[state.hatIndex || 0];
  ctx.fillStyle = '#ebd0a2';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText(`BEST SCORE: ${state.save.bestScore.toLocaleString()}   ·   ESCAPES: ${state.save.escapes}`, W * 0.5 - 135, 314);
  drawButton(ctx, input, 'btn_hat', W * 0.5 + 95, 290, 275, 36, `HAT: ${hatDef.label.toUpperCase()}`, '#6c3b1e', '#ffe699', 13);

  // Sound toggle top-right
  drawButton(ctx, input, 'hud_mute', W - 156, 22, 132, 38, audio.isMuted() ? 'SOUND: OFF' : 'SOUND: ON', '#4e2714', '#ffe8b5', 14);

  // Sleek bottom visual control keycap bar (keeps farmyard diorama completely open!)
  drawWalnutPanel(ctx, W * 0.5 - 495, H - 84, 990, 64, 'rgba(32, 15, 7, 0.92)', '#c99342', 14);
  const keys = [
    ['A / D', 'Pace & Sprint'],
    ['SPACE / CLICK', 'Jump & Flutter'],
    ['S / E', 'Hide in Cover'],
    ['SHIFT / R-CLICK', 'Feather Dash'],
    ['Q', 'Corn Decoy'],
  ];
  keys.forEach(([k, desc], i) => {
    const kx = W * 0.5 - 472 + i * 194;
    ctx.fillStyle = '#5e3219';
    ctx.strokeStyle = '#f2c152';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(kx, H - 72, 178, 40, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe585';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.fillText(k, kx + 89, H - 55);
    ctx.fillStyle = '#f5e2c0';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(desc, kx + 89, H - 39);
  });

  ctx.textAlign = 'left';
}

export function drawEndScreen(ctx, state, input) {
  const W = GAME_CONFIG.width;
  const H = GAME_CONFIG.height;
  const G = GAME_CONFIG.groundY;
  const escaped = state.status === 'escaped';

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (escaped) {
    bg.addColorStop(0, '#181b38');
    bg.addColorStop(0.58, '#303661');
    bg.addColorStop(1, '#24402a');
  } else {
    bg.addColorStop(0, '#36120b');
    bg.addColorStop(0.6, '#662112');
    bg.addColorStop(1, '#240d08');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (escaped) {
    const stars = [
      [70, 92, 2.5], [148, 64, 3], [322, 74, 2.2], [412, 118, 3.2],
      [92, 224, 2], [386, 232, 2.6], [462, 66, 2.4], [280, 140, 1.8],
    ];
    ctx.fillStyle = '#fff5cf';
    for (const [sx, sy, sr] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    const moonGlow = ctx.createRadialGradient(235, 176, 24, 235, 176, 220);
    moonGlow.addColorStop(0, 'rgba(255, 246, 200, 0.95)');
    moonGlow.addColorStop(0.35, 'rgba(255, 224, 148, 0.35)');
    moonGlow.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(235, 176, 220, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff5cf';
    ctx.beginPath();
    ctx.arc(235, 176, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1d3329';
    const pines = [[56, G - 18, 1.15], [140, G - 34, 0.95], [372, G - 36, 1.2], [446, G - 14, 1.05]];
    for (const [tx, ty, sc] of pines) {
      ctx.beginPath();
      ctx.moveTo(tx, ty - 175 * sc);
      ctx.lineTo(tx - 48 * sc, ty);
      ctx.lineTo(tx + 48 * sc, ty);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#2d5632';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.quadraticCurveTo(W * 0.25, G - 90, W, G - 10);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#5c3318';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(0, G - 38, 490, 10);
    ctx.strokeRect(-4, G - 38, 494, 10);
    for (let fx = 36; fx < 470; fx += 90) {
      ctx.fillRect(fx, G - 58, 14, 68);
      ctx.strokeRect(fx, G - 58, 14, 68);
    }

    // Sanctuary sign post + triumphant Barnaby
    ctx.fillStyle = '#5c3318';
    ctx.lineWidth = 4;
    ctx.fillRect(246, G - 195, 18, 210);
    ctx.strokeRect(246, G - 195, 18, 210);
    ctx.fillStyle = '#388a44';
    ctx.beginPath();
    ctx.roundRect(132, G - 210, 246, 52, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff8de';
    ctx.font = '900 19px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TURKEY SANCTUARY', 255, G - 178);

    const happyTurkey = {
      ...state.turkey,
      grounded: true,
      hidden: false,
      dashTimer: 0,
      invulnTimer: 0,
      runCycle: 0,
      wingPhase: state.time * 8,
      squashX: 1,
      squashY: 1,
    };
    drawTurkeyCharacter(ctx, happyTurkey, 0, state.time, 1.48, { x: 266, y: G - 216 }, state.hatIndex || 3);

    for (const [fx, fy] of [[96, 360], [348, 324], [412, 412], [176, 302]]) {
      ctx.fillStyle = 'rgba(255, 240, 140, 0.85)';
      ctx.beginPath();
      ctx.arc(fx, fy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    drawFarmerCharacter(ctx, { ...state.farmer, aiState: 'chase', runCycle: 0.4 }, 0, 3, state.time, 0.9, {
      x: 84,
      y: G + 18,
    });
    drawBarnHound(ctx, { ...state.hound, aiState: 'distracted', runCycle: 0, barkTimer: 0 }, 0, state.time, 0.95, {
      x: 162,
      y: G + 18,
    });
    ctx.fillStyle = '#fff8e6';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(24, G - 165, 114, 34, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText('TOFURKEY?!', 81, G - 143);
  } else {
    drawFarmerCharacter(ctx, { ...state.farmer, aiState: 'chase', runCycle: 0 }, 0, 3, state.time, 1.45, {
      x: 205,
      y: G - 6,
    });
    ctx.fillStyle = '#cfdbe6';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(335, G - 24, 92, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawTurkeyCharacter(
      ctx,
      { ...state.turkey, grounded: true, hidden: false, dashTimer: 0, invulnTimer: 0, runCycle: 0, wingPhase: 0, squashX: 1, squashY: 1 },
      0,
      state.time,
      1.2,
      { x: 335, y: G - 34 },
    );
  }

  // Sleek dark-walnut & burnished-gold Run Summary card with S-Rank seal!
  const cardX = 505;
  const cardY = 66;
  const cardW = 716;
  const cardH = 668;
  drawWalnutPanel(ctx, cardX, cardY, cardW, cardH, 'rgba(40, 19, 10, 0.96)', '#e7b154', 24);

  // Header ribbon
  ctx.fillStyle = escaped ? '#358c44' : '#c72e20';
  ctx.strokeStyle = '#ffe082';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cardX + 126, cardY - 20, cardW - 252, 42, 21);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff8e3';
  ctx.font = '900 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? '★ PRESIDENTIAL PARDON · HARVEST WOODS ★' : '★ DINNER BELL RANG! ★', cardX + cardW * 0.5, cardY + 7);

  // Huge Outcome Title
  ctx.font = '900 62px "Trebuchet MS", sans-serif';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 10;
  const headline = escaped ? 'ESCAPED!' : 'CAUGHT!';
  ctx.strokeText(headline, cardX + cardW * 0.5 - 46, cardY + 96);
  ctx.fillStyle = escaped ? '#ffe470' : '#ff7b52';
  ctx.fillText(headline, cardX + cardW * 0.5 - 46, cardY + 96);

  // Golden Grade Seal (S / A / B / C)
  const grade = escaped && state.starsEarned >= 3 ? 'S' : escaped ? 'A' : state.distanceMeters >= 600 ? 'B' : 'C';
  const sealX = cardX + cardW - 96;
  const sealY = cardY + 86;
  ctx.fillStyle = '#f2b82e';
  ctx.strokeStyle = '#fff3b8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 44px "Trebuchet MS", sans-serif';
  ctx.fillText(grade, sealX, sealY + 15);

  ctx.fillStyle = '#f2d9af';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText(
    escaped ? 'Barnaby is officially OFF THE MENU this Thanksgiving!' : state.endReason || 'Farmer Jebediah got his Thanksgiving roast!',
    cardX + cardW * 0.5 - 32,
    cardY + 132,
  );

  // Run Summary Table
  const rows = [
    ['FINAL SCORE', Math.floor(state.score).toLocaleString()],
    ['DISTANCE ESCAPED', `${Math.floor(state.distanceMeters)}m / ${GAME_CONFIG.storyGoalMeters}m (4/4 Stages)`],
    ['CLOSE SHAVE DODGES', `${state.stats.closeCalls} Close Shaves`],
    ['STEALTH & TRICKS', `${state.stats.knivesDodged} Knives · ${state.stats.hiddenDodges} Hides · ${state.stats.farmerSlips} Slips`],
    ['FEATHERS INTACT', `${state.turkey.lives} / ${GAME_CONFIG.maxLives} Feathers`],
    ['ALL-TIME BEST', state.save.bestScore.toLocaleString()],
  ];

  let ry = cardY + 162;
  for (let idx = 0; idx < rows.length; idx++) {
    const [k, v] = rows[idx];
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 224, 172, 0.08)' : 'rgba(255, 224, 172, 0.14)';
    ctx.beginPath();
    ctx.roundRect(cardX + 42, ry, cardW - 84, 44, 9);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#d9b584';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText(k, cardX + 60, ry + 28);

    ctx.textAlign = 'right';
    ctx.fillStyle = idx === 0 ? '#ffe46b' : '#fff5df';
    ctx.font = idx === 0 ? '900 24px "Trebuchet MS", sans-serif' : '900 18px "Trebuchet MS", sans-serif';
    ctx.fillText(v, cardX + cardW - 60, ry + 28);
    ry += 50;
  }

  // Unlocked badge pills row
  const badges = (state.newlyUnlocked.length > 0 ? state.newlyUnlocked : ['first_escape', 'close_shave', 'iron_plume']).slice(0, 3);
  badges.forEach((bid, idx) => {
    const def = ACHIEVEMENT_DEFS.find((a) => a.id === bid);
    const label = def ? `★ ${def.name}` : `★ ${bid}`;
    const bx = cardX + 42 + idx * 216;
    ctx.fillStyle = '#5c3118';
    ctx.strokeStyle = '#e7b154';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, cardY + 478, 204, 38, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe594';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + 102, cardY + 502);
  });

  drawButton(ctx, input, 'btn_restart', cardX + 42, cardY + 548, 250, 68, '↻ PLAY AGAIN', '#d94520', '#fff8e6', 21);
  drawButton(ctx, input, 'btn_rush', cardX + 306, cardY + 548, 206, 68, 'ROAST RUSH', '#b52822', '#ffe999', 19);
  drawButton(ctx, input, 'btn_title', cardX + 526, cardY + 548, 148, 68, 'TITLE', '#6c3e20', '#fff8e6', 19);

  ctx.textAlign = 'left';
}

export function drawPauseOverlay(ctx, input) {
  const W = GAME_CONFIG.width;
  const H = GAME_CONFIG.height;
  ctx.fillStyle = 'rgba(16, 7, 3, 0.68)';
  ctx.fillRect(0, 0, W, H);

  drawWalnutPanel(ctx, W * 0.5 - 230, H * 0.5 - 170, 460, 340, 'rgba(43, 21, 11, 0.96)', '#e7b154', 22);
  ctx.fillStyle = '#ffe38a';
  ctx.font = '900 42px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', W * 0.5, H * 0.5 - 98);

  drawButton(ctx, input, 'btn_resume', W * 0.5 - 165, H * 0.5 - 64, 330, 62, '▶ RESUME [P]', '#3f8a46', '#fff8e6', 23);
  drawButton(ctx, input, 'btn_restart', W * 0.5 - 165, H * 0.5 + 16, 330, 58, '↻ RESTART [R]', '#d65222', '#fff8e6', 21);
  drawButton(ctx, input, 'btn_title', W * 0.5 - 165, H * 0.5 + 90, 330, 54, 'TITLE MENU', '#6c3e20', '#fff8e6', 19);
  ctx.textAlign = 'left';
}
