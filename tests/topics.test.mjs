// Category and tag tests. They read dist-fixtures/, the site built from the example posts in tests/fixtures/posts/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { between, linksIn, readPage, textOf } from './helpers.mjs';

const fixture = (path) => readPage(path, 'dist-fixtures');
const list = (path) => between(fixture(path), '<ul id="posts"', '</ul>');
// Post links look like "/posts/<slug>/ Title"; category and tag links have more URL parts.
const titles = (path) => linksIn(list(path)).filter((l) => /^\/posts\/[^/]+\/ /.test(l)).map((l) => l.replace(/^\S+ /, ''));

test('each URL lists its posts, newest first', () => {
  assert.deepEqual(titles('posts/'), ['RAG notes', 'Fine-tuning a model', 'My site', 'Plain note']);
  assert.deepEqual(titles('posts/categories/ai/'), ['RAG notes', 'Fine-tuning a model']);
  assert.deepEqual(titles('posts/tags/python/'), ['RAG notes', 'My site']);
  assert.deepEqual(titles('posts/categories/ai/tags/python/'), ['RAG notes']);
});

test('symbol and Chinese tags: link and page agree', () => {
  const links = linksIn(list('posts/'));
  assert.ok(links.includes('/posts/tags/cplusplus/ #C++'));
  assert.ok(links.includes('/posts/tags/数据/ #数据'));
  assert.deepEqual(titles('posts/tags/cplusplus/'), ['My site']);
  assert.deepEqual(titles('posts/tags/数据/'), ['My site']);
});

