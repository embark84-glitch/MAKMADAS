/* مكمداس — الهيكل: الدخول، التنقل، لوحة الأوامر، مهامي، لوحة المتابعة */
'use strict';
const APP = { me: null, view: null, editing: null, navOpen: false, reloadDocRef(id) { if (APP.editing && APP.editing.id === id) APP.editing = S.docs.find(d => d.id === id) || APP.editing; } };
const DEMO = { email: 'demo@makmadas.ly', pass: 'Demo@2026', name: 'المستخدم التجريبي' };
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
  wifi: 'M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01', menu: 'M3 6h18M3 12h18M3 18h18', logout: 'M15 3h5v18h-5M10 17l5-5-5-5M15 12H3', key: 'M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z'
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
  $('#fill').onclick = () => { $('#em').value = DEMO.email; $('#pw').value = DEMO.pass; };
  $('#lf').onsubmit = e => { e.preventDefault();
    if ($('#em').value.trim().toLowerCase() !== DEMO.email || $('#pw').value !== DEMO.pass) { const el = $('#lerr'); el.classList.remove('hide'); el.textContent = 'البريد أو كلمة المرور غير صحيحة. استخدم بيانات الحساب التجريبي الظاهرة أعلاه.'; return; }
    try { sessionStorage.setItem('mk_me', pick); } catch (x) {}
    APP.me = user(pick); location.hash = '#inbox'; boot(); };
}

