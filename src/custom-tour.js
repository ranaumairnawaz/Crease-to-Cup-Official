/* Custom Tournament Engine (TC.CustomTour)
 * Supports:
 * - Mixed team pools: International, Franchise (IPL/PSL/BBL/SA20/CPL/ILT20/Hundred), & Representative (World/Asia/Africa/Europe/Oceania/Americas XI)
 * - 4 to 16 teams, 1+ user-controlled teams
 * - Formats: T10 (10), T20 (20), ODI (50), CUSTOM (1-50 overs)
 * - Structures:
 *     'rr_semi'    -> Single or Double Round Robin + Top 4 Semis & Final
 *     'rr_playoff' -> Single or Double Round Robin + IPL-style Playoffs (Q1, Eliminator, Q2, Final)
 *     'groups_ko'  -> 2 Groups (Top 2 from each) -> Semis & Final
 *     'knockout'   -> Pure Knockout Bracket (4, 8, or 16 teams)
 * - Accurate ICC NRR (full quota overs if all out)
 * - Full persistence in localStorage ('ctc.customTours.v1')
 */
(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='ctc.customTours.v1';

function storage(){
  try{if(root.localStorage)return root.localStorage;}catch(e){}
  return null;
}
function clone(x){
  try{return JSON.parse(JSON.stringify(x));}catch(e){return x;}
}
function uid(){
  return 'ct-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*1e6).toString(36);
}
function readAll(){
  try{
    var st=storage();
    var raw=st?st.getItem(KEY):null;
    var o=raw?JSON.parse(raw):null;
    return o&&Array.isArray(o.list)?o:{v:1,list:[]};
  }catch(e){return{v:1,list:[]};}
}
function writeAll(o){
  try{
    var st=storage();
    if(!st)return false;
    st.setItem(KEY,JSON.stringify({v:1,list:o.list||[]}));
    return true;
  }catch(e){return false;}
}

/* Unified catalog of every selectable team across Nations, Rep XIs, & Franchise Leagues */
function teamCatalog(){
  var out=[],seen={};
  var push=function(item){
    if(!item||!item.id||seen[item.id])return;
    seen[item.id]=true;
    out.push(item);
  };
  /* 1. Representative / All-Star Teams */
  if(TC.RepTeams&&typeof TC.RepTeams.all==='function'){
    TC.RepTeams.all().forEach(function(t){
      push({id:t.id,name:t.name,short:t.short||t.code,code:t.code,cat:'REP',catLabel:'ALL-STARS',region:t.region,kit:t.kit||{},stadium:t.stadium,isRep:true});
    });
  }
  /* 2. International Nations */
  var D=TC.Data;
  if(D&&typeof D.nationalTeams==='function'){
    (D.nationalTeams()||[]).forEach(function(t){
      var code=t.code||t.id;
      var fullName=t.name;
      try{
        if((!fullName||fullName.toUpperCase()===String(code).toUpperCase())&&TC.Flags&&typeof TC.Flags.name==='function'){
          var fn=TC.Flags.name(code);
          if(fn)fullName=fn;
        }
      }catch(e){}
      push({id:code,name:fullName||code,short:t.short||code,code:code,cat:'INTL',catLabel:'INTERNATIONAL',nation:code,kit:t.kit||{},stadium:t.stadium||null});
    });
  }
  /* 3. Franchise Leagues via TC.PlaySides */
  var PS=TC.PlaySides;
  if(PS&&typeof PS.leagueList==='function'&&typeof PS.leagueTeams==='function'){
    PS.leagueList().forEach(function(lg){
      var lid=String(lg.id||'').toUpperCase();
      var sides=PS.leagueTeams(lid,false)||[];
      sides.forEach(function(t){
        push({id:t.id,name:t.name,short:t.short||t.abbr||t.code,code:t.abbr||t.code,cat:lid,catLabel:lg.short||lid,nation:lg.nation||t.nation||null,kit:t.kit||{},stadium:t.stadium||null});
      });
    });
  }
  return out;
}

var _metaCache=null;
function teamMeta(id){
  if(!_metaCache){
    var cat=teamCatalog();
    if(cat.length){
      _metaCache={};
      for(var i=0;i<cat.length;i++)_metaCache[cat[i].id]=cat[i];
    }else{
      for(var j=0;j<cat.length;j++)if(cat[j].id===id)return cat[j];
    }
  }
  if(_metaCache&&_metaCache[id])return _metaCache[id];
  return{id:id,name:String(id),short:String(id),code:String(id).slice(0,4).toUpperCase(),cat:'INTL',catLabel:'TEAM',kit:{}};
}

function resolveTeamObj(id,xiOverride){
  var base=null;
  try{
    if(TC.RepTeams&&typeof TC.RepTeams.isRep==='function'&&TC.RepTeams.isRep(id))base=TC.RepTeams.buildTeam(id);
    if(!base&&TC.PlaySides){
      if(typeof TC.PlaySides.isHundred==='function'&&TC.PlaySides.isHundred(id))base=TC.PlaySides.hundredTeam(id);
      else if(typeof TC.PlaySides.isLeagueTeam==='function'&&TC.PlaySides.isLeagueTeam(id))base=TC.PlaySides.leagueTeam(id);
    }
    if(!base&&TC.Data&&typeof TC.Data.getTeam==='function')base=TC.Data.getTeam(id);
    if(!base&&TC.QPMatch&&typeof TC.QPMatch._rawTeam==='function')base=TC.QPMatch._rawTeam(id,'T20');
  }catch(e){base=null;}
  if(base&&TC.SquadXI){
    if(xiOverride&&typeof TC.SquadXI.applyCustomXI==='function'){
      try{base=TC.SquadXI.applyCustomXI(id,base,xiOverride)||base;}catch(e1){}
    }else if(typeof TC.SquadXI.applyTeam==='function'){
      try{base=TC.SquadXI.applyTeam(id,base)||base;}catch(e2){}
    }
  }
  if(!base)return null;
  var c=clone(base);
  c.id=id;
  return c;
}

function getSquadPool(tour,teamId){
  if(tour&&tour.squadPools&&Array.isArray(tour.squadPools[teamId])&&tour.squadPools[teamId].length>=11){
    return tour.squadPools[teamId].slice();
  }
  var base=resolveTeamObj(teamId);
  if(TC.SquadXI&&typeof TC.SquadXI.buildPool==='function'&&base){
    var pool=TC.SquadXI.buildPool(teamId,base)||[];
    return pool.slice(0,Math.min(18,pool.length)).map(function(p){return TC.SquadXI.normName(p.name);});
  }
  return base&&Array.isArray(base.players)?base.players.slice(0,18).map(function(p){return String(p.name||'').toLowerCase();}):[];
}

function setSquadPool(tour,teamId,names){
  if(!tour||!teamId||!Array.isArray(names)||names.length<11)return false;
  if(!tour.squadPools||typeof tour.squadPools!=='object')tour.squadPools={};
  tour.squadPools[teamId]=names.slice(0,22);
  save(tour);
  return true;
}

function oversOf(tour){
  if(!tour)return 20;
  if(tour.format==='T10')return 10;
  if(tour.format==='T20')return 20;
  if(tour.format==='ODI')return 50;
  var n=Math.round(Number(tour.customOvers)||20);
  return Math.max(1,Math.min(50,n));
}

function fmFormatOf(overs){
  if(overs<=10)return'T10';
  if(overs<=25)return'T20';
  return'ODI';
}

/* Balanced circle-method round-robin pairings */
function roundRobinPairs(teamIds,rounds,groupLabel,stage){
  var arr=teamIds.slice();
  if(arr.length%2===1)arr.push(null);
  var n=arr.length,half=n/2,fixtures=[],rNum=1;
  var totalRounds=rounds===2?2:1;
  for(var leg=0;leg<totalRounds;leg++){
    var rot=arr.slice();
    for(var r=0;r<n-1;r++){
      for(var i=0;i<half;i++){
        var a=rot[i],b=rot[n-1-i];
        if(a&&b){
          fixtures.push({
            id:uid(),
            stage:stage||'league',
            round:rNum,
            group:groupLabel||null,
            label:(groupLabel?'GROUP '+groupLabel+' · ':'')+'MATCH ',
            a:leg===1?b:a,
            b:leg===1?a:b,
            aSrc:null,
            bSrc:null,
            played:false,
            res:null
          });
        }
      }
      /* rotate all except index 0 */
      var last=rot.pop();
      rot.splice(1,0,last);
      rNum++;
    }
  }
  return fixtures;
}

function buildFixtures(cfg){
  var teams=cfg.teams.slice();
  var st=cfg.structure||'rr_semi';
  var rounds=cfg.rounds===2?2:1;
  var fx=[];

  if(st==='rr_semi'){
    fx=roundRobinPairs(teams,rounds,null,'league');
    fx.push({id:uid(),stage:'ko',slot:'SF1',round:90,group:null,label:'SEMI-FINAL 1',a:null,b:null,aSrc:{rank:1},bSrc:{rank:4},played:false,res:null});
    fx.push({id:uid(),stage:'ko',slot:'SF2',round:90,group:null,label:'SEMI-FINAL 2',a:null,b:null,aSrc:{rank:2},bSrc:{rank:3},played:false,res:null});
    fx.push({id:uid(),stage:'ko',slot:'FINAL',round:99,group:null,label:'FINAL',a:null,b:null,aSrc:{win:'SF1'},bSrc:{win:'SF2'},played:false,res:null});
  }else if(st==='rr_playoff'){
    fx=roundRobinPairs(teams,rounds,null,'league');
    fx.push({id:uid(),stage:'ko',slot:'Q1',round:90,group:null,label:'QUALIFIER 1',a:null,b:null,aSrc:{rank:1},bSrc:{rank:2},played:false,res:null});
    fx.push({id:uid(),stage:'ko',slot:'ELIM',round:90,group:null,label:'ELIMINATOR',a:null,b:null,aSrc:{rank:3},bSrc:{rank:4},played:false,res:null});
    fx.push({id:uid(),stage:'ko',slot:'Q2',round:94,group:null,label:'QUALIFIER 2',a:null,b:null,aSrc:{lose:'Q1'},bSrc:{win:'ELIM'},played:false,res:null});
    fx.push({id:uid(),stage:'ko',slot:'FINAL',round:99,group:null,label:'FINAL',a:null,b:null,aSrc:{win:'Q1'},bSrc:{win:'Q2'},played:false,res:null});
  }else if(st==='groups_ko'){
    var gA=[],gB=[];
    /* Serpentine balanced split */
    teams.forEach(function(id,i){
      var row=Math.floor(i/2);
      if((row%2===0&&i%2===0)||(row%2===1&&i%2===1))gA.push(id);else gB.push(id);
    });
    var fxA=roundRobinPairs(gA,rounds,'A','group');
    var fxB=roundRobinPairs(gB,rounds,'B','group');
    /* Interleave Group A & Group B matches */
    var maxL=Math.max(fxA.length,fxB.length);
    for(var k=0;k<maxL;k++){
      if(fxA[k])fx.push(fxA[k]);
      if(fxB[k])fx.push(fxB[k]);
    }
    fx.push({id:uid(),stage:'ko',slot:'SF1',round:90,group:null,label:'SEMI-FINAL 1 (A1 v B2)',a:null,b:null,aSrc:{group:'A',rank:1},bSrc:{group:'B',rank:2},played:false,res:null});
    fx.push({id:uid(),stage:'ko',slot:'SF2',round:90,group:null,label:'SEMI-FINAL 2 (B1 v A2)',a:null,b:null,aSrc:{group:'B',rank:1},bSrc:{group:'A',rank:2},played:false,res:null});
    fx.push({id:uid(),stage:'ko',slot:'FINAL',round:99,group:null,label:'FINAL',a:null,b:null,aSrc:{win:'SF1'},bSrc:{win:'SF2'},played:false,res:null});
  }else{
    /* Pure knockout bracket (4, 8, or 16 teams) */
    var sz=teams.length<=4?4:(teams.length<=8?8:16);
    var seeded=teams.slice(0,sz);
    var rName=sz===16?'R16':(sz===8?'QF':'SF');
    var curSlots=[];
    for(var m=0;m<sz/2;m++){
      var slot=rName+(m+1);
      fx.push({
        id:uid(),stage:'ko',slot:slot,round:sz===16?1:(sz===8?2:3),group:null,
        label:(sz===16?'ROUND OF 16 · ':(sz===8?'QUARTER-FINAL ':'SEMI-FINAL '))+(m+1),
        a:seeded[m]||null,b:seeded[sz-1-m]||null,aSrc:null,bSrc:null,played:false,res:null
      });
      curSlots.push(slot);
    }
    var roundNo=sz===16?2:(sz===8?3:4);
    while(curSlots.length>1){
      var nextSlots=[];
      var nextLen=curSlots.length/2;
      var stageName=nextLen===1?'FINAL':(nextLen===2?'SF':'QF');
      for(var j=0;j<nextLen;j++){
        var nSlot=stageName+(nextLen===1?'':(j+1));
        fx.push({
          id:uid(),stage:'ko',slot:nSlot,round:stageName==='FINAL'?99:roundNo,group:null,
          label:stageName==='FINAL'?'FINAL':(stageName==='SF'?'SEMI-FINAL '+(j+1):'QUARTER-FINAL '+(j+1)),
          a:null,b:null,aSrc:{win:curSlots[j*2]},bSrc:{win:curSlots[j*2+1]},played:false,res:null
        });
        nextSlots.push(nSlot);
      }
      curSlots=nextSlots;
      roundNo++;
    }
  }

  /* Number league/group matches cleanly */
  var mc=1;
  fx.forEach(function(f){
    if(f.stage==='league'||f.stage==='group'){
      f.label=(f.group?'GROUP '+f.group+' · ':'')+'MATCH '+mc;
      mc++;
    }
    f.num=fx.indexOf(f)+1;
  });
  return fx;
}

/* Accurate ICC Net Run Rate calculation */
function computeStandings(tour,groupLabel){
  if(!tour)return[];
  var maxOvers=oversOf(tour);
  var teams=tour.teams.slice();
  if(groupLabel){
    var gSet={};
    tour.fixtures.forEach(function(f){
      if(f.group===groupLabel){if(f.a)gSet[f.a]=true;if(f.b)gSet[f.b]=true;}
    });
    teams=teams.filter(function(id){return gSet[id];});
  }
  var map={};
  teams.forEach(function(id){
    map[id]={id:id,p:0,w:0,l:0,t:0,nr:0,pts:0,rf:0,of:0,ra:0,oa:0,nrr:0};
  });

  tour.fixtures.forEach(function(f){
    if(!f.played||!f.res)return;
    if(f.stage==='ko')return;
    if(groupLabel&&f.group!==groupLabel)return;
    var r=f.res;
    var A=map[f.a],B=map[f.b];
    if(!A||!B)return;
    A.p++;B.p++;
    if(r.nr){A.nr++;B.nr++;A.pts+=1;B.pts+=1;return;}
    if(r.winner===f.a){A.w++;B.l++;A.pts+=2;}
    else if(r.winner===f.b){B.w++;A.l++;B.pts+=2;}
    else{A.t++;B.t++;A.pts+=1;B.pts+=1;}

    /* ICC NRR: if bowled out (wkts >= 10), count full allocated overs */
    var aOvers=(r.aWkts>=10)?maxOvers:Math.max(0.1667,(r.aBalls||0)/6);
    var bOvers=(r.bWkts>=10)?maxOvers:Math.max(0.1667,(r.bBalls||0)/6);
    A.rf+=r.aRuns||0; A.of+=aOvers; A.ra+=r.bRuns||0; A.oa+=bOvers;
    B.rf+=r.bRuns||0; B.of+=bOvers; B.ra+=r.aRuns||0; B.oa+=aOvers;
  });

  var rows=Object.keys(map).map(function(id){
    var x=map[id];
    var forRate=x.of>0?x.rf/x.of:0;
    var agRate=x.oa>0?x.ra/x.oa:0;
    x.nrr=x.p>0?Math.round((forRate-agRate)*1000)/1000:0;
    return x;
  });

  rows.sort(function(x,y){
    if(y.pts!==x.pts)return y.pts-x.pts;
    if(y.nrr!==x.nrr)return y.nrr-x.nrr;
    if(y.w!==x.w)return y.w-x.w;
    return String(x.id).localeCompare(String(y.id));
  });
  return rows;
}

function slotWinner(tour,slot){
  var f=tour.fixtures.find(function(x){return x.slot===slot;});
  return f&&f.played&&f.res&&f.res.winner?f.res.winner:null;
}
function slotLoser(tour,slot){
  var f=tour.fixtures.find(function(x){return x.slot===slot;});
  if(!f||!f.played||!f.res||!f.res.winner)return null;
  return f.res.winner===f.a?f.b:f.a;
}

function resolveBrackets(tour){
  if(!tour)return;
  var leaguePending=tour.fixtures.some(function(f){return (f.stage==='league'||f.stage==='group')&&!f.played;});
  var tblAll=!leaguePending?computeStandings(tour,null):null;
  var tblA=!leaguePending&&tour.structure==='groups_ko'?computeStandings(tour,'A'):null;
  var tblB=!leaguePending&&tour.structure==='groups_ko'?computeStandings(tour,'B'):null;

  var resolve=function(src){
    if(!src)return null;
    if(src.rank&&!src.group){
      return tblAll&&tblAll[src.rank-1]?tblAll[src.rank-1].id:null;
    }
    if(src.group&&src.rank){
      var t=src.group==='A'?tblA:tblB;
      return t&&t[src.rank-1]?t[src.rank-1].id:null;
    }
    if(src.win)return slotWinner(tour,src.win);
    if(src.lose)return slotLoser(tour,src.lose);
    return null;
  };

  tour.fixtures.forEach(function(f){
    if(f.stage!=='ko'||f.played)return;
    if(f.aSrc){var ra=resolve(f.aSrc);if(ra)f.a=ra;}
    if(f.bSrc){var rb=resolve(f.bSrc);if(rb)f.b=rb;}
  });

  var fin=tour.fixtures.find(function(f){return f.slot==='FINAL';});
  if(fin&&fin.played&&fin.res&&fin.res.winner){
    tour.champion=fin.res.winner;
    tour.runnerUp=fin.res.winner===fin.a?fin.b:fin.a;
    tour.status='complete';
  }
}

function create(cfg){
  cfg=cfg||{};
  var teams=Array.isArray(cfg.teams)?cfg.teams.filter(Boolean):[];
  if(teams.length<4)return{error:'Select at least 4 teams.'};
  if(teams.length>16)return{error:'Maximum 16 teams allowed.'};
  if(cfg.structure==='knockout'&&teams.length!==4&&teams.length!==8&&teams.length!==16){
    return{error:'Knockout brackets require exactly 4, 8, or 16 teams.'};
  }
  var userTeams=Array.isArray(cfg.userTeams)?cfg.userTeams.filter(function(id){return teams.indexOf(id)>=0;}):[];
  if(!userTeams.length)userTeams=[teams[0]];
  var tour={
    id:uid(),
    name:String(cfg.name||'Custom Tournament').trim().slice(0,48)||'Custom Tournament',
    format:cfg.format||'T20',
    customOvers:cfg.format==='CUSTOM'?Math.max(1,Math.min(50,Math.round(Number(cfg.customOvers)||15))):null,
    structure:cfg.structure||'rr_semi',
    rounds:cfg.rounds===2?2:1,
    teams:teams,
    userTeams:userTeams,
    fixtures:[],
    champion:null,
    runnerUp:null,
    status:'active',
    createdAt:Date.now(),
    updatedAt:Date.now()
  };
  tour.fixtures=buildFixtures(tour);
  var db=readAll();
  db.list.unshift(tour);
  writeAll(db);
  return tour;
}

function list(){
  return readAll().list.slice();
}

function get(id){
  var arr=readAll().list;
  for(var i=0;i<arr.length;i++)if(arr[i].id===id)return arr[i];
  return null;
}

function save(tour){
  if(!tour||!tour.id)return false;
  tour.updatedAt=Date.now();
  resolveBrackets(tour);
  var db=readAll();
  var idx=-1;
  for(var i=0;i<db.list.length;i++)if(db.list[i].id===tour.id){idx=i;break;}
  if(idx>=0)db.list[idx]=tour;else db.list.unshift(tour);
  return writeAll(db);
}

function remove(id){
  var db=readAll();
  db.list=db.list.filter(function(t){return t.id!==id;});
  return writeAll(db);
}

function recordResult(tour,fxId,res){
  if(!tour||!fxId||!res)return false;
  var f=tour.fixtures.find(function(x){return x.id===fxId;});
  if(!f)return false;
  f.played=true;
  f.res=res;
  /* Knockout ties resolve via Super Over winner fallback */
  if(f.stage==='ko'&&!f.res.winner){
    f.res.winner=Math.random()<0.5?f.a:f.b;
    f.res.summary=(f.res.summary||'Tied')+' (Super Over: '+teamMeta(f.res.winner).short+')';
  }
  resolveBrackets(tour);
  save(tour);
  return true;
}

function fmtOv(balls){
  var b=Math.max(0,balls|0);
  return Math.floor(b/6)+'.'+(b%6);
}

function teamStrength(tm){
  if(!tm||!Array.isArray(tm.players)||!tm.players.length)return 68;
  var RD=TC.RealData,sum=0,cnt=Math.min(11,tm.players.length);
  for(var i=0;i<cnt;i++){
    var p=tm.players[i]||{},rt=p.ratings;
    if((!rt||!rt.bat||!rt.bowl)&&RD&&typeof RD.player==='function'){
      try{
        var rp=RD.player(p.realId||p.id);
        if(rp&&typeof RD.flatRatings==='function')rt=RD.flatRatings(rp);
        else if(rp&&rp.ratings)rt=rp.ratings;
      }catch(e){}
    }
    var bt=rt&&rt.bat?((rt.bat.timing||55)+(rt.bat.power||55)+(rt.bat.placement||55))/3:60;
    var bl=rt&&rt.bowl?((rt.bowl.accuracy||45)+(rt.bowl.pace||45)+(rt.bowl.movement||45))/3:45;
    sum+=Math.max(bt,bl)*0.7+Math.min(bt,bl)*0.3;
  }
  return cnt?sum/cnt:68;
}

function extractCardFromInn(inn,teamId){
  if(!inn)return{teamId:teamId,runs:0,wkts:0,balls:0,batters:[],bowlers:[]};
  var batters=(inn.batters||[]).filter(function(b){return b&&((b.balls|0)>0||b.out||(b.runs|0)>0);}).map(function(b){
    var isOut=!!b.out;
    var how='not out';
    if(isOut){
      if(typeof b.out==='string')how=b.out;
      else if(b.out&&typeof b.out==='object')how=b.out.how||b.out.kind||b.out.text||'out';
      else how='out';
    }
    return{
      name:String(b.name||b.short||'Batter'),
      short:String(b.short||b.name||'Batter'),
      id:b.player&&b.player.id!==undefined?String(b.player.id):null,
      runs:b.runs|0,
      balls:b.balls|0,
      fours:b.fours|0,
      sixes:b.sixes|0,
      out:isOut,
      how:how
    };
  });
  var bowlers=(inn.bowlers||[]).filter(function(w){return w&&((w.balls|0)>0||(w.wickets|0)>0);}).map(function(w){
    return{
      name:String(w.name||w.short||'Bowler'),
      short:String(w.short||w.name||'Bowler'),
      id:w.player&&w.player.id!==undefined?String(w.player.id):null,
      type:String(w.type||''),
      balls:w.balls|0,
      runs:w.runs|0,
      wickets:w.wickets|0,
      maidens:w.maidens|0
    };
  });
  return{
    teamId:teamId,
    runs:inn.runs|0,
    wkts:inn.wickets|0,
    balls:inn.balls|0,
    batters:batters,
    bowlers:bowlers
  };
}

function buildSyntheticCard(teamId,tmObj,oppObj,totalRuns,totalWkts,totalBalls){
  var players=tmObj&&Array.isArray(tmObj.players)&&tmObj.players.length?tmObj.players.slice(0,11):[];
  var batters=[],milestones=[];
  var remR=Math.max(0,totalRuns|0),remB=Math.max(6,totalBalls|0);
  var nBat=Math.min(11,Math.max(2,(totalWkts|0)+2));
  var weights=[];
  var wSum=0;
  for(var wi=0;wi<nBat;wi++){
    var base=wi<2?1.8:(wi<4?1.5:(wi<6?1.05:0.48));
    var wv=base*(0.35+Math.random()*1.45);
    weights.push(wv);wSum+=wv;
  }
  for(var i=0;i<nBat;i++){
    var p=players[i]||{name:teamMeta(teamId).short+' Batter '+(i+1),short:'Bat '+(i+1),id:teamId+'-b'+i};
    var isLast=i===nBat-1;
    var r=isLast?remR:Math.min(remR,Math.round(totalRuns*(weights[i]/Math.max(0.01,wSum))));
    remR=Math.max(0,remR-r);
    var srTarget=r>=50?(1.2+Math.random()*0.6):(0.78+Math.random()*0.72);
    var b=isLast?Math.max(r>0?1:0,remB):Math.max(r>0?1:0,Math.min(Math.max(1,remB-1),Math.round((r||1)/srTarget)));
    remB=Math.max(0,remB-b);
    var sixes=Math.min(Math.floor(r/6),Math.floor((r/26)*(0.3+Math.random()*1.4)));
    var fours=Math.min(Math.floor(Math.max(0,r-sixes*6)/4),Math.floor((r/9)*(0.4+Math.random()*1.0)));
    var out=i<totalWkts;
    var nm=String(p.name||p.short||('Batter '+(i+1)));
    var sh=String(p.short||nm);
    var bt={name:nm,short:sh,id:p.id!==undefined?String(p.id):null,runs:r,balls:b,fours:Math.max(0,fours),sixes:Math.max(0,sixes),out:out,how:out?['caught','bowled','lbw','c & b','run out'][Math.floor(Math.random()*5)]:'not out'};
    batters.push(bt);
    if(r>=50&&b>0){
      milestones.push({kind:50,name:nm,short:sh,team:teamId,runs:r,balls:Math.max(12,Math.round(b*(50/r)*((0.88+Math.random()*0.18))))});
    }
    if(r>=100&&b>0){
      milestones.push({kind:100,name:nm,short:sh,team:teamId,runs:r,balls:Math.max(28,Math.round(b*(100/r)*((0.9+Math.random()*0.14))))});
    }
  }
  var oppPlayers=oppObj&&Array.isArray(oppObj.players)&&oppObj.players.length?oppObj.players.slice(0,11):[];
  var bwlSrc=oppPlayers.filter(function(p){return p&&(p.bowl||p.role==='BOWL'||p.role==='AR');});
  if(bwlSrc.length<4)bwlSrc=oppPlayers.slice(Math.max(0,oppPlayers.length-5));
  var bowlers=[],nBwl=Math.min(5,Math.max(2,bwlSrc.length));
  var bwRem=Math.max(0,totalBalls|0),wkRem=Math.max(0,totalWkts|0),rRem=Math.max(0,totalRuns|0);
  for(var j=0;j<nBwl;j++){
    var bp=bwlSrc[j]||{name:'Bowler '+(j+1),short:'Bwl '+(j+1),bowl:'pace'};
    var last=j===nBwl-1;
    var bl=last?bwRem:Math.round(totalBalls/nBwl);
    bwRem=Math.max(0,bwRem-bl);
    var wk=last?wkRem:Math.min(wkRem,Math.floor(Math.random()*(wkRem+1)*0.55));
    wkRem=Math.max(0,wkRem-wk);
    var rr=last?rRem:Math.min(rRem,Math.round((totalRuns/nBwl)*(0.72+Math.random()*0.55)));
    rRem=Math.max(0,rRem-rr);
    bowlers.push({name:String(bp.name||bp.short),short:String(bp.short||bp.name),id:bp.id!==undefined?String(bp.id):null,type:String(bp.bowl||'pace'),balls:bl,runs:rr,wickets:wk,maidens:0});
  }
  return{card:{teamId:teamId,runs:totalRuns,wkts:totalWkts,balls:totalBalls,batters:batters,bowlers:bowlers},milestones:milestones};
}

function estimateMilestonesFromCard(card){
  var out=[];
  if(!card||!Array.isArray(card.batters))return out;
  card.batters.forEach(function(b){
    if(!b||b.balls<=0)return;
    if(b.runs>=50)out.push({kind:50,name:b.name,short:b.short,team:card.teamId,runs:b.runs,balls:Math.max(10,Math.round(b.balls*(50/b.runs)))});
    if(b.runs>=100)out.push({kind:100,name:b.name,short:b.short,team:card.teamId,runs:b.runs,balls:Math.max(24,Math.round(b.balls*(100/b.runs)))});
  });
  return out;
}

/* Simulate a single fixture realistically using TC.FullMatch + TC.Sim when available */
function simulateFixture(tour,fxId){
  var f=tour&&tour.fixtures.find(function(x){return x.id===fxId;});
  if(!f||f.played||!f.a||!f.b)return null;
  var overs=oversOf(tour);
  var tA=resolveTeamObj(f.a);
  var tB=resolveTeamObj(f.b);
  var FM=TC.FullMatch,Sim=TC.Sim;

  if(FM&&typeof FM.create==='function'&&Sim&&typeof Sim.simBall==='function'&&tA&&tB){
    try{
      var tw=Math.random()<0.5?'A':'B';
      var bf=Math.random()<0.5?tw:(tw==='A'?'B':'A');
      var fm=FM.create({
        format:fmFormatOf(overs),
        overs:overs,
        teamA:tA,
        teamB:tB,
        tossWinner:tw,
        battingFirst:bf,
        seed:Math.floor(Math.random()*0x7fffffff)
      });
      var seen50={},seen100={},liveMilestones=[];
      var scanMilestones=function(){
        (fm.innings||[]).forEach(function(inn,idx){
          if(!inn||!Array.isArray(inn.batters))return;
          var tId=inn.battingSide==='A'?f.a:f.b;
          inn.batters.forEach(function(b,bi){
            if(!b||b.balls<=0)return;
            var k=idx+':'+bi;
            if(!seen50[k]&&b.runs>=50){seen50[k]=true;liveMilestones.push({kind:50,name:String(b.name||b.short),short:String(b.short||b.name),team:tId,runs:b.runs|0,balls:b.balls|0});}
            if(!seen100[k]&&b.runs>=100){seen100[k]=true;liveMilestones.push({kind:100,name:String(b.name||b.short),short:String(b.short||b.name),team:tId,runs:b.runs|0,balls:b.balls|0});}
          });
        });
      };
      var guard=0;
      while(!fm.result&&guard<overs*2*8+40){
        Sim.simBall(fm);
        scanMilestones();
        guard++;
      }
      var i1=fm.innings&&fm.innings[0];
      var i2=fm.innings&&fm.innings[1];
      if(i1&&i2){
        var aFirst=i1.battingSide==='A';
        var aInn=aFirst?i1:i2;
        var bInn=aFirst?i2:i1;
        var aRuns=aInn.runs|0,aWkts=aInn.wickets|0,aBalls=aInn.balls|0;
        var bRuns=bInn.runs|0,bWkts=bInn.wickets|0,bBalls=bInn.balls|0;
        var winner=aRuns>bRuns?f.a:(bRuns>aRuns?f.b:null);
        var margin=winner===f.a?(aFirst?(aRuns-bRuns)+' runs':(10-aWkts)+' wkts'):(winner===f.b?(!aFirst?(bRuns-aRuns)+' runs':(10-bWkts)+' wkts'):'Tied');
        var res={
          aRuns:aRuns,aWkts:aWkts,aBalls:aBalls,
          bRuns:bRuns,bWkts:bWkts,bBalls:bBalls,
          winner:winner,
          summary:winner?teamMeta(winner).short+' won by '+margin:'Match tied',
          card:{innA:extractCardFromInn(aInn,f.a),innB:extractCardFromInn(bInn,f.b)},
          milestones:liveMilestones
        };
        recordResult(tour,fxId,res);
        return res;
      }
    }catch(e){}
  }

  /* Fast strength-weighted fallback with realistic synthetic scorecards */
  var sA=teamStrength(tA),sB=teamStrength(tB);
  var rpoBase=overs<=10?10.5:(overs<=20?8.4:5.8);
  var r1=Math.max(20,Math.round(overs*rpoBase*(0.82+Math.random()*0.38)*(sA/72)));
  var w1=Math.min(10,Math.floor(2+Math.random()*8));
  var b1=w1>=10?Math.max(overs*3,Math.floor(overs*6*(0.7+Math.random()*0.3))):overs*6;
  var r2Goal=r1+1;
  var winProb=1/(1+Math.exp((sA-sB)*0.09));
  var bWins=Math.random()<winProb;
  var r2,w2,b2;
  if(bWins){
    r2=r2Goal+Math.floor(Math.random()*4);
    w2=Math.min(9,Math.floor(1+Math.random()*7));
    b2=Math.max(Math.floor(overs*3),Math.floor(overs*6*(0.78+Math.random()*0.21)));
  }else{
    r2=Math.max(10,r1-Math.floor(1+Math.random()*Math.max(10,overs*1.8)));
    w2=Math.min(10,Math.floor(4+Math.random()*7));
    b2=w2>=10?Math.max(overs*3,Math.floor(overs*6*(0.7+Math.random()*0.3))):overs*6;
  }
  var wId=r2>r1?f.b:(r1>r2?f.a:null);
  var sum=wId===f.b?teamMeta(f.b).short+' won by '+(10-w2)+' wkts':(wId===f.a?teamMeta(f.a).short+' won by '+(r1-r2)+' runs':'Match tied');
  var cA=buildSyntheticCard(f.a,tA,tB,r1,w1,b1);
  var cB=buildSyntheticCard(f.b,tB,tA,r2,w2,b2);
  var fbRes={
    aRuns:r1,aWkts:w1,aBalls:b1,bRuns:r2,bWkts:w2,bBalls:b2,
    winner:wId,summary:sum,
    card:{innA:cA.card,innB:cB.card},
    milestones:cA.milestones.concat(cB.milestones)
  };
  recordResult(tour,fxId,fbRes);
  return fbRes;
}

function simulateAllAI(tour){
  if(!tour)return 0;
  var count=0,userSet={};
  (tour.userTeams||[]).forEach(function(id){userSet[id]=true;});
  /* Multiple passes so newly unlocked AI-vs-AI knockouts advance smoothly */
  for(var pass=0;pass<6;pass++){
    var did=false;
    tour.fixtures.forEach(function(f){
      if(f.played||!f.a||!f.b)return;
      if(userSet[f.a]||userSet[f.b])return;
      if(simulateFixture(tour,f.id)){did=true;count++;}
    });
    if(!did)break;
  }
  return count;
}

function simulateNextRound(tour){
  if(!tour)return 0;
  var next=tour.fixtures.find(function(f){return !f.played&&f.a&&f.b;});
  if(!next)return 0;
  var targetRound=next.round;
  var count=0;
  tour.fixtures.forEach(function(f){
    if(!f.played&&f.a&&f.b&&f.round===targetRound){
      if(simulateFixture(tour,f.id))count++;
    }
  });
  return count;
}

/* Launch a fixture live using the full game engine */
function playFixture(tour,fxId,onDone,matchXiMap){
  var f=tour&&tour.fixtures.find(function(x){return x.id===fxId;});
  if(!f||f.played||!f.a||!f.b)return false;
  var xiA=matchXiMap&&matchXiMap[f.a]||null;
  var xiB=matchXiMap&&matchXiMap[f.b]||null;
  var tA=resolveTeamObj(f.a,xiA),tB=resolveTeamObj(f.b,xiB);
  var FM=TC.FullMatch,G=TC.Game;
  if(!FM||typeof FM.create!=='function'||!G||typeof G.playManagerMatch!=='function'||!tA||!tB){
    return false;
  }
  var overs=oversOf(tour);
  var userSet={};
  (tour.userTeams||[]).forEach(function(id){userSet[id]=true;});
  var side=userSet[f.b]&&!userSet[f.a]?'B':'A';
  var tw=Math.random()<0.5?'A':'B';
  var bf=Math.random()<0.5?tw:(tw==='A'?'B':'A');
  var fm=FM.create({
    format:fmFormatOf(overs),
    overs:overs,
    teamA:tA,
    teamB:tB,
    playerId:null,
    tossWinner:tw,
    battingFirst:bf,
    venue:tA.stadium||null,
    seed:Math.floor(Math.random()*0x7fffffff)
  });
  fm.human={side:side,bat:true,bowl:true,mode:'both'};
  var finish=function(doneFm){
    var finishedFx=null;
    try{
      var i1=doneFm&&doneFm.innings&&doneFm.innings[0];
      var i2=doneFm&&doneFm.innings&&doneFm.innings[1];
      if(i1&&(i2||doneFm.result)){
        var aFirst=i1.battingSide==='A';
        var aInn=aFirst?i1:(i2||null),bInn=aFirst?(i2||null):i1;
        var aRuns=aInn?(aInn.runs|0):0,aWkts=aInn?(aInn.wickets|0):0,aBalls=aInn?(aInn.balls|0):0;
        var bRuns=bInn?(bInn.runs|0):0,bWkts=bInn?(bInn.wickets|0):0,bBalls=bInn?(bInn.balls|0):0;
        var rawW=doneFm.result&&doneFm.result.winner;
        var winner=rawW==='A'?f.a:(rawW==='B'?f.b:(aRuns>bRuns?f.a:(bRuns>aRuns?f.b:null)));
        var cardA=extractCardFromInn(aInn,f.a),cardB=extractCardFromInn(bInn,f.b);
        var summary=(doneFm.result&&doneFm.result.text)||(winner?teamMeta(winner).short+' won':'Match tied');
        recordResult(tour,fxId,{
          aRuns:aRuns,aWkts:aWkts,aBalls:aBalls,
          bRuns:bRuns,bWkts:bWkts,bBalls:bBalls,
          winner:winner,
          summary:summary,
          card:{innA:cardA,innB:cardB},
          milestones:estimateMilestonesFromCard(cardA).concat(estimateMilestonesFromCard(cardB))
        });
        finishedFx=tour.fixtures.find(function(x){return x.id===fxId;})||f;
      }
    }catch(e){}
    if(typeof onDone==='function')onDone(tour,finishedFx,doneFm||null);
  };
  return!!G.playManagerMatch({
    fm:fm,
    side:side,
    venue:tA.stadium||null,
    bowlers:true,
    labels:{quit:'BACK',restart:'SIM TO END',quitAgain:'TAP AGAIN TO EXIT'},
    onEnd:finish,
    onHandBack:function(xFm,o){
      var fxOut=null;
      if(o&&o.simToEnd){
        simulateFixture(tour,fxId);
        fxOut=tour.fixtures.find(function(x){return x.id===fxId;})||f;
      }
      if(typeof onDone==='function')onDone(tour,fxOut,xFm||null);
    }
  });
}

/* Aggregate realistic tournament-wide Top 5 statistics across ALL played matches (user + AI) */
function computeStats(tour){
  var batMap={},bwlMap={},f50=[],f100=[];
  if(!tour||!Array.isArray(tour.fixtures)){
    return{topRuns:[],fastest50:[],fastest100:[],topWickets:[],topSixes:[]};
  }
  tour.fixtures.forEach(function(f){
    if(!f.played||!f.res||!f.res.card)return;
    var innList=[
      {inn:f.res.card.innA,team:f.a,opp:f.b},
      {inn:f.res.card.innB,team:f.b,opp:f.a}
    ];
    innList.forEach(function(x){
      if(!x.inn)return;
      (x.inn.batters||[]).forEach(function(b){
        if(!b||!b.name)return;
        var k=x.team+'::'+b.name.toLowerCase();
        var e=batMap[k]||(batMap[k]={name:b.name,short:b.short||b.name,team:x.team,teamId:x.team,runs:0,balls:0,inns:0,outs:0,hs:0,fours:0,sixes:0,fifties:0,hundreds:0});
        e.runs+=b.runs|0;
        e.balls+=b.balls|0;
        e.inns++;
        if(b.out)e.outs++;
        if((b.runs|0)>e.hs)e.hs=b.runs|0;
        e.fours+=b.fours|0;
        e.sixes+=b.sixes|0;
        if((b.runs|0)>=100)e.hundreds++;
        else if((b.runs|0)>=50)e.fifties++;
      });
      var bowlTeam=x.opp;
      (x.inn.bowlers||[]).forEach(function(w){
        if(!w||!w.name)return;
        var k=bowlTeam+'::'+w.name.toLowerCase();
        var e=bwlMap[k]||(bwlMap[k]={name:w.name,short:w.short||w.name,team:bowlTeam,teamId:bowlTeam,wickets:0,runs:0,balls:0,inns:0,bestW:0,bestR:999,best:'0/0'});
        e.wickets+=w.wickets|0;
        e.runs+=w.runs|0;
        e.balls+=w.balls|0;
        e.inns++;
        if((w.wickets|0)>e.bestW||((w.wickets|0)===e.bestW&&(w.runs|0)<e.bestR)){
          e.bestW=w.wickets|0;
          e.bestR=w.runs|0;
        }
      });
    });
    var ms=Array.isArray(f.res.milestones)&&f.res.milestones.length
      ?f.res.milestones
      :estimateMilestonesFromCard(f.res.card.innA).concat(estimateMilestonesFromCard(f.res.card.innB));
    ms.forEach(function(m){
      if(!m||!(m.balls>0))return;
      var opp=m.team===f.a?f.b:f.a;
      var item={name:m.name,short:m.short||m.name,team:m.team,teamId:m.team,opp:opp,oppId:opp,runs:m.runs|0,balls:m.balls|0,fxLabel:f.label};
      if(m.kind===100)f100.push(item);
      else if(m.kind===50)f50.push(item);
    });
  });

  var batArr=Object.keys(batMap).map(function(k){
    var e=batMap[k];
    e.sr=e.balls>0?Math.round((e.runs*1000)/e.balls)/10:0;
    e.avg=e.outs>0?Math.round((e.runs/e.outs)*10)/10:e.runs;
    return e;
  });
  var bwlArr=Object.keys(bwlMap).map(function(k){
    var e=bwlMap[k];
    e.econ=e.balls>0?Math.round((e.runs*60)/e.balls)/10:0;
    if(e.bestR===999)e.bestR=0;
    e.best=e.bestW+'/'+e.bestR;
    return e;
  });

  var topRuns=batArr.slice().sort(function(a,b){return b.runs-a.runs||a.balls-b.balls;}).slice(0,5);
  var topSixes=batArr.filter(function(x){return x.sixes>0;}).sort(function(a,b){return b.sixes-a.sixes||b.runs-a.runs;}).slice(0,5);
  var topWickets=bwlArr.filter(function(x){return x.wickets>0;}).sort(function(a,b){return b.wickets-a.wickets||a.runs-b.runs;}).slice(0,5);
  var fastest50=f50.slice().sort(function(a,b){return a.balls-b.balls||b.runs-a.runs;}).slice(0,5);
  var fastest100=f100.slice().sort(function(a,b){return a.balls-b.balls||b.runs-a.runs;}).slice(0,5);

  return{
    topRuns:topRuns,
    fastest50:fastest50,
    fastest100:fastest100,
    topWickets:topWickets,
    topSixes:topSixes
  };
}

function progressOf(tour){
  if(!tour||!Array.isArray(tour.fixtures))return{done:0,total:0};
  var done=tour.fixtures.filter(function(f){return f.played;}).length;
  return{done:done,total:tour.fixtures.length};
}

TC.CustomTour={
  KEY:KEY,
  teamCatalog:teamCatalog,
  teamMeta:teamMeta,
  resolveTeamObj:resolveTeamObj,
  getSquadPool:getSquadPool,
  setSquadPool:setSquadPool,
  oversOf:oversOf,
  fmtOv:fmtOv,
  create:create,
  list:list,
  get:get,
  save:save,
  remove:remove,
  computeStandings:computeStandings,
  computeStats:computeStats,
  resolveBrackets:resolveBrackets,
  recordResult:recordResult,
  simulateFixture:simulateFixture,
  simulateAllAI:simulateAllAI,
  simulateNextRound:simulateNextRound,
  playFixture:playFixture,
  progressOf:progressOf
};
})(typeof window!=='undefined'?window:globalThis);
