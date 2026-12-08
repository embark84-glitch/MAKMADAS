/* مكمداس — الهيكل: الدخول، التنقل، لوحة الأوامر، مهامي، لوحة المتابعة */
'use strict';
const APP = { me: null, view: null, editing: null, navOpen: false, reloadDocRef(id) { if (APP.editing && APP.editing.id === id) APP.editing = S.docs.find(d => d.id === id) || APP.editing; } };
const ACCOUNTS = [{ email: 'demo@makmadas.ly', pass: 'Demo@2026', name: 'المستخدم التجريبي' }, { email: 'abdulrahman@makmadas.ly', pass: 'Makmadas@Dev26', name: 'م. عبد الرحمن (مطوّر)', dev: true }];
let DEMO = ACCOUNTS[0];
try { const a = ACCOUNTS.find(x => x.email === sessionStorage.getItem('mk_acct')); if (a) DEMO = a; } catch (e) {}
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const IC = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6', box: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10', tool: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01', pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5', brief: 'M3 7h18v13H3zM8 7V4h8v3M3 12h18',
  cert: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM8.5 12l2.5 2.5 5-5', check: 'M20 6 9 17l-5-5', clip: 'M9 3h6v3H9zM6 5h12v16H6zM9 11h6M9 15h4', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  bank: 'M3 9l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18', bill: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', cart: 'M3 4h2l2.5 11h11L21 7H6M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2M18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2',
  users: 'M16 20v-1a4 4 0 0 0-8 0v1M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1a3 3 0 0 0-2.4-2.9M17 5.3a3 3 0 0 1 0 5.4', log: 'M4 5h16M4 10h16M4 15h10M4 20h7',
  phone: 'M7 2h10v20H7zM11 18h2', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-5-5', plus: 'M12 5v14M5 12h14',
  truck: 'M2 6h11v10H2zM13 9h4l4 4v3h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4', inbox: 'M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z',
  alert: 'M12 3 2 20h20zM12 10v4M12 17h.01', x: 'M6 6l12 12M18 6 6 18', scan: 'M4 7V4h3M17 4h3v3M20 17v3h-3M7 20H4v-3M7 12h10', wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  undo: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11', gauge: 'M12 14l4-4M3 14a9 9 0 0 1 18 0M12 14h.01',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', out: 'M14 3h7v7M21 3l-9 9M19 14v6H4V5h6', download: 'M12 3v12M7 10l5 5 5-5M4 21h16', move: 'M5 9l-3 3 3 3M19 9l3 3-3 3M2 12h20',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3', play: 'M7 4v16l13-8z', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2M14 18h2v2M18 18h2v2M7 7h.01M17 7h.01M7 17h.01', dots: 'M5 12h.01M12 12h.01M19 12h.01', sync: 'M20 11A8 8 0 0 0 5.3 6.3L4 8M4 4v4h4M4 13a8 8 0 0 0 14.7 4.7L20 16M20 20v-4h-4', chev: 'M15 6l-6 6 6 6', edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4', camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8', wifi: 'M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01', menu: 'M3 6h18M3 12h18M3 18h18', logout: 'M15 3h5v18h-5M10 17l5-5-5-5M15 12H3', key: 'M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z'
};
const ic = (n, c = 'ic') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n] || IC.doc}"/></svg>`;
const LOGO = `<svg viewBox="0 0 32 32"><path d="M16 2 28 9v14l-12 7L4 23V9z" fill="#f2b705"/><path d="M16 2v14L4 9zM16 16l12-7v14z" fill="#5fc1c9"/><path d="M16 16v14L4 23V9z" fill="#2a8a93"/></svg>`;

const canCost = () => ['manager', 'accountant', 'finance', 'viewer', 'supervisor'].includes(APP.me.role);
const CREATE = { REC: ['storekeeper', 'supervisor'], SHP: ['storekeeper', 'supervisor'], ISS: ['storekeeper'], CON: ['storekeeper', 'supervisor'], WOF: ['storekeeper', 'supervisor'], MRQ: ['supervisor', 'storekeeper'], LOS: ['storekeeper', 'supervisor'], RCV: ['storekeeper', 'supervisor'], USG: ['storekeeper', 'supervisor'] };
const canCreate = t => (CREATE[t] || []).includes(APP.me.role);
const badge = (txt, cls = '') => `<span class="b ${cls}">${esc(txt)}</span>`;
const stBadge = s => badge(TOOL_STATES[s].name, TOOL_STATES[s].cls);
const DOC_ST = { draft: ['مسودة', ''], pending: ['بانتظار الاعتماد', 'warn'], pending_exc: ['بانتظار اعتماد الاستثناء', 'warn'], posted: ['مرحَّل', 'ok'], reversed: ['معكوس', 'bad'] };
const docBadge = d => badge(DOC_ST[d.status][0], DOC_ST[d.status][1]);
const docRef = d => d.number || d.tmp;

/* ---------- toast & modal ---------- */
function toast(msg, kind = '', undo) {
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = `<span>${esc(msg)}</span>` + (undo ? '<button>تراجع</button>' : '');
  $('.toasts').appendChild(t); if (undo) t.querySelector('button').onclick = () => { undo(); t.remove(); };
  setTimeout(() => t.remove(), undo ? 7000 : 4500);
}
function modal(title, body, foot, onMount) {
  closeModal(); const o = document.createElement('div'); o.className = 'ov'; o.id = 'ov';
  o.innerHTML = `<div class="mod" role="dialog" aria-modal="true"><div class="mh"><h2 style="margin:0">${title}</h2><button class="iconbtn" data-close aria-label="إغلاق">${ic('x')}</button></div><div class="mb">${body}</div>${foot ? `<div class="mf">${foot}</div>` : ''}</div>`;
  document.body.appendChild(o); o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-close]')) closeModal(); });
  if (onMount) onMount(o); const f = o.querySelector('input,select,textarea'); if (f) f.focus(); return o;
}
function closeModal() { const o = $('#ov'); if (o) o.remove(); }
function askReason(title, cb, ph = 'اكتب السبب') {
  modal(title, `<label class="f">السبب <i>*</i></label><textarea class="in" id="rsn" placeholder="${ph}"></textarea><div class="hint">السبب إلزامي ويُسجَّل في سجل التدقيق.</div>`, `<button class="btn p" id="rok">تأكيد</button><button class="btn" data-close>إلغاء</button>`,
    o => { o.querySelector('#rok').onclick = () => { const v = o.querySelector('#rsn').value.trim(); if (!v) { toast('السبب إلزامي', 'bad'); return; } closeModal(); cb(v); }; });
}

/* ---------- login ---------- */
function renderLogin() {
  document.body.innerHTML = `<div class="login"><section class="lg-l"><div class="brand" style="padding:0">${LOGO}<span>مكمداس</span></div>
  <h1>المخزون والمعدات لقطاع النفط والغاز، بدقة لا تقبل الخطأ</h1>
  <p style="margin:0;max-width:56ch">أين الأداة؟ هل هي سارية ومعتمدة؟ على أي مشروع تُحمَّل تكلفتها؟ ومن أذِن بحركتها؟ مكمداس يجيب عن الأسئلة الأربعة لكل صنف وأداة، ويمنع الخطأ قبل وقوعه.</p>
  <div class="feat"><div><b>9</b>أدوار بصلاحيات بالدور والموقع</div><div><b>5</b>مسارات عمل كاملة قابلة للتجربة</div><div><b>0</b>رصيد سالب أو أداة بشهادة منتهية</div><div><b>Ctrl K</b>للوصول لأي شيء من لوحة الأوامر</div></div>
  <p class="small" style="margin:0;color:#8fb3b5">نسخة محاكاة للعرض والتجربة: تعمل في متصفحك وبياناتها تجريبية بالكامل، لا تُرسل أي بيانات لأي خادم.</p></section>
  <section class="lg-r"><form class="lgbox" id="lf"><h1 style="font-size:26px">تسجيل الدخول</h1><p class="muted" style="margin:0">ادخل بالحساب التجريبي واختر الدور الذي تريد تجربته.</p>
  <div class="demo"><div class="row"><b>الحساب التجريبي</b><span class="sp"></span><button type="button" class="btn sm" id="fill">${ic('key')}املأ تلقائيًا</button></div>
  <div class="small" style="margin-top:6px">الاسم: <b>${DEMO.name}</b></div><div class="small">البريد: <code>${DEMO.email}</code></div><div class="small">كلمة المرور: <code>${DEMO.pass}</code></div></div>
  <label class="f" for="em">البريد الإلكتروني</label><input class="in" id="em" type="email" autocomplete="username" dir="ltr" required>
  <label class="f" for="pw" style="margin-top:10px">كلمة المرور</label><input class="in" id="pw" type="password" autocomplete="current-password" dir="ltr" required>
  <label class="f" style="margin-top:14px">ادخل بدور</label><div class="roles">${S.users.map((u, i) => `<button type="button" data-u="${u.id}" class="${i === 0 ? 'on' : ''}">${esc(ROLES[u.role].name)}<small>${esc(u.name)}</small></button>`).join('')}</div>
  <div id="lerr" class="al bad hide" style="margin-top:12px"></div>
  <button class="btn p" style="width:100%;margin-top:16px;height:46px;justify-content:center">دخول</button>
  <p class="small muted">يمكنك تبديل الدور في أي وقت من الشريط العلوي، وإعادة البيانات التجريبية من «سيناريوهات التجربة».</p></form></section></div><div class="toasts"></div>`;
  let pick = 'u1';
  $$('.roles button').forEach(b => b.onclick = () => { $$('.roles button').forEach(x => x.classList.remove('on')); b.classList.add('on'); pick = b.dataset.u; });
  $('#fill').onclick = () => { $('#em').value = ACCOUNTS[0].email; $('#pw').value = ACCOUNTS[0].pass; };
  $('#lf').onsubmit = e => { e.preventDefault();
    const acct = ACCOUNTS.find(a => a.email === $('#em').value.trim().toLowerCase() && a.pass === $('#pw').value); if (acct) { DEMO = acct; try { sessionStorage.setItem('mk_acct', acct.email); } catch (x) {} }
    if (!acct) { const el = $('#lerr'); el.classList.remove('hide'); el.textContent = 'البريد أو كلمة المرور غير صحيحة. استخدم بيانات الحساب التجريبي الظاهرة أعلاه.'; return; }
    try { sessionStorage.setItem('mk_me', pick); } catch (x) {}
    APP.me = user(pick); location.hash = '#home'; boot(); };
}

