// Kopi Terakhir Mbah Sastro — boot, game loop, input wiring.
// Satu scene warung kopi: Rara menyeduh kopi untuk arwah Mbah Sastro.
// Semua state hidup di satu objek `state`; tiap modul hanya menerima state itu.

import { drawScene, drawRecipeCard, MAIN_LAGI_RECT, NEXT_NIGHT_RECT } from './scene.js';
import {
  DIALOGUE_LINES, showDialogue, queueDialogue, advanceDialogue, drawDialogueBar,
} from './dialogue.js';
import {
  createMemory, recordMistake, ghostGreeting, rememberedWithoutAsking, startNewNight, restartRunMemory,
} from './memory.js';
import {
  BREW_DEFAULT, createBrew, serveCoffee, drawBrewPanel, brewButtonAt, BREW_PANEL_RECT,
} from './brewing.js';
import { drawInventoryStrip, giveDrawerKey, hasDrawerKey, SLOT_RECTS } from './inventory.js';
import { HOTSPOTS, hotspotAt, drawHotspotHints, focusNextHotspot, focusPrevHotspot, activateHotspot } from './hotspots.js';
import {
  ensureAudio, playClick, playBrewBubble, playGhostChime, playRadioSong, stopRadioSong, toggleMute, isMuted,
} from './audio.js';
import { applyShot } from './shots.js';

const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;
const DIALOGUE_BAR_RECT = { x: 0, y: 560, w: 1280, h: 80 };

// mulberry32: satu-satunya sumber acak game ini, selalu dari seed yang sama.
export function createSeededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createState(seed) {
  return {
    seed,
    frame: 0,
    shotMode: false,
    phase: 'explore', // explore | brewing | wrongNight | warmEnd
    memory: createMemory(),
    brew: createBrew(),
    dialogue: { speaker: 'MBAH SASTRO', text: DIALOGUE_LINES.M1, queue: [] },
    cupSelected: true,
    hasKey: false,
    drawerOpen: false,
    recipeCardOpen: false,
    radioOn: false,
    served: false,
    hovered: null,
    focusedIndex: -1,
    mouse: { x: 0, y: 0, inside: false },
    raraGlance: 0,
    contextHint: 'Klik kompor untuk menyeduh — atau bicara dengan Mbah Sastro.',
    muted: false,
  };
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

// ---- aksi hotspot: main yang tahu cara memanggil tiap modul ----

function buildHotspotActions(state) {
  return {
    openBrewPanel() {
      state.phase = 'brewing';
      state.contextHint = 'Pilih sendok, gula, dan air — lalu tekan Sajikan.';
      playClick();
    },
    openDrawer() {
      if (!hasDrawerKey(state)) {
        showDialogue(state, 'RARA', 'Terkunci. Butuh kunci.');
        state.contextHint = 'Laci terkunci — kuncinya pasti di sekitar sini. Coba etalase.';
        playClick();
        return;
      }
      state.drawerOpen = true;
      state.recipeCardOpen = true;
      state.memory.recipeRead = true;
      showDialogue(state, 'RARA', DIALOGUE_LINES.R2);
      state.contextHint = 'Resep ayah sudah dibaca — seduh di kompor.';
      playClick();
    },
    toggleRadio() {
      state.radioOn = !state.radioOn;
      if (state.radioOn) {
        state.memory.songHeard = true;
        playRadioSong();
        showDialogue(state, 'MBAH SASTRO', DIALOGUE_LINES.M3);
      } else {
        stopRadioSong();
        showDialogue(state, 'RARA', DIALOGUE_LINES.R3);
      }
      playClick();
    },
    takeFromDisplay() {
      if (!state.hasKey) {
        giveDrawerKey(state);
        state.hasKey = true;
        state.contextHint = 'Kunci Laci Resep didapat — sekarang buka laci.';
      }
      showDialogue(state, 'RARA', 'Pisang gorengnya masih hangat.');
      playClick();
    },
    talkToGhost() {
      const lineKey = ghostGreeting(state.memory);
      if (lineKey === 'M2') {
        state.memory.ghostHintHeard = true;
      } else {
        state.memory.askedAgain = true;
      }
      showDialogue(state, 'MBAH SASTRO', DIALOGUE_LINES[lineKey]);
      state.raraGlance = 6;
      playGhostChime();
    },
  };
}

function serveCoffeeNow(state) {
  const result = serveCoffee(state.brew);
  playBrewBubble();
  if (result.correct) {
    state.served = true;
    state.phase = 'warmEnd';
    state.memory.warmEnding = true;
    state.contextHint = 'TAMAT — terima kasih sudah bermain.';
    const lines = [];
    if (rememberedWithoutAsking(state.memory)) {
      lines.push({ speaker: 'MBAH SASTRO', text: DIALOGUE_LINES.M8 });
    }
    lines.push({ speaker: 'MBAH SASTRO', text: DIALOGUE_LINES.M7 });
    lines.push({ speaker: 'RARA', text: DIALOGUE_LINES.R5 });
    const first = lines.shift();
    showDialogue(state, first.speaker, first.text);
    queueDialogue(state, lines);
    playGhostChime();
    return;
  }
  recordMistake(state.memory, result.mistake);
  state.phase = 'wrongNight';
  state.served = false;
  showDialogue(state, 'RARA', DIALOGUE_LINES.R4);
  state.contextHint = 'Mbah Sastro menghilang... klik Malam berikutnya.';
}

function goToNextNight(state) {
  startNewNight(state.memory);
  state.phase = 'explore';
  state.brew = createBrew();
  state.drawerOpen = false;
  state.recipeCardOpen = false;
  state.raraGlance = 0;
  showDialogue(state, 'RARA', DIALOGUE_LINES.R1);
  state.contextHint = 'Malam baru — Mbah Sastro kembali. Ingat kesalahannya kemarin.';
  playGhostChime();
}

function playAgain(state) {
  restartRunMemory(state.memory);
  state.phase = 'explore';
  state.brew = createBrew();
  state.served = false;
  state.drawerOpen = false;
  state.recipeCardOpen = false;
  state.radioOn = false;
  stopRadioSong();
  showDialogue(state, 'MBAH SASTRO', DIALOGUE_LINES.M1);
  state.contextHint = 'Klik kompor untuk menyeduh — atau bicara dengan Mbah Sastro.';
}

// ---- input ----

function canvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (CANVAS_WIDTH / rect.width),
    y: (clientY - rect.top) * (CANVAS_HEIGHT / rect.height),
  };
}

