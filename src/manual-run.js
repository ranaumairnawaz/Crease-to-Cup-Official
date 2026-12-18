



































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var MR=TC.ManualRun={};
var C=TC.Config,RUN=C.RUNNING,F=C.FIELDER,P=C.PITCH;

var TUNING={
REACT:0.12,
EARLY:0.3,
BACKUP:{T20:0.7,ODI:0.86,TEST:0.94},
STAND:0.2,
HOME:{A:0.33,B:0.27},
PUSH:0.042,
LEGS:{T20:1.112,ODI:1.132,TEST:1.17},HARD:{T20:0.025,ODI:0.01,TEST:0.02},
UP_Y:4,
BREAK:0.15,
TURN:0.3,
TURN_MAX:0.5,
SAFE:0.02,
NO:{T20: -0.048,ODI: -0.046,TEST: -0.045},
DEAD: -0.75,


OUT:{up:4,held:1},
DROP:{up:{T20:0.1,ODI:0.1,TEST:0.3},held: -0.3},
AFTER:0.5
};
MR.TUNING=TUNING;

function num(v){return typeof v==='number'&&isFinite(v);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

MR.on=function(settings){return!!settings&&settings.running==='manual';};

MR.mulOf=function(contact,mods){
var m=mods&&num(mods.runTimeMul)?clamp(mods.runTimeMul,0.5,1.5):1;
var f=contact&&contact.format&&C.FORMATS?C.FORMATS[contact.format]:null;
if(f&&num(f.runMul)&&f.runMul>0)m=clamp(m*f.runMul,0.5,1.5);
return m;
};


MR.partner=function(fielders){
var I=fielders&&fielders.length&&TC.Fielding&&TC.Fielding.fieldIntent?TC.Fielding.fieldIntent(fielders):null;
return!I?'set':I.out<=TUNING.OUT.held||I.front>0?'held':I.out>=TUNING.OUT.up?'up':'set';
};

MR.dropOf=function(contact,fielders,format){
if(!contact||contact.stroke!=='block'||(contact.edge&&contact.edge!=='none'))return 0;
var how=MR.partner(fielders),g=contact.timing?contact.timing.grade:null,D=TUNING.DROP;
if(how==='held')return D.held;
return how==='up'&&(g==='perfect'||g==='good')?D.up[format]||D.up.T20:0;
};

MR.begin=function(play,o){
if(!play|| !play.result)return null;
var m=(o&&o.mul>0?o.mul:1)*(o&&TUNING.LEGS[o.format]?TUNING.LEGS[o.format]+(o.difficulty==='hard'?TUNING.HARD[o.format]:0):1),th=play.throw||null,got=num(play.collectT)?play.collectT:null;
var S={mul:m,first:(RUN.FIRST_RUN_S-0.3)*m-(o&&o.contact?MR.dropOf(o.contact,o.fielders,o.format):0),next:RUN.NEXT_RUN_S*m,max:RUN.MAX_RUNS,
air:num(play.catchT)?play.catchT:null,caught:play.result==='caught'&& !play.freeHit,
got:got,tBack:Infinity,tB:Infinity,end:'A',direct:false,
lesson: !!(o&&o.lesson),rope:null,up:null,dead:num(play.endT)?play.endT:6,
back:(o&&TUNING.BACKUP[o.format])||0.7,no:(o&&TUNING.NO[o.format])||TUNING.NO.T20,runs:0,legs:[],cur:null,want:false,out:null,broken:false,last:0,t:0,calls:0};

var hit=o&&o.hit,fb=hit&&hit.firstBounce?hit.firstBounce.t:null,rp=hit&&hit.boundary?hit.boundary.t:null;
if(S.air!==null)S.up=S.air;
else if(hit&&hit.apex&&hit.apex.y>TUNING.UP_Y)S.up=fb!==null?fb:rp;

if(play.result==='six'||play.result==='four'){if(rp===null)return null;S.rope=rp;return S;}
if(th){
S.tBack=th.arriveT;S.tB=th.arriveT+TUNING.BREAK;S.end=th.toEnd==='striker'?'A':'B';
}else if(got!==null&&play.collectPos){

var p=play.collectPos,da=Math.sqrt(p.x*p.x+(p.z-P.STRIKER_STUMPS_Z)*(p.z-P.STRIKER_STUMPS_Z)),
db=Math.sqrt(p.x*p.x+(p.z-P.BOWLER_STUMPS_Z)*(p.z-P.BOWLER_STUMPS_Z)),d=Math.min(da,db);
S.end=da<=db?'A':'B';S.direct=true;
S.tBack=got+F.GATHER_S;
S.tB=S.tBack+Math.max(0.22,d/F.THROW_SPEED);


if(play.ringSingle&&play.runTimes&&play.runTimes.length){
S.tB=Math.max(S.tB,play.runTimes[0].endT+TUNING.SAFE);
S.tBack=S.tB-Math.max(0.22,d/F.THROW_SPEED);
}
}
return S;
};


function startOf(S,t){return Math.max(TUNING.EARLY,t+TUNING.REACT+(S.legs.length?TUNING.STAND:0));}

function lenOf(S,s){
return S.legs.length?S.next:S.first-Math.min(S.back,Math.max(0,s-TUNING.EARLY));
}
function callEnd(S,t){var s=startOf(S,t);return s+lenOf(S,s);}
function start(S,t){
var e=t+lenOf(S,t),g=spare(S,e);
if(g<0&&g>= -TUNING.PUSH&& !S.broken)e+=g;
S.cur={s:t,e:e,d:e-t,p:S.runs,bT:null,bS:0};
S.legs.push(S.cur);
}

function spare(S,e){return S.tB-(e-TUNING.HOME[S.end]);}


function share(t,dur){
var ta=Math.min(0.32,dur*0.3),td=Math.min(0.26,dur*0.25),v=1/Math.max(0.05,dur-ta/2-td/2);
if(t<=0)return 0;
if(t>=dur)return 1;
if(t<ta)return v*t*t/(2*ta);
if(t<dur-td)return v*(ta/2+t-ta);
var tau=t-(dur-td);
return clamp(v*(ta/2+(dur-ta-td)+tau-tau*tau/(2*td)),0,1);
}
MR.share=share;

function live(S,t){return!S.out&& !S.broken&&t<S.tBack&& !(S.rope!==null&&t>=S.rope);}

function homeAt(c,t){return t+TUNING.TURN+Math.max(0.35,(c.e-c.s)*share(t-c.s,c.e-c.s)+0.2);}
MR.can=function(S,t){
var o={run:false,back:false},c=S?S.cur:null;
if(!S||S.out)return o;
o.run=live(S,t)&& !S.want&&S.runs+(c&&c.bT===null?1:0)<S.max&& !(c&&c.bT!==null);
o.back=S.want|| !!(c&&c.bT===null&& !S.broken&&t>c.s&&share(t-c.s,c.e-c.s)<=TUNING.TURN_MAX&&spare(S,homeAt(c,t))>=0);
return o;
};
MR.press=function(S,t){
if(!S)return null;
if(!MR.can(S,t).run)return null;
S.calls++;
if(MR.spare(S,t)<(S.lesson?TUNING.SAFE:S.no))return'no';
if(S.cur){S.want=true;return'more';}
start(S,startOf(S,t));
return'run';
};
MR.back=function(S,t){
if(!S|| !MR.can(S,t).back)return null;
if(S.want){S.want=false;return'drop';}
var c=S.cur,e=homeAt(c,t);
c.bS=share(t-c.s,c.e-c.s);
c.bT=t;c.e=e;
return'turn';
};


function manFor(S){
var c=S.cur,atA=c.p%2===0;
var strikerTo=atA===(c.bT===null)?'B':'A';
return strikerTo!==S.end;
}
MR.step=function(S,t){
var ev=[];
if(!S)return ev;
var guard=0;
while(guard++ <12){
var c=S.cur,at=Infinity,what=null;
if(S.caught&&S.air!==null&&S.air<=t){S.out={caught:true};S.cur=null;S.want=false;S.last=S.air;break;}
if(S.out)break;
if(c&&c.e<at){at=c.e;what='home';}
if(!S.broken&&S.tB<at){at=S.tB;what='ball';}
if(!(at<=t)||what===null)break;
if(what==='ball'){
S.broken=true;S.want=false;
S.last=Math.max(S.last,at);
if(c){
var gap=spare(S,c.e);
if(gap< -1e-6){
S.out={nonStriker:manFor(S),end:S.end,t:at,gap: -gap,p:c.p};
ev.push({type:'out',t:at,gap: -gap});
break;
}
ev.push({type:'safe',t:at,gap:gap});
}
}else{
S.cur=null;S.last=at;
if(c.bT!==null)ev.push({type:'back',t:at});
else{
S.runs++;
ev.push({type:'run',t:at,n:S.runs});
if(S.want){S.want=false;if(S.runs<S.max)start(S,at);}
}
}
}
S.t=Math.max(S.t,t);
return ev;
};


MR.sign=function(S,t){
if(!S||S.out||S.broken)return null;
if(S.up!==null&&t<S.up)return'air';
var c=S.cur,e;
if(c&&c.bT!==null)e=c.e+TUNING.REACT+TUNING.STAND+S.next;
else if(c)e=c.e+S.next;
else e=callEnd(S,t);
var g=spare(S,e);
return g>=TUNING.SAFE?'safe':g>S.no?'risky':'no';
};

MR.spare=function(S,t){
var c=S.cur;
return spare(S,c?c.e+S.next:callEnd(S,t));
};
MR.running=function(S){return!!(S&&S.cur&& !S.out);};

MR.over=function(S,t){
if(!S)return true;
if(S.out)return true;
if(S.rope!==null)return t>=S.rope;
if(S.cur)return false;
if(S.broken||S.runs>=S.max)return true;
if(S.got===null)return t>=S.dead;
return t>=S.got&&spare(S,callEnd(S,t))<TUNING.DEAD;
};

MR.copy=function(S){
var o={},k;
for(k in S)if(Object.prototype.hasOwnProperty.call(S,k))o[k]=S[k];
o.legs=S.legs.map(function(g){return{s:g.s,e:g.e,d:g.d,p:g.p,bT:g.bT,bS:g.bS};});
o.cur=S.cur?o.legs[o.legs.length-1]:null;
return o;
};

MR.settle=function(S){
var guard=0;
if(S&&S.caught&&S.air!==null)MR.step(S,S.air);
while(S&&S.cur&& !S.out&&guard++ <12)MR.step(S,S.broken?S.cur.e:Math.min(S.cur.e,S.tB));
return S;
};



MR.legs=function(S){
var L=[],i,g;
for(i=0;S&&i<S.legs.length;i++){g=S.legs[i];L.push({startT:g.s,endT:g.e,dur:g.d,p:g.p,bT:g.bT});}
return L;
};
MR.apply=function(S,play){
var o={},k,i;
for(k in play)if(Object.prototype.hasOwnProperty.call(play,k))o[k]=play[k];
if(!S||S.rope!==null)return o;
o.runOut=null;o.manual=true;
if(S.caught){o.runs=0;o.runTimes=[];return o;}
o.runs=S.runs;o.runTimes=[];o.legs=MR.legs(S);
for(i=0;i<S.legs.length;i++){
var g=S.legs[i],done=g!==S.cur&&g.bT===null&& !(S.out&&i===S.legs.length-1);
if(done)o.runTimes.push({startT:g.s,endT:g.e});
}
o.runOut=S.out?{nonStriker: !!S.out.nonStriker,end:S.out.end,t:S.out.t,gap:S.out.gap}:null;
return o;
};


MR.doomed=function(S){
var c=S&& !S.out&&S.rope===null?S.cur:null,g=c?spare(S,c.e):0;
if(!c||S.broken||g>= -1e-6)return null;
return{late: -g,end:S.end,outFrom:manFor(S)?'B':'A',p:c.p};
};
})(typeof window!=='undefined'?window:globalThis);
