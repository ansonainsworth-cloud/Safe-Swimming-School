import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('llms.txt gift certificates', () => {
  it('mentions both certificate prices and the gift certificate page', () => {
    const text = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
    expect(text).toContain('https://safeswimmingschool.com/gift-certificates/');
    expect(text).toContain('https://safeswimmingschool.com/infant-swim-lessons-palm-beach-county/');
    expect(text).toContain('https://safeswimmingschool.com/toddler-swim-lessons-palm-beach-county/');
    expect(text).toContain('https://safeswimmingschool.com/survival-swim-lessons-palm-beach-county/');
    expect(text).toContain('https://safeswimmingschool.com/adult-swim-lessons-palm-beach-county/');
    expect(text).not.toContain('$475');
    expect(text).not.toContain('IiddEmp0');
    expect(text).toContain('$840 for 12 private 30 minute lessons, annual registration applies separately, expires December 31, 2027');
    expect(text).toContain('$1,300 for 20 private 30-minute lessons');
    expect(text).toContain('annual registration applies separately');
    expect(text).toContain('good through December 31, 2027. Lessons happen at the recipient\'s home or community pool.');
    expect(text).not.toContain('Offer ends December 15, 2026');
    expect(text).not.toContain('December 15, 2026');
    expect(text).not.toContain('$840 offer ends');
    expect(text).not.toContain('$1,300 offer ends');
  });
});
