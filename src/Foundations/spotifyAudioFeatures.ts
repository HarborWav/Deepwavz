// 🌊 spotifyAudioFeatures.ts
// -----------------------------------------------------------------------------
// Spotify Audio Feature Enrichment — Supplier ONLY
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol:
// • No ranking
// • No filtering
// • No interpretation
// • Data passthrough ONLY
// -----------------------------------------------------------------------------

export type SpotifyAudioFeature = {
  id: string;
  energy: number | null;
  valence: number | null;
};

export async function fetchSpotifyAudioFeatures(
  accessToken: string,
  trackIds: string[]
): Promise<Record<string, SpotifyAudioFeature>> {
  if (!accessToken || trackIds.length === 0) {
    return {};
  }

  // Spotify limit: 100 IDs per request
  const chunks: string[][] = [];
  for (let i = 0; i < trackIds.length; i += 100) {
    chunks.push(trackIds.slice(i, i + 100));
  }

  const featureMap: Record<string, SpotifyAudioFeature> = {};

  for (const chunk of chunks) {
    const res = await fetch(
      `https://api.spotify.com/v1/audio-features?ids=${chunk.join(",")}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!res.ok) {
      console.warn("⚠️ Spotify audio-features request failed", res.status);
      continue;
    }

    const data = await res.json();

    if (!Array.isArray(data.audio_features)) continue;

    for (const f of data.audio_features) {
      if (!f || !f.id) continue;

      featureMap[f.id] = {
        id: f.id,
        energy: typeof f.energy === "number" ? f.energy : null,
        valence: typeof f.valence === "number" ? f.valence : null,
      };
    }
  }

  return featureMap;
}
