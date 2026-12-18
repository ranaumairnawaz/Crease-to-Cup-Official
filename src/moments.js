



































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config||{},P=C.PITCH||{};
var DOT=' · ';

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
var PARTICLES={van:1,de:1,der:1,den:1,da:1,du:1,von:1,le:1,la:1};

function title(s){
var w=str(s).toLowerCase().split(/\s+/).filter(Boolean);
return w.map(function(x,i){return i>0&&PARTICLES[x]&&i<w.length-1?x:x.charAt(0).toUpperCase()+x.slice(1);}).join(' ');
}

function ballText(n){n=Math.max(1,n|0);return Math.floor((n-1)/6)+'.'+((n-1)%6+1);}

function ballsOf(t){
var m= /^(\d+)\.(\d)$/.exec(str(t));
return m? +m[1]*6+ +m[2]:null;
}




var KEY={N:3,W_BASE:12,W_STAND:0.9,W_BAT:0.5,COLLAPSE:18,W_COLLAPSE:15,MINE:12,STAND_TAG:30,
OVER_MIN:12,OVER_K:1.8,W_OVER:2.2,FIFTY:26,HUNDRED:55,MIX:0.5};


function howParts(d){
var b=d.bowler?title(d.bowler):'',f=d.fielder?title(d.fielder):'';
var nm=function(t){return{t:t,name:true};};
switch(d.how){
case'bowled':case'played_on':return[{t:' b '},nm(b)];
case'lbw':return[{t:' lbw b '},nm(b)];
case'caught_behind':return f?[{t:' c '},nm('\u2020'+f),{t:' b '},nm(b)]:[{t:' c \u2020 b '},nm(b)];
case'caught':return f&&upper(d.fielder)===upper(d.bowler)?[{t:' c & b '},nm(b)]:f?[{t:' c '},nm(f),{t:' b '},nm(b)]:[{t:' c b '},nm(b)];
case'stumped':return f?[{t:' st '},nm('\u2020'+f),{t:' b '},nm(b)]:[{t:' st b '},nm(b)];
case'run_out':return f?[{t:' run out ('},nm(f),{t:')'}]:[{t:' run out'}];
case'hit_wicket':return[{t:' hit wicket b '},nm(b)];
default:return b?[{t:' b '},nm(b)]:[];
}
}
function idOf(x){return x&&x.player&&x.player.id!==undefined&&x.player.id!==null?x.player.id:null;}

function wicketsOf(inn,me){
var fow=inn.fallOfWickets||[],dis=inn.dismissals||[],stands=Array.isArray(inn.stands)&&inn.stands.length===fow.length?inn.stands:null;
var used={},out=[];
fow.forEach(function(f,k){
var d=dis[k]||{batter:f.batter,how:'out'};
var at=num(f.balls,null);

var bat=null;
(inn.batters||[]).forEach(function(b,i){if(!bat&&b&&b.out&& !used[i]&&upper(b.short||b.name)===upper(f.batter)){bat=b;used[i]=1;}});
var runs=bat?bat.runs|0:0;
var prevRuns=k>0?num(fow[k-1].runs,0):0;
var stand=stands?num(stands[k].runs,0):Math.max(0,num(f.runs,0)-prevRuns);

var inRun=0,runsFrom=null;
for(var j=k;j>=0;j--){
if(at!==null&&num(fow[j].balls,-999)>=at-KEY.COLLAPSE){inRun++;runsFrom=j>0?num(fow[j-1].runs,0):0;}
else break;
}

var next=fow[k+1],ends= !(next&&at!==null&&num(next.balls,1e9)<=at+KEY.COLLAPSE);
if(!ends&&inRun>=1)inRun=Math.min(inRun,2);
var mine=me!==null&&me!==undefined&&(idOf(bat)===me||(bat&&bat.out&&(bat.out.bowlerId===me||bat.out.fielderId===me)));
var score=KEY.W_BASE+KEY.W_STAND*stand+KEY.W_BAT*runs+(inRun>=3?KEY.W_COLLAPSE*(inRun-1):0)+(mine?KEY.MINE:0);
var tag=inRun>=3?inRun+' FOR '+Math.max(0,num(f.runs,0)-runsFrom):stand>=KEY.STAND_TAG?stand+' STAND':'';
out.push({kind:'wicket',at:at,ball:at!==null?ballText(at):str(d.ball),mine: !!mine,score:score,tag:tag,who:upper(f.batter||d.batter),
parts:[{t:upper(f.batter||d.batter),name:true}].concat(howParts(d),[{t:' '+runs}])});
});
return out;
}

