import { chromium } from 'playwright';
import fs from 'node:fs';
const pages = process.argv.slice(2);
const browser = await chromium.launch();
for (const p of pages) {
  for (const [kind, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    await page.goto('http://localhost:1317' + p, { waitUntil: 'networkidle' });
    if (process.env.CJK_FONTS) {
      await page.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700&family=Noto+Serif+SC:wght@400;600&display=swap' });
      await page.addStyleTag({ content: 'body,[data-markdown-prose]{font-family:"Zira Sans","Sarasa Gothic SC","Noto Sans SC",sans-serif!important}[data-markdown-prose] h1,[data-markdown-prose] h2,[data-markdown-prose] h3,h1,h2,h3,.font-heading{font-family:"Zira Serif","Sarasa Gothic SC","Noto Serif SC",serif!important}.font-mono{font-family:"Zira Mono","Sarasa Gothic SC","Noto Sans SC",monospace!important}' });
      await page.evaluate(() => document.fonts.ready);
    }
    await page.waitForTimeout(350);
    const name = p.replace(/\//g, '_').replace(/^_/, '') || 'home';
    fs.mkdirSync('docs/design-references/ours', { recursive: true });
    await page.screenshot({ path: `docs/design-references/ours/${name}-${kind}.png`, fullPage: true });
    await ctx.close();
  }
}
await browser.close();
