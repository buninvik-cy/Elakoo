import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const config = JSON.parse(readFileSync(new URL('./config/elakoo.config.json', import.meta.url), 'utf8'));
const site = config.siteUrl || 'https://elakoo.com';

// lastmod for the sitemap: newest video of each section, the video's own date, else the last sync.
let catalog = { items: [] };
try { catalog = JSON.parse(readFileSync(process.env.ELAKOO_CATALOG_PATH || path.resolve('data/catalog.json'), 'utf8')); } catch {}
const lastmod = new Map();
const bump = (p, d) => { if (d && (!lastmod.has(p) || lastmod.get(p) < d)) lastmod.set(p, d); };
for (const i of catalog.items || []) {
  bump(`/video/${encodeURIComponent(i.youtubeId)}/`, i.publishedAt);
  for (const m of i.memberships || []) {
    bump(m.level === 'all' ? `/${m.section}/` : `/${m.level}/${m.section}/`, i.publishedAt);
    bump('/', i.publishedAt); bump('/videos/', i.publishedAt);
  }
}

export default defineConfig({
  site,
  trailingSlash: 'always',
  output: 'static',
  integrations: [sitemap({
    filter: (page) => !page.includes('/404'),
    serialize(item) {
      const p = new URL(item.url).pathname;
      const d = lastmod.get(p) || catalog.lastSyncedAt;
      if (d) item.lastmod = new Date(d).toISOString();
      if (p === '/') item.priority = 1.0;
      else if (p.startsWith('/video/')) item.priority = 0.5;
      else item.priority = 0.8;
      return item;
    },
  })],
});
