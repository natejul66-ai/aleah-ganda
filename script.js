/* Gmail-style local mail interface and shared helpers */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const Store = {
  get(k, fallback) { try { const v = localStorage.getItem('inkwell.' + k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem('inkwell.' + k, JSON.stringify(v)); } catch { toast('Could not save. Browser storage is full or blocked.'); } },
  clear() { try { Object.keys(localStorage).filter(k => k.startsWith('inkwell.')).forEach(k => localStorage.removeItem(k)); } catch {} }
};

const P = {
  menu: 'M4 6h16M4 12h16M4 18h16', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', close: 'M6 6l12 12M18 6L6 18',
  tune: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4', help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17v.1',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  apps: 'M5 5h.1M12 5h.1M19 5h.1M5 12h.1M12 12h.1M19 12h.1M5 19h.1M12 19h.1M19 19h.1', edit: 'M4 20h4L20 8l-4-4L4 16zM14 6l4 4',
  inbox: 'M4 4h16v16H4zM4 13h5l1.5 3h3L15 13h5', star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.500 9.7l5.900-.8z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', send: 'M3 4l18 8-18 8 3-8zM6 12h8', file: 'M6 3h8l4 4v14H6zM14 3v4h4',
  mark: 'M4 6h11l5 6-5 6H4l4-6z', calendar: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4', bag: 'M5 8h14l1 13H4L5 8zM9 8V6a3 3 0 0 1 6 0v2', mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  spam: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v5M12 16v.1', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', tag: 'M3 4h8l10 10-7 7L4 11zM8 8v.1',
  users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6',
  percent: 'M6 18L18 6M7 7v.1M17 17v.1', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7v.1', plus: 'M12 5v14M5 12h14',
  refresh: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', more: 'M12 5v.1M12 12v.1M12 19v.1', archive: 'M3 4h18v4H3zM5 8v12h14V8M12 11v6M9 14l3 3 3-3',
  unread: 'M3 6h13M3 6v13h18v-8M3 7l9 6 4-2.700M19 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', task: 'M12 3a9 9 0 1 0 9 9M8 11l4 4 9-9',
  folder: 'M3 6h7l2 2h9v11H3zM10 13.500h6M13.500 11l2.500 2.500-2.500 2.500', back: 'M20 12H4M10 6l-6 6 6 6', reply: 'M10 7l-6 5 6 5M4 12h9c4 0 7 2 7 6',
  forward: 'M14 7l6 5-6 5M20 12h-9c-4 0-7 2-7 6', print: 'M7 8V3h10v5M7 17H3V9h18v8h-4M7 14h10v7H7z', restore: 'M4 9h10a6 6 0 0 1 0 12H9M8 5L4 9l4 4',
  play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', prev: 'M6 5v14M19 5l-10 7 10 7z', next: 'M18 5v14M5 5l10 7-10 7z',
  heart: 'M12 20S3.500 14.500 3.500 8.800A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8.500 1.800C20.500 14.500 12 20 12 20z',
  chevL: 'M15 5l-7 7 7 7', chevR: 'M9 5l7 7-7 7', check: 'M5 12l5 5 9-10', minimize: 'M6 18h12', expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', bold: 'M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z', italic: 'M10 5h8M6 19h8M14 5l-4 14', underline: 'M7 4v7a5 5 0 0 0 10 0V4M5 20h14',
  ul: 'M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1', ol: 'M10 6h10M10 12h10M10 18h10M4 4l1-1v6M3.500 15h3L3.500 20h3', unformat: 'M6 5h13M12 5L9 19M4 4l16 16', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  clip: 'M20 11l-8 8a5 5 0 0 1-7-7l9-9a3.500 3.500 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8', shuffle: 'M3 6h4l10 12h4M3 18h4l3-3.600M14 9.600L17 6h4M18 3l3 3-3 3M18 15l3 3-3 3',
  repeat: 'M4 12V9a3 3 0 0 1 3-3h12M16 3l3 3-3 3M20 12v3a3 3 0 0 1-3 3H5M8 21l-3-3 3-3', queue: 'M4 6h16M4 11h16M4 16h8M16 14l5 3-5 3z', library: 'M5 4v16M10 4v16M15 5l5 14', pen: 'M5 19h14M7 15l9-9 2 2-9 9H7z', screen: 'M3 5h18v14H3zM12 12h7v5h-7z',
  volume: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'
};
const icon = (n, filled) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${filled ? 'filled' : ''}"><path d="${P[n]}"/></svg>`;
const btn = (act, ic, title, extra = '') => `<button class="ib" data-act="${act}" title="${title}" aria-label="${title}" ${extra}>${icon(ic)}</button>`;

/* ---------- state ---------- */
const savedMail = Store.get('mail', null);
let db = savedMail || { messages: clone(SEED.messages), labels: [...SEED.labels], profile: { ...SEED.profile } };
// Upgrade earlier builds while preserving user-created messages and drafts.
if (savedMail && Store.get('seedVersion', 0) < 2) {
  // Remove only the three untouched built-in sample letters. If a user edited
  // one, preserve its text as ordinary mail instead of deleting user content.
  const legacySamples = {
    m3: { subject: 'the long way home', hash: 1053888472 },
    m9: { subject: 'something I forgot to say', hash: 1700915242 },
    m11: { subject: 'for a hard day', hash: 3493111775 }
  };
  const fingerprint = value => {
    let hash = 2166136261;
    for (let i = 0; i < String(value || '').length; i++) hash = Math.imul(hash ^ String(value || '').charCodeAt(i), 16777619);
    return hash >>> 0;
  };
  const kept = db.messages
    .filter(m => {
      const sample = legacySamples[m.id];
      return !(sample && m.email === 'm.santos@postbox.example' && m.subject === sample.subject && fingerprint(m.body) === sample.hash);
    })
    .map(m => m.letter && !m.letterSlot ? { ...m, letter: false } : m);
  const ids = new Set(kept.map(m => m.id));
  const missing = SEED.messages.filter(m => !ids.has(m.id));
  const letters = missing.filter(m => m.letterSlot);
  const ordinary = missing.filter(m => !m.letterSlot).slice(0, Math.max(0, 250 - kept.length - letters.length));
  db.messages = kept.concat(ordinary, letters);
  db.labels = [...new Set([...(db.labels || []), ...SEED.labels])];
  Store.set('seedVersion', 2);
} else if (!savedMail) Store.set('seedVersion', 2);
// Install the user's first ten finished letters into the existing 30 slots.
if (Store.get('seedVersion', 0) < 3) {
  const seededLetters = SEED.messages.filter(m => m.letterSlot).sort((a, b) => a.slotNumber - b.slotNumber);
  seededLetters.forEach(seed => {
    let existing = db.messages.find(m => m.letterSlot && m.slotNumber === seed.slotNumber);
    if (!existing) {
      db.messages.push(clone(seed));
      return;
    }
    existing.subject = seed.subject;
    existing.to = seed.to;
    existing.letter = true;
    existing.letterSlot = true;
    if (seed.slotNumber <= 10) {
      existing.body = seed.body;
      existing.unread = true;
    }
  });
  Store.set('mail', db);
  Store.set('seedVersion', 3);
}
// Apply the Ken/Gmail identity update and remove unused letter slots 11-30
// from both fresh installs and browsers that already saved the previous seed.
if (Store.get('seedVersion', 0) < 4) {
  db.profile = { ...(db.profile || {}), name: 'Ken Derrek Oribe', email: 'ken.derrek.oribe@gmail.com' };
  db.messages = (db.messages || []).filter(message => !(message.letterSlot && Number(message.slotNumber) > 10));
  db.messages.forEach(message => {
    if (message.from === 'Alex Rivera' || message.email === 'alex.rivera@inkwell.example' || message.email === 'alex.rivera@gmail.com') {
      message.from = 'Ken Derrek Oribe';
      message.email = 'ken.derrek.oribe@gmail.com';
    }
    if (message.email && message.email.includes('@')) message.email = message.email.replace(/@[A-Za-z0-9.-]+$/, '@gmail.com');
    if (typeof message.to === 'string') message.to = message.to.replace(/([A-Za-z0-9._%+-]+)@[A-Za-z0-9.-]+/g, '$1@gmail.com');
  });
  Store.set('mail', db);
  Store.set('seedVersion', 4);
}
// Add the December 20 monthsary letter once, preserving any later user edits.
if (Store.get('seedVersion', 0) < 6) {
  if (!db.messages.some(message => message.id === 'monthsary-2026-12-20')) {
    const monthsary = SEED.messages.find(message => message.id === 'monthsary-2026-12-20');
    if (monthsary) db.messages.push(clone(monthsary));
  }
  Store.set('mail', db);
  Store.set('seedVersion', 6);
}
// Add the Christmas greeting once, preserving later edits to the draft.
if (Store.get('seedVersion', 0) < 7) {
  if (!db.messages.some(message => message.id === 'christmas-2026-12-24')) {
    const christmas = SEED.messages.find(message => message.id === 'christmas-2026-12-24');
    if (christmas) db.messages.push(clone(christmas));
  }
  Store.set('mail', db);
  Store.set('seedVersion', 7);
}
let prefs = Object.assign({ density: 'default', collapsed: false, view: 'inbox', tab: 'primary' }, Store.get('prefs', {}));
// First desktop visit starts with the full Gmail navigation visible. Preserve
// the user's choice after they explicitly collapse or expand it.
if (window.matchMedia('(min-width: 801px)').matches && !Store.get('desktopNavTouched', false)) {
  prefs.collapsed = false;
  Store.set('prefs', prefs);
}
const ui = { open: null, query: '', filter: null, selected: new Set(), editing: false, page: 0 };
const PAGE = 50;
let moreExpanded = false;
const save = () => { Store.set('mail', db); Store.set('prefs', prefs); };

const FOLDERS = [
  ['inbox', 'Inbox', 'inbox'], ['starred', 'Starred', 'star'], ['snoozed', 'Snoozed', 'clock'], ['sent', 'Sent', 'send'],
  ['scheduled', 'Scheduled', 'calendar'], ['drafts', 'Drafts', 'file'], ['purchases', 'Purchases', 'bag'], ['important', 'Important', 'mark'],
  ['all', 'All Mail', 'mail'], ['spam', 'Spam', 'spam'], ['trash', 'Trash', 'trash'], ['tasks', 'Tasks', 'task']
];
const CATS = [['primary', 'Primary', 'inbox'], ['promotions', 'Promotions', 'tag'], ['social', 'Social', 'users'], ['updates', 'Updates', 'info']];

const byId = id => db.messages.find(m => m.id === id);
const live = m => !['trash', 'spam'].includes(m.folder);
const snoozed = m => m.snoozedUntil > Date.now();
function inView(m, v) {
  if (v.startsWith('label:')) return live(m) && m.labels.includes(v.slice(6));
  if (v.startsWith('cat:')) return m.folder === 'inbox' && !snoozed(m) && m.category === v.slice(4);
  switch (v) {
    case 'inbox': return m.folder === 'inbox' && !snoozed(m);
    case 'starred': return live(m) && m.starred;
    case 'snoozed': return live(m) && snoozed(m);
    case 'important': return live(m) && m.important;
    case 'tasks': return live(m) && m.task;
    case 'all': return live(m);
    default: return m.folder === v;
  }
}
function visible() {
  let list;
  if (ui.filter || ui.query) {
    const f = ui.filter || {}, has = (a, b) => !b || a.toLowerCase().includes(b.toLowerCase());
    const all = m => [m.from, m.email, m.to, m.cc, m.subject, m.body, m.labels.join(' ')].join(' ');
    list = db.messages.filter(m => (f.where ? inView(m, f.where) : live(m))
      && has(all(m), ui.query) && has(m.from + ' ' + m.email, f.from) && has(m.to, f.to)
      && has(m.subject, f.subject) && has(all(m), f.words) && (!f.unread || m.unread));
  } else {
    list = db.messages.filter(m => inView(m, prefs.view) && (prefs.view !== 'inbox' || m.category === prefs.tab));
  }
  return list.sort((a, b) => b.date - a.date);
}
const viewName = v => v.startsWith('label:') ? v.slice(6) : (FOLDERS.find(f => f[0] === v) || CATS.find(c => 'cat:' + c[0] === v) || [0, 'Mail'])[1];

function fmtDate(t, long) {
  const d = new Date(t);
  if (long) return d.toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  if (d.toDateString() === new Date().toDateString()) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toLocaleDateString([], d.getFullYear() === new Date().getFullYear() ? { month: 'short', day: 'numeric' } : { year: '2-digit', month: 'numeric', day: 'numeric' });
}

/* ---------- rich text and attachments ---------- */
const OK_TAGS = ['B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'BR', 'DIV', 'P', 'A'];
function sanitize(html) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  const walk = node => [...node.childNodes].map(n => {
    if (n.nodeType === 3) return esc(n.textContent);
    if (n.nodeType !== 1 || ['SCRIPT', 'STYLE'].includes(n.tagName)) return '';
    const inner = walk(n), tag = n.tagName.toLowerCase();
    if (!OK_TAGS.includes(n.tagName)) return inner;
    if (tag === 'br') return '<br>';
    if (tag === 'a') { const h = n.getAttribute('href') || ''; return /^(https?:|mailto:)/i.test(h) ? `<a href="${esc(h)}" target="_blank" rel="noopener noreferrer">${inner}</a>` : inner; }
    return `<${tag}>${inner}</${tag}>`;
  }).join('');
  return walk(doc.body);
}
const textToHtml = t => esc(t).replace(/\n/g, '<br>');
const htmlOf = m => m.html ? sanitize(m.html) : textToHtml(m.body);
const formatBar = () => `<div class="format">${[['bold', 'bold', 'Bold'], ['italic', 'italic', 'Italic'], ['underline', 'underline', 'Underline'], ['insertUnorderedList', 'ul', 'Bulleted list'], ['insertOrderedList', 'ol', 'Numbered list'], ['removeFormat', 'unformat', 'Remove formatting'], ['link', 'link', 'Insert link']].map(([c, i, t]) => `<button type="button" class="ib" data-fmt="${c}" title="${t}" aria-label="${t}">${icon(i)}</button>`).join('')}</div>`;
function wireEditor(root, box, changed) {
  root.querySelectorAll('[data-fmt]').forEach(b => {
    b.onmousedown = e => e.preventDefault();
    b.onclick = e => {
      e.stopPropagation();
      const sel = getSelection(), range = sel.rangeCount && box.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
      const run = (cmd, val) => { box.focus(); if (range) { sel.removeAllRanges(); sel.addRange(range); } document.execCommand(cmd, false, val); changed(); };
      if (b.dataset.fmt !== 'link') return run(b.dataset.fmt);
      dialog('Insert link', `<label>Text to show<input name="text" value="${esc(range ? range.toString() : '')}"></label><label>Web address<input name="href" type="url" placeholder="https://" required></label>`, 'Insert', f => {
        const href = f.get('href').trim(); if (!/^(https?:|mailto:)/i.test(href)) return toast('Use an http, https or mailto address');
        run('insertHTML', `<a href="${esc(href)}">${esc(f.get('text') || href)}</a>`);
      });
    };
  });
  box.onpaste = e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); };
}
const fileList = (files, removable) => (files || []).map((a, i) => `<span class="attach">${icon('clip')}<a href="${a.data.startsWith('data:') ? esc(a.data) : '#'}" download="${esc(a.name)}">${esc(a.name)}</a><small>${Math.ceil(a.size / 1024)} KB</small>${removable ? `<button type="button" data-c="unattach" data-i="${i}" title="Remove attachment" aria-label="Remove attachment">${icon('close')}</button>` : ''}</span>`).join('');

