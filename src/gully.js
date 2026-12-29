

















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var G=TC.Gully={};
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}

var RULES=[
{id:'gate',title:'THE GATE IS SIX',line:'Down the lane and through the gate: six on the full, four along the ground.'},
{id:'wall',title:'OVER THE WALL IS OUT',line:'Over a wall or into a tree on the full: out. Off a wall: two. A PERFECT one is never out.'},
{id:'tip',title:'ONE TIP',line:'Caught on the first bounce is out.'},
{id:'lbw',title:'NO LBW',line:'No street ever agrees on one.'},
{id:'trial',title:'TRIAL BALL',line:'Your first ball is a free hit.'},
{id:'retire',title:'RETIRE AT 20',line:'Get to 20 and you walk off not out. The next one comes in.'},
{id:'last',title:'LAST MAN ALONE',line:'The last one in bats with no partner. Only even runs count.'}
];

var TUNE={overs:6,wickets:4,retireAt:20,target:{rookie:27,easy:34,normal:44,hard:58},spread:3,wallRuns:2};
G.RULES=RULES;




G.CARD_RULES=[
{id:'gate',title:'THE GATE IS SIX',line:'Through the gate at the end: six on the full, four along the ground.'},
{id:'wall',title:'OVER THE WALL IS OUT',line:'On the full over a wall or into a tree: out. Along the ground into a wall: two.'},
{id:'retire',title:'RETIRE AT 20',line:'Get to 20 and you walk off not out. The next one comes in.'},
{id:'last',title:'LAST MAN ALONE',line:'The last one in bats alone. Only even runs count.'}
];
G.MORE_IDS=['tip','lbw','trial'];
G.PERFECT_LINE='A PERFECT SHOT: never out. Over a wall it is six.';

G.cardWords=function(meta,inv){
var more=[];
if(meta&&meta.say)more.push(meta.say);
if(inv&&Array.isArray(inv.say))more=more.concat(inv.say.slice(0,1));
more.push(G.PERFECT_LINE);
RULES.forEach(function(r){if(G.MORE_IDS.indexOf(r.id)>=0)more.push(r.title+': '+r.line);});
return{lines:G.CARD_RULES.map(function(r){return r.title+': '+r.line;}),more:more};
};
G.TUNE=TUNE;

G.target=function(diff,seed){
var base=num(TUNE.target[diff],TUNE.target.normal),s=(seed>>>0)%(2*TUNE.spread+1);
return base+s-TUNE.spread;
};

var SIDES=[
{me:'YOUR STREET',them:'THE NEXT STREET'},
{me:'NO. 4 STREET',them:'NO. 6 STREET'},
{me:'THE GATE GANG',them:'THE WALL STREET XI'}
];
G.KITS={me:{shirt:'#F2C230',trousers:'#1C1E22',accent:'#1C1E22',helmet:'#1C1E22',cap:'#F4F2EC'},
them:{shirt:'#B8263A',trousers:'#1E2A4A',accent:'#1E3A8A',helmet:'#1E2A4A',cap:'#1E2A4A'}};
G.sideFor=function(seed){return SIDES[(seed>>>0)%SIDES.length];};

function angleOf(pt){
if(!pt)return null;
var U=TC.Util,P=TC.Config&&TC.Config.POS&&TC.Config.POS.STRIKER;
if(U&&typeof U.fieldAngleDeg==='function'&&P)return U.fieldAngleDeg(pt.x,pt.z);
var sz=P?P.z:10.06,sx=P?P.x:0;
return Math.atan2(pt.x-sx,-(pt.z-sz))*180/Math.PI;
}
function inGate(deg){
var GG=TC.GullyGround;
if(GG&&typeof GG.inGate==='function')return GG.inGate(deg);
var d=Math.abs(((+deg||0)%360+540)%360-180);
return d<=18;
}
G.angleOf=angleOf;
G.inGate=inGate;


function gateOf(b){
if(!b)return null;
if(b.wall)return false;
if(b.gate)return true;
var a=angleOf(b);
return a===null?null:inGate(a);
}
G.gateOf=gateOf;



