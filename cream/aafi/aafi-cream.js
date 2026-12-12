/*!
 * Aafi × Farabi HR Cream dashboard · wiring
 * Load after farabi-mascot.js on every Cream page:
 *   <script src="aafi/farabi-mascot.js" defer></script>
 *   <script src="aafi/aafi-cream.js" defer></script>
 *
 * The Cream pages rebuild #app on every comp.setState, so Aafi lives on <body>
 * and listens to state changes instead of to individual buttons.
 */
(function () {
  'use strict';
  if (!window.FarabiMascot) return;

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

  function start() {
    var aafi = window.FarabiMascot.mount({
      lang: 'auto',
      size: 84,
      greeting: function (lang) {
        return lang === 'ar' ? 'مرحباً! أنا عافي. سأرافقك أثناء عملك في الفارابي.' : "Marhaban! I'm Aafi. I'll keep you company while you work.";
      },
      sleepAfter: 90000,
      tips: function (lang) {
        var list = (TIPS[page] || TIPS.index).map(function (t) { return lang === 'ar' ? t[1] : t[0]; });
        return list.concat(lang === 'ar' ? ['انقر عليّ في أي وقت للحصول على تلميح.'] : ['Click me any time for another tip.']);
      }
    });
    window.aafi = aafi;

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
