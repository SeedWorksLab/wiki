## A map before you open the editor

**Seedworks Labs is the software studio behind Coconut, Banana and the other products in this handbook.** The studio develops multiple applications within one centralized ecosystem, with shared accounts and a central Supabase database. Its website introduces the studio and its products; this wiki explains how they work.

Each application focuses on its own useful workflow, with privacy and control in the user's hands. Local-first storage lets supported workflows work individually without requiring another product or a successful cloud connection. Shared infrastructure supports account, sync and collaboration features; it does not make unrelated personal data accessible across products.

This handbook is for technically literate readers who need to understand the implementation before debugging, extending or operating it.

Start with [ecosystem architecture](/architecture/), then follow the relevant product. Each chapter explains user-visible behavior, ownership of data, the functions that implement it, and the connections between layers. Monospace paths are relative to the named repository; **source links** open the corresponding file on GitHub.

> This is a review of local source on **29 November 2026**, not proof that those files are deployed. Some backend changes were uncommitted at review time. See the [source baseline](/sources/) before making production assumptions.

## Choose a reading path

| Your question | Start here | Continue with |
| --- | --- | --- |
| How does budgeting actually work? | [Coconut overview](/coconut/) | [Financial rules](/coconut/finance/), [storage](/coconut/data/) |
| Why is a shared expense in my personal spending? | [Shared Spaces](/coconut/sharing/) | [Sync and mirror reconciliation](/coconut/sync/) |
| How does Banana choose meals? | [Banana overview](/banana/) | [Planner and shopping list](/banana/planning/) |
| What leaves a device? | [AI, dictation and retailers](/banana/integrations/) | [Household sync](/banana/data-sync/) |
| How does one Seed account connect the apps? | [Authentication](/auth/) | [OAuth flow](/auth/oauth/), [authorization](/auth/authorization/) |
| How is the public website assembled? | [Website](/website/) | [Supabase contracts](/backend/) |
| Where do I make a change? | [Development guide](/development/) | Product file maps and source links |
| How do I publish this handbook? | [Wiki deployment](/deployment/) | DNS, Pages and HTTPS checklist |

## What is covered

**Detailed implementation chapters:** Coconut, Banana, the Seedworks Labs website, shared authentication, OAuth authorization and the central Supabase backend.

**Explicitly outside this first documentation pass:** full file/function references for Cherry, Grape, Olive and Pomelo. They remain visible in the [product index](/products/) so missing coverage cannot be mistaken for a missing product.

The wiki itself is public, static and read-only. It does not sign users in, query financial data, connect to Supabase or collect analytics. Its browser search downloads only an index generated from these documentation pages.

## Three principles that explain most of the code

The common foundation belongs to one studio; the product boundaries exist to serve users, not to describe unrelated applications.

1. **Local state is useful without the cloud.** Coconut and Banana write domain data to SQLite; screens render that local data. Cloud synchronization is a separate subsystem. Coconut's production hosted-web build is an important exception to account-free startup: it requires login and an account-bound cache.
2. **Domain rules have named owners.** Repositories perform SQL. Services calculate finances, split expenses, rank meals and aggregate ingredients. React context providers orchestrate those pieces and refresh screen state.
3. **A centralized ecosystem keeps data boundaries explicit.** One Supabase project supports the studio's applications. Supabase Auth identifies a person; app schemas, owner/membership RLS and OAuth client restrictions decide which data a session can access. Collaboration is an explicit product feature, not automatic access to everything under the same login.

## Use this as a reference, not a replacement for code

Read one end-to-end flow first. Then use page search for a function such as `syncNow`, `remainingForBudget`, `planWeek` or `seed_oauth_request_guard`. Function names are deliberately preserved so you can jump from an explanation to the implementation and its tests.

The documentation distinguishes current implementation from design intent and hosted configuration. Where older READMEs disagree with newer code, the discrepancy is called out rather than silently repeated.
