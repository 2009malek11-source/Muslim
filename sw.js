/* sw.js — Service Worker «المسلم» (إعادة بناء كاملة).
 * العقد مع بقية الموقع (لا يتغير):
 *   - tools/build.py يكتب سطرَي BID/CORE تلقائيًا في كل بناء؛ والصفحة تسجّله مرة واحدة من script.js بالمسار ./sw.js
 *   - updater.js يرسل إليه {type:'skip-waiting'} بعد موافقة المستخدم، ويحذف كاشات muslim-shell-* القديمة عند «التحديث الإجباري».
 *   - service-worker.js مجرد جسر قديم (importScripts) لمن سُجّل عنده الاسم القديم؛ يبقى كما هو.
 * السياسة:
 *  1) كاش واجهة واحد لكل إصدار: muslim-shell-<BID>. التثبيت لا يكتمل إلا إذا نزلت كل ملفات الإصدار سليمة (200 وليست صفحة خطأ)،
 *     وإلا بقيت النسخة العاملة القديمة كما هي وتُعاد المحاولة لاحقًا. ما لم يتغير (?h= نفسه) يُنسخ من الكاش السابق بلا تنزيل.
 *  2) التنقّل (HTML): الشبكة أولًا بلا كاش HTTP (مع Navigation Preload) ومهلة 3.5 ث ثم نسخة الإصدار نفسه حصرًا.
 *  3) التفعيل: تُحذف كاشات الواجهة القديمة فقط. كل كاش آخر (مصحف، أحاديث، أصوات، خطوط، إعدادات، تنزيلات) لا يُمس أبدًا.
 *  4) لا يُخزَّن أي رد غير 200، ولا الردود المعتمة. المدير (admin*) وملفات الإصدار (version/build/sw) وكل الطلبات الخارجية الديناميكية
 *     (Supabase وغيرها) تذهب للشبكة مباشرة ولا يعترضها الـ SW. الصوت والفيديو وطلبات Range تُترك للمتصفح.
 *  5) النسخة الجديدة بعد أول تثبيت تنتظر موافقة المستخدم (زر «تحديث الآن» في updater.js) فلا خلط بين إصدارين أثناء الاستخدام. */
