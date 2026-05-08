// 🌊 spotifyFetch.ts — DeepWavz Spotify Library Integration
// 🕓 Created: Dec 6, 2025 — Huber Protocol (Additive Only)
// -----------------------------------------------------------------------------
// Purpose:
//   • Fetch user's top artists, top tracks, saved tracks, recently played
//   • Fetch audio features (energy, valence, tempo, etc.)
//   • Provide a single master "fetchUserLibrary" aggregator
//   • Cache results for playlist builder
// -----------------------------------------------------------------------------
// Dependencies:
//   • getSpotifyAccessToken() from spotifyAuth_PKCE
//   • No UI or screen code modified
// -----------------------------------------------------------------------------

import { getSpotifyAccessToken } from "./spotifyAuth_PKCE";

// -----------------------------------------------------------------------------
// 🔧 Generic GET wrapper for all Spotify endpoints
// -----------------------------------------------------------------------------
async function spotifyGET(url: string) {
  const token = getSpotifyAccessToken();
  if (!token) throw new Error("No Spotify access token available");

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const err = await response.text();
    console.error("❌ Spotify GET error:", err);
    throw new Error("Spotify API error");
  }

  return response.json();
}

// -----------------------------------------------------------------------------
// 🎨 Fetch Top Artists
// -----------------------------------------------------------------------------
export async function fetchTopArtists(limit = 20) {
  return spotifyGET(
    `https://api.spotify.com/v1/me/top/artists?limit=${limit}`
  );
}

// -----------------------------------------------------------------------------
// 🎵 Fetch Top Tracks
// -----------------------------------------------------------------------------
export async function fetchTopTracks(limit = 20) {
  return spotifyGET(
    `https://api.spotify.com/v1/me/top/tracks?limit=${limit}`
  );
}

// -----------------------------------------------------------------------------
// 💾 Fetch Saved Tracks ("Your Library")
//    Pagination-safe: continues until no more pages or max reached.
// -----------------------------------------------------------------------------
export async function fetchSavedTracks(max = 300) {
  let url: string | null =
    `https://api.spotify.com/v1/me/tracks?limit=50`;

  const items: any[] = [];

  while (url && items.length < max) {
    const data = await spotifyGET(url);
    items.push(...data.items);
    url = data.next; // Spotify provides next-page URL
  }

  return items;
}

// -----------------------------------------------------------------------------
// 🔁 Recently Played
// -----------------------------------------------------------------------------
export async function fetchRecentlyPlayed(limit = 50) {
  return spotifyGET(
    `https://api.spotify.com/v1/me/player/recently-played?limit=${limit}`
  );
}

// -----------------------------------------------------------------------------
// 🔬 Audio Features (energy, valence, bpm, etc.)
//   • Spotify accepts up to 100 IDs at once
// -----------------------------------------------------------------------------
export async function fetchAudioFeatures(trackIds: string[]) {
  const results: any[] = [];

  for (let i = 0; i < trackIds.length; i += 100) {
    const chunk = trackIds.slice(i, i + 100);
    const data = await spotifyGET(
      `https://api.spotify.com/v1/audio-features?ids=${chunk.join(",")}`
    );
    results.push(...data.audio_features);
  }

  return results;
}

// -----------------------------------------------------------------------------
// 🧠 MASTER: Fetch full user library in one operation
//   • Top Artists
//   • Top Tracks
//   • Saved Tracks
//   • Recently Played
//   • Audio Features (merged from all sets)
// -----------------------------------------------------------------------------
export async function fetchUserLibrary() {
  console.log("🌊 Fetching Spotify user library...");

  const [topArtists, topTracks, savedTracks, recent] = await Promise.all([
    fetchTopArtists(20),
    fetchTopTracks(20),
    fetchSavedTracks(300),
    fetchRecentlyPlayed(50),
  ]);

  const allTrackIds = new Set<string>();

  topTracks.items?.forEach((t: any) => allTrackIds.add(t.id));
  savedTracks?.forEach((t: any) => allTrackIds.add(t.track.id));
  recent.items?.forEach((r: any) => allTrackIds.add(r.track.id));

  const audioFeatures = await fetchAudioFeatures([...allTrackIds]);

  return {
    topArtists,
    topTracks,
    savedTracks,
    recent,
    audioFeatures,
  };
}

// -----------------------------------------------------------------------------
// 💽 Cache library in localStorage for instant reuse
// -----------------------------------------------------------------------------
export async function loadAndCacheLibrary() {
  const lib = await fetchUserLibrary();
  localStorage.setItem("dw_spotify_library", JSON.stringify(lib));
  console.log("💾 Cached Spotify library → dw_spotify_library");
  return lib;
}

// -----------------------------------------------------------------------------
// 🎯 Spotify Candidate Fetcher for Harbor Engine (Streaming Mode)
//   • Sends full journey object to backend
//   • Backend returns fully-normalized HarborTrack[] candidates
//   • Replaces old stub transparently
// -----------------------------------------------------------------------------
export async function fetchSpotifyCandidates(journey: any) {
  try {
    console.log("🌊 Requesting Spotify candidates for journey:", journey);

    const response = await fetch("http://localhost:8888/api/spotify/candidates", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(journey),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("❌ Failed to fetch Spotify candidates:", errText);
      return [];
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      console.warn("⚠️ Spotify candidate response not an array:", data);
      return [];
    }

    console.log(`🎧 Received ${data.length} Spotify candidates`);
    return data;
  } catch (err) {
    console.error("❌ Network error fetching Spotify candidate pool:", err);
    return [];
  }
}

// 🌊 End spotifyFetch.ts — Safe, Additive, No Breaking Changes
