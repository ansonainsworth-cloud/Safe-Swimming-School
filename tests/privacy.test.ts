import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Privacy from '../src/pages/privacy.astro';

const root = new URL('..', import.meta.url).pathname;
const path = '/privacy/';

function article(html: string) {
  const match = html.match(/<article[\s\S]*<\/article>/);
  if (!match) throw new Error('missing article');
  return match[0];
}

describe('privacy page', () => {
  it('publishes a plain language policy, footer link, and sitemap entry', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Privacy);
    const body = article(html);

    expect(html).toContain('<title>Privacy Policy | Safe Swimming School</title>');
    expect(html).toContain('rel="canonical" href="https://safeswimmingschool.com/privacy/"');
    expect(html).toContain('How this site handles information');
    expect(html).toContain('Effective: January 2, 2027');
    expect(body).toContain('SAFE SWIMMING SCHOOL LLC, doing business as Safe Swimming School, runs safeswimmingschool.com.');
    expect(body).toContain('made with Tally');
    expect(body).toContain('Tally emails each submission to');
    expect(body).toContain('gate codes');
    expect(body).toContain('parent full name, email, phone');
    expect(body).toContain('full address of the page you were on');
    expect(body).toContain('we may text you about the guides');
    expect(body).toContain('Google Analytics 4');
    expect(body).toContain('_ga');
    expect(body).toContain('_fbp');
    expect(body).toContain('href="https://www.facebook.com/adpreferences"');
    expect(body).toContain('href="https://www.aboutads.info/choices"');
    expect(body).toContain('Meta Instant Form');
    expect(body).toContain('city or ZIP, swimmer ages, and pool type');
    expect(body).toContain('Leads Center');
    expect(body).toContain('Square handles card details');
    expect(body).toContain('does not see or store card numbers');
    expect(body).toContain('does not sell personal information for money');
    expect(body).toContain('Google Workspace');
    expect(body).toContain('children under 13');
    expect(body).toContain('photo release');
    expect(body).toContain('within 30 days');
    expect(body).toContain('3 years after the last lesson');
    expect(body).toContain('Do Not Track or Global Privacy Control');
    expect(body).not.toContain('Cloudflare Web Analytics');
    expect(body).not.toContain('Fit Call');
    expect(body).not.toContain('We do not send health information to Google Analytics or Meta');
    expect(body).toContain('mailto:info@safeswimmingschool.com');
    expect(body).toContain('561-236-8260');
    expect(html).toContain('href="/privacy/"');
    expect(html).not.toContain('AggregateRating');
    expect(html).not.toContain('"@type":"Review"');
    expect(html).not.toContain('"@type": "Review"');
    expect(body).not.toContain('Find Your Float');
    expect(body).not.toContain('FLOAT');
    expect(body).not.toMatch(/\bhum\b/i);
    expect(body).not.toMatch(/[—–]| - /);
    expect(body).not.toMatch(/drown-?proof|saves? lives|keeps? your child safe/i);

    const source = readFileSync(join(root, 'src/pages/privacy.astro'), 'utf8');
    expect(source).not.toContain('ga-events');
    expect(source).not.toContain('meta-pixel');
    expect(readFileSync(join(root, 'src/layouts/Base.astro'), 'utf8')).toContain('ga-events.js');

    const redirects = readFileSync(join(root, 'public/_redirects'), 'utf8');
    expect(redirects).toContain('/privacy-policy/ /privacy/ 301');

    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const built = readFileSync(join(root, 'dist/privacy/index.html'), 'utf8');
    expect(built).toContain('<h1 class="page-header-title wpex-clr" itemprop="headline"><span>How this site handles information</span></h1>');
    expect(built).toContain('href="/privacy/">Privacy policy</a>');
    const home = readFileSync(join(root, 'dist/index.html'), 'utf8');
    expect(home).toContain('href="/privacy/">Privacy policy</a>');
    const sitemap = readFileSync(join(root, 'dist/sitemap.xml'), 'utf8');
    expect(sitemap.split(`https://safeswimmingschool.com${path}`).length - 1).toBe(1);
  });
});
