













































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var NEED=3;






var LIMITS=[
{id:'pace',name:'MAX PACE',min:30,max:1000,step:1,nudge:5,big:50,def:145,unit:'kmh',line:'The fastest the quicks can bowl.',
limit:'The slowest balls are bowled just fast enough to reach the batter: 30 to 50 km/h at normal gravity.'},
{id:'swing',name:'MAX SWING',min:0,max:20,step:0.1,nudge:0.5,big:2,def:1,unit:'x',line:'How far it bends in the air.',
limit:'Past ×20 the ball would bend off the pitch.'},
{id:'seam',name:'MAX SEAM',min:0,max:30,step:0.1,nudge:0.5,big:2,def:1,unit:'x',line:'How far it moves off the seam.',
limit:'At ×30 it pitches off the edge of the pitch and seams back at the stumps.'},
{id:'turn',name:'MAX TURN',min:0,max:90,step:1,nudge:1,big:5,def:0,unit:'deg',line:'How far a spinner turns it off the pitch.',
limit:'A ball turns at most about 80°, so it still comes back at the stumps. Higher numbers make more of the balls turn that far.'},
{id:'bounce',name:'BOUNCE',min:50,max:500,step:1,nudge:5,big:25,def:100,unit:'pct',line:'How high it gets up off the pitch.',
limit:'Under 50% a spinner\'s ball stops rolling before it reaches the batter. At 500% a good length goes over his head.'},
{id:'power',name:'SHOT POWER',min:10,max:1000,step:1,nudge:10,big:50,def:100,unit:'pct',line:'How hard your shots come off the bat.'},
{id:'gravity',name:'GRAVITY',min:10,max:300,step:1,nudge:5,big:25,def:100,unit:'pct',line:'Low gravity: the ball hangs up there.',
limit:'Under 10% a hit would never come down.'},
{id:'air',name:'AIR',min:0,max:300,step:1,nudge:10,big:50,def:100,unit:'pct',line:'Thin air: the ball flies further.'},
{id:'ball',name:'BALL SIZE',min:100,max:500,step:1,nudge:10,big:50,def:100,unit:'pct',line:'A bigger ball. Easier to hit, and to hit the stumps.'},
{id:'bat',name:'BAT SIZE',min:50,max:400,step:1,nudge:10,big:50,def:100,unit:'pct',line:'A bigger bat. At 300% it is the size of a door.',
limit:'Under 100% the bat is smaller: harder to time, more edges.'},




{id:'keepers',name:'EVERY FIELDER A KEEPER',min:0,max:1,step:1,def:0,unit:'on',line:'Keeping gloves on all of them: nearly every catch sticks.'},
{id:'umpire',name:'THE UMPIRE',min: -1,max:1,step:1,def:0,unit:'ump',line:'ALWAYS OUT gives every lbw shout. NEVER OUT gives none.'},
{id:'held',name:'CATCHES HELD',min:0,max:200,step:1,nudge:5,big:25,def:100,unit:'pct',line:'How many of your catches the fielders hold. At 0% they drop every one.',
limit:'Over 100% they hold more of them, but never more than 97 in 100.'},
{id:'fielders',name:'FIELDERS\' SPEED',min:20,max:200,step:1,nudge:5,big:25,def:100,unit:'pct',line:'How fast the fielders run after your shots.'},
{id:'outfield',name:'OUTFIELD SPEED',min:10,max:1000,step:1,nudge:10,big:50,def:100,unit:'pct',line:'How far your shots run along the grass.'},
{id:'sticky',name:'STICKY GLOVES',min:25,max:500,step:1,nudge:10,big:50,def:100,unit:'pct',line:'More time to hold a catch when you field.',
limit:'Under 100% you get less time than normal.'},
{id:'wides',name:'WIDES AND NO-BALLS',min:0,max:1700,step:1,nudge:10,big:100,def:100,unit:'pct',line:'How often the bowlers give away extras. 0% is none at all.',
limit:'At 1700% half the balls are wides, the most there can be.'},




{id:'wkt',name:'WICKET CHANCE',min:0,max:1000,step:1,nudge:10,big:50,def:100,unit:'pct',line:'How often your bowling takes a wicket.'},
{id:'mywkt',name:'YOUR WICKET CHANCE',min:0,max:1000,step:1,nudge:10,big:50,def:100,unit:'pct',line:'How often you get out when you bat. At 0% you can\'t.'},
{id:'edge',name:'EDGE CHANCE',min:0,max:1000,step:1,nudge:10,big:50,def:100,unit:'pct',line:'How often the ball finds the edge of the bat.'},
{id:'runout',name:'RUN-OUT CHANCE',min:0,max:1000,step:1,nudge:10,big:50,def:100,unit:'pct',line:'How often a tight run ends in a run out.'},
{id:'bound',name:'BOUNDARY CHANCE',min:0,max:1000,step:1,nudge:10,big:50,def:100,unit:'pct',line:'How often your good shots beat the fielders to the rope.'},
{id:'aggro',name:'AI BATTERS\' AGGRESSION',min:0,max:400,step:1,nudge:10,big:50,def:100,unit:'pct',line:'How hard the batters swing at your bowling.',
limit:'From about 300% every batter is already swinging as hard as he can.'},
{id:'scorer',name:'THE GENEROUS SCORER',min:0,max:1,step:1,def:0,unit:'on',line:'Every four goes in the book as 8, every six as 12.'},


{id:'perfect',name:'PERFECT TIMING',min:25,max:300,step:1,nudge:5,big:25,def:100,unit:'pct',line:'A wider PERFECT window: easier to time your shots.',
limit:'PERFECT is never wider than GOOD: about 200% already reaches it. Under 100% it is narrower.'}
];
var BY={};
LIMITS.forEach(function(L){BY[L.id]=L;});










