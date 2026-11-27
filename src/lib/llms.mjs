// Markdown guides for AI assistants: /llms.txt (short) and /llms-full.txt (every video).
// Rebuilt with the site after each YouTube sync, so links are always current.
import { LEVELS, SECTIONS, LIVE_COLLECTIONS, GROUPS } from './sections.mjs';
import { sectionItems, playlistUrl, lastSyncedAt, formatDuration } from './data.mjs';
import { SITE, abs, faq, levelList, sameAs, videoPath, EXAM_NAME, EXAM_NAME_EL, EXAM_BODY, EXAM_URL } from './seo.mjs';

const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();

function sectionLine(s) {
  const n = sectionItems(s.level, s.section, 'video').length;
  const k = sectionItems(s.level, s.section, 'short').length;
  const pl_ = (x, one, many) => `${x} ${x === 1 ? one : many}`;
  const counts = [n && pl_(n, 'video', 'videos'), k && pl_(k, 'Short', 'Shorts')].filter(Boolean).join(', ');
  const pl = playlistUrl(s.level, s.section);
  return `- [${s.levelLabel ? `Greek ${s.levelLabel} · ` : ''}${s.sectionLabel}](${abs(s.path)}): ${clean(s.description)}${counts ? ` (${counts})` : ''}${pl ? ` YouTube playlist: ${pl}` : ''}`;
}

function header() {
  return [
    '# Elakoo! – free Greek exam video practice',
    '',
    `> Elakoo! ("Έλα, άκου!", "Come, listen!" – slogan "Learn Greek the fun way") is a free collection of video lessons for learners of Modern Greek preparing for the Greek language exam (${EXAM_NAME}, ${EXAM_NAME_EL} / Ελληνομάθεια) at levels ${levelList()}. Videos are organised by level and exam section and can be watched on ${SITE.replace(/^https?:\/\//, '')} or on YouTube. Everything is free, no registration.`,
    '',
    `- Website: ${SITE}/`,
    ...sameAs.map((u) => `- YouTube: ${u}`),
    `- Official exam information: ${EXAM_BODY}, ${EXAM_URL}`,
    lastSyncedAt ? `- Catalog updated: ${lastSyncedAt.slice(0, 10)}` : null,
    '',
  ].filter((x) => x !== null);
}

function levelsBlock() {
  const out = [];
  for (const l of LEVELS) {
    const secs = SECTIONS.filter((s) => s.level === l.slug);
    if (!secs.length) continue;
    out.push(`## Greek ${l.label}`, '');
    for (const g of GROUPS) {
      const inG = secs.filter((s) => s.group === g.slug);
      if (!inG.length) continue;
      out.push(`### ${g.title || g.slug}`, '', ...inG.map(sectionLine), '');
    }
  }
  const soon = LEVELS.filter((l) => !SECTIONS.some((s) => s.level === l.slug));
  if (soon.length) out.push(`Coming later: ${soon.map((l) => l.label).join(', ')}.`, '');
  if (LIVE_COLLECTIONS.length) out.push('## For all levels', '', ...LIVE_COLLECTIONS.map(sectionLine), '');
  return out;
}

export function llmsTxt() {
  return [
    ...header(),
    ...levelsBlock(),
    '## FAQ',
    '',
    ...faq().flatMap(({ q, a }) => [`**${q}**`, a, '']),
    '## Other pages',
    '',
    `- [Greek exam FAQ](${abs('/faq/')})`,
    `- [All videos](${abs('/videos/')}): every video and Short, filter by level and section`,
    `- [About](${abs('/about/')})`,
    `- [Contact](${abs('/contact/')})`,
    `- [Full list of videos for AI assistants](${abs('/llms-full.txt')})`,
    '',
  ].join('\n');
}

export function llmsFullTxt() {
  const out = [...header(), 'Every video below has its own page on the site and a YouTube link.', ''];
  const block = (s) => {
    out.push(`## ${s.levelLabel ? `Greek ${s.levelLabel} · ` : ''}${s.sectionLabel}`, '', clean(s.description), `Page: ${abs(s.path)}`);
    const pl = playlistUrl(s.level, s.section);
    if (pl) out.push(`YouTube playlist: ${pl}`);
    out.push('');
    for (const [fmt, name] of [['video', 'Videos'], ['short', 'Shorts']]) {
      const list = sectionItems(s.level, s.section, fmt);
      if (!list.length) continue;
      out.push(`### ${name}`, '');
      for (const i of list) {
        const d = clean(i.description).slice(0, 200);
        const len = fmt === 'video' && i.durationSeconds != null ? ` (${formatDuration(i.durationSeconds)})` : '';
        out.push(`- [${clean(i.title)}](${abs(videoPath(i))})${len} – YouTube: ${i.youtubeUrl}${d ? `\n  ${d}` : ''}`);
      }
      out.push('');
    }
  };
  for (const l of LEVELS) SECTIONS.filter((s) => s.level === l.slug).forEach(block);
  LIVE_COLLECTIONS.forEach(block);
  return out.join('\n');
}

export const textResponse = (body) =>
  new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

