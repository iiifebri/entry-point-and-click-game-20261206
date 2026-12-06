// Kopi Terakhir Mbah Sastro — dialogue tree + dialogue bar.
// Semua line di bawah verbatim DESIGN §4.1 (Bahasa Indonesia).

export const DIALOGUE_LINES = {
  M1: 'Kopi yang benar tidak perlu diingat — ia mengingatmu.',
  M2: 'Yang pahit seperti tahun 1978... jangan kau maniskan.',
  M3: 'Lagu ini... dulu ayahmu memutarnya tiap kali aku datang.',
  M4: 'Kemarin kau memberiku gula. Aku tidak pernah pakai gula.',
  M5: 'Kemarin kopiku terlalu encer. Dua sendok, Nak. Selalu dua.',
  M6: 'Airnya belum mendidih kemarin. Kopi yang baik lahir dari air yang berani.',
  M7: 'Akhirnya... rasa ini. Terima kasih, Nak. Ayahmu pasti bangga.',
  M8: 'Kau ingat... tanpa bertanya. Kau memang anak ayahmu.',
  R1: 'Selamat malam, Mbah. Kopi seperti biasa?',
  R2: 'Resep ayah... dua sendok, tanpa gula. Aku hampir lupa.',
  R3: 'Radio tua ini masih bisa menyanyi, rupanya.',
  R4: 'Mbah! Jangan pergi dulu — kopinya belum jadi!',
  R5: 'Besok malam datang lagi ya, Mbah. Kopinya sudah kutunggu.',
};

export const RECIPE_TEXT = 'Kopi Sastro: 2 sendok kopi, tanpa gula, air baru mendidih. — Ayah';

const DIALOGUE_BAR = { x: 0, y: 560, w: 1280, h: 80 };
const MAX_TEXT_WIDTH = 1150;

export function showDialogue(state, speaker, text) {
  state.dialogue.speaker = speaker;
  state.dialogue.text = text;
  state.dialogue.queue = [];
}

export function queueDialogue(state, lines) {
  state.dialogue.queue = lines.slice();
}

// Lanjutkan ke line berikutnya dalam antrean; klik dialogue bar memanggil ini.
export function advanceDialogue(state) {
  const next = state.dialogue.queue.shift();
  if (next) {
    state.dialogue.speaker = next.speaker;
    state.dialogue.text = next.text;
  }
}

function wrapDialogueLines(ctx, text) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current === '' ? word : `${current} ${word}`;
    if (ctx.measureText(trial).width > MAX_TEXT_WIDTH && current !== '') {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current !== '') lines.push(current);
  return lines.slice(0, 2);
}

export function drawDialogueBar(ctx, state) {
  ctx.fillStyle = 'rgba(30, 18, 11, 0.94)';
  ctx.fillRect(DIALOGUE_BAR.x, DIALOGUE_BAR.y, DIALOGUE_BAR.w, DIALOGUE_BAR.h);
  ctx.fillStyle = '#D9A441';
  ctx.fillRect(0, 560, 1280, 3);
  ctx.fillStyle = '#F2C14E';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.dialogue.speaker, 32, 592);
  ctx.fillStyle = '#F5EFE0';
  ctx.font = '26px Georgia, serif';
  const lines = wrapDialogueLines(ctx, state.dialogue.text);
  // Satu baris: baseline 622 (§2.2). Dua baris: 614 + 638, tetap di dalam panel.
  if (lines.length === 1) {
    ctx.fillText(lines[0], 32, 622);
  } else {
    ctx.fillText(lines[0], 32, 614);
    ctx.fillText(lines[1], 32, 638);
  }
  if (state.dialogue.queue.length > 0) {
    ctx.fillStyle = '#E8D9B0';
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Klik ▸', 1248, 615);
    ctx.textAlign = 'left';
  }
}
