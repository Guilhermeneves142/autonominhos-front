# Servidor do agente. Construir a partir da raiz do repositório:
#   docker build -f packages/voice-agent/Dockerfile -t autonominhos-agent .
FROM node:22-slim
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/voice-agent/package.json packages/voice-agent/
RUN pnpm install --frozen-lockfile --prod --filter @app/voice-agent

COPY packages/voice-agent/tsconfig.json packages/voice-agent/
COPY packages/voice-agent/src packages/voice-agent/src

ENV NODE_ENV=production PORT=3334
EXPOSE 3334
USER node
WORKDIR /app/packages/voice-agent
CMD ["node", "--import", "tsx", "src/server.ts"]
