'use strict';
/* =========================================================
   sw.js — تشغيل اللعبة بدون إنترنت.
   الصفحة: الشبكة أولاً بمهلة 4 ثواني، وإلا النسخة المحفوظة.
   ملفات الصفحة بتمشي ورا الصفحة: إذا الصفحة إجت من الشبكة كل ملفاتها من الشبكة،
   وإذا إجت من المحفوظ كل ملفاتها من المحفوظ. هيك ما بيختلط ملف جديد مع ملف قديم.
   الخطوط: من المحفوظ أولاً.
   عند إضافة ملف جديد للعبة: أضفه إلى SHELL وارفع رقم CACHE.
   ========================================================= */

const CACHE = 'sathi-v7';
const SHELL = [
  './',
  'index.html',
  'style.css',
  'data.js',
  'state.js',
  'game.js',
  'parent.js',
  'art.js',
  'ui.js',
  'birds.js',
  'map.js',
  'kitchen.js',
  'stall.js',
  'cat.js',
  'sound.js',
  'tutorial.js',
  'farm.js',
  'book.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// مصدر كل صفحة مفتوحة: 'net' أو 'cache' (بيضيع إذا انطفى الـ service worker، وقتها منرجع للشبكة)
const sources = new Map();

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
  });
}

function fromCache(cache, req) {
  return cache.match(req, { ignoreSearch: true });
}

function navigate(e) {
  return caches.open(CACHE).then(cache => withTimeout(fetch(new Request(e.request.url, { cache: 'no-cache' })), 4000).then(res => {
    if (res.ok) cache.put('index.html', res.clone());
    sources.set(e.resultingClientId, 'net');
    return res;
  }).catch(() => {
    sources.set(e.resultingClientId, 'cache');
    return fromCache(cache, 'index.html').then(hit => hit || fetch(e.request));
  }));
}

function asset(e) {
  const req = e.request;
  return caches.open(CACHE).then(cache => {
    if (sources.get(e.clientId) === 'cache') {
      return fromCache(cache, req).then(hit => hit || fetch(req));
    }
    // الصفحة من الشبكة: الملف من الشبكة كمان (بدون كاش المتصفح القديم).
    // إذا تأخر كثير أو ما في إنترنت، منرجع للمحفوظ حتى ما تعلق اللعبة على التحميل.
    // (نادر: على نت ضعيف كثير بعد تحديث ممكن ملف قديم يختلط مع جديد مرة وحدة، وهاد أهون من التعليق)
    const net = fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    return withTimeout(net, 10000).catch(() => fromCache(cache, req).then(hit => hit || net));
  });
}

function cacheFirst(req) {
  return caches.open(CACHE).then(cache => cache.match(req).then(hit => hit || fetch(req).then(res => {
    cache.put(req, res.clone());
    return res;
  })));
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === self.location.origin) e.respondWith(e.request.mode === 'navigate' ? navigate(e) : asset(e));
  else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') e.respondWith(cacheFirst(e.request));
});
