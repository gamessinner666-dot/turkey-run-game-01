// Buster the Barn Hound AI — tracks scent trails, sniffs out hiding cover, chases in bursts, and chases corn decoys.

import { GAME_CONFIG } from './config.js';

export function createBarnHound() {
  return {
    x: -48,
    y: GAME_CONFIG.groundY,
    vx: 280,
    aiState: 'chase', // 'chase' | 'sniff' | 'distracted' | 'slipped'
    sniffProgress: 0,
    distractTimer: 0,
    slipTimer: 0,
    runCycle: 1.2,
    barkTimer: 0,
    calloutText: '',
  };
}

export function distractHound(state, audio, message, spawnCallout) {
  const h = state.hound;
  if (h.aiState === 'distracted') return;
  h.aiState = 'distracted';
  h.distractTimer = 2.6;
  h.vx = -40;
  h.calloutText = 'OOH, CORN!';
  h.barkTimer = 2.2;
  state.score += 150;
  state.stats.farmerSlips += 1;
  audio.playFarmerSlip();
  spawnCallout(state, h.x + 10, h.y - 84, `${message} +150`, '#ffe26b');
}

export function updateBarnHoundAI(state, audio, dt, spawnCallout) {
  const h = state.hound;
  const f = state.farmer;
  const t = state.turkey;
  const speedMult = state.currentStage.speedMultiplier * state.modeSpeedMult;

  h.barkTimer = Math.max(0, h.barkTimer - dt);

  if (h.aiState === 'distracted') {
    h.distractTimer -= dt;
    h.x += h.vx * dt;
    h.vx *= Math.pow(0.08, dt);
    if (h.distractTimer <= 0) {
      h.aiState = 'chase';
      h.calloutText = 'ARF!';
      h.barkTimer = 1.2;
    }
    return;
  }

  if (h.aiState === 'slipped') {
    h.slipTimer -= dt;
    h.x += h.vx * dt;
    h.vx *= Math.pow(0.1, dt);
    if (h.slipTimer <= 0) {
      h.aiState = 'chase';
    }
    return;
  }

  // Keep hound slightly ahead of Farmer Jebediah as a dynamic scouting partner
  const maxLag = 520;
  if (t.x - h.x > maxLag) {
    h.x = t.x - maxLag;
  }

  if (t.hidden) {
    // Hound catches Barnaby's scent and trots toward the hiding spot, forcing stealth timing or a corn decoy!
    h.aiState = 'sniff';
    h.calloutText = 'SNIFF SNIFF...';
    h.barkTimer = 0.6;
    const distToCover = t.x - h.x;
    const sniffSpeed = 175 * speedMult;
    const targetVx = Math.abs(distToCover) > 64 ? Math.sign(distToCover) * sniffSpeed : 0;
    h.vx += (targetVx - h.vx) * Math.min(1, dt * 7);
    h.x += h.vx * dt;

    if (Math.abs(distToCover) < 88) {
      h.sniffProgress += dt * 0.68;
      if (h.sniffProgress >= 1) {
        h.sniffProgress = 0;
        h.calloutText = 'WOOF! FOUND HIM!';
        h.barkTimer = 1.6;
        f.aiState = 'corner';
        f.suspicion = 1;
        f.speechText = 'Good boy, Buster! Corner him!';
        f.speechTimer = 2.0;
        audio.playFarmerAlert();
        spawnCallout(state, h.x, h.y - 88, 'HOUND FLUSHED COVER!', '#ff7a4d');
      }
    }
  } else {
    h.aiState = 'chase';
    h.sniffProgress = Math.max(0, h.sniffProgress - dt);
    const desiredX = f.x + 86;
    const baseChase = GAME_CONFIG.baseRunSpeed * speedMult * 0.98;
    const pull = (desiredX - h.x) * 2.1;
    const targetVx = Math.max(120, Math.min(baseChase * 1.18, baseChase + pull));
    h.vx += (targetVx - h.vx) * Math.min(1, dt * 6);
    h.x += h.vx * dt;
  }

  h.runCycle += dt * (Math.abs(h.vx) / 22);
}
