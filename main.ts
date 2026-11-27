// main.ts — hands the Gobble Dash entry in.
//
// It copies game/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR, or /output) and writes dossier.json there
// with buildDossier from vendor/makefun-game.ts. Standard library only,
// no network, no secrets: everything it needs ships in this repository.

import { cpSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function requireDir(name: string): void {
  const dir = join(repoRoot, name);
  try {
    const st = statSync(dir);
    if (!st.isDirectory()) throw new Error(`${name}/ is not a directory`);
  } catch (err) {
    throw new Error(`gobble-dash: missing ${name}/ in ${repoRoot}: ${(err as Error).message}`);
  }
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
requireDir("game");
requireDir("screenshots");
copyTree("game");
copyTree("screenshots");

const dossier = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log(`gobble-dash: wrote ${join(outputDir, "dossier.json")} (${dossier.length} bytes)`);
