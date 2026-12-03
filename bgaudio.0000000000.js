/* v121 — استمرار التلاوة عند قفل الشاشة/مغادرة الموقع + أزرار القفل (MediaSession) */
(function () {
    'use strict';
    var ms = navigator.mediaSession, cur = null, userPause = 0, lastPos = 0;
    function title() {
        try { var t = document.getElementById('audioTitle'); if (t && t.textContent.trim()) return t.textContent.replace(/^[^؀-ۿA-Za-z0-9]+/, '').trim(); } catch (e) { }
        try { var d = cur && cur.getAttribute && cur.getAttribute('data-v107title'); if (d) return d.replace(/^[^؀-ۿA-Za-z0-9]+/, ''); } catch (e) { }
        return 'المسلم — تلاوة';
    }
    function meta() {
        if (!ms || !window.MediaMetadata) return;
        try {
            var t = title(), p = t.split('—');
            ms.metadata = new MediaMetadata({ title: (p[1] || p[0]).trim(), artist: p[1] ? p[0].trim() : 'المسلم', album: 'المسلم', artwork: [{ src: 'ic-192.png', sizes: '192x192', type: 'image/png' }, { src: 'ic-512.png', sizes: '512x512', type: 'image/png' }] });
        } catch (e) { }
    }
    function pos() {
        if (!ms || !ms.setPositionState || !cur) return; var n = Date.now(); if (n - lastPos < 4000) return; lastPos = n;
        try { if (isFinite(cur.duration) && cur.duration > 0) ms.setPositionState({ duration: cur.duration, position: Math.min(cur.currentTime || 0, cur.duration), playbackRate: cur.playbackRate || 1 }); } catch (e) { }
    }
    function act(n, f) { try { ms.setActionHandler(n, f); } catch (e) { } }
    function handlers() {
        if (!ms) return;
        act('play', function () { if (cur) { userPause = 0; cur.play().catch(function () { }); } });
        act('pause', function () { if (cur) { userPause = Date.now(); cur.pause(); } });
        act('stop', function () { if (cur) { userPause = Date.now(); cur.pause(); } });
        act('seekbackward', function (d) { if (cur) cur.currentTime = Math.max(0, cur.currentTime - ((d && d.seekOffset) || 10)); });
        act('seekforward', function (d) { if (cur) cur.currentTime = Math.min(cur.duration || 1e9, cur.currentTime + ((d && d.seekOffset) || 10)); });
        act('seekto', function (d) { if (cur && d && isFinite(d.seekTime)) cur.currentTime = d.seekTime; });
        act('nexttrack', function () { if (typeof window.nextSurah === 'function' && cur && cur.id === 'audio') window.nextSurah(); });
        act('previoustrack', function () { if (typeof window.previousSurah === 'function' && cur && cur.id === 'audio') window.previousSurah(); });
    }
    var done = false;
    document.addEventListener('play', function (e) {
        var a = e.target; if (!a || a.tagName !== 'AUDIO') return;
        if (a.src && a.src.indexOf('data:audio') === 0) return;
        cur = a; userPause = 0; if (!done) { done = true; handlers(); }
        meta(); try { if (ms) ms.playbackState = 'playing'; } catch (x) { } pos();
    }, true);
    document.addEventListener('timeupdate', function (e) { if (e.target === cur) pos(); }, true);
    document.addEventListener('loadedmetadata', function (e) { if (e.target === cur) { meta(); pos(); } }, true);
    document.addEventListener('pause', function (e) {
        var a = e.target; if (a !== cur) return; try { if (ms) ms.playbackState = 'paused'; } catch (x) { }
        if (a.ended || !document.hidden || userPause && Date.now() - userPause < 60000) return;
        /* أوقفه النظام عند إخفاء الصفحة دون أمر من المستخدم: نحاول الاستئناف بهدوء */
        var n = 0; (function tryResume() { if (!a.paused || a.ended || userPause || ++n > 4) return; var p = a.play(); if (p && p.catch) p.catch(function () { setTimeout(tryResume, 600 * n); }); })();
    }, true);
    /* ضغط المستخدم على زر الإيقاف داخل الموقع يُعدّ إيقافًا مقصودًا */
    document.addEventListener('click', function (e) { try { if (e.target.closest && e.target.closest('#audioToggle,.customAudio button,#v43AudioBar button,.globalMiniPlayer button,[id^="v107"]')) userPause = Date.now(); } catch (x) { } }, true);
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible' && cur && !cur.paused) meta();
    });
})();
