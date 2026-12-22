(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}

  // mobile menu
  var mb=$('.menu-btn'),nav=$('.nav');
  if(mb&&nav){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o?'true':'false')})}

  // episode library
  var list=$('#eplist');
  if(list){
    var rows=$$('li',list), q=$('#q'), chips=$$('.fchip'), count=$('#count'), more=$('#more'), empty=$('#empty'), sortBtn=$('#sort');
    var state={q:'',tag:'All',limit:20,oldest:false};
    var params=new URLSearchParams(location.search);
    if(params.get('tag'))state.tag=params.get('tag');
    if(params.get('q')){state.q=params.get('q');q.value=state.q}
    var eps=params.get('eps')?params.get('eps').split(','):null;
    function render(){
      var s=state.q.trim().toLowerCase().replace(/^ep\.?\s*/,''), shown=0, matched=[];
      rows.forEach(function(li){
        var ok=(!eps||eps.indexOf(li.dataset.n)>-1)&&(state.tag==='All'||li.dataset.tag===state.tag)&&(!s||li.dataset.search.indexOf(s)>-1||li.dataset.n===s);
        li.hidden=true; if(ok)matched.push(li);
      });
      if(eps)matched.sort(function(a,b){return eps.indexOf(a.dataset.n)-eps.indexOf(b.dataset.n)});
      if(state.oldest)matched.reverse();
      matched.forEach(function(li){list.appendChild(li)});
      matched.forEach(function(li,i){li.hidden=i>=state.limit});
      count.textContent=matched.length===1?'1 episode':matched.length+' episodes';
      more.hidden=matched.length<=state.limit; empty.hidden=matched.length>0;
      chips.forEach(function(c){c.setAttribute('aria-pressed',c.dataset.tag===state.tag?'true':'false')});
      sortBtn.textContent=state.oldest?'Oldest first':'Newest first';
    }
    q.addEventListener('input',function(){eps=null;state.q=q.value;state.limit=20;render()});
    chips.forEach(function(c){c.addEventListener('click',function(){eps=null;state.tag=c.dataset.tag;state.limit=20;render()})});
    more.addEventListener('click',function(){state.limit+=20;render()});
    sortBtn.addEventListener('click',function(){state.oldest=!state.oldest;render()});
    render();
  }

  // openness tabs
  var tabs=$$('[role=tab]');
  tabs.forEach(function(t){t.addEventListener('click',function(){
    tabs.forEach(function(x){x.setAttribute('aria-selected',x===t?'true':'false');$('#'+x.getAttribute('aria-controls')).hidden=x!==t});
  })});

  // myths
  $$('.myth').forEach(function(b){b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',o?'false':'true')})});

  // listening path
  var path=$$('.path input');
  if(path.length){
    var saved=store('oap-path')||{};
    function upd(){var d=path.filter(function(i){return i.checked}).length;$('#pcount').textContent=d+' of '+path.length+' listened';$('#pbar').style.width=(d/path.length*100)+'%'}
    path.forEach(function(i){i.checked=!!saved[i.id];i.addEventListener('change',function(){saved[i.id]=i.checked;store('oap-path',saved);upd()})});
    upd();
  }

  // contact form -> sends to the podcast inbox via FormSubmit (falls back to email app)
  var cf=$('#contact-form');
  if(cf){cf.addEventListener('submit',function(e){e.preventDefault();
    var n=$('#nm').value,em=$('#em').value,ab=$('#ab').value,ms=$('#ms').value;
    var st=$('#cf-status'),btn=cf.querySelector('button[type=submit]');
    if(($('#cf-hp')||{}).value)return;
    var show=function(msg,ok){st.textContent=msg;st.style.background=ok?'var(--sage-l)':'#FCEDE6';st.style.color=ok?'var(--leaf-d)':'var(--ink)';st.hidden=false;};
    var mail=function(){location.href='mailto:openadoptionproject@gmail.com?subject='+encodeURIComponent(ab+(n?' — '+n:''))+'&body='+encodeURIComponent(ms+'\n\n— '+n+(em?' ('+em+')':''));};
    btn.disabled=true;btn.textContent='Sending…';
    var ctl=window.AbortController?new AbortController():null;if(ctl)setTimeout(function(){ctl.abort();},20000);
    fetch('https://formsubmit.co/ajax/openadoptionproject@gmail.com',{method:'POST',signal:ctl?ctl.signal:undefined,headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify({name:n,email:em,topic:ab,message:ms,_subject:'Website message: '+ab+(n?' — '+n:''),_replyto:em,_template:'table',_captcha:'false'})})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){return r.ok&&String(j.success)!=='false';});})
    .then(function(ok){
      if(ok){cf.reset();show('Thanks! Your message was sent. We read every message and will get back to you soon.',true);btn.textContent='Sent ✓';}
      else{throw 0;}
    }).catch(function(){
      btn.disabled=false;btn.textContent='Send message';
      show('Sorry, your message didn’t go through. Please email us at openadoptionproject@gmail.com. We’ll open your email app with your message ready.',false);
      mail();
    });
  })}

  // copy link
  $$('[data-copy]').forEach(function(b){b.addEventListener('click',function(){
    var u=location.href, done=function(){b.textContent='Link copied ✓'};
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(done,done);else done();
  })});
})();
