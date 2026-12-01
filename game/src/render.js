// Kebun Senja — render.js
// Semua gambar digambar prosedural di canvas 2D: langit senja, bedeng, tanaman
// per tahap tumbuh, lapak pasar, panel benih + panen, kalender musim, toolbar,
// dan gembor di tangan kursor. Tanpa gambar, font, atau aset dari luar.

import { VIEW, GRID, CROPS, CROP_ORDER, SEASONS, TOOLS, LAYOUT } from './config.js';
import { seasonOf, growthStage, isMature } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// --- Langit + matahari + pagar -----------------------------------------------

function drawSky(ctx, world) {
  const season = seasonOf(world);
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, season.skyTop);
  g.addColorStop(0.45, season.skyMid);
  g.addColorStop(1, season.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Matahari senja.
  const sunX = 1180, sunY = 120;
  ctx.fillStyle = 'rgba(255, 214, 120, 0.35)';
  circle(ctx, sunX, sunY, 54);
  ctx.fillStyle = '#ffd678';
  circle(ctx, sunX, sunY, 38);
  // Awan tipis.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  for (const [cx, cy, cw] of [[220, 96, 120], [520, 60, 150], [880, 150, 100]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bukit jauh.
  ctx.fillStyle = 'rgba(70, 52, 90, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.quadraticCurveTo(320, 130, 640, 200);
  ctx.quadraticCurveTo(980, 260, 1280, 180);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // Tanah halaman.
  ctx.fillStyle = '#6d8f57';
  ctx.fillRect(0, 500, VIEW.w, 220);
  ctx.fillStyle = '#5d7f4a';
  ctx.fillRect(0, 500, VIEW.w, 6);
}

// --- Bedeng ------------------------------------------------------------------

function drawPlot(ctx, world, plot) {
  const x = GRID.x + plot.col * (GRID.plot + GRID.gap);
  const y = GRID.y + plot.row * (GRID.plot + GRID.gap);
  const s = GRID.plot;
  const season = seasonOf(world);
  // Petak tanah.
  ctx.fillStyle = plot.tilled ? season.soil : '#4e7a42';
  roundRect(ctx, x, y, s, s, 10);
  ctx.fill();
  if (plot.tilled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 8, y + (s / 4) * i);
      ctx.lineTo(x + s - 8, y + (s / 4) * i);
      ctx.stroke();
    }
  } else {
    // Rumput liar di petak belum diolah.
    ctx.strokeStyle = '#3f7a37';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const gx = x + 12 + i * 13;
      ctx.beginPath();
      ctx.moveTo(gx, y + s - 10);
      ctx.quadraticCurveTo(gx + 3, y + s - 24, gx + 6, y + s - 30);
      ctx.stroke();
    }
  }
  // Kelembapan: titik-titik biru di bawah petak.
  if (plot.tilled) {
    const drops = Math.round(plot.moisture / 25);
    ctx.fillStyle = '#5db7e8';
    for (let i = 0; i < drops; i++) {
      circle(ctx, x + 12 + i * 12, y + s - 8, 3);
    }
  }
  if (plot.crop) drawCrop(ctx, plot, x, y, s);
}

