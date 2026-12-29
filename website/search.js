const colourNames = { b: 'Blue', g: 'Green', p: 'Purple', y: 'Yellow', r: 'Red', h: 'Pink', s: 'Grey' };
const shapeDefs = [
  [
    'Circle',
    'circle',
    /circle|dot|issue-|^skip|history|clock|play|check-circle|feed-|sync|smiley|globe|gear|blocked|codescan|stopwatch/,
  ],
  [
    'Arrow',
    'arrow-up-right',
    /arrow|chevron|fold|sync|download|reply|history|sort-|symlink|submodule|diff-renamed|external|iterations|clone|sidebar-|reopened|issue-tracked|compare|cross-reference/,
  ],
  ['Check', 'check', /check|issue-closed|^verified$|closed-completed/],
  ['Cross', 'x', /x-circle|pull-request-closed|copilot-error/],
  ['Slash', 'skip', /skip|slash|not-planned/],
  ['Dot', 'dot-fill', /dot|ellipsis|kebab|issue-opened|diff-modified|git-commit|issue-reopened/],
  ['Folder', 'file-directory-fill', /file-directory|file-submodule/],
  ['File', 'file', /^file(?!-directory|-submodule)|^note$|^log$/],
  ['Branch', 'git-branch', /branch|git-|repo-forked|feed-(forked|merged|pull)/],
  ['Square', 'square', /square|^diff-|table|columns|project|checkbox|tasklist|copy/],
  ['Lock', 'lock', /lock|key/],
  ['Shield', 'shield', /shield|verified/],
  ['Star', 'star', /star/],
  ['Heart', 'heart', /heart/],
  ['Bubble', 'comment', /comment|report|discussion|code-review/],
  ['Triangle', 'alert', /alert|triangle|warning|^play$/],
];
const synonyms = {
  'file-submodule':
    'white arrow pointing right straight inside blue solid folder sub module gitlink cannot open nested directory',
  'file-directory-symlink': 'bent curved arrow bottom corner outline directory symbolic link',
  'file-symlink-file': 'arrow bent paper shortcut symbolic link',
  'git-merge': 'merged pull request pr connected lines branching',
  'git-pull-request-draft': 'dotted dashed broken line unfinished pr',
  'git-pull-request-closed': 'closed pr x unmerged',
  'git-pull-request': 'open pr',
  'issue-opened': 'open issue dot inside ring bullseye target',
  'issue-closed': 'tick done completed closed',
  skip: 'diagonal line through slashed crossed out cancelled no entry disabled',
  stop: 'octagon stop sign exclamation mark',
  'dot-fill': 'amber orange pending waiting queued small filled dot',
  'check-circle-fill': 'tick successful passed completed',
  'x-circle-fill': 'failed error red x wrong',
  lock: 'padlock closed restricted',
  unlock: 'padlock open',
  'repo-forked': 'fork three connected dots',
  verified: 'verification seal tick badge signature trust',
  unverified: 'question mark badge seal',
  'kebab-horizontal': 'ellipsis three dots horizontal menu more',
  ellipsis: 'three dots horizontal more',
  play: 'triangle run workflow',
  alert: 'warning caution exclamation mark orange amber',
  eye: 'views watching watchers',
  pin: 'thumbtack pinned',
  repo: 'book repository',
  gear: 'cog settings',
  clock: 'time waiting',
  bell: 'notifications',
  inbox: 'blue dot tray notification unread',
  'git-commit': 'line through circle',
  link: 'chain hyperlink',
  pencil: 'edit pen',
  'star-fill': 'favourite favorite solid',
  'file-directory-fill': 'closed solid directory',
  blocked: 'octagon minus no entry',
  heart: 'pink sponsor love',
  rocket: 'deploy spaceship',
  'feed-tag': 'release version',
  agent: 'ai robot copilot',
  copilot: 'ai robot goggles',
  package: 'box cube',
  'light-bulb': 'lightbulb tip idea',
  shield: 'security protection',
};
const featured = (
  'files-and-folders-submodule pull-requests-merged issues-open stars-and-watching-starred repositories-private status-checks-failure ' +
  'repositories-fork status-checks-success pull-requests-draft files-and-folders-folder-symlink markdown-alerts-warning stars-and-watching-sponsor ' +
  'status-checks-queued verification-verified-organisation issues-completed discussions-discussions branches-and-commits-branch builds-and-delivery-deployment ' +
  'issues-not-planned pull-requests-open pull-requests-closed stars-and-watching-watch files-and-folders-folder security-dependabot ' +
  'agent-sessions-agent branches-and-commits-commit markdown-alerts-tip files-and-links-commit-details status-checks-cancelled issue-planning-labels'
).split(' ');
const normal = (s) =>
  String(s)
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[-_/.]+/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\b(gray|white|black|silver)\b/g, 'grey')
    .replace(/\b(violet|lilac)\b/g, 'purple')
    .replace(/\b(orange|amber|gold)\b/g, 'yellow')
    .replace(/\b(tick|checkmark)\b/g, 'check')
    .replace(/\b(padlock)\b/g, 'lock')
    .replace(
      /\b(folders|circles|dots|icons|arrows|symbols|checks|files|issues|badges|stars|branches)\b/g,
      (v) => (v === 'branches' ? 'branch' : v.slice(0, -1)),
    )
    .trim();