var LANE_X=5.2;
var FIELD=[['slip','Slip',1.7,14.2],['point','Point',4.7,7.4],['squareLeg','Square Leg',-4.7,8.6],['cover','Cover',3.7,-1.2],
['midwicket','Midwicket',-3.9,-2.8],['midOff','Mid-off',2.9,-21],['longOn','Long-on',-3.0,-44]];
G.LANE_X=LANE_X;
G.field=function(){return FIELD.map(function(f){return{id:f[0],label:f[1],x:f[2],z:f[3]};});};
var LINES={
wall:['Over the wall is out. Go and fetch it.','Into the garden. Out. Knock on the door and ask for it back.','Over the wall. Out. He has to climb in for it.'],
wallIn:['Into the wall on the full. Out. The wall takes a good catch.','On the full into the wall. That is out round here.'],
two:['Along the ground into the wall. Two, by the house rules.','Off the wall. Two. The batters stay where they are.'],
tree:['Straight into the tree on the full. Out. The tree counts as the wall.','Off the tree trunk on the full. That is out round here.'],
gate:['Straight through the gate. Six.','Down the lane, through the gate. Six. No climbing needed.','Through the gate. That is the shot round here.'],
tip:['One tip, taken. Out.','Off the bounce, into the hands. One tip is out here.','It bounced once and he took it. Out.'],
lbw:['That was plumb. No LBW in the street. Play on.','Hit on the pad. The street never gives LBW. Not out.'],
trial:['Trial ball. That one does not count against him.','First ball is a trial. He stays.'],
perfect:['Timed PERFECT over the wall. A shot that good is six.'],

retire:['Retired on {runs}, not out. {next} comes in.','At 20 you retire in this lane. {name} walks off not out.','Twenty up for {name}, so off he goes, not out. {next} is in.'],
last:['Last one in. {name} bats on his own now and runs there and back.','Last man. {name} bats alone, and only even runs count.'],
even:['On his own, he cannot get back for the odd one. No run.','He would need to get back for that one. It does not count.']
};
G.LINES=LINES;
G.RULES_TOAST='HOUSE RULES: GATE SIX · OVER THE WALL OUT · OFF A WALL TWO';
G.RETIRE_PLATE={title:'RETIRED · 20',sub:'{name} {runs}\u00a0NOT\u00a0OUT · {next}\u00a0IN'};
G.LAST_PLATE={title:'LAST MAN ALONE',sub:'NO PARTNER · ONLY EVEN RUNS COUNT'};
function fillW(t,o){return String(t).replace(/\{(\w+)\}/g,function(m,k){return o&&o[k]!==undefined&&o[k]!==null?String(o[k]):'';});}

function alone(st){return!!(st&&st.nonStrikerIdx!==undefined&&st.nonStrikerIdx<0);}
G.alone=alone;

G.evenRuns=function(n){n=Math.max(0,n|0);return n-(n%2);};
G.WALL_PLATE={text:'OUT',line:'OVER THE WALL',why:'Only the gate is six. On the full into a wall or over it is out.'};
G.TREE_PLATE={text:'OUT',line:'INTO THE TREE',why:'A tree in the lane is the wall. On the full into it is out.'};
function pick(list,n){return list[(n>>>0)%list.length];}

function perfect(info){var ct=info&&info.contact;if(G.qaWall&& !root.TC_RELEASE)return false;return!!(ct&&ct.timing&&ct.timing.grade==='perfect');}
G.qaWall=false;







