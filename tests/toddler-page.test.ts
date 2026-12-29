import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const title = 'Toddler Swim Lessons in Palm Beach County';
const description = 'Private toddler swim lessons at your home or community pool across Palm Beach County, for ages 1 to 3. Same instructor every lesson. Text 561-236-8260.';
const faqs: Array<[string, string]> = [
  ['Where can I find toddler swim lessons near Jupiter, FL?', 'Safe Swimming School teaches private, one-on-one toddler swim lessons at your home or community pool in Jupiter and across Palm Beach County. Nearby towns such as Jupiter Farms, Tequesta and Palm Beach Gardens are examples, not a limit. See toddler swim lessons near Jupiter.'],
  ['My toddler is nervous around water. Can you help?', "Yes. We start with comfort and trust, move at your toddler's pace, and keep the same instructor every lesson so your child gets to know them."],
  ['How much do toddler swim lessons cost?', 'A single lesson is $85 and can be credited toward a package. Packages are 8 lessons for $600, 12 for $840, or 20 for $1,300. Annual registration is $35 for one swimmer, $50 for two siblings, or $60 for three or more.'],
  ['Do I need my own pool?', 'No. You need access to a pool your family can use: a home pool or a community pool, including an HOA pool. Tell us your pool type and preferred days when you text, and we will confirm availability. We do not operate an indoor facility.'],
  ['What about cold winter water?', 'If the weather is too cold to swim, we reschedule to the next available time that works for you, or move the lesson to the end of your package. Weather cancellations do not count as a lesson taught.'],
];

function strip(value: string) {
  return value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

describe('toddler swim lessons page', () => {
  it('sets the title, meta, Service and FAQ schema, and sitemap entry', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(join(root, 'dist/toddler-swim-lessons-palm-beach-county/index.html'), 'utf8');
    expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(title);
    expect(html).toContain(`<meta name="description" content="${description}"`);
    expect(html).toContain('rel="canonical" href="https://safeswimmingschool.com/toddler-swim-lessons-palm-beach-county/"');
    expect(html).toContain('<h1');
    expect(strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '')).toBe('Toddler swim lessons in Palm Beach County');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const nodes = blocks.flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block]));
    expect(nodes.filter((node) => node['@type'] === 'FAQPage')).toHaveLength(1);
    expect(nodes.map((node) => node['@type'])).toEqual(expect.arrayContaining(['WebPage', 'BreadcrumbList', 'Service', 'FAQPage']));
    const service = nodes.find((node) => node['@type'] === 'Service');
    expect(service.url).toBe('https://safeswimmingschool.com/toddler-swim-lessons-palm-beach-county/');
    expect(service.description).toBe(description);
    expect(service.name).toBe('Toddler swim lessons in Palm Beach County');
    expect(JSON.stringify(nodes)).not.toMatch(/Review|AggregateRating/);
    expect(html).toContain('href="/locations/"');
    expect(html).toContain('>All locations</a>');
    expect(html).toContain('href="/infant-swim-lessons-palm-beach-county/"');
    expect(html).toContain('href="/locations/jupiter/#toddlers"');
    const faq = nodes.find((node) => node['@type'] === 'FAQPage');
    const visible = [...html.matchAll(/<p[^>]*>\s*<strong[^>]*>([\s\S]*?)<\/strong><\/p>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((match) => [strip(match[1]), strip(match[2])]);
    expect(visible).toEqual(faqs);
    expect(faq.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [item.name, item.acceptedAnswer.text])).toEqual(faqs);
    const sitemap = readFileSync(join(root, 'dist/sitemap.xml'), 'utf8');
    expect(sitemap).toContain('https://safeswimmingschool.com/toddler-swim-lessons-palm-beach-county/');
    const jupiter = readFileSync(join(root, 'dist/locations/jupiter/index.html'), 'utf8');
    expect(jupiter).toContain('href="/toddler-swim-lessons-palm-beach-county/"');
    expect(jupiter).toContain('Nearby places such as Abacoa, Jupiter Farms, Tequesta and Palm Beach Gardens are examples, not a limit.');
    const about = readFileSync(join(root, 'dist/about-us/index.html'), 'utf8');
    expect(about).toContain('<h2>Reviews</h2>');
    expect(about).toContain('href="https://maps.app.goo.gl/Es17J3M7uMTDUAG18"');
    expect(about).not.toContain('"@type":"Review"');
    expect(about).not.toContain('AggregateRating');
  });
});
