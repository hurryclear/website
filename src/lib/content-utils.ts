// Pure helpers for dates, categories/tags, list URLs and draft filtering. Used by pages and src/lib/posts.ts.
// No Astro imports on purpose, so Node can unit-test this file directly (tests/content-utils.test.ts).

// UTC so a date like 2026-08-27 never shifts a day depending on the build machine's timezone.
const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "Aug 27, 2026" */
export function formatDate(date: Date): string {
  return dateFormat.format(date);
}

/** "2026-08-27", for <time datetime="..."> */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** "Learning in Public" -> "learning-in-public". Keeps any Unicode letters/numbers. */
export function slugifyTerm(name: string): string {
  return name
    .toLowerCase()
    // Spell out + and # first, so "C++", "C#" and "C" don't all collapse to "c".
    .replace(/\+/g, 'plus')
    .replace(/#/g, 'sharp')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/** Names with their slugs, in the order written. "NLP" and "nlp" are one term: the first spelling wins. */
export function uniqueTerms(names: string[]): { name: string; slug: string }[] {
  const bySlug = new Map<string, string>();
  for (const name of names) {
    const slug = slugifyTerm(name);
    if (slug && !bySlug.has(slug)) bySlug.set(slug, name);
  }
  return [...bySlug].map(([slug, name]) => ({ name, slug }));
}

export type TermCount = { name: string; slug: string; count: number };

/** Takes one list of term names per post. Groups by slug; a post counts once per term. */
export function countTerms(names: string[][]): TermCount[] {
  const bySlug = new Map<string, TermCount>();
  for (const postNames of names) {
    for (const { name, slug } of uniqueTerms(postNames)) {
      const existing = bySlug.get(slug);
      if (existing) existing.count++;
      else bySlug.set(slug, { name, slug, count: 1 });
    }
  }
  return [...bySlug.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en'));
}

/** The names a post carries, as written in its Markdown file. */
export type PostTopics = { category?: string; tags: string[] };

/** What the reader selected, as slugs. {} means "all posts". */
export type PostFilter = { category?: string; tag?: string };

/** The one rule for list URLs: /posts/, then an optional category, then an optional tag. */
export function postsUrl({ category, tag }: PostFilter): string {
  let url = '/posts/';
  if (category) url += `categories/${category}/`;
  if (tag) url += `tags/${tag}/`;
  return url;
}

/** True if the post has the selected category (if any) and the selected tag (if any). */
export function matchesFilter(post: PostTopics, { category, tag }: PostFilter): boolean {
  if (category && slugifyTerm(post.category ?? '') !== category) return false;
  if (tag && !post.tags.some((name) => slugifyTerm(name) === tag)) return false;
  return true;
}

/** Every filter that finds at least one post, plus {} for /posts/ itself. One page is built for each. */
export function listFilters(posts: PostTopics[]): PostFilter[] {
  const byUrl = new Map<string, PostFilter>();
  const add = (filter: PostFilter) => byUrl.set(postsUrl(filter), filter); // same URL = same page

  add({});
  for (const post of posts) {
    const category = slugifyTerm(post.category ?? '');
    if (category) add({ category });
    for (const { slug: tag } of uniqueTerms(post.tags)) {
      add({ tag });
      if (category) add({ category, tag });
    }
  }
  return [...byUrl.values()];
}

/**
 * Splits the posts into the pinned ones and all others. Both lists keep the order of `posts`.
 * Only the first `max` pinned posts count as pinned; the rest go to `others`, so no post is lost.
 */
export function splitPinned<T extends { data: { pinned: boolean } }>(
  posts: T[],
  max: number,
): { pinned: T[]; others: T[] } {
  const pinned = posts.filter((post) => post.data.pinned).slice(0, max);
  return { pinned, others: posts.filter((post) => !pinned.includes(post)) };
}

/** Drafts and future-dated posts show in `astro dev` but are hidden from the production build. */
export function isPublished(
  entry: { data: { draft: boolean; date: Date } },
  isProd: boolean,
  now: Date = new Date(),
): boolean {
  return !isProd || (!entry.data.draft && entry.data.date <= now);
}

/** Sort comparator: newest first. */
export function byDateDesc(a: { data: { date: Date } }, b: { data: { date: Date } }): number {
  return b.data.date.valueOf() - a.data.date.valueOf();
}
