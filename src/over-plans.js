











































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function r4(v){return Math.round(v*10000)/10000;}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function hash32(s){
var h=0x811c9dc5;
s=String(s);
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul?Math.imul(h,0x01000193):(h*0x01000193)|0;}
h^=h>>>15;h=Math.imul?Math.imul(h,0x2c1b3c6d):h;h^=h>>>12;
return h>>>0;
}

var TUNING={
on:true,
s:{rookie:0.95,easy:0.85,normal:0.8,hard:0.75},
acc:[0.7,0.3],
floor:0.25,
minS:0.3,
repeat:0.35,
swingMin:0.3,
delay:1.6
};

var LEN_KEYS=['yorker','full','good','short','bouncer'],LINE_KEYS=['off','middle','leg'];
var SHORT=['short','bouncer'];



var PLANS={
swing:{kind:'pace',pay:3,say:['mv'],asks:[{mv:'away',line:'off'},{mv:'away',line:'off'},{mv:'away',line:'off'},{mv:'in',line:'middle'}]},
shortfull:{kind:'pace',pay:2,say:['len'],asks:[{len:SHORT},{len:SHORT},{len:['full']}]},
channel:{kind:'pace',pay:2,say:['line'],asks:[{line:'off'},{line:'off'},{line:'middle'}]},
death:{kind:'pace',pay:2,say:['len','sl'],asks:[{len:['yorker'],line:'middle',wide:0},{len:['yorker'],line:'off',wide:2},{sl:'slower'}]},
bump:{kind:'pace',pay:1,gentle:true,say:['len'],asks:[{len:SHORT},{len:['full']}]},
flight:{kind:'spin',pay:2,gentle:true,say:['len','sl'],asks:[{len:['full'],spd:0.95},{len:['full'],spd:0.95},{len:['good','short'],sl:'stock',spd:1.08}]},
arm:{kind:'spin',pay:2,finger:true,say:['line'],asks:[{line:'off'},{line:'off'},{line:'middle',mm:0.45}]}
};

var MIND_MAP={yorkers:'death',wideyorker:'death',short:'shortfull',corridor:'channel',nopull:'channel',
nodrive:'channel',nocut:'swing',stumps:'flight',nosweep:'flight',wideoff:'arm'};
var FINGER={offspin:1,slowleft:1,leftarm:1,sla:1,orthodox:1};


function norm(o,keys){
var t=0,out={},i;
for(i=0;i<keys.length;i++)t+=Math.max(0,num(o[keys[i]],0));
for(i=0;i<keys.length;i++)out[keys[i]]=t>0?Math.max(0,num(o[keys[i]],0))/t:1/keys.length;
return out;
}

function eff(baseW,bias,keys){
var base=norm(baseW||{},keys),sum=0,k,i;
if(!bias||typeof bias!=='object')return base;
for(i=0;i<keys.length;i++){k=keys[i];if(has(bias,k)&& +bias[k]>0)sum+= +bias[k];}
if(!(sum>0))return base;
var scale=sum>1?sum:1,rest=1-sum/scale,out={};
for(i=0;i<keys.length;i++){k=keys[i];out[k]=(has(bias,k)&& +bias[k]>0? +bias[k]/scale:0)+rest*base[k];}
return out;
}
function restrict(base,F){
var t=0,out={},k;
for(k in base)if(has(base,k)&&F.indexOf(k)>=0)t+=base[k];
for(k in base)if(has(base,k))out[k]=t>0&&F.indexOf(k)>=0?base[k]/t:0;
return t>0?out:null;
}
function counts(asks){var np=0;for(var i=0;i<6;i++)if(asks[i])np++;return np;}
function sumR(base,asks){
var R={},k,i;
for(k in base)if(has(base,k))R[k]=0;
for(i=0;i<6;i++){
if(!asks[i])continue;
var r=restrict(base,asks[i]);
if(!r)return null;
for(k in r)if(has(r,k))R[k]+=r[k];
}
return R;
}

function cap(base,asks,floor){
var np=counts(asks),nf=6-np,R=sumR(base,asks),best=1,k;
if(!np)return 1;
if(!R||nf<=0)return 0;
var fl=num(floor,TUNING.floor);
for(k in base){
if(!has(base,k))continue;
var over=R[k]-np*base[k];
if(over>1e-9)best=Math.min(best,(1-fl)*nf*base[k]/over);
}
return clamp(best,0,1);
}

