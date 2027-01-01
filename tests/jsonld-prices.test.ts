import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATALOG, REGISTRATION_TIER_CENTS } from '../functions/_lib/prices';
import { catalogPrice } from '../src/data/schema-prices';

const root = new URL('..', import.meta.url).pathname;

type Json = null | string | number | boolean | Json[] | { [key: string]: Json };

const OFFER_PRICES: Record<string, string> = {
  '8-Lesson Package': catalogPrice('pkg-8'),
  '8 lessons': catalogPrice('pkg-8'),
  '8 Private Lessons (30 min)': catalogPrice('pkg-8'),
  '12-Lesson Package': catalogPrice('pkg-12'),
  '12 lessons': catalogPrice('pkg-12'),
  '12 Private Lessons (30 min)': catalogPrice('pkg-12'),
  '20-Lesson Package': catalogPrice('pkg-20'),
  '20 lessons': catalogPrice('pkg-20'),
  '20 Private Lessons (30 min)': catalogPrice('pkg-20'),
  'Single lesson': catalogPrice('trial'),
  'Annual Registration': catalogPrice('registration-annual'),
  Registration: catalogPrice('registration-annual'),
};

function walkFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walkFiles(path, out);
    else if (name.endsWith('.html')) out.push(path);
  }
  return out;
}

function walkJson(node: Json, visit: (record: { [key: string]: Json }) => void) {
  if (Array.isArray(node)) {
    node.forEach((item) => walkJson(item, visit));
    return;
  }
  if (!node || typeof node !== 'object') return;
  visit(node);
  Object.values(node).forEach((value) => walkJson(value, visit));
}

function jsonLdBlocks(html: string): string[] {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => match[1]);
}

describe('JSON-LD lesson prices', () => {
  it('matches the catalog on every built page and drops 2026 amounts', () => {
    expect(CATALOG.find((item) => item.id === 'trial')?.priceCents).toBe(8500);
    expect(CATALOG.find((item) => item.id === 'pkg-8')?.priceCents).toBe(60000);
    expect(CATALOG.find((item) => item.id === 'pkg-12')?.priceCents).toBe(84000);
    expect(CATALOG.find((item) => item.id === 'pkg-20')?.priceCents).toBe(130000);
    expect(REGISTRATION_TIER_CENTS).toEqual({ 1: 3500, 2: 5000, 3: 6000 });

    execSync('npm run build', { cwd: root, stdio: 'pipe' });

    const pages = walkFiles(join(root, 'dist'));
    expect(pages.length).toBeGreaterThan(20);

    let offerCount = 0;
    for (const path of pages) {
      const html = readFileSync(path, 'utf8');
      for (const block of jsonLdBlocks(html)) {
        expect(block, path).not.toMatch(/\b520\b/);
        expect(block, path).not.toMatch(/\b720\b/);
        expect(block, path).not.toMatch(/\b1100\b/);
        expect(block, path).not.toMatch(/1,100/);
        expect(block, path).not.toMatch(/\$75\b/);
        expect(block, path).not.toMatch(/"price"\s*:\s*"?75(?:\.0+)?"?/);

        const data = JSON.parse(block) as Json;
        walkJson(data, (record) => {
          expect(record['@type'], path).not.toBe('Review');
          expect(record['@type'], path).not.toBe('AggregateRating');
          if (record['@type'] !== 'Offer' || typeof record.name !== 'string') return;
          const expected = OFFER_PRICES[record.name];
          if (!expected) return;
          offerCount += 1;
          const actual = typeof record.price === 'number' ? record.price.toFixed(2) : String(record.price);
          expect(actual, `${path} ${record.name}`).toBe(expected);
        });
      }
    }

    expect(offerCount).toBeGreaterThan(20);
  });
});
