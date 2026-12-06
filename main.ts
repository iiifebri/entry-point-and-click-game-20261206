// Kopi Terakhir Mbah Sastro — program hand-in (Node 22, standard library only).
// Game-nya adalah file statis di game/ (index.html + modul ES, tanpa library dan
// tanpa network). Program ini menyalin game/ dan screenshots/ dari samping file
// ini ke /output, lalu menulis /output/dossier.json — ringkasan yang dibaca juri —
// dengan buildDossier dari vendor/makefun-game.ts (salinan kit, tidak diubah).
//
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Program ini deterministik: hanya menyalin file + menulis dossier, tanpa acak,
// tanpa jam — dua run menulis byte yang sama.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
} from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Cap scorer (reference/gate.json): hanya text_max_bytes yang membentuk byte
// dossier; sisanya menolak entry yang scorer juga akan tolak (lebih dari 4
// screenshot atau satu di atas 256 KiB; game/ di atas 993 file atau 48 MiB,
// atau satu path di bawah game/ di atas 1000 byte).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  // buildDossier berhenti di penolakan pertama; cetak semuanya, tiap path
  // dengan cap yang dilanggarnya, lalu keluar 1. Grader menyimpan output
  // satu run, jadi run lokal (di atas) adalah tempat membacanya sebelum submit.
  console.error(describeRefusals(outputDir, 'game', caps, error));
  process.exitCode = 1;
}

// ---- laporan penolakan dossier: blok ini sama di semua kit game/app make.fun ----

/** Format angka dengan pemisah ribuan, seperti yang dipakai pesan cap. */
function prettyNumber(value: number): string {
  return value.toLocaleString('en-US');
}

function pathIsDirectory(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

/** Baca satu direktori; bila tidak terbaca, catat sebagai penolakan dan kembalikan kosong. */
function readEntries(path: string, shown: string, found: string[]) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    found.push(`dossier: ${shown} cannot be read`);
    return [];
  }
}

/**
 * Semua penolakan yang akan dibuat buildDossier terhadap `dir` di bawah `caps`,
 * satu baris tiap penolakan — buildDossier sendiri berhenti di yang pertama:
 * sebuah cap (`dossier cap:`) dengan path yang melanggar dan ukurannya, atau
 * aturan lain yang dilanggar sebuah file (`dossier:`). `root` adalah direktori
 * yang diserahkan kit, game atau app. Hanya membaca daftar direktori dan
 * 8 byte pertama tiap screenshot.
 */
function collectRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const capFor = (kind: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined =>
    (caps as unknown as Record<string, number | undefined>)[`${root}_${kind}`];

  // Pohon game/: tiap file, direktori dan link dihitung; ukuran file dijumlah.
  const treeRoot = join(dir, root);
  const maxEntries = capFor('max_files') ?? Infinity;
  const maxTreeBytes = capFor('max_bytes') ?? Infinity;
  const maxPathBytes = capFor('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  if (!pathIsDirectory(treeRoot)) {
    found.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
  } else {
    const files: { path: string; bytes: number }[] = [];
    const directories: string[] = [];
    const overlongPaths: string[] = [];
    const perTop = new Map<string, number>();
    let entries = 0;
    const pending = [''];
    while (pending.length > 0) {
      const rel = pending.pop()!;
      const shownBase = rel === '' ? `${root}/` : `${root}/${rel}/`;
      for (const entry of readEntries(rel === '' ? treeRoot : join(treeRoot, rel), shownBase, found)) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        const pathBytes = Buffer.byteLength(path);
        if (pathBytes > maxPathBytes) {
          overlongPaths.push(`dossier cap: ${root}/${path} is a path of ${prettyNumber(pathBytes)} bytes (max ${prettyNumber(maxPathBytes)})`);
        }
        entries += 1;
        const top = path.split('/')[0]!;
        const stat = lstatSync(join(treeRoot, path));
        if (stat.isDirectory()) {
          directories.push(path);
          pending.push(path);
        } else if (stat.isFile()) {
          files.push({ path, bytes: stat.size });
        } else {
          found.push(`dossier: ${root}/${path} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
        }
        if (rel !== '') perTop.set(top, (perTop.get(top) ?? 0) + 1);
      }
    }
    found.push(...overlongPaths.slice(0, 5));
    if (overlongPaths.length > 5) {
      found.push(`dossier cap: ... and ${prettyNumber(overlongPaths.length - 5)} more paths under ${root}/ over ${prettyNumber(maxPathBytes)} bytes`);
    }
    if (entries > maxEntries) {
      const biggest = [...perTop].sort((a, b) => b[1] - a[1]).slice(0, 3)
        .map(([top, count]) => `${root}/${top}/ (${prettyNumber(count)})`);
      found.push(`dossier cap: ${root}/ has ${prettyNumber(entries)} files and directories (max ${prettyNumber(maxEntries)})${biggest.length > 0 ? `; the most in ${biggest.join(', ')}` : ''}`);
    }
    const totalBytes = files.reduce((sum, file) => sum + file.bytes, 0);
    if (totalBytes > maxTreeBytes) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
        .map((file) => `${root}/${file.path} (${prettyNumber(file.bytes)} bytes)`);
      found.push(`dossier cap: ${root}/'s files come to ${prettyNumber(totalBytes)} bytes (max ${prettyNumber(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
    }
    const index = files.find((file) => file.path === 'index.html');
    if (directories.includes('index.html')) {
      found.push(`dossier: ${root}/index.html is a directory, not the page`);
    } else if (index === undefined) {
      found.push(`dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`);
    } else if (index.bytes > INDEX_HTML_MAX_BYTES) {
      found.push(`dossier cap: ${root}/index.html is ${prettyNumber(index.bytes)} bytes (max ${prettyNumber(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  // screenshots/: file biasa yang namanya tidak diawali '.', urut nama, seperti buildDossier membacanya.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!pathIsDirectory(shotsDir)) {
    found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    const shots = readEntries(shotsDir, 'screenshots/', found)
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) {
      found.push(`dossier cap: screenshots/ has ${prettyNumber(shots.length)} files (max ${prettyNumber(maxShots)}): ${shots.join(', ')}`);
    }
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const bytes = lstatSync(path).size;
      if (bytes > maxShotBytes) {
        found.push(`dossier cap: screenshots/${name} is ${prettyNumber(bytes)} bytes (max ${prettyNumber(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
      }
    }
  }
  return found;
}

/** Yang dicetak main.ts ke stderr saat buildDossier menolak: semua penolakan, lalu kata-kata buildDossier sendiri. */
function describeRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps, error: Error): string {
  let found: string[] = [];
  try {
    found = collectRefusals(dir, root, caps);
  } catch {
    // Sebuah file hilang di tengah jalan: kata-kata buildDossier di bawah tetap menyebut penolakannya.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${error.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${error.message})`,
  ].join('\n');
}
