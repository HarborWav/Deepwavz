import { enrichTrackCulturally } from "../src/Foundations/culturalWindow/enrichTrackCulturally.ts";


async function run() {
  const profile = await enrichTrackCulturally({
    trackId: "test-123",
    title: "Highway to Hell",
    artist: "AC/DC",
    genres: ["rock"],
    year: 1979,
  });

  console.log("RESULT:", profile);
}

run().catch(console.error);
