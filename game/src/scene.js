// Kopi Terakhir Mbah Sastro — lukis warung kopi (semua gambar prosedural Canvas 2D).
// Denah + koordinat mengikuti DESIGN §1.3; palet 17 hex DESIGN §2.1.
// Tidak ada gambar raster, tidak ada font eksternal, tidak ada network.

export const MAIN_LAGI_RECT = { x: 540, y: 470, w: 200, h: 48 };
export const NEXT_NIGHT_RECT = { x: 500, y: 470, w: 280, h: 48 };

const PALETTE = {
  charcoal: '#2A1A10',
  kitchenDark: '#120A06',
  woodDark: '#4A2C17',
  woodMid: '#6B4226',
  woodLight: '#8B5A2B',
  brass: '#C68A3C',
  lampYellow: '#D9A441',
  light: '#F2C14E',
  brick: '#A63A2E',
  coffee: '#3E2723',
  creamPaper: '#E8D9B0',
  creamText: '#F5EFE0',
  panelDark: '#1E120B',
  ghostPale: '#BFE3E0',
  ghostBright: '#9FD8D2',
  ghostLine: '#5A8A86',
  skin: '#E8B98A',
  apron: '#7B4B2A',
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWallAndFloor(ctx) {
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(0, 0, 1280, 380);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 300, 1280, 80);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 380, 1280, 180);
  ctx.strokeStyle = PALETTE.charcoal;
  ctx.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 380);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
}

function drawLamp(ctx, frame) {
  const flicker = 0.16 + 0.03 * Math.sin(frame * 0.05);
  const glow = ctx.createRadialGradient(640, 178, 10, 640, 178, 200);
  glow.addColorStop(0, `rgba(242, 193, 78, ${flicker + 0.1})`);
  glow.addColorStop(1, 'rgba(242, 193, 78, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(440, 0, 400, 380);
  ctx.fillStyle = PALETTE.charcoal;
  ctx.fillRect(638, 0, 4, 130);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(595, 130);
  ctx.lineTo(685, 130);
  ctx.lineTo(670, 175);
  ctx.lineTo(610, 175);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.light;
  ctx.beginPath();
  ctx.arc(640, 178, 10, 0, Math.PI * 2);
  ctx.fill();
}

function drawDisplayCase(ctx) {
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(70, 100, 230, 200);
  ctx.fillStyle = 'rgba(232, 217, 176, 0.25)';
  ctx.fillRect(78, 108, 214, 184);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(78, 170, 214, 8);
  ctx.fillRect(78, 235, 214, 8);
  // Rak atas: 3 pisang goreng + 2 kue lapis. Rak bawah: sama.
  const shelves = [150, 215];
  for (const shelfY of shelves) {
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = PALETTE.lampYellow;
      ctx.beginPath();
      ctx.ellipse(105 + i * 32, shelfY, 13, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 2; i += 1) {
      ctx.fillStyle = PALETTE.brick;
      ctx.fillRect(205 + i * 36, shelfY - 12, 30, 12);
      ctx.fillStyle = PALETTE.creamPaper;
      ctx.fillRect(205 + i * 36, shelfY - 6, 30, 4);
    }
  }
}

function drawKitchenDoor(ctx) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1140, 120, 110, 300);
  ctx.fillStyle = PALETTE.kitchenDark;
  ctx.fillRect(1150, 130, 90, 280);
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.moveTo(1240, 130);
  ctx.lineTo(1240, 410);
  ctx.lineTo(1215, 410);
  ctx.closePath();
  ctx.fill();
}

function drawCounter(ctx) {
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(60, 420, 1160, 120);
  ctx.fillStyle = PALETTE.lampYellow;
  ctx.fillRect(60, 420, 1160, 3);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(60, 432, 1160, 108);
}

