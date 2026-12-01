// Kebun Senja — shots.js
// Staging deterministik untuk screenshot (?shot=<nama>&seed=<N>): menyusun state
// dunia persis seperti yang diminta brief, lalu main.js me-render 2x dan
// menandai window.__shotReady supaya driver screenshot tahu kapan memotret.

import { CROP_ORDER, CROPS } from './config.js';
import { plotAt } from './world.js';

function tillAll(world) {
  for (const plot of world.plots) {
    plot.tilled = true;
    plot.moisture = 30;
  }
}

function plantAt(world, col, row, crop, growth, moisture = 70) {
  const plot = plotAt(world, col, row);
  if (!plot) return;
  plot.tilled = true;
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
}

// Susun state untuk satu nama shot. Mengembalikan posisi kursor (atau null).
export function applyShot(world, name, mouse) {
  world.started = true;
  world.paused = false;
  world.night = false;
  if (name === 'start') {
    // Kebun awal: bedeng dicangkul rapi, panel benih + inventaris kosong, Semi Hari 1.
    tillAll(world);
    world.tool = 'hoe';
    world.crop = 'tomat';
    world.seasonIndex = 0;
    world.day = 1;
    world.dayCount = 1;
    world.weather = 'Cerah';
    // Kursor diparkir di area bantuan supaya tidak menyorot petak.
    mouse.x = 640;
    mouse.y = 660;
    return null;
  }
  if (name === 'play') {
    // Tanaman tahap 0–3 campur, kursor pegang gembor, kelembapan terlihat.
    tillAll(world);
    const layout = [
      [0, 0, 'tomat', 0], [1, 0, 'wortel', 1], [2, 0, 'labu', 2], [3, 0, 'bunga', 3],
      [4, 0, 'tomat', 2], [5, 0, 'wortel', 3], [6, 0, 'labu', 0], [7, 0, 'bunga', 1],
      [0, 1, 'wortel', 2], [1, 1, 'tomat', 3], [2, 1, 'bunga', 0], [3, 1, 'labu', 1],
      [4, 1, 'wortel', 0], [5, 1, 'tomat', 1], [6, 1, 'bunga', 2], [7, 1, 'labu', 3],
      [0, 2, 'labu', 3], [1, 2, 'bunga', 2], [2, 2, 'tomat', 0], [3, 2, 'wortel', 1],
    ];
    for (const [col, row, crop, stage] of layout) {
      // Tahap s butuh progres p di [(s/3), ((s+1)/3)): pakai titik tengah
      // tiap rentang supaya tahap yang diminta benar-benar tergambar.
      const days = CROPS[crop].days;
      const growth = stage === 3 ? days : ((stage + 0.5) / 3) * days;
      plantAt(world, col, row, crop, growth, 40 + stage * 20);
    }
    world.tool = 'water';
    world.crop = 'wortel';
    world.seasonIndex = 0;
    world.day = 2;
    world.dayCount = 2;
    world.weather = 'Cerah';
    mouse.x = 36 + 2 * 84 + 38;
    mouse.y = 84 + 1 * 84 + 38;
    return mouse;
  }
  if (name === 'harvest') {
    // Tanaman matang, inventaris panen penuh, koin naik, kalender Panas.
    tillAll(world);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        const crop = CROP_ORDER[(c + r) % CROP_ORDER.length];
        plantAt(world, c, r, crop, CROPS[crop].days, 50);
      }
    }
    world.harvest = { tomat: 6, wortel: 8, labu: 4, bunga: 5 };
    world.totalHarvested = 23;
    world.coins = 86;
    world.totalEarned = 74;
    world.tool = 'harvest';
    world.crop = 'tomat';
    world.seasonIndex = 1; // Panas
    world.day = 4;
    world.dayCount = 11;
    world.weather = 'Cerah';
    mouse.x = 640;
    mouse.y = 660;
    return null;
  }
  if (name === 'season') {
    // Musim Gugur: palet langit berubah, lapak pasar + stok benih penuh.
    tillAll(world);
    plantAt(world, 0, 0, 'wortel', 1.4, 60);
    plantAt(world, 1, 0, 'bunga', 2.2, 60);
    plantAt(world, 2, 0, 'wortel', 0.5, 55);
    plantAt(world, 3, 0, 'bunga', 3, 50);
    plantAt(world, 0, 1, 'tomat', 2.8, 45);
    plantAt(world, 1, 1, 'labu', 3.5, 45);
    world.harvest = { tomat: 3, wortel: 5, labu: 2, bunga: 4 };
    world.totalHarvested = 14;
    world.seeds = { tomat: 8, wortel: 10, labu: 6, bunga: 7 };
    world.coins = 54;
    world.tool = 'seed';
    world.crop = 'labu';
    world.seasonIndex = 2; // Gugur
    world.day = 6;
    world.dayCount = 20;
    world.weather = 'Berawan';
    mouse.x = 640;
    mouse.y = 660;
    return null;
  }
  return null;
}
