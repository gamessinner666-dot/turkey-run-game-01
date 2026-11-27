// Multi-layer parallax storybook environments: Golden Farmyard, Lantern Red Barn, Blazing Kitchen, and Sanctuary Gate.

import { GAME_CONFIG, PALETTE } from './config.js';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawAutumnTree(ctx, x, baseY, scale, foliageColor, highlightColor) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  // Trunk
  ctx.fillStyle = '#5c341d';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.quadraticCurveTo(-7, -36, -13, -64);
  ctx.lineTo(13, -64);
  ctx.quadraticCurveTo(7, -36, 10, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered painterly canopy puffs
  const puffs = [
    [-26, -72, 28],
    [26, -70, 27],
    [0, -96, 36],
    [-16, -92, 26],
    [18, -90, 26],
  ];
  ctx.fillStyle = foliageColor;
  for (const [px, py, pr] of puffs) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, -86, 44, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();

  // Warm sunlit top highlight
  ctx.fillStyle = highlightColor;
  ctx.beginPath();
  ctx.arc(-8, -104, 18, 0, Math.PI * 2);
  ctx.arc(14, -96, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRedBarnBackdropBuilding(ctx, x, baseY, scale = 1) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  // Barn body
  ctx.fillStyle = '#a82c1d';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-108, 0);
  ctx.lineTo(-108, -105);
  ctx.lineTo(-78, -162);
  ctx.lineTo(0, -196);
  ctx.lineTo(78, -162);
  ctx.lineTo(108, -105);
  ctx.lineTo(108, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vertical planks shading
  ctx.strokeStyle = 'rgba(54, 14, 8, 0.25)';
  ctx.lineWidth = 2;
  for (let px = -92; px <= 92; px += 18) {
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, -110);
    ctx.stroke();
  }

  // Gambrel roof eaves
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-114, -102);
  ctx.lineTo(-80, -164);
  ctx.lineTo(0, -200);
  ctx.lineTo(80, -164);
  ctx.lineTo(114, -102);
  ctx.stroke();

  // White cross-braced barn doors
  ctx.fillStyle = '#8b2116';
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5;
  ctx.fillRect(-46, -84, 92, 84);
  ctx.strokeRect(-46, -84, 92, 84);
  ctx.beginPath();
  ctx.moveTo(-46, -84);
  ctx.lineTo(46, 0);
  ctx.moveTo(46, -84);
  ctx.lineTo(-46, 0);
  ctx.moveTo(0, -84);
  ctx.lineTo(0, 0);
  ctx.stroke();

  // Hayloft arched window with warm lantern glow
  ctx.fillStyle = '#ffd56b';
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 4;
  ctx.fillRect(-22, -152, 44, 38);
  ctx.strokeRect(-22, -152, 44, 38);

  // Silo on right
  ctx.fillStyle = '#d4c3a3';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(108, -158, 46, 158);
  ctx.strokeRect(108, -158, 46, 158);
  ctx.fillStyle = '#7e2518';
  ctx.beginPath();
  ctx.arc(131, -158, 23, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawWindmill(ctx, x, baseY, time) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.fillStyle = '#6c3e22';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-6, -150);
  ctx.lineTo(6, -150);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.translate(0, -148);
  ctx.rotate(time * 0.65);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI * 0.5);
    ctx.fillStyle = '#f5dfb2';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.fillRect(-5, 4, 10, 62);
    ctx.strokeRect(-5, 4, 10, 62);
  }
  ctx.fillStyle = '#b3381f';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawFarmyardBackdrop(ctx, state) {
  const W = GAME_CONFIG.width;
  const G = GAME_CONFIG.groundY;
  const cam = state.cameraX;

  // Rich autumn sunset sky
  const sky = ctx.createLinearGradient(0, 0, 0, G);
  sky.addColorStop(0, '#c85822');
  sky.addColorStop(0.42, '#ef9634');
  sky.addColorStop(0.78, '#fcd074');
  sky.addColorStop(1, '#fee9ad');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, G);

  // Harvest sun + atmospheric glow
  const sunX = W * 0.78 - (cam * 0.02) % 140;
  const sunY = 175;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 240);
  sunGlow.addColorStop(0, 'rgba(255, 248, 212, 0.95)');
  sunGlow.addColorStop(0.28, 'rgba(255, 216, 118, 0.55)');
  sunGlow.addColorStop(1, 'rgba(255, 164, 62, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, W, G);

  ctx.fillStyle = '#fff5cf';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 48, 0, Math.PI * 2);
  ctx.fill();

  // Soft golden clouds
  ctx.fillStyle = 'rgba(255, 242, 206, 0.65)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 310 - cam * 0.06) % (W + 260) + (W + 260)) % (W + 260) - 130;
    const cy = 110 + (i % 3) * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 68, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 32, cy + 6, 42, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 5, 46, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far rolling autumn hills (parallax 0.12)
  ctx.fillStyle = '#b95826';
  ctx.beginPath();
  ctx.moveTo(0, G);
  for (let x = 0; x <= W + 40; x += 40) {
    const worldX = x + cam * 0.12;
    const y = G - 185 - Math.sin(worldX * 0.0024) * 52 - Math.cos(worldX * 0.0012) * 32;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, G);
  ctx.closePath();
  ctx.fill();

  // Mid harvest hills (parallax 0.24)
  ctx.fillStyle = '#d47c2a';
  ctx.beginPath();
  ctx.moveTo(0, G);
  for (let x = 0; x <= W + 40; x += 40) {
    const worldX = x + cam * 0.24;
    const y = G - 115 - Math.sin(worldX * 0.0036 + 1.4) * 38;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, G);
  ctx.closePath();
  ctx.fill();

  // Parallax barns, windmills, and autumn trees (parallax 0.38)
  const spacing = 640;
  const startIdx = Math.floor((cam * 0.38 - 300) / spacing);
  for (let idx = startIdx; idx <= startIdx + 3; idx++) {
    const sx = idx * spacing - cam * 0.38;
    drawAutumnTree(ctx, sx + 70, G - 58, 1.05, '#c43b1e', '#f08c2b');
    if (idx % 2 === 0) {
      drawRedBarnBackdropBuilding(ctx, sx + 260, G - 56, 0.92);
    } else {
      drawWindmill(ctx, sx + 260, G - 56, state.time);
    }
    drawAutumnTree(ctx, sx + 470, G - 56, 0.88, '#d96c1f', '#f7be3b');
  }

  // Diagonal golden sunbeams
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const beamGrad = ctx.createLinearGradient(W * 0.78, 80, W * 0.25, G);
  beamGrad.addColorStop(0, 'rgba(255, 224, 138, 0.18)');
  beamGrad.addColorStop(1, 'rgba(255, 200, 96, 0)');
  ctx.fillStyle = beamGrad;
  for (let b = 0; b < 3; b++) {
    ctx.beginPath();
    ctx.moveTo(W * (0.62 + b * 0.14), 0);
    ctx.lineTo(W * (0.72 + b * 0.14), 0);
    ctx.lineTo(W * (0.26 + b * 0.19), G);
    ctx.lineTo(W * (0.12 + b * 0.19), G);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Split-rail farm fence (parallax 0.65)
  const railSpan = 150;
  const railOffset = -((cam * 0.65) % railSpan);
  ctx.fillStyle = '#7b4724';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.fillRect(0, G - 72, W, 11);
  ctx.strokeRect(-4, G - 72, W + 8, 11);
  ctx.fillRect(0, G - 42, W, 11);
  ctx.strokeRect(-4, G - 42, W + 8, 11);
  for (let fx = railOffset - railSpan; fx < W + railSpan; fx += railSpan) {
    ctx.fillStyle = '#683a1c';
    ctx.fillRect(fx, G - 94, 15, 94);
    ctx.strokeRect(fx, G - 94, 15, 94);
  }
}

