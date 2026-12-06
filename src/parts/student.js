(function(){
  var GEAR='<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>';
  window.CFG={role:'student',label:'Student',classRoom:true,onIdentity:function(nm){me=nm;if(window.__xpReady)renderAll()},
    fields:[['school','School','Your school name'],['cls','Class or grade','e.g. Grade 8'],['parentMail',"Parent's email",'parent@example.com']],
    nav:[
      ['Overview','<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>','home'],
      ['Skills','<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>','skills'],
      ['Leaderboard','<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>','board'],
      ['Notebook','<path d="M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2zM6 19a2 2 0 0 1 2-2h11M10 8h6"/>'],
      ['Projects','<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'],
      ['Hackathon','<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>'],
      ['Certificates','<circle cx="12" cy="9" r="5.5"/><path d="M8.5 14L7 21l5-2.5 5 2.5-1.5-7"/>'],
      '-',
      ['Settings',GEAR,'settings']
    ]};
  SV.init();
  var $=SV.$,toast=SV.toast;
  var SKILLS=[
    {id:'build',sess:'4 of 6',time:'3h 20m',last:'3 days ago',ms:'3 of 5',name:'Build',area:'Software',p:62,blurb:'Turn an idea into something that runs, from a first script to a small working app.',next:'Finish your first mini-app and show it to a friend.',icon:'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'},
    {id:'speak',sess:'3 of 6',time:'2h 10m',last:'Yesterday',ms:'2 of 5',name:'Speak',area:'Communication',p:45,blurb:'Explain your thinking clearly, out loud, to people who do not know the topic yet.',next:'Explain one idea in 60 seconds without looking at your notes.',icon:'<path d="M4 5h16v11H9l-5 4z"/>'},
    {id:'think',sess:'5 of 6',time:'4h 05m',last:'2 days ago',ms:'4 of 5',name:'Think',area:'Problem solving',p:70,blurb:'Find the real cause behind a problem before you try to fix it.',next:'Trace a real school problem to its cause with a three-step why ladder.',icon:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'},
    {id:'team',sess:'2 of 6',time:'1h 30m',last:'5 days ago',ms:'2 of 5',name:'Team up',area:'Collaboration',p:38,blurb:'Share the work, listen well and help your whole team finish together.',next:'Own one team role during the hackathon.',icon:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M18 14c1.8.7 3 2.4 3 4.5"/>'},
    {id:'pitch',sess:'1 of 6',time:'45m',last:'1 week ago',ms:'1 of 5',name:'Pitch',area:'Presenting',p:20,blurb:'Show your work to an audience and ask them clearly for what you need.',next:'Plan a 2 minute 30 second pitch in five beats.',icon:'<path d="M5 21V4M5 5h12l-2.5 4L17 13H5"/>'}
  ];
  var cur='speak';
  function lvl(p){return p<34?'Starting':p<67?'Growing':'Confident'}

  var grid=$('skills');
  function renderCards(){
    grid.innerHTML='';
    SKILLS.forEach(function(s){
      var b=document.createElement('button');b.type='button';b.className='card sk';b.setAttribute('aria-pressed',s.id===cur);
      b.innerHTML='<span class="tag">Developing now</span><div class="row"><div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">'+s.icon+'</svg></div><div class="pc">'+s.p+'%</div></div>'
        +'<h3>'+s.name+'<small>'+s.area+' &middot; '+lvl(s.p)+'</small></h3>'
        +'<div class="meter" aria-hidden="true"><i data-w="'+s.p+'"></i></div>'
        +'<div class="nx"><b style="font-weight:500;color:var(--ink)">Next:</b> '+s.next+'</div>';
      b.addEventListener('click',function(){pick(s.id)});
      grid.appendChild(b);
    });
    var a=document.createElement('button');a.type='button';a.className='card sk add';
    a.innerHTML='<b>Add a goal</b><span>Your mentor will help you choose one</span>';
    a.addEventListener('click',function(){toast('Goals are set together with your mentor.')});
    grid.appendChild(a);
    requestAnimationFrame(function(){requestAnimationFrame(function(){
      Array.prototype.forEach.call(grid.querySelectorAll('.meter i'),function(i){i.style.width=i.getAttribute('data-w')+'%'});
    })});
  }

  var C=2*Math.PI*70,shown=0;
  function hero(){
    var s=SKILLS.filter(function(x){return x.id===cur})[0];
    $('curName').textContent=s.name;$('curArea').textContent=s.area;$('curBlurb').textContent=s.blurb;$('curNext').textContent=s.next;
    $('curLevel').textContent=lvl(s.p);$('curLvlPill').textContent=lvl(s.p);
    $('hfS').textContent=s.sess;$('hfT').textContent=s.time;$('hfL').textContent=s.last;$('curMs').textContent=s.ms;
    var li=s.p<34?0:s.p<67?1:2;for(var q=0;q<3;q++)$('lv'+q).className=q<=li?'on':'';
    $('ringLabel').setAttribute('aria-label',s.name+' progress '+s.p+' percent');
    $('bar').style.strokeDashoffset=C*(1-s.p/100);
    var from=shown,to=s.p,t0=null;
    function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/900);k=1-Math.pow(1-k,3);shown=Math.round(from+(to-from)*k);$('curPc').textContent=shown;if(k<1)requestAnimationFrame(f)}
    requestAnimationFrame(f);
  }

  function radar(){
    var cx=170,cy=140,R=96,n=SKILLS.length,svg=$('radar'),out='';
    function pt(i,r){var a=-Math.PI/2+i*2*Math.PI/n;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]}
    [.25,.5,.75,1].forEach(function(k){
      var pts=SKILLS.map(function(_,i){return pt(i,R*k).join(',')}).join(' ');
      out+='<polygon points="'+pts+'" style="fill:none;stroke:rgba(var(--fg),.16)"/>';
    });
    SKILLS.forEach(function(_,i){var p=pt(i,R);out+='<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0]+'" y2="'+p[1]+'" style="stroke:rgba(var(--fg),.13)"/>'});
    var poly=SKILLS.map(function(s,i){return pt(i,R*s.p/100).join(',')}).join(' ');
    out+='<polygon points="'+poly+'" style="fill:var(--green-soft);stroke:var(--green);stroke-width:2;stroke-linejoin:round"/>';
    SKILLS.forEach(function(s,i){
      var p=pt(i,R*s.p/100),on=s.id===cur;
      out+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(on?5.5:3.5)+'" style="fill:'+(on?'var(--green)':'var(--card)')+';stroke:var(--green);stroke-width:2"/>';
      var l=pt(i,R+24),anc=Math.abs(l[0]-cx)<6?'middle':(l[0]>cx?'start':'end');
      out+='<text class="'+(on?'on':'')+'" x="'+l[0]+'" y="'+(l[1]+4)+'" text-anchor="'+anc+'">'+s.name+'</text>';
    });
    svg.innerHTML=out;
  }

  function pick(id){cur=id;Array.prototype.forEach.call(grid.children,function(b,i){if(SKILLS[i])b.setAttribute('aria-pressed',SKILLS[i].id===id)});hero();radar();var s=SKILLS.filter(function(x){return x.id===id})[0];toast(s.name+' is now your focus. See it on Overview.')}

  function growMeters(){
    var m=grid.querySelectorAll('.meter i');
    Array.prototype.forEach.call(m,function(i){i.style.transition='none';i.style.width='0%'});
    void grid.offsetWidth;
    requestAnimationFrame(function(){Array.prototype.forEach.call(m,function(i){i.style.transition='';i.style.width=i.getAttribute('data-w')+'%'})});
  }
  var prevView=SV.onView;
  SV.onView=function(v){if(prevView)prevView(v);if(v==='skills')growMeters();if(v==='board'){renderBoard();animateXp($('xpB'))}if(v==='home'&&window.__xpReady)animateXp($('xpO'))};

  renderCards();hero();radar();

  /* ---------- XP, levels and leaderboard (sample data) ---------- */
  var me='You';
  var LV=[0,100,250,450,700,1000,1350,1750,2200,2700,3300];
  var LN=['Newcomer','Explorer','Maker','Builder','Thinker','Communicator','Collaborator','Pitcher','Innovator','Leader'];
  var MY={total:1230,week:185,streak:3,parts:[['Sessions attended',15,30],['Milestones finished',12,40],['Notebook pages',14,15],['Bugs fixed',9,10]]};
  var CLASS=[['Diya M.',1640,220,'#7A8F6B'],['Kabir S.',1505,260,'#5C7C99'],['Ananya R.',1390,150,'#A67C52'],['__ME__',1230,185,'var(--green)'],['Rohan P.',1185,120,'#8A6B8E'],['Meera K.',1060,175,'#B0705F'],['Ishaan T.',940,90,'#4F8A8B'],['Sara J.',870,135,'#9A7B3F'],['Vihaan D.',760,60,'#6E7FA3'],['Tara N.',640,110,'#7C9A6B']];
  var EARN=[['Attend a session',30,'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>'],['Finish a milestone',40,'<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>'],['Fill a notebook page',15,'<path d="M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2zM6 19a2 2 0 0 1 2-2h11M10 8h6"/>'],['Fix a bug',10,'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'],['Hackathon finale',250,'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>']];
  var RECENT=[['Session: Speak',30,'Yesterday'],['Notebook page',15,'Yesterday'],['Milestone: Think',40,'2 days ago'],['Bug fixed',10,'3 days ago'],['Session: Build',30,'3 days ago']];
  var period='week',podRun=0;
  function lvOf(x){var l=0;while(l<LV.length-1&&x>=LV[l+1])l++;return l}   /* 0-based */
  function lvInfo(x){var l=lvOf(x),lo=LV[l],hi=LV[l+1]||LV[l]+700;return {n:l+1,name:LN[Math.min(l,LN.length-1)],lo:lo,hi:hi,into:x-lo,span:hi-lo,left:hi-x}}
  function fmt(n){return n.toLocaleString('en-IN')}
  function board(){
    var list=CLASS.map(function(r){return {n:r[0]==='__ME__'?me:r[0],xp:period==='week'?r[2]:r[1],all:r[1],me:r[0]==='__ME__',c:r[3]}});
    list.sort(function(a,b){return b.xp-a.xp});list.forEach(function(r,i){r.rank=i+1});return list;
  }
  function myRank(p){var l=board();for(var i=0;i<l.length;i++)if(l[i].me)return {rank:i+1,of:l.length}}
  function ini(n){return n.charAt(0).toUpperCase()}
  var CUP='<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>';
  function xpCard(el,full){
    var L=lvInfo(MY.total),pct=Math.round(L.into/L.span*100);period==='week';
    var saved=period;period='all';var ra=myRank();period=saved;
    el.innerHTML='<div class="lvb" aria-hidden="true"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="none" stroke-width="3" class="t"/><circle cx="22" cy="22" r="19" fill="none" stroke-width="3" class="v" stroke-dasharray="119.4" stroke-dashoffset="119.4" data-p="'+pct+'" transform="rotate(-90 22 22)"/></svg><b>'+L.n+'</b><small>Level</small></div>'
     +'<div class="xm"><div class="xt"><b>Level '+L.n+' &middot; '+L.name+'<button type="button" class="qm" aria-label="How to earn XP" aria-haspopup="true" aria-expanded="false">?</button></b><span><em data-count="'+MY.total+'">0</em> XP total</span></div>'
     +'<div class="xtrack" role="progressbar" aria-valuemin="0" aria-valuemax="'+L.span+'" aria-valuenow="'+L.into+'" aria-label="Progress to level '+(L.n+1)+'"><i data-w="'+pct+'"></i></div>'
     +'<div class="xs"><span>'+fmt(L.into)+' / '+fmt(L.span)+' XP</span><span><b>'+fmt(L.left)+' XP</b> to Level '+(L.n+1)+'</span></div></div>'
     +'<div class="xk"><div><span class="label">This week</span><b>+'+MY.week+'<small> XP</small></b></div><div><span class="label">Streak</span><b>'+MY.streak+'<small> weeks</small></b></div><div><span class="label">All-time rank</span><b>#'+ra.rank+'<small> of '+ra.of+'</small></b></div></div>'
     +(full?'':'<button type="button" class="btn xgo" id="xpGo"><svg viewBox="0 0 24 24" aria-hidden="true">'+CUP+'</svg>Leaderboard</button>');
    el.querySelector('.qm').addEventListener('click',function(e){e.stopPropagation();togglePop(this)});
    if(!full){el.querySelector('#xpGo').addEventListener('click',function(){SV.show('board')})}
  }
  function animateXp(root){
    Array.prototype.forEach.call(root.querySelectorAll('.xtrack i,.lvb .v'),function(i){
      var w=i.getAttribute('data-w'),p=i.getAttribute('data-p');
      if(w!=null){i.style.transition='none';i.style.width='0%';void i.offsetWidth;requestAnimationFrame(function(){i.style.transition='';i.style.width=w+'%'})}
      if(p!=null){i.style.transition='none';i.style.strokeDashoffset=119.4;void i.getBoundingClientRect();requestAnimationFrame(function(){i.style.transition='';i.style.strokeDashoffset=119.4*(1-p/100)})}
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-count]'),function(e){
      var to=+e.getAttribute('data-count'),t0=null;
      if(document.documentElement.classList.contains('rm')){e.textContent=fmt(to);return}
      (function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/1000);k=1-Math.pow(1-k,3);e.textContent=fmt(Math.round(to*k));if(k<1)requestAnimationFrame(f)})(performance.now());
    });
  }
  function renderBoard(){
    var l=board(),top=l.slice(0,3),rest=l.slice(3),w=period==='week';
    $('tbW').setAttribute('aria-selected',w);$('tbA').setAttribute('aria-selected',!w);
    var order=[1,0,2],h=[74,100,56];
    $('podium').innerHTML=order.map(function(k,i){var r=top[k];return '<div class="pd p'+(k+1)+(r.me?' me':'')+'"><div class="pav" style="background:'+r.c+'">'+ini(r.n)+(k===0?'<svg class="crown" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4 4 5-7 5 7 4-4-2 10H5z"/></svg>':'')+'</div><b>'+r.n+(r.me?' <em>You</em>':'')+'</b><span>'+fmt(r.xp)+' XP</span><div class="pbar" data-h="'+h[i]+'"><i>'+(k+1)+'</i></div></div>'}).join('');
    var mx=l[0].xp;
    $('rows').setAttribute('start','4');
    $('rows').innerHTML=rest.map(function(r,i){var L=lvInfo(r.all);return '<li class="rw'+(r.me?' me':'')+'" style="--i:'+i+'"><span class="rk">'+r.rank+'</span><span class="rav" style="background:'+r.c+'">'+ini(r.n)+'</span><span class="rn"><b>'+r.n+'</b>'+(r.me?'<em>You</em>':'')+'<small>Level '+L.n+'</small></span><span class="rb" aria-hidden="true"><i data-w="'+Math.round(r.xp/mx*100)+'"></i></span><span class="rx">'+fmt(r.xp)+'<small> XP</small></span></li>'}).join('');
    requestAnimationFrame(function(){requestAnimationFrame(function(){
      Array.prototype.forEach.call($('podium').querySelectorAll('.pbar'),function(b){b.style.height=b.getAttribute('data-h')+'px'});
      Array.prototype.forEach.call($('rows').querySelectorAll('.rb i'),function(b){b.style.width=b.getAttribute('data-w')+'%'});
    })});
  }
  function renderSide(){
    $('recent').innerHTML=RECENT.map(function(e){return '<li><span class="en"><b>'+e[0]+'</b><small>'+e[2]+'</small></span><b class="ep">+'+e[1]+'</b></li>'}).join('');
  }
  var pop=document.createElement('div');pop.className='xpop';pop.id='earnPop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','How to earn XP');pop.hidden=true;
  pop.innerHTML='<b>How to earn XP</b><ul>'+EARN.map(function(e){return '<li><span>'+e[0]+'</span><em>+'+e[1]+'</em></li>'}).join('')+'</ul>';
  document.body.appendChild(pop);var popBtn=null;
  function closePop(){pop.hidden=true;if(popBtn){popBtn.setAttribute('aria-expanded','false');popBtn=null}}
  function togglePop(btn){
    if(popBtn===btn){closePop();return}closePop();popBtn=btn;btn.setAttribute('aria-expanded','true');pop.hidden=false;
    var r=btn.getBoundingClientRect(),w=pop.offsetWidth,x=Math.min(Math.max(12,r.left-12),innerWidth-w-12);
    pop.style.left=x+'px';pop.style.top=(r.bottom+8)+'px';
  }
  document.addEventListener('click',function(e){if(!pop.hidden&&!pop.contains(e.target))closePop()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pop.hidden){var b=popBtn;closePop();if(b)b.focus()}});
  window.addEventListener('resize',closePop);
  window.addEventListener('scroll',closePop,true);
  function renderAll(){xpCard($('xpO'),false);xpCard($('xpB'),true);renderBoard();renderSide();animateXp($('xpO'));if(!$('boardpage').hidden)animateXp($('xpB'))}
  $('tbW').addEventListener('click',function(){period='week';renderBoard()});
  $('tbA').addEventListener('click',function(){period='all';renderBoard()});
  window.__xpReady=true;renderAll();
})();
