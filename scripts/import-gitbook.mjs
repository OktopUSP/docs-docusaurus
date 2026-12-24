#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const [, , srcArg] = process.argv;
if (!srcArg) {
  console.error('usage: node scripts/import-gitbook.mjs <gitbook-source-dir>');
  process.exit(1);
}

const SRC = path.resolve(srcArg);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DOCS_OUT = path.join(ROOT, 'docs');
const ASSETS_OUT = path.join(ROOT, 'static/img/assets');
const ASSETS_URL = '/img/assets';

const HINT_TYPES = {info: 'info', warning: 'warning', danger: 'danger', success: 'tip'};
const EMOJI = {arrow_down: '⬇️', link: '🔗', warning: '⚠️', white_check_mark: '✅', x: '❌', rocket: '🚀', bulb: '💡'};
const DROPPED_FRONTMATTER_KEYS = new Set(['layout', 'cover', 'coverY', 'hidden', 'noIndex', 'icon']);

const assetNames = new Map();

function sanitizeAssetName(name) {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, path.extname(name))
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'asset'}${ext}`;
}

function assetUrl(rawName) {
  const name = decodeURIComponent(rawName);
  if (!assetNames.has(name)) {
    const source = path.join(SRC, '.gitbook/assets', name);
    if (!fs.existsSync(source)) {
      console.warn(`missing asset: ${name}`);
      return null;
    }
    let target = sanitizeAssetName(name);
    const taken = new Set(assetNames.values());
    for (let i = 2; taken.has(target); i++) {
      target = sanitizeAssetName(name).replace(/(\.[^.]*)?$/, `-${i}$1`);
    }
    fs.copyFileSync(source, path.join(ASSETS_OUT, target));
    assetNames.set(name, target);
  }
  return `${ASSETS_URL}/${assetNames.get(name)}`;
}

function splitFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return {yaml: '', body: text};
  return {yaml: match[1], body: text.slice(match[0].length)};
}

function readYamlScalar(yaml, key) {
  const lines = yaml.split('\n');
  const start = lines.findIndex((l) => l.startsWith(`${key}:`));
  if (start === -1) return undefined;
  const inline = lines[start].slice(key.length + 1).trim();
  if (inline && !/^[>|]-?$/.test(inline)) return inline.replace(/^['"]|['"]$/g, '');
  const folded = [];
  for (const line of lines.slice(start + 1)) {
    if (!/^\s/.test(line)) break;
    folded.push(line.trim());
  }
  return folded.join(' ');
}

function rewriteFrontmatter(yaml, meta = {}) {
  const kept = [];
  let skipping = false;
  for (const line of yaml.split('\n')) {
    const key = line.match(/^([A-Za-z_]+):/)?.[1];
    if (key) skipping = DROPPED_FRONTMATTER_KEYS.has(key);
    else if (!/^\s/.test(line)) skipping = false;
    if (!skipping && line.trim()) kept.push(line);
  }
  if (readYamlScalar(yaml, 'hidden') === 'true') kept.push('unlisted: true');
  if (meta.slug) kept.push(`slug: ${meta.slug}`);
  return kept.length ? `---\n${kept.join('\n')}\n---\n\n` : '';
}

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/[{}]/g, (c) => `&#${c.charCodeAt(0)};`);
}

function rewriteAssetRefs(line) {
  return line
    .replace(/!\[([^\]]*)\]\((?:<((?:\.\.\/)*\.gitbook\/assets\/[^>]+)>|((?:\.\.\/)*\.gitbook\/assets\/[^)\s]+))\)/g, (m, alt, angled, bare) => {
      const url = assetUrl((angled ?? bare).split('.gitbook/assets/')[1]);
      return url ? `![${alt}](${url})` : m;
    })
    .replace(/src="((?:\.\.\/)*\.gitbook\/assets\/[^"]+)"/g, (m, ref) => {
      const url = assetUrl(ref.split('.gitbook/assets/')[1]);
      return url ? `src="${url}"` : m;
    });
}

function rewriteFigures(line) {
  return line.replace(/<figure>([\s\S]*?)<\/figure>/g, (_, inner) => {
    const src = inner.match(/<img[^>]*src="([^"]+)"/)?.[1];
    if (!src) return _;
    const alt = inner.match(/<img[^>]*alt="([^"]*)"/)?.[1] ?? '';
    const caption = inner.match(/<figcaption>(?:<p>)?([\s\S]*?)(?:<\/p>)?<\/figcaption>/)?.[1]?.trim();
    const image = `![${alt || caption || ''}](${src.replace(/ /g, '%20')})`;
    return caption
      ? `<figure>\n\n${image}\n\n<figcaption>${caption}</figcaption>\n</figure>`
      : `<figure>\n\n${image}\n\n</figure>`;
  });
}

