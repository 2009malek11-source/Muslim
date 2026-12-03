/* المرونة: (1) دوائر تحميل تظهر عند أي تأخير (أقسام/سور/قرّاء/شبكة/صوت)
 *          (2) مصادر احتياطية للبيانات (CDN مرايا) (3) مصادر احتياطية للتلاوات: المصدر الثاني فالثالث إن تعطّل الأول. */
(function () {
    'use strict';
    var W = window, pending = 0, lastShow = 0, hideT = 0, ring, big, bigT = 0;
    var CSS = '@keyframes mSp{to{transform:rotate(360deg)}}#mSpin{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:50%;margin-left:-17px;width:34px;height:34px;border-radius:50%;z-index:99990;pointer-events:none;background:rgba(10,40,32,.82);box-shadow:0 4px 16px rgba(0,0,0,.35);display:none;align-items:center;justify-content:center}#mSpin.on{display:flex}#mSpin i,#mSpinBig i{display:block;border-radius:50%;border:3px solid rgba(240,194,90,.25);border-top-color:#f0c25a;animation:mSp .7s linear infinite}#mSpin i{width:20px;height:20px}#mSpinBig{position:fixed;left:50%;top:44%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(10,40,32,.78);box-shadow:0 8px 30px rgba(0,0,0,.35);z-index:99989;pointer-events:none;display:none;align-items:center;justify-content:center}#mSpinBig.on{display:flex}#mSpinBig i{width:38px;height:38px;border-width:4px}@media (prefers-reduced-motion:reduce){#mSpin i,#mSpinBig i{animation-duration:1.6s}}';
    function ui() {
        if (ring || !document.body) return;
        var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
        ring = document.createElement('div'); ring.id = 'mSpin'; ring.setAttribute('role', 'status'); ring.setAttribute('aria-label', 'جارٍ التحميل'); ring.innerHTML = '<i></i>';
        big = document.createElement('div'); big.id = 'mSpinBig'; big.setAttribute('aria-hidden', 'true'); big.innerHTML = '<i></i>';
        document.body.appendChild(ring); document.body.appendChild(big);
    }
    /* حلقة صغيرة: لا تظهر إلا إن تأخّر العمل أكثر من 700ms (لا وميض ولا ثقل في القوائم)، وتختفي فور الانتهاء */
    var showT = 0;
    function busy(d) {
        pending = Math.max(0, pending + d); if (!document.body) return; ui(); if (!ring) return;
        if (pending > 0) { if (!showT && !ring.classList.contains('on')) showT = setTimeout(function () { showT = 0; if (pending > 0) { ring.classList.add('on'); lastShow = Date.now(); } }, 700); }
        else { clearTimeout(showT); showT = 0; clearTimeout(hideT); hideT = setTimeout(function () { if (!pending) ring.classList.remove('on'); }, 120); }
    }
    /* حلقة كبيرة عند الانتقال: لا تعيق شيئًا؛ تظهر فقط إن بقي تحميل شبكة جارٍ بعد 500ms وتزول فور انتهائه */
    function flash() {
        ui(); if (!big) return; clearTimeout(bigT); var t0 = Date.now();
        (function chk() {
            var el = Date.now() - t0;
            if (pending > 0 && el < 9000) { if (el > 500) big.classList.add('on'); bigT = setTimeout(chk, 120); } else big.classList.remove('on');
        })();
    }
    W.mBusy = busy; W.mFlash = flash;

    /* ---------- (2) مرايا CDN للبيانات ---------- */
    function mirrors(u) {
        var m, out = [];
        if ((m = u.match(/^https:\/\/(?:cdn|fastly|gcore|testingcf)\.jsdelivr\.net\/gh\/([^\/]+)\/([^@\/]+)@([^\/]+)\/(.*)$/))) {
            out.push('https://raw.githubusercontent.com/' + m[1] + '/' + m[2] + '/' + m[3] + '/' + m[4]);
            ['fastly', 'gcore', 'cdn'].forEach(function (h) { var x = 'https://' + h + '.jsdelivr.net/gh/' + m[1] + '/' + m[2] + '@' + m[3] + '/' + m[4]; if (x !== u) out.push(x); });
        } else if ((m = u.match(/^https:\/\/raw\.githubusercontent\.com\/([^\/]+)\/([^\/]+)\/([^\/]+)\/(.*)$/))) {
            ['cdn', 'fastly', 'gcore'].forEach(function (h) { out.push('https://' + h + '.jsdelivr.net/gh/' + m[1] + '/' + m[2] + '@' + m[3] + '/' + m[4]); });
        } else if ((m = u.match(/^https:\/\/(?:cdn|fastly|gcore|testingcf)\.jsdelivr\.net\/npm\/(.*)$/))) {
            ['fastly', 'gcore'].forEach(function (h) { var x = 'https://' + h + '.jsdelivr.net/npm/' + m[1]; if (x !== u) out.push(x); }); out.push('https://unpkg.com/' + m[1]);
        } else if ((m = u.match(/^https:\/\/api\.aladhan\.com\/(.*)$/))) { out.push('https://aladhan.com/' + m[1]); }
        return out;
    }
    var of = W.fetch, WHY = null;
    function why(kind, status) { WHY = { kind: kind, status: status || 0, at: Date.now() }; W.__mWhy = WHY; }
    function reasonText() {
        if (navigator.onLine === false) return 'لا يوجد اتصال بالإنترنت على جهازك';
        if (!WHY || Date.now() - WHY.at > 60000) return 'لم يصل ردّ من المصدر';
        if (WHY.kind === 'status') {
            if (WHY.status === 404) return 'الملف غير موجود لدى المصدر (404)';
            if (WHY.status === 429) return 'المصدر يحدّ الطلبات مؤقتًا (429)';
            if (WHY.status === 403) return 'المصدر رفض الطلب (403)';
            if (WHY.status >= 500) return 'خادم المصدر لا يستجيب الآن (HTTP ' + WHY.status + ')';
            return 'ردّ المصدر برمز غير متوقع (HTTP ' + WHY.status + ')';
        }
        if (WHY.kind === 'timeout') return 'المصدر بطيء جدًا ولم يردّ في الوقت المحدد';
        return 'انقطع الاتصال بالمصدر أو حُجب من شبكتك';
    }
    W.mWhyText = reasonText;
    function tmo(k) {
        var ty = ''; try { ty = (navigator.connection && navigator.connection.effectiveType) || ''; } catch (e) { }
        var base = /^(slow-2g|2g)$/.test(ty) ? 30000 : ty === '3g' ? 18000 : 10000;
        return Math.min(45000, Math.round(base * (1 + 0.6 * (k || 0))));
    }
    var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    function withTimeout(args, ms) {
        var a = [].slice.call(args), init = a[1];
        if (typeof a[0] !== 'string' || (init && init.signal) || !W.AbortController) return { args: a, done: function () { } };
        var ac = new AbortController(), t = setTimeout(function () { try { ac.abort(); } catch (e) { } }, ms);
        a[1] = Object.assign({}, init || {}, { signal: ac.signal });
        return { args: a, done: function () { clearTimeout(t); } };
    }
    if (of) W.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url) || '', isGet = !init || !init.method || /^get$/i.test(init.method);
        var ext = /^https?:/i.test(url) && url.indexOf(location.origin) !== 0;
        var tracked = ext && !/supabase\.co|\.mp3(\?|$)/i.test(url);
        var retry = isGet && typeof input === 'string' && !/supabase\.co|\.mp3(\?|$)|\/(version|build)\.json|\/admin/i.test(url);
        var self = this, args = arguments;
        if (tracked) busy(1);
        if (!retry) { var p0 = of.apply(self, args); return tracked ? p0.then(function (r) { busy(-1); return r; }, function (e) { busy(-1); throw e; }) : p0; }
        var mm = mirrors(url), ROUNDS = 4;
        function one(u) {
            var a = [].slice.call(args); a[0] = u; var w = withTimeout(a, tmo(n));
            return of.apply(self, w.args).then(function (r) { w.done(); return r; }, function (e) { w.done(); throw e; });
        }
        function bad(r) { return !r || !(r.ok || (r.status < 500 && r.status !== 429 && r.status !== 403 && r.status !== 404)); }
        function round() {
            var list = [url].concat(mm), k = 0, firstRes = null, firstErr = null;
            return (function next() {
                if (k >= list.length) { if (firstRes) return firstRes; throw firstErr || new TypeError('failed'); }
                var u = list[k++];
                return one(u).then(function (r) { if (!bad(r)) return r; if (!firstRes) firstRes = r; why('status', r.status); return next(); },
                    function (e) { if (!firstErr) firstErr = e; why(e && e.name === 'AbortError' ? 'timeout' : 'net'); return next(); });
            })();
        }
        var n = 0;
        function loop() {
            return round().then(function (r) {
                if (!bad(r) || r.status === 404 || n >= ROUNDS - 1 || navigator.onLine === false) return r;
                n++; return sleep(500 * Math.pow(2, n - 1)).then(loop);
            }, function (e) {
                if (n >= ROUNDS - 1 || navigator.onLine === false) throw e;
                n++; return sleep(500 * Math.pow(2, n - 1)).then(loop);
            });
        }
        var p = loop();
        return tracked ? p.then(function (r) { busy(-1); return r; }, function (e) { busy(-1); throw e; }) : p;
    };
    /* عند ظهور رسالة «تعذّر…» نُلحق بها السبب الحقيقي مرة واحدة */
    (function () {
        function fix(el) {
            if (!el || el.nodeType !== 1) return;
            if (el.children.length > 3) return;
            var t = el.textContent || '';
            if (t.length > 220 || !/(تعذّر|تعذر|فشل)/.test(t) || el.querySelector && el.querySelector('.mWhy')) return;
            if (el.children.length > 3) return;
            if (/(الموقع|GPS|الميكروفون|الكاميرا|الترجمة|حذف|التنظيف|المسح)/.test(t)) return;
            if (navigator.onLine !== false && !(WHY && Date.now() - WHY.at < 20000)) return;
            var s = document.createElement('small'); s.className = 'mWhy'; s.style.cssText = 'display:block;opacity:.85;margin-top:4px;font-size:.85em';
            s.textContent = 'السبب: ' + reasonText(); el.appendChild(s);
        }
        function boot() {
            if (!document.body || !W.MutationObserver) return;
            var q = [], tm = 0;
            function flush() { tm = 0; var l = q.splice(0, 60); l.forEach(fix); if (q.length) tm = setTimeout(flush, 80); }
            new MutationObserver(function (ms) {
                ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) q.push(n); else if (n.nodeType === 3 && n.parentNode) q.push(n.parentNode); }); if (m.type === 'characterData' && m.target.parentNode) q.push(m.target.parentNode); });
                if (q.length > 400) q.splice(0, q.length - 400);
                if (!tm && q.length) tm = setTimeout(flush, 120);
            }).observe(document.body, { childList: true, subtree: true, characterData: true });
        }
        if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
        try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
    })();

    /* ---------- أقسام: حلقة عند كل انتقال ---------- */
    function hookShow() {
        var o = W.show; if (typeof o !== 'function' || o.__m) return;
        W.show = function (id) { try { if (id !== 'home') flash(380); } catch (e) { } return o.apply(this, arguments); }; W.show.__m = 1;
    }

    /* ---------- (3) صوت: حلقة + مصادر بديلة للتلاوة ---------- */
    function pad3(n) { return String(n).padStart(3, '0'); }
    function urlFor(r, n) {
        if (!r) return '';
        if (r.server) return r.server + pad3(n) + '.mp3';
        if (r.edition && r.edition !== 'mp3quran') return 'https://cdn.islamic.network/quran/audio-surah/' + (r.bitrate || 128) + '/' + r.edition + '/' + n + '.mp3';
        return '';
    }
    function alts(cur, n, curUrl) {
        var out = [], seen = {}; seen[curUrl] = 1;
        var N = W.MSearch ? W.MSearch.norm : function (s) { return String(s || '').trim(); };
        var key = N(cur.name), rw = N(cur.rewaya || '');
        var list = (typeof RECITERS !== 'undefined' && RECITERS) || [];
        list.forEach(function (o) {
            if (!o || o === cur || N(o.name) !== key) return;
            if (rw && o.rewaya && N(o.rewaya) !== rw) return;
            if (o.surahList && o.surahList.length && o.surahList.indexOf(n) < 0) return;
            var u = urlFor(o, n); if (u && !seen[u]) { seen[u] = 1; out.push(u); }
        });
        return out;
    }
    function tryPlay(a, u, ms) {
        return new Promise(function (res, rej) {
            var done = 0, t = setTimeout(function () { fin(new Error('timeout')); }, ms || 12000);
            function fin(err) { if (done) return; done = 1; clearTimeout(t); a.removeEventListener('error', onE); a.removeEventListener('playing', onP); err ? rej(err) : res(); }
            function onE() { fin(new Error('error')); } function onP() { fin(); }
            a.addEventListener('error', onE); a.addEventListener('playing', onP);
            a.src = u; var pr = a.play(); if (pr && pr.catch) pr.catch(function (e) { if (e && e.name === 'NotAllowedError') fin(); else if (e && e.name !== 'AbortError') fin(e); });
        });
    }
    /* مُعرّفات const/let العامة ليست خصائص window، فنقرؤها بالاسم مباشرةً */
    function gA() { try { return typeof audio !== 'undefined' ? audio : null; } catch (e) { return null; } }
    function gR() { try { return typeof currentReader !== 'undefined' ? currentReader : null; } catch (e) { return null; } }
    function gN() { try { return typeof currentSurah !== 'undefined' ? currentSurah : 0; } catch (e) { return 0; } }
    function gNow() { try { return typeof now !== 'undefined' ? now : null; } catch (e) { return null; } }
    function gS() { try { return typeof S !== 'undefined' ? S : null; } catch (e) { return null; } }
    var recovering = 0;
    function recover(num) {
        if (recovering || !gA() || !gR()) return Promise.resolve(false); recovering = 1; busy(1);
        var a = gA(), cur = gR(), curUrl = a.currentSrc || a.src, resume = a.currentTime || 0, list = [curUrl + (curUrl.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now()].concat(alts(cur, num, curUrl)), i = 0;
        return (function next() {
            if (i >= list.length) { recovering = 0; busy(-1); return false; }
            var u = list[i++], host = ''; try { host = new URL(u).hostname; } catch (e) { }
            return tryPlay(a, u, 12000).then(function () {
                if (resume > 3) { try { a.currentTime = resume; } catch (e) { } }
                recovering = 0; busy(-1);
                try { var nw = gNow(); if (nw) nw.textContent = '▶ ' + (gS() ? gS()[num - 1] : '') + ' — مصدر بديل (' + host.replace(/^www\./, '') + ')'; } catch (e) { }
                return true;
            }, function () { return next(); });
        })();
    }
    W.__mRecover = function (n) { return recover(n); };
    function hookAudio() {
        var o = W.playSurah; if (typeof o !== 'function' || o.__m) return;
        W.playSurah = async function (num) {
            busy(1);
            try { await o.apply(this, arguments); } finally { busy(-1); }
            try {
                var a = gA(), nw = gNow();
                if (a && nw && String(nw.textContent).indexOf('❌') === 0 && !/^blob:/.test(a.src)) { var ok = await recover(num); if (!ok) nw.textContent = '❌ تعذر تشغيل ' + (gS() ? gS()[num - 1] : '') + ' من كل المصادر المتاحة الآن. تأكد من الاتصال وحاول لاحقًا.'; }
            } catch (e) { }
        }; W.playSurah.__m = 1;
    }
    function audioSpin() {
        ['loadstart', 'waiting', 'stalled'].forEach(function (ev) { document.addEventListener(ev, function (e) { var t = e.target; if (t && t.tagName === 'AUDIO' && !t.__w) { t.__w = 1; busy(1); } }, true); });
        ['canplay', 'playing', 'error', 'abort', 'emptied', 'pause'].forEach(function (ev) { document.addEventListener(ev, function (e) { var t = e.target; if (t && t.tagName === 'AUDIO' && t.__w) { t.__w = 0; busy(-1); } }, true); });
    }
    /* صور فشل تحميلها: إعادة محاولة صامتة (1.5ث ثم 5ث ثم 12ث) بدل ترك مربع فارغ */
    document.addEventListener('error', function (e) {
        var t = e.target; if (!t || t.tagName !== 'IMG' || !t.src || t.src.indexOf('data:') === 0) return;
        var n = (+t.getAttribute('data-rt') || 0); if (n >= 3) return; t.setAttribute('data-rt', n + 1);
        var src = t.getAttribute('src'); setTimeout(function () { try { t.removeAttribute('src'); t.setAttribute('src', src); } catch (x) { } }, [1500, 5000, 12000][n]);
    }, true);
    function init() { ui(); hookShow(); audioSpin(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
    W.addEventListener('load', function () { hookShow(); hookAudio(); setTimeout(function () { hookShow(); hookAudio(); }, 1500); });
})();