/* ---------- shell: icon rail + scoped search ---------- */
function navAll() {
  const r = APP.me.role, any = () => true, not = (...x) => () => !x.includes(r), only = (...x) => () => x.includes(r);
  const pend = S.docs.filter(d => (d.status === 'pending' || d.status === 'pending_exc') && canApprove(d, APP.me).ok).length;
  const insp = r === 'qaqc' ? inspectionQueue().length : 0;
  return [
    ['العمليات', [
      { id: 'home', t: 'لوحتي', ic: 'home', v: any, n: tasks(APP.me).length },
      { id: 'documents', t: 'المستندات', ic: 'doc', v: not('admin') },
      { id: 'stock', t: 'المخزون', ic: 'box', v: not('admin') },
      { id: 'tools', t: 'الأصول', ic: 'tool', v: not('admin') },
      { id: 'items', t: 'الأصناف', ic: 'tag', v: any },
      { id: 'locations', t: 'المواقع', ic: 'pin', v: any },
      { id: 'projects', t: 'المشاريع', ic: 'brief', v: any },
      { id: 'certificates', t: 'الشهادات', ic: 'cert', v: not('admin') },
      { id: 'site', t: 'الموقع', ic: 'phone', v: only('supervisor', 'storekeeper') }]],
    ['الرقابة', [
      { id: 'approvals', t: 'الاعتمادات', ic: 'check', v: only('manager', 'finance', 'qaqc', 'accountant', 'viewer'), n: pend },
      { id: 'inspections', t: 'الفحص', ic: 'cert', v: only('qaqc', 'manager', 'storekeeper'), n: insp },
      { id: 'repairs', t: 'الإصلاح', ic: 'wrench', v: only('technician', 'qaqc', 'manager', 'storekeeper') },
      { id: 'counts', t: 'الجرد', ic: 'clip', v: only('manager', 'storekeeper', 'supervisor', 'accountant', 'finance', 'viewer') },
      { id: 'reports', t: 'التقارير', ic: 'chart', v: not('admin') },
      { id: 'audit', t: 'التدقيق', ic: 'log', v: only('accountant', 'admin', 'viewer', 'finance') },
      { id: 'dashboard', t: 'اللوحة الكلاسيكية', ic: 'grid', v: not('admin', 'technician') }]],
    ['المالية والفوترة', [
      { id: 'finance', t: 'المالية', ic: 'bank', v: only('accountant', 'finance', 'viewer', 'manager') },
      { id: 'billing', t: 'الفوترة', ic: 'bill', v: only('accountant', 'finance', 'supervisor', 'viewer') },
      { id: 'purchasing', t: 'المشتريات', ic: 'cart', v: only('manager', 'storekeeper', 'accountant', 'viewer') }]],
    ['الإدارة', [{ id: 'users', t: 'المستخدمون', ic: 'users', v: only('admin', 'viewer') }]],
    ['عن هذه النسخة', [{ id: 'guide', t: 'سيناريوهات التجربة', ic: 'play', v: any }, { id: 'critique', t: 'مواصفة تجربة المستخدم', ic: 'bulb', v: any }]]
  ];
}
const navDef = () => navAll().map(([sec, its]) => [sec, its.map(i => [i.id, i.t, i.ic, i.v, i.n])]);
const PRIMARY = { storekeeper: ['home', 'documents', 'tools', 'stock', 'counts', 'reports'], supervisor: ['home', 'site', 'documents', 'tools', 'billing', 'reports'], qaqc: ['home', 'inspections', 'approvals', 'certificates', 'tools', 'reports'], manager: ['home', 'approvals', 'tools', 'stock', 'projects', 'reports'], accountant: ['home', 'finance', 'approvals', 'billing', 'reports', 'audit'], admin: ['home', 'users', 'audit', 'items', 'locations'], technician: ['home', 'repairs', 'tools', 'certificates'], finance: ['home', 'approvals', 'finance', 'billing', 'reports'], viewer: ['home', 'reports', 'dashboard', 'finance', 'audit'] };
const ALIAS = { doc: 'documents', unit: 'tools', count: 'counts', item: 'items', inbox: 'home' };
const curView = () => { const c = (location.hash || '#home').slice(1).split('-')[0] || 'home'; return ALIAS[c] || c; };
const initials = n => n.split(' ').map(x => x[0]).join('').slice(0, 2);
function navFlat() { const out = []; navAll().forEach(([sec, its]) => its.filter(i => i.v()).forEach(i => out.push({ ...i, sec }))); return out; }
function renderShell() {
  const cur = curView(), flat = navFlat();
  const prim = (PRIMARY[APP.me.role] || ['home']).map(id => flat.find(i => i.id === id)).filter(Boolean);
  const link = (i, cls = '') => `<a href="#${i.id}" class="${cls} ${cur === i.id ? 'on' : ''}" ${cur === i.id ? 'aria-current="page"' : ''}>${ic(i.ic)}<span>${i.t}</span>${i.n ? `<span class="cnt">${i.n}</span>` : ''}</a>`;
  const inMore = !prim.some(i => i.id === cur);
  const al = alerts().filter(a => a.roles.includes(APP.me.role) && !S.dismissed[a.key]);
  const q = S.queue.length, held = (S.held || []).filter(h => !h.done).length;
  return `<div class="shell"><nav class="rail" id="rail" aria-label="التنقل الرئيسي"><button class="me" id="meb" title="${esc(APP.me.name)} · ${esc(ROLES[APP.me.role].name)}">${esc(initials(APP.me.name))}</button>
  ${prim.map(i => link(i)).join('')}<button class="nv ${inMore ? 'on' : ''}" id="moreb" aria-expanded="false">${ic('dots')}<span>المزيد</span></button><div class="logo" title="مكمداس">${LOGO}</div></nav>
  <div><header class="top"><div class="co hm"><b>مكمداس</b>${esc(S.company.name)}</div>
  <div class="srch" id="srch" role="search"><select id="gscope" aria-label="نطاق البحث">${SCOPES.filter(s => s[2]()).map(s => `<option value="${s[0]}" ${APP.scope === s[0] ? 'selected' : ''}>${s[1]}</option>`).join('')}</select><input id="gs" placeholder="ابحث بالاسم أو الرمز، عربي أو English…" autocomplete="off" aria-label="بحث شامل" role="combobox" aria-expanded="false" aria-controls="sres"><span class="sic">${ic('search')}</span><div class="sres hide" id="sres" role="listbox"></div></div>
  <button class="netpill ${S.offline ? 'off' : ''}" id="net" title="مركز المزامنة"><i></i><span>${S.offline ? 'غير متصل' + (q ? ' · ' + q : '') : 'متصل'}</span></button>
  <button class="cb hm" id="newb" title="عملية جديدة (N)" aria-label="عملية جديدة">${ic('plus')}</button>
  <button class="cb" id="scanb" title="امسح باركود أو QR" aria-label="امسح">${ic('qr')}</button>
  <button class="cb" id="bell" aria-label="التنبيهات">${ic('bell')}${al.length ? `<span class="dot">${al.length}</span>` : ''}</button>
  <button class="cb" id="gear" aria-label="الإعدادات والحساب">${ic('gear')}</button></header>
  ${S.offline || q || held ? `<div class="ribbon">${ic('wifi')}<span>${S.offline ? 'وضع دون اتصال (محاكاة): العمليات تُحفظ على هذا الجهاز وتُرسل بترتيبها عند عودة الاتصال.' : ''} ${q ? q + ' عمليات محفوظة على الجهاز.' : ''} ${held ? held + ' عمليات محجوزة كتكرار محتمل تنتظر قرار المدير.' : ''}</span><button class="btn sm" id="syncb">مركز المزامنة</button></div>` : ''}
  <main id="main"></main></div></div>
  <nav class="bnav" aria-label="التنقل">${prim.slice(0, 4).map(i => link(i)).join('')}<button id="moreb2" class="${inMore ? 'on' : ''}">${ic('dots')}<span>المزيد</span></button></nav>
  <div class="toasts" aria-live="polite"></div>`;
}
function bindShell() {
  const more = () => {
    const ex = $('#morep'); if (ex) { ex.remove(); return; }
    const cur = curView(); const p = document.createElement('div'); p.className = 'more'; p.id = 'morep';
    p.innerHTML = `<h2 style="margin:0 8px">كل الصفحات</h2>` + navAll().map(([sec, its]) => { const v = its.filter(i => i.v()); return v.length ? `<div class="sec">${sec}</div>` + v.map(i => `<a href="#${i.id}" class="${cur === i.id ? 'on' : ''}">${ic(i.ic)}${i.t}${i.n ? `<span class="cnt">${i.n}</span>` : ''}</a>`).join('') : ''; }).join('');
    document.body.appendChild(p); p.onclick = e => { if (e.target.closest('a')) p.remove(); };
    setTimeout(() => document.addEventListener('click', function h(e) { if (!e.target.closest('#morep,#moreb,#moreb2')) { p.remove(); document.removeEventListener('click', h); } }), 0);
  };
  $('#moreb').onclick = more; $('#moreb2').onclick = more;
  $('#meb').onclick = $('#gear').onclick = settingsMenu;
  $('#net').onclick = syncCenter; if ($('#syncb')) $('#syncb').onclick = syncCenter;
  $('#newb').onclick = newDocMenu; $('#scanb').onclick = () => scanModal();
  $('#bell').onclick = showAlerts;
  bindSearch();
}
function settingsMenu() {
  const ex = $('#smenu'); if (ex) { ex.remove(); return; }
  const m = document.createElement('div'); m.className = 'menu'; m.id = 'smenu'; m.setAttribute('role', 'menu');
  m.innerHTML = `<div class="hd"><span class="av">${esc(initials(APP.me.name))}</span><div><b style="display:block">${esc(APP.me.name)}</b><span class="small muted">${esc(ROLES[APP.me.role].name)} · ${DEMO.name}</span></div></div>
  <button data-m="role">${ic('users')}تبديل الدور</button><button data-m="theme">${ic('moon')}الوضع الداكن / الفاتح</button><button data-m="sync">${ic('sync')}مركز المزامنة</button><button data-m="net">${ic('wifi')}${S.offline ? 'إعادة الاتصال' : 'محاكاة انقطاع الاتصال'}</button><button data-m="keys">${ic('key')}اختصارات لوحة المفاتيح</button><a href="#guide">${ic('play')}سيناريوهات التجربة</a>${DEMO.dev ? `<hr style="margin:6px 0"><div class="small muted" style="padding:4px 10px">أدوات المطوّر</div><button data-m="export">${ic('download')}تصدير البيانات (JSON)</button><button data-m="reset">${ic('undo')}إعادة البيانات التجريبية</button>` : ''}<hr style="margin:6px 0"><button data-m="out" style="color:var(--bad)">${ic('logout')}تسجيل الخروج</button>`;
  document.body.appendChild(m);
  const close = () => m.remove();
  m.onclick = e => { const b = e.target.closest('[data-m],a'); if (!b) return; close(); const k = b.dataset.m;
    if (k === 'role') rolePicker(); if (k === 'theme') toggleTheme(); if (k === 'sync') syncCenter(); if (k === 'net') toggleOffline(); if (k === 'keys') shortcuts(); if (k === 'out') logout(); if (k === 'export') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })); a.download = 'makmadas-state.json'; a.click(); } if (k === 'reset') { resetDemo(); toast('أُعيدت البيانات التجريبية', 'ok'); route(); } };
  setTimeout(() => document.addEventListener('click', function h(e) { if (!e.target.closest('#smenu,#gear,#meb')) { close(); document.removeEventListener('click', h); } }), 0);
}
function toggleTheme() { const r = document.documentElement; const d = r.dataset.theme === 'dark' || (!r.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); r.dataset.theme = d ? 'light' : 'dark'; try { localStorage.setItem('mk_theme', r.dataset.theme); } catch (e) {} }
function logout() { if (S.queue.length) { toast('لديك ' + S.queue.length + ' عمليات محفوظة على الجهاز لم تُرسل. أعد الاتصال قبل الخروج حتى لا تضيع.', 'bad'); syncCenter(); return; } try { sessionStorage.removeItem('mk_me'); sessionStorage.removeItem('mk_acct'); } catch (e) {} DEMO = ACCOUNTS[0]; closeModal(); APP.me = null; location.hash = ''; renderLogin(); }
function rolePicker() {
  modal('تبديل الدور', `<p class="muted" style="margin-top:0">الحساب التجريبي يجرّب النظام بعين كل دور: القوائم واللوحة والأزرار تتغير حسب الدور. قاعدة «لا يعتمد المستخدم مستندًا أنشأه» تُطبَّق على الشخص الذي تمثّله.</p><div class="roles">${S.users.map(u => `<button data-u="${u.id}" class="${u.id === APP.me.id ? 'on' : ''}">${esc(ROLES[u.role].name)}<small>${esc(u.name)}</small></button>`).join('')}</div>`,
    `<button class="btn d" id="lo">${ic('logout')}تسجيل الخروج</button>`, o => { $$('.roles button', o).forEach(b => b.onclick = () => switchRole(b.dataset.u)); $('#lo', o).onclick = logout; });
}
function switchRole(uid) { APP.me = user(uid); APP.editDash = false; try { sessionStorage.setItem('mk_me', uid); } catch (e) {} closeModal(); toast('أنت الآن: ' + APP.me.name + ' — ' + ROLES[APP.me.role].name, 'ok'); location.hash = '#home'; route(); }
function showAlerts() {
  const al = alerts().filter(a => a.roles.includes(APP.me.role) && !S.dismissed[a.key]).sort((a, b) => ({ bad: 0, warn: 1, info: 2 })[a.pri] - ({ bad: 0, warn: 1, info: 2 })[b.pri]);
  const grp = { bad: 'حرج: يوقف العمل', warn: 'مهم: خلال أيام', info: 'للعلم' }; let g = '';
  modal('التنبيهات (' + al.length + ')', al.length ? al.map(a => { const h = a.pri !== g ? `<div class="small muted" style="margin:10px 0 6px;font-weight:600">${grp[a.pri]}</div>` : ''; g = a.pri; return h + `<div class="task"><span class="pr ${a.pri}"></span><div class="sp"><b>${esc(a.t)}</b><span class="meta">${esc(a.d)}</span></div><a class="btn sm" href="${a.go}" data-close>فتح</a><button class="btn sm" data-snooze="${esc(a.key)}">تأجيل</button></div>`; }).join('') : '<div class="empty">لا تنبيهات. كل شيء تحت السيطرة.</div>',
    '<span class="small muted">الحرج أولًا. التنبيه يُغلق وحده حين يزول سببه، والتأجيل يخفيه عنك فقط.</span>', o => $$('[data-snooze]', o).forEach(b => b.onclick = () => { S.dismissed[b.dataset.snooze] = 1; save(); b.closest('.task').remove(); route(true); }));
}

