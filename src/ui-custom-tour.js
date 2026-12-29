/* Custom Tournament Creator & Hub UI (TC.CustomTourUI)
 * Full-screen responsive broadcast interface matching Matchday Cricket.
 * Supports:
 * - Creator: name, format (T10/T20/ODI/Custom Overs), structure (RR+Semis, RR+Playoffs, 2 Groups+KO, Pure KO),
 *   Single/Double round robin, mixed team picker (4-16 teams across All-Stars, Nations, Franchises),
 *   and 1+ user-controlled team selection.
 * - Hub: Fixtures (Play / Simulate / Sim Round / Sim All AI / Edit XI), accurate Points Table + NRR,
 *   Knockout / Playoff Bracket, Champion Banner, and inline delete confirmation (never window.confirm).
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

function sfx(name){
  try{if(TC.Audio&&typeof TC.Audio.sfx==='function')TC.Audio.sfx(name);}catch(e){}
}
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
      var all=document.querySelectorAll('.rcct-ov,.rcct-sc-ov');
      for(var i=0;i<all.length;i++){if(all[i]&&all[i].parentNode)all[i].parentNode.removeChild(all[i]);}
    }catch(e){}
    return;
  }
  if(!old||!old.parentNode)return;
  old.classList.remove('is-in');
  old.classList.add('is-leaving');
  old.style.pointerEvents='none';
  window.setTimeout(function(){
    if(old.parentNode)old.parentNode.removeChild(old);
  },220);
}
function mountOverlay(node){
  closeOverlay(true);
  var ov=h('div','rcct-ov',{role:'dialog','aria-modal':'true'});
  ov.appendChild(node);
  (document.getElementById('ui-root')||document.body).appendChild(ov);
  void ov.offsetWidth;
  ov.classList.add('is-in');
  _ov=ov;
}

function badgeFor(id,size){
  var sz=size||28;
  var CT=TC.CustomTour;
  if(TC.RepTeams&&typeof TC.RepTeams.isRep==='function'&&TC.RepTeams.isRep(id)){
    var rw=h('span','rcct-badge rcct-badge--rep',{style:'width:'+sz+'px;height:'+sz+'px;flex:0 0 '+sz+'px'});
    rw.innerHTML=TC.RepTeams.emblemSvg(id,sz);
    return rw;
  }
  var m=CT?CT.teamMeta(id):{code:id,kit:{}};
  if(m.cat==='INTL'&&TC.Flags&&typeof TC.Flags.el==='function'){
    try{
      var fl=TC.Flags.el(m.code,{w:sz,h:Math.round(sz*0.67),rounded:2});
      if(fl){fl.classList.add('rcct-flag');return fl;}
    }catch(e){}
  }
  var bg=(m.kit&&(m.kit.shirt||m.kit.primary))||'#1B2E44';
  var bd=(m.kit&&(m.kit.accent||m.kit.secondary))||'#2CE0D4';
  return h('span','rcct-badge rcct-badge--code',{
    style:'width:'+sz+'px;height:'+Math.round(sz*0.72)+'px;background:'+bg+';border-color:'+bd+';font-size:'+Math.max(8,Math.round(sz*0.3))+'px'
  },String(m.code||id).slice(0,4).toUpperCase());
}

/* ==================== CREATOR ==================== */
function openCreator(opts){
  opts=opts||{};
  var CT=TC.CustomTour;
  if(!CT){toast('Tournament engine unavailable.');return;}
  var catalog=CT.teamCatalog();
  var cats=[{id:'ALL',label:'ALL'}];
  var seenCat={};
  catalog.forEach(function(t){
    if(!seenCat[t.cat]){seenCat[t.cat]=true;cats.push({id:t.cat,label:t.catLabel||t.cat});}
  });

  var state={
    name:'',
    format:'T20',
    customOvers:15,
    structure:'rr_semi',
    rounds:1,
    teams:['REP-WLD','REP-ASI','REP-EUR','REP-OCE'],
    userTeams:['REP-ASI'],
    cat:'ALL',
    q:'',
    err:''
  };

  var shell=h('div','rcct-shell');

  function toggleTeam(id){
    var idx=state.teams.indexOf(id);
    if(idx>=0){
      state.teams.splice(idx,1);
      var ui=state.userTeams.indexOf(id);
      if(ui>=0)state.userTeams.splice(ui,1);
    }else{
      if(state.teams.length>=16){toast('Maximum 16 teams allowed');return;}
      state.teams.push(id);
      if(!state.userTeams.length)state.userTeams.push(id);
    }
    state.err='';
    sfx('ui_tap');
    paint();
  }

  function toggleUserTeam(id){
    var idx=state.userTeams.indexOf(id);
    if(idx>=0){
      if(state.userTeams.length===1){toast('At least 1 controlled team is required');return;}
      state.userTeams.splice(idx,1);
    }else{
      state.userTeams.push(id);
    }
    sfx('ui_tap');
    paint();
  }

  function submit(){
    var res=CT.create({
      name:state.name||'Continental Clash',
      format:state.format,
      customOvers:state.customOvers,
      structure:state.structure,
      rounds:state.rounds,
      teams:state.teams,
      userTeams:state.userTeams
    });
    if(!res||res.error){
      state.err=(res&&res.error)||'Could not create tournament.';
      paint();
      return;
    }
    sfx('ui_confirm');
    toast('Tournament created!');
    if(typeof opts.onCreated==='function')try{opts.onCreated(res);}catch(e){}
    openHub(res.id,{onBack:opts.onBack});
  }

  function paint(){
    var prevFocus=document.activeElement;
    var focusKind=prevFocus&&prevFocus.classList?(prevFocus.classList.contains('rcct-search')?'search':(prevFocus.classList.contains('rcct-input')?'name':null)):null;
    var selStart=prevFocus&&typeof prevFocus.selectionStart==='number'?prevFocus.selectionStart:null;
    var oldLeft=shell.querySelector('.rcct-col--cfg'),oldRight=shell.querySelector('.rcct-tgrid');
    var scrollL=oldLeft?oldLeft.scrollTop:0,scrollR=oldRight?oldRight.scrollTop:0;
    shell.innerHTML='';
    var closeB=h('button','rcct-x',{type:'button','aria-label':'Close'},'\u2715');
    closeB.addEventListener('click',function(){
      closeOverlay();
      if(typeof opts.onBack==='function')opts.onBack();
    });

    var head=h('header','rcct-head',null,[
      h('div','rcct-head-l',null,[
        h('span','rcct-kicker',{text:'CUSTOM COMPETITION'}),
        h('h2','rcct-title',{text:'CREATE TOURNAMENT'})
      ]),
      closeB
    ]);

    /* Left column: Settings */
    var nameIn=h('input','rcct-input',{type:'text',maxlength:'48',value:state.name,placeholder:'e.g. Continental Clash, Champions Cup\u2026',autocomplete:'off'});
    nameIn.addEventListener('input',function(){state.name=nameIn.value;});

    var fmtRow=h('div','rcct-seg');
    [
      {id:'T10',label:'T10 (10)'},
      {id:'T20',label:'T20 (20)'},
      {id:'ODI',label:'ODI (50)'},
      {id:'CUSTOM',label:'CUSTOM'}
    ].forEach(function(f){
      var b=h('button','rcct-segbtn'+(state.format===f.id?' is-on':''),{type:'button'},f.label);
      b.addEventListener('click',function(){state.format=f.id;sfx('ui_tap');paint();});
      fmtRow.appendChild(b);
    });

    var customOvWrap=null;
    if(state.format==='CUSTOM'){
      var minus=h('button','rcct-stepbtn',{type:'button'},'\u2212');
      var plus=h('button','rcct-stepbtn',{type:'button'},'+');
      var valEl=h('span','rcct-stepval num',{text:state.customOvers+' OVERS'});
      minus.addEventListener('click',function(){state.customOvers=Math.max(1,state.customOvers-1);sfx('ui_tap');paint();});
      plus.addEventListener('click',function(){state.customOvers=Math.min(50,state.customOvers+1);sfx('ui_tap');paint();});
      var presets=h('div','rcct-presets');
      [5,12,15,25,30,40].forEach(function(n){
        var pb=h('button','rcct-chip'+(state.customOvers===n?' is-on':''),{type:'button'},n+' OV');
        pb.addEventListener('click',function(){state.customOvers=n;sfx('ui_tap');paint();});
        presets.appendChild(pb);
      });
      customOvWrap=h('div','rcct-custom-ov',null,[
        h('div','rcct-stepper',null,[minus,valEl,plus]),
        presets
      ]);
    }

    var structGrid=h('div','rcct-structs');
    [
      {id:'rr_semi',t:'ROUND ROBIN + SEMIS',s:'Top 4 qualify for Semi-Finals & Final'},
      {id:'rr_playoff',t:'RR + IPL PLAYOFFS',s:'Top 4: Qualifier 1, Eliminator, Q2 & Final'},
      {id:'groups_ko',t:'2 GROUPS + KNOCKOUTS',s:'Top 2 per group advance to Semis & Final'},
      {id:'knockout',t:'PURE KNOCKOUT',s:'Direct bracket (4, 8, or 16 teams)'}
    ].forEach(function(st){
      var sb=h('button','rcct-scard'+(state.structure===st.id?' is-on':''),{type:'button'},[
        h('b',null,{text:st.t}),
        h('small',null,{text:st.s})
      ]);
      sb.addEventListener('click',function(){state.structure=st.id;state.err='';sfx('ui_tap');paint();});
      structGrid.appendChild(sb);
    });

    var roundsWrap=null;
    if(state.structure!=='knockout'){
      var rRow=h('div','rcct-seg');
      [{v:1,l:'SINGLE ROUND ROBIN'},{v:2,l:'DOUBLE ROUND ROBIN'}].forEach(function(x){
        var rb=h('button','rcct-segbtn'+(state.rounds===x.v?' is-on':''),{type:'button'},x.l);
        rb.addEventListener('click',function(){state.rounds=x.v;sfx('ui_tap');paint();});
        rRow.appendChild(rb);
      });
      roundsWrap=h('div','rcct-field',null,[h('label','rcct-lbl',{text:'STAGE LENGTH'}),rRow]);
    }

    /* User controlled team chips */
    var ctrlBox=h('div','rcct-ctrl-list');
    state.teams.forEach(function(id){
      var m=CT.teamMeta(id);
      var on=state.userTeams.indexOf(id)>=0;
      var cb=h('button','rcct-ctrl-chip'+(on?' is-on':''),{type:'button'},[
        badgeFor(id,20),
        h('span',null,{text:m.short||m.code}),
        h('em',null,{text:on?'YOU':'AI'})
      ]);
      cb.addEventListener('click',function(){toggleUserTeam(id);});
      ctrlBox.appendChild(cb);
    });

    var leftCol=h('div','rcct-col rcct-col--cfg',null,[
      h('div','rcct-field',null,[h('label','rcct-lbl',{text:'TOURNAMENT NAME'}),nameIn]),
      h('div','rcct-field',null,[h('label','rcct-lbl',{text:'MATCH FORMAT'}),fmtRow,customOvWrap]),
      h('div','rcct-field',null,[h('label','rcct-lbl',{text:'STRUCTURE'}),structGrid]),
      roundsWrap,
      h('div','rcct-field',null,[
        h('label','rcct-lbl',{text:'CONTROLLED TEAM(S) · TAP TO TOGGLE YOU / AI'}),
        state.teams.length?ctrlBox:h('div','rcct-muted',{text:'Select teams on the right first.'})
      ])
    ]);

    /* Right column: Mixed Team Picker */
    var catBar=h('div','rcct-cats');
    cats.forEach(function(c){
      var cb=h('button','rcct-chip'+(state.cat===c.id?' is-on':''),{type:'button'},c.label);
      cb.addEventListener('click',function(){state.cat=c.id;sfx('ui_tap');paint();});
      catBar.appendChild(cb);
    });

    var searchIn=h('input','rcct-input rcct-search',{type:'search',value:state.q,placeholder:'Search nations, all-stars, IPL, PSL\u2026',autocomplete:'off'});
    var teamGrid=h('div','rcct-tgrid');
    var paintTeams=function(){
      teamGrid.innerHTML='';
      var q=String(state.q||'').toLowerCase().trim();
      var hits=catalog.filter(function(t){
        if(state.cat!=='ALL'&&t.cat!==state.cat)return false;
        if(q&&(t.name+' '+t.short+' '+t.code+' '+t.catLabel).toLowerCase().indexOf(q)<0)return false;
        return true;
      });
      if(!hits.length){
        teamGrid.appendChild(h('div','rcct-muted',{text:'No teams match your search.'}));
        return;
      }
      hits.forEach(function(t){
        var picked=state.teams.indexOf(t.id)>=0;
        var card=h('button','rcct-tcard'+(picked?' is-on':''),{type:'button'},[
          badgeFor(t.id,30),
          h('span','rcct-tinfo',null,[
            h('b',null,{text:t.name}),
            h('small',null,{text:t.catLabel})
          ]),
          h('span','rcct-tchk',{text:picked?'\u2713':'+'})
        ]);
        card.addEventListener('click',function(){toggleTeam(t.id);});
        teamGrid.appendChild(card);
      });
    };
    searchIn.addEventListener('input',function(){state.q=searchIn.value;paintTeams();});
    paintTeams();

    var rightCol=h('div','rcct-col rcct-col--teams',null,[
      h('div','rcct-thdr',null,[
        h('span','rcct-lbl',{text:'TEAM POOL · MIX ANY TEAMS'}),
        h('span','rcct-count num',{text:state.teams.length+' / 16 SELECTED (MIN 4)'})
      ]),
      catBar,
      searchIn,
      teamGrid
    ]);

    var body=h('div','rcct-body rcct-create-grid',null,[leftCol,rightCol]);

    var errEl=state.err?h('span','rcct-err',{text:state.err}):null;
    var koNote=(state.structure==='knockout'&&state.teams.length!==4&&state.teams.length!==8&&state.teams.length!==16)
      ?'Pure Knockout requires 4, 8, or 16 teams':'';
    var foot=h('footer','rcct-foot',null,[
      h('div','rcct-foot-info',null,[errEl||(koNote?h('span','rcct-err',{text:koNote}):h('span','rcct-muted',{text:state.teams.length+' teams \u00b7 '+state.userTeams.length+' controlled by you \u00b7 '+(state.format==='CUSTOM'?state.customOvers+' overs':state.format)}))]),
      h('div','rcct-foot-btns',null,[
        (function(){var b=h('button','rcct-btn rcct-btn--ghost',{type:'button'},'CANCEL');b.addEventListener('click',function(){closeOverlay();if(typeof opts.onBack==='function')opts.onBack();});return b;})(),
        (function(){var b=h('button','rcct-btn rcct-btn--go',{type:'button'},'CREATE & START');b.addEventListener('click',submit);return b;})()
      ])
    ]);

    shell.appendChild(head);
    shell.appendChild(body);
    shell.appendChild(foot);
    var newLeft=shell.querySelector('.rcct-col--cfg'),newRight=shell.querySelector('.rcct-tgrid');
    if(newLeft)newLeft.scrollTop=scrollL;
    if(newRight)newRight.scrollTop=scrollR;
    if(focusKind==='name'){
      try{nameIn.focus();if(selStart!==null)nameIn.setSelectionRange(selStart,selStart);}catch(e){}
    }else if(focusKind==='search'){
      try{searchIn.focus();if(selStart!==null)searchIn.setSelectionRange(selStart,selStart);}catch(e){}
    }
  }

  paint();
  mountOverlay(shell);
}

