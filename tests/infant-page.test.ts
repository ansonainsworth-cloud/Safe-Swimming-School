import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const title = 'Infant Swim Lessons in Palm Beach County';
const description = 'Private infant swim lessons at your home or community pool in Palm Beach County. Starts at 3 months, parent in the water first. Text 561-236-8260.';
const faqs: Array<[string, string]> = [
  ['Do you offer infant swim lessons in Jupiter and the rest of Palm Beach County?', 'Yes. We teach private infant lessons at your home or community pool across Palm Beach County, including Jupiter, West Palm Beach, and surrounding areas. Your instructor comes to you any day from 8 AM to 7 PM.'],
  ['What age can an infant start, and do you teach newborns?', 'We teach swimmers as young as 3 months. We do not start lessons at birth. Talk with your pediatrician about when your baby is ready for the pool. Until then, bath time can help your baby feel calm around water.'],
  ['Does a parent get in the water for infant lessons?', 'Yes. Infant lessons start with a parent in the water, then move to private lessons as your baby grows more comfortable.'],
  ['How long is an infant lesson?', 'Each lesson is private and 30 minutes. Lessons run any day from 8 AM to 7 PM.'],
  ['Do I need my own pool?', 'No. You need access to a pool your family can use: a home pool or a community pool, including an HOA pool. Tell us your pool type and preferred days when you text, and we will confirm availability. Your instructor comes to you, so your baby learns in the water they already know, and you do not have to drive. We do not operate an indoor facility.'],
  ['What about cold winter water?', 'If the weather is too cold to swim, we reschedule to the next available time that works for you, or move the lesson to the end of your package. Weather cancellations do not count as a lesson taught. This is the same in Jupiter and across Palm Beach County. Lessons are at your home or community pool. We do not operate an indoor pool.'],
];

function strip(value: string) {
  return value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

describe('infant swim lessons page', () => {
  it('sets the title, meta, Service and FAQ schema, and sitemap entry', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(join(root, 'dist/infant-swim-lessons-palm-beach-county/index.html'), 'utf8');
    expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(title);
    expect(html).toContain(`<meta name="description" content="${description}"`);
    expect(html).toContain('rel="canonical" href="https://safeswimmingschool.com/infant-swim-lessons-palm-beach-county/"');
    expect(html).toContain('<h1');
    expect(strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '')).toBe('Infant swim lessons in Palm Beach County');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const nodes = blocks.flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block]));
    expect(nodes.filter((node) => node['@type'] === 'FAQPage')).toHaveLength(1);
    expect(nodes.map((node) => node['@type'])).toEqual(expect.arrayContaining(['WebPage', 'BreadcrumbList', 'Service', 'FAQPage']));
    const service = nodes.find((node) => node['@type'] === 'Service');
    expect(service.url).toBe('https://safeswimmingschool.com/infant-swim-lessons-palm-beach-county/');
    expect(service.description).toBe(description);
    expect(service.name).toBe('Infant swim lessons in Palm Beach County');
    expect(JSON.stringify(nodes)).not.toMatch(/Review|AggregateRating/);
    expect(html).toContain('href="/locations/"');
    expect(html).toContain('>All locations</a>');
    expect(html).toContain('href="/adult-swim-lessons-palm-beach-county/"');
    expect(html).toContain('>Adult swim lessons</a>');
    expect(html).toContain('href="/toddler-swim-lessons-palm-beach-county/"');
    expect(html).toContain('>Toddler swim lessons in Palm Beach County</a>');
    const faq = nodes.find((node) => node['@type'] === 'FAQPage');
    const visible = [...html.matchAll(/<p[^>]*>\s*<strong[^>]*>([\s\S]*?)<\/strong><\/p>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((match) => [strip(match[1]), strip(match[2])]);
    expect(visible).toEqual(faqs);
    expect(faq.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [item.name, item.acceptedAnswer.text])).toEqual(faqs);
    const sitemap = readFileSync(join(root, 'dist/sitemap.xml'), 'utf8');
    expect(sitemap).toContain('https://safeswimmingschool.com/infant-swim-lessons-palm-beach-county/');
  });
});
