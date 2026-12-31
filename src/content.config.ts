// Content collections: defines the shape (schema) of everything under src/content/.
// Astro reads this file by name. Relative imports only here, as aliases aren't resolved in this file.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES, ICON_NAMES } from './config';
import { slugifyTerm } from './lib/content-utils';

// Blog posts: src/content/posts/*.md, entry id = file name without extension.
const posts = defineCollection({
  // POSTS_DIR is only set by `npm run test:build`, to build the example posts in tests/fixtures/.
  loader: glob({ pattern: '**/*.md', base: import.meta.env.POSTS_DIR ?? './src/content/posts' }),
  // strictObject: a field that isn't listed here (a typo like `tag:`) is an error instead of being ignored.
  // `image` comes from Astro: it checks that the picture file exists and lets Astro resize it.
  schema: ({ image }) => z.strictObject({
    title: z.string(),
    // Write dates as YYYY-MM-DD. A time plus offset can land on the previous UTC day, so reject it.
    date: z.coerce.date().refine((d) => d.getTime() % 86_400_000 === 0, {
      message: 'date must be date-only (YYYY-MM-DD), without a time',
    }),
    description: z.string().optional(),
    draft: z.boolean().default(false),
    pinned: z.boolean().default(false), // shown with its description at the top of the home page's list
    image: image().optional(), // small picture for a pinned post, a path relative to the Markdown file
    category: z.enum(CATEGORIES).optional(),
    // A tag's URL is made from its letters and numbers, so a tag like '🚀' would have no page.
    tags: z.array(
      z.string().refine((name) => slugifyTerm(name) !== '', {
        message: 'a tag needs at least one letter or number',
      }),
    ).default([]),
  }),
});

// Standalone pages (home text, about, privacy): src/content/pages/*.md
const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(), // may be '' (the about page shows no title)
    description: z.string().optional(),
  }),
});

// The profile on the home page: src/content/profile/profile.md. The Markdown text is the bio.
const profile = defineCollection({
  loader: glob({ pattern: 'profile.md', base: './src/content/profile' }),
  schema: ({ image }) => z.strictObject({
    name: z.string(),
    photo: image(), // a path relative to the Markdown file
    links: z.array(
      z.strictObject({
        title: z.string(), // shown when the mouse is over the icon
        icon: z.enum(ICON_NAMES),
        url: z.url(),
      }),
    ).default([]),
  }),
});

export const collections = { posts, pages, profile };