G.rule=function(kind,x,info,d){
info=info||{};d=d||{};
var st=info.st||null,free= !!(st&&st.freeHit);
if(kind==='contact'){


if(x&&x.connected&&x.launch&& !x.launch.wallPlay&&(free||(x.timing&&x.timing.grade==='perfect'))){
var cw={},lw={};for(var kc in x)if(has(x,kc))cw[kc]=x[kc];
for(var kl in x.launch)if(has(x.launch,kl))lw[kl]=x.launch[kl];
lw.wallPlay=true;cw.launch=lw;
return cw;
}
if(!x||x.missOutcome!=='lbw')return null;
var c2={};for(var k in x)if(has(x,k))c2[k]=x[k];
c2.missOutcome='pad_not_out';c2.gullyNoLbw=true;
return c2;
}
if(kind==='retired'||kind==='last_man'){

var nm=String((x&&x.name)||'').toUpperCase(),nx=String((x&&x.next)||'').toUpperCase(),k2=(d.n|0)+((x&&x.runs)|0);
if(kind==='retired'){
d.retired=(d.retired|0)+1;
return{title:G.RETIRE_PLATE.title,sub:fillW(nx?G.RETIRE_PLATE.sub:'{name} {runs}\u00a0NOT\u00a0OUT',{name:nm,runs:(x&&x.runs)|0,next:nx}),
line:fillW(pick(LINES.retire,k2),{name:(x&&x.name)||'He',runs:(x&&x.runs)|0,next:(x&&x.next)||'The next one'})};
}
d.last=1;
return{title:G.LAST_PLATE.title,sub:G.LAST_PLATE.sub,line:fillW(pick(LINES.last,k2),{name:(x&&x.name)||'He'})};
}
if(kind==='play'){
var p=x,ct=info.contact||{};

if(p&&alone(st)&&p.result==='runs'&&(p.runs|0)%2===1&& !(info.hit&&info.hit.boundary)){
var e={};for(var ke in p)if(has(p,ke))e[ke]=p[ke];
e.runs=G.evenRuns(p.runs);e.runTimes=(p.runTimes||[]).slice(0,e.runs);e.ringSingle=false;e.lastManShort=true;
p=e;
var tipToo= !free&&p.fellShort&& !p.dropped&&p.chaser&&p.chaser.index>=0&& !(ct.timing&&ct.timing.grade==='perfect');
if(!tipToo)return p;
}
if(!p||free||p.result!=='runs'|| !p.fellShort||p.dropped|| !p.chaser|| !(p.chaser.index>=0))return null;
if(ct.timing&&ct.timing.grade==='perfect')return null;
var q={};for(var j in p)if(has(p,j))q[j]=p[j];
var at=p.collectT!==null&&p.collectT!==undefined?p.collectT:p.ballEndT;
q.result='caught';q.how='caught';q.oneTip=true;q.runs=0;q.throw=null;q.runTimes=[];
q.catchT=at;q.ballEndT=at;q.endT=at+1.6;
q.catchBy={index:p.chaser.index,id:p.catchBy&&p.catchBy.id||null,label:p.fielderLabel||(p.catchBy&&p.catchBy.label)||null};
q.chaser={};for(var m in p.chaser)if(has(p.chaser,m))q.chaser[m]=p.chaser[m];
q.chaser.action=p.chaser.action==='dive_stop'?'dive_catch':'catch';
q.chaser.arriveT=Math.min(num(q.chaser.arriveT,at),at);
q.boundaryCatch=false;
return q;
}
if(kind==='boundary'){

if(x&& !x.six&&info.hit&&info.hit.boundary&&info.hit.boundary.wall)return{quiet:true,runs:TUNE.wallRuns};
if(!x|| !x.six||free||perfect(info))return null;
var hit=info.hit,gt=gateOf(hit&&(hit.boundary||hit.crowdLanding));
if(gt===null||gt)return null;
var PL=hit&&hit.boundary&&hit.boundary.wall==='tree'?G.TREE_PLATE:G.WALL_PLATE;
return{out:true,text:PL.text,line:PL.line,why:PL.why};
}
if(kind==='ball'){
var br=x;
if(!br)return null;
var pl=info.play||{},n=(d.n=(d.n|0)+1);
var wb=info.hit&&info.hit.boundary;
if(br.boundary===4&&wb&&wb.wall){
var t2={};for(var k2 in br)if(has(br,k2))t2[k2]=br[k2];
t2.runs=TUNE.wallRuns;t2.boundary=null;
d.two=(d.two|0)+1;
if(d.two===1)t2.house={rule:'two',line:pick(LINES.two,n)};
return t2;
}
if(br.boundary===6){
var hb=info.hit&&info.hit.boundary,gt2=gateOf(hb),gate=gt2===true;
if(gt2!==null&& !gate&& !free&& !perfect(info)){
var o={};for(var kk in br)if(has(br,kk))o[kk]=br[kk];
o.runs=0;o.boundary=null;delete o.sixM;o.lofted=true;
o.dismissal={how:'over the wall',fielder:null};
var low=hb&&hb.wall&&TC.Physics&&TC.Physics.lane&&TC.Physics.lane()&&hb.y<TC.Physics.lane().top;
o.house={rule:'wall',line:pick(hb&&hb.wall==='tree'?LINES.tree:low?LINES.wallIn:LINES.wall,n),plate:hb&&hb.wall==='tree'?G.TREE_PLATE:G.WALL_PLATE};
d.wall=(d.wall|0)+1;
return o;
}
if(!gate&& !free&&(d.perfSaid|0)===0){d.perfSaid=1;br.house={rule:'perfect',line:LINES.perfect[0]};return br;}
if(!gate)return null;
d.gate=(d.gate|0)+1;
if((d.gate|0)===1){br.house={rule:'gate',line:pick(LINES.gate,n)};return br;}
return null;
}

if(alone(st)&& !br.boundary&& !br.extrasType&& !br.dismissal&&((br.runs|0)%2===1||pl.lastManShort)){
var ev={};for(var k3 in br)if(has(br,k3))ev[k3]=br[k3];
ev.runs=G.evenRuns(br.runs);
d.even=(d.even|0)+1;
if(d.even===1)ev.house={rule:'even',line:pick(LINES.even,n)};
return ev;
}
if(pl.oneTip&&br.dismissal){d.tip=(d.tip|0)+1;br.house={rule:'tip',line:pick(LINES.tip,n)};return br;}
if(info.contact&&info.contact.gullyNoLbw){d.lbw=(d.lbw|0)+1;br.house={rule:'lbw',line:pick(LINES.lbw,n)};return br;}
if(free&&(d.trialSaid|0)===0){
d.trialSaid=1;
if(br.dismissal||(pl.result==='caught')){d.trial=(d.trial|0)+1;br.house={rule:'trial',line:pick(LINES.trial,n)};return br;}
}
return null;
}
return null;
};

G.finish=function(st,target){
st=st||{};
var need=num(st.target,(target|0)+1),runs=st.runs|0,wk=st.wickets|0;
var left=isFinite(st.oversLimit)?Math.max(0,st.oversLimit*6-(st.balls|0)):0;
var won=runs>=need,tied= !won&&runs===need-1;
var wl=Math.max(0,num(st.wicketsLimit,TUNE.wickets)-wk);
var text=won?'Chased '+need+' with '+left+(left===1?' ball':' balls')+' to spare.':tied?'Level. The lane is shared today.':
'Short by '+(need-1-runs)+(need-1-runs===1?' run.':' runs.');
return{won:won,tied:tied,runs:runs,need:need,wickets:wk,wicketsLeft:wl,ballsLeft:left,margin:won?wl: -(need-1-runs),text:text};
};


