



































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var KEY='tonk.famous.v1';
var DAY_MS=86400000,D_FROM=Math.floor(Date.UTC(2026,10,29)/DAY_MS);

var RIVALRIES=[
['IND','PAK',26,0.8],
['ENG','AUS',11,0.5],
['IND','AUS',11,0.8],
['IND','ENG',8,0.8],
['NZL','IND',6,0.2],
['SRI','IND',6,0.2],
['RSA','AUS',5,0.5],
['PAK','ENG',5,0.75],
['BAN','IND',5,0.2],
['RSA','IND',4,0.2],
['PAK','AUS',4,0.75],
['WIN','ENG',4,0.5],
['AFG','PAK',3,0.25],
['NZL','AUS',3,0.5],
['SRI','PAK',2,0.25],
['WIN','IND',2,0.2]
];

function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;}
function rngOf(seed){
var a=seed>>>0;
return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
}
function keyOf(a,b){return a<b?a+'-'+b:b+'-'+a;}
function D(){return TC.Data||null;}
function nationName(code){
var P=TC.ProData,n=null;
try{n=P&&typeof P.nation==='function'?P.nation(code):null;}catch(e){n=null;}
if(n&&n.name)return n.name;
var t=teamOf(code);
return t?t.name:code;
}
function teamOf(code){
var d=D();
if(!d||typeof d.nationalTeams!=='function')return null;
var list=d.nationalTeams()||[];
for(var i=0;i<list.length;i++)if(list[i].id===code)return list[i];
return null;
}
function available(){var d=D();try{return!!(d&&typeof d.nationalTeams==='function'&&d.nationalTeams().length);}catch(e){return false;}}


function pick(seed,o){
o=o||{};
var r=rngOf(((seed>>>0)^0xFA3005)>>>0),team=typeof o.team==='string'?o.team.toUpperCase():'';
var pool=RIVALRIES.filter(function(x){return keyOf(x[0],x[1])!==o.avoid;});
var mine=team?pool.filter(function(x){return x[0]===team||x[1]===team;}):[];
if(mine.length)pool=mine;
if(!pool.length)pool=RIVALRIES.slice();
var tot=0,i;
for(i=0;i<pool.length;i++)tot+=pool[i][2];
var x=r()*tot,row=pool[pool.length-1];
for(i=0;i<pool.length;i++){x-=pool[i][2];if(x<0){row=pool[i];break;}}
var a=row[0],b=row[1];
if(mine.length){if(b===team){a=row[1];b=row[0];}}
else if(r()>=row[3]){a=row[1];b=row[0];}
return{a:a,b:b,key:keyOf(a,b),name:nationName(a)+' v '+nationName(b)};
}

function lsGet(){try{var v=root.localStorage&&root.localStorage.getItem(KEY);var o=v?JSON.parse(v):null;return o&&typeof o==='object'?o:{};}catch(e){return{};}}
function lsSet(o){try{if(root.localStorage)root.localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}}

function next(o){
o=o||{};
if(!available())return null;
var seed=(typeof o.seed==='number'&&isFinite(o.seed)?o.seed>>>0:0)||((Date.now()^Math.floor(Math.random()*4294967295))>>>0)||1;
var mem=lsGet(),p=pick(seed,{avoid:typeof mem.last==='string'?mem.last:null,team:o.team});
mem.last=p.key;mem.n=((mem.n|0)+1)%1000000;
lsSet(mem);
return p;
}


var DAYS={from:D_FROM,list:[]};
function forDay(dn,from){
from=typeof from==='number'?from:D_FROM;
if(DAYS.from!==from)DAYS={from:from,list:[]};
var i=Math.floor(dn)-from;
if(!(i>=0))return null;
while(DAYS.list.length<=i){
var k=DAYS.list.length,prev=k?DAYS.list[k-1].key:null;
DAYS.list.push(pick(hash('tonk.daily.famous:'+(from+k)),{avoid:prev}));
}
return DAYS.list[i];
}


function avg(r,ks){var s=0;for(var i=0;i<ks.length;i++)s+= +r[ks[i]]||0;return s/ks.length;}
var BAT=['timing','power','placement','vsPace','vsSpin','temperament'],BOWL=['accuracy','movement','variation'];
function stars(code,n){
n=n>0?n|0:2;
var Pro=TC.Pro,sq=null,out=[];
try{sq=Pro&&typeof Pro.realSquad==='function'?Pro.realSquad(code,'T20'):null;}catch(e){sq=null;}
var ps=sq&&Array.isArray(sq.players)?sq.players:null;
if(ps&&ps.length&&ps[0].ratings){
var bat=null,bowl=null,bs= -1,ws= -1;
ps.forEach(function(p){
if(!p|| !p.ratings)return;
var b=avg(p.ratings,BAT)+(p.star?3:0),w=p.bowl?avg(p.ratings,BOWL)+(+p.ratings.pace||0)*0.25+(p.star?3:0): -1;
if(!p.bowl||p.role==='allrounder'){if(b>bs){bs=b;bat=p;}}
if(p.bowl&&w>ws){ws=w;bowl=p;}
});
if(bat)out.push({name:String(bat.name),short:String(bat.short||bat.name),kind:'bat'});
if(bowl&&bowl!==bat)out.push({name:String(bowl.name),short:String(bowl.short||bowl.name),kind:'bowl'});
}else{
var t=teamOf(code);
(t?t.players:[]).forEach(function(p){if(p.star&&out.length<n)out.push({name:p.name,short:p.short||p.name,kind:p.bowl?'bowl':'bat'});});
}
return out.slice(0,n);
}

function cardName(nm){
var w=String(nm||'').split(/\s+/);
if(w.length<2|| /^[A-Z]{1,2}\.?$/.test(w[0]))return w.join(' ');
return w[0].charAt(0).toUpperCase()+'. '+w.slice(1).join(' ');
}




function starLine(a,b,seed,full){
var bowl=((seed>>>0)&1)===1,la=stars(a,2),lb=stars(b,2);
var sa=(bowl&&la[1])||la[0],sb=(bowl&&lb[1])||lb[0];
if(!sa|| !sb)return null;
if(full)return'Stars: '+sa.name+' for '+nationName(a)+', '+sb.name+' for '+nationName(b)+'.';
return'Stars: '+cardName(sa.name)+' v '+cardName(sb.name)+'.';
}

TC.FamousSides={RIVALRIES:RIVALRIES,D_FROM:D_FROM,KEY:KEY,pick:pick,next:next,forDay:forDay,stars:stars,starLine:starLine,cardName:cardName,
available:available,keyOf:keyOf,nationName:nationName};
})(typeof window!=='undefined'?window:globalThis);
