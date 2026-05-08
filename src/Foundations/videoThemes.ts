// 🌊 videoThemes.ts — Entry Screen Video Theme Map
// Huber Protocol: Additive Only — No breaking dependencies

// Import videos (add more as needed)
import gentleRipples from "@/assets/motion2Fast_gentle_water_ripples.mp4";

// This object maps theme keys → video file imports
export const ENTRY_VIDEOS = {
  gentle: gentleRipples,
  // Add future themes here (ex: sunset: sunsetVideo)
};

// The type for theme keys
export type EntryVideoKey = keyof typeof ENTRY_VIDEOS;
