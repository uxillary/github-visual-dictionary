const root = 'https://github.com/uxillary/github-visual-dictionary';
const storage = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem('gvd-' + k)) ?? d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('gvd-' + k, JSON.stringify(v));
    } catch {}
  },
};
const saved = new Set(storage.get('saved', []).filter((id) => idMap.has(id)));
const initial = { q: '', area: -1, section: '', colour: '', shape: '', kind: '', order: 'Featured' };
const state = { ...initial, view: storage.get('view', 'grid'), saved: false, limit: 48 };
let theme = storage.get('theme', 'dark'),
  activeMenu = null,
  modalEntry = null,
  previousFocus = null,
  toastTimer = null;
const palette = (c) => 'var(--' + c + ')';
function notice(message) {
  clearTimeout(toastTimer);
  const n = $('#notice');
  n.textContent = message;
  n.hidden = false;
  toastTimer = setTimeout(() => (n.hidden = true), 2200);
}
function setTheme() {
  document.documentElement.dataset.theme = theme;
  $('#theme').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon', 19);
  $('#theme').title = 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode';
  $('#theme').setAttribute('aria-label', $('#theme').title);
}
function displayName(e) {
  return e.kind === 'Labels' ? e.section : e.name;
}
function swatch(c) {
  return '<i class="swatch" style="background:' + palette(c) + '"></i>';
}
function mark(e, size = 36) {
  if (e.key) return icon(e.key, size, palette(e.colours[0]));
  const cls = e.kind === 'Emoji' ? 'emoji' : e.token.length >= 17 ? 'long' : '';
  return (
    '<span class="token ' +
    cls +
    '" style="color:' +
    palette(e.colours[0]) +
    '">' +
    txt(e.token) +
    '</span>'
  );
}
function emptyMessage(emptySaved) {
  return (
    '<div class="empty">' +
    icon(emptySaved ? 'bookmark' : 'search', 34) +
    '<h3>' +
    (emptySaved ? 'No saved symbols yet' : 'No matching symbols') +
    '</h3><p>' +
    (emptySaved
      ? 'Use the bookmark on a symbol to keep it here.'
      : 'Try a simpler description or remove a filter.') +
    '</p><button class="action" data-reset>' +
    (emptySaved ? 'Browse symbols' : 'Clear search and filters') +
    '</button></div>'
  );
}
function card(e) {
  const on = saved.has(e.id),
    context = e.kind === 'Labels' ? areas[e.area][0] : e.section;
  return (
    '<div class="tile"><button class="choose" data-id="' +
    e.id +
    '" aria-label="' +
    txt(e.name + ' — ' + context) +
    '"><span class="sign">' +
    mark(e) +
    '</span><span class="lines"><b>' +
    txt(displayName(e)) +
    '</b><small>' +
    txt(context) +
    '</small></span><span class="definition">' +
    txt(e.description) +
    '</span></button><button class="pin square' +
    (on ? ' on' : '') +
    '" data-pin="' +
    e.id +
    '" aria-pressed="' +
    on +
    '" aria-label="' +
    txt((on ? 'Remove from saved: ' : 'Save ') + e.name) +
    '" title="' +
    (on ? 'Remove from saved' : 'Save symbol') +
    '">' +
    icon(on ? 'bookmark-fill' : 'bookmark', 15) +
    '</button></div>'
  );
}
const filterTypes = { colour: 'Colour', shape: 'Shape', kind: 'Type', area: 'Category', order: 'Sort' };
function options(k) {
  if (k === 'colour')
    return [
      ['', 'All colours', icon('circle')],
      ...Object.entries(colourNames).map(([v, n]) => [v, n, swatch(v)]),
    ];
  if (k === 'shape')
    return [['', 'All shapes', icon('stack')], ...shapeDefs.map(([v, ic]) => [v, v, icon(ic)])];
  if (k === 'kind')
    return [
      ['', 'All types', icon('stack')],
      ['Icons', 'Icons', icon('star')],
      ['Labels', 'Text labels', icon('typography')],
      ['Emoji', 'Emoji', icon('smiley')],
    ];
  if (k === 'order')
    return [
      ['Featured', 'Featured', icon('star')],
      ['A–Z', 'Name A–Z', icon('sort-asc')],
      ['Z–A', 'Name Z–A', icon('sort-desc')],
    ];
  return [[-1, 'All categories', gridIcon], ...areas.map(([n, ic], i) => [i, n, icon(ic)])];
}
function hideMenu(focus = false) {
  if (!activeMenu) return;
  const btn = $('#' + activeMenu + 'Button');
  btn.setAttribute('aria-expanded', 'false');
  activeMenu = null;
  $('#menu').hidden = true;
  if (focus) btn.focus();
}
function placeMenu() {
  if (!activeMenu) return;
  const m = $('#menu'),
    b = $('#' + activeMenu + 'Button').getBoundingClientRect();
  const gap = 8,
    w = innerWidth;
  m.style.left = Math.max(9, Math.min(b.right - m.offsetWidth, w - m.offsetWidth - 9)) + 'px';
  const space = innerHeight - b.bottom - 20,
    above = space < 190 && b.top > space;
  m.style.maxHeight = Math.max(122, Math.min(396, above ? b.top - 20 : space)) + 'px';
  m.style.top = (above ? b.top - gap - m.offsetHeight : b.bottom + gap) + 'px';
}
function toggleMenu(k) {
  if (activeMenu === k) {
    hideMenu(true);
    return;
  }
  hideMenu();
  activeMenu = k;
  const m = $('#menu');
  m.innerHTML =
    '<strong>' +
    filterTypes[k] +
    '</strong>' +
    options(k)
      .map(
        ([v, n, ic]) =>
          '<button data-option="' +
          v +
          '" aria-pressed="' +
          (state[k] === v) +
          '">' +
          ic +
          txt(n) +
          (state[k] === v ? icon('check') : '') +
          '</button>',
      )
      .join('');
  m.hidden = false;
  m.scrollTop = 0;
  $('#' + k + 'Button').setAttribute('aria-expanded', 'true');
  placeMenu();
  m.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
}
function setFilter(k, val) {
  if (k === 'area') state.section = '';
  if (k === 'section') state.area = -1;
  state[k] = val;
  state.limit = 48;
  render();
}
function reset(full = false) {
  Object.assign(state, initial, { limit: 48 });
  if (full) state.saved = false;
  $('#q').value = '';
  render();
}
const gridIcon = $('#grid').innerHTML;
function render() {
  const f = state;
  const active = Object.keys(filterTypes).filter((k) => f[k] !== initial[k]);
  let results = items.filter(
    (e) =>
      (!f.saved || saved.has(e.id)) &&
      (!f.colour || e.colours.includes(f.colour)) &&
      (!f.kind || e.kind === f.kind) &&
      (!f.shape || e.shapes.includes(f.shape)),
  );
  results = results.map((e) => ({ e, score: searchScore(e, f.q) })).filter((m) => m.score > 0);
  const n = results.length;
  $('#cats').innerHTML = options('area')
    .map(([k, name, ic]) => {
      const count = k === -1 ? n : results.filter((m) => m.e.area === k).length;
      return (
        '<button data-cat="' +
        k +
        '" class="' +
        (k === f.area ? 'active' : '') +
        '" aria-pressed="' +
        (k === f.area) +
        '">' +
        ic +
        '<span>' +
        txt(name) +
        '</span><small>' +
        count +
        '</small></button>'
      );
    })
    .join('');
  if (f.area !== -1) results = results.filter((m) => m.e.area === f.area);
  if (f.section) results = results.filter((m) => m.e.section === f.section);
  results.sort((a, b) =>
    f.order === 'Featured'
      ? b.score - a.score || a.e.rank - b.e.rank
      : (f.order === 'A–Z' ? 1 : -1) * a.e.name.localeCompare(b.e.name, 'en', { sensitivity: 'base' }),
  );
  const filters = active.filter((k) => k !== 'area' || matchMedia('(max-width: 860px)').matches);
  if (f.section) filters.push('section');
  $('#activeFilters').hidden = !filters.length;
  $('#activeFilters').innerHTML =
    filters
      .map((k) => {
        const label = k === 'section' ? f.section : options(k).find((o) => o[0] === f[k])[1];
        return (
          '<button data-remove="' +
          k +
          '" aria-label="Remove ' +
          txt(label) +
          ' filter">' +
          (k === 'colour' ? swatch(f[k]) : '') +
          txt(label) +
          icon('x', 13) +
          '</button>'
        );
      })
      .join('') + '<button data-clean>Clear filters</button>';
  $('#saveCount').textContent = saved.size || '';
  for (let key of ['explore', 'saved', 'grid', 'list']) {
    const on = key === 'saved' ? f.saved : key === 'explore' ? !f.saved : f.view === key;
    $('#' + key).classList.toggle('active', on);
    $('#' + key).setAttribute('aria-pressed', on);
  }
  for (let k of Object.keys(filterTypes))
    $('#' + k + 'Button').classList.toggle('chosen', active.includes(k));
  $('#clear').hidden = !$('#q').value;
  $('kbd').hidden = !$('#clear').hidden;
  $('#caption').textContent = f.saved
    ? 'Saved symbols'
    : f.area >= 0
      ? areas[f.area][0]
      : f.q
        ? 'Search results'
        : 'All symbols';
  $('#count').textContent = results.length;
  $('#count').setAttribute('aria-label', results.length + ' symbols');
  $('#cards').className = f.view;
  $('#cards').innerHTML = results.length
    ? results
        .slice(0, f.limit)
        .map((r) => card(r.e))
        .join('')
    : emptyMessage(f.saved && !saved.size);
  $('#bottom').innerHTML =
    f.limit < results.length
      ? '<button class="action" id="more">Show more ' +
        icon('chevron-down') +
        '</button><small>' +
        f.limit +
        ' of ' +
        results.length +
        '</small>'
      : '';
}
const dialog = $('#detail');
function modal(body, label) {
  if (!dialog.open) previousFocus = document.activeElement;
  $('#inner').innerHTML =
    '<button class="close square" aria-label="Close" data-close>' + icon('x', 21) + '</button>' + body;
  dialog.setAttribute('aria-label', label);
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('locked');
  dialog.scrollTop = 0;
  $('.close').focus({ preventScroll: true });
}
function external(url, label) {
  return (
    '<a href="' +
    txt(url) +
    '" target="_blank" rel="noopener">' +
    txt(label) +
    ' ' +
    icon('arrow-up-right', 14) +
    '</a>'
  );
}
function showEntry(e) {
  modalEntry = e;
  const g = sections[e.section],
    on = saved.has(e.id);
  const extra =
    e.key === 'skip'
      ? 'slash'
      : e.key === 'lock'
        ? 'lock'
        : e.key === 'verified'
          ? 'verified'
          : g.example;
  const others = similar(e);
  const sample = extra
    ? '<img class="diagram" src="' +
      pictures[extra][theme === 'dark' ? 0 : 1] +
      '" alt="Illustrated example of ' +
      txt(e.section) +
      '">'
    : '';
  const variants =
    e.glyphs?.length > 1
      ? e.glyphs.map(([key, tint]) => icon(key, 27, palette(tint))).join('')
      : mark(e, 49);
  const details =
    '<div class="detailTop"><div class="bigsign' +
    (e.glyphs?.length > 1 ? ' variants' : '') +
    '">' +
    variants +
    '</div><div><div class="crumb">' +
    txt(areas[e.area][0]) +
    ' ' +
    icon('chevron-right', 13) +
    ' ' +
    txt(e.section) +
    '</div><h2>' +
    txt(e.name) +
    '</h2></div></div>' +
    '<p class="meaning">' +
    txt(e.description) +
    '</p>' +
    '<div class="detailActions"><button class="action" data-pin="' +
    e.id +
    '">' +
    icon(on ? 'bookmark-fill' : 'bookmark') +
    (on ? 'Saved' : 'Save') +
    '</button><button class="action" data-copy>' +
    icon('link') +
    (location.protocol === 'file:' ? 'Copy GitHub link' : 'Copy link') +
    '</button></div>' +
    (extra || g.hint
      ? '<div class="sample">' + sample + (g.hint ? '<p>' + txt(g.hint) + '</p>' : '') + '</div>'
      : '') +
    (g.illustrative
      ? '<p class="note">Illustrative icon. Check the label in your GitHub view.</p>'
      : '') +
    '<div class="related"><h3>Related symbols</h3><div>' +
    others
      .map(
        (v) =>
          '<button data-id="' +
          v.id +
          '">' +
          mark(v, 22) +
          '<span><b>' +
          txt(displayName(v)) +
          '</b><small>' +
          txt(v.kind === 'Labels' ? areas[v.area][0] : v.section) +
          '</small></span></button>',
      )
      .join('') +
    '</div></div>' +
    '<div class="meta"><button data-section="' +
    txt(e.section) +
    '">See all in ' +
    txt(e.section) +
    ' ' +
    icon('arrow-right', 15) +
    '</button>' +
    '<details><summary>Sources</summary><div>' +
    g.links.map(([n, u]) => external(u, n)).join('') +
    '</div></details></div>';
  modal(details, e.name);
}
function locationEntry() {
  const e = idMap.get(location.hash.slice(1));
  if (e) showEntry(e);
  else if (dialog.open) dialog.close();
}
function openEntry(id) {
  hideMenu();
  const method = dialog.open ? 'replaceState' : 'pushState';
  try {
    history[method]({ symbol: true }, '', '#' + id);
    showEntry(idMap.get(id));
  } catch {
    location.hash = id;
  }
}
function closeModal() {
  if (modalEntry) history.replaceState(null, '', location.href.split('#')[0]);
  dialog.close();
}
dialog.addEventListener('close', () => {
  document.body.classList.remove('locked');
  modalEntry = null;
  previousFocus?.focus({ preventScroll: true });
});
dialog.addEventListener('cancel', (ev) => {
  ev.preventDefault();
  closeModal();
});
window.addEventListener('hashchange', locationEntry);
async function copy() {
  const e = modalEntry;
  const url =
    location.protocol === 'file:'
      ? root + '#user-content-' + (e.key ? e.id : slug(e.section))
      : location.origin + location.pathname + location.hash;
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    const field = document.createElement('textarea');
    field.value = url;
    $('#inner').append(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    if (!ok) {
      prompt('Copy this link', url);
      return;
    }
  }
  const btn = $('[data-copy]');
  if (btn) {
    const old = btn.innerHTML;
    btn.innerHTML = icon('check') + ' Link copied';
    setTimeout(() => (btn.innerHTML = old), 1550);
  }
}
function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
function query(value) {
  state.limit = 48;
  state.q = value.trim();
  $('#q').value = value;
  render();
}
function saveToggle(id) {
  const pos = window.scrollY;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  storage.set('saved', Array.from(saved));
  render();
  if (dialog.open && modalEntry) showEntry(modalEntry);
  else {
    notice(saved.has(id) ? 'Saved in this browser' : 'Removed from saved');
    document.querySelector('[data-pin="' + id + '"]')?.focus({ preventScroll: true });
  }
  window.scrollTo(0, pos);
}
function credits() {
  modal(
    '<h2>Sources &amp; licences</h2><p class="meaning">An unofficial guide to GitHub.com, built from the ' +
      external(root, 'GitHub Visual Dictionary') +
      ' by uxillary and contributors. Each entry links to its sources.</p><p>Original text and illustrations are shared under ' +
      external('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0') +
      '. The text has been adapted for search and browsing.</p><p>Icons from ' +
      external('https://github.com/primer/octicons', 'GitHub Octicons') +
      '. Your saved symbols and preferences stay in this browser.</p><details><summary>Octicons · MIT licence</summary><pre>' +
      txt(DATA.licence) +
      '</pre></details><details><summary>Inter · SIL Open Font Licence</summary><pre>' +
      txt(DATA.fontLicence) +
      '</pre></details>',
    'Sources and licences',
  );
}
$$('[data-icon]').forEach((b) =>
  b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon, b.id === 'home' ? 20 : 17)),
);
$$('[data-menu]').forEach((b) => {
  b.setAttribute('aria-expanded', 'false');
  if (b.dataset.menu !== 'order') b.insertAdjacentHTML('beforeend', icon('chevron-down', 13));
});
$$('[data-query]').forEach((b, i) =>
  b.insertAdjacentHTML(
    'afterbegin',
    icon(['file-submodule', 'git-merge', 'dot-fill'][i], 15, palette(['b', 'p', 'y'][i])),
  ),
);
$('#q').addEventListener('input', (e) => query(e.target.value));
$('#searchbox').onsubmit = (ev) => {
  ev.preventDefault();
  $('#q').blur();
  $('#workspace').scrollIntoView({ block: 'start' });
};
document.addEventListener('click', (ev) => {
  if (ev.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
      closeModal();
    return;
  }
  const b = ev.target.closest('button,#home');
  if (!b || (!b.dataset.menu && !b.hasAttribute('data-option'))) hideMenu();
  if (!b) return;
  const d = b.dataset;
  if (d.id) return openEntry(d.id);
  if (d.pin) return saveToggle(d.pin);
  if (d.close !== undefined) return closeModal();
  if (d.copy !== undefined) return copy();
  if (d.menu) return toggleMenu(d.menu);
  if (d.option !== undefined) {
    const k = activeMenu;
    hideMenu(true);
    setFilter(k, k === 'area' ? Number(d.option) : d.option);
    return;
  }
  if (d.cat !== undefined) {
    setFilter('area', Number(d.cat));
    return;
  }
  if (d.query) {
    reset(true);
    query(d.query);
    return;
  }
  if (d.remove) return setFilter(d.remove, initial[d.remove]);
  if (d.reset !== undefined) {
    reset(true);
    return;
  }
  if (d.clean !== undefined) {
    const q = state.q;
    reset();
    query(q);
    return;
  }
  if (d.section) {
    closeModal();
    reset(true);
    setFilter('section', d.section);
    $('#workspace').scrollIntoView();
    return;
  }
  switch (b.id) {
    case 'explore':
    case 'home':
      ev.preventDefault();
      reset(true);
      window.scrollTo(0, 0);
      break;
    case 'saved':
      state.saved = true;
      reset();
      window.scrollTo(0, 0);
      break;
    case 'theme':
      theme = theme === 'dark' ? 'light' : 'dark';
      storage.set('theme', theme);
      setTheme();
      break;
    case 'grid':
    case 'list':
      state.view = b.id;
      storage.set('view', b.id);
      render();
      break;
    case 'clear':
      query('');
      $('#q').focus();
      break;
    case 'more':
      state.limit += 48;
      render();
      break;
    case 'top':
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    case 'credits':
      credits();
      break;
  }
});
window.addEventListener('keydown', (ev) => {
  if (dialog.open || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (ev.key === 'Escape') {
    if (activeMenu) hideMenu(true);
    else if (document.activeElement === $('#q')) {
      query('');
      $('#q').blur();
    }
  }
  if (ev.key === '/' && document.activeElement !== $('#q')) {
    ev.preventDefault();
    hideMenu();
    $('#q').focus();
    $('#q').select();
  }
  if (activeMenu && ['ArrowUp', 'ArrowDown'].includes(ev.key)) {
    ev.preventDefault();
    let buttons = $$('#menu button'),
      i = buttons.indexOf(document.activeElement);
    buttons[(i + (ev.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus();
  }
});
window.addEventListener(
  'scroll',
  () => {
    if (activeMenu) hideMenu();
  },
  { passive: true },
);
window.addEventListener('resize', placeMenu);
matchMedia('(max-width:860px)').addEventListener('change', render);
setTheme();
render();
locationEntry();
