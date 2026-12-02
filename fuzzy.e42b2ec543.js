(function () {
    'use strict';
    // أدوات مطابقة تتسامح مع الأخطاء الإملائية والتشكيل واختلاف الهمزات والتاء المربوطة
    var AD = '٠١٢٣٤٥٦٧٨٩';
    function norm(s) {
        return String(s || '').replace(/[٠-٩]/g, function (d) { return AD.indexOf(d); })
            .replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
            .replace(/(.)\1{2,}/g, '$1$1').replace(/[^؀-ۿa-zA-Z0-9\s]/g, ' ').toLowerCase().replace(/\s+/g, ' ').trim();
    }
    // تقريب الحروف المتشابهة نطقًا لتخفيف أخطاء الكتابة الشائعة (ذ/ز، ض/ظ، ث/س، ط/ت …)
    function phon(s) {
        return norm(s).replace(/[ذز]/g, 'ز').replace(/[ضظ]/g, 'ض').replace(/[ثس]/g, 'س').replace(/ص/g, 'س').replace(/ط/g, 'ت').replace(/ق/g, 'ك').replace(/غ/g, 'خ').replace(/ء/g, '');
    }
    function bare(w) { return w.replace(/^(وال|بال|لل|فال|كال|ال|و)(?=.{3,})/, ''); }
    function lev(a, b, max) {
        if (a === b) return 0;
        if (Math.abs(a.length - b.length) > max) return max + 1;
        var prev = [], cur = [], i, j;
        for (j = 0; j <= b.length; j++) prev[j] = j;
        for (i = 1; i <= a.length; i++) {
            cur = [i]; var best = i;
            for (j = 1; j <= b.length; j++) {
                var c = a[i - 1] === b[j - 1] ? 0 : 1;
                cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c);
                if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev[j - 2] + 1);
                if (cur[j] < best) best = cur[j];
            }
            if (best > max) return max + 1;
            prev = cur;
        }
        return prev[b.length];
    }
    function toks(q) { return phon(q).split(' ').map(bare).filter(function (w) { return w.length >= 2; }); }
    // درجة تطابق كلمة مع نص: 3 تطابق تام، 2 احتواء، 1.5 خطأ إملائي، 0 لا شيء
    function wordScore(w, words) {
        var best = 0;
        for (var i = 0; i < words.length; i++) {
            var x = words[i];
            if (x === w) return 3;
            if (w.length >= 3 && (x.indexOf(w) === 0 || w.indexOf(x) === 0 && x.length >= 3)) best = Math.max(best, 2.4);
            else if (w.length >= 4 && x.indexOf(w) >= 0) best = Math.max(best, 2);
            else {
                var m = w.length >= 7 ? 2 : (w.length >= 4 ? 1 : 0);
                if (m && lev(w, x, m) <= m) best = Math.max(best, 1.5);
            }
        }
        return best;
    }
    function score(tk, text) {
        var words = phon(text).split(' ').map(bare), s = 0;
        tk.forEach(function (w) { s += wordScore(w, words); });
        return s;
    }
    window.v120F = { norm: norm, phon: phon, bare: bare, lev: lev, toks: toks, score: score };
})();

/* ===== MSearch — نظام البحث الموحّد (يمتد على v120F ولا يكرره) =====
 * التطبيع للمقارنة فقط (لا يغيّر النص المعروض): أ إ آ ٱ←ا، ى←ي، ؤ←و، ئ←ي، ة←ه، إزالة التشكيل والتطويل،
 * توحيد المسافات، وعبد الرحمن = عبدالرحمن (كل «عبد ال…» تُدمج). الدرجات: 1 تطابق تام، 2 تطابق بعد التطبيع،
 * 3 تطابق جزئي (كل كلمات البحث موجودة)، 4 تقريبي (خطأ حرف/حرف زائد أو ناقص/تبديل مكانين/مسافات) بحدّ صارم. 0 لا نتيجة. */
