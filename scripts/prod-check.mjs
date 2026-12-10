// 生产包检查：固定图形码的兜底分支与测试钩子都不得漏进构建产物。
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ARG = process.argv.indexOf("--out");
const OUT = resolve(ROOT, ARG > 0 ? process.argv[ARG + 1] : "docs/checks/prod-build.txt");
const ASSETS = resolve(ROOT, "dist/assets");

const files = readdirSync(ASSETS).filter((name) => name.endsWith(".js"));
const hits = { VITE_CAPTCHA_FIXED: 0, "data-code": 0, FIXED_CAPTCHA_MIN_LENGTH: 0, TEST: 0 };
for (const name of files) {
  const text = readFileSync(resolve(ASSETS, name), "utf8");
  for (const key of Object.keys(hits)) if (text.includes(key)) hits[key] += 1;
}
const failed = hits.VITE_CAPTCHA_FIXED + hits["data-code"] + hits.FIXED_CAPTCHA_MIN_LENGTH;
const lines = [
  "# dist/assets/*.js 扫描（构建产物，不含 node_modules）",
  "$ npm run build && npm run check:prod",
  `收扫文件: ${files.length} 个 js（dist/assets）`,
  `VITE_CAPTCHA_FIXED 命中: ${hits.VITE_CAPTCHA_FIXED}`,
  `data-code 命中: ${hits["data-code"]}`,
  `FIXED_CAPTCHA_MIN_LENGTH 命中: ${hits.FIXED_CAPTCHA_MIN_LENGTH}`,
  `字面量 TEST 命中（仅说明可能性，不计入判定）: ${hits.TEST}`,
  `结论: ${failed === 0 ? "生产包不含固定图形码分支与 data-code 钩子" : "存在泄漏，构建不可发布"}`,
  `PROD_BUILD_EXIT=${failed === 0 ? 0 : 1}`,
];
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, lines.join("\n") + "\n", "utf8");
process.stdout.write(lines.join("\n") + "\n");
