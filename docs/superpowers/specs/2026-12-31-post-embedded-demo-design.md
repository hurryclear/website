# A post with an embedded demo: design

Status: approved in conversation on 2026-12-31.

Changed later the same day: the demos moved from `public/demos/` to `src/content/posts/demos/`, next to the post and its pictures. `src/pages/demos/[name].html.ts` serves them, so their URLs stay `/demos/<name>.html`. The one demo was split in two, `aql-qa-dataset.html` and `aql-qa-construction.html`, each in its own section of the post. The rest of this note describes the first version.

## Intent

Hur wants a post about the bachelor thesis (the AQL-QA dataset) that shows the existing HTML demo in a small window inside the post, so readers don't have to go to another page.

## Goals

- The demo runs inside the post, with its own controls.
- It is readable on a computer without scrolling inside the window, and usable on a phone.
- The next post with a demo can reuse the same pattern.

## Non-goals

- Changing the demo itself, including giving it a dark mode.
- Writing the post. The draft has headings only; Hur writes the text.

## Approaches

1. **`<iframe>` to a file in `public/` (picked).** The demo stays untouched and isolated. It needs a fixed height.
2. **Paste the HTML into the post.** No fixed height, but the demo's global styles (`body`, `h1`, `table`) and its arrow-key and Space handlers would take over the whole page.
3. **Preview picture that opens the demo over the page.** More room for the demo, but it needs extra JavaScript and a click before anything is visible.

## Design

- `public/demos/aql-qa.html`: the demo, copied unchanged. Served at `/demos/aql-qa.html`.
- `src/styles/global.css`: a `.demo-frame` class with full width, a thin border and rounded corners. 600px high, 640px on screens under 640px wide. At 816 × 600 (the post column on a computer) all 7 slides fit without scrolling (at 560px the last pipeline step is 25px too tall); on a phone most of them scroll inside the window.
- `src/content/posts/aql-qa.md`: `draft: true`, category `Projects`, with the `<iframe>`, an "Open full size" link and headings to fill in.
- `docs/DEVELOPMENT.md`: a short "Embed a demo in a post" section.

## Known effects

- Files in `public/` are always deployed, so `/demos/aql-qa.html` is reachable even while the post is a draft.
- The demo stays light when the site is dark.