var KEY='tonk.gully.v1',IO=null,ST=null;
function io(){
if(IO)return IO;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{if(root.localStorage)return root.localStorage;}catch(e2){}
return null;
}
function blank(){return{v:1,played:0,won:0,streak:0,top:0,gate:0,wall:0,tip:0,best:0,hi:0};}
function store(){
if(ST)return ST;
var s=io(),raw=null,o=blank();
try{raw=s?s.getItem(KEY):null;}catch(e){raw=null;}
if(raw){try{var x=JSON.parse(raw);if(x&&x.v===1)for(var k in o)if(has(x,k)&&typeof x[k]===typeof o[k])o[k]=x[k];}catch(e2){}}
ST=o;
return ST;
}
function save(){var s=io();if(!s|| !ST)return false;try{s.setItem(KEY,JSON.stringify(ST));if(TC.Saves&&TC.Saves.flush)TC.Saves.flush();return true;}catch(e){return false;}}
G.useStorage=function(a){IO=a||null;ST=null;};
G.store=store;


G.record=function(r,d,o){
var S=store(),prevTop=S.top,prevBest=S.best,prevHi=S.hi,own= !(o&&o.invite);
d=d||{};
S.played++;
var hiNew=own&&(r.runs|0)>prevHi;
if(hiNew)S.hi=r.runs|0;
if(r.won){S.won++;S.streak++;if(S.streak>S.top)S.top=S.streak;if(r.margin>S.best)S.best=r.margin;}else S.streak=0;
S.gate+=d.gate|0;S.wall+=d.wall|0;S.tip+=d.tip|0;
save();
var tags=[];
if(hiNew)tags.push({t:'NEW ON THE WALL',k:'lime'});
if(r.won&&S.won===1)tags.push({t:'FIRST WIN IN THE LANE',k:'lime'});
if(r.won&&S.streak>=2)tags.push({t:S.streak+' IN A ROW',k:S.streak>prevTop?'lime':''});
if(r.won&&r.margin>prevBest&&S.won>1)tags.push({t:'BEST WIN: '+r.margin+(r.margin===1?' WICKET':' WICKETS')+' LEFT',k:'lime'});
if((d.gate|0)>=2)tags.push({t:d.gate+' THROUGH THE GATE',k:'amber'});
if((d.wall|0)>0)tags.push({t:d.wall===1?'ONE BALL OVER THE WALL':d.wall+' BALLS OVER THE WALL',k:''});
var hook=r.won?'Win the next one for '+(S.streak+1)+' in a row.':(d.wall|0)>0?'Keep it on the ground. Or hit it through the gate.':'Same lane, same rules. Go again.';
return{rec:clone(S),tags:tags,hook:hook,wall:hiNew};
};
G.view=function(){return clone(store());};

G.wallLines=function(){
var S=store(),out=[];
if((S.hi|0)>0)out.push('TOP SCORE: '+S.hi);
if((S.gate|0)>0)out.push('GATE SIXES: '+S.gate);
return out;
};






G.ballTex=function(kind){
if(typeof document==='undefined')return null;
var W=256,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;
var g=cv.getContext('2d'),i;
var tape=kind==='tape'||kind==='tapeB',col=kind==='tapeB'?'#1E2024':'#C9232E',hi=kind==='tapeB'?'rgba(255,255,255,0.16)':'rgba(255,220,220,0.22)';
g.fillStyle='#D4E33F';g.fillRect(0,0,W,H);
for(i=0;i<1400;i++){g.fillStyle=i%2?'rgba(255,255,200,0.16)':'rgba(110,130,20,0.14)';g.fillRect(Math.random()*W,Math.random()*H,1.5,1.5);}
g.strokeStyle='#F4F6EC';g.lineWidth=6;g.lineCap='round';
g.beginPath();
for(i=0;i<=W;i+=4){var y=H*0.5+Math.sin(i/W*Math.PI*2)*H*0.3;if(i)g.lineTo(i,y);else g.moveTo(i,y);}
g.stroke();
if(!tape)return cv;
function band(x,y,w,h){
g.fillStyle=col;g.fillRect(x,y,w,h);
g.fillStyle=hi;if(w>h)g.fillRect(x,y+h*0.18,w,h*0.16);else g.fillRect(x+w*0.18,y,w*0.16,h);
g.strokeStyle='rgba(0,0,0,0.25)';g.lineWidth=1;g.strokeRect(x+0.5,y+0.5,w-1,h-1);
}
band(0,H*0.4,W,H*0.2);
band(0,H*0.13,W,H*0.09);band(0,H*0.78,W,H*0.09);
band(W*0.22,0,W*0.08,H);band(W*0.72,0,W*0.08,H);
return cv;
};


