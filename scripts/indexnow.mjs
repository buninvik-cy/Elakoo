#!/usr/bin/env node
// Tells Bing (and other IndexNow engines: Yandex, Seznam, Naver…) which pages are new or changed.
// Runs after each publish. Compares the published sitemap (url + lastmod) with the last run,
// sends only the difference. Failures are logged and never break the update.
//   node scripts/indexnow.mjs <web-root> <state-file>
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const [web = 'dist', stateFile = 'indexnow-state.json'] = process.argv.slice(2);
const config = JSON.parse(readFileSync(new URL('../config/elakoo.config.json', import.meta.url), 'utf8'));
const key = config.indexNowKey;
const site = new URL(config.siteUrl);
const log = (m) => console.log(`[indexnow] ${m}`);

if (!key || process.env.ELAKOO_INDEXNOW === '0') { log('off'); process.exit(0); }

const pages = {};
for (const f of readdirSync(web).filter((f) => /^sitemap-\d+\.xml$/.test(f))) {
  const xml = readFileSync(path.join(web, f), 'utf8');
  for (const m of xml.matchAll(/<url>(.*?)<\/url>/gs)) {
    const loc = m[1].match(/<loc>(.*?)<\/loc>/)?.[1];
    if (loc) pages[loc] = m[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1] || '';
  }
}
for (const extra of ['llms.txt', 'llms-full.txt']) pages[new URL(extra, site).href] ??= '';

const before = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : {};
const changed = Object.keys(pages).filter((u) => !(u in before) || before[u] !== pages[u]);
// llms files change whenever anything changes
if (changed.length && !changed.some((u) => u.endsWith('.txt'))) changed.push(new URL('llms.txt', site).href, new URL('llms-full.txt', site).href);
if (!changed.length) { log('nothing new'); process.exit(0); }

const urlList = changed.slice(0, 10000);
try {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: site.host, key, keyLocation: new URL(`${key}.txt`, site).href, urlList }),
    signal: AbortSignal.timeout(30000),
  });
  if (res.ok) {
    writeFileSync(stateFile, JSON.stringify(pages));
    log(`sent ${urlList.length} URL(s), HTTP ${res.status}`);
  } else {
    log(`HTTP ${res.status} ${(await res.text()).slice(0, 200)} — will retry next run`);
  }
} catch (e) {
  log(`failed: ${e.message} — will retry next run`);
}
