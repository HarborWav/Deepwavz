# 🛠️ DeepWavz Artist Mood Aggregator v1
# -------------------------------------------------------------
# 📅 Created: Nov 1, 2025
# ⚓ Author: JH + GPT-5
# -------------------------------------------------------------
# Purpose:
#   • Reads localMusicLibrary_enriched.json
#   • Groups tracks by artist
#   • Computes average valence & energy per artist
#   • Writes artistMoodOverrides.json (for Playlist Builder use)
# -------------------------------------------------------------

import json
import statistics
from collections import defaultdict

INPUT_FILE = "public/localMusicLibrary_enriched.json"
OUTPUT_FILE = "public/artistMoodOverrides.json"

def build_artist_mood_overrides():
    print("🌊 Building artistMoodOverrides from enriched library...")
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        library = json.load(f)

    artist_data = defaultdict(lambda: {"valences": [], "energies": []})

    for track in library:
        artist = track.get("artist", "").strip()
        valence = track.get("valence")
        energy = track.get("energy")

        if not artist or valence is None or energy is None:
            continue

        artist_data[artist]["valences"].append(valence)
        artist_data[artist]["energies"].append(energy)

    overrides = {}
    for artist, values in artist_data.items():
        valences = values["valences"]
        energies = values["energies"]

        overrides[artist] = {
            "valence": round(statistics.mean(valences)),
            "energy": round(statistics.mean(energies)),
            "samples": len(valences),
        }

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(overrides, f, indent=2, ensure_ascii=False)

    print(f"✅ Artist mood map created → {OUTPUT_FILE}")
    print(f"🎶 {len(overrides)} artists summarized.")

if __name__ == "__main__":
    build_artist_mood_overrides()