/* ---------- shell ---------- */
function navDef() {
  const r = APP.me.role; const all = r => true;
  const pend = S.docs.filter(d => (d.status === 'pending' || d.status === 'pending_exc') && canApprove(d, APP.me).ok).length;
  const insp = r === 'qaqc' ? inspectionQueue().length : 0;
  return [
    ['العمليات', [['inbox', 'مهامي اليوم', 'home', all, tasks(APP.me).length], ['dashboard', 'لوحة المتابعة', 'grid', () => !['admin', 'technician'].includes(r)], ['documents', 'المستندات', 'doc', () => r !== 'admin'], ['stock', 'أرصدة المخزون', 'box', () => r !== 'admin'], ['tools', 'الأدوات', 'tool', () => r !== 'admin'], ['items', 'الأصناف', 'tag', all], ['locations', 'المواقع', 'pin', all], ['projects', 'المشاريع والعقود', 'brief', all], ['certificates', 'الشهادات', 'cert', () => r !== 'admin'], ['site', 'تطبيق الموقع (الهاتف)', 'phone', () => ['supervisor', 'storekeeper'].includes(r)]]],
    ['الرقابة', [['approvals', 'الاعتمادات', 'check', () => ['manager', 'finance', 'qaqc', 'accountant', 'viewer'].includes(r), pend], ['inspections', 'الفحص', 'cert', () => ['qaqc', 'manager', 'storekeeper'].includes(r), insp], ['repairs', 'أوامر الإصلاح', 'wrench', () => ['technician', 'qaqc', 'manager', 'storekeeper'].includes(r)], ['counts', 'الجرد', 'clip', () => ['manager', 'storekeeper', 'supervisor', 'accountant', 'finance', 'viewer'].includes(r)], ['reports', 'التقارير', 'chart', () => r !== 'admin'], ['audit', 'سجل التدقيق', 'log', () => ['accountant', 'admin', 'viewer', 'finance'].includes(r)]]],
    ['المالية والفوترة', [['finance', 'المالية', 'bank', () => ['accountant', 'finance', 'viewer', 'manager'].includes(r)], ['billing', 'الفوترة', 'bill', () => ['accountant', 'finance', 'supervisor', 'viewer'].includes(r)], ['purchasing', 'المشتريات', 'cart', () => ['manager', 'storekeeper', 'accountant', 'viewer'].includes(r)]]],
    ['الإدارة', [['users', 'المستخدمون والأدوار', 'users', () => ['admin', 'viewer'].includes(r)]]],
    ['عن هذه النسخة', [['guide', 'سيناريوهات التجربة', 'play', all], ['critique', 'النقد والتحسينات', 'bulb', all]]]
  ];
}
function renderShell() {
  const cur = (location.hash || '#inbox').slice(1).split('-')[0];
  const nav = navDef().map(([sec, items]) => { const vis = items.filter(i => i[3]()); if (!vis.length) return ''; return `<div class="sec">${sec}</div>` + vis.map(i => `<a href="#${i[0]}" class="${cur === i[0] || (cur === 'doc' && i[0] === 'documents') || (cur === 'unit' && i[0] === 'tools') || (cur === 'count' && i[0] === 'counts') || (cur === 'item' && i[0] === 'items') ? 'on' : ''}">${ic(i[2])}<span>${i[1]}</span>${i[4] ? `<span class="cnt">${i[4]}</span>` : ''}</a>`).join(''); }).join('');
  const al = alerts().filter(a => a.roles.includes(APP.me.role) && !S.dismissed[a.key]);
  const ro = S.company;
  return `<div class="shell"><aside class="rail" id="rail"><div class="brand">${LOGO}<span>مكمداس</span></div>${nav}</aside>
  <div><header class="top"><button class="iconbtn menu-btn" id="mnu" aria-label="القائمة">${ic('menu')}</button>
  <div class="co"><b>${esc(ro.name)}</b><span>الرمز ${esc(ro.code)}</span></div>
  <div class="cmdk" id="cmdk" role="button" tabindex="0" aria-label="بحث وأوامر">${ic('search')}<input id="gs" placeholder="ابحث أو امسح باركود: أداة، صنف، مستند، أمر…" autocomplete="off"><span class="kbd">Ctrl K</span></div>
  <button class="netpill ${S.offline ? 'off' : ''}" id="net" title="محاكاة انقطاع الاتصال">${S.offline ? 'غير متصل · ' + S.queue.length + ' بانتظار الإرسال' : 'متصل'}</button>
  <button class="iconbtn" id="bell" aria-label="التنبيهات">${ic('bell')}${al.length ? `<span class="dot">${al.length}</span>` : ''}</button>
  <button class="iconbtn" id="thm" aria-label="الوضع الداكن">${ic('moon')}</button>
  <div class="rolechip" id="who" role="button" tabindex="0"><span class="av">${esc(APP.me.name.split(' ').map(x => x[0]).join('').slice(0, 2))}</span><span class="rn"><b style="display:block;font-size:13px">${esc(APP.me.name)}</b><span class="muted" style="font-size:12px">${esc(ROLES[APP.me.role].name)} · ${DEMO.name}</span></span></div></header>
  ${S.offline ? '<div class="ribbon">وضع دون اتصال (محاكاة): عمليات الموقع تُحفظ على الجهاز وتُرسل بترتيبها عند عودة الاتصال.</div>' : ''}
  <main id="main"></main></div></div><div class="toasts"></div>`;
}
function bindShell() {
  $('#mnu').onclick = () => $('#rail').classList.toggle('open');
  $('#rail').addEventListener('click', e => { if (e.target.closest('a')) $('#rail').classList.remove('open'); });
  $('#gs').addEventListener('focus', () => { $('#gs').blur(); openPalette(''); });
  $('#net').onclick = () => { toggleOffline(); };
  $('#thm').onclick = () => { const r = document.documentElement; const d = r.dataset.theme === 'dark' || (!r.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); r.dataset.theme = d ? 'light' : 'dark'; try { localStorage.setItem('mk_theme', r.dataset.theme); } catch (e) {} };
  $('#who').onclick = rolePicker;
  $('#bell').onclick = showAlerts;
}
function rolePicker() {
  modal('تبديل الدور', `<p class="muted" style="margin-top:0">الحساب التجريبي يستطيع تجربة النظام بعين كل دور. لاحظ أن قاعدة «لا يعتمد المستخدم مستندًا أنشأه» تُطبَّق على الشخص الذي تمثّله.</p><div class="roles">${S.users.map(u => `<button data-u="${u.id}" class="${u.id === APP.me.id ? 'on' : ''}">${esc(ROLES[u.role].name)}<small>${esc(u.name)}</small></button>`).join('')}</div>`,
    `<button class="btn d" id="lo">${ic('logout')}تسجيل الخروج</button>`, o => {
      $$('.roles button', o).forEach(b => b.onclick = () => switchRole(b.dataset.u));
      $('#lo', o).onclick = () => { if (S.queue.length) { toast('لديك ' + S.queue.length + ' عمليات بانتظار الإرسال. أعد الاتصال قبل الخروج.', 'bad'); return; } try { sessionStorage.removeItem('mk_me'); } catch (e) {} closeModal(); APP.me = null; location.hash = ''; renderLogin(); };
    });
}
function switchRole(uid) { APP.me = user(uid); try { sessionStorage.setItem('mk_me', uid); } catch (e) {} closeModal(); toast('أنت الآن: ' + APP.me.name + ' — ' + ROLES[APP.me.role].name, 'ok'); route(); }
function showAlerts() {
  const al = alerts().filter(a => a.roles.includes(APP.me.role) && !S.dismissed[a.key]).sort((a, b) => ({ bad: 0, warn: 1, info: 2 })[a.pri] - ({ bad: 0, warn: 1, info: 2 })[b.pri]);
  modal('التنبيهات (' + al.length + ')', al.length ? al.map(a => `<div class="task"><span class="pr ${a.pri}"></span><div class="sp"><b>${esc(a.t)}</b><span class="meta">${esc(a.d)}</span></div><a class="btn sm" href="${a.go}" data-close>فتح</a><button class="btn sm" data-snooze="${esc(a.key)}">تأجيل</button></div>`).join('') : '<div class="empty">لا تنبيهات. كل شيء تحت السيطرة.</div>',
    '<span class="small muted">مرتبة حسب الأولوية: الحرج أولًا. التنبيه يُغلق وحده حين يزول سببه.</span>', o => $$('[data-snooze]', o).forEach(b => b.onclick = () => { S.dismissed[b.dataset.snooze] = 1; save(); b.closest('.task').remove(); route(true); }));
}
function toggleOffline() {
  S.offline = !S.offline;
  if (!S.offline && S.queue.length) { const n = S.queue.length; syncQueue(); toast('عاد الاتصال: أُرسلت ' + n + ' عمليات بترتيب تسجيلها', 'ok'); }
  else toast(S.offline ? 'محاكاة: انقطع الاتصال' : 'متصل', S.offline ? 'bad' : 'ok');
  save(); route();
}
function syncQueue() {
  const q = S.queue.splice(0);
  q.forEach(op => { const d = op.doc; const r = submit(d, d.createdBy); if (r.ok) { if (!S.docs.includes(d)) S.docs.unshift(d); } const m = S.myOps.find(x => x.id === op.id); if (m) { m.state = r.ok ? 'مرحَّلة' : 'مرفوضة'; m.number = d.number || ''; m.err = r.ok ? '' : r.err + (r.pf ? ': ' + firstBlock(r.pf) : ''); } });
  S.lastSync = nowStamp(); save();
}
const firstBlock = pf => { const h = pf.head.find(x => x.lvl === 'block'); if (h) return h.msg; for (const l of pf.lines) { const b = l.find(x => x.lvl === 'block'); if (b) return b.msg; } return ''; };

