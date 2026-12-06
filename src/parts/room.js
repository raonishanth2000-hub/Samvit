/* Live class room, shared by the student and faculty dashboards.
   No backend: people who join from the same browser see each other through BroadcastChannel.
   Audio and video are not connected yet, so mic and camera are on/off status only. */
(function(){
  var SV=window.SV,$=SV.$;
  var ICON={
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    micoff:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M3 3l18 18"/>',
    cam:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    camoff:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3M3 3l18 18"/>',
    hand:'<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10V6.5a1.5 1.5 0 0 1 3 0V15c0 3.6-2.4 6-5.5 6-2.4 0-3.9-1.2-5-3.2L4.3 14.2a1.4 1.4 0 0 1 2.3-1.5L8 14.5"/>',
    leave:'<path d="M3 13c5.5-5.5 12.5-5.5 18 0l-2.6 2.6-3.2-1.6v-2.6a11.5 11.5 0 0 0-6.4 0V14l-3.2 1.6z"/>',
    expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>'
  };
  var SAMPLE=[['Aarav','student',0,0,0],['Diya','student',0,0,1],['Kabir','student',0,0,0],['Meera','student',0,0,0],['Rohan','student',0,0,0],['Ananya','student',0,0,0]];
  var COLORS=['#2F7A5F','#9A7B3F','#4A6A9A','#B0644E','#5E8A55','#7A62A6'];
  SV.ICON=ICON;

  SV.room=function(){
    var CFG=window.CFG,isHost=CFG.role==='faculty';
    var ROOMS=[['7A','Class 7A','Speak'],['8A','Class 8A','Build']];
    var me={id:Math.random().toString(36).slice(2,10)};
    var bc=null;try{bc=new BroadcastChannel('samvit-class')}catch(e){}
    var peers={},cur=pickRoom(),joined=false,joinedAt=0,mic=false,cam=false,hand=false,sample=false,tick=null,hb=null;
    var root=$('classroom');
    var lr=document.createElement('div');lr.className='sr';lr.id='rLive';lr.setAttribute('role','status');lr.setAttribute('aria-live','polite');document.body.appendChild(lr);

    function pickRoom(){
      var c=((SV.prefs().cls||'')+'').toUpperCase();
      for(var i=0;i<ROOMS.length;i++)if(c.indexOf(ROOMS[i][0])>-1)return ROOMS[i][0];
      return ROOMS[0][0];
    }
    function roomName(k){return ROOMS.filter(function(r){return r[0]===k})[0][1]}
    function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
    function svg(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>'}
    function send(m){if(bc)try{bc.postMessage(m)}catch(e){}}
    function announce(){send({t:'hb',room:cur,id:me.id,name:SV.curName(),role:CFG.role,mic:mic,cam:cam,hand:hand})}

    // ---- who is in which room ----
    function prune(){
      var now=Date.now(),ch=false;
      Object.keys(peers).forEach(function(r){Object.keys(peers[r]).forEach(function(i){if(now-peers[r][i].ts>9000){delete peers[r][i];ch=true}})});
      return ch;
    }
    function members(room){
      var out=[];
      Object.keys(peers[room]||{}).forEach(function(i){out.push(peers[room][i])});
      if(joined&&room===cur){
        out.push({id:me.id,name:SV.curName(),role:CFG.role,mic:mic,cam:cam,hand:hand,me:true});
        if(sample)SAMPLE.forEach(function(s,i){out.push({id:'s'+i,name:s[0],role:s[1],mic:false,cam:false,hand:!!s[4],sample:true})});
      }
      return out;
    }
    function hostOf(list){return list.filter(function(p){return p.role==='faculty'})[0]}
    function liveRoom(){ // a room is live when faculty is in it. prefer the one I look at
      var order=[cur].concat(ROOMS.map(function(r){return r[0]}).filter(function(k){return k!==cur}));
      for(var i=0;i<order.length;i++){var l=members(order[i]);if(hostOf(l))return {room:order[i],list:l}}
      return null;
    }
    function studentsIn(list){return list.filter(function(p){return p.role!=='faculty'}).length}
    function withStudents(n){return n?' with '+n+(n===1?' student':' students')+'.':'.'}

    if(bc)bc.onmessage=function(e){
      var d=e.data;if(!d)return;
      if(d.t==='hb'&&d.id!==me.id){
        var R=peers[d.room]=peers[d.room]||{},o=R[d.id];
        R[d.id]={id:d.id,name:d.name,role:d.role,mic:d.mic,cam:d.cam,hand:d.hand,ts:Date.now()};
        if(!o||o.name!==d.name||o.role!==d.role||o.mic!==d.mic||o.cam!==d.cam||o.hand!==d.hand)changed(o?{}:d);
      }
      else if(d.t==='bye'){if(peers[d.room]&&peers[d.room][d.id]){var p=peers[d.room][d.id];delete peers[d.room][d.id];changed({bye:p})}}
      else if(d.t==='who'&&joined)announce();
    };
    document.addEventListener('fullscreenchange',function(){if(joined)room()});
    addEventListener('pagehide',function(){if(joined)send({t:'bye',room:cur,id:me.id})});

    // ---- Overview banner + nav badge ----
    function banner(){
      var dot=$('cbDot'),txt=$('cbTxt'),sub=$('cbSub'),btn=$('cbBtn');
      var l=liveRoom(),nav=document.querySelector('#nav button[data-v="class"]');
      if(nav){var lv=nav.querySelector('.lv');if(!lv){lv=document.createElement('span');lv.className='lv';lv.innerHTML='<i></i>Live';nav.appendChild(lv)}lv.classList.toggle('on',!!l)}
      if(!dot)return;
      dot.classList.toggle('on',!!l);
      if(l){
        var h=hostOf(l.list),n=l.list.length;
        txt.textContent=roomName(l.room)+' is live';
        sub.textContent=(h.me?'You are hosting':h.name+' is hosting')+withStudents(studentsIn(l.list));
      }else{
        txt.textContent='No class is live right now';
        sub.textContent=isHost?'Start a class and your students can join with one tap.':'When your faculty starts a class, you can join from here.';
      }
      btn.textContent=joined?'Back to class':(isHost?'Start class':'Join class');
    }

    // ---- lobby ----
    function lobby(){
      root.innerHTML=
        '<div class="top rise"><div class="crumb">Dashboard <span aria-hidden="true">/</span> <b>'+(isHost?'Start class':'Join class')+'</b></div><div class="pill"><i></i>Preview. Audio and video are not connected yet.</div></div>'
       +'<section class="lobby card rise" style="animation-delay:.06s">'
         +'<div class="label">Live class</div>'
         +'<h1 class="lh">'+(isHost?'Start your class.':'Join your class.')+'</h1>'
         +'<p class="lsub" id="lSub"></p>'
         +'<div class="label" style="margin-top:6px" id="lPick">Choose a class</div>'
         +'<div class="pick" role="radiogroup" aria-labelledby="lPick" id="lRooms"></div>'
         +'<div class="label" style="margin-top:6px">How you will join</div>'
         +'<div class="chips"><button type="button" class="cbtn" id="lMic" aria-pressed="false"></button><button type="button" class="cbtn" id="lCam" aria-pressed="false"></button></div>'
         +'<p class="note">'+(isHost?'You can talk and share once the call service is connected.':'You do not need to turn on your mic or camera. Just join and listen along.')+'</p>'
         +'<div class="lacts"><button type="button" class="btn pri big" id="lGo">'+(isHost?'Start class':'Join class')+'</button><button type="button" class="btn big" id="lBack">Back to overview</button></div>'
       +'</section>';
      $('lMic').addEventListener('click',function(){mic=!mic;chips()});
      $('lCam').addEventListener('click',function(){cam=!cam;chips()});
      $('lGo').addEventListener('click',join);$('lBack').addEventListener('click',function(){SV.show('home')});
      rooms();chips();lsub();
    }
    function rooms(){
      var h='';
      ROOMS.forEach(function(r){
        var l=members(r[0]),live=!!hostOf(l),on=r[0]===cur;
        h+='<button type="button" class="rm-opt" role="radio" aria-checked="'+on+'" data-r="'+r[0]+'"><b>'+r[1]+'</b><span>'+r[2]+' &middot; '+(live?'Live, '+l.length+' in class':(l.length?l.length+' waiting':'Not started'))+'</span></button>';
      });
      var el=$('lRooms');if(!el)return;el.innerHTML=h;
      Array.prototype.forEach.call(el.querySelectorAll('button'),function(b){b.addEventListener('click',function(){cur=b.getAttribute('data-r');rooms();lsub();banner()})});
    }
    function chips(){
      var m=$('lMic'),c=$('lCam');if(!m)return;
      m.setAttribute('aria-pressed',mic);m.innerHTML=svg(mic?'mic':'micoff')+'<span>Mic '+(mic?'on':'off')+'</span>';
      c.setAttribute('aria-pressed',cam);c.innerHTML=svg(cam?'cam':'camoff')+'<span>Camera '+(cam?'on':'off')+'</span>';
    }
    function lsub(){
      var el=$('lSub');if(!el)return;
      var l=members(cur),h=hostOf(l),n=l.length;
      el.textContent=h?roomName(cur)+' is live. '+h.name+' is hosting'+withStudents(studentsIn(l))
        :(n?n+(n===1?' student is':' students are')+' waiting for faculty to start '+roomName(cur)+'.':(isHost?roomName(cur)+' has not started. Start it and your students can join.':roomName(cur)+' has not started yet. You can join early and wait.'));
    }

    // ---- in the room ----
    function initials(n){return (n||'?').trim().charAt(0).toUpperCase()}
    function color(p){return p.role==='faculty'?'var(--green)':COLORS[(p.name||'').length%COLORS.length]}
    function tile(p,big){
      return '<div class="tile'+(big?' stage':'')+(p.role==='faculty'?' host':'')+'">'
        +'<div class="av" style="background:'+color(p)+'">'+esc(initials(p.name))+'</div>'
        +'<span class="nm">'+esc(p.name)+(p.me?' (You)':'')+'</span>'
        +'<span class="rl">'+(p.role==='faculty'?'Faculty':(p.sample?'Sample':'Student'))+'</span>'
        +'<span class="st">'+(p.hand?'<em class="hand">'+svg('hand')+'Hand up</em>':'')+(p.mic?'':'<i class="off">'+svg('micoff')+'</i>')+(p.cam?'':'<i class="off">'+svg('camoff')+'</i>')+'</span>'
        +'</div>';
    }
    function room(){
      var fid=document.activeElement&&document.activeElement.id;
      var l=members(cur),h=hostOf(l),rest=l.filter(function(p){return p!==h});
      // keep me first among students
      rest.sort(function(a,b){return (b.me?1:0)-(a.me?1:0)});
      var hands=l.filter(function(p){return p.hand}).length;
      root.innerHTML=
        '<div class="top"><div class="rbrand">'+brandSvg()+'<span>Samvit</span></div><div class="pill"><i></i>Preview. Audio and video are not connected yet.</div></div>'
       +'<section class="rhead"><div><div class="label">Live class</div><h1 class="rh">'+roomName(cur)+'</h1></div>'
         +'<div class="rmeta"><span class="livep"><i></i>Live <b id="rTime">0:00</b></span><span class="cnt">'+l.length+(l.length===1?' person':' people')+' in class</span>'+(hands?'<span class="cnt">'+hands+(hands===1?' hand':' hands')+' raised</span>':'')+'<button type="button" class="btn sm" id="rSample" aria-pressed="'+sample+'">'+(sample?'Hide sample classmates':'Preview with sample classmates')+'</button></div></section>'
       +'<section class="rbody">'
         +(h?tile(h,true):'<div class="tile stage wait"><div class="wv">'+svg('video')+'</div><b>Waiting for faculty to start the class</b><span>You can stay here. The class begins when your faculty joins.</span></div>')
         +'<div class="tgrid" aria-label="Participants">'+rest.map(function(p){return tile(p)}).join('')+'</div>'
       +'</section>'
       +'<div class="ctrl" role="group" aria-label="Class controls">'
         +'<button type="button" class="cbtn" id="rMic" aria-pressed="'+mic+'">'+svg(mic?'mic':'micoff')+'<span>Mic '+(mic?'on':'off')+'</span></button>'
         +'<button type="button" class="cbtn" id="rCam" aria-pressed="'+cam+'">'+svg(cam?'cam':'camoff')+'<span>Camera '+(cam?'on':'off')+'</span></button>'
         +(isHost?'':'<button type="button" class="cbtn" id="rHand" aria-pressed="'+hand+'">'+svg('hand')+'<span>'+(hand?'Lower hand':'Raise hand')+'</span></button>')
         +(document.fullscreenEnabled?'<button type="button" class="cbtn" id="rFs" aria-pressed="'+fsOn()+'">'+svg('expand')+'<span>'+(fsOn()?'Exit full screen':'Full screen')+'</span></button>':'')
         +'<button type="button" class="cbtn leave" id="rLeave">'+svg('leave')+'<span>Leave</span></button>'
       +'</div>'
       ;
      $('rMic').addEventListener('click',function(){mic=!mic;announce();room()});
      $('rCam').addEventListener('click',function(){cam=!cam;announce();room()});
      if($('rHand'))$('rHand').addEventListener('click',function(){hand=!hand;announce();room()});
      if($('rFs'))$('rFs').addEventListener('click',fsToggle);
      $('rLeave').addEventListener('click',leave);
      $('rSample').addEventListener('click',function(){sample=!sample;room();banner()});
      if(fid&&$(fid))$(fid).focus();
      time();
    }
    function brandSvg(){var s=document.querySelector('.brand svg');return s?s.outerHTML:''}
    function fsOn(){return !!document.fullscreenElement}
    function fsToggle(){
      try{
        if(fsOn()){document.exitFullscreen&&document.exitFullscreen()}
        else if(document.documentElement.requestFullscreen){var r=document.documentElement.requestFullscreen();if(r&&r.catch)r.catch(function(){SV.toast('Full screen is not allowed here. Try the browser full screen key (F11).')})}
      }catch(e){}
    }
    function time(){var el=$('rTime');if(!el||!joined)return;var s=Math.floor((Date.now()-joinedAt)/1000);el.textContent=Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
    function say(t){var el=$('rLive');if(el)el.textContent=t}

    function join(){
      joined=true;joinedAt=Date.now();hand=false;document.body.classList.add('incall');
      announce();room();banner();window.scrollTo(0,0);
      try{if(document.fullscreenEnabled&&!fsOn()){var fr=document.documentElement.requestFullscreen();if(fr&&fr.catch)fr.catch(function(){})}}catch(e){}
      hb=setInterval(function(){announce();if(prune())changed()},3000);
      tick=setInterval(time,1000);
      setTimeout(function(){say('You joined '+roomName(cur))},50);
    }
    function leave(){
      send({t:'bye',room:cur,id:me.id});
      joined=false;sample=false;hand=false;mic=false;cam=false;clearInterval(hb);clearInterval(tick);document.body.classList.remove('incall');
      try{if(fsOn()&&document.exitFullscreen)document.exitFullscreen()}catch(e){}
      lobby();banner();window.scrollTo(0,0);
      SV.toast('You left '+roomName(cur)+'.');
    }

    function changed(d){
      banner();
      if(joined){
        room();
        if(d&&d.name&&!d.bye&&d.room===cur)say(d.name+' joined the class');
        if(d&&d.bye)say(d.bye.name+' left');
      }else{rooms();lsub()}
    }

    // idle housekeeping while not in a room
    setInterval(function(){if(!joined&&prune())changed()},4000);
    SV.onView=function(v){if(v==='class'){if(joined)room();else lobby()}};
    var go=$('cbBtn');if(go)go.addEventListener('click',function(){SV.show('class')});
    banner();
    send({t:'who'});
  };
})();
