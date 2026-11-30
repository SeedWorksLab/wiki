## Coverage is deliberate

Seedworks Labs develops the products below as one software studio. They belong to a centralized ecosystem, with shared account/backend infrastructure and focused, user-controlled application workflows. This page tracks documentation coverage, not separate studio ownership.

This first pass fully expands Coconut, Banana and the core website/auth/backend chapters. Other product names remain part of the ecosystem map, but are not presented as fully documented implementations.

| Product | Local source at review | Documentation state |
| --- | --- | --- |
| Coconut | Present | [Detailed reference](/coconut/), storage, finance, sharing and sync |
| Banana | Present | [Detailed reference](/banana/), planning, integrations and household sync |
| Cherry | Present | Full architecture/file/function review pending |
| Grape | Present | Full architecture/file/function review pending |
| Olive | No `Olive/` repository in this workspace | Source needed before implementation claims |
| Pomelo | Present | Full product review pending; newer local backend contract summarized below |

## Cherry

Cherry is a Seedworks Labs product with its own source repository and product page on the studio's website. A reserved `cherry` Supabase schema does not establish that the current product implements cloud sync. This pass does not infer its runtime architecture or shipped features from a marketing name.

For a later chapter, review its own instructions/specification, routes, provider, database migrations, business logic, network paths, release configuration and tests.

## Grape

Grape is another Seedworks Labs product, maintained in its own repository with a product page on the studio's website. Website availability text and release availability are separate from the presence of application source.

A later chapter should verify implementation from that repository rather than assume it shares every Coconut/Banana feature simply because it uses some of the same tools.

## Olive

No Olive source repository was present in the inspected workspace. Olive is included because it is part of the requested product set. This wiki intentionally does not invent an architecture, backend schema, release state or feature list.

## Pomelo

Pomelo source is present, and the backend working tree contains a new private note-sync migration. The [backend chapter](/backend/) explains its revision-based RPC surface and the important distinction from timestamp-based Coconut/Banana synchronization.

That migration was untracked locally at review, so neither public source availability nor production deployment is asserted. Full Pomelo UI, note model, offline merge/conflict behavior and file/function documentation remain a separate review.

## What a complete new product chapter should contain

1. Product purpose, supported platforms and offline/account requirements.
2. Entry points and route map.
3. Stored entities, relationships, migrations and derived state.
4. Feature-to-function/file map with source links.
5. End-to-end mutation and network flows.
6. Identity, authorization, sharing and deletion semantics.
7. Failure/recovery behavior, local test commands and real-device gaps.
8. A source baseline distinguishing inspected local work from releases/deployment.

This is also the maintenance standard for the currently documented apps.
