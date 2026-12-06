import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const title = 'Swim Lessons in West Palm Beach FL | Safe Swimming School';
const meta = 'Private lessons at your home, condo, or community pool in West Palm Beach. Same instructor every lesson, 8 AM to 7 PM. Call 561-236-8260.';
const h1 = 'Private Swim Lessons at Your Pool in West Palm Beach, FL';
const faqs: Array<[string, string]> = [
  ['Do you come to my pool in West Palm Beach?', 'Yes. We teach at home pools, condo pools, and community pools in West Palm Beach and across Palm Beach County. If you want to use a condo or community pool, check the building or HOA rules first.'],
  ['Who teaches the lessons?', 'Our certified instructors, led by founder Cortney Berry (20 years) and cofounder Anson Ainsworth (18 years). You have the same instructor every lesson.'],
  ['What are your hours?', 'Lessons run from 8 AM to 7 PM, every day of the week, including after school and evenings.'],
  ['How much do lessons cost?', '8 lessons $520, 12 lessons $720, or 20 lessons $1,100, plus annual registration ($35, $50 or $60). Buy a package by December 15, 2026 and you keep these prices. Registration is waived on packages bought by December 15, 2026.'],
  ['What ages do you teach?', 'From 3 months (with a parent in the water) to adults, including nervous swimmers.'],
];
const banned = [
  'water-safe in 5 days',
  'state-certified',
  'life-saving',
  'lifesaving',
  'most trusted',
  'critical survival skill',
  'self-rescue',
  'lifeguard',
  'drowning',
  '$475',
];
const neighborhoods = ['El Cid', 'Flamingo Park', 'Mango Promenade', 'Old Northwood', 'Prospect Park', 'Grandview Heights', 'the South End', 'Ibis'];

function strip(value: string) {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

describe('West Palm Beach local page', () => {
  it('shows distinct local copy and FAQs that match the schema', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(join(root, 'dist/locations/west-palm-beach/index.html'), 'utf8');
    expect(strip(html.match(/<title>([^<]*)<\/title>/)?.[1] || '')).toBe(title);
    expect(html).toContain(`<meta property="og:title" content="${title}"`);
    expect(html).toContain(`<meta name="twitter:title" content="${title}"`);
    expect(html).toContain(`content="${meta}"`);
    expect(meta).toHaveLength(137);
    expect(html).not.toMatch(/8 AM–7 PM/);
    expect(strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '')).toBe(h1);
    const article = html.slice(html.indexOf('<article'), html.indexOf('<aside'));
    expect(article).toContain('Buy a package by December 15, 2026 and you keep these prices.');
    expect(article).toContain('Packages bought by December 15, 2026 have annual registration waived, and those lessons never expire.');
    expect(article).not.toContain('December 31, 2026');
    expect(article).toContain('founder Cortney Berry (20 years) and cofounder Anson Ainsworth (18 years)');
    for (const href of [
      '/infant-swim-lessons-palm-beach-county/',
      '/survival-swim-lessons-palm-beach-county/',
      '/adult-swim-lessons-palm-beach-county/',
      '/adaptive-swim-lessons/',
      '/locations/',
      '/locations/riviera-beach/',
      '/locations/palm-beach/',
      '/locations/north-palm-beach/',
      '/locations/royal-palm-beach/',
    ]) expect(article, href).toContain(`href="${href}"`);
    expect(article).not.toContain('swim-lessons-coral-springs-parkland');
    for (const name of neighborhoods) expect(article, name).not.toContain(name);
    const visible = [...article.matchAll(/<p><strong>([\s\S]*?)<\/strong><\/p>\s*<p>([\s\S]*?)<\/p>/g)].map((match) => [strip(match[1]), strip(match[2])]);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const nodes = blocks.flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block]));
    expect(nodes.filter((node) => node['@type'] === 'FAQPage')).toHaveLength(1);
    expect(nodes.some((node) => node['@type'] === 'Review' || node['@type'] === 'AggregateRating')).toBe(false);
    const business = nodes.find((node) => node['@type'] === 'LocalBusiness');
    expect(business.areaServed.some((area: { name?: string }) => area.name === 'West Palm Beach')).toBe(true);
    expect(business.areaServed.some((area: { name?: string }) => area.name === 'Palm Beach County')).toBe(true);
    expect(business.address.streetAddress).toBeUndefined();
    const faq = nodes.find((node) => node['@type'] === 'FAQPage');
    const schema = faq.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [item.name, item.acceptedAnswer.text]);
    expect(visible).toEqual(faqs);
    expect(schema).toEqual(faqs);
    const headAndSchema = `${html.match(/<title>([^<]*)<\/title>/)?.[1] || ''} ${html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || ''} ${blocks.map((block) => JSON.stringify(block)).join(' ')}`;
    for (const name of neighborhoods) expect(headAndSchema, name).not.toContain(name);
    const body = strip(article).toLowerCase();
    expect(body).not.toContain('survival swim lessons');
    for (const phrase of banned) expect(body, phrase).not.toContain(phrase.toLowerCase());
    expect(body).not.toMatch(/\bisr\b/);
    expect(article).not.toContain('—');
  });
});
