import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.cwd();
const covers = [
  { file: 'golang-context.png', title: 'Golang/Context', date: '2025-09-15', index: '01' },
  { file: 'recommand-resource.png', title: 'Recommand Resource', date: '2025-05-13', index: '02' },
  { file: 'goroutine.png', title: 'Goroutine Scheduling', date: '2026-12-17', index: '03' },
  { file: 'go-gc.png', title: 'Garbage Collection', date: '2026-12-18', index: '04' },
];
const html = (c) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Zira Serif";src:url("file://${base}/static/fonts/zira/ZiraSerif-Regular.woff2") format("woff2");font-weight:400;font-style:normal}
@font-face{font-family:"Zira Mono";src:url("file://${base}/static/fonts/zira/ZiraMono-Regular.woff2") format("woff2");font-weight:400;font-style:normal}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#f5f5f5;color:#171717;font-family:"Zira Mono",monospace;padding:56px 72px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}
body::before,body::after{content:"";position:absolute;top:0;bottom:0;width:1px;background:#d4d4d4}
body::before{left:48px}body::after{right:48px}
.top{display:flex;justify-content:space-between;align-items:baseline;position:relative;z-index:1}
.brand{font-family:"Zira Serif",serif;font-size:38px;letter-spacing:-.04em}
.brand span{color:#a3a3a3}
.kicker{font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#737373}
.content{position:relative;z-index:1}
h1{font-family:"Zira Serif",serif;font-weight:400;font-size:84px;line-height:1.04;letter-spacing:-.045em;max-width:780px;text-wrap:balance;margin-top:14px}
.rule{height:1px;background:#d4d4d4;margin-bottom:20px;position:relative;z-index:1}
.bottom{display:flex;justify-content:space-between;align-items:baseline;font-size:15px;color:#525252;position:relative;z-index:1}
.grid{position:absolute;right:66px;bottom:84px;width:190px;height:190px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;opacity:.55;z-index:0}
.grid span{background:#d4d4d4;border-radius:2px}
.grid span:nth-child(6),.grid span:nth-child(11){background:#1d4ed8;opacity:.9}
</style></head><body>
<div class="top"><div class="brand">dangpang<span>/</span></div><div class="kicker">Blog · Notes</div></div>
<div class="content"><div class="kicker">${c.index} / Notes</div><h1>${c.title}</h1></div>
<div><div class="rule"></div><div class="bottom"><span>${c.date}</span><span>dangpangch.github.io</span></div></div>
<div class="grid">${Array.from({length:16},()=>'<span></span>').join('')}</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const c of covers) {
  await page.setContent(html(c), { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${base}/static/images/covers/${c.file}` });
  console.log('wrote', c.file);
}
await browser.close();
