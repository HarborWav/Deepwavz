import envMatrix from "@/Foundations/environmentMatrix.json";
import actMatrix from "@/Foundations/activityMatrix.json";
type Context = {
    currentMood: string;
    desiredMood: string;
    environment: keyof typeof envMatrix;
    activity: keyof typeof actMatrix;
    durationMinutes: number;
    totalTracks?: number;
};
export type PhaseSlot = {
    phaseName: string;
    targetEnergy: number;
    targetValence: number;
    targetTempo: [number, number];
    preferredGenres: string[];
    constraints: {
        speechAvoidance?: boolean;
        dynamicRange?: "very-low" | "low" | "medium" | "high";
        keyContinuity?: number;
        tempoStepMax?: number;
    };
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
export declare function buildTransitionPlan(ctx: Context): TransitionPlan;
export {};
