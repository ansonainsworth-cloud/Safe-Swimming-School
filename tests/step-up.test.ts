import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { stepUpBannerLead, stepUpDescription, stepUpH1, stepUpIntro, stepUpLessons, stepUpPath, stepUpSteps, stepUpTitle } from '../src/data/step-up';

const root = new URL('..', import.meta.url).pathname;

function strip(value: string) {
  return value.replace(/<[^>]+>/g, '').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}

describe('Step Up For Students page', () => {
  it('serves the scholarship page, a separate banner, and no offer copy', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const html = readFileSync(join(root, 'dist/step-up-for-students/index.html'), 'utf8');
    const home = readFileSync(join(root, 'dist/index.html'), 'utf8');
    const pricing = readFileSync(join(root, 'dist/pricing/index.html'), 'utf8');
    const pricingSource = readFileSync(join(root, 'src/content/pages/pricing.html'), 'utf8');
    expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(stepUpTitle);
    expect(html).toContain(`<meta name="description" content="${stepUpDescription}"`);
    expect(html).toContain('rel="canonical" href="https://safeswimmingschool.com/step-up-for-students/"');
    expect(strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '')).toBe(stepUpH1);
    const article = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
    const visible = strip(article);
    expect(visible).toContain(stepUpIntro);
    expect(visible).toContain(stepUpLessons);
    expect(visible).toContain(stepUpSteps[0]);
    expect(visible).toContain(stepUpSteps[1]);
    expect(visible).toContain(stepUpSteps[2]);
    expect(article).toContain('href="sms:+15612368260"');
    expect(article).toContain('href="https://www.sufs.org/"');
    expect(article).toContain('>sufs.org</a>');
    expect(article).not.toContain('href="/book/"');
    expect(article).not.toContain('href="/pricing/"');
    expect(article).not.toContain('href="/gift-certificates/"');
    expect(article).not.toMatch(/\$600|\$840|\$1,300|\$85/);
    expect(article).not.toMatch(/gift certificate|December 15|free lesson|registration fee waived/i);
    expect(article).not.toMatch(/\b(infants?|preschool|adults?)\b/i);
    expect(html).not.toContain('K-12');
    expect(html).not.toContain('FAQPage');
    expect(html).not.toContain('"@type":"Review"');
    expect(html).not.toContain('"@type": "Review"');
    expect(html).not.toContain('AggregateRating');
    expect(html).not.toContain('Shop gift certificates');
    expect(html).not.toContain('Packages bought by December 15, 2026');
    expect(html).not.toContain('sss-mobile-bar-cta" href="sms:+15612368260">Text 561-236-8260</a><a href="/book/"');
    expect(html).toContain(`aria-label="Step Up For Students scholarship"`);
    expect(html).toContain(stepUpBannerLead);
    expect(html).toContain(`href="${stepUpPath}">Step Up scholarship details</a>`);
    expect(html).not.toContain(`href="${stepUpPath}">Learn more</a>`);
    expect(stepUpTitle.length).toBeLessThanOrEqual(60);
    expect(stepUpTitle).not.toMatch(/\b(free|covered|prices|K-12|endorsed by|partnered with|official)\b/i);
    expect(home).toContain(stepUpBannerLead);
    expect(home).not.toContain('Shop gift certificates');
    expect(home).toContain('href="/gift-certificates/"');
    expect(home).toContain('<strong>Can I use a Step Up For Students scholarship for swim lessons?</strong>');
    expect(home).toContain('Our private swim lessons are approved in Step Up For Students\' EMA Marketplace. If your student has a Step Up scholarship (FES-EO, FES-UA, FTC or PEP), you can use those funds to pay for lessons. Search Safe Swimming School in the EMA Marketplace, or see our <a href="/step-up-for-students/">Step Up For Students page</a>.');
    const homeFaq = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1])).flatMap((block) => (Array.isArray(block['@graph']) ? block['@graph'] : [block])).find((node) => node['@type'] === 'FAQPage');
    expect(homeFaq.mainEntity.map((item: { name: string }) => item.name)).toEqual([
      'What ages do you teach?',
      'Where do lessons happen?',
      'Can I use a Step Up For Students scholarship for swim lessons?',
      'How do I book?',
    ]);
    expect(homeFaq.mainEntity[2].acceptedAnswer.text).toBe("Our private swim lessons are approved in Step Up For Students' EMA Marketplace. If your student has a Step Up scholarship (FES-EO, FES-UA, FTC or PEP), you can use those funds to pay for lessons. Search Safe Swimming School in the EMA Marketplace, or see our Step Up For Students page.");
    const stepUpFaq = home.slice(home.indexOf('Can I use a Step Up For Students scholarship for swim lessons?'), home.indexOf('How do I book?'));
    expect(stepUpFaq).not.toMatch(/\b(free|covered|prices|K-12|endorsed by|partnered with|official)\b/i);
    expect(stepUpFaq).not.toMatch(/\$\d/);
    expect(pricing).toContain(stepUpBannerLead);
    const pricingArticle = pricing.slice(pricing.indexOf('<article'), pricing.indexOf('</article>'));
    expect(pricingArticle).not.toContain('Step Up');
    expect(pricingArticle).toContain('$600');
    expect(pricingSource).not.toContain('Step Up');
    const sitemap = readFileSync(join(root, 'dist/sitemap.xml'), 'utf8');
    expect(sitemap.split('https://safeswimmingschool.com/step-up-for-students/').length - 1).toBe(1);
    const llms = readFileSync(join(root, 'public/llms.txt'), 'utf8');
    expect(llms).toContain('https://safeswimmingschool.com/step-up-for-students/');
  });
});