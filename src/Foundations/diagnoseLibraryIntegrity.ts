// diagnoseLibraryIntegrity.ts
// -------------------------------------------------------------
// 🩺 DeepWavz Library Diagnostic
// Finds "ghost" entries in localMusicLibrary.json
// (i.e., songs that have JSON entries but no physical file)
// -------------------------------------------------------------

import fs from "fs";
import path from "path";

type Track = {
  title?: string;
  artist?: string;
  album?: string;
  filePath?: string;
};

const ROOT = process.cwd();
const LIB_PATH = path.join(ROOT, "public", "localMusicLibrary.json");
const AUDIO_ROOT = path.join(ROOT, "public", "audio");

// helper to normalize slashes for macOS/Windows
function normalize(p: string) {
  return p.replace(/\\/g, "/");
}

function existsCaseInsensitive(target: string): boolean {
  const dir = path.dirname(target);
  const base = path.basename(target);
  if (!fs.existsSync(dir)) return false;
  const entries = fs.readdirSync(dir);
  return entries.some(e => e.toLowerCase() === base.toLowerCase());
}

function main() {
  console.log("🩺 Running DeepWavz library integrity check…");
  if (!fs.existsSync(LIB_PATH)) {
    console.error("❌ Library not found:", LIB_PATH);
    return;
  }

  const data: Track[] = JSON.parse(fs.readFileSync(LIB_PATH, "utf-8"));
  const missing: Track[] = [];

  for (const t of data) {
    if (!t.filePath) continue;

    // filePath could be relative ("/audio/...") or bare
    let rel = t.filePath.startsWith("/audio/")
      ? t.filePath.replace(/^\/audio\//, "")
      : t.filePath;

    const abs = path.join(AUDIO_ROOT, rel);
    if (!existsCaseInsensitive(abs)) {
      missing.push(t);
    }
  }

  console.log(`\n📊 Total JSON entries: ${data.length}`);
  console.log(`🎧 Audio files found:  ${fs.readdirSync(AUDIO_ROOT).length} (top level only)`);
  console.log(`🚫 Missing tracks:     ${missing.length}\n`);

  if (missing.length > 0) {
    console.log("🕳️  First 20 missing entries:");
    for (const m of missing.slice(0, 20)) {
      console.log(`• ${m.artist ?? "Unknown"} — ${m.title ?? "(Untitled)"} (${m.album ?? ""})`);
    }
    console.log("\n💡 Run a rebuild later to clean these automatically.");
  } else {
    console.log("✅ All library entries correspond to physical files.");
  }
}

main();
