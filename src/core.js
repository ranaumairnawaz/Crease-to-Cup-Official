










(function(root){
'use strict';
var TC=root.TC=root.TC||{};


function rc(key,d){var R=TC.Remote;return R&&typeof R.get==='function'?R.get(key,d):d;}
TC.VERSION='1.0.4';
TC.NAME='Matchday Cricket';
TC.CONTACT={
  name:'Rana Umair Nawaz',
  email:'ranaumairnawaz@gmail.com',
  location:'Lahore, Pakistan',
  whatsapp:'+923164851631',
  whatsappUrl:'https://wa.me/923164851631'
};


var PITCH={
STRIKER_STUMPS_Z:10.06,
BOWLER_STUMPS_Z: -10.06,
STRIKER_CREASE_Z:8.84,
BOWLER_CREASE_Z: -8.84,
WIDTH:3.05,
LENGTH_DRAWN:24.0,
RETURN_CREASE_X:1.32,
STUMP_HEIGHT:0.711,
STUMP_SPACING:0.1143,
STUMP_RADIUS:0.019,
WICKET_HALF_WIDTH:0.1143+0.019
};








var PITCH_ROUGH={
zones:[{x:0.62,z:6.95,rx:0.37,rz:1.5},{x: -0.62,z:6.95,rx:0.37,rz:1.5}],
ramp:[0.02,0.5],core:0.5,edge:1.0,
turn:0.3,
bounce:0.3,
up:0.62,
size:[0.08,0.24],
flight:0.6
};

TC.Config={
PITCH:PITCH,
PITCH_ROUGH:PITCH_ROUGH,
GRAVITY:9.81,
BALL_RADIUS:0.036,
BALL_VISUAL_RADIUS:0.058,
CONTACT_Z:8.95,
BOUNDARY_RADIUS:62,
BOARDS_RADIUS:64.5,




RING_RADIUS:27.43,
RING_HALF_LEN:10.06,
GRASS_RADIUS:78,

POS:{
STRIKER:{x: -0.42,z:9.45},
NON_STRIKER:{x: -1.05,z: -9.55},
BOWLER_RELEASE:{x:0.30,z: -9.0},
RUNUP_START_Z:{fast: -27,medium: -22,spin: -14.5},
KEEPER_BACK:{x:0.35,z:13.4},
KEEPER_UP:{x:0.28,z:10.95},
UMPIRE_BOWLER_END:{x: -0.2,z: -12.3},
UMPIRE_SQUARE_LEG:{x: -26,z:9.6},
PAD_ZONE:{xMin: -0.58,xMax: -0.17,yMax:0.8,zMin:9.05,zMax:9.85}
},





TIMING:{PERFECT:35,GOOD:75,OK:120,EDGE:170},
INPUT_OFFSET_MS:0,
















TARGET_LONG:0.08,




















































DIFFICULTY_ORDER:['rookie','easy','normal','hard'],
DIFFICULTY_DEFAULT:'easy',
DIFFICULTY:{
rookie:{label:'Gentle',timingScale:rc('diff_gentle_timing',1.4),speedScale:0.86,targetRate:2.35,fieldRate:2.0,fieldSkill:0.8,pitchMarker:true,safeGood:true,catchWin:rc('diff_gentle_catch',1.4),
bowl:{groove:1.5,line:0.015,noBall:0.4,sigma:1.3,mis:1.5,shoulder:1.4,edge:1.3,catchMul:1.08,fieldSkill:1.05}},
easy:{label:'Tidy',timingScale:rc('diff_tidy_timing',1.05),speedScale:0.95,targetRate:2.7,fieldRate:2.2,fieldSkill:0.98,pitchMarker:true,catchWin:rc('diff_tidy_catch',1.3),
bowl:{groove:1.2,line:0.008,noBall:0.7,sigma:1.1,mis:1.15,shoulder:1.1,edge:1.1,catchMul:1.04,fieldSkill:1.02}},
normal:{label:'Fiery',timingScale:rc('diff_fiery_timing',1.0),speedScale:1.0,targetRate:2.9,fieldRate:2.45,fieldSkill:1.0,pitchMarker:true,catchWin:rc('diff_fiery_catch',1.12),
bowl:{groove:1,line:0,noBall:1,sigma:1,mis:1,shoulder:1,edge:1,catchMul:1,fieldSkill:1}},
hard:{label:'Brutal',timingScale:0.85,speedScale:1.06,targetRate:3.15,fieldRate:2.75,fieldSkill:1.1,pitchMarker:true,catchWin:1,
bowl:{groove:0.8,line: -0.005,noBall:1.25,sigma:0.85,mis:0.8,shoulder:0.8,edge:0.85,catchMul:0.92,fieldSkill:1}}
},



BOWLER_TYPES:{
fast:{label:'FAST',speed:[35.5,40.5],swing:1.6,turn:0.35,runupMs:1650,releaseY:2.25},
medium:{label:'MEDIUM',speed:[30.0,34.0],swing:2.4,turn:0.45,runupMs:1400,releaseY:2.15},
spin:{label:'SPIN',speed:[21.0,24.5],swing:0.4,turn:2.2,runupMs:850,releaseY:2.05}
},



RUNNING:{FIRST_RUN_S:3.0,NEXT_RUN_S:2.6,SAFETY_S:0.3,MAX_RUNS:3},



FIELDER:{SPEED:6.8,ACCEL:7.0,REACTION_S:0.3,REACH:1.0,DIVE_REACH:2.0,CATCH_REACH:1.3,CATCH_DIVE_REACH:2.6,
CATCH_HEIGHT_MAX:2.9,THROW_SPEED:22,GATHER_S:0.45},































FORMATS:{
T20:{
label:'T20',overs:20,
bowling:{length:{yorker:1,full:0.75,good:1.1,short:0.85,bouncer:1},line:{off:1.05,middle:1,leg:0.9},
slower:1.1,wideYorker:0.15},
field:{pp:'attacking',middle:'standard',death:'defensive'},
perfect:0.7,fire:1,loftQ:0.8,sky:0.35,loftLen:{good:0.98},groundPower:0.76,edge:1,catchMul:1.2,
runMul:1.03,miscue:{good:0.2,ok:0.25},
defence:{power:1,fail:1,edge:1},
leave:{gain:0.06,defend:0.04,edge:0.3,decay:0.08},
eye:{timing:0.5,power:1,edge:1,growth:1.15,player:1,rhythmDots:true},





heat:{streak:3,saveP:0.6,twoP:0.3,window:12,minBalls:6,hotSR:120,maxSR:320,
streakBack:2,yorker:1.5,bouncer:0.7,full: -0.5,slower:0.15,wideYorker:0.25,fieldBack:3,squeeze:0.9}
},
ODI:{
label:'ODI',overs:50,
bowling:{length:{yorker:0.9,full:0.7,good:1.2,short:0.85,bouncer:0.9},line:{off:1.1,middle:1,leg:0.85},
slower:1,wideYorker:0.1},
field:{pp:'attacking',middle:'standard',death:'defensive'},
perfect:0.7,fire:1,loftQ:0.78,sky:0.35,loftLen:{good:0.96},groundPower:0.72,edge:1.1,catchMul:1.2,
runMul:1.06,miscue:{good:0.18,ok:0.22},
defence:{power:0.8,fail:0.8,edge:0.8},
leave:{gain:0.06,defend:0.04,edge:0.4,decay:0.06},
eye:{timing:0.5,power:1,edge:1.1,growth:1,player:0.55,rhythmDots:true},

heat:{streak:3,saveP:0.6,twoP:0.3,window:12,minBalls:6,hotSR:110,maxSR:280,
streakBack:2,yorker:1.4,bouncer:0.6,full: -0.5,slower:0.12,wideYorker:0.2,fieldBack:3,squeeze:0.9}
},
TEST:{
label:'Test',overs:Infinity,
bowling:{length:{yorker:0.4,full:0.7,good:1.35,short:0.85,bouncer:0.8},line:{off:1.3,middle:0.95,leg:0.6},
slower:0.5,wideYorker:0},
field:{pp:'test',middle:'test_old',death:'test_old'},
perfect:0.65,fire:1,loftQ:0.8,sky:0.4,loftLen:{good:0.88},groundPower:0.72,edge:1.2,catchMul:1.2,
runMul:1.08,miscue:{good:0.12,ok:0.2},
defence:{power:0.42,fail:0.5,edge:0.55},
leave:{gain:0.08,defend:0.06,edge:0.45,decay:0.05},
eye:{timing:0.5,power:1,edge:1.2,growth:0.8,player:0.45,rhythmDots:false},
heat:{streak:3,saveP:0.6,twoP:0.3,window:18,minBalls:8,hotSR:90,maxSR:200,
streakBack:2,yorker:0.6,bouncer:0.8,full: -0.4,slower:0.04,wideYorker:0,fieldBack:3,squeeze:0.15}
}
},

MODES:{
chase:{label:'Quick Chase',oversOptions:[2,5,10],wicketsFor:{2:3,5:6,10:10}},
superover:{label:'Super Over',overs:1,wickets:2},
nets:{label:'Nets',overs:Infinity,wickets:Infinity}
},




QUALITY:{
low:{pixelRatioMax:1.35,pixelRatioMin:1.0,shadows:false,shadowMapSize:512,crowdDensity:0.35,antialias:true,fxScale:0.55,fps:30},
high:{pixelRatioMax:2.0,pixelRatioMin:1.25,shadows:true,shadowMapSize:2048,crowdDensity:1.0,antialias:true,fxScale:1,fps:60}
},











FOCUS:{
rookie:{charges:3,scale:0.5,max:4},
easy:{charges:3,scale:0.55,max:3},
normal:{charges:2,scale:0.6,max:2},
hard:{charges:1,scale:0.6,max:1},
nets:{charges:Infinity,scale:0.55}
},









PACE:{
relaxed:{deadBall:1.8,bowlerSpeed:0.92,hold:1.4},
standard:{deadBall:1.2,bowlerSpeed:1,hold:1.2},
quick:{deadBall:0.75,bowlerSpeed:1,hold:0.75}
},

STORAGE_KEYS:{settings:'tonk.settings.v1',records:'tonk.records.v1',resume:'tonk.resume.v1'},


DEFAULT_SETTINGS:{

difficulty:'easy',venue:'westville',team:'WST',opponent:'SCX',

overs:2,sound:true,haptics:true,quality:'auto',fps:0,inputOffsetMs:0,pace:'standard',
volume:0.8,crowdVolume:0.6,






loftMode:'toggle',controlSize:'m',controlOpacity:0.85,swapSides:false,leftHanded:false,hapticsStrength:0.7,assist:false,


aimStick:'m',



skipIntros:false,shortCelebrations:false,simSpeed:'3x'
},

SETTING_OPTIONS:{
loftMode:['toggle'],
controlSize:['s','m','l'],
aimStick:['m','l','xl'],
controlOpacity:[0.35,1],
hapticsStrength:[0,1],
quality:['auto','high','medium','low','battery'],
fps:[0,30,60],
skipIntros:[false,true],
shortCelebrations:[false,true],
simSpeed:['2x','3x','4x','instant']
},


COLORS:{
grassLight:'#5DA84A',grassDark:'#4E973E',grassEdge:'#447F37',
pitch:'#D8BE8A',pitchWorn:'#C6A26B',crease:'#F7F4EA',
stump:'#F1E6CC',ball:'#B3121B',seam:'#F2E6C8',
rope:'#F4ECD8',lime:'#C8F03C',ballRed:'#B81E2A',navy:'#14264A',cream:'#F4ECD8',ink:'#0E1210'
}
};








TC.Config.FEATURES={tonkTour:false,soundCompare:true};


var U=TC.Util={};
U.clamp=function(v,a,b){return v<a?a:v>b?b:v;};
U.lerp=function(a,b,t){return a+(b-a)*t;};
U.invLerp=function(a,b,v){return a===b?0:(v-a)/(b-a);};
U.smoothstep=function(a,b,v){var t=U.clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};

U.damp=function(cur,target,lambda,dt){return U.lerp(cur,target,1-Math.exp(-lambda*dt));};
U.easeInCubic=function(t){return t*t*t;};
U.easeOutCubic=function(t){var u=1-t;return 1-u*u*u;};
U.easeInOutCubic=function(t){return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
U.easeOutBack=function(t){var c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
U.deg2rad=function(d){return d*Math.PI/180;};
U.rad2deg=function(r){return r*180/Math.PI;};
U.wrapAngleDeg=function(a){a=((a+180)%360+360)%360-180;return a;};
U.dist2=function(ax,az,bx,bz){var dx=ax-bx,dz=az-bz;return Math.sqrt(dx*dx+dz*dz);};


U.fieldAngleDeg=function(x,z){
var s=TC.Config.POS.STRIKER;
return U.rad2deg(Math.atan2(x-s.x,-(z-s.z)));
};

U.dirFromAngleDeg=function(deg){
var r=U.deg2rad(deg);
return{x:Math.sin(r),z: -Math.cos(r)};
};


function ringR(){var c=TC.Config;return c&&c.RING_RADIUS>0?c.RING_RADIUS:27.43;}
function ringH(){var c=TC.Config;return c&&c.RING_HALF_LEN>=0?c.RING_HALF_LEN:10.06;}

U.ringDist=function(x,z){
var h=ringH(),dz=z>h?z-h:z< -h?z+h:0;
return Math.sqrt(x*x+dz*dz);
};

U.outsideRing=function(x,z,margin){return U.ringDist(x,z)>ringR()+(margin||0);};


U.ringPath=function(n,inset){
var R=Math.max(0.1,ringR()-(inset||0)),H=ringH(),arc=Math.PI*R,P=2*arc+4*H,out=[];
n=Math.max(8,n|0);
for(var i=0;i<n;i++){
var s=i/n*P,a;
if(s<arc){a=s/R;out.push({x:R*Math.cos(a),z:H+R*Math.sin(a)});}
else if(s<arc+2*H)out.push({x: -R,z:H-(s-arc)});
else if(s<2*arc+2*H){a=Math.PI+(s-arc-2*H)/R;out.push({x:R*Math.cos(a),z: -H+R*Math.sin(a)});}
else out.push({x:R,z: -H+(s-2*arc-2*H)});
}
return out;
};


U.ringCanvas=function(c,cx,cy,k){
var R=ringR()*k,H=ringH()*k;
c.beginPath();
c.arc(cx,cy+H,R,0,Math.PI);
c.lineTo(cx-R,cy-H);
c.arc(cx,cy-H,R,Math.PI,Math.PI*2);
c.closePath();
};


U.ringRay=function(ox,oz,dx,dz,at){
var k=typeof at==='number'?at:ringR(),lo=0,hi=400;
for(var i=0;i<48;i++){var mid=(lo+hi)/2;if(U.ringDist(ox+dx*mid,oz+dz*mid)>k)hi=mid;else lo=mid;}
return(lo+hi)/2;
};


U.makeRng=function(seed){
var a=(seed>>>0)||0x9E3779B9;
function rng(){
a|=0;a=a+0x6D2B79F5|0;
var t=Math.imul(a^a>>>15,1|a);
t=t+Math.imul(t^t>>>7,61|t)^t;
return((t^t>>>14)>>>0)/4294967296;
}
rng.range=function(lo,hi){return lo+(hi-lo)*rng();};
rng.int=function(lo,hi){return lo+Math.floor((hi-lo+1)*rng());};
rng.pick=function(arr){return arr[Math.floor(rng()*arr.length)];};
rng.chance=function(p){return rng()<p;};
rng.normal=function(mean,sd){
var u=1-rng(),v=rng();
return(mean||0)+(sd===undefined?1:sd)*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
};
rng.weighted=function(pairs){
var total=0,i;for(i=0;i<pairs.length;i++)total+=pairs[i][1];
var r=rng()*total;
for(i=0;i<pairs.length;i++){r-=pairs[i][1];if(r<=0)return pairs[i][0];}
return pairs[pairs.length-1][0];
};
rng.seed=function(){return a>>>0;};
return rng;
};

U.hashString=function(str){
var h=2166136261>>>0;
for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
};


U.formatOvers=function(balls){return Math.floor(balls/6)+'.'+(balls%6);};
U.runRate=function(runs,balls){return balls>0?(runs*6)/balls:0;};
U.fmt1=function(v){return(Math.round(v*10)/10).toFixed(1);};

U.now=function(){
return(root.performance&&root.performance.now)?root.performance.now():Date.now();
};

U.eventTime=function(ev){
var t=ev&&ev.timeStamp;
if(!t||t>1e12||t>U.now()+1000)return U.now();
return t;
};


U.paceOf=function(id){
var P=TC.Config.PACE;
return Object.prototype.hasOwnProperty.call(P,id)?P[id]:P.standard;
};


U.store={
get:function(key,fallback){
try{
var raw=root.localStorage&&root.localStorage.getItem(key);
return raw?JSON.parse(raw):fallback;
}catch(e){return fallback;}
},
set:function(key,value){
try{if(root.localStorage)root.localStorage.setItem(key,JSON.stringify(value));return true;}
catch(e){return false;}
}
};

U.shallowMerge=function(target){
for(var i=1;i<arguments.length;i++){
var src=arguments[i];if(!src)continue;
for(var k in src)if(Object.prototype.hasOwnProperty.call(src,k))target[k]=src[k];
}
return target;
};





















var DIFF_NAMES={rookie:'GENTLE',easy:'TIDY',normal:'FIERY',hard:'BRUTAL'};
var DIFF_NOTES={rookie:'Hundreds for fun.',easy:'Honest bowling. Earn your runs.',normal:'They\u2019re coming for you now.',hard:'No mercy.'};


var DIFF_BOWL={rookie:'Wide lime zone. Batters edge far more.',easy:'Wider lime zone. A few more edges.',
normal:'Standard lime zone. Loose balls go for 4.',hard:'Thin lime zone. Their No.\u00a011 can bat.'};
var DIFF_LEVEL={rookie:1,easy:2,normal:3,hard:4};
var DIFF_BOARD={rookie:'',easy:'easy',normal:'medium',hard:'hard'};
TC.Diff={
ids:TC.Config.DIFFICULTY_ORDER.slice(),
DEFAULT:TC.Config.DIFFICULTY_DEFAULT,
OLD:{easy:'EASY',normal:'MEDIUM',hard:'HARD'},
is:function(id){return id==='medium'||Object.prototype.hasOwnProperty.call(DIFF_NAMES,id);},
norm:function(id,dflt){
if(id==='medium')return'normal';
if(Object.prototype.hasOwnProperty.call(DIFF_NAMES,id))return id;
return dflt!==undefined&&Object.prototype.hasOwnProperty.call(DIFF_NAMES,dflt)?dflt:'normal';
},
name:function(id){return DIFF_NAMES[TC.Diff.norm(id)];},
title:function(id){var n=TC.Diff.name(id);return n.charAt(0)+n.slice(1).toLowerCase();},
note:function(id){return DIFF_NOTES[TC.Diff.norm(id)];},
sub:function(id){return DIFF_NOTES[TC.Diff.norm(id)];},
bowl:function(id){return DIFF_BOWL[TC.Diff.norm(id)];},
BOTH:'Difficulty shapes your batting AND your bowling.',
level:function(id){return DIFF_LEVEL[TC.Diff.norm(id)];},
items:function(){return TC.Diff.ids.map(function(id){return{id:id,label:DIFF_NAMES[id]};});},
picker:function(o){
o=o||{};
var d=root.document;
if(!d||typeof d.createElement!=='function')return null;
var mk=function(tag,cls,text){var e=d.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
var el=mk('div','dpick'+(o.cls?' '+o.cls:'')),cur=TC.Diff.norm(o.value,TC.Diff.DEFAULT),btns=[];
el.setAttribute('role','radiogroup');
el.setAttribute('aria-label',o.label||'Difficulty');
var paint=function(){
btns.forEach(function(b){var on=b.__id===cur;b.className='dpick-o'+(on?' is-on':'');b.setAttribute('aria-checked',on?'true':'false');b.setAttribute('tabindex',on?'0':'-1');});
};
TC.Diff.ids.forEach(function(id){
var b=mk('button','dpick-o'),top=mk('span','dpick-top'),pips=mk('span','dpick-pips');
b.type='button';b.__id=id;
b.setAttribute('role','radio');
b.setAttribute('data-id',id);
b.setAttribute('data-fid','dpick-'+id);
b.setAttribute('aria-label',DIFF_NAMES[id]+', level '+DIFF_LEVEL[id]+' of 4. '+DIFF_NOTES[id]);
pips.setAttribute('aria-hidden','true');
for(var k=1;k<=4;k++)pips.appendChild(mk('i',k<=DIFF_LEVEL[id]?'is-on':''));
top.appendChild(pips);top.appendChild(mk('b','dpick-n',DIFF_NAMES[id]));
b.appendChild(top);b.appendChild(mk('span','dpick-s',DIFF_NOTES[id]));
b.addEventListener('click',function(ev){
if(ev&&ev.stopPropagation)ev.stopPropagation();
if(cur===id)return;
cur=id;paint();
try{if(TC.Audio&&typeof TC.Audio.play==='function')TC.Audio.play('ui_tap');}catch(e){}
if(typeof o.onPick==='function')o.onPick(id);
});
btns.push(b);el.appendChild(b);
});
paint();
el.__set=function(v){cur=TC.Diff.norm(v,cur);paint();};
return el;
},
board:function(id){return id==='all'?'':DIFF_BOARD[TC.Diff.norm(id)]||'';},
ranked:function(id){return!!TC.Diff.board(id);}
};















var FEMALE_FIRST=['Sharon','Brenda','Trudy','Denise','Pam','Linda','Gail','Doreen','Bev','Tina','Jodie','Pauline',
'Carol','Julie','Maureen','Stacey','Janet','Sandra','Lesley','Maxine','Shirley','Rhonda','Mavis','Beryl',
'Leanne','Yvette','Glenda','Marjorie','Cheryl','Gladys','Valerie','Yvonne','Lorraine','Debbie','Phyllis',
'Hilary','Tabitha','Saffron','Imogen','Pippa',

'Agnes','Audrey','Barbara','Betty','Carmel','Christine','Coral','Dawn','Delia','Dot','Edna','Elaine','Elsie',
'Enid','Fay','Fiona','Gwen','Heather','Ida','Irene','Joan','June','Kath','Lois','Lyn','Marge','Moira','Muriel',
'Nancy','Norma','Olive','Pearl','Peggy','Rosemary','Ruth','Shelley','Sue','Thelma','Vera','Wendy','Hazel',
'Myrtle','Ethel','Marlene'];
var FEMALE={},LEARNED=[];
FEMALE_FIRST.forEach(function(n){FEMALE[n.toLowerCase()]=1;});
var NAME_TITLES= /^(officer|sergeant|desk|constable|inspector|cadet|detective|big|little|young|old|dr|mr|mrs|ms|miss|sir|dame|lady|lord|captain|coach|uncle|auntie|guard|ticket|checker|head|clerk|station|master|loco|pilot|signalman|booking|pointsman|trackman|junior|engineer|canteen|manager)\.?$/i;
var PRON={
m:{g:'m',he:'he',him:'him',his:'his',hers:'his',himself:'himself',man:'man',lad:'lad',boy:'boy'},
f:{g:'f',he:'she',him:'her',his:'her',hers:'hers',himself:'herself',man:'woman',lad:'lass',boy:'girl'}
};
var noted={},womenGame=false;
var UMP_ROLE={umpire:1,leg:1},umps={umpire:null,leg:null};
var SELF_ROLE={own:1,boss:1},selves={own:'m',boss:'m'};

function gSelf(x){return x==='f'||(!!x&&typeof x==='object'&&x.g==='f')?'f':'m';}
function pronKey(s){return String(s).replace(/\s+/g,' ').trim().toLowerCase();}

function gOfName(s){
if(typeof s!=='string'|| !s)return'm';
var k=pronKey(s);
if(noted[k])return noted[k];
var w=k.split(' '),i=0;
while(i<w.length-1&&NAME_TITLES.test(w[i]))i++;
return FEMALE[w[i].replace(/[^a-z'-]/g,'')]?'f':'m';
}

function gOf(x){
if(!x)return'm';
if(typeof x==='string')return x==='f'||x==='m'?x:gOfName(x);
if(typeof x!=='object')return'm';
if(x.isPlayer||x.isYou)return gSelf(x);

if(x.you===true||x.pro===1||x.pro===true)return x.g==='f'||x.g==='m'?x.g:selves.own;
if(x.g==='f'||x.g==='m')return x.g;
if(x.player&&typeof x.player==='object'&&x.player!==x)return gOf(x.player);
var n=typeof x.name==='string'&&x.name?x.name:typeof x.n==='string'&&x.n?x.n
:typeof x.first==='string'&&x.first?x.first+' '+(x.last||''):null;
if(n&&(/\S\s+\S/.test(n)|| !x.short))return gOfName(n);
return typeof x.short==='string'&&x.short?gOfName(x.short):'m';
}
function caseLike(tok,word){
if(tok.length>1&&tok===tok.toUpperCase())return word.toUpperCase();
return tok.charAt(0)===tok.charAt(0).toUpperCase()?word.charAt(0).toUpperCase()+word.slice(1):word;
}
var PRON_TOKEN= /\{(?:([A-Za-z_]+)\.)?(?:(he|him|his|hers|himself|man|lad|boy)|([A-Za-z][A-Za-z' -]*)\|([A-Za-z][A-Za-z' -]*))\}/gi;
TC.Pron={
FEMALE_FIRST:FEMALE_FIRST,
TOKEN:PRON_TOKEN,
g:gOf,
female:function(x){return gOf(x)==='f';},

of:function(x){return PRON[gOf(x)];},

learn:function(list){
var n=0;
(Array.isArray(list)?list:[]).forEach(function(f){var k=pronKey(f);if(k&& !FEMALE[k]){FEMALE[k]=1;LEARNED.push(f);n++;}});
return n;
},
LEARNED:LEARNED,

ofFirst:function(first){return typeof first==='string'&&FEMALE[pronKey(first)]?'f':'m';},

fill:function(text,subject,roles){
if(typeof text!=='string'||text.indexOf('{')<0)return text;
return text.replace(PRON_TOKEN,function(m,role,tok,mw,fw){
var g,who,r=role?role.toLowerCase():'';
if(r&&UMP_ROLE[r]){
g=gOf(roles&&Object.prototype.hasOwnProperty.call(roles,r)&&roles[r]?roles[r]:umps[r]);
}else if(r&&SELF_ROLE[r]){
who=roles&&Object.prototype.hasOwnProperty.call(roles,r)?roles[r]:null;
g=who!==null&&who!==undefined?gSelf(who):selves[r];
}else g=gOf(role&&roles&&Object.prototype.hasOwnProperty.call(roles,role)?roles[role]:subject);
return tok?caseLike(tok,PRON[g][tok.toLowerCase()]):g==='f'?fw:mw;
});
},


umpires:function(end,leg){umps={umpire:end||null,leg:leg||null};},


self:function(p){if(arguments.length)selves.own=gSelf(p);return selves.own;},

boss:function(m){if(arguments.length)selves.boss=gSelf(m);return selves.boss;},

gSelf:gSelf,
standing:function(){return{umpire:umps.umpire,leg:umps.leg};},


men:function(text){
if(typeof text!=='string'||text.indexOf('{')<0)return text;
return text.replace(PRON_TOKEN,function(m,role,tok,mw){return tok?caseLike(tok,PRON.m[tok.toLowerCase()]):mw;});
},
has:function(text){PRON_TOKEN.lastIndex=0;var r=typeof text==='string'&&PRON_TOKEN.test(text);PRON_TOKEN.lastIndex=0;return r;},

note:function(){
var seen=0,fem=0;
for(var a=0;a<arguments.length;a++){
var list=arguments[a];
if(list&& !Array.isArray(list)&&Array.isArray(list.players))list=list.players;
if(!Array.isArray(list))continue;
for(var i=0;i<list.length;i++){
var p=list[i];if(!p||typeof p!=='object')continue;
var g=gOf(p),nm=typeof p.name==='string'?p.name:null;
seen++;if(g==='f')fem++;
if(nm){noted[pronKey(nm)]=g;noted[pronKey(nm.split(/\s+/).pop())]=g;}
if(typeof p.short==='string'&&p.short)noted[pronKey(p.short)]=g;
}
}
if(seen)womenGame=fem===seen;
},


womenGame:function(){return womenGame;},



world:function(x){
var W=root.TC&&root.TC.World;
if(x===null||x===undefined||x==='f'||x==='m'|| !W||typeof W.isWomen!=='function'|| !W.isWomen())return x;
if(typeof x==='object'&&(x.g==='f'||x.g==='m'||x.isPlayer||x.isYou||x.you===true))return x;
return'f';
},
forget:function(){noted={};womenGame=false;}
};










var KIT_T={SHIRT:26,SHIRT_NEAR:34,TRIM:25};
var KIT_CHANGE=['#F4ECD8','#14264A','#1A1A1A','#C8F03C'];
function kitLab(hex){
var m= /^#?([0-9a-f]{6})$/i.exec(String(hex||'').trim());
if(!m)return null;
var n=parseInt(m[1],16),c=[(n>>16)&255,(n>>8)&255,n&255].map(function(v){v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);});
var X=(c[0]*0.4124+c[1]*0.3576+c[2]*0.1805)/0.95047,Y=c[0]*0.2126+c[1]*0.7152+c[2]*0.0722,Z=(c[0]*0.0193+c[1]*0.1192+c[2]*0.9505)/1.08883;
var f=function(t){return t>0.008856?Math.pow(t,1/3):7.787*t+16/116;};
return[116*f(Y)-16,500*(f(X)-f(Y)),200*(f(Y)-f(Z))];
}
function kitDE(a,b){
var A=kitLab(a),B=kitLab(b);
if(!A|| !B)return 100;
return Math.sqrt((A[0]-B[0])*(A[0]-B[0])+(A[1]-B[1])*(A[1]-B[1])+(A[2]-B[2])*(A[2]-B[2]));
}
function kitDarken(hex){
var n=parseInt(String(hex).replace('#',''),16);
if(!isFinite(n))return hex;
var r=Math.round(((n>>16)&255)*0.62),g=Math.round(((n>>8)&255)*0.62),b=Math.round((n&255)*0.62);
return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1).toUpperCase();
}
function kitClash(a,b){
if(!a|| !b|| !a.shirt|| !b.shirt)return false;
var s=kitDE(a.shirt,b.shirt);
if(s<KIT_T.SHIRT)return true;
return s<KIT_T.SHIRT_NEAR&&kitDE(a.accent||a.shirt,b.accent||b.shirt)<KIT_T.TRIM;
}
function kitAway(k,against){
if(!k|| !k.shirt)return k;
var own=[k.accent,k.trousers].filter(function(c){return kitLab(c);});
var cands=own.map(function(c){return{shirt:c,trousers:k.shirt,accent:k.shirt};})
.concat(KIT_CHANGE.map(function(c){return{shirt:c,trousers:c==='#F4ECD8'?k.shirt:'#0B1733',accent:k.shirt};}));
var best=null,bestD= -1;
for(var i=0;i<cands.length;i++){
var c=cands[i],d=against&&against.shirt?kitDE(c.shirt,against.shirt):100;

if(kitDE(c.shirt,c.trousers)<12)continue;
if(!kitClash(c,against)&&d>=KIT_T.SHIRT_NEAR){best=c;break;}
if(d>bestD){bestD=d;best=c;}
}
var out={};
for(var key in k)if(Object.prototype.hasOwnProperty.call(k,key))out[key]=k[key];
out.shirt=best.shirt;out.trousers=best.trousers;out.accent=best.accent;out.cap=best.shirt;out.helmet=kitDarken(best.shirt);
out.away=true;
return out;
}
TC.Kits={
T:KIT_T,dE:kitDE,lab:kitLab,clash:kitClash,away:kitAway,
pair:function(home,other){return other&&other.shirt&&kitClash(home,other)?kitAway(other,home):other;}
};

TC.createEmitter=function(){
var map={};
return{
on:function(evt,fn){(map[evt]=map[evt]||[]).push(fn);var self=this;return function(){self.off(evt,fn);};},
off:function(evt,fn){var l=map[evt];if(!l)return;var i=l.indexOf(fn);if(i>=0)l.splice(i,1);},
once:function(evt,fn){var self=this;var off=self.on(evt,function(){off();fn.apply(null,arguments);});return off;},
emit:function(evt){
var l=map[evt];if(!l)return;
var args=Array.prototype.slice.call(arguments,1);
l.slice().forEach(function(fn){
try{fn.apply(null,args);}catch(e){if(root.console)console.error('[TC.Events] '+evt,e);}
});
}
};
};
TC.Events=TC.createEmitter();














var WL={
hair:[['high_pony',2],['long',1.6],['bob',1.1],['top_bun',1.1],['plait',1.1],['long_curly',0.8],['pixie',0.8],['bun',0.4],
['low_pony',1.1],['long_braid',0.9],['double_buns',0.9],['crown_braid',1.2],['half_up',1.6],['waves',1.6],['fringe_bob',1.2],
['sleek_bun',0.9],['curly_pony',0.6],['afro_puff',0.15],['box_braids',0.15],['cornrows',0.1]],
hairBrown:[['high_pony',1.6],['plait',1.4],['long',1.4],['top_bun',1.2],['bob',0.8],['long_curly',0.9],['pixie',0.6],['afro',0.5],['bun',0.4],
['low_pony',1],['long_braid',1],['sleek_bun',0.9],['half_up',1.4],['waves',1.3],['fringe_bob',0.9],['double_buns',1],
['crown_braid',1],['curly_pony',0.9],['afro_puff',0.6],['box_braids',0.6],['cornrows',0.4]],
hairDeep:[['afro',1.3],['plait',1.1],['top_bun',1.2],['long_curly',0.8],['high_pony',0.8],['pixie',1],['bob',0.4],['long',0.3],
['afro_puff',1.6],['box_braids',1.6],['cornrows',1.4],['curly_pony',1.2],['double_buns',1],['sleek_bun',0.9],['crown_braid',0.8],
['low_pony',0.6],['long_braid',0.5],['half_up',0.3],['waves',0.2],['fringe_bob',0.2]],
brown:{'#8D5A3B':1,'#A0663F':1,'#B47A50':1},deep:{'#5C3A26':1,'#744629':1,'#472A1B':1},
brows:[['arched',2.2],['thin',1.2],['thin_arch',2],['soft_straight',1.8],['rounded',1.6],['high_arch',1.3],['feathered',1.5],
['short_soft',1.2],['tapered',1.4],['worried',0.3],['thick',0.15],['angry',0.05]],
mouth:[['flat',6],['smirk',2.5],['frown',0.4]],
glasses:[['none',13],['square',1],['round',1],['shades',0.4]],
build:[['thin',3],['average',4],['tall',1.6],['stocky',0.5]],
head:[['oval',4],['round',3],['long',2],['square',0.4]]
};
function wlR2(v){return Math.round(v*100)/100;}

function wlShade(hex,k){
var m= /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex||''));
if(!m)return null;
var o='#';
for(var i=1;i<=3;i++){var v=Math.max(0,Math.min(255,Math.round(parseInt(m[i],16)*k)));o+=(v<16?'0':'')+v.toString(16);}
return o.toUpperCase();
}








var LT={
hair:{
bald:'m',buzz:'m',bowl:'m',sidepart:'m',mohawk:'m',mullet:'m',undercut:'m',receding:'m',spiky:'m',
long:'b',bob:'b',ponytail:'b',afro:'b',curly:'b',bun:'b',long_curly:'b',curtains:'b',
high_pony:'w',plait:'w',top_bun:'w',pixie:'w',

low_pony:'w',long_braid:'w',double_buns:'w',crown_braid:'w',box_braids:'w',cornrows:'b',afro_puff:'w',half_up:'w',
waves:'w',fringe_bob:'w',sleek_bun:'w',curly_pony:'w'
},
brows:{thick:'b',thin:'b',angry:'b',worried:'b',arched:'w',
thin_arch:'w',soft_straight:'b',rounded:'w',high_arch:'w',feathered:'w',short_soft:'w',tapered:'w'},
facialHair:{none:'b',stubble:'m',goatee:'m',mustache:'m',beard:'m',boxed:'m',long_beard:'m',chinstrap:'m',handlebar:'m'},
build:{thin:'b',average:'b',stocky:'b',tall:'b',heavy:'m'},

near:{
f:{hair:{bald:'pixie',buzz:'pixie',receding:'pixie',mohawk:'pixie',spiky:'pixie',undercut:'pixie',sidepart:'pixie',
bowl:'bob',mullet:'long'},brows:{},facialHair:{},build:{heavy:'stocky'}},
m:{hair:{pixie:'sidepart',high_pony:'ponytail',plait:'long',top_bun:'bun',
low_pony:'ponytail',long_braid:'long',double_buns:'bun',crown_braid:'long',box_braids:'ponytail',afro_puff:'afro',
half_up:'long',waves:'long',fringe_bob:'bob',sleek_bun:'bun',curly_pony:'curly'},
brows:{arched:'thin',thin_arch:'thin',rounded:'thin',high_arch:'thin',feathered:'thick',short_soft:'thin',tapered:'thick'},facialHair:{},build:{}}
},
fallback:{f:{hair:'bob',brows:'thin',facialHair:'none',build:'average'},m:{hair:'sidepart',brows:'thick',facialHair:'none',build:'average'}}
};
TC.LookTags={
PARTS:['hair','brows','facialHair','build'],
TAGS:{hair:LT.hair,brows:LT.brows,facialHair:LT.facialHair,build:LT.build},

of:function(part,v){var T=LT[part];return T&&Object.prototype.hasOwnProperty.call(T,v)?T[v]:'b';},

allows:function(g,part,v){var t=TC.LookTags.of(part,v);return t==='b'||t===(g==='f'?'w':'m');},

list:function(g,part,list){return(list||[]).filter(function(v){return TC.LookTags.allows(g,part,v);});},

nearest:function(g,part,v){
var k=g==='f'?'f':'m',n;
if(TC.LookTags.allows(g,part,v))return v;
n=LT.near[k][part]&&LT.near[k][part][v];
return n&&TC.LookTags.allows(g,part,n)?n:LT.fallback[k][part];
},


fix:function(look,g){
if(!look||typeof look!=='object')return look;
TC.LookTags.PARTS.forEach(function(part){
if(look[part]!==undefined&& !TC.LookTags.allows(g,part,look[part]))look[part]=TC.LookTags.nearest(g,part,look[part]);
});
if(g==='f')look.g='f';
return look;
},

needsFix:function(look,g){
if(!look||typeof look!=='object')return false;
for(var i=0;i<TC.LookTags.PARTS.length;i++){
var part=TC.LookTags.PARTS[i];
if(look[part]!==undefined&& !TC.LookTags.allows(g,part,look[part]))return true;
}
return false;
}
};
TC.WomenLook={

HAIR:['high_pony','long','bob','top_bun','plait','long_curly','pixie','bun','afro',
'low_pony','long_braid','double_buns','crown_braid','box_braids','cornrows','afro_puff','half_up','waves','fringe_bob',
'sleek_bun','curly_pony'],

NEW_HAIR:['low_pony','long_braid','double_buns','crown_braid','box_braids','cornrows','afro_puff','half_up','waves','fringe_bob',
'sleek_bun','curly_pony'],
BROWS:['arched','thin','thin_arch','soft_straight','rounded','high_arch','feathered','short_soft','tapered','worried','thick','angry'],
NEW_BROWS:['thin_arch','soft_straight','rounded','high_arch','feathered','short_soft','tapered'],

NEVER:['bald','buzz','mohawk','receding'],

apply:function(look,key){
if(!look||typeof look!=='object')return look;
var r=U.makeRng(U.hashString('lookw2:'+String(key))||1),sk=String(look.skin||'').toUpperCase();
look.g='f';
look.hair=r.weighted(WL.deep[sk]?WL.hairDeep:WL.brown[sk]?WL.hairBrown:WL.hair);
look.brows=r.weighted(WL.brows);
var e=look.eyes&&typeof look.eyes==='object'?look.eyes:(look.eyes={});
e.bags=wlR2(0.03+r()*0.22);
var red=r();
e.bloodshot=red<0.06?wlR2(0.2+red*3):0;
if(typeof e.lid==='number'&&e.lid>0.54)e.lid=0.54;
look.mouth=r.weighted(WL.mouth);
look.glasses=r.weighted(WL.glasses);
look.build=r.weighted(WL.build);
look.headShape=r.weighted(WL.head);
look.facialHair='none';

var bc=wlShade(look.hairColor,0.6+r()*0.16);
if(bc)look.browColor=bc;
return look;
},

mark:function(look){if(look&&typeof look==='object')look.g='f';return look;},

allows:function(part,v){return TC.LookTags.allows('f',part,v);},

nearHair:function(h){return TC.LookTags.nearest('f','hair',h);},

fix:function(look){return TC.LookTags.fix(look,'f');},
needsFix:function(look){return TC.LookTags.needsFix(look,'f');},
is:function(look){return!!(look&&look.g==='f');},



FRONT:['long','bob','long_curly','half_up','waves','fringe_bob','double_buns','afro_puff'],


front:function(look,key){
if(!look||typeof look!=='object')return look;
var r=U.makeRng(U.hashString('lookfront:'+String(key))||1),sk=String(look.skin||'').toUpperCase(),F=TC.WomenLook.FRONT;
if(F.indexOf(look.hair)<0){
var src=WL.deep[sk]?WL.hairDeep:WL.brown[sk]?WL.hairBrown:WL.hair;
var opts=src.filter(function(x){return F.indexOf(x[0])>=0;});
if(opts.length)look.hair=r.weighted(opts);
}
if(TC.LookTags.of('brows',look.brows)!=='w'&& /^(thick|worried|angry)$/.test(String(look.brows))){
look.brows=r.weighted(WL.brows.filter(function(x){return TC.LookTags.of('brows',x[0])==='w';}));
}
look.g='f';
return look;
}
};


TC.Params=(function(){
var out={};
try{
var q=(root.location&&root.location.search)||'';
q.replace(/^\?/,'').split('&').forEach(function(kv){
if(!kv)return;var p=kv.split('=');out[decodeURIComponent(p[0])]=p.length>1?decodeURIComponent(p[1]):'1';
});
}catch(e){}
return out;
})();
TC.DEBUG=TC.Params.debug!==undefined;





TC.WOMEN_CAREERS=TC.Params.women!=='0';


TC.poss=function(n){n=String(n===undefined||n===null?'':n);return/s$/i.test(n)?n+'\'':n+'\'s';};
TC.tidy=function(s){return typeof s==='string'?s.replace(/\b([Tt]he) The\b/g,'$1'):s;};
TC.dot=function(s){s=String(s===undefined||s===null?'':s).replace(/\s+$/,'');return/[.?!\u2026]$/.test(s)?s:s+'.';};
TC.log=function(){if(TC.DEBUG&&root.console)console.log.apply(console,['[TC]'].concat([].slice.call(arguments)));};
})(typeof window!=='undefined'?window:globalThis);
