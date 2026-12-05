/* مكمداس — البيانات التجريبية (شركة تجريبية، لا بيانات حقيقية) */
'use strict';
const pad2 = n => String(n).padStart(2, '0');
const ymd = t => t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate());
const D = off => { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() + off); return ymd(t); };
const TODAY = () => D(0);

const ROLES = {
  storekeeper: { name: 'أمين المخزن', en: 'Storekeeper', short: 'أم' },
  supervisor: { name: 'مشرف الموقع', en: 'Site Supervisor', short: 'مش' },
  qaqc: { name: 'مسؤول الجودة', en: 'QA/QC Officer', short: 'جو' },
  manager: { name: 'مدير المخازن', en: 'Warehouse Manager', short: 'مد' },
  accountant: { name: 'المحاسب', en: 'Accountant', short: 'مح' },
  admin: { name: 'مدير النظام', en: 'System Administrator', short: 'نظ' },
  technician: { name: 'فني الورشة', en: 'Workshop Technician', short: 'فن' },
  finance: { name: 'المدير المالي', en: 'Finance Manager', short: 'مم' },
  viewer: { name: 'مطّلع', en: 'Viewer', short: 'مط' }
};

const DOC_TYPES = {
  REC: { name: 'استلام من مورّد', icon: 'inbox' },
  INS: { name: 'تقرير فحص', icon: 'check' },
  SHP: { name: 'شحنة تحويل', icon: 'truck' },
  TRC: { name: 'استلام تحويل', icon: 'download' },
  ISS: { name: 'صرف مباشر', icon: 'out' },
  CON: { name: 'استهلاك في الموقع', icon: 'drop' },
  USG: { name: 'تسجيل استخدام', icon: 'gauge' },
  LOS: { name: 'بلاغ فقد أو تلف', icon: 'alert' },
  RCV: { name: 'استرجاع أداة مفقودة', icon: 'undo' },
  WOF: { name: 'شطب', icon: 'trash' },
  CNT: { name: 'تسوية جرد', icon: 'clip' },
  MRQ: { name: 'طلب مواد', icon: 'list' },
  MOV: { name: 'نقل داخلي', icon: 'move' },
  RTS: { name: 'مرتجع إلى المورّد', icon: 'undo' },
  DEP: { name: 'تشغيل إهلاك', icon: 'chart' },
  REV: { name: 'عكس مستند', icon: 'undo' }
};

const CERT_TYPES = {
  MTC: { name: 'شهادة اختبار المواد', exp: false, blocking: false, exc: true },
  COC: { name: 'شهادة المطابقة', exp: false, blocking: false, exc: true },
  INSP: { name: 'تقرير الفحص', exp: true, blocking: true, exc: true },
  CAL: { name: 'شهادة معايرة', exp: true, blocking: true, exc: true },
  PT: { name: 'شهادة اختبار الضغط', exp: true, blocking: true, exc: true },
  SDS: { name: 'صحيفة بيانات السلامة', exp: true, blocking: true, exc: false },
  LIFT: { name: 'شهادة فحص معدات الرفع', exp: true, blocking: true, exc: false },
  LEAK: { name: 'شهادة اختبار التسرب', exp: true, blocking: true, exc: false },
  WAR: { name: 'الضمان', exp: true, blocking: false, exc: true }
};

const TOOL_STATES = {
  awaiting: { name: 'بانتظار الفحص', cls: 'warn' },
  available: { name: 'متاحة', cls: 'ok' },
  transit: { name: 'في الطريق', cls: 'info' },
  onsite: { name: 'في الموقع', cls: 'pri' },
  repair: { name: 'قيد الإصلاح', cls: 'warn' },
  lost: { name: 'مفقودة', cls: 'bad' },
  scrapped: { name: 'مشطوبة', cls: '' }
};

