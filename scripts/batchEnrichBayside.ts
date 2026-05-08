import { enrichTrackCulturally } from "../src/Foundations/culturalWindow/enrichTrackCulturally.ts";
import { BaysideMusicStore } from "../src/Foundations/Bay/BaysideMusicStore.ts";

const TRACKS = [
  {
    trackId: "demo-1",
    title: "Here Comes the Sun",
    artist: "The Beatles",
    year: 1969,
  },
  {
    trackId: "demo-2",
    title: "Don’t Stop Me Now",
    artist: "Queen",
    year: 1978,
  },
  {
    trackId: "demo-3",
    title: "Fix You",
    artist: "Coldplay",
    year: 2005,
  },
];

async function runBatch() {
  console.log("Running Bayside batch enrichment…");

  for (let i = 0; i < TRACKS.length; i++) {
    const t = TRACKS[i];

    console.log(`[${i + 1}/${TRACKS.length}] ${t.artist} — ${t.title}`);

    try {
      const profile = await enrichTrackCulturally({
        trackId: t.trackId,
        title: t.title,
        artist: t.artist,
        year: t.year,
      });

      BaysideMusicStore.upsert({
        trackId: t.trackId,
        title: t.title,
        artist: t.artist,
        culturalProfile: profile,
        source: "batch-demo",
        seenAt: Date.now(),
      });
    } catch (err) {
      console.warn("Enrichment failed:", t.title, err);
    }
  }

  const count = BaysideMusicStore.exportAll().length;
  console.log("Bayside enrichment complete. Records:", count);
}

runBatch().catch(err => {
  console.error("Batch crashed:", err);
});
