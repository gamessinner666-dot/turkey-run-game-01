// Hazards (425°F ovens, pendulum & thrown carving knives), decoys, collectibles, particles, and fair collisions.

import { GAME_CONFIG, PALETTE } from './config.js';
import { triggerFarmerSlip } from './farmer.js';
import { distractHound } from './hound.js';
import { damageTurkey } from './turkey.js';

export function spawnFeatherBurst(state, x, y, count = 8) {
  const colors = ['#d95a22', '#f2a429', '#7d3b1b', '#c42e22', '#ffe0a3'];
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.85;
    const spd = 90 + Math.random() * 210;
    state.particles.push({
      kind: 'feather',
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 40,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 10,
      size: 7 + Math.random() * 6,
      color: colors[i % colors.length],
      life: 0.7 + Math.random() * 0.55,
      maxLife: 1.25,
    });
  }
}

export function spawnEmberParticle(state, x, y) {
  state.particles.push({
    kind: 'ember',
    x: x + (Math.random() - 0.5) * 58,
    y,
    vx: (Math.random() - 0.5) * 45,
    vy: -130 - Math.random() * 140,
    rot: 0,
    vrot: 0,
    size: 3 + Math.random() * 4,
    color: Math.random() > 0.4 ? PALETTE.ovenEmber : PALETTE.ovenCore,
    life: 0.45 + Math.random() * 0.4,
    maxLife: 0.85,
  });
}

export function spawnCallout(state, x, y, text, color = '#ffe57a') {
  state.callouts.push({
    x,
    y,
    vy: -56,
    text,
    color,
    life: 1.15,
    maxLife: 1.15,
    scale: 1.15,
  });
}

function awardCloseCall(state, audio, x, y) {
  state.combo += 1;
  state.stats.closeCalls += 1;
  const bonus = GAME_CONFIG.closeCallBonus * Math.min(4, state.combo);
  state.score += bonus;
  state.hitStopTimer = 0.032;
  audio.playCloseCallChime();
  spawnFeatherBurst(state, x, y, 6);
  state.particles.push({
    kind: 'sparkring',
    x,
    y,
    vx: 0,
    vy: 0,
    rot: 0,
    vrot: 4,
    size: 46,
    color: '#ffe878',
    life: 0.42,
    maxLife: 0.42,
  });
  spawnCallout(state, x, y - 56, `CLOSE SHAVE! x${state.combo} +${bonus}`, '#ffe46b');
}

