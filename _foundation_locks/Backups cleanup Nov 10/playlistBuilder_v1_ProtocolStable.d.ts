export type SourceMode = "streaming" | "local";
export type JourneyParams = {
    currentMood: string;
    desiredMood: string;
    environment: string;
    activity: string;
    duration: number;
    energyLevel: number;
    sourceMode: SourceMode;
};
export type Track = {
    id: string;
    title: string;
    artist: string;
    bpm: number;
    energy: number;
    source: SourceMode;
    tags: string[];
};
export type PlaylistResult = {
    tracks: Track[];
    summary: {
        estMinutes: number;
        estCount: number;
        targetEnergy: number;
        targetBPM: number;
    };
    debug: {
        usedDesiredEnergy?: number;
        seed: number;
        params: JourneyParams;
    };
};
export declare function buildPlaylist(params: JourneyParams): PlaylistResult;
export default buildPlaylist;
