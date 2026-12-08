import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const banned = /Anson[^.\n]{0,40}lead instructor|lead instructor[^.\n]{0,40}Anson/i;

function htmlFiles(dir: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...htmlFiles(path));
    else if (name.endsWith('.html')) found.push(path);
  }
  return found;
}

describe('About Anson', () => {
  it('does not call Anson the lead instructor on any built page', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const pages = htmlFiles(join(root, 'dist'));
    const hits = pages.filter((path) => banned.test(readFileSync(path, 'utf8')));
    expect(hits).toEqual([]);
    const playbooks = readFileSync(join(root, 'dist/parent-playbooks/index.html'), 'utf8');
    expect(playbooks).toContain('I am Anson Ainsworth, cofounder at Safe Swimming School.');
    expect(playbooks).not.toContain('cofounder and lead instructor');
  });
});