function oversOf(inn){
var log=Array.isArray(inn.overLog)?inn.overLog:[],n=log.length;
if(!n)return[];
var total=num(log[n-1][0],0),avg=total/n,best=null;
for(var i=0;i<n;i++){
var r=num(log[i][0],0)-(i>0?num(log[i-1][0],0):0);
if(!best||r>best.r)best={i:i,r:r};
}
if(!best||best.r<=0)return[];
var bar=Math.max(KEY.OVER_MIN,avg*KEY.OVER_K),big=best.r>=bar;
var bi=Array.isArray(inn.overBowlers)?inn.overBowlers[best.i]:undefined;
var bw=bi!==undefined&&bi!==null&&inn.bowlers?inn.bowlers[bi]:null;
var parts=[{t:best.r+' OFF THE OVER'}];
if(bw)parts=[{t:best.r+' OFF '},{t:title(bw.short||bw.name),name:true}];

return[{kind:'over',at:(best.i+1)*6,ball:'OV '+(best.i+1),mine:false,tag:big?'BIG OVER':'',
score:big?(best.r-avg)*KEY.W_OVER:Math.max(0,best.r-avg)*0.5,parts:parts}];
}

function milestonesOf(inn,o){
var out=[],me=o.me,log=Array.isArray(o.log)?o.log:null,no=inn.inningsNo;
var byId={};
(inn.batters||[]).forEach(function(b){var id=idOf(b);if(id!==null)byId[id]=b;});
var done={};
if(log){
var cum={},faced={};
log.forEach(function(e){
if(!e||(no!==undefined&&e.i!==undefined&&e.i!==no)||e.s===null||e.s===undefined)return;
if(e.t!=='wide')faced[e.s]=(faced[e.s]||0)+1;
var was=cum[e.s]||0;
cum[e.s]=was+(e.t==='wide'?0:num(e.r,0));
[100,50].forEach(function(m){
if(was<m&&cum[e.s]>=m&& !done[e.s+':'+m]){
done[e.s+':'+m]=1;
var b=byId[e.s],at=ballsOf(e.ball);
if(!b)return;

var mine=me!==null&&me!==undefined&&e.s===me;
out.push({kind:m===100?'hundred':'fifty',at:at,ball:str(e.ball),mine:mine,tag:'',who:upper(b.short||b.name),
score:(m===100?KEY.HUNDRED:KEY.FIFTY)+(mine?KEY.MINE:0),
parts:[{t:upper(b.short||b.name),name:true},{t:' '+m+' OFF '+faced[e.s]}]});
}
});
});
}

(inn.batters||[]).forEach(function(b){
var id=idOf(b),r=b?b.runs|0:0;
if(!b||r<50||(id!==null&&(done[id+':50']||done[id+':100'])))return;
var m=r>=100?100:50,mine=me!==null&&me!==undefined&&id===me;
out.push({kind:m===100?'hundred':'fifty',at:null,ball:'',mine:mine,tag:'',who:upper(b.short||b.name),
score:(m===100?KEY.HUNDRED:KEY.FIFTY)+(mine?KEY.MINE:0)+(b.out? -6:2),
parts:[{t:upper(b.short||b.name),name:true},{t:' '+r+(b.out?'':'*')+' ('+(b.balls|0)+')'}]});
});
return out;
}

