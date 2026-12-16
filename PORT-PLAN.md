# Direction B production port

Local implementation plan. Check items off as they land. No production page is
considered cut over until the verification phase passes.

Status: implemented and verified on 2026-12-15. The reference `design-samples/`
mock has been removed.

## Architecture

- Add a Direction B layer; do not restyle the existing legacy pages.
- New shared CSS:
  - `direction-b.css` - shell, masthead, rail, post list, footer, variables.
  - `direction-b-post.css` - article, item blocks, spoilers, tables, figures, post nav, comments.
  - `direction-b-archive.css` - archive header, search, list.
  - `direction-b-break.css` - BREAK page.
  - `direction-b-feed.css` - social/art feed carousel.
  - `direction-b-glossary.css` - BREAK!! glossary and index.
  - `direction-b-compendium.css` - BREAK!! item and adversary tools.
- New scripts:
  - `scripts/home.js` - homepage blog list, blogroll, social carousel, art grid.
  - `scripts/archive.js` - archive search/list.
  - `scripts/break-carousel.js`
  - `scripts/break-sections.js`
- New assets:
  - `assets/direction-b/` - `q-avatar.jpg`, `divider-b.png`, project crops, Imperium banner.
  - `assets/break/` - map, cover, dividers, 20 adventure thumbs, 3 species, tools.
- Legacy `style.css` and `break-style.css` are frozen in `archive/legacy-site/`;
  no production page loads them.
- Keep output paths unchanged: `/`, `/blog/`, `/blog/posts-html/{slug}.html`,
  `/break.html`. Preserve RSS and Giscus pathname mapping.

## Pages moved to Direction B

- [x] `/index.html`
- [x] `/blog/index.html` (archive)
- [x] `/blog/post-template.html` and every `/blog/posts-html/*.html`
- [x] `/break.html`
- [x] `/break-blog-index/glossary.html`
- [x] `/break-homebrew-item-compendium.html`
- [x] `/break-homebrew-adversary-compendium.html`
- [x] `/break-random-character/`

## Archived legacy pages

Six deprecated tools redirect to `archive/legacy-site/`:

- [x] `/art-feed.html`
- [x] `/feeds.html`
- [x] `/gm-screen.html`
- [x] `/personal.html`
- [x] `/bnb-loot-generator.html`
- [x] `/imperium-shipyard.html`

Inline-only legacy pages (no shared stylesheet link; do not touch):

- [x] `/break-homebrew-species/pricklefolk.html`
- [x] `/break-homebrew-species/shimmershells.html`
- [x] `/break-homebrew-species/stiltkin.html`
- [x] `/break-questline-convertor/index.html`
- [x] `/the-helical-expeditions/*.html` (25 book, adventure, and template pages)

Separate legacy document trees (own stylesheets; do not touch):

- [x] `/break-blog-compilation/**`
- [x] `/break-blog-compilation-core/**`

Reference-only mock (removed after cutover verification):

- [x] `design-samples/direction-b-site/**`
- [x] `design-samples/layout-audit/**`
- [x] `design-samples/map-splash/**`
- [x] `design-samples/section-breaks/**`

## Phase 1 - shared layer

- [x] Create assets and copy only shell/project/BREAK images.
- [x] Create `direction-b.css`; rewrite divider mask URL.
- [x] Create `direction-b-feed.css`.
- [x] Create `direction-b-archive.css`.
- [x] Create `direction-b-post.css`.
- [x] Create `direction-b-break.css`; rewrite asset URLs.
- [x] Copy `break-carousel.js`, `break-sections.js` into `scripts/`.
- [x] Add production-aware `scripts/home.js` and `scripts/archive.js`.

## Phase 2 - homepage

