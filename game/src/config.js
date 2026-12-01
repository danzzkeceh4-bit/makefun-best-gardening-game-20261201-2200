// Kebun Senja — config.js
// Semua konstanta permainan: ukuran layar, grid bedeng, tanaman, musim, ekonomi.
// Tidak ada dependensi; file ini hanya data + angka yang dipakai world.js dan render.js.

export const VIEW = { w: 1280, h: 720 };

// Grid bedeng: 8 kolom x 5 baris = 40 petak.
export const GRID = { cols: 8, rows: 5, plot: 76, gap: 8, x: 36, y: 84 };

// Satu hari permainan = 75 detik waktu nyata, atau tekan N untuk tidur.
export const DAY_SECONDS = 75;

// Sekali siram menaikkan kelembapan petak sebesar ini (0–100).
export const WATER_GAIN = 60;

// Tanaman: harga benih, harga jual panen, hari sampai matang, warna buah.
export const CROPS = {
  tomat:   { name: 'Tomat',    seedPrice: 4, sellPrice: 12, days: 3, fruit: '#e2483d', leaf: '#3f9e4d', seed: '#f2c14e' },
  wortel:  { name: 'Wortel',   seedPrice: 2, sellPrice: 8,  days: 2, fruit: '#ef7d2e', leaf: '#4aa84f', seed: '#f2c14e' },
  labu:    { name: 'Labu',     seedPrice: 6, sellPrice: 20, days: 4, fruit: '#f2a007', leaf: '#3f8f46', seed: '#f2c14e' },
  bunga:   { name: 'Bunga',    seedPrice: 5, sellPrice: 15, days: 3, fruit: '#ffd23e', leaf: '#4a9e52', seed: '#f2c14e' },
};
export const CROP_ORDER = ['tomat', 'wortel', 'labu', 'bunga'];

// Empat musim, masing-masing 7 hari. growth: pengali tumbuh per hari.
// Dingin: hanya wortel & bunga yang tumbuh (setengah laju); tomat & labu berhenti.
export const SEASONS = [
  { name: 'Semi',   days: 7, growth: 1.0, moistureLoss: 20, skyTop: '#ffb37a', skyMid: '#ff8f6b', skyBot: '#7a5a8c', soil: '#7a4a2b', canGrow: ['tomat', 'wortel', 'labu', 'bunga'] },
  { name: 'Panas',  days: 7, growth: 1.0, moistureLoss: 40, skyTop: '#ffd27a', skyMid: '#ff9e57', skyBot: '#b85c7a', soil: '#8a5426', canGrow: ['tomat', 'wortel', 'labu', 'bunga'] },
  { name: 'Gugur',  days: 7, growth: 1.0, moistureLoss: 20, skyTop: '#f2a35e', skyMid: '#d97b4f', skyBot: '#6e5570', soil: '#6e4423', canGrow: ['tomat', 'wortel', 'labu', 'bunga'] },
  { name: 'Dingin', days: 7, growth: 0.5, moistureLoss: 10, skyTop: '#9db8d9', skyMid: '#7d90b8', skyBot: '#4a4a72', soil: '#5d3d24', canGrow: ['wortel', 'bunga'] },
];
export const SEASON_NAMES = SEASONS.map((s) => s.name);

// Cuaca harian: hujan menyiram semua petak +40 kelembapan.
export const WEATHERS = ['Cerah', 'Berawan', 'Hujan'];

// Ekonomi awal.
export const START = {
  coins: 30,
  seeds: { tomat: 3, wortel: 3, labu: 1, bunga: 2 },
};

// Alat (tools): 1 cangkul, 2 benih, 3 gembor, 4 panen.
export const TOOLS = [
  { id: 'hoe',     key: '1', label: 'Cangkul', hint: 'Olah tanah kosong' },
  { id: 'seed',    key: '2', label: 'Benih',   hint: 'Tanam di tanah olahan' },
  { id: 'water',   key: '3', label: 'Gembor',  hint: 'Siram sampai lembap' },
  { id: 'harvest', key: '4', label: 'Panen',   hint: 'Petik tanaman matang' },
];

// Tata letak layar (dipakai render.js untuk menggambar dan input.js untuk hit-test).
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  stall: { x: 740, y: 84, w: 504, h: 216 },
  panel: { x: 740, y: 316, w: 504, h: 180 },
  toolbar: { x: 36, y: 516, w: 664, h: 76 },
  actions: { x: 740, y: 516, w: 504, h: 76 },
  help: { x: 36, y: 608, w: 1208, h: 96 },
};
