/* Quick Play Custom Kit Studio & Standalone Fantasy Draft (TC.QPStudio) */
(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KIT_KEY='tonk.customKits.v1';
var DESIGNS=['yoke','chevron','fade','sides','sash','hoop','stripes','halves','panels','classic'];
var PRESETS=[
  {name:'ROYAL GOLD',shirt:'#0B3C9D',accent:'#F8C91C',trim:'#F7F5EF',trousers:'#092154',cap:'#0B3C9D',helmet:'#092154',design:'yoke'},
  {name:'EMERALD FIRE',shirt:'#0A7A42',accent:'#F4C430',trim:'#F7F5EF',trousers:'#084C28',cap:'#0A7A42',helmet:'#084C28',design:'fade'},
  {name:'MIDNIGHT CYAN',shirt:'#0D1B2A',accent:'#2CE0D4',trim:'#F7F5EF',trousers:'#09111C',cap:'#0D1B2A',helmet:'#09111C',design:'chevron'},
  {name:'CRIMSON ICE',shirt:'#C8102E',accent:'#14264A',trim:'#F7F5EF',trousers:'#14161A',cap:'#C8102E',helmet:'#14161A',design:'sash'},
  {name:'SUNSET NAVY',shirt:'#F25C19',accent:'#102246',trim:'#FCD116',trousers:'#102246',cap:'#F25C19',helmet:'#102246',design:'sides'},
  {name:'OBSIDIAN LIME',shirt:'#16181D',accent:'#C8F03C',trim:'#F7F5EF',trousers:'#0C0E12',cap:'#16181D',helmet:'#0C0E12',design:'hoop'}
];
var SWATCHES=['#0B3C9D','#1530C8','#00A8E8','#2CE0D4','#0A7A42','#1E9A4A','#C8F03C','#FFD100','#F25C19','#D41D2F','#EC0A7C','#4D1F7A','#16181D','#38414E','#F7F5EF','#D8C398'];

function isHex(s){return typeof s==='string'&&/^#[0-9a-fA-F]{6}$/.test(s);}
function loadKits(){
  try{var raw=root.localStorage&&root.localStorage.getItem(KIT_KEY);var o=raw?JSON.parse(raw):{};return o&&typeof o==='object'?o:{};}catch(e){return{};}
}
function saveKits(map){
  try{if(root.localStorage)root.localStorage.setItem(KIT_KEY,JSON.stringify(map||{}));}catch(e){}
}
var CUSTOM=loadKits();

function normKitKey(raw){
  return String(raw||'').replace(/^(w:|ps:|natA:|nat:|team:)+/i,'').trim();
}
function overrideKey(key,o){
  if(!CUSTOM||!key)return null;
  var ks=String(key).trim();
  var bare=normKitKey(ks);
  var hit=CUSTOM[ks]
    ||CUSTOM['nat:'+bare]
    ||CUSTOM['team:'+bare]
    ||CUSTOM['ps:'+bare]
    ||CUSTOM[bare]
    ||CUSTOM[ks.replace(/^natA:/i,'nat:')];
  if(!hit||typeof hit!=='object')return null;
  var out=Object.assign({},o);
  ['shirt','accent','trim','trousers','cap','helmet'].forEach(function(f){if(isHex(hit[f]))out[f]=hit[f];});
  if(DESIGNS.indexOf(hit.design)>=0)out.design=hit.design;
  return out;
}

function h(tag,cls,attrs,kids){
  var el=document.createElement(tag);
  if(cls)el.className=cls;
  if(attrs)for(var k in attrs){
    if(!Object.prototype.hasOwnProperty.call(attrs,k))continue;
    var v=attrs[k];if(v===null||v===undefined||v===false)continue;
    if(k==='text')el.textContent=v;
    else if(k==='html')el.innerHTML=v;
    else if(k==='style')el.setAttribute('style',v);
    else el.setAttribute(k,v===true?'':String(v));
  }
  if(kids!==undefined&&kids!==null){
    (Array.isArray(kids)?kids:[kids]).forEach(function(c){
      if(c===null||c===undefined||c===false)return;
      el.appendChild(typeof c==='string'||typeof c==='number'?document.createTextNode(String(c)):c);
    });
  }
  return el;
}
function sfx(name){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name,{volume:0.5});}catch(e){}}
function toast(msg){try{if(TC.UI&&TC.UI.toast)TC.UI.toast(msg,2200);}catch(e){}}
function upper(s){return String(s||'').toUpperCase();}
function jerseySvg(k,sz,side,samplePlayer){
  sz=sz||136;
  var preview={
    shirt:isHex(k&&k.shirt)?k.shirt:'#0B3C9D',
    accent:isHex(k&&k.accent)?k.accent:'#F8C91C',
    trim:isHex(k&&k.trim)?k.trim:'#F7F5EF',
    trousers:isHex(k&&k.trousers)?k.trousers:'#092154',
    cap:isHex(k&&k.cap)?k.cap:(k&&k.shirt||'#0B3C9D'),
    helmet:isHex(k&&k.helmet)?k.helmet:'#092154',
    design:DESIGNS.indexOf(k&&k.design)>=0?k.design:'yoke'
  };
  if(side==='back'){
    var sh=preview.shirt,ac=preview.accent,tr=preview.trim,ds=preview.design;
    var JN=TC.JerseyNumbers;
    var ink=(JN&&typeof JN.contrastInk==='function')?JN.contrastInk(sh,ac,tr,ds):{fill:'#FFFFFF',outline:tr,nameFill:'#FFFFFF',isWhites:ds==='whites'};
    var nm=String((samplePlayer&&samplePlayer.shirtName)||'KOHLI').toUpperCase().replace(/[^A-Z0-9 '\-]/g,'').slice(0,12);
    var num=(samplePlayer&&samplePlayer.shirtNo!==undefined&&samplePlayer.shirtNo!=='')?String(samplePlayer.shirtNo).replace(/[^0-9]/g,'').slice(0,2):'18';
    var patSvg='';
    if(ds==='yoke')patSvg='<rect x="20" y="10" width="60" height="14" fill="'+ac+'" clip-path="url(#ks-clip)"/><rect x="20" y="23.5" width="60" height="2" fill="'+tr+'" clip-path="url(#ks-clip)"/>';
    else if(ds==='sides'||ds==='panels')patSvg='<rect x="26" y="18" width="9" height="74" fill="'+ac+'" clip-path="url(#ks-clip)"/><rect x="65" y="18" width="9" height="74" fill="'+ac+'" clip-path="url(#ks-clip)"/>';
    else if(ds==='hoop')patSvg='<rect x="24" y="42" width="52" height="16" fill="'+ac+'" clip-path="url(#ks-clip)"/>';
    else if(ds==='sash')patSvg='<polygon points="28,8 42,8 76,92 62,92" fill="'+ac+'" opacity="0.82" clip-path="url(#ks-clip)"/>';
    else if(ds==='chevron')patSvg='<polygon points="24,36 50,52 76,36 76,46 50,62 24,46" fill="'+ac+'" opacity="0.8" clip-path="url(#ks-clip)"/>';
    else if(ds==='halves')patSvg='<rect x="50" y="8" width="30" height="84" fill="'+ac+'" clip-path="url(#ks-clip)"/>';
    else if(ds==='stripes')patSvg='<rect x="33" y="8" width="7" height="84" fill="'+ac+'" clip-path="url(#ks-clip)"/><rect x="47" y="8" width="7" height="84" fill="'+ac+'" clip-path="url(#ks-clip)"/><rect x="61" y="8" width="7" height="84" fill="'+ac+'" clip-path="url(#ks-clip)"/>';
    else if(ds==='fade')patSvg='<defs><linearGradient id="ks-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="15%" stop-color="'+sh+'"/><stop offset="100%" stop-color="'+ac+'"/></linearGradient></defs><rect x="22" y="10" width="56" height="82" fill="url(#ks-fade)" clip-path="url(#ks-clip)"/>';
    var fFam=ink.isWhites?'Georgia, serif':'"Arial Black", Impact, Arial, sans-serif';
    var strokeAttr=ink.isWhites?'':' stroke="'+ink.outline+'" stroke-width="2.2" paint-order="stroke fill" stroke-linejoin="round"';
    var nameStroke=ink.isWhites?'':' stroke="'+ink.outline+'" stroke-width="1.1" paint-order="stroke fill" stroke-linejoin="round"';
    var pathD='M22 18 L36 10 L64 10 L78 18 L92 38 L78 46 L72 34 L72 90 L28 90 L28 34 L22 46 L8 38 Z';
    return '<svg viewBox="0 0 100 100" width="'+sz+'" height="'+sz+'"><defs><clipPath id="ks-clip"><path d="'+pathD+'"/></clipPath></defs>'
      +'<path d="'+pathD+'" fill="'+sh+'" stroke="'+tr+'" stroke-width="2.2"/>'
      +patSvg
      +'<path d="M36 10 Q50 16 64 10" fill="none" stroke="'+tr+'" stroke-width="3.2"/>'
      +'<rect x="34" y="19" width="32" height="1.5" fill="'+tr+'" opacity="0.85"/>'
      +'<text x="50" y="38" text-anchor="middle" font-family=\''+fFam+'\' font-weight="900" font-size="9.2" letter-spacing="0.4" fill="'+ink.nameFill+'"'+nameStroke+'>'+nm.slice(0,12)+'</text>'
      +'<text x="50" y="74" text-anchor="middle" font-family=\''+fFam+'\' font-weight="900" font-size="'+(num.length>1?'35':'38')+'" fill="'+ink.fill+'"'+strokeAttr+'>'+num+'</text>'
      +(ink.isWhites?'':'<rect x="40" y="83" width="20" height="1.5" fill="'+ink.outline+'" opacity="0.9"/>')
      +'</svg>';
  }
  try{if(TC.Kits&&typeof TC.Kits.shirtSvg==='function')return TC.Kits.shirtSvg(preview,sz);}catch(e){}
  var sh2=preview.shirt,ac2=preview.accent,tr2=preview.trim;
  return '<svg viewBox="0 0 100 100" width="'+sz+'" height="'+sz+'"><path d="M22 18 L36 10 L64 10 L78 18 L92 38 L78 46 L72 34 L72 90 L28 90 L28 34 L22 46 L8 38 Z" fill="'+sh2+'" stroke="'+tr2+'" stroke-width="2.5"/><path d="M28 24 L72 24 L72 36 L28 36 Z" fill="'+ac2+'" opacity="0.9"/><path d="M36 10 Q50 22 64 10" fill="none" stroke="'+tr2+'" stroke-width="3"/></svg>';
}

function allTeams(){
  var out=[],seen={};
  function push(id,name,short,kit,group,nation){
    if(!id||seen[id]||!kit||!kit.shirt)return;
    seen[id]=true;
    out.push({id:id,key:nation?'nat:'+nation:'team:'+id,name:name||id,short:short||id,kit:Object.assign({},kit),group:group||'TEAMS',nation:nation||null});
  }
  try{
    var Dt=TC.Data;
    if(Dt&&typeof Dt.nationalTeams==='function'){
      Dt.nationalTeams().forEach(function(t){push(t.id,t.name,t.short||t.name,t.kit,'NATIONS',t.id);});
    }
  }catch(e){}
  try{
    var PS=TC.PlaySides;
    if(PS&&typeof PS.leagueList==='function'){
      PS.leagueList().forEach(function(lg){
        (PS.leagueTeams(lg.id,false)||[]).forEach(function(s){
          var t=lg.id==='HUNDRED'?PS.hundredTeam(s.id):PS.leagueTeam(s.id);
          if(t)push(s.id,s.name,s.short,t.kit,lg.short||lg.id,null);
        });
      });
    }
  }catch(e){}
  return out;
}

var ACTIVE_OV=null;
function closeStudio(immediate){
  var old=ACTIVE_OV;
  ACTIVE_OV=null;
  try{document.documentElement.classList.remove('rc-studio-open');}catch(e){}
  if(!old||!old.parentNode)return;
  if(immediate){old.parentNode.removeChild(old);return;}
  old.classList.remove('is-in');
  old.classList.add('is-leaving');
  window.setTimeout(function(){
    if(old.parentNode)old.parentNode.removeChild(old);
  },220);
}

function openStudio(startTab){
  closeStudio(true);
  var tab=startTab==='draft'?'draft':'kits';
  var teams=allTeams();
  var selTeam=teams[0]||null;
  var draftKit=selTeam?Object.assign({},CUSTOM[selTeam.key]||selTeam.kit):Object.assign({},PRESETS[0]);
  if(DESIGNS.indexOf(draftKit.design)<0)draftKit.design='yoke';
  if(!isHex(draftKit.trim))draftKit.trim='#F7F5EF';
  var activeColorField='shirt';
  var teamSearch='';
  var viewSide='front';

  // Fantasy Draft state
  var draftState={step:'pool',format:'T20',overs:20,teamName:'MY ALL-STARS',kit:Object.assign({},PRESETS[0]),pool:[],mine:[],ai:[],turn:'mine',filter:'ALL',query:''};
  function toNum(v,fallback){
    if(v===null||v===undefined||v===''||typeof v==='object'||typeof v==='boolean')return fallback;
    var n=Number(v);
    return isFinite(n)&&n>0?n:fallback;
  }
  function buildPool(){
    var seen={},list=[];
    function addPlayers(players,tag){
      (players||[]).forEach(function(p){
        if(!p||!p.name)return;
        var k=p.name.toLowerCase();
        if(seen[k])return;
        seen[k]=true;
        var rp=null;
        try{
          if(TC.RealData&&typeof TC.RealData.player==='function'){
            rp=TC.RealData.player(p.realId||p.id)||null;
          }
        }catch(e){}
        var r=(p.ratings&&Object.keys(p.ratings).length)?p.ratings:null;
        if(!r&&rp&&rp.ratings){
          try{r=(TC.RealData&&typeof TC.RealData.flatRatings==='function')?TC.RealData.flatRatings(rp):rp.ratings;}catch(e){r=rp.ratings;}
        }
        r=r||{};
        var src=rp||p;
        var hasBatKeys=isFinite(Number(r.timing))||isFinite(Number(r.power))||isFinite(Number(r.placement));
        var hasBwlKeys=isFinite(Number(r.accuracy))||isFinite(Number(r.movement))||isFinite(Number(r.variation));
        var bat=hasBatKeys
          ? Math.round(0.3*toNum(r.timing,50)+0.2*toNum(r.power,50)+0.1*toNum(r.placement,50)+0.15*toNum(r.vsPace,50)+0.15*toNum(r.vsSpin,50)+0.1*toNum(r.temperament,50))
          : Math.round(toNum(r.batting,toNum(src.bat,src.star?80:64)));
        var bowlKind=String(src.bowl||p.bowl||'');
        var styleStr=String(src.style||p.style||p.bowlStyle||p.bowlType||'');
        var isSpin=/spin|ob|lb|sla|slc|lws|off|leg|ortho/i.test(bowlKind+' '+styleStr);
        var bwl=hasBwlKeys
          ? Math.round(isSpin
            ? 0.35*toNum(r.accuracy,42)+0.35*toNum(r.movement,42)+0.2*toNum(r.variation,42)+0.05*toNum(r.pace,42)+0.05*toNum(r.stamina,45)
            : 0.33*toNum(r.accuracy,42)+0.27*toNum(r.pace,42)+0.25*toNum(r.movement,42)+0.1*toNum(r.variation,42)+0.05*toNum(r.stamina,45))
          : Math.round(toNum(r.bowling,toNum(r.bowlSkill,toNum(src.bowlSkill,bowlKind?68:40))));
        var role=String(src.role||p.role||'batter').toLowerCase();
        var rTag=(p.keeper||src.keeper||p.wk||p.isWK||role.indexOf('keep')>=0||role==='wk')?'WK'
          :(role.indexOf('all')>=0||role==='ar'||(bat>=62&&bwl>=62&&!!bowlKind))?'AR'
          :(role.indexOf('bowl')>=0||role==='pace'||role==='spin'||(!!bowlKind&&bwl-bat>=8))?'BOWL'
          :'BAT';
        var ovr=Math.round(rTag==='BAT'?bat*0.92+bwl*0.08:rTag==='BOWL'?bwl*0.92+bat*0.08:rTag==='WK'?bat*0.88+bwl*0.12:Math.max(bat,bwl)*0.65+Math.min(bat,bwl)*0.35+4);
        if(!isFinite(ovr))ovr=65;
        list.push({raw:p,name:p.name,short:p.short||p.name,role:rTag,bat:bat,bwl:bwl,ovr:Math.min(99,Math.max(45,ovr)),tag:tag||'',style:styleStr});
      });
    }
    try{
      var Dt=TC.Data;
      if(Dt&&typeof Dt.nationalTeams==='function'){
        Dt.nationalTeams().forEach(function(t){addPlayers(t.players,t.id);});
      }
    }catch(e){}
    try{
      var PS=TC.PlaySides;
      if(PS&&typeof PS.leagueList==='function'){
        ['IPL','PSL','BBL','SA20'].forEach(function(lg){
          (PS.leagueTeams(lg,false)||[]).slice(0,4).forEach(function(s){
            var t=PS.leagueTeam(s.id);
            if(t)addPlayers(t.players,s.abbr||lg);
          });
        });
      }
    }catch(e){}
    list.sort(function(a,b){return b.ovr-a.ovr;});
    return list;
  }
  draftState.pool=buildPool();

  var ov=h('div','rc-studio-ov',{role:'dialog','aria-modal':'true','aria-label':'Kit Studio and Fantasy Draft'});
  var shell=h('div','rc-studio-shell');
  var body=h('div','rc-studio-body');
  var tabK=h('button','rc-st-tab'+(tab==='kits'?' is-on':''),{type:'button',text:'KIT STUDIO'});
  var tabD=h('button','rc-st-tab'+(tab==='draft'?' is-on':''),{type:'button',text:'FANTASY DRAFT'});
  var tabP=h('button','rc-st-tab',{type:'button',text:'PLAYERS'});
  var closeB=h('button','rc-st-x',{type:'button','aria-label':'Close',text:'✕'});
  tabK.onclick=function(){sfx('ui_tap');tab='kits';render();};
  tabD.onclick=function(){sfx('ui_tap');tab='draft';render();};
  tabP.onclick=function(){
    sfx('ui_tap');
    try{if(TC.SquadXI&&typeof TC.SquadXI.openHub==='function')TC.SquadXI.openHub({cat:'intl'});}catch(e){}
  };
  closeB.onclick=function(){sfx('ui_back');closeStudio();};
  var head=h('header','rc-studio-head',null,[
    h('div','rc-studio-title',null,[h('span',null,{text:'QUICK PLAY '}),h('b',null,{text:'STUDIO'})]),
    h('div','rc-studio-tabs',null,[tabK,tabD,tabP]),
    closeB
  ]);
  shell.appendChild(head);
  shell.appendChild(body);
  ov.appendChild(shell);
  ov.addEventListener('pointerdown',function(ev){ev.stopPropagation();});
  (document.getElementById('ui-root')||document.body).appendChild(ov);
  try{document.documentElement.classList.add('rc-studio-open');}catch(e){}
  void ov.offsetWidth;
  ov.classList.add('is-in');
  ACTIVE_OV=ov;

  function renderKits(){
    body.innerHTML='';
    var left=h('div','rc-ks-left');
    var sIn=h('input','rc-ks-search',{type:'search',value:teamSearch,placeholder:'Search team\u2026','aria-label':'Search teams'});
    var list=h('div','rc-ks-teams');
    function fillTeams(){
      list.innerHTML='';
      var q=teamSearch.trim().toLowerCase();
      var prevGroup='';
      var shown=teams.filter(function(t){
        if(!q)return true;
        return (t.name+' '+t.short+' '+t.group+' '+t.id).toLowerCase().indexOf(q)>=0;
      });
      if(!shown.length){
        list.appendChild(h('div','rc-ks-empty',{text:'No matching teams.'}));
        return;
      }
      shown.forEach(function(t){
        if(t.group!==prevGroup){
          prevGroup=t.group;
          list.appendChild(h('div','rc-ks-grp',{text:t.group}));
        }
        var bare=normKitKey(t.key);
        var savedKit=CUSTOM[t.key]||CUSTOM['ps:'+bare]||CUSTOM['team:'+bare]||CUSTOM['nat:'+bare]||null;
        var b=h('button','rc-ks-team'+(selTeam&&selTeam.id===t.id?' is-on':''),{type:'button'},[
          h('span','rc-ks-sw',{style:'background:'+(savedKit&&isHex(savedKit.shirt)?savedKit.shirt:t.kit.shirt)}),
          h('span','rc-ks-tn',{text:upper(t.short||t.name)}),
          savedKit?h('small','rc-ks-cust',{text:'CUSTOM'}):null
        ]);
        b.onclick=function(){
          sfx('ui_tap');selTeam=t;
          draftKit=Object.assign({},savedKit||t.kit);
          if(DESIGNS.indexOf(draftKit.design)<0)draftKit.design='yoke';
          if(!isHex(draftKit.trim))draftKit.trim='#F7F5EF';
          renderKits();
        };
        list.appendChild(b);
      });
    }
    sIn.oninput=function(){teamSearch=sIn.value;fillTeams();};
    fillTeams();
    left.appendChild(sIn);
    left.appendChild(list);

    var center=h('div','rc-ks-preview');
    center.appendChild(h('div','rc-ks-pname',{text:selTeam?upper(selTeam.name):'CUSTOM TEAM'}));
    var sampleP=(function(){
      if(!selTeam)return{shirtName:'KOHLI',shirtNo:18};
      try{
        var raw=TC.SquadXI&&typeof TC.SquadXI.rawTeam==='function'?TC.SquadXI.rawTeam(selTeam.id):null;
        var p0=raw&&raw.players&&raw.players[0]?raw.players[0]:null;
        if(p0&&TC.JerseyNumbers&&typeof TC.JerseyNumbers.resolve==='function'){
          var r=TC.JerseyNumbers.resolve(p0,raw);
          return{shirtName:r.shirtName||'PLAYER',shirtNo:r.shirtNo};
        }
      }catch(e){}
      return{shirtName:(selTeam.short||'PLAYER').slice(0,12),shirtNo:18};
    })();
    var sideToggle=h('div','rc-ks-sides',null,[
      (function(){var b=h('button','rc-ks-sidebtn'+(viewSide==='front'?' is-on':''),{type:'button',text:'FRONT'});b.onclick=function(){sfx('ui_tap');viewSide='front';renderKits();};return b;})(),
      (function(){var b=h('button','rc-ks-sidebtn'+(viewSide==='back'?' is-on':''),{type:'button',text:'BACK'});b.onclick=function(){sfx('ui_tap');viewSide='back';renderKits();};return b;})()
    ]);
    center.appendChild(sideToggle);
    center.appendChild(h('div','rc-ks-jersey',{html:jerseySvg(draftKit,196,viewSide,sampleP)}));
    center.appendChild(h('div','rc-ks-pmeta',{text:'PATTERN: '+upper(draftKit.design||'yoke')+' · '+upper(viewSide)}));
    var actions=h('div','rc-ks-actions');
    var saveBtn=h('button','rc-ks-save',{type:'button',text:'SAVE KIT'});
    saveBtn.onclick=function(){
      if(!selTeam)return;
      var savedCopy=Object.assign({},draftKit);
      var bare=normKitKey(selTeam.key);
      CUSTOM[selTeam.key]=savedCopy;
      if(!selTeam.nation){CUSTOM['ps:'+bare]=savedCopy;CUSTOM['team:'+bare]=savedCopy;}
      saveKits(CUSTOM);
      try{if(TC.Kits&&typeof TC.Kits.dressAll==='function')TC.Kits.dressAll();}catch(e){}
      try{if(TC.Kits&&typeof TC.Kits.reset==='function')TC.Kits.reset();}catch(e){}
      sfx('ui_confirm');
      toast('Saved custom kit for '+selTeam.short+'!');
      renderKits();
    };
    var resetBtn=h('button','rc-ks-reset',{type:'button',text:'RESET'});
    resetBtn.onclick=function(){
      if(!selTeam)return;
      var bare=normKitKey(selTeam.key);
      delete CUSTOM[selTeam.key];
      delete CUSTOM['ps:'+bare];
      delete CUSTOM['team:'+bare];
      delete CUSTOM['nat:'+bare];
      delete CUSTOM[bare];
      saveKits(CUSTOM);
      try{if(TC.Kits&&typeof TC.Kits.dressAll==='function')TC.Kits.dressAll();}catch(e){}
      draftKit=Object.assign({},selTeam.kit);
      if(DESIGNS.indexOf(draftKit.design)<0)draftKit.design='yoke';
      sfx('ui_back');
      toast('Reset '+selTeam.short+' to default kit.');
      renderKits();
    };
    actions.appendChild(saveBtn);
    actions.appendChild(resetBtn);
    center.appendChild(actions);

    var right=h('div','rc-ks-controls');
    right.appendChild(h('div','rc-ks-lbl',{text:'JERSEY PATTERN'}));
    var pgrid=h('div','rc-ks-patterns');
    DESIGNS.forEach(function(d){
      var pb=h('button','rc-ks-pat'+(draftKit.design===d?' is-on':''),{type:'button',text:upper(d)});
      pb.onclick=function(){sfx('ui_tap');draftKit.design=d;renderKits();};
      pgrid.appendChild(pb);
    });
    right.appendChild(pgrid);

    right.appendChild(h('div','rc-ks-lbl',{text:'EDIT PART COLOR'}));
    var frow=h('div','rc-ks-fields');
    [['shirt','SHIRT'],['accent','ACCENT'],['trim','TRIM'],['trousers','PANTS'],['cap','CAP'],['helmet','HELMET']].forEach(function(f){
      var fb=h('button','rc-ks-fld'+(activeColorField===f[0]?' is-on':''),{type:'button','aria-label':'Edit '+f[1]+' color',title:f[1]},[
        h('span','rc-ks-dot',{style:'background:'+(draftKit[f[0]]||'#16181D')}),
        h('span',null,{text:f[1]})
      ]);
      fb.onclick=function(){sfx('ui_tap');activeColorField=f[0];renderKits();};
      frow.appendChild(fb);
    });
    right.appendChild(frow);

    var swrow=h('div','rc-ks-swatches');
    SWATCHES.forEach(function(hex){
      var sb=h('button','rc-ks-swatch'+(upper(draftKit[activeColorField])===upper(hex)?' is-on':''),{type:'button',style:'background:'+hex,'aria-label':hex});
      sb.onclick=function(){sfx('ui_tap');draftKit[activeColorField]=hex;renderKits();};
      swrow.appendChild(sb);
    });
    var picker=h('input','rc-ks-color',{type:'color',value:isHex(draftKit[activeColorField])?draftKit[activeColorField]:'#0B3C9D'});
    picker.oninput=function(){
      draftKit[activeColorField]=picker.value;
      var j=center.querySelector('.rc-ks-jersey');
      if(j)j.innerHTML=jerseySvg(draftKit,196,viewSide,sampleP);
      var activeDot=frow.querySelector('.rc-ks-fld.is-on .rc-ks-dot');
      if(activeDot)activeDot.style.background=picker.value;
    };
    swrow.appendChild(picker);
    right.appendChild(swrow);

    right.appendChild(h('div','rc-ks-lbl',{text:'PRO PRESETS'}));
    var prrow=h('div','rc-ks-presets');
    PRESETS.forEach(function(pr){
      var b=h('button','rc-ks-preset',{type:'button','aria-label':pr.name,title:pr.name},[
        h('span','rc-ks-ps',{style:'background:linear-gradient(135deg,'+pr.shirt+' 55%,'+pr.accent+' 55%)'}),
        h('span',null,{text:pr.name})
      ]);
      b.onclick=function(){sfx('ui_tap');draftKit=Object.assign({},pr);renderKits();};
      prrow.appendChild(b);
    });
    right.appendChild(prrow);

    body.appendChild(h('div','rc-ks-grid',null,[left,center,right]));
  }

  function aiPickOne(){
    var taken={};
    draftState.mine.concat(draftState.ai).forEach(function(x){taken[x.name]=true;});
    var needRole=draftState.ai.filter(function(x){return x.role==='WK';}).length<1?'WK':
                 draftState.ai.filter(function(x){return x.role==='BOWL';}).length<4?'BOWL':
                 draftState.ai.filter(function(x){return x.role==='BAT';}).length<4?'BAT':null;
    var avail=draftState.pool.filter(function(x){return!taken[x.name];});
    var pick=needRole?avail.filter(function(x){return x.role===needRole;})[0]:null;
    if(!pick)pick=avail[0];
    if(pick)draftState.ai.push(pick);
  }

  var draftTeams={};
  if(TC.Data&&typeof TC.Data.addTeamSource==='function'){
    TC.Data.addTeamSource(function(id){return draftTeams[id]||null;});
  }

  function launchDraftMatch(){
    if(draftState.mine.length<11){while(draftState.mine.length<11){var t={};draftState.mine.concat(draftState.ai).forEach(function(x){t[x.name]=true;});var nx=draftState.pool.filter(function(x){return!t[x.name];})[0];if(!nx)break;draftState.mine.push(nx);}}
    while(draftState.ai.length<11)aiPickOne();
    var Dt=TC.Data;
    var myPlayers=draftState.mine.map(function(x){return Object.assign({},x.raw,{name:x.name,short:x.short});});
    var aiPlayers=draftState.ai.map(function(x){return Object.assign({},x.raw,{name:x.name,short:x.short});});
    var myId='DRAFT-MY',aiId='DRAFT-AI';
    var myKit=Object.assign({},draftState.kit);
    var aiIdx=(PRESETS.indexOf(draftState.kit)+2)%PRESETS.length;
    if(PRESETS[aiIdx].shirt===myKit.shirt)aiIdx=(aiIdx+1)%PRESETS.length;
    var aiKit=Object.assign({},PRESETS[aiIdx]);
    var myShort=(draftState.teamName||'MY XI').replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase()||'MYX';
    var myTeam=Dt&&Dt.makeTeam?Dt.makeTeam(myId,draftState.teamName||'MY ALL-STARS',myShort,'Custom Fantasy Draft XI.',myKit,myPlayers):{id:myId,name:draftState.teamName||'MY ALL-STARS',short:myShort,kit:myKit,players:myPlayers};
    var aiTeam=Dt&&Dt.makeTeam?Dt.makeTeam(aiId,'RIVAL ALL-STARS','RVL','AI Drafted Rival XI.',aiKit,aiPlayers):{id:aiId,name:'RIVAL ALL-STARS',short:'RVL',kit:aiKit,players:aiPlayers};
    myTeam.abbr=myShort;aiTeam.abbr='RVL';
    draftTeams[myId]=myTeam;draftTeams[aiId]=aiTeam;
    closeStudio();
    var fmt=draftState.format==='T10'?'T10':draftState.format==='ODI'?'ODI':'T20';
    var overs=fmt==='T10'?10:fmt==='ODI'?50:20;
    try{
      if(TC.QPMatch&&typeof TC.QPMatch.playCustom==='function'){
        TC.QPMatch.playCustom(myTeam,aiTeam,fmt,overs);return;
      }
      if(TC.FullMatch&&typeof TC.FullMatch.create==='function'&&TC.Game&&typeof TC.Game.playManagerMatch==='function'){
        var seed=(Date.now()^0xD4AF7)>>>0;
        var fm=TC.FullMatch.create({format:fmt,teamA:myTeam,teamB:aiTeam,playerId:null,tossWinner:'A',battingFirst:'A',seed:seed,venue:'seawall',level:'intl',competition:'qpmatch',difficulty:'normal',tieSO:true,soLive:{bat:true,bowl:true},cameras:true});
        if(fm){
          fm.human={side:'A',bat:true,bowl:true,mode:'both'};
          fm.exhibition=true;
          fm.time='night';
          fm.qpm={v:1,setup:{format:fmt,team:myId,opponent:aiId,who:'user'},lives:0,stays:[],toss:{mine:true,decision:'bat'}};
          TC.UI.showScreen('none');
          var goHome=function(){try{if(TC.Game&&TC.Game.goHome)TC.Game.goHome();else TC.UI.showScreen('home');}catch(eH){}};
          if(TC.Game.playManagerMatch({fm:fm,side:'A',venue:fm.venue,bowlers:true,labels:{quit:'HOME',restart:'SIM TO END',quitAgain:'TAP AGAIN TO EXIT'},onEnd:goHome,onHandBack:goHome})){
            toast('Fantasy Draft · '+fmt+' match live!');
            return;
          }
        }
      }
      if(TC.Game&&typeof TC.Game.startMatch==='function'){
        TC.Game.startMatch({mode:'chase',overs:Math.min(overs,20),team:myId,opponent:aiId,difficulty:'normal'});
        toast('Fantasy Draft match started!');
        return;
      }
    }catch(e){}
    toast('Draft ready! Launch Quick Match to play.');
  }

  function renderDraft(){
    body.innerHTML='';
    var taken={};
    draftState.mine.concat(draftState.ai).forEach(function(x){taken[x.name]=true;});
    var top=h('div','rc-dr-top',null,[
      h('div','rc-dr-opts',null,[
        h('input','rc-dr-name',{type:'text',maxlength:'22',value:draftState.teamName,placeholder:'Team Name','aria-label':'Team name'}),
        h('div','rc-dr-fmts',null,[['T10',10],['T20',20],['ODI',50]].map(function(f){
          var fb=h('button','rc-ks-pat'+(draftState.format===f[0]?' is-on':''),{type:'button',text:f[0]});
          fb.onclick=function(){sfx('ui_tap');draftState.format=f[0];draftState.overs=f[1];renderDraft();};
          return fb;
        }))
      ]),
      h('div','rc-dr-kitrow',null,PRESETS.map(function(pr){
        var b=h('button','rc-ks-sw'+(draftState.kit.shirt===pr.shirt?' is-on':''),{type:'button',title:pr.name,style:'background:linear-gradient(135deg,'+pr.shirt+' 55%,'+pr.accent+' 55%)'});
        b.onclick=function(){sfx('ui_tap');draftState.kit=Object.assign({},pr);renderDraft();};
        return b;
      }))
    ]);
    var nameInput=top.querySelector('.rc-dr-name');
    nameInput.oninput=function(){draftState.teamName=nameInput.value||'MY ALL-STARS';};

    var filterBar=h('div','rc-dr-filters');
    ['ALL','BAT','AR','WK','BOWL'].forEach(function(r){
      var rb=h('button','rc-ks-pat'+(draftState.filter===r?' is-on':''),{type:'button',text:r});
      rb.onclick=function(){sfx('ui_tap');draftState.filter=r;renderDraft();};
      filterBar.appendChild(rb);
    });
    var autoBtn=h('button','rc-dr-auto',{type:'button',text:'AUTO-FILL XI'});
    autoBtn.onclick=function(){
      sfx('ui_confirm');
      while(draftState.mine.length<11){
        var tk={};draftState.mine.concat(draftState.ai).forEach(function(x){tk[x.name]=true;});
        var avail=draftState.pool.filter(function(x){return!tk[x.name];});
        if(!avail.length)break;
        draftState.mine.push(avail[0]);
        if(draftState.ai.length<11)aiPickOne();
      }
      renderDraft();
    };
    var playBtn=h('button','rc-dr-play'+(draftState.mine.length>=11?' is-ready':''),{type:'button',text:draftState.mine.length>=11?'PLAY DRAFT MATCH':'DRAFT ('+draftState.mine.length+'/11)'});
    playBtn.disabled=draftState.mine.length<1;
    playBtn.onclick=function(){sfx('ui_confirm');launchDraftMatch();};
    filterBar.appendChild(autoBtn);
    filterBar.appendChild(playBtn);

    var poolEl=h('div','rc-dr-pool');
    var shown=draftState.pool.filter(function(p){
      return !taken[p.name]&&(draftState.filter==='ALL'||p.role===draftState.filter);
    }).slice(0,80);
    shown.forEach(function(p){
      var row=h('button','rc-dr-row',{type:'button'},[
        h('span','rc-dr-role rc-dr-role--'+p.role,{text:p.role}),
        h('span','rc-dr-pn',{text:upper(p.name)}),
        h('span','rc-dr-tag',{text:p.tag}),
        h('span','rc-dr-ovr num',{text:String(p.ovr)}),
        h('span','rc-dr-pick',{text:'+ DRAFT'})
      ]);
      row.onclick=function(){
        if(draftState.mine.length>=11){toast('Your XI is full! Tap PLAY DRAFT MATCH.');return;}
        sfx('ui_confirm');
        draftState.mine.push(p);
        if(draftState.ai.length<11)aiPickOne();
        renderDraft();
      };
      poolEl.appendChild(row);
    });

    var mineEl=h('div','rc-dr-side',null,[
      h('div','rc-dr-sh',{text:'YOUR XI ('+draftState.mine.length+'/11)'}),
      h('div','rc-dr-slist',null,draftState.mine.map(function(p,i){
        var r=h('div','rc-dr-sr',null,[h('b',null,{text:(i+1)+'. '+upper(p.short)}),h('small',null,{text:p.role+' · '+p.ovr})]);
        r.onclick=function(){draftState.mine.splice(i,1);renderDraft();};
        return r;
      }))
    ]);
    var aiEl=h('div','rc-dr-side rc-dr-side--ai',null,[
      h('div','rc-dr-sh',{text:'RIVAL XI ('+draftState.ai.length+'/11)'}),
      h('div','rc-dr-slist',null,draftState.ai.map(function(p,i){
        return h('div','rc-dr-sr',null,[h('b',null,{text:(i+1)+'. '+upper(p.short)}),h('small',null,{text:p.role+' · '+p.ovr})]);
      }))
    ]);

    body.appendChild(top);
    body.appendChild(filterBar);
    body.appendChild(h('div','rc-dr-grid',null,[poolEl,h('div','rc-dr-squads',null,[mineEl,aiEl])]));
  }

  function render(){
    tabK.classList.toggle('is-on',tab==='kits');
    tabD.classList.toggle('is-on',tab==='draft');
    if(tab==='kits')renderKits();else renderDraft();
  }
  render();
}

TC.QPStudio={
  override:overrideKey,
  getCustomKits:function(){return Object.assign({},CUSTOM);},
  openKitStudio:function(){openStudio('kits');},
  openDraft:function(){openStudio('draft');},
  close:closeStudio
};
})(typeof window!=='undefined'?window:globalThis);