function keyMoments(inn,o){
o=o||{};
if(!inn)return[];
var all=wicketsOf(inn,o.me).concat(oversOf(inn),milestonesOf(inn,o));
all.forEach(function(m,i){m.seq=i;});
var ranked=all.slice().sort(function(a,b){return b.score-a.score||a.seq-b.seq;});
var pick=[];

var clash=function(m){return pick.indexOf(m)>=0||(!!m.who&&pick.some(function(x){return x.who===m.who;}));};
for(var k=0;k<ranked.length&&pick.length<KEY.N;k++){
var m=ranked[k];
if(clash(m))continue;

if(pick.length===KEY.N-1&&pick.length>=2&&pick.every(function(x){return x.kind===m.kind;})){
var alt=null;
for(var j=k+1;j<ranked.length;j++)if(ranked[j].kind!==m.kind&& !clash(ranked[j])){alt=ranked[j];break;}
if(alt&&alt.score>=m.score*KEY.MIX)m=alt;
}
if(m.score<=0&&pick.length)continue;
pick.push(m);
}

pick.sort(function(a,b){return(a.at===null?1e9:a.at)-(b.at===null?1e9:b.at)||a.seq-b.seq;});
return pick.map(function(m){return{kind:m.kind,at:m.at,ball:m.ball,parts:m.parts,tag:m.tag,mine:m.mine,score:Math.round(m.score*10)/10};});
}
function text(m){
if(!m)return'';
return(m.ball?m.ball+' · ':'')+m.parts.map(function(p){return p.t;}).join('');
}


function chase(o){
o=o||{};
var runs=num(o.runs,0),target=num(o.target,runs+1),balls=num(o.balls,0);
var rpo=balls>0?(target*6/balls).toFixed(2):'';
var mode=o.youChase===true?'chase':o.youChase===false?'defend':'target';
return{mode:mode,target:target,balls:balls,rpo:rpo,
head:mode==='defend'?'DEFEND '+(target-1):'TARGET '+target,
rate:rpo?rpo+' AN OVER':''};
}



var NEAR={
STUMPS_M:0.04,
SHORT_M:1.0,
REACH_M:0.6,
SHORT_LINE_M:1.1,
SHORT_MIN_T:0.25,
SHORT_MAX_T:1.8,
ROPE_M:1.5,
ROPE_MIN_T:1.2,
RUNOUT_M:0.12,
PER_OVER:1,GAP:6,PER_INNINGS:4,
TIGHTEN:0.2
};
var WICKET_HW=num(P.WICKET_HALF_WIDTH,0.1333),STUMP_TOP=num(P.STUMP_HEIGHT,0.711),BALL_R=num(C.BALL_RADIUS,0.036);
var ROPE=num(C.BOUNDARY_RADIUS,62);
var CLOSE_LABELS={'Wicketkeeper':'THE KEEPER','Keeper':'THE KEEPER'};
function whoLabel(lbl){
var l=str(lbl);
if(CLOSE_LABELS[l])return CLOSE_LABELS[l];
return upper(l);
}
function cm(m){return Math.max(1,Math.round(m*100))+' CM';}
function metres(m){return m<1?cm(m):(Math.round(m*10)/10).toFixed(1)+' M';}


function stumpsGap(b){
var tr=b.traj,ct=b.contact;
if(!tr|| !tr.atStumps||b.wide||b.out)return null;
if(ct&&ct.connected)return null;
var at=tr.atStumps;
if(!isFinite(at.x)|| !isFinite(at.y))return null;
if(tr.padHit&&(!isFinite(at.t)||tr.padHit.t<=at.t))return null;
var gx=Math.abs(at.x)-WICKET_HW-BALL_R,gy=at.y-STUMP_TOP-BALL_R;
if(gx<=0&&gy<=0)return null;
var gap=gx>0&&gy>0?Math.sqrt(gx*gx+gy*gy):Math.max(gx,gy);
var side=gy>0&&gy>=gx?'over':at.x>0?'off':'leg';
return{gap:gap,side:side};
}



function shortOf(b){
var h=b.hit,ct=b.contact,pl=b.play||{};
if(!ct|| !ct.connected||b.out||pl.dropped||pl.save)return null;
if(pl.fellShort)return{by:null,who:pl.fielderLabel||''};
if(!h|| !h.firstBounce)return null;
var fb=h.firstBounce,t=num(fb.t,0);
if(t<NEAR.SHORT_MIN_T||t>NEAR.SHORT_MAX_T)return null;
var s=b.striker||{x:0,z:num(P.STRIKER_STUMPS_Z,10.06)-1};
var dx=fb.x-s.x,dz=fb.z-s.z,dl=Math.sqrt(dx*dx+dz*dz);
if(dl<0.5)return null;
dx/=dl;dz/=dl;
var men=(b.fielders||[]).slice();
if(b.keeper)men.push({x:b.keeper.x,z:b.keeper.z,label:'Keeper'});
var best=null;
men.forEach(function(f){
if(!f|| !isFinite(f.x)|| !isFinite(f.z))return;
var vx=f.x-fb.x,vz=f.z-fb.z,ahead=vx*dx+vz*dz,side=Math.abs(vx*dz-vz*dx);
if(ahead<=0||side>NEAR.SHORT_LINE_M)return;
var by=Math.max(0,ahead-NEAR.REACH_M);
if(by>NEAR.SHORT_M)return;
if(!best||by<best.by)best={by:by,who:f.label||''};
});
return best;
}

