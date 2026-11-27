// Farmer Jebediah's 4-state pursuit AI: PATROL, CHASE, SEARCH (with lantern cone), CORNER, and SLIPPED.

import { GAME_CONFIG } from './config.js';

const CHASE_QUIPS = [
  'Come back here, dinner!',
  '425°F is waitin’ for ya!',
  'Hold still, drumstick!',
  'You’re the main course!',
  'Not on my Thanksgiving!',
];

const SEARCH_QUIPS = [
  'Where’d that bird go?!',
  'I smell feathers nearby...',
  'Come on out, Barnaby!',
];

const CORNER_QUIPS = [
  'Gotcha cornered now!',
  'Out of that hay, bird!',
];

export function createFarmer() {
  return {
    x: -110,
    y: GAME_CONFIG.groundY,
    vx: 270,
    aiState: 'chase', // 'patrol' | 'chase' | 'search' | 'corner' | 'slipped'
    suspicion: 0,
    searchTimer: 0,
    searchSweepPhase: 0,
    slipTimer: 0,
    knifeCooldown: 3.1,
    lungeTimer: 0,
    runCycle: 0,
    speechText: 'Come back here, dinner!',
    speechTimer: 2.6,
    alertFlash: 0,
    lastKnownTurkeyX: 240,
    quipIndex: 0,
  };
}

export function getFarmerHudBadge(farmer) {
  switch (farmer.aiState) {
    case 'chase':
      return { text: '! SPOTTED · CHASING', color: '#d83822' };
    case 'corner':
      return { text: '!! CORNERING YOU', color: '#b51e1e' };
    case 'search':
      return { text: '? SEARCHING COVER', color: '#d9881c' };
    case 'slipped':
      return { text: '★ FARMER SLIPPED!', color: '#3b8e4c' };
    default:
      return { text: 'PATROLLING', color: '#5f6c37' };
  }
}

export function triggerFarmerSlip(state, audio, message, spawnCallout) {
  const f = state.farmer;
  if (f.aiState === 'slipped') return;
  f.aiState = 'slipped';
  f.slipTimer = 2.05;
  f.vx = -65;
  f.speechText = 'WHOA— MY GRAVY!!';
  f.speechTimer = 2.1;
  state.score += GAME_CONFIG.decoyFoolBonus;
  state.stats.farmerSlips += 1;
  audio.playFarmerSlip();
  spawnCallout(f.x + 20, f.y - 125, `${message} +${GAME_CONFIG.decoyFoolBonus}`, '#ffe066');
}