function drawCrop(ctx, plot, x, y, s) {
  const crop = CROPS[plot.crop];
  const stage = growthStage(plot);
  const cx = x + s / 2;
  const base = y + s - 12;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  if (stage === 0) {
    // Benih: dua kecambah kecil.
    ctx.beginPath();
    ctx.moveTo(cx - 6, base);
    ctx.quadraticCurveTo(cx - 10, base - 14, cx - 14, base - 18);
    ctx.moveTo(cx + 6, base);
    ctx.quadraticCurveTo(cx + 10, base - 14, cx + 14, base - 18);
    ctx.stroke();
    ctx.fillStyle = crop.seed;
    circle(ctx, cx, base - 4, 4);
  } else if (stage === 1) {
    // Tunas: batang + dua daun.
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 26);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 10, base - 18, 10, 5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(cx + 10, base - 18, 10, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 2) {
    // Tumbuh: semak hijau, belum berbuah.
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 36);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [lx, ly, r] of [[cx - 14, base - 26, 11], [cx + 14, base - 26, 11], [cx, base - 38, 12]]) {
      circle(ctx, lx, ly, r);
    }
  } else {
    // Matang: semak + buah, berkilau.
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 34);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [lx, ly, r] of [[cx - 15, base - 24, 12], [cx + 15, base - 24, 12], [cx, base - 38, 13]]) {
      circle(ctx, lx, ly, r);
    }
    ctx.fillStyle = crop.fruit;
    if (plot.crop === 'bunga') {
      // Bunga matahari: kelopak kuning + tengah cokelat.
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 14, base - 42 + Math.sin(a) * 14, 8, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a4a21';
      circle(ctx, cx, base - 42, 9);
    } else if (plot.crop === 'wortel') {
      // Wortel: pucuk hijau di atas, ujung oranye terlihat di tanah.
      ctx.fillStyle = crop.leaf;
      for (const [lx, ly] of [[cx - 8, base - 40], [cx + 8, base - 40], [cx, base - 46]]) {
        ctx.beginPath();
        ctx.ellipse(lx, ly, 4, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(cx - 8, base - 6);
      ctx.lineTo(cx + 8, base - 6);
      ctx.lineTo(cx, base + 2);
      ctx.closePath();
      ctx.fill();
    } else {
      circle(ctx, cx - 10, base - 26, 8);
      circle(ctx, cx + 10, base - 22, 8);
      circle(ctx, cx, base - 34, 8);
    }
    if (isMature(plot)) {
      // Kilau "siap panen".
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      circle(ctx, cx - 12, base - 28, 2.5);
      circle(ctx, cx + 8, base - 36, 2.5);
      text(ctx, '✦', cx + 22, base - 44, 16, '#ffe066', 'center', true);
    }
  }
}

// --- Lapak pasar ---------------------------------------------------------------

function drawStall(ctx, world) {
  const { x, y, w, h } = LAYOUT.stall;
  ctx.fillStyle = 'rgba(30, 20, 40, 0.45)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  // Atap bergaris merah-putih (di bawah judul, di atas meja).
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#c94f43' : '#f6ead2';
    const sx = x + 14 + (i * (w - 28)) / 8;
    ctx.beginPath();
    ctx.moveTo(sx, y + 48);
    ctx.lineTo(sx + (w - 28) / 8, y + 48);
    ctx.lineTo(sx + (w - 28) / 8 - 8, y + 86);
    ctx.lineTo(sx - 8, y + 86);
    ctx.closePath();
    ctx.fill();
  }
  // Meja kayu + keranjang hasil panen.
  ctx.fillStyle = '#8a5a30';
  roundRect(ctx, x + 20, y + 120, w - 40, 64, 8);
  ctx.fill();
  ctx.fillStyle = '#6e4423';
  ctx.fillRect(x + 20, y + 120, w - 40, 10);
  const total = CROP_ORDER.reduce((n, id) => n + world.harvest[id], 0);
  const crates = CROP_ORDER.filter((id) => world.harvest[id] > 0);
  if (crates.length === 0) {
    text(ctx, 'Keranjang masih kosong — panen dulu,', x + w / 2, y + 148, 17, '#f6ead2', 'center');
    text(ctx, 'lalu jual di sini (klik lapak / tekan J).', x + w / 2, y + 172, 17, '#f6ead2', 'center');
  } else {
    let cx = x + 60;
    for (const id of crates) {
      ctx.fillStyle = '#a4713a';
      roundRect(ctx, cx - 34, y + 128, 68, 48, 6);
      ctx.fill();
      ctx.fillStyle = CROPS[id].fruit;
      for (let i = 0; i < Math.min(4, world.harvest[id]); i++) {
        circle(ctx, cx - 18 + (i % 2) * 20, y + 142 + Math.floor(i / 2) * 16, 8);
      }
      text(ctx, `${CROPS[id].name} ×${world.harvest[id]}`, cx, y + 192, 14, '#ffe9b0', 'center', true);
      cx += 110;
    }
    text(ctx, `Total ${total} panen — klik untuk jual semua`, x + w / 2, y + 100, 16, '#ffe9b0', 'center', true);
  }
  text(ctx, '🏪  LAPAK PASAR', x + 20, y + 30, 18, '#ffffff', 'left', true);
  text(ctx, 'Tomat 12 · Wortel 8 · Labu 20 · Bunga 15', x + w - 20, y + 30, 13, '#ffe9b0', 'right');
}

