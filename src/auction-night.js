




































(function(TC){
'use strict';
var AN={};
var FAST=0.4;
var PURSE=10000000;
var INC=[[100000,10000],[500000,25000],[1000000,50000],[2000000,100000],[1e15,200000]];
var BASES=[200000,150000,100000,75000,50000,30000,20000];

function num(v,d){var n=Number(v);return isFinite(n)?n:d===undefined?0:d;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function arr(v){return Array.isArray(v)?v:[];}
function str(v){return v===null||v===undefined?'':String(v);}
function hash(s){s=str(s);var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul?Math.imul(x,16777619):(x*16777619)|0;}return x>>>0;}
function rngFor(seed){
var a=hash(seed)||1;
return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
}
function fill(t,v){return str(t).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined&&v[k]!==null?String(v[k]):m;});}
function pick(list,seed){return list.length?list[hash(seed)%list.length]:'';}
function TUNE(){try{return TC.Manager&&TC.Manager.TUNE&&TC.Manager.TUNE.auction?TC.Manager.TUNE.auction:null;}catch(e){return null;}}
function incTable(){var T=TUNE();return T&&Array.isArray(T.inc)&&T.inc.length?T.inc:INC;}
function purse(){var T=TUNE();return T&&num(T.purse,0)>0?T.purse:PURSE;}

function inc(price){var I=incTable();for(var i=0;i<I.length;i++)if(price<I[i][0])return I[i][1];return I[I.length-1][1];}
function money(n){
if(TC.Pro&&typeof TC.Pro.money==='function'){try{return TC.Pro.money(n);}catch(e){}}
n=Math.max(0,Math.round(num(n,0)));
if(n>=999500)return'T$'+(Math.round(n/1e5)/10)+'M';
if(n>=1e4)return'T$'+Math.round(n/1e3)+'k';
return'T$'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
}
AN.money=money;
function PD(){return TC.ProData;}
function nationName(code){try{var n=PD()&&PD().nation?PD().nation(code):null;return n?n.name:str(code);}catch(e){return str(code);}}

function theNation(code){var n=nationName(code);return/^(USA|Netherlands|West Indies|UAE)$/.test(n)?'the '+n:n;}
var ROLE={batter:'batter',pace:'quick',spin:'spinner',allrounder_pace:'all-rounder',allrounder_spin:'all-rounder',allrounder:'all-rounder',keeper:'wicketkeeper'};
function roleWord(r,keeper){return keeper?'wicketkeeper':ROLE[r]||'cricketer';}
function aWord(w){return(/^[aeiou]/i.test(w)?'an ':'a ')+w;}
function shortOf(name){var p=str(name).trim().split(/\s+/);return p.length>1?p[0].charAt(0)+'. '+p.slice(1).join(' '):str(name);}
function surname(name){var p=str(name).trim().split(/\s+/);return p[p.length-1]||str(name);}

function baseFor(price,capped){
var m=price*0.3,b=BASES[BASES.length-1];
for(var i=0;i<BASES.length;i++)if(BASES[i]<=m){b=BASES[i];break;}
return capped?b:Math.min(b,50000);
}



function ladder(base,price,buyer,others){
base=Math.max(0,Math.round(num(base,0)));
price=Math.max(base,Math.round(num(price,base)));
var prices=[base];
for(var g=0;g<400&&prices[prices.length-1]<price;g++){var nx=prices[prices.length-1]+inc(prices[prices.length-1]);prices.push(nx>=price?price:nx);}
others=arr(others).filter(function(r){return r&&r!==buyer;});
var n=prices.length,out=[];
if(n===1|| !others.length){out.push([buyer,prices[n-1]]);return out;}
for(var i=0;i<n;i++){
var fromEnd=n-1-i,who;
if(fromEnd%2===0)who=buyer;
else who=others.length>1&&i<Math.floor(n/3)?others[1]:others[0];
out.push([who,prices[i]]);
}
return out;
}
AN.ladder=ladder;


