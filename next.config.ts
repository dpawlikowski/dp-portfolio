import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/cv.pdf",
        destination: "/cv/CV%20Dominik%20Pawlikowski.pdf",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "www.livecasinocomparer.com" },
      { protocol: "https", hostname: "storage.ghost.io" },
    ],
  },
  // Native View Transitions for route changes (About/CV/Case Studies/...) —
  // Next wraps the navigation in document.startViewTransition itself; we
  // only need to style ::view-transition-* in globals.css (see there).
  experimental: {
    viewTransition: true,
  },
};

export default nextConfig;
