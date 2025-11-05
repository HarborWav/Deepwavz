# 🎧 DeepWavz Mood Distribution Analyzer v2 — Enriched Library (Nov 2 2025)
# -------------------------------------------------------------------------
# ✅ Reads public/localMusicLibrary_enriched.json
# ✅ Counts occurrences of each mood (predictedMood or mood)
# ✅ Prints sorted distribution and percentages
# -------------------------------------------------------------------------

import json
from collections import Counter

INPUT_FILE = "public/localMusicLibrary_enriched.json"

def analyze_moods():
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        tracks = json.load(f)

    mood_counts = Counter()
    for t in tracks:
        # prefer predictedMood, fallback to mood
        mood = t.get("predictedMood") or t.get("mood") or "Unknown"
        mood_counts[mood] += 1

    total = sum(mood_counts.values())
    print("\n🌊 DeepWavz Mood Distribution (Enriched Library)")
    print("-------------------------------------------------")
    for mood, count in sorted(mood_counts.items(), key=lambda x: x[1], reverse=True):
        pct = (count / total) * 100
        print(f"{mood:<25} {count:>5} tracks ({pct:5.1f}%)")
    print("-------------------------------------------------")
    print(f"Total Tracks: {total}\n")

if __name__ == "__main__":
    analyze_moods()
