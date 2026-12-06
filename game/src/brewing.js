// Kopi Terakhir Mbah Sastro — puzzle seduh: panel + state machine DESIGN §3.
// BENAR = 2 sendok + tanpa gula + air mendidih. Default panel SALAH (sengaja).

export const BREW_CORRECT = { spoons: 2, sugar: false, water: 'boiling' };
export const BREW_DEFAULT = { spoons: 1, sugar: true, water: 'cold' };

export const BREW_PANEL_RECT = { x: 390, y: 130, w: 500, h: 380 };

const ROWS = [
  {
    kind: 'spoons', label: 'Sendok kopi', y: 203,
    options: [
      { value: 1, label: '1 sendok', rect: { x: 560, y: 203, w: 110, h: 44 } },
      { value: 2, label: '2 sendok', rect: { x: 700, y: 203, w: 110, h: 44 } },
    ],
  },
  {
    kind: 'sugar', label: 'Gula', y: 273,
    options: [
      { value: true, label: 'Pakai gula', rect: { x: 560, y: 273, w: 110, h: 44 } },
      { value: false, label: 'Tanpa gula', rect: { x: 700, y: 273, w: 110, h: 44 } },
    ],
  },
  {
    kind: 'water', label: 'Air', y: 343,
    options: [
      { value: 'cold', label: 'Air dingin', rect: { x: 560, y: 343, w: 110, h: 44 } },
      { value: 'boiling', label: 'Air mendidih', rect: { x: 700, y: 343, w: 110, h: 44 } },
    ],
  },
];

const SERVE_RECT = { x: 540, y: 425, w: 200, h: 48 };

export function createBrew() {
  return { spoons: BREW_DEFAULT.spoons, sugar: BREW_DEFAULT.sugar, water: BREW_DEFAULT.water };
}

export function setBrewChoice(brew, kind, value) {
  brew[kind] = value;
}

// Nilai kombinasi: benar, atau satu kesalahan (prioritas gula → sendok → air).
export function serveCoffee(brew) {
  if (brew.spoons === BREW_CORRECT.spoons && brew.sugar === BREW_CORRECT.sugar && brew.water === BREW_CORRECT.water) {
    return { correct: true, mistake: null };
  }
  if (brew.sugar !== BREW_CORRECT.sugar) return { correct: false, mistake: 'sugar' };
  if (brew.spoons !== BREW_CORRECT.spoons) return { correct: false, mistake: 'spoons' };
  return { correct: false, mistake: 'water' };
}

// Hit-test klik di dalam panel: kembalikan {kind, value}, 'serve', atau null.
export function brewButtonAt(x, y, brew) {
  for (const row of ROWS) {
    for (const option of row.options) {
      const r = option.rect;
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        return { kind: row.kind, value: option.value };
      }
    }
  }
  if (x >= SERVE_RECT.x && x < SERVE_RECT.x + SERVE_RECT.w && y >= SERVE_RECT.y && y < SERVE_RECT.y + SERVE_RECT.h) {
    return 'serve';
  }
  return null;
}

function drawBrewButton(ctx, rect, label, selected) {
  ctx.fillStyle = selected ? '#D9A441' : '#4A2C17';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeStyle = '#2A1A10';
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  ctx.fillStyle = selected ? '#2A1A10' : '#E8D9B0';
  ctx.font = '18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 29);
  ctx.textAlign = 'left';
}

export function drawBrewPanel(ctx, brew) {
  ctx.fillStyle = 'rgba(18, 10, 6, 0.5)';
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = '#2A1A10';
  ctx.fillRect(BREW_PANEL_RECT.x, BREW_PANEL_RECT.y, BREW_PANEL_RECT.w, BREW_PANEL_RECT.h);
  ctx.strokeStyle = '#D9A441';
  ctx.lineWidth = 3;
  ctx.strokeRect(BREW_PANEL_RECT.x, BREW_PANEL_RECT.y, BREW_PANEL_RECT.w, BREW_PANEL_RECT.h);
  // Ikon cangkir retak kecil di sudut panel: kopi disajikan dalam cangkir ini.
  ctx.fillStyle = '#E8D9B0';
  ctx.fillRect(410, 148, 26, 18);
  ctx.fillStyle = '#3E2723';
  ctx.fillRect(413, 151, 20, 12);
  ctx.fillStyle = '#F2C14E';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEDUH KOPI MBAH SASTRO', 640, 168);
  ctx.textAlign = 'left';
  for (const row of ROWS) {
    ctx.fillStyle = '#E8D9B0';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(row.label, 420, row.y + 28);
    for (const option of row.options) {
      drawBrewButton(ctx, option.rect, option.label, brew[row.kind] === option.value);
    }
  }
  ctx.fillStyle = '#A63A2E';
  ctx.fillRect(SERVE_RECT.x, SERVE_RECT.y, SERVE_RECT.w, SERVE_RECT.h);
  ctx.fillStyle = '#F5EFE0';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sajikan', 640, SERVE_RECT.y + 31);
  ctx.fillStyle = '#E8D9B0';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Esc: batal — petunjuknya ada di laci, radio, dan ucapan Mbah Sastro.', 640, 492);
  ctx.textAlign = 'left';
}
