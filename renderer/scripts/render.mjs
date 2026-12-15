#!/usr/bin/env node
/**
 * PRINTFILM Three.js Headless WebGL CLI Renderer.
 *
 * 支持 macOS (Metal)、Linux GPU (Vulkan/EGL) 与 Linux CPU (SwiftShader) 自适应，
 * 支持完整 MP4 渲染与 --thumbnails-only 极速分镜封面截图，并输出结构化进度行。
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[k] = true;
      } else {
        args[k] = next;
        i++;
      }
    }
  }
  return args;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
};

/** 探测可用的 Chrome / Chromium 二进制路径。 */
export function resolveChromeExecutable() {
  const candidates = [
    process.env.CHROME_BIN,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(
    '未找到 Chrome/Chromium 可执行文件，请安装 Chromium 或设置环境变量 CHROME_BIN'
  );
}

/** 根据平台和环境变量组装 WebGL 启动参数。 */
export function resolveWebGLArgs(width, height) {
  const backend = (process.env.RENDER_GL_BACKEND || 'auto').toLowerCase();
  const base = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    `--window-size=${width},${height}`,
  ];
  if (backend === 'metal' || (backend === 'auto' && process.platform === 'darwin')) {
    return [...base, '--use-gl=angle', '--use-angle=metal'];
  }
  if (backend === 'vulkan') {
    return [...base, '--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan'];
  }
  if (backend === 'egl') {
    return [...base, '--use-gl=egl'];
  }
  // Linux 默认或显式 swiftshader：无 GPU 容器稳定兜底
  return [...base, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
}

/** 本地静态服务：托管引擎源码 + /__job__/ 映射当前任务 spec/features + 可选 /static/ 映射媒体目录。 */
function startAssetServer({ rootDir, jobFiles, staticRoot, portPref = 0 }) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath.startsWith('/__job__/')) {
        const key = urlPath.slice('/__job__/'.length);
        const abs = jobFiles[key];
        if (!abs || !fs.existsSync(abs)) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(abs).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(abs).pipe(res);
        return;
      }

      if (staticRoot && urlPath.startsWith('/static/')) {
        const relStatic = urlPath.slice('/static/'.length).replace(/^\/+/, '');
        const resolvedStaticRoot = path.resolve(staticRoot);
        const absStatic = path.resolve(resolvedStaticRoot, relStatic);
        if ((absStatic !== resolvedStaticRoot && !absStatic.startsWith(resolvedStaticRoot + path.sep)) || !fs.existsSync(absStatic) || fs.statSync(absStatic).isDirectory()) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(absStatic).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(absStatic).pipe(res);
        return;
      }

      const rel = urlPath === '/' ? 'studio.html' : urlPath.replace(/^\/+/, '');
      const resolvedRoot = path.resolve(rootDir);
      const filePath = path.resolve(resolvedRoot, rel);
      if ((filePath !== resolvedRoot && !filePath.startsWith(resolvedRoot + path.sep)) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(portPref, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function emitProgress(obj) {
  process.stdout.write(`PROGRESS_JSON:${JSON.stringify(obj)}\n`);
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.spec) {
    throw new Error('缺少 --spec 参数');
  }
  const specAbs = path.resolve(args.spec);
  const spec = JSON.parse(fs.readFileSync(specAbs, 'utf8'));
  const featuresAbs = args.features ? path.resolve(args.features) : '';
  const staticRoot = args['static-root'] ? path.resolve(args['static-root']) : '';

  const aspect = String(args.aspect || spec.aspect || '9:16');
  const defaultDims = aspect === '16:9' ? [1280, 720] : [720, 1280];
  const width = Number(args.width || defaultDims[0]);
  const height = Number(args.height || defaultDims[1]);
  const fps = Number(args.fps || spec.fps || 30);
  const thumbnailsOnly = Boolean(args['thumbnails-only']);

  const jobFiles = { 'spec.json': specAbs };
  if (featuresAbs && fs.existsSync(featuresAbs)) {
    jobFiles['features.json'] = featuresAbs;
  }

  const { server, port } = await startAssetServer({
    rootDir: ROOT,
    jobFiles,
    staticRoot,
    portPref: args.serve ? Number(args.port || 8790) : 0,
  });

  if (args.serve) {
    const previewUrl = `http://127.0.0.1:${port}/studio.html?spec=${encodeURIComponent('/__job__/spec.json')}${
      jobFiles['features.json'] ? `&features=${encodeURIComponent('/__job__/features.json')}` : ''
    }&preview=1`;
    console.log(`Live preview running at:\n  ${previewUrl}`);
    return;
  }

  const totalDuration =
    Number(spec.total_duration) ||
    (spec.scenes || []).reduce((acc, s) => acc + Number(s.duration ?? 6), 0) ||
    10;
  const totalFrames = Math.max(1, Math.ceil(totalDuration * fps));

  const executablePath = resolveChromeExecutable();
  const browser = await puppeteer.launch({
    executablePath,
    headless: 'new',
    args: resolveWebGLArgs(width, height),
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    // 严格拦截无头浏览器网络出站请求：仅放行当前本地临时端口与 data/blob，阻断 SSRF / 内网探测
    const allowedPrefix = `http://127.0.0.1:${port}/`;
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const reqUrl = req.url();
      if (reqUrl.startsWith(allowedPrefix) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
        req.continue();
      } else {
        req.abort('blockedbyclient');
      }
    });
    page.on('pageerror', (err) => console.error('PAGE ERROR:', err));
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('CONSOLE ERROR:', msg.text());
    });

    const pageUrl = `http://127.0.0.1:${port}/studio.html?spec=${encodeURIComponent('/__job__/spec.json')}${
      jobFiles['features.json'] ? `&features=${encodeURIComponent('/__job__/features.json')}` : ''
    }`;
    await page.goto(pageUrl, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.waitForFunction(() => window.__READY__ === true || Boolean(window.__BOOT_ERROR__), {
      timeout: 30000,
    });
    const bootErr = await page.evaluate(() => window.__BOOT_ERROR__);
    if (bootErr) throw new Error(`Studio boot error: ${bootErr}`);

    const cdp = await page.createCDPSession();
    const previewDir = args['preview-dir'] ? path.resolve(args['preview-dir']) : '';
    if (previewDir) fs.mkdirSync(previewDir, { recursive: true });

    const keyFrames = new Map();
    const sceneSamples = [];
    let cursor = 0;
    (spec.scenes || []).forEach((sc, idx) => {
      const start = sc.start ?? cursor;
      const dur = Number(sc.duration ?? 6);
      cursor = start + dur;
      const sampleT = start + dur * 0.62;
      const sampleFrame = Math.min(totalFrames - 1, Math.max(0, Math.round(sampleT * fps)));
      const fileName = `scene_${String(idx + 1).padStart(3, '0')}.jpg`;
      keyFrames.set(sampleFrame, fileName);
      sceneSamples.push({ idx, sec: sampleT, frame: sampleFrame, fileName });
    });

    if (thumbnailsOnly) {
      if (!previewDir) throw new Error('--thumbnails-only 需要同时传入 --preview-dir');
      const written = [];
      for (let i = 0; i < sceneSamples.length; i++) {
        const s = sceneSamples[i];
        await page.evaluate((sec, f) => window.renderAt(sec, f), s.sec, s.frame);
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
        const outFile = path.join(previewDir, s.fileName);
        fs.writeFileSync(outFile, Buffer.from(data, 'base64'));
        written.push(outFile);
        emitProgress({
          stage: 'thumbnails',
          done: i + 1,
          total: sceneSamples.length,
          percent: Math.round(((i + 1) / Math.max(1, sceneSamples.length)) * 100),
        });
      }
      console.log(`THUMBNAILS_DONE:${JSON.stringify(written)}`);
      return;
    }

    const outMp4 = path.resolve(args.out || path.join(ROOT, 'dist', 'output.mp4'));
    fs.mkdirSync(path.dirname(outMp4), { recursive: true });
    const ffmpegBin = process.env.FFMPEG_PATH || 'ffmpeg';

    const ffArgs = [
      '-y', '-hide_banner', '-loglevel', 'warning',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-framerate', String(fps),
      '-i', 'pipe:0',
    ];
    const audioAbs = args.audio ? path.resolve(args.audio) : '';
    const hasAudio = Boolean(audioAbs && fs.existsSync(audioAbs));
    if (hasAudio) {
      ffArgs.push('-i', audioAbs);
    }
    ffArgs.push(
      '-c:v', 'libx264',
      '-preset', process.env.RENDER_X264_PRESET || 'medium',
      '-crf', process.env.RENDER_X264_CRF || '18',
      '-pix_fmt', 'yuv420p'
    );
    if (hasAudio) {
      ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest');
    }
    ffArgs.push('-movflags', '+faststart', outMp4);

    const ff = spawn(ffmpegBin, ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
    const ffDone = new Promise((resolve, reject) => {
      ff.on('error', reject);
      ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
    });

    const t0 = Date.now();
    for (let frame = 0; frame < totalFrames; frame++) {
      const sec = frame / fps;
      await page.evaluate((s, f) => window.renderAt(s, f), sec, frame);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
      const buf = Buffer.from(data, 'base64');

      if (previewDir && keyFrames.has(frame)) {
        fs.writeFileSync(path.join(previewDir, keyFrames.get(frame)), buf);
      }
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once('drain', r));
      }
      if (frame % 30 === 0 || frame === totalFrames - 1) {
        const percent = Math.round(((frame + 1) / totalFrames) * 100);
        const elapsed = Number(((Date.now() - t0) / 1000).toFixed(1));
        emitProgress({ stage: 'render', frame: frame + 1, total: totalFrames, percent, elapsed });
      }
    }

    ff.stdin.end();
    await ffDone;
    console.log(`RENDER_DONE:${outMp4}`);
  } finally {
    await browser.close().catch(() => {});
    server.close();
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
