// Kebun Senja — world.js
// State kebun + semua aturan main: olah tanah, tanam, siram, tumbuh per hari,
// panen, jual di lapak, beli benih, kalender 4 musim, cuaca, dan skor.
// Tidak menggambar apa pun dan tidak membaca input — murni logika.

import { CROPS, CROP_ORDER, SEASONS, WEATHERS, START, GRID, WATER_GAIN, DAY_SECONDS } from './config.js';
import { mulberry32, pick } from './random.js';

export function createWorld(seed = 20261201) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let r = 0; r < GRID.rows; r++) {
    for (let c = 0; c < GRID.cols; c++) {
      plots.push({ row: r, col: c, tilled: false, crop: null, growth: 0, moisture: 0 });
    }
  }
  return {
    seed,
    rng,
    plots,
    coins: START.coins,
    seeds: { ...START.seeds },
    harvest: { tomat: 0, wortel: 0, labu: 0, bunga: 0 },
    totalHarvested: 0,
    totalEarned: 0,
    day: 1, // hari dalam musim (1..7)
    seasonIndex: 0, // 0 Semi, 1 Panas, 2 Gugur, 3 Dingin
    dayCount: 1, // hari absolut sejak mulai
    weather: 'Cerah',
    dayTimer: 0, // detik sejak hari dimulai
    night: false, // true selama transisi malam singkat
    nightTimer: 0,
    tool: 'hoe',
    crop: 'tomat',
    muted: false,
    paused: false,
    started: false, // false = layar judul
    toast: '',
    toastTimer: 0,
    best: 0,
  };
}

export function seasonOf(world) {
  return SEASONS[world.seasonIndex];
}

export function plotAt(world, col, row) {
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
  return world.plots[row * GRID.cols + col];
}

// Tahap tumbuh 0..3 dari progres growth (0..days). -1 = tidak ada tanaman.
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const days = CROPS[plot.crop].days;
  const p = Math.min(1, plot.growth / days);
  if (p >= 1) return 3;
  if (p >= 0.66) return 2;
  if (p >= 0.33) return 1;
  return 0;
}

export function isMature(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].days;
}

function say(world, text) {
  world.toast = text;
  world.toastTimer = 3;
}

// --- Aksi alat ---------------------------------------------------------------

export function useTool(world, col, row) {
  const plot = plotAt(world, col, row);
  if (!plot || world.night || world.paused) return false;
  if (world.tool === 'hoe') {
    if (plot.crop) { say(world, 'Sudah ada tanaman — panen dulu.'); return false; }
    if (plot.tilled) { say(world, 'Tanah ini sudah dicangkul.'); return false; }
    plot.tilled = true;
    plot.moisture = 20;
    say(world, 'Tanah dicangkul, siap ditanam.');
    return true;
  }
  if (world.tool === 'seed') {
    if (!plot.tilled) { say(world, 'Cangkul dulu sebelum menanam.'); return false; }
    if (plot.crop) { say(world, 'Petak ini sudah ditanami.'); return false; }
    if (world.seeds[world.crop] <= 0) { say(world, `Benih ${CROPS[world.crop].name} habis — beli di lapak.`); return false; }
    world.seeds[world.crop]--;
    plot.crop = world.crop;
    plot.growth = 0;
    plot.moisture = Math.max(plot.moisture, 30);
    say(world, `${CROPS[world.crop].name} ditanam. Siram supaya tumbuh.`);
    return true;
  }
  if (world.tool === 'water') {
    if (!plot.tilled) { say(world, 'Tidak ada yang disiram di sini.'); return false; }
    if (plot.moisture >= 100) { say(world, 'Tanah sudah basah kuyup.'); return false; }
    plot.moisture = Math.min(100, plot.moisture + WATER_GAIN);
    say(world, plot.crop ? 'Disiram — tanaman senang.' : 'Tanah disiram.');
    return true;
  }
  if (world.tool === 'harvest') {
    if (!plot.crop) { say(world, 'Tidak ada tanaman di sini.'); return false; }
    if (!isMature(plot)) { say(world, `${CROPS[plot.crop].name} belum matang — tunggu tahap 3.`); return false; }
    const harvestedId = plot.crop;
    world.harvest[harvestedId]++;
    world.totalHarvested++;
    plot.crop = null;
    plot.growth = 0;
    plot.moisture = 40;
    say(world, `${CROPS[harvestedId].name} dipanen!`);
    return true;
  }
  return false;
}

// --- Pasar -------------------------------------------------------------------

export function sellAll(world) {
  let gained = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    gained += world.harvest[id] * CROPS[id].sellPrice;
    count += world.harvest[id];
    world.harvest[id] = 0;
  }
  if (count === 0) { say(world, 'Tidak ada panen untuk dijual.'); return 0; }
  world.coins += gained;
  world.totalEarned += gained;
  say(world, `Terjual ${count} panen — +${gained} koin!`);
  return gained;
}

export function buySeed(world, id) {
  const price = CROPS[id].seedPrice;
  if (world.coins < price) { say(world, `Koin kurang — benih ${CROPS[id].name} ${price} koin.`); return false; }
  world.coins -= price;
  world.seeds[id]++;
  say(world, `Beli 1 benih ${CROPS[id].name} (${price} koin).`);
  return true;
}

// --- Waktu: tidur / ganti hari -----------------------------------------------

export function rollWeather(world) {
  world.weather = pick(world.rng, WEATHERS);
  if (world.weather === 'Hujan') {
    for (const plot of world.plots) {
      if (plot.tilled) plot.moisture = Math.min(100, plot.moisture + 40);
    }
  }
}

export function advanceDay(world) {
  const season = seasonOf(world);
  for (const plot of world.plots) {
    if (plot.crop) {
      const canGrow = season.canGrow.includes(plot.crop);
      if (plot.moisture > 0 && canGrow) {
        plot.growth += season.growth;
      }
      plot.moisture = Math.max(0, plot.moisture - season.moistureLoss);
    } else if (plot.tilled) {
      plot.moisture = Math.max(0, plot.moisture - season.moistureLoss);
    }
  }
  world.dayCount++;
  world.day++;
  if (world.day > season.days) {
    world.day = 1;
    world.seasonIndex = (world.seasonIndex + 1) % SEASONS.length;
    say(world, `Musim ${SEASONS[world.seasonIndex].name} tiba!`);
  }
  rollWeather(world);
  world.dayTimer = 0;
  world.night = false;
  world.nightTimer = 0;
}

export function startNight(world) {
  if (world.night) return;
  world.night = true;
  world.nightTimer = 0;
}

// Detik berjalan: timer hari otomatis + malam singkat + toast memudar.
export function tick(world, dt) {
  if (world.toastTimer > 0) world.toastTimer -= dt;
  if (!world.started || world.paused) return;
  if (world.night) {
    world.nightTimer += dt;
    if (world.nightTimer >= 1.2) advanceDay(world);
    return;
  }
  world.dayTimer += dt;
  if (world.dayTimer >= DAY_SECONDS) startNight(world);
}

// Skor: koin + panen + hari. Best disimpan di luar (main.js, localStorage).
export function scoreOf(world) {
  return world.coins + world.totalHarvested * 5 + world.dayCount;
}
