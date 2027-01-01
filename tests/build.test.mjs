// Build-output tests: run after `astro build` and assert on the HTML/CSS in dist/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { between, readPage } from './helpers.mjs';

test('home page builds and links a stylesheet containing prose and dark styles', () => {
  const html = readPage('');
  const href = html.match(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/)?.[1];
  assert.ok(href, 'stylesheet link');
  const css = readFileSync(join('dist', href), 'utf8');
  assert.match(css, /\.prose\b/);
  assert.match(css, /\.dark/); // class-based dark variant is compiled
});

test('base layout: title, meta, header, footer', () => {
  const html = readPage('');
  assert.match(html, /<title>Hur Jiang<\/title>/);
  assert.match(html, /<meta name="description" content="personal site">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/hurryclear\.com\/">/);
  assert.match(html, /<a[^>]+href="\/search\/"/);
  assert.match(html, /©\s*\d{4}\s*Hur Jiang/);
  assert.match(html, /href="https:\/\/github\.com\/hurryclear\/website\/blob\/main\/src\//);
  assert.match(html, /<a[^>]+href="\/privacy\/"/);
});

test('every page links the site icon, and both icon files are in the build', () => {
  for (const page of ['', 'about/', 'posts/hello-world/', '404.html']) {
    const html = readPage(page);
    assert.match(html, /<link rel="icon" href="\/favicon\.ico" sizes="32x32">/, page);
    assert.match(html, /<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml">/, page);
  }
  // The SVG changes its ink color for dark browser tabs.
  assert.match(readFileSync(join('dist', 'favicon.svg'), 'utf8'), /prefers-color-scheme: dark/);
  // A real .ico starts with the bytes 00 00 01 00 (the old file was a PNG with the wrong name).
  assert.deepEqual([...readFileSync(join('dist', 'favicon.ico')).subarray(0, 4)], [0, 0, 1, 0]);
});

// Runs the inline theme script from dist/index.html against a fake browser; returns the classes it added.
function runThemeScript({ storage, osDark }) {
  const html = readPage('');
  const script = html.match(/<script>([^<]*prefers-color-scheme[^<]*)<\/script>/)?.[1];
  assert.ok(script, 'inline theme script found');
  const added = [];
  const sandbox = {
    matchMedia: () => ({ matches: osDark }),
    document: { documentElement: { classList: { add: (c) => added.push(c) } } },
  };
  if (storage === 'blocked') {
    Object.defineProperty(sandbox, 'localStorage', { get() { throw new Error('blocked'); } });
  } else {
    sandbox.localStorage = storage;
  }
  vm.runInNewContext(script, sandbox);
  return added;
}

test('no-flash theme script runs before the stylesheet', () => {
  const html = readPage('');
  const script = html.indexOf('prefers-color-scheme');
  const css = html.search(/<link[^>]+rel="stylesheet"/);
  assert.ok(script > -1 && script < css, 'inline theme script precedes CSS');
});

test('theme script follows the OS when storage is blocked', () => {
  assert.deepEqual(runThemeScript({ storage: 'blocked', osDark: true }), ['dark']);
});

test('theme script respects a stored light choice over a dark OS', () => {
  assert.deepEqual(runThemeScript({ storage: { theme: 'light' }, osDark: true }), []);
});

test('theme toggle is a hydrated React island', () => {
  assert.match(readPage(''), /<astro-island[^>]+component-url="[^"]*ThemeToggle/);
});

test('home nav item is current on home', () => {
  assert.match(readPage(''), /<a[^>]+href="\/"[^>]+aria-current="page"/);
});

test('the Posts page is not linked, but still built', () => {
  for (const path of ['', 'about/', 'posts/', 'posts/hello-world/']) {
    assert.doesNotMatch(readPage(path), /href="\/posts\/"/, path);
  }
  assert.match(readPage(''), /href="\/posts\/hello-world\/"[^>]*>\s*Hello World/);
});

test('home renders essay and profile rail', () => {
  const html = readPage('');
  // Only check that there is some text, so editing home.md never breaks this test.
  assert.match(html, /<article[^>]*>[\s\S]*?<p>[^<]+/);
  // Astro puts src before class, so match the tag and check both attributes inside it.
  const img = html.match(/<img[^>]*class="[^"]*profile-avatar[^"]*"[^>]*>/)?.[0] ?? '';
  assert.match(img, /src="[^"]+\.webp"/);
  // Name, bio and links come from profile.md. Only check that they are there, so editing them never breaks this test.
  const rail = between(html, '<aside', '</aside>');
  assert.match(rail, /<h2[^>]*>[^<]+<\/h2>\s*<div[^>]*>\s*<p>[^<]+/);
  assert.match(rail, /<a href="https:[^"]+" target="_blank"/);
});

test('about and privacy pages', () => {
  const about = readPage('about/');
  assert.match(about, /<title>About :: Hur Jiang<\/title>/);
  assert.match(about, /<h1[^>]*>Education<\/h1>/);
  assert.match(about, /<a[^>]+href="\/about\/"[^>]+aria-current="page"/);
  assert.match(readPage('privacy/'), /This site does not collect personal data/);
});

test('posts list shows hello world with formatted date', () => {
  const html = readPage('posts/');
  assert.match(html, /<title>Posts :: Hur Jiang<\/title>/);
  assert.match(html, /href="\/posts\/hello-world\/"[^>]*>\s*Hello World/);
  assert.match(html, /<time datetime="2026-08-27">Aug 27, 2026<\/time>/);
});

test('single post', () => {
  const html = readPage('posts/hello-world/');
  assert.match(html, /<title>Hello World :: Hur Jiang<\/title>/);
  assert.match(html, /First post on the new site\./);
  assert.match(html, /This is the first post\./);
  assert.match(html, /blob\/main\/src\/content\/posts\/hello-world\.md/);
});

test('drafts never ship', () => {
  assert.throws(() => readPage('posts/zz-draft-fixture/'));
  assert.doesNotMatch(readPage('posts/'), /Draft Fixture/);
});

test('404 page', () => {
  const html = readPage('404.html');
  assert.match(html, /Page not found/);
  assert.match(html, /<a[^>]+href="\/"[^>]*>\s*Go back home/);
  assert.doesNotMatch(html, /profile-avatar/); // no rail
  assert.doesNotMatch(html, /rel="canonical"/); // a canonical on a 404 would point at the wrong URL
});

test('built HTML has no author-only comments', () => {
  // <!--astro:end--> is Astro's own island marker; anything else is a leaked template comment.
  assert.doesNotMatch(readPage(''), /<!--(?!astro:end)/);
});

test('search placeholder', () => {
  const html = readPage('search/');
  assert.match(html, /<title>Search :: Hur Jiang<\/title>/);
  assert.match(html, /Search is coming soon\./);
  assert.doesNotMatch(html, /profile-avatar/);
});

test('cloudflare serves dist on hurryclear.com with the 404 page', () => {
  const cfg = readFileSync('wrangler.jsonc', 'utf8');
  assert.match(cfg, /"directory":\s*"\.\/dist"/);
  assert.match(cfg, /"not_found_handling":\s*"404-page"/);
  assert.match(cfg, /"pattern":\s*"hurryclear\.com",\s*"custom_domain":\s*true/);
});
