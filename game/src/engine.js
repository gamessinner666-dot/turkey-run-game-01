// Master game state machine, run lifecycle, ambient autumn leaves, and deterministic showcase presets.

import { GAME_CONFIG, GAME_MODES, STAGE_DEFINITIONS, TURKEY_HATS } from './config.js';
import { createFarmer, updateFarmerAI } from './farmer.js';
import { spawnCallout, spawnFeatherBurst, updateHazardsAndCollisions } from './hazards.js';
import { createBarnHound, updateBarnHoundAI } from './hound.js';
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
    mode: 'story', // 'story' | 'roast_rush' | 'endless'
    modeSpeedMult: 1.0,
    modeScoreMult: 1.0,
    hatIndex: 0,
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
    hound: createBarnHound(),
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
  const modeDef = GAME_MODES.find((m) => m.id === mode) || GAME_MODES[0];
  state.status = 'playing';
  state.mode = modeDef.id;
  state.modeSpeedMult = modeDef.speedMult;
  state.modeScoreMult = modeDef.scoreMult;
  state.runTime = 0;
  state.score = 0;
  state.combo = 0;
  state.distanceMeters = 0;
  state.hitStopTimer = 0;
  state.shakeTimer = 0;
  state.stageBannerTimer = 2.6;
  state.currentStage = STAGE_DEFINITIONS[0];
  state.lastStageId = 0;
  state.course = buildCourse(seed, mode === 'endless' ? 'endless' : 'story');
  state.turkey = createTurkey();
  state.farmer = createFarmer();
  state.hound = createBarnHound();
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
    } else if (clickedId === 'btn_rush') {
      startNewRun(state, audio, 'roast_rush', 2026);
    } else if (clickedId === 'btn_endless') {
      startNewRun(state, audio, 'endless', 2026);
    } else if (clickedId === 'btn_hat') {
      state.hatIndex = (state.hatIndex + 1) % TURKEY_HATS.length;
      audio.playGobbleCall();
    }
    return;
  }

  if (state.status === 'escaped' || state.status === 'caught') {
    if (clickedId === 'btn_restart' || input.wasStartPressed() || input.wasRestartPressed()) {
      startNewRun(state, audio, state.mode, 2026 + state.save.runs);
    } else if (clickedId === 'btn_rush') {
      startNewRun(state, audio, 'roast_rush', 2026 + state.save.runs);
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
  updateBarnHoundAI(state, audio, dt, spawnCallout);
  updateHazardsAndCollisions(state, audio, dt);

  if (state.status === 'caught') {
    finalizeRun(state, audio, false);
    return;
  }

  // Distance & score accumulation (scaled by mode multiplier)
  const prevDist = state.distanceMeters;
  state.distanceMeters = Math.max(state.distanceMeters, (state.turkey.x - 240) / GAME_CONFIG.pixelsPerMeter);
  if (state.distanceMeters > prevDist) {
    state.score += (state.distanceMeters - prevDist) * 3.5 * state.modeScoreMult;
  }

  // Stage transitions (4 escalating stages)
  const stageIdx = state.mode === 'endless' ? Math.floor(state.distanceMeters / 300) % 4 : getStageForMeters(state.distanceMeters).id;
  if (stageIdx !== state.lastStageId) {
    state.lastStageId = stageIdx;
    state.currentStage = STAGE_DEFINITIONS[stageIdx];
    state.stageBannerTimer = 2.8;
    state.score += 300;
    audio.playStageFanfare();
    spawnCallout(state, state.turkey.x, state.turkey.y - 118, `${state.currentStage.shortName}! +300`, '#ffe074');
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
    state.currentStage = STAGE_DEFINITIONS[0];
    state.save.bestScore = 5840;
    state.save.escapes = 3;
    return;
  }

  if (shotName === 'cover') {
    // Stage 4/4 Blazing 425°F Kitchen climax (crystal-clear uncluttered hero framing!):
    // Chef Farmer + Buster the Barn Hound lunging on left, Barnaby soaring cleanly over butcher counter & blazing 425°F oven,
    // thrown carving knife whizzing cleanly BEHIND/ABOVE his tail feathers (zero face overlap!), giant pendulum knife, AND sunlit ESCAPE DOOR →!
    state.status = 'playing';
    state.currentStage = STAGE_DEFINITIONS[3];
    state.lastStageId = 3;
    state.distanceMeters = 1172;
    state.score = 5240;
    state.combo = 3;
    state.save.bestScore = 6480;
    state.stageBannerTimer = 0;

    const baseX = 1172 * GAME_CONFIG.pixelsPerMeter + 240;
    state.cameraX = baseX - 510;
    state.course.goalX = baseX + 668;

    state.turkey.x = baseX + 4;
    state.turkey.y = GAME_CONFIG.groundY - 232;
    state.turkey.vx = 435;
    state.turkey.vy = -70;
    state.turkey.grounded = false;
    state.turkey.isFluttering = true;
    state.turkey.wingPhase = 2.4;
    state.turkey.lives = 3;
    state.turkey.decoys = 2;
    state.turkey.dashCooldown = 0;

    state.farmer.x = baseX - 324;
    state.farmer.aiState = 'chase';
    state.farmer.runCycle = 2.1;
    state.farmer.speechText = 'INTO THE 425°F OVEN!';
    state.farmer.speechTimer = 2.0;

    state.hound.x = baseX - 208;
    state.hound.aiState = 'chase';
    state.hound.runCycle = 1.4;
    state.hound.calloutText = 'ARF!';
    state.hound.barkTimer = 1.0;

    state.course.platforms = [
      {
        id: 'plat_cover',
        x: baseX - 96,
        y: GAME_CONFIG.groundY - 122,
        width: 174,
        kind: 'counter',
        stageIdx: 3,
      },
    ];
    state.course.ovens = [
      {
        id: 'oven_left',
        x: baseX - 492,
        width: 112,
        height: 122,
        kind: 'roaster',
        stageIdx: 3,
        cycleDuration: 2.15,
        phase: 1.52,
        flameIntensity: 1.15,
        sideJetActive: false,
        state: 'blazing',
        closeCallAwarded: true,
        tempLabel: '425°F',
      },
      {
        id: 'oven_main',
        x: baseX + 162,
        width: 124,
        height: 128,
        kind: 'roaster',
        stageIdx: 3,
        cycleDuration: 2.15,
        phase: 1.62,
        flameIntensity: 1.24,
        sideJetActive: true,
        state: 'blazing',
        closeCallAwarded: false,
        tempLabel: '425°F',
      },
    ];
    state.course.pendulums = [
      {
        id: 'pend_cover',
        pivotX: baseX + 432,
        pivotY: 130,
        armLength: 348,
        maxAngle: 0.78,
        speed: 2.6,
        phase: 0.9,
        angle: -0.52,
        bladeX: baseX + 432 + Math.sin(-0.52) * 348,
        bladeY: 130 + Math.cos(-0.52) * 348,
        closeCallAwarded: false,
        stageIdx: 3,
      },
    ];
    state.course.covers = [
      {
        id: 'cov_cover',
        x: baseX + 412,
        width: 124,
        height: 84,
        kind: 'table',
        stageIdx: 3,
        usedForDodge: false,
      },
    ];
    state.course.hurdles = [];
    state.course.slipTraps = [
      {
        id: 'slip_cover',
        x: baseX - 146,
        width: 78,
        kind: 'butter',
        triggered: false,
      },
    ];
    state.course.cornCobs = [
      { id: 'c1', x: baseX + 126, y: GAME_CONFIG.groundY - 296, collected: false, bobPhase: 0.4, golden: true },
      { id: 'c2', x: baseX + 218, y: GAME_CONFIG.groundY - 336, collected: false, bobPhase: 1.3, golden: true },
      { id: 'c3', x: baseX + 528, y: GAME_CONFIG.groundY - 140, collected: false, bobPhase: 2.1, golden: true },
    ];
    // Cleanly positioned whizzing knife sailing right behind/above Barnaby with ZERO overlap on Barnaby's face!
    state.thrownKnives = [
      {
        x: baseX - 108,
        y: GAME_CONFIG.groundY - 306,
        vx: 620,
        vy: -12,
        angle: 0.08,
        spinSpeed: 13,
        life: 1.8,
        closeCallAwarded: true,
      },
    ];
    state.particles = [];
    state.callouts = [
      {
        x: baseX + 4,
        y: GAME_CONFIG.groundY - 386,
        vy: 0,
        text: 'CLOSE SHAVE! x3  +450',
        color: '#ffe875',
        life: 1.0,
        maxLife: 1.15,
        scale: 1.16,
        banner: true,
      },
    ];
    spawnFeatherBurst(state, baseX - 58, GAME_CONFIG.groundY - 252, 12);
    return;
  }

  if (shotName === 'stealth') {
    // Stage 2/4 Lantern-Lit Red Barn stealth-corner showdown:
    // Barnaby peeking over hay bale ('HIDDEN! +100'), Farmer Jebediah sweeping golden lantern cone ('? SEARCHING'),
    // AND Buster the Barn Hound sniffing toward the decoy corn ('SNIFF SNIFF...')!
    state.status = 'playing';
    state.currentStage = STAGE_DEFINITIONS[1];
    state.lastStageId = 1;
    state.distanceMeters = 418;
    state.score = 1920;
    state.combo = 1;
    state.save.bestScore = 6480;
    state.stageBannerTimer = 0;

    const baseX = 418 * GAME_CONFIG.pixelsPerMeter + 240;
    state.cameraX = baseX - 550;

    state.turkey.x = baseX + 64;
    state.turkey.y = GAME_CONFIG.groundY;
    state.turkey.vx = 0;
    state.turkey.hidden = true;
    state.turkey.activeCoverId = 'cov_hay';
    state.turkey.hideDuration = 0.9;
    state.turkey.lives = 3;
    state.turkey.decoys = 3;

    state.farmer.x = baseX - 248;
    state.farmer.aiState = 'search';
    state.farmer.suspicion = 0.44;
    state.farmer.searchSweepPhase = 0.36;
    state.farmer.speechText = 'Sniff him out, Buster!';
    state.farmer.speechTimer = 2.0;

    state.hound.x = baseX - 116;
    state.hound.aiState = 'sniff';
    state.hound.runCycle = 0.6;
    state.hound.calloutText = 'SNIFF SNIFF...';
    state.hound.barkTimer = 2.0;

    state.course.covers = [
      {
        id: 'cov_hay',
        x: baseX + 10,
        width: 118,
        height: 86,
        kind: 'hay',
        stageIdx: 1,
        usedForDodge: true,
      },
    ];
    state.course.platforms = [
      {
        id: 'plat_barn',
        x: baseX + 184,
        y: GAME_CONFIG.groundY - 126,
        width: 162,
        kind: 'loft',
        stageIdx: 1,
      },
    ];
    state.course.ovens = [
      {
        id: 'oven_barn',
        x: baseX + 410,
        width: 106,
        height: 106,
        kind: 'stove',
        stageIdx: 1,
        cycleDuration: 2.75,
        phase: 2.0,
        flameIntensity: 1.0,
        sideJetActive: false,
        state: 'blazing',
        closeCallAwarded: false,
        tempLabel: '375°F',
      },
    ];
    state.course.pendulums = [
      {
        id: 'pend_barn',
        pivotX: baseX + 260,
        pivotY: 136,
        armLength: 292,
        maxAngle: 0.68,
        speed: 2.1,
        phase: 0.7,
        angle: 0.48,
        bladeX: baseX + 260 + Math.sin(0.48) * 292,
        bladeY: 136 + Math.cos(0.48) * 292,
        closeCallAwarded: false,
        stageIdx: 1,
      },
    ];
    state.course.hurdles = [];
    state.course.slipTraps = [
      { id: 's1', x: baseX - 52, width: 78, kind: 'cranberry', triggered: false },
    ];
    state.course.cornCobs = [
      { id: 'fc1', x: baseX + 225, y: GAME_CONFIG.groundY - 172, collected: false, bobPhase: 0.3, golden: true },
      { id: 'fc2', x: baseX + 286, y: GAME_CONFIG.groundY - 172, collected: false, bobPhase: 1.1, golden: false },
      { id: 'fc3', x: baseX + 462, y: GAME_CONFIG.groundY - 322, collected: false, bobPhase: 1.9, golden: true },
    ];
    state.decoys = [
      { x: baseX - 64, y: GAME_CONFIG.groundY - 14, vx: 0, vy: 0, grounded: true, life: 4, spin: 0.4 },
    ];
    state.callouts = [
      { x: baseX + 68, y: GAME_CONFIG.groundY - 156, vy: 0, text: 'HIDDEN! +100', color: '#8ef09b', life: 1.0, maxLife: 1.15, scale: 1.15 },
    ];
    return;
  }

  if (shotName === 'escaped' || shotName === 'caught') {
    state.status = shotName;
    state.hatIndex = 3; // Golden Pardon Crown on victory!
    state.currentStage = STAGE_DEFINITIONS[3];
    state.distanceMeters = shotName === 'escaped' ? 1200 : 984;
    state.score = shotName === 'escaped' ? 6480 : 3490;
    state.runTime = shotName === 'escaped' ? 104.2 : 81.2;
    state.save.bestScore = 6480;
    state.turkey.lives = shotName === 'escaped' ? 3 : 0;
    state.starsEarned = shotName === 'escaped' ? 3 : 2;
    state.stats = {
      closeCalls: shotName === 'escaped' ? 9 : 5,
      knivesDodged: shotName === 'escaped' ? 18 : 11,
      cornCollected: shotName === 'escaped' ? 38 : 24,
      hiddenDodges: shotName === 'escaped' ? 4 : 2,
      farmerSlips: shotName === 'escaped' ? 4 : 1,
      stagesCleared: shotName === 'escaped' ? 4 : 3,
    };
    state.endReason = shotName === 'escaped' ? 'Escaped through the 425°F Kitchen Door!' : 'Nabbed beside the 425°F roasting oven!';
    state.newlyUnlocked = shotName === 'escaped' ? ['first_escape', 'close_shave', 'iron_plume'] : [];
  }
}
