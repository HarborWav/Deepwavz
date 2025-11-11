// ===============================================================
// 🎶 playlistBuilder.ts — DeepWavz Mood-Adaptive Playlist Generator
// ===============================================================
// Reconstructed Oct 18, 2025
// From verified October 14 “Stable Mic Integration Build + Playlist Transition”
// ===============================================================
import localMoodMap from "../localMoodMap.json";
// ----------------------------
// 🎛 Mood tempo/energy anchors
// ----------------------------
const moodTempoMap = {
    Calm: { tempo: [60, 80], energy: [0.2, 0.4] },
    Relaxed: { tempo: [70, 90], energy: [0.3, 0.5] },
    Neutral: { tempo: [80, 100], energy: [0.4, 0.6] },
    Focused: { tempo: [90, 110], energy: [0.5, 0.7] },
    Energized: { tempo: [110, 130], energy: [0.7, 0.9] },
    Excited: { tempo: [120, 140], energy: [0.8, 1.0] },
    Tired: { tempo: [50, 70], energy: [0.2, 0.3] },
    Motivated: { tempo: [100, 120], energy: [0.6, 0.8] },
    Inspired: { tempo: [90, 115], energy: [0.5, 0.8] },
    Sad: { tempo: [60, 75], energy: [0.3, 0.5] },
    Happy: { tempo: [95, 120], energy: [0.7, 0.9] },
    Anxious: { tempo: [110, 130], energy: [0.8, 1.0] },
};
// ----------------------------
// 🧠 Main generator function
// ----------------------------
export function buildMoodTransitionPlaylist(currentMood, desiredMood, activity, discovery, durationMinutes, sourceMode = "streaming") {
    console.log("🎧 Building playlist with parameters:", {
        currentMood,
        desiredMood,
        activity,
        discovery,
        durationMinutes,
        sourceMode,
    });
    // 1️⃣ Define start/end targets
    const start = moodTempoMap[currentMood] || moodTempoMap["Neutral"];
    const end = moodTempoMap[desiredMood] || moodTempoMap["Calm"];
    const targetTempoRange = [
        Math.min(start.tempo[0], end.tempo[0]),
        Math.max(start.tempo[1], end.tempo[1]),
    ];
    const targetEnergyRange = [
        Math.min(start.energy[0], end.energy[0]),
        Math.max(start.energy[1], end.energy[1]),
    ];
    // 2️⃣ Load available pool
    let trackPool = [];
    if (sourceMode === "local") {
        // Local JSON fallback
        const moodTracks = localMoodMap[activity] || [];
        trackPool = moodTracks.flat();
    }
    else {
        // Placeholder: would later call Spotify API
        trackPool = generateMockStreamingTracks(activity);
    }
    // 3️⃣ Filter by tempo/energy
    const filtered = trackPool.filter((track) => track.tempo >= targetTempoRange[0] &&
        track.tempo <= targetTempoRange[1] &&
        track.energy >= targetEnergyRange[0] &&
        track.energy <= targetEnergyRange[1]);
    // 4️⃣ Split into familiar vs discovery
    const familiarCount = Math.round(filtered.length * (1 - discovery / 100));
    const discoveryCount = filtered.length - familiarCount;
    const familiar = filtered.slice(0, familiarCount);
    const discoveryPool = getDiscoveryTracks(discoveryCount, filtered);
    const merged = [...familiar, ...discoveryPool];
    // 5️⃣ Sequence by gradual tempo/energy curve
    const sorted = merged.sort((a, b) => a.tempo - b.tempo);
    // 6️⃣ Trim to fit total duration
    const playlist = trimPlaylistToDuration(sorted, durationMinutes);
    console.log(`✅ Generated ${playlist.length} tracks`);
    return playlist;
}
// ----------------------------
// 🎚 Helpers
// ----------------------------
function trimPlaylistToDuration(playlist, durationMinutes) {
    const targetSeconds = durationMinutes * 60;
    let total = 0;
    const trimmed = [];
    for (const track of playlist) {
        if (total + track.duration <= targetSeconds) {
            trimmed.push(track);
            total += track.duration;
        }
        else
            break;
    }
    return trimmed;
}
function getDiscoveryTracks(count, pool) {
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count).map((t) => ({ ...t, discovery: true }));
}
function generateMockStreamingTracks(activity) {
    const moods = Object.keys(moodTempoMap);
    const mockTracks = Array.from({ length: 20 }).map((_, i) => {
        const mood = moods[Math.floor(Math.random() * moods.length)];
        const tempoRange = moodTempoMap[mood].tempo;
        return {
            title: `${activity} Track ${i + 1}`,
            artist: "AI Curated",
            mood,
            tempo: randBetween(tempoRange[0], tempoRange[1]),
            energy: Math.random(),
            duration: randBetween(180, 360),
        };
    });
    return mockTracks;
}
function randBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