const BID = '1e91bdb4ee', BT = 1795862262;
const CACHE = 'muslim-shell-' + BID;
const FONTS = 'muslim-fonts-v1';
const SHELL_RE = /^muslim-shell-/;
const CORE = ["./", "./index.html", "./manifest.json", "./security-hardening.19684275ed.js?h=19684275ed", "./app-config.5438345603.js?h=5438345603", "./radius.9e04d13f54.css?h=9e04d13f54", "./style.6811ad183b.css?h=6811ad183b", "./script.451e714e44.js?h=9d4fd48511", "./assistant-cmd.2559bdf697.js?h=2559bdf697", "./travel.575fe86c2d.js?h=575fe86c2d", "./reciters-nationality.7cebd14c9a.js?h=7cebd14c9a", "./playlist.29cb6d27a9.js?h=29cb6d27a9", "./app107.1f84abe846.css?h=1f84abe846", "./nova.a8cedecdf9.css?h=a8cedecdf9", "./plus.94730487f9.css?h=8fbd04690e", "./adhan-config.6ae52d635c.js?h=6ae52d635c", "./prayer.c5beb1abed.js?h=c5beb1abed", "./push-client.4214f64b48.js?h=4214f64b48", "./audio-manager.6c123ab5bd.js?h=6c123ab5bd", "./notifications.05589a9a61.js?h=05589a9a61", "./notification-settings.bc601aaa58.js?h=bc601aaa58", "./prayer-notifications.610021a76a.js?h=610021a76a", "./iqama-notifications.8e8180306f.js?h=8e8180306f", "./adhkar-notifications.a924207814.js?h=a924207814", "./backgrounds.a7c6d115bb.js?h=c73b5383d9", "./bg-user.0a4a84fb50.js?h=6efcf5890c", "./updater.99922a2b88.js?h=99922a2b88", "./calendar.abb99a59d5.js?h=abb99a59d5", "./radius.f2a462260f.js?h=f2a462260f", "./favorites-ui.6030262305.js?h=6030262305", "./mushaf.2c3d9931e4.js?h=ae815c83a0", "./hadith107.9e2a30c070.js?h=84885eee6e", "./stories.0000000000.js?h=eb530fe410", "./occasions.0000000000.js?h=e2247991cc", "./cards.0000000000.js?h=dbaae161e2", "./mosques.01cef142c6.js?h=01cef142c6", "./abloop.aa1b7fb463.js?h=aa1b7fb463", "./qibla.07d4df4660.js?h=07d4df4660", "./app107.6c65c03db4.js?h=6c65c03db4", "./fuzzy.e42b2ec543.js?h=e42b2ec543", "./seo.26f37a5ced.js?h=26f37a5ced", "./player-bar.1a69d47bc7.js?h=1a69d47bc7", "./assistant-kb.75f239c22f.js?h=75f239c22f", "./perf120.037c390b1c.js?h=037c390b1c", "./kids-salah.2911d944ed.js?h=2911d944ed", "./repeat-plus.00f1fcf10d.js?h=00f1fcf10d", "./quran-test.a105d75e53.js?h=a105d75e53", "./whatsnew.562cec4c22.js?h=562cec4c22", "./nova.bb001b49ab.js?h=57c10ad4be", "./theme-plus.a2c3129997.js?h=a2c3129997", "./mushaf-plus.c979ad5995.js?h=16ae2e9954", "./ui-plus.3b0b586a3b.js?h=979aff296d", "./site-control.bc98139727.js?h=082dd01b75", "./support.166ac2135b.js?h=166ac2135b", "./ic-192.png", "./ic-512.png", "./identity.webp", "./nv-hero-l.webp", "./nv-hero-p.webp", "./nv-quran-l.webp", "./nv-quran-p.webp", "./nv-sky.webp"];
/* ملفات خفيفة تُحمَّل في الخلفية بعد التفعيل (لا تمنع اكتمال التحديث). الصور الكبيرة تُخزَّن عند أول استعمال فقط. */
const SOFT = ["./bg-1-t.jpg", "./bg-2-t.jpg", "./bg-3-t.jpg", "./bg-4-t.jpg", "./bg-5-t.jpg", "./bg-6-t.jpg", "./bg-7-t.jpg", "./bg-8-t.jpg", "./bg-9-t.jpg", "./bg-10-t.jpg", "./bg-11-t.jpg", "./bg-12-t.jpg", "./bg-13-t.jpg", "./bg-14-t.jpg", "./bg-15-t.jpg", "./bg-16-t.jpg"];
/* لا يعترضها الـ SW إطلاقًا: صفحات وملفات المدير + ملفات الإصدار */
const NEVER = /\/(admin[^\/]*|sw\.js|service-worker\.js|build\.json|version\.json)$/;

const cm = (req, opt) => caches.open(CACHE).then(c => c.match(req, opt));
const sleep = ms => new Promise(r => setTimeout(r, ms));
function good(r) { return !!(r && r.status === 200 && (r.type === 'basic' || r.type === 'cors')); }
function fetchT(u, ms, init) {
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ac ? setTimeout(() => ac.abort(), ms) : 0;
    return fetch(new Request(u, Object.assign({ cache: 'reload' }, init || {})), ac ? { signal: ac.signal } : undefined).finally(() => clearTimeout(t));
}
function put(cache, key, res) {
    if (!good(res)) return Promise.resolve(res);
    const copy = res.clone();
    return caches.open(cache).then(c => c.put(key, copy)).then(() => res).catch(() => res);
}

