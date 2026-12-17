(function(){
  if(window.__JSP_LEAD_TRACKING__) return;
  window.__JSP_LEAD_TRACKING__=true;

  function send(name, params){
    try{
      if(typeof window.gtag==='function'){ window.gtag('event', name, params); }
      else { (window.dataLayer=window.dataLayer||[]).push(Object.assign({event:name}, params)); }
    }catch(e){}
  }

  function labelOf(el){
    var lbl='';
    try{ lbl=el.getAttribute('data-lead-label')||el.getAttribute('aria-label')||''; }catch(e){}
    var href=(el&&el.getAttribute)?(el.getAttribute('href')||''):'';
    var svc='';
    var m=href.match(/[?&]text=([^&]+)/);
    if(m){
      try{
        var msg=decodeURIComponent(m[1].replace(/\+/g,' '));
        svc=msg.split(',').slice(1).join(',').replace(/\s*Please tell me the next step\.?$/i,'').replace(/\s*how may I assist you\?$/i,'').replace(/\s+/g,' ').trim();
      }catch(e){}
    }
    if(!lbl){ try{ lbl=(el.textContent||'').replace(/\s+/g,' ').trim().slice(0,40); }catch(e){} }
    if(svc){ lbl=(lbl?lbl+' | ':'')+svc; }
    return lbl.slice(0,100);
  }

  function track(kind, el){
    var name = kind==='wa' ? 'whatsapp_click' : (kind==='tel' ? 'call_click' : 'enquiry_click');
    send(name, {
      page_path: location.pathname,
      page_location: location.href,
      page_title: document.title,
      link_url: (el && el.getAttribute) ? (el.getAttribute('href')||'') : '',
      button_label: labelOf(el||document.body),
      lead_type: kind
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