export function updateFarmerAI(state, audio, dt, spawnCallout) {
  const f = state.farmer;
  const t = state.turkey;
  const stageDef = state.currentStage;

  f.speechTimer = Math.max(0, f.speechTimer - dt);
  f.alertFlash = Math.max(0, f.alertFlash - dt);
  f.knifeCooldown = Math.max(0, f.knifeCooldown - dt);
  f.lungeTimer = Math.max(0, f.lungeTimer - dt);

  // Slipped stun recovery
  if (f.aiState === 'slipped') {
    f.slipTimer -= dt;
    f.x += f.vx * dt;
    f.vx *= Math.pow(0.12, dt);
    if (f.slipTimer <= 0) {
      f.aiState = 'chase';
      f.speechText = 'Why you little featherball!';
      f.speechTimer = 2.1;
    }
    return;
  }

  const gap = t.x - f.x;

  // Rubber-band floor so Farmer Jebediah stays a tense threat off the left edge
  if (gap > 590) {
    f.x = t.x - 590;
  }

  // Vision & stealth state transitions
  if (t.hidden) {
    if (f.aiState === 'chase' && gap > 145) {
      f.aiState = 'search';
      f.searchTimer = 2.9;
      f.suspicion = 0.18;
      f.lastKnownTurkeyX = t.x;
      f.speechText = SEARCH_QUIPS[f.quipIndex++ % SEARCH_QUIPS.length];
      f.speechTimer = 2.4;
      const cov = state.course.covers.find((c) => c.id === t.activeCoverId);
      if (cov && !cov.usedForDodge) {
        cov.usedForDodge = true;
        state.stats.hiddenDodges += 1;
        state.score += 100;
        spawnCallout(t.x, t.y - 110, 'SLIPPED HIS GAZE! +100', '#8ef09b');
      }
    }

    if (f.aiState === 'search') {
      f.searchTimer -= dt;
      f.searchSweepPhase += dt * 4.2;
      // Farmer slowly stalks toward cover and scans with vision cone
      const searchSpeed = 148 * stageDef.speedMultiplier;
      f.vx += (searchSpeed - f.vx) * Math.min(1, dt * 6);
      f.x += f.vx * dt;

      if (Math.abs(t.x - f.x) < 165) {
        f.suspicion += dt * 0.52;
      }
      if (f.suspicion >= 1 || Math.abs(t.x - f.x) < 70) {
        f.aiState = 'corner';
        f.lungeTimer = 1.4;
        f.alertFlash = 0.7;
        f.speechText = CORNER_QUIPS[f.quipIndex++ % CORNER_QUIPS.length];
        f.speechTimer = 2.0;
        audio.playFarmerAlert();
        spawnCallout(f.x + 12, f.y - 135, '! CORNERED!', '#ff5b40');
      } else if (f.searchTimer <= 0) {
        f.aiState = 'patrol';
        f.speechText = 'Musta headed for the barn...';
        f.speechTimer = 1.8;
      }
    } else if (f.aiState === 'patrol') {
      const patrolSpeed = 185 * stageDef.speedMultiplier;
      f.vx += (patrolSpeed - f.vx) * Math.min(1, dt * 6);
      f.x += f.vx * dt;
      if (Math.abs(t.x - f.x) < 95) {
        f.aiState = 'corner';
        f.lungeTimer = 1.1;
        audio.playFarmerAlert();
      }
    } else {
      // Already close when turkey dove into cover -> cornering flush!
      f.aiState = 'corner';
      const cornerSpeed = 295 * stageDef.speedMultiplier;
      f.vx += (cornerSpeed - f.vx) * Math.min(1, dt * 8);
      f.x += f.vx * dt;
    }
  } else {
    // Turkey is visible in the open
    if (f.aiState === 'search' || f.aiState === 'patrol') {
      f.aiState = 'chase';
      f.alertFlash = 0.65;
      f.suspicion = 0;
      f.speechText = CHASE_QUIPS[f.quipIndex++ % CHASE_QUIPS.length];
      f.speechTimer = 2.2;
      audio.playFarmerAlert();
    }

    // Dynamic chase pacing: speeds up slightly if far behind, eases slightly if right on heels for fair thrills
    const baseTarget = GAME_CONFIG.baseRunSpeed * stageDef.speedMultiplier;
    let chaseSpeed = baseTarget * 0.99;
    if (gap > 360) chaseSpeed = baseTarget * 1.14;
    else if (gap < 165) chaseSpeed = baseTarget * 0.92;

    if (gap < 150 && t.vx < baseTarget * 0.7) {
      f.aiState = 'corner';
      chaseSpeed = baseTarget * 1.04;
    } else if (f.aiState === 'corner' && gap > 195) {
      f.aiState = 'chase';
    }

    f.vx += (chaseSpeed - f.vx) * Math.min(1, dt * 5.5);
    f.x += f.vx * dt;

    // Throw spinning carving knife when in mid-range and visible
    if (f.knifeCooldown <= 0 && gap > 175 && gap < 510 && state.distanceMeters > 40) {
      throwCarvingKnife(state, audio);
      f.knifeCooldown = stageDef.knifeCooldown * (0.85 + Math.random() * 0.35);
      f.speechText = CHASE_QUIPS[f.quipIndex++ % CHASE_QUIPS.length];
      f.speechTimer = 1.9;
    }
  }

  f.runCycle += dt * (Math.abs(f.vx) / 28);
}

export function throwCarvingKnife(state, audio) {
  const f = state.farmer;
  const t = state.turkey;
  const stageIdx = state.currentStage.id;
  const speed = 560 + stageIdx * 55;
  const targetY = Math.min(GAME_CONFIG.groundY - 46, Math.max(GAME_CONFIG.groundY - 190, t.y - 38));
  const dx = Math.max(180, t.x - f.x + 120);
  const dy = targetY - (f.y - 78);
  const mag = Math.hypot(dx, dy) || 1;

  state.thrownKnives.push({
    x: f.x + 42,
    y: f.y - 78,
    vx: (dx / mag) * speed,
    vy: (dy / mag) * speed * 0.68,
    angle: 0,
    spinSpeed: 13.5,
    life: 2.6,
    closeCallAwarded: false,
  });
  audio.playKnifeSwish();
}
