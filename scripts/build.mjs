import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { Marked } from 'marked';
import { origin, reviewed, groups, pages, repos } from '../site.config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
export const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
export function sourceUrl(value) {
  const [repo, ...parts] = value.slice(7).split('/');
  if (!repos[repo] || !parts.length || parts.some(part => part === '..')) throw new Error(`Invalid source: ${value}`);
  return `https://github.com/SeedWorksLab/${repo}/blob/${repos[repo]}/${parts.map(encodeURIComponent).join('/')}`;
}
export function safeUrl(href) {
  if (href.startsWith('source:')) return sourceUrl(href);
  if (/^(https:\/\/|\/(?!\/)|#)/.test(href)) return href;
  throw new Error(`Unsupported link: ${href}`);
}
export function renderMarkdown(markdown) {
  const headings = [];
  const used = new Map();
  const marked = new Marked({
    gfm: true,
    renderer: {
      html({ text }) { return escape(text); },
      heading({ tokens, depth, text }) {
        if (depth === 1) throw new Error('Page titles belong in site.config.mjs; start content at H2.');
        const base = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const count = used.get(base) || 0;
        used.set(base, count + 1);
        const id = count ? `${base}-${count}` : base;
        if (depth <= 3) headings.push({ id, text: text.replace(/[`*]/g, ''), depth });
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${depth}>`;
      },
      link({ href, tokens }) {
        const url = safeUrl(href);
        return `<a href="${escape(url)}"${href.startsWith('source:') ? ' class="source-link"' : ''}>${this.parser.parseInline(tokens)}</a>`;
      },
      image() { throw new Error('Remote images are not supported.'); },
    },
  });
  return { html: marked.parse(markdown), headings };
}

function shell(page, body, headings = []) {
  const index = pages.indexOf(page);
  const nav = groups.map(group => `<section class="nav-group"><h2>${escape(group.title)}</h2>${group.pages.map(([id, title]) => {
    const item = pages.find(p => p.id === id);
    return `<a href="${item.url}"${page.id === id ? ' aria-current="page"' : ''}>${escape(title)}</a>`;
  }).join('')}</section>`).join('');
  const toc = headings.map(h => `<a class="level-${h.depth}" href="#${h.id}">${escape(h.text)}</a>`).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${escape(page.description)}"><meta name="color-scheme" content="light dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'">
<meta name="referrer" content="no-referrer"><title>${escape(page.title)} · Seedworks Labs Wiki</title>
<link rel="canonical" href="${origin}${page.url}"><link rel="icon" href="/assets/seedworks.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/wiki.css"><script src="/assets/wiki.js" defer></script></head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="header"><a class="brand" href="/" aria-label="Seedworks Labs Wiki home"><img src="/assets/seedworks.svg" width="34" height="34" alt="">Seedworks Labs <span>Wiki</span></a>
<span class="header-label">The engineering reference</span><a class="site-link" href="https://seedworkslab.de">Studio website ↗</a>
<button id="menu-toggle" aria-expanded="false" aria-controls="sidebar" class="menu-button">Navigation</button></header>
<div class="layout"><aside id="sidebar" class="sidebar"><a class="search-shortcut" href="/search/">Search the wiki <kbd>/</kbd></a><nav aria-label="Documentation">${nav}</nav>
<p class="nav-foot">Source review · ${reviewed}<br>No accounts. No analytics.</p></aside>
<main id="main" tabindex="-1"><div class="eyebrow">${escape(page.group)}</div><h1>${escape(page.title)}</h1><p class="lead">${escape(page.description)}</p>
<div class="page-meta">Engineering documentation <span>•</span> Reviewed ${reviewed}</div>
${body}<nav class="page-nav" aria-label="Adjacent pages">${index > 0 ? `<a href="${pages[index-1].url}">← ${escape(pages[index-1].title)}</a>` : '<span></span>'}${index >= 0 && index < pages.length-1 ? `<a href="${pages[index+1].url}">${escape(pages[index+1].title)} →</a>` : ''}</nav>
<footer>Seedworks Labs Wiki · One studio. Focused products. User privacy and control.<br><a href="/sources/">Source baseline</a> · <a href="/deployment/">Maintain this wiki</a></footer></main>
<aside class="toc"><p>ON THIS PAGE</p><nav aria-label="On this page">${toc}</nav><a class="top-link" href="#main">Back to top ↑</a></aside></div></body></html>`;
}

export async function build() {
  // dist is exclusively generated output; do not retain removed chapters/assets.
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const search = [];
  for (const page of pages) {
    const markdown = await readFile(path.join(root, 'content', `${page.id}.md`), 'utf8');
    const { html, headings } = renderMarkdown(markdown);
    const directory = path.join(out, page.id === 'index' ? '' : page.id);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'index.html'), shell(page, `<article>${html}</article>`, headings));
    const text = markdown.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[#`*|>]/g, '').replace(/\s+/g, ' ').trim();
    search.push({ title: page.title, group: page.group, url: page.url, description: page.description, text });
  }
  const searchPage = { id: 'search', url: '/search/', title: 'Search the wiki', group: 'Reference', description: 'Search pages, file paths, functions and architecture notes. Everything stays in your browser.' };
  await mkdir(path.join(out, 'search'), { recursive: true });
  await writeFile(path.join(out, 'search/index.html'), shell(searchPage, `<section aria-label="Wiki search"><label for="search-input">Search term</label><input id="search-input" type="search" placeholder="Try: planWeek, PKCE, reserve…" autocomplete="off"><p id="search-status" role="status">Enter a term to search.</p><div id="search-results"></div><noscript>Search needs JavaScript. All documentation remains available through navigation.</noscript></section>`));
  await writeFile(path.join(out, 'search-index.json'), JSON.stringify(search));
  await writeFile(path.join(out, '404.html'), shell({ id: '404', url: '/404.html', title: 'Page not found', group: 'Reference', description: 'This documentation page does not exist.' }, '<p>Use the navigation or <a href="/search/">search the wiki</a> to find the reference you need.</p>'));
  await cp(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
  await cp(path.join(root, 'CNAME'), path.join(out, 'CNAME'));
  await writeFile(path.join(out, '.nojekyll'), '');
  await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  await writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(page => `<url><loc>${origin}${page.url}</loc></url>`).join('')}</urlset>`);
  console.log(`Built ${pages.length} documentation pages, search and 404 into dist/.`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await build();
