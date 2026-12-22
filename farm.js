'use strict';
/* =========================================================
   farm.js — الخم والخلية: الجاج بيبيض والنحل بيعمل عسل لحالهم.
   العش بيمتلي ويوقف بدون أي خسارة، والطفل بيجمع وقت ما بدّه.
   ========================================================= */

const Farm = (() => {
  const $ = id => document.getElementById(id);
  let isOpen = false;
  let lastHtml = '';

  function show() {
    isOpen = true;
    const o = $('farmOverlay');
    o.style.top = `${document.querySelector('.hud').offsetHeight}px`;
    o.hidden = false;
    lastHtml = '';
    render();
  }

  function close() {
    isOpen = false;
    const o = $('farmOverlay');
    if (o) o.hidden = true;
  }

  function scene(id, info) {
    if (id === 'coop') {
      return `<div class="farm-scene coop-scene">
        <span class="hen h1" data-hen>🐔</span><span class="hen h2" data-hen>🐓</span><span class="hen h3" data-hen>🐤</span>
        <div class="nest">${'🥚'.repeat(info.stock) || '<span class="nest-empty">العش فاضي</span>'}</div>
      </div>`;
    }
    return `<div class="farm-scene hive-scene">
      <span class="bee b1">🐝</span><span class="bee b2">🐝</span><span class="bee b3">🐝</span>
      <div class="hive-box">🍯</div>
      <div class="nest">${'🍯'.repeat(info.stock) || '<span class="nest-empty">الجرار فاضية</span>'}</div>
    </div>`;
  }

  function card(id) {
    const info = Game.farmInfo(id);
    const d = info.def;
    const good = DATA.EXTRA_GOODS[d.good];
    if (!info.owned) {
      return `<div class="farm-card locked">
        <h3>${d.icon} ${d.name}</h3>
        <p class="lock">🔒 بتنفتح بالمستوى ${d.level}</p>
      </div>`;
    }
    const every = UI.fmtLong(d.everyMs);
    const status = info.full ? `صار مليان! اجمع ${good.name} ${good.icon}` : `${good.name} الجاي بعد ${UI.fmtLong(info.nextMs)}`;
    return `<div class="farm-card">
      <h3>${d.icon} ${d.name}</h3>
      ${scene(id, info)}
      <p class="farm-note">${status}<br><small>${good.icon} وحدة كل ${every}، والعش بيوسع ${d.cap}</small></p>
      <button class="btn green big" data-collect="${id}" ${info.stock ? '' : 'disabled'}>اجمع ${good.name} (${info.stock})</button>
      ${id === 'hive' ? hiveTip() : ''}
    </div>`;
  }

  function hiveTip() {
    const found = DATA.HYBRIDS.filter(h => Game.state.stats.discovered[h.result]).length;
    return `<p class="farm-tip">🐝 النحل بيلقّح النباتات المتجاورة. جرّب تزرع أنواع مختلفة جنب بعض، يمكن تطلعلك نبتة بلون جديد!
      <b>اكتشفت ${found} من ${DATA.HYBRIDS.length}</b></p>`;
  }

  function render() {
    if (!isOpen) return;
    const html = DATA.FARM_ORDER.map(card).join('');
    if (html === lastHtml) return; // ما في تغيير: ما منعيد البناء حتى ما تضيع ضغطة
    lastHtml = html;
    $('farmBody').innerHTML = html;
  }

  function onClick(e) {
    const hen = e.target.closest('[data-hen]');
    if (hen) {
      Sound.play('pop');
      UI.replay(hen, 'pop');
      return;
    }
    const t = e.target.closest('[data-collect]');
    if (!t || t.disabled) return;
    const from = t.getBoundingClientRect();
    const r = Game.collectFarm(t.dataset.collect);
    if (!r.ok) return;
    Sound.play('harvest');
    UI.fly(r.good.icon, from, UI.el.btnShop, { count: Math.min(3, r.n) });
    UI.floatText(`+${r.n} ${r.good.name}`, from);
    render();
    UI.render();
  }

  function init() {
    $('farmClose').onclick = close;
    $('farmBody').addEventListener('click', onClick);
    setInterval(render, 1000);
  }

  return { init, show, close, get isOpen() { return isOpen; } };
})();
