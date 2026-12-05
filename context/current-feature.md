# Current Feature: Auth Phase 2 — Email/Password Credentials Provider

## Status

In Progress

## Goals

- Add a Credentials (email/password) provider alongside GitHub, using the split-config pattern:
  - `src/auth.config.ts` — Credentials provider with an `authorize: () => null` placeholder (edge-safe)
  - `src/auth.ts` — override the Credentials provider with real bcryptjs validation against `User.password`
- `POST /api/auth/register` route:
  - Accepts `name`, `email`, `password`, `confirmPassword`
  - Validates that the passwords match
  - Rejects an email that already exists
  - Hashes the password with bcryptjs and creates the user
  - Returns a success/error response
- Email/password sign-in works from NextAuth's default `/api/auth/signin` page and redirects to `/dashboard`
- GitHub OAuth keeps working

## Notes

- `User.password` already exists (added by the `add_user_password` migration during Seed Data), so no migration should be needed — confirm before starting
- `bcryptjs` is already installed
- Coding standards say to validate inputs with Zod, but `zod` isn't installed yet
- Testing:
  1. Register via curl:
     ```bash
     curl -X POST http://localhost:3000/api/auth/register \
       -H "Content-Type: application/json" \
       -d '{"name":"Test","email":"test@test.com","password":"password123","confirmPassword":"password123"}'
     ```
  2. Go to `/api/auth/signin`
  3. Sign in with email/password
  4. Verify redirect to `/dashboard`
  5. Verify GitHub OAuth still works
- Reference: https://authjs.dev/getting-started/authentication/credentials
- Spec: @context/features/auth-phase-2-spec.md

## History

<!-- Keep this updated. Earliest to latest -->

