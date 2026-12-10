import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const semiPrivate = /semi[- ]?private/i;
const togetherLesson = /siblings (?:can |who )?(?:learn|swim) together|learn together|swim together|sharing a lesson|(?<!not )share a lesson/i;

function htmlFiles(dir: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...htmlFiles(path));
    else if (name.endsWith('.html')) found.push(path);
  }
  return found;
}

describe('private lessons only', () => {
  it('does not offer a semi-private lesson or siblings learning a lesson together', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const files = [...htmlFiles(join(root, 'dist')), join(root, 'public/llms.txt')];
    const hits = files.filter((path) => {
      const text = readFileSync(path, 'utf8');
      return semiPrivate.test(text) || togetherLesson.test(text);
    });
    expect(hits.map((path) => path.slice(root.length))).toEqual([]);
    const llms = readFileSync(join(root, 'public/llms.txt'), 'utf8');
    expect(llms).toContain('siblings share one package');
    expect(llms).toContain('$50 for two siblings');
  });
});