/* ---------- التثبيت ---------- */
async function precache() {
    const c = await caches.open(CACHE);
    const olds = (await caches.keys()).filter(k => SHELL_RE.test(k) && k !== CACHE);
    const bad = [];
    for (const u of CORE) {
        if (await c.match(u)) continue;
        let ok = false;
        if (/\?h=/.test(u)) {                         /* نفس المحتوى (?h=) → انسخه من الكاش السابق */
            for (const k of olds) { try { const h = await (await caches.open(k)).match(u); if (good(h)) { await c.put(u, h); ok = true; break; } } catch (_) { } }
        }
        for (let i = 0; i < 4 && !ok; i++) {
            try {
                const r = await fetchT(u, 30000);
                if (good(r)) {
                    await c.put(u, r); ok = true; break;
                }
            } catch (_) { }
            await sleep(800 * (i + 1));
        }
        if (!ok) bad.push(u);
    }
    if (bad.length) { await caches.delete(CACHE); throw new Error('precache failed: ' + bad.join(',')); }
}
async function precacheSoft() {
    const c = await caches.open(CACHE), olds = (await caches.keys()).filter(k => SHELL_RE.test(k) && k !== CACHE);
    for (const u of SOFT) {
        try {
            if (await c.match(u)) continue;
            let done = false;
            for (const k of olds) { const h = await (await caches.open(k)).match(u); if (good(h)) { await c.put(u, h); done = true; break; } }
            if (!done) { const r = await fetchT(u, 30000); if (good(r)) await c.put(u, r); }
        } catch (_) { }
    }
}
self.addEventListener('install', e => {
    /* أول تثبيت: يُفعَّل فورًا. إن وُجدت نسخة نشطة فالجديدة تنتظر موافقة المستخدم */
    e.waitUntil(precache().then(() => (self.registration.active ? undefined : self.skipWaiting())));
});

/* ---------- التفعيل ---------- */
self.addEventListener('activate', e => {
    e.waitUntil((async () => {
        const ks = await caches.keys();
        await Promise.all(ks.filter(k => SHELL_RE.test(k) && k !== CACHE).map(k => caches.delete(k)));
        try { const c = await caches.open('muslim-config-v1'); await c.delete('./__prayer.json'); } catch (_) { }
        try { if (self.registration.navigationPreload) await self.registration.navigationPreload.enable(); } catch (_) { }
        await self.clients.claim();
        e.waitUntil(precacheSoft());
        await checkDue('activate');
    })());
});

/* ---------- التواصل مع الصفحة ---------- */
self.addEventListener('message', e => {
    const d = e.data || {};
    if (d.type === 'skip-waiting') self.skipWaiting();
    if (d.type === 'get-bid' && e.source) e.source.postMessage({ t: 'bid', b: BID, bt: BT });
    if (d.type === 'purge-shell') e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => SHELL_RE.test(k) && k !== CACHE).map(k => caches.delete(k)))));
    if (d.type === 'notify-sync' || d.type === 'wake') e.waitUntil(checkDue('message'));
    if (d.type === 'reminders-updated') e.waitUntil(checkReminders());
});

