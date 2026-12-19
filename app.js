/* SusunSet — production planner for photo & video jobs */
(() => {
  'use strict';

  /* ---------- Phase types ---------- */
  const TYPES = {
    pre:      { name: 'Pre-production',   short: 'Pre-prod',  abbr: 'PRE',   color: '#6A9E5B' },
    shoot:    { name: 'Shoot day',        short: 'Shoot',     abbr: 'SHOOT', color: '#D9695F' },
    post:     { name: 'Post-production',  short: 'Post-prod', abbr: 'POST',  color: '#5B7FA6' },
    draft:    { name: 'Draft submission', short: 'Draft',     abbr: 'DRAFT', color: '#9AA3B2', milestone: true },
    deadline: { name: 'Deadline',         short: 'Deadline',  abbr: 'DUE',   color: '#24323A', milestone: true, solid: true },
    misc:     { name: 'No phase',         short: 'No phase',  abbr: '',      color: '#B4BDC2' },
  };
  const PHASE_ORDER = ['pre', 'shoot', 'post', 'deadline'];
  const TYPE_ORDER = PHASE_ORDER;
  const DEFAULT_COLORS = Object.fromEntries(TYPE_ORDER.map(t => [t, TYPES[t].color]));

  /* ---------- Icons (inline SVG, no emoji) ---------- */
  const sv = (p, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
  const ICON = {
    back: sv('<path d="M15 18l-6-6 6-6"/>'),
    left: sv('<path d="M15 18l-6-6 6-6"/>'),
    right: sv('<path d="M9 18l6-6-6-6"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    more: sv('<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>'),
    check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="3"'),
    trash: sv('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    up: sv('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    down: sv('<path d="M12 5v14M6 13l6 6 6-6"/>'),
    edit: sv('<path d="M4 20h4L19 9l-4-4L4 16v4z"/>'),
    link: sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    folder: sv('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    play: sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'),
    doc: sv('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
    image: sv('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
    video: sv('<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/>'),
    camera: sv('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>'),
    eye: sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: sv('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.2 6.2C3.6 8 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.5-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    download: sv('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    upload: sv('<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>'),
    calendar: sv('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    pin: sv('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    open: sv('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    board: sv('<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>'),
    reset: sv('<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4h4"/>'),
    folder2: sv('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>'),
    exportUp: sv('<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>'),
    tag: sv('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor"/>'),
    flag: sv('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>'),
    close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    bang: '<svg class="bang" viewBox="0 0 16 16" aria-label="To-do pending"><circle cx="8" cy="8" r="8" fill="#F2A541"/><rect x="6.85" y="3.4" width="2.3" height="5.9" rx="1.15" fill="#fff"/><circle cx="8" cy="11.7" r="1.3" fill="#fff"/></svg>',
    logo: `<svg viewBox="0 0 512 512"><defs><clipPath id="lh"><rect width="512" height="292"/></clipPath></defs><rect width="512" height="512" rx="112" fill="#24323A"/><circle cx="256" cy="292" r="118" fill="#E07A5F" clip-path="url(#lh)"/><rect x="104" y="316" width="304" height="24" rx="12" fill="#FBF7F0"/><rect x="144" y="362" width="224" height="24" rx="12" fill="#FBF7F0" opacity=".7"/><rect x="184" y="408" width="144" height="24" rx="12" fill="#FBF7F0" opacity=".45"/></svg>`,
  };

  /* ---------- Storage ---------- */
  const KEY = 'susunset.v1';
  let memCopy = null;
  function load() {
    try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {}
    return memCopy || { jobs: [] };
  }
  let S = load();
  S.jobs = S.jobs || [];
  S.ui = S.ui || {};
  S.ui.hide = S.ui.hide || {};
  // Draft was folded into Deadline: deadlines cover drafts and final edits
  S.jobs.forEach(j => (j.phases || []).forEach(p => {
    if (p.type === 'draft') { p.type = 'deadline'; if (!p.label) p.label = 'Draft'; }
  }));
  const OLD_DEFAULTS = { pre: '#2E9E5B', shoot: '#D64541', post: '#2F6FD6', draft: '#8A94A6', deadline: '#111111' };
  S.jobs.forEach(j => j.colors && Object.keys(OLD_DEFAULTS).forEach(t => {
    if ((j.colors[t] || '').toUpperCase() === OLD_DEFAULTS[t]) j.colors[t] = TYPES[t].color;
  }));
  function save() {
    memCopy = S;
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { if (e && /quota/i.test(e.name + e.message)) toast('Storage is full. Remove some storyboard images, or export a backup.'); }
  }
  function toast(msg, undo) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.innerHTML = '';
    const sp = document.createElement('span'); sp.textContent = msg; t.appendChild(sp);
    if (undo) {
      const b = document.createElement('button'); b.textContent = 'Undo';
      b.onclick = () => { clearTimeout(toast.tm); t.className = ''; undo(); };
      t.appendChild(b);
    }
    t.className = 'show' + (undo ? ' act' : '');
    clearTimeout(toast.tm); toast.tm = setTimeout(() => { t.className = ''; }, undo ? 4500 : 3200);
  }

  /* ---------- Helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const today = () => iso(new Date());
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const fmtShort = s => parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const fmtDay = s => parse(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtLong = s => parse(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fmtRange = (a, b) => a === b ? fmtDay(a) : `${fmtShort(a)} – ${fmtShort(b)}`;

  function textOn(hex) {
    const h = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255);
    const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return L > 0.62 ? '#1E1B18' : '#FFFFFF';
  }
  function mix(hex, to, t) {
    const a = hex.replace('#', ''), b = to.replace('#', '');
    return '#' + [0, 2, 4].map(i => {
      const v = Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t);
      return v.toString(16).padStart(2, '0');
    }).join('');
  }
  const tint = c => mix(c, '#ffffff', 0.78);
  const deep = c => mix(c, '#1a2328', 0.35);
  // pastel fill + deeper text, except "solid" types (deadline) which stay bold so they stand out
  function swatchStyle(job, type) {
    const c = colorOf(job, type);
    return TYPES[type].solid ? `background:${c};color:${textOn(c)}` : `background:${tint(c)};color:${deep(c)}`;
  }
  const colorOf = (job, type) => (job.colors && job.colors[type]) || TYPES[type].color;
  const getJob = id => S.jobs.find(j => j.id === id);
  // the day's main phase (a deadline can sit on top of one) and any deadline on that day
  const phaseAt = (job, s) => { const ps = job.phases.filter(p => p.start <= s && s <= p.end); return ps.find(p => !TYPES[p.type].milestone) || ps[0]; };
  const deadlineAt = (job, s) => job.phases.find(p => TYPES[p.type].milestone && p.start <= s && s <= p.end);
  // deadlines may sit on other phases; phases of the same kind may not overlap
  const clashes = (a, b) => !!TYPES[a].milestone === !!TYPES[b].milestone;
  const sortPhases = job => job.phases.sort((a, b) => a.start.localeCompare(b.start));
  function jobSpan(job) {
    if (!job.phases.length) return null;
    return [job.phases.reduce((m, p) => p.start < m ? p.start : m, job.phases[0].start),
            job.phases.reduce((m, p) => p.end > m ? p.end : m, job.phases[0].end)];
  }
  function phaseLabel(p) { return p.label ? `${TYPES[p.type].short}: ${p.label}` : TYPES[p.type].name; }
  const openTodoCount = (job, s) => ((job.days && job.days[s] && job.days[s].todo) || []).filter(i => !i.done).length;
  // Tags: named bits of work inside a phase (Script, Props, Friendsgiving…), each with its own days
  const tagSpan = (p, t) => t.whole ? [p.start, p.end] : [t.start < p.start ? p.start : t.start, t.end > p.end ? p.end : t.end];
  function tagsOn(job, s, p) {
    p = p === undefined ? phaseAt(job, s) : p;
    if (!p || !p.tags) return [];
    return p.tags.filter(t => { const [a, b] = tagSpan(p, t); return a <= s && s <= b; })
      .sort((x, y) => tagSpan(p, x)[0].localeCompare(tagSpan(p, y)[0]) || x.name.localeCompare(y.name));
  }
  // what a calendar square says: a deadline's label, then the day's tags
  function labelsOf(job, s, p) {
    p = p === undefined ? phaseAt(job, s) : p;
    const out = [];
    const dl = deadlineAt(job, s);
    if (dl && (dl.label || (p && p !== dl))) out.push(dl.label || 'Deadline');
    tagsOn(job, s, p).forEach(t => out.push(t.name));
    return out;
  }
  const tagName = (p, id) => { const t = p && p.tags && p.tags.find(x => x.id === id); return t ? t.name : ''; };
  // turn old single labels into tags (runs once at boot)
  function migrateTags() {
    let changed = false;
    S.jobs.forEach(j => {
      (j.phases || []).forEach(p => {
        p.tags ||= [];
        if (!TYPES[p.type].milestone && p.label) { p.tags.push({ id: uid(), name: p.label, start: p.start, end: p.end, whole: true }); p.label = ''; changed = true; }
      });
      Object.keys(j.days || {}).sort().forEach(d => {
        const box = j.days[d];
        if (!box || !box.title) return;
        const p = phaseAt(j, d);
        if (p && !TYPES[p.type].milestone) {
          const t = p.tags.find(x => !x.whole && x.name === box.title && addDays(x.end, 1) === d);
          if (t) t.end = d; else p.tags.push({ id: uid(), name: box.title, start: d, end: d });
        }
        delete box.title; changed = true;
      });
    });
    if (changed) save();
  }
  function hasMisc(job, s) {
    const d = job.days && job.days[s];
    return !!(d && ((d.todo && d.todo.length) || (d.miscNotes && d.miscNotes.length)));
  }
  function scheduledDates(job) {
    const out = new Set();
    job.phases.forEach(p => { for (let d = p.start; d <= p.end; d = addDays(d, 1)) out.add(d); });
    Object.keys(job.days || {}).forEach(d => { if (hasMisc(job, d)) out.add(d); });
    return [...out].sort();
  }
  function listRef(job, path) {
    const [scope, key, field] = path.split('|');
    const root = scope === 'ws' ? (job.ws ||= {}) : (job.days ||= {});
    const box = (root[key] ||= {});
    return (box[field] ||= []);
  }
  function domainOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } }
  function normUrl(u) { u = u.trim(); if (!u) return ''; return /^[a-z][a-z0-9+.-]*:/i.test(u) ? u : 'https://' + u; }
  function assetIcon(u) {
    const d = domainOf(u);
    if (/youtu|vimeo|frame\.io|wipster/.test(d)) return ICON.play;
    if (/docs\.google|notion|dropboxpaper|onedrive.*doc/.test(d)) return ICON.doc;
    if (/drive\.google|dropbox|wetransfer|box\.com|icloud/.test(d)) return ICON.folder;
    if (/pinterest|instagram|unsplash|behance|milanote/.test(d)) return ICON.image;
    return ICON.link;
  }

  /* ---------- Sheets (bottom drawers) ---------- */
  const sheetRoot = $('#sheet-root');
  function sheet(html, mount, side) {
    sheetRoot.innerHTML = `<div class="backdrop"></div><div class="sheet${side ? ' side' : ''}" role="dialog">${side ? '' : '<div class="grab"></div>'}${html}</div>`;
    sheetRoot.classList.add('open');
    sheetRoot.querySelector('.backdrop').onclick = closeSheet;
    const el = sheetRoot.querySelector('.sheet');
    if (mount) mount(el);
    return el;
  }
  function closeSheet() { sheetRoot.classList.remove('open'); sheetRoot.innerHTML = ''; }
  function confirmSheet(title, msg, okLabel, onOk) {
    sheet(`<h2 class="sh-title">${esc(title)}</h2><p class="sh-sub">${esc(msg)}</p>
      <button class="btn danger block" id="ok">${ICON.trash}${esc(okLabel)}</button>
      <button class="btn ghost block" id="no">Cancel</button>`, el => {
      el.querySelector('#ok').onclick = () => { closeSheet(); onOk(); };
      el.querySelector('#no').onclick = closeSheet;
    });
  }

  /* ---------- Routing ---------- */
  const app = $('#app');
  let ACT = {};
  const CUR = { job: null, date: null, phase: null };
  const viewMonth = {};
  const dayTab = {};
  const selTag = {};

  function go(path) { location.hash = path; }
  function route() {
    closeSheet();
    const parts = (location.hash.slice(1) || '/').split('/').filter(Boolean);
    CUR.job = CUR.date = CUR.phase = CUR.tag = null; CUR.noTag = false;
    if (parts[0] === 'job') {
      const job = getJob(parts[1]);
      if (!job) { go('/'); return; }
      CUR.job = job;
      if (parts[2] === 'day' && parts[3]) { CUR.date = parts[3]; renderDay(job, parts[3]); }
      else if (parts[2] === 'board') renderBoard(job);
      else if (parts[2] === 'assets') renderJobAssets(job);
      else renderJob(job);
    } else renderHome();
  }
  function rerender(focusPath) {
    const y = window.scrollY;
    route();
    window.scrollTo(0, y);
    if (focusPath) {
      const inp = app.querySelector(`form.add-row[data-path="${CSS.escape(focusPath)}"] input`);
      if (inp) inp.focus({ preventScroll: true });
    }
  }
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });

  app.addEventListener('click', e => {
    const t = e.target.closest('[data-act]');
    if (!t || !app.contains(t)) return;
    const fn = ACT[t.dataset.act] || COMMON[t.dataset.act];
    if (fn) fn(t, e);
  });
  // actions shared by every screen that shows lists or asset cards
  const COMMON = {
    'item-del': (t, e) => {
      e.preventDefault(); e.stopPropagation();
      const arr = listRef(CUR.job, t.dataset.path), i = arr.findIndex(x => x.id === t.dataset.id);
      if (i < 0) return;
      const [gone] = arr.splice(i, 1);
      save(); rerender();
      toast('Deleted', () => { arr.splice(Math.min(i, arr.length), 0, gone); save(); rerender(); });
    },
    'item-tag': (t, e) => { e.preventDefault(); e.stopPropagation(); itemTagSheet(t.dataset.path, t.dataset.id); },
  };
  app.addEventListener('submit', e => {
    const f = e.target.closest('form.add-row');
    if (!f) return;
    e.preventDefault();
    const inp = f.querySelector('input');
    const v = inp.value.trim();
    if (!v || !CUR.job) return;
    const it = { id: uid(), text: v, done: false };
    if (CUR.tag && !f.dataset.path.startsWith('ws|job|')) it.tag = CUR.tag;
    listRef(CUR.job, f.dataset.path).push(it);
    save();
    rerender(f.dataset.path);
  });

  /* ---------- Long press ---------- */
  let lpTimer = null, lpStart = null, lpFired = false;
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest('[data-long]');
    lpFired = false;
    if (!t) return;
    lpStart = [e.clientX, e.clientY];
    clearTimeout(lpTimer);
    lpTimer = setTimeout(() => {
      lpFired = true;
      if (navigator.vibrate) navigator.vibrate(12);
      onLong(t);
    }, 480);
  });
  ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => clearTimeout(lpTimer)));
  document.addEventListener('pointermove', e => {
    if (lpStart && Math.hypot(e.clientX - lpStart[0], e.clientY - lpStart[1]) > 10) clearTimeout(lpTimer);
  });
  document.addEventListener('click', e => {
    if (lpFired) { e.stopPropagation(); e.preventDefault(); lpFired = false; }
  }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest('[data-long]')) e.preventDefault(); });
  function onLong(t) {
    const k = t.dataset.long;
    if (k === 'item') editItem(t.dataset.path, t.dataset.id);
    else if (k === 'asset') assetSheet(t.dataset.path, t.dataset.id);
    else if (k === 'job') jobMenu(getJob(t.dataset.id));
    else if (k === 'tag' && CUR.phase) tagSheet(CUR.job, CUR.phase, CUR.date, CUR.phase.tags.find(x => x.id === t.dataset.id));
  }

  /* =========================================================
     HOME
     ========================================================= */
  function jobStatus(job) {
    const t = today();
    const now = phaseAt(job, t);
    if (now) return `<b>Now:</b> ${esc(phaseLabel(now))}`;
    const next = sortPhases(job).find(p => p.start > t);
    if (next) return `<b>Next:</b> ${esc(TYPES[next.type].short)} · ${fmtDay(next.start)}`;
    if (job.phases.length) return 'Wrapped';
    return 'No dates yet';
  }
  function phaseBar(job) {
    const span = jobSpan(job);
    if (!span) return `<div class="bar"><span class="gap" style="flex:1"></span></div>`;
    const segs = [];
    let cursor = span[0];
    sortPhases(job).forEach(p => {
      const gap = diffDays(cursor, p.start);
      if (gap > 0) segs.push(`<span class="gap" style="flex:${gap}"></span>`);
      segs.push(`<span style="flex:${diffDays(p.start, p.end) + 1};background:${colorOf(job, p.type)}"></span>`);
      cursor = addDays(p.end, 1);
    });
    return `<div class="bar">${segs.join('')}</div>`;
  }
  function renderHome() {
    const jobs = [...S.jobs].sort((a, b) => {
      const sa = jobSpan(a), sb = jobSpan(b);
      return (sa ? sa[0] : '9999').localeCompare(sb ? sb[0] : '9999');
    });
    const cards = jobs.map(j => {
      const span = jobSpan(j);
      return `<a class="job-card" href="#/job/${j.id}" data-long="job" data-id="${j.id}">
        <div class="jc-top"><div class="grow">
          <div class="jc-name">${esc(j.name)}</div>
          ${j.client ? `<div class="jc-client">${esc(j.client)}</div>` : ''}
        </div><span class="kind">${j.kind === 'photo' ? ICON.camera + 'Photo' : ICON.video + 'Video'}</span>
        <button class="icon-btn card-more" data-act="card-menu" data-id="${j.id}" aria-label="Job options">${ICON.more}</button></div>
        ${phaseBar(j)}
        <div class="jc-meta"><span>${jobStatus(j)}</span><span>${span ? fmtRange(span[0], span[1]) : ''}</span></div>
      </a>`;
    }).join('');
    app.innerHTML = `
      <header class="top"><div class="brand grow"><span class="logo">${ICON.logo}</span><h1>Susun<span>Set</span></h1></div>
        <button class="icon-btn" data-act="menu" aria-label="Menu">${ICON.more}</button></header>
      <main>${cards || `<div class="empty">${ICON.calendar}<strong>No jobs yet</strong>Tap + to start planning your first shoot, or import a job.</div>`}</main>
      <div class="fab-wrap" id="fabw">
        <div class="fab-scrim" data-act="fab"></div>
        <div class="fab-pills">
          <button class="pill-btn" data-act="import">${ICON.download}Import job</button>
          <button class="pill-btn" data-act="new-job">${ICON.plus}New job</button>
        </div>
        <button class="fab round" data-act="fab" aria-label="Add">${ICON.plus}</button>
      </div>`;
    const fabw = $('#fabw');
    ACT = {
      fab: () => fabw.classList.toggle('open'),
      'new-job': () => { fabw.classList.remove('open'); jobEditor(null); },
      'card-menu': (el, e) => { e.preventDefault(); e.stopPropagation(); jobMenu(getJob(el.dataset.id)); },
      import: () => { fabw.classList.remove('open'); $('#import-file').click(); },
      'menu': homeMenu,
    };
  }

  function homeMenu() {
    sheet(`<h2 class="sh-title">SusunSet</h2><p class="sh-sub">Jobs are saved on this device only. Export to move them to another device, or to keep a backup.</p>
      <button class="menu-item" id="exp">${ICON.exportUp}Export all jobs</button>
      <p class="muted small" style="margin:12px 2px 0">To bring a job or backup in, tap + on the home screen, then Import job.</p>`, el => {
      el.querySelector('#exp').onclick = () => exportSheet('All jobs', `susunset-backup-${today()}.json`,
        { susunset: 'backup', version: 1, exported: today(), jobs: S.jobs });
    });
  }
  const slug = t => (t || 'job').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'job';
  function exportJob(job) {
    exportSheet(job.name, `susunset-${slug(job.name)}-${today()}.json`, { susunset: 'job', version: 1, exported: today(), job });
  }
  function exportSheet(what, filename, data) {
    const text = JSON.stringify(data);
    const file = new File([text], filename, { type: 'application/json' });
    const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    const kb = Math.max(1, Math.round(text.length / 1024));
    sheet(`<h2 class="sh-title">Export</h2><p class="sh-sub">${esc(what)} · ${kb} KB. Open the file on the other device with Import.</p>
      ${canShare ? `<button class="btn primary block" id="share">${ICON.open}Share or AirDrop</button>` : ''}
      <button class="btn ${canShare ? '' : 'primary'} block" id="dl">${ICON.download}Save file</button>`, el => {
      if (canShare) el.querySelector('#share').onclick = () => navigator.share({ files: [file], title: filename })
        .then(closeSheet).catch(e => { if (e && e.name !== 'AbortError') toast("Couldn't share. Try Save file."); });
      el.querySelector('#dl').onclick = () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file); a.download = filename;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        closeSheet();
      };
    });
  }
  function cleanJob(j) {
    j.phases = Array.isArray(j.phases) ? j.phases : [];
    j.ws = j.ws || {}; j.days = j.days || {}; j.board = j.board || [];
    j.colors = j.colors || {};
    return j;
  }
  function importJobs(jobs, done) {
    const here = jobs.filter(j => S.jobs.some(x => x.id === j.id));
    const apply = mode => {
      jobs.forEach(j => {
        cleanJob(j);
        const i = S.jobs.findIndex(x => x.id === j.id);
        if (i < 0) S.jobs.push(j);
        else if (mode === 'replace') S.jobs[i] = j;
        else S.jobs.push({ ...j, id: uid(), name: `${j.name} (copy)` });
      });
      save(); closeSheet(); go('/'); route();
      toast(`Imported ${jobs.length} job${jobs.length > 1 ? 's' : ''}.`);
    };
    if (!here.length) { apply('replace'); return; }
    const names = here.length === 1 ? `"${here[0].name}" is` : `${here.length} of these jobs are`;
    sheet(`<h2 class="sh-title">Already on this device</h2>
      <p class="sh-sub">${esc(names)} already here. Update them with the imported version, or keep both?</p>
      <button class="btn primary block" id="rep">Update with imported version</button>
      <button class="btn block" id="copy">Keep both</button>
      <button class="btn ghost block" id="no">Cancel</button>`, el => {
      el.querySelector('#rep').onclick = () => apply('replace');
      el.querySelector('#copy').onclick = () => apply('copy');
      el.querySelector('#no').onclick = closeSheet;
    });
  }
  $('#import-file').addEventListener('change', e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    file.text().then(txt => {
      let data;
      try { data = JSON.parse(txt); } catch (err) { data = null; }
      const jobs = data && data.susunset === 'job' && data.job ? [data.job]
        : data && Array.isArray(data.jobs) ? data.jobs : null;
      if (!jobs || !jobs.every(j => j && j.id && j.name)) {
        sheet(`<h2 class="sh-title">Couldn't import</h2><p class="sh-sub">That file isn't a SusunSet export.</p><button class="btn block" id="ok">OK</button>`, el => el.querySelector('#ok').onclick = closeSheet);
        return;
      }
      importJobs(jobs);
    });
  });

  /* ---------- Job assets (whole job: contracts, briefs…) ---------- */
  function renderJobAssets(job) {
    app.innerHTML = `
      <header class="top">
        <button class="icon-btn" data-act="back" aria-label="Back to calendar">${ICON.back}</button>
        <div class="grow"><h2>Job assets</h2><div class="sub">${esc(job.name)}</div></div>
      </header>
      <p class="hint" style="margin-top:14px">For things that apply to the whole job: contracts, campaign briefs, quotes, brand guidelines.</p>
      ${assetsBlock('ws|job|assets')}
      <p class="lp-hint">Tap a card to open · long-press to edit</p>`;
    ACT = {
      back: () => go(`/job/${job.id}`),
      'asset-add': el => assetSheet(el.dataset.path, null),
    };
  }

  /* ---------- Job side menu ---------- */
  function jobMenu(job) {
    const n = (job.board || []).length;
    sheet(`<div class="side-h"><div class="grow"><b>${esc(job.name)}</b>${job.client ? `<small>${esc(job.client)}</small>` : ''}</div>
        <button class="icon-btn" id="x" aria-label="Close">${ICON.close}</button></div>
      <button class="menu-item" id="sb">${ICON.board}<span class="grow">Storyboard</span>${n ? `<span class="count">${n}</span>` : ''}</button>
      <button class="menu-item" id="as">${ICON.folder2}<span class="grow">Job assets</span>${(job.ws && job.ws.job && job.ws.job.assets || []).length ? `<span class="count">${job.ws.job.assets.length}</span>` : ''}</button>
      <button class="menu-item" id="ed">${ICON.edit}<span class="grow">Edit job</span></button>
      <button class="menu-item" id="ex">${ICON.exportUp}<span class="grow">Export job</span></button>
      <button class="menu-item danger side-del" id="dj">${ICON.trash}<span class="grow">Delete job</span></button>`, el => {
      el.querySelector('#dj').onclick = () => confirmSheet('Delete this job?', `"${job.name}" and everything in it (phases, notes, assets, storyboard) will be gone for good. Export it first if you might want it back.`, 'Delete job', () => {
        S.jobs = S.jobs.filter(j => j !== job); save(); go('/'); route(); toast('Job deleted');
      });
      el.querySelector('#x').onclick = closeSheet;
      el.querySelector('#sb').onclick = () => { closeSheet(); go(`/job/${job.id}/board`); };
      el.querySelector('#ed').onclick = () => jobEditor(job);
      el.querySelector('#as').onclick = () => { closeSheet(); go(`/job/${job.id}/assets`); };
      el.querySelector('#ex').onclick = () => exportJob(job);
    }, true);
  }

  /* ---------- Job editor ---------- */
  function jobEditor(job) {
    const isNew = !job;
    const draft = job ? { ...job, colors: { ...DEFAULT_COLORS, ...job.colors } } : { name: '', client: '', kind: 'video', colors: { ...DEFAULT_COLORS } };
    const colorRows = () => TYPE_ORDER.map(t => `<label class="crow"><span class="dot" style="background:${draft.colors[t]}"></span><span class="n">${TYPES[t].name}</span><input type="color" data-t="${t}" value="${draft.colors[t]}"></label>`).join('');
    sheet(`<h2 class="sh-title">${isNew ? 'New job' : 'Edit job'}</h2>
      <label class="f">Job name</label><input id="nm" placeholder="e.g. Thermomix CNY film" value="${esc(draft.name)}">
      <label class="f">Client</label><input id="cl" placeholder="Optional" value="${esc(draft.client)}">
      <label class="f">Type</label>
      <div class="seg" id="kind"><button data-k="video" class="${draft.kind !== 'photo' ? 'on' : ''}">${ICON.video}Video</button><button data-k="photo" class="${draft.kind === 'photo' ? 'on' : ''}">${ICON.camera}Photo</button></div>
      <div class="f-row"><label class="f">Colours</label><button type="button" class="link-btn" id="reset">${ICON.reset}Reset</button></div>
      <div id="cols">${colorRows()}</div>
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${isNew ? 'Create job' : 'Save'}</button>
      ${isNew ? '' : `<button class="btn block" id="exj">${ICON.exportUp}Export this job</button>
        <button class="btn danger block" id="del">${ICON.trash}Delete job</button>`}`, el => {
      if (!isNew) el.querySelector('#exj').onclick = () => exportJob(job);
      el.querySelectorAll('#kind button').forEach(b => b.onclick = () => {
        draft.kind = b.dataset.k;
        el.querySelectorAll('#kind button').forEach(x => x.classList.toggle('on', x === b));
      });
      const bindCols = () => el.querySelectorAll('#cols input').forEach(inp => inp.oninput = () => {
        draft.colors[inp.dataset.t] = inp.value;
        inp.parentElement.querySelector('.dot').style.background = inp.value;
      });
      bindCols();
      el.querySelector('#reset').onclick = () => { draft.colors = { ...DEFAULT_COLORS }; el.querySelector('#cols').innerHTML = colorRows(); bindCols(); };
      el.querySelector('#sv').onclick = () => {
        const name = el.querySelector('#nm').value.trim();
        if (!name) { el.querySelector('#err').textContent = 'Give the job a name.'; return; }
        const client = el.querySelector('#cl').value.trim();
        if (isNew) {
          const j = { id: uid(), name, client, kind: draft.kind, colors: draft.colors, phases: [], ws: {}, days: {}, created: Date.now() };
          S.jobs.push(j); save(); closeSheet(); go(`/job/${j.id}`);
        } else {
          Object.assign(job, { name, client, kind: draft.kind, colors: draft.colors });
          save(); closeSheet(); rerender();
        }
      };
      if (!isNew) el.querySelector('#del').onclick = () =>
        confirmSheet('Delete this job?', `"${job.name}" and everything inside it will be gone for good.`, 'Delete job', () => {
          S.jobs = S.jobs.filter(j => j !== job); save(); go('/'); route();
        });
    });
  }

  /* =========================================================
     JOB — month calendar
     ========================================================= */
  function defaultMonth(job) {
    const t = today(), span = jobSpan(job);
    if (span && (t < span[0] || t > span[1])) return span[0].slice(0, 7);
    return t.slice(0, 7);
  }
  function shiftMonth(ym, n) {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + n, 1);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  }
  function renderJob(job) {
    const ym = viewMonth[job.id] || (viewMonth[job.id] = defaultMonth(job));
    const [y, m] = ym.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const dim = new Date(y, m, 0).getDate();
    const t = today();
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push('<div class="cell blank"></div>');
    for (let d = 1; d <= dim; d++) {
      const s = `${ym}-${pad(d)}`;
      const p = phaseAt(job, s);
      let style = '', cls = 'cell', ab = '';
      const misc = hasMisc(job, s);
      const box = (job.days && job.days[s]) || {};
      if (p) {
        style = swatchStyle(job, p.type);
        cls += ' ph';
      }
      const lbls = labelsOf(job, s, p || null);
      if (lbls.length) cls += ' titled';
      const todo = openTodoCount(job, s) > 0;
      const dot = todo ? `<span class="dots">${ICON.bang}</span>` : '';
      const barItems = p && p.type === 'shoot' ? box.shotlist : p && (p.type === 'pre' || p.type === 'post') ? box.todo : null;
      let bar = '';
      if (barItems && barItems.length) {
        const done = barItems.filter(i => i.done).length, full = done === barItems.length;
        bar = `<span class="sbar ${full ? 'full' : ''}" title="${p.type === 'shoot' ? 'Shots' : 'To-dos'} ${done}/${barItems.length} done"><i style="width:${done / barItems.length * 100}%;background:${full ? '#D4A72C' : colorOf(job, p.type)}"></i></span>`;
      }
      if (bar) cls += ' has-bar';
      const dlOn = p && !TYPES[p.type].milestone && deadlineAt(job, s);
      if (dlOn) { cls += ' dl'; style += `;box-shadow:inset 0 0 0 2.5px ${colorOf(job, 'deadline')}`; }
      if (s === t) cls += ' today';
      cells.push(`<button class="${cls}" style="${style}" data-act="cell" data-d="${s}">${d}${dot}${bar}${lbls.length ? `<span class="ab2"><span>${esc(lbls[0])}</span>${lbls[1] ? `<span>${esc(lbls[1])}${lbls.length > 2 ? ` +${lbls.length - 2}` : ''}</span>` : ''}</span>` : ''}</button>`);
    }
    while (cells.length % 7) cells.push('<div class="cell blank"></div>');

    const legend = TYPE_ORDER.map(tp => `<span><i class="dot" style="background:${colorOf(job, tp)}"></i>${TYPES[tp].short}</span>`).join('');
    const phases = sortPhases(job).map(p => {
      const n = diffDays(p.start, p.end) + 1;
      return `<button class="phase-row" data-act="phase" data-id="${p.id}">
        <span class="swatch" style="background:${colorOf(job, p.type)}"></span>
        <span class="grow"><div class="pt">${esc(phaseLabel(p))}</div><div class="pd">${fmtRange(p.start, p.end)}${n > 1 ? ` · ${n} days` : ''}</div>
</span>
        ${ICON.right}</button>`;
    }).join('');

    app.innerHTML = `
      <header class="top">
        <button class="icon-btn" data-act="home" aria-label="Back">${ICON.back}</button>
        <div class="grow"><h2>${esc(job.name)}</h2>${job.client ? `<div class="sub">${esc(job.client)}</div>` : ''}</div>
        <button class="icon-btn hsc" data-act="board" aria-label="Storyboard">${ICON.board}${(job.board || []).length ? `<span class="hbadge">${job.board.length}</span>` : ''}</button>
        <button class="icon-btn hsc" data-act="jassets" aria-label="Job assets">${ICON.folder2}${(job.ws && job.ws.job && job.ws.job.assets || []).length ? `<span class="hbadge">${job.ws.job.assets.length}</span>` : ''}</button>
        <button class="icon-btn" data-act="job-menu" aria-label="Job options">${ICON.more}</button>
      </header>
      <div class="month-nav">
        <button class="icon-btn" data-act="prev" aria-label="Previous month">${ICON.left}</button>
        <h3>${MONTHS[m - 1]} ${y}</h3>
        <button class="icon-btn" data-act="next" aria-label="Next month">${ICON.right}</button>
      </div>
      <div class="dow">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}</div>
      <div class="grid" id="grid">${cells.join('')}</div>
      <div class="legend">${legend}</div>
      <div class="section-h"><h4>Timeline</h4></div>
      ${phases || '<p class="muted small" style="margin:0 16px 10px">No phases yet. Add pre-prod, shoot days, post and deadlines.</p>'}
      <button class="btn add-phase" data-act="add-phase">${ICON.plus}Add phase</button>`;

    ACT = {
      home: () => go('/'),
      prev: () => { viewMonth[job.id] = shiftMonth(ym, -1); rerender(); },
      next: () => { viewMonth[job.id] = shiftMonth(ym, 1); rerender(); },
      cell: el => preview(job, el.dataset.d),
      phase: el => phaseEditor(job, job.phases.find(p => p.id === el.dataset.id)),
      'add-phase': () => phaseEditor(job, null, null),
      'job-menu': () => jobMenu(job),
      board: () => go(`/job/${job.id}/board`),
      jassets: () => go(`/job/${job.id}/assets`),
    };
    normalizeBoard(job);

    // swipe left / right to change month
    const grid = $('#grid');
    let sx = null, sy = null;
    grid.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    grid.addEventListener('touchend', e => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) ACT[dx < 0 ? 'next' : 'prev']();
    }, { passive: true });
  }

  /* ---------- Mini calendar (shared) ---------- */
  function mountMini(box, o) {
    let ym = o.ym || today().slice(0, 7);
    const api = {
      go: d => { ym = d.slice(0, 7); api.render(); },
      render() {
        const [y, m] = ym.split('-').map(Number);
        const off = (new Date(y, m - 1, 1).getDay() + 6) % 7, dim = new Date(y, m, 0).getDate();
        const c = o.color();
        const [a, b] = o.range();
        let cells = '';
        for (let i = 0; i < off; i++) cells += '<span></span>';
        for (let d = 1; d <= dim; d++) {
          const s = `${ym}-${pad(d)}`;
          const q = phaseAt(o.job, s);
          let cls = 'md', style = '';
          if (a && s >= a && s <= (b || a)) {
            const end = s === a || s === b;
            cls += end ? ' end' : ' in';
            if (s === a) cls += ' st';
            if (s === (b || a)) cls += ' en';
            if (a !== (b || a)) cls += ' rng';
            const wd = (off + d - 1) % 7;
            if (wd === 0) cls += ' wl';
            if (wd === 6) cls += ' wr';
            style = end ? `background:${c};color:${textOn(c)}` : `background:${tint(c)};color:${deep(c)}`;
          } else if (q && q !== o.exclude) { cls += ' occ'; style = `background:${tint(colorOf(o.job, q.type))}`; }
          if (s === today()) cls += ' tdy';
          cells += `<button type="button" class="${cls}" style="${style}" data-d="${s}">${d}</button>`;
        }
        box.innerHTML = `<div class="mini-h"><button type="button" class="icon-btn" data-m="-1" aria-label="Previous month">${ICON.left}</button><b>${MONTHS[m - 1]} ${y}</b><button type="button" class="icon-btn" data-m="1" aria-label="Next month">${ICON.right}</button></div>
          <div class="mini-g mini-dow"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
          <div class="mini-g">${cells}</div>
          ${o.hint ? `<p class="mini-hint">${esc(o.hint())}</p>` : ''}`;
        box.querySelectorAll('[data-m]').forEach(bt => bt.onclick = () => { ym = shiftMonth(ym, +bt.dataset.m); api.render(); });
        box.querySelectorAll('.md').forEach(bt => bt.onclick = () => { if (o.pick(bt.dataset.d) !== false) api.render(); });
      },
    };
    api.render();
    return api;
  }

  /* ---------- Phase editor ---------- */
  function phaseEditor(job, ph, startDate) {
    const isNew = !ph;
    let type = ph ? ph.type : 'pre';
    const placeholders = { pre: 'Optional, e.g. Recce + casting', shoot: 'Optional, e.g. Main unit', post: 'Optional, e.g. Edit + grade', deadline: 'e.g. Draft v1, Final edit' };
    const chips = () => PHASE_ORDER.map(t => `<button class="chip ${t === type ? 'on' : ''}" data-t="${t}"><i class="dot" style="background:${colorOf(job, t)}"></i>${TYPES[t].short}</button>`).join('');
    sheet(`<h2 class="sh-title">${isNew ? 'Add phase' : 'Edit phase'}</h2>
      <label class="f">Type</label><div class="chips" id="chips">${chips()}</div>
      <label class="f" id="dl">Dates</label>
      <div class="rsum" id="rsum">
        <button type="button" class="rb" id="rbS"><small id="sl">Start</small><b id="sv1"></b></button>
        <span class="rarr" id="rarr">${ICON.right}</span>
        <button type="button" class="rb" id="rbE"><small>End</small><b id="sv2"></b></button>
      </div>
      <div class="mini" id="mini"></div>
      <details class="manual"><summary>Type dates instead</summary>
        <div class="two" id="dates">
          <div><label class="f">Start</label><input type="date" id="st" value="${ph ? ph.start : (startDate || '')}"></div>
          <div id="endWrap"><label class="f">End</label><input type="date" id="en" value="${ph ? ph.end : (startDate || '')}"></div>
        </div>
      </details>
      <div id="lbWrap"><label class="f">Label</label><input id="lb" value="${esc(ph ? ph.label || '' : '')}"></div>
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${isNew ? 'Add to calendar' : 'Save'}</button>
      ${isNew ? '' : `<button class="btn danger block" id="del">${ICON.trash}Delete phase</button>`}`, el => {
      const sync = () => {
        const ms = !!TYPES[type].milestone;
        el.querySelector('#endWrap').style.display = ms ? 'none' : '';
        el.querySelector('#rbE').style.display = el.querySelector('#rarr').style.display = ms ? 'none' : '';
        el.querySelector('#sl').textContent = ms ? 'Date' : 'Start';
        el.querySelector('#lb').placeholder = placeholders[type];
        el.querySelector('#lbWrap').style.display = ms ? '' : 'none';
      };
      const st = el.querySelector('#st'), en = el.querySelector('#en');
      let picking = ph ? 'start' : (startDate ? 'end' : 'start');
      const clashFor = (s, e) => job.phases.find(p => p !== ph && clashes(p.type, type) && !(e < p.start || s > p.end));
      const updSum = () => {
        const ms = !!TYPES[type].milestone, s = st.value, e = ms ? s : (en.value || s);
        el.querySelector('#sv1').textContent = s ? fmtDay(s) : 'Pick a day';
        el.querySelector('#sv2').textContent = s ? (e !== s ? fmtDay(e) : 'Same day') : '—';
        el.querySelector('#rbS').classList.toggle('on', ms || picking === 'start');
        el.querySelector('#rbE').classList.toggle('on', !ms && picking === 'end');
        const n = s ? diffDays(s, e) + 1 : 0;
        el.querySelector('#dl').textContent = n > 1 ? `Dates · ${n} days` : 'Dates';
        const c = s && clashFor(s, e);
        el.querySelector('#err').textContent = c ? `Clashes with ${phaseLabel(c)} (${fmtRange(c.start, c.end)}).` : '';
      };
      const mc = mountMini(el.querySelector('#mini'), {
        job, exclude: ph, ym: (st.value || startDate || today()).slice(0, 7),
        color: () => colorOf(job, type),
        range: () => [st.value, TYPES[type].milestone ? st.value : (en.value || st.value)],
        hint: () => TYPES[type].milestone ? 'Tap a day.' : picking === 'end' ? 'Tap the last day, or save for a single day.' : 'Tap the first day.',
        pick: d => {
          if (TYPES[type].milestone) { st.value = en.value = d; }
          else if (picking === 'start' || !st.value || d < st.value) { st.value = en.value = d; picking = 'end'; }
          else { en.value = d; picking = 'start'; }
          updSum();
        },
      });
      const renderMini = () => { mc.render(); updSum(); };
      el.querySelector('#rbS').onclick = () => { picking = 'start'; if (st.value) mc.go(st.value); renderMini(); };
      el.querySelector('#rbE').onclick = () => { if (!st.value) return; picking = 'end'; mc.go(en.value || st.value); renderMini(); };
      const bindChips = () => el.querySelectorAll('#chips .chip').forEach(c => c.onclick = () => {
        type = c.dataset.t; el.querySelector('#chips').innerHTML = chips(); bindChips(); sync(); renderMini();
      });
      bindChips(); sync(); renderMini();
      st.onchange = () => { if (!en.value || en.value < st.value) en.value = st.value; if (st.value) mc.go(st.value); picking = 'end'; renderMini(); };
      en.onchange = () => { if (en.value) mc.go(en.value); picking = 'start'; renderMini(); };
      el.querySelector('#sv').onclick = () => {
        const err = el.querySelector('#err');
        const s = st.value;
        const e = TYPES[type].milestone ? s : (en.value || s);
        if (!s) { err.textContent = 'Pick a date.'; return; }
        if (e < s) { err.textContent = 'End date is before the start date.'; return; }
        const clash = job.phases.find(p => p !== ph && clashes(p.type, type) && !(e < p.start || s > p.end));
        if (clash) { err.textContent = `Clashes with ${phaseLabel(clash)} (${fmtRange(clash.start, clash.end)}). Days hold one phase (deadlines can sit on top).`; return; }
        const label = TYPES[type].milestone ? el.querySelector('#lb').value.trim() : '';
        if (isNew) job.phases.push({ id: uid(), type, start: s, end: e, label, tags: [] });
        else Object.assign(ph, { type, start: s, end: e, label });
        sortPhases(job); save();
        viewMonth[job.id] = s.slice(0, 7);
        closeSheet(); rerender();
      };
      if (!isNew) el.querySelector('#del').onclick = () =>
        confirmSheet('Delete this phase?', `${phaseLabel(ph)} (${fmtRange(ph.start, ph.end)}) and its notes will be removed.`, 'Delete phase', () => {
          job.phases = job.phases.filter(p => p !== ph);
          if (job.ws) delete job.ws[ph.id];
          if (ph.type === 'shoot' && job.days) for (let d = ph.start; d <= ph.end; d = addDays(d, 1)) {
            const box = job.days[d];
            if (box) ['checklist', 'shotlist', 'schedule', 'notes'].forEach(f => delete box[f]);
          }
          save(); rerender();
        });
    });
  }

  /* ---------- Date preview ---------- */
  function preview(job, s) {
    const p = phaseAt(job, s);
    const todos = listRef(job, `day|${s}|todo`);
    const openTodos = todos.filter(i => !i.done);
    const goMisc = () => { dayTab[p ? p.type : 'none'] = 'notes'; closeSheet(); go(`/job/${job.id}/day/${s}`); };
    if (!p) {
      const misc = hasMisc(job, s);
      sheet(`<h2 class="sh-title">${fmtLong(s)}</h2>
        ${misc ? (openTodos.length ? `<ul class="pv-list">${openTodos.slice(0, 4).map(i => `<li>${esc(i.text)}</li>`).join('')}</ul>` : '<p class="sh-sub">All to-dos done.</p>')
               : '<p class="sh-sub">Nothing planned for this day.</p>'}
        ${misc ? `<button class="btn primary block" id="misc">Open full day</button>
          <button class="btn block" id="add">${ICON.plus}Add phase</button>`
        : `<button class="btn primary block" id="add">${ICON.plus}Add phase</button>
          <button class="btn block" id="misc">${ICON.plus}Add to-do</button>`}`, el => {
        el.querySelector('#misc').onclick = goMisc;
        el.querySelector('#add').onclick = () => phaseEditor(job, null, s);
      });
      return;
    }
    const T = TYPES[p.type], c = colorOf(job, p.type);
    const total = diffDays(p.start, p.end) + 1, n = diffDays(p.start, s) + 1;
    const pill = `<span class="pill" style="${swatchStyle(job, p.type)}">${T.short}${total > 1 ? ` · Day ${n} of ${total}` : ''}</span>`;
    const open = arr => arr.filter(i => !i.done);
    const bullets = (arr, max = 3) => {
      const o = open(arr).slice(0, max);
      return o.length ? `<ul class="pv-list">${o.map(i => `<li>${esc(i.text)}</li>`).join('')}</ul>` : '';
    };
    let body = '';
    const notesPreview = (arr, max = 3) => {
      const o = open(arr);
      return o.length ? `<div class="pv-notes"><small>Notes</small><ul class="pv-list">${o.slice(0, max).map(i => `<li>${esc(i.text)}</li>`).join('')}</ul>${o.length > max ? `<small>+${o.length - max} more</small>` : ''}</div>` : '';
    };
    const prog = (label, arr) => {
      const left = open(arr).length, done = arr.length - left, pct = arr.length ? done / arr.length * 100 : 0;
      return `<div class="prog"><div class="pg-h"><b>${label}</b><span>${done}/${arr.length} done</span></div>
        <div class="pg-bar"><i style="width:${pct}%;background:${c}"></i></div>
        <small>${!arr.length ? 'Nothing added yet' : left ? `${left} left` : 'All done'}</small></div>`;
    };
    if (p.type === 'shoot') {
      const shots = listRef(job, `day|${s}|shotlist`), checks = listRef(job, `day|${s}|checklist`), sched = listRef(job, `day|${s}|schedule`);
      const firstBlk = [...sched].sort((a, b) => (a.start || '').localeCompare(b.start || ''))[0];
      body = `<div class="progs">${prog('Shots', shots)}${prog('Checklist', checks)}</div>
        ${firstBlk ? `<p class="pv-first">${ICON.calendar}First up: <b>${firstBlk.start || ''}</b> ${esc(firstBlk.title || '')}</p>` : ''}
        ${bullets(listRef(job, `day|${s}|notes`))}`;
    } else if (T.milestone) {
      const notes = listRef(job, `ws|${p.id}|notes`);
      body = `${p.label ? `<p style="font-size:18px;font-weight:650;margin:12px 0 0">${esc(p.label)}</p>` : ''}
        <div class="progs one">${prog('To-do', todos)}</div>${notesPreview(notes, 4)}`;
    } else {
      const notes = listRef(job, `ws|${p.id}|notes`), assets = listRef(job, `ws|${p.id}|assets`);
      const fromC = listRef(job, `ws|${p.id}|fromClient`);
      body = `<div class="progs">${prog('To-do', todos)}${prog('Feedback', fromC)}</div>
        <p class="pv-first">${ICON.link}${assets.length ? `<b>${assets.length}</b> asset${assets.length > 1 ? 's' : ''} saved` : 'No assets yet'}</p>
        ${notesPreview(notes)}`;
    }
    const dlTop = !T.milestone && deadlineAt(job, s);
    const dayTags = labelsOf(job, s, p).slice(dlTop ? 1 : 0);
    sheet(`<div class="pv-head">${pill}</div>
      <h2 class="sh-title">${fmtLong(s)}</h2>
      ${dlTop ? `<button class="dl-banner" id="dlb" style="--dc:${colorOf(job, 'deadline')}">${ICON.flag}<span class="grow">Deadline${dlTop.label ? ` · ${esc(dlTop.label)}` : ''}</span>${ICON.right}</button>` : ''}
      ${dayTags.length ? `<div class="pv-tags">${dayTags.map(t => `<span class="tchip static">${esc(t)}</span>`).join('')}</div>` : ''}

      ${body}
      <button class="pv-misc" id="misc">${openTodos.length ? ICON.bang : ICON.check}
        <span>${!todos.length ? 'Add a to-do' : p.type !== 'shoot' ? 'Open to-dos' : openTodos.length ? `To-do · ${openTodos.length} of ${todos.length} open` : 'To-do · all done'}</span>${ICON.right}</button>
      <button class="btn primary block" id="open">Open full day</button>
      <button class="btn block" id="edit">${ICON.edit}Edit phase</button>`, el => {
      el.querySelector('#open').onclick = () => { closeSheet(); go(`/job/${job.id}/day/${s}`); };
      if (dlTop) el.querySelector('#dlb').onclick = () => { dayTab[p.type] = 'deadline'; closeSheet(); go(`/job/${job.id}/day/${s}`); };
      el.querySelector('#edit').onclick = () => phaseEditor(job, p);
      el.querySelector('#misc').onclick = goMisc;
    });
  }

  /* =========================================================
     DAY VIEW
     ========================================================= */
  function listBlock(path, opts = {}) {
    const job = CUR.job;
    const arr = listRef(job, path);
    const [scope, , field] = path.split('|');
    const hideKey = `${scope}|${field}`;
    const hide = !!S.ui.hide[hideKey];
    const pool = CUR.tag ? arr.filter(i => i.tag === CUR.tag) : arr;
    const doneCount = pool.filter(i => i.done).length;
    const style = opts.style || 'bullet';
    const shown = hide ? pool.filter(i => !i.done) : pool;
    const items = shown.map(i => {
      const num = arr.indexOf(i) + 1;
      const mark = style === 'check' ? `<span class="mark check"><span>${ICON.check}</span></span>`
        : style === 'num' ? `<span class="mark num">${num}</span>` : '<span class="mark bullet"></span>';
      const fr = i.sb && (job.board || []).find(x => x.id === i.sb);
      const thumb = fr && fr.img ? `<img class="thumb" src="${fr.img}" alt="">` : '';
      return `<li class="item ${i.done ? 'done' : ''}" data-act="toggle" data-long="item" data-path="${esc(path)}" data-id="${i.id}">${mark}<span class="txt">${esc(i.text)}</span>${thumb}${itemActs(path, i)}</li>`;
    }).join('');
    const toggle = doneCount ? `<button class="hide-btn" data-act="hide" data-k="${hideKey}">${hide ? ICON.eye + `Show done (${doneCount})` : ICON.eyeOff + 'Hide done'}</button>` : '';
    return `<section class="panel">
      <div class="panel-h"><h5>${esc(opts.title || '')}</h5>${toggle}</div>
      <ul class="list">${items || `<li class="empty-list">${esc(opts.empty || 'Nothing here yet.')}</li>`}</ul>
      <form class="add-row" data-path="${esc(path)}" autocomplete="off"><input placeholder="${esc(opts.placeholder || 'Add a note')}" enterkeyhint="done"><button type="submit" aria-label="Add">${ICON.plus}</button></form>
    </section>`;
  }

  // tag button (All view, inside a phase) + delete button for a list item or asset card
  function itemActs(path, it) {
    let tagBtn = '';
    if (CUR.phase && !CUR.tag && !CUR.noTag && !path.startsWith('ws|job|')) {
      const tg = it.tag ? tagName(CUR.phase, it.tag) : '';
      tagBtn = tg ? `<button class="itag ib" data-act="item-tag" data-path="${esc(path)}" data-id="${it.id}">${ICON.tag}${esc(tg)}</button>`
        : `<button class="ibtn" data-act="item-tag" data-path="${esc(path)}" data-id="${it.id}" aria-label="Tag">${ICON.tag}</button>`;
    }
    return `<span class="iacts">${tagBtn}<button class="ibtn" data-act="item-del" data-path="${esc(path)}" data-id="${it.id}" aria-label="Delete">${ICON.close}</button></span>`;
  }
  function assetsBlock(path) {
    const all = listRef(CUR.job, path);
    const arr = CUR.tag ? all.filter(a => a.tag === CUR.tag) : all;
    const cards = arr.map(a => {
      return `<a class="asset" href="${esc(a.url)}" target="_blank" rel="noopener" data-long="asset" data-path="${esc(path)}" data-id="${a.id}">
        <span class="a-top"><span class="ai">${assetIcon(a.url)}</span>${itemActs(path, a)}</span><span class="nm">${esc(a.name)}</span><span class="dm">${esc(domainOf(a.url))}</span></a>`;
    }).join('');
    return `<div class="assets">${cards}<button class="asset add" data-act="asset-add" data-path="${esc(path)}">${ICON.plus}Add link</button></div>`;
  }

  const HOUR_PX = 56;
  function schedBlock(path, color) {
    const arr = listRef(CUR.job, path);
    const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const timed = arr.filter(b => b.start).map(b => {
      const s = toMin(b.start);
      let e = b.end ? toMin(b.end) : s + 60;
      if (e <= s) e = s + 30;
      return { b, s, e };
    }).sort((x, y) => x.s - y.s || y.e - x.e);
    const untimed = arr.filter(b => !b.start);
    const from = Math.min(6, ...timed.map(x => Math.floor(x.s / 60)));
    const to = Math.max(23, ...timed.map(x => Math.ceil(x.e / 60)));
    // side-by-side columns for overlapping blocks
    let group = [], gEnd = -1;
    const flush = () => {
      const cols = [];
      group.forEach(x => { let c = cols.findIndex(endAt => endAt <= x.s); if (c < 0) { c = cols.length; cols.push(0); } cols[c] = x.e; x.col = c; });
      group.forEach(x => { x.n = cols.length; });
      group = [];
    };
    timed.forEach(x => { if (group.length && x.s >= gEnd) flush(); if (!group.length) gEnd = x.e; group.push(x); gEnd = Math.max(gEnd, x.e); });
    if (group.length) flush();
    const meta = b => `${b.start ? `${b.start}${b.end ? ` – ${b.end}` : ''}` : ''}`;
    const blkInner = b => `<div class="bt">${esc(b.title || 'Untitled')}</div>
        ${b.start ? `<div class="bm">${meta(b)}</div>` : ''}
        ${b.note ? `<div class="bn">${esc(b.note)}</div>` : ''}
        ${b.link ? `<a href="${esc(b.link)}" target="_blank" rel="noopener">${ICON.pin}${esc(domainOf(b.link))}</a>` : ''}`;
    const blocks = timed.map(x => {
      const top = (x.s - from * 60) / 60 * HOUR_PX + 1;
      const h = Math.max((x.e - x.s) / 60 * HOUR_PX - 3, 24);
      const short = (x.e - x.s) < 50;
      return `<div class="blk tl-b ${short ? 'short' : ''}" style="--c:${color};--bg:${tint(color)};top:${top}px;height:${h}px;left:calc(${x.col} / ${x.n} * 100%);width:calc(100% / ${x.n} - 4px)" data-act="sched-edit" data-id="${x.b.id}">${blkInner(x.b)}</div>`;
    }).join('');
    let lines = '';
    for (let h = from; h <= to; h++) lines += `<div class="sl" style="top:${(h - from) * HOUR_PX}px"><span>${pad(h % 24)}:00</span></div>`;
    return `<p class="hint">Tap the timeline to add a block. Tap a block to edit it.</p>
      ${untimed.length ? `<div class="sched">${untimed.map(b => `<div class="blk" style="--c:${color};--bg:${tint(color)};margin-bottom:8px" data-act="sched-edit" data-id="${b.id}">${blkInner(b)}</div>`).join('')}</div>` : ''}
      <div class="tl" style="height:${(to - from) * HOUR_PX + 12}px">${lines}<div class="lane" data-act="sched-add" data-from="${from}">${blocks}</div></div>`;
  }

  function renderDay(job, s) {
    const p = phaseAt(job, s);
    CUR.phase = p;
    const key = p ? p.type : 'none';
    const T = TYPES[p ? p.type : 'misc'], c = colorOf(job, p ? p.type : 'misc');
    const total = p ? diffDays(p.start, p.end) + 1 : 1, n = p ? diffDays(p.start, s) + 1 : 1;
    let tabs;
    if (!p) tabs = [];
    else if (p.type === 'shoot') tabs = [['checklist', 'Checklist'], ['shotlist', 'Shotlist'], ['schedule', 'Schedule'], ['notes', 'Notes']];
    else if (T.milestone) tabs = [['notes', 'Notes']];
    else tabs = [['assets', 'Assets'], ['clients', 'Clients'], ['notes', 'Notes']];
    if (!tabs.some(t => t[0] === 'notes')) tabs.push(['notes', 'Notes']);
    const dl = p && !T.milestone ? deadlineAt(job, s) : null;
    if (dl) tabs.push(['deadline', 'Deadline']);
    let tab = dayTab[key];
    if (!tabs.some(t => t[0] === tab)) tab = tabs[0][0];

    const dates = scheduledDates(job);
    const prevD = dates.filter(d => d < s).pop(), nextD = dates.find(d => d > s);

    const dayTagList = p ? tagsOn(job, s, p) : [];
    const selKey = p ? `${job.id}|${p.id}` : '';
    CUR.tag = p && selTag[selKey] && dayTagList.some(t => t.id === selTag[selKey]) ? selTag[selKey] : null;
    let content = '';
    const todoBlock = () => listBlock(`day|${s}|todo`, { title: 'To-do', style: 'check', placeholder: 'e.g. Send deck to talents', empty: 'Things to do or deliver on this day.' });
    if (tab === 'deadline' && dl) {
      CUR.tag = null; CUR.noTag = true;
      content = listBlock(`ws|${dl.id}|notes`, { title: dl.label || 'Deadline', placeholder: 'What needs to be delivered?', empty: 'Notes for this deadline.' })
        + `<button class="btn block" data-act="edit-dl" style="width:calc(100% - 32px);margin:0 16px 14px">${ICON.edit}Edit deadline</button>`;
    } else if (tab === 'notes') {
      const notesPath = !p ? `day|${s}|miscNotes` : p.type === 'shoot' ? `day|${s}|notes` : `ws|${p.id}|notes`;
      const shared = p && p.type !== 'shoot' && !T.milestone && total > 1
        ? `<p class="hint">Notes are shared across the whole ${T.short.toLowerCase()} phase · ${fmtRange(p.start, p.end)}. To-do is just for this day.</p>` : '';
      content = shared + listBlock(notesPath, { title: p && T.milestone ? (p.label || T.name) : 'Notes', placeholder: 'Add a note' }) + todoBlock();
    } else if (p.type === 'shoot') {
      const base = `day|${s}|`;
      if (tab === 'checklist') content = listBlock(base + 'checklist', { title: 'Checklist', style: 'check', placeholder: 'Add a checklist item', empty: 'Gear, call sheet, permits, batteries…' });
      if (tab === 'shotlist') content = listBlock(base + 'shotlist', { title: 'Shotlist', style: 'num', placeholder: 'Add a shot', empty: 'No shots yet. Add them here, or send frames from the storyboard.' })
        + `<button class="sb-row" data-act="board">${ICON.board}<span class="grow"><b>Storyboard</b><small>Send frames to this shoot day</small></span>${ICON.right}</button>`;
      if (tab === 'schedule') content = schedBlock(base + 'schedule', c);
    } else {
      const base = `ws|${p.id}|`;
      const shared = !T.milestone && total > 1 ? `<p class="hint">Shared across the whole ${T.short.toLowerCase()} phase · ${fmtRange(p.start, p.end)}</p>` : '';
      if (tab === 'assets') content = shared + assetsBlock(base + 'assets');
      if (tab === 'clients') content = shared
        + listBlock(base + 'forClient', { title: 'Notes for client', placeholder: 'Add a note for the client' })
        + listBlock(base + 'fromClient', { title: 'Notes from client', placeholder: 'Add client feedback' });
    }

    app.innerHTML = `
      <header class="top">
        <button class="icon-btn" data-act="back" aria-label="Back to calendar">${ICON.back}</button>
        <div class="grow"><h2>${fmtDay(s)}</h2><div class="sub">${esc(job.name)}</div></div>
        <button class="icon-btn" data-act="prevday" ${prevD ? '' : 'disabled'} aria-label="Previous day">${ICON.left}</button>
        <button class="icon-btn" data-act="nextday" ${nextD ? '' : 'disabled'} aria-label="Next day">${ICON.right}</button>
      </header>
      <div class="day-chip"><span class="pill" style="${swatchStyle(job, p ? p.type : 'misc')}">${T.short}${total > 1 ? ` · Day ${n} of ${total}` : ''}</span></div>
      ${dl ? `<button class="dl-banner day" data-act="tab" data-k="deadline" style="--dc:${colorOf(job, 'deadline')}">${ICON.flag}<span class="grow">Deadline${dl.label ? ` · ${esc(dl.label)}` : ''}</span>${ICON.right}</button>` : ''}
      ${p && tab !== 'deadline' ? `<div class="tagbar">
        <button class="tchip ${!CUR.tag ? 'on' : ''}" data-act="tag" data-id="">All</button>
        ${dayTagList.map(t => `<button class="tchip ${CUR.tag === t.id ? 'on' : ''}" data-act="tag" data-id="${t.id}" data-long="tag">${esc(t.name)}</button>`).join('')}
        <button class="tchip add" data-act="tag-add">${ICON.plus}Tag</button>
        ${CUR.tag ? `<button class="tchip edit" data-act="tag-edit" aria-label="Edit tag">${ICON.edit}</button>` : ''}
      </div>` : ''}
      ${tabs.length > 1 ? `<div class="tabs">${tabs.map(([k, l]) => `<button class="tab ${k === tab ? 'on' : ''}" data-act="tab" data-k="${k}">${l}${k === 'notes' && openTodoCount(job, s) ? ICON.bang : ''}</button>`).join('')}</div>` : '<div style="height:14px"></div>'}
      ${content}
      ${tab === 'schedule' ? '' : `<p class="lp-hint">${tab === 'assets' ? 'Tap a card to open · long-press to edit' : 'Tap to strike out · long-press to edit'}</p>`}`;

    ACT = {
      back: () => go(`/job/${job.id}`),
      prevday: () => prevD && go(`/job/${job.id}/day/${prevD}`),
      nextday: () => nextD && go(`/job/${job.id}/day/${nextD}`),
      tab: el => { dayTab[key] = el.dataset.k; rerender(); window.scrollTo(0, 0); },
      toggle: el => {
        const it = listRef(job, el.dataset.path).find(i => i.id === el.dataset.id);
        if (it) { it.done = !it.done; save(); rerender(); }
      },
      hide: el => { S.ui.hide[el.dataset.k] = !S.ui.hide[el.dataset.k]; save(); rerender(); },
      'asset-add': el => assetSheet(el.dataset.path, null),
      'sched-add': (el, e) => {
        const r = el.getBoundingClientRect();
        const h = +el.dataset.from + Math.floor((e.clientY - r.top) / HOUR_PX);
        schedSheet(`day|${s}|schedule`, null, Math.max(0, Math.min(23, h)));
      },
      board: () => go(`/job/${job.id}/board`),
      'sched-edit': (el, e) => { e.stopPropagation(); schedSheet(`day|${s}|schedule`, el.dataset.id); },
    };
    ACT['edit-dl'] = () => phaseEditor(job, dl);
    ACT.tag = el => { selTag[selKey] = el.dataset.id || null; rerender(); };
    ACT['tag-add'] = () => tagSheet(job, p, s, null);
    ACT['tag-edit'] = () => tagSheet(job, p, s, p.tags.find(t => t.id === CUR.tag));
  }

  /* ---------- Tags ---------- */
  function stripTag(job, p, id) {
    const clear = box => box && Object.values(box).forEach(v => Array.isArray(v) && v.forEach(i => { if (i && i.tag === id) delete i.tag; }));
    clear(job.ws && job.ws[p.id]);
    for (let d = p.start; d <= p.end; d = addDays(d, 1)) clear(job.days && job.days[d]);
  }
  function itemTagSheet(path, id) {
    const job = CUR.job, p = CUR.phase;
    const it = p && listRef(job, path).find(x => x.id === id);
    if (!it) return;
    const tags = p.tags || [];
    const rows = [{ id: '', name: 'No tag' }, ...tags].map(t => {
      const on = (it.tag || '') === t.id;
      return `<div class="trow ${on ? 'on' : ''}">
        <button class="tpick" data-t="${t.id}"><span class="tk">${on ? ICON.check : ''}</span><span class="grow">${esc(t.name)}${t.id ? `<small>${fmtRange(...tagSpan(p, t))}</small>` : ''}</span></button>
        ${t.id ? `<button class="icon-btn" data-e="${t.id}" aria-label="Edit tag">${ICON.edit}</button>` : ''}</div>`;
    }).join('');
    sheet(`<h2 class="sh-title">Tag</h2><p class="sh-sub">${esc(it.text || it.name || '')}</p>
      <div class="tlist">${rows}</div>
      <button class="btn block" id="nt">${ICON.plus}New tag</button>`, el => {
      el.querySelectorAll('.tpick').forEach(b => b.onclick = () => {
        if (b.dataset.t) it.tag = b.dataset.t; else delete it.tag;
        save(); closeSheet(); rerender();
      });
      el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => tagSheet(job, p, CUR.date, tags.find(t => t.id === b.dataset.e)));
      el.querySelector('#nt').onclick = () => tagSheet(job, p, CUR.date, null, t => { it.tag = t.id; });
    });
  }
  function tagSheet(job, p, s, tag, onCreate) {
    const multi = p.start !== p.end;
    let scope = !multi ? 'day' : !tag ? 'day' : tag.whole ? 'phase' : tag.start === tag.end ? 'day' : 'range';
    let [a, b] = tag && !tag.whole ? tagSpan(p, tag) : [s, s], picking = 'start';
    const segBtn = (k, l) => `<button type="button" data-k="${k}" class="${scope === k ? 'on' : ''}">${l}</button>`;
    sheet(`<h2 class="sh-title">${tag ? 'Edit tag' : 'New tag'}</h2>
      <p class="sh-sub">Tags show on the calendar. Tap one on a day to see only its notes, assets and to-dos.</p>
      <input id="tv" maxlength="40" placeholder="e.g. Script, Props, Friendsgiving" value="${esc(tag ? tag.name : '')}">
      ${multi ? `<label class="f">Days</label>
        <div class="seg" id="scope">${segBtn('day', 'This day')}${segBtn('range', 'Pick days')}${segBtn('phase', 'Whole phase')}</div>
        <div class="mini" id="tmini" style="${scope === 'range' ? '' : 'display:none'}"></div>` : ''}
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${tag ? 'Save' : 'Add tag'}</button>
      ${tag ? `<button class="btn danger block" id="del">${ICON.trash}Delete tag</button>` : ''}`, el => {
      const err = el.querySelector('#err');
      if (multi) {
        const box = el.querySelector('#tmini');
        const mc = mountMini(box, {
          job, exclude: p, ym: a.slice(0, 7),
          color: () => colorOf(job, p.type),
          range: () => [a, b],
          hint: () => picking === 'end' ? 'Tap the last day.' : 'Tap the first day, then the last day.',
          pick: d => {
            if (d < p.start || d > p.end) { err.textContent = `Pick days inside this phase (${fmtRange(p.start, p.end)}).`; return false; }
            err.textContent = '';
            if (picking === 'start' || d < a) { a = b = d; picking = 'end'; } else { b = d; picking = 'start'; }
          },
        });
        el.querySelectorAll('#scope button').forEach(bt => bt.onclick = () => {
          scope = bt.dataset.k;
          el.querySelectorAll('#scope button').forEach(x => x.classList.toggle('on', x === bt));
          box.style.display = scope === 'range' ? '' : 'none';
          err.textContent = '';
          if (scope === 'range') mc.render();
        });
      }
      const tv = el.querySelector('#tv');
      el.querySelector('#sv').onclick = () => {
        const name = tv.value.trim();
        if (!name) { err.textContent = 'Give the tag a name.'; tv.focus(); return; }
        const days = scope === 'phase' ? { start: p.start, end: p.end, whole: true }
          : scope === 'range' ? { start: a, end: b, whole: false } : { start: s, end: s, whole: false };
        p.tags ||= [];
        if (tag) Object.assign(tag, { name }, days);
        else { const t = { id: uid(), name, ...days }; p.tags.push(t); if (onCreate) onCreate(t); else selTag[`${job.id}|${p.id}`] = t.id; }
        save(); closeSheet(); rerender();
      };
      tv.addEventListener('keydown', e => { if (e.key === 'Enter') el.querySelector('#sv').click(); });
      if (tag) el.querySelector('#del').onclick = () => confirmSheet('Delete this tag?', `"${tag.name}" comes off the calendar. Its notes, assets and to-dos stay, untagged.`, 'Delete tag', () => {
        stripTag(job, p, tag.id);
        p.tags = p.tags.filter(t => t !== tag);
        save(); rerender();
      });
      if (!tag) setTimeout(() => tv.focus(), 250);
    });
  }
  // tag picker used in item / asset editors
  function tagPicker(cur) {
    const p = CUR.phase;
    if (!p || !(p.tags || []).length) return '';
    return `<label class="f">Tag</label><div class="chips" id="tagpick">${[{ id: '', name: 'None' }, ...p.tags].map(t => `<button type="button" class="chip ${(cur || '') === t.id ? 'on' : ''}" data-t="${t.id}">${esc(t.name)}</button>`).join('')}</div>`;
  }
  function bindTagPicker(el, set) {
    el.querySelectorAll('#tagpick .chip').forEach(c => c.onclick = () => {
      set(c.dataset.t || null);
      el.querySelectorAll('#tagpick .chip').forEach(x => x.classList.toggle('on', x === c));
    });
  }

  /* ---------- Item / asset / schedule editors ---------- */
  function editItem(path, id) {
    const arr = listRef(CUR.job, path);
    const i = arr.findIndex(x => x.id === id);
    if (i < 0) return;
    const it = arr[i];
    const done = () => { save(); closeSheet(); rerender(); };
    sheet(`<h2 class="sh-title">Edit</h2>
      <textarea id="tx" rows="3">${esc(it.text)}</textarea>
      ${path.startsWith('ws|job|') ? '' : tagPicker(it.tag)}
      <div class="row-btns">
        <button class="btn" id="up" ${i === 0 ? 'disabled' : ''}>${ICON.up}Move up</button>
        <button class="btn" id="dn" ${i === arr.length - 1 ? 'disabled' : ''}>${ICON.down}Move down</button>
      </div>
      <button class="btn primary block" id="sv">Save</button>
      <button class="btn danger block" id="del">${ICON.trash}Delete</button>`, el => {
      let tg = it.tag || null;
      bindTagPicker(el, v => { tg = v; });
      el.querySelector('#sv').onclick = () => { const v = el.querySelector('#tx').value.trim(); if (v) it.text = v; if (tg) it.tag = tg; else delete it.tag; done(); };
      el.querySelector('#up').onclick = () => { arr.splice(i, 1); arr.splice(i - 1, 0, it); done(); };
      el.querySelector('#dn').onclick = () => { arr.splice(i, 1); arr.splice(i + 1, 0, it); done(); };
      el.querySelector('#del').onclick = () => { arr.splice(i, 1); done(); };
    });
  }

  function assetSheet(path, id) {
    const arr = listRef(CUR.job, path);
    const item = id ? arr.find(a => a.id === id) : null;
    sheet(`<h2 class="sh-title">${item ? 'Edit link' : 'Add link'}</h2>
      <label class="f">Name</label><input id="nm" placeholder="e.g. Moodboard" value="${esc(item ? item.name : '')}">
      <label class="f">Link</label><input id="url" type="url" inputmode="url" placeholder="Paste a link" value="${esc(item ? item.url : '')}">
      ${path.startsWith('ws|job|') ? '' : tagPicker(item ? item.tag : CUR.tag)}
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${item ? 'Save' : 'Add card'}</button>
      ${item ? `<a class="btn block" href="${esc(item.url)}" target="_blank" rel="noopener">${ICON.open}Open link</a><button class="btn danger block" id="del">${ICON.trash}Delete</button>` : ''}`, el => {
      let tg = item ? item.tag || null : CUR.tag;
      bindTagPicker(el, v => { tg = v; });
      el.querySelector('#sv').onclick = () => {
        const url = normUrl(el.querySelector('#url').value);
        if (!url) { el.querySelector('#err').textContent = 'Paste a link first.'; return; }
        const name = el.querySelector('#nm').value.trim() || domainOf(url);
        const rec = item || { id: uid() };
        Object.assign(rec, { name, url });
        if (tg && !path.startsWith('ws|job|')) rec.tag = tg; else delete rec.tag;
        if (!item) arr.push(rec);
        save(); closeSheet(); rerender();
      };
      if (item) el.querySelector('#del').onclick = () => { arr.splice(arr.indexOf(item), 1); save(); closeSheet(); rerender(); };
      if (!item) setTimeout(() => el.querySelector('#nm').focus(), 250);
    });
  }

  function schedSheet(path, id, hour) {
    const arr = listRef(CUR.job, path);
    const item = id ? arr.find(b => b.id === id) : null;
    const st = item ? item.start || '' : `${pad(hour)}:00`;
    const en = item ? item.end || '' : `${pad(Math.min(hour + 1, 23))}:00`;
    sheet(`<h2 class="sh-title">${item ? 'Edit block' : 'Add to schedule'}</h2>
      <label class="f">What</label><input id="tt" placeholder="e.g. Call time, Scene 3, Lunch" value="${esc(item ? item.title : '')}">
      <div class="two">
        <div><label class="f">Start</label><input type="time" id="st" value="${st}"></div>
        <div><label class="f">End</label><input type="time" id="en" value="${en}"></div>
      </div>
      <label class="f">Location link</label><input id="lk" type="url" inputmode="url" placeholder="Optional, e.g. Google Maps link" value="${esc(item ? item.link || '' : '')}">
      <label class="f">Notes</label><textarea id="nt" rows="2" placeholder="Optional">${esc(item ? item.note || '' : '')}</textarea>
      <button class="btn primary block" id="sv">${item ? 'Save' : 'Add block'}</button>
      ${item ? `<button class="btn danger block" id="del">${ICON.trash}Delete</button>` : ''}`, el => {
      el.querySelector('#sv').onclick = () => {
        const data = {
          title: el.querySelector('#tt').value.trim(),
          start: el.querySelector('#st').value,
          end: el.querySelector('#en').value,
          link: normUrl(el.querySelector('#lk').value),
          note: el.querySelector('#nt').value.trim(),
        };
        if (!data.title && !data.note) { el.querySelector('#tt').focus(); return; }
        if (item) Object.assign(item, data); else arr.push({ id: uid(), ...data });
        save(); closeSheet(); rerender();
      };
      if (item) el.querySelector('#del').onclick = () => { arr.splice(arr.indexOf(item), 1); save(); closeSheet(); rerender(); };
      if (!item) setTimeout(() => el.querySelector('#tt').focus(), 250);
    });
  }

  /* =========================================================
     STORYBOARD
     ========================================================= */
  const boardFilter = {};
  function shootDays(job) {
    const out = [];
    sortPhases(job).filter(p => p.type === 'shoot').forEach(p => { for (let d = p.start; d <= p.end; d = addDays(d, 1)) out.push(d); });
    return out;
  }
  const dayName = (job, d) => { const t = labelsOf(job, d); return t.length ? `${fmtShort(d)} · ${t.join(', ')}` : fmtDay(d); };
  const frameText = f => f.title || (f.note || '').split('\n')[0] || 'Storyboard frame';
  function linkedItem(job, f) {
    if (!f.day || !f.itemId) return null;
    const box = job.days && job.days[f.day];
    return box && box.shotlist ? box.shotlist.find(i => i.id === f.itemId) : null;
  }
  // keep frames and shotlists in step (shoot dates moved, items deleted on the day, etc.)
  function normalizeBoard(job) {
    const shoots = new Set(shootDays(job));
    let changed = false;
    (job.board ||= []).forEach(f => {
      if (!f.day) return;
      const item = linkedItem(job, f);
      if (!shoots.has(f.day) || !item) {
        if (item) { const arr = job.days[f.day].shotlist; arr.splice(arr.indexOf(item), 1); }
        f.day = null; f.itemId = null; changed = true;
      }
    });
    if (changed) save();
  }
  function assignFrame(job, f, day) {
    const old = linkedItem(job, f);
    if (f.day && f.day !== day && old) { const arr = job.days[f.day].shotlist; arr.splice(arr.indexOf(old), 1); f.itemId = null; }
    if (day && day !== f.day) {
      const item = { id: uid(), text: frameText(f), done: false, sb: f.id };
      listRef(job, `day|${day}|shotlist`).push(item);
      f.itemId = item.id;
    } else if (day && old) old.text = frameText(f);
    f.day = day || null;
    if (!day) f.itemId = null;
  }
  function boardRow(job) {
    normalizeBoard(job);
    const n = (job.board || []).length;
    return `<div class="sb-pill-wrap"><button class="sb-pill" data-act="board">${ICON.board}Storyboard${n ? `<span class="count">${n}</span>` : ''}</button></div>`;
  }

  function renderBoard(job) {
    normalizeBoard(job);
    const frames = job.board;
    const days = shootDays(job);
    let flt = boardFilter[job.id] || 'all';
    if (flt !== 'all' && flt !== 'none' && !days.includes(flt)) flt = 'all';
    const shown = frames.filter(f => flt === 'all' ? true : flt === 'none' ? !f.day : f.day === flt);
    const shootC = colorOf(job, 'shoot');
    const chip = (k, label, n) => `<button class="chip ${flt === k ? 'on' : ''}" data-act="flt" data-k="${k}">${esc(label)}<span class="muted">${n}</span></button>`;
    const chips = frames.length ? `<div class="fchips">${chip('all', 'All', frames.length)}${chip('none', 'Not assigned', frames.filter(f => !f.day).length)}${days.map(d => chip(d, dayName(job, d), frames.filter(f => f.day === d).length)).join('')}</div>` : '';
    const rows = shown.map(f => {
      const n = frames.indexOf(f) + 1, item = linkedItem(job, f), done = item && item.done;
      return `<li class="frow ${done ? 'done' : ''}" data-act="frame" data-id="${f.id}">
        <span class="no">${n}</span>
        <span class="fb"><span class="ft">${esc(f.title || 'Untitled frame')}</span>${f.note ? `<span class="fn">${esc(f.note)}</span>` : ''}
          <span class="fd ${f.day ? '' : 'un'}" style="${f.day ? `background:${tint(shootC)};color:${deep(shootC)}` : ''}">${done ? ICON.check : ''}${f.day ? esc(dayName(job, f.day)) : 'Not assigned'}</span></span>
        ${f.img ? `<img class="fimg-s" src="${f.img}" alt="">` : ''}
      </li>`;
    }).join('');
    const cards = rows ? `<ul class="frows">${rows}</ul>` : '';
    app.innerHTML = `
      <header class="top">
        <button class="icon-btn" data-act="back" aria-label="Back to calendar">${ICON.back}</button>
        <div class="grow"><h2>Storyboard</h2><div class="sub">${esc(job.name)}</div></div>
      </header>
      ${chips}
      ${frames.length ? (shown.length ? cards : '<p class="muted small" style="margin:18px 16px">No frames here.</p>')
        : `<div class="empty">${ICON.board}<strong>No frames yet</strong>Add your storyboard panels in order, then send each one to a shoot day's shotlist.</div>`}
      <button class="fab" data-act="add">${ICON.plus}<span>Add frame</span></button>`;
    ACT = {
      back: () => go(`/job/${job.id}`),
      flt: el => { boardFilter[job.id] = el.dataset.k; rerender(); },
      frame: el => frameSheet(job, frames.find(f => f.id === el.dataset.id)),
      add: () => frameSheet(job, null),
    };
  }

  function compressImage(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const sc = Math.min(1, 720 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(); };
      img.src = url;
    });
  }

  function frameSheet(job, f) {
    const isNew = !f;
    const frames = job.board;
    const idx = f ? frames.indexOf(f) : frames.length;
    let img = f ? f.img || '' : '';
    let day = f ? f.day || '' : (boardFilter[job.id] && /^\d{4}-/.test(boardFilter[job.id]) ? boardFilter[job.id] : '');
    const days = shootDays(job);
    const shootC = colorOf(job, 'shoot');
    const dayChips = () => {
      const list = [...days];
      if (day && !list.includes(day)) list.push(day);
      return [['', 'Not assigned'], ...list.sort().map(d => [d, days.includes(d) ? dayName(job, d) : `${fmtDay(d)} · new shoot day`])]
        .map(([k, l]) => `<button type="button" class="chip ${day === k ? 'on' : ''}" data-d="${k}">${k ? `<i class="dot" style="background:${shootC}"></i>` : ''}${esc(l)}</button>`).join('');
    };
    const picHtml = () => img ? `<img src="${img}" alt="">` : `<span class="muted small">${ICON.image}Add an image</span>`;
    sheet(`<h2 class="sh-title">${isNew ? 'New frame' : `Frame ${idx + 1}`}</h2>
      <button type="button" class="fimg" id="pick">${picHtml()}</button>
      <input type="file" id="file" accept="image/*" hidden>
      ${img || true ? `<div class="row-btns" id="imgBtns" style="${img ? '' : 'display:none'}"><button type="button" class="btn" id="rep">Replace image</button><button type="button" class="btn danger" id="rm">Remove</button></div>` : ''}
      <label class="f">Shot</label><input id="tt" placeholder="e.g. Wide of the table, family toasts" value="${esc(f ? f.title || '' : '')}">
      <label class="f">Notes</label><textarea id="nt" rows="3" placeholder="Shot size, movement, lens, dialogue…">${esc(f ? f.note || '' : '')}</textarea>
      <label class="f">Shoot day</label>
      <div class="chips" id="days">${dayChips()}</div>
      <div class="mini" id="fmini"></div>
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${isNew ? 'Add frame' : 'Save'}</button>
      ${isNew ? '' : `<div class="row-btns">
        <button class="btn" id="up" ${idx === 0 ? 'disabled' : ''}>${ICON.up}Earlier</button>
        <button class="btn" id="dn" ${idx === frames.length - 1 ? 'disabled' : ''}>${ICON.down}Later</button></div>
        <button class="btn danger block" id="del">${ICON.trash}Delete frame</button>`}`, el => {
      const file = el.querySelector('#file');
      const refreshPic = () => { el.querySelector('#pick').innerHTML = picHtml(); el.querySelector('#imgBtns').style.display = img ? '' : 'none'; };
      el.querySelector('#pick').onclick = () => file.click();
      el.querySelector('#rep').onclick = () => file.click();
      el.querySelector('#rm').onclick = () => { img = ''; refreshPic(); };
      file.onchange = () => {
        const fl = file.files[0]; file.value = '';
        if (fl) compressImage(fl).then(d => { img = d; refreshPic(); }).catch(() => toast("Couldn't read that image."));
      };
      const err = el.querySelector('#err');
      let fm;
      const bindDays = () => el.querySelectorAll('#days .chip').forEach(c => c.onclick = () => { day = c.dataset.d; err.textContent = ''; refreshDays(); if (day) fm.go(day); });
      const refreshDays = () => { el.querySelector('#days').innerHTML = dayChips(); bindDays(); fm && fm.render(); };
      fm = mountMini(el.querySelector('#fmini'), {
        job, ym: (day || days[0] || today()).slice(0, 7),
        color: () => shootC,
        range: () => [day, day],
        hint: () => 'Tap any date. A free day becomes a shoot day.',
        pick: d => {
          const q = phaseAt(job, d);
          if (q && q.type !== 'shoot') { err.textContent = `${fmtDay(d)} is already ${TYPES[q.type].short}. Pick a free day or a shoot day.`; return false; }
          err.textContent = '';
          day = day === d ? '' : d;
          el.querySelector('#days').innerHTML = dayChips(); bindDays();
        },
      });
      bindDays();
      el.querySelector('#sv').onclick = () => {
        const fr = f || { id: uid(), day: null, itemId: null };
        fr.title = el.querySelector('#tt').value.trim();
        fr.note = el.querySelector('#nt').value.trim();
        fr.img = img;
        if (day && !phaseAt(job, day)) {
          // no phase on that date yet: make it a shoot day (joining a neighbouring shoot phase if there is one)
          const before = job.phases.find(p => p.type === 'shoot' && addDays(p.end, 1) === day);
          const after = job.phases.find(p => p.type === 'shoot' && addDays(p.start, -1) === day);
          if (before && after) { before.end = after.end; job.phases.splice(job.phases.indexOf(after), 1); if (job.ws) delete job.ws[after.id]; }
          else if (before) before.end = day;
          else if (after) after.start = day;
          else job.phases.push({ id: uid(), type: 'shoot', start: day, end: day, label: '' });
          sortPhases(job);
        }
        if (isNew) frames.push(fr);
        assignFrame(job, fr, day);
        save(); closeSheet(); rerender();
      };
      if (!isNew) {
        const move = dir => { frames.splice(idx, 1); frames.splice(idx + dir, 0, f); save(); closeSheet(); rerender(); };
        el.querySelector('#up').onclick = () => move(-1);
        el.querySelector('#dn').onclick = () => move(1);
        el.querySelector('#del').onclick = () => confirmSheet('Delete this frame?', 'It will also come off its shoot day shotlist.', 'Delete frame', () => {
          assignFrame(job, f, null); frames.splice(frames.indexOf(f), 1); save(); rerender();
        });
      }
    });
  }

  /* ---------- Boot ---------- */
  migrateTags();
  route();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
