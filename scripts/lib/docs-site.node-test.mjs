import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frontmatter, pageFile, route, linkTarget, privateLinkDefects } from './docs-site.mjs';

test('private repository links are limited to the explicit moved records', () => {
 const repositories = ['b4mad-technologies/sk-server', 'b4mad-technologies/sk-meta', 'b4mad-technologies/sk-npc-host', 'b4mad-technologies/sk-operations', 'b4arena/spellkave'];
 for (const repository of repositories) {
   for (const link of [`[record](https://github.com/${repository}/blob/main/adr/example.md)`, `[record]: https://github.com/${repository}`, `<https://github.com/${repository}#readme>`, `<a href="//github.com/${repository}.git">record</a>`]) {
     assert.equal(privateLinkDefects('docs/new.md', link).length, 1);
     assert.equal(privateLinkDefects('adr/new.md', link).length, 1);
     for (const record of ['adr/0096-runtime-rendered-dm-content.md', 'adr/0115-adventure-package-cut.md']) assert.deepEqual(privateLinkDefects(record, link), []);
   }
 }
 assert.deepEqual(privateLinkDefects('docs/new.md', '[public](https://github.com/b4mad-technologies/sk-server-tools) `b4mad-technologies/sk-meta`'), []);
});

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
