/* Multi-Format Tour Maker Engine (TC.TourMaker)
 * Allows creating bilateral tours combining T20, ODI, and Test matches in one
 * custom schedule (e.g. Pakistan tour of New Zealand: 5 T20, 3 ODI, 2 Test).
 * Persists in localStorage under 'ctc.tourMaker.v1'.
 */
(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='ctc.tourMaker.v1';

var ORD=['1ST','2ND','3RD','4TH','5TH','6TH','7TH'];
function ord(n){return ORD[n-1]||(n+'TH');}
function storage(){try{if(root.localStorage)return root.localStorage;}catch(e){}return null;}
function clone(x){try{return JSON.parse(JSON.stringify(x));}catch(e){return x;}}
function uid(){return 'tm-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*1e6).toString(36);}
function clamp(v,a,b){v=Math.round(Number(v)||0);return v<a?a:v>b?b:v;}

function readAll(){
  try{
    var st=storage(),raw=st?st.getItem(KEY):null;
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

function teamCatalog(){
  if(TC.CustomTour&&typeof TC.CustomTour.teamCatalog==='function')return TC.CustomTour.teamCatalog();
  return[];
}
function teamMeta(id){
  if(TC.CustomTour&&typeof TC.CustomTour.teamMeta==='function')return TC.CustomTour.teamMeta(id);
  return{id:id,name:String(id),short:String(id),code:String(id).slice(0,4).toUpperCase(),cat:'INTL',kit:{}};
}
function resolveTeamObj(id){
  if(TC.CustomTour&&typeof TC.CustomTour.resolveTeamObj==='function')return TC.CustomTour.resolveTeamObj(id);
  return null;
}

var _venueCache={};
function hostVenues(hostId,count){
  var key=String(hostId||'');
  var base=_venueCache[key];
  if(!base){
    base=[];
    try{
      var D=TC.Data;
      var raw=(D&&typeof D.getTeam==='function')?D.getTeam(hostId):null;
      if(raw&&raw.stadium)base.push(raw.stadium);
      else{
        var tm=resolveTeamObj(hostId);
        if(tm&&tm.stadium)base.push(tm.stadium);
      }
      if(TC.Venues&&typeof TC.Venues.list==='function'){
        TC.Venues.list().forEach(function(v){
          if(!v||!v.id)return;
          if(v.nation===hostId||v.country===hostId){if(base.indexOf(v.id)<0)base.push(v.id);}
        });
      }
    }catch(e){}
    _venueCache[key]=base;
  }
  var fallback=['westville','docks','grand'];
  var out=[];
  for(var i=0;i<count;i++){
    if(base.length)out.push(base[i%base.length]);
    else out.push(fallback[i%fallback.length]);
  }
  return out;
}

function venueLabel(id){
  if(!id)return'HOME GROUND';
  try{
    if(TC.Venues&&typeof TC.Venues.get==='function'){
      var v=TC.Venues.get(id);
      if(v&&v.name)return String(v.name).toUpperCase();
    }
  }catch(e){}
  return String(id).replace(/[-_]/g,' ').toUpperCase();
}

function buildSchedule(cfg){
  cfg=cfg||{};
  var counts={
    T20:clamp(cfg.t20Count,0,7),
    ODI:clamp(cfg.odiCount,0,5),
    TEST:clamp(cfg.testCount,0,5)
  };
  var overs={
    T20:clamp(cfg.t20Overs||20,2,20),
    ODI:clamp(cfg.odiOvers||50,5,50),
    TEST:clamp(cfg.testOvers||15,5,30)
  };
  var order=Array.isArray(cfg.order)&&cfg.order.length?cfg.order:['T20','ODI','TEST'];
  var seq=[];
  order.forEach(function(fmt){
    var n=counts[fmt]|0;
    for(var i=1;i<=n;i++){
      seq.push({
        id:uid(),
        format:fmt,
        legIdx:i,
        label:ord(i)+' '+(fmt==='T20'?'T20I':fmt==='ODI'?'ODI':'TEST'),
        overs:overs[fmt],
        venue:null,
        played:false,
        res:null
      });
    }
  });
  var vs=hostVenues(cfg.hostTeam,seq.length);
  seq.forEach(function(m,i){
    m.num=i+1;
    m.venue=vs[i]||null;
  });
  return seq;
}

function renumberSchedule(schedule){
  var legCount={T20:0,ODI:0,TEST:0};
  schedule.forEach(function(m,i){
    m.num=i+1;
    legCount[m.format]=(legCount[m.format]||0)+1;
    m.legIdx=legCount[m.format];
    m.label=ord(m.legIdx)+' '+(m.format==='T20'?'T20I':m.format==='ODI'?'ODI':'TEST');
  });
  return schedule;
}

function create(cfg){
  cfg=cfg||{};
  var touring=String(cfg.touringTeam||'PAK');
  var host=String(cfg.hostTeam||'NZL');
  if(touring===host)return{error:'Touring and host teams must be different.'};
  var sched=Array.isArray(cfg.schedule)&&cfg.schedule.length
    ?renumberSchedule(clone(cfg.schedule))
    :buildSchedule({
      touringTeam:touring,hostTeam:host,
      t20Count:cfg.t20Count,odiCount:cfg.odiCount,testCount:cfg.testCount,
      t20Overs:cfg.t20Overs,odiOvers:cfg.odiOvers,testOvers:cfg.testOvers,
      order:cfg.order
    });
  if(!sched.length)return{error:'Add at least 1 match (T20, ODI, or Test) to create a tour.'};
  var tMeta=teamMeta(touring),hMeta=teamMeta(host);
  var tour={
    id:uid(),
    name:String(cfg.name||'').trim().slice(0,52)||(tMeta.short+' TOUR OF '+hMeta.short).toUpperCase(),
    touringTeam:touring,
    hostTeam:host,
    userTeam:cfg.userTeam===host?host:touring,
    t20Overs:clamp(cfg.t20Overs||20,2,20),
    odiOvers:clamp(cfg.odiOvers||50,5,50),
    testOvers:clamp(cfg.testOvers||15,5,30),
    schedule:sched,
    status:'active',
    createdAt:Date.now(),
    updatedAt:Date.now()
  };
  var db=readAll();
  db.list.unshift(tour);
  writeAll(db);
  return tour;
}

function list(){return readAll().list.slice();}
function get(id){
  var arr=readAll().list;
  for(var i=0;i<arr.length;i++)if(arr[i].id===id)return arr[i];
  return null;
}
function save(tour){
  if(!tour||!tour.id)return false;
  tour.updatedAt=Date.now();
  tour.status=tour.schedule.every(function(m){return m.played;})?'complete':'active';
  var db=readAll(),idx=-1;
  for(var i=0;i<db.list.length;i++)if(db.list[i].id===tour.id){idx=i;break;}
  if(idx>=0)db.list[idx]=tour;else db.list.unshift(tour);
  return writeAll(db);
}
function remove(id){
  var db=readAll();
  db.list=db.list.filter(function(t){return t.id!==id;});
  return writeAll(db);
}

function fmtOv(balls){
  var b=Math.max(0,balls|0);
  return Math.floor(b/6)+'.'+(b%6);
}

function extractCard(inn,teamId){
  if(!inn)return{teamId:teamId,runs:0,wkts:0,balls:0,batters:[],bowlers:[]};
  var batters=(inn.batters||[]).filter(function(b){return b&&((b.balls|0)>0||b.out||(b.runs|0)>0);}).map(function(b){
    return{
      name:String(b.name||b.short||'Batter'),
      short:String(b.short||b.name||'Batter'),
      runs:b.runs|0,balls:b.balls|0,fours:b.fours|0,sixes:b.sixes|0,
      out:!!b.out,how:b.out?(typeof b.out==='string'?b.out:(b.out.how||b.out.kind||'out')):'not out'
    };
  });
  var bowlers=(inn.bowlers||[]).filter(function(w){return w&&((w.balls|0)>0||(w.wickets|0)>0);}).map(function(w){
    return{
      name:String(w.name||w.short||'Bowler'),
      short:String(w.short||w.name||'Bowler'),
      type:String(w.type||''),
      balls:w.balls|0,runs:w.runs|0,wickets:w.wickets|0,maidens:w.maidens|0
    };
  });
  return{
    teamId:teamId,runs:inn.runs|0,wkts:inn.wickets|0,balls:inn.balls|0,
    batters:batters,bowlers:bowlers
  };
}

function syntheticCard(teamId,oppObj,totalRuns,totalWkts,totalBalls){
  var tm=resolveTeamObj(teamId);
  var players=tm&&Array.isArray(tm.players)&&tm.players.length?tm.players.slice(0,11):[];
  var batters=[],remR=totalRuns,remB=Math.max(24,totalBalls);
  var nBat=Math.min(11,Math.max(2,totalWkts+2));
  var weights=[];
  var wSum=0;
  for(var wi=0;wi<nBat;wi++){
    var w=(wi<4?1.35:wi<7?0.95:0.42)*(0.55+Math.random()*1.15);
    weights.push(w);
    wSum+=w;
  }
  for(var i=0;i<nBat;i++){
    var p=players[i]||{name:teamMeta(teamId).short+' Batter '+(i+1),short:'Bat '+(i+1)};
    var isLast=i===nBat-1;
    var r=isLast?remR:Math.min(remR,Math.max(0,Math.round(totalRuns*(weights[i]/wSum))));
    remR-=r;
    var pace=totalRuns>0?(totalBalls/totalRuns):1;
    var b;
    if(isLast){
      b=Math.max(r>0?Math.ceil(r*0.45):1,remB);
    }else{
      var est=Math.round((r||3)*pace*(0.78+Math.random()*0.44));
      var minB=r>0?Math.max(1,Math.ceil(r*0.4)):1;
      var maxB=Math.max(minB,remB-(nBat-1-i));
      b=Math.max(minB,Math.min(maxB,est));
    }
    remB=Math.max(0,remB-b);
    var sixes=Math.min(Math.floor(r/6),Math.floor((r/28)*Math.random()*1.8));
    var fours=Math.min(Math.floor((r-sixes*6)/4),Math.floor((r/10)*(0.5+Math.random()*0.85)));
    var out=i<totalWkts;
    batters.push({name:p.name||p.short,short:p.short||p.name,runs:r,balls:b,fours:Math.max(0,fours),sixes:Math.max(0,sixes),out:out,how:out?'caught':'not out'});
  }
  var oppPlayers=oppObj&&Array.isArray(oppObj.players)&&oppObj.players.length?oppObj.players.slice(0,11):[];
  var bowlersSrc=oppPlayers.filter(function(p){return p.bowl||p.role==='BOWL'||p.role==='AR';});
  if(bowlersSrc.length<4)bowlersSrc=oppPlayers.slice(Math.max(0,oppPlayers.length-5));
  var bowlers=[],bwRem=totalBalls,wkRem=totalWkts,rRem=totalRuns;
  var nBwl=Math.min(5,Math.max(2,bowlersSrc.length));
  for(var j=0;j<nBwl;j++){
    var bp=bowlersSrc[j]||{name:'Bowler '+(j+1),short:'Bwl '+(j+1),bowl:'pace'};
    var last=j===nBwl-1;
    var bl=last?bwRem:Math.round(totalBalls/nBwl);
    bwRem=Math.max(0,bwRem-bl);
    var wk=last?wkRem:Math.min(wkRem,Math.floor(Math.random()*(wkRem+1)*0.6));
    wkRem=Math.max(0,wkRem-wk);
    var rr=last?rRem:Math.min(rRem,Math.round((totalRuns/nBwl)*(0.75+Math.random()*0.5)));
    rRem=Math.max(0,rRem-rr);
    bowlers.push({name:bp.name||bp.short,short:bp.short||bp.name,type:bp.bowl||'pace',balls:bl,runs:rr,wickets:wk,maidens:0});
  }
  return{teamId:teamId,runs:totalRuns,wkts:totalWkts,balls:totalBalls,batters:batters,bowlers:bowlers};
}

function recordMatchResult(tour,matchId,res){
  if(!tour||!matchId||!res)return false;
  var m=tour.schedule.find(function(x){return x.id===matchId;});
  if(!m)return false;
  m.played=true;
  m.res=res;
  save(tour);
  return true;
}

function estimateMilestonesFromCard(inn){
  var out=[];
  if(!inn||!Array.isArray(inn.batters))return out;
  inn.batters.forEach(function(b){
    if(!b||!(b.balls>0))return;
    var r=b.runs|0,bl=b.balls|0;
    if(r>=50&&bl>=12){
      var b50=Math.max(12,Math.round(bl*(50/Math.max(50,r))*(0.92+Math.random()*0.14)));
      if(b50>bl)b50=bl;
      out.push({kind:50,name:b.name||b.short,short:b.short||b.name,team:inn.teamId,runs:r,balls:b50});
    }
    if(r>=100&&bl>=28){
      var b100=Math.max(28,Math.round(bl*(100/Math.max(100,r))*(0.94+Math.random()*0.1)));
      if(b100>bl)b100=bl;
      out.push({kind:100,name:b.name||b.short,short:b.short||b.name,team:inn.teamId,runs:r,balls:b100});
    }
  });
  return out;
}

function simulateMatch(tour,matchId){
  var m=tour&&tour.schedule.find(function(x){return x.id===matchId;});
  if(!m||m.played)return null;
  var tA=resolveTeamObj(tour.touringTeam),tB=resolveTeamObj(tour.hostTeam);
  var aMeta=teamMeta(tour.touringTeam),bMeta=teamMeta(tour.hostTeam);
  var FM=TC.FullMatch,Sim=TC.Sim;

  if(m.format!=='TEST'&&FM&&typeof FM.create==='function'&&Sim&&typeof Sim.simBall==='function'&&tA&&tB){
    try{
      var tw=Math.random()<0.5?'A':'B';
      var bf=Math.random()<0.5?tw:(tw==='A'?'B':'A');
      var fm=FM.create({
        format:m.format==='ODI'?'ODI':(m.overs<=10?'T10':'T20'),
        overs:m.overs,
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
          var tId=inn.battingSide==='A'?tour.touringTeam:tour.hostTeam;
          inn.batters.forEach(function(b,bi){
            if(!b||!(b.balls>0))return;
            var k=idx+':'+bi;
            if(!seen50[k]&&b.runs>=50){seen50[k]=true;liveMilestones.push({kind:50,name:String(b.name||b.short),short:String(b.short||b.name),team:tId,runs:b.runs|0,balls:b.balls|0});}
            if(!seen100[k]&&b.runs>=100){seen100[k]=true;liveMilestones.push({kind:100,name:String(b.name||b.short),short:String(b.short||b.name),team:tId,runs:b.runs|0,balls:b.balls|0});}
          });
        });
      };
      var guard=0;
      while(!fm.result&&guard<m.overs*2*8+40){Sim.simBall(fm);scanMilestones();guard++;}
      var i1=fm.innings&&fm.innings[0],i2=fm.innings&&fm.innings[1];
      if(i1&&i2){
        var aFirst=i1.battingSide==='A';
        var aInn=aFirst?i1:i2,bInn=aFirst?i2:i1;
        var aRuns=aInn.runs|0,aWkts=aInn.wickets|0,aBalls=aInn.balls|0;
        var bRuns=bInn.runs|0,bWkts=bInn.wickets|0,bBalls=bInn.balls|0;
        var winner=aRuns>bRuns?tour.touringTeam:(bRuns>aRuns?tour.hostTeam:null);
        var margin=winner===tour.touringTeam?(aFirst?(aRuns-bRuns)+' runs':(10-aWkts)+' wkts'):(winner===tour.hostTeam?(!aFirst?(bRuns-aRuns)+' runs':(10-bWkts)+' wkts'):'Tied');
        var res={
          aRuns:aRuns,aWkts:aWkts,aBalls:aBalls,
          bRuns:bRuns,bWkts:bWkts,bBalls:bBalls,
          winner:winner,drawn:false,
          summary:winner?teamMeta(winner).short+' won by '+margin:'Match tied',
          card:{innA:extractCard(aInn,tour.touringTeam),innB:extractCard(bInn,tour.hostTeam)},
          milestones:liveMilestones
        };
        recordMatchResult(tour,matchId,res);
        return res;
      }
    }catch(e){}
  }

  /* Test match / fallback strength-weighted simulation with realistic scorecard */
  if(m.format==='TEST'){
    var a1=Math.round(240+Math.random()*190),b1=Math.round(230+Math.random()*200);
    var a2=Math.round(180+Math.random()*180),b2=Math.round(120+Math.random()*210);
    var aTot=a1+a2,bTot=b1+b2;
    var diff=aTot-bTot;
    var draw=Math.abs(diff)<35&&Math.random()<0.45;
    var wId=draw?null:(aTot>bTot?tour.touringTeam:tour.hostTeam);
    var sum=draw?'Match drawn':(wId===tour.touringTeam?aMeta.short+' won by '+Math.abs(diff)+' runs':bMeta.short+' won by '+Math.max(2,Math.min(9,Math.floor(3+Math.random()*6)))+' wkts');
    var aBalls=Math.max(m.overs*12,Math.round(aTot*(1.55+Math.random()*0.45)));
    var bBalls=Math.max(m.overs*12,Math.round(bTot*(1.55+Math.random()*0.45)));
    var tInnA=syntheticCard(tour.touringTeam,tB,aTot,10,aBalls);
    var tInnB=syntheticCard(tour.hostTeam,tA,bTot,draw?7:10,bBalls);
    var tRes={
      aRuns:aTot,aWkts:10,aBalls:aBalls,
      bRuns:bTot,bWkts:draw?8:10,bBalls:bBalls,
      testLine:{a1:a1,a2:a2,b1:b1,b2:b2},
      winner:wId,drawn:draw,summary:sum,
      card:{innA:tInnA,innB:tInnB},
      milestones:estimateMilestonesFromCard(tInnA).concat(estimateMilestonesFromCard(tInnB))
    };
    recordMatchResult(tour,matchId,tRes);
    return tRes;
  }

  var rpo=m.format==='ODI'?5.7:(m.overs<=10?10.1:8.3);
  var r1=Math.max(20,Math.round(m.overs*rpo*(0.82+Math.random()*0.36)));
  var w1=Math.min(10,Math.floor(2+Math.random()*8));
  var bl1=w1>=10?Math.max(m.overs*3,Math.floor(m.overs*6*(0.7+Math.random()*0.3))):m.overs*6;
  var bWins=Math.random()<0.5;
  var r2=bWins?r1+1+Math.floor(Math.random()*4):Math.max(12,r1-Math.floor(2+Math.random()*Math.max(10,m.overs*1.6)));
  var w2=bWins?Math.min(9,Math.floor(1+Math.random()*7)):Math.min(10,Math.floor(5+Math.random()*6));
  var bl2=Math.max(Math.floor(m.overs*3),Math.floor(m.overs*6*(bWins?0.8+Math.random()*0.19:(w2>=10?0.78+Math.random()*0.2:1))));
  var fw=r2>r1?tour.hostTeam:(r1>r2?tour.touringTeam:null);
  var fInnA=syntheticCard(tour.touringTeam,tB,r1,w1,bl1);
  var fInnB=syntheticCard(tour.hostTeam,tA,r2,w2,bl2);
  var fb={
    aRuns:r1,aWkts:w1,aBalls:bl1,bRuns:r2,bWkts:w2,bBalls:bl2,
    winner:fw,drawn:false,
    summary:fw===tour.hostTeam?bMeta.short+' won by '+(10-w2)+' wkts':(fw===tour.touringTeam?aMeta.short+' won by '+(r1-r2)+' runs':'Match tied'),
    card:{innA:fInnA,innB:fInnB},
    milestones:estimateMilestonesFromCard(fInnA).concat(estimateMilestonesFromCard(fInnB))
  };
  recordMatchResult(tour,matchId,fb);
  return fb;
}

function playMatch(tour,matchId,onDone,xiOverride){
  var m=tour&&tour.schedule.find(function(x){return x.id===matchId;});
  if(!m||m.played)return false;
  var tA=resolveTeamObj(tour.touringTeam),tB=resolveTeamObj(tour.hostTeam);
  if(xiOverride&&TC.SquadXI&&typeof TC.SquadXI.applyCustomXI==='function'){
    if(tour.userTeam===tour.hostTeam&&tB)tB=TC.SquadXI.applyCustomXI(tour.hostTeam,tB,xiOverride)||tB;
    else if(tA)tA=TC.SquadXI.applyCustomXI(tour.touringTeam,tA,xiOverride)||tA;
  }
  var FM=TC.FullMatch,G=TC.Game;
  if(!FM||typeof FM.create!=='function'||!G||typeof G.playManagerMatch!=='function'||!tA||!tB)return false;
  var side=tour.userTeam===tour.hostTeam?'B':'A';
  var fmt=m.format==='TEST'?'T20':(m.format==='ODI'?'ODI':(m.overs<=10?'T10':'T20'));
  var tw=Math.random()<0.5?'A':'B';
  var bf=Math.random()<0.5?tw:(tw==='A'?'B':'A');
  var fm=FM.create({
    format:fmt,
    overs:m.overs,
    teamA:tA,
    teamB:tB,
    playerId:null,
    tossWinner:tw,
    battingFirst:bf,
    venue:m.venue||tB.stadium||null,
    seed:Math.floor(Math.random()*0x7fffffff)
  });
  fm.human={side:side,bat:true,bowl:true,mode:'both'};
  var finish=function(doneFm){
    var finishedM=null;
    try{
      var i1=doneFm&&doneFm.innings&&doneFm.innings[0];
      var i2=doneFm&&doneFm.innings&&doneFm.innings[1];
      if(i1&&(i2||doneFm.result)){
        var aFirst=i1.battingSide==='A';
        var aInn=aFirst?i1:(i2||null),bInn=aFirst?(i2||null):i1;
        var aRuns=aInn?(aInn.runs|0):0,bRuns=bInn?(bInn.runs|0):0;
        var rawW=doneFm.result&&doneFm.result.winner;
        var winner=rawW==='A'?tour.touringTeam:(rawW==='B'?tour.hostTeam:(aRuns>bRuns?tour.touringTeam:(bRuns>aRuns?tour.hostTeam:null)));
        var cardA=extractCard(aInn,tour.touringTeam),cardB=extractCard(bInn,tour.hostTeam);
        recordMatchResult(tour,matchId,{
          aRuns:aRuns,aWkts:aInn?(aInn.wickets|0):0,aBalls:aInn?(aInn.balls|0):0,
          bRuns:bRuns,bWkts:bInn?(bInn.wickets|0):0,bBalls:bInn?(bInn.balls|0):0,
          winner:winner,drawn:!winner&&m.format==='TEST',
          summary:(doneFm.result&&doneFm.result.text)||(winner?teamMeta(winner).short+' won':'Match tied'),
          card:{innA:cardA,innB:cardB},
          milestones:estimateMilestonesFromCard(cardA).concat(estimateMilestonesFromCard(cardB))
        });
        finishedM=tour.schedule.find(function(x){return x.id===matchId;})||m;
      }
    }catch(e){}
    if(typeof onDone==='function')onDone(tour,finishedM,doneFm||null);
  };
  return!!G.playManagerMatch({
    fm:fm,side:side,venue:m.venue||tB.stadium||null,bowlers:true,
    labels:{quit:'BACK',restart:'SIM TO END',quitAgain:'TAP AGAIN TO EXIT'},
    onEnd:finish,
    onHandBack:function(xFm,o){
      var mOut=null;
      if(o&&o.simToEnd){
        simulateMatch(tour,matchId);
        mOut=tour.schedule.find(function(x){return x.id===matchId;})||m;
      }
      if(typeof onDone==='function')onDone(tour,mOut,xFm||null);
    }
  });
}

function tallyOf(tour){
  var out={
    all:{a:0,b:0,d:0,played:0,total:0},
    T20:{a:0,b:0,d:0,played:0,total:0},
    ODI:{a:0,b:0,d:0,played:0,total:0},
    TEST:{a:0,b:0,d:0,played:0,total:0}
  };
  if(!tour||!Array.isArray(tour.schedule))return out;
  tour.schedule.forEach(function(m){
    var f=out[m.format]||out.T20;
    out.all.total++;f.total++;
    if(!m.played||!m.res)return;
    out.all.played++;f.played++;
    if(m.res.winner===tour.touringTeam){out.all.a++;f.a++;}
    else if(m.res.winner===tour.hostTeam){out.all.b++;f.b++;}
    else{out.all.d++;f.d++;}
  });
  return out;
}

/* Aggregate real-time Tour Maker statistics (Top 5 Runs, Wickets, Fastest 50s, Fastest 100s, Sixes) */
function computeStats(tour,fmtFilter){
  var batMap={},bwlMap={},f50=[],f100=[];
  var filt=(fmtFilter&&fmtFilter!=='ALL')?String(fmtFilter).toUpperCase():null;
  if(!tour||!Array.isArray(tour.schedule)){
    return{topRuns:[],fastest50:[],fastest100:[],topWickets:[],topSixes:[]};
  }
  tour.schedule.forEach(function(m){
    if(!m||!m.played||!m.res||!m.res.card)return;
    if(filt&&String(m.format||'').toUpperCase()!==filt)return;
    var innList=[
      {inn:m.res.card.innA,team:tour.touringTeam,opp:tour.hostTeam},
      {inn:m.res.card.innB,team:tour.hostTeam,opp:tour.touringTeam}
    ];
    innList.forEach(function(x){
      if(!x.inn)return;
      (x.inn.batters||[]).forEach(function(b){
        if(!b||!b.name)return;
        var k=x.team+'::'+b.name.toLowerCase();
        var e=batMap[k]||(batMap[k]={name:b.name,short:b.short||b.name,teamId:x.team,runs:0,balls:0,inns:0,outs:0,hs:0,fours:0,sixes:0,fifties:0,hundreds:0});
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
        var e=bwlMap[k]||(bwlMap[k]={name:w.name,short:w.short||w.name,teamId:bowlTeam,wickets:0,runs:0,balls:0,inns:0,bestW:0,bestR:999});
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
    var ms=Array.isArray(m.res.milestones)&&m.res.milestones.length
      ?m.res.milestones
      :estimateMilestonesFromCard(m.res.card.innA).concat(estimateMilestonesFromCard(m.res.card.innB));
    ms.forEach(function(msItem){
      if(!msItem||!(msItem.balls>0))return;
      var opp=msItem.team===tour.touringTeam?tour.hostTeam:tour.touringTeam;
      var item={name:msItem.name,short:msItem.short||msItem.name,teamId:msItem.team,oppId:opp,runs:msItem.runs|0,balls:msItem.balls|0,format:m.format,label:m.label};
      if(msItem.kind===100)f100.push(item);
      else if(msItem.kind===50)f50.push(item);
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
    e.best=(e.bestR===999?0:e.bestW)+'/'+(e.bestR===999?0:e.bestR);
    return e;
  });

  return{
    topRuns:batArr.slice().sort(function(a,b){return b.runs-a.runs||a.balls-b.balls;}).slice(0,5),
    topWickets:bwlArr.filter(function(x){return x.wickets>0;}).sort(function(a,b){return b.wickets-a.wickets||a.runs-b.runs;}).slice(0,5),
    fastest50:f50.slice().sort(function(a,b){return a.balls-b.balls||b.runs-a.runs;}).slice(0,5),
    fastest100:f100.slice().sort(function(a,b){return a.balls-b.balls||b.runs-a.runs;}).slice(0,5),
    topSixes:batArr.filter(function(x){return x.sixes>0;}).sort(function(a,b){return b.sixes-a.sixes||b.runs-a.runs;}).slice(0,5)
  };
}

TC.TourMaker={
  KEY:KEY,
  teamCatalog:teamCatalog,
  teamMeta:teamMeta,
  venueLabel:venueLabel,
  buildSchedule:buildSchedule,
  renumberSchedule:renumberSchedule,
  create:create,
  list:list,
  get:get,
  save:save,
  remove:remove,
  simulateMatch:simulateMatch,
  playMatch:playMatch,
  recordMatchResult:recordMatchResult,
  computeStats:computeStats,
  tallyOf:tallyOf,
  fmtOv:fmtOv
};
})(typeof window!=='undefined'?window:globalThis);
