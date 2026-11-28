// Take screenshots of the Argo CD UI, the deployed app, and a terminal summary.
// Usage: node screenshot.mjs <outDir>   (env: ARGOCD_TOKEN)
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const out = process.argv[2] ?? "out";
const token = process.env.ARGOCD_TOKEN;
const ARGO = "https://localhost:8080";

const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1600, height: 900 },
  deviceScaleFactor: 1,
  locale: "zh-TW",
});
await ctx.addCookies([
  { name: "argocd.token", value: token, domain: "localhost", path: "/", secure: true },
]);
const page = await ctx.newPage();

// 1) Application list
await page.goto(`${ARGO}/applications`, { waitUntil: "networkidle" });
await page.getByText("hello-gitops").first().waitFor({ timeout: 60_000 });
await page.waitForTimeout(2_000);
await page.screenshot({ path: `${out}/01-argocd-app-list.png` });

// 2) Application resource tree (Synced / Healthy)
await page.goto(`${ARGO}/applications/argocd/hello-gitops?view=tree&resource=`, {
  waitUntil: "networkidle",
});
await page.getByText("Synced").first().waitFor({ timeout: 60_000 });
await page.getByText("Healthy").first().waitFor({ timeout: 60_000 });
await page.waitForTimeout(3_000);
await page.screenshot({ path: `${out}/02-argocd-app-tree.png` });

// 3) The deployed web page
await page.goto("http://localhost:8081/", { waitUntil: "networkidle" });
await page.screenshot({ path: `${out}/03-hello-gitops-page.png` });

// 4) Terminal-style summary rendered from report.txt
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const report = readFileSync(`${out}/report.txt`, "utf8");
const body = esc(report)
  .split("\n")
  .map((l) => (l.startsWith("$ ") ? `<span class="cmd">${l}</span>` : l))
  .map((l) => l.replace(/\b(Synced|Healthy|Running)\b/g, '<span class="ok">$1</span>'))
  .join("\n");
writeFileSync(
  `${out}/terminal.html`,
  `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:#0c0c0c;padding:20px;font:15px/1.45 "DejaVu Sans Mono","Noto Sans Mono CJK TC",monospace;color:#d4d4d4}
  .bar{background:#2d2d2d;color:#aaa;padding:8px 14px;border-radius:8px 8px 0 0;font-family:sans-serif;font-size:13px}
  pre{margin:0;background:#1e1e1e;padding:18px;border-radius:0 0 8px 8px;white-space:pre-wrap}
  .cmd{color:#4fc1ff}.ok{color:#4ec9b0;font-weight:bold}
  </style><div class="bar">runner@github-actions: ~ (kind cluster: gitops-demo)</div><pre>${body}</pre>`,
);
const term = await ctx.newPage();
await term.setViewportSize({ width: 1400, height: 800 });
await term.goto(`file://${process.cwd()}/${out}/terminal.html`);
await term.screenshot({ path: `${out}/04-terminal-summary.png`, fullPage: true });

await browser.close();
console.log("screenshots done");
