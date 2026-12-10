// 确定性自检：备份当前 ac-states.log → 再跑一次 capture → 归一化易变字段后逐行比对。
// 运行：npm run determinism；打印 DETERMINISM_LINES / DETERMINISM_DIFFS，全等时追加 DETERMINISM_OK 并以 0 退出。
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const LOG = resolve(ROOT, "publish/docs/checks/ac-states.log");
const BACKUP = resolve(ROOT, "publish/docs/checks/ac-states.prev.log");

if (!existsSync(LOG)) {
  console.error("missing " + LOG + " ，先跑 npm run shots");
  process.exit(1);
}
copyFileSync(LOG, BACKUP);
const before = readFileSync(LOG, "utf8");

const run = spawnSync(process.execPath, [resolve(ROOT, "scripts/capture.mjs"), "--out", "publish"], { cwd: ROOT, encoding: "utf8" });
if (run.status !== 0) {
  console.error("capture 重跑失败，exit=" + run.status);
  process.exit(1);
}
const after = readFileSync(LOG, "utf8");

/** 去掉行首 ISO 时间戳，并把 captcha 与申请编号这两种 mock 随机值归一化。 */
function normalize(text) {
  return text
    .split("\n")
    .map((line) => line.replace(/^\[[0-9T:.\-Z]+\] /, ""))
    .filter((line) => line.length > 0)
    .map((line) => line.replace(/captcha=[A-Z0-9]{4}/g, "captcha=<X>").replace(/no="JN-\d{4}-\d{6}"/g, "no=<N>"));
}

const a = normalize(before);
const b = normalize(after);
const diffs = [];
for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
  if (a[i] !== b[i]) diffs.push("line " + (i + 1) + "\n  before: " + a[i] + "\n  after : " + b[i]);
}
console.log("DETERMINISM_LINES=" + a.length + " DETERMINISM_DIFFS=" + diffs.length);
if (diffs.length > 0) {
  for (const d of diffs) console.log(d);
  process.exitCode = 1;
} else {
  console.log("DETERMINISM_OK");
}