function reorder(base,asks,slot,s){
var np=counts(asks),nf=6-np,out={},k,t=0;
if(!np||nf<=0|| !(s>0))return base;
if(asks[slot]){
var r=restrict(base,asks[slot]);
if(!r)return base;
for(k in base)if(has(base,k))out[k]=(1-s)*base[k]+s*r[k];
}else{
var R=sumR(base,asks);
if(!R)return base;
for(k in base)if(has(base,k))out[k]=Math.max(0,(base[k]*(nf+np*s)-s*R[k])/nf);
}
for(k in out)t+=out[k];

for(k in out)out[k]=t>0?out[k]/t*(1+1e-9):base[k];
return out;
}

function factor(fs,slot,s){
var np=0,tot=0,i;
for(i=0;i<6;i++)if(typeof fs[i]==='number'){np++;tot+=1+s*(fs[i]-1);}
if(!np||np>=6)return 1;
if(typeof fs[slot]==='number')return r4(1+s*(fs[slot]-1));
return r4(Math.max(0,(6-tot)/(6-np)));
}
function asksOf(P,dim,map){
var out=[],any=false;
for(var i=0;i<6;i++){
var a=P.asks[i],v=a&&a[dim]!==undefined?a[dim]:null;
out.push(v===null?null:map?map(v):v);
if(v!==null)any=true;
}
return any?out:null;
}

function baseOf(opts,type){
var Ph=TC.Physics||{},b=opts&&opts.bias&&typeof opts.bias==='object'?opts.bias:null;
var t=type==='fast'||type==='medium'||type==='spin'?type:'medium';
var LW=Ph.LENGTH_WEIGHTS?Ph.LENGTH_WEIGHTS[t]:{yorker:1,full:3,good:4,short:1.5,bouncer:0.5};
var NW=Ph.LINE_WEIGHTS?Ph.LINE_WEIGHTS[t]:{off:46,middle:25,leg:26};
var SC=Ph.TUNING&&Ph.TUNING.slowerChance?num(Ph.TUNING.slowerChance[t],0.12):0.12;


var tl=typeof Ph.tiltFor==='function'&&opts?Ph.tiltFor(opts,t):null;
return{len:tilted(eff(LW,b&&b.length,LEN_KEYS),tl&&tl.length),line:tilted(eff(NW,b&&b.line,LINE_KEYS),tl&&tl.line),
lenMul:tl?tl.length:null,lineMul:tl?tl.line:null,
sl:{slower:clamp(b&&typeof b.slower==='number'?b.slower:SC,0,1)},
mv:{away:clamp(b&&typeof b.away==='number'?b.away:0.5,0,1)}};
}
function mulOf(mul,k){return mul&&typeof mul[k]==='number'&&mul[k]>=0?mul[k]:1;}
function tilted(dist,mul){
if(!mul)return dist;
var out={},k;
for(k in dist)if(has(dist,k))out[k]=dist[k]*mulOf(mul,k);
return norm(out,Object.keys(out));
}

function untilt(dist,mul){
if(!mul)return dist;
var out={},t=0,k;
for(k in dist)if(has(dist,k)){var m=mulOf(mul,k);out[k]=m>0?dist[k]/m:0;t+=out[k];}
for(k in out)out[k]=t>0?out[k]/t*(1+1e-9):dist[k];
return out;
}
function slDist(p){return{slower:p,stock:1-p};}
function mvDist(p){return{away:p,'in':1-p};}

function leans(P,base,s0){
var out={},a;
if((a=asksOf(P,'len')))out.len=Math.min(s0,cap(base.len,a));
if((a=asksOf(P,'line',function(v){return[v];})))out.line=Math.min(s0,cap(base.line,a));
if((a=asksOf(P,'sl',function(v){return[v];})))out.sl=Math.min(s0,cap(slDist(base.sl.slower),a));
if((a=asksOf(P,'mv',function(v){return[v];})))out.mv=Math.min(s0,cap(mvDist(base.mv.away),a));
for(var k in out)if(has(out,k)&&out[k]<TUNING.minS)return null;
out.f=s0;
return out;
}

