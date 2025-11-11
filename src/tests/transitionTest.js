// src/tests/transitionTest.ts
import { buildTransitionPlaylist } from "../Rebuilder/buildTransitionPlaylist.ts";
(async () => {
    try {
        const result = await buildTransitionPlaylist({
            currentMood: "🌧️ Sad / Blue Echoes",
            desiredMood: "💫 Grateful / Heart Full",
            environment: "Nature",
            activity: "Walking",
            durationMinutes: 30,
        });
        console.log("🧭 PLAN:", result.plan);
        console.log("🎶 TRACKS:", result.tracks);
    }
    catch (err) {
        console.error("❌ Error:", err);
    }
})();
