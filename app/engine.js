/* مكمداس — محرك القواعد: الترحيل، الحجب، الاعتمادات، التكلفة، القيود */
'use strict';
let S;
const KEY = 'makmadas_sim_v4';
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 4) { S = s; return; } } } catch (e) {}
  S = seedState();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function resetDemo() { S = seedState(); save(); }

/* ---------- lookups & format ---------- */
const item = c => S.items.find(i => i.code === c);
const unit = sn => S.units.find(u => u.sn === sn);
const loc = id => id === 'TRANSIT' ? { id, name: 'في الطريق', type: 'نظامي' } : S.locations.find(l => l.id === id);
const user = id => S.users.find(u => u.id === id) || { name: '—', role: 'viewer' };
const proj = id => S.projects.find(p => p.id === id);
const cust = id => S.customers.find(c => c.id === id);
const supp = id => S.suppliers.find(s => s.id === id);
const contract = id => S.contracts.find(c => c.id === id);
const batch = id => S.batches.find(b => b.id === id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtN = (n, d = 0) => (n == null || isNaN(n)) ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = n => fmtN(n, 2);
const fd = s => { if (!s) return '—'; const [y, m, d] = s.slice(0, 10).split('-'); return d + '/' + m + '/' + y; };
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const nowStamp = () => { const t = new Date(); return ymd(t) + 'T' + pad2(t.getHours()) + ':' + pad2(t.getMinutes()); };
const locName = id => (loc(id) || {}).name || id;
const zoneName = z => S.zoneNames[z] || z;

/* ---------- stock ---------- */
function stockRows(filter = {}) {
  return Object.entries(S.stock).filter(([, q]) => q > 0).map(([k, q]) => { const [it, l, z, b] = k.split('|'); return { item: it, loc: l, zone: z, batch: b || null, qty: q }; })
    .filter(r => (!filter.item || r.item === filter.item) && (!filter.loc || r.loc === filter.loc) && (!filter.zone || r.zone === filter.zone));
}
const qtyAt = (it, l, z, b) => S.stock[[it, l, z || 'ST', b || ''].join('|')] || 0;
function avail(it, l) { return stockRows({ item: it, loc: l, zone: 'ST' }).reduce((a, r) => a + r.qty, 0); }
function move(it, fromL, fromZ, b, toL, toZ, q) {
  const kf = [it, fromL, fromZ, b || ''].join('|'), kt = [it, toL, toZ, b || ''].join('|');
  S.stock[kf] = (S.stock[kf] || 0) - q; if (S.stock[kf] <= 0.00001) delete S.stock[kf];
  if (toL) S.stock[kt] = (S.stock[kt] || 0) + q;
}
function avg(it) { const v = S.valuation[it]; return v && v.qty > 0 ? v.value / v.qty : 0; }
function onOrder(it) { return S.pos.reduce((a, p) => a + p.lines.filter(l => l.item === it).reduce((s, l) => s + Math.max(0, l.qty - l.rec), 0), 0); }
function inTransitTo(it, l) { return S.docs.filter(d => d.type === 'SHP' && d.status === 'posted' && !d.received && d.to === l).reduce((a, d) => a + d.lines.filter(x => x.item === it && !x.sn).reduce((s, x) => s + x.qty, 0), 0); }
function belowReorder() {
  const out = [];
  S.items.filter(i => i.reorder && i.track !== 'serial').forEach(i => {
    const a = avail(i.code, 'MWH'), tr = inTransitTo(i.code, 'MWH'), oo = onOrder(i.code);
    if (a + tr + oo < i.reorder || a < i.reorder) {
      const sug = Math.max(0, i.max - (a + tr + oo));
      if (a < i.reorder) out.push({ item: i, avail: a, transit: tr, onorder: oo, suggest: sug, short: ((i.reorder - a) / i.reorder * 100) });
    }
  });
  return out;
}

/* ---------- certificates & blocks ---------- */
function certStatus(c) {
  if (!c.exp) return { k: 'valid', name: 'سارٍ', cls: 'ok', days: null };
  const d = daysBetween(TODAY(), c.exp);
  if (d < 0) return { k: 'expired', name: 'منتهٍ', cls: 'bad', days: d };
  if (d <= S.company.expiryWarnDays) return { k: 'soon', name: 'يقترب من الانتهاء', cls: 'warn', days: d };
  return { k: 'valid', name: 'سارٍ', cls: 'ok', days: d };
}
const certsOf = target => S.certs.filter(c => c.target === target);
function latestCert(target, type) { return certsOf(target).filter(c => c.type === type).sort((a, b) => (b.exp || '9') > (a.exp || '9') ? 1 : -1)[0]; }
function docIssues(it, target, ctx) {
  const out = [];
  (it.reqDocs || []).forEach(t => {
    const ct = CERT_TYPES[t]; const c = latestCert(t === 'SDS' ? 'item:' + it.code : target, t);
    if (!c) { out.push({ lvl: 'block', code: 'missing', msg: 'ينقصها مستند حاجب: ' + ct.name, exc: ct.exc }); return; }
    if (!c.confirmed) { out.push({ lvl: 'block', code: 'unconfirmed', msg: ct.name + ' ' + c.no + ' بانتظار تأكيد مسؤول الجودة', exc: ct.exc }); return; }
    const st = certStatus(c);
    if (st.k === 'expired') out.push({ lvl: 'block', code: 'expired', msg: 'محظور: انتهت ' + ct.name + ' ' + c.no + ' في ' + fd(c.exp), exc: ct.exc, cert: c.id });
    else if (ctx && ctx.ship && c.exp && daysBetween(TODAY(), c.exp) < S.company.minValidityDays) out.push({ lvl: 'block', code: 'expiring', msg: ct.name + ' تنتهي بعد ' + daysBetween(TODAY(), c.exp) + ' أيام فقط؛ الحد الأدنى للصلاحية عند الشحن ' + S.company.minValidityDays + ' أيام', exc: ct.exc, cert: c.id });
    else if (st.k === 'soon') out.push({ lvl: 'warn', code: 'soon', msg: ct.name + ' تنتهي في ' + fd(c.exp) + ' (بعد ' + st.days + ' يومًا)' });
  });
  return out;
}
function unitIssues(sn, ctx = {}) {
  const u = unit(sn); if (!u) return [{ lvl: 'block', msg: 'الرقم التسلسلي غير موجود' }];
  const it = item(u.item); const out = [];
  if (ctx.need && u.status !== ctx.need) out.push({ lvl: 'block', code: 'state', msg: 'حالة الأداة «' + TOOL_STATES[u.status].name + '»؛ المطلوب «' + TOOL_STATES[ctx.need].name + '»' });
  if (ctx.from && u.loc !== ctx.from) out.push({ lvl: 'block', code: 'loc', msg: 'الوحدة ليست في ' + locName(ctx.from) + ' بل في ' + locName(u.loc) });
  if (u.nextInsp && u.nextInsp < TODAY()) out.push({ lvl: 'block', code: 'insp', msg: 'استحق فحصها الدوري منذ ' + fd(u.nextInsp), exc: true });
  if (S.holds.some(h => h.target === 'unit:' + sn && !h.released)) out.push({ lvl: 'block', code: 'hold', msg: 'عليها إيقاف جودة', exc: false });
  const r = S.reservations.find(x => x.sn === sn);
  if (r && ctx.project && r.project !== ctx.project) out.push({ lvl: 'block', code: 'resv', msg: 'محجوزة لمشروع ' + r.project + ' بتاريخ ' + fd(r.need), exc: false });
  out.push(...docIssues(it, 'unit:' + sn, ctx));
  return out;
}
function batchIssues(bid, ctx = {}) {
  const b = batch(bid); const it = item(b.item); const out = [];
  if (b.exp < TODAY()) {
    const alt = S.batches.filter(x => x.item === b.item && x.exp >= TODAY() && (!ctx.from || qtyAt(b.item, ctx.from, 'ST', x.id) > 0)).sort((a, c) => a.exp > c.exp ? 1 : -1)[0];
    out.push({ lvl: 'block', code: 'bexp', msg: 'محظور: انتهت صلاحية التشغيلة ' + bid + ' في ' + fd(b.exp), exc: false, alt: alt && alt.id });
  } else {
    const older = S.batches.filter(x => x.item === b.item && x.id !== bid && x.exp >= TODAY() && x.exp < b.exp && (!ctx.from || qtyAt(b.item, ctx.from, 'ST', x.id) > 0));
    if (older.length) out.push({ lvl: 'warn', code: 'fefo', msg: 'التشغيلة ' + older[0].id + ' أقرب انتهاءً (' + fd(older[0].exp) + ')', alt: older[0].id });
  }
  if (S.holds.some(h => h.target === 'batch:' + bid && !h.released)) out.push({ lvl: 'block', code: 'hold', msg: 'عليها إيقاف جودة', exc: false });
  out.push(...docIssues(it, 'batch:' + bid, ctx));
  return out;
}
function frozen(l) { return S.counts.some(c => c.status === 'مفتوح' && c.loc === l); }

/* ---------- line validation (live preflight) ---------- */
function lineIssues(doc, ln) {
  const it = item(ln.item); if (!it) return [{ lvl: 'block', msg: 'صنف غير معروف' }];
  const out = []; const t = doc.type;
  const outbound = ['SHP', 'ISS', 'CON', 'WOF', 'MOV', 'RTS'].includes(t);
  const fromLoc = t === 'CON' ? doc.site : doc.from;
  if (!(ln.qty > 0)) out.push({ lvl: 'block', msg: 'أدخل كمية أكبر من صفر' });
  if (outbound && frozen(fromLoc)) out.push({ lvl: 'block', code: 'frozen', msg: 'الحركة مجمدة: يوجد جرد مفتوح في ' + locName(fromLoc) + ' حتى يُغلق أو يُلغى' });
  if (outbound && it.track === 'serial') {
    if (['ISS', 'CON'].includes(t)) out.push({ lvl: 'block', msg: 'الأدوات لا تُصرف ولا تُستهلك؛ استخدم الشحنة أو العهدة' });
    else if (!ln.sn) out.push({ lvl: 'block', msg: 'امسح الرقم التسلسلي للوحدة' });
    else out.push(...unitIssues(ln.sn, { need: t === 'WOF' ? null : 'available', from: fromLoc, ship: t === 'SHP', project: doc.project }).filter(x => t !== 'WOF' || x.code !== 'insp'));
  } else if (outbound) {
    if (it.track === 'batch') {
      if (!ln.batch) out.push({ lvl: 'block', msg: 'اختر التشغيلة' });
      else { const a = qtyAt(ln.item, fromLoc, ln.zone || 'ST', ln.batch); if (ln.qty > a) out.push({ lvl: 'block', code: 'qty', msg: 'الكمية أكبر من رصيد التشغيلة ' + ln.batch + ' (' + fmtN(a) + ')' }); if (t !== 'WOF') out.push(...batchIssues(ln.batch, { from: fromLoc, ship: t === 'SHP' })); }
    } else {
      const a = qtyAt(ln.item, fromLoc, ln.zone || 'ST'); if (ln.qty > a) out.push({ lvl: 'block', code: 'qty', msg: 'الرصيد غير كافٍ: المتاح ' + fmtN(a) + ' ' + it.uom + ' فقط في ' + locName(fromLoc) });
    }
  }
  if (t === 'REC') {
    if (it.track === 'serial') { if (!ln.sn) out.push({ lvl: 'block', msg: 'أدخل الرقم التسلسلي للمصنّع' }); else if (unit(ln.sn)) out.push({ lvl: 'block', msg: 'الرقم التسلسلي ' + ln.sn + ' مسجّل مسبقًا لهذا الصنف' }); if (ln.qty !== 1) out.push({ lvl: 'block', msg: 'الوحدة التسلسلية كميتها 1' }); }
    if (it.track === 'batch') { if (!ln.batch) out.push({ lvl: 'block', msg: 'أدخل رقم التشغيلة' }); if (it.shelf && !ln.exp && !batch(ln.batch)) out.push({ lvl: 'block', msg: 'تاريخ الانتهاء إلزامي لصنف له عمر تخزيني' }); if (ln.exp && ln.exp < doc.date) out.push({ lvl: 'block', msg: 'لا تُقبل تشغيلة منتهية في تاريخ استلامها' }); }
    if (!(ln.price >= 0) || ln.price === '' || ln.price == null) out.push({ lvl: 'warn', msg: 'دون سعر: سيبقى «بانتظار التسعير» حتى يسعّره المحاسب' });
    if (doc.po) { const po = S.pos.find(p => p.id === doc.po); const pl = po && po.lines.find(l => l.item === ln.item); if (pl && ln.qty > pl.qty - pl.rec) out.push({ lvl: 'block', msg: 'لا يمكن استلام أكثر من ' + fmtN(pl.qty - pl.rec) + ' المتبقية على الأمر ' + po.id }); }
  }
  if ((t === 'SHP' || t === 'ISS') && doc.project && proj(doc.project) && it.track === 'serial' && ln.sn) { /* covered */ }
  if (ln.exc && ln.exc.status === 'approved') return out.map(x => x.lvl === 'block' && x.exc ? { ...x, lvl: 'warn', msg: x.msg + ' — باستثناء معتمد' } : x);
  return out;
}
function headerIssues(doc) {
  const out = []; const t = doc.type; const req = (v, m) => { if (!v) out.push({ lvl: 'block', msg: m }); };
  if (['SHP', 'ISS', 'MRQ'].includes(t)) req(doc.project, 'اختر المشروع');
  if (t === 'SHP') { req(doc.from, 'اختر موقع الشحن'); req(doc.to, 'اختر الوجهة'); if (doc.from && doc.from === doc.to) out.push({ lvl: 'block', msg: 'لا يمكن الشحن إلى الموقع نفسه' }); }
  if (t === 'REC') { req(doc.supplier, 'اختر المورّد'); if (!doc.po && !doc.ref) out.push({ lvl: 'block', msg: 'استلام دون أمر شراء يحتاج سببًا في حقل المرجع' }); if (doc.cur !== 'LYD' && !rateFor(doc.cur, doc.date)) out.push({ lvl: 'block', msg: 'لا يوجد سعر صرف لـ ' + doc.cur + ' في تاريخ الحركة أو قبله' }); else if (doc.cur !== 'LYD') { const r = rateFor(doc.cur, doc.date); if (daysBetween(r.date, doc.date) > S.company.staleRateDays) out.push({ lvl: 'warn', msg: 'سعر الصرف أقدم من ' + S.company.staleRateDays + ' أيام (' + fd(r.date) + ')' }); } }
  if (t === 'CON') { req(doc.site, 'اختر الموقع'); req(doc.project, 'اختر المشروع'); }
  if (doc.project && proj(doc.project) && proj(doc.project).status === 'مغلق') out.push({ lvl: 'block', msg: 'المشروع مغلق ولا يقبل حركات جديدة' });
  const l0 = doc.from || doc.to || doc.site;
  if (l0 && loc(l0) && doc.date < loc(l0).golive) out.push({ lvl: 'block', msg: 'تاريخ المستند قبل بدء تشغيل الموقع في النظام (' + fd(loc(l0).golive) + ')' });
  if (doc.date > TODAY()) out.push({ lvl: 'block', msg: 'لا يُقبل تاريخ في المستقبل' });
  if (doc.date && isClosed(doc.date)) out.push({ lvl: 'warn', msg: 'تاريخ الحدث في فترة مقفلة: سيُرحَّل في أول فترة مفتوحة مع الاحتفاظ بتاريخ الحدث (إدخال متأخر)' });
  if (!(doc.lines || []).length && !['LOS', 'USG', 'RCV'].includes(t)) out.push({ lvl: 'block', msg: 'أضف بندًا واحدًا على الأقل' });
  return out;
}
function preflight(doc) {
  const head = headerIssues(doc); const lines = (doc.lines || []).map(l => lineIssues(doc, l));
  const blocks = head.filter(x => x.lvl === 'block').length + lines.reduce((a, l) => a + l.filter(x => x.lvl === 'block').length, 0);
  const warns = head.filter(x => x.lvl === 'warn').length + lines.reduce((a, l) => a + l.filter(x => x.lvl === 'warn').length, 0);
  return { head, lines, blocks, warns };
}

/* ---------- money ---------- */
function rateFor(cur, date) { if (cur === 'LYD') return { rate: 1, date }; return S.rates.filter(r => r.cur === cur && r.date <= date).sort((a, b) => a.date > b.date ? -1 : 1)[0]; }
function isClosed(date) { return date.slice(0, 7) <= S.periods.closedThrough; }
function postingDate(occ) { if (!isClosed(occ)) return occ; const [y, m] = S.periods.closedThrough.split('-').map(Number); const t = new Date(y, m, 1, 12); return ymd(t); }
function journal(docNo, occ, lines, dims = {}) {
  const dr = lines.reduce((a, l) => a + (l.dr || 0), 0), cr = lines.reduce((a, l) => a + (l.cr || 0), 0);
  if (Math.abs(dr - cr) > 0.01) throw new Error('قيد غير متوازن');
  S.journal.unshift({ id: 'j' + (S.journal.length + 1) + '-' + Date.now(), doc: docNo, date: postingDate(occ), occ, lines, exported: false, ...dims });
}
const nbv = u => (u.cost || 0) - (u.accDep || 0);
function docValue(doc) {
  if (doc.type === 'LOS') { const u = unit(doc.unit); return u ? nbv(u) : 0; }
  if (doc.type === 'RCV') { const u = unit(doc.unit); return u ? (u.lostNbv || 0) : 0; }
  return (doc.lines || []).reduce((a, l) => a + (l.sn ? nbv(unit(l.sn) || {}) : Math.abs(l.qty || 0) * avg(l.item)), 0);
}

/* ---------- sequences ---------- */
function nextNo(type) { S.seq[type] = (S.seq[type] || 0) + 1; return type + '-' + new Date().getFullYear() + '-' + String(S.seq[type]).padStart(6, '0'); }
let tmpCounter = 500;
function tmpRef() { tmpCounter++; return 'مسودة-' + String(Date.now()).slice(-4); }
function audit(act, obj, uid) { S.audit.unshift({ at: nowStamp(), user: uid || (APP.me && APP.me.id), act, obj }); }

/* ---------- approvals ---------- */
const NEEDS_APPROVAL = ['LOS', 'WOF', 'CNT', 'RCV'];
function approvalStage(doc) {
  const v = docValue(doc); const a = doc.approvals || [];
  if (!a.length) return { role: 'manager', label: 'اعتماد مدير المخازن', v };
  if (v >= S.company.approvalLimit && a.length < 2) return { role: 'finance', label: 'الاعتماد الثاني: المدير المالي (القيمة ≥ ' + fmtN(S.company.approvalLimit) + ')', v };
  return null;
}
function canApprove(doc, me) {
  if (doc.status === 'pending_exc') return me.role === 'qaqc' ? { ok: true } : { ok: false, why: 'استثناءات الصرف يعتمدها مسؤول الجودة' };
  const st = approvalStage(doc); if (!st) return { ok: false, why: 'لا يحتاج اعتمادًا' };
  if (doc.createdBy === me.id) return { ok: false, why: 'لا يعتمد المستخدم مستندًا أنشأه' };
  if ((doc.approvals || []).some(a => a.by === me.id)) return { ok: false, why: 'المعتمِد الثاني لا يكون المعتمِد الأول' };
  if (me.role !== st.role) return { ok: false, why: 'بانتظار ' + ROLES[st.role].name };
  return { ok: true };
}
function approve(doc, me) {
  const c = canApprove(doc, me); if (!c.ok) return { ok: false, err: c.why };
  if (doc.status === 'pending_exc') {
    doc.lines.forEach(l => { if (l.exc && l.exc.status === 'requested') { l.exc.status = 'approved'; l.exc.by = me.id; l.exc.at = nowStamp(); } });
    audit('اعتماد استثناء صرف', doc.tmp || doc.number);
    doc.status = 'draft'; const r = post(doc, doc.createdBy); return r.ok ? { ok: true, msg: 'اعتُمد الاستثناء ورُحّلت ' + DOC_TYPES[doc.type].name + ' برقم ' + doc.number } : r;
  }
  doc.approvals = doc.approvals || []; doc.approvals.push({ by: me.id, role: me.role, at: nowStamp() });
  audit('اعتماد', (DOC_TYPES[doc.type].name) + ' ' + (doc.tmp || ''));
  if (approvalStage(doc)) return { ok: true, msg: 'اعتُمد. بانتظار الاعتماد الثاني من المدير المالي' };
  const r = finalize(doc); return r.ok ? { ok: true, msg: 'اعتُمد ورُحّل برقم ' + doc.number } : r;
}
function reject(doc, me, reason) {
  if (!reason) return { ok: false, err: 'سبب الرفض إلزامي' };
  if (doc.status === 'pending_exc') { doc.lines.forEach(l => { if (l.exc && l.exc.status === 'requested') l.exc = { status: 'rejected', reason }; }); doc.lines = doc.lines.filter(l => !(l.exc && l.exc.status === 'rejected')); }
  doc.status = 'draft'; doc.rejected = { by: me.id, reason, at: nowStamp() }; doc.approvals = [];
  audit('رفض: ' + reason, doc.tmp || doc.number); return { ok: true, msg: 'رُفض وأُعيد مسودة لمنشئه مع السبب' };
}

/* ---------- posting ---------- */
function submit(doc, uid) {
  doc.createdBy = doc.createdBy || uid;
  const pf = preflight(doc);
  const unresolved = pf.lines.some((ls, i) => ls.some(x => x.lvl === 'block' && !(x.exc && doc.lines[i].exc && doc.lines[i].exc.status === 'requested')));
  if (pf.head.some(x => x.lvl === 'block') || unresolved) return { ok: false, err: 'لم يُرحَّل شيء: عالج البنود المحجوبة أولًا', pf };
  if (doc.lines && doc.lines.some(l => l.exc && l.exc.status === 'requested')) { doc.status = 'pending_exc'; doc.submittedAt = nowStamp(); audit('طلب استثناء صرف', doc.tmp); return { ok: true, msg: 'المستند بانتظار اعتماد مسؤول الجودة للاستثناء؛ لا يُرحَّل قبله' }; }
  if (NEEDS_APPROVAL.includes(doc.type)) { doc.status = 'pending'; doc.approvals = []; doc.submittedAt = nowStamp(); doc.value = docValue(doc); audit('تقديم للاعتماد', DOC_TYPES[doc.type].name + ' ' + doc.tmp); return { ok: true, msg: 'قُدّم للاعتماد: ' + approvalStage(doc).label }; }
  return post(doc, uid);
}
function post(doc, uid) {
  try {
    const snap = JSON.stringify(S);
    try { apply(doc); } catch (e) { S = JSON.parse(snap); APP.reloadDocRef(doc.id); return { ok: false, err: e.message }; }
    doc.number = doc.number || nextNo(doc.type); doc.status = 'posted'; doc.postedAt = nowStamp(); doc.postDate = postingDate(doc.date);
    if (doc.postDate !== doc.date) doc.late = true;
    audit('ترحيل', doc.number, uid);
    return { ok: true, msg: DOC_TYPES[doc.type].name + ' مرحَّل برقم ' + doc.number + (doc.late ? ' (إدخال متأخر إلى ' + fd(doc.postDate) + ')' : '') };
  } catch (e) { return { ok: false, err: e.message }; }
}
const finalize = doc => post(doc, doc.createdBy);
const CUR = () => S.company.currency;
function apply(doc) {
  const t = doc.type, no = () => doc.number || (doc.number = nextNo(t));
  if (t === 'REC') {
    const r = rateFor(doc.cur, doc.date).rate; let inv = 0, ast = 0;
    doc.rateUsed = r;
    doc.lines.forEach(l => {
      const it = item(l.item); const cost = (Number(l.price) || 0) * r; l.valCost = cost;
      const z = it.inspect ? 'QA' : 'ST'; l.zone = z; l.inspected = !it.inspect;
      if (it.track === 'serial') {
        S.units.push({ sn: l.sn, item: l.item, asset: it.acct === 'أداة أصل' ? 'AST-' + l.sn.split('-').pop() : null, status: 'awaiting', loc: doc.to, zone: 'QA', project: null, cost, accDep: 0, used: 0, sinceInsp: 0, lastInsp: null, nextInsp: null, owner: 'الشركة' });
        if (it.acct === 'أداة أصل') ast += cost; else inv += cost;
      } else {
        if (it.track === 'batch' && !batch(l.batch)) S.batches.push({ id: l.batch, item: l.item, mfg: doc.date, exp: l.exp, supplier: doc.supplier });
        const k = [l.item, doc.to, z, l.batch || ''].join('|'); S.stock[k] = (S.stock[k] || 0) + Number(l.qty);
        if (!it.inspect) { const v = S.valuation[l.item] || (S.valuation[l.item] = { qty: 0, value: 0 }); v.qty += Number(l.qty); v.value += Number(l.qty) * cost; }
        else { l.held = true; }
        inv += Number(l.qty) * cost;
      }
      if (doc.po) { const po = S.pos.find(p => p.id === doc.po); const pl = po.lines.find(x => x.item === l.item); if (pl) pl.rec += Number(l.qty); po.status = po.lines.every(x => x.rec >= x.qty) ? 'مستلم بالكامل' : 'مفتوح جزئيًا'; }
    });
    const js = []; if (inv) js.push({ acct: '1310 المخزون', dr: inv, cr: 0 }); if (ast) js.push({ acct: '1510 الأصول الثابتة: معدات وأدوات', dr: ast, cr: 0 }); js.push({ acct: '2150 بضاعة مستلمة غير مفوترة', dr: 0, cr: inv + ast });
    if (inv + ast > 0) journal(no(), doc.date, js);
  }
  if (t === 'SHP') {
    doc.lines.forEach(l => {
      const it = item(l.item);
      if (l.sn) { const u = unit(l.sn); u.status = 'transit'; u.loc = 'TRANSIT'; u.project = doc.project; u.shipDoc = doc.id;
        const r = S.reservations.findIndex(x => x.sn === l.sn && x.project === doc.project); if (r >= 0) S.reservations.splice(r, 1);
        if (it.acct === 'أداة مصروفة' && !u.expensed) { u.expensed = true; journal(no(), doc.date, [{ acct: '5240 مصروف الأدوات الصغيرة', dr: u.cost, cr: 0 }, { acct: '1310 المخزون', dr: 0, cr: u.cost }], { project: doc.project }); }
      } else { if (l.qty > qtyAt(l.item, doc.from, 'ST', l.batch)) throw new Error('رصيد غير كافٍ للصنف ' + l.item); move(l.item, doc.from, 'ST', l.batch, 'TRANSIT', 'ST', l.qty); }
    });
    doc.received = false;
    if (doc.mrq) { const m = S.docs.find(d => d.id === doc.mrq); if (m) { doc.lines.forEach(l => { const ml = m.lines.find(x => x.item === l.item); if (ml) ml.done += Number(l.qty); }); m.mrqState = m.lines.every(x => x.done >= x.qty) ? 'منفّذ' : 'جزئي'; } }
  }
  if (t === 'TRC') {
    const sh = S.docs.find(d => d.id === doc.ship); if (!sh || sh.received) throw new Error('الشحنة غير متاحة للاستلام');
    doc.lines.forEach(l => {
      const sl = sh.lines.find(x => x.item === l.item && (x.sn || '') === (l.sn || '') && (x.batch || '') === (l.batch || ''));
      if (Number(l.qty) > Number(sl.qty)) throw new Error('لا يمكن استلام أكثر من المشحون');
      if (l.sn) { const u = unit(l.sn); u.loc = sh.to; u.zone = loc(sh.to).type === 'موقع عمل' ? 'ST' : 'QA'; u.status = loc(sh.to).type === 'موقع عمل' ? 'onsite' : 'awaiting'; u.shippedOn = doc.date; if (u.status === 'awaiting') u.project = null; }
      else { const z = loc(sh.to).type === 'موقع عمل' ? 'ST' : 'ST'; move(l.item, 'TRANSIT', 'ST', l.batch, sh.to, z, Number(l.qty)); }
    });
    sh.received = true; doc.to = sh.to; doc.project = sh.project;
  }
  if (t === 'ISS' || t === 'CON') {
    const from = t === 'CON' ? doc.site : doc.from; let total = 0;
    doc.lines.forEach(l => { if (l.qty > qtyAt(l.item, from, 'ST', l.batch)) throw new Error('رصيد غير كافٍ'); const c = avg(l.item); l.valCost = c; total += c * l.qty; move(l.item, from, 'ST', l.batch, null, null, l.qty); const v = S.valuation[l.item]; v.qty -= l.qty; v.value -= c * l.qty; });
    const p = proj(doc.project);
    journal(no(), doc.date, [{ acct: '5110 تكلفة العمليات – ' + doc.project, dr: total, cr: 0 }, { acct: '1310 المخزون', dr: 0, cr: total }], { project: doc.project, contract: p && p.contract });
    doc.value = total;
  }
  if (t === 'USG') {
    const u = unit(doc.unit); if (u.status !== 'onsite') throw new Error('الاستخدام فقط لفترات كانت فيها الأداة «في الموقع»');
    const h = Number(doc.hours); const days = Math.max(1, daysBetween(doc.start, doc.end) + 1); if (h > days * 24) throw new Error('الساعات (' + h + ') تزيد عن ساعات الفترة (' + days * 24 + ')');
    u.used = (u.used || 0) + h; u.sinceInsp = (u.sinceInsp || 0) + h;
    S.usage.unshift({ sn: u.sn, project: doc.project || u.project, start: doc.start, end: doc.end, qty: h, by: doc.createdBy, doc: no() });
  }
  if (t === 'LOS') {
    const u = unit(doc.unit); const it = item(u.item); const v = nbv(u);
    const projRow = doc.project ? { acct: '5180 تكلفة العمليات: أدوات مفقودة وتالفة – ' + doc.project, dr: v, cr: 0 } : { acct: '5920 خسائر شطب الأصول', dr: v, cr: 0 };
    if (it.acct === 'أداة أصل') journal(no(), doc.date, [{ acct: '1590 مجمع الإهلاك', dr: u.accDep || 0, cr: 0 }, projRow, { acct: '1510 الأصول الثابتة', dr: 0, cr: u.cost }], { project: doc.project });
    u.lostNbv = v; u.lostAccDep = u.accDep; u.prevStatus = u.status; u.status = doc.kind.includes('تالف') ? 'scrapped' : 'lost'; u.lostOn = doc.date; u.accDep = u.cost;
    const p = proj(doc.project); const c = p && contract(p.contract);
    if (c && c.replacement[u.item]) S.claims.unshift({ id: 'CLM-' + String(S.claims.length + 7).padStart(4, '0'), project: doc.project, unit: u.sn, amount: c.replacement[u.item] * 0.9, cur: c.cur, status: 'جديدة', date: doc.date, rule: c.recovery });
    S.repairs.filter(r => r.sn === u.sn && r.status === 'مفتوح').forEach(r => r.status = 'ملغى');
  }
  if (t === 'RCV') {
    const u = unit(doc.unit); u.status = 'awaiting'; u.accDep = u.lostAccDep || 0; u.loc = doc.to || 'MWH'; u.zone = 'QA';
    if (item(u.item).acct === 'أداة أصل') journal(no(), doc.date, [{ acct: '1510 الأصول الثابتة', dr: u.cost, cr: 0 }, { acct: '1590 مجمع الإهلاك', dr: 0, cr: u.lostAccDep || 0 }, { acct: '5180 تكلفة العمليات: أدوات مفقودة وتالفة (عكس)', dr: 0, cr: u.lostNbv || 0 }]);
    const cl = S.claims.find(c => c.unit === u.sn && c.status !== 'مسوّاة'); if (cl) cl.status = 'تحتاج مراجعة: الأداة استُرجعت';
  }
  if (t === 'WOF') {
    let total = 0;
    doc.lines.forEach(l => { if (l.sn) { const u = unit(l.sn); total += nbv(u); u.status = 'scrapped'; u.zone = 'SC'; } else { const c = avg(l.item); total += c * l.qty; move(l.item, doc.from, l.zone || 'ST', l.batch, doc.from, 'SC', l.qty); const v = S.valuation[l.item]; v.qty -= l.qty; v.value -= c * l.qty; } });
    journal(no(), doc.date, [{ acct: '5930 خسائر تلف المخزون', dr: total, cr: 0 }, { acct: '1310 المخزون', dr: 0, cr: total }]);
  }
  if (t === 'CNT') {
    let plus = 0, minus = 0;
    doc.lines.forEach(l => { const c = avg(l.item); const d = l.diff; if (d > 0) { S.stock[[l.item, doc.from, 'ST', ''].join('|')] = (S.stock[[l.item, doc.from, 'ST', ''].join('|')] || 0) + d; plus += d * c; } else { move(l.item, doc.from, 'ST', null, null, null, -d); minus += -d * c; } const v = S.valuation[l.item]; v.qty += d; v.value += d * c; });
    const js = []; if (plus) js.push({ acct: '1310 المخزون', dr: plus, cr: 0 }, { acct: '5940 فروق الجرد', dr: 0, cr: plus }); if (minus) js.push({ acct: '5940 فروق الجرد', dr: minus, cr: 0 }, { acct: '1310 المخزون', dr: 0, cr: minus });
    if (js.length) journal(no(), doc.date, js);
    const c = S.counts.find(x => x.adj === doc.id); if (c) c.adjPosted = true;
  }
  if (t === 'MRQ') { doc.mrqState = 'مفتوح'; }
}

/* ---------- inspections ---------- */
function inspectionQueue() {
  const q = [];
  S.docs.filter(d => d.type === 'REC' && d.status === 'posted').forEach(d => d.lines.forEach((l, i) => { if (!l.inspected) q.push({ kind: 'استلام', doc: d, idx: i, line: l }); }));
  S.units.filter(u => u.status === 'awaiting' && !q.some(x => x.line.sn === u.sn)).forEach(u => q.push({ kind: u.repaired ? 'بعد الإصلاح' : 'مرتجع', unit: u }));
  return q;
}
function inspect(entry, result, note, me) {
  const no = nextNo('INS');
  if (entry.doc) {
    const l = entry.line; const it = item(l.item);
    if (l.sn) { const u = unit(l.sn); if (result === 'pass') { u.status = 'available'; u.zone = 'ST'; u.lastInsp = TODAY(); u.nextInsp = it.inspEvery ? D(it.inspEvery) : null; u.sinceInsp = 0; S.certs.push({ id: 'CRT-' + Date.now(), type: 'INSP', no: no, target: 'unit:' + u.sn, issuer: me.name, issued: TODAY(), exp: it.inspEvery ? D(it.inspEvery) : null, confirmed: true }); } else { u.status = 'awaiting'; u.rejected = true; } }
    else {
      const k = [l.item, entry.doc.to, 'QA', l.batch || ''].join('|');
      if (result === 'pass') { move(l.item, entry.doc.to, 'QA', l.batch, entry.doc.to, 'ST', l.qty); const v = S.valuation[l.item] || (S.valuation[l.item] = { qty: 0, value: 0 }); v.qty += l.qty; v.value += l.qty * (l.valCost || l.price); }
      else { l.rejectedQty = l.qty; }
    }
    l.inspected = true; l.result = result; l.note = note;
  } else {
    const u = entry.unit; const it = item(u.item);
    if (result === 'pass') { u.status = 'available'; u.zone = 'ST'; u.loc = u.loc === 'TRANSIT' ? 'MWH' : u.loc; u.lastInsp = TODAY(); u.nextInsp = it.inspEvery ? D(it.inspEvery) : null; u.sinceInsp = 0; u.project = null; u.repaired = false; S.certs.push({ id: 'CRT-' + Date.now(), type: 'INSP', no, target: 'unit:' + u.sn, issuer: me.name, issued: TODAY(), exp: it.inspEvery ? D(it.inspEvery) : null, confirmed: true }); }
    else if (result === 'repair') { u.status = 'repair'; u.loc = 'WSH'; S.repairs.unshift({ id: nextNo('RPR'), sn: u.sn, kind: 'داخلي', opened: TODAY(), status: 'مفتوح', fault: note || 'حسب تقرير الفحص ' + no, parts: [], labor: 0, ext: 0, byInsp: no }); }
    else if (result === 'damaged') { const d = newDoc('WOF', me.id); d.from = u.loc === 'TRANSIT' ? 'MWH' : u.loc; d.lines = [{ item: u.item, sn: u.sn, qty: 1 }]; d.reason = 'نتيجة فحص «تالف» ' + no + (note ? ': ' + note : ''); d.createdBy = 'u1'; S.docs.unshift(d); }
  }
  S.docs.unshift({ id: 'ins' + Date.now(), type: 'INS', number: no, status: 'posted', date: TODAY(), createdBy: me.id, result, target: entry.doc ? (entry.line.sn || entry.line.item) : entry.unit.sn, note, lines: [] });
  audit('فحص: ' + ({ pass: 'ناجح', reject: 'مرفوض', repair: 'يحتاج إصلاحًا', damaged: 'تالف' })[result], no, me.id);
  return no;
}

/* ---------- counts ---------- */
function openCount(l, me) {
  const id = 'CNT-S-' + (S.counts.length + 10);
  const lines = stockRows({ loc: l, zone: 'ST' }).filter(r => !r.batch).map(r => ({ item: r.item, snap: r.qty, counted: null, recount: null }));
  S.counts.unshift({ id, loc: l, status: 'مفتوح', openedBy: me.id, opened: nowStamp(), lines });
  audit('فتح جرد', id + ' ' + locName(l), me.id); return id;
}
function closeCount(c, me, reason) {
  const diffs = c.lines.map(x => ({ item: x.item, diff: (x.recount != null ? x.recount : x.counted) - x.snap })).filter(x => x.diff !== 0);
  c.status = 'مغلق'; c.closed = nowStamp(); c.accuracy = c.lines.filter(x => x.counted === x.snap).length / c.lines.length * 100;
  if (diffs.length) { const d = newDoc('CNT', me.id); d.from = c.loc; d.lines = diffs.map(x => ({ ...x, qty: Math.abs(x.diff) })); d.reason = reason; d.status = 'pending'; d.approvals = []; d.value = docValue(d); S.docs.unshift(d); c.adj = d.id; }
  audit('إغلاق جرد', c.id, me.id); return diffs.length;
}

/* ---------- docs ---------- */
function newDoc(type, uid) {
  const d = { id: 'd' + Date.now() + Math.floor(Math.random() * 99), type, tmp: tmpRef(), status: 'draft', date: TODAY(), createdBy: uid, createdAt: nowStamp(), lines: [] };
  if (type === 'REC') Object.assign(d, { cur: 'LYD', to: 'MWH' });
  if (type === 'SHP') Object.assign(d, { from: 'MWH' });
  if (type === 'ISS') Object.assign(d, { from: 'MWH' });
  if (type === 'WOF') Object.assign(d, { from: 'MWH' });
  return d;
}
function reverse(doc, me) {
  if (doc.status !== 'posted') return { ok: false, err: 'يُعكس المرحَّل فقط' };
  if (doc.type === 'ISS' || doc.type === 'CON') {
    const from = doc.type === 'CON' ? doc.site : doc.from; let total = 0;
    doc.lines.forEach(l => { const k = [l.item, from, 'ST', l.batch || ''].join('|'); S.stock[k] = (S.stock[k] || 0) + l.qty; const v = S.valuation[l.item]; v.qty += l.qty; v.value += l.qty * l.valCost; total += l.qty * l.valCost; });
    journal(nextNo('REV'), TODAY(), [{ acct: '1310 المخزون', dr: total, cr: 0 }, { acct: '5110 تكلفة العمليات – ' + doc.project, dr: 0, cr: total }], { project: doc.project });
    doc.status = 'reversed'; audit('عكس', doc.number, me.id); return { ok: true, msg: 'عُكس المستند بقيمه الأصلية ' + money(total) + ' ' + CUR() };
  }
  return { ok: false, err: 'العكس متاح في هذه المحاكاة للصرف والاستهلاك فقط' };
}

/* ---------- alerts & inbox ---------- */
function alerts() {
  const a = [];
  S.certs.forEach(c => { const st = certStatus(c); if (st.k !== 'valid') a.push({ pri: st.k === 'expired' ? 'bad' : 'warn', t: st.k === 'expired' ? 'شهادة منتهية' : 'شهادة تقترب من الانتهاء', d: CERT_TYPES[c.type].name + ' — ' + c.target.split(':')[1], go: '#certificates', key: 'c' + c.id, roles: ['storekeeper', 'qaqc', 'manager', 'supervisor'] }); });
  S.units.forEach(u => { if (u.nextInsp && ['available', 'onsite'].includes(u.status)) { const d = daysBetween(TODAY(), u.nextInsp); if (d <= 7) a.push({ pri: d < 0 ? 'bad' : 'warn', t: d < 0 ? 'فحص دوري مستحق' : 'اقتراب فحص الأداة', d: u.sn + ' — ' + locName(u.loc), go: '#unit-' + u.sn, key: 'i' + u.sn, roles: ['storekeeper', 'qaqc', 'supervisor'] }); }
    if (u.expReturn && u.status === 'onsite' && u.expReturn < TODAY()) a.push({ pri: 'warn', t: 'تجاوز تاريخ الإرجاع المتوقع', d: u.sn, go: '#unit-' + u.sn, key: 'r' + u.sn, roles: ['storekeeper', 'supervisor', 'manager'] }); });
  belowReorder().forEach(r => a.push({ pri: r.item.critical ? 'bad' : 'info', t: 'دون نقطة إعادة الطلب', d: r.item.name + ' — المتاح ' + fmtN(r.avail), go: '#stock', key: 'o' + r.item.code, roles: ['storekeeper', 'manager'] }));
  S.docs.filter(d => d.type === 'MRQ' && ['مفتوح', 'جزئي'].includes(d.mrqState)).forEach(d => a.push({ pri: 'info', t: 'طلب مواد بانتظار التلبية', d: d.number + ' — ' + locName(d.to), go: '#doc-' + d.id, key: 'm' + d.id, roles: ['storekeeper', 'manager'] }));
  return a;
}
function tasks(me) {
  const r = me.role, T = [];
  const pend = S.docs.filter(d => (d.status === 'pending' || d.status === 'pending_exc'));
  pend.forEach(d => { const c = canApprove(d, me); if (c.ok) T.push({ pri: 'bad', title: (d.status === 'pending_exc' ? 'استثناء صرف: ' : 'اعتماد: ') + DOC_TYPES[d.type].name, meta: (d.unit ? d.unit + ' · ' : '') + 'القيمة ' + money(docValue(d)) + ' ' + CUR() + ' · من ' + user(d.createdBy).name, act: 'approve', doc: d.id }); });
  if (['qaqc'].includes(r)) inspectionQueue().forEach(q => T.push({ pri: 'warn', title: 'فحص ' + q.kind + ': ' + (q.unit ? q.unit.sn : (q.line.sn || item(q.line.item).name)), meta: q.doc ? q.doc.number + ' · ' + fmtN(q.line.qty) + ' ' + item(q.line.item).uom : locName(q.unit.loc), act: 'inspect' }));
  if (['storekeeper', 'manager'].includes(r)) {
    S.docs.filter(d => d.type === 'MRQ' && ['مفتوح', 'جزئي'].includes(d.mrqState)).forEach(d => T.push({ pri: 'warn', title: 'جهّز شحنة لطلب المواد ' + d.number, meta: locName(d.to) + ' · مطلوب قبل ' + fd(d.need) + ' · ' + d.lines.length + ' بنود', act: 'fulfill', doc: d.id }));
    S.docs.filter(d => d.type === 'SHP' && d.status === 'posted' && !d.received && d.to === 'MWH').forEach(d => T.push({ pri: 'info', title: 'استلم الشحنة العائدة ' + d.number, meta: 'من ' + locName(d.from), act: 'receive', doc: d.id }));
  }
  if (r === 'supervisor') S.docs.filter(d => d.type === 'SHP' && d.status === 'posted' && !d.received && d.to !== 'MWH').forEach(d => T.push({ pri: 'warn', title: 'استلم الشحنة ' + d.number + ' في ' + locName(d.to), meta: d.lines.length + ' بنود · السائق ' + (d.driver || '—'), act: 'receive', doc: d.id }));
  if (r === 'technician') S.repairs.filter(x => x.status === 'مفتوح').forEach(x => T.push({ pri: 'warn', title: 'أمر إصلاح ' + x.id + ': ' + x.sn, meta: x.fault, act: 'repair', id: x.id }));
  if (r === 'manager') (S.held || []).filter(h => !h.done).forEach(h => T.push({ pri: 'bad', title: 'عملية ميدانية محجوزة كتكرار محتمل: ' + DOC_TYPES[h.doc.type].name, meta: 'تطابق ' + h.dup + ' · من ' + user(h.by).name + ' · قرّر الترحيل أو الإلغاء', act: 'held' }));
  if (r === 'manager') S.counts.filter(c => c.status === 'مفتوح').forEach(c => T.push({ pri: 'info', title: 'جرد مفتوح: ' + locName(c.loc), meta: c.lines.filter(x => x.counted != null).length + ' من ' + c.lines.length + ' سطرًا معدودًا', act: 'count', id: c.id }));
  if (r === 'accountant') { S.docs.filter(d => d.type === 'REC' && d.status === 'posted' && d.lines.some(l => l.price === '' || l.price == null)).forEach(d => T.push({ pri: 'warn', title: 'سعّر الاستلام ' + d.number, meta: 'بانتظار التسعير', act: 'open', doc: d.id }));
    S.claims.filter(c => c.status === 'جديدة' || c.status.startsWith('تحتاج')).forEach(c => T.push({ pri: 'info', title: 'مطالبة استرداد ' + c.id + ' — ' + c.unit, meta: fmtN(c.amount, 2) + ' ' + c.cur + ' · ' + c.status, act: 'claims' }));
    const lastDep = S.depRuns[0]; T.push({ pri: lastDep ? 'info' : 'warn', title: lastDep ? 'آخر تشغيل إهلاك: ' + lastDep.month : 'شغّل إهلاك الشهر الماضي', meta: 'قبل إقفال الفترة', act: 'dep' }); }
  if (['storekeeper', 'qaqc'].includes(r)) S.certs.filter(c => certStatus(c).k === 'expired').slice(0, 4).forEach(c => T.push({ pri: 'warn', title: 'جدّد ' + CERT_TYPES[c.type].name + ' — ' + c.target.split(':')[1], meta: 'انتهت ' + fd(c.exp), act: 'renew', cert: c.id }));
  if (r === 'supervisor') S.units.filter(u => u.status === 'onsite').slice(0, 3).forEach(u => T.push({ pri: 'info', title: 'سجّل استخدام اليوم: ' + u.sn, meta: item(u.item).name + ' · ' + (u.project || ''), act: 'usage', sn: u.sn }));
  return T;
}
