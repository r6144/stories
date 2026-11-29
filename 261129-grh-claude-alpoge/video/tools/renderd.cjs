#!/usr/bin/env node
/**
 * 渲染守护进程（在沙箱外由用户手动启动，或一次性授权启动）
 *
 *   npm run daemon          # 或  node tools/renderd.cjs
 *
 * 为什么要有它：
 *   Remotion 要起 esbuild / Chromium / ffmpeg 子进程，DSH 的 workspace-write
 *   沙箱会以 spawn EPERM 拒绝；而每次渲染都申请 danger-full-access 很烦。
 *   把「起子进程」这件事收到一个常驻、只听 127.0.0.1 的小服务里，
 *   agent 之后只需要发 HTTP 请求（沙箱内允许），不再需要提权。
 *
 * 设计要点：
 *   - 只绑定 127.0.0.1，只接受本机回环连接；没有 token（本机开发工具）。
 *   - 只渲染本项目的 src/index.ts，输出只能写进 out/，文件名取 basename。
 *   - bundle 只打一次（改源码后按 mtime 自动重打），省掉每次 ~15s 的固定开销。
 *   - 任务串行执行；渲染中可以用 /jobs 查进度。
 */
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const ENTRY = path.join(ROOT, "src", "index.ts");
const OUT_DIR = path.join(ROOT, "out");
const TMP_DIR = path.join(ROOT, ".tmp");
const PORT = Number(process.env.RENDERD_PORT || 8787);

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });
// Remotion / ffmpeg 的中间文件留在工作区内，避免系统 temp 的权限问题
process.env.TMP = TMP_DIR;
process.env.TEMP = TMP_DIR;

const { bundle } = require("@remotion/bundler");
const { renderMedia, renderStill, selectComposition, ensureBrowser } = require("@remotion/renderer");

// —— bundle 缓存 ——
let bundleUrl = null;
let bundleStamp = "";
let bundlePromise = null;
let bundleMs = 0;

function fileStamp() {
  const parts = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else {
        const s = fs.statSync(p);
        parts.push(`${path.relative(ROOT, p)}:${s.size}:${Math.floor(s.mtimeMs)}`);
      }
    }
  };
  walk(path.join(ROOT, "src"));
  for (const f of ["remotion.config.ts", "package.json"]) {
    const p = path.join(ROOT, f);
    if (fs.existsSync(p)) {
      const s = fs.statSync(p);
      parts.push(`${f}:${s.size}:${Math.floor(s.mtimeMs)}`);
    }
  }
  return parts.sort().join("|");
}

async function ensureBundle() {
  const stamp = fileStamp();
  if (bundleUrl && stamp === bundleStamp) return { url: bundleUrl, rebundled: false };
  if (!bundlePromise) {
    const started = Date.now();
    console.log(`[renderd] bundling (${stamp.length} bytes of stamp)`);
    bundlePromise = bundle({ entryPoint: ENTRY, onProgress: () => {} })
      .then((url) => {
        bundleUrl = url;
        bundleStamp = stamp;
        bundleMs = Date.now() - started;
        console.log(`[renderd] bundle ready in ${(bundleMs / 1000).toFixed(1)}s`);
        return url;
      })
      .finally(() => {
        bundlePromise = null;
      });
  }
  return { url: await bundlePromise, rebundled: true };
}

// —— 任务队列 ——
const jobs = new Map();
let seq = 0;
let tail = Promise.resolve();

function newJob(kind, params) {
  seq += 1;
  const job = {
    id: `j${seq}`,
    kind,
    params,
    status: "queued",
    progress: 0,
    renderedFrames: 0,
    encodedFrames: 0,
    startedAt: null,
    endedAt: null,
    ms: null,
    output: null,
    error: null,
  };
  jobs.set(job.id, job);
  // 只留最近 40 条
  if (jobs.size > 40) jobs.delete(jobs.keys().next().value);
  return job;
}

