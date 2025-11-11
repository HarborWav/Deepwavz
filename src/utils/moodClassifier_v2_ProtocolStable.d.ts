export interface MinimalTrack {
    title: string;
    artist: string;
    genre: string;
    bpm: number;
    duration: number;
}
export interface Classification {
    activity: string;
    environment: string;
    journey: string;
}
export declare function classifyTrack(track: MinimalTrack): Classification;