(function () {
    'use strict';
    var F = window.v120F || {}, cache = {};
    function norm(s) {
        s = String(s == null ? '' : s);
        var k = s; if (cache[k] !== undefined) return cache[k];
        var o = s.replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; })
            .replace(/[ً-ٰٟۖ-ۭـ‌‍]/g, '')
            .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه')
            .replace(/[^؀-ۿa-zA-Z0-9\s]/g, ' ').toLowerCase()
            .replace(/عبد\s*(?:ال)?(?=\S)/g, 'عبد').replace(/\s+/g, ' ').trim();
        if (Object.keys(cache).length > 6000) cache = {};
        cache[k] = o; return o;
    }
    function dl(a, b, max) {                      /* Damerau-Levenshtein محدود */
        if (a === b) return 0;
        if (Math.abs(a.length - b.length) > max) return max + 1;
        var prev2 = null, prev = [], cur, i, j;
        for (j = 0; j <= b.length; j++) prev[j] = j;
        for (i = 1; i <= a.length; i++) {
            cur = [i]; var best = i;
            for (j = 1; j <= b.length; j++) {
                var c = a[i - 1] === b[j - 1] ? 0 : 1;
                cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c);
                if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
                if (cur[j] < best) best = cur[j];
            }
            if (best > max) return max + 1;
            prev2 = prev; prev = cur;
        }
        return prev[b.length];
    }
    function allowed(len) { return len >= 9 ? 2 : (len >= 5 ? 1 : 0); }
    function tokFuzzy(t, words, joined) {
        var m = allowed(t.length); if (!m) return false;
        for (var i = 0; i < words.length; i++) { if (words[i][0] !== t[0]) continue; if (dl(t, words[i], m) <= m) return true; if (words[i].length > t.length && dl(t, words[i].slice(0, t.length), m) <= m && t.length >= 5) return true; }
        return joined.length >= t.length - 1 && t.length >= 6 && dl(t, joined, m) <= m;
    }
    /* درجة تطابق نص واحد مع الاستعلام */
    function grade(q, text) {
        var raw = String(text == null ? '' : text).trim(), qr = String(q == null ? '' : q).trim();
        if (!qr) return 1;
        if (raw === qr) return 1;
        var n = norm(raw), nq = norm(qr); if (!nq) return 1;
        if (n === nq) return 2;
        var ns = n.replace(/ /g, ''), qs = nq.replace(/ /g, '');
        if (ns === qs) return 2;
        var toks = nq.split(' '), ok = toks.every(function (t) { return n.indexOf(t) >= 0; });
        if (ok || ns.indexOf(qs) >= 0) return 3;
        if (qs.length < 5) return 0;
        var words = n.split(' ');
        if (toks.every(function (t) { return n.indexOf(t) >= 0 || tokFuzzy(t, words, ns); })) return 4;
        if (qs.length >= 5 && dl(qs, ns.slice(0, qs.length), allowed(qs.length)) <= allowed(qs.length)) return 4;
        return 0;
    }
    /* أفضل درجة بين عدة نصوص (اسم + كلمات بحث) */
    function best(q, texts) {
        var b = 0; (Array.isArray(texts) ? texts : [texts]).forEach(function (t) { var g = grade(q, t); if (g && (!b || g < b)) b = g; });
        return b;
    }
    /* يصفّي العناصر ويرتّبها بالدرجة (مستقر). get(item) تُعيد نصًّا أو مصفوفة نصوص */
    function filter(items, q, get) {
        if (!String(q || '').trim()) return items.slice();
        var out = [];
        items.forEach(function (it, i) { var g = best(q, get ? get(it) : it); if (g) out.push({ it: it, g: g, i: i }); });
        out.sort(function (a, b) { return a.g - b.g || a.i - b.i; });
        return out.map(function (o) { return o.it; });
    }
    function debounce(fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms || 160); }; }
    window.MSearch = { norm: norm, grade: grade, best: best, filter: filter, debounce: debounce, lev: dl };
    if (window.v120F) window.v120F.MS = window.MSearch;
})();
