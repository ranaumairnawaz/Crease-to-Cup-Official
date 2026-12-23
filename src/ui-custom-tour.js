/* Custom Tournament Creator & Hub UI (TC.CustomTourUI)
 * Full-screen responsive broadcast interface matching Crease to Cap.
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
function closeOverlay(){
  if(_ov&&_ov.parentNode)_ov.parentNode.removeChild(_ov);
  _ov=null;
}
function mountOverlay(node){
  closeOverlay();
  var ov=h('div','rcct-ov',{role:'dialog','aria-modal':'true'});
  ov.appendChild(node);
  (document.getElementById('ui-root')||document.body).appendChild(ov);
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
          h('span',{text:'TOURNAMENT CHAMPION'}),
          h('b',{text:String(cm.name).toUpperCase()}),
          tour.runnerUp?h('small',{text:'Runner-up: '+CT.teamMeta(tour.runnerUp).name}):null
        ])
      ]);
    }

    /* Tabs */
    var tabs=h('div','rcct-tabs');
    var hasTable=tour.structure!=='knockout';
    var tDefs=[{id:'fixtures',l:'FIXTURES'}];
    if(hasTable)tDefs.push({id:'standings',l:'STANDINGS'});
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
        }else if(ready){
          var playB=h('button','rcct-btn rcct-btn--go rcct-btn--sm',{type:'button'},'PLAY');
          playB.addEventListener('click',function(){
            closeOverlay();
            var started=CT.playFixture(tour,f.id,function(){
              openHub(tour.id,{tab:'fixtures',onBack:opts.onBack});
            });
            if(!started){toast('Could not launch match. Try simulating.');openHub(tour.id,{tab:'fixtures',onBack:opts.onBack});}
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
            var eb=h('button','rcct-btn rcct-btn--ghost rcct-btn--sm',{type:'button'},m.isRep?'SQUAD & XI':'EDIT XI');
            eb.addEventListener('click',function(){
              if(TC.SquadXI&&typeof TC.SquadXI.openEditor==='function'){
                TC.SquadXI.openEditor({teamId:id,label:m.name,onSave:function(){openHub(tour.id,{tab:'teams',onBack:opts.onBack});}});
              }
            });
            return eb;
          })()
        ]);
        tg.appendChild(card);
      });
      content.appendChild(tg);
    }

    shell.appendChild(head);
    shell.appendChild(bar);
    shell.appendChild(content);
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