test('overview: title, date, tags, description in order, no category, repeated tag once', () => {
  const first = between(list('posts/'), '<li', '</li>');
  assert.deepEqual(linksIn(first), [
    '/posts/rag-notes/ RAG notes',
    '/posts/tags/nlp/ #NLP',
    '/posts/tags/python/ #python',
  ]);
  const order = ['RAG notes', 'Mar 2, 2026', '#NLP', 'Searching my own notes.'].map((s) => first.indexOf(s));
  assert.ok(order[0] > -1);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(textOf(first), /Mar 2, 2026 \/ #NLP, #python Searching/);
});

test('list pages have only a hidden heading, and a matching tab title', () => {
  const html = fixture('posts/categories/ai/tags/nlp/');
  assert.match(html, /<title>AI, NLP :: Hur Jiang<\/title>/);
  assert.match(html, /<h1 class="sr-only">AI, NLP<\/h1>/);
  assert.match(fixture('posts/'), /<h1 class="sr-only">Posts<\/h1>/);
});

test('a post page shows date / tags, without the category', () => {
  const article = between(fixture('posts/rag-notes/'), '<article', '</article>');
  assert.deepEqual(linksIn(article), ['/posts/tags/nlp/ #NLP', '/posts/tags/python/ #python']);
  assert.match(textOf(article), /Mar 2, 2026 \/ #NLP, #python/);
  assert.doesNotMatch(textOf(between(fixture('posts/plain/'), '<article', '</article>')), /\//);
});

test('topics of drafts and future posts get no page', () => {
  for (const path of ['posts/draft/', 'posts/future/', 'posts/tags/secret/', 'posts/tags/later/']) {
    assert.throws(() => fixture(path), /Missing build output/);
  }
  assert.doesNotMatch(fixture('posts/'), /\/tags\/(secret|later)\//);
});

test('combinations without posts and the old URLs are not built', () => {
  assert.throws(() => fixture('posts/categories/projects/tags/nlp/'), /Missing build output/);
  assert.throws(() => fixture('categories/'), /Missing build output/);
  assert.throws(() => fixture('tags/'), /Missing build output/);
});

const aside = (path) => between(fixture(path), '<aside', '</aside>');
// On the home page the right column shows the profile first. The choices start at the "Categories" heading.
const topicsIn = (html) => html.slice(html.indexOf('>Categories</h2>'));
const rail = (path) => topicsIn(aside(path));
const selected = (html) => linksIn((html.match(/<a\b[^>]*aria-current="true"[^>]*>[\s\S]*?<\/a>/g) ?? []).join(''));

test('rail on /posts/ lists all categories and tags with counts', () => {
  assert.deepEqual(linksIn(rail('posts/')), [
    '/ All 4',
    '/posts/categories/ai/ AI 2',
    '/posts/categories/projects/ Projects 1',
    '/posts/tags/nlp/ NLP 2',
    '/posts/tags/python/ python 2',
    '/posts/tags/cplusplus/ C++ 1',
    '/posts/tags/数据/ 数据 1',
  ]);
  assert.deepEqual(selected(rail('posts/')), ['/ All 4']);
});

test('picking a category narrows the tags; picking a tag keeps the category', () => {
  assert.deepEqual(linksIn(rail('posts/categories/ai/')), [
    '/ All 4',
    '/posts/categories/ai/ AI 2',
    '/posts/categories/projects/ Projects 1',
    '/posts/categories/ai/tags/nlp/ NLP 2',
    '/posts/categories/ai/tags/python/ python 1',
  ]);
  assert.deepEqual(selected(rail('posts/categories/ai/')), ['/posts/categories/ai/ AI 2']);
});

test('the selected tag links to the page without it', () => {
  assert.deepEqual(selected(rail('posts/categories/ai/tags/nlp/')), ['/posts/categories/ai/ AI 2', '/posts/categories/ai/ NLP 2']);
  assert.deepEqual(selected(rail('posts/tags/nlp/')), ['/ NLP 2']);
});

test('a post page shows the full rail with nothing selected', () => {
  assert.deepEqual(linksIn(rail('posts/rag-notes/')), linksIn(rail('posts/')));
  assert.deepEqual(selected(rail('posts/rag-notes/')), []);
});

test('phones get the same choices in a closed section above the list', () => {
  const html = fixture('posts/categories/ai/tags/nlp/');
  const details = between(html, '<details', '</details>');
  assert.doesNotMatch(details, /<details[^>]*\sopen/);
  assert.match(details, /<details[^>]*class="[^"]*lg:hidden/);
  assert.match(between(details, '<summary', '</summary>'), /Filter: AI, NLP/);
  assert.match(between(fixture('posts/'), '<summary', '</summary>'), /Filter: All/);
  assert.deepEqual(linksIn(details), linksIn(rail('posts/categories/ai/tags/nlp/')));
  assert.ok(html.indexOf('<details') < html.indexOf('<ul id="posts"'));
  assert.doesNotMatch(fixture('posts/rag-notes/'), /<details/);
});

test('list pages load no script beyond what the privacy page loads', () => {
  const scripts = (html) => (html.match(/<script\b/g) ?? []).length;
  assert.equal(scripts(fixture('posts/')), scripts(fixture('privacy/')));
  assert.equal(scripts(fixture('')), scripts(fixture('privacy/')));
});

test('home shows pinned posts in full, then all others as compact rows, newest first', () => {
  const html = fixture('');
  const pinned = list('');
  // Drafts and future posts are pinned in the fixtures too, but must not show up.
  assert.deepEqual(titles(''), ['My site']);
  assert.match(pinned, /How I built it\./);
  assert.match(pinned, /#python/);

  const compact = between(html, '<ul id="more-posts"', '</ul>');
  assert.deepEqual(linksIn(compact), [
    '/posts/rag-notes/ RAG notes',
    '/posts/categories/ai/ AI',
    '/posts/fine-tuning/ Fine-tuning a model',
    '/posts/categories/ai/ AI',
    '/posts/plain/ Plain note',
  ]);
  assert.match(compact, /<time datetime="2026-03-02"[^>]*>\s*Mar 2, 2026\s*<\/time>/);
  assert.doesNotMatch(compact, /Searching my own notes/);
});

test('only pinned posts on the home page have a picture', () => {
  assert.match(list(''), /<img[^>]+src="[^"]+\.webp"[^>]*class="post-picture/);
  assert.doesNotMatch(between(fixture(''), '<ul id="more-posts"', '</ul>'), /post-picture/);
  assert.doesNotMatch(list('posts/'), /post-picture/);
});

test('home order: introduction, "Posts", phone filter, pinned posts, "More posts", compact list', () => {
  const html = fixture('');
  const order = ['<article', '>Posts</h2>', '<details', '<ul id="posts"', '>More posts</h2>', '<ul id="more-posts"']
    .map((s) => html.indexOf(s));
  assert.ok(!order.includes(-1), String(order));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(between(html, '<summary', '</summary>'), /Filter: All/);
});

test('only the home page shows the profile, above the topics', () => {
  const home = aside('');
  assert.ok(home.indexOf('profile-avatar') > -1);
  assert.ok(home.indexOf('profile-avatar') < home.indexOf('>Categories</h2>'));
  for (const path of ['posts/', 'posts/categories/ai/', 'posts/tags/nlp/', 'posts/rag-notes/', 'about/', 'privacy/', 'search/', '404.html']) {
    assert.doesNotMatch(fixture(path), /profile-avatar|More about me/, path);
  }
  assert.deepEqual(linksIn(rail('')), linksIn(rail('posts/')));
  assert.deepEqual(selected(rail('')), ['/ All 4']);
  assert.doesNotMatch(fixture('about/'), /<aside/);
});

// Runs `npm run build` with other example posts, after the builds in `npm run test:build`.
function build(dir) {
  return spawnSync('npm', ['run', 'build', '--', '--outDir', `dist-fixtures/${dir}`], {
    env: { ...process.env, POSTS_DIR: `./tests/fixtures/${dir}` },
    encoding: 'utf8',
  });
}

test('a site without any categories or tags has no empty section and no stray slash', () => {
  assert.equal(build('no-topics').status, 0);
  const html = readPage('posts/', 'dist-fixtures/no-topics');
  assert.deepEqual(linksIn(topicsIn(between(html, '<aside', '</aside>'))), ['/ All 1']);
  assert.doesNotMatch(between(html, '<aside', '</aside>'), />Tags</);
  assert.doesNotMatch(textOf(between(html, '<ul id="posts"', '</ul>')), /\//);

  // Nothing is pinned either, so the home page has only the compact list, under one heading.
  const home = readPage('', 'dist-fixtures/no-topics');
  assert.deepEqual(linksIn(between(home, '<ul id="more-posts"', '</ul>')), ['/posts/plain/ Plain note']);
  assert.match(home, />Posts<\/h2>/);
  assert.doesNotMatch(home, /More posts|<ul id="posts"/);
});

test('home without unpinned posts has no empty "More posts" section', () => {
  assert.equal(build('all-pinned').status, 0);
  const home = readPage('', 'dist-fixtures/all-pinned');
  assert.deepEqual(linksIn(between(home, '<ul id="posts"', '</ul>')), ['/posts/post/ Pinned note']);
  assert.doesNotMatch(home, /More posts|<ul id="more-posts"|Nothing here yet/);
  // The picture is optional: this post has no `image:`, so there is no picture and no empty box.
  assert.doesNotMatch(between(home, '<ul id="posts"', '</ul>'), /post-picture|<img/);
});

// Astro caches posts between builds, and an empty posts folder doesn't clear that cache.
// `--force` in the build script does. Without it, example posts could end up on the real site.
test('a build never contains posts from an earlier build', () => {
  assert.equal(build('no-posts').status, 0);
  const html = readPage('posts/', 'dist-fixtures/no-posts');
  assert.match(html, /Nothing here yet\./);
  assert.deepEqual(linksIn(topicsIn(between(html, '<aside', '</aside>'))), ['/ All 0']);
  assert.match(readPage('', 'dist-fixtures/no-posts'), /Nothing here yet\./);
});

test('a tag without letters or numbers stops the build and says why', () => {
  const run = build('symbol-tag');
  assert.notEqual(run.status, 0);
  assert.match(run.stdout + run.stderr, /tags\.1: a tag needs at least one letter or number/);
});

test('an unknown category or field stops the build and names it', () => {
  const unknown = build('unknown-category');
  assert.notEqual(unknown.status, 0);
  assert.match(unknown.stdout + unknown.stderr, /category: Invalid option: expected one of "AI"\|"Projects"/);
  const old = build('old-field');
  assert.notEqual(old.status, 0);
  assert.match(old.stdout + old.stderr, /Unrecognized key: "categories"/);
});