var WHO=['me','all'];
var SCOPE={pace:'side',swing:'side',seam:'side',turn:'side',bounce:'side',wkt:'side',aggro:'side',
power:'side',perfect:'side',bat:'side',mywkt:'side',bound:'side',outfield:'side',held:'side',fielders:'side',
wides:'world',edge:'world',scorer:'world',keepers:'world',runout:'world',gravity:'world',air:'world',ball:'world',umpire:'world',
sticky:'you'};

var GROUPS=[
{id:'bowl',name:'BOWLING',ids:['pace','swing','seam','turn','bounce','wkt','aggro','wides']},
{id:'bat',name:'BATTING',ids:['power','perfect','bat','mywkt','bound','outfield','edge','scorer']},
{id:'field',name:'FIELDING',ids:['held','fielders','keepers','sticky','runout']},
{id:'world',name:'THE WORLD',ids:['gravity','air','ball','umpire']}
];



var LEVELS={
pace:[[100,'GENTLE','Up to 100 km/h: club pace.'],[145,'NORMAL','The bowlers\' own pace.'],
[160,'QUICK','Up to 160 km/h, about the fastest ball ever bowled.'],[200,'FREAK','Up to 200 km/h, faster than any ball ever bowled.'],
[250,'ABSURD','Up to 250 km/h. Even an edge can fly for six.']],
swing:[[1,'NORMAL','The swing the bowlers get now.'],[2,'BIG','Twice the swing in the air.'],
[4,'BANANA','Four times the swing. It bends like a banana.'],[6,'SILLY','Six times the swing. CUSTOM goes up to ×20.']],
seam:[[1,'NORMAL','The movement off the seam as it is now.'],[2,'BIG','Twice the movement off the seam.'],
[4,'NASTY','Four times the movement off the seam.'],[6,'SILLY','Six times the movement off the seam. CUSTOM goes up to ×30.']],
turn:[[0,'NORMAL','Spinners turn it the normal amount.'],[30,'BIG TURN','A spinner\'s ball turns up to 30 degrees.'],
[60,'RIDICULOUS','Up to 60 degrees of turn.'],[90,'SQUARE','Up to 90 degrees: it turns square and still comes back at the stumps.']],
bounce:[[50,'DEAD','Half the bounce: the ball keeps low.'],[100,'NORMAL','The pitch\'s own bounce.'],


[150,'STEEP','A good length comes through at hip height.'],[200,'HIGH','A good length comes through at the ribs.'],
[250,'SKY HIGH','A good length climbs to chest height. CUSTOM goes up to 500%.']],
wkt:[[0,'NONE','The bowling never takes a wicket.'],[50,'HALF','Half as many wickets.'],[100,'NORMAL','Wickets fall as normal.'],
[200,'DOUBLE','Twice as many wickets.'],[500,'×5','Five times as many wickets.']],
aggro:[[0,'DEFEND','The batters barely swing at the bowling.'],[50,'CAREFUL','The batters play safer.'],[100,'NORMAL','The batters play as normal.'],
[200,'WILD','The batters swing hard at most balls.'],[300,'SLOG','The batters swing hard at every ball.']],
wides:[[0,'NONE','No wides or no-balls at all.'],[100,'NORMAL','Wides and no-balls as normal.'],
[300,'MANY','Three times the wides and no-balls.'],[1000,'LOTS','Ten times the wides and no-balls.']],
power:[[50,'WEAK','Shots come off the bat at half speed.'],[100,'NORMAL','Shots come off the bat as normal.'],
[150,'STRONG','Shots come off the bat 50% harder.'],[200,'HUGE','Shots come off the bat twice as hard.'],
[300,'SILLY','Three times as hard. Even an edge can go for six.']],
perfect:[[100,'NORMAL','The PERFECT timing window as normal.'],[150,'WIDER','A PERFECT window half as wide again.'],
[200,'DOUBLE','Twice the PERFECT window.'],[300,'TRIPLE','Three times the PERFECT window (never wider than GOOD).']],
bat:[[100,'NORMAL','A normal bat.'],[150,'WIDE','A wider bat: easier to time, fewer edges.'],
[200,'PLANK','Twice the size: easier still to time.'],[300,'DOOR','Three times the size. It is about as big as a door.']],
mywkt:[[0,'NOT OUT','You can\'t get out.'],[50,'HALF','You get out half as often.'],[100,'NORMAL','You get out as often as normal.'],
[200,'DOUBLE','You get out twice as often.'],[500,'×5','You get out five times as often.']],
bound:[[0,'NONE','The fielders stop your good shots before the rope.'],[50,'HALF','The fielders save more of your boundaries.'],
[100,'NORMAL','Boundaries as normal.'],[200,'DOUBLE','Your good shots beat the fielders to the rope more often.'],
[300,'TRIPLE','Your good shots nearly always reach the rope.']],
outfield:[[50,'SLOW','A slow outfield: the ball stops quickly.'],[100,'NORMAL','The outfield as normal.'],
[150,'FAST','A fast outfield: the ball runs further.'],[300,'ICE','Three times as fast. A push can run to the rope.']],
edge:[[0,'NONE','The ball never finds the edge.'],[50,'HALF','Half the edges.'],[100,'NORMAL','Edges as normal.'],
[200,'DOUBLE','Twice the edges.'],[300,'TRIPLE','Three times the edges.']],
scorer:[[0,'OFF','Fours and sixes count as normal.'],[1,'ON','Every four counts as 8, every six as 12.']],
held:[[0,'DROP ALL','The fielders drop every catch you give them.'],[50,'HALF','The fielders drop half the catches you give them.'],
[100,'NORMAL','The fielders hold catches as normal.']],
fielders:[[25,'WALK','The fielders walk after the ball.'],[50,'JOG','The fielders jog after the ball.'],
[100,'NORMAL','The fielders run as normal.'],[150,'SPRINT','The fielders run 50% faster.']],
keepers:[[0,'OFF','Normal fielders.'],[1,'ON','Every fielder wears keeping gloves: nearly every catch sticks.']],
sticky:[[100,'NORMAL','Your catching window as normal.'],[200,'STICKY','Twice the time to hold a catch when you field.'],
[300,'GLUE','Three times the time to hold a catch.']],
runout:[[0,'NONE','No run outs at all.'],[50,'HALF','Half as many run outs.'],[100,'NORMAL','Run outs as normal.'],
[200,'DOUBLE','Twice as many run outs.'],[300,'TRIPLE','Three times as many run outs.']],
gravity:[[15,'MOON','Moon gravity: the ball hangs in the air for ages.'],[50,'LOW','Half gravity: the ball stays up longer and goes further.'],
[100,'NORMAL','Normal gravity.'],[200,'HEAVY','Double gravity: the ball drops fast and big hits land short.']],
air:[[0,'NONE','No air at all: nothing slows the ball down.'],[50,'THIN','Thin air: the ball flies further.'],
[100,'NORMAL','Normal air.'],[200,'THICK','Thick air: the ball slows down sooner and lands shorter.']],
ball:[[100,'NORMAL','A normal ball.'],[150,'BIG','One and a half times the size. Easier to hit.'],
[300,'FOOTBALL','Three times the size, about a football. Easier to hit, and easier to hit the stumps with.'],
[400,'HUGE','Four times the size. CUSTOM goes up to 500%.']],
umpire:[[-1,'NEVER OUT','No lbw is ever given.'],[0,'NORMAL','The umpire gives lbws as normal.'],[1,'ALWAYS OUT','Every ball that hits the pad is out lbw.']]
};


