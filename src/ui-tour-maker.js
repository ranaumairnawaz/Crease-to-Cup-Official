/* Multi-Format Tour Maker UI (TC.TourMakerUI)
 * Full-screen mobile-landscape responsive UI matching Matchday Cricket.
 * Uses persistent DOM nodes with targeted in-place updates so tapping teams,
 * Play As toggles, steppers, overs chips, and schedule controls is instant
 * and never destroys the clicked element or freezes touch capture.
 */
(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var _ov=null;

function h(tag,cls,attrs,kids){
  var el=document.createElement(tag);
  if(cls)el.className=cls;
  if(attrs){
    Object.keys(attrs).forEach(function(k){
      var v=attrs[k];
      if(k==='text')el.textContent=v===null||v===undefined?'':String(v);
      else if(k==='html')el.innerHTML=v||'';
      else if(v===true)el.setAttribute(k,'');
      else if(v!==false&&v!==null&&v!==undefined)el.setAttribute(k,String(v));
    });
  }
  if(kids!==undefined&&kids!==null){
    (Array.isArray(kids)?kids:[kids]).forEach(function(ch){
      if(!ch&&ch!==0)return;
      el.appendChild(typeof ch==='string'||typeof ch==='number'?document.createTextNode(String(ch)):ch);
    });
  }
  return el;
}
function sfx(name){try{if(TC.Audio&&typeof TC.Audio.sfx==='function')TC.Audio.sfx(name);}catch(e){}}
function toast(msg){
  try{if(TC.ModesUI&&typeof TC.ModesUI.toast==='function'){TC.ModesUI.toast(msg);return;}}catch(e){}
  try{if(TC.UI&&typeof TC.UI.toast==='function'){TC.UI.toast(msg);return;}}catch(e2){}
}
function closeOverlay(immediate){
  var old=_ov;
  _ov=null;
  if(immediate){
    try{
      if(old&&old.parentNode)old.parentNode.removeChild(old);
      var all=document.querySelectorAll('.rctm-ov');
      for(var i=0;i<all.length;i++){if(all[i]&&all[i].parentNode)all[i].parentNode.removeChild(all[i]);}
    }catch(e){}
    return;
  }
  if(!old||!old.parentNode)return;
  old.classList.remove('is-in');
  old.classList.add('is-leaving');
  old.style.pointerEvents='none';
  window.setTimeout(function(){if(old.parentNode)old.parentNode.removeChild(old);},220);
}
function mountOverlay(node){
  closeOverlay(true);
  var ov=h('div','rcct-ov rctm-ov',{role:'dialog','aria-modal':'true','aria-label':'Tour Maker'});
  ov.appendChild(node);
  (document.getElementById('ui-root')||document.body).appendChild(ov);
  void ov.offsetWidth;
  ov.classList.add('is-in');
  _ov=ov;
}

function buildMetaMap(catalog){
  var map={};
  (catalog||[]).forEach(function(t){if(t&&t.id)map[t.id]=t;});
  return map;
}
function metaFrom(map,id){
  if(map&&map[id])return map[id];
  try{if(TC.TourMaker&&typeof TC.TourMaker.teamMeta==='function')return TC.TourMaker.teamMeta(id);}catch(e){}
  return{id:id,name:String(id),short:String(id),code:String(id).slice(0,4).toUpperCase(),cat:'INTL',catLabel:'TEAM',kit:{}};
}
function safeVenueLabel(id){
  try{return TC.TourMaker.venueLabel(id);}catch(e){return'HOME GROUND';}
}

function badgeFor(id,size,metaMap){
  var sz=size||26;
  try{
    if(TC.RepTeams&&typeof TC.RepTeams.isRep==='function'&&TC.RepTeams.isRep(id)){
      var rw=h('span','rcct-badge rcct-badge--rep',{style:'width:'+sz+'px;height:'+sz+'px;flex:0 0 '+sz+'px'});
      rw.innerHTML=TC.RepTeams.emblemSvg(id,sz);
      return rw;
    }
    var m=metaFrom(metaMap,id);
    if(m.cat==='INTL'&&TC.Flags&&typeof TC.Flags.el==='function'){
      var fl=TC.Flags.el(m.code,{w:sz,h:Math.round(sz*0.67),rounded:2});
      if(fl){fl.classList.add('rcct-flag');fl.style.flex='0 0 auto';return fl;}
    }
    var bg=(m.kit&&(m.kit.shirt||m.kit.primary))||'#1B2E44';
    var bd=(m.kit&&(m.kit.accent||m.kit.secondary))||'#2CE0D4';
    return h('span','rcct-badge rcct-badge--code',{
      style:'width:'+sz+'px;height:'+Math.round(sz*0.72)+'px;flex:0 0 auto;background:'+bg+';border-color:'+bd+';font-size:'+Math.max(8,Math.round(sz*0.3))+'px'
    },String(m.code||id).slice(0,4).toUpperCase());
  }catch(e){
    return h('span','rcct-badge rcct-badge--code',{
      style:'width:'+sz+'px;height:'+Math.round(sz*0.72)+'px;flex:0 0 auto;background:#1B2E44;border-color:#2CE0D4;font-size:'+Math.max(8,Math.round(sz*0.3))+'px'
    },String(id||'TM').slice(0,4).toUpperCase());
  }
}

function showScorecardModal(parentShell,title,innA,innB,res,metaMap){
  var old=parentShell.querySelector('.rcct-sc-ov');
  if(old&&old.parentNode)old.parentNode.removeChild(old);
  var TM=TC.TourMaker;
  function renderInn(inn){
    if(!inn)return null;
    var m=metaFrom(metaMap,inn.teamId);
    var wrap=h('div','rcct-sc-inn');
    wrap.appendChild(h('div','rcct-sc-ihdr',null,[
      badgeFor(inn.teamId,22,metaMap),
      h('b',null,{text:m.name}),
      h('span','num',{text:inn.runs+'/'+inn.wkts+' ('+TM.fmtOv(inn.balls)+' OV)'})
    ]));
    var bt=h('table','rcct-tbl rcct-sc-tbl');
    bt.appendChild(h('thead',null,null,[h('tr',null,null,[
      h('th',null,{text:'BATTER'}),h('th',null,{text:'R'}),h('th',null,{text:'B'}),
      h('th',null,{text:'4s'}),h('th',null,{text:'6s'}),h('th',null,{text:'SR'})
    ])]));
    var tb=h('tbody');
    (inn.batters||[]).forEach(function(b){
      var sr=b.balls>0?Math.round((b.runs*100)/b.balls):0;
      tb.appendChild(h('tr',b.out?'':'is-you',null,[
        h('td','rcct-sc-name',null,[h('b',null,{text:b.name}),h('small',null,{text:b.out?String(b.how||'out'):'not out'})]),
        h('td','num rcct-td-pts',{text:String(b.runs)}),
        h('td','num',{text:String(b.balls)}),
        h('td','num',{text:String(b.fours|0)}),
        h('td','num',{text:String(b.sixes|0)}),
        h('td','num',{text:String(sr)})
      ]));
    });
    bt.appendChild(tb);
    wrap.appendChild(bt);
    if(inn.bowlers&&inn.bowlers.length){
      var wt=h('table','rcct-tbl rcct-sc-tbl');
      wt.appendChild(h('thead',null,null,[h('tr',null,null,[
        h('th',null,{text:'BOWLER'}),h('th',null,{text:'O'}),h('th',null,{text:'R'}),
        h('th',null,{text:'W'}),h('th',null,{text:'ECON'})
      ])]));
      var wb=h('tbody');
      inn.bowlers.forEach(function(w){
        var econ=w.balls>0?(w.runs*6/w.balls).toFixed(1):'0.0';
        wb.appendChild(h('tr',null,null,[
          h('td','rcct-sc-name',null,[h('b',null,{text:w.name})]),
          h('td','num',{text:TM.fmtOv(w.balls)}),
          h('td','num',{text:String(w.runs)}),
          h('td','num rcct-td-pts',{text:String(w.wickets)}),
          h('td','num',{text:econ})
        ]));
      });
      wt.appendChild(wb);
      wrap.appendChild(wt);
    }
    return wrap;
  }
  var xB=h('button','rcct-x',{type:'button','aria-label':'Close scorecard'},'\u2715');
  var box=h('div','rcct-sc-card',null,[
    h('div','rcct-head',null,[
      h('div','rcct-head-l',null,[
        h('span','rcct-kicker',{text:(res&&res.summary)||'MATCH SCORECARD'}),
        h('h3','rcct-title',{text:title})
      ]),
      xB
    ]),
    h('div','rcct-sc-body',null,[renderInn(innA),renderInn(innB)])
  ]);
  var ov=h('div','rcct-sc-ov',{role:'dialog','aria-modal':'true'},[box]);
  var closeSc=function(){
    ov.classList.remove('is-in');ov.classList.add('is-leaving');
    window.setTimeout(function(){if(ov.parentNode)ov.parentNode.removeChild(ov);},190);
  };
  xB.addEventListener('click',closeSc);
  ov.addEventListener('click',function(ev){if(ev.target===ov)closeSc();});
  parentShell.appendChild(ov);
  void ov.offsetWidth;
  ov.classList.add('is-in');
}

var CAT_LABELS={
  ALL:'ALL',INTL:'INTL',REP:'ALL-STARS',IPL:'IPL',PSL:'PSL',
  BBL:'BBL',SA20:'SA20',CPL:'CPL',ILT20:'ILT20',HUNDRED:'100'
};

function openTeamPickerModal(shell,role,catalog,metaMap,currentId,otherId,onPick){
  var old=shell.querySelector('.rctm-picker-ov');
  if(old&&old.parentNode)old.parentNode.removeChild(old);

  var cats=['ALL'];
  var seenCat={ALL:true};
  catalog.forEach(function(t){
    var c=String(t.cat||'INTL').toUpperCase();
    if(!seenCat[c]){seenCat[c]=true;cats.push(c);}
  });

  var activeCat='ALL';
  var q='';

  var xB=h('button','rcct-x',{type:'button','aria-label':'Close team picker'},'\u2715');
  var searchIn=h('input','rcct-input rctm-picker-search',{type:'search',placeholder:'Search country, city, or team\u2026'});
  var catBar=h('div','rctm-picker-cats');
  var grid=h('div','rctm-picker-grid');
  var countEl=h('span','rcct-count num');

  var catBtns={};
  cats.forEach(function(c){
    var lbl=CAT_LABELS[c]||c;
    var btn=h('button','rctm-catbtn'+(c===activeCat?' is-on':''),{type:'button','data-cat':c},lbl);
    btn.addEventListener('click',function(){
      activeCat=c;
      Object.keys(catBtns).forEach(function(k){catBtns[k].classList.toggle('is-on',k===activeCat);});
      sfx('ui_tap');
      renderGrid();
    });
    catBtns[c]=btn;
    catBar.appendChild(btn);
  });

  var ov=h('div','rctm-picker-ov',{role:'dialog','aria-modal':'true','aria-label':'Select Team'});
  var closePicker=function(){
    ov.classList.remove('is-in');ov.classList.add('is-leaving');
    window.setTimeout(function(){if(ov.parentNode)ov.parentNode.removeChild(ov);},190);
  };

  function renderGrid(){
    grid.innerHTML='';
    var query=String(q||'').toLowerCase().trim();
    var filtered=catalog.filter(function(t){
      if(activeCat!=='ALL'&&String(t.cat||'INTL').toUpperCase()!==activeCat)return false;
      if(!query)return true;
      var hay=(t.name+' '+t.short+' '+t.code+' '+(t.catLabel||t.cat||'')).toLowerCase();
      return hay.indexOf(query)>=0;
    });
    countEl.textContent=filtered.length+' TEAMS';
    if(!filtered.length){
      grid.appendChild(h('div','rcct-muted rctm-picker-empty',{text:'No matching teams found.'}));
      return;
    }
    var frag=document.createDocumentFragment();
    filtered.forEach(function(t){
      var isSel=t.id===currentId;
      var isOpp=t.id===otherId;
      var card=h('button','rctm-pcard'+(isSel?' is-on':'')+(isOpp?' is-opp':''),{type:'button','data-team':t.id},[
        badgeFor(t.id,30,metaMap),
        h('span','rcct-tinfo',null,[
          h('b',null,{text:t.name}),
          h('small',null,{text:(t.catLabel||t.cat)+(isOpp?' · SWAP OPPONENT':'')})
        ]),
        h('span','rcct-tchk',{text:isSel?'\u2713':(isOpp?'\u21C4':'+')})
      ]);
      card.addEventListener('click',function(){
        sfx('ui_tap');
        closePicker();
        onPick(t.id);
      });
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  searchIn.addEventListener('input',function(){q=searchIn.value;renderGrid();});
  xB.addEventListener('click',function(){sfx('ui_back');closePicker();});
  ov.addEventListener('click',function(ev){if(ev.target===ov){sfx('ui_back');closePicker();}});

  var box=h('div','rctm-picker-card',null,[
    h('div','rcct-head',null,[
      h('div','rcct-head-l',null,[
        h('span','rcct-kicker',{text:'TOUR MAKER TEAM SELECTION'}),
        h('h3','rcct-title',{text:'SELECT '+(role==='touring'?'TOURING SIDE':'HOST NATION')})
      ]),
      h('div','rctm-hacts',null,[countEl,xB])
    ]),
    h('div','rctm-picker-tools',null,[searchIn,catBar]),
    grid
  ]);
  ov.appendChild(box);
  renderGrid();
  shell.appendChild(ov);
  void ov.offsetWidth;
  ov.classList.add('is-in');
}

function open(opts){
  opts=opts||{};
  var TM=TC.TourMaker;
  if(!TM){toast('Tour Maker unavailable.');return;}
  var saved=TM.list();
  if(opts.tourId&&TM.get(opts.tourId)){openHub(opts.tourId,opts);return;}
  if(opts.mode==='builder'||!saved.length){openBuilder(opts);return;}
  openHub(saved[0].id,opts);
}

function openBuilder(opts){
  opts=opts||{};
  var TM=TC.TourMaker;
  if(!TM){toast('Tour Maker unavailable.');return;}
  var catalog=TM.teamCatalog()||[];
  var metaMap=buildMetaMap(catalog);

  var st={
    touringTeam:'PAK',
    hostTeam:'NZL',
    userTeam:'PAK',
    t20Count:5,
    odiCount:3,
    testCount:2,
    t20Overs:20,
    odiOvers:50,
    testOvers:15,
    order:['T20','ODI','TEST'],
    schedule:[],
    name:'',
    err:''
  };
  if(!metaMap[st.touringTeam]&&catalog[0])st.touringTeam=catalog[0].id;
  if(!metaMap[st.hostTeam]&&catalog[1])st.hostTeam=catalog[1].id;
  if(st.hostTeam===st.touringTeam&&catalog[1])st.hostTeam=catalog[1].id;
  if(st.userTeam!==st.touringTeam&&st.userTeam!==st.hostTeam)st.userTeam=st.touringTeam;

  function rebuild(){
    st.schedule=TM.buildSchedule({
      touringTeam:st.touringTeam,hostTeam:st.hostTeam,
      t20Count:st.t20Count,odiCount:st.odiCount,testCount:st.testCount,
      t20Overs:st.t20Overs,odiOvers:st.odiOvers,testOvers:st.testOvers,
      order:st.order
    });
  }
  rebuild();

  var shell=h('div','rcct-shell rctm-shell');
  var saved=TM.list();

  var closeB=h('button','rcct-x',{type:'button','aria-label':'Close'},'\u2715');
  closeB.addEventListener('click',function(){closeOverlay();if(typeof opts.onBack==='function')opts.onBack();});
  var savedB=saved.length?h('button','rcct-btn rcct-btn--ghost rcct-btn--sm',{type:'button'},'SAVED TOURS ('+saved.length+')'):null;
  if(savedB)savedB.addEventListener('click',function(){openHub(saved[0].id,opts);});

  var head=h('header','rcct-head',null,[
    h('div','rcct-head-l',null,[
      h('span','rcct-kicker',{text:'MULTI-FORMAT BILATERAL SERIES'}),
      h('h2','rcct-title',{text:'TOUR MAKER'})
    ]),
    h('div','rctm-hacts',null,[savedB,closeB])
  ]);

  /* Persistent team selector cards & swap button */
  var tourBadgeSlot=h('span','rctm-tc-badge');
  var tourNameEl=h('b');
  var pickTourB=h('button','rctm-teamcard',{type:'button','data-pick':'touring'},[
    tourBadgeSlot,
    h('span','rctm-tc-txt',null,[h('small',null,{text:'TOURING SIDE'}),tourNameEl]),
    h('span','rctm-tc-edit',{text:'CHANGE'})
  ]);

  var swapB=h('button','rctm-swap',{type:'button',title:'Swap touring and host teams','aria-label':'Swap teams'},'\u21C4');

  var hostBadgeSlot=h('span','rctm-tc-badge');
  var hostNameEl=h('b');
  var pickHostB=h('button','rctm-teamcard',{type:'button','data-pick':'host'},[
    hostBadgeSlot,
    h('span','rctm-tc-txt',null,[h('small',null,{text:'HOST NATION'}),hostNameEl]),
    h('span','rctm-tc-edit',{text:'CHANGE'})
  ]);

  /* Persistent Play As segmented buttons */
  var playTourB=h('button','rcct-segbtn',{type:'button','data-playas':'touring'});
  var playHostB=h('button','rcct-segbtn',{type:'button','data-playas':'host'});
  var youRow=h('div','rcct-seg rctm-you',null,[playTourB,playHostB]);

  /* Persistent format steppers & overs chip rows */
  var fmtRefs={};
  function makeStepperRow(label,countKey,min,max,ovKey,ovOpts){
    var minus=h('button','rcct-stepbtn',{type:'button','aria-label':'Decrease '+label+' matches'},'\u2212');
    var valEl=h('span','rcct-stepval num');
    var plus=h('button','rcct-stepbtn',{type:'button','aria-label':'Increase '+label+' matches'},'+');
    var ovChips=h('div','rctm-ovchips');
    var ovBtns={};
    ovOpts.forEach(function(ov){
      var cb=h('button','rcct-chip',{type:'button','data-ov':ov},ov+' OV');
      cb.addEventListener('click',function(){
        st[ovKey]=ov;
        st.err='';
        rebuild();
        sfx('ui_tap');
        updateUI();
      });
      ovBtns[ov]=cb;
      ovChips.appendChild(cb);
    });
    minus.addEventListener('click',function(){
      if(st[countKey]<=min)return;
      st[countKey]=Math.max(min,st[countKey]-1);
      st.err='';
      rebuild();
      sfx('ui_tap');
      updateUI();
    });
    plus.addEventListener('click',function(){
      if(st[countKey]>=max)return;
      st[countKey]=Math.min(max,st[countKey]+1);
      st.err='';
      rebuild();
      sfx('ui_tap');
      updateUI();
    });
    fmtRefs[countKey]={valEl:valEl,ovChips:ovChips,ovBtns:ovBtns,ovKey:ovKey,minus:minus,plus:plus,min:min,max:max};
    return h('div','rctm-fmtrow',null,[
      h('div','rctm-fmttop',null,[
        h('span','rctm-fmtlbl',{text:label}),
        h('div','rcct-stepper',null,[minus,valEl,plus])
      ]),
      ovChips
    ]);
  }

  /* Persistent leg order chips */
  var orderList=[['T20','ODI','TEST'],['TEST','ODI','T20'],['ODI','T20','TEST'],['T20','TEST','ODI']];
  var orderBtns={};
  var orderPresets=h('div','rctm-order',null,orderList.map(function(ord){
    var key=ord.join('\u2192');
    var ob=h('button','rcct-chip',{type:'button','data-order':key},ord.join(' \u2192 '));
    ob.addEventListener('click',function(){
      st.order=ord.slice();
      st.err='';
      rebuild();
      sfx('ui_tap');
      updateUI();
    });
    orderBtns[key]=ob;
    return ob;
  }));

  var nameIn=h('input','rcct-input',{type:'text',maxlength:'52',value:st.name});
  nameIn.addEventListener('input',function(){st.name=nameIn.value;});

  var leftCol=h('div','rcct-col rcct-col--cfg',null,[
    h('div','rcct-field',null,[
      h('label','rcct-lbl',{text:'TEAMS & SIDE'}),
      h('div','rctm-vs',null,[pickTourB,swapB,pickHostB]),
      youRow
    ]),
    h('div','rcct-field',null,[
      h('label','rcct-lbl',{text:'MATCHES PER FORMAT (MIX T20, ODI & TEST)'}),
      makeStepperRow('T20I','t20Count',0,7,'t20Overs',[2,5,10,20]),
      makeStepperRow('ODI','odiCount',0,5,'odiOvers',[5,10,20,50]),
      makeStepperRow('TEST','testCount',0,5,'testOvers',[10,15,30])
    ]),
    h('div','rcct-field',null,[h('label','rcct-lbl',{text:'LEG ORDER'}),orderPresets]),
    h('div','rcct-field',null,[h('label','rcct-lbl',{text:'TOUR TITLE'}),nameIn])
  ]);

  /* Persistent schedule column */
  var schedTitleEl=h('span','rcct-lbl');
  var schedCountEl=h('span','rcct-count num');
  var schedList=h('div','rctm-sched');
  var rightCol=h('div','rcct-col rcct-col--teams',null,[
    h('div','rcct-thdr',null,[schedTitleEl,schedCountEl]),
    schedList
  ]);

  /* Persistent footer */
  var footInfoEl=h('span','rcct-muted');
  var cancelB=h('button','rcct-btn rcct-btn--ghost',{type:'button'},'CANCEL');
  cancelB.addEventListener('click',function(){closeOverlay();if(typeof opts.onBack==='function')opts.onBack();});
  var goB=h('button','rcct-btn rcct-btn--go',{type:'button'},'CREATE & START TOUR');
  goB.addEventListener('click',function(){
    var res=TM.create(st);
    if(!res||res.error){
      st.err=(res&&res.error)||'Could not create tour.';
      updateUI();
      return;
    }
    sfx('ui_confirm');
    toast('Tour created!');
    openHub(res.id,opts);
  });
  var foot=h('footer','rcct-foot',null,[
    h('div','rcct-foot-info',null,[footInfoEl]),
    h('div','rcct-foot-btns',null,[cancelB,goB])
  ]);

  /* Wire team selector & Play As actions */
  pickTourB.addEventListener('click',function(){
    sfx('ui_tap');
    openTeamPickerModal(shell,'touring',catalog,metaMap,st.touringTeam,st.hostTeam,function(pickedId){
      var wasUserTour=st.userTeam===st.touringTeam;
      if(pickedId===st.hostTeam){
        var prevTour=st.touringTeam;
        st.touringTeam=pickedId;
        st.hostTeam=prevTour;
      }else{
        st.touringTeam=pickedId;
      }
      if(wasUserTour||st.userTeam!==st.hostTeam)st.userTeam=st.touringTeam;
      st.err='';
      rebuild();
      updateUI();
    });
  });

  pickHostB.addEventListener('click',function(){
    sfx('ui_tap');
    openTeamPickerModal(shell,'host',catalog,metaMap,st.hostTeam,st.touringTeam,function(pickedId){
      var wasUserHost=st.userTeam===st.hostTeam;
      if(pickedId===st.touringTeam){
        var prevHost=st.hostTeam;
        st.hostTeam=pickedId;
        st.touringTeam=prevHost;
      }else{
        st.hostTeam=pickedId;
      }
      if(wasUserHost||st.userTeam!==st.touringTeam)st.userTeam=st.hostTeam;
      st.err='';
      rebuild();
      updateUI();
    });
  });

  swapB.addEventListener('click',function(){
    var tmp=st.touringTeam;
    st.touringTeam=st.hostTeam;
    st.hostTeam=tmp;
    st.err='';
    rebuild();
    sfx('ui_tap');
    updateUI();
  });

  playTourB.addEventListener('click',function(){
    st.userTeam=st.touringTeam;
    sfx('ui_tap');
    updateUI();
  });

  playHostB.addEventListener('click',function(){
    st.userTeam=st.hostTeam;
    sfx('ui_tap');
    updateUI();
  });

  function renderSchedule(tMeta,hMeta){
    schedList.innerHTML='';
    schedTitleEl.textContent='TOUR SCHEDULE ('+st.schedule.length+' MATCHES)';
    schedCountEl.textContent=st.t20Count+' T20 \u00B7 '+st.odiCount+' ODI \u00B7 '+st.testCount+' TEST';
    if(!st.schedule.length){
      schedList.appendChild(h('div','rcct-muted',{text:'Add at least 1 match on the left to build your tour schedule.'}));
      return;
    }
    var frag=document.createDocumentFragment();
    st.schedule.forEach(function(m,idx){
      var upB=h('button','rctm-mvbtn',{type:'button',disabled:idx===0,'aria-label':'Move up'},'\u25B2');
      var dnB=h('button','rctm-mvbtn',{type:'button',disabled:idx===st.schedule.length-1,'aria-label':'Move down'},'\u25BC');
      upB.addEventListener('click',function(){
        if(idx<=0)return;
        var tmp=st.schedule[idx-1];st.schedule[idx-1]=st.schedule[idx];st.schedule[idx]=tmp;
        TM.renumberSchedule(st.schedule);
        sfx('ui_tap');
        renderSchedule(metaFrom(metaMap,st.touringTeam),metaFrom(metaMap,st.hostTeam));
      });
      dnB.addEventListener('click',function(){
        if(idx>=st.schedule.length-1)return;
        var tmp=st.schedule[idx+1];st.schedule[idx+1]=st.schedule[idx];st.schedule[idx]=tmp;
        TM.renumberSchedule(st.schedule);
        sfx('ui_tap');
        renderSchedule(metaFrom(metaMap,st.touringTeam),metaFrom(metaMap,st.hostTeam));
      });
      frag.appendChild(h('div','rctm-srow rctm-srow--'+m.format.toLowerCase(),null,[
        h('span','rctm-snum num',{text:'#'+m.num}),
        h('span','rctm-sfmt rctm-sfmt--'+m.format.toLowerCase(),{text:m.format}),
        h('span','rctm-sinfo',null,[
          h('b',null,{text:m.label+' \u00B7 '+tMeta.short+' vs '+hMeta.short}),
          h('small',null,{text:safeVenueLabel(m.venue)+' \u00B7 '+m.overs+(m.format==='TEST'?' OV LAST DAY':' OV')})
        ]),
        h('div','rctm-smv',null,[upB,dnB])
      ]));
    });
    schedList.appendChild(frag);
  }

  function updateUI(){
    try{
      var tMeta=metaFrom(metaMap,st.touringTeam);
      var hMeta=metaFrom(metaMap,st.hostTeam);
      if(st.userTeam!==st.touringTeam&&st.userTeam!==st.hostTeam)st.userTeam=st.touringTeam;

      tourBadgeSlot.innerHTML='';
      tourBadgeSlot.appendChild(badgeFor(st.touringTeam,32,metaMap));
      tourNameEl.textContent=tMeta.name;

      hostBadgeSlot.innerHTML='';
      hostBadgeSlot.appendChild(badgeFor(st.hostTeam,32,metaMap));
      hostNameEl.textContent=hMeta.name;

      playTourB.textContent='PLAY AS '+tMeta.short;
      playTourB.classList.toggle('is-on',st.userTeam===st.touringTeam);
      playHostB.textContent='PLAY AS '+hMeta.short;
      playHostB.classList.toggle('is-on',st.userTeam===st.hostTeam);

      nameIn.placeholder=tMeta.name+' tour of '+hMeta.name+' (optional)';

      Object.keys(fmtRefs).forEach(function(key){
        var r=fmtRefs[key];
        var v=st[key];
        r.valEl.textContent=v+' '+(v===1?'MATCH':'MATCHES');
        r.minus.disabled=v<=r.min;
        r.plus.disabled=v>=r.max;
        r.ovChips.style.display=v>0?'':'none';
        Object.keys(r.ovBtns).forEach(function(ov){
          r.ovBtns[ov].classList.toggle('is-on',Number(ov)===st[r.ovKey]);
        });
      });

      var activeOrdKey=st.order.join('\u2192');
      Object.keys(orderBtns).forEach(function(k){
        orderBtns[k].classList.toggle('is-on',k===activeOrdKey);
      });

      renderSchedule(tMeta,hMeta);

      if(st.err){
        footInfoEl.className='rcct-err';
        footInfoEl.textContent=st.err;
      }else{
        footInfoEl.className='rcct-muted';
        footInfoEl.textContent=st.schedule.length+' matches scheduled \u00B7 tap team cards to swap sides';
      }
      goB.disabled=st.schedule.length===0;
    }catch(e){
      footInfoEl.className='rcct-err';
      footInfoEl.textContent='Could not refresh tour preview.';
    }
  }

  shell.appendChild(head);
  shell.appendChild(h('div','rcct-body rcct-create-grid',null,[leftCol,rightCol]));
  shell.appendChild(foot);
  updateUI();
  mountOverlay(shell);
}

function openHub(tourId,opts){
  opts=opts||{};
  var TM=TC.TourMaker;
  if(!TM){toast('Tour Maker unavailable.');return;}
  var metaMap=buildMetaMap(TM.teamCatalog()||[]);
  var confirmDel=false;
  var simming=false;
  var activeTab=opts.tab==='stats'?'stats':'schedule';
  var statsFmt='ALL';
  var shell=h('div','rcct-shell rctm-shell');

  function paint(){
    try{
      var tour=TM.get(tourId);
      if(!tour){
        var all=TM.list();
        if(all.length){tourId=all[0].id;tour=all[0];}
        else{openBuilder(opts);return;}
      }
      var aMeta=metaFrom(metaMap,tour.touringTeam),bMeta=metaFrom(metaMap,tour.hostTeam);
      var tal=TM.tallyOf(tour);

      var closeB=h('button','rcct-x',{type:'button','aria-label':'Close'},'\u2715');
      closeB.addEventListener('click',function(){closeOverlay();if(typeof opts.onBack==='function')opts.onBack();});
      var newB=h('button','rcct-btn rcct-btn--go rcct-btn--sm',{type:'button'},'+ NEW TOUR');
      newB.addEventListener('click',function(){openBuilder(opts);});

      var head=h('header','rcct-head',null,[
        h('div','rcct-head-l',null,[
          h('span','rcct-kicker',{text:tal.all.played+'/'+tal.all.total+' PLAYED'+(tour.status==='complete'?' \u00B7 TOUR COMPLETE':'')}),
          h('h2','rcct-title',{text:String(tour.name).toUpperCase()})
        ]),
        h('div','rctm-hacts',null,[newB,closeB])
      ]);

      var allTours=TM.list();
      var switcher=allTours.length>1?h('div','rctm-switch',null,allTours.map(function(t){
        var sb=h('button','rcct-chip'+(t.id===tour.id?' is-on':''),{type:'button'},t.name);
        sb.addEventListener('click',function(){tourId=t.id;confirmDel=false;sfx('ui_tap');paint();});
        return sb;
      })):null;

      var fmtChips=h('div','rctm-tal-fmts');
      ['T20','ODI','TEST'].forEach(function(f){
        var x=tal[f];
        if(!x.total)return;
        fmtChips.appendChild(h('div','rctm-tal-pill rctm-tchip--'+f.toLowerCase(),null,[
          h('span','rctm-sfmt rctm-sfmt--'+f.toLowerCase(),{text:f}),
          h('b','num',{text:aMeta.short+' '+x.a+'\u2013'+x.b+' '+bMeta.short+(x.d?' ('+x.d+'D)':'')}),
          h('small',{text:x.played+'/'+x.total})
        ]));
      });
      var banner=h('div','rctm-tally',null,[
        h('div','rctm-tal-main',null,[
          h('div','rctm-tal-side',null,[badgeFor(tour.touringTeam,34,metaMap),h('span',null,{text:aMeta.short}),h('b','num',{text:String(tal.all.a)})]),
          h('span','rctm-tal-vs',{text:'VS'}),
          h('div','rctm-tal-side',null,[badgeFor(tour.hostTeam,34,metaMap),h('span',null,{text:bMeta.short}),h('b','num',{text:String(tal.all.b)})])
        ]),
        fmtChips
      ]);

      var delB=h('button','rcct-actbtn rcct-actbtn--danger',{type:'button'},confirmDel?'CONFIRM DELETE?':'DELETE TOUR');
      delB.addEventListener('click',function(){
        if(!confirmDel){confirmDel=true;paint();return;}
        TM.remove(tour.id);sfx('ui_back');toast('Tour deleted');
        var rem=TM.list();
        if(rem.length)openHub(rem[0].id,opts);else openBuilder(opts);
      });
      var simAllB=h('button','rcct-actbtn',{type:'button',disabled:simming||tal.all.played>=tal.all.total},simming?'SIMULATING\u2026':'SIM REMAINING');
      simAllB.addEventListener('click',function(){
        if(simming)return;
        simming=true;paint();
        root.setTimeout(function(){
          tour.schedule.forEach(function(m){if(!m.played)TM.simulateMatch(tour,m.id);});
          simming=false;toast('Remaining matches simulated');paint();
        },30);
      });

      var tabs=h('div','rcct-tabs');
      [{id:'schedule',l:'SCHEDULE'},{id:'stats',l:'STATS'}].forEach(function(td){
        var tb=h('button','rcct-tab'+(activeTab===td.id?' is-on':''),{type:'button'},td.l);
        tb.addEventListener('click',function(){activeTab=td.id;sfx('ui_tap');paint();});
        tabs.appendChild(tb);
      });

      var bar=h('div','rcct-bar',null,[
        h('div','rctm-bar-l',null,[tabs,switcher].filter(Boolean)),
        h('div','rcct-bar-acts',null,[simAllB,delB])
      ]);

      var bodyWrap=h('div','rcct-body rcct-hub-body');
      bodyWrap.appendChild(banner);

      if(activeTab==='stats'){
        var fmtBar=h('div','rctm-stats-fmts');
        ['ALL','T20','ODI','TEST'].forEach(function(fc){
          if(fc!=='ALL'&&(!tal[fc]||!tal[fc].total))return;
          var fb=h('button','rcct-chip'+(statsFmt===fc?' is-on':''),{type:'button'},fc);
          fb.addEventListener('click',function(){statsFmt=fc;sfx('ui_tap');paint();});
          fmtBar.appendChild(fb);
        });
        bodyWrap.appendChild(fmtBar);

        var stData=typeof TM.computeStats==='function'?TM.computeStats(tour,statsFmt):{topRuns:[],topWickets:[],fastest50:[],fastest100:[],topSixes:[]};
        var sGrid=h('div','rcct-stats-grid');
        function board(title,accent,cols,rows,emptyMsg,renderRow){
          var card=h('section','rcct-stat-card'+(accent?' rcct-stat-card--'+accent:''));
          card.appendChild(h('h3','rcct-stat-hdr',{text:title}));
          if(!rows||!rows.length){
            card.appendChild(h('div','rcct-stat-empty',{text:emptyMsg}));
            return card;
          }
          var tbl=h('table','rcct-tbl rcct-stat-tbl');
          tbl.appendChild(h('thead',null,null,[h('tr',null,null,cols.map(function(c){return h('th',null,{text:c});}))]));
          var tb=h('tbody');
          rows.forEach(function(r,idx){tb.appendChild(renderRow(r,idx));});
          tbl.appendChild(tb);
          card.appendChild(tbl);
          return card;
        }
        sGrid.appendChild(board(
          'TOP 5 RUN SCORERS','runs',['#','PLAYER','INNS','RUNS','HS','SR'],
          stData.topRuns,'No matches played yet. Play or simulate to populate leaders.',
          function(r,i){
            var tm=metaFrom(metaMap,r.teamId);
            return h('tr',i===0?'is-q':'',null,[
              h('td','num',{text:String(i+1)}),
              h('td','rcct-sc-name',null,[h('b',null,{text:r.name}),h('small',null,{text:tm.short+' \u00b7 AVG '+r.avg.toFixed(1)})]),
              h('td','num',{text:String(r.inns)}),
              h('td','num rcct-td-pts',{text:String(r.runs)}),
              h('td','num',{text:String(r.hs)}),
              h('td','num',{text:String(Math.round(r.sr))})
            ]);
          }
        ));
        sGrid.appendChild(board(
          'TOP 5 WICKET TAKERS','wkts',['#','PLAYER','INNS','WKTS','BEST','ECON'],
          stData.topWickets,'No wickets taken yet.',
          function(r,i){
            var tm=metaFrom(metaMap,r.teamId);
            return h('tr',i===0?'is-q':'',null,[
              h('td','num',{text:String(i+1)}),
              h('td','rcct-sc-name',null,[h('b',null,{text:r.name}),h('small',null,{text:tm.short})]),
              h('td','num',{text:String(r.inns)}),
              h('td','num rcct-td-pts',{text:String(r.wickets)}),
              h('td','num',{text:r.best||'0/0'}),
              h('td','num',{text:r.econ.toFixed(1)})
            ]);
          }
        ));
        sGrid.appendChild(board(
          'TOP 5 FASTEST 50s','f50',['#','PLAYER','BALLS','SCORE'],
          stData.fastest50,'No fifties recorded yet.',
          function(r,i){
            var tm=metaFrom(metaMap,r.teamId);
            return h('tr',i===0?'is-q':'',null,[
              h('td','num',{text:String(i+1)}),
              h('td','rcct-sc-name',null,[h('b',null,{text:r.name}),h('small',null,{text:tm.short+' \u00b7 '+r.label})]),
              h('td','num rcct-td-pts',{text:r.balls+' b'}),
              h('td','num',{text:String(r.runs)})
            ]);
          }
        ));
        sGrid.appendChild(board(
          'TOP 5 FASTEST 100s','f100',['#','PLAYER','BALLS','SCORE'],
          stData.fastest100,'No centuries recorded yet.',
          function(r,i){
            var tm=metaFrom(metaMap,r.teamId);
            return h('tr',i===0?'is-q':'',null,[
              h('td','num',{text:String(i+1)}),
              h('td','rcct-sc-name',null,[h('b',null,{text:r.name}),h('small',null,{text:tm.short+' \u00b7 '+r.label})]),
              h('td','num rcct-td-pts',{text:r.balls+' b'}),
              h('td','num',{text:String(r.runs)})
            ]);
          }
        ));
        sGrid.appendChild(board(
          'TOP 5 SIX HITTERS','six',['#','PLAYER','INNS','6s','RUNS'],
          stData.topSixes,'No sixes recorded yet.',
          function(r,i){
            var tm=metaFrom(metaMap,r.teamId);
            return h('tr',i===0?'is-q':'',null,[
              h('td','num',{text:String(i+1)}),
              h('td','rcct-sc-name',null,[h('b',null,{text:r.name}),h('small',null,{text:tm.short})]),
              h('td','num',{text:String(r.inns)}),
              h('td','num rcct-td-pts',{text:String(r.sixes)}),
              h('td','num',{text:String(r.runs)})
            ]);
          }
        ));
        bodyWrap.appendChild(sGrid);
      }else{
        var fxList=h('div','rcct-fxlist');
        tour.schedule.forEach(function(m){
          var row=h('div','rcct-fx'+(m.played?' is-done':' is-user')+' rctm-fx--'+m.format.toLowerCase());
          var teamsEl=h('div','rcct-fx-teams',null,[
            h('div','rcct-fx-side'+(m.played&&m.res&&m.res.winner===tour.touringTeam?' is-win':''),null,[
              badgeFor(tour.touringTeam,24,metaMap),h('span',null,{text:aMeta.name}),
              m.played&&m.res?h('b','num',{text:m.res.testLine?(m.res.testLine.a1+' & '+m.res.testLine.a2):(m.res.aRuns+'/'+m.res.aWkts+' ('+TM.fmtOv(m.res.aBalls)+')')}):null
            ]),
            h('span','rcct-fx-vs',{text:'VS'}),
            h('div','rcct-fx-side'+(m.played&&m.res&&m.res.winner===tour.hostTeam?' is-win':''),null,[
              badgeFor(tour.hostTeam,24,metaMap),h('span',null,{text:bMeta.name}),
              m.played&&m.res?h('b','num',{text:m.res.testLine?(m.res.testLine.b1+' & '+m.res.testLine.b2):(m.res.bRuns+'/'+m.res.bWkts+' ('+TM.fmtOv(m.res.bBalls)+')')}):null
            ])
          ]);
          var acts=h('div','rcct-fx-acts');
          if(m.played&&m.res){
            acts.appendChild(h('span','rcct-fx-res',{text:m.res.summary||'COMPLETED'}));
            if(m.res.card){
              var scB=h('button','rcct-btn rcct-btn--ghost rcct-btn--sm',{type:'button'},'SCORECARD');
              scB.addEventListener('click',function(){
                showScorecardModal(shell,m.label+' \u00B7 '+aMeta.short+' vs '+bMeta.short,m.res.card.innA,m.res.card.innB,m.res,metaMap);
              });
              acts.appendChild(scB);
            }
          }else{
            var playB=h('button','rcct-btn rcct-btn--go rcct-btn--sm',{type:'button'},'PLAY');
            playB.addEventListener('click',function(){
              var launch=function(xiData){
                closeOverlay(true);
                try{if(TC.SquadXI&&typeof TC.SquadXI.close==='function')TC.SquadXI.close(true);}catch(e){}
                try{if(TC.ModesUI&&typeof TC.ModesUI.hideAll==='function')TC.ModesUI.hideAll();}catch(e2){}
                var ok=TM.playMatch(tour,m.id,function(updatedTour,finishedM){
                  openHub(tour.id,{onBack:opts.onBack,showResultMatch:finishedM||null});
                },xiData||null);
                if(!ok){toast('Could not launch match. Try simulating.');openHub(tour.id,opts);}
              };
              if(TC.SquadXI&&typeof TC.SquadXI.openMatchXI==='function'){
                var uTeam=tour.userTeam||tour.touringTeam;
                var oTeam=uTeam===tour.touringTeam?tour.hostTeam:tour.touringTeam;
                TC.SquadXI.openMatchXI({
                  teamId:uTeam,
                  label:metaFrom(metaMap,uTeam).short,
                  oppLabel:metaFrom(metaMap,oTeam).short,
                  title:m.label+' · PLAYING XI',
                  startLabel:'START MATCH',
                  onConfirm:launch
                });
                return;
              }
              launch(null);
            });
            var simB=h('button','rcct-btn rcct-btn--ghost rcct-btn--sm',{type:'button',disabled:simming},'SIM');
            simB.addEventListener('click',function(){
              if(simming)return;
              simming=true;paint();
              root.setTimeout(function(){TM.simulateMatch(tour,m.id);simming=false;sfx('ui_tap');paint();},20);
            });
            acts.appendChild(playB);acts.appendChild(simB);
          }
          row.appendChild(h('div','rcct-fx-top',null,[
            h('span','rcct-fx-lbl',{text:'MATCH '+m.num+' \u00B7 '+m.label+' \u00B7 '+safeVenueLabel(m.venue)}),
            h('span','rctm-sfmt rctm-sfmt--'+m.format.toLowerCase(),{text:m.format})
          ]));
          row.appendChild(teamsEl);
          row.appendChild(acts);
          fxList.appendChild(row);
        });
        bodyWrap.appendChild(fxList);
      }

      shell.innerHTML='';
      shell.appendChild(head);
      shell.appendChild(bar);
      shell.appendChild(bodyWrap);
    }catch(e){
      toast('Error loading tour hub.');
    }
  }

  paint();
  mountOverlay(shell);
  if(opts.showResultMatch&&opts.showResultMatch.res){
    var fmRes=opts.showResultMatch,curTour=TM.get(tourId);
    if(curTour){
      var am=metaFrom(metaMap,curTour.touringTeam),bm=metaFrom(metaMap,curTour.hostTeam);
      var wonId=fmRes.res.winner||null,wonMeta=wonId?metaFrom(metaMap,wonId):null;
      var isWin=wonId&&wonId===curTour.userTeam;
      var isLoss=wonId&&wonId!==curTour.userTeam;
      var tone=isWin?'won':(isLoss?'lost':'tie');
      var potm=null,bestPts= -1;
      if(fmRes.res.card){
        [fmRes.res.card.innA,fmRes.res.card.innB].forEach(function(inn){
          if(!inn)return;
          var mp={};
          (inn.batters||[]).forEach(function(b){if(!b||!b.name)return;var e=mp[b.name]||(mp[b.name]={name:b.name,runs:0,balls:0,wkts:0,bRuns:0,pts:0});e.runs+=b.runs|0;e.balls+=b.balls|0;e.pts+=(b.runs|0)+(b.sixes|0)*2;});
          (inn.bowlers||[]).forEach(function(w){if(!w||!w.name)return;var e=mp[w.name]||(mp[w.name]={name:w.name,runs:0,balls:0,wkts:0,bRuns:0,pts:0});e.wkts+=w.wickets|0;e.bRuns+=w.runs|0;e.pts+=(w.wickets|0)*24;});
          Object.keys(mp).forEach(function(k){if(mp[k].pts>bestPts){bestPts=mp[k].pts;potm=mp[k];}});
        });
      }
      var ov=h('div','rcct-sc-ov',{role:'dialog','aria-modal':'true','aria-label':'Match Summary'});
      var closeSum=function(){if(ov.parentNode)ov.parentNode.removeChild(ov);};
      var scBtn=fmRes.res.card?h('button','rcct-btn rcct-btn--ghost',{type:'button'},'VIEW FULL SCORECARD'):null;
      if(scBtn)scBtn.addEventListener('click',function(){
        sfx('ui_tap');closeSum();
        showScorecardModal(shell,fmRes.label+' \u00B7 '+am.short+' vs '+bm.short,fmRes.res.card.innA,fmRes.res.card.innB,fmRes.res,metaMap);
      });
      var contBtn=h('button','rcct-btn rcct-btn--go',{type:'button'},'CONTINUE');
      contBtn.addEventListener('click',function(){sfx('ui_tap');closeSum();});
      var pLine=potm?[potm.runs>0?potm.runs+' ('+potm.balls+')':'',potm.wkts>0?potm.wkts+'/'+potm.bRuns:''].filter(Boolean).join(' · '):'';
      ov.appendChild(h('div','rcct-sc-card rcct-res-modal',null,[
        h('div','md-res-banner rc-res-hero md-res-banner--'+tone,null,[
          h('span','rc-res-eyebrow',{text:String(curTour.name||'TOUR').toUpperCase()+' · '+fmRes.label}),
          h('b',null,{text:wonMeta?String(wonMeta.name).toUpperCase()+' WIN':(fmRes.res.drawn?'MATCH DRAWN':'MATCH TIED')}),
          h('span',null,{text:fmRes.res.summary||''})
        ]),
        h('div','md-rounds rc-post-versus',null,[
          h('div','md-round rc-post-side'+(wonId===curTour.touringTeam?' is-win':''),null,[
            badgeFor(curTour.touringTeam,36,metaMap),
            h('span','md-round-k',{text:am.short}),
            h('b','md-round-v num',{text:(fmRes.res.aRuns|0)+'/'+(fmRes.res.aWkts|0)}),
            h('span','md-round-l num',{text:TM.fmtOv(fmRes.res.aBalls|0)+' OV'})
          ]),
          h('div','rc-post-vs',{text:'VS'}),
          h('div','md-round rc-post-side'+(wonId===curTour.hostTeam?' is-win':''),null,[
            badgeFor(curTour.hostTeam,36,metaMap),
            h('span','md-round-k',{text:bm.short}),
            h('b','md-round-v num',{text:(fmRes.res.bRuns|0)+'/'+(fmRes.res.bWkts|0)}),
            h('span','md-round-l num',{text:TM.fmtOv(fmRes.res.bBalls|0)+' OV'})
          ])
        ]),
        potm?h('div','rc-motm-card',null,[
          h('div','rc-motm-info',null,[
            h('span','rc-motm-k',{text:'PLAYER OF THE MATCH'}),
            h('b','rc-motm-name',{text:String(potm.name).toUpperCase()}),
            pLine?h('span','rc-motm-line num',{text:pLine}):null
          ])
        ]):null,
        h('div','rcct-foot-btns',null,[scBtn,contBtn].filter(Boolean))
      ]));
      ov.addEventListener('click',function(ev){if(ev.target===ov)closeSum();});
      shell.appendChild(ov);
      void ov.offsetWidth;
      ov.classList.add('is-in');
    }
  }
}

TC.TourMakerUI={
  open:open,
  openBuilder:openBuilder,
  openHub:openHub,
  close:closeOverlay
};
})(typeof window!=='undefined'?window:globalThis);