- Project setup and boilerplate cleanup
- Initial Next.js setup
- Dashboard UI Phase 1: ShadCN UI init, /dashboard route with dark mode by default, top bar (search, New Collection, New Item), and sidebar/main placeholders
- Dashboard UI Phase 2: collapsible sidebar with type links, favorite/recent collections, and user avatar footer; sidebar toggle lives above "Types" (desktop collapse to icon rail) with a mobile-only trigger to the left of the logo that opens/closes the drawer
- Dashboard UI Phase 3: main dashboard content — colored stats cards (items, collections, favorite items, favorite collections), recent collections grid, pinned items, and 10 most recent items
- Prisma + Neon PostgreSQL Setup: Prisma 7 schema (User, Account, Session, VerificationToken, ItemType, Item, Collection, ItemCollection, Tag, ItemTag) with driver adapters (`@prisma/adapter-pg`), `prisma7.config.ts`, client singleton in `src/lib/prisma.ts`, and initial migration applied to the Neon dev branch via `prisma migrate dev` (never `db push`)
- Seed Data: added `User.password` field via migration (`add_user_password`) since NextAuth credentials storage didn't exist yet; `prisma/seed.ts` upserts the demo user (benmorgiewicz@gmail.com, bcrypt-hashed password) and 7 system item types, and does a delete-and-recreate pass for the demo user's 5 collections and 18 items per @context/features/seed-spec.md; wired up via `migrations.seed` in `prisma7.config.ts` and `npm run db:seed`
- Dashboard Collections — Real Data: new `src/lib/db/collections.ts` (`getRecentCollections`, `getCollectionStats`, React `cache`-wrapped; resolves the seeded demo user by email until NextAuth lands); `RecentCollections` + `StatsCards` are now async server components reading from Neon via Prisma; `CollectionCard` takes a `CollectionCardData` shape with `itemCount`, distinct `types` (most-used first), and `dominantColor` for the left border; `/dashboard` set to `force-dynamic`. Sidebar and Pinned/Recent Items still on mock data; items under collection cards deferred. Spec: @context/features/dashboard-collections-spec.md
- Dashboard Items — Real Data: new `src/lib/db/items.ts` (`getPinnedItems`, `getRecentItems`, `getItemStats`, `formatItemDate`, React `cache`-wrapped) returning plain `Item`/`ItemType`/`ItemTag` view types with `itemType` + `tags` pre-resolved; shared demo-user resolver extracted to `src/lib/db/user.ts` (`getCurrentUserId`) and reused by `collections.ts`. `PinnedItems` + `RecentItems` are now async server components reading from Neon; `ItemRow` takes the new `Item` shape; `StatsCards` item + favorite-item counts come from `getItemStats()`. Removed the now-unused `src/lib/dashboard-data.ts`. Sidebar still on mock data; items nested under collection cards still deferred. Spec: @context/features/dashboard-items-spec.md
- Stats & Sidebar — Real Data: `StatsCards` was already reading from the DB (no change needed there). Added `getItemTypesWithCounts` to `src/lib/db/items.ts` and `itemTypeSlug` to `src/lib/icon-map.ts` (kept out of `db/items.ts` so the client-side sidebar doesn't pull in server-only Prisma code); refactored `src/lib/db/collections.ts` to share fetch/mapping logic between `getRecentCollections` and the new `getSidebarCollections`. Sidebar is now a server component (`dashboard-sidebar.tsx`, async, fetches types + collections) rendering a new client `SidebarShell` (holds the collapse/mobile `useSidebar` state) which renders `SidebarContent` (now prop-driven instead of reading `mock-data`) twice for desktop/mobile. Sidebar shows real item types with icons + per-user counts linking to `/items/[typename]`, real favorite collections (star icon) and recent collections (colored circle = most-used item type's color), and a "View all collections" link to `/collections`. User avatar footer still reads `currentUser` from `mock-data.ts` (no auth/session yet — out of scope). Spec: @context/features/stats-sidebar-spec.md
- Add Pro Badge to Sidebar: added the ShadCN `Badge` component (`src/components/ui/badge.tsx`) and a small `isProType()` check in `sidebar-content.tsx` that shows a subtle, uppercase "PRO" badge (outline variant, `text-amber-500`, matching the favorites star color) next to the File and Image item-type links. Spec: @context/features/add-pro-badge-sidebar.md
- Dashboard Header Accessibility & Deduplicated Collections Fetch (from code-scanner review): added `aria-label`s to the "New Collection" / "New Item" header buttons (their text is `hidden` below `sm`) and to the search input in `dashboard-header.tsx`. In `src/lib/db/collections.ts`, removed `fetchCollectionCards`; `getSidebarCollections` (React `cache`-wrapped) now owns the single `collection.findMany`, and `getRecentCollections(limit)` slices its result, so `/dashboard` runs one collections query instead of two. SQL-aggregation rewrite and composite indexes deferred.
- Auth Phase 1 — NextAuth + GitHub Provider: installed `next-auth@5.0.0-beta.32` and `@auth/prisma-adapter`. Split config for edge compatibility: `src/auth.config.ts` (GitHub provider only, no adapter) and `src/auth.ts` (Prisma adapter on the existing `src/lib/prisma.ts` client, `session: { strategy: "jwt" }`, `session` callback copies `token.sub` to `session.user.id`). `src/app/api/auth/[...nextauth]/route.ts` exports `GET`/`POST` from `handlers`. `src/proxy.ts` (`export const proxy = auth(...)`, matcher `/dashboard/:path*`) redirects unauthenticated requests to NextAuth's default `/api/auth/signin` with a `callbackUrl`. `src/types/next-auth.d.ts` adds `user.id` to `Session`. GitHub sign-in hit `OAuthAccountNotLinked` because the seeded demo user shared the GitHub email, so the demo user is now `demouser@devstash.io` (seed, `src/lib/db/user.ts`, `scripts/test-db.ts`, and the existing dev-branch row renamed in place). Added `AUTH_*` vars to `.env.example` and ignored `/.playwright-mcp`. Dashboard data still resolves the demo user via `getCurrentUserId` — switching it to the session user is deferred. Spec: @context/features/auth-phase-1-spec.md
