"use client";

import dynamic from "next/dynamic";

const AudioHUD = dynamic(() => import("./AudioHUD"), { ssr: false });

export default function AudioHUDLoader() {
  return <AudioHUD />;
}
