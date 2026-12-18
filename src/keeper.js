




















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var K=TC.Keeper={};

var TUNE={




sim:{drop:0.4,dropAt:70,save:0.75,saveAt:48,stump0:0.6,stumpK:0.36,stumpD:0.2,stumpMin:0.5,stumpMax:0.96},


nervy:{share:0.15,test:0.4,diff:0.25,hold0:0.25,holdK:0.4},


extra:{p:0.6,lo:0.2,test:0.5},

quick:{catchDrop:[0.15,0.03],stumpMiss:[0.32,0.06]},


win:{base:150,rateLo:0.74,rateHi:0.52,pressure:0.18,min:70,max:230},
perfect:0.3,


moment:{slow:0.3,ringS:0.9,holdS:1.2,resultS:0.25},

diff:{base:0.3,quick:0.25,wide:0.15}
};
K.TUNE=TUNE;


var CLIPS=[
{moment:'edge behind: ready',clip:'keeper_crouch',where:'TC.CatchMode (his fielder) / game.js idle'},
{moment:'edge behind: the take',clip:'keeper_catch',where:'TC.CatchMode (catch_high / catch_low for an outfielder)'},
{moment:'edge behind: a dive',clip:'dive',where:'TC.CatchMode / game.js (the keeper\'s dive_catch)'},
{moment:'edge behind: held',clip:'cel_fist_pump',where:'TC.CatchMode (once the take is done)'},
{moment:'edge behind: put down',clip:'dejected',where:'TC.CatchMode'},
{moment:'stumping: the take',clip:'keeper_catch',where:'game.js updateMiss'},
{moment:'stumping: bails off',clip:'keeper_stump',where:'game.js stBeats (the bails: roBreakStumps)'},
{moment:'stumping: missed',clip:'keeper_catch',where:'game.js (no keeper_stump: the stumps stand)'},
{moment:'run out at his end: ready',clip:'keeper_crouch',where:'TC.RunOutMode (receiver)'},
{moment:'run out at his end: the take',clip:'keeper_catch',where:'TC.RunOutMode (receiver, the striker\'s end)'}
];
K.CLIPS=CLIPS;


var LINES={
stumped:['Bails off before {he} could blink. Stumped.','Quick hands. The batter is still looking for the crease.',
'One take, one flick. Stumped.','Gloves, bails, finger. In that order.'],
missed:['The bails stayed on. The batter got back.','Fumbled. The crease got a visitor back in time.',
'Late on the bails. Not out. The bowler sighs.','A chance gone. The keeper studies the gloves.'],
early:['Went for the bails before the ball arrived.'],
late:['A fraction late. The bat was back in.'],
caught:['Taken behind. The gloves do the talking.','Nicked and pouched. A keeper\'s bread and butter.',
'Edge, gloves, gone. {He} tosses it up without a word.'],
dropped:['Through the gloves. That one will be replayed in the dressing room.','Spilled behind. The bowler stares at the sky.']
};
K.LINES=LINES;

var COACH={
'catch':'EDGES COME FAST: PRESS CATCH WHEN THE RINGS MEET',
stump:'HE IS OUT: PRESS AS IT HITS THE GLOVES',
runout:'PRESS AS THE THROW HITS YOUR GLOVES'
};
K.COACH=COACH;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function r4(v){return Math.round(v*10000)/10000;}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function U(){return TC.Util||null;}
function mix(seed,a,b){
var h=(seed>>>0)^Math.imul((a+1)>>>0,0x9E3779B1);
h=Math.imul(h^(h>>>15),0x85EBCA6B)^Math.imul((b+7)>>>0,0xC2B2AE35);
return(h^(h>>>13))>>>0;
}

function sideRoll(fm,inn,salt){
var u=U(),seed=mix(num(fm&&fm.seed,1)>>>0,1700+(inn?inn.inningsNo|0:0)*13+(salt|0),inn?inn.deliveries|0:0);
if(u&&typeof u.makeRng==='function')return u.makeRng(seed)();
return(seed%100000)/100000;
}


function keepingOf(x){
var r=x&&(x.ratings||x);
return clamp(num(r&&r.keeping,num(r&&r.catching,50)),0,99);
}
K.keepingOf=keepingOf;

