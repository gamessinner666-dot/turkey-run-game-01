// Procedural Web Audio API sound effects and playful Thanksgiving folk pulse — zero external audio assets.

export function createAudioEngine() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          ctx = new AudioCtx();
        } catch {
          return null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'triangle', gain = 0.12, delay = 0 }) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst({ duration = 0.14, gain = 0.08, highpass = 900, delay = 0 }) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const len = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, len, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = audio.createBufferSource();
    src.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(highpass, now);
    const amp = audio.createGain();
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(audio.destination);
    src.start(now);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    unlock() {
      ensureContext();
    },
    playGobbleCall() {
      const notes = [520, 680, 490, 640, 440];
      notes.forEach((n, idx) => {
        playTone({ freq: n, endFreq: n * 0.86, duration: 0.065, type: 'sawtooth', gain: 0.055, delay: idx * 0.055 });
      });
    },
    playJumpFlutter() {
      playTone({ freq: 240, endFreq: 540, duration: 0.11, type: 'triangle', gain: 0.11 });
      playNoiseBurst({ duration: 0.09, gain: 0.045, highpass: 1400 });
    },
    playFeatherDash() {
      playTone({ freq: 380, endFreq: 860, duration: 0.14, type: 'sine', gain: 0.1 });
      playNoiseBurst({ duration: 0.18, gain: 0.075, highpass: 1100 });
    },
    playHideRustle() {
      playNoiseBurst({ duration: 0.15, gain: 0.06, highpass: 1800 });
      playTone({ freq: 210, endFreq: 145, duration: 0.09, type: 'sine', gain: 0.06 });
    },
    playCornPickup() {
      playTone({ freq: 640, endFreq: 960, duration: 0.08, type: 'triangle', gain: 0.09 });
      playTone({ freq: 960, endFreq: 1220, duration: 0.09, type: 'sine', gain: 0.07, delay: 0.05 });
    },
    playDecoyToss() {
      playTone({ freq: 420, endFreq: 720, duration: 0.1, type: 'sine', gain: 0.08 });
    },
    playOvenBurst() {
      playNoiseBurst({ duration: 0.25, gain: 0.09, highpass: 380 });
      playTone({ freq: 130, endFreq: 75, duration: 0.22, type: 'sawtooth', gain: 0.06 });
    },
    playKnifeSwish() {
      playNoiseBurst({ duration: 0.12, gain: 0.07, highpass: 2400 });
      playTone({ freq: 1180, endFreq: 640, duration: 0.09, type: 'triangle', gain: 0.055 });
    },
    playCloseCallChime() {
      playTone({ freq: 740, endFreq: 740, duration: 0.08, type: 'triangle', gain: 0.1 });
      playTone({ freq: 1110, endFreq: 1480, duration: 0.14, type: 'sine', gain: 0.1, delay: 0.06 });
    },
    playFarmerAlert() {
      playTone({ freq: 340, endFreq: 510, duration: 0.12, type: 'square', gain: 0.06 });
      playTone({ freq: 510, endFreq: 680, duration: 0.14, type: 'square', gain: 0.06, delay: 0.09 });
    },
    playFarmerSlip() {
      playTone({ freq: 720, endFreq: 210, duration: 0.26, type: 'sine', gain: 0.1 });
      playTone({ freq: 160, endFreq: 85, duration: 0.16, type: 'triangle', gain: 0.09, delay: 0.22 });
    },
    playDamageSquawk() {
      playTone({ freq: 580, endFreq: 220, duration: 0.19, type: 'sawtooth', gain: 0.11 });
      playNoiseBurst({ duration: 0.16, gain: 0.08, highpass: 900 });
    },
    playStageFanfare() {
      [523, 659, 784, 1046].forEach((f, idx) => {
        playTone({ freq: f, endFreq: f, duration: 0.12, type: 'triangle', gain: 0.09, delay: idx * 0.075 });
      });
    },
    playVictoryFanfare() {
      [523, 659, 784, 1046, 880, 1046].forEach((f, idx) => {
        playTone({ freq: f, endFreq: f * 1.02, duration: 0.16, type: 'triangle', gain: 0.1, delay: idx * 0.09 });
      });
    },
    playCaughtTrombone() {
      [330, 311, 293, 246].forEach((f, idx) => {
        playTone({ freq: f, endFreq: f * 0.94, duration: 0.2, type: 'sawtooth', gain: 0.075, delay: idx * 0.16 });
      });
    },
  };
}
