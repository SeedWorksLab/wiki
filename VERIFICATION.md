# Local verification

Reviewed/prepared: 2026-11-29.

- `npm run check`: builds 22 documentation pages plus search/404; all 9 automated suites pass.
- Link checks cover every generated local link, section fragment, stylesheet and script.
- `npm run audit:sources`: 400 distinct source-file references resolve in the sibling repositories.
- `npm run test:browser`: isolated headless Chrome checks desktop/mobile rendering,
  nested direct navigation, local search/results/empty state, menu/Escape,
  dark-mode preference, mobile inventory overflow and no-JavaScript navigation.
  No unexpected external requests or uncaught browser exceptions.
- `npm install --ignore-scripts`: one build-time dependency; npm reported zero vulnerabilities.
- Desktop screenshot was visually reviewed.
- Website branding alignment: byte-identical official sprout SVG in header/favicon;
  source audit checks matching palette, font and radius tokens; browser checks verify
  the website's exact light/dark background colors.

Content: approximately 17,900 words across authored chapters, plus generated
inventories covering 205 Coconut and 171 Banana TypeScript modules.

Studio identity/copy was also updated in the website repository, including
Hungarian/German translations, structured metadata and CSP hashes. Website
tests cover consistent naming, centralized infrastructure and accurate account requirements.

No app runtime source was changed. No emulator/device, real user data, live account,
production database, backend migration or release workflow was exercised.
No commit, push, deployment or DNS change was made.

Pages/DNS/TLS configuration and production-domain acceptance remain for the owner.
Other product architecture chapters remain explicitly outside this first pass.
