/* shared by all three dashboards. Each role page sets window.CFG first, then calls SV.init() */
(function(){
  var $=function(i){return document.getElementById(i)};
  function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
  function prefs(){try{return JSON.parse(lsGet('samvit_prefs')||'{}')||{}}catch(e){return {}}}
  function savePrefs(p){lsSet('samvit_prefs',JSON.stringify(p))}
  function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},2400)}
  function firstName(){var s=lsGet('samvit_name');return s&&s.trim()?s.trim().split(/\s+/)[0]:''}
  function toParent(msg,fallback){try{if(parent!==window){parent.postMessage(msg,'*');return}}catch(e){}fallback&&fallback()}
  function goHome(){try{if(parent!==window){parent.location.hash='#/';return}}catch(e){}location.reload()}
  function greetWord(){var h=new Date().getHours();return h>=5&&h<12?'Good morning':h>=12&&h<17?'Good afternoon':h>=17?'Good evening':'Hello'}

  var CFG;

  // theme: light (default), dark or system. Saved in samvit_prefs, shared with the landing page
  function tMode(){var m=prefs().theme;return m==='dark'||m==='system'?m:'light'}
  function tResolve(m){return m==='dark'||(m==='system'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'}
  function tApply(anim){
    var h=document.documentElement,rm=h.classList.contains('rm');
    if(anim&&!rm){h.classList.add('tt');setTimeout(function(){h.classList.remove('tt')},450)}
    var r=tResolve(tMode());h.setAttribute('data-theme',r);
    var b=$('tbtn');if(b)b.setAttribute('aria-label',r==='dark'?'Switch to light mode':'Switch to dark mode');
    Array.prototype.forEach.call(document.querySelectorAll('.seg button'),function(x){x.setAttribute('aria-checked',x.getAttribute('data-t')===tMode())});
  }
  function tSet(m){var p=prefs();p.theme=m;savePrefs(p);tApply(true);toParent({samvit:'theme'})}

  var curName='';
  function identity(){
    var nm=firstName()||CFG.label;curName=nm;
    if($('name'))$('name').textContent=nm;
    $('who').textContent=nm;$('av').textContent=nm.charAt(0).toUpperCase();
    var p=prefs();
    $('sub').textContent=p.school?p.school:'Set up in Settings';
    if($('greet'))$('greet').textContent=greetWord();
    if($('date'))$('date').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
    if(CFG.onIdentity)CFG.onIdentity(nm,p);
  }

  var VIEWS={home:'home',settings:'settings',class:'classroom',skills:'skillspage',board:'boardpage'};
  function show(view){
    Object.keys(VIEWS).forEach(function(k){var el=$(VIEWS[k]);if(el)el.hidden=k!==view});
    if(window.SV&&SV.onView)SV.onView(view);
    Array.prototype.forEach.call($('nav').querySelectorAll('button'),function(b){
      if(b.getAttribute('data-v')===(view==='class'?'home':view))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    });
    $('side').classList.remove('open');$('menu').setAttribute('aria-expanded','false');
    window.scrollTo(0,0);
  }

  function nav(){
    var n=$('nav');
    CFG.nav.forEach(function(it){
      if(it==='-'){var s=document.createElement('div');s.className='sep';n.appendChild(s);return}
      var b=document.createElement('button');b.type='button';
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+it[1]+'</svg>'+it[0]+(it[2]?'':'<span class="soon">Soon</span>');
      if(it[2]){b.setAttribute('data-v',it[2]);b.addEventListener('click',function(){show(it[2])})}
      else b.addEventListener('click',function(){toast(it[0]+' is coming soon.');$('side').classList.remove('open')});
      n.appendChild(b);
    });
    $('menu').addEventListener('click',function(){var o=$('side').classList.toggle('open');this.setAttribute('aria-expanded',o)});
    show('home');
  }

  function settings(){
    var p=prefs();
    var fields=CFG.fields.map(function(f){
      return '<label class="fld">'+f[1]+'<input id="f_'+f[0]+'" type="'+(f[0]==='parentMail'?'email':'text')+'" maxlength="'+(f[0]==='parentMail'?80:40)+'" placeholder="'+f[2]+'" value="'+(p[f[0]]||'').replace(/"/g,'&quot;')+'"></label>';
    }).join('');
    $('settings').innerHTML=
      '<div class="top rise"><div class="crumb">Dashboard <span aria-hidden="true">/</span> <b>Settings</b></div><div class="pill"><i></i>Saved on this device only</div></div>'
     +'<section class="hello sethead rise" style="animation-delay:.05s"><div class="eyebrow">Your preferences</div><h1>Settings<em>.</em></h1><p>Update your details and choose how Samvit behaves. This is a preview, so nothing is sent to a server.</p></section>'
     +'<div class="set rise" style="animation-delay:.1s">'
       +'<section class="card" aria-labelledby="sPro"><h3 id="sPro">Profile</h3>'
         +'<label class="fld">First name<input id="f_name" type="text" maxlength="30" autocomplete="given-name" value=""></label>'
         +'<label class="fld">Dashboard<select id="f_role"><option value="student">Student</option><option value="faculty">Faculty</option></select><small>Switching opens that dashboard when you save.</small></label>'
         +fields
         +'<div class="acts"><button type="button" class="btn pri" id="saveSet">Save changes</button></div>'
       +'</section>'
       +'<div style="display:flex;flex-direction:column;gap:16px">'
         +'<section class="card" aria-labelledby="sPref"><h3 id="sPref">Preferences</h3>'
           +'<div class="tg" style="flex-direction:column;align-items:stretch;gap:0"><div><b id="tgT">Appearance</b><span>Choose light, dark, or follow your device.</span></div>'
             +'<div class="seg" role="radiogroup" aria-labelledby="tgT"><button type="button" role="radio" data-t="light"><i class="p-light"></i><b>Light</b></button><button type="button" role="radio" data-t="dark"><i class="p-dark"></i><b>Dark</b></button><button type="button" role="radio" data-t="system"><i class="p-system"></i><b>System</b></button></div></div>'
           +'<div class="tg"><div><b id="tgG">Welcome greeting</b><span>Show a short greeting animation before the dashboard opens.</span></div><button type="button" class="sw" role="switch" id="swGreet" aria-labelledby="tgG"></button></div>'
           +'<div class="tg"><div><b id="tgR">Reduce motion</b><span>Turns off animations on this dashboard.</span></div><button type="button" class="sw" role="switch" id="swRm" aria-labelledby="tgR"></button></div>'
         +'</section>'
         +'<section class="card" aria-labelledby="sAcc"><h3 id="sAcc">Account</h3>'
           +'<p class="note">Real accounts with passwords will come later. For now your details live only in this browser.</p>'
           +'<div class="acts"><button type="button" class="btn" id="setOut">Sign out</button><button type="button" class="btn warn" id="setClr">Clear my data</button></div>'
         +'</section>'
       +'</div>'
     +'</div>';
    $('f_name').value=firstName();
    $('f_role').value=CFG.role;
    function sw(id,key,def,on){
      var b=$(id),v=p[key]===undefined?def:p[key];
      b.setAttribute('aria-checked',v);
      b.addEventListener('click',function(){
        var q=prefs();var nv=b.getAttribute('aria-checked')!=='true';
        q[key]=nv;savePrefs(q);b.setAttribute('aria-checked',nv);
        if(on)on(nv);toast('Saved.');
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll('.seg button'),function(x){x.addEventListener('click',function(){tSet(x.getAttribute('data-t'))})});
    sw('swGreet','greet',true);
    sw('swRm','rm',false,function(v){document.documentElement.classList.toggle('rm',v)});
    $('saveSet').addEventListener('click',function(){
      var el=$('f_name'),v=el.value.trim();
      if(!v){el.classList.add('err');el.focus();return}
      el.classList.remove('err');
      v=v.charAt(0).toUpperCase()+v.slice(1);
      lsSet('samvit_name',v);
      var pmEl=$('f_parentMail');
      if(pmEl){var pv=pmEl.value.trim();if(pv&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(pv)){pmEl.classList.add('err');pmEl.focus();toast('That parent email does not look right.');return}pmEl.classList.remove('err')}
      var q=prefs();CFG.fields.forEach(function(f){var v2=$('f_'+f[0]).value.trim();if(f[0]==='child'&&v2)v2=v2.charAt(0).toUpperCase()+v2.slice(1);if(f[0]==='parentMail')v2=v2.toLowerCase();q[f[0]]=v2;$('f_'+f[0]).value=v2});savePrefs(q);
      identity();
      var r=$('f_role').value;
      if(r!==CFG.role){lsSet('samvit_role',r);toParent({samvit:'role',role:r},function(){location.reload()});return}
      toast('Saved on this device.');
    });
    $('f_name').addEventListener('input',function(){this.classList.remove('err')});
    $('setOut').addEventListener('click',function(){lsDel('samvit_name');goHome()});
    var armed=false,clr=$('setClr');
    clr.addEventListener('click',function(){
      if(!armed){armed=true;clr.classList.add('arm');clr.textContent='Tap again to confirm';setTimeout(function(){armed=false;clr.classList.remove('arm');clr.textContent='Clear my data'},4000);return}
      ['samvit_name','samvit_role','samvit_prefs'].forEach(lsDel);goHome();
    });
  }

  window.SV={$:$,toast:toast,prefs:prefs,firstName:firstName,identity:identity,show:show,curName:function(){return curName||firstName()||CFG.label},
    init:function(){
      CFG=window.CFG;
      if(prefs().rm)document.documentElement.classList.add('rm');
      nav();settings();identity();tApply(false);
      var tb=$('tbtn');if(tb)tb.addEventListener('click',function(){tSet(tResolve(tMode())==='dark'?'light':'dark')});
      addEventListener('message',function(e){if(e.source===parent&&e.data&&e.data.samvit==='theme')tApply(true)});
      addEventListener('storage',function(e){if(e.key==='samvit_prefs')tApply(true)});
      if(window.matchMedia){var mq=matchMedia('(prefers-color-scheme: dark)');(mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){if(tMode()==='system')tApply(true)})}
      if(CFG.classRoom&&SV.room)SV.room();
      $('out').addEventListener('click',function(){lsDel('samvit_name');goHome()});
      Array.prototype.forEach.call(document.querySelectorAll('[data-soon]'),function(b){b.addEventListener('click',function(){toast(b.getAttribute('data-soon'))})});
    }};
})();
