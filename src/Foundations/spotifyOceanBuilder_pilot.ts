// 🧪 Spotify Ocean Builder — PILOT (Bones Only)
// -----------------------------------------------------------------------------
// Purpose:
// - Prove we can fetch a Spotify "ocean" (candidate pool)
// - Return tracks in a shape the existing builder can see
// - NO intelligence, NO AI, NO emotions
//
// This file is intentionally simple and disposable.
// -----------------------------------------------------------------------------

import { spotifyGET } from "@/Integrations/spotifyWebAPI";

// -----------------------------------------------------------------------------
// Types (minimal — structure only, no values)
// -----------------------------------------------------------------------------

export type SpotifyOceanPilotParams = {
  genres: string[];       // e.g. ["rock"]
  discovery: number;      // 0–100
};

export type SpotifyOceanTrack = {
  id: string;
  uri: string;
  name: string;
  artists: { name: string }[];
  duration_ms: number;
};

// -----------------------------------------------------------------------------
// Helper: decide target ocean size (very rough for pilot)
// -----------------------------------------------------------------------------

function getTargetOceanSize(discovery: number): number {
  return discovery < 50 ? 150 : 300;
}

// -----------------------------------------------------------------------------
// MAIN ENTRY — BUILD OCEAN (PILOT)
// -----------------------------------------------------------------------------

export async function buildSpotifyOceanPilot(
  params: SpotifyOceanPilotParams
): Promise<SpotifyOceanTrack[]> {
  const { genres, discovery } = params;

  console.log("🌊 [OceanPilot] building ocean", {
    genres,
    discovery,
  });

  const TARGET = getTargetOceanSize(discovery);
  const ocean: SpotifyOceanTrack[] = [];
  const seen = new Set<string>();

  // ---------------------------------------------------------------------------
  // STEP 1 — For each genre, SEARCH for one playlist (pilot-safe)
  // ---------------------------------------------------------------------------

  for (const genre of genres) {
    if (ocean.length >= TARGET) break;

    try {
      const searchRes = await spotifyGET(
       `/search?q=${encodeURIComponent(genre)}&type=playlist&limit=2`
      );

      const playlist = searchRes?.playlists?.items?.[0];
      if (!playlist) continue;

      console.log("🎧 [OceanPilot] playlist found", {
        genre,
        name: playlist.name,
      });

      // -----------------------------------------------------------------------
      // STEP 2 — Pull tracks from the playlist
      // -----------------------------------------------------------------------

      const tracksRes = await spotifyGET(
        `/playlists/${playlist.id}/tracks?limit=50`
      );

      const items = tracksRes?.items || [];

      for (const item of items) {
        const track = item?.track;
        if (!track) continue;
        if (!track.id || !track.uri) continue;
        if (seen.has(track.id)) continue;

        seen.add(track.id);

        ocean.push({
          id: track.id,
          uri: track.uri,
          name: track.name,
          artists: track.artists || [],
          duration_ms: track.duration_ms,
        });

        if (ocean.length >= TARGET) break;
      }
    } catch (err) {
      console.warn("⚠️ [OceanPilot] genre fetch failed", genre, err);
    }
  }

  console.log("🌊 [OceanPilot] completed", {
    target: TARGET,
    actual: ocean.length,
  });

  return ocean;
}
