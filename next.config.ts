import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets an audit build run beside `next dev` without sharing output (NEXT_DIST_DIR=.next/audit).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // Release Manager was renamed SprintOps; keep old links working.
  async redirects() {
    return [
      { source: "/work/release-manager", destination: "/work/sprintops", permanent: true },
      { source: "/work/pdf-listener", destination: "/work/accha-sunno", permanent: true },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
