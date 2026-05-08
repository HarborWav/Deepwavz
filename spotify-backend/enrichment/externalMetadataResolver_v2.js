// ============================================================================
// 🌐 DeepWavz External Metadata Resolver (Phase 2 – Stable Fallback Version)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Always provide meaningful metadata, even when Apple/YouTube/Web return 0
//   • Produce mergedDescription text for LLM-like signal extraction
//   • Derive romance/nostalgia/calm/energy likelihoods from text
//   • Return structure identical to V1 so no downstream code breaks
// ============================================================================

console.log("🎯 [V2] Resolver invoked");

import fetch from "node-fetch";

// ---------------------------------------------------------------------------
// CONSTANT: Generic fallback descriptors
// ---------------------------------------------------------------------------
const FALLBACK_TEXT = (title, artist) =>
  `"${title}" by ${artist}. Acoustic or electronic influences may apply. 
A culturally recognizable track with emotional tones that could include 
romantic, nostalgic, calm, or energetic elements.`;

// ---------------------------------------------------------------------------
// Helper: Normalize text
// ---------------------------------------------------------------------------
function normalize(text) {
  if (!text) return "";
  return String(text).toLowerCase();
}

// ---------------------------------------------------------------------------
// Helper: Extract numeric signals from descriptive text
// ---------------------------------------------------------------------------
function deriveSignalsFromText(text) {
  const t = normalize(text);

  const romanceLikelihood =
    /romantic|love|intimate|heartfelt|tender/.test(t) ? 0.7 : 0.2;

  const nostalgiaLikelihood =
    /nostalgic|memory|classic|timeless|reflective|longing/.test(t) ? 0.75 : 0.25;

  const calmLikelihood =
    /gentle|soft|acoustic|soothing|ambient|warm|chill|relax/.test(t) ? 0.7 : 0.3;

  const energyLikelihood =
    /dance|anthem|upbeat|energetic|rock|groove|driving/.test(t) ? 0.6 : 0.25;

  return {
    romanceLikelihood,
    nostalgiaLikelihood,
    calmLikelihood,
    energyLikelihood,
  };
}

// ---------------------------------------------------------------------------
// Apple search (safe wrapper)
// ---------------------------------------------------------------------------
async function safeAppleLookup(title, artist) {
  try {
    const q = encodeURIComponent(`${title} ${artist}`);
    const url = `https://itunes.apple.com/search?term=${q}&limit=1`;
    const r = await fetch(url);
    const json = await r.json();

    if (!json?.results?.length) return null;

    const item = json.results[0];

    return {
      title: item.trackName || item.collectionName || null,
      album: item.collectionName || null,
      artist: item.artistName || null,
      releaseYear: item.releaseDate ? Number(item.releaseDate.slice(0, 4)) : null,
      primaryGenre: item.primaryGenreName || null,
      editorialDescription: item.longDescription || item.shortDescription || null,
    };
  } catch (err) {
    return null;
  }
}

// ---------------------------------------------------------------------------
// YouTube search (safe wrapper)
// ---------------------------------------------------------------------------
async function safeYouTubeLookup(title, artist) {
  try {
    const q = encodeURIComponent(`${title} ${artist} official audio`);
    const url = `https://www.youtube.com/results?search_query=${q}`;
    const r = await fetch(url);
    const html = await r.text();

    const match = html.match(/"description":{"simpleText":"([^"]+)"/);
    const description = match ? match[1] : null;

    return { title: `${title} (YouTube)`, description };
  } catch (err) {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Web snippet fallback (safe wrapper)
// ---------------------------------------------------------------------------
async function safeWebSnippet(title, artist) {
  try {
    const q = encodeURIComponent(`${title} ${artist} song review meaning`);
    const url = `https://duckduckgo.com/?q=${q}&format=json`;
    const r = await fetch(url);
    const json = await r.json();
    const snippet = json?.AbstractText || null;
    return { snippet };
  } catch (err) {
    return null;
  }
}

// ---------------------------------------------------------------------------
// MAIN RESOLVER (Phase 2)
// ---------------------------------------------------------------------------
export async function resolveExternalMetadataV2({ title, artist, genres }) {
  const basePieces = [FALLBACK_TEXT(title, artist)];

  if (genres?.length) {
    basePieces.push(`Spotify genres include: ${genres.join(", ")}.`);
  }

  const apple = await safeAppleLookup(title, artist);
  if (apple?.editorialDescription) basePieces.push(apple.editorialDescription);

  const youtube = await safeYouTubeLookup(title, artist);
  if (youtube?.description) basePieces.push(youtube.description);

  const web = await safeWebSnippet(title, artist);
  if (web?.snippet) basePieces.push(web.snippet);

  const mergedDescription = basePieces.join(" ").trim();

  // 7) Extract base signals from description text
  let signals = deriveSignalsFromText(mergedDescription);

  // ---------------------------------------------------------------------------
  // 🎨 Fallback Boost Logic (Genre / Artist Based)
  // ---------------------------------------------------------------------------
  // If Apple/YouTube/Web returned nothing meaningful, mergedDescription will be
  // mostly fallback text. In that case, boost signals using genre and artist cues.

  let boosted = { ...signals };

  // Quick check helper
  const has = (arr, ...keywords) =>
    (arr || []).some(g =>
      keywords.some(k => (g || "").toLowerCase().includes(k.toLowerCase()))
    );

  const artistLC = (artist || "").toLowerCase();

  // Folk / Acoustic / Indie → Low Tide + Still Waters
  if (
    has(genres, "folk", "acoustic", "singer-songwriter", "indie", "americana") ||
    ["iron & wine", "jack johnson", "bon iver", "gregory alan isakov"].some(a =>
      artistLC.includes(a)
    )
  ) {
    boosted.calmLikelihood += 0.25;
    boosted.nostalgiaLikelihood += 0.15;
    boosted.energyLikelihood -= 0.15;
  }

  // Ambient / Neoclassical
  if (has(genres, "ambient", "neoclassical", "piano", "new age", "instrumental")) {
    boosted.calmLikelihood += 0.3;
    boosted.nostalgiaLikelihood += 0.2;
    boosted.energyLikelihood -= 0.2;
  }

  // Pop / Dance Pop → Full Sail
  if (has(genres, "pop", "dance pop", "electropop", "modern rock")) {
    boosted.energyLikelihood += 0.25;
  }

  // Rock / Hard Rock / Metal → Storm Surge
  if (has(genres, "rock", "hard rock", "metal", "alt rock", "punk")) {
    boosted.energyLikelihood += 0.35;
    boosted.calmLikelihood -= 0.15;
  }

  // Classical / Orchestral
  if (has(genres, "classical", "orchestral", "soundtrack", "score")) {
    boosted.calmLikelihood += 0.3;
    boosted.nostalgiaLikelihood += 0.25;
  }

  // Clamp 0–1
  for (const key of Object.keys(boosted)) {
    boosted[key] = Math.max(0, Math.min(1, boosted[key]));
  }

  signals = boosted;

  // 8) Return structure identical to V1 resolver
  return {
    apple,
    youtube,
    web,
    mergedDescription,
    signals,
  };
}
// ---------------------------------------------------------------------------
// COMPAT WRAPPER (matches V1 signature for worker compatibility)
// ---------------------------------------------------------------------------
export async function fetchExternalMetadata({ title, artist, genres }) {
  return resolveExternalMetadataV2({ title, artist, genres });
}

