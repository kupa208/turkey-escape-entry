// Pardon Run — hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/: plain files a desktop
// browser opens offline, no build step and no network. This program is
// the courier, not the cargo — it carries game/ and screenshots/ into
// /output exactly as they sit in the repository and writes the dossier
// the judge reads, using the vendored make.fun library so the bytes
// match the ones the gate rebuilds for itself.
//
// Run it locally the same way the grader does, with the output folder
// redirected:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game first with:  node serve.ts   (http://localhost:8080)

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pardon Run refuses to travel without its pictures: the screenshots are
// half of what the judge ever sees, so a missing folder is a hand-in bug,
// not a dossier the library should have to complain about first.
const shotsDir = join(here, 'screenshots');
const shotNames = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name))
  : [];
if (shotNames.length < 3) {
  throw new Error(`Pardon Run needs 3 or 4 screenshots in screenshots/, found ${shotNames.length}`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

// A one-line receipt for whoever ran the hand-in, so a silent success in
// a log still says what travelled: the game, its pictures, the dossier.
const gameFileCount = readdirSync(join(out, 'game'), { recursive: true }).length;
console.log(
  `Pardon Run handed in: ${gameFileCount} game files, ${shotNames.length} screenshots, dossier.json written to ${out}`,
);
