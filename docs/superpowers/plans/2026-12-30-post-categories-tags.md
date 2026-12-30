# Browse Posts by Category and Tag: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** List posts newest first under `/posts/`, and narrow the list by category and tag with plain links.

**Architecture:** One route file, `src/pages/posts/[...filter].astro`, builds a static page for `/posts/` and for every category, tag and category+tag pair that has posts. Pure helpers in `src/lib/content-utils.ts` own the URL rule and the matching. `TopicFilter.astro` replaces `CategoryRail.astro` in the right column, and is reused in a `<details>` above the list on phones.

**Tech Stack:** Astro 7 (static), Tailwind 4, Node's built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-30-post-categories-tags-design.md`

## Global Constraints

- No browser JavaScript for filtering, and no new dependencies.
- URL rule: `/posts/`, then optional `categories/<slug>/`, then optional `tags/<slug>/`, always in that order.
- At most one category per post; tags are free text, shared by all categories.
- Categories list in `src/config.ts` starts with `AI` and `Projects`.
- UI text goes through `t()` in `src/i18n/ui.ts`.
- Hur is learning Astro: plain code, a short header comment per file, and *why* comments on Astro-specific parts.
- `src/content.config.ts` uses relative imports only. `content-utils.ts` has no Astro imports.
- Don't edit `src/content/posts/hello-world.md`; it's Hur's text.

## Review Focus

1. **Outdated or misspelled field** (`categories:`, `tag:`): the build fails and names the field, instead of silently dropping it. (Task 2)
2. **Topic used only by a draft or future post:** no page, no link, no count. (Task 2)
3. **Same tag twice in one post** (`NLP`, `nlp`): shown once, counted once. (Tasks 1, 2)
4. **Tags like `C++` and `数据`:** the link and the built page agree. (Task 2)
5. **No categories or tags at all**, as on the real site today: `/posts/` works, with no empty "Tags" section and no stray separators. (Task 3)

## Files

| File | Change |
| --- | --- |
| `src/lib/content-utils.ts` | add filter types and helpers |
| `src/lib/posts.ts` | `getTopics` replaces `getTerms` and `postsWithTerm` |
| `src/config.ts`, `src/content.config.ts` | category list, new post fields |
| `src/pages/posts/[...filter].astro` | new; replaces `posts/index.astro`, `categories/*`, `tags/*` |
| `src/components/PostTopics.astro` | new; category and tag links of one post |
| `src/components/TopicFilter.astro` | new; replaces `CategoryRail.astro` |
| `src/components/PostList.astro`, `src/pages/posts/[slug].astro`, `src/layouts/BaseLayout.astro`, `src/i18n/ui.ts` | use the above |
| `tests/fixtures/`, `tests/topics.test.mjs`, `tests/helpers.mjs` | test posts and tests |

---

### Task 1: Filter helpers

**Files:**
- Modify: `src/lib/content-utils.ts`
- Test: `tests/content-utils.test.ts`

**Interfaces:**
- Consumes: existing `slugifyTerm(name: string): string` and `countTerms(names: string[][]): TermCount[]`.
- Produces:
  - `type PostTopics = { category?: string; tags: string[] }` (names, as written in a post)
  - `type PostFilter = { category?: string; tag?: string }` (slugs)
  - `uniqueTerms(names: string[]): { name: string; slug: string }[]`
  - `postsUrl(filter: PostFilter): string`
  - `matchesFilter(post: PostTopics, filter: PostFilter): boolean`
  - `listFilters(posts: PostTopics[]): PostFilter[]`

- [ ] **Step 1: Write the failing tests** (extend the import line)

```ts
test('uniqueTerms keeps order, merges case variants, drops empty slugs', () => {
  assert.deepEqual(uniqueTerms(['NLP', 'python', 'nlp', '!!!']), [
    { name: 'NLP', slug: 'nlp' },
    { name: 'python', slug: 'python' },
  ]);
});
test('postsUrl follows one rule', () => {
  assert.equal(postsUrl({}), '/posts/');
  assert.equal(postsUrl({ category: 'ai' }), '/posts/categories/ai/');
  assert.equal(postsUrl({ tag: 'nlp' }), '/posts/tags/nlp/');
  assert.equal(postsUrl({ category: 'ai', tag: 'nlp' }), '/posts/categories/ai/tags/nlp/');
});
test('matchesFilter needs every selected part to match', () => {
  const post = { category: 'AI', tags: ['NLP'] };
  assert.equal(matchesFilter(post, {}), true);
  assert.equal(matchesFilter(post, { category: 'ai', tag: 'nlp' }), true);
  assert.equal(matchesFilter(post, { category: 'projects', tag: 'nlp' }), false);
  assert.equal(matchesFilter(post, { category: 'ai', tag: 'python' }), false);
  assert.equal(matchesFilter({ tags: [] }, { category: 'ai' }), false);
});
test('listFilters returns each combination that has posts, once', () => {
  const urls = listFilters([
    { category: 'AI', tags: ['NLP', 'nlp'] },
    { category: 'AI', tags: ['nlp'] },
    { tags: ['python'] },
  ]).map(postsUrl);
  assert.deepEqual(urls.sort(), [
    '/posts/',
    '/posts/categories/ai/',
    '/posts/categories/ai/tags/nlp/',
    '/posts/tags/nlp/',
    '/posts/tags/python/',
  ]);
  assert.deepEqual(listFilters([]), [{}]); // /posts/ exists even with no posts
});
```

- [ ] **Step 2: Run `npm run test:unit`.** Expected: FAIL, `uniqueTerms` is not exported.
- [ ] **Step 3: Implement the four helpers.** Make `countTerms` loop over `uniqueTerms(postNames)` instead of keeping its own `seen` set. `listFilters` removes duplicates by `postsUrl`.
- [ ] **Step 4: Run `npm run test:unit`.** Expected: PASS, including the existing `countTerms` tests.
- [ ] **Step 5: Commit.** `feat: add category and tag filter helpers`

---

### Task 2: Post fields, filter pages and post overviews

**Files:**
- Create: `src/pages/posts/[...filter].astro`, `src/components/PostTopics.astro`, `tests/topics.test.mjs`, `tests/fixtures/posts/*.md`, `tests/fixtures/unknown-category/post.md`, `tests/fixtures/old-field/post.md`
- Modify: `src/config.ts`, `src/content.config.ts`, `src/lib/posts.ts`, `src/components/PostList.astro`, `src/components/CategoryRail.astro`, `src/pages/posts/[slug].astro`, `src/i18n/ui.ts`, `package.json`, `.gitignore`, `tsconfig.json`, `tests/helpers.mjs`, `tests/build.test.mjs`
- Delete: `src/pages/posts/index.astro`, `src/pages/categories/`, `src/pages/tags/`

**Interfaces:**
- Consumes: everything Task 1 produces.
- Produces:
  - `CATEGORIES = ['AI', 'Projects'] as const` in `src/config.ts`
  - `getTopics(filter?: PostFilter): Promise<{ total: number; categories: TermCount[]; tags: TermCount[] }>` in `src/lib/posts.ts`. `total` and `categories` cover all published posts; `tags` covers only posts in `filter.category`.
  - `PostTopics.astro`, props `{ category?: string; tags: string[] }`
  - Test helpers `readPage(path, dir = 'dist')`, `between(html, start, end)` and `linksIn(html)`
  - Fixture build in `dist-fixtures/`

- [ ] **Step 1: Add the fixture posts.** Each has a one-line body.

| File in `tests/fixtures/posts/` | title | date | category | tags | other |
| --- | --- | --- | --- | --- | --- |
| `rag-notes.md` | RAG notes | 2026-03-02 | AI | `['NLP', 'python', 'nlp']` | description: `Searching my own notes.` |
| `fine-tuning.md` | Fine-tuning a model | 2026-03-01 | AI | `['nlp']` | |
| `my-site.md` | My site | 2026-02-01 | Projects | `['python', '数据', 'C++']` | |
| `plain.md` | Plain note | 2026-01-01 | | | |
| `draft.md` | Hidden draft | 2026-01-02 | Projects | `['secret']` | `draft: true` |
| `future.md` | Future note | 2999-01-01 | Projects | `['later']` | |

`unknown-category/post.md` has a valid title and date plus `category: 'Ai'`. `old-field/post.md` has a valid title and date plus `categories: ['AI']`.

- [ ] **Step 2: Set up the fixture build.**
  - `src/content.config.ts`: the posts loader uses `base: import.meta.env.POSTS_DIR ?? './src/content/posts'`, with a comment saying only the tests set it.
  - `package.json`: `"test:build": "POSTS_DIR=./tests/fixtures/posts astro build --outDir dist-fixtures && astro build && node --test tests/*.test.mjs"`. The two builds share Astro's content cache, so they must not run at the same time. The real build goes last so `dist/` is always the real site.
  - Add `dist-fixtures/` to `.gitignore` and `dist-fixtures` to `exclude` in `tsconfig.json` (otherwise `astro check` reports on the built files).

- [ ] **Step 3: Add the test helpers** to `tests/helpers.mjs`. `readPage` gets the `dir` parameter. The others are:

```js
// The part of html from `start` up to the next `end`. Throws if either is missing.
export function between(html, start, end) {
  const from = html.indexOf(start);
  const to = html.indexOf(end, from);
  if (from === -1 || to === -1) throw new Error(`Not found: ${start} ... ${end}`);
  return html.slice(from, to);
}

// Every link as "href text", e.g. "/posts/categories/ai/ AI 2".
export function linksIn(html) {
  return [...html.matchAll(/<a\b[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, inner]) =>
    `${href} ${inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`);
}
```

- [ ] **Step 4: Write the failing tests** in `tests/topics.test.mjs`

```js
const fixture = (path) => readPage(path, 'dist-fixtures');
const list = (path) => between(fixture(path), '<ul id="posts"', '</ul>');
const titles = (path) => linksIn(list(path)).filter((l) => /^\/posts\/[^/]+\/ /.test(l)).map((l) => l.replace(/^\S+ /, ''));

test('each URL lists its posts, newest first', () => {
  assert.deepEqual(titles('posts/'), ['RAG notes', 'Fine-tuning a model', 'My site', 'Plain note']);
  assert.deepEqual(titles('posts/categories/ai/'), ['RAG notes', 'Fine-tuning a model']);
  assert.deepEqual(titles('posts/tags/python/'), ['RAG notes', 'My site']);
  assert.deepEqual(titles('posts/categories/ai/tags/python/'), ['RAG notes']);
});
test('symbol and Chinese tags: link and page agree', () => {
  const links = linksIn(list('posts/'));
  assert.ok(links.includes('/posts/tags/cplusplus/ #C++'));
  assert.ok(links.includes('/posts/tags/数据/ #数据'));
  assert.deepEqual(titles('posts/tags/cplusplus/'), ['My site']);
  assert.deepEqual(titles('posts/tags/数据/'), ['My site']);
});
test('overview: title, date, category, tags, description in order, repeated tag once', () => {
  const first = between(list('posts/'), '<li', '</li>');
  assert.deepEqual(linksIn(first), [
    '/posts/rag-notes/ RAG notes',
    '/posts/categories/ai/ AI',
    '/posts/tags/nlp/ #NLP',
    '/posts/tags/python/ #python',
  ]);
  const order = ['RAG notes', 'Mar 2, 2026', '/posts/categories/ai/', '#NLP', 'Searching my own notes.'].map((s) => first.indexOf(s));
  assert.ok(order[0] > -1);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});
test('list pages have only a hidden heading, and a matching tab title', () => {
  const html = fixture('posts/categories/ai/tags/nlp/');
  assert.match(html, /<title>AI, NLP :: Hur Jiang<\/title>/);
  assert.match(html, /<h1 class="sr-only">AI, NLP<\/h1>/);
  assert.match(fixture('posts/'), /<h1 class="sr-only">Posts<\/h1>/);
});
test('a post page links its category and tags', () => {
  const links = linksIn(between(fixture('posts/rag-notes/'), '<article', '</article>'));
  assert.deepEqual(links, ['/posts/categories/ai/ AI', '/posts/tags/nlp/ #NLP', '/posts/tags/python/ #python']);
});
test('topics of drafts and future posts get no page', () => {
  for (const path of ['posts/draft/', 'posts/future/', 'posts/tags/secret/', 'posts/tags/later/']) {
    assert.throws(() => fixture(path), /Missing build output/);
  }
  assert.doesNotMatch(fixture('posts/'), /\/tags\/(secret|later)\//);
});
test('combinations without posts and the old URLs are not built', () => {
  assert.throws(() => fixture('posts/categories/projects/tags/nlp/'), /Missing build output/);
  assert.throws(() => fixture('categories/'), /Missing build output/);
  assert.throws(() => fixture('tags/'), /Missing build output/);
});
// Runs after both builds. These stop while reading the posts, so nothing is written to disk.
function failedBuild(dir) {
  const run = spawnSync('npx', ['astro', 'build', '--outDir', 'dist-fixtures/bad'], {
    env: { ...process.env, POSTS_DIR: `./tests/fixtures/${dir}` }, encoding: 'utf8',
  });
  assert.notEqual(run.status, 0);
  return run.stdout + run.stderr;
}
test('an unknown category or field stops the build and names it', () => {
  assert.match(failedBuild('unknown-category'), /category: Invalid option: expected one of "AI"\|"Projects"/);
  assert.match(failedBuild('old-field'), /Unrecognized key: "categories"/);
});
```

- [ ] **Step 5: Update `tests/build.test.mjs`.** Remove the `No categories yet` assertion and the `taxonomy index pages exist` test. In `drafts never ship`, remove the `categories/secret/` line, which `topics.test.mjs` now covers.
- [ ] **Step 6: Run `npm run test:build`.** Expected: the fixture build FAILS, because `category` isn't in the schema yet or the old pages still exist.
- [ ] **Step 7: Change the post fields.** In `src/content.config.ts`, use `z.strictObject` for posts so unknown fields are errors, and replace `categories` with `category: z.enum(CATEGORIES).optional()`. Add `CATEGORIES` to `src/config.ts` with a comment saying where to add a new one.
- [ ] **Step 8: Write `getTopics`** in `src/lib/posts.ts` with `getPublishedPosts`, `matchesFilter` and `countTerms`. Delete `getTerms` and `postsWithTerm`.
- [ ] **Step 9: Write `PostTopics.astro`.** It renders the category as `AI`, then each `uniqueTerms(tags)` entry as `#name`. Links go to `postsUrl({ category })` and `postsUrl({ tag })`. Each item is preceded by a `·` with `aria-hidden="true"`, because it always follows the date. It renders nothing when there's no category and no tags.
- [ ] **Step 10: Update `PostList.astro` and `[slug].astro`.** In the list, the `<ul>` gets `id="posts"`, loses `mt-8` and the top border, and its first item loses its top padding. `PostTopics` follows the date in both files. `[slug].astro` keeps its calendar icon and drops its own `terms` code.
- [ ] **Step 11: Write `src/pages/posts/[...filter].astro`** and delete the pages it replaces.
  - `getStaticPaths` maps `listFilters(posts.map((p) => p.data))` to `{ params: { filter: postsUrl(filter).slice('/posts/'.length, -1) || undefined }, props: { filter } }`. Explain in a comment that `[...filter]` matches any number of URL parts, and that `undefined` is `/posts/` itself.
  - The title is the selected category and tag names from `getTopics(filter)`, joined with `, `. With nothing selected it is `t('posts.title')` (`'Posts'`).
  - Layout: `<BaseLayout title={title} rail="categories">`, `<h1 class="sr-only">`, then `PostList` with the matching posts.
  - Move the pagination `TODO(hur)` comment here.
- [ ] **Step 12: Keep the old rail working until Task 3.** `CategoryRail.astro` uses `(await getTopics()).categories` and `postsUrl({ category: c.slug })`, and loses its "All categories" link.
- [ ] **Step 13: Run `npm test`, then `npm run check`.** Expected: all tests PASS; 0 errors, 0 warnings.
- [ ] **Step 14: Commit.** `feat: list posts by category and tag under /posts/`

---

### Task 3: Choosing on the right, and on phones

**Files:**
- Create: `src/components/TopicFilter.astro`
- Modify: `src/layouts/BaseLayout.astro`, `src/pages/posts/[...filter].astro`, `src/pages/posts/[slug].astro`, `src/i18n/ui.ts`, `docs/DEVELOPMENT.md`, `tests/topics.test.mjs`, `tests/build.test.mjs`
- Delete: `src/components/CategoryRail.astro`

**Interfaces:**
- Consumes: `getTopics(filter?)`, `postsUrl(filter)`, `PostFilter`, and the test helpers.
- Produces:
  - `TopicFilter.astro`, props `{ filter?: PostFilter }`. `{}` means "All" is selected; leaving it out means nothing is selected (a post's own page).
  - `BaseLayout` props `rail?: 'profile' | 'topics' | 'none'` and `filter?: PostFilter`

- [ ] **Step 1: Write the failing tests** in `tests/topics.test.mjs`

```js
const rail = (path) => between(fixture(path), '<aside', '</aside>');
const selected = (html) => linksIn((html.match(/<a\b[^>]*aria-current="true"[^>]*>[\s\S]*?<\/a>/g) ?? []).join(''));

test('rail on /posts/ lists all categories and tags with counts', () => {
  assert.deepEqual(linksIn(rail('posts/')), [
    '/posts/ All 4',
    '/posts/categories/ai/ AI 2',
    '/posts/categories/projects/ Projects 1',
    '/posts/tags/nlp/ NLP 2',
    '/posts/tags/python/ python 2',
    '/posts/tags/cplusplus/ C++ 1',
    '/posts/tags/数据/ 数据 1',
  ]);
  assert.deepEqual(selected(rail('posts/')), ['/posts/ All 4']);
});
test('picking a category narrows the tags; picking a tag keeps the category', () => {
  assert.deepEqual(linksIn(rail('posts/categories/ai/')), [
    '/posts/ All 4',
    '/posts/categories/ai/ AI 2',
    '/posts/categories/projects/ Projects 1',
    '/posts/categories/ai/tags/nlp/ NLP 2',
    '/posts/categories/ai/tags/python/ python 1',
  ]);
  assert.deepEqual(selected(rail('posts/categories/ai/')), ['/posts/categories/ai/ AI 2']);
});
test('the selected tag links to the page without it', () => {
  assert.deepEqual(selected(rail('posts/categories/ai/tags/nlp/')), ['/posts/categories/ai/ AI 2', '/posts/categories/ai/ NLP 2']);
  assert.deepEqual(selected(rail('posts/tags/nlp/')), ['/posts/ NLP 2']);
});
test('a post page shows the full rail with nothing selected', () => {
  assert.deepEqual(linksIn(rail('posts/rag-notes/')), linksIn(rail('posts/')));
  assert.deepEqual(selected(rail('posts/rag-notes/')), []);
});
test('phones get the same choices in a closed section above the list', () => {
  const html = fixture('posts/categories/ai/tags/nlp/');
  const details = between(html, '<details', '</details>');
  assert.doesNotMatch(details, /<details[^>]*\sopen/);
  assert.match(details, /<details[^>]*class="[^"]*lg:hidden/);
  assert.match(between(details, '<summary', '</summary>'), /Filter: AI, NLP/);
  assert.match(between(fixture('posts/'), '<summary', '</summary>'), /Filter: All/);
  assert.deepEqual(linksIn(details), linksIn(rail('posts/categories/ai/tags/nlp/')));
  assert.ok(html.indexOf('<details') < html.indexOf('<ul id="posts"'));
  assert.doesNotMatch(fixture('posts/rag-notes/'), /<details/);
});
test('list pages load no script beyond what the privacy page loads', () => {
  const scripts = (html) => (html.match(/<script\b/g) ?? []).length;
  assert.equal(scripts(fixture('posts/')), scripts(fixture('privacy/')));
});
```

And in `tests/build.test.mjs`, for the real site, which has no categories or tags yet:

```js
test('posts page without any categories or tags', () => {
  const html = readPage('posts/');
  assert.deepEqual(linksIn(between(html, '<aside', '</aside>')), ['/posts/ All 1']);
  assert.doesNotMatch(between(html, '<aside', '</aside>'), />Tags</);
  assert.doesNotMatch(between(html, '<ul id="posts"', '</ul>'), /·/);
});
```

This last test describes the site as it is today. A comment above it should tell Hur to delete it once a real post has a category or tag.

- [ ] **Step 2: Run `npm run test:build`.** Expected: the new rail and phone tests FAIL.
- [ ] **Step 3: Write `TopicFilter.astro`.**
  - A "Categories" section with "All" (`total`) and the categories, then a "Tags" section that is left out when there are no tags. Reuse the heading, row and count classes from `CategoryRail.astro`.
  - Category links go to `postsUrl({ category })`, so they clear the tag. Tag links go to `postsUrl({ category: filter?.category, tag })`. The selected tag links to `postsUrl({ category: filter?.category })` and has `title={t('filter.clearTag')}`.
  - Selected links get `aria-current="true"` and `text-emerald-600`. It isn't `"page"`, because the selected tag links somewhere else.
  - Strings: `'rail.tags': 'Tags'`, `'filter.title': 'Filter'`, `'filter.all': 'All'`, `'filter.clearTag': 'Clear this tag'`. Remove `rail.noCategories` and `rail.allCategories`.
- [ ] **Step 4: Use it in `BaseLayout.astro`.** `rail="topics"` renders `<TopicFilter filter={filter} />`. The sticky wrapper gets `max-h-[calc(100vh-7rem)] overflow-y-auto`, so a long column scrolls by itself. Update both post pages to `rail="topics"`; only `[...filter].astro` passes `filter`. Delete `CategoryRail.astro`.
- [ ] **Step 5: Add the phone section** to `[...filter].astro`, between the hidden heading and the list: `<details class="lg:hidden ...">`, a `<summary>` reading `Filter: ` plus the selected names or "All", then `<TopicFilter filter={filter} />`.
- [ ] **Step 6: Run `npm test`, then `npm run check`.** Expected: all PASS; 0 errors, 0 warnings.
- [ ] **Step 7: Look at it.** Run `POSTS_DIR=./tests/fixtures/posts npx astro dev --background`. Check `/posts/`, `/posts/categories/ai/tags/nlp/` and `/posts/rag-notes/` at 1280px and 375px wide, in light and dark. The page starts with the first post, the selection is easy to see, "Filter" opens and closes, and nothing overflows sideways. Drafts and future posts do show here, because the dev server always shows them. Then run `npx astro dev stop`.
- [ ] **Step 8: Update `docs/DEVELOPMENT.md`.**
  - File overview: `TopicFilter` instead of `CategoryRail`; the `src/pages/` line without `categories/` and `tags/`; `tests/fixtures/`.
  - "Add a post": `category: 'AI'` (optional, one of `CATEGORIES` in `src/config.ts`) instead of `categories`. Say that unknown fields fail the build.
  - A short "Categories and tags" section with the four list URLs from the spec, and how to add a category.
  - Placeholder table: the pagination row points to `src/pages/posts/[...filter].astro`.
- [ ] **Step 9: Commit.** `feat: choose posts by category and tag in the right column`
