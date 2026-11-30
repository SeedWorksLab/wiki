import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const layers = {
  app: 'Expo Router routes, layouts and screen composition. Follow the provider calls to find state mutations; route files are not independent business-rule APIs.',
  components: 'Reusable UI, forms, charts and lifecycle coordinators. Platform suffixes select implementations at bundle time.',
  data: 'React context orchestration and derived selectors connecting repositories, services and screens.',
  database: 'Local SQLite schema, migration and repository ownership. This is where durable local reads/writes and row mapping belong.',
  models: 'Domain interfaces, input types and enum-like values shared by repositories, services and UI.',
  services: 'Domain rules and calculations, plus explicitly named platform effects such as notifications/installers. Read imports before assuming purity.',
  sync: 'Remote authentication, synchronization, serialization, identity and scheduling. These modules connect local rows to the central backend.',
  ai: 'AI transport, prompts and validated candidate parsing, plus speech-related integration boundaries in Banana.',
  deals: 'Retailer providers, fetching, parsers and ingredient matching. The UI reads persisted offer results.',
  dictation: 'Local speech-engine/model lifecycle. Native implementations and generic fallbacks have different capabilities.',
  config: 'Release, tutorial, repository and environment/build-mode metadata.',
  i18n: 'Translation catalogs, locale context and language types. Catalog constants are data, not callable functions.',
  theme: 'Material theme configuration, semantic tokens, platform font setup and provider hooks.',
  updates: 'Published release-note retrieval, version checks and platform-specific installation.',
  utils: 'Formatting, portable helpers, attachments and backup/restore boundaries. Some utilities intentionally perform I/O.',
};
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(entries.map(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));
  return files.flat().filter(file => /\.(ts|tsx)$/.test(file)).sort();
}
for (const repo of ['Coconut', 'Banana']) {
  const source = path.resolve(root, '..', repo, 'src');
  const files = await walk(source);
  let text = `## How to use this index\n\nThis is a static inventory of **${files.length} TypeScript source modules** in \`${repo}/src/\`, generated from the local working tree on 29 November 2026. It complements the authored architecture/feature chapters; it does not replace their explanations.\n\nClick a file to open its implementation. Named exports are discovery aids, not a stable public SDK. Interfaces/types/constants are included; re-exports and complex declarations may require opening the file. Local helpers are intentionally not advertised as public functions. Large translation catalog values are never copied.\n\n`;
  const groups = new Map();
  for (const file of files) {
    const relative = path.relative(source, file).split(path.sep).join('/');
    const layer = relative.split('/')[0];
    const list = groups.get(layer) || [];
    const code = await readFile(file, 'utf8');
    const exports = [...code.matchAll(/^export\s+(?:declare\s+)?(?:async\s+)?(?:abstract\s+)?(?:function|class|interface|type|const|let|enum)\s+([A-Za-z_$][\w$]*)/gm)].map(match => match[1]);
    if (/^export default\b/m.test(code)) exports.unshift('default');
    const symbols = [...new Set(exports)];
    list.push(`| [\`${relative}\`](source:${repo}/src/${relative}) | ${symbols.length ? symbols.map(name => `\`${name}\``).join(', ') : 'See implementation / re-exports'} |`);
    groups.set(layer, list);
  }
  for (const [layer, rows] of groups) {
    text += `## ${layer}\n\n${layers[layer] || 'Source modules in this implementation layer.'}\n\n| File | Named exports / entry points |\n| --- | --- |\n${rows.join('\n')}\n\n`;
  }
  await writeFile(path.join(root, 'content', repo.toLowerCase(), 'files.md'), text);
  console.log(`${repo}: inventoried ${files.length} source modules.`);
}
