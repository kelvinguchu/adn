# ADN TV News — Rebrand & Recolor Plan

Fork of "Dawan Africa" (Next.js 15 + Payload CMS 3 + MongoDB). This plan converts it
100% to **ADN TV News** branding and swaps the teal color system to an orange/indigo one.
Goal: remove every "Dawan" / "Dawan Africa" / "Dawanpedia" trace so the original owners'
brand is fully replaced.

Decisions locked in (do not re-ask):
- **New brand name:** `ADN TV News` (short: `ADN`). Replace 100% of Dawan text.
- **Dawanpedia:** FULL rename including the DB collection slug (data migration required).
- **Colors:** `#fd5202` (orange) = PRIMARY accent replacing the teal everywhere;
  `#1a166b` (deep indigo) = dark surfaces / headings / footer / hover-dark.

Work in two phases. Run `pnpm run verify` (deps + lint + typecheck + build) after each phase.

---

## Phase 0 — Prep

- No local git repo exists. Before starting, `git init && git add -A && git commit -m "baseline"`
  so the rebrand is reversible.
- The `.env` contains real secrets — do NOT commit it and do not paste values into code.

---

## Phase 1 — Colors (teal → orange/indigo)

Colors are **not centralized** — they are hardcoded inline in ~86 files, mostly as Tailwind
arbitrary values like `bg-[#2aaac6]`, plus some `style={{ color: '#2aaac6' }}` and
`rgba(42,170,198,x)`. Do a global find-and-replace using this exact mapping.

### 1a. Hex replacements (case-insensitive; there are upper/lower variants)

| Old (role)                                   | Count | New       |
|----------------------------------------------|-------|-----------|
| `#2aaac6` — primary teal                      | 494   | `#fd5202` |
| `#2ec6fe` — bright cyan / `themeColor`        | ~3+   | `#fd5202` |
| `#238da1` — dark teal (hover)                 | 16    | `#d64402` |
| `#238ca3` — dark teal (hover)                 | 14    | `#d64402` |
| `#1e90a6` — darker teal                        | 8     | `#c43d02` |
| `#1e88a8`, `#218ba0`, `#2194ac`, `#26a8d1`, `#239ab4`, `#1e293b` — mid/dark teal | few | `#d64402` |
| `#0d6c83` — darkest teal (deep bg/heading)    | few   | `#1a166b` (indigo) |

Rule of thumb: light/primary teal → `#fd5202`; hover/darker teal → `#d64402`/`#c43d02`;
deepest teal used as a dark surface/heading → indigo `#1a166b`.

### 1b. rgb/rgba replacements

Replace `rgba(42, 170, 198, X)` → `rgba(253, 82, 2, X)` (keep each alpha `X` unchanged).
Files include: `src/components/home/FlashNews.tsx`, `MoreNewsList.tsx`, `RecentNewsItem.tsx`,
and `src/styles/audio-player.css` (has `!important` rules).

### 1c. Tailwind utility classes

- `to-teal-50` (1 occurrence) → `to-orange-50`.
- Leave generic article-link blues in `src/app/global.css` (`.article-content a` uses
  `text-blue-600` etc.) — those are body-copy link styles, not brand. Only change if the
  owner wants links on-brand; otherwise keep.

### 1d. Theme-color metadata (do these explicitly)

- `src/app/shared-metadata.ts` → `themeColor: '#2EC6FE'` becomes `'#fd5202'`.
- `public/manifest.json` → `"theme_color": "#2EC6FE"` becomes `"#fd5202"`.

### 1e. Recommended hardening (optional but advised)

The CSS variables in `src/app/global.css` (`:root` / `.dark`) are all neutral grayscale —
brand color never flowed through them, which is why it got scattered. Optionally add
`--brand: #fd5202;` and `--brand-dark: #1a166b;` tokens and a `@theme` mapping so future
color changes are one-line. Not required for this pass; the find/replace above is sufficient.

