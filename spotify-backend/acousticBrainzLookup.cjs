// -----------------------------------------------------------------------------
// 🎧 DeepWavz AcousticBrainz EV Provider
// -----------------------------------------------------------------------------
// Provides:
//   getEVFromCacheOrAB(track)
// Responsibilities:
//   • Search MusicBrainz for MBID
//   • Query AcousticBrainz for EV + Tempo
//   • Normalize values to 0.0–1.0
//   • Cache results in evCache.json
//   • Return { energy, valence, tempo, ev_source }
// -----------------------------------------------------------------------------

const fs = require("fs");
const path = require("path");
const fetch = (...args) => import("node-fetch").then(({default: f}) => f(...args));


// Cache file location
const CACHE_PATH = path.join(__dirname, "evCache.json");

// Load or initialize cache
let CACHE = {};
try {
  CACHE = JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
} catch {
  CACHE = {};
}

// Helper to save cache safely
function saveCache() {
  try {
    fs.writeFileSync(CACHE_PATH, JSON.stringify(CACHE, null, 2));
  } catch (err) {
    console.warn("⚠️ Could not save EV cache:", err);
  }
}

// Normalize helper → ensures values between 0.0 and 1.0
function normalize01(x) {
  if (typeof x !== "number" || isNaN(x)) return null;
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

// Normalize tempo relative to 0–200 bpm for ML consistency
function normalizeTempo(bpm) {
  if (!bpm || isNaN(bpm)) return null;
  return Math.max(0, Math.min(1, bpm / 200));
}

// -----------------------------------------------------------------------------
// 1. MusicBrainz search → get MBID
// -----------------------------------------------------------------------------
async function lookupMBID(track) {
  if (!track.title) return null;

  const title = encodeURIComponent(track.title);
  const artist = encodeURIComponent(track.artist || "");

  const url = `https://musicbrainz.org/ws/2/recording/?query=recording:"${title}"%20AND%20artist:"${artist}"&fmt=json`;

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "DeepWavz/1.0 (OSU Research)" },
    });
    const data = await res.json();

    if (Array.isArray(data.recordings) && data.recordings.length > 0) {
      return data.recordings[0].id; // MBID
    }
  } catch (err) {
    console.warn("⚠️ MBID search failed for:", track.title, err);
  }

  return null;
}

// -----------------------------------------------------------------------------
// 2. AcousticBrainz lookup using MBID
// -----------------------------------------------------------------------------
async function lookupAcousticBrainz(mbid) {
  if (!mbid) return null;

  const url = `https://acousticbrainz.org/${mbid}/high-level`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();

    // Energy (danceability > strength)
    const dance = data?.highlevel?.danceability?.all || {};
    const energyRaw = dance["danceable"] || 0.5;

    // Valence (mood_happy > strength)
    const happy = data?.highlevel?.mood_happy?.all || {};
    const valenceRaw = happy["happy"] || 0.5;

    // Tempo → basic/metadata/tempo
    const bpm =
      data?.rhythm?.bpm ||
      data?.tonal?.key_strength || // rare fallback
      null;

    return {
      energy: normalize01(energyRaw),
      valence: normalize01(valenceRaw),
      tempo: normalizeTempo(bpm),
    };
  } catch (err) {
    console.warn("⚠️ AcousticBrainz lookup failed:", mbid, err);
    return null;
  }
}

// -----------------------------------------------------------------

// -----------------------------------------------------------------------------
// 3. Unified provider → MBID lookup + AcousticBrainz + Cache
// -----------------------------------------------------------------------------
async function getEVFromCacheOrAB(track) {
  if (!track || !track.title) {
    return {
      energy: 0.5,
      valence: 0.5,
      tempo: 0.5,
      ev_source: "invalid",
    };
  }

  const key = `${track.title}::${track.artist || "Unknown"}`;

  // 1) Check cache
  if (CACHE[key]) {
    return { ...CACHE[key], ev_source: "cache" };
  }

  // 2) Lookup MBID
  const mbid = await lookupMBID(track);
  if (!mbid) {
    return {
      energy: 0.5,
      valence: 0.5,
      tempo: 0.5,
      ev_source: "mbid_fail",
    };
  }

  // 3) Lookup AcousticBrainz
  const ab = await lookupAcousticBrainz(mbid);
  if (!ab) {
    return {
      energy: 0.5,
      valence: 0.5,
      tempo: 0.5,
      ev_source: "ab_fail",
    };
  }

  // 4) Save to cache
  CACHE[key] = {
    energy: ab.energy,
    valence: ab.valence,
    tempo: ab.tempo,
  };
  saveCache();

  return { ...ab, ev_source: "acousticbrainz" };
}

// -----------------------------------------------------------------------------
// 4. ES Module export for server.js
// -----------------------------------------------------------------------------
module.exports = getEVFromCacheOrAB;


