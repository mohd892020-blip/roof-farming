'use strict';
/* =========================================================
   book.js — دفتر المزارع: قصة الجدّة، ألبوم الملصقات، وألعاب الانتظار.
   كل الجوائز ثابتة، وما في وقت ضاغط ولا خسارة.
   ========================================================= */

const Book = (() => {
  const $ = id => document.getElementById(id);
  let isOpen = false;
  let tab = 'story';
  let view = null;    // { kind: chapter | memory | quiz, ... }

  function show(startTab) {
    isOpen = true;
    if (startTab) tab = startTab;
    view = null;
    const o = $('bookOverlay');
    o.style.top = `${document.querySelector('.hud').offsetHeight}px`;
    o.hidden = false;
    render();
  }

  function close() {
    isOpen = false;
    view = null;
    const o = $('bookOverlay');
    if (o) o.hidden = true;
  }

  function tabs() {
    const t = (id, label) => `<button class="tab ${tab === id ? 'on' : ''}" data-tab="${id}">${label}</button>`;
    const unread = Game.unreadChapters();
    return `<div class="tabs">${t('story', `📜 القصة${unread ? ` (${unread})` : ''}`)}${t('album', '📒 الألبوم')}${t('games', '🎲 ألعاب')}</div>`;
  }

  function render() {
    if (!isOpen) return;
    let body = '';
    if (view && view.kind === 'chapter') body = chapterView();
    else if (view && view.kind === 'memory') body = memoryView();
    else if (view && view.kind === 'quiz') body = quizView();
    else body = tabs() + (tab === 'story' ? storyList() : tab === 'album' ? albumView() : gamesList());
    $('bookBody').innerHTML = body;
  }

  /* ---------- قصة الجدّة ---------- */

  function storyList() {
    return `<p class="sheet-note">ستّي بتحكيلك قصة بستانها، وكل ما تكبر بتنفتح حكاية جديدة 👵</p>
      <div class="card-list">${Game.chapters().map(c => `<div class="item-card ${c.unlocked ? '' : 'locked'}">
        <div class="ic emoji">${c.unlocked ? c.icon : '📕'}</div>
        <div class="info">
          <h3>${c.unlocked ? c.title : 'حكاية مقفلة'}</h3>
          ${c.unlocked ? (c.read ? '<div class="owned">قرأتها ✓</div>' : `<div class="meta"><span>هدية القراءة <i class="coin sm"></i> ${c.coins}</span></div>`) : `<div class="lock">🔒 بتنفتح بالمستوى ${c.level}</div>`}
        </div>
        <div class="actions">${c.unlocked ? `<button class="btn ${c.read ? '' : 'green'}" data-read="${c.index}">${c.read ? 'اقرأ مرة ثانية' : 'اقرأ'}</button>` : ''}</div>
      </div>`).join('')}</div>`;
  }

  function chapterView() {
    const c = Game.chapters()[view.index];
    return `<div class="story-page">
      <div class="story-icon">${c.icon}</div>
      <h3>${c.title}</h3>
      <p>${c.text}</p>
      <button class="btn green big" data-done-read>${c.read ? 'رجوع' : 'خلّصت القراءة ✓'}</button>
    </div>`;
  }

  /* ---------- ألبوم الملصقات ---------- */

  function stickerOf(page, id, done) {
    let icon;
    let name;
    if (page === 'plants') { icon = UI.Art.icon(DATA.PLANTS[id]); name = DATA.PLANTS[id].name; }
    else if (page === 'kitchen') { icon = DATA.RECIPES[id].icon; name = DATA.RECIPES[id].name; }
    else { icon = UI.itemIcon(id); name = DATA.EXTRA_GOODS[id].name; }
    return `<div class="sticker ${done ? 'got' : ''}"><span class="st-ic">${done ? icon : '❔'}</span><span>${done ? name : '؟؟'}</span></div>`;
  }

  function albumView() {
    return DATA.ALBUM_PAGES.map(pg => {
      const info = Game.albumPage(pg.id);
      const prize = DATA.DECOR[pg.decor];
      let foot = `<p class="album-prize">لما تكمل الصفحة بتاخد ${prize.name} ${prize.icon}</p>`;
      if (info.claimed) foot = `<p class="album-prize done">✅ أخذت ${prize.name} ${prize.icon}</p>`;
      else if (info.complete) foot = `<button class="btn gold big" data-claim="${pg.id}">خذ جائزة الصفحة ${prize.icon}</button>`;
      return `<section class="album-page">
        <h3>${pg.icon} ${pg.name} <small>${info.done}/${info.total}</small></h3>
        <div class="stickers">${info.items.map(x => stickerOf(pg.id, x.id, x.done)).join('')}</div>
        ${foot}
      </section>`;
    }).join('');
  }

  /* ---------- ألعاب الانتظار ---------- */

  function gamesList() {
    const left = Game.gamesLeft();
    return `<p class="sheet-note">${left ? `باقي ${left} جوائز اليوم 🎁` : 'خلصت جوائز اليوم، بس فيك تلعب للتسلية 😊'}</p>
      <div class="card-list">
        <div class="item-card"><div class="ic emoji">🃏</div><div class="info"><h3>لعبة الذاكرة</h3>
          <div class="desc">لاقي كل نبتتين متشابهتين</div><div class="meta"><span>الجائزة <i class="coin sm"></i> ${DATA.GAMES.MEMORY_COINS}</span></div></div>
          <div class="actions"><button class="btn green" data-game="memory">العب</button></div></div>
        <div class="item-card"><div class="ic emoji">❓</div><div class="info"><h3>سؤال زراعي</h3>
          <div class="desc">عن أي نبتة هاي المعلومة؟</div><div class="meta"><span>الجائزة <i class="coin sm"></i> ${DATA.GAMES.QUIZ_COINS}</span></div></div>
          <div class="actions"><button class="btn green" data-game="quiz">العب</button></div></div>
      </div>`;
  }

  const shuffle = a => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };

  function startMemory() {
    const ids = shuffle([...DATA.PLANT_ORDER]).slice(0, 4);
    view = { kind: 'memory', cards: shuffle([...ids, ...ids].map((id, k) => ({ id, key: k, open: false, done: false }))), first: null, busy: false, tries: 0 };
    render();
  }

  function memoryView() {
    const won = view.cards.every(c => c.done);
    return `<div class="game-head"><button class="btn" data-back>رجوع</button><b>محاولات: ${view.tries}</b></div>
      <div class="memory-grid">${view.cards.map((c, k) => `<button class="mem-card ${c.open || c.done ? 'open' : ''} ${c.done ? 'done' : ''}" data-card="${k}">
        ${c.open || c.done ? UI.Art.icon(DATA.PLANTS[c.id]) : '<span>🌱</span>'}</button>`).join('')}</div>
      ${won ? `<div class="game-win">🎉 لقيتهم كلهم! ${view.reward ? `أخذت ${view.reward} عملة` : ''}<button class="btn green big" data-game="memory">مرة ثانية</button></div>` : ''}`;
  }

  function flip(k) {
    const c = view.cards[k];
    if (view.busy || c.open || c.done) return;
    c.open = true;
    Sound.play('tap');
    if (view.first == null) { view.first = k; render(); return; }
    const a = view.cards[view.first];
    view.tries++;
    view.first = null;
    if (a.id === c.id) {
      a.done = c.done = true;
      Sound.play('pop');
      if (view.cards.every(x => x.done)) {
        view.reward = Game.gameReward('memory');
        Sound.play('level');
        UI.confetti();
        UI.render();
      }
      render();
      return;
    }
    view.busy = true;
    render();
    setTimeout(() => { a.open = c.open = false; view.busy = false; if (view && view.kind === 'memory') render(); }, 800);
  }

  // سؤال من معلومات النباتات: نخفي اسم النبتة ونختار من 3 صور
  function startQuiz() {
    const all = DATA.PLANT_ORDER.map(id => DATA.PLANTS[id]);
    const p = all[Math.floor(Math.random() * all.length)];
    let fact = p.facts[Math.floor(Math.random() * p.facts.length)];
    for (const w of p.name.split(' ')) fact = fact.replace(new RegExp(`(ال)?${w}(ات|ة)?`, 'g'), '…');
    fact = fact.replace(/…(\s*…)+/g, '…');
    const others = shuffle(all.filter(x => x.id !== p.id)).slice(0, 2);
    view = { kind: 'quiz', answer: p.id, fact, options: shuffle([p, ...others]).map(x => x.id), picked: null };
    render();
  }

  function quizView() {
    const v = view;
    const done = v.picked != null;
    return `<div class="game-head"><button class="btn" data-back>رجوع</button></div>
      <div class="quiz-q">«${v.fact}»</div>
      <p class="cook-hint">عن أي نبتة هاي المعلومة؟</p>
      <div class="quiz-options">${v.options.map(id => {
        const cls = done ? (id === v.answer ? 'right' : id === v.picked ? 'wrong' : '') : '';
        return `<button class="quiz-opt ${cls}" data-pick="${id}" ${done ? 'disabled' : ''}>${UI.Art.icon(DATA.PLANTS[id])}<span>${DATA.PLANTS[id].name}</span></button>`;
      }).join('')}</div>
      ${done ? `<div class="game-win">${v.picked === v.answer ? `👏 صح! ${v.reward ? `أخذت ${v.reward} عملات` : ''}` : `الجواب: ${DATA.PLANTS[v.answer].name} 🌱 بتتعلم أكثر كل مرة`}
        <button class="btn green big" data-game="quiz">سؤال جديد</button></div>` : ''}`;
  }

  function pick(id) {
    if (view.picked != null) return;
    view.picked = id;
    if (id === view.answer) {
      view.reward = Game.gameReward('quiz');
      Sound.play('harvest');
      UI.render();
    } else {
      Sound.play('soft');
    }
    render();
  }

  /* ---------- الأحداث ---------- */

  function onClick(e) {
    const t = e.target.closest('[data-tab],[data-read],[data-done-read],[data-claim],[data-game],[data-back],[data-card],[data-pick]');
    if (!t || t.disabled) return;
    const d = t.dataset;
    if (d.tab) { tab = d.tab; view = null; }
    else if (d.read != null) view = { kind: 'chapter', index: Number(d.read) };
    else if (t.hasAttribute('data-done-read')) {
      const r = Game.readChapter(view.index);
      if (r.ok) { UI.coinFx(t.getBoundingClientRect(), r.coins); Sound.play('gift'); }
      view = null;
      UI.render();
    } else if (d.claim) {
      const r = Game.claimAlbum(d.claim);
      if (r.ok) { Sound.play('gift'); UI.confetti(); UI.toast(`صار ${r.decor.name} على سطحك ${r.decor.icon}`, 3000); UI.render(); }
    } else if (d.game === 'memory') return startMemory();
    else if (d.game === 'quiz') return startQuiz();
    else if (t.hasAttribute('data-back')) view = null;
    else if (d.card != null) return flip(Number(d.card));
    else if (d.pick) return pick(d.pick);
    render();
  }

  function init() {
    $('bookClose').onclick = close;
    $('bookBody').addEventListener('click', onClick);
  }

  return { init, show, close, get isOpen() { return isOpen; } };
})();
