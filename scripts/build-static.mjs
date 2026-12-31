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
// Also publish design mockups to /mockups on the worker so they can
// be previewed in a real browser. They're static HTML with no JS
// and no user data; the noindex header below keeps them out of
// search results. Remove this block once the design is final.
cpSync(join(root, 'docs', 'mockups'), join(output, 'mockups'), { recursive: true });
writeFileSync(join(output, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n');
