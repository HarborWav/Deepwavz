// LocalMusicReader.ts
// Scans your local Music folder and returns track info 🎵
import * as fs from "fs";
import * as path from "path";
export function getLocalTracks(baseDir = "/Users/jha/Music/Music/Media.localized/Music") {
    const tracks = [];
    function scanDir(dir, artist, album) {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                if (!artist)
                    scanDir(fullPath, entry.name); // level 1: artist
                else if (!album)
                    scanDir(fullPath, artist, entry.name); // level 2: album
                else
                    scanDir(fullPath, artist, album); // nested folders
            }
            else if (entry.isFile() && /\.(m4a|mp3|wav|flac)$/i.test(entry.name)) {
                tracks.push({
                    artist: artist || "Unknown Artist",
                    album: album || "Unknown Album",
                    title: entry.name.replace(/\.[^/.]+$/, ""),
                    filePath: fullPath,
                });
            }
        }
    }
    scanDir(baseDir);
    return tracks;
}
