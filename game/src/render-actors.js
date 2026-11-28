// Expressive hand-inked storybook characters (Barnaby & Farmer Jebediah), blazing 425°F ovens, carving knives, and VFX.

import { GAME_CONFIG, PALETTE } from './config.js';

function drawOutlinedText(ctx, text, x, y, fill, stroke = PALETTE.ink, lineWidth = 5) {
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

export function drawHideCover(ctx, cov, camX, textures, isTurkeyInside) {
  const sx = cov.x - camX;
  const G = GAME_CONFIG.groundY;
  if (sx + cov.width < -120 || sx > GAME_CONFIG.width + 120) return;

  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(32, 14, 6, 0.34)';
  ctx.beginPath();
  ctx.ellipse(sx + cov.width * 0.5, G + 6, cov.width * 0.54, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  if (cov.kind === 'hay') {
    // Storybook golden autumn hay bale with twine & straw wisps
    const grad = ctx.createLinearGradient(sx, G - cov.height, sx, G);
    grad.addColorStop(0, '#f8d264');
    grad.addColorStop(0.6, '#dfa032');
    grad.addColorStop(1, '#b6741e');
    ctx.fillStyle = grad;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(sx, G - cov.height, cov.width, cov.height, [26, 26, 8, 8]);
    ctx.fill();
    ctx.stroke();

    // Twine bands
    ctx.strokeStyle = '#73411a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx + cov.width * 0.3, G - cov.height + 2);
    ctx.lineTo(sx + cov.width * 0.3, G);
    ctx.moveTo(sx + cov.width * 0.7, G - cov.height + 2);
    ctx.lineTo(sx + cov.width * 0.7, G);
    ctx.stroke();

    // Straw texture dashes
    ctx.strokeStyle = 'rgba(255, 245, 198, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const rx = sx + 14 + (i * 9.5) % (cov.width - 26);
      const ry = G - 18 - ((i * 19) % (cov.height - 26));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 12, ry - 4);
      ctx.stroke();
    }
  } else if (cov.kind === 'barrel') {
    // Oak barn flour barrel
    const grad = ctx.createLinearGradient(sx, G - cov.height, sx + cov.width, G - cov.height);
    grad.addColorStop(0, '#6c3b1c');
    grad.addColorStop(0.45, '#a86230');
    grad.addColorStop(1, '#582d14');
    ctx.fillStyle = grad;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(sx + 8, G - cov.height, cov.width - 16, cov.height, 14);
    ctx.fill();
    ctx.stroke();

    // Iron hoops
    ctx.fillStyle = '#3b3738';
    ctx.fillRect(sx + 6, G - cov.height + 16, cov.width - 12, 10);
    ctx.strokeRect(sx + 6, G - cov.height + 16, cov.width - 12, 10);
    ctx.fillRect(sx + 6, G - 24, cov.width - 12, 10);
    ctx.strokeRect(sx + 6, G - 24, cov.width - 12, 10);
  } else {
    // Farmhouse kitchen table draped in red-and-cream gingham tablecloth
    ctx.fillStyle = '#6c3c1e';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.fillRect(sx + 10, G - cov.height + 16, 12, cov.height - 16);
    ctx.strokeRect(sx + 10, G - cov.height + 16, 12, cov.height - 16);
    ctx.fillRect(sx + cov.width - 22, G - cov.height + 16, 12, cov.height - 16);
    ctx.strokeRect(sx + cov.width - 22, G - cov.height + 16, 12, cov.height - 16);

    ctx.fillStyle = textures.gingham || '#c83b24';
    ctx.beginPath();
    ctx.roundRect(sx, G - cov.height, cov.width, cov.height - 14, [8, 8, 12, 12]);
    ctx.fill();
    ctx.stroke();

    // Wooden tabletop rim
    ctx.fillStyle = '#a36132';
    ctx.beginPath();
    ctx.roundRect(sx - 6, G - cov.height - 6, cov.width + 12, 14, 5);
    ctx.fill();
    ctx.stroke();
  }

  // Crisp green hide indicator badge cleanly above Barnaby's peeking head!
  if (isTurkeyInside) {
    ctx.fillStyle = 'rgba(42, 118, 56, 0.94)';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(sx + cov.width * 0.5 - 42, G - cov.height - 52, 84, 24, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e7ffdf';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', sx + cov.width * 0.5, G - cov.height - 36);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = 'rgba(38, 20, 12, 0.72)';
    ctx.beginPath();
    ctx.roundRect(sx + cov.width * 0.5 - 30, G - 26, 60, 19, 9);
    ctx.fill();
    ctx.fillStyle = '#ffe59e';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE [S]', sx + cov.width * 0.5, G - 13);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

export function drawElevatedPlatform(ctx, plat, camX) {
  const sx = plat.x - camX;
  const G = GAME_CONFIG.groundY;
  if (sx + plat.width < -140 || sx > GAME_CONFIG.width + 140) return;

  ctx.save();
  // Sturdy wooden legs down to floor
  ctx.fillStyle = '#5c3118';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  const legH = G - plat.y - 12;
  ctx.fillRect(sx + 14, plat.y + 14, 14, legH);
  ctx.strokeRect(sx + 14, plat.y + 14, 14, legH);
  ctx.fillRect(sx + plat.width - 28, plat.y + 14, 14, legH);
  ctx.strokeRect(sx + plat.width - 28, plat.y + 14, 14, legH);

  // Thick sunlit oak butcher-block / barn loft deck
  const topGrad = ctx.createLinearGradient(sx, plat.y, sx, plat.y + 24);
  topGrad.addColorStop(0, '#e3ad68');
  topGrad.addColorStop(0.55, '#b87638');
  topGrad.addColorStop(1, '#7a451d');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.roundRect(sx - 6, plat.y, plat.width + 12, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Butcher-block woodgrain seams
  ctx.strokeStyle = 'rgba(54, 24, 10, 0.32)';
  ctx.lineWidth = 2;
  for (let gx = sx + 20; gx < sx + plat.width - 10; gx += 26) {
    ctx.beginPath();
    ctx.moveTo(gx, plat.y + 2);
    ctx.lineTo(gx, plat.y + 22);
    ctx.stroke();
  }

  // Simmering copper pot on kitchen butcher-block corner
  if (plat.kind === 'counter') {
    const px = sx + plat.width - 34;
    ctx.fillStyle = '#c86a2a';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px - 18, plat.y - 28, 36, 28, [4, 4, 9, 9]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd573';
    ctx.beginPath();
    ctx.ellipse(px, plat.y - 28, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBlazingOven(ctx, oven, camX, time) {
  const sx = oven.x - camX;
  const G = GAME_CONFIG.groundY;
  if (sx + oven.width < -220 || sx > GAME_CONFIG.width + 200) return;

  const cx = sx + oven.width * 0.5;
  const topY = G - oven.height;

  ctx.save();

  // Intense fiery volumetric glow pool illuminating surrounding kitchen tiles & wall!
  const glowRadius = oven.state === 'blazing' ? 270 : oven.state === 'warning' ? 160 : 95;
  const glowAlpha = oven.state === 'blazing' ? 0.62 : oven.state === 'warning' ? 0.36 : 0.16;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rad = ctx.createRadialGradient(cx, topY + 18, 16, cx, topY + 18, glowRadius);
  rad.addColorStop(0, `rgba(255, 206, 84, ${glowAlpha})`);
  rad.addColorStop(0.45, `rgba(255, 98, 22, ${glowAlpha * 0.65})`);
  rad.addColorStop(1, 'rgba(255, 52, 10, 0)');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(cx, topY + 18, glowRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Horizontal side hearth fire-jet shooting left from open 425°F roaster door!
  if (oven.sideJetActive && oven.state === 'blazing') {
    const jy = G - 48;
    const jLen = 118 + Math.sin(time * 28) * 12;
    ctx.fillStyle = '#e83d17';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx + 6, jy - 20);
    ctx.quadraticCurveTo(sx - jLen * 0.55, jy - 26, sx - jLen, jy);
    ctx.quadraticCurveTo(sx - jLen * 0.55, jy + 26, sx + 6, jy + 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffaa24';
    ctx.beginPath();
    ctx.moveTo(sx + 4, jy - 12);
    ctx.quadraticCurveTo(sx - jLen * 0.45, jy - 15, sx - jLen * 0.78, jy);
    ctx.quadraticCurveTo(sx - jLen * 0.45, jy + 15, sx + 4, jy + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff3a8';
    ctx.beginPath();
    ctx.moveTo(sx + 2, jy - 6);
    ctx.quadraticCurveTo(sx - jLen * 0.3, jy, sx - jLen * 0.48, jy);
    ctx.quadraticCurveTo(sx - jLen * 0.3, jy + 6, sx + 2, jy + 6);
    ctx.closePath();
    ctx.fill();
  }

  // Towering multi-layered vertical flame column rising out of open oven top!
  if (oven.state === 'blazing' || oven.state === 'warning') {
    const flameH = oven.state === 'blazing' ? 168 * oven.flameIntensity : 52 * oven.flameIntensity;
    const flick = Math.sin(time * 24 + oven.x * 0.1) * 9;

    ctx.fillStyle = '#e83d17';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - oven.width * 0.38, topY + 4);
    ctx.quadraticCurveTo(cx - oven.width * 0.44, topY - flameH * 0.55, cx - 18 + flick * 0.5, topY - flameH * 0.88);
    ctx.quadraticCurveTo(cx - 4, topY - flameH * 0.62, cx + flick * 0.4, topY - flameH * 1.1);
    ctx.quadraticCurveTo(cx + 18, topY - flameH * 0.65, cx + 26 - flick * 0.5, topY - flameH * 0.85);
    ctx.quadraticCurveTo(cx + oven.width * 0.44, topY - flameH * 0.48, cx + oven.width * 0.38, topY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff981f';
    ctx.beginPath();
    ctx.moveTo(cx - oven.width * 0.26, topY + 4);
    ctx.quadraticCurveTo(cx - 22, topY - flameH * 0.55, cx - 3 + flick * 0.3, topY - flameH * 0.86);
    ctx.quadraticCurveTo(cx + 22, topY - flameH * 0.52, cx + oven.width * 0.26, topY + 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff5ad';
    ctx.beginPath();
    ctx.moveTo(cx - oven.width * 0.14, topY + 4);
    ctx.quadraticCurveTo(cx, topY - flameH * 0.58, cx + oven.width * 0.14, topY + 4);
    ctx.closePath();
    ctx.fill();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(20, 8, 4, 0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, G + 7, oven.width * 0.56, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy cast-iron roasting oven body with brass stove knobs!
  const iron = ctx.createLinearGradient(sx, topY, sx + oven.width, topY);
  iron.addColorStop(0, '#4a3d3b');
  iron.addColorStop(0.5, '#2d2424');
  iron.addColorStop(1, '#1c1617');
  ctx.fillStyle = iron;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(sx, topY, oven.width, oven.height, [10, 10, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Top grate lip
  ctx.fillStyle = '#5c4b47';
  ctx.fillRect(sx - 6, topY - 4, oven.width + 12, 14);
  ctx.strokeRect(sx - 6, topY - 4, oven.width + 12, 14);

  // 4 gleaming brass stove knobs + temp dial plate ("425°F")
  ctx.fillStyle = '#e7b154';
  for (let k = 0; k < 4; k++) {
    const kx = sx + 16 + k * ((oven.width - 32) / 3);
    ctx.beginPath();
    ctx.arc(kx, topY + 20, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#fff5dc';
  ctx.strokeStyle = '#d49538';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(cx - 34, topY + 30, 68, 25, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = oven.state === 'blazing' ? '#c92316' : '#3a1f12';
  ctx.font = '900 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(oven.tempLabel, cx, topY + 48);

  // Glowing oven firebox door with iron grate & roasting pan silhouette inside!
  const doorX = sx + 15;
  const doorY = topY + 62;
  const doorW = oven.width - 30;
  const doorH = oven.height - 74;
  const fireGrad = ctx.createLinearGradient(doorX, doorY, doorX, doorY + doorH);
  fireGrad.addColorStop(0, oven.state === 'blazing' ? '#ff5514' : '#a82b12');
  fireGrad.addColorStop(0.65, '#ffae2b');
  fireGrad.addColorStop(1, '#fff39c');
  ctx.fillStyle = fireGrad;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(doorX, doorY, doorW, doorH, 6);
  ctx.fill();
  ctx.stroke();

  // Roasting rack inside glowing oven
  ctx.strokeStyle = '#3a1d12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(doorX + 8, doorY + doorH * 0.65);
  ctx.lineTo(doorX + doorW - 8, doorY + doorH * 0.65);
  ctx.stroke();
  for (let b = 1; b <= 3; b++) {
    const bx = doorX + (doorW * b) / 4;
    ctx.beginPath();
    ctx.moveTo(bx, doorY);
    ctx.lineTo(bx, doorY + doorH);
    ctx.stroke();
  }
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawPendulumKnife(ctx, pend, camX) {
  const px = pend.pivotX - camX;
  const py = pend.pivotY;
  const bx = pend.bladeX - camX;
  const by = pend.bladeY;
  if (px < -380 || px > GAME_CONFIG.width + 380) return;

  ctx.save();

  // Translucent sweeping steel motion-blur arc so knife trajectory reads at a glance!
  ctx.strokeStyle = 'rgba(232, 244, 255, 0.58)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const arcStart = Math.PI * 0.5 - pend.angle;
  const sweepDir = Math.cos(pend.phase) >= 0 ? -1 : 1;
  ctx.arc(px, py, pend.armLength, arcStart, arcStart + sweepDir * 0.42, sweepDir < 0);
  ctx.stroke();

  // Ceiling brass pivot mount & rod
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.strokeStyle = '#8b572c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(bx, by);
  ctx.stroke();

  // Brass pivot ring
  ctx.fillStyle = '#e0a238';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(px, py, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Giant gleaming carving knife blade mounted at the pendulum tip!
  ctx.translate(bx, by);
  ctx.rotate(-pend.angle);

  // Walnut handle with brass rivets
  ctx.fillStyle = '#683518';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-14, -68, 28, 52, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f2c152';
  ctx.beginPath();
  ctx.arc(0, -54, 4, 0, Math.PI * 2);
  ctx.arc(0, -34, 4, 0, Math.PI * 2);
  ctx.fill();

  // Wide sweeping Damascus steel carving blade
  const bladeGrad = ctx.createLinearGradient(-22, -16, 26, 76);
  bladeGrad.addColorStop(0, '#f4f9ff');
  bladeGrad.addColorStop(0.5, '#c2d2e3');
  bladeGrad.addColorStop(1, '#798da3');
  ctx.fillStyle = bladeGrad;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-20, -16);
  ctx.lineTo(20, -16);
  ctx.lineTo(24, 34);
  ctx.quadraticCurveTo(18, 72, -16, 84);
  ctx.quadraticCurveTo(-22, 34, -20, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Razor-sharp gleaming edge highlight
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(16, -8);
  ctx.lineTo(18, 32);
  ctx.quadraticCurveTo(12, 62, -10, 74);
  ctx.stroke();

  ctx.restore();
}

export function drawThrownKnife(ctx, knife, camX) {
  const sx = knife.x - camX;
  const sy = knife.y;
  if (sx < -120 || sx > GAME_CONFIG.width + 120) return;

  ctx.save();
  // Crisp dashed trajectory telegraph line ahead of thrown carving knife!
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 118, 84, 0.58)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + knife.vx * 0.28, sy + knife.vy * 0.28);
  ctx.stroke();
  ctx.restore();

  // Bright motion streak behind thrown knife
  ctx.strokeStyle = 'rgba(255, 245, 225, 0.65)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx - knife.vx * 0.11, sy - knife.vy * 0.11);
  ctx.lineTo(sx, sy);
  ctx.stroke();

  ctx.translate(sx, sy);
  ctx.rotate(knife.angle);

  // Handle
  ctx.fillStyle = '#5c2d14';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-36, -7, 24, 14, 4);
  ctx.fill();
  ctx.stroke();

  // Gleaming carving blade
  const steel = ctx.createLinearGradient(-12, -11, 42, 11);
  steel.addColorStop(0, '#eef5fc');
  steel.addColorStop(0.6, '#b7c7d9');
  steel.addColorStop(1, '#788ca3');
  ctx.fillStyle = steel;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(36, -6);
  ctx.quadraticCurveTo(44, 0, 26, 11);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Specular sparkle glint
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(14, -3, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHurdle(ctx, h, camX) {
  const sx = h.x - camX;
  const G = GAME_CONFIG.groundY;
  if (sx + h.width < -100 || sx > GAME_CONFIG.width + 100) return;

  ctx.save();
  ctx.fillStyle = 'rgba(32, 14, 6, 0.3)';
  ctx.beginPath();
  ctx.ellipse(sx + h.width * 0.5, G + 5, h.width * 0.52, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;

  if (h.kind === 'pumpkin') {
    const cx = sx + h.width * 0.5;
    const cy = G - 28;
    ctx.fillStyle = '#e56f1c';
    ctx.beginPath();
    ctx.ellipse(cx - 16, cy, 18, 25, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 16, cy, 18, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f58824';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 17, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4e6c28';
    ctx.fillRect(cx - 4, cy - 36, 8, 12);
    ctx.strokeRect(cx - 4, cy - 36, 8, 12);
  } else {
    // Wooden crate / kitchen stool / farm hurdle
    ctx.fillStyle = '#9c5a2c';
    ctx.beginPath();
    ctx.roundRect(sx, G - h.height, h.width, h.height, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx + 6, G - h.height + 6);
    ctx.lineTo(sx + h.width - 6, G - 6);
    ctx.moveTo(sx + h.width - 6, G - h.height + 6);
    ctx.lineTo(sx + 6, G - 6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSlipTrap(ctx, trap, camX) {
  const sx = trap.x - camX;
  const G = GAME_CONFIG.groundY;
  if (sx + trap.width < -100 || sx > GAME_CONFIG.width + 100) return;

  ctx.save();
  const cx = sx + trap.width * 0.5;
  if (trap.kind === 'butter') {
    // Melted butter puddle + butter pat
    ctx.fillStyle = 'rgba(255, 224, 92, 0.85)';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, G + 2, trap.width * 0.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff099';
    ctx.fillRect(cx - 14, G - 10, 28, 12);
    ctx.strokeRect(cx - 14, G - 10, 28, 12);
  } else {
    // Glossy cranberry jam spill
    ctx.fillStyle = '#a81e2c';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, G + 2, trap.width * 0.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 198, 206, 0.5)';
    ctx.beginPath();
    ctx.ellipse(cx - 12, G, 12, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCornCob(ctx, cob, camX) {
  if (cob.collected) return;
  const sx = cob.x - camX;
  if (sx < -60 || sx > GAME_CONFIG.width + 60) return;
  const sy = cob.y + Math.sin(cob.bobPhase) * 6;

  ctx.save();
  ctx.translate(sx, sy);

  // Soft warm glow for golden corn
  if (cob.golden) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    glow.addColorStop(0, 'rgba(255, 232, 102, 0.72)');
    glow.addColorStop(1, 'rgba(255, 200, 50, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(-0.25);
  // Green husks
  ctx.fillStyle = '#4e8a36';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(-6, 8, 7, 13, -0.35, 0, Math.PI * 2);
  ctx.ellipse(6, 8, 7, 13, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Corn kernels body
  ctx.fillStyle = cob.golden ? '#ffe14d' : '#f2b82e';
  ctx.beginPath();
  ctx.ellipse(0, -2, 10, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(130, 74, 12, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-7, -6);
  ctx.lineTo(7, -6);
  ctx.moveTo(-8, 1);
  ctx.lineTo(8, 1);
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 10);
  ctx.stroke();
  ctx.restore();
}

export function drawTurkeyCharacter(ctx, t, camX, time, scale = 1, overrideScreenPos = null, hatIndex = 0) {
  const sx = overrideScreenPos ? overrideScreenPos.x : t.x - camX;
  const sy = overrideScreenPos ? overrideScreenPos.y : t.y;
  const G = GAME_CONFIG.groundY;

  ctx.save();

  // Ground shadow scales with jump altitude
  if (!overrideScreenPos) {
    const heightAboveGround = Math.max(0, G - sy);
    const shadowScale = Math.max(0.35, 1 - heightAboveGround / 360);
    ctx.fillStyle = 'rgba(30, 12, 6, 0.36)';
    ctx.beginPath();
    ctx.ellipse(sx, G + 6, 36 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(sx, sy);
  ctx.scale(scale * t.squashX, scale * t.squashY);

  // Brief blink during post-hit invulnerability
  if (t.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0 && !overrideScreenPos) {
    ctx.globalAlpha = 0.58;
  }

  // Crouch slightly when hidden behind cover
  if (t.hidden) {
    ctx.translate(0, 16);
    ctx.scale(0.95, 0.78);
  }

  const tilt = t.dashTimer > 0 ? 0.24 : !t.grounded ? Math.max(-0.22, Math.min(0.24, t.vy * 0.00035)) : Math.sin(t.runCycle) * 0.06;
  ctx.rotate(tilt);

  // 1. Splayed 9-feather iridescent tail fan!
  const featherPalette = ['#b8331c', '#e67c22', '#f7be38', '#8a3e1b', '#d95322'];
  for (let i = 0; i < 7; i++) {
    const angle = -2.65 + i * 0.27 + Math.sin(t.wingPhase * 0.6 + i) * 0.04;
    ctx.save();
    ctx.translate(-18, -32);
    ctx.rotate(angle);
    ctx.fillStyle = featherPalette[i % featherPalette.length];
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -28, 10, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream & espresso tip band on each feather
    ctx.fillStyle = '#fff0c8';
    ctx.beginPath();
    ctx.ellipse(0, -47, 6.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Animated running orange turkey legs
  const legSwing = t.grounded && !t.hidden ? Math.sin(t.runCycle) * 16 : 10;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    const lx = dir * 6;
    const footX = lx + dir * legSwing;
    const footY = t.grounded ? -2 : -8 + dir * 4;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(lx, -18);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.strokeStyle = '#f29a24';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(lx, -18);
    ctx.lineTo(footX, footY);
    ctx.lineTo(footX + 9, footY);
    ctx.stroke();
  }

  // 3. Plump chestnut body with warm golden rim-light
  const bodyGrad = ctx.createRadialGradient(-4, -38, 6, -2, -32, 34);
  bodyGrad.addColorStop(0, '#a85a2a');
  bodyGrad.addColorStop(0.65, '#6e3418');
  bodyGrad.addColorStop(1, '#4a210e');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.ellipse(-2, -32, 30, 24, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm oven/sun rim highlight along belly
  ctx.strokeStyle = 'rgba(255, 214, 128, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-2, -30, 22, 0.35, 2.2);
  ctx.stroke();

  // 4. Flapping feathered wing
  ctx.save();
  ctx.translate(-4, -34);
  const flapAngle = !t.grounded ? Math.sin(t.wingPhase) * 0.95 - 0.5 : Math.sin(t.runCycle) * 0.25;
  ctx.rotate(flapAngle);
  ctx.fillStyle = '#8b441e';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(-4, 4, 20, 12, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. Expressive curved neck & cerulean heritage turkey head!
  ctx.fillStyle = '#5386a8';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(14, -34);
  ctx.quadraticCurveTo(28, -44, 26, -62);
  ctx.arc(24, -62, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Curved golden beak (open squawking when airborne or dashing!)
  ctx.fillStyle = '#f6b12b';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(35, -66);
  ctx.lineTo(52, -61);
  ctx.lineTo(35, -55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bright scarlet bobbing snood & wattle
  const wattleBob = Math.sin(time * 14) * 2.5;
  ctx.fillStyle = '#de2c24';
  ctx.beginPath();
  ctx.ellipse(36, -51 + wattleBob, 6, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(39, -66, 4.5, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big glossy terrified comic eye!
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(27, -66, 7.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1b110c';
  ctx.beginPath();
  ctx.arc(29.5, -66, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(30.5, -68, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Expressive angled brow
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(20, -76);
  ctx.lineTo(34, -73);
  ctx.stroke();

  // Optional playable unlockable Barnaby hats (1=Bandana, 2=Stolen Chef Hat, 3=Golden Pardon Crown)!
  if (hatIndex === 1) {
    ctx.fillStyle = '#d63424';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.fillRect(10, -78, 28, 7);
    ctx.strokeRect(10, -78, 28, 7);
  } else if (hatIndex === 2) {
    ctx.fillStyle = '#fff9ee';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(17, -86, 8, 0, Math.PI * 2);
    ctx.arc(25, -89, 9, 0, Math.PI * 2);
    ctx.arc(32, -85, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hatIndex === 3) {
    ctx.fillStyle = '#ffd23f';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(13, -76);
    ctx.lineTo(15, -90);
    ctx.lineTo(20, -82);
    ctx.lineTo(25, -93);
    ctx.lineTo(30, -82);
    ctx.lineTo(35, -89);
    ctx.lineTo(36, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawBarnHound(ctx, h, camX, time, scale = 1, overrideScreenPos = null) {
  if (!h) return;
  const sx = overrideScreenPos ? overrideScreenPos.x : h.x - camX;
  const sy = overrideScreenPos ? overrideScreenPos.y : h.y;
  if (!overrideScreenPos && (sx < -160 || sx > GAME_CONFIG.width + 160)) return;

  ctx.save();
  ctx.fillStyle = 'rgba(26, 10, 5, 0.35)';
  ctx.beginPath();
  ctx.ellipse(sx, sy + 5, 32 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(sx, sy);
  ctx.scale(scale, scale);

  const sniffTilt = h.aiState === 'sniff' ? 0.24 : h.aiState === 'slipped' ? -0.55 : Math.sin(h.runCycle) * 0.08;
  ctx.rotate(sniffTilt);

  // Wagging tail
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const wag = Math.sin(time * 18) * 10;
  ctx.beginPath();
  ctx.moveTo(-22, -24);
  ctx.quadraticCurveTo(-34, -36 + wag * 0.4, -38, -42 + wag);
  ctx.stroke();
  ctx.strokeStyle = '#c47b3c';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Animated hound legs
  const stride = Math.sin(h.runCycle) * 12;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  for (const [lx, dir] of [[-14, -1], [14, 1]]) {
    ctx.fillStyle = '#9c5824';
    ctx.beginPath();
    ctx.roundRect(lx + dir * stride - 5, -20, 10, 20, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Hound torso + red leather collar
  ctx.fillStyle = '#c47b3c';
  ctx.beginPath();
  ctx.ellipse(0, -24, 24, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d12e24';
  ctx.fillRect(10, -34, 8, 20);
  ctx.strokeRect(10, -34, 8, 20);

  // Hound head, floppy ear, sniffing nose & wide comic eye
  ctx.fillStyle = '#d18845';
  ctx.beginPath();
  ctx.ellipse(24, -34, 15, 12, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Floppy dark ear
  ctx.fillStyle = '#6c3818';
  ctx.beginPath();
  ctx.ellipse(16, -28, 7, 13, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Nose + eye
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(38, -34, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(26, -38, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(27.5, -38, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Unrotated hound status bubble ('SNIFF SNIFF...' / 'ARF!' / 'OOH, CORN!')
  if (!overrideScreenPos && h.barkTimer > 0 && h.calloutText) {
    ctx.save();
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(h.calloutText).width + 20;
    const by = sy - 78;
    ctx.fillStyle = h.aiState === 'sniff' ? '#ffe07d' : '#fff5df';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(sx - tw * 0.5 + 14, by, tw, 26, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.fillText(h.calloutText, sx + 14, by + 17);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

export function drawFarmerCharacter(ctx, f, camX, stageIdx, time, scale = 1, overrideScreenPos = null) {
  const sx = overrideScreenPos ? overrideScreenPos.x : f.x - camX;
  const sy = overrideScreenPos ? overrideScreenPos.y : f.y;
  if (!overrideScreenPos && (sx < -260 || sx > GAME_CONFIG.width + 260)) return;

  ctx.save();

  // Search / Corner brass lantern vision cone!
  if (!overrideScreenPos && (f.aiState === 'search' || f.aiState === 'corner')) {
    const sweep = f.aiState === 'search' ? Math.sin(f.searchSweepPhase) * 0.14 : 0;
    const coneLen = f.aiState === 'corner' ? 245 : 310;
    const coneGrad = ctx.createRadialGradient(sx + 34, sy - 76, 12, sx + 34, sy - 76, coneLen);
    if (f.aiState === 'corner') {
      coneGrad.addColorStop(0, 'rgba(255, 78, 46, 0.42)');
      coneGrad.addColorStop(1, 'rgba(255, 62, 32, 0)');
    } else {
      coneGrad.addColorStop(0, 'rgba(255, 224, 118, 0.44)');
      coneGrad.addColorStop(1, 'rgba(255, 198, 64, 0)');
    }
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(sx + 34, sy - 76);
    ctx.arc(sx + 34, sy - 76, coneLen, -0.34 + sweep, 0.34 + sweep);
    ctx.closePath();
    ctx.fill();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(28, 12, 6, 0.38)';
  ctx.beginPath();
  ctx.ellipse(sx, sy + 7, 42 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(sx, sy);
  ctx.scale(scale, scale);

  if (f.aiState === 'slipped') {
    ctx.translate(0, -18);
    ctx.rotate(-0.68 + Math.sin(time * 16) * 0.08);
  } else {
    ctx.rotate(0.08 + Math.sin(f.runCycle) * 0.05);
  }

  const stride = f.aiState === 'slipped' ? 14 : Math.sin(f.runCycle) * 20;

  // Boots & overall legs
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  for (const dir of [-1, 1]) {
    const legX = dir * 10 + dir * stride;
    ctx.fillStyle = '#2d4d7c';
    ctx.beginPath();
    ctx.roundRect(legX - 10, -44, 20, 38, 6);
    ctx.fill();
    ctx.stroke();

    // Heavy muddy work boot
    ctx.fillStyle = '#3b2214';
    ctx.beginPath();
    ctx.roundRect(legX - 11, -14, 27, 15, 6);
    ctx.fill();
    ctx.stroke();
  }

  // Torso: red plaid flannel shirt + indigo overalls (or butcher apron in Stage 3 Kitchen!)
  ctx.fillStyle = '#c83424';
  ctx.beginPath();
  ctx.roundRect(-28, -98, 56, 60, 14);
  ctx.fill();
  ctx.stroke();

  // Plaid check lines
  ctx.strokeStyle = 'rgba(255, 214, 118, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-24, -82);
  ctx.lineTo(24, -82);
  ctx.moveTo(-24, -68);
  ctx.lineTo(24, -68);
  ctx.moveTo(0, -96);
  ctx.lineTo(0, -42);
  ctx.stroke();

  // Overalls or Chef's Butcher Apron (Stage 4 Kitchen: stageIdx === 3)
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  if (stageIdx === 3) {
    ctx.fillStyle = '#fff5e4';
    ctx.beginPath();
    ctx.roundRect(-22, -88, 44, 52, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(196, 48, 32, 0.35)';
    ctx.beginPath();
    ctx.arc(8, -56, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#31588f';
    ctx.beginPath();
    ctx.roundRect(-22, -82, 44, 46, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-18, -96, 9, 20);
    ctx.strokeRect(-18, -96, 9, 20);
    ctx.fillRect(9, -96, 9, 20);
    ctx.strokeRect(9, -96, 9, 20);
    ctx.fillStyle = '#f5c542';
    ctx.beginPath();
    ctx.arc(-13, -78, 3.5, 0, Math.PI * 2);
    ctx.arc(13, -78, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head & expressive angry face
  ctx.fillStyle = '#f4bfa0';
  ctx.beginPath();
  ctx.arc(4, -118, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ear
  ctx.beginPath();
  ctx.arc(-16, -117, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy furious cheeks & cartoon nose
  ctx.fillStyle = 'rgba(222, 68, 52, 0.38)';
  ctx.beginPath();
  ctx.arc(15, -111, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e59a7a';
  ctx.beginPath();
  ctx.arc(19, -116, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expressive wide eyes & furious furrowed eyebrows
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(9, -121, 5.2, 5.8, 0, 0, Math.PI * 2);
  ctx.ellipse(20, -121, 4.5, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(10.5, -121, 2.3, 0, Math.PI * 2);
  ctx.arc(21.2, -121, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#5c2c12';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2, -130);
  ctx.lineTo(14, -125);
  ctx.moveTo(25, -129);
  ctx.lineTo(16, -125);
  ctx.stroke();

  // Shouting mouth & bushy handlebar auburn mustache
  ctx.fillStyle = '#4a1712';
  ctx.beginPath();
  ctx.ellipse(13, -104, 6.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#733718';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(13, -108, 14, 5.5, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hat: Straw harvest hat (Farmyard/Barn/Pantry) OR Tall White Chef Toque (Stage 4 Kitchen)!
  if (stageIdx === 3) {
    ctx.fillStyle = '#fff9ee';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(-8, -154, 15, 0, Math.PI * 2);
    ctx.arc(6, -160, 17, 0, Math.PI * 2);
    ctx.arc(18, -152, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-16, -148, 40, 16);
    ctx.strokeRect(-16, -148, 40, 16);
  } else {
    ctx.fillStyle = '#e8b648';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(4, -136, 35, 9, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-16, -156, 38, 22, [12, 12, 2, 2]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b82e20';
    ctx.fillRect(-16, -142, 38, 6);
  }

  // Forward lunging arm holding gleaming carving knife (or lantern when searching!)
  ctx.save();
  ctx.translate(16, -80);
  const armWave = f.aiState === 'search' ? -0.15 : Math.sin(f.runCycle * 1.2) * 0.25 - 0.1;
  ctx.rotate(armWave);

  ctx.fillStyle = '#c83424';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(0, -8, 30, 16, 7);
  ctx.fill();
  ctx.stroke();

  // Fist
  ctx.fillStyle = '#f4bfa0';
  ctx.beginPath();
  ctx.arc(32, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (f.aiState === 'search') {
    // Brass search lantern
    ctx.fillStyle = '#ffe275';
    ctx.fillRect(28, 6, 16, 22);
    ctx.strokeRect(28, 6, 16, 22);
  } else {
    // Gleaming carving knife brandished forward!
    ctx.fillStyle = '#5c2d14';
    ctx.fillRect(26, -14, 10, 16);
    ctx.strokeRect(26, -14, 10, 16);
    ctx.fillStyle = '#e8f2fc';
    ctx.beginPath();
    ctx.moveTo(28, -14);
    ctx.lineTo(38, -56);
    ctx.quadraticCurveTo(47, -36, 38, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // Unrotated, crisp horizontal alert pill & comic speech bubble above Farmer!
  if (!overrideScreenPos) {
    ctx.save();
    const isSearch = f.aiState === 'search';
    const isCorner = f.aiState === 'corner';
    const isSlip = f.aiState === 'slipped';
    const badgeText = isSlip ? 'SLIPPED!' : isCorner ? '!! CORNERING' : isSearch ? '? SEARCHING' : '! SPOTTED!';
    const badgeColor = isSlip ? '#3b8e4c' : isCorner ? '#b51e1e' : isSearch ? '#e08e1b' : '#d63220';

    const pillY = sy - (stageIdx === 3 ? 204 : 196);
    ctx.fillStyle = badgeColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(sx - 56, pillY, 118, 28, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff9ec';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, sx + 3, pillY + 19);

    // Comic speech bubble with crisp pointer tail!
    if (f.speechTimer > 0 && f.speechText) {
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(f.speechText).width + 28;
      const bx = sx + 22;
      const by = pillY - 46;
      ctx.fillStyle = '#fff8e6';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 36, 12);
      ctx.fill();
      ctx.stroke();
      // Speech bubble pointer triangle
      ctx.beginPath();
      ctx.moveTo(bx + 18, by + 35);
      ctx.lineTo(bx + 8, by + 46);
      ctx.lineTo(bx + 32, by + 35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'left';
      ctx.fillText(f.speechText, bx + 14, by + 23);
    }
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

export function drawParticlesAndCallouts(ctx, state) {
  const camX = state.cameraX;

  for (const p of state.particles) {
    const sx = p.x - camX;
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, p.y);
    ctx.rotate(p.rot);

    if (p.kind === 'feather') {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'sparkring') {
      // Dramatic golden comic starburst & near-miss impact ring!
      ctx.strokeStyle = '#fff5bd';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffbc38';
      ctx.lineWidth = 3;
      for (let r = 0; r < 10; r++) {
        const a = (r / 10) * Math.PI * 2 + p.rot;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (p.size * 0.38), Math.sin(a) * (p.size * 0.38));
        ctx.lineTo(Math.cos(a) * (p.size * 1.28), Math.sin(a) * (p.size * 1.28));
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const c of state.callouts) {
    const sx = c.x - camX;
    const alpha = Math.max(0, Math.min(1, (c.life / c.maxLife) * 1.4));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (c.banner) {
      // Ornate crimson-and-gold storybook ribbon banner for dramatic Close Shave streaks!
      ctx.font = '900 32px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(c.text).width + 64;
      const bw = Math.max(330, tw);
      ctx.fillStyle = '#9e1e1c';
      ctx.strokeStyle = '#f2c152';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(sx - bw * 0.5, c.y - 36, bw, 52, 16);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      drawOutlinedText(ctx, c.text, sx, c.y + 1, c.color, PALETTE.ink, 6);
    } else {
      ctx.font = `900 ${Math.round(28 * c.scale)}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      drawOutlinedText(ctx, c.text, sx, c.y, c.color, PALETTE.ink, 7);
    }
    ctx.restore();
  }
  ctx.textAlign = 'left';
}

export function renderActors(ctx, state, textures) {
  const camX = state.cameraX;

  // Slip traps on ground
  for (const trap of state.course.slipTraps) {
    drawSlipTrap(ctx, trap, camX);
  }

  // Elevated butcher-block counters & barn loft platforms
  for (const plat of state.course.platforms) {
    drawElevatedPlatform(ctx, plat, camX);
  }

  // Hurdles
  for (const h of state.course.hurdles) {
    drawHurdle(ctx, h, camX);
  }

  // Blazing 425°F ovens / stoves
  for (const oven of state.course.ovens) {
    drawBlazingOven(ctx, oven, camX, state.time);
  }

  // Corn collectibles & tossed corn decoys
  for (const cob of state.course.cornCobs) {
    drawCornCob(ctx, cob, camX);
  }
  for (const d of state.decoys) {
    drawCornCob(ctx, { x: d.x, y: d.y, collected: false, bobPhase: d.spin, golden: true }, camX);
  }

  // Turkey speed-lines when airborne/fluttering/dashing
  if (!state.turkey.hidden && (!state.turkey.grounded || state.turkey.dashTimer > 0)) {
    const tx = state.turkey.x - camX;
    const ty = state.turkey.y - 32;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 240, 198, 0.55)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(tx - 54 - i * 16, ty - 14 + i * 15);
      ctx.lineTo(tx - 98 - i * 14, ty - 14 + i * 15);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Turkey behind cover if hidden (with Barnaby's bright peeking head visible right above the hay/barrel!)
  if (state.turkey.hidden) {
    drawTurkeyCharacter(ctx, state.turkey, camX, state.time, 1, null, state.hatIndex || 0);
  }

  for (const cov of state.course.covers) {
    drawHideCover(ctx, cov, camX, textures, state.turkey.hidden && state.turkey.activeCoverId === cov.id);
  }

  // Playful peeking turkey eyes & wattle just over the rim of active hiding cover!
  if (state.turkey.hidden) {
    const cov = state.course.covers.find((c) => c.id === state.turkey.activeCoverId);
    if (cov) {
      const px = cov.x - camX + cov.width * 0.56;
      const py = GAME_CONFIG.groundY - cov.height + 2;
      ctx.save();
      ctx.fillStyle = '#5386a8';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py - 8, 13, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 4, py - 11, 5.5, 0, Math.PI * 2);
      ctx.arc(px + 6, py - 11, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(px - 5.5, py - 11, 2.4, 0, Math.PI * 2);
      ctx.arc(px + 4.5, py - 11, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6b12b';
      ctx.beginPath();
      ctx.moveTo(px + 12, py - 10);
      ctx.lineTo(px + 23, py - 6);
      ctx.lineTo(px + 11, py - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    drawTurkeyCharacter(ctx, state.turkey, camX, state.time, 1, null, state.hatIndex || 0);
  }

  // Farmer Jebediah & Buster the Barn Hound!
  drawFarmerCharacter(ctx, state.farmer, camX, state.currentStage.id, state.time);
  drawBarnHound(ctx, state.hound, camX, state.time);

  // Swinging & thrown carving knives in foreground
  for (const pend of state.course.pendulums) {
    drawPendulumKnife(ctx, pend, camX);
  }
  for (const k of state.thrownKnives) {
    drawThrownKnife(ctx, k, camX);
  }

  // Particles & comic callouts
  drawParticlesAndCallouts(ctx, state);
}
