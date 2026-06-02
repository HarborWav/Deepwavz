// 🌊 journeyMode.ts — DeepWavz (Local vs Streaming)
// Created Dec 5, 2025 — Huber Protocol (Additive Only)
// ---------------------------------------------------------
// Purpose:
//   Provide a SINGLE place where the app stores the user's
//   chosen music source: "local" or "streaming".
//   EntryScreen_Level1 writes it.
//
//   DeepwavzUI, PlaylistBuilder, and NowPlaying read it.
//
// Safe behavior:
//   • Always writes a plain string
//   • No side effects
//   • No dependencies
// ---------------------------------------------------------

export type JourneyMode = "local" | "streaming" | "spotify";

/** Write the mode to localStorage */
export function setJourneyMode(mode: JourneyMode) {
  try {
    localStorage.setItem("dw_journey_mode", mode);
    console.log("🎚 journeyMode set →", mode);
  } catch (err) {
    console.warn("⚠ journeyMode could not be written:", err);
  }
}

/** Read the mode (default "local") */
export function getJourneyMode(): JourneyMode {
  try {
    const m = localStorage.getItem("dw_journey_mode");
    if (m === "streaming") return "streaming";
    return "local";
  } catch {
    return "local";
  }
}
