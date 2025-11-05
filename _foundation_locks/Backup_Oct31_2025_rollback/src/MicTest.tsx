// MicTest.tsx — standalone mic test component
// Safe sandbox to verify SpeechRecognition works before reintegrating

import React, { useEffect, useRef, useState } from "react";

export default function MicTest() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SR) {
      setError("SpeechRecognition not supported in this browser.");
      return;
    }

    const r = new SR();
    r.lang = "en-US";
    r.continuous = false;
    r.interimResults = false;
    recognitionRef.current = r;

    r.onstart = () => {
      console.log("🎤 Listening started");
      setListening(true);
    };

    r.onresult = (e: SpeechRecognitionEvent) => {
      const text = e.results[0][0].transcript.trim();
      console.log("✅ Heard:", text);
      setTranscript(text);
    };

    r.onerror = (e: any) => {
      console.error("❌ Error:", e.error);
      setError(e.error);
      setListening(false);
    };

    r.onend = () => {
      console.log("🛑 Recognition ended");
      setListening(false);
    };
  }, []);

  const handleTap = () => {
    const r = recognitionRef.current;
    if (!r) return;
    try {
      if (listening) {
        r.stop();
      } else {
        setTranscript("");
        r.start();
      }
    } catch (err) {
      console.error("Error starting recognition:", err);
      setError("Failed to start recognition");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-b from-indigo-900 to-slate-900 text-white text-center p-6">
      <h1 className="text-4xl font-bold mb-8">🎤 Mic Test</h1>

      <button
        onClick={handleTap}
        className={`px-8 py-4 rounded-full text-xl font-semibold border-2 ${
          listening
            ? "border-rose-400 bg-rose-700/40"
            : "border-blue-400 bg-blue-700/40"
        }`}
      >
        {listening ? "🛑 Stop Listening" : "🎧 Start Listening"}
      </button>

      <div className="mt-6 text-lg min-h-[2rem]">
        {transcript ? (
          <span className="text-green-300">{transcript}</span>
        ) : (
          <span className="opacity-70 italic">Say something…</span>
        )}
      </div>

      {error && (
        <div className="mt-4 text-sm bg-red-900/60 px-4 py-2 rounded-xl">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
