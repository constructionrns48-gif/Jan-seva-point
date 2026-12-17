(function(){
  if(window.__JSP_LEAD_TRACKING__) return;
  window.__JSP_LEAD_TRACKING__=true;

  // Sends only: page_path (no query/hash), a fixed lead_type, and a short
  // button_label from data-lead-label / aria-label / visible text.
  // No link URLs, no full page URLs, no prefilled message text.
  function send(name, params){
    try{
      if(typeof window.gtag==='function'){ window.gtag('event', name, params); }
      else { (window.dataLayer=window.dataLayer||[]).push(Object.assign({event:name}, params)); }
    }catch(e){}
  }

  function pathOnly(){
    try{ return location.pathname || '/'; }catch(e){ return '/'; }
  }

  function labelOf(el){
    var lbl='';
    try{
      lbl=el.getAttribute('data-lead-label')||el.getAttribute('aria-label')||'';
    }catch(e){}
    if(!lbl){ try{ lbl=(el.textContent||'').replace(/\s+/g,' ').trim(); }catch(e){} }
    return lbl.slice(0,40);
  }

  function track(kind, el){
    var name = kind==='wa' ? 'whatsapp_click' : (kind==='tel' ? 'call_click' : 'enquiry_click');
    send(name, {
      page_path: pathOnly(),
      lead_type: kind,
      button_label: labelOf(el||document.body)
    });
  }
  window.__leadTrack = track;

  document.addEventListener('click', function(e){
    var t=e.target;
    if(!t || !t.closest) return;
    var a=t.closest('a[href]');
    if(a){
      var h=a.getAttribute('href')||'';
      if(/wa\.me\/|api\.whatsapp\.com|whatsapp:\/\//i.test(h)){ track('wa',a); return; }
      if(/^tel:/i.test(h)){ track('tel',a); return; }
    }
    var b=t.closest('button,[role="button"],.dock-enquiry,.ask-launch,[data-enquiry]');
    if(b){
      var txt=(b.textContent||'').toLowerCase();
      if(/enquir|enquire|ask |पूछ|जानकार|whatsapp/.test(txt)){ track('enq',b); }
    }
  }, true);

  document.addEventListener('submit', function(e){ track('enq', e.target); }, true);
})();
