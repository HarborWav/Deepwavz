// src/utils/moodClassifier.ts
// ------------------------------------------------------
// Assigns each track a classification object:
//  { activity, environment, journey }
// ------------------------------------------------------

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

// Example rule-based classifier
const OVERRIDES = [
  {
    test: (t: MinimalTrack) =>
      t.genre.toLowerCase().includes("ambient") ||
      t.title.toLowerCase().includes("sleep"),
    activity: "Relaxing",
    environment: "Home",
    journey: "Stressed → Calm",
  },
  {
    test: (t: MinimalTrack) =>
      t.genre.toLowerCase().includes("rock") || t.bpm > 120,
    activity: "Workout",
    environment: "Gym",
    journey: "Tired → Energized",
  },
  {
    test: (t: MinimalTrack) =>
      t.genre.toLowerCase().includes("pop") ||
      t.genre.toLowerCase().includes("dance"),
    activity: "Celebrating",
    environment: "Social",
    journey: "Neutral → Upbeat",
  },
];

export function classifyTrack(t: MinimalTrack): Classification {
  for (const rule of OVERRIDES) {
    if (rule.test(t)) {
      return {
        activity: rule.activity ?? "Relaxing",
        environment: rule.environment ?? "Home",
        journey: rule.journey ?? "Neutral → Calm",
      };
    }
  }

  // Fallback defaults
  return {
    activity: "Casual Listening",
    environment: "Home",
    journey: "Neutral → Neutral",
  };
}
