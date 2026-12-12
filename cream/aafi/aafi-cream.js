/*!
 * Aafi × Farabi HR Cream dashboard · wiring
 * Load after one version of Aafi on every Cream page:
 *   <script src="aafi/farabi-mascot.js" defer></script>      Aafi v.1
 *   (or <script src="aafi/farabi-mascot-v2.js" defer></script>  Aafi v.2, furry)
 *   <script src="aafi/aafi-cream.js" defer></script>
 *
 * The Cream pages rebuild #app on every comp.setState, so Aafi lives on <body>
 * and listens to state changes instead of to individual buttons.
 */
(function () {
  'use strict';
  if (!window.FarabiMascot) return;
  // Aafi v.2 (furry) registers <farabi-mascot-v2>; v.1 registers <farabi-mascot>.
  var V2 = !!window.FarabiMascotV2 && window.FarabiMascot === window.FarabiMascotV2;
  var TAG = V2 ? 'farabi-mascot-v2' : 'farabi-mascot';

  var page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html?$/, '') || 'index';
  var isAr = function () { return (document.documentElement.lang || '').slice(0, 2) === 'ar'; };
  var T = function (en, ar) { return isAr() ? ar : en; };

  var TIPS = {
    index: [
      ['Requests that wait on you are in Needs your action.', 'الطلبات التي تنتظرك في قسم «بحاجة إلى إجرائك».'],
      ['Switch between Overview, Workforce, Attendance and Payroll with the tabs at the top.', 'بدّل بين النظرة العامة والقوى العاملة والحضور والرواتب من الألسنة في الأعلى.'],
      ['Something broken at a branch? New report sends it to Technical Services.', 'هل هناك عطل في أحد الفروع؟ «بلاغ جديد» يرسله إلى الخدمات الفنية.']
    ],
    requests: [
      ['Search by name or request ID to find a request fast.', 'ابحث بالاسم أو رقم الطلب للوصول إليه بسرعة.'],
      ['Open a request to see its details, approvers and comments.', 'افتح أي طلب لرؤية تفاصيله والمعتمدين والتعليقات.']
    ],
    users: [
      ['Filter people by department, manager, location or job.', 'صفِّ الموظفين حسب القسم أو المدير أو الموقع أو الوظيفة.'],
      ['Open a person to see their attendance and details.', 'افتح ملف أي موظف لرؤية حضوره وبياناته.']
    ],
    settings: [['Pin the settings you use most so they stay at the top.', 'ثبّت الإعدادات التي تستخدمها كثيراً لتبقى في الأعلى.']],
    profile: [['Keep two-step sign-in on to protect your account.', 'أبقِ التحقق بخطوتين مفعّلاً لحماية حسابك.']],
    emails: [['Preview each template on desktop and mobile before you send it.', 'عاين كل قالب على الكمبيوتر والجوال قبل إرساله.']],
    login: [['Your password stays private. I look away while you type it.', 'كلمة المرور خاصة بك، وأنا أغمض عينيّ أثناء كتابتها.']]
  };

  function sheetOpen(st) { return !!(st && (st.mtOpen || st.sel || st.selUser || st.fltOpen || st.fOpen)); }
  function count(o) { var n = 0; for (var k in o) if (o[k]) n++; return n; }
  function copy(v) {
    if (Array.isArray(v)) return v.slice();
    if (v && typeof v === 'object') { var c = {}; for (var k in v) c[k] = Array.isArray(v[k]) ? v[k].slice() : v[k]; return c; }
    return v;
  }

  // First sign-in: after the circulars, the view zooms in on Aafi, who introduces itself.
  // v.2 uses a new key, so people who met v.1 also meet the furry Aafi once.
  var INTRO_KEY = V2 ? 'aafi-v2-intro-seen' : 'aafi-intro-seen';
  function introNeeded() {
    if (page !== 'index') return false;
    if (/[?&]aafiIntro\b/.test(location.search)) return true;
    try { return localStorage.getItem(INTRO_KEY) !== '1'; } catch (e) { return false; }
  }

  function intro(aafi) {
    var ar = isAr();
    var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var css = document.createElement('style');
    css.id = 'aafi-intro-css';
    css.textContent = [
      '#aafi-intro{position:fixed;inset:0;z-index:9500;display:grid;place-items:center;padding:16px}',
      '#aafi-intro .ai-bd{position:absolute;inset:0;background:rgba(13,13,17,.62);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;transition:opacity .55s ease}',
      '#aafi-intro.on .ai-bd{opacity:1}',
      '#aafi-intro .ai-box{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;max-width:520px}',
      '#aafi-intro .ai-pet{position:relative;width:220px;height:216px;will-change:transform}',
      '#aafi-intro .ai-card{margin-top:22px;background:#fff;border-radius:28px;padding:28px 30px 24px;box-shadow:0 50px 100px -20px rgba(0,0,0,.55);opacity:0;transform:translateY(24px) scale(.96);transition:opacity .5s .15s,transform .6s .15s cubic-bezier(.2,.9,.2,1.06)}',
      '#aafi-intro.talk .ai-card{opacity:1;transform:none}',
      '#aafi-intro .ai-k{display:inline-flex;align-items:center;gap:8px;font:600 12px "Bricolage Grotesque",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6b7280}',
      '#aafi-intro .ai-k i{width:8px;height:8px;border-radius:50%;background:#c8102e;box-shadow:0 0 0 4px rgba(200,16,46,.14)}',
      '#aafi-intro h2{margin:12px 0 0;font:500 44px/1.05 Newsreader,serif;letter-spacing:-.02em;color:#14161c}',
      '#aafi-intro h2 span{color:#e8a317}',
      '#aafi-intro p{margin:12px 0 0;font:400 16px/1.55 "Bricolage Grotesque",sans-serif;color:#374151}',
      '#aafi-intro .ai-acts{display:flex;justify-content:center;gap:10px;margin-top:22px;flex-wrap:wrap}',
      '#aafi-intro button{min-height:46px;padding:0 20px;border-radius:999px;font:500 15px "Bricolage Grotesque",sans-serif;cursor:pointer}',
      '#aafi-intro .ai-go{border:0;color:#fff;background:linear-gradient(180deg,#4a4a52 0%,#1b1b20 52%,#0d0d11 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 10px 22px -10px rgba(20,22,28,.7)}',
      '#aafi-intro .ai-skip{border:1px solid #e3e0da;background:#fff;color:#14161c}',
      '#aafi-intro button:focus-visible{outline:2px solid #14161c;outline-offset:3px}',
      'html[dir=rtl] #aafi-intro h2{font:700 36px/1.35 "Noto Naskh Arabic",serif;letter-spacing:0}',
      'html[dir=rtl] #aafi-intro p,html[dir=rtl] #aafi-intro button,html[dir=rtl] #aafi-intro .ai-k{font-family:"IBM Plex Sans Arabic",sans-serif;letter-spacing:0}',
      '#app.aafi-zoom{transition:transform .9s cubic-bezier(.6,0,.2,1),filter .9s;transform-origin:var(--ai-ox,95%) var(--ai-oy,95%)}',
      '#app.aafi-zoom.in{transform:scale(1.07);filter:blur(2px)}',
      '@media (max-width:560px){#aafi-intro .ai-pet{width:160px;height:157px}#aafi-intro h2{font-size:34px}}'
    ].join('');
    document.head.appendChild(css);
    var o = document.createElement('div');
    o.id = 'aafi-intro';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-modal', 'true');
    o.setAttribute('aria-labelledby', 'ai-title');
    o.setAttribute('data-no-i18n', '');
    o.innerHTML = '<div class="ai-bd"></div><div class="ai-box"><div class="ai-pet"></div><div class="ai-card">' +
      '<span class="ai-k"><i></i>' + T('New in Farabi HR', 'جديد في الفارابي') + '</span>' +
      '<h2 id="ai-title">' + T('Hi, I\u2019m Aafi<span>.</span>', 'مرحباً، أنا عافي<span>.</span>') + '</h2>' +
      '<p>' + T('Your new AI agent in Farabi HR. I\u2019ll point you to what needs your action, help you find people and requests, and cheer when work gets done.',
               'مساعدك الذكي الجديد في الفارابي للموارد البشرية. سأرشدك إلى ما ينتظر إجراءك، وأساعدك في الوصول إلى الموظفين والطلبات، وأحتفل معك بإنجاز العمل.') + '</p>' +
      '<div class="ai-acts"><button type="button" class="ai-go">' + T('Nice to meet you', 'تشرفت بمعرفتك') + '</button>' +
      '<button type="button" class="ai-skip">' + T('Show me around later', 'لاحقاً') + '</button></div></div></div>';
    document.body.appendChild(o);
    var big = document.createElement(TAG);
    big.setAttribute('position', 'inline');
    big.setAttribute('size', V2 ? (innerWidth < 560 ? '124' : '168') : (innerWidth < 560 ? '160' : '220'));
    big.setAttribute('auto', 'false');
    big.setAttribute('sleep-after', '0');
    if (ar) big.setAttribute('lang', 'ar');
    var pet = o.querySelector('.ai-pet');
    pet.appendChild(big);

    // FLIP: start the big Aafi exactly where the corner Aafi sits, then fly to the centre.
    var from = aafi.getBoundingClientRect();
    var app = document.getElementById('app');
    if (app && !rm) {
      app.style.setProperty('--ai-ox', ((from.left + from.width / 2) / innerWidth * 100) + '%');
      app.style.setProperty('--ai-oy', ((from.top + from.height / 2) / innerHeight * 100) + '%');
      app.classList.add('aafi-zoom');
    }
    var flip = function () {
      var to = pet.getBoundingClientRect();
      var k = from.width / to.width;
      return 'translate(' + (from.left + from.width / 2 - (to.left + to.width / 2)) + 'px,' + (from.top + from.height / 2 - (to.top + to.height / 2)) + 'px) scale(' + k + ')';
    };
    aafi.hide();
    pet.style.transform = flip();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        o.classList.add('on');
        if (app && !rm) app.classList.add('in');
        pet.style.transition = rm ? 'none' : 'transform 1s cubic-bezier(.6,0,.15,1.08)';
        pet.style.transform = 'none';
        setTimeout(function () {
          o.classList.add('talk');
          big.react('wave', { say: T('Marhaban!', 'مرحباً!'), duration: 2200 });
          o.querySelector('.ai-go').focus({ preventScroll: true });
        }, rm ? 50 : 950);
      });
    });

    var done = false;
    var close = function () {
      if (done) return; done = true;
      // Mark it seen only once it is closed, so a reload part-way through does not use it up.
      try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* ignore */ }
      big.hush();
      o.classList.remove('talk');
      pet.style.transition = rm ? 'none' : 'transform .75s cubic-bezier(.5,0,.2,1)';
      setTimeout(function () {
        pet.style.transform = flip();
        o.classList.remove('on');
        if (app) app.classList.remove('in');
      }, rm ? 0 : 220);
      setTimeout(function () {
        o.remove(); css.remove();
        if (app) app.classList.remove('aafi-zoom');
        aafi.show();
        aafi.react('success', { say: T('I\u2019m right here if you need me. Click me for a tip.', 'أنا هنا متى احتجتني. انقر عليّ للحصول على تلميح.') });
      }, rm ? 300 : 1050);
    };
    o.querySelector('.ai-go').addEventListener('click', close);
    o.querySelector('.ai-skip').addEventListener('click', close);
    o.querySelector('.ai-bd').addEventListener('click', close);
    o.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') { // keep focus on the two buttons
        var bs = o.querySelectorAll('button'); var i = Array.prototype.indexOf.call(bs, document.activeElement);
        e.preventDefault(); bs[(i + (e.shiftKey ? bs.length - 1 : 1)) % bs.length].focus();
      }
    });
  }

  function start() {
    var firstTime = introNeeded();
    var aafi = window.FarabiMascot.mount({
      lang: 'auto',
      size: V2 ? 76 : 84,
      greeting: firstTime ? false : function (lang) {
        return lang === 'ar' ? 'مرحباً! أنا عافي. سأرافقك أثناء عملك في الفارابي.' : "Marhaban! I'm Aafi. I'll keep you company while you work.";
      },
      sleepAfter: 90000,
      tips: function (lang) {
        var list = (TIPS[page] || TIPS.index).map(function (t) { return lang === 'ar' ? t[1] : t[0]; });
        return list.concat(lang === 'ar' ? ['انقر عليّ في أي وقت للحصول على تلميح.'] : ['Click me any time for another tip.']);
      }
    });
    window.aafi = aafi;
    if (firstTime) setTimeout(function () { intro(aafi); }, 350);

    var comp = window.comp;
    if (comp && typeof comp.setState === 'function' && comp.state) {
      var orig = comp.setState;
      var qTimer = 0;
      comp.setState = function (patch) {
        var prev = {};
        for (var k in patch) prev[k] = copy(this.state[k]);
        var wasSheet = sheetOpen(this.state);
        var out = orig.apply(this, arguments);
        try { react(prev, this.state, patch, wasSheet); } catch (e) { /* never break the page */ }
        return out;
      };

      var react = function (prev, st, patch, wasSheet) {
        // Keep Aafi clear of side sheets: move to the other corner while one is open.
        var nowSheet = sheetOpen(st);
        if (nowSheet !== wasSheet) aafi.setAttribute('position', nowSheet ? 'bottom-start' : 'bottom-end');

        if ('mtToast' in patch && st.mtToast && st.mtToast !== prev.mtToast) return aafi.react('success', { say: T('Sent. Technical Services has your report.', 'تم الإرسال. البلاغ لدى الخدمات الفنية.') });
        if ('toast' in patch && st.toast && st.toast !== prev.toast) return aafi.react('success');

        if ('mtOpen' in patch && st.mtOpen !== prev.mtOpen) {
          if (st.mtOpen === 'new') return aafi.react('wave', { say: T('Where is it, and what needs fixing? A few words are enough.', 'أين المشكلة وما الذي يحتاج إلى إصلاح؟ بضع كلمات تكفي.') });
          if (st.mtOpen) return aafi.react('curious');
        }

        if ('done' in patch) {
          var a = count(prev.done || {}), b = count(st.done || {});
          if (b > a && b >= 3) return aafi.react('celebrate', { say: T('All done for today. Nicely handled!', 'أنجزت كل مهام اليوم. عمل رائع!') });
          if (b > a) return aafi.react('success');
        }

        if ('over' in patch && st.sel) {
          var v = (st.over || {})[st.sel];
          if (v && v !== (prev.over || {})[st.sel]) {
            if (/approv/i.test(v)) return aafi.react('success', { say: T('Approved.', 'تم الاعتماد.') });
            return aafi.react('curious', { say: /reject/i.test(v) ? T('Rejected. You can add a comment to explain why.', 'تم الرفض. يمكنك إضافة تعليق لتوضيح السبب.') : undefined });
          }
        }

        if ('comments' in patch && st.sel) {
          var ca = ((prev.comments || {})[st.sel] || []).length, cb = ((st.comments || {})[st.sel] || []).length;
          if (cb > ca) return aafi.react('success', { say: T('Comment added.', 'تمت إضافة التعليق.') });
        }

        if ('deact' in patch) {
          for (var id in st.deact) if (!!st.deact[id] !== !!(prev.deact || {})[id]) {
            return aafi.react('curious', { say: st.deact[id] ? T('That account is now deactivated.', 'تم إيقاف هذا الحساب.') : T('That account is active again.', 'أصبح الحساب نشطاً من جديد.') });
          }
        }

        if ('pins' in patch && Array.isArray(st.pins) && Array.isArray(prev.pins)) {
          if (st.pins.length > prev.pins.length) return aafi.react('success', { say: T('Pinned to the top.', 'تم التثبيت في الأعلى.') });
          if (st.pins.length < prev.pins.length) return aafi.react('curious');
        }

        if ('tfa' in patch && prev.tfa && !st.tfa) return aafi.react('error', { say: T('Two-step sign-in is off. Your account is less protected now.', 'التحقق بخطوتين متوقف، وحسابك أقل حماية الآن.') });

        if ('q' in patch && typeof comp.renderVals === 'function') {
          clearTimeout(qTimer);
          qTimer = setTimeout(function () {
            try {
              var vals = comp.renderVals();
              if (st.q && vals && vals.noRows === true) aafi.react('curious', { say: T('Nothing matches that yet. Try a shorter name or the request ID.', 'لا توجد نتائج بعد. جرّب اسماً أقصر أو رقم الطلب.') });
            } catch (e) { /* ignore */ }
          }, 700);
          return;
        }

        var changes = ['tab', 'range', 'mtTab', 'scope', 'tpl', 'lang', 'device', 'view', 'colorBy', 'dept', 'sheetTab', 'edit'];
        for (var i = 0; i < changes.length; i++) {
          if (changes[i] in patch && patch[changes[i]] !== prev[changes[i]]) return aafi.react('curious');
        }
      };
    }

    // Report form left empty: the page marks the form with .mtbad.
    document.addEventListener('submit', function (e) {
      var f = e.target;
      setTimeout(function () {
        if (f && f.classList && f.classList.contains('mtbad')) aafi.react('error', { say: T('Add what needs fixing first, then send it.', 'اكتب ما يحتاج إلى إصلاح أولاً ثم أرسل البلاغ.') });
      }, 0);
    }, true);

    // Celebrations: once per session, when the card scrolls into view.
    if (page === 'index') {
      var seen = false;
      try { seen = sessionStorage.getItem('aafi-celebs') === '1'; } catch (e) { /* ignore */ }
      var check = function () {
        if (seen || document.hidden) return;
        var hs = document.querySelectorAll('h2.hd');
        for (var i = 0; i < hs.length; i++) {
          if (!/Celebrations|المناسبات|الاحتفالات/.test(hs[i].textContent)) continue;
          var r = hs[i].getBoundingClientRect();
          if (r.top > 0 && r.top < innerHeight * 0.7) {
            seen = true;
            try { sessionStorage.setItem('aafi-celebs', '1'); } catch (e) { /* ignore */ }
            aafi.react('celebrate', { say: T('Birthdays and work anniversaries are coming up this week.', 'أعياد ميلاد وذكرى سنوات خدمة هذا الأسبوع.') });
          }
        }
      };
      var tick = 0;
      window.addEventListener('scroll', function () { if (!tick) tick = setTimeout(function () { tick = 0; check(); }, 250); }, { passive: true });
    }
  }

  // Wait for the boot screen (#fpl) to finish so the greeting is seen.
  function whenReady(fn) {
    var t0 = Date.now();
    (function wait() {
      var fpl = document.getElementById('fpl');
      var gone = !fpl || !fpl.isConnected || getComputedStyle(fpl).display === 'none' || getComputedStyle(fpl).visibility === 'hidden' || +getComputedStyle(fpl).opacity === 0;
      // Also wait while the HR circulars modal is open, so Aafi greets once it closes.
      if ((gone || Date.now() - t0 > 6000) && !window.__circActive) fn(); else setTimeout(wait, 200);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { whenReady(start); });
  else whenReady(start);
})();
