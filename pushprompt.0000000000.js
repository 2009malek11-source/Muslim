/* نافذة إذن الإشعارات الجذّابة: تشرح الفائدة قبل طلب إذن المتصفح، وتُرشد آيفون/سطح المكتب. لا بيانات تُرسل منها. */
(function () {
    'use strict';
    var LS = 'muslim-pushask-v1', busy = false;
    function rd() { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } }
    function wr(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { } }
    function css() {
        if (document.getElementById('mPPcss')) return;
        var s = document.createElement('style'); s.id = 'mPPcss';
        s.textContent = '#mPP{position:fixed;inset:0;z-index:99990;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55);opacity:0;transition:opacity .28s ease;direction:rtl}' +
            '#mPP.on{opacity:1}#mPP .sh{width:min(480px,100%);background:var(--card,#10241d);color:var(--text,#f4f1e6);border-radius:26px 26px 0 0;padding:22px 20px 24px;box-shadow:0 -12px 40px rgba(0,0,0,.45);transform:translateY(40px);transition:transform .34s cubic-bezier(.2,.9,.3,1.1);font-family:inherit;border-top:2px solid var(--gold,#d9b45a)}' +
            '#mPP.on .sh{transform:none}#mPP .ic{width:64px;height:64px;border-radius:50%;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;font-size:32px;background:radial-gradient(circle,rgba(217,180,90,.28),rgba(217,180,90,.06));animation:mPPr 2.4s ease-in-out infinite}' +
            '@keyframes mPPr{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(8deg)}60%{transform:rotate(0)}}' +
            '#mPP h3{margin:0 0 6px;text-align:center;font-size:20px}#mPP p{margin:0 0 12px;text-align:center;opacity:.85;line-height:1.7;font-size:14.5px}' +
            '#mPP ul{list-style:none;margin:0 0 14px;padding:0}#mPP li{padding:7px 10px;margin-bottom:6px;border-radius:12px;background:rgba(255,255,255,.06);font-size:14px}' +
            '#mPP .note{font-size:12.5px;opacity:.75;text-align:center;margin:0 0 12px;line-height:1.7}' +
            '#mPP .bt{display:flex;gap:10px}#mPP button{flex:1;border:0;border-radius:14px;padding:13px 10px;font:inherit;font-weight:700;cursor:pointer}' +
            '#mPP .go{background:var(--gold,#d9b45a);color:#1b1608}#mPP .no{background:rgba(255,255,255,.08);color:inherit}' +
            '@media (prefers-reduced-motion:reduce){#mPP .ic{animation:none}#mPP,#mPP .sh{transition:none}}';
        document.head.appendChild(s);
    }
    function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
    function standalone() { try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
    function close(el) { el.classList.remove('on'); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); busy = false; }, 300); }
    function sheet(mode, onGo) {
        if (busy) return; busy = true; css();
        var el = document.createElement('div'); el.id = 'mPP'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
        var ios = mode === 'ios';
        var items = ios
            ? ['١) اضغط زر «مشاركة» في Safari', '٢) اختر «إضافة إلى الشاشة الرئيسية»', '٣) افتح «المسلم» من الشاشة الرئيسية ثم فعّل الإشعارات']
            : ['🕌 تنبيه بموعد كل صلاة (حتى والتطبيق مغلق)', '🌿 تذكير بالأعمال المستحبة في وقتها', '📣 إعلانات مهمة من الموقع — بلا إزعاج'];
        el.innerHTML = '<div class="sh"><div class="ic">🔔</div><h3></h3><p></p><ul></ul><div class="note"></div><div class="bt"></div></div>';
        var q = function (s) { return el.querySelector(s); };
        q('h3').textContent = ios ? 'الإشعارات على الآيفون/الآيباد' : 'لا تفوّتك صلاة';
        q('p').textContent = ios ? 'تعمل الإشعارات في iOS و iPadOS 16.4 فأحدث بعد إضافة الموقع إلى الشاشة الرئيسية.' : 'فعّل الإشعارات ليصلك التنبيه في وقته حتى لو كان الموقع مغلقًا.';
        items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; q('ul').appendChild(li); });
        q('.note').textContent = ios ? 'بعد التثبيت يظهر طلب الإذن عند التفعيل.' : (/windows|macintosh/i.test(navigator.userAgent) && !isIOS() ? 'على الحاسوب: يجب أن يكون المتصفح مفتوحًا أو يعمل في الخلفية، وأن تكون إشعارات النظام/التركيز غير مكتومة.' : 'يمكنك إيقافها في أي وقت من الإعدادات.');
        var go = document.createElement('button'); go.className = 'go'; go.type = 'button'; go.textContent = ios ? 'فهمت' : 'تفعيل الإشعارات';
        var no = document.createElement('button'); no.className = 'no'; no.type = 'button'; no.textContent = 'لاحقًا';
        if (!ios) q('.bt').appendChild(go); else q('.bt').appendChild(go);
        if (!ios) q('.bt').appendChild(no);
        go.onclick = function () { close(el); if (!ios && onGo) setTimeout(onGo, 120); };
        no.onclick = function () { var o = rd(); o.later = Date.now(); wr(o); close(el); };
        el.addEventListener('click', function (e) { if (e.target === el) { var o = rd(); o.later = Date.now(); wr(o); close(el); } });
        document.body.appendChild(el); requestAnimationFrame(function () { el.classList.add('on'); });
        try { go.focus(); } catch (e) { }
    }
    function install() {
        var P = window.v115Push; if (!P || P.__pp) return false;
        var orig = P.enable; P.__pp = true;
        P.enable = async function (force) {
            var st = null; try { st = await P.status(); } catch (e) { }
            if (st && st.code === 'ios-install') { sheet('ios'); return false; }
            if (!force && st && st.code === 'off' && typeof Notification !== 'undefined' && Notification.permission === 'default') {
                sheet('ask', function () { orig.call(P, true); }); return false;
            }
            return orig.call(P);
        };
        return true;
    }
    function soft() {
        var P = window.v115Push; if (!P) return;
        var o = rd(); if (o.later && Date.now() - o.later < 7 * 864e5) return;
        if (document.getElementById('v6Intro') || document.getElementById('mPP')) return;
        P.status().then(function (s) { if (s && s.code === 'off' && Notification.permission === 'default') sheet('ask', function () { P.enable(true); }); }).catch(function () { });
    }
    var n = 0, t = setInterval(function () { if (install() || ++n > 40) { clearInterval(t); } }, 250);
    setTimeout(soft, 45000);
    /* فتح قسم الدعم من إشعار «اشتقنا إليك» (?open=support أو رسالة من الـSW) */
    function openSupport() { var n = 0, t = setInterval(function () { if (window.MuslimSupport && window.MuslimSupport.open) { clearInterval(t); try { window.MuslimSupport.open(); } catch (e) { } } else if (++n > 40) clearInterval(t); }, 300); }
    try { if (new URLSearchParams(location.search).get('open') === 'support') openSupport(); } catch (e) { }
    try { if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (ev) { var d = ev.data || {}; if (d.type === 'open' && d.page === 'support') openSupport(); }); } catch (e) { }
    window.mPushAsk = function () { var P = window.v115Push; if (P) P.enable(); };
})();