function rewriteLinks(line) {
  return line
    .replace(/\[([^\]]*)\]\(\/broken\/[^)]*\)/g, '$1')
    .replace(/\]\(((?!https?:|#|\/)[^)\s]*\/)(#[^)]*)?\)/g, (_, dir, hash = '') => `](${dir}README.md${hash})`)
    .replace(/<(https?:\/\/[^>\s]+)>/g, '[$1]($1)')
    .replace(/(^|\s):([a-z0-9_\\]+):(?=\s|$)/g, (m, lead, code) => {
      const emoji = EMOJI[code.replace(/\\/g, '')];
      return emoji ? `${lead}${emoji}` : m;
    });
}

function escapeMdxProse(line) {
  if (/^\s*<\/?[A-Za-z]/.test(line) || /^\s*:::/.test(line)) return line;
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part.replace(/[{}]/g, (c) => `\\${c}`).replace(/<(?![A-Za-z/!])/g, '&lt;'),
    )
    .join('');
}

function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
}

function rewriteHtmlCodeBlocks(body) {
  return body.replace(
    /<pre(?: class="language-([\w-]+)")?><code[^>]*>([\s\S]*?)<\/code><\/pre>/g,
    (_, lang = '', code) => `\`\`\`${lang}\n${decodeEntities(code.replace(/<\/?[a-z]+[^>]*>/g, '')).replace(/\n+$/, '')}\n\`\`\``,
  );
}

function blockLine(tag) {
  return ['', tag, ''];
}