function drawBarnBackdrop(ctx, state, textures) {
  const W = GAME_CONFIG.width;
  const G = GAME_CONFIG.groundY;
  const cam = state.cameraX;

  // Warm timber barn interior wall
  const bg = ctx.createLinearGradient(0, 0, 0, G);
  bg.addColorStop(0, '#3b180e');
  bg.addColorStop(0.45, '#6a2b17');
  bg.addColorStop(1, '#8c3d1e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, G);

  // Vertical rustic planks
  const plankW = 64;
  const pOff = -((cam * 0.4) % plankW);
  ctx.strokeStyle = 'rgba(32, 12, 6, 0.35)';
  ctx.lineWidth = 3;
  for (let x = pOff; x < W + plankW; x += plankW) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, G);
    ctx.stroke();
  }

  // Loft windows with golden autumn light beams & hanging brass lanterns
  const bayW = 360;
  const bayStart = Math.floor((cam * 0.45 - 200) / bayW);
  for (let idx = bayStart; idx <= bayStart + 5; idx++) {
    const bx = idx * bayW - cam * 0.45;

    // Loft sunset window
    ctx.fillStyle = '#f8bd56';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.fillRect(bx + 110, 148, 116, 98);
    ctx.strokeRect(bx + 110, 148, 116, 98);
    ctx.beginPath();
    ctx.moveTo(bx + 168, 148);
    ctx.lineTo(bx + 168, 246);
    ctx.moveTo(bx + 110, 197);
    ctx.lineTo(bx + 226, 197);
    ctx.stroke();

    // Dusty sunbeam pouring from loft window
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const shaft = ctx.createLinearGradient(bx + 168, 190, bx + 60, G);
    shaft.addColorStop(0, 'rgba(255, 218, 120, 0.25)');
    shaft.addColorStop(1, 'rgba(255, 190, 82, 0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(bx + 114, 244);
    ctx.lineTo(bx + 222, 244);
    ctx.lineTo(bx + 120, G);
    ctx.lineTo(bx - 16, G);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Heavy timber pillar
    ctx.fillStyle = '#4e2412';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.fillRect(bx, 108, 34, G - 108);
    ctx.strokeRect(bx, 108, 34, G - 108);

    // Diagonal brace beam
    ctx.beginPath();
    ctx.moveTo(bx + 34, 185);
    ctx.lineTo(bx + 106, 128);
    ctx.lineTo(bx + 106, 152);
    ctx.lineTo(bx + 34, 212);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hanging glowing brass lantern
    const lx = bx + 286;
    const ly = 216 + Math.sin(state.time * 2.1 + idx) * 4;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 128);
    ctx.lineTo(lx, ly - 16);
    ctx.stroke();

    const lglow = ctx.createRadialGradient(lx, ly + 8, 4, lx, ly + 8, 115);
    lglow.addColorStop(0, 'rgba(255, 224, 120, 0.65)');
    lglow.addColorStop(0.5, 'rgba(255, 156, 48, 0.22)');
    lglow.addColorStop(1, 'rgba(255, 120, 24, 0)');
    ctx.fillStyle = lglow;
    ctx.beginPath();
    ctx.arc(lx, ly + 8, 115, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffe585';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, lx - 14, ly - 10, 28, 34, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5c3118';
    ctx.fillRect(lx - 18, ly - 16, 36, 9);
    ctx.strokeRect(lx - 18, ly - 16, 36, 9);
  }

  // Overhead barn rafters
  ctx.fillStyle = textures.woodPlank || '#4a2310';
  ctx.fillRect(0, 96, W, 36);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(-4, 96, W + 8, 36);
}

