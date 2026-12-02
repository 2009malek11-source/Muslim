/* بطاقة «الأعمال المستحبة الآن» — تعتمد مواقيت الصلاة المحسوبة في التطبيق وتُحدَّث كل 30 ثانية.
 * عند عدم وجود عمل خاص بالوقت تظهر عبارة قصيرة. الأدلة مختصرة بمصدرها. */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var M = 6e4;
    var PHRASES = [
        'يُعوّض الله، ويُعطي الله، ويُغني الله… فالحمد لله دائمًا وأبدًا.',
        'حسبنا الله ونعم الوكيل — كفى بها طمأنينةً لكل قلب.',
        'سبحان الله وبحمده، سبحان الله العظيم.',
        'لا حول ولا قوة إلا بالله، كنزٌ من كنوز الجنة.',
        'اللهم صلِّ وسلِّم على نبينا محمد ﷺ.',
        'ربِّ إني لما أنزلتَ إليَّ من خيرٍ فقير.',
        'الحمد لله الذي بنعمته تتم الصالحات.'
    ];
    function item(title, deeds, proof, dua) { return { title: title, deeds: deeds, proof: proof, dua: !!dua }; }
    /* t: مواقيت اليوم، y: أمس، n: غدًا (Date) */
    function pick(now, t, y, n) {
        if (!t || !t.fajr || !t.maghrib) return null;
        var fri = now.getDay() === 5, mins = function (a, b) { return (b - a) / M; };
        /* الثلث الأخير من الليل */
        var nS, nE;
        if (now < t.fajr) { nS = y && y.maghrib; nE = t.fajr; } else { nS = t.maghrib; nE = n && n.fajr; }
        if (nS && nE) { var third = (nE - nS) / 3, s3 = new Date(nS.getTime() + 2 * third); if (now >= s3 && now < nE) return item('الثلث الأخير من الليل 🌙', ['قيام الليل ولو ركعتين', 'الدعاء والاستغفار وقت السحر'], '«ينزل ربنا تبارك وتعالى كل ليلة إلى السماء الدنيا حين يبقى ثلث الليل الآخر فيقول: من يدعوني فأستجيب له» — متفق عليه (البخاري 1145، مسلم 758).', true); }
        if (now >= t.fajr && now < t.sunrise) return item('بعد دخول الفجر', ['سنة الفجر ركعتان خفيفتان', 'أذكار الصباح، والجلوس في المصلّى حتى الشروق'], '«ركعتا الفجر خير من الدنيا وما فيها» — مسلم 725.', false);
        if (now >= t.sunrise && mins(t.sunrise, now) < 15) return item('وقت الشروق', ['أكمل أذكار الصباح', 'انتظر نحو 15 دقيقة ثم صلِّ ركعتي الإشراق'], '«من صلى الفجر في جماعة ثم قعد يذكر الله حتى تطلع الشمس ثم صلى ركعتين كانت له كأجر حجة وعمرة تامة» — الترمذي 586 (حسّنه الألباني).', false);
        if (t.dhuhr && now >= t.sunrise && mins(now, t.dhuhr) > 10) return item('وقت الضحى ☀️', ['صلاة الضحى ركعتان فأكثر', 'صدقة ولو بكلمة طيبة'], '«يصبح على كل سلامى من أحدكم صدقة… ويجزئ من ذلك ركعتان يركعهما من الضحى» — مسلم 720.', false);
        if (t.dhuhr && now >= t.dhuhr && mins(t.dhuhr, now) < 40 && !fri) return item('بعد دخول الظهر', ['السنن الراتبة: 4 قبل الظهر و2 بعده', 'ادعُ بين الأذان والإقامة'], '«الدعاء بين الأذان والإقامة لا يُرد» — أبو داود 521، الترمذي 212. وسنة الراتبة: مسلم 728.', true);
        if (t.dhuhr && now >= t.dhuhr && t.asr && now < t.asr) return item(fri ? 'يوم الجمعة 🕌' : 'بعد الظهر', fri ? ['الإكثار من الصلاة على النبي ﷺ', 'قراءة سورة الكهف إن لم تقرأها'] : ['ورد من القرآن ولو صفحة', 'أذكار بعد الصلاة'], fri ? '«إن من أفضل أيامكم يوم الجمعة… فأكثروا عليَّ من الصلاة فيه» — أبو داود 1047. وفضل الكهف: الحاكم 2/368 (صحّحه الألباني).' : '«أحب الأعمال إلى الله أدومها وإن قل» — البخاري 6464.', false);
        if (t.maghrib && now >= t.maghrib && mins(t.maghrib, now) < 30) return item('بعد دخول المغرب', ['ركعتان سنة المغرب', 'أذكار المساء إن لم تقلها'], '«بين كل أذانين صلاة» — البخاري 624. والأذكار: مسلم 2723.', false);
        if (t.maghrib && now < t.maghrib && mins(now, t.maghrib) <= 15) return item('قبيل المغرب — وقت دعاء 🤲', fri ? ['ساعة الإجابة في الجمعة (آخر ساعة بعد العصر)', 'ادعُ لنفسك ولمن تحب'] : ['وقت شريف للدعاء والذكر قبل الغروب', 'وإن كنت صائمًا فللصائم عند فطره دعوة لا تُرد'], fri ? '«يوم الجمعة ثنتا عشرة ساعة… فالتمسوها آخر ساعة بعد العصر» — أبو داود 1048، النسائي 1389 (صحّحه الألباني).' : '«ثلاثة لا تُرد دعوتهم: … والصائم حين يفطر» — الترمذي 2526، وابن ماجه 1752 (حسّنه جماعة).', true);
        if (t.asr && now >= t.asr && t.maghrib && now < t.maghrib) return item(fri ? 'بعد العصر يوم الجمعة 🕌' : 'بعد العصر', fri ? ['اجتهد في الدعاء: فيها ساعة الإجابة', 'أكثر من الصلاة على النبي ﷺ'] : ['أذكار المساء', 'ورد من القرآن قبل الغروب'], fri ? '«فالتمسوها آخر ساعة بعد العصر» — أبو داود 1048.' : '«من قال حين يصبح وحين يمسي سبحان الله وبحمده مائة مرة لم يأت أحد بأفضل مما جاء به» — مسلم 2692.', fri);
        if (t.isha && now >= t.isha) return item('بعد العشاء', ['الوتر وقراءة سورة الملك', 'أذكار النوم وآخر آيتين من البقرة'], '«من قرأ بالآيتين من آخر سورة البقرة في ليلة كفتاه» — البخاري 5008، مسلم 807.', false);
        return null;
    }
    var css = '#deedsNow{grid-column:1/-1;width:100%;box-sizing:border-box;margin:12px 0;padding:14px 16px;border-radius:20px;border:1px solid rgba(212,175,55,.35);background:linear-gradient(135deg,rgba(29,98,79,.16),rgba(212,175,55,.10));color:var(--text);position:relative;overflow:hidden}#deedsNow h3{margin:0 0 6px;font-size:1rem}#deedsNow ul{margin:6px 0 8px;padding:0 18px;line-height:1.9}#deedsNow .dnP{opacity:.9;line-height:1.9;margin:4px 0}#deedsNow details{margin:6px 0;font-size:.85rem;opacity:.9}#deedsNow summary{cursor:pointer}#deedsNow .dnB{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:14px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;background:linear-gradient(135deg,#f0c25a,#d4af37);color:#2b2100}';
    var stl = document.createElement('style'); stl.textContent = css; document.head.appendChild(stl);
    function render() {
        var host = document.querySelector('#home .nvRow'); if (!host) return;
        var P = window.v107Prayer, l = P && P.getLoc && P.getLoc(), now = new Date(), it = null, box = $('deedsNow');
        try { if (l) { var t = P.timesFor(now, l), y = P.timesFor(new Date(now.getTime() - 864e5), l), n = P.timesFor(new Date(now.getTime() + 864e5), l); it = pick(now, t, y, n); } } catch (e) { it = null; }
        if (!box) { box = document.createElement('section'); box.id = 'deedsNow'; box.setAttribute('aria-live', 'polite'); host.parentNode.insertBefore(box, host); }
        var key = it ? it.title : 'p' + (Math.floor(now.getTime() / 3600000) % PHRASES.length);
        if (box.dataset.k === key) return; box.dataset.k = key;
        if (it) {
            box.innerHTML = '<h3>الأعمال المستحبة الآن</h3><div class="dnP"><b></b></div><ul></ul><details><summary>الدليل</summary><p class="dnP"></p></details>' + (it.dua ? '<button type="button" class="dnB">🤲 افتح الأدعية والأذكار</button>' : '');
            box.querySelector('b').textContent = it.title;
            it.deeds.forEach(function (d) { var li = document.createElement('li'); li.textContent = d; box.querySelector('ul').appendChild(li); });
            box.querySelector('details .dnP').textContent = it.proof;
            var b = box.querySelector('.dnB'); if (b) b.onclick = function () { if (window.show) window.show('adhkar'); };
        } else {
            box.innerHTML = '<h3>الأعمال المستحبة الآن</h3><div class="dnP"><b></b></div>';
            box.querySelector('b').textContent = PHRASES[Math.floor(now.getTime() / 3600000) % PHRASES.length];
        }
    }
    window.v200Deeds = { pick: pick, render: render };
    var tries = 0; (function boot() { render(); if (!$('deedsNow') && tries++ < 40) return setTimeout(boot, 500); setInterval(render, 30000); })();
})();
