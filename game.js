'use strict';
/* =========================================================
   game.js — منطق اللعبة: النمو بالوقت، الزراعة، السقاية، الحصاد، البيع،
   الطاقة اليومية، الخبرة والمستويات، الأحواض والترقيات والأدوات
   ---------------------------------------------------------
   النمو يُخزَّن كـ "تقدّم" (ميلي ثانية من النمو المتراكم) وليس كوقت زراعة،
   لذلك تغيير ساعة الجهاز للخلف لا يُنتج تقدماً سالباً أبداً.

   قاعدة العطش:
   - النبتة تحتاج سقاية عند الزراعة، ثم تعطش عند كل "محطة" (ربع مدة النمو، 10 دقائق على الأقل)
     لكن فقط أثناء اللعب.
   - أثناء الغياب (اللعبة مغلقة) التربة تحفظ الرطوبة: النبتة المسقية تكمل نموها
     ولا تعطش. أما النبتة التي كانت عطشانة لحظة الإغلاق فتبقى متوقفة (بلا أي خسارة).
   - الحوض الذي فيه رشاش أوتوماتيكي لا يعطش أبداً.

   الجدّة تسقي عنك: إذا غاب الطفل أكثر من 24 ساعة تُحسب كل النباتات العطشانة
   وكأنها سُقيت مرة واحدة خلال الغياب، وتظهر رسالة لطيفة عند العودة.

   العصافير: تزور النباتات التي تكبر أثناء اللعب فقط، وتبطئ نموها وهي واقفة.
   لا تأكل شيئاً ولا تُفقد أي تقدم، وتطير لوحدها بعد قليل أو عند إغلاق اللعبة.
   ========================================================= */

