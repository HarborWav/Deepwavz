import { resolveJourneyFrame } from "./journeyFrameResolver_v0_3_withChannelBackbone";

console.log("🧪 DeepWavz Framer Test — START");

const testJourney = {
  currentMood: "EchoesOfBlue",
  desiredMood: "FullSail",
  duration: 60,
  activity: "Working out",
  environment: "Gym",
  ambientEnabled: false,
};

const frame = resolveJourneyFrame(testJourney);

console.log("✅ FRAME RESULT:");
console.log(JSON.stringify(frame, null, 2));
