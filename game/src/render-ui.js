// Crisp storybook wood-and-parchment HUD, Title Screen, Pause Overlay, and Escaped/Caught End Screens.

import { GAME_CONFIG, PALETTE, STAGE_DEFINITIONS } from './config.js';
import { getFarmerHudBadge } from './farmer.js';
import { drawFarmerCharacter, drawTurkeyCharacter } from './render-actors.js';

function drawWoodPanel(ctx, x, y, w, h, fill = PALETTE.parchment, radius = 14) {
  ctx.save();
  ctx.fillStyle = 'rgba(22, 10, 4, 0.36)';
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 5, w, h, radius);
  ctx.fill();

  ctx.fillStyle = fill;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 250, 232, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, h - 8, Math.max(4, radius - 4));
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
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x, y + dy, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Top highlight band
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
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
  ctx.fillStyle = active ? '#f5a623' : 'rgba(92, 60, 40, 0.28)';
  ctx.strokeStyle = active ? PALETTE.ink : 'rgba(56, 32, 18, 0.4)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (active) {
    ctx.fillStyle = '#cf3822';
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

  // 1. Left HUD card: SCORE, FEATHER LIVES, DASH & DECOY
  drawWoodPanel(ctx, 18, 16, 332, 92, PALETTE.parchment, 14);
  ctx.fillStyle = '#75411c';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('SCORE', 34, 37);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 32px "Trebuchet MS", sans-serif';
  ctx.fillText(Math.floor(state.score).toLocaleString(), 34, 68);

  if (state.combo > 1) {
    ctx.fillStyle = '#d63b22';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.fillText(`CLOSE CALL x${state.combo}`, 168, 38);
  }

  // Feather lives (3 vibrant feathers)
  for (let i = 0; i < GAME_CONFIG.maxLives; i++) {
    drawFeatherLifeIcon(ctx, 212 + i * 26, 60, i < t.lives);
  }

  // Dash meter bar + Decoy corn button
  const dashReady = 1 - t.dashCooldown / GAME_CONFIG.dashCooldown;
  ctx.fillStyle = '#4e2b16';
  ctx.beginPath();
  ctx.roundRect(34, 79, 136, 20, 9);
  ctx.fill();
  ctx.fillStyle = dashReady >= 0.99 ? '#f0a624' : '#c86a22';
  ctx.beginPath();
  ctx.roundRect(36, 81, Math.max(0, 132 * dashReady), 16, 7);
  ctx.fill();
  ctx.fillStyle = '#26140c';
  ctx.font = '900 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(dashReady >= 0.99 ? 'DASH READY [SHIFT]' : 'RECHARGING...', 102, 93);
  ctx.textAlign = 'left';

  // Clickable Decoy button
  input.registerHitbox('hud_decoy', 180, 77, 156, 24);
  ctx.fillStyle = t.decoys > 0 ? '#5c8c38' : '#7b6b5c';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(180, 77, 156, 24, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff9ec';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`CORN DECOY x${t.decoys} [Q]`, 258, 93);
  ctx.textAlign = 'left';

  // 2. Center HUD card: STAGE PROGRESS BAR (FARMYARD -> RED BARN -> KITCHEN -> SANCTUARY)
  drawWoodPanel(ctx, 366, 16, 514, 92, PALETTE.parchment, 14);
  ctx.fillStyle = '#8b321b';
  ctx.font = '900 16px "Trebuchet MS", sans-serif';
  ctx.fillText(state.currentStage.fullName, 384, 41);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  const distText =
    state.mode === 'story'
      ? `${Math.floor(state.distanceMeters)}m / ${GAME_CONFIG.storyGoalMeters}m`
      : `${Math.floor(state.distanceMeters)}m · ENDLESS`;
  ctx.fillText(distText, 862, 41);
  ctx.textAlign = 'left';

  // 3-segment progress bar
  const barX = 384;
  const barY = 56;
  const barW = 478;
  const barH = 18;
  ctx.fillStyle = '#5c361d';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 9);
  ctx.fill();
  ctx.stroke();

  const progress =
    state.mode === 'story'
      ? Math.min(1, state.distanceMeters / GAME_CONFIG.storyGoalMeters)
      : (state.distanceMeters % 900) / 900;

  const fillGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  fillGrad.addColorStop(0, '#f0a629');
  fillGrad.addColorStop(0.55, '#e66322');
  fillGrad.addColorStop(1, '#4ca352');
  ctx.fillStyle = fillGrad;
  ctx.beginPath();
  ctx.roundRect(barX + 2, barY + 2, Math.max(12, (barW - 4) * progress), barH - 4, 7);
  ctx.fill();

  // Stage dividers & mini labels
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  for (let s = 1; s <= 2; s++) {
    const dx = barX + (barW * s) / 3;
    ctx.beginPath();
    ctx.moveTo(dx, barY);
    ctx.lineTo(dx, barY + barH);
    ctx.stroke();
  }
  ctx.fillStyle = '#5c3218';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('1. FARMYARD', barX + 18, barY + 34);
  ctx.fillText('2. RED BARN', barX + 188, barY + 34);
  ctx.fillText('3. KITCHEN → WOODS', barX + 342, barY + 34);

  // Turkey marker dot on progress bar
  const pinX = barX + 6 + (barW - 12) * progress;
  ctx.fillStyle = '#fff5d6';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(pinX, barY + barH * 0.5, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3. Right HUD card: FARMER ALERT STATE + BEST + MUTE / PAUSE
  drawWoodPanel(ctx, 896, 16, 366, 92, PALETTE.parchment, 14);
  const badge = getFarmerHudBadge(state.farmer);
  ctx.fillStyle = badge.color;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(912, 28, 224, 34, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff9ee';
  ctx.font = '900 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(badge.text, 1024, 51);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#6b3b1c';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`BEST ${Math.max(state.save.bestScore, Math.floor(state.score)).toLocaleString()}`, 916, 90);

  // Mute & Pause mini buttons
  drawButton(ctx, input, 'hud_mute', 1148, 26, 48, 36, audio.isMuted() ? 'OFF' : 'SFX', '#6b4226', '#fff6e0', 13);
  drawButton(ctx, input, 'hud_pause', 1204, 26, 46, 36, 'II', '#8f4722', '#fff6e0', 15);

  ctx.fillStyle = '#75411c';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('[M] MUTE · [P] PAUSE', 1126, 90);

  // 4. Bottom compact storybook control hint ribbon
  ctx.fillStyle = 'rgba(32, 16, 8, 0.84)';
  ctx.strokeStyle = '#d49a52';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 455, H - 44, 910, 32, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fce8be';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'A / D Pace  ·  SPACE / Left-Click Jump & Hold Flutter  ·  S / E Hide in Cover  ·  SHIFT / Right-Click Dash  ·  Q Corn Decoy',
    W * 0.5,
    H - 23,
  );
  ctx.textAlign = 'left';

  // Stage transition banner
  if (state.stageBannerTimer > 0) {
    const alpha = Math.min(1, state.stageBannerTimer * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    drawWoodPanel(ctx, W * 0.5 - 270, 128, 540, 74, '#fff4d8', 16);
    ctx.fillStyle = '#c4321c';
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.currentStage.fullName, W * 0.5, 160);
    ctx.fillStyle = '#5c3118';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText(state.currentStage.subtitle, W * 0.5, 186);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

export function drawTitleScreen(ctx, state, input, audio) {
  const W = GAME_CONFIG.width;
  const H = GAME_CONFIG.height;
  const G = GAME_CONFIG.groundY;

  // Live animated farmyard showdown behind title!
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

  // Live animated farmyard showdown cleanly framed on left & right!
  drawFarmerCharacter(ctx, demoFarmer, 0, 0, state.time, 1.42, { x: 168, y: G - 6 });
  drawTurkeyCharacter(ctx, demoTurkey, 0, state.time, 1.52, {
    x: 1098,
    y: G - 34 - Math.abs(Math.sin(state.time * 3.2)) * 28,
  });

  // Dramatic warm vignette
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.45, 220, W * 0.5, H * 0.45, 760);
  vig.addColorStop(0, 'rgba(28, 12, 6, 0.06)');
  vig.addColorStop(1, 'rgba(22, 10, 4, 0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Grand storybook wood-and-parchment Title Crest (generous margins so every word fits cleanly!)
  drawWoodPanel(ctx, W * 0.5 - 375, 52, 750, 446, PALETTE.parchment, 26);

  // Ribbon header badge
  ctx.fillStyle = '#b8311e';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 196, 30, 392, 42, 21);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5d8';
  ctx.font = '900 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ A THANKSGIVING TURKEY ESCAPE ★', W * 0.5, 57);

  // Huge bold comic hand-lettered title ("OFF THE MENU!")
  ctx.font = '900 84px "Trebuchet MS", sans-serif';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 14;
  ctx.strokeText('OFF THE MENU!', W * 0.5, 166);
  const titleGrad = ctx.createLinearGradient(0, 96, 0, 176);
  titleGrad.addColorStop(0, '#ffe885');
  titleGrad.addColorStop(0.55, '#f59824');
  titleGrad.addColorStop(1, '#d13d1c');
  ctx.fillStyle = titleGrad;
  ctx.fillText('OFF THE MENU!', W * 0.5, 166);

  // Crisp centered tagline well inside card margins
  ctx.fillStyle = '#4e2712';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText('Outrun Farmer Jebediah  ·  Hide in Cover  ·  Dodge 425°F Ovens & Knives', W * 0.5, 206);

  // 3-Stage journey preview pills
  const stages = ['1. GOLDEN FARMYARD', '2. RED BARN', '3. 425°F KITCHEN → WOODS'];
  const pillColors = ['#c9671e', '#a83e20', '#c82d1f'];
  stages.forEach((label, i) => {
    const px = W * 0.5 - 324 + i * 218;
    ctx.fillStyle = pillColors[i];
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(px, 232, 208, 34, 17);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff7e4';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(label, px + 104, 254);
  });

  // Big primary Play buttons
  drawButton(ctx, input, 'btn_story', W * 0.5 - 274, 288, 262, 68, '▶ PLAY ESCAPE', '#d64522', '#fff8e6', 25);
  drawButton(ctx, input, 'btn_endless', W * 0.5 + 12, 288, 262, 68, '∞ ENDLESS FEAST', '#4a7c38', '#fff8e6', 23);

  // Compact controls grid inside card
  ctx.fillStyle = '#ecd3a4';
  ctx.strokeStyle = '#9c6838';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 324, 376, 648, 66, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3b1e0e';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText('SPACE / Left-Click: Jump & Flutter    ·    S / E: Hide in Hay & Tables', W * 0.5, 403);
  ctx.fillText('SHIFT / Right-Click: Feather Dash    ·    Q: Toss Corn Decoy    ·    A/D: Pace', W * 0.5, 428);

  // Best score & sound toggle footer
  ctx.fillStyle = '#75411c';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText(`BEST SCORE: ${state.save.bestScore.toLocaleString()}   ·   ESCAPES: ${state.save.escapes}`, W * 0.5 - 55, 478);
  drawButton(ctx, input, 'hud_mute', W * 0.5 + 186, 453, 138, 36, audio.isMuted() ? 'SOUND: OFF' : 'SOUND: ON', '#6c3e20', '#fff6e0', 14);

  ctx.textAlign = 'left';
}

export function drawEndScreen(ctx, state, input) {
  const W = GAME_CONFIG.width;
  const H = GAME_CONFIG.height;
  const G = GAME_CONFIG.groundY;
  const escaped = state.status === 'escaped';

  // Atmospheric moonlit Harvest Woods sanctuary (Escaped) OR warm flickering Farmhouse Hearth (Caught)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (escaped) {
    bg.addColorStop(0, '#1e2042');
    bg.addColorStop(0.58, '#383d6b');
    bg.addColorStop(1, '#2a4630');
  } else {
    bg.addColorStop(0, '#3a140d');
    bg.addColorStop(0.6, '#6e2414');
    bg.addColorStop(1, '#29100a');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (escaped) {
    // Twinkling harvest stars across night sky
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

    // Full harvest moon + atmospheric glow
    const moonGlow = ctx.createRadialGradient(235, 180, 24, 235, 180, 220);
    moonGlow.addColorStop(0, 'rgba(255, 246, 200, 0.95)');
    moonGlow.addColorStop(0.35, 'rgba(255, 224, 148, 0.35)');
    moonGlow.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(235, 180, 220, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff5cf';
    ctx.beginPath();
    ctx.arc(235, 180, 58, 0, Math.PI * 2);
    ctx.fill();

    // Distant pine & autumn maple silhouettes framing Harvest Woods!
    ctx.fillStyle = '#1f362c';
    const pines = [[56, G - 18, 1.15], [140, G - 34, 0.95], [372, G - 36, 1.2], [446, G - 14, 1.05]];
    for (const [tx, ty, sc] of pines) {
      ctx.beginPath();
      ctx.moveTo(tx, ty - 175 * sc);
      ctx.lineTo(tx - 48 * sc, ty);
      ctx.lineTo(tx + 48 * sc, ty);
      ctx.closePath();
      ctx.fill();
    }

    // Rolling moonlit sanctuary hill
    ctx.fillStyle = '#2f5934';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.quadraticCurveTo(W * 0.25, G - 90, W, G - 10);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Wooden sanctuary fence separating safe woods from defeated Farmer
    ctx.fillStyle = '#5c3318';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(0, G - 38, 490, 10);
    ctx.strokeRect(-4, G - 38, 494, 10);
    for (let fx = 36; fx < 470; fx += 90) {
      ctx.fillRect(fx, G - 58, 14, 68);
      ctx.strokeRect(fx, G - 58, 14, 68);
    }

    // Sanctuary sign post + triumphant Barnaby perched cleanly ABOVE the text!
    ctx.fillStyle = '#5c3318';
    ctx.lineWidth = 4;
    ctx.fillRect(246, G - 195, 18, 210);
    ctx.strokeRect(246, G - 195, 18, 210);
    ctx.fillStyle = '#3c8544';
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
    drawTurkeyCharacter(ctx, happyTurkey, 0, state.time, 1.48, { x: 266, y: G - 216 });

    // Glowing fireflies floating in the sanctuary woods
    for (const [fx, fy] of [[96, 360], [348, 324], [412, 412], [176, 302]]) {
      ctx.fillStyle = 'rgba(255, 240, 140, 0.85)';
      ctx.beginPath();
      ctx.arc(fx, fy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant frustrated Farmer shaking knife behind the fence + comic bubble!
    drawFarmerCharacter(ctx, { ...state.farmer, aiState: 'chase', runCycle: 0.4 }, 0, 2, state.time, 0.9, {
      x: 92,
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
    // Hilarious slapstick roasting-hearth scene: Barnaby safely peeking from a garnished silver platter waving a tiny white napkin!
    drawFarmerCharacter(ctx, { ...state.farmer, aiState: 'chase', runCycle: 0 }, 0, 2, state.time, 1.45, {
      x: 205,
      y: G - 6,
    });
    // Giant silver platter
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

  // Crisp parchment Run Summary card on the right half (huge legible typography!)
  const cardX = 505;
  const cardY = 82;
  const cardW = 710;
  const cardH = 636;
  drawWoodPanel(ctx, cardX, cardY, cardW, cardH, PALETTE.parchment, 24);

  // Header ribbon
  ctx.fillStyle = escaped ? '#3a8744' : '#c72e20';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(cardX + 120, cardY - 22, cardW - 240, 44, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff8e3';
  ctx.font = '900 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? '★ FREEDOM AT HARVEST WOODS ★' : '★ DINNER BELL RANG! ★', cardX + cardW * 0.5, cardY + 6);

  // Huge Outcome Title
  ctx.font = '900 62px "Trebuchet MS", sans-serif';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 10;
  const headline = escaped ? 'ESCAPED!' : 'CAUGHT!';
  ctx.strokeText(headline, cardX + cardW * 0.5, cardY + 96);
  ctx.fillStyle = escaped ? '#ffe470' : '#ff7b52';
  ctx.fillText(headline, cardX + cardW * 0.5, cardY + 96);

  ctx.fillStyle = '#5a2f15';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText(
    escaped ? 'Barnaby is officially OFF THE MENU this Thanksgiving!' : state.endReason || 'Farmer Jebediah got his Thanksgiving roast!',
    cardX + cardW * 0.5,
    cardY + 132,
  );

  // 3-Star Golden Feather rating row
  for (let i = 0; i < 3; i++) {
    const sx = cardX + cardW * 0.5 - 70 + i * 70;
    const sy = cardY + 178;
    const earned = i < state.starsEarned;
    ctx.fillStyle = earned ? '#ffca38' : 'rgba(110, 74, 46, 0.28)';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, sy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = earned ? PALETTE.ink : 'rgba(70, 44, 24, 0.45)';
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.fillText('★', sx, sy + 9);
  }

  // Run Summary Table
  const rows = [
    ['FINAL SCORE', Math.floor(state.score).toLocaleString()],
    ['DISTANCE ESCAPED', `${Math.floor(state.distanceMeters)}m / ${GAME_CONFIG.storyGoalMeters}m`],
    ['CLOSE CALL DODGES', `${state.stats.closeCalls} Close Calls`],
    ['KNIVES & COVERS', `${state.stats.knivesDodged} Knives · ${state.stats.hiddenDodges} Hides · ${state.stats.farmerSlips} Slips`],
    ['FEATHERS LEFT', `${state.turkey.lives} / ${GAME_CONFIG.maxLives} Feathers`],
    ['BEST SCORE', state.save.bestScore.toLocaleString()],
  ];

  let ry = cardY + 230;
  for (let idx = 0; idx < rows.length; idx++) {
    const [k, v] = rows[idx];
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(164, 114, 62, 0.14)' : 'rgba(255, 250, 236, 0.35)';
    ctx.beginPath();
    ctx.roundRect(cardX + 44, ry, cardW - 88, 42, 8);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6c3b1c';
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.fillText(k, cardX + 62, ry + 27);

    ctx.textAlign = 'right';
    ctx.fillStyle = idx === 0 ? '#c4321c' : PALETTE.ink;
    ctx.font = idx === 0 ? '900 22px "Trebuchet MS", sans-serif' : '900 18px "Trebuchet MS", sans-serif';
    ctx.fillText(v, cardX + cardW - 62, ry + 27);
    ry += 48;
  }

  // Prominent Restart & Title CTA buttons
  drawButton(ctx, input, 'btn_restart', cardX + 54, cardY + 538, 360, 68, '↻ PLAY AGAIN [SPACE]', '#d64522', '#fff8e6', 24);
  drawButton(ctx, input, 'btn_title', cardX + 436, cardY + 538, 220, 68, 'TITLE MENU', '#6c3e20', '#fff8e6', 21);

  ctx.textAlign = 'left';
}

export function drawPauseOverlay(ctx, input) {
  const W = GAME_CONFIG.width;
  const H = GAME_CONFIG.height;
  ctx.fillStyle = 'rgba(20, 10, 5, 0.62)';
  ctx.fillRect(0, 0, W, H);

  drawWoodPanel(ctx, W * 0.5 - 230, H * 0.5 - 170, 460, 340, PALETTE.parchment, 22);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 42px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', W * 0.5, H * 0.5 - 98);

  drawButton(ctx, input, 'btn_resume', W * 0.5 - 165, H * 0.5 - 64, 330, 62, '▶ RESUME [P]', '#428748', '#fff8e6', 23);
  drawButton(ctx, input, 'btn_restart', W * 0.5 - 165, H * 0.5 + 16, 330, 58, '↻ RESTART [R]', '#d65222', '#fff8e6', 21);
  drawButton(ctx, input, 'btn_title', W * 0.5 - 165, H * 0.5 + 90, 330, 54, 'TITLE MENU', '#6c3e20', '#fff8e6', 19);
  ctx.textAlign = 'left';
}
