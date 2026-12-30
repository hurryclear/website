// Shared post queries (published posts, category/tag counts). Used by the post pages and the right column.
import { getCollection, type CollectionEntry } from 'astro:content';
import {
  byDateDesc, countTerms, isPublished, matchesFilter,
  type PostFilter, type TermCount,
} from '@lib/content-utils';

type Post = CollectionEntry<'posts'>;

// getCollection reads the `posts` collection defined in src/content.config.ts.
// import.meta.env.PROD is true in `astro build`, false in `astro dev`.
export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', (e) => isPublished(e, import.meta.env.PROD));
  return posts.sort(byDateDesc);
}

/**
 * What the reader can choose from, with post counts.
 * Categories always cover all posts. Tags cover only the selected category, if there is one.
 */
export async function getTopics(
  filter: PostFilter = {},
): Promise<{ total: number; categories: TermCount[]; tags: TermCount[] }> {
  const posts = await getPublishedPosts();
  const inCategory = posts.filter((p) => matchesFilter(p.data, { category: filter.category }));
  return {
    total: posts.length,
    // countTerms takes a list of names per post, so a post's one category becomes a list of 0 or 1 names.
    categories: countTerms(posts.map((p) => (p.data.category ? [p.data.category] : []))),
    tags: countTerms(inCategory.map((p) => p.data.tags)),
  };
}
