// Entry hand-in script for Off the Menu! (turkey-run-game-01).
// Runs on Node 22+ standard library only with deterministic output into /output (or MAKEFUN_OUTPUT_DIR).

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const GATE_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryClean(srcDir: string, dstDir: string): void {
  if (existsSync(dstDir)) {
    rmSync(dstDir, { recursive: true, force: true });
  }
  mkdirSync(dstDir, { recursive: true });
  cpSync(srcDir, dstDir, { recursive: true });
}

function packageEntry(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });

  const gameSrc = join(REPO_ROOT, 'game');
  const shotsSrc = join(REPO_ROOT, 'screenshots');

  copyDirectoryClean(gameSrc, join(OUTPUT_DIR, 'game'));
  if (existsSync(shotsSrc)) {
    copyDirectoryClean(shotsSrc, join(OUTPUT_DIR, 'screenshots'));
  } else {
    mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  }

  const dossierBytes = buildDossier(OUTPUT_DIR, GATE_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierBytes);
}

packageEntry();
