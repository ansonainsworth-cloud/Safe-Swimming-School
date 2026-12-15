/** Change this one line on the day the post is merged. */
export const homePoolReadyDate = '2026-12-15';

export function homePoolReadyLabel(iso = homePoolReadyDate): string {
  const [year, month, day] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
