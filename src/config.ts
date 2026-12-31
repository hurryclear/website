// Site-wide constants: title, navigation, categories. Used by layouts, header and footer.
// The profile on the home page is content: edit it in src/content/profile/profile.md.

// Must match the file names (without .svg) in src/assets/icons/.
export const ICON_NAMES = [
  'search', 'brand-github', 'brand-linkedin', 'menu-2', 'chevron-right', 'hash',
  'category-2', 'brightness-down', 'moon-stars', 'language', 'calendar',
] as const;
export type IconName = (typeof ICON_NAMES)[number];

export const SITE = {
  title: 'Hur Jiang',
  description: 'personal site',
  author: { email: 'hurjiangde@gmail.com' },
  repoUrl: 'https://github.com/hurryclear/website',
  repoBranch: 'main',
};

// The big buckets a post can be in (`category: 'AI'` in its Markdown file). Add a new one here first,
// then restart the dev server: a running one keeps using the old list.
// src/content.config.ts checks posts against this list, so a misspelled category stops the build.
export const CATEGORIES = ['AI', 'Projects'] as const;

// How many pinned posts (`pinned: true` in the Markdown file) the home page shows with a description.
// If more are pinned, the newest ones win and the others go to the compact list.
export const MAX_PINNED = 5;

export const MAIN_NAV: { label: string; href: string }[] = [
  { label: 'Home', href: '/' },
  // To bring the Posts page back into the menu, add: { label: 'Posts', href: '/posts/' },
  { label: 'About', href: '/about/' },
];

// The "Source" link is computed in the Footer from SITE.repoUrl.
export const FOOTER_NAV: { label: string; href: string }[] = [
  { label: 'Privacy', href: '/privacy/' },
];
