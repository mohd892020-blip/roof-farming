'use strict';
/* =========================================================
   data.js — بيانات اللعبة: النباتات والأسعار والمستويات والإعدادات العامة
   ---------------------------------------------------------
   لاستبدال الرسومات المؤقتة بصور PNG:
   1) ضع مسار صورة كل مرحلة في images.stages (4 صور: بذرة، صغيرة، مزهرة، جاهزة)
      ومسار الأيقونة في images.icon
   2) غيّر ART.useImages إلى true
   ========================================================= */

const DATA = (() => {
  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  const imagesFor = id => ({
    icon: `assets/plants/${id}/icon.png`,
    stages: [0, 1, 2, 3].map(n => `assets/plants/${id}/${n}.png`),
  });

  // look: ألوان الرسم المؤقت. fruitShape: round | long | oval. leafScale: حجم الورق
  const PLANTS = {
    mint: {
      id: 'mint',
      name: 'نعناع',
      seedPrice: 5,
      growMs: 10 * MIN,
      sellPrice: 12,
      xp: 2,
      unlockLevel: 1,
      repeat: null, // للنباتات المتكررة: { harvests: عدد مرات الحصاد الكلي }
      look: { leaf: '#5cc96b', leaf2: '#3faa55', edge: '#2e7d3e', stem: '#4a9a4a', flower: '#c9a6f0', fruit: null, shape: 'pointy' },
      images: imagesFor('mint'),
      facts: [
        'النعناع بيحب المي كثير وبيكبر بسرعة 💧',
        'ورق النعناع بيعطي الشاي ريحة منعشة 🍵',
        'النعناع بيمد بسرعة، فبنزرعه بأصيص لحاله 🌿',
        'لما نقطف راس النعناع بيطلع ورق أكثر ✂️',
      ],
    },
    basil: {
      id: 'basil',
      name: 'ريحان',
      seedPrice: 8,
      growMs: 20 * MIN,
      sellPrice: 20,
      xp: 3,
      unlockLevel: 1,
      repeat: null,
      look: { leaf: '#48b05c', leaf2: '#2f8f47', edge: '#226b36', stem: '#3d8a45', flower: '#ffffff', fruit: null, shape: 'round' },
      images: imagesFor('basil'),
      facts: [
        'الريحان بيحب الشمس الدافية ☀️',
        'لما نقطف راس الريحان بيصير أكثف وأحلى 🌿',
        'ريحة الريحان الحلوة بتبعّد بعض الحشرات 🐜',
        'الريحان ما بيحب البرد، بيحب الأيام الدافية 🌤️',
      ],
    },
    tomato: {
      id: 'tomato',
      name: 'بندورة',
      seedPrice: 15,
      growMs: 1 * HOUR,
      sellPrice: 45,
      xp: 6,
      unlockLevel: 2,
      repeat: null,
      look: { leaf: '#58a845', leaf2: '#3e8a34', edge: '#2d6a27', stem: '#4f8f3a', flower: '#ffd23f', fruit: '#e8432e', fruitShape: 'round', shape: 'pointy' },
      images: imagesFor('tomato'),
      facts: [
        'البندورة بتحب الشمس، حوالي 6 ساعات باليوم ☀️',
        'حبة البندورة بتبلّش خضرا وبتحمرّ لما تستوي 🍅',
        'بنسقي البندورة عند جذورها، مش على ورقها 💧',
        'البندورة بدها عصاية تسند عليها لما تكبر 🌱',
      ],
    },
    pepper: {
      id: 'pepper',
      name: 'فلفل حار',
      seedPrice: 25,
      growMs: 3 * HOUR,
      sellPrice: 90,
      xp: 12,
      unlockLevel: 4,
      repeat: null,
      look: { leaf: '#5aa84a', leaf2: '#3f8a37', edge: '#2d6a27', stem: '#4f8f3a', flower: '#ffffff', fruit: '#e3342f', fruitShape: 'long', shape: 'pointy' },
      images: imagesFor('pepper'),
      facts: [
        'الفلفل الحار بيحب الحر والشمس القوية 🌶️',
        'لما يحمرّ الفلفل بيكون استوى 🔥',
        'ما بنفرك عيوننا بعد ما نمسك الفلفل الحار! 👀',
        'نبتة فلفل وحدة بتعطي حبات كثير 🌿',
      ],
    },
    eggplant: {
      id: 'eggplant',
      name: 'باذنجان',
      seedPrice: 40,
      growMs: 6 * HOUR,
      sellPrice: 160,
      xp: 20,
      unlockLevel: 6,
      repeat: null,
      look: { leaf: '#6aab5a', leaf2: '#4f8f45', edge: '#3a6e33', stem: '#5b7f45', flower: '#b48ae0', fruit: '#5b2a86', fruitShape: 'long', shape: 'round' },
      images: imagesFor('eggplant'),
      facts: [
        'زهرة الباذنجان بنفسجية متل حبته 💜',
        'الباذنجان بيحب الدفا والمي المنتظمة 💧',
        'من الباذنجان بنعمل بابا غنوج ومقلوبة 🍆',
        'بنقطف الباذنجان وقشرته لمّاعة وناعمة ✨',
      ],
    },
    thyme: {
      id: 'thyme',
      name: 'زعتر',
      seedPrice: 60,
      growMs: 8 * HOUR,
      sellPrice: 200,
      xp: 28,
      unlockLevel: 8,
      repeat: null,
      look: { leaf: '#7fae6a', leaf2: '#5f9150', edge: '#41683a', stem: '#6b7f4a', flower: '#f3b6d8', fruit: null, shape: 'pointy', leafScale: .75 },
      images: imagesFor('thyme'),
      facts: [
        'الزعتر ما بيحب المي الكثيرة، بيحب التربة الناشفة شوي ☀️',
        'من الزعتر المنشّف بنعمل زعتر الفطور 🥖',
        'النحل بيحب زهر الزعتر الصغير 🐝',
        'الزعتر بيطلع بالجبال بين الصخر ⛰️',
      ],
    },
    sage: {
      id: 'sage',
      name: 'ميرمية',
      seedPrice: 70,
      growMs: 12 * HOUR,
      sellPrice: 300,
      xp: 40,
      unlockLevel: 10,
      repeat: null,
      look: { leaf: '#9db89a', leaf2: '#7f9e7c', edge: '#557055', stem: '#6f8a66', flower: '#9b7fe0', fruit: null, shape: 'round' },
      images: imagesFor('sage'),
      facts: [
        'ورق الميرمية ناعم كأنه مخمل 🍃',
        'الميرمية مع الشاي مشروب دافي بالشتا 🍵',
        'الميرمية بتتحمل العطش أكثر من نباتات كثير 💪',
        'زهر الميرمية بنفسجي والنحل بيحبه 🐝',
      ],
    },
    lemon: {
      id: 'lemon',
      name: 'ليمون',
      seedPrice: 300,
      growMs: 24 * HOUR,
      sellPrice: 350,
      xp: 60,
      unlockLevel: 12,
      repeat: { harvests: 8 }, // يثمر كل 24 ساعة، 8 مرات
      look: { leaf: '#3f9a4a', leaf2: '#2e7d3a', edge: '#215c2b', stem: '#7a5230', flower: '#ffffff', fruit: '#ffd93b', fruitShape: 'oval', shape: 'round' },
      images: imagesFor('lemon'),
      facts: [
        'شجرة الليمون بتعطي ثمر مرة ورا مرة 🍋',
        'زهر الليمون أبيض وريحته حلوة كثير 🤍',
        'الليمون بيحب الشمس وما بيحب الصقيع ❄️',
        'الليموناضة ليمون ومي وسكر، ومع النعناع أطيب 🥤',
      ],
    },
    cucumber: {
      id: 'cucumber', name: 'خيار', seedPrice: 100, growMs: 4 * HOUR, sellPrice: 260, xp: 30, unlockLevel: 14, repeat: null,
      look: { leaf: '#5fae4c', leaf2: '#45913a', edge: '#2f6a28', stem: '#4f8f3a', flower: '#ffe066', fruit: '#4f9a3a', fruitShape: 'long', shape: 'round' },
      images: imagesFor('cucumber'),
      facts: [
        'الخيار تقريباً كله ماء، لذلك هو منعش جداً 💧',
        'الخيار نبتة متسلقة، بتحب تتمسك بالخيطان 🧵',
        'كلما قطفنا الخيار وهو صغير طلع غيره أسرع 🥒',
      ],
    },
    strawberry: {
      id: 'strawberry', name: 'فراولة', seedPrice: 150, growMs: 8 * HOUR, sellPrice: 420, xp: 45, unlockLevel: 17, repeat: null,
      look: { leaf: '#4fae55', leaf2: '#3a8f42', edge: '#2a6a30', stem: '#4a8a40', flower: '#ffffff', fruit: '#e2384a', fruitShape: 'round', shape: 'round', fruitSize: .75 },
      images: imagesFor('strawberry'),
      facts: [
        'بذور الفراولة على برّاها مش جوّاها! 🍓',
        'الفراولة بتحب الربيع والشمس اللطيفة 🌸',
        'الفراولة بتمد خيطان بيطلع منها نبتات جديدة 🌱',
      ],
    },
    watermelon: {
      id: 'watermelon', name: 'بطيخ', seedPrice: 300, growMs: 18 * HOUR, sellPrice: 900, xp: 80, unlockLevel: 20, repeat: null,
      look: { leaf: '#5aa84a', leaf2: '#3f8a37', edge: '#2d6a27', stem: '#4f8f3a', flower: '#ffe066', fruit: '#4caf50', stripe: '#24652a', ground: true, shape: 'round' },
      images: imagesFor('watermelon'),
      facts: [
        'البطيخ بيحب الرمل الدافي والشمس القوية ☀️',
        'بطيخة وحدة ممكن تكون أثقل من قطة! 🍉',
        'لما ندق على البطيخة وصوتها عميق، بتكون مستوية 🥁',
      ],
    },
    fig: {
      id: 'fig', name: 'تين', seedPrice: 700, growMs: 24 * HOUR, sellPrice: 650, xp: 75, unlockLevel: 23, repeat: { harvests: 8 },
      look: { leaf: '#4f9a45', leaf2: '#3b7f35', edge: '#2a5f27', stem: '#7a5230', flower: '#ffffff', fruit: '#6b3a6e', fruitShape: 'oval', shape: 'round' },
      images: imagesFor('fig'),
      facts: [
        'شجرة التين بتعيش سنين طويلة وبتعطي كل صيف 🌳',
        'ورق التين كبير وعريض، بيعمل ظل حلو 🍃',
        'التين بينأكل طازة أو مجفّف 🍯',
      ],
    },
    orange: {
      id: 'orange', name: 'برتقال', seedPrice: 900, growMs: 24 * HOUR, sellPrice: 750, xp: 90, unlockLevel: 26, repeat: { harvests: 8 },
      look: { leaf: '#3f9a4a', leaf2: '#2e7d3a', edge: '#215c2b', stem: '#7a5230', flower: '#ffffff', fruit: '#ff9a1f', fruitShape: 'round', shape: 'round' },
      images: imagesFor('orange'),
      facts: [
        'زهر البرتقال أبيض وريحته بتملا البيارة، ومنه بنعمل مي الزهر 🤍',
        'البرتقال بيستوي بالشتا 🍊',
        'البرتقال فيه فيتامين سي اللي بيقوّي الجسم 💪',
      ],
    },
    pomegranate: {
      id: 'pomegranate', name: 'رمان', seedPrice: 1200, growMs: 24 * HOUR, sellPrice: 850, xp: 105, unlockLevel: 29, repeat: { harvests: 8 },
      look: { leaf: '#58a845', leaf2: '#3e8a34', edge: '#2d6a27', stem: '#7a5230', flower: '#ff6a3d', fruit: '#c8263a', fruitShape: 'crown', shape: 'pointy', fruitSize: 1.1 },
      images: imagesFor('pomegranate'),
      facts: [
        'حبة الرمان فيها مئات الحبات الصغيرة 🔴',
        'الرمان بيستوي بالخريف 🍂',
        'زهرة الرمان لونها أحمر برتقالي حلو 🌺',
      ],
    },
    olive: {
      id: 'olive', name: 'زيتون', seedPrice: 1600, growMs: 24 * HOUR, sellPrice: 950, xp: 120, unlockLevel: 32, repeat: { harvests: 8 },
      look: { leaf: '#8fae8a', leaf2: '#6f8f6a', edge: '#4a6346', stem: '#7a5230', flower: '#fffbe6', fruit: '#4a5a2a', fruitShape: 'oval', shape: 'pointy', fruitSize: .7, leafScale: .85 },
      images: imagesFor('olive'),
      facts: [
        'شجرة الزيتون ممكن تعيش مية سنة وأكثر 🌳',
        'من الزيتون بنعمل زيت الزيتون 🌿',
        'موسم قطف الزيتون بالخريف، والعيلة كلها بتقطف سوا 👨‍👩‍👧',
      ],
    },
  };

  return {
    SAVE_KEY: 'rooftop_save_v1',
    SAVE_VERSION: 8,

    MIN, HOUR, DAY,

    // بداية اللعبة
    START_COINS: 100,
    START_SEEDS: { mint: 3 },
    START_PLOTS: 6,
    MAX_PLOTS: 16,
    DEFAULT_ROOF_NAME: 'سطحي الأخضر',
    MAX_ROOF_NAME: 24,

    // الطاقة اليومية: تتجدد بالكامل مرة واحدة كل صباح، ولا تُشترى أبداً
    ENERGY_MAX: 30,
    ENERGY_RESET_HOUR: 6,
    ENERGY_WATER: 1,

    // السقاية: مرة كل ربع مدة النمو تقريباً، بحد أدنى 10 دقائق
    WATER_FRACTION: 0.25,
    MIN_WATER_INTERVAL: 10 * MIN,

    // الوقت
    MAX_CATCHUP: 7 * DAY,     // أقصى قفزة زمنية تُحسب دفعة واحدة
    AWAY_THRESHOLD: 2 * MIN,  // فجوة أطول من هذا = الطفل كان غائباً (التربة تحفظ الرطوبة)

    // حدود المراحل (نسبة من مدة النمو)
    STAGE_SPROUT: 0.25,
    STAGE_FLOWER: 0.6,

    // المستويات: الخبرة المطلوبة للانتقال من المستوى L إلى L+1
    xpToNext: L => Math.round(10 * Math.pow(L, 1.5)),

    // الأحواض الإضافية (من الحوض 7 إلى 16): المستوى المطلوب والسعر
    PLOT_UNLOCKS: [
      { level: 3, price: 100 },
      { level: 4, price: 160 },
      { level: 5, price: 240 },
      { level: 7, price: 340 },
      { level: 8, price: 460 },
      { level: 10, price: 600 },
      { level: 11, price: 760 },
      { level: 12, price: 940 },
      { level: 13, price: 1150 },
      { level: 14, price: 1400 },
    ],

    // أنواع الأحواض: المكافأة تُضاف على سعر البيع عند الحصاد
    TIERS: {
      wood: { id: 'wood', name: 'خشب', bonus: 0, price: 0, level: 1, icon: '🌲' },
      clay: { id: 'clay', name: 'فخار', bonus: 0.2, price: 80, level: 5, icon: '🏺' },
      deco: { id: 'deco', name: 'مزخرف', bonus: 0.4, price: 250, level: 9, icon: '💠' },
    },
    TIER_ORDER: ['wood', 'clay', 'deco'],

    // الأدوات. المظلة انشالت من المتجر (فايدتها كانت شبه صفر)، واللي مركّبة من قبل بتضل شغّالة
    TOOLS: {
      sprinkler: { id: 'sprinkler', name: 'رشاش ماء آلي', desc: 'تركّبه على حوض، فيسقيه لوحده دائماً', price: 1200, level: 10, icon: '💦' },
      umbrella: { id: 'umbrella', name: 'مظلة', desc: 'تركّبها على حوض، فيعطش نص المرات', price: 120, level: 5, icon: '⛱️', retired: true },
      fertilizer: { id: 'fertilizer', name: 'سماد', desc: 'بيقصّر الوقت الباقي للنص (مرة لكل نبتة)', price: 30, level: 2, icon: '🧪', use: true, energy: 1, boost: 0.5 },
      // الشبكة لا تُشترى: مكافأة لطرد العصافير
      net: { id: 'net', name: 'شبكة حماية', desc: 'تغطي نبتة فلا تقف عليها العصافير', reward: true, level: 1, icon: '🥅' },
    },
    TOOL_ORDER: ['fertilizer', 'sprinkler', 'net'],
    UMBRELLA_WATER_MULT: 2,  // المظلة: السقاية كل ضعف المدة

    // الطقس: يُختار مرة واحدة كل يوم (اليوم يبدأ الساعة 6 صباحاً)
    WEATHER: {
      sunny: { id: 'sunny', name: 'مشمس', icon: '☀️', weight: 45, growth: 1.1, desc: 'النباتات بتكبر أسرع شوي' },
      cloudy: { id: 'cloudy', name: 'غائم', icon: '⛅', weight: 35, growth: 1, desc: 'يوم هادي ولطيف' },
      rainy: { id: 'rainy', name: 'ماطر', icon: '🌧️', weight: 20, growth: 1, desc: 'المطر بيسقي كل حوض مرة وحدة' },
    },

    // الآفات: دودة صغيرة تبطئ النمو حتى يشيلها الطفل (مجاناً). لا تأكل شيئاً
    PESTS: {
      CHECK_MS: 30 * 1000,
      CHANCE_PER_PLANT: 0.05,
      MAX_CHANCE: 0.25,
      MAX: 1,
      SLOW: 0.5,
    },

    // طلبات الجيران: 3 طلبات يومية، المكافأة ضعف سعر البيع، ولا تنتهي صلاحيتها
    ORDERS: {
      SLOTS: 3,
      REWARD_MULT: 2,
      NEIGHBORS: [
        { name: 'أم محمد', she: true, icon: '👩‍🦱' },
        { name: 'أبو خليل', she: false, icon: '👴' },
        { name: 'الحجة فاطمة', she: true, icon: '👵' },
        { name: 'عمّو سامي', she: false, icon: '🧔' },
        { name: 'الجارة سلمى', she: true, icon: '👩' },
        { name: 'أبو أحمد', she: false, icon: '👨‍🦳' },
        { name: 'خالتو ليلى', she: true, icon: '👩‍🦰' },
        { name: 'أم يوسف', she: true, icon: '🧕' },
      ],
    },

    // الحمام الزاجل: يزور مرة يومياً، وهديته ثابتة بالترتيب (غير عشوائية)
    PIGEON_GIFTS: [
      { coins: 15 },
      { seeds: { mint: 2 } },
      { coins: 20 },
      { seeds: { basil: 2 } },
      { coins: 25 },
      { seeds: { tomato: 1 } },
    ],

    // مكافأة الدخول: حسب عدد أيام الدخول الكلي (لا توجد سلسلة تنكسر)
    LOGIN_REWARDS: [
      { coins: 20 },
      { seeds: { mint: 3 } },
      { coins: 30 },
      { seeds: { basil: 2 } },
      { coins: 40 },
      { seeds: { tomato: 2 } },
      { coins: 60 },
    ],

    // العصافير: تزور النباتات أثناء اللعب فقط، وتبطئ النمو قليلاً وهي واقفة، بدون أي خسارة
    BIRDS: {
      CHECK_MS: 20000,         // كل كم ثانية نشوف إذا في عصفور جاي
      CHANCE_PER_PLANT: 0.08,  // كل نبتة تكبر تزيد احتمال الزيارة
      MAX_CHANCE: 0.35,
      MAX_PERCHED: 1,          // عصفور واحد بس على النباتات بنفس الوقت
      STAY_MS: 45 * 1000,      // العصفور يطير لوحده بعد هالمدة
      SLOW: 0.5,               // النمو بنصف السرعة أثناء وقوفه
    },

    // مكافآت "حارس السطح" (ثابتة وغير عشوائية)
    GUARD: {
      NET_EVERY: 5,            // كل 5 عصافير تطردها = شبكة حماية
      SCARECROW_AT: 15,        // عند 15 عصفوراً = فزاعة تحرس السطح كله
    },

    // الجدّة تسقي عنك: غياب أطول من هذا = تُسقى كل النباتات مرة واحدة
    GRANDMA_AFTER: 24 * HOUR,

    // منطقة الأهل
    LIMIT_OPTIONS: [0, 10, 15, 20, 30, 45, 60], // دقائق اللعب اليومية (0 = بدون حد)
    LIMIT_WARN_MS: 2 * MIN,                     // تنبيه قبل النهاية
    LIMIT_EXTRA_MIN: 10,                        // "+10 دقائق لليوم فقط"
    PLAYLOG_DAYS: 14,                           // نحتفظ بدقائق اللعب لآخر 14 يوماً
    PARENT_DEFAULTS: {
      pin: '',                 // رمز الأهل (مخزّن مموّهاً). فارغ = سؤال الضرب
      limitMin: 0,
      warn: true,
      sleepOn: true, sleepStart: '20:00', sleepEnd: '06:00',
      schoolOn: false, schoolDays: [0, 1, 2, 3, 4], schoolStart: '07:00', schoolEnd: '14:00',
      sound: true, music: false, notifications: true,
      extraDay: '', extraMin: 0, // دقائق إضافية لليوم يعطيها الأهل
      warnedDay: '',
    },
    WEEKDAYS: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],

    // البداية السريعة: أول 5 نباتات تجهز بدقيقة، وتحتاج سقاية الزراعة فقط
    QUICK_START: { COUNT: 5, MS: 60 * 1000 },

    // مطبخ السطح: وصفات ثابتة، والمكونات تُخصم فقط عند انتهاء الطبخ
    RECIPES: {
      tea: { id: 'tea', name: 'شاي بالنعناع', icon: '🍵', vessel: '🍵', level: 1, needs: { mint: 2 }, price: 36, action: 'stir', taps: 8 },
      sauce: { id: 'sauce', name: 'صلصة بندورة', icon: '🥫', vessel: '🍲', level: 2, needs: { tomato: 1, basil: 1 }, price: 100, action: 'mash', taps: 10 },
      hot: { id: 'hot', name: 'شطة حارة', icon: '🌶️', vessel: '🏺', level: 4, needs: { pepper: 2 }, price: 270, action: 'mash', taps: 10 },
      makdous: { id: 'makdous', name: 'مكدوس', icon: '🍆', vessel: '🏺', level: 6, needs: { eggplant: 1, pepper: 1 }, price: 375, action: 'stir', taps: 10 },
      zaatar: { id: 'zaatar', name: 'خلطة زعتر', icon: '🌿', vessel: '🥣', level: 8, needs: { thyme: 2 }, price: 600, action: 'mash', taps: 12 },
      sage: { id: 'sage', name: 'شاي ميرمية', icon: '☕', vessel: '🍵', level: 10, needs: { sage: 1, mint: 1 }, price: 470, action: 'stir', taps: 10 },
      lemonade: { id: 'lemonade', name: 'ليموناضة', icon: '🍋', vessel: '🥤', level: 12, needs: { lemon: 1, mint: 2 }, price: 560, action: 'squeeze', taps: 12 },
      omelette: { id: 'omelette', name: 'عجة', icon: '🍳', vessel: '🥘', level: 4, needs: { egg: 2, mint: 1 }, price: 110, action: 'stir', taps: 8 },
      honeytea: { id: 'honeytea', name: 'شاي بالعسل', icon: '🍵', vessel: '🍵', level: 8, needs: { honey: 1, mint: 2 }, price: 156, action: 'stir', taps: 8 },
      jam: { id: 'jam', name: 'مربى فراولة', icon: '🍓', vessel: '🍲', level: 18, needs: { strawberry: 2, honey: 1 }, price: 1380, action: 'stir', taps: 12 },
      cake: { id: 'cake', name: 'كيكة برتقال', icon: '🍰', vessel: '🥣', level: 27, needs: { orange: 1, egg: 2 }, price: 1200, action: 'mash', taps: 12 },
      pickles: { id: 'pickles', name: 'زيتون مكبوس', icon: '🥗', vessel: '🏺', level: 35, needs: { olive: 2 }, price: 2850, action: 'mash', taps: 12 },
    },
    RECIPE_ORDER: ['tea', 'sauce', 'omelette', 'hot', 'makdous', 'honeytea', 'zaatar', 'sage', 'lemonade', 'jam', 'cake', 'pickles'],
    COOK_ACTIONS: {
      stir: { icon: '🥄', label: 'حرّك' },
      mash: { icon: '🥣', label: 'اهرس' },
      squeeze: { icon: '🍋', label: 'اعصر' },
    },

    // بسطة الحارة: الزبون يطلب صنفاً من مخزنك ويدفع إكرامية ثابتة
    STALL: {
      TIP: 1.1,
      CUSTOMERS: ['👩', '👨', '👵', '👴', '🧒', '👧', '🧕', '🧔'],
    },

    // قطة السطح: القلوب تزيد فقط ولا تنقص أبداً، والزينة مكافآت ثابتة
    CAT: {
      DEFAULT_NAME: 'مشمش',
      MAX_NAME: 12,
      DAY_HEARTS: 10,
      THROWS: 5,
      MILESTONES: [
        { hearts: 5, item: 'bow', name: 'فيونكة حمراء', icon: '🎀' },
        { hearts: 15, item: 'bell', name: 'جرس صغير', icon: '🔔' },
        { hearts: 30, item: 'hat', name: 'قبعة قش', icon: '👒' },
      ],
    },

    // الشرح التفاعلي: أول نبتة تجهز بـ 30 ثانية، مرة واحدة فقط
    TUTORIAL_GROW_MS: 30 * 1000,

    // الزينة: للشكل فقط، تُشترى بالعملات. spot = مكانها في طبقة الزينة فوق الأرضية
    DECOR: {
      pots: { id: 'pots', name: 'أصص زهور', icon: '🌷', price: 80, level: 3, html: '🌷🌼🌸', spot: 'left:21%;top:-16px;font-size:20px' },
      flags: { id: 'flags', name: 'أعلام ملوّنة', icon: '🚩', price: 150, level: 7, wide: true, spot: 'left:0;right:0;top:-82px;height:44px' },
      chairs: { id: 'chairs', name: 'كراسي', icon: '🪑', price: 200, level: 9, html: '🪑🪑', spot: 'left:27%;top:38px;font-size:28px' },
      lanterns: { id: 'lanterns', name: 'فوانيس', icon: '🏮', price: 300, level: 11, html: '🏮', spot: 'left:62%;top:-30px;font-size:26px' },
      lights: { id: 'lights', name: 'أضواء ليلية', icon: '💡', price: 400, level: 13, wide: true, spot: 'left:0;right:0;top:-122px;height:40px' },
      rug: { id: 'rug', name: 'سجادة', icon: '🧵', price: 1500, level: 15, html: '', spot: 'left:36%;right:34%;top:60px;height:22px' },
      birdhouse: { id: 'birdhouse', name: 'بيت عصافير', icon: '🏠', price: 1800, level: 16, html: '🏠', spot: 'left:46%;top:-30px;font-size:24px' },
      vine: { id: 'vine', name: 'عريشة عنب', icon: '🍇', price: 2100, level: 17, html: '🍃🍇🍃🍃🍇🍃', spot: 'left:30%;top:-20px;font-size:15px' },
      fountain: { id: 'fountain', name: 'نافورة صغيرة', icon: '⛲', price: 2700, level: 18, html: '⛲', spot: 'left:64%;top:32px;font-size:34px' },
      telescope: { id: 'telescope', name: 'تلسكوب', icon: '🔭', price: 3300, level: 19, html: '🔭', spot: 'left:23%;top:24px;font-size:30px' },
      kite: { id: 'kite', name: 'طائرة ورقية', icon: '🪁', price: 4200, level: 20, html: '🪁', spot: 'left:30%;top:-130px;font-size:32px' },
      // زينة خاصة: جوائز تحديات الواقع، لا تُشترى
      seedling: { id: 'seedling', name: 'شتلة من الواقع', icon: '🌱', challenge: true, html: '🌱', spot: 'left:44%;top:40px;font-size:26px' },
      sunflower: { id: 'sunflower', name: 'عبّاد شمس', icon: '🌻', challenge: true, html: '🌻', spot: 'left:53%;top:-18px;font-size:22px' },
      medal: { id: 'medal', name: 'وسام المزارع', icon: '🏅', challenge: true, html: '🏅', spot: 'left:38%;top:-18px;font-size:22px' },
      teaset: { id: 'teaset', name: 'طقم شاي', icon: '🍵', challenge: true, html: '🍵', spot: 'left:33%;top:42px;font-size:20px' },
      pond: { id: 'pond', name: 'بركة سمك', icon: '🐠', price: 8000, level: 22, html: '🐠', spot: 'left:57%;top:62px;font-size:20px' },
      dovecote: { id: 'dovecote', name: 'برج حمام', icon: '🕊️', price: 9000, level: 24, html: '🕊️', spot: 'left:84%;top:-150px;font-size:26px' },
      jar: { id: 'jar', name: 'جرة فخار', icon: '🏺', price: 10000, level: 27, html: '🏺', spot: 'left:72%;top:-22px;font-size:22px' },
      sundial: { id: 'sundial', name: 'ساعة شمسية', icon: '⏳', price: 11500, level: 28, html: '⏳', spot: 'left:48%;top:56px;font-size:20px' },
      bench: { id: 'bench', name: 'مصطبة حجر', icon: '🧱', price: 13000, level: 31, html: '🧱🧱', spot: 'left:40%;top:-18px;font-size:16px' },
      wheel: { id: 'wheel', name: 'دولاب هوا', icon: '🎡', price: 15000, level: 34, html: '🎡', spot: 'left:12%;top:-150px;font-size:30px' },
      stars: { id: 'stars', name: 'نجوم مضيئة', icon: '✨', price: 17000, level: 37, html: '✨⭐✨', spot: 'left:52%;top:-160px;font-size:16px' },
      swing: { id: 'swing', name: 'مرجوحة', icon: '🎠', price: 19000, level: 38, html: '🎠', spot: 'left:30%;top:30px;font-size:26px' },
      palm: { id: 'palm', name: 'نخلة زينة', icon: '🌴', price: 21000, level: 39, html: '🌴', spot: 'left:16%;top:-34px;font-size:30px' },
      // جوائز دفتر المزارع (لا تُشترى)
      greenhouse: { id: 'greenhouse', name: 'بيت زجاجي صغير', icon: '🌱', album: true, html: '🌱', spot: 'left:20%;top:58px;font-size:24px' },
      oven: { id: 'oven', name: 'فرن طابون', icon: '🍞', album: true, html: '🍞', spot: 'left:62%;top:58px;font-size:22px' },
      rainbow: { id: 'rainbow', name: 'قوس قزح', icon: '🌈', album: true, html: '🌈', spot: 'left:62%;top:-175px;font-size:44px' },
      // زينة المناسبات: هدية وقت المناسبة، وبتنشرى أي وقت بالسنة
      crescent: { id: 'crescent', name: 'هلال وفانوس رمضان', icon: '🌙', price: 250, level: 1, html: '🌙🏮', spot: 'left:20%;top:-160px;font-size:26px' },
      balloons: { id: 'balloons', name: 'بالونات العيد', icon: '🎈', price: 250, level: 1, html: '🎈🎈🎈', spot: 'left:80%;top:-58px;font-size:20px' },
      olivebasket: { id: 'olivebasket', name: 'سلة زيتون', icon: '🧺', price: 250, level: 1, html: '🧺', spot: 'left:52%;top:34px;font-size:22px' },
    },
    DECOR_ORDER: ['pots', 'flags', 'chairs', 'lanterns', 'lights', 'rug', 'birdhouse', 'vine', 'fountain', 'telescope', 'kite',
      'pond', 'dovecote', 'jar', 'sundial', 'bench', 'wheel', 'stars', 'swing', 'palm', 'crescent', 'balloons', 'olivebasket',
      'seedling', 'sunflower', 'medal', 'teaset', 'greenhouse', 'oven', 'rainbow'],

    // تحدي الواقع الأسبوعي (اختياري): يؤكده الأهل، والجائزة قطعة زينة خاصة
    CHALLENGES: [
      { id: 'grow', text: 'ازرع نعناعاً حقيقياً مع أهلك', decor: 'seedling' },
      { id: 'water', text: 'اسقِ نبتة حقيقية في بيتك 3 أيام', decor: 'sunflower' },
      { id: 'draw', text: 'ارسم نبتتك المفضلة على ورقة', decor: 'medal' },
      { id: 'tea', text: 'اعمل شاي نعناع مع أهلك', decor: 'teaset' },
    ],

    // الفصول حسب تاريخ الجهاز: كل نبتة بتكبر أسرع بموسمها (بدون أي إبطاء خارج موسمها)
    SEASONS: {
      spring: { id: 'spring', name: 'الربيع', icon: '🌸' },
      summer: { id: 'summer', name: 'الصيف', icon: '☀️' },
      autumn: { id: 'autumn', name: 'الخريف', icon: '🍂' },
      winter: { id: 'winter', name: 'الشتاء', icon: '❄️' },
    },
    SEASON_BOOST: 1.15,
    PLANT_SEASON: {
      mint: 'spring', basil: 'summer', tomato: 'summer', pepper: 'summer', eggplant: 'summer', thyme: 'spring', sage: 'spring',
      lemon: 'winter', cucumber: 'summer', strawberry: 'spring', watermelon: 'summer', fig: 'summer', orange: 'winter',
      pomegranate: 'autumn', olive: 'autumn',
    },

    // الخم والخلية: بينتجوا لحالهم، والعش بيمتلي ويوقف بدون أي خسارة
    FARM: {
      coop: { id: 'coop', name: 'خم الجاج', icon: '🐔', level: 4, good: 'egg', everyMs: 4 * HOUR, cap: 3 },
      hive: { id: 'hive', name: 'خلية النحل', icon: '🐝', level: 8, good: 'honey', everyMs: 6 * HOUR, cap: 2 },
    },
    FARM_ORDER: ['coop', 'hive'],

    // بضائع غير النباتات: منتجات الحيوانات، والنباتات الملوّنة اللي بيكتشفها النحل
    EXTRA_GOODS: {
      egg: { id: 'egg', name: 'بيضة', icon: '🥚', price: 25 },
      honey: { id: 'honey', name: 'عسل', icon: '🍯', price: 80 },
      tomato_gold: { id: 'tomato_gold', name: 'بندورة صفرا', base: 'tomato', look: { fruit: '#ffc83d' }, price: 90 },
      mint_lemon: { id: 'mint_lemon', name: 'نعناع ليموني', base: 'mint', look: { leaf: '#c5e05a', leaf2: '#9cc23a' }, price: 24 },
      pepper_purple: { id: 'pepper_purple', name: 'فلفل بنفسجي', base: 'pepper', look: { fruit: '#7b3fbf' }, price: 180 },
      strawberry_white: { id: 'strawberry_white', name: 'فراولة بيضا', base: 'strawberry', look: { fruit: '#fff3e6' }, price: 840 },
      melon_yellow: { id: 'melon_yellow', name: 'بطيخ أصفر', base: 'watermelon', look: { fruit: '#e8d24a' }, price: 1800 },
    },
    EXTRA_ORDER: ['egg', 'honey', 'tomato_gold', 'mint_lemon', 'pepper_purple', 'strawberry_white', 'melon_yellow'],

    // التلقيح: إذا في خلية، وحصدت النبتة a وجنبها النبتة b، بتطلع النسخة الملوّنة (نتيجة ثابتة)
    HYBRIDS: [
      { a: 'tomato', b: 'basil', result: 'tomato_gold' },
      { a: 'mint', b: 'lemon', result: 'mint_lemon' },
      { a: 'pepper', b: 'eggplant', result: 'pepper_purple' },
      { a: 'strawberry', b: 'mint', result: 'strawberry_white' },
      { a: 'watermelon', b: 'cucumber', result: 'melon_yellow' },
    ],

    // قصة الجدّة: فصول قصيرة بتنفتح مع المستويات
    STORY: [
      { level: 1, icon: '👵', title: 'البذرة الأولى', coins: 20, text: 'ستّي وهي صغيرة كان عندها بستان ورا البيت. أول شي زرعته كان نعناع، وكانت تسقيه كل صبح بإبريق صغير. قالتلي: كل بستان كبير بيبلّش ببذرة وحدة 🌱' },
      { level: 5, icon: '🐔', title: 'زعتورة الجاجة', coins: 30, text: 'كان عند ستّي جاجة اسمها زعتورة. كل يوم بتبيض بيضة وبتقاقي فرحانة. ستّي كانت تقول: اللي بيعتني بالجاج، الجاج بيعتني فيه 🥚' },
      { level: 10, icon: '🐝', title: 'النحلة الشاطرة', coins: 40, text: 'مرة ستّي شافت نحلة طايرة من زهرة لزهرة. حكتلي إن النحل بينقل حبوب اللقاح، وهيك الزهور بتصير ثمار. من يومها صارت تزرع أنواع مختلفة جنب بعض 🌼' },
      { level: 15, icon: '🌧️', title: 'سنة المطر', coins: 50, text: 'بسنة من السنين نزل مطر كثير والبستان صار أخضر أخضر. ستّي وولاد الحارة جمعوا مي المطر بجرار فخار، وسقوا فيها كل الصيف 🏺' },
      { level: 21, icon: '🍊', title: 'البيارة', coins: 60, text: 'ستّي حكتلي عن بيارة برتقال قريبة من البحر. ريحة الزهر كانت تملا الطريق، والناس يقطفوا ويغنوا مع بعض 🍊' },
      { level: 25, icon: '🎵', title: 'غنية القطاف', coins: 70, text: 'وقت القطاف كانوا يغنوا سوا، والشغل يخلص بسرعة. ستّي كانت تقول: الشغل مع الجماعة أحلى وأسهل 🤝' },
      { level: 30, icon: '🌊', title: 'الساحل', coins: 80, text: 'على الساحل كانوا يزرعوا البطيخ بالرمل. البطيخ بيحب الشمس والرمل الدافي، وبيكبر كبير كبير 🍉' },
      { level: 33, icon: '🌳', title: 'الزيتونة العتيقة', coins: 90, text: 'بنص بستان ستّي كان في شجرة زيتون عمرها أكثر من مية سنة. كل خريف كانت العيلة كلها تجتمع تحتها وتقطف الزيتون 🌳' },
      { level: 36, icon: '💌', title: 'رسالة من ستّي', coins: 100, text: 'ستّي بعتتلي رسالة مع الحمام الزاجل: شايفة سطحك صار بستان حلو. افتكر دايماً إن النبتة بتكبر بالصبر والمحبة 💚' },
      { level: 40, icon: '🏡', title: 'بستان على السطح', coins: 150, text: 'أخيراً ستّي طلعت على سطحي وشافت كل شي. ضحكت وقالت: هلّق صار عندك بستاني، بس على السطح! وزرعنا سوا بذرة جديدة 🌱' },
    ],

    // دفتر المزارع: كل صفحة بتكمل بتعطي زينة خاصة
    ALBUM_PAGES: [
      { id: 'plants', name: 'النباتات', icon: '🌿', decor: 'greenhouse' },
      { id: 'kitchen', name: 'المطبخ', icon: '🍳', decor: 'oven' },
      { id: 'discover', name: 'الاكتشافات', icon: '🐝', decor: 'rainbow' },
    ],

    QUIZ: {
      mint: 'ورقها ريحته منعشة، وبنحطه بالشاي 🍵',
      basil: 'ورقها أخضر عريض وريحته حلوة، وبنحطه مع الصلصة 🍝',
      tomato: 'حبتها حمرا ومدوّرة، وبنعمل منها الصلصة 🥫',
      pepper: 'حبتها حمرا وطويلة، وطعمها بيحرق اللسان 🔥',
      eggplant: 'حبتها بنفسجية وطويلة، وبنعمل منها بابا غنوج 💜',
      thyme: 'ورقها صغير كثير، وبنأكله منشّف مع الزيت عالفطور 🥖',
      sage: 'ورقها ناعم متل المخمل، وبنشربه مع الشاي بالشتا ☕',
      lemon: 'ثمرتها صفرا وحامضة، وبنعصرها 🥤',
      cucumber: 'حبتها خضرا وطويلة ومليانة مي، وبنحطها بالسلطة 🥗',
      strawberry: 'حبتها حمرا صغيرة وحلوة، وبذورها عليها من برّا 🔴',
      watermelon: 'حبتها كبيرة كثير، خضرا من برّا وحمرا من جوّا ☀️',
      fig: 'ثمرتها طرية وحلوة، وبتنأكل طازة أو منشّفة 🍯',
      orange: 'ثمرتها برتقالية ومدوّرة، وبنعصرها الصبح 🧃',
      pomegranate: 'ثمرتها فيها مئات الحبات الحمرا الصغيرة 🔴',
      olive: 'ثمرتها صغيرة، وبنعصرها لنعمل زيت 🌳',
    },

    // ألعاب الانتظار: جوائز ثابتة، وعدد محدود من الجوائز باليوم (اللعب نفسه مفتوح)
    GAMES: { MEMORY_COINS: 15, QUIZ_COINS: 5, DAILY_REWARDS: 3 },

    // المناسبات: زينة وتهنئة. زينتها بتضل بالمتجر طول السنة، فما في شي بيفوت الطفل
    EVENTS: {
      ramadan: { id: 'ramadan', name: 'رمضان كريم', icon: '🌙', decor: 'crescent', text: 'رمضان كريم! زيّنا السطح بالهلال والفوانيس 🌙✨' },
      eid: { id: 'eid', name: 'عيد مبارك', icon: '🎈', decor: 'balloons', text: 'عيدكم مبارك! هاي بالونات العيد لسطحك 🎈' },
      olive: { id: 'olive', name: 'موسم الزيتون', icon: '🧺', decor: 'olivebasket', text: 'إجا موسم قطف الزيتون! هاي سلة زيتون لسطحك 🧺' },
    },

    // خريطة المراحل
    MAP_LEVELS: 40,
    MAP_ZONES: [
      { from: 1, name: 'حارتنا', top: '#dff2c9', bottom: '#f6ecd3', deco: ['🏠', '🌳', '🐈', '🏡', '🌼', '🚲'] },
      { from: 6, name: 'سوق الخضار', top: '#ffe9bf', bottom: '#dff2c9', deco: ['🧺', '🍉', '🛒', '🌻', '🥕', '⛱️'] },
      { from: 11, name: 'كروم الزيتون', top: '#d2ebb8', bottom: '#ffe9bf', deco: ['🌳', '🌳', '🐑', '🍇', '🌾', '🐓'] },
      { from: 16, name: 'جبل الزعتر', top: '#d8edf8', bottom: '#d2ebb8', deco: ['⛰️', '🌲', '🦋', '☁️', '🐐', '🌿'] },
      { from: 21, name: 'البيارة', top: '#ffe2b0', bottom: '#d8edf8', deco: ['🍊', '🌳', '🐝', '🌼', '🧺', '🌿'] },
      { from: 31, name: 'الساحل', top: '#bfe6f5', bottom: '#ffe2b0', deco: ['🌊', '🐚', '🍉', '⛵', '🦀', '☀️'] },
    ],

    ART: { useImages: false },

    PLANTS,
    PLANT_ORDER: ['mint', 'basil', 'tomato', 'pepper', 'eggplant', 'thyme', 'sage', 'lemon',
      'cucumber', 'strawberry', 'watermelon', 'fig', 'orange', 'pomegranate', 'olive'],
  };
})();