/* ==================== TOURNAMENT HUB ==================== */
function openHub(tourId,opts){
  opts=opts||{};
  var CT=TC.CustomTour;
  if(!CT){toast('Tournament engine unavailable.');return;}
  var tab=opts.tab||'fixtures';
  var confirmDel=false;
  var simming=false;
  var _pendingResult=opts.showResultFx||null;
  var shell=h('div','rcct-shell');

  function paint(){
    shell.innerHTML='';
    var tour=CT.get(tourId);
    if(!tour){closeOverlay();toast('Tournament not found.');if(typeof opts.onBack==='function')opts.onBack();return;}
    CT.resolveBrackets(tour);
    var prog=CT.progressOf(tour);
    var overs=CT.oversOf(tour);
    var userSet={};
    (tour.userTeams||[]).forEach(function(id){userSet[id]=true;});

    var closeB=h('button','rcct-x',{type:'button','aria-label':'Close'},'\u2715');
    closeB.addEventListener('click',function(){closeOverlay();if(typeof opts.onBack==='function')opts.onBack();});

    var head=h('header','rcct-head',null,[
      h('div','rcct-head-l',null,[
        h('span','rcct-kicker',{text:(tour.format==='CUSTOM'?overs+' OVERS':tour.format)+' \u00b7 '+prog.done+'/'+prog.total+' PLAYED'+(tour.status==='complete'?' \u00b7 COMPLETE':'')}),
        h('h2','rcct-title',{text:String(tour.name).toUpperCase()})
      ]),
      closeB
    ]);

    /* Champion banner if finished */
    var champBar=null;
    if(tour.status==='complete'&&tour.champion){
      var cm=CT.teamMeta(tour.champion);
      champBar=h('div','rcct-champ',null,[
        badgeFor(tour.champion,44),
        h('div','rcct-champ-txt',null,[
          h('span',null,{text:'TOURNAMENT CHAMPION'}),
          h('b',null,{text:String(cm.name).toUpperCase()}),
          tour.runnerUp?h('small',null,{text:'Runner-up: '+CT.teamMeta(tour.runnerUp).name}):null
        ])
      ]);
    }

    /* Scorecard modal helper (works for both user & AI-vs-AI matches) */
    function openScorecardModal(f){
      var old=shell.querySelector('.rcct-sc-ov');
      if(old&&old.parentNode)old.parentNode.removeChild(old);
      var c=f&&f.res&&f.res.card;
      if(!c)return;
      function renderInn(inn){
        if(!inn)return null;
        var m=CT.teamMeta(inn.teamId);
        var wrap=h('div','rcct-sc-inn');
        wrap.appendChild(h('div','rcct-sc-ihdr',null,[
          badgeFor(inn.teamId,22),
          h('b',null,{text:m.name}),
          h('span','num',{text:(inn.runs|0)+'/'+(inn.wkts|0)+' ('+CT.fmtOv(inn.balls|0)+' OV)'})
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
            h('td','num rcct-td-pts',{text:String(b.runs|0)}),
            h('td','num',{text:String(b.balls|0)}),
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
              h('td','num',{text:CT.fmtOv(w.balls|0)}),
              h('td','num',{text:String(w.runs|0)}),
              h('td','num rcct-td-pts',{text:String(w.wickets|0)}),
              h('td','num',{text:econ})
            ]));
          });
          wt.appendChild(wb);
          wrap.appendChild(wt);
        }
        return wrap;
      }
      var xB=h('button','rcct-x',{type:'button','aria-label':'Close scorecard'},'\u2715');
      var am=f.a?CT.teamMeta(f.a):{short:'A'},bm=f.b?CT.teamMeta(f.b):{short:'B'};
      var box=h('div','rcct-sc-card',null,[
        h('div','rcct-head',null,[
          h('div','rcct-head-l',null,[
            h('span','rcct-kicker',{text:(f.res&&f.res.summary)||'MATCH SCORECARD'}),
            h('h3','rcct-title',{text:f.label+' · '+am.short+' VS '+bm.short})
          ]),
          xB
        ]),
        h('div','rcct-sc-body',null,[renderInn(c.innA),renderInn(c.innB)])
      ]);
      var ov=h('div','rcct-sc-ov',{role:'dialog','aria-modal':'true'},[box]);
      var closeSc=function(){if(ov.parentNode)ov.parentNode.removeChild(ov);};
      xB.addEventListener('click',closeSc);
      ov.addEventListener('click',function(ev){if(ev.target===ov)closeSc();});
      shell.appendChild(ov);
      void ov.offsetWidth;
      ov.classList.add('is-in');
    }

    function computePotm(card){
      var best=null,bestPts= -1;
      [card&&card.innA,card&&card.innB].forEach(function(inn){
        if(!inn)return;
        var map={};
        (inn.batters||[]).forEach(function(b){
          if(!b||!b.name)return;
          var e=map[b.name]||(map[b.name]={name:b.name,team:inn.teamId,runs:0,balls:0,wkts:0,bRuns:0,pts:0});
          e.runs+=b.runs|0;e.balls+=b.balls|0;e.pts+=(b.runs|0)+(b.sixes|0)*2;
        });
        (inn.bowlers||[]).forEach(function(w){
          if(!w||!w.name)return;
          var e=map[w.name]||(map[w.name]={name:w.name,team:null,runs:0,balls:0,wkts:0,bRuns:0,pts:0});
          e.wkts+=w.wickets|0;e.bRuns+=w.runs|0;e.pts+=(w.wickets|0)*24;
        });
        Object.keys(map).forEach(function(k){
          var e=map[k];
          if(e.pts>bestPts){bestPts=e.pts;best=e;}
        });
      });
      if(!best)return null;
      var parts=[];
      if(best.runs>0)parts.push(best.runs+' ('+best.balls+')');
      if(best.wkts>0)parts.push(best.wkts+'/'+best.bRuns);
      return{name:best.name,line:parts.join(' · ')};
    }

    function openResultSummaryModal(f){
      if(!f||!f.res)return;
      var old=shell.querySelector('.rcct-sc-ov');
      if(old&&old.parentNode)old.parentNode.removeChild(old);
      var am=f.a?CT.teamMeta(f.a):{name:'Team A',short:'A'};
      var bm=f.b?CT.teamMeta(f.b):{name:'Team B',short:'B'};
      var wonId=f.res.winner||null;
      var wonMeta=wonId?CT.teamMeta(wonId):null;
      var isUserWin=wonId&&userSet[wonId];
      var isUserLoss=wonId&&!isUserWin&&(userSet[f.a]||userSet[f.b]);
      var tone=isUserWin?'won':(isUserLoss?'lost':'tie');
      var potm=f.res.card?computePotm(f.res.card):null;
      var ov=h('div','rcct-sc-ov',{role:'dialog','aria-modal':'true','aria-label':'Match Summary'});
      var closeSum=function(){if(ov.parentNode)ov.parentNode.removeChild(ov);};
      var scBtn=f.res.card?h('button','rcct-btn rcct-btn--ghost',{type:'button'},'VIEW FULL SCORECARD'):null;
      if(scBtn)scBtn.addEventListener('click',function(){sfx('ui_tap');closeSum();openScorecardModal(f);});
      var contBtn=h('button','rcct-btn rcct-btn--go',{type:'button'},'CONTINUE');
      contBtn.addEventListener('click',function(){sfx('ui_tap');closeSum();});
      var card=h('div','rcct-sc-card rcct-res-modal',null,[
        h('div','md-res-banner rc-res-hero md-res-banner--'+tone,null,[
          h('span','rc-res-eyebrow',{text:String(tour.name).toUpperCase()+' · '+f.label}),
          h('b',null,{text:wonMeta?String(wonMeta.name).toUpperCase()+' WIN':'MATCH TIED'}),
          h('span',null,{text:f.res.summary||''})
        ]),
        h('div','md-rounds rc-post-versus',null,[
          h('div','md-round rc-post-side'+(wonId===f.a?' is-win':''),null,[
            badgeFor(f.a,36),
            h('span','md-round-k',{text:am.short}),
            h('b','md-round-v num',{text:(f.res.aRuns|0)+'/'+(f.res.aWkts|0)}),
            h('span','md-round-l num',{text:CT.fmtOv(f.res.aBalls|0)+' OV'})
          ]),
          h('div','rc-post-vs',{text:'VS'}),
          h('div','md-round rc-post-side'+(wonId===f.b?' is-win':''),null,[
            badgeFor(f.b,36),
            h('span','md-round-k',{text:bm.short}),
            h('b','md-round-v num',{text:(f.res.bRuns|0)+'/'+(f.res.bWkts|0)}),
            h('span','md-round-l num',{text:CT.fmtOv(f.res.bBalls|0)+' OV'})
          ])
        ]),
        potm?h('div','rc-motm-card',null,[
          h('div','rc-motm-info',null,[
            h('span','rc-motm-k',{text:'PLAYER OF THE MATCH'}),
            h('b','rc-motm-name',{text:String(potm.name).toUpperCase()}),
            potm.line?h('span','rc-motm-line num',{text:potm.line}):null
          ])
        ]):null,
        h('div','rcct-foot-btns',null,[scBtn,contBtn].filter(Boolean))
      ]);
      ov.appendChild(card);
      ov.addEventListener('click',function(ev){if(ev.target===ov)closeSum();});
      shell.appendChild(ov);
      void ov.offsetWidth;
      ov.classList.add('is-in');
    }

    /* Tabs */
    var tabs=h('div','rcct-tabs');
    var hasTable=tour.structure!=='knockout';
    var tDefs=[{id:'fixtures',l:'FIXTURES'}];
    if(hasTable)tDefs.push({id:'standings',l:'STANDINGS'});
    tDefs.push({id:'stats',l:'STATS'});
    tDefs.push({id:'bracket',l:'BRACKET'});
    tDefs.push({id:'teams',l:'TEAMS & XI'});
    tDefs.forEach(function(td){
      var tb=h('button','rcct-tab'+(tab===td.id?' is-on':''),{type:'button'},td.l);
      tb.addEventListener('click',function(){tab=td.id;sfx('ui_tap');paint();});
      tabs.appendChild(tb);
    });

    /* Action toolbar */
    var hasPending=tour.fixtures.some(function(f){return !f.played&&f.a&&f.b;});
    var simAiB=h('button','rcct-actbtn',{type:'button',disabled:simming||!hasPending},simming?'SIMULATING\u2026':'SIM ALL AI');
    simAiB.addEventListener('click',function(){
      if(simming)return;
      simming=true;paint();
      root.setTimeout(function(){
        var n=CT.simulateAllAI(tour);
        simming=false;
        toast(n?('Simulated '+n+' AI match'+(n===1?'':'es')):'No pending AI matches');
        paint();
      },30);
    });
    var simRndB=h('button','rcct-actbtn',{type:'button',disabled:simming||!hasPending},'SIM ROUND');
    simRndB.addEventListener('click',function(){
      if(simming)return;
      simming=true;paint();
      root.setTimeout(function(){
        var n=CT.simulateNextRound(tour);
        simming=false;
        toast(n?('Simulated '+n+' match'+(n===1?'':'es')):'No pending matches');
        paint();
      },30);
    });

    var delB=h('button','rcct-actbtn rcct-actbtn--danger',{type:'button'},confirmDel?'CONFIRM DELETE?':'DELETE');
    delB.addEventListener('click',function(){
      if(!confirmDel){confirmDel=true;paint();return;}
      CT.remove(tour.id);
      sfx('ui_back');
      toast('Custom tournament deleted');
      closeOverlay();
      if(typeof opts.onBack==='function')opts.onBack();
    });

    var bar=h('div','rcct-bar',null,[tabs,h('div','rcct-bar-acts',null,[simRndB,simAiB,delB])]);

    /* Body content */
    var content=h('div','rcct-body rcct-hub-body');
    if(champBar)content.appendChild(champBar);

    if(tab==='fixtures'){
      var fxList=h('div','rcct-fxlist');
      tour.fixtures.forEach(function(f){
        var aMeta=f.a?CT.teamMeta(f.a):null;
        var bMeta=f.b?CT.teamMeta(f.b):null;
        var isUser=!!(f.a&&userSet[f.a])||!!(f.b&&userSet[f.b]);
        var ready=!f.played&&!!f.a&&!!f.b;
        var row=h('div','rcct-fx'+(f.played?' is-done':'')+(isUser?' is-user':'')+(f.stage==='ko'?' is-ko':''));

        var teamsEl=h('div','rcct-fx-teams',null,[
          h('div','rcct-fx-side'+(f.played&&f.res&&f.res.winner===f.a?' is-win':''),null,[
            f.a?badgeFor(f.a,26):null,
            h('span',null,{text:aMeta?aMeta.name:'TBD'}),
            f.played&&f.res?h('b','num',{text:f.res.aRuns+'/'+f.res.aWkts+' ('+CT.fmtOv(f.res.aBalls)+')'}):null
          ]),
          h('span','rcct-fx-vs',{text:'VS'}),
          h('div','rcct-fx-side'+(f.played&&f.res&&f.res.winner===f.b?' is-win':''),null,[
            f.b?badgeFor(f.b,26):null,
            h('span',null,{text:bMeta?bMeta.name:'TBD'}),
            f.played&&f.res?h('b','num',{text:f.res.bRuns+'/'+f.res.bWkts+' ('+CT.fmtOv(f.res.bBalls)+')'}):null
          ])
        ]);

        var acts=h('div','rcct-fx-acts');
        if(f.played&&f.res){
          acts.appendChild(h('span','rcct-fx-res',{text:f.res.summary||'COMPLETED'}));
          if(f.res.card&&(f.res.card.innA||f.res.card.innB)){
            var scB=h('button','rcct-btn rcct-btn--ghost rcct-btn--sm',{type:'button'},'SCORECARD');
            scB.addEventListener('click',function(){sfx('ui_tap');openScorecardModal(f);});
            acts.appendChild(scB);
          }
        }else if(ready){
          var playB=h('button','rcct-btn rcct-btn--go rcct-btn--sm',{type:'button'},'PLAY');
          playB.addEventListener('click',function(){
            var launch=function(xiMap){
              closeOverlay(true);
              try{if(TC.SquadXI&&typeof TC.SquadXI.close==='function')TC.SquadXI.close(true);}catch(e){}
              try{if(TC.ModesUI&&typeof TC.ModesUI.hideAll==='function')TC.ModesUI.hideAll();}catch(e2){}
              var started=CT.playFixture(tour,f.id,function(updatedTour,finishedFx){
                openHub(tour.id,{tab:'fixtures',onBack:opts.onBack,showResultFx:finishedFx||null});
              },xiMap||null);
              if(!started){toast('Could not launch match. Try simulating.');openHub(tour.id,{tab:'fixtures',onBack:opts.onBack});}
            };
            var myTeam=userSet[f.a]?f.a:(userSet[f.b]?f.b:null);
            var oppTeam=myTeam===f.a?f.b:f.a;
            if(myTeam&&TC.SquadXI&&typeof TC.SquadXI.openMatchXI==='function'){
              var poolNames=typeof CT.getSquadPool==='function'?CT.getSquadPool(tour,myTeam):null;
              TC.SquadXI.openMatchXI({
                teamId:myTeam,
                label:CT.teamMeta(myTeam).short,
                oppLabel:CT.teamMeta(oppTeam).short,
                poolNames:poolNames,
                title:f.label+' · PLAYING XI',
                startLabel:'START MATCH',
                onConfirm:function(xiData){
                  var mp={};mp[myTeam]=xiData;
                  launch(mp);
                }
              });
              return;
            }
            launch(null);
          });
          var simB=h('button','rcct-btn rcct-btn--ghost rcct-btn--sm',{type:'button',disabled:simming},'SIM');
          simB.addEventListener('click',function(){
            if(simming)return;
            simming=true;paint();
            root.setTimeout(function(){
              CT.simulateFixture(tour,f.id);
              simming=false;
              sfx('ui_tap');
              paint();
            },20);
          });
          acts.appendChild(playB);
          acts.appendChild(simB);
        }else{
          acts.appendChild(h('span','rcct-muted',{text:'AWAITING QUALIFIERS'}));
        }

        row.appendChild(h('div','rcct-fx-top',null,[
          h('span','rcct-fx-lbl',{text:f.label}),
          isUser?h('span','rcct-fx-you',{text:'YOUR MATCH'}):null
        ]));
        row.appendChild(teamsEl);
        row.appendChild(acts);
        fxList.appendChild(row);
      });
      content.appendChild(fxList);
    }else if(tab==='standings'){
      var renderTable=function(title,groupLabel){
        var rows=CT.computeStandings(tour,groupLabel);
        var wrap=h('div','rcct-tbl-wrap');
        if(title)wrap.appendChild(h('h3','rcct-sec-t',{text:title}));
        var tbl=h('table','rcct-tbl');
        tbl.appendChild(h('thead',null,null,[h('tr',null,null,[
          h('th',null,{text:'#'}),h('th',null,{text:'TEAM'}),h('th',null,{text:'P'}),
          h('th',null,{text:'W'}),h('th',null,{text:'L'}),h('th',null,{text:'T/NR'}),
          h('th',null,{text:'PTS'}),h('th',null,{text:'NRR'})
        ])]));
        var tb=h('tbody');
        var qCount=tour.structure==='groups_ko'?2:4;
        rows.forEach(function(r,i){
          var m=CT.teamMeta(r.id);
          var nrrStr=(r.nrr>=0?'+':'')+r.nrr.toFixed(3);
          tb.appendChild(h('tr',(i<qCount?'is-q ':'')+(userSet[r.id]?'is-you':''),null,[
            h('td','num',{text:String(i+1)}),
            h('td','rcct-td-team',null,[badgeFor(r.id,22),h('span',null,{text:m.name})]),
            h('td','num',{text:String(r.p)}),
            h('td','num',{text:String(r.w)}),
            h('td','num',{text:String(r.l)}),
            h('td','num',{text:String(r.t+r.nr)}),
            h('td','num rcct-td-pts',{text:String(r.pts)}),
            h('td','num '+(r.nrr>=0?'is-pos':'is-neg'),{text:nrrStr})
          ]));
        });
        tbl.appendChild(tb);
        wrap.appendChild(tbl);
        content.appendChild(wrap);
      };
      if(tour.structure==='groups_ko'){
        renderTable('GROUP A (TOP 2 ADVANCE)','A');
        renderTable('GROUP B (TOP 2 ADVANCE)','B');
      }else{
        renderTable('POINTS TABLE (TOP 4 ADVANCE)',null);
      }
    }else if(tab==='stats'){
      var stData=typeof CT.computeStats==='function'?CT.computeStats(tour):{topRuns:[],fastest50:[],fastest100:[],topWickets:[],topSixes:[]};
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
        stData.topRuns,'No matches played yet. Play or simulate fixtures to populate leaders.',
        function(r,i){
          var tm=CT.teamMeta(r.teamId);
          return h('tr',i===0?'is-q':'',null,[
            h('td','num',{text:String(i+1)}),
            h('td','rcct-sc-name',null,[h('b',null,{text:r.name}),h('small',null,{text:tm.short+' · AVG '+r.avg.toFixed(1)})]),
            h('td','num',{text:String(r.inns)}),
            h('td','num rcct-td-pts',{text:String(r.runs)}),
            h('td','num',{text:String(r.hs)}),
            h('td','num',{text:String(Math.round(r.sr))})
          ]);
        }
      ));
      sGrid.appendChild(board(
        'TOP 5 WICKET TAKERS','wkts',['#','PLAYER','INNS','WKTS','BEST','ECON'],
        stData.topWickets,'No wickets taken yet. Play or simulate fixtures to populate leaders.',
        function(r,i){
          var tm=CT.teamMeta(r.teamId);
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
        stData.fastest50,'No fifties scored yet in this tournament.',
        function(r,i){
          var tm=CT.teamMeta(r.teamId),op=r.oppId?CT.teamMeta(r.oppId):null;
          return h('tr',i===0?'is-q':'',null,[
            h('td','num',{text:String(i+1)}),
            h('td','rcct-sc-name',null,[h('b',null,{text:r.name}),h('small',null,{text:tm.short+(op?' vs '+op.short:'')})]),
            h('td','num rcct-td-pts',{text:r.balls+' b'}),
            h('td','num',{text:String(r.runs)})
          ]);
        }
      ));
      sGrid.appendChild(board(
        'TOP 5 FASTEST 100s','f100',['#','PLAYER','BALLS','SCORE'],
        stData.fastest100,'No centuries scored yet in this tournament.',
        function(r,i){
          var tm=CT.teamMeta(r.teamId),op=r.oppId?CT.teamMeta(r.oppId):null;
          return h('tr',i===0?'is-q':'',null,[
            h('td','num',{text:String(i+1)}),
            h('td','rcct-sc-name',null,[h('b',null,{text:r.name}),h('small',null,{text:tm.short+(op?' vs '+op.short:'')})]),
            h('td','num rcct-td-pts',{text:r.balls+' b'}),
            h('td','num',{text:String(r.runs)})
          ]);
        }
      ));
      sGrid.appendChild(board(
        'TOP 5 SIX HITTERS','six',['#','PLAYER','INNS','6s','RUNS'],
        stData.topSixes,'No sixes recorded yet in this tournament.',
        function(r,i){
          var tm=CT.teamMeta(r.teamId);
          return h('tr',i===0?'is-q':'',null,[
            h('td','num',{text:String(i+1)}),
            h('td','rcct-sc-name',null,[h('b',null,{text:r.name}),h('small',null,{text:tm.short})]),
            h('td','num',{text:String(r.inns)}),
            h('td','num rcct-td-pts',{text:String(r.sixes)}),
            h('td','num',{text:String(r.runs)})
          ]);
        }
      ));
      content.appendChild(sGrid);
    }else if(tab==='bracket'){
      var koFx=tour.fixtures.filter(function(f){return f.stage==='ko';});
      if(!koFx.length){
        content.appendChild(h('div','rcct-muted',{text:'No knockout matches in this format.'}));
      }else{
        var bGrid=h('div','rcct-brk');
        koFx.forEach(function(f){
          var am=f.a?CT.teamMeta(f.a):null,bm=f.b?CT.teamMeta(f.b):null;
          var card=h('div','rcct-brk-card'+(f.slot==='FINAL'?' is-final':'')+(f.played?' is-done':''),null,[
            h('span','rcct-brk-lbl',{text:f.label}),
            h('div','rcct-brk-row'+(f.played&&f.res&&f.res.winner===f.a?' is-win':''),null,[
              f.a?badgeFor(f.a,22):null,
              h('span',null,{text:am?am.name:'TBD'}),
              f.played&&f.res?h('b','num',{text:f.res.aRuns+'/'+f.res.aWkts}):null
            ]),
            h('div','rcct-brk-row'+(f.played&&f.res&&f.res.winner===f.b?' is-win':''),null,[
              f.b?badgeFor(f.b,22):null,
              h('span',null,{text:bm?bm.name:'TBD'}),
              f.played&&f.res?h('b','num',{text:f.res.bRuns+'/'+f.res.bWkts}):null
            ]),
            f.played&&f.res?h('small','rcct-brk-sum',{text:f.res.summary||''}):null
          ]);
          bGrid.appendChild(card);
        });
        content.appendChild(bGrid);
      }
    }else if(tab==='teams'){
      var tg=h('div','rcct-tgrid rcct-tgrid--hub');
      tour.teams.forEach(function(id){
        var m=CT.teamMeta(id);
        var card=h('div','rcct-team-manage',null,[
          badgeFor(id,36),
          h('div','rcct-tinfo',null,[
            h('b',null,{text:m.name}),
            h('small',null,{text:m.catLabel+(userSet[id]?' \u00b7 CONTROLLED BY YOU':'')})
          ]),
          (function(){
            var pCount=(tour.squadPools&&Array.isArray(tour.squadPools[id]))?tour.squadPools[id].length:0;
            var acts=h('div','rcct-fx-acts');
            if(userSet[id]&&TC.SquadXI&&typeof TC.SquadXI.openPoolEditor==='function'){
              var pb=h('button','rcct-btn rcct-btn--go rcct-btn--sm',{type:'button'},pCount?'SQUAD ('+pCount+')':'SQUAD POOL');
              pb.addEventListener('click',function(){
                TC.SquadXI.openPoolEditor({
                  teamId:id,label:m.name,min:15,max:18,
                  selected:tour.squadPools&&tour.squadPools[id]||null,
                  onSave:function(names){
                    if(typeof CT.setSquadPool==='function')CT.setSquadPool(tour,id,names);
                    toast('Squad pool saved ('+names.length+' players)');
                    openHub(tour.id,{tab:'teams',onBack:opts.onBack});
                  }
                });
              });
              acts.appendChild(pb);
            }
            var eb=h('button','rcct-btn rcct-btn--ghost rcct-btn--sm',{type:'button'},m.isRep?'SQUAD & XI':'EDIT XI');
            eb.addEventListener('click',function(){
              if(TC.SquadXI&&typeof TC.SquadXI.openEditor==='function'){
                TC.SquadXI.openEditor({teamId:id,label:m.name,onSave:function(){openHub(tour.id,{tab:'teams',onBack:opts.onBack});}});
              }
            });
            acts.appendChild(eb);
            return acts;
          })()
        ]);
        tg.appendChild(card);
      });
      content.appendChild(tg);
    }

    shell.appendChild(head);
    shell.appendChild(bar);
    shell.appendChild(content);
    if(_pendingResult&&_pendingResult.res){
      var _fx=_pendingResult;
      _pendingResult=null;
      openResultSummaryModal(_fx);
    }
  }

  paint();
  mountOverlay(shell);
}

TC.CustomTourUI={
  openCreator:openCreator,
  openHub:openHub,
  close:closeOverlay
};
})(typeof window!=='undefined'?window:globalThis);
