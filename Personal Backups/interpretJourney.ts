// 🧠 interpretJourney.ts — Stable Voice Merge + Directional Mood Logic (Oct 28, 2025)
// -------------------------------------------------------------
// ✅ Aggregates partial transcripts into one full journey
// ✅ Detects "I want to be..." to separate current vs desired mood
// ✅ Accurately interprets environment, activity, and duration
// ✅ Saves journey to localStorage → dw_current_journey
// -------------------------------------------------------------

let accumulatedTranscript = "";
let accumulatedJourney: any = null;

export function interpretJourney(transcript: string) {
  console.group("🗣️ Sonora Interpret");
  console.log("Transcript:", transcript);

  // 🪄 Keep building full transcript as user speaks
  accumulatedTranscript += " " + transcript;
  const text = accumulatedTranscript.toLowerCase();

  // 🎯 Default structure
  const journey: any = {
    currentMood: "Neutral / Everyday",
    desiredMood: "Calm / Relaxed",
    activity: "Relaxing",
    environment: "Home",
    duration: 20,
  };

  // 🩵 Directional mood logic
  const wantIdx = text.indexOf("want to");
  const feelIdx = text.indexOf("feel");

  if (wantIdx >= 0) {
    const before = text.slice(0, wantIdx);
    const after = text.slice(wantIdx);

    if (before.includes("tired")) journey.currentMood = "Tired / Fatigued";
    else if (before.includes("sad") || before.includes("down"))
      journey.currentMood = "Sad / Melancholic";
    else if (before.includes("stressed") || before.includes("anxious"))
      journey.currentMood = "Anxious / Tense";
    else if (before.includes("happy") || before.includes("good"))
      journey.currentMood = "Happy / Uplifting";

    if (after.includes("happy")) journey.desiredMood = "Happy / Uplifting";
    else if (after.includes("calm") || after.includes("relaxed"))
      journey.desiredMood = "Calm / Relaxed";
    else if (after.includes("energized") || after.includes("pumped"))
      journey.desiredMood = "Energetic / Excited";
    else if (after.includes("motivated") || after.includes("confident"))
      journey.desiredMood = "Motivated / Confident";
    else if (after.includes("romantic") || after.includes("love"))
      journey.desiredMood = "Romantic / Warm";
    else if (after.includes("inspired") || after.includes("creative"))
      journey.desiredMood = "Inspired / Reflective";
  } else {
    // fallback if no "want to" phrasing
    if (text.includes("sad") || text.includes("down"))
      journey.currentMood = "Sad / Melancholic";
    if (text.includes("tired") || text.includes("fatigue"))
      journey.currentMood = "Tired / Fatigued";
    if (text.includes("happy") || text.includes("good"))
      journey.currentMood = "Happy / Uplifting";
    if (text.includes("stressed") || text.includes("anxious"))
      journey.currentMood = "Anxious / Tense";
  }

  // 🌍 Environment & activity
  if (text.includes("gym")) {
    journey.activity = "Workout";
    journey.environment = "Gym";
  }
  if (text.includes("office")) {
    journey.activity = "Working";
    journey.environment = "Office";
  }
  if (
    text.includes("car") ||
    text.includes("drive") ||
    text.includes("commut")
  ) {
    journey.activity = "Commuting";
    journey.environment = "Car";
  }
  if (text.includes("home")) {
    journey.environment = "Home";
  }
  if (text.includes("walk") || text.includes("outside")) {
    journey.activity = "Walking";
    journey.environment = "Outdoors";
  }

  // ⏱️ Duration extraction
  const minutesMatch = text.match(/(\d+)\s*(minute|min)/);
  if (minutesMatch) journey.duration = parseInt(minutesMatch[1]);

  // 🧩 Store latest merged journey
  accumulatedJourney = journey;

  // 💾 Persist to localStorage
  console.log("Journey:", journey);
  try {
    localStorage.setItem("dw_current_journey", JSON.stringify(journey));
  } catch (err) {
    console.error("⚠️ Failed to store journey:", err);
  }

  console.groupEnd();
  return journey;
}

// 🧹 Optional reset (for debugging or end-of-session cleanup)
export function resetInterpretation() {
  accumulatedTranscript = "";
  accumulatedJourney = null;
  console.log("🧹 Cleared accumulated journey transcript.");
}
