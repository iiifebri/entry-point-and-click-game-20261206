// Kopi Terakhir Mbah Sastro — audio sintetis WebAudio (DESIGN §7).
// Tanpa file audio, tanpa network: semua bunyi dibuat dari oscillator + noise.
// AudioContext dibuat/diresume HANYA setelah gestur pertama (kebijakan autoplay).

let audioCtx = null;
let muted = false;
let radioTimer = null;
let radioNoteIndex = 0;

// 8 not keroncong-ish (Hz): C4 E4 G4 A4 C5 G4 E4 C4, tiap not 0,45 detik.
const RADIO_NOTES = [261.63, 329.63, 392.0, 440.0, 523.25, 392.0, 329.63, 261.63];

function ensureContext() {
  if (audioCtx === null) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// Dipanggil dari gestur pertama (klik / tombol) — sebelum itu game tetap lengkap tanpa suara.
export function ensureAudio() {
  ensureContext();
}

export function isMuted() {
  return muted;
}

// Tombol M: bisukan / nyalakan audio. Mematikan radio yang sedang berbunyi.
export function toggleMute() {
  muted = !muted;
  if (muted) stopRadioSong();
  return muted;
}

function playTone(freq, seconds, type, gainValue, when) {
  const ctx = ensureContext();
  if (ctx === null || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(when);
  osc.stop(when + seconds);
}

// Radio menyala: melodi 8 not berulang selama radio menyala.
export function playRadioSong() {
  const ctx = ensureContext();
  if (ctx === null || radioTimer !== null) return;
  radioNoteIndex = 0;
  radioTimer = setInterval(() => {
    if (muted) return;
    const freq = RADIO_NOTES[radioNoteIndex % RADIO_NOTES.length];
    radioNoteIndex += 1;
    playTone(freq, 0.45, 'triangle', 0.12, ctx.currentTime);
  }, 450);
}

export function stopRadioSong() {
  if (radioTimer !== null) {
    clearInterval(radioTimer);
    radioTimer = null;
  }
}

// Gelembung seduh: noise buffer lewat lowpass 400 Hz, 1,2 detik, saat Sajikan.
export function playBrewBubble() {
  const ctx = ensureContext();
  if (ctx === null || muted) return;
  const length = Math.floor(ctx.sampleRate * 1.2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 1234567;
  for (let i = 0; i < length; i += 1) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (seed / 0x7fffffff) * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 400;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

// Denting saat Mbah Sastro muncul / bicara: E5 → C5, sine, gain 0,08.
export function playGhostChime() {
  const ctx = ensureContext();
  if (ctx === null || muted) return;
  playTone(659.25, 0.5, 'sine', 0.08, ctx.currentTime);
  playTone(523.25, 0.5, 'sine', 0.08, ctx.currentTime + 0.25);
}

// Blip tiap klik hotspot: square 880 Hz, 0,05 detik.
export function playClick() {
  const ctx = ensureContext();
  if (ctx === null || muted) return;
  playTone(880, 0.05, 'square', 0.05, ctx.currentTime);
}
