// Structured data (schema.org JSON-LD), FAQ text and helpers shared by pages and llms.txt.
// Everything here is generated at build time from the config and the synced catalog.
import { config, LEVELS, SECTIONS, LIVE_COLLECTIONS, COLLECTIONS } from './sections.mjs';

/** Levels that already have videos (A1 comes later). */
export const LIVE_LEVELS = LEVELS.filter((l) => SECTIONS.some((s) => s.level === l.slug));
export const SOON_LEVELS = LEVELS.filter((l) => !LIVE_LEVELS.includes(l));

export const SITE = (config.siteUrl || 'https://elakoo.com').replace(/\/$/, '');
export const abs = (p) => new URL(p, SITE + '/').href;

export const EXAM_NAME = 'Certificate of Attainment in Greek';
export const EXAM_NAME_EL = 'Πιστοποίηση Ελληνομάθειας';
export const EXAM_BODY = 'Centre for the Greek Language (ΚΕΓ)';
export const EXAM_URL = 'https://www.greek-language.gr/certification/';

export const levelList = (levels = LIVE_LEVELS.length ? LIVE_LEVELS : LEVELS) =>
  levels.map((l) => l.label).join(', ').replace(/, ([^,]*)$/, ' and $1');

const isUrl = (u) => typeof u === 'string' && /^https?:\/\//.test(u);
export const sameAs = [config.channelUrl, ...COLLECTIONS.map((c) => c.channelUrl)].filter(isUrl)
  .filter((u, i, a) => a.indexOf(u) === i);

export const ORG_ID = `${SITE}/#organization`;
export const SITE_ID = `${SITE}/#website`;

export function orgLd() {
  return {
    '@type': 'EducationalOrganization',
    '@id': ORG_ID,
    name: 'Elakoo!',
    alternateName: ['Elakoo', 'Έλα, άκου!', 'Elakoo Greek'],
    url: SITE + '/',
    logo: abs('/brand/icon-512.png'),
    image: abs('/og-image.png'),
    slogan: 'Learn Greek the fun way',
    description: `Free video practice for the Greek language exam (${EXAM_NAME}, ${EXAM_NAME_EL}) at levels ${levelList()}.`,
    sameAs,
    knowsAbout: ['Modern Greek', 'Greek as a foreign language', EXAM_NAME, EXAM_NAME_EL, 'Ελληνομάθεια'],
  };
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: SITE + '/',
    name: 'Elakoo!',
    alternateName: 'Elakoo – Greek exam practice',
    inLanguage: 'en',
    publisher: { '@id': ORG_ID },
  };
}

/** seconds -> ISO 8601 duration (PT4M13S) */
export function isoDuration(sec) {
  if (sec == null || !Number.isFinite(sec)) return undefined;
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.round(sec % 60);
  return `PT${h ? h + 'H' : ''}${m ? m + 'M' : ''}${s || (!h && !m) ? s + 'S' : ''}`;
}

export const videoPath = (item) => `/video/${encodeURIComponent(item.youtubeId)}/`;

/** One VideoObject. `levels` = level labels (A2, B1) for educationalLevel. */
export function videoLd(item, { levels = [], about } = {}) {
  const v = {
    '@type': 'VideoObject',
    '@id': abs(videoPath(item)) + '#video',
    name: item.title,
    description: (item.description || item.title).slice(0, 500),
    thumbnailUrl: item.thumbnail ? [item.thumbnail] : undefined,
    uploadDate: item.publishedAt || undefined,
    duration: isoDuration(item.durationSeconds),
    embedUrl: `https://www.youtube.com/embed/${item.youtubeId}`,
    url: abs(videoPath(item)),
    sameAs: item.youtubeUrl,
    inLanguage: ['el', 'en'],
    isFamilyFriendly: true,
    learningResourceType: item.format === 'short' ? 'Short video' : 'Video lesson',
    educationalLevel: levels.length ? levels : undefined,
    about: about || undefined,
    publisher: { '@id': ORG_ID },
  };
  return JSON.parse(JSON.stringify(v)); // drop undefined
}

export function breadcrumbLd(trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
  };
}

export const examAbout = { '@type': 'Thing', name: `${EXAM_NAME} (${EXAM_NAME_EL})`, sameAs: EXAM_URL };

/**
 * FAQ shown on /faq/, in FAQPage JSON-LD and in llms.txt.
 * Exam facts come from the Centre for the Greek Language (greek-language.gr/certification).
 * Keep them general (no exact dates) so they stay true from year to year.
 */
export function faq() {
  const lv = levelList();
  const live = LIVE_COLLECTIONS.map((c) => c.sectionLabel);
  return [
    {
      q: 'What is Elakoo?',
      a: `Elakoo! ("Έλα, άκου!" – "Come, listen!") is a free collection of video lessons for learners of Modern Greek who are preparing for the Greek language exam (${EXAM_NAME}, ${EXAM_NAME_EL}) at levels ${lv}. All videos are on our YouTube channel and can be watched on this site.`,
    },
    {
      q: 'Which Greek exam do the videos prepare for?',
      a: `The state ${EXAM_NAME} (${EXAM_NAME_EL}, "Ελληνομάθεια"), organised by the ${EXAM_BODY} in Greece and abroad. Our materials cover levels ${lv}${SOON_LEVELS.length ? `; ${SOON_LEVELS.map((l) => l.label).join(' and ')} is coming later` : ''}.`,
    },
    {
      q: 'What is in each level?',
      a: `Every level has the exam sections Speaking Part 1, Speaking Part 2, Speaking Part 3 and Writing, plus extra practice: Listening, Stories and Words by topic${live.length ? `. There are also ${live.join(', ')} for all levels` : ''}. Each section has full videos and short vertical Shorts for quick review.`,
    },
    {
      q: 'Are the videos free?',
      a: 'Yes. All videos are free. You can watch them on this site or open them on YouTube. No registration is needed.',
    },
    {
      q: 'What skills does the exam test at A2 and B1?',
      a: 'At levels A1, A2 and B1 the exam tests four skills: listening, reading, writing and speaking. Each skill counts for 25% of the final mark. The speaking test is taken in pairs.',
    },
    {
      q: 'When is the Greek language exam held?',
      a: `The main exam session for all levels is held every year in May, with registration usually in February and March. There is also an October session, held only at exam centres in Greece, for A2 for professional purposes and B1. Check exact dates on the official website: ${EXAM_URL}`,
    },
    {
      q: 'How do I register for the exam?',
      a: `Applications are submitted online on the ${EXAM_BODY} website (${EXAM_URL}) and the exam is taken at an official exam centre. Contact your nearest exam centre for local details.`,
    },
    {
      q: 'How should I practise with Elakoo?',
      a: 'Choose your level, then go through the speaking parts and writing section by section. Use Listening, Stories and Words by topic for vocabulary and listening practice, and Shorts for a quick daily review.',
    },
  ];
}

export function faqLd(items = faq()) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}
