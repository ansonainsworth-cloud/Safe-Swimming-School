import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { homePoolReadyDate, homePoolReadyLabel } from '../src/data/home-pool-ready';

const root = new URL('..', import.meta.url).pathname;
const path = '/getting-your-home-pool-ready-for-swim-lessons/';
const title = 'Getting Your Home Pool Ready for Swim Lessons';
const description = 'How to get your home pool or community pool ready for private swim lessons in Palm Beach County, with simple adult supervision tips.';
const hero = 'https://safeswimmingschool.com/images/blog/home-pool-ready/pool-ready-1280.jpg';
const alt = 'A young swimmer wearing goggles swims in a fenced home pool during a private lesson';

function strip(value: string) {
  return value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

describe('home pool ready post', () => {
  it('sets the title, meta, H1, BlogPosting headline, sitemap entry, and listings', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(join(root, 'dist/getting-your-home-pool-ready-for-swim-lessons/index.html'), 'utf8');
    expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(title);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(html).not.toContain(`${title} | Safe Swimming School`);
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
    expect(posting.datePublished).toBe(homePoolReadyDate);
    expect(posting.dateModified).toBe(homePoolReadyDate);
    expect(html).toContain(`datetime="${homePoolReadyDate}"`);
    expect(html).toContain(homePoolReadyLabel());
    expect(posting.author).toMatchObject({ '@type': 'Organization', name: 'Safe Swimming School' });
    expect(posting.publisher).toMatchObject({ '@type': 'Organization', name: 'Safe Swimming School' });
    expect(posting.image).toBe(hero);
    expect(nodes.filter((node) => node['@type'] === 'BreadcrumbList')).toHaveLength(1);
    const types = nodes.map((node) => node['@type']);
    expect(types).not.toContain('Review');
    expect(types).not.toContain('AggregateRating');
    expect(types).not.toContain('FAQPage');
    expect(html).toContain('href="/survival-swim-lessons-palm-beach-county/"');
    expect(html).toContain('href="/what-a-swim-lesson-for-babies-and-toddlers-looks-like/"');
    expect(html).toContain('href="/water-safety-drowning-prevention-palm-beach-county/"');
    expect(html).toContain('href="/pricing/"');
    expect(html).toContain('href="/book/"');
    expect(html).toContain('href="sms:+15612368260"');
    expect(html).toContain(`alt="${alt}"`);
    expect(html.split(`alt="${alt}"`).length - 1).toBe(1);
    expect(html).not.toMatch(/semi[- ]?private/i);
    const sitemap = readFileSync(join(root, 'dist/sitemap.xml'), 'utf8');
    expect(sitemap.split(`https://safeswimmingschool.com${path}`).length - 1).toBe(1);
    const blog = readFileSync(join(root, 'dist/blog/index.html'), 'utf8');
    const category = readFileSync(join(root, 'dist/category/swim-tips/index.html'), 'utf8');
    const older = '/what-a-swim-lesson-for-babies-and-toddlers-looks-like/';
    expect(blog.indexOf(path)).toBeGreaterThan(-1);
    expect(blog.indexOf(path)).toBeLessThan(blog.indexOf(older));
    expect(category.indexOf(path)).toBeLessThan(category.indexOf(older));
    expect(blog).toContain(`datetime="${homePoolReadyDate}"`);
    expect(blog).toContain(homePoolReadyLabel());
    const babies = readFileSync(join(root, 'dist/what-a-swim-lesson-for-babies-and-toddlers-looks-like/index.html'), 'utf8');
    expect(babies).toContain(`Related: <a href="${path}">${title}</a>`);
  });
});