G.batCard=function(st){
var out=[];
((st&&st.batters)||[]).forEach(function(b,i){
if(!b|| !(b.balls>0||b.out||b.retired||i===st.strikerIdx||i===st.nonStrikerIdx))return;
out.push({name:b.short||b.name||'',runs:b.runs|0,balls:b.balls|0,out: !!b.out,ret: !!b.retired&& !b.out});
});
return out.slice(0,TUNE.wickets);
};

G.sample=function(){
return{result:{won:true,tied:false,runs:46,need:45,wickets:2,wicketsLeft:1,ballsLeft:5,margin:1,text:'Chased 45 with 5 balls to spare.'},
rec:{tags:[{t:'FIRST WIN IN THE LANE',k:'lime'},{t:'2 THROUGH THE GATE',k:'amber'}],hook:'Win the next one for 2 in a row.',mission:'',
share:{text:'MATCHDAY CRICKET GULLY\nYOUR STREET 46/2 CHASING 45\nWon it.',title:'Matchday Cricket'}},
records:{played:3,won:1,top:1,wall:2},tally:{gate:2,wall:1,tip:1,retired:1},chips:['1','\u2022','6','2','W','2','2','6'],
card:[{name:'PATTLE',runs:22,balls:14,out:false,ret:true},{name:'GROVE',runs:9,balls:8,out:true,ret:false},
{name:'MINTY',runs:17,balls:9,out:true,ret:false},{name:'DUNKLEY',runs:6,balls:1,out:false,ret:false}],
ground:'Rain Tree Lane',side:{me:'YOUR STREET',them:'THE NEXT STREET'},made:44,invite:null,difficultyId:'normal'};
};



if(typeof root.document==='undefined'|| !root.document)return;

var GLUE=null,HUD_KEY='';
function MDs(){return TC.Modes||null;}
function rep(e,w){try{if(GLUE)GLUE.report(e,'gully.'+w);else if(root.console)root.console.warn('[TC.Gully] '+w,e);}catch(x){}}
function teamOf(id){try{return TC.Data&&TC.Data.getTeam?TC.Data.getTeam(id):null;}catch(e){return null;}}
function seedNew(){return((Date.now()^Math.floor(Math.random()*4294967295))>>>0)||1;}


function laneTeam(baseId,name,kit,mine){
var t=teamOf(baseId)||teamOf('WST'),o={};
if(!t)return null;
for(var k in t)if(has(t,k))o[k]=t[k];
o.id=mine?'GLY':'GLX';o.name=name;o.short=name;o.kit=clone(kit);
o.players=(t.players||[]).slice();



var F=TC.HomeFolk,r=GLUE&&GLUE.run?GLUE.run():null,d=r&&r.data;
if(F&&d){
if(mine|| !d.laneAvoid)d.laneAvoid={};
var inv=d.invite,GG=TC.GullyGround,meta=GG&&GG.META?GG.META[d.venue]:null;
o.players=F.lane(o.players,{seed:d.seed,nation:inv&&inv.nation?inv.nation:meta&&meta.country||'IND',pool: !!(inv&&inv.nation),side:mine?'me':'them',avoid:d.laneAvoid});
}
return o;
}
function proRow(pro){
if(!pro|| !pro.name)return null;
var row={name:pro.name,short:pro.short||String(pro.name).split(' ').pop().toUpperCase(),bowl:null,look:clone(pro.look||{}),seed:(pro.seed>>>0)||7};
if(pro.g==='f')row.g='f';
return row;
}


