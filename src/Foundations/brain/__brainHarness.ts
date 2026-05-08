// ============================================================================
// 🧪 DeepWavz — Brain Harness (ISOLATED TEST)
// ----------------------------------------------------------------------------
// PURPOSE:
// • Validate new Brain core logic in isolation
// • NO Spotify
// • NO AI
// • NO UI
// • NO persistence
//
// HOW TO USE:
// • Run manually (ts-node or temporary import)
// • Read console logs
// • Adjust mock tracks to simulate edge cases
// ============================================================================

import { resolveJourneyFrame } from "../journeyFrameResolver";

import { buildMoodJourneyPlaylist } from "../brainMoodPlaylist";

// ---------------------------------------------------------------------------
// 🧠 MOCK TRACKS (hand-crafted, realistic variety)
// ---------------------------------------------------------------------------

const mockTracks = [
  {
    id: "t1",
    title: "Quiet Morning",
    artist: "Indie Artist A",
    seedPoolTag: "early",
    energy: 0.18,
    valence: 0.30,
    moodTags: ["calm", "reflective"],
    discovery: false,
    tempo: 68,
  },
  {
    id: "t2",
    title: "Soft Echoes",
    artist: "Ambient Artist",
    seedPoolTag: "early",
    energy: 0.22,
    valence: 0.35,
    moodTags: ["calm"],
    discovery: true,
    tempo: 72,
  },
  {
    id: "t3",
    title: "Gentle Focus",
    artist: "Electronic Minimal",
    seedPoolTag: "mid",
    energy: 0.42,
    valence: 0.55,
    moodTags: ["focused"],
    discovery: false,
    tempo: 90,
  },
  {
    id: "t4",
    title: "Rising Light",
    artist: "Alt Pop",
    seedPoolTag: "mid",
    energy: 0.55,
    valence: 0.65,
    moodTags: ["uplifting"],
    discovery: true,
    tempo: 104,
  },
  {
    id: "t5",
    title: "Momentum",
    artist: "Synthwave",
    seedPoolTag: "mid",
    energy: 0.62,
    valence: 0.70,
    moodTags: ["driving"],
    discovery: false,
    tempo: 112,
  },
  {
    id: "t6",
    title: "Open Skies",
    artist: "Indie Pop",
    seedPoolTag: "late",
    energy: 0.72,
    valence: 0.78,
    moodTags: ["anthemic"],
    discovery: false,
    tempo: 118,
  },
  {
    id: "t7",
    title: "Full Sail Tonight",
    artist: "Dance Pop",
    seedPoolTag: "late",
    energy: 0.82,
    valence: 0.86,
    moodTags: ["anthemic", "uplifting"],
    discovery: true,
    tempo: 124,
  },
  {
    // deliberately weak signal track
    id: "t8",
    title: "Unknown Cut",
    artist: "Obscure Artist",
    seedPoolTag: "mid",
    discovery: true,
  },
];

// ---------------------------------------------------------------------------
// 🧭 MOCK JOURNEY
// ---------------------------------------------------------------------------

const mockJourney = {
  currentMood: "Echoes of Blue",
  desiredMood: "Full Sail",
  durationMinutes: 45,
  discovery: 0.3,
  environment: "home",
  activity: "relax",
};

// ---------------------------------------------------------------------------
// 🧪 RUN TEST
// ---------------------------------------------------------------------------

console.log("==================================================");
console.log("🧪 BRAIN HARNESS START");
console.log("==================================================");

const frame = resolveJourneyFrame(mockJourney);

console.log("🧭 FRAME RESULT", frame);

const playlist = buildMoodJourneyPlaylist(mockTracks as any, frame);

console.log("==================================================");
console.log("🎵 FINAL PLAYLIST ORDER");
console.log("==================================================");

playlist.forEach((t: any, i: number) => {
  console.log(
    `${i + 1}. ${t.title} — ${t.artist}`,
    {
      seedPoolTag: t.seedPoolTag,
      energy: t.energy,
      tempo: t.tempo,
      moodTags: t.moodTags,
      discovery: t.discovery,
    }
  );
});

console.log("==================================================");
console.log("🧪 BRAIN HARNESS COMPLETE");
console.log("==================================================");