/* ---------- الاستراتيجيات ---------- */
const OFFLINE_HTML = '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body dir=rtl style="font-family:sans-serif;padding:2em;line-height:1.9">لا يوجد اتصال، ولم يُنزَّل التطبيق على هذا الجهاز بعد. اتصل بالإنترنت مرة واحدة ثم أعد المحاولة.</body>';
function shellFallback() {
    return cm('./index.html', { ignoreSearch: true }).then(h => h || cm('./', { ignoreSearch: true }));
}
function navigate(e) {
    const req = e.request;
    const net = (e.preloadResponse ? Promise.resolve(e.preloadResponse).catch(() => null) : Promise.resolve(null))
        .then(p => p || fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'follow' })));
    return new Promise(resolve => {
        let done = false;
        const fin = r => { if (!done) { done = true; clearTimeout(t); resolve(r); } };
        const t = setTimeout(() => { shellFallback().then(h => { if (h) fin(h); }); }, 3500);   /* بطيء: نسخة هذا الإصدار الكاملة؛ والشبكة تتابع في الخلفية */
        net.then(r => {
            if (r && r.ok) return fin(r);
            if (r && r.status < 500 && r.status !== 0) return fin(r);                            /* 404 وما شابه: يُعرض كما هو، لا يُستبدل بنسخة قديمة */
            shellFallback().then(h => fin(h || r));
        }, () => shellFallback().then(h => fin(h || new Response(OFFLINE_HTML, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
        e.waitUntil(net.catch(() => { }));
    });
}
function cacheFirst(e) {                                  /* ملفات ?h= : المحتوى ثابت لكل رابط */
    return cm(e.request).then(hit => hit || fetch(e.request).then(r => put(CACHE, e.request, r)));
}
function networkFirst(e, ms) {                            /* js/css بلا ?h= : الجديد أولًا */
    return new Promise(resolve => {
        let done = false;
        const fin = r => { if (!done && r) { done = true; clearTimeout(t); resolve(r); } };
        const t = setTimeout(() => cm(e.request).then(fin), ms);
        fetch(e.request).then(r => { if (good(r)) { put(CACHE, e.request, r.clone()); return fin(r); } cm(e.request).then(h => fin(h || r)); },
            () => cm(e.request).then(h => fin(h || Response.error())));
    });
}
function swr(e) {                                         /* صور/خطوط/JSON: من الكاش فورًا ثم تحديث الخلفية */
    return cm(e.request).then(hit => {
        const net = fetch(e.request).then(r => put(CACHE, e.request, r)).catch(() => null);
        if (hit) { e.waitUntil(net); return hit; }
        return net.then(r => r || Response.error());
    });
}
self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET') return;
    if (req.headers.has('range') || req.destination === 'audio' || req.destination === 'video') return;
    const url = new URL(req.url), d = req.destination, p = url.pathname;
    if (url.origin === self.location.origin) {
        if (NEVER.test(p)) return;                                   /* المدير وملفات الإصدار: الشبكة مباشرة */
        if (/\.(mp3|m4a|ogg|wav)$/i.test(p)) return;
        if (req.mode === 'navigate' || d === 'document') {
            e.waitUntil(checkDue('navigate'));
            e.respondWith(navigate(e));
            return;
        }
        if (url.searchParams.has('h') && (d === 'script' || d === 'style' || d === '')) { e.respondWith(cacheFirst(e)); return; }
        if (d === 'script' || d === 'style' || /\.(js|css)$/.test(p)) { e.respondWith(networkFirst(e, 4000)); return; }
        e.respondWith(swr(e));
        return;
    }
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
        e.respondWith(caches.open(FONTS).then(c => c.match(req)).then(hit => { const net = fetch(req).then(r => put(FONTS, req, r)).catch(() => null); if (hit) { e.waitUntil(net); return hit; } return net.then(r => r || Response.error()); }));
    }
});