/* ---------- command palette ---------- */
function paletteItems() {
  const out = [];
  navDef().forEach(([sec, its]) => its.filter(i => i[3]()).forEach(i => out.push({ g: 'انتقال', t: i[1], s: sec, ic: i[2], go: '#' + i[0] })));
  Object.keys(CREATE).filter(canCreate).forEach(t => out.push({ g: 'إجراء', t: 'جديد: ' + DOC_TYPES[t].name, ic: 'plus', run: () => startDoc(t) }));
  S.users.forEach(u => out.push({ g: 'تبديل الدور', t: 'ادخل كـ ' + ROLES[u.role].name, s: u.name, ic: 'users', run: () => switchRole(u.id) }));
  S.units.forEach(u => out.push({ g: 'الأدوات', t: u.sn, s: item(u.item).name + ' · ' + TOOL_STATES[u.status].name + ' · ' + locName(u.loc), ic: 'tool', go: '#unit-' + u.sn, code: u.sn }));
  S.items.forEach(i => out.push({ g: 'الأصناف', t: i.code, s: i.name, ic: 'tag', go: '#item-' + i.code, code: i.code }));
  S.batches.forEach(b => out.push({ g: 'التشغيلات', t: b.id, s: item(b.item).name + ' · تنتهي ' + fd(b.exp), ic: 'box', go: '#item-' + b.item, code: b.id }));
  S.docs.forEach(d => out.push({ g: 'المستندات', t: docRef(d), s: DOC_TYPES[d.type].name + ' · ' + DOC_ST[d.status][0], ic: 'doc', go: '#doc-' + d.id, code: d.number }));
  S.projects.forEach(p => out.push({ g: 'المشاريع', t: p.id + ' ' + p.name, s: cust(p.customer).name, ic: 'brief', go: '#projects' }));
  out.push({ g: 'إجراء', t: 'تبديل الوضع الداكن', ic: 'moon', run: () => $('#thm').click() }, { g: 'إجراء', t: S.offline ? 'إعادة الاتصال' : 'محاكاة انقطاع الاتصال', ic: 'wifi', run: toggleOffline }, { g: 'إجراء', t: 'اختصارات لوحة المفاتيح', ic: 'key', run: shortcuts });
  return out;
}
function openPalette(q) {
  const all = paletteItems(); let sel = 0, list = [];
  const o = modal('', `<div class="pal"><input id="pq" placeholder="اكتب للبحث، أو امسح باركود ثم Enter…" value="${esc(q)}" autocomplete="off"><div id="pr" style="max-height:56vh;overflow:auto"></div></div>`, '<span class="small muted">↑↓ للتنقل · Enter للتنفيذ · Esc للإغلاق · الأرقام التسلسلية تُفتح مباشرة بالمسح</span>');
  o.querySelector('.mh').remove(); o.querySelector('.mb').style.padding = 0;
  const inp = $('#pq', o), res = $('#pr', o);
  const draw = () => {
    const v = inp.value.trim().toLowerCase();
    list = (v ? all.filter(x => (x.t + ' ' + (x.s || '')).toLowerCase().includes(v)) : all.filter(x => x.g === 'إجراء' || x.g === 'انتقال')).slice(0, 40);
    const exact = list.findIndex(x => x.code && x.code.toLowerCase() === v); if (exact > 0) list.unshift(list.splice(exact, 1)[0]);
    sel = Math.min(sel, Math.max(0, list.length - 1)); let g = '';
    res.innerHTML = list.length ? list.map((x, i) => { const h = x.g !== g ? `<div class="grp">${x.g}</div>` : ''; g = x.g; return h + `<div class="it ${i === sel ? 'on' : ''}" data-i="${i}">${ic(x.ic)}<span><b style="font-weight:600">${esc(x.t)}</b>${x.s ? ` <span class="muted small">${esc(x.s)}</span>` : ''}</span></div>`; }).join('') : '<div class="empty">لا نتائج. جرّب رقمًا تسلسليًا مثل DJ650-0917 أو رمز صنف مثل CHM-BAR.</div>';
    const on = res.querySelector('.it.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const run = i => { const x = list[i]; if (!x) return; closeModal(); if (x.go) location.hash = x.go; else x.run(); };
  inp.oninput = () => { sel = 0; draw(); };
  inp.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, list.length - 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); } if (e.key === 'Enter') run(sel); };
  res.onclick = e => { const it = e.target.closest('.it'); if (it) run(+it.dataset.i); };
  draw(); inp.focus();
}
function shortcuts() { modal('اختصارات لوحة المفاتيح', `<table><tbody>${[['Ctrl + K أو /', 'لوحة الأوامر والبحث والمسح'], ['N', 'مستند جديد'], ['G ثم H', 'مهامي اليوم'], ['G ثم D', 'لوحة المتابعة'], ['G ثم T', 'لوحة الأدوات'], ['?', 'هذه القائمة'], ['Esc', 'إغلاق النوافذ']].map(r => `<tr><td><span class="kbd" style="font-size:13px">${r[0]}</span></td><td>${r[1]}</td></tr>`).join('')}</tbody></table>`); }

