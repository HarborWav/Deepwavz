// VoiceInputScreen.tsx — Manual start/stop mic test with rich logs

import React, { useEffect, useRef, useState } from "react";

export default function VoiceInputScreen() {
  const recRef = useRef<any>(null);
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [finalText, setFinalText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [lastErr, setLastErr] = useState("");

  useEffect(() => {
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      console.error("❌ SpeechRecognition not supported");
      return;
    }
    const r = new SR();
    r.lang = "en-US";
    r.continuous = true;         // keep the session open
    r.interimResults = true;     // stream partial words as you speak
    recRef.current = r;

    // verbose event logs to diagnose
    r.onaudiostart = () => console.log("🎧 onaudiostart");
    r.onaudioend = () => console.log("🎧 onaudioend");
    r.onsoundstart = () => console.log("🔊 onsoundstart");
    r.onsoundend = () => console.log("🔊 onsoundend");
    r.onspeechstart = () => console.log("🗣️ onspeechstart");
    r.onspeechend = () => console.log("🗣️ onspeechend");
    r.onstart = () => { console.log("🎤 onstart (session started)"); setListening(true); };
    r.onend = () => { console.log("🛑 onend (session ended)"); setListening(false); };

    r.onresult = (e: SpeechRecognitionEvent) => {
      // build interim + final text
      let interim = "";
      let finalChunk = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          finalChunk += res[0].transcript;
        } else {
          interim += res[0].transcript;
        }
      }
      if (interim) {
        setInterimText(interim);
        console.log("📝 interim:", interim);
      } else {
        setInterimText("");
      }
      if (finalChunk) {
        setFinalText(prev => (prev ? prev + " " : "") + finalChunk.trim());
        console.log("✅ final:", finalChunk.trim());
      }
    };

    r.onnomatch = () => { console.warn("🤷 onnomatch"); };
    r.onerror = (e: any) => {
      console.error("❌ onerror:", e.error);
      setLastErr(e.error || "unknown");
    };
  }, []);

  const start = () => {
    setLastErr("");
    setFinalText("");
    setInterimText("");
    try {
      recRef.current?.start();
    } catch (err) {
      console.error("start() failed (maybe already started):", err);
    }
  };

  const stop = () => {
    try { recRef.current?.stop(); } catch {}
  };

  if (!supported) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-900 text-white p-6 text-center">
        <div>
          <h1 className="text-3xl font-bold mb-3">SpeechRecognition not supported</h1>
          <p>Try Chrome on desktop. Then reload this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-gradient-to-b from-indigo-800 to-blue-700 text-white p-6">
      <h1 className="text-4xl font-bold mb-4">🎙 DeepWavz Voice Test</h1>

      <div className="flex gap-4 mb-6">
        <button
          onClick={start}
          className="bg-white text-indigo-700 font-semibold px-5 py-3 rounded-2xl shadow hover:bg-gray-200"
        >
          Start Listening
        </button>
        <button
          onClick={stop}
          className="bg-white/20 border border-white/40 text-white font-semibold px-5 py-3 rounded-2xl hover:bg-white/30"
        >
          Stop
        </button>
      </div>

      <div className="w-full max-w-xl bg-indigo-600/60 rounded-xl p-4 mb-3">
        <div className="text-sm opacity-80 mb-1">Interim (live):</div>
        <div className="min-h-[40px] italic">{interimText || "—"}</div>
      </div>

      <div className="w-full max-w-xl bg-indigo-600/60 rounded-xl p-4">
        <div className="text-sm opacity-80 mb-1">Final (recognized):</div>
        <div className="min-h-[60px]">{finalText || "—"}</div>
      </div>

      {lastErr && (
        <div className="mt-4 text-sm bg-red-900/70 px-3 py-2 rounded">
          ⚠️ Error: {lastErr}
        </div>
      )}

      <div className="mt-6 text-xs opacity-80">
        {listening ? "Listening…" : "Not listening"}
      </div>
    </div>
  );
}
