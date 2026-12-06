// Kopi Terakhir Mbah Sastro — staging screenshot deterministik (DESIGN §8).
// Tiap shot mengatur state awal + frame tetap 90 supaya render byte-identik.
// Dipakai lewat query: ?shot=cover&seed=1 (dan seterusnya).

import { DIALOGUE_LINES } from './dialogue.js';

export const SHOT_STATES = {
  cover: 'Malam 1, kunci sudah didapat, dialogue M1.',
  seduh: 'Panel seduh terbuka, kombinasi benar terpilih, dialogue M2.',
  resep: 'Laci terbuka, kartu resep besar terbaca, dialogue R2.',
  akhir: 'Akhir hangat: kopi tersaji, Mbah tersenyum, dialogue M7.',
};

export function applyShot(state, shot) {
  state.shotMode = true;
  state.frame = 90;
  state.memory.night = 1;
  state.memory.recipeRead = false;
  state.memory.songHeard = false;
  state.memory.ghostHintHeard = false;
  state.memory.wrongSugar = false;
  state.memory.wrongSpoons = false;
  state.memory.wrongWater = false;
  state.memory.askedAgain = false;
  state.memory.warmEnding = false;
  state.phase = 'explore';
  state.drawerOpen = false;
  state.recipeCardOpen = false;
  state.radioOn = false;
  state.served = false;
  state.brew = { spoons: 1, sugar: true, water: 'cold' };
  state.cupSelected = true;

  if (shot === 'cover') {
    // Koreksi §8: kunci SUDAH didapat supaya inventory strip berisi 2 objek.
    state.hasKey = true;
    state.dialogue = { speaker: 'MBAH SASTRO', text: DIALOGUE_LINES.M1, queue: [] };
    state.contextHint = 'Klik kompor untuk menyeduh — atau bicara dengan Mbah Sastro.';
  } else if (shot === 'seduh') {
    state.hasKey = true;
    state.memory.recipeRead = true;
    state.memory.songHeard = true;
    state.memory.ghostHintHeard = true;
    state.phase = 'brewing';
    state.brew = { spoons: 2, sugar: false, water: 'boiling' };
    state.dialogue = { speaker: 'MBAH SASTRO', text: DIALOGUE_LINES.M2, queue: [] };
    state.contextHint = 'Pilih sendok, gula, dan air — lalu tekan Sajikan.';
  } else if (shot === 'resep') {
    state.hasKey = true;
    state.memory.recipeRead = true;
    state.drawerOpen = true;
    state.recipeCardOpen = true;
    state.dialogue = { speaker: 'RARA', text: DIALOGUE_LINES.R2, queue: [] };
    state.contextHint = 'Resep ayah sudah dibaca — seduh di kompor.';
  } else if (shot === 'akhir') {
    state.hasKey = true;
    state.memory.recipeRead = true;
    state.memory.songHeard = true;
    state.memory.ghostHintHeard = true;
    state.memory.warmEnding = true;
    state.served = true;
    state.phase = 'warmEnd';
    state.dialogue = { speaker: 'MBAH SASTRO', text: DIALOGUE_LINES.M7, queue: [] };
    state.contextHint = 'TAMAT — terima kasih sudah bermain.';
  }
}
