// 🧠 interpretJourney.ts — DeepWavz Voice Interpretation (Full Context Edition)
// -------------------------------------------------------------
// ✅ Parses speech → structured journey
// ✅ Stores both structured JSON + raw transcript for AI reasoning
// ✅ Compatible with GoldContinue + AI Playlist Builder
// -------------------------------------------------------------
export function interpretJourney(spoken) {
    console.group("🗣️ Sonora Interpret");
    console.log("Transcript:", spoken);
    // 💾 Always store full spoken sentence for AI playlist builder
    try {
        localStorage.setItem("dw_last_transcript", spoken);
    }
    catch (err) {
        console.warn("⚠️ Could not save raw transcript:", err);
    }
    const text = spoken.toLowerCase();
    // ---------- Default Structure ----------
    let currentMood = "Neutral / Everyday";
    let desiredMood = "Calm / Relaxed";
    let activity = "Relaxing";
    let environment = "Home";
    let duration = 20;
    // ---------- Moods ----------
    const moodMap = {
        happy: "Happy / Uplifting",
        sad: "Sad / Melancholic",
        tired: "Tired / Fatigued",
        anxious: "Anxious / Tense",
        calm: "Calm / Relaxed",
        excited: "Energetic / Excited",
        motivated: "Motivated / Confident",
        romantic: "Romantic / Warm",
        focused: "Focused / Productive",
    };
    for (const [key, value] of Object.entries(moodMap)) {
        if (text.includes(`i am ${key}`) || text.includes(`i feel ${key}`)) {
            currentMood = value;
        }
        if (text.includes(`want to be ${key}`) ||
            text.includes(`want to feel ${key}`) ||
            text.includes(`become ${key}`)) {
            desiredMood = value;
        }
    }
    // ---------- Environment ----------
    const envMap = {
        home: "Home",
        office: "Office",
        gym: "Gym",
        car: "Car",
        bed: "In Bed",
        commute: "Commute",
        outdoors: "Outdoors",
        park: "Outdoors",
        beach: "Beach",
        cafe: "Cafe",
    };
    for (const [key, value] of Object.entries(envMap)) {
        if (text.includes(key)) {
            environment = value;
        }
    }
    // ---------- Activity ----------
    const activityMap = {
        working: "Working",
        studying: "Studying",
        exercising: "Workout",
        workout: "Workout",
        relaxing: "Relaxing",
        meditating: "Meditating",
        sleeping: "Sleeping",
        driving: "Commuting",
        commute: "Commuting",
    };
    for (const [key, value] of Object.entries(activityMap)) {
        if (text.includes(key)) {
            activity = value;
        }
    }
    // ---------- Duration ----------
    const timeMatch = text.match(/(\d+)\s*(minutes?|mins?|hours?|hrs?)/);
    if (timeMatch) {
        const num = parseInt(timeMatch[1], 10);
        if (text.includes("hour"))
            duration = num * 60;
        else
            duration = num;
    }
    // ---------- Final Structured Object ----------
    const journey = { currentMood, desiredMood, activity, environment, duration };
    // 💾 Save structured journey
    try {
        localStorage.setItem("dw_current_journey", JSON.stringify(journey));
    }
    catch (err) {
        console.warn("⚠️ Could not save journey:", err);
    }
    console.log("Journey:", journey);
    console.groupEnd();
    return journey;
}
