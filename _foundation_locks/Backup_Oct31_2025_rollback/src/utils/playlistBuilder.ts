export function buildMoodTransitionPlaylist(
  currentMood: string,
  desiredMood: string,
  activity: string,
  discovery: number,
  duration: number,
  sourceMode: string
) {
  console.log("🧠 buildMoodTransitionPlaylist called with:", {
    currentMood,
    desiredMood,
    activity,
    discovery,
    duration,
    sourceMode,
  });

  // Temporary dummy playlist so screens compile and display
  return [
    { id: 1, title: "Calm Start", artist: "Deepwavz AI" },
    { id: 2, title: "Flow Continuum", artist: "Deepwavz AI" },
    { id: 3, title: "Uplift Horizon", artist: "Deepwavz AI" },
  ];
}