/* ---------- feedback, menus, dialogs ---------- */
let toastTimer;
function toast(text, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}`;
  t.hidden = false;
  if (undo) $('button', t).onclick = () => { undo(); t.hidden = true; };
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 5000);
}
function menu(anchor, items) {
  const el = $('#menu');
  el.innerHTML = items.map((it, i) => it.head ? `<div class="mhead">${esc(it.head)}</div>` : `<button data-i="${i}">${it.checked === undefined ? '' : `<span class="tick">${it.checked ? icon('check') : ''}</span>`}${esc(it.label)}</button>`).join('');
  el.hidden = false;
  const r = anchor.getBoundingClientRect();
  el.style.left = Math.max(8, Math.min(r.left, innerWidth - el.offsetWidth - 8)) + 'px';
  el.style.top = Math.max(8, Math.min(r.bottom + 2, innerHeight - el.offsetHeight - 8)) + 'px';
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); el.hidden = true; items[b.dataset.i].run(); };
}
function dialog(title, body, ok = 'OK', onOk, cancel = true) {
  const d = $('#dialog');
  d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2><div class="dbody">${body}</div><div class="dfoot"><button value="yes" class="primary">${esc(ok)}</button>${cancel ? '<button value="no" class="text" formnovalidate>Cancel</button>' : ''}</div></form>`;
  d.returnValue = '';
  d.onclose = () => { if (d.returnValue === 'yes' && onOk) onOk(new FormData($('form', d))); };
  d.showModal();
}