/* ===== جدول التنبيهات المحلي (يقرأ IndexedDB التي تكتبها الصفحة) ===== */
function idb() {
    return new Promise((res, rej) => {
        const r = indexedDB.open('muslim-notify', 1);
        r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv'); if (!d.objectStoreNames.contains('events')) d.createObjectStore('events', { keyPath: 'id' }); if (!d.objectStoreNames.contains('fired')) d.createObjectStore('fired'); };
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
}
function idbRun(db, stores, mode, fn) {
    return new Promise((res, rej) => { const t = db.transaction(stores, mode); let out; try { out = fn(t); } catch (e) { rej(e); return; } t.oncomplete = () => res(out && typeof out === 'object' && 'result' in out ? out.result : out); t.onerror = t.onabort = () => rej(t.error); });
}
let checking = false;
async function checkDue(src) {
    if (checking) return; checking = true;
    try {
        if (!('indexedDB' in self)) return;
        const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        if (cs.some(c => c.visibilityState === 'visible')) return;          // الصفحة المفتوحة تتولى الأمر بنفسها
        const db = await idb();
        try {
            const settings = await idbRun(db, 'kv', 'readonly', t => t.objectStore('kv').get('settings'));
            if (!settings || !settings.master || settings.notify === false) return;
            const events = await idbRun(db, 'events', 'readonly', t => t.objectStore('events').getAll());
            const fired = {};
            await idbRun(db, 'fired', 'readonly', t => { const rq = t.objectStore('fired').openCursor(); rq.onsuccess = () => { const c = rq.result; if (c) { fired[c.key] = c.value; try { c.continue(); } catch (_) { } } }; return { get result() { return fired; } }; });
            const now = Date.now();
            for (const ev of events) {
                if (fired[ev.id] || ev.t > now || now - ev.t > (ev.grace || 300000)) continue;
                const vib = !(settings.sound && settings.sound.vibrate === false);
                try {
                    await self.registration.showNotification(ev.title, { body: ev.body || '', tag: ev.id, icon: ICON, badge: ICON, lang: 'ar', dir: 'rtl', vibrate: vib ? [250, 120, 250] : undefined, requireInteraction: ev.kind === 'adhan' || ev.kind === 'iqama', data: { open: ev.open || 'prayer', adhan: ev.kind === 'adhan', key: ev.prayer || ev.key || '', t: ev.t, id: ev.id, kind: ev.kind } });
                    await idbRun(db, 'fired', 'readwrite', t => { t.objectStore('fired').put(Date.now(), ev.id); });
                } catch (_) { }
            }
        } finally { db.close(); }
    } catch (_) { } finally { checking = false; }
}
const ICON = './ic-192.png';
function safeOpen(o) { return /^[a-zA-Z0-9_-]{2,24}$/.test(o || '') ? o : 'daily'; }
self.addEventListener('notificationclick', e => {
    e.notification.close();
    const d = e.notification.data || {}, page = safeOpen(d.open), adhan = d.adhan && d.key ? String(d.key) : '';
    e.waitUntil((async () => {
        try {
            const scope = self.registration.scope;
            const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
            for (const c of cs) {
                if (c.url.indexOf(scope) === 0 && 'focus' in c) {
                    c.postMessage({ type: 'open', page, adhan });
                    return await c.focus();
                }
            }
            return await self.clients.openWindow(scope + '?open=' + encodeURIComponent(page) + (adhan ? '&adhan=' + encodeURIComponent(adhan) : ''));
        }
        catch (_) { }
    })());
});
self.addEventListener('push', e => {
    let d = {};
    try {
        d = e.data ? e.data.json() : {};
    }
    catch (_) {
        try {
            d = { title: e.data.text() };
        }
        catch (__) {
            d = {};
        }
    }
    const opt = { body: String(d.body || ''), tag: String(d.tag || 'push'), icon: ICON, badge: ICON, lang: 'ar', dir: 'rtl', vibrate: [200, 100, 200], renotify: false,
        requireInteraction: d.kind === 'at', data: { open: safeOpen(d.open), adhan: !!d.adhan, key: String(d.key || ''), t: +d.t || 0, kind: String(d.kind || '') } };
    e.waitUntil((async () => {
        try {
            await self.registration.showNotification(String(d.title || 'المسلم'), opt);
        }
        catch (_) {
            try {
                await self.registration.showNotification('المسلم', { body: opt.body, tag: opt.tag, icon: ICON });
            }
            catch (__) { }
        }
        try {
            const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
            cs.forEach(c => { if (c.visibilityState === 'visible')
                c.postMessage({ type: 'push', adhan: !!d.adhan, key: String(d.key || ''), t: +d.t || 0, open: safeOpen(d.open) }); });
        }
        catch (_) { }
    })());
});
function b64u8(b) { b = String(b).replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4)
    b += '='; const s = atob(b), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++)
    o[i] = s.charCodeAt(i); return o; }
