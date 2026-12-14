/**
 * Public Google Maps listing. Refresh rating, count, url, and checkedDate together.
 * as of 2026-12-14.
 */
export const googleReviews: {
  rating: number | null;
  count: number | null;
  url: string | null;
  checkedDate: string | null;
} = {
  rating: 4.5,
  count: 8,
  url: 'https://maps.app.goo.gl/Es17J3M7uMTDUAG18',
  // as of 2026-12-14. Refresh this date when the listing is checked again.
  checkedDate: '2026-12-14',
};

export function googleReviewsReady(source = googleReviews): boolean {
  return source.rating != null && source.count != null && Boolean(source.url);
}
