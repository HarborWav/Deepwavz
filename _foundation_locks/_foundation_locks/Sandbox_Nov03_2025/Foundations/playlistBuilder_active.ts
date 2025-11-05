// 🎶 playlistBuilder_active.ts — Canonical10+Seasonal_AliasPatch_Nov2_2025
// -----------------------------------------------------------------------------
// ✅ Consolidates Library + Playlist genres into one canonical source
// ✅ Adds mapToCanonical() + CANONICAL_GENRES for cross-screen harmony
// ✅ Fixes invalid import → uses runtime fetch("/localMusicLibrary.json")
// ✅ Maintains full backward compatibility with previous builds
// -----------------------------------------------------------------------------

export const CANONICAL_GENRES = [
  "Classic Rock",
  "Classical / Score",
  "Easy Listening",
  "Folk / Country",
  "Hip-Hop / R&B",
  "Jazz / Blues",
  "New Age",
  "Pop / Electronic",
  "Rock",
  "World / Reggae",
  "Seasonal", // optional add-on toggle
];

// 🎯 Map raw genre to canonical version
export function mapToCanonical(g: string): string {
  const normalized = normalizeGenre(g);

  const map: Record<string, string> = {
    reggae: "World / Reggae",
    "nhac anh": "World / Reggae",
    "adult alternative pop": "Pop / Electronic",
    "alternative rock": "Rock",
    soundtrack: "Classical / Score",
    spoken: "Other",
  };

  const key = normalized.toLowerCase();
  const mapped = map[key] || normalized;

  // Clamp to known canonical list
  return CANONICAL_GENRES.includes(mapped) ? mapped : "Other";
}

console.log("🌊 DeepWavz Canonical Genre Bridge active →", CANONICAL_GENRES);

// 🔹 Core normalizeGenre() from existing system
export function normalizeGenre(g: string): string {
  if (!g) return "Other";
  return g
    .toString()
    .trim()
    .replace(/[()]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\b(\w)/g, (c) => c.toUpperCase());
}

// 🎵 Main playlist builder
export async function buildPlaylist(journey: Record<string, any>) {
  console.group("🎶 DeepWavz Playlist Builder — Canonical10+Seasonal (Nov 2 2025)");
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    selectedGenres = [],
  } = journey;

  console.log("🌊 Inputs →", journey);

  // ✅ Runtime fetch (replaces invalid import)
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  const library: any[] = await res.json();
  console.log("📚 Library loaded:", library.length, "tracks");

  const normalizedGenres = selectedGenres.map((g: string) => mapToCanonical(g));
  const validGenres = normalizedGenres.filter((g) => CANONICAL_GENRES.includes(g));

  console.log("📀 Normalized genre categories (", validGenres.length, "):", validGenres);

  const matched = library.filter((t: any) => {
    const g = mapToCanonical(t.genre || "");
    return validGenres.includes(g);
  });

  console.log("✅ buildPlaylist():", matched.length, "tracks matched.");
  console.groupEnd();
  return matched;
}

// 🔄 Optional remix handler (kept simple for compatibility)
export async function remixRejectedTracks(rejected: any[], journey: Record<string, any>) {
  console.log("🔄 Remixing rejected tracks:", rejected.length);
  const newPlaylist = await buildPlaylist(journey);
  return newPlaylist.filter((t) => !rejected.some((r) => r.title === t.title));
}
