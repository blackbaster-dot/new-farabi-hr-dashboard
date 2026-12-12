/*!
 * Aafi v.2 (furry) · Farabi HR dashboard companion · v2.0
 * One file, no dependencies. Works in any page or framework.
 *
 *   <script src="farabi-mascot-v2.js" defer></script>
 *   <farabi-mascot-v2></farabi-mascot-v2>               // docked bottom corner
 *   const aafi = FarabiMascot.mount({ lang: 'auto' });
 *   aafi.react('success', { say: true });
 *   aafi.say('Your report is ready.');
 *   aafi.track(submitRequest(), { loading: 'Sending…', success: 'Request sent.' });
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.customElements) return;
  if (customElements.get('farabi-mascot-v2')) return;

  var uid = 0;

  var PHRASES = {
    en: {
      label: 'Aafi, your Farabi HR assistant',
      greet: "Marhaban! I'm Aafi. I'll keep you company while you work.",
      success: ['Done. Nicely handled.', 'Saved. Everything is in order.', 'All set.'],
      error: ["That didn't go through. Let's try once more.", 'Something needs a second look.'],
      loading: ['One moment…', 'Working on it…'],
      celebrate: ['That is worth celebrating!'],
      shy: ["I'm looking away. That stays private."],
      wave: ['Hello again.'],
      tips: ['Click me any time for a tip.', 'Hover a field to see what it is for.'],
      close: 'Close'
    },
    ar: {
      label: 'عافي، مساعدك في الفارابي للموارد البشرية',
      greet: 'مرحباً! أنا عافي. سأرافقك أثناء عملك.',
      success: ['تم بنجاح.', 'تم الحفظ، كل شيء على ما يرام.', 'جاهز.'],
      error: ['لم تكتمل العملية، لنحاول مرة أخرى.', 'هناك ما يحتاج إلى مراجعة.'],
      loading: ['لحظة من فضلك…', 'جارٍ العمل…'],
      celebrate: ['هذا يستحق الاحتفال!'],
      shy: ['لن أنظر. هذه المعلومة خاصة بك.'],
      wave: ['أهلاً بك مجدداً.'],
      tips: ['انقر عليّ في أي وقت للحصول على تلميح.', 'مرّر المؤشر على أي حقل لمعرفة الغرض منه.'],
      close: 'إغلاق'
    }
  };

  // States that play once and then return to the resting state.
  var TIMED = { success: 1900, error: 2100, celebrate: 2700, wave: 2100 };
  var ALIAS = { happy: 'success', done: 'success', sad: 'error', fail: 'error', thinking: 'loading', busy: 'loading', hello: 'wave', greet: 'wave', party: 'celebrate', private: 'shy', rest: 'idle' };
  var STATES = ['idle', 'curious', 'typing', 'shy', 'loading', 'success', 'error', 'celebrate', 'wave', 'sleep'];

  var CSS = [
    ':host{--fm-fur-hi:#fff6e4;--fm-fur:#f0d6a8;--fm-fur-lo:#cf9f64;--fm-fur-edge:#8e6034;--fm-ink:#14161c;',
    '--fm-accent:#c8102e;--fm-cheek:#e8566b;--fm-good:#0f8a7a;--fm-bad:#b42318;',
    '--fm-btn-hi:#4a4a52;--fm-btn:#1b1b20;--fm-btn-lo:#0d0d11;',
    '--fm-bubble:#ffffff;--fm-bubble-ink:#14161c;--fm-line:#e8e5df;--fm-muted:#6b7280;--fm-size:112px;--fm-gap:20px;--fm-z:9000;',
    'position:fixed;inset-block-end:var(--fm-gap);inset-inline-end:var(--fm-gap);z-index:var(--fm-z);display:block;',
    'width:var(--fm-size);height:calc(var(--fm-size) * 0.98);font:500 14px/1.45 "Bricolage Grotesque",system-ui,-apple-system,"Segoe UI",sans-serif;',
    'color:var(--fm-bubble-ink);-webkit-tap-highlight-color:transparent;transition:opacity .3s,transform .3s}',
    ':host([position=bottom-start]){inset-inline-end:auto;inset-inline-start:var(--fm-gap)}',
    ':host([position=inline]){position:relative;inset:auto;z-index:auto;display:inline-block}',
    ':host([position=absolute]){position:absolute}',
    ':host([hidden]){display:block!important;opacity:0;transform:translateY(12px) scale(.9);pointer-events:none}',
    ':host([data-lang=ar]){font-family:"IBM Plex Sans Arabic","Bricolage Grotesque",system-ui,sans-serif}',
    '.fm{position:relative;width:100%;height:100%}',
    '.stage{all:unset;display:block;width:100%;height:100%;cursor:pointer;border-radius:42%;touch-action:manipulation}',
    '.stage:focus-visible{outline:2px solid var(--fm-ink);outline-offset:4px}',
    'svg{width:100%;height:100%;overflow:visible;display:block}',
    'svg *{transform-box:fill-box;transform-origin:center}',
    '.bodyg,.tilt{transform-origin:50% 100%}',
    /* default visibility */
    '.e-happy,.e-wince,.e-closed,.m,.zz,.ring{opacity:0;transition:opacity .2s}',
    '.fur.body{animation:fm-sway 5.6s ease-in-out infinite;transform-origin:50% 100%}',
    '@keyframes fm-sway{50%{transform:skewX(-1.3deg) scale(1.006,.997)}}',
    '.ear{transform-origin:50% 100%;animation:fm-earl 4.2s ease-in-out infinite}.ear.r{animation-name:fm-earr;animation-delay:-1.4s}',
    '@keyframes fm-earl{50%{transform:rotate(-7deg)}}@keyframes fm-earr{50%{transform:rotate(7deg)}}',
    '.m-smile{opacity:1}.lid{transition:transform .08s ease,opacity .12s}',
    '.eyes{transition:transform .25s cubic-bezier(.3,.8,.3,1.3)}.cheek{transition:opacity .3s}',
    '.hand{transition:transform .45s cubic-bezier(.3,.8,.3,1.2)}',
    '.blink .lid{transform:scaleY(.08)}',
    /* idle motion */
    '.float{animation:fm-bob 4.2s ease-in-out infinite}',
    '.bodyg{animation:fm-breathe 4.2s ease-in-out infinite}',
    '.shadow{animation:fm-shad 4.2s ease-in-out infinite}',
    '.crown{transform-origin:50% 100%;transition:transform .3s}',
    '.hand{animation:fm-handf 4.2s ease-in-out infinite}.hand.r{animation-delay:-2.1s}',
    '@keyframes fm-bob{50%{transform:translateY(-2.5px)}}',
    '@keyframes fm-breathe{50%{transform:scale(1.03,.972)}}',
    '@keyframes fm-shad{50%{transform:scaleX(.93);opacity:.1}}',
    '@keyframes fm-beat{0%,36%,100%{transform:scale(1)}8%{transform:scale(1.16)}16%{transform:scale(1)}24%{transform:scale(1.08)}}',
    '@keyframes fm-handf{50%{transform:translateY(-3px)}}',
    /* curious */
    '[data-s=curious] .eyes{transform:scale(1.1)}[data-s=curious] .m-smile{opacity:0}[data-s=curious] .m-o{opacity:1}',
    '[data-s=curious] .crown{animation:fm-perk .5s ease-out 1 both}',
    '@keyframes fm-perk{50%{transform:translateY(-3px) scale(1.12)}100%{transform:translateY(-1px)}}',
    /* typing */
    '[data-s=typing] .lid{transform:scaleY(.86)}[data-s=typing].blink .lid{transform:scaleY(.08)}',
    '.nod .bodyg{animation:fm-nod .2s ease-out 1}',
    '@keyframes fm-nod{50%{transform:translateY(1.4px) scale(1.012,.988)}}',
    /* shy */
    '[data-s=shy] .lid{opacity:0}[data-s=shy] .e-closed{opacity:1}[data-s=shy] .cheek{opacity:.85}',
    '[data-s=shy] .m-smile{opacity:0}[data-s=shy] .m-flat{opacity:1}',
    '[data-s=shy] .hand{animation:none}',
    '[data-s=shy] .hand.l{transform:translate(28px,-31px) scale(1.4)}',
    '[data-s=shy] .hand.r{transform:translate(-28px,-31px) scale(1.4)}',
    /* loading */
    '[data-s=loading] .ring{opacity:.5;animation:fm-spin 1.15s linear infinite}',
    '[data-s=loading] .ear{animation-duration:.7s}',
    '[data-s=loading] .m-smile{opacity:0}[data-s=loading] .m-o{opacity:1}',
    '@keyframes fm-spin{to{transform:rotate(360deg)}}',
    /* success */
    '[data-s=success] .lid{opacity:0}[data-s=success] .e-happy{opacity:1}',
    '[data-s=success] .m-smile{opacity:0}[data-s=success] .m-grin{opacity:1}[data-s=success] .cheek{opacity:.8}',
    '[data-s=success] .float{animation:fm-hop .8s cubic-bezier(.3,.7,.4,1) 1,fm-bob 4.2s ease-in-out .8s infinite}',
    '[data-s=success] .bodyg{animation:fm-squash .8s ease-out 1,fm-breathe 4.2s ease-in-out .8s infinite}',
    '[data-s=success] .shadow{animation:fm-shadhop .8s ease-out 1}',
    '@keyframes fm-hop{0%{transform:translateY(0)}35%{transform:translateY(-15px)}62%{transform:translateY(0)}78%{transform:translateY(-3px)}100%{transform:translateY(0)}}',
    '@keyframes fm-squash{0%{transform:scale(1)}14%{transform:scale(1.09,.9)}35%{transform:scale(.94,1.07)}62%{transform:scale(1.08,.92)}100%{transform:scale(1)}}',
    '@keyframes fm-shadhop{35%{transform:scaleX(.62);opacity:.06}}',
    /* celebrate */
    '[data-s=celebrate] .lid{opacity:0}[data-s=celebrate] .e-happy{opacity:1}[data-s=celebrate] .cheek{opacity:.85}',
    '[data-s=celebrate] .m-smile{opacity:0}[data-s=celebrate] .m-grin{opacity:1}',
    '[data-s=celebrate] .float{animation:fm-jump 1.2s cubic-bezier(.3,.7,.4,1) 2}',
    '[data-s=celebrate] .shadow{animation:fm-shadhop .6s ease-out 4}',
    '[data-s=celebrate] .crown{animation:fm-perk .6s ease-out 3}',
    '[data-s=celebrate] .hand{animation:none}',
    '[data-s=celebrate] .hand.l{transform:translate(-3px,-26px)}[data-s=celebrate] .hand.r{transform:translate(3px,-26px)}',
    '@keyframes fm-jump{0%,100%{transform:translateY(0)}25%{transform:translateY(-24px) rotate(-5deg)}50%{transform:translateY(0)}75%{transform:translateY(-15px) rotate(5deg)}}',
    /* error */
    '[data-s=error] .lid{opacity:0}[data-s=error] .e-wince{opacity:1}',
    '[data-s=error] .m-smile{opacity:0}[data-s=error] .m-frown{opacity:1}',
    '[data-s=error] .float{animation:fm-shake .5s ease-in-out 1}',
    '[data-s=error] .bodyg{animation:none;transform:scale(1.03,.96)}',
    '[data-s=error] .crown{transform:translateY(3px)}[data-s=error] .ear{animation:none}',
    '[data-s=error] .hand{animation:none}[data-s=error] .hand.l{transform:translate(4px,4px)}[data-s=error] .hand.r{transform:translate(-4px,4px)}',
    '@keyframes fm-shake{20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}',
    /* wave */
    '[data-s=wave] .m-smile{opacity:0}[data-s=wave] .m-grin{opacity:1}',
    '[data-s=wave] .hand.r{animation:fm-wave .46s ease-in-out 4}',
    '@keyframes fm-wave{0%,100%{transform:translate(3px,-28px) rotate(-8deg)}50%{transform:translate(10px,-23px) rotate(10deg)}}',
    /* sleep */
    '[data-s=sleep] .lid{opacity:0}[data-s=sleep] .e-closed{opacity:1}',
    '[data-s=sleep] .m-smile{opacity:0}[data-s=sleep] .m-flat{opacity:1}',
    '[data-s=sleep] .float{animation:fm-bob 7s ease-in-out infinite}',
    '[data-s=sleep] .bodyg{animation:fm-snore 5.2s ease-in-out infinite}',
    '@keyframes fm-snore{0%,100%{transform:scale(1,1)}45%{transform:scale(1.05,.955)}}',
    '[data-s=sleep] .tilt{transform:rotate(-5deg) translateY(2px)!important;transition:transform 1.2s ease}',
    '[data-s=sleep] .face{transform:translate(-1px,4px)!important;transition:transform 1.2s ease}',
    '[data-s=sleep] .e-closed{stroke-width:3.4}[data-s=sleep] .cheek{opacity:.75}',
    '[data-s=sleep] .hand.l{transform:translate(4px,3px)}[data-s=sleep] .hand.r{transform:translate(-4px,3px)}',
    '[data-s=sleep] .fur.body{animation-duration:9s}',
    '[data-s=sleep] .crown{transform:translateY(4px)}[data-s=sleep] .ear{animation-duration:8s}',
    '[data-s=sleep] .zz{opacity:1}',
    '.zz text{animation:fm-z 2.6s ease-in infinite;opacity:0}.zz .z2{animation-delay:1.3s}',
    '@keyframes fm-z{0%{transform:translate(0,4px) scale(.6);opacity:0}30%{opacity:.7}100%{transform:translate(6px,-14px) scale(1.1);opacity:0}}',
    '.wake .float{animation:fm-hop .7s cubic-bezier(.3,.7,.4,1) 1}',
    '.wake .bodyg{animation:fm-stretch 1.1s cubic-bezier(.3,.7,.4,1) 1}',
    '@keyframes fm-stretch{0%{transform:scale(1,1)}30%{transform:scale(.94,1.09) translateY(-2px)}62%{transform:scale(1.04,.96)}100%{transform:scale(1,1)}}',
    '.wake .hand.l{animation:fm-reachl 1.1s ease 1}.wake .hand.r{animation:fm-reachr 1.1s ease 1}',
    '@keyframes fm-reachl{35%{transform:translate(-5px,-30px) rotate(-10deg)}}@keyframes fm-reachr{35%{transform:translate(5px,-30px) rotate(10deg)}}',
    '.wake .lid{animation:fm-wblink 1.1s ease 1}@keyframes fm-wblink{0%,20%{transform:scaleY(.1)}45%{transform:scaleY(1)}62%{transform:scaleY(.1)}80%,100%{transform:scaleY(1)}}',
    /* talking */
    '.talk .mouths{animation:fm-talk .16s ease-in-out infinite alternate}',
    '@keyframes fm-talk{to{transform:scale(1.1,.55)}}',
    /* speech bubble */
    '.bubble{position:absolute;inset-block-end:calc(100% + 8px);inset-inline-end:0;box-sizing:border-box;width:max-content;',
    'max-width:min(280px,calc(100vw - 2 * var(--fm-gap)));background:var(--fm-bubble);color:var(--fm-bubble-ink);',
    'border:1px solid var(--fm-line);border-radius:20px 20px 6px 20px;padding:12px 40px 12px 14px;font-size:14px;line-height:1.45;',
    'box-shadow:0 22px 44px -14px rgb(20 22 28/.28);transform-origin:100% 100%;',
    'animation:fm-pop .34s cubic-bezier(.2,.9,.3,1.25)}',
    ':host([data-dir=rtl]) .bubble{border-radius:20px 20px 20px 6px;transform-origin:0 100%;padding:12px 14px 12px 40px}',
    ':host([position=bottom-start]) .bubble,:host([align=start]) .bubble{inset-inline-end:auto;inset-inline-start:0;border-radius:20px 20px 20px 6px;transform-origin:0 100%}',
    ':host([position=bottom-start][data-dir=rtl]) .bubble,:host([align=start][data-dir=rtl]) .bubble{border-radius:20px 20px 6px 20px;transform-origin:100% 100%}',
    '.bubble[hidden]{display:none}',
    '.bubble[data-tone=error] .txt{color:var(--fm-bad)}',
    '.bubble[data-tone=success] .txt::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--fm-good);margin-inline-end:8px;vertical-align:1px}',
    '.x{all:unset;position:absolute;inset-block-start:6px;inset-inline-end:6px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;cursor:pointer;opacity:.55;font-size:18px;line-height:1}',
    '.x:hover,.x:focus-visible{opacity:1;background:#f4f2ee}',
    '.acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.acts:empty{display:none}',
    '.acts button{all:unset;box-sizing:border-box;cursor:pointer;height:32px;padding:0 12px;display:inline-flex;align-items:center;border-radius:10px;font-size:13px;font-weight:600;color:#fff;border:1px solid #0a0a0d;background:linear-gradient(180deg,var(--fm-btn-hi) 0%,var(--fm-btn) 52%,var(--fm-btn-lo) 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 1px 2px rgba(10,10,13,.3)}',
    '.acts button+button{background:#fff;color:var(--fm-bubble-ink);border-color:#e3e0da;box-shadow:0 1px 1px rgba(20,22,28,.03)}',
    '.acts button:focus-visible{outline:2px solid var(--fm-ink);outline-offset:2px}',
    '@keyframes fm-pop{from{opacity:0;transform:translateY(6px) scale(.85)}}',
    '.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '.fx{position:absolute;inset:0;pointer-events:none}',
    '.fx i{position:absolute;left:50%;top:40%;width:8px;height:8px;margin:-4px;border-radius:2px}',
    '.fx i.p{background:none}',
    '.fx i.p::before,.fx i.p::after{content:"";position:absolute;inset:3px 0;border-radius:2px;background:inherit;background:var(--c)}',
    '.fx i.p::after{inset:0 3px}',
    '.rm *,.rm *::before,.rm *::after{animation:none!important}',
    '.rm .bubble{animation:none}'
  ].join('');

  // ---------------------------------------------------------------------------
  // Fur. Each furry part is painted once into a canvas from thousands of strands,
  // lit from the top left, then shown as an SVG <image> so every animation and
  // transform of the SVG applies to it. Textures are cached and shared.
  // ---------------------------------------------------------------------------
  var SHAPES = {
    body: { cx: 60, cy: 76, rx: 37, ry: 40, n: 2.6, m: 13, count: 11500, len: 11, g: 0.55, seed: 7 },
    ear: { cx: 0, cy: 0, rx: 8.5, ry: 9.5, n: 2.2, m: 7, count: 1100, len: 6, g: 0.15, seed: 3 },
    hand: { cx: 0, cy: 0, rx: 7.5, ry: 9.5, n: 2.2, m: 7, count: 1000, len: 6, g: 0.5, seed: 5 }
  };
  var FUR_CACHE = {};

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hexRGB(h) {
    h = String(h || '').trim().replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function shade(pal, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var stops = [0, 0.35, 0.7, 1], k = 0;
    while (k < 2 && t > stops[k + 1]) k++;
    var f = (t - stops[k]) / (stops[k + 1] - stops[k]), a = pal[k], b = pal[k + 1];
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * f) + ',' + Math.round(a[1] + (b[1] - a[1]) * f) + ',' + Math.round(a[2] + (b[2] - a[2]) * f) + ')';
  }
  function superPath(ctx, rx, ry, n) {
    ctx.beginPath();
    for (var k = 0; k <= 72; k++) {
      var a = k / 72 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      var x = rx * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = ry * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
      if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
  function paintFur(key, pal, scale) {
    var S = SHAPES[key], rnd = rng(S.seed), W = (S.rx + S.m) * 2, H = (S.ry + S.m) * 2;
    var cv = document.createElement('canvas');
    cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
    var ctx = cv.getContext('2d');
    if (!ctx) return null;
    ctx.scale(scale, scale);
    ctx.translate(S.rx + S.m, S.ry + S.m);
    // Dark roots underneath, so gaps between strands read as depth.
    var under = ctx.createRadialGradient(-S.rx * 0.3, -S.ry * 0.35, 1, 0, 0, Math.max(S.rx, S.ry) * 1.1);
    under.addColorStop(0, shade(pal, 0.55)); under.addColorStop(1, shade(pal, 0.12));
    superPath(ctx, S.rx * 0.97, S.ry * 0.97, S.n);
    ctx.fillStyle = under; ctx.fill();
    var list = [], tries = 0;
    while (list.length < S.count && tries < S.count * 4) {
      tries++;
      var x, y, ux, uy, rr;
      if (rnd() < 0.3) { // extra strands along the silhouette
        var a0 = rnd() * Math.PI * 2, c0 = Math.cos(a0), s0 = Math.sin(a0);
        rr = 0.84 + rnd() * 0.16;
        x = rr * S.rx * Math.sign(c0) * Math.pow(Math.abs(c0), 2 / S.n);
        y = rr * S.ry * Math.sign(s0) * Math.pow(Math.abs(s0), 2 / S.n);
      } else {
        x = (rnd() * 2 - 1) * S.rx; y = (rnd() * 2 - 1) * S.ry;
      }
      ux = x / S.rx; uy = y / S.ry;
      rr = Math.pow(Math.pow(Math.abs(ux), S.n) + Math.pow(Math.abs(uy), S.n), 1 / S.n);
      if (rr > 1) continue;
      list.push([x, y, ux, uy, rr, rnd(), rnd(), rnd(), rnd(), rnd()]);
    }
    list.sort(function (p, q) { return (q[4] - q[3] * 0.12) - (p[4] - p[3] * 0.12); });
    ctx.lineCap = 'round';
    for (var i = 0; i < list.length; i++) {
      var P0 = list[i]; x = P0[0]; y = P0[1]; ux = P0[2]; uy = P0[3]; rr = P0[4];
      var gx = Math.sign(ux) * Math.pow(Math.abs(ux), S.n - 1) / S.rx, gy = Math.sign(uy) * Math.pow(Math.abs(uy), S.n - 1) / S.ry;
      var gl = Math.hypot(gx, gy) || 1; gx /= gl; gy /= gl;
      var ol = Math.hypot(ux, uy) || 1, blend = Math.min(1, rr * 2.2);
      var dx = gx * blend + (ux / ol) * (1 - blend), dy = gy * blend + (uy / ol) * (1 - blend) + S.g * (0.4 + rr * 0.6);
      var ang = Math.atan2(dy, dx) + (P0[5] - 0.5) * 0.9 * (1 - rr * 0.35);
      var len = (1.4 + S.len * Math.pow(rr, 1.5)) * (0.65 + P0[6] * 0.7);
      var ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
      var bend = (P0[7] - 0.5) * len * 0.55;
      var cx = (x + ex) / 2 - Math.sin(ang) * bend, cy = (y + ey) / 2 + Math.cos(ang) * bend;
      var t = 0.68 - 0.27 * (ux * 0.5 + uy * 0.85) - 0.34 * Math.pow(rr, 6) + (P0[8] - 0.5) * 0.2;
      ctx.lineWidth = 0.38 + P0[9] * 0.3;
      ctx.strokeStyle = shade(pal, t - 0.1);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
      // lighter tip catches the light
      var mx = 0.3 * 0.3 * x + 2 * 0.3 * 0.7 * cx + 0.49 * ex, my = 0.09 * y + 0.42 * cy + 0.49 * ey;
      ctx.lineWidth *= 0.8;
      ctx.strokeStyle = shade(pal, t + 0.14);
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo((cx + ex) / 2, (cy + ey) / 2, ex, ey); ctx.stroke();
    }
    // Soft key light and a little shade at the bottom, only on the fur itself.
    ctx.globalCompositeOperation = 'source-atop';
    var R = Math.max(S.rx, S.ry) + S.m;
    var hl = ctx.createRadialGradient(-S.rx * 0.45, -S.ry * 0.55, 0, -S.rx * 0.45, -S.ry * 0.55, R);
    hl.addColorStop(0, 'rgba(255,250,240,.28)'); hl.addColorStop(1, 'rgba(255,250,240,0)');
    ctx.fillStyle = hl; ctx.fillRect(-R, -R, R * 2, R * 2);
    var lo = ctx.createLinearGradient(0, -S.ry, 0, S.ry + S.m);
    lo.addColorStop(0.55, 'rgba(60,36,14,0)'); lo.addColorStop(1, 'rgba(60,36,14,.28)');
    ctx.fillStyle = lo; ctx.fillRect(-R, -R, R * 2, R * 2);
    try { return cv.toDataURL('image/png'); } catch (e) { return null; }
  }
  function furURL(key, pal, scale) {
    var id = key + '|' + pal.join('|') + '|' + scale;
    if (!(id in FUR_CACHE)) { try { FUR_CACHE[id] = paintFur(key, pal, scale); } catch (e) { FUR_CACHE[id] = null; } }
    return FUR_CACHE[id];
  }
  function furPart(key, cx, cy, rot, fill) {
    var S = SHAPES[key], w = (S.rx + S.m) * 2, h = (S.ry + S.m) * 2;
    return '<g transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')">' +
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + S.rx + '" ry="' + S.ry + '" fill="' + fill + '"/>' +
      '<image class="fur" data-k="' + key + '" x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"/></g>';
  }
  function bodyPath() {
    var S = SHAPES.body, d = '';
    for (var k = 0; k < 72; k++) {
      var a = k / 72 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      d += (k ? 'L' : 'M') + (S.cx + S.rx * Math.sign(c) * Math.pow(Math.abs(c), 2 / S.n)).toFixed(2) + ' ' + (S.cy + S.ry * Math.sign(s) * Math.pow(Math.abs(s), 2 / S.n)).toFixed(2);
    }
    return d + 'Z';
  }
  var BODY = bodyPath();

  function svgMarkup(u) {
    var ink = 'var(--fm-ink)', mouth = '#2a1712';
    var fur = 'url(#b' + u + ')', B = SHAPES.body, bw = (B.rx + B.m) * 2, bh = (B.ry + B.m) * 2;
    function eye(cx, id) {
      return '<g class="lid">' +
        '<circle cx="' + cx + '" cy="64" r="10.2" fill="url(#e' + u + ')"/>' +
        '<g clip-path="url(#c' + u + id + ')"><g class="pupil">' +
          '<circle cx="' + cx + '" cy="65" r="6.3" fill="url(#i' + u + ')"/>' +
          '<circle cx="' + cx + '" cy="65" r="3.3" fill="#0b0b0e"/>' +
          '<circle cx="' + (cx + 2.4) + '" cy="62.2" r="2.1" fill="#fff"/>' +
          '<circle cx="' + (cx - 2.2) + '" cy="67.6" r=".95" fill="#fff" opacity=".75"/>' +
        '</g></g>' +
        '<circle cx="' + cx + '" cy="64" r="10.2" fill="none" stroke="rgba(70,44,20,.28)" stroke-width=".7"/>' +
        '<ellipse cx="' + (cx - 3.4) + '" cy="58.6" rx="3.6" ry="2" fill="#fff" opacity=".7" transform="rotate(-28 ' + (cx - 3.4) + ' 58.6)"/>' +
        '</g>';
    }
    return '' +
      '<svg viewBox="-10 -4 140 136" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<radialGradient id="b' + u + '" cx=".42" cy=".3" r=".8"><stop offset="0" style="stop-color:var(--fm-fur-hi)"/><stop offset=".5" style="stop-color:var(--fm-fur)"/><stop offset="1" style="stop-color:var(--fm-fur-lo)"/></radialGradient>' +
      '<radialGradient id="e' + u + '" cx=".4" cy=".34" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f3efe8"/><stop offset="1" stop-color="#cfc5b6"/></radialGradient>' +
      '<radialGradient id="i' + u + '" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#7a5a3c"/><stop offset=".6" stop-color="#3d2a1c"/><stop offset="1" stop-color="#170f0a"/></radialGradient>' +
      '<radialGradient id="k' + u + '"><stop offset=".55" stop-color="#5a3a1c" stop-opacity=".45"/><stop offset="1" stop-color="#5a3a1c" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="h' + u + '"><stop offset="0" style="stop-color:var(--fm-cheek)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--fm-cheek)" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="c' + u + 'a"><circle cx="47" cy="64" r="10.2"/></clipPath>' +
      '<clipPath id="c' + u + 'b"><circle cx="73" cy="64" r="10.2"/></clipPath>' +
      '</defs>' +
      '<ellipse class="shadow" cx="60" cy="127" rx="33" ry="5" fill="var(--fm-ink)" opacity=".18"/>' +
      '<circle class="ring" cx="60" cy="76" r="58" fill="none" stroke="var(--fm-accent)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="46 320"/>' +
      '<g class="float"><g class="tilt">' +
        '<g class="bodyg">' +
          '<g class="crown"><g class="ear l">' + furPart('ear', 30, 40, -22, fur) + '</g><g class="ear r">' + furPart('ear', 90, 40, 22, fur) + '</g></g>' +
          '<path d="' + BODY + '" fill="' + fur + '"/>' +
          '<image class="fur body" data-k="body" x="' + (B.cx - bw / 2) + '" y="' + (B.cy - bh / 2) + '" width="' + bw + '" height="' + bh + '" preserveAspectRatio="none"/>' +
          '<ellipse cx="47" cy="65" rx="15" ry="14" fill="url(#k' + u + ')"/>' +
          '<ellipse cx="73" cy="65" rx="15" ry="14" fill="url(#k' + u + ')"/>' +
          '<g class="face">' +
            '<g class="eyes">' + eye(47, 'a') + eye(73, 'b') + '</g>' +
            '<path class="e-happy" d="M37.5 66q9.5-11 19 0M63.5 66q9.5-11 19 0" stroke="' + ink + '" stroke-width="3.4" stroke-linecap="round" fill="none"/>' +
            '<path class="e-wince" d="M39 58l14 6.5-14 6.5M81 58l-14 6.5 14 6.5" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
            '<path class="e-closed" d="M37.5 64q9.5 7 19 0M63.5 64q9.5 7 19 0" stroke="' + ink + '" stroke-width="3" stroke-linecap="round" fill="none"/>' +
            '<ellipse class="cheek" cx="35" cy="81" rx="7" ry="4.4" fill="url(#h' + u + ')"/>' +
            '<ellipse class="cheek" cx="85" cy="81" rx="7" ry="4.4" fill="url(#h' + u + ')"/>' +
            '<g class="mouths">' +
              '<path class="m m-smile" d="M53 86q7 6.5 14 0" stroke="' + mouth + '" stroke-width="2.8" stroke-linecap="round" fill="none"/>' +
              '<g class="m m-grin"><path d="M49.5 84.5h21q0 12.5-10.5 12.5t-10.5-12.5z" fill="' + mouth + '"/><ellipse cx="60" cy="94" rx="5.6" ry="2.6" fill="#d65a66"/><path d="M53 84.5l2.3 3.8 2.3-3.8zM62.4 84.5l2.3 3.8 2.3-3.8z" fill="#fff"/></g>' +
              '<ellipse class="m m-o" cx="60" cy="89" rx="3.6" ry="4.4" fill="' + mouth + '"/>' +
              '<path class="m m-flat" d="M55 88h10" stroke="' + mouth + '" stroke-width="2.6" stroke-linecap="round"/>' +
              '<path class="m m-frown" d="M53 91.5q7-6.5 14 0" stroke="' + mouth + '" stroke-width="2.8" stroke-linecap="round" fill="none"/>' +
            '</g>' +
          '</g>' +
        '</g>' +
        '<g class="hand l">' + furPart('hand', 19, 96, 14, fur) + '</g>' +
        '<g class="hand r">' + furPart('hand', 101, 96, -14, fur) + '</g>' +
      '</g></g>' +
      '<g class="zz" fill="var(--fm-ink)" font-family="Newsreader,Georgia,serif" font-style="italic"><text class="z1" x="100" y="40" font-size="14">z</text><text class="z2" x="111" y="27" font-size="10">z</text></g>' +
      '</svg>';
  }

  function pick(list, n) { return Array.isArray(list) ? list[(n || 0) % list.length] : list; }
  function isTextField(el) {
    if (!el || el.disabled || el.readOnly) return false;
    if (el.isContentEditable) return true;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName !== 'INPUT') return false;
    return /^(text|search|email|tel|url|password|number|)$/.test((el.getAttribute('type') || '').toLowerCase());
  }
  function isPrivate(el) {
    return !!el && (el.type === 'password' || el.hasAttribute('data-mascot-private') || el.autocomplete === 'one-time-code');
  }

  var measure = null;
  function textWidth(el) {
    try {
      measure = measure || document.createElement('canvas').getContext('2d');
      var cs = getComputedStyle(el);
      measure.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var v = el.type === 'password' ? '•'.repeat(el.value.length) : el.value;
      return measure.measureText(v).width;
    } catch (e) { return 0; }
  }

  class FarabiMascotElement extends HTMLElement {
    static get observedAttributes() { return ['lang', 'state', 'size']; }
  }

  var P = FarabiMascotElement.prototype;

  P.connectedCallback = function () {
    if (!this._built) this._build();
    this._start();
  };
  P.disconnectedCallback = function () { this._stop(); };
  P.attributeChangedCallback = function (name, old, val) {
    if (!this._built || old === val) return;
    if (name === 'lang') this._applyLang();
    if (name === 'size') { this._applySize(); if (this._built) this._paintFur(); }
    if (name === 'state' && val) this._setState(this._norm(val), true);
  };

  P._opt = function (key, fallback) {
    var o = this._options || {};
    if (o[key] !== undefined) return o[key];
    var a = this.getAttribute(key.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }));
    if (a === null) return fallback;
    if (a === 'false') return false;
    if (a === 'true' || a === '') return true;
    if (!isNaN(+a)) return +a;
    return a;
  };

  P._build = function () {
    this._built = true;
    this._u = 'fm' + (++uid);
    this._cur = { x: 0, y: 0 };
    this._timers = {};
    this._tip = 0;
    this._state = 'idle';
    this._base = 'idle';
    this._last = Date.now();
    this._handlers = [];
    var root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style>' +
      '<div class="fm" data-s="idle" part="root">' +
      '<div class="bubble" hidden part="bubble"><div class="txt" aria-hidden="true"></div><div class="acts"></div><button class="x" type="button">×</button></div>' +
      '<div class="sr" role="status" aria-live="polite"></div>' +
      '<button class="stage" type="button" part="mascot">' + svgMarkup(this._u) + '</button>' +
      '<div class="fx"></div></div>';
    this._fm = root.querySelector('.fm');
    this._stage = root.querySelector('.stage');
    this._svg = root.querySelector('svg');
    this._pupils = root.querySelectorAll('.pupil');
    this._face = root.querySelector('.face');
    this._tilt = root.querySelector('.tilt');
    this._bubble = root.querySelector('.bubble');
    this._txt = root.querySelector('.txt');
    this._acts = root.querySelector('.acts');
    this._live = root.querySelector('.sr');
    this._paintFur();
    this._fx = root.querySelector('.fx');
    var self = this;
    root.querySelector('.x').addEventListener('click', function (e) { e.stopPropagation(); self.hush(); });
    this._stage.addEventListener('click', function () { self._onClick(); });
    if (!this.hasAttribute('position') && this._opt('position')) this.setAttribute('position', this._opt('position'));
    this._applySize();
    this._applyLang();
    var st = this.getAttribute('state');
    if (st) this._setState(this._norm(st), true);
  };

  P._on = function (target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    this._handlers.push([target, type, fn, opts]);
  };

  P._start = function () {
    var self = this;
    if (this._running) return;
    this._running = true;
    this._mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    var applyRM = this._applyRM = function () { self._rm = self._forceRM !== undefined ? self._forceRM : (!!(self._mq && self._mq.matches) || self._opt('reducedMotion', false) === true); self._fm.classList.toggle('rm', self._rm); };
    applyRM();
    if (this._mq) this._on(this._mq, 'change', applyRM);

    if (this._opt('lang', 'auto') === 'auto' || !this.getAttribute('lang')) {
      this._mo = new MutationObserver(function () { self._applyLang(); });
      this._mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    }

    if (this._opt('follow', true)) {
      this._on(window, 'pointermove', function (e) { self._ptr = { x: e.clientX, y: e.clientY }; self._activity(); }, { passive: true });
      this._on(document, 'pointerleave', function () { self._ptr = null; });
    }
    if (this._opt('auto', true)) this._wire();
    if (this._opt('auto', true)) this._on(window, 'farabi:mascot', function (e) {
      var d = e.detail || {};
      if (d.react) self.react(d.react, d);
      if (d.say && !d.react) self.say(d.say, d);
      if (d.hush) self.hush();
    });
    this._on(document, 'visibilitychange', function () { if (!document.hidden) self._loop(); });

    this._blink();
    this._loop();
    this._sleepTimer = setInterval(function () { self._checkSleep(); }, 1000);

    var greeting = this._options && this._options.greeting !== undefined ? this._options.greeting : this._opt('greeting', false);
    if (greeting && !this.hasAttribute('state')) {
      var key = 'farabi-mascot-greeted';
      var seen = false;
      try { seen = sessionStorage.getItem(key) === '1'; sessionStorage.setItem(key, '1'); } catch (e) { /* storage blocked */ }
      if (!seen) this._timers.greet = setTimeout(function () { var g = typeof greeting === 'function' ? greeting(self._lang) : typeof greeting === 'string' ? greeting : self._p().greet;
        self.react('wave', { say: g }); }, 700);
    }
  };

  P._stop = function () {
    this._running = false;
    cancelAnimationFrame(this._raf);
    clearInterval(this._sleepTimer);
    for (var k in this._timers) clearTimeout(this._timers[k]);
    this._handlers.forEach(function (h) { h[0].removeEventListener(h[1], h[2], h[3]); });
    this._handlers = [];
    if (this._mo) this._mo.disconnect();
  };

  P._wire = function () {
    var self = this;
    var inside = function (e) { return e.composedPath && e.composedPath().indexOf(self) > -1; };
    var hoverSel = 'button,a[href],[role=button],select,summary,[data-mascot-curious]';

    this._on(document, 'focusin', function (e) {
      if (inside(e)) return;
      var el = e.target;
      self._activity();
      var hint = el.closest && el.closest('[data-mascot-hint]');
      if (hint) self._hint(hint, 0);
      if (!isTextField(el)) return;
      self._field = el;
      if (isPrivate(el)) {
        self._base = 'shy';
        self._setState('shy');
        if (!el._fmShy) { el._fmShy = 1; if (!hint) self.say(pick(self._p().shy), { kind: 'auto', duration: 2600 }); }
      } else {
        self._base = 'typing';
        if (!TIMED[self._state] && self._state !== 'loading') self._setState('typing');
      }
    }, true);

    this._on(document, 'focusout', function () {
      setTimeout(function () {
        var a = document.activeElement;
        if (isTextField(a)) return;
        self._field = null;
        if (self._base === 'typing' || self._base === 'shy') {
          self._base = 'idle';
          if (self._state === 'typing' || self._state === 'shy') self._setState('idle');
        }
      }, 0);
    }, true);

    this._on(document, 'input', function (e) {
      if (inside(e)) return;
      self._activity();
      if (self._state === 'typing' && !self._rm) {
        self._fm.classList.remove('nod');
        void self._fm.offsetWidth;
        self._fm.classList.add('nod');
        clearTimeout(self._timers.nod);
        self._timers.nod = setTimeout(function () { self._fm.classList.remove('nod'); }, 220);
      }
    }, true);

    this._on(document, 'keydown', function () { self._activity(); }, true);
    this._on(window, 'scroll', function () { self._activity(); }, { passive: true, capture: true });

    this._on(document, 'mouseover', function (e) {
      if (inside(e)) return;
      var t = e.target;
      var hint = t.closest && t.closest('[data-mascot-hint]');
      if (hint && hint !== self._hintEl) self._hint(hint, 450);
      if (self._state === 'idle' && t.closest && t.closest(hoverSel)) self._setState('curious');
    }, true);

    this._on(document, 'mouseout', function (e) {
      if (inside(e)) return;
      var t = e.target, to = e.relatedTarget;
      if (self._hintEl && t.closest && t.closest('[data-mascot-hint]') === self._hintEl && !(to && self._hintEl.contains(to))) {
        clearTimeout(self._timers.hint);
        var el = self._hintEl;
        self._timers.hintOff = setTimeout(function () {
          if (self._hintEl === el && document.activeElement !== el && !el.contains(document.activeElement)) { self._hintEl = null; if (self._kind === 'hint') self.hush(); }
        }, 900);
      }
      if (self._state === 'curious' && t.closest && t.closest(hoverSel) && !(to && to.closest && to.closest(hoverSel))) self._setState(self._base);
    }, true);

    this._on(document, 'click', function (e) {
      if (inside(e)) return;
      var r = e.target.closest && e.target.closest('[data-mascot-react]');
      if (r) self.react(r.getAttribute('data-mascot-react'), { say: r.getAttribute('data-mascot-say') || false });
    }, true);

    this._on(window, 'hashchange', function () { self.react('curious', { duration: 900 }); });
    this._on(window, 'popstate', function () { self.react('curious', { duration: 900 }); });
  };

  P._hint = function (el, delay) {
    var self = this;
    clearTimeout(this._timers.hint);
    clearTimeout(this._timers.hintOff);
    this._timers.hint = setTimeout(function () {
      var text = el.getAttribute('data-mascot-hint');
      if (!text) return;
      self._hintEl = el;
      self.lookAt(el, 1400);
      self.say(text, { kind: 'hint', duration: 0 });
    }, delay);
  };

  P._p = function () { return PHRASES[this._lang] || PHRASES.en; };

  P._applyLang = function () {
    var want = this.getAttribute('lang') || (this._options && this._options.lang) || 'auto';
    var docLang = (document.documentElement.lang || 'en').toLowerCase();
    var lang = want === 'auto' ? (docLang.indexOf('ar') === 0 ? 'ar' : 'en') : (String(want).indexOf('ar') === 0 ? 'ar' : 'en');
    var dir = lang === 'ar' ? 'rtl' : (want === 'auto' ? (document.documentElement.dir || 'ltr') : 'ltr');
    this._lang = lang;
    this.setAttribute('data-lang', lang);
    this.setAttribute('data-dir', dir);
    this.style.direction = dir;
    this._stage.setAttribute('aria-label', (this._options && this._options.label) || this._p().label);
    this.shadowRoot.querySelector('.x').setAttribute('aria-label', this._p().close);
  };

  P._paintFur = function () {
    var self = this;
    clearTimeout(this._furT);
    this._furT = setTimeout(function () {
      if (!self.isConnected || !self.shadowRoot) return;
      var cs = getComputedStyle(self);
      var pal = ['--fm-fur-edge', '--fm-fur-lo', '--fm-fur', '--fm-fur-hi'].map(function (v, i) {
        return hexRGB(cs.getPropertyValue(v)) || [[142, 96, 52], [207, 159, 100], [240, 214, 168], [255, 246, 228]][i];
      });
      var px = (self.getBoundingClientRect().width || 112) * (window.devicePixelRatio || 1);
      var scale = Math.max(2.5, Math.min(7, Math.ceil(px / 140 * 1.2 * 2) / 2));
      var imgs = self.shadowRoot.querySelectorAll('image.fur');
      for (var i = 0; i < imgs.length; i++) {
        var url = furURL(imgs[i].getAttribute('data-k'), pal, scale);
        if (url) imgs[i].setAttribute('href', url);
      }
    }, 40);
  };

  P._applySize = function () {
    var s = this.getAttribute('size') || (this._options && this._options.size);
    if (s) this.style.setProperty('--fm-size', (/^\d+$/.test(String(s)) ? s + 'px' : s));
  };

  P._norm = function (s) {
    s = String(s || 'idle').toLowerCase();
    s = ALIAS[s] || s;
    return STATES.indexOf(s) > -1 ? s : 'idle';
  };

  P._setState = function (s, still) {
    if (s === this._state && !TIMED[s]) return;
    var prev = this._state;
    this._state = s;
    if (still) this._base = s;
    this._fm.setAttribute('data-s', 'idle');
    void this._fm.offsetWidth; // restart one-shot animations
    this._fm.setAttribute('data-s', s);
    this.dispatchEvent(new CustomEvent('mascot:state', { detail: { state: s, previous: prev } }));
  };

  P._activity = function () {
    this._last = Date.now();
    if (this._state === 'sleep' && !this.hasAttribute('state')) {
      var self = this;
      this._setState(this._base === 'sleep' ? 'idle' : this._base);
      if (this._base === 'sleep') this._base = 'idle';
      this._fm.classList.add('wake');
      clearTimeout(this._timers.wake);
      this._timers.wake = setTimeout(function () { self._fm.classList.remove('wake'); }, 1150);
    }
  };

  P._checkSleep = function () {
    var after = this._opt('sleepAfter', 60000);
    if (!after || this.hasAttribute('state')) return;
    if (this._state === 'idle' && this._base === 'idle' && Date.now() - this._last > after && this._bubble.hidden) this._setState('sleep');
  };

  P._blink = function () {
    var self = this;
    var next = 2400 + Math.random() * 3800;
    this._timers.blink = setTimeout(function () {
      if (!self._running) return;
      var open = ['shy', 'sleep', 'success', 'celebrate', 'error'].indexOf(self._state) === -1;
      if (open) {
        self._fm.classList.add('blink');
        setTimeout(function () { self._fm.classList.remove('blink'); }, 120);
        if (Math.random() < 0.2) setTimeout(function () { self._fm.classList.add('blink'); setTimeout(function () { self._fm.classList.remove('blink'); }, 110); }, 260);
      }
      self._blink();
    }, next);
  };

  P._lookPoint = function () {
    var now = Date.now();
    if (this._look && this._look.until > now) return this._look.p();
    if (this._state === 'typing' && this._field && document.activeElement === this._field) {
      var el = this._field, r = el.getBoundingClientRect();
      if (el.tagName === 'INPUT') {
        var cs = getComputedStyle(el), rtl = cs.direction === 'rtl';
        var pad = parseFloat(rtl ? cs.paddingRight : cs.paddingLeft) || 0;
        var w = Math.min(textWidth(el), r.width - pad * 2);
        return { x: rtl ? r.right - pad - w : r.left + pad + w, y: r.top + r.height / 2 };
      }
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return this._ptr;
  };

  P._loop = function () {
    var self = this;
    cancelAnimationFrame(this._raf);
    var tick = function (t) {
      if (!self._running || document.hidden) return;
      var s = self._state, tx = 0, ty = 0;
      if (s === 'loading') { tx = Math.sin(t / 420) * 2.6; ty = -3.8; }
      else if (s !== 'sleep' && s !== 'shy' && self._opt('follow', true)) {
        var p = self._lookPoint();
        if (p) {
          var r = self._svg.getBoundingClientRect();
          if (r.width) {
            var k = r.width / 140, cx = r.left + 70 * k, cy = r.top + 76 * k;
            var dx = p.x - cx, dy = p.y - cy;
            tx = 4.2 * dx / (Math.abs(dx) + 140);
            ty = 4.6 * dy / (Math.abs(dy) + 140);
          }
        }
      }
      var c = self._cur, f = self._rm ? 1 : 0.16;
      var nx = c.x + (tx - c.x) * f, ny = c.y + (ty - c.y) * f;
      if (Math.abs(nx - c.x) > 0.005 || Math.abs(ny - c.y) > 0.005 || !self._drawn) {
        c.x = nx; c.y = ny; self._drawn = true;
        var pt = 'translate(' + nx.toFixed(2) + ' ' + ny.toFixed(2) + ')';
        self._pupils[0].setAttribute('transform', pt);
        self._pupils[1].setAttribute('transform', pt);
        self._face.setAttribute('transform', 'translate(' + (nx * 0.45).toFixed(2) + ' ' + (ny * 0.35).toFixed(2) + ')');
        self._tilt.style.transform = self._rm ? '' : 'rotate(' + (nx * 1.1).toFixed(2) + 'deg)';
      }
      self._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  };

  P._onClick = function () {
    this._activity();
    this.dispatchEvent(new CustomEvent('mascot:click', { bubbles: true, composed: true }));
    if (!this._bubble.hidden) { this.hush(); return; }
    var tips = (this._options && this._options.tips) || this._p().tips;
    if (typeof tips === 'function') tips = tips(this._lang);
    if (!tips || !tips.length) { this.react('wave'); return; }
    this.react('curious', { duration: 1400 });
    this.say(tips[this._tip++ % tips.length], { kind: 'tip' });
  };

  P._burst = function (n, spread) {
    if (this._rm) return;
    var colors = ['var(--fm-accent)', '#e8a317', 'var(--fm-good)', 'var(--fm-ink)', '#ead9bc'];
    for (var i = 0; i < n; i++) {
      var el = document.createElement('i');
      var plus = Math.random() < 0.55;
      if (plus) { el.className = 'p'; el.style.setProperty('--c', colors[i % colors.length]); }
      else { el.style.background = colors[i % colors.length]; el.style.borderRadius = '50%'; el.style.transform = 'scale(.7)'; }
      this._fx.appendChild(el);
      var a = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 1.3;
      var d = spread * (0.6 + Math.random() * 0.6);
      var x = Math.cos(a) * d, y = Math.sin(a) * d;
      var anim = el.animate([
        { transform: 'translate(0,0) rotate(0deg) scale(.4)', opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + (Math.random() * 360) + 'deg) scale(1)', opacity: 1, offset: 0.7 },
        { transform: 'translate(' + x * 1.1 + 'px,' + (y + 26) + 'px) rotate(' + (Math.random() * 540) + 'deg) scale(.8)', opacity: 0 }
      ], { duration: 1000 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.3,1)' });
      anim.onfinish = (function (node) { return function () { node.remove(); }; })(el);
    }
  };

  /* ---------- public API ---------- */

  P.react = function (state, opts) {
    opts = opts || {};
    var s = this._norm(state), self = this;
    clearTimeout(this._timers.back);
    if (this.hasAttribute('state')) this.removeAttribute('state');
    if (s === 'idle') this._base = this._field ? (isPrivate(this._field) ? 'shy' : 'typing') : 'idle';
    else if (!TIMED[s] && s !== 'curious') this._base = s;
    this._setState(s === 'idle' ? this._base : s);
    this._last = Date.now();
    var dur = opts.duration || TIMED[s] || (s === 'curious' ? 1600 : 0);
    if (dur) this._timers.back = setTimeout(function () {
      if (self._base === s) self._base = 'idle';
      self._setState(self._base);
    }, dur);
    if (s === 'celebrate') this._burst(22, 95);
    if (s === 'success') this._burst(8, 60);
    if (opts.say) {
      var text = opts.say === true ? pick(this._p()[s], Math.floor(Math.random() * 3)) : opts.say;
      if (text) this.say(text, { tone: s === 'error' ? 'error' : s === 'success' || s === 'celebrate' ? 'success' : undefined, duration: opts.sayDuration, actions: opts.actions });
    }
    return this;
  };

  P.say = function (text, opts) {
    opts = opts || {};
    var self = this;
    text = String(text == null ? '' : text);
    if (!text) return this.hush();
    clearTimeout(this._timers.say);
    clearInterval(this._timers.type);
    this._kind = opts.kind || 'say';
    this._bubble.hidden = false;
    this._bubble.setAttribute('data-tone', opts.tone || '');
    this._bubble.style.animation = 'none';
    void this._bubble.offsetWidth;
    this._bubble.style.animation = '';
    this._acts.textContent = '';
    (opts.actions || []).forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = a.label;
      b.addEventListener('click', function (e) { e.stopPropagation(); if (a.onClick) a.onClick(self); if (a.close !== false) self.hush(); });
      self._acts.appendChild(b);
    });
    this._live.textContent = text;
    if (this._rm || text.length > 220) {
      this._txt.textContent = text;
    } else {
      var i = 0, step = Math.max(1, Math.round(text.length / 40));
      this._txt.textContent = '';
      this._fm.classList.add('talk');
      this._timers.type = setInterval(function () {
        i = Math.min(text.length, i + step);
        self._txt.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(self._timers.type); self._fm.classList.remove('talk'); }
      }, 22);
    }
    var dur = opts.duration;
    if (dur === undefined) dur = (opts.actions && opts.actions.length) ? 0 : Math.max(3200, text.length * 65);
    if (dur) this._timers.say = setTimeout(function () { self.hush(); }, dur);
    this.dispatchEvent(new CustomEvent('mascot:say', { detail: { text: text } }));
    return this;
  };

  P.hush = function () {
    clearTimeout(this._timers.say);
    clearInterval(this._timers.type);
    this._fm.classList.remove('talk');
    this._bubble.hidden = true;
    this._kind = null;
    return this;
  };

  P.track = function (promise, msgs) {
    msgs = msgs || {};
    var self = this;
    this.react('loading');
    if (msgs.loading !== false) this.say(msgs.loading || pick(this._p().loading), { duration: 0, kind: 'track' });
    return Promise.resolve(promise).then(function (v) {
      self.react('idle');
      self.react(msgs.celebrate ? 'celebrate' : 'success', { say: msgs.success === undefined ? true : msgs.success });
      if (msgs.success === false) self.hush();
      return v;
    }, function (err) {
      self.react('idle');
      self.react('error', { say: msgs.error === undefined ? true : msgs.error });
      if (msgs.error === false) self.hush();
      throw err;
    });
  };

  P.lookAt = function (target, ms) {
    var fn;
    if (target && target.getBoundingClientRect) fn = function () { var r = target.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    else if (target && typeof target.x === 'number') fn = function () { return target; };
    else { this._look = null; return this; }
    this._look = { p: fn, until: Date.now() + (ms || 1600) };
    return this;
  };

  P.setReducedMotion = function (on) { this._forceRM = on === undefined ? undefined : !!on; if (this._applyRM) this._applyRM(); return this; };
  P.setLang = function (lang) { this.setAttribute('lang', lang); this._applyLang(); return this; };
  P.hide = function () { this.hush(); this.setAttribute('hidden', ''); return this; };
  P.show = function () { this.removeAttribute('hidden'); return this; };
  P.destroy = function () { this.remove(); };
  P.on = function (name, fn) { this.addEventListener('mascot:' + name, fn); return this; };
  Object.defineProperty(P, 'state', { get: function () { return this._state; } });

  customElements.define('farabi-mascot-v2', FarabiMascotElement);

  var API = window.FarabiMascotV2 = {
    version: '2.0.0',
    phrases: PHRASES,
    /**
     * mount(options) → the <farabi-mascot-v2> element.
     * options: lang ('auto'|'en'|'ar'), position ('bottom-end'|'bottom-start'|'inline'|'absolute'),
     * align ('start'|'end', which side the bubble opens to), size (px), container (element), auto (true), follow (true), greeting (false | true | text | fn(lang)),
     * sleepAfter (ms, 60000; 0 = never), tips (array or fn(lang)), label, reducedMotion.
     */
    mount: function (options) {
      options = options || {};
      var el = document.createElement('farabi-mascot-v2');
      el._options = options;
      if (options.position) el.setAttribute('position', options.position);
      if (options.align) el.setAttribute('align', options.align);
      if (options.lang && options.lang !== 'auto') el.setAttribute('lang', options.lang);
      (options.container || document.body).appendChild(el);
      return el;
    }
  };
  // Pages that load only v2 can keep calling FarabiMascot.mount().
  if (!window.FarabiMascot) window.FarabiMascot = API;
})();
