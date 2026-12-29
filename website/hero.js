const { items, areas, sections, icons, pictures } = DATA;
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const txt = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const icon = (k, w = 16, c = 'currentColor') =>
  '<svg aria-hidden="true" width="' +
  w +
  '" height="' +
  w +
  '" viewBox="0 0 16 16" fill="' +
  c +
  '">' +
  icons[k] +
  '</svg>';
function art() {
  const styles = [
    ['#268bff', '#73baff', '#0c52c6', '#103789', '#092356', '#edfaff'],
    ['#1a342f', '#225e50', '#15352e', '#183128', '#0a191c', '#64edb6'],
    ['#302650', '#6346a1', '#322658', '#372468', '#150f31', '#d9bcff'],
    ['#463322', '#704f28', '#38281a', '#493322', '#231a17', '#ffce63'],
    ['#152e48', '#24548c', '#102742', '#173861', '#0b162f', '#73c7ff'],
  ];
  const defs = styles
    .map(
      ([rim, top, bot, side, shade], i) => `
 <linearGradient id="f${i}" x1=".12" y1="0" x2=".78" y2="1"><stop stop-color="${top}"/><stop offset=".24" stop-color="${rim}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
 <linearGradient id="s${i}" x2="1" y2=".15"><stop stop-color="${side}"/><stop offset=".2" stop-color="${shade}"/><stop offset=".75" stop-color="${side}"/><stop offset="1" stop-color="${shade}"/></linearGradient>`,
    )
    .join('');
  function cap(id, x, y, r, k, s = 1) {
    const [rim, top, bot, side, shade, ink] = styles[id];
    return `<g transform="translate(${x} ${y}) scale(${s})">
 <ellipse cy="20" rx="60" ry="54" fill="${rim}" opacity=".32" filter="url(#glow)"/>
 <g transform="rotate(${r}) skewX(1) scale(1 .92)">
 <rect x="-50" y="-23" width="100" height="100" rx="24" fill="#050a13" filter="url(#shadow)" opacity=".52"/>
 <rect x="-50" y="-39" width="100" height="100" rx="24" fill="url(#s${id})" stroke="${top}" stroke-opacity=".45"/>
 <rect x="-50" y="-45" width="100" height="100" rx="24" fill="url(#s${id})" stroke="${rim}" stroke-width="1.7"/>
 <rect x="-50" y="-50" width="100" height="100" rx="24" fill="url(#f${id})" stroke="url(#edge)" stroke-width="1.8"/>
 <rect x="-46" y="-46" width="92" height="92" rx="20" fill="none" stroke="white" stroke-opacity=".09"/>
 <g transform="translate(-24 -22) scale(3)" fill="${shade}" opacity=".5">${icons[k]}</g>
 <g transform="translate(-24 -25) scale(3)" fill="${ink}">${icons[k]}</g>
 </g></g>`;
  }
  const wires = [
    ['#4986ce', 'M-10 153H118Q142 153 142 129V107Q142 83 166 83H220Q243 83 243 106V148H345'],
    ['#37caaa', 'M76 42H134Q157 42 157 65V76Q157 98 180 98H219Q240 98 240 118V145H302'],
    [
      '#388bef',
      'M11 211H103Q128 211 128 186V183Q128 161 153 161H278Q301 161 301 138V52Q301 30 324 30H410',
    ],
    [
      '#55a5ff',
      'M129 241H204Q230 241 230 217V195Q230 166 257 166H334Q360 166 360 140V118Q360 98 381 98H590',
    ],
    ['#9473ed', 'M313 142H365Q389 142 389 116V98Q389 74 413 74H512Q530 74 530 56V0'],
    [
      '#e6a654',
      'M312 141H362Q387 141 387 168V177Q387 203 411 203H529Q549 203 549 181V155Q549 133 579 133H610',
    ],
    ['#4a86d0', 'M304 166V196Q304 221 329 221H383Q406 221 406 244V270'],
  ];
  $('#art').innerHTML = `<svg viewBox="0 0 590 270" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>${defs}
 <linearGradient id="edge" x2=".5" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#bfdaff" stop-opacity=".25"/><stop offset="1" stop-color="#a5b9f4" stop-opacity=".08"/></linearGradient>
 <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="24"/></filter>
 <filter id="shadow" x="-70%" width="240%" y="-70%" height="240%"><feGaussianBlur stdDeviation="10"/></filter>
 <pattern id="points" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".97" fill="var(--dots)"/></pattern>
 <radialGradient id="v"><stop stop-color="white"/><stop offset=".55" stop-color="white" stop-opacity=".87"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
 <mask id="fade"><ellipse cx="310" cy="135" rx="320" ry="173" fill="url(#v)"/></mask>
 </defs>
 <g mask="url(#fade)"><rect width="590" height="270" fill="url(#points)"/>
 ${wires.map(([c, d]) => '<path d="' + d + '" stroke="' + c + '" stroke-opacity=".55" stroke-width="1.65"/>').join('')}
 ${[
   [124, 42, 1],
   [223, 99, 1],
   [142, 118, 0],
   [106, 211, 2],
   [301, 45, 2],
   [361, 127, 3],
   [230, 218, 3],
   [503, 74, 4],
   [530, 203, 5],
   [354, 221, 6],
   [501, 98, 3],
   [422, 203, 5],
 ]
   .map(
     ([x, y, i]) =>
       `<circle cx="${x}" cy="${y}" r="4" stroke="${wires[i][0]}" stroke-width="2" fill="var(--bg)"/>`,
   )
   .join('')}</g>
 ${cap(1, 169, 76, -12, 'check-circle', 0.69)}${cap(2, 419, 70, 11, 'git-merge', 0.76)}${cap(4, 174, 190, 9, 'file-submodule', 0.76)}${cap(3, 443, 187, -10, 'star-fill', 0.68)}${cap(0, 299, 131, -9, 'git-branch', 1.14)}
 </svg>`;
}
art();