var LINES={
open:['Lot {n}. {name}, {aRole} from {nation}. We start at {base}.','Lot {n}: {name}. {Role}, {age}. The bidding opens at {base}.',
'Lot {n}. {name}, {age}, {aRole}. {base} to start.'],
bid:['{price}, the {team}.','{price} with the {team}.','{price}. Thank you, {team}.','The {team}, {price}.'],
war:['{price}. The {team} again.','{price}. Neither side is blinking.','{price}. The {team} are not going away.','{price}. This is now a long conversation.'],
quiet:['Anyone at {base}? Take your time. Not too much time.','{base} for {short}. I will wait. I am paid by the hour.','{base}. A paddle, anyone. Any paddle.'],
going1:['Going once, at {price}.'],
going2:['Going twice.'],
sold:['Sold. The {team}, {price}.','Sold, to the {team}, for {price}.','Sold for {price}. The {team}.'],
big:['Sold, {price}. The {team} owner is smiling. The finance director is not.','Sold for {price}. The {team} came for {short} and got {short}.'],

unsold:['No bids. {short} will have to wait for next year.','Unsold. {short} will be back next year, at a lower price.'],
hisOpen:['Lot {n}. An uncapped {role} from {nation}, aged {age}: {name}. We start at {base}.','Lot {n}, the last of the night. {name}, {age}, uncapped. {base} to start.'],
hisSold:['Sold, to the {team}, for {price}. {name}. Remember the name.','Sold. The {team} have their uncapped pick: {name}, {price}.'],
hisLate:['There it is. The {team}, at {base}.','A paddle at the back. The {team}, {base}.'],

hisOpenCapped:['Lot {n}, the last of the night. {name}, {aRole} from {nation}, {age}. {base} to start.'],
hisQuiet:['{base} for {name}. Anyone? Take your time.','{base}. A paddle for {short}, anyone.'],
hisUnsold:['No bids. {name} is unsold tonight. At {age}, most players are.','Unsold. {short} goes onto the replacement list. At {age}, most players are.'],
hisUnsoldSenior:['No bids. {name} is unsold this year. His name stays on the replacement list.'],

hisHot:['A big season, and the room knows it.'],
hisCold:['A quiet season. The room has noticed.'],
hotOpen:['Lot {n}. {name}, {aRole} from {nation}, after a big season. {base} to start.','Lot {n}: {name}, {age}. In form, and every side here knows it. {base} to start.'],
hotSold:['Sold, {price}. The {team}. A good season pays.','Sold to the {team}, {price}. That is what a big season costs.'],
breakOpen:['Lot {n}. {name}, {age}, uncapped. Several sides have been asking about this one. {base} to start.','Lot {n}: {name}, {age}, uncapped, after a big domestic season. {base} to start.'],
breakSold:['Sold for {price}. The base was {base}. The season did the rest.','Sold, to the {team}, for {price}. Uncapped, and not cheap.'],
fallenOpen:['Lot {n}. {name}. A big name, after a quiet season. {base} to start.','Lot {n}: {name}, {age}. Last season was not the one {short} wanted. {base} to start.'],
fallenUnsold:['No bids. {short} had a quiet season, and the room remembered it.','Unsold. {short} was a big name a year ago. Tonight the paddles stayed down.'],
quietOpen:['Lot {n}. {name}, {age}, after a quiet season. {base} to start.','Lot {n}: {name}, {age}. Last season was not the one {short} wanted. {base} to start.'],
quietUnsold:['No bids. {short} had a quiet season, and the room remembered it.','Unsold. A good year would have sold {short}. This was not one.'],
bargainSold:['Sold, at the base, {price}. The {team} have a bargain.','One paddle, {price}. The {team} will not be complaining.'],

hisHome:['Big numbers in {theNation}. The room wants to see them against a Test side.'],
hisAssoc:['This league has Associate places, and the room has noticed.'],
breakAssoc:['Lot {n}. {name}, {age}, uncapped, from {theNation}. Big numbers there, and this league has Associate places. {base} to start.']
};
AN.LINES=LINES;


function caseOf(short,name){
var s=str(short);
if(!/[A-Z]{2}/.test(s)||s!==s.toUpperCase())return s;
var words=str(name).split(/\s+/),out=s.split(/\s+/).map(function(w){
for(var i=0;i<words.length;i++)if(words[i].toUpperCase()===w)return words[i];
return w.length>2?w.charAt(0)+w.slice(1).toLowerCase():w;
});
return out.join(' ');
}
AN.caseOf=caseOf;
function varsOf(lot,extra){
var v={n:lot.n,name:lot.name,short:caseOf(lot.short||shortOf(lot.name),lot.name),role:lot.role,Role:lot.role?lot.role.charAt(0).toUpperCase()+lot.role.slice(1):'',aRole:aWord(lot.role||'cricketer'),
nation:nationName(lot.nation),theNation:theNation(lot.nation),age:lot.age,base:money(lot.base)};
if(extra)for(var k in extra)if(Object.prototype.hasOwnProperty.call(extra,k))v[k]=extra[k];
return v;
}
function teamName(show,ref){for(var i=0;i<show.teams.length;i++)if(show.teams[i].ref===ref)return show.teams[i].name;return'';}





