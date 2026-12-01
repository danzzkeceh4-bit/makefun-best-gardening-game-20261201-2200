// Kebun Senja — main.ts (Node 22, standard library only)
// Program penyerahan entry: menyalin game/ dan screenshots/ dari samping file
// ini ke /output (atau MAKEFUN_OUTPUT_DIR di luar grader), lalu menulis
// /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Dijalankan lokal dengan: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas yang dipakai scorer (reference/gate.json): hanya text_max_bytes yang
// membentuk isi dossier; batas lain menolak entry yang scorer juga tolak
// (lebih dari 4 screenshot atau satu di atas 256 KiB; game/ di atas 993 entri
// atau 48 MiB; path di bawah game/ di atas 1000 byte; index.html di atas 1 MiB).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const dossierBytes = lstatSync(join(out, 'dossier.json')).size;
  console.log(`Kebun Senja: dossier.json ditulis ke ${join(out, 'dossier.json')} (${dossierBytes.toLocaleString('en-US')} byte)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, err));
  process.exitCode = 1;
}

// Semua penolakan yang bisa ditemukan di output, satu baris tiap alasan:
// batas dossier yang dilanggar (dengan path + angka yang diukur) atau aturan
// file yang dilanggar. buildDossier berhenti di penolakan pertama yang ia
// temui, jadi laporan ini mengumpulkan semuanya sekaligus untuk dibaca lokal.
function refusalReport(dir: string, err: Error): string {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  const gameEntries = countTree(gameDir, found, 'game');
  if (gameEntries > caps.game_max_files) {
    found.push(`dossier cap: game/ has ${n(gameEntries)} files and directories (max ${n(caps.game_max_files)})`);
  }
  const gameBytes = treeBytes(gameDir);
  if (gameBytes > caps.game_max_bytes) {
    found.push(`dossier cap: game/'s files come to ${n(gameBytes)} bytes (max ${n(caps.game_max_bytes)})`);
  }
  const indexPath = join(gameDir, 'index.html');
  if (!existsSync(indexPath)) {
    found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  } else if (lstatSync(indexPath).size > INDEX_HTML_MAX_BYTES) {
    found.push(`dossier cap: game/index.html is ${n(lstatSync(indexPath).size)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir)
      .filter((name) => !name.startsWith('.'))
      .sort();
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory (it holds the screenshots, the first by name the cover)');
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > maxShots) {
    found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)}): ${shots.join(', ')}`);
  }
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const shotPath = join(shotsDir, name);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const size = lstatSync(shotPath).size;
    if (size > maxShotBytes) {
      found.push(`dossier cap: screenshots/${name} is ${n(size)} bytes (max ${n(maxShotBytes)})`);
    }
    const head = readFileSync(shotPath).subarray(0, 8);
    if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
      found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images)`);
    }
  }

  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}

// Hitung entri (file + direktori + tautan) di bawah dir; tautan atau file
// khusus dicatat sebagai penolakan karena game/ hanya berisi file biasa.
function countTree(dir: string, found: string[], label: string): number {
  let entries = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    let names: string[];
    try {
      names = readdirSync(current);
    } catch {
      found.push(`dossier: ${label}/ cannot be read`);
      return entries;
    }
    for (const name of names) {
      entries++;
      const path = join(current, name);
      const rel = path.slice(dir.length + 1);
      if (Buffer.byteLength(rel) > 1000) {
        found.push(`dossier cap: ${label}/${rel} is a path of ${n(Buffer.byteLength(rel))} bytes (max 1,000)`);
      }
      const st = lstatSync(path);
      if (st.isDirectory()) stack.push(path);
      else if (!st.isFile()) found.push(`dossier: ${label}/${rel} is a symbolic link or special file (${label}/ holds plain files and directories only)`);
    }
  }
  return entries;
}

// Jumlah byte semua file biasa di bawah dir.
function treeBytes(dir: string): number {
  let total = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    let names: string[];
    try {
      names = readdirSync(current);
    } catch {
      return total;
    }
    for (const name of names) {
      const path = join(current, name);
      const st = lstatSync(path);
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) total += st.size;
    }
  }
  return total;
}
