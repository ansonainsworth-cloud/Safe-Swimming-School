import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Books from '../src/pages/books.astro';
import GiftCertificates from '../src/pages/gift-certificates.astro';
import { bannerIsActive, seasonalBanners, zonedStamp } from '../src/data/seasonal-banners';

const holiday = seasonalBanners.find((banner) => banner.id === 'holiday-gift-certificates')!;

afterEach(() => {
  vi.useRealTimers();
});

describe('seasonal banners', () => {
  it('treats holiday banner dates in America/New_York', () => {
    expect(holiday.end).toBe('2026-12-31T23:59:59');
    expect(zonedStamp(new Date('2027-01-01T04:59:59.000Z'))).toBe('2026-12-31T23:59:59');
    expect(zonedStamp(new Date('2027-01-01T05:00:00.000Z'))).toBe('2027-01-01T00:00:00');
    expect(bannerIsActive(holiday, new Date('2026-12-15T17:00:00.000Z'))).toBe(true);
    expect(bannerIsActive(holiday, new Date('2027-01-01T04:59:59.000Z'))).toBe(true);
    expect(bannerIsActive(holiday, new Date('2027-01-01T05:00:00.000Z'))).toBe(false);
    expect(bannerIsActive(holiday, new Date('2026-11-02T04:59:59.000Z'))).toBe(false);
  });

  it('does not render an expired banner', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-01T15:00:00.000Z'));
    const container = await AstroContainer.create();
    const html = await container.renderToString(Books);
    expect(html).not.toContain('Give the gift of swim lessons this holiday.');
    expect(html).not.toContain('Shop gift certificates');
    expect(html).not.toContain('class="sss-holiday-banner"');
    expect(html).not.toContain('aria-label="Holiday gift certificates"');
    expect(html).not.toContain('data-sss-seasonal-banner');
  });

  it('renders an active banner with start and end dates', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-15T17:00:00.000Z'));
    const container = await AstroContainer.create();
    const html = await container.renderToString(Books);
    expect(html).toContain('Give the gift of swim lessons this holiday.');
    expect(html).toContain('Shop gift certificates');
    expect(html).toContain('class="sss-holiday-banner"');
    expect(html).toContain('data-sss-seasonal-banner');
    expect(html).toContain(`data-start="${holiday.start}"`);
    expect(html).toContain(`data-end="${holiday.end}"`);
    expect(html).toContain('America/New_York');
  });

  it('leaves gift certificate pages in place after the holiday banner expires', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-01T15:00:00.000Z'));
    const container = await AstroContainer.create();
    const html = await container.renderToString(GiftCertificates);
    expect(html).toContain('Gift certificates');
    expect(html).toContain('Expires December 31, 2027.');
    expect(html).toContain('href="/gift-certificates/"');
    expect(html).not.toContain('Give the gift of swim lessons this holiday.');
  });
});
