/* SusunSet — production planner for photo & video jobs */
(() => {
  'use strict';

  /* ---------- Phase types ---------- */
  const TYPES = {
    pre:      { name: 'Pre-production',   short: 'Pre-prod',  abbr: 'PRE',   color: '#6A9E5B' },
    shoot:    { name: 'Shoot day',        short: 'Shoot',     abbr: 'SHOOT', color: '#B5443A' },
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
    dots: sv('<circle cx="12" cy="7.2" r="3.4"/><circle cx="7" cy="15.8" r="3.4"/><circle cx="17" cy="15.8" r="3.4"/>'),
    charge: sv('<rect x="2.5" y="5" width="16.5" height="14" rx="3"/><path d="M22 10v4"/><path d="M12.2 7.5 8.6 12.6h3.8L9.8 16.8"/>'),
    more: sv('<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>'),
    check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="3"'),
    copy: sv('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>'),
    trash: sv('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    up: sv('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    bulb: sv('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
    chevUp: sv('<path d="M6 15l6-6 6 6"/>'),
    chevDown: sv('<path d="M6 9l6 6 6-6"/>'),
    dockOpen: sv('<path d="M15 4h5v5M20 4l-6.5 6.5"/><path d="M9 20H4v-5M4 20l6.5-6.5"/>'),
    dockShut: sv('<path d="M14 5v5h5M20 4l-6 6"/><path d="M10 19v-5H5M4 20l6-6"/>'),
    down: sv('<path d="M12 5v14M6 13l6 6 6-6"/>'),
    edit: sv('<path d="M4 20h4L19 9l-4-4L4 16v4z"/>'),
    link: sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    folder: sv('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    play: sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'),
    sticky: sv('<path d="M5 4h14v10l-6 6H5z"/><path d="M13 20v-6h6"/>'),
    blist: sv('<circle cx="5" cy="7" r=".9"/><circle cx="5" cy="12" r=".9"/><circle cx="5" cy="17" r=".9"/><path d="M9 7h11M9 12h11M9 17h11"/>'),
    para: sv('<path d="M4 7h16M4 12h16M4 17h10"/>'),
    doc: sv('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
    image: sv('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
    video: sv('<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/>'),
    camera: sv('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>'),
    eye: sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: sv('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.2 6.2C3.6 8 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.5-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    download: sv('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    upload: sv('<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>'),
    calendar: sv('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    home: sv('<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>'),
    tack: sv('<path d="M9.5 3.5h5l-.8 5.2 3.3 3.3H7l3.3-3.3z"/><path d="M12 12v8.5"/>'),
    pin: sv('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    open: sv('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    board: sv('<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>'),
    reset: sv('<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4h4"/>'),
    folder2: sv('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>'),
    exportUp: sv('<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>'),
    tag: sv('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor"/>'),
    flag: sv('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>'),
    bangBold: '<svg class="bb" viewBox="0 0 6 16" aria-hidden="true"><rect x="0.6" y="0" width="4.8" height="10.4" rx="2.4" fill="currentColor"/><circle cx="3" cy="13.6" r="2.4" fill="currentColor"/></svg>',
    flagSolid: '<svg class="fl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5" fill="currentColor"/></svg>',
    users: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>'),
    box: sv('<path d="M3 7.5l9-4.5 9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>'),
    phone: sv('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>'),
    mail: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    checkSm: '<svg class="fl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r="0.6" fill="currentColor"/>'),
    tSched: sv('<rect x="3" y="5" width="15" height="14" rx="2.5"/><path d="M3 9.5h15M7.5 3v4M13.5 3v4"/><circle cx="17" cy="16.5" r="4.5" fill="#fff"/><path d="M17 14.5v2l1.4 1"/>'),
    tTodo: sv('<path d="M9 6H5.5A1.5 1.5 0 0 0 4 7.5v12A1.5 1.5 0 0 0 5.5 21h11a1.5 1.5 0 0 0 1.5-1.5V11"/><path d="M8 13h6M8 16.5h4"/><circle cx="16.5" cy="5.5" r="3" fill="currentColor"/><path d="M14.4 7.6L11.5 10.5"/>'),
    tShots: sv('<path d="M4 10h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 10l-.6-3.4a1 1 0 0 1 .8-1.1l13.8-2.4a1 1 0 0 1 1.1.8L19.6 7"/><path d="M8 5.6l2.2 3.4M12.8 4.8L15 8.2"/>'),
    tCheck: sv('<rect x="3" y="4" width="7" height="7" rx="1.6"/><path d="M4.8 7.6l1.4 1.4 2.4-2.6"/><rect x="3" y="13" width="7" height="7" rx="1.6"/><path d="M4.8 16.6l1.4 1.4 2.4-2.6"/><path d="M13 7.5h8M13 16.5h8"/>'),
    tClient: sv('<circle cx="12" cy="7" r="3.4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/><path d="M10.6 13.3h2.8l-.6 1.3 1 4.4L12 20.6 10.2 19l1-4.4z" fill="currentColor"/>'),
    tNotes: sv('<path d="M10 21H4V3h8l4 4v1.5"/><path d="M12 3v4h4M7 11h4.5M7 15h2"/><path d="M19.6 9.4l2.6 2.6-9 9H10.6v-2.6z"/><path d="M17.6 11.4l2.6 2.6"/>'),
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    notepad: sv('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h7M9 15h7M9 19h4"/>'),
    person: sv('<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
    yearcal: sv('<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2.5v3M16 2.5v3"/><path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>'),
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
  S.jobs.forEach(j => { if (j.colors && (j.colors.shoot || '').toUpperCase() === '#D9695F') j.colors.shoot = '#B5443A'; });
  const OLD_DEFAULTS = { pre: '#2E9E5B', shoot: '#D64541', post: '#2F6FD6', draft: '#8A94A6', deadline: '#111111' };
  S.jobs.forEach(j => j.colors && Object.keys(OLD_DEFAULTS).forEach(t => {
    if ((j.colors[t] || '').toUpperCase() === OLD_DEFAULTS[t]) j.colors[t] = TYPES[t].color;
  }));
  function save() {
    memCopy = S;
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { if (e && /quota/i.test(e.name + e.message)) toast('Storage is full. Remove some storyboard images, or export a backup.'); }
  }
  function toast(msg, undo, label = 'Undo') {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.innerHTML = '';
    const sp = document.createElement('span'); sp.textContent = msg; t.appendChild(sp);
    if (undo) {
      const b = document.createElement('button'); b.textContent = label;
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
  // 12-hour times: '07:00' -> '7am', '13:30' -> '1:30pm', '00:00' -> '12am'
  const t12 = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); const hh = h % 12 || 12, ap = h % 24 < 12 ? 'am' : 'pm'; return `${hh}:${pad(m)} ${ap}`; };
  const hourLabel = h => `${h % 12 || 12} ${h % 24 < 12 ? 'am' : 'pm'}`;
  const tRange = b => b.start ? `${t12(b.start)}${b.end ? ` – ${t12(b.end)}` : ''}` : '';
  const fmtDot = s => `${parse(s).toLocaleDateString('en-GB', { weekday: 'short' })} · ${parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
  const gearMissing = job => ((job.ws && job.ws.job && job.ws.job.gear) || []).some(i => !i.got);
  // job bar: pinned on every job page, with the year view, storyboards, job folder and menu
  function jobBar(job, here, backAct = 'back', day) {
    const on = k => here === k ? 'on' : '';
    return `<header class="top jobbar ${day ? 'jb-day' : ''}">
        ${day ? '' : `<button class="icon-btn" data-act="go-home" aria-label="All jobs">${ICON.home}</button>`}
        ${day ? `<div class="grow jb-name jb-dn"><div class="jd">${day.date}</div><div class="jp">${day.phase}</div></div>${day.arrows}`
          : `<div class="grow jb-name" data-act="jb-cal"><h2>${esc(job.name)}</h2>${job.client ? `<div class="sub">${esc(job.client)}</div>` : ''}</div>`}
        <button class="icon-btn hsc ${on('board')}" data-act="jb-board" aria-label="Storyboards">${ICON.board}</button>
        <button class="icon-btn hsc ${on('folder')}" data-act="jb-folder" aria-label="Job folder">${ICON.folder2}${gearMissing(job) ? `<span class="hbang">${ICON.bang}</span>` : ''}</button>
        <button class="icon-btn" data-act="jb-menu" aria-label="Job options">${ICON.more}</button>
      </header>`;
  }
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
  const tagSpan = (p, t) => {
    if (t.whole) return [p.start, p.end];
    if (t.days && t.days.length) { const d = [...t.days].sort(); return [d[0], d[d.length - 1]]; }
    return [t.start < p.start ? p.start : t.start, t.end > p.end ? p.end : t.end];
  };
  const tagHas = (p, t, s) => t.whole ? (p.start <= s && s <= p.end) : t.days && t.days.length ? t.days.includes(s) : (() => { const [a, b] = tagSpan(p, t); return a <= s && s <= b; })();
  function tagsOn(job, s, p) {
    p = p === undefined ? phaseAt(job, s) : p;
    if (!p || !p.tags || p.type === 'shoot') return [];
    return p.tags.filter(t => tagHas(p, t, s));
  }
  // what a calendar square says: a deadline's label, then the day's tags
  function labelsOf(job, s, p) {
    p = p === undefined ? phaseAt(job, s) : p;
    const out = [];
    const dl = deadlineAt(job, s);
    if (dl && (dl.label || (p && p !== dl))) out.push(dl.label || 'Deadline');
    tagsOn(job, s, p).forEach(t => out.push(t.name));
    if (p && p.type === 'shoot' && job.boards) boardsOn(job, s).forEach(b => out.push(b.name));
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
  // separators: " · " and " • " anywhere on screen become one bold, centred bullet
  const SEP = / [·•] /;
  function dotify(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => {
      const p = n.parentNode;
      if (!p || /^(TEXTAREA|SCRIPT|STYLE|OPTION|INPUT)$/.test(p.nodeName) || (p.classList && p.classList.contains('dsep'))) return NodeFilter.FILTER_REJECT;
      return SEP.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    } });
    const hits = []; let n; while ((n = w.nextNode())) hits.push(n);
    hits.forEach(t => {
      const frag = document.createDocumentFragment();
      t.nodeValue.split(SEP).forEach((part, i) => {
        if (i) { const sp = document.createElement('span'); sp.className = 'dsep'; sp.textContent = '•'; frag.appendChild(sp); }
        if (part) frag.appendChild(document.createTextNode(part));
      });
      t.parentNode.replaceChild(frag, t);
    });
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(nd => {
    if (nd.nodeType === 1) dotify(nd); else if (nd.nodeType === 3 && nd.parentNode && SEP.test(nd.nodeValue)) dotify(nd.parentNode);
  }))).observe(document.body, { childList: true, subtree: true });

  // drawers stack: opening one from another remembers the one underneath
  let sheetStack = [], sheetCur = null;
  // long chip rows (tags, suggestions): show the first few, with View more / View less
  const CLAMP_N = 8;
  function clampChips(root) {
    root.querySelectorAll('.clampable').forEach(c => {
      c.querySelectorAll(':scope > .vm').forEach(x => x.remove());
      const chips = [...c.children].filter(x => !x.classList.contains('keep'));
      const open = c.classList.contains('open');
      chips.forEach((x, i) => { x.style.display = !open && i >= CLAMP_N ? 'none' : ''; });
      if (chips.length <= CLAMP_N + 1) { chips.forEach(x => { x.style.display = ''; }); return; }
      const vm = document.createElement('button');
      vm.type = 'button'; vm.className = 'chip vm';
      vm.textContent = open ? 'View less' : `View more (${chips.length - CLAMP_N})`;
      vm.onclick = e => { e.stopPropagation(); c.classList.toggle('open'); clampChips(c.parentElement || c); };
      c.appendChild(vm);
    });
  }
  let SHEET_STILL = false;
  // any drawer with a Save button: "! Not saved" floats top-right once something changes; tap it to save
  function watchUnsaved(el) {
    const sv = el.querySelector('#sv');
    if (!sv || el.querySelector('#unsv') || sv.dataset.nosave !== undefined) return;
    const snap = () => JSON.stringify([
      [...el.querySelectorAll('input, textarea, select')].filter(x => x.type !== 'file').map(x => x.type === 'checkbox' || x.type === 'radio' ? x.checked : x.value),
      [...el.querySelectorAll('.on, .sel, .picked, [aria-pressed="true"]')].map(x => (x.dataset.k || x.dataset.t || x.dataset.d || x.dataset.c || x.dataset.st || x.dataset.f || x.dataset.i || x.textContent.trim()).slice(0, 40)),
      [...el.querySelectorAll('img')].map(x => (x.getAttribute('src') || '').slice(-30)),
    ]);
    let s0 = null;
    setTimeout(() => { s0 = snap(); }, 60);
    const bar = document.createElement('div'); bar.className = 'unsv-float';
    bar.innerHTML = `<button type="button" class="unsaved" aria-label="Not saved. Tap to save" style="display:none">${ICON.bang}Not saved</button>`;
    el.insertBefore(bar, el.firstChild.nextSibling);
    const pill = bar.firstChild;
    const check = () => { if (s0 !== null && el.isConnected) pill.style.display = snap() !== s0 ? '' : 'none'; };
    ['input', 'change', 'click'].forEach(ev => el.addEventListener(ev, () => setTimeout(check, 0)));
    pill.onclick = e => { e.stopPropagation(); sv.click(); };
  }
  function sheet(html, mount, side) {
    if (sheetCur && sheetRoot.classList.contains('open') && !sheetCur.side) sheetStack.push(sheetCur);
    sheetCur = { html, mount, side };
    sheetRoot.innerHTML = `<div class="backdrop"></div><div class="sheet${side ? ' side' : ''}" role="dialog">${side ? '' : '<div class="grab"></div>'}${html}</div>`;
    sheetRoot.classList.add('open');
    sheetRoot.querySelector('.backdrop').onclick = closeSheet;
    const el = sheetRoot.querySelector('.sheet');
    if (SHEET_STILL) { sheetRoot.classList.add('still'); SHEET_STILL = false; } else sheetRoot.classList.remove('still');
    if (mount) mount(el);
    clampChips(el);
    watchUnsaved(el);
    if (!side) bindDrawerSwipe(el);
    return el;
  }
  // swipe down: back to the drawer underneath, or close
  function sheetBack() {
    const prev = sheetStack.pop();
    if (!prev) { sheetRoot.querySelector('.backdrop')?.click(); return; }
    sheetCur = null;
    const keep = sheetStack; sheet(prev.html, prev.mount, prev.side); sheetStack = keep;
  }
  function bindDrawerSwipe(el) {
    let y0 = null, dy = 0, fromTop = false;
    const start = (y, target) => {
      fromTop = !!target.closest('.grab, .pv-head, .pv-title') || el.scrollTop <= 0;
      if (target.closest('input, textarea, button, a, [data-long], .dragsort') && !target.closest('.grab')) { y0 = null; return; }
      y0 = y; dy = 0; el.style.transition = 'none';
    };
    const move = (y, e) => {
      if (y0 === null) return;
      dy = y - y0;
      if (dy > 0 && el.scrollTop <= 0) { el.style.transform = `translateY(${dy}px)`; if (e.cancelable) e.preventDefault(); }
      else if (dy < 0 && fromTop) { el.style.transform = `translateY(${Math.max(dy, -60) / 3}px)`; }
    };
    const end = () => {
      if (y0 === null) return;
      el.style.transition = 'transform .2s ease';
      if (dy > 90) { el.style.transform = 'translateY(100%)'; setTimeout(() => sheetRoot.querySelector('.backdrop')?.click(), 160); }
      else if (dy < -70 && fromTop && el._onUp) { el.style.transform = ''; el._onUp(); }
      else el.style.transform = '';
      y0 = null; dy = 0;
    };
    el.addEventListener('touchstart', e => start(e.touches[0].clientY, e.target), { passive: true });
    el.addEventListener('touchmove', e => move(e.touches[0].clientY, e), { passive: false });
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  }
  // every Notes box is a list like the To-do tab: one note per line, add with the field, × to remove
  const noteLines = v => (v || '').split('\n').map(l => l.replace(/^[-*•]\s*/, '').trim()).filter(Boolean);
  const noteHtml = v => { const l = noteLines(v); return l.length ? `<ul class="nlist ro">${l.map(x => `<li><span class="nb"></span><span class="grow">${esc(x)}</span></li>`).join('')}</ul>` : ''; };
  // notes in a preview drawer you can tap to cross out; done lines are kept by their text on obj.noteDone
  // link(text) → the to-do a note line came from, if any: hollow bullet, ticks the to-do too
  const noteCheckHtml = (obj, link) => { const l = noteLines(obj.note || ''), d = obj.noteDone || [];
    return l.length ? `<ul class="nlist ro ncheck">${l.map((x, i) => { const t = link && link(x); return `<li class="${(t ? t.done : d.includes(x)) ? 'done' : ''} ${t ? 'td' : ''}" data-ln="${i}"><span class="nb"></span><span class="grow">${esc(x)}</span></li>`; }).join('')}</ul>` : ''; };
  function bindNoteCheck(el, obj, link) {
    const ul = el.querySelector('.ncheck'); if (!ul) return;
    ul.querySelectorAll('[data-ln]').forEach(li => li.onclick = () => {
      const x = noteLines(obj.note || '')[+li.dataset.ln]; if (x == null) return;
      const t = link && link(x);
      if (t) { t.done = !t.done; save(); li.classList.toggle('done', t.done); return; }
      const d = new Set(obj.noteDone || []); d.has(x) ? d.delete(x) : d.add(x);
      obj.noteDone = [...d].filter(y => noteLines(obj.note || '').includes(y)); save();
      li.classList.toggle('done', d.has(x));
    });
  }
  function noteWidget(ta) {
    if (ta.dataset.nw) return;
    ta.dataset.nw = '1';
    const w = document.createElement('div');
    w.className = 'nwidget';
    ta.after(w);
    ta.classList.add('nhidden');
    const sync = () => { w.style.display = ta.style.display === 'none' ? 'none' : ''; };
    const paint = () => {
      const lines = noteLines(ta.value);
      const linked = (() => { try { return JSON.parse(ta.dataset.links || '[]'); } catch (e) { return []; } })();
      w.innerHTML = `${lines.length ? `<ul class="nlist">${lines.map((x, i) => `<li data-i="${i}" class="${linked.includes(x.trim().toLowerCase()) ? 'td' : ''}"><span class="nb"></span><span class="grow" data-ed="${i}">${esc(x)}</span><button type="button" class="ibtn" data-rm="${i}" aria-label="Remove">${ICON.close}</button></li>`).join('')}</ul>` : ''}
        <div class="add-row nadd"><input placeholder="${esc(ta.placeholder && ta.placeholder !== 'Optional' ? ta.placeholder : 'Add a note')}" enterkeyhint="done"><button type="button" aria-label="Add note">${ICON.plus}</button></div>`;
      const inp = w.querySelector('input');
      const add = () => { const v = inp.value.trim(); if (!v) return; ta.value = [...noteLines(ta.value), v].join('\n'); paint(); w.querySelector('input').focus(); };
      w.querySelector('.nadd button').onclick = add;
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      w.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const l = noteLines(ta.value); l.splice(+b.dataset.rm, 1); ta.value = l.join('\n'); paint(); });
      w.querySelectorAll('[data-ed]').forEach(s => s.onclick = () => { const l = noteLines(ta.value), v = l.splice(+s.dataset.ed, 1)[0]; ta.value = l.join('\n'); paint(); const i = w.querySelector('input'); i.value = v; i.focus(); });
    };
    paint(); sync();
    ta.addEventListener('input', paint);
    new MutationObserver(sync).observe(ta, { attributes: true, attributeFilter: ['style'] });
    const f = ta.focus.bind(ta); ta.focus = () => { const i = w.querySelector('input'); if (i) i.focus(); else f(); };
  }
  new MutationObserver(() => document.querySelectorAll('textarea#nt:not([data-nw])').forEach(noteWidget)).observe(document.body, { childList: true, subtree: true });
  function closeSheet() { sheetRoot.classList.remove('open'); sheetRoot.innerHTML = ''; sheetStack = []; sheetCur = null; }
  function schedCopySheet(job, s) {
    const src = listRef(job, `day|${s}|schedule`);
    const shootDays = [];
    job.phases.filter(p => p.type === 'shoot').forEach(p => { for (let d = p.start; d <= p.end; d = addDays(d, 1)) if (d !== s) shootDays.push(d); });
    shootDays.sort();
    sheet(`<h2 class="sh-title">Copy schedule</h2><p class="sh-sub">${src.length} block${src.length > 1 ? 's' : ''} from ${fmtDot(s)}. Pick the day to copy to.</p>
      ${shootDays.length ? `<label class="f">Shoot days</label><div class="chips" id="cdays">${shootDays.map(d => `<button type="button" class="chip" data-d="${d}">${fmtDot(d)}</button>`).join('')}</div>` : `<p class="muted small">There are no other shoot days in this job yet. Add one from the calendar first.</p>`}
      <div id="cmode"></div>`, el => {
      const pick = d => {
        if (!d || d === s) return;
        if (!isShootDay(job, d)) { toast('Schedules only show on shoot days. Pick a shoot day.'); return; }
        el.querySelectorAll('#cdays .chip').forEach(c => c.classList.toggle('on', c.dataset.d === d));
        const dest = listRef(job, `day|${d}|schedule`);
        const doCopy = replace => {
          if (replace) dest.splice(0, dest.length);
          src.forEach(b => dest.push({ ...JSON.parse(JSON.stringify(b)), id: uid() }));
          save(); closeSheet(); rerender(); toast(`Copied to ${fmtDot(d)}`);
        };
        if (!dest.length) { doCopy(false); return; }
        el.querySelector('#cmode').innerHTML = `<p class="sh-sub" style="margin-top:14px">${fmtDot(d)} already has ${dest.length} block${dest.length > 1 ? 's' : ''}.</p>
          <div class="row-btns"><button class="btn" id="cadd">Add to it</button><button class="btn danger" id="crep">Replace it</button></div>`;
        el.querySelector('#cadd').onclick = () => doCopy(false);
        el.querySelector('#crep').onclick = () => doCopy(true);
      };
      el.querySelectorAll('#cdays .chip').forEach(c => c.onclick = () => pick(c.dataset.d));
    });
  }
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
  const rollOn = () => !(S.settings && S.settings.rollTodo === false);
  function rollTodos(job) {
    if (!rollOn() || !job.days) return 0;
    const t = today(); let n = 0;
    Object.keys(job.days).filter(d => d < t).sort().forEach(d => {
      const arr = job.days[d].todo; if (!arr || !arr.length) return;
      const keep = arr.filter(i => i.done), move = arr.filter(i => !i.done);
      if (!move.length) return;
      job.days[d].todo = keep;
      const dest = listRef(job, `day|${t}|todo`);
      move.forEach(i => { if (!i.from) i.from = d; dest.push(i); n++; });
    });
    return n;
  }
  function route() {
    setTimeout(bindToTop, 0);
    closeSheet();
    if (S.jobs.reduce((a, j) => a + rollTodos(j), 0)) save();
    const parts = (location.hash.slice(1) || '/').split('/').filter(Boolean);
    CUR.job = CUR.date = CUR.phase = CUR.tag = null; CUR.noTag = false; CUR.folder = false;
    if (parts[0] === 'job') {
      const job = getJob(parts[1]);
      if (!job) { go('/'); return; }
      CUR.job = job;
      if (parts[2] === 'day' && parts[3]) { CUR.date = parts[3]; renderDay(job, parts[3]); }
      else if (parts[2] === 'board') { if (parts[3]) renderBoard(job, parts[3]); else renderBoards(job); }
      else if (parts[2] === 'assets') renderJobAssets(job);
      else renderJob(job);
    } else renderHome();
    app.dataset.page = parts[0] === 'job' ? (parts[2] || 'cal') : 'home';
    // tab bars that scroll: fade the edge that has more tabs
    app.querySelectorAll('.tabs').forEach(tb => {
      const fade = () => { const more = tb.scrollWidth - tb.clientWidth - tb.scrollLeft > 4; tb.classList.toggle('more', more); tb.classList.toggle('less', tb.scrollLeft > 4); };
      fade(); tb.addEventListener('scroll', fade, { passive: true });
      const on = tb.querySelector('.tab.on'); if (on && on.offsetLeft + on.offsetWidth > tb.clientWidth) tb.scrollLeft = on.offsetLeft - 20;
    });
    const jb = app.querySelector('.jobbar'), pb = app.querySelector('.pathbar');
    if (jb && pb) pb.style.top = jb.getBoundingClientRect().height + 'px';
    const dg = app.querySelector('.daysticky.dock-min .tabgrid');
    if (dg) { const on = dg.querySelector('.tbtn.on'); if (on && on.offsetLeft + on.offsetWidth > dg.clientWidth) dg.scrollLeft = on.offsetLeft - 16; }
    const ds = app.querySelector('.daysticky');
    if (ds && jb) {
      const top = jb.getBoundingClientRect().height + (pb ? pb.getBoundingClientRect().height : 0); // pins exactly where it sits, so nothing shifts on scroll
      ds.style.top = top + 'px';
      // the soft fade under the pinned bar only shows once it's actually pinned
      const tgt = document.getElementById('vp') || window;
      const chk = () => { if (!ds.isConnected) { tgt.removeEventListener('scroll', chk); return; } const sc = document.getElementById('vp'); const t = ds.getBoundingClientRect().top - (sc ? sc.getBoundingClientRect().top : 0); ds.classList.toggle('stuck', t <= top + 0.5 && (sc ? sc.scrollTop : window.scrollY) > 0); };
      tgt.addEventListener('scroll', chk, { passive: true }); chk();
    }
  }
  function rerender(focusPath) {
    const y = scrollY0();
    route();
    scrollToY(SCROLL_SET != null ? SCROLL_SET : y); SCROLL_SET = null;
    if (focusPath) {
      const inp = app.querySelector(`form.add-row[data-path="${CSS.escape(focusPath)}"] input`);
      if (inp) inp.focus({ preventScroll: true });
    }
  }
  let PREV = '', LASTH = location.hash;
  window.addEventListener('hashchange', () => {
    LSEL.path = null; LSEL.ids = new Set(); SCHED_EDIT = null; closeModal();
    PREV = LASTH; LASTH = location.hash; schedScroll = true;
    const m = location.hash.match(/^#\/job\/([^/]+)$/);
    if (m) { const j = getJob(m[1]); if (j) calJump[j.id] = viewMonth[j.id] || defaultMonth(j); }
    route(); scrollToY(SCROLL_SET != null ? SCROLL_SET : 0); SCROLL_SET = null;
  });
  // path bar: where this page sits in the job (CALENDAR › STORYBOARDS › …)
  function pathBar(job, trail, right) {
    const base = `#/job/${job.id}`;
    const items = [['Calendar', base], ...trail];
    return `<nav class="pathbar">${ICON.left}${items.map(([label, h], i) => {
      const last = i === items.length - 1 && items.length > 1;
      return (i ? '<span class="psep">›</span>' : '') + (last ? `<span class="pcur">${esc(label)}</span>` : `<a href="${h}">${esc(label)}</a>`);
    }).join('')}${right ? `<span class="pright">${esc(right)}</span>` : ''}</nav>`;
  }
  // crumb back to the page you came from, within the same job
  function crumbFor(job, fallbackHash, fallbackLabel) {
    const base = `#/job/${job.id}`;
    let h = PREV && PREV.startsWith(base) && PREV !== location.hash ? PREV : fallbackHash, label = fallbackLabel;
    const rest = h.slice(base.length).split('/').filter(Boolean);
    if (!rest.length) label = 'CALENDAR';
    else if (rest[0] === 'day') label = fmtDot(rest[1]).toUpperCase();
    else if (rest[0] === 'assets') label = 'JOB FOLDER';
    else if (rest[0] === 'board' && rest[1]) { const b = boardsOf(job).find(x => x.id === rest[1]); label = b ? b.name.toUpperCase() : 'STORYBOARD'; }
    else if (rest[0] === 'board') label = 'STORYBOARDS';
    return `<a class="crumb" href="${h}">${ICON.left}${esc(label)}</a>`;
  }

  app.addEventListener('click', e => {
    // select mode on a list: tapping a row picks it instead of doing its usual thing
    if (LSEL.path) {
      const r = e.target.closest('[data-selrow]');
      if (r && r.dataset.selrow === LSEL.path && !e.target.closest('.ltools')) {
        e.preventDefault(); e.stopPropagation();
        const id = r.dataset.id; LSEL.ids.has(id) ? LSEL.ids.delete(id) : LSEL.ids.add(id);
        rerender(); return;
      }
    }
    const t = e.target.closest('[data-act]');
    if (!t || !app.contains(t)) return;
    const fn = ACT[t.dataset.act] || COMMON[t.dataset.act];
    if (fn) fn(t, e);
  });
  // ---------- list select / clear all ----------
  const LSEL = { path: null, ids: new Set(), shown: [] };
  // pencil (select) + bin (clear all) for a list, or the select bar while selecting
  function listTools(path, shownIds) {
    if (!shownIds.length && LSEL.path !== path) return '';
    if (LSEL.path === path) {
      LSEL.shown = shownIds;
      const all = shownIds.length && shownIds.every(id => LSEL.ids.has(id)), n = LSEL.ids.size;
      return `<div class="ltools on"><button class="lt-txt" data-act="lsel-all" data-path="${esc(path)}">${all ? 'Deselect all' : 'Select all'}</button>
        ${/^ws\|job\|(gear|assets|contacts)$/.test(path) ? `<button class="lt-txt send" data-act="lsel-day" data-path="${esc(path)}" ${n ? '' : 'disabled'}>${ICON.calendar}Day</button>` : ''}
        <button class="lt-txt danger" data-act="lsel-del" data-path="${esc(path)}" ${n ? '' : 'disabled'}>${ICON.trash}${/^ws\|job\|/.test(path) ? '' : 'Delete'}${n ? `${/^ws\|job\|/.test(path) ? '' : ' '}(${n})` : ''}</button>
        <button class="lt-txt done" data-act="lsel-done">Done</button></div>`;
    }
    return `<div class="ltools"><button class="ibtn" data-act="lsel" data-path="${esc(path)}" aria-label="Select items">${ICON.edit}</button><button class="ibtn" data-act="lclear" data-path="${esc(path)}" data-ids="${shownIds.join(',')}" aria-label="Clear all">${ICON.trash}</button></div>`;
  }
  const dropItems = (path, ids) => {
    const set = new Set(ids);
    if (path.startsWith('ck|')) {   // checklist: take items off this day, keep them in the job folder
      const [, kind, d] = path.split('|');
      listRef(CUR.job, `ws|job|${kind}`).forEach(it => { if (set.has(it.id)) it.days = (it.days || []).filter(x => x !== d); });
      return;
    }
    const arr = listRef(CUR.job, path); for (let i = arr.length - 1; i >= 0; i--) if (set.has(arr[i].id)) arr.splice(i, 1);
  };
  const selCls = (path, id) => LSEL.path === path ? `selmode ${LSEL.ids.has(id) ? 'picked' : ''}` : '';
  // actions shared by every screen that shows lists or asset cards
  const COMMON = {
    'item-card': (el, e) => { if (e) e.stopPropagation(); editItem(el.dataset.path, el.dataset.id); },
    tips: el => sheet(`<h2 class="sh-title tips-title">${ICON.bulb}Tips</h2><ul class="tips-l">${(el.dataset.tips || '').split('|').map(t => `<li>${esc(t)}</li>`).join('')}</ul>`),
    'stk-new': el => stickySheet(el.dataset.path, null),
    'stk-open': el => stickyPopup(el.dataset.path, el.dataset.id),
    lsel: el => { LSEL.path = el.dataset.path; LSEL.ids = new Set(); rerender(); },
    'lsel-done': () => { LSEL.path = null; LSEL.ids = new Set(); rerender(); },
    'lsel-all': () => { const all = LSEL.shown.every(id => LSEL.ids.has(id)); LSEL.ids = all ? new Set() : new Set(LSEL.shown); rerender(); },
    // job folder: send the picked items to a day (gear only to shoot days)
    'lsel-day': el => {
      const path = el.dataset.path, kind = path.split('|')[2], ids = [...LSEL.ids], n = ids.length; if (!n) return;
      const job = CUR.job, items = listRef(job, path).filter(i => ids.includes(i.id));
      let pick = null;
      sheet(`<h2 class="sh-title">Send to a day</h2><p class="sh-sub">${n} ${kind === 'contacts' ? 'contact' : kind === 'gear' ? 'gear item' : 'asset'}${n > 1 ? 's' : ''}. Pick the day ${n > 1 ? 'they\'re' : 'it\'s'} needed.</p>
        <div class="mini" id="dm"></div><button class="btn primary block" id="go" disabled>Send</button>`, sh => {
        const go = sh.querySelector('#go');
        mountMini(sh.querySelector('#dm'), { job, ym: (CUR.date || today()).slice(0, 7), color: () => colorOf(job, 'shoot'), range: () => [null, null],
          sel: d => d === pick, pick: d => { pick = d; go.disabled = false; go.textContent = `Send to ${fmtDot(d)}`; },
          disabled: kind === 'gear' ? d => !isShootDay(job, d) : null, disabledMsg: 'Gear can only go on shoot days.' });
        go.onclick = () => {
          if (!pick) return;
          items.forEach(i => { i.days = [...new Set([...(i.days || []), pick])].sort(); });
          LSEL.path = null; LSEL.ids = new Set(); save(); closeSheet(); rerender(); toast(`${n} sent to ${fmtDot(pick)}`);
        };
      });
    },
    'lsel-del': el => {
      const n = LSEL.ids.size; if (!n) return;
      const ck = el.dataset.path.startsWith('ck|');
      confirmSheet(ck ? `Remove ${n} item${n > 1 ? 's' : ''} from this day?` : `Delete ${n} item${n > 1 ? 's' : ''}?`, ck ? 'They stay in the job folder.' : 'This can\'t be undone.', ck ? 'Remove' : 'Delete', () => {
        dropItems(el.dataset.path, [...LSEL.ids]); LSEL.path = null; LSEL.ids = new Set(); save(); rerender(); toast(`${n} deleted`);
      });
    },
    lclear: el => {
      const ids = el.dataset.ids.split(',').filter(Boolean), n = ids.length; if (!n) return;
      if (el.dataset.path.startsWith('ck|')) return confirmSheet(`Take ${n === 1 ? 'this item' : `all ${n} items`} off this day?`, 'They stay in the job folder.', 'Remove all', () => { dropItems(el.dataset.path, ids); save(); rerender(); toast('Removed from this day'); });
      confirmSheet(`Clear ${n === 1 ? 'this item' : `all ${n} items`}?`, CUR.tag ? 'Only the items showing under this filter are removed.' : 'Everything in this list is removed. This can\'t be undone.', 'Clear all', () => {
        dropItems(el.dataset.path, ids); save(); rerender(); toast('Cleared');
      });
    },
    'item-pin': (t, e) => {
      e.stopPropagation();
      const arr = listRef(CUR.job, t.dataset.path), it = arr.find(x => x.id === t.dataset.id);
      if (!it) return;
      if (!it.pinned && arr.filter(x => x.pinned).length >= 3) { toast('You can pin up to 3 notes.'); return; }
      it.pinned = !it.pinned; save(); rerender();
    },
    'jb-year': () => yearSheet(CUR.job, +(viewMonth[CUR.job.id] || (CUR.date || today()).slice(0, 7)).slice(0, 4)),
    'go-home': () => go('/'),
    'jb-today': () => { viewMonth[CUR.job.id] = today().slice(0, 7); calJump[CUR.job.id] = viewMonth[CUR.job.id]; go(`/job/${CUR.job.id}`); },
    'jb-cal': () => { if (location.hash !== `#/job/${CUR.job.id}`) go(`/job/${CUR.job.id}`); },
    'jb-board': () => go(`/job/${CUR.job.id}/board`),
    'jb-folder': () => go(`/job/${CUR.job.id}/assets`),
    'jb-menu': () => jobMenu(CUR.job),
    'shot-info': (t, e) => {
      e.stopPropagation();
      const b = boardsOf(CUR.job).find(x => x.frames.some(f => f.id === t.dataset.id));
      if (b) frameCard(CUR.job, b, b.frames.find(f => f.id === t.dataset.id));
    },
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
    if (!f || !f.dataset.path) return;
    e.preventDefault();
    const inp = f.querySelector('input');
    const v = inp.value.trim();
    if (!v || !CUR.job) return;
    const it = { id: uid(), text: v, done: false };
    if (CUR.ckTag && f.dataset.path.endsWith('|checklist')) it.ctag = CUR.ckTag;
    if (CUR.tag && canTag(f.dataset.path)) it.tag = CUR.tag;
    listRef(CUR.job, f.dataset.path).push(it);
    save();
    rerender(f.dataset.path);
  });

  /* ---------- Swipe a tick-box row to tick it off ---------- */
  {
    let sw = null;
    const rowOf = t => { const li = t.closest('.list .item'); return li && li.querySelector('.mark.check') && !li.closest('.selmode') && !(LSEL.path && li.dataset.selrow === LSEL.path) ? li : null; };
    document.addEventListener('touchstart', e => { const li = rowOf(e.target); if (!li || e.touches.length > 1) { sw = null; return; } sw = { li, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, on: false }; }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!sw) return;
      const dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
      if (!sw.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) > 10) { sw.on = true; clearTimeout(lpTimer); } else return; }
      sw.dx = dx;
      sw.li.style.transition = 'none'; sw.li.style.transform = `translateX(${Math.max(-70, Math.min(70, dx))}px)`;
      sw.li.classList.toggle('sw-go', Math.abs(dx) > 56);
    }, { passive: true });
    const end = () => {
      if (!sw) return;
      const { li, dx, on } = sw; sw = null;
      li.style.transition = 'transform .18s ease'; li.style.transform = ''; li.classList.remove('sw-go');
      if (on && Math.abs(dx) > 56) setTimeout(() => li.click(), 120);
    };
    document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
  }

  /* ---------- Long press ---------- */
  let lpTimer = null, lpStart = null, lpFired = false;
  document.addEventListener('pointerdown', e => {
    const t = LSEL.path && e.target.closest('[data-selrow]') ? null : e.target.closest('[data-long]');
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
    else if (k === 'ftag' && CUR.job) folderTagSheet(CUR.job, CUR.folderKind, folderTagsFor(CUR.job, CUR.folderKind).find(x => x.id === t.dataset.id));
    else if (k === 'day' && CUR.job) dayQuick(CUR.job, t.dataset.d);
    else if (k === 'ptag' && CUR.job) { const ph = CUR.job.phases.find(x => x.id === t.dataset.p); if (ph) tagActions(CUR.job, ph, t.dataset.d, (ph.tags || []).find(x => x.id === t.dataset.id)); }
    else if (k === 'tag' && CUR.phase) tagActions(CUR.job, CUR.phase, CUR.date, CUR.phase.tags.find(x => x.id === t.dataset.id));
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

  const settingsRows = () => `<label class="f set-h">Settings</label>
      <button class="menu-item" id="ro">${ICON.reset}<span class="grow">Carry over to-dos<small class="mi-sub">Unticked to-dos move to today, in every job, until done.</small></span><span class="sw ${rollOn() ? 'on' : ''}"><i></i></span></button>`;
  function bindSettings(el) {
    el.querySelector('#ro').onclick = () => {
      S.settings = { ...(S.settings || {}), rollTodo: !rollOn() };
      el.querySelector('#ro .sw').classList.toggle('on', rollOn());
      const n = S.jobs.reduce((a, j) => a + rollTodos(j), 0); save();
      if (n) { toast(`${n} to-do${n > 1 ? 's' : ''} moved to today`); if (CUR.job) rerender(); }
    };
  }
  function homeMenu() {
    sheet(`<h2 class="sh-title">SusunSet</h2><p class="sh-sub">Jobs are saved on this device only. Export to move them to another device, or to keep a backup.</p>
      <button class="menu-item" id="exp">${ICON.exportUp}Export all jobs</button>
${settingsRows()}
      <p class="muted small" style="margin:12px 2px 0">To bring a job or backup in, tap + on the home screen, then Import job.</p>`, el => {
      bindSettings(el);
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
  const folderTab = {}, folderTag = {};
  const FOLDER_TABS = [['assets', 'Assets'], ['gear', 'Gear'], ['contacts', 'Contacts']];
  const daysText = d => !d || !d.length ? '' : d.length === 1 ? fmtShort(d[0]) : `${d.length} days`;
  // each folder tab keeps its own tags
  /* ---------- Tag icons ---------- */
  const TAGI = {
    shirt: ['Wardrobe', sv('<path d="M8.5 4L4 6.5l2 4 2-1V20h8V9.5l2 1 2-4L15.5 4c-.6 1.6-1.9 2.5-3.5 2.5S9.1 5.6 8.5 4z"/>')],
    chair: ['Set dressing', sv('<path d="M6 11V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3"/><path d="M4 12.5a1.5 1.5 0 0 1 3 0V15h10v-2.5a1.5 1.5 0 0 1 3 0V18H4z"/><path d="M6 18v2M18 18v2"/>')],
    food: ['Food', sv('<path d="M7 3v18M5 3v5a2 2 0 0 0 4 0V3"/><path d="M17 21V3c-2.2 1.2-3 3.8-3 7.5h3"/>')],
    gift: ['Props', sv('<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8C10.5 4.5 7.5 4.5 7.5 6.5S12 8 12 8zM12 8c1.5-3.5 4.5-3.5 4.5-1.5S12 8 12 8z"/>')],
    lipstick: ['Makeup', sv('<path d="M8.5 21v-8h7v8z"/><path d="M9.5 13V8.5L14.5 4v9"/>')],
    camera: ['Camera', ICON.camera],
    lens: ['Lenses', sv('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 7.5l2.5 2"/>')],
    bulb: ['Lighting', sv('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>')],
    mic: ['Audio', sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>')],
    tripod: ['Grip', sv('<rect x="8" y="3" width="8" height="5" rx="1"/><path d="M12 8v13M12 11l-6 10M12 11l6 10"/>')],
    power: ['Power', ICON.charge],
    laptop: ['Laptop', sv('<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 18.5h19l-1.5-3.5H4z"/>')],
    card: ['Media', sv('<path d="M8 3h7.5L19 6.5V20a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M10.5 6.5v2.5M13 6.5v2.5M15.5 7.5V9"/>')],
    car: ['Transport', sv('<path d="M4.5 15l1.4-4.6A2 2 0 0 1 7.8 9h8.4a2 2 0 0 1 1.9 1.4L19.5 15"/><rect x="3" y="15" width="18" height="4" rx="1.5"/><path d="M6.5 19v2M17.5 19v2"/>')],
    aid: ['Safety', sv('<rect x="3" y="6.5" width="18" height="13.5" rx="2"/><path d="M9 6.5V4.5h6v2M12 10.5v6M9 13.5h6"/>')],
    plant: ['Greenery', sv('<path d="M12 21v-8"/><path d="M12 13c0-4.2 2.8-7 7-7 0 4.2-2.8 7-7 7zM12 15.5c0-3.2-2.3-5.5-6-5.5 0 3.2 2.3 5.5 6 5.5z"/>')],
    star: ['Talent', sv('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>')],
    crew: ['Crew', ICON.users],
    case: ['Client', sv('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>')],
    office: ['Agency', sv('<path d="M5 21V4.5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1V21M15 10h3.5a1 1 0 0 1 1 1V21M3 21h18M8.5 8h3M8.5 12h3M8.5 16h3"/>')],
    shop: ['Vendor', sv('<path d="M5 10.5V20h14v-9.5"/><path d="M3.5 10.5L5.5 4h13l2 6.5zM10 20v-5h4v5"/>')],
    place: ['Location', ICON.pin],
    script: ['Script', ICON.doc],
    mood: ['Moodboard', ICON.image],
    music: ['Music', sv('<circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/><path d="M9.5 18V5.5l10-2.5v13"/>')],
    ref: ['Reference', ICON.eye],
    deliver: ['Deliverable', ICON.exportUp],
  };
  const TAG_SUGGEST = {
    gear: ['shirt', 'chair', 'food', 'gift', 'lipstick', 'camera', 'lens', 'bulb', 'mic', 'tripod', 'power', 'laptop', 'card', 'car', 'aid'],
    contacts: ['crew', 'office', 'shop', 'place'],
    assets: ['script', 'mood', 'music', 'ref', 'deliver'],
  };
  const tagIco = t => t && t.icon && TAGI[t.icon] ? TAGI[t.icon][1] : '';
  // what a tag looks like on a pill: its icon alone when it has one, otherwise its name
  const tagFace = t => tagIco(t) ? `<span class="tgi" title="${esc(t.name)}" aria-label="${esc(t.name)}">${tagIco(t)}</span>` : `<span class="tgn">${esc(t.name)}</span>`;
  // a tag-making panel: suggestions (icon + word) and an optional icon for a custom name
  function tagMakerHtml(kind, tags, cur) {
    const sug = (TAG_SUGGEST[kind] || []).filter(k => !tags.some(t => t.icon === k || sameName(t.name, TAGI[k][0])));
    return `${sug.length && !cur ? `<label class="f">Suggested</label><div class="chips tsug clampable">${sug.map(k => `<button type="button" class="chip tsg" data-k="${k}">${TAGI[k][1]}${TAGI[k][0]}</button>`).join('')}</div>` : ''}
      <label class="f">${cur ? 'Name' : 'Or make your own'}</label>
      <div class="tmk"><button type="button" class="tmk-ic ${cur && cur.icon ? 'on' : ''}" aria-label="Pick an icon">${(cur && tagIco(cur)) || ICON.tag}</button><input class="tmk-in" maxlength="14" placeholder="Tag name" value="${esc(cur ? cur.name : '')}" enterkeyhint="done"></div>
      <div class="tmk-grid" style="display:none"><button type="button" class="tgic none ${cur && cur.icon ? '' : 'on'}" data-k="" aria-label="No icon">${ICON.close}</button>${Object.keys(TAGI).map(k => `<button type="button" class="tgic ${cur && cur.icon === k ? 'on' : ''}" data-k="${k}" aria-label="${TAGI[k][0]}">${TAGI[k][1]}</button>`).join('')}</div>
      <p class="muted small tmk-note" style="margin:6px 2px 0">${cur && cur.icon ? 'With an icon, the tag shows just the icon.' : 'Add an icon and the tag shows just the icon.'}</p>`;
  }
  function bindTagMaker(el, cur, onPick) {
    let icon = cur ? cur.icon || '' : '';
    const btn = el.querySelector('.tmk-ic'), grid = el.querySelector('.tmk-grid'), inp = el.querySelector('.tmk-in');
    el.querySelectorAll('.tsg').forEach(c => c.onclick = () => onPick({ name: TAGI[c.dataset.k][0], icon: c.dataset.k }));
    btn.onclick = () => { grid.style.display = grid.style.display === 'none' ? '' : 'none'; };
    grid.querySelectorAll('.tgic').forEach(g => g.onclick = () => {
      icon = g.dataset.k;
      grid.querySelectorAll('.tgic').forEach(x => x.classList.toggle('on', x === g));
      btn.innerHTML = icon ? TAGI[icon][1] : ICON.tag; btn.classList.toggle('on', !!icon);
      if (icon && !inp.value.trim()) inp.value = TAGI[icon][0];
      grid.style.display = 'none';
    });
    return { get: () => ({ name: inp.value.trim(), icon }), input: inp };
  }
  const FIXED_TAGS = [['cast', 'Cast'], ['extras', 'Extras'], ['client', 'Client']];
  function folderTagsFor(job, kind) {
    if (!job.folderTags || Array.isArray(job.folderTags)) {
      const old = Array.isArray(job.folderTags) ? job.folderTags : [];
      job.folderTags = { assets: old.map(t => ({ ...t })), gear: old.map(t => ({ ...t })), contacts: old.map(t => ({ ...t })) };
    }
    const arr = (job.folderTags[kind] ||= []);
    if (kind === 'contacts') {
      FIXED_TAGS.slice().reverse().forEach(([id, name]) => {
        if (arr.some(t => t.id === id)) { const t = arr.find(x => x.id === id); arr.splice(arr.indexOf(t), 1); arr.unshift(t); return; }
        const ex = arr.find(t => t.name.toLowerCase() === name.toLowerCase());
        if (ex) {
          const old = ex.id;
          (job.ws && job.ws.job && job.ws.job.contacts || []).forEach(c => {
            if (c.tag === old) c.tag = id;
            if (c.tags) c.tags = c.tags.map(x => x === old ? id : x);
          });
          ex.id = id; ex.name = name; ex.fixed = true;
          arr.splice(arr.indexOf(ex), 1); arr.unshift(ex);
        } else arr.unshift({ id, name, fixed: true });
      });
    }
    return arr;
  }
  // gear and contacts can belong to storyboards; none means general
  const itemBoards = (job, it) => (it.boards || []).map(id => (job.boards || []).find(b => b.id === id)).filter(Boolean);
  const avStyle = (job, it) => { const b = itemBoards(job, it)[0]; return b ? `style="background:${tint(b.color)};color:${deep(b.color)}"` : ''; };
  const isCast = it => tagIds(it).includes('cast');
  const isExtra = it => tagIds(it).includes('extras');
  const tagIds = it => it.tags ? it.tags : it.tag ? [it.tag] : [];
  const dlLight = job => mix(colorOf(job, 'deadline'), '#ffffff', 0.32);
  const initials = n => esc((n || '?').split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase());

  const folderBoard = {};
  function renderJobAssets(job) {
    CUR.folder = true;
    const tab = folderTab[job.id] || 'assets';
    CUR.folderKind = tab;
    const tags = folderTagsFor(job, tab), key = `${job.id}|${tab}`;
    if (folderTag[key] && !tags.some(t => t.id === folderTag[key])) folderTag[key] = null;
    CUR.tag = folderTag[key] || null;
    const shootC = colorOf(job, 'shoot');
    const row = (path, it, kind) => {
      const icon = kind === 'contacts' ? `<span class="av" ${avStyle(job, it)}>${initials(it.name)}</span>`
        : `<button class="av box gearchk ${it.got ? 'got' : ''}" ${it.got ? '' : avStyle(job, it)} data-act="gear-got" data-id="${it.id}" aria-label="${it.got ? 'Obtained' : 'Mark as obtained'}">${ICON.box}<i class="gb">✔︎</i></button>`;
      const sub = '';
      return `<li class="frow2 ${selCls(path, it.id)}" data-act="f-card" data-kind="${kind}" data-selrow="${path}" data-id="${it.id}">${LSEL.path === path ? '<span class="selc"></span>' : ''}${icon}
        <span class="fb"><span class="ft">${esc(it.name)}</span>${sub ? `<span class="fn">${sub}</span>` : ''}</span>
        ${itemActs(path, it, calBtn(job, (it.days || []).length, 'f-days', kind, it.id) + `<button class="ibtn" data-act="f-edit" data-kind="${kind}" data-id="${it.id}" aria-label="Edit">${ICON.edit}</button>`)}</li>`;
    };
    const listFor = kind => {
      const path = `ws|job|${kind}`, all = listRef(job, path);
      const bsel = folderBoard[`${job.id}|${kind}`];
      const tagged = CUR.tag ? all.filter(i => tagIds(i).includes(CUR.tag)) : all;
      const arr = bsel ? tagged.filter(i => (i.boards || []).includes(bsel)) : tagged;
      const general = bsel ? tagged.filter(i => !(i.boards || []).length) : [];
      const label = kind === 'contacts' ? 'contact' : 'gear item';
      const got = kind === 'gear' ? all.filter(i => i.got).length : 0;
      const gotBar = kind === 'gear' && all.length ? `<div class="gotbar"><span class="muted small">Tap a box icon when it's sorted</span><span class="gotn">${got === all.length ? `<i class="gb on">✔︎</i>` : ''}<b>${got}</b> / ${all.length}</span></div>` : '';
      const tools = listTools(path, [...arr, ...general].map(i => i.id));
      return `${tools ? `<div class="ltools-row">${tools}</div>` : ''}${gotBar}${arr.length ? `<ul class="frows">${arr.map(i => row(path, i, kind)).join('')}</ul>` : `<p class="muted small" style="margin:14px 16px">No ${kind === 'contacts' ? 'contacts' : 'gear'} yet${CUR.tag || bsel ? ' here' : ''}.</p>`}
        ${general.length ? `<div class="fgen">General · for the whole job</div><ul class="frows">${general.map(i => row(path, i, kind)).join('')}</ul>` : ''}
        <button class="btn add-phase" data-act="f-add" data-kind="${kind}" style="margin-top:4px">${ICON.plus}Add ${label}</button>`;
    };
    const hints = {
      assets: 'Links for the whole job: contracts, campaign briefs, quotes, brand guidelines.',
      gear: 'Physical things for the shoot: props, lighting, wardrobe, set dressing.',
      contacts: 'Cast, crew and client contacts.',
    };
    const examples = { assets: 'Contracts', gear: 'Lighting', contacts: 'Cast' };
    app.innerHTML = `
      ${jobBar(job, 'folder')}
      ${pathBar(job, [['Job folder', '']])}
      <div class="subbar crumbed"><h3 class="caps">Job folder</h3></div>
      <div class="tabs" style="margin-top:14px">${FOLDER_TABS.map(([k, l]) => `<button class="tab ${k === tab ? 'on' : ''}" data-act="ftab" data-k="${k}">${l}${k === 'gear' && gearMissing(job) ? ICON.bang : ''}</button>`).join('')}</div>
      ${(job.boards || []).length ? `<div class="tagbar sbrow">
        <button class="tchip ${!folderBoard[`${job.id}|${tab}`] ? 'on' : ''}" data-act="fboard" data-id="">All</button>
        ${job.boards.map(b => `<button class="tchip sbt ${folderBoard[`${job.id}|${tab}`] === b.id ? 'on' : ''}" data-act="fboard" data-id="${b.id}" style="--sc:${b.color}">${ICON.board}${esc(b.name)}</button>`).join('')}
      </div>` : ''}
      <div class="tagbar" style="margin:0 0 10px">
        <button class="tchip ${!CUR.tag ? 'on' : ''}" data-act="ftag" data-id="">All</button>
        ${tags.map(t => `<button class="tchip ${CUR.tag === t.id ? 'on' : ''}" data-act="ftag" data-id="${t.id}" data-long="ftag" ${tagIco(t) ? `aria-label="${esc(t.name)}"` : ''}>${tagIco(t) ? `<span class="tgi">${tagIco(t)}</span>` : esc(t.name)}</button>`).join('')}
        <button class="tchip add only" data-act="ftag-add" aria-label="Add a tag">${ICON.plus}</button>
      </div>

      ${tab === 'assets' ? assetsBlock('ws|job|assets') : listFor(tab)}
      ${tab !== 'assets' ? `<button class="fab round" data-act="f-add" data-kind="${tab}" aria-label="Add ${tab === 'gear' ? 'gear' : 'contact'}">${ICON.plus}</button>` : ''}
      ${tab === 'assets' ? '<p class="lp-hint">Tap a card to open · long-press to edit</p>' : ''}`;
    ACT = {
      back: () => go(`/job/${job.id}`),
      'asset-add': el => assetSheet(el.dataset.path, null),
      'asset-card': el => itemCard(job, 'assets', listRef(job, 'ws|job|assets').find(i => i.id === el.dataset.id)),
      ftab: el => { folderTab[job.id] = el.dataset.k; rerender(); },
      ftag: el => { folderTag[key] = el.dataset.id || null; rerender(); },
      'ftag-add': () => folderTagSheet(job, tab, null),
      fboard: el => { folderBoard[`${job.id}|${tab}`] = el.dataset.id || null; rerender(); },
      'f-add': el => folderItemSheet(job, el.dataset.kind, null),
      'f-edit': (el, e) => { e && e.stopPropagation(); folderItemSheet(job, el.dataset.kind, listRef(job, `ws|job|${el.dataset.kind}`).find(i => i.id === el.dataset.id)); },
      'gear-got': (el, e) => { e.stopPropagation(); const it = listRef(job, 'ws|job|gear').find(i => i.id === el.dataset.id); if (it) { it.got = !it.got; save(); rerender(); } },
      'f-card': el => itemCard(job, el.dataset.kind, listRef(job, `ws|job|${el.dataset.kind}`).find(i => i.id === el.dataset.id)),
      'show-days': (el, e) => { e.stopPropagation(); daysSheet(job, listRef(job, `ws|job|${el.dataset.kind}`).find(i => i.id === el.dataset.id), el.dataset.kind); },
      'f-days': (el, e) => {
        e.preventDefault(); e.stopPropagation();
        const k = el.dataset.kind, it = listRef(job, `ws|job|${k}`).find(i => i.id === el.dataset.id);
        if (it && (it.days || []).length) daysSheet(job, it, k); else daysEditSheet(job, k, it);
      },
    };
  }

  function folderTagSheet(job, kind, tag, onCreate) {
    const tags = folderTagsFor(job, kind);
    if (tag && tag.fixed) {
      sheet(`<h2 class="sh-title">${esc(tag.name)}</h2><p class="sh-sub">${esc(tag.name)} is built in, so it can't be renamed or deleted.${tag.id !== 'client' ? ' They get their own schedule on their card, and can be added to time blocks.' : ''}</p><button class="btn block" id="ok">OK</button>`, el => el.querySelector('#ok').onclick = closeSheet);
      return;
    }
    const what = { assets: 'assets', gear: 'gear', contacts: 'contacts' }[kind];
    sheet(`<h2 class="sh-title">${tag ? 'Edit tag' : 'New tag'}</h2>
      <p class="sh-sub">Tags for your ${what} only.</p>
      ${tagMakerHtml(kind, tags, tag)}
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${tag ? 'Save' : 'Add tag'}</button>
      ${tag ? `<button class="btn danger block" id="del">${ICON.trash}Delete tag</button>` : ''}`, el => {
      const commit = ({ name, icon }) => {
        if (!name) { el.querySelector('#err').textContent = 'Give the tag a name.'; return; }
        const dup = tags.find(x => x !== tag && sameName(x.name, name));
        if (tag && dup) { el.querySelector('#err').textContent = `There's already a ${dup.name} tag.`; return; }
        if (tag) { tag.name = name; if (icon) tag.icon = icon; else delete tag.icon; }
        else if (dup) { if (icon && !dup.icon) dup.icon = icon; if (onCreate) onCreate(dup); else folderTag[`${job.id}|${kind}`] = dup.id; }
        else { const t = { id: uid(), name }; if (icon) t.icon = icon; tags.push(t); if (onCreate) onCreate(t); else folderTag[`${job.id}|${kind}`] = t.id; }
        save(); closeSheet(); rerender();
      };
      const mk = bindTagMaker(el, tag, commit), tv = mk.input;
      el.querySelector('#sv').onclick = () => commit(mk.get());
      tv.addEventListener('keydown', e => { if (e.key === 'Enter') el.querySelector('#sv').click(); });
      if (tag) el.querySelector('#del').onclick = () => {
        const list = listRef(job, `ws|job|${kind}`);
        const n = list.filter(i => tagIds(i).includes(tag.id)).length;
        const done = () => { job.folderTags[kind] = tags.filter(t => t !== tag); save(); closeSheet(); rerender(); };
        sheet(`<h2 class="sh-title">Delete "${esc(tag.name)}"?</h2>
          <p class="sh-sub">${n ? `${n} item${n > 1 ? 's are' : ' is'} tagged with it.` : 'Nothing is tagged with it yet.'}</p>
          <button class="btn danger block" id="only">${ICON.tag}Delete tag only${n ? ', keep items' : ''}</button>
          ${n ? `<button class="btn danger block" id="all">${ICON.trash}Delete tag and its ${n} item${n > 1 ? 's' : ''}</button>` : ''}
          <button class="btn ghost block" id="no">Cancel</button>`, e2 => {
          e2.querySelector('#only').onclick = () => { list.forEach(i => { if (i.tag === tag.id) delete i.tag; if (i.tags) i.tags = i.tags.filter(x => x !== tag.id); }); done(); };
          if (n) e2.querySelector('#all').onclick = () => { for (let i = list.length - 1; i >= 0; i--) if (tagIds(list[i]).includes(tag.id)) list.splice(i, 1); done(); };
          e2.querySelector('#no').onclick = closeSheet;
        });
      };
      setTimeout(() => tv.focus(), 250);
    });
  }
  function folderItemTagSheet(path, id) {
    const job = CUR.job, kind = path.split('|')[2], it = listRef(job, path).find(x => x.id === id);
    if (!it) return;
    const tags = [...folderTagsFor(job, kind)].sort((x, y) => x.name.localeCompare(y.name)), multi = kind === 'contacts';
    let editing = false;
    const chips = () => tags.map(t => {
      const on = tagIds(it).includes(t.id), ed = editing && !t.fixed;
      return `<button type="button" class="chip ${on && !editing ? 'on' : ''} ${ed ? 'editing' : ''} ${editing && t.fixed ? 'fixedt' : ''}" data-t="${t.id}">${ed ? ICON.edit : ''}${esc(t.name)}</button>`;
    }).join('') + (editing ? '' : `<button type="button" class="chip add-chip" id="nt">${ICON.plus}Tag</button>`);
    sheet(`<h2 class="sh-title">Tags</h2><p class="sh-sub">${esc(it.text || it.name || '')}${multi ? ' · pick as many as you like' : ''}</p>
      <div class="chips" id="tc"></div>
      <p class="muted small" id="eh" style="display:none;margin:8px 2px 0">Tap a tag to rename or delete it.</p>
      <div class="row-btns"><button class="btn" id="ed">${ICON.edit}Edit tags</button><button class="btn primary" id="dn">Done</button></div>`, el => {
      const paint = () => {
        el.querySelector('#tc').innerHTML = chips();
        el.querySelector('#eh').style.display = editing ? '' : 'none';
        el.querySelector('#ed').innerHTML = editing ? 'Stop editing' : `${ICON.edit}Edit tags`;
        el.querySelectorAll('#tc [data-t]').forEach(b => b.onclick = () => {
          const t = tags.find(x => x.id === b.dataset.t);
          if (editing) { folderTagSheet(job, kind, t); return; }
          const cur = tagIds(it);
          if (multi) { delete it.tag; it.tags = cur.includes(t.id) ? cur.filter(x => x !== t.id) : [...cur, t.id]; }
          else if (it.tag === t.id) delete it.tag; else it.tag = t.id;
          save(); paint();
        });
        const nt = el.querySelector('#nt');
        if (nt) nt.onclick = () => folderTagSheet(job, kind, null, t => { if (multi) { delete it.tag; it.tags = [...tagIds(it), t.id]; } else it.tag = t.id; });
      };
      paint();
      el.querySelector('#ed').onclick = () => { editing = !editing; paint(); };
      el.querySelector('#dn').onclick = () => { closeSheet(); rerender(); };
    });
    sheetRoot.querySelector('.backdrop').onclick = () => { closeSheet(); rerender(); };
  }

  // read-only card for a contact or gear item; pencil opens the editor
  function itemCard(job, kind, it) {
    if (!it) return;
    const isC = kind === 'contacts', isA = kind === 'assets', shootC = colorOf(job, 'shoot');
    const names = tagIds(it).map(id => curTagNameFolder(job, kind, id)).filter(Boolean).sort((x, y) => x.localeCompare(y));
    sheet(`<div class="card-h">${isC ? `<span class="av lg" ${avStyle(job, it)}>${initials(it.name)}</span>` : `<span class="av lg box" ${isA ? '' : avStyle(job, it)}>${isA ? assetIcon(it.url || '') : ICON.box}</span>`}
        <h2 class="sh-title">${esc(it.name)}</h2><button class="icon-btn pv-edit" id="ed" aria-label="Edit">${ICON.edit}</button></div>
      ${names.length ? `<div class="pv-tags">${names.map(n => `<span class="tchip static">${esc(n)}</span>`).join('')}</div>` : ''}
      ${isC ? `${it.phone ? `<p class="card-line">${ICON.phone}${esc(it.phone)}</p>` : ''}${it.email ? `<p class="card-line">${ICON.mail}${esc(it.email)}</p>` : ''}
        ${it.phone || it.email ? `<div class="row-btns">${it.phone ? `<a class="btn" href="tel:${esc(it.phone)}">${ICON.phone}Call</a>` : ''}${it.email ? `<a class="btn" href="mailto:${esc(it.email)}">${ICON.mail}Email</a>` : ''}</div>` : ''}`
        : isA ? `${it.url ? `<p class="card-line">${ICON.link}${esc(domainOf(it.url))}</p><a class="btn block" href="${esc(it.url)}" target="_blank" rel="noopener">${ICON.open}Open link</a>` : ''}`
        : ''}
      ${it.note ? noteHtml(it.note) : ''}
      ${isC && isCast(it) && (it.days || []).length ? `<label class="f">Schedule</label><div class="cast-sched">${[...it.days].sort().map(d => {
        const blocks = listRef(job, `day|${d}|schedule`).filter(b => (b.items || []).includes(`contacts:${it.id}`)).sort((a, b) => (a.start || '').localeCompare(b.start || ''));
        return `<div class="cs-day"><button class="cs-date" data-sched="${d}">${fmtDot(d)}${ICON.right}</button>${blocks.length ? blocks.map(b => `<div class="cs-blk">${ICON.clock}<b>${tRange(b)}</b> ${esc(b.title || '')}</div>`).join('') : '<div class="cs-blk muted">No time blocks yet</div>'}</div>`;
      }).join('')}</div>` : ''}
      ${(it.days || []).length ? `<button class="fd daysbtn lg" id="dd" style="background:${tint(shootC)};color:${deep(shootC)}">${ICON.calendar}<span>On the calendar</span></button><div id="ddl" style="display:none"></div>` : '<p class="muted small" style="margin-top:12px">Not on the calendar yet.</p>'}`, el => {
      el.querySelector('#ed').onclick = () => isA ? assetSheet('ws|job|assets', it.id) : folderItemSheet(job, kind, it);
      el.querySelectorAll('[data-sched]').forEach(x => x.onclick = () => { const d = x.dataset.sched, p = phaseAt(job, d); dayTab[p ? p.type : 'none'] = 'schedule'; closeSheet(); go(`/job/${job.id}/day/${d}`); });
      const dd = el.querySelector('#dd');
      if (dd) dd.onclick = () => { const l = el.querySelector('#ddl'); l.innerHTML = daysList(job, it); l.style.display = l.style.display === 'none' ? '' : 'none'; bindDaysList(l); };
    });
  }
  const daysList = (job, it) => `<div class="tlist">${[...(it.days || [])].sort().map(d => `<div class="trow"><button class="tpick" data-go="${d}"><span class="tk">${ICON.calendar}</span><span class="grow">${esc(dayNameShort(job, d))}</span>${ICON.right}</button></div>`).join('')}</div>`;
  const bindDaysList = box => box.querySelectorAll('[data-go]:not(.pst)').forEach(b => b.onclick = () => { closeSheet(); go(`/job/${CUR.job.id}/day/${b.dataset.go}`); });
  function daysSheet(job, it, kind) {
    if (!it) return;
    sheet(`<h2 class="sh-title">${esc(it.name)}</h2><p class="sh-sub">On these days</p>${daysList(job, it)}
      ${kind ? `<button class="btn block" id="ed">${ICON.calendar}Edit days</button>` : ''}`, el => {
      bindDaysList(el);
      if (kind) el.querySelector('#ed').onclick = () => daysEditSheet(job, kind, it);
    });
  }

  // simple contact / gear form: name, tag, details, notes, optional days
  function folderItemSheet(job, kind, item, opts = {}) {
    const isC = kind === 'contacts', path = `ws|job|${kind}`;
    const tags = folderTagsFor(job, kind);
    let days = [...((item && item.days) || opts.days || [])];
    let tg = item ? item.tag || null : (CUR.tag || null);
    let tgs = item ? [...tagIds(item)] : (CUR.tag ? [CUR.tag] : []);
    const isOn = id => isC ? tgs.includes(id) : tg === id;
    const shootC = colorOf(job, 'shoot');
    const tagChips = () => tags.map(t => `<button type="button" class="chip ${isOn(t.id) ? 'on' : ''}" data-t="${t.id}">${tagIco(t)}${esc(t.name)}</button>`).join('')
      + `<button type="button" class="chip add-chip keep" id="newtag">${ICON.plus}Tag</button>`;
    const dayChips = () => [...days].sort().map(d => `<span class="tchip static">${esc(fmtDay(d))}</span>`).join('');
    sheet(`<h2 class="sh-title">${item ? 'Edit' : 'New'} ${isC ? 'contact' : 'gear item'}</h2>
      <label class="f">${isC ? 'Name' : 'Item'}</label><input id="nm" placeholder="${isC ? 'e.g. Athira' : 'e.g. Aputure 300D, vintage teapot'}" value="${esc(item ? item.name : '')}">
      <div class="chips clampable" id="tagrow" style="margin-top:10px">${tagChips()}</div>
      <div id="tagnew" class="tagnew" style="display:none"></div>
      ${isC ? `<label class="f">Contact</label>
        <div class="two" style="margin-top:0"><input id="ph" type="tel" inputmode="tel" placeholder="Phone" value="${esc(item ? item.phone || '' : '')}"><input id="em" type="email" inputmode="email" placeholder="Email" value="${esc(item ? item.email || '' : '')}"></div>`
        : ''}
      ${(job.boards || []).length ? `<label class="f">Storyboards</label><div class="chips" id="brow">${(job.boards || []).map(b => `<button type="button" class="chip sbch ${(item && (item.boards || []).includes(b.id)) ? 'on' : ''}" data-b="${b.id}" style="--sc:${b.color}">${ICON.board}${esc(b.name)}</button>`).join('')}</div><p class="muted small" style="margin:6px 2px 0">None picked means it's for the whole job.</p>` : ''}
      <label class="f">Notes</label><textarea id="nt" rows="2" placeholder="${isC ? 'Agency, dietary needs, call time…' : 'Supplier, who brings it, return date…'}">${esc(item ? item.note || '' : '')}</textarea>
      <div class="pv-tags" id="dchips" style="margin-top:12px">${dayChips()}</div>
      <button type="button" class="btn block" id="cal">${ICON.calendar}${days.length ? 'Edit days' : 'Add to calendar'}</button>
      <div class="mini" id="fdm" style="display:none"></div>
      ${item && isC && (item.phone || item.email) ? `<div class="row-btns">${item.phone ? `<a class="btn" href="tel:${esc(item.phone)}">${ICON.phone}Call</a>` : ''}${item.email ? `<a class="btn" href="mailto:${esc(item.email)}">${ICON.mail}Email</a>` : ''}</div>` : ''}
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${item ? 'Save' : 'Add'}</button>
      ${item ? `<button class="btn danger block" id="del">${ICON.trash}Delete</button>` : ''}`, el => {
      // tags: pick one, or make a new one right here
      const bindTags = () => {
        el.querySelectorAll('#tagrow [data-t]').forEach(c => c.onclick = () => {
          const id = c.dataset.t;
          if (isC) tgs = tgs.includes(id) ? tgs.filter(x => x !== id) : [...tgs, id]; else tg = tg === id ? null : id;
          const tr = el.querySelector('#tagrow'), op = tr.classList.contains('open'); tr.innerHTML = tagChips(); bindTags(); clampChips(el);
        });
        el.querySelector('#newtag').onclick = () => openMaker();
      };
      const nt = el.querySelector('#tagnew');
      const addTag = ({ name, icon }) => {
        if (!name) return;
        let t = tags.find(x => sameName(x.name, name));
        if (!t) { t = { id: uid(), name }; if (icon) t.icon = icon; tags.push(t); } else if (icon && !t.icon) t.icon = icon;
        if (isC) { if (!tgs.includes(t.id)) tgs.push(t.id); } else tg = t.id; save();
        nt.style.display = 'none'; nt.innerHTML = '';
        el.querySelector('#tagrow').innerHTML = tagChips(); bindTags();
      };
      const openMaker = () => {
        nt.innerHTML = tagMakerHtml(kind, tags, null) + `<button type="button" class="btn block" id="tmkadd" style="margin-top:10px">${ICON.plus}Add tag</button>`;
        nt.style.display = ''; clampChips(nt);
        const mk = bindTagMaker(nt, null, addTag);
        nt.querySelector('#tmkadd').onclick = () => addTag(mk.get());
        mk.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addTag(mk.get()); } });
      };
      bindTags();
      // days: calendar stays hidden until asked for
      const box = el.querySelector('#fdm');
      let mc = null;
      el.querySelector('#cal').onclick = () => {
        const open = box.style.display === 'none';
        box.style.display = open ? '' : 'none';
        if (open && !mc) mc = mountMini(box, {
          job, ym: (days[0] || jobSpan(job)?.[0] || today()).slice(0, 7),
          color: () => shootC, range: () => [null, null],
          sel: d => days.includes(d),
          disabled: isC ? null : d => !isShootDay(job, d) && !days.includes(d), disabledMsg: 'Gear can only go on shoot days.',
          hint: () => isC ? 'Tap the days they’re on. Tap again to remove.' : 'Shoot days only. It goes on that day’s checklist.',
          pick: d => { days = days.includes(d) ? days.filter(x => x !== d) : [...days, d]; el.querySelector('#dchips').innerHTML = dayChips(); },
        });
      };
      let bsel = item ? [...(item.boards || [])] : [];
      el.querySelectorAll('#brow [data-b]').forEach(c => c.onclick = () => { const id = c.dataset.b; bsel = bsel.includes(id) ? bsel.filter(x => x !== id) : [...bsel, id]; c.classList.toggle('on', bsel.includes(id)); });
      el.querySelector('#sv').onclick = () => {
        const name = el.querySelector('#nm').value.trim();
        if (!name) { el.querySelector('#err').textContent = isC ? 'Add a name.' : 'Name the item.'; return; }
        const rec = item || { id: uid() };
        rec.name = name; rec.note = el.querySelector('#nt').value.trim(); rec.days = [...days].sort();
        if (isC) { rec.phone = el.querySelector('#ph').value.trim(); rec.email = el.querySelector('#em').value.trim(); }
        else delete rec.qty;
        if (isC) { rec.tags = [...tgs]; delete rec.tag; } else if (tg) rec.tag = tg; else delete rec.tag;
        rec.boards = (job.boards || []).filter(b => bsel.includes(b.id)).map(b => b.id);
        if (!item) listRef(job, path).push(rec);
        save(); closeSheet(); rerender();
      };
      if (item) el.querySelector('#del').onclick = () => {
        const arr = listRef(job, path), i = arr.indexOf(item);
        arr.splice(i, 1); save(); closeSheet(); rerender();
        toast('Deleted', () => { arr.splice(i, 0, item); save(); rerender(); });
      };
      if (!item) setTimeout(() => el.querySelector('#nm').focus(), 250);
    });
  }
  const calBtn = (job, on, act, kind, id) => {
    const c = colorOf(job, 'shoot');
    return `<button class="calb ${on ? 'on' : ''}" data-act="${act}" data-kind="${kind}" data-id="${id}" ${on ? `style="background:${tint(c)};color:${deep(c)}"` : ''} aria-label="${on ? 'Days' : 'Add to calendar'}">${ICON.calendar}</button>`;
  };
  const dayNameShort = (job, d) => { const t = labelsOf(job, d); return t.length ? `${fmtShort(d)} · ${t[0]}` : fmtDay(d); };

  const isShootDay = (job, s) => { const p = phaseAt(job, s); return !!p && p.type === 'shoot'; };
  const onDay = (job, kind, s) => kind === 'gear' && !isShootDay(job, s) ? [] : listRef(job, `ws|job|${kind}`).filter(i => (i.days || []).includes(s));
  // everything to tick off on a day: manual checklist + attached gear + attached folder assets
  function dayChecklist(job, s) {
    const manual = (job.days && job.days[s] && job.days[s].checklist) || [];
    const auto = [...onDay(job, 'gear', s), ...onDay(job, 'assets', s)].map(i => ({ done: !!(i.checked && i.checked[s]) }));
    return [...manual, ...auto];
  }
  // Checklist tags: shared by name across Gear, Assets and Others
  const ckName = (job, kind, it) => kind === 'others' ? (it.ctag || '') : curTagNameFolder(job, kind, it.tag);
  function ckAllNames(job) {
    const out = [];
    const add = n => { if (n && !out.some(x => x.toLowerCase() === n.toLowerCase())) out.push(n); };
    folderTagsFor(job, 'gear').forEach(t => add(t.name)); folderTagsFor(job, 'assets').forEach(t => add(t.name));
    Object.values(job.days || {}).forEach(b => (b.checklist || []).forEach(i => add(i.ctag)));
    return out;
  }
  // tags are matched without caring about capitals, so "Prop" and "PROP" are the same tag
  const sameName = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();
  function addTagDays(p, t, days) {
    if (t.whole) return;
    const cur = t.days && t.days.length ? t.days : (() => { const out = []; const [a, b] = tagSpan(p, t); for (let d = a; d <= b; d = addDays(d, 1)) out.push(d); return out; })();
    t.days = [...new Set([...cur, ...days])].sort(); t.start = t.days[0]; t.end = t.days[t.days.length - 1];
  }
  function poolIdByName(job, kind, name) {
    const pool = folderTagsFor(job, kind);
    let t = pool.find(x => x.name.toLowerCase() === name.toLowerCase());
    if (!t) { t = { id: uid(), name }; pool.push(t); }
    return t.id;
  }
  const ckSel = {}, teamSel = {}, sbSel = {};
  const ckTagPill = (job, kind, it) => {
    const n = ckName(job, kind, it);
    const to = kind !== 'others' ? folderTagsFor(job, kind).find(x => x.id === it.tag) : null;
    if (to && tagIco(to)) return `<button class="itag ib icon-only" data-act="ck-tag" data-kind="${kind}" data-id="${it.id}">${tagFace(to)}</button>`;
    return n ? `<button class="itag ib" data-act="ck-tag" data-kind="${kind}" data-id="${it.id}">${ICON.tag}<span class="tgn">${esc(n)}</span></button>`
      : `<button class="ibtn" data-act="ck-tag" data-kind="${kind}" data-id="${it.id}" aria-label="Tag">${ICON.tag}</button>`;
  };
  function othersBlock(job, s, sel) {
    const path = `day|${s}|checklist`, arr = listRef(job, path);
    const shown = sel ? arr.filter(i => (i.ctag || '').toLowerCase() === sel.toLowerCase()) : arr;
    const items = shown.map(i => `<li class="item ${i.done ? 'done' : ''}" data-act="toggle" data-long="item" data-path="${esc(path)}" data-id="${i.id}"><span class="mark check"><span>${ICON.check}</span></span>
      <span class="txt" data-act="item-card" data-path="${esc(path)}" data-id="${i.id}">${esc(i.text)}</span>
      <span class="iacts">${ckTagPill(job, 'others', i)}${(() => { const c = colorOf(job, 'shoot'), multi = Object.entries(job.days || {}).some(([d, b]) => d !== s && (b.checklist || []).some(x => x.text === i.text)); return `<button class="calb ${multi ? 'on' : ''}" data-act="ck-days" data-id="${i.id}" ${multi ? `style="background:${tint(c)};color:${deep(c)}"` : ''} aria-label="Days">${ICON.calendar}</button>`; })()}<button class="ibtn" data-act="item-del" data-path="${esc(path)}" data-id="${i.id}" aria-label="Delete">${ICON.close}</button></span></li>`).join('');
    return `<section class="panel"><div class="panel-h"><h5>Others</h5></div>
      <ul class="list">${items || '<li class="empty-list">Call sheet, permits, batteries…</li>'}</ul>
      <form class="add-row" data-path="${esc(path)}" autocomplete="off"><input placeholder="Add a checklist item" enterkeyhint="done"><button type="submit" aria-label="Add">${ICON.plus}</button></form></section>`;
  }
  function ckTagSheet(job, s, kind, it) {
    if (!it) return;
    let sel = ckName(job, kind, it) || '', cat = kind;
    const chips = () => ['', ...ckAllNames(job)].map(n => `<button type="button" class="chip ${sel === n ? 'on' : ''}" data-n="${esc(n)}">${n ? esc(n) : 'No tag'}</button>`).join('')
      + `<button type="button" class="chip add-chip" id="nt">${ICON.plus}Tag</button>`;
    const cats = () => [['gear', 'Gear'], ['assets', 'Assets'], ['others', 'Others']].map(([k, l]) => `<button type="button" data-c="${k}" class="${cat === k ? 'on' : ''}">${l}</button>`).join('');
    sheet(`<h2 class="sh-title">Tag</h2><p class="sh-sub">${esc(it.name || it.text || '')}</p>
      <div class="chips" id="tc">${chips()}</div>
      <div class="add-row" id="tn" style="display:none;margin-top:8px"><input placeholder="New tag, e.g. Lighting" maxlength="14" enterkeyhint="done"><button type="button" aria-label="Add">${ICON.plus}</button></div>
      ${kind === 'others' ? `<label class="f">Category</label><div class="seg" id="cat">${cats()}</div>
        <p class="muted small" style="margin:6px 2px 0">Gear and Assets live in the job folder, so you can add them to other days too.</p>` : ''}
      <button class="btn primary block" id="sv">Save</button>`, el => {
      const bind = () => {
        el.querySelectorAll('#tc [data-n]').forEach(c => c.onclick = () => { sel = c.dataset.n; el.querySelector('#tc').innerHTML = chips(); bind(); });
        el.querySelector('#nt').onclick = () => { const n = el.querySelector('#tn'); n.style.display = ''; n.querySelector('input').focus(); };
      };
      bind();
      const tn = el.querySelector('#tn'), tin = tn.querySelector('input');
      const addNew = () => { const v = tin.value.trim(); if (!v) return; sel = v; tin.value = ''; tn.style.display = 'none'; el.querySelector('#tc').innerHTML = chips() .replace('</button><button type="button" class="chip add-chip"', `</button><button type="button" class="chip on" data-n="${esc(v)}">${esc(v)}</button><button type="button" class="chip add-chip"`); bind(); };
      tn.querySelector('button').onclick = addNew;
      tin.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addNew(); } });
      el.querySelectorAll('#cat button').forEach(b => b.onclick = () => { cat = b.dataset.c; el.querySelectorAll('#cat button').forEach(x => x.classList.toggle('on', x === b)); });
      el.querySelector('#sv').onclick = () => {
        if (kind !== 'others') {
          if (sel) it.tag = poolIdByName(job, kind, sel); else delete it.tag;
        } else if (cat === 'others') {
          if (sel) it.ctag = sel; else delete it.ctag;
        } else {
          if (cat === 'gear' && !isShootDay(job, s)) { toast('Gear can only go on shoot days.'); return; }
          const rec = { id: uid(), name: it.text, days: [s], checked: it.done ? { [s]: true } : {} };
          if (cat === 'assets') rec.url = '';
          if (sel) rec.tag = poolIdByName(job, cat, sel);
          listRef(job, `ws|job|${cat}`).push(rec);
          const arr = listRef(job, `day|${s}|checklist`); arr.splice(arr.indexOf(it), 1);
          toast(`Moved to ${cat === 'gear' ? 'Gear' : 'Assets'}`);
        }
        save(); closeSheet(); rerender();
      };
    });
  }
  // Others item on more days: copies it to each picked day's checklist (same text = same item)
  function ckDaysSheet(job, s, it) {
    if (!it) return;
    const has = d => ((job.days && job.days[d] && job.days[d].checklist) || []).some(x => x.text === it.text);
    const start = Object.keys(job.days || {}).filter(has);
    let days = [...start];
    sheet(`<h2 class="sh-title">${esc(it.text)}</h2><p class="sh-sub">Tap the days it should be on the checklist.</p><div class="mini" id="dm"></div>
      <button class="btn primary block" id="sv">Save days</button>`, el => {
      mountMini(el.querySelector('#dm'), { job, ym: s.slice(0, 7), color: () => colorOf(job, 'shoot'), range: () => [null, null],
        sel: d => days.includes(d), pick: d => { days = days.includes(d) ? days.filter(x => x !== d) : [...days, d]; } });
      el.querySelector('#sv').onclick = () => {
        days.filter(d => !start.includes(d)).forEach(d => listRef(job, `day|${d}|checklist`).push({ id: uid(), text: it.text, done: false, ...(it.ctag ? { ctag: it.ctag } : {}) }));
        start.filter(d => !days.includes(d)).forEach(d => { const a = listRef(job, `day|${d}|checklist`); for (let i = a.length - 1; i >= 0; i--) if (a[i].text === it.text) a.splice(i, 1); });
        save(); closeSheet(); rerender();
      };
    });
  }

  function autoChecklist(job, s, sel) {
    const block = (kind, title) => {
      const arr = onDay(job, kind, s).filter(i => !sel || ckName(job, kind, i).toLowerCase() === sel.toLowerCase());
      if (!arr.length) return '';
      const done = arr.filter(i => i.checked && i.checked[s]).length;
      const lp = `ck|${kind}|${s}`;
      return `<section class="panel"><div class="panel-h"><h5>${title}<button class="h-add" data-act="attach" data-kinds="gear,assets" aria-label="Add gear or assets from job folder">${ICON.plus}</button></h5><span class="muted small ckn">${done}/${arr.length}</span>${listTools(lp, arr.map(i => i.id))}</div><ul class="list">${arr.map(i => {
        const on = !!(i.checked && i.checked[s]);
        const sub = '';
        return `<li class="item ${on ? 'done' : ''} ${selCls(lp, i.id)}" data-act="auto-toggle" data-kind="${kind}" data-selrow="${lp}" data-id="${i.id}">${LSEL.path === lp ? '<span class="selc"></span>' : `<span class="mark check"><span>${ICON.check}</span></span>`}
          <span class="txt nm" ${LSEL.path === lp ? '' : `data-act="auto-info" data-kind="${kind}" data-id="${i.id}"`}>${esc(i.name)}${sub ? ` <span class="itag">${sub}</span>` : ''}</span>
          <span class="iacts">${ckTagPill(job, kind, i)}${calBtn(job, true, 'auto-days', kind, i.id)}<button class="ibtn" data-act="auto-edit" data-kind="${kind}" data-id="${i.id}" aria-label="Edit">${ICON.edit}</button><button class="ibtn" data-act="detach" data-kind="${kind}" data-id="${i.id}" aria-label="Remove from this day">${ICON.close}</button></span></li>`;
      }).join('')}</ul></section>`;
    };
    return block('gear', 'Gear') + block('assets', 'Assets');
  }

  const ctagLine = (job, it) => {
    const tobs = tagIds(it).map(id => folderTagsFor(job, 'contacts').find(x => x.id === id)).filter(Boolean).sort((x, y) => x.name.localeCompare(y.name));
    const ic = tobs.length && tobs.every(tagIco);
    return `<button class="itag ib ctl ${ic ? 'icon-only' : ''}" data-act="item-tag" data-path="ws|job|contacts" data-id="${it.id}">${ic ? '' : ICON.tag}${tobs.length ? tobs.map(tagFace).join('<span class="tsep">·</span>') : '<span class="tgn">Add tag</span>'}</button>`;
  };
  const ftagChips = (job, kind, it) => tagIds(it).map(id => folderTagsFor(job, kind).find(x => x.id === id)).filter(Boolean).sort((x, y) => x.name.localeCompare(y.name)).map(t => `<span class="itag ${tagIco(t) ? 'icon-only' : ''}">${tagFace(t)}</span>`).join('');
  function daysEditSheet(job, kind, it) {
    if (!it) return;
    let days = [...(it.days || [])];
    const shootC = colorOf(job, 'shoot');
    sheet(`<h2 class="sh-title">${esc(it.name)}</h2><p class="sh-sub">Tap the days it's needed. Tap again to remove.</p><div class="mini" id="dm"></div>
      <button class="btn primary block" id="sv">Save days</button>`, el => {
      mountMini(el.querySelector('#dm'), { job, ym: (CUR.date || days[0] || today()).slice(0, 7), color: () => shootC, range: () => [null, null],
        sel: d => days.includes(d), pick: d => { days = days.includes(d) ? days.filter(x => x !== d) : [...days, d]; },
        disabled: kind === 'gear' ? d => !isShootDay(job, d) && !days.includes(d) : null, disabledMsg: 'Gear can only go on shoot days.' });
      el.querySelector('#sv').onclick = () => { it.days = days.sort(); save(); closeSheet(); rerender(); };
    });
  }
  // × on a day: just this day, or out of the job entirely
  function removeSheet(job, kind, it, s) {
    sheet(`<h2 class="sh-title">Remove ${esc(it.name)}?</h2>
      <div class="row-btns"><button class="btn" id="day">${ICON.calendar}From this day</button><button class="btn danger" id="job">${ICON.trash}From job</button></div>
      <p class="muted small" style="margin:8px 2px 0">"From job" deletes it from the job folder and every day.</p>
      <button class="btn ghost block" id="no">Cancel</button>`, el => {
      el.querySelector('#day').onclick = () => {
        it.days = (it.days || []).filter(x => x !== s); if (it.checked) delete it.checked[s];
        save(); closeSheet(); rerender();
        toast('Removed from this day', () => { it.days = [...it.days, s].sort(); save(); rerender(); });
      };
      el.querySelector('#job').onclick = () => {
        const arr = listRef(job, `ws|job|${kind}`), i = arr.indexOf(it);
        arr.splice(i, 1); save(); closeSheet(); rerender();
        toast('Deleted from job', () => { arr.splice(i, 0, it); save(); rerender(); });
      };
      el.querySelector('#no').onclick = closeSheet;
    });
  }

  // Crew tab on a day: people attached to it
  function crewBlock(job, s, sel) {
    const tags = folderTagsFor(job, 'contacts').filter(t => !sel || t.id === sel);
    const people = onDay(job, 'contacts', s).filter(c => !sel || tagIds(c).includes(sel));
    const line = it => `<li class="frow2" data-act="crew-card" data-id="${it.id}">
      <span class="av" ${avStyle(job, it)}>${initials(it.name)}</span>
      <span class="fb"><span class="ft">${esc(it.name)}</span>${it.phone ? `<span class="fn">${esc(it.phone)}</span>` : ''}${ctagLine(job, it)}</span>
      <span class="iacts">${it.phone ? `<a class="ibtn tel" href="tel:${esc(it.phone)}" aria-label="Call">${ICON.phone}</a>` : ''}
      ${calBtn(job, true, 'auto-days', 'contacts', it.id)}
      <button class="ibtn" data-act="crew-edit" data-kind="contacts" data-id="${it.id}" aria-label="Edit">${ICON.edit}</button>
      <button class="ibtn" data-act="detach" data-kind="contacts" data-id="${it.id}" aria-label="Remove from this day">${ICON.close}</button></span></li>`;
    const groups = [...tags.map(t => [t.name, people.filter(c => tagIds(c).includes(t.id))]), ['Other', people.filter(c => !tagIds(c).some(id => tags.some(t => t.id === id)))]].filter(g => g[1].length);
    return groups.map(([name, list]) => `<section class="panel"><div class="panel-h"><h5>${esc(name)}</h5><span class="muted small">${list.length}</span></div><ul class="list">${list.map(line).join('')}</ul></section>`).join('')
      + `<button class="btn add-phase" data-act="attach" data-kinds="contacts" style="margin-top:0">${ICON.plus}Add team member</button>`;
  }
  const curTagNameFolder = (job, kind, id) => { const t = folderTagsFor(job, kind).find(x => x.id === id); return t ? t.name : ''; };
  function attachSheet(job, s, kinds = ['contacts', 'gear', 'assets']) {
    const people = kinds.includes('contacts') ? listRef(job, 'ws|job|contacts') : [];
    const kit = kinds.includes('gear') && isShootDay(job, s) ? listRef(job, 'ws|job|gear') : [];
    const docs = kinds.includes('assets') ? listRef(job, 'ws|job|assets') : [];
    const rowsFor = (arr, kind) => arr.map(it => {
      const on = (it.days || []).includes(s);
      return `<div class="trow"><button class="tpick" data-kind="${kind}" data-id="${it.id}"><span class="tk">${on ? ICON.check : ''}</span><span class="grow">${esc(it.name)} ${ftagChips(job, kind, it)}<small>${esc(kind === 'contacts' ? it.phone || '' : kind === 'gear' ? '' : domainOf(it.url || ''))}</small></span></button></div>`;
    }).join('');
    sheet(`<h2 class="sh-title">Add to ${fmtDay(s)}</h2>
      ${!people.length && !kit.length && !docs.length ? '<p class="sh-sub">Nothing in your job folder yet. Add contacts, gear or assets there first.</p>' : ''}
      ${people.length ? `<label class="f">Team</label><div class="tlist">${rowsFor(people, 'contacts')}</div>` : ''}
      ${kit.length ? `<label class="f">Gear</label><div class="tlist">${rowsFor(kit, 'gear')}</div>` : ''}
      ${docs.length ? `<label class="f">Assets</label><div class="tlist">${rowsFor(docs, 'assets')}</div>` : ''}
      <div class="row-btns" style="flex-wrap:wrap">
        ${kinds.includes('contacts') ? `<button class="btn" id="nc">${ICON.plus}New team member</button>` : ''}
        ${kinds.includes('gear') && isShootDay(job, s) ? `<button class="btn" id="ng">${ICON.plus}New gear</button>` : ''}
        ${kinds.includes('assets') ? `<button class="btn" id="na">${ICON.plus}New asset</button>` : ''}
      </div>
      <button class="btn primary block" id="done">Done</button>
      <button class="btn ghost block" id="fold">${ICON.folder2}Open job folder</button>`, el => {
      const nc = el.querySelector('#nc'), ng = el.querySelector('#ng'), na = el.querySelector('#na');
      if (nc) nc.onclick = () => folderItemSheet(job, 'contacts', null, { days: [s] });
      if (ng) ng.onclick = () => folderItemSheet(job, 'gear', null, { days: [s] });
      if (na) na.onclick = () => assetSheet('ws|job|assets', null, { days: [s] });
      el.querySelectorAll('.tpick').forEach(b => b.onclick = () => {
        const it = listRef(job, `ws|job|${b.dataset.kind}`).find(x => x.id === b.dataset.id);
        const d = (it.days ||= []);
        if (d.includes(s)) it.days = d.filter(x => x !== s); else { d.push(s); d.sort(); }
        b.querySelector('.tk').innerHTML = it.days.includes(s) ? ICON.check : '';
        save();
      });
      el.querySelector('#done').onclick = () => { closeSheet(); rerender(); };
      el.querySelector('#fold').onclick = () => { closeSheet(); go(`/job/${job.id}/assets`); };
    });
  }

  /* ---------- Job side menu ---------- */
  function jobMenu(job) {
    const n = boardsOf(job).length;
    sheet(`<div class="side-h"><div class="grow"><b>${esc(job.name)}</b>${job.client ? `<small>${esc(job.client)}</small>` : ''}</div>
        <button class="icon-btn" id="x" aria-label="Close">${ICON.close}</button></div>
      <button class="menu-item" id="hm">${ICON.home}<span class="grow">Home</span><small class="muted">All jobs</small></button>
      <button class="menu-item" id="yv">${ICON.yearcal}<span class="grow">Year view</span></button>
      <button class="menu-item" id="sb">${ICON.board}<span class="grow">Storyboards</span>${n ? `<span class="count">${n}</span>` : ''}</button>
      <button class="menu-item" id="as">${ICON.folder2}<span class="grow">Job folder</span>${gearMissing(job) ? ICON.bang : ''}</button>
      <button class="menu-item" id="ed">${ICON.edit}<span class="grow">Edit job</span></button>
      <button class="menu-item" id="ex">${ICON.exportUp}<span class="grow">Export job</span></button>
      ${settingsRows()}
      <button class="menu-item danger side-del" id="dj">${ICON.trash}<span class="grow">Delete job</span></button>`, el => {
      el.querySelector('#hm').onclick = () => { closeSheet(); go('/'); };
      el.querySelector('#dj').onclick = () => confirmSheet('Delete this job?', `"${job.name}" and everything in it (phases, notes, assets, storyboard) will be gone for good. Export it first if you might want it back.`, 'Delete job', () => {
        S.jobs = S.jobs.filter(j => j !== job); save(); go('/'); route(); toast('Job deleted');
      });
      el.querySelector('#x').onclick = closeSheet;
      el.querySelector('#sb').onclick = () => { closeSheet(); go(`/job/${job.id}/board`); };
      el.querySelector('#yv').onclick = () => { closeSheet(); yearSheet(job, +(viewMonth[job.id] || today().slice(0, 7)).slice(0, 4)); };
      el.querySelector('#ed').onclick = () => jobEditor(job);

      el.querySelector('#as').onclick = () => { closeSheet(); go(`/job/${job.id}/assets`); };
      el.querySelector('#ex').onclick = () => exportJob(job);
      bindSettings(el);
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
      <label class="f">Starts</label><input id="sm" type="month" value="${esc(draft.startMonth || today().slice(0, 7))}">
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
        const startMonth = /^\d{4}-\d{2}$/.test(el.querySelector('#sm').value) ? el.querySelector('#sm').value : today().slice(0, 7);
        if (isNew) {
          const j = { id: uid(), name, client, startMonth, kind: draft.kind, colors: draft.colors, phases: [], ws: {}, days: {}, created: Date.now() };
          viewMonth[j.id] = startMonth;
          S.jobs.push(j); save(); closeSheet(); go(`/job/${j.id}`);
        } else {
          if (startMonth !== job.startMonth) { viewMonth[job.id] = startMonth; calJump[job.id] = startMonth; }
          Object.assign(job, { name, client, startMonth, kind: draft.kind, colors: draft.colors });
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
    if (!span && job.startMonth) return job.startMonth;
    if (span && (t < span[0] || t > span[1])) return span[0].slice(0, 7);
    return t.slice(0, 7);
  }
  function shiftMonth(ym, n) {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + n, 1);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  }
  const calJump = {}, seenCal = {};
  // the page scroller (a frame in the preview, the window in the app)
  const scroller = () => document.getElementById('vp');
  const scrollY0 = () => scroller() ? scroller().scrollTop : window.scrollY;
  const scrollToY = y => scroller() ? (scroller().scrollTop = y) : window.scrollTo(0, y);
  // day pages: once the tab buttons scroll away, a small "Tabs" button takes you back up to them
  const toTopCheck = () => {
    const btn = document.getElementById('totop'), grid = app.querySelector('.tabgrid');
    if (!btn) return;
    const ed = app.dataset.page === 'day' && !!SCHED_EDIT;
    const show = ed; // the tab tiles stay pinned at the top, so only shuffle mode's Done needs this
    if (btn.dataset.mode !== (ed ? 'done' : 'tabs')) {
      btn.dataset.mode = ed ? 'done' : 'tabs';
      btn.innerHTML = ed ? `${ICON.check}Done` : `${ICON.up}Tabs`;
      btn.classList.toggle('done', ed);
      btn.setAttribute('aria-label', ed ? 'Done moving blocks' : 'Back to the tabs');
    }
    btn.classList.toggle('on', !!show);
  };
  const bindToTop = () => {
    let btn = document.getElementById('totop');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'totop'; btn.className = 'totop'; btn.type = 'button'; btn.setAttribute('aria-label', 'Back to the tabs');
      btn.innerHTML = `${ICON.up}Tabs`;
      btn.onclick = () => {
        if (btn.dataset.mode === 'done') { SCHED_EDIT = null; SCHED_SEL = null; rerender(); return; }
        const sc = scroller() || window; sc.scrollTo({ top: 0, behavior: 'smooth' });
      };
      app.after(btn);
      (scroller() || window).addEventListener('scroll', toTopCheck, { passive: true });
    }
    toTopCheck();
  };
  function monthCells(job, ym) {
    const [y, m] = ym.split('-').map(Number);
    const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7; // Monday first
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
        if (p.type === 'deadline' && p.done) style = `background:${dlLight(job)};color:#fff`;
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
      if (dlOn) cls += ' dl';
      if (s === t) cls += ' today';
      // up to 3 lines; with 4+ items the 3rd line becomes "+N"
      const shown = lbls.length > 3 ? lbls.slice(0, 2) : lbls, more = lbls.length - shown.length;
      const dlSelf = p && TYPES[p.type].milestone && p.label ? p : null;
      const labelHtml = shown.map((l, k) => k === 0 && dlSelf
        ? `<span class="dltext self">${dlSelf.done ? ICON.checkSm : ICON.flagSolid}<em>${esc(l)}</em></span>`
        : k === 0 && dlOn
        ? `<span class="dltext" style="color:${dlOn.done ? dlLight(job) : colorOf(job, 'deadline')}">${dlOn.done ? ICON.checkSm : ICON.flagSolid}<em>${esc(l)}</em></span>`
        : `<span>${esc(l)}</span>`).join('') + (more ? `<span class="more">+${more}</span>` : '');
      cells.push(`<button class="${cls}" style="${style}" data-act="cell" data-long="day" data-d="${s}">${d}${dot}${bar}${lbls.length ? `<span class="ab2">${labelHtml}</span>` : ''}</button>`);
    }
    while (cells.length % 7) cells.push('<div class="cell blank"></div>');
    return cells.join('');
  }
  // months shown: the month before the first phase to the month after the last (or this month + 2)
  function calMonths(job) {
    const span = jobSpan(job), t = job.startMonth || today().slice(0, 7);
    let a = span ? shiftMonth(span[0].slice(0, 7), -1) : t, b = span ? shiftMonth(span[1].slice(0, 7), 1) : shiftMonth(t, 2);
    if (job.startMonth && job.startMonth < a) a = job.startMonth;
    const v = viewMonth[job.id];
    if (v && v < a) a = v;
    if (v && v > b) b = v;
    const out = [];
    for (let x = a; x <= b && out.length < 36; x = shiftMonth(x, 1)) out.push(x);
    return out;
  }
  function renderJob(job) {
    if (!viewMonth[job.id]) viewMonth[job.id] = defaultMonth(job);
    const months = calMonths(job);
    const legend = TYPE_ORDER.map(tp => `<span><i class="dot" style="background:${colorOf(job, tp)}"></i>${TYPES[tp].short}</span>`).join('');
    app.innerHTML = `
      ${jobBar(job, 'cal', 'home')}
      <div class="calstrip">
        <div class="legend">${legend}</div>
      </div>
      ${job.phases.length ? '' : '<p class="muted small cal-empty">No phases yet. Tap Add phase, or hold a day for quick options.</p>'}
      ${months.map(ym => { const [y, m] = ym.split('-').map(Number); return `<section class="msec" data-ym="${ym}">
        <h3 class="mhead">${MONTHS[m - 1]} ${y}</h3>
        <div class="dow">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}</div>
        <div class="grid">${monthCells(job, ym)}</div></section>`; }).join('')}
      <div style="height:90px"></div>
      <button class="fab" data-act="add-phase">${ICON.plus}<span>Add phase</span></button>`;

    ACT = {
      home: () => go('/'),
      cell: el => preview(job, el.dataset.d),
      phase: el => phaseEditor(job, job.phases.find(p => p.id === el.dataset.id)),
      'add-phase': () => phaseEditor(job, null, null),
      'job-menu': () => jobMenu(job),
      board: () => go(`/job/${job.id}/board`),
      jassets: () => go(`/job/${job.id}/assets`),
      year: () => yearSheet(job, +viewMonth[job.id].slice(0, 4)),
    };
    normalizeBoard(job);
    // pinned strip + month titles sit under the job bar
    const jb = app.querySelector('.jobbar'), strip = app.querySelector('.calstrip');
    const h1 = jb.getBoundingClientRect().height;
    strip.style.top = h1 + 'px';
    const h2 = h1 + strip.getBoundingClientRect().height;
    app.querySelectorAll('.mhead').forEach(hd => hd.style.top = h2 + 'px');
    // remember which month is on screen
    const onScroll = () => {
      let cur = months[0];
      app.querySelectorAll('.msec').forEach(sec => { if (sec.getBoundingClientRect().top - h2 < 120) cur = sec.dataset.ym; });
      viewMonth[job.id] = cur;
    };
    const tgt = scroller() || window;
    const onScroll2 = () => { if (!app.querySelector('.calstrip')) { tgt.removeEventListener('scroll', onScroll2); return; } onScroll(); };
    tgt.addEventListener('scroll', onScroll2, { passive: true });
    if (!seenCal[job.id]) { seenCal[job.id] = 1; if (!calJump[job.id]) calJump[job.id] = viewMonth[job.id]; }
    if (calJump[job.id]) {
      const ym = calJump[job.id]; delete calJump[job.id];
      requestAnimationFrame(() => {
        const sec = app.querySelector(`.msec[data-ym="${ym}"]`);
        if (sec) scrollToY(scrollY0() + sec.getBoundingClientRect().top - (scroller() ? scroller().getBoundingClientRect().top : 0) - h2 + 4);
      });
    }
  }

  // 12-month overview: dots on planned days, tap a month to jump there
  function yearSheet(job, year) {
    const t = today();
    const month = m => {
      const ym = `${year}-${pad(m + 1)}`;
      const off = (new Date(year, m, 1).getDay() + 6) % 7, dim = new Date(year, m + 1, 0).getDate();
      let cells = '';
      for (let i = 0; i < off; i++) cells += '<i></i>';
      for (let d = 1; d <= dim; d++) {
        const s = `${ym}-${pad(d)}`, p = phaseAt(job, s);
        cells += `<i class="${s === t ? 'td' : ''}">${p ? `<b style="background:${colorOf(job, p.type)}"></b>` : ''}</i>`;
      }
      return `<button class="ym" data-ym="${ym}"><span>${MONTHS[m].slice(0, 3)}</span><span class="yg">${cells}</span></button>`;
    };
    sheet(`<div class="yh"><button class="icon-btn" id="yp" aria-label="Previous year">${ICON.left}</button><h2 class="sh-title">${year}</h2><button class="icon-btn" id="yn" aria-label="Next year">${ICON.right}</button></div>
      <div class="yrs">${Array.from({ length: 12 }, (_, m) => month(m)).join('')}</div>`, el => {
      const swap = y => { year = y; el.querySelector('.yh .sh-title').textContent = y; el.querySelector('.yrs').innerHTML = Array.from({ length: 12 }, (_, m) => month(m)).join(''); bindM(); };
      el.querySelector('#yp').onclick = () => swap(year - 1);
      el.querySelector('#yn').onclick = () => swap(year + 1);
      const bindM = () => el.querySelectorAll('[data-ym]').forEach(b => b.onclick = () => { viewMonth[job.id] = b.dataset.ym; calJump[job.id] = b.dataset.ym; closeSheet(); if (location.hash === `#/job/${job.id}`) rerender(); else go(`/job/${job.id}`); });
      bindM();
    });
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
          if (o.disabled && o.disabled(s)) cls += ' dis';
          if (o.dot && o.dot(s)) cls += ' hasdot';
          if (o.sel && o.sel(s)) {
            cls += ' end';
            style = `background:${c};color:${textOn(c)}`;
          } else if (a && s >= a && s <= (b || a)) {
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
        box.querySelectorAll('.md').forEach(bt => bt.onclick = () => {
          if (o.disabled && o.disabled(bt.dataset.d)) { toast(o.disabledMsg || 'Not available on this day.'); return; }
          if (o.pick(bt.dataset.d) !== false) api.render();
        });
      },
    };
    api.render();
    return api;
  }

  /* ---------- Phase editor ---------- */
  function phaseEditor(job, ph, startDate, initType) {
    const isNew = !ph;
    let type = ph ? ph.type : (initType || 'pre');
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
      <details class="manual"><summary>Type dates instead</summary>
        <div class="two" id="dates">
          <div><label class="f">Start</label><input type="date" id="st" value="${ph ? ph.start : (startDate || '')}"></div>
          <div id="endWrap"><label class="f">End</label><input type="date" id="en" value="${ph ? ph.end : (startDate || '')}"></div>
        </div>
      </details>
      <div class="mini" id="mini"></div>

      <div id="lbWrap"><label class="f">Label</label><input id="lb" value="${esc(ph ? ph.label || '' : '')}"></div>
      <div id="sbWrap"><label class="f">Videos this shoot</label><div class="chips" id="sbc"></div></div>
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${isNew ? 'Add to calendar' : 'Save'}</button>
      ${isNew ? '' : `<button class="btn danger block" id="del">${ICON.trash}Delete phase</button>`}`, el => {
      let pickedB = ph ? [...(ph.boards || [])] : [];
      const paintB = () => {
        const bs = boardsOf(job), box = el.querySelector('#sbc');
        el.querySelector('#sbWrap').style.display = type === 'shoot' ? '' : 'none';
        box.innerHTML = bs.length ? bs.map(b => `<button type="button" class="chip sbch ${pickedB.includes(b.id) ? 'on' : ''}" data-b="${b.id}" style="--sc:${b.color}">${ICON.board}${esc(b.name)}</button>`).join('') : '<span class="muted small">Make storyboards first, then pick which videos this shoot covers.</span>';
        box.querySelectorAll('[data-b]').forEach(c => c.onclick = () => { const id = c.dataset.b; pickedB = pickedB.includes(id) ? pickedB.filter(x => x !== id) : [...pickedB, id]; paintB(); });
      };
      const sync = () => {
        paintB();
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
        const boards = type === 'shoot' ? pickedB : [];
        if (isNew) job.phases.push({ id: uid(), type, start: s, end: e, label, tags: [], boards });
        else Object.assign(ph, { type, start: s, end: e, label, boards });
        sortPhases(job); save();
        viewMonth[job.id] = s.slice(0, 7); calJump[job.id] = s.slice(0, 7);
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

  /* ---------- Long-press a day: quick actions ---------- */
  function dayQuick(job, s) {
    const dl = deadlineAt(job, s);
    sheet(`<h2 class="sh-title">${fmtLong(s)}</h2>
      <button class="menu-item" id="qd">${ICON.flag}<span class="grow">${dl ? 'Edit deadline' : 'Add deadline'}</span></button>
      <button class="menu-item" id="qt">${ICON.check}<span class="grow">Add to-do</span></button>
      <button class="menu-item" id="qc">${ICON.users}<span class="grow">Add team, gear or assets</span></button>
      <button class="menu-item" id="qp">${ICON.plus}<span class="grow">Add phase</span></button>`, el => {
      el.querySelector('#qc').onclick = () => attachSheet(job, s);
      el.querySelector('#qd').onclick = () => dl ? phaseEditor(job, dl) : quickDeadline(job, s);
      el.querySelector('#qt').onclick = () => { const p = phaseAt(job, s); dayTab[p ? p.type : 'none'] = 'notes'; closeSheet(); go(`/job/${job.id}/day/${s}`); };
      el.querySelector('#qp').onclick = () => phaseEditor(job, null, s);
    });
  }
  function quickDeadline(job, s) {
    sheet(`<h2 class="sh-title">Add deadline</h2><p class="sh-sub">${fmtLong(s)}</p>
      <input id="dv" maxlength="40" placeholder="e.g. Draft v1, Final edit">
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${ICON.flag}Add deadline</button>`, el => {
      const dv = el.querySelector('#dv');
      el.querySelector('#sv').onclick = () => {
        if (deadlineAt(job, s)) { el.querySelector('#err').textContent = 'This day already has a deadline.'; return; }
        job.phases.push({ id: uid(), type: 'deadline', start: s, end: s, label: dv.value.trim(), tags: [] });
        sortPhases(job); save(); closeSheet(); rerender();
      };
      dv.addEventListener('keydown', e => { if (e.key === 'Enter') el.querySelector('#sv').click(); });
      setTimeout(() => dv.focus(), 250);
    });
  }

  /* ---------- Date preview ---------- */
  function preview(job, s, opt = {}) {
    const p = phaseAt(job, s);
    const todos = listRef(job, `day|${s}|todo`);
    const openTodos = todos.filter(i => !i.done);
    const goMisc = () => { dayTab[p ? p.type : 'none'] = 'notes'; closeSheet(); go(`/job/${job.id}/day/${s}`); };
    if (!p) {
      const misc = hasMisc(job, s);
      sheet(`<div class="pv-head"><button class="pv-done" id="pvdone" aria-label="Done">${ICON.check}</button></div><h2 class="sh-title">${fmtLong(s)}</h2>
        ${misc ? (openTodos.length ? `<ul class="pv-list">${openTodos.slice(0, 4).map(i => `<li>${esc(i.text)}</li>`).join('')}</ul>` : '<p class="sh-sub">All to-dos done.</p>')
               : '<p class="sh-sub">Nothing planned for this day.</p>'}
        ${misc ? `<button class="btn primary block" id="misc">Open full day</button>
          <button class="btn block" id="add">${ICON.plus}Add phase</button>`
        : `<button class="btn primary block" id="add">${ICON.plus}Add phase</button>
          <button class="btn block" id="misc">${ICON.plus}Add to-do</button>`}`, el => {
        el.querySelector('#misc').onclick = goMisc;
        el.querySelector('#pvdone').onclick = closeSheet;
        el.querySelector('#add').onclick = () => phaseEditor(job, null, s);
      });
      return;
    }
    const T = TYPES[p.type], c = colorOf(job, p.type);
    const total = diffDays(p.start, p.end) + 1, n = diffDays(p.start, s) + 1;
    const pill = `<span class="pill phase-pill" style="background:${c};color:${textOn(c)}">${T.short}</span>${total > 1 ? `<span class="pv-dayn">Day ${n} of ${total}</span>` : ''}`;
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
    const prog = (label, arr, tabKey) => {
      if (!arr.length) return '';
      const left = open(arr).length, done = arr.length - left, pct = arr.length ? done / arr.length * 100 : 0;
      return `<div class="prog ${left ? '' : 'full'}" data-go="${tabKey}">${tabKey === 'notes' ? `<button class="pg-add" id="qadd" aria-label="Add a to-do">${ICON.plus}</button>` : ''}<div class="pg-h"><b>${label}</b><span>${done}/${arr.length}</span></div>
        <div class="pg-bar"><i style="width:${pct}%;background:${c}"></i></div>
        <small>${!arr.length ? 'Nothing added yet' : left ? `${left} left` : 'All done'}</small></div>`;
    };
    if (p.type === 'shoot') {
      const shots = listRef(job, `day|${s}|shotlist`), checks = dayChecklist(job, s), sched = listRef(job, `day|${s}|schedule`);
      const firstBlk = [...sched].sort((a, b) => (a.start || '').localeCompare(b.start || ''))[0];
      body = [prog('Shots', shots, 'shotlist'), prog('Checklist', checks, 'checklist'), prog('To-do', todos, 'notes')];
    } else if (T.milestone) {
      const notes = listRef(job, `ws|${p.id}|notes`);
      body = `
`;
      body = [body, prog('To-do', todos, 'notes')];
    } else {
      const notes = listRef(job, `ws|${p.id}|notes`), assets = listRef(job, `ws|${p.id}|assets`);
      const fromC = listRef(job, `ws|${p.id}|fromClient`);
      body = [prog('To-do', todos, 'notes'), prog('Feedback', fromC, 'clients'), `<p class="pv-first">${ICON.link}${assets.length ? `<b>${assets.length}</b> asset${assets.length > 1 ? 's' : ''} saved` : 'No assets yet'}</p>`];
    }
    {
      const pre = body.length === 2 && !body[0].startsWith('<div class="prog') ? body.shift() : '';
      const extra = body.length && body[body.length - 1].startsWith('<p') ? body.pop() : '';
      const cards = body.filter(Boolean);
      body = pre + (cards.length ? `<div class="progs">${cards.join('')}</div>` : '') + extra;
    }
    const dlTop = T.milestone ? p : deadlineAt(job, s);
    const dayTags = p.type === 'shoot' ? [] : labelsOf(job, s, p).slice(dlTop && (!T.milestone || p.label) ? 1 : 0);
    const sbDay = p.type === 'shoot' ? boardsOn(job, s) : [];
    sheet(`<div class="pv-head">${pill}<button class="icon-btn pv-edit" id="edit" aria-label="Edit phase">${ICON.edit}</button><button class="pv-done" id="pvdone" aria-label="Done">${ICON.check}</button></div>
      <div class="pv-title"><h2 class="sh-title pv-date" id="odate">${parse(s).toLocaleDateString('en-GB', { weekday: 'short' })} • ${parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</h2><button class="pv-open" id="open" hidden></button></div>
      ${dlTop || dayTags.length || sbDay.length ? `<div class="pv-tags">${dlTop ? `<button class="dl-pill" id="dlb" style="background:${dlTop.done ? dlLight(job) : colorOf(job, 'deadline')}">${dlTop.done ? ICON.checkSm : ICON.flag}${dlTop.label ? esc(dlTop.label) : 'Deadline'}</button>` : ''}${sbDay.map(b => `<button class="dl-pill sbp" data-b="${b.id}" style="--sbc:${b.color}">${ICON.board}${esc(b.name)}</button>`).join('')}${dayTags.map(t => { const tg = tagsOn(job, s, p).find(x => x.name === t); return `<span class="tchip static" ${tg ? `data-long="ptag" data-p="${p.id}" data-d="${s}" data-id="${tg.id}"` : ''}>${esc(t)}</span>`; }).join('')}</div>` : ''}
      ${!T.milestone && dayTags.length ? `<button class="tchip add sm" id="qtagbtn">${ICON.plus}Add tag</button>` : ''}
      ${!T.milestone && p.type !== 'shoot' ? `<form class="add-row pv-tagadd" id="qtag" autocomplete="off" ${dayTags.length ? 'style="display:none"' : ''}><span class="ti">${ICON.tag}</span><input placeholder="Add a tag for this day (optional)" maxlength="14" enterkeyhint="done"><button type="submit" aria-label="Add tag">${ICON.plus}</button></form>` : ''}
      ${body}
      ${(() => {
        const np = p.type === 'shoot' ? `day|${s}|notes` : `ws|${p.id}|notes`;
        const pins = listRef(job, np).filter(i => i.pinned);
        return pins.length ? `<div class="pv-pins">${pins.map(i => `<div class="pv-pin">${ICON.tack}<span>${esc(i.text)}</span></div>`).join('')}</div>` : '';
      })()}
      ${(() => {
        const sched = p.type === 'shoot' ? [...listRef(job, `day|${s}|schedule`)].filter(x => x.start).sort((a, b) => a.start.localeCompare(b.start)) : [];
        const np = onDay(job, 'contacts', s).length, ng = onDay(job, 'gear', s).length;
        const notesArr = p.type === 'shoot' ? listRef(job, `day|${s}|notes`) : listRef(job, `ws|${p.id}|notes`);
        const nn = notesArr.filter(i => !i.done).length;
        const st = [
          sched.length ? `<button class="pst" data-go="schedule">${ICON.clock}<b>${t12(sched[0].start)}</b></button>` : '',
          np ? `<button class="pst" data-go="crew">${ICON.users}<b>${np}</b></button>` : '',
          ng ? `<button class="pst" data-go="checklist">${ICON.box}<b>${ng}</b></button>` : '',
          nn ? `<button class="pst" data-go="notes">${ICON.notepad}<b>${nn}</b></button>` : '',
        ].filter(Boolean).join('');
        return st ? `<div class="pv-stats2">${st}</div>` : '';
      })()}
      ${!todos.length ? `<button class="tchip add sm pv-addtodo" id="misc">${ICON.plus}Add a to-do</button>` : ''}
      <form class="add-row pv-tagadd pv-qtodo" id="qtodo" autocomplete="off" style="display:none"><span class="ti">${ICON.check}</span><input placeholder="Add a to-do for this day" enterkeyhint="done"><button type="submit" aria-label="Add to-do">${ICON.plus}</button></form>
      <button class="pv-openfull" id="openb">Open day${ICON.right}</button>
`, el => {
      const qt = el.querySelector('#qtag'), qb = el.querySelector('#qtagbtn');
      if (qb) qb.onclick = () => { qb.style.display = 'none'; qt.style.display = ''; qt.querySelector('input').focus(); };
      if (qt) qt.onsubmit = e => {
        e.preventDefault();
        const v = qt.querySelector('input').value.trim();
        if (!v) return;
        const ex = (p.tags ||= []).find(x => sameName(x.name, v));
        if (ex) addTagDays(p, ex, [s]); else p.tags.push({ id: uid(), name: v, start: s, end: s, whole: false, days: [s] });
        save(); rerender(); preview(job, s);
      };
      el.querySelector('#open').onclick = () => { closeSheet(); go(`/job/${job.id}/day/${s}`); };
      { const od = el.querySelector('#odate'); if (od) od.onclick = () => el.querySelector('#open').click(); }
      { const ob = el.querySelector('#openb'); if (ob) ob.onclick = () => el.querySelector('#open').click(); }
      el._onUp = () => el.querySelector('#open').click();
      el.querySelectorAll('.pst[data-go]').forEach(b => b.onclick = () => { dayTab[p.type] = b.dataset.go; closeSheet(); go(`/job/${job.id}/day/${s}`); });
      if (dlTop) el.querySelector('#dlb').onclick = () => { dayTab[p.type] = 'deadline'; closeSheet(); go(`/job/${job.id}/day/${s}`); };
      el.querySelector('#edit').onclick = () => phaseEditor(job, p);
      const qf = el.querySelector('#qtodo');
      const openQ = e => { if (e) e.stopPropagation(); qf.style.display = ''; qf.querySelector('input').focus(); };
      const mb = el.querySelector('#misc'); if (mb) mb.onclick = () => openQ();
      const qa = el.querySelector('#qadd'); if (qa) qa.onclick = openQ;
      let dirty = false;
      const finish = () => { closeSheet(); if (dirty) rerender(); };
      el.querySelector('#pvdone').onclick = finish;
      sheetRoot.querySelector('.backdrop').onclick = finish;
      qf.onsubmit = e => {
        e.preventDefault();
        const inp = qf.querySelector('input'), v = inp.value.trim();
        if (!v) return;
        listRef(job, `day|${s}|todo`).push({ id: uid(), text: v, done: false });
        save(); dirty = true; inp.value = ''; inp.focus();
        // refresh just the To-do card
        const html = prog('To-do', todos, 'notes');
        const old = el.querySelector('.prog[data-go=notes]');
        if (old) old.outerHTML = html;
        else {
          let pr = el.querySelector('.progs');
          if (!pr) { pr = document.createElement('div'); pr.className = 'progs'; qf.parentNode.insertBefore(pr, qf); }
          pr.insertAdjacentHTML('beforeend', html);
        }
        const pill = el.querySelector('.pv-addtodo'); if (pill) pill.remove();
        const card = el.querySelector('.prog[data-go=notes]');
        card.onclick = () => { closeSheet(); dayTab[p.type] = 'notes'; go(`/job/${job.id}/day/${s}`); };
        card.querySelector('#qadd').onclick = openQ;
      };
      el.querySelectorAll('.sbp[data-b]').forEach(b => b.onclick = () => { closeSheet(); go(`/job/${job.id}/board/${b.dataset.b}`); });
      el.querySelectorAll('.prog[data-go]').forEach(b => b.onclick = () => { dayTab[p.type] = b.dataset.go; closeSheet(); go(`/job/${job.id}/day/${s}`); });
    });
  }

  /* =========================================================
     DAY VIEW
     ========================================================= */
  /* ---------- Stickies: titled note cards on the Notes tab ---------- */
  const STK_COLORS = [['#FFF1B5', 'Yellow'], ['#FDDCC8', 'Peach'], ['#F9D5DE', 'Pink'], ['#E6DBF5', 'Lilac'], ['#D6E6F5', 'Blue'], ['#D5EEDD', 'Mint'], ['#EFE6D6', 'Sand'], ['#FFFFFF', 'White']];
  const stkColor = st => st.color || STK_COLORS[0][0];
  // one text field: lines starting with a dash become bullet points, everything else stays as written
  const stickyText = st => st.fmt === 'bullet' ? noteLines(st.body || '').map(x => `• ${x}`).join('\n') : (st.body || '');
  // live bullets while typing: "- " at the start of a line turns into a bullet, Enter carries it on, Enter on an empty bullet ends the list
  function liveBullets(ta) {
    const lineAt = (v, pos) => { const a = v.lastIndexOf('\n', pos - 1) + 1; let b = v.indexOf('\n', pos); if (b < 0) b = v.length; return [a, b]; };
    ta.addEventListener('input', () => {
      const v = ta.value, pos = ta.selectionStart, [a] = lineAt(v, pos);
      if (/^[-*] $/.test(v.slice(a, a + 2)) && pos >= a + 2 && /^[-*] /.test(v.slice(a))) {
        ta.value = v.slice(0, a) + '• ' + v.slice(a + 2);
        ta.selectionStart = ta.selectionEnd = pos;
      }
    });
    ta.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
      const v = ta.value, pos = ta.selectionStart, [a, b] = lineAt(v, pos), line = v.slice(a, b);
      if (!/^• /.test(line)) return;
      e.preventDefault();
      if (!line.slice(2).trim()) {             // empty bullet: stop the list, leave a plain line
        ta.value = v.slice(0, a) + v.slice(b);
        ta.selectionStart = ta.selectionEnd = a;
      } else {
        ta.value = v.slice(0, pos) + '\n• ' + v.slice(pos);
        ta.selectionStart = ta.selectionEnd = pos + 3;
      }
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  const stickyBody = st => {
    const out = []; let ul = [];
    const flush = () => { if (ul.length) { out.push(`<ul class="stk-ul">${ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`); ul = []; } };
    stickyText(st).split('\n').forEach(line => {
      const m = line.match(/^\s*[-–—•]\s?(.*)$/);
      if (m) { if (m[1].trim()) ul.push(m[1].trim()); return; }
      flush();
      out.push(line.trim() ? `<p class="stk-p">${esc(line)}</p>` : '<p class="stk-gap"></p>');
    });
    flush();
    return out.join('');
  };
const tipsBtn = tips => `<button class="tips-b" data-act="tips" data-tips="${esc(tips.join('|'))}" aria-label="Tips">${ICON.bulb}</button>`;
  function stickyBlock(path) {
    const arr = listRef(CUR.job, path);
    return `<div class="stk-wrap">
      <div class="stk-h"><h5>Stickies</h5>${tipsBtn(['A sticky is a titled note for briefs, plans or anything longer', 'Tap a sticky to open it', 'Start a line with - to make a bullet list'])}<button class="stk-plus" data-act="stk-new" data-path="${esc(path)}" aria-label="Add a sticky">${ICON.plus}</button></div>
      ${arr.length ? `<div class="stk-grid">${arr.map(st => `<button class="stk-card" data-act="stk-open" data-path="${esc(path)}" data-id="${st.id}" style="--sc:${stkColor(st)}"><span class="stk-t">${esc(st.title || 'Untitled')}</span><span class="stk-b">${stickyBody(st)}</span></button>`).join('')}</div>`
        : `<p class="muted small stk-empty">Nothing here yet</p>`}</div>`;
  }
  // where a day's stickies live (same place as its notes)
  const stickyPathFor = (job, d) => { const p = phaseAt(job, d); return !p || p.type === 'shoot' ? `day|${d}|stickies` : `ws|${p.id}|stickies`; };
  // centred pop-up (not a drawer) to read a sticky; with several, arrows step through them
  function stickyPopup(path, id, ids, ctx) {
    const list = ids && ids.length ? ids : [id];
    const st = listRef(CUR.job, path).find(x => x.id === id); if (!st) return;
    const k = list.indexOf(id);
    closeModal();
    const m = document.createElement('div'); m.className = 'modal-root'; m.id = 'modal-root';
    m.innerHTML = `<div class="modal-bg"></div><div class="stk-shadow"><div class="modal stk-modal" role="dialog" aria-label="${esc(st.title || 'Sticky')}" style="--sc:${stkColor(st)}">
      <div class="modal-h"><h2>${esc(st.title || 'Untitled')}</h2><button class="icon-btn" id="me" aria-label="Edit sticky">${ICON.edit}</button><button class="icon-btn" id="mx" aria-label="Close">${ICON.close}</button></div>
      <div class="modal-b">${stickyBody(st)}</div></div>
      ${list.length > 1 || (ctx && ctx.onAdd) ? `<div class="stk-foot">${list.length > 1 ? `<div class="stk-nav"><button class="icon-btn" id="mp" ${k > 0 ? '' : 'disabled'} aria-label="Previous sticky">${ICON.left}</button><span>${k + 1}/${list.length}</span><button class="icon-btn" id="mn" ${k < list.length - 1 ? '' : 'disabled'} aria-label="Next sticky">${ICON.right}</button></div>` : ''}${ctx && ctx.onAdd ? `<button class="stk-addb" id="madd" aria-label="Pick stickies for this block">${ICON.plus}</button>` : ''}</div>` : ''}</div>`;
    sheetRoot.after(m);
    m.querySelector('.modal-bg').onclick = closeModal; m.querySelector('#mx').onclick = closeModal;
    m.querySelector('#me').onclick = () => { closeModal(); stickySheet(path, id); };
    const mp = m.querySelector('#mp'), mn = m.querySelector('#mn');
    if (mp) mp.onclick = () => { if (k > 0) stickyPopup(path, list[k - 1], list, ctx); };
    if (mn) mn.onclick = () => { if (k < list.length - 1) stickyPopup(path, list[k + 1], list, ctx); };
    const ma = m.querySelector('#madd'); if (ma) ma.onclick = () => ctx.onAdd();
    if (list.length > 1) m.querySelector('.stk-shadow').style.animation = 'none';
  }
  // small sticky-style pop-up: pick / unpick stickies (titles only, 2 per row), tiny Done inside
  function stickyPicker(path, chosen, onDone) {
    const all = listRef(CUR.job, path);
    let sel = [...chosen];
    closeModal();
    const m = document.createElement('div'); m.className = 'modal-root'; m.id = 'modal-root';
    const paint = () => all.map(t => `<button type="button" class="spk ${sel.includes(t.id) ? 'on' : ''}" data-id="${t.id}" style="--sc:${stkColor(t)}">${sel.includes(t.id) ? ICON.check : ''}<span>${esc(t.title || 'Untitled')}</span></button>`).join('');
    m.innerHTML = `<div class="modal-bg"></div><div class="stk-shadow"><div class="stk-pick" role="dialog" aria-label="Pick stickies">
      <div class="spk-h">Stickies for this block</div>
      ${all.length ? `<div class="spk-grid">${paint()}</div>` : `<p class="muted small" style="margin:4px 0 8px">No stickies on this day yet. Add them in the Notes tab.</p>`}
      <div class="spk-f"><button type="button" class="spk-done" id="pd">Done</button></div></div></div>`;
    sheetRoot.after(m);
    const grid = m.querySelector('.spk-grid');
    const bind = () => grid && grid.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { const id = b.dataset.id; sel = sel.includes(id) ? sel.filter(x => x !== id) : [...sel, id]; grid.innerHTML = paint(); bind(); });
    bind();
    m.querySelector('.modal-bg').onclick = () => { closeModal(); onDone(sel); };
    m.querySelector('#pd').onclick = () => { closeModal(); onDone(sel); };
  }
  // a storyboard as a pop card over the day page: scenes with ticks, picture and edit buttons
  function boardPopup(job, b) {
    closeModal();
    const shootC = colorOf(job, 'shoot');
    const rows = () => b.frames.map((f, k) => {
      const item = linkedItem(job, f), done = item && item.done;
      return `<li class="frow ${done ? 'shot' : ''}" data-f="${f.id}">
        <span class="no ${done ? 'ok' : ''}">${done ? ICON.check : k + 1}</span>
        <span class="fb"><span class="ft">${esc(f.title || 'Untitled scene')}</span></span>
        <span class="iacts sacts">
          <button class="ibtn ${f.img ? 'picon' : ''}" data-pic="${f.id}" aria-label="${f.img ? 'Picture' : 'Add a picture'}" ${f.img ? `style="background:${tint(b.color)};color:${deep(b.color)}"` : ''}>${ICON.image}</button>
          <button class="ibtn" data-ed="${f.id}" aria-label="Edit scene">${ICON.edit}</button>
        </span></li>`;
    }).join('');
    const m = document.createElement('div'); m.className = 'modal-root'; m.id = 'modal-root';
    m.innerHTML = `<div class="modal-bg"></div><div class="modal sb-modal" role="dialog" aria-label="${esc(b.name)}">
      <div class="modal-h"><h2><i class="dot hdot" style="background:${b.color}"></i>${esc(b.name)}</h2><button class="icon-btn" id="mo" aria-label="Open storyboard">${ICON.right}</button><button class="icon-btn" id="mx" aria-label="Close">${ICON.close}</button></div>
      <div class="modal-b">${b.frames.length ? `<ul class="frows sbl sbp-list">${rows()}</ul>` : '<p class="muted">No scenes yet</p>'}</div>
      <input type="file" id="bpf" accept="image/*" hidden></div>`;
    sheetRoot.after(m);
    const byF = id => b.frames.find(f => f.id === id);
    let picFor = null; const pf = m.querySelector('#bpf');
    pf.onchange = () => { const fl = pf.files[0]; pf.value = ''; if (fl && picFor) compressImage(fl).then(d => { picFor.img = d; save(); boardPopup(job, b); }).catch(() => toast("Couldn't read that image.")); };
    m.querySelector('.modal-bg').onclick = closeModal; m.querySelector('#mx').onclick = closeModal;
    m.querySelector('#mo').onclick = () => { closeModal(); go(`/job/${job.id}/board/${b.id}`); };
    m.querySelectorAll('[data-pic]').forEach(x => x.onclick = e => { e.stopPropagation(); const f = byF(x.dataset.pic); if (f.img) frameCard(job, b, f, () => boardPopup(job, b)); else { picFor = f; pf.click(); } });
    m.querySelectorAll('[data-ed]').forEach(x => x.onclick = e => { e.stopPropagation(); closeModal(); frameSheet(job, b, byF(x.dataset.ed)); });
    m.querySelectorAll('[data-f]').forEach(x => x.onclick = () => frameCard(job, b, byF(x.dataset.f), () => boardPopup(job, b)));
  }
  function closeModal() { const m = document.getElementById('modal-root'); if (m) m.remove(); }
  function stickySheet(path, id) {
    const arr = listRef(CUR.job, path), st = id ? arr.find(x => x.id === id) : null;
    let col = st ? stkColor(st) : STK_COLORS[0][0];
    sheet(`<h2 class="sh-title">${st ? 'Edit sticky' : 'New sticky'}</h2>
      <label class="f">Title</label><div class="stk-trow"><input id="stt" maxlength="60" placeholder="e.g. Talent briefing, Lens plan" value="${esc(st ? st.title || '' : '')}"><button type="button" class="stk-sw" id="stsw" aria-label="Sticky colour" style="background:${col}"></button></div>
      <div class="stk-cols" id="stcols" style="display:none">${STK_COLORS.map(([c, n]) => `<button type="button" class="stk-c ${c === col ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="${n}"></button>`).join('')}</div>
      <label class="f">Note</label><textarea id="stbody" rows="8" placeholder="Write anything. Type a dash and a space to start bullet points.">${esc(st ? stickyText(st) : '')}</textarea>
      <button class="btn primary block" id="sv">${st ? 'Save' : 'Add sticky'}</button>
      ${st ? `<button class="btn danger block" id="del">${ICON.trash}Delete sticky</button>` : ''}`, el => {
      const tx = el.querySelector('#stbody');
      liveBullets(tx);
      const sw = el.querySelector('#stsw'), cols = el.querySelector('#stcols');
      sw.onclick = () => { cols.style.display = cols.style.display === 'none' ? '' : 'none'; };
      cols.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = b.dataset.c; sw.style.background = col; cols.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); cols.style.display = 'none'; });
      el.querySelector('#sv').onclick = () => {
        const title = el.querySelector('#stt').value.trim();
        const body = tx.value.replace(/\s+$/, '');
        if (!title && !body) { toast('Give the sticky a title or some text.'); return; }
        const o = st || { id: uid() };
        Object.assign(o, { title, body, color: col }); delete o.fmt;
        if (!st) arr.unshift(o);
        save(); closeSheet(); rerender();
      };
      if (st) el.querySelector('#del').onclick = () => confirmSheet('Delete this sticky?', "This can't be undone.", 'Delete', () => { arr.splice(arr.indexOf(st), 1); save(); rerender(); });
    });
  }
  function listBlock(path, opts = {}) {
    const job = CUR.job;
    let arr = listRef(job, path);
    if (opts.filter) arr = arr.filter(opts.filter);
    if (opts.order) arr = [...arr].sort((a, b) => opts.order(a) - opts.order(b));
    const [scope, , field] = path.split('|');
    const hideKey = `${scope}|${field}`;
    const hide = !!S.ui.hide[hideKey];
    const pool = CUR.tag ? arr.filter(i => tagIds(i).includes(CUR.tag)) : arr;
    const doneCount = pool.filter(i => i.done).length;
    const style = opts.style || 'bullet';
    const shown = hide ? pool.filter(i => !i.done) : pool;
    const items = shown.map(i => {
      const num = arr.indexOf(i) + 1;
      const mark = style === 'check' ? `<span class="mark check"><span>${ICON.check}</span></span>`
        : style === 'num' ? `<span class="mark num">${num}</span>` : '<span class="mark bullet"></span>';
      const fr = i.sb && allFrames(job).find(x => x.id === i.sb);
      const thumb = fr && fr.img ? `<img class="thumb" src="${fr.img}" alt="">` : '';
      const stp = fr && /\|shotlist$/.test(path) ? sceneTagPills(job, fr) : '';
      return `<li class="item ${i.done ? 'done' : ''} ${selCls(path, i.id)}" data-act="toggle" data-long="item" data-selrow="${esc(path)}" data-path="${esc(path)}" data-id="${i.id}">${LSEL.path === path ? '<span class="selc"></span>' : mark}<span class="txt" ${LSEL.path === path ? '' : i.sb && /\|shotlist$/.test(path) ? `data-act="shot-info" data-id="${i.sb}"` : style === 'check' && !/\|todo$/.test(path) ? `data-act="item-card" data-path="${esc(path)}" data-id="${i.id}"` : ''}>${esc(i.text)}${i.from && /\|todo$/.test(path) ? `<small class="from">From ${fmtDot(i.from)}</small>` : ''}${stp ? `<span class="stp">${stp}</span>` : ''}</span>${thumb}${itemActs(path, i)}</li>`;
    }).join('');
    const toggle = doneCount ? `<button class="hide-btn ibtn" data-act="hide" data-k="${hideKey}" aria-label="${hide ? `Show ${doneCount} done` : 'Hide done'}" title="${hide ? `Show ${doneCount} done` : 'Hide done'}">${hide ? ICON.eye : ICON.eyeOff}</button>` : '';
    return `<section class="panel">
      <div class="panel-h"><h5>${opts.color ? `<i class="dot" style="background:${opts.color}"></i>` : ''}${esc(opts.title || '')}${opts.tips ? tipsBtn(opts.tips) : ''}</h5>${LSEL.path === path ? '' : toggle}${listTools(path, shown.map(i => i.id))}</div>
      <ul class="list">${items || `<li class="empty-list">${esc(opts.empty || 'Nothing here yet')}</li>`}</ul>
      ${opts.noAdd ? '' : `<form class="add-row" data-path="${esc(path)}" autocomplete="off"><input placeholder="${esc(opts.placeholder || 'Add a note')}" enterkeyhint="done"><button type="submit" aria-label="Add">${ICON.plus}</button></form>`}
    </section>`;
  }

  // tag button (All view, inside a phase) + delete button for a list item or asset card
  const curTags = () => CUR.folder ? folderTagsFor(CUR.job, CUR.folderKind) : (CUR.phase && CUR.phase.tags) || [];
  const curTagName = id => { const t = curTags().find(x => x.id === id); return t ? t.name : ''; };
  const canTag = path => CUR.folder || (CUR.phase && !path.startsWith('ws|job|'));
  function itemActs(path, it, pre = '', opts = {}) {
    let tagBtn = '';
    if (path.endsWith('|shotlist')) {
      tagBtn = '';
    } else if (canTag(path) && !CUR.noTag) {
      const tobs = tagIds(it).map(id => curTags().find(x => x.id === id)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
      const tg = tobs.length;
      tagBtn = tg ? `<button class="itag ib ${tobs.every(tagIco) ? 'icon-only' : ''}" data-act="item-tag" data-path="${esc(path)}" data-id="${it.id}">${tobs.every(tagIco) ? '' : ICON.tag}${tobs.map(tagFace).join('<span class="tsep">·</span>')}</button>`
        : `<button class="ibtn" data-act="item-tag" data-path="${esc(path)}" data-id="${it.id}" aria-label="Tag">${ICON.tag}</button>`;
    }
    if (opts.tagOnly) return tagBtn;
    if (opts.noTag && tagBtn.includes('itag ib')) tagBtn = '';
    const pinBtn = /\|(notes|miscNotes)$/.test(path) ? `<button class="ibtn pinb ${it.pinned ? 'on' : ''}" data-act="item-pin" data-path="${esc(path)}" data-id="${it.id}" aria-label="${it.pinned ? 'Unpin' : 'Pin to the day drawer'}">${ICON.tack}</button>` : '';
    return `<span class="iacts">${pinBtn}${tagBtn}${pre}<button class="ibtn" data-act="item-del" data-path="${esc(path)}" data-id="${it.id}" aria-label="Delete">${ICON.close}</button></span>`;
  }
  function assetsBlock(path) {
    const all = listRef(CUR.job, path);
    const tagged = CUR.tag ? all.filter(a => tagIds(a).includes(CUR.tag)) : all;
    const bsel = path === 'ws|job|assets' ? folderBoard[`${CUR.job.id}|assets`] : null;
    const arr = bsel ? tagged.filter(a => (a.boards || []).includes(bsel)) : tagged;
    const general = bsel ? tagged.filter(a => !(a.boards || []).length) : [];
    const card = a => {
      const asLink = a.url && path !== 'ws|job|assets';
      return `<${asLink ? 'a' : 'div'} class="asset" ${asLink ? `href="${esc(a.url)}" target="_blank" rel="noopener"` : `data-act="asset-card" data-id="${a.id}"`} data-long="asset" data-path="${esc(path)}" data-id="${a.id}">
        <span class="a-top"><span class="ai">${assetIcon(a.url)}</span>${itemActs(path, a, path === 'ws|job|assets' ? calBtn(CUR.job, (a.days || []).length, 'f-days', 'assets', a.id) : '')}</span><span class="nm">${esc(a.name)}</span><span class="dm">${esc(a.url ? domainOf(a.url) : 'No link')}</span></${asLink ? 'a' : 'div'}>`;
    };
    const ab = a => { const b = path === 'ws|job|assets' && itemBoards(CUR.job, a)[0]; return b ? card(a).replace('<span class="ai">', `<span class="ai" style="background:${tint(b.color)};color:${deep(b.color)}">`) : card(a); };
    return `<div class="assets">${arr.map(ab).join('')}<button class="asset add" data-act="asset-add" data-path="${esc(path)}">${ICON.plus}Add link</button></div>
      ${general.length ? `<div class="fgen">General · for the whole job</div><div class="assets">${general.map(ab).join('')}</div>` : ''}`;
  }

  const HOUR_PX = 88; // same hour height as the trip planner
  const extraShots = (job, d) => listRef(job, `day|${d}|shotlist`).filter(i => !i.sb);
  function schedBlock(path, color) {
    const arr = listRef(CUR.job, path);
    const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const day = path.split('|')[1];
    const timed = arr.filter(b => b.start).map(b => {
      const s = toMin(b.start);
      let e = b.end ? toMin(b.end) : s + 60;
      if (e <= s) e = 24 * 60; // runs past midnight: the rest shows on the next day
      return { b, s, e: Math.min(e, 24 * 60) };
    });
    // the tail of yesterday's blocks that ran past midnight
    listRef(CUR.job, `day|${addDays(day, -1)}|schedule`).forEach(b => {
      if (!b.start || !b.end || b.end === '00:00') return;
      const s0 = toMin(b.start), e0 = toMin(b.end);
      if (e0 < s0) timed.push({ b, s: 0, e: e0, carry: addDays(day, -1) });
    });
    timed.sort((x, y) => x.s - y.s || y.e - x.e);
    const untimed = arr.filter(b => !b.start);
    const from = 0, to = 24;
    // same rules as the trip planner: a block that starts at least 30 min into a longer one sits on top of it,
    // stepped in; blocks at the same depth that overlap share the width side by side
    timed.forEach((x, i) => {
      x.depth = 0;
      timed.slice(0, i).forEach(p => { if (p.s <= x.s - 30 && p.e > x.s && p.depth + 1 > x.depth) x.depth = p.depth + 1; });
    });
    [...new Set(timed.map(x => x.depth))].forEach(d => {
      let cluster = [], cEnd = -1;
      const flush = () => { const ends = []; cluster.forEach(x => { let c = ends.findIndex(e => e <= x.s); if (c < 0) { c = ends.length; ends.push(x.e); } else ends[c] = x.e; x.col = c; }); cluster.forEach(x => { x.cols = ends.length; }); cluster = []; cEnd = -1; };
      timed.filter(x => x.depth === d).forEach(x => { if (cluster.length && x.s >= cEnd) flush(); cluster.push(x); cEnd = Math.max(cEnd, x.e); });
      if (cluster.length) flush();
    });
    const INDENT = 26;
    const meta = b => tRange(b);
    const kIcon = b => kindInfo(CUR.job, b.kind || 'shoot').svg;
    const blkInner = b => `<div class="bt"><span class="btt">${esc(b.title || 'Untitled')}</span><span class="bki">${kIcon(b)}</span></div>
        ${(b.start || (b.items || []).length || b.loc || (b.shots || []).length) ? `<div class="bm">${b.start ? `<span class="btm">${meta(b)}</span>` : ''}${(() => {
          const ppl = (b.items || []).filter(k => k.startsWith('contacts:')).map(k => listRef(CUR.job, 'ws|job|contacts').find(c => `contacts:${c.id}` === k)).filter(Boolean);
          const cast = ppl.filter(c => isCast(c) || !isExtra(c)), extras = ppl.filter(c => isExtra(c) && !isCast(c));
          const nItems = (b.items || []).filter(k => !k.startsWith('contacts:')).length;
          const xIds = extraShots(CUR.job, path.split('|')[1]).map(i => i.id);
          const nShots = (b.shots || []).filter(fid => allFrames(CUR.job).some(f => f.id === fid) || xIds.includes(fid)).length;
          const bits = [
            b.loc ? `<span class="bci grow1">${ICON.pin}<span class="ell">${esc(b.loc)}</span></span>` : '',
            cast.length ? `<span class="bci grow1">${ICON.person}<span class="ell">${cast.map(c => esc(c.name)).join(', ')}</span></span>` : '',
            extras.length ? `<span class="bci">${ICON.users}${extras.length}</span>` : '',
            nItems ? `<span class="bci">${ICON.box}${nItems}</span>` : '',
            nShots ? `<span class="bci bshots">${nShots} shot${nShots > 1 ? 's' : ''}</span>` : '',
          ].filter(Boolean).join('<span class="bsep">•</span>');
          return bits && b.start ? '<span class="bsep">•</span>' + bits : bits;
        })()}</div>` : ''}
        ${b.link ? `<a href="${esc(b.link)}" target="_blank" rel="noopener">${ICON.pin}${esc(domainOf(b.link))}</a>` : ''}`;
    const shotN = b => { const xIds = extraShots(CUR.job, day).map(i => i.id); return (b.shots || []).filter(fid => allFrames(CUR.job).some(f => f.id === fid) || xIds.includes(fid)).length; };
    const blocks = timed.map(x => {
      const mins = x.e - x.s, inset = x.depth * INDENT, cols = x.cols || 1;
      const top = (x.s - from * 60) / 60 * HOUR_PX + 1;
      const h = Math.max(mins / 60 * HOUR_PX - 3, 22);
      const bc = blkColor(CUR.job, x.b), n = shotN(x.b);
      const meta = tRange(x.b);
      const cls = ['blk', 'tl-b', 'xk', mins <= 30 ? 'short' : '', mins >= 90 ? 'tall' : '', cols > 1 ? 'narrow' : '', cols > 2 ? 'tiny' : '', x.depth ? 'nested' : '', x.carry ? 'carry' : ''].filter(Boolean).join(' ');
      return `<div class="${cls}" style="--c:${bc};--bg:${tint(bc)};top:${top}px;height:${h}px;left:calc(${inset}px + (100% - ${inset}px) * ${x.col / cols} + ${x.col ? 2 : 0}px);width:calc((100% - ${inset}px) / ${cols} - ${cols > 1 ? 2 : 0}px);z-index:${1 + x.depth * 2}" data-act="sched-card" data-id="${x.b.id}" ${x.carry ? `data-day="${x.carry}"` : ''}>
        <div class="xk-ic">${kIcon(x.b)}${n ? `<span class="xk-badge" aria-label="${n} shot${n > 1 ? 's' : ''}">${n}</span>` : ''}</div>
        <div class="xk-body"><div class="xk-t">${esc(x.b.title || 'Untitled')}</div><div class="xk-m">${meta}</div></div>
        ${x.b.link && cols === 1 ? `<a class="xk-map" href="${esc(x.b.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Map ↗</a>` : ''}</div>`;
    }).join('');
    let lines = '';
    const PADT = 14; // breathing room above 12:00AM
    for (let h = from; h <= to; h++) lines += `<div class="sl" style="top:${(h - from) * HOUR_PX + PADT}px">${h < 24 ? `<button type="button" class="sl-t" data-act="sched-at" data-h="${h}" aria-label="Add a block at ${hourLabel(h)}">${hourLabel(h)}</button>` : `<span>${hourLabel(h)}</span>`}</div>`;
    for (let h = from; h < to; h++) lines += `<div class="sl half" style="top:${(h - from) * HOUR_PX + HOUR_PX / 2 + PADT}px"></div>`;
    return `      ${untimed.length ? `<div class="sched">${untimed.map(b => `<div class="blk" style="--c:${color};--bg:${tint(color)};margin-bottom:8px" data-act="sched-edit" data-id="${b.id}">${blkInner(b)}</div>`).join('')}</div>` : ''}
      <div class="tl" style="height:${(to - from) * HOUR_PX + PADT}px">${timed.length ? `<div class="jumpwrap"><button type="button" class="jumpill">${ICON.down}Jump to first item</button></div>` : ''}${lines}<div class="lane" data-act="sched-add" data-from="${from}" style="top:${PADT}px">${blocks}</div></div>`;
  }

  let schedScroll = true;
  let SCROLL_SET = null;
  let schedJumped = null;
  let SCHED_EDIT = null, SCHED_SEL = null; // `${jobId}|${day}` while the schedule's shuffle mode is on
  const TAB_IC = { schedule: 'tSched', notes: 'tTodo', shotlist: 'tShots', checklist: 'tCheck', clients: 'tClient', assets: 'folder', crew: 'users', jnotes: 'tNotes', deadline: 'flag' };
  function renderDay(job, s) {
    const p = phaseAt(job, s);
    CUR.phase = p;
    const key = p ? p.type : 'none';
    const T = TYPES[p ? p.type : 'misc'], c = colorOf(job, p ? p.type : 'misc');
    const total = p ? diffDays(p.start, p.end) + 1 : 1, n = p ? diffDays(p.start, s) + 1 : 1;
    // tab buttons, 2 per row: [Schedule | To-do] [Shotlist | Checklist on shoot days] [extras] [Notes | +]
    const isShoot = !!p && p.type === 'shoot';
    const xbase = p && !isShoot ? `ws|${p.id}|` : `day|${s}|`;   // client notes + links: shared across a phase, per day otherwise
    const xt = (job.days && job.days[s] && job.days[s].xtabs) || [];
    const hasSched = listRef(job, `day|${s}|schedule`).length > 0;
    const schedOffer = !hasSched;
    const dl = p && !T.milestone ? deadlineAt(job, s) : null;
    const dlAny = deadlineAt(job, s);
    const extras = [];
    if (!isShoot && (xt.includes('checklist') || onDay(job, 'gear', s).length || onDay(job, 'assets', s).length)) extras.push(['checklist', 'Checklist']);
    if (xt.includes('assets') || listRef(job, xbase + 'assets').length) extras.push(['assets', 'Links']);
    if (xt.includes('crew') || onDay(job, 'contacts', s).length) extras.push(['crew', 'Team']);
    if (xt.includes('clients') || listRef(job, xbase + 'forClient').length || listRef(job, xbase + 'fromClient').length) extras.push(['clients', 'Client notes']);
    if (dl) extras.push(['deadline', 'Deadline']);
    const tabs = [['schedule', 'Schedule'], ['notes', 'To-do'], ...(isShoot ? [['shotlist', 'Shotlist'], ['checklist', 'Checklist']] : []), ...extras, ['jnotes', 'Notes']];
    let tab = dayTab[key];
    if (!tabs.some(t => t[0] === tab)) tab = isShoot || hasSched ? 'schedule' : 'notes';

    const dates = scheduledDates(job);
    const prevD = dates.filter(d => d < s).pop(), nextD = dates.find(d => d > s);

    const dayTagList = p ? tagsOn(job, s, p) : [];
    const sbOn = p && p.type === 'shoot' && tab === 'shotlist' ? boardsOn(job, s) : [];
    const sbAll = boardsOn(job, s);
    const canAddTab = ['clients', 'crew', 'checklist', 'assets'].some(k => !tabs.some(t => t[0] === k));
    const hasRow = !!dlAny || sbAll.length > 0;
    const nTiles = tabs.filter(t => t[0] !== 'deadline').length + (canAddTab ? 1 : 0);
    CUR.sb = tab === 'shotlist' && sbSel[`${job.id}|${s}`] && sbOn.some(b => b.id === sbSel[`${job.id}|${s}`]) ? sbSel[`${job.id}|${s}`] : null;
    const selKey = p ? `${job.id}|${p.id}` : '';
    CUR.tag = !CUR.sb && p && selTag[selKey] && dayTagList.some(t => t.id === selTag[selKey]) ? selTag[selKey] : null;
    const ckKey = `${job.id}|${s}`;
    if (tab === 'checklist') {
      CUR.noTag = true;
      const names = [];
      ['gear', 'assets'].forEach(k => onDay(job, k, s).forEach(i => { const n = ckName(job, k, i); if (n && !names.includes(n)) names.push(n); }));
      listRef(job, `day|${s}|checklist`).forEach(i => { if (i.ctag && !names.includes(i.ctag)) names.push(i.ctag); });
      CUR.ckNames = names;
      CUR.ckTag = ckSel[ckKey] && names.includes(ckSel[ckKey]) ? ckSel[ckKey] : null;
    } else CUR.ckTag = null;
    if (tab === 'crew') {
      const ids = new Set(); onDay(job, 'contacts', s).forEach(c => tagIds(c).forEach(id => ids.add(id)));
      CUR.teamTags = folderTagsFor(job, 'contacts').filter(t => ids.has(t.id));
      CUR.teamTag = teamSel[ckKey] && CUR.teamTags.some(t => t.id === teamSel[ckKey]) ? teamSel[ckKey] : null;
    }
    const tabOpen = k => k === 'notes' ? openTodoCount(job, s) > 0
      : k === 'crew' || k === 'clients' || k === 'assets' || k === 'jnotes' || k === 'schedule' ? false
      : k === 'checklist' ? dayChecklist(job, s).some(i => !i.done)
      : k === 'shotlist' ? listRef(job, `day|${s}|shotlist`).some(i => !i.done)
      : k === 'deadline' ? !!(dl && !dl.done) : false;
    let content = '';
    const todoBlock = () => listBlock(`day|${s}|todo`, { title: 'To-do today', style: 'check', placeholder: 'e.g. Send deck to talents', empty: 'Nothing here yet' });
    if (tab === 'checklist' && !isShoot) {
      CUR.noTag = true;
      content = autoChecklist(job, s, CUR.ckTag) + (onDay(job, 'gear', s).length || onDay(job, 'assets', s).length ? '' : `<button class="btn attach-big" data-act="attach" data-kinds="gear,assets">${ICON.plus}Add gear or assets from job folder</button>`);
    } else if (tab === 'crew') {
      CUR.noTag = true;
      content = crewBlock(job, s, CUR.teamTag);
    } else if (tab === 'deadline' && dl) {
      CUR.tag = null; CUR.noTag = true;
      content = listBlock(`ws|${dl.id}|notes`, { title: dl.label || 'Deadline', placeholder: 'What needs to be delivered?', empty: 'Notes for this deadline.' })
        + `<button class="btn block" data-act="edit-dl" style="width:calc(100% - 32px);margin:0 16px 14px">${ICON.edit}Edit deadline</button>`;
    } else if (tab === 'schedule' && (!p || p.type !== 'shoot')) {
      content = schedBlock(`day|${s}|schedule`, c);
    } else if (tab === 'notes') {
      content = todoBlock();
    } else if (tab === 'jnotes') {
      const notesPath = !p ? `day|${s}|miscNotes` : p.type === 'shoot' ? `day|${s}|notes` : `ws|${p.id}|notes`;
      const shared = p && p.type !== 'shoot' && !T.milestone && total > 1
        ? `<p class="hint">Notes are shared across the whole ${T.short.toLowerCase()} phase · ${fmtRange(p.start, p.end)}</p>` : '';
      const stPath = notesPath.replace(/\|(notes|miscNotes)$/, '|stickies');
      content = shared + listBlock(notesPath, { title: p && T.milestone ? (p.label || T.name) : 'Notes', placeholder: 'Add a note', tips: ['Pin up to 3 notes to the day drawer', 'Tap to strike out · long-press to edit'] }) + stickyBlock(stPath);
    } else if (tab === 'clients' || tab === 'assets') {
      const shared = p && !isShoot && !T.milestone && total > 1 ? `<p class="hint">Shared across the whole ${T.short.toLowerCase()} phase · ${fmtRange(p.start, p.end)}</p>` : '';
      if (tab === 'assets') content = shared + assetsBlock(xbase + 'assets');
      else content = shared
        + listBlock(xbase + 'forClient', { title: 'Notes for client', placeholder: 'Add a note for the client' })
        + listBlock(xbase + 'fromClient', { title: 'Notes from client', placeholder: 'Add client feedback' });
    } else if (p.type === 'shoot') {
      const base = `day|${s}|`;
      if (tab === 'checklist') content = autoChecklist(job, s, CUR.ckTag) + (onDay(job, 'gear', s).length || onDay(job, 'assets', s).length ? '' : `<button class="btn attach-big" data-act="attach" data-kinds="gear,assets">${ICON.plus}Add gear or assets from job folder</button>`) + othersBlock(job, s, CUR.ckTag);
      if (tab === 'shotlist') {
        const bOn = boardsOn(job, s), inB = id => bOn.some(b => b.frames.some(f => f.id === id));
        content = bOn.filter(b => !CUR.sb || CUR.sb === b.id).map(b => listBlock(base + 'shotlist', {
          title: `Shotlist · ${b.name}`, style: 'num', noAdd: true, color: b.color,
          empty: 'Nothing here yet',
          filter: i => i.sb && b.frames.some(f => f.id === i.sb), order: i => b.frames.findIndex(f => f.id === i.sb) })).join('')
          + (CUR.sb ? '' : listBlock(base + 'shotlist', { title: 'Shotlist', style: 'num', filter: i => !i.sb || !inB(i.sb), placeholder: 'Add a shot', empty: 'Nothing here yet' }));
      }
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
      ${jobBar(job, 'day', 'back', {
        date: fmtDot(s),
        phase: p ? `<button class="pill phase-pill" data-act="edit-phase" style="background:${c};color:${textOn(c)}" aria-label="Edit phase">${T.short}</button>${total > 1 ? `<span class="pdn">${n}/${total}</span>` : ''}` : `<span class="pill" style="${swatchStyle(job, 'misc')}">No phase</span>`,
        arrows: `<button class="icon-btn hsc" data-act="prevday" ${prevD ? '' : 'disabled'} aria-label="Previous day">${ICON.left}</button><button class="icon-btn hsc" data-act="nextday" ${nextD ? '' : 'disabled'} aria-label="Next day">${ICON.right}</button>`,
      })}
      ${pathBar(job, [], job.name)}
      <div class="daysticky ${S.ui.dockMin && nTiles > 4 ? 'dock-min' : ''}">
      ${hasRow || !canAddTab ? `<div class="attrow">${dlAny ? `<div class="apill dl ${dlAny.done ? 'done' : ''} ${tab === 'deadline' ? 'on' : ''}" ${dl ? 'data-act="tab" data-k="deadline"' : ''} style="--dc:${dlAny.done ? dlLight(job) : colorOf(job, 'deadline')}"><button class="dl-check" data-act="dl-done" aria-label="${dlAny.done ? 'Mark as not submitted' : 'Mark as submitted'}">${dlAny.done ? ICON.check : ''}</button><span class="ap-l">${dlAny.done ? 'Submitted' : dlAny.label ? `${esc(dlAny.label)} due` : 'Deadline'}</span></div>` : ''}${sbAll.map(b => `<button class="apill sb" data-act="open-board" data-id="${b.id}" style="--sc:${b.color}">${ICON.board}<span class="ap-l">${esc(b.name)}</span>${ICON.right}</button>`).join('')}<button class="apill add" data-act="tab-more" data-scope="row" aria-label="Add a storyboard or deadline">${ICON.plus}</button></div>` : ''}
<div class="tabgrid t4">${tabs.filter(([k]) => k !== 'deadline').map(([k, l]) => `<button class="tbtn tic ${k === tab ? 'on' : ''} ${k === 'schedule' && schedOffer ? 'offer' : ''}" data-act="tab" data-k="${k}" aria-label="${k === 'schedule' && schedOffer ? 'Add a schedule' : l}" title="${l}"><span class="tic-i">${ICON[TAB_IC[k]] || ICON.doc}</span>${tabOpen(k) ? `<span class="tic-b">${ICON.bang}</span>` : ''}</button>`).join('')}${canAddTab ? `<button class="tbtn tic add more" data-act="tab-more" aria-label="Add a tab"><span class="tic-i">${ICON.plus}</span></button>` : ''}</div>${nTiles > 4 ? `<button class="dock-line" data-act="dock-toggle" aria-label="${S.ui.dockMin ? 'Show all tabs' : 'Show one row of tabs'}"><span>${S.ui.dockMin ? ICON.chevDown : ICON.chevUp}${S.ui.dockMin ? 'show more' : 'show less'}</span></button>` : '<div class="sect-line"></div>'}<div class="tstrip"><div class="ts-main">
      ${p && tab === 'checklist' ? `<div class="tagbar">
        <button class="tchip ${!CUR.ckTag ? 'on' : ''}" data-act="cktag" data-n="">All</button>
        ${CUR.ckNames.map(n => `<button class="tchip ${CUR.ckTag === n ? 'on' : ''}" data-act="cktag" data-n="${esc(n)}">${esc(n)}</button>`).join('')}
        <button class="tchip add only" data-act="ck-tag-add" aria-label="Add a tag">${ICON.plus}</button>
      </div>` : tab === 'crew' ? `<div class="tagbar">
        <button class="tchip ${!CUR.teamTag ? 'on' : ''}" data-act="teamtag" data-id="">All</button>
        ${CUR.teamTags.map(t => `<button class="tchip ${CUR.teamTag === t.id ? 'on' : ''}" data-act="teamtag" data-id="${t.id}">${esc(t.name)}</button>`).join('')}
        <button class="tchip add only" data-act="team-tag-add" aria-label="Add a tag">${ICON.plus}</button>
      </div>` : p && p.type === 'shoot' && !['schedule', 'notes', 'jnotes', 'clients', 'assets'].includes(tab) ? `<div class="tagbar ${tab === 'shotlist' ? '' : 'spacer'}">${tab === 'shotlist' ? `<button class="tchip ${!CUR.sb ? 'on' : ''}" data-act="tag" data-id="">All</button>${sbOn.length ? `
        ${sbOn.map(b => `<button class="tchip sbt ${CUR.sb === b.id ? 'on' : ''}" data-act="sbtag" data-id="${b.id}" style="--sc:${b.color}">${ICON.board}${esc(b.name)}</button>`).join('')}` : ''}<button class="tchip add sbadd" data-act="send-frames">${ICON.plus}Storyboard</button>` : tab === 'notes' ? '<span class="muted small">To-dos just for this day</span>' : ''}
      </div>` : tab === 'schedule' ? `<div class="tagbar spacer sched-tools">${listRef(job, `day|${s}|schedule`).length ? `<span class="grow">${SCHED_EDIT === job.id + '|' + s ? '<span class="sched-hint">Tap a block to select it</span>' : ''}</span><div class="ltools"><button class="ibtn ${SCHED_EDIT === job.id + '|' + s ? 'on' : ''}" data-act="sched-shuffle" aria-label="Move and resize blocks" title="Move and resize blocks">${ICON.edit}</button><button class="ibtn" data-act="sched-copy" aria-label="Copy to another day" title="Copy to another day">${ICON.copy}</button><button class="ibtn" data-act="sched-clear" aria-label="Clear day" title="Clear day">${ICON.trash}</button></div>` : `<span class="muted small">Tap the timeline to add a block · hold one to move it</span>`}</div>` : p ? `<div class="tagbar ${tab === 'deadline' ? 'off' : ''}">
        <button class="tchip ${!CUR.tag && !CUR.sb ? 'on' : ''}" data-act="tag" data-id="">All</button>
        ${dayTagList.map(t => `<button class="tchip ${CUR.tag === t.id ? 'on' : ''}" data-act="tag" data-id="${t.id}" data-tagid="${t.id}">${esc(t.name)}</button>`).join('')}
        ${sbOn.map(b => `<button class="tchip sbt ${CUR.sb === b.id ? 'on' : ''}" data-act="sbtag" data-id="${b.id}" style="--sc:${b.color}">${ICON.board}${esc(b.name)}</button>`).join('')}
        <button class="tchip add only" data-act="tag-add" aria-label="Add a tag">${ICON.plus}</button>
        ${CUR.tag ? `<button class="tchip edit" data-act="tag-edit" aria-label="Edit tag">${ICON.edit}</button>` : ''}
      </div>` : ''}</div></div>
      </div>
      ${content}
      ${tab === 'schedule' ? (listRef(job, `day|${s}|schedule`).length ? `<p class="lp-hint">Tap the timeline to add a block · hold one to move it</p>` : '') : tab === 'jnotes' ? '' : `<p class="lp-hint">${tab === 'assets' ? 'Tap a card to open · long-press to edit' : tab === 'crew' ? 'Tap to view · × to remove' : 'Tap to strike out · long-press to edit'}</p>`}`;

    ACT = {
      back: () => go(`/job/${job.id}`),
      'dock-toggle': () => { S.ui.dockMin = !S.ui.dockMin; save(); rerender(); },
      prevday: () => prevD && go(`/job/${job.id}/day/${prevD}`),
      nextday: () => nextD && go(`/job/${job.id}/day/${nextD}`),
      tab: el => { dayTab[key] = el.dataset.k; if (el.dataset.k === 'schedule') schedScroll = true; rerender(); if (el.dataset.k !== 'schedule') { scrollToY(0); requestAnimationFrame(() => scrollToY(0)); } },
      toggle: el => {
        const it = listRef(job, el.dataset.path).find(i => i.id === el.dataset.id);
        if (it) { it.done = !it.done; save(); rerender(); }
      },
      hide: el => { S.ui.hide[el.dataset.k] = !S.ui.hide[el.dataset.k]; save(); rerender(); },
      'asset-add': el => assetSheet(el.dataset.path, null),
      'sched-add': (el, e) => {
        if (SCHED_EDIT) return;
        const r = el.getBoundingClientRect();
        const h = +el.dataset.from + Math.floor((e.clientY - r.top) / HOUR_PX);
        schedSheet(`day|${s}|schedule`, null, Math.max(0, Math.min(23, h)));
      },
      'sched-at': el => { if (SCHED_EDIT) return; schedSheet(`day|${s}|schedule`, null, +el.dataset.h); },
      board: () => go(`/job/${job.id}/board`),
      'sched-edit': (el, e) => { e.stopPropagation(); schedSheet(`day|${s}|schedule`, el.dataset.id); },
    };
    ACT['edit-dl'] = () => phaseEditor(job, dl);
    ACT['edit-phase'] = () => phaseEditor(job, p);
    ACT.cktag = el => { ckSel[ckKey] = el.dataset.n || null; rerender(); };
    ACT.teamtag = el => { teamSel[ckKey] = el.dataset.id || null; rerender(); };
    ACT['ck-tag'] = (el, e) => {
      e.stopPropagation();
      const k = el.dataset.kind;
      const it = k === 'others' ? listRef(job, `day|${s}|checklist`).find(x => x.id === el.dataset.id) : listRef(job, `ws|job|${k}`).find(x => x.id === el.dataset.id);
      ckTagSheet(job, s, k, it);
    };
    ACT['ck-days'] = (el, e) => { e.stopPropagation(); ckDaysSheet(job, s, listRef(job, `day|${s}|checklist`).find(x => x.id === el.dataset.id)); };
    ACT['tab-more'] = el => {
      const has = k => tabs.some(t => t[0] === k);
      // the pill row's + offers only pills; once that row exists, the tile + offers only tabs
      const scope = el && el.dataset.scope;
      const pillsOk = scope === 'row' || !hasRow, tabsOk = scope !== 'row';
      const opts = [
        pillsOk && !dlAny && ['deadline', ICON.flag, 'Deadline', 'A draft or delivery due on this day'],
        pillsOk && ['storyboard', ICON.board, 'Storyboard', 'Send scenes from a storyboard to this day'],
        tabsOk && !has('checklist') && ['checklist', ICON.tCheck, 'Checklist', 'Gear and assets from the job folder'],
        tabsOk && !has('assets') && ['assets', ICON.folder, 'Links', 'Moodboards, decks and other links'],
        tabsOk && !has('crew') && ['crew', ICON.users, 'Team', 'Contacts from the job folder'],
        tabsOk && !has('clients') && ['clients', ICON.tClient, 'Client notes', 'Notes for and from the client'],
      ].filter(Boolean);
      sheet(`<h2 class="sh-title">Add to this day</h2>${opts.map(([k, ic, l, d]) => `<button class="menu-item" data-x="${k}">${ic}<span class="grow">${l}<small class="mi-sub">${d}</small></span>${ICON.plus}</button>`).join('')}`, el => {
        el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => {
          const k = b.dataset.x;
          if (k === 'storyboard') { sendFramesSheet(job, s); return; }
          if (k === 'deadline') { phaseEditor(job, null, s, 'deadline'); return; }
          const box = (job.days ||= {})[s] ||= {};
          box.xtabs = [...new Set([...(box.xtabs || []), k])];
          dayTab[key] = k; save(); closeSheet(); rerender();
          if (k === 'crew') attachSheet(job, s, ['contacts']);
          if (k === 'checklist') attachSheet(job, s, isShoot ? ['gear', 'assets'] : ['assets']);
        });
      });
    };
    ACT['sched-clear'] = () => confirmSheet("Clear this day's schedule?", `Every block on ${fmtDot(s)} will be removed.`, 'Clear day', () => {
      job.days[s].schedule = []; save(); rerender(); toast('Schedule cleared');
    });
    ACT['sched-copy'] = () => schedCopySheet(job, s);
    ACT['sched-shuffle'] = () => { SCHED_EDIT = SCHED_EDIT === job.id + '|' + s ? null : job.id + '|' + s; SCHED_SEL = null; rerender(); };
    ACT['sched-card'] = (el, e) => { e.stopPropagation(); if (SCHED_EDIT) return; schedCard(job, el.dataset.day || s, el.dataset.id); };
    if (tab !== 'schedule') schedJumped = null;
    if (tab === 'schedule') {
      bindSchedDrag(job, s);
      schedScroll = false;
      const tl = app.querySelector('.tl'), first = tl && [...tl.querySelectorAll('.tl-b')].sort((a, b) => a.offsetTop - b.offsetTop)[0];
      if (first) {
        const pill = tl.querySelector('.jumpill'), wrap = tl.querySelector('.jumpwrap');
        const scTop = () => scroller() ? scroller().getBoundingClientRect().top : 0;
        const vh = () => scroller() ? scroller().clientHeight : window.innerHeight;
        const pinnedBottom = () => { const st = app.querySelector('.daysticky'); return st ? st.getBoundingClientRect().bottom - scTop() : 0; };
        // arriving at a day's schedule: start at the first block, instantly (no animation), before it paints
        const jk = job.id + '|' + s;
        if (schedJumped !== jk) {
          schedJumped = jk;
          // runs after routing/scroll restore have finished, but before the frame is painted
          requestAnimationFrame(() => {
            if (!first.isConnected) return;
            const st = app.querySelector('.daysticky');
            const pinH = st.getBoundingClientRect().height;
            const stickTop = parseFloat(getComputedStyle(st).top) || 0;
            const docTop = scrollY0() + first.getBoundingClientRect().top - scTop();
            scrollToY(Math.max(0, docTop - stickTop - pinH - 12));
          });
        }
        const tgt = scroller() || window;
        const upd = () => {
          if (!pill || !pill.isConnected) { tgt.removeEventListener('scroll', upd); return; }
          const r = first.getBoundingClientRect(), top = r.top - scTop(), pb = pinnedBottom();
          const below = top > vh() - 40, above = r.bottom - scTop() < pb + 10;
          wrap.style.top = pb + 'px';
          pill.classList.toggle('show', below);
        };
        tgt.addEventListener('scroll', upd, { passive: true });
        upd(); requestAnimationFrame(upd); setTimeout(upd, 120);
        pill.onclick = () => {
          const target = scrollY0() + first.getBoundingClientRect().top - scTop() - pinnedBottom() - 12;
          (scroller() || window).scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
        };
      }
    }
    ACT['dl-done'] = (el, e) => { e.stopPropagation(); dlAny.done = !dlAny.done; save(); rerender(); if (dlAny.done) toast('Marked as submitted'); };
    ACT.attach = el => attachSheet(job, s, (el.dataset.kinds || 'contacts,gear,assets').split(','));
    ACT['auto-toggle'] = el => {
      const it = listRef(job, `ws|job|${el.dataset.kind}`).find(x => x.id === el.dataset.id);
      if (!it) return;
      (it.checked ||= {})[s] = !it.checked[s];
      save(); rerender();
    };
    ACT.folder = () => go(`/job/${job.id}/assets`);
    const folderItem = el => listRef(job, `ws|job|${el.dataset.kind}`).find(x => x.id === el.dataset.id);
    ACT.detach = (el, e) => { e.stopPropagation(); const it = folderItem(el); if (it) removeSheet(job, el.dataset.kind, it, s); };
    ACT['auto-info'] = (el, e) => { e.stopPropagation(); itemCard(job, el.dataset.kind, folderItem(el)); };
    ACT['auto-days'] = (el, e) => { e.stopPropagation(); daysEditSheet(job, el.dataset.kind, folderItem(el)); };
    ACT['crew-edit'] = (el, e) => { e.stopPropagation(); folderItemSheet(job, el.dataset.kind || 'contacts', listRef(job, `ws|job|${el.dataset.kind || 'contacts'}`).find(x => x.id === el.dataset.id)); };
    ACT['crew-card'] = (el, e) => { if (e.target.closest('a')) return; itemCard(job, 'contacts', listRef(job, 'ws|job|contacts').find(x => x.id === el.dataset.id)); };
    ACT['auto-edit'] = (el, e) => {
      e.stopPropagation();
      if (el.dataset.kind === 'gear') folderItemSheet(job, 'gear', listRef(job, 'ws|job|gear').find(x => x.id === el.dataset.id));
      else assetSheet('ws|job|assets', el.dataset.id);
    };
    ACT['crew-edit-old'] = el => folderItemSheet(job, el.dataset.kind, listRef(job, `ws|job|${el.dataset.kind}`).find(x => x.id === el.dataset.id));
    ACT.tag = el => { selTag[selKey] = el.dataset.id || null; sbSel[ckKey] = null; rerender(); };
    ACT.sbtag = el => { sbSel[ckKey] = sbSel[ckKey] === el.dataset.id && CUR.sb ? null : el.dataset.id; selTag[selKey] = null; dayTab[key] = 'shotlist'; rerender(); };
    ACT['open-board'] = el => { const b = boardsOf(job).find(x => x.id === el.dataset.id); if (b) boardPopup(job, b); };
    ACT['send-frames'] = () => sendFramesSheet(job, s);
    if (p) bindTagDrag(job, p, s);
    ACT['tag-add'] = () => tagSheet(job, p, s, null);
    ACT['ck-tag-add'] = () => folderTagSheet(job, 'gear', null);
    ACT['team-tag-add'] = () => folderTagSheet(job, 'contacts', null);
    ACT['tag-edit'] = () => tagSheet(job, p, s, p.tags.find(t => t.id === CUR.tag));
  }

  /* ---------- Tags ---------- */
  // Tag chips: hold to pick up, drag sideways to reorder; hold and let go to edit or delete
  function bindTagDrag(job, p, s) {
    const bar = app.querySelector('.tagbar');
    if (!bar) return;
    let chip = null, timer = null, start = null, dragging = false, moved = false;
    const swallowClick = () => {
      const stop = e => { e.stopPropagation(); e.preventDefault(); document.removeEventListener('click', stop, true); };
      document.addEventListener('click', stop, true);
      setTimeout(() => document.removeEventListener('click', stop, true), 400);
    };
    bar.addEventListener('pointerdown', e => {
      const c = e.target.closest('[data-tagid]');
      if (!c) return;
      chip = c; start = [e.clientX, e.clientY]; dragging = moved = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        dragging = true;
        chip.classList.add('dragging'); bar.classList.add('sorting');
        try { chip.setPointerCapture(e.pointerId); } catch (err) {}
        if (navigator.vibrate) navigator.vibrate(12);
      }, 380);
    });
    bar.addEventListener('pointermove', e => {
      if (!chip) return;
      if (!dragging) { if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) { clearTimeout(timer); chip = null; } return; }
      const others = [...bar.querySelectorAll('[data-tagid]')].filter(x => x !== chip);
      for (const o of others) {
        const r = o.getBoundingClientRect(), mid = r.left + r.width / 2;
        const before = chip.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_PRECEDING;
        if (before && e.clientX < mid) { bar.insertBefore(chip, o); moved = true; break; }
        if (!before && e.clientX > mid) { bar.insertBefore(chip, o.nextSibling); moved = true; break; }
      }
    });
    bar.addEventListener('touchmove', e => { if (dragging) e.preventDefault(); }, { passive: false });
    const end = () => {
      clearTimeout(timer);
      if (!chip) return;
      const c = chip; chip = null;
      if (!dragging) return;
      dragging = false;
      c.classList.remove('dragging'); bar.classList.remove('sorting');
      swallowClick();
      if (moved) {
        const order = [...bar.querySelectorAll('[data-tagid]')].map(x => x.dataset.tagid);
        const dayTags = tagsOn(job, s, p);
        const slots = dayTags.map(t => p.tags.indexOf(t)).sort((a, b) => a - b);
        const byId = Object.fromEntries(dayTags.map(t => [t.id, t]));
        slots.forEach((slot, k) => { p.tags[slot] = byId[order[k]]; });
        save(); rerender();
      } else {
        tagActions(job, p, s, p.tags.find(t => t.id === c.dataset.tagid));
      }
    };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
    bar.addEventListener('contextmenu', e => { if (e.target.closest('[data-tagid]')) e.preventDefault(); });
  }

  // long-press on a tag chip: quick Edit / Delete
  function tagActions(job, p, s, tag) {
    if (!tag) return;
    sheet(`<h2 class="sh-title">${esc(tag.name)}</h2><p class="sh-sub">${fmtRange(...tagSpan(p, tag))}</p>
      <button class="menu-item" id="te">${ICON.edit}<span class="grow">Edit tag</span></button>
      <button class="menu-item danger" id="td">${ICON.trash}<span class="grow">Delete tag</span></button>`, el => {
      el.querySelector('#te').onclick = () => tagSheet(job, p, s, tag);

      el.querySelector('#td').onclick = () => deleteTagSheet(job, p, tag);
    });
  }
  // every list in this phase (shared + its days) holding items with this tag
  function taggedLists(job, p, id) {
    const out = [];
    const scan = box => box && Object.values(box).forEach(v => { if (Array.isArray(v) && v.some(i => i && i.tag === id)) out.push(v); });
    scan(job.ws && job.ws[p.id]);
    for (let d = p.start; d <= p.end; d = addDays(d, 1)) scan(job.days && job.days[d]);
    return out;
  }
  function deleteTagSheet(job, p, tag) {
    const lists = taggedLists(job, p, tag.id);
    const n = lists.reduce((a, l) => a + l.filter(i => i.tag === tag.id).length, 0);
    const done = () => { p.tags = p.tags.filter(t => t !== tag); save(); closeSheet(); rerender(); };
    sheet(`<h2 class="sh-title">Delete "${esc(tag.name)}"?</h2>
      <p class="sh-sub">${n ? `${n} item${n > 1 ? 's are' : ' is'} tagged with it (notes, assets, to-dos and more).` : 'Nothing is tagged with it yet.'}</p>
      <button class="btn danger block" id="only">${ICON.tag}Delete tag only${n ? ', keep items' : ''}</button>
      ${n ? `<button class="btn danger block" id="all">${ICON.trash}Delete tag and its ${n} item${n > 1 ? 's' : ''}</button>` : ''}
      <button class="btn ghost block" id="no">Cancel</button>`, el => {
      el.querySelector('#only').onclick = () => { stripTag(job, p, tag.id); done(); };
      if (n) el.querySelector('#all').onclick = () => {
        lists.forEach(l => { for (let i = l.length - 1; i >= 0; i--) if (l[i].tag === tag.id) l.splice(i, 1); });
        done();
      };
      el.querySelector('#no').onclick = closeSheet;
    });
  }
  function stripTag(job, p, id) {
    const clear = box => box && Object.values(box).forEach(v => Array.isArray(v) && v.forEach(i => { if (i && i.tag === id) delete i.tag; }));
    clear(job.ws && job.ws[p.id]);
    for (let d = p.start; d <= p.end; d = addDays(d, 1)) clear(job.days && job.days[d]);
  }
  function itemTagSheet(path, id) {
    if (CUR.folder || path.startsWith('ws|job|')) return folderItemTagSheet(path, id);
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
    const tagDays = t => { if (t.days && t.days.length) return [...t.days]; const [a, b] = tagSpan(p, t), out = []; for (let d = a; d <= b; d = addDays(d, 1)) out.push(d); return out; };
    let scope = !multi ? 'day' : !tag ? 'day' : tag.whole ? 'phase' : tagDays(tag).length === 1 && tagDays(tag)[0] === s ? 'day' : 'pick';
    let days = tag && !tag.whole ? tagDays(tag) : [s];
    const segBtn = (k, l) => `<button type="button" data-k="${k}" class="${scope === k ? 'on' : ''}">${l}</button>`;
    sheet(`<h2 class="sh-title">${tag ? 'Edit tag' : 'New tag'}</h2>
      <input id="tv" maxlength="14" placeholder="e.g. Script, Props, Friendsgiving" value="${esc(tag ? tag.name : '')}">
      ${multi ? `<label class="f">Days</label>
        <div class="seg" id="scope">${segBtn('day', 'This day')}${segBtn('pick', 'Pick days')}${segBtn('phase', 'Whole phase')}</div>
        <div class="mini tagpick" id="tmini" style="${scope === 'pick' ? '' : 'display:none'}"></div>` : ''}
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${tag ? 'Save' : 'Add tag'}</button>
      ${tag ? `<button class="btn danger block" id="del">${ICON.trash}Delete tag</button>` : ''}`, el => {
      const err = el.querySelector('#err');
      if (multi) {
        const box = el.querySelector('#tmini');
        const inPhase = d => d >= p.start && d <= p.end;
        const mc = mountMini(box, {
          job, exclude: p, ym: (days[0] || s).slice(0, 7),
          color: () => colorOf(job, p.type),
          range: () => [null, null],
          sel: d => days.includes(d),
          disabled: d => !inPhase(d), disabledMsg: `Pick days inside this phase (${fmtRange(p.start, p.end)}).`,
          hint: () => `Tap days one by one, or drag across them. ${days.length} picked.`,
          pick: () => false,
        });
        // tap toggles a day; drag paints the same state across the days you pass
        let mode = null, last = null;
        const apply = d => {
          if (!d || d === last || !inPhase(d)) return;
          last = d;
          days = mode ? [...new Set([...days, d])] : days.filter(x => x !== d);
          mc.render();
        };
        const dayAt = e => { const t = document.elementFromPoint(e.clientX, e.clientY); const c = t && t.closest('.md[data-d]'); return c && box.contains(c) ? c.dataset.d : null; };
        box.addEventListener('pointerdown', e => {
          const d = dayAt(e);
          if (!d || !inPhase(d)) return;
          e.preventDefault();
          mode = !days.includes(d); last = null; apply(d);
          try { box.setPointerCapture(e.pointerId); } catch (x) {}
        });
        box.addEventListener('pointermove', e => { if (mode !== null) apply(dayAt(e)); });
        const end = () => { mode = null; last = null; };
        box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
        box.addEventListener('touchmove', e => { if (mode !== null) e.preventDefault(); }, { passive: false });
        el.querySelectorAll('#scope button').forEach(bt => bt.onclick = () => {
          scope = bt.dataset.k;
          el.querySelectorAll('#scope button').forEach(x => x.classList.toggle('on', x === bt));
          box.style.display = scope === 'pick' ? '' : 'none';
          err.textContent = '';
          if (scope === 'pick') mc.render();
        });
      }
      const tv = el.querySelector('#tv');
      el.querySelector('#sv').onclick = () => {
        const name = tv.value.trim();
        if (!name) { err.textContent = 'Give the tag a name.'; tv.focus(); return; }
        if (scope === 'pick' && !days.length) { err.textContent = 'Pick at least one day.'; return; }
        const sorted = [...days].sort();
        const span = scope === 'phase' ? { start: p.start, end: p.end, whole: true, days: null }
          : scope === 'pick' ? { start: sorted[0], end: sorted[sorted.length - 1], whole: false, days: sorted }
          : { start: s, end: s, whole: false, days: [s] };
        p.tags ||= [];
        const dup = p.tags.find(x => x !== tag && sameName(x.name, name));
        if (tag && dup) { err.textContent = `There's already a ${dup.name} tag in this phase.`; return; }
        if (tag) Object.assign(tag, { name }, span);
        else if (dup) { if (span.whole) Object.assign(dup, { whole: true, days: null, start: p.start, end: p.end }); else addTagDays(p, dup, span.days); if (onCreate) onCreate(dup); else selTag[`${job.id}|${p.id}`] = dup.id; }
        else { const t = { id: uid(), name, ...span }; p.tags.push(t); if (onCreate) onCreate(t); else selTag[`${job.id}|${p.id}`] = t.id; }
        save(); closeSheet(); rerender();
      };
      tv.addEventListener('keydown', e => { if (e.key === 'Enter') el.querySelector('#sv').click(); });
      if (tag) el.querySelector('#del').onclick = () => deleteTagSheet(job, p, tag);
      if (!tag) setTimeout(() => tv.focus(), 250);
    });
  }
  // tag picker used in item / asset editors
  function tagPicker(cur) {
    const tags = curTags();
    if (!tags.length) return '';
    return `<label class="f">Tag</label><div class="chips" id="tagpick">${[{ id: '', name: 'None' }, ...tags].map(t => `<button type="button" class="chip ${(cur || '') === t.id ? 'on' : ''}" data-t="${t.id}">${esc(t.name)}</button>`).join('')}</div>`;
  }
  function bindTagPicker(el, set) {
    el.querySelectorAll('#tagpick .chip').forEach(c => c.onclick = () => {
      set(c.dataset.t || null);
      el.querySelectorAll('#tagpick .chip').forEach(x => x.classList.toggle('on', x === c));
    });
  }

  // Schedule block overview, with checklist items to have ready for it
  function schedCard(job, s, id) {
    const b = listRef(job, `day|${s}|schedule`).find(x => x.id === id);
    if (!b) return;
    const todoLink = x => { const tid = (b.todoRefs || {})[x.trim().toLowerCase()]; return tid ? listRef(job, `day|${s}|todo`).find(t => t.id === tid) : null; };
    b.items ||= [];
    const castOn = () => onDay(job, 'contacts', s).filter(c => isCast(c) || isExtra(c));
    const all = () => [
      ...onDay(job, 'gear', s).map(i => ({ key: `gear:${i.id}`, name: i.name, cat: 'Gear' })),
      ...onDay(job, 'assets', s).map(i => ({ key: `assets:${i.id}`, name: i.name, cat: 'Assets' })),
      ...listRef(job, `day|${s}|checklist`).map(i => ({ key: `others:${i.id}`, name: i.text, cat: 'Others' })),
      ...castOn().map(i => ({ key: `contacts:${i.id}`, name: i.name, cat: isExtra(i) && !isCast(i) ? 'Extra' : 'Cast', id: i.id })),
    ];
    const isPerson = x => x.cat === 'Cast' || x.cat === 'Extra';
    const label = x => `<span class="nm1">${esc(x.name)}</span>${!isPerson(x) ? `<span class="catp">${x.cat}</span>` : x.cat === 'Extra' ? '<span class="catp">Extra</span>' : ''}`;
    const attached = () => b.items.map(k => all().find(x => x.key === k)).filter(Boolean);
    const rowV = x => `<div class="pk static"><span class="grow" ${isPerson(x) ? `data-card="${x.id}"` : ''}>${label(x)}</span></div>`;
    const rowP = x => `<button class="pk ${b.items.includes(x.key) ? 'on' : ''}" data-k="${x.key}"><span class="tk">${b.items.includes(x.key) ? ICON.check : ''}</span><span class="grow">${label(x)}</span></button>`;
    const cols = (rowFn, arr, emptyI, emptyC) => `<div class="pcols">
      <div class="pcol"><h5>Items</h5>${arr.filter(x => !isPerson(x)).map(rowFn).join('') || `<p class="muted small">${emptyI}</p>`}</div>
      <div class="pcol"><h5>Cast</h5>${arr.filter(isPerson).map(rowFn).join('') || `<p class="muted small">${emptyC}</p>`}</div></div>`;
    const view = () => cols(rowV, attached(), 'None yet', 'None yet');
    const pick = () => cols(rowP, all(), 'Checklist is empty', 'No cast on this day');
    const stPath = stickyPathFor(job, s), dayStickies = listRef(job, stPath);
    b.stickies = (b.stickies || []).filter(x => dayStickies.some(t => t.id === x));
    const stkBtn = () => b.stickies.length
      ? `<button class="stk-ib" id="stkb" aria-label="Open ${b.stickies.length} sticky note${b.stickies.length > 1 ? 's' : ''}">${ICON.sticky}${b.stickies.length > 1 ? `<i>${b.stickies.length}</i>` : ''}</button>`
      : `<button class="stk-ib off" id="stkb" aria-label="Add stickies to this block">${ICON.sticky}</button>`;
    sheet(`<div class="card-h bk-h"><span class="bki lg" style="color:${blkColor(job, b)}">${kindInfo(job, b.kind || 'shoot').svg}</span><h2 class="sh-title">${esc(b.title || 'Untitled')}</h2><button class="icon-btn pv-edit" id="ed" aria-label="Edit block">${ICON.edit}</button><span id="stkslot">${stkBtn()}</span></div>
      ${b.start ? `<p class="card-line">${ICON.clock}${tRange(b)}${b.end && b.end < b.start && b.end !== '00:00' ? ' (next day)' : ''}</p>` : ''}
      ${b.loc ? `<p class="card-line">${ICON.pin}${esc(b.loc)}</p>` : ''}
      ${b.link ? `<p class="card-line">${ICON.link}<a href="${esc(b.link)}" target="_blank" rel="noopener">${esc(domainOf(b.link))}</a></p>` : ''}
      ${(() => {
        const xs = extraShots(job, s);
        const fr = (b.shots || []).map(fid => { const bd = boardsOf(job).find(x => x.frames.some(f => f.id === fid)); if (bd) return [bd, bd.frames.find(f => f.id === fid)]; const x = xs.find(i => i.id === fid); return x ? [null, x] : null; }).filter(Boolean);
        return fr.length ? `<label class="f">Shots${fr.length > 1 ? ' <span class="opt">· hold to reorder</span>' : ''}</label><div class="pcol dragsort" id="bshots">${fr.map(([bd, f]) => { if (!bd) return `<div class="pk shrow ${f.done ? 'done' : ''}" data-sid="${f.id}"><button class="shtick ${f.done ? 'on' : ''}" data-xtick="${f.id}" aria-label="Mark as shot">${f.done ? ICON.check : ''}</button><span class="grow shname"><span class="nm1"><i class="dot" style="background:var(--line)"></i>${esc(f.text)}</span></span></div>`;
          const li = linkedItem(job, f); return `<div class="pk shrow ${li && li.done ? 'done' : ''}" data-sid="${f.id}"><button class="shtick ${li && li.done ? 'on' : ''}" data-tick="${f.id}" aria-label="Mark as shot">${li && li.done ? ICON.check : ''}</button><button class="grow shname" data-shot="${f.id}"><span class="nm1"><i class="dot" style="background:${bd.color}"></i>${bd.frames.indexOf(f) + 1} · ${esc(f.title || 'Untitled scene')}</span>${f.loc ? `<span class="catp">${esc(f.loc)}</span>` : ''}</span>${f.img ? `<img class="fimg-xs" src="${f.img}" alt="">` : ICON.right}</button></div>`; }).join('')}</div>` : '';
      })()}
      ${b.note ? noteCheckHtml(b, todoLink) : ''}
      <div id="vw"><button type="button" class="fold" id="hrf">${ICON.right}<span>Have ready <span class="opt">${b.items.length ? `· ${b.items.length}` : ''}</span></span></button><div id="hrb" style="display:none"><div id="att">${view()}</div>
        <button class="btn block" id="add">${ICON.plus}Item / Cast</button></div></div>
      <div id="pk" style="display:none"><label class="f">Add to this block</label><div id="pick">${pick()}</div>
        <button class="btn primary block" id="done">Done</button></div>`, el => {
      const paint = () => {
        el.querySelector('#att').innerHTML = view(); el.querySelector('#pick').innerHTML = pick();
        el.querySelectorAll('#att [data-rm]').forEach(x => x.onclick = () => { b.items = b.items.filter(k => k !== x.dataset.rm); save(); paint(); });
        el.querySelectorAll('#att [data-card]').forEach(x => x.onclick = () => itemCard(job, 'contacts', listRef(job, 'ws|job|contacts').find(c => c.id === x.dataset.card)));
        el.querySelectorAll('#pick [data-k]').forEach(x => x.onclick = () => {
          const k = x.dataset.k;
          b.items = b.items.includes(k) ? b.items.filter(y => y !== k) : [...b.items, k];
          save(); paint();
        });
      };
      paint();
      el.querySelector('#hrf').onclick = () => { const hb = el.querySelector('#hrb'), o = hb.style.display === 'none'; hb.style.display = o ? '' : 'none'; el.querySelector('#hrf').classList.toggle('open', o); };
      el.querySelector('#add').onclick = () => { el.querySelector('#vw').style.display = 'none'; el.querySelector('#pk').style.display = ''; };
      el.querySelector('#done').onclick = () => { el.querySelector('#pk').style.display = 'none'; el.querySelector('#vw').style.display = ''; };
      el.querySelector('#ed').onclick = () => schedSheet(`day|${s}|schedule`, b.id);
      bindNoteCheck(el, b, todoLink);
      // sticky button: opens the block's stickies, or the picker when none are added yet
      const pickStk = () => stickyPicker(stPath, b.stickies, sel => {
        b.stickies = sel; save();
        el.querySelector('#stkslot').innerHTML = stkBtn(); bindStk();
        if (sel.length) openStk();
      });
      const openStk = () => stickyPopup(stPath, b.stickies[0], b.stickies, { onAdd: pickStk });
      const bindStk = () => { el.querySelector('#stkb').onclick = () => b.stickies.length ? openStk() : pickStk(); };
      bindStk();
      bindSortDrag(el.querySelector('#bshots'), '.shrow', ids => { b.shots = ids.concat((b.shots || []).filter(x => !ids.includes(x))); save(); });
      el.querySelectorAll('[data-tick]').forEach(x => x.onclick = () => {
        const f = allFrames(job).find(y => y.id === x.dataset.tick), li = f && linkedItem(job, f);
        if (!li) { toast('This scene isn’t on this day’s shotlist.'); return; }
        li.done = !li.done; save();
        x.classList.toggle('on', li.done); x.innerHTML = li.done ? ICON.check : ''; x.parentNode.classList.toggle('done', li.done);
      });
      el.querySelectorAll('[data-xtick]').forEach(x => x.onclick = () => {
        const li = extraShots(job, s).find(i => i.id === x.dataset.xtick); if (!li) return;
        li.done = !li.done; save();
        x.classList.toggle('on', li.done); x.innerHTML = li.done ? ICON.check : ''; x.parentNode.classList.toggle('done', li.done);
      });
      el.querySelectorAll('[data-shot]').forEach(x => x.onclick = () => { const bd = boardsOf(job).find(y => y.frames.some(f => f.id === x.dataset.shot)); frameCard(job, bd, bd.frames.find(f => f.id === x.dataset.shot)); });
    });
    sheetRoot.querySelector('.backdrop').onclick = () => { closeSheet(); rerender(); };
  }

  // Schedule: hold a block, then drag up or down to change its time (15-minute steps)
  function bindSchedDrag(job, s) {
    const lane = app.querySelector('.tl .lane');
    if (!lane) return;
    const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const fmt = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
    let blk = null, timer = null, y0 = 0, top0 = 0, h0 = 0, dragging = false, delta = 0, mode = 'move';
    const editing = SCHED_EDIT === job.id + '|' + s;
    // shuffle mode: tap a block to select it; only the selected block gets the move / resize guides
    const hint = app.querySelector('.sched-hint');
    const selectBlk = id => {
      SCHED_SEL = id;
      lane.querySelectorAll('.tl-b').forEach(b => {
        const on = b.dataset.id === id && !b.classList.contains('carry');
        b.classList.toggle('picked', on);
        b.querySelectorAll('.rh').forEach(x => x.remove());
        if (on) b.insertAdjacentHTML('beforeend', '<i class="rh rh-t" data-rh="top"></i><i class="rh rh-b" data-rh="bot"></i>');
      });
      if (hint) hint.textContent = id ? 'Drag edges to resize, block to move' : 'Tap a block to select it';
    };
    if (editing) {
      app.querySelector('.tl').classList.add('editing');
      selectBlk(lane.querySelector(`.tl-b[data-id="${SCHED_SEL}"]`) ? SCHED_SEL : null);
    }
    lane.addEventListener('pointerdown', e => {
      const b = e.target.closest('.tl-b');
      if (!b || b.classList.contains('carry') || e.target.closest('a')) return;
      blk = b; y0 = e.clientY; top0 = parseFloat(b.style.top); h0 = parseFloat(b.style.height); dragging = false; delta = 0;
      clearTimeout(timer);
      if (editing) {
        const it = listRef(job, `day|${s}|schedule`).find(x => x.id === b.dataset.id);
        if (!it || !it.start) { blk = null; return; }
        if (SCHED_SEL !== b.dataset.id) { selectBlk(b.dataset.id); blk = null; e.preventDefault(); return; }
        const rh = e.target.closest('[data-rh]');
        mode = rh ? rh.dataset.rh : 'move';
        if (mode !== 'move' && !it.end) mode = 'move';
        dragging = true; blk.classList.add('dragging');
        try { blk.setPointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
        return;
      }
      mode = 'move';
      timer = setTimeout(() => {
        dragging = true; blk.classList.add('dragging');
        try { blk.setPointerCapture(e.pointerId); } catch (err) {}
        if (navigator.vibrate) navigator.vibrate(12);
      }, 380);
    });
    lane.addEventListener('pointermove', e => {
      if (!blk) return;
      if (!dragging) { if (Math.abs(e.clientY - y0) > 10) { clearTimeout(timer); blk = null; } return; }
      delta = Math.round((e.clientY - y0) / HOUR_PX * 60 / 15) * 15;
      const it = listRef(job, `day|${s}|schedule`).find(x => x.id === blk.dataset.id);
      const dur0 = it && it.end ? ((toMin(it.end) - toMin(it.start)) + 1440) % 1440 || 1440 : 0;
      if (mode === 'top') delta = Math.max(-toMin(it.start), Math.min(delta, dur0 - 30));       // keep at least 30 min
      if (mode === 'bot') delta = Math.max(30 - dur0, Math.min(delta, 1440 - toMin(it.start) - dur0));
      const px = delta / 60 * HOUR_PX;
      if (mode === 'move') blk.style.top = `${top0 + px}px`;
      if (mode === 'top') { blk.style.top = `${top0 + px}px`; blk.style.height = `${h0 - px}px`; }
      if (mode === 'bot') blk.style.height = `${h0 + px}px`;
      const bm = blk.querySelector('.bm .btm') || blk.querySelector('.bm');
      if (it && bm && it.start) {
        const sm = toMin(it.start) + (mode === 'bot' ? 0 : delta), em = it.end ? toMin(it.start) + dur0 + (mode === 'top' ? 0 : delta) : null;
        bm.textContent = tRange({ start: fmt(Math.max(0, sm)), end: em == null ? '' : fmt(((em % 1440) + 1440) % 1440) });
      }
    });
    lane.addEventListener('touchmove', e => { if (dragging) e.preventDefault(); }, { passive: false });
    const end = () => {
      clearTimeout(timer);
      if (!blk) return;
      const b = blk; blk = null;
      if (!dragging) return;
      dragging = false; b.classList.remove('dragging');
      const stop = ev => { ev.stopPropagation(); ev.preventDefault(); document.removeEventListener('click', stop, true); };
      document.addEventListener('click', stop, true); setTimeout(() => document.removeEventListener('click', stop, true), 200);
      const it = listRef(job, `day|${s}|schedule`).find(x => x.id === b.dataset.id);
      if (it && it.start && delta && mode !== 'move') {
        let dur = ((toMin(it.end) - toMin(it.start)) + 1440) % 1440 || 1440;
        if (mode === 'top') { it.start = fmt(toMin(it.start) + delta); }
        else { it.end = fmt((toMin(it.start) + dur + delta) % 1440); }
        save();
      } else if (it && it.start && delta) {
        const st = Math.min(Math.max(0, toMin(it.start) + delta), 23 * 60 + 45);
        let dur = it.end ? toMin(it.end) - toMin(it.start) : 0;
        if (dur < 0) dur += 1440;
        it.start = fmt(st);
        if (it.end) it.end = fmt((st + dur) % 1440);
        save();
      }
      rerender();
    };
    lane.addEventListener('pointerup', end);
    lane.addEventListener('pointercancel', end);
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
      ${canTag(path) ? tagPicker(it.tag) : ''}
      ${/^day\|[^|]+\|checklist$/.test(path) ? `<label class="f">Move to</label><div class="row-btns" style="margin-top:0">
        <button class="btn" id="mg">${ICON.box}Gear</button><button class="btn" id="ma">${ICON.folder}Assets</button></div>
        <p class="muted small" style="margin:6px 2px 0">Moves it into the job folder, so you can add it to other days too.</p>` : ''}
      ${/^day\|[^|]+\|todo$/.test(path) ? `<label class="f">Move to</label><div class="row-btns mv-day" style="margin-top:0">
        <button class="btn" id="mp" ${rollOn() && addDays(path.split('|')[1], -1) < today() ? 'disabled' : ''}>${ICON.left}Prev day</button><button class="btn" id="mn">Next day${ICON.right}</button>
        <label class="btn mv-pick">${ICON.calendar}Pick<input type="date" id="mdt" value="${path.split('|')[1]}" ${rollOn() ? `min="${today()}"` : ''}></label></div>` : ''}
      ${/^day\|[^|]+\|todo$/.test(path) ? '' : `<div class="row-btns">
        <button class="btn" id="up" ${i === 0 ? 'disabled' : ''}>${ICON.up}Move up</button>
        <button class="btn" id="dn" ${i === arr.length - 1 ? 'disabled' : ''}>${ICON.down}Move down</button>
      </div>`}
      <button class="btn primary block" id="sv">Save</button>
      <button class="btn danger block" id="del">${ICON.trash}Delete</button>`, el => {
      let tg = it.tag || null;
      bindTagPicker(el, v => { tg = v; });
      el.querySelector('#sv').onclick = () => { const v = el.querySelector('#tx').value.trim(); if (v) it.text = v; if (tg) it.tag = tg; else delete it.tag; done(); };
      if (el.querySelector('#up')) {
        el.querySelector('#up').onclick = () => { arr.splice(i, 1); arr.splice(i - 1, 0, it); done(); };
        el.querySelector('#dn').onclick = () => { arr.splice(i, 1); arr.splice(i + 1, 0, it); done(); };
      }
      el.querySelector('#del').onclick = () => { arr.splice(i, 1); done(); };
      const moveTo = kind => {
        const d = path.split('|')[1];
        if (kind === 'gear' && !isShootDay(CUR.job, d)) { toast('Gear can only go on shoot days.'); return; }
        const rec = { id: uid(), name: (el.querySelector('#tx').value.trim() || it.text), days: [d], checked: it.done ? { [d]: true } : {} };
        if (kind === 'assets') rec.url = '';
        listRef(CUR.job, `ws|job|${kind}`).push(rec);
        arr.splice(arr.indexOf(it), 1); done();
        toast(`Moved to ${kind === 'gear' ? 'Gear' : 'Assets'}`);
      };
      if (el.querySelector('#mp')) {
        const d0 = path.split('|')[1];
        const mv = d => {
          if (!d || d === d0) return;
          if (rollOn() && d < today()) { toast('Unticked to-dos carry over to today, so pick today or later.'); return; }
          const v = el.querySelector('#tx').value.trim(); if (v) it.text = v;
          arr.splice(arr.indexOf(it), 1); delete it.from;
          listRef(CUR.job, `day|${d}|todo`).push(it); done(); toast(`Moved to ${fmtDot(d)}`);
        };
        el.querySelector('#mp').onclick = () => mv(addDays(d0, -1));
        el.querySelector('#mn').onclick = () => mv(addDays(d0, 1));
        el.querySelector('#mdt').onchange = e => mv(e.target.value);
      }
      if (el.querySelector('#mg')) { el.querySelector('#mg').onclick = () => moveTo('gear'); el.querySelector('#ma').onclick = () => moveTo('assets'); }
    });
  }

  function assetSheet(path, id, opts = {}) {
    const arr = listRef(CUR.job, path);
    const item = id ? arr.find(a => a.id === id) : null;
    sheet(`<h2 class="sh-title">${item ? 'Edit link' : 'Add link'}</h2>
      <label class="f">Name</label><input id="nm" placeholder="e.g. Moodboard" value="${esc(item ? item.name : '')}">
      <label class="f">Link</label><input id="url" type="url" inputmode="url" placeholder="${path === 'ws|job|assets' ? 'Paste a link (optional for physical items)' : 'Paste a link'}" value="${esc(item ? item.url : '')}">
      ${canTag(path) ? tagPicker(item ? item.tag : CUR.tag) : ''}
      ${path === 'ws|job|assets' && (CUR.job.boards || []).length ? `<label class="f">Storyboards</label><div class="chips" id="brow">${CUR.job.boards.map(b => `<button type="button" class="chip sbch ${(item && (item.boards || []).includes(b.id)) ? 'on' : ''}" data-b="${b.id}" style="--sc:${b.color}">${ICON.board}${esc(b.name)}</button>`).join('')}</div><p class="muted small" style="margin:6px 2px 0">None picked means it's for the whole job.</p>` : ''}
      ${path === 'ws|job|assets' ? `<div class="pv-tags" id="dchips" style="margin-top:12px"></div>
        <button type="button" class="btn block" id="cal">${ICON.calendar}${item && (item.days || []).length ? 'Edit days' : 'Add to calendar'}</button>
        <div class="mini" id="fdm" style="display:none"></div>` : ''}
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${item ? 'Save' : 'Add card'}</button>
      ${item ? `<a class="btn block" href="${esc(item.url)}" target="_blank" rel="noopener">${ICON.open}Open link</a><button class="btn danger block" id="del">${ICON.trash}Delete</button>` : ''}`, el => {
      let tg = item ? item.tag || null : CUR.tag;
      bindTagPicker(el, v => { tg = v; });
      let days = [...((item && item.days) || opts.days || [])];
      const isFolder = path === 'ws|job|assets';
      if (isFolder) {
        const job = CUR.job, box = el.querySelector('#fdm'), chips = el.querySelector('#dchips');
        const paint = () => { chips.innerHTML = [...days].sort().map(d => `<span class="tchip static">${esc(fmtDay(d))}</span>`).join(''); };
        paint();
        let mc = null;
        el.querySelector('#cal').onclick = () => {
          const open = box.style.display === 'none';
          box.style.display = open ? '' : 'none';
          if (open && !mc) mc = mountMini(box, {
            job, ym: (days[0] || jobSpan(job)?.[0] || today()).slice(0, 7),
            color: () => colorOf(job, 'shoot'), range: () => [null, null], sel: d => days.includes(d),
            hint: () => 'Tap the days you need this. It goes on that day’s checklist.',
            pick: d => { days = days.includes(d) ? days.filter(x => x !== d) : [...days, d]; paint(); },
          });
        };
      }
      let absel = item ? [...(item.boards || [])] : [];
      el.querySelectorAll('#brow [data-b]').forEach(c => c.onclick = () => { const id = c.dataset.b; absel = absel.includes(id) ? absel.filter(x => x !== id) : [...absel, id]; c.classList.toggle('on', absel.includes(id)); });
      el.querySelector('#sv').onclick = () => {
        const url = normUrl(el.querySelector('#url').value);
        if (!url && !isFolder) { el.querySelector('#err').textContent = 'Paste a link first.'; return; }
        const name = el.querySelector('#nm').value.trim() || domainOf(url);
        if (!name) { el.querySelector('#err').textContent = 'Give it a name.'; return; }
        const rec = item || { id: uid() };
        Object.assign(rec, { name, url });
        if (isFolder) { rec.days = [...days].sort(); rec.boards = (CUR.job.boards || []).filter(b => absel.includes(b.id)).map(b => b.id); }
        if (tg && canTag(path)) rec.tag = tg; else delete rec.tag;
        if (!item) arr.push(rec);
        save(); closeSheet(); rerender();
      };
      if (item) el.querySelector('#del').onclick = () => { arr.splice(arr.indexOf(item), 1); save(); closeSheet(); rerender(); };
      if (!item) setTimeout(() => el.querySelector('#nm').focus(), 250);
    });
  }

  // locations used on this job (scenes + time blocks), most recent first
  const locsOf = job => (job.locs ||= []);
  function useLoc(job, v) {
    if (!v) return;
    const a = locsOf(job), i = a.findIndex(x => x.toLowerCase() === v.toLowerCase());
    if (i > -1) a.splice(i, 1);
    a.unshift(v); if (a.length > 12) a.length = 12;
  }
  const locField = (job, val) => `<label class="f">Location</label>
      <div class="add-row locin">${ICON.pin}<input id="loc" placeholder="e.g. Kitchen, Living room" value="${esc(val || '')}" autocomplete="off"></div>
      ${locsOf(job).length ? `<div class="recent"><span class="muted small">Recently used</span><div class="chips" id="locs">${locsOf(job).map(l => `<button type="button" class="chip sm" data-l="${esc(l)}">${esc(l)}</button>`).join('')}</div></div>` : ''}`;
  function bindLoc(el, onPick) {
    const inp = el.querySelector('#loc');
    const mark = () => el.querySelectorAll('#locs [data-l]').forEach(c => c.classList.toggle('on', c.dataset.l.toLowerCase() === inp.value.trim().toLowerCase()));
    el.querySelectorAll('#locs [data-l]').forEach(c => c.onclick = () => { inp.value = inp.value.trim().toLowerCase() === c.dataset.l.toLowerCase() ? '' : c.dataset.l; mark(); onPick && onPick(inp.value); });
    inp.addEventListener('input', () => { mark(); onPick && onPick(inp.value.trim()); });
    mark();
  }

  const BLK_KINDS = { shoot: { name: 'Shoot', icon: 'camera' }, down: { name: 'Down time', icon: 'charge', color: '#D49A5E' }, other: { name: 'Other', icon: 'dots', color: '#8C95AE' } };
  const BLK_SWATCH = ['#7FA7C9', '#86B59B', '#C69BC9', '#A9B86B', '#E59A8C', '#7DB9B6', '#B9A68F', '#D98FA8'];
  const kindsOf = job => (job.blkKinds ||= []);
  // { name, svg, color } for a block's kind: built-in or one the user made
  const kindInfo = (job, k) => {
    const c = kindsOf(job).find(x => x.id === k);
    if (c) return { name: c.name, svg: (TAGI[c.icon] || TAGI.star)[1], color: c.color, custom: true };
    const d = BLK_KINDS[k] || BLK_KINDS.shoot;
    return { name: d.name, svg: ICON[d.icon], color: d.color || colorOf(job, 'shoot') };
  };
  const blkColor = (job, b) => kindInfo(job, b.kind || 'shoot').color;
  function schedSheet(path, id, hour) {
    const job = CUR.job, s = path.split('|')[1];
    const arr = listRef(job, path);
    const item = id ? arr.find(b => b.id === id) : null;
    const st = item ? item.start || '' : `${pad(hour)}:00`;
    const en = item ? item.end || '' : `${pad(Math.min(hour + 1, 23))}:00`;
    let shots = item ? [...(item.shots || [])] : [];
    const bOn = boardsOn(job, s);
    const dayScenes = bOn.flatMap(b => b.frames.filter(f => f.day === s));
    const xShots = extraShots(job, s);
    const dayLocs = [...new Set(dayScenes.map(f => f.loc).filter(Boolean))];
    const elsewhere = fid => arr.find(x => x !== item && (x.shots || []).includes(fid));
    const defKind = isShootDay(CUR.job, s) ? 'shoot' : 'other';
    let filt = '';
    const hasNote = !!(item && item.note);
    const todoRefs = { ...((item && item.todoRefs) || {}) };
    const shotList = () => {
      const pills = dayLocs.length ? `<div class="chips shf">${['', ...dayLocs].map(l => `<button type="button" class="chip sm ${filt === l ? 'on' : ''}" data-fl="${esc(l)}">${l ? `${ICON.pin}${esc(l)}` : 'All'}</button>`).join('')}</div>` : '';
      const groups = bOn.map(b => {
        const fr = b.frames.filter(f => f.day === s && (!filt || f.loc === filt));
        if (!fr.length) return '';
        return `<div class="shg" style="--sc:${b.color}">${ICON.board}${esc(b.name)}</div>` + fr.map(f => {
          const on = shots.includes(f.id), other = !on && elsewhere(f.id);
          return `<button type="button" class="shk ${on ? 'on' : ''} ${other ? 'taken' : ''}" data-f="${f.id}">
            <span class="tk">${on ? ICON.check : ''}</span>
            <span class="grow">${b.frames.indexOf(f) + 1} · ${esc(f.title || 'Untitled scene')}${f.loc && !filt ? `<span class="catp">${esc(f.loc)}</span>` : ''}</span>
            ${other ? `<span class="muted small">${esc(other.start || other.title || 'other')} block</span>` : f.img ? `<img class="fimg-xs" src="${f.img}" alt="">` : ''}</button>`;
        }).join('');
      }).join('');
      const xs = filt ? '' : xShots.map(i => {
        const on = shots.includes(i.id), other = !on && elsewhere(i.id);
        return `<button type="button" class="shk ${on ? 'on' : ''} ${other ? 'taken' : ''}" data-f="${i.id}"><span class="tk">${on ? ICON.check : ''}</span><span class="grow">${esc(i.text)}</span>${other ? `<span class="muted small">${esc(other.start || other.title || 'other')} block</span>` : ''}</button>`;
      }).join('');
      const xg = xs ? `<div class="shg" style="--sc:var(--muted)">${ICON.camera}Other shots</div>${xs}` : '';
      return pills + ((groups + xg) || '<p class="muted small">No scenes here for that location.</p>');
    };
    const shotLabel = () => `Shotlist <span class="opt">${shots.length ? `· ${shots.length} picked` : 'optional'}</span>`;
    sheet(`<h2 class="sh-title">${item ? 'Edit block' : 'Add to schedule'}</h2>
      <label class="f">Name</label><input id="tt" placeholder="e.g. Scene 3, Lunch, Call time" value="${esc(item ? item.title : '')}">
      <div class="chips kinds" id="kd"></div>
      <div class="kmk" id="kmk" style="display:none"></div>
      <div class="two">
        <div><label class="f">Start</label><input type="time" id="st" value="${st}"></div>
        <div><label class="f">End</label><input type="time" id="en" value="${en}"></div>
      </div>
      <button type="button" class="fold" id="lf">${ICON.right}<span id="lfl"></span></button>
      <div id="lbox" style="display:none">
      ${locField(job, item ? item.loc : '')}
      <label class="f">Link</label><input id="lk" type="url" inputmode="url" placeholder="Map or venue link (optional)" value="${esc(item ? item.link || '' : '')}">
      </div>
      ${dayScenes.length || xShots.length ? `<button type="button" class="fold" id="shf">${ICON.right}<span>${shotLabel()}</span></button>
      <div id="shl" style="display:none"></div>` : ''}
      <button type="button" class="fold ${hasNote ? 'open' : ''}" id="nf">${ICON.right}Notes</button>
      <div id="nbox" style="${hasNote ? '' : 'display:none'}">
      <textarea id="nt" rows="2" placeholder="Optional">${esc(item ? item.note || '' : '')}</textarea>
      ${listRef(job, `day|${s}|todo`).length ? `<button type="button" class="tchip add sm fromtodo" id="ftd">${ICON.plus}Add from to-do list</button><div class="ftd-list" id="ftdl" style="display:none"></div>` : ''}
      </div>
      <button class="btn primary block" id="sv">${item ? 'Save' : 'Add block'}</button>
      ${item ? `<button class="btn danger block" id="del">${ICON.trash}Delete</button>` : ''}`, el => {
      let kind = item ? item.kind || 'shoot' : defKind;
      if (!BLK_KINDS[kind] && !kindsOf(job).some(x => x.id === kind)) kind = defKind;
      const kd = el.querySelector('#kd'), kmk = el.querySelector('#kmk');
      let kAll = false;
      const paintKinds = () => {
        const allIds = [...Object.keys(BLK_KINDS), ...kindsOf(job).map(x => x.id)];
        const rec = [kind, ...(job.kindRecent || []), 'shoot', 'down', 'other'].filter((k, i, a) => allIds.includes(k) && a.indexOf(k) === i).slice(0, 3);
        const ids = kAll ? allIds : rec;
        kd.innerHTML = ids.map(k => { const v = kindInfo(job, k); return `<button type="button" class="chip kchip ${kind === k ? 'on' : ''}" data-k="${k}" style="--kc:${v.color}">${v.svg}${esc(v.name)}</button>`; }).join('')
          + (kAll && kindsOf(job).length < BLK_SWATCH.length ? `<button type="button" class="chip kchip kadd" data-new="1">${ICON.plus}Custom</button>` : '')
          + `<button type="button" class="chip kchip kmore" data-more="1">${kAll ? 'Less' : 'More'}</button>`
          + (kindInfo(job, kind).custom ? `<button type="button" class="kedit" data-ed="1">${ICON.edit}Edit</button>` : '');
        kd.querySelectorAll('[data-k]').forEach(c => c.onclick = () => { kind = c.dataset.k; kmk.style.display = 'none'; paintKinds(); });
        kd.querySelector('[data-more]').onclick = () => { kAll = !kAll; paintKinds(); };
        const nb = kd.querySelector('[data-new]'); if (nb) nb.onclick = () => openKindMaker(null);
        const eb = kd.querySelector('[data-ed]'); if (eb) eb.onclick = () => openKindMaker(kindsOf(job).find(x => x.id === kind));
      };
      // custom type maker: icon | colour swatch | name | tick
      const openKindMaker = cur => {
        const used = kindsOf(job).filter(x => x !== cur).map(x => x.color);
        let ic = cur ? cur.icon : 'star', col = cur ? cur.color : BLK_SWATCH.find(c => !used.includes(c));
        kmk.innerHTML = `<div class="kmk-row"><button type="button" class="kmk-ic" aria-label="Icon"></button><button type="button" class="kmk-sw" aria-label="Colour"></button>
          <input class="kmk-in" maxlength="14" placeholder="Type name" value="${esc(cur ? cur.name : '')}"><button type="button" class="kmk-ok" aria-label="Save type">${ICON.check}</button></div>
          <div class="kmk-pop kmk-icons" style="display:none">${Object.keys(TAGI).map(k => `<button type="button" class="tgic" data-i="${k}" aria-label="${TAGI[k][0]}">${TAGI[k][1]}</button>`).join('')}</div>
          <div class="kmk-pop kmk-cols" style="display:none">${BLK_SWATCH.map(c => `<button type="button" class="kmk-c" data-c="${c}" style="--c:${c}" ${used.includes(c) ? 'disabled aria-label="Already used"' : ''}></button>`).join('')}</div>
          ${cur ? `<button type="button" class="kmk-del">${ICON.trash}Delete this type</button>` : ''}`;
        kmk.style.display = '';
        const icB = kmk.querySelector('.kmk-ic'), swB = kmk.querySelector('.kmk-sw'), inp = kmk.querySelector('.kmk-in');
        const pI = kmk.querySelector('.kmk-icons'), pC = kmk.querySelector('.kmk-cols');
        const paint = () => {
          icB.innerHTML = TAGI[ic][1]; icB.style.color = col; swB.style.background = col;
          pI.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', b.dataset.i === ic));
          pC.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c === col));
        };
        icB.onclick = () => { pC.style.display = 'none'; pI.style.display = pI.style.display === 'none' ? '' : 'none'; };
        swB.onclick = () => { pI.style.display = 'none'; pC.style.display = pC.style.display === 'none' ? '' : 'none'; };
        pI.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { ic = b.dataset.i; if (!inp.value.trim()) inp.value = TAGI[ic][0]; pI.style.display = 'none'; paint(); });
        pC.querySelectorAll('[data-c]:not([disabled])').forEach(b => b.onclick = () => { col = b.dataset.c; pC.style.display = 'none'; paint(); });
        kmk.querySelector('.kmk-ok').onclick = () => {
          const name = inp.value.trim(); if (!name) { inp.focus(); return; }
          if (cur) Object.assign(cur, { name, icon: ic, color: col });
          else { const k = { id: 'k' + uid(), name, icon: ic, color: col }; kindsOf(job).push(k); kind = k.id; }
          save(); kmk.style.display = 'none'; paintKinds();
        };
        const del = kmk.querySelector('.kmk-del');
        if (del) del.onclick = () => {
          // blocks of this type fall back to Other
          Object.values(job.days || {}).forEach(d => (d.schedule || []).forEach(b => { if (b.kind === cur.id) b.kind = 'other'; }));
          job.blkKinds = kindsOf(job).filter(x => x !== cur); if (kind === cur.id) kind = 'other';
          save(); kmk.style.display = 'none'; paintKinds();
        };
        paint(); if (!cur) inp.focus();
      };
      paintKinds();
      const box = el.querySelector('#shl');
      const paint = () => {
        if (!box) return;
        box.innerHTML = shotList();
        el.querySelector('#shf span').innerHTML = shotLabel();
        box.querySelectorAll('[data-fl]').forEach(c => c.onclick = () => { filt = c.dataset.fl; paint(); });
        box.querySelectorAll('[data-f]').forEach(c => c.onclick = () => {
          const fid = c.dataset.f;
          shots = shots.includes(fid) ? shots.filter(x => x !== fid) : [...shots, fid];
          paint();
        });
      };
      const matchLoc = v => { const m = dayLocs.find(l => l.toLowerCase() === (v || '').toLowerCase()); filt = m || ''; };
      matchLoc(item && item.loc);
      paint();
      bindLoc(el, v => { matchLoc(v); paint(); });
      if (box) el.querySelector('#shf').onclick = () => {
        const o = box.style.display === 'none';
        box.style.display = o ? '' : 'none'; el.querySelector('#shf').classList.toggle('open', o);
      };
      el.querySelector('#nf').onclick = () => {
        const nb = el.querySelector('#nbox'), o = nb.style.display === 'none';
        nb.style.display = o ? '' : 'none'; el.querySelector('#nf').classList.toggle('open', o); if (o) el.querySelector('#nt').focus();
      };
      // pull lines in from the day's to-do list
      { const fb = el.querySelector('#ftd'), fl = el.querySelector('#ftdl'), nt = el.querySelector('#nt');
        const setLinks = () => { nt.dataset.links = JSON.stringify(Object.keys(todoRefs)); };
        setLinks();
        if (fb) {
          const lines = () => nt.value.split('\n').map(x => x.replace(/^[-•]\s*/, '').trim().toLowerCase());
          const paintTd = () => {
            const have = lines();
            fl.innerHTML = listRef(job, `day|${s}|todo`).map(t => { const on = have.includes(t.text.trim().toLowerCase()); return `<button type="button" class="shk ${on ? 'on' : ''}" data-td="${t.id}"><span class="tk">${on ? ICON.check : ''}</span><span class="grow ${t.done ? 'muted' : ''}">${esc(t.text)}</span></button>`; }).join('');
            fl.querySelectorAll('[data-td]').forEach(b => b.onclick = () => {
              const t = listRef(job, `day|${s}|todo`).find(x => x.id === b.dataset.td); if (!t) return;
              const key = t.text.trim().toLowerCase();
              if (lines().includes(key)) { nt.value = nt.value.split('\n').filter(x => x.replace(/^[-•]\s*/, '').trim().toLowerCase() !== key).join('\n'); delete todoRefs[key]; }
              else { nt.value = (nt.value.trim() ? nt.value.replace(/\s+$/, '') + '\n' : '') + t.text.trim(); todoRefs[key] = t.id; }
              setLinks();
              nt.dispatchEvent(new Event('input', { bubbles: true })); paintTd();
            });
          };
          fb.onclick = () => { const o = fl.style.display === 'none'; fl.style.display = o ? '' : 'none'; fb.classList.toggle('on', o); if (o) paintTd(); };
        }
      }
      // location + link fold, collapsed with a short summary
      { const lf = el.querySelector('#lf'), lb = el.querySelector('#lbox'), lfl = el.querySelector('#lfl'), li = el.querySelector('#loc');
        const sum = () => { lfl.innerHTML = `Location <span class="opt">${li.value.trim() ? `· ${esc(li.value.trim())}` : 'optional'}</span>`; };
        sum(); li.addEventListener('input', sum); el.querySelectorAll('#locs [data-l]').forEach(c => c.addEventListener('click', () => setTimeout(sum)));
        lf.onclick = () => { const o = lb.style.display === 'none'; lb.style.display = o ? '' : 'none'; lf.classList.toggle('open', o); };
      }
      el.querySelector('#sv').onclick = () => {
        const data = {
          title: el.querySelector('#tt').value.trim(),
          start: el.querySelector('#st').value,
          end: el.querySelector('#en').value,
          loc: el.querySelector('#loc').value.trim(),
          link: normUrl(el.querySelector('#lk').value),
          note: el.querySelector('#nt').value.trim(),
          shots, kind,
        };
        job.kindRecent = [kind, ...(job.kindRecent || []).filter(k => k !== kind)].slice(0, 6);
        { const have = noteLines(data.note).map(x => x.trim().toLowerCase()); data.todoRefs = Object.fromEntries(Object.entries(todoRefs).filter(([k]) => have.includes(k))); }
        if (!data.title && !data.note && !shots.length) { el.querySelector('#tt').focus(); return; }
        if (data.start && data.end) {
          const m = t => { const [h, mm] = t.split(':').map(Number); return h * 60 + mm; };
          const sM = m(data.start), eM = m(data.end);
          if (eM > sM && eM - sM < 30) { const n = sM + 30; data.end = `${pad(Math.floor(n / 60) % 24)}:${pad(n % 60)}`; }
        }
        // a scene lives in one block per day: picking it here takes it off the other
        arr.forEach(x => { if (x !== item && x.shots) x.shots = x.shots.filter(f => !shots.includes(f)); });
        useLoc(job, data.loc);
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
  const SB_COLORS = ['#8E7CC3', '#4FA3A5', '#C9973B', '#C46B8F', '#6C8A3A', '#5B7FA6'];
  // a job can hold several storyboards (one per video); each has its own frames
  function boardsOf(job) {
    if (!job.boards) {
      job.boards = [];
      if ((job.board || []).length) job.boards.push({ id: uid(), name: 'Storyboard 1', color: SB_COLORS[0], frames: job.board });
      job.board = [];
    }
    job.boards.forEach(b => { b.frames ||= []; b.color ||= SB_COLORS[0]; });
    return job.boards;
  }
  const allFrames = job => boardsOf(job).flatMap(b => b.frames);
  const boardsOn = (job, s) => {
    const p = phaseAt(job, s), picked = p && p.type === 'shoot' ? p.boards || [] : [];
    return boardsOf(job).filter(b => picked.includes(b.id) || b.frames.some(f => f.day === s));
  };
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
    allFrames(job).forEach(f => {
      if (!f.day) return;
      const item = linkedItem(job, f);
      if (!shoots.has(f.day) || !item) {
        if (item) { const arr = job.days[f.day].shotlist; arr.splice(arr.indexOf(item), 1); }
        f.day = null; f.itemId = null; f.tag = null; changed = true;
      }
    });
    if (changed) save();
  }
  function assignFrame(job, f, day, tag) {
    const old = linkedItem(job, f);
    if (f.day && f.day !== day && old) { const arr = job.days[f.day].shotlist; arr.splice(arr.indexOf(old), 1); f.itemId = null; }
    if (day && day !== f.day) {
      const item = { id: uid(), text: frameText(f), done: false, sb: f.id };
      if (tag) item.tag = tag;
      listRef(job, `day|${day}|shotlist`).push(item);
      f.itemId = item.id;
    } else if (day && old) { old.text = frameText(f); if (tag) old.tag = tag; else delete old.tag; }
    f.day = day || null;
    f.tag = day && tag ? tag : null;
    if (!day) f.itemId = null;
  }
  // a free date picked for a frame becomes a shoot day (joining a neighbouring shoot phase)
  function ensureShootDay(job, day) {
    if (!day || phaseAt(job, day)) return;
    const before = job.phases.find(p => p.type === 'shoot' && addDays(p.end, 1) === day);
    const after = job.phases.find(p => p.type === 'shoot' && addDays(p.start, -1) === day);
    if (before && after) { before.end = after.end; job.phases.splice(job.phases.indexOf(after), 1); if (job.ws) delete job.ws[after.id]; }
    else if (before) before.end = day;
    else if (after) after.start = day;
    else job.phases.push({ id: uid(), type: 'shoot', start: day, end: day, label: '' });
    sortPhases(job);
  }
  const shootTagsOn = (job, d) => { const p = phaseAt(job, d); return p && p.type === 'shoot' ? tagsOn(job, d, p) : []; };
  const tagNameOn = (job, d, id) => { const t = shootTagsOn(job, d).find(x => x.id === id); return t ? t.name : ''; };
  function boardRow(job) {
    normalizeBoard(job);
    const n = boardsOf(job).length;
    return `<div class="sb-pill-wrap"><button class="sb-pill" data-act="board">${ICON.board}Storyboard${n ? `<span class="count">${n}</span>` : ''}</button></div>`;
  }
  const boardCard = (b, attr) => {
    const cover = b.frames.find(f => f.img), on = b.frames.filter(f => f.day).length;
    return `<button class="sbcard" ${attr}>
      <span class="sbcover" style="background:${tint(b.color)};color:${b.color}">${cover ? `<img src="${cover.img}" alt="">` : ICON.board}</span>
      <span class="sbname"><i class="dot" style="background:${b.color}"></i><span>${esc(b.name)}</span></span>
      <span class="sbmeta">${b.frames.length} scene${b.frames.length === 1 ? '' : 's'}${on ? ` · ${on} on shoot days` : ''}</span></button>`;
  };

  function renderBoards(job) {
    normalizeBoard(job);
    const bs = boardsOf(job);
    app.innerHTML = `
      ${jobBar(job, 'board')}
      ${pathBar(job, [['Storyboards', '']])}
      <div class="subbar crumbed"><h3 class="caps">Storyboards</h3></div>
      ${bs.length ? `<div class="sbgrid">${bs.map(b => boardCard(b, `data-act="open" data-id="${b.id}"`)).join('')}</div>`
        : `<div class="empty">${ICON.board}<strong>No storyboards yet</strong>Make one for each video in this job, then send its scenes to shoot days.</div>`}
      <button class="fab" data-act="add">${ICON.plus}<span>New storyboard</span></button>`;
    ACT = {
      back: () => go(`/job/${job.id}`),
      open: el => go(`/job/${job.id}/board/${el.dataset.id}`),
      add: () => boardSheet(job, null),
    };
  }

  function boardSheet(job, b, after) {
    const bs = boardsOf(job);
    let color = b ? b.color : SB_COLORS[bs.length % SB_COLORS.length];
    const sw = () => SB_COLORS.map(c => `<button type="button" class="sbsw ${c === color ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Colour"></button>`).join('');
    sheet(`<h2 class="sh-title">${b ? 'Edit storyboard' : 'New storyboard'}</h2>
      <label class="f">Name</label><input id="nm" maxlength="40" placeholder="e.g. The Second Day" value="${esc(b ? b.name : '')}">
      <label class="f">Colour</label><div class="sbsws" id="sw">${sw()}</div>
      <div class="err" id="err"></div>
      <button class="btn primary block" id="sv">${b ? 'Save' : 'Add storyboard'}</button>
      ${b ? `<button class="btn danger block" id="del">${ICON.trash}Delete storyboard</button>` : ''}`, el => {
      const bind = () => el.querySelectorAll('#sw [data-c]').forEach(x => x.onclick = () => { color = x.dataset.c; el.querySelector('#sw').innerHTML = sw(); bind(); });
      bind();
      el.querySelector('#sv').onclick = () => {
        const name = el.querySelector('#nm').value.trim();
        if (!name) { el.querySelector('#err').textContent = 'Give it a name, e.g. the video title.'; return; }
        let nb = b;
        if (b) Object.assign(b, { name, color }); else { nb = { id: uid(), name, color, frames: [] }; bs.push(nb); }
        save(); closeSheet();
        if (after) after(nb); else if (!b) go(`/job/${job.id}/board/${nb.id}`); else rerender();
      };
      if (b) el.querySelector('#del').onclick = () => confirmSheet('Delete this storyboard?', `"${b.name}" and its ${b.frames.length} scene${b.frames.length === 1 ? '' : 's'} will be gone, and they come off their shoot day shotlists.`, 'Delete storyboard', () => {
        b.frames.forEach(f => assignFrame(job, f, null)); bs.splice(bs.indexOf(b), 1); save(); go(`/job/${job.id}/board`);
      });
      setTimeout(() => el.querySelector('#nm').focus(), 250);
    });
  }

  const sceneOpen = {}, selScenes = {};
  function sendScenesSheet(job, b, ids) {
    const st = { day: '' };
    const n = ids.length, shootC = colorOf(job, 'shoot');
    sheet(`<h2 class="sh-title">Send ${n} scene${n > 1 ? 's' : ''}</h2><p class="sh-sub">Shoot days are red. A free day becomes a shoot day.</p>
      <div class="mini" id="sm"></div><p class="muted small" id="mv"></p><div class="err" id="er"></div>
      <button class="btn primary block" id="sv" data-nosave>Pick a day</button>`, el => {
      const btn = el.querySelector('#sv'), mv = el.querySelector('#mv'), er = el.querySelector('#er');
      const paint = () => {
        btn.textContent = st.day ? `Send to ${fmtDot(st.day)}` : 'Pick a day';
        const moving = b.frames.filter(f => ids.includes(f.id) && f.day && f.day !== st.day).length;
        mv.textContent = st.day && moving ? `${moving} ${moving > 1 ? 'are' : 'is'} already on another day and will move.` : '';
      };
      mountMini(el.querySelector('#sm'), { job, ym: (shootDays(job)[0] || today()).slice(0, 7), color: () => shootC, range: () => [st.day, st.day],
        hint: () => 'Tap the day to send them to.',
        pick: d => { const q = phaseAt(job, d); if (q && q.type !== 'shoot') { er.textContent = `${fmtDay(d)} is ${TYPES[q.type].short}. Pick a shoot day or a free day.`; return false; } er.textContent = ''; st.day = st.day === d ? '' : d; paint(); } });
      paint();
      btn.onclick = () => {
        if (!st.day) { er.textContent = 'Pick a day first.'; return; }
        ensureShootDay(job, st.day);
        b.frames.filter(f => ids.includes(f.id)).forEach(f => assignFrame(job, f, st.day, null));
        delete selScenes[b.id]; save(); closeSheet(); rerender();
        const d = st.day;
        toast(`${n} scene${n > 1 ? 's' : ''} sent to ${fmtShort(d)}`, () => { dayTab.shoot = 'shotlist'; go(`/job/${job.id}/day/${d}`); }, 'Open day');
      };
    });
  }
  function renderBoard(job, bid) {
    normalizeBoard(job);
    const b = boardsOf(job).find(x => x.id === bid);
    if (!b) { go(`/job/${job.id}/board`); return; }
    const frames = b.frames, shootC = colorOf(job, 'shoot');
    const sel = selScenes[bid];
    const rows = frames.map((f, k) => {
      const item = linkedItem(job, f), done = item && item.done;
      if (sel) return `<li class="frow selrow ${sel.includes(f.id) ? 'on' : ''}" data-act="seltog" data-id="${f.id}">
        <span class="tk">${sel.includes(f.id) ? ICON.check : ''}</span>
        <span class="fb"><span class="ft">${esc(f.title || 'Untitled scene')}</span>${f.loc ? `<span class="sloc">${ICON.pin}${esc(f.loc)}</span>` : ''}</span>
        ${f.day ? `<span class="dpill" style="background:${tint(shootC)};color:${deep(shootC)}">${fmtDot(f.day)}</span>` : ''}
      </li>`;
      const tp = sceneTagDots(job, f);
      return `<li class="frow ${done ? 'shot' : ''}" data-act="frame" data-id="${f.id}">
        <span class="no ${done ? 'ok' : ''}">${done ? ICON.check : k + 1}</span>
        <span class="fb"><span class="ft">${esc(f.title || 'Untitled scene')}</span>${f.loc || tp ? `<span class="fmeta">${f.loc ? `<span class="sloc">${ICON.pin}${esc(f.loc)}</span>` : ''}${tp}</span>` : ''}</span>
        <span class="iacts sacts">
          <button class="ibtn ${f.img ? 'picon' : ''}" data-act="pic" data-id="${f.id}" aria-label="${f.img ? 'Picture' : 'Add a picture'}" ${f.img ? `style="background:${tint(b.color)};color:${deep(b.color)}"` : ''}>${ICON.image}</button>
          <button class="ibtn ${f.day ? 'calset' : ''}" data-act="cal" data-id="${f.id}" aria-label="${f.day ? `Shoot day ${fmtDot(f.day)}` : 'Shoot day'}" ${f.day ? `style="color:${shootC}"` : ''}>${ICON.calendar}</button>
          <button class="ibtn" data-act="sedit" data-id="${f.id}" aria-label="Edit scene">${ICON.edit}</button>
        </span>
      </li>`;
    }).join('');
    app.innerHTML = `
      ${jobBar(job, 'board')}
      ${pathBar(job, [['Storyboards', `#/job/${job.id}/board`], [b.name, '']])}
      <div class="subbar crumbed"><h3><i class="dot hdot" style="background:${b.color}"></i>${esc(b.name)}</h3>
        <button class="icon-btn" data-act="edit" aria-label="Edit storyboard">${ICON.edit}</button></div>
      ${sel ? `<div class="selbar"><button data-act="selall">Select all</button><span class="dsep">•</span><button data-act="selnone">Deselect</button><span class="dsep">•</span><button data-act="selcancel" class="ink">Cancel</button></div>` : ''}
      <div class="scene-add" style="${sel ? 'display:none' : ''}">
        ${frames.length ? `<button class="sel-link" data-act="selstart">Select</button>` : ''}
        <button class="tchip add" data-act="scene-add" style="${sceneOpen[b.id] ? 'display:none' : ''}">${ICON.plus}Scene</button>
        <form class="add-row" id="sform" autocomplete="off" style="${sceneOpen[b.id] ? '' : 'display:none'}"><input placeholder="Scene, e.g. Wide of the table" enterkeyhint="done"><button type="submit" aria-label="Add scene">${ICON.plus}</button></form>
      </div>
      ${frames.length ? `<ul class="frows sbl ${sel ? 'selmode' : ''}">${rows}</ul>${sel ? '' : '<p class="lp-hint">Tap a scene to view · hold and drag to reorder</p>'}`
        : `<div class="empty">${ICON.board}<strong>No scenes yet</strong>Add your scenes in order, then send each one to a shoot day's shotlist.</div>`}
      ${sel ? `<button class="btn primary sendbar" data-act="selsend" ${sel.length ? '' : 'disabled'}>${sel.length ? `Send ${sel.length} to a day` : 'Tick scenes to send'}</button>` : ''}
      <input type="file" id="pf" accept="image/*" hidden>`;
    const byId = el => frames.find(f => f.id === el.dataset.id);
    let picFor = null;
    const pf = app.querySelector('#pf');
    pf.onchange = () => {
      const fl = pf.files[0]; pf.value = '';
      if (fl && picFor) compressImage(fl).then(d => { picFor.img = d; save(); rerender(); }).catch(() => toast("Couldn't read that image."));
    };
    const sf = app.querySelector('#sform');
    sf.onsubmit = e => {
      e.preventDefault();
      const v = sf.querySelector('input').value.trim();
      if (!v) return;
      frames.push({ id: uid(), title: v, note: '', img: '', day: null, itemId: null });
      save(); rerender();
      const i = app.querySelector('#sform input'); if (i) i.focus();
    };
    if (sceneOpen[b.id]) setTimeout(() => { const i = app.querySelector('#sform input'); if (i && document.activeElement !== i) i.focus(); }, 0);
    sf.querySelector('input').addEventListener('blur', () => setTimeout(() => {
      if (!app.querySelector('#sform') || app.querySelector('#sform input') === document.activeElement) return;
      if (!app.querySelector('#sform input').value.trim()) { sceneOpen[b.id] = false; app.querySelector('#sform').style.display = 'none'; app.querySelector('[data-act=scene-add]').style.display = ''; }
    }, 150));
    ACT = {
      back: () => go(`/job/${job.id}/board`),
      edit: () => boardSheet(job, b),
      frame: el => frameCard(job, b, byId(el)),
      selstart: () => { selScenes[b.id] = []; rerender(); },
      selcancel: () => { delete selScenes[b.id]; rerender(); },
      selall: () => { selScenes[b.id] = frames.map(f => f.id); rerender(); },
      selnone: () => { selScenes[b.id] = []; rerender(); },
      seltog: el => { const a = selScenes[b.id], id = el.dataset.id; selScenes[b.id] = a.includes(id) ? a.filter(x => x !== id) : [...a, id]; rerender(); },
      selsend: () => { if (selScenes[b.id].length) sendScenesSheet(job, b, selScenes[b.id]); },
      'scene-add': () => { sceneOpen[b.id] = true; app.querySelector('[data-act=scene-add]').style.display = 'none'; sf.style.display = ''; sf.querySelector('input').focus(); },
      pic: (el, e) => { e.stopPropagation(); const f = byId(el); if (f.img) frameCard(job, b, f); else { picFor = f; pf.click(); } },
      cal: (el, e) => { e.stopPropagation(); frameDaySheet(job, b, byId(el), true); },
      sedit: (el, e) => { e.stopPropagation(); frameSheet(job, b, byId(el)); },
    };
    if (!sel) bindFrameDrag(job, b);
  }

  // frames: hold, then drag up or down to reorder
  // hold a row, then drag it up or down; onDrop gets the new order of data-sid values
  function bindSortDrag(box, rowSel, onDrop) {
    if (!box) return;
    let li = null, timer = null, y0 = 0, base = 0, dragging = false;
    const place = y => { li.style.transform = `translateY(${y - y0 - (li.offsetTop - base)}px)`; };
    box.addEventListener('pointerdown', e => {
      const r = e.target.closest(rowSel);
      if (!r || e.target.closest('.shtick, a, input')) return;   // the whole row can be held, except its tick box
      li = r; y0 = e.clientY; base = r.offsetTop; dragging = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        dragging = true; li.classList.add('dragging'); box.classList.add('sorting');
        try { li.setPointerCapture(e.pointerId); } catch (err) {}
        if (navigator.vibrate) navigator.vibrate(12);
      }, 380);
    });
    box.addEventListener('pointermove', e => {
      if (!li) return;
      if (!dragging) { if (Math.abs(e.clientY - y0) > 10) { clearTimeout(timer); li = null; } return; }
      place(e.clientY);
      const r = li.getBoundingClientRect(), mid = r.top + r.height / 2;
      const prev = li.previousElementSibling, next = li.nextElementSibling;
      if (prev && prev.matches(rowSel) && mid < prev.getBoundingClientRect().top + prev.offsetHeight / 2) { box.insertBefore(li, prev); place(e.clientY); }
      else if (next && next.matches(rowSel) && mid > next.getBoundingClientRect().top + next.offsetHeight / 2) { box.insertBefore(next, li); place(e.clientY); }
    });
    box.addEventListener('touchmove', e => { if (dragging) e.preventDefault(); }, { passive: false });
    const end = () => {
      clearTimeout(timer);
      if (!li) return;
      const r = li; li = null;
      if (!dragging) return;
      dragging = false; r.classList.remove('dragging'); box.classList.remove('sorting'); r.style.transform = '';
      const stop = ev => { ev.stopPropagation(); ev.preventDefault(); document.removeEventListener('click', stop, true); };
      document.addEventListener('click', stop, true); setTimeout(() => document.removeEventListener('click', stop, true), 200);
      onDrop([...box.querySelectorAll(rowSel)].map(x => x.dataset.sid));
    };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
  }
  function bindFrameDrag(job, b) {
    const ul = app.querySelector('.frows.sbl');
    if (!ul) return;
    let li = null, timer = null, y0 = 0, base = 0, dragging = false;
    const place = y => { li.style.transform = `translateY(${y - y0 - (li.offsetTop - base)}px)`; };
    ul.addEventListener('pointerdown', e => {
      const r = e.target.closest('.frow');
      if (!r || e.target.closest('.ibtn')) return;
      li = r; y0 = e.clientY; base = r.offsetTop; dragging = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        dragging = true; li.classList.add('dragging');
        try { li.setPointerCapture(e.pointerId); } catch (err) {}
        if (navigator.vibrate) navigator.vibrate(12);
      }, 380);
    });
    ul.addEventListener('pointermove', e => {
      if (!li) return;
      if (!dragging) { if (Math.abs(e.clientY - y0) > 10) { clearTimeout(timer); li = null; } return; }
      place(e.clientY);
      const r = li.getBoundingClientRect(), mid = r.top + r.height / 2;
      const prev = li.previousElementSibling, next = li.nextElementSibling;
      if (prev && mid < prev.getBoundingClientRect().top + prev.offsetHeight / 2) { ul.insertBefore(li, prev); place(e.clientY); }
      else if (next && mid > next.getBoundingClientRect().top + next.offsetHeight / 2) { ul.insertBefore(next, li); place(e.clientY); }
    });
    ul.addEventListener('touchmove', e => { if (dragging) e.preventDefault(); }, { passive: false });
    const end = () => {
      clearTimeout(timer);
      if (!li) return;
      const r = li; li = null;
      if (!dragging) return;
      dragging = false;
      const stop = ev => { ev.stopPropagation(); ev.preventDefault(); document.removeEventListener('click', stop, true); };
      document.addEventListener('click', stop, true); setTimeout(() => document.removeEventListener('click', stop, true), 200);
      const ids = [...ul.querySelectorAll('.frow')].map(x => x.dataset.id);
      b.frames.sort((a, c) => ids.indexOf(a.id) - ids.indexOf(c.id));
      save(); rerender();
    };
    ul.addEventListener('pointerup', end);
    ul.addEventListener('pointercancel', end);
  }

  // shoot-day picker for a frame: calendar, dots on days with tags, then pick the tag
  function framePicker(box, job, st, onChange) {
    const shootC = colorOf(job, 'shoot');
    box.innerHTML = `<div class="mini" id="fpm"></div><div id="fpt"></div><div class="err" id="fpe"></div>`;
    const err = box.querySelector('#fpe');
    const paintTags = () => {
      const tags = st.day ? shootTagsOn(job, st.day) : [];
      const t = box.querySelector('#fpt');
      if (!tags.length) { t.innerHTML = ''; return; }
      t.innerHTML = `<label class="f">Tag on ${esc(fmtDay(st.day))}</label><div class="chips">${[{ id: '', name: 'No tag' }, ...tags].map(x => `<button type="button" class="chip ${(st.tag || '') === x.id ? 'on' : ''}" data-t="${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
      t.querySelectorAll('[data-t]').forEach(c => c.onclick = () => { st.tag = c.dataset.t || null; paintTags(); onChange && onChange(); });
    };
    mountMini(box.querySelector('#fpm'), {
      job, ym: (st.day || shootDays(job)[0] || today()).slice(0, 7),
      color: () => shootC, range: () => [st.day, st.day],
      dot: d => shootTagsOn(job, d).length > 0,
      hint: () => 'Tap a shoot day, or a free day to make it one. A dot means the day has tags.',
      pick: d => {
        const q = phaseAt(job, d);
        if (q && q.type !== 'shoot') { err.textContent = `${fmtDay(d)} is already ${TYPES[q.type].short}. Pick a free day or a shoot day.`; return false; }
        err.textContent = '';
        if (st.day === d) { st.day = ''; st.tag = null; } else { st.day = d; if (!shootTagsOn(job, d).some(t => t.id === st.tag)) st.tag = null; }
        paintTags(); onChange && onChange();
      },
    });
    paintTags();
  }

  // read-only scene card: day row with Change day / Go to day, pencil to edit
  // scene card: a pop-up over whatever you're on, so closing it keeps your place
  function frameCard(job, b, f, onClose) {
    if (!f) return;
    const k = b.frames.indexOf(f) + 1, item = linkedItem(job, f);
    const tn = f.day && f.tag ? tagNameOn(job, f.day, f.tag) : '';
    closeModal();
    const m = document.createElement('div'); m.className = 'modal-root'; m.id = 'modal-root';
    m.innerHTML = `<div class="modal-bg"></div><div class="modal fc-modal" role="dialog" aria-label="${esc(f.title || 'Scene')}">
      <div class="modal-h fc-h"><span class="frno" style="background:${b.color}">${item && item.done ? ICON.check : k}</span><h2>${esc(f.title || 'Untitled scene')}</h2><button class="icon-btn" id="ed" aria-label="Edit scene">${ICON.edit}</button><button class="icon-btn" id="mx" aria-label="Close">${ICON.close}</button></div>
      <div class="modal-b">
      ${f.loc ? `<p class="card-line">${ICON.pin}${esc(f.loc)}</p>` : ''}
      ${sceneTagPills(job, f) ? `<div class="fmeta sc-tags">${sceneTagPills(job, f)}</div>` : ''}
      <div class="sc-day">
        <span class="grow">${f.day ? `${ICON.calendar}<b>${fmtDot(f.day)}</b>${tn ? ` · ${esc(tn)}` : ''}${item && item.done ? ' · shot' : ''}` : `<span class="muted">Not on a shoot day yet</span>`}</span>
        <button class="btn xs" id="cal">${f.day ? 'Change day' : 'Add day'}</button>
        ${f.day ? `<button class="btn xs" id="go">Go to day</button>` : ''}
      </div>
      ${f.img ? `<img class="fcard-img" src="${f.img}" alt="">` : ''}
      ${f.note ? noteCheckHtml(f) : ''}</div></div>`;
    sheetRoot.after(m);
    const close = () => { closeModal(); if (onClose) onClose(); };
    m.querySelector('.modal-bg').onclick = close; m.querySelector('#mx').onclick = close;
    bindNoteCheck(m, f);
    m.querySelector('#ed').onclick = () => { closeModal(); frameSheet(job, b, f); };
    m.querySelector('#cal').onclick = () => { closeModal(); frameDaySheet(job, b, f); };
    const g = m.querySelector('#go'); if (g) g.onclick = () => { closeModal(); dayTab.shoot = 'shotlist'; closeSheet(); go(`/job/${job.id}/day/${f.day}`); };
  }
  function frameDaySheet(job, b, f, back) {
    const st = { day: f.day || '', tag: f.tag || null };
    sheet(`<h2 class="sh-title">Shoot day</h2><p class="sh-sub">${esc(f.title || 'Untitled scene')}</p><div id="fp"></div>
      <button class="btn primary block" id="sv">Save</button>`, el => {
      framePicker(el.querySelector('#fp'), job, st);
      el.querySelector('#sv').onclick = () => {
        ensureShootDay(job, st.day); assignFrame(job, f, st.day, st.tag); save();
        closeSheet(); rerender(); if (!back) frameCard(job, b, f);
      };
    });
  }

  // from a shoot day: pick a storyboard, then tick the frames to send here
  function sendFramesSheet(job, s, bid) {
    const bs = boardsOf(job);
    const done = () => { closeSheet(); rerender(); };
    if (!bid) {
      sheet(`<h2 class="sh-title">Storyboards</h2><p class="sh-sub">Pick one to send its scenes to ${esc(fmtDay(s))}.</p>
        ${bs.length ? `<div class="sbgrid sm">${bs.map(b => boardCard(b, `data-b="${b.id}"`)).join('')}</div>` : '<p class="muted small">No storyboards yet.</p>'}
        <button class="btn block" id="nb">${ICON.plus}New storyboard</button>`, el => {
        el.querySelectorAll('[data-b]').forEach(x => x.onclick = () => sendFramesSheet(job, s, x.dataset.b));
        el.querySelector('#nb').onclick = () => boardSheet(job, null, nb => sendFramesSheet(job, s, nb.id));
      });
    } else {
      const b = bs.find(x => x.id === bid);
      if (!b) return;
      const rows = () => b.frames.length ? b.frames.map((f, k) => `<button class="pk ${f.day === s ? 'on' : ''}" data-f="${f.id}"><span class="tk">${f.day === s ? ICON.check : ''}</span>
          <span class="grow"><span class="nm1">${k + 1}. ${esc(f.title || 'Untitled scene')}</span>${f.day && f.day !== s ? `<span class="catp">${esc(fmtShort(f.day))}</span>` : ''}</span>
          ${f.img ? `<img class="fimg-xs" src="${f.img}" alt="">` : ''}</button>`).join('') : '<p class="muted small">No scenes in this storyboard yet.</p>';
      sheet(`<div class="card-h"><button class="icon-btn" id="bk" aria-label="Back">${ICON.back}</button><h2 class="sh-title"><i class="dot hdot" style="background:${b.color}"></i>${esc(b.name)}</h2></div>
        <p class="sh-sub">Tick the scenes to shoot on ${esc(fmtDay(s))}.${CUR.tag ? ` They get the ${esc(tagNameOn(job, s, CUR.tag))} tag.` : ''}</p>
        <div class="pcol" id="fl">${rows()}</div>
        <button class="btn primary block" id="dn">Done</button>`, el => {
        const bind = () => el.querySelectorAll('[data-f]').forEach(x => x.onclick = () => {
          const f = b.frames.find(y => y.id === x.dataset.f);
          if (f.day === s) assignFrame(job, f, null); else assignFrame(job, f, s, CUR.tag || null);
          save(); el.querySelector('#fl').innerHTML = rows(); bind();
        });
        bind();
        el.querySelector('#bk').onclick = () => sendFramesSheet(job, s);
        el.querySelector('#dn').onclick = done;
      });
    }
    sheetRoot.querySelector('.backdrop').onclick = done;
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

  // storyboard scene tags: name + colour, shared across the job's storyboards
  const SCENE_SUGGEST = [['Wide', '#7FA7C9'], ['Medium', '#86B59B'], ['Close-up', '#E59A8C'], ['Detail', '#C69BC9'], ['Insert', '#D98FA8'],
    ['Establishing', '#7DB9B6'], ['B-roll', '#B9A68F'], ['Product', '#A9B86B'], ['Talent', '#E3B566'], ['Dialogue', '#9C8FD0'], ['Drone', '#6FA3B5'], ['Slow-mo', '#C9A27E']];
  const SCENE_COLORS = [...new Set([...BLK_SWATCH, '#E3B566', '#9C8FD0', '#6FA3B5', '#C9A27E'])];
  const sceneTags = job => (job.sceneTags ||= []);
  const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  const sceneTagList = (job, f) => (f.stags || []).map(id => sceneTags(job).find(t => t.id === id)).filter(Boolean).sort(byName);
  // with words: scene preview and shotlist. On the storyboard list they're coloured dots
  const sceneTagPills = (job, f) => sceneTagList(job, f)
    .map(t => `<span class="stag" style="background:${tint(t.color)};color:${deep(t.color)}"><i style="background:${t.color}"></i>${esc(t.name)}</span>`).join('');
  const sceneTagDots = (job, f) => { const ts = sceneTagList(job, f); return ts.length ? `<span class="sdots">${ts.map(t => `<i style="background:${t.color}" title="${esc(t.name)}"></i>`).join('')}</span>` : ''; };
  function frameSheet(job, b, f, opt = {}) {
    const isNew = !f;
    let stags = f ? [...(f.stags || [])] : [];
    const frames = b.frames;
    let img = f ? f.img || '' : '';
    const st = { day: f ? f.day || '' : '', tag: f ? f.tag || null : null };
    const hasNote = !!(f && f.note);
    const dayOpen = opt.openDay || !st.day;
    const picHtml = () => img
      ? `<button type="button" class="fimg" id="pick"><img src="${img}" alt=""></button><div class="row-btns"><button type="button" class="btn sm" id="rep">Replace image</button><button type="button" class="btn sm danger" id="rm">Remove</button></div>`
      : `<button type="button" class="fold addimg" id="pick">${ICON.plus}Image</button>`;
    const dayLabel = () => st.day ? `Shoot day · ${fmtDot(st.day)}${st.tag ? ` · ${tagNameOn(job, st.day, st.tag)}` : ''}` : 'Shoot day';
    const idx = f ? frames.indexOf(f) : frames.length;
    const nav = `<div class="fnav"><button type="button" class="icon-btn" id="fprev" ${idx > 0 ? '' : 'disabled'} aria-label="Previous scene">${ICON.left}</button>
      <span class="fnav-t">Scene ${idx + 1}<span class="muted"> of ${frames.length + (isNew ? 1 : 0)}</span><button type="button" class="unsaved" id="unsv" style="display:none" aria-label="Not saved. Tap to save">${ICON.bang}Not saved</button></span>
      <button type="button" class="icon-btn" id="fnext" aria-label="${idx < frames.length - 1 ? 'Next scene' : 'Save and add a new scene'}">${idx < frames.length - 1 ? ICON.right : ICON.plus}</button></div>`;
    sheet(`${nav}<label class="f" style="margin-top:4px">Scene</label><input id="tt" placeholder="e.g. Wide of the table, family toasts" value="${esc(f ? f.title || '' : '')}">
      ${locField(job, f ? f.loc : '')}
      <label class="f">Tags</label><div class="chips clampable" id="stg"></div><div class="stmk" id="stmk" style="display:none"></div>
      <div id="pic">${picHtml()}</div>
      <input type="file" id="file" accept="image/*" hidden>
      <button type="button" class="fold ${hasNote ? 'open' : ''}" id="nf">${ICON.right}Notes</button>
      <textarea id="nt" rows="3" placeholder="Shot size, movement, lens, dialogue…" style="${hasNote ? '' : 'display:none'}">${esc(f ? f.note || '' : '')}</textarea>
      <button type="button" class="fold ${dayOpen ? 'open' : ''}" id="df">${ICON.right}<span>${esc(dayLabel())}</span></button>
      <div id="fp" style="${dayOpen ? '' : 'display:none'}"></div>
      <button class="btn primary block" id="sv">${isNew ? 'Add scene' : 'Save'}</button>
      ${isNew ? '' : `<button class="btn danger block" id="del">${ICON.trash}Delete scene</button>`}`, el => {
      const file = el.querySelector('#file');
      const bindPic = () => {
        el.querySelector('#pick').onclick = () => file.click();
        const rep = el.querySelector('#rep'); if (rep) rep.onclick = () => file.click();
        const rm = el.querySelector('#rm'); if (rm) rm.onclick = () => { img = ''; paintPic(); };
      };
      const paintPic = () => { el.querySelector('#pic').innerHTML = picHtml(); bindPic(); };
      bindPic();
      file.onchange = () => {
        const fl = file.files[0]; file.value = '';
        if (fl) compressImage(fl).then(d => { img = d; paintPic(); }).catch(() => toast("Couldn't read that image."));
      };
      const fold = (btn, box, focus) => el.querySelector(btn).onclick = () => {
        const bx = el.querySelector(box), o = bx.style.display === 'none';
        bx.style.display = o ? '' : 'none'; el.querySelector(btn).classList.toggle('open', o); if (o && focus) bx.focus();
      };
      fold('#nf', '#nt', true); fold('#df', '#fp');
      bindLoc(el);
      // scene tags: tap to toggle; + Tag offers suggestions or a custom name and colour
      const stg = el.querySelector('#stg'), stmk = el.querySelector('#stmk');
      const paintST = () => {
        stg.innerHTML = [...sceneTags(job)].sort(byName).map(t => `<button type="button" class="chip stchip ${stags.includes(t.id) ? 'on' : ''}" data-st="${t.id}" style="--tc:${t.color}"><i class="sdot"></i>${esc(t.name)}</button>`).join('')
          + `<button type="button" class="chip add-chip keep" id="stnew">${ICON.plus}Tag</button>`;
        stg.querySelectorAll('[data-st]').forEach(c => {
          let tm = null, held = false;
          c.addEventListener('pointerdown', () => { held = false; tm = setTimeout(() => { held = true; if (navigator.vibrate) navigator.vibrate(10); editST(sceneTags(job).find(t => t.id === c.dataset.st)); }, 500); });
          ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => c.addEventListener(ev, () => clearTimeout(tm)));
          c.addEventListener('contextmenu', e => e.preventDefault());
          c.onclick = () => { if (held) return; const id = c.dataset.st; stags = stags.includes(id) ? stags.filter(x => x !== id) : [...stags, id]; paintST(); };
        });
        stg.querySelector('#stnew').onclick = openST;
        clampChips(el);
      };
      const addST = (name, color) => {
        if (!name) return;
        let t = sceneTags(job).find(x => sameName(x.name, name));
        if (!t) { t = { id: uid(), name, color }; sceneTags(job).push(t); }
        if (!stags.includes(t.id)) stags.push(t.id);
        save(); stmk.style.display = 'none'; paintST();
      };
      // long-press a tag: rename, recolour or delete it (for every scene in the job)
      const editST = t => {
        if (!t) return;
        let col = t.color;
        stmk.innerHTML = `<label class="f">Edit tag</label>
          <div class="kmk-row"><button type="button" class="kmk-sw" aria-label="Colour"></button><input class="kmk-in" maxlength="14" value="${esc(t.name)}"><button type="button" class="kmk-ok" aria-label="Save tag">${ICON.check}</button></div>
          <div class="kmk-pop kmk-cols st-cols" style="display:none">${SCENE_COLORS.map(c => `<button type="button" class="kmk-c" data-c="${c}" style="--c:${c}" aria-label="Colour"></button>`).join('')}</div>
          <p class="muted small" style="margin:8px 2px 0">Changes apply to every scene with this tag.</p>
          <button type="button" class="kmk-del">${ICON.trash}Delete this tag</button>`;
        stmk.style.display = '';
        const sw = stmk.querySelector('.kmk-sw'), pop = stmk.querySelector('.st-cols'), inp = stmk.querySelector('.kmk-in');
        const paintC = () => { sw.style.background = col; pop.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x.dataset.c === col)); };
        sw.onclick = () => { pop.style.display = pop.style.display === 'none' ? '' : 'none'; };
        pop.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { col = x.dataset.c; pop.style.display = 'none'; paintC(); });
        stmk.querySelector('.kmk-ok').onclick = () => {
          const name = inp.value.trim(); if (!name) { inp.focus(); return; }
          if (sceneTags(job).some(x => x !== t && sameName(x.name, name))) { toast(`There's already a ${name} tag.`); return; }
          t.name = name; t.color = col; save(); stmk.style.display = 'none'; paintST();
        };
        stmk.querySelector('.kmk-del').onclick = () => {
          boardsOf(job).forEach(bb => bb.frames.forEach(fr => { if (fr.stags) fr.stags = fr.stags.filter(x => x !== t.id); }));
          job.sceneTags = sceneTags(job).filter(x => x !== t); stags = stags.filter(x => x !== t.id);
          save(); stmk.style.display = 'none'; paintST(); toast('Tag deleted');
        };
        paintC(); inp.focus();
      };
      const openST = () => {
        const sug = SCENE_SUGGEST.filter(([n]) => !sceneTags(job).some(t => sameName(t.name, n)));
        let col = SCENE_COLORS.find(c => !sceneTags(job).some(t => t.color === c)) || SCENE_COLORS[0];
        stmk.innerHTML = `${sug.length ? `<label class="f">Suggested</label><div class="chips clampable">${sug.map(([n, c]) => `<button type="button" class="chip stsug" data-n="${esc(n)}" data-c="${c}" style="--tc:${c}"><i class="sdot"></i>${esc(n)}</button>`).join('')}</div>` : ''}
          <label class="f">${sug.length ? 'Or make your own' : 'New tag'}</label>
          <div class="kmk-row"><button type="button" class="kmk-sw" aria-label="Colour"></button><input class="kmk-in" maxlength="14" placeholder="Tag name"><button type="button" class="kmk-ok" aria-label="Add tag">${ICON.check}</button></div>
          <div class="kmk-pop kmk-cols st-cols" style="display:none">${SCENE_COLORS.map(c => `<button type="button" class="kmk-c" data-c="${c}" style="--c:${c}" aria-label="Colour"></button>`).join('')}</div>`;
        stmk.style.display = '';
        const sw = stmk.querySelector('.kmk-sw'), pop = stmk.querySelector('.st-cols'), inp = stmk.querySelector('.kmk-in');
        const paintC = () => { sw.style.background = col; pop.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x.dataset.c === col)); };
        sw.onclick = () => { pop.style.display = pop.style.display === 'none' ? '' : 'none'; };
        pop.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { col = x.dataset.c; pop.style.display = 'none'; paintC(); });
        stmk.querySelectorAll('.stsug').forEach(x => x.onclick = () => addST(x.dataset.n, x.dataset.c));
        stmk.querySelector('.kmk-ok').onclick = () => addST(inp.value.trim(), col);
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addST(inp.value.trim(), col); } });
        paintC(); clampChips(stmk);
      };
      paintST();
      framePicker(el.querySelector('#fp'), job, st, () => { el.querySelector('#df span').textContent = dayLabel(); });
      // save what's typed; returns the scene (or null if it's a blank new one)
      const commit = () => {
        const title = el.querySelector('#tt').value.trim();
        if (!f && !title && !img && !el.querySelector('#nt').value.trim()) return null;
        const fr = f || { id: uid(), day: null, itemId: null };
        f = fr;
        fr.title = title; fr.stags = stags;
        fr.note = el.querySelector('#nt').value.trim();
        fr.img = img;
        fr.loc = el.querySelector('#loc').value.trim();
        useLoc(job, fr.loc);
        ensureShootDay(job, st.day);
        if (!frames.includes(fr)) frames.push(fr);
        assignFrame(job, fr, st.day, st.tag);
        save(); snap0 = snap(); checkDirty(); return fr;
      };
      // "! Not saved" next to Scene x of x whenever something differs from what's saved; tap it to save
      const snap = () => JSON.stringify([el.querySelector('#tt').value.trim(), el.querySelector('#loc').value.trim(), el.querySelector('#nt').value.trim(), img.length, img.slice(-40), [...stags].sort(), st.day || '', st.tag || '']);
      let snap0 = snap();
      const unsv = el.querySelector('#unsv');
      const checkDirty = () => { unsv.style.display = snap() !== snap0 ? '' : 'none'; };
      ['input', 'change', 'click'].forEach(ev => el.addEventListener(ev, () => setTimeout(checkDirty, 0)));
      unsv.onclick = e => { e.stopPropagation(); if (commit()) toast('Saved'); };
      el.querySelector('#sv').onclick = () => { commit(); closeSheet(); rerender(); };
      // step through scenes: saves this one, then opens the previous / next (or a fresh one after the last)
      const step = d => {
        const fr = commit();
        const at = fr ? frames.indexOf(fr) : frames.length;
        const to = frames[at + d];
        if (!to && d < 0) return;
        sheetCur = null; SHEET_STILL = true;
        frameSheet(job, b, to || null);
      };
      // the board behind refreshes when the drawer closes
      sheetRoot.querySelector('.backdrop').onclick = () => { closeSheet(); rerender(); };
      el.querySelector('#fprev').onclick = () => step(-1);
      el.querySelector('#fnext').onclick = () => step(1);
      if (!isNew) el.querySelector('#del').onclick = () => confirmSheet('Delete this scene?', 'It will also come off its shoot day shotlist.', 'Delete scene', () => {
        assignFrame(job, f, null); frames.splice(frames.indexOf(f), 1); save(); rerender();
      });
    });
  }

  /* ---------- Boot ---------- */
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  migrateTags();
  route();
  /* ---------- Updates ----------
     APP_V must match the number in sw.js (CACHE = 'susunset-vNN'). Add a CHANGES entry each push. */
  const APP_V = 61;
  const CHANGES = {
    61: ['Day page title bar: bigger date with the phase underneath', 'The job name now sits on the right of the Calendar bar', 'The tabs keep their gap below the Calendar bar while you scroll'],
    60: ['Day page title bar: job, date and phase on three neat rows', 'Home now lives in the ⋮ menu on day pages', 'A little more space above the day tabs'],
    59: ['Day pages: the date, phase and arrows now sit in the top bar, leaving more room for your tabs', 'Tap the phase pill to edit the phase', 'The year view button is gone from the top bar'],
    58: ['To-dos added to a block\'s notes get a hollow bullet, and ticking one ticks the to-do too', 'Slimmer tool row and filter pills'],
    57: ['Swipe a tick-box item to tick it off', 'To-do tab: filter row and "To-do today" title', 'Edit block: recent types first, Location and Shotlist fold away, add notes from your to-do list', 'Tap an hour on the schedule to add a block there, even over another one', 'Smaller tabs when the tab row is folded'],
    56: ['Scene cards now pop up over the page, so closing one keeps your place', 'Tap a storyboard pill to see its scenes in a pop-up card', 'Tap an item\'s name to open its card; tap the box only to tick it off', 'Every filter row starts on All, with a + to add a tag', 'Lightbulb tips on Notes and Stickies', 'Empty cards now say "Nothing here yet"'],
    55: ['Switching tabs now opens each tab from the top, so nothing hides under the tabs'],
    54: ['Tighter, even spacing around show less / show more'],
    53: ['Tap "show less" on the line under the tabs to fold them into one row you can swipe, and "show more" to open them again', 'The + next to the deadline and storyboard pills only adds those', 'New icons for To-do, Checklist and Notes'],
    52: ['New chevron at the right of the tool row folds the tabs into one row you can swipe sideways', 'The tool row under the tabs is the same height on every tab'],
    51: ['Schedule blocks now slide under the pinned top of the day page', 'The pinned top is shorter, with no fade at its edge'],
    50: ['Day pages have a new compact tab bar: icon tiles, 4 per row', 'Date, phase and arrows sit on one line', 'Deadline and storyboard pills sit above the tabs, deadline first', 'The top of the day page stays locked while you scroll', 'The Tabs button is gone, since the tabs never scroll away'],
    49: ['Every time block uses the same title and time size', 'Shot counts now show as a small badge on the block icon'],
    48: ['Schedule now looks like the trip planner: icon on the left of each block, times like 1 pm', 'Blocks of 30 min or less sit on one centred line; longer blocks keep text at the top', 'Overlapping blocks only step in when they start 30 min or more into another', 'Blocks show just the title, time and shot count'],
    47: ['Taller hours on the schedule, with half-hour guide lines, so blocks have more room',
      'Blocks of 40 minutes or more now show their time'],
    46: ['Blocks that start at the same time now sit side by side, on top of any block they start inside'],
    45: ['Overlapping schedule blocks now stack on top of each other, so every title and time shows in full'],
    44: ['In a schedule block, the edit and sticky buttons now sit neatly at the right of the title'],
    43: ['A schedule block\'s sticky button is always there: tap it to pick stickies, or to open them once added',
      'Stickies are shorter, with the 1/2 counter and a + under the corner',
      'Buttons and highlights are now brand coral, and icons line up neatly'],
    42: ['Add stickies to a schedule block: open the block, then pick from Stickies',
      'The sticky button on a block opens them all, with arrows to step through'],
    41: ['Select gear, assets or contacts in the job folder and send them to a day in one go',
      'Tapping into a text box no longer zooms in on iPhone'],
    40: ['Scene tags are back in the Shotlist with their names, in alphabetical order',
      'Tidier, even spacing in the scene preview'],
    39: ['Scene tags now show by name in the scene preview, not in the Shotlist',
      'Tags on items are always in alphabetical order'],
    38: ['Stickies are now one text box. Type a dash and a space to start bullet points; press Enter twice to stop'],
    37: ['Stickies on the Notes tab: coloured, titled notes in text or bullet points. Tap one to open it',
      'Schedule: tap the pencil, then select a block to move it or drag its edges to resize in 15-minute steps'],
    36: ['Every drawer with a Save button shows "Not saved" when you change something. Tap it to save',
      'A Tabs button takes you back up to the day\'s tabs once you scroll down',
      'Hold anywhere on a shot to drag it into a new order in a schedule block'],
    35: ['Shots you add straight to a Shotlist can now go in schedule blocks too, under Other shots'],
    34: ['Schedule blocks no longer show notes on the timeline. Tap a block to see them'],
    33: ['Hold and drag to reorder shots in a schedule block',
      'Tap a note in a scene or schedule block preview to cross it out'],
    32: ['The scene editor shows "Not saved" when you change something. Tap it to save',
      'Scene x of x and its arrows stay pinned at the top while you scroll'],
    31: ['Long-press a scene tag to rename it, change its colour or delete it'],
    30: ['Storyboard scenes can have colour-coded tags like Wide, Close-up and Detail, or your own',
      'Scene tags show by name in the Shotlist and as colour dots on the storyboard',
      'Step through scenes with the arrows at the top of the scene editor',
      'A shot scene now gets a tick on its number',
      'Schedule blocks show how many shots they have',
      'Long tag lists fold away with View more',
      'New laptop icon for gear tags'],
    29: ['Lists have a pencil to select items (select all, delete) and a bin to clear them',
      'Make your own schedule block types with an icon, a colour and a name: tap + Custom',
      'Copy and clear a day\'s schedule with the two icons above it',
      'Hide done is now just an eye'],
    28: ['Storyboards on a day are now buttons like the rest, with the storyboard icon on the right',
      'The (!) on day buttons now sits neatly on the right edge'],
    27: ['Day pages have a new button layout: Schedule and To-do sit up top, and Notes now has its own tab',
      'Tap + on a day to add Client notes, a Storyboard, Team, a Checklist, Links or a Deadline',
      'Every day can have a schedule now, not just shoot days',
      'Tags can be icons: pick a suggested one or give your own tag an icon',
      'Long item names no longer get covered by their tags'],
    26: ['Shoot days open on the Schedule tab first',
      'The schedule opens straight at your first block',
      'Clear a whole day\'s schedule, or copy it to another day'],
    25: ['Unticked to-dos carry forward to today automatically (switch it off under Settings in the ⋮ menu)',
      'Long-press a to-do to move it to the previous day, next day or any day',
      'Today now has a ring on the calendar',
      'Slightly darker background',
      'Updates now install on their own when you open the app, so no more removing and re-adding it'],
  };
  function whatsNew() {
    const seen = S.ui.seenV || 0;
    if (seen >= APP_V) return;
    S.ui.seenV = APP_V; save();
    const items = Object.keys(CHANGES).map(Number).filter(v => v > seen).sort((a, b) => b - a).flatMap(v => CHANGES[v]);
    if (!seen && !S.jobs.length) return; // brand-new install: nothing to announce
    if (!items.length) return;
    sheet(`<h2 class="sh-title">SusunSet Updated!</h2>
      <ul class="wn">${items.map(t => `<li><span class="wn-i">${ICON.checkSm}</span><span>${esc(t)}</span></li>`).join('')}</ul>
      <button class="btn primary block" id="ok">Got it</button>`, el => { el.querySelector('#ok').onclick = closeSheet; });
  }
  whatsNew();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      // The home-screen app often resumes without reloading. When it comes back, check for a newer version.
      const check = () => fetch('sw.js?t=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).then(t => {
        const m = t.match(/susunset-v(\d+)/); const v = m ? +m[1] : 0;
        if (v <= APP_V) return;
        reg.update().catch(() => {});
        if (sessionStorage.getItem('ss-reload') === String(v)) return; // only try once per version
        sessionStorage.setItem('ss-reload', String(v));
        setTimeout(() => location.reload(), 300);
      }).catch(() => {});
      check();
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    }).catch(() => {});
  }
})();