/* ---------- offline confidence: queue, sync, duplicates ---------- */
function toggleOffline() {
  S.offline = !S.offline;
  if (!S.offline && S.queue.length) { const r = syncQueue(); toast('عاد الاتصال: أُرسلت ' + r.sent + ' عمليات' + (r.held ? '، وحُجزت ' + r.held + ' كتكرار محتمل' : '') + (r.rej ? '، ورُفضت ' + r.rej : ''), r.rej || r.held ? '' : 'ok'); }
  else toast(S.offline ? 'محاكاة: انقطع الاتصال. يمكنك متابعة عمليات الموقع.' : 'متصل', S.offline ? 'bad' : 'ok');
  save(); route(true);
}
const opSig = d => d.type + '|' + (d.project || '') + '|' + (d.site || d.unit || '') + '|' + d.date + '|' + (d.lines || []).map(l => l.item + ':' + (l.batch || '') + ':' + l.qty).sort().join(',') + '|' + (d.hours || '');
function syncQueue() {
  const q = S.queue.splice(0); let sent = 0, held = 0, rej = 0; S.held = S.held || [];
  q.forEach(op => {
    const d = op.doc; const m = S.myOps.find(x => x.id === op.id);
    const dup = S.docs.find(x => x.status === 'posted' && x !== d && opSig(x) === opSig(d));
    if (dup && !op.force) { S.held.unshift({ id: op.id, doc: d, dup: dup.number, at: nowStamp(), by: d.createdBy }); held++; if (m) { m.state = 'محجوزة: تكرار محتمل'; m.err = 'تطابق ' + dup.number + ' في المشروع والتاريخ والكميات. بانتظار قرار مدير المخازن.'; } return; }
    const r = submit(d, d.createdBy); if (r.ok) { sent++; if (!S.docs.includes(d)) S.docs.unshift(d); } else rej++;
    if (m) { m.state = r.ok ? 'مرحَّلة' : 'مرفوضة'; m.number = d.number || ''; m.err = r.ok ? '' : r.err + (r.pf ? ': ' + firstBlock(r.pf) : ''); }
  });
  S.lastSync = nowStamp(); save(); return { sent, held, rej };
}
const firstBlock = pf => { const h = pf.head.find(x => x.lvl === 'block'); if (h) return h.msg; for (const l of pf.lines) { const b = l.find(x => x.lvl === 'block'); if (b) return b.msg; } return ''; };
function resolveHeld(id, post) {
  const h = S.held.find(x => x.id === id); if (!h) return; h.done = true; const m = S.myOps.find(x => x.id === id);
  if (post) { const r = submit(h.doc, h.doc.createdBy); if (r.ok && !S.docs.includes(h.doc)) S.docs.unshift(h.doc); if (m) { m.state = r.ok ? 'مرحَّلة بقرار المدير' : 'مرفوضة'; m.number = h.doc.number || ''; m.err = r.ok ? '' : r.err; } audit('اعتماد عملية محجوزة كتكرار', DOC_TYPES[h.doc.type].name + ' ' + (h.doc.number || '')); toast(r.ok ? 'رُحّلت: ' + h.doc.number : r.err, r.ok ? 'ok' : 'bad'); }
  else { if (m) { m.state = 'أُلغيت كتكرار'; m.err = 'مكررة لـ ' + h.dup; } audit('إلغاء عملية مكررة', h.dup); toast('أُلغيت العملية المكررة؛ لم يتغير الرصيد', 'ok'); }
  save();
}
function syncCenter() {
  const q = S.queue, held = (S.held || []).filter(h => !h.done), mine = S.myOps.slice(0, 8), mgr = APP.me.role === 'manager';
  const stC = s => s.startsWith('مرحَّلة') ? 'ok' : s.startsWith('مرفوضة') ? 'bad' : s.startsWith('محجوزة') || s.startsWith('بانتظار') ? 'warn' : '';
  modal('مركز المزامنة', `<div class="row" style="margin-bottom:12px"><span class="b ${S.offline ? 'warn' : 'ok'}">${S.offline ? 'غير متصل' : 'متصل'}</span><span class="small muted">آخر مزامنة: ${S.lastSync ? fd(S.lastSync) + ' ' + S.lastSync.slice(11) : '—'}</span></div>
  <h3>على هذا الجهاز (${q.length})</h3>${q.length ? q.map((o, i) => `<div class="task"><span class="pr warn"></span><div class="sp"><b>${i + 1}. ${DOC_TYPES[o.doc.type].name}</b><span class="meta">المعرّف المحلي <span class="mono">${esc(o.id.slice(-6))}</span> · ${esc(o.doc.project || '')} · ${fd(o.doc.date)}</span></div>${badge('بانتظار الإرسال', 'warn')}</div>`).join('') : '<p class="small muted">لا شيء معلّق. كل ما سجّلته وصل للخادم.</p>'}
  ${held.length ? `<h3 style="margin-top:14px">محجوزة كتكرار محتمل (${held.length})</h3>${held.map(h => `<div class="task"><span class="pr bad"></span><div class="sp"><b>${DOC_TYPES[h.doc.type].name} · ${esc(h.doc.project || '')}</b><span class="meta">تطابق ${esc(h.dup)} (المشروع والتاريخ والكميات) · من ${esc(user(h.by).name)}</span></div>${mgr ? `<button class="btn sm" data-hp="${h.id}">رحّلها رغم ذلك</button><button class="btn sm d" data-hd="${h.id}">ألغِ المكرر</button>` : badge('بانتظار المدير', 'warn')}</div>`).join('')}` : ''}
  <h3 style="margin-top:14px">آخر عملياتي</h3>${mine.length ? table(['العملية', 'الوقت', 'الحالة', 'التفصيل'], mine.map(m => `<tr><td>${esc(m.t)}</td><td class="small">${fd(m.at)} ${esc((m.at || '').slice(11))}</td><td>${badge(m.state, stC(m.state))}</td><td class="small">${esc(m.number || m.err || '')}</td></tr>`)) : '<p class="small muted">لم تسجّل عمليات ميدانية بعد.</p>'}
  <div class="al info small" style="margin-top:12px">${ic('cert')}<div>لا تُكرَّر العملية: لكل عملية معرّف محلي ثابت، والعملية المطابقة لمستند مرحَّل تُحجز لقرار المدير بدل أن تُخصم مرتين. العمليات تُرسل بترتيب تسجيلها.</div></div>`,
  `${q.length ? `<button class="btn p" id="sendnow">${ic('sync')}${S.offline ? 'أعد الاتصال وأرسل الآن' : 'أرسل الآن'}</button>` : ''}<button class="btn" id="tgl">${ic('wifi')}${S.offline ? 'إعادة الاتصال' : 'محاكاة انقطاع الاتصال'}</button>`, o => {
    const sn = $('#sendnow', o); if (sn) sn.onclick = () => { closeModal(); if (S.offline) toggleOffline(); else { const r = syncQueue(); toast('أُرسلت ' + r.sent, 'ok'); route(true); } };
    $('#tgl', o).onclick = () => { closeModal(); toggleOffline(); };
    $$('[data-hp]', o).forEach(b => b.onclick = () => { resolveHeld(b.dataset.hp, true); closeModal(); route(true); });
    $$('[data-hd]', o).forEach(b => b.onclick = () => { resolveHeld(b.dataset.hd, false); closeModal(); route(true); });
  });
}

