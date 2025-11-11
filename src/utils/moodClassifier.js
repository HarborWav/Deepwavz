// src/utils/moodClassifier.ts
// ------------------------------------------------------
// Assigns each track a classification object:
//  { activity, environment, journey }
// ------------------------------------------------------
// Example rule-based classifier
const OVERRIDES = [
    {
        test: (t) => t.genre.toLowerCase().includes("ambient") ||
            t.title.toLowerCase().includes("sleep"),
        activity: "Relaxing",
        environment: "Home",
        journey: "Stressed → Calm",
    },
    {
        test: (t) => t.genre.toLowerCase().includes("rock") || t.bpm > 120,
        activity: "Workout",
        environment: "Gym",
        journey: "Tired → Energized",
    },
    {
        test: (t) => t.genre.toLowerCase().includes("pop") ||
            t.genre.toLowerCase().includes("dance"),
        activity: "Celebrating",
        environment: "Social",
        journey: "Neutral → Upbeat",
    },
];
export function classifyTrack(t) {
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
