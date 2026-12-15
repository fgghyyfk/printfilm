#!/usr/bin/env node
/**
 * 映创 Three.js 科普底座离线渲染器（Headless Chrome WebGL + FFmpeg image2pipe）
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../../..');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) args[k] = true;
      else { args[k] = next; i++; }
    }
  }
  return args;
}

function loadPuppeteer() {
  const candidates = [
    process.env.THREEJS_PUPPETEER_PATH,
    path.resolve(REPO_ROOT, 'backend/node_modules/puppeteer-core'),
    path.resolve(REPO_ROOT, 'frontend/node_modules/puppeteer-core'),
    path.resolve(REPO_ROOT, '.tmp/threejs-kepu-studio/node_modules/puppeteer-core'),
    path.resolve(REPO_ROOT, '.tmp/lamer-journey-3d/node_modules/puppeteer-core'),
    path.resolve(process.cwd(), 'node_modules/puppeteer-core'),
    'puppeteer-core',
  ].filter(Boolean);
  const req = createRequire(import.meta.url);
  for (const cand of candidates) {
    try {
      return req(cand);
    } catch {
      // try next candidate
    }
  }
  throw new Error('未找到 puppeteer-core，请配置 THREEJS_PUPPETEER_PATH 或安装 puppeteer-core');
}

function resolveChromePath() {
  const candidates = [
    process.env.THREEJS_CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('未检测到可用 Chrome/Chromium 浏览器，请配置 THREEJS_CHROME_PATH');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
};

function startServer(studioRoot, workRoot) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = '';
      if (urlPath.startsWith('/work/')) {
        filePath = path.resolve(workRoot, urlPath.slice('/work/'.length));
        if (filePath !== workRoot && !filePath.startsWith(workRoot + path.sep)) { res.writeHead(403); res.end(); return; }
      } else {
        const rel = urlPath === '/' ? 'studio.html' : urlPath.replace(/^\/+/, '');
        filePath = path.resolve(studioRoot, rel);
        if (filePath !== studioRoot && !filePath.startsWith(studioRoot + path.sep)) { res.writeHead(403); res.end(); return; }
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  const args = parseArgs(process.argv);
  const studioRoot = path.resolve(args['studio-root']);
  const workRoot = path.resolve(args['work-root']);
  const specPath = path.resolve(args.spec);
  const outMp4 = path.resolve(args.out);
  const coverJpg = path.resolve(args.cover || path.join(workRoot, 'cover.jpg'));
  const audioPath = args.audio ? path.resolve(args.audio) : '';
  const featuresPath = args.features ? path.resolve(args.features) : '';

  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const aspect = String(args.aspect || spec.aspect || '9:16');
  const [defW, defH] = aspect === '16:9' ? [1280, 720] : [720, 1280];
  const width = Number(args.width || defW);
  const height = Number(args.height || defH);
  const fps = Number(args.fps || spec.fps || 30);
  const totalDuration =
    spec.total_duration ||
    (spec.scenes || []).reduce((acc, s) => acc + (s.duration ?? 6), 0) ||
    8;
  const totalFrames = Math.ceil(totalDuration * fps);

  const puppeteer = loadPuppeteer();
  const chromePath = resolveChromePath();
  const { server, port } = await startServer(studioRoot, workRoot);

  const launchArgs = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    `--window-size=${width},${height}`,
  ];
  if (process.platform === 'darwin') {
    launchArgs.push('--use-gl=angle', '--use-angle=metal');
  } else {
    launchArgs.push('--use-gl=angle', '--use-angle=swiftshader-webgl', '--enable-unsafe-swiftshader');
  }

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: launchArgs,
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    // 严格拦截无头浏览器网络出站请求：仅放行当前本地临时端口资源，彻底阻断 SSRF / 云元数据访问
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
    const specRel = path.relative(workRoot, specPath).split(path.sep).join('/');
    const featRel = featuresPath ? path.relative(workRoot, featuresPath).split(path.sep).join('/') : '';
    const url = `http://127.0.0.1:${port}/studio.html?spec=${encodeURIComponent('/work/' + specRel)}${featRel ? `&features=${encodeURIComponent('/work/' + featRel)}` : ''}`;

    await page.goto(url, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() => window.__READY__ === true || Boolean(window.__BOOT_ERROR__), { timeout: 30000 });
    const bootErr = await page.evaluate(() => window.__BOOT_ERROR__);
    if (bootErr) throw new Error(`Studio boot error: ${bootErr}`);

    const ffArgs = [
      '-y', '-hide_banner', '-loglevel', 'warning',
      '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', 'pipe:0',
    ];
    const hasAudio = Boolean(audioPath && fs.existsSync(audioPath));
    if (hasAudio) ffArgs.push('-i', audioPath);
    ffArgs.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p');
    if (hasAudio) ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest');
    ffArgs.push('-movflags', '+faststart', outMp4);

    const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
    const cdp = await page.createCDPSession();
    const coverFrame = Math.min(totalFrames - 1, Math.round(fps * 1.8));

    for (let frame = 0; frame < totalFrames; frame++) {
      const sec = frame / fps;
      await page.evaluate((s, f) => window.renderAt(s, f), sec, frame);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
      const buf = Buffer.from(data, 'base64');
      if (frame === coverFrame) fs.writeFileSync(coverJpg, buf);
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once('drain', r));
      }
      if (frame % 60 === 0 || frame === totalFrames - 1) {
        const pct = Math.round(((frame + 1) / totalFrames) * 100);
        console.log(`PROGRESS:${pct}`);
      }
    }

    ff.stdin.end();
    await new Promise((resolve, reject) => {
      ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
    });
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
