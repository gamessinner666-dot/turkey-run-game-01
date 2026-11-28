// Deterministic seeded 4-stage course builder with elevated platforms, cover, dual-jet 425°F ovens, and carving knives.

import { GAME_CONFIG, STAGE_DEFINITIONS } from './config.js';

export function createSeededRng(seed = 2026) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function getStageIndexForMeters(meters) {
  if (meters < 300) return 0;
  if (meters < 600) return 1;
  if (meters < 900) return 2;
  return 3;
}

export function getStageForMeters(meters) {
  return STAGE_DEFINITIONS[getStageIndexForMeters(meters)];
}

export function buildCourse(seed = 2026, mode = 'story') {
  const rng = createSeededRng(seed);
  const ppm = GAME_CONFIG.pixelsPerMeter;
  const totalMeters = mode === 'endless' ? 2800 : GAME_CONFIG.storyGoalMeters;
  const goalX = totalMeters * ppm;

  const ovens = [];
  const pendulums = [];
  const covers = [];
  const platforms = [];
  const hurdles = [];
  const slipTraps = [];
  const cornCobs = [];

  let cursorX = 520;
  let patternIndex = 0;

  while (cursorX < goalX - 480) {
    const meters = cursorX / ppm;
    const stageIdx = mode === 'endless' ? Math.floor(meters / 300) % 4 : getStageIndexForMeters(meters);
    const stageDef = STAGE_DEFINITIONS[stageIdx];
    const roll = (patternIndex + Math.floor(rng() * 3)) % 6;
    patternIndex++;

    if (roll === 0) {
      // Hiding cover + elevated platform bypass option + slip trap
      const coverKind = stageIdx === 0 ? 'hay' : stageIdx <= 2 ? 'barrel' : 'table';
      covers.push({
        id: `cov_${covers.length}`,
        x: cursorX,
        width: coverKind === 'table' ? 128 : 108,
        height: coverKind === 'table' ? 86 : 82,
        kind: coverKind,
        stageIdx,
        usedForDodge: false,
      });
      if (stageIdx >= 1) {
        platforms.push({
          id: `plat_${platforms.length}`,
          x: cursorX + 150,
          y: GAME_CONFIG.groundY - 122,
          width: 158,
          kind: stageIdx === 3 ? 'counter' : 'loft',
          stageIdx,
        });
      }
      for (let i = 0; i < 3; i++) {
        cornCobs.push({
          id: `corn_${cornCobs.length}`,
          x: cursorX + 18 + i * 44,
          y: GAME_CONFIG.groundY - 120 - (i === 1 ? 26 : 0),
          collected: false,
          bobPhase: rng() * Math.PI * 2,
          golden: i === 1 && rng() > 0.5,
        });
      }
      if (rng() > 0.35) {
        slipTraps.push({
          id: `slip_${slipTraps.length}`,
          x: cursorX + 185,
          width: 80,
          kind: stageIdx >= 2 ? 'butter' : 'cranberry',
          triggered: false,
        });
      }
      cursorX += 350 + rng() * 90;
    } else if (roll === 1 || roll === 4) {
      // Blazing oven / smokehouse / dual-jet 425°F roaster + high corn arc
      const ovenKind = stageIdx === 0 ? 'smokehouse' : stageIdx <= 2 ? 'stove' : 'roaster';
      const ovenW = ovenKind === 'roaster' ? 124 : 100;
      const ovenH = ovenKind === 'roaster' ? 128 : 102;
      ovens.push({
        id: `oven_${ovens.length}`,
        x: cursorX,
        width: ovenW,
        height: ovenH,
        kind: ovenKind,
        stageIdx,
        cycleDuration: stageDef.ovenCycle,
        phase: rng() * stageDef.ovenCycle,
        flameIntensity: 0,
        sideJetActive: false,
        state: 'idle',
        closeCallAwarded: false,
        tempLabel: stageIdx === 3 ? '425°F' : stageIdx === 2 ? '400°F' : stageIdx === 1 ? '375°F' : '325°F',
      });
      for (let i = 0; i < 4; i++) {
        const arc = Math.sin((i / 3) * Math.PI);
        cornCobs.push({
          id: `corn_${cornCobs.length}`,
          x: cursorX - 28 + i * 58,
          y: GAME_CONFIG.groundY - 148 - arc * 130,
          collected: false,
          bobPhase: rng() * Math.PI * 2,
          golden: i === 1 || i === 2,
        });
      }
      cursorX += (stageIdx === 3 ? 330 : 370) + rng() * 100;
    } else if (roll === 2) {
      // Swinging pendulum carving knife + elevated butcher-block counter / loft
      if (stageIdx >= 1 || meters > 110) {
        pendulums.push({
          id: `pend_${pendulums.length}`,
          pivotX: cursorX + 70,
          pivotY: stageIdx === 3 ? 136 : 162,
          armLength: stageIdx === 3 ? 344 : 310,
          maxAngle: stageIdx === 3 ? 0.78 : 0.68,
          speed: stageIdx === 3 ? 2.65 : 2.15,
          phase: rng() * Math.PI * 2,
          angle: 0,
          bladeX: cursorX + 70,
          bladeY: 480,
          closeCallAwarded: false,
          stageIdx,
        });
        platforms.push({
          id: `plat_${platforms.length}`,
          x: cursorX + 190,
          y: GAME_CONFIG.groundY - 116,
          width: 156,
          kind: stageIdx === 3 ? 'counter' : 'loft',
          stageIdx,
        });
        cursorX += 390 + rng() * 90;
      } else {
        hurdles.push({
          id: `hurdle_${hurdles.length}`,
          x: cursorX,
          width: 74,
          height: 62,
          kind: 'fence',
          stageIdx,
        });
        cursorX += 320 + rng() * 80;
      }
    } else if (roll === 3) {
      // High-skill gauntlet: Elevated butcher counter between two ovens + swinging carving knife!
      platforms.push({
        id: `plat_${platforms.length}`,
        x: cursorX + 128,
        y: GAME_CONFIG.groundY - 122,
        width: 164,
        kind: stageIdx === 3 ? 'counter' : 'loft',
        stageIdx,
      });
      ovens.push({
        id: `oven_${ovens.length}`,
        x: cursorX,
        width: stageIdx === 3 ? 120 : 100,
        height: stageIdx === 3 ? 124 : 100,
        kind: stageIdx === 3 ? 'roaster' : stageIdx >= 1 ? 'stove' : 'smokehouse',
        stageIdx,
        cycleDuration: stageDef.ovenCycle,
        phase: 0.9,
        flameIntensity: 0,
        sideJetActive: false,
        state: 'idle',
        closeCallAwarded: false,
        tempLabel: stageIdx === 3 ? '425°F' : stageIdx === 2 ? '400°F' : stageIdx === 1 ? '375°F' : '325°F',
      });
      pendulums.push({
        id: `pend_${pendulums.length}`,
        pivotX: cursorX + 340,
        pivotY: stageIdx === 3 ? 136 : 162,
        armLength: stageIdx === 3 ? 344 : 308,
        maxAngle: 0.74,
        speed: stageIdx === 3 ? 2.55 : 2.1,
        phase: rng() * Math.PI * 2,
        angle: 0,
        bladeX: cursorX + 340,
        bladeY: 480,
        closeCallAwarded: false,
        stageIdx,
      });
      cornCobs.push({
        id: `corn_${cornCobs.length}`,
        x: cursorX + 205,
        y: GAME_CONFIG.groundY - 210,
        collected: false,
        bobPhase: 0.5,
        golden: true,
      });
      cursorX += 510 + rng() * 90;
    } else {
      // Pumpkin / crate hurdle + slip trap + corn trail
      hurdles.push({
        id: `hurdle_${hurdles.length}`,
        x: cursorX,
        width: 78,
        height: stageIdx >= 2 ? 66 : 60,
        kind: stageIdx >= 2 ? 'crate' : 'pumpkin',
        stageIdx,
      });
      slipTraps.push({
        id: `slip_${slipTraps.length}`,
        x: cursorX + 148,
        width: 82,
        kind: stageIdx >= 2 ? 'butter' : 'cranberry',
        triggered: false,
      });
      for (let i = 0; i < 3; i++) {
        cornCobs.push({
          id: `corn_${cornCobs.length}`,
          x: cursorX + 95 + i * 44,
          y: GAME_CONFIG.groundY - 64,
          collected: false,
          bobPhase: rng() * Math.PI * 2,
          golden: false,
        });
      }
      cursorX += 340 + rng() * 85;
    }
  }

  return {
    goalX,
    totalMeters,
    ovens,
    pendulums,
    covers,
    platforms,
    hurdles,
    slipTraps,
    cornCobs,
  };
}