function shape(id,slot,opts,type,s){
var P=PLANS[id],o={},k;
if(opts&&typeof opts==='object')for(k in opts)if(has(opts,k))o[k]=opts[k];
if(!P)return o;
var base=baseOf(opts,type),L=s&&typeof s==='object'?s:leans(P,base,num(s,0.8));
if(!L)return o;
var b={},ob=opts&&opts.bias&&typeof opts.bias==='object'?opts.bias:null,a;
if(ob)for(k in ob)if(has(ob,k))b[k]=ob[k];
if((a=asksOf(P,'len')))b.length=untilt(reorder(base.len,a,slot,L.len),base.lenMul);
if((a=asksOf(P,'line',function(v){return[v];})))b.line=untilt(reorder(base.line,a,slot,L.line),base.lineMul);
if((a=asksOf(P,'sl',function(v){return[v];})))b.slower=reorder(slDist(base.sl.slower),a,slot,L.sl).slower;
if((a=asksOf(P,'mv',function(v){return[v];})))b.away=reorder(mvDist(base.mv.away),a,slot,L.mv).away;
if((a=asksOf(P,'spd')))b.speedMul=r4(num(ob&&ob.speedMul,1)*factor(a,slot,L.f));
if((a=asksOf(P,'wide')))b.wideMul=factor(a,slot,L.f);
if((a=asksOf(P,'mm')))o.moveMul=r4(num(opts&&opts.moveMul,1)*factor(a,slot,L.f));
o.bias=b;
return o;
}



function pick(o,base,last){
var type=o.type==='spin'?'spin':'pace',r=o.ratings||{},diff=o.diff||'normal';
var acc=num(r.accuracy,65)/99,pace=num(r.pace,65)/99,move=num(r.movement,65)/99,vari=num(r.variation,60)/99;
var s0=num(TUNING.s[diff],0.8)*(TUNING.acc[0]+TUNING.acc[1]*acc);
var gentle=diff==='rookie',phase=o.phase||'middle',w={},id;
if(type==='pace'){
if(gentle)w.bump=1;
else if(phase==='death'){w.death=3;w.shortfull=0.8+pace;w.channel=0.4;}
else{
var cs=o.conditions&&typeof o.conditions.swing==='number'?Math.max(0,o.conditions.swing-1)*2:0;
w.swing=1+2*Math.max(0,move-0.5)+(phase==='pp'?1:0)+cs;
w.shortfull=1+2*Math.max(0,pace-0.5)+(num(o.batterBalls,20)<6?0.8:0);
w.channel=1+2*Math.max(0,acc-0.5)+(o.format==='TEST'||o.format==='ODI'?0.6:0);
}
}else{
w.flight=1+1.5*Math.max(0,vari-0.5)+(phase==='death'?1:0);
if(!gentle&&FINGER[o.style])w.arm=1+1.5*Math.max(0,acc-0.5);
}
if(!gentle){
var wk=o.weak;
if(wk==='short'&&w.shortfull)w.shortfull+=1.5;
if(wk==='full'){if(w.shortfull)w.shortfull+=0.5;if(w.death)w.death+=1;}
if(wk==='channel'){if(w.channel)w.channel+=1.5;if(w.swing)w.swing+=0.8;}
if(wk==='spin'&&w.flight)w.flight+=1;
var mp=o.mindPlan&&MIND_MAP[o.mindPlan];
if(mp&&w[mp])w[mp]+=3;
}
var ids=[],ws=[],tot=0;
for(id in w){
if(!has(w,id)|| !(w[id]>0)|| !PLANS[id])continue;
if(!leans(PLANS[id],base,s0))continue;
var x=w[id]*(id===last?TUNING.repeat:1);
ids.push(id);ws.push(x);tot+=x;
}
if(!ids.length)return null;
var u=(hash32('oplan|'+o.key)/4294967296)*tot;
for(var i=0;i<ids.length;i++){u-=ws[i];if(u<0)return ids[i];}
return ids[ids.length-1];
}


function weakOf(heat,type,ctx){
var out={weak:null,mindPlan:null},kind=type==='spin'?'spin':'pace';
var m=heat&&heat.mind&&typeof heat.mind==='object'?heat.mind:null;
try{
if(m&&m.plan&&m.plan[kind]&&m.plan[kind].id)out.mindPlan=m.plan[kind].id;
else if(m&&TC.Mind&&typeof TC.Mind.brief==='function'){var br=TC.Mind.brief(m);if(br&&br.id)out.mindPlan=br.id;}
}catch(e){}
var rv=ctx&&ctx.rival&&ctx.rival.plan&&ctx.rival.plan.target?ctx.rival.plan.target:null;
if(rv&&rv.length)out.weak=rv.length==='short'||rv.length==='bouncer'?'short':rv.length==='full'||rv.length==='yorker'?'full':null;
if(!out.weak&&rv&&rv.line==='off')out.weak='channel';
if(!out.weak&&kind==='spin'&&ctx&&ctx.batterRatings&&num(ctx.batterRatings.vsSpin,60)<45)out.weak='spin';
return out;
}


