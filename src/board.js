
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util||{};
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function r1(v){return Math.round(v*10)/10;}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function overs(balls){return U.formatOvers?U.formatOvers(balls):Math.floor(balls/6)+'.'+(balls%6);}
function rate(runs,balls){return balls>0?runs*6/balls:0;}
var DOT=String.fromCharCode(160,183,32);
function nameOf(b){return upper((b&&(b.short||b.name))||'');}
function idOf(b){return b&&b.player&&b.player.id!==undefined?b.player.id:null;}
function dismissal(out){
try{return TC.Match&&TC.Match.dismissalText?TC.Match.dismissalText(out):(out?str(out.how):'not out');}catch(e){return out?str(out.how):'not out';}
}


function battingOf(inn,me){
var rows=[],dnb=[];
(inn.batters||[]).forEach(function(b,i){
var live=inn.status==='in_progress';
var batted=b.balls>0|| !!b.out||(live&&(i===inn.strikerIdx||i===inn.nonStrikerIdx))||(!live&&i<inn.nextBatIdx);
if(!batted){dnb.push({name:str(b.name),short:nameOf(b),id:idOf(b)});return;}
var id=idOf(b);
rows.push({idx:i,id:id,name:str(b.name),short:nameOf(b),runs:b.runs|0,balls:b.balls|0,fours:b.fours|0,sixes:b.sixes|0,
sr:b.balls?Math.round(b.runs*100/b.balls):null,notOut: !b.out,how:dismissal(b.out),stayed:b.stayed|0,
atCrease:live&&(i===inn.strikerIdx||i===inn.nonStrikerIdx),onStrike:live&&i===inn.strikerIdx,
me:me!==null&&me!==undefined&&id!==null&&id===me,
wk: !!(inn.battingTeam&&inn.battingTeam.keeper===i)});
});
return{rows:rows,dnb:dnb};
}
function bowlingOf(inn,me){
var rows=[];
(inn.bowlers||[]).forEach(function(w,i){
if(!w.balls&& !w.runs)return;
var id=idOf(w);
rows.push({id:id,name:str(w.name),short:nameOf(w),type:w.type||null,overs:overs(w.balls|0),maidens:w.maidens|0,runs:w.runs|0,wickets:w.wickets|0,
econ:r1(rate(w.runs|0,Math.max(1,w.balls|0))),wides:w.wides|0,noballs:w.noballs|0,
now:inn.status==='in_progress'&&i===inn.bowlerIdx,me:me!==null&&me!==undefined&&id!==null&&id===me});
});
return rows;
}



function standsOf(inn,rows){
var out=[],last={},byIdx={};
(inn.batters||[]).forEach(function(b,i){byIdx[i]=b;});
var recs=Array.isArray(inn.stands)?inn.stands:null;
function man(i,runs){var b=byIdx[i];return{id:idOf(b),name:str(b&&b.name),short:nameOf(b),runs:runs};}
if(recs&&recs.length===(inn.fallOfWickets||[]).length){
recs.forEach(function(s,k){
var ar=num(s.ar,0)-num(last[s.ai],0),br=num(s.br,0)-num(last[s.bi],0);
last[s.ai]=num(s.ar,0);last[s.bi]=num(s.br,0);
out.push({k:k+1,runs:num(s.runs,0),balls:num(s.balls,0),a:man(s.ai,Math.max(0,ar)),b:man(s.bi,Math.max(0,br)),
extras:Math.max(0,num(s.runs,0)-Math.max(0,ar)-Math.max(0,br)),unbroken:false});
});
}else{

var pr=0,pb=0;
(inn.fallOfWickets||[]).forEach(function(f,k){
out.push({k:k+1,runs:Math.max(0,num(f.runs,0)-pr),balls:Math.max(0,num(f.balls,0)-pb),a:null,b:null,extras:0,unbroken:false});
pr=num(f.runs,0);pb=num(f.balls,0);
});
recs=null;
}

var p=inn.partnership,sIdx=inn.strikerIdx,nIdx=inn.nonStrikerIdx;
var pair=(inn.status==='in_progress'||(inn.status!==undefined&&inn.status!=='in_progress'))&&byIdx[sIdx]&&byIdx[nIdx]&& !byIdx[sIdx].out&& !byIdx[nIdx].out;
if(p&&pair&&(p.runs>0||p.balls>0||inn.status==='in_progress')){
var ca=recs?Math.max(0,(byIdx[sIdx].runs|0)-num(last[sIdx],0)):null,cb=recs?Math.max(0,(byIdx[nIdx].runs|0)-num(last[nIdx],0)):null;
out.push({k:out.length+1,runs:p.runs|0,balls:p.balls|0,a:recs?man(sIdx,ca):man(sIdx,byIdx[sIdx].runs|0),b:recs?man(nIdx,cb):man(nIdx,byIdx[nIdx].runs|0),
extras:recs?Math.max(0,(p.runs|0)-ca-cb):0,unbroken:true,whole: !recs});
}
return out;
}