function diffScale(id){
var D=TC.Config&&TC.Config.DIFFICULTY,d=D&&id?D[id]:null;
return clamp(num(d&&d.timingScale,1),0.7,1.45);
}
K.diffScale=diffScale;



function simHolds(kind,keeping,roll,o){
o=o||{};
var S=TUNE.sim,k=clamp(num(keeping,50),0,99),d=clamp(num(o.difficulty,0.35),0,1),r=clamp(num(roll,0.5),0,1);
if(kind==='stump')return r<clamp(S.stump0+S.stumpK*k/99-S.stumpD*d,S.stumpMin,S.stumpMax);
if(o.engine==='dropped')return r<S.save*Math.max(0,(k-S.saveAt)/99)*(1.15-d);
return!(r<S.drop*Math.max(0,(S.dropAt-k)/99)*(0.6+d));
}
K.simHolds=simHolds;

K.quickMiss=function(kind,keeping){
var q=kind==='stump'?TUNE.quick.stumpMiss:TUNE.quick.catchDrop,k=clamp(num(keeping,50),0,99)/99;
return q[0]+(q[1]-q[0])*k;
};







K.catchFor=function(ch,fm,inn){
if(!ch|| !ch.fielder||ch.fielder.index!== -1)return ch;
var me=keeperRow(fm,inn),k=keepingOf(me);
ch.keeper=true;
ch.catching=Math.round(k);
ch.keepWin=r4(diffScale(fm&&fm.difficulty));
ch.engineOwn=ch.engine;
if(ch.engine==='short'){ch.keeperPast=true;return ch;}
if(ch.engine==='dropped'){
if(sideRoll(fm,inn,3)>=(fm&&fm.format==='TEST'?TUNE.nervy.test:TUNE.nervy.share)){ch.keeperPast=true;return ch;}
ch.nervy=true;
ch.difficulty=r4(clamp(num(ch.difficulty,0.4)+TUNE.nervy.diff,0.05,0.95));
ch.engine=sideRoll(fm,inn,1)<clamp(TUNE.nervy.hold0+TUNE.nervy.holdK*k/99,0.1,0.8)?'caught':'dropped';
return ch;
}
var held=simHolds('catch',k,sideRoll(fm,inn,1),{difficulty:ch.difficulty,engine:'caught'});
ch.engine=held?'caught':'dropped';
return ch;
};



K.extraStump=function(o){
var fm=o&&o.fm,inn=o&&o.inn,me=o&&o.me,br=o&&o.br,E=TUNE.extra;
if(!fm|| !inn|| !me||me.idx!== -1|| !br||br.dismissal||br.byes||br.extrasType)return null;
var p=E.p*(E.lo+clamp(num(o.intent,0.5),0,1))*(fm.format==='TEST'?E.test:1);
if(sideRoll(fm,inn,4)>=p)return null;
var out=JSON.parse(JSON.stringify(br));
out.dismissal={how:'stumped',fielder:me.p.short||null,fielderId:me.p.id,extra:true};
return out;
};
function keeperRow(fm,inn){
var t=inn&&inn.bowlingTeam,ps=t&&t.players;
if(!ps)return null;
if(typeof t.keeper==='number'&&ps[t.keeper])return ps[t.keeper];
for(var i=0;i<ps.length;i++)if(ps[i].keeper)return ps[i];
return null;
}