const Game = (() => {
  let state = null;
  const listeners = {};

  function on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); }
  function emit(evt, payload) { (listeners[evt] || []).forEach(fn => fn(payload)); }

  let dirty = false;
  let savingEnabled = true;
  function markDirty() { dirty = true; }
  let saveWarned = false;
  function save() {
    if (!savingEnabled) return;
    const ok = SaveStore.save(state);
    dirty = false;
    if (!ok && !saveWarned) { saveWarned = true; emit('saveFailed'); }
    if (ok) saveWarned = false;
  }
  function stopSaving() { savingEnabled = false; }
  function saveIfDirty() { if (dirty) save(); }
  function commit() { markDirty(); save(); emit('change'); }

  function init() {
    const now = Date.now();
    state = SaveStore.load(now) || SaveStore.fresh(now);
    tick(now);
    save();
    return state;
  }

  // رسائل تنتظر الواجهة لتعرضها (مثل زيارة الجدّة)
  const notices = [];
  function takeNotices() { return notices.splice(0); }

  // أثناء شاشات النوم ووقت المدرسة وانتهاء الوقت: لا عصافير
  let paused = false;
  function setPaused(v) {
    paused = !!v;
    if (paused && state) clearBirds();
  }

  const isFirstRun = () => !state.roofName;
  const plant = id => DATA.PLANTS[id];
  // المظلة تجعل الحوض يعطش نص المرات
  const waterInterval = (p, plot) =>
    Math.max(DATA.MIN_WATER_INTERVAL, p.growMs * DATA.WATER_FRACTION) * (plot && plot.umbrella ? DATA.UMBRELLA_WATER_MULT : 1);
  // لحد 9 أحواض 3 أعمدة، وبعدها 4. الواجهة والتلقيح بيستعملوا نفس الرقم
  const plotCols = n => (n <= 9 ? 3 : 4);

  // الطقس المشمس يسرّع، والعصفور والدودة يبطئان (الدودة لا تبطئ أثناء الغياب)
  function growthRate(crop, away) {
    let r = DATA.WEATHER[state.weather.type].growth;
    if (crop && crop.bird) r *= DATA.BIRDS.SLOW;
    if (crop && crop.pest && !away) r *= DATA.PESTS.SLOW;
    // quick: البداية السريعة (أول 5 نباتات بدقيقة)، ومع tutorial نبتة الشرح الأولى بـ 30 ثانية
    if (crop && crop.quick) r *= plant(crop.plantId).growMs / (crop.tutorial ? DATA.TUTORIAL_GROW_MS : DATA.QUICK_START.MS);
    if (crop && DATA.PLANT_SEASON[crop.plantId] === season()) r *= DATA.SEASON_BOOST;
    return r;
  }

  /* ---------- الوقت ---------- */

  // اللعبة مفتوحة بس مخفية أو على شاشة قفل: الوقت بينحسب غياب
  // (ما في عطش، ولا عصافير، ولا دود بيبطّئ، والجدّة بتمر بعد 24 ساعة)
  let idle = false;
  let idleSince = 0;
  let idleGrandma = false;
  function setIdle(v) { idle = !!v; }

  // إرجاع الساعة: رجعة صغيرة (أقل من يومين) بتجمّد الوقت لحد ما الساعة تلحق،
  // حتى ما ينربح وقت بالتقديم والترجيع بكم ساعة. رجعة كبيرة (غالباً تصليح ساعة كانت غلط)
  // بتنقبل فوراً، ومواعيد الهدايا اليومية بترجع لليوم الحالي بدون ما ينعطى شي هلّق.
  // هيك ما في تجميد طويل أبداً. منع الغش بالساعة كلياً مش ممكن بلعبة بتشتغل بدون إنترنت
  const CLOCK_FIX = 2 * DATA.DAY;

  function acceptClockFix(now) {
    const key = dayKey(now);
    state.lastSeen = now;
    if (state.energyDay > key) state.energyDay = key;
    if (state.weather.day > key) state.weather.day = key;
    if (state.login.lastDay > key) state.login.lastDay = key;
    if (state.pigeon.lastFedDay > key) state.pigeon.lastFedDay = key;
    if (state.games.day > key) state.games.day = key;
    if (state.cat.day > key) state.cat.day = key;
    for (const id of Object.keys(state.farm)) if (state.farm[id].since > now) state.farm[id].since = now;
    markDirty();
  }

  function tick(now) {
    if (state.lastSeen - now > CLOCK_FIX) acceptClockFix(now);
    refreshEnergy(now);
    refreshDay(now);
    farmTick(now);
    let dt = now - state.lastSeen;
    if (!Number.isFinite(dt) || dt < 0) {
      if (!Number.isFinite(state.lastSeen)) state.lastSeen = now;
      clearBirds();
      markDirty();
      return;
    }
    if (dt === 0) return;
    // الجدّة مرة وحدة بس، سواء الغياب كان والصفحة مسكّرة أو مخفية
    let visited = false;
    if (dt > DATA.GRANDMA_AFTER) { grandmaVisit(); visited = true; }
    if (idle) {
      if (!idleSince) { idleSince = now; idleGrandma = visited; }
      if (!idleGrandma && now - idleSince > DATA.GRANDMA_AFTER) { idleGrandma = true; if (!visited) grandmaVisit(); }
    } else {
      idleSince = 0;
    }
    dt = Math.min(dt, DATA.MAX_CATCHUP); // قفزة كبيرة للأمام = 7 أيام كحد أقصى
    state.lastSeen = now;
    const away = idle || dt > DATA.AWAY_THRESHOLD;
    if (away) clearBirds(); // أثناء الغياب لا توجد عصافير
    state.plots.forEach((plot, i) => grow(plot, dt, away, i));
    if (!away && !paused && state.tutorial.step === 'done') { birdTick(now, dt); pestTick(now, dt); }
    markDirty();
  }

  // الجدّة تسقي كل نبتة عطشانة مرة واحدة، والغياب بعدها لا يعطّش النباتات
  function grandmaVisit() {
    let watered = 0;
    let planted = 0;
    state.plots.forEach(plot => {
      const c = plot.crop;
      if (!c) return;
      planted++;
      if (c.thirsty && c.progress < plant(c.plantId).growMs) {
        c.thirsty = false;
        watered++;
      }
    });
    notices.push({ type: 'grandma', watered, planted });
  }

  /* ---------- نقطة التوقف: سطحك مرتاح ---------- */

  function restInfo() {
    let ready = 0, thirsty = 0, empty = 0, growing = 0;
    let nextMs = Infinity;
    state.plots.forEach((plot, i) => {
      const c = cropInfo(i);
      if (!c) { empty++; return; }
      if (c.ready) ready++;
      else if (c.thirsty) thirsty++;
      else { growing++; nextMs = Math.min(nextMs, c.remainingMs); }
    });
    const unlocked = DATA.PLANT_ORDER.map(plant).filter(isUnlocked);
    const cheapest = Math.min(...unlocked.map(p => p.seedPrice));
    const storage = goods().reduce((a, g) => a + g.count * g.price, 0);
    const hasSeeds = Object.keys(state.seeds).length > 0;
    const canPlant = empty > 0 && (hasSeeds || state.coins + storage >= cheapest);
    const outOfEnergy = state.energy < DATA.ENERGY_WATER;
    const resting = ready === 0 && (outOfEnergy || (thirsty === 0 && !canPlant));
    return { resting, outOfEnergy, growing, nextMs: Number.isFinite(nextMs) ? nextMs : null };
  }

  /* ---------- العصافير ---------- */

  let birdClock = 0;

  function birdTick(now, dt) {
    const B = DATA.BIRDS;
    // العصفور يطير لوحده بعد قليل، أو عندما تجهز النبتة
    state.plots.forEach((plot, i) => {
      const c = plot.crop;
      if (c && c.bird && (now - c.bird > B.STAY_MS || c.bird > now || c.progress >= plant(c.plantId).growMs)) {
        c.bird = 0;
        emit('birdLeave', { index: i, shooed: false });
      }
    });

    birdClock += dt;
    if (birdClock < B.CHECK_MS) return;
    birdClock = 0;
    if (state.scarecrow) return;

    // النباتات في مراحل النمو الأكبر تجذب العصافير أكثر
    const targets = [];
    let perched = 0;
    let growing = 0;
    state.plots.forEach((plot, i) => {
      if (!plot.crop) return;
      if (plot.crop.bird) { perched++; return; }
      const info = cropInfo(i);
      if (info.ready || info.thirsty || plot.net) return; // العصفور ما بيوقف على نبتة ناطرة سقاية
      growing++;
      for (let w = 0; w <= info.stage; w++) targets.push(i);
    });
    if (!growing || perched >= B.MAX_PERCHED) return;
    if (Math.random() > Math.min(B.MAX_CHANCE, B.CHANCE_PER_PLANT * growing)) return;
    const i = targets[Math.floor(Math.random() * targets.length)];
    state.plots[i].crop.bird = now;
    emit('birdLand', i);
  }

  function clearBirds() {
    state.plots.forEach((plot, i) => {
      if (plot.crop && plot.crop.bird) {
        plot.crop.bird = 0;
        emit('birdLeave', { index: i, shooed: false });
      }
    });
  }

  function shooBird(i) {
    const c = state.plots[i] && state.plots[i].crop;
    if (!c || !c.bird) return { ok: false };
    c.bird = 0;
    emit('birdLeave', { index: i, shooed: true });
    const n = (state.stats.birdsShooed || 0) + 1;
    state.stats.birdsShooed = n;
    const rewards = [];
    if (n % DATA.GUARD.NET_EVERY === 0) {
      state.tools.net = (state.tools.net || 0) + 1;
      rewards.push('net');
    }
    if (n >= DATA.GUARD.SCARECROW_AT && !state.scarecrow) {
      state.scarecrow = true;
      rewards.push('scarecrow');
      clearBirds();
    }
    commit();
    return { ok: true, count: n, rewards };
  }

  function guardProgress() {
    const n = state.stats.birdsShooed || 0;
    const G = DATA.GUARD;
    return {
      shooed: n,
      netIn: G.NET_EVERY - (n % G.NET_EVERY),
      netDone: n % G.NET_EVERY,
      scarecrowLeft: Math.max(0, G.SCARECROW_AT - n),
    };
  }

  // سقاية تلقائية: الرشاش دائماً، والمطر مرة واحدة لكل حوض في اليوم الماطر
  function autoWater(plot, index) {
    const crop = plot.crop;
    if (!crop || !crop.thirsty) return;
    if (plot.sprinkler) {
      crop.thirsty = false;
      emit('sprinkled', index);
    } else if (state.weather.type === 'rainy' && !state.weather.rained.includes(index)) {
      crop.thirsty = false;
      state.weather.rained.push(index);
      emit('rained', index);
    }
  }

  // التقدّم بيزيد بالوقت. وقت اللعب الفعلي بيوقف عند "محطة العطش" الجاية (nextThirstAt) وبتعطش النبتة.
  // وقت الغياب أو مع الرشاش ما في وقوف: المحطات اللي انقطعت بتنحسب مسقية
  function grow(plot, dt, away, index) {
    const crop = plot.crop;
    if (!crop) return;
    const p = plant(crop.plantId);
    if (crop.progress >= p.growMs) return;
    autoWater(plot, index);
    if (crop.thirsty) return;
    const W = waterInterval(p, plot);
    const target = crop.progress + dt * growthRate(crop, away);

    if (away || plot.sprinkler) {
      crop.progress = Math.min(p.growMs, target);
      while (crop.nextThirstAt <= crop.progress) crop.nextThirstAt += W;
    } else if (crop.nextThirstAt < p.growMs && target >= crop.nextThirstAt) {
      crop.progress = Math.max(crop.progress, crop.nextThirstAt);
      crop.nextThirstAt += W;
      crop.thirsty = true;
      emit('thirsty', index);
      autoWater(plot, index);
    } else {
      crop.progress = Math.min(p.growMs, target);
    }
    if (crop.progress >= p.growMs) emit('ready', index);
  }

  /* ---------- اليوم الجديد: الطقس وطلبات الجيران ---------- */

  function refreshDay(now) {
    const key = dayKey(now);
    if (state.weather.day && key <= state.weather.day) return;
    const firstEver = !state.weather.day;
    // الطقس يُختار مرة واحدة لكل يوم
    const list = Object.values(DATA.WEATHER);
    let r = Math.random() * list.reduce((a, w) => a + w.weight, 0);
    let pick = list[0];
    for (const w of list) { r -= w.weight; if (r < 0) { pick = w; break; } }
    state.weather = { day: key, type: firstEver ? 'sunny' : pick.id, rained: [] };
    // الطلبات المنفّذة تُستبدل، وغير المنفّذة تبقى كما هي
    state.orders = state.orders.filter(o => !o.done);
    while (state.orders.length < DATA.ORDERS.SLOTS) state.orders.push(makeOrder());
    markDirty();
  }

  function makeOrder() {
    const N = DATA.ORDERS.NEIGHBORS;
    const used = state.orders.map(o => o.who);
    const free = N.map((_, i) => i).filter(i => !used.includes(i));
    const who = free[Math.floor(Math.random() * free.length)];
    // من النباتات المفتوحة، وكمية تناسب مدة النمو
    // بلا أشجار: الشجرة بتاخد أيام، والطلب ما لازم يعلق
    const plants = DATA.PLANT_ORDER.map(plant).filter(p => isUnlocked(p) && !p.repeat);
    const p = plants[Math.floor(Math.random() * plants.length)];
    const h = p.growMs / DATA.HOUR;
    const [lo, hi] = h <= 0.34 ? [3, 6] : h <= 1 ? [2, 4] : h <= 6 ? [1, 3] : [1, 2];
    return { who, plantId: p.id, qty: lo + Math.floor(Math.random() * (hi - lo + 1)), done: false };
  }

  const orderReward = o => plant(o.plantId).sellPrice * o.qty * DATA.ORDERS.REWARD_MULT;

  function fulfillOrder(k) {
    const o = state.orders[k];
    if (!o || o.done) return { ok: false, reason: 'none' };
    if ((state.crops[o.plantId] || 0) < o.qty) return { ok: false, reason: 'crops' };
    state.crops[o.plantId] -= o.qty;
    if (!state.crops[o.plantId]) delete state.crops[o.plantId];
    const coins = orderReward(o);
    state.coins += coins;
    state.stats.earned += coins;
    o.done = true;
    commit();
    return { ok: true, coins, order: o };
  }

  const canFulfill = o => !o.done && (state.crops[o.plantId] || 0) >= o.qty;

  /* ---------- هدايا ثابتة: الحمام الزاجل ومكافأة الدخول ---------- */

  function giveGift(g) {
    if (g.coins) state.coins += g.coins;
    if (g.seeds) for (const id of Object.keys(g.seeds)) state.seeds[id] = (state.seeds[id] || 0) + g.seeds[id];
  }

  const pigeonWaiting = (now = Date.now()) => dayKey(now) > state.pigeon.lastFedDay;

  function feedPigeon(now = Date.now()) {
    if (!pigeonWaiting(now)) return { ok: false };
    const gift = DATA.PIGEON_GIFTS[state.pigeon.visits % DATA.PIGEON_GIFTS.length];
    giveGift(gift);
    state.pigeon.visits++;
    state.pigeon.lastFedDay = dayKey(now);
    commit();
    return { ok: true, gift };
  }

  // أول دخول في كل يوم: نعدّ الأيام الكلية. اليوم الأول = هدية البداية
  function claimLogin(now = Date.now()) {
    const key = dayKey(now);
    if (key <= state.login.lastDay) return null;
    state.login.lastDay = key;
    state.login.days++;
    let reward = null;
    if (state.login.days > 1) {
      reward = DATA.LOGIN_REWARDS[(state.login.days - 2) % DATA.LOGIN_REWARDS.length];
      giveGift(reward);
    }
    commit();
    return { days: state.login.days, reward, weather: DATA.WEATHER[state.weather.type] };
  }

  /* ---------- الآفات ---------- */

  let pestClock = 0;

  function pestTick(now, dt) {
    const P = DATA.PESTS;
    pestClock += dt;
    if (pestClock < P.CHECK_MS) return;
    pestClock = 0;
    const growing = [];
    let pests = 0;
    state.plots.forEach((plot, i) => {
      if (!plot.crop) return;
      if (plot.crop.pest) { pests++; return; }
      if (plot.crop.progress < plant(plot.crop.plantId).growMs) growing.push(i);
    });
    if (!growing.length || pests >= P.MAX) return;
    if (Math.random() > Math.min(P.MAX_CHANCE, P.CHANCE_PER_PLANT * growing.length)) return;
    const i = growing[Math.floor(Math.random() * growing.length)];
    state.plots[i].crop.pest = now;
    emit('pest', i);
  }

  function removePest(i) {
    const c = state.plots[i] && state.plots[i].crop;
    if (!c || !c.pest) return { ok: false };
    c.pest = 0;
    state.stats.pestsRemoved = (state.stats.pestsRemoved || 0) + 1;
    commit();
    return { ok: true };
  }

  /* ---------- السماد ---------- */

  function fertilize(i) {
    const t = DATA.TOOLS.fertilizer;
    const plot = state.plots[i];
    const info = cropInfo(i);
    if (!info) return { ok: false, reason: 'empty' };
    if (info.ready) return { ok: false, reason: 'ready' };
    if (plot.crop.fert) return { ok: false, reason: 'done' };
    if (!state.tools.fertilizer) return { ok: false, reason: 'none' };
    if (!spendEnergy(t.energy)) return { ok: false, reason: 'energy' };
    state.tools.fertilizer--;
    if (!state.tools.fertilizer) delete state.tools.fertilizer;
    const c = plot.crop;
    const p = info.plant;
    c.progress += (p.growMs - c.progress) * t.boost;
    c.fert = true;
    const W = waterInterval(p, plot);
    while (c.nextThirstAt <= c.progress) c.nextThirstAt += W;
    commit();
    return { ok: true };
  }

  /* ---------- الطاقة اليومية ---------- */

  // مفتاح اليوم يبدأ الساعة 6 صباحاً بتوقيت الجهاز
  function dayKey(now) {
    const d = new Date(now - DATA.ENERGY_RESET_HOUR * DATA.HOUR);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function refreshEnergy(now) {
    const key = dayKey(now);
    const last = state.energyDay;
    if (!last || key > last) {
      // صباح جديد: الطاقة تتجدد بالكامل مرة واحدة
      state.energy = DATA.ENERGY_MAX;
      state.energyDay = key;
      markDirty();
    }
  }

  function spendEnergy(n) {
    if (state.energy < n) return false;
    state.energy -= n;
    return true;
  }

  /* ---------- الخبرة والمستويات ---------- */

  function levelInfo(xp = state.xp) {
    let level = 1;
    let left = xp;
    while (left >= DATA.xpToNext(level)) {
      left -= DATA.xpToNext(level);
      level++;
    }
    return { level, into: left, need: DATA.xpToNext(level) };
  }
  const level = () => levelInfo().level;

  // ما يُفتح عند الوصول لمستوى معيّن
  function unlocksAt(L) {
    const list = [];
    DATA.PLANT_ORDER.forEach(id => { const p = plant(id); if (p.unlockLevel === L) list.push({ type: 'plant', plant: p }); });
    DATA.PLOT_UNLOCKS.forEach(u => { if (u.level === L) list.push({ type: 'plot' }); });
    DATA.TIER_ORDER.forEach(id => { const t = DATA.TIERS[id]; if (t.level === L && t.price) list.push({ type: 'tier', tier: t }); });
    DATA.TOOL_ORDER.forEach(id => { const t = DATA.TOOLS[id]; if (t.level === L) list.push({ type: 'tool', tool: t }); });
    DATA.DECOR_ORDER.forEach(id => { const d = DATA.DECOR[id]; if (!d.challenge && !d.album && d.level === L) list.push({ type: 'decor', decor: d }); });
    DATA.FARM_ORDER.forEach(id => { const f = DATA.FARM[id]; if (f.level === L) list.push({ type: 'farm', farm: f }); });
    DATA.STORY.forEach(c => { if (c.level === L && L > 1) list.push({ type: 'story', chapter: c }); });
    DATA.RECIPE_ORDER.forEach(id => { const r = DATA.RECIPES[id]; if (r.level === L && L > 1) list.push({ type: 'recipe', recipe: r }); });
    return list;
  }

  /* ---------- معلومات للعرض ---------- */

  function cropInfo(i) {
    const plot = state.plots[i];
    const crop = plot && plot.crop;
    if (!crop) return null;
    const p = plant(crop.plantId);
    const pct = Math.min(1, crop.progress / p.growMs);
    const ready = pct >= 1;
    let stage = 0;
    if (ready) stage = 3;
    else if (pct >= DATA.STAGE_FLOWER) stage = 2;
    else if (pct >= DATA.STAGE_SPROUT) stage = 1;
    // الشجرة المثمرة بعد أول حصاد تبقى كبيرة ومزهرة
    if (crop.harvests > 0 && stage < 2) stage = 2;
    return {
      plant: p,
      pct,
      stage,
      ready,
      thirsty: !ready && crop.thirsty,
      remainingMs: ready ? 0 : (p.growMs - crop.progress) / growthRate(crop, false),
      harvestNo: crop.harvests + 1,
      harvestsTotal: p.repeat ? p.repeat.harvests : 1,
    };
  }

  const sum = obj => Object.values(obj).reduce((a, b) => a + b, 0);
  const cropCount = () => sum(state.crops) + sum(state.products);
  const isUnlocked = p => level() >= p.unlockLevel;
  const tierOf = i => DATA.TIERS[state.plots[i].tier];

  function nextTier(i) {
    const idx = DATA.TIER_ORDER.indexOf(state.plots[i].tier);
    const id = DATA.TIER_ORDER[idx + 1];
    return id ? DATA.TIERS[id] : null;
  }

  function nextPlot() {
    const n = state.plots.length;
    if (n >= DATA.MAX_PLOTS) return null;
    const u = DATA.PLOT_UNLOCKS[n - DATA.START_PLOTS];
    return { number: n + 1, ...u, levelOk: level() >= u.level, coinsOk: state.coins >= u.price };
  }

  /* ---------- الأفعال ---------- */

  function buySeed(plantId, n = 1) {
    const p = plant(plantId);
    if (!p) return { ok: false, reason: 'unknown' };
    if (!isUnlocked(p)) return { ok: false, reason: 'level' };
    const cost = p.seedPrice * n;
    if (state.coins < cost) return { ok: false, reason: 'coins' };
    state.coins -= cost;
    state.seeds[plantId] = (state.seeds[plantId] || 0) + n;
    commit();
    return { ok: true };
  }

  function plantSeed(i, plantId) {
    const plot = state.plots[i];
    const p = plant(plantId);
    if (!plot || !p) return { ok: false, reason: 'unknown' };
    if (plot.crop) return { ok: false, reason: 'occupied' };
    if (!state.seeds[plantId]) return { ok: false, reason: 'noSeeds' };
    state.seeds[plantId]--;
    if (!state.seeds[plantId]) delete state.seeds[plantId];
    // نبتة الشرح الأولى لا تُحسب من البداية السريعة
    const tutorial = state.tutorial.step === 'plant';
    const quick = tutorial || state.stats.quickUsed < DATA.QUICK_START.COUNT;
    if (quick && !tutorial) state.stats.quickUsed++;
    if (tutorial) { state.tutorial.step = 'water'; state.tutorial.plot = i; }
    plot.crop = {
      plantId,
      progress: 0,
      nextThirstAt: quick ? p.growMs : waterInterval(p, plot), // البداية السريعة: سقاية الزراعة فقط
      thirsty: true, // تحتاج سقاية عند الزراعة (إلا إذا سقاها الرشاش أو المطر)
      quick,
      tutorial,
      harvests: 0,
      bird: 0,
      pest: 0,
      fert: false,
      plantedAt: Date.now(),
    };
    autoWater(plot, i);
    const autoWatered = !plot.crop.thirsty;
    commit();
    return { ok: true, quick: quick && !tutorial, sprinkled: autoWatered, rained: autoWatered && !plot.sprinkler };
  }

  function water(i) {
    const info = cropInfo(i);
    if (!info) return { ok: false, reason: 'empty' };
    if (info.ready) return { ok: false, reason: 'ready' };
    if (!info.thirsty) return { ok: false, reason: 'notThirsty' };
    if (!spendEnergy(DATA.ENERGY_WATER)) return { ok: false, reason: 'energy' };
    state.plots[i].crop.thirsty = false;
    commit();
    return { ok: true };
  }

  function harvest(i) {
    const info = cropInfo(i);
    if (!info || !info.ready) return { ok: false, reason: 'notReady' };
    const p = info.plant;
    const plot = state.plots[i];
    const levelBefore = level();

    // التلقيح: نبتة جارة مناسبة + خلية نحل = نسخة ملوّنة بدل العادية
    const hybrid = hybridFor(i, p.id);
    const got = hybrid ? hybrid.result : p.id;
    const firstFind = !!hybrid && !state.stats.discovered[got];
    if (hybrid) state.stats.discovered[got] = true;
    state.crops[got] = (state.crops[got] || 0) + 1;
    state.xp += p.xp;
    // مكافأة نوع الحوض تُدفع مباشرة عند الحصاد
    const bonus = Math.round(p.sellPrice * tierOf(i).bonus);
    state.coins += bonus;
    const count = state.stats.harvested[p.id] || 0;
    state.stats.harvested[p.id] = count + 1;

    const crop = plot.crop;
    crop.harvests++;
    if (p.repeat && crop.harvests < p.repeat.harvests) {
      // شجرة مثمرة: تبدأ دورة ثمار جديدة
      crop.progress = 0;
      crop.nextThirstAt = waterInterval(p, plot);
      crop.thirsty = true;
      crop.pest = 0;
      crop.fert = false;
      crop.quick = false;
      crop.tutorial = false;
      autoWater(plot, i);
    } else {
      plot.crop = null;
    }

    const levelAfter = level();
    commit();
    const levelUps = [];
    for (let L = levelBefore + 1; L <= levelAfter; L++) levelUps.push({ level: L, unlocks: unlocksAt(L) });
    // المعلومات تتناوب بالترتيب (بلا عشوائية)
    return { ok: true, plant: p, xp: p.xp, bonus, fact: p.facts[count % p.facts.length], levelUps, hybrid: hybrid ? { id: got, first: firstFind } : null };
  }

  const sellPriceFor = id => (plant(id) ? plant(id).sellPrice : DATA.EXTRA_GOODS[id] ? DATA.EXTRA_GOODS[id].price : 0);
  const itemName = id => (plant(id) || DATA.EXTRA_GOODS[id]).name;

  function sell(plantId, n = 1) {
    const have = state.crops[plantId] || 0;
    n = Math.min(n, have);
    if (n <= 0) return { ok: false, reason: 'none' };
    const coins = sellPriceFor(plantId) * n;
    state.crops[plantId] = have - n;
    if (!state.crops[plantId]) delete state.crops[plantId];
    state.coins += coins;
    state.stats.sold += n;
    state.stats.earned += coins;
    commit();
    return { ok: true, coins };
  }

  function sellAll() {
    let coins = 0;
    for (const id of Object.keys(state.crops)) {
      const r = sell(id, state.crops[id]);
      if (r.ok) coins += r.coins;
    }
    for (const id of Object.keys(state.products)) {
      const r = sellProduct(id, state.products[id]);
      if (r.ok) coins += r.coins;
    }
    return coins > 0 ? { ok: true, coins } : { ok: false, reason: 'none' };
  }

  /* ---------- مطبخ السطح ---------- */

  const recipeUnlocked = r => level() >= r.level;
  const canCook = r => recipeUnlocked(r) && Object.keys(r.needs).every(id => (state.crops[id] || 0) >= r.needs[id]);

  function cook(id) {
    const r = DATA.RECIPES[id];
    if (!r || !canCook(r)) return { ok: false };
    for (const pid of Object.keys(r.needs)) {
      state.crops[pid] -= r.needs[pid];
      if (!state.crops[pid]) delete state.crops[pid];
    }
    state.products[id] = (state.products[id] || 0) + 1;
    state.stats.cooked++;
    state.stats.cookedBy[id] = (state.stats.cookedBy[id] || 0) + 1;
    commit();
    return { ok: true, recipe: r };
  }

  function sellProduct(id, n = 1) {
    const have = state.products[id] || 0;
    n = Math.min(n, have);
    if (n <= 0) return { ok: false, reason: 'none' };
    const coins = DATA.RECIPES[id].price * n;
    state.products[id] = have - n;
    if (!state.products[id]) delete state.products[id];
    state.coins += coins;
    state.stats.sold += n;
    state.stats.earned += coins;
    commit();
    return { ok: true, coins };
  }

  /* ---------- بسطة الحارة ---------- */

  // كل ما في المخزن من محصول ومنتجات
  function goods() {
    const list = [];
    DATA.PLANT_ORDER.forEach(id => {
      if (state.crops[id]) list.push({ kind: 'crop', id, name: plant(id).name, count: state.crops[id], price: sellPriceFor(id) });
    });
    DATA.EXTRA_ORDER.forEach(id => {
      if (state.crops[id]) list.push({ kind: 'crop', id, name: itemName(id), count: state.crops[id], price: sellPriceFor(id) });
    });
    DATA.RECIPE_ORDER.forEach(id => {
      if (state.products[id]) list.push({ kind: 'product', id, name: DATA.RECIPES[id].name, count: state.products[id], price: DATA.RECIPES[id].price });
    });
    return list;
  }

  const stallPrice = g => Math.round(g.price * DATA.STALL.TIP);

  function stallSell(kind, id) {
    const g = goods().find(x => x.kind === kind && x.id === id);
    if (!g) return { ok: false };
    const store = kind === 'crop' ? state.crops : state.products;
    store[id]--;
    if (!store[id]) delete store[id];
    const coins = stallPrice(g);
    state.coins += coins;
    state.stats.sold++;
    state.stats.stallSold++;
    state.stats.earned += coins;
    commit();
    return { ok: true, coins };
  }

  /* ---------- الزينة ---------- */

  const decorUnlocked = d => !d.challenge && !d.album && level() >= d.level;

  function buyDecor(id) {
    const d = DATA.DECOR[id];
    if (!d || d.challenge || d.album || id in state.decor) return { ok: false, reason: 'unknown' };
    if (!decorUnlocked(d)) return { ok: false, reason: 'level' };
    if (state.coins < d.price) return { ok: false, reason: 'coins' };
    state.coins -= d.price;
    state.decor[id] = true;
    commit();
    return { ok: true, decor: d };
  }

  function toggleDecor(id) {
    if (!(id in state.decor)) return { ok: false };
    state.decor[id] = !state.decor[id];
    commit();
    return { ok: true, shown: state.decor[id] };
  }

  /* ---------- تحدي الواقع الأسبوعي ---------- */

  const weekKey = now => String(Math.floor(now / (7 * DATA.DAY)));

  function currentChallenge(now = Date.now()) {
    const c = state.challenge;
    if (c.lastWeek === weekKey(now)) return null;
    return DATA.CHALLENGES.find(x => !c.done.includes(x.id)) || null;
  }

  function completeChallenge(now = Date.now()) {
    const ch = currentChallenge(now);
    if (!ch) return { ok: false };
    state.challenge.done.push(ch.id);
    state.challenge.lastWeek = weekKey(now);
    state.decor[ch.decor] = true;
    commit();
    return { ok: true, challenge: ch, decor: DATA.DECOR[ch.decor] };
  }

  /* ---------- الفصول ---------- */

  // حسب شهر الجهاز (نصف الكرة الشمالي)
  function season(now = Date.now()) {
    const m = new Date(now).getMonth();
    if (m === 11 || m <= 1) return 'winter';
    if (m <= 4) return 'spring';
    if (m <= 7) return 'summer';
    return 'autumn';
  }

  /* ---------- الخم والخلية ---------- */

  // الإنتاج بالطوابع الزمنية، يوقف لما يمتلي العش، والساعة للخلف ما بتعمل إنتاج سالب
  function farmTick(now) {
    for (const id of DATA.FARM_ORDER) {
      const def = DATA.FARM[id];
      if (!state.farm[id]) {
        if (level() >= def.level) { state.farm[id] = { stock: 1, since: now }; markDirty(); }
        continue;
      }
      const f = state.farm[id];
      if (now < f.since) continue; // الساعة رجعت شوي: منستنّى تلحق (والرجعة الكبيرة بتصلّحها acceptClockFix)
      if (f.stock >= def.cap) { f.since = now; continue; }
      const n = Math.floor((now - f.since) / def.everyMs);
      if (n > 0) {
        f.stock = Math.min(def.cap, f.stock + n);
        f.since = f.stock >= def.cap ? now : f.since + n * def.everyMs;
        markDirty();
      }
    }
  }

  function farmInfo(id, now = Date.now()) {
    const def = DATA.FARM[id];
    const f = state.farm[id];
    if (!f) return { def, owned: false };
    const full = f.stock >= def.cap;
    return { def, owned: true, stock: f.stock, full, nextMs: full ? 0 : Math.max(0, def.everyMs - (now - f.since)) };
  }

  function collectFarm(id) {
    const f = state.farm[id];
    if (!f || !f.stock) return { ok: false };
    const def = DATA.FARM[id];
    const n = f.stock;
    if (f.stock >= def.cap) f.since = Date.now();
    f.stock = 0;
    state.crops[def.good] = (state.crops[def.good] || 0) + n;
    commit();
    return { ok: true, n, good: DATA.EXTRA_GOODS[def.good] };
  }

  /* ---------- التلقيح ---------- */

  function neighbors(i) {
    const n = state.plots.length;
    const cols = plotCols(n);
    const out = [i - cols, i + cols];
    if (i % cols) out.push(i - 1);
    if ((i + 1) % cols) out.push(i + 1);
    return out.filter(k => k >= 0 && k < n);
  }

  function hybridFor(i, plantId) {
    if (!state.farm.hive) return null;
    const near = neighbors(i).map(k => state.plots[k].crop && state.plots[k].crop.plantId).filter(Boolean);
    return DATA.HYBRIDS.find(h => h.a === plantId && near.includes(h.b)) || null;
  }

  /* ---------- قصة الجدّة ---------- */

  function chapters() {
    const L = level();
    return DATA.STORY.map((c, k) => ({ ...c, index: k, unlocked: L >= c.level, read: state.story.read.includes(k) }));
  }
  const unreadChapters = () => chapters().filter(c => c.unlocked && !c.read).length;

  function readChapter(k) {
    const c = chapters()[k];
    if (!c || !c.unlocked || c.read) return { ok: false, coins: 0 };
    state.story.read.push(k);
    state.coins += c.coins;
    commit();
    return { ok: true, coins: c.coins };
  }

  /* ---------- دفتر المزارع ---------- */

  function albumPage(id) {
    const st = state.stats;
    let items;
    if (id === 'plants') items = DATA.PLANT_ORDER.map(k => ({ id: k, done: !!st.harvested[k] }));
    else if (id === 'kitchen') items = DATA.RECIPE_ORDER.map(k => ({ id: k, done: !!st.cookedBy[k] }));
    else items = DATA.HYBRIDS.map(h => ({ id: h.result, done: !!st.discovered[h.result] }));
    const done = items.filter(x => x.done).length;
    return { items, done, total: items.length, complete: done === items.length, claimed: state.album.claimed.includes(id) };
  }

  function claimAlbum(id) {
    const pg = DATA.ALBUM_PAGES.find(x => x.id === id);
    const info = pg && albumPage(id);
    if (!info || !info.complete || info.claimed) return { ok: false };
    state.album.claimed.push(id);
    state.decor[pg.decor] = true;
    commit();
    return { ok: true, decor: DATA.DECOR[pg.decor] };
  }

  /* ---------- ألعاب الانتظار ---------- */

  function gamesLeft(now = Date.now()) {
    const g = state.games;
    const key = dayKey(now);
    if (key > g.day) return DATA.GAMES.DAILY_REWARDS;
    if (key < g.day) return 0;
    return Math.max(0, DATA.GAMES.DAILY_REWARDS - g.rewards);
  }

  function gameReward(kind, now = Date.now()) {
    const g = state.games;
    const key = dayKey(now);
    if (key > g.day) { g.day = key; g.rewards = 0; }
    if (key < g.day) return 0;
    if (g.rewards >= DATA.GAMES.DAILY_REWARDS) return 0;
    const coins = kind === 'memory' ? DATA.GAMES.MEMORY_COINS : DATA.GAMES.QUIZ_COINS;
    g.rewards++;
    state.coins += coins;
    commit();
    return coins;
  }

  /* ---------- المناسبات ---------- */

  function hijri(now) {
    try {
      const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });
      // بعض الأجهزة ما بتدعم الهجري وبترجّع التاريخ الميلادي بصمت
      if (!String(fmt.resolvedOptions().calendar).startsWith('islamic')) return null;
      const parts = fmt.formatToParts(new Date(now));
      const get = t => Number(String((parts.find(x => x.type === t) || {}).value || '').replace(/\D/g, ''));
      return { d: get('day'), m: get('month'), y: get('year') || get('relatedYear') };
    } catch (e) {
      return null;
    }
  }

  function currentEvent(now = Date.now()) {
    const h = hijri(now);
    if (h) {
      if ((h.m === 10 && h.d <= 3) || (h.m === 12 && h.d >= 10 && h.d <= 13)) return { ...DATA.EVENTS.eid, key: `eid-${h.y}-${h.m}` };
      if (h.m === 9) return { ...DATA.EVENTS.ramadan, key: `ramadan-${h.y}` };
    }
    const d = new Date(now);
    if ((d.getMonth() === 9 && d.getDate() >= 15) || d.getMonth() === 10) return { ...DATA.EVENTS.olive, key: `olive-${d.getFullYear()}` };
    return null;
  }

  // تهنئة مرة واحدة لكل مناسبة، ومعها زينتها هدية
  function eventGreeting(now = Date.now()) {
    const ev = currentEvent(now);
    if (!ev || state.events.seen.includes(ev.key)) return null;
    state.events.seen.push(ev.key);
    const gift = !(ev.decor in state.decor);
    if (gift) state.decor[ev.decor] = true;
    commit();
    return { ...ev, gift: gift ? DATA.DECOR[ev.decor] : null };
  }

  /* ---------- الشرح التفاعلي ---------- */

  function tutorialTick() {
    const t = state.tutorial;
    const before = t.step;
    if (t.step === 'done' || t.step === 'plant') return before;
    const info = cropInfo(t.plot);
    if (t.step === 'water' && (!info || !info.thirsty)) t.step = 'wait';
    if (t.step === 'wait' && (!info || info.ready)) t.step = 'harvest';
    if (t.step === 'harvest' && !info) t.step = 'sell';
    if (t.step === 'sell' && (state.stats.sold > 0 || state.stats.earned > 0)) t.step = 'done'; // بيع أو بسطة أو طلب جيران
    if (t.step !== before) markDirty();
    return t.step;
  }

  function skipTutorial() {
    state.tutorial.step = 'done';
    commit();
  }

  /* ---------- قطة السطح ---------- */

  function setCatName(name) {
    const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, DATA.CAT.MAX_NAME);
    state.cat.name = clean || DATA.CAT.DEFAULT_NAME;
    commit();
  }

  // القلوب تزيد فقط، بحد أقصى يومي حتى لا تتحول إلى واجب
  function catHeart(now = Date.now()) {
    const c = state.cat;
    const key = dayKey(now);
    if (key > c.day) { c.day = key; c.dayHearts = 0; }
    if (key < c.day) return { gained: false };
    if (c.dayHearts >= DATA.CAT.DAY_HEARTS) return { gained: false };
    c.dayHearts++;
    c.hearts++;
    commit();
    return { gained: true, milestone: DATA.CAT.MILESTONES.find(m => m.hearts === c.hearts) || null };
  }

  const catItems = () => DATA.CAT.MILESTONES.filter(m => state.cat.hearts >= m.hearts);

  function buyTool(toolId) {
    const t = DATA.TOOLS[toolId];
    if (!t) return { ok: false, reason: 'unknown' };
    if (t.reward || t.retired) return { ok: false, reason: 'reward' };
    if (level() < t.level) return { ok: false, reason: 'level' };
    if (state.coins < t.price) return { ok: false, reason: 'coins' };
    state.coins -= t.price;
    state.tools[toolId] = (state.tools[toolId] || 0) + 1;
    commit();
    return { ok: true };
  }

  // تركيب أداة على حوض (رشاش أو شبكة)، وتبقى عليه دائماً
  function installTool(i, toolId) {
    const plot = state.plots[i];
    if (!plot || !DATA.TOOLS[toolId] || DATA.TOOLS[toolId].use) return { ok: false, reason: 'unknown' };
    if (plot[toolId]) return { ok: false, reason: 'has' };
    if (toolId === 'umbrella' && plot.sprinkler) return { ok: false, reason: 'has' }; // الرشاش أصلاً بيمنع العطش
    if (!state.tools[toolId]) return { ok: false, reason: 'none' };
    state.tools[toolId]--;
    if (!state.tools[toolId]) delete state.tools[toolId];
    plot[toolId] = true;
    if (toolId === 'sprinkler' && plot.crop) plot.crop.thirsty = false;
    if (toolId === 'net' && plot.crop && plot.crop.bird) {
      plot.crop.bird = 0;
      emit('birdLeave', { index: i, shooed: false });
    }
    commit();
    return { ok: true };
  }

  function unlockPlot() {
    const next = nextPlot();
    if (!next) return { ok: false, reason: 'max' };
    if (!next.levelOk) return { ok: false, reason: 'level' };
    if (!next.coinsOk) return { ok: false, reason: 'coins' };
    state.coins -= next.price;
    const i = state.plots.length;
    state.plots.push({ id: i, tier: 'wood', sprinkler: false, net: false, crop: null });
    commit();
    return { ok: true, index: i };
  }

  function upgradePlot(i) {
    const t = nextTier(i);
    if (!t) return { ok: false, reason: 'max' };
    if (level() < t.level) return { ok: false, reason: 'level' };
    if (state.coins < t.price) return { ok: false, reason: 'coins' };
    state.coins -= t.price;
    state.plots[i].tier = t.id;
    commit();
    return { ok: true, tier: t };
  }

  function setRoofName(name) {
    const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, DATA.MAX_ROOF_NAME);
    state.roofName = clean || DATA.DEFAULT_ROOF_NAME;
    commit();
  }

  return {
    init, tick, save, saveIfDirty, stopSaving, on, setIdle, plotCols,
    get saveFailed() { return saveWarned; },
    get state() { return state; },
    isFirstRun, cropInfo, cropCount, sellPriceFor, levelInfo, level, unlocksAt, isUnlocked,
    tierOf, nextTier, nextPlot, dayKey, takeNotices, setPaused, restInfo,
    fulfillOrder, orderReward, canFulfill, pigeonWaiting, feedPigeon, claimLogin, removePest, fertilize,
    recipeUnlocked, canCook, cook, sellProduct, goods, stallPrice, stallSell, setCatName, catHeart, catItems,
    decorUnlocked, buyDecor, toggleDecor, currentChallenge, completeChallenge, tutorialTick, skipTutorial,
    season, itemName, farmInfo, collectFarm, chapters, unreadChapters, readChapter, albumPage, claimAlbum,
    gamesLeft, gameReward, currentEvent, eventGreeting,
    get weather() { return DATA.WEATHER[state.weather.type]; },
    buySeed, plantSeed, water, harvest, sell, sellAll, setRoofName,
    buyTool, installTool, unlockPlot, upgradePlot, shooBird, guardProgress,
  };
})();
