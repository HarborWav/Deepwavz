// moodReference.ts — DeepWavz Standard Mood Table
// -------------------------------------------------------------
// ✅ Defines 12 core moods with industry-aligned valence/energy targets
// ✅ Informational reference (non-invasive): safe to import anywhere
// ✅ Future: playlistBuilder + EmotionWheel integration
// -------------------------------------------------------------
export const moodReference = [
    {
        name: "Happy / Uplifting",
        description: "Bright, joyful, danceable, optimistic tone.",
        valence: 85,
        energy: 70,
        examples: ["Pharrell Williams", "Coldplay"],
    },
    {
        name: "Motivated / Confident",
        description: "Driven, focused, assertive; builds momentum.",
        valence: 70,
        energy: 85,
        examples: ["Foo Fighters", "AC/DC"],
    },
    {
        name: "Energetic / Excited",
        description: "High adrenaline, up-tempo, lively rhythms.",
        valence: 80,
        energy: 95,
        examples: ["Dua Lipa", "The Offspring"],
    },
    {
        name: "Calm / Relaxed",
        description: "Balanced, steady rhythm, mellow and soothing.",
        valence: 75,
        energy: 30,
        examples: ["Norah Jones", "Jack Johnson"],
    },
    {
        name: "Peaceful / Meditative",
        description: "Slow tempo, minimal, ambient textures.",
        valence: 80,
        energy: 20,
        examples: ["Brian Eno", "Hammock"],
    },
    {
        name: "Sad / Melancholic",
        description: "Reflective, emotional, low energy tone.",
        valence: 30,
        energy: 30,
        examples: ["Adele", "Bon Iver"],
    },
    {
        name: "Anxious / Tense",
        description: "Restless, urgent, fast but uneasy atmosphere.",
        valence: 40,
        energy: 70,
        examples: ["Muse", "Nine Inch Nails"],
    },
    {
        name: "Aggressive / Intense",
        description: "Powerful, forceful, cathartic high intensity.",
        valence: 35,
        energy: 90,
        examples: ["Metallica", "Rage Against the Machine"],
    },
    {
        name: "Romantic / Warm",
        description: "Emotional, affectionate, positive energy.",
        valence: 75,
        energy: 50,
        examples: ["John Legend", "Sade"],
    },
    {
        name: "Focused / Flow",
        description: "Steady, rhythmic, enhances concentration.",
        valence: 60,
        energy: 65,
        examples: ["Tycho", "Daft Punk (instrumental)"],
    },
    {
        name: "Neutral / Everyday",
        description: "Balanced background feel, adaptable tone.",
        valence: 55,
        energy: 55,
        examples: ["Fleetwood Mac", "The Killers"],
    },
    {
        name: "Reflective / Nostalgic",
        description: "Wistful, thoughtful, storytelling mood.",
        valence: 60,
        energy: 45,
        examples: ["The Beatles", "Tracy Chapman"],
    },
];
// Optional helper: quick lookup by keyword (non-critical)
export function getMoodProfile(keyword) {
    const key = keyword.toLowerCase();
    return moodReference.find((m) => key.includes(m.name.split("/")[0].trim().toLowerCase()));
}
