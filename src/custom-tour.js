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
      push({id:code,name:t.name,short:t.short||code,code:code,cat:'INTL',catLabel:'INTERNATIONAL',nation:code,kit:t.kit||{},stadium:t.stadium||null});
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

function teamMeta(id){
  var cat=teamCatalog();
  for(var i=0;i<cat.length;i++)if(cat[i].id===id)return cat[i];
  return{id:id,name:String(id),short:String(id),code:String(id).slice(0,4).toUpperCase(),cat:'INTL',catLabel:'TEAM',kit:{}};
}

function resolveTeamObj(id){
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
  if(base&&TC.SquadXI&&typeof TC.SquadXI.applyTeam==='function'){
    try{base=TC.SquadXI.applyTeam(id,base)||base;}catch(e2){}
  }
  if(!base)return null;
  var c=clone(base);
  c.id=id;
  return c;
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
  var sum=0;
  tm.players.slice(0,11).forEach(function(p){
    var bt=p.ratings&&p.ratings.bat?((p.ratings.bat.timing||55)+(p.ratings.bat.power||55)+(p.ratings.bat.placement||55))/3:60;
    var bl=p.ratings&&p.ratings.bowl?((p.ratings.bowl.accuracy||45)+(p.ratings.bowl.pace||45)+(p.ratings.bowl.movement||45))/3:45;
    sum+=Math.max(bt,bl)*0.7+Math.min(bt,bl)*0.3;
  });
  return sum/Math.min(11,tm.players.length);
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
      var fm=FM.create({
        format:fmFormatOf(overs),
        overs:overs,
        teams:[tA,tB],
        tossWinner:Math.random()<0.5?0:1,
        tossDecision:Math.random()<0.5?'bat':'bowl',
        seed:Math.floor(Math.random()*0x7fffffff)
      });
      var guard=0;
      while(!fm.result&&guard<overs*2*8+40){
        Sim.simBall(fm);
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
          summary:winner?teamMeta(winner).short+' won by '+margin:'Match tied'
        };
        recordResult(tour,fxId,res);
        return res;
      }
    }catch(e){}
  }

  /* Fast strength-weighted fallback if engine unavailable */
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
  var fbRes={aRuns:r1,aWkts:w1,aBalls:b1,bRuns:r2,bWkts:w2,bBalls:b2,winner:wId,summary:sum};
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
function playFixture(tour,fxId,onDone){
  var f=tour&&tour.fixtures.find(function(x){return x.id===fxId;});
  if(!f||f.played||!f.a||!f.b)return false;
  var tA=resolveTeamObj(f.a),tB=resolveTeamObj(f.b);
  var FM=TC.FullMatch,G=TC.Game;
  if(!FM||typeof FM.create!=='function'||!G||typeof G.playManagerMatch!=='function'||!tA||!tB){
    return false;
  }
  var overs=oversOf(tour);
  var userSet={};
  (tour.userTeams||[]).forEach(function(id){userSet[id]=true;});
  var side=userSet[f.b]&&!userSet[f.a]?'B':'A';
  var fm=FM.create({
    format:fmFormatOf(overs),
    overs:overs,
    teams:[tA,tB],
    tossWinner:Math.random()<0.5?0:1,
    tossDecision:Math.random()<0.5?'bat':'bowl',
    seed:Math.floor(Math.random()*0x7fffffff)
  });
  fm.human={side:side,bat:true,bowl:true,mode:'both'};
  var finish=function(doneFm){
    try{
      var i1=doneFm&&doneFm.innings&&doneFm.innings[0];
      var i2=doneFm&&doneFm.innings&&doneFm.innings[1];
      if(i1&&i2&&doneFm.result){
        var aFirst=i1.battingSide==='A';
        var aInn=aFirst?i1:i2,bInn=aFirst?i2:i1;
        var aRuns=aInn.runs|0,aWkts=aInn.wickets|0,aBalls=aInn.balls|0;
        var bRuns=bInn.runs|0,bWkts=bInn.wickets|0,bBalls=bInn.balls|0;
        var winner=doneFm.result.winner==='A'?f.a:(doneFm.result.winner==='B'?f.b:null);
        recordResult(tour,fxId,{
          aRuns:aRuns,aWkts:aWkts,aBalls:aBalls,
          bRuns:bRuns,bWkts:bWkts,bBalls:bBalls,
          winner:winner,
          summary:doneFm.result.text||(winner?teamMeta(winner).short+' won':'Match tied')
        });
      }
    }catch(e){}
    if(typeof onDone==='function')onDone(tour);
  };
  return!!G.playManagerMatch({
    fm:fm,
    side:side,
    venue:tA.stadium||null,
    bowlers:true,
    labels:{quit:'BACK',restart:'SIM TO END',quitAgain:'TAP AGAIN TO EXIT'},
    onEnd:finish,
    onHandBack:function(xFm,o){
      if(o&&o.simToEnd){simulateFixture(tour,fxId);}
      if(typeof onDone==='function')onDone(tour);
    }
  });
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
  oversOf:oversOf,
  fmtOv:fmtOv,
  create:create,
  list:list,
  get:get,
  save:save,
  remove:remove,
  computeStandings:computeStandings,
  resolveBrackets:resolveBrackets,
  recordResult:recordResult,
  simulateFixture:simulateFixture,
  simulateAllAI:simulateAllAI,
  simulateNextRound:simulateNextRound,
  playFixture:playFixture,
  progressOf:progressOf
};
})(typeof window!=='undefined'?window:globalThis);