function wormOf(inn){
var w=Array.isArray(inn.overLog)?inn.overLog.map(function(p){return[p[0]|0,p[1]|0];}):[];
var need=Math.ceil((inn.balls|0)/6);
if(w.length<need){

while(w.length<need-1)w.push(null);
w.push([inn.runs|0,inn.wickets|0]);
}
return w;
}


function batterId(inn,nm){
var k=upper(nm),hit=null;
(inn.batters||[]).forEach(function(b){if(hit===null&&k&&(nameOf(b)===k||upper(b.name)===k))hit=idOf(b);});
return hit;
}


function fieldersOf(inn){
var out=[],seen={};
function add(p){
if(!p)return;
var pl=p.player||p,id=pl.id!==undefined?pl.id:null,nm=str(p.name||pl.name),sh=str(p.short||pl.short||p.name||pl.name);
if(!nm&& !sh)return;
var key=id!==null?'i'+id:'n'+sh+'|'+nm;
if(seen[key])return;
seen[key]=true;
out.push({id:id,name:nm||sh,short:sh||nm});
}
((inn.bowlingTeam&&inn.bowlingTeam.players)||[]).forEach(add);
(inn.bowlers||[]).forEach(add);
return out;
}
function cardOf(inn,o){
var bat=battingOf(inn,o.me),allOut=isFinite(inn.wicketsLimit)&&inn.wickets>=inn.wicketsLimit,ex=inn.extrasDetail||{};
var total={runs:inn.runs|0,wickets:inn.wickets|0,balls:inn.balls|0,overs:overs(inn.balls|0),allOut:allOut,
declared: !!inn.declared,rr:r1(rate(inn.runs|0,inn.balls|0)),
text:(inn.runs|0)+(allOut?' all out':'/'+(inn.wickets|0)+(inn.declared?' dec':''))+' ('+overs(inn.balls|0)+' ov)'};
return{no:o.no,team:o.team,current: !!o.current,status:inn.status,target:inn.target===undefined?null:inn.target,
batting:bat.rows,didNotBat:bat.dnb,bowling:bowlingOf(inn,o.me),
extras:{byes:ex.byes|0,legbyes:ex.legbyes|0,wides:ex.wides|0,noballs:ex.noballs|0,pen:ex.pen|0,total:inn.extras|0},
total:total,fow:(inn.fallOfWickets||[]).map(function(f){return{wicket:f.wicket,runs:f.runs,batter:upper(f.batter),id:batterId(inn,f.batter),over:overs(f.balls|0)};}),
stands:standsOf(inn,bat.rows),worm:wormOf(inn),fielders:fieldersOf(inn)};
}

function teamOf(t){
t=t||{};

var pick=[t.short,t.id,t.name].filter(function(x){return x!==undefined&&x!==null&&str(x)!=='';}),code=null;
pick.forEach(function(x){if(code===null&&str(x).length<=5)code=x;});
return{id:t.id,name:str(t.name||t.short||t.id),short:upper(code!==null?code:pick[0])};
}



var BAT_KEYS=['timing','power','placement','vsPace','vsSpin','temperament'];
var SKILL_WORD={timing:'TIMING',power:'POWER',placement:'PLACEMENT',vsPace:'V PACE',vsSpin:'V SPIN',temperament:'TEMPERAMENT'};


function strengthsOf(pl){
var r=pl&&pl.ratings&&typeof pl.ratings==='object'?pl.ratings:null;
if(!r)return[];
var keys=BAT_KEYS.filter(function(k){return typeof r[k]==='number'&&isFinite(r[k]);});
if(keys.length<2)return[];
var mean=keys.reduce(function(s,k){return s+r[k];},0)/keys.length;
if(mean<40)return[];
return keys.slice().sort(function(a,b){return r[b]-r[a]||BAT_KEYS.indexOf(a)-BAT_KEYS.indexOf(b);}).slice(0,2).map(function(k){return SKILL_WORD[k];});
}

