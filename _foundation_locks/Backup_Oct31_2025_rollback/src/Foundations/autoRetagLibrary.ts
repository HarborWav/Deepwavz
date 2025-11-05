// src/Foundations/autoRetagLibrary.ts
// -------------------------------------------------------------
// 🧠 Auto-Retag Local Music Library — DeepWavz / HarborWavZ
// ✅ Replaces "Neutral" moods using valence, energy, BPM & activity
// ✅ Matches to globalMoodMap / moodReference scale
// ✅ Safe backup + overwrite
// -------------------------------------------------------------

import fs from "fs";
import path from "path";

interface Track {
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  mood?: string;
  activity?: string;
  bpm?: number;
  energy?: number;
  valence?: number;
  duration?: number;
  path?: string;
}

// --------------------------------------------
// 🎚️ Mood classification rules
// --------------------------------------------
function classifyMood(t: Track): string {
  const e = t.energy ?? 0.5;
  const v = t.valence ?? 0.5;
  const bpm = t.bpm ?? 100;
  const act = (t.activity || "").toLowerCase();

  // 🎵 Primary by energy + valence
  if (v > 0.75 && e > 0.65) return "Happy";
  if (v > 0.65 && e > 0.75) return "Excited";
  if (v > 0.70 && e < 0.40) return "Calm";
  if (v < 0.35 && e < 0.40) return "Sad";
  if (v < 0.45 && e > 0.75) return "Angry";
  if (v > 0.55 && e > 0.55) return "Motivated";

  // 🩵 BPM refinement
  if (bpm < 70 && v < 0.5) return "Calm";
  if (bpm >= 70 && bpm <= 110 && v >= 0.5) return "Relaxed";
  if (bpm > 120 && e > 0.6) return "Energetic";

  // 🧘 Activity refinement
  if (act.includes("sleep") || act.includes("meditat")) return "Calm";
  if (act.includes("workout") || act.includes("gym")) return "Motivated";
  if (act.includes("driving") || act.includes("commute")) return "Focused";

  return "Neutral";
}

// --------------------------------------------
// 🧩 Main function
// --------------------------------------------
function run() {
  const filePath = path.resolve("public/localMusicLibrary.json");
  const backupPath = filePath.replace(
    ".json",
    `_Backup_${new Date().toISOString().split("T")[0]}.json`
  );

  if (!fs.existsSync(filePath)) {
    console.error("❌ localMusicLibrary.json not found in /public/");
    process.exit(1);
  }

  // Backup first
  fs.copyFileSync(filePath, backupPath);
  console.log(`📦 Backup created: ${path.basename(backupPath)}`);

  const lib: Track[] = JSON.parse(fs.readFileSync(filePath, "utf8"));
  let updated = 0;

  const newLib = lib.map((t) => {
    if (!t.mood || t.mood.toLowerCase() === "neutral") {
      const newMood = classifyMood(t);
      if (newMood !== "Neutral") updated++;
      return { ...t, mood: newMood };
    }
    return t;
  });

  // Save new version
  fs.writeFileSync(filePath, JSON.stringify(newLib, null, 2));
  console.log(`✅ Retag complete — ${updated} tracks updated.`);
  console.log(`💾 Saved: ${filePath}`);
}

run();