// --- Panel kanan: benih + panen ----------------------------------------------

function drawPanel(ctx, world) {
  const { x, y, w, h } = LAYOUT.panel;
  ctx.fillStyle = 'rgba(30, 20, 40, 0.45)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  text(ctx, '🌱  BENIH (klik untuk pilih, klik lagi untuk beli)', x + 18, y + 24, 16, '#ffffff', 'left', true);
  let bx = x + 18;
  for (const id of CROP_ORDER) {
    const c = CROPS[id];
    const selected = world.crop === id;
    ctx.fillStyle = selected ? 'rgba(255, 210, 62, 0.35)' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, bx, y + 42, 112, 62, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 2;
      roundRect(ctx, bx, y + 42, 112, 62, 10);
      ctx.stroke();
    }
    ctx.fillStyle = c.fruit;
    circle(ctx, bx + 20, y + 62, 9);
    text(ctx, c.name, bx + 36, y + 58, 15, '#ffffff', 'left', true);
    text(ctx, `×${world.seeds[id]}  ·  ${c.seedPrice} koin`, bx + 36, y + 80, 13, '#ffe9b0', 'left');
    text(ctx, `${c.days} hari`, bx + 20, y + 96, 12, '#d8c8e8', 'center');
    bx += 122;
  }
  text(ctx, '🧺  PANEN (inventaris)', x + 18, y + 128, 16, '#ffffff', 'left', true);
  text(ctx, `Total panen: ${world.totalHarvested}`, x + w - 18, y + 128, 15, '#ffffff', 'right', true);
  let px = x + 18;
  for (const id of CROP_ORDER) {
    text(ctx, `${CROPS[id].name} ×${world.harvest[id]}`, px, y + 156, 15, '#ffe9b0', 'left');
    px += 122;
  }
}

// --- Bar atas: judul, koin, kalender ------------------------------------------

function drawTopBar(ctx, world) {
  const { x, y, w, h } = LAYOUT.topBar;
  ctx.fillStyle = 'rgba(30, 20, 40, 0.55)';
  ctx.fillRect(x, y, w, h);
  text(ctx, '🌻 KEBUN SENJA', 24, 34, 26, '#ffe9b0', 'left', true);
  text(ctx, `🪙 ${world.coins} koin`, 420, 34, 22, '#ffd23e', 'left', true);
  text(ctx, `Skor ${world.coins + world.totalHarvested * 5 + world.dayCount}`, 620, 34, 18, '#ffffff', 'left');
  const season = seasonOf(world);
  const cal = `📅 ${season.name} · Hari ${world.day}/7 · ${world.weather} · Hari ke-${world.dayCount}`;
  text(ctx, cal, 1256, 34, 18, '#ffffff', 'right', true);
  // Ikon musim kecil.
  const icons = { Semi: '🌸', Panas: '☀️', Gugur: '🍂', Dingin: '❄️' };
  text(ctx, icons[season.name] ?? '', 1256 - ctx.measureText(cal).width - 34, 34, 18, '#fff', 'left');
}

// --- Toolbar + aksi + bantuan ---------------------------------------------------

