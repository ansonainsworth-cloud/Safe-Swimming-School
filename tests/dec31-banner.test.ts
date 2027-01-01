import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import { onRequest as commentsFeed } from '../functions/comments/feed/[[path]].js';
import { onRequest as houstonGone } from '../functions/houston.html.js';
import { onRequest as pricingFeed } from '../functions/pricing/feed/[[path]].js';
import { onRequest as teamGone } from '../functions/team/[[path]].js';
import Books from '../src/pages/books.astro';
import LockIn from '../src/pages/lock-in.astro';

describe('ended lock in waiver', () => {
  it('does not render the package registration banner', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Books);
    expect(html).not.toContain('sss-dec31-banner');
    expect(html).not.toContain('Packages bought by December 15, 2026');
    expect(html).not.toContain('aria-label="Package registration waiver"');
    expect(html).not.toContain('Give the gift of swim lessons this holiday.');
    expect(html).toContain('Have a Step Up For Students scholarship?');
  });

  it('keeps /lock-in/ with the ended offer heading', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(LockIn);
    expect(html).toContain('<title>Swim Lesson Packages and Prices | Safe Swimming School</title>');
    expect(html).toContain('content="Swim Lesson Packages and Prices | Safe Swimming School"');
    expect(html).toMatch(/<h1[^>]*>[\s\S]*Swim lesson packages and prices[\s\S]*<\/h1>/);
    expect(html).toContain('The year end lock in offer ended on December 15, 2026.');
    expect(html).toContain('href="/pricing/"');
    expect(html).toContain('pricing page');
    expect(html).not.toContain('Lock In Your Swim Lessons by December 15');
  });

  it('is not on the 410 responses', async () => {
    for (const respond of [commentsFeed, pricingFeed, houstonGone, teamGone]) {
      const response = respond();
      expect(response.status).toBe(410);
      const text = await response.text();
      expect(text).toBe('Gone');
      expect(text).not.toContain('sss-dec31-banner');
    }
  });
});
