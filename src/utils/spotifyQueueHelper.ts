export async function queueTracks_SAFE(
  token: string,
  deviceId: string,
  uris: string[],
  limit: number = 3
) {
  try {
    if (!token || !deviceId) {
      console.warn("QUEUE_HELPER: missing token/device");
      return false;
    }

    const batch = uris.slice(0, limit);

    for (const uri of batch) {
      const res = await fetch(
        `https://api.spotify.com/v1/me/player/queue?uri=${encodeURIComponent(uri)}&device_id=${encodeURIComponent(deviceId)}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        const txt = await res.text();
        console.warn("QUEUE_HELPER: failed", uri, txt);
        return false;
      }
    }

    console.log("QUEUE_HELPER: queued", batch.length);
    return true;
  } catch (err) {
    console.warn("QUEUE_HELPER error:", err);
    return false;
  }
}