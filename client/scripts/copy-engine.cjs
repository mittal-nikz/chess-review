const fs = require("fs");
const path = require("path");

const SRC_DIR = path.join(__dirname, "..", "node_modules", "stockfish", "bin");
const DEST_DIR = path.join(__dirname, "..", "public", "engine");
// The lite single-threaded build: ~1.8MB vs. ~94MB for the full engine.
// Far more reliable to load on phones, and still much stronger than
// needed for classifying club-level games.
const FILES = ["stockfish-19-lite-single.js", "stockfish-19-lite-single.wasm"];

fs.mkdirSync(DEST_DIR, { recursive: true });

for (const file of FILES) {
  const src = path.join(SRC_DIR, file);
  const dest = path.join(DEST_DIR, file);
  if (!fs.existsSync(src)) {
    console.warn(`copy-engine: missing ${src}, skipping`);
    continue;
  }
  fs.copyFileSync(src, dest);
  console.log(`copy-engine: copied ${file}`);
}
