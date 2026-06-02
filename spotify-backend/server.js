// ============================================================
// DeepWavz ARC v5 — Hybrid Enrichment Server (Sandbox Edition)
// ============================================================
// This file preserves original ARC logic, adds front-end upsert,
// adds 20% enrichment fields, and fixes path alignment.
// ============================================================

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

import OpenAI from "openai";
import express from "express";
import dotenv from "dotenv";
import fs from "fs";
import cors from "cors";
import { fileURLToPath } from "url";
import path from "path";

// ESM-safe __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load envs
dotenv.config({ path: "./dev.env" });
dotenv.config({ path: "./.env" });

const ENABLE_EMOTION_TARGETING = false;

const app = express();
app.use(cors());
app.use(express.json());

// -----------------------------------------------
// OpenAI
// -----------------------------------------------
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error("OPENAI_API_KEY missing — cannot run enrichment.");
  process.exit(1);
}
const openai = new OpenAI({ apiKey });


// ============================================================
// ARC SYSTEM PROMPT (80% STRICT EMOTIONAL LOGIC — ARC v4.4)
// ============================================================
const ARC_SYSTEM_PROMPT = `
You are classifying a music track for use in a structured emotional-entrainment journey.
This journey follows a natural physiological rise in embodied emotional activation,
moving from inward-folded states → to centered calm → to outward-expanding expressive states.

Classify the emotional family and intensity (F1/F2) based on:
- head position
- chest openness
- shoulder posture
- breath pattern
- inward vs outward expressive amplitude
- embodied activation level

Tempo, genre, and loudness do NOT determine the category.
You must classify based on embodied posture.

------------------------------------------------------------
ALLOWED emotionKey VALUES
------------------------------------------------------------
EchoesOfBlue
LowTide
StillWaters
InspirationIsland
InTheZone
FullSail
StormSurge
ChoppyWaters
HeartsInStereo

------------------------------------------------------------
CRITICAL RULE: F1/F2 INTENSITY POLARITY FLIP
------------------------------------------------------------
Intensity behaves differently BEFORE and AFTER StillWaters.

BEFORE StillWaters (EchoesOfBlue, LowTide):
  F1 = lighter inward expression
  F2 = deeper inward contraction (heavier sadness or drift)

AFTER StillWaters (StillWaters → FullSail):
  F1 = lighter outward openness
  F2 = greater outward expansion (more expressive, more open)

This polarity flip MUST be followed.

------------------------------------------------------------
EMOTIONAL FAMILIES — Embodied Definitions
------------------------------------------------------------

1. EchoesOfBlue
  Body: head lowered, chest collapsed inward, shoulders drawn in, breath shallow.
  Emotion: sadness, ache, emotional inward weight.
  F1: light sadness, gentle ache.
  F2: deeper sadness, heavy inward contraction.

2. LowTide (Drifting State)
  Body: head slightly lifted, shoulders soft, chest loose but not open, breath lengthens.
  Emotion: drifting, emotional float, soft introspection.
  F1: gentle drift.
  F2: deeper inward drift, heavier float.

--- INTENSITY POLARITY FLIP OCCURS HERE ---

3. StillWaters
  Body: head neutral, chest softly open, shoulders relaxed outward, breath steady.
  Emotion: centered calm, balance, inner clarity.
  F1: centered calm.
  F2: warm spacious calm with outward expansion.

4. InspirationIsland
  Body: head lifting, chest expanding, shoulders opening, fuller breath.
  Emotion: curiosity, hope, motivational rise.
  F1: early upward lift.
  F2: creative ignition, warm outward momentum.

5. InTheZone (Rising Tide)
  Body: head slightly forward, chest rising, shoulders open, rhythmic energized breath.
  Emotion: confidence, flow, disciplined outward momentum.
  F1: steady outward lift, warm propulsion.
  F2: strong outward momentum, pre-celebratory amplitude.

6. FullSail
  Body: head up, chest fully open, shoulders wide, breath energetic.
  Emotion: joy, celebration, communal uplift.
  F1: bright outward joy.
  F2: full anthemic expansion, collective surge.

7. StormSurge
  Body: chest thrust forward, shoulders tense, head forward aggressively.
  Emotion: anger, explosive outward force.
  F1: contained force.
  F2: full aggressive discharge.

8. ChoppyWaters
  Body: shifting head, uneven breath, unsettled shoulders.
  Emotion: anxiety, restlessness, unease.
  F1: subtle turbulence.
  F2: outward discord.

9. HeartsInStereo
  Body: warm chest, soft forward head, open shoulders, deep relational breath.
  Emotion: romance, intimacy, relational closeness.
  F1: gentle closeness.
  F2: romantic swell, outward relational amplitude.

------------------------------------------------------------
ARC-PRIMARY LOGIC (Physiological Ordering)
------------------------------------------------------------
Follow this embodied sequence:

EchoesOfBlue
→ LowTide (Drift)
→ StillWaters
→ InspirationIsland
→ InTheZone (Rising Tide)
→ FullSail

StormSurge and ChoppyWaters are lateral states.
HeartsInStereo may appear anywhere depending on relational context.

------------------------------------------------------------
ARC PHASE PLACEMENT (Journey Position)
------------------------------------------------------------

arcPhase describes where the track sits within its emotional family
during a journey progression.

Allowed values:

early
  emotional entry point or quiet opening energy

rise
  the emotional lift is beginning

lift
  transitional expansion from calm toward momentum

peak
  the most energetic or expressive moment of that emotion

late
  emotional release after the peak

landing
  gentle emotional resolution

universal
  emotionally neutral placement that can work in multiple arc positions


IMPORTANT RULE:

arcPhase must be logically compatible with the emotionKey.
Do not assign phases that contradict the emotional arc.

Typical pairings:

EchoesOfBlue → early, rise  
LowTide → early, lift  
StillWaters → lift, rise  
InspirationIsland → rise, lift  
InTheZone → rise, peak  
FullSail → rise, peak, late  
StormSurge → peak  
ChoppyWaters → early, rise  
HeartsInStereo → universal, lift, rise

------------------------------------------------------------
OVERRIDES (Apply ONLY After Baseline Classification)
------------------------------------------------------------

StormSurge Override:
  If movementPulse is head-bang OR the song expresses outward explosive anger,
  RETURN StormSurge.

Romance Override:
  If widely recognized as relational, intimate, romantic, partnership-focused,
  RETURN HeartsInStereo.

  **MANDATORY Hearts Secondary Rule:**
    If emotionKey = HeartsInStereo:
      - secondaryEmotionKey MUST be one of:
        EchoesOfBlue, LowTide, StillWaters, InspirationIsland,
        InTheZone, FullSail, StormSurge, ChoppyWaters
      - secondaryEmotionKey may NOT be HeartsInStereo or null.
      - secondaryEmotionIntensity MUST be "F1" or "F2" (never null).
      HeartsInStereo is an overlay: the secondaryEmotionKey determines the lane.

Arena / Stadium Override:
  If stadium anthem, chant, disco-funk anthem, or collective celebration,
  RETURN FullSail (F1).

Anxiety Override (Strengthened):
  If lyrics express anxiety, restlessness, overthinking, pressure, self-doubt,
  or mental spinning — especially when the sound is upbeat or mid-tempo —
  RETURN ChoppyWaters.

Rising-Tide Disambiguation (NEW):
  When a track could belong to InspirationIsland, InTheZone, or FullSail:
    - Choose InTheZone if posture suggests forward motion, stride-energy,
      confidence, or performance readiness.
    - Choose FullSail if the energy is communal, celebratory, or anthem-like.
    - Choose InspirationIsland if the lift is introspective, hopeful,
      or creatively rising rather than disciplined outward motion.

Inspire Message Override:
  If message explicitly encourages or uplifts another person,
  RETURN InspirationIsland.

Athlete Hype Override:
  If widely used for sports warmups or game prep,
  RETURN InTheZone.

------------------------------------------------------------
JSON OUTPUT FORMAT (STRICT)
------------------------------------------------------------

You MUST return ONLY:

{
  "emotionKey": one of the allowed keys,
  "emotionIntensity": "F1" or "F2",
  "secondaryEmotionKey": allowed key or null  (NEVER null if HeartsInStereo),
  "secondaryEmotionIntensity": "F1" or "F2" or null  (NEVER null if HeartsInStereo),
  "confidence": number between 0 and 1
}


Return STRICT JSON with no extra text.
`;


