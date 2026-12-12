import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const instagram = 'https://www.instagram.com/safeswimmingschoolfl/';

describe('Instagram link', () => {
  it('puts Instagram in the footer and in LocalBusiness sameAs, not author sameAs', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
    const footerStart = html.indexOf('<footer id="footer-builder"');
    const footer = html.slice(footerStart, html.indexOf('</footer>', footerStart));
    expect(footer).toContain(`href="${instagram}"`);
    expect(footer).toContain('target="_blank" rel="noopener"');
    expect(footer).toContain('alt="Safe Swimming School on Instagram"');
    expect(footer).toContain('si-instagram.png');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const nodes = blocks.flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block]));
    const business = nodes.find((node) => node['@type'] === 'LocalBusiness');
    expect(business.sameAs).toContain(instagram);
    const authors = nodes.filter((node) => node.sameAs && node['@type'] !== 'LocalBusiness');
    for (const author of authors) {
      expect(author.sameAs).not.toContain(instagram);
    }
  });
});
