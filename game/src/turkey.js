// Barnaby the Turkey's responsive platforming, wing-flutter glide, feather dash, cover stealth, and decoys.

import { GAME_CONFIG } from './config.js';

export function createTurkey() {
  return {
    x: 240,
    y: GAME_CONFIG.groundY,
    vx: GAME_CONFIG.baseRunSpeed,
    vy: 0,
    width: 68,
    height: 68,
    grounded: true,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    flutterTimer: 0,
    isFluttering: false,
    dashTimer: 0,
    dashCooldown: 0,
    invulnTimer: 0,
    hidden: false,
    activeCoverId: null,
    hideDuration: 0,
    lives: GAME_CONFIG.maxLives,
    decoys: GAME_CONFIG.startingDecoys,
    runCycle: 0,
    wingPhase: 0,
    squashX: 1,
    squashY: 1,
    facing: 1,
    hurtFlash: 0,
  };
}

export function findOverlappingCover(turkey, covers) {
  for (const cov of covers) {
    const left = cov.x - 16;
    const right = cov.x + cov.width + 16;
    if (turkey.x >= left && turkey.x <= right && turkey.y >= GAME_CONFIG.groundY - 22) {
      return cov;
    }
  }
  return null;
}

export function updateTurkey(state, input, audio, dt, spawnFeatherBurst, spawnCallout) {
  const t = state.turkey;
  const stageSpeed = state.currentStage.speedMultiplier * (state.modeSpeedMult || 1);

  t.dashCooldown = Math.max(0, t.dashCooldown - dt);
  t.invulnTimer = Math.max(0, t.invulnTimer - dt);
  t.hurtFlash = Math.max(0, t.hurtFlash - dt);
  t.coyoteTimer = t.grounded ? GAME_CONFIG.coyoteSeconds : Math.max(0, t.coyoteTimer - dt);

  if (input.wasJumpPressed()) {
    t.jumpBufferTimer = GAME_CONFIG.jumpBufferSeconds;
  } else {
    t.jumpBufferTimer = Math.max(0, t.jumpBufferTimer - dt);
  }

  // Cover hiding check
  const coverUnder = findOverlappingCover(t, state.course.covers);
  const wantsHide = input.isHideHeld() && t.dashTimer <= 0;

  if (wantsHide && coverUnder && t.grounded) {
    if (!t.hidden) {
      t.hidden = true;
      t.activeCoverId = coverUnder.id;
      t.hideDuration = 0;
      t.squashX = 1.24;
      t.squashY = 0.72;
      audio.playHideRustle();
      spawnCallout(t.x, t.y - 84, 'HIDDEN!', '#7ce089');
    }
    t.hideDuration += dt;
    t.vx *= Math.pow(0.01, dt);
    const center = coverUnder.x + coverUnder.width * 0.5;
    t.x += (center - t.x) * Math.min(1, dt * 10);
  } else {
    if (t.hidden) {
      t.hidden = false;
      t.activeCoverId = null;
      t.hideDuration = 0;
      t.squashX = 0.88;
      t.squashY = 1.14;
    }
  }

  // Feather Dash burst (Shift or Right-Click)
  if (input.wasDashPressed() && t.dashCooldown <= 0 && t.dashTimer <= 0) {
    t.hidden = false;
    t.activeCoverId = null;
    t.dashTimer = GAME_CONFIG.dashDuration;
    t.dashCooldown = GAME_CONFIG.dashCooldown;
    t.vx = GAME_CONFIG.dashSpeed * stageSpeed;
    t.vy = Math.min(t.vy, -60);
    t.squashX = 1.32;
    t.squashY = 0.74;
    audio.playFeatherDash();
    spawnFeatherBurst(t.x - 18, t.y - 34, 10);
    spawnCallout(t.x, t.y - 82, 'FEATHER DASH!', '#ffe074');
  }

  // Toss Corn Decoy (Q or F)
  if (input.wasDecoyPressed() && t.decoys > 0) {
    tossCornDecoy(state, audio, spawnCallout);
  }

  // Horizontal pace control
  if (t.dashTimer > 0) {
    t.dashTimer -= dt;
    t.vx = GAME_CONFIG.dashSpeed * stageSpeed;
    if (Math.random() < 0.65) {
      spawnFeatherBurst(t.x - 24, t.y - 32, 1);
    }
  } else if (!t.hidden) {
    const base = GAME_CONFIG.baseRunSpeed * stageSpeed;
    let targetVx = base;
    if (input.isMoveRight()) {
      targetVx = base + GAME_CONFIG.sprintBonusSpeed;
    } else if (input.isMoveLeft()) {
      targetVx = base * GAME_CONFIG.brakeSpeedFactor;
    }
    t.vx += (targetVx - t.vx) * Math.min(1, dt * 11);
  }

  // Jump + coyote time + jump buffer
  if (t.jumpBufferTimer > 0 && t.coyoteTimer > 0) {
    t.hidden = false;
    t.activeCoverId = null;
    t.vy = GAME_CONFIG.jumpVelocity;
    t.grounded = false;
    t.coyoteTimer = 0;
    t.jumpBufferTimer = 0;
    t.flutterTimer = GAME_CONFIG.flutterMaxSeconds;
    t.squashX = 0.78;
    t.squashY = 1.28;
    audio.playJumpFlutter();
    spawnFeatherBurst(t.x - 8, t.y - 12, 4);
  }

  // Wing-flutter glide while holding Jump/Left-Click in midair
  t.isFluttering = false;
  if (!t.grounded && t.vy > 0 && input.isJumpHeld() && t.flutterTimer > 0 && t.dashTimer <= 0) {
    t.isFluttering = true;
    t.flutterTimer = Math.max(0, t.flutterTimer - dt);
    t.vy += GAME_CONFIG.flutterGravity * dt;
    t.vy = Math.min(t.vy, GAME_CONFIG.flutterMaxFall);
    t.wingPhase += dt * 34;
  } else if (!t.grounded) {
    t.vy += GAME_CONFIG.gravity * dt;
    t.vy = Math.min(t.vy, GAME_CONFIG.maxFallSpeed);
    t.wingPhase += dt * 16;
  }

  // Integrate position + one-way elevated platform landing (butcher counters & barn lofts!)
  const prevY = t.y;
  t.x += t.vx * dt;
  t.y += t.vy * dt;

  let landed = false;
  if (t.vy >= 0 && !input.isHideHeld()) {
    for (const plat of state.course.platforms) {
      if (t.x >= plat.x - 16 && t.x <= plat.x + plat.width + 16) {
        if (prevY <= plat.y + 10 && t.y >= plat.y) {
          if (!t.grounded && t.vy > 200) {
            t.squashX = 1.2;
            t.squashY = 0.8;
          }
          t.y = plat.y;
          t.vy = 0;
          t.grounded = true;
          t.isFluttering = false;
          t.flutterTimer = GAME_CONFIG.flutterMaxSeconds;
          landed = true;
          break;
        }
      }
    }
  }

  // Ground landing
  if (!landed && t.y >= GAME_CONFIG.groundY) {
    if (!t.grounded && t.vy > 220) {
      t.squashX = 1.24;
      t.squashY = 0.78;
    }
    t.y = GAME_CONFIG.groundY;
    t.vy = 0;
    t.grounded = true;
    t.isFluttering = false;
    t.flutterTimer = GAME_CONFIG.flutterMaxSeconds;
  } else if (!landed && t.y < GAME_CONFIG.groundY) {
    t.grounded = false;
  }

  // Animation timers & squash recovery
  if (t.grounded && !t.hidden) {
    t.runCycle += dt * (t.vx / 26);
    t.wingPhase += dt * 10;
  }
  t.squashX += (1 - t.squashX) * Math.min(1, dt * 12);
  t.squashY += (1 - t.squashY) * Math.min(1, dt * 12);
}