function steps(show){
if(!show|| !Array.isArray(show.lots))return[];
var out=[];
show.lots.forEach(function(lot,li){
var his= !!lot.his,seed=show.seed+':'+li,b=arr(lot.bids),n=b.length;
var oLine=(lot.lines&&lot.lines.open)||fill(pick(his?(lot.capped?LINES.hisOpenCapped:LINES.hisOpen):lot.openKey&&LINES[lot.openKey]?LINES[lot.openKey]:LINES.open,seed+':o'),varsOf(lot));
if(his&&lot.form==='hot')oLine+=' '+LINES.hisHot[0];
else if(his&&lot.form==='cold')oLine+=' '+LINES.hisCold[0];
if(his&&(lot.note==='home'||lot.note==='assoc'))oLine+=' '+fill(LINES[lot.note==='home'?'hisHome':'hisAssoc'][0],varsOf(lot));
out.push({t:'open',li:li,ms:his?3400:2000,line:oLine});
var keep=[];
for(var k=0;k<n;k++)if(n<=14||k<3||k>=n-8||k%Math.ceil(n/6)===0)keep.push(k);
if(n===1&&lot.to)out.push({t:'quiet',li:li,ms:his?3600:1500,line:fill(pick(LINES.quiet,seed+':q'),varsOf(lot))});
keep.forEach(function(k,j){
var bid=b[k],tn=teamName(show,bid[0]),late=j>=keep.length-3;
var line=bid[2]||(n===1&&his?fill(pick(LINES.hisLate,seed+':l'),varsOf(lot,{team:tn})):fill(pick(k>=6&&late?LINES.war:LINES.bid,seed+':b'+k),varsOf(lot,{team:tn,price:money(bid[1])})));
out.push({t:'bid',li:li,k:k,ms:late?(his?1300:900):(his?700:420),line:line});
});
var held=n?b[n-1][1]:lot.base;
if(lot.to){
out.push({t:'going1',li:li,ms:his?1700:950,line:(lot.lines&&lot.lines.going1)||fill(LINES.going1[0],varsOf(lot,{price:money(held)}))});
out.push({t:'going2',li:li,ms:his?1900:950,line:(lot.lines&&lot.lines.going2)||fill(LINES.going2[0],varsOf(lot,{price:money(held)}))});
var big=lot.price>=1500000,tn2=teamName(show,lot.to);
out.push({t:'sold',li:li,ms:his?4200:big?2800:2200,
line:(lot.lines&&lot.lines.sold)||fill(pick(his?LINES.hisSold:lot.soldKey&&LINES[lot.soldKey]?LINES[lot.soldKey]:big?LINES.big:LINES.sold,seed+':s'),varsOf(lot,{team:tn2,price:money(lot.price)}))});
}else if(his){
if(!n)out.push({t:'quiet',li:li,ms:3600,line:fill(pick(LINES.hisQuiet,seed+':hq'),varsOf(lot))});
out.push({t:'going1',li:li,ms:1700,line:'Anyone at '+money(lot.base)+'?'});
out.push({t:'unsold',li:li,ms:4200,line:fill(pick(num(lot.age,30)<19?LINES.hisUnsold:LINES.hisUnsoldSenior,seed+':hu'),varsOf(lot))});
}else{
out.push({t:'going1',li:li,ms:1100,line:'Anyone at '+money(lot.base)+'?'});
out.push({t:'unsold',li:li,ms:2000,line:(lot.lines&&lot.lines.sold)||fill(pick(lot.soldKey&&LINES[lot.soldKey]?LINES[lot.soldKey]:LINES.unsold,seed+':u'),varsOf(lot))});
}
});
return out;
}
AN.steps=steps;
AN.FAST=FAST;

function hisStart(show,st){
if(!show||show.his===undefined||show.his<0)return-1;
st=st||steps(show);
for(var i=0;i<st.length;i++)if(st[i].li===show.his)return i;
return-1;
}
AN.hisStart=hisStart;


AN.skipTo=function(show,st){var i=hisStart(show,st);return i<0? -1:Math.max(0,i-1);};


function boardAt(show,st,i){
var left={},buys={},last=null;
show.teams.forEach(function(t){left[t.ref]=num(t.left,0);buys[t.ref]=0;});
for(var j=0;j<=i&&j<st.length;j++){
var s=st[j],lot=show.lots[s.li];
if(s.t==='sold'&&lot&&lot.to){if(left[lot.to]!==undefined)left[lot.to]-=lot.price;buys[lot.to]=(buys[lot.to]||0)+1;last={li:s.li,to:lot.to,price:lot.price};}
if(s.t==='unsold')last={li:s.li,to:null,price:0};
}
return{teams:show.teams.map(function(t){return{ref:t.ref,left:Math.max(0,left[t.ref]),buys:buys[t.ref]};}),last:last};
}
AN.boardAt=boardAt;

function bidAt(show,st,i){
var s=st[i],lot=s?show.lots[s.li]:null;
if(!lot)return{price:0,holder:null,k: -1};
var k= -1;
for(var j=i;j>=0&&st[j].li===s.li;j--)if(st[j].t==='bid'){k=st[j].k;break;}
if(s.t==='sold')return{price:lot.price,holder:lot.to,k:arr(lot.bids).length-1};
if(k<0)return{price:lot.base,holder:null,k: -1};
return{price:lot.bids[k][1],holder:lot.bids[k][0],k:k};
}
AN.bidAt=bidAt;

function paddlesAt(show,st,i){
var s=st[i],lot=s?show.lots[s.li]:null,seen={},cur=bidAt(show,st,i),out={};
if(lot)for(var k=0;k<=cur.k;k++)seen[lot.bids[k][0]]=k;
show.teams.forEach(function(t){
out[t.ref]=cur.holder===t.ref?'holder':seen[t.ref]!==undefined?(s.t==='sold'||s.t==='going2'||cur.k-seen[t.ref]>3?'out':'in'):'idle';
});
return out;
}
AN.paddlesAt=paddlesAt;


function results(show){
var b=boardAt(show,steps(show),1e9);
var lots=show.lots.map(function(l,i){return{i:i,id:l.id,name:l.name,nation:l.nation,role:l.role,set:l.set,to:l.to,team:l.to?teamName(show,l.to):null,price:l.price,priceText:l.to?money(l.price):'UNSOLD',his: !!l.his,mine: !!(show.mine&&l.to===show.mine),bids:arr(l.bids).length};});
return{lots:lots,his:show.his>=0?lots[show.his]:null,teams:show.teams.map(function(t,i){return{ref:t.ref,name:t.name,short:t.short,code:t.code,kit:t.kit,left:b.teams[i].left,leftText:money(b.teams[i].left),buys:b.teams[i].buys,mine:t.ref===show.mine};})};
}
AN.results=results;


