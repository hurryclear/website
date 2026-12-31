# Posts on the Home Page: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** List all posts on the home page under the full introduction: up to five pinned posts with descriptions, the rest as compact rows.

**Architecture:** A pure helper splits the sorted posts into pinned and others. `index.astro` renders the existing `PostList` for the pinned ones and a new `CompactPostList` for the rest. `BaseLayout`'s `topics` rail shows the profile above the topics.

**Tech Stack:** Astro 7 (static), Tailwind 4, Node's built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-31-posts-on-home-design.md`

## Global Constraints

- No browser JavaScript for filtering, and no new dependencies.
- Every URL under `/posts/` that works today keeps working.
- UI text goes through `t()` in `src/i18n/ui.ts`.
- Hur is learning Astro: plain code, a short header comment per file, *why* comments.
- Don't edit Hur's text in `src/content/`.
- No Claude attribution in commits.

## Review Focus

1. **More than five pinned:** the newest five show in full, the sixth is a compact row, none is lost. (Task 1)
2. **Pinned draft or future post:** not on the live home page. (Task 2)
3. **Nothing pinned** (the live site today): one "Posts" heading, no "More posts". (Task 2)
4. **Every post pinned:** no empty "More posts" section. (Task 2)
5. **No posts at all:** the home page says "Nothing here yet." (Task 2)

---

### Task 1: Pinning

**Files:** `src/lib/content-utils.ts`, `src/content.config.ts`, `src/config.ts`, `tests/content-utils.test.ts`

**Produces:**
- `splitPinned<T extends { data: { pinned: boolean } }>(posts: T[], max: number): { pinned: T[]; others: T[] }`. Takes posts newest first and keeps that order in both lists.
- `MAX_PINNED = 5` in `src/config.ts`; post field `pinned: boolean`, default `false`.

- [ ] Unit tests for `splitPinned`: mixed posts keep their order; with 6 pinned and max 5 the oldest pinned one lands in `others`, in date order; none pinned gives an empty `pinned`. Run `npm run test:unit`, see them fail, implement, see them pass, commit.

### Task 2: Home page, right column, menu

**Files:**
- Create: `src/components/CompactPostList.astro` (props `posts`; `<ul id="more-posts">`, date, title, category; `list.empty` text when empty)
- Create: `src/components/PhoneFilter.astro` (props `filter: PostFilter`, `label: string`; the `<details>` moved out of `[...filter].astro`)
- Modify: `src/pages/index.astro`, `src/pages/posts/[...filter].astro`, `src/layouts/BaseLayout.astro`, `src/components/TopicFilter.astro`, `src/config.ts` (`MAIN_NAV`), `src/i18n/ui.ts` (`home.morePosts`: "More posts")
- Test: `tests/topics.test.mjs`, `tests/build.test.mjs`, `tests/fixtures/`

- [ ] Fixtures: pin `my-site.md`, `draft.md` and `future.md`; add `tests/fixtures/all-pinned/post.md`.
- [ ] Tests on the home page: `#posts` holds the pinned post with its description; `#more-posts` holds the other three, newest first, without descriptions; both headings; the cases in Review Focus 2 to 5; the right column has the profile above the topics, with "All" selected; the phone filter sits between the "Posts" heading and the list; no more scripts than the privacy page.
- [ ] Update existing tests: "All" and a cleared tag link to `/`; the menu has only Home and About; `/posts/` still ignores pinning.
- [ ] Run `npm test`, see the new tests fail, implement, see them pass, commit.

### Task 3: Docs

- [ ] `docs/DEVELOPMENT.md`: `pinned` in "Add a post", the new components, what the home page shows, how to bring the Posts menu item back. `README.md`: link posts to the home page. Commit.
- [ ] Check the home page in a browser: computer, phone, light and dark. Run `npm run check`.