function convertBody(body, {description, cover}) {
  const out = [];
  let fence = null;
  let pendingCodeTitle = null;
  let titleSeen = false;

  for (const rawLine of rewriteFigures(rewriteAssetRefs(rewriteHtmlCodeBlocks(body))).split('\n')) {
    const fenceMatch = rawLine.match(/^(\s*)(`{3,}|~{3,})(.*)$/);
    if (fence) {
      out.push(rawLine);
      if (fenceMatch && fenceMatch[2].startsWith(fence) && !fenceMatch[3].trim()) fence = null;
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[2];
      let info = fenceMatch[3].trim();
      if (pendingCodeTitle) {
        info = `${info || 'text'} title="${pendingCodeTitle}"`;
        pendingCodeTitle = null;
      }
      out.push(`${fenceMatch[1]}${fence}${info}`);
      continue;
    }

    const trimmed = rawLine.trim();
    let m;
    if ((m = trimmed.match(/^\{%\s*hint\s+style="(\w+)"\s*%\}$/))) {
      out.push('', `:::${HINT_TYPES[m[1]] ?? 'note'}`, '');
    } else if (/^\{%\s*endhint\s*%\}$/.test(trimmed)) {
      out.push('', ':::', '');
    } else if (/^\{%\s*tabs\s*%\}$/.test(trimmed)) {
      out.push(...blockLine('<Tabs>'));
    } else if ((m = trimmed.match(/^\{%\s*tab\s+title="([^"]*)"\s*%\}$/))) {
      const title = escapeAttr(m[1]);
      out.push(...blockLine(`<TabItem value="${title}" label="${title}">`));
    } else if (/^\{%\s*endtab\s*%\}$/.test(trimmed)) {
      out.push(...blockLine('</TabItem>'));
    } else if (/^\{%\s*endtabs\s*%\}$/.test(trimmed)) {
      out.push(...blockLine('</Tabs>'));
    } else if (/^\{%\s*stepper\s*%\}$/.test(trimmed)) {
      out.push(...blockLine('<Steps>'));
    } else if (/^\{%\s*endstepper\s*%\}$/.test(trimmed)) {
      out.push(...blockLine('</Steps>'));
    } else if (/^\{%\s*step\s*%\}$/.test(trimmed)) {
      out.push(...blockLine('<Step>'));
    } else if (/^\{%\s*endstep\s*%\}$/.test(trimmed)) {
      out.push(...blockLine('</Step>'));
    } else if ((m = trimmed.match(/^\{%\s*embed\s+url="([^"]+)"\s*%\}$/))) {
      out.push(...blockLine(`<Embed url="${escapeAttr(m[1])}" />`));
    } else if ((m = trimmed.match(/^\{%\s*code\s+title="([^"]*)"[^%]*%\}$/))) {
      pendingCodeTitle = m[1];
    } else if (/^\{%\s*endcode\s*%\}$/.test(trimmed)) {
      continue;
    } else if (/^\{%.*%\}$/.test(trimmed)) {
      console.warn(`unhandled GitBook block: ${trimmed}`);
    } else {
      let line = rewriteLinks(rawLine).replace(/<br>/g, '<br />');
      line = escapeMdxProse(line);
      out.push(line);
      if (!titleSeen && /^# /.test(line)) {
        titleSeen = true;
        if (description) out.push('', `<p className="page-description">${escapeAttr(description)}</p>`);
        if (cover) out.push('', `<img className="page-cover" src="${escapeAttr(cover)}" alt="" />`);
      }
    }
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

function convertFile(relPath, meta = {}) {
  const text = fs.readFileSync(path.join(SRC, relPath), 'utf8');
  const {yaml, body} = splitFrontmatter(text);
  const converted =
    rewriteFrontmatter(yaml, meta) +
    (meta.noIndex ? '<head>\n  <meta name="robots" content="noindex, nofollow" />\n</head>\n\n' : '') +
    convertBody(body, {description: readYamlScalar(yaml, 'description'), cover: readYamlScalar(yaml, 'cover')});
  const target = path.join(DOCS_OUT, relPath);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, converted);
}

function isHidden(relPath) {
  const file = path.join(SRC, relPath);
  if (!fs.existsSync(file)) return true;
  return readYamlScalar(splitFrontmatter(fs.readFileSync(file, 'utf8')).yaml, 'hidden') === 'true';
}

function readFrontmatterFlag(relPath, key) {
  const file = path.join(SRC, relPath);
  if (!fs.existsSync(file)) return false;
  return readYamlScalar(splitFrontmatter(fs.readFileSync(file, 'utf8')).yaml, key) === 'true';
}

function defaultPath(relPath) {
  const withoutExt = relPath.replace(/\.md$/, '');
  if (withoutExt === 'README') return '/';
  return `/${withoutExt.replace(/\/README$/, '')}`;
}

// GitBook nests a page's URL under its parent page in SUMMARY.md, even when the
// file lives elsewhere; noIndex is inherited by every descendant.
function collectPageMeta(entries, parent = null, meta = new Map()) {
  for (const entry of entries) {
    if (entry.type === 'category') {
      collectPageMeta(entry.items, null, meta);
      continue;
    }
    const url =
      parent && !/(^|\/)README\.md$/.test(parent.file)
        ? `${parent.url}/${path.basename(entry.file, '.md')}`
        : defaultPath(entry.file);
    const noIndex = Boolean(parent?.noIndex) || readFrontmatterFlag(entry.file, 'noIndex');
    meta.set(entry.file, {slug: url !== defaultPath(entry.file) ? url : undefined, noIndex});
    collectPageMeta(entry.children, {file: entry.file, url, noIndex}, meta);
  }
  return meta;
}

function docId(relPath) {
  return relPath.replace(/\.md$/, '');
}

function parseSummary() {
  const root = [];
  let group = root;
  const stack = [];

  for (const line of fs.readFileSync(path.join(SRC, 'SUMMARY.md'), 'utf8').split('\n')) {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      const category = {type: 'category', label: heading[1].trim(), collapsible: false, items: []};
      root.push(category);
      group = category.items;
      stack.length = 0;
      continue;
    }
    if (/^\*{3,}$/.test(line.trim())) {
      group = root;
      stack.length = 0;
      continue;
    }
    const item = line.match(/^(\s*)\*\s+\[([^\]]+)\]\(([^)]+)\)/);
    if (!item) continue;
    const depth = Math.floor(item[1].length / 2);
    const entry = {label: item[2], file: decodeURI(item[3]), children: []};
    stack.length = depth;
    (depth === 0 ? group : stack[depth - 1].children).push(entry);
    stack[depth] = entry;
  }

  const toSidebar = (items) =>
    items
      .map((item) => {
        if (item.type === 'category') return {...item, items: toSidebar(item.items)};
        if (isHidden(item.file)) return null;
        const children = toSidebar(item.children);
        if (!children.length) return {type: 'doc', id: docId(item.file), label: item.label};
        return {
          type: 'category',
          label: item.label,
          link: {type: 'doc', id: docId(item.file)},
          collapsed: true,
          items: children,
        };
      })
      .filter(Boolean);

  return {sidebar: toSidebar(root), pageMeta: collectPageMeta(root)};
}

function listMarkdown(dir, base = '') {
  return fs.readdirSync(path.join(dir, base), {withFileTypes: true}).flatMap((entry) => {
    const rel = path.join(base, entry.name);
    if (entry.name.startsWith('.')) return [];
    if (entry.isDirectory()) return listMarkdown(dir, rel);
    return entry.name.endsWith('.md') && rel !== 'SUMMARY.md' ? [rel] : [];
  });
}

fs.rmSync(DOCS_OUT, {recursive: true, force: true});
fs.rmSync(ASSETS_OUT, {recursive: true, force: true});
fs.mkdirSync(DOCS_OUT, {recursive: true});
fs.mkdirSync(ASSETS_OUT, {recursive: true});

const {sidebar, pageMeta} = parseSummary();
const files = listMarkdown(SRC);
files.forEach((file) => convertFile(file, pageMeta.get(file)));

fs.writeFileSync(
  path.join(ROOT, 'sidebars.ts'),
  `import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// Generated by scripts/import-gitbook.mjs from the GitBook SUMMARY.md.
const sidebars: SidebarsConfig = {
  docs: ${JSON.stringify(sidebar, null, 2).replace(/\n/g, '\n  ')},
};

export default sidebars;
`,
);

console.log(`converted ${files.length} pages, copied ${assetNames.size} assets`);
