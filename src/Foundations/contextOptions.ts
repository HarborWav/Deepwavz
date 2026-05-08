// 🌊 DeepWavz Context Options — Journey-First Redesign
// -----------------------------------------------------------------------------
// Activity = Journey Intent (primary driver)
// Environment = Setting / flavor / constraint
// Shape intentionally unchanged to avoid touching DeepWavz logic
// -----------------------------------------------------------------------------

export type EnvCategory = {
  id: string;
  label: string;
  details: string[];
};

export type ActivityCategory = {
  id: string;
  label: string;
  details: string[];
};

// -----------------------------------------------------------------------------
// 🎯 ACTIVITY CATEGORIES — JOURNEY INTENTS (PRIMARY)
// Drives Spotify seeding, motion profile, rhythm tolerance, arc constraints
// -----------------------------------------------------------------------------
export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  { id: "walk", label: "Walking / Hiking", details: [] },
  { id: "cardio", label: "Cardio/Spinning", details: [] },
  { id: "dance", label: "Aerobic / Dancing", details: [] },
  { id: "strength", label: "Strength / Body", details: [] },
  { id: "flow", label: "Tai Chi / Yoga", details: [] },
  { id: "Neutral", label: "Neutral", details: [] },

  // ---------------------------------------------------------------------------
  // 🎉 EVENT FLOW — EVENT-SAFE ACTIVITIES
  // Used primarily with Environment = Events
  // Provides phase + intent signal to event subroutine
  // ---------------------------------------------------------------------------
  
];

// -----------------------------------------------------------------------------
// 🌍 ENVIRONMENT CATEGORIES — SETTING / CONSTRAINTS (SECONDARY)
// Single-level selection: detail mirrors label so one click = full selection
// -----------------------------------------------------------------------------
export const ENVIRONMENT_CATEGORIES: EnvCategory[] = [
  {
    id: "social",
    label: "Social / Party",
    details: ["Social / Party"],
  },
  {
    id: "urban",
    label: "Urban / Nightlife",
    details: ["Urban / Nightlife"],
  },
  {
    id: "roadtrip",
    label: "Roadtrip",
    details: ["Roadtrip"],
  },
  {
    id: "outdoors",
    label: "Mountains / Outdoors",
    details: ["Mountains / Outdoors"],
  },
  {
    id: "beach",
    label: "Ocean / Beach",
    details: ["Ocean / Beach"],
  },
  {
    id: "cafe",
    label: "Café / Chill",
    details: ["Café / Chill"],
  },

{
    id: "gym",
    label: "Gym",
    details: ["Gym"],
  },
  {
    id: "children",
    label: "Children",
    details: ["Children"],
  },
{
    id: "neutral",
    label: "Neutral",
    details: ["Neutral"],
  },
];

// -----------------------------------------------------------------------------
// End of contextOptions.ts
// -----------------------------------------------------------------------------
// Phase 1: Descriptive only (no enforcement)
// Phase 2: Drives Spotify pool strategy + guards
// -----------------------------------------------------------------------------
