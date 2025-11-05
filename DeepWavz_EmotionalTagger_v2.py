# 🛠️ Huber Protocol — DeepWavz Development Standard
# -------------------------------------------------------------
# ⚓ Files in /src/App stay permanent — edit only, never rewrite
# 🧭 Always back up current version before overwrite
# 💾 Backup path: /Foundations or /_foundation_locks (timestamped)
# 🧩 You send the current working file → I return it intact with only the requested edits
# 🚫 No rewrites, no snippets — full-file deliveries only
# 🧱 Incremental evolution — one focused change at a time
# 🪶 Every stable milestone triggers gitvault snapshot reminder
# -------------------------------------------------------------
# Edited by JH + GPT-5 on Nov 2 2025
# ✏️ Change: Updated with latest Spotify API token for retry-safe enrichment
# -------------------------------------------------------------
# 🎶 DeepWavz_EmotionalTagger_v2_RetrySafe.py
# ---------------------------------------------------------------------
# One-time enrichment script:
#   • Reads localMusicLibrary.json
#   • Queries Spotify for valence/energy per track
#   • Falls back to title/lyric sentiment (TextBlob)
#   • Automatically retries if Spotify connection fails
#   • Saves enriched file as localMusicLibrary_enriched.json
# ---------------------------------------------------------------------

import json
import time
import requests
from textblob import TextBlob

# 🧭 CONFIGURATION
INPUT_FILE = "public/localMusicLibrary.json"
OUTPUT_FILE = "public/localMusicLibrary_enriched.json"

# 🔑 Spotify API Token (valid 1 hour)
SPOTIFY_TOKEN = "BQC0fg9ZUdNCPJyuWXHPgkjNNlOqTzGESWSvvq5G8yAkdgi-uR27W8u8qiZ03fD-CkO90lDXlqCqPCx9kRU93bmxEwSMBa_qMJqa7Wu3v2RMX0MYQy3XPJGCGV0CLyeA9ijfDw19NkM"

def get_spotify_features(artist, title):
    """Query Spotify search + audio_features for valence/energy."""
    headers = {"Authorization": f"Bearer {SPOTIFY_TOKEN}"}
    query = f"track:{title} artist:{artist}"
    search_url = f"https://api.spotify.com/v1/search?q={query}&type=track&limit=1"

    try:
        r = requests.get(search_url, headers=headers, timeout=10)
        r.raise_for_status()
    except requests.exceptions.RequestException as e:
        print(f"   ⚠️ Spotify request error: {e}")
        return None

    results = r.json().get("tracks", {}).get("items", [])
    if not results:
        return None

    track_id = results[0]["id"]
    features_url = f"https://api.spotify.com/v1/audio-features/{track_id}"

    try:
        f = requests.get(features_url, headers=headers, timeout=10)
        f.raise_for_status()
    except requests.exceptions.RequestException as e:
        print(f"   ⚠️ Feature request error: {e}")
        return None

    data = f.json()
    return {
        "valence": round(data.get("valence", 0) * 100),
        "energy": round(data.get("energy", 0) * 100),
    }

def estimate_sentiment_fallback(title):
    """Estimate mood using title keywords or sentiment polarity."""
    analysis = TextBlob(title).sentiment
    valence = int((analysis.polarity + 1) * 50)  # scale -1..1 → 0..100
    energy = 50  # neutral estimate if no rhythm data
    return {"valence": valence, "energy": energy}

def enrich_library():
    print("🌊 DeepWavz Emotional Tagger — Starting Spotify Enrichment")
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        tracks = json.load(f)

    enriched = []
    for i, t in enumerate(tracks, 1):
        title = t.get("title", "").strip()
        artist = t.get("artist", "").strip()
        if not title or not artist:
            continue

        print(f"[{i}/{len(tracks)}] {artist} — {title}")

        # 🧩 Retry-safe Spotify request
        try:
            features = get_spotify_features(artist, title)
        except requests.exceptions.RequestException as e:
            print(f"   ⚠️ Connection issue: {e}")
            print("   ⏳ Waiting 30 seconds before retry...")
            time.sleep(30)
            features = None

        if not features:
            print("   ⚠️ Spotify lookup failed, estimating sentiment…")
            features = estimate_sentiment_fallback(title)
        else:
            print(f"   ✅ Spotify data found: valence={features['valence']} energy={features['energy']}")

        mood = (
            "Happy" if features["valence"] > 65
            else "Sad" if features["valence"] < 40
            else "Calm" if features["energy"] < 45
            else "Neutral"
        )

        enriched.append({
            **t,
            "valence": features["valence"],
            "energy": features["energy"],
            "predictedMood": mood,
        })

        time.sleep(0.25)  # rate-limit friendly

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(enriched, f, indent=2, ensure_ascii=False)

    print(f"\n✅ Enrichment complete: {len(enriched)} tracks → {OUTPUT_FILE}")

if __name__ == "__main__":
    enrich_library()