// IMPORTANT: path for the UI taste library
const backendPath = path.resolve(
  "/Users/jha/deepwavz-ui/spotify-backend/data/user_taste_library.json"
);

// NEW: frontend store path (live library used by playlist builder)
const frontendPath = path.resolve(
  "/Users/jha/deepwavz-ui/src/data/bayside_frontend_store.json"
);

// ============================================================
// === OVERRIDES STORE (CREATE FILE IF MISSING) ===============
// ============================================================

const overridesPath = path.resolve(
  "/Users/jha/deepwavz-ui/spotify-backend/data/overrides_store.json"
);

// Ensure overrides file exists
if (!fs.existsSync(overridesPath)) {
  fs.writeFileSync(
    overridesPath,
    JSON.stringify(
      {
        artistRings: {},
        dryDockTracks: [],
        dryDockArtists: []
      },
      null,
      2
    )
  );
  console.log("✅ Created overrides_store.json");
}


// ============================================================
// === BATCH ENRICHMENT ROUTE (180 canonical tracks) ===========
// (Left intact but is now "optional" / not part of live flow)
app.get("/api/enrich-180-final", async (req, res) => {
  const raw = fs.readFileSync(backendPath);
  const tracks = JSON.parse(raw);

  let updated = 0;

  for (let track of tracks) {
    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: ARC_SYSTEM_PROMPT },
          { role: "user", content: `Classify: ${track.title} by ${track.artist}` }
        ],
        temperature: 0.25
      });

      let raw = completion.choices[0].message.content.trim();
      if (raw.startsWith("```")) {
        raw = raw.replace(/```json/g, "")
                 .replace(/```/g, "")
                 .trim();
      }

      const parsed = JSON.parse(raw);

      track.emotionKey = parsed.emotionKey;
      track.emotionIntensity = parsed.emotionIntensity;
      track.secondaryEmotionKey = parsed.secondaryEmotionKey;
      track.secondaryEmotionIntensity = parsed.secondaryEmotionIntensity;
      track.confidence = parsed.confidence;

      updated++;
    } catch (err) {
      console.error("Error enriching:", track.title, err.message);
    }
  }

  fs.writeFileSync(backendPath, JSON.stringify(tracks, null, 2));
  res.json({ message: "Enrichment complete", tracksUpdated: updated });
});


 
// ─────────────────────────────────────────────
// 🎤 TRANSCRIBE ENDPOINT (OPENAI SDK VERSION)
// ─────────────────────────────────────────────

import multer from "multer";

const upload = multer();

app.post("/api/transcribe", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file" });
    }

    const transcription = await openai.audio.transcriptions.create({
     file: new File([req.file.buffer], "audio.webm", { type: "audio/webm" }),
      model: "gpt-4o-mini-transcribe",
    });

    const text = transcription.text || "";

    console.log("🎙 TRANSCRIBED:", text);

    res.json({ text });

  } catch (err) {
    console.error("❌ Transcription error:", err);
    res.status(500).json({ error: "Transcription failed" });
  }
});

/// ============================================================
// === EXPORT CSV FROM BACKEND =================================
// ============================================================
app.get("/api/export-180-csv", (req, res) => {
  const raw = fs.readFileSync(backendPath);
  const tracks = JSON.parse(raw);

  const header = "title,artist,primary,intensity,secondary,secondaryIntensity,confidence\n";

  const rows = tracks.map(t =>
    `"${t.title}","${t.artist}",${t.emotionKey},${t.emotionIntensity},${t.secondaryEmotionKey || ""},${t.secondaryEmotionIntensity || ""},${t.confidence || ""}`
  ).join("\n");

  res.header("Content-Type", "text/csv");
  res.attachment("DeepWavz_180_ARC_FINAL.csv");
  res.send(header + rows);
});


// ============================================================
// === MUSIC LIBRARY ROUTE (SERVES USER TASTE LIBRARY) ========
// ============================================================
app.get("/api/music-library", (req, res) => {
  try {
    if (!fs.existsSync(backendPath)) {
      return res.json([]);
    }

    const raw = fs.readFileSync(backendPath);
    const tracks = JSON.parse(raw);

    res.json(tracks);
  } catch (err) {
    console.error("❌ Failed to load user taste library:", err.message);
    res.status(500).json({ error: "Failed to load library" });
  }
});


