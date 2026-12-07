import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const title = 'Swim Lessons in North Palm Beach FL | Safe Swimming School';
const description = 'Private lessons at your home or community pool in North Palm Beach, led by our founders. Same instructor every lesson, 8 AM to 7 PM. Call 561-236-8260.';
const h1 = 'Private Swim Lessons in Your Own Pool in North Palm Beach';
const adultAnswer = 'Yes. Safe Swimming School teaches private, one-on-one adult swim lessons at your home or community pool in North Palm Beach, for adult beginners, nervous swimmers, and adults who want to rebuild skills. Lessons move at a pace that feels comfortable and run from 8 AM to 7 PM, every day of the week.';
const faqs: Array<[string, string]> = [
  ['Do you teach adult beginners in North Palm Beach?', `${adultAnswer} See Adult swim lessons in Palm Beach County for more.`],
  ['Do you really come to our home pool in North Palm Beach?', 'Yes. We teach at home pools and community pools across North Palm Beach and the rest of Palm Beach County.'],
  ['What times are available after school?', 'Lessons run from 8 AM to 7 PM every day, so after school and early evening times are available. Text 561-236-8260 and we will confirm a slot.'],
  ['My child is scared of the water. Is that okay?', "Yes. We start with comfort and trust, move at your child's pace, and keep the same instructor every lesson so your child gets to know them."],
  ['Who teaches the lessons?', 'Our certified instructors, led by founder Cortney Berry (20 years) and cofounder Anson Ainsworth (18 years). You have the same instructor every lesson.'],
  ['Can siblings share a package?', 'Yes. Siblings can share one package, and each lesson is 30 minutes.'],
];

function strip(value: string) {
  return value.replace(/<[^>]+>/g, '').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ').trim();
}

describe('North Palm Beach refresh', () => {
  it('sets the title, meta, H1, and FAQ schema from the visible questions', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(join(root, 'dist/locations/north-palm-beach/index.html'), 'utf8');
    expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(title);
    expect(html).toContain(`<meta property="og:title" content="${title}"`);
    expect(html).toContain(`<meta name="twitter:title" content="${title}"`);
    expect(html).toContain(`<meta name="description" content="${description}"`);
    expect(strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '')).toBe(h1);
    const article = html.slice(html.indexOf('<article'), html.indexOf('<aside'));
    expect(article).toContain('<h2 class="wp-block-heading" id="adults">Adult swim lessons for beginners in North Palm Beach</h2>');
    expect(article).toContain('Buy a package by December 15, 2026 and you keep these prices.');
    expect(article).toContain('Packages bought by December 15, 2026 have annual registration waived, and those lessons never expire.');
    expect(article).not.toContain('December 31, 2026');
    expect(article).not.toContain('$475');
    expect(article).not.toContain('—');
    const visible = [...article.matchAll(/<p><strong>([\s\S]*?)<\/strong><\/p>\s*<p>([\s\S]*?)<\/p>/g)].map((match) => [strip(match[1]), strip(match[2])]);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const nodes = blocks.flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block]));
    expect(nodes.some((node) => node['@type'] === 'Review' || node['@type'] === 'AggregateRating')).toBe(false);
    const schema = nodes.find((node) => node['@type'] === 'FAQPage').mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [item.name, item.acceptedAnswer.text]);
    const schemaFaqs = faqs.map((item, index) => index === 0 ? [item[0], `${adultAnswer} See Adult swim lessons in Palm Beach County (https://safeswimmingschool.com/adult-swim-lessons-palm-beach-county/) for more.`] : item);
    expect(schema).toHaveLength(6);
    expect(visible).toEqual(faqs);
    expect(schema).toEqual(schemaFaqs);
    const overflowSource = readFileSync(join(root, 'src/content/pages/locations_north-palm-beach.html'), 'utf8');
    expect(overflowSource).toContain('href="/service/"');
    expect(overflowSource).toContain('href="/locations/"');
  });
});
