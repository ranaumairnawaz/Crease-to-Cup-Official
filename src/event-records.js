



































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;

var VERSION=1;
var KEYS=['hs','bb','tt','f100','er','ew','e6','ec'];
var EDITION={er:1,ew:1,e6:1,ec:1};
var LOW={f100:1};
var LABEL={hs:'HIGHEST SCORE',bb:'BEST BOWLING',tt:'HIGHEST TEAM TOTAL',f100:'FASTEST HUNDRED',er:'MOST RUNS IN A TOURNAMENT',
ew:'MOST WICKETS IN A TOURNAMENT',e6:'MOST SIXES IN A TOURNAMENT',ec:'MOST CATCHES IN A TOURNAMENT'};
var LOG_MAX=12;
var DIFF_NAME={rookie:'GENTLE',easy:'TIDY',normal:'FIERY',hard:'BRUTAL'};










var PROF={
odiwc:{hs:237,bb:[7,15],tt:[428,5],f100:41,er:673,ew:28,e6:38,ec:13,every:4},
t20wc:{hs:123,bb:[6,8],tt:[260,6],f100:47,er:372,ew:20,e6:22,ec:10,every:2},
champions:{hs:177,bb:[6,14],tt:[362,6],f100:77,er:474,ew:16,e6:19,ec:8,every:4},
tcfinal:{hs:201,bb:[6,28],tt:[469,10],f100:106,er:216,ew:11,e6:6,ec:5,every:2},
wcq:{hs:174,bb:[6,24],tt:[408,6],f100:54,er:520,ew:18,e6:18,ec:10,every:4},
u19wc:{hs:191,bb:[8,35],tt:[405,7],f100:52,er:506,ew:22,e6:14,ec:9,every:2},
u19q:{hs:158,bb:[7,12],tt:[372,5],f100:58,er:290,ew:14,e6:10,ec:6,every:2}
};

var LEAGUE={
tpl:{hs:175,bb:[6,12],tt:[287,3],f100:30,rate:[60,2.5,3.6,1.1]},
ofl:{hs:147,bb:[6,7],tt:[255,4],f100:39,rate:[56,2.4,3.2,1.0]},
nt20:{hs:162,bb:[6,7],tt:[263,4],f100:33,rate:[54,2.4,3.0,0.9]},
dcup:{hs:158,bb:[6,9],tt:[251,5],f100:35,rate:[54,2.4,3.0,0.9]},
fc:{hs:394,bb:[10,49],tt:[912,8],f100:56,rate:[150,9,3.2,2.4]},


odc:{hs:187,bb:[7,21],tt:[402,6],f100:52,rate:[85,3.2,2.6,1.0]},
spl:{hs:96,bb:[5,9],tt:[181,3],f100:31,rate:[38,1.8,3.0,0.8]},
ccup:{hs:131,bb:[6,11],tt:[236,4],f100:38,rate:[48,2.1,3.0,0.9]}
};






var YEAR0=2026;
function seasonOf(year,y0){return 1-((y0||YEAR0)-year);}