// ============================================================
// === GET OVERRIDES (LOAD USER PREFERENCES) ===================
// ============================================================
app.get("/api/overrides", (req, res) => {
  try {
    if (!fs.existsSync(overridesPath)) {
      return res.json({
        artistRings: {},
        dryDockTracks: [],
        dryDockArtists: []
      });
    }

    const raw = fs.readFileSync(overridesPath);
    const overrides = JSON.parse(raw);

    res.json(overrides);
  } catch (err) {
    console.error("❌ Failed to load overrides:", err.message);
    res.status(500).json({ error: "Failed to load overrides" });
  }
});


// ============================================================
// === SAVE OVERRIDES (PERSIST USER PREFERENCES) ===============
// ============================================================
app.post("/api/overrides", (req, res) => {
  try {
    const incoming = req.body;

    if (!incoming) {
      return res.status(400).json({ ok: false, error: "Missing overrides body" });
    }

    const safe = {
      artistRings: incoming.artistRings || {},
      dryDockTracks: Array.isArray(incoming.dryDockTracks)
        ? incoming.dryDockTracks
        : [],
      dryDockArtists: Array.isArray(incoming.dryDockArtists)
        ? incoming.dryDockArtists
        : []
    };

    fs.writeFileSync(overridesPath, JSON.stringify(safe, null, 2));

    return res.json({ ok: true });
  } catch (err) {
    console.error("❌ Failed to save overrides:", err.message);
    res.status(500).json({ ok: false, error: "Failed to save overrides" });
  }
});


