# 🎧 DeepWavz Mood Distribution Analyzer
# -------------------------------------------------------------
# Summarizes counts of each predictedMood in the enriched library
# -------------------------------------------------------------

import json
from collections import Counter

INPUT_FILE = "public/localMusicLibrary_enriched.json"

def analyze_moods():
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        tracks = json.load(f)

    mood_counts = Counter()
    for t in tracks:
        mood = t.get("predictedMood", "Unknown")
        mood_counts[mood] += 1

    total = sum(mood_counts.values())
    print("\n🌊 DeepWavz Mood Distribution (Enriched Library)")
    print("-------------------------------------------------")
    for mood, count in sorted(mood_counts.items(), key=lambda x: x[1], reverse=True):
        pct = (count / total) * 100
        print(f"{mood:<10} {count:>5} tracks ({pct:5.1f}%)")
    print(f"-------------------------------------------------\nTotal Tracks: {total}\n")

if __name__ == "__main__":
    analyze_moods()
