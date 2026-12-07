# Rendering Strategy & ISR Plan

**Date**: November 30, 2026
**App**: Bolao v3 - Soccer Betting Groups
**Related**: [PERFORMANCE_PLAN.md](PERFORMANCE_PLAN.md) — this plan shares its API-caching step (Phase 2 below ↔ that plan's Step 4) and extends it with the rendering-mode changes needed to make public pages static/ISR.

## Executive Summary

bolao.io is a Next.js 16 App Router app rendered as **React Server Components with client islands** — effectively per-request **dynamic SSR**, not a CSR SPA. The whole site is forced into dynamic rendering by a single call: the shared `<Header>` runs Clerk's server-side `await auth()` in the root layout, which taints every route — including public marketing and news pages that hold no per-user data.

The unlock is to move that auth read out of the global server render. Once done, the public surface (marketing, news, signed-out home shell) becomes eligible for static generation / ISR, while `/bolao/*` and `/admin/*` correctly stay dynamic.

**Expected outcome:**

- Marketing pages (`/about`, `/faq`, `/terms`, `/privacy`) fully static
- `/news` and `/news/[uid]` static/ISR, refreshed on publish via the existing `prismic` tag
- Signed-out home served as a prerendered shell with a streamed per-user hole
- api-football data served from the Next.js data cache instead of hitting Rapid API per request
- `/bolao/*` and `/admin/*` unchanged (per-user dynamic, as they should be)

## Current State (as of this audit)

| Area | How it renders today | Why |
| --- | --- | --- |
| All routes | Dynamic SSR | `await auth()` in `app/components/header.tsx:10` (root layout); also conditional `auth()` in `app/layout.tsx:116` |
| Home `/` | Dynamic, `revalidate = 300` | `app/page.tsx:15` sets revalidate, but `currentUser()` keeps it dynamic |
| Marketing pages | Dynamic | Only use `getTranslations`; dynamic solely because of the layout |
| News `/news`, `/news/[uid]` | Dynamic | Prismic data is cached in prod (`force-cache` + `tags: ["prismic"]`), but the page render is tainted by the layout; no `generateStaticParams` |
| `/bolao/*`, `/admin/*` | Dynamic (correct) | Protected in `proxy.ts`; call `currentUser()` for per-user data |
| api-football fetches | Uncached | The 4 `fetch` calls in `app/lib/data.ts` pass no `cache`/`next` options → uncached by default in Next 15/16 |

Client components (`"use client"`, ~39 files) are interactivity islands only (forms, Recharts stats, header nav, theme) — there is no client-rendered app shell.

## Implementation Steps

### Phase 0 — Get server `auth()` out of the global shell (the unlock)

`app/components/header.tsx:10` calls `await auth()` purely to compute a boolean, passed as `isSignedIn={Boolean(userId)}` to `HeaderNavigation`. Because `<Header>` is in the root layout, this one call forces every page dynamic.

**Action:**

1. Remove the server `auth()` from `Header`. Decide signed-in vs signed-out on the **client** in `HeaderNavigation` using Clerk's `<SignedIn>` / `<SignedOut>` (or `useAuth()`), which do not taint the server render. The nav swap is presentational and loses nothing by being client-side.
2. Do the same for the `pushAlertTestUserId ? await auth() : …` branch in `app/layout.tsx:116` — move the pilot into a small client component or a `<Suspense>` boundary.

**Alternative to evaluate first — Partial Prerendering (PPR):** Next 16 may support PPR, which prerenders a static shell and streams the dynamic header "hole," getting the win without changing the auth logic. Before relying on it, confirm support/stability in the installed version (`node_modules/next/dist/docs/`, per AGENTS.md). If PPR is solid it can replace Phase 0; otherwise do Phase 0.

**Verify:** `yarn build` and read the route table — public routes should flip from `ƒ (Dynamic)` to `○ (Static)` / `◐ (PPR)`.

### Phase 1 — Static marketing pages (free once Phase 0 lands)

`/about`, `/faq`, `/terms`, `/privacy` use only `getTranslations` → pure SSG with no change beyond Phase 0. `/contact` has a client form + server action; the shell goes static and the action still runs on demand.

**Verify:** confirm these show as `○ Static` in the build output.

### Phase 2 — Cache the api-football data (biggest perf + cost win)

> Shared with PERFORMANCE_PLAN.md Step 4, still open. This benefits even dynamic pages, so it can ship independently of Phase 0.

The four Rapid API fetches in `app/lib/data.ts` — `fetchLeague` (~L211), `fetchRounds` (~L254), `fetchFixtures` (~L297), `fetchStandings` (~L383) — pass no cache options, so they hit the paid API on nearly every request. This data is shared across users and changes slowly. Add `next` options tiered by volatility:

```ts
// slow-moving: leagues, standings
const requestOptions = {
  method: "GET",
  headers: myHeaders,
  next: { revalidate: 3600, tags: ["football-standings"] },
}

// faster-moving: rounds, fixtures (scores)
next: { revalidate: 300, tags: ["football-fixtures"] }
```

Pair the tags with on-demand `revalidateTag(...)` for forced refreshes during live games (same pattern the Prismic `/api/revalidate` route already uses; see PERFORMANCE_PLAN.md Step 10).

### Phase 3 — ISR for news

News is public Prismic content. The data layer already does the right thing in prod (`force-cache` + `tags: ["prismic"]`, revalidated by `POST /api/revalidate`). Remaining gap: the pages render dynamically.

**Action:** after Phase 0, add `generateStaticParams` to `app/news/[uid]/page.tsx` enumerating published UIDs so posts are prerendered; let the existing tag revalidation keep them fresh. `/news` (the list) goes static/ISR too.

### Phase 4 — The signed-out home

`app/page.tsx` already sets `revalidate = 300` but stays dynamic because it awaits `currentUser()`. Split it:

- **Static/ISR shell:** hero, "how it works", features, CTA, and `<Championships>` (its data is cached by Phase 2).
- **Dynamic hole:** the personalized greeting + `<SignedInHome>`, already wrapped in `<Suspense>`. Move the `currentUser()` branch below a Suspense boundary (or into a client component) so the marketing shell prerenders and only the per-user slice streams.

If PPR is adopted in Phase 0, this split falls out naturally.

## Out of Scope

- `/bolao/*` and `/admin/*` stay dynamic — they are genuinely per-user, and ISR does not apply. Cache their underlying shared data via Phase 2 instead.

## Verification Checklist

- [ ] `yarn build`: marketing + news routes show `○ Static` / `◐ PPR`, not `ƒ Dynamic`
- [ ] `yarn build`: `/bolao/*` and `/admin/*` still `ƒ Dynamic`
- [ ] Signed-out `/` serves a prerendered shell; per-user section streams in
- [ ] Network tab: api-football responses served from cache on repeat loads
- [ ] Publish a Prismic post → `POST /api/revalidate` → `/news` and `/news/[uid]` reflect it
- [ ] Clerk auth still correct in the header (signed-in vs signed-out) after moving it client-side
- [ ] `yarn lint` and `yarn test` pass

## Key Decisions

- **Move the auth read client-side, keep auth itself dynamic** — security-sensitive auth stays fresh; only the header's presentational signed-in/out branch moves to the client, which is what frees public pages for static/ISR. (Refines PERFORMANCE_PLAN.md's "Keep Clerk calls dynamic.")
- **Prefer PPR if the installed Next 16 supports it stably** — it achieves the same result with less refactoring than Phase 0.
- **API caching can ship first** — Phase 2 is independent of the rendering changes and already delivers most of the cost/latency win.
