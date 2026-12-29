import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const title = 'Swim Lessons in Tequesta FL | Safe Swimming School';
const description = 'Private lessons at your home or community pool in Tequesta, led by our founders. Same instructor every lesson, 8 AM to 7 PM daily. Call 561-236-8260.';
const h1 = 'Private Swim Lessons at Your Pool in Tequesta, FL';
const faqs: Array<[string, string]> = [
  ['How do lessons work for a child who is scared of the water?', 'The first lessons focus on comfort: getting used to the water, breathing, and trusting the instructor. Your child works one-on-one with the same instructor every lesson, in a home or community pool your family already knows, and each step waits until your child is ready.'],
  ['How do you introduce survival skills to a child who is frightened?', 'Gently, one small step at a time. Once your child is comfortable, we practice rolling to the back, floating and resting, and swimming to the wall, starting with short, supported tries and building from there. A cue we use for floating is "you have to be flat to float."'],
  ['Do you come to my pool in Tequesta?', 'Yes. We teach at home pools and community pools in Tequesta and across Palm Beach County.'],
  ['Who teaches the lessons?', 'Our certified instructors, led by founder Cortney Berry (20 years) and cofounder Anson Ainsworth (18 years). You have the same instructor every lesson.'],
  ['What are your hours?', 'Lessons run from 8 AM to 7 PM, every day of the week, including after school and evenings.'],
  ['How much do lessons cost?', '8 lessons $600, 12 lessons $840, or 20 lessons $1,300, plus annual registration ($35, $50 or $60).'],
  ['What ages do you teach?', 'From 3 months (with a parent in the water) to adults, including nervous swimmers.'],
];

function strip(value: string) {
  return value.replace(/<[^>]+>/g, '').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ').trim();
}

describe('Tequesta refresh', () => {
  it('sets the title, meta, H1, and FAQ schema from the visible questions', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(join(root, 'dist/locations/tequesta/index.html'), 'utf8');
    expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(title);
    expect(html).toContain(`<meta property="og:title" content="${title}"`);
    expect(html).toContain(`<meta name="twitter:title" content="${title}"`);
    expect(html).toContain(`<meta name="description" content="${description}"`);
    expect(strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '')).toBe(h1);
    const article = html.slice(html.indexOf('<article'), html.indexOf('<aside'));
    expect(article).toContain('>Who teaches nervous swimmers near Tequesta?</h2>');
    expect(article).toContain('Safe Swimming School teaches private, one-on-one swim lessons for nervous or fearful swimmers at your home or community pool in Tequesta and across Palm Beach County.');
    expect(article).toContain('>Packages and prices</h2>');
    expect(article).not.toContain('December 15');
    expect(article).not.toContain('never expire');
    expect(article).not.toContain('December 31, 2026');
    expect(article).not.toContain('$475');
    expect(article).not.toContain('—');
    const visible = [...article.matchAll(/<p><strong>([\s\S]*?)<\/strong><\/p>\s*<p>([\s\S]*?)<\/p>/g)].map((match) => [strip(match[1]), strip(match[2])]);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const nodes = blocks.flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block]));
    expect(nodes.some((node) => node['@type'] === 'Review' || node['@type'] === 'AggregateRating')).toBe(false);
    const schema = nodes.find((node) => node['@type'] === 'FAQPage').mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [item.name, item.acceptedAnswer.text]);
    expect(visible).toEqual(faqs);
    expect(schema).toEqual(faqs);
  });
});