function yearOf(season,y0){return(y0>0?y0:YEAR0)-1+(season|0);}
var REAL={
odiwc:{hs:['Martin Guppy','NZL','WIN',2015,null,1],bb:['Glenn McGravy','AUS','NAM',2003],tt:[null,'RSA','SRI',2023],
f100:['Glenn Maximum','AUS','NED',2023,40],er:['Sachin Tendrilkar','IND',null,2003],ew:['Mitchell Starch','AUS',null,2019],
e6:['Rohit Charmer','IND',null,2023],ec:['Joe Rooibos','ENG',null,2019]},
t20wc:{hs:['Brendon McCollision','NZL','BAN',2012,null,0],bb:['Ajantha Mender','SRI','ZIM',2012],tt:[null,'SRI',null,2007],
f100:['Chris Gailforce','WIN','ENG',2016],er:['Virat Kohlrabi','IND',null,2014],ew:['Fazalhaq Inswinger','AFG',null,2024],
e6:['Chris Gailforce','WIN',null,2012]},
champions:{hs:['Ibrahim Century','AFG','ENG',2025,null,0],bb:['Farveez Marooned','SRI','WIN',2006],tt:[null,'NZL','RSA',2025],
er:['Chris Gailforce','WIN',null,2006],ew:['Jerome Tailback','WIN',null,2006]},
tcfinal:{hs:['Travis Headband','AUS','IND',2023,null,0],bb:['Pat Cucumber','AUS','RSA',2025],tt:[null,'AUS','IND',2023],
f100:['Travis Headband','AUS','IND',2023],er:['Travis Headband','AUS',null,2023],ew:['Kagiso Rapid','RSA',null,2025]},
wcq:{hs:['Sean Willows','ZIM','USA',2023,null,0],bb:['Wanindu Hazard','SRI',null,2023],tt:[null,'ZIM','USA',2023],
er:['Sean Willows','ZIM',null,2023],ew:['Wanindu Hazard','SRI',null,2023]},
u19wc:{hs:['Hasitha Boyband','SRI',null,2018,null,0],bb:['Lloyd Poppet','AUS','ENG',2018],tt:[null,'AUS',null,2002],
er:['Shikhar Drawbridge','IND',null,2004],ew:['Enamul Googly','BAN',null,2004]},
tpl:{hs:['Chris Gailforce','WIN',null,2013,null,1],bb:['Alzarri Joystick','WIN',null,2019],f100:['Chris Gailforce','WIN',null,2013],
er:['Virat Kohlrabi','IND',null,2016],ew:['Harshal Paddle','IND',null,2021],e6:['Chris Gailforce','WIN',null,2012]}
};

var WOMEN={hs:0.9,tt:0.82,er:0.84,e6:0.5,f100:1.25,ec:0.9};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function rngFor(s){return U.makeRng(U.hashString(String(s))||1);}
function codeOf(ref){var s=String(ref||'');return s.indexOf(':')>=0?s.slice(s.lastIndexOf(':')+1):s;}
function baseId(id){return String(id||'').split(':')[0];}
function label(k){return LABEL[k]||'';}
function keysOf(book){return book&&book.youth?KEYS.filter(function(k){return k!=='ec';}):KEYS.slice();}


function profile(id,o){
o=o||{};
var b=baseId(id),P=PROF[b]?clone(PROF[b]):null;
if(!P&&LEAGUE[b]){
var L=LEAGUE[b],g=Math.max(1,num(o.games,8));
P={hs:L.hs,bb:L.bb.slice(),tt:L.tt.slice(),f100:L.f100,er:Math.round(L.rate[0]*g),ew:Math.round(L.rate[1]*g),
e6:Math.round(L.rate[2]*g),ec:Math.max(3,Math.round(L.rate[3]*g)),every:1};
}
if(!P){
var f=o.format==='TEST'?'tcfinal':o.format==='T20'?'t20wc':'champions';
P=clone(PROF[f]);
}
if(o.women){
P.hs=Math.round(P.hs*WOMEN.hs);P.tt[0]=Math.round(P.tt[0]*WOMEN.tt);P.er=Math.round(P.er*WOMEN.er);
P.e6=Math.max(2,Math.round(P.e6*WOMEN.e6));P.f100=Math.round(P.f100*WOMEN.f100);P.ec=Math.max(3,Math.round(P.ec*WOMEN.ec));
}
if(o.every)P.every=o.every;
return P;
}


