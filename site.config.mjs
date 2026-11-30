export const origin = 'https://wiki.seedworkslab.de';
export const reviewed = '2026-11-29';
export const groups = [
  { title: 'Start here', pages: [
    ['index', 'Engineering handbook', 'The technical reference for Seedworks Labs, its products and their centralized ecosystem.'],
    ['architecture', 'Ecosystem architecture', 'Origins, repositories, data ownership and trust boundaries.'],
  ] },
  { title: 'Coconut', pages: [
    ['coconut', 'Overview & code map', 'Trace the budgeting app from routes to repositories and services.'],
    ['coconut/finance', 'Budgeting & month lifecycle', 'Allowance, fixed expenses, subscriptions, reserve and month closing.'],
    ['coconut/data', 'Storage & data model', 'SQLite tables, migrations, identities, backups and platform variants.'],
    ['coconut/sharing', 'Shared Spaces', 'Splits, balances, reports and derived personal transactions.'],
    ['coconut/sync', 'Cloud sync & hosted web', 'Outbox, pull application, repair sync and account-bound browser caches.'],
    ['coconut/files', 'File & export inventory', 'Source modules and named exports, grouped by implementation layer.'],
  ] },
  { title: 'Banana', pages: [
    ['banana', 'Overview & code map', 'Trace the meal planner, recipes, pantry and shopping workflow.'],
    ['banana/planning', 'Planning & shopping', 'Deterministic ranking, recipe rotation, batches, units and price limitations.'],
    ['banana/integrations', 'AI, dictation & deals', 'Transport boundaries, validated candidates, local audio and retailer caches.'],
    ['banana/data-sync', 'Storage, sync & households', 'UUID payloads, timestamp conflicts, household identities and local contexts.'],
    ['banana/files', 'File & export inventory', 'Source modules and named exports, grouped by implementation layer.'],
  ] },
  { title: 'Studio & ecosystem', pages: [
    ['website', 'Website implementation', 'Static pages, release feeds, localization and account presentation.'],
    ['auth', 'Authentication & accounts', 'Password sessions, recovery, profile management and deletion.'],
    ['auth/oauth', 'OAuth SSO, end to end', 'PKCE, consent validation, callbacks, refresh and revocation.'],
    ['auth/authorization', 'Authorization boundaries', 'RLS, restrictive OAuth policies, request guards and legacy-session limits.'],
    ['backend', 'Supabase reference', 'Shared platform contracts, app schemas, migrations and regression tests.'],
  ] },
  { title: 'Reference & operations', pages: [
    ['products', 'Other products & coverage', 'Cherry, Grape, Olive and Pomelo documentation scope.'],
    ['development', 'Development & troubleshooting', 'Where to change behavior and how to investigate failures safely.'],
    ['deployment', 'Publish this wiki', 'Local preview, GitHub Pages, DNS, HTTPS and maintenance.'],
    ['sources', 'Source baseline & glossary', 'Review provenance, known documentation drift and shared terminology.'],
  ] },
];
export const pages = groups.flatMap(group => group.pages.map(([id, title, description]) => ({
  id, title, description, group: group.title, url: id === 'index' ? '/' : `/${id}/`,
})));
export const repos = {
  Coconut: 'master', Banana: 'master', Supabase: 'main', 'seedworkslab.github.io': 'main',
};
