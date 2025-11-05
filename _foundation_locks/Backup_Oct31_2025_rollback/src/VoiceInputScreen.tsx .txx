// VoiceInputScreen.tsx — Restored version for mic test
// Tests SpeechRecognition microphone input for DeepWavz

import React, { useEffect, useState } from "react";

export default function VoiceInputScreen() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        setError("SpeechRecognition API not supported in this browser.");
        console.error("❌ SpeechRecognition API not supported.");
        return;
      }

      const r = new SR();
      r.continuous = false;
      r.interimResults = false;
      r.lang = "en-US";

      r.onstart = () => {
        console.log("🎤 Mic permission granted. Passive listening started.");
        setListening(true);
      };

      r.onresult = (e) => {
        const text = e.results[0][0].transcript;
        console.log("✅ Heard:", text);
        setTranscript(text);
      };

      r.onerror = (e) => {
        console.error("❌ Error:", e.error);
        setError(e.error);
        setListening(false);
      };

      r.onend = () => {
        console.log("🛑 Recognition ended. Restarting...");
        setListening(false);
        setTimeout(() => r.start(), 1200);
      };

      r.start();
    } catch (err: any) {
      console.error("SpeechRecognition initialization failed:", err);
      setError(err.message);
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-b from-indigo-800 to-blue-700 text-white text-center p-6">
      <h1 className="text-4xl font-bold mb-6">🎙 DeepWavz Voice Test</h1>
      <p className="text-gray-300 mb-4">
        {listening ? "Listening..." : "Waiting for mic..."}
      </p>

      <div className="bg-indigo-600 rounded-xl px-6 py-4 shadow-md w-4/5 max-w-md mb-6">
        <p className="italic text-lg">{transcript || "Say something..."}</p>
      </div>

      {error && (
        <p className="text-red-300 text-sm bg-red-900 px-4 py-2 rounded-lg">
          ⚠️ {error}
        </p>
      )}

      <p className="mt-8 text-sm text-gray-400">
        Check browser console for logs.
      </p>
    </div>
  );
}