function seed(id,o){
o=o||{};
var P=profile(id,o),rng=rngFor('evrec:'+(o.seed||'')+':'+id),codes=(o.codes&&o.codes.length?o.codes:['AUS','IND','ENG']).slice();
var cap=o.cap||{};
if(cap.hs&&P.hs>=cap.hs)P.hs=Math.max(50,cap.hs-1-Math.floor(rng()*6));
if(cap.bb&&(P.bb[0]>cap.bb[0]||(P.bb[0]===cap.bb[0]&&P.bb[1]<=cap.bb[1])))P.bb=[cap.bb[0],cap.bb[1]+1+Math.floor(rng()*5)];
if(cap.tt&&P.tt[0]>=cap.tt)P.tt[0]=Math.max(150,cap.tt-1-Math.floor(rng()*9));
if(cap.f100&&P.f100<=cap.f100)P.f100=cap.f100+1+Math.floor(rng()*3);
var every=Math.max(1,num(P.every,1)),used={},y0=num(o.y0,YEAR0),sides=(o.sides||[]).slice();
var pick=function(){return codes[Math.floor(rng()*Math.min(codes.length,10))];};

var vsOf=function(c){
var oth=sides.length?sides:codes.filter(function(x){return x!==c;});
return oth.length?oth[Math.floor(rng()*oth.length)]:null;
};
var when=function(){return-every*Math.floor(rng()*8);};
var who=function(k){
var c=pick(),n=null;
for(var t=0;t<6;t++){n=typeof o.nameFn==='function'?o.nameFn(c,id+':'+k+':'+t):null;if(!n|| !used[n])break;}
if(n)used[n]=1;
return{c:c,n:n||null};
};
var B={y0:y0,v:VERSION,id:String(id),nm:o.name||String(id),sh:o.short||null,f:o.format||'ODI',lg:o.league?1:0,youth:o.youth?1:0,n:0,r:{},pv:{},log:[]};
var RH=o.women||o.real===false?null:REAL[baseId(id)]||null;
keysOf(B).forEach(function(k){
var h=who(k),e={id:null,n:h.n,c:h.c,vs:EDITION[k]?null:vsOf(h.c),s:when(),old:1};

var rh=RH&&RH[k];
if(rh){
e.n=k==='tt'?null:rh[0];e.c=rh[1];e.vs=rh[2]||(EDITION[k]?null:vsOf(rh[1]));e.s=seasonOf(rh[3],y0);
if(e.n&&typeof o.realId==='function')e.id=o.realId(e.n)||null;
}
if(k==='hs'){e.v=P.hs;e.x=rng()<0.4?1:0;e.b=Math.round(P.hs*(o.format==='TEST'?1.9:o.format==='T20'?0.52:0.85));}
else if(k==='bb'){e.v=P.bb[0];e.x=P.bb[1];}
else if(k==='tt'){e.v=P.tt[0];e.x=P.tt[1];e.n=null;}
else if(k==='f100'){e.v=P.f100;e.x=100+Math.floor(rng()*40);}
else e.v=P[k];
if(EDITION[k])e.x=0;

if(rh&&rh[4]!==undefined&&rh[4]!==null)e.v=rh[4];
if(rh&&rh[5]!==undefined&&rh[5]!==null)e.x=rh[5];
B.r[k]=e;
});
return B;
}

function valid(book){
if(!isObj(book)||book.v!==VERSION|| !isObj(book.r)|| !Array.isArray(book.log))return false;
return keysOf(book).every(function(k){var e=book.r[k];return isObj(e)&&typeof e.v==='number';});
}


function better(k,c,o){
if(!o)return true;
if(k==='bb')return c.v>o.v||(c.v===o.v&&c.x<o.x);
if(LOW[k])return c.v<o.v;
return c.v>o.v;
}
function evWord(book){return book.nm;}
function figV(k,e){return k==='bb'?e.v+'/'+e.x:k==='hs'?e.v+(e.x?'*':''):k==='tt'?e.v+(e.x<10?'/'+e.x:''):String(e.v);}
function holderOf(e){return e?(e.n||e.c||'somebody'):'nobody';}

