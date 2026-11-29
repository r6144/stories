// 校对：把 data/scene01.ts 里的对白与 正文/线.md 的原文逐句比对。
// 用法：先 esbuild 打包 data/scene01.ts 到 out/cues.mjs，再 node scripts/check-script.mjs
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const here = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, "$1");
const root = path.resolve(here, "..");
const md = fs.readFileSync(path.resolve(root, "..", "正文", "线.md"), "utf8");

const start = md.indexOf("### 一｜");
const end = md.indexOf("### 二｜");
const scene = md.slice(start, end);

const SPEAKERS = ["LEVENT", "CLAUDE", "ARMSTRONG", "同行", "BUCKMASTER", "SARNAK", "BHARGAVA", "DARIO"];
const lineRe = new RegExp(`^\\*\\*(${SPEAKERS.join("|")})\\*\\*(?:（(.+?)）)?：(.*)$`, "gm");

const source = [];
for (const m of scene.matchAll(lineRe)) {
  source.push({ who: m[1], note: m[2] ?? "", text: m[3].trim() });
}

const data = await import(pathToFileURL(path.resolve(root, "out", "cues.mjs")).href);
const cues = data.CUES.filter((c) => c.who && c.text).map((c) => ({
  id: c.id,
  who: c.who,
  note: c.note ?? "",
  text: c.text.trim(),
}));

let bad = 0;
const n = Math.max(source.length, cues.length);
for (let i = 0; i < n; i += 1) {
  const a = source[i];
  const b = cues[i];
  if (!a || !b) {
    bad += 1;
    console.log(`行数不齐 #${i}: 原文=${a ? a.text : "（无）"} / 数据=${b ? b.text : "（无）"}`);
    continue;
  }
  if (a.who !== b.who || a.text !== b.text) {
    bad += 1;
    console.log(`#${i}\n  原文 [${a.who}] ${a.text}\n  数据 [${b.who}] ${b.text}`);
  }
}

// —— 舞台指示 ——
// 允许把剧本里的一整段指示拆成几个镜头（数据里的相邻几条拼起来要等于原文）。
const srcDirs = [...scene.matchAll(/^（(.+)）$/gm)].map((m) => m[1].trim());
const dataDirs = data.DIRECTIONS.map((d) => d.text.trim());
let j = 0;
for (let i = 0; i < srcDirs.length; i += 1) {
  const goal = srcDirs[i];
  let acc = "";
  while (j < dataDirs.length && acc.length < goal.length) {
    acc += dataDirs[j];
    j += 1;
  }
  if (acc !== goal) {
    bad += 1;
    console.log(`指示 #${i}\n  原文 ${goal}\n  数据 ${acc}`);
  }
}
if (j !== dataDirs.length) {
  bad += 1;
  console.log(`数据里多出 ${dataDirs.length - j} 条指示未对上原文。`);
}

console.log(
  `\n对白：原文 ${source.length} 句，数据 ${cues.length} 句；` +
    `舞台指示：原文 ${srcDirs.length} 条，数据 ${dataDirs.length} 条；不一致 ${bad} 处。`,
);
process.exit(bad === 0 ? 0 : 1);
