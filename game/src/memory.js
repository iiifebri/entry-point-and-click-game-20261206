// Kopi Terakhir Mbah Sastro — memori NPC antar malam (flags DESIGN §4.2).
// Mbah Sastro mengingat kesalahan pemain; dialogue-nya berubah tiap malam.

export function createMemory() {
  return {
    night: 1,
    recipeRead: false,
    songHeard: false,
    ghostHintHeard: false,
    wrongSugar: false,
    wrongSpoons: false,
    wrongWater: false,
    askedAgain: false,
    warmEnding: false,
  };
}

// Catat SATU kesalahan per malam yang gagal, prioritas gula → sendok → air (§3.5).
export function recordMistake(memory, kind) {
  if (kind === 'sugar') memory.wrongSugar = true;
  else if (kind === 'spoons') memory.wrongSpoons = true;
  else if (kind === 'water') memory.wrongWater = true;
}

// Sapaan Mbah Sastro saat pemain klik H5 bicara (§4.3):
// malam 1 petunjuk samar M2; setelah salah, M4/M5/M6 sesuai kesalahan kemarin.
export function ghostGreeting(memory) {
  if (memory.wrongSugar) return 'M4';
  if (memory.wrongSpoons) return 'M5';
  if (memory.wrongWater) return 'M6';
  return 'M2';
}

// Kondisi M8: akhir hangat tercapai + pemain tidak bertanya ulang di malam
// final + pemain sudah tahu pesanan (dari resep + lagu, atau dari kesalahan).
export function rememberedWithoutAsking(memory) {
  const knewFromStory = memory.recipeRead && memory.songHeard;
  const learnedFromMistake = memory.wrongSugar || memory.wrongSpoons || memory.wrongWater;
  return memory.warmEnding && !memory.askedAgain && (knewFromStory || learnedFromMistake);
}

// Malam berikutnya setelah WRONG_NIGHT: malam +1, ghost kembali.
export function startNewNight(memory) {
  memory.night += 1;
  memory.askedAgain = false;
}

// "Main lagi" setelah WARM_END: malam reset ke 1, wrong* + askedAgain reset,
// tetapi recipeRead / songHeard / ghostHintHeard dipertahankan (§4.2).
export function restartRunMemory(memory) {
  memory.night = 1;
  memory.wrongSugar = false;
  memory.wrongSpoons = false;
  memory.wrongWater = false;
  memory.askedAgain = false;
  memory.warmEnding = false;
}
