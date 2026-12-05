import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the repository's hand-written AGENTS.md unchanged during local dev.
  agentRules: false,
  async redirects() {
    return [
      ...["/about", "/work"].map((source) => ({
        source, destination: "/", permanent: true,
      })),
      { source: "/notes", destination: "/writing", permanent: true },
      { source: "/notes/:slug", destination: "/writing/:slug", permanent: true },
    ];
  },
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
