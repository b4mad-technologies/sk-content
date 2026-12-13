import { readFileSync } from 'node:fs';
import { posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readGit, trackedPages } from '@spellkave/docs-theme/build';

export const root = fileURLToPath(new URL('../../', import.meta.url));
export const repository = 'https://github.com/b4mad-technologies/sk-content';
export const groups = ['Start here', 'Guides', 'Concepts', 'Reference', 'Language', 'Behaviour', 'Decisions', 'Agent skills', 'Maintainers', 'Content', 'Status'];
export const kindGroups = { overview: 'Start here', tutorial: 'Start here', guide: 'Guides', recipe: 'Guides', pattern: 'Guides', repair: 'Guides', concept: 'Concepts', reference: 'Reference', changelog: 'Reference', language: 'Language', behaviour: 'Behaviour', decision: 'Decisions', skill: 'Agent skills', record: 'Maintainers', content: 'Content', status: 'Status' };
export const audiences = new Set(['player', 'author', 'developer', 'operator', 'maintainer', 'owner', 'agent']);
export const qualities = new Set(['tested', 'origin', 'unverified', 'historical', 'planned']);
export const pageFile = (file) => file.replace(/(^|\/)README\.md$/, '$1index.md');
export const route = (file) => '/' + pageFile(file).replace(/\.md$/, '').replace(/(^|\/)index$/, '$1');
export const slug = (value) => value.toLowerCase().replace(/<[^>]*>/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
const privateRepositories = new Set([
  'b4mad-technologies/sk-server',
  'b4mad-technologies/sk-meta',
  'b4mad-technologies/sk-npc-host',
  'b4mad-technologies/sk-operations',
  'b4arena/spellkave',
]);
// Frozen records may retain their original links; new Markdown files may not.
const privateLinkRecords = new Set([
  'adr/0096-runtime-rendered-dm-content.md',
  'adr/0115-adventure-package-cut.md',
]);
export function privateLinkDefects(source, text) {
  if (privateLinkRecords.has(source)) return [];
  const defects = [];
  // Scan source text so reference links, autolinks and HTML links are covered too.
  for (const match of text.matchAll(/(?:https?:)?\/\/github\.com\/([^\s/<>"'`()[\]?#]+\/[^\s/<>"'`()[\]?#]+)/gi)) {
    const repository = match[1].toLowerCase().replace(/\.git$/, '');
    if (privateRepositories.has(repository)) defects.push(`${source}: private repository link ${match[0]} (only moved ADRs may retain these links; see adr/README.md)`);
  }
  return defects;
}
export function frontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  const fields = {};
  for (const line of match?.[1].split('\n') ?? []) {
    const pair = /^([\w_-]+):\s*(.*?)\s*$/.exec(line);
    if (!pair) continue;
    const [, key, value] = pair;
    if (value.startsWith('[')) fields[key] = value.slice(1, -1).split(',').map((item) => item.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    else if (value.startsWith('"')) { try { fields[key] = JSON.parse(value); } catch { fields[key] = value; } }
    else fields[key] = value.replace(/^'|'$/g, '');
  }
  return { fields, body: match ? text.slice(match[0].length) : text };
}
export function catalog() {
  const config = JSON.parse(readFileSync(resolve(root, 'docs-groups.json'), 'utf8'));
  const sources = trackedPages(root);
  const defects = Object.keys(config.metadata).filter((file) => !sources.includes(file)).map((file) => `Untracked declared metadata: ${file}`);
  const entries = sources.map((source) => {
    const text = readFileSync(resolve(root, source), 'utf8');
    const { fields, body } = frontmatter(text);
    // Flavor kind belongs to the game data format; its documentation kind is declared separately.
    const docsFields = { ...fields };
    if (source.includes('/authored/flavor/en/') && config.metadata[source]?.kind === 'content' && !kindGroups[fields.kind]) delete docsFields.kind;
    const meta = { ...config.metadata[source], ...docsFields };
    meta.audience = Array.isArray(meta.audience) ? meta.audience : meta.audience ? [meta.audience] : [];
    const matches = config.rules.filter((rule) => rule.prefix ? source.startsWith(rule.prefix) : rule.path === source);
    if (matches.length !== 1) defects.push(`${source}: expected one path group, found ${matches.length}`);
    const complete = ['title', 'summary', 'kind', 'quality'].every((key) => typeof meta[key] === 'string' && meta[key].length)
      && kindGroups[meta.kind] && qualities.has(meta.quality) && meta.audience.length && meta.audience.every((value) => audiences.has(value))
      && Array.isArray(meta.tags) && meta.tags.length && meta.tags.every((value) => /^[a-z0-9-]+$/.test(value));
    const group = complete ? meta.audience.length === 1 && meta.audience[0] === 'maintainer' ? 'Maintainers' : kindGroups[meta.kind] : matches[0]?.group;
    if (!groups.includes(group)) defects.push(`${source}: unknown group ${group}`);
    if ('updated' in fields) defects.push(`${source}: updated must be derived from git`);
    return { source, text, body, ...meta, title: meta.title ?? body.match(/^# (.+)$/m)?.[1] ?? source, quality: complete ? meta.quality : 'undeclared', group, generated: meta.generated === true || meta.generated === 'true' || /^Generated by /m.test(body) };
  });
  const undeclared = entries.filter((entry) => entry.quality === 'undeclared').length;
  if (undeclared !== config.undeclaredMax) defects.push(`Undeclared count ${undeclared}; committed ceiling ${config.undeclaredMax} (lower it when the count shrinks)`);
  if (defects.length) throw new Error(defects.join('\n'));
  return entries;
}
export function linkTarget(source, href, tracked) {
  if (!href || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return;
  const [, path, suffix] = /^([^?#]*)(.*)$/.exec(href);
  const file = path ? posix.normalize(path.startsWith('/') ? path.slice(1) : posix.join(posix.dirname(source), decodeURI(path))) : source;
  if (tracked.has(file)) return { file, page: file.endsWith('.md'), suffix };
  if ([...tracked].some((item) => item.startsWith(file.replace(/\/$/, '') + '/'))) {
    const readme = file.replace(/\/$/, '') + '/README.md';
    return tracked.has(readme) ? { file: readme, page: true, suffix } : { file, page: false, directory: true, suffix };
  }
}
export function dates() {
  const result = new Map();
  if (readGit(root, ['rev-parse', '--is-shallow-repository']) === 'true') return result;
  for (const line of readGit(root, ['log', '--format=@%cs', '--name-only', '--', '*.md']).split('\n')) {
    if (line.startsWith('@')) result.date = line.slice(1);
    else if (line && !result.has(line)) result.set(line, result.date);
  }
  return result;
}