var LOOK={stumps:null,ball:[],tex:null,kind:null,stadium:null};
function stumpsOn(stadium,id){
var SL=TC.StumpLook,HK=TC.HomeKit;
if(!stadium|| !stadium.stumps)return;
try{
if(SL&&SL.SPECS&& !SL.SPECS.gully)SL.SPECS.gully={body:'#D3262E',bands:['#D3262E','#B81E2A'],bail:'#D3262E',bailBand:'#B81E2A',lit:true};

if(HK&&id&&id!=='gully')HK.stumps(stadium,id,{whole:['striker']});
else if(SL&&typeof SL.apply==='function')SL.apply(stadium,'gully');
}catch(e){rep(e,'stumps');}
var sb=stadium.stumps.bowler;
if(!sb||sb.__gully)return;
var m=sb.stumpMesh,base=sb.stumpBase|0,zero=root.THREE?new root.THREE.Matrix4().makeScale(0,0,0):null,w0=sb._write;
if(!m|| !zero||typeof w0!=='function')return;
sb.__gully=w0;
sb._write=function(){w0.apply(this,arguments);try{m.setMatrixAt(base,zero);m.setMatrixAt(base+2,zero);m.instanceMatrix.needsUpdate=true;}catch(e){}};
if(sb.bailMesh)sb.bailMesh.visible=false;
try{sb._write();}catch(e2){rep(e2,'stump.one');}
LOOK.stumps=sb;
}
function stumpsOff(){
var sb=LOOK.stumps;
LOOK.stumps=null;
if(sb&&sb.__gully){sb._write=sb.__gully;delete sb.__gully;if(sb.bailMesh)sb.bailMesh.visible=true;try{sb._write();}catch(e){}}
try{if(LOOK.stadium&&TC.StumpLook&&TC.StumpLook.apply)TC.StumpLook.apply(LOOK.stadium);}catch(e2){}
LOOK.stadium=null;
}
function ballOn(kind){
var THREE=root.THREE,Gm=TC.Game,W=null;
if(!THREE|| !Gm||typeof Gm.world!=='function')return;
try{W=Gm.world();}catch(e){W=null;}
if(!W|| !W.scene)return;
if(!LOOK.tex||LOOK.kind!==kind){
if(LOOK.tex)LOOK.tex.dispose();
var cv=G.ballTex(kind);
LOOK.tex=cv?new THREE.CanvasTexture(cv):null;
if(LOOK.tex)LOOK.tex.encoding=THREE.sRGBEncoding;
LOOK.kind=kind;
}
if(!LOOK.tex)return;
W.scene.traverse(function(o){
if(o.name!=='FX.BallMesh'|| !o.material||o.material.map===LOOK.tex)return;
var mt=o.material;
LOOK.ball.push({m:mt,map:mt.map,em:mt.emissive.getHex(),sp:mt.specular.getHex(),sh:mt.shininess});
mt.map=LOOK.tex;mt.emissive.setHex(0x1a1e04);mt.specular.setHex(0x202020);mt.shininess=8;mt.needsUpdate=true;
});
}
function ballOff(){
LOOK.ball.forEach(function(b){try{b.m.map=b.map;b.m.emissive.setHex(b.em);b.m.specular.setHex(b.sp);b.m.shininess=b.sh;b.m.needsUpdate=true;}catch(e){}});
LOOK.ball=[];
}
function lookOff(){
ballOff();stumpsOff();
try{if(TC.GullyGround&&TC.GullyGround.chalkOff)TC.GullyGround.chalkOff();}catch(eC){}
try{if(TC.GullyGround)TC.GullyGround.off();}catch(e){}
}


