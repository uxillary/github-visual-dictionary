const fs = require('node:fs'),
  path = require('node:path');
const repo = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8').replaceAll('\r\n', '\n');
const readRepo = (f) => fs.readFileSync(path.join(repo, f), 'utf8').replaceAll('\r\n', '\n');
const primer = require('@primer/octicons');
const pictures = {},
  icons = {},
  sections = {},
  items = [];
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const clean = (s) =>
  s
    .replaceAll('&amp;', '&')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*|[^\S\r\n]+$/g, '')
    .replaceAll(String.fromCharCode(96), '');
const areas = [
  ['Files & folders', 'file-directory-fill'],
  ['Pull requests', 'git-pull-request'],
  ['Issues', 'issue-opened'],
  ['Actions', 'play'],
  ['Repositories', 'repo'],
  ['Branches', 'git-branch'],
  ['People', 'people'],
  ['Notifications', 'bell'],
  ['Security', 'shield'],
  ['Tools & writing', 'tools'],
];
let area = -1,
  section = '',
  count = 0;
function asset(name) {
  if (!pictures[name])
    pictures[name] = ['dark', 'light'].map(
      (t) =>
        'data:image/svg+xml;base64,' +
        Buffer.from(readRepo('art/' + name + '-' + t + '.svg')).toString('base64'),
    );
}
const specialLabels = [
  'Contribution day',
  'Empty day',
  'Thumbs up or down',
  'Laugh & hooray',
  'Confused & heart',
  'Rocket & eyes',
];
const md = readRepo('README.md');
for (const l of md.split(/\r?\n/)) {
  if (l.startsWith('<a name="browse-')) {
    area++;
    if (!areas[area] || !l.includes('"browse-' + slug(areas[area][0]) + '"'))
      throw Error('Update the website category list for ' + l);
    continue;
  }
  if (l.startsWith('### ')) {
    section = l.slice(4);
    if (Object.hasOwn(sections, section)) throw Error('Duplicate section ' + section);
    sections[section] = { area, links: [], example: '', hint: '', illustrative: false };
    continue;
  }
  if (l.startsWith('## ')) {
    section = '';
    continue;
  }
  if (!section) continue;
  const group = sections[section];
  if (l.startsWith('<picture>')) {
    let m = l.match(/src="art\/(.+)-light\.svg"/);
    if (m) {
      group.example = m[1];
      asset(m[1]);
    }
  } else if (l.startsWith('*Illustrative')) group.illustrative = true;
  else if (l.startsWith('**')) group.hint = clean(l);
  else if (l.startsWith('[↑'))
    group.links = [...l.matchAll(/\[([^\]]+)\]\((https:[^)]+)\)/g)].map((m) => [m[1], m[2]]);
  else if (l.startsWith('| <a name=')) {
    let [_, id, name, description] = l.match(/name="([^"]+)".*? \| \*\*(.+?)\*\*<br>(.+) \|$/);
    const glyphs = [...l.matchAll(/src="icons\/(.+?)-([a-z])-light.svg"/g)].map((m) => [m[1], m[2]]);
    if (!glyphs.length) throw Error('Missing glyph for ' + id);
    for (const [key, color] of glyphs) {
      let svg = readRepo('icons/' + key + '-' + color + '-light.svg');
      icons[key] = svg.match(/<g [^>]*>(.+)<\/g>/s)[1];
    }
    items.push({ id, name, section, area, description: clean(description), glyphs, kind: 'Icons' });
  } else if (l.startsWith('- ')) {
    let m = l.match(/^- \x60([^\x60]*)\x60 (.+)/);
    let token,
      name,
      description,
      kind = 'Labels';
    if (m) {
      [, token, description] = m;
      name = token;
    } else {
      let match = l.match(/^- (.+?) ([A-Z].+)/u);
      if (!match) throw Error(l);
      token = match[1];
      description = match[2];
      name = specialLabels[count++];
      kind = 'Emoji';
    }
    items.push({
      id: slug(section) + '-' + (slug(name) || 'mark-' + items.length),
      name,
      section,
      area,
      token,
      kind,
      description: clean(description),
    });
  }
}
for (const a of ['slash', 'lock', 'verified']) asset(a);
for (const k of [
  'book',
  'mark-github',
  'arrow-up-right',
  'link-external',
  'search',
  'x',
  'bookmark',
  'bookmark-fill',
  'sun',
  'moon',
  'chevron-down',
  'chevron-left',
  'chevron-right',
  'rows',
  'check',
  'check-circle',
  'check-circle-fill',
  'copy',
  'share',
  'filter',
  'tag',
  'sort-asc',
  'arrow-up',
  'arrow-left',
  'arrow-right',
  'heart-fill',
  'star-fill',
  'info',
  'list-unordered',
  'triangle-down',
  'circle',
  'square',
  'diamond',
  'dot-fill',
  'file-directory-fill',
  'file-submodule',
  'git-merge',
  'git-branch',
  'git-pull-request',
  'sliders',
  'issue-opened',
  'plus',
  'repo',
  'repo-forked',
  'person',
  'bell',
  'file',
  'three-bars',
  'question',
  'bell-slash',
  'globe',
  'gear',
  'hash',
  'typography',
  'smiley',
  'code',
  'stack',
  'sponsor-tiers',
  'history',
  'verified',
  'trash',
  'telescope',
  'link',
  'unfold',
  'key',
  'clock',
  'pin',
  'tools',
]) {
  if (!icons[k] && primer[k]?.heights[16]) icons[k] = primer[k].heights[16].path;
}
const keys = items.map((e) => e.id);
if (
  keys.length !== new Set(keys).size ||
  !items.length ||
  area !== areas.length - 1 ||
  count !== specialLabels.length ||
  items.some((e) => !e.name || !areas[e.area])
)
  throw Error(
    JSON.stringify({
      count,
      area,
      entries: items.length,
      dupes: keys.filter((x, i) => keys.indexOf(x) !== i),
    }),
  );
const data = {
  items,
  sections,
  areas,
  icons,
  pictures,
  licence: readRepo('icons/LICENSE'),
  fontLicence: read('node_modules/@fontsource-variable/inter/LICENSE'),
};
const logo = read('logo.svg').trim();
const file = read('layout.html')
  .replace('<!--LOGO-->', () => logo)
  .replace('LOGO_BASE64', Buffer.from(logo).toString('base64'))
  .replace('/*STYLE*/', () => read('site.css'))
  .replace('FONT_SOURCE', () =>
    fs
      .readFileSync(
        path.join(
          __dirname,
          'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
        ),
      )
      .toString('base64'),
  )
  .replace('/*DATA*/', () => JSON.stringify(data).replaceAll('<', '\\u003c'))
  .replace('/*HERO*/', () => read('hero.js'))
  .replace('/*SEARCH*/', () => read('search.js'))
  .replace('/*CLIENT*/', () => read('ui.js'));
const output = path.join(repo, 'docs');
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, '.nojekyll'), '');
fs.writeFileSync(path.join(output, 'index.html'), file);
console.log(
  'Built docs/index.html with',
  items.length,
  'entries',
  Object.keys(sections).length,
  'sections',
  Math.round(Buffer.byteLength(file) / 1024),
  'KB',
);
