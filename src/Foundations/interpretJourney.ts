// 🧠 interpretJourney.ts — DeepWavz Voice Interpretation (Natural Language Edition)
// -----------------------------------------------------------------------------
// ✅ Full natural-speech parsing (“I’m”, “I am”, “I’ve been feeling”, etc.)
// ✅ Detects BOTH current + desired moods in complex sentences
// ✅ Fuzzy mapping (kind of tired, really anxious, super calm, etc.)
// ✅ Detects activity, environment, duration
// ✅ Logs full input + full output for debugging
// ✅ 100% backward-compatible with your existing GoldContinue logic
// -----------------------------------------------------------------------------

export function interpretJourney(spoken: string) {
  console.group("🧭 interpretJourney()");
  console.log("📝 INPUT:", spoken);

  // Save full transcript for AI playlist builder
  try {
    localStorage.setItem("dw_last_transcript", spoken);
  } catch (err) {
    console.warn("⚠️ Could not save raw transcript:", err);
  }

  const text = spoken.toLowerCase();

  // ---------------------------------------------------------------------------
  // DEFAULT STRUCTURE
  // ---------------------------------------------------------------------------
  let currentMood: string | null = null;
  let desiredMood: string | null = null;
  let activity: string | null = null;
  let environment: string | null = null;
  let duration: number | null = null;

  // ---------------------------------------------------------------------------
  // MOOD MAP (NEW — more flexible)
  // ---------------------------------------------------------------------------
  const moodMap: Record<string, string> = {
    happy: "Happy / Uplifting",
    upbeat: "Happy / Uplifting",
    good: "Happy / Uplifting",

    sad: "Sad / Melancholic",
    depressed: "Sad / Melancholic",
    down: "Sad / Melancholic",
    blue: "Sad / Melancholic",

    tired: "Tired / Fatigued",
    exhausted: "Tired / Fatigued",
    drained: "Tired / Fatigued",

    anxious: "Anxious / Tense",
    nervous: "Anxious / Tense",
    overwhelmed: "Anxious / Tense",

    calm: "Calm / Relaxed",
    relaxed: "Calm / Relaxed",
    mellow: "Calm / Relaxed",

    excited: "Energetic / Excited",
    energetic: "Energetic / Excited",
    pumped: "Energetic / Excited",

    motivated: "Motivated / Confident",
    determined: "Motivated / Confident",

    focused: "Focused / Productive",
    concentrating: "Focused / Productive",

    romantic: "Romantic / Warm",
  };

  // ---------------------------------------------------------------------------
  // CURRENT MOOD DETECTION
  // ---------------------------------------------------------------------------
  const currentPatterns = [
    /i\s*am\s+(\w+)/,
    /i'm\s+(\w+)/,
    /i\s*feel\s+(\w+)/,
    /i’ve been feeling\s+(\w+)/,
    /i have been feeling\s+(\w+)/,
    /right now i(?:'m| am)?\s+(\w+)/,
    /currently i(?:'m| am)?\s+(\w+)/,
    /i(?:'m| am)?\s+kinda\s+(\w+)/,
    /i(?:'m| am)?\s+kind of\s+(\w+)/,
    /i(?:'m| am)?\s+sort of\s+(\w+)/,
    /i(?:'m| am)?\s+really\s+(\w+)/,
    /i(?:'m| am)?\s+super\s+(\w+)/,
  ];

  for (const pattern of currentPatterns) {
    const match = text.match(pattern);
    if (match) {
      const moodWord = match[1];
      if (moodMap[moodWord]) {
        currentMood = moodMap[moodWord];
      }
    }
  }

  // ---------------------------------------------------------------------------
  // DESIRED MOOD DETECTION
  // ---------------------------------------------------------------------------

  // Case: “but I want to feel ____”
  const desireSplit = text.split(/\bbut\b/i);
  if (desireSplit.length > 1) {
    const afterBut = desireSplit[1];
    for (const word of Object.keys(moodMap)) {
      if (afterBut.includes(`feel ${word}`) || afterBut.includes(`be ${word}`)) {
        desiredMood = moodMap[word];
      }
    }
  }

  // Simple patterns
  const desiredPatterns = [
    /want to feel\s+(\w+)/,
    /want to be\s+(\w+)/,
    /i'd like to feel\s+(\w+)/,
    /i would like to feel\s+(\w+)/,
    /i need to feel\s+(\w+)/,
    /i need to be\s+(\w+)/,
  ];

  for (const pattern of desiredPatterns) {
    const match = text.match(pattern);
    if (match) {
      const moodWord = match[1];
      if (moodMap[moodWord]) {
        desiredMood = moodMap[moodWord];
      }
    }
  }

  // If desiredMood missing but currentMood exists, invert default
  if (!desiredMood && currentMood) {
    desiredMood = "Calm / Relaxed";
  }

  // ---------------------------------------------------------------------------
  // ENVIRONMENT DETECTION
  // ---------------------------------------------------------------------------
  const envMap: Record<string, string> = {
    home: "Home",
    house: "Home",
    office: "Office",
    gym: "Gym",
    car: "Car",
    bed: "In Bed",
    commute: "Commute",
    driving: "Car",
    park: "Outdoors",
    outside: "Outdoors",
    outdoors: "Outdoors",
    beach: "Beach",
    cafe: "Cafe",
  };

  for (const [key, value] of Object.entries(envMap)) {
    if (text.includes(key)) environment = value;
  }

  // ---------------------------------------------------------------------------
  // ACTIVITY DETECTION
  // ---------------------------------------------------------------------------
  const activityMap: Record<string, string> = {
    walk: "Walking",
    walking: "Walking",
    run: "Running",
    running: "Running",
    workout: "Workout",
    exercise: "Workout",
    studying: "Studying",
    work: "Working",
    working: "Working",
    relax: "Relaxing",
    relaxing: "Relaxing",
    meditate: "Meditating",
    meditating: "Meditating",
    sleep: "Sleeping",
    sleeping: "Sleeping",
    drive: "Commuting",
    driving: "Commuting",
  };

  for (const [key, value] of Object.entries(activityMap)) {
    if (text.includes(key)) activity = value;
  }

  // ---------------------------------------------------------------------------
  // DURATION DETECTION
  // ---------------------------------------------------------------------------
  const timeMatch = text.match(/(\d+)\s*(minutes?|mins?|hours?|hrs?)/);
  if (timeMatch) {
    const num = parseInt(timeMatch[1], 10);
    if (text.includes("hour")) duration = num * 60;
    else duration = num;
  }

  // ---------------------------------------------------------------------------
  // FINAL FALLBACKS
  // ---------------------------------------------------------------------------
  const journey = {
    currentMood: currentMood ?? "Neutral / Everyday",
    desiredMood: desiredMood ?? "Calm / Relaxed",
    activity: activity ?? "Relaxing",
    environment: environment ?? "Home",
    duration: duration ?? 20,
  };

  // Save structured journey
  try {
    localStorage.setItem("dw_current_journey", JSON.stringify(journey));
  } catch (err) {
    console.warn("⚠️ Could not save journey:", err);
  }

  console.log("🧭 OUTPUT:", journey);
  console.groupEnd();

  return journey;
}
