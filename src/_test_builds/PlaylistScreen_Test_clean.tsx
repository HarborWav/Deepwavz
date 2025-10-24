// PlaylistScreen_Test_clean.tsx
// Adapter wrapper — connects DeepwavzUI to the latest stable Playlist Review screen
// Confirmed clean build for Stable_NavBuild_Oct21_2025

import React from "react";
import PlaylistScreen_ReviewApprove_v1 from "../Screens/PlaylistScreen_ReviewApprove_v1";

export default function PlaylistScreen_Test_clean(props: any) {
  return <PlaylistScreen_ReviewApprove_v1 {...props} />;
}
