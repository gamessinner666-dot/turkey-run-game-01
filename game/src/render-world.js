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

function drawPantryBackdrop(ctx, state, textures) {
  const W = GAME_CONFIG.width;
  const G = GAME_CONFIG.groundY;
  const cam = state.cameraX;

  const bg = ctx.createLinearGradient(0, 0, 0, G);
  bg.addColorStop(0, '#2e160d');
  bg.addColorStop(0.55, '#542a18');
  bg.addColorStop(1, '#3b1d11');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, G);

  // Overhead cellar timber beam
  ctx.fillStyle = textures.woodPlank || '#4a2310';
  ctx.fillRect(0, 108, W, 24);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-4, 108, W + 8, 24);

  const bayW = 380;
  const startIdx = Math.floor((cam * 0.45 - 200) / bayW);
  for (let idx = startIdx; idx <= startIdx + 5; idx++) {
    const bx = idx * bayW - cam * 0.45;
    // Wooden preserve shelves
    ctx.fillStyle = '#6c3b1e';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(bx + 42, 236, 260, 14);
    ctx.strokeRect(bx + 42, 236, 260, 14);
    ctx.fillRect(bx + 42, 344, 260, 14);
    ctx.strokeRect(bx + 42, 344, 260, 14);

    // Cranberry & honey jars on shelves
    const jarColors = ['#c42632', '#f2b838', '#4f8236', '#d65a24'];
    for (let j = 0; j < 5; j++) {
      ctx.fillStyle = jarColors[(idx + j) % jarColors.length];
      ctx.beginPath();
      ctx.roundRect(bx + 62 + j * 46, 200, 24, 34, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Hanging pantry candle lantern
    const lx = bx + 332;
    const lglow = ctx.createRadialGradient(lx, 205, 6, lx, 205, 130);
    lglow.addColorStop(0, 'rgba(255, 212, 112, 0.58)');
    lglow.addColorStop(1, 'rgba(255, 136, 36, 0)');
    ctx.fillStyle = lglow;
    ctx.beginPath();
    ctx.arc(lx, 205, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe585';
    ctx.beginPath();
    ctx.roundRect(lx - 11, 186, 22, 30, 5);
    ctx.fill();
    ctx.stroke();
  }
}

function drawKitchenBackdrop(ctx, state, textures) {
  const W = GAME_CONFIG.width;
  const G = GAME_CONFIG.groundY;
  const cam = state.cameraX;

  // Rich firelit warm-mahogany & brick farmhouse kitchen background so flames, knives, and turkey POP!
  const bg = ctx.createLinearGradient(0, 0, 0, G);
  bg.addColorStop(0, '#36190e');
  bg.addColorStop(0.45, '#592c17');
  bg.addColorStop(1, '#431f10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, G);

  // Subtle warm checkerboard tile backsplash in upper kitchen wall
  const tile = 48;
  const tOff = -((cam * 0.42) % (tile * 2));
  for (let row = 0; row < 7; row++) {
    for (let col = -2; col < Math.ceil(W / tile) + 4; col++) {
      const dark = (row + col) % 2 === 0;
      ctx.fillStyle = dark ? 'rgba(136, 72, 36, 0.24)' : 'rgba(218, 152, 92, 0.12)';
      ctx.fillRect(tOff + col * tile, 128 + row * tile, tile, tile);
    }
  }

  // Warm brickwork lower kitchen hearth wall
  ctx.fillStyle = '#6a331a';
  ctx.fillRect(0, G - 210, W, 210);
  ctx.strokeStyle = 'rgba(34, 14, 8, 0.35)';
  ctx.lineWidth = 2;
  const brickOff = -((cam * 0.5) % 64);
  for (let row = 0; row < 7; row++) {
    const by = G - 206 + row * 28;
    ctx.beginPath();
    ctx.moveTo(0, by);
    ctx.lineTo(W, by);
    ctx.stroke();
    const stag = (row % 2) * 32;
    for (let x = brickOff - 64 + stag; x < W + 64; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, by);
      ctx.lineTo(x, by + 28);
      ctx.stroke();
    }
  }

  // Heavy oak wainscot rail
  ctx.fillStyle = '#4e2412';
  ctx.fillRect(0, G - 216, W, 14);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-4, G - 216, W + 8, 14);

  // Overhead rustic ceiling beam
  ctx.fillStyle = textures.woodPlank || '#462110';
  ctx.fillRect(0, 108, W, 24);
  ctx.strokeRect(-4, 108, W + 8, 24);

  // Kitchen bays: Copper range hoods, glowing pendant lights, "TONIGHT'S MENU" slate chalkboard, knife rack, twilight window!
  const bayW = 540;
  const bayStart = Math.floor((cam * 0.48 - 260) / bayW);
  for (let idx = bayStart; idx <= bayStart + 4; idx++) {
    const bx = idx * bayW - cam * 0.48;

    // Burnished copper exhaust range hood
    const hx = bx + 84;
    const hoodGrad = ctx.createLinearGradient(hx - 62, 132, hx + 62, 224);
    hoodGrad.addColorStop(0, '#8f461d');
    hoodGrad.addColorStop(0.5, '#d9833b');
    hoodGrad.addColorStop(1, '#703212');
    ctx.fillStyle = hoodGrad;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(hx - 36, 132);
    ctx.lineTo(hx + 36, 132);
    ctx.lineTo(hx + 76, 212);
    ctx.lineTo(hx - 76, 212);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm golden pendant lamp globe
    const lampX = bx + 260;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lampX, 132);
    ctx.lineTo(lampX, 168);
    ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glow = ctx.createRadialGradient(lampX, 184, 6, lampX, 224, 175);
    glow.addColorStop(0, 'rgba(255, 224, 136, 0.44)');
    glow.addColorStop(0.55, 'rgba(255, 162, 58, 0.16)');
    glow.addColorStop(1, 'rgba(255, 120, 32, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lampX, 206, 175, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffdf85';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(lampX, 182, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (idx % 2 === 0) {
      // Dark-oak framed "TONIGHT'S MENU: 1. ROAST TURKEY" chalkboard
      const cx = bx + 298;
      const cy = 148;
      ctx.fillStyle = '#5c3118';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3.5;
      drawRoundedRect(ctx, cx, cy, 194, 128, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1f2922';
      ctx.fillRect(cx + 10, cy + 10, 174, 108);

      ctx.fillStyle = '#e7cf9e';
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("TONIGHT'S MENU", cx + 97, cy + 34);
      ctx.fillStyle = '#ffd56b';
      ctx.font = '900 20px "Trebuchet MS", sans-serif';
      ctx.fillText('1. ROAST TURKEY', cx + 97, cy + 65);
      ctx.fillStyle = '#cbe0cc';
      ctx.font = '13px "Trebuchet MS", sans-serif';
      ctx.fillText('2. Pumpkin Pie', cx + 97, cy + 89);
      ctx.fillText('3. Cranberry Gravy', cx + 97, cy + 108);
      ctx.textAlign = 'left';
    } else {
      // Twilight farmhouse window + hanging copper cookware
      const wx = bx + 312;
      const wy = 156;
      const ww = 150;
      const wh = 154;
      const winSky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      winSky.addColorStop(0, '#273157');
      winSky.addColorStop(0.6, '#6e4c68');
      winSky.addColorStop(1, '#d98842');
      ctx.fillStyle = winSky;
      ctx.fillRect(wx, wy, ww, wh);

      ctx.fillStyle = '#fff1be';
      ctx.beginPath();
      ctx.arc(wx + 104, wy + 44, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#5c3118';
      ctx.lineWidth = 6;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.beginPath();
      ctx.moveTo(wx + ww * 0.5, wy);
      ctx.lineTo(wx + ww * 0.5, wy + wh);
      ctx.moveTo(wx, wy + wh * 0.5);
      ctx.lineTo(wx + ww, wy + wh * 0.5);
      ctx.stroke();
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
    const dirt = ctx.createLinearGradient(0, G, 0, H);
    dirt.addColorStop(0, '#a66b38');
    dirt.addColorStop(0.28, '#7d4a23');
    dirt.addColorStop(1, '#432210');
    ctx.fillStyle = dirt;
    ctx.fillRect(0, G + 8, W, H - G - 8);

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
  } else if (stageIdx === 1 || stageIdx === 2) {
    // Weathered oak barn / pantry planks
    ctx.save();
    ctx.translate(-(cam % 160), G);
    ctx.fillStyle = textures.woodPlank || '#6d3c1c';
    ctx.fillRect(0, 0, W + 320, H - G);
    ctx.restore();

    ctx.fillStyle = 'rgba(26, 10, 4, 0.42)';
    ctx.fillRect(0, G + 54, W, H - G - 54);

    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, G);
    ctx.lineTo(W, G);
    ctx.stroke();
  } else {
    // True 2.5D perspective checkered cream & terracotta kitchen floor with warm flame & sunlight reflections!
    const rows = [0, 30, 68, 118];
    const rowWidths = [46, 56, 70];
    for (let r = 0; r < 3; r++) {
      const y0 = G + rows[r];
      const y1 = G + rows[r + 1];
      const twTop = rowWidths[r];
      const twBot = rowWidths[r] * 1.18;
      const offTop = -((cam * (1 + r * 0.14)) % (twTop * 2));
      const offBot = -((cam * (1 + (r + 1) * 0.14)) % (twBot * 2));
      for (let col = -3; col < Math.ceil(W / twTop) + 5; col++) {
        const dark = (r + col) % 2 === 1;
        const x0L = offTop + col * twTop;
        const x0R = x0L + twTop;
        const x1L = offBot + col * twBot;
        const x1R = x1L + twBot;
        ctx.fillStyle = dark ? '#823922' : '#ebd0a7';
        ctx.beginPath();
        ctx.moveTo(x0L, y0);
        ctx.lineTo(x0R, y0);
        ctx.lineTo(x1R, y1);
        ctx.lineTo(x1L, y1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(38, 16, 8, 0.28)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // Specular warm orange floor reflections beneath every blazing oven!
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const oven of state.course.ovens) {
      if (oven.state !== 'blazing') continue;
      const ocx = oven.x - cam + oven.width * 0.5;
      if (ocx < -220 || ocx > W + 220) continue;
      const ref = ctx.createRadialGradient(ocx, G + 18, 10, ocx, G + 32, 165);
      ref.addColorStop(0, 'rgba(255, 164, 52, 0.42)');
      ref.addColorStop(1, 'rgba(255, 92, 20, 0)');
      ctx.fillStyle = ref;
      ctx.fillRect(ocx - 170, G, 340, H - G);
    }
    ctx.restore();

    ctx.fillStyle = '#3d1d10';
    ctx.fillRect(0, G - 10, W, 14);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-4, G - 10, W + 8, 14);

    const floorVignette = ctx.createLinearGradient(0, G + 34, 0, H);
    floorVignette.addColorStop(0, 'rgba(24, 10, 4, 0)');
    floorVignette.addColorStop(1, 'rgba(18, 8, 4, 0.72)');
    ctx.fillStyle = floorVignette;
    ctx.fillRect(0, G + 34, W, H - G - 34);
  }
}

export function drawSanctuaryGate(ctx, state) {
  const gateScreenX = state.course.goalX - state.cameraX;
  if (gateScreenX < -240 || gateScreenX > GAME_CONFIG.width + 260) return;

  const G = GAME_CONFIG.groundY;
  ctx.save();
  ctx.translate(gateScreenX, G);

  // Sunlit light shaft spilling across the kitchen floor from the open Escape Door!
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const shaft = ctx.createLinearGradient(-140, -10, 40, -240);
  shaft.addColorStop(0, 'rgba(255, 244, 178, 0.42)');
  shaft.addColorStop(1, 'rgba(255, 224, 118, 0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(-64, 0);
  ctx.lineTo(-220, 44);
  ctx.lineTo(-90, -195);
  ctx.lineTo(-64, -225);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Heavy oak doorway frame
  ctx.fillStyle = '#5c3118';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.fillRect(-74, -240, 148, 240);
  ctx.strokeRect(-74, -240, 148, 240);

  // Bright sunlit Harvest Woods sky & green meadow visible right through the open door!
  const sky = ctx.createLinearGradient(0, -228, 0, 0);
  sky.addColorStop(0, '#58a8df');
  sky.addColorStop(0.55, '#aee0f5');
  sky.addColorStop(1, '#fff1b8');
  ctx.fillStyle = sky;
  ctx.fillRect(-62, -228, 124, 228);

  // Glowing golden sun outside
  ctx.fillStyle = '#fff6bf';
  ctx.beginPath();
  ctx.arc(8, -168, 28, 0, Math.PI * 2);
  ctx.fill();

  // Green harvest hills & pine tree outside the Escape Door
  ctx.fillStyle = '#5ba346';
  ctx.beginPath();
  ctx.moveTo(-62, 0);
  ctx.quadraticCurveTo(0, -68, 62, -32);
  ctx.lineTo(62, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#387534';
  ctx.beginPath();
  ctx.moveTo(-34, -108);
  ctx.lineTo(-56, -34);
  ctx.lineTo(-12, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e57622';
  ctx.beginPath();
  ctx.arc(36, -38, 14, 0, Math.PI * 2);
  ctx.fill();

  // Swung-open wooden door leaf on right
  ctx.fillStyle = '#7c4522';
  ctx.fillRect(62, -234, 24, 234);
  ctx.strokeRect(62, -234, 24, 234);

  // Unmistakable bright green "ESCAPE DOOR →" exit sign above doorway!
  ctx.fillStyle = '#359445';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, -96, -296, 192, 44, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fffbe8';
  ctx.font = '900 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESCAPE DOOR →', 0, -268);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawAmbientLeavesAndGrain(ctx, state, textures) {
  // Drifting autumn maple leaves in farmyard & barn; glowing golden hearth embers in pantry & kitchen!
  const stageIdx = state.currentStage.id;
  for (const leaf of state.ambientLeaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rot);
    if (stageIdx >= 2) {
      ctx.fillStyle = 'rgba(255, 198, 88, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, leaf.size * 0.34, 0, Math.PI * 2);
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
  } else if (stageIdx === 2) {
    drawPantryBackdrop(ctx, state, textures);
  } else {
    drawKitchenBackdrop(ctx, state, textures);
  }
  drawGroundLayer(ctx, state, textures);
  drawSanctuaryGate(ctx, state);
}
