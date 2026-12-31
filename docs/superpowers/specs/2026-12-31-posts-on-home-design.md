# Posts on the home page: design

Date: 2026-12-31
Status: approved by Hur on 2026-12-31

## Intent

There are only a few posts, so a separate Posts page costs visitors a click for
little. Show all posts on the home page, under the introduction. This is "for now":
it should be easy to bring the Posts page back into the menu later.

## Decided by Hur

- All posts are listed on the home page, under the introduction.
- The right column shows the profile, with categories and tags under it.
- The Posts page is hidden, but everything under `/posts/` keeps working.
- The full introduction is shown.
- Hur pins some posts. Up to five pinned posts show title, date, category, tags and
  description. All other posts are in a compact list.

Added later the same day:

- The line under a post's title is date, slash, tags: `Dec 31, 2026 / #dataset, #nlp`.
  It no longer shows the category, in the lists and on a post's own page.
- A pinned post can have a small square picture on the right on the home page (`image`).
  It is optional: without one, the text uses the full width and no box is shown.

## How it looks

```
Hur Jiang                                  Home  About

I start the blog because I'm tired ...     (photo)
(the full introduction)                    Hur Jiang
                                           Data Engineer & ...
POSTS                                      More about me ->
AQL-QA: my bachelor thesis                 ----------------
Dec 31, 2026 · Projects · #NLP             CATEGORIES
A question-answer dataset built ...        All            7
--------------------------------           Projects       2
(up to four more pinned posts)
                                           TAGS
MORE POSTS                                 NLP            4
Sep 14, 2026   Another post     AI         dataset        1
Aug 27, 2026   Hello World
```

## Claude's calls (Hur can override)

- **Pinning** is a new optional field in a post's Markdown file: `pinned: true`
  (default false).
- **Order:** pinned posts first, then the rest, each group newest first.
- **More than five pinned:** the newest five show in full and the others go to the
  compact list. The limit is one number in `src/config.ts`.
- **Fewer than five pinned:** only those show in full. Nothing is filled in.
- **A compact row** shows date, title and category. Tags and description are left out.
- **Headings:** a small "Posts" above the pinned posts and "More posts" above the
  compact list. If no post is pinned, there is only "Posts" above the compact list. If
  every post is pinned, "More posts" is left out.
- **Pinning only matters on the home page.** `/posts/` and the category and tag pages
  stay as they are: newest first, every post with its description.
- **Menu:** Home and About. Adding the Posts line back to `MAIN_NAV` in
  `src/config.ts` undoes this. On a post's page no menu item is highlighted.
- **Picking a category or tag** opens the existing page (`/posts/categories/ai/`),
  which shows the matching posts without the introduction.
- **"All" links to the home page**, and so does clearing a tag when no category is
  selected. `/posts/` is still built, but the site no longer links to it.
- **The right column is the same** (profile, then categories and tags) on the home
  page, the list pages and each post's page. About and Privacy keep the profile only.
- **On phones**, the right column stays hidden, as today. The closed "Filter" section
  sits between the "Posts" heading and the list.

## Non-goals

- Publishing the AQL-QA post. It is a draft, so until Hur publishes it the live home
  page lists only "Hello World", with no categories or tags.
- Showing the profile on phones.
- Splitting the list into pages.

## Anti-goals

- Browser code for filtering.
- Breaking a link that works today.

## Approaches

1. **A: full introduction, then every post with its description.** Gets long as posts
   are added.
2. **B: introduction cut to one sentence plus "Read more".** Posts appear soonest, but
   few people read the whole introduction. Picked first, then dropped by Hur.
3. **C: full introduction, then one line per post.** Short, but no post stands out.
4. **A and C combined (picked).** Pinned posts look like A, the rest like C. Hur decides
   what stands out. On phones the first post still comes after the whole introduction.

## Left to the builder

- Component split. The list and the phone filter are now used on two pages, so they
  should be shared, not copied.
- Spacing and exact styling, within the current look.
- Tests: pinned posts show in full and the rest as compact rows, including none pinned,
  all pinned and more than five pinned; every published post is listed exactly once;
  the home page shows both parts of the right column; the
  menu has no Posts link; `/posts/` and its category and tag pages are still built;
  "All" links to `/`. Update the existing tests that expect the old menu and links.
- Update `README.md` and `docs/DEVELOPMENT.md` where they describe the Posts page,
  and add `pinned` to "Add a post".