/* ---------- router ---------- */
const VIEWS = {};
function route(keepScroll) {
  if (!APP.me) return renderLogin();
  const y = window.scrollY; const h = (location.hash || '#inbox').slice(1);
  document.body.innerHTML = renderShell(); bindShell();
  const [name, ...rest] = h.split('-'); const arg = rest.join('-');
  const v = VIEWS[name] || VIEWS.inbox;
  try { v(arg); } catch (e) { console.error(e); $('#main').innerHTML = `<div class="al bad">${esc(e.message)}</div>`; }
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  save();
}
function rerender() { route(true); }
let gPending = false;
document.addEventListener('keydown', e => {
  if (!APP.me) return; const tag = (e.target.tagName || '').toLowerCase(); const typing = ['input', 'textarea', 'select'].includes(tag);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(''); return; }
  if (e.key === 'Escape') { closeModal(); return; }
  if (typing || $('#ov')) return;
  if (e.key === '/') { e.preventDefault(); openPalette(''); }
  else if (e.key === '?') shortcuts();
  else if (e.key.toLowerCase() === 'n') newDocMenu();
  else if (e.key.toLowerCase() === 'g') { gPending = true; setTimeout(() => gPending = false, 900); }
  else if (gPending) { const m = { h: 'inbox', d: 'dashboard', t: 'tools', s: 'stock', a: 'approvals' }[e.key.toLowerCase()]; if (m) location.hash = '#' + m; gPending = false; }
});
window.addEventListener('hashchange', () => route());
function boot() {
  try { const t = localStorage.getItem('mk_theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
  load();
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
  if (!ts.length) { toast('دور «' + ROLES[APP.me.role].name + '» لا ينشئ حركات مخزون', 'bad'); return; }
  modal('مستند جديد', `<div class="big">${ts.map(t => `<button data-t="${t}">${ic(DOC_TYPES[t].icon)}${DOC_TYPES[t].name}</button>`).join('')}</div>`, '', o => $$('[data-t]', o).forEach(b => b.onclick = () => { closeModal(); startDoc(b.dataset.t); }));
}
function startDoc(t, init) { if (!canCreate(t)) { toast('لا تملك صلاحية إنشاء ' + DOC_TYPES[t].name, 'bad'); return; } const d = newDoc(t, APP.me.id); if (init) init(d); S.docs.unshift(d); save(); location.hash = '#doc-' + d.id; }

/* ---------- inbox (new) ---------- */
VIEWS.inbox = () => {
  const me = APP.me, T = tasks(me);
  const tools = S.units.filter(u => !['lost', 'scrapped'].includes(u.status));
  const ready = tools.filter(u => u.status === 'available' && readiness(u).k !== 'bad').length / Math.max(1, tools.filter(u => u.status === 'available').length) * 100;
  const certOk = S.certs.filter(c => certStatus(c).k !== 'expired').length / S.certs.length * 100;
  const counted = S.counts.filter(c => c.accuracy != null); const acc = counted.length ? counted[0].accuracy : 96.4;
  const hr = new Date().getHours(); const greet = hr < 12 ? 'صباح الخير' : 'مساء الخير';
  const quick = Object.keys(CREATE).filter(canCreate).slice(0, 6);
  $('#main').innerHTML = `<section class="hero"><div><p>${greet}، ${esc(me.name.split(' ')[0])} · ${esc(ROLES[me.role].name)}</p><h1>${T.length ? 'لديك ' + T.length + ' ' + (T.length > 10 ? 'مهمة' : 'مهام') + ' تنتظر قرارك' : 'لا شيء ينتظرك الآن'}</h1><p>مرتبة حسب الأولوية. كل مهمة تُنجز من هنا بضغطة، دون البحث في القوائم.</p></div>
  <div class="ring">${ring(ready, 'أدوات متاحة جاهزة للشحن')}${ring(certOk, 'شهادات سارية', '#5fc1c9')}${ring(acc, 'دقة آخر جرد', '#46c486')}</div></section>
  ${quick.length ? `<div class="row" style="margin-bottom:14px">${quick.map(t => `<button class="btn" data-new="${t}">${ic(DOC_TYPES[t].icon)}${DOC_TYPES[t].name}</button>`).join('')}<span class="sp"></span><span class="small muted">أو اضغط <span class="kbd">N</span></span></div>` : ''}
  <div class="grid split"><div class="card"><h2>المهام</h2>${T.length ? T.map((t, i) => `<div class="task"><span class="pr ${t.pri}"></span><div class="sp"><b>${esc(t.title)}</b><span class="meta">${esc(t.meta)}</span></div>${taskBtn(t, i)}</div>`).join('') : '<div class="empty">أنجزت كل شيء. جرّب دورًا آخر من الشريط العلوي، أو ابدأ سيناريو من «سيناريوهات التجربة».</div>'}</div>
  <div><div class="card"><h2>نبض العمليات</h2>${pulse()}</div><div class="card"><h2>آخر النشاط</h2><div class="tl">${S.audit.slice(0, 7).map(a => `<div class="tli"><b style="font-size:13.5px">${esc(a.act)}</b> <span class="small">${esc(a.obj)}</span><div class="small muted">${esc(user(a.user).name)} · ${fd(a.at)} ${esc((a.at || '').slice(11))}</div></div>`).join('')}</div></div></div></div>`;
  $$('[data-new]').forEach(b => b.onclick = () => startDoc(b.dataset.new));
  $$('[data-task]').forEach(b => b.onclick = () => runTask(T[+b.dataset.task]));
};
function taskBtn(t, i) { const L = { approve: 'راجع واعتمد', inspect: 'افحص', fulfill: 'جهّز الشحنة', receive: 'استلم', repair: 'افتح الأمر', count: 'افتح الجرد', open: 'افتح', claims: 'المطالبات', dep: 'الإهلاك', renew: 'جدّد', usage: 'سجّل' }; return `<button class="btn sm ${t.pri === 'bad' ? 'p' : ''}" data-task="${i}">${L[t.act] || 'فتح'}</button>`; }
function runTask(t) {
  if (t.act === 'approve') return approvalModal(S.docs.find(d => d.id === t.doc));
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
  <div class="row small" style="gap:12px">${st.filter(x => x[1]).map(([k, n]) => `<a href="#tools">${TOOL_STATES[k].name}: <b>${n}</b></a>`).join('')}</div><hr>
  <div class="grid g2" style="gap:8px"><a class="kpi bad" href="#certificates"><span>شهادات منتهية</span><b>${S.certs.filter(c => certStatus(c).k === 'expired').length}</b></a><a class="kpi warn" href="#stock"><span>دون نقطة إعادة الطلب</span><b>${belowReorder().length}</b></a><a class="kpi" href="#approvals"><span>بانتظار الاعتماد</span><b>${S.docs.filter(d => d.status.startsWith('pending')).length}</b></a><a class="kpi" href="#documents"><span>في الطريق</span><b>${S.docs.filter(d => d.type === 'SHP' && d.status === 'posted' && !d.received).length}</b></a></div>`;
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