const words = (s) =>
  normal(s)
    .split(' ')
    .filter(
      (w) =>
        w &&
        ![
          'the',
          'with',
          'an',
          'a',
          'on',
          'in',
          'it',
          'of',
          'symbol',
          'icon',
          'that',
          'is',
          'and',
          'has',
          'what',
          'does',
          'mean',
          'at',
          'to',
          'looks',
          'like',
        ].includes(w),
    );
const emojiColors = [['g'], ['s'], ['y'], ['y'], ['y', 'r'], ['r', 'b']];
let emojiIndex = 0;
const idMap = new Map();
for (const [idx, e] of items.entries()) {
  idMap.set(e.id, e);
  e.key = e.glyphs?.[0][0] || '';
  const keys = e.glyphs?.map((x) => x[0]) || [];
  e.colours = e.glyphs
    ? [...new Set(e.glyphs.map((x) => x[1]))]
    : e.kind === 'Emoji'
      ? emojiColors[emojiIndex++]
      : [e.name === 'Verified' ? 'g' : e.name === 'Unverified' ? 'y' : 's'];
  e.shapes = shapeDefs.filter(([name, ic, re]) => keys.some((k) => re.test(k))).map((x) => x[0]);
  if (e.token === '🟩' || e.token === '⬜') e.shapes.push('Square');
  if (e.token === '😕 ❤️') e.shapes.push('Heart');
  const pos = featured.indexOf(e.id);
  e.rank = pos >= 0 ? pos : featured.length + idx;
  e.alias = normal(
    keys.map((k) => k + ' ' + (synonyms[k] || '')).join(' ') +
      ' ' +
      e.shapes.join(' ') +
      ' ' +
      e.colours.map((c) => colourNames[c]).join(' ') +
      (keys.includes('file-directory-symlink') ? ' folder shortcut' : ''),
  );
  e.title = normal(e.name);
  e.where = normal(areas[e.area][0] + ' ' + e.section + (e.area === 1 ? ' pr' : ''));
  e.body = normal(e.description);
}
const searchScore = (e, q) => {
  if (!q) return 1;
  const query = q.toLowerCase(),
    raw = normal(q),
    terms = words(q);
  if (e.name.toLowerCase() === query || e.token === q || e.key === query) return 1000;
  if (e.token?.toLowerCase().includes(query) && /[^a-z0-9 ]/.test(query)) return 400;
  if (!raw || !terms.length)
    return (e.token || e.name).toLowerCase().includes(query)
      ? 65
      : e.description.toLowerCase().includes(query)
        ? 5
        : 0;
  let score = e.title === raw ? 140 : e.title.startsWith(raw) ? 60 : e.alias.includes(raw) ? 34 : 0;
  if (terms.includes('folder') && terms.includes('arrow')) {
    if (!e.shapes.includes('Folder') || !e.shapes.includes('Arrow')) return 0;
    if (e.key === 'file-submodule') score += 35;
  }
  if (terms.includes('verified') && e.title.includes('unverified')) return 0;
  for (let t of terms) {
    const c = Object.entries(colourNames).find(([k, v]) => v.toLowerCase() === t);
    if (c && e.colours.includes(c[0])) score += 26;
    else if (e.title.split(' ').includes(t)) score += 38;
    else if (e.title.includes(t)) score += 23;
    else if (e.alias.split(' ').includes(t)) score += 26;
    else if (e.alias.includes(t)) score += 15;
    else if (e.where.includes(t)) score += 10;
    else if (e.body.includes(t)) score += 3;
    else return 0;
  }
  return score;
};
function similar(e) {
  return items
    .filter((v) => v !== e)
    .map((v) => {
      const sameKey = e.key && v.key === e.key;
      let score = sameKey ? 120 : 0;
      if (e.title === v.title) score += 40;
      if (e.section === v.section) score += 20;
      if (e.area === v.area) score += 5;
      if (e.kind === v.kind) score += 2;
      if (e.colours[0] === v.colours[0] && e.colours[0] !== 's') score += 5;
      score += v.shapes.filter((x) => e.shapes.includes(x)).length * 7;
      return { v, score };
    })
    .sort((a, b) => b.score - a.score || a.v.rank - b.v.rank)
    .slice(0, 4)
    .map((x) => x.v);
}