/* ---------- rendering ---------- */
function renderSidebar() {
  const count = v => db.messages.filter(m => inView(m, v) && (v === 'drafts' || v === 'scheduled' || m.unread)).length;
  const item = (v, name, ic, extra = '') => {
    const c = ['inbox', 'drafts', 'spam', 'scheduled', 'snoozed'].includes(v) ? count(v) : 0;
    return `<div class="nav ${prefs.view === v && !ui.query && !ui.filter ? 'on' : ''}"><button data-view="${esc(v)}" title="${esc(name)}">${icon(ic)}<span>${esc(name)}</span><b>${c || ''}</b></button>${extra}</div>`;
  };
  const primary = FOLDERS.slice(0, 7).map(f => item(...f)).join('');
  const more = FOLDERS.slice(7).map(f => item(...f)).join('');
  const spotify = `<div class="nav"><button data-act="music" title="Spotify" aria-label="Open Spotify">${icon('music')}<span>Spotify</span></button></div>`;
  $('#sidebar').innerHTML = `<button class="compose-btn" data-act="compose">${icon('edit')}<span>Compose</span></button>`
    + primary
    + spotify
    + `<div class="nav more-toggle"><button data-act="toggleMore" aria-expanded="${moreExpanded}" title="${moreExpanded ? 'Show fewer folders' : 'Show more folders'}">${icon(moreExpanded ? 'up' : 'down')}<span>${moreExpanded ? 'Less' : 'More'}</span></button></div>`
    + (moreExpanded ? `<div class="more-folders">${more}</div>` : '')
    + `<h3>Labels ${btn('newLabel', 'plus', 'Create label')}</h3>`
    + db.labels.map(l => item('label:' + l, l, 'tag', btn('labelMenu', 'more', 'Label options', `data-label="${esc(l)}"`))).join('');
}
function renderToolbar(list) {
  const t = $('#toolbar'), m = ui.open && byId(ui.open), has = m || ui.selected.size;
  const v = prefs.view;
  let h = m ? btn('back', 'back', 'Back to list') : `<label class="check" title="Select all"><input type="checkbox" id="all" aria-label="Select all"></label>${btn('refresh', 'refresh', 'Refresh')}${btn('listMore', 'more', 'More actions')}`;
  if (has) {
    const ref = m || byId([...ui.selected][0]);
    h += '<span class="sep"></span>';
    if (ref && ['trash', 'spam'].includes(ref.folder)) h += btn('restore', 'restore', ref.folder === 'spam' ? 'Not spam' : 'Restore') + btn('delete', 'trash', ref.folder === 'trash' ? 'Delete forever' : 'Delete');
    else h += btn('archive', 'archive', 'Archive') + btn('spam', 'spam', 'Report spam') + btn('delete', 'trash', 'Delete');
    h += '<span class="sep"></span>' + btn('markUnread', 'unread', 'Mark as unread') + btn('snooze', 'clock', 'Snooze') + btn('task', 'task', 'Add to tasks')
      + btn('move', 'folder', 'Move to') + btn('labels', 'tag', 'Labels') + btn('moreSel', 'more', 'More options');
  } else if ((v === 'trash' || v === 'spam') && list.length && !ui.query) h += `<button class="text" data-act="empty">Empty ${v === 'trash' ? 'Trash' : 'Spam'} now</button>`;
  if (!m) {
    const from = list.length ? ui.page * PAGE + 1 : 0, to = Math.min(list.length, (ui.page + 1) * PAGE);
    h += `<span class="grow"></span><span class="count">${from}–${to} of ${list.length}</span>` + btn('newer', 'chevL', 'Newer', ui.page ? '' : 'disabled') + btn('older', 'chevR', 'Older', to < list.length ? '' : 'disabled');
  }
  t.innerHTML = h;
  const all = $('#all');
  if (all) {
    const shown = list.slice(ui.page * PAGE, (ui.page + 1) * PAGE), n = shown.filter(x => ui.selected.has(x.id)).length;
    all.checked = n > 0 && n === shown.length; all.indeterminate = n > 0 && n < shown.length;
    all.onchange = () => { shown.forEach(x => all.checked ? ui.selected.add(x.id) : ui.selected.delete(x.id)); render(); };
  }
}
function renderTabs() {
  const show = !ui.open && prefs.view === 'inbox' && !ui.query && !ui.filter;
  $('#tabs').hidden = !show;
  if (show) $('#tabs').innerHTML = CATS.map(([k, name, ic]) => `<button class="${prefs.tab === k ? 'on' : ''}" data-tab="${k}">${icon(ic)}<span>${name}</span></button>`).join('');
}
function renderList(list) {
  const shown = list.slice(ui.page * PAGE, (ui.page + 1) * PAGE);
  const head = ui.query || ui.filter ? `<div class="banner">Search results${ui.query ? ` for “${esc(ui.query)}”` : ''} <button class="text" data-act="clearSearch">Clear</button></div>`
    : prefs.view !== 'inbox' ? `<div class="banner">${esc(viewName(prefs.view))}</div>` : '';
  if (!shown.length) return head + `<div class="empty"><img src="assets/images/empty.svg" alt="" width="120" height="90"><p>${ui.query || ui.filter ? 'No messages matched your search.' : `Nothing in ${esc(prefs.view === 'inbox' ? 'this tab' : viewName(prefs.view))}.`}</p></div>`;
  return head + '<ul class="list">' + shown.map(m => {
    const who = m.folder === 'drafts' ? '<em>Draft</em>' : ['sent', 'scheduled'].includes(m.folder) ? 'To: ' + esc(m.to || '(no recipient)') : esc(m.from);
    return `<li class="row ${m.unread ? 'unread' : ''} ${ui.selected.has(m.id) ? 'sel' : ''}" data-id="${m.id}" tabindex="0">
      <label class="check"><input type="checkbox" data-sel="${m.id}" ${ui.selected.has(m.id) ? 'checked' : ''} aria-label="Select message"></label>
      <button class="ib star ${m.starred ? 'on' : ''}" data-act="star" data-id="${m.id}" title="${m.starred ? 'Unstar' : 'Star'}">${icon('star', m.starred)}</button>
      <button class="ib imp ${m.important ? 'on' : ''}" data-act="important" data-id="${m.id}" title="${m.important ? 'Mark not important' : 'Mark important'}">${icon('mark', m.important)}</button>
      <span class="who">${who}</span>
      <span class="line">${m.letterSlot ? '<i class="chip letter-chip">LETTER</i>' : ''}${m.labels.map(l => `<i class="chip">${esc(l)}</i>`).join('')}<span class="subj">${esc(m.subject || '(no subject)')}</span><span class="snip"> - ${esc((m.letterSlot && !m.body ? 'Blank letter. Open to write.' : m.body).replace(/\s+/g, ' ').slice(0, 140))}</span></span>
      <span class="when">${fmtDate(m.folder === 'scheduled' ? m.scheduledAt : snoozed(m) ? m.snoozedUntil : m.date)}</span>
      <span class="hover">${(['trash', 'spam'].includes(m.folder) ? [['restore', 'restore', 'Restore'], ['delete', 'trash', 'Delete']] : [['archive', 'archive', 'Archive'], ['delete', 'trash', 'Delete'], ['toggleRead', m.unread ? 'mail' : 'unread', m.unread ? 'Mark as read' : 'Mark as unread'], ['snooze', 'clock', 'Snooze']]).map(([a, i, t]) => btn('row', i, t, `data-do="${a}" data-id="${m.id}"`)).join('')}</span></li>`;
  }).join('') + '</ul>';
}
function renderReader(m) {
  const head = `<div class="r-actions">${btn('edit', 'pen', m.letterSlot ? 'Edit letter' : 'Edit text')}${btn('print', 'print', 'Print')}${btn('readerMore', 'more', 'More')}</div>`;
  if (ui.editing) return `<article class="reader"><form id="editForm"><input name="subject" value="${esc(m.subject)}" aria-label="Subject">${formatBar()}<div class="editor" id="editBox" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Message text">${htmlOf(m)}</div><div class="r-foot"><button class="primary">Save</button><button type="button" class="pill" data-act="cancelEdit">Cancel</button></div></form></article>`;
  return `<article class="reader">
    <div class="r-title"><h1>${esc(m.subject || '(no subject)')}</h1>${m.letterSlot ? '<i class="chip letter-chip">LETTER</i>' : ''}${m.labels.map(l => `<i class="chip">${esc(l)}</i>`).join('')}${head}</div>
    <div class="r-meta"><span class="face">${esc(m.from[0] || '?')}</span><div><div><b>${esc(m.from)}</b> <small>&lt;${esc(m.email)}&gt;</small></div><small>to ${esc(m.to === 'me' ? `me (${db.profile.email})` : m.to)}${m.cc ? ', cc ' + esc(m.cc) : ''}${m.bcc ? ', bcc ' + esc(m.bcc) : ''}</small></div>
      <span class="grow"></span><small class="r-date">${fmtDate(m.date, true)}</small>
      <button class="ib star ${m.starred ? 'on' : ''}" data-act="star" data-id="${m.id}" title="Star">${icon('star', m.starred)}</button>${btn('reply', 'reply', 'Reply')}</div>
    <div class="r-body ${m.letter ? 'long' : ''}">${m.letterSlot && !m.body ? '<p class="letter-empty">This letter is blank. Select “Edit letter” to write it.</p>' : htmlOf(m)}</div>
    <div class="r-files">${fileList(m.attachments)}</div>
    <div class="r-foot"><button class="pill" data-act="reply">${icon('reply')}Reply</button><button class="pill" data-act="forward">${icon('forward')}Forward</button></div></article>`;
}
function render() {
  document.body.classList.toggle('compact', prefs.density === 'compact');
  document.body.classList.toggle('collapsed', prefs.collapsed);
  $('#avatar').textContent = db.profile.name[0] || 'A';
  $('#clearQ').hidden = !(ui.query || ui.filter);
  const list = visible();
  if (ui.page * PAGE >= list.length) ui.page = 0;
  const m = ui.open && byId(ui.open);
  if (!m) ui.open = null;
  renderSidebar(); renderToolbar(list); renderTabs();
  $('#content').innerHTML = m ? renderReader(m) : renderList(list);
  if (m && ui.editing) {
    wireEditor($('#editForm'), $('#editBox'), () => {});
    $('#editForm').onsubmit = e => {
      e.preventDefault(); const box = $('#editBox');
      m.subject = new FormData(e.target).get('subject'); m.html = sanitize(box.innerHTML); m.body = box.innerText; ui.editing = false; save(); render(); toast('Changes saved');
    };
  }
}