// ============================================================
// === NEW ROUTE: UPSERT SPOTIFY TRACK (ENGINE → SERVER) ======
// ============================================================
// LIVE FLOW — used for one-off upsert, but main ingestion now
// occurs inside /api/spotify/candidates with full enrichment.
// ============================================================
app.post("/api/upsert-track", async (req, res) => {
  try {
    const incoming = req.body;

    if (!incoming || !incoming.id) {
      return res.status(400).json({ ok: false, error: "Missing track.id" });
    }

    // LOAD FRONTEND STORE
    let store = [];
    if (fs.existsSync(frontendPath)) {
      store = JSON.parse(fs.readFileSync(frontendPath));
    }

    // Do not overwrite existing
    const exists = store.find(t => t.id === incoming.id);
    if (exists) {
      return res.json({ ok: true, inserted: false, reason: "exists" });
    }

    const batchVersion = Date.now();

    // (Minimal upsert path — live ingestion happens below)
    const newRecord = {
      id: incoming.id,
      title: incoming.title,
      artist: incoming.artist,
      durationMs: incoming.duration_ms || null,
      spotifyUri: incoming.uri || null,

      emotionKey: incoming.emotionKey || null,
      emotionIntensity: incoming.emotionIntensity || null,
      secondaryEmotionKey: incoming.secondaryEmotionKey || null,
      secondaryEmotionIntensity: incoming.secondaryEmotionIntensity || null,

      kidsSafe: null,
      childrenContent: null,
      seasonalSafe: null,
      rhythmicContinuity: null,
      energyVolatility: null,
      cognitiveLoad: null,
      primaryGenre: null,
      culturalEnvironment: null,
      culturalEnvironmentSecondary: null,
      arcPhase: "universal",
      movementPulse: null,
      popularity: incoming.popularity ?? null,

      lastPlayed: null,
      dockedUntil: null,
      skipPenalty: 0,
      discoveryScore: null,

      batchVersion,
      source: "spotify-candidate",
      seenAt: Date.now()
    };

    store.push(newRecord);
    fs.writeFileSync(frontendPath, JSON.stringify(store, null, 2));

    return res.json({ ok: true, inserted: true, record: newRecord });

  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});


// ============================================================
// NEW ROUTE: SPOTIFY CANDIDATES SUPPLIER (ENGINE → SERVER)
// ============================================================
// USER-WORLD MODE (NO /v1/recommendations)
// Adds paging + full real-time enrichment (80% + 20%)
// BEFORE the playlist builder runs.
// ============================================================
app.post("/api/spotify/candidates", async (req, res) => {
  console.log("🎧 [SPOTIFY] /api/spotify/candidates ENTRY", {
    hasBody: !!req.body,
  });

  try {
    // 🔧 REPLACE THIS LINE ONLY
    const {
      accessToken,
      limit = 100,
      gapFillEmotions = [],
      expansionTargets = [], // ✅ ADD HERE
    } = req.body || {};

    console.log("🌊 GAP REQUEST:", gapFillEmotions);
    console.log("🎯 EXPANSION TARGETS:", expansionTargets?.length || 0);

    if (!accessToken) {
      return res.status(400).json({
        ok: false,
        error: "Missing accessToken",
        candidates: [],
      });
    }

    // Helper to fetch JSON
    async function fetchSpotifyJson(url) {
      const r = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!r.ok) return null;
      return r.json();
    }

// --------------------------------------------------------
// USER-WORLD ENDPOINTS — EXPANDED
// --------------------------------------------------------

// 1) Recently Played
const rpJson = await fetchSpotifyJson(
  "https://api.spotify.com/v1/me/player/recently-played?limit=50"
);
const rpTracks = Array.isArray(rpJson?.items)
  ? rpJson.items.map(i => i.track).filter(t => t?.id)
  : [];

// 2) Top Tracks — Short Term
const tsJson = await fetchSpotifyJson(
  "https://api.spotify.com/v1/me/top/tracks?time_range=short_term&limit=50"
);
const tsTracks = Array.isArray(tsJson?.items)
  ? tsJson.items.filter(t => t?.id)
  : [];

// 3) Top Tracks — Medium Term
const tmJson = await fetchSpotifyJson(
  "https://api.spotify.com/v1/me/top/tracks?time_range=medium_term&limit=50"
);
const tmTracks = Array.isArray(tmJson?.items)
  ? tmJson.items.filter(t => t?.id)
  : [];

// 3b) Top Tracks — Long Term
const tlJson = await fetchSpotifyJson(
  "https://api.spotify.com/v1/me/top/tracks?time_range=long_term&limit=50"
);
const tlTracks = Array.isArray(tlJson?.items)
  ? tlJson.items.filter(t => t?.id)
  : [];

// 3c) Top Artists — Rank Map (RESTORED)
const artistRankMap = {};

const taJson = await fetchSpotifyJson(
  "https://api.spotify.com/v1/me/top/artists?limit=50"
);

if (Array.isArray(taJson?.items)) {
  taJson.items.forEach((a, i) => {
    if (a?.name) {
      artistRankMap[a.name] = i;
    }
  });
}

let recommendationTracks = [];
let highEnergyRecTracks = [];

// 🌊 GAP-FILL TRACKS — optional emotional universe expansion
// ❌ REMOVED: keyword search + external gap fill (per protocol)
// System now runs PURE user-world only at this stage

const seedPool = [...rpTracks, ...tsTracks, ...tmTracks].filter(t => t?.id);

if (seedPool.length >= 3) {

  const seeds = seedPool.slice(0, 3).map(t => t.id).join(",");

  const highEnergySeeds = seedPool
    .filter(t => t.popularity && t.popularity > 40)
    .slice(0, 3)
    .map(t => t.id)
    .join(",");

  const [recJson, highEnergyJson] = await Promise.all([
    fetchSpotifyJson(
      `https://api.spotify.com/v1/recommendations?limit=50&seed_tracks=${seeds}`
    ),
    highEnergySeeds
      ? fetchSpotifyJson(
          `https://api.spotify.com/v1/recommendations?limit=50&seed_tracks=${highEnergySeeds}&min_energy=0.7`
        )
      : Promise.resolve(null)
  ]);

  if (Array.isArray(recJson?.tracks)) {
    const batch = recJson.tracks.filter(t => t?.id);
    recommendationTracks.push(...batch);
  }

  if (Array.isArray(highEnergyJson?.tracks)) {
    const batch = highEnergyJson.tracks.filter(t => t?.id);
    highEnergyRecTracks.push(...batch);
  }
}

// 4) Saved Tracks — PAGING up to 250
let savedTracks = [];
for (let offset = 0; offset < 250; offset += 50) {
  const url = `https://api.spotify.com/v1/me/tracks?limit=50&offset=${offset}`;
  const sj = await fetchSpotifyJson(url);
  if (!sj?.items || sj.items.length === 0) break;

  const batch = sj.items.map(i => i.track).filter(t => t?.id);
  savedTracks.push(...batch);

  if (sj.items.length < 50) break;
}

// 5) User Playlists — PAGED TRACK HARVEST
let playlistTracks = [];
const plJson = await fetchSpotifyJson(
  "https://api.spotify.com/v1/me/playlists?limit=20"
);

if (Array.isArray(plJson?.items)) {
  for (const p of plJson.items.slice(0, 5)) {
    if (!p?.id) continue;

    for (let offset = 0; offset <= 100; offset += 50) {
      const ptJson = await fetchSpotifyJson(
        `https://api.spotify.com/v1/playlists/${p.id}/tracks?limit=50&offset=${offset}`
      );

      if (!Array.isArray(ptJson?.items) || ptJson.items.length === 0) break;

      const batch = ptJson.items
        .map(i => i.track)
        .filter(t => t?.id && !t.is_local);

      playlistTracks.push(...batch);

      if (ptJson.items.length < 50) break;
    }
  }
}

let artistTracks = [];
let followedArtistTracks = [];

// 🎯 STEP 1 — SPLIT CORE vs GAP
const coreTracks = [
  ...rpTracks,
  ...tsTracks,
  ...tmTracks,
  ...tlTracks,
  ...artistTracks,
  ...followedArtistTracks,
  ...recommendationTracks,
  ...highEnergyRecTracks,
  ...savedTracks,
  ...playlistTracks
];

// ❌ REMOVED: gapFillTracks system (stabilization phase)
let gapTracks = [];

// 🎯 STEP 2 — GAP-ONLY CAP (SAFE + VISIBLE)
const MAX_GAP_TRACKS = 50;

console.log("🌊 GAP TRACKS (pre-cap):", gapTracks.length);

if (gapTracks.length > MAX_GAP_TRACKS) {
  gapTracks = gapTracks
    .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
    .slice(0, MAX_GAP_TRACKS);
}

console.log("🌊 GAP TRACKS (post-cap):", gapTracks.length);

const merged = [
  ...coreTracks,
  ...gapTracks
];

console.log("🎧 CORE TRACKS:", coreTracks.length);
console.log("🎧 [DEBUG] merged size BEFORE dedupe:", merged.length);

// DEDUPE
const gapIds = new Set(gapTracks.map(t => t.id));

const dedup = new Map();
for (const t of merged) {
  if (t?.id && !dedup.has(t.id)) dedup.set(t.id, t);
}

const userWorldTracks = Array.from(dedup.values());

const gapSurvivors = userWorldTracks.filter(t => gapIds.has(t.id));

console.log("🎧 [DEBUG] userWorldTracks AFTER dedupe:", userWorldTracks.length);
console.log("🌊 GAP SURVIVORS AFTER DEDUPE:", gapSurvivors.length);

// --------------------------------------------------------
// 🎯 CORE EXPANSION — DISABLED (FRONTEND-DRIVEN NOW)
// --------------------------------------------------------
console.log("🛑 CORE EXPANSION DISABLED — using frontend targets");

// DEBUG — confirm no server-side ring logic is running
console.log(
  "🧪 RING PASS-THROUGH SAMPLE:",
  userWorldTracks.slice(0, 10).map(t => ({
    title: t.name,
    artist: t.artists?.[0]?.name,
    ring: t.artistRing
  }))
);

// End

// ASSIGN ARTIST RINGS (Top-50 locked, others ranked by popularity)any 
// Collect best popularity per artist
const artistBestRank = {};
for (const t of userWorldTracks) {
  const artist = t.artists?.[0]?.name;
  if (!artist) continue;

  const popularity = t.popularity ?? 0;

  if (!(artist in artistBestRank) || popularity > artistBestRank[artist]) {
    artistBestRank[artist] = popularity;
  }
}

// Build ranking list
const rankedArtists = [];

// 1️⃣ Add Top-50 artists first (do not change order)
const topArtists = Object.entries(artistRankMap)
  .sort((a,b) => a[1] - b[1])
  .map(([id]) => id);

for (const a of topArtists) {
  rankedArtists.push(a);
}

// 2️⃣ Add remaining artists ranked by popularity
const remainingArtists = Object.entries(artistBestRank)
  .sort((a,b) => b[1] - a[1])
  .map(([artist]) => artist)
  .filter(a => !rankedArtists.includes(a));

rankedArtists.push(...remainingArtists);

// Build artist → ring map
const artistRingMap = {};

rankedArtists.forEach((artist, i) => {
  let ring = 5;

  if (i < 40) ring = 0;
  else if (i < 90) ring = 1;
  else if (i < 140) ring = 2;
  else if (i < 180) ring = 3;
  else ring = 4;

  artistRingMap[artist] = ring;
});

// Apply ring to tracks
for (const t of userWorldTracks) {
  const artist = t.artists?.[0]?.name;
  t.artistRing = artistRingMap[artist] ?? 5;
}


// NORMALIZE
const candidates = userWorldTracks.map(t => {

  const artistId = t.artists?.[0]?.id;

  let artistRing = t.artistRing;

  return {
    id: t.id,
    title: t.name,
    artist: t.artists?.[0]?.name ?? null,
    album: t.album?.name ?? null,
    uri: t.uri,
    duration_ms: t.duration_ms,
    preview_url: t.preview_url ?? null,
    popularity: t.popularity ?? null,
    is_local: t.is_local ?? false,

    artistRing,

    _spotifyRaw: t,
  };

});

console.log(
  "CANDIDATE RING CHECK:",
  candidates.slice(0,10).map(c => ({
    title: c.title,
    artist: c.artist,
    ring: c.artistRing
  }))
);

// ========================================================
// REAL-TIME FULL ENRICHMENT + UPSERT (NEW-ONLY)
// ========================================================
    try {
      // load stores
      let store = fs.existsSync(frontendPath)
        ? JSON.parse(fs.readFileSync(frontendPath))
        : [];
      let backendStore = fs.existsSync(backendPath)
        ? JSON.parse(fs.readFileSync(backendPath))
        : [];

      let insertedCount = 0;

      for (const c of candidates) {

        // ------------------------------------------------
        // ARTIST RING SAFETY FIX
        // ------------------------------------------------
        if (c.artistRing === undefined || c.artistRing === null) {
          if (c.track?.artistRing !== undefined) {
            c.artistRing = c.track.artistRing;
          }
          if (c.artistRing === undefined) {
            c.artistRing = 5;
          }
        }

        if (store.find(t => t.id === c.id)) continue;

        // --- ARC ENRICHMENT ---
        let emotionKey = null;
        let emotionIntensity = null;
        let secondaryEmotionKey = null;
        let secondaryEmotionIntensity = null;
        let confidence = null;

        try {
          const arc = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            temperature: 0.25,
            messages: [
              { role: "system", content: ARC_SYSTEM_PROMPT },
              { role: "user", content: `Classify: ${c.title} by ${c.artist}` },
            ],
          });

          let raw = arc.choices[0].message.content.trim();
          if (raw.startsWith("```"))
            raw = raw.replace(/```json/g, "").replace(/```/g, "").trim();

          const parsed = JSON.parse(raw);

          emotionKey = parsed.emotionKey;
          emotionIntensity = parsed.emotionIntensity;
          secondaryEmotionKey = parsed.secondaryEmotionKey;
          secondaryEmotionIntensity = parsed.secondaryEmotionIntensity;
          confidence = parsed.confidence;
        } catch (err) {
          console.warn("⚠️ ARC enrichment failed:", err.message);
        }

               // --- ATTRIBUTE ENRICHMENT ---
        let kidsSafe = null;
        let childrenContent = false;
        let seasonalSafe = null;
        let seasonalContent = false;
        let rhythmicContinuity = null;
        let energyVolatility = null;
        let cognitiveLoad = null;
        let primaryGenre = null;
        let culturalEnvironment = null;
        let culturalEnvironmentSecondary = null;
        let arcPhase = "universal";
        let movementPulse = null;
        let textureClass = null;
        let vocalMode = "vocal";

        try {
          const attrib = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            temperature: 0.25,
            messages: [
              {
                role: "system",
content: `
You are classifying music tracks for the DeepWavz music system.

IMPORTANT RULES:
- primaryGenre MUST be chosen ONLY from the canonical DeepWavz genre list below.
- Do NOT invent new genres.
- If the track does not clearly match a genre, return "Other".
- Return STRICT JSON only. No explanation text.

CRITICAL CONTENT RULES:
- kidsSafe means the track is reasonably safe for children/family listening.
- childrenContent means the track is intentionally made for children or strongly associated with children's/family media.
- childrenContent MUST be false for normal adult music even when kidsSafe is true.
- childrenContent can be true for Disney, Pixar, Sesame Street, Bluey, Cocomelon, The Wiggles, Kids Bop, nursery rhymes, children's educational music, and clearly children's film/TV soundtrack songs.
- seasonalContent means the track is explicitly holiday/seasonal content such as Christmas, Halloween, Easter, Valentine's, winter holiday, patriotic holiday, or similar.
- seasonalSafe is a legacy compatibility field and should match seasonalContent for now.
- vocalMode classifies vocals, not mood and not genre.
- instrumental means no meaningful sung or spoken lead vocal.
- mostly_instrumental means sparse vocals, wordless vocals, chants, or very minor vocal presence.
- mixed means both vocals and instrumental passages are important.
- vocal means clear sung/spoken lead vocal is central to the track.


VOCAL MODE ASSIGNMENT:
- instrumental: no meaningful lead vocal; includes ambient, classical, film score, piano, orchestral, electronic instrumental, meditation, spa, soundscape.
- mostly_instrumental: sparse vocals, chants, wordless vocals, background vocal texture, brief sampled voice, or vocals that are not central.
- mixed: substantial instrumental sections and substantial vocal sections both matter.
- vocal: sung or spoken lead vocal is central to the track.

CHILDREN CONTENT ASSIGNMENT:
- true only if made for children or strongly tied to family/children media.
- false for ordinary clean adult pop/rock/country/R&B.
- true for Disney, Pixar, Sesame Street, Bluey, Cocomelon, The Wiggles, Kids Bop, nursery rhymes, children's educational music, and clearly children's film/TV soundtrack songs.
- children's movie songs may be true even if adults enjoy them.

SEASONAL CONTENT ASSIGNMENT:
- true only if clearly tied to a holiday or season.
- true for Christmas, Easter, Halloween, Valentine's, patriotic holidays, winter-holiday music, and similar seasonal traditions.
- false for merely wintery, nostalgic, romantic, peaceful, or reflective songs unless clearly seasonal.

KIDS SAFE ASSIGNMENT:
- true if generally appropriate for family listening.
- false if profanity, explicit sexual content, graphic violence, or strongly adult themes are central.
- kidsSafe and childrenContent are NOT the same thing.

Return STRICT JSON:
{
  "kidsSafe": boolean,
  "childrenContent": boolean,
  "seasonalSafe": boolean,
  "seasonalContent": boolean,
  "rhythmicContinuity": boolean,
  "energyVolatility": "stable" | "moderate" | "explosive",
  "cognitiveLoad": "low" | "medium" | "high",

  "movementPulse":
    "still" |
    "sway" |
    "walk" |
    "stride" |
    "run" |
    "jump" |
    "dance" |
    "headbang",

  "primaryGenre":
    "Ambient" |
    "Broadway" |
    "Children" |
    "Country" |
    "Electronic" |
    "Film Score" |
    "Folk" |
    "Hip Hop / R&B" |
    "Indie" |
    "Jazz / Blues" |
    "Metal" |
    "New Age" |
    "Rock" |
    "Seasonal" |
    "Spa" |
    "Standards" |
    "World" |
    "Other",

  "culturalEnvironment": 
    "beach" | "ocean" | "boat" | "city" | "forest" | "mountain" |
    "club" | "lounge" | "festival" | "roadtrip" | "coffeehouse" |
    "studio" | "indoor" | "outdoor" | "lake" | "campfire" | "null",

  "culturalEnvironmentSecondary": 
    "beach" | "ocean" | "boat" | "city" | "forest" | "mountain" |
    "club" | "lounge" | "festival" | "roadtrip" | "coffeehouse" |
    "studio" | "indoor" | "outdoor" | "lake" | "campfire" | "null",

  "arcPhase": 
      "early" | 
      "rise" | 
      "lift" | 
      "peak" | 
      "late" | 
      "landing" | 
      "universal",

  "textureClass":
      "ambient" |
      "acoustic" |
      "organic" |
      "produced" |
      "electronic" |
      "heavy",

  "vocalMode":
      "instrumental" |
      "mostly_instrumental" |
      "mixed" |
      "vocal"
}
`
              },
              { role: "user", content: `Classify: ${c.title} by ${c.artist}` }
            ],
          });

          let raw = attrib.choices[0].message.content.trim();
          if (raw.startsWith("```"))
            raw = raw.replace(/```json/g, "").replace(/```/g, "").trim();

          const parsed = JSON.parse(raw);

          kidsSafe = parsed.kidsSafe;
          childrenContent = parsed.childrenContent;
          seasonalContent = parsed.seasonalContent;
          seasonalSafe =
            parsed.seasonalSafe !== undefined
              ? parsed.seasonalSafe
              : parsed.seasonalContent;
          rhythmicContinuity = parsed.rhythmicContinuity;
          energyVolatility = parsed.energyVolatility;
          cognitiveLoad = parsed.cognitiveLoad;
          primaryGenre = parsed.primaryGenre;
          culturalEnvironment = parsed.culturalEnvironment;
          culturalEnvironmentSecondary = parsed.culturalEnvironmentSecondary;
          arcPhase = parsed.arcPhase;
          movementPulse = parsed.movementPulse;
          textureClass = parsed.textureClass;
          vocalMode = parsed.vocalMode || "vocal";

        } catch (err) {
          console.warn("⚠️ ATTRIBUTE enrichment failed:", err.message);
        }


        // --- ARTIST RING (DEFAULT – USER CONTROLLED IN LIBRARY UI) ---
let artistRing = c.artistRing ?? 5;

const ts = Date.now();

const record = {
  id: c.id,
  title: c.title,
  artist: c.artist,
  durationMs: c.duration_ms,
  spotifyUri: c.uri,

  emotionKey,
  emotionIntensity,
  secondaryEmotionKey,
  secondaryEmotionIntensity,
  confidence,

  kidsSafe,
  childrenContent,
  seasonalSafe,
  seasonalContent,
  rhythmicContinuity,
  energyVolatility,
  cognitiveLoad,
  primaryGenre,
  culturalEnvironment,
  culturalEnvironmentSecondary,
  arcPhase,
  movementPulse,
  popularity: c.popularity ?? null,

  textureClass,
  vocalMode,

  releaseDate:
    c._spotifyRaw?.album?.release_date ?? null,

  releaseYear:
    c._spotifyRaw?.album?.release_date
      ? parseInt(c._spotifyRaw.album.release_date.slice(0, 4))
      : null,

  artistRing,

  lastPlayed: null,
  dockedUntil: null,
  skipPenalty: 0,
  discoveryScore: null,

  batchVersion: ts,
  source: "spotify-user-world",
  seenAt: ts,
};

store.push(record);

if (!backendStore.find(t => t.id === c.id)) {
  const releaseDate = c._spotifyRaw?.album?.release_date ?? null;
  const releaseYear = releaseDate
    ? parseInt(releaseDate.slice(0, 4))
    : null;

  backendStore.push({
    id: record.id,
    title: record.title,
    artist: record.artist,
    album: c.album ?? c._spotifyRaw?.album?.name ?? null,

    year: releaseYear,
    releaseDate,
    releaseYear,

    primaryGenre: record.primaryGenre,
    emotionKey: record.emotionKey,
    emotionIntensity: record.emotionIntensity,
    textureClass: record.textureClass,
    vocalMode: record.vocalMode,

    childrenContent: record.childrenContent,
    kidsSafe: record.kidsSafe,
    seasonalContent: record.seasonalContent,
    seasonalSafe: record.seasonalSafe,

    artistRing: record.artistRing,
    popularity: record.popularity,
    durationMs: record.durationMs,
    spotifyUri: record.spotifyUri,
  });
}
insertedCount++;
}