- [x] Replace `/index.html` shell with the mock shell.
- [x] Render five latest posts from `blog-data.json`; keep category classes.
- [x] Render four diverse blogroll rows from `feed-data.json`.
- [x] Render nine latest Bluesky image posts into three carousel slides from `art-feed-data.json`.
- [x] Render six latest ArtStation works into the art grid.
- [x] Preserve project links, webring, RSS, GoatCounter and footer.
- [x] Remove old timeline/filters/lightbox; source links only.

## Phase 3 - archive

- [x] Replace `/blog/index.html` with the mock archive shell.
- [x] Fetch `../blog-data.json`; render 21 rows.
- [x] Search title/summary/tags; counts; empty state; RSS.
- [x] Search placeholder is only `Search posts`.
- [x] Do not add category filters.

## Phase 4 - post template and build

- [x] Rewrite `blog/post-template.html` with the mock post shell.
- [x] Placeholders: `{{TITLE}}`, `{{DATE}}`, `{{DATE_ISO}}`, `{{TAG_CLASS}}`,
      `{{KICKER}}`, `{{SUMMARY}}`, `{{URL}}`, `{{CONTENT}}`, `{{POST_NAV}}`.
- [x] Preserve OG/Twitter/canonical, GoatCounter, RSS, Giscus.
- [x] One `h1`; comments are inside a bordered box.
- [x] Update `scripts/build-blog.py`:
  - [x] tag -> `is-meta` / `is-session` / `is-homebrew`;
  - [x] first tag -> kicker;
  - [x] new two-link `post-nav`, one link at endpoints;
  - [x] keep image rewriting, captioned figures, image rows.
- [x] Broaden `.post-body figure` / `.post-body figcaption` selectors.
- [x] Regenerate all 21 posts; output slugs unchanged.
- [x] CLICK! Traps: scoped legacy-variable aliases, table overrides, and mobile trap-table scroll wrapper; inline content preserved.

## Phase 5 - BREAK page

- [x] Replace `/break.html` with the mock page, rewritten to root paths.
- [x] Align masthead center with homepage: outer `.break-site` 1098px,
      inner `.breakpage` 900px centred.
- [x] Load `direction-b.css` + `direction-b-break.css`.
- [x] Keep 20 adventures, species, compendiums, project links.
- [x] Keep removal of Questline converter / Other Resources.
- [x] Keep scripts for carousel + section toggles.

## Phase 6 - verification

- [x] Build with `python3 scripts/build-blog.py`.
- [x] 21 post HTML files; 21 `blog-data.json` rows; RSS parses.
- [x] Homepage: 5 posts, 4 blogroll, 9 social, 6 art; no console errors.
- [x] Archive: 21 -> filter -> empty -> clear; RSS; no filters.
- [x] Every post: one `h1`, item blocks, spoilers, tables, figures, prev/next,
      Giscus, OG/canonical, footer.
- [x] BREAK: 20 slides, arrows/keys, images, links.
- [x] Playwright active pages at 1440/390: no overflow, no failed local
      requests, no broken local images.
- [x] `git status` review; archived legacy pages keep old CSS.
- [x] README updated.
- [x] Compendium tools: shared Direction B shell and one compendium stylesheet;
      item/adversary card generation, filters, sorting, row expansion, no overflow.
- [x] Random Character: Direction B shell and local CSS only; 3-card batch,
      FoundryVTT/QuestlineVTT exports, and image copy verified.
- [x] Repo audit: no root legacy CSS or `.sitehead` references; all active local
      `href`/`src` targets resolve; 1440/390 page checks have no console errors
      or failed local requests.

## Defaults / risks

- Homepage feeds follow the mock: 9 social / 6 art, no author filters, no lightbox.
- Build remains the only writer of `blog/posts-html/`.
- Asset duplication is limited to the shell/project/BREAK images.
- Legacy pages are frozen in `archive/legacy-site/`; production keeps no
  compatibility stylesheet.
- Compendium tables remain full-width scroll containers; cards stay width-capped
  and stack by column at mobile widths.
- Do not strip post content inline styles during the port.
