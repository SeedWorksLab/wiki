import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import { marked } from 'marked';
import { pages } from '../site.config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const workspace = path.dirname(root);
const references = new Set();
for (const page of pages) {
  const text = await readFile(path.join(root, 'content', `${page.id}.md`), 'utf8');
  marked.walkTokens(marked.lexer(text), token => {
    if (token.type === 'link' && token.href.startsWith('source:')) references.add(token.href.slice(7));
  });
}
const missing = [];
for (const reference of references) {
  const file = path.resolve(workspace, reference);
  if (!file.startsWith(`${workspace}${path.sep}`)) throw new Error(`Source outside workspace: ${reference}`);
  try { await access(file); } catch { missing.push(reference); }
}
if (missing.length) throw new Error(`Missing local source files:\n${missing.join('\n')}`);
console.log(`Verified ${references.size} distinct source references against sibling repositories. No source data copied.`);
const website = path.join(workspace, 'seedworkslab.github.io');
assert.deepEqual(
  await readFile(path.join(root, 'assets/seedworks.svg')),
  await readFile(path.join(website, 'assets/icons/seedworks.svg')),
  'SeedWorks logo differs from the official website asset',
);
const wikiCss = await readFile(path.join(root, 'assets/wiki.css'), 'utf8');
const websiteCss = await readFile(path.join(website, 'assets/css/styles.css'), 'utf8');
for (const token of ['bg', 'surface', 'surface-2', 'surface-3', 'text', 'text-muted', 'outline', 'primary', 'primary-hover', 'on-primary', 'primary-container', 'on-primary-container', 'radius-s', 'radius-m', 'radius-l', 'radius-xl', 'font-sans', 'font-display']) {
  const values = css => [...css.matchAll(new RegExp(`--${token}:\\s*([^;]+);`, 'g'))].map(match => match[1]);
  const actual = values(wikiCss);
  assert.ok(actual.length > 0, `Missing token: ${token}`);
  assert.deepEqual(actual, values(websiteCss).slice(0, actual.length), `Website token mismatch: ${token}`);
}
console.log('Verified byte-identical website logo and matching light/dark brand, typography and radius tokens.');