K.stumpChance=function(o){
var fm=o&&o.fm,inn=o&&o.inn,me=o&&o.me,br=o&&o.br;
if(!fm|| !inn|| !me||me.idx!== -1|| !br|| !br.dismissal||br.dismissal.how!=='stumped')return null;
var Ma=TC.Match,d=o.d||{},ctx=o.ctx||{},T=TUNE.diff;
var k=keepingOf(me.p);
var quick=clamp((num(d.speed,22)-21)/4,0,1),wide=d.line==='wide_off'||d.line==='wide_leg'?1:0;
var diff=clamp(T.base+T.quick*quick+T.wide*wide,0.05,0.95);
var pr=(ctx.pressure?0.45:0)+(fm.knockout?0.3:0)+(ctx.phase==='death'?0.15:0);
var made=JSON.parse(JSON.stringify(br)),miss=JSON.parse(JSON.stringify(br));
made.dismissal.fielderId=me.p.id;
made.dismissal.fielder=me.p.short||made.dismissal.fielder;
miss.dismissal=null;miss.runs=0;miss.byes=0;delete miss.byesType;
if(Ma&&Ma.calloutFor){made.callout=Ma.calloutFor(made);miss.callout=Ma.calloutFor(miss);}
var st=Ma?Ma.striker(inn):null,bw=Ma?Ma.currentBowler(inn):null;
var held=simHolds('stump',k,sideRoll(fm,inn,2),{difficulty:diff});
var balls=inn.balls|0;
return{
toPlayer:true,kind:'stumping',keeper:true,engine:held?'stumped':'missed',
difficulty:r4(diff),pressure:r4(clamp(pr,0,1)),keeping:Math.round(k),keepWin:r4(diffScale(fm.difficulty)*(TC.Nicknames?TC.Nicknames.handK(me.p,'stump'):1)),
fielder:{id:me.p.id,name:me.p.name,short:me.p.short,index: -1,position:'keeper',label:'Wicketkeeper'},
batter:st?{id:st.player.id,short:st.short,bat:st.player.bat==='L'?'L':'R'}:null,
bowler:bw?{id:bw.player.id,short:bw.short}:null,
at:{inn:inn.inningsNo,deliveries:inn.deliveries,ball:Math.floor(balls/6)+'.'+(balls%6+1)},
outcomes:{stumped:{ballResult:made},missed:{ballResult:miss}}
};
};


function stumpWindow(ch){
var W=TUNE.win,k=clamp(num(ch&&ch.keeping,50),0,99),p=clamp(num(ch&&ch.pressure,0),0,1);
return Math.round(clamp(W.base*(W.rateLo+W.rateHi*k/99)*(1-W.pressure*p)*clamp(num(ch&&ch.keepWin,1),0.7,1.45),W.min,W.max));
}
K.stumpWindow=stumpWindow;

K.stumpVerdict=function(ch,deltaMs){
var win=stumpWindow(ch);
if(deltaMs===null||deltaMs===undefined|| !isFinite(deltaMs))return{made:false,quality:'missed',deltaMs:null,win:win};
var a=Math.abs(deltaMs);
if(a>win)return{made:false,quality:deltaMs<0?'early':'late',deltaMs:Math.round(deltaMs),win:win};
return{made:true,quality:a<=win*TUNE.perfect?'clean':'good',deltaMs:Math.round(deltaMs),win:win};
};













var TAKE={ahead:0.55,maxLate:0.18,step:0.005,minY:0.16,maxY:2.1,past:0.3,gain:0.1,
diveMin:1.7,diveLate:0.22,divePast: -0.2,diveMinY:0.2};
K.TAKE=TAKE;



K.takeT=function(hit,t,stand,aim,dive){
if(!hit||typeof hit.sample!=='function'|| !(t>=0)|| !stand|| !isFinite(stand.x+stand.z))return t;
var P0=TC.Config&&TC.Config.PITCH,sz=P0&&isFinite(P0.STRIKER_STUMPS_Z)?P0.STRIKER_STUMPS_Z:10.06;
var ax=(aim&&isFinite(aim.x)?aim.x:0)-stand.x,az=(aim&&isFinite(aim.z)?aim.z:sz)-stand.z,al=Math.sqrt(ax*ax+az*az)||1;
ax/=al;az/=al;
var ahead=dive?0:TAKE.ahead,zx=stand.x+ax*ahead,zz=stand.z+az*ahead,p={x:0,y:0,z:0};
var dist=function(q){var dx=q.x-zx,dz=q.z-zz;return Math.sqrt(dx*dx+dz*dz);};
var late=dive?TAKE.diveLate:TAKE.maxLate,minY=dive?TAKE.diveMinY:TAKE.minY,past=dive?TAKE.divePast:TAKE.past;
hit.sample(t,p);
var d0=dist(p),best=t,bestD=d0;
for(var i=1;i*TAKE.step<=late+1e-9;i++){
var tt=t+i*TAKE.step;
hit.sample(tt,p);
if(!(p.y>=minY&&p.y<=TAKE.maxY))break;
if((p.x-stand.x)*ax+(p.z-stand.z)*az<past)break;
var d=dist(p);
if(dive&&d<TAKE.diveMin)break;
if(d<bestD){bestD=d;best=tt;}
}
return d0-bestD>=TAKE.gain?r4(best):t;
};


