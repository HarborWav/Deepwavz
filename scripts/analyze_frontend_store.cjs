const fs = require("fs");
const path = require("path");

// 🔧 UPDATE THIS PATH
const FILE_PATH = path.resolve(
  "/Users/jha/deepwavz-ui/src/data/bayside_frontend_store.json"
);

const raw = fs.readFileSync(FILE_PATH);
const tracks = JSON.parse(raw);

console.log("\n=== TOTAL TRACKS ===");
console.log(tracks.length);

// ===============================
// TRACKS PER EMOTION
// ===============================
const emotionCounts = {};
const emotionArtists = {};
const artistEmotionCounts = {};
const artistTotalCounts = {};
const emotionIntensity = {};

tracks.forEach((t) => {
  const emotion = t.emotionKey;
  const artist = (t.artist || "UNKNOWN").trim();
  const intensity = t.emotionIntensity || "NA";

  // Count tracks per emotion
  emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;

  // Unique artists per emotion
  if (!emotionArtists[emotion]) emotionArtists[emotion] = new Set();
  emotionArtists[emotion].add(artist);

  // Artist → emotion → track count
  if (!artistEmotionCounts[artist]) artistEmotionCounts[artist] = {};
  artistEmotionCounts[artist][emotion] =
    (artistEmotionCounts[artist][emotion] || 0) + 1;

  // Total tracks per artist
  artistTotalCounts[artist] = (artistTotalCounts[artist] || 0) + 1;

  // Intensity split
  if (!emotionIntensity[emotion]) {
    emotionIntensity[emotion] = { F1: 0, F2: 0, NA: 0 };
  }
  emotionIntensity[emotion][intensity] =
    (emotionIntensity[emotion][intensity] || 0) + 1;
});

// ===============================
// PRINT EMOTION SUMMARY
// ===============================
console.log("\n=== TRACKS PER EMOTION ===");
Object.entries(emotionCounts)
  .sort((a, b) => b[1] - a[1])
  .forEach(([emotion, count]) => {
    console.log(`${emotion}: ${count}`);
  });

// ===============================
// ARTISTS PER EMOTION
// ===============================
console.log("\n=== ARTISTS PER EMOTION ===");
Object.entries(emotionArtists).forEach(([emotion, set]) => {
  console.log(`${emotion}: ${set.size}`);
});

// ===============================
// INTENSITY BREAKDOWN
// ===============================
console.log("\n=== INTENSITY PER EMOTION ===");
Object.entries(emotionIntensity).forEach(([emotion, obj]) => {
  console.log(
    `${emotion}: F1=${obj.F1 || 0}, F2=${obj.F2 || 0}, NA=${obj.NA || 0}`
  );
});

// ===============================
// TOP ARTISTS PER EMOTION
// ===============================
console.log("\n=== TOP ARTISTS PER EMOTION ===");

Object.keys(emotionCounts).forEach((emotion) => {
  const arr = [];

  Object.entries(artistEmotionCounts).forEach(([artist, emoMap]) => {
    if (emoMap[emotion]) {
      arr.push({ artist, count: emoMap[emotion] });
    }
  });

  arr.sort((a, b) => b.count - a.count);

  console.log(`\n${emotion}:`);
  arr.slice(0, 10).forEach((a) => {
    console.log(`  ${a.artist}: ${a.count}`);
  });
});

// ===============================
// ANCHOR ARTISTS (IMPORTANT)
// ===============================
console.log("\n=== ANCHOR ARTISTS (>=3 tracks in SAME emotion) ===");

Object.entries(artistEmotionCounts).forEach(([artist, emoMap]) => {
  Object.entries(emoMap).forEach(([emotion, count]) => {
    if (count >= 3) {
      console.log(`${artist} → ${emotion}: ${count}`);
    }
  });
});

// ===============================
// ARTIST SPREAD (CROSS EMOTION)
// ===============================
console.log("\n=== ARTIST EMOTION SPREAD ===");

Object.entries(artistEmotionCounts)
  .map(([artist, emoMap]) => ({
    artist,
    emotions: Object.keys(emoMap).length,
  }))
  .sort((a, b) => b.emotions - a.emotions)
  .slice(0, 20)
  .forEach((a) => {
    console.log(`${a.artist}: ${a.emotions} emotions`);
  });

// ===============================
// LOW-DENSITY EMOTIONS
// ===============================
console.log("\n=== LOW DENSITY EMOTIONS (<40 tracks) ===");

Object.entries(emotionCounts).forEach(([emotion, count]) => {
  if (count < 40) {
    console.log(`${emotion}: ${count}`);
  }
});

// ===============================
// HEAVY ARTISTS (GLOBAL)
// ===============================
console.log("\n=== HEAVIEST ARTISTS (TOTAL TRACKS) ===");

Object.entries(artistTotalCounts)
  .map(([artist, count]) => ({ artist, count }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 20)
  .forEach((a) => {
    console.log(`${a.artist}: ${a.count}`);
  });

// ===============================
// GAP FILL OUTPUT (FOR SERVER)
// ===============================
const GAP_THRESHOLD = 40;

const gapFillEmotions = Object.entries(emotionCounts)
  .filter(([_, count]) => count < GAP_THRESHOLD)
  .map(([emotion]) => emotion);

console.log("\n🌊 GAP FILL EMOTIONS (USE THIS):");
console.log(JSON.stringify(gapFillEmotions, null, 2));