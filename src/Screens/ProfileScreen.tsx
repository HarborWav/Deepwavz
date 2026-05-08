// 🌊 ProfileScreen.tsx — DeepWavz User Settings Panel (Captains Wheel Header)
// 🕓 Nov 29 2025 — Huber Protocol: Full-file output only, LFEO (styles only)
// -----------------------------------------------------------------------------
// Includes:
//  • Name / Age / Gender / Email
//  • Explicit Content toggle
//  • Instrumental Preference toggle
//  • Preferred Genres placeholder
//  • Select Favorite Artists (music-library artist mode)
//  • Reset Artist List (two-step confirmation modal)
//  • Captain's Wheel header icon + unified white text + unified gold buttons
// -----------------------------------------------------------------------------

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import captainsWheel from "../assets/captains wheel.png";

export default function ProfileScreen() {
  const navigate = useNavigate();

  // User fields
  const [name, setName] = useState(localStorage.getItem("dw_profile_name") || "");
  const [age, setAge] = useState(localStorage.getItem("dw_profile_age") || "");
  const [gender, setGender] = useState(localStorage.getItem("dw_profile_gender") || "");
  const [email, setEmail] = useState(localStorage.getItem("dw_profile_email") || "");

  const [allowExplicit, setAllowExplicit] = useState(
    localStorage.getItem("dw_profile_explicit") === "true"
  );
  const [preferInstrumental, setPreferInstrumental] = useState(
    localStorage.getItem("dw_profile_instrumental") === "true"
  );

  const [showResetModal, setShowResetModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Save everything
  const saveAll = () => {
    localStorage.setItem("dw_profile_name", name);
    localStorage.setItem("dw_profile_age", age);
    localStorage.setItem("dw_profile_gender", gender);
    localStorage.setItem("dw_profile_email", email);

    localStorage.setItem("dw_profile_explicit", allowExplicit ? "true" : "false");
    localStorage.setItem("dw_profile_instrumental", preferInstrumental ? "true" : "false");

    alert("Profile saved!");
  };

  // Reset favorite artists
  const resetArtistList = () => {
    localStorage.removeItem("dw_profile_favoriteArtists");
    localStorage.removeItem("dw_library_selectedArtists");
  };

  return (
   <div className="h-[100dvh] overflow-y-auto bg-gradient-to-b from-slate-900 to-black text-white px-6 py-8">
      <div className="max-w-lg mx-auto">

        {/* Header with Captain's Wheel (LARGE) */}
        <div className="flex flex-row items-center gap-4 mb-8 justify-center">
          <img
            src={captainsWheel}
            alt="Captain's Wheel"
            className="w-24 h-24 opacity-90"
          />
          <h1 className="text-3xl font-semibold text-white drop-shadow-lg">
            DeepWavz Profile
          </h1>
        </div>

        {/* CARD */}
        <div className="bg-slate-800/60 backdrop-blur-sm p-6 rounded-2xl border border-slate-700 shadow-xl">

          {/* NAME */}
          <label className="block text-sm text-white mb-1">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mb-4 px-4 py-2 rounded-lg bg-slate-900 border border-slate-600 text-white"
            placeholder="Your name"
          />

          {/* AGE */}
          <label className="block text-sm text-white mb-1">Age</label>
          <input
            value={age}
            onChange={(e) => setAge(e.target.value)}
            type="number"
            className="w-full mb-4 px-4 py-2 rounded-lg bg-slate-900 border border-slate-600 text-white"
            placeholder="Optional"
          />

          {/* GENDER */}
          <label className="block text-sm text-white mb-1">Gender</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full mb-6 px-4 py-2 rounded-lg bg-slate-900 border border-slate-600 text-white"
          >
            <option value="">Select gender (optional)</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="nonbinary">Non-binary</option>
            <option value="prefer-not">Prefer not to say</option>
          </select>

          {/* EMAIL */}
          <label className="block text-sm text-white mb-1">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-6 px-4 py-2 rounded-lg bg-slate-900 border border-slate-600 text-white"
            placeholder="Optional — used later for syncing"
          />

          {/* EXPLICIT CONTENT */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-white text-sm">Allow Explicit Content</span>
            <input
              type="checkbox"
              checked={allowExplicit}
              onChange={() => setAllowExplicit(!allowExplicit)}
              className="w-5 h-5"
            />
          </div>

          {/* INSTRUMENTAL */}
          <div className="flex items-center justify-between mb-6">
            <span className="text-white text-sm">Prefer Instrumental (when appropriate)</span>
            <input
              type="checkbox"
              checked={preferInstrumental}
              onChange={() => setPreferInstrumental(!preferInstrumental)}
              className="w-5 h-5"
            />
          </div>

          {/* GENRES */}
          <div className="mb-8">
            <p className="text-white text-sm mb-2">Preferred Genres (coming soon)</p>
            <div className="w-full h-10 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-white/60 text-xs">
              Genre selection will appear here.
            </div>
          </div>

          {/* ARTISTS */}
          <h2 className="text-lg font-semibold text-white mb-3">Favorite Artists</h2>

          {/* BUTTON 1 — Select Favorite Artists */}
          <button
            onClick={() => navigate("/music-library?mode=artist-select")}
            className="w-full py-3 rounded-full text-sm font-medium text-black
                       bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 transition mb-3"
          >
            Select Favorite Artists
          </button>

          {/* BUTTON 2 — Reset Artist List */}
          <button
            onClick={() => setShowResetModal(true)}
            className="w-full py-3 rounded-full text-sm font-medium text-black
                       bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 transition"
          >
            Reset Artist List
          </button>

          {/* BUTTON 3 — FAQ */}
          <button
            onClick={() => alert("FAQ coming soon")}
            className="w-full mt-8 py-2 rounded-full text-black text-sm
                       bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 transition"
          >
            FAQ
          </button>

          {/* BUTTON 4 — Save Profile (deep gold) */}
          <button
            onClick={saveAll}
            className="w-full mt-6 py-3 rounded-full 
                       bg-gradient-to-r from-amber-600 to-yellow-500 
                       hover:from-amber-500 hover:to-yellow-400 
                       text-black font-semibold shadow-xl"
          >
            Save Profile
          </button>

        </div>

                {/* BUTTON 5 — Back to Main */}
        <div className="flex justify-center mt-6">
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 
                       text-black hover:from-amber-400 hover:to-yellow-300 transition"
          >
            Back to Main
          </button>
        </div>

        {/* Bottom spacer for fixed tab bar */}
        <div className="h-24" />
      </div>

      {/* RESET MODALS */}
      {showResetModal && !showResetConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-600 max-w-sm text-center">
            <p className="text-white mb-4">
              This will clear your current favorite artist list.
            </p>
            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full py-2 rounded-full mb-3 
                         bg-amber-600 hover:bg-amber-500 text-black font-semibold"
            >
              Continue
            </button>
            <button
              onClick={() => setShowResetModal(false)}
              className="w-full py-2 rounded-full 
                         bg-gray-600 hover:bg-gray-500 text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-600 max-w-sm text-center">
            <p className="text-white mb-4">Reset artist list now?</p>
            <button
              onClick={() => {
                resetArtistList();
                setShowResetModal(false);
                setShowResetConfirm(false);
                alert("Artist list reset.");
              }}
              className="w-full py-2 rounded-full mb-3 
                         bg-amber-600 hover:bg-amber-500 text-black font-semibold"
            >
              Yes, Reset
            </button>
            <button
              onClick={() => {
                setShowResetModal(false);
                setShowResetConfirm(false);
              }}
              className="w-full py-2 rounded-full 
                         bg-gray-500 hover:bg-gray-400 text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