self.addEventListener('pushsubscriptionchange', e => {
    e.waitUntil((async () => {
        try {
            const c = await caches.open('muslim-config-v1'), r = await c.match('./__push.json');
            if (!r)
                return;
            const cfg = await r.json();
            if (!cfg.on || !cfg.api || !cfg.key)
                return;
            const sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u8(cfg.key) });
            const body = Object.assign({}, cfg.payload || {}, { subscription: sub.toJSON() });
            const res = await fetch(cfg.api + '/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            if (res.ok) {
                cfg.syncedAt = Date.now();
                await c.put('./__push.json', new Response(JSON.stringify(cfg), { headers: { 'Content-Type': 'application/json' } }));
            }
        }
        catch (_) { }
    })());
});
async function pushActive() {
    try {
        const c = await caches.open('muslim-config-v1'), r = await c.match('./__push.json');
        if (!r)
            return false;
        const j = await r.json();
        if (!j.on || !j.api)
            return false;
        if (Date.now() - (j.syncedAt || 0) > 8 * 864e5)
            return false;
        return !!(await self.registration.pushManager.getSubscription());
    }
    catch (_) {
        return false;
    }
}
async function fireFile(cache, name, window_ms) {
    const r = await cache.match(name);
    if (!r)
        return;
    const cfg = await r.json(), now = Date.now(), fired = cfg.fired || {};
    let changed = false;
    for (const ev of cfg.events || []) {
        if (fired[ev.tag])
            continue;
        if (ev.t <= now && ev.t >= now - window_ms) {
            await self.registration.showNotification(ev.title, { body: ev.body || '', tag: ev.tag, icon: './ic-192.png', badge: './ic-192.png', lang: 'ar', dir: 'rtl', vibrate: [200, 100, 200], requireInteraction: ev.kind === 'at', data: { open: ev.kind === 'greet' ? 'home' : 'prayer' } });
            fired[ev.tag] = 1;
            changed = true;
        }
    }
    if (changed) {
        cfg.fired = fired;
        await cache.put(name, new Response(JSON.stringify(cfg), { headers: { 'Content-Type': 'application/json' } }));
    }
}
async function checkReminders() {
    try {
        if (await pushActive())
            return;
        const c = await caches.open('muslim-config-v1');
        await fireFile(c, './__greet.json', 6 * 3600e3);
        const r = await c.match('./__reminders.json');
        if (!r)
            return;
        const cfg = await r.json(), now = new Date(), day = now.getDay(), k = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
        const fired = cfg.fired || {};
        let changed = false;
        for (const d of cfg.list || []) {
            if (d.days && d.days.indexOf(day) < 0)
                continue;
            const hm = String(d.time || '').split(':'), at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), +hm[0], +hm[1], 0).getTime();
            if (!(at <= now.getTime() && at >= now.getTime() - 2 * 3600e3) || fired[d.id] === k)
                continue;
            await self.registration.showNotification('حان وقت: ' + d.t, { body: d.b || '', tag: 'deed-' + d.id, icon: './ic-192.png', badge: './ic-192.png', lang: 'ar', dir: 'rtl', data: { open: 'daily' } });
            fired[d.id] = k;
            changed = true;
        }
        if (changed) {
            cfg.fired = fired;
            await c.put('./__reminders.json', new Response(JSON.stringify(cfg), { headers: { 'Content-Type': 'application/json' } }));
        }
    }
    catch (_) { }
}
self.addEventListener('periodicsync', e => {
    if (e.tag === 'muslim-notify-check') e.waitUntil(Promise.all([checkDue('periodic'), checkReminders()]));
    else if (e.tag === 'muslim-reminders' || e.tag === 'muslim-prayer') e.waitUntil(checkReminders());
});