function frTeams(){
var F=PD()&&PD().FRANCHISES?PD().FRANCHISES:[];
return F.map(function(f){return{ref:'tpl:'+f.id,name:f.name,short:f.short||f.name,code:f.code||str(f.short).slice(0,3).toUpperCase(),kit:{shirt:f.kit?f.kit.shirt:'#1E3563',accent:f.kit?f.kit.accent:'#F4ECD8'},left:purse()};});
}

function tplOnly(p,sides,season){
var T=null;
try{T=TC.ProLeagues&&typeof TC.ProLeagues.tplTeams==='function'?TC.ProLeagues.tplTeams(p,num(season,num(p&&p.season,1))):null;}catch(e){T=null;}
if(!T|| !T.length)return arr(sides);
return arr(sides).filter(function(t){var f=t&&t.ref&&PD()?PD().franchise(String(t.ref).split(':')[1]):null;return!(f&&f.ten)||T.indexOf(t.ref)>=0;});
}
function wplayer(id){try{return TC.World&&typeof TC.World.player==='function'?TC.World.player(id):null;}catch(e){return null;}}
function wroster(ref){try{return TC.World&&typeof TC.World.roster==='function'?arr(TC.World.roster(ref)):[];}catch(e){return[];}}
function capped(v){return!!(v&&((v.caps&&(v.caps.T20I||v.caps.ODI||v.caps.Test))||v.squad));}
function lotOfView(v,ref){
return{id:v.id,name:v.name,short:v.short||shortOf(v.name),nation:v.nation,role:roleWord(v.role,v.keeper),age:v.age,ovr:Math.round(num(v.worth,0)),look:v.look||null,capped:capped(v),to:ref,g:v.g};
}

function proPrice(ovr,seed){
var u=rngFor(seed)(),base=90000+Math.pow(Math.max(0,ovr-55),2)*2600;
return Math.max(20000,Math.round(base*(0.85+0.4*u)/5000)*5000);
}