function text(book,k,e,o,nm){
var vs=e.vs&&nm?' against '+nm(e.vs):'',ev=evWord(book),was=o?' (it was '+figV(k,o)+', by '+holderOf(o)+')':'';
var side=e.c&&nm?nm(e.c):e.c||'a side';
if(k==='hs')return'RECORD: '+e.n+' makes '+figV(k,e)+vs+', the highest score in '+ev+' history'+was+'.';
if(k==='bb')return'RECORD: '+e.n+' takes '+e.v+'/'+e.x+vs+', the best figures in '+ev+' history'+was+'.';
if(k==='tt')return'RECORD: '+side+' make '+figV(k,e)+vs+', the highest total in '+ev+' history'+was+'.';
if(k==='f100')return'RECORD: '+e.n+' reaches a hundred in '+e.v+' balls'+vs+', the fastest in '+ev+' history'+(o?' (the old one took '+o.v+' balls, by '+holderOf(o)+')':'')+'.';
var one=e.v===1,what=k==='er'?(one?'run':'runs'):k==='ew'?(one?'wicket':'wickets'):k==='e6'?(one?'six':'sixes'):(one?'catch':'catches');
if(book.lg)return'RECORD: '+e.n+' has '+e.v+' '+what+' in this season\u2019s '+book.nm+', the most in one season of it'+was+'.';
return'RECORD: '+e.n+' has '+e.v+' '+what+' at this '+book.nm+', the most in one '+book.nm+was+'.';
}

function put(book,k,c,ctx){
var o=book.r[k];
if(!better(k,c,o))return null;

if(EDITION[k]&&o&&o.ek!==undefined&&o.ek===c.ek&&o.id&&o.id===c.id){o.v=c.v;return null;}
c.s=num(ctx.s,0);


if(ctx.cd&& !EDITION[k])c.cd=ctx.cd;
if(o&&o.cd&& !o.y)delete o.cd;
if(c.id&&typeof ctx.you==='function'&&ctx.you(c.id)){c.y=1;if(ctx.dif)c.d=ctx.dif;}
book.r[k]=c;
book.pv[k]=o||null;
book.n=(book.n|0)+1;
var t=text(book,k,c,o,ctx.natName);
book.log.unshift({n:book.n,k:k,s:c.s,t:t,id:c.id||null,y:c.y?1:0});
if(book.log.length>LOG_MAX)book.log.length=LOG_MAX;
return{k:k,text:t,id:c.id||null,y: !!c.y,e:c,o:o||null};
}

function b100Of(x){
if(!(x[3]>=100))return 0;
if(num(x[13],0)>0)return x[13]|0;
var b=num(x[4],0);
return b>0?Math.max(1,Math.ceil(b*100/x[3])):0;
}

function tallies(book,ctx,lines){
if(Array.isArray(ctx.tally))return ctx.tally;
var ek=ctx.ek===undefined?ctx.s:ctx.ek;
if(!isObj(book.ed)||book.ed.k!==ek)book.ed={k:ek,p:{}};
var P=book.ed.p;
(lines||[]).forEach(function(x){
if(!Array.isArray(x)||x[0]===null||x[0]===undefined)return;
var id=String(x[0]),t=P[id]||(P[id]=[x[1]||'',flagOf(ctx,id,x[2])||'',0,0,0,0]);
t[2]+=x[3]|0;t[3]+=x[8]|0;t[4]+=x[7]|0;t[5]+=keeperOf(ctx,id)?0:x[11]|0;
if(x[1])t[0]=x[1];
});
return Object.keys(P).map(function(id){var t=P[id];return{id:id,n:t[0],c:t[1],r:t[2],w:t[3],x6:t[4],ct:t[5]};});
}
var ED_FIELD={er:'r',ew:'w',e6:'x6',ec:'ct'};


function flagOf(ctx,id,code){return ctx&&typeof ctx.flag==='function'?ctx.flag(id,code)||code:code;}
function keeperOf(ctx,id){return!!(ctx&&typeof ctx.keeper==='function'&&ctx.keeper(id));}
function edCheck(book,ctx,tl,out){
var ek=ctx.ek===undefined?ctx.s:ctx.ek;
keysOf(book).forEach(function(k){
var f=ED_FIELD[k];
if(!f)return;
var top=null;
(tl||[]).forEach(function(t){if(t&&num(t[f],0)>0&&(!top||t[f]>top[f]))top=t;});
if(!top)return;
var r=put(book,k,{v:top[f],x:0,id:top.id,n:top.n,c:top.c,vs:null,ek:ek},ctx);
if(r)out.push(r);
});
}



function cardFrom(scores,lines,nameOf){
var sc=(Array.isArray(scores)?scores:[]).filter(function(x){return x&&num(x.runs,0)>=0;}),ls=Array.isArray(lines)?lines:[],blocks=[],cur=null;
if(!sc.length)return null;
ls.forEach(function(x){
if(!Array.isArray(x)||x[0]===null||x[0]===undefined)return;
var bat= !!x[12];
if(bat&&(!cur||cur.after)){cur={bats:[],bowls:[],after:false};blocks.push(cur);}
if(!cur)return;
if(bat)cur.bats.push(x);
else{cur.after=true;if(num(x[9],0)>0||num(x[10],0)>0)cur.bowls.push(x);}
});
var split=blocks.length===sc.length;
return sc.slice(0,4).map(function(s,i){
var b=split?blocks[i]:null,side=String(s.side||''),nm=typeof nameOf==='function'?nameOf(side):side;
var bats=b?b.bats.slice().sort(function(p,q){return num(q[3],0)-num(p[3],0)||num(p[4],0)-num(q[4],0);}).slice(0,2)
.map(function(x){return[String(x[1]||''),num(x[3],0),num(x[4],0),x[5]?1:0];}):[];
var bowls=b?b.bowls.slice().sort(function(p,q){return num(q[8],0)-num(p[8],0)||num(p[10],0)-num(q[10],0)||num(q[9],0)-num(p[9],0);}).slice(0,2)
.map(function(x){return[String(x[1]||''),num(x[8],0),num(x[10],0),num(x[9],0)];}):[];
return[side,String(nm||side),num(s.runs,0),num(s.wk,0),num(s.balls,0),bats,bowls];
});
}

function match(book,ctx,res){
var out=[];
if(!valid(book)|| !res)return out;
ctx=ctx||{};
ctx.cd=cardFrom(res.scores,res.lines,ctx.natName);
var lines=Array.isArray(res.lines)?res.lines:[],scores=Array.isArray(res.scores)?res.scores:[];

var other=function(code,id){
var o=null;
if(book.lg){
var sd=Array.isArray(res.sides)&&res.sides.length===2?res.sides:null,mine=id&&typeof ctx.teamOf==='function'?ctx.teamOf(id):null;
if(!sd)return null;
return mine===sd[0]?sd[1]:mine===sd[1]?sd[0]:null;
}
scores.forEach(function(sc){var c=codeOf(sc.side);if(c&&c!==code)o=c;});
return o;
};
var ek=ctx.ek===undefined?ctx.s:ctx.ek,has={};
keysOf(book).forEach(function(k){has[k]=1;});
lines.forEach(function(x){
if(!Array.isArray(x)||x[0]===null||x[0]===undefined)return;
var id=String(x[0]),code=x[2]||null,vs=other(code,id);
code=flagOf(ctx,id,code);
if(x[12]){
if(has.hs&&(x[3]|0)>0){var r1=put(book,'hs',{v:x[3]|0,x:x[5]?0:1,b:x[4]|0,id:id,n:x[1],c:code,vs:vs,ek:ek},ctx);if(r1)out.push(r1);}
var b1=has.f100?b100Of(x):0;
if(b1){var r2=put(book,'f100',{v:b1,x:x[3]|0,id:id,n:x[1],c:code,vs:vs,ek:ek},ctx);if(r2)out.push(r2);}
}

if(has.bb&&(x[9]|0)>0&&(x[8]|0)>0&& !((x[10]|0)===0&&(x[9]|0)>=18)){var r3=put(book,'bb',{v:x[8]|0,x:x[10]|0,id:id,n:x[1],c:code,vs:vs,ek:ek},ctx);if(r3)out.push(r3);}
});
if(has.tt)scores.forEach(function(sc){
if(!sc|| !(num(sc.runs,0)>0))return;
var c=book.lg?String(sc.side):codeOf(sc.side),r4=put(book,'tt',{v:sc.runs|0,x:sc.wk|0,id:null,n:null,c:c,vs:book.lg?(Array.isArray(res.sides)&&res.sides.length===2?(c===res.sides[0]?res.sides[1]:c===res.sides[1]?res.sides[0]:null):null):other(c),ek:ek},ctx);
if(r4)out.push(r4);
});
if(lines.length||Array.isArray(ctx.tally))edCheck(book,ctx,tallies(book,ctx,lines),out);
return out;
}

function tallyCheck(book,ctx){
var out=[];
if(!valid(book)|| !ctx|| !Array.isArray(ctx.tally))return out;
edCheck(book,ctx,ctx.tally,out);
return out;
}

function adopt(book,k,e){
if(!valid(book)|| !isObj(e)||typeof e.v!=='number'||keysOf(book).indexOf(k)<0)return false;
var o=book.r[k];
if(!better(k,e,o))return false;
book.r[k]=e;
book.pv[k]=o||null;
return true;
}



function watch(book,me){
var out=[];
if(!valid(book)|| !me)return out;
var add=function(k,cur){
var e=book.r[k];
if(!e||keysOf(book).indexOf(k)<0)return;
var need=Math.max(0,e.v+1-cur);
out.push({k:k,label:LABEL[k],long:longLabel(book,k),rec:e,year:yearOf(e.s,book.y0),value:figV(k,e),cur:cur,need:need,pct:e.v>0?Math.min(1,cur/e.v):0,
text:longLabel(book,k)+': '+e.v+', '+holderOf(e)+' ('+yearOf(e.s,book.y0)+')'+'. YOU: '+cur+(need>0?' · '+need+' TO GO':' · THE RECORD')});
};
if(me.bats!==false)add('er',num(me.r,0));
if(me.bowls)add('ew',num(me.w,0));
if(num(me.x6,0)>0)add('e6',num(me.x6,0));
return out;
}








var REACH={third:1/3,pace:1.5,maxPm:{r:{ODI:150,T20:100,TEST:220},w:{ODI:7,T20:5,TEST:10},x6:{ODI:10,T20:9,TEST:8}}};
var FIELD={er:'r',ew:'w',e6:'x6'};



function chase(book,me,ctx){
if(!valid(book)|| !me)return[];
ctx=ctx||{};
var rows=watch(book,me);
if(!(num(me.m,0)>0)){

var er=rows.filter(function(r){return r.k==='er';})[0],ew=rows.filter(function(r){return r.k==='ew';})[0],pick=er||ew;
if(er&&ew){
var rt=me.rate||{},games=Math.max(1,num(ctx.left,6));
var a=er.rec.v/Math.max(1,num(rt.r,25)*games),b=ew.rec.v/Math.max(0.2,num(rt.w,1)*games);
pick=me.bats===false?ew:b<a?ew:er;
}
if(!pick)return[];
pick.aim=true;
return[pick];
}
var f=book.f==='TEST'?'TEST':book.f==='T20'?'T20':'ODI';
return rows.filter(function(r){
if(r.need<=0)return true;
var fld=FIELD[r.k],gap=r.need,left=ctx.left;
if(left!==null&&left!==undefined&&gap>Math.max(0,left)*REACH.maxPm[fld][f])return false;
var rate=num(me.m,0)>0?num(me[fld],0)/me.m:0;
r.reach=gap<=r.rec.v*REACH.third|| !!(ctx.half&&ctx.lead&&ctx.lead[fld])||(left>0&&rate>0&&gap<=REACH.pace*rate*left);
return r.reach;
});
}