export function updateHazardsAndCollisions(state, audio, dt) {
  const t = state.turkey;
  const f = state.farmer;
  const camLeft = state.cameraX - 240;
  const camRight = state.cameraX + GAME_CONFIG.width + 260;

  // Turkey forgiving hurtbox (smaller than feathers so narrow escapes feel thrilling & fair)
  const tx = t.x;
  const ty = t.y - 30;
  const tr = 20;

  // 1. Update blazing ovens / smokehouse stoves
  for (const oven of state.course.ovens) {
    if (oven.x + oven.width < camLeft || oven.x > camRight) continue;
    oven.phase = (oven.phase + dt) % oven.cycleDuration;
    const norm = oven.phase / oven.cycleDuration;

    const prevState = oven.state;
    if (norm < 0.32) {
      oven.state = 'idle';
      oven.flameIntensity = 0.14;
      oven.sideJetActive = false;
    } else if (norm < 0.54) {
      oven.state = 'warning';
      oven.flameIntensity = 0.45 + Math.sin(norm * 55) * 0.15;
      oven.sideJetActive = false;
    } else {
      oven.state = 'blazing';
      const peak = Math.sin(((norm - 0.54) / 0.46) * Math.PI);
      oven.flameIntensity = 0.68 + peak * 0.62;
      oven.sideJetActive = oven.kind === 'roaster' && peak > 0.35;
      if (prevState !== 'blazing' && Math.abs(oven.x - t.x) < 440) {
        audio.playOvenBurst();
      }
      if (Math.random() < 0.5) {
        spawnEmberParticle(state, oven.x + oven.width * 0.5, GAME_CONFIG.groundY - oven.height - 20);
      }
    }

    // Flame jet collision (top chimney + roaster front fire-jet) & close-shave detection
    const flameCenterX = oven.x + oven.width * 0.5;
    const flameHalfW = oven.width * 0.34;
    const flameTopY = GAME_CONFIG.groundY - oven.height - (oven.state === 'blazing' ? 148 * oven.flameIntensity : 20);

    if (oven.state === 'blazing' && !t.hidden) {
      const hitTopFlame =
        tx + tr > flameCenterX - flameHalfW &&
        tx - tr < flameCenterX + flameHalfW &&
        ty + tr > flameTopY &&
        ty - tr < GAME_CONFIG.groundY;
      const hitSideJet =
        oven.sideJetActive &&
        tx + tr > oven.x - 115 &&
        tx - tr < oven.x &&
        ty + tr > GAME_CONFIG.groundY - 72 &&
        ty - tr < GAME_CONFIG.groundY - 26;

      if (hitTopFlame || hitSideJet) {
        damageTurkey(state, audio, 'SINGED BY 425°F OVEN!', (x, y, n) => spawnFeatherBurst(state, x, y, n), (x, y, txt, c) => spawnCallout(state, x, y, txt, c));
      } else if (
        !oven.closeCallAwarded &&
        Math.abs(tx - flameCenterX) < flameHalfW + 32 &&
        ty < flameTopY &&
        flameTopY - (ty + tr) < GAME_CONFIG.closeCallPadding + 32
      ) {
        oven.closeCallAwarded = true;
        awardCloseCall(state, audio, tx, ty - 28);
      }
    }

    // Solid oven stove body collision if running directly into it on the ground
    const bodyHit =
      !t.hidden &&
      tx + tr > oven.x + 14 &&
      tx - tr < oven.x + oven.width - 14 &&
      ty + tr > GAME_CONFIG.groundY - oven.height + 16;
    if (bodyHit) {
      damageTurkey(state, audio, 'BUMPED THE OVEN!', (x, y, n) => spawnFeatherBurst(state, x, y, n), (x, y, txt, c) => spawnCallout(state, x, y, txt, c));
    }
  }

  // 2. Update swinging pendulum carving knives
  for (const pend of state.course.pendulums) {
    if (pend.pivotX < camLeft - 240 || pend.pivotX > camRight + 240) continue;
    pend.phase += dt * pend.speed;
    pend.angle = Math.sin(pend.phase) * pend.maxAngle;
    pend.bladeX = pend.pivotX + Math.sin(pend.angle) * pend.armLength;
    pend.bladeY = pend.pivotY + Math.cos(pend.angle) * pend.armLength;

    if (!t.hidden) {
      const dist = Math.hypot(tx - pend.bladeX, ty - pend.bladeY);
      if (dist < tr + 26) {
        damageTurkey(state, audio, 'CARVING KNIFE!', (x, y, n) => spawnFeatherBurst(state, x, y, n), (x, y, txt, c) => spawnCallout(state, x, y, txt, c));
      } else if (!pend.closeCallAwarded && dist < tr + 26 + GAME_CONFIG.closeCallPadding) {
        pend.closeCallAwarded = true;
        state.stats.knivesDodged += 1;
        awardCloseCall(state, audio, tx, ty - 24);
      }
    }
  }

  // 3. Update thrown spinning carving knives
  for (let i = state.thrownKnives.length - 1; i >= 0; i--) {
    const k = state.thrownKnives[i];
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.vy += 190 * dt;
    k.angle += k.spinSpeed * dt;
    k.life -= dt;

    if (!t.hidden) {
      const dist = Math.hypot(tx - k.x, ty - k.y);
      if (dist < tr + 20) {
        state.thrownKnives.splice(i, 1);
        damageTurkey(state, audio, 'THROWN KNIFE!', (x, y, n) => spawnFeatherBurst(state, x, y, n), (x, y, txt, c) => spawnCallout(state, x, y, txt, c));
        continue;
      } else if (!k.closeCallAwarded && dist < tr + 20 + GAME_CONFIG.closeCallPadding) {
        k.closeCallAwarded = true;
        state.stats.knivesDodged += 1;
        awardCloseCall(state, audio, tx, ty - 26);
      }
    }

    if (k.life <= 0 || k.y > GAME_CONFIG.groundY + 12) {
      if (!k.closeCallAwarded && k.x > t.x) {
        state.stats.knivesDodged += 1;
      }
      state.thrownKnives.splice(i, 1);
    }
  }

  // 4. Update hurdles (fences, pumpkin stacks, kitchen stools)
  for (const h of state.course.hurdles) {
    if (h.x + h.width < camLeft || h.x > camRight) continue;
    if (
      !t.hidden &&
      tx + tr > h.x + 10 &&
      tx - tr < h.x + h.width - 10 &&
      ty + tr > GAME_CONFIG.groundY - h.height + 10
    ) {
      if (t.vy >= 0 && t.y - t.vy * dt <= GAME_CONFIG.groundY - h.height + 24) {
        // Bounced cleanly off top of hurdle!
        t.vy = -520;
        t.grounded = false;
        audio.playJumpFlutter();
      } else {
        damageTurkey(state, audio, 'TRIPPED ON OBSTACLE!', (x, y, n) => spawnFeatherBurst(state, x, y, n), (x, y, txt, c) => spawnCallout(state, x, y, txt, c));
      }
    }
  }

  // 5. Update tossed corn decoys (distract & trip Farmer Jebediah!)
  for (let i = state.decoys.length - 1; i >= 0; i--) {
    const d = state.decoys[i];
    d.life -= dt;
    if (!d.grounded) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 1200 * dt;
      d.spin += dt * 11;
      if (d.y >= GAME_CONFIG.groundY - 12) {
        d.y = GAME_CONFIG.groundY - 12;
        d.grounded = true;
        d.vx = 0;
        d.vy = 0;
      }
    }
    if (Math.abs(f.x - d.x) < 48 && f.aiState !== 'slipped') {
      state.decoys.splice(i, 1);
      triggerFarmerSlip(state, audio, 'FOOLED HIM!', (x, y, txt, c) => spawnCallout(state, x, y, txt, c));
      continue;
    }
    if (state.hound && Math.abs(state.hound.x - d.x) < 52 && state.hound.aiState !== 'distracted') {
      state.decoys.splice(i, 1);
      distractHound(state, audio, 'HOUND DISTRACTED!', spawnCallout);
      continue;
    }
    if (d.life <= 0) state.decoys.splice(i, 1);
  }

  // 6. Slip traps (cranberry spill / melted butter pat) — trip Farmer Jebediah & Buster when they run through!
  for (const trap of state.course.slipTraps) {
    if (trap.triggered || trap.x + trap.width < camLeft || trap.x > camRight) continue;
    if (f.x > trap.x && f.x < trap.x + trap.width && f.aiState !== 'slipped') {
      trap.triggered = true;
      triggerFarmerSlip(
        state,
        audio,
        trap.kind === 'butter' ? 'BUTTER SLIP!' : 'CRANBERRY SLIP!',
        (x, y, txt, c) => spawnCallout(state, x, y, txt, c),
      );
      if (state.hound && Math.abs(state.hound.x - f.x) < 130) {
        state.hound.aiState = 'slipped';
        state.hound.slipTimer = 1.6;
        state.hound.vx = -50;
      }
    }
  }

  // 7. Collect golden corn cobs (score + refill corn decoys every 6 cobs!)
  for (const cob of state.course.cornCobs) {
    if (cob.collected || cob.x < camLeft || cob.x > camRight) continue;
    cob.bobPhase += dt * 4.5;
    const dist = Math.hypot(tx - cob.x, ty - cob.y);
    if (dist < 44) {
      cob.collected = true;
      const pts = cob.golden ? GAME_CONFIG.cornBonus * 2 : GAME_CONFIG.cornBonus;
      state.score += pts;
      state.stats.cornCollected += 1;
      audio.playCornPickup();
      if (state.stats.cornCollected % 6 === 0 && t.decoys < GAME_CONFIG.maxDecoys) {
        t.decoys += 1;
        spawnCallout(state, cob.x, cob.y - 24, '+1 DECOY CORN!', '#ffe875');
      } else if (cob.golden) {
        spawnCallout(state, cob.x, cob.y - 20, `+${pts}`, '#ffd64d');
      }
    }
  }

  // 8. Farmer grab check!
  if (f.aiState !== 'slipped' && t.invulnTimer <= 0 && t.dashTimer <= 0) {
    const farmerDist = Math.abs(t.x - f.x);
    const turkeyLow = t.y > GAME_CONFIG.groundY - 96;
    if (farmerDist < 48 && turkeyLow && (!t.hidden || f.aiState === 'corner')) {
      const dead = damageTurkey(
        state,
        audio,
        'NABBED BY FARMER!',
        (x, y, n) => spawnFeatherBurst(state, x, y, n),
        (x, y, txt, c) => spawnCallout(state, x, y, txt, c),
      );
      if (!dead) {
        // Knockback farmer slightly so Barnaby gets a fair recovery burst
        f.x -= 130;
        t.vx = GAME_CONFIG.baseRunSpeed * 1.25;
      }
    }
  }

  // 9. Particles & callouts
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'feather') {
      p.vy += 260 * dt;
      p.vx *= Math.pow(0.28, dt);
      p.rot += p.vrot * dt;
    }
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.callouts.length - 1; i >= 0; i--) {
    const c = state.callouts[i];
    c.life -= dt;
    c.y += c.vy * dt;
    c.vy *= Math.pow(0.25, dt);
    if (c.life <= 0) state.callouts.splice(i, 1);
  }
}