function drawKitchenBackdrop(ctx, state, textures) {
  const W = GAME_CONFIG.width;
  const G = GAME_CONFIG.groundY;
  const cam = state.cameraX;

  // Warm cream striped farmhouse wallpaper
  ctx.save();
  ctx.translate(-((cam * 0.45) % 64), 0);
  ctx.fillStyle = textures.wallpaper || '#f4e2bf';
  ctx.fillRect(0, 0, W + 128, G - 180);
  ctx.restore();

  // Soft warm ambient gradient from top to counter level
  const wallTint = ctx.createLinearGradient(0, 80, 0, G - 180);
  wallTint.addColorStop(0, 'rgba(130, 62, 24, 0.22)');
  wallTint.addColorStop(0.5, 'rgba(255, 226, 168, 0.06)');
  wallTint.addColorStop(1, 'rgba(176, 92, 34, 0.18)');
  ctx.fillStyle = wallTint;
  ctx.fillRect(0, 0, W, G - 180);

  // Oak wainscoting lower wall + rustic butcher-block background shelf & kitchen props
  ctx.fillStyle = '#8b4d25';
  ctx.fillRect(0, G - 196, W, 196);
  ctx.fillStyle = '#653416';
  ctx.fillRect(0, G - 208, W, 16);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-4, G - 208, W + 8, 16);

  const panelW = 92;
  const pOff = -((cam * 0.5) % panelW);
  ctx.strokeStyle = 'rgba(54, 24, 10, 0.35)';
  ctx.lineWidth = 2.5;
  for (let x = pOff; x < W + panelW; x += panelW) {
    ctx.strokeRect(x + 8, G - 180, panelW - 16, 140);
  }

  // Overhead rustic wooden ceiling beam (mounts pendulum knives & warm pendant lamps cleanly!)
  ctx.fillStyle = textures.woodPlank || '#5c3118';
  ctx.fillRect(0, 114, W, 24);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-4, 114, W + 8, 24);

  // Kitchen windows with autumn view + gingham curtains, copper pot racks, pumpkin pie shelf, and "TONIGHT'S MENU" chalkboard!
  const bayW = 540;
  const bayStart = Math.floor((cam * 0.48 - 260) / bayW);
  for (let idx = bayStart; idx <= bayStart + 4; idx++) {
    const bx = idx * bayW - cam * 0.48;

    // Warm overhead pendant kitchen lamp casting soft golden pool
    const lampX = bx + 286;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lampX, 138);
    ctx.lineTo(lampX, 162);
    ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lampGlow = ctx.createRadialGradient(lampX, 178, 8, lampX, 230, 165);
    lampGlow.addColorStop(0, 'rgba(255, 232, 152, 0.34)');
    lampGlow.addColorStop(1, 'rgba(255, 188, 82, 0)');
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.arc(lampX, 215, 165, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#b85a22';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lampX - 28, 178);
    ctx.quadraticCurveTo(lampX, 152, lampX + 28, 178);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3ad';
    ctx.beginPath();
    ctx.arc(lampX, 180, 8, 0, Math.PI);
    ctx.fill();

    // Kitchen window overlooking golden sunset trees
    const wx = bx + 36;
    const wy = 166;
    const ww = 172;
    const wh = 164;
    const winSky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    winSky.addColorStop(0, '#dc7027');
    winSky.addColorStop(1, '#fde19a');
    ctx.fillStyle = winSky;
    ctx.fillRect(wx, wy, ww, wh);

    // Autumn maple canopy outside window
    ctx.fillStyle = '#c83b1e';
    ctx.beginPath();
    ctx.arc(wx + 46, wy + 128, 42, 0, Math.PI * 2);
    ctx.arc(wx + 126, wy + 136, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef8d28';
    ctx.beginPath();
    ctx.arc(wx + 86, wy + 110, 36, 0, Math.PI * 2);
    ctx.fill();

    // Window muntins
    ctx.strokeStyle = '#fff3d8';
    ctx.lineWidth = 5;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.5, wy);
    ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.5);
    ctx.lineTo(wx + ww, wy + wh * 0.5);
    ctx.stroke();

    // Red-and-cream gingham curtains
    ctx.save();
    ctx.fillStyle = textures.gingham || '#c83b24';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx - 10, wy - 8);
    ctx.lineTo(wx + 48, wy - 8);
    ctx.quadraticCurveTo(wx + 24, wy + 82, wx + 40, wy + wh + 6);
    ctx.lineTo(wx - 10, wy + wh + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + ww + 10, wy - 8);
    ctx.lineTo(wx + ww - 48, wy - 8);
    ctx.quadraticCurveTo(wx + ww - 24, wy + 82, wx + ww - 40, wy + wh + 6);
    ctx.lineTo(wx + ww + 10, wy + wh + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(wx - 14, wy - 14, ww + 28, 28);
    ctx.strokeRect(wx - 14, wy - 14, ww + 28, 28);
    ctx.restore();

    // Window sill with cooling Thanksgiving pumpkin pie!
    ctx.fillStyle = '#733f1e';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(wx - 12, wy + wh + 4, ww + 24, 12);
    ctx.strokeRect(wx - 12, wy + wh + 4, ww + 24, 12);
    // Pumpkin pie dish on sill
    ctx.fillStyle = '#e5a44d';
    ctx.beginPath();
    ctx.ellipse(wx + ww * 0.5, wy + wh + 2, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cf5c1c';
    ctx.beginPath();
    ctx.ellipse(wx + ww * 0.5, wy + wh, 25, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Alternate: Copper cookware rack (high on wall for clean gameplay silhouette!) vs. "TONIGHT'S MENU" chalkboard!
    if (idx % 2 === 0) {
      const rx = bx + 296;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(rx, 168);
      ctx.lineTo(rx + 172, 168);
      ctx.stroke();

      for (let p = 0; p < 3; p++) {
        const px = rx + 32 + p * 54;
        const pr = p === 1 ? 24 : 18;
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, 168);
        ctx.lineTo(px, 206);
        ctx.stroke();

        const copper = ctx.createRadialGradient(px - 5, 220, 3, px, 224, pr);
        copper.addColorStop(0, '#ffe0b3');
        copper.addColorStop(0.55, '#cf6f2c');
        copper.addColorStop(1, '#7a3513');
        ctx.fillStyle = copper;
        ctx.beginPath();
        ctx.arc(px, 224, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      const cx = bx + 286;
      const cy = 198;
      ctx.fillStyle = '#6c3b1e';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3.5;
      drawRoundedRect(ctx, cx, cy, 188, 134, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#253129';
      ctx.fillRect(cx + 10, cy + 10, 168, 114);

      ctx.fillStyle = '#f8ecd0';
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("TONIGHT'S MENU", cx + 94, cy + 36);
      ctx.fillStyle = '#ffd26b';
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      ctx.fillText('ROAST TURKEY', cx + 94, cy + 65);
      ctx.fillStyle = '#d4e2d4';
      ctx.font = '13px "Trebuchet MS", sans-serif';
      ctx.fillText('• Mashed Gravy', cx + 94, cy + 90);
      ctx.fillText('• Pumpkin Pie', cx + 94, cy + 109);
      ctx.textAlign = 'left';
    }
  }
}

export function drawGroundLayer(ctx, state, textures) {
  const W = GAME_CONFIG.width;
  const H = GAME_CONFIG.height;
  const G = GAME_CONFIG.groundY;
  const cam = state.cameraX;
  const stageIdx = state.currentStage.id;

  if (stageIdx === 0) {
    // Sunlit harvest meadow & dirt trail
    ctx.fillStyle = '#6f8734';
    ctx.fillRect(0, G - 14, W, 24);
    ctx.fillStyle = '#8b572d';
    ctx.fillRect(0, G + 6, W, H - G);

    // Rich dirt highlight stripe
    const dirt = ctx.createLinearGradient(0, G, 0, H);
    dirt.addColorStop(0, '#a66b38');
    dirt.addColorStop(0.28, '#7d4a23');
    dirt.addColorStop(1, '#432210');
    ctx.fillStyle = dirt;
    ctx.fillRect(0, G + 8, W, H - G - 8);

    // Grass tufts & pebbles scrolling at 1:1 world speed
    const off = -(cam % 84);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, G + 6);
    ctx.lineTo(W, G + 6);
    ctx.stroke();

    for (let x = off - 84; x < W + 84; x += 84) {
      ctx.fillStyle = '#8aa43e';
      ctx.beginPath();
      ctx.moveTo(x, G + 6);
      ctx.lineTo(x + 8, G - 12);
      ctx.lineTo(x + 14, G + 6);
      ctx.lineTo(x + 22, G - 8);
      ctx.lineTo(x + 28, G + 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 224, 168, 0.22)';
      ctx.beginPath();
      ctx.ellipse(x + 42, G + 32, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stageIdx === 1) {
    // Weathered oak barn planks
    ctx.save();
    ctx.translate(-(cam % 160), G);
    ctx.fillStyle = textures.woodPlank || '#6d3c1c';
    ctx.fillRect(0, 0, W + 320, H - G);
    ctx.restore();

    ctx.fillStyle = 'rgba(26, 10, 4, 0.35)';
    ctx.fillRect(0, G + 58, W, H - G - 58);

    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, G);
    ctx.lineTo(W, G);
    ctx.stroke();
  } else {
    // Glazed cream & terracotta checkered farmhouse kitchen tile floor
    ctx.save();
    ctx.translate(-(cam % 96), G);
    ctx.fillStyle = textures.kitchenTile || '#b84228';
    ctx.fillRect(0, 0, W + 192, H - G);
    ctx.restore();

    // Baseboard trim & warm floor reflection
    ctx.fillStyle = '#5c3018';
    ctx.fillRect(0, G - 10, W, 14);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-4, G - 10, W + 8, 14);

    // Lower vignette to ground HUD controls bar
    const floorVignette = ctx.createLinearGradient(0, G + 35, 0, H);
    floorVignette.addColorStop(0, 'rgba(30, 12, 6, 0)');
    floorVignette.addColorStop(1, 'rgba(24, 10, 4, 0.52)');
    ctx.fillStyle = floorVignette;
    ctx.fillRect(0, G + 35, W, H - G - 35);
  }
}

export function drawSanctuaryGate(ctx, state) {
  const gateScreenX = state.course.goalX - state.cameraX;
  if (gateScreenX < -220 || gateScreenX > GAME_CONFIG.width + 260) return;

  const G = GAME_CONFIG.groundY;
  ctx.save();
  ctx.translate(gateScreenX, G);

  // Glowing harvest woods portal arch
  const glow = ctx.createRadialGradient(0, -140, 20, 0, -140, 210);
  glow.addColorStop(0, 'rgba(154, 245, 162, 0.65)');
  glow.addColorStop(1, 'rgba(90, 200, 110, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -140, 210, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6c3c1d';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.fillRect(-74, -220, 22, 220);
  ctx.strokeRect(-74, -220, 22, 220);
  ctx.fillRect(52, -220, 22, 220);
  ctx.strokeRect(52, -220, 22, 220);

  // Arched sanctuary wooden sign
  ctx.fillStyle = '#3b7d42';
  drawRoundedRect(ctx, -98, -264, 196, 56, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff5d6';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARVEST WOODS', 0, -238);
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#c8ffbe';
  ctx.fillText('TURKEY SANCTUARY →', 0, -218);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawAmbientLeavesAndGrain(ctx, state, textures) {
  // Drifting autumn maple leaves in farmyard & barn (warm flour/ember motes in kitchen)
  const stageIdx = state.currentStage.id;
  for (const leaf of state.ambientLeaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rot);
    if (stageIdx === 2) {
      ctx.fillStyle = 'rgba(255, 220, 148, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, leaf.size * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = leaf.color;
      ctx.strokeStyle = 'rgba(38, 20, 12, 0.55)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Subtle storybook gouache paper grain across scene
  if (textures.paperGrain) {
    ctx.fillStyle = textures.paperGrain;
    ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
  }
}

export function renderWorldBackdrop(ctx, state, textures) {
  const stageIdx = state.currentStage.id;
  if (stageIdx === 0) {
    drawFarmyardBackdrop(ctx, state);
  } else if (stageIdx === 1) {
    drawBarnBackdrop(ctx, state, textures);
  } else {
    drawKitchenBackdrop(ctx, state, textures);
  }
  drawGroundLayer(ctx, state, textures);
  drawSanctuaryGate(ctx, state);
}
