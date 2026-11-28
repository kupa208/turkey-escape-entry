// audio.js — every sound in Pardon Run is synthesised with WebAudio.
// No audio files: a few oscillators and noise bursts make the gobbles,
// thuds and chimes, and a small sequencer loops the run's cheerful tune.

let ctx = null;
let master = null;
let musicTimer = null;
let musicStep = 0;

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  ctx = new AudioCtor();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function tone(freq, { type = 'square', dur = 0.15, vol = 0.2, slide = 0, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise({ dur = 0.12, vol = 0.25, delay = 0, low = 400, high = 2400 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = (low + high) / 2;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

export const sfx = {
  gobble() {
    // A turkey's gobble: a fast wobbling burst of low square waves.
    for (let i = 0; i < 5; i++) {
      tone(180 + Math.random() * 60, { type: 'sawtooth', dur: 0.07, vol: 0.16, delay: i * 0.07 });
    }
    noise({ dur: 0.3, vol: 0.05, low: 800, high: 3000 });
  },
  jump() {
    tone(320, { type: 'square', dur: 0.16, vol: 0.14, slide: 340 });
  },
  flap() {
    noise({ dur: 0.1, vol: 0.12, low: 500, high: 1600 });
    tone(520, { type: 'square', dur: 0.1, vol: 0.08, slide: 160 });
  },
  thud() {
    tone(120, { type: 'sine', dur: 0.22, vol: 0.35, slide: -60 });
    noise({ dur: 0.16, vol: 0.2, low: 150, high: 700 });
  },
  chime() {
    tone(880, { type: 'triangle', dur: 0.12, vol: 0.18 });
    tone(1318, { type: 'triangle', dur: 0.2, vol: 0.18, delay: 0.08 });
  },
  munch() {
    noise({ dur: 0.06, vol: 0.2, low: 900, high: 2600 });
    noise({ dur: 0.06, vol: 0.16, low: 700, high: 2000, delay: 0.09 });
  },
  alarm() {
    tone(660, { type: 'square', dur: 0.12, vol: 0.16 });
    tone(660, { type: 'square', dur: 0.12, vol: 0.16, delay: 0.18 });
  },
  win() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, i) => tone(n, { type: 'triangle', dur: 0.22, vol: 0.2, delay: i * 0.13 }));
  },
  lose() {
    const notes = [392, 370, 349, 311];
    notes.forEach((n, i) => tone(n, { type: 'sawtooth', dur: 0.26, vol: 0.14, delay: i * 0.17 }));
  },
};

// The run's tune: a bouncy pentatonic loop, one bar of melody over a
// two-note bass. Scheduled step by step so it can stop the moment the
// run ends.
const MELODY = [523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 659, 784, 880, 0, 784, 659];
const BASS = [131, 196, 175, 196];

export function startMusic() {
  if (!ctx || musicTimer) return;
  musicStep = 0;
  musicTimer = setInterval(() => {
    if (!ctx) return;
    const step = musicStep % MELODY.length;
    const note = MELODY[step];
    if (note) tone(note, { type: 'triangle', dur: 0.16, vol: 0.07 });
    if (step % 4 === 0) {
      tone(BASS[(musicStep >> 2) % BASS.length], { type: 'sine', dur: 0.3, vol: 0.12 });
    }
    musicStep++;
  }, 150);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
