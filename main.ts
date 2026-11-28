// SPDX-License-Identifier: MIT
// KasRumah entrypoint (Node 22+, standard library only).
// The household budget site itself is the plain static app/ folder:
// index.html plus its own CSS and ES modules, no build step, and no
// network loads at runtime. This program is only the delivery step:
// it copies app/ and screenshots/ next to this file into the output
// directory and writes dossier.json there with the vendored make.fun
// frontend library, byte for byte as the scorer rebuilds it.
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// MAKEFUN_OUTPUT_DIR stands in for /output outside the grader.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'app'), join(outDir, 'app'), { recursive: true });

const shotsDir = join(outDir, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
const localShots = join(here, 'screenshots');
if (existsSync(localShots)) {
  cpSync(localShots, shotsDir, { recursive: true });
}

// Caps mirror the scorer's gate so a delivery this program writes is
// never one the scorer would refuse for size: at most 4 screenshots
// of 256 KiB each, at most 993 entries and 16 MiB under app/.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('KasRumah delivered to', outDir);