function drawToolbar(ctx, world) {
  const { x, y, w, h } = LAYOUT.toolbar;
  ctx.fillStyle = 'rgba(30, 20, 40, 0.45)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  const bw = 152, bh = 52, gap = 12;
  TOOLS.forEach((tool, i) => {
    const bx = x + 14 + i * (bw + gap);
    const by = y + 12;
    const active = world.tool === tool.id;
    ctx.fillStyle = active ? '#ffd23e' : 'rgba(255,255,255,0.12)';
    roundRect(ctx, bx, by, bw, bh, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      roundRect(ctx, bx, by, bw, bh, 10);
      ctx.stroke();
    }
    const icons = { hoe: '⛏️', seed: '🌱', water: '🚿', harvest: '🧺' };
    text(ctx, `${icons[tool.id]} ${tool.key} ${tool.label}`, bx + bw / 2, by + bh / 2, 16, active ? '#3a2a10' : '#ffffff', 'center', true);
  });
}

function drawActions(ctx, world) {
  const { x, y, w, h } = LAYOUT.actions;
  ctx.fillStyle = 'rgba(30, 20, 40, 0.45)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  // Tombol Tidur (N).
  ctx.fillStyle = '#7a5fd0';
  roundRect(ctx, x + 14, y + 12, 150, 52, 10);
  ctx.fill();
  text(ctx, '🌙 Tidur (N)', x + 89, y + 38, 17, '#ffffff', 'center', true);
  // Tombol Jual (J).
  ctx.fillStyle = '#2e9e5b';
  roundRect(ctx, x + 176, y + 12, 150, 52, 10);
  ctx.fill();
  text(ctx, '💰 Jual (J)', x + 251, y + 38, 17, '#ffffff', 'center', true);
  // Tombol Pause / mute.
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, x + 338, y + 12, 70, 52, 10);
  ctx.fill();
  text(ctx, world.paused ? '▶️' : '⏸️', x + 373, y + 38, 18, '#ffffff', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, x + 420, y + 12, 70, 52, 10);
  ctx.fill();
  text(ctx, world.muted ? '🔇' : '🔊', x + 455, y + 38, 18, '#ffffff', 'center');
}

function drawHelp(ctx, world) {
  const { x, y, w, h } = LAYOUT.help;
  ctx.fillStyle = 'rgba(30, 20, 40, 0.45)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  text(ctx, 'Cara main:  1 Cangkul tanah → 2 pilih benih & tanam → 3 siram dengan gembor → tanaman tumbuh tiap hari kalau lembap → 4 panen saat matang → jual di lapak.', x + 18, y + 26, 15, '#ffffff', 'left');
  text(ctx, 'Tombol: 1–4 alat · Q/E ganti benih · N tidur (ganti hari) · J jual semua · P jeda · M bisu · Hujan menyiram semua petak gratis.', x + 18, y + 52, 15, '#d8c8e8', 'left');
  const best = world.best > 0 ? `Rekor koin: ${world.best}` : 'Rekor koin: —';
  text(ctx, `${best}   ·   Musim Dingin: hanya Wortel & Bunga yang tumbuh   ·   Musim Panas: tanah cepat kering`, x + 18, y + 78, 14, '#ffe9b0', 'left');
}

// --- Gembor di tangan kursor ----------------------------------------------------

function drawWateringCan(ctx, mx, my) {
  ctx.save();
  ctx.translate(mx, my);
  // Badan gembor.
  ctx.fillStyle = '#4a90c2';
  roundRect(ctx, -6, -14, 34, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#35719e';
  ctx.fillRect(28, -10, 14, 8);
  // Moncong + tetesan air.
  ctx.strokeStyle = '#35719e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(28, -2);
  ctx.lineTo(46, 8);
  ctx.stroke();
  ctx.fillStyle = '#7cc7f2';
  circle(ctx, 50, 14, 3);
  circle(ctx, 56, 20, 2.5);
  circle(ctx, 44, 22, 2.5);
  // Gagang.
  ctx.strokeStyle = '#2e5d80';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-2, -12);
  ctx.quadraticCurveTo(-18, -16, -16, 2);
  ctx.stroke();
  ctx.restore();
}

