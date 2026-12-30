import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Protótipo 100% no cliente (estado local, sem backend): Cache Components
  // fica desligado até existir dado de servidor (API NestJS) para cachear.

  // Instruções para agentes ficam só nos CLAUDE.md: não deixa o `next dev`
  // gerar AGENTS.md nem lembretes de upgrade.
  agentRules: false,
  experimental: { agentUpgrade: false },

  // Pacotes do monorepo publicados como TypeScript fonte (Clean Architecture)
  transpilePackages: ["@app/api", "@app/application", "@app/infrastructure", "@app/domain", "@app/store", "@app/tokens", "@app/voice-agent"],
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

