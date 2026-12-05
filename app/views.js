/* مكمداس — الشاشات: المستندات والمحرر، المخزون، الأدوات، الشهادات، الموقع، الرقابة */
'use strict';
const OFFLINE_OK = ['CON', 'USG', 'LOS', 'MRQ'];
const siteLocs = () => S.locations.filter(l => l.type === 'موقع عمل');
const opt = (v, t, sel) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`;
const activeProject = site => (S.projects.find(p => p.site === site && p.status === 'نشط') || {}).id;

/* ---------- documents list ---------- */
VIEWS.documents = () => {
  const f = APP.docFilter || (APP.docFilter = { q: '', type: '', status: '' });
  const rows = S.docs.filter(d => d.type !== 'INS' || f.type === 'INS').filter(d => (!f.type || d.type === f.type) && (!f.status || d.status === f.status) && (!f.q || (docRef(d) + ' ' + DOC_TYPES[d.type].name + ' ' + (d.unit || '') + JSON.stringify(d.lines.map(l => l.sn || l.item))).toLowerCase().includes(f.q.toLowerCase())));
  $('#main').innerHTML = ph('المستندات', 'كل حركة بمستند واحد مرقّم. المسودة تأخذ مرجعًا مؤقتًا، والرقم النهائي يُمنح عند الترحيل دون فجوات.', Object.keys(CREATE).some(canCreate) ? `<button class="btn p" id="nd">${ic('plus')}مستند جديد <span class="kbd" style="background:transparent;color:inherit;border-color:rgba(255,255,255,.4)">N</span></button>` : '') +
  `<div class="card"><div class="fg"><div><label class="f">بحث</label><input class="in" id="fq" value="${esc(f.q)}" placeholder="رقم، نوع، رقم تسلسلي…"></div><div><label class="f">النوع</label><select class="in" id="ft"><option value="">الكل</option>${Object.entries(DOC_TYPES).map(([k, v]) => opt(k, v.name, f.type)).join('')}</select></div><div><label class="f">الحالة</label><select class="in" id="fs"><option value="">الكل</option>${Object.entries(DOC_ST).map(([k, v]) => opt(k, v[0], f.status)).join('')}</select></div></div></div>
  <div class="card">${table(['الرقم', 'النوع', 'التاريخ', 'من / إلى', 'المشروع', 'المنشئ', 'الحالة'], rows.map(d => `<tr class="click" data-go="#doc-${d.id}"><td class="mono"><b>${esc(docRef(d))}</b></td><td>${DOC_TYPES[d.type].name}</td><td>${fd(d.date)}${d.late ? ' ' + badge('متأخر', 'warn') : ''}</td><td class="small">${esc([d.from || d.site, d.to].filter(Boolean).map(locName).join(' ← ') || d.unit || '—')}</td><td>${esc(d.project || '—')}</td><td class="small">${esc(user(d.createdBy).name)}</td><td>${docBadge(d)}</td></tr>`))}</div>`;
  const nd = $('#nd'); if (nd) nd.onclick = newDocMenu;
  $('#fq').onchange = e => { f.q = e.target.value; rerender(); }; $('#ft').onchange = e => { f.type = e.target.value; rerender(); }; $('#fs').onchange = e => { f.status = e.target.value; rerender(); };
  $$('[data-go]').forEach(r => r.onclick = () => location.hash = r.dataset.go);
};

/* ---------- document editor / viewer ---------- */
VIEWS.doc = id => {
  const d = S.docs.find(x => x.id === id); if (!d) { $('#main').innerHTML = '<div class="empty">المستند غير موجود</div>'; return; }
  APP.editing = d;
  if (d.status === 'draft' && (d.createdBy === APP.me.id || canCreate(d.type))) return docEditor(d);
  docViewer(d);
};
function stepper(d) {
  const needs = NEEDS_APPROVAL.includes(d.type) || d.status === 'pending_exc' || (d.lines || []).some(l => l.exc);
  const big = docValue(d) >= S.company.approvalLimit && NEEDS_APPROVAL.includes(d.type);
  const st = [['مسودة', 'draft']]; if (needs) st.push(['بانتظار الاعتماد', 'pending']); if (big) st.push(['الاعتماد الثاني', 'second']); st.push(['مرحَّل', 'posted']);
  const n = (d.approvals || []).length;
  const idx = d.status === 'draft' ? 0 : d.status === 'posted' || d.status === 'reversed' ? st.length - 1 : (big && n >= 1 ? 2 : 1);
  return `<div class="steps">${st.map((s, i) => `<div class="st ${i < idx || (d.status === 'posted' && i === idx) ? 'done' : i === idx ? 'now' : ''}"><i>${i < idx || (d.status === 'posted' && i === idx) ? '✓' : i + 1}</i>${s[0]}</div>`).join('')}</div>`;
}
function headerFields(d) {
  const F = [], sel = (f, label, opts, req = true, hint = '') => F.push(`<div><label class="f">${label}${req ? ' <i>*</i>' : ''}</label><select class="in" data-f="${f}"><option value="">اختر</option>${opts}</select>${hint ? `<div class="hint">${hint}</div>` : ''}</div>`);
  const inp = (f, label, type = 'text', req = false, hint = '') => F.push(`<div><label class="f">${label}${req ? ' <i>*</i>' : ''}</label><input class="in" data-f="${f}" type="${type}" value="${esc(d[f] || '')}">${hint ? `<div class="hint">${hint}</div>` : ''}</div>`);
  const locs = (f, filt, label, req) => sel(f, label, S.locations.filter(filt).map(l => opt(l.id, l.name, d[f])).join(''), req);
  const projs = site => S.projects.filter(p => p.status === 'نشط' && (!site || p.site === site)).map(p => opt(p.id, p.id + ' — ' + p.name, d.project)).join('');
  const t = d.type;
  if (t === 'REC') { sel('supplier', 'المورّد', S.suppliers.map(s => opt(s.id, s.name, d.supplier)).join('')); sel('po', 'أمر الشراء', S.pos.filter(p => p.status !== 'مستلم بالكامل').map(p => opt(p.id, p.id + ' — ' + supp(p.supplier).name, d.po)).join(''), false, 'اختياري: يملأ البنود والكميات المتبقية والأسعار'); if (!d.po) inp('ref', 'المرجع أو سبب الاستلام دون أمر', 'text', true); inp('invoice', 'رقم الفاتورة'); sel('cur', 'العملة', ['LYD', 'USD', 'EUR'].map(c => opt(c, c, d.cur)).join('')); locs('to', l => l.type !== 'موقع عمل', 'المخزن المستلِم', true); }
  if (t === 'SHP') { locs('from', () => true, 'الشحن من', true); locs('to', l => l.id !== d.from, 'الشحن إلى', true); sel('project', 'المشروع', projs(loc(d.to) && loc(d.to).type === 'موقع عمل' ? d.to : null), true, d.to && activeProject(d.to) ? 'المشروع النشط لموقع العمل افتراضيًا' : ''); sel('mrq', 'طلب المواد', S.docs.filter(x => x.type === 'MRQ' && ['مفتوح', 'جزئي'].includes(x.mrqState)).map(x => opt(x.id, x.number, d.mrq)).join(''), false); inp('driver', 'السائق'); inp('vehicle', 'المركبة'); }
  if (t === 'ISS') { locs('from', l => l.type !== 'موقع عمل', 'الصرف من', true); sel('project', 'المشروع أو مركز التكلفة', projs(), true); }
  if (t === 'CON') { sel('site', 'موقع العمل', siteLocs().map(l => opt(l.id, l.name, d.site)).join('')); sel('project', 'المشروع', projs(d.site), true); }
  if (t === 'WOF') { locs('from', () => true, 'الموقع', true); inp('reason', 'سبب الشطب وتوصية الجودة', 'text', true); }
  if (t === 'MRQ') { sel('to', 'موقع العمل', siteLocs().map(l => opt(l.id, l.name, d.to)).join('')); sel('project', 'المشروع', projs(d.to), true); inp('need', 'مطلوب قبل', 'date', true); }
  if (t === 'LOS') { sel('unit', 'الوحدة', S.units.filter(u => !['lost', 'scrapped'].includes(u.status)).map(u => opt(u.sn, u.sn + ' — ' + item(u.item).name + ' (' + TOOL_STATES[u.status].name + ')', d.unit)).join('')); sel('kind', 'النوع', ['مفقود في البئر (LIH)', 'مفقود', 'تالف غير قابل للإصلاح (DBR)'].map(k => opt(k, k, d.kind)).join('')); sel('project', 'المشروع', projs(), false, 'إن تُرك فارغًا يُحمَّل صافي القيمة على حساب خسائر شطب الأصول'); F.push(`<div style="grid-column:1/-1"><label class="f">الوصف <i>*</i></label><textarea class="in" data-f="note">${esc(d.note || '')}</textarea></div>`); }
  if (t === 'RCV') { sel('unit', 'الأداة المفقودة', S.units.filter(u => u.status === 'lost').map(u => opt(u.sn, u.sn + ' — ' + item(u.item).name, d.unit)).join('')); locs('to', () => true, 'وُجدت في', true); F.push(`<div style="grid-column:1/-1"><label class="f">السبب <i>*</i></label><textarea class="in" data-f="note">${esc(d.note || '')}</textarea></div>`); }
  if (t === 'USG') { sel('unit', 'الأداة', S.units.filter(u => u.status === 'onsite').map(u => opt(u.sn, u.sn + ' — ' + item(u.item).name + ' · ' + (u.project || ''), d.unit)).join('')); inp('start', 'من', 'date', true); inp('end', 'إلى', 'date', true); inp('hours', 'الساعات', 'number', true, d.unit && unit(d.unit) ? 'العدّاد الحالي ' + fmtN(unit(d.unit).used) + ' ساعة · منذ آخر فحص ' + fmtN(unit(d.unit).sinceInsp) : ''); }
  inp('date', 'تاريخ الحدوث', 'date', true);
  return `<div class="fg">${F.join('')}</div>`;
}
function lineRow(d, l, i, iss) {
  const it = item(l.item); const t = d.type; const from = t === 'CON' ? d.site : d.from;
  let det = '';
  if (it.track === 'serial') {
    if (t === 'REC') det = `<input class="in" data-l="${i}" data-k="sn" value="${esc(l.sn || '')}" placeholder="الرقم التسلسلي">`;
    else det = `<select class="in" data-l="${i}" data-k="sn"><option value="">اختر الوحدة</option>${S.units.filter(u => u.item === l.item && (u.loc === from || u.sn === l.sn) && !['lost', 'scrapped'].includes(u.status)).map(u => { const r = readiness(u); return opt(u.sn, u.sn + ' · ' + TOOL_STATES[u.status].name + (r.k === 'bad' ? ' · محجوبة' : ''), l.sn); }).join('')}</select>`;
  } else if (it.track === 'batch') {
    if (t === 'REC') det = `<input class="in" data-l="${i}" data-k="batch" value="${esc(l.batch || '')}" placeholder="رقم التشغيلة"><input class="in" style="margin-top:6px" type="date" data-l="${i}" data-k="exp" value="${esc(l.exp || '')}" title="تاريخ الانتهاء">`;
    else det = `<select class="in" data-l="${i}" data-k="batch"><option value="">اختر التشغيلة</option>${stockRows({ item: l.item, loc: from, zone: 'ST' }).filter(r => r.batch).map(r => { const b = batch(r.batch); return opt(r.batch, r.batch + ' · الرصيد ' + fmtN(r.qty) + ' · ينتهي ' + fd(b.exp), l.batch); }).join('')}</select>`;
  } else det = `<span class="small muted">${t === 'REC' ? '' : 'بالكمية · ' + it.uom}</span>`;
  const right = t === 'REC' ? `<input class="in" type="number" step="0.01" data-l="${i}" data-k="price" value="${l.price == null ? '' : esc(l.price)}" placeholder="السعر (${esc(d.cur)})">` : t === 'MRQ' ? '' : `<span class="small muted">${it.track !== 'serial' ? 'المتاح ' + fmtN(l.batch ? qtyAt(l.item, from, 'ST', l.batch) : qtyAt(l.item, from, 'ST')) : (l.sn && unit(l.sn) ? stBadge(unit(l.sn).status) : '')}</span>`;
  const blk = iss.some(x => x.lvl === 'block'), wrn = iss.some(x => x.lvl === 'warn');
  const fixes = iss.map(x => {
    let b = `<span class="${x.lvl === 'block' ? 'x' : 'w'}">${x.lvl === 'block' ? '⛔' : '⚠'} ${esc(x.msg)}</span>`;
    if (x.alt) b += `<button class="btn sm" data-alt="${i}|${esc(x.alt)}">استخدم التشغيلة ${esc(x.alt)}</button>`;
    if (x.cert) b += `<button class="btn sm" data-renew="${esc(x.cert)}">جدّد الشهادة</button>`;
    if (x.lvl === 'block' && x.exc && !l.exc) b += `<button class="btn sm" data-exc="${i}">طلب استثناء</button>`;
    if (x.lvl === 'block' && x.code === 'qty') b += `<button class="btn sm" data-max="${i}">اجعلها المتاح</button>`;
    if (x.lvl === 'block' && l.sn && ['insp', 'expired', 'expiring', 'resv', 'state'].includes(x.code)) { const alt = S.units.find(u => u.item === l.item && u.sn !== l.sn && u.loc === from && u.status === 'available' && readiness(u).k !== 'bad' && !d.lines.some(z => z.sn === u.sn)); if (alt) b += `<button class="btn sm" data-swap="${i}|${alt.sn}">استبدل بـ ${alt.sn} الجاهزة</button>`; }
    return b;
  }).join(' ');
  return `<div class="ln ${blk && !(l.exc && l.exc.status === 'requested') ? 'blk' : wrn || (l.exc) ? 'wrn' : ''}"><b class="muted">${i + 1}</b><div><b style="font-size:14px">${esc(it.name)}</b><div class="mono muted">${it.code}</div></div><div>${det}</div><div><input class="in" type="number" min="0" step="any" data-l="${i}" data-k="qty" value="${esc(l.qty)}" ${it.track === 'serial' ? 'readonly' : ''} aria-label="الكمية"></div><div>${right}</div><button class="iconbtn" data-del="${i}" aria-label="حذف">${ic('trash')}</button>
  ${fixes || l.exc ? `<div class="lnmsg">${fixes}${l.exc ? ' ' + badge(l.exc.status === 'requested' ? 'استثناء مطلوب: ' + l.exc.reason : 'استثناء معتمد', l.exc.status === 'requested' ? 'warn' : 'ok') : ''}</div>` : ''}</div>`;
}
function wizSteps(d) {
  const t = d.type;
  if (t === 'REC') return [{ k: 'head', n: 'المصدر' }, { k: 'lines', n: 'المواد والكميات' }, { k: 'qa', n: 'الفحص والتخزين' }, { k: 'review', n: 'المراجعة والتأكيد' }];
  if (t === 'SHP') return [{ k: 'head', n: 'المسار والمشروع' }, { k: 'lines', n: 'البنود' }, { k: 'ready', n: 'الجاهزية والمستندات' }, { k: 'review', n: 'المراجعة والتأكيد' }];
  if (['LOS', 'RCV', 'USG'].includes(t)) return [{ k: 'head', n: 'البيانات' }, { k: 'review', n: 'المراجعة والتأكيد' }];
  return [{ k: 'head', n: 'البيانات' }, { k: 'lines', n: 'البنود' }, { k: 'review', n: 'المراجعة والتأكيد' }];
}
function dupCandidates(d) {
  const sig = x => (x.lines || []).map(l => l.item).sort().join(',');
  return S.docs.filter(x => x !== d && x.type === d.type && x.status !== 'reversed' && ((d.invoice && x.invoice === d.invoice && x.supplier === d.supplier) || (sig(x) && sig(x) === sig(d) && (x.project || '') === (d.project || '') && (x.unit || '') === (d.unit || '') && Math.abs(daysBetween(x.date || TODAY(), d.date || TODAY())) <= 2)));
}
function reviewCard(d, pf, hasLines, needs, v) {
  const F = { supplier: ['المورّد', x => supp(x).name], po: ['أمر الشراء', x => x], invoice: ['الفاتورة', x => x], ref: ['المرجع', x => x], from: ['من', locName], to: ['إلى', locName], site: ['الموقع', locName], project: ['المشروع', x => x + ' — ' + (proj(x) || {}).name], unit: ['الوحدة', x => x], kind: ['النوع', x => x], need: ['مطلوب قبل', fd], driver: ['السائق', x => x], vehicle: ['المركبة', x => x], start: ['من', fd], end: ['إلى', fd], hours: ['الساعات', x => fmtN(x)], reason: ['السبب', x => x], note: ['الوصف', x => x], date: ['تاريخ الحدوث', fd] };
  const rows = Object.keys(F).filter(k => d[k] !== undefined && d[k] !== null && d[k] !== '').map(k => `<div class="sumrow"><span>${F[k][0]}</span><b style="font-weight:500">${esc(String(F[k][1](d[k]) ?? ''))}</b></div>`).join('');
  const dup = dupCandidates(d); const st = NEEDS_APPROVAL.includes(d.type);
  const pd = d.date ? postingDate(d.date) : null; const imp = canCost() && st ? impact(d) : '';
  return `<div class="card"><h2>المراجعة والتأكيد</h2>${dup.length ? `<div class="al warn" style="margin-bottom:12px">${ic('alert')}<div><b>تكرار محتمل:</b> يشبه ${dup.map(x => `<a href="#doc-${x.id}">${esc(docRef(x))}</a>`).join('، ')} (نفس ${d.invoice ? 'الفاتورة والمورّد' : 'البنود والمشروع خلال يومين'}). تأكد قبل الترحيل حتى لا يُحتسب مرتين.</div></div>` : ''}
  ${rows}${hasLines ? `<h3 style="margin-top:14px">البنود (${d.lines.length})</h3>${table(['الصنف', 'المرجع', '#الكمية'], d.lines.map(l => `<tr><td>${esc(item(l.item).name)}</td><td class="mono">${esc(l.sn || l.batch || l.item)}</td><td class="num">${fmtN(l.qty)} ${esc(item(l.item).uom)}</td></tr>`))}` : ''}
  ${pd && pd !== d.date ? `<div class="al info small" style="margin-top:12px">${ic('alert')}<div>تاريخ الحدوث في فترة مقفلة: يُرحَّل كإدخال متأخر بتاريخ ${fd(pd)} مع الاحتفاظ بتاريخ الحدوث.</div></div>` : ''}
  ${st ? `<h3 style="margin-top:14px">مسار الاعتماد</h3><div class="steps" style="margin:0"><div class="st done"><i>✓</i>أنت: التقديم</div><div class="st now"><i>2</i>مدير المخازن</div>${v >= S.company.approvalLimit ? '<div class="st"><i>3</i>المدير المالي</div>' : ''}<div class="st"><i>${v >= S.company.approvalLimit ? 4 : 3}</i>الترحيل</div></div><p class="small muted">مهلة الاعتماد ${S.company.approvalSlaHours || 48} ساعة لكل مرحلة.</p>` : ''}
  ${imp ? `<h3 style="margin-top:14px">أثر القيد المحاسبي (معاينة)</h3>${imp}` : ''}</div>`;
}
function docEditor(d) {
  if (!d.savedAt) d.savedAt = d.createdAt || nowStamp();
  const pf = preflight(d); const hasLines = !['LOS', 'RCV', 'USG'].includes(d.type);
  const lineOk = pf.lines.filter(l => !l.some(x => x.lvl === 'block')).length;
  const needs = NEEDS_APPROVAL.includes(d.type); const exReq = d.lines.some(l => l.exc && l.exc.status === 'requested');
  const unresolved = pf.head.some(x => x.lvl === 'block') || pf.lines.some((ls, i) => ls.some(x => x.lvl === 'block' && !(x.exc && d.lines[i].exc)));
  const v = docValue(d);
  const addable = S.items.filter(i => d.type === 'REC' || d.type === 'MRQ' || (['ISS', 'CON'].includes(d.type) ? i.track !== 'serial' : true));
  const STEPS = wizSteps(d); d.step = Math.min(d.step || 0, STEPS.length - 1); const cur = STEPS[d.step];
  const headBlk = pf.head.some(x => x.lvl === 'block'), lineBlk = pf.lines.some((ls, i) => ls.some(x => x.lvl === 'block' && !(x.exc && d.lines[i].exc)));
  const stepBad = k => (k === 'head' && headBlk) || (k === 'lines' && (lineBlk || (hasLines && !d.lines.length)));
  const linesCard = `<div class="card"><div class="row" style="margin-bottom:10px"><h2 class="sp" style="margin:0">البنود (${d.lines.length})</h2><select class="in" id="addi" style="width:auto;max-width:260px"><option value="">+ إضافة صنف</option>${addable.map(i => opt(i.code, i.code + ' — ' + i.name)).join('')}</select></div>
  <div class="scan">${ic('scan')}<input id="scan" placeholder="امسح باركود أو اكتب رمزًا ثم Enter" autocomplete="off"><span class="small muted scanhint">جرّب: DJ650-0917 · HCL-2402 · CHM-BAR</span></div>
  <div class="lines" style="margin-top:12px;border:1px solid var(--line);border-radius:10px">${d.lines.length ? `<div class="ln h"><span>#</span><span>الصنف</span><span>الوحدة / التشغيلة</span><span>الكمية</span><span>${d.type === 'REC' ? 'السعر' : 'الرصيد / الحالة'}</span><span></span></div>` + d.lines.map((l, i) => lineRow(d, l, i, pf.lines[i])).join('') : '<div class="empty">امسح أول صنف للبدء. كل مسح يضيف سطرًا ويُفحص فورًا.</div>'}</div></div>`;
  const headCard = `<div class="card"><h2>${cur.n}</h2>${pf.head.length ? `<div class="al ${headBlk ? 'bad' : 'warn'} small" style="margin-bottom:12px">${ic('alert')}<div>${pf.head.map(x => esc(x.msg)).join('<br>')}</div></div>` : ''}${headerFields(d)}<p class="small muted" style="margin-bottom:0">الحقول المعلَّمة بـ * إلزامية. القيم الافتراضية (المشروع النشط للموقع، تاريخ اليوم) مُعبأة لك.</p></div>`;
  let body = '';
  if (cur.k === 'head') body = headCard;
  else if (cur.k === 'lines') body = linesCard;
  else if (cur.k === 'qa') body = `<div class="card"><h2>${cur.n}</h2><p class="muted" style="margin-top:0">ما يحتاج فحص الجودة يدخل منطقة الحجر ولا يُتاح للصرف قبل قبوله، وما لا يحتاجه يدخل التخزين مباشرة.</p>${table(['الصنف', 'التتبع', 'الوجهة بعد الترحيل', 'المستندات المطلوبة'], d.lines.map(l => { const it = item(l.item); return `<tr><td>${esc(it.name)}<div class="mono muted">${esc(l.sn || l.batch || it.code)}</div></td><td>${it.track === 'serial' ? 'رقم تسلسلي' : it.track === 'batch' ? 'تشغيلة' : 'كمية'}</td><td>${it.inspect ? badge('حجر الجودة: بانتظار الفحص', 'warn') : badge('التخزين: متاح فورًا', 'ok')}</td><td class="small">${(it.reqDocs || []).map(r => CERT_TYPES[r] ? CERT_TYPES[r].name : r).join('، ') || '—'}</td></tr>`; }), 'أضف البنود أولًا')}<div class="fg" style="margin-top:12px"><div><label class="f">المخزن المستلِم</label><div class="in" style="display:flex;align-items:center">${esc(d.to ? locName(d.to) : '— اختره في الخطوة الأولى')}</div></div></div></div>`;
  else if (cur.k === 'ready') body = `<div class="card"><h2>${cur.n}</h2><p class="muted" style="margin-top:0">كل أداة تُفحص قبل الشحن: الشهادات سارية لمدة الشحن، والفحص الدوري غير مستحق، وليست محجوزة لمشروع آخر.</p>${d.lines.map((l, i) => { const it = item(l.item); const iss = pf.lines[i] || []; const b = iss.some(x => x.lvl === 'block'); return `<div class="task"><span class="pr ${b ? 'bad' : iss.length ? 'warn' : 'info'}"></span><div class="sp"><b>${esc(l.sn || l.batch || it.code)} · ${esc(it.name)}</b><span class="meta">${iss.length ? iss.map(x => esc(x.msg)).join(' · ') : 'جاهزة: الشهادات والفحص سليمة'}</span></div>${badge(b ? 'محجوبة' : iss.length ? 'تحذير' : 'جاهزة', b ? 'bad' : iss.length ? 'warn' : 'ok')}</div>`; }).join('') || '<div class="empty">لا بنود بعد.</div>'}
    ${d.lines.some(l => item(l.item).hazard) ? `<div class="al warn small" style="margin-top:10px">${ic('alert')}<div>شحنة تحوي مواد خطرة: يُطبع بيان الشحن مع رقم الأمم المتحدة وصحيفة السلامة SDS تلقائيًا.</div></div>` : ''}${lineBlk ? `<div class="al bad small" style="margin-top:10px">${ic('alert')}<div>عُد لخطوة «البنود» لمعالجة المحجوب: الحلول (تشغيلة بديلة، وحدة جاهزة، طلب استثناء) بجانب كل سطر.</div></div>` : ''}</div>`;
  else body = reviewCard(d, pf, hasLines, needs, v);
  $('#main').innerHTML = `<div class="crumb"><a href="#documents">المستندات</a> ›</div>` + ph(DOC_TYPES[d.type].name, `<span class="mono">${esc(d.tmp)}</span> ${docBadge(d)} <span class="autosave"><i></i>محفوظة تلقائيًا ${esc((d.savedAt || '').slice(11))}</span>`, `<button class="btn d" id="disc">${ic('trash')}إهمال المسودة</button>`) +
  (d.rejected ? `<div class="al bad" style="margin-bottom:12px">${ic('alert')}<div>${d.rejected.kind === 'return' ? 'أُعيد للتعديل' : 'رُفض'} بواسطة ${esc(user(d.rejected.by).name)}: ${esc(d.rejected.reason)}. عدّل وأعد التقديم.</div></div>` : '') +
  `<nav class="wiz" aria-label="خطوات العملية">${STEPS.map((s, i) => `<button data-step="${i}" class="${i === d.step ? 'on' : stepBad(s.k) && i < d.step ? 'bad' : i < d.step ? 'done' : ''}" ${i === d.step ? 'aria-current="step"' : ''}><i>${i < d.step && !stepBad(s.k) ? '✓' : i < d.step && stepBad(s.k) ? '!' : i + 1}</i><span>${s.n}</span></button>`).join('')}</nav>
  <div class="grid edg" id="edg"><div>${body}
  <div class="wnav">${d.step > 0 ? `<button class="btn" id="prev">السابق</button>` : ''}<span class="sp"></span><span class="small muted">الخطوة ${d.step + 1} من ${STEPS.length}</span>${d.step < STEPS.length - 1 ? `<button class="btn p" id="next" ${stepBad(cur.k) ? 'data-blocked="1"' : ''}>التالي: ${STEPS[d.step + 1].n}</button>` : ''}</div></div>
  <aside class="card"><h2>جاهزية الترحيل</h2><div class="pre"><ul>
  ${pf.head.map(x => `<li><span class="tick ${x.lvl === 'block' ? 'bad' : 'warn'}">${x.lvl === 'block' ? '!' : '?'}</span>${esc(x.msg)}</li>`).join('')}
  ${hasLines ? `<li><span class="tick ${lineOk === d.lines.length && d.lines.length ? 'ok' : 'bad'}">${lineOk === d.lines.length && d.lines.length ? '✓' : '!'}</span>${lineOk} من ${d.lines.length} بنود جاهزة</li>` : ''}
  ${exReq ? `<li><span class="tick warn">?</span>استثناء بانتظار مسؤول الجودة</li>` : ''}
  ${needs ? `<li><span class="tick warn">i</span>يحتاج اعتماد مدير المخازن${v >= S.company.approvalLimit ? ' ثم المدير المالي' : ''}</li>` : ''}
  ${!pf.head.length && !unresolved ? `<li><span class="tick ok">✓</span>البيانات مكتملة</li>` : ''}</ul></div>
  ${canCost() && (needs || d.type === 'ISS' || d.type === 'CON') ? `<div class="row" style="margin-top:10px"><span class="muted small">القيمة بعملة التقييم</span><span class="sp"></span><b>${money(v)} ${CUR()}</b></div>` : ''}
  ${S.offline && OFFLINE_OK.includes(d.type) ? '<div class="al warn small" style="margin-top:10px">غير متصل: ستُحفظ العملية على هذا الجهاز وتُرسل عند عودة الاتصال.</div>' : ''}
  <button class="btn p" id="sub" style="width:100%;justify-content:center;margin-top:12px;height:46px" ${unresolved ? 'disabled' : ''}>${S.offline && OFFLINE_OK.includes(d.type) ? 'احفظ على الجهاز' : exReq ? 'تقديم مع طلب الاستثناء' : needs ? 'تقديم للاعتماد' : 'ترحيل'}</button>
  <p class="small muted" style="margin-bottom:0">${unresolved ? 'الزر مُعطّل حتى تُعالَج البنود المحجوبة: الأسباب وحلولها بجانب كل سطر.' : d.step < STEPS.length - 1 ? 'جاهز. يمكنك الترحيل الآن أو مراجعة الملخص في الخطوة الأخيرة.' : 'لا يُرحَّل شيء جزئيًا: إما المستند كله أو لا شيء.'}</p></aside></div>`;
  $$('[data-step]').forEach(b => b.onclick = () => { d.step = +b.dataset.step; save(); rerender(); });
  const nx = $('#next'); if (nx) nx.onclick = () => { if (nx.dataset.blocked) { toast(cur.k === 'lines' && !d.lines.length ? 'أضف بندًا واحدًا على الأقل' : 'عالج المحجوب في هذه الخطوة أولًا: ' + (firstBlock(pf) || ''), 'bad'); return; } d.step++; save(); route(false); };
  const pv = $('#prev'); if (pv) pv.onclick = () => { d.step--; save(); route(false); };
  // bindings
  $$('[data-f]').forEach(el => el.onchange = () => {
    const f = el.dataset.f; let v = el.value; if (el.type === 'number') v = Number(v); d[f] = v;
    if (d.type === 'SHP' && f === 'to') { const p = activeProject(v); if (p) d.project = p; }
    if (d.type === 'SHP' && f === 'mrq' && v) { const m = S.docs.find(x => x.id === v); d.to = m.to; d.project = m.project; d.lines = m.lines.filter(l => l.done < l.qty).map(l => autoLine(l.item, l.qty - l.done, d.from)); toast('مُلئت البنود من الطلب ' + m.number + ' بالتشغيلة الأقرب انتهاءً والوحدة الجاهزة'); }
    if (d.type === 'REC' && f === 'po' && v) { const po = S.pos.find(p => p.id === v); d.supplier = po.supplier; d.cur = po.cur; d.lines = po.lines.filter(l => l.qty > l.rec).map(l => ({ item: l.item, qty: l.qty - l.rec, price: l.price, fromPo: true })); }
    if (d.type === 'CON' && f === 'site') d.project = activeProject(v);
    if (d.type === 'MRQ' && f === 'to') d.project = activeProject(v);
    if (d.type === 'LOS' && f === 'unit') d.project = unit(v).project || '';
    d.savedAt = nowStamp(); save(); rerender();
  });
  $$('[data-l]').forEach(el => el.onchange = () => { const l = d.lines[+el.dataset.l]; const k = el.dataset.k; l[k] = ['qty', 'price'].includes(k) ? (el.value === '' ? null : Number(el.value)) : el.value; if (k === 'sn' || k === 'batch') l.exc = null; d.savedAt = nowStamp(); save(); rerender(); });
  $$('[data-del]').forEach(b => b.onclick = () => { const i = +b.dataset.del; const removed = d.lines.splice(i, 1)[0]; d.savedAt = nowStamp(); save(); rerender(); toast('حُذف السطر', '', () => { d.lines.splice(i, 0, removed); d.savedAt = nowStamp(); save(); rerender(); }); });
  $$('[data-alt]').forEach(b => b.onclick = () => { const [i, bid] = b.dataset.alt.split('|'); d.lines[+i].batch = bid; d.lines[+i].exc = null; d.savedAt = nowStamp(); save(); rerender(); toast('تم: استُخدمت التشغيلة ' + bid, 'ok'); });
  $$('[data-swap]').forEach(b => b.onclick = () => { const [i, sn] = b.dataset.swap.split('|'); d.lines[+i].sn = sn; d.lines[+i].exc = null; d.savedAt = nowStamp(); save(); rerender(); toast('استُبدلت الوحدة بـ ' + sn, 'ok'); });
  $$('[data-max]').forEach(b => b.onclick = () => { const l = d.lines[+b.dataset.max]; const from = d.type === 'CON' ? d.site : d.from; l.qty = qtyAt(l.item, from, 'ST', l.batch); d.savedAt = nowStamp(); save(); rerender(); });
  $$('[data-exc]').forEach(b => b.onclick = () => askReason('طلب استثناء صرف للسطر ' + (+b.dataset.exc + 1), r => { d.lines[+b.dataset.exc].exc = { status: 'requested', reason: r, by: APP.me.id }; d.savedAt = nowStamp(); save(); rerender(); }, 'مثال: الشهادة المجددة في الطريق من المختبر، والعميل وافق كتابيًا'));
  $$('[data-renew]').forEach(b => b.onclick = () => renewCert(S.certs.find(c => c.id === b.dataset.renew)));
  const ai = $('#addi'); if (ai) ai.onchange = () => { if (!ai.value) return; const from = d.type === 'CON' ? d.site : d.from; d.lines.push(d.type === 'REC' || d.type === 'MRQ' ? { item: ai.value, qty: 1 } : autoLine(ai.value, 1, from)); d.savedAt = nowStamp(); save(); rerender(); };
  const sc = $('#scan'); if (sc) { if (APP.focusScan) { sc.focus(); APP.focusScan = false; } sc.onkeydown = e => { if (e.key !== 'Enter') return; const r = scanResolve(sc.value.trim(), d); if (r.err) { beep(); toast(r.err, 'bad'); sc.select(); return; } d.lines.push(r.line); APP.focusScan = true; d.savedAt = nowStamp(); save(); rerender(); toast('أُضيف: ' + item(r.line.item).name + (r.line.sn ? ' ' + r.line.sn : '') + (r.line.batch ? ' ' + r.line.batch : '')); }; }
  $('#disc').onclick = () => { const i = S.docs.indexOf(d); S.docs.splice(i, 1); save(); location.hash = '#documents'; toast('أُهملت المسودة', '', () => { S.docs.splice(i, 0, d); save(); location.hash = '#doc-' + d.id; }); };
  $('#sub').onclick = () => {
    if (d.type === 'LOS' && !d.note) { toast('الوصف إلزامي', 'bad'); return; }
    if (S.offline && OFFLINE_OK.includes(d.type)) { const i = S.docs.indexOf(d); S.docs.splice(i, 1); const op = { id: 'op' + Date.now(), doc: d }; S.queue.push(op); S.myOps.unshift({ id: op.id, t: DOC_TYPES[d.type].name, at: nowStamp(), state: 'بانتظار الإرسال' }); save(); toast('محفوظة على هذا الجهاز · بانتظار الإرسال', 'ok'); location.hash = '#site'; return; }
    const r = submit(d, APP.me.id); save();
    if (!r.ok) { toast(r.err + (r.pf ? '' : ''), 'bad'); rerender(); return; }
    toast(r.msg, 'ok'); location.hash = '#doc-' + d.id; rerender();
  };
}
function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); const o = a.createOscillator(); o.frequency.value = 220; o.connect(a.destination); o.start(); setTimeout(() => { o.stop(); a.close(); }, 160); } catch (e) {} }
function scanResolve(code, d) {
  if (!code) return { err: 'امسح رمزًا' };
  const c = code.toUpperCase(); const from = d.type === 'CON' ? d.site : d.from;
  const u = S.units.find(x => x.sn.toUpperCase() === c || (x.asset || '').toUpperCase() === c);
  if (u) { if (['ISS', 'CON'].includes(d.type)) return { err: 'الأدوات لا تُصرف ولا تُستهلك: ' + u.sn }; if (d.lines.some(l => l.sn === u.sn)) return { err: u.sn + ' ممسوحة مسبقًا في هذا المستند' }; if (d.type !== 'REC' && u.loc !== from) return { err: 'الرمز لا يخص هذه العملية: ' + u.sn + ' موجودة في ' + locName(u.loc) }; return { line: { item: u.item, sn: u.sn, qty: 1 } }; }
  const b = S.batches.find(x => x.id.toUpperCase() === c);
  if (b) { if (d.type !== 'REC' && !qtyAt(b.item, from, 'ST', b.id)) return { err: 'لا رصيد للتشغيلة ' + b.id + ' في ' + locName(from) }; return { line: { item: b.item, batch: b.id, qty: 1 } }; }
  const it = S.items.find(x => x.code.toUpperCase() === c);
  if (it) { if (it.track === 'serial' && d.type !== 'REC') return { err: 'امسح الرقم التسلسلي للوحدة نفسها، لا رمز الصنف' }; return { line: d.type === 'REC' ? { item: it.code, qty: 1 } : autoLine(it.code, 1, from) }; }
  return { err: 'رمز غير معروف: ' + code };
}
function impact(d) {
  const v = docValue(d); const L = [];
  if (d.type === 'LOS') { const u = unit(d.unit); L.push(['1590 مجمع الإهلاك', u.accDep, 0], [(d.project ? '5180 تكلفة العمليات: أدوات مفقودة – ' + d.project : '5920 خسائر شطب الأصول'), v, 0], ['1510 الأصول الثابتة', 0, u.cost]); }
  else if (d.type === 'WOF') L.push(['5930 خسائر تلف المخزون', v, 0], ['1310 المخزون', 0, v]);
  else if (d.type === 'CNT') { (d.lines || []).forEach(l => { const a = Math.abs(l.diff) * avg(l.item); if (l.diff > 0) L.push(['1310 المخزون (' + l.item + ')', a, 0], ['5940 فروق الجرد', 0, a]); else L.push(['5940 فروق الجرد (' + l.item + ')', a, 0], ['1310 المخزون', 0, a]); }); }
  else if (d.type === 'RCV') { const u = unit(d.unit); L.push(['1510 الأصول الثابتة', u.cost, 0], ['1590 مجمع الإهلاك', 0, u.lostAccDep || 0], ['5180 عكس تكلفة الفقد', 0, u.lostNbv || 0]); }
  return L.length ? table(['الحساب', '#مدين', '#دائن'], L.map(r => `<tr><td>${esc(r[0])}</td><td class="num">${r[1] ? money(r[1]) : ''}</td><td class="num">${r[2] ? money(r[2]) : ''}</td></tr>`)) : '';
}
function approvalModal(d) {
  const st = approvalStage(d); const c = canApprove(d, APP.me);
  const body = `<div class="row"><b>${DOC_TYPES[d.type].name}</b> <span class="mono">${esc(docRef(d))}</span> ${docBadge(d)}</div>${stepper(d)}
  <div class="grid g2" style="gap:8px;margin-bottom:12px"><div class="kpi"><span>القيمة بعملة التقييم</span><b>${money(docValue(d))} <small style="font-size:13px">${CUR()}</small></b></div><div class="kpi"><span>المنشئ</span><b style="font-size:16px">${esc(user(d.createdBy).name)}</b><span>${fd(d.date)}</span></div></div>
  ${d.unit ? `<p style="margin:0 0 6px"><b>الوحدة:</b> <a href="#unit-${esc(d.unit)}" data-close class="mono">${esc(d.unit)}</a> — ${esc(item(unit(d.unit).item).name)}${d.project ? ' · المشروع ' + esc(d.project) : ''}</p>` : ''}
  ${d.kind ? `<p style="margin:0 0 6px"><b>النوع:</b> ${esc(d.kind)}</p>` : ''}${d.note ? `<p style="margin:0 0 6px"><b>الوصف:</b> ${esc(d.note)}</p>` : ''}${d.reason ? `<p style="margin:0 0 6px"><b>السبب:</b> ${esc(d.reason)}</p>` : ''}
  ${d.status === 'pending_exc' ? d.lines.filter(l => l.exc).map(l => `<div class="al warn" style="margin:6px 0">${ic('alert')}<div><b>${esc(l.sn || l.batch || l.item)}</b>: ${esc(lineIssues({ ...d, lines: [] }, { ...l, exc: null }).filter(x => x.lvl === 'block').map(x => x.msg).join('؛ '))}<br>سبب الطلب: ${esc(l.exc.reason)}</div></div>`).join('') : ''}
  ${(d.lines || []).length && d.status !== 'pending_exc' ? table(['الصنف', '#الكمية / الفرق'], d.lines.map(l => `<tr><td>${esc(item(l.item).name)} ${l.sn ? '<span class="mono">' + esc(l.sn) + '</span>' : ''}</td><td class="num">${fmtN(l.diff != null ? l.diff : l.qty)}</td></tr>`)) : ''}
  ${canCost() ? `<h3 style="margin-top:14px">أثر الاعتماد على الدفاتر (معاينة القيد)</h3>${impact(d)}` : ''}
  ${(d.approvals || []).map(a => `<div class="al ok" style="margin-top:8px">${ic('check')}<div>اعتمده ${esc(user(a.by).name)} (${ROLES[a.role].name}) في ${fd(a.at)}</div></div>`).join('')}
  ${!c.ok ? `<div class="al info" style="margin-top:10px">${ic('alert')}<div>${esc(c.why)}${st ? ' · الخطوة الحالية: ' + esc(st.label) : ''}</div></div>` : ''}`;
  modal('مراجعة واعتماد', body, c.ok ? `<button class="btn p" id="apv">${ic('check')}اعتماد${st && st.role === 'manager' && docValue(d) >= S.company.approvalLimit ? ' (ثم المدير المالي)' : ''}</button><button class="btn" id="ret">${ic('undo')}إعادة للتعديل</button><button class="btn d" id="rjt">رفض</button>` : `<a class="btn" href="#doc-${d.id}" data-close>فتح المستند</a>`, o => {
    const rt = $('#ret', o); if (rt) rt.onclick = () => askReason('ما المطلوب تعديله؟', rs => { const r = reject(d, APP.me, rs); d.rejected.kind = 'return'; S.audit[0].act = 'إعادة للتعديل: ' + rs; save(); toast(r.ok ? 'أُعيد لمنشئه للتعديل مع ملاحظتك' : r.err, r.ok ? 'ok' : 'bad'); rerender(); }, 'مثال: أرفق تقرير الحادثة ووضّح العمق الذي علقت فيه الأداة');
    const a = $('#apv', o); if (a) a.onclick = () => { const r = approve(d, APP.me); save(); closeModal(); toast(r.ok ? r.msg : r.err, r.ok ? 'ok' : 'bad'); rerender(); };
    const j = $('#rjt', o); if (j) j.onclick = () => askReason('سبب الرفض', rs => { const r = reject(d, APP.me, rs); save(); toast(r.msg || r.err, r.ok ? '' : 'bad'); rerender(); });
  });
}
function docViewer(d) {
  const p = d.project && proj(d.project); const js = S.journal.filter(j => j.doc === d.number);
  const c = (d.status === 'pending' || d.status === 'pending_exc') ? canApprove(d, APP.me) : null;
  const facts = [['التاريخ', fd(d.date) + (d.late ? ' · رُحّل في ' + fd(d.postDate) : '')], d.from && ['من', locName(d.from)], d.site && ['الموقع', locName(d.site)], d.to && ['إلى', locName(d.to)], p && ['المشروع', p.id + ' — ' + p.name], p && ['العميل والعقد', cust(p.customer).name + ' · ' + p.contract], d.supplier && ['المورّد', supp(d.supplier).name], d.po && ['أمر الشراء', d.po], d.ref && ['المرجع', d.ref], d.cur && d.cur !== 'LYD' && ['سعر الصرف', d.cur + ' = ' + (d.rateUsed || (rateFor(d.cur, d.date) || {}).rate) + ' ' + CUR()], d.driver && ['السائق والمركبة', d.driver + ' · ' + (d.vehicle || '')], d.unit && ['الوحدة', d.unit], d.kind && ['النوع', d.kind], d.note && ['الوصف', d.note], d.reason && ['السبب', d.reason], d.need && ['مطلوب قبل', fd(d.need)], d.mrqState && ['حالة الطلب', d.mrqState], d.type === 'SHP' && ['الاستلام', d.received ? 'مستلمة' : 'في الطريق'], d.result && ['النتيجة', d.result], ['المنشئ', user(d.createdBy).name]].filter(Boolean);
  $('#main').innerHTML = `<div class="crumb"><a href="#documents">المستندات</a> ›</div>` + ph(DOC_TYPES[d.type].name, `<span class="mono">${esc(docRef(d))}</span> ${docBadge(d)}`, [
    c ? `<button class="btn p" id="rev">${ic('check')}${c.ok ? 'مراجعة واعتماد' : 'حالة الاعتماد'}</button>` : '',
    d.type === 'SHP' && d.status === 'posted' && !d.received ? `<button class="btn p" id="rcv">${ic('download')}استلام الشحنة</button>` : '',
    d.type === 'SHP' && d.status === 'posted' ? `<button class="btn" id="man">${ic('doc')}بيان الشحن وحزمة الشهادات</button>` : '',
    d.type === 'MRQ' && ['مفتوح', 'جزئي'].includes(d.mrqState) && canCreate('SHP') ? `<button class="btn p" id="ful">${ic('truck')}جهّز الشحنة</button>` : '',
    d.status === 'posted' && ['ISS', 'CON'].includes(d.type) && canCreate(d.type) ? `<button class="btn" id="rvs">${ic('undo')}عكس</button>` : ''].join('')) + stepper(d) +
  `<div class="grid split"><div class="card"><h2>البنود</h2>${table(['#', 'الصنف', 'الوحدة / التشغيلة', '#الكمية'].concat(canCost() && d.type !== 'MRQ' ? ['#التكلفة'] : []).concat(d.type === 'MRQ' ? ['#المنفّذ'] : []), (d.lines || []).map((l, i) => `<tr><td>${i + 1}</td><td>${esc(item(l.item).name)}<div class="mono muted">${l.item}</div></td><td class="mono">${l.sn ? `<a href="#unit-${esc(l.sn)}">${esc(l.sn)}</a>` : esc(l.batch || '—')}${l.exc ? ' ' + badge(l.exc.status === 'approved' ? 'استثناء معتمد' : 'استثناء مطلوب', 'warn') : ''}${l.inspected === false ? ' ' + badge('بانتظار الفحص', 'warn') : l.result ? ' ' + badge(l.result === 'pass' ? 'مقبول' : 'مرفوض', l.result === 'pass' ? 'ok' : 'bad') : ''}</td><td class="num">${fmtN(l.diff != null ? l.diff : l.qty)}</td>${canCost() && d.type !== 'MRQ' ? `<td class="num">${money((l.valCost || l.price || avg(l.item)) * Math.abs(l.diff != null ? l.diff : l.qty))}</td>` : ''}${d.type === 'MRQ' ? `<td class="num">${fmtN(l.done)}</td>` : ''}</tr>`), 'لا بنود: هذا المستند على وحدة واحدة')}</div>
  <div><div class="card"><h2>التفاصيل</h2>${facts.map(f => `<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)"><span class="muted small" style="width:110px">${f[0]}</span><span class="sp">${esc(f[1])}</span></div>`).join('')}</div>
  ${(d.approvals || []).length ? `<div class="card"><h2>سجل الاعتماد</h2>${d.approvals.map(a => `<div class="small">✓ ${esc(user(a.by).name)} — ${ROLES[a.role].name} · ${fd(a.at)} ${esc(a.at.slice(11))}</div>`).join('')}</div>` : ''}
  ${canCost() && js.length ? `<div class="card"><h2>قيد اليومية</h2>${js.map(j => table(['الحساب', '#مدين', '#دائن'], j.lines.map(l => `<tr><td class="small">${esc(l.acct)}</td><td class="num">${l.dr ? money(l.dr) : ''}</td><td class="num">${l.cr ? money(l.cr) : ''}</td></tr>`))).join('')}</div>` : ''}</div></div>`;
  const b = (id, f) => { const e = $('#' + id); if (e) e.onclick = f; };
  b('rev', () => approvalModal(d)); b('rcv', () => receiveModal(d)); b('man', () => manifest(d));
  b('ful', () => startDoc('SHP', x => { x.from = d.from; x.to = d.to; x.project = d.project; x.mrq = d.id; x.lines = d.lines.filter(l => l.done < l.qty).map(l => autoLine(l.item, l.qty - l.done, d.from)); }));
  b('rvs', () => { const r = reverse(d, APP.me); save(); toast(r.msg || r.err, r.ok ? 'ok' : 'bad'); rerender(); });
}
function manifest(d) {
  const w = d.lines.reduce((a, l) => a + (l.sn ? 120 : 0) + (item(l.item).code === 'CHM-HCL' ? 230 * l.qty : 0), 0);
  modal('بيان الشحن ' + esc(d.number), `<div class="row"><b>${esc(S.company.name)}</b><span class="sp"></span><span class="mono">${esc(d.number)}</span></div><p class="small">من ${esc(locName(d.from))} إلى ${esc(locName(d.to))} · المشروع ${esc(d.project || '')} · السائق ${esc(d.driver || '—')} · المركبة ${esc(d.vehicle || '—')}</p>
  ${table(['#', 'الصنف', 'الوحدة/التشغيلة', '#الكمية', 'المستندات السارية'], d.lines.map((l, i) => { const tg = l.sn ? 'unit:' + l.sn : l.batch ? 'batch:' + l.batch : ''; const cs = S.certs.filter(c => c.target === tg || c.target === 'item:' + l.item).filter(c => certStatus(c).k !== 'expired'); return `<tr><td>${i + 1}</td><td>${esc(item(l.item).name)}</td><td class="mono">${esc(l.sn || l.batch || '—')}</td><td class="num">${fmtN(l.qty)}</td><td class="small">${cs.map(c => CERT_TYPES[c.type].name + ' ' + c.no).join('، ') || '—'}${l.exc ? ' · <b>شُحن باستثناء</b>' : ''}</td></tr>`; }))}
  ${d.lines.some(l => item(l.item).hazard) ? `<div class="al warn" style="margin-top:10px">${ic('alert')}<div><b>بضائع خطرة:</b> ${d.lines.filter(l => item(l.item).hazard).map(l => esc(item(l.item).name + ' — ' + item(l.item).un)).join('، ')}</div></div>` : ''}
  <p class="small muted">الوزن التقديري ${fmtN(w)} كجم. حزمة الشهادات تُجمع آليًا بالمستندات السارية في تاريخ الشحن.</p>`, '<span class="small muted">في النظام الفعلي يُنزَّل PDF بالعربية أو الإنجليزية.</span>');
}
function sigPad(o) {
  const c = $('.sig', o); if (!c) return () => false; const r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height; const x = c.getContext('2d'); x.lineWidth = 2.2; x.lineCap = 'round'; x.strokeStyle = getComputedStyle(document.body).color; let dn = false, has = false;
  const p = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  c.onpointerdown = e => { dn = true; has = true; x.beginPath(); x.moveTo(...p(e)); c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (dn) { x.lineTo(...p(e)); x.stroke(); } }; c.onpointerup = () => dn = false;
  const cl = $('[data-clear]', o); if (cl) cl.onclick = () => { x.clearRect(0, 0, c.width, c.height); has = false; };
  return () => has;
}
function receiveModal(sh) {
  const toSite = loc(sh.to).type === 'موقع عمل'; const p = proj(sh.project); const needSign = toSite && p && contract(p.contract).sign;
  modal('استلام ' + esc(sh.number) + ' في ' + esc(locName(sh.to)), `${table(['الصنف', 'الوحدة/التشغيلة', '#المشحون', 'المستلم'], sh.lines.map((l, i) => `<tr><td>${esc(item(l.item).name)}</td><td class="mono">${esc(l.sn || l.batch || '—')}</td><td class="num">${fmtN(l.qty)}</td><td><input class="in" type="number" min="0" max="${l.qty}" value="${l.qty}" data-r="${i}" style="height:36px;width:100px" ${l.sn ? 'readonly' : ''}></td></tr>`))}
  <div class="hint">لا يمكن استلام أكثر من المشحون. الفرق يبقى «في الطريق» حتى يُستلم أو يُسوّى بعجز نقل.</div>
  ${needSign ? `<div class="fg" style="margin-top:12px"><div><label class="f">اسم ممثل العميل <i>*</i></label><input class="in" id="rep" placeholder="مثال: م. عادل الشيباني"></div></div><label class="f" style="margin-top:10px">توقيع الممثل <i>*</i></label><canvas class="sig"></canvas><div class="row" style="margin-top:6px"><button class="btn sm" data-clear>مسح</button><span class="small muted">يشترط عقد المشروع توقيع الممثل قبل الترحيل.</span></div>` : ''}`,
    `<button class="btn p" id="rok">${S.offline ? 'احفظ على الجهاز' : 'ترحيل الاستلام'}</button><button class="btn" data-close>إلغاء</button>`, o => {
      const signed = sigPad(o);
      $('#rok', o).onclick = () => {
        if (needSign && (!$('#rep', o).value.trim() || !signed())) { toast('اسم الممثل وتوقيعه مطلوبان حسب العقد', 'bad'); return; }
        const d = newDoc('TRC', APP.me.id); d.ship = sh.id; d.lines = sh.lines.map((l, i) => ({ ...l, qty: Number($('[data-r="' + i + '"]', o).value) })); d.rep = needSign ? $('#rep', o).value : '';
        closeModal();
        if (S.offline) { S.queue.push({ id: 'op' + Date.now(), doc: d }); S.myOps.unshift({ id: S.queue[S.queue.length - 1].id, t: 'استلام شحنة ' + sh.number, at: nowStamp(), state: 'بانتظار الإرسال' }); save(); toast('محفوظة على هذا الجهاز · بانتظار الإرسال', 'ok'); rerender(); return; }
        const r = post(d, APP.me.id); if (r.ok) S.docs.unshift(d); save(); toast(r.ok ? r.msg : r.err, r.ok ? 'ok' : 'bad'); rerender();
      };
    });
}
function renewCert(c) {
  if (!c) return; const tg = c.target.split(':');
  modal('تجديد ' + CERT_TYPES[c.type].name, `<p class="muted" style="margin-top:0">${esc(tg[1])} · الشهادة الحالية ${esc(c.no)} ${badge(certStatus(c).name, certStatus(c).cls)}</p><div class="fg"><div><label class="f">رقم الشهادة الجديدة <i>*</i></label><input class="in" id="cn" value="${esc(c.no.replace(/\d+$/, m => String(+m + 1)))}"></div><div><label class="f">تاريخ الإصدار</label><input class="in" type="date" id="ci" value="${TODAY()}"></div><div><label class="f">تاريخ الانتهاء <i>*</i></label><input class="in" type="date" id="ce" value="${D(365)}"></div><div><label class="f">الملف (PDF أو صورة)</label><input class="in" type="file" accept="application/pdf,image/*" style="padding-top:8px"></div></div>
  ${CERT_TYPES[c.type].blocking && APP.me.role !== 'qaqc' ? '<div class="al info" style="margin-top:10px">' + ic('alert') + '<div>مستند حاجب مرفق من غير مسؤول الجودة: لا يُعتد به حتى يؤكده مسؤول الجودة.</div></div>' : ''}`,
    `<button class="btn p" id="cok">حفظ الشهادة</button><button class="btn" data-close>إلغاء</button>`, o => $('#cok', o).onclick = () => {
      const e = $('#ce', o).value; if (!e || e <= TODAY()) { toast('تاريخ الانتهاء يجب أن يكون في المستقبل', 'bad'); return; }
      S.certs.push({ id: 'CRT-' + Date.now(), type: c.type, no: $('#cn', o).value, target: c.target, issuer: APP.me.name, issued: $('#ci', o).value, exp: e, confirmed: APP.me.role === 'qaqc' || !CERT_TYPES[c.type].blocking });
      if (tg[0] === 'unit' && ['INSP', 'CAL', 'LIFT'].includes(c.type) && APP.me.role === 'qaqc') { const u = unit(tg[1]); u.nextInsp = e; }
      audit('تجديد شهادة', CERT_TYPES[c.type].name + ' ' + tg[1]); save(); closeModal(); toast(APP.me.role === 'qaqc' || !CERT_TYPES[c.type].blocking ? 'حُفظت الشهادة وأُزيل الحجب' : 'حُفظت: بانتظار تأكيد مسؤول الجودة', 'ok'); rerender();
    });
}

/* ---------- stock ---------- */
VIEWS.stock = () => {
  const f = APP.stF || (APP.stF = { loc: '', q: '' });
  const blind = l => frozen(l) && ['storekeeper', 'supervisor'].includes(APP.me.role);
  const rows = stockRows().filter(r => (!f.loc || r.loc === f.loc) && (!f.q || (r.item + item(r.item).name + (r.batch || '')).toLowerCase().includes(f.q.toLowerCase()))).sort((a, b) => a.item > b.item ? 1 : -1);
  $('#main').innerHTML = ph('أرصدة المخزون', 'المتاح هو ما في منطقة التخزين فقط. الحجر والخردة والطريق تظهر منفصلة.') +
  `<div class="card"><div class="fg"><div><label class="f">بحث</label><input class="in" id="q" value="${esc(f.q)}" placeholder="صنف أو تشغيلة"></div><div><label class="f">الموقع</label><select class="in" id="l"><option value="">الكل</option>${S.locations.map(l => opt(l.id, l.name, f.loc)).join('')}${opt('TRANSIT', 'في الطريق', f.loc)}</select></div></div></div>
  <div class="card"><div class="row"><h2 class="sp">الأرصدة</h2><button class="btn sm" data-copy>${ic('download')}نسخ إلى Excel</button></div>${table(['الصنف', 'الوصف', 'الموقع', 'المنطقة', 'التشغيلة', '#الكمية', 'الوحدة'].concat(canCost() ? ['#متوسط التكلفة', '#القيمة'] : []), rows.map(r => { const it = item(r.item); const b = r.batch && batch(r.batch); const hid = blind(r.loc); return `<tr class="click" data-go="#item-${r.item}"><td class="mono"><b>${r.item}</b></td><td>${esc(it.name)} ${it.hazard ? badge('خطرة', 'bad') : ''}</td><td class="small">${esc(locName(r.loc))}</td><td>${r.zone === 'ST' ? zoneName('ST') : badge(zoneName(r.zone), r.zone === 'QA' ? 'warn' : '')}</td><td class="mono">${r.batch ? esc(r.batch) + (b.exp < TODAY() ? ' ' + badge('منتهية', 'bad') : '') : '—'}</td><td class="num"><b>${hid ? badge('مخفي أثناء الجرد', 'warn') : fmtN(r.qty, r.qty % 1 ? 2 : 0)}</b></td><td>${it.uom}</td>${canCost() ? `<td class="num">${money(avg(r.item))}</td><td class="num">${hid ? '—' : money(avg(r.item) * r.qty)}</td>` : ''}</tr>`; }))}</div>
  <div class="card"><h2>الأصناف دون حدّ إعادة الطلب</h2><p class="small muted">الكمية المقترحة = الحد الأقصى − (المتاح + في الطريق + قيد الطلب)</p>${reorderTable(belowReorder())}</div>`;
  $('#q').onchange = e => { f.q = e.target.value; rerender(); }; $('#l').onchange = e => { f.loc = e.target.value; rerender(); };
  $$('[data-go]').forEach(r => r.onclick = () => location.hash = r.dataset.go); bindCopy();
};

/* ---------- tools board ---------- */
VIEWS.tools = () => {
  const f = APP.tlF || (APP.tlF = { item: '' });
  const us = S.units.filter(u => !f.item || u.item === f.item);
  $('#main').innerHTML = ph('لوحة توفر الأدوات', 'كل أداة في حالة واحدة من سبع، ولا تتغير الحالة إلا عبر مستند. النقطة الملوّنة = جاهزية الشحن الآن.', `<select class="in" id="fi" style="width:auto"><option value="">كل الأصناف</option>${S.items.filter(i => i.track === 'serial').map(i => opt(i.code, i.name, f.item)).join('')}</select>`) +
  `<div class="kb">${Object.entries(TOOL_STATES).map(([k, s]) => { const L = us.filter(u => u.status === k); return `<div class="col"><h3><span>${s.name}</span>${badge(L.length, s.cls)}</h3>${L.map(u => { const r = readiness(u); return `<div class="tc" data-go="#unit-${u.sn}"><b class="mono">${u.sn}</b>${esc(item(u.item).name)}<div class="row small muted" style="margin-top:4px;gap:6px"><span class="tick ${r.k}" style="width:10px;height:10px"></span>${esc(locName(u.loc).split('–')[0])}${u.project ? ' · ' + esc(u.project) : ''}</div></div>`; }).join('') || '<div class="small muted" style="padding:8px">—</div>'}</div>`; }).join('')}</div>
  <div class="card" style="margin-top:14px"><h2>العدد حسب الصنف والموقع</h2>${table(['الصنف'].concat(Object.values(TOOL_STATES).map(s => '#' + s.name)), S.items.filter(i => i.track === 'serial').map(i => `<tr><td>${esc(i.name)}</td>${Object.keys(TOOL_STATES).map(k => `<td class="num">${S.units.filter(u => u.item === i.code && u.status === k).length || ''}</td>`).join('')}</tr>`))}</div>`;
  $('#fi').onchange = e => { f.item = e.target.value; rerender(); };
  $$('[data-go]').forEach(r => r.onclick = () => location.hash = r.dataset.go);
};
VIEWS.unit = sn => {
  const u = unit(sn); if (!u) { $('#main').innerHTML = '<div class="empty">الوحدة غير موجودة</div>'; return; }
  const it = item(u.item); const r = readiness(u); const role = APP.me.role;
  const ev = [];
  S.docs.forEach(d => { if (d.status === 'draft') return; if (d.unit === sn || d.target === sn || (d.lines || []).some(l => l.sn === sn)) ev.push({ at: d.postedAt || d.createdAt || d.date, t: DOC_TYPES[d.type].name + (d.result ? ': ' + ({ pass: 'ناجح', reject: 'مرفوض', repair: 'يحتاج إصلاحًا', damaged: 'تالف' })[d.result] : ''), s: docRef(d) + (d.project ? ' · ' + d.project : '') + (d.to ? ' · إلى ' + locName(d.to) : ''), go: '#doc-' + d.id, k: d.type === 'LOS' ? 'bad' : d.type === 'INS' ? 'ok' : '' }); });
  S.usage.filter(x => x.sn === sn).forEach(x => ev.push({ at: x.end, t: 'استخدام ' + fmtN(x.qty) + ' ' + (it.usage || ''), s: x.project + ' · ' + x.doc }));
  certsOf('unit:' + sn).forEach(c => ev.push({ at: c.issued, t: 'شهادة: ' + CERT_TYPES[c.type].name, s: c.no, k: 'warn' }));
  ev.sort((a, b) => (b.at || '') > (a.at || '') ? 1 : -1);
  const act = [];
  if (u.status === 'available' && canCreate('SHP')) act.push(`<button class="btn p" data-a="ship">${ic('truck')}شحن</button>`);
  if (u.status === 'onsite' && canCreate('USG')) act.push(`<button class="btn" data-a="usage">${ic('gauge')}تسجيل استخدام</button>`);
  if (!['lost', 'scrapped'].includes(u.status) && canCreate('LOS')) act.push(`<button class="btn d" data-a="loss">${ic('alert')}بلاغ فقد أو تلف</button>`);
  if (u.status === 'lost' && canCreate('RCV')) act.push(`<button class="btn" data-a="rcv">${ic('undo')}استرجاع</button>`);
  if (u.status === 'available' && ['storekeeper', 'qaqc'].includes(role)) act.push(`<button class="btn" data-a="req">طلب فحص</button>`);
  if (role === 'qaqc' && !['lost', 'scrapped'].includes(u.status)) act.push(`<button class="btn" data-a="hold">${S.holds.some(h => h.target === 'unit:' + sn && !h.released) ? 'رفع إيقاف الجودة' : 'إيقاف جودة'}</button>`);
  act.push(`<button class="btn" data-a="label">${ic('scan')}ملصق</button>`);
  const facts = [['الصنف', it.name + ' (' + it.code + ')'], ['النوع المحاسبي', it.acct], u.asset && ['رقم الأصل', u.asset], ['الموقع', locName(u.loc) + (u.zone !== 'ST' ? ' · ' + zoneName(u.zone) : '')], ['المشروع', u.project || '—'], ['المالك', u.owner], it.usage && ['العدّاد الكلي', fmtN(u.used) + ' ' + it.usage + ' من ' + fmtN(it.life)], it.usage && ['منذ آخر فحص', fmtN(u.sinceInsp) + ' ' + it.usage], ['آخر فحص', fd(u.lastInsp)], ['الفحص التالي', u.nextInsp ? fd(u.nextInsp) + (u.nextInsp < TODAY() ? ' — مستحق' : '') : '—'], u.expReturn && ['الإرجاع المتوقع', fd(u.expReturn)], canCost() && ['التكلفة', money(u.cost) + ' ' + CUR()], canCost() && it.acct === 'أداة أصل' && ['مجمع الإهلاك', money(u.accDep)], canCost() && it.acct === 'أداة أصل' && ['صافي القيمة', money(nbv(u))]].filter(Boolean);
  const resv = S.reservations.find(x => x.sn === sn);
  const tab = APP.uTab || 'hist'; const cu = custodian(u), lr = lastRepair(sn);
  const util30 = u.status === 'onsite' ? Math.min(100, Math.round(Math.min(30, daysBetween(u.since || D(-30), TODAY())) / 30 * 100)) : u.status === 'transit' ? 50 : 0;
  const reps = (S.repairs || []).filter(x => x.sn === sn);
  const tabs = [['hist', 'السجل الزمني'], ['certs', 'الشهادات (' + certsOf('unit:' + sn).length + ')'], ['maint', 'الصيانة (' + reps.length + ')'], ['card', 'البيانات الكاملة']].concat(canCost() ? [['cost', 'التكلفة والإهلاك']] : []);
  let body = '';
  if (tab === 'hist') body = `<div class="tl">${ev.length ? ev.map(e => `<div class="tli ${e.k || ''}"><b style="font-size:14px">${e.go ? `<a href="${e.go}">${esc(e.t)}</a>` : esc(e.t)}</b><div class="small muted">${fd(e.at)} · ${esc(e.s)}</div></div>`).join('') : '<div class="muted">لا حركات مسجلة بعد في هذه المحاكاة.</div>'}<div class="tli"><b style="font-size:14px">بداية السجل</b><div class="small muted">الاستلام الأصلي من المورّد</div></div></div>`;
  if (tab === 'certs') body = table(['النوع', 'الرقم', 'الانتهاء', 'الحالة', ''], certsOf('unit:' + sn).map(c => { const st = certStatus(c); return `<tr><td>${CERT_TYPES[c.type].name}${CERT_TYPES[c.type].blocking ? ' ' + badge('حاجب') : ''}</td><td class="mono">${esc(c.no)}</td><td>${fd(c.exp)}</td><td>${badge(c.confirmed ? st.name : 'بانتظار التأكيد', c.confirmed ? st.cls : 'warn')}</td><td>${st.k !== 'valid' ? `<button class="btn sm" data-renew="${c.id}">${ic('camera')}جدّد وارفع</button>` : ''}</td></tr>`; }), 'لا شهادات');
  if (tab === 'maint') body = table(['الأمر', 'فُتح', 'العطل', 'الحالة'], reps.map(x => `<tr><td class="mono">${esc(x.id)}</td><td>${fd(x.opened)}</td><td>${esc(x.fault || '')}</td><td>${badge(x.status, x.status === 'مفتوح' ? 'warn' : 'ok')}</td></tr>`), 'لا أوامر إصلاح لهذه الوحدة');
  if (tab === 'card') body = facts.map(f => `<div class="sumrow"><span>${f[0]}</span><span>${esc(f[1])}</span></div>`).join('') + (it.usage && it.life ? `<div style="margin-top:10px" class="small muted">العمر المستهلك ${Math.round(u.used / it.life * 100)}%</div><div class="bar"><i style="width:${Math.min(100, u.used / it.life * 100)}%"></i></div>` : '');
  if (tab === 'cost') body = `<div class="grid g3"><div class="kpi"><span>التكلفة</span><b>${money(u.cost)}</b></div><div class="kpi"><span>مجمع الإهلاك</span><b>${money(u.accDep || 0)}</b></div><div class="kpi ok"><span>صافي القيمة الدفترية</span><b>${it.acct === 'أداة أصل' ? money(nbv(u)) : '—'}</b></div></div><p class="small muted">${it.acct === 'أداة أصل' ? 'إهلاك بوحدات الاستخدام: ' + fmtN(u.used) + ' من ' + fmtN(it.life) + ' ' + (it.usage || '') + '.' : 'أداة مصروفة: تُحمَّل تكلفتها عند الشراء ولا تُهلك.'} المبالغ بـ ${CUR()}.</p>`;
  $('#main').innerHTML = `<div class="crumb"><a href="#tools">الأصول</a> › جواز الأصل</div>` +
  `<div class="card" style="margin-bottom:14px"><div class="pass"><div class="qr">${qrSvg(sn, 118)}</div><div><div class="row"><h1 class="mono" style="margin:0">${esc(sn)}</h1>${stBadge(u.status)}${badge(r.t, r.k)}</div><div style="font-size:16px">${esc(it.name)}</div><div class="small muted">رقم الأصل ${esc(u.asset || '—')} · ${esc(it.acct)}</div><div class="row" style="margin-top:10px">${act.join('')}</div></div></div>
  <div class="facts"><div class="fact"><span>الموقع الآن</span><b>${esc(locName(u.loc))}</b></div><div class="fact"><span>المسؤول</span><b>${esc(cu ? cu.name : '—')}</b></div><div class="fact"><span>المشروع</span><b>${esc(u.project || '—')}</b></div><div class="fact"><span>آخر فحص</span><b>${fd(u.lastInsp)}</b></div><div class="fact ${u.nextInsp && u.nextInsp < TODAY() ? 'bad' : ''}"><span>الفحص التالي</span><b>${u.nextInsp ? fd(u.nextInsp) + (u.nextInsp < TODAY() ? ' · مستحق' : '') : '—'}</b></div><div class="fact"><span>آخر صيانة</span><b>${lr ? fd(lr.opened) : 'لا يوجد'}</b></div><div class="fact"><span>الاستغلال (30 يومًا)</span><b>${util30}%</b></div><div class="fact"><span>${canCost() ? 'صافي القيمة' : 'العدّاد'}</span><b>${canCost() && it.acct === 'أداة أصل' ? money(nbv(u)) + ' ' + CUR() : it.usage ? fmtN(u.used) + ' ' + it.usage : '—'}</b></div></div></div>
  <div class="al ${r.k}" style="margin-bottom:14px">${ic(r.k === 'ok' ? 'check' : 'alert')}<div><b>${r.t}</b>${r.iss.length ? '<br>' + r.iss.map(x => esc(x.msg)).join(' · ') : ''}${resv ? '<br>محجوزة لمشروع ' + esc(resv.project) + ' بتاريخ ' + fd(resv.need) : ''}</div></div>
  <div class="card"><div class="tabs" role="tablist">${tabs.map(t => `<button role="tab" data-ut="${t[0]}" class="${tab === t[0] ? 'on' : ''}" aria-selected="${tab === t[0]}">${t[1]}</button>`).join('')}</div>${body}</div>`;
  $$('[data-ut]').forEach(b => b.onclick = () => { APP.uTab = b.dataset.ut; rerender(); });
  $$('[data-renew]').forEach(b => b.onclick = () => renewCert(S.certs.find(c => c.id === b.dataset.renew)));
  $$('[data-a]').forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'ship') startDoc('SHP', d => { d.from = u.loc; d.lines = [{ item: u.item, sn, qty: 1 }]; });
    if (a === 'usage') startDoc('USG', d => { d.unit = sn; d.project = u.project; d.start = TODAY(); d.end = TODAY(); d.hours = 12; });
    if (a === 'loss') startDoc('LOS', d => { d.unit = sn; d.project = u.project || ''; d.kind = 'مفقود'; });
    if (a === 'rcv') startDoc('RCV', d => { d.unit = sn; d.to = 'MWH'; });
    if (a === 'req') { u.status = 'awaiting'; u.zone = 'QA'; audit('طلب فحص', sn); save(); toast('أُرسلت الأداة للفحص: «بانتظار الفحص»', 'ok'); rerender(); }
    if (a === 'hold') { const h = S.holds.find(x => x.target === 'unit:' + sn && !x.released); if (h) { h.released = true; audit('رفع إيقاف جودة', sn); save(); rerender(); } else askReason('سبب إيقاف الجودة', rs => { S.holds.push({ target: 'unit:' + sn, reason: rs, by: APP.me.id }); audit('إيقاف جودة: ' + rs, sn); save(); rerender(); }); }
    if (a === 'label') labelModal(sn, it.name);
  });
};
function qrCells(code) {
  let h = 0; for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) >>> 0; let cells = '';
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const f = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); const fin = f && !((x % 6 === 0 || y % 6 === 0 || (x > 13 && (x - 14) % 6 === 0) || (y > 13 && (y - 14) % 6 === 0)) ? false : !((x > 1 && x < 5 && y > 1 && y < 5) || (x > 15 && x < 19 && y > 1 && y < 5) || (x > 1 && x < 5 && y > 15 && y < 19))); h = (h * 1103515245 + 12345) >>> 0; if (f ? !fin : (h >> 16) & 1) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
  return cells;
}
const qrSvg = (code, w = 120) => `<svg viewBox="-1 -1 23 23" width="${w}" height="${w}" shape-rendering="crispEdges" style="background:#fff;display:block" fill="#111" role="img" aria-label="رمز QR للوحدة ${esc(code)}">${qrCells(code)}</svg>`;
function labelModal(code, name) {
  const cells = qrCells(code);
  let bars = '', bx = 0; for (const ch of code) { const v = ch.charCodeAt(0); for (let i = 0; i < 6; i++) { const w = ((v >> i) & 1) + 1; if (i % 2 === 0) bars += `<rect x="${bx}" y="0" width="${w}" height="40"/>`; bx += w + 1; } }
  modal('ملصق الوحدة', `<div style="border:1px solid var(--line);border-radius:10px;padding:16px;display:flex;gap:16px;align-items:center;background:#fff;color:#000"><svg viewBox="0 0 21 21" width="120" height="120" shape-rendering="crispEdges">${cells}</svg><div><b style="font-size:20px" class="mono">${esc(code)}</b><div>${esc(name)}</div><svg viewBox="0 0 ${bx} 40" width="200" height="44" style="margin-top:8px" shape-rendering="crispEdges">${bars}</svg></div></div><p class="small muted">رسم توضيحي. في النظام الفعلي يُطبع PDF بمقاس الملصق، ومسحه يفتح مستندات الوحدة السارية.</p>`);
}

/* ---------- items, locations, projects ---------- */
VIEWS.items = () => {
  $('#main').innerHTML = ph('الأصناف', 'لكل صنف بطاقة تقول ما هو وكيف يُتابَع وكيف يُحسب محاسبيًا.') + `<div class="card">${table(['الرمز', 'الاسم', 'الفئة', 'التتبع', 'النوع المحاسبي', 'العلامات', '#الرصيد الكلي'], S.items.map(i => `<tr class="click" data-go="#item-${i.code}"><td class="mono"><b>${i.code}</b></td><td>${esc(i.name)}</td><td>${esc(i.cat)}</td><td>${({ qty: 'بالكمية', batch: 'بالتشغيلة', serial: 'بالرقم التسلسلي' })[i.track]}</td><td>${i.acct}</td><td>${[i.critical && badge('حرج', 'bad'), i.hazard && badge('خطرة', 'bad'), i.shelf && badge('عمر تخزيني', 'warn'), i.rebill && badge('قابل لإعادة الفوترة', 'info'), i.inspect && badge('فحص استلام')].filter(Boolean).join(' ')}</td><td class="num">${i.track === 'serial' ? S.units.filter(u => u.item === i.code && !['lost', 'scrapped'].includes(u.status)).length : fmtN(stockRows({ item: i.code }).reduce((a, r) => a + r.qty, 0))}</td></tr>`))}</div>`;
  $$('[data-go]').forEach(r => r.onclick = () => location.hash = r.dataset.go);
};
VIEWS.item = code => {
  const i = item(code); if (!i) return; const v = S.valuation[code];
  $('#main').innerHTML = `<div class="crumb"><a href="#items">الأصناف</a> ›</div>` + ph(esc(i.name), `<span class="mono">${i.code}</span> · ${esc(i.cat)} · ${i.acct}`) +
  `<div class="grid g2"><div class="card"><h2>الأرصدة</h2>${i.track === 'serial' ? table(['الرقم التسلسلي', 'الحالة', 'الموقع'], S.units.filter(u => u.item === code).map(u => `<tr class="click" data-go="#unit-${u.sn}"><td class="mono">${u.sn}</td><td>${stBadge(u.status)}</td><td>${esc(locName(u.loc))}</td></tr>`)) : table(['الموقع', 'المنطقة', 'التشغيلة', '#الكمية'], stockRows({ item: code }).map(r => `<tr><td>${esc(locName(r.loc))}</td><td>${zoneName(r.zone)}</td><td class="mono">${esc(r.batch || '—')}</td><td class="num">${fmtN(r.qty)}</td></tr>`))}</div>
  <div class="card"><h2>الإعدادات</h2>${[['وحدة الأساس', i.uom], ['الحد الأدنى / نقطة الطلب / الأقصى', i.min ? fmtN(i.min) + ' / ' + fmtN(i.reorder) + ' / ' + fmtN(i.max) : '—'], ['مدة التوريد', i.lead ? i.lead + ' يومًا' : '—'], ['المستندات الإلزامية', (i.reqDocs || []).map(t => CERT_TYPES[t].name).join('، ') || '—'], ['بيانات البضائع الخطرة', i.un || '—'], ['وحدة الاستخدام والعمر', i.usage ? i.usage + ' · ' + fmtN(i.life) : '—'], ['فترة الفحص الدوري', i.inspEvery ? i.inspEvery + ' يومًا' : '—'], ['قيد الطلب', fmtN(onOrder(code))]].map(f => `<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)"><span class="muted small" style="width:200px">${f[0]}</span><span class="sp">${esc(f[1])}</span></div>`).join('')}
  ${canCost() && v && i.track !== 'serial' ? `<div class="al info" style="margin-top:12px">${ic('bulb')}<div><b>كيف حُسب متوسط التكلفة؟</b><br>القيمة الإجمالية ${money(v.value)} ÷ الكمية ${fmtN(v.qty)} = <b>${fmtN(avg(code), 4)} ${CUR()}</b> للوحدة. يُعاد حسابه عند كل قبول وارد: (ك قديمة × ت قديمة + ك واردة × ت واردة) ÷ مجموع الكميات.</div></div>` : ''}</div>
  ${i.track === 'batch' ? `<div class="card"><h2>التشغيلات</h2>${table(['التشغيلة', 'الإنتاج', 'الانتهاء', 'الحالة', 'المورّد'], S.batches.filter(b => b.item === code).sort((a, b) => a.exp > b.exp ? 1 : -1).map(b => `<tr><td class="mono">${b.id}</td><td>${fd(b.mfg)}</td><td>${fd(b.exp)}</td><td>${b.exp < TODAY() ? badge('منتهية: محجوبة', 'bad') : badge('سارية', 'ok')}</td><td>${esc(supp(b.supplier).name)}</td></tr>`))}</div>` : ''}
  <div class="card"><h2>مستندات الصنف</h2>${certTable(S.certs.filter(c => c.target === 'item:' + code))}</div></div>`;
  $$('[data-go]').forEach(r => r.onclick = () => location.hash = r.dataset.go);
};
VIEWS.locations = () => { $('#main').innerHTML = ph('المواقع', 'موقع رئيسي، مناطق داخله (تخزين، حجر جودة، خردة)، وموقع «في الطريق» نظامي لكل تحويل.') + `<div class="card">${table(['الرمز', 'الاسم', 'النوع', 'المناطق', 'تاريخ التشغيل', 'الحالة'], S.locations.map(l => `<tr><td class="mono"><b>${l.id}</b></td><td>${esc(l.name)}</td><td>${l.type}</td><td>${l.zones.map(zoneName).join('، ')}</td><td>${fd(l.golive)}</td><td>${frozen(l.id) ? badge('جرد مفتوح: الحركات مجمدة', 'warn') : badge('نشط', 'ok')}</td></tr>`))}</div>`; };
VIEWS.projects = () => {
  $('#main').innerHTML = ph('المشاريع والعقود', 'كل ما يُصرف أو يُستهلك أو يُفقد يُحمَّل على مشروع وعقد وعميل.') +
  `<div class="card"><h2>المشاريع</h2>${table(['المشروع', 'الاسم', 'العميل', 'العقد', 'الموقع', 'البئر', 'AFE', 'الحالة'], S.projects.map(p => `<tr><td class="mono"><b>${p.id}</b></td><td>${esc(p.name)}</td><td>${esc(cust(p.customer).name)}</td><td class="mono">${p.contract}</td><td class="small">${esc(locName(p.site))}</td><td>${p.well}</td><td class="mono">${p.afe || '—'}</td><td>${badge(p.status, p.status === 'نشط' ? 'ok' : '')}</td></tr>`))}</div>
  <div class="card"><h2>العقود</h2>${table(['العقد', 'العميل', '#الهامش', 'أساس فترة الإيجار', 'التوقيع', 'قاعدة الاسترداد'], S.contracts.map(c => `<tr><td class="mono"><b>${c.id}</b></td><td>${esc(cust(c.customer).name)}</td><td class="num">${c.markup}%</td><td>${c.basis}</td><td>${c.sign ? 'مطلوب' : '—'}</td><td class="small">${esc(c.recovery)}</td></tr>`))}</div>
  <div class="grid g2"><div class="card"><h2>العملاء</h2>${table(['الرمز', 'الاسم'], S.customers.map(c => `<tr><td>${c.id}</td><td>${esc(c.name)}</td></tr>`))}</div><div class="card"><h2>الموردون</h2>${table(['الرمز', 'الاسم'], S.suppliers.map(c => `<tr><td>${c.id}</td><td>${esc(c.name)}</td></tr>`))}</div></div>`;
};

/* ---------- certificates ---------- */
VIEWS.certificates = () => {
  const tab = APP.certTab || 'due';
  const list = (tab === 'due' ? S.certs.filter(c => certStatus(c).k !== 'valid' || !c.confirmed) : S.certs).slice().sort((a, b) => (a.exp || '9') > (b.exp || '9') ? 1 : -1);
  $('#main').innerHTML = ph('الشهادات', 'حالة كل مستند تُحسب آليًا. المستند الحاجب المنتهي يحجب الأداة عن الشحن والصرف فورًا.') +
  `<div class="tabs"><button data-t="due" class="${tab === 'due' ? 'on' : ''}">تحتاج إجراء (${S.certs.filter(c => certStatus(c).k !== 'valid' || !c.confirmed).length})</button><button data-t="all" class="${tab === 'all' ? 'on' : ''}">كل الشهادات (${S.certs.length})</button></div>
  <div class="card">${table(['الوحدة/الصنف', 'النوع', 'الرقم', 'الجهة', 'الانتهاء', 'الحالة', ''], list.map(c => { const st = certStatus(c); const tg = c.target.split(':'); return `<tr><td class="mono"><a href="${tg[0] === 'unit' ? '#unit-' + tg[1] : tg[0] === 'item' ? '#item-' + tg[1] : '#item-' + (batch(tg[1]) || {}).item}">${esc(tg[1])}</a></td><td>${CERT_TYPES[c.type].name}${CERT_TYPES[c.type].blocking ? ' ' + badge(CERT_TYPES[c.type].exc ? 'حاجب' : 'حاجب · لا استثناء') : ''}</td><td class="mono">${esc(c.no)}</td><td class="small">${esc(c.issuer)}</td><td>${fd(c.exp)}</td><td>${c.confirmed ? badge(st.name + (st.days != null && st.k !== 'valid' ? ' (' + (st.days < 0 ? 'منذ ' + -st.days : 'بعد ' + st.days) + ' يومًا)' : ''), st.cls) : badge('بانتظار تأكيد الجودة', 'warn')}</td><td class="row">${!c.confirmed && APP.me.role === 'qaqc' ? `<button class="btn sm p" data-conf="${c.id}">تأكيد</button>` : ''}${st.k !== 'valid' && ['storekeeper', 'qaqc', 'supervisor'].includes(APP.me.role) ? `<button class="btn sm" data-renew="${c.id}">جدّد</button>` : ''}</td></tr>`; }))}</div>`;
  $$('[data-t]').forEach(b => b.onclick = () => { APP.certTab = b.dataset.t; rerender(); });
  $$('[data-renew]').forEach(b => b.onclick = () => renewCert(S.certs.find(c => c.id === b.dataset.renew)));
  $$('[data-conf]').forEach(b => b.onclick = () => { const c = S.certs.find(x => x.id === b.dataset.conf); c.confirmed = true; const tg = c.target.split(':'); if (tg[0] === 'unit' && c.exp) unit(tg[1]).nextInsp = ['INSP', 'CAL', 'LIFT'].includes(c.type) ? c.exp : unit(tg[1]).nextInsp; audit('تأكيد مستند حاجب', c.no); save(); toast('أُكِّد المستند', 'ok'); rerender(); });
};

/* ---------- site app (mobile, offline) ---------- */
VIEWS.site = () => {
  const site = APP.site || (APP.site = 'QD7'); const sent = S.myOps.filter(o => o.state === 'مرحَّلة').length, rej = S.myOps.filter(o => o.state === 'مرفوضة').length;
  const incoming = S.docs.filter(d => d.type === 'SHP' && d.status === 'posted' && !d.received && d.to === site);
  const siteStock = stockRows({ loc: site, zone: 'ST' }).filter(r => item(r.item).track !== 'serial');
  const tools = S.units.filter(u => u.loc === site && u.status === 'onsite');
  const mode = APP.siteMode || 'home';
  let body = '';
  if (mode === 'home') body = `<div class="cnts"><div><b>${S.queue.length}</b><span class="small">بانتظار الإرسال</span></div><div><b>${sent}</b><span class="small">مرحَّلة</span></div><div><b style="color:var(--bad)">${rej}</b><span class="small">مرفوضة</span></div></div>
    ${incoming.map(d => `<div class="al info" style="margin-bottom:8px">${ic('truck')}<div class="sp">شحنة واردة ${esc(d.number)} · ${d.lines.length} بنود</div><button class="btn sm p" data-rcv="${d.id}">استلم</button></div>`).join('')}
    <div class="big"><button data-m="con">${ic('drop')}استهلاك</button><button data-m="usg">${ic('gauge')}استخدام</button><button data-m="mrq">${ic('list')}طلب مواد</button><button data-m="los">${ic('alert')}بلاغ فقد</button><button data-m="tools">${ic('tool')}أدوات الموقع</button><button data-m="ops">${ic('log')}عملياتي</button></div>
    <p class="small muted" style="margin-bottom:0">${S.lastSync ? 'آخر ترحيل: ' + fd(S.lastSync) + ' ' + S.lastSync.slice(11) : 'لم يُرسل شيء بعد'}</p>`;
  if (mode === 'con') body = `<h3>استهلاك يومي</h3><label class="f">المشروع</label><select class="in" id="sp">${S.projects.filter(p => p.site === site && p.status === 'نشط').map(p => opt(p.id, p.id + ' ' + p.name)).join('')}</select><label class="f" style="margin-top:10px">الصنف</label><select class="in" id="si">${siteStock.map(r => opt(r.item + '|' + (r.batch || ''), item(r.item).name + ' · المتاح ' + fmtN(r.qty))).join('')}</select><label class="f" style="margin-top:10px">الكمية</label><input class="in" id="sq" type="number" inputmode="decimal" value="1"><button class="btn p" id="sgo" style="width:100%;justify-content:center;margin-top:14px;height:50px">${S.offline ? 'احفظ على الجهاز' : 'سجّل وارحّل'}</button>`;
  if (mode === 'usg') body = `<h3>استخدام الأدوات</h3><label class="f">الأداة</label><select class="in" id="su">${tools.map(u => opt(u.sn, u.sn + ' — ' + item(u.item).name)).join('')}</select><label class="f" style="margin-top:10px">الساعات اليوم</label><input class="in" id="sh" type="number" inputmode="decimal" value="12"><button class="btn p" id="sgo" style="width:100%;justify-content:center;margin-top:14px;height:50px">${S.offline ? 'احفظ على الجهاز' : 'سجّل وارحّل'}</button>`;
  if (mode === 'tools') body = `<h3>أدوات ${esc(locName(site).split('–')[0])}</h3>${S.units.filter(u => u.loc === site).map(u => { const r = readiness(u); return `<a class="task" href="#unit-${u.sn}"><span class="pr ${r.k === 'ok' ? '' : r.k}"></span><div class="sp"><b class="mono">${u.sn}</b><span class="meta">${esc(item(u.item).name)} · ${TOOL_STATES[u.status].name}</span></div></a>`; }).join('') || '<div class="empty">لا أدوات</div>'}`;
  if (mode === 'ops') body = `<h3>عملياتي</h3>${S.myOps.map(o => `<div class="task"><span class="pr ${o.state === 'مرفوضة' ? 'bad' : o.state === 'مرحَّلة' ? '' : 'warn'}"></span><div class="sp"><b>${esc(o.t)}</b><span class="meta">${fd(o.at)} ${esc(o.at.slice(11))} · ${esc(o.state)} ${o.number ? '· <span class="mono">' + esc(o.number) + '</span>' : ''}</span>${o.err ? `<div class="small" style="color:var(--bad)">${esc(o.err)}</div>` : ''}</div>${o.state === 'مرفوضة' ? `<button class="btn sm" data-dis="${o.id}">إهمال</button>` : ''}</div>`).join('') || '<div class="empty">لا عمليات بعد</div>'}`;
  $('#main').innerHTML = ph('تطبيق الموقع', 'محاكاة تطبيق الهاتف (PWA) لمشرف الموقع. جرّب زر «متصل» في الأعلى لقطع الاتصال، سجّل عمليات، ثم أعد الاتصال وشاهدها تُرحَّل بالترتيب.') +
  `<div class="phone"><div class="pt"><div><b>${esc(locName(site).split('–')[0])}</b><div class="small" style="color:#a9c8ca">${esc(APP.me.name)}</div></div><div class="row" style="gap:6px"><select id="ss" style="background:transparent;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:8px;padding:4px">${siteLocs().map(l => opt(l.id, l.id, site)).join('')}</select><span class="b ${S.offline ? 'warn' : 'ok'}">${S.offline ? 'غير متصل' : 'متصل'}</span></div></div>
  <div class="pb">${mode !== 'home' ? `<button class="btn sm" id="back" style="margin-bottom:10px">→ رجوع</button>` : ''}${body}</div></div>`;
  $('#ss').onchange = e => { APP.site = e.target.value; rerender(); };
  const bk = $('#back'); if (bk) bk.onclick = () => { APP.siteMode = 'home'; rerender(); };
  $$('[data-m]').forEach(b => b.onclick = () => { const m = b.dataset.m; if (m === 'mrq') return startDoc('MRQ', d => { d.to = site; d.project = activeProject(site); d.need = D(3); }); if (m === 'los') return startDoc('LOS', d => { d.kind = 'مفقود'; }); APP.siteMode = m; rerender(); });
  $$('[data-rcv]').forEach(b => b.onclick = () => receiveModal(S.docs.find(d => d.id === b.dataset.rcv)));
  $$('[data-dis]').forEach(b => b.onclick = () => { S.myOps = S.myOps.filter(o => o.id !== b.dataset.dis); save(); rerender(); });
  const go = $('#sgo'); if (go) go.onclick = () => {
    if (!canCreate(mode === 'con' ? 'CON' : 'USG')) { toast('دورك لا يسجّل هذه العملية', 'bad'); return; }
    const d = newDoc(mode === 'con' ? 'CON' : 'USG', APP.me.id);
    if (mode === 'con') { const [it, b] = $('#si').value.split('|'); d.site = site; d.project = $('#sp').value; d.lines = [{ item: it, batch: b || null, qty: Number($('#sq').value) }]; }
    else { const u = unit($('#su').value); d.unit = u.sn; d.project = u.project; d.start = TODAY(); d.end = TODAY(); d.hours = Number($('#sh').value); }
    const label = DOC_TYPES[d.type].name + (d.unit ? ' ' + d.unit : ' ' + item(d.lines[0].item).name);
    const op = { id: 'op' + Date.now(), doc: d };
    if (S.offline) { S.queue.push(op); S.myOps.unshift({ id: op.id, t: label, at: nowStamp(), state: 'بانتظار الإرسال' }); toast('محفوظة على هذا الجهاز · بانتظار الإرسال', 'ok'); }
    else { const r = submit(d, APP.me.id); if (r.ok) S.docs.unshift(d); S.myOps.unshift({ id: op.id, t: label, at: nowStamp(), state: r.ok ? 'مرحَّلة' : 'مرفوضة', number: d.number || '', err: r.ok ? '' : (r.pf ? firstBlock(r.pf) : r.err) }); toast(r.ok ? r.msg : (r.pf ? firstBlock(r.pf) : r.err), r.ok ? 'ok' : 'bad'); }
    APP.siteMode = 'home'; save(); rerender();
  };
};

/* ---------- approvals ---------- */
VIEWS.approvals = () => {
  const F = APP.apf = APP.apf || { type: '', project: '', mine: true, pri: '' };
  const all = slaList(); const mineOk = x => canApprove(x.d, APP.me).ok;
  const L = all.filter(x => (!F.mine || mineOk(x)) && (!F.type || x.d.type === F.type) && (!F.project || x.d.project === F.project) && (!F.pri || x.k !== 'ok' || docValue(x.d) >= S.company.approvalLimit));
  L.sort((a, b) => a.left - b.left);
  const done = S.docs.filter(d => (d.approvals || []).length && d.status === 'posted');
  const hrs = done.map(d => d.submittedAt && d.approvals.length ? (new Date(d.approvals[d.approvals.length - 1].at) - new Date(d.submittedAt)) / 36e5 : null).filter(x => x != null && x >= 0);
  const avgH = hrs.length ? Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length) : null;
  const types = [...new Set(all.map(x => x.d.type))], projs = [...new Set(all.map(x => x.d.project).filter(Boolean))];
  $('#main').innerHTML = ph('صندوق الاعتمادات', 'كل ما ينتظر قرارًا في مكان واحد، مرتبًا حسب مهلة الاعتماد (' + (S.company.approvalSlaHours || 48) + ' ساعة). لا يعتمد المستخدم مستندًا أنشأه، والمدير المالي معتمِد ثانٍ عند بلوغ ' + fmtN(S.company.approvalLimit) + ' ' + CUR() + '.') +
  `<div class="grid g4" style="margin-bottom:14px"><div class="kpi"><span>بانتظار قراري</span><b>${all.filter(mineOk).length}</b></div><div class="kpi bad"><span>تجاوزت المهلة</span><b>${all.filter(x => x.k === 'bad').length}</b></div><div class="kpi warn"><span>تقترب من المهلة</span><b>${all.filter(x => x.k === 'warn').length}</b></div><div class="kpi"><span>متوسط زمن الاعتماد</span><b>${avgH == null ? '—' : avgH + ' س'}</b></div></div>
  <div class="card"><div class="row" style="margin-bottom:12px"><div class="chips"><button class="chip ${F.mine ? 'on' : ''}" data-fm="1">بانتظار قراري</button><button class="chip ${!F.mine ? 'on' : ''}" data-fm="0">الكل</button><button class="chip ${F.pri ? 'on' : ''}" id="fpri">العاجل فقط</button></div><span class="sp"></span>
  <select class="in" id="ft" style="width:auto;height:36px" aria-label="النوع"><option value="">كل الأنواع</option>${types.map(t => opt(t, DOC_TYPES[t].name, F.type)).join('')}</select><select class="in" id="fpj" style="width:auto;height:36px" aria-label="المشروع"><option value="">كل المشاريع</option>${projs.map(p => opt(p, p, F.project)).join('')}</select></div>
  ${L.length ? table(['الأولوية', 'الطلب', 'المشروع', '#القيمة', 'مقدّم الطلب', 'العمر والمهلة', 'المرحلة', ''], L.map(x => { const d = x.d, c = canApprove(d, APP.me), st = approvalStage(d), big = docValue(d) >= S.company.approvalLimit; return `<tr><td>${badge(x.k === 'bad' ? 'متأخر' : big || x.k === 'warn' ? 'عاجل' : 'عادي', x.k === 'bad' ? 'bad' : big || x.k === 'warn' ? 'warn' : '')}</td><td><b>${DOC_TYPES[d.type].name}</b><div class="small muted">${esc(d.unit || docRef(d))}${d.kind ? ' · ' + esc(d.kind) : ''}${d.reason ? ' · ' + esc(d.reason) : ''}</div></td><td>${esc(d.project || '—')}</td><td class="num">${canCost() ? money(docValue(d)) : '—'}</td><td>${esc(user(d.createdBy).name)}</td><td><div class="small">منذ ${Math.round(x.age)} ساعة</div><span class="sla ${x.k}">${x.left < 0 ? 'متأخر ' + Math.round(-x.left) + ' س' : 'متبقٍ ' + Math.round(x.left) + ' س'}</span></td><td class="small">${d.status === 'pending_exc' ? 'استثناء: مسؤول الجودة' : st ? esc(st.label) : ''}${!c.ok ? `<div class="muted">${esc(c.why)}</div>` : ''}</td><td><button class="btn sm ${c.ok ? 'p' : ''}" data-ap="${d.id}">${c.ok ? 'راجع وقرّر' : 'عرض'}</button></td></tr>`; })) : `<div class="illus">${ILL_DONE}<b>${F.mine ? 'لا شيء ينتظر قرارك' : 'لا طلبات بهذه المرشحات'}</b>${F.mine && all.length ? `<span class="small">${all.length} طلبات بانتظار أدوار أخرى. اضغط «الكل» لرؤيتها.</span>` : ''}</div>`}</div>
  <div class="card"><h2>معتمدة مؤخرًا</h2>${table(['المستند', 'النوع', '#القيمة', 'الاعتمادات'], done.map(d => `<tr class="click" data-go="#doc-${d.id}"><td class="mono">${esc(d.number)}</td><td>${DOC_TYPES[d.type].name}</td><td class="num">${money(d.value || docValue(d))}</td><td class="small">${d.approvals.map(a => esc(user(a.by).name)).join(' ← ')}</td></tr>`))}</div>`;
  $$('[data-ap]').forEach(b => b.onclick = () => approvalModal(S.docs.find(d => d.id === b.dataset.ap)));
  $$('[data-go]').forEach(r => r.onclick = () => location.hash = r.dataset.go);
  $$('[data-fm]').forEach(b => b.onclick = () => { F.mine = b.dataset.fm === '1'; rerender(); });
  $('#fpri').onclick = () => { F.pri = F.pri ? '' : 'urgent'; rerender(); };
  $('#ft').onchange = e => { F.type = e.target.value; rerender(); }; $('#fpj').onchange = e => { F.project = e.target.value; rerender(); };
};

/* ---------- inspections ---------- */
VIEWS.inspections = () => {
  const Q = inspectionQueue(); const qa = APP.me.role === 'qaqc';
  const hist = S.docs.filter(d => d.type === 'INS').slice(0, 12);
  $('#main').innerHTML = ph('الفحص', 'فحوص الاستلام والمرتجع وبعد الإصلاح. ناجح ← متاح؛ يحتاج إصلاحًا ← أمر إصلاح؛ تالف ← مسودة شطب بتوصية الجودة.') +
  (qa ? '' : `<div class="al info" style="margin-bottom:12px">${ic('alert')}<div>الفحص من صلاحية مسؤول الجودة. <button class="btn sm" id="asqa">ادخل كمسؤول الجودة</button></div></div>`) +
  `<div class="card"><h2>بانتظار الفحص (${Q.length})</h2>${Q.length ? Q.map((q, i) => { const nm = q.unit ? q.unit.sn + ' — ' + item(q.unit.item).name : (q.line.sn || q.line.batch || '') + ' — ' + item(q.line.item).name; return `<div class="task"><span class="pr warn"></span><div class="sp"><b>${esc(nm)}</b><span class="meta">فحص ${q.kind}${q.doc ? ' · ' + esc(q.doc.number) + ' · ' + fmtN(q.line.qty) + ' ' + item(q.line.item).uom : ' · ' + esc(locName(q.unit.loc))}</span></div>${qa ? `<div class="row" style="gap:6px"><button class="btn sm p" data-r="${i}|pass">ناجح</button>${q.unit ? `<button class="btn sm" data-r="${i}|repair">يحتاج إصلاحًا</button><button class="btn sm d" data-r="${i}|damaged">تالف</button>` : `<button class="btn sm d" data-r="${i}|reject">رفض</button>`}</div>` : ''}</div>`; }).join('') : '<div class="empty">لا شيء بانتظار الفحص.</div>'}</div>
  <div class="card"><h2>تقارير الفحص الأخيرة</h2>${table(['الرقم', 'الهدف', 'النتيجة', 'الفاحص', 'التاريخ'], hist.map(d => `<tr><td class="mono">${esc(d.number)}</td><td class="mono">${esc(d.target)}</td><td>${badge(({ pass: 'ناجح', reject: 'مرفوض', repair: 'يحتاج إصلاحًا', damaged: 'تالف' })[d.result], d.result === 'pass' ? 'ok' : 'bad')}</td><td>${esc(user(d.createdBy).name)}</td><td>${fd(d.date)}</td></tr>`))}</div>`;
  const a = $('#asqa'); if (a) a.onclick = () => switchRole('u3');
  $$('[data-r]').forEach(b => b.onclick = () => { const [i, res] = b.dataset.r.split('|'); const go = note => { const no = inspect(Q[+i], res, note, APP.me); save(); toast('تقرير الفحص ' + no + ' مرحَّل', 'ok'); rerender(); }; if (res === 'pass') go(''); else askReason(res === 'reject' ? 'سبب الرفض' : 'الملاحظات', go); });
};

/* ---------- repairs ---------- */
VIEWS.repairs = () => {
  const tech = APP.me.role === 'technician';
  const spares = stockRows({ loc: 'MWH', zone: 'ST' }).filter(r => item(r.item).acct === 'قطعة غيار');
  $('#main').innerHTML = ph('أوامر الإصلاح', 'فني الورشة يسجل العمل والقطع من المخزون ويغلق الأمر؛ تعود الأداة «بانتظار الفحص» ولا يفحصها من أغلق الأمر.') +
  (tech ? '' : `<div class="al info" style="margin-bottom:12px">${ic('alert')}<div>إغلاق الأوامر من صلاحية فني الورشة. <button class="btn sm" id="ast">ادخل كفني الورشة</button></div></div>`) +
  S.repairs.map(r => `<div class="card"><div class="row"><h2 class="sp" style="margin:0"><span class="mono">${esc(r.id)}</span> · <a href="#unit-${esc(r.sn)}" class="mono">${esc(r.sn)}</a></h2>${badge(r.status, r.status === 'مفتوح' ? 'warn' : r.status === 'مغلق' ? 'ok' : '')}</div><p class="muted" style="margin:6px 0">${esc(r.kind)} · فُتح ${fd(r.opened)} · ${esc(r.fault)}</p>
  ${r.parts.length ? table(['القطعة', '#الكمية', '#التكلفة'], r.parts.map(p => `<tr><td>${esc(item(p.item).name)}</td><td class="num">${p.qty}</td><td class="num">${money(p.cost)}</td></tr>`)) : ''}
  ${r.status === 'مفتوح' && tech ? `<div class="fg" style="margin-top:10px"><div><label class="f">قطعة من المخزون</label><select class="in" id="pi-${r.id}"><option value="">—</option>${spares.map(s => opt(s.item, item(s.item).name + ' · متاح ' + s.qty)).join('')}</select></div><div><label class="f">الكمية</label><input class="in" type="number" id="pq-${r.id}" value="1"></div><div><label class="f">ساعات العمل</label><input class="in" type="number" id="pl-${r.id}" value="${r.labor || 3}"></div><div><label class="f">تكلفة خارجية (${CUR()})</label><input class="in" type="number" id="pe-${r.id}" value="${r.ext || 0}"></div></div>
  <div class="row" style="margin-top:12px"><button class="btn" data-part="${r.id}">${ic('plus')}أضف القطعة</button><button class="btn p" data-close-r="${r.id}">${ic('check')}إغلاق الأمر: تم الإصلاح</button><button class="btn d" data-bad="${r.id}">غير مجدٍ</button></div>` : ''}</div>`).join('');
  const s = $('#ast'); if (s) s.onclick = () => switchRole('u7');
  $$('[data-part]').forEach(b => b.onclick = () => { const r = S.repairs.find(x => x.id === b.dataset.part); const it = $('#pi-' + r.id).value; const q = Number($('#pq-' + r.id).value); if (!it) return; if (q > qtyAt(it, 'MWH', 'ST')) { toast('رصيد غير كافٍ', 'bad'); return; } const c = avg(it); move(it, 'MWH', 'ST', null, null, null, q); const v = S.valuation[it]; v.qty -= q; v.value -= q * c; r.parts.push({ item: it, qty: q, cost: q * c }); journal(r.id, TODAY(), [{ acct: '5310 مصروف الصيانة', dr: q * c, cr: 0 }, { acct: '1310 المخزون', dr: 0, cr: q * c }]); save(); rerender(); });
  $$('[data-close-r]').forEach(b => b.onclick = () => { const r = S.repairs.find(x => x.id === b.dataset.closeR); r.labor = Number($('#pl-' + r.id).value); r.ext = Number($('#pe-' + r.id).value); if (r.ext) journal(r.id, TODAY(), [{ acct: '5310 مصروف الصيانة', dr: r.ext, cr: 0 }, { acct: '2160 مستحقات الصيانة', dr: 0, cr: r.ext }]); r.status = 'مغلق'; r.closedBy = APP.me.id; const u = unit(r.sn); u.status = 'awaiting'; u.repaired = true; u.loc = 'MWH'; u.zone = 'QA'; audit('إغلاق أمر إصلاح', r.id); save(); toast('أُغلق الأمر. الأداة «بانتظار الفحص» بعد الإصلاح', 'ok'); rerender(); });
  $$('[data-bad]').forEach(b => b.onclick = () => { const r = S.repairs.find(x => x.id === b.dataset.bad); r.status = 'مغلق: غير مجدٍ'; const d = newDoc('WOF', 'u1'); d.from = 'WSH'; d.lines = [{ item: unit(r.sn).item, sn: r.sn, qty: 1 }]; d.reason = 'إصلاح غير مجدٍ ' + r.id; S.docs.unshift(d); save(); toast('أُنشئت مسودة شطب لأمين المخزن', 'ok'); rerender(); });
};

/* ---------- counts ---------- */
VIEWS.counts = () => {
  const mgr = APP.me.role === 'manager';
  $('#main').innerHTML = ph('الجرد', 'جرد أعمى: لا يرى العادّ أي رصيد، وتتجمد الحركات في الموقع حتى الإغلاق أو الإلغاء.', mgr ? `<select class="in" id="cl" style="width:auto">${S.locations.map(l => opt(l.id, l.name)).join('')}</select><button class="btn p" id="oc">${ic('plus')}فتح جرد</button>` : '') +
  `<div class="card">${table(['الجلسة', 'الموقع', 'الحالة', 'التقدم', '#الدقة'], S.counts.map(c => `<tr class="click" data-go="#count-${c.id}"><td class="mono">${c.id}</td><td>${esc(locName(c.loc))}</td><td>${badge(c.status, c.status === 'مفتوح' ? 'warn' : 'ok')}</td><td>${c.lines.filter(x => x.counted != null).length} / ${c.lines.length}</td><td class="num">${c.accuracy != null ? fmtN(c.accuracy, 1) + '%' : '—'}</td></tr>`), mgr ? 'لا جلسات بعد. افتح جردًا للبدء.' : 'لا جلسات. يفتح مدير المخازن الجرد.')}</div>`;
  const o = $('#oc'); if (o) o.onclick = () => { const l = $('#cl').value; if (frozen(l)) { toast('يوجد جرد مفتوح لهذا الموقع', 'bad'); return; } const id = openCount(l, APP.me); save(); location.hash = '#count-' + id; };
  $$('[data-go]').forEach(r => r.onclick = () => location.hash = r.dataset.go);
};
VIEWS.count = id => {
  const c = S.counts.find(x => x.id === id); if (!c) return; const role = APP.me.role;
  const seesDiff = ['manager', 'accountant', 'finance'].includes(role) || (role === 'viewer' && c.status === 'مغلق');
  const counter = ['storekeeper', 'supervisor'].includes(role) && c.status === 'مفتوح';
  const flag = x => x.counted != null && x.recount == null && (x.snap === 0 || x.counted === 0 || Math.abs(x.counted - x.snap) / Math.max(1, x.snap) * 100 > S.company.recountPct);
  const done = c.lines.filter(x => x.counted != null).length;
  $('#main').innerHTML = `<div class="crumb"><a href="#counts">الجرد</a> ›</div>` + ph('جرد ' + esc(locName(c.loc)), `<span class="mono">${c.id}</span> ${badge(c.status, c.status === 'مفتوح' ? 'warn' : 'ok')}`, [counter ? `<button class="btn p" id="cc">${ic('check')}إغلاق الجرد</button>` : '', role === 'manager' && c.status === 'مفتوح' ? `<button class="btn d" id="cx">إلغاء الجرد</button>` : '', role === 'manager' && c.status === 'مفتوح' ? `<button class="btn" id="asc">ادخل كأمين المخزن للعدّ</button>` : ''].join('')) +
  `<div class="card"><div class="row"><b>التقدم ${done} / ${c.lines.length}</b><span class="sp"></span>${c.accuracy != null ? '<b>دقة الجرد ' + fmtN(c.accuracy, 1) + '%</b>' : ''}</div><div class="bar" style="margin-top:8px"><i style="width:${done / Math.max(1, c.lines.length) * 100}%"></i></div></div>
  <div class="card">${table(['الصنف', 'الوحدة'].concat(seesDiff ? ['#الكمية الملتقطة'] : []).concat(['العدد الأول', 'إعادة العد']).concat(seesDiff ? ['#الفرق'] : []), c.lines.map((x, i) => `<tr><td>${esc(item(x.item).name)}<div class="mono muted">${x.item}</div></td><td>${item(x.item).uom}</td>${seesDiff ? `<td class="num">${fmtN(x.snap)}</td>` : ''}<td>${counter && x.recount == null ? `<input class="in" type="number" min="0" data-c="${i}" value="${x.counted == null ? '' : x.counted}" style="width:120px;height:36px">` : fmtN(x.counted)}</td><td>${flag(x) ? (counter ? `<input class="in" type="number" min="0" data-rc="${i}" placeholder="أعد العد" style="width:120px;height:36px;border-color:var(--acc)">` : badge('معلَّم لإعادة العد', 'warn')) : fmtN(x.recount)}</td>${seesDiff ? `<td class="num">${x.counted == null ? '—' : `<b style="color:${((x.recount ?? x.counted) - x.snap) ? 'var(--bad)' : 'var(--ok)'}">${fmtN((x.recount ?? x.counted) - x.snap)}</b>`}</td>` : ''}</tr>`))}
  ${counter ? '<p class="small muted">الأرصدة مخفية عنك أثناء الجرد. السطر الذي يتجاوز فرقه ' + S.company.recountPct + '% أو كميته صفر يُعلَّم لإعادة عدّ واحدة.</p>' : ''}</div>`;
  $$('[data-c]').forEach(el => el.onchange = () => { c.lines[+el.dataset.c].counted = el.value === '' ? null : Number(el.value); save(); rerender(); });
  $$('[data-rc]').forEach(el => el.onchange = () => { c.lines[+el.dataset.rc].recount = Number(el.value); save(); rerender(); });
  const b = (i, f) => { const e = $('#' + i); if (e) e.onclick = f; };
  b('asc', () => switchRole('u1'));
  b('cx', () => { c.status = 'ملغى'; audit('إلغاء جرد', c.id); save(); rerender(); });
  b('cc', () => { if (c.lines.some(x => x.counted == null)) { toast('أدخل العدد لكل السطور قبل الإغلاق', 'bad'); return; } if (c.lines.some(flag)) { toast('أعد عدّ السطور المعلّمة أولًا', 'bad'); return; } askReason('سبب التسوية', r => { const n = closeCount(c, APP.me, r); save(); toast(n ? 'أُغلق الجرد وأُنشئت تسوية بـ ' + n + ' سطور بانتظار اعتماد مدير المخازن' : 'أُغلق الجرد دون فروق', 'ok'); rerender(); }, 'مثال: فروق عدّ بعد إعادة العد'); });
};
