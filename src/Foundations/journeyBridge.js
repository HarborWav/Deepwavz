// 🧭 journeyBridge.ts — DeepWavz Journey Data Bridge
// ---------------------------------------------------
// ✅ Merges mood + environment (from dw_current_journey)
//    with library filters (genres + artists)
// ✅ Saves unified result into dw_active_journey
// ✅ Called by PlaylistScreen_ReviewApprove before buildPlaylist()
// ---------------------------------------------------
export async function mergeJourneyDataAsync() {
    console.log("⏳ journeyBridge waiting for saved genres/artists...");
    const waitForValidData = async (key, tries = 0) => {
        while (tries < 10) {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            if (Array.isArray(data) && data.length > 0)
                return data;
            await new Promise((r) => setTimeout(r, 200));
            tries++;
        }
        return [];
    };
    const journey = JSON.parse(localStorage.getItem("dw_current_journey") || "{}");
    const genres = await waitForValidData("dw_library_selectedGenres");
    const artists = await waitForValidData("dw_library_selectedArtists");
    const existing = JSON.parse(localStorage.getItem("dw_active_journey") || "{}");
    const merged = {
        ...existing,
        ...journey,
        selectedGenres: genres.length > 0 ? genres : existing.selectedGenres || [],
        selectedArtists: artists.length > 0 ? artists : existing.selectedArtists || [],
    };
    localStorage.setItem("dw_active_journey", JSON.stringify(merged));
    console.log("🧭 journeyBridge → merged journey saved:", merged);
    return merged;
}
