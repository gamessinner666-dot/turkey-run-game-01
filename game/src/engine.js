// Master game state machine, run lifecycle, ambient autumn leaves, and deterministic showcase presets.

import { GAME_CONFIG, STAGE_DEFINITIONS } from './config.js';
import { createFarmer, updateFarmerAI } from './farmer.js';
import { spawnCallout, spawnFeatherBurst, updateHazardsAndCollisions } from './hazards.js';
import { buildCourse, createSeededRng, getStageForMeters } from './stages.js';
import { computeStarRating, loadSaveData, recordRunSummary } from './storage.js';
import { createTurkey, tossCornDecoy, updateTurkey } from './turkey.js';

function createAmbientLeaves(seed = 909) {
  const rng = createSeededRng(seed);
  const colors = ['#d94726', '#eb8328', '#f5bf38', '#a62c1c', '#d16522'];
  const leaves = [];
  for (let i = 0; i < 28; i++) {
    leaves.push({
      x: rng() * GAME_CONFIG.width,
      y: rng() * (GAME_CONFIG.groundY - 60),
      vx: -38 - rng() * 55,
      vy: 18 + rng() * 34,
      rot: rng() * Math.PI * 2,
      vrot: (rng() - 0.5) * 3.5,
      size: 6 + rng() * 7,
      color: colors[i % colors.length],
    });
  }
  return leaves;
}

export function createEngineState() {
  const save = loadSaveData();
  const course = buildCourse(2026, 'story');
  return {
    status: 'title', // 'title' | 'playing' | 'paused' | 'escaped' | 'caught'
    mode: 'story', // 'story' | 'endless'
    time: 0,
    runTime: 0,
    score: 0,
    combo: 0,
    distanceMeters: 0,
    cameraX: 0,
    hitStopTimer: 0,
    shakeTimer: 0,
    shakeStrength: 0,
    stageBannerTimer: 0,
    currentStage: STAGE_DEFINITIONS[0],
    lastStageId: 0,
    course,
    turkey: createTurkey(),
    farmer: createFarmer(),
    thrownKnives: [],
    decoys: [],
    particles: [],
    callouts: [],
    ambientLeaves: createAmbientLeaves(909),
    stats: {
      closeCalls: 0,
      knivesDodged: 0,
      cornCollected: 0,
      hiddenDodges: 0,
      farmerSlips: 0,
      stagesCleared: 0,
    },
    endReason: '',
    starsEarned: 0,
    newlyUnlocked: [],
    save,
    showcaseMode: null,
  };
}

export function startNewRun(state, audio, mode = state.mode, seed = 2026) {
  state.status = 'playing';
  state.mode = mode;
  state.runTime = 0;
  state.score = 0;
  state.combo = 0;
  state.distanceMeters = 0;
  state.hitStopTimer = 0;
  state.shakeTimer = 0;
  state.stageBannerTimer = 2.6;
  state.currentStage = STAGE_DEFINITIONS[0];
  state.lastStageId = 0;
  state.course = buildCourse(seed, mode);
  state.turkey = createTurkey();
  state.farmer = createFarmer();
  state.cameraX = 0;
  state.thrownKnives = [];
  state.decoys = [];
  state.particles = [];
  state.callouts = [];
  state.endReason = '';
  state.starsEarned = 0;
  state.newlyUnlocked = [];
  state.stats = {
    closeCalls: 0,
    knivesDodged: 0,
    cornCollected: 0,
    hiddenDodges: 0,
    farmerSlips: 0,
    stagesCleared: 0,
  };
  audio.unlock();
  audio.playGobbleCall();
}

function finalizeRun(state, audio, escaped) {
  state.status = escaped ? 'escaped' : 'caught';
  state.stats.stagesCleared = escaped ? 3 : state.currentStage.id;
  if (escaped) {
    state.score += 750 + state.turkey.lives * 250;
    audio.playVictoryFanfare();
  } else {
    audio.playCaughtTrombone();
  }
  const summary = {
    score: Math.floor(state.score),
    distanceMeters: Math.floor(state.distanceMeters),
    escaped,
    livesLeft: state.turkey.lives,
    closeCalls: state.stats.closeCalls,
    hiddenDodges: state.stats.hiddenDodges,
    farmerSlips: state.stats.farmerSlips,
    cornCollected: state.stats.cornCollected,
  };
  state.starsEarned = computeStarRating(summary);
  const res = recordRunSummary(state.save, summary);
  state.save = res.save;
  state.newlyUnlocked = res.newlyUnlocked;
}

