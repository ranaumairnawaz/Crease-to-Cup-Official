















































(function(TC){
'use strict';
var C=TC.Calm={};
var KEY='tonk.calm.v1';
var IO=null,REC=null,MADE=false;
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function io(){
if(IO)return IO;
try{return typeof localStorage!=='undefined'?localStorage:null;}catch(e){return null;}
}
function pad(n){return(n<10?'0':'')+n;}
function dayKey(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function dayNum(k){var m= /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(k||''));return m?Math.round(Date.UTC(+m[1],+m[2]-1,+m[3])/86400000):NaN;}
C.dayKey=dayKey;

var MARKS=['tonk.settings.v1','tonk.ftue.v1','tonk.tutorial.v1'],BIG=['tonk.pro.v1','tonk.mgr.v1','tonk.modes.v1'];
function playedBefore(s){
var i,v;
for(i=0;i<MARKS.length;i++){try{v=s?s.getItem(MARKS[i]):null;}catch(e){v=null;}if(v)return true;}
var SV=TC.Saves;
for(i=0;i<BIG.length;i++){
try{v=SV&&typeof SV.getItem==='function'?SV.getItem(BIG[i]):(s?s.getItem(BIG[i]):null);}catch(e2){v=null;}
if(v)return true;
}
return false;
}
function write(){var s=io();try{if(s&&REC)s.setItem(KEY,JSON.stringify(REC));}catch(e){}}

C.boot=function(now){
if(REC)return REC;
var s=io(),raw=null;
try{raw=s?s.getItem(KEY):null;}catch(e){raw=null;}
try{REC=raw?JSON.parse(raw):null;}catch(e2){REC=null;}
if(!REC||typeof REC!=='object'||REC.v!==1){
var pre=playedBefore(s);
REC={v:1,all:pre,pre:pre,d0:dayKey(now),pick:null,tried:{},seen:{},spot:null};
MADE= !pre;
write();
}
if(!REC.tried||typeof REC.tried!=='object')REC.tried={};
if(!REC.seen||typeof REC.seen!=='object')REC.seen={};
if(!REC.d0)REC.d0=dayKey(now);
return REC;
};

C.useStorage=function(adapter){IO=adapter||null;REC=null;MADE=false;};
C.pre=function(){return!!C.boot().pre;};

C.firstLaunch=function(){C.boot();return MADE;};
C.showAll=function(){return!!C.boot().all;};
C.setShowAll=function(v){C.boot().all= !!v;write();return!!v;};

C.day=function(now){var n=dayNum(dayKey(now))-dayNum(C.boot().d0);return isFinite(n)&&n>0?n:0;};

C._qaDay=function(n){var d=new Date();d.setDate(d.getDate()-(n|0));C.boot().d0=dayKey(d);write();return C.boot().d0;};


function careerAll(p){
if(!p)return false;
if(p.retired||(p.custom&&typeof p.custom==='object')||(p.cheat&&typeof p.cheat==='object'))return true;
try{if(TC.ProChallenge&&typeof TC.ProChallenge.isChallenge==='function'&&TC.ProChallenge.isChallenge(p))return true;}catch(e){}
return!!(p.challenge&&typeof p.challenge==='object'&&p.challenge.id);
}
C.careerAll=careerAll;
C.everything=function(p){return C.showAll()||careerAll(p);};




var SECTIONS=[
{id:'points',at:1,name:'YOUR SKILL POINTS'},
{id:'press',at:2,name:'THE PRESS'},
{id:'daily',at:3,day:true,name:'TODAY\'S MISSIONS'},
{id:'bucket',at:3,name:'THE BUCKET LIST'}
];
C.SECTIONS=SECTIONS;
var SEED_AT=6;
function matchesOf(p){var m=p&&p.stats?Number(p.stats.matches):0;return isFinite(m)&&m>0?Math.floor(m):0;}
function flagsOf(p){if(!p.flags||typeof p.flags!=='object')p.flags={};return p.flags;}

C.hub=function(p,now){
var out={open:{},held:[],later:[],fresh:null,dirty:false};
if(!p)return out;
if(C.everything(p)){SECTIONS.forEach(function(s){out.open[s.id]=true;});return out;}
var F=flagsOf(p),m=matchesOf(p),today=dayKey(now),f=F.calm;
var seed=false;
if(!f||typeof f!=='object'||f.v!==1){f=F.calm={v:1,at:{}};out.dirty=true;seed=C.pre()||m>=SEED_AT;}
if(!f.at||typeof f.at!=='object'){f.at={};out.dirty=true;}
if(!f.d1&&m>=1){f.d1=today;out.dirty=true;}
var ret=m+'@'+today;
var due=function(s){return m>=s.at||(s.day&&m>=1&& !!f.d1&&f.d1!==today);};
SECTIONS.forEach(function(s){
if(typeof f.at[s.id]==='number'){out.open[s.id]=true;if(f.last===ret&&f.lastId===s.id)out.fresh=s.id;return;}
if(!due(s)){out.open[s.id]=false;out.later.push(s.id);return;}
if(seed||f.last!==ret){
f.at[s.id]=m;out.open[s.id]=true;out.dirty=true;
if(!seed){f.last=ret;f.lastId=s.id;out.fresh=s.id;}
return;
}
out.open[s.id]=false;out.held.push(s.id);
});
return out;
};


C.isOpen=function(p,id){
if(!p||C.everything(p))return true;
var f=p.flags&&p.flags.calm;
if(!f||typeof f!=='object'|| !f.at)return C.pre()||matchesOf(p)>=SEED_AT;
return typeof f.at[id]==='number';
};

C.revealAll=function(p){
if(!p)return false;
C.hub(p);
var f=flagsOf(p).calm,m=matchesOf(p),any=false;
if(!f|| !f.at)return false;
SECTIONS.forEach(function(s){if(typeof f.at[s.id]!=='number'){f.at[s.id]=m;any=true;}});
return any;
};
C.sectionName=function(id){for(var i=0;i<SECTIONS.length;i++)if(SECTIONS[i].id===id)return SECTIONS[i].name;return String(id).toUpperCase();};

C.newMax=function(p){return!C.everything(p)&&p&&(Number(p.season)||1)<=2?1:3;};
C.FOLD_AT=9;

C.foldHub=function(p){return!!p&& !C.everything(p)&&matchesOf(p)>=C.FOLD_AT;};


C.foldRecords=function(p){return!!p&& !C.everything(p)&&matchesOf(p)>=1;};


C.playFold=function(){return!C.showAll();};
C.oneNew=function(){return!C.showAll();};


function plural(n,a,b){return n+' '+(n===1?a:(b||a+'s'));}
var LABEL={normal:'TAP',advanced:'AIM',swipe:'SWIPE'};








function untilWords(u){var m= /(\d+) ([A-Z])([A-Z]+)/.exec(String(u||''));return m?'until '+m[1]+' '+m[2]+m[3].toLowerCase():'this summer';}
var TRY=[
{id:'sixsmash',title:'SIX SMASH',from:1,
why:function(c){return c.sixes>0?'You hit '+plural(c.sixes,'six','sixes')+' in the first chase. This one is sixes only.':'Sixes only. The further they go, the more they score.';}},
{id:'dsmash',title:'THE DAILY SMASH',from:2,door:true,
when:function(c,t){return((c.played||{}).sixsmash||0)>0||has(t||{},'sixsmash');},
why:function(){return'Six Smash with the same 20 balls for everyone today. Your first try counts.';}},
{id:'lastover',title:'LAST OVER TO WIN',from:2,why:function(){return'Six balls to win it. Each win asks for a little more.';}},
{id:'scenarios',title:'SCENARIOS',from:2,why:function(){return'Three real match moments, new every Monday. Win them for stars.';}},
{id:'controls',title:'TWO MORE WAYS TO BAT',from:2,when:function(c){return c.matches>=5;},
why:function(c){var mine=LABEL[c.scheme]||'TAP';var other=['TAP','SWIPE','AIM'].filter(function(x){return x!==mine;});return plural(c.matches,'match','matches')+' on '+mine+'. '+other.join(' and ')+' are the other two ways to bat. Six balls of each, then keep the one you like.';}},
{id:'series',title:'MAKE A SERIES',from:3,when:function(c){return c.matches>=3;},
why:function(c){return plural(c.matches,'match','matches')+' played. Now a series: any two sides, 3 or 5 matches, a trophy at the end.';}},
{id:'gully',title:'GULLY',from:4,why:function(){return'Street cricket in a lane with a tennis ball. The gate is six. Over the wall is out.';}},
{id:'seasons',title:'THE SUMMER OF TESTS',from:3,door:true,when:function(c){return!!c.season;},
why:function(c){return'Three Test goals, '+untilWords(c.season&&c.season.until)+'. All three earn a medal and a helmet.';}},
{id:'superover',title:'SUPER OVER',from:3,why:function(){return'One over each. A tie means another one.';}},
{id:'bowlout',title:'BOWL THEM OUT',from:3,why:function(){return'You bowl at the stumps. Hit them more often than they do.';}},
{id:'shotbook',title:'THE SHOT BOOK',from:4,when:function(c){return c.matches>=5;},
why:function(c){return(c.shots>0?'You have played '+c.shots+' of the 21 shots. ':'')+'The book shows every shot and ball, and when each one works.';}},
{id:'nets',title:'NETS',from:3,when:function(c){return typeof c.low==='number';},
why:function(c){return'You made '+plural(c.low,'run')+' last time. The nets have drills for that.';}},
{id:'worldcup',title:'WORLD CUP',from:4,why:function(){return'Pick a nation. Groups, knockouts and a final.';}},
{id:'pnp',title:'PASS & PLAY',from:4,when:function(c){return c.dow===0||c.dow===6;},why:function(){return'It\'s the weekend. Two players, one phone.';}},
{id:'manager',title:'MANAGER CAREER',from:4,when:function(c){return c.pro>=10;},
why:function(c){return plural(c.pro,'Pro match','Pro matches')+' played. In this one you pick the team and you don\'t bat.';}},
{id:'locker',title:'THE LOCKER',from:1,when:function(c){return!!c.cosmetic;},why:function(){return'You earned your first helmet or stumps. The Locker keeps them.';}}
];
C.TRY=TRY.map(function(t){return t.id;});

C.tryPick=function(ctx,tried){
ctx=ctx||{};
var played=ctx.played||{},t=tried||{};
for(var i=0;i<TRY.length;i++){
var x=TRY[i];
if((ctx.day||0)<x.from||(played[x.id]||0)>0||has(t,x.id))continue;
if(x.door&&ctx.all)continue;
if(x.when&& !x.when(ctx,t))continue;
return{id:x.id,title:x.title,why:x.why(ctx)};
}
return null;
};


C.today=function(ctx,now){
var R=C.boot(),k=dayKey(now);
ctx=ctx||{};
if(ctx.day===undefined)ctx.day=C.day(now);
if(ctx.all===undefined)ctx.all=C.showAll();
if(!C.spotFree('try',now))return null;
if(R.pick&&R.pick.day===k&&R.pick.id){
if(has(R.tried,R.pick.id)||((ctx.played||{})[R.pick.id]||0)>0)return null;
for(var i=0;i<TRY.length;i++)if(TRY[i].id===R.pick.id)return{id:R.pick.id,title:TRY[i].title,why:TRY[i].why(ctx)};
}

var done={},id;
for(id in R.tried)if(has(R.tried,id))done[id]=R.tried[id];
for(id in R.seen)if(has(R.seen,id)&&R.seen[id]!==k)done[id]=R.seen[id];
var pick=C.tryPick(ctx,done);
R.pick={day:k,id:pick?pick.id:null};
if(pick){if(!has(R.seen,pick.id))R.seen[pick.id]=k;C.claim('try',now);}
write();
return pick;
};

C.tried=function(id,now){var R=C.boot();R.tried[id]=dayKey(now);write();};





C.spotFree=function(id,now){var s=C.boot().spot;return!s||s.day!==dayKey(now)||s.id===id;};

C.claim=function(id,now){
var R=C.boot(),k=dayKey(now);
if(!C.spotFree(id,now))return false;
if(!R.spot||R.spot.day!==k||R.spot.id!==id){R.spot={day:k,id:id};write();}
return true;
};



C.doorOpen=function(id,played,now){
var R=C.boot(),k=dayKey(now),x=null;
for(var i=0;i<TRY.length;i++)if(TRY[i].id===id)x=TRY[i];
if(!x|| !x.door||C.showAll()||played>0||has(R.tried,id))return true;
return has(R.seen,id)&&R.seen[id]!==k;
};

C.order=function(){return TRY.map(function(t){return{id:t.id,title:t.title,from:t.from,door: !!t.door};});};







C.tipOk=function(id,liveId,calls){
if(!id)return false;
if(liveId&&liveId!==id)return false;
return!(calls>0);
};






C.toastSpot=function(r){
r=r||{};
var scr=r.screen||{top:0,bottom:0},box=r.box||{},hgt=Math.max(0,+(box.h||0)),PAD=6;
var fin=function(v){return typeof v==='number'&&isFinite(v);};
var footY=r.nav&&fin(r.nav.top)?r.nav.top-10:fin(box.bottom)?box.bottom:scr.bottom-10;
var bottom=Math.max(0,Math.round(scr.bottom-footY));
var cta=r.cta;
if(!cta|| !(cta.bottom>cta.top)||cta.bottom<=scr.top||cta.top>=scr.bottom)return{slot:'foot',bottom:bottom};
var top=footY-hgt;
if(footY<=cta.top-PAD||top>=cta.bottom+PAD)return{slot:'foot',bottom:bottom};
if(fin(box.left)&&fin(box.right)&&fin(cta.left)&&fin(cta.right)&&(box.right<=cta.left-PAD||box.left>=cta.right+PAD))return{slot:'foot',bottom:bottom};
var under=r.head&&fin(r.head.bottom)?r.head.bottom:scr.top;
return{slot:'top',top:Math.max(0,Math.round(under-scr.top+8))};
};





C.PACE_TIP={id:'pace-calm',text:'Want more time between balls? Settings \u2192 GAME \u2192 GAME PACE \u2192 RELAXED.'};



C.paceTip=function(o){
o=o||{};
if(o.pace!=='standard')return false;
return!!o.played&& !o.tutorial&& !o.nets&& !o.busy;
};
})((function(g){return(g.TC=g.TC||{});})(typeof window!=='undefined'?window:globalThis));
