// Adapter wrapper — safely connects DeepwavzUI to the restored review screen
import React from "react";
import PlaylistScreenReviewApprove from "../screens/PlaylistScreen_ReviewApprove_v1";

export default function PlaylistScreen_Test_clean(props: any) {
  return <PlaylistScreenReviewApprove {...props} />;
}