/* ---------- actions ---------- */
const targets = () => (ui.open ? [byId(ui.open)] : [...ui.selected].map(byId)).filter(Boolean);
function apply(fn, text, leave = true) {
  const items = targets();
  if (!items.length) return toast('Select a message first');
  const before = clone(db.messages);
  items.forEach(fn); if (leave) { ui.selected.clear(); ui.open = null; ui.editing = false; }
  save(); render();
  toast(text, () => { db.messages = before; save(); render(); });
}
const moveTo = folder => m => { if (m.folder !== folder) m.prevFolder = m.folder; m.folder = folder; m.snoozedUntil = 0; };
const restore = m => { m.folder = m.prevFolder && !['trash', 'spam'].includes(m.prevFolder) ? m.prevFolder : 'inbox'; };
function remove(items) {
  const ids = new Set(items.map(m => m.id));
  dialog('Delete forever?', `<p>${ids.size} message(s) will be permanently deleted. This cannot be undone.</p>`, 'Delete forever', () => {
    db.messages = db.messages.filter(m => !ids.has(m.id)); ui.selected.clear(); ui.open = null; save(); render(); toast('Deleted forever');
  });
}
function openMessage(id) {
  const m = byId(id);
  if (m.folder === 'drafts' || m.folder === 'scheduled') return openCompose(m);
  m.unread = false; ui.open = id; ui.editing = false; ui.selected.clear(); save(); render(); $('#content').scrollTop = 0;
}
function go(view) {
  Object.assign(ui, { open: null, query: '', filter: null, editing: false, page: 0 }); ui.selected.clear();
  prefs.view = view; $('#q').value = ''; setDrawer(false, true); save(); render();
}
function newLabel(then) {
  dialog('New label', '<label>Label name<input name="name" required maxlength="30" autofocus></label>', 'Create', f => {
    const name = f.get('name').trim();
    if (!name) return toast('Enter a label name');
    if (db.labels.some(l => l.toLowerCase() === name.toLowerCase())) return toast('That label already exists');
    db.labels.push(name); if (then) then(name); save(); render(); toast(`Label “${name}” created`);
  });
}
function snoozeMenu(el) {
  const at = (days, hour) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d.getTime(); };
  const opts = [['Later (in 3 hours)', Date.now() + 3 * 3600e3], ['Tomorrow, 8 AM', at(1, 8)], ['Next week', at(7, 8)]];
  const items = opts.map(([label, t]) => ({ label, run: () => apply(m => m.snoozedUntil = t, 'Snoozed until ' + fmtDate(t, true)) }));
  if (targets().some(snoozed)) items.push({ label: 'Unsnooze', run: () => apply(m => m.snoozedUntil = 0, 'Unsnoozed') });
  menu(el, [{ head: 'Snooze until' }, ...items]);
}
function resetData() {
  dialog('Restore sample data?', '<p>Your messages, edits, labels, playlists and settings in this browser will be replaced with the originals.</p>', 'Restore', () => { Store.clear(); window.resetting = true; location.reload(); });
}

