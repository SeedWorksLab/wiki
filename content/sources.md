## Review baseline

Documentation was prepared from the local workspace on **29 November 2026**. This identifies what was inspected; it is not a claim that production uses the same revision.

| Repository | HEAD at review | Working-tree qualifications |
| --- | --- | --- |
| Coconut | `81dbf88` · 2026-11-24 | Modified `docs/hosted-web.md` and `.github/workflows/deploy-web.yml` |
| Banana | `7f2b26d` · 2026-11-23 | Clean at initial review |
| seedworkslab.github.io | `ff979a8` · 2026-11-23 | Clean at initial review; subsequent local studio-brand/copy updates prepared alongside the wiki |
| Supabase | `83d66bf` · 2026-11-23 | Modified README/config, untracked Coconut notification and Pomelo migrations/tests |

Source links use the repositories' reviewed branch names (`master` for Coconut/Banana, `main` for website/Supabase), not immutable hashes. They are useful for navigation but can drift after publication.

Some documented local backend files may not yet exist on GitHub. The owner must commit/push them separately if appropriate; this task does not do so.

## Primary evidence

### Coconut

- [App provider and orchestration](source:Coconut/src/data/DataProvider.tsx).
- [Financial models](source:Coconut/src/models/index.ts).
- [Baseline local schema](source:Coconut/src/database/schema.ts) and [local migrations](source:Coconut/src/database/migrations.ts).
- [Forecast implementation](source:Coconut/src/services/forecast-service.ts).
- [Shared expense domain rules](source:Coconut/src/services/shared-expense-service.ts).
- [Sync engine](source:Coconut/src/sync/engine.ts), [serialization](source:Coconut/src/sync/serialize.ts), [pull](source:Coconut/src/sync/pull.ts), [push](source:Coconut/src/sync/push.ts).
- [Hosted OAuth](source:Coconut/src/sync/hosted-oauth.web.ts) and [hosted operations](source:Coconut/docs/hosted-web.md).
- [Complete source-module inventory](/coconut/files/).

### Banana

- [App provider](source:Banana/src/data/DataProvider.tsx), [selectors](source:Banana/src/data/selectors.ts).
- [Models](source:Banana/src/models/index.ts), [schema](source:Banana/src/database/schema.ts), [migrations](source:Banana/src/database/migrations.ts).
- [Planner](source:Banana/src/services/planning-service.ts), [shopping calculation](source:Banana/src/services/shopping-list-service.ts).
- [AI agent](source:Banana/src/ai/agent.ts), [schemas](source:Banana/src/ai/schemas.ts), [retailer registry](source:Banana/src/deals/providers.ts).
- [Sync engine](source:Banana/src/sync/engine.ts), [table allowlist](source:Banana/src/sync/tables.ts), [local contexts](source:Banana/src/database/data-contexts.ts).
- [Complete source-module inventory](/banana/files/).

### Website and backend

- [Account service](source:seedworkslab.github.io/assets/js/account-core.js), [account DOM orchestration](source:seedworkslab.github.io/assets/js/account.js).
- [Consent validation](source:seedworkslab.github.io/assets/js/oauth-core.js), [consent controller](source:seedworkslab.github.io/assets/js/oauth-consent.js).
- [Release normalization](source:seedworkslab.github.io/assets/js/app-page-core.js).
- [Backend contract](source:Supabase/README.md), [OAuth isolation migration](source:Supabase/supabase/migrations/20261121120000_oauth_client_isolation.sql).
- [Household migration](source:Supabase/supabase/migrations/20261118120000_banana_shared_life.sql), [picture migration](source:Supabase/supabase/migrations/20261123120000_seed_profile_pictures.sql).
- [Deletion function](source:Supabase/supabase/functions/delete-account/index.ts).

## Known documentation drift

The public brand is **Seedworks Labs**, the software studio. Earlier source copy may say `SeedWorks`; domains, repository names, API identifiers and the existing SeedWorks Cloud service name remain unchanged. The studio owns one centralized ecosystem and backend; product-local storage and deployment boundaries should not be mistaken for unrelated app ownership.

Older repository READMEs/specification summaries contain statements that should not be copied uncritically:

| Older/general statement | What this wiki verified instead |
| --- | --- |
| Banana schema is only reserved / Banana lacks account sync | Current client engine and migrations implement personal and household sync |
| Retailer support is only Lidl/Hofer/Spar | Current registry also includes Hungarian Lidl, Billa Austria and Aldi Hungary |
| One offer request per retailer refresh | Current provider interface can load sequential same-origin pages after robots retrieval |
| Every local-first build starts without an account | Hosted Coconut explicitly requires verified account bootstrap |
| OAuth `email` scope means email-only database access | Server RLS/client guards provide the app boundary; scope alone does not |
| All app sessions are app-scoped | Password/native sessions without `client_id` retain legacy cross-app authority |
| Shopping estimate is a full priced basket | Current service sums attached line prices and tracks unpriced lines |
| Package version equals latest release | Release-specific metadata/artifacts must be inspected independently |

Some READMEs link a `DOMAIN-MIGRATION.md` that was not present in the inspected website directory. This wiki uses the existing hosted-web contract and current source rather than pretending that absent handoff file was reviewed.

## Evidence and verification limits

The wiki was checked as its own static website. No financial/user records, SQL data dump, credentials or live Supabase rows were used to fill content. App/backend production behavior and real-device integrations were not exercised as part of authoring documentation.

An implementation explanation is not a guarantee of complete testing, audit certification, flawless conflict resolution or deployed policy correctness. Source/tests and operational acceptance remain the authority for those questions.

## Glossary

| Term | Meaning here |
| --- | --- |
| Local-first | Durable local data supports useful core workflows without a successful network request |
| Source of truth | The authoritative underlying record, rather than a derived display/cache |
| Repository | A named SQL access module; also, separately, a Git project—context matters |
| Service | A domain calculation module; some historical service folders also contain platform effects |
| Provider | React context orchestration, or an external transport implementation, depending on folder |
| UUID | Portable row identity; not an access capability |
| Outbox | Locally queued changes to transport |
| Tombstone | A deletion record retained so another device learns about removal |
| Watermark | A successful-sync boundary used for incremental queries |
| Natural key | Domain uniqueness, such as a week start or store ID, alongside UUID identity |
| Mirror | A derived personal transaction linked to an authoritative shared expense |
| Data identity | Banana's personal or household dataset owner namespace |
| PKCE | Proof Key for Code Exchange; binds code redemption to the initiating client's verifier |
| State | Random OAuth transaction binding checked on callback |
| RLS | PostgreSQL row-level security rules for records |
| Restrictive policy | An RLS constraint ANDed with the allowed policy result |
| Security definer | A function executing under its owner's privileges; requires careful independent checks |
| Publishable key | Public project/API configuration, not an administrator secret |
| Service role | Privileged server credential that must never ship in clients |
| Origin | Scheme + hostname + port; browser storage/security boundary |
| OPFS / VFS | Browser-private filesystem / SQLite's filesystem interface |
| CAS | Compare-and-swap: write accepted only at the expected current revision |
