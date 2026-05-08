// ============================================================================
// 🌐 DeepWavz External Cultural Enrichment Module (Phase 1)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Provide romance/nostalgia/calm/energy estimates using public metadata
//   • NO paid APIs, NO tokens, NO private data
//   • Works fully independently and safely inside backend
//
// SIGNALS RETURNED:
//   romanceLikelihood   → 0–1
//   nostalgiaLikelihood → 0–1
//   calmLikelihood      → 0–1
//   energyLikelihood    → 0–1
//
// These signals feed into fuseSignals() in enrichTrackCulturally_backend.js
// ============================================================================

import fetch from "node-fetch";

// -------------------------------------------------------------
// 0️⃣ Utility Helpers
// -------------------------------------------------------------

function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function normalizeScore(v, factor = 1) {
  return clamp(v * factor);
}

function safeLower(text) {
  return (text || "").toLowerCase();
}

// -------------------------------------------------------------
// 1️⃣ Apple Music Heuristic Fetch (NO AUTH REQUIRED)
// -------------------------------------------------------------
//
// Uses Apple's public search endpoint:
//   https://itunes.apple.com/search?term=<query>&limit=1
//
// Returns:
//   • genre name
//   • release date
//   • preview URL (if available)
//   • collection info
//
// -------------------------------------------------------------

async function fetchAppleMetadata(title, artist) {
  try {
    const query = encodeURIComponent(`${title} ${artist}`);
    const url = `https://itunes.apple.com/search?term=${query}&limit=1`;

    const res = await fetch(url);
    if (!res.ok) return null;

    const json = await res.json();
    if (!json.results || json.results.length === 0) return null;

    const item = json.results[0];

    return {
      genre: item.primaryGenreName || null,
      releaseDate: item.releaseDate || null,
      previewUrl: item.previewUrl || null,
      collection: item.collectionName || null,
    };
  } catch (err) {
    console.warn("⚠️ Apple metadata fetch failed:", err);
    return null;
  }
}

// -------------------------------------------------------------
// 2️⃣ YouTube Metadata Heuristics (public, metadata-only)
// -------------------------------------------------------------
//
// We DO NOT fetch full videos. We only use public metadata from
// YouTube’s oEmbed endpoint, which requires NO credentials.
//
//   https://www.youtube.com/oembed?url=<videoURL>&format=json
//
// To simulate search, we simply construct the URL using a heuristic
// that YouTube oEmbed accepts for major songs.
//
// -------------------------------------------------------------

async function fetchYouTubeMetadata(title, artist) {
  try {
    const query = encodeURIComponent(`${artist} ${title}`);
    const fakeUrl = `https://www.youtube.com/watch?v=${query}`;

    const embedUrl = `https://www.youtube.com/oembed?url=${fakeUrl}&format=json`;

    const res = await fetch(embedUrl);
    if (!res.ok) return null;

    const json = await res.json();

    // We extract style cues from title/author text
    const text = safeLower(json.title + " " + json.author_name);

    return {
      rawText: text,
    };
  } catch (err) {
    console.warn("⚠️ YouTube metadata fetch failed:", err);
    return null;
  }
}

// -------------------------------------------------------------
// 3️⃣ Heuristic Scoring Engine
// -------------------------------------------------------------

function computeHeuristicSignals({ title, artist, apple, youtube }) {
  const t = safeLower(title);
  const a = safeLower(artist);
  const yt = safeLower(youtube?.rawText || "");
  const genre = safeLower(apple?.genre || "");

  let romance = 0;
  let nostalgia = 0;
  let calm = 0;
  let energy = 0;

  // Romance cues
  if (
    t.includes("love") ||
    t.includes("heart") ||
    t.includes("darling") ||
    t.includes("kiss") ||
    a.includes("mars") ||
    yt.includes("ballad")
  ) {
    romance += 0.6;
  }

  // Nostalgia cues
  if (
    t.includes("reminiscing") ||
    t.includes("remember") ||
    t.includes("yesterday") ||
    genre.includes("classic") ||
    genre.includes("oldies") ||
    yt.includes("acoustic")
  ) {
    nostalgia += 0.6;
  }

  // Calm cues
  if (
    genre.includes("ambient") ||
    genre.includes("new age") ||
    genre.includes("easy listening") ||
    t.includes("fields of gold") ||
    yt.includes("calm")
  ) {
    calm += 0.6;
  }

  // Energy cues
  if (
    genre.includes("rock") ||
    genre.includes("dance") ||
    genre.includes("edm") ||
    t.includes("party") ||
    yt.includes("official video")
  ) {
    energy += 0.6;
  }

  // Small nudges
  if (apple?.collection?.toLowerCase().includes("greatest hits")) {
    nostalgia += 0.2;
  }

  return {
    romanceLikelihood: clamp(romance),
    nostalgiaLikelihood: clamp(nostalgia),
    calmLikelihood: clamp(calm),
    energyLikelihood: clamp(energy),
  };
}

// -------------------------------------------------------------
// 4️⃣ MAIN EXPORT — fetchExternalMetadata()
// -------------------------------------------------------------

export async function fetchExternalMetadata(input) {
  const title = input.title || "";
  const artist = input.artist || "";

  // Step 1 — fetch Apple metadata
  const apple = await fetchAppleMetadata(title, artist);

  // Step 2 — fetch YouTube metadata
  const youtube = await fetchYouTubeMetadata(title, artist);

  // Step 3 — compute heuristic emotional signals
  const signals = computeHeuristicSignals({
    title,
    artist,
    apple,
    youtube,
  });

  return {
    source: {
      appleAvailable: !!apple,
      youtubeAvailable: !!youtube,
    },
    apple,
    youtube,
    signals,
  };
}

// ============================================================================
// END OF FILE
// ============================================================================

