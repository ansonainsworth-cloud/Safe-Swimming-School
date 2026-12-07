import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('..', import.meta.url).pathname;
const key = 'dacdda4b95a30e0af74052b1bbd8be6a';

describe('IndexNow key', () => {
  it('copies the key file with the key as its exact contents', () => {
    execSync('npm run build', { cwd: root, stdio: 'pipe' });
    const built = readFileSync(join(root, `dist/${key}.txt`));
    expect(Buffer.compare(built, Buffer.from(key))).toBe(0);
  });
});
