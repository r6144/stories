#!/usr/bin/env node
/**
 * renderd 的客户端。在沙箱内也能用（只是本机 HTTP）。
 *
 *   node tools/req.cjs health
 *   node tools/req.cjs render comp=Scene01 scale=0.4 frames=0-300 --wait
 *   node tools/req.cjs still comp=Scene01 frame=4650
 *   node tools/req.cjs job id=j3 --wait
 *   node tools/req.cjs studio port=3001
 *
 * 也接受一个 JSON 参数：node tools/req.cjs render '{"comp":"Scene01","scale":0.4}'
 */
"use strict";

const PORT = process.env.RENDERD_PORT || 8787;
const BASE = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseArgs(argv) {
  const out = { action: "health", params: {}, wait: false };
  const rest = [];
  for (const a of argv) {
    if (a === "--wait" || a === "wait=1") out.wait = true;
    else if (a.startsWith("--")) continue;
    else rest.push(a);
  }
  if (rest[0]) out.action = rest.shift();
  if (rest[0] && rest[0].startsWith("{")) {
    Object.assign(out.params, JSON.parse(rest.shift()));
  }
  for (const item of rest) {
    const i = item.indexOf("=");
    if (i > 0) out.params[item.slice(0, i)] = item.slice(i + 1);
    else out.params[item] = "1";
  }
  return out;
}

async function call(action, params) {
  const qs = new URLSearchParams(params).toString();
  const url = `${BASE}/${action}${qs ? `?${qs}` : ""}`;
  const res = await fetch(url);
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json };
}

(async () => {
  const { action, params, wait } = parseArgs(process.argv.slice(2));
  try {
    const first = await call(action, params);
    if (first.status >= 400) {
      console.error(JSON.stringify(first.json, null, 2));
      process.exit(1);
    }
    let job = first.json;
    if (wait && job && job.id && (job.status === "queued" || job.status === "running")) {
      const started = Date.now();
      let lastPrint = 0;
      for (;;) {
        await sleep(2000);
        const r = await call("job", { id: job.id });
        job = r.json;
        const secs = Math.round((Date.now() - started) / 1000);
        if (Date.now() - lastPrint > 5000) {
          lastPrint = Date.now();
          const p = job.progress ?? 0;
          process.stderr.write(
            `[${job.id}] ${job.status} ${p}% (${job.renderedFrames ?? 0} frames, ${secs}s)\n`,
          );
        }
        if (job.status === "done" || job.status === "error") break;
      }
    }
    console.log(JSON.stringify(job, null, 2));
    if (job && job.status === "error") process.exit(1);
  } catch (err) {
    console.error(`无法连接 renderd（${BASE}）：${err && err.message}`);
    console.error("先在沙箱外的终端里跑： npm run daemon");
    process.exit(2);
  }
})();
