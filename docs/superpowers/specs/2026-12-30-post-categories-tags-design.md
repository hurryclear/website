# Browse posts by category and tag: design

Date: 2026-12-30
Status: approved by Hur on 2026-12-30

## Intent

Hur wants to tag all their notes (posts) and find them again by topic. Posts are
listed newest first. The right column narrows the list by category and tag.

A **category** is a big bucket (AI, Projects, ...). A **tag** is a detail, and is
shared by all categories.

## Decided by Hur

- Keep both categories and tags. Tags sit below categories in the right column.
- Tags are shared: `python` is one tag, usable in any category.
- Posts are listed newest first.
- No visible "Posts" heading. The page starts with the first post.
- Each post in the list shows title, date, category, tags and short description.
- **No JavaScript for filtering**, to keep the site fast.
- Everything lives under `/posts/`.

## URLs

One rule: `/posts/`, then optionally `categories/<name>/`, then optionally
`tags/<name>/`, always in that order.

| URL | Shows |
| --- | --- |
| `/posts/` | all posts |
| `/posts/categories/ai/` | posts in AI |
| `/posts/tags/nlp/` | posts tagged nlp |
| `/posts/categories/ai/tags/nlp/` | posts in AI that are tagged nlp |
| `/posts/hello-world/` | one post |

Known compromise: the combined URL looks as if the tag belongs to the category,
although tags are shared. See Approaches for why.

## How it looks

```
RAG notes                                 CATEGORIES
Dec 12, 2026 · AI · #nlp #python          All            12
What I learned building a small           AI ●            5
search over my own notes.                 Projects        4
--------------------------------
Fine-tuning a model                       TAGS
Nov 30, 2026 · AI · #nlp                  nlp             3
Why my first three runs failed.           python          2
```

## Claude's calls (Hur can override)

Posts:

- **One category per post.** The `categories: [...]` field becomes
  `category: 'AI'`. It is optional; a post without one appears only under "All"
  and under its tags.
- **Categories come from a short list in `src/config.ts`**, starting with `AI` and
  `Projects`. A name that isn't on the list fails the build, which catches typos.
- **Tags are free text**, as today. `NLP` and `nlp` already count as one tag.
- A post with no category, tags or description leaves that part out.

Right column:

- Only categories and tags that have posts are listed, most used first.
- **Picking a category** opens that category with no tag selected. The tag list
  then shows only tags used there, with counts for that category.
- **Picking a tag** keeps the selected category. Picking the selected tag again
  clears it. "All" clears everything.
- If the column is taller than the screen, it scrolls by itself.
- On a post's own page the column shows the full lists, with nothing selected.

Elsewhere:

- The category and tags shown on a post (in the list and on its own page) link to
  all posts in that category or with that tag.
- **On phones**, where the right column is hidden, the same choices sit above the
  list in a "Filter" section that starts closed and names the current selection.
  It uses the HTML `<details>` element, so it needs no JavaScript.
- Browser tab titles: "Posts", "AI", "nlp", and "AI, nlp" for both. A hidden
  heading with the same text stays for screen readers.
- The old `/categories/...` and `/tags/...` pages are removed. No post has a
  category or tag yet, so only two empty index pages disappear.

## Non-goals

- Selecting several categories or several tags at once.
- Search and splitting the list into pages. Both stay as `TODO(hur)`.

## Anti-goals

- Browser code for filtering, or new dependencies.
- Code Hur can't read alone. Use plain Astro (`getStaticPaths`) and explanatory
  comments, as in the rest of the site.

## Approaches

1. **A built page for each choice (picked).** Extends the existing category and tag
   pages. Every view has its own link and works without JavaScript. Each click
   loads a page, and the build makes one page per combination that has posts.
2. **One page filtered by a script, with `/posts/?category=ai&tag=nlp`.** Cleaner
   URLs, since `?` marks a filter. Needs JavaScript, which Hur ruled out.
3. **The same `?` URLs, filtered on the server.** No browser code, but the site
   would stop being plain files and need server code and the Cloudflare adapter.
   Too much machinery for a post list.

## Left to the builder

- File and component split, spacing and exact styling, within the current look.
- Tests: unit tests for the filtering and counts, and build tests for the pages.
  The only real post has no category or tags, so build tests need fixture posts
  that never ship.
- Update "Add a post" and the file overview in `docs/DEVELOPMENT.md`.
