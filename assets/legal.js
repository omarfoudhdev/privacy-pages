(function(){
  var L = window.LEGAL; if(!L) return;
  var PAGE = document.body.getAttribute('data-page');
  var SUP = L.langs;
  function norm(c){ return (c||'').toLowerCase().split(/[-_]/)[0]; }
  function pick(){
    var q = null;
    try { q = new URLSearchParams(location.search).get('lang'); } catch(e){}
    q = norm(q); if (q && SUP.indexOf(q) >= 0) return q;
    try { var s = norm(localStorage.getItem('legal_lang')); if (s && SUP.indexOf(s) >= 0) return s; } catch(e){}
    var n = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (var i=0;i<n.length;i++){ var c = norm(n[i]); if (SUP.indexOf(c) >= 0) return c; }
    return 'en';
  }
  function sub(s){ return s.split('{FAM}').join(L.fam).split('{EMAIL}').join(L.email).split('{DAYS}').join(L.days); }
  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function inl(s){
    s = esc(sub(s)).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
    return s.split(L.email).join('<a href="mailto:'+L.email+'">'+L.email+'</a>');
  }
  function blocks(ui, bl){
    return bl.map(function(b){
      var k=b[0];
      if(k==='p') return '<p>'+inl(b[1])+'</p>';
      if(k==='callout') return '<div class="callout">'+inl(b[1])+'</div>';
      if(k==='ul') return '<ul>'+b[1].map(function(x){return '<li>'+inl(x)+'</li>';}).join('')+'</ul>';
      if(k==='table') return '<div class="tablewrap"><table><tr>'+b[1].map(function(x){return '<th>'+inl(x)+'</th>';}).join('')+'</tr>'+b[2].map(function(r){return '<tr>'+r.map(function(x){return '<td>'+inl(x)+'</td>';}).join('')+'</tr>';}).join('')+'</table></div>';
      if(k==='apps') return '<details class="stations" data-show="'+esc(ui.show)+'" data-hide="'+esc(ui.hide)+'"><summary data-show="'+esc(ui.show)+'" data-hide="'+esc(ui.hide)+'">'+esc(sub(ui.apps_summary))+'</summary><div class="grid">'+L.apps.map(function(a){return '<div>'+esc(a)+'</div>';}).join('')+'</div></details>';
      return '';
    }).join('');
  }
  function pad(n){ return (n<10?'0':'')+n; }
  function render(lang){
    var D = L.d[lang] || L.d.en, ui = D.ui, pg = D.pages[PAGE];
    var h = document.documentElement; h.lang = lang; h.dir = (L.rtl.indexOf(lang) >= 0) ? 'rtl' : 'ltr';
    document.title = sub(pg.title);
    var card = ui.dev.map(function(kv){return '<div><span>'+esc(kv[0])+'</span><strong>'+esc(sub(kv[1]))+'</strong></div>';}).join('');
    document.getElementById('hdr').innerHTML = '<span class="eyebrow">'+inl(pg.eyebrow)+'</span><h1>'+inl(pg.h1)+'</h1><p class="lead">'+inl(pg.lead)+'</p><div class="devcard">'+card+'</div>';
    var m = '<p class="updated">'+esc(ui.updated)+': '+L.updated+'</p>';
    pg.sections.forEach(function(s,i){ m += '<section><h2><span class="num">'+pad(i+1)+'</span>'+inl(s.h)+'</h2>'+blocks(ui,s.blocks)+'</section>'; });
    document.getElementById('content').innerHTML = m;
    document.getElementById('foot').textContent = sub(ui.footer);
    var links = document.querySelectorAll('.topnav a');
    for (var i=0;i<links.length;i++){
      var p = links[i].getAttribute('data-p'); links[i].textContent = ui.nav[p];
      var base = links[i].getAttribute('data-base'); if(base===null){ base = links[i].getAttribute('href').split('?')[0]; links[i].setAttribute('data-base', base); }
      links[i].setAttribute('href', base + '?lang=' + lang);
    }
    var sel = document.getElementById('lang'); sel.value = lang; sel.setAttribute('aria-label', ui.lang);
  }
  var cur = pick();
  var sel = document.getElementById('lang');
  sel.addEventListener('change', function(){
    cur = sel.value; try { localStorage.setItem('legal_lang', cur); } catch(e){}
    try { var u = new URL(location.href); u.searchParams.set('lang', cur); history.replaceState(null,'',u.toString()); } catch(e){}
    render(cur);
  });
  if (cur !== 'en' || document.documentElement.lang !== 'en') render(cur); else render('en');
})();