function levels(id){
var L=BY[id];
if(!L)return[];
var src=LEVELS[id]||[],out=[],seen={};
function add(v,name,say){
v=Math.round(Math.max(L.min,Math.min(L.max,v))*100)/100;
if(seen[v])return;
seen[v]=true;
out.push({v:v,name:name,say:say,def:v===L.def});
}
src.forEach(function(x){if(x[0]>=L.min&&x[0]<=L.max)add(x[0],x[1],x[2]);});
if(!seen[L.def])add(L.def,'NORMAL',L.line);
out.sort(function(a,b){return a.v-b.v;});
return out;
}






function custom(id){
var L=BY[id];
if(!L||L.unit==='on'||L.unit==='ump'|| !L.nudge)return null;
return{min:L.min,max:L.max,step:L.step,nudge:L.nudge,big:L.big||L.nudge,dp:L.step<1?1:0,
unit:L.unit==='kmh'?'KM/H':L.unit==='deg'?'°':L.unit==='x'?'×':'%',pre:L.unit==='x',limit:L.limit||null};
}

function keepVal(id,v){
var L=BY[id];
if(!L)return v;
v=Math.max(L.min,Math.min(L.max,num(v,L.def)));
v=Math.round(v/L.step)*L.step;
return Math.round(v*100)/100;
}

