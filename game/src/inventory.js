// Kopi Terakhir Mbah Sastro — inventory strip 2 slot (DESIGN §2.3 + §5.2).
// Slot 1 Cangkir Retak sejak awal; slot 2 Kunci Laci Resep dari etalase H4.

export const SLOT_RECTS = [
  { x: 40, y: 648, w: 130, h: 64 },
  { x: 184, y: 648, w: 130, h: 64 },
];

const INVENTORY_STRIP = { x: 0, y: 640, w: 1280, h: 80 };

export function hasDrawerKey(state) {
  return state.hasKey;
}

// Klik pertama etalase H4: kunci berpindah ke slot 2 (instan, 1 frame).
export function giveDrawerKey(state) {
  state.hasKey = true;
}

export function selectCup(state) {
  state.cupSelected = true;
}

function drawCupIcon(ctx, x, y) {
  ctx.fillStyle = '#E8D9B0';
  ctx.fillRect(x, y + 8, 34, 28);
  ctx.fillStyle = '#3E2723';
  ctx.fillRect(x + 3, y + 11, 28, 20);
  ctx.strokeStyle = '#E8D9B0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 36, y + 22, 7, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // Retak: garis gelap menyilang cangkir.
  ctx.strokeStyle = '#2A1A10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 8);
  ctx.lineTo(x + 16, y + 20);
  ctx.lineTo(x + 12, y + 36);
  ctx.stroke();
}

function drawKeyIcon(ctx, x, y) {
  ctx.strokeStyle = '#F2C14E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 10, y + 20, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 19, y + 20);
  ctx.lineTo(x + 42, y + 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 20);
  ctx.lineTo(x + 34, y + 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 42, y + 20);
  ctx.lineTo(x + 42, y + 30);
  ctx.stroke();
}

export function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#2A1A10';
  ctx.fillRect(INVENTORY_STRIP.x, INVENTORY_STRIP.y, INVENTORY_STRIP.w, INVENTORY_STRIP.h);
  ctx.fillStyle = '#8B5A2B';
  ctx.fillRect(0, 640, 1280, 2);

  // Slot 1: Cangkir Retak — selalu terisi.
  const slot1 = SLOT_RECTS[0];
  ctx.fillStyle = '#4A2C17';
  ctx.fillRect(slot1.x, slot1.y, slot1.w, slot1.h);
  drawCupIcon(ctx, slot1.x + 8, slot1.y + 8);
  ctx.fillStyle = '#E8D9B0';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Cangkir', slot1.x + 64, slot1.y + 28);
  ctx.fillText('Retak', slot1.x + 64, slot1.y + 48);

  // Slot 2: Kunci Laci Resep — kosong bergaris putus-putus sampai ditemukan.
  const slot2 = SLOT_RECTS[1];
  if (state.hasKey) {
    ctx.fillStyle = '#4A2C17';
    ctx.fillRect(slot2.x, slot2.y, slot2.w, slot2.h);
    drawKeyIcon(ctx, slot2.x + 8, slot2.y + 12);
    ctx.fillStyle = '#E8D9B0';
    ctx.fillText('Kunci', slot2.x + 64, slot2.y + 28);
    ctx.fillText('Laci Resep', slot2.x + 64, slot2.y + 48);
  } else {
    ctx.strokeStyle = '#6B4226';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(slot2.x, slot2.y, slot2.w, slot2.h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#6B4226';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('?', slot2.x + 58, slot2.y + 40);
  }

  // Slot terpilih: border kuning.
  const selected = state.cupSelected ? 0 : 1;
  if (selected === 1 && !state.hasKey) {
    // Kunci belum ada: tidak ada slot 2 untuk dipilih.
  } else {
    ctx.strokeStyle = '#F2C14E';
    ctx.lineWidth = 3;
    ctx.strokeRect(SLOT_RECTS[selected].x, SLOT_RECTS[selected].y, SLOT_RECTS[selected].w, SLOT_RECTS[selected].h);
  }

  // Teks konteks kanan: petunjuk aksi berikutnya.
  ctx.fillStyle = '#E8D9B0';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(state.contextHint, 340, 672);

  // Tombol speaker kecil (mute, tombol M).
  ctx.fillStyle = '#4A2C17';
  ctx.fillRect(1220, 656, 32, 32);
  ctx.strokeStyle = '#8B5A2B';
  ctx.lineWidth = 2;
  ctx.strokeRect(1220, 656, 32, 32);
  ctx.fillStyle = '#E8D9B0';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(state.muted ? '✕' : '♪', 1229, 678);
}
