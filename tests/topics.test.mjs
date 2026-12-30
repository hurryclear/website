// Category and tag tests. They read dist-fixtures/, the site built from the example posts in tests/fixtures/posts/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { between, linksIn, readPage } from './helpers.mjs';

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

test('overview: title, date, category, tags, description in order, repeated tag once', () => {
  const first = between(list('posts/'), '<li', '</li>');
  assert.deepEqual(linksIn(first), [
    '/posts/rag-notes/ RAG notes',
    '/posts/categories/ai/ AI',
    '/posts/tags/nlp/ #NLP',
    '/posts/tags/python/ #python',
  ]);
  const order = ['RAG notes', 'Mar 2, 2026', '/posts/categories/ai/', '#NLP', 'Searching my own notes.'].map((s) => first.indexOf(s));
  assert.ok(order[0] > -1);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test('list pages have only a hidden heading, and a matching tab title', () => {
  const html = fixture('posts/categories/ai/tags/nlp/');
  assert.match(html, /<title>AI, NLP :: Hur Jiang<\/title>/);
  assert.match(html, /<h1 class="sr-only">AI, NLP<\/h1>/);
  assert.match(fixture('posts/'), /<h1 class="sr-only">Posts<\/h1>/);
});

test('a post page links its category and tags', () => {
  const links = linksIn(between(fixture('posts/rag-notes/'), '<article', '</article>'));
  assert.deepEqual(links, ['/posts/categories/ai/ AI', '/posts/tags/nlp/ #NLP', '/posts/tags/python/ #python']);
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

// Runs after both builds. These stop while reading the posts, so nothing is written to disk.
function failedBuild(dir) {
  const run = spawnSync('npx', ['astro', 'build', '--outDir', 'dist-fixtures/bad'], {
    env: { ...process.env, POSTS_DIR: `./tests/fixtures/${dir}` },
    encoding: 'utf8',
  });
  assert.notEqual(run.status, 0);
  return run.stdout + run.stderr;
}

test('an unknown category or field stops the build and names it', () => {
  assert.match(failedBuild('unknown-category'), /category: Invalid option: expected one of "AI"\|"Projects"/);
  assert.match(failedBuild('old-field'), /Unrecognized key: "categories"/);
});