/* ---------- global search: scoped, fuzzy, Arabic + English, permission-aware ---------- */
const SCOPES = [['all', 'الكل', () => true], ['tools', 'الأصول', () => APP.me.role !== 'admin'], ['items', 'الأصناف', () => true], ['docs', 'المستندات', () => APP.me.role !== 'admin'], ['projects', 'المشاريع', () => true], ['certs', 'الشهادات', () => APP.me.role !== 'admin'], ['supp', 'الموردون', () => ['manager', 'storekeeper', 'accountant', 'viewer', 'finance'].includes(APP.me.role)]];
const EN = { DJ650: 'drilling jar hydraulic', MWD: 'measurement while drilling tool', GR: 'gauge ring', SLG: 'wire rope sling lifting', PG10K: 'pressure gauge', 'HTK-MCH': 'hand tool kit mechanic', 'CHM-BAR': 'barite drilling mud', 'CHM-CEM': 'cement class g', 'CHM-HCL': 'hydrochloric acid hcl', 'FUL-DSL': 'diesel fuel', 'GEN-RAG': 'cotton rags', 'SPM-LNR': 'mud pump liner spare' };
const AR_D = '٠١٢٣٤٥٦٧٨٩';
const norm = s => String(s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, d => AR_D.indexOf(d)).replace(/^ال(?=\S{3})/, '').replace(/\sال(?=\S{3})/g, ' ');
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
function fscore(q, hay) {
  const nq = norm(q).trim(); if (!nq) return 0; const h = norm(hay); if (h.includes(nq)) return h.startsWith(nq) ? 100 : 80;
  const ht = h.split(/[\s·,()\-–/]+/).filter(Boolean); let s = 0;
  for (const t of nq.split(/\s+/)) { const tol = t.length >= 6 ? 2 : t.length >= 3 ? 1 : 0; let best = 0;
    for (const w of ht) { if (w.startsWith(t)) { best = Math.max(best, 12); continue; } if (!tol) continue; const d = Math.min(lev(t, w), w.length > t.length ? lev(t, w.slice(0, t.length)) : 9); if (d <= tol) best = Math.max(best, 10 - d * 3); }
    if (!best) return 0; s += best; }
  return s;
}
function searchIndex() {
  const out = [], sc = Object.fromEntries(SCOPES.map(s => [s[0], s[2]()]));
  if (sc.tools) S.units.forEach(u => out.push({ sc: 'tools', g: 'الأصول', t: u.sn, s: item(u.item).name + ' · ' + TOOL_STATES[u.status].name + ' · ' + locName(u.loc), k: (u.asset || '') + ' ' + (EN[u.item] || ''), ic: 'tool', go: '#unit-' + u.sn, code: u.sn }));
  S.items.forEach(i => out.push({ sc: 'items', g: 'الأصناف', t: i.code, s: i.name, k: i.cat + ' ' + (EN[i.code] || ''), ic: 'tag', go: '#item-' + i.code, code: i.code }));
  S.batches.forEach(b => out.push({ sc: 'items', g: 'التشغيلات', t: b.id, s: item(b.item).name + ' · تنتهي ' + fd(b.exp), k: 'batch lot', ic: 'box', go: '#item-' + b.item, code: b.id }));
  if (sc.docs) S.docs.forEach(d => out.push({ sc: 'docs', g: 'المستندات', t: docRef(d), s: DOC_TYPES[d.type].name + ' · ' + DOC_ST[d.status][0] + (d.project ? ' · ' + d.project : ''), k: d.type + ' ' + (d.unit || ''), ic: 'doc', go: '#doc-' + d.id, code: d.number }));
  S.projects.forEach(p => out.push({ sc: 'projects', g: 'المشاريع', t: p.id + ' ' + p.name, s: cust(p.customer).name + ' · ' + p.status, k: 'project', ic: 'brief', go: '#projects', code: p.id }));
  if (sc.certs) S.certs.forEach(c => out.push({ sc: 'certs', g: 'الشهادات', t: CERT_TYPES[c.type].name + ' · ' + c.target.split(':')[1], s: certStatus(c).k === 'expired' ? 'منتهية ' + fd(c.exp) : 'سارية حتى ' + fd(c.exp), k: 'certificate ' + c.type, ic: 'cert', go: c.target.startsWith('unit:') ? '#unit-' + c.target.split(':')[1] : '#certificates' }));
  if (sc.supp) S.suppliers.forEach(s => out.push({ sc: 'supp', g: 'الموردون', t: s.name, s: s.id, k: 'supplier vendor', ic: 'cart', go: '#purchasing' }));
  return out;
}
function quickList() {
  const out = []; Object.keys(CREATE).filter(canCreate).slice(0, 5).forEach(t => out.push({ g: 'إجراءات سريعة', t: 'جديد: ' + DOC_TYPES[t].name, ic: 'plus', run: () => startDoc(t) }));
  out.push({ g: 'إجراءات سريعة', t: 'مسح باركود أو QR', ic: 'qr', run: () => scanModal() });
  navFlat().forEach(i => out.push({ g: 'انتقال', t: i.t, s: i.sec, ic: i.ic, go: '#' + i.id }));
  return out;
}
function bindSearch() {
  const inp = $('#gs'), res = $('#sres'), scope = $('#gscope'); let list = [], sel = 0, idx = null;
  const run = i => { const x = list[i]; if (!x) return; close(); inp.value = ''; if (x.go) location.hash = x.go; else x.run(); };
  const close = () => { res.classList.add('hide'); inp.setAttribute('aria-expanded', 'false'); };
  const draw = () => {
    const v = inp.value.trim(); APP.scope = scope.value;
    if (!v) list = APP.scope === 'all' ? quickList() : (idx = idx || searchIndex()).filter(x => x.sc === APP.scope).slice(0, 30);
    else { idx = idx || searchIndex(); list = idx.filter(x => APP.scope === 'all' || x.sc === APP.scope).map(x => ({ x, s: (x.code && norm(x.code) === norm(v) ? 1000 : 0) + Math.max(fscore(v, x.t) * 1.2, fscore(v, x.t + ' ' + (x.s || '') + ' ' + (x.k || ''))) })).filter(r => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 30).map(r => r.x); }
    sel = Math.min(sel, Math.max(0, list.length - 1)); let g = '';
    res.innerHTML = (list.length ? list.map((x, i) => { const h = x.g !== g ? `<div class="grp">${x.g}</div>` : ''; g = x.g; return h + `<div class="it ${i === sel ? 'on' : ''}" data-i="${i}" role="option">${ic(x.ic)}<span><b style="font-weight:600">${esc(x.t)}</b>${x.s ? ` <span class="sub">${esc(x.s)}</span>` : ''}</span></div>`; }).join('') : `<div class="empty">لا نتائج لـ «${esc(v)}»${APP.scope !== 'all' ? ' في هذا النطاق' : ''}. جرّب رقمًا تسلسليًا مثل DJ650-0917 أو كلمة مثل «جار» أو «jar».</div>`) + `<div class="ft">يتسامح مع الأخطاء الإملائية والهمزات · ↑↓ للتنقل · Enter للفتح · Esc للإغلاق</div>`;
    res.classList.remove('hide'); inp.setAttribute('aria-expanded', 'true'); const on = res.querySelector('.it.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  inp.onfocus = draw; inp.oninput = () => { sel = 0; draw(); }; scope.onchange = () => { sel = 0; draw(); inp.focus(); };
  inp.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, list.length - 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); } if (e.key === 'Enter') { e.preventDefault(); run(sel); } if (e.key === 'Escape') { close(); inp.blur(); } };
  res.onmousedown = e => { const it = e.target.closest('.it'); if (it) { e.preventDefault(); run(+it.dataset.i); } };
  inp.onblur = () => setTimeout(close, 120);
}
function openPalette(q) { const i = $('#gs'); if (!i) return; i.value = q || ''; i.focus(); i.dispatchEvent(new Event('input')); }
function shortcuts() { modal('اختصارات لوحة المفاتيح', `<table><tbody>${[['Ctrl + K أو /', 'البحث الشامل'], ['N', 'عملية جديدة'], ['S', 'مسح باركود أو QR'], ['G ثم H', 'لوحتي'], ['G ثم A', 'الاعتمادات'], ['G ثم T', 'الأصول'], ['?', 'هذه القائمة'], ['Esc', 'إغلاق النوافذ']].map(r => `<tr><td><span class="kbd" style="font-size:13px">${r[0]}</span></td><td>${r[1]}</td></tr>`).join('')}</tbody></table>`); }

