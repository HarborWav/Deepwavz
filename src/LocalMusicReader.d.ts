export interface LocalTrack {
    artist: string;
    album: string;
    title: string;
    filePath: string;
}
export declare function getLocalTracks(baseDir?: string): LocalTrack[];
