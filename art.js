'use strict';
/* =========================================================
   art.js — رسومات النباتات (SVG مؤقتة بالكود، أو صور PNG من data.js).
   لاستعمال صور حقيقية: حط الملفات بالمسارات المكتوبة بـ images بكل نبتة، وفعّل ART.useImages.
   ========================================================= */

const Art = (() => {
  function leafPath(s, round) {
    const w = s * (round ? 0.46 : 0.3);
    return `M0 0C${w} ${-s * .22} ${w * 1.05} ${-s * .7} 0 ${-s}C${-w * 1.05} ${-s * .7} ${-w} ${-s * .22} 0 0Z`;
  }
  function leaf(L, x, y, ang, s, alt) {
    s *= L.leafScale || 1;
    return `<g transform="translate(${x} ${y}) rotate(${ang})">` +
      `<path d="${leafPath(s, L.shape === 'round')}" fill="${alt ? L.leaf2 : L.leaf}" stroke="${L.edge}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="M0 -1V${-s * .78}" stroke="${L.edge}" stroke-width=".9" opacity=".45"/></g>`;
  }
  const leaves = (L, list) => list.map(a => leaf(L, ...a)).join('');
  const stem = (L, d, w = 3) => `<path d="${d}" stroke="${L.stem}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  function flower(L, x, y, r = 3) {
    let petals = '';
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      petals += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${r * .75}" fill="${L.flower}" stroke="rgba(0,0,0,.12)" stroke-width=".6"/>`;
    }
    return petals + `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="#f6a821"/>`;
  }
  function fruit(L, x, y, r) {
    // الرمان: ثمرة مدوّرة فوقها تاج صغير
    if (L.fruitShape === 'crown') {
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${L.fruit}" stroke="rgba(0,0,0,.2)" stroke-width="1"/>` +
        `<ellipse cx="${x - r * .35}" cy="${y - r * .35}" rx="${r * .3}" ry="${r * .2}" fill="#fff" opacity=".5"/>` +
        `<path d="M${x - 3.5} ${y - r + 1.5} L${x - 2.5} ${y - r - 3} L${x - .8} ${y - r} L${x} ${y - r - 3.5} L${x + .8} ${y - r} L${x + 2.5} ${y - r - 3} L${x + 3.5} ${y - r + 1.5}Z" fill="${L.fruit}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>`;
    }
    if (L.fruitShape === 'long') {
      return `<g transform="rotate(12 ${x} ${y})">` +
        `<ellipse cx="${x}" cy="${y + r * .5}" rx="${r * .55}" ry="${r * 1.35}" fill="${L.fruit}" stroke="rgba(0,0,0,.18)" stroke-width="1"/>` +
        `<ellipse cx="${x - r * .2}" cy="${y + r * .2}" rx="${r * .14}" ry="${r * .5}" fill="#fff" opacity=".5"/>` +
        `<path d="M${x - 3.5} ${y - r * .7} Q${x} ${y - r * 1.15} ${x + 3.5} ${y - r * .7}Z M${x} ${y - r * 1} V${y - r * 1.6}" stroke="${L.leaf2}" stroke-width="2" fill="${L.leaf2}" stroke-linecap="round"/></g>`;
    }
    const rx = L.fruitShape === 'oval' ? r * 1.1 : r;
    const ry = L.fruitShape === 'oval' ? r * .85 : r;
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${L.fruit}" stroke="rgba(0,0,0,.18)" stroke-width="1"/>` +
      `<ellipse cx="${x - r * .35}" cy="${y - r * .35}" rx="${r * .3}" ry="${r * .2}" fill="#fff" opacity=".6"/>` +
      `<path d="M${x - 3.5} ${y - r + 1} L${x} ${y - r - 2} L${x + 3.5} ${y - r + 1} M${x} ${y - r - 2} V${y - r + 2}" stroke="${L.stem}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  }
  const mound = '<ellipse cx="50" cy="95" rx="21" ry="5" fill="#3f2210" opacity=".45"/>';

  function stage0() {
    return '<ellipse cx="50" cy="93" rx="18" ry="7" fill="#6b3f1f"/><ellipse cx="50" cy="91" rx="12" ry="4" fill="#80502b"/>' +
      '<ellipse cx="45" cy="90" rx="3.2" ry="2.1" fill="#e6c992" transform="rotate(-20 45 90)"/>' +
      '<ellipse cx="55" cy="90.5" rx="3.2" ry="2.1" fill="#e6c992" transform="rotate(25 55 90.5)"/>';
  }
  function stage1(L) {
    return mound + stem(L, 'M50 95 Q49 86 50 76') +
      leaves(L, [[50, 81, -58, 15, 0], [50, 81, 58, 15, 1], [50, 77, 0, 10, 0]]);
  }
  // نباتات بتمد على الأرض (البطيخ): ورق ممدود وثمار كبيرة مخططة
  function groundVine(L, ripe) {
    let s = '<ellipse cx="50" cy="95" rx="34" ry="5" fill="#3f2210" opacity=".4"/>' +
      stem(L, 'M16 91 Q50 80 86 91', 2.6) +
      leaves(L, [[20, 91, -100, 15, 0], [33, 87, -70, 17, 1], [67, 87, 70, 17, 0], [82, 91, 100, 15, 1], [50, 81, -8, 15, 0], [43, 84, -40, 12, 1], [58, 83, 40, 12, 1]]);
    if (!ripe) return s + [[30, 80], [70, 80], [50, 70]].map(([x, y]) => flower(L, x, y, 3)).join('');
    for (const [x, y, r] of [[36, 84, 11], [65, 86, 9]]) {
      s += `<ellipse cx="${x}" cy="${y}" rx="${r * 1.25}" ry="${r}" fill="${L.fruit}" stroke="rgba(0,0,0,.2)" stroke-width="1"/>`;
      for (let k = -2; k <= 2; k++) {
        s += `<path d="M${x + k * r * .42} ${y - r + 1} Q${x + k * r * .58} ${y} ${x + k * r * .42} ${y + r - 1}" stroke="${L.stripe}" stroke-width="1.8" fill="none" opacity=".75"/>`;
      }
      s += `<ellipse cx="${x - r * .4}" cy="${y - r * .45}" rx="${r * .35}" ry="${r * .18}" fill="#fff" opacity=".35"/>`;
    }
    return s;
  }

  function stage2(L) {
    if (L.ground) return groundVine(L, false);
    let s = mound +
      stem(L, 'M50 96 Q48 75 50 50') + stem(L, 'M50 80 Q40 72 36 62', 2.4) + stem(L, 'M50 74 Q60 66 64 58', 2.4) +
      leaves(L, [
        [50, 86, -62, 16, 1], [50, 86, 62, 16, 0], [36, 64, -40, 15, 0], [64, 60, 40, 15, 1],
        [50, 70, -50, 17, 0], [50, 62, 50, 16, 1], [50, 54, -25, 14, 0], [50, 54, 25, 14, 1],
      ]);
    const spots = L.fruit ? [[36, 58], [64, 54], [50, 47]] : [[50, 46], [45, 50], [55, 50], [36, 58], [64, 54]];
    s += spots.map(([x, y]) => flower(L, x, y, L.fruit ? 3.4 : 2.6)).join('');
    return s;
  }
  function stage3(L) {
    if (L.ground) return groundVine(L, true);
    let s = '<ellipse cx="50" cy="95" rx="26" ry="5.5" fill="#3f2210" opacity=".45"/>' +
      stem(L, 'M50 96 Q50 70 50 38', 3.6) + stem(L, 'M50 88 Q36 76 28 54', 2.8) + stem(L, 'M50 84 Q66 72 72 50', 2.8) +
      leaves(L, [
        [50, 86, -65, 18, 0], [50, 86, 65, 18, 1],
        [28, 56, -20, 16, 1], [31, 64, -60, 16, 0], [37, 73, -80, 15, 1],
        [72, 52, 20, 16, 0], [69, 60, 60, 16, 1], [63, 70, 80, 15, 0],
        [50, 72, -45, 19, 1], [50, 72, 45, 19, 0], [50, 58, -35, 18, 0], [50, 58, 35, 18, 1],
        [50, 46, -15, 16, 1], [50, 46, 15, 16, 0], [50, 40, 0, 14, 0],
      ]);
    if (L.fruit) {
      const fs = L.fruitSize || 1;
      const spots = fs > 1.2 ? [[40, 74, 7], [62, 62, 7.5]] : [[38, 70, 7], [62, 64, 7.5], [46, 54, 6.5], [58, 80, 7], [30, 59, 6]];
      s += spots.map(a => fruit(L, a[0], a[1], a[2] * fs)).join('');
    }
    return s;
  }
  const STAGES = [stage0, stage1, stage2, stage3];

  function plant(p, stage) {
    if (DATA.ART.useImages && p.images && p.images.stages[stage]) {
      return `<img src="${p.images.stages[stage]}" alt="" draggable="false">`;
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${STAGES[stage](p.look)}</svg>`;
  }
  function icon(p) {
    if (DATA.ART.useImages && p.images && p.images.icon) {
      return `<img src="${p.images.icon}" alt="" draggable="false">`;
    }
    return `<svg viewBox="12 24 76 76" aria-hidden="true">${stage3(p.look)}</svg>`;
  }
  return { plant, icon };
})();
