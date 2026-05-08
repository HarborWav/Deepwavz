// ============================================================
// === UNIVERSAL ENRICHMENT PIPELINE — ARC + ATTRIBUTES =======
// ============================================================
// This function is the SINGLE SOURCE OF TRUTH.
// Both upsert-track and batch enrichment use this.
// Changing ARC rules automatically updates ALL tracks.
// ============================================================
async function enrichTrackFull(title, artist) {
  let emotionKey = null;
  let emotionIntensity = null;
  let secondaryEmotionKey = null;
  let secondaryEmotionIntensity = null;
  let confidence = null;

  let kidsSafe = null;
  let seasonalSafe = null;
  let rhythmicContinuity = null;
  let energyVolatility = null;
  let cognitiveLoad = null;
  let primaryGenre = null;

  // ----------------------------------------------------------
  // 1) ARC Emotional Enrichment
  // ----------------------------------------------------------
  try {
    const arc = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.25,
      messages: [
        { role: "system", content: ARC_SYSTEM_PROMPT },
        { role: "user", content: `Classify: ${title} by ${artist}` },
      ],
    });

    let raw = arc.choices[0].message.content.trim();
    if (raw.startsWith("```")) {
      raw = raw.replace(/```json/g, "").replace(/```/g, "").trim();
    }
    const parsed = JSON.parse(raw);

    emotionKey = parsed.emotionKey;
    emotionIntensity = parsed.emotionIntensity;
    secondaryEmotionKey = parsed.secondaryEmotionKey;
    secondaryEmotionIntensity = parsed.secondaryEmotionIntensity;
    confidence = parsed.confidence;
  } catch (err) {
    console.error("❌ ARC Enrichment error:", title, artist, err.message);
  }

  // ----------------------------------------------------------
  // 2) 20% Attribute Enrichment
  // ----------------------------------------------------------
  try {
    const attr = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.25,
      messages: [
        {
          role: "system",
          content: `
You classify ONLY these properties.
Return STRICT JSON.

kidsSafe = true ONLY for children's tracks
seasonalSafe = true ONLY for seasonal/holiday
rhythmicContinuity = true/false
energyVolatility = "smooth"|"stable"|"high"|"explosive"
cognitiveLoad = "background"|"low"|"medium"|"high"
primaryGenre = coarse genre label

Return:
{
 "kidsSafe": boolean,
 "seasonalSafe": boolean,
 "rhythmicContinuity": boolean,
 "energyVolatility": "smooth"|"stable"|"high"|"explosive",
 "cognitiveLoad": "background"|"low"|"medium"|"high",
 "primaryGenre": string
}
`,
        },
        {
          role: "user",
          content: `Classify attributes for: ${title} by ${artist}`,
        },
      ],
    });

    let raw = attr.choices[0].message.content.trim();
    if (raw.startsWith("```")) {
      raw = raw.replace(/```json/g, "").replace(/```/g, "").trim();
    }
    const parsed = JSON.parse(raw);

    kidsSafe = parsed.kidsSafe;
    seasonalSafe = parsed.seasonalSafe;
    rhythmicContinuity = parsed.rhythmicContinuity;
    energyVolatility = parsed.energyVolatility;
    cognitiveLoad = parsed.cognitiveLoad;
    primaryGenre = parsed.primaryGenre;
  } catch (err) {
    console.error("❌ ATTR Enrichment error:", title, artist, err.message);
  }

  return {
    emotionKey,
    emotionIntensity,
    secondaryEmotionKey,
    secondaryEmotionIntensity,
    confidence,

    kidsSafe,
    seasonalSafe,
    rhythmicContinuity,
    energyVolatility,
    cognitiveLoad,
    primaryGenre,
  };
}