


























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var CS=TC.CareerScore={};
var HALL_KEY='tonk.pro.hof.v1';



var WEIGHT={
run:1,wkt:16,catch:15,stump:15,junior:0.25,
cap:50,
title:200,
event:{odiwc:2000,t20wc:1500,tcfinal:1500,champions:1000},
potm:10,award:100,eventAward:250,
list:[3000,2000,1600,1300,1100,900,750,600,450,300],
dream:250,
hof:{world:6000,worldFirst:9000,national:2500,club:0}
};
var OLD_X=1.5;
var JUNIOR_COMPS={sch:1,swc:1,u19:1};
var JUNIOR_LV={school:1,club:1,u19:1};
var MULT={rookie:0.4,easy:0.6,normal:1,hard:1.6};
var DIF_LABEL={rookie:'GENTLE',easy:'TIDY',normal:'FIERY',hard:'BRUTAL'};

var TIERS=[
{id:'club',at:0,label:'CLUB HERO'},
{id:'pro',at:10000,label:'FIRST-CLASS PRO'},
{id:'intl',at:35000,label:'INTERNATIONAL'},
{id:'star',at:50000,label:'STAR'},
{id:'great',at:65000,label:'GREAT'},
{id:'atg',at:90000,label:'ALL-TIME GREAT'}
];

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function arr(v){return Array.isArray(v)?v:[];}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:(d===undefined?0:d);}
function int(v){return Math.floor(num(v,0));}
function str(v){return v===null||v===undefined?'':String(v);}
function keys(o){return isObj(o)?Object.keys(o):[];}
function difOf(d){return d==='rookie'||d==='easy'||d==='hard'?d:'normal';}
function commas(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function storage(s){if(s)return s;try{return root.localStorage||null;}catch(e){return null;}}

function none(p){
if(!isObj(p))return'none';
if(isObj(p.cheat))return'cheat';
if(isObj(p.custom))return'custom';
return null;
}
function tierOf(n){
var t=TIERS[0],i;
for(i=0;i<TIERS.length;i++)if(n>=TIERS[i].at)t=TIERS[i];
var j=TIERS.indexOf(t);
return{id:t.id,label:t.label,i:j};
}

function multOf(p){
var dv=isObj(p.pstat)&&isObj(p.pstat.dv)?p.pstat.dv:null,m=0,w=0;
keys(dv).forEach(function(k){var n=int(arr(dv[k])[0]);if(n>0&&MULT[k]){m+=n*MULT[k];w+=n;}});
var d=difOf(p.difficulty);
return{mult:w>0?Math.round(m/w*100)/100:MULT[d],dif:d};
}

function listPoints(p){
var W=TC.World,pts=0,n=0;
if(!W||typeof W.isActive!=='function'|| !W.isActive()||typeof W.recordsMine!=='function')return{pts:0,n:0};
['Test','ODI','T20I'].forEach(function(f){
['runs','wkts'].forEach(function(k){
var r=null;
try{r=W.recordsMine(f,k,10);}catch(e){r=null;}
if(r&&r.rank>=1&&r.rank<=10){pts+=WEIGHT.list[r.rank-1];n++;}
});
});
return{pts:pts,n:n};
}

var CACHE={};

function of(p,o){
o=o||{};
var no=none(p);
if(no)return{none:no};
var S=isObj(p.stats)?p.stats:{},key=str(p.id)+'|'+int(S.matches)+'|'+(p.retired?(p.stories&&p.stories.retire&&p.stories.retire.hof?2:1):0)+'|'+str(p.difficulty)+'|'+keys(p.gl&&p.gl.b).length+'|'+arr(p.awards).length;
var hit=CACHE[str(p.id)];
if(!o.hof&&hit&&hit.key===key)return hit.out;
var lines=isObj(S.lines)?S.lines:{},sen={r:0,w:0,c:0,s:0},jun={r:0,w:0,c:0,s:0};
keys(lines).forEach(function(k){
var L=lines[k],lv=k.split('|')[1],t=JUNIOR_LV[lv]?jun:sen;
if(!isObj(L))return;
t.r+=int(L.bat&&L.bat.runs);t.w+=int(L.bowl&&L.bowl.wkts);t.c+=int(L.ct);t.s+=int(L.st);
});
var J=WEIGHT.junior;
var parts=[];
function part(id,label,pts){pts=Math.round(pts);if(pts>0)parts.push({id:id,label:label,pts:pts});}
part('runs','RUNS',(sen.r+jun.r*J)*WEIGHT.run);
part('wkts','WICKETS',(sen.w+jun.w*J)*WEIGHT.wkt);
part('field','CATCHES',(sen.c+jun.c*J)*WEIGHT.catch+(sen.s+jun.s*J)*WEIGHT.stump);
var caps=0,C=isObj(p.intl)&&isObj(p.intl.caps)?p.intl.caps:{};
keys(C).forEach(function(k){if(isObj(C[k]))caps+=int(C[k].matches);});
part('caps','CAPS',caps*WEIGHT.cap);
var tro=0,hon=int(S.potm)*WEIGHT.potm;
arr(p.awards).forEach(function(a){
if(!isObj(a))return;
if(a.kind==='team'){
tro+=JUNIOR_COMPS[str(a.comp)]?WEIGHT.title/5:WEIGHT.title;
if(a.event&&WEIGHT.event[a.event])tro+=WEIGHT.event[a.event];
}else if(a.kind==='event')hon+=WEIGHT.eventAward;
else if(a.kind==='season'||a.kind==='national'||a.kind==='night')hon+=WEIGHT.award;
});
part('trophies','TROPHIES',tro);
part('honours','HONOURS',hon);
var lp=listPoints(p);
part('records','ALL-TIME LISTS',lp.pts);
part('dreams','DREAMS',keys(p.gl&&p.gl.b).length*WEIGHT.dream);
if(p.retired){
var H=o.hof||(p.stories&&p.stories.retire&&isObj(p.stories.retire.hof)?p.stories.retire.hof:null);
if(H)part('hof','HALL OF FAME',H.level==='world'?(/FIRST-BALLOT/.test(str(H.tier))?WEIGHT.hof.worldFirst:WEIGHT.hof.world):H.level==='national'?WEIGHT.hof.national:0);
}
var base=0;
parts.forEach(function(x){base+=x.pts;});
var M=multOf(p),n=Math.round(base*M.mult/10)*10,tier=tierOf(n),nx=TIERS[tier.i+1]||null;
var out={n:n,base:base,mult:M.mult,dif:M.dif,difLabel:DIF_LABEL[M.dif],parts:parts,tier:tier,next:nx?{label:nx.label,at:nx.at}:null};
if(!o.hof)CACHE[str(p.id)]={key:key,out:out};
return out;
}


function moment(p){
var ev=null;
arr(p.awards).forEach(function(a){if(isObj(a)&&a.kind==='team'&&a.event&&WEIGHT.event[a.event]&&(!ev||WEIGHT.event[a.event]>WEIGHT.event[ev.event]))ev=a;});
if(ev)return'WON THE '+str(ev.trophy||ev.name.replace(/ champions$/,'')).toUpperCase()+' (S'+int(ev.season)+')';
var R=isObj(p.records)?p.records:{},hs=isObj(R.hs)?R.hs:null,bb=isObj(R.bbi)?R.bbi:null;
var hsV=hs?int(hs.runs):0,bbW=bb?int(bb.w):0;
function vs(x){return x&&x.vs?' V '+str(x.vs).toUpperCase():'';}
function s(x){return x&&x.season?' (S'+int(x.season)+')':'';}

if(bb&&bbW>=5&&(hsV<100||(bbW>=6&&hsV<150)||bbW>=9))return bbW+'/'+int(bb.r)+vs(bb)+s(bb);
if(hs&&hsV>0)return hsV+(hs.notOut?'*':'')+vs(hs)+s(hs);
if(bb&&bbW>0)return bbW+'/'+int(bb.r)+vs(bb)+s(bb);
return'';
}

function entry(p,hof){
var sc=of(p,{hof:hof});
if(sc.none)return null;
var y0=int(p.y0),from=y0>0?y0:0;
var m=moment(p);
if(m.length>40)m=m.slice(0,40);
return{s:sc.n,d:sc.dif,t:sc.tier.id,b:m||undefined,y:from?[from,from-1+Math.max(1,int(p.season))]:undefined};
}

function fromHall(h){
if(!isObj(h)||h.cheat)return null;
if(h.cu)return null;
if(isObj(h.cs)&&typeof h.cs.s==='number'){var t0=tierOf(h.cs.s);return{n:h.cs.s,tier:t0,old:false,dif:difOf(h.cs.d)};}


var base=(int(h.runs)*WEIGHT.run*0.9+int(h.wkts)*WEIGHT.wkt*0.9+int(h.caps)*WEIGHT.cap)*OLD_X+
(h.level==='world'?(/FIRST-BALLOT/.test(str(h.tier))?WEIGHT.hof.worldFirst:WEIGHT.hof.world):h.level==='national'?WEIGHT.hof.national:0);
var n=Math.round(base/10)*10;
return{n:n,tier:tierOf(n),old:true,dif:null};
}
function hallList(st){
var raw=null,list=null;
try{raw=st&&typeof st.getItem==='function'?st.getItem(HALL_KEY):null;}catch(e){raw=null;}
try{list=raw?JSON.parse(raw):[];}catch(e2){list=[];}
return Array.isArray(list)?list.filter(function(x){return isObj(x)&&typeof x.name==='string';}):[];
}

function careers(st){
var out=[];
hallList(storage(st)).forEach(function(h){
var sc=fromHall(h);
if(!sc)return;
var cs=isObj(h.cs)?h.cs:{},y=arr(cs.y);
var from=int(h.age)-int(h.seasons)+1;
out.push({id:str(h.id),name:str(h.name),nation:str(h.nation),role:str(h.role),n:sc.n,tier:sc.tier,old:sc.old,dif:sc.dif,difLabel:sc.dif?DIF_LABEL[sc.dif]:null,
years:y.length===2?int(y[0])+'\u2013'+int(y[1]):null,ages:from>0&&int(h.age)?from+'\u2013'+int(h.age):null,seasons:int(h.seasons),
moment:str(cs.b)||null,runs:int(h.runs),wkts:int(h.wkts),caps:int(h.caps),at:num(h.at,0)});
});
out.sort(function(a,b){return b.n-a.n||a.at-b.at;});
if(out.length)out[0].best=true;
return out;
}

function toBeat(p,st){
if(none(p))return null;
var list=careers(st).filter(function(c){return!p||c.id!==str(p.id);});
return list.length?{n:list[0].n,name:list[0].name}:null;
}
function bytes(st){
var raw=null;
try{raw=storage(st)?storage(st).getItem(HALL_KEY):null;}catch(e){raw=null;}
return raw?raw.length:0;
}

CS.of=of;CS.entry=entry;CS.moment=moment;CS.fromHall=fromHall;CS.careers=careers;CS.toBeat=toBeat;CS.tierOf=tierOf;
CS.none=none;CS.bytes=bytes;CS.fmt=commas;
CS.TIERS=TIERS;CS.WEIGHT=WEIGHT;CS.MULT=MULT;CS.DIF_LABEL=DIF_LABEL;CS.HALL_KEY=HALL_KEY;
CS._clear=function(){CACHE={};};
})(typeof window!=='undefined'?window:globalThis);