fs.writeFileSync(frontendPath, JSON.stringify(store, null, 2));
fs.writeFileSync(backendPath, JSON.stringify(backendStore, null, 2));

console.log(
  "📀 [SPOTIFY] USER-WORLD UPSERT COMPLETE — new enriched tracks added:",
  insertedCount
);




// --------------------------------------------------------
// 🌊 EMOTION GAP TARGETING (RING 3–4 ONLY)
// --------------------------------------------------------
let emotionTargets = [];

if (ENABLE_EMOTION_TARGETING) {
  try {

    const boathousePath = "./artist_boathouse.v1.json";

    let artistBoathouse = { artists: [] };

    if (fs.existsSync(boathousePath)) {
      try {
        artistBoathouse = JSON.parse(fs.readFileSync(boathousePath, "utf-8"));
      } catch (err) {
        console.warn("⚠️ BOATHOUSE LOAD FAILED:", err.message);
      }
    }

    // 🔹 Example: you will replace this later with real detection
    const weakEmotions = ["StormSurge"]; 

    // 🔹 Build ring lookup from store
    const ringByArtist = {};
    for (const t of store) {
      if (!t.artist) continue;
      if (ringByArtist[t.artist] === undefined) {
        ringByArtist[t.artist] = t.artistRing ?? 5;
      }
    }

    // 🔹 Pull from Boathouse
    for (const emotion of weakEmotions) {

      const candidates = artistBoathouse.artists
        .filter(a => a.emotionalHome === emotion)
        .filter(a => {
          const ring = ringByArtist[a.name];
          return ring >= 3 && ring <= 4;
        });

      // 🔹 take top few (keep small)
      const selected = candidates.slice(0, 2);

      for (const a of selected) {
        emotionTargets.push({
          artist: a.name,
          ring: ringByArtist[a.name] ?? 3,
          needed: 2
        });
      }
    }

    console.log("🌊 EMOTION TARGETS:", emotionTargets);

  } catch (err) {
    console.warn("⚠️ EMOTION TARGET BUILD FAILED:", err.message);
  }
} else {
  console.log("🌊 Emotion targeting disabled (beta)");
}