function mem(){return{key:null,id:null,seen:[],said:false,last:{},s:null};}

function ballOpts(M,o){
if(!TUNING.on|| !M|| !o||typeof o.key!=='string')return o?o.opts:undefined;
var base=baseOf(o.opts,o.type);
if(M.key!==o.key){
M.key=o.key;M.seen=[];M.said=false;M.wy=false;
var bk=String(o.bowlerKey||'');
M.id=pick(o,base,M.last[bk]||null);
if(bk)M.last[bk]=M.id;
M.s=null;
}
if(!M.id)return o.opts;
var r=o.ratings||{},acc=num(r.accuracy,65)/99;
var s0=num(TUNING.s[o.diff||'normal'],0.8)*(TUNING.acc[0]+TUNING.acc[1]*acc);
var L=leans(PLANS[M.id],base,s0);
if(!L)return o.opts;
return shape(M.id,clamp(o.slot|0,0,5),o.opts,o.type,L);
}
function stamp(d,M,slot){
if(d&&M&&M.id&&M.key)d.oplan={key:M.key,id:M.id,slot:clamp(slot|0,0,5)};
return d;
}

function did(a,d,say){
if(!a)return true;
var on=function(k){return!say||say.indexOf(k)>=0;};
if(on('len')&&a.len&&a.len.indexOf(d.length)<0)return false;
if(on('line')&&a.line&& !(d.line===a.line||(a.wide>1&&d.wideYorker)))return false;
if(on('mv')&&a.mv==='away'&& !(num(d.swing,0)>=TUNING.swingMin))return false;
if(on('mv')&&a.mv==='in'&& !(num(d.swing,0)<= -TUNING.swingMin))return false;
var slow=d.variation==='slower'||d.variation==='knuckle';
if(on('sl')&&a.sl==='slower'&& !slow)return false;
if(on('sl')&&a.sl==='stock'&&slow)return false;
return true;
}
var OUTCOME={bowled:'Bowled.',played_on:'Played on.',lbw:'LBW.',caught:'Caught.',caught_behind:'Caught behind.',
stumped:'Stumped.',hit_wicket:'Hit wicket.',beaten:'Beaten.',four:'Saw it coming. Four.',six:'Saw it coming. Six.'};
function setUp(id,M){
switch(id){
case'swing':return'Three away, then the one that came back.';
case'shortfull':return'Short, short, then the full one.';
case'bump':return'One short, then the full one.';
case'channel':return'Outside off, outside off, then one at the stumps.';
case'death':return M&&M.wy?'Yorker, wide yorker, then the slower ball.':'Two yorkers, then the slower ball.';
case'flight':return'Flight, flight, then the quicker one.';
case'arm':return'Two outside off, then the arm ball.';
}
return null;
}


function after(M,d,br,outcome){
if(!M|| !M.id|| !d|| !d.oplan||d.oplan.key!==M.key||d.oplan.id!==M.id|| !br)return null;
if(br.extrasType==='wide'||br.extrasType==='noball')return null;
var P=PLANS[M.id],slot=d.oplan.slot,a=P.asks[slot];
if(a)M.seen[slot]=did(a,d,P.say)?1:0;
if(M.id==='death'&&slot===1)M.wy= !!d.wideYorker;
if(slot!==P.pay||M.said)return null;
for(var i=0;i<=P.pay;i++)if(M.seen[i]!==1)return null;
if(outcome==='run_out')return null;
var tail=OUTCOME[outcome];
if(!tail)return null;
M.said=true;
return setUp(M.id,M)+' '+tail;
}




function springs(M,d){
if(!M|| !M.id||M.said|| !d|| !d.oplan||d.oplan.key!==M.key||d.oplan.id!==M.id)return null;
if(d.isWide||d.isNoBall)return null;
var P=PLANS[M.id],slot=d.oplan.slot;
if(!P||slot!==P.pay)return null;
for(var i=0;i<P.pay;i++)if(M.seen[i]!==1)return null;
return did(P.asks[slot],d,P.say)?M.id:null;
}

TC.OverPlan={
TUNING:TUNING,PLANS:PLANS,MIND_MAP:MIND_MAP,
mem:mem,ballOpts:ballOpts,stamp:stamp,after:after,weakOf:weakOf,springs:springs,
pick:pick,shape:shape,leans:leans,baseOf:baseOf,reorder:reorder,cap:cap,factor:factor,did:did,setUp:setUp
};
})(typeof window!=='undefined'?window:globalThis);
