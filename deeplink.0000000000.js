/* v121 — روابط عميقة من محركات البحث والمشاركة:
 *   ?reciter=ياسر الدوسري&surah=الفاتحة   → يفتح القارئ ويشغّل السورة (وإن مُنع التشغيل التلقائي يظهر زر «استمع»)
 *   ?surah=2                              → يفتح السورة (نص)
 *   ?hadith=bukhari&chapter=3             → يفتح كتاب الحديث وبابه مباشرة
 *   ?open=repeatAyah&surah=1&from=1&to=7  → تكرار الآية
 *   ?open=<id>                            → أي قسم (يتولاه script.js)
 * ويضبط عنوان الصفحة ووصفها والـ canonical حسب المحتوى كي يفهمه الزاحف. */
(function () {
    'use strict';
    var Q; try { Q = new URLSearchParams(location.search); } catch (e) { return; }
    var rq = Q.get('reciter'), sq = Q.get('surah'), hb = Q.get('hadith'), hc = Q.get('chapter'), op = Q.get('open');
    if (!rq && !sq && !hb && op !== 'repeatAyah') return;
    function $(id) { return document.getElementById(id); }
    function norm(x) {
        return String(x || '').normalize('NFKC').replace(/[ً-ٰٟـۖ-ۭ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-يa-z0-9 ]/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    }
    function wait(f, ms, tries) { return new Promise(function (res) { var n = 0; (function t() { var v; try { v = f(); } catch (e) { } if (v) return res(v); if (++n > (tries || 80)) return res(null); setTimeout(t, ms || 150); })(); }); }
    /* المعرّفات const/let العامة مشتركة بين السكربتات الكلاسيكية (دون eval بسبب CSP) */
    var GET = {
        RECITERS: function () { return typeof RECITERS !== 'undefined' ? RECITERS : undefined; },
        S: function () { return typeof S !== 'undefined' ? S : undefined; },
        audio: function () { return typeof audio !== 'undefined' ? audio : undefined; },
        openReader: function () { return typeof openReader !== 'undefined' ? openReader : undefined; },
        playSurah: function () { return typeof playSurah !== 'undefined' ? playSurah : undefined; },
        openSurahDetail: function () { return typeof openSurahDetail !== 'undefined' ? openSurahDetail : undefined; }
    };
    function G(n) { try { return GET[n](); } catch (e) { return undefined; } }
    function surahNo(v) {
        if (v == null || v === '') return 0; var n = +v; if (n >= 1 && n <= 114) return n | 0;
        var S = G('S'); if (!S) return 0; var t = norm(v).replace(/^سوره /, '').replace(/^ال/, '');
        for (var i = 0; i < S.length; i++) { var s = norm(S[i]).replace(/^ال/, ''); if (s === t) return i + 1; }
        for (var j = 0; j < S.length; j++) { var s2 = norm(S[j]).replace(/^ال/, ''); if (s2.indexOf(t) === 0 || t.indexOf(s2) === 0 && s2.length > 3) return j + 1; }
        return 0;
    }
    function findReciter(q, R) {
        var t = norm(q).split(' ').filter(Boolean), best = -1, score = 0;
        if (!t.length) return -1;
        R.forEach(function (r, i) {
            var hay = norm([r.name].concat(r.search || []).join(' ') + ' ' + (r.rewaya || '')); var sc = 0;
            if (norm(r.name) === norm(q)) sc = 100; else { var all = t.every(function (w) { return hay.indexOf(w) >= 0; }); if (all) sc = 10 + t.length - (hay.length / 200); }
            if (sc > score) { score = sc; best = i; }
        });
        return best;
    }
    function meta(title, desc) {
        try {
            document.title = title;
            var d = document.querySelector('meta[name=description]'); if (d && desc) d.setAttribute('content', desc);
            var c = document.querySelector('link[rel=canonical]'); if (c) c.setAttribute('href', location.origin + location.pathname + location.search);
            [['og:title', title], ['og:description', desc]].forEach(function (p) { var m = document.querySelector('meta[property="' + p[0] + '"]'); if (m && p[1]) m.setAttribute('content', p[1]); });
        } catch (e) { }
    }
    function playBanner(label, fn) {
        if ($('dlPlay')) return; var b = document.createElement('button'); b.id = 'dlPlay'; b.type = 'button';
        b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom,0px));z-index:99980;padding:12px 22px;border:0;border-radius:999px;background:#1d624f;color:#fff;font:600 1rem inherit;box-shadow:0 8px 24px rgba(0,0,0,.4);cursor:pointer';
        b.textContent = '▶ استمع: ' + label; b.onclick = function () { b.remove(); fn(); }; document.body.appendChild(b); setTimeout(function () { if (b.parentNode) b.remove(); }, 60000);
    }
    async function doReciter() {
        var R = await wait(function () { return G('RECITERS'); }); if (!R) return; await wait(function () { return typeof G('openReader') === 'function' && typeof G('playSurah') === 'function'; });
        var i = findReciter(rq, R), n = surahNo(sq), S = G('S') || [];
        if (i < 0) { if (window.show) show('readers'); var inp = $('readerSearch'); if (inp) { inp.value = rq; inp.dispatchEvent(new Event('input', { bubbles: true })); } meta(rq + ' — تلاوات | المسلم', 'استمع إلى تلاوات ' + rq + ' على موقع المسلم.'); return; }
        var r = R[i]; if (window.show) show('readerDetail'); try { await G('openReader')(i); } catch (e) { }
        var nm = n ? 'سورة ' + S[n - 1] : '';
        meta(r.name + (nm ? ' — ' + nm : ' — تلاوات كاملة') + ' | المسلم', 'استمع إلى ' + (nm ? nm + ' بصوت ' : 'تلاوات ') + r.name + (r.rewaya ? ' برواية ' + r.rewaya : '') + ' — موقع المسلم، مجانًا وبلا إعلانات.');
        if (!n) return;
        var go = function () { return G('playSurah')(n); };
        try { await go(); } catch (e) { }
        setTimeout(function () { var a = G('audio'); if (a && a.paused) playBanner(nm + ' — ' + r.name, go); }, 2500);
    }
    async function doSurah() {
        var n = surahNo(sq); if (!n) return; var S = await wait(function () { return G('S'); }); await wait(function () { return typeof G('openSurahDetail') === 'function'; });
        try { await G('openSurahDetail')(n); } catch (e) { }
        meta('سورة ' + (S ? S[n - 1] : n) + ' — قراءة وتفسير واستماع | المسلم', 'اقرأ سورة ' + (S ? S[n - 1] : n) + ' كاملة واستمع إليها بأصوات كبار القرّاء على موقع المسلم.');
    }
    async function doHadith() {
        var b = String(hb).toLowerCase().replace(/[^a-z]/g, ''); if (!b || !window.show) return; await wait(function () { return $('hadith107'); }); show('hadith107');
        var tab = await wait(function () { return document.querySelector('.hdTabs button[data-b="' + b + '"]'); }); if (!tab) return; tab.click();
        var N = { bukhari: 'صحيح البخاري', muslim: 'صحيح مسلم', abudawud: 'سنن أبي داود', tirmidhi: 'جامع الترمذي', nasai: 'سنن النسائي', ibnmajah: 'سنن ابن ماجه', malik: 'موطأ مالك', ahmed: 'مسند أحمد', darimi: 'سنن الدارمي' }[b] || b;
        meta(N + (hc ? ' — الباب ' + hc : '') + ' | المسلم', 'اقرأ ' + N + (hc ? ' (الباب رقم ' + hc + ')' : '') + ' بنص عربي واضح مع أرقام الأحاديث، على موقع المسلم.');
        if (!hc) return; var c = await wait(function () { return document.querySelector('[data-c="' + (+hc) + '"]'); }, 200, 100); if (c) c.click();
    }
    async function doRepeat() {
        await wait(function () { return $('repeatSurah'); }); if (window.show) show('repeatAyah');
        var n = surahNo(sq); var s = $('repeatSurah'); if (s && n) { s.value = String(n); s.dispatchEvent(new Event('change', { bubbles: true })); }
        setTimeout(function () { var f = $('repeatFrom'), t = $('repeatTo'); if (f && Q.get('from')) { f.value = Q.get('from'); f.dispatchEvent(new Event('change', { bubbles: true })); } if (t && Q.get('to')) { t.value = Q.get('to'); t.dispatchEvent(new Event('change', { bubbles: true })); } }, 600);
        meta('تكرار الآية للحفظ | المسلم', 'كرّر أي آية أو مقطعًا من القرآن بصوت قارئك المفضل لتسهيل الحفظ — موقع المسلم.');
    }
    function run() {
        setTimeout(function () {
            if (rq) doReciter(); else if (hb) doHadith(); else if (op === 'repeatAyah') doRepeat(); else if (sq) doSurah();
        }, 1200);
    }
    if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
})();
