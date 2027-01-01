/** Seasonal announcement banners. Dates are local times in America/New_York. */

export const SEASONAL_BANNER_TZ = 'America/New_York';

export type SeasonalBanner = {
  id: string;
  className: string;
  ariaLabel: string;
  start: string;
  end: string;
  text: string;
  href: string;
  linkText: string;
};

export const seasonalBanners: SeasonalBanner[] = [
  {
    id: 'holiday-gift-certificates',
    className: 'sss-holiday-banner',
    ariaLabel: 'Holiday gift certificates',
    start: '2026-11-03T00:00:00',
    end: '2026-12-31T23:59:59',
    text: 'Give the gift of swim lessons this holiday.',
    href: '/gift-certificates/',
    linkText: 'Shop gift certificates',
  },
];

export function zonedStamp(date: Date, timeZone = SEASONAL_BANNER_TZ): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  const hour = value('hour') === '24' ? '00' : value('hour');
  return `${value('year')}-${value('month')}-${value('day')}T${hour}:${value('minute')}:${value('second')}`;
}

export function bannerIsActive(banner: SeasonalBanner, now = new Date()): boolean {
  const stamp = zonedStamp(now);
  return stamp >= banner.start && stamp <= banner.end;
}

export function activeSeasonalBanners(now = new Date()): SeasonalBanner[] {
  return seasonalBanners.filter((banner) => bannerIsActive(banner, now));
}
