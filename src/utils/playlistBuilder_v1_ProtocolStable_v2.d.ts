export declare function buildPlaylist(journey: Record<string, any>): Promise<any[]>;
/**
 * 🔁 remixRejectedTracks
 * Swaps out all rejected tracks with random new ones from a fresh build.
 */
export declare function remixRejectedTracks(journey: Record<string, any>, prevTracks: any[], rejectedIndices: number[]): Promise<any[]>;