function numText(id,v){
var c=custom(id);
v=keepVal(id,v);
return c&&c.dp?String(Math.round(v*10)/10):String(Math.round(v));
}


function parse(id,text){
var L=BY[id];
if(!L)return{ok:false,v:null,clamped:null};
var t=String(text===undefined||text===null?'':text).replace(/,/g,'.').replace(/[^0-9.\-]/g,'');
var m= /^-?\d*\.?\d+|^-?\d+\.?/.exec(t);
var raw=m?parseFloat(m[0]):NaN;
if(!isFinite(raw))return{ok:false,v:null,clamped:null};
var v=keepVal(id,raw);
return{ok:true,v:v,clamped:raw<L.min?'min':raw>L.max?'max':null};
}

function stepVal(id,v,dir,big){
var c=custom(id);
if(!c)return v;
var n=big?c.big:c.nudge,q=keepVal(id,v)/n,k=dir>0?Math.floor(q+1e-6)+1:Math.ceil(q-1e-6)-1;
return keepVal(id,k*n);
}

function levelOf(id,v){
var ls=levels(id);
for(var i=0;i<ls.length;i++)if(ls[i].v===v)return ls[i];
return null;
}
function whoOk(w){return w==='all'?'all':'me';}

function whoOf(p){return p&&isObj(p.cheat)&&p.cheat.who==='all'?'all':'me';}

var SETUP='me';
function setupWho(w){if(w!==undefined)SETUP=whoOk(w);return SETUP;}

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function defaults(){var o={};LIMITS.forEach(function(L){o[L.id]=L.def;});return o;}

function normalize(lim){
var o={};
lim=isObj(lim)?lim:{};
LIMITS.forEach(function(L){
var v=num(lim[L.id],L.def);
v=Math.max(L.min,Math.min(L.max,v));
v=Math.round(v/L.step)*L.step;
o[L.id]=Math.round(v*100)/100;
});
return o;
}
function isCheat(p){return!!(p&&isObj(p.cheat));}
function counts(p){return!isCheat(p);}
function isDefault(lim){var n=normalize(lim);return LIMITS.every(function(L){return n[L.id]===L.def;});}

