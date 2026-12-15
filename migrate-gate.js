/* شاشة الانتقال إلى «محرابي»: موقع «المسلم» لم يعد يُحدَّث، وكل ميزة تطلب الانتقال.
   لا تُغلق الشاشة ولا يعمل ما تحتها. زر الانتقال يحمل بيانات المستخدم (إعدادات/مفضلة/تقدّم) داخل الرابط نفسه،
   فلا يُرسل منها شيء إلى أي خادم؛ الملفات الصوتية لا تُنقل (تُنزَّل من مصدرها مجددًا عند الحاجة). */
(function () {
  'use strict';
  var TARGET = 'https://2009malek11-source.github.io/Mihrabi/';
  var KEY_RE = /^(muslim|quran-m09|mp-)/;
  var SKIP_RE = /adhkar-data|HumanAudio:|adhkar-json|muslim-upd-|muslim-ctl-seen|download|dlreg|-downloaded/i;
  var MAX_ITEM = 150000, MAX_TOTAL = 1500000;
  if (/\/admin[^\/]*$/.test(location.pathname)) return;
  var SEARCH = (location.search || '').replace(/([?&])v=[^&]*&?/, '$1').replace(/[?&]$/, '');
  /* الصفحة قد تُعاد تحميلها مرة بعد حذف الوسيط فنحفظ الرابط العميق (?open=...) للجلسة */
  try { if (SEARCH.length > 1) sessionStorage.setItem('mv-q', SEARCH); else SEARCH = sessionStorage.getItem('mv-q') || ''; } catch (e) { }

  /* لا تشغيل صوت تحت الشاشة */
  try { HTMLMediaElement.prototype.play = function () { try { this.pause(); } catch (e) { } return Promise.reject(new DOMException('moved', 'NotAllowedError')); }; } catch (e) { }

  function collect() {
    var o = {}, tot = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!KEY_RE.test(k) || SKIP_RE.test(k)) continue;
        var v = localStorage.getItem(k);
        if (typeof v !== 'string' || v.length > MAX_ITEM || tot + v.length > MAX_TOTAL) continue;
        o[k] = v; tot += v.length;
      }
    } catch (e) { }
    return { app: 'almuslim', v: 115, data: o };
  }
  function toB64u(bytes) {
    var s = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function makeCode() {
    var bytes = new TextEncoder().encode(JSON.stringify(collect()));
    if (typeof CompressionStream !== 'undefined') {
      try {
        var cs = new CompressionStream('gzip'), w = cs.writable.getWriter(); w.write(bytes); w.close();
        return '1.' + toB64u(new Uint8Array(await new Response(cs.readable).arrayBuffer()));
      } catch (e) { }
    }
    return '0.' + toB64u(bytes);
  }
  function link(code) { return TARGET + SEARCH + '#mv=' + code; }

  var standalone = false;
  try { standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) { }
  var UA = navigator.userAgent || '';
  var IOS = /iPad|iPhone|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  function nav(u) { if (typeof window.__mvNav === 'function') return window.__mvNav(u); location.href = u; }
  /* من التطبيق المثبّت: نفتح متصفح الجهاز نفسه لا نافذة داخل المسلم (محاولة؛ ويبقى الرابط العادي احتياطًا) */
  function openExternal(c) {
    var hashUrl = link(c);
    if (!standalone) { nav(hashUrl); return; }
    var qUrl = TARGET + (SEARCH ? SEARCH + '&' : '?') + 'mv=' + c;
    if (/Android/i.test(UA) && qUrl.length < 3000) {
      nav('intent://' + qUrl.replace(/^https:\/\//, '') + '#Intent;scheme=https;action=android.intent.action.VIEW;S.browser_fallback_url=' + encodeURIComponent(hashUrl) + ';end');
      return;
    }
    if (IOS) {
      var t = setTimeout(function () { try { if (!window.open(hashUrl, '_blank', 'noopener')) nav(hashUrl); } catch (e) { nav(hashUrl); } }, 1500);
      document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(t); });
      nav('x-safari-' + hashUrl);
      return;
    }
    try { if (!window.open(hashUrl, '_blank', 'noopener')) nav(hashUrl); } catch (e) { nav(hashUrl); }
  }
  var code = null, busy = null;
  function ready() { return busy || (busy = makeCode().then(function (c) { code = c; return c; })); }

  function build() {
    if (document.getElementById('mvGate')) return;
    var g = document.createElement('div'); g.id = 'mvGate'; g.setAttribute('role', 'alertdialog'); g.setAttribute('aria-modal', 'true');
    g.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0b2a1f;color:#fff;display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl;font-family:inherit;overflow:auto';
    g.innerHTML = '<div style="max-width:440px;width:100%;text-align:center">' +
      '<div style="font-size:54px;line-height:1">🕌</div>' +
      '<h1 style="margin:14px 0 8px;font-size:1.5em">انتقل موقع «المسلم» إلى «محرابي»</h1>' +
      '<p style="margin:0 0 10px;line-height:1.9">السلام عليكم ورحمة الله وبركاته،</p>' +
      '<p style="margin:0 0 18px;opacity:.9;line-height:1.9">نعتذر عن هذا الانقطاع المفاجئ في موقع «المسلم». انتقلنا إلى «محرابي» لنقدّم لكم تجربة أفضل وأكثر استقرارًا، وبياناتكم محفوظة وتنتقل معكم. جزاكم الله خيرًا على صبركم وثقتكم.</p>' +
      '<a id="mvGo" href="#" style="display:block;background:#c9a24a;color:#1a1a1a;font-weight:700;border-radius:14px;padding:14px;text-decoration:none;font-size:1.1em">الانتقال إلى محرابي</a>' +
      '<button id="mvCopy" type="button" style="margin-top:12px;background:transparent;border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:12px;padding:10px 14px;font:inherit;width:100%">نسخ كود الانتقال (للتطبيق المثبّت على الهاتف)</button>' +
      '<p id="mvNote" style="margin:14px 0 0;font-size:.85em;opacity:.7;line-height:1.8">إن كنت تستخدم «المسلم» كتطبيق مثبّت: انسخ الكود، ثم افتح محرابي وادخل الإعدادات ← «البيانات والنسخ» ← «استيراد من موقع المسلم القديم» والصقه.</p></div>';
    document.body.appendChild(g);
    /* تعطيل كل ما تحت الشاشة (لوحة المفاتيح والقارئات) */
    [].forEach.call(document.body.children, function (c) { if (c !== g) { try { c.setAttribute('inert', ''); c.setAttribute('aria-hidden', 'true'); } catch (e) { } } });
    document.documentElement.style.overflow = 'hidden';
    var go = document.getElementById('mvGo'), cp = document.getElementById('mvCopy');
    go.href = TARGET + SEARCH; /* احتياط قبل جاهزية الكود */
    ready().then(function (c) { go.href = link(c); }).catch(function () { });
    go.addEventListener('click', function (e) {
      e.preventDefault();
      ready().then(function (c) { openExternal(c); }).catch(function () { nav(TARGET); });
    });
    cp.addEventListener('click', function () {
      ready().then(function (c) {
        var done = function () { cp.textContent = 'تم النسخ ✅'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c).then(done, function () { window.prompt('انسخ الكود:', c); });
        else window.prompt('انسخ الكود:', c);
      });
    });
    /* لا يُسمح بإزالتها */
    try { new MutationObserver(function () { if (!document.getElementById('mvGate')) { document.body.appendChild(g); } }).observe(document.body, { childList: true }); } catch (e) { }
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