// --- Layar judul / jeda / malam --------------------------------------------------

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20, 12, 32, 0.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, '🌻', 640, 170, 90, '#fff', 'center');
  text(ctx, 'KEBUN SENJA', 640, 270, 64, '#ffe9b0', 'center', true);
  text(ctx, 'Berkebun santai di halaman rumah senja — cangkul, tanam, siram, panen, jual.', 640, 330, 20, '#ffffff', 'center');
  text(ctx, 'Empat musim, empat tanaman, satu lapak pasar.', 640, 362, 18, '#d8c8e8', 'center');
  ctx.fillStyle = '#ffd23e';
  roundRect(ctx, 490, 400, 300, 60, 14);
  ctx.fill();
  text(ctx, '▶  KLIK UNTUK MULAI', 640, 431, 22, '#3a2a10', 'center', true);
  text(ctx, '1–4 alat · Q/E benih · N tidur · J jual · P jeda · M bisu', 640, 500, 16, '#ffffff', 'center');
}

function drawNight(ctx, world) {
  ctx.fillStyle = 'rgba(10, 8, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, '🌙  Malam tiba… tanaman tumbuh.', 640, 340, 30, '#ffffff', 'center', true);
  const rollsOver = world.day >= 7;
  const nextSeason = SEASONS[(world.seasonIndex + (rollsOver ? 1 : 0)) % SEASONS.length];
  const nextDay = rollsOver ? 1 : world.day + 1;
  text(ctx, `Besok: ${nextSeason.name} Hari ${nextDay}/7`, 640, 390, 20, '#ffe9b0', 'center');
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 32, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, '⏸  JEDA', 640, 340, 44, '#ffffff', 'center', true);
  text(ctx, 'Tekan P atau klik tombol jeda untuk lanjut.', 640, 396, 18, '#d8c8e8', 'center');
}

// --- Render utama ---------------------------------------------------------------

export function render(ctx, world, mouse) {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawSky(ctx, world);
  for (const plot of world.plots) drawPlot(ctx, world, plot);
  // Garis sorot pada petak di bawah kursor, supaya klik terasa presisi.
  if (world.started && !world.paused && mouse) {
    const col = Math.floor((mouse.x - GRID.x) / (GRID.plot + GRID.gap));
    const row = Math.floor((mouse.y - GRID.y) / (GRID.plot + GRID.gap));
    if (col >= 0 && col < GRID.cols && row >= 0 && row < GRID.rows) {
      const lx = mouse.x - (GRID.x + col * (GRID.plot + GRID.gap));
      const ly = mouse.y - (GRID.y + row * (GRID.plot + GRID.gap));
      if (lx <= GRID.plot && ly <= GRID.plot) {
        ctx.strokeStyle = 'rgba(255, 210, 62, 0.9)';
        ctx.lineWidth = 3;
        roundRect(ctx, GRID.x + col * (GRID.plot + GRID.gap), GRID.y + row * (GRID.plot + GRID.gap), GRID.plot, GRID.plot, 10);
        ctx.stroke();
      }
    }
  }
  drawStall(ctx, world);
  drawPanel(ctx, world);
  drawTopBar(ctx, world);
  drawToolbar(ctx, world);
  drawActions(ctx, world);
  drawHelp(ctx, world);
  // Toast di tengah atas kebun.
  if (world.toastTimer > 0 && world.toast) {
    ctx.fillStyle = 'rgba(20, 12, 32, 0.75)';
    const tw = ctx.measureText(world.toast).width + 36;
    roundRect(ctx, 640 - tw / 2, 70, tw, 34, 10);
    ctx.fill();
    text(ctx, world.toast, 640, 88, 16, '#ffffff', 'center', true);
  }
  // Gembor di tangan kursor saat alat siram aktif.
  if (world.started && !world.paused && world.tool === 'water' && mouse) {
    drawWateringCan(ctx, mouse.x, mouse.y);
  }
  if (world.night) drawNight(ctx, world);
  if (world.paused && world.started) drawPaused(ctx);
  if (!world.started) drawTitle(ctx, world);
}
