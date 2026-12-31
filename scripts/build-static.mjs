import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = join(root, 'dist');

// Publish only browser assets, not tests, docs, Git metadata or config files.
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const asset of ['index.html', 'css', 'js']) {
  cpSync(join(root, asset), join(output, asset), { recursive: true });
}
writeFileSync(join(output, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n');