**Verify 1:** grep must return zero brand-teal hits:
`grep -rniE '#2aaac6|#2ec6fe|#238[dc]a[13]|#1e90a6|rgba\(\s*42\s*,\s*170\s*,\s*198' src public`

---

## Phase 2 — Text/brand rename (Dawan → ADN TV News)

### 2a. Central metadata — `src/app/shared-metadata.ts`
- `name: 'Dawan Africa'` → `'ADN TV News'`
- `description: 'Uncovering the Continent Through Its Own Lens'` →
  placeholder tagline `'Africa\'s Stories, Told Boldly'` (owner can adjust later)
- keywords array: replace `'Dawan Africa'` entry with `'ADN TV News'`; the many `'African …'`
  keywords can stay.
- `authors`, `creator`, `publisher` `'Dawan Africa'` → `'ADN TV News'`
- `twitter.creator` / `twitter.site` `@dawanafrica` → placeholder `@adntvnews`

### 2b. Social handles & email domains (grep the whole repo)
- `@dawanafrica` → `@adntvnews` (found in `layout.tsx`, country pages `dj/er/et/ke/so/page.tsx`,
  `page.tsx`, `shared-metadata.ts`)
- `@dawan.africa` (email domain, e.g. `info@dawan.africa`) → placeholder `@adntvnews.com`.
  Found in: `layout.tsx`, `api/newsletter/subscribe/route.ts`,
  `api/newsletter/unsubscribe/route.ts`, `maintenance/page.tsx`, `rss/[category]/route.ts`,
  `collections/NewsletterCampaigns.ts`.

### 2c. Manifest & misc
- `public/manifest.json`: `name`, `short_name`, `description` → `ADN TV News`.
- `README.md`: `## Dawan Africa` → `## ADN TV News`.
- `src/app/maintenance/page.tsx`: `alt="Dawan Africa"` → `alt="ADN TV News"`.
- `package.json`: `"name": "dawan_africa"` → `"adn_tv_news"`; update `description`.

### 2d. Email templates (`src/templates/`)
`forgot-password-email.ts`, `verification-email.ts`, `welcome-email.ts`,
`newsletter-campaign-email.ts` — replace brand name, any teal hex (Phase 1 covers hex),
sender name, and footer links/handles.

### 2e. Logos & images
`public/logos/` already contains the new **ADN** logos (`ADN-Primary-Logo-Vertical.png`, etc.).
- `public/logo.png` is referenced ~20× (OG images, layout, RSS, maintenance, siteConfig).
  Replace the file `public/logo.png` with the appropriate ADN logo (likely a 1200×630 OG
  version) so all references pick it up automatically. Verify OG image dimensions still 1200×630.
- Check `public/icon512_*.png` (PWA icons in manifest) and favicon — regenerate from ADN logo.
- Audit `public/country_logos/` and any other Dawan-branded imagery.

### 2f. Delete old owner's migration scripts (old code)
`scripts/copy-dawan-blog-content.mjs` and `scripts/copy-dawan-uploadthing-media.mjs` are
one-time data-copy scripts from the original repo (use `DAWAN_DATABASE_URI`). Delete both,
and remove `DAWAN_DATABASE_URI` from `.env`. Confirm nothing else imports them.

**Verify 2:** `grep -rniE 'dawan' src public *.md *.json` returns zero (except Phase 3 items
handled next).

---

## Phase 3 — "Dawanpedia" full rename (wiki feature) — HIGHER RISK

New feature name: **ADNpedia** (label), slug `adnpediaEntries`, route param `[adnpedia]`.
This touches the DB collection name, so it needs a data migration + type regeneration.

