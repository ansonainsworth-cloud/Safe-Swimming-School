import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const jupiterPool = 'No. You need access to a pool your family can use: a home pool or a community pool, including an HOA pool. Tell us your pool type and preferred days when you text, and we will confirm availability. Your instructor comes to your pool in Jupiter, so your toddler learns in the water they already know. We do not operate an indoor facility.';
const jupiterWinter = 'If the weather is too cold to swim, we reschedule to the next available time that works for you, or move the lesson to the end of your package. Weather cancellations do not count as a lesson taught. Lessons are at your home or community pool in Jupiter. We do not operate an indoor pool.';

function strip(value: string) {
  return value.replace(/<[^>]+>/g, '').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ').trim();
}

describe('pool and winter FAQs', () => {
  it('adds the Jupiter questions after the toddler drive FAQ in the page and the schema', () => {
    const html = readFileSync(new URL('../src/content/pages/locations_jupiter.html', import.meta.url), 'utf8');
    const visible = [...html.matchAll(/<p[^>]*>\s*<strong[^>]*>([\s\S]*?)<\/strong><\/p>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((match) => [strip(match[1]), strip(match[2])]);
    const drive = visible.findIndex((item) => item[0] === 'Do I need to drive my toddler to a swim school?');
    expect(visible.slice(drive, drive + 3)).toEqual([
      ['Do I need to drive my toddler to a swim school?', 'No. Your instructor comes to your home or community pool, so your toddler learns in the water they already know.'],
      ['Do I need my own pool?', jupiterPool],
      ['What about cold winter water in Jupiter?', jupiterWinter],
    ]);

    const pages = JSON.parse(readFileSync(new URL('../src/data/migrated-pages.json', import.meta.url), 'utf8')) as { slug: string; ldjson: string[] }[];
    const jupiter = pages.find((page) => page.slug === 'locations_jupiter');
    const blocks = jupiter!.ldjson.map((raw) => JSON.parse(raw));
    const schema = blocks.find((block) => block['@type'] === 'FAQPage').mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [item.name, item.acceptedAnswer.text]);
    const schemaDrive = schema.findIndex((item: string[]) => item[0] === 'Do I need to drive my toddler to a swim school?');
    expect(schema.slice(schemaDrive, schemaDrive + 3)).toEqual(visible.slice(drive, drive + 3));
  });
});
