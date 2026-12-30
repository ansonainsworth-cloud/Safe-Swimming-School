import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const heading = 'Parent Playbooks';
const body = 'Free short guides for families in Palm Beach County on first lessons, fear, what to say, and safe practice at home.';
const button = 'Get the Parent Playbooks';

describe('homepage Parent Playbooks link', () => {
  it('adds a homepage band that links to the free Parent Playbooks', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const home = readFileSync(join(root, 'dist/index.html'), 'utf8');
    const articleStart = home.indexOf('<article id="single-blocks"');
    const articleEnd = home.indexOf('</article><!-- #single-blocks -->');
    const article = home.slice(articleStart, articleEnd);
    const header = home.slice(home.indexOf('<header'), home.indexOf('</header>'));
    const footer = home.slice(home.indexOf('<footer id="footer-builder"'), home.indexOf('</footer>'));
    const pricingStart = article.indexOf('id="pricing"');
    const bandStart = article.indexOf('id="parent-playbooks"');
    const bandEnd = article.indexOf('Swim Lessons in Action', bandStart);
    expect(pricingStart).toBeGreaterThan(-1);
    expect(bandStart).toBeGreaterThan(pricingStart);
    expect(bandEnd).toBeGreaterThan(bandStart);
    expect(article.indexOf('Single lesson:')).toBeGreaterThan(pricingStart);
    expect(article.indexOf('Single lesson:')).toBeLessThan(bandStart);
    const band = article.slice(bandStart, bandEnd);
    expect(band).toContain(`<h2>${heading}</h2>`);
    expect(band).toContain(body);
    expect(band).toContain(`href="/parent-playbooks/"`);
    expect(band).toContain(`>${button}</a>`);
    expect(band).not.toMatch(/\$\d/);
    expect(band).not.toMatch(/[—–]/);
    expect(band).not.toContain('drive.google.com');
    expect(band).not.toContain('Find Your Float');
    expect(band).not.toContain('FLOAT');
    expect(band).not.toMatch(/four week|four-week|full program|whole program/i);
    expect(article).not.toMatch(/four week|four-week|full program|whole program/i);
    expect(header).not.toContain('/parent-playbooks/');
    expect(footer).not.toContain('/parent-playbooks/');
    const playbooks = readFileSync(join(root, 'dist/parent-playbooks/index.html'), 'utf8');
    const thanks = readFileSync(join(root, 'dist/parent-playbooks/thank-you/index.html'), 'utf8');
    expect(playbooks).toContain('Get the Parent Playbooks for free');
    expect(thanks).toContain('Your playbooks are on the way');
    expect(playbooks).not.toContain('drive.google.com');
    expect(thanks).not.toContain('drive.google.com');
  });
});