function creaseOf(inn,me){
if(inn.status!=='in_progress')return[];
var out=[],bs=inn.batters||[];
[inn.strikerIdx,inn.nonStrikerIdx].forEach(function(i,k){
var b=bs[i];
if(!b||b.out)return;
var pl=b.player||null,id=idOf(b);
out.push({id:id,name:str(b.name),short:nameOf(b),runs:b.runs|0,balls:b.balls|0,fours:b.fours|0,sixes:b.sixes|0,
sr:b.balls?Math.round(b.runs*100/b.balls):null,onStrike:k===0,hand:pl&&pl.bat==='L'?'L':'R',
strengths:strengthsOf(pl),me:me!==null&&me!==undefined&&id!==null&&id===me});
});
return out;
}



function spellOf(inn,idx){
var ob=inn.overBowlers;
if(!Array.isArray(ob)||idx<0)return null;
var overNow=Math.floor((inn.balls|0)/6),start=0,n=0;
if(inn.test&&typeof inn.test.oversToday==='number'){
var dayStart=Math.max(0,overNow-inn.test.oversToday);
start=dayStart+Math.floor(Math.max(0,overNow-dayStart)/30)*30;
if(start>overNow)start=dayStart;
}
for(var o=start;o<overNow;o++){
if(ob[o]===idx){n++;continue;}
var gap=ob[o-1]===idx&&(o+1<overNow?ob[o+1]===idx:true);
if(!gap)n=0;
}
return n+1;
}


function bowlerNowOf(inn,me,quota){
if(inn.status!=='in_progress')return null;
var w=(inn.bowlers||[])[inn.bowlerIdx];
if(!w)return null;
var pl=w.player||null,id=idOf(w),balls=w.balls|0;
return{id:id,name:str(w.name),short:nameOf(w),type:w.type||(pl&&pl.bowl)||null,style:(pl&&pl.style)||w.style||null,arm:pl&&pl.arm==='L'?'L':'R',
balls:balls,overs:overs(balls),maidens:w.maidens|0,runs:w.runs|0,wickets:w.wickets|0,econ:r1(rate(w.runs|0,Math.max(1,balls))),
quota:typeof quota==='number'&&isFinite(quota)&&quota>0?quota:null,spell:spellOf(inn,inn.bowlerIdx),
thisOver:Array.isArray(inn.thisOver)?inn.thisOver.map(str):[],me:me!==null&&me!==undefined&&id!==null&&id===me};
}

function nowOf(inn,cur,o){
var balls=inn.balls|0,limit=isFinite(inn.oversLimit)?inn.oversLimit:null,target=typeof inn.target==='number'?inn.target:null;
var left=limit!==null?Math.max(0,limit*6-balls):null,need=target!==null?Math.max(0,target-(inn.runs|0)):null;
var sit=null;
try{sit=TC.Match&&TC.Match.situation?TC.Match.situation(inn):null;}catch(e){sit=null;}
var test=o.test||null;
if(test&&test.balls!==undefined&&test.balls!==null)left=test.balls;
var crr=r1(rate(inn.runs|0,balls));
var out={runs:inn.runs|0,wickets:inn.wickets|0,balls:balls,overs:overs(balls),oversLimit:limit,crr:crr,
target:target,need:need,ballsLeft:left,rrr:need!==null&&left?r1(need*6/left):null,
projected:limit!==null&&target===null&&balls>=6&& !(sit&&sit.sixes)?Math.round(crr*limit):null,
test:test&&test.label?test.label:null,partnership:inn.partnership?{runs:inn.partnership.runs|0,balls:inn.partnership.balls|0}:null,
status:inn.status};


out.range=null;
if(out.projected!==null&&left>0){
var base=Math.round(crr),lo=Math.max(3,base-2),hi=Math.max(lo+2,base+2),oLeft=left/6,runs=inn.runs|0;
out.range=[{rate:lo,runs:Math.round(runs+lo*oLeft)},{rate:hi,runs:Math.round(runs+hi*oLeft)}];
}
var fw=(inn.fallOfWickets||[])[(inn.fallOfWickets||[]).length-1];
out.lastWicket=fw?{batter:upper(fw.batter),runs:fw.runs,wicket:fw.wicket,over:overs(fw.balls|0)}:null;
out.crease=creaseOf(inn,o.me);
out.bowler=bowlerNowOf(inn,o.me,o.quota);
return out;
}


