# PRINTFILM Three.js Headless WebGL Renderer Sidecar
FROM node:22-bookworm-slim

ENV NODE_ENV=production \
    CHROME_BIN=/usr/bin/chromium \
    RENDER_GL_BACKEND=swiftshader \
    RENDERER_PORT=8196 \
    RENDERER_STATIC_ROOT=/app/static

WORKDIR /renderer

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       chromium \
       ffmpeg \
       fonts-noto-cjk \
       fonts-wqy-zenhei \
       ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY studio.html server.mjs ./
COPY engine ./engine
COPY bases ./bases
COPY scripts ./scripts

RUN groupadd --system appuser && useradd --system --gid appuser --create-home appuser \
    && mkdir -p /renderer/.jobs /app/static/generated \
    && chown -R appuser:appuser /renderer /app/static

USER appuser

EXPOSE 8196

HEALTHCHECK --interval=20s --timeout=5s --start-period=15s --retries=5 \
    CMD node -e "fetch('http://127.0.0.1:8196/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.mjs"]
