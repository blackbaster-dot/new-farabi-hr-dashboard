/*!
 * Fluffy · Farabi HR dashboard companion · v1.0
 * One file, no dependencies. Works in any page or framework.
 *
 *   <script src="farabi-mascot.js" defer></script>
 *   <farabi-mascot></farabi-mascot>                 // docked bottom corner
 *   const fluffy = FarabiMascot.mount({ lang: 'auto' });
 *   fluffy.react('success', { say: true });
 *   fluffy.say('Your report is ready.');
 *   fluffy.track(submitRequest(), { loading: 'Sending…', success: 'Request sent.' });
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.customElements) return;
  if (customElements.get('farabi-mascot')) return;

  var uid = 0;

  var PHRASES = {
    en: {
      label: 'Fluffy, your Farabi HR assistant',
      greet: "Marhaban! I'm Fluffy. I'll keep you company while you work.",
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
      label: 'فلفي، مساعدك في الفارابي للموارد البشرية',
      greet: 'مرحباً! أنا فلفي. سأرافقك أثناء عملك.',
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
    ':host{--fm-fur-hi:#ffffff;--fm-fur:#f8f0e3;--fm-fur-lo:#e9d9bf;--fm-fur-edge:#dcc7a5;--fm-ink:#14161c;',
    '--fm-accent:#c8102e;--fm-cheek:#e0475d;--fm-good:#0f8a7a;--fm-bad:#b42318;',
    '--fm-btn-hi:#4a4a52;--fm-btn:#1b1b20;--fm-btn-lo:#0d0d11;',
    '--fm-bubble:#ffffff;--fm-bubble-ink:#14161c;--fm-line:#e8e5df;--fm-muted:#6b7280;--fm-size:96px;--fm-gap:20px;--fm-z:9000;',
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
    '.e-happy,.e-wince,.e-closed,.m,.zz,.ring,.dot-ok{opacity:0;transition:opacity .2s}',
    '[data-s=success] .dot-ok,[data-s=celebrate] .dot-ok{opacity:1}',
    '.float{filter:drop-shadow(0 8px 12px rgb(60 44 20/.13))}',
    '.pin{animation:fm-pin 4.2s ease-in-out infinite}@keyframes fm-pin{50%{transform:rotate(-6deg)}}',
    '.m-smile{opacity:1}.lid{transition:transform .08s ease,opacity .12s}',
    '.eyes{transition:transform .25s cubic-bezier(.3,.8,.3,1.3)}.cheek{transition:opacity .3s}',
    '.hand{transition:transform .45s cubic-bezier(.3,.8,.3,1.2)}',
    '.blink .lid{transform:scaleY(.08)}',
    /* idle motion */
    '.float{animation:fm-bob 4.2s ease-in-out infinite}',
    '.bodyg{animation:fm-breathe 4.2s ease-in-out infinite}',
    '.shadow{animation:fm-shad 4.2s ease-in-out infinite}',
    '.crown{animation:fm-tuft 4.2s ease-in-out infinite;transform-origin:50% 100%}'
    + '@keyframes fm-tuft{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}}',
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
    '[data-s=shy] .hand.l{transform:translate(30px,-18px) scale(1.45)}',
    '[data-s=shy] .hand.r{transform:translate(-30px,-18px) scale(1.45)}',
    /* loading */
    '[data-s=loading] .ring{opacity:.5;animation:fm-spin 1.15s linear infinite}',
    '[data-s=loading] .crown{animation:fm-tuft .8s ease-in-out infinite}',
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
    '[data-s=celebrate] .hand.l{transform:translate(-3px,-22px)}[data-s=celebrate] .hand.r{transform:translate(3px,-22px)}',
    '@keyframes fm-jump{0%,100%{transform:translateY(0)}25%{transform:translateY(-24px) rotate(-5deg)}50%{transform:translateY(0)}75%{transform:translateY(-15px) rotate(5deg)}}',
    /* error */
    '[data-s=error] .lid{opacity:0}[data-s=error] .e-wince{opacity:1}',
    '[data-s=error] .m-smile{opacity:0}[data-s=error] .m-frown{opacity:1}',
    '[data-s=error] .float{animation:fm-shake .5s ease-in-out 1}',
    '[data-s=error] .bodyg{animation:none;transform:scale(1.03,.96)}',
    '[data-s=error] .crown{animation:none;transform:rotate(-12deg) scale(.92)}',
    '[data-s=error] .hand{animation:none}[data-s=error] .hand.l{transform:translate(4px,4px)}[data-s=error] .hand.r{transform:translate(-4px,4px)}',
    '@keyframes fm-shake{20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}',
    /* wave */
    '[data-s=wave] .m-smile{opacity:0}[data-s=wave] .m-grin{opacity:1}',
    '[data-s=wave] .hand.r{animation:fm-wave .46s ease-in-out 4}',
    '@keyframes fm-wave{0%,100%{transform:translate(3px,-24px)}50%{transform:translate(11px,-19px)}}',
    /* sleep */
    '[data-s=sleep] .lid{opacity:0}[data-s=sleep] .e-closed{opacity:1}',
    '[data-s=sleep] .m-smile{opacity:0}[data-s=sleep] .m-flat{opacity:1}',
    '[data-s=sleep] .float{animation:fm-bob 6.5s ease-in-out infinite}',
    '[data-s=sleep] .bodyg{animation:fm-breathe 6.5s ease-in-out infinite}',
    '[data-s=sleep] .crown{animation:none;transform:rotate(-16deg) translateY(2px)}',
    '[data-s=sleep] .zz{opacity:1}',
    '.zz text{animation:fm-z 2.6s ease-in infinite;opacity:0}.zz .z2{animation-delay:1.3s}',
    '@keyframes fm-z{0%{transform:translate(0,4px) scale(.6);opacity:0}30%{opacity:.7}100%{transform:translate(6px,-14px) scale(1.1);opacity:0}}',
    '.wake .float{animation:fm-hop .7s cubic-bezier(.3,.7,.4,1) 1}',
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

  // Soft scalloped outline: an ellipse with small outward puffs, so the body reads as fluff.
  function fluffPath(cx, cy, rx, ry, n, amp, phase) {
    var pts = [], k, a, d = '';
    for (k = 0; k < n; k++) {
      a = phase + k / n * Math.PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a]);
    }
    d = 'M' + pts[0][0].toFixed(2) + ' ' + pts[0][1].toFixed(2);
    for (k = 0; k < n; k++) {
      var p0 = pts[k], p1 = pts[(k + 1) % n];
      var am = (p0[2] + (k + 1 === n ? p1[2] + Math.PI * 2 : p1[2])) / 2;
      var bump = amp * (k % 3 === 1 ? 1.25 : k % 3 === 2 ? 0.85 : 1);
      var qx = cx + Math.cos(am) * (rx + bump * 2), qy = cy + Math.sin(am) * (ry + bump * 2);
      d += 'Q' + qx.toFixed(2) + ' ' + qy.toFixed(2) + ' ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2);
    }
    return d + 'Z';
  }
  var BODY = fluffPath(60, 78, 39, 37, 24, 2.1, -Math.PI / 2);
  var HALO = fluffPath(60, 78, 41, 39, 30, 1.8, -Math.PI / 2 + 0.1);
  var TUFT = 'M50 44q-4-9 4-11q1-7 8-6q6-5 10 2q7 1 5 9q4 6-3 8z';

  function svgMarkup(u) {
    var ink = 'var(--fm-ink)';
    var fur = 'url(#b' + u + ')';
    return '' +
      '<svg viewBox="-10 -4 140 136" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<radialGradient id="b' + u + '" cx=".42" cy=".3" r=".78"><stop offset="0" style="stop-color:var(--fm-fur-hi)"/><stop offset=".55" style="stop-color:var(--fm-fur)"/><stop offset="1" style="stop-color:var(--fm-fur-lo)"/></radialGradient>' +
      '<radialGradient id="h' + u + '" cx=".32" cy=".2" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="s' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#7a5a32" stop-opacity="0"/><stop offset="1" stop-color="#7a5a32" stop-opacity=".16"/></linearGradient>' +
      '<filter id="f' + u + '" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<clipPath id="c' + u + 'a"><rect x="41" y="66" width="13" height="17" rx="6.5"/></clipPath>' +
      '<clipPath id="c' + u + 'b"><rect x="66" y="66" width="13" height="17" rx="6.5"/></clipPath>' +
      '</defs>' +
      '<ellipse class="shadow" cx="60" cy="123" rx="30" ry="4.5" fill="var(--fm-ink)" opacity=".13"/>' +
      '<circle class="ring" cx="60" cy="78" r="55" fill="none" stroke="var(--fm-accent)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="44 310"/>' +
      '<g class="float"><g class="tilt">' +
        '<g class="bodyg">' +
          '<g class="crown"><path d="' + TUFT + '" fill="' + fur + '" filter="url(#f' + u + ')"/></g>' +
          '<path d="' + HALO + '" fill="var(--fm-fur-edge)" opacity=".55" filter="url(#f' + u + ')"/>' +
          '<path d="' + BODY + '" fill="' + fur + '" filter="url(#f' + u + ')"/>' +
          '<path d="' + BODY + '" fill="url(#s' + u + ')"/>' +
          '<ellipse cx="47" cy="60" rx="20" ry="14" fill="url(#h' + u + ')"/>' +
          '<g class="face">' +
            '<g class="eyes">' +
              '<g class="lid"><rect x="41" y="66" width="13" height="17" rx="6.5" fill="' + ink + '"/><g clip-path="url(#c' + u + 'a)"><g class="pupil"><circle cx="49.2" cy="71.2" r="2.6" fill="#fff"/><circle cx="45.4" cy="77.6" r="1.1" fill="#fff" opacity=".7"/></g></g></g>' +
              '<g class="lid"><rect x="66" y="66" width="13" height="17" rx="6.5" fill="' + ink + '"/><g clip-path="url(#c' + u + 'b)"><g class="pupil"><circle cx="74.2" cy="71.2" r="2.6" fill="#fff"/><circle cx="70.4" cy="77.6" r="1.1" fill="#fff" opacity=".7"/></g></g></g>' +
            '</g>' +
            '<path class="e-happy" d="M41 77q6.5-9 13 0M66 77q6.5-9 13 0" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
            '<path class="e-wince" d="M42 69l10 6-10 6M78 69l-10 6 10 6" stroke="' + ink + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
            '<path class="e-closed" d="M41 75q6.5 5 13 0M66 75q6.5 5 13 0" stroke="' + ink + '" stroke-width="2.8" stroke-linecap="round" fill="none"/>' +
            '<ellipse class="cheek" cx="37" cy="88" rx="6" ry="3.4" fill="var(--fm-cheek)" opacity=".42"/>' +
            '<ellipse class="cheek" cx="83" cy="88" rx="6" ry="3.4" fill="var(--fm-cheek)" opacity=".42"/>' +
            '<g class="mouths">' +
              '<path class="m m-smile" d="M55 90q5 4.5 10 0" stroke="' + ink + '" stroke-width="2.5" stroke-linecap="round" fill="none"/>' +
              '<path class="m m-grin" d="M53.5 88.5h13q0 8.5-6.5 8.5t-6.5-8.5z" fill="' + ink + '"/>' +
              '<ellipse class="m m-o" cx="60" cy="92" rx="2.8" ry="3.4" fill="' + ink + '"/>' +
              '<path class="m m-flat" d="M56 91.5h8" stroke="' + ink + '" stroke-width="2.4" stroke-linecap="round"/>' +
              '<path class="m m-frown" d="M55 94q5-4.5 10 0" stroke="' + ink + '" stroke-width="2.5" stroke-linecap="round" fill="none"/>' +
            '</g>' +
          '</g>' +
          '<g class="pin"><circle cx="81" cy="103" r="5.6" fill="var(--fm-accent)"/><circle class="dot-ok" cx="81" cy="103" r="5.6" fill="var(--fm-good)"/><path d="M81 100.2v5.6M78.2 103h5.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="79.3" cy="101.2" r="1.3" fill="#fff" opacity=".35"/></g>' +
        '</g>' +
        '<g class="hand l"><circle cx="17" cy="92" r="8" fill="' + fur + '" filter="url(#f' + u + ')"/></g>' +
        '<g class="hand r"><circle cx="103" cy="92" r="8" fill="' + fur + '" filter="url(#f' + u + ')"/></g>' +
      '</g></g>' +
      '<g class="zz" fill="var(--fm-ink)" font-family="Newsreader,Georgia,serif" font-style="italic"><text class="z1" x="98" y="44" font-size="14">z</text><text class="z2" x="109" y="31" font-size="10">z</text></g>' +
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
    if (name === 'size') this._applySize();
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
      this._timers.wake = setTimeout(function () { self._fm.classList.remove('wake'); }, 750);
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

  customElements.define('farabi-mascot', FarabiMascotElement);

  window.FarabiMascot = {
    version: '1.0.0',
    phrases: PHRASES,
    /**
     * mount(options) → the <farabi-mascot> element.
     * options: lang ('auto'|'en'|'ar'), position ('bottom-end'|'bottom-start'|'inline'|'absolute'),
     * align ('start'|'end', which side the bubble opens to), size (px), container (element), auto (true), follow (true), greeting (false | true | text | fn(lang)),
     * sleepAfter (ms, 60000; 0 = never), tips (array or fn(lang)), label, reducedMotion.
     */
    mount: function (options) {
      options = options || {};
      var el = document.createElement('farabi-mascot');
      el._options = options;
      if (options.position) el.setAttribute('position', options.position);
      if (options.align) el.setAttribute('align', options.align);
      if (options.lang && options.lang !== 'auto') el.setAttribute('lang', options.lang);
      (options.container || document.body).appendChild(el);
      return el;
    }
  };
})();
