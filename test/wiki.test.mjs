import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, renderMarkdown, safeUrl } from '../scripts/build.mjs';
import { pages, origin } from '../site.config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
await build();
const fileFor = url => path.join(out, url.endsWith('/') ? `${url}index.html` : url);
const htmlPages = [...pages.map(page => fileFor(page.url)), fileFor('/search/'), fileFor('/404.html')];

test('page IDs and canonical routes are unique', () => {
  assert.equal(new Set(pages.map(page => page.id)).size, pages.length);
  assert.equal(new Set(pages.map(page => page.url)).size, pages.length);
});

test('every chapter has meaningful content and one accessible title', async () => {
  for (const page of pages) {
    const html = await readFile(fileFor(page.url), 'utf8');
    const markdown = await readFile(path.join(root, 'content', `${page.id}.md`), 'utf8');
    assert.ok(markdown.length > 1200, `${page.id} is only a stub`);
    assert.equal((html.match(/<h1>/g) || []).length, 1, page.id);
    assert.ok(html.includes(`href="${origin}${page.url}"`), page.id);
    assert.ok(html.includes('href="#main"'), page.id);
    assert.ok(html.includes('aria-current="page"'), page.id);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, `Duplicate ID in ${page.id}`);
  }
});

test('all local links, assets and fragments resolve', async () => {
  for (const file of htmlPages) {
    const html = await readFile(file, 'utf8');
    for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (!href.startsWith('/') && !href.startsWith('#')) continue;
      const url = new URL(href, `https://example.test${path.relative(out, file) === 'index.html' ? '/' : '/' + path.relative(out, file)}`);
      const target = fileFor(decodeURIComponent(url.pathname));
      assert.ok((await stat(target)).isFile(), `${file}: ${href}`);
      if (url.hash) {
        const targetHtml = await readFile(target, 'utf8');
        assert.ok(targetHtml.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${file}: missing fragment ${href}`);
      }
    }
  }
});

test('rendering escapes raw HTML and rejects unsafe protocols', () => {
  assert.ok(renderMarkdown('<script>alert(1)</script>').html.includes('&lt;script&gt;'));
  assert.throws(() => safeUrl('javascript:alert(1)'));
  assert.throws(() => safeUrl('//evil.example'));
  assert.throws(() => safeUrl('source:Unknown/private'));
  assert.throws(() => safeUrl('source:Coconut/../secret'));
  assert.throws(() => renderMarkdown('# duplicate title'));
  const rendered = renderMarkdown('## Same\n\n## Same\n\nText.');
  assert.deepEqual(rendered.headings.map(heading => heading.id), ['same', 'same-1']);
  assert.equal(safeUrl('/auth/'), '/auth/');
  assert.match(safeUrl('source:Coconut/src/app/(tabs)/index.tsx'), /%28|[(]/);
});

test('search index covers every chapter and useful technical terms', async () => {
  const index = JSON.parse(await readFile(path.join(out, 'search-index.json'), 'utf8'));
  assert.equal(index.length, pages.length);
  for (const term of ['planWeek', 'PKCE', 'remainingForBudget', 'data_contexts']) {
    assert.ok(index.some(entry => entry.text.includes(term)), term);
  }
  for (const entry of index) assert.ok(pages.some(page => page.url === entry.url));
});

test('custom domain, static routing and runtime isolation are prepared', async () => {
  assert.equal((await readFile(path.join(out, 'CNAME'), 'utf8')).trim(), 'wiki.seedworkslab.de');
  assert.equal(await readFile(path.join(out, '.nojekyll'), 'utf8'), '');
  const sitemap = await readFile(path.join(out, 'sitemap.xml'), 'utf8');
  for (const page of pages) assert.ok(sitemap.includes(`${origin}${page.url}`));
  for (const file of htmlPages) {
    const html = await readFile(file, 'utf8');
    assert.ok(html.includes("connect-src 'self'"));
    assert.equal(/<script[^>]+\bsrc="https?:/.test(html), false);
    assert.equal(/<link[^>]+rel="stylesheet"[^>]+href="https?:/.test(html), false);
    assert.equal(/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/.test(html), false);
  }
  const js = await readFile(path.join(root, 'assets/wiki.js'), 'utf8');
  assert.ok(!js.includes('innerHTML'));
  assert.ok(!js.includes('localStorage'));
});

test('generated artifact contains no source dumps, credential files or dependency tree', async () => {
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      assert.ok(!['node_modules', '.git', '.env', 'supabase', 'content'].includes(entry.name), entry.name);
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(file);
      else {
        assert.ok(!/\.(sql|tsx?|sqlite|db)$/.test(entry.name), file);
        const text = await readFile(file, 'utf8');
        assert.ok(!/sb_(?:secret|publishable)_[A-Za-z0-9]{15,}/.test(text), file);
        assert.ok(!/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]+\./.test(text), file);
      }
    }
  }
  await walk(out);
});

test('header and favicon use the exact official SeedWorks sprout asset', async () => {
  const icon = await readFile(path.join(out, 'assets/seedworks.svg'));
  // SHA-256 of the website's assets/icons/seedworks.svg at the brand review.
  assert.equal(createHash('sha256').update(icon).digest('hex'), 'df215fd08d7f3d3c8d3c7c34addb7717a2b6e00baf77ee4725ce2d55584b0648');
  for (const file of htmlPages) {
    const html = await readFile(file, 'utf8');
    assert.ok(html.includes('rel="icon" href="/assets/seedworks.svg"'));
    assert.ok(html.includes('<img src="/assets/seedworks.svg" width="34" height="34"'));
    assert.ok(!html.includes('/assets/seed.svg'));
  }
});

test('studio ownership and centralized infrastructure remain distinct from local app workflows', async () => {
  const home = await readFile(path.join(root, 'content/index.md'), 'utf8');
  const architecture = await readFile(path.join(root, 'content/architecture.md'), 'utf8');
  assert.ok(home.includes('Seedworks Labs is the software studio'));
  assert.ok(home.includes('one centralized ecosystem'));
  assert.ok(home.includes("privacy and control in the user's hands"));
  assert.ok(architecture.includes('one centralized Supabase project/database'));
  assert.ok(!home.includes('collection of independent applications'));
  for (const file of htmlPages) {
    const html = await readFile(file, 'utf8');
    assert.ok(html.includes('Seedworks Labs Wiki'), file);
    assert.ok(!html.includes('SeedWorks Wiki'), file);
  }
});
