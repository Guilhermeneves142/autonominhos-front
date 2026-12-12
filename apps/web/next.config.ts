import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prototype 100% on the client (local state, no backend): Cache Components
  // stays off until there is server data (NestJS API) to cache.

  // Agent instructions live only in CLAUDE.md files: keeps `next dev` from
  // generating AGENTS.md or upgrade reminders.
  agentRules: false,
  experimental: { agentUpgrade: false },

  // Monorepo packages published as TypeScript source (Clean Architecture)
  transpilePackages: ["@app/domain", "@app/store", "@app/tokens"],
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
