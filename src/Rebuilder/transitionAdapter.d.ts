type Inputs = {
    currentMood: string;
    desiredMood: string;
    environment: string;
    activity: string;
    durationMinutes: number;
    totalTracks?: number;
};
export declare function buildTransitionPlaylist(inputs: Inputs): Promise<{
    plan: import("@/Engines/transitionEngine").TransitionPlan;
    tracks: any[];
}>;
export {};
