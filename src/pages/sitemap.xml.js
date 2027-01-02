import pages from '../data/migrated-pages.json';
const SITE = 'https://safeswimmingschool.com';
const extra = ['/getting-your-home-pool-ready-for-swim-lessons/', '/books/', '/adaptive-swim-lessons/', '/baby-bath-time-water-comfort/', '/infant-swim-lessons-palm-beach-county/', '/toddler-swim-lessons-palm-beach-county/', '/survival-swim-lessons-palm-beach-county/', '/adult-swim-lessons-palm-beach-county/', '/locations/wellington/winter-package/', '/gift-certificates/', '/gift/', '/swim-lessons-coral-springs-parkland/', '/lock-in/', '/parent-playbooks/', '/how-to-choose-a-swim-school-northern-palm-beach-county/', '/step-up-for-students/', '/privacy/'];
export function GET() {
  const paths = [...pages.map((p) => p.path), ...extra];
  const today = new Date().toISOString().slice(0, 10);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
