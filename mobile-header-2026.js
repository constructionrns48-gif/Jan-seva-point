/* Compact mobile header behaviour. Below 760px only; above that it does nothing.
   Self-healing: app pages re-render their header, so the button and panel are
   re-attached whenever the framework drops them. The panel lives on <body>,
   outside the app's mount point, so a re-render cannot remove it. */
(function () {
  if (window.__jspMhInit) return;
  window.__jspMhInit = true;
  var panel = null, btn = null, host = null, raf = null;

  function here(href) {
    try {
      var u = new URL(href, location.href);
      if (u.origin !== location.origin) return false;
      var a = u.pathname.replace(/\/+$/, '').replace(/\/index\.html$/, '');
      var b = location.pathname.replace(/\/+$/, '').replace(/\/index\.html$/, '');
      return a === b;
    } catch (e) { return false; }
  }

  function link(a) {
    var el = document.createElement('a');
    el.href = a.getAttribute('href');
    el.textContent = a.textContent.replace(/[▾▴+−]/g, '').trim();
    if (a.target) el.target = a.target;
    if (a.rel) el.rel = a.rel;
    return el;
  }

  function buildPanel(nav) {
    var p = document.createElement('div');
    p.className = 'jsp-mh-panel';
    p.id = 'jspMhPanel';
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-label', 'Site menu');
    Array.prototype.forEach.call(nav.children, function (node) {
      if (node.tagName === 'A') { p.appendChild(link(node)); return; }
      var main = node.querySelector(':scope > a');
      var sub = node.querySelector(':scope > .nav-sub');
      if (!main) return;
      if (!sub) { p.appendChild(link(main)); return; }
      var group = document.createElement('div');
      group.className = 'jsp-mh-group';
      var row = document.createElement('div');
      row.className = 'jsp-mh-row';
      var head = link(main);
      var tgl = document.createElement('button');
      tgl.type = 'button';
      tgl.className = 'jsp-mh-tgl';
      tgl.setAttribute('aria-expanded', 'false');
      tgl.setAttribute('aria-label', 'Show ' + head.textContent + ' links');
      var caret = document.createElement('span');
      caret.className = 'jsp-mh-caret';
      caret.setAttribute('aria-hidden', 'true');
      caret.textContent = '▾';
      tgl.appendChild(caret);
      var box = document.createElement('div');
      box.className = 'jsp-mh-sub';
      Array.prototype.forEach.call(sub.children, function (child) {
        if (child.classList && child.classList.contains('nav-sub-label')) {
          var lab = document.createElement('div');
          lab.className = 'jsp-mh-label';
          lab.textContent = child.textContent.trim();
          box.appendChild(lab);
          return;
        }
        if (child.tagName === 'A') box.appendChild(link(child));
      });
      tgl.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var open = group.classList.toggle('open');
        box.classList.toggle('open', open);
        tgl.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      row.appendChild(head);
      row.appendChild(tgl);
      group.appendChild(row);
      group.appendChild(box);
      p.appendChild(group);
    });
    p.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (a && a.getAttribute('href')) closePanel();
    });
    return p;
  }

  function markCurrent() {
    if (!panel) return;
    Array.prototype.forEach.call(panel.querySelectorAll('a'), function (a) {
      if (here(a.href)) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function openPanel() {
    if (!panel || !btn || !host) return;
    var top = Math.max(0, Math.round(host.getBoundingClientRect().bottom));
    panel.style.top = top + 'px';
    var hcs = getComputedStyle(host);
    var bar = host.querySelector('.bar') || host;
    var bcs = getComputedStyle(bar);
    var bg = hcs.backgroundImage && hcs.backgroundImage !== 'none' ? hcs.backgroundImage
      : (hcs.backgroundColor && hcs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? hcs.backgroundColor
      : (bcs.backgroundImage && bcs.backgroundImage !== 'none' ? bcs.backgroundImage
      : (bcs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? bcs.backgroundColor : '#0b1f4d')));
    panel.style.background = bg;
    var navLink = host.querySelector('nav a');
    if (navLink) panel.style.setProperty('--jsp-mh-fg', getComputedStyle(navLink).color);
    markCurrent();
    panel.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('jsp-mh-open');
  }
  function closePanel() {
    if (panel) panel.classList.remove('open');
    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu'); }
    document.body.classList.remove('jsp-mh-open');
  }

  function drop() {
    if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
    if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
    panel = null; btn = null; host = null;
  }

  function ensure() {
    var header = document.querySelector('header');
    if (!header) return;
    var nav = header.querySelector('nav');
    if (!nav) return;
    var alive = host === header && btn && document.contains(btn) && panel && document.contains(panel);
    if (alive) { markCurrent(); return; }
    drop();
    host = header;
    panel = buildPanel(nav);
    document.body.appendChild(panel);
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'jsp-mh-btn';
    btn.setAttribute('aria-label', 'Open menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'jspMhPanel');
    btn.appendChild(document.createElement('span'));
    btn.addEventListener('click', function () {
      if (panel && panel.classList.contains('open')) closePanel(); else openPanel();
    });
    (header.querySelector('.bar') || header).appendChild(btn);
    document.body.classList.add('jsp-mh-ready');
  }

  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = null; ensure(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensure);
  window.addEventListener('load', ensure);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel && panel.classList.contains('open')) { closePanel(); if (btn) btn.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 760) closePanel(); });
  try {
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  setInterval(ensure, 1200);
  ensure();
})();
