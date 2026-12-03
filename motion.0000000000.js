/* طبقة الحركة — أجواء ومتعة عند الاستخدام. خفيفة (transform/opacity فقط)، تتوقف مع «تقليل الحركة» أو من الإعدادات. */
(function () {
    'use strict';
    var KEY = 'muslim-motion-off';
    var LSG = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
    var LSS = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } };
    var reduce = false; try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
    var low = false; try { low = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData); } catch (e) { }
    var css = [
        '@keyframes mtPg{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
        '@keyframes mtTw{0%,100%{opacity:.15;transform:scale(.7)}50%{opacity:.5;transform:scale(1.15)}}',
        '@keyframes mtFl{0%{transform:translateY(0) rotate(0)}50%{transform:translateY(-10px) rotate(6deg)}100%{transform:translateY(0) rotate(0)}}',
        '@keyframes mtSh{0%{transform:translateX(-120%)}60%,100%{transform:translateX(120%)}}',
        '@keyframes mtGl{0%,100%{box-shadow:0 0 0 0 rgba(212,175,55,.0)}50%{box-shadow:0 0 18px 2px rgba(212,175,55,.28)}}',
        'html.mt .page.active{animation:mtPg .42s cubic-bezier(.2,.8,.2,1) both}',
        'html.mt .mtRv{opacity:0;transform:translateY(16px) scale(.985)}',
        'html.mt .mtRv.mtIn{opacity:1;transform:none;transition:opacity .5s ease,transform .55s cubic-bezier(.2,.8,.2,1);transition-delay:var(--mtd,0s)}',
        'html.mt button,html.mt .tile,html.mt .card,html.mt a.stgBtn{transition:transform .18s ease,box-shadow .25s ease,background-color .25s ease,border-color .25s ease}',
        'html.mt button:active,html.mt .tile:active{transform:scale(.965)}',
        '@media (hover:hover){html.mt .tile:hover,html.mt .card:hover{transform:translateY(-3px)}}',
        'html.mt .mtRip{position:absolute;border-radius:50%;pointer-events:none;background:rgba(212,175,55,.35);transform:scale(0);animation:mtRp .6s ease-out forwards}',
        '@keyframes mtRp{to{transform:scale(3.2);opacity:0}}',
        '#mtAmb{position:fixed;inset:0;pointer-events:none;z-index:2;overflow:hidden}',
        '#mtAmb i{position:absolute;width:var(--s);height:var(--s);background:radial-gradient(circle,#f3d98a 0%,rgba(243,217,138,0) 70%);border-radius:50%;opacity:.0;animation:mtTw var(--d) ease-in-out infinite;animation-delay:var(--l)}',
        '#mtAmb b{position:absolute;font-weight:400;color:#d4af37;opacity:.18;animation:mtFl var(--d) ease-in-out infinite;animation-delay:var(--l);font-size:var(--s)}',
        'html.mt .hero{position:relative;overflow:hidden}',
        'html.mt .hero::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:0;background:linear-gradient(100deg,transparent,rgba(255,255,255,.12),transparent);animation:mtSh 7s ease-in-out infinite;pointer-events:none}',
        'html.mt .stgBtn.on,html.mt .occB{animation:mtGl 3.6s ease-in-out infinite}',
        'html:not(.mt) #mtAmb{display:none}',
        '@media print{#mtAmb{display:none!important}}'
    ].join('\n');
    var st = document.createElement('style'); st.id = 'mtCss'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
    var amb, io;
    function on() { return LSG(KEY) !== '1' && !reduce; }
    function apply() {
        document.documentElement.classList.toggle('mt', on());
        if (!on()) { if (amb) amb.style.display = 'none'; return; }
        if (!amb) buildAmb(); if (amb) amb.style.display = '';
        scan();
    }
    function buildAmb() {
        if (low) return;
        amb = document.createElement('div'); amb.id = 'mtAmb'; amb.setAttribute('aria-hidden', 'true');
        var h = '', n = window.innerWidth < 600 ? 12 : 22, i, r = function (a, b) { return (a + Math.random() * (b - a)).toFixed(2); };
        for (i = 0; i < n; i++) h += '<i style="left:' + r(2, 98) + '%;top:' + r(2, 98) + '%;--s:' + r(5, 14) + 'px;--d:' + r(3, 7) + 's;--l:-' + r(0, 6) + 's"></i>';
        var sym = ['✦', '☪', '✧', '✦'];
        for (i = 0; i < (window.innerWidth < 600 ? 4 : 7); i++) h += '<b style="left:' + r(3, 94) + '%;top:' + r(5, 92) + '%;--s:' + r(14, 26) + 'px;--d:' + r(6, 11) + 's;--l:-' + r(0, 8) + 's">' + sym[i % 4] + '</b>';
        amb.innerHTML = h; document.body.insertBefore(amb, document.body.firstChild);
    }
    var SEL = '.page.active .card,.page.active .tile,.page.active .stgRow,.page.active .reciterCard,.page.active .mosqueItem,.page.active .hdItem,.page.active .secCard,.page.active li';
    function scan() {
        if (!on() || !('IntersectionObserver' in window)) return;
        if (!io) io = new IntersectionObserver(function (es) {
            es.forEach(function (e) { if (e.isIntersecting) { var t = e.target; io.unobserve(t); requestAnimationFrame(function () { t.classList.add('mtIn'); }); setTimeout(function () { t.classList.remove('mtRv', 'mtIn'); t.style.removeProperty('--mtd'); }, 1400); } });
        }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
        var els = document.querySelectorAll(SEL), k = 0, done = 0;
        for (var i = 0; i < els.length && done < 60; i++) {
            var el = els[i]; if (el.dataset.mtd) continue; el.dataset.mtd = '1';
            var rc = el.getBoundingClientRect(); if (rc.height < 24 || rc.height > 700) continue;
            el.style.setProperty('--mtd', Math.min(k++ % 8, 7) * 0.05 + 's'); el.classList.add('mtRv'); io.observe(el); done++;
        }
    }
    var tm; function later() { clearTimeout(tm); tm = setTimeout(scan, 140); }
    function ripple(e) {
        if (!on()) return; var b = e.target.closest && e.target.closest('button,.tile,.stgBtn'); if (!b || b.disabled) return;
        var cs = getComputedStyle(b); if (cs.position === 'static') return; if (b.offsetWidth > 520) return;
        var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span'); s.className = 'mtRip';
        s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
        var ov = cs.overflow; b.style.overflow = 'hidden'; b.appendChild(s); setTimeout(function () { s.remove(); b.style.overflow = ov === 'visible' ? '' : ov; }, 650);
    }
    function addToggle() {
        var anchor = document.getElementById('settingOccasions'); if (!anchor || document.getElementById('settingMotion')) return;
        var row = anchor.closest('label'); if (!row) return;
        var n = row.cloneNode(true); n.querySelector('b').textContent = 'الحركة والأنيميشن'; n.querySelector('small').textContent = 'نجوم متلألئة وانتقالات ناعمة تضيف أجواءً ومتعة (أوقفها لتوفير البطارية)';
        var inp = n.querySelector('input'); inp.id = 'settingMotion'; inp.removeAttribute('onchange'); inp.checked = on();
        var c = inp.cloneNode(true); inp.parentNode.replaceChild(c, inp); c.checked = LSG(KEY) !== '1';
        c.addEventListener('change', function () { LSS(KEY, c.checked ? '0' : '1'); apply(); });
        row.parentNode.insertBefore(n, row.nextSibling);
    }
    function init() {
        apply(); addToggle();
        document.addEventListener('pointerdown', ripple, { passive: true });
        try { new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { if (ms[i].type === 'attributes' && ms[i].attributeName === 'class') { later(); break; } } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) { }
        window.addEventListener('hashchange', later); setTimeout(scan, 600); setTimeout(scan, 1800);
        document.addEventListener('visibilitychange', function () { if (amb) amb.style.display = (document.hidden || !on()) ? 'none' : ''; });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* v121: لا حركات فوق المصحف أو النصوص — طبقة النجوم تظهر في الرئيسية فقط، وتُلغى التأثيرات داخل المصحف */
(function () {
    'use strict';
    var st = document.createElement('style'); st.id = 'mtNoRead';
    st.textContent = [
        '#mushaf107 *,#mushaf107 *::before,#mushaf107 *::after{animation:none!important}',
        '#mushaf107 .mtRv{opacity:1!important;transform:none!important}',
        'html.mt #mushaf107 button:active,html.mt #mushaf107 .tile:active{transform:none}',
        '#mushaf107 .mtRip{display:none!important}',
        'html.mt .page[translate=no].active,html.mt #mushaf107.active,html.mt #hadith.active{animation:none!important}',
        '.page[translate=no] .mtRv,#hadith .mtRv{opacity:1!important;transform:none!important;transition:none!important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
    function sync() { try { var a = document.getElementById('mtAmb'); if (!a) return; var p = document.querySelector('.page.active'); var home = !p || p.id === 'home'; a.style.visibility = (home && !document.body.classList.contains('mpReading')) ? '' : 'hidden'; } catch (e) { } }
    setInterval(sync, 1200);
    document.addEventListener('click', function () { setTimeout(sync, 150); }, true);
})();