export function drawSteam(ctx, frame, rng) {
  ctx.fillStyle = 'rgba(232, 217, 176, 0.5)';
  for (let i = 0; i < 6; i += 1) {
    const baseX = 560 + i * 16 + (rng() - 0.5) * 10;
    const y = 295 - ((frame * 0.7 + i * 23) % 95);
    const wobble = Math.sin((frame + i * 40) * 0.06) * 6;
    ctx.beginPath();
    ctx.ellipse(baseX + wobble, y, 7, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStove(ctx, frame, rng) {
  ctx.fillStyle = PALETTE.charcoal;
  ctx.fillRect(520, 330, 160, 90);
  // Api: tiga lidah, tinggi berdenyut dari frame counter.
  for (let i = 0; i < 3; i += 1) {
    const height = 22 + 6 * Math.sin(frame * 0.15 + i * 2);
    ctx.fillStyle = i === 1 ? PALETTE.light : PALETTE.brick;
    ctx.beginPath();
    ctx.moveTo(545 + i * 35, 360);
    ctx.lineTo(560 + i * 35, 360 - height);
    ctx.lineTo(575 + i * 35, 360);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.coffee;
  ctx.fillRect(545, 295, 110, 40);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(545, 295, 110, 6);
  drawSteam(ctx, frame, rng);
}

function drawRadio(ctx, state, frame) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(990, 335, 120, 85);
  ctx.fillStyle = PALETTE.lampYellow;
  ctx.beginPath();
  ctx.arc(1015, 360, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1045, 360, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.creamPaper;
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1075, 355 + i * 10);
    ctx.lineTo(1100, 355 + i * 10);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1095, 335);
  ctx.lineTo(1080, 300);
  ctx.stroke();
  if (state.radioOn) {
    ctx.fillStyle = PALETTE.light;
    ctx.font = '20px Georgia, serif';
    const bob = Math.sin(frame * 0.1) * 3;
    ctx.fillText('♪', 1010, 315 + bob);
    ctx.fillText('♪', 1050, 305 - bob);
  }
}

function drawDrawer(ctx, state) {
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(150, 445, 170, 70);
  ctx.strokeStyle = PALETTE.charcoal;
  ctx.lineWidth = 3;
  ctx.strokeRect(150, 445, 170, 70);
  ctx.fillStyle = PALETTE.lampYellow;
  ctx.beginPath();
  ctx.arc(235, 480, 8, 0, Math.PI * 2);
  ctx.fill();
  if (state.drawerOpen) {
    ctx.fillStyle = PALETTE.creamPaper;
    ctx.fillRect(170, 380, 130, 60);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(170, 380, 130, 60);
    ctx.fillStyle = PALETTE.charcoal;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Kopi Sastro', 180, 402);
    ctx.fillText('2 sendok...', 180, 420);
  }
}

export function drawRara(ctx, state) {
  const glance = state.raraGlance || 0;
  const headX = 360 + glance;
  // Badan + celemek batik.
  ctx.fillStyle = PALETTE.apron;
  ctx.fillRect(300 + glance * 0.5, 240, 125, 180);
  ctx.fillStyle = PALETTE.lampYellow;
  const dots = [[320, 280], [350, 320], [390, 280], [330, 370], [380, 380], [410, 330]];
  for (const [dx, dy] of dots) {
    ctx.beginPath();
    ctx.arc(dx + glance * 0.5, dy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Kepala + sanggul.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(headX, 195, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.charcoal;
  ctx.beginPath();
  ctx.arc(headX, 155, 18, 0, Math.PI * 2);
  ctx.fill();
  // Mata + senyum.
  ctx.fillStyle = PALETTE.charcoal;
  ctx.beginPath();
  ctx.arc(headX - 15, 192, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(headX + 15, 192, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.charcoal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(headX, 208, 12, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

export function drawGhost(ctx, state) {
  if (state.phase === 'wrongNight') return;
  const warm = state.memory.warmEnding;
  const alpha = warm ? 0.75 : 0.55;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PALETTE.ghostPale;
  ctx.fillRect(855, 250, 130, 170);
  ctx.beginPath();
  ctx.arc(920, 205, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ghostBright;
  ctx.beginPath();
  ctx.arc(920, 172, 40, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.ghostLine;
  ctx.lineWidth = 3;
  ctx.strokeRect(855, 250, 130, 170);
  ctx.beginPath();
  ctx.arc(920, 205, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ghostLine;
  ctx.beginPath();
  ctx.arc(906, 200, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(934, 200, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ghostLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (warm) {
    ctx.arc(920, 212, 12, 0.15 * Math.PI, 0.85 * Math.PI);
  } else {
    ctx.moveTo(910, 220);
    ctx.lineTo(930, 220);
  }
  ctx.stroke();
}

function drawServedCup(ctx, state) {
  if (!state.served) return;
  ctx.fillStyle = PALETTE.creamPaper;
  ctx.fillRect(860, 350, 40, 26);
  ctx.fillStyle = PALETTE.coffee;
  ctx.fillRect(864, 354, 32, 18);
  ctx.strokeStyle = PALETTE.creamPaper;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(902, 362, 8, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232, 217, 176, 0.5)';
  ctx.beginPath();
  ctx.ellipse(880, 330, 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTitleAndChip(ctx, state) {
  ctx.fillStyle = PALETTE.creamPaper;
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('KOPI TERAKHIR MBAH SASTRO', 24, 30);
  ctx.fillStyle = 'rgba(30, 18, 11, 0.8)';
  ctx.fillRect(1060, 16, 180, 32);
  ctx.fillStyle = PALETTE.light;
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Malam ke-${state.memory.night}`, 1150, 38);
  ctx.textAlign = 'left';
}

function drawWarmEnd(ctx) {
  ctx.fillStyle = PALETTE.light;
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TAMAT — Kopi Terakhir Mbah Sastro', 640, 100);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.brick;
  roundRect(ctx, MAIN_LAGI_RECT.x, MAIN_LAGI_RECT.y, MAIN_LAGI_RECT.w, MAIN_LAGI_RECT.h, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.creamText;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Main lagi', 640, MAIN_LAGI_RECT.y + 31);
  ctx.textAlign = 'left';
}

function drawWrongNightButton(ctx) {
  ctx.fillStyle = PALETTE.brick;
  roundRect(ctx, NEXT_NIGHT_RECT.x, NEXT_NIGHT_RECT.y, NEXT_NIGHT_RECT.w, NEXT_NIGHT_RECT.h, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.creamText;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Malam berikutnya', 640, NEXT_NIGHT_RECT.y + 31);
  ctx.textAlign = 'left';
}

export function drawScene(ctx, state, rng) {
  drawWallAndFloor(ctx);
  drawLamp(ctx, state.frame);
  drawDisplayCase(ctx);
  drawKitchenDoor(ctx);
  drawCounter(ctx);
  drawStove(ctx, state.frame, rng);
  drawRadio(ctx, state, state.frame);
  drawDrawer(ctx, state);
  drawRara(ctx, state);
  drawGhost(ctx, state);
  drawServedCup(ctx, state);
  drawTitleAndChip(ctx, state);
  if (state.phase === 'warmEnd') drawWarmEnd(ctx);
  if (state.phase === 'wrongNight') drawWrongNightButton(ctx);
}

export function drawRecipeCard(ctx) {
  ctx.fillStyle = 'rgba(18, 10, 6, 0.5)';
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = PALETTE.creamPaper;
  ctx.fillRect(440, 180, 400, 160);
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 3;
  ctx.strokeRect(440, 180, 400, 160);
  ctx.fillStyle = PALETTE.charcoal;
  ctx.font = '22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Kopi Sastro: 2 sendok kopi,', 640, 235);
  ctx.fillText('tanpa gula, air baru mendidih.', 640, 268);
  ctx.fillText('— Ayah', 640, 305);
  ctx.textAlign = 'left';
}
