type TransitionInput = {
    currentMood: string;
    desiredMood: string;
    environment: string;
    activity: string;
    durationMinutes: number;
};
export declare function buildTransitionPlaylist(input: TransitionInput): Promise<{
    plan: any;
    tracks: any[];
}>;
export {};