var FLOW={
start:function(run,opts){
var s=run.setup,seed=seedNew(),GG=TC.GullyGround;
var qg= !root.TC_RELEASE&&TC.Params?TC.Params.gullyGround:null;
var inv=opts&&opts.invite||null;

var venue=GG?(qg&&GG.isGully(qg)?qg:inv&&inv.ground&&GG.isGully(inv.ground)?inv.ground:s.ground&&GG.isGully(s.ground)?s.ground:GG.pick(seed>>>3)):s.venue;
var made=G.target(s.difficultyId,seed),side=G.sideFor(seed>>>5);
if(inv&&inv.side)side={me:inv.side.me,them:inv.side.them};
run.data={seed:seed,venue:venue,made:made,side:side,d:{},invite:inv,ball:venue==='gully-lane'?'tapeB':'tape',
chalk:inv?(inv.chalk||[]).slice(0,3):G.wallLines()};
var meta=GG&&GG.META[venue],dn=GLUE.diffName(s.difficultyId);


var cw=G.cardWords(meta,inv),lines=cw.lines;


GLUE.intro({mode:'gully',eyebrow:(inv?inv.eyebrow:'GULLY')+' · DIFFICULTY:\u00a0'+dn,
title:inv?inv.title:'GULLY',big:(made+1)+' TO WIN',sub:side.them+' MADE '+made+' · '+TUNE.overs+'\u00a0OVERS · '+TUNE.wickets+'\u00a0BATTERS',
lines:lines,more:{label:'MORE HOUSE RULES',lines:cw.more},cta:'TO THE LANE'},function(){FLOW.play(run);});
},
play:function(run){
var s=run.setup,d=run.data,GG=TC.GullyGround,C=TC.Config||{};
if(GG)GG.on(d.venue);
var D=C.DIFFICULTY&&C.DIFFICULTY[s.difficultyId]||{};
var me=laneTeam(s.team,d.side.me,G.KITS.me,true),them=laneTeam(s.opponent,d.side.them,G.KITS.them,false);
var pr=d.invite&&d.invite.pro?proRow(d.invite.pro):null;
if(me&&pr){me.players=[pr].concat(me.players.slice(0,10));me.captain=0;}


var HK=TC.HomeKit,inv0=d.invite;
d.kit=HK?HK.round('gully',d.seed,{sa:inv0?d.venue==='gully-lane':undefined,venue:d.venue}):null;
if(d.kit){
if(me)me.players=HK.dress(me.players,d.kit,function(p,i){return{role:i===0&&pr?'me':'field',key:(p.name||'')+'|me|'+i};});
if(them)them.players=HK.dress(them.players,d.kit,function(p,i){return{role:'field',key:(p.name||'')+'|them|'+i};});
}


var match={overs:TUNE.overs,wickets:TUNE.wickets,target:d.made+1,onFireEnabled:false,drs:false,retireAt:TUNE.retireAt,lastManAlone:true};
if(me)match.battingTeam=me;
if(them)match.bowlingTeam=them;
d.d={};
GLUE.launch({mode:'chase',team:s.team,opponent:s.opponent,venue:d.venue,difficulty:s.difficultyId,seed:d.seed,target:d.made+1,
match:match,marker: !!D.pitchMarker,sim:false,restartLabel:'START AGAIN',time:'day',

lane:GG&&GG.LANE?GG.LANE[d.venue]||null:null,field:G.field,ceremony:false,
setup:function(st){if(st&& !st.pickedUp)st.freeHit=true;},
rule:function(kind,x,info){var r=GLUE.run();return r&&r.id==='gully'?G.rule(kind,x,info,r.data.d):null;}});
},
onStart:function(){
var r=GLUE.run(),Gm=TC.Game,W=null;
if(!r|| !r.data)return;
try{W=Gm&&Gm.world?Gm.world():null;}catch(e){W=null;}
var stad=(W&&W.stadium)||(TC.Stadium&&TC.Stadium.live?TC.Stadium.live():null);
LOOK.stadium=stad;
try{if(stad&&stad.setBall)stad.setBall('red');}catch(e1){}
stumpsOn(stad,r.data.kit&&r.data.kit.props?r.data.kit.props.stumps:null);

try{if(TC.GullyGround&&TC.GullyGround.chalk&&W&&W.scene)TC.GullyGround.chalk(W.scene,r.data.chalk);}catch(eC){rep(eC,'chalk');}


if(!r.data.ruled){r.data.ruled=true;try{if(TC.UI&&TC.UI.toast)TC.UI.toast(G.RULES_TOAST,4200);}catch(e2){}}
ballOn(r.data.ball);
},
onBall:function(){var r=GLUE.run();if(r&&r.data)ballOn(r.data.ball);},
hud:function(){
var r=GLUE.run(),d=r&&r.data?r.data.d:{};
if(r&&r.live&&r.live.st&&r.live.st.freeHit)return null;



var lone= !!(r&&r.live&&r.live.st&&G.alone(r.live.st));
return{title:'GULLY',items:[{k:'GATE',v:'SIX'},{k:'OVER A WALL',v:(d.wall|0)?'OUT ×'+d.wall:'OUT'},
lone?{k:'LAST MAN',v:'EVEN RUNS'}:{k:'RETIRE',v:'AT '+TUNE.retireAt}]};
},
onResult:function(info){
var run=GLUE.run(),d=run.data,st=info.match||{};
var r=G.finish(st,d.made),rec=G.record(r,d.d,{invite: !!d.invite});

var b0=st.batters&&st.batters[0],me=b0?{runs:b0.runs|0,balls:b0.balls|0,out: !!b0.out}:null;
var mission=GLUE.daily({kind:'quick',gully:true,won: !!r.won,sixes:(st.stats&&st.stats.sixes)|0,fours:(st.stats&&st.stats.fours)|0,runs:r.runs},true);
var GG=TC.GullyGround,meta=GG&&GG.META[d.venue],inv=null;
if(d.invite&&TC.GullyInvite&&typeof TC.GullyInvite.result==='function'){try{inv=TC.GullyInvite.result(d.invite,r,d.d,me);}catch(e){rep(e,'invite');}}
if(inv&&inv.wall)rec.tags.unshift({t:'NEW ON THE WALL',k:'lime'});
var chips=MDs()&&MDs().overChips?MDs().overChips(st):[];
var card=G.batCard(st);
var share=GLUE.recShare(['MATCHDAY CRICKET GULLY · '+(meta?String(meta.name).toUpperCase():'THE LANE'),
d.side.me+' '+r.runs+'/'+r.wickets+' CHASING '+r.need,r.won?'Won it. '+((d.d.gate|0)?'Through the gate '+(d.d.gate===1?'once.':d.d.gate+' times.'):'Kept it on the ground.'):(d.d.wall|0)?'Lost a ball over the wall. Your turn.':'Lost it. Your turn.']);
GLUE.ui('show','gully_result',{result:r,rec:{tags:rec.tags,hook:rec.hook,mission:mission||'',share:share},records:rec.rec,tally:clone(d.d),
chips:chips,card:card,ground:meta?meta.name:'',venue:d.venue,side:d.side,made:d.made,invite:inv,difficultyId:run.setup.difficultyId});
return true;
},
leave:function(){lookOff();},
restart:function(){var r=GLUE.run();GLUE.start('gully',r.setup,{skipIntro:true,invite:r.opts&&r.opts.invite,from:r.opts&&r.opts.from});}
};
G._flow=FLOW;
G._look=LOOK;


