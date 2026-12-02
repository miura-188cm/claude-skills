#!/usr/bin/env node
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const di = argv.indexOf('--data');
const data = di >= 0 ? argv.splice(di, 2)[1] : process.env.STORY_MOCK_DATA;
const [file, outArg] = argv;
if (!file || !outArg) { console.error('使い方: node check.mjs <モック.html> <出力先フォルダ> [--data <データ置き場>]'); process.exit(2); }

const tryLoad = (from) => { try { return createRequire(path.join(from, 'package.json'))('playwright'); } catch { return null; } };
const candidates = [process.env.PLAYWRIGHT_FROM, data && path.join(data, 'playwright'), path.dirname(new URL(import.meta.url).pathname)].filter(Boolean);
const pw = candidates.map(tryLoad).find(Boolean);
if (!pw) {
  const dest = data ? path.join(data, 'playwright') : '<データ置き場>/playwright';
  console.error('Playwright が見つかりません。次を実行してから、もう一度実行してください:');
  console.error(`  npm install --prefix "${dest}" playwright && npx --prefix "${dest}" playwright install chromium`);
  process.exit(3);
}
const { chromium } = pw;
const out = path.resolve(outArg); mkdirSync(out, { recursive: true });
if (!existsSync(file)) { console.error('ファイルがありません: ' + file); process.exit(2); }

const launch = async () => { try { return await chromium.launch({ channel: 'chrome', headless: true }); } catch { return chromium.launch({ headless: true }); } };
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1728, height: 960 } });
let problems = 0;
const ng = (msg) => { problems += 1; console.log('  NG', msg); };
page.on('pageerror', (e) => ng('ページのエラー: ' + String(e).slice(0, 300)));
await page.goto('file://' + path.resolve(file));

const state = () => page.evaluate(() => {
  const h = document.querySelector('.hint'); const tip = document.getElementById('tip');
  const r = h && h.getBoundingClientRect();
  return {
    step: document.querySelector('#stepList li.on')?.innerText.replace(/\s+/g, ' ') || '',
    who: document.getElementById('pName').textContent,
    hash: location.hash,
    hint: h ? (h.id || h.className.replace(/\s*hint\s*/, '') || h.tagName) : null,
    at: r ? [r.left + r.width / 2, r.top + r.height / 2] : null,
    tip: tip.hidden ? null : tip.textContent,
    last: document.getElementById('next').disabled,
  };
});
const waitTip = async () => {
  for (let i = 0; i < 150; i += 1) { const s = await state(); if (s.tip || (s.last && i > 20)) return s; await page.waitForTimeout(200); }
  return state();
};

const ids = await page.evaluate(() => Object.keys(window.MOCK.cases).map(Number).sort((a, b) => a - b));
for (const id of ids) {
  await page.click(`[data-case="${id}"]`);
  const info = await page.evaluate((k) => ({ title: window.MOCK.cases[k].title, steps: window.MOCK.cases[k].steps.length, end: window.MOCK.cases[k].end }), id);
  console.log(`ケース ${id}「${info.title}」 ステップ ${info.steps} / 状態 ${info.end}`);
  const seen = new Set();
  for (let i = 0; i < 80; i += 1) {
    const s = await waitTip();
    const key = s.hash + '|' + s.hint;
    if (!seen.has(s.step)) { seen.add(s.step); await page.screenshot({ path: path.join(out, `${id}-${seen.size}.png`) }); }
    console.log(`  ${s.hash} ${s.step} | ${s.who} | ${s.tip ? `「${s.tip}」→ ${s.hint || '▶'}` : s.last ? '最後' : '吹き出しなし'}`);
    if (s.last && !s.hint) break;
    if (!s.tip) { ng(`${s.hash} で次に押す場所が示されません` + (s.hint ? ` (${s.hint} が隠れている)` : '')); break; }
    if (s.hint) await page.mouse.click(s.at[0], s.at[1]); else await page.click('#next');
    await page.waitForTimeout(350);
    const a = await state();
    if (a.hash + '|' + a.hint === key && s.hint) { await page.waitForTimeout(2500); const b = await state(); if (b.hash + '|' + b.hint === key) { ng(`${s.hash} で ${s.hint} を押しても進みません`); break; } }
  }
  if (seen.size !== info.steps) ng(`通ったステップ ${seen.size} 件 / 定義 ${info.steps} 件`);
}
console.log(problems ? `問題 ${problems} 件` : '問題なし', '| スクリーンショット:', out);
await browser.close();
process.exit(problems ? 1 : 0);