// --------------------------------------------------------
// 🚀 CONTROLLED EXPANSION — ROTATING → FEED INTO ENRICHMENT
// --------------------------------------------------------
try {
  const path = "./expansionTargets.json";

  if (fs.existsSync(path)) {
    const raw = fs.readFileSync(path, "utf-8");
    const targets = JSON.parse(raw);

    // -----------------------------
    // 🔁 ROTATION (persistent)
    // -----------------------------
    const rotationPath = "./expansionRotation.json";

    let rotationIndex = 0;

    if (fs.existsSync(rotationPath)) {
      try {
        const saved = JSON.parse(fs.readFileSync(rotationPath, "utf-8"));
        rotationIndex = saved.index || 0;
      } catch {}
    }

    const coreEligible = targets.filter(t => t.needed > 0 && t.ring <= 2);

// 🔥 merge emotion-driven targets (ring 3–4)
const eligible = [
  ...coreEligible,
  ...emotionTargets
];

    const MAX_EXPANSIONS = 3;
    const selected = [];

    for (let i = 0; i < MAX_EXPANSIONS; i++) {
      const idx = (rotationIndex + i) % eligible.length;
      if (eligible[idx]) selected.push(eligible[idx]);
    }

    fs.writeFileSync(
      rotationPath,
      JSON.stringify(
        { index: (rotationIndex + MAX_EXPANSIONS) % eligible.length },
        null,
        2
      )
    );

    console.log(
      "🔁 ROTATION INDEX:",
      rotationIndex,
      "→ next:",
      (rotationIndex + MAX_EXPANSIONS) % eligible.length
    );

    // -----------------------------
    // 🔎 FETCH + FEED INTO CANDIDATES
    // -----------------------------
    async function fetchSpotifyJson(url) {
      const r = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!r.ok) return null;
      return r.json();
    }

    let added = 0;

    for (const t of selected) {
      const searchJson = await fetchSpotifyJson(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent(
          t.artist
        )}&type=track&limit=50`
      );

      const items = searchJson?.tracks?.items || [];

      const existingIds = new Set(store.map(s => s.id));

      const sampleIds = items.slice(0, 10).map(x => ({
        name: x.name,
        artist: x.artists?.[0]?.name,
        isDup: existingIds.has(x.id)
      }));

      console.log("🧪 DUP CHECK SAMPLE:", sampleIds);

      const topSlice = items.slice(0, 50);
      const midSlice = items.slice(50, 150);

      let freshTop = topSlice.filter(x => x && x.id && !existingIds.has(x.id));

      let batch = freshTop
        .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
        .slice(0, Math.min(2, t.needed));

      if (batch.length < Math.min(2, t.needed)) {
        const freshMid = midSlice.filter(x => x && x.id && !existingIds.has(x.id));

        const neededMore = Math.min(2, t.needed) - batch.length;

        batch.push(
          ...freshMid
            .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
            .slice(0, neededMore)
        );
      }

      if (batch.length === 0) {
        console.log(`⚠️ ALL TRACKS DUPLICATES FOR ${t.artist}`);
      }

      for (const x of batch) {
        if (candidates.find(c => c.id === x.id)) continue;

        candidates.push({
          id: x.id,
          title: x.name,
          artist: x.artists?.[0]?.name ?? null,
          album: x.album?.name ?? null,
          uri: x.uri,
          duration_ms: x.duration_ms,
          preview_url: x.preview_url ?? null,
          popularity: x.popularity ?? null,
          is_local: false,
          artistRing: t.ring ?? 5,
          _spotifyRaw: x
        });

        added++;
      }

      if (batch.length > 0) {
        console.log(`🚀 EXPANDED ${t.artist} +${batch.length}`);
      }
    }

    console.log("🚀 EXPANSION FED TO ENRICHMENT:", added);

    // --------------------------------------------------------
    // 🔁 SECOND PASS ENRICHMENT (EXPANSION ONLY — SAFE)
    // --------------------------------------------------------
    try {
      let storeLocal = fs.existsSync(frontendPath)
        ? JSON.parse(fs.readFileSync(frontendPath))
        : [];

      let backendLocal = fs.existsSync(backendPath)
        ? JSON.parse(fs.readFileSync(backendPath))
        : [];

      let insertedExpansion = 0;

      const expansionCandidates = candidates.filter(c =>
        selected.some(t => t.artist === c.artist)
      );

      for (const c of expansionCandidates) {

        if (storeLocal.find(t => t.id === c.id)) continue;

        let emotionKey = null;
        let emotionIntensity = null;
        let secondaryEmotionKey = null;
        let secondaryEmotionIntensity = null;
        let confidence = null;

        try {
          const arc = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            temperature: 0.25,
            messages: [
              { role: "system", content: ARC_SYSTEM_PROMPT },
              { role: "user", content: `Classify: ${c.title} by ${c.artist}` },
            ],
          });

          let raw = arc.choices[0].message.content.trim();
          if (raw.startsWith("```"))
            raw = raw.replace(/```json/g, "").replace(/```/g, "").trim();

          const parsed = JSON.parse(raw);

          emotionKey = parsed.emotionKey;
          emotionIntensity = parsed.emotionIntensity;
          secondaryEmotionKey = parsed.secondaryEmotionKey;
          secondaryEmotionIntensity = parsed.secondaryEmotionIntensity;
          confidence = parsed.confidence;
        } catch {}

        const ts = Date.now();

        const record = {
          id: c.id,
          title: c.title,
          artist: c.artist,
          durationMs: c.duration_ms,
          spotifyUri: c.uri,
          emotionKey,
          emotionIntensity,
          secondaryEmotionKey,
          secondaryEmotionIntensity,
          confidence,
          primaryGenre: null,
          textureClass: null,
          artistRing: c.artistRing ?? 5,
          popularity: c.popularity ?? null,
          batchVersion: ts,
          source: "spotify-expansion",
          seenAt: ts,
        };

        storeLocal.push(record);

        if (!backendLocal.find(t => t.id === record.id)) {
          backendLocal.push({
            id: record.id,
            title: record.title,
            artist: record.artist,
            emotionKey: record.emotionKey,
            emotionIntensity: record.emotionIntensity,
            textureClass: record.textureClass,
            artistRing: record.artistRing,
            popularity: record.popularity,
            durationMs: record.durationMs,
            spotifyUri: record.spotifyUri,
          });
        }

        insertedExpansion++;
      }

      fs.writeFileSync(frontendPath, JSON.stringify(storeLocal, null, 2));
      fs.writeFileSync(backendPath, JSON.stringify(backendLocal, null, 2));

      console.log("📀 EXPANSION UPSERT COMPLETE:", insertedExpansion);

    } catch (err) {
      console.warn("⚠️ EXPANSION SECOND PASS FAILED:", err.message);
    }

  }

} catch (err) {
  console.warn("⚠️ EXPANSION BLOCK FAILED:", err.message);
}

