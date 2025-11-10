// DeepWavz — Transition Engine v1
// Reads the Atlas + (Environment × Activity) matrices,
// warps energy/valence curves, and returns phase slots your
// existing playlist builder can fill.

import atlas from "@/Foundations/moodTransitionAtlas.json";
import envMatrix from "@/Foundations/environmentMatrix.json";
import actMatrix from "@/Foundations/activityMatrix.json";

type Template = {
  id: string;
  name: string;
  fromMood: string;
  toMood: string;
  shape: string;
  phases: string[];
  energyCurve: number[];   // 0..1
  valenceCurve: number[];  // 0..1
  genreWeights: string[];
  description: string;
};

type Context = {
  currentMood: string;
  desiredMood: string;
  environment: keyof typeof envMatrix;
  activity: keyof typeof actMatrix;
  durationMinutes: number;      // e.g., 30
  totalTracks?: number;         // optional override (default 6..10 based on duration)
};

export type PhaseSlot = {
  phaseName: string;
  targetEnergy: number;    // 0..1
  targetValence: number;   // 0..1
  targetTempo: [number, number]; // bpm min/max
  preferredGenres: string[];
  constraints: {
    speechAvoidance?: boolean;
    dynamicRange?: "very-low"|"low"|"medium"|"high";
    keyContinuity?: number;   // max semitones jump
    tempoStepMax?: number;    // max bpm step
  };
  // this is what your existing selector can use:
  selectionHint: {
    energy: number;
    valence: number;
    genres: string[];
    bpmMin: number;
    bpmMax: number;
  };
};

export type TransitionPlan = {
  templateId: string;
  templateName: string;
  phases: PhaseSlot[];
  summary: {
    environment: string;
    activity: string;
    durationMinutes: number;
    curve: "energy/valence adjusted by context";
  };
};

// ------------- helpers ----------------

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

function pickTemplate(currentMood: string, desiredMood: string): Template {
  const direct = (atlas as Template[]).find(
    t => t.fromMood.includes(currentMood) && t.toMood.includes(desiredMood)
  );
  if (direct) return direct;

  // fallback: same direction (up/down valence/energy)
  const up = (atlas as Template[]).find(t =>
    t.name.toLowerCase().includes("somber") && t.name.toLowerCase().includes("joy")
  );
  return up || (atlas as Template[])[0];
}

// Warp one curve value by environment + activity biases.
function warp(value: number, envKey: keyof typeof envMatrix, actKey: keyof typeof actMatrix): number {
  const e = envMatrix[envKey];
  const a = actMatrix[actKey];
  const bias = (e.energyBias ?? 0) + (a.tempoScale - 1) * 0.25; // tempoScale nudges perceived energy
  return clamp01(value + bias);
}

// Map normalized energy (0..1) to bpm using activity’s range.
function energyToTempo(energy01: number, actKey: keyof typeof actMatrix): [number, number] {
  const [lo, hi] = actMatrix[actKey].targetTempoRange as [number, number];
  // small band so selector has wiggle room
  const center = lo + (hi - lo) * clamp01(energy01);
  const spread = Math.max(4, (hi - lo) * 0.06); // ~6% band
  return [Math.round(center - spread), Math.round(center + spread)];
}

function decideTrackCount(durationMinutes: number, phasesCount: number, override?: number): number[] {
  if (override) {
    // even split across phases
    const base = Math.max(1, Math.floor(override / phasesCount));
    const arr = new Array(phasesCount).fill(base);
    let rem = override - base * phasesCount;
    for (let i = 0; i < rem; i++) arr[i % phasesCount]++;
    return arr;
  }
  // heuristic: ~5 min per 2 tracks
  const total = Math.max(4, Math.min(18, Math.round((durationMinutes / 5) * 2)));
  const base = Math.floor(total / phasesCount);
  const arr = new Array(phasesCount).fill(base);
  let rem = total - base * phasesCount;
  for (let i = 0; i < rem; i++) arr[i % phasesCount]++;
  return arr;
}

// ------------- main ----------------

export function buildTransitionPlan(ctx: Context): TransitionPlan {
  const tmpl = pickTemplate(ctx.currentMood, ctx.desiredMood);

  const phases: PhaseSlot[] = tmpl.phases.map((name, i) => {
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
      preferredGenres: Array.isArray(tmpl.genreWeights) ? [tmpl.genreWeights[i] || tmpl.genreWeights.at(-1)!] : [],
      constraints: {
        speechAvoidance: actMatrix[ctx.activity].speechAvoidance,
        dynamicRange: actMatrix[ctx.activity].dynamicRange as any,
        keyContinuity: 2,
        tempoStepMax: 8
      },
      selectionHint: {
        energy: eAdj,
        valence: vAdj,
        genres: Array.isArray(tmpl.genreWeights) ? [tmpl.genreWeights[i] || tmpl.genreWeights.at(-1)!] : [],
        bpmMin,
        bpmMax
      }
    };
  });

  // optional: scale by track counts per phase (kept here for the builder)
  const perPhaseCounts = decideTrackCount(ctx.durationMinutes, phases.length, ctx.totalTracks);
  phases.forEach((p, i) => ((p as any).trackCount = perPhaseCounts[i]));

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
