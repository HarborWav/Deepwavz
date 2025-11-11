// DeepWavz — Transition Engine v1
// Reads the Atlas + (Environment × Activity) matrices,
// warps energy/valence curves, and returns phase slots your
// existing playlist builder can fill.
import atlas from "@/Foundations/moodTransitionAtlas.json";
import envMatrix from "@/Foundations/environmentMatrix.json";
import actMatrix from "@/Foundations/activityMatrix.json";
// ------------- helpers ----------------
const clamp01 = (x) => Math.max(0, Math.min(1, x));
function pickTemplate(currentMood, desiredMood) {
    const direct = atlas.find(t => t.fromMood.includes(currentMood) && t.toMood.includes(desiredMood));
    if (direct)
        return direct;
    // fallback: same direction (up/down valence/energy)
    const up = atlas.find(t => t.name.toLowerCase().includes("somber") && t.name.toLowerCase().includes("joy"));
    return up || atlas[0];
}
// Warp one curve value by environment + activity biases.
function warp(value, envKey, actKey) {
    const e = envMatrix[envKey];
    const a = actMatrix[actKey];
    const bias = (e.energyBias ?? 0) + (a.tempoScale - 1) * 0.25; // tempoScale nudges perceived energy
    return clamp01(value + bias);
}
// Map normalized energy (0..1) to bpm using activity’s range.
function energyToTempo(energy01, actKey) {
    const [lo, hi] = actMatrix[actKey].targetTempoRange;
    // small band so selector has wiggle room
    const center = lo + (hi - lo) * clamp01(energy01);
    const spread = Math.max(4, (hi - lo) * 0.06); // ~6% band
    return [Math.round(center - spread), Math.round(center + spread)];
}
function decideTrackCount(durationMinutes, phasesCount, override) {
    if (override) {
        // even split across phases
        const base = Math.max(1, Math.floor(override / phasesCount));
        const arr = new Array(phasesCount).fill(base);
        let rem = override - base * phasesCount;
        for (let i = 0; i < rem; i++)
            arr[i % phasesCount]++;
        return arr;
    }
    // heuristic: ~5 min per 2 tracks
    const total = Math.max(4, Math.min(18, Math.round((durationMinutes / 5) * 2)));
    const base = Math.floor(total / phasesCount);
    const arr = new Array(phasesCount).fill(base);
    let rem = total - base * phasesCount;
    for (let i = 0; i < rem; i++)
        arr[i % phasesCount]++;
    return arr;
}
// ------------- main ----------------
export function buildTransitionPlan(ctx) {
    const tmpl = pickTemplate(ctx.currentMood, ctx.desiredMood);
    const phases = tmpl.phases.map((name, i) => {
        const e0 = tmpl.energyCurve[i] ?? tmpl.energyCurve[tmpl.energyCurve.length - 1];
        const v0 = tmpl.valenceCurve[i] ?? tmpl.valenceCurve[tmpl.valenceCurve.length - 1];
        const eAdj = warp(e0, ctx.environment, ctx.activity);
        const vAdj = clamp01((v0 + (envMatrix[ctx.environment].valenceBias ?? 0)));
        const [bpmMin, bpmMax] = energyToTempo(eAdj, ctx.activity);
        return {
            phaseName: name,
            targetEnergy: eAdj,
            targetValence: vAdj,
            targetTempo: [bpmMin, bpmMax],
            preferredGenres: Array.isArray(tmpl.genreWeights) ? [tmpl.genreWeights[i] || tmpl.genreWeights.at(-1)] : [],
            constraints: {
                speechAvoidance: actMatrix[ctx.activity].speechAvoidance,
                dynamicRange: actMatrix[ctx.activity].dynamicRange,
                keyContinuity: 2,
                tempoStepMax: 8
            },
            selectionHint: {
                energy: eAdj,
                valence: vAdj,
                genres: Array.isArray(tmpl.genreWeights) ? [tmpl.genreWeights[i] || tmpl.genreWeights.at(-1)] : [],
                bpmMin,
                bpmMax
            }
        };
    });
    // optional: scale by track counts per phase (kept here for the builder)
    const perPhaseCounts = decideTrackCount(ctx.durationMinutes, phases.length, ctx.totalTracks);
    phases.forEach((p, i) => (p.trackCount = perPhaseCounts[i]));
    return {
        templateId: tmpl.id,
        templateName: tmpl.name,
        phases,
        summary: {
            environment: ctx.environment,
            activity: ctx.activity,
            durationMinutes: ctx.durationMinutes,
            curve: "energy/valence adjusted by context"
        }
    };
}