var ROOM={form:0.25,mid:45,cap:1,young:1,youngAge:23,old:1,oldAge:32,oldMax:6,need:1.5,noise:1,lift:2,hot:55,cold:38,bar:66,bigName:68};
AN.ROOM=ROOM;
function normal(rng){var u=Math.max(1e-9,rng()),v=rng();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function econ(x){try{var hk=TC.Pro&&TC.Pro._lg;return hk&&typeof hk.econPay==='function'?hk.econPay('franchise',x):x;}catch(e){return x;}}
function r5k(x){return Math.max(5000,Math.round(x/5000)*5000);}


function roomValue(v){
var age=num(v.age,26);
return num(v.worth,0)+ROOM.form*(num(v.form,ROOM.mid)-ROOM.mid)+(capped(v)?ROOM.cap:0)+(age<=ROOM.youngAge?ROOM.young:0)-Math.min(ROOM.oldMax,Math.max(0,age-ROOM.oldAge)*ROOM.old);
}
AN.roomValue=roomValue;

function formOf(f){if(f===null||f===undefined|| !isFinite(Number(f)))return null;f=Number(f);return f>=ROOM.hot?'hot':f<=ROOM.cold?'cold':null;}
AN.formOf=formOf;

function payAt(r,pay){return r5k(econ((90000+Math.pow(Math.max(0,r-ROOM.lift-55),2)*2600)*pay));}
function roomBase(v,val,pay){
var b;
if(capped(v)){var w=0.3*payAt(val,1),S=[200000,150000,100000,75000];b=S[S.length-1];for(var k=0;k<S.length;k++)if(S[k]<=w){b=S[k];break;}}
else b=num(v.age,26)<=ROOM.youngAge?30000:40000;
return r5k(econ(b*pay));
}

function room(v,o){
var val=roomValue(v),role=str(v.role)+(v.keeper?'k':'');
var reads=o.refs.map(function(ref){
var need=((hash(o.seed+':need:'+ref+':'+role)%1000)/999*2-1)*ROOM.need;
return{ref:ref,r:val+need+normal(rngFor(o.seed+':rd:'+v.id+':'+ref))*ROOM.noise};
}).sort(function(a,b){return b.r-a.r||(a.ref<b.ref? -1:1);});
var bids=reads.filter(function(x){return x.r>=o.bar;}),base=roomBase(v,val,o.pay),refOf=function(x){return x.ref;};
if(o.to){
var oth=bids.filter(function(x){return x.ref!==o.to;});
return{sold:true,to:o.to,price:oth.length?Math.max(base,payAt(oth[0].r,o.pay)):base,base:base,rivals:oth.map(refOf),value:val};
}
if(!bids.length)return{sold:false,to:null,price:0,base:base,rivals:[],value:val};
return{sold:true,to:bids[0].ref,price:bids.length>=2?Math.max(base,payAt(bids[1].r,o.pay)):base,base:base,rivals:bids.slice(1).map(refOf),value:val};
}
AN._room=room;
function tplLeague(){try{return PD()&&typeof PD().franchiseLeague==='function'?PD().franchiseLeague('tpl'):null;}catch(e){return null;}}


function hisForm(p,lgId){
var f=null;
try{f=TC.ProLeagues&&typeof TC.ProLeagues.form==='function'?TC.ProLeagues.form(p,lgId):null;}catch(e){f=null;}
if(f===null|| !isFinite(Number(f)))return null;
return f>=60?'hot':f<=40?'cold':null;
}
AN._hisForm=hisForm;



function hisNote(p,lgId){
var PLg=TC.ProLeagues,F=null;
try{F=PLg&&typeof PLg.formRead==='function'?PLg.formRead(p,lgId):null;}catch(e){F=null;}
if(!F|| !F.dom)return null;
var T=PLg.TUNE||{},L=null;
try{L=PD().franchiseLeague(lgId);}catch(e){L=null;}
if(L&&T.assocLeagues&&T.assocLeagues[L.id]&&T.assocNations&&T.assocNations[p.nation]&&arr(L.hosts).indexOf(p.nation)<0)return F.raw>=num(T.strength&&T.strength.say,55)?'assoc':null;
return F.raw>=60&&F.f<60?'home':null;
}
AN._hisNote=hisNote;


function weigh(v,lgId){
var PLg=TC.ProLeagues,f;
if(!v|| !PLg||typeof PLg.worldForm!=='function')return v;
try{f=PLg.worldForm(v,lgId,ROOM.mid);}catch(e){return v;}
if(f===v.form)return v;
var w={};
for(var k in v)if(Object.prototype.hasOwnProperty.call(v,k))w[k]=v[k];
w.form=f;w.rawForm=v.form;
return w;
}
AN.weigh=weigh;
function assocOf(lgId,code){
var T=TC.ProLeagues&&TC.ProLeagues.TUNE,L=null;
try{L=PD().franchiseLeague(lgId);}catch(e){L=null;}
return!!(T&&L&&T.assocLeagues&&T.assocLeagues[L.id]&&T.assocNations&&T.assocNations[code]&&arr(L.hosts).indexOf(code)<0);
}




function worldLots(pool,free,o){
var rng=rngFor(o.seed+':pick'),used={},out=[],cache={};
var R=function(x){var k=x.v.id;if(!cache[k])cache[k]=room(x.v,{seed:o.seed,refs:o.refs,bar:o.bar,pay:o.pay,to:o.fixed?x.ref:null});return cache[k];};
var Rf=function(x){var k='f:'+x.v.id;if(!cache[k])cache[k]=room(x.v,{seed:o.seed,refs:o.refs,bar:o.bar,pay:o.pay,to:null});return cache[k];};
var val=function(x){return roomValue(x.v);};
var take=function(x,set,r,story){
if(!x||used[x.v.id])return;
used[x.v.id]=true;
var L=lotOfView(x.v,r.sold?r.to:null),f=formOf(x.v.form);
L.set=set;L.price=r.sold?r.price:0;L.base=Math.min(r.base,r.sold?r.price:r.base);L.form=f;L.story=story||null;
L.bids=r.sold?ladder(L.base,L.price,r.to,r.rivals.slice(0,2)):[];

L.openKey=story==='hot'?'hotOpen':story==='breakout'?(o.lg&&assocOf(o.lg,x.v.nation)?'breakAssoc':'breakOpen'):story==='fallen'?'fallenOpen':story==='quiet'?'quietOpen':null;
L.soldKey=story==='hot'?'hotSold':story==='breakout'?'breakSold':story==='bargain'?'bargainSold':story==='fallen'?'fallenUnsold':story==='quiet'?'quietUnsold':null;
out.push(L);
};
var byVal=pool.slice().sort(function(a,b){return val(b)-val(a)||(a.v.id<b.v.id? -1:1);});

byVal.filter(function(x){return capped(x.v);}).concat(byVal).forEach(function(x){if(out.length<o.marquee)take(x,'MARQUEE',R(x));});

var hot=byVal.filter(function(x){return!used[x.v.id]&&capped(x.v)&&formOf(x.v.form)==='hot'&&R(x).sold&&R(x).rivals.length>=1;})[0];
if(hot)take(hot,'CAPPED',R(hot),'hot');

var barg=byVal.filter(function(x){return!used[x.v.id]&&R(x).sold&& !R(x).rivals.length&&R(x).price===R(x).base;})[0];
if(barg)take(barg,capped(barg.v)?'CAPPED':'UNCAPPED',R(barg),'bargain');

var mid=byVal.slice(o.marquee,30).filter(function(x){return!used[x.v.id]&&capped(x.v);});
for(var g=0;g<2&&mid.length&&out.length<o.marquee+3;g++){var j=Math.floor(rng()*mid.length);take(mid[j],'CAPPED',R(mid[j]));mid.splice(j,1);}

var fp=o.fixed?free:pool,RR=o.fixed?Rf:R;

var good=function(x){
var k='g:'+x.v.id,w={};
if(cache[k]===undefined){for(var q in x.v)if(Object.prototype.hasOwnProperty.call(x.v,q))w[q]=x.v[q];w.form=ROOM.hot+5;cache[k]=room(w,{seed:o.seed,refs:o.refs,bar:o.bar,pay:o.pay,to:null}).sold;}
return cache[k];
};
var bigKey=function(x){return num(x.v.worth,0)+(formOf(x.v.form)==='cold'&&good(x)?12:0);};
var big=fp.filter(function(x){return!used[x.v.id]&&num(x.v.age,20)>=27&&num(x.v.age,40)<=39&& !RR(x).sold;})
.sort(function(a,b){return bigKey(b)-bigKey(a)||(a.v.id<b.v.id? -1:1);})[0];
if(big)take(big,capped(big.v)?'CAPPED':'UNCAPPED',RR(big),formOf(big.v.form)==='cold'&&good(big)?(num(big.v.worth,0)>=ROOM.bigName?'fallen':'quiet'):null);

var brk=byVal.filter(function(x){return!used[x.v.id]&& !capped(x.v)&&num(x.v.age,40)<=ROOM.youngAge&&formOf(x.v.form)==='hot'&&R(x).sold;})
.sort(function(a,b){return R(b).rivals.length-R(a).rivals.length||val(b)-val(a)||(a.v.id<b.v.id? -1:1);})[0];
if(brk)take(brk,'UNCAPPED',R(brk),R(brk).rivals.length?'breakout':null);

byVal.filter(function(x){return!used[x.v.id]&& !capped(x.v)&&num(x.v.age,40)<=ROOM.youngAge;}).slice(0,out.length<o.marquee+5?2:1).forEach(function(x){take(x,'UNCAPPED',R(x));});

var rank={MARQUEE:0,CAPPED:1,UNCAPPED:2};
return out.map(function(L,i){return{L:L,i:i};}).sort(function(a,b){return rank[a.L.set]-rank[b.L.set]||a.i-b.i;}).map(function(x){return x.L;});
}


AN.fromPro=function(p,c){

if(p&&c&&c.lg&&c.night&&TC.ProLeagues&&typeof TC.ProLeagues.night==='function'){
var ln=TC.ProLeagues.night(p,c.night);
if(ln&&ln.kind!=='draft')return AN.fromLeague(p,ln);
}
if(!p|| !c|| !c.team)return null;
var teams=tplOnly(p,frTeams(),num(p.season,1));
if(!teams.length)return null;
var season=num(p.season,1),seed=str(p.id)+':night:'+season,refs={};
teams.forEach(function(t){refs[t.ref]=true;});
if(!refs[c.team])return null;

var pool=[],seen={};
teams.forEach(function(t){
wroster(t.ref).forEach(function(id){
if(seen[id])return;
var v=wplayer(id);
if(!v||v.you||v.status!=='active'|| !num(v.worth,0))return;
seen[id]=true;
pool.push({v:weigh(v,'tpl'),ref:t.ref});
});
});

var free=[];
try{
var nat=PD().nation(p.nation);
arr(nat&&nat.provinces).forEach(function(pv){
wroster('dom:'+pv.id).forEach(function(id){
if(seen[id])return;
var v=wplayer(id);
if(!v||v.you||v.status!=='active'||v.franchise|| !num(v.worth,0))return;
seen[id]=true;
free.push({v:weigh(v,'tpl')});
});
});
}catch(e){free=[];}
var others=teams.map(function(t){return t.ref;}),TL=tplLeague();

var lots=worldLots(pool,free,{seed:seed,refs:others,bar:(TL?num(TL.bar,ROOM.bar):ROOM.bar)+ROOM.lift,pay:1,fixed:true,marquee:3,lg:'tpl'});
lots.forEach(function(L,i){L.n=i+1;});

var k=p.contracts&&p.contracts.franchise&&p.contracts.franchise.team===c.team?p.contracts.franchise:null;
if(!k){try{k=TC.ProPathway&&TC.ProPathway.draftContract?TC.ProPathway.draftContract(p):null;}catch(e){k=null;}}
var pay=Math.max(0,Math.round(num(k&&k.salary,0))),D=TC.ProPathway&&TC.ProPathway.TUNE&&TC.ProPathway.TUNE.draft?TC.ProPathway.TUNE.draft:null;
var hisBase=Math.min(pay,Math.round(num(D&&D.salary,pay)))||pay;
var ovr=0;
try{ovr=TC.Pro&&TC.Pro.ovr?Math.round(TC.Pro.ovr(p)):0;}catch(e){ovr=0;}
var hr=others.filter(function(r){return r!==c.team;}),h1=hr[hash(seed+':h1')%hr.length],hrest=hr.filter(function(r){return r!==h1;}),h2=hrest[hash(seed+':h2')%hrest.length];
var his={id:str(p.id),name:str(p.name),short:shortOf(p.name),nation:p.nation,role:roleWord(String(p.role||'').replace(/^allrounder.*/,'allrounder'),false),age:num(p.age,18),
ovr:ovr,look:null,capped:false,set:'UNCAPPED',to:c.team,price:pay,base:hisBase,his:true,n:lots.length+1,g:p.g};
his.bids=ladder(hisBase,pay,c.team,[h1,h2]);
lots.push(his);
return{v:1,kind:'pro',season:season,seed:seed,title:'AUCTION NIGHT',sub:'THE TPL DRAFT · SEASON '+season,mine:null,hero:str(p.id),
teams:teams,lots:lots,his:lots.length-1};
};







AN.fromLeague=function(p,night){
if(!p|| !night|| !night.lg)return null;
var LG=null;
try{LG=PD()&&typeof PD().franchiseLeague==='function'?PD().franchiseLeague(night.lg):null;}catch(e){LG=null;}
if(!LG)return null;
var lg={id:LG.id,name:LG.name,short:LG.short,host:LG.host,teams:LG.id==='tpl'?tplOnly(p,LG.sides||[],night.season):LG.sides||[],purse:LG.purse,pay:LG.pay,bar:LG.bar};
var res={sold: !!night.sold,team:night.team,price:night.price,base:night.base||(night.sold?baseFor(num(night.price,0),false):30000),season:night.season,bidders:night.bidders};
return leagueShow(p,lg,res);
};
function leagueShow(p,lg,res){

var pay=num(lg.pay,0)>0?num(lg.pay,1):1,P0=purse(),lpurse=num(lg.purse,0)>0?num(lg.purse,0):r5k(econ(P0*pay));
var teams=arr(lg.teams).filter(function(t){return t&&t.ref;}).map(function(t){
return{ref:t.ref,name:str(t.name),short:str(t.short||t.name),code:str(t.code||str(t.short||t.name).slice(0,3)).toUpperCase(),kit:{shirt:t.kit&&t.kit.shirt?t.kit.shirt:'#1E3563',accent:t.kit&&t.kit.accent?t.kit.accent:'#F4ECD8'},left:lpurse};
});
if(teams.length<2)return null;
var refs=teams.map(function(t){return t.ref;});
var sold= !!(res.sold&&res.team&&refs.indexOf(res.team)>=0);
var season=num(res.season,num(p.season,1)),seed=str(p.id)+':night:'+str(lg.id)+':'+season;

var pool=[],free=[],seen={},hostNats=str(lg.host).split('/'),fixed=false;
arr(lg.pool).forEach(function(x){if(x&&x.id&& !seen[x.id]){seen[x.id]=1;pool.push({v:{id:x.id,name:x.name,short:x.short,nation:x.nation,role:x.role,keeper:x.keeper,age:x.age,worth:x.ovr,form:x.form,look:x.look||null,caps:x.capped?{T20I:1}:null},ref:null});}});
pool.forEach(function(x){x.v=weigh(x.v,lg.id);});
if(!pool.length&&lg.id==='tpl'){

teams.forEach(function(t){wroster(t.ref).forEach(function(id){if(seen[id])return;var v=wplayer(id);if(!v||v.you||v.status!=='active'|| !num(v.worth,0))return;seen[id]=1;pool.push({v:weigh(v,lg.id),ref:t.ref});});});
fixed=pool.length>0;
}
var provMen=function(codes,out,noFr){
codes.forEach(function(code){
var nat=null;
try{nat=PD().nation(code);}catch(e){nat=null;}
arr(nat&&nat.provinces).forEach(function(pv){wroster('dom:'+pv.id).forEach(function(id){
if(seen[id]||id===p.id)return;var v=wplayer(id);if(!v||v.you||v.status!=='active'|| !num(v.worth,0)||(noFr&&v.franchise))return;seen[id]=1;out.push({v:weigh(v,lg.id),ref:null});
});});
});
};
if(fixed)provMen(hostNats.concat(p.nation&&hostNats.indexOf(p.nation)<0?[p.nation]:[]),free,true);
if(!pool.length){
var nats=[];
try{nats=arr(PD().NATIONS).map(function(n){return n.code;});}catch(e){nats=[];}
nats.sort(function(a,b){return(hostNats.indexOf(b)>=0)-(hostNats.indexOf(a)>=0)||hash(seed+':n:'+a)-hash(seed+':n:'+b);});
provMen(nats.slice(0,5),pool,false);
}
var lots=worldLots(pool,free,{seed:seed,refs:refs,bar:num(lg.bar,ROOM.bar)+ROOM.lift,pay:pay,fixed:fixed,marquee:2,lg:lg.id});
lots.forEach(function(L,i){L.n=i+1;});

var ovr=0;
try{ovr=TC.Pro&&TC.Pro.ovr?Math.round(TC.Pro.ovr(p)):0;}catch(e){ovr=0;}
var hisBase=Math.max(0,Math.round(num(res.base,0))),price=sold?Math.max(hisBase,Math.round(num(res.price,hisBase))):0;
var ic=p.intl&&p.intl.caps?p.intl.caps:null,isCapped=res.capped!==undefined? !!res.capped: !!(ic&&(ic.T20I||ic.ODI||ic.Test));
var his={id:str(p.id),name:str(p.name),short:shortOf(p.name),nation:p.nation,role:roleWord(String(p.role||'').replace(/^allrounder.*/,'allrounder'),false),age:num(p.age,18),
ovr:ovr,look:null,capped:isCapped,set:isCapped?'CAPPED':'UNCAPPED',to:sold?res.team:null,price:price,base:hisBase,his:true,n:lots.length+1,g:p.g,form:hisForm(p,lg.id),note:hisNote(p,lg.id)};
if(sold){
var bidders=arr(res.bidders).filter(function(r){return r!==res.team&&refs.indexOf(r)>=0;});
if(price>hisBase&& !bidders.length){var hr=refs.filter(function(r){return r!==res.team;});bidders=[hr[hash(seed+':h1')%hr.length]];}
his.bids=ladder(hisBase,price,res.team,bidders.slice(0,2));
}else{his.bids=[];his.unsold=true;}
lots.push(his);
return{v:1,kind:'league',lg:{id:str(lg.id),name:str(lg.name),short:str(lg.short||lg.name),host:lg.host||null},season:season,seed:seed,title:'AUCTION NIGHT',
sub:str(lg.name).toUpperCase()+' AUCTION · SEASON '+season,mine:null,hero:str(p.id),teams:teams,lots:lots,his:lots.length-1,sold:sold};
}
AN._leagueShow=leagueShow;




AN.fromTape=function(tape,o){
o=o||{};
if(!isObj(tape)|| !Array.isArray(tape.ev)|| !Array.isArray(tape.teams)|| !tape.teams.length)return null;
var lots=[],byLot={};
var lotOf=function(e){
var key=String(e.lot);
if(byLot[key]!==undefined)return lots[byLot[key]];
var v=wplayer(e.id)||{};
var L={id:e.id,name:v.name||str(e.id),short:v.short||shortOf(v.name||e.id),nation:v.nation||null,role:roleWord(v.role,v.keeper),age:v.age||null,ovr:num(e.ovr,Math.round(num(v.worth,0))),
look:v.look||null,capped: !!e.capped,set:str(e.set||''),base:num(e.base,e.price),price:0,to:null,bids:[],lines:{},n:num(e.lot,0)+1,g:v.g};
byLot[key]=lots.length;
lots.push(L);
return L;
};
tape.ev.forEach(function(e){
if(!isObj(e)||e.lot===null||e.lot===undefined|| !e.id)return;
var L=lotOf(e);
if(e.t==='open'){L.lines.open=e.line||null;if(e.base)L.base=e.base;}
else if(e.t==='bid'||e.t==='new')L.bids.push([e.team,num(e.price,0),e.line||null]);
else if(e.t==='going1'||e.t==='going2')L.lines[e.t]=e.line||null;
else if(e.t==='sold'){L.to=e.team;L.price=num(e.price,0);L.lines.sold=e.aside||e.line||null;}
else if(e.t==='unsold'){L.to=null;L.lines.sold=e.line||null;}
});
lots=lots.filter(function(L){return L.to||L.lines.sold!==undefined;});
if(o.only==='theirs'&&tape.human)lots=lots.filter(function(L){return!L.bids.some(function(b){return b[0]===tape.human;});});
if(!lots.length)return null;
var season=num(tape.season,1);
return{v:1,kind:'manager',season:season,seed:'mgr-night:'+season,title:'AUCTION NIGHT',sub:'THE TPL '+(tape.kind==='mega'?'MEGA ':'')+'AUCTION · SEASON '+season,
mine:tape.human||null,teams:tape.teams.map(function(t){return{ref:t.ref,name:t.name,short:t.short||t.name,code:t.code||str(t.short).slice(0,3).toUpperCase(),kit:t.kit||{},left:num(t.left,0)};}),
lots:lots,his: -1};
};


AN.fromSummary=function(sum,o){
o=o||{};
if(!isObj(sum)|| !Array.isArray(sum.top)|| !sum.top.length)return null;
var refs=sum.teams?Object.keys(sum.teams):[],info={};
arr(o.teams).forEach(function(t){if(t&&t.ref)info[t.ref]=t;});
if(!refs.length)refs=Object.keys(info);
if(!refs.length)return null;
var season=num(sum.season,1),seed='mgr-sum:'+season,top=sum.top.slice(0,10).reverse(),lots=[],spentShown={};
if(sum.unsoldBig&&sum.unsoldBig.id){
var uv=wplayer(sum.unsoldBig.id)||{};
lots.push({id:sum.unsoldBig.id,name:sum.unsoldBig.name||uv.name,short:uv.short||shortOf(sum.unsoldBig.name),nation:uv.nation||null,role:roleWord(uv.role,uv.keeper),age:uv.age||null,
ovr:Math.round(num(uv.worth,0)),look:uv.look||null,capped:capped(uv),set:'THE BIG NAME',base:baseFor(proPrice(num(uv.worth,70),seed+':u'),true),price:0,to:null,bids:[],g:uv.g});
}
top.forEach(function(x){
var v=wplayer(x.id)||{},war=arr(x.war).filter(function(r){return r!==x.team;});
if(!war.length){var rest=refs.filter(function(r){return r!==x.team;});war=[rest[hash(seed+':'+x.id)%rest.length]];}
spentShown[x.team]=(spentShown[x.team]||0)+num(x.price,0);
lots.push({id:x.id,name:x.name||v.name,short:x.short||v.short||shortOf(x.name),nation:v.nation||null,role:roleWord(v.role,v.keeper),age:v.age||null,ovr:num(x.ovr,Math.round(num(v.worth,0))),
look:v.look||null,capped:capped(v),set:str(x.set||''),base:num(x.base,20000),price:num(x.price,0),to:x.team,bids:ladder(num(x.base,20000),num(x.price,0),x.team,war),g:v.g});
});
lots.forEach(function(L,i){L.n=i+1;});
var teams=refs.map(function(ref){
var I=info[ref]||{},T=sum.teams?sum.teams[ref]||{}:{};
return{ref:ref,name:I.name||ref,short:I.short||I.name||ref,code:I.code||str(I.short||ref).slice(0,3).toUpperCase(),kit:I.kit||{},left:num(T.left,purse())+(spentShown[ref]||0)};
});
return{v:1,kind:'manager',season:season,seed:seed,title:'AUCTION NIGHT',sub:'THE DEAREST TEN · SEASON '+season,mine:sum.human||null,teams:teams,lots:lots,his: -1,highlights:true};
};

AN.VERSION=1;
AN._hash=hash;
TC.AuctionNight=AN;
})(window.TC=window.TC||{});
