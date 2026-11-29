/**
 * Lightweight procedural Web Audio system (zero external audio files).
 * Strictly waits for first user gesture before initializing AudioContext.
 */
export function createAudioSystem() {
  const AudioCtx = typeof window !== "undefined" ? window.AudioContext || window.webkitAudioContext : null;
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let waterGain = null;
  let noiseBuffer = null;

  let unlocked = false;
  let muted = false;
  let volume = 0.45;
  let musicTimer = null;
  let chordIndex = 0;
  let paused = false;

  const CHORDS = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0]   // G6
  ];

  function createNoiseBuffer(audioCtx) {
    const length = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function applyGain() {
    if (!masterGain || !ctx) return;
    const target = muted || paused ? 0 : volume;
    masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.04);
  }

  function startAmbientLoops() {
    if (!ctx || !noiseBuffer) return;

    // Gentle continuous water/breeze bed (gain scales up near/in water)
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 520;
    filter.Q.value = 0.8;

    waterGain = ctx.createGain();
    waterGain.gain.value = 0.01;

    noiseSrc.connect(filter);
    filter.connect(waterGain);
    waterGain.connect(masterGain);
    noiseSrc.start();

    // Soft chill ambient chord progression
    if (!musicTimer) {
      playMusicChord();
      musicTimer = setInterval(() => {
        if (unlocked && !muted && !paused && ctx?.state === "running") {
          playMusicChord();
        }
      }, 2800);
    }
  }

  function playMusicChord() {
    if (!ctx || !musicGain) return;
    const now = ctx.currentTime;
    const notes = CHORDS[chordIndex % CHORDS.length];
    chordIndex++;

    for (let i = 0; i < notes.length; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.value = notes[i];

      const start = now + i * 0.22;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.035, start + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.6);

      osc.connect(gain);
      gain.connect(musicGain);
      osc.start(start);
      osc.stop(start + 2.65);
    }
  }

  function unlock() {
    if (!AudioCtx) return false;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      musicGain = ctx.createGain();
      sfxGain = ctx.createGain();

      masterGain.gain.value = muted ? 0 : volume;
      musicGain.gain.value = 0.7;
      sfxGain.gain.value = 0.9;

      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      noiseBuffer = createNoiseBuffer(ctx);
      unlocked = true;
      startAmbientLoops();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return true;
  }

  function tone(freqStart, freqEnd, duration, type = "sine", peak = 0.14, delay = 0) {
    if (!unlocked || muted || !ctx || !sfxGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(freq, q, duration, peak) {
    if (!unlocked || muted || !ctx || !sfxGain || !noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(sfxGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  return {
    unlock,
    isUnlocked: () => unlocked,
    isMuted: () => muted,
    getVolume: () => volume,
    setMuted(value) {
      muted = Boolean(value);
      applyGain();
    },
    toggleMute() {
      if (!unlocked) unlock();
      muted = !muted;
      applyGain();
      return muted;
    },
    setVolume(val) {
      volume = Math.max(0, Math.min(1, Number(val) || 0));
      if (volume > 0 && muted) muted = false;
      applyGain();
    },
    setPaused(val) {
      paused = Boolean(val);
      applyGain();
    },
    setWaterAmbience(waterState) {
      if (!waterGain || !ctx) return;
      const target = waterState === "swim" ? 0.075 : waterState === "boat" ? 0.065 : waterState === "shallow" ? 0.045 : 0.01;
      waterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.25);
    },
    playStep(waterState) {
      if (!unlocked || muted) return;
      if (waterState === "boat") {
        noiseBurst(580, 1.25, 0.12, 0.07);
      } else if (waterState === "swim") {
        noiseBurst(420, 1.1, 0.13, 0.08);
      } else if (waterState === "shallow") {
        noiseBurst(860, 1.4, 0.08, 0.09);
      } else {
        tone(95, 52, 0.045, "triangle", 0.055);
      }
    },
    playPickup() {
      tone(587.33, 659.25, 0.11, "sine", 0.14, 0);
      tone(880.0, 987.77, 0.16, "triangle", 0.11, 0.06);
    },
    playForage() {
      tone(659.25, 784.0, 0.1, "sine", 0.1, 0);
      tone(987.77, 1174.66, 0.14, "triangle", 0.08, 0.045);
    },
    playDoor() {
      tone(220, 165, 0.12, "triangle", 0.07, 0);
      tone(392, 330, 0.16, "sine", 0.055, 0.045);
    },
    playInteract() {
      tone(420, 520, 0.07, "triangle", 0.09, 0);
    },
    playChest() {
      tone(392.0, 392.0, 0.11, "triangle", 0.12, 0);
      tone(493.88, 493.88, 0.12, "triangle", 0.12, 0.07);
      tone(659.25, 783.99, 0.22, "sine", 0.14, 0.14);
    },
    playQuest() {
      const notes = [523.25, 659.25, 783.99, 987.77];
      for (let i = 0; i < notes.length; i++) {
        tone(notes[i], notes[i], 0.22, "sine", 0.12, i * 0.08);
      }
    }
  };
}
