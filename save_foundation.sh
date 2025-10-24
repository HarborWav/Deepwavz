#!/bin/bash
# 🌊 DeepWavz Foundation Auto-Save Script
# Usage: sh save_foundation.sh [ScreenName]
# Example: sh save_foundation.sh DeepwavzUI

SCREEN=${1:-DeepwavzUI}
DATE=$(date +"%b_%d_%Y")
FOUND_DIR="$HOME/deepwavz-ui/src/Foundations"

mkdir -p "$FOUND_DIR"

# Define source paths
SRC_DIR="$HOME/deepwavz-ui/src"
SCREENS_DIR="$SRC_DIR/Screens"
UTILS_DIR="$SRC_DIR/utils"

echo "📦 Saving Foundation for $SCREEN..."

# Core screen saves
if [ -f "$SCREENS_DIR/$SCREEN.tsx" ]; then
  cp "$SCREENS_DIR/$SCREEN.tsx" "$FOUND_DIR/${SCREEN}_Stable_Backup_${DATE}.tsx"
  echo "✅ $SCREEN.tsx saved."
else
  echo "⚠️ No file found for $SCREEN.tsx in /Screens."
fi

# Auto-detect additional critical files
if [ -f "$SCREENS_DIR/SavedPlaylistScreen.tsx" ]; then
  cp "$SCREENS_DIR/SavedPlaylistScreen.tsx" "$FOUND_DIR/SavedPlaylistScreen_Stable_Backup_${DATE}.tsx"
  echo "✅ SavedPlaylistScreen.tsx saved."
fi

if [ -f "$UTILS_DIR/playlistBuilder_v1_ProtocolStable_v2.ts" ]; then
  cp "$UTILS_DIR/playlistBuilder_v1_ProtocolStable_v2.ts" "$FOUND_DIR/playlistBuilder_v1_ProtocolStable_v2_Backup_${DATE}.ts"
  echo "✅ Playlist Builder saved."
fi

echo "🌊 DeepWavz Foundations safely archived — $DATE"
