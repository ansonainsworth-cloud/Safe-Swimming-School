import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const path = '/how-to-choose-a-swim-school-northern-palm-beach-county/';
const title = 'How to Choose a Swim School in Northern Palm Beach County | Safe Swimming School';
const description = 'Private 30 minute lessons at your home or community pool in northern Palm Beach County. Same instructor every lesson. Text 561-236-8260.';
const h1 = 'How to choose a swim school in northern Palm Beach County';
const waiver = 'Annual registration is $35 for one swimmer, $50 for two siblings, or $60 for three or more, and it is waived on lock-in packages of 8, 12 or 20 lessons bought by December 15, 2026.';
const faqs: Array<[string, string]> = [
  ['How do I choose a swim school in northern Palm Beach County?', 'Compare private vs group lessons, where the lessons happen, whether you keep the same instructor, whether the school is insured, how progress is tracked, what a package includes, and whether you can watch or try a lesson first. Safe Swimming School teaches private, one-on-one 30-minute lessons at your home or community pool, with the same instructor every lesson. We are fully insured. Text 561-236-8260 to plan a first lesson.'],
  ['Do I need my own pool?', 'No. You need access to a pool your family can use: a home pool or a community pool, including an HOA pool. Tell us your pool type and preferred days when you text, and we will confirm availability. Your instructor comes to you. We do not operate an indoor facility.'],
  ['Do you offer group swim lessons?', 'No. We do not offer group swim lessons. Lessons are private and one-on-one. Siblings can share a semi-private lesson at the same per-lesson price. Water aerobics is a separate group class, $45 for 30 minutes.'],
  ['What about cold winter water?', 'If the weather is too cold to swim, we reschedule to the next available time that works for you, or move the lesson to the end of your package. Weather cancellations do not count as a lesson taught.'],
  ['How much do lessons cost?', `A single lesson is $75 and can be credited toward a package. Packages are 8 lessons for $520, 12 for $720, or 20 for $1,100. ${waiver} Those lessons never expire.`],
];
const links = [
  '/locations/',
  '/locations/jupiter/',
  '/locations/palm-beach-gardens/',
  '/locations/north-palm-beach/',
  '/locations/tequesta/',
  '/locations/juno-beach/',
  '/locations/jupiter-farms/',
  '/locations/westlake/',
  '/locations/riviera-beach/',
  '/locations/palm-beach/',
  '/locations/west-palm-beach/',
  '/locations/wellington/',
  '/locations/royal-palm-beach/',
  '/infant-swim-lessons-palm-beach-county/',
  '/survival-swim-lessons-palm-beach-county/',
  '/service/',
  '/pricing/',
  '/adult-swim-lessons-palm-beach-county/',
  '/water-aerobics/',
];

function strip(value: string) {
  return value.replace(/<[^>]+>/g, '').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ').trim();
}

describe('how to choose a swim school page', () => {
  it('sets the title, meta, FAQ schema, sitemap entry, and working internal links', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(join(root, 'dist/how-to-choose-a-swim-school-northern-palm-beach-county/index.html'), 'utf8');
    expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(title);
    expect(html).toContain(`<meta name="description" content="${description}"`);
    expect(html).toContain(`rel="canonical" href="https://safeswimmingschool.com${path}"`);
    expect(html).toContain('name="robots" content="index, follow, max-image-preview:large"');
    expect(strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '')).toBe(h1);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const nodes = blocks.flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block]));
    expect(nodes.filter((node) => node['@type'] === 'FAQPage')).toHaveLength(1);
    expect(JSON.stringify(nodes)).not.toMatch(/Review|AggregateRating/);
    const faq = nodes.find((node) => node['@type'] === 'FAQPage');
    const visible = [...html.matchAll(/<p[^>]*>\s*<strong[^>]*>([\s\S]*?)<\/strong><\/p>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((match) => [strip(match[1]), strip(match[2])]);
    expect(visible).toEqual(faqs);
    expect(faq.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [item.name, item.acceptedAnswer.text])).toEqual(faqs);
    expect(html).toContain(waiver);
    expect(html).not.toContain('December 31, 2026');
    expect(html).not.toContain('since 2009');
    expect(html).not.toContain('PLACEHOLDER');
    expect(html).not.toMatch(/—|–/);
    expect(html).toContain('fully insured');
    expect(html).toContain('happy to sign an NDA');
    expect(html).toContain('comfort level, goals, and progress');
    for (const href of links) {
      expect(html).toContain(`href="${href}"`);
      expect(existsSync(join(root, 'dist', href.slice(1), 'index.html'))).toBe(true);
    }
    const sitemap = readFileSync(join(root, 'dist/sitemap.xml'), 'utf8');
    expect(sitemap).toContain(`https://safeswimmingschool.com${path}`);
    expect(sitemap).not.toContain('teach-your-kid-to-swim');
  });
});