### 3a. Code identifiers
- `src/collections/DawanpediaEntries.ts`:
  - `const DAWANPEDIA_SLUG = 'dawanpediaEntries'` → `const ADNPEDIA_SLUG = 'adnpediaEntries'`
  - `labels.singular/plural` → `'ADNpedia Entry'` / `'ADNpedia Entries'`
  - rename the file → `AdnpediaEntries.ts` and the exported const `DawanpediaEntries` →
    `AdnpediaEntries`; update its import/registration in `src/payload.config.ts`.
- Rename directories & files:
  - `src/blocks/dawanpedia/` → `src/blocks/adnpedia/`
  - `src/collections/dawanpedia/` → `src/collections/adnpedia/`
  - `src/components/dawanpedia/` → `src/components/adnpedia/`
  - `src/lib/dawanpedia.ts` → `src/lib/adnpedia.ts`; `src/lib/dawanpedia-metadata.ts` → `adnpedia-metadata.ts`
  - Route `src/app/(frontend)/dp/[dawanpedia]/` → `src/app/(frontend)/ap/[adnpedia]/`.
    Rename BOTH the `dp` folder (`dp` = "dawan pedia") → `ap` ("adn pedia") AND the
    `[dawanpedia]` param folder → `[adnpedia]`. Grep for any hardcoded `/dp/` link strings
    in components/metadata/sitemaps and update them to `/ap/`.
- Find/replace all identifiers repo-wide: `Dawanpedia`→`Adnpedia`, `dawanpedia`→`adnpedia`,
  `DawanpediaEntries`→`AdnpediaEntries`, `dawanpediaEntries`→`adnpediaEntries` (this covers
  blocks like `dawanpediaTimeline`→`adnpediaTimeline`, `dawanpediaCallout`, etc., and the
  `relationTo: 'dawanpediaEntries'` references).
- Update all import paths broken by the directory renames.

### 3b. Regenerate Payload types
`src/payload-types.ts` contains 14 `dawanpedia` references — DO NOT hand-edit. After the
collection rename, run `pnpm run generate:types` and `pnpm run generate:importmap`.

### 3c. MongoDB data migration
The Payload collection slug maps to a Mongo collection name. Renaming `dawanpediaEntries` →
`adnpediaEntries` orphans existing data. Before/at deploy:
- Rename the collection: in mongosh → `db.dawanpediaentries.renameCollection('adnpediaentries')`
  (Payload lowercases/pluralizes; confirm the actual existing collection name first with
  `db.getCollectionNames()`).
- Update any relationship references stored in other collections that point to
  `dawanpediaEntries` (search documents for the old `relationTo` value if stored).
- If the source DB has no ADNpedia data yet, this is a no-op — just confirm.
- Write this as a small script or documented mongosh steps; run against a backup first.

**Verify 3:** `grep -rniE 'dawan' .` (excluding `node_modules`, `.next`, `pnpm-lock.yaml`,
`.git`) returns zero. Then `pnpm run verify` passes and the `/dp/[adnpedia]` page renders.

---

## Final acceptance checklist
- [ ] Zero `dawan`/`dawanpedia`/teal-hex matches in `src`, `public`, root config, README.
- [ ] `pnpm run verify` green (deps, lint, typecheck, build).
- [ ] Home, article, podcasts, ADNpedia entry pages render with orange/indigo, no teal.
- [ ] OG/Twitter card + favicon + PWA icons show ADN logo; manifest name = ADN TV News.
- [ ] Emails (welcome/verify/reset/newsletter) show ADN branding & correct sender/domain.
- [ ] ADNpedia entries load from renamed Mongo collection; relationships intact.

## Placeholders (approved — owner can fine-tune post-launch)
1. Tagline: `Africa's Stories, Told Boldly` (replaces "Uncovering the Continent Through Its Own Lens").
2. Social handle `@adntvnews`; email domain `adntvnews.com`.
3. Wiki route: `/dp/` → `/ap/` (dawan pedia → adn pedia). Known hardcoded link strings to
   update: `src/app/profiles-sitemap.xml/route.ts:68`, `src/components/dawanpedia/related/RelatedContent.tsx:68`.