function lineOf(now,o){
if(o.result)return upper(o.result);
if(now.test)return upper(now.test);
if(now.need!==null&&now.status==='in_progress'){
return'NEED '+now.need+(now.ballsLeft!==null?' OFF '+now.ballsLeft:'')+(now.rrr!==null?DOT+'RRR '+now.rrr.toFixed(2):'');
}


if(now.projected!==null&&now.status==='in_progress'){
var nb=function(s){return s.replace(/ /g,String.fromCharCode(160));};
return nb('RR '+now.crr.toFixed(2))+DOT+nb('PROJECTED '+now.projected)+
(now.range?now.range.map(function(r){return DOT+nb('AT '+r.rate+' AN OVER '+r.runs);}).join(''):'');
}
return'RR '+now.crr.toFixed(2);
}

function build(raw){
raw=raw||{};
var fm=raw.fm||null,st=raw.st||null,me=raw.me===undefined?null:raw.me,FM=TC.FullMatch;
var list=[],cur=0,hud=null,result=null;
if(fm&&Array.isArray(fm.innings)){
var n=0;
fm.innings.forEach(function(inn,i){
if(!inn)return;
var team=teamOf(fm.teams&&fm.teams[inn.battingSide]);
if(i===fm.current)cur=n;
list.push(cardOf(inn,{no:i+1,team:team,current:i===fm.current,me:fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:me}));
n++;
});
try{hud=FM&&FM.hud?FM.hud(fm):null;}catch(e){hud=null;}
result=fm.result&&fm.result.text?fm.result.text:null;
}else if(st){
list.push(cardOf(st,{no:1,team:teamOf(st.battingTeam),current:true,me:me}));
}
if(!list.length)return null;
var inn=fm&&fm.innings?fm.innings[fm.current]:st;
if(!inn)return null;

var quota=fm?num(fm.maxOversPerBowler,null):isFinite(inn.oversLimit)&&(inn.bowlers||[]).length?Math.max(1,Math.ceil(inn.oversLimit/inn.bowlers.length)):null;
var meId=fm&&fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:me;
var now=nowOf(inn,cur,{test:hud&&hud.test?hud.test:null,me:meId,quota:quota});
return{title:list[cur].team.short+' '+now.runs+'/'+now.wickets+' ('+now.overs+' OV)',
line:lineOf(now,{result:result}),cur:cur,innings:list,now:now,wagon:Array.isArray(raw.wagon)?raw.wagon:[],
field:raw.field||null,format:fm?fm.format:(st&&st.format)||null,venue:fm?fm.venue:null,toss:fm?fm.toss:null,result:result,
live:raw.live&&typeof raw.live==='object'?raw.live:null,

clock:typeof raw.clock==='string'&&raw.clock?raw.clock:null,


match:matchOf(raw.match),



win:winOf(fm,'state'),winLine:winOf(fm,'series'),
bowlTeam:teamOf(inn===st?st.bowlingTeam:fm&&fm.teams?fm.teams[inn.bowlingSide]:null)};
}
function winOf(fm,what){
var WP=TC.WinPredictor;
if(!fm|| !WP||typeof WP[what]!=='function')return null;
try{return WP[what](fm);}catch(e){return null;}
}
function matchOf(m){
if(!m||typeof m!=='object'|| !Array.isArray(m.teams)||m.teams.length!==2|| !m.teams[0]|| !m.teams[1])return null;
return{kicker:upper(m.kicker),teams:[upper(m.teams[0]),upper(m.teams[1])],format:upper(m.format)};
}








function situation(st){
if(!st|| !isFinite(st.runs)|| !isFinite(st.balls))return null;
var t=st.battingTeam||{},code=upper(t.code||t.short||t.name||'');
var sc=(code?code+' ':'')+(st.runs|0)+'/'+(st.wickets|0);
var cw=null;
try{cw=TC.Match&&typeof TC.Match.chase==='function'?TC.Match.chase(st):null;}catch(e){cw=null;}
if(cw&&(cw.kind==='chase'||cw.kind==='test-chase'))return sc+DOT+cw.text;
var b=st.balls|0;
if(b<6)return sc+' AFTER '+b+(b===1?' BALL':' BALLS');
return sc+' AFTER '+(b%6===0?(b/6)+(b===6?' OVER':' OVERS'):overs(b)+' OVERS');
}

TC.Board={build:build,cardOf:cardOf,standsOf:standsOf,wormOf:wormOf,nowOf:nowOf,strengthsOf:strengthsOf,spellOf:spellOf,situation:situation};
})(typeof window!=='undefined'?window:globalThis);
