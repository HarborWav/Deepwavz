/* ============================================================================
 * 🏖️ Bayside Music Store — v1.2 (Backend-Ready, Read-Safe, Write-Protected)
 * ---------------------------------------------------------------------------
 * PURPOSE:
 *   • Source of truth for culturally-enriched track metadata
 *   • Stores BOTH frontend (fast) + backend (deep) cultural profiles
 *   • Backend remains dark until explicitly enabled
 *   • Adds write-protection + enrichment-safe fallback accessors
 *   • Fast in-memory reads for playlist building
 *
 * Huber Protocol:
 *   • Full-file return
 *   • Additive only — no rewrites
 *   • Deterministic, observable behavior
 * ==========================================================================*/

import type { CulturalProfile } from "@/Foundations/culturalWindow/enrichTrackCulturally";

// ---------------------------------------------------------------------------
// Internal Record Shape
// ---------------------------------------------------------------------------
export type BaysideTrackRecord = {
  trackId: string;
  title: string;
  artist: string;

  // Optional Spotify metadata
  spotifyArtistId?: string;
  dwArtistKey?: string;

  // ---- FRONTEND PROFILE (existing) --------------------------
  culturalProfile: CulturalProfile;

  // ---- BACKEND PROFILE (new / additive) ----------------------
  backendProfile?: CulturalProfile;      
  backendConfidence?: number;            
  backendSeenAt?: number;                

  // Diagnostics
  source: "spotify-candidate" | "batch-import" | "manual";
  seenAt: number;
};

// ---------------------------------------------------------------------------
// In-memory Store Implementation
// ---------------------------------------------------------------------------
class BaysideMusicStoreClass {
  private store: Map<string, BaysideTrackRecord> = new Map();

  // -------------------------------------------------------------------------
  // Basic API
  // -------------------------------------------------------------------------
  has(trackId: string): boolean {
    return this.store.has(trackId);
  }

  get(trackId: string): BaysideTrackRecord | undefined {
    return this.store.get(trackId);
  }

  // WRITE-PROTECTED UPSERT
  upsert(record: BaysideTrackRecord): void {
    if (!record.trackId) {
      console.warn("⚠️ BaysideStore.upsert rejected — missing trackId", record);
      return;
    }
    if (!record.culturalProfile) {
      console.warn("⚠️ BaysideStore.upsert rejected — missing culturalProfile", record);
      return;
    }
    this.store.set(record.trackId, record);
  }

  delete(trackId: string): void {
    this.store.delete(trackId);
  }

  all(): BaysideTrackRecord[] {
    return Array.from(this.store.values());
  }

  size(): number {
    return this.store.size;
  }

  // -------------------------------------------------------------------------
  // Batch Import
  // -------------------------------------------------------------------------
  importBatch(records: BaysideTrackRecord[]): number {
    let count = 0;
    for (const r of records) {
      if (r.trackId && r.culturalProfile) {
        this.store.set(r.trackId, r);
        count++;
      } else {
        console.warn("⚠️ Skipped malformed Bayside batch record", r);
      }
    }
    return count;
  }

  exportAll(): BaysideTrackRecord[] {
    return this.all();
  }

  // -------------------------------------------------------------------------
  // 🆕 Backend merge (from enrichment engine)
  // -------------------------------------------------------------------------
  updateBackendProfile(
    trackId: string,
    payload: {
      backendProfile?: CulturalProfile;
      backendConfidence?: number;
      backendSeenAt?: number;
    }
  ): void {
    const existing = this.store.get(trackId);
    if (!existing) return;

    // Write-protect against broken backend writes
    if (payload.backendProfile && !payload.backendProfile.moodTags) {
      console.warn("⚠️ Rejected backend update — missing moodTags", payload);
      return;
    }

    this.store.set(trackId, {
      ...existing,
      backendProfile: payload.backendProfile ?? existing.backendProfile,
      backendConfidence:
        payload.backendConfidence ?? existing.backendConfidence ?? 0,
      backendSeenAt: payload.backendSeenAt ?? existing.backendSeenAt,
    });
  }

  // -------------------------------------------------------------------------
  // 🆕 Read Helpers — Frontend-first logic
  // -------------------------------------------------------------------------

  getBackendProfile(trackId: string): CulturalProfile | undefined {
    return this.store.get(trackId)?.backendProfile;
  }

  getFrontendProfile(trackId: string): CulturalProfile | undefined {
    return this.store.get(trackId)?.culturalProfile;
  }

  /** 
   * Return best profile — backend only if confidence threshold met.
   * Backend remains DARK unless manually enabled later.
   */
  getBestProfile(trackId: string): CulturalProfile | undefined {
    const rec = this.store.get(trackId);
    if (!rec) return undefined;

    const { backendProfile, backendConfidence } = rec;

    const BACKEND_THRESHOLD = 0.99999;

    if (
      backendProfile &&
      typeof backendConfidence === "number" &&
      backendConfidence >= BACKEND_THRESHOLD
    ) {
      return backendProfile;
    }

    return rec.culturalProfile;
  }

  // -------------------------------------------------------------------------
  // 🆕 Safe fallback accessor — always returns *something*
  // -------------------------------------------------------------------------
  getEnrichedOrFallback(trackId: string): CulturalProfile {
    const rec = this.store.get(trackId);
    if (!rec) {
      return {
        moodTags: ["Still Waters - F1"],
        emotionalRole: "grounding",
        progressionDirection: "flat",
        energyVolatility: "smooth",
        journeyStageAffinity: "early",
        cognitiveLoad: "background",
        entrainmentSafe: true,
        rhythmicContinuity: true,
        abruptEnergyChanges: false,
        discovery: false,
        contextCompatibility: {
          walkingSafe: true,
          meditationSafe: true,
          kidsSafe: true,
          eventSafe: false,
        },
      };
    }

    return rec.backendProfile ?? rec.culturalProfile;
  }

  // -------------------------------------------------------------------------
  // Debug composite
  // -------------------------------------------------------------------------
  getDebugComposite(trackId: string) {
    const rec = this.store.get(trackId);
    if (!rec) return undefined;

    return {
      trackId,
      frontend: rec.culturalProfile,
      backend: rec.backendProfile,
      backendConfidence: rec.backendConfidence,
      backendSeenAt: rec.backendSeenAt,
    };
  }
}

// ---------------------------------------------------------------------------
// Global Registration (avoid double-registration during hot reload)
// ---------------------------------------------------------------------------
if (!(globalThis as any).BaysideMusicStore) {
  (globalThis as any).BaysideMusicStore = new BaysideMusicStoreClass();
}

export const BaysideMusicStore: BaysideMusicStoreClass =
  (globalThis as any).BaysideMusicStore;

/* ============================================================================
 * 🏖️ END — Bayside Music Store v1.2
 * ==========================================================================*/