function seedState() {
  const S = {
    v: 4, held: [],
    company: { name: 'Qamar Desert Oilfield Services (Demo)', code: 'DEMO-OFS-2', currency: 'د.ل', curCode: 'LYD', approvalLimit: 50000, approvalSlaHours: 48, recountPct: 5, minValidityDays: 7, expiryWarnDays: 30, staleRateDays: 3 },
    users: [
      { id: 'u1', name: 'سالم الورفلي', role: 'storekeeper', locs: ['MWH', 'WSH'] },
      { id: 'u2', name: 'خالد المبروك', role: 'supervisor', locs: ['QD7', 'RJ12'] },
      { id: 'u3', name: 'نورا الشريف', role: 'qaqc', locs: ['*'] },
      { id: 'u4', name: 'عمر بن سعيد', role: 'manager', locs: ['*'] },
      { id: 'u5', name: 'هدى التاجوري', role: 'accountant', locs: ['*'] },
      { id: 'u6', name: 'مراد الفيتوري', role: 'admin', locs: ['*'] },
      { id: 'u7', name: 'يوسف القماطي', role: 'technician', locs: ['WSH'] },
      { id: 'u8', name: 'ليلى العبيدي', role: 'finance', locs: ['*'] },
      { id: 'u9', name: 'سارة المنتصر', role: 'viewer', locs: ['*'] }
    ],
    locations: [
      { id: 'MWH', name: 'قاعدة البريقة – المخزن الرئيسي', type: 'مخزن رئيسي', golive: D(-220), zones: ['ST', 'QA', 'SC'] },
      { id: 'QD7', name: 'الحفارة QD-7 – حقل الحمادة الشمالي', type: 'موقع عمل', golive: D(-200), zones: ['ST'] },
      { id: 'RJ12', name: 'منصة البئر RJ-12 – حقل الرمال', type: 'موقع عمل', golive: D(-200), zones: ['ST'] },
      { id: 'WSH', name: 'ورشة صيانة الأدوات – البريقة', type: 'ورشة', golive: D(-220), zones: ['ST'] }
    ],
    zoneNames: { ST: 'منطقة التخزين', QA: 'حجر الجودة', SC: 'الخردة' },
    customers: [
      { id: 'C1', name: 'شركة الحمادة للعمليات النفطية' },
      { id: 'C2', name: 'شركة الرمال للاستكشاف والإنتاج' }
    ],
    contracts: [
      { id: 'CT-2026-01', customer: 'C1', markup: 12, basis: 'من الموقع إلى الموقع', sign: true, cur: 'USD',
        rates: { DJ650: { day: 500, standby: 250, min: 3 }, MWD: { day: 1800, standby: 900, min: 5 }, SLG: { day: 40, standby: 20, min: 1 } },
        recovery: 'سعر الاستبدال ناقص 10% عن كل سنة عمر', replacement: { DJ650: 31000, MWD: 120000, SLG: 900 } },
      { id: 'CT-2026-02', customer: 'C2', markup: 10, basis: 'من القاعدة إلى القاعدة', sign: true, cur: 'USD',
        rates: { DJ650: { day: 520, standby: 260, min: 3 }, GR: { day: 60, standby: 30, min: 1 } },
        recovery: 'سعر الاستبدال كاملًا', replacement: { DJ650: 31000, GR: 1500 } }
    ],
    projects: [
      { id: 'QD7-A14', name: 'حفر البئر A-14', customer: 'C1', contract: 'CT-2026-01', site: 'QD7', well: 'A-14', afe: 'AFE-2026-118', status: 'نشط' },
      { id: 'RJ12-B03', name: 'صيانة البئر B-03', customer: 'C2', contract: 'CT-2026-02', site: 'RJ12', well: 'B-03', afe: 'AFE-2026-131', status: 'نشط' },
      { id: 'QD7-A09', name: 'استكمال البئر A-09', customer: 'C1', contract: 'CT-2026-01', site: 'QD7', well: 'A-09', afe: '', status: 'مغلق' }
    ],
    costCenters: [{ id: 'CC-MWH', name: 'مركز تكلفة قاعدة البريقة' }, { id: 'CC-WSH', name: 'مركز تكلفة الورشة' }],
    suppliers: [
      { id: 'S1', name: 'شركة المتوسط للتوريدات النفطية' },
      { id: 'S2', name: 'Gulf Drilling Supplies FZE' },
      { id: 'S3', name: 'شركة الصحراء للكيماويات' }
    ],
    rates: [
      { cur: 'USD', date: D(-40), rate: 4.8500 }, { cur: 'USD', date: D(-2), rate: 4.8620 },
      { cur: 'EUR', date: D(-40), rate: 5.2800 }, { cur: 'EUR', date: D(-2), rate: 5.3010 }
    ],
    items: [
      { code: 'CHM-BAR', name: 'باريت لسوائل الحفر (كيس 50 كجم)', cat: 'كيماويات', uom: 'كيس', track: 'qty', acct: 'مستهلك', inspect: false, rebill: true, min: 150, reorder: 250, max: 1200, lead: 21 },
      { code: 'CHM-CEM', name: 'أسمنت آبار فئة G (كيس 50 كجم)', cat: 'كيماويات', uom: 'كيس', track: 'qty', acct: 'مستهلك', inspect: false, critical: true, rebill: true, min: 200, reorder: 350, max: 900, lead: 30 },
      { code: 'CHM-HCL', name: 'حمض الهيدروكلوريك 15% (برميل 200 لتر)', cat: 'كيماويات خطرة', uom: 'برميل', track: 'batch', acct: 'مستهلك', inspect: true, hazard: true, shelf: true, reqDocs: ['SDS'], un: 'UN1789 – فئة 8', rebill: true, min: 4, reorder: 8, max: 30, lead: 14 },
      { code: 'FUL-DSL', name: 'وقود ديزل', cat: 'وقود', uom: 'لتر', track: 'qty', acct: 'مستهلك', critical: true, min: 5000, reorder: 9000, max: 30000, lead: 7 },
      { code: 'GEN-RAG', name: 'خرق قطنية للتنظيف', cat: 'مستهلكات عامة', uom: 'كيلوغرام', track: 'qty', acct: 'مستهلك', min: 20, reorder: 40, max: 300, lead: 7 },
      { code: 'SPM-LNR', name: 'بطانة مضخة الطين 6.5 بوصة', cat: 'قطع غيار', uom: 'قطعة', track: 'qty', acct: 'قطعة غيار', critical: true, min: 6, reorder: 10, max: 24, lead: 45 },
      { code: 'DJ650', name: 'جار حفر هيدروليكي 6.5 بوصة', cat: 'أدوات الحفر', uom: 'وحدة', track: 'serial', acct: 'أداة أصل', inspect: true, reqDocs: ['INSP', 'PT'], usage: 'ساعات', life: 2000, salvagePct: 10, inspEvery: 180 },
      { code: 'MWD', name: 'أداة قياس أثناء الحفر (MWD)', cat: 'أدوات الحفر', uom: 'وحدة', track: 'serial', acct: 'أداة أصل', inspect: true, reqDocs: ['INSP', 'CAL'], usage: 'ساعات', life: 6000, salvagePct: 10, inspEvery: 120 },
      { code: 'GR', name: 'حلقة قياس القطر 8.5 بوصة', cat: 'أدوات قياس', uom: 'وحدة', track: 'serial', acct: 'أداة أصل', inspect: true, reqDocs: ['CAL'], usage: 'أيام', life: 1460, salvagePct: 5, inspEvery: 365 },
      { code: 'SLG', name: 'شداد رفع سلكي 10 طن', cat: 'معدات الرفع', uom: 'وحدة', track: 'serial', acct: 'أداة مصروفة', inspect: true, reqDocs: ['LIFT'], inspEvery: 180 },
      { code: 'PG10K', name: 'مقياس ضغط 10,000 psi', cat: 'أدوات قياس', uom: 'وحدة', track: 'serial', acct: 'أداة مصروفة', inspect: true, reqDocs: ['CAL'], inspEvery: 365 },
      { code: 'HTK-MCH', name: 'حقيبة عدد يدوية للميكانيكي', cat: 'عدد يدوية', uom: 'وحدة', track: 'serial', acct: 'أداة مصروفة', inspect: true, reqDocs: [] }
    ],
    batches: [
      { id: 'HCL-2402', item: 'CHM-HCL', mfg: D(-420), exp: D(-50), supplier: 'S3' },
      { id: 'HCL-2407', item: 'CHM-HCL', mfg: D(-150), exp: D(205), supplier: 'S3' },
      { id: 'HCL-2411', item: 'CHM-HCL', mfg: D(-30), exp: D(330), supplier: 'S3' }
    ],
    // stock: item|loc|zone|batch -> qty
    stock: {},
    valuation: {}, // item -> {qty, value}
    units: [
      { sn: 'DJ650-0917', item: 'DJ650', asset: 'AST-0917', status: 'available', loc: 'MWH', zone: 'ST', project: null, cost: 120000, accDep: 21600, used: 400, sinceInsp: 40, lastInsp: D(-60), nextInsp: D(120), owner: 'الشركة' },
      { sn: 'DJ650-0921', item: 'DJ650', asset: 'AST-0921', status: 'onsite', loc: 'QD7', zone: 'ST', project: 'QD7-A14', cost: 118500, accDep: 30810, used: 520, sinceInsp: 96, lastInsp: D(-75), nextInsp: D(105), owner: 'الشركة', shippedOn: D(-18), expReturn: D(4) },
      { sn: 'DJ650-0930', item: 'DJ650', asset: 'AST-0930', status: 'awaiting', loc: 'MWH', zone: 'QA', project: null, cost: 121000, accDep: 12100, used: 200, sinceInsp: 160, lastInsp: D(-170), nextInsp: D(10), owner: 'الشركة' },
      { sn: 'MWD-3302', item: 'MWD', asset: 'AST-3302', status: 'onsite', loc: 'RJ12', zone: 'ST', project: 'RJ12-B03', cost: 452000, accDep: 61000, used: 900, sinceInsp: 210, lastInsp: D(-40), nextInsp: D(80), owner: 'الشركة', shippedOn: D(-25) },
      { sn: 'MWD-3307', item: 'MWD', asset: 'AST-3307', status: 'onsite', loc: 'QD7', zone: 'ST', project: 'QD7-A14', cost: 448000, accDep: 52000, used: 700, sinceInsp: 150, lastInsp: D(-50), nextInsp: D(70), owner: 'الشركة', shippedOn: D(-30) },
      { sn: 'MWD-3311', item: 'MWD', asset: 'AST-3311', status: 'available', loc: 'MWH', zone: 'ST', project: null, cost: 455000, accDep: 15000, used: 240, sinceInsp: 0, lastInsp: D(-10), nextInsp: D(110), owner: 'الشركة' },
      { sn: 'GR-7001', item: 'GR', asset: 'AST-7001', status: 'available', loc: 'MWH', zone: 'ST', project: null, cost: 9800, accDep: 1500, used: 210, sinceInsp: 0, lastInsp: D(-200), nextInsp: D(165), owner: 'الشركة' },
      { sn: 'GR-7002', item: 'GR', asset: 'AST-7002', status: 'onsite', loc: 'RJ12', zone: 'ST', project: 'RJ12-B03', cost: 9800, accDep: 1900, used: 260, sinceInsp: 0, lastInsp: D(-300), nextInsp: D(65), owner: 'الشركة', shippedOn: D(-25) },
      { sn: 'SLG-0603', item: 'SLG', status: 'onsite', loc: 'QD7', zone: 'ST', project: 'QD7-A14', cost: 2400, owner: 'الشركة', lastInsp: D(-200), nextInsp: D(-20), shippedOn: D(-40) },
      { sn: 'SLG-0611', item: 'SLG', status: 'available', loc: 'MWH', zone: 'ST', project: null, cost: 2400, owner: 'الشركة', lastInsp: D(-30), nextInsp: D(150) },
      { sn: 'SLG-0612', item: 'SLG', status: 'available', loc: 'MWH', zone: 'ST', project: null, cost: 2400, owner: 'الشركة', lastInsp: D(-30), nextInsp: D(150) },
      { sn: 'PG10K-202', item: 'PG10K', status: 'onsite', loc: 'RJ12', zone: 'ST', project: 'RJ12-B03', cost: 3100, owner: 'الشركة', lastInsp: D(-360), nextInsp: D(5), shippedOn: D(-25) },
      { sn: 'PG10K-207', item: 'PG10K', status: 'repair', loc: 'WSH', zone: 'ST', project: null, cost: 3100, owner: 'الشركة', lastInsp: D(-90), nextInsp: D(275) },
      { sn: 'HTK-02', item: 'HTK-MCH', status: 'available', loc: 'MWH', zone: 'ST', project: null, cost: 1450, owner: 'الشركة', lastInsp: D(-20), nextInsp: null },
      { sn: 'HTK-05', item: 'HTK-MCH', status: 'lost', loc: 'QD7', zone: 'ST', project: 'QD7-A14', cost: 1450, owner: 'الشركة', lastInsp: D(-200), nextInsp: null }
    ],
    certs: [
      { id: 'CRT-0101', type: 'INSP', no: 'IR-2026-0441', target: 'unit:DJ650-0917', issuer: 'نورا الشريف', issued: D(-60), exp: D(120), confirmed: true },
      { id: 'CRT-0102', type: 'PT', no: 'PT-88120', target: 'unit:DJ650-0917', issuer: 'مختبر الواحة للاختبارات', issued: D(-60), exp: D(-35), confirmed: true },
      { id: 'CRT-0103', type: 'INSP', no: 'IR-2026-0402', target: 'unit:DJ650-0921', issuer: 'نورا الشريف', issued: D(-75), exp: D(105), confirmed: true },
      { id: 'CRT-0104', type: 'PT', no: 'PT-88199', target: 'unit:DJ650-0921', issuer: 'مختبر الواحة للاختبارات', issued: D(-75), exp: D(290), confirmed: true },
      { id: 'CRT-0105', type: 'INSP', no: 'IR-2026-0471', target: 'unit:MWD-3311', issuer: 'نورا الشريف', issued: D(-10), exp: D(110), confirmed: true },
      { id: 'CRT-0106', type: 'CAL', no: 'CAL-55120', target: 'unit:MWD-3311', issuer: 'Baker Calibration Lab', issued: D(-10), exp: D(170), confirmed: true },
      { id: 'CRT-0107', type: 'CAL', no: 'CAL-55011', target: 'unit:GR-7001', issuer: 'مختبر الواحة للاختبارات', issued: D(-200), exp: D(11), confirmed: true },
      { id: 'CRT-0108', type: 'CAL', no: 'CAL-55012', target: 'unit:GR-7002', issuer: 'مختبر الواحة للاختبارات', issued: D(-300), exp: D(6), confirmed: true },
      { id: 'CRT-0109', type: 'LIFT', no: 'LEEA-6603', target: 'unit:SLG-0603', issuer: 'جهة معتمدة LEEA', issued: D(-200), exp: D(-22), confirmed: true },
      { id: 'CRT-0110', type: 'LIFT', no: 'LEEA-6611', target: 'unit:SLG-0611', issuer: 'جهة معتمدة LEEA', issued: D(-30), exp: D(150), confirmed: true },
      { id: 'CRT-0111', type: 'LIFT', no: 'LEEA-6612', target: 'unit:SLG-0612', issuer: 'جهة معتمدة LEEA', issued: D(-30), exp: D(4), confirmed: true },
      { id: 'CRT-0112', type: 'CAL', no: 'CAL-60202', target: 'unit:PG10K-202', issuer: 'مختبر الواحة للاختبارات', issued: D(-360), exp: D(-17), confirmed: true },
      { id: 'CRT-0113', type: 'SDS', no: 'SDS-HCL-15', target: 'item:CHM-HCL', issuer: 'شركة الصحراء للكيماويات', issued: D(-300), exp: D(400), confirmed: true },
      { id: 'CRT-0114', type: 'COC', no: 'COC-2407', target: 'batch:HCL-2407', issuer: 'شركة الصحراء للكيماويات', issued: D(-150), exp: null, confirmed: true },
      { id: 'CRT-0115', type: 'INSP', no: 'IR-2026-0380', target: 'unit:MWD-3302', issuer: 'نورا الشريف', issued: D(-40), exp: D(80), confirmed: true },
      { id: 'CRT-0116', type: 'CAL', no: 'CAL-55090', target: 'unit:MWD-3302', issuer: 'Baker Calibration Lab', issued: D(-40), exp: D(140), confirmed: true },
      { id: 'CRT-0117', type: 'INSP', no: 'IR-2026-0390', target: 'unit:MWD-3307', issuer: 'نورا الشريف', issued: D(-50), exp: D(70), confirmed: true },
      { id: 'CRT-0118', type: 'CAL', no: 'CAL-55091', target: 'unit:MWD-3307', issuer: 'Baker Calibration Lab', issued: D(-50), exp: D(130), confirmed: true }
    ],
    holds: [],
    reservations: [{ sn: 'MWD-3311', project: 'RJ12-B03', need: D(9), by: 'u4' }],
    docs: [],
    seq: {},
    journal: [],
    audit: [],
    usage: [],
    counts: [],
    repairs: [{ id: 'RPR-2026-000007', sn: 'PG10K-207', kind: 'داخلي', opened: D(-6), status: 'مفتوح', fault: 'قراءة غير مستقرة فوق 6,000 psi', parts: [], labor: 0, ext: 0 }],
    tickets: [],
    claims: [],
    standby: [{ sn: 'DJ650-0921', project: 'QD7-A14', from: D(-6), to: D(-3), days: 4 }],
    pos: [
      { id: 'PO-2026-0031', supplier: 'S2', cur: 'USD', date: D(-20), expected: D(5), loc: 'MWH', status: 'مفتوح جزئيًا',
        lines: [{ item: 'SPM-LNR', qty: 12, rec: 2, price: 410 }, { item: 'CHM-BAR', qty: 400, rec: 0, price: 9.5 }] }
    ],
    periods: { closedThrough: (() => { const t = new Date(); t.setDate(1); t.setMonth(t.getMonth() - 2); return t.getFullYear() + '-' + pad2(t.getMonth() + 1); })() },
    depRuns: [],
    offline: false,
    queue: [],
    myOps: [],
    lastSync: null,
    dismissed: {}
  };
  const put = (item, loc, zone, batch, qty, unitCost) => {
    const k = [item, loc, zone, batch || ''].join('|');
    S.stock[k] = (S.stock[k] || 0) + qty;
    const v = S.valuation[item] || (S.valuation[item] = { qty: 0, value: 0 });
    v.qty += qty; v.value += qty * unitCost;
  };
  put('CHM-BAR', 'MWH', 'ST', null, 316, 47.25);
  put('CHM-BAR', 'QD7', 'ST', null, 120, 47.25);
  put('CHM-CEM', 'MWH', 'ST', null, 240, 61.80);
  put('CHM-CEM', 'QD7', 'ST', null, 85, 61.80);
  put('CHM-HCL', 'MWH', 'ST', 'HCL-2402', 6, 1210);
  put('CHM-HCL', 'MWH', 'ST', 'HCL-2407', 9, 1245);
  put('CHM-HCL', 'MWH', 'QA', 'HCL-2411', 10, 1262);
  S.valuation['CHM-HCL'].qty -= 10; S.valuation['CHM-HCL'].value -= 10 * 1262; // المحجوز في الحجر لا يدخل المتوسط حتى القبول
  put('FUL-DSL', 'MWH', 'ST', null, 8910, 0.165);
  put('FUL-DSL', 'QD7', 'ST', null, 3100, 0.165);
  put('GEN-RAG', 'MWH', 'ST', null, 176, 11.4);
  put('SPM-LNR', 'MWH', 'ST', null, 8, 1980);
  put('SPM-LNR', 'RJ12', 'ST', null, 2, 1980);

  S.seq = { REC: 17, INS: 12, SHP: 28, TRC: 28, ISS: 2, CON: 16, USG: 21, LOS: 15, RCV: 7, WOF: 3, CNT: 9, MRQ: 14, MOV: 4, RTS: 1, DEP: 9, REV: 0, FTK: 5 };
  const y = new Date().getFullYear();
  const num = (t, n) => t + '-' + y + '-' + String(n).padStart(6, '0');
  S.docs.push(
    { id: 'd1', type: 'MRQ', number: num('MRQ', 14), status: 'posted', mrqState: 'مفتوح', date: D(-2), need: D(3), from: 'MWH', to: 'QD7', project: 'QD7-A14', createdBy: 'u2', createdAt: D(-2) + 'T15:06',
      lines: [{ item: 'CHM-BAR', qty: 12, done: 0 }, { item: 'GEN-RAG', qty: 4, done: 0 }, { item: 'HTK-MCH', qty: 1, done: 0 }, { item: 'CHM-HCL', qty: 1, done: 0 }] },
    { id: 'd2', type: 'LOS', number: null, tmp: 'مسودة-0412', status: 'pending', date: D(-1), submittedAt: D(-1) + 'T09:12', unit: 'MWD-3307', project: 'QD7-A14', kind: 'مفقود في البئر (LIH)', note: 'علقت الأداة أثناء سحب السلسلة على عمق 2,840 م، فشلت محاولات الصيد. مرفق تقرير الحفار.', createdBy: 'u2', createdAt: D(-1) + 'T09:12', approvals: [], value: 396000 },
    { id: 'd3', type: 'WOF', number: null, tmp: 'مسودة-0415', status: 'pending', date: D(-3), submittedAt: D(-3) + 'T11:40', from: 'MWH', reason: 'تلف بالرطوبة – توصية الجودة IR-2026-0466', createdBy: 'u1', createdAt: D(-1) + 'T11:40', approvals: [],
      lines: [{ item: 'CHM-CEM', qty: 6, zone: 'ST' }], value: 370.8 },
    { id: 'd4', type: 'REC', number: num('REC', 17), status: 'posted', date: D(-3), supplier: 'S3', cur: 'LYD', rate: 1, ref: 'PO-2026-0029', invoice: 'INV-7781', to: 'MWH', createdBy: 'u1', createdAt: D(-3) + 'T10:20',
      lines: [{ item: 'CHM-HCL', qty: 10, price: 1262, batch: 'HCL-2411', zone: 'QA', inspected: false }, { item: 'DJ650', qty: 1, sn: 'DJ650-0930', price: 121000, zone: 'QA', inspected: false }] },
    { id: 'd5', type: 'SHP', number: num('SHP', 28), status: 'posted', date: D(-1), from: 'MWH', to: 'RJ12', project: 'RJ12-B03', driver: 'إبراهيم الزوي', vehicle: 'ليبيا 5-44821', createdBy: 'u1', createdAt: D(-1) + 'T08:30', received: false,
      lines: [{ item: 'GEN-RAG', qty: 10 }, { item: 'FUL-DSL', qty: 1500 }] }
  );
  // stock in transit for d5
  S.stock['GEN-RAG|TRANSIT|ST|'] = 10; S.stock['FUL-DSL|TRANSIT|ST|'] = 1500;
  S.valuation['GEN-RAG'].qty += 10; S.valuation['GEN-RAG'].value += 10 * 11.4;
  S.valuation['FUL-DSL'].qty += 1500; S.valuation['FUL-DSL'].value += 1500 * 0.165;
  S.tickets.push({ id: 'FTK-' + y + '-000005', project: 'QD7-A14', from: D(-14), to: D(-8), status: 'موقعة', signer: 'م. عادل الشيباني', signedAt: D(-7),
    lines: [{ kind: 'إيجار', ref: 'DJ650-0921', qty: 7, unit: 'يوم', rate: 500 }, { kind: 'مواد', ref: 'CHM-BAR', qty: 40, unit: 'كيس', rate: 10.9 }] });
  S.claims.push({ id: 'CLM-0006', project: 'QD7-A14', unit: 'HTK-05', amount: 1305, cur: 'USD', status: 'مرسلة للعميل', date: D(-12) });
  S.journal.push(
    { id: 'j1', doc: num('REC', 17), date: D(-3), occ: D(-3), lines: [{ acct: '1310 المخزون', dr: 12620, cr: 0 }, { acct: '1510 الأصول الثابتة: معدات وأدوات', dr: 121000, cr: 0 }, { acct: '2150 بضاعة مستلمة غير مفوترة', dr: 0, cr: 133620 }], exported: false }
  );
  S.audit.push({ at: D(-3) + 'T10:21', user: 'u1', act: 'ترحيل', obj: num('REC', 17) }, { at: D(-2) + 'T15:06', user: 'u2', act: 'إنشاء', obj: num('MRQ', 14) }, { at: D(-1) + 'T09:12', user: 'u2', act: 'تقديم للاعتماد', obj: 'بلاغ فقد MWD-3307' });
  return S;
}
