#!/bin/bash
# ============================================================
# 🪶 Captain Huber Protocol — DeepWavz AAC → M4A Converter
# ============================================================
# 1. Backs up current JSON
# 2. Converts all /audio/*.aac → /audio_m4a/*.m4a (container copy)
# 3. Updates JSON paths accordingly
# 4. Preserves timestamped and “Latest” backups
# ------------------------------------------------------------
# Requires: ffmpeg + node
# ============================================================

set -e

echo "⛵ Starting DeepWavz Audio Conversion..."

# --- 1️⃣ Back up current JSON
BACKUP_DIR="public/MusicLibrary_Backups"
mkdir -p "$BACKUP_DIR"
DATE=$(date +"%b%d_%Y_%H%M")
cp public/localMusicLibrary.json "$BACKUP_DIR/localMusicLibrary_${DATE}.json"
cp public/localMusicLibrary.json "$BACKUP_DIR/localMusicLibrary_Latest.json"
echo "✅ Backed up JSON → ${BACKUP_DIR}/localMusicLibrary_${DATE}.json"

# --- 2️⃣ Convert .aac → .m4a (container copy, no re-encode)
SRC_DIR="public/audio"
DEST_DIR="public/audio_m4a"
mkdir -p "$DEST_DIR"

echo "🎧 Converting .aac → .m4a ..."
find "$SRC_DIR" -type f -name "*.aac" | while IFS= read -r f; do
  out="$DEST_DIR/${f#$SRC_DIR/}"
  mkdir -p "$(dirname "$out")"
  ffmpeg -y -i "$f" -c:a copy "${out%.aac}.m4a" >/dev/null 2>&1 || echo "⚠️  Failed: $f"
done
echo "✅ Conversion complete."

# --- 3️⃣ Update JSON paths
node - <<'NODE'
const fs = require("fs");
const p = "public/localMusicLibrary.json";
let d = JSON.parse(fs.readFileSync(p));
let c = 0;
d = d.map(t => {
  if (t.filePath?.endsWith(".aac")) {
    t.filePath = t.filePath.replace("/audio/", "/audio_m4a/").replace(".aac", ".m4a");
    c++;
  }
  return t;
});
fs.writeFileSync(p, JSON.stringify(d, null, 2));
console.log(`✅ Updated ${c} entries → /audio_m4a/*.m4a`);
NODE

# --- 4️⃣ Verify sample output
echo "🧪 Sample of converted files:"
find "$DEST_DIR" -type f -name "*.m4a" | head -10

echo "🏁 All done, Captain Huber. DeepWavz library is browser-safe."
echo "Next step: npm run dev → confirm playback in AudioTestHarness."