G.hubRow=function(kit){
var S=store(),m=MDs();
if(!kit|| !m)return null;
var line=S.played?'WON '+S.won+' OF '+S.played+' · Street rules. The gate is six.':'Street rules, a tennis ball, six overs. The gate is six.';
return kit.tap(kit.h('button','md-row md-row--gully',{type:'button','data-fid':'md-gully','aria-label':'Gully. '+line},[
kit.h('span','md-row-ic',null,kit.svg('bat')),
kit.h('span','md-row-txt',null,[kit.h('span','md-row-t',{text:'GULLY'}),kit.h('span','md-row-l',{text:line})]),
kit.svg('next','md-row-chev')
]),function(){m.start('gully');});
};


function resultScreen(d,K){
var r=d.result,m=MDs(),won=r.won,h=K.h,t=d.tally||{},R=d.records||{};
var moments=[];
if(t.gate)moments.push({k:'THROUGH THE GATE',v:t.gate});
if(t.wall)moments.push({k:'OVER THE WALL',v:t.wall});
if(t.tip)moments.push({k:'ONE TIP',v:t.tip});
if(t.lbw)moments.push({k:'NOT LBW',v:t.lbw});
if(t.retired)moments.push({k:'RETIRED AT 20',v:t.retired});
var body=[h('div','md-res-banner md-res-banner--'+(won?'won':r.tied?'tie':'lost'),null,[h('b',null,{text:won?'YOU WIN':r.tied?'TIED':'THEY WIN'}),h('span',null,{text:r.text})])];
if(d.invite&&d.invite.lines)body.push(h('div','md-gully-inv',null,d.invite.lines.map(function(x,i){return h(i?'p':'b',i?'md-tip':'md-gully-inv-h',{text:x});})));

if(d.invite&&d.invite.more&&TC.GullyInvite&&typeof TC.GullyInvite.moreEl==='function'){var more=null;try{more=TC.GullyInvite.moreEl(d.invite,K,d.venue);}catch(eM){rep(eM,'more');}if(more)body.push(more);}
body.push(d.chips&&d.chips.length?h('div','md-round md-round--over',null,[h('span','md-round-k',{text:String(d.side.me).toUpperCase()}),h('div','md-round-side',null,[K.chipRow(d.chips)])]):null);
body=body.concat(K.recEls(d.rec));
body.push(K.statGrid([{k:'TO WIN',v:r.need},{k:'SCORED',v:r.runs+'/'+r.wickets},{k:'BALLS LEFT',v:r.ballsLeft}]));

if(d.card&&d.card.length)body.push(h('div','md-gully-card',{role:'group','aria-label':'The batters'},[h('h4','md-board-h',{text:'THE BATTERS'}),
h('ol','md-gully-bats',null,d.card.map(function(b){
return h('li',null,null,[h('span','md-gully-bn',{text:String(b.name).toUpperCase()}),b.ret?h('span','md-gully-ret',{text:'RETIRED'}):null,
h('b','num',{text:b.runs+(b.out?'':'*')+' ('+b.balls+')'})]);
}))]));
if(moments.length)body.push(h('div','md-gully-rules',{role:'group','aria-label':'House rules this round'},[h('h4','md-board-h',{text:'HOUSE RULES THIS ROUND'}),
K.statGrid(moments)]));
body.push(K.statGrid([{k:'WON',v:(R.won|0)+' OF '+(R.played|0)},{k:'BEST RUN',v:R.top>0?String(R.top):'\u2013',hot:R.top>=3},{k:'BALLS FETCHED',v:R.wall|0}]));
body.push(K.shareCardEl('MATCHDAY CRICKET GULLY',(d.side.me+' '+r.runs+'/'+r.wickets),d.ground?String(d.ground).toUpperCase():''));

var again=d.invite?{label:'TO THE CAREER',fn:function(){m.menu();}}:{label:'AGAIN',fn:function(){m.again();}};
return K.panel('GULLY',function(){m.menu();},body,K.resultFoot(again,[K.recShareBtn(d.rec),K.hlBtn()]),
{eyebrow:'RESULT'+(d.ground?' · '+String(d.ground).toUpperCase():''),footRow:true,cls:'md-panel--result md-panel--gully'});
}
G._resultScreen=resultScreen;

var SCREEN_ON=false;
function install(){
var m=MDs(),U2=TC.ModesUI;
if(!SCREEN_ON&&U2&&typeof U2.addScreen==='function')SCREEN_ON=U2.addScreen('gully_result',resultScreen,G.sample)||SCREEN_ON;
if(!m||typeof m.addMode!=='function'||GLUE)return!!GLUE&&SCREEN_ON;



GLUE=m.addMode({id:'gully',group:'party',name:'GULLY',short:'GULLY',tag:'Street rules. The gate is six. Over the wall is out.',icon:'bat',
line:function(){return SIDES[0].me+' V '+SIDES[0].them;}},
function(q){return{difficultyId:q.difficultyId,team:q.team,opponent:q.opponent,venue:q.venue,ground:null};},FLOW);
return!!GLUE&&SCREEN_ON;
}
G.install=install;
if(!install()&&root.addEventListener)root.addEventListener('DOMContentLoaded',install);
})(typeof window!=='undefined'?window:globalThis);