/* ---------- scan to action ---------- */
function custodian(u) { if (u.status === 'onsite' || u.status === 'transit') return S.users.find(x => x.role === 'supervisor'); if (u.status === 'repair') return S.users.find(x => x.role === 'technician'); if (u.status === 'awaiting') return S.users.find(x => x.role === 'qaqc'); return S.users.find(x => x.role === 'storekeeper'); }
function lastRepair(sn) { return (S.repairs || []).filter(r => r.sn === sn).sort((a, b) => (b.opened || '') > (a.opened || '') ? 1 : -1)[0]; }
function unitActions(u) {
  const r = APP.me.role, A = [];
  const st = readiness(u); const exp = certsOf ? certsOf('unit:' + u.sn).find(c => certStatus(c).k === 'expired') : null;
  if (u.status === 'available' && canCreate('SHP')) A.push(['ship', st.k === 'bad' ? 'أرسل لموقع (محجوبة حاليًا)' : 'أرسل لموقع', 'truck']);
  if (u.status === 'onsite' && canCreate('USG')) A.push(['usage', 'سجّل استخدام اليوم', 'gauge']);
  if (['onsite', 'available'].includes(u.status) && canCreate('LOS')) A.push(['loss', 'أبلغ عن فقد أو تلف', 'alert']);
  if (u.status === 'awaiting' && r === 'qaqc') A.push(['insp', 'افحص الآن', 'cert']);
  if (exp && ['qaqc', 'storekeeper'].includes(r)) A.push(['renew', 'جدّد ' + CERT_TYPES[exp.type].name, 'cert']);
  A.push(['pass', 'افتح جواز الأصل', 'out']);
  return { A, exp };
}
function runUnitAction(k, u, exp) {
  closeModal();
  if (k === 'ship') return startDoc('SHP', d => { d.from = u.loc; d.lines = [{ item: u.item, sn: u.sn, qty: 1 }]; });
  if (k === 'usage') return startDoc('USG', d => { d.unit = u.sn; d.project = u.project; d.start = TODAY(); d.end = TODAY(); d.hours = 12; d.site = u.loc; });
  if (k === 'loss') return startDoc('LOS', d => { d.unit = u.sn; d.project = u.project || ''; });
  if (k === 'insp') return location.hash = '#inspections';
  if (k === 'renew') return renewCert(exp);
  location.hash = '#unit-' + u.sn;
}
function scanModal(pre) {
  modal('امسح للتنفيذ', `<p class="muted" style="margin-top:0">وجّه الكاميرا أو قارئ الباركود إلى الملصق، أو اكتب الرمز. تظهر بطاقة الأصل وما يمكنك فعله به الآن حسب دورك وحالته.</p>
  <div class="scan">${ic('qr')}<input id="scq" placeholder="الرقم التسلسلي أو رقم الأصل أو التشغيلة أو رقم المستند" autocomplete="off" value="${esc(pre || '')}"></div>
  <div class="chips" style="margin-top:10px"><span class="small muted">أمثلة للتجربة:</span>${['DJ650-0917', 'MWD-3307', 'SLG-0112', 'HCL-2402', 'CHM-BAR'].map(c => `<button class="chip" data-c="${c}">${c}</button>`).join('')}</div><div id="scr" style="margin-top:14px"></div>`, '', o => {
    const inp = $('#scq', o), out = $('#scr', o);
    const go = () => {
      const c = inp.value.trim().toUpperCase(); if (!c) return;
      const u = S.units.find(x => x.sn.toUpperCase() === c || (x.asset || '').toUpperCase() === c);
      if (u) { const it = item(u.item), rd = readiness(u), cu = custodian(u), lr = lastRepair(u.sn), { A, exp } = unitActions(u);
        out.innerHTML = `<div class="card" style="padding:14px"><div class="pass">${qrSvg(u.sn, 120)}<div><div class="row"><b class="mono" style="font-size:18px">${esc(u.sn)}</b>${stBadge(u.status)}${badge(rd.t, rd.k)}</div><div>${esc(it.name)}</div><div class="small muted">رقم الأصل ${esc(u.asset || '—')}</div></div></div>
        <div class="facts"><div class="fact"><span>الموقع</span><b>${esc(locName(u.loc))}</b></div><div class="fact"><span>المسؤول الآن</span><b>${esc(cu ? cu.name : '—')}</b></div><div class="fact ${u.lastInsp ? '' : 'warn'}"><span>آخر فحص</span><b>${fd(u.lastInsp)}</b></div><div class="fact"><span>آخر صيانة</span><b>${lr ? fd(lr.opened) : 'لا يوجد'}</b></div></div>
        ${rd.iss.length ? `<div class="al ${rd.k === 'bad' ? 'bad' : 'warn'} small" style="margin-top:10px">${ic('alert')}<div>${rd.iss.map(x => esc(x.msg)).join('<br>')}</div></div>` : ''}
        <div class="row" style="margin-top:12px">${A.map(a => `<button class="btn ${a[0] !== 'pass' && A[0] === a ? 'p' : ''}" data-a="${a[0]}">${ic(a[2])}${a[1]}</button>`).join('')}</div></div>`;
        beepOk(); $$('[data-a]', out).forEach(b => b.onclick = () => runUnitAction(b.dataset.a, u, exp)); return; }
      const b = S.batches.find(x => x.id.toUpperCase() === c), it = b ? item(b.item) : S.items.find(x => x.code.toUpperCase() === c);
      if (it) { const rows = stockRows({ item: it.code }).filter(r => !b || r.batch === b.id); const exp = b && b.exp < TODAY();
        out.innerHTML = `<div class="card" style="padding:14px"><div class="row"><b class="mono" style="font-size:17px">${esc(b ? b.id : it.code)}</b>${b ? badge(exp ? 'منتهية ' + fd(b.exp) : 'تنتهي ' + fd(b.exp), exp ? 'bad' : 'ok') : ''}</div><div>${esc(it.name)}</div>
        ${table(['الموقع', 'المنطقة', '#الكمية'], rows.map(r => `<tr><td>${esc(locName(r.loc))}</td><td>${esc(zoneName(r.zone))}</td><td class="num">${fmtN(r.qty)} ${esc(it.uom)}</td></tr>`), 'لا رصيد')}
        ${exp ? `<div class="al bad small" style="margin-top:10px">${ic('alert')}<div>تشغيلة منتهية: محجوبة عن الصرف والشحن. استخدم تشغيلة أحدث أو ابدأ شطبًا.</div></div>` : ''}
        <div class="row" style="margin-top:12px">${canCreate('CON') && !exp ? `<button class="btn p" data-x="con">${ic('drop')}سجّل استهلاك</button>` : ''}${canCreate('REC') ? `<button class="btn" data-x="rec">${ic('inbox')}استلام</button>` : ''}${exp && canCreate('WOF') ? `<button class="btn" data-x="wof">${ic('trash')}ابدأ شطبًا</button>` : ''}<a class="btn" href="#item-${it.code}" data-close>${ic('out')}بطاقة الصنف</a></div></div>`;
        beepOk(); $$('[data-x]', out).forEach(x => x.onclick = () => { closeModal(); const k = x.dataset.x; if (k === 'con') startDoc('CON', d => { d.lines = [{ item: it.code, batch: b ? b.id : undefined, qty: 1 }]; }); if (k === 'rec') startDoc('REC', d => { d.lines = [{ item: it.code, qty: 1 }]; }); if (k === 'wof') startDoc('WOF', d => { d.lines = [{ item: it.code, batch: b.id, qty: 1 }]; }); }); return; }
      const d = S.docs.find(x => (x.number || '').toUpperCase() === c || (x.tmp || '').toUpperCase() === c); if (d) { closeModal(); location.hash = '#doc-' + d.id; return; }
      beep(); out.innerHTML = `<div class="al bad">${ic('alert')}<div>رمز غير معروف: <b class="mono">${esc(inp.value)}</b>. تأكد من الملصق، أو ابحث بالاسم من شريط البحث.</div></div>`;
    };
    inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    $$('[data-c]', o).forEach(b => b.onclick = () => { inp.value = b.dataset.c; go(); });
    if (pre) go();
  });
}
function beepOk() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); const o = a.createOscillator(); o.frequency.value = 880; o.connect(a.destination); o.start(); setTimeout(() => { o.stop(); a.close(); }, 70); } catch (e) {} }

