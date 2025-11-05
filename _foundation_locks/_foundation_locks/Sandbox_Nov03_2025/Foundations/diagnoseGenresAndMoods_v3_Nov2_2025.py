# 🎧 DeepWavz Genre + Mood Diagnostic — Enriched Library (Nov 2 2025)
# -------------------------------------------------------------------
# ✅ Loads localMusicLibrary_enriched.json
# ✅ Groups by normalized genre
# ✅ Shows track counts, avg valence/energy, and dominant mood
# ✅ Uses same normalization logic as playlistBuilder_active
# -------------------------------------------------------------------

import json
import re
from collections import defaultdict, Counter

INPUT_FILE = "public/localMusicLibrary_enriched.json"

# ─────────────────────────────────────────────────────────────
# Genre normalization (must match playlistBuilder_active)
# ─────────────────────────────────────────────────────────────
CONSOLIDATE_GENRE = {
    "rock": "Rock",
    "hard rock": "Rock",
    "hardrock": "Rock",
    "punk": "Rock",
    "metal": "Rock",
    "grunge": "Rock",
    "southern rock": "Rock",
    "boogie rock": "Rock",
    "classic rock": "Classic Rock",
    "alt": "Alternative",
    "alt. rock": "Alternative",
    "alt rock": "Alternative",
    "alternative": "Alternative",
    "alternative & punk": "Alternative",
    "indie": "Alternative",
    "pop": "Pop / Electronic",
    "easy listening": "Easy Listening",
    "adult contemporary": "Easy Listening",
    "dance": "Pop / Electronic",
    "edm": "Pop / Electronic",
    "electronic": "Pop / Electronic",
    "synthpop": "Pop / Electronic",
    "jazz": "Jazz / Blues",
    "blues": "Jazz / Blues",
    "jazz / blues": "Jazz / Blues",
    "country": "Folk / Country",
    "folk": "Folk / Country",
    "acoustic": "Folk / Country",
    "hip hop": "Hip-Hop",
    "hip-hop": "Hip-Hop",
    "hiphop": "Hip-Hop",
    "rap": "Hip-Hop",
    "r&b": "R&B",
    "rnb": "R&B",
    "classical": "Classical",
    "soundtrack": "Soundtrack",
    "ambient": "Ambient",
    "chill": "Ambient",
    "new age": "New Age",
    "reggae": "Reggae",
    "holiday": "Holiday",
    "books & spoken": "Spoken",
    "audiobook": "Spoken",
    "spoken": "Spoken",
    "podcast": "Spoken",
    "news": "Spoken",
    "genre": "Other",
    "unknown": "Other",
    "other": "Other",
    "nhac anh": "Other",
}

def normalize_genre(raw: str) -> str:
    key = raw.strip().lower()
    return CONSOLIDATE_GENRE.get(key, raw.title() or "Other")

# ─────────────────────────────────────────────────────────────
# Load library and analyze
# ─────────────────────────────────────────────────────────────
def analyze_genres_and_moods():
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        tracks = json.load(f)

    genre_data = defaultdict(lambda: {
        "count": 0,
        "valence_sum": 0,
        "energy_sum": 0,
        "moods": Counter()
    })

    for t in tracks:
        raw = str(t.get("genre", "Other"))
        genre = normalize_genre(raw)
        valence = t.get("valence", 50)
        energy = t.get("energy", 50)
        mood = t.get("predictedMood") or t.get("mood") or "Unknown"

        g = genre_data[genre]
        g["count"] += 1
        g["valence_sum"] += valence
        g["energy_sum"] += energy
        g["moods"][mood] += 1

    print("\n🌊 DeepWavz Genre + Mood Diagnostic (Enriched Library)")
    print("----------------------------------------------------------")

    total_tracks = sum(g["count"] for g in genre_data.values())
    for genre, g in sorted(genre_data.items(), key=lambda x: x[1]["count"], reverse=True):
        count = g["count"]
        pct = (count / total_tracks) * 100
        avg_valence = round(g["valence_sum"] / count, 1)
        avg_energy = round(g["energy_sum"] / count, 1)
        top_mood, mood_count = g["moods"].most_common(1)[0]
        print(f"{genre:<20} {count:>5} tracks ({pct:5.1f}%) | "
              f"V={avg_valence:>5.1f} E={avg_energy:>5.1f} | "
              f"Dominant Mood: {top_mood} ({mood_count})")

    print("----------------------------------------------------------")
    print(f"Total Tracks: {total_tracks}\n")

if __name__ == "__main__":
    analyze_genres_and_moods()
