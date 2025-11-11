import { buildTransitionPlan } from "@/Engines/transitionEngine";
import { playlistBuilder_active } from "@/Engines/playlistBuilder_active"; // your existing entry
export async function buildTransitionPlaylist(inputs) {
    const plan = buildTransitionPlan({
        currentMood: inputs.currentMood,
        desiredMood: inputs.desiredMood,
        environment: inputs.environment,
        activity: inputs.activity,
        durationMinutes: inputs.durationMinutes,
        totalTracks: inputs.totalTracks
    });
    // Translate each PhaseSlot into a query for your library
    const tracks = [];
    for (const phase of plan.phases) {
        const batch = await playlistBuilder_active.select({
            energy: phase.selectionHint.energy,
            valence: phase.selectionHint.valence,
            bpmMin: phase.selectionHint.bpmMin,
            bpmMax: phase.selectionHint.bpmMax,
            genres: phase.selectionHint.genres,
            speechAvoidance: phase.constraints.speechAvoidance,
            dynamicRange: phase.constraints.dynamicRange,
            limit: phase.trackCount || 2,
            order: "smooth" // have your builder do key/tempo continuity
        });
        tracks.push(...batch);
    }
    // Final ordering polish (tempo/key smoothing) can stay in your builder.
    return { plan, tracks };
}
