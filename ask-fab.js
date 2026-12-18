(function () {
  var ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3l1.5 4.1L16.6 8.6 12.5 10.1 11 14.2 9.5 10.1 5.4 8.6 9.5 7.1 11 3z"/><path d="M18 14.5l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1z"/></svg>';

  function isHindi() {
    return (document.documentElement.lang || '').toLowerCase().indexOf('hi') === 0;
  }

  function build() {
    var a = document.getElementById('ask-fab');
    if (a) return a;
    a = document.createElement('a');
    a.id = 'ask-fab';
    a.href = '/ask-jan-seva-point.html';
    a.style.cssText = 'position:fixed;right:10px;bottom:14px;z-index:60;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.94);border:1px solid rgba(24,20,60,.12);box-shadow:0 1px 3px rgba(24,20,60,.12);display:flex;align-items:center;justify-content:center;text-decoration:none;padding:0;line-height:0';
    a.innerHTML = ICON;
    document.body.appendChild(a);
    return a;
  }

  function place(a) {
    var bars = document.querySelectorAll('.action-dock, .float, .bottom-bar, .wa-bar');
    var highest = null;
    for (var i = 0; i < bars.length; i++) {
      var r = bars[i].getBoundingClientRect();
      if (r.height > 0 && r.width > 0 && r.bottom > window.innerHeight - 160 && r.top > 60) {
        if (highest === null || r.top < highest) highest = r.top;
      }
    }
    a.style.bottom = (highest !== null ? Math.max(12, window.innerHeight - highest + 8) : 14) + 'px';
  }

  function apply() {
    if (!document.body) return;
    var a = build();
    var t = isHindi() ? 'जन सेवा पॉइंट से पूछें' : 'Ask Jan Seva Point';
    a.setAttribute('aria-label', t);
    a.title = t;
    place(a);
  }

  function init() {
    if (location.pathname.indexOf('ask-jan-seva-point') !== -1) return;
    apply();
    try {
      new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) {}
    window.addEventListener('resize', apply);
    setTimeout(apply, 600);
    setTimeout(apply, 1800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