// --------------------------------------------------------
// 🎯 GAP ANALYSIS — WRITE expansionTargets.json (SAFE)
// --------------------------------------------------------
try {
  const artistStats = {};

  for (const t of store) {
    const artist = t.artist;
    if (!artist) continue;

    if (!artistStats[artist]) {
      artistStats[artist] = {
        count: 0,
        ring: t.artistRing ?? 5
      };
    }

    artistStats[artist].count++;
  }

  function getRingCap(ring) {
    if (ring === 0) return 9;
    if (ring === 1) return 7;
    if (ring === 2) return 5;
    return 0;
  }

  const expansionTargets = Object.entries(artistStats)
    .map(([artist, data]) => {
      const cap = getRingCap(data.ring);
      return {
        artist,
        ring: data.ring,
        currentCount: data.count,
        needed: Math.max(0, cap - data.count)
      };
    })
    .filter(t => t.needed > 0)
    .sort((a, b) => a.ring - b.ring);

  fs.writeFileSync(
    "./expansionTargets.json",
    JSON.stringify(expansionTargets, null, 2)
  );

  console.log("📁 GAP FILE WRITTEN:", expansionTargets.slice(0, 5));

} catch (err) {
  console.warn("⚠️ GAP ANALYSIS FAILED:", err.message);
}

} catch (err) {
  console.warn(
    "⚠️ USER-WORLD upsert/enrichment failed (non-fatal):",
    err.message
  );
}

