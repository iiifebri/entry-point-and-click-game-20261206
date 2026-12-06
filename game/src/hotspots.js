// Kopi Terakhir Mbah Sastro — hotspot: rect, hover, kursor, keyboard (DESIGN §1.4 + §5).
// Rect klik LEBIH BESAR dari gambar supaya jari/mouse tidak perlu presisi.

export const HOTSPOTS = [
  { id: 'stove', name: 'Kompor arang', rect: { x: 500, y: 280, w: 200, h: 140 }, key: '1', label: 'Seduh kopi', icon: 'cup' },
  { id: 'drawer', name: 'Laci resep', rect: { x: 140, y: 435, w: 190, h: 90 }, key: '2', label: 'Buka laci resep', icon: 'key' },
  { id: 'radio', name: 'Radio tua', rect: { x: 980, y: 325, w: 140, h: 95 }, key: '3', label: 'Putar radio', icon: 'note' },
  { id: 'display', name: 'Etalase kue', rect: { x: 60, y: 90, w: 250, h: 220 }, key: '4', label: 'Lihat etalase', icon: 'cake' },
  { id: 'ghost', name: 'Mbah Sastro', rect: { x: 840, y: 150, w: 160, h: 270 }, key: '5', label: 'Bicara dengan Mbah Sastro', icon: 'talk' },
];

export function hotspotAt(x, y) {
  for (const hotspot of HOTSPOTS) {
    const r = hotspot.rect;
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return hotspot;
  }
  return null;
}

// Tab: pindah fokus ke hotspot berikut (siklus 1→5).
export function focusNextHotspot(focusedIndex) {
  return (focusedIndex + 1) % HOTSPOTS.length;
}

// Shift+Tab: pindah fokus ke hotspot sebelumnya (siklus 5→1).
export function focusPrevHotspot(focusedIndex) {
  return (focusedIndex - 1 + HOTSPOTS.length) % HOTSPOTS.length;
}

// Jalankan aksi hotspot (§5.1). `actions` disediakan main.js supaya modul ini
// tidak perlu mengimpor dialogue / brewing / audio (satu job: hit-test + dispatch).
export function activateHotspot(state, id, actions) {
  if (id === 'stove') actions.openBrewPanel();
  else if (id === 'drawer') actions.openDrawer();
  else if (id === 'radio') actions.toggleRadio();
  else if (id === 'display') actions.takeFromDisplay();
  else if (id === 'ghost') actions.talkToGhost();
}

function drawHotspotIcon(ctx, icon, x, y) {
  ctx.strokeStyle = '#F2C14E';
  ctx.fillStyle = '#F2C14E';
  ctx.lineWidth = 2;
  if (icon === 'cup') {
    ctx.fillRect(x, y + 2, 12, 9);
    ctx.beginPath();
    ctx.arc(x + 13, y + 6, 3, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else if (icon === 'key') {
    ctx.beginPath();
    ctx.arc(x + 4, y + 6, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 6);
    ctx.lineTo(x + 16, y + 6);
    ctx.stroke();
  } else if (icon === 'note') {
    ctx.beginPath();
    ctx.arc(x + 4, y + 11, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 6, y, 2, 11);
  } else if (icon === 'cake') {
    ctx.fillRect(x, y + 6, 14, 7);
    ctx.fillRect(x + 3, y + 2, 8, 4);
  } else {
    // talk: balon bicara.
    ctx.beginPath();
    ctx.arc(x + 7, y + 6, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 12);
    ctx.lineTo(x + 2, y + 17);
    ctx.lineTo(x + 8, y + 13);
    ctx.stroke();
  }
}

// Outline tipis permanen di semua hotspot (terbaca "usable" tanpa hover, §8),
// outline tebal + chip label saat hover / fokus keyboard (§5.3).
export function drawHotspotHints(ctx, state) {
  for (const hotspot of HOTSPOTS) {
    const r = hotspot.rect;
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
  }
  const active = state.hovered || (state.focusedIndex >= 0 ? HOTSPOTS[state.focusedIndex] : null);
  if (!active) return;
  const r = active.rect;
  ctx.strokeStyle = '#F2C14E';
  ctx.lineWidth = 3;
  if (state.focusedIndex >= 0 && state.hovered !== active) {
    ctx.setLineDash([8, 5]);
  }
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.setLineDash([]);
  // Chip label mengikuti mouse (hover) atau di bawah hotspot (fokus keyboard).
  const chipX = state.hovered ? state.mouse.x + 16 : r.x;
  const chipY = state.hovered ? state.mouse.y + 18 : r.y + r.h + 8;
  ctx.font = '16px system-ui, sans-serif';
  const labelWidth = ctx.measureText(active.label).width + 34;
  ctx.fillStyle = 'rgba(30, 18, 11, 0.9)';
  ctx.fillRect(chipX, chipY, labelWidth, 28);
  drawHotspotIcon(ctx, active.icon, chipX + 8, chipY + 7);
  ctx.fillStyle = '#F2C14E';
  ctx.fillText(active.label, chipX + 28, chipY + 19);
}
