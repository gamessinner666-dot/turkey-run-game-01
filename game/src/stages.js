// Deterministic seeded course generator for Farmyard, Red Barn, and Blazing Kitchen stages.

import { GAME_CONFIG, STAGE_DEFINITIONS } from './config.js';

export function createSeededRng(seed = 2026) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function getStageForMeters(meters) {
  if (meters < 300) return STAGE_DEFINITIONS[0];
  if (meters < 600) return STAGE_DEFINITIONS[1];
  return STAGE_DEFINITIONS[2];
}

export function getStageIndexForMeters(meters) {
  if (meters < 300) return 0;
  if (meters < 600) return 1;
  return 2;
}

export function buildCourse(seed = 2026, mode = 'story') {
  const rng = createSeededRng(seed);
  const ppm = GAME_CONFIG.pixelsPerMeter;
  const totalMeters = mode === 'endless' ? 2400 : GAME_CONFIG.storyGoalMeters;
  const goalX = totalMeters * ppm;

  const ovens = [];
  const pendulums = [];
  const covers = [];
  const hurdles = [];
  const slipTraps = [];
  const cornCobs = [];
  const props = [];

  let cursorX = 560;
  let patternIndex = 0;

  while (cursorX < goalX - 520) {
    const meters = cursorX / ppm;
    const stageIdx = mode === 'endless' ? Math.floor(meters / 300) % 3 : getStageIndexForMeters(meters);
    const stageDef = STAGE_DEFINITIONS[stageIdx];
    const roll = (patternIndex + Math.floor(rng() * 3)) % 6;
    patternIndex++;

    if (roll === 0) {
      // Hiding cover spot + corn trail over it + trailing slip trap
      const coverKind = stageIdx === 0 ? 'hay' : stageIdx === 1 ? 'barrel' : 'table';
      covers.push({
        id: `cov_${covers.length}`,
        x: cursorX,
        width: coverKind === 'table' ? 128 : 108,
        height: coverKind === 'table' ? 86 : 80,
        kind: coverKind,
        stageIdx,
        usedForDodge: false,
      });
      for (let i = 0; i < 3; i++) {
        cornCobs.push({
          id: `corn_${cornCobs.length}`,
          x: cursorX + 18 + i * 42,
          y: GAME_CONFIG.groundY - 118 - (i === 1 ? 24 : 0),
          collected: false,
          bobPhase: rng() * Math.PI * 2,
          golden: i === 1 && rng() > 0.55,
        });
      }
      if (rng() > 0.35) {
        slipTraps.push({
          id: `slip_${slipTraps.length}`,
          x: cursorX + 175,
          width: 78,
          kind: stageIdx === 2 ? 'butter' : 'cranberry',
          triggered: false,
        });
      }
      cursorX += 340 + rng() * 90;
    } else if (roll === 1 || roll === 4) {
      // Blazing oven / smokehouse stove + high corn arc to reward vaulting & flutter
      const ovenKind = stageIdx === 0 ? 'smokehouse' : stageIdx === 1 ? 'stove' : 'roaster';
      const ovenWidth = ovenKind === 'roaster' ? 116 : 96;
      const ovenHeight = ovenKind === 'roaster' ? 118 : 98;
      ovens.push({
        id: `oven_${ovens.length}`,
        x: cursorX,
        width: ovenWidth,
        height: ovenHeight,
        kind: ovenKind,
        stageIdx,
        cycleDuration: stageDef.ovenCycle,
        phase: rng() * stageDef.ovenCycle,
        flameIntensity: 0,
        state: 'idle',
        closeCallAwarded: false,
        tempLabel: stageIdx === 2 ? '425°F' : stageIdx === 1 ? '375°F' : '325°F',
      });
      for (let i = 0; i < 4; i++) {
        const arc = Math.sin((i / 3) * Math.PI);
        cornCobs.push({
          id: `corn_${cornCobs.length}`,
          x: cursorX - 30 + i * 56,
          y: GAME_CONFIG.groundY - 140 - arc * 125,
          collected: false,
          bobPhase: rng() * Math.PI * 2,
          golden: i === 1 || i === 2,
        });
      }
      cursorX += (stageIdx === 2 ? 320 : 370) + rng() * 110;
    } else if (roll === 2) {
      // Swinging pendulum carving knife (barn & kitchen) or wooden fence + knife combo in farmyard
      if (stageIdx >= 1 || meters > 120) {
        pendulums.push({
          id: `pend_${pendulums.length}`,
          pivotX: cursorX + 60,
          pivotY: stageIdx === 2 ? 196 : 216,
          armLength: stageIdx === 2 ? 318 : 292,
          maxAngle: stageIdx === 2 ? 0.78 : 0.68,
          speed: stageIdx === 2 ? 2.65 : 2.15,
          phase: rng() * Math.PI * 2,
          angle: 0,
          bladeX: cursorX + 60,
          bladeY: 500,
          closeCallAwarded: false,
          stageIdx,
        });
        if (rng() > 0.35) {
          covers.push({
            id: `cov_${covers.length}`,
            x: cursorX + 190,
            width: 112,
            height: 82,
            kind: stageIdx === 2 ? 'table' : stageIdx === 1 ? 'barrel' : 'hay',
            stageIdx,
            usedForDodge: false,
          });
        }
        cursorX += 380 + rng() * 90;
      } else {
        hurdles.push({
          id: `hurdle_${hurdles.length}`,
          x: cursorX,
          width: 72,
          height: 62,
          kind: 'fence',
          stageIdx,
        });
        for (let i = 0; i < 3; i++) {
          cornCobs.push({
            id: `corn_${cornCobs.length}`,
            x: cursorX - 10 + i * 44,
            y: GAME_CONFIG.groundY - 125 - (i === 1 ? 30 : 0),
            collected: false,
            bobPhase: rng() * Math.PI * 2,
            golden: false,
          });
        }
        cursorX += 320 + rng() * 80;
      }
    } else if (roll === 3) {
      // Climax gauntlet: Oven followed closely by swinging knife + tablecloth cover!
      const ovenKind = stageIdx === 2 ? 'roaster' : stageIdx === 1 ? 'stove' : 'smokehouse';
      ovens.push({
        id: `oven_${ovens.length}`,
        x: cursorX,
        width: stageIdx === 2 ? 116 : 96,
        height: stageIdx === 2 ? 118 : 96,
        kind: ovenKind,
        stageIdx,
        cycleDuration: stageDef.ovenCycle,
        phase: 0.9,
        flameIntensity: 0,
        state: 'idle',
        closeCallAwarded: false,
        tempLabel: stageIdx === 2 ? '425°F' : stageIdx === 1 ? '375°F' : '325°F',
      });
      pendulums.push({
        id: `pend_${pendulums.length}`,
        pivotX: cursorX + 275,
        pivotY: stageIdx === 2 ? 190 : 210,
        armLength: stageIdx === 2 ? 320 : 296,
        maxAngle: 0.74,
        speed: stageIdx === 2 ? 2.55 : 2.1,
        phase: rng() * Math.PI * 2,
        angle: 0,
        bladeX: cursorX + 275,
        bladeY: 500,
        closeCallAwarded: false,
        stageIdx,
      });
      cornCobs.push({
        id: `corn_${cornCobs.length}`,
        x: cursorX + 58,
        y: GAME_CONFIG.groundY - 255,
        collected: false,
        bobPhase: 0.5,
        golden: true,
      });
      cursorX += 490 + rng() * 90;
    } else {
      // Hurdle / pumpkin stack + slip trap
      hurdles.push({
        id: `hurdle_${hurdles.length}`,
        x: cursorX,
        width: 78,
        height: stageIdx === 2 ? 68 : 60,
        kind: stageIdx === 2 ? 'stool' : stageIdx === 1 ? 'crate' : 'pumpkin',
        stageIdx,
      });
      slipTraps.push({
        id: `slip_${slipTraps.length}`,
        x: cursorX + 145,
        width: 80,
        kind: stageIdx === 2 ? 'butter' : 'cranberry',
        triggered: false,
      });
      for (let i = 0; i < 3; i++) {
        cornCobs.push({
          id: `corn_${cornCobs.length}`,
          x: cursorX + 95 + i * 44,
          y: GAME_CONFIG.groundY - 62,
          collected: false,
          bobPhase: rng() * Math.PI * 2,
          golden: false,
        });
      }
      cursorX += 340 + rng() * 90;
    }

    // Background storybook props (pumpkins, signs, chalkboards)
    if (rng() > 0.45) {
      props.push({
        x: cursorX - 110,
        stageIdx,
        kind: stageIdx === 0 ? 'sign_farm' : stageIdx === 1 ? 'lantern_post' : 'chalkboard',
      });
    }
  }

  return {
    goalX,
    totalMeters,
    ovens,
    pendulums,
    covers,
    hurdles,
    slipTraps,
    cornCobs,
    props,
  };
}