function rulesOf(x,who){
var lim=null,w=who==='me'||who==='all'?who:null;
if(isObj(x)&&isObj(x.cheat)){lim=x.cheat.lim;if(!w)w=whoOf(x);}
else if(isObj(x)&& !x.kind&&LIMITS.some(function(L){return x[L.id]!==undefined;}))lim=x;
if(!lim)return null;
var n=normalize(lim);
var r=rulesFrom(n);
if(w)r.who=w;
return r;
}
function rulesFrom(n){
return{pace:n.pace/145,swing:n.swing,seam:n.seam,turn:n.turn,bounce:n.bounce/100,power:n.power/100,
gravity:n.gravity/100,air:n.air/100,ball:n.ball/100,bat:n.bat/100,kmh:n.pace,
keepers:n.keepers,umpire:n.umpire,
held:n.held/100,fielders:n.fielders/100,outfield:n.outfield/100,sticky:n.sticky/100,wides:n.wides/100,
wkt:n.wkt/100,mywkt:n.mywkt/100,edge:n.edge/100,runout:n.runout/100,bound:n.bound/100,
aggro:n.aggro/100,scorer:n.scorer,perfect:n.perfect/100};
}
function label(id,v){
var L=BY[id];
if(!L)return'';
v=num(v,L.def);
if(id==='turn'&&v===0)return'NORMAL';
if(v===L.def)return'NORMAL';
if(L.unit==='on')return'ON';
if(L.unit==='ump')return v>0?'ALWAYS OUT':'NEVER OUT';
if(L.unit==='kmh')return v+' KM/H';
if(L.unit==='deg')return v+'°';
if(L.unit==='x')return'×'+(Math.round(v*10)/10);
if(id==='gravity'&&v===15)return'MOON';
return v+'%';
}

function summary(lim){
var n=normalize(lim),out=[];
LIMITS.forEach(function(L){if(n[L.id]!==L.def)out.push(L.name.replace(/^MAX /,'')+' '+label(L.id,n[L.id]));});
return out.join(' · ');
}


function player(){try{var F=TC.ProFlow;return F&&typeof F.player==='function'?F.player():null;}catch(e){return null;}}
function active(){return isCheat(player());}

function blocks(ev){
if(!ev|| !active())return false;
if(ev.full==='pro')return true;
if(ev.mode==='nets'){try{var M=TC.Modes,c=M&&typeof M.current==='function'?M.current():null;return!!(c&&c.pro);}catch(e){return false;}}
return false;
}






var KEY='tonk.cheat.v1',ST=null,REGD=null;
function store(){return TC.Store||null;}
function storage(){
if(ST)return ST;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{return root.localStorage||null;}catch(e2){return null;}
}
function count(){
var s=storage(),o=null;
try{o=s?JSON.parse(s.getItem(KEY)||'null'):null;}catch(e){o=null;}
return isObj(o)?Math.max(0,Math.min(NEED,Math.floor(num(o.n,0)))):0;
}
function setCount(n){var s=storage();try{if(s)s.setItem(KEY,JSON.stringify({v:1,n:Math.max(0,Math.min(NEED,n))}));}catch(e){}}
function register(S){
if(!S||REGD===S||typeof S.placement!=='function')return;
var ok=false;


try{ok=S.placement('cheat',{ready:function(){return count()>=NEED?'full':null;},grant:function(){setCount(count()+1);},
linked:function(){var n=count();return n>=1&&n<NEED;}});}catch(e){ok=false;}
if(ok)REGD=S;
}
register(store());
function gate(){
var S=store();
if(!S)return{ok:false,owned:false,n:0,need:NEED};
register(S);
var owned=false,n=count();
try{owned= !!S.has('full');}catch(e){owned=false;}
return{ok:owned||n>=NEED,owned:owned,n:n,need:NEED};
}