function enqueue(job, run) {
  tail = tail.then(async () => {
    job.status = "running";
    job.startedAt = Date.now();
    try {
      await run(job);
      job.status = "done";
    } catch (err) {
      job.status = "error";
      job.error = String((err && err.stack) || err);
    } finally {
      job.endedAt = Date.now();
      job.ms = job.endedAt - job.startedAt;
      console.log(`[renderd] ${job.id} ${job.kind} ${job.status} in ${(job.ms / 1000).toFixed(1)}s`);
    }
  });
  tail = tail.catch(() => {});
  return job;
}

const clampInt = (v, min, max, fallback) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
};

function safeOut(name, ext) {
  const base = path.basename(String(name || `render${ext}`));
  const withExt = base.toLowerCase().endsWith(ext) ? base : base + ext;
  const full = path.resolve(OUT_DIR, withExt);
  if (!full.startsWith(OUT_DIR + path.sep)) throw new Error("output must stay inside out/");
  return full;
}

function parseFrames(value) {
  if (value === undefined || value === null || value === "") return undefined;
  const s = String(value);
  const m = s.match(/^(\d+)-(\d+)$/);
  if (m) return [Number(m[1]), Number(m[2])];
  const n = Number(s);
  if (!Number.isFinite(n)) throw new Error(`bad frames: ${s}`);
  return n;
}

async function runRender(job, p) {
  const { url, rebundled } = await ensureBundle();
  job.rebundled = rebundled;
  const inputProps = {};
  const composition = await selectComposition({ serveUrl: url, id: String(p.comp), inputProps });
  const scale = Number(p.scale || 1);
  const output = safeOut(p.out || `${p.comp}-${job.id}.mp4`, ".mp4");
  await renderMedia({
    serveUrl: url,
    composition,
    inputProps,
    codec: "h264",
    outputLocation: output,
    overwrite: true,
    scale,
    concurrency: clampInt(p.concurrency, 1, 32, 8),
    crf: clampInt(p.crf, 0, 51, 23),
    x264Preset: String(p.preset || "veryfast"),
    imageFormat: "jpeg",
    jpegQuality: clampInt(p.jpegQuality, 1, 100, 80),
    pixelFormat: "yuv420p",
    frameRange: parseFrames(p.frames),
    muted: true,
    chromiumOptions: { gl: "swangle" },
    onProgress: ({ progress, renderedFrames, encodedFrames }) => {
      job.progress = Math.round(progress * 1000) / 10;
      job.renderedFrames = renderedFrames;
      job.encodedFrames = encodedFrames;
    },
  });
  job.output = output;
  job.bytes = fs.statSync(output).size;
}

async function runStill(job, p) {
  const { url, rebundled } = await ensureBundle();
  job.rebundled = rebundled;
  const inputProps = {};
  const composition = await selectComposition({ serveUrl: url, id: String(p.comp), inputProps });
  const output = safeOut(p.out || `${p.comp}-${job.id}.png`, ".png");
  await renderStill({
    serveUrl: url,
    composition,
    inputProps,
    output,
    frame: clampInt(p.frame, 0, 10_000_000, 0),
    scale: Number(p.scale || 1),
    imageFormat: "png",
    overwrite: true,
    chromiumOptions: { gl: "swangle" },
  });
  job.output = output;
  job.bytes = fs.statSync(output).size;
}

// —— Remotion Studio（浏览器里直接预览，不渲染）——
let studio = null;
function startStudio(port) {
  if (studio) return { url: studio.url, pid: studio.pid, reused: true };
  const p = clampInt(port, 1024, 65535, 3001);
  const child = spawn(
    process.execPath,
    [path.join(ROOT, "node_modules", "@remotion", "cli", "remotion-cli.js"), "studio", ENTRY, "--port", String(p), "--no-open"],
    { cwd: ROOT, detached: false, stdio: "ignore" },
  );
  studio = { pid: child.pid, url: `http://127.0.0.1:${p}`, child };
  child.on("exit", () => {
    studio = null;
  });
  return { url: studio.url, pid: studio.pid, reused: false };
}

function stopStudio() {
  if (!studio) return { stopped: false };
  try {
    studio.child.kill();
  } catch {}
  const pid = studio.pid;
  studio = null;
  return { stopped: true, pid };
}

