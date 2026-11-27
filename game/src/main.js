// Main entrypoint for Off the Menu! — boots canvas, audio, input, simulation loop, and showcase query hooks.

import { createAudioEngine } from './audio.js';
import { GAME_CONFIG } from './config.js';
import { applyShowcasePreset, createEngineState, stepEngine } from './engine.js';
import { createInputController } from './input.js';
import { renderActors } from './render-actors.js';
import { drawEndScreen, drawGameplayHud, drawPauseOverlay, drawTitleScreen } from './render-ui.js';
import { drawAmbientLeavesAndGrain, renderWorldBackdrop } from './render-world.js';
import { createProceduralTextures } from './textures.js';

export function bootGame() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = GAME_CONFIG.width;
  canvas.height = GAME_CONFIG.height;

  const textures = createProceduralTextures(ctx);
  const audio = createAudioEngine();
  const input = createInputController(canvas, GAME_CONFIG.width, GAME_CONFIG.height);
  const state = createEngineState();

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    applyShowcasePreset(state, shot);
  }

  function renderFrame() {
    input.clearHitboxes();

    ctx.save();
    if (state.shakeTimer > 0) {
      const mag = state.shakeStrength * (state.shakeTimer / 0.28);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    if (state.status === 'escaped' || state.status === 'caught') {
      drawEndScreen(ctx, state, input);
    } else {
      renderWorldBackdrop(ctx, state, textures);
      if (state.status === 'playing' || state.status === 'paused') {
        renderActors(ctx, state, textures);
        drawAmbientLeavesAndGrain(ctx, state, textures);
        drawGameplayHud(ctx, state, input, audio);
        if (state.status === 'paused') {
          drawPauseOverlay(ctx, input);
        }
      } else {
        drawAmbientLeavesAndGrain(ctx, state, textures);
        drawTitleScreen(ctx, state, input, audio);
      }
    }

    ctx.restore();
  }

  // Expose minimal debug state for local browser smoke tests
  window.__OFF_THE_MENU__ = { state };

  if (shot) {
    renderFrame();
    return;
  }

  let lastTs = performance.now();
  function tick(now) {
    const dt = (now - lastTs) / 1000;
    lastTs = now;
    stepEngine(state, input, audio, dt);
    renderFrame();
    input.clearFrameEdges();
    window.requestAnimationFrame(tick);
  }

  window.requestAnimationFrame(tick);
}

bootGame();
