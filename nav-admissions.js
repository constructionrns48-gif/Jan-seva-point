/* Adds the + / - toggle to any menu group that does not have one yet (static menus). */
(function () {
  function wire() {
    if (document.querySelector('script[src*="plum-dashboard"]')) return;
    var groups = document.querySelectorAll('.nav-drop');
    for (var i = 0; i < groups.length; i++) {
      (function (group) {
        if (group.querySelector('.nav-toggle')) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nav-toggle';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Show menu items');
        btn.textContent = '+';
        btn.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          var open = group.classList.toggle('plum-group-open');
          btn.textContent = open ? '\u2212' : '+';
          btn.setAttribute('aria-expanded', String(open));
        };
        group.appendChild(btn);
      })(groups[i]);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
  window.addEventListener('load', wire);
})();
