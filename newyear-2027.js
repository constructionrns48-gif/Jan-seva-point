/* New Year 2027 - slim seasonal strip on the Jan Seva Point homepage.

   Same treatment as the JSP Christmas strip: one fixed cream band at the top with
   dark red uppercase lettering, the page pushed down by the band height, homepage
   only, and it removes itself after the window closes. No watermark, no snow.

   - Adds one strip and pushes the page down; no existing text, link, form, price,
     keyword, schema or script is touched.
   - Runs only on the JSP homepage, only between 1 Jan 2027 00:00 IST and
     4 Jan 2027 00:00 IST. Outside that window it does nothing, so the strip
     reverts by itself on 4 January.
   - Remove the <script> line (or delete this file) to take it down in one step. */
(function () {
  'use strict';
  var START = Date.parse('2027-01-01T00:00:00+05:30');
  var END = Date.parse('2027-01-04T00:00:00+05:30');
  var now = Date.now();
  var FORCE = window.__NY_FORCE || /[?&]ny=1\b/.test(location.search);
  if (!FORCE && !(now >= START && now < END)) return;

  if (!/jansevapoint/.test(location.hostname)) return;
  if (!FORCE && !/^\/(index\.html)?$/.test(location.pathname)) return;
  if (window.__ny2027) return;

  var COPY = 'Happy New Year from Jan Seva Point';

  var CSS = [
    '#ny27-bar{position:fixed;top:0;left:0;right:0;height:28px;z-index:9999;display:flex;align-items:center;justify-content:center;',
    'gap:9px;font:600 11px/1 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.16em;text-transform:uppercase;',
    'white-space:nowrap;overflow:hidden;pointer-events:none;text-decoration:none}',
    '#ny27-bar .ny27-star{font-size:9px;line-height:1;opacity:.85;color:#C8902C}',
    '#ny27-bar.ny27-jsp{background:#FFFDF7;color:#9E2B24;border-bottom:1px solid rgba(200,144,44,.55)}',
    '@media (max-width:700px){#ny27-bar{font-size:10px;letter-spacing:.12em;gap:7px}}',
    /* the site sets header top with !important, so a class rule with !important wins */
    'header.ny27-top{top:var(--ny27-h)!important}'
  ].join('');

  /* a sticky header must sit below the strip instead of sliding under it.
     JSP renders its header with React after this script runs, so retry briefly. */
  function fixHeader(px) {
    var header = document.querySelector('header.header') || document.querySelector('header');
    if (!header) return false;
    var cs = getComputedStyle(header);
    if (cs.position !== 'sticky') return true;
    if (header.getAttribute('data-ny27-top') === '1') return true;
    document.documentElement.style.setProperty('--ny27-h', px + 'px');
    header.classList.add('ny27-top');
    header.setAttribute('data-ny27-top', '1');
    return true;
  }

  function push(px) {
    var ticker = document.querySelector('.jsp-ticker');
    if (ticker) {
      var mt = (parseFloat(getComputedStyle(ticker).marginTop) || 0);
      ticker.style.marginTop = (mt + px) + 'px';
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
    d.id = 'ny27-bar';
    d.className = 'ny27-jsp';
    d.setAttribute('role', 'presentation');
    d.setAttribute('aria-hidden', 'true');
    var star = document.createElement('span');
    star.className = 'ny27-star';
    star.textContent = '\u2726';
    d.appendChild(star);
    d.appendChild(document.createTextNode(COPY));
    var star2 = star.cloneNode(true);
    d.appendChild(star2);
    d.style.height = h + 'px';
    document.body.appendChild(d);
    push(h);
  }

  /* preview mode only: the Christmas strip is still running today, so hide it and
     its spacing while the New Year strip is being reviewed */
  function clearXmas() {
    if (!FORCE) return;
    var xb = document.getElementById('x26-bar');
    if (xb && xb.parentNode) xb.parentNode.removeChild(xb);
    var xs = document.getElementById('x26-style');
    if (xs && xs.parentNode) xs.parentNode.removeChild(xs);
    var tick = document.querySelector('.jsp-ticker');
    if (tick) tick.style.marginTop = '';
    var hd = document.querySelector('header');
    if (hd) { hd.classList.remove('x26-top'); hd.removeAttribute('data-x26-top'); }
  }

  function go() {
    if (window.__ny2027 || !document.body) return;
    window.__ny2027 = true;
    try {
      var st = document.createElement('style');
      st.id = 'ny27-style';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
      clearXmas();
      strip();
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
