'use strict';
/* =========================================================
   state.js — الحفظ والتحميل وترقية بيانات الحفظ القديمة
   كل البيانات تحت مفتاح واحد: rooftop_save_v1
   ========================================================= */

const SaveStore = (() => {
  function freshPlot(i) {
    return { id: i, tier: 'wood', sprinkler: false, net: false, umbrella: false, crop: null };
  }

  function fresh(now) {
    const plots = [];
    for (let i = 0; i < DATA.START_PLOTS; i++) plots.push(freshPlot(i));
    return {
      version: DATA.SAVE_VERSION,
      createdAt: now,
      lastSeen: now,
      roofName: '',            // فارغ = أول تشغيل (تظهر شاشة الترحيب)
      coins: DATA.START_COINS,
      xp: 0,
      energy: DATA.ENERGY_MAX,
      energyDay: '',           // مفتاح يوم آخر تجديد للطاقة (يبدأ اليوم الساعة 6 صباحاً)
      tools: {},               // أدوات غير مركّبة: { toolId: count }
      scarecrow: false,        // الفزاعة: مكافأة حارس السطح
      seeds: { ...DATA.START_SEEDS },
      crops: {},               // المخزن: { plantId: count }
      products: {},            // منتجات المطبخ: { recipeId: count }
      cat: { name: '', hearts: 0, day: '', dayHearts: 0 },
      decor: {},               // الزينة المملوكة: { decorId: ظاهرة أم مخفية }
      challenge: { done: [], lastWeek: '' }, // تحديات الواقع
      tutorial: { step: 'plant', plot: -1 }, // plant ← water ← wait ← harvest ← sell ← done
      farm: {},                // الخم والخلية: { id: { stock, since } }
      story: { read: [] },     // فصول قصة الجدّة المقروءة
      album: { claimed: [] },  // صفحات دفتر المزارع اللي أخذنا جائزتها
      games: { day: '', rewards: 0 },
      events: { seen: [] },    // المناسبات اللي انعرضت تهنئتها
      plots,
      stats: { harvested: {}, sold: 0, earned: 0, birdsShooed: 0, quickUsed: 0, cooked: 0, stallSold: 0, cookedBy: {}, discovered: {} },
      parent: freshParent(),   // إعدادات الأهل
      playLog: {},             // وقت اللعب الفعلي: { 'YYYY-MM-DD': ms }
      weather: { day: '', type: 'sunny', rained: [] }, // طقس اليوم، والأحواض التي سقاها المطر
      orders: [],              // طلبات الجيران
      pigeon: { lastFedDay: '', visits: 0 },
      login: { days: 0, lastDay: '' },
      clock: { refills: 0, lastReset: -7 }, // لتحديد تصليح الساعة
    };
  }

  function freshParent() {
    const d = DATA.PARENT_DEFAULTS;
    return { ...d, schoolDays: [...d.schoolDays] };
  }

  // يملأ أي حقول ناقصة بقيم افتراضية دون أن يمسح ما هو موجود
  function normalize(d, now) {
    const base = fresh(now);
    const s = { ...base, ...d };
    s.version = DATA.SAVE_VERSION;
    s.coins = safeInt(s.coins, base.coins);
    s.xp = safeInt(s.xp, 0);
    s.lastSeen = Number.isFinite(s.lastSeen) ? s.lastSeen : now;
    s.energy = Math.min(DATA.ENERGY_MAX, safeInt(s.energy, DATA.ENERGY_MAX));
    if (typeof s.energyDay !== 'string') s.energyDay = '';
    s.tools = cleanCounts(s.tools);
    s.scarecrow = !!s.scarecrow;
    s.seeds = cleanCounts(s.seeds);
    s.crops = cleanCounts(s.crops);
    // بضاعة أو بذور مش معروفة (حفظ معدّل أو نسخة أقدم) ما بتدخل اللعبة
    for (const id of Object.keys(s.crops)) if (!DATA.PLANTS[id] && !DATA.EXTRA_GOODS[id]) delete s.crops[id];
    for (const id of Object.keys(s.seeds)) if (!DATA.PLANTS[id]) delete s.seeds[id];
    s.products = cleanCounts(s.products);
    for (const id of Object.keys(s.products)) if (!DATA.RECIPES[id]) delete s.products[id];
    const cat = s.cat && typeof s.cat === 'object' ? s.cat : {};
    s.cat = {
      name: typeof cat.name === 'string' ? cat.name.slice(0, DATA.CAT.MAX_NAME) : '',
      hearts: safeInt(cat.hearts, 0),
      day: typeof cat.day === 'string' ? cat.day : '',
      dayHearts: safeInt(cat.dayHearts, 0),
    };
    const decor = {};
    if (s.decor && typeof s.decor === 'object') {
      for (const id of Object.keys(s.decor)) if (DATA.DECOR[id]) decor[id] = !!s.decor[id];
    }
    s.decor = decor;
    const ch = s.challenge && typeof s.challenge === 'object' ? s.challenge : {};
    s.challenge = {
      done: Array.isArray(ch.done) ? ch.done.filter(id => DATA.CHALLENGES.some(c => c.id === id)) : [],
      lastWeek: typeof ch.lastWeek === 'string' ? ch.lastWeek : '',
    };
    const tut = s.tutorial && typeof s.tutorial === 'object' ? s.tutorial : {};
    s.tutorial = {
      step: ['plant', 'water', 'wait', 'harvest', 'sell', 'done'].includes(tut.step) ? tut.step : 'done',
      plot: Number.isInteger(tut.plot) ? tut.plot : -1,
    };
    s.stats = { ...base.stats, ...(s.stats || {}) };
    s.stats.cookedBy = cleanCounts(s.stats.cookedBy);
    s.stats.discovered = s.stats.discovered && typeof s.stats.discovered === 'object' ? s.stats.discovered : {};
    const farm = {};
    for (const id of DATA.FARM_ORDER) {
      const f = s.farm && s.farm[id];
      if (f && typeof f === 'object') farm[id] = { stock: Math.min(DATA.FARM[id].cap, safeInt(f.stock, 0)), since: Number.isFinite(f.since) ? f.since : now };
    }
    s.farm = farm;
    const ints = a => (Array.isArray(a) ? a.filter(Number.isInteger) : []);
    s.story = { read: ints(s.story && s.story.read) };
    s.album = { claimed: (s.album && Array.isArray(s.album.claimed) ? s.album.claimed : []).filter(id => DATA.ALBUM_PAGES.some(pg => pg.id === id)) };
    s.games = { day: s.games && typeof s.games.day === 'string' ? s.games.day : '', rewards: safeInt(s.games && s.games.rewards, 0) };
    s.events = { seen: (s.events && Array.isArray(s.events.seen) ? s.events.seen : []).filter(k => typeof k === 'string') };
    if (typeof s.roofName !== 'string') s.roofName = '';
    s.parent = cleanParent(s.parent);
    s.playLog = cleanCounts(s.playLog);
    const w = s.weather && typeof s.weather === 'object' ? s.weather : {};
    s.weather = {
      day: typeof w.day === 'string' ? w.day : '',
      type: DATA.WEATHER[w.type] ? w.type : 'sunny',
      rained: Array.isArray(w.rained) ? w.rained.filter(Number.isInteger) : [],
    };
    s.orders = (Array.isArray(s.orders) ? s.orders : [])
      .filter(o => o && DATA.PLANTS[o.plantId] && Number.isInteger(o.who) && DATA.ORDERS.NEIGHBORS[o.who])
      .slice(0, DATA.ORDERS.SLOTS)
      .map(o => ({ who: o.who, plantId: o.plantId, qty: Math.max(1, safeInt(o.qty, 1)), done: !!o.done }));
    s.pigeon = { lastFedDay: (s.pigeon && typeof s.pigeon.lastFedDay === 'string') ? s.pigeon.lastFedDay : '', visits: safeInt(s.pigeon && s.pigeon.visits, 0) };
    s.clock = {
      refills: safeInt(s.clock && s.clock.refills, 0),
      lastReset: s.clock && Number.isInteger(s.clock.lastReset) ? s.clock.lastReset : -7,
    };
    s.login = { days: safeInt(s.login && s.login.days, 0), lastDay: (s.login && typeof s.login.lastDay === 'string') ? s.login.lastDay : '' };

    if (!Array.isArray(s.plots) || s.plots.length === 0) s.plots = base.plots;
    s.plots = s.plots.slice(0, DATA.MAX_PLOTS).map((p, i) => {
      const plot = { ...freshPlot(i), ...(p || {}), id: i };
      if (!DATA.TIERS[plot.tier]) plot.tier = 'wood';
      plot.sprinkler = !!plot.sprinkler;
      plot.net = !!plot.net;
      plot.umbrella = !!plot.umbrella;
      if (plot.crop && !DATA.PLANTS[plot.crop.plantId]) plot.crop = null; // نبتة غير معروفة
      if (plot.crop) {
        const c = plot.crop;
        c.progress = Math.max(0, Number(c.progress) || 0);
        c.nextThirstAt = Number(c.nextThirstAt) || 0;
        c.thirsty = !!c.thirsty;
        c.harvests = safeInt(c.harvests, 0);
        c.bird = 0; // العصافير تطير عند إغلاق اللعبة
        c.pest = Number.isFinite(c.pest) ? c.pest : 0;
        c.fert = !!c.fert;
        c.quick = !!c.quick;
        c.tutorial = !!c.tutorial;
      }
      return plot;
    });
    return s;
  }

  // إعدادات الأهل: نقبل فقط القيم الصحيحة ونكمل الناقص من الافتراضي
  function cleanParent(p) {
    const out = freshParent();
    if (!p || typeof p !== 'object') return out;
    const isTime = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
    const isDay = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
    for (const k of ['warn', 'sleepOn', 'schoolOn', 'sound', 'music', 'notifications']) {
      if (typeof p[k] === 'boolean') out[k] = p[k];
    }
    for (const k of ['sleepStart', 'sleepEnd', 'schoolStart', 'schoolEnd']) if (isTime(p[k])) out[k] = p[k];
    for (const k of ['extraDay', 'warnedDay']) if (isDay(p[k])) out[k] = p[k];
    if (DATA.LIMIT_OPTIONS.includes(p.limitMin)) out.limitMin = p.limitMin;
    out.extraMin = safeInt(p.extraMin, 0);
    if (typeof p.pin === 'string') out.pin = p.pin;
    if (Array.isArray(p.schoolDays)) out.schoolDays = [...new Set(p.schoolDays.filter(n => Number.isInteger(n) && n >= 0 && n <= 6))];
    return out;
  }

  function safeInt(v, fallback) {
    return Number.isFinite(v) && v >= 0 ? Math.floor(v) : fallback;
  }

  function cleanCounts(obj) {
    const out = {};
    if (obj && typeof obj === 'object') {
      for (const k of Object.keys(obj)) {
        const n = safeInt(obj[k], 0);
        if (n > 0) out[k] = n;
      }
    }
    return out;
  }

  // ترقية الحفظ من إصدارات أقدم (تُضاف خطوات هنا مع كل إصدار جديد)
  function migrate(d, now) {
    if (!d || typeof d !== 'object') return null;
    const v = Number(d.version) || 1;
    // v1 → v2: الطاقة، الأدوات، أنواع الأحواض (تُملأ بقيمها الافتراضية في normalize)
    if (v < 2) { d.energy = DATA.ENERGY_MAX; d.energyDay = ''; }
    // v2 → v3: العصافير والشبكات والفزاعة (قيم افتراضية من normalize)
    // v3 → v4: إعدادات الأهل وسجل وقت اللعب (قيم افتراضية من normalize)
    // v4 → v5: الطقس، طلبات الجيران، الحمام الزاجل، مكافأة الدخول، الآفات، السماد، المظلة
    // v5 → v6: البداية السريعة، المطبخ، البسطة، القطة. اللاعب القديم لا يأخذ بداية سريعة إضافية
    if (v < 6) {
      d.stats = d.stats && typeof d.stats === 'object' ? d.stats : {};
      const done = Object.values(d.stats.harvested || {}).reduce((a, b) => a + (Number(b) || 0), 0);
      d.stats.quickUsed = Math.min(DATA.QUICK_START.COUNT, done);
    }
    // v6 → v7: الزينة والتحديات والشرح. اللاعب الحالي لا يعيد الشرح
    if (v < 7) d.tutorial = { step: 'done', plot: -1 };
    // v7 → v8: نباتات ومستويات جديدة، الخم والخلية، القصة، الدفتر، الألعاب، المناسبات (قيم افتراضية)
    return normalize(d, now);
  }

  // نسخة سليمة احتياطية، ومكان للحفظ الخربان حتى ما ينكتب فوقه
  const BACKUP_KEY = `${DATA.SAVE_KEY}_backup`;
  const BROKEN_KEY = `${DATA.SAVE_KEY}_broken`;
  let recovered = null; // 'backup' = رجعنا لآخر نسخة سليمة، 'broken' = ما في نسخة سليمة

  function parse(raw, now) {
    try { return raw ? migrate(JSON.parse(raw), now) : null; } catch (e) { return null; }
  }
  const read = key => { try { return localStorage.getItem(key); } catch (e) { return null; } };
  const write = (key, v) => { try { localStorage.setItem(key, v); return true; } catch (e) { return false; } };

  function load(now) {
    const raw = read(DATA.SAVE_KEY);
    if (!raw) return null;
    const s = parse(raw, now);
    if (s) {
      write(BACKUP_KEY, raw);
      return s;
    }
    console.warn('الحفظ خربان، منرجع لآخر نسخة سليمة');
    write(BROKEN_KEY, raw);
    const b = parse(read(BACKUP_KEY), now);
    recovered = b ? 'backup' : 'broken';
    return b;
  }

  // النسخة السليمة بتتحدّث كل دقيقتين وقت اللعب، حتى ما يضيع تقدّم الجلسة لو خرب الحفظ
  let lastBackup = 0;
  function save(state) {
    try {
      const json = JSON.stringify(state);
      localStorage.setItem(DATA.SAVE_KEY, json);
      if (Date.now() - lastBackup > 2 * DATA.MIN) {
        lastBackup = Date.now();
        write(BACKUP_KEY, json);
      }
      return true;
    } catch (e) {
      console.warn('تعذّر الحفظ', e);
      return false;
    }
  }

  function clear() {
    try {
      localStorage.removeItem(DATA.SAVE_KEY);
      localStorage.removeItem(BACKUP_KEY);
    } catch (e) { /* لا شيء */ }
  }

  return { fresh, load, save, clear, migrate, freshParent, get recovered() { return recovered; } };
})();