// —— HTTP ——
function json(res, code, body) {
  const text = JSON.stringify(body, null, 2);
  res.writeHead(code, { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*" });
  res.end(text);
}

function summarize(job) {
  if (!job) return null;
  const { ...rest } = job;
  return rest;
}

async function handle(req, res) {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const action = url.pathname.replace(/^\/+|\/+$/g, "") || "health";
  const params = Object.fromEntries(url.searchParams.entries());

  if (action === "health") {
    return json(res, 200, {
      ok: true,
      pid: process.pid,
      port: PORT,
      bundle: { ready: Boolean(bundleUrl), bundleMs },
      studio: studio ? { url: studio.url, pid: studio.pid } : null,
      jobs: [...jobs.values()].slice(-5).map(summarize),
    });
  }
  if (action === "jobs") return json(res, 200, { jobs: [...jobs.values()].slice(-20).map(summarize) });
  if (action === "job") {
    const job = jobs.get(String(params.id));
    if (!job) return json(res, 404, { error: `no job ${params.id}` });
    if (params.wait === "1" && (job.status === "queued" || job.status === "running")) {
      const deadline = Date.now() + clampInt(params.timeoutMs, 1000, 3_600_000, 1_800_000);
      while ((job.status === "queued" || job.status === "running") && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 700));
      }
    }
    return json(res, 200, summarize(job));
  }
  if (action === "render") {
    if (!params.comp) return json(res, 400, { error: "comp is required" });
    const job = newJob("render", params);
    enqueue(job, (j) => runRender(j, params));
    if (params.wait === "1") {
      const deadline = Date.now() + clampInt(params.timeoutMs, 1000, 3_600_000, 1_800_000);
      while ((job.status === "queued" || job.status === "running") && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 700));
      }
    }
    return json(res, 200, summarize(job));
  }
  if (action === "still") {
    if (!params.comp) return json(res, 400, { error: "comp is required" });
    const job = newJob("still", params);
    enqueue(job, (j) => runStill(j, params));
    const deadline = Date.now() + clampInt(params.timeoutMs, 1000, 600_000, 180_000);
    while ((job.status === "queued" || job.status === "running") && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 400));
    }
    return json(res, 200, summarize(job));
  }
  if (action === "studio") return json(res, 200, startStudio(params.port));
  if (action === "studio/stop") return json(res, 200, stopStudio());

  return json(res, 404, { error: `unknown action ${action}`, actions: ["health", "jobs", "job", "render", "still", "studio", "studio/stop"] });
}

// POST 也接受（body 为 JSON，合并进 query）
const server = http.createServer((req, res) => {
  const remote = req.socket.remoteAddress || "";
  const loopback = remote === "127.0.0.1" || remote === "::1" || remote === "::ffff:127.0.0.1";
  if (!loopback) return json(res, 403, { error: "loopback only" });

  if (req.method === "POST") {
    let body = "";
    req.on("data", (c) => {
      body += c;
      if (body.length > 1e6) req.destroy();
    });
    req.on("end", () => {
      try {
        const data = body ? JSON.parse(body) : {};
        const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
        for (const [k, v] of Object.entries(data)) if (!u.searchParams.has(k)) u.searchParams.set(k, String(v));
        req.url = u.pathname + "?" + u.searchParams.toString();
      } catch (e) {
        return json(res, 400, { error: `bad json: ${e.message}` });
      }
      handle(req, res).catch((e) => json(res, 500, { error: String(e && e.stack) }));
    });
    return;
  }
  handle(req, res).catch((e) => json(res, 500, { error: String(e && e.stack) }));
});

(async () => {
  try {
    await ensureBrowser();
  } catch (e) {
    console.warn(`[renderd] ensureBrowser failed: ${e && e.message}`);
  }
  server.listen(PORT, "127.0.0.1", () => {
    console.log(`[renderd] listening on http://127.0.0.1:${PORT} (project ${ROOT})`);
  });
})();

process.on("SIGINT", () => {
  stopStudio();
  process.exit(0);
});
