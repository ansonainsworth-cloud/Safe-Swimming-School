import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const path = '/what-a-swim-lesson-for-babies-and-toddlers-looks-like/';
const title = 'What a Swim Lesson for Babies and Toddlers Looks Like';
const description = "A parent's look at a private 30 minute swim lesson for babies and toddlers in Palm Beach County: what happens, which skills we teach, and how to prepare.";
const hero = 'https://safeswimmingschool.com/images/blog/babies-toddlers-lesson/pool-wall-1120.jpg';

function strip(value: string) {
  return value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

describe('babies and toddlers lesson post', () => {
  it('sets the title, meta, H1, BlogPosting headline, sitemap entry, and blog listing', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(join(root, 'dist/what-a-swim-lesson-for-babies-and-toddlers-looks-like/index.html'), 'utf8');
    expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(title);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(html).toContain(`<meta name="description" content="${description}"`);
    expect(html).toContain(`rel="canonical" href="https://safeswimmingschool.com${path}"`);
    expect(html).toContain(`<meta property="og:title" content="${title}"`);
    expect(html).toContain(`<meta name="twitter:title" content="${title}"`);
    expect(html).toContain(`<meta property="og:image" content="${hero}"`);
    expect(strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '')).toBe(title);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const nodes = blocks.flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block]));
    const posting = nodes.find((node) => node['@type'] === 'BlogPosting');
    expect(posting.headline).toBe(title);
    expect(posting.datePublished).toBe('2026-12-05');
    expect(posting.dateModified).toBe('2026-12-05');
    expect(posting.author).toMatchObject({ '@type': 'Organization', name: 'Safe Swimming School' });
    expect(posting.publisher).toMatchObject({ '@type': 'Organization', name: 'Safe Swimming School' });
    expect(posting.image).toBe(hero);
    expect(nodes.filter((node) => node['@type'] === 'BreadcrumbList')).toHaveLength(1);
    const types = nodes.map((node) => node['@type']);
    expect(types).not.toContain('Review');
    expect(types).not.toContain('AggregateRating');
    expect(types).not.toContain('FAQPage');
    expect(html).toContain('href="/infant-swim-lessons-palm-beach-county/"');
    expect(html).toContain('href="/pricing/"');
    expect(html).toContain('href="/book/"');
    expect(html).toContain('href="sms:+15612368260"');
    expect(html).toContain('alt="An instructor and a young swimmer at the pool wall during a private lesson"');
    const sitemap = readFileSync(join(root, 'dist/sitemap.xml'), 'utf8');
    expect(sitemap.split(`https://safeswimmingschool.com${path}`).length - 1).toBe(1);
    const blog = readFileSync(join(root, 'dist/blog/index.html'), 'utf8');
    const category = readFileSync(join(root, 'dist/category/swim-tips/index.html'), 'utf8');
    const older = '/5-things-every-parent-must-know-before-their-childs-first-swim-lesson/';
    expect(blog.indexOf(path)).toBeGreaterThan(-1);
    expect(blog.indexOf(path)).toBeLessThan(blog.indexOf(older));
    expect(category.indexOf(path)).toBeLessThan(category.indexOf(older));
    const home = readFileSync(join(root, 'dist/index.html'), 'utf8');
    expect(home).toContain('content="https://safeswimmingschool.com/images/brand/safe-swimming-school-logo-800.png"');
  });
});