function reseed(book,fresh){
if(!valid(book)|| !valid(fresh))return 0;
var n=0;
keysOf(book).forEach(function(k){
var e=book.r[k];
if(e&&e.old&& !(num(e.s,0)>0)&&fresh.r[k]){book.r[k]=fresh.r[k];n++;}
});
if(fresh.sh&& !book.sh)book.sh=fresh.sh;
return n;
}

function longLabel(book,k){
var nm=String(book.sh||book.nm||'').toUpperCase(),a= /^U19/.test(nm)?'A ': /^[AEIOU]/.test(nm)?'AN ':'A ';
if(book.lg)return EDITION[k]?LABEL[k].replace('A TOURNAMENT','A SEASON')+' · '+nm:LABEL[k]+' · '+nm;
if(EDITION[k])return LABEL[k].replace('IN A TOURNAMENT','IN '+a+nm);
return LABEL[k]+' · '+nm;
}


function unitOf(k,e){
var one=e.v===1;
if(k==='f100')return one?'BALL':'BALLS';
if(k==='hs'&&e.b)return e.b+(e.b===1?' BALL':' BALLS');
if(k==='er')return one?'RUN':'RUNS';
if(k==='ew')return one?'WKT':'WKTS';
if(k==='e6')return one?'SIX':'SIXES';
if(k==='ec')return one?'CATCH':'CATCHES';
return'';
}
function view(book,o){
if(!valid(book))return null;
o=o||{};
var season=num(o.season,1),nameOf=typeof o.nameOf==='function'?o.nameOf:function(id,n){return n;};
var youOf=function(e){return!!(e&&(e.y||(e.id&&typeof o.you==='function'&&o.you(e.id))));};
var rows=keysOf(book).map(function(k){
var e=book.r[k],pv=book.pv[k];
if(!e)return null;
var who=k==='tt'?(e.c?(typeof o.natName==='function'?o.natName(e.c):e.c):''):nameOf(e.id,e.n,e.c)||e.n||'';
return{key:k,label:book.lg&&EDITION[k]?LABEL[k].replace('A TOURNAMENT','A SEASON'):LABEL[k],long:longLabel(book,k),value:figV(k,e),unit:unitOf(k,e),v:e.v,x:e.x,
holder:{id:e.id||null,name:who,code:e.c||null},cd:e.cd||null,vs:e.vs||null,vsName:e.vs?(typeof o.natName==='function'?o.natName(e.vs):e.vs):null,
year:yearOf(e.s,o.y0||book.y0),season:e.s,old: !!e.old&& !(e.s>0),
ago:e.s>0?0:Math.max(1,season-e.s),you:youOf(e),dif:e.d||null,difName:e.d?(DIFF_NAME[e.d]||String(e.d).toUpperCase()):null,
prev:pv?{value:figV(k,pv),name:k==='tt'?(pv.c&&typeof o.natName==='function'?o.natName(pv.c):pv.c):nameOf(pv.id,pv.n,pv.c)||pv.n||'',season:pv.s,year:yearOf(pv.s,o.y0||book.y0),old: !!pv.old}:null};
}).filter(Boolean);
return{id:book.id,name:book.nm,short:book.sh||null,format:book.f,league: !!book.lg,youth: !!book.youth,rows:rows,
log:book.log.map(function(x){return{season:x.s,key:x.k,text:x.t,you: !!x.y,id:x.id};})};
}

TC.EventRecords={
VERSION:VERSION,KEYS:KEYS,LABEL:LABEL,PROF:PROF,LEAGUE:LEAGUE,DIFF_NAME:DIFF_NAME,REAL:REAL,YEAR0:YEAR0,seasonOf:seasonOf,yearOf:yearOf,cardFrom:cardFrom,
profile:profile,seed:seed,valid:valid,match:match,tallyCheck:tallyCheck,adopt:adopt,watch:watch,view:view,chase:chase,reseed:reseed,REACH:REACH,
label:label,longLabel:longLabel,figure:figV,better:better,keysOf:keysOf
};
})(typeof window!=='undefined'?window:globalThis);
