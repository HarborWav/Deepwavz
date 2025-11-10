// 🌊 DeepWavz — buildTransitionPlaylist.ts
// -----------------------------------------------------------------------------
// ⚓ Purpose: Build an emotional-arc playlist based on moodTransitionAtlas.json
// • Reads mood + environment + activity context
// • Warps energy/valence curves accordingly
// • Calls buildPlaylist() for each phase
// -----------------------------------------------------------------------------

import fs from "fs";
import path from "path";
import { buildPlaylist } from "../Rebuilder/playlistBuilder_active_v4J_PhaseAwareUniqueArtists_Nov09_2025.ts";

type TransitionInput = {
  currentMood: string;
  desiredMood: string;
  environment: string;
  activity: string;
  durationMinutes: number;
};

export async function buildTransitionPlaylist(input: TransitionInput) {
  const { currentMood, desiredMood, environment, activity, durationMinutes } = input;

  console.log("🌊 DeepWavz Transition Engine Initialized");
  console.log(`From: ${currentMood} → ${desiredMood}`);
  console.log(`Env: ${environment} | Act: ${activity} | Duration: ${durationMinutes}m\n`);

  // Load atlas data
  const atlasPath = path.resolve("src/Foundations/moodTransitionAtlas.json");
  const atlasData = JSON.parse(fs.readFileSync(atlasPath, "utf-8"));

  // Find best matching template
  let template = atlasData.find(
    (t: any) => t.fromMood === currentMood && t.toMood === desiredMood
  );
  if (!template) {
    console.warn("⚠️ No exact match found; using first entry as fallback.");
    template = atlasData[0];
  }

  // Load environment + activity modifiers (to be expanded later)
  const envMods: Record<string, number> = {
    Nature: 1.0,
    Home: 0.9,
    Gym: 1.2,
    City: 1.05,
  };
  const actMods: Record<string, number> = {
    Walking: 1.0,
    Meditation: 0.5,
    Studying: 0.8,
    Driving: 1.1,
    Sleeping: 0.4,
  };

  const tempoScale = (envMods[environment] ?? 1) * (actMods[activity] ?? 1);

  // Build curve plan
  const phases = template.phases.map((phase: string, i: number) => ({
    phase,
    energy: +(template.energyCurve[i] * tempoScale).toFixed(2),
    valence: +template.valenceCurve[i].toFixed(2),
    genre: template.genreWeights[i],
  }));

  console.table(phases);

  // Estimate minutes per phase
  const minutesPerPhase = Math.floor(durationMinutes / phases.length);

  const allTracks: any[] = [];

  for (const p of phases) {
    console.log(`\n🎧 Phase: ${p.phase} | Target ${p.energy}/${p.valence} | Genre ${p.genre}`);
    const partial = await buildPlaylist({
      currentMood,
      desiredMood,
      energy: p.energy,
      valence: p.valence,
      genre: p.genre,
      duration: minutesPerPhase,
    } as any);
    allTracks.push(...(partial || []));
  }

  console.log(`\n✅ Transition playlist built: ${allTracks.length} tracks total.`);

  return { plan: phases, tracks: allTracks };
}
