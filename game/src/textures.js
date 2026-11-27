// Procedural offscreen canvas textures for warm storybook woodgrain, kitchen tile, gingham, and paper grain.

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function buildPaperGrainPattern(ctx) {
  const c = makeCanvas(128, 128);
  const g = c.getContext('2d');
  let seed = 1337;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 650; i++) {
    const x = next() * 128;
    const y = next() * 128;
    const r = 0.6 + next() * 1.4;
    g.fillStyle = next() > 0.5 ? 'rgba(255, 244, 218, 0.045)' : 'rgba(54, 28, 14, 0.04)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return ctx.createPattern(c, 'repeat');
}

function buildWoodPlankPattern(ctx) {
  const c = makeCanvas(160, 64);
  const g = c.getContext('2d');
  g.fillStyle = '#7e4824';
  g.fillRect(0, 0, 160, 64);
  g.fillStyle = '#723e1d';
  g.fillRect(0, 32, 160, 32);

  g.strokeStyle = 'rgba(42, 20, 10, 0.25)';
  g.lineWidth = 1.5;
  for (let row = 0; row < 2; row++) {
    const baseY = row * 32;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.moveTo(0, baseY + 5 + k * 5.5);
      g.bezierCurveTo(50, baseY + 3 + k * 5, 110, baseY + 8 + k * 5.5, 160, baseY + 5 + k * 5.5);
      g.stroke();
    }
    g.fillStyle = 'rgba(38, 18, 8, 0.45)';
    g.fillRect(0, baseY + 30, 160, 2);
  }
  return ctx.createPattern(c, 'repeat');
}

function buildKitchenTilePattern(ctx) {
  const c = makeCanvas(96, 96);
  const g = c.getContext('2d');
  const s = 48;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const dark = (row + col) % 2 === 1;
      g.fillStyle = dark ? '#b84228' : '#f6e7cb';
      g.fillRect(col * s, row * s, s, s);
      g.fillStyle = dark ? 'rgba(255, 224, 178, 0.12)' : 'rgba(255, 255, 255, 0.35)';
      g.fillRect(col * s + 3, row * s + 3, s - 6, 8);
      g.strokeStyle = 'rgba(72, 36, 18, 0.22)';
      g.lineWidth = 2;
      g.strokeRect(col * s + 1, row * s + 1, s - 2, s - 2);
    }
  }
  return ctx.createPattern(c, 'repeat');
}

function buildGinghamPattern(ctx) {
  const c = makeCanvas(32, 32);
  const g = c.getContext('2d');
  g.fillStyle = '#fff5e2';
  g.fillRect(0, 0, 32, 32);
  g.fillStyle = 'rgba(202, 54, 38, 0.42)';
  g.fillRect(0, 0, 16, 32);
  g.fillRect(0, 0, 32, 16);
  g.fillStyle = 'rgba(176, 38, 28, 0.55)';
  g.fillRect(0, 0, 16, 16);
  return ctx.createPattern(c, 'repeat');
}

function buildWallpaperPattern(ctx) {
  const c = makeCanvas(64, 64);
  const g = c.getContext('2d');
  g.fillStyle = '#f5e4c3';
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#ebd4a7';
  g.fillRect(0, 0, 28, 64);
  g.fillStyle = 'rgba(182, 128, 72, 0.16)';
  g.fillRect(28, 0, 3, 64);
  g.fillRect(60, 0, 2, 64);
  return ctx.createPattern(c, 'repeat');
}

export function createProceduralTextures(ctx) {
  return {
    paperGrain: buildPaperGrainPattern(ctx),
    woodPlank: buildWoodPlankPattern(ctx),
    kitchenTile: buildKitchenTilePattern(ctx),
    gingham: buildGinghamPattern(ctx),
    wallpaper: buildWallpaperPattern(ctx),
  };
}