K.missedOf=function(fm){
var n=0;
(fm&&Array.isArray(fm.innings)?fm.innings:[]).forEach(function(inn){
var pf=inn&&inn.playerField;
if(pf&&typeof pf.stMissed==='number')n+=pf.stMissed;
});
return n;
};

function pick(list,salt){return list[Math.abs(Math.floor(num(salt,0)))%list.length];}
K.line=function(kind,salt,who){
var L=LINES[kind]||LINES.missed,s=pick(L,salt);
if(TC.Pron&&typeof TC.Pron.fill==='function'){try{return TC.Pron.fill(s,who||null);}catch(e){}}
return s.replace(/\{He\}/g,'He').replace(/\{he\}/g,'he').replace(/\{His\}/g,'His').replace(/\{his\}/g,'his').replace(/\{him\}/g,'him');
};


var COACH_KEY='tonk.keeper.v1',seen=null;
function store(){try{return root.localStorage||null;}catch(e){return null;}}
function seenNow(){
if(seen)return seen;
seen={};
try{var s=store(),raw=s?s.getItem(COACH_KEY):null,o=raw?JSON.parse(raw):null;if(o&&typeof o==='object'&&o.seen)seen=o.seen;}catch(e){seen={};}
return seen;
}
K.coach=function(kind){
if(!COACH[kind])return null;
var S=seenNow();
if(S[kind])return null;
S[kind]=1;
try{var s=store();if(s)s.setItem(COACH_KEY,JSON.stringify({v:1,seen:S}));}catch(e){}
return COACH[kind];
};
K.coachReset=function(){seen={};try{var s=store();if(s)s.removeItem(COACH_KEY);}catch(e){}};





var M={on:false};
function CU(){return TC.CatchUI||null;}
function cu(fn){var c=CU();if(c&&typeof c[fn]==='function'){try{return c[fn].apply(c,Array.prototype.slice.call(arguments,1));}catch(e){}}return undefined;}
K.moment={

open:function(o){
o=o||{};
M={on:true,onTap:typeof o.onTap==='function'?o.onTap:null,tapped:false};

var FB=TC.FieldButton,press=function(x,y,t){if(M.on&& !M.tapped&&M.onTap){M.tapped=true;M.onTap(t);}};
cu('setHandlers',{
press:press,
down:function(x,y,t){if(!FB||FB.whole())press(x,y,t);},
move:function(){},up:function(){},
key:function(name,t){if(name==='tap'&&M.on&& !M.tapped&&M.onTap){M.tapped=true;M.onTap(t);}}
});
cu('open',{kind:'stumping',tag:'STUMPING!',where:'HE IS DOWN THE TRACK',level:'',levelTone:''});
cu('prompt','GLOVES READY',o.coach||'PRESS AS THE BALL HITS YOUR GLOVES','');
if(FB)FB.set('STUMP','ready');
return true;
},
ring:function(o){
if(!M.on)return;
cu('ring',o);
if(TC.FieldButton)TC.FieldButton.set('STUMP',o&&o.on&& !M.tapped?'lit':'ready');
},
prompt:function(text,kicker,tone){if(M.on)cu('prompt',text,kicker,tone);},
result:function(o){if(M.on){M.tapped=true;if(TC.FieldButton)TC.FieldButton.set(null);cu('result',o);}},
isOpen:function(){return!!M.on;},
close:function(hard){if(!M.on)return;M.on=false;M.onTap=null;cu('setHandlers',{});cu('close',!!hard);}
};

K.toScreen=function(W,x,y,z){
var cam=W&&W.camera;
if(!cam||typeof THREE==='undefined')return null;
if(!K._v)K._v=new THREE.Vector3();
var v=K._v;
cam.updateMatrixWorld();
v.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
var depth= -v.z;
if(depth<=0.05)return null;
v.set(x,y,z).project(cam);
var el=W.renderer&&W.renderer.domElement;
var rect=el&&el.getBoundingClientRect?el.getBoundingClientRect():{left:0,top:0,width:root.innerWidth||800,height:root.innerHeight||600};
var ppm=(rect.height/2)/(Math.tan((cam.fov||50)*Math.PI/360)*depth);
return{x:rect.left+(v.x+1)/2*rect.width,y:rect.top+(1-v.y)/2*rect.height,depth:depth,ppm:ppm};
};
K._clone=clone;
})(typeof window!=='undefined'?window:globalThis);
