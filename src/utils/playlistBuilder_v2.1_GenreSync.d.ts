export interface Track {
    title: string;
    artist: string;
    album?: string;
    mood?: string;
    genre?: string;
    energy?: number;
    valence?: number;
    filePath?: string;
    url?: string;
}
export declare function buildPlaylist({ currentMood, desiredMood, environment, activity, duration, discovery, sourceMode, }: {
    currentMood: string;
    desiredMood: string;
    environment: string;
    activity: string;
    duration: number;
    discovery: number;
    sourceMode?: "streaming" | "local";
}): Track[];
