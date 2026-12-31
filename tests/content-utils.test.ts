// Unit tests for src/lib/content-utils.ts. Run by Node's built-in test runner (npm run test:unit).
// Relative import with .ts extension because Node doesn't resolve tsconfig aliases.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDate, isoDate, slugifyTerm, countTerms, isPublished,
  uniqueTerms, postsUrl, matchesFilter, listFilters, splitPinned,
} from '../src/lib/content-utils.ts';

test('formatDate is timezone-proof', () => {
  assert.equal(formatDate(new Date('2026-08-27')), 'Aug 27, 2026');
  assert.equal(isoDate(new Date('2026-08-27')), '2026-08-27');
});
test('slugifyTerm', () => {
  assert.equal(slugifyTerm('Learning in Public'), 'learning-in-public');
  assert.equal(slugifyTerm('  Astro  '), 'astro');
  assert.equal(slugifyTerm('数据'), '数据');
  assert.equal(slugifyTerm('C++ / Rust!'), 'cplusplus-rust');
  assert.equal(slugifyTerm('C#'), 'csharp');
  assert.equal(slugifyTerm('C'), 'c');
  assert.equal(slugifyTerm('!!!'), '');
});
test('countTerms merges case variants and sorts by count', () => {
  assert.deepEqual(countTerms([['Astro', 'NLP'], ['astro'], ['NLP', 'NLP']]), [
    { name: 'Astro', slug: 'astro', count: 2 },
    { name: 'NLP', slug: 'nlp', count: 2 },
  ]);
  assert.deepEqual(countTerms([]), []);
});
test('countTerms skips names that slugify to nothing', () => {
  assert.deepEqual(countTerms([['!!!', 'Astro']]), [{ name: 'Astro', slug: 'astro', count: 1 }]);
});
test('countTerms keeps C, C++ and C# apart', () => {
  assert.equal(countTerms([['C', 'C++', 'C#']]).length, 3);
});
test('isPublished hides drafts only in production', () => {
  const now = new Date('2026-10-29');
  const draft = { data: { draft: true, date: new Date('2026-01-01') } };
  assert.equal(isPublished(draft, true, now), false);
  assert.equal(isPublished(draft, false, now), true);
});
test('isPublished hides future posts in production but shows them in dev', () => {
  const now = new Date('2026-10-29');
  const future = { data: { draft: false, date: new Date('2026-12-01') } };
  const past = { data: { draft: false, date: new Date('2026-10-01') } };
  assert.equal(isPublished(future, true, now), false);
  assert.equal(isPublished(future, false, now), true);
  assert.equal(isPublished(past, true, now), true);
});
test('uniqueTerms keeps order, merges case variants, drops empty slugs', () => {
  assert.deepEqual(uniqueTerms(['NLP', 'python', 'nlp', '!!!']), [
    { name: 'NLP', slug: 'nlp' },
    { name: 'python', slug: 'python' },
  ]);
});
test('postsUrl follows one rule', () => {
  assert.equal(postsUrl({}), '/posts/');
  assert.equal(postsUrl({ category: 'ai' }), '/posts/categories/ai/');
  assert.equal(postsUrl({ tag: 'nlp' }), '/posts/tags/nlp/');
  assert.equal(postsUrl({ category: 'ai', tag: 'nlp' }), '/posts/categories/ai/tags/nlp/');
});
test('matchesFilter needs every selected part to match', () => {
  const post = { category: 'AI', tags: ['NLP'] };
  assert.equal(matchesFilter(post, {}), true);
  assert.equal(matchesFilter(post, { category: 'ai', tag: 'nlp' }), true);
  assert.equal(matchesFilter(post, { category: 'projects', tag: 'nlp' }), false);
  assert.equal(matchesFilter(post, { category: 'ai', tag: 'python' }), false);
  assert.equal(matchesFilter({ tags: [] }, { category: 'ai' }), false);
});
test('listFilters returns each combination that has posts, once', () => {
  const urls = listFilters([
    { category: 'AI', tags: ['NLP', 'nlp'] },
    { category: 'AI', tags: ['nlp'] },
    { tags: ['python'] },
  ]).map(postsUrl);
  assert.deepEqual(urls.sort(), [
    '/posts/',
    '/posts/categories/ai/',
    '/posts/categories/ai/tags/nlp/',
    '/posts/tags/nlp/',
    '/posts/tags/python/',
  ]);
  assert.deepEqual(listFilters([]), [{}]); // /posts/ exists even with no posts
});
// "a*" means post "a" is pinned. Returns the ids in each list, e.g. ['a', 'b c'].
function split(ids: string, max: number) {
  const posts = ids.split(' ').map((id) => ({ id: id[0], data: { pinned: id.endsWith('*') } }));
  const { pinned, others } = splitPinned(posts, max);
  return [pinned, others].map((list) => list.map((post) => post.id).join(' '));
}
test('splitPinned keeps the order in both lists', () => {
  assert.deepEqual(split('a b* c d*', 5), ['b d', 'a c']);
});
test('splitPinned: pinned posts over the limit stay in the other list, in date order', () => {
  assert.deepEqual(split('a* b* c* d* e* f g* h', 5), ['a b c d e', 'f g h']);
});
test('splitPinned: nothing pinned, everything pinned', () => {
  assert.deepEqual(split('a b', 5), ['', 'a b']);
  assert.deepEqual(split('a* b*', 5), ['a b', '']);
});
