# PRINTFILM API：FastAPI + FFmpeg，任务运行时随进程启动
FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

# 成片合成需要 FFmpeg；中文烧录字幕需要文泉驿字体；电商套图排版用思源黑体同源的 Noto CJK；
# Three.js 科普底座服务端渲染需要 Node.js + Chromium + puppeteer-core
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ffmpeg \
        fonts-wqy-zenhei \
        fonts-noto-cjk \
        nodejs \
        npm \
        chromium \
    && rm -rf /var/lib/apt/lists/*

ENV THREEJS_CHROME_PATH=/usr/bin/chromium \
    THREEJS_PUPPETEER_PATH=/app/node_modules/puppeteer-core

RUN npm install --prefix /app --no-save --registry=https://registry.npmmirror.com puppeteer-core@23.11.1 \
    && npm cache clean --force

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY static ./static

RUN groupadd -g 1000 appuser && useradd -u 1000 -g 1000 --create-home appuser \
    && mkdir -p /app/static/generated /app/static/voice_previews \
    && chown -R appuser:appuser /app/static

USER appuser

EXPOSE 8000

HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=8 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=4)"

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1", "--no-server-header", "--proxy-headers"]
