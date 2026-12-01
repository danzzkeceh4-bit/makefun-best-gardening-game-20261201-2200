// Kebun Senja — main.js
// Boot + loop 60fps. Membaca ?shot=<nama>&seed=<N> untuk staging screenshot:
// susun state lewat shots.js, gambar dua frame, lalu tandai window.__shotReady.
// Skor terbaik (koin terbanyak) disimpan di localStorage.

import { VIEW } from './config.js';
import { createWorld, tick } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const BEST_KEY = 'kebun-senja-best-coins';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261201') || 20261201;
const shotName = params.get('shot');

const world = createWorld(seed);
// Diekspos untuk play-test otomatis (CDP): window.__kebunSenja.
window.__kebunSenja = world;
try {
  world.best = Number(window.localStorage.getItem(BEST_KEY) || '0') || 0;
} catch {
  world.best = 0;
}

const mouse = { x: VIEW.w / 2, y: VIEW.h / 2 };
attachInput(canvas, world, mouse);

let shotApplied = false;
let paints = 0;

function frame(now) {
  const dt = 1 / 60;
  if (shotName && !shotApplied) {
    applyShot(world, shotName, mouse);
    shotApplied = true;
  }
  if (!shotName) tick(world, dt);
  render(ctx, world, mouse);
  // Simpan rekor koin.
  if (world.coins > world.best) {
    world.best = world.coins;
    try {
      window.localStorage.setItem(BEST_KEY, String(world.best));
    } catch {
      // localStorage tidak tersedia: rekor hanya di memori sesi ini.
    }
  }
  if (shotName) {
    paints++;
    if (paints >= 2) {
      window.__shotReady = true;
      return; // staging selesai: tidak perlu loop lagi.
    }
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
