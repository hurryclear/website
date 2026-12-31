# Development notes

A static personal site built with [Astro](https://docs.astro.build), React (one small island), and Tailwind 4. It replaces the old Hugo site. `npm run build` turns everything into plain HTML in `dist/`.

## How this site works

Astro turns files into pages. A `.astro` file has a code fence (`---`) at the top that runs at build time, then HTML below it. Files in `src/pages/` become URLs. Markdown in `src/content/` is the text.

```
astro.config.mjs        site URL, React integration, Tailwind plugin
wrangler.jsonc          Cloudflare config: serve ./dist
src/config.ts           site name, nav links, post categories
src/content.config.ts   the shape (schema) of posts, pages and the profile
src/content/posts/      one .md file per blog post
src/content/pages/      text for home, about, privacy
src/content/profile/    the profile on the home page: name, bio, photo, links
src/i18n/ui.ts          UI strings and the t() lookup
src/lib/                helpers: content-utils.ts (pure, unit-tested), posts.ts (reads the posts collection)
src/layouts/            BaseLayout.astro: <head>, header, footer around every page
src/components/         Header, Menu, Footer, ProfileCard, TopicFilter, PhoneFilter, PostList,
                        CompactPostList, PostTags, Prose, ...
                        ThemeToggle.tsx is the only React component (the dark mode button)
src/pages/              one file per URL: index, about, privacy, search, 404. posts/[slug].astro is one post,
                        posts/[...filter].astro is every list of posts
src/styles/global.css   Tailwind entry and a few custom rules
src/assets/             icons (svg), imported by components
public/                 copied as-is to the site root (favicons)
tests/                  unit tests and build tests (they read the HTML in dist/ and dist-fixtures/)
tests/fixtures/         example posts for the tests. Built into dist-fixtures/, never deployed
```

## Add a post

Create `src/content/posts/my-post.md`. The file name becomes the URL (`/posts/my-post/`).

```md
---
title: 'My post'              # required
date: 2026-10-29              # required, YYYY-MM-DD only (no time)
description: 'One sentence.'  # optional, shown in the list
draft: false                  # optional, default false. true = never published
pinned: false                 # optional, default false. true = shown with its description on the home page
image: './my-post.png'         # optional, small picture for a pinned post, path relative to this file
category: 'AI'                # optional, one of CATEGORIES in src/config.ts
tags: ['astro', 'NLP']        # optional, any names you like
---

Write Markdown here.
```

A wrong, missing or unknown field makes the build fail with a message naming the file. Write `date` as `YYYY-MM-DD` only: a time plus an offset can render as the previous day, so the schema rejects it. Posts dated in the future are hidden from the production build (like Hugo), and still show in the dev server.

## Posts on the home page

The home page (`src/pages/index.astro`) shows the introduction from `home.md`, then all posts:

1. Posts with `pinned: true`, with their description. A small square picture on the right is optional: put the file next to the post and add `image: './my-post.png'`. Astro crops it to a square. At most `MAX_PINNED` (5, in `src/config.ts`). If more are pinned, the newest ones win.
2. All other posts, one line each.

Both parts are newest first. Pinning changes nothing on the pages under `/posts/`.

The menu has no Posts link for now, because the home page lists everything. `/posts/` still works. To bring it back into the menu, add `{ label: 'Posts', href: '/posts/' }` to `MAIN_NAV` in `src/config.ts`.

## Edit the profile

The profile on the home page is `src/content/profile/profile.md`. The text under the second `---` is the bio. To change the photo, replace `photo.png` in the same folder. For a new link, `icon` is a file name (without `.svg`) from `src/assets/icons/`, and it must be in `ICON_NAMES` in `src/config.ts`.

## Embed a demo in a post

Put the demo, as one self-contained HTML file, in `src/content/posts/demos/`. Then show it in the post:

```html
<iframe class="demo-frame" src="/demos/my-demo.html" title="What the demo shows" loading="lazy"></iframe>

[Open full size](/demos/my-demo.html)
```

The `<iframe>` keeps the demo's styles and keyboard controls apart from the site's. The window's size is `.demo-frame` in `src/styles/global.css`. `src/pages/demos/[name].html.ts` serves every file in that folder at `/demos/`, so the demo's own URL works even while the post is a draft.

## Categories and tags

A **category** is a big bucket. A post has at most one, and it must be in the `CATEGORIES` list in `src/config.ts`. To add a category, add its name there and restart the dev server (`npx astro dev stop`, then start it again), because a running one keeps using the old list.

A **tag** is a detail. A post can have any number, and tags are shared by all categories. `NLP` and `nlp` count as the same tag. A tag needs at least one letter or number, because its URL is made from them.

Each list of posts is its own page, built only if it has posts:

| URL | Shows |
| --- | --- |
| `/posts/` | all posts |
| `/posts/categories/ai/` | posts in AI |
| `/posts/tags/nlp/` | posts tagged nlp |
| `/posts/categories/ai/tags/nlp/` | posts in AI that are tagged nlp |

`postsUrl()` in `src/lib/content-utils.ts` is the one place that builds these URLs. The choices in the right column (`TopicFilter.astro`) are plain links, so filtering needs no JavaScript. "All" links to the home page.

## Develop

```
npm install
npx astro dev --background   # start the dev server in the background
npx astro dev status         # is it running, and on which URL
npx astro dev logs           # see its output
npx astro dev stop           # stop it
npm test                 # unit tests, then build + HTML tests
npm run check            # astro check: types and Astro errors (stop the dev server first)
npm run build            # production build into dist/ (--force: ignore posts cached by earlier builds)
```

Needs Node 22.12 or newer.

## Deploy

The `hurryclear` Worker serves https://hurryclear.com (set by `routes` in `wrangler.jsonc`) and also https://hurryclear.hurryclearde.workers.dev. Every deploy goes live on the real domain.

Option 1, from your machine:

```
npm run build
npx wrangler deploy
```

The first run asks you to log in to Cloudflare. `wrangler` is not a dependency; `npx` fetches it.

Option 2, from the dashboard: Workers & Pages, Create, Import a repository. Pick this repo, set the build command to `npm run build`, the deploy command to `npx wrangler deploy`, and add the environment variable `NODE_VERSION` = `22`. The dashboard builds the production branch (`main`), so merge this branch first or change the production branch in the settings.

## Placeholders

Things left for you to build are marked `TODO(hur)`. List them with:

```
grep -rn "TODO(hur)" src
```

Right now there are four:

| Where | What | Read |
| --- | --- | --- |
| `src/i18n/ui.ts` | Add `zh-cn` strings and an `i18n` block in `astro.config.mjs` | https://docs.astro.build/en/guides/internationalization/ |
| `src/components/Header.astro` | Language switcher (needs the same i18n block) | https://docs.astro.build/en/guides/internationalization/ |
| `src/pages/search.astro` | Make search work (JSON endpoint + Fuse.js island, or Pagefind) | https://docs.astro.build/en/guides/endpoints/ and https://pagefind.app/ |
| `src/pages/posts/[...filter].astro` | Split the post list into pages with `paginate()` | https://docs.astro.build/en/guides/routing/ (section "Pagination") |

## Adding server features later

This site is fully static, so it needs no adapter. If you want server code later (forms, API routes, on-demand pages), run:

```
npx astro add cloudflare
```

That installs the `@astrojs/cloudflare` adapter and updates the config. See https://docs.astro.build/en/guides/deploy/cloudflare/.
