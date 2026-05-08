import { enrichCandidatesCulturally } from "../src/Foundations/culturalWindow/enrichCandidatesCulturally.ts";


 
const sampleTracks = [
  {
    id: "1",
    title: "Highway to Hell",
    artist: "AC/DC",
    genres: ["rock", "classic rock"],
    year: 1979,
  },
  {
    id: "2",
    title: "Don't Know Why",
    artist: "Norah Jones",
    genres: ["jazz", "soul"],
    year: 2002,
  },
  {
    id: "3",
    title: "Weightless",
    artist: "Marconi Union",
    genres: ["ambient"],
    year: 2011,
  },
];

(async () => {
  const enriched = await enrichCandidatesCulturally(sampleTracks);

  console.log("🪟 CULTURAL WINDOW FULL OUTPUT");
  console.dir(enriched, { depth: null });
})();
