/* Christmas 2026 - slim seasonal strip on the RNS Construction and Jan Seva Point
   homepages, plus light snow on RNS (JSP already runs its own snow).

   - Adds one fixed strip at the top of the page and pushes the page down by the
     strip height, so nothing is covered and no existing element is restyled.
   - No existing text, link, form, price, keyword, schema or script is touched.
   - Runs only on the homepage of the two sites, only between 25 Dec 2026 00:00 IST
     and 1 Jan 2027 00:00 IST. Outside that window it does nothing, so the strip
     reverts by itself on 1 January.
   - Remove the <script> line (or delete this file) to take it down in one step. */
(function () {
  'use strict';
  var START = Date.parse('2026-12-25T00:00:00+05:30');
  var END = Date.parse('2027-01-01T00:00:00+05:30');
  var now = Date.now();
  if (!(now >= START && now < END)) return;

  var host = location.hostname;
  var SITE = /jansevapoint/.test(host) ? 'jsp' : (/rnsconstructionmohali/.test(host) ? 'rns' : null);
  if (!SITE) return;
  if (!/^\/(index\.html)?$/.test(location.pathname)) return;
  if (window.__xmas2026) return;

  var reduce = false;
  try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  var COPY = SITE === 'rns' ? 'Merry Christmas from RNS Construction' : 'Merry Christmas from Jan Seva Point';

  var CSS = [
    '#x26-bar{position:fixed;top:0;left:0;right:0;height:28px;z-index:9999;display:flex;align-items:center;justify-content:center;',
    'gap:9px;font:600 11px/1 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.16em;text-transform:uppercase;',
    'white-space:nowrap;overflow:hidden;pointer-events:none;text-decoration:none}',
    '#x26-bar .x26-star{font-size:9px;line-height:1;opacity:.85}',
    '#x26-bar.x26-rns{background:#0B1F33;color:#E8BC63;border-bottom:1px solid rgba(217,164,65,.45)}',
    '#x26-bar.x26-rns .x26-star{color:#D9A441}',
    '#x26-bar.x26-jsp{background:#FFFDF7;color:#9E2B24;border-bottom:1px solid rgba(200,144,44,.55)}',
    '#x26-bar.x26-jsp .x26-star{color:#C8902C}',
    '#x26-snow{position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:60;display:block}',
    '@media (max-width:700px){#x26-bar{font-size:10px;letter-spacing:.12em;gap:7px}}',
    /* the site sets header top with !important, so a class rule with !important wins */
    'header.x26-top{top:var(--x26-h)!important}',
    /* one restrained entrance for the hero headline: slides up into place once */
    '@keyframes x26-rise{from{opacity:0;transform:translate3d(0,16px,0)}to{opacity:1;transform:translate3d(0,0,0)}}',
    '.x26-rise{animation:x26-rise .7s cubic-bezier(.22,.61,.36,1) both;will-change:transform,opacity}',
    '@media (prefers-reduced-motion:reduce){.x26-rise{animation:none!important}}',
    /* greeting watermark inside the hero: translucent, behind the copy, slides in once */
    '#x26-mark{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1}',
    '#x26-mark.x26-mark-rns{z-index:1}',
    '#x26-mark span{position:absolute;left:0;right:0;top:50%;transform:translate(-105%,-50%);white-space:nowrap;text-align:center;',
    'font:400 clamp(46px,9vw,132px)/1 Georgia,"Times New Roman",serif;letter-spacing:.01em;color:rgba(255,255,255,.15);',
    'animation:x26-mark 9s cubic-bezier(.22,.3,.2,1) .4s forwards}',
    '#x26-mark.x26-mark-jsp span{color:rgba(255,255,255,.14)}',
    '@keyframes x26-mark{from{transform:translate(-105%,-50%)}to{transform:translate(0,-50%)}}',
    /* on phones the hero copy fills the middle, so the watermark sits smaller in the
       clearest band instead of behind the words: RNS below its buttons, JSP in the
       clear band two-thirds down */
    /* phones: the hero copy fills the middle, so the watermark sits smaller in the
       clear band above the headline instead of behind the words */
    '@media (max-width:700px){#x26-mark span{font-size:min(8.5vw,32px);color:rgba(255,255,255,.17)}',
    '#x26-mark.x26-mark-rns span{top:14%}',
    '#x26-mark.x26-mark-jsp span{top:4.5%}}',
    '@media (prefers-reduced-motion:reduce){#x26-mark{display:none!important}}',
    '@media (prefers-reduced-motion:reduce){#x26-snow{display:none!important}}'
  ].join('');

  /* a sticky header must sit below the strip instead of sliding under it.
     JSP renders its header with React after this script runs, so retry briefly. */
  function fixHeader(px) {
    var header = document.querySelector('header.header') || document.querySelector('header');
    if (!header) return false;
    var cs = getComputedStyle(header);
    if (cs.position !== 'sticky') return true;
    if (header.getAttribute('data-x26-top') === '1') return true;
    document.documentElement.style.setProperty('--x26-h', px + 'px');
    header.classList.add('x26-top');
    header.setAttribute('data-x26-top', '1');
    return true;
  }

  function push(px) {
    /* make room for the strip without changing any element's own styling:
       RNS moves the page down, JSP moves its announcement bar (the first thing on
       the page) so the strip sits above it */
    var b = document.body;
    if (SITE !== 'jsp') {
      var pad = (parseFloat(getComputedStyle(b).paddingTop) || 0);
      b.style.paddingTop = (pad + px) + 'px';
    }
    if (SITE === 'jsp') {
      var ticker = document.querySelector('.jsp-ticker');
      if (ticker) {
        var mt = (parseFloat(getComputedStyle(ticker).marginTop) || 0);
        ticker.style.marginTop = (mt + px) + 'px';
      }
    }
    if (!fixHeader(px)) {
      var tries = 0;
      var iv = setInterval(function () {
        if (fixHeader(px) || ++tries > 25) clearInterval(iv);
      }, 200);
    }
  }

  function strip() {
    var h = window.innerWidth < 700 ? 26 : 28;
    var d = document.createElement('div');
    d.id = 'x26-bar';
    d.className = SITE === 'rns' ? 'x26-rns' : 'x26-jsp';
    d.setAttribute('role', 'presentation');
    d.setAttribute('aria-hidden', 'true');
    var star = document.createElement('span');
    star.className = 'x26-star';
    star.textContent = '\u2726';
    d.appendChild(star);
    d.appendChild(document.createTextNode(COPY));
    var star2 = star.cloneNode(true);
    d.appendChild(star2);
    d.style.height = h + 'px';
    document.body.appendChild(d);
    push(h);
  }

  /* light snow, RNS only: small slow flakes, drawn only while the hero is on screen */
  function snow() {
    if (reduce) return;
    var c = document.createElement('canvas');
    c.id = 'x26-snow';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    if (!c.getContext) return;
    var ctx = c.getContext('2d'), dpr = 1, w = 0, h = 0, flakes = [], raf = 0, last = 0;
    var sprite = document.createElement('canvas');
    sprite.width = sprite.height = 24;
    var sc = sprite.getContext('2d');
    var gr = sc.createRadialGradient(12, 12, 0, 12, 12, 12);
    gr.addColorStop(0, 'rgba(255,255,255,.95)');
    gr.addColorStop(0.5, 'rgba(255,255,255,.7)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    sc.fillStyle = gr; sc.fillRect(0, 0, 24, 24);
    function size() {
      w = window.innerWidth; h = window.innerHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(10, Math.min(22, Math.round(w * h / 36000)));
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push({
        x: Math.random() * w, y: Math.random() * h,
        r: 1 + Math.random() * 1.7,
        v: 9 + Math.random() * 15,
        a: 0.38 + Math.random() * 0.4,
        p: Math.random() * Math.PI * 2,
        sw: 0.22 + Math.random() * 0.45
      });
    }
    function draw(t) {
      raf = requestAnimationFrame(draw);
      if (!last) last = t;
      var dt = (t - last) / 1000;
      if (dt < 0.048) return;
      dt = Math.min(dt, 0.06); last = t;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v * dt;
        f.p += dt * f.sw;
        var x = f.x + Math.sin(f.p) * 9;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        ctx.globalAlpha = f.a;
        var d2 = f.r * 4;
        ctx.drawImage(sprite, x - d2 / 2, f.y - d2 / 2, d2, d2);
      }
      ctx.globalAlpha = 1;
    }
    function start() { if (!raf) { last = 0; raf = requestAnimationFrame(draw); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    size();
    start();
    var hero = document.querySelector('.hero');
    if (hero && window.IntersectionObserver) {
      try {
        new IntersectionObserver(function (es) {
          document.hidden ? stop() : (es[0].isIntersecting ? start() : stop());
        }, { threshold: 0 }).observe(hero);
      } catch (e) {}
    }
    var rt = null;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }

  /* hero headline: slides up and fades in once as the page opens. transform and
     opacity only, so nothing reflows; skipped entirely for reduced motion.
     JSP renders its headline with React after this script runs, so retry briefly. */
  function heroIn() {
    if (reduce) return;
    var tries = 0;
    function apply() {
      var h = document.querySelector('.hero h1');
      if (!h) return false;
      if (h.getAttribute('data-x26-rise') === '1') return true;
      h.setAttribute('data-x26-rise', '1');
      h.classList.add('x26-rise');
      setTimeout(function () {
        h.classList.remove('x26-rise');
        h.style.willChange = '';
      }, 1100);
      return true;
    }
    if (!apply()) {
      var iv = setInterval(function () {
        if (apply() || ++tries > 25) clearInterval(iv);
      }, 200);
    }
  }

  /* Christmas greeting as a watermark inside the hero: decorative, aria-hidden,
     behind the copy (negative z-index on JSP, z-index 1 under RNS's z-index 2 text
     column), clipped by its own box so it cannot create overflow, and it slides in
     once and settles. JSP renders its hero with React, so retry briefly. */
  function mark() {
    if (reduce) return;
    var tries = 0;
    function apply() {
      var hero = document.querySelector('.hero');
      if (!hero || !hero.getBoundingClientRect().height) return false;
      if (hero.getAttribute('data-x26-mark') === '1') return true;
      hero.setAttribute('data-x26-mark', '1');
      var w = document.createElement('div');
      w.id = 'x26-mark';
      w.className = SITE === 'rns' ? 'x26-mark-rns' : 'x26-mark-jsp';
      w.setAttribute('aria-hidden', 'true');
      var sp = document.createElement('span');
      sp.textContent = 'Merry Christmas';
      w.appendChild(sp);
      hero.appendChild(w);
      return true;
    }
    if (!apply()) {
      var iv = setInterval(function () {
        if (apply() || ++tries > 25) clearInterval(iv);
      }, 200);
    }
  }

  function go() {
    if (window.__xmas2026 || !document.body) return;
    window.__xmas2026 = true;
    try {
      var st = document.createElement('style');
      st.id = 'x26-style';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
      strip();
      if (SITE === 'rns') snow();
      heroIn();
      mark();
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
