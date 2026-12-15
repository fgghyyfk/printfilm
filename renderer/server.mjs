#!/usr/bin/env node
/**
 * PRINTFILM Three.js Headless WebGL HTTP Sidecar Service (:8196)
 *
 * 接口（若设置 RENDERER_API_KEY，须带 Authorization: Bearer <key>）：
 *   GET    /v1/health             健康检查与并发队列状态
 *   POST   /v1/render-jobs        提交渲染或缩略图任务
 *   GET    /v1/render-jobs/:id    查询任务进度与产物路径
 *   DELETE /v1/render-jobs/:id    取消排队中或终止运行中任务
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { resolveChromeExecutable } from './scripts/render.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.RENDERER_PORT || 8196);
const API_KEY = (process.env.RENDERER_API_KEY || '').trim();
const ALLOW_UNAUTH = (process.env.RENDERER_ALLOW_UNAUTH || '').trim().toLowerCase() === 'true';
const MAX_CONCURRENCY = Math.max(1, Number(process.env.RENDER_MAX_CONCURRENCY || 2));
const STATIC_ROOT = path.resolve(process.env.RENDERER_STATIC_ROOT || '/app/static');
const WORK_ROOT = path.resolve(process.env.RENDERER_WORK_ROOT || path.join(__dirname, '.jobs'));

fs.mkdirSync(WORK_ROOT, { recursive: true });

const jobs = new Map();
const queue = [];
let activeCount = 0;

function json(res, code, body) {
  const payload = JSON.stringify(body);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > 20 * 1024 * 1024) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function isWithinRoot(targetPath, rootDir) {
  const resolvedTarget = path.resolve(targetPath);
  const resolvedRoot = path.resolve(rootDir);
  return resolvedTarget === resolvedRoot || resolvedTarget.startsWith(resolvedRoot + path.sep);
}

function assertAllowedPath(rawPath, label) {
  if (!rawPath) return '';
  const resolved = path.resolve(String(rawPath));
  if (!isWithinRoot(resolved, WORK_ROOT) && !isWithinRoot(resolved, STATIC_ROOT)) {
    throw new Error(`非法路径参数 ${label}`);
  }
  return resolved;
}

function checkAuth(req, res) {
  if (!API_KEY) {
    if (ALLOW_UNAUTH) return true;
    json(res, 503, { detail: 'RENDERER_API_KEY 未配置，拒绝未鉴权访问' });
    return false;
  }
  const expected = Buffer.from(`Bearer ${API_KEY}`, 'utf8');
  const got = Buffer.from(String(req.headers.authorization || ''), 'utf8');
  if (expected.length === got.length && crypto.timingSafeEqual(expected, got)) return true;
  json(res, 401, { detail: 'Unauthorized' });
  return false;
}

function pumpQueue() {
  while (activeCount < MAX_CONCURRENCY && queue.length > 0) {
    const jobId = queue.shift();
    const job = jobs.get(jobId);
    if (!job || job.status !== 'queued') continue;
    runJob(job);
  }
}

function runJob(job) {
  activeCount += 1;
  job.status = 'running';
  job.updatedAt = Date.now();
  job.message = job.thumbnailsOnly ? '正在渲染场景缩略图…' : '正在渲染 3D 视频帧…';

  const cliArgs = [
    path.join(__dirname, 'scripts', 'render.mjs'),
    '--spec', job.specPath,
    '--aspect', job.aspect,
    '--width', String(job.width),
    '--height', String(job.height),
    '--fps', String(job.fps),
    '--static-root', STATIC_ROOT,
  ];
  if (job.featuresPath) cliArgs.push('--features', job.featuresPath);
  if (job.audioPath) cliArgs.push('--audio', job.audioPath);
  if (job.previewDir) cliArgs.push('--preview-dir', job.previewDir);
  if (job.thumbnailsOnly) {
    cliArgs.push('--thumbnails-only');
  } else if (job.outMp4) {
    cliArgs.push('--out', job.outMp4);
  }

  const child = spawn(process.execPath, cliArgs, {
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  job._proc = child;
  let stderrTail = '';
  let stdoutBuf = '';

  child.stdout.on('data', (chunk) => {
    stdoutBuf += chunk.toString('utf8');
    const lines = stdoutBuf.split('\n');
    stdoutBuf = lines.pop() || '';
    for (const line of lines) {
      if (line.startsWith('PROGRESS_JSON:')) {
        try {
          const p = JSON.parse(line.slice('PROGRESS_JSON:'.length));
          job.progress = Number(p.percent ?? job.progress);
          job.message =
            p.stage === 'thumbnails'
              ? `缩略图 ${p.done}/${p.total}`
              : `已渲染 ${p.frame}/${p.total} 帧 (${job.progress}%)`;
          job.updatedAt = Date.now();
        } catch {
          // ignore malformed progress line
        }
      }
    }
  });

  child.stderr.on('data', (chunk) => {
    stderrTail = (stderrTail + chunk.toString('utf8')).slice(-2000);
  });

  child.on('close', (code) => {
    activeCount = Math.max(0, activeCount - 1);
    job._proc = null;
    job.updatedAt = Date.now();
    if (job.status === 'cancelled') {
      pumpQueue();
      return;
    }
    if (code === 0) {
      job.status = 'succeeded';
      job.progress = 100;
      job.message = '渲染完成';
    } else {
      job.status = 'failed';
      job.error = stderrTail.trim() || `render process exited with code ${code}`;
    }
    pumpQueue();
  });
}

function publicJob(job) {
  return {
    id: job.id,
    status: job.status,
    progress: job.progress,
    message: job.message,
    error: job.error || null,
    out_mp4: job.outMp4 || null,
    preview_dir: job.previewDir || null,
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;

  if (req.method === 'GET' && pathname === '/v1/health') {
    let chrome = null;
    try {
      chrome = resolveChromeExecutable();
    } catch (err) {
      chrome = `missing: ${err.message}`;
    }
    json(res, 200, {
      ok: true,
      active: activeCount,
      queued: queue.length,
      max_concurrency: MAX_CONCURRENCY,
      gl_backend: process.env.RENDER_GL_BACKEND || 'auto',
      chrome,
    });
    return;
  }

  if (!checkAuth(req, res)) return;

  if (req.method === 'POST' && pathname === '/v1/render-jobs') {
    try {
      const body = await readBody(req);
      const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      const jobDir = path.join(WORK_ROOT, id);
      fs.mkdirSync(jobDir, { recursive: true });

      let specPath = body.spec_path ? assertAllowedPath(body.spec_path, 'spec_path') : '';
      if (!specPath && body.spec) {
        specPath = path.join(jobDir, 'spec.json');
        fs.writeFileSync(specPath, JSON.stringify(body.spec), 'utf8');
      }
      if (!specPath || !fs.existsSync(specPath)) {
        json(res, 400, { detail: '缺少有效的 spec 或 spec_path' });
        return;
      }

      let featuresPath = body.features_path ? assertAllowedPath(body.features_path, 'features_path') : '';
      if (!featuresPath && body.audio_features) {
        featuresPath = path.join(jobDir, 'features.json');
        fs.writeFileSync(featuresPath, JSON.stringify(body.audio_features), 'utf8');
      }

      const aspect = String(body.aspect || '9:16');
      const dims = aspect === '16:9' ? [1280, 720] : [720, 1280];
      const job = {
        id,
        status: 'queued',
        progress: 0,
        message: '已加入渲染队列',
        error: null,
        specPath,
        featuresPath,
        audioPath: body.audio_path ? assertAllowedPath(body.audio_path, 'audio_path') : '',
        outMp4: body.out_mp4 ? assertAllowedPath(body.out_mp4, 'out_mp4') : '',
        previewDir: body.preview_dir ? assertAllowedPath(body.preview_dir, 'preview_dir') : '',
        aspect,
        width: Number(body.width || dims[0]),
        height: Number(body.height || dims[1]),
        fps: Number(body.fps || 30),
        thumbnailsOnly: Boolean(body.thumbnails_only),
        updatedAt: Date.now(),
        _proc: null,
      };
      jobs.set(id, job);
      queue.push(id);
      pumpQueue();
      json(res, 200, publicJob(job));
    } catch (err) {
      json(res, 400, { detail: String(err.message || err) });
    }
    return;
  }

  const m = pathname.match(/^\/v1\/render-jobs\/([A-Za-z0-9_-]+)$/);
  if (m && req.method === 'GET') {
    const job = jobs.get(m[1]);
    if (!job) {
      json(res, 404, { detail: '任务不存在' });
      return;
    }
    json(res, 200, publicJob(job));
    return;
  }

  if (m && req.method === 'DELETE') {
    const job = jobs.get(m[1]);
    if (!job) {
      json(res, 404, { detail: '任务不存在' });
      return;
    }
    job.status = 'cancelled';
    job.message = '已取消';
    if (job._proc) {
      try {
        job._proc.kill('SIGTERM');
      } catch {
        // ignore
      }
    }
    json(res, 200, publicJob(job));
    return;
  }

  json(res, 404, { detail: 'Not found' });
});

// 定期清理 6 小时前的已结束任务记录
setInterval(() => {
  const cutoff = Date.now() - 6 * 3600 * 1000;
  for (const [id, job] of jobs.entries()) {
    if (['succeeded', 'failed', 'cancelled'].includes(job.status) && job.updatedAt < cutoff) {
      jobs.delete(id);
      fs.rmSync(path.join(WORK_ROOT, id), { recursive: true, force: true });
    }
  }
}, 30 * 60 * 1000).unref();

server.listen(PORT, '0.0.0.0', () => {
  console.log(`PRINTFILM Three.js renderer listening on :${PORT} (max_concurrency=${MAX_CONCURRENCY})`);
});
