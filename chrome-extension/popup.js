const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const blank = () => ({ on: false, target: 'request', op: 'set', name: '', value: '', note: '' });
const newGroup = (name, filter = '') => ({ name, on: true, filter, headers: [] });
let state = { enabled: true, tab: 0, groups: [newGroup('Genel')] };
let sel = 0, settings = false;
const group = () => state.groups[state.tab];
const save = () => chrome.storage.local.set({ state });
const commit = () => { save(); render(); };

// Eski profilli yapıyı tek grup listesine çevirir. Etkin olmayan profillerin grupları kapalı gelir.
function migrate(s) {
  if (!s.profiles) return s;
  const groups = s.profiles.flatMap((p, pi) =>
    (p.groups || [{ name: p.name, on: true, headers: p.headers }]).map(g =>
      ({ ...g, on: g.on && pi === s.active, filter: p.filter || '' })));
  return { enabled: s.enabled, tab: 0, groups };
}

const button = (text, onclick, props = {}) => el('button', { textContent: text, onclick, ...props });

function field(label, obj, key, after) {
  const i = el('input', { value: obj[key] || '' });
  i.oninput = () => { obj[key] = i.value; save(); after?.(); };
  return el('label', { className: 'field' }, label, i);
}

function select(options, value, onchange, label) {
  const s = el('select', { ariaLabel: label });
  for (const [v, t] of options) s.add(new Option(t, v));
  s.value = value;
  s.onchange = () => onchange(s.value);
  return s;
}

function toggle(text, obj) {
  const c = el('input', { type: 'checkbox', className: 'switch', role: 'switch', checked: obj.on });
  c.onchange = () => { obj.on = c.checked; commit(); };
  return el('label', { className: 'line' }, c, text);
}

function move(list, i, j) { [list[i], list[j]] = [list[j], list[i]]; }