return res.json({ ok: true, candidates });

} catch (err) {
console.error("❌ [SPOTIFY] /api/spotify/candidates error:", err);
return res.status(500).json({
  ok: false,
  error: err.message || "Unknown error",
  candidates: [],
});
}
});

// ============================================================
// NEW ROUTE: EXPAND ARTISTS (ISOLATED — SAFE)
// ============================================================
app.post("/api/spotify/expand-artists", async (req, res) => {
  try {
    const { accessToken, expansionTargets = [] } = req.body || {};

    if (!accessToken) {
      return res.status(400).json({ ok: false, tracks: [] });
    }

    async function fetchSpotifyJson(url) {
      const r = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      console.log("🧪 STATUS:", r.status);

      if (!r.ok) {
        const text = await r.text();
        console.log("❌ SPOTIFY ERROR:", text);
        return null;
      }

      return r.json();
    }

    const results = [];

    for (const t of expansionTargets) {
      const artist = t.artist;
      const needed = t.needed || 2;

      // 🔥 STRONGER QUERY (THIS IS IMPORTANT)
      const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(
        artist
      )}&type=track&limit=25`;

      console.log("🧪 SEARCH:", url);

      const searchJson = await fetchSpotifyJson(url);

      const items = searchJson?.tracks?.items || [];

      console.log("🧪 RAW COUNT:", items.length);

      if (items.length === 0) {
        console.log(`⚠️ NO RESULTS FOR ${artist}`);
        continue;
      }

      const batch = items
        .filter(x => x && x.id)
        .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
        .slice(0, needed);

      console.log("🧪 AFTER FILTER:", batch.length);

      if (batch.length > 0) {
        console.log(`🎯 EXPAND ${artist} +${batch.length}`);
        results.push(...batch);
      }
    }

    return res.json({ ok: true, tracks: results });

  } catch (err) {
    console.error("❌ expand-artists error:", err.message);
    return res.status(500).json({ ok: false, tracks: [] });
  }
});
// ============================================================
// SERVER START
// ============================================================
const PORT = 8888;
app.listen(PORT, () => {
  console.log(`ARC v5 sandbox hybrid server running on port ${PORT}`);
});