(function(){
  var GEAR='<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>';
  window.CFG={role:'faculty',label:'Faculty',classRoom:true,
    fields:[['school','School','Your school name'],['cls','Classes you handle','e.g. 7A, 7B, 8A']],
    nav:[
      ['Overview','<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>','home'],
      ['Classes','<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'],
      ['Students','<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M18 14c1.8.7 3 2.4 3 4.5"/>'],
      ['Sessions','<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>'],
      ['Reports','<path d="M5 21V10M12 21V4M19 21v-8"/>'],
      '-',
      ['Settings',GEAR,'settings']
    ]};
  SV.init();
  var $=SV.$,toast=SV.toast;
  // average skill across students (sample)
  var AV=[['Build',58],['Speak',44],['Think',66],['Team up',41],['Pitch',27]],b='<div class="label" style="position:relative;z-index:1">Average skill across your students</div>';
  AV.forEach(function(a){b+='<div class="hb"><span>'+a[0]+'</span><div class="meter" aria-hidden="true"><i data-w="'+a[1]+'"></i></div><em>'+a[1]+'%</em></div>'});
  $('bars').innerHTML=b;
  // classes (sample)
  var CL=[['Class 7A','16 students','Speak',45],['Class 8A','16 students','Build',54]];
  var g=$('classes');
  CL.forEach(function(c){
    var x=document.createElement('button');x.type='button';x.className='card cl';
    x.innerHTML='<div class="row"><h3>'+c[0]+'<small>'+c[1]+'</small></h3><span class="chip">'+c[2]+'</span></div><div class="meter" aria-hidden="true"><i data-w="'+c[3]+'"></i></div><div class="m"><span>'+c[3]+'% through the term</span><span>Mentor: to be assigned</span></div>';
    x.addEventListener('click',function(){toast('Class pages are coming soon.')});
    g.appendChild(x);
  });
  var a=document.createElement('button');a.type='button';a.className='card cl add';a.innerHTML='<b>Add a class</b><span>Create a class and invite its students</span>';
  a.addEventListener('click',function(){toast('Adding classes is coming soon.')});g.appendChild(a);
  requestAnimationFrame(function(){requestAnimationFrame(function(){Array.prototype.forEach.call(document.querySelectorAll('.meter i'),function(i){i.style.width=i.getAttribute('data-w')+'%'})})});
})();
