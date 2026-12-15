// Echo & Odd — a spot-the-difference game of six living dioramas.
// The game itself is plain static files under game/ (index.html + ES modules,
// no library, no network): two near-identical hand-drawn pictures side by
// side, gold rings on the differences found, a counter of how many remain,
// combo scoring, hint fireflies and a twin loupe that zooms both panels at
// once. This program hands the entry in: it copies game/ and screenshots/
// from beside this file into the output directory (/output in the grader,
// MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json there with the
// vendored make.fun library.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: serve game/ with any static server and open index.html.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: at most 4 screenshots of 256 KiB each, game/ at most
// 993 entries and 48 MiB, no path under game/ over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Echo & Odd: game/, screenshots/ and dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('Echo & Odd: buildDossier refused this entry:', err.message);
  process.exitCode = 1;
}