/* ---------- router ---------- */
const VIEWS = {};
function route(keepScroll) {
  if (!APP.me) return renderLogin();
  ['#morep', '#smenu'].forEach(s => { const e = $(s); if (e) e.remove(); });
  const y = window.scrollY; let h = (location.hash || '#home').slice(1); if (h === 'inbox') h = 'home';
  document.body.innerHTML = renderShell(); bindShell();
  const [name, ...rest] = h.split('-'); const arg = rest.join('-');
  const v = VIEWS[name] || VIEWS.home;
  try { v(arg); } catch (e) { console.error(e); $('#main').innerHTML = `<div class="al bad">${esc(e.message)}</div>`; }
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  save();
}
function rerender() { route(true); }
let gPending = false;
document.addEventListener('keydown', e => {
  if (!APP.me) return; const tag = (e.target.tagName || '').toLowerCase(); const typing = ['input', 'textarea', 'select'].includes(tag);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); closeModal(); openPalette(''); return; }
  if (e.key === 'Escape') { closeModal(); ['#morep', '#smenu'].forEach(s => { const x = $(s); if (x) x.remove(); }); return; }
  if (typing || $('#ov')) return;
  if (e.key === '/') { e.preventDefault(); openPalette(''); }
  else if (e.key === '?') shortcuts();
  else if (e.key.toLowerCase() === 'n') newDocMenu();
  else if (e.key.toLowerCase() === 's') scanModal();
  else if (e.key.toLowerCase() === 'g') { gPending = true; setTimeout(() => gPending = false, 900); }
  else if (gPending) { const m = { h: 'home', d: 'dashboard', t: 'tools', a: 'approvals' }[e.key.toLowerCase()]; if (m) location.hash = '#' + m; gPending = false; }
});
window.addEventListener('hashchange', () => route());
function boot() {
  try { const t = localStorage.getItem('mk_theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
  load(); S.held = S.held || [];
  if (!APP.me) { let id = null; try { id = sessionStorage.getItem('mk_me'); } catch (e) {} if (id) APP.me = user(id); }
  route();
}

/* ---------- common bits ---------- */
function ph(title, sub, actions = '') { return `<div class="ph"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="row">${actions}</div></div>`; }
function table(heads, rows, empty = 'لا توجد سجلات') { return `<div class="tw"><table><thead><tr>${heads.map(h => `<th class="${h.startsWith('#') ? 'num' : ''}">${h.replace(/^#/, '')}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.join('') : `<tr><td colspan="${heads.length}" class="empty">${empty}</td></tr>`}</tbody></table></div>`; }
function ring(pct, label, color = '#f2b705') { const r = 34, c = 2 * Math.PI * r; return `<div class="rg"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="${r}" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="8"/><circle cx="42" cy="42" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c * pct / 100} ${c}" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" fill="#fff" font-size="17" font-weight="700" font-family="IBM Plex Sans Arabic">${Math.round(pct)}%</text></svg>${label}</div>`; }
function readiness(u) { const iss = unitIssues(u.sn, { ship: true }); const b = iss.filter(x => x.lvl === 'block').length, w = iss.filter(x => x.lvl === 'warn').length; return b ? { k: 'bad', t: 'غير جاهزة للشحن', iss } : w ? { k: 'warn', t: 'جاهزة مع تحذير', iss } : { k: 'ok', t: 'جاهزة للشحن', iss }; }
function newDocMenu() {
  const ts = Object.keys(CREATE).filter(canCreate);
  if (!ts.length) { toast('دور «' + ROLES[APP.me.role].name + '» لا ينشئ حركات مخزون. جرّب المسح لعرض بطاقة أصل.', 'bad'); return; }
  modal('عملية جديدة', `<div class="big">${ts.map(t => `<button data-t="${t}">${ic(DOC_TYPES[t].icon)}${DOC_TYPES[t].name}</button>`).join('')}</div><p class="small muted" style="margin-bottom:0">كل عملية تُنجز في خطوات قصيرة، وتُحفظ تلقائيًا كمسودة.</p>`, '', o => $$('[data-t]', o).forEach(b => b.onclick = () => { closeModal(); startDoc(b.dataset.t); }));
}
function startDoc(t, init) { if (!canCreate(t)) { toast('لا تملك صلاحية إنشاء ' + DOC_TYPES[t].name, 'bad'); return; } const d = newDoc(t, APP.me.id); if (init) init(d); S.docs.unshift(d); save(); location.hash = '#doc-' + d.id; }

/* ---------- لوحتي: role dashboard of widgets ---------- */
const DEMO_USE = { 'CHM-BAR': 14, 'CHM-CEM': 22, 'CHM-HCL': 0.45, 'FUL-DSL': 1150, 'GEN-RAG': 2.5, 'SPM-LNR': 0.35 };
const DEMO_PREV = { units: 14, items: 11, transit: 2, low: 2, expired: 1, pending: 1 };
const WIDGETS = [
  { id: 'work', t: 'عملي', c: 'c8' }, { id: 'quick', t: 'إجراءات سريعة', c: 'c4' },
  { id: 'dist', t: 'توزيع العناصر', c: 'c4' }, { id: 'stats', t: 'إحصاءات عامة', c: 'c4' }, { id: 'attention', t: 'يحتاج انتباهك', c: 'c4' },
  { id: 'forecast', t: 'المخزون الذكي: أيام التغطية', c: 'c6' }, { id: 'util', t: 'استغلال المعدات', c: 'c6' },
  { id: 'thresholds', t: 'حدود المخزون', c: 'c4' }, { id: 'events', t: 'آخر الأحداث', c: 'c8' }
];
const DASH_OFF = { admin: ['forecast', 'util', 'dist', 'thresholds'], technician: ['forecast', 'dist', 'thresholds'], qaqc: ['forecast'], supervisor: ['thresholds'], finance: ['thresholds'], accountant: ['thresholds'] };
function dashOff() { try { const v = localStorage.getItem('mk_dash_' + APP.me.role); if (v) return JSON.parse(v); } catch (e) {} return DASH_OFF[APP.me.role] || []; }
function setDashOff(a) { try { localStorage.setItem('mk_dash_' + APP.me.role, JSON.stringify(a)); } catch (e) {} }
function quickActions() {
  const r = APP.me.role, Q = [], add = (t, i, run) => Q.push({ t, ic: i, run }), go = h => () => location.hash = h;
  if (canCreate('REC')) add('استلام مواد من مورّد', 'inbox', () => startDoc('REC'));
  if (canCreate('SHP')) add('إرسال معدات أو مواد لموقع', 'truck', () => startDoc('SHP'));
  if (canCreate('CON')) add('تسجيل استهلاك في الموقع', 'drop', () => startDoc('CON'));
  add('مسح باركود أو QR', 'qr', () => scanModal());
  if (['manager', 'finance', 'qaqc', 'accountant'].includes(r)) add('صندوق الاعتمادات', 'check', go('#approvals'));
  if (r === 'qaqc') add('قائمة الفحص', 'cert', go('#inspections'));
  if (r === 'technician') add('أوامر الإصلاح', 'wrench', go('#repairs'));
  if (['accountant', 'finance'].includes(r)) add('القيود والفترات', 'bank', go('#finance'));
  if (['manager', 'storekeeper'].includes(r)) add('الجرد الدوري', 'clip', go('#counts'));
  if (canCreate('MRQ')) add('طلب مواد من المخزن', 'clip', () => startDoc('MRQ'));
  if (canCreate('LOS')) add('الإبلاغ عن فقد أو تلف', 'alert', () => startDoc('LOS'));
  if (r === 'admin') add('المستخدمون والأدوار', 'users', go('#users'));
  add('التقارير', 'chart', go('#reports'));
  return Q.slice(0, 6);
}
function relTime(at) { if (!at) return ''; const t = new Date(at.length > 10 ? at : at + 'T12:00'); const m = Math.round((Date.now() - t) / 6e4); if (m < 1) return 'الآن'; if (m < 60) return 'منذ ' + m + ' دقيقة'; const h = Math.round(m / 60); if (h < 24) return 'منذ ' + h + ' ساعة'; const d = Math.round(h / 24); return d === 1 ? 'أمس' : 'منذ ' + d + ' أيام'; }
function evType(a) { const x = a.act + ' ' + a.obj; if (/اعتماد|رفض/.test(a.act)) return ['اعتماد', 't3']; if (/شهادة|فحص/.test(x)) return ['فحص وشهادة', 't4']; if (/جرد/.test(x)) return ['جرد', 't5']; if (S.units.some(u => x.includes(u.sn))) return ['أصل', 't1']; return ['مستند', 't2']; }
function donut(parts) {
  const tot = parts.reduce((a, p) => a + p[1], 0) || 1, R = 70, C = 2 * Math.PI * R; let off = 0;
  const segs = parts.map(p => { const len = p[1] / tot * C; const s = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${p[2]}" stroke-width="34" stroke-dasharray="${Math.max(0, len - 2)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)"><title>${p[0]}: ${p[1]}</title></circle>`; off += len; return s; }).join('');
  return `<div class="donut"><svg viewBox="0 0 200 200" role="img" aria-label="${parts.map(p => p[0] + ' ' + p[1]).join('، ')}">${segs}<text x="100" y="98" text-anchor="middle" font-size="30" font-weight="700" fill="currentColor" font-family="IBM Plex Sans Arabic">${tot}</text><text x="100" y="122" text-anchor="middle" font-size="13" fill="currentColor" opacity=".6" font-family="IBM Plex Sans Arabic">عنصر</text></svg></div><div class="legend">${parts.map(p => `<span><i style="background:${p[2]}"></i>${p[0]} ${p[1]}</span>`).join('')}</div>`;
}
function deltaChip(cur, prev, badUp) { const d = cur - prev; if (!d) return '<span class="delta eq">=</span>'; const up = d > 0; return `<span class="delta ${up === !badUp ? 'up' : 'dn'}">${up ? '+' : '−'}${Math.abs(d)}</span>`; }
function widgetBody(id, T) {
  const r = APP.me.role;
  if (id === 'work') return T.length ? T.slice(0, APP.allTasks ? 99 : 5).map((t, i) => `<div class="task"><span class="pr ${t.pri}"></span><div class="sp"><b>${esc(t.title)}</b><span class="meta">${esc(t.meta)}</span></div>${taskBtn(t, i)}</div>`).join('') + (T.length > 5 ? `<button class="btn sm" id="alltasks" style="margin-top:10px">${APP.allTasks ? 'عرض أقل' : 'عرض كل المهام (' + T.length + ')'}</button>` : '') : `<div class="illus">${ILL_DONE}<b>لا شيء ينتظرك الآن</b><span class="small">جرّب دورًا آخر من القائمة، أو ابدأ سيناريو من «سيناريوهات التجربة».</span></div>`;
  if (id === 'quick') return quickActions().map((q, i) => `<button class="qa" data-q="${i}">${ic(q.ic)}<span class="sp">${q.t}</span>${ic('chev')}</button>`).join('');
  if (id === 'dist') { const live = S.units.filter(u => !['lost', 'scrapped'].includes(u.status)); const a = live.filter(u => item(u.item).acct === 'أداة أصل').length, e = live.filter(u => item(u.item).acct === 'أداة مصروفة').length, inv = S.items.filter(i => i.track !== 'serial' && stockRows({ item: i.code }).some(x => x.qty > 0)).length; return donut([['أدوات مرسملة', a, '#2f6bd8'], ['أدوات مصروفة', e, '#9ec0f2'], ['أصناف مخزون', inv, '#b9b3ea']]); }
  if (id === 'stats') { const cur = { units: S.units.filter(u => !['lost', 'scrapped'].includes(u.status)).length, items: S.items.length, transit: S.docs.filter(d => d.type === 'SHP' && d.status === 'posted' && !d.received).length, low: belowReorder().length, expired: S.certs.filter(c => certStatus(c).k === 'expired').length, pending: S.docs.filter(d => d.status.startsWith('pending')).length };
    const rows = [['units', 'الأصول النشطة', '#tools'], ['items', 'الأصناف', '#items'], ['transit', 'شحنات في الطريق', '#documents'], ['pending', 'بانتظار الاعتماد', '#approvals'], ['low', 'دون حد إعادة الطلب', '#stock', 1], ['expired', 'شهادات منتهية', '#certificates', 1]];
    return rows.map(x => `<a class="stat" href="${x[2]}"><span class="l">${x[1]}</span><span class="vs">${deltaChip(cur[x[0]], DEMO_PREV[x[0]], x[3])}<span class="v ${x[3] && cur[x[0]] ? 'red' : ''}">${cur[x[0]]}</span></span></a>`).join('') + `<div class="small muted" style="padding:8px 18px 12px">الفرق مقارنة بالفترة السابقة <span class="lbl">بيانات تجريبية</span></div>`; }
  if (id === 'attention') { const al = alerts().filter(a => a.roles.includes(r) && !S.dismissed[a.key] && a.pri !== 'info'); const sla = slaList().filter(x => x.k !== 'ok');
    const L = sla.map(x => `<div class="task"><span class="pr bad"></span><div class="sp"><b>${x.k === 'bad' ? 'تجاوز مهلة الاعتماد' : 'مهلة الاعتماد تقترب'}: ${esc(DOC_TYPES[x.d.type].name)}</b><span class="meta">${esc(x.txt)}</span></div><a class="btn sm" href="#approvals">افتح</a></div>`).concat(al.sort((a, b) => a.pri === 'bad' ? -1 : 1).slice(0, 5).map(a => `<div class="task"><span class="pr ${a.pri}"></span><div class="sp"><b>${esc(a.t)}</b><span class="meta">${esc(a.d)}</span></div><a class="btn sm" href="${a.go}">افتح</a></div>`));
    return L.length ? L.join('') : `<div class="illus">${ILL_DONE}<b>لا شيء حرج</b></div>`; }
  if (id === 'forecast') { const rows = Object.keys(DEMO_USE).map(code => { const it = item(code); const a = stockRows({ item: code, zone: 'ST' }).filter(x => x.loc !== 'TRANSIT').reduce((s, x) => s + x.qty, 0); const days = Math.floor(a / DEMO_USE[code]); const k = days < it.lead ? 'bad' : days < it.lead * 1.5 ? 'warn' : 'ok'; return { it, a, days, k }; }).sort((a, b) => a.days - b.days);
    return rows.slice(0, 6).map(x => `<div class="th"><div><b style="font-size:13.5px">${esc(x.it.name)}</b><div class="small muted">يكفي ${fmtN(x.days)} يومًا · التوريد ${x.it.lead} يومًا</div></div><div class="bar"><i class="${x.k}" style="width:${Math.min(100, x.days / (x.it.lead * 2) * 100)}%"></i></div><span class="b ${x.k}">${x.k === 'bad' ? 'اطلب الآن' : x.k === 'warn' ? 'قريبًا' : 'كافٍ'}</span></div>`).join('') + `<div class="small muted" style="margin-top:8px">التنبؤ = الرصيد المتاح ÷ متوسط الاستهلاك اليومي، مقارنةً بمدة التوريد <span class="lbl">استهلاك تجريبي</span></div>`; }
  if (id === 'util') { const by = {}; S.units.filter(u => !['lost', 'scrapped'].includes(u.status)).forEach(u => { const k = u.item; by[k] = by[k] || { n: 0, w: 0 }; by[k].n++; if (['onsite', 'transit'].includes(u.status)) by[k].w++; });
    return Object.entries(by).map(([k, v]) => { const p = Math.round(v.w / v.n * 100); return `<div class="th"><div><b style="font-size:13.5px">${esc(item(k).name)}</b><div class="small muted">${v.w} من ${v.n} في العمل</div></div><div class="bar"><i class="${p < 30 ? 'warn' : ''}" style="width:${p}%"></i></div><b class="num">${p}%</b></div>`; }).join('') + `<div class="small muted" style="margin-top:8px">النسبة الأقل من 30% تعني معدات خاملة يمكن نقلها أو تأجيرها.</div>`; }
  if (id === 'thresholds') { const br = belowReorder(); return br.length ? br.slice(0, 5).map(x => `<div class="th"><div><b style="font-size:13.5px">${esc(x.item.name)}</b><div class="small muted">المتاح ${fmtN(x.avail)} · الحد ${fmtN(x.item.reorder)} ${esc(x.item.uom)}</div></div><div class="bar"><i class="${x.item.critical ? 'bad' : 'warn'}" style="width:${Math.min(100, x.avail / x.item.reorder * 100)}%"></i></div><span class="b ${x.item.critical ? 'bad' : 'warn'}">${x.item.critical ? 'حرج' : 'منخفض'}</span></div>`).join('') : `<div class="illus">${ILL_EMPTY}<b>لا توجد أصناف دون الحد</b><span class="small">كل الأرصدة فوق نقطة إعادة الطلب.</span></div>`; }
  if (id === 'events') { const days = +(APP.range || 30); const from = D(-days); const ev = S.audit.filter(a => (a.at || '') >= from).slice(0, 8);
    return ev.length ? `<div class="ev hd"><div>النوع</div><div>الإجراء</div><div>العنصر</div><div>بواسطة</div><div>الدور</div></div>` + ev.map(a => { const [t, c] = evType(a); const u = user(a.user) || {}; return `<div class="ev"><div class="ty ${c}">${t}</div><div class="ac"><b>${esc(a.act)}</b><span class="s">${relTime(a.at)}</span></div><div class="obj">${ic('tag')}<span>${esc(a.obj)}</span></div><div class="who">${ic('users')}<span>${esc(u.name || '—')}</span></div><div>${esc(u.role ? ROLES[u.role].name : '')}</div></div>`; }).join('') : `<div class="illus">${ILL_EMPTY}<b>لا أحداث في هذه الفترة</b></div>`; }
  return '';
}
const ILL_EMPTY = `<svg width="120" height="84" viewBox="0 0 120 84" aria-hidden="true"><rect x="22" y="18" width="76" height="56" rx="6" fill="var(--pri-soft)"/><path d="M22 40h76" stroke="var(--line)" stroke-width="2"/><circle cx="84" cy="22" r="14" fill="var(--card)" stroke="var(--pri)" stroke-width="3"/><path d="M94 32l10 10" stroke="var(--pri)" stroke-width="4" stroke-linecap="round"/><rect x="32" y="50" width="30" height="6" rx="3" fill="var(--t2)"/><rect x="32" y="60" width="46" height="6" rx="3" fill="var(--t1)"/></svg>`;
const ILL_DONE = `<svg width="96" height="72" viewBox="0 0 96 72" aria-hidden="true"><circle cx="48" cy="36" r="28" fill="var(--okbg)"/><path d="M36 37l8 8 16-17" fill="none" stroke="var(--ok)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function slaList() {
  const H = (S.company.approvalSlaHours || 48);
  return S.docs.filter(d => d.status === 'pending' || d.status === 'pending_exc').map(d => { const at = d.submittedAt || (d.date + 'T09:00'); const age = (Date.now() - new Date(at)) / 36e5; const left = H - age; const k = left < 0 ? 'bad' : left < H / 4 ? 'warn' : 'ok';
    return { d, age, left, k, txt: (left < 0 ? 'متأخر ' + Math.round(-left) + ' ساعة' : 'متبقٍ ' + Math.round(left) + ' ساعة') + ' من مهلة ' + H + ' ساعة · ' + (d.unit || d.project || '') }; });
}
VIEWS.home = () => {
  const me = APP.me, T = tasks(me), off = dashOff(), ed = !!APP.editDash;
  const hr = new Date().getHours(), greet = hr < 12 ? 'صباح الخير' : 'مساء الخير';
  const urgent = T.filter(t => t.pri === 'bad').length;
  const next = T[0];
  const sub = `${greet}، ${esc(me.name.split(' ')[0])} · ${esc(ROLES[me.role].name)} — ` + (T.length ? `لديك <b>${T.length}</b> مهام${urgent ? '، منها <b style="color:var(--bad)">' + urgent + ' عاجلة</b>' : ''}. التالي: <b>${esc(next.title)}</b>` : 'لا شيء ينتظرك الآن.');
  const ws = WIDGETS.filter(w => ed || !off.includes(w.id));
  $('#main').innerHTML = ph('لوحتي', sub, `<select class="in" id="rng" style="width:auto;height:38px" aria-label="الفترة">${[[7, 'آخر 7 أيام'], [30, 'آخر 30 يومًا'], [90, 'آخر 90 يومًا']].map(x => opt(String(x[0]), x[1], String(APP.range || 30))).join('')}</select><select class="in" id="preset" style="width:auto;height:38px" aria-label="اللوحة"><option value="me">لوحتي</option>${navFlat().some(i => i.id === 'dashboard') ? '<option value="classic">اللوحة الكلاسيكية (الأصل)</option>' : ''}</select><button class="btn ${ed ? 'p' : ''}" id="edd">${ic(ed ? 'check' : 'edit')}${ed ? 'تم' : 'تعديل اللوحة'}</button>`) +
  (ed ? `<div class="al info" style="margin-bottom:14px">${ic('edit')}<div>اختر البطاقات التي تظهر في لوحتك. الاختيار محفوظ لدور «${esc(ROLES[me.role].name)}» على هذا الجهاز. <button class="btn sm" id="dreset">استعادة الافتراضي</button></div></div>` : '') +
  `<div class="wgrid">${ws.map(w => `<section class="w ${w.c} ${w.id === 'quick' ? 'quick' : ''} ${ed ? 'editing' : ''} ${ed && off.includes(w.id) ? 'off' : ''}" data-w="${w.id}">${ed ? `<button class="btn sm wtog" data-tog="${w.id}">${off.includes(w.id) ? 'إظهار' : 'إخفاء'}</button>` : ''}<div class="wh"><h2>${w.t}</h2>${w.id === 'work' && T.length ? `<span class="b ${urgent ? 'bad' : 'info'}">${T.length}</span>` : ''}${w.id === 'events' ? `<a class="small" href="#audit">السجل الكامل</a>` : ''}</div><div class="wb ${['quick', 'stats', 'events'].includes(w.id) ? 'np' : ''}">${widgetBody(w.id, T)}</div></section>`).join('')}</div>`;
  const Q = quickActions(); $$('[data-q]').forEach(b => b.onclick = () => Q[+b.dataset.q].run());
  $$('[data-task]').forEach(b => b.onclick = () => runTask(T[+b.dataset.task]));
  const at = $('#alltasks'); if (at) at.onclick = () => { APP.allTasks = !APP.allTasks; rerender(); };
  $('#rng').onchange = e => { APP.range = e.target.value; rerender(); };
  $('#preset').onchange = e => { if (e.target.value === 'classic') location.hash = '#dashboard'; };
  $('#edd').onclick = () => { APP.editDash = !ed; rerender(); };
  const dr = $('#dreset'); if (dr) dr.onclick = () => { try { localStorage.removeItem('mk_dash_' + me.role); } catch (e) {} rerender(); };
  $$('[data-tog]').forEach(b => b.onclick = () => { const id = b.dataset.tog; const a = dashOff(); const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); setDashOff(a); rerender(); });
};
VIEWS.inbox = VIEWS.home;
function taskBtn(t, i) { const L = { approve: 'راجع واعتمد', inspect: 'افحص', fulfill: 'جهّز الشحنة', receive: 'استلم', repair: 'افتح الأمر', count: 'افتح الجرد', open: 'افتح', claims: 'المطالبات', dep: 'الإهلاك', renew: 'جدّد', usage: 'سجّل', held: 'قرّر' }; return `<button class="btn sm ${t.pri === 'bad' ? 'p' : ''}" data-task="${i}">${L[t.act] || 'فتح'}</button>`; }
function runTask(t) {
  if (t.act === 'approve') return approvalModal(S.docs.find(d => d.id === t.doc));
  if (t.act === 'held') return syncCenter();
  if (t.act === 'inspect') return location.hash = '#inspections';
  if (t.act === 'fulfill') { const m = S.docs.find(d => d.id === t.doc); return startDoc('SHP', d => { d.from = m.from; d.to = m.to; d.project = m.project; d.mrq = m.id; d.lines = m.lines.filter(l => l.done < l.qty).map(l => autoLine(l.item, l.qty - l.done, m.from)); }); }
  if (t.act === 'receive') return receiveModal(S.docs.find(d => d.id === t.doc));
  if (t.act === 'repair') return location.hash = '#repairs';
  if (t.act === 'count') return location.hash = '#count-' + t.id;
  if (t.act === 'open') return location.hash = '#doc-' + t.doc;
  if (t.act === 'claims') return location.hash = '#billing';
  if (t.act === 'dep') return location.hash = '#finance';
  if (t.act === 'renew') return renewCert(S.certs.find(c => c.id === t.cert));
  if (t.act === 'usage') return startDoc('USG', d => { d.unit = t.sn; d.project = unit(t.sn).project; d.start = TODAY(); d.end = TODAY(); d.hours = 12; d.site = unit(t.sn).loc; });
}
function autoLine(code, qty, from) {
  const it = item(code);
  if (it.track === 'serial') { const u = S.units.filter(x => x.item === code && x.status === 'available' && x.loc === from).sort((a, b) => readiness(a).k === 'ok' ? -1 : 1)[0]; return { item: code, sn: u ? u.sn : '', qty: 1 }; }
  if (it.track === 'batch') { const bs = stockRows({ item: code, loc: from, zone: 'ST' }).map(r => r.batch).filter(Boolean).map(batch).sort((a, b) => a.exp > b.exp ? 1 : -1); const b = bs[0]; return { item: code, batch: b ? b.id : '', qty }; }
  return { item: code, qty };
}
function pulse() {
  const st = Object.keys(TOOL_STATES).map(k => [k, S.units.filter(u => u.status === k).length]);
  const tot = S.units.length;
  return `<div class="small muted" style="margin-bottom:6px">الأدوات حسب الحالة (${tot})</div><div style="display:flex;height:14px;border-radius:8px;overflow:hidden;margin-bottom:8px">${st.filter(x => x[1]).map(([k, n]) => `<i title="${TOOL_STATES[k].name}" style="width:${n / tot * 100}%;background:var(--${({ ok: 'ok', warn: 'acc', info: 'info', pri: 'pri', bad: 'bad', '': 'line' })[TOOL_STATES[k].cls]})"></i>`).join('')}</div>
  <div class="row small" style="gap:12px">${st.filter(x => x[1]).map(([k, n]) => `<a href="#tools">${TOOL_STATES[k].name}: <b>${n}</b></a>`).join('')}</div>`;
}

/* ---------- dashboard (faithful) ---------- */
VIEWS.dashboard = () => {
  const ty = {}; S.docs.filter(d => d.status === 'posted').forEach(d => ty[d.type] = (ty[d.type] || 0) + 1);
  const byLoc = S.locations.map(l => { const rows = stockRows({ loc: l.id }); const hidden = frozen(l.id) && ['storekeeper', 'supervisor'].includes(APP.me.role); return [l, new Set(rows.map(r => r.item)).size, hidden ? null : rows.reduce((a, r) => a + r.qty, 0)]; });
  const al = alerts().filter(a => a.roles.includes(APP.me.role));
  const due = S.certs.filter(c => certStatus(c).k !== 'valid').sort((a, b) => a.exp > b.exp ? 1 : -1);
  const br = belowReorder();
  const projCost = {}; S.journal.forEach(j => j.lines.forEach(l => { const m = l.acct.match(/– (\S+)$/); if (m && l.dr) projCost[m[1]] = (projCost[m[1]] || 0) + l.dr; }));
  $('#main').innerHTML = ph('لوحة المتابعة', 'أرصدتك وأدواتك وحركاتك وتنبيهاتك وتكلفة المشاريع في المواقع التي يحق لك رؤيتها. اضغط على أي رقم لفتح تقريره.') +
  `<div class="card"><div class="fg"><div><label class="f">من</label><input class="in" type="date" value="${D(-30)}"></div><div><label class="f">إلى</label><input class="in" type="date" value="${TODAY()}"></div><div><label class="f">الموقع</label><select class="in"><option>الكل</option>${S.locations.map(l => `<option>${esc(l.name)}</option>`).join('')}</select></div><div><label class="f">المشروع</label><select class="in"><option>الكل</option>${S.projects.map(p => `<option>${esc(p.id)}</option>`).join('')}</select></div></div></div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h2>الأرصدة</h2><a class="kpi warn" href="#stock" style="display:inline-block;margin-bottom:10px"><span>الأصناف دون حدّ إعادة الطلب</span><b>${br.length}</b></a>${table(['الموقع', '#الأصناف', '#الكمية'], byLoc.map(([l, n, q]) => `<tr class="click" onclick="location.hash='#stock'"><td>${esc(l.name)}</td><td class="num">${n}</td><td class="num">${q == null ? '<span class="b warn">مخفي أثناء الجرد</span>' : fmtN(q)}</td></tr>`))}</div>
  <div class="card"><h2>حالة الأدوات</h2><p class="small muted" style="margin:0 0 8px">الأدوات في كل الحالات: <b>${S.units.length}</b></p><div class="grid g3" style="gap:8px">${Object.keys(TOOL_STATES).map(k => `<a class="kpi" href="#tools"><span>${TOOL_STATES[k].name}</span><b>${S.units.filter(u => u.status === k).length}</b></a>`).join('')}</div></div>
  <div class="card"><h2>حركات المخزون</h2>${table(['النوع', '#الحركات'], Object.entries(ty).map(([t, n]) => `<tr class="click" onclick="location.hash='#documents'"><td>${DOC_TYPES[t] ? DOC_TYPES[t].name : t}</td><td class="num">${n}</td></tr>`))}</div>
  <div class="card"><h2>التنبيهات</h2><div class="grid g3" style="gap:8px;margin-bottom:10px"><div class="kpi"><span>المفتوحة</span><b>${al.length}</b></div><div class="kpi bad"><span>حرجة</span><b>${al.filter(a => a.pri === 'bad').length}</b></div><a class="kpi" href="#approvals"><span>طلبات الاعتماد</span><b>${S.docs.filter(d => d.status.startsWith('pending')).length}</b></a></div>${al.slice(0, 6).map(a => `<div class="row small" style="padding:4px 0"><a href="${a.go}"><b>${esc(a.t)}</b></a><span class="muted">${esc(a.d)}</span></div>`).join('')}</div>
  ${canCost() ? `<div class="card"><h2>تكلفة المشاريع</h2>${table(['المشروع', 'العميل', '#التكلفة (' + CUR() + ')'], S.projects.map(p => `<tr><td>${esc(p.id)} ${esc(p.name)}</td><td>${esc(cust(p.customer).name)}</td><td class="num">${money(projCost[p.id] || 0)}</td></tr>`))}</div>` : ''}</div>
  <div class="card" style="margin-top:14px"><div class="row"><h2 class="sp">الشهادات المنتهية والمستحقة</h2><button class="btn sm" data-copy="certs">${ic('download')}نسخ إلى Excel</button></div>${certTable(due)}</div>
  <div class="card"><div class="row"><h2 class="sp">الأصناف دون حدّ إعادة الطلب</h2><button class="btn sm" data-copy="reorder">${ic('download')}نسخ إلى Excel</button></div>${reorderTable(br)}</div>`;
  bindCopy();
};
function certTable(list) { return table(['الوحدة أو التشغيلة', 'المستند', 'تاريخ الانتهاء', 'الأيام المتبقية', 'الموقع'], list.map(c => { const st = certStatus(c); const tg = c.target.split(':'); const u = tg[0] === 'unit' ? unit(tg[1]) : null; return `<tr class="click" onclick="location.hash='${u ? '#unit-' + u.sn : '#certificates'}'"><td class="mono"><b>${esc(tg[1])}</b></td><td>${CERT_TYPES[c.type].name}</td><td>${fd(c.exp)}</td><td>${st.days < 0 ? `<b style="color:var(--bad)">انتهت منذ ${-st.days} يومًا</b>` : 'خلال ' + st.days + ' يومًا'}</td><td>${u ? esc(locName(u.loc)) : '—'}</td></tr>`; })); }
function reorderTable(br) { return table(['الصنف', 'الوصف', 'الوحدة', '#المتاح', '#في الطريق', '#قيد الطلب', '#حد إعادة الطلب', '#الحد الأقصى', '#الكمية المقترحة', '#مدة التوريد', 'حرج'], br.map(r => `<tr><td class="mono"><b>${r.item.code}</b></td><td>${esc(r.item.name)}</td><td>${r.item.uom}</td><td class="num">${fmtN(r.avail)}</td><td class="num">${fmtN(r.transit)}</td><td class="num">${fmtN(r.onorder)}</td><td class="num">${fmtN(r.item.reorder)}</td><td class="num">${fmtN(r.item.max)}</td><td class="num"><b>${fmtN(r.suggest)}</b></td><td class="num">${r.item.lead}</td><td>${r.item.critical ? badge('نعم', 'bad') : 'لا'}</td></tr>`)); }
function bindCopy() { $$('[data-copy]').forEach(b => b.onclick = () => { const t = b.closest('.card').querySelector('table'); const txt = [...t.rows].map(r => [...r.cells].map(c => c.innerText.replace(/\s+/g, ' ').trim()).join('\t')).join('\n'); navigator.clipboard.writeText(txt).then(() => toast('نُسخ الجدول. الصقه في Excel مباشرة', 'ok'), () => toast('تعذّر النسخ في هذا المتصفح', 'bad')); }); }