function handleCanvasClick(state, canvas, clientX, clientY) {
  ensureAudio();
  const { x, y } = canvasPoint(canvas, clientX, clientY);

  if (state.recipeCardOpen) {
    state.recipeCardOpen = false;
    return;
  }
  if (state.phase === 'brewing') {
    const hit = brewButtonAt(x, y, state.brew);
    if (hit === 'serve') {
      serveCoffeeNow(state);
      return;
    }
    if (hit) {
      state.brew[hit.kind] = hit.value;
      playClick();
      return;
    }
    if (!pointInRect(x, y, BREW_PANEL_RECT)) {
      state.phase = 'explore';
    }
    return;
  }
  if (state.phase === 'warmEnd') {
    if (pointInRect(x, y, MAIN_LAGI_RECT)) {
      playAgain(state);
      return;
    }
    if (pointInRect(x, y, DIALOGUE_BAR_RECT)) advanceDialogue(state);
    return;
  }
  if (state.phase === 'wrongNight') {
    if (pointInRect(x, y, NEXT_NIGHT_RECT)) {
      goToNextNight(state);
      return;
    }
    if (pointInRect(x, y, DIALOGUE_BAR_RECT)) advanceDialogue(state);
    return;
  }

  // Tombol speaker kecil di inventory strip (1220, 656, 32, 32).
  if (pointInRect(x, y, { x: 1220, y: 656, w: 32, h: 32 })) {
    state.muted = toggleMute();
    return;
  }

  // Inventory: klik slot memilih objek.
  for (let i = 0; i < SLOT_RECTS.length; i += 1) {
    if (pointInRect(x, y, SLOT_RECTS[i])) {
      if (i === 0) state.cupSelected = true;
      if (i === 1 && state.hasKey) state.cupSelected = false;
      playClick();
      return;
    }
  }

  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    state.raraGlance = hotspot.rect.x + hotspot.rect.w / 2 > 640 ? 6 : -4;
    activateHotspot(state, hotspot.id, buildHotspotActions(state));
    return;
  }
  if (pointInRect(x, y, DIALOGUE_BAR_RECT)) advanceDialogue(state);
}

function handleKeyDown(state, event) {
  ensureAudio();
  const key = event.key;
  if (key >= '1' && key <= '5') {
    state.focusedIndex = Number(key) - 1;
    return;
  }
  if (key === 'Tab') {
    event.preventDefault();
    state.focusedIndex = event.shiftKey
      ? focusPrevHotspot(state.focusedIndex)
      : focusNextHotspot(state.focusedIndex);
    return;
  }
  if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (state.phase === 'brewing') {
      serveCoffeeNow(state);
      return;
    }
    if (state.focusedIndex >= 0 && state.phase === 'explore') {
      const hotspot = HOTSPOTS[state.focusedIndex];
      state.raraGlance = hotspot.rect.x + hotspot.rect.w / 2 > 640 ? 6 : -4;
      activateHotspot(state, hotspot.id, buildHotspotActions(state));
    } else {
      advanceDialogue(state);
    }
    return;
  }
  if (key === 'Escape') {
    if (state.phase === 'brewing') state.phase = 'explore';
    else if (state.recipeCardOpen) state.recipeCardOpen = false;
    return;
  }
  if (key === 'm' || key === 'M') {
    state.muted = toggleMute();
  }
}

// ---- boot + loop ----

export function startGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seedText = params.get('seed');
  const seed = seedText === null || seedText === '' ? 1 : Number(seedText) || 1;
  const state = createState(seed);
  const shot = params.get('shot');
  if (shot) applyShot(state, shot);

  canvas.addEventListener('click', (event) => {
    handleCanvasClick(state, canvas, event.clientX, event.clientY);
  });
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPoint(canvas, event.clientX, event.clientY);
    state.mouse = { x, y, inside: true };
    state.hovered = state.phase === 'explore' ? hotspotAt(x, y) : null;
    canvas.style.cursor = state.hovered ? 'pointer' : 'default';
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    state.hovered = null;
    canvas.style.cursor = 'default';
  });
  window.addEventListener('keydown', (event) => handleKeyDown(state, event));

  function gameLoop() {
    if (state.shotMode) {
      state.frame = 90;
    } else {
      state.frame += 1;
    }
    const rng = createSeededRandom(state.seed);
    drawScene(ctx, state, rng);
    if (state.phase === 'brewing') drawBrewPanel(ctx, state.brew);
    if (state.recipeCardOpen) drawRecipeCard(ctx);
    drawDialogueBar(ctx, state);
    drawInventoryStrip(ctx, state);
    if (state.phase === 'explore' || state.phase === 'warmEnd' || state.phase === 'wrongNight') {
      drawHotspotHints(ctx, state);
    }
    requestAnimationFrame(gameLoop);
  }
  requestAnimationFrame(gameLoop);
  return state;
}

startGame();