export function tossCornDecoy(state, audio, spawnCallout) {
  const t = state.turkey;
  if (t.decoys <= 0) return false;
  t.decoys -= 1;
  state.decoys.push({
    x: t.x - 12,
    y: t.y - 42,
    vx: -230,
    vy: -310,
    grounded: false,
    life: 6.0,
    spin: 0,
  });
  audio.playDecoyToss();
  spawnCallout(t.x - 14, t.y - 78, 'CORN DECOY!', '#ffd447');
  return true;
}

export function damageTurkey(state, audio, reason, spawnFeatherBurst, spawnCallout) {
  const t = state.turkey;
  if (t.invulnTimer > 0 || t.dashTimer > 0) return false;
  t.lives -= 1;
  t.invulnTimer = GAME_CONFIG.invulnSeconds;
  t.hurtFlash = 0.45;
  t.hidden = false;
  t.activeCoverId = null;
  t.vy = -420;
  t.grounded = false;
  t.squashX = 1.35;
  t.squashY = 0.7;
  state.hitStopTimer = GAME_CONFIG.hitStopSeconds;
  state.shakeTimer = 0.28;
  state.shakeStrength = 10;
  state.combo = 0;

  audio.playDamageSquawk();
  spawnFeatherBurst(t.x, t.y - 36, 16);
  spawnCallout(t.x, t.y - 96, reason, '#ff6a4d');

  if (t.lives <= 0) {
    state.status = 'caught';
    state.endReason = reason;
    return true;
  }
  return false;
}
