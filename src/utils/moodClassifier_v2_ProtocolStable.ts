// src/utils/moodClassifier_v2_ProtocolStable.ts
// -----------------------------------------------------------
// Protocol-stable version for DeepWavz.
// Maps music metadata (genre, bpm, etc.) to activity, environment, and journey tags
// -----------------------------------------------------------

export interface MinimalTrack {
  title: string;
  artist: string;
  genre: string;
  bpm: number;
  duration: number;
}

export interface Classification {
  activity: string;
  environment: string;
  journey: string;
}

// 💡 Simple rule-based mood classifier
// In the future, this can be replaced by a learned model or AI inference
export function classifyTrack(track: MinimalTrack): Classification {
  const genre = track.genre.toLowerCase();
  const bpm = track.bpm || 0;

  // Default classification
  let activity = "Relaxing";
  let environment = "Home";
  let journey = "Neutral → Calm";

  // --- GENRE-based logic ---
  if (genre.includes("rock") || genre.includes("metal")) {
    activity = "Workout";
    environment = "Gym";
    journey = bpm > 120 ? "Tired → Energized" : "Neutral → Motivated";
  } else if (genre.includes("ambient") || genre.includes("chill")) {
    activity = "Meditation";
    environment = "Home";
    journey = "Stressed → Calm";
  } else if (genre.includes("classical")) {
    activity = "Reading";
    environment = "Home";
    journey = "Neutral → Focused";
  } else if (genre.includes("pop") || genre.includes("dance")) {
    activity = "Social";
    environment = "Party";
    journey = "Neutral → Energized";
  } else if (genre.includes("jazz") || genre.includes("soul")) {
    activity = "Evening Relax";
    environment = "Lounge";
    journey = "Busy → Relaxed";
  } else if (genre.includes("electronic") || genre.includes("edm")) {
    activity = "Workout";
    environment = "Club";
    journey = "Low Energy → High Energy";
  } else if (genre.includes("folk") || genre.includes("country")) {
    activity = "Drive";
    environment = "Outdoors";
    journey = "Neutral → Reflective";
  }

  // --- BPM-based refinements ---
  if (bpm > 140) {
    journey = "Tired → Pumped";
    activity = "High Intensity";
  } else if (bpm < 80) {
    journey = "Stressed → Calm";
    activity = "Slow Flow";
  }

  return { activity, environment, journey };
}