const drawerLayout = window.matchMedia('(max-width: 800px)');
let drawerReturnFocus = null;

function setDrawer(open, restoreFocus = false) {
  const mobile = drawerLayout.matches;
  const sidebar = $('#sidebar');
  const trigger = $('[data-act="menu"]');
  const isOpen = mobile && Boolean(open);

  document.body.classList.toggle('drawer', isOpen);
  trigger?.setAttribute('aria-expanded', String(isOpen));

  // On desktop the sidebar is part of the normal page layout.
  sidebar?.setAttribute('aria-hidden', String(mobile && !isOpen));

  if (isOpen) {
    drawerReturnFocus = document.activeElement;
    requestAnimationFrame(() => {
      if (!document.body.classList.contains('drawer')) return;
      const first = sidebar?.querySelector('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
      first?.focus();
    });
  } else if (restoreFocus && drawerReturnFocus instanceof HTMLElement) {
    drawerReturnFocus.focus();
    drawerReturnFocus = null;
  }
}

drawerLayout.addEventListener('change', () => {
  setDrawer(false);
});

const actions = {
  music() { setDrawer(false, true); window.Player.expand(true); },
  toggleMore() { moreExpanded = !moreExpanded; renderSidebar(); },
  row(el) {
    const { do: what, id } = el.dataset;
    ui.selected = new Set([id]);
    if (what === 'toggleRead') { const m = byId(id), was = m.unread; apply(x => x.unread = !was, was ? 'Marked as read' : 'Marked as unread'); }
    else actions[what](el);
  },
  menu() {
    if (drawerLayout.matches) {
      setDrawer(!document.body.classList.contains('drawer'));
    } else {
      setDrawer(false);
      prefs.collapsed = !prefs.collapsed;
      Store.set('desktopNavTouched', true);
      save();
      render();
    }
  },
  closeMenu() { setDrawer(false, true); },
  home() { go('inbox'); },
  compose() { setDrawer(false, true); openCompose(); },
  back() { ui.open = null; ui.editing = false; render(); },
  refresh() { tick(); render(); toast('Mailbox is up to date'); },
  star(el) { const m = byId(el.dataset.id); m.starred = !m.starred; save(); render(); },
  important(el) { const m = byId(el.dataset.id); m.important = !m.important; save(); render(); },
  archive() { apply(moveTo('archive'), 'Archived'); },
  spam() { apply(moveTo('spam'), 'Moved to Spam'); },
  restore() { apply(restore, 'Restored'); },
  delete() { const t = targets(); if (t.length && t.every(m => m.folder === 'trash')) remove(t); else apply(moveTo('trash'), 'Moved to Trash'); },
  empty() { remove(db.messages.filter(m => m.folder === prefs.view)); },
  markUnread() { apply(m => m.unread = true, 'Marked as unread'); },
  snooze: snoozeMenu,
  task() { apply(m => m.task = true, 'Added to Tasks', false); },
  move(el) { menu(el, [{ head: 'Move to' }, ...[['inbox', 'Inbox'], ['archive', 'Archive'], ['spam', 'Spam'], ['trash', 'Trash']].map(([f, n]) => ({ label: n, run: () => apply(moveTo(f), 'Moved to ' + n) })), ...CATS.map(c => ({ label: 'Category: ' + c[1], run: () => apply(m => { m.folder = 'inbox'; m.category = c[0]; }, 'Moved to ' + c[1]) }))]); },
  labels(el) {
    const t = targets();
    menu(el, [{ head: 'Label as' }, ...db.labels.map(l => { const on = t.every(m => m.labels.includes(l)); return { label: l, checked: on, run: () => apply(m => { m.labels = m.labels.filter(x => x !== l); if (!on) m.labels.push(l); }, on ? 'Label removed' : 'Label applied', false) }; }), { label: 'Create new label', run: () => newLabel(n => targets().forEach(m => m.labels.push(n))) }]);
  },
  moreSel(el) { menu(el, [
    { label: 'Mark as read', run: () => apply(m => m.unread = false, 'Marked as read', false) },
    { label: 'Add star', run: () => apply(m => m.starred = true, 'Starred', false) },
    { label: 'Remove star', run: () => apply(m => m.starred = false, 'Star removed', false) },
    { label: 'Toggle importance', run: () => apply(m => m.important = !m.important, 'Importance updated', false) },
    { label: 'Remove from Tasks', run: () => apply(m => m.task = false, 'Removed from Tasks', false) }]); },
  listMore(el) { menu(el, [
    { label: 'Mark all in view as read', run: () => { visible().forEach(m => m.unread = false); save(); render(); toast('All marked as read'); } },
    { label: 'Select unread', run: () => { ui.selected = new Set(visible().filter(m => m.unread).map(m => m.id)); render(); if (!ui.selected.size) toast('No unread messages here'); } },
    { label: 'Clear selection', run: () => { ui.selected.clear(); render(); } }]); },
  newer() { ui.page--; render(); }, older() { ui.page++; render(); },
  newLabel() { newLabel(); },
  labelMenu(el) {
    const l = el.dataset.label;
    menu(el, [{ label: 'Rename', run: () => dialog('Rename label', `<label>Label name<input name="name" value="${esc(l)}" required maxlength="30"></label>`, 'Save', f => {
      const n = f.get('name').trim(); if (!n || (n !== l && db.labels.includes(n))) return toast('Choose a different name');
      db.labels = db.labels.map(x => x === l ? n : x); db.messages.forEach(m => m.labels = m.labels.map(x => x === l ? n : x));
      if (prefs.view === 'label:' + l) prefs.view = 'label:' + n; save(); render(); toast('Label renamed'); }) },
    { label: 'Delete label', run: () => dialog('Delete label?', `<p>“${esc(l)}” will be removed. Messages are kept.</p>`, 'Delete', () => {
      db.labels = db.labels.filter(x => x !== l); db.messages.forEach(m => m.labels = m.labels.filter(x => x !== l));
      if (prefs.view === 'label:' + l) prefs.view = 'inbox'; save(); render(); toast('Label deleted'); }) }]);
  },
  reply() { const m = byId(ui.open); openCompose(null, { to: m.folder === 'sent' ? m.to : m.email, subject: /^re:/i.test(m.subject) ? m.subject : 'Re: ' + m.subject, body: `\n\nOn ${fmtDate(m.date, true)}, ${m.from} wrote:\n> ${m.body.replace(/\n/g, '\n> ')}` }); },
  forward() { const m = byId(ui.open); openCompose(null, { subject: 'Fwd: ' + m.subject, attachments: clone(m.attachments || []), body: `\n\n---------- Forwarded message ----------\nFrom: ${m.from} <${m.email}>\nDate: ${fmtDate(m.date, true)}\nSubject: ${m.subject}\n\n${m.body}` }); },
  edit() { ui.editing = true; render(); },
  cancelEdit() { ui.editing = false; render(); },
  print() { window.print(); },
  readerMore(el) { const m = byId(ui.open); menu(el, [
    { label: m.letterSlot ? 'Edit letter' : 'Edit text', run: actions.edit }, { label: 'Reply', run: actions.reply }, { label: 'Forward', run: actions.forward },
    { label: m.unread ? 'Mark as read' : 'Mark as unread', run: () => apply(x => x.unread = !m.unread, m.unread ? 'Marked as read' : 'Marked as unread', false) }, { label: 'Print', run: actions.print }]); },
  clearSearch() { ui.query = ''; ui.filter = null; $('#q').value = ''; ui.page = 0; render(); },
  searchOptions() {
    const f = ui.filter || {}, field = (n, l) => `<label>${l}<input name="${n}" value="${esc(f[n] || '')}"></label>`;
    dialog('Search options', field('from', 'From') + field('to', 'To') + field('subject', 'Subject') + field('words', 'Has the words')
      + `<label>Search in<select name="where"><option value="">All mail</option>${FOLDERS.filter(x => x[0] !== 'all').map(x => `<option value="${x[0]}" ${f.where === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></label><label class="inline"><input type="checkbox" name="unread" ${f.unread ? 'checked' : ''}> Unread only</label>`,
      'Search', d => { ui.filter = Object.fromEntries(d); ui.open = null; ui.page = 0; ui.selected.clear(); render(); });
  },
  help() { dialog('Help', '<p>This is a local Gmail-style demo. It is not connected to Google or a real Gmail account. Nothing is sent; messages are saved only in this browser.</p><ul><li><b>c</b> compose</li><li><b>/</b> search</li><li><b>Esc</b> close or go back</li><li>Open a message and choose the pencil to edit its text.</li><li>The music bar is at the bottom. The arrow opens your library.</li></ul>', 'Got it', null, false); },
  settings(el) { menu(el, [
    { head: 'Settings' },
    { label: 'Default density', checked: prefs.density === 'default', run: () => { prefs.density = 'default'; save(); render(); } },
    { label: 'Compact density', checked: prefs.density === 'compact', run: () => { prefs.density = 'compact'; save(); render(); } },
    { label: 'Export a backup', run: exportBackup },
    { label: 'Help', run: actions.help },
    { label: 'Restore original sample data', run: resetData }]); },
  apps(el) { menu(el, [{ head: 'Apps' }, { label: 'Mail', run: () => go('inbox') }, { label: 'Tasks', run: () => go('tasks') }, { label: 'Music library', run: () => window.Player.expand(true) }, { label: 'Write a new message', run: () => openCompose() }]); },
  railApp(el) { const name = el.dataset.app || 'Google app'; dialog(name, `<p>${esc(name)} is shown as a Gmail-style shortcut in this local demo. No external Google account or ${esc(name)} service is connected.</p>`, 'Close', null, false); },
  profile() { dialog('Your profile', `<label>Name<input name="name" value="${esc(db.profile.name)}" required></label><label>Display address<input name="email" type="email" value="${esc(db.profile.email)}" required></label><p><small>Local only. No sign-in and no password.</small></p>`, 'Save', f => { db.profile = { name: f.get('name'), email: f.get('email') }; save(); render(); toast('Profile saved'); }); }
};
function exportBackup() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }));
  a.download = 'gmail-demo-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Backup downloaded');
}

/* ---------- compose ---------- */
let draft = null;
function openCompose(existing, init = {}) {
  if (draft) closeCompose(true);
  draft = existing || { id: 'm' + Date.now(), from: db.profile.name, email: db.profile.email, to: '', subject: '', body: '', date: Date.now(), folder: 'drafts', category: 'primary', unread: false, starred: false, important: false, labels: [], snoozedUntil: 0, task: false, letter: false, ...init };
  draft.attachments = draft.attachments || [];
  const c = $('#compose'), cb = (a, i, t) => `<button type="button" data-c="${a}" title="${t}" aria-label="${t}">${icon(i)}</button>`;
  const input = (n, l) => `<input name="${n}" placeholder="${l}" aria-label="${l}" value="${esc(draft[n] || '')}">`;
  c.className = 'compose'; c.hidden = false;
  c.innerHTML = `<div class="c-head"><span>${existing ? (existing.folder === 'scheduled' ? 'Scheduled message' : 'Edit draft') : 'New Message'}</span>
    ${cb('min', 'minimize', 'Minimize')}${cb('max', 'expand', 'Full size')}${cb('close', 'close', 'Save and close')}</div>
    <form novalidate><div class="c-to">${input('to', 'Recipients')}<button type="button" class="text" data-c="cc">Cc Bcc</button></div>
    <div id="ccRows" ${draft.cc || draft.bcc ? '' : 'hidden'}>${input('cc', 'Cc')}${input('bcc', 'Bcc')}</div>${input('subject', 'Subject')}
    <div class="editor" id="cBody" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Message body">${htmlOf(draft)}</div>
    <div id="cFiles">${fileList(draft.attachments, true)}</div>${formatBar()}
    <div class="c-foot"><button class="primary">Send</button><button type="button" class="pill" data-c="later">Schedule</button>${cb('attach', 'clip', 'Attach file')}<input type="file" id="cPick" multiple hidden><small id="cState">Saved in this browser only</small>${cb('discard', 'trash', 'Discard draft')}</div></form>`;
  const form = $('form', c), changed = () => { persistDraft(); $('#cState').textContent = 'Draft saved'; };
  form.oninput = e => { if (e.target.id !== 'cPick') changed(); };
  form.onsubmit = e => { e.preventDefault(); sendDraft(); };
  wireEditor(c, $('#cBody'), changed);
  const redraw = () => $('#cFiles').innerHTML = fileList(draft.attachments, true);
  $('#cPick').onchange = e => {
    const target = draft;
    [...e.target.files].forEach(file => {
      if (file.size > 500 * 1024) return toast(`${file.name} is over the 500 KB limit for browser storage`);
      const r = new FileReader();
      r.onload = () => { if (draft !== target) return; target.attachments.push({ name: file.name, size: file.size, data: r.result }); redraw(); changed(); };
      r.readAsDataURL(file);
    });
    e.target.value = '';
  };
  c.onclick = e => {
    const b = e.target.closest('[data-c]'); if (!b) return; e.stopPropagation();
    const a = b.dataset.c;
    if (a === 'min') c.classList.toggle('min');
    if (a === 'max') { c.classList.remove('min'); c.classList.toggle('max'); }
    if (a === 'close') closeCompose();
    if (a === 'cc') $('#ccRows').hidden = !$('#ccRows').hidden;
    if (a === 'attach') $('#cPick').click();
    if (a === 'unattach') { draft.attachments.splice(+b.dataset.i, 1); redraw(); changed(); }
    if (a === 'discard') dialog('Discard draft?', '<p>The draft will be deleted.</p>', 'Discard', () => { db.messages = db.messages.filter(m => m.id !== draft.id); draft = null; c.hidden = true; save(); render(); toast('Draft discarded'); });
    if (a === 'later') {
      const d = new Date(Date.now() + 864e5 - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
      dialog('Schedule', `<label>Send at<input type="datetime-local" name="at" value="${d}" required></label><p><small>It moves to Sent at that time while the app is open. No real email is sent.</small></p>`, 'Schedule', f => {
        const t = new Date(f.get('at')).getTime(); if (!(t > Date.now())) return toast('Pick a time in the future');
        if (!readDraft()) return; draft.folder = 'scheduled'; draft.scheduledAt = t; store(draft); finish('Scheduled for ' + fmtDate(t, true));
      });
    }
  };
  if (innerWidth > 800) $('[name=to]', c).focus();
}
function collect() {
  const box = $('#cBody');
  Object.assign(draft, Object.fromEntries(new FormData($('#compose form'))), { html: sanitize(box.innerHTML), body: box.innerText.replace(/\n$/, '') });
}
const hasContent = () => draft.to || draft.cc || draft.bcc || draft.subject || draft.body.trim() || draft.attachments.length;
function store(m) { const i = db.messages.findIndex(x => x.id === m.id); if (i < 0) db.messages.push(m); else db.messages[i] = m; save(); }
function persistDraft() { collect(); draft.date = Date.now(); if (hasContent()) { store(draft); renderSidebar(); } }
function readDraft() {
  collect();
  const all = [draft.to, draft.cc, draft.bcc].join(',').split(',').map(s => s.trim()).filter(Boolean);
  if (!all.length || !all.every(a => /^\S+@\S+\.\S+$|^me$/.test(a))) { toast('Add valid recipient addresses, separated by commas'); return false; }
  return true;
}
function finish(text) { draft = null; $('#compose').hidden = true; render(); toast(text); }
function sendDraft() { if (!readDraft()) return; draft.folder = 'sent'; draft.date = Date.now(); store(draft); finish('Saved to Sent. No real email was sent.'); }
function closeCompose(silent) {
  if (!draft) return;
  collect(); const had = hasContent(); if (had) store(draft);
  draft = null; $('#compose').hidden = true; render(); if (had && !silent) toast('Draft saved');
}

/* ---------- events ---------- */
document.querySelectorAll('[data-icon]').forEach(b => b.innerHTML = icon(b.dataset.icon));
document.addEventListener('click', e => {
  if (!e.target.closest('#menu')) $('#menu').hidden = true;
  const a = e.target.closest('[data-act]');
  if (a) { e.preventDefault(); return actions[a.dataset.act]?.(a); }
  const v = e.target.closest('[data-view]'); if (v) return go(v.dataset.view);
  const t = e.target.closest('[data-tab]'); if (t) { prefs.tab = t.dataset.tab; ui.page = 0; ui.selected.clear(); save(); return render(); }
  if (e.target.closest('.check')) return;
  const row = e.target.closest('.row'); if (row) openMessage(row.dataset.id);
});
document.addEventListener('change', e => { const id = e.target.dataset?.sel; if (id) { e.target.checked ? ui.selected.add(id) : ui.selected.delete(id); render(); } });
$('#searchForm').onsubmit = e => { e.preventDefault(); ui.query = $('#q').value.trim(); ui.open = null; render(); };
$('#q').oninput = e => { ui.query = e.target.value.trim(); ui.open = null; ui.page = 0; ui.selected.clear(); render(); };
document.addEventListener('keydown', e => {
  if (e.key === 'Tab' && drawerLayout.matches && document.body.classList.contains('drawer')) {
    const sidebar = $('#sidebar');
    const focusable = [...(sidebar?.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])') || [])]
      .filter(el => el.getClientRects().length);
    if (focusable.length) {
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !sidebar.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !sidebar.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    }
  }
  if ($('#dialog').open) return;
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable || window.Player?.isExpanded();
  if (e.key === 'Escape') {
    if (!$('#menu').hidden) $('#menu').hidden = true;
    else if (window.Player?.isExpanded()) window.Player.expand(false);
    else if (draft) closeCompose();
    else if (ui.open) actions.back();
    else setDrawer(false, true);
  } else if (!typing && !e.ctrlKey && !e.metaKey) {
    if (e.key === 'c') { e.preventDefault(); openCompose(); }
    if (e.key === '/') { e.preventDefault(); $('#q').focus(); }
    if (e.key === 'Enter' && e.target.classList?.contains('row')) openMessage(e.target.dataset.id);
  }
});
function tick() {
  let changed = false;
  db.messages.forEach(m => {
    if (m.folder === 'scheduled' && m.scheduledAt <= Date.now()) { m.folder = 'sent'; m.date = m.scheduledAt; changed = true; }
    if (m.snoozedUntil && m.snoozedUntil <= Date.now()) { m.snoozedUntil = 0; m.unread = true; changed = true; }
  });
  if (changed) { save(); if (!ui.editing) render(); }
}
setDrawer(false);
window.addEventListener('pagehide', () => { if (draft && !window.resetting) persistDraft(); });
setInterval(tick, 30000);
tick(); save(); render();
