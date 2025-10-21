import React, { useState } from "react";

export default function EmotionActivitySelection() {
  const emotions = [
    "Stressed",
    "Anxious",
    "Tense",
    "Relaxed",
    "Calm",
    "Peaceful",
    "Motivated",
    "Energized",
    "Joyful",
    "Sleepy",
  ];

  const activities = [
    "Home",
    "Office",
    "Commute",
    "Gym",
    "Outdoors",
    "Camping",
    "Bed",
  ];

  const [currentEmotion, setCurrentEmotion] = useState("Stressed");
  const [desiredEmotion, setDesiredEmotion] = useState("Calm");
  const [activity, setActivity] = useState("Home");

  // Handle selections for wheel scroll clicks
  const handleSelect = (
    setter: React.Dispatch<React.SetStateAction<string>>,
    value: string
  ) => {
    setter(value);
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-10">
      {/* 🎡 Current Emotion */}
      <div className="rounded-xl bg-gradient-to-b from-slate-800 to-slate-900 shadow-inner p-6 w-72 h-40 text-center border border-slate-700">
        <h2 className="text-sm text-gray-300 mb-3">Current Emotion</h2>
        <div className="overflow-y-auto h-24 no-scrollbar">
          {emotions.map((emotion) => (
            <div
              key={emotion}
              onClick={() => handleSelect(setCurrentEmotion, emotion)}
              className={`py-1 text-base cursor-pointer ${
                currentEmotion === emotion
                  ? "text-cyan-400 font-semibold"
                  : "text-slate-400"
              }`}
            >
              {emotion}
            </div>
          ))}
        </div>
      </div>

      {/* 🎡 Desired Emotion */}
      <div className="rounded-xl bg-gradient-to-b from-slate-800 to-slate-900 shadow-inner p-6 w-72 h-40 text-center border border-slate-700">
        <h2 className="text-sm text-gray-300 mb-3">Desired Emotion</h2>
        <div className="overflow-y-auto h-24 no-scrollbar">
          {emotions.map((emotion) => (
            <div
              key={emotion}
              onClick={() => handleSelect(setDesiredEmotion, emotion)}
              className={`py-1 text-base cursor-pointer ${
                desiredEmotion === emotion
                  ? "text-cyan-400 font-semibold"
                  : "text-slate-400"
              }`}
            >
              {emotion}
            </div>
          ))}
        </div>
      </div>

      {/* 🎡 Activity */}
      <div className="rounded-xl bg-gradient-to-b from-slate-800 to-slate-900 shadow-inner p-6 w-72 h-40 text-center border border-slate-700">
        <h2 className="text-sm text-gray-300 mb-3">Activity</h2>
        <div className="overflow-y-auto h-24 no-scrollbar">
          {activities.map((act) => (
            <div
              key={act}
              onClick={() => handleSelect(setActivity, act)}
              className={`py-1 text-base cursor-pointer ${
                activity === act
                  ? "text-cyan-400 font-semibold"
                  : "text-slate-400"
              }`}
            >
              {act}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