export function stepEngine(state, input, audio, rawDt) {
  const dt = Math.min(0.04, Math.max(0.001, rawDt));
  state.time += dt;

  // Ambient falling autumn leaves always drift
  for (const leaf of state.ambientLeaves) {
    leaf.x += leaf.vx * dt;
    leaf.y += leaf.vy * dt + Math.sin(state.time * 2.2 + leaf.rot) * 14 * dt;
    leaf.rot += leaf.vrot * dt;
    if (leaf.x < -30) leaf.x = GAME_CONFIG.width + 25;
    if (leaf.y > GAME_CONFIG.groundY + 10) {
      leaf.y = -20;
      leaf.x = Math.random() * GAME_CONFIG.width;
    }
  }

  // Global mute toggle
  if (input.wasMutePressed()) {
    audio.toggleMute();
  }

  const clickedId = input.findClickedHitbox();
  if (clickedId === 'hud_mute') {
    audio.toggleMute();
    return;
  }

  if (state.status === 'title') {
    if (clickedId === 'btn_story' || input.wasStartPressed()) {
      startNewRun(state, audio, 'story', 2026);
    } else if (clickedId === 'btn_endless') {
      startNewRun(state, audio, 'endless', 2026);
    }
    return;
  }

  if (state.status === 'escaped' || state.status === 'caught') {
    if (clickedId === 'btn_restart' || input.wasStartPressed() || input.wasRestartPressed()) {
      startNewRun(state, audio, state.mode, 2026 + state.save.runs);
    } else if (clickedId === 'btn_title') {
      state.status = 'title';
      state.cameraX = 0;
    }
    return;
  }

  if (state.status === 'paused') {
    if (clickedId === 'btn_resume' || input.wasPausePressed() || input.wasStartPressed()) {
      state.status = 'playing';
    } else if (clickedId === 'btn_restart' || input.wasRestartPressed()) {
      startNewRun(state, audio, state.mode, 2026);
    } else if (clickedId === 'btn_title') {
      state.status = 'title';
    }
    return;
  }

  // Active gameplay UI clicks & pause/restart hotkeys
  if (clickedId === 'hud_pause' || input.wasPausePressed()) {
    state.status = 'paused';
    return;
  }
  if (input.wasRestartPressed()) {
    startNewRun(state, audio, state.mode, 2026);
    return;
  }
  if (clickedId === 'hud_decoy') {
    tossCornDecoy(state, audio, (x, y, txt, c) => spawnCallout(state, x, y, txt, c));
  }

  // Hit-stop micro-freeze for juicy close calls and hits
  if (state.hitStopTimer > 0) {
    state.hitStopTimer = Math.max(0, state.hitStopTimer - dt);
    return;
  }

  state.runTime += dt;
  state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  state.stageBannerTimer = Math.max(0, state.stageBannerTimer - dt);

  updateTurkey(
    state,
    input,
    audio,
    dt,
    (x, y, n) => spawnFeatherBurst(state, x, y, n),
    (x, y, txt, c) => spawnCallout(state, x, y, txt, c),
  );
  updateFarmerAI(state, audio, dt, (x, y, txt, c) => spawnCallout(state, x, y, txt, c));
  updateHazardsAndCollisions(state, audio, dt);

  if (state.status === 'caught') {
    finalizeRun(state, audio, false);
    return;
  }

  // Distance & score accumulation
  const prevDist = state.distanceMeters;
  state.distanceMeters = Math.max(state.distanceMeters, (state.turkey.x - 240) / GAME_CONFIG.pixelsPerMeter);
  if (state.distanceMeters > prevDist) {
    state.score += (state.distanceMeters - prevDist) * 3.5;
  }

  // Stage transitions
  const stageIdx = state.mode === 'endless' ? Math.floor(state.distanceMeters / 300) % 3 : getStageForMeters(state.distanceMeters).id;
  if (stageIdx !== state.lastStageId) {
    state.lastStageId = stageIdx;
    state.currentStage = STAGE_DEFINITIONS[stageIdx];
    state.stageBannerTimer = 2.8;
    state.score += 300;
    audio.playStageFanfare();
    spawnCallout(state.turkey.x, state.turkey.y - 118, `${state.currentStage.shortName}! +300`, '#ffe074');
  }

  // Smooth camera lead so Barnaby sits around 42% of the screen width, framing Farmer behind and hazards ahead
  const desiredCamX = Math.max(0, state.turkey.x - 495);
  state.cameraX += (desiredCamX - state.cameraX) * Math.min(1, dt * 9);

  // Story victory gate
  if (state.mode === 'story' && state.turkey.x >= state.course.goalX) {
    state.distanceMeters = GAME_CONFIG.storyGoalMeters;
    finalizeRun(state, audio, true);
  }
}

// Deterministic real-engine pose staging for reproducible visual verification (?shot=cover|title|stealth|escaped|caught)
export function applyShowcasePreset(state, shotName) {
  state.showcaseMode = shotName;
  state.time = 4.2;

  if (shotName === 'title') {
    state.status = 'title';
    state.save.bestScore = 4860;
    state.save.escapes = 2;
    return;
  }

  if (shotName === 'cover') {
    // Stage 3 Blazing 425°F Kitchen climax: Barnaby leaping over a roaring 425°F oven,
    // Farmer Jebediah in chef toque lunging with '! SPOTTED', swinging + thrown carving knife, CLOSE CALL! +150
    state.status = 'playing';
    state.currentStage = STAGE_DEFINITIONS[2];
    state.lastStageId = 2;
    state.distanceMeters = 742;
    state.score = 3840;
    state.combo = 3;
    state.save.bestScore = 4860;
    state.stageBannerTimer = 0;

    const baseX = 742 * GAME_CONFIG.pixelsPerMeter + 240;
    state.cameraX = baseX - 560;

    state.turkey.x = baseX + 12;
    state.turkey.y = GAME_CONFIG.groundY - 284;
    state.turkey.vx = 410;
    state.turkey.vy = -85;
    state.turkey.grounded = false;
    state.turkey.isFluttering = true;
    state.turkey.wingPhase = 2.4;
    state.turkey.lives = 3;
    state.turkey.decoys = 2;
    state.turkey.dashCooldown = 0;

    state.farmer.x = baseX - 285;
    state.farmer.aiState = 'chase';
    state.farmer.runCycle = 2.1;
    state.farmer.speechText = '425°F is waitin’ for ya!';
    state.farmer.speechTimer = 2.0;

    // Position real course oven, pendulum carving knife, tablecloth cover, and thrown knife with zero text overlap!
    state.course.ovens = [
      {
        id: 'oven_cover',
        x: baseX - 36,
        width: 122,
        height: 124,
        kind: 'roaster',
        stageIdx: 2,
        cycleDuration: 2.25,
        phase: 1.68,
        flameIntensity: 1.06,
        state: 'blazing',
        closeCallAwarded: true,
        tempLabel: '425°F',
      },
    ];
    state.course.pendulums = [
      {
        id: 'pend_cover',
        pivotX: baseX + 355,
        pivotY: 138,
        armLength: 356,
        maxAngle: 0.78,
        speed: 2.6,
        phase: 0.85,
        angle: -0.56,
        bladeX: baseX + 355 + Math.sin(-0.56) * 356,
        bladeY: 138 + Math.cos(-0.56) * 356,
        closeCallAwarded: false,
        stageIdx: 2,
      },
    ];
    state.course.covers = [
      {
        id: 'cov_cover',
        x: baseX + 435,
        width: 132,
        height: 88,
        kind: 'table',
        stageIdx: 2,
        usedForDodge: false,
      },
    ];
    state.course.hurdles = [];
    state.course.slipTraps = [
      {
        id: 'slip_cover',
        x: baseX - 148,
        width: 82,
        kind: 'butter',
        triggered: false,
      },
    ];
    state.course.cornCobs = [
      { id: 'c1', x: baseX + 115, y: GAME_CONFIG.groundY - 318, collected: false, bobPhase: 0.4, golden: true },
      { id: 'c2', x: baseX + 178, y: GAME_CONFIG.groundY - 282, collected: false, bobPhase: 1.3, golden: false },
      { id: 'c3', x: baseX + 485, y: GAME_CONFIG.groundY - 122, collected: false, bobPhase: 2.1, golden: true },
    ];
    state.thrownKnives = [
      {
        x: baseX - 118,
        y: GAME_CONFIG.groundY - 134,
        vx: 580,
        vy: -36,
        angle: 0.22,
        spinSpeed: 13,
        life: 1.8,
        closeCallAwarded: true,
      },
    ];
    state.callouts = [
      { x: baseX + 26, y: GAME_CONFIG.groundY - 384, vy: 0, text: 'CLOSE CALL! +150', color: '#ffe66d', life: 1.0, maxLife: 1.15, scale: 1.2 },
    ];
    spawnFeatherBurst(state, baseX - 28, GAME_CONFIG.groundY - 274, 12);
    return;
  }

  if (shotName === 'stealth') {
    // Stage 1 Golden Autumn Farmyard stealth-chase: Barnaby crouched HIDDEN behind hay bale,
    // Farmer Jebediah sweeping golden vision cone with '? SEARCHING COVER', outdoor smokehouse & corn trail
    state.status = 'playing';
    state.currentStage = STAGE_DEFINITIONS[0];
    state.lastStageId = 0;
    state.distanceMeters = 186;
    state.score = 1240;
    state.combo = 1;
    state.save.bestScore = 4860;
    state.stageBannerTimer = 0;

    const baseX = 186 * GAME_CONFIG.pixelsPerMeter + 240;
    state.cameraX = baseX - 560;

    state.turkey.x = baseX + 66;
    state.turkey.y = GAME_CONFIG.groundY;
    state.turkey.vx = 0;
    state.turkey.hidden = true;
    state.turkey.activeCoverId = 'cov_hay';
    state.turkey.hideDuration = 0.9;
    state.turkey.lives = 3;
    state.turkey.decoys = 3;

    state.farmer.x = baseX - 205;
    state.farmer.aiState = 'search';
    state.farmer.suspicion = 0.42;
    state.farmer.searchSweepPhase = 0.45;
    state.farmer.speechText = 'Where’d that bird go?!';
    state.farmer.speechTimer = 2.0;

    state.course.covers = [
      {
        id: 'cov_hay',
        x: baseX + 10,
        width: 118,
        height: 86,
        kind: 'hay',
        stageIdx: 0,
        usedForDodge: true,
      },
    ];
    state.course.ovens = [
      {
        id: 'oven_farm',
        x: baseX + 340,
        width: 102,
        height: 102,
        kind: 'smokehouse',
        stageIdx: 0,
        cycleDuration: 3.1,
        phase: 2.1,
        flameIntensity: 0.92,
        state: 'blazing',
        closeCallAwarded: false,
        tempLabel: '325°F',
      },
    ];
    state.course.pendulums = [];
    state.course.hurdles = [
      { id: 'h1', x: baseX + 195, width: 76, height: 60, kind: 'pumpkin', stageIdx: 0 },
    ];
    state.course.slipTraps = [
      { id: 's1', x: baseX - 75, width: 82, kind: 'cranberry', triggered: false },
    ];
    state.course.cornCobs = [
      { id: 'fc1', x: baseX + 225, y: GAME_CONFIG.groundY - 140, collected: false, bobPhase: 0.3, golden: true },
      { id: 'fc2', x: baseX + 280, y: GAME_CONFIG.groundY - 196, collected: false, bobPhase: 1.1, golden: false },
      { id: 'fc3', x: baseX + 388, y: GAME_CONFIG.groundY - 282, collected: false, bobPhase: 1.9, golden: true },
    ];
    state.decoys = [
      { x: baseX - 96, y: GAME_CONFIG.groundY - 14, vx: 0, vy: 0, grounded: true, life: 4, spin: 0.4 },
    ];
    state.callouts = [
      { x: baseX + 68, y: GAME_CONFIG.groundY - 156, vy: 0, text: 'HIDDEN! +100', color: '#8ef09b', life: 1.0, maxLife: 1.15, scale: 1.15 },
    ];
    return;
  }

  if (shotName === 'escaped' || shotName === 'caught') {
    state.status = shotName;
    state.currentStage = STAGE_DEFINITIONS[2];
    state.distanceMeters = shotName === 'escaped' ? 900 : 684;
    state.score = shotName === 'escaped' ? 5420 : 3190;
    state.runTime = shotName === 'escaped' ? 94.3 : 71.8;
    state.save.bestScore = 5420;
    state.turkey.lives = shotName === 'escaped' ? 3 : 0;
    state.starsEarned = shotName === 'escaped' ? 3 : 2;
    state.stats = {
      closeCalls: shotName === 'escaped' ? 7 : 4,
      knivesDodged: shotName === 'escaped' ? 14 : 9,
      cornCollected: shotName === 'escaped' ? 32 : 21,
      hiddenDodges: shotName === 'escaped' ? 3 : 2,
      farmerSlips: shotName === 'escaped' ? 2 : 1,
      stagesCleared: shotName === 'escaped' ? 3 : 2,
    };
    state.endReason = shotName === 'escaped' ? 'Reached Harvest Woods Sanctuary!' : 'Nabbed beside the 425°F oven!';
    state.newlyUnlocked = shotName === 'escaped' ? ['first_escape', 'iron_plume'] : [];
  }
}
