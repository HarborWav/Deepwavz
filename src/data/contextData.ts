// DeepWavz Unified Context Data Module
// v2.0 – includes moods, activities, environments, and helper functions

import contextData from "./localContextMap.json";

// ---------- Type Definitions ----------
export interface Mood {
  name: string;
  color: string;
  energy: number;
  valence: number;
}

export type Activity = string;
export type Environment = string;

// ---------- Base Data Exports ----------
export const moods: Mood[] = contextData.moods;
export const activities: Activity[] = contextData.activities;
export const environments: Environment[] = contextData.environments;

// ---------- Utility Arrays ----------
export const moodNames = moods.map((m) => m.name);
export const moodColors = moods.map((m) => m.color);

// ---------- Helper Functions ----------

// Get a mood object by name
export const getMood = (name: string): Mood | undefined =>
  moods.find((m) => m.name.toLowerCase() === name.toLowerCase());

// Calculate difference in energy between moods
export function calculateEnergyChange(current: string, desired: string): number {
  const start = getMood(current)?.energy ?? 0.5;
  const end = getMood(desired)?.energy ?? 0.5;
  return +(end - start).toFixed(2);
}

// Calculate difference in valence (emotional brightness)
export function calculateValenceChange(current: string, desired: string): number {
  const start = getMood(current)?.valence ?? 0.5;
  const end = getMood(desired)?.valence ?? 0.5;
  return +(end - start).toFixed(2);
}

// Assign environmental weights (affecting energy preference)
export function getEnvironmentWeight(env: string): number {
  const weights: Record<string, number> = {
    "Gym / Studio": 0.2,
    "Bed / Bedroom": -0.3,
    "Outdoors / Nature": 0.1,
    "Office / Workplace": -0.1,
    "Spa / Healing Space": -0.2,
    "Home": 0,
    "Creative Studio": 0.05,
    "Event / Party Venue": 0.25,
    "Café / Restaurant": 0.05
  };
  return weights[env] ?? 0;
}

// Generate a summary of a mood journey (for playlistBuilder)
export function summarizeJourney(
  currentMood: string,
  desiredMood: string,
  environment: string
) {
  const energyChange = calculateEnergyChange(currentMood, desiredMood);
  const valenceChange = calculateValenceChange(currentMood, desiredMood);
  const envWeight = getEnvironmentWeight(environment);

  return {
    from: currentMood,
    to: desiredMood,
    environment,
    energyChange,
    valenceChange,
    environmentWeight: envWeight,
    direction:
      energyChange > 0
        ? "upbeat"
        : energyChange < 0
        ? "wind-down"
        : "steady"
  };
}
