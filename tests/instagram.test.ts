import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const instagram = 'https://www.instagram.com/safeswimmingschoolfl/';
const youtube = 'https://www.youtube.com/@SafeSwimmingSchool';

describe('Footer social links', () => {
  it('puts YouTube in the footer and LocalBusiness sameAs, and keeps Instagram out of schema', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
    const footerStart = html.indexOf('<footer id="footer-builder"');
    const footer = html.slice(footerStart, html.indexOf('</footer>', footerStart));
    expect(footer).not.toContain(instagram);
    expect(footer).not.toContain('si-instagram.png');
    expect(footer).toContain(`href="${youtube}"`);
    expect(footer).toContain('target="_blank" rel="noopener"');
    expect(footer).toContain('alt="Safe Swimming School on YouTube"');
    expect(footer).toContain('si-youtube.png');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const nodes = blocks.flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block]));
    const business = nodes.find((node) => node['@type'] === 'LocalBusiness');
    expect(business.sameAs).toContain(youtube);
    expect(business.sameAs).not.toContain(instagram);
    const authors = nodes.filter((node) => node.sameAs && node['@type'] !== 'LocalBusiness');
    for (const author of authors) {
      expect(author.sameAs).not.toContain(instagram);
    }
  });
});
