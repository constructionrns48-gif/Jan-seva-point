(function () {
  var ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#432a72" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3l1.5 4.1L16.6 8.6 12.5 10.1 11 14.2 9.5 10.1 5.4 8.6 9.5 7.1 11 3z"/><path d="M18 14.5l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1z"/></svg>';

  var STYLE = '#ask-fab{animation:askFabPulse 3.6s ease-in-out infinite}@keyframes askFabPulse{0%,70%,100%{box-shadow:0 8px 20px rgba(24,20,60,.18);transform:scale(1)}80%{box-shadow:0 8px 26px rgba(67,42,114,.32),0 0 0 6px rgba(67,42,114,.10);transform:scale(1.06)}90%{box-shadow:0 8px 20px rgba(24,20,60,.18);transform:scale(1)}}@media (prefers-reduced-motion:reduce){#ask-fab{animation:none!important}}';

  function addStyle() {
    if (document.getElementById('ask-fab-style')) return;
    var st = document.createElement('style');
    st.id = 'ask-fab-style';
    st.textContent = STYLE;
    (document.head || document.documentElement).appendChild(st);
  }

  function isHindi() {
    return (document.documentElement.lang || '').toLowerCase().indexOf('hi') === 0;
  }

  function build() {
    var a = document.getElementById('ask-fab');
    if (a) return a;
    a = document.createElement('a');
    a.id = 'ask-fab';
    a.href = '/ask-jan-seva-point.html';
    a.style.cssText = 'position:fixed;right:18px;bottom:250px;z-index:91;width:46px;height:46px;border-radius:50%;background:#ffd9e8;border:1px solid #f2a9c8;box-shadow:0 8px 20px rgba(24,20,60,.18);display:flex;align-items:center;justify-content:center;text-decoration:none';
    a.innerHTML = ICON;
    document.body.appendChild(a);
    return a;
  }

  function place(a) {
    var dock = document.querySelector('.action-dock');
    if (dock) {
      var r = dock.getBoundingClientRect();
      if (r.height > 0 && r.top > 40) {
        a.style.bottom = Math.max(12, window.innerHeight - r.top + 10) + 'px';
        return;
      }
    }
    a.style.bottom = '24px';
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
    addStyle();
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
