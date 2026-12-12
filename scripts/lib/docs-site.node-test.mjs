import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frontmatter, pageFile, route, linkTarget } from './docs-site.mjs';

test('README routes preserve directory structure including hidden paths', () => {
 assert.equal(pageFile('.github/README.md'), '.github/index.md');
 assert.equal(route('README.md'), '/');
 assert.equal(route('packages/sample/README.md'), '/packages/sample/');
});
test('flat metadata keeps quoted punctuation and inline lists', () => {
 const doc = frontmatter('---\ntitle: "A: B"\naudience: [author, developer]\n---\n# Body');
 assert.equal(doc.fields.title, 'A: B');
 assert.deepEqual(doc.fields.audience, ['author', 'developer']);
 assert.equal(doc.body, '# Body');
});
test('relative links resolve from original source, including fragments and files', () => {
 const files = new Set(['README.md', 'docs/guide.md', 'packages/data.toml']);
 assert.deepEqual(linkTarget('docs/guide.md', '../README.md#start', files), { file: 'README.md', page: true, suffix: '#start' });
 assert.equal(linkTarget('README.md', 'packages/data.toml', files).page, false);
 assert.equal(linkTarget('README.md', 'missing.md', files), undefined);
 assert.equal(linkTarget('README.md', 'https://example.com', files), undefined);
});
