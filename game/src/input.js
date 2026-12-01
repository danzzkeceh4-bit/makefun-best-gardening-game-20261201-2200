// Kebun Senja — input.js
// Mouse + keyboard. Hit-test memakai LAYOUT dan GRID yang sama dengan render.js,
// jadi klik di layar selalu mengenai tombol/petak yang digambar.
// Suara: oscillator WebAudio kecil, tanpa file audio.

import { GRID, TOOLS, CROP_ORDER, LAYOUT } from './config.js';
import { useTool, sellAll, buySeed, startNight } from './world.js';

let audioCtx = null;

export function beep(world, freq, dur = 0.08, type = 'sine', vol = 0.12) {
  if (world.muted) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = vol;
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {
    // Audio tidak tersedia: main tetap jalan tanpa suara.
  }
}

function inRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function gridCell(px, py) {
  const col = Math.floor((px - GRID.x) / (GRID.plot + GRID.gap));
  const row = Math.floor((py - GRID.y) / (GRID.plot + GRID.gap));
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
  const lx = px - (GRID.x + col * (GRID.plot + GRID.gap));
  const ly = py - (GRID.y + row * (GRID.plot + GRID.gap));
  if (lx > GRID.plot || ly > GRID.plot) return null;
  return { col, row };
}

export function attachInput(canvas, world, mouse) {
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    mouse.x = p.x;
    mouse.y = p.y;
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    mouse.x = p.x;
    mouse.y = p.y;
    if (!world.started) {
      world.started = true;
      beep(world, 660, 0.12, 'triangle');
      return;
    }
    if (world.paused) return;

    // Lapak pasar: klik = jual semua panen.
    if (inRect(p.x, p.y, LAYOUT.stall)) {
      const gained = sellAll(world);
      beep(world, gained > 0 ? 880 : 220, 0.12, 'triangle');
      return;
    }

    // Panel benih: klik kotak benih = pilih jenis; klik lagi = beli 1.
    if (inRect(p.x, p.y, LAYOUT.panel)) {
      const relX = p.x - LAYOUT.panel.x - 18;
      const relY = p.y - LAYOUT.panel.y - 42;
      if (relY >= 0 && relY <= 62 && relX >= 0) {
        const idx = Math.floor(relX / 122);
        if (idx >= 0 && idx < CROP_ORDER.length) {
          const id = CROP_ORDER[idx];
          if (world.crop === id) buySeed(world, id);
          else {
            world.crop = id;
            world.tool = 'seed';
            beep(world, 520, 0.06);
          }
          return;
        }
      }
      return;
    }

    // Toolbar alat.
    if (inRect(p.x, p.y, LAYOUT.toolbar)) {
      const relX = p.x - LAYOUT.toolbar.x - 14;
      const relY = p.y - LAYOUT.toolbar.y - 12;
      if (relY >= 0 && relY <= 52 && relX >= 0) {
        const idx = Math.floor(relX / 164);
        if (idx >= 0 && idx < TOOLS.length) {
          world.tool = TOOLS[idx].id;
          beep(world, 440, 0.05);
        }
      }
      return;
    }

    // Tombol aksi: tidur / jual / jeda / bisu.
    if (inRect(p.x, p.y, LAYOUT.actions)) {
      const relX = p.x - LAYOUT.actions.x;
      const relY = p.y - LAYOUT.actions.y - 12;
      if (relY >= 0 && relY <= 52) {
        if (relX >= 14 && relX <= 164) {
          startNight(world);
          beep(world, 330, 0.15, 'sine');
        } else if (relX >= 176 && relX <= 326) {
          const gained = sellAll(world);
          beep(world, gained > 0 ? 880 : 220, 0.12, 'triangle');
        } else if (relX >= 338 && relX <= 408) {
          world.paused = !world.paused;
        } else if (relX >= 420 && relX <= 490) {
          world.muted = !world.muted;
        }
      }
      return;
    }

    // Petak kebun: pakai alat aktif.
    const cell = gridCell(p.x, p.y);
    if (cell) {
      const ok = useTool(world, cell.col, cell.row);
      if (ok) {
        if (world.tool === 'hoe') beep(world, 180, 0.08, 'square', 0.08);
        if (world.tool === 'seed') beep(world, 600, 0.08, 'sine');
        if (world.tool === 'water') beep(world, 900, 0.12, 'sine', 0.07);
        if (world.tool === 'harvest') beep(world, 760, 0.1, 'triangle');
      } else {
        beep(world, 160, 0.06, 'square', 0.05);
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    // Spasi / panah tidak boleh menggeser halaman saat main.
    if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
    if (!world.started) {
      if (e.key === 'Enter' || e.key === ' ') world.started = true;
      return;
    }
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '4') {
      world.tool = TOOLS[Number(k) - 1].id;
      beep(world, 440, 0.05);
    } else if (k === 'q' || k === 'e') {
      const i = CROP_ORDER.indexOf(world.crop);
      const next = (i + (k === 'q' ? CROP_ORDER.length - 1 : 1)) % CROP_ORDER.length;
      world.crop = CROP_ORDER[next];
      world.tool = 'seed';
    } else if (k === 'n') {
      startNight(world);
      beep(world, 330, 0.15, 'sine');
    } else if (k === 'j') {
      const gained = sellAll(world);
      beep(world, gained > 0 ? 880 : 220, 0.12, 'triangle');
    } else if (k === 'p' || k === 'escape') {
      world.paused = !world.paused;
    } else if (k === 'm') {
      world.muted = !world.muted;
    }
  });
}
