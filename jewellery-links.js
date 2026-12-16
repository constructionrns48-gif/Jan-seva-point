/* Jan Seva Point - link to the artificial jewellery page.
   1) Home page: a slim strip just before the footer, aligned with the site's content column.
   2) Every page that uses the site footer: one plain link in the footer link list.
   Runs after the React app has rendered, same pattern as ask-fab.js. */
(function () {
  var PAGE = '/artificial-jewellery.html';
  var FIND = '/find-service.html';
  var IMG = '/assets/jewellery/gold-necklace-set.jpg';

  function addStyle() {
    if (document.getElementById('jsp-jw-style')) return;
    var css = ''
      + '.jsp-jw-strip{box-sizing:border-box;max-width:none}'
      + '.jsp-jw-inner{display:flex;align-items:center;gap:18px;background:#f8cb46;'
      + 'border:1px solid #e5ba33;border-radius:var(--radius,14px);'
      + 'box-shadow:0 0 0 3px rgba(232,190,74,.62),0 0 34px rgba(255,206,84,.42),0 20px 42px rgba(11,31,77,.34);padding:14px 18px}'
      + '.jsp-jw-inner img{width:96px;height:96px;object-fit:cover;border-radius:10px;flex:0 0 auto;display:block}'
      + '.jsp-jw-copy{flex:1 1 auto;min-width:0}'
      + '.jsp-jw-kicker{margin:0;font-size:.74rem;font-weight:900;letter-spacing:.1em;'
      + 'text-transform:uppercase;color:#6b5a1e}'
      + '.jsp-jw-copy h2{margin:2px 0 4px;font-size:1.45rem;font-weight:800;line-height:1.22;color:var(--navy,#0b1f4d)}'
      + '.jsp-jw-copy p{margin:0;color:var(--ink-soft,#4a5568);font-size:.9rem;line-height:1.5}'
      + '.jsp-jw-btn{flex:0 0 auto;background:var(--lime,#bfef74);color:var(--deep,#302342);text-decoration:none;'
      + 'font-weight:800;font-size:.9rem;padding:12px 20px;border-radius:999px;min-height:44px;'
      + 'border:1px solid #a8dc5b;box-shadow:0 6px 16px rgba(48,35,66,.18);'
      + 'display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}'
      + '.jsp-jw-btn:hover,.jsp-jw-btn:focus{background:#b3e95f;color:var(--deep,#302342);text-decoration:none}'
      + '.search-concept .sc-proof{display:none!important}'
      + '.jsp-all-link{margin:10px 0 0!important;font-size:14px!important}'
      + '.jsp-all-link a{display:inline-flex;align-items:center;min-height:44px;color:#bfef74;font-weight:700;text-decoration:none}'
      + '.jsp-all-link a:hover,.jsp-all-link a:focus-visible{text-decoration:underline}'
      + '.jsp-jw-in-hero{margin:10px 0 0!important;padding:0!important}'
      + '.jsp-jw-in-hero .jsp-jw-inner{flex-wrap:wrap;gap:14px}'
      + '.jsp-jw-in-hero .jsp-jw-copy{flex:1 1 55%}'
      + '.jsp-jw-in-hero .jsp-jw-btn{flex:1 1 100%;width:100%}'
      + '.jsp-jw-in-hero .jsp-jw-kicker{color:#6b5a1e!important}'
      + '.jsp-jw-in-hero .jsp-jw-copy h2{color:#0b1f4d!important}'
      + '.jsp-jw-in-hero .jsp-jw-copy p{color:#4a5568!important}'
      + '@media(max-width:700px){'
      + '.jsp-jw-inner{flex-wrap:wrap;gap:12px;padding:12px 14px}'
      + '.jsp-jw-inner img{width:72px;height:72px}'
      + '.jsp-jw-copy{flex:1 1 60%}'
      + '.jsp-jw-copy h2{font-size:1.22rem}'
      + '.jsp-jw-copy p{font-size:.85rem}'
      + '.jsp-jw-btn{flex:1 1 100%;width:100%}'
      + '}';
    var s = document.createElement('style');
    s.id = 'jsp-jw-style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function buildStrip() {
    var sec = document.createElement('section');
    sec.className = 'jsp-jw-strip';
    sec.setAttribute('aria-label', 'Our artificial jewellery shop');
    sec.innerHTML = ''
      + '<div class="jsp-jw-inner">'
      + '<img src="' + IMG + '" alt="Gold necklace set from the Jan Seva Point artificial jewellery collection" loading="lazy" width="96" height="96">'
      + '<div class="jsp-jw-copy">'
      + '<p class="jsp-jw-kicker">Our shop</p>'
      + '<h2>Artificial jewellery</h2>'
      + '<p>Rings, jhumka, mangalsutra, necklace sets, bangles and bridal sets. Order on WhatsApp.</p>'
      + '</div>'
      + '<a class="jsp-jw-btn" href="' + PAGE + '">See the collection</a>'
      + '</div>';
    /* the hero paints its own text colours, so pin these against the gold card */
    var k = sec.querySelector('.jsp-jw-kicker');
    if (k) k.style.setProperty('color', '#6b5a1e', 'important');
    var ps = sec.querySelectorAll('.jsp-jw-copy p');
    for (var i = 1; i < ps.length; i++) ps[i].style.setProperty('color', '#4a3b12', 'important');
    return sec;
  }

  /* line the strip up with the site's content column, whatever the breakpoint does */
  function fitStrip(strip) {
    var main = document.querySelector('main');
    if (!main) return;
    var cs = getComputedStyle(main);
    strip.style.margin = '0 0 0 ' + cs.marginLeft;
    strip.style.padding = '0 ' + cs.paddingRight + ' 26px ' + cs.paddingLeft;
  }

  function addFooterLink() {
    var lists = document.querySelectorAll('.footer-links');
    for (var i = 0; i < lists.length; i++) {
      var list = lists[i];
      if (list.querySelector('a[href="' + PAGE + '"]') && list.querySelector('a[href="' + FIND + '"]')) continue;
      var btn = list.querySelector('button');
      if (!list.querySelector('a[href="' + FIND + '"]')) {
        var f = document.createElement('a');
        f.href = FIND;
        f.textContent = 'Find a service';
        if (btn) { list.insertBefore(f, btn); } else { list.appendChild(f); }
      }
      if (list.querySelector('a[href="' + PAGE + '"]')) continue;
      var a = document.createElement('a');
      a.href = PAGE;
      a.textContent = 'Artificial jewellery';
      if (btn) { list.insertBefore(a, btn); } else { list.appendChild(a); }
    }
  }

  function addAllLink(sec) {
    if (sec.querySelector('.jsp-all-link')) return;
    var p = document.createElement('p');
    p.className = 'jsp-all-link';
    p.innerHTML = '<a href="' + FIND + '">See all services &rsaquo;</a>';
    sec.appendChild(p);
  }

  function onHome() {
    var p = location.pathname;
    return p === '/' || p === '/index.html' || p === '' || /\/index\.html$/.test(p);
  }

  function when(selector, cb) {
    var tries = 0;
    var iv = setInterval(function () {
      var el = document.querySelector(selector);
      if (el) { clearInterval(iv); cb(el); return; }
      if (++tries > 60) { clearInterval(iv); }
    }, 200);
  }

  function placeJewelleryCard() {
    var travel = document.querySelector('.hero-travel') || document.querySelector('.hero-art');
    if (!travel) return;
    var existing = document.querySelector('.jsp-jw-strip');
    if (existing && existing.previousElementSibling === travel) return;
    if (existing) existing.parentNode.removeChild(existing);
    var strip = buildStrip();
    strip.classList.add('jsp-jw-in-hero');
    travel.insertAdjacentElement('afterend', strip);
  }

  function start() {
    addStyle();
    addFooterLink();
    if (onHome()) {
      when('.search-concept', function (sec) {
        addAllLink(sec);
        new MutationObserver(function () { addAllLink(sec); }).observe(sec, { childList: true });
      });
    }
    when('.jsp-footer', function (footer) {
      addFooterLink();
    });
    if (onHome()) {
      when('.hero-art', function (hero) {
        placeJewelleryCard();
        new MutationObserver(placeJewelleryCard).observe(hero, { childList: true, subtree: true });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
