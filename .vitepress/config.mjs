import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildInfo, createCorpus, docsConfig, readGit, writeCorpus } from '@spellkave/docs-theme/build';
import { root, repository, catalog, dates, groups, pageFile, route, slug, linkTarget } from '../scripts/lib/docs-site.mjs';

const entries = catalog();
const build = buildInfo(root);
const tracked = new Set(readGit(root, ['ls-files', '-z']).split('\0').filter(Boolean));
const updated = dates();
const metadata = Object.fromEntries(entries.map((entry) => [entry.source, { ...entry, updated: updated.get(entry.source) ?? null }]));
const corpus = createCorpus({ root, site: 'content', repository: 'b4mad-technologies/sk-content', build, route, metadata });
const srcDir = join(root, '.vitepress/src');
rmSync(srcDir, { recursive: true, force: true });
const sourceByPage = new Map();
for (const entry of entries) {
  const target = pageFile(entry.source);
  if (sourceByPage.has(target) || target === 'status.md') throw new Error(`Page route collision: ${target}`);
  sourceByPage.set(target, entry.source);
  mkdirSync(dirname(join(srcDir, target)), { recursive: true });
  // Render declared metadata without changing the source/raw bytes.
  const body = /^# /m.test(entry.body) ? entry.body : `# ${entry.title}\n\n${entry.body}`;
  writeFileSync(join(srcDir, target), `---\ntitle: ${JSON.stringify(entry.title)}\n---\n\n${body}`);
}
writeFileSync(join(srcDir, 'status.md'), '# Documentation status\n\n<DocsStatus />\n');
const sidebar = groups.flatMap((group) => {
  const members = entries.filter((entry) => entry.group === group);
  if (!members.length && group !== 'Status') return [];
  const items = group === 'Content'
    ? [{ text: `Content inventory (${members.length - 1} files)`, link: '/docs/content' }]
    : members.map((entry) => ({ text: entry.title, link: route(entry.source) }));
  if (group === 'Status') items.unshift({ text: 'Documentation status', link: '/status' });
  return [{ text: group, collapsed: group !== 'Start here', items }];
});
const tag = readGit(root, ['describe', '--tags', '--abbrev=0']).trim();
const units = Object.fromEntries([...tracked].filter((file) => /^packages\/[^/]+\/package\.json$/.test(file)).map((file) => {
 const pkg = JSON.parse(readFileSync(join(root, file), 'utf8')); return [pkg.name, pkg.version];
}));
const checksFile = join(root, '.vitepress/checks.json');
const recorded = existsSync(checksFile) ? JSON.parse(readFileSync(checksFile, 'utf8')) : 'Not available: run scripts/docs-site-build.';
const shared = docsConfig({ root, site: 'content', name: 'Content', isPublic: true, repository, build, sidebar,
 status: { corpus, branch: process.env.WORKERS_CI_BRANCH || process.env.GITHUB_HEAD_REF || readGit(root, ['branch', '--show-current']).trim(),
 release: tag ? { Tag: tag, Date: readGit(root, ['log', '-1', '--format=%cs', tag]).trim(), 'Commits on main since tag': readGit(root, ['rev-list', '--count', `${tag}..origin/main`]).trim() || 'Not available' } : 'Not available: this repository has no release tags.',
 units, tests: { 'Vitest test files': [...tracked].filter((file) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(file)).length, 'Test case count by tier': 'Not available: the repository does not publish test counts by tier.' }, checks: recorded }
});
export default {
 // Keep rendering and search indexing bounded for the large content corpus.
 ...shared, buildConcurrency: 8, metaChunk: true, srcDir, outDir: join(root, '.vitepress/dist'), cacheDir: join(root, '.vitepress/cache'),
 // Preserve ordinary HTML while treating content placeholders as literal text.
 markdown: { html: true, anchor: { slugify: slug }, config(md) {
   const htmlTags = new Set('a b br code details div em i img kbd li ol p pre span strong sub summary sup table tbody td th thead tr ul'.split(' '));
   for (const rule of ['html_inline', 'html_block']) md.renderer.rules[rule] = (tokens, index, options, env) => {
     if (env.relativePath === 'status.md') return tokens[index].content;
     return tokens[index].content.replace(/<\/?([a-z][\w-]*)(?=[\s>/])/gi, (tag, name) => htmlTags.has(name.toLowerCase()) ? tag : '&lt;' + tag.slice(1));
   };
   const renderText = md.renderer.rules.text;
   md.renderer.rules.text = (...args) => renderText(...args).replaceAll('{{', '&#123;&#123;');
   const inline = md.renderer.rules.code_inline;
   md.renderer.rules.code_inline = (tokens, index, ...args) => { tokens[index].attrSet('v-pre', ''); return inline(tokens, index, ...args); };
   md.core.ruler.push('content-repository-links', (state) => {
    const from = sourceByPage.get(state.env.relativePath);
    if (!from) return;
    // The Status component is injected below; source pages remain plain Markdown.
    for (const token of state.tokens) for (const child of token.children ?? []) {
      if (!['link_open', 'image'].includes(child.type)) continue;
      const attr = child.type === 'image' ? 'src' : 'href';
      const href = child.attrGet(attr);
      // Preserve same-page anchors: local search recognizes heading permalinks by their fragment.
      if (href?.startsWith('#')) continue;
      const target = linkTarget(from, href, tracked);
      if (!target) continue;
      child.attrSet(attr, target.page ? route(target.file) + target.suffix : `${repository}/${target.directory ? 'tree' : child.type === 'image' ? 'raw' : 'blob'}/${build.revision}/${encodeURI(target.file)}${target.suffix}`);
    }
   });
 } },
 transformPageData(page) {
   shared.transformPageData(page);
 },
 // Let the shared theme render its Status component while all repository Markdown stays non-executable.
 transformHtml(html, id, context) { return shared.transformHtml(html, id, context); },
 themeConfig: { ...shared.themeConfig, nav: [{ text: 'Start here', link: '/' }, ...shared.themeConfig.nav], search: { provider: 'local' } },
 buildEnd({ outDir }) {
   writeCorpus({ root, outDir, corpus });
   // Preserve the published guide URL after moving the adventure into packages/.
   writeFileSync(join(outDir, '_redirects'), '/fixtures/first_cell/ /packages/spellkave-adventure-first-cell/ 301\n');
 }
};
