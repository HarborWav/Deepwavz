// ─────────────────────────────────────────────
// 🎤 Voice Adapter — converts natural speech → clean input
// ─────────────────────────────────────────────

export function adaptVoiceInput(raw: string): string {
  let clean = raw.toLowerCase();

  clean = clean
  .replace(/\bi feel\b/g, "")
  .replace(/\bi am\b/g, "")
  .replace(/\bi want to be\b/g, "to")
  .replace(/\bfrom\b/g, "")
  .replace(/\bstart with\b/g, "")
  .replace(/\bstart at\b/g, "")
  .replace(/\bbegin at\b/g, "")
  .replace(/\bend with\b/g, "to")
  .replace(/\bfinish at\b/g, "to")
  .replace(/\bend at\b/g, "to")
  .replace(/\bin\b/g, "to")
  .replace(/\bgo to\b/g, "to")
  .replace(/\binto\b/g, "to")
  .replace(/\btoo\b/g, "to")

  // 🎧 Speech correction adapters
  .replace(/\bwholesale\b/g, "full sail")

  .replace(/\bdiscovery\s*(\d+)/g, "$1")
  .replace(/(\d+)\s*discovery/g, "$1")
  .replace(/,/g, " ");

// 🔢 Word → number (duration-focused, controlled)
clean = clean
  .replace(/seventy[- ]?five/g, "75")
  .replace(/sixty[- ]?five/g, "65")   // 👈 ADD
  .replace(/fifty[- ]?five/g, "55")   // 👈 ADD
  .replace(/forty[- ]?five/g, "45")
  .replace(/thirty[- ]?five/g, "35")
  .replace(/twenty[- ]?five/g, "25")

  .replace(/fifteen/g, "15")
  .replace(/ten/g, "10")

  .replace(/fifty/g, "50")
  .replace(/sixty/g, "60")
  .replace(/seventy/g, "70")
  .replace(/eighty/g, "80")
  .replace(/ninety/g, "90")

  .replace(/(\d+)[- ]?(minutes?|mins?)/g, "$1");
// Clean spacing
clean = clean.replace(/\s+/g, " ").trim();

return clean;
}