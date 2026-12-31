# Posts on the home page: design

Date: 2026-12-31
Status: waiting for Hur's approval

## Intent

There are only a few posts, so a separate Posts page costs visitors a click for
little. Show all posts on the home page, under the introduction. This is "for now":
it should be easy to bring the Posts page back into the menu later.

## Decided by Hur

- All posts are listed on the home page, under the introduction.
- The right column shows the profile, with categories and tags under it.
- The Posts page is hidden, but everything under `/posts/` keeps working.
- Layout B: the introduction is cut to its first sentence plus "Read more", and each
  post shows title, date, category, tags and description.

## How it looks

```
Hur Jiang                                  Home  About

I start the blog because I'm tired ...     (photo)
As I near the end of my bachelor's ...     Hur Jiang
> Read more                                Data Engineer & ...
                                           More about me ->
POSTS                                      ----------------
AQL-QA: my bachelor thesis                 CATEGORIES
Dec 31, 2026 · Projects · #NLP             All            2
A question-answer dataset built ...        Projects       1
--------------------------------
Hello World                                TAGS
Aug 27, 2026                               NLP            1
First post on the new site.                dataset        1
```

## Claude's calls (Hur can override)

- **"Read more" is written in `home.md`** with the HTML `<details>` element. It opens
  in place, needs no JavaScript, and Hur can move the cut by editing that file. The
  wording of the introduction does not change.
- **A small "Posts" heading** separates the introduction from the list.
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

- Browser code for filtering or for "Read more".
- Breaking a link that works today.

## Approaches

1. **A: full introduction, then posts.** Closest to the first idea, but on phones
   visitors scroll past the whole introduction before the first post.
2. **B: short introduction, then posts (picked).** Posts appear soonest. Fewer people
   will read the whole introduction.
3. **C: full introduction, then one line per post.** Fits many posts, but looks empty
   with a few.

## Left to the builder

- Component split. The list and the phone filter are now used on two pages, so they
  should be shared, not copied.
- Spacing and exact styling, within the current look.
- Tests: the home page lists the posts and shows both parts of the right column; the
  menu has no Posts link; `/posts/` and its category and tag pages are still built;
  "All" links to `/`. Update the existing tests that expect the old menu and links.
- Update `README.md` and `docs/DEVELOPMENT.md` where they describe the Posts page.