function renderTabs() {
  $('tabs').replaceChildren(...state.groups.map((g, i) => button(g.name || 'Adsız',
    () => { state.tab = i; sel = 0; settings = false; $('search').value = ''; commit(); },
    { className: `${i === state.tab ? 'active' : ''} ${g.on ? '' : 'off'}` })));
  $('tabs').children[state.tab].scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function renderList() {
  const q = $('search').value.trim().toLocaleLowerCase('tr');
  const items = [];
  state.groups.forEach((g, gi) => {
    if (!q && gi !== state.tab) return;
    g.headers.forEach((h, i) => {
      if (!`${h.name} ${h.note}`.toLocaleLowerCase('tr').includes(q)) return;
      const ready = h.name && h.value;
      const active = h.on && g.on && state.enabled && ready;
      const box = el('input', { type: 'checkbox', checked: h.on, disabled: !g.on, ariaLabel: `${h.note || h.name || 'Yeni header'} aktif` });
      box.onchange = () => { h.on = box.checked; commit(); };
      const name = button(h.note || h.name || 'Yeni header', () => { state.tab = gi; sel = i; settings = false; renderTabs(); renderList(); renderDetail(); });
      name.title = h.note ? `${h.note} (${h.name})` : h.name;
      items.push(el('div', { className: `item ${gi === state.tab && i === sel ? 'active' : ''}` },
        box, name, el('span', { className: active ? 'badge on' : 'badge', textContent: active ? 'Aktif' : h.on && g.on && state.enabled ? 'Eksik' : 'Kapalı' })));
    });
  });
  $('list').replaceChildren(...items);
}

function renderSettings() {
  const g = group(), i = state.tab, groups = state.groups;
  const shift = j => { move(groups, i, j); state.tab = j; commit(); };
  return [
    field('Grup adı', g, 'name', renderTabs),
    field('URL filtresi (boşsa tüm siteler), örn. ||api.ornek.com', g, 'filter'),
    toggle('Grup açık', g),
    el('div', { className: 'line' },
      button('← Sola taşı', () => shift(i - 1), { disabled: i === 0 }),
      button('Sağa taşı →', () => shift(i + 1), { disabled: i === groups.length - 1 }),
      button('Grubu sil', () => {
        const [gone] = groups.splice(i, 1);
        // Header'lar kaybolmasın; filtreleri farklı olabileceği için kapalı taşınır
        groups[0].headers.push(...gone.headers.map(h => ({ ...h, on: false })));
        state.tab = 0; sel = 0; settings = false; commit();
      }, { className: 'danger', disabled: groups.length === 1, title: "Header'lar ilk gruba kapalı olarak taşınır" }))
  ];
}

function renderDetail() {
  $('gear').textContent = settings ? '← Header\'a dön' : '⚙ Grup ayarları';
  if (settings) return $('detail').replaceChildren(...renderSettings());
  const g = group(), h = g.headers[sel];
  if (!h) return $('detail').replaceChildren(el('p', { textContent: 'Bu grupta henüz header yok. "+ Header ekle" ile başlayın.' }));
  const value = field('Değer', h, 'value', renderList);
  const shift = j => { move(g.headers, sel, j); sel = j; commit(); };
  $('detail').replaceChildren(
    el('div', { className: 'line' }, toggle('Header açık', h)),
    field('Header adı', h, 'name', renderList),
    value,
    field('Açıklama (soldaki listede görünür)', h, 'note', renderList),
    el('div', { className: 'line' },
      el('label', { className: 'field grow' }, 'Bulunduğu grup (değiştirirsen header taşınır)', select(state.groups.map((x, n) => [n, x.name]), state.tab, v => {
        g.headers.splice(sel, 1);
        sel = state.groups[v].headers.push(h) - 1;
        state.tab = Number(v); commit();
      }, 'Bulunduğu grup')),
      button('↑', () => shift(sel - 1), { disabled: sel === 0, ariaLabel: 'Yukarı taşı' }),
      button('↓', () => shift(sel + 1), { disabled: sel === g.headers.length - 1, ariaLabel: 'Aşağı taşı' }),
      button('Sil', () => { g.headers.splice(sel, 1); sel = Math.max(0, sel - 1); commit(); }, { className: 'danger' })));
}

function render() {
  $('enabled').checked = state.enabled;
  renderTabs(); renderList(); renderDetail();
}

$('enabled').onchange = e => { state.enabled = e.target.checked; save(); renderList(); };
$('search').oninput = renderList;
$('gear').onclick = () => { settings = !settings; renderDetail(); };
$('add').onclick = () => { sel = group().headers.push(blank()) - 1; settings = false; $('search').value = ''; commit(); };
$('addGroup').onclick = () => {
  // Filtre kopyalanır: yeni header'lar yanlışlıkla tüm sitelere gitmesin
  state.tab = state.groups.push(newGroup(`Grup ${state.groups.length + 1}`, group().filter)) - 1;
  sel = 0; settings = true; $('search').value = ''; commit();
};
$('left').onclick = () => $('tabs').scrollBy({ left: -200, behavior: 'smooth' });
$('right').onclick = () => $('tabs').scrollBy({ left: 200, behavior: 'smooth' });

const showErrors = list => { $('errors').textContent = (list || []).join('\n'); };
chrome.storage.onChanged.addListener(c => { if (c.errors) showErrors(c.errors.newValue); });
chrome.storage.local.get(['state', 'errors']).then(d => {
  if (d.state) state = migrate(d.state);
  // Artık yalnızca istek header'ı ayarlanıyor; eski türdekiler yanlış gönderilmesin diye kapatılır
  for (const h of state.groups.flatMap(g => g.headers)) {
    if (h.target !== 'request' || h.op !== 'set') Object.assign(h, { on: false, target: 'request', op: 'set' });
  }
  save(); render(); showErrors(d.errors);
});

// Firefox ve Safari site erişimini kullanıcı onayına bırakabilir
const all = { origins: ['<all_urls>'] };
chrome.permissions?.contains(all).then(ok => { $('grant').hidden = ok; });
$('grant').onclick = () => chrome.permissions.request(all).then(ok => { $('grant').hidden = ok; if (ok) save(); });