function ropeOf(b){
var h=b.hit,ct=b.contact,pl=b.play||{};
if(!h|| !ct|| !ct.connected||b.out||pl.save||pl.dropped)return null;
var land=h.firstBounce||h.crowdLanding;
if(!land||num(land.t,0)<NEAR.ROPE_MIN_T)return null;
var r=Math.sqrt(land.x*land.x+land.z*land.z),d=r-ROPE;
if(d>0&&d<=NEAR.ROPE_M&&pl.result==='six')return{by:d,side:'over'};
if(d<0&& -d<=NEAR.ROPE_M&&pl.result!=='six')return{by: -d,side:'inside'};
return null;
}

function nearMiss(b){
if(!b)return null;
var ro=b.runOut;
if(ro&&ro.made&&isFinite(ro.margin)&&ro.margin<0&& -ro.margin<=NEAR.RUNOUT_M){
return{kind:'runout',by: -ro.margin,side:null,who:'',label:'IN BY',title:'IN BY '+cm(-ro.margin)};
}
var sg=stumpsGap(b);
if(sg&&sg.gap<=NEAR.STUMPS_M){
var sl=sg.side==='over'?'JUST OVER THE STUMPS':sg.side==='off'?'PAST THE OFF STUMP':'PAST LEG STUMP';
return{kind:'stumps',by:sg.gap,side:sg.side,who:'',label:sl,title:sl+DOT+cm(sg.gap)};
}
var so=shortOf(b);
if(so){
var who=whoLabel(so.who),lab='JUST SHORT OF '+(who==='THE KEEPER'?who:who||'THE FIELDER');
return{kind:'short',by:so.by,side:null,who:so.who,label:lab,title:lab};
}
var rp=ropeOf(b);
if(rp){
var rl=rp.side==='over'?'JUST OVER THE ROPE':'JUST INSIDE THE ROPE';
return{kind:'rope',by:rp.by,side:rp.side,who:'',label:rl,title:rl+DOT+metres(rp.by)};
}
return null;
}

function closeness(nm){
if(!nm)return 1;
if(nm.by===null||nm.by===undefined)return 0.5;
var lim=nm.kind==='stumps'?NEAR.STUMPS_M:nm.kind==='short'?NEAR.SHORT_M:nm.kind==='rope'?NEAR.ROPE_M:NEAR.RUNOUT_M;
return lim>0?Math.max(0,Math.min(1,nm.by/lim)):1;
}


function budget(){return{inn:null,n:0,over: -1,last: -1e9,log:[]};}

function take(B,nm,over,ball,inn){
if(!B|| !nm)return false;
if(B.inn!==inn){B.inn=inn;B.n=0;B.over= -1;B.last= -1e9;}
if(B.n>=NEAR.PER_INNINGS)return false;
if(over===B.over)return false;
if(num(ball,0)-B.last<NEAR.GAP)return false;
if(closeness(nm)>1-NEAR.TIGHTEN*B.n)return false;
B.n++;B.over=over;B.last=num(ball,0);
B.log.push({inn:inn,over:over,ball:ball,kind:nm.kind,by:nm.by===null?null:Math.round(nm.by*1000)/1000});
if(B.log.length>40)B.log.shift();
return true;
}

TC.Moments={
KEY:KEY,NEAR:NEAR,
keyMoments:keyMoments,text:text,chase:chase,ballText:ballText,
nearMiss:nearMiss,closeness:closeness,budget:budget,take:take,
_stumpsGap:stumpsGap,_shortOf:shortOf,_ropeOf:ropeOf
};
})(typeof window!=='undefined'?window:globalThis);