function watch(){
var S=store();
var P=root.Promise;
if(!S||typeof S.watchAd!=='function')return P?P.resolve({rewarded:false,granted:false,why:'none',n:0,ok:false}):null;
register(S);
return S.watchAd('cheat').then(function(r){var g=gate();r=r||{};r.n=g.n;r.ok=g.ok;return r;});
}

function use(){
var g=gate();
if(!g.ok)return false;
if(!g.owned)setCount(0);
return true;
}


function grantCosmetics(){
var C=TC.Coins,out=[];
if(!C||typeof C.grantItem!=='function')return out;
['helmet_cheater','stumps_cheater'].forEach(function(id){try{var r=C.grantItem(id,'cheat');if(r&&r.ok)out.push(id);}catch(e){}});
return out;
}

function stamp(p,lim,who){
if(!isObj(p))return p;


var w=who==='me'||who==='all'?who:isObj(lim)&&(lim.who==='me'||lim.who==='all')?lim.who:isObj(p.cheat)&&p.cheat.who?whoOk(p.cheat.who):SETUP;
SETUP='me';
p.cheat={v:1,lim:normalize(lim||(isObj(p.cheat)?p.cheat.lim:null)||defaults()),who:whoOk(w),at:num(p.createdAt,0)||Date.now()};
grantCosmetics();
return p;
}

function legacyOf(p){
if(!isCheat(p))return undefined;
var o={},lim=isObj(p.cheat.lim)?p.cheat.lim:{},k;
for(k in lim)if(Object.prototype.hasOwnProperty.call(lim,k))o[k]=lim[k];
o.who=whoOf(p);
return o;
}

function arm(p){
var Ph=TC.Physics,r=isCheat(p)?rulesOf(p):null;
if(Ph&&typeof Ph.setRules==='function')Ph.setRules(r);
return r;
}



function batMods(m){
var Ph=TC.Physics,r=Ph&&typeof Ph.rules==='function'?Ph.rules():null;

if(!r|| !(r.perfect>0)||r.perfect===1|| !active())return m;
var o={},k;
if(isObj(m))for(k in m)if(Object.prototype.hasOwnProperty.call(m,k))o[k]=m[k];
o.cheatPerfect=Math.max(0.25,Math.min(3,r.perfect));
return o;
}


function set(p,lim){
if(!isCheat(p))return null;
p.cheat.lim=normalize(lim);
var Ph=TC.Physics,live=Ph&&typeof Ph.rules==='function'?Ph.rules():null;
if(live){arm(p);try{if(TC.Game&&typeof TC.Game.cheatLook==='function')TC.Game.cheatLook();}catch(e0){}}
try{if(TC.Events&&TC.Events.emit)TC.Events.emit('cheat:limits',p.cheat.lim);}catch(e){}
return p.cheat.lim;
}


function setWho(p,who){
if(!isCheat(p))return null;
p.cheat.who=whoOk(who);
var Ph=TC.Physics,live=Ph&&typeof Ph.rules==='function'?Ph.rules():null;
if(live){arm(p);try{if(TC.Game&&typeof TC.Game.cheatLook==='function')TC.Game.cheatLook();}catch(e0){}}
try{if(TC.Events&&TC.Events.emit)TC.Events.emit('cheat:who',p.cheat.who);}catch(e){}
return p.cheat.who;
}

TC.Cheat={
NEED:NEED,LIMITS:LIMITS,chipText:'CHEAT',
NOTE_FAIR:'Cheat careers count for nothing: no achievements, no leaderboards, no records, no daily missions.',
defaults:defaults,normalize:normalize,isDefault:isDefault,isCheat:isCheat,counts:counts,rulesOf:rulesOf,label:label,summary:summary,
active:active,blocks:blocks,batMods:batMods,gate:gate,watch:watch,use:use,stamp:stamp,arm:arm,set:set,grantCosmetics:grantCosmetics,
WHO:WHO,SCOPE:SCOPE,GROUPS:GROUPS,levels:levels,levelOf:levelOf,whoOf:whoOf,setWho:setWho,setupWho:setupWho,legacyOf:legacyOf,
custom:custom,keepVal:keepVal,numText:numText,parse:parse,stepVal:stepVal,
KEY:KEY,_storage:function(s){ST=s||null;}
};
})(typeof window!=='undefined'?window:globalThis);
