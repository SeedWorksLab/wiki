# Seedworks Labs Wiki

Public engineering reference prepared for **https://wiki.seedworkslab.de**.
Seedworks Labs is the software studio behind the products: one centralized
ecosystem and shared backend, with focused apps built for user privacy and control.
Detailed chapters cover Coconut, Banana, the website, accounts/OAuth and Supabase.
Other products have explicit coverage status rather than invented implementation details.

## Preview

Node.js 22+; Python 3 for the local server:

```sh
npm ci
npm run check
npm run preview
```

Open http://localhost:4173. `dist/` is generated and ignored.

## Publish

The included `.github/workflows/pages.yml` builds/tests on PRs and deploys `main`
using GitHub Pages Actions. Configure repository Pages source, the custom domain,
DNS (`wiki` CNAME → `seedworkslab.github.io`) and HTTPS yourself.
No push, domain changes or production deployment were performed while preparing this repository.

Full instructions: [`content/deployment.md`](content/deployment.md).

## Maintain

- Edit `content/**/*.md`; navigation/metadata live in `site.config.mjs`.
- Author H2/H3 sections; the build supplies the page H1.
- Use root-relative internal links and `source:Repo/path` source links.
- `npm run check` builds and validates all pages, local links/fragments and runtime isolation.
- With sibling repositories available, `npm run audit:sources` verifies source paths.
- `npm run inventory` refreshes the static Coconut/Banana file/export inventories.
- `npm run test:browser` optionally checks desktop/mobile/search in installed Chrome
  with a temporary isolated profile (`CHROME_BIN` can select the executable).
- Review provenance and caveats in [`content/sources.md`](content/sources.md).

The standalone build needs no sibling repositories, accounts, tokens or backend access.
Runtime search stays on the wiki origin. No analytics, remote fonts, auth or client framework.

The wiki mirrors the main website's warm Material-inspired palette, typography,
rounded surfaces and pill navigation. `assets/seedworks.svg` is the website's exact
sprout mark, used in the header and favicon. The optional source audit also checks
logo equality and shared light/dark brand tokens against the local website source.

Existing `LICENSE` is preserved. Do not publish private source dumps, financial data,
credentials or environment files with the handbook.
