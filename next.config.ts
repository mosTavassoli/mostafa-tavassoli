import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the repository's hand-written AGENTS.md unchanged during local dev.
  agentRules: false,
  async redirects() {
    return [
      ...["/about", "/work", "/projects"].map((source) => ({
        source, destination: "/", permanent: true,
      })),
      { source: "/writing", destination: "/notes", permanent: true },
      { source: "/writing/:slug", destination: "/notes/:slug", permanent: true },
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
