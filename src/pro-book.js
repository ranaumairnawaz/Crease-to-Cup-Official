





































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var VERSION=1;
var LIM={recent:30,standsKey:8,partners:40,foes:40,cards:240,rowStands:10,
tSeasons:5,tcards:160};
var FMTS=['T10','T20','ODI','TEST'];
var LVLS=['club','u19','domestic','A','franchise','international'];
var FULL_SPELL={T10:12,T20:24,ODI:60,TEST:90};
var BAT_KINDS=['hs','f50','f100','six','sr','lg','ps'],BOWL_KINDS=['bb','bm','ec'],FIELD_KINDS=['ct'];
var KINDS={
hs:{label:'HIGHEST SCORE'},f50:{label:'FASTEST FIFTY'},f100:{label:'FASTEST HUNDRED'},
six:{label:'MOST SIXES IN AN INNINGS'},sr:{label:'BEST STRIKE RATE (30+)'},lg:{label:'LONGEST INNINGS'},
ps:{label:'BIGGEST PARTNERSHIP'},bb:{label:'BEST BOWLING'},bm:{label:'BEST MATCH FIGURES'},
ec:{label:'MOST ECONOMICAL SPELL'},ct:{label:'MOST CATCHES IN A MATCH'}
};

var MILE={
'50':['FIFTY',4],'100':['HUNDRED',1],'150':['150',1],'200':['DOUBLE HUNDRED',1],'250':['250',1],'300':['TRIPLE HUNDRED',1],
'3w':['THREE-FOR',4],'5w':['FIVE-FOR',1],'10w':['TEN IN A MATCH',1],hat:['HAT-TRICK',1],final:['FINAL',1],
record:['WORLD RECORD',1],farewell:['FAREWELL',1]
};


var BIG_BANDS=['400','500','600','700','800','900','1000'];
var BIG_WORDS={'400':['FOUR HUNDRED','Four hundred'],'500':['FIVE HUNDRED','Five hundred'],'600':['SIX HUNDRED','Six hundred'],
'700':['SEVEN HUNDRED','Seven hundred'],'800':['EIGHT HUNDRED','Eight hundred'],'900':['NINE HUNDRED','Nine hundred'],
'1000':['A THOUSAND','A thousand']};
BIG_BANDS.forEach(function(b){MILE[b]=[BIG_WORDS[b][0],1];});

function batBand(runs){
if(runs>=400)return String(Math.min(1000,Math.floor(runs/100)*100));
return runs>=300?'300':runs>=250?'250':runs>=200?'200':runs>=150?'150':runs>=100?'100':runs>=50?'50':null;
}
var CAREER_MS={debut:1,cap:1,first:1,record:1};
var COMP_LABEL={spl:'SPL',nt20:'NT20',tpl:'TPL',t20i:'T20I',odi:'ODI',atour:'A tour',aser:'A series',fc:'First-class',test:'Test',
t20wc:'T20 World Cup',odiwc:'World Cup',champions:'Champions Cup',tcfinal:'TC final',
wcq:'World Cup Qualifier',dcup:'T20 Cup',ofl:'Passport League',
u19odi:'Youth ODI',u19test:'Youth Test',u19wc:'U19 World Cup',u19q:'U19 Qualifier'};

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function r1(v){return Math.round(v*10)/10;}
function r2(v){return Math.round(v*100)/100;}
function upper(s){return str(s).toUpperCase();}
function Pro(){return TC.Pro||null;}
function arr(v){return Array.isArray(v)?v:[];}
function PD(){return TC.ProData||null;}

function oversText(balls){balls=Math.max(0,Math.round(num(balls,0)));return Math.floor(balls/6)+'.'+(balls%6);}
function ballsOfOvers(v){
if(typeof v==='number'&&isFinite(v)){var o=Math.floor(v);return o*6+Math.round((v-o)*10);}
var m= /^(\d+)(?:\.(\d))?$/.exec(str(v).trim());
return m?Number(m[1])*6+Number(m[2]||0):null;
}
function ordinal(n){var s=['TH','ST','ND','RD'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function ext(o){
for(var i=1;i<arguments.length;i++){var x=arguments[i];if(x)for(var k in x)if(has(x,k)&&x[k]!==undefined)o[k]=x[k];}
return o;
}
function norm(s){return str(s).replace(/\s+/g,' ').trim().toUpperCase();}
function isKo(st){return/final|semi|quarter/i.test(str(st));}
function cardOfEntry(e){return e&& !e.old&&num(e.m,0)>0?'m'+e.m:null;}


var ARCH=null,CACHE={};
function arch(){
if(ARCH)return ARCH;
var S=TC.Saves;
return S&&S.archive&&typeof S.archive.put==='function'?S.archive:null;
}
function cardKey(cid,id){return cid+'/c/'+id;}
function seasonKey(cid,s){return cid+'/s/'+s;}
function cacheOf(cid){return CACHE[cid]||(CACHE[cid]={seasons:{},warm:null,swept:false,done:false});}
function chunkText(rows,ms){return JSON.stringify({v:1,rows:rows||[],ms:ms||[]});}


function lgRead(t){
var D=PD(),code=D&&typeof D.league==='function'?D.league():null;
return code&&typeof t==='string'?D.leagueText(t,code,D.world()):t;
}
function shownLabel(lab){
var D=PD(),C=D&&D.COMPETITIONS?D.COMPETITIONS.spl:null;
return lab===COMP_LABEL.spl&&C&&C.short?C.short:lab;
}
function readChunk(t){
var c=null;
t=lgRead(t);
if(typeof t==='string'){try{c=JSON.parse(t);}catch(e){c=null;}}
if(Array.isArray(c))return{rows:c.filter(isObj),ms:[]};
if(!isObj(c))return null;
return{rows:Array.isArray(c.rows)?c.rows.filter(isObj):[],ms:Array.isArray(c.ms)?c.ms.filter(isObj):[]};
}


function fresh(p,n){
var st=p.stats||{},played=num(st.matches,0)|0;

var from=typeof n==='number'&&n>0?n:played+1;
return{v:VERSION,from:from,fromSeason:num(p.season,1)|0,n:from-1,bests:{},ps:[],pt:{},pp:{},out:{},nem:{},bun:{},
cur:{s:num(p.season,1)|0,rows:[],ms:[]},keep:{},fin:[],cnt:{},cards:[],hb:[],hbn:[],hbFrom:from,hbSeason:num(p.season,1)|0};
}
function repair(B){
if(!isObj(B.bests))B.bests={};
for(var k in B.bests)if(has(B.bests,k)){if(!KINDS[k]|| !Array.isArray(B.bests[k]))delete B.bests[k];else B.bests[k]=B.bests[k].filter(isObj);}
['ps','fin','cards'].forEach(function(f){if(!Array.isArray(B[f]))B[f]=[];});
B.ps=B.ps.filter(isObj);B.fin=B.fin.filter(Array.isArray);B.cards=B.cards.filter(function(x){return typeof x==='string';});
B.tp=Array.isArray(B.tp)?B.tp.filter(function(x){return Array.isArray(x)&&num(x[0],0)>0;}):[];
['pt','pp','out','nem','bun','keep','cnt'].forEach(function(f){if(!isObj(B[f]))B[f]={};});
for(k in B.pp)if(has(B.pp,k)&& !isObj(B.pp[k]))delete B.pp[k];
if(!isObj(B.cur))B.cur={s:1,rows:[],ms:[]};
B.cur.s=Math.max(1,num(B.cur.s,1)|0);
if(!Array.isArray(B.cur.rows))B.cur.rows=[];
if(!Array.isArray(B.cur.ms))B.cur.ms=[];
B.cur.rows=B.cur.rows.filter(isObj);B.cur.ms=B.cur.ms.filter(isObj);
B.from=Math.max(1,num(B.from,1)|0);
B.fromSeason=Math.max(1,num(B.fromSeason,1)|0);
B.n=Math.max(0,num(B.n,B.from-1)|0);

if(!Array.isArray(B.hb)){B.hb=[];B.hbFrom=B.n+1;B.hbSeason=num(B.cur.s,1)|0;}
if(!Array.isArray(B.hbn))B.hbn=[];
B.hbn=B.hbn.map(function(n){return typeof n==='string'?n:'';});
B.hb=B.hb.filter(function(e){return hbOk(B,e);});
B.hbFrom=Math.max(1,num(B.hbFrom,B.from)|0);
B.hbSeason=Math.max(1,num(B.hbSeason,B.fromSeason)|0);
return B;
}

function ensure(p,n){
if(!p||typeof p!=='object')return null;
var B=p.book;
if(!isObj(B)||B.v!==VERSION){
B=p.book=fresh(p,n);
if(B.from>1){try{seed(p,B);}catch(e){}}
return B;
}
return repair(B);
}

function seed(p,B){
var st=p.stats||{},lines=isObj(st.lines)?st.lines:{},R=isObj(p.records)?p.records:{};
Object.keys(lines).forEach(function(key){
var L=lines[key],fl=key.split('|'),f=fl[0],l=fl[1];
if(!isObj(L)||FMTS.indexOf(f)<0)return;
var bt=isObj(L.bat)?L.bat:{},bw=isObj(L.bowl)?L.bowl:{};
if(num(bt.inns,0)>0){
var e={v:num(bt.hs,0)|0,no:bt.hsNo?1:0,f:f,l:l,old:1};
if(isObj(R.hs)&&R.hs.format===f&&R.hs.level===l&&R.hs.runs===e.v)ext(e,{o:R.hs.vs,s:R.hs.season,b:R.hs.balls});
offer(B,'hs',e);
}
if(typeof bw.bbR==='number'&&num(bw.inns,0)>0){
var w={w:num(bw.bbW,0)|0,r:bw.bbR|0,f:f,l:l,old:1};
if(isObj(R.bbi)&&R.bbi.format===f&&R.bbi.level===l&&R.bbi.w===w.w&&R.bbi.r===w.r)ext(w,{o:R.bbi.vs,s:R.bbi.season});
offer(B,'bb',w);
}
});
var F=isObj(R.fastest)?R.fastest:{};
Object.keys(F).forEach(function(key){
var fl=key.split('|'),s=F[key];
if(!isObj(s)||FMTS.indexOf(fl[0])<0)return;
if(isObj(s.f50)&&num(s.f50.balls,0)>0)offer(B,'f50',{b:s.f50.balls,f:fl[0],l:fl[1],o:s.f50.vs,s:s.f50.season,old:1});
if(isObj(s.f100)&&num(s.f100.balls,0)>0)offer(B,'f100',{b:s.f100.balls,f:fl[0],l:fl[1],o:s.f100.vs,s:s.f100.season,old:1});
});
if(isObj(R.sixes)&&num(R.sixes.n,0)>0)offer(B,'six',{v:R.sixes.n,f:null,l:null,o:R.sixes.vs,s:R.sixes.season,old:1});

var bySeason={};
(Array.isArray(st.log)?st.log:[]).forEach(function(e){
if(!isObj(e)|| !(num(e.n,0)>0)||e.n>=B.from)return;
var s=num(e.season,0)|0;
if(s)(bySeason[s]||(bySeason[s]=[])).push(rowFromLog(e));
});
var A=arch();
Object.keys(bySeason).forEach(function(sk){
var s=Number(sk),rows=bySeason[sk].sort(function(a,b){return a.m-b.m;});
if(s===B.cur.s)B.cur.rows=rows;
else if(A&&p.id){A.put(seasonKey(p.id,s),chunkText(rows,[]));cacheOf(p.id).seasons[s]={rows:rows,ms:[]};}
});
}
function rowFromLog(e){
var bt=isObj(e.bat)?e.bat:null,bw=isObj(e.bowl)?e.bowl:null;
var row={m:e.n|0,f:str(e.format)||null,l:str(e.level)||null,c:compLabel(e.comp),st:str(e.stage),o:str(e.opp),
r:e.won?'W':e.drawn?'D':e.tied?'T':'L',old:1};
if(bt)row.bt=(bt.text||((bt.runs|0)+(bt.notOut?'*':'')))+' ('+(bt.balls|0)+')';
if(bw&&(bw.balls>0||bw.runs>0))row.bw=(bw.wkts|0)+'/'+(bw.runs|0)+' ('+(bw.overs||oversText(bw.balls))+')';
if(e.catches)row.ct=e.catches|0;
if(e.potm)row.pm=1;
return row;
}



function cmpBest(kind,a,b){
switch(kind){
case'hs':return(num(a.v,0)-num(b.v,0))||((a.no|0)-(b.no|0))||(num(b.b,1e9)-num(a.b,1e9));
case'bb':case'bm':return(num(a.w,0)-num(b.w,0))||(num(b.r,1e9)-num(a.r,1e9));
case'f50':case'f100':return num(b.b,1e9)-num(a.b,1e9);
case'six':case'sr':case'lg':return(num(a.v,0)-num(b.v,0))||(num(a.r,0)-num(b.r,0));
case'ct':return num(a.v,0)-num(b.v,0);
case'ec':return(num(b.v,1e9)-num(a.v,1e9))||(num(a.w,0)-num(b.w,0))||(num(a.bl,0)-num(b.bl,0));
case'ps':return(num(a.v,0)-num(b.v,0))||(num(b.b,1e9)-num(a.b,1e9))||((b.u|0)-(a.u|0));
}
return 0;
}


function offer(B,kind,e){
var list=B.bests[kind]||(B.bests[kind]=[]),at= -1;
for(var i=0;i<list.length;i++)if(list[i].f===e.f&&list[i].l===e.l){at=i;break;}
if(at<0){list.push(e);return true;}
var c=cmpBest(kind,e,list[at]);
if(c>0||(c===0&&list[at].old&& !e.old)){list[at]=e;return true;}
return false;
}
function matchesFilter(e,fmt,lvl){
if(e.f===null||e.f===undefined)return fmt==='all'&&lvl==='all';
return(fmt==='all'||e.f===fmt)&&(lvl==='all'||e.l===lvl);
}

function bestOf(list,kind,fmt,lvl){
var best=null;
(list||[]).forEach(function(e){
if(!matchesFilter(e,fmt,lvl))return;
if(!best){best=e;return;}
var c=cmpBest(kind,e,best);
if(c>0||(c===0&&((best.old&& !e.old)||(!!best.old=== !!e.old&&num(e.m,0)>num(best.m,0)))))best=e;
});
return best;
}


function standKey(e){return e.f+'|'+e.l;}
function addStand(B,e){
var key=standKey(e),same=[],i;
for(i=0;i<B.ps.length;i++)if(standKey(B.ps[i])===key)same.push(i);
if(same.length<LIM.standsKey){B.ps.push(e);return true;}
var worst=same[0];
same.forEach(function(j){if(cmpBest('ps',B.ps[worst],B.ps[j])>0)worst=j;});
if(cmpBest('ps',e,B.ps[worst])>0){B.ps[worst]=e;return true;}
return false;
}


function addPartner(B,f,pid,name,e){
var map=B.pp[f]||(B.pp[f]={}),k=String(pid),x=map[k];
if(!x){
var keys=Object.keys(map);
if(keys.length>=LIM.partners){
var out=null;
keys.forEach(function(q){var y=map[q];if(out===null||y[7]<map[out][7]||(y[7]===map[out][7]&&y[2]<map[out][2]))out=q;});
if(out!==null)delete map[out];
}
x=map[k]=[name,0,0,0,0,0,0,0,null];
}
x[0]=name||x[0];
x[1]++;x[2]+=e.v;x[3]+=num(e.b,0);if(e.u)x[4]++;
if(e.v>=100)x[6]++;else if(e.v>=50)x[5]++;
x[7]=Math.max(x[7],num(e.s,0));
var b=x[8];
if(!b||e.v>b[0]||(e.v===b[0]&&e.u&& !b[1]))x[8]=[e.v,e.u?1:0,e.w,num(e.s,0),num(e.i,0),num(e.m,0)];
}





function stands(inn){
if(!inn)return[];
var rows=(Array.isArray(inn.batting)?inn.batting:[]).filter(isObj).slice();
rows.sort(function(a,b){return num(a.position,99)-num(b.position,99);});
if(!rows.length)return[];
var tot=inn.total,totRuns,totBalls;
if(isObj(tot)){totRuns=num(tot.runs,num(inn.runs,0));totBalls=typeof tot.balls==='number'?tot.balls:ballsOfOvers(tot.overs);}
else{totRuns=num(tot,num(inn.runs,0));totBalls=typeof inn.balls==='number'?inn.balls:ballsOfOvers(inn.overs);}
var queue=rows.slice(),crease=[queue.shift()],out=[],prevR=0,prevB=0,wk=0,approx=false;
if(queue.length)crease.push(queue.shift());
function howOf(r){return str(r&&(r.out&&r.out.how?r.out.how:r.how));}
function retiredRow(r){var h=howOf(r);return/retired/i.test(h)&& !/retired[ _]?out/i.test(h);}
function leaver(f){
var i;
if(typeof f.pos==='number')for(i=0;i<crease.length;i++)if(num(crease[i].position,-1)===f.pos)return i;
var nm=norm(f.batter||f.name),hits=[];
if(nm){
for(i=0;i<crease.length;i++)if(norm(crease[i].short)===nm||norm(crease[i].name)===nm)hits.push(i);
if(hits.length===1)return hits[0];
if(hits.length>1){var outHit=hits.filter(function(j){return!crease[j].notOut;});return outHit.length?outHit[0]:hits[0];}
return-1;
}
var outs=[];
for(i=0;i<crease.length;i++)if(f.retired?retiredRow(crease[i]): !crease[i].notOut)outs.push(i);
return outs.length===1?outs[0]: -1;
}
function bringIn(f){



approx=true;
var nm=norm(f.batter||f.name),qi= -1,i;
for(i=0;nm&&i<queue.length;i++)if(norm(queue[i].short)===nm||norm(queue[i].name)===nm){qi=i;break;}
if(qi<0){
for(i=0;i<crease.length;i++)if(!crease[i].notOut)return i;
return crease.length>1?1:0;
}
var gone= -1;
for(i=0;i<crease.length;i++)if(retiredRow(crease[i])){gone=i;break;}
if(gone<0)for(i=0;i<crease.length;i++)if(crease[i].notOut){gone=i;break;}
if(gone<0)gone=0;
crease[gone]=queue.splice(qi,1)[0];
return gone;
}
(Array.isArray(inn.fow)?inn.fow:[]).forEach(function(f){
if(!isObj(f)|| !crease.length)return;
var fr=num(f.runs,prevR),fb=typeof f.balls==='number'?f.balls:ballsOfOvers(f.over);
if(fb===null)fb=prevB;
var at=leaver(f);
if(at<0)at=bringIn(f);
var ret=f.retired===true;
var s={wicket:wk+1,runs:Math.max(0,fr-prevR),balls:Math.max(0,fb-prevB),a:crease[0],b:crease[1]||null,unbroken:false};
if(ret)s.retired=true;
out.push(s);
if(!ret)wk++;
prevR=Math.max(prevR,fr);prevB=Math.max(prevB,fb);
var nx=queue.shift();
if(nx)crease[at]=nx;else crease.splice(at,1);
});

var left=rows.filter(function(r){return r.notOut&& !retiredRow(r);});
var pair=crease.length===2?crease:null;
if(pair&&(!pair[0].notOut|| !pair[1].notOut||retiredRow(pair[0])||retiredRow(pair[1]))){approx=true;pair=left.length===2?left:null;}
if(pair){
var lr=Math.max(0,totRuns-prevR),lb=totBalls===null?0:Math.max(0,totBalls-prevB);
if(lr>0||lb>0)out.push({wicket:wk+1,runs:lr,balls:lb,a:pair[0],b:pair[1],unbroken:true});
}
if(approx)out.forEach(function(s){s.approx=true;});
return out;
}


function sideOf(fm,pid){
var t=fm.teams||{},side='A';
['A','B'].forEach(function(s){
var pl=t[s]&&t[s].players;
if(Array.isArray(pl))pl.forEach(function(x){if(x&&(x.isPlayer||(pid!==undefined&&pid!==null&&x.id===pid)))side=s;});
});
return side;
}
function compLabel(id){
if(!id)return'';
if(COMP_LABEL[id])return COMP_LABEL[id];
var C=PD()&&PD().COMPETITIONS&&PD().COMPETITIONS[id];
return C?str(C.short||C.name):str(id);
}
function teamRow(T){
if(!T)return null;
var k=T.kit||{};
return[T.id===undefined?null:T.id,str(T.name),str(T.short),str(T.ref)||null,str(k.shirt)||null,str(k.accent||k.helmet)||null];
}
function compactWith(p,fm,ctx,n){
ctx=ctx||{};
var fx=ctx.fx||{},rep=ctx.report||{},ev=rep.event||{};
var pid=fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:(p?p.id:null);
var me=sideOf(fm,pid),teams=fm.teams||{};
var pl=[],ix={A:{},B:{}},bySh={A:{},B:{}};
function addPl(s,x){
var id=x&&x.id!==undefined?x.id:null,row=[id,str(x&&x.name),str(x&&x.short),s];
if(x&&(x.isPlayer||(id!==null&&id===pid)))row.push(1);
if(id!==null)ix[s][String(id)]=pl.length;
if(x&&x.short&& !has(bySh[s],x.short))bySh[s][x.short]=pl.length;
pl.push(row);
return pl.length-1;
}
['A','B'].forEach(function(s){
var T=teams[s];
(T&&Array.isArray(T.players)?T.players:[]).forEach(function(x){
if(!x||(x.id!==undefined&&x.id!==null&&has(ix[s],String(x.id))))return;
addPl(s,x);
});
});
function idxOf(s,id,short){
if(id!==undefined&&id!==null&&has(ix[s],String(id)))return ix[s][String(id)];
if(short&&has(bySh[s],short))return bySh[s][short];
return-1;
}
var map={},inns=[];
(Array.isArray(fm.innings)?fm.innings:[]).forEach(function(inn,fi){
if(!inn)return;
var prev=inns.length?inns[inns.length-1].s:null;
var bs=inn.battingSide==='A'||inn.battingSide==='B'?inn.battingSide:prev?(prev==='A'?'B':'A'):(fm.battingFirst==='B'?'B':'A');
var ws=bs==='A'?'B':'A',bats=[],dnb=[],nb=typeof inn.nextBatIdx==='number'?inn.nextBatIdx:2;
(Array.isArray(inn.batters)?inn.batters:[]).forEach(function(b,j){
if(!b)return;
var pp=b.player||{},pi=idxOf(bs,pp.id,b.short||pp.short);
if(pi<0)pi=addPl(bs,{id:pp.id,name:b.name||pp.name,short:b.short||pp.short,isPlayer:pp.isPlayer});
var batted=(b.balls|0)>0|| !!b.out||j<nb||j===inn.strikerIdx||j===inn.nonStrikerIdx;
if(!batted){dnb.push(pi);return;}
var o=b.out,how=o?str(o.how||'out'):'',bi= -1,fi2= -1;
if(o){
bi=idxOf(ws,o.bowlerId,o.bowler);
if(o.fielderId!==undefined||o.fielder){
fi2=idxOf(ws,o.fielderId,o.fielder);
if(fi2<0&&o.fielder)fi2=str(o.fielder);
}
}
var row=[pi,b.runs|0,b.balls|0,b.fours|0,b.sixes|0,how];
if(bi>=0||fi2!== -1)row.push(bi);
if(fi2!== -1)row.push(fi2);
bats.push(row);
});
var bowl=[];
(Array.isArray(inn.bowlers)?inn.bowlers:[]).forEach(function(w){
if(!w|| !((w.balls|0)>0||(w.runs|0)>0))return;
var pp=w.player||{},pi=idxOf(ws,pp.id,w.short||pp.short);
if(pi<0)pi=addPl(ws,{id:pp.id,name:w.name||pp.name,short:w.short||pp.short,isPlayer:pp.isPlayer});
bowl.push([pi,w.balls|0,w.maidens|0,w.runs|0,w.wickets|0,w.wides|0,w.noballs|0]);
});
var fw=(Array.isArray(inn.fallOfWickets)?inn.fallOfWickets:[]).map(function(f){
var b=typeof f.balls==='number'?f.balls:ballsOfOvers(f.over);
var row=[f.wicket|0,f.runs|0,b===null? -1:b,str(f.batter)];
if(f.retired)row.push(1);
return row;
});
var ex=inn.extrasDetail;
var I={s:bs,R:inn.runs|0,W:inn.wickets|0,B:inn.balls|0,
x:ex?[ex.byes|0,ex.legbyes|0,ex.wides|0,ex.noballs|0,inn.extras|0].concat(ex.pen?[ex.pen|0]:[]):[0,0,inn.extras|0,0,inn.extras|0],
b:bats,w:bowl,fw:fw};
if(dnb.length)I.dnb=dnb;
var si=1;
inns.forEach(function(q){if(q.s===bs)si++;});
if(si>1)I.si=si;
if(inn.declared)I.d=1;
if(inn.followOn)I.fo=1;
if(inn.timeUp)I.tu=1;
if(typeof inn.target==='number')I.tg=inn.target;
map[fi]=inns.length;
inns.push(I);
});
var res=isObj(fm.result)?fm.result:{},oppSide=me==='A'?'B':'A';
var opp=isObj(ev.opponent)?ev.opponent:null;
var card={v:1,id:'m'+n,n:n,s:p?num(p.season,0):0,a:p?num(p.age,0):0,f:str(fx.format||fm.format)||null,
l:str(fx.level||ev.level||fm.level)||null,c:compLabel(fx.compId||ev.competition),st:str(fx.stage||ev.stage),
g:'',me:me,pid:pid,o:opp?str(opp.name):str(teams[oppSide]&&teams[oppSide].name),
r:str(res.text),w:res.winner==='A'||res.winner==='B'?res.winner:null,
t:{A:teamRow(teams.A),B:teamRow(teams.B)},pl:pl,i:inns};
if(res.drawn)card.dr=1;
if(fx.ko)card.ko=String(fx.ko);
if(fx.key||fm.eventKey)card.k=str(fx.key||fm.eventKey);
try{if(Pro()&&typeof Pro().venueOf==='function'&&fx.key)card.g=str(Pro().venueOf(p,fx));}catch(e){card.g='';}
if(!card.g&&fm.venueName)card.g=str(fm.venueName);
var pm=fm.potm;
if(isObj(pm)){

var pmi= -1,sides=pm.side==='B'?['B','A']:['A','B'];
sides.forEach(function(s){if(pmi<0&&pm.id!==undefined&&pm.id!==null&&has(ix[s],String(pm.id)))pmi=ix[s][String(pm.id)];});
sides.forEach(function(s){if(pmi<0)pmi=idxOf(s,null,pm.short);});
if(pmi>=0)card.pm=[pmi,str(pm.line)];
}
return{card:card,map:map,pid:pid};
}
function compact(p,fm,ctx,n){return compactWith(p,fm,ctx,n).card;}


function dismissalText(how,bowler,fielder){
if(!how)return'not out';
if(/retired/i.test(how))return/out$/i.test(how)|| /retired[ _]out/i.test(how)?'retired out': /not/i.test(how)?'retired not out':'retired hurt';
var o={how:how,bowler:bowler||null,fielder:fielder||null};
try{if(TC.Match&&typeof TC.Match.dismissalText==='function')return TC.Match.dismissalText(o);}catch(e){}
var b=bowler||'?';
switch(how){
case'bowled':return'b '+b;
case'lbw':return'lbw b '+b;
case'caught_behind':return'c '+(fielder||'KEEPER')+' b '+b;
case'caught':return fielder&&fielder===b?'c & b '+b:'c '+(fielder||'SUB')+' b '+b;
case'played_on':return'b '+b+' (played on)';
case'run_out':return'run out'+(fielder?' ('+fielder+')':'');
case'stumped':return'st '+(fielder||'KEEPER')+' b '+b;
default:return how+' b '+b;
}
}
function teamOf(row,level){
if(!Array.isArray(row))return{id:null,name:'',short:'',level:level||null,players:[]};
var t={id:row[0],name:row[1],short:row[2],level:level||null,players:[]};
if(row[3])t.ref=row[3];
if(row[4])t.kit={shirt:row[4],accent:row[5]||row[4]};
if(row[3]&& /^natA?:/.test(row[3])){t.kind= /^natA:/.test(row[3])?'natA':'nat';t.nation=row[3].replace(/^natA?:/,'');}
return t;
}


function expand(card){
if(!isObj(card)|| !Array.isArray(card.i))return null;
var P=Array.isArray(card.pl)?card.pl:[];



var Wd=TC.World,inWorld= !!(card.cid&&Wd&&typeof Wd.isActive==='function'&&Wd.isActive(card.cid)&&typeof Wd.player==='function');
function live(x){
if(!x||x[4]||x[0]===null||x[0]===undefined)return null;
var id=String(x[0]);
try{
var R=TC.RealData,rp= /^rd-/.test(id)&&R&&typeof R.player==='function'?R.player(id):null;

var NPk=TC.NamePack;
if(rp&&rp.name)return NPk&&typeof NPk.name==='function'?{name:NPk.name(rp.id,rp.name),short:NPk.short(rp.id,rp.short||rp.name)}:{name:rp.name,short:rp.short||rp.name};
if(inWorld){var v=Wd.player(x[0]);if(v&&v.name&&v.name!==id)return{name:v.name,short:v.short||v.name};}
}catch(e){}
return null;
}
function pr(i){
var x=typeof i==='number'?P[i]:null,l=live(x);
return x?{id:x[0],name:l?l.name:x[1]||x[2]||'?',short:l?l.short:x[2]||x[1]||'?',isPlayer: !!x[4]}:{id:null,name:'?',short:'?',isPlayer:false};
}
function nm(i){if(typeof i==='string')return i;var x=typeof i==='number'&&i>=0?P[i]:null,l=live(x);return x?(l?l.short:x[2]||x[1]):null;}
function idOf(i){var x=typeof i==='number'&&i>=0?P[i]:null;return x?x[0]:null;}
var teams={A:teamOf(card.t&&card.t.A,card.l),B:teamOf(card.t&&card.t.B,card.l)};
var innings=card.i.map(function(I,ii){
var bs=I.s==='B'?'B':'A',ws=bs==='A'?'B':'A',T=teams[bs];
var batting=(Array.isArray(I.b)?I.b:[]).map(function(b,j){
var r=pr(b[0]),how=str(b[5]),ret= /retired/i.test(how)&& !/retired[ _]?out/i.test(how);
r.position=j+1;r.runs=b[1]|0;r.balls=b[2]|0;r.fours=b[3]|0;r.sixes=b[4]|0;
r.sr=r.balls?r1(r.runs*100/r.balls):0;
r.notOut= !how||ret;
r.how=dismissalText(how,nm(b[6]),nm(b[7]));
r.out=how?{how:how,bowlerId:idOf(b[6]),fielderId:idOf(b[7])}:null;
return r;
});
var didNotBat=(Array.isArray(I.dnb)?I.dnb:[]).map(pr);
var bowling=(Array.isArray(I.w)?I.w:[]).map(function(w){
var r=pr(w[0]);
r.balls=w[1]|0;r.overs=oversText(r.balls);r.maidens=w[2]|0;r.runs=w[3]|0;r.wickets=w[4]|0;
r.econ=r1(r.runs*6/Math.max(1,r.balls));r.wides=w[5]|0;r.noballs=w[6]|0;
return r;
});
var x=Array.isArray(I.x)?I.x:[0,0,0,0,0];
var allOut=(I.W|0)>=10;
var total={runs:I.R|0,wickets:I.W|0,balls:I.B|0,overs:oversText(I.B),rr:I.B?r2((I.R|0)*6/I.B):0,allOut:allOut,
text:(I.R|0)+(allOut?' all out':'/'+(I.W|0)+(I.d?' dec':''))+' ('+oversText(I.B)+' ov)'};
if(I.d)total.declared=true;
var fow=(Array.isArray(I.fw)?I.fw:[]).map(function(f){
var o={wicket:f[0]|0,runs:f[1]|0,batter:str(f[3])};
if(typeof f[2]==='number'&&f[2]>=0){o.balls=f[2];o.over=oversText(f[2]);}
if(f[4])o.retired=true;
return o;
});
return{inningsNo:ii+1,battingSide:bs,bowlingSide:ws,sideInnings:I.si||1,declared: !!I.d,followOn: !!I.fo,timeUp: !!I.tu,
team:{id:T.id,name:T.name,short:T.short},batting:batting,didNotBat:didNotBat,bowling:bowling,
extras:{byes:x[0]|0,legbyes:x[1]|0,wides:x[2]|0,noballs:x[3]|0,pen:x[5]|0,total:x[4]|0},total:total,fow:fow,
target:typeof I.tg==='number'?I.tg:null,playerFielding:null};
});
var pm=null;
if(Array.isArray(card.pm)){var q=pr(card.pm[0]);pm={id:q.id,name:q.name,short:q.short,line:str(card.pm[1]),isPlayer:q.isPlayer};}
var result={text:str(card.r),winner:card.w||null,drawn: !!card.dr};
var sc={format:card.f,venue:card.g||null,teams:{A:{id:teams.A.id,name:teams.A.name,short:teams.A.short},B:{id:teams.B.id,name:teams.B.name,short:teams.B.short}},
innings:innings,result:result,potm:pm,superOver:null,test:card.f==='TEST'?{drawn: !!card.dr}:null,playerFielding:null};
return{scorecard:sc,teams:teams,result:str(card.r),level:card.l||null,
meta:{id:card.id,n:card.n,season:card.s,age:card.a,format:card.f,level:card.l,comp:card.c,stage:card.st,ground:card.g,opp:card.o,me:card.me,ko:card.ko||null}};
}


function hatTrick(fm,pid){
var run=0,best=0;
(Array.isArray(fm.log)?fm.log:[]).forEach(function(e){
if(!e||e.b!==pid)return;
if(e.t==='wide'||e.t==='noball')return;
if(e.w&&e.w!=='run_out'&& !/retired/.test(str(e.w))){run++;if(run>best)best=run;}else run=0;
});
return best;
}


function foe(map,id,name,m){
if(id===null||id===undefined)return;
var k=String(id),x=map[k];
if(!x){
var keys=Object.keys(map);
if(keys.length>=LIM.foes){
var out=null;
keys.forEach(function(q){var y=map[q];if(out===null||y[1]<map[out][1]||(y[1]===map[out][1]&&y[2]<map[out][2]))out=q;});
if(out!==null)delete map[out];
}
x=map[k]=[str(name),0,0];
}
x[0]=str(name)||x[0];x[1]++;x[2]=Math.max(num(x[2],0),num(m,0));
}
function mile(B,e,got){
B.cur.ms.push(e);
got.miles.push(e.ty);
var C=B.cnt[e.ty]||(B.cnt[e.ty]={});
C[e.f]=(C[e.f]|0)+1;
var pr=MILE[e.ty]?MILE[e.ty][1]:3;
if(!has(B.keep,e.m)||B.keep[e.m]>pr)B.keep[e.m]=pr;
}


function wanted(p,B){
var pri={};
function k(id,pr){if(typeof id==='string'&&id&&(!has(pri,id)||pr<pri[id]))pri[id]=pr;}
for(var m=Math.max(B.from,B.n-LIM.recent+1);m<=B.n;m++)k('m'+m,0);
Object.keys(B.keep).forEach(function(mm){k('m'+mm,num(B.keep[mm],3));});
(Array.isArray(p.milestones)?p.milestones:[]).forEach(function(e){if(isObj(e)&&CAREER_MS[e.kind]&&num(e.match,0)>=B.from)k('m'+e.match,1);});
Object.keys(B.bests).forEach(function(kind){B.bests[kind].forEach(function(e){k(cardOfEntry(e),2);});});
B.ps.forEach(function(e){k(cardOfEntry(e),3);});
var ids=Object.keys(pri);
if(ids.length>LIM.cards){
ids.sort(function(a,b){return pri[a]-pri[b]||Number(b.slice(1))-Number(a.slice(1));});
ids.slice(LIM.cards).forEach(function(id){delete pri[id];});
}


(Array.isArray(B.tp)?B.tp:[]).forEach(function(x){if(Array.isArray(x))k('m'+x[0],1);});
return pri;
}


function pin(B,n,pr){
var L=Array.isArray(B.tp)?B.tp:(B.tp=[]);
for(var i=0;i<L.length;i++)if(L[i][0]===n){L[i][1]=Math.min(L[i][1],pr);return;}
L.push([n,pr]);
if(L.length<=LIM.tcards)return;
var out=0;
L.forEach(function(x,j){if(x[1]>L[out][1]||(x[1]===L[out][1]&&x[0]<L[out][0]))out=j;});
L.splice(out,1);
}



function pruneCards(p,B){
var want=wanted(p,B),A=arch(),keep=[];
B.cards.forEach(function(id){
if(has(want,id))keep.push(id);
else if(A&&p.id)A.remove(cardKey(p.id,id));
});
B.cards=keep;
Object.keys(B.keep).forEach(function(m){if(!has(want,'m'+m))delete B.keep[m];});
}
function resultCode(card){
if(card.dr)return'D';
if(card.w)return card.w===card.me?'W':'L';
return/tie/i.test(card.r)?'T':'N';
}
function afterMatch(p,fm,ctx){
if(!p|| !fm|| !isObj(p.stats))return null;
ctx=ctx||{};
var n=num(p.stats.matches,0)|0;
if(n<1)return null;
var B=ensure(p,n);
if(!B||n<=B.n)return null;
var rep=ctx.report||{},A=arch();
pruneCards(p,B);
var cm=compactWith(p,fm,ctx,n),card=cm.card,pid=cm.pid;
var f=FMTS.indexOf(card.f)>=0?card.f:'T20',l=LVLS.indexOf(card.l)>=0?card.l:'club';
card.f=f;card.l=l;
var X=expand(card),sc=X.scorecard,me=card.me;
if(B.cur.s!==card.s)B.cur={s:card.s,rows:[],ms:[]};
var base={f:f,l:l,s:card.s,m:n,o:card.o,c:card.c};
if(isKo(card.st))base.st=card.st;
var got={best:[],miles:[]},nb=[],allBefore={};
['hs','bb','ps'].forEach(function(k){allBefore[k]=k==='ps'?bestOf(B.ps,'ps',f,'all'):bestOf(B.bests[k],k,f,'all');});
function cand(kind,e){if(offer(B,kind,e))got.best.push(kind);}
var bats=[],spells=[];
sc.innings.forEach(function(inn,ii){
if(inn.battingSide===me)inn.batting.forEach(function(r){if(r.isPlayer)bats.push({r:r,i:ii});});
else inn.bowling.forEach(function(w){if(w.isPlayer)spells.push({w:w,i:ii});});
});

var batBits=[],batBalls=0;
bats.forEach(function(x){
var r=x.r,at=ext({},base,{i:x.i}),no=r.notOut?1:0;
batBits.push(r.runs+(no?'*':''));batBalls+=r.balls;
cand('hs',ext({v:r.runs,no:no,b:r.balls},at));
if(r.sixes>0)cand('six',ext({v:r.sixes,r:r.runs,no:no,b:r.balls},at));
if(r.runs>=30&&r.balls>0)cand('sr',ext({v:r1(r.runs*100/r.balls),r:r.runs,b:r.balls,no:no},at));
if(r.balls>0)cand('lg',ext({v:r.balls,r:r.runs,no:no},at));
var band=batBand(r.runs);
if(band){mile(B,ext({ty:band,v:r.runs,no:no,b:r.balls},at),got);nb.push(band);}

var O=B.out[f]||(B.out[f]={}),how=r.out&& !r.notOut?str(r.out.how)||'out':'notout';
O[how]=(O[how]|0)+1;
if(how!=='notout'&&how!=='run_out'&&r.out.bowlerId!==null&&r.out.bowlerId!==undefined){
var bw=null;
sc.innings[x.i].bowling.forEach(function(w){if(w.id===r.out.bowlerId)bw=w;});
foe(B.nem,r.out.bowlerId,bw?bw.name:'',n);
}
});

var marks=[];
try{if(Pro()&&typeof Pro().fastMarks==='function')marks=Pro().fastMarks(fm,pid)||[];}catch(e){marks=[];}
marks.forEach(function(mk){
var ci=has(cm.map,mk.inn)?cm.map[mk.inn]:null,end=null;
if(ci!==null&&sc.innings[ci])sc.innings[ci].batting.forEach(function(r){if(r.isPlayer)end=r;});
var at=ext({},base,{i:ci===null?0:ci},end?{r:end.runs,no:end.notOut?1:0}:null);
if(typeof mk.b50==='number'&&mk.b50>0)cand('f50',ext({b:mk.b50},at));
if(typeof mk.b100==='number'&&mk.b100>0)cand('f100',ext({b:mk.b100},at));
});

var mw=0,mr=0,mb=0,figs=[];
spells.forEach(function(x){
var w=x.w,at=ext({},base,{i:x.i});
if(!(w.balls>0||w.runs>0))return;
cand('bb',ext({w:w.wickets,r:w.runs,b:w.balls},at));
if(w.balls>=(FULL_SPELL[f]||24))cand('ec',ext({v:r2(w.runs*6/w.balls),bl:w.balls,md:w.maidens,r:w.runs,w:w.wickets},at));
if(w.wickets>=5){mile(B,ext({ty:'5w',w:w.wickets,r:w.runs,b:w.balls},at),got);nb.push('5w');}
else if(w.wickets>=3){mile(B,ext({ty:'3w',w:w.wickets,r:w.runs,b:w.balls},at),got);nb.push('3w');}
mw+=w.wickets;mr+=w.runs;mb+=w.balls;
figs.push(w.wickets+'/'+w.runs);
});
if(f==='TEST'&&figs.length){
cand('bm',ext({w:mw,r:mr,t:figs.join(' & ')},base,{i:spells[0].i}));
if(mw>=10){mile(B,ext({ty:'10w',w:mw,r:mr,t:figs.join(' & ')},base,{i:spells[0].i}),got);nb.push('10w');}
}
var hat=hatTrick(fm,pid);
if(hat>=3){mile(B,ext({ty:'hat',v:hat},base,{i:spells.length?spells[0].i:0}),got);nb.push('hat');}

sc.innings.forEach(function(inn){
if(inn.battingSide===me)return;
inn.batting.forEach(function(r){
if(r.out&&r.out.bowlerId===pid&&r.out.how!=='run_out'&& !r.notOut)foe(B.bun,r.id,r.name,n);
});
});

var ct=typeof rep.catches==='number'?rep.catches:0;
if(typeof rep.catches!=='number')sc.innings.forEach(function(inn){
if(inn.battingSide===me)return;
inn.batting.forEach(function(r){if(r.out&&(r.out.how==='caught'||r.out.how==='caught_behind')&&r.out.fielderId===pid)ct++;});
});
if(ct>0)cand('ct',ext({v:ct},base));

var rowStands=[],key=f+'|'+l,T=B.pt[key]||(B.pt[key]=[0,0,0,0,0]);
sc.innings.forEach(function(inn,ii){
if(inn.battingSide!==me)return;
stands(inn).forEach(function(sd){
var him=sd.a&&sd.a.isPlayer?sd.a:sd.b&&sd.b.isPlayer?sd.b:null,pt=him===sd.a?sd.b:sd.a;
if(!him|| !pt)return;
var e=ext({v:sd.runs,b:sd.balls,w:sd.wicket,p:pt.name},base,{i:ii});
if(sd.unbroken)e.u=1;
if(sd.approx)e.ap=1;
addStand(B,e);
addPartner(B,f,pt.id!==null&&pt.id!==undefined?pt.id:'n:'+pt.name,pt.name,e);
T[0]++;T[3]+=sd.runs;T[4]+=sd.balls;
if(sd.runs>=100)T[2]++;else if(sd.runs>=50)T[1]++;
rowStands.push([sd.runs,sd.balls,sd.wicket,sd.unbroken?1:0,str(pt.name)]);
});
});
var newAll=[];
['hs','bb','ps'].forEach(function(k){
var was=allBefore[k],now=k==='ps'?bestOf(B.ps,'ps',f,'all'):bestOf(B.bests[k],k,f,'all');
if(was&&now&&now.m===n&&cmpBest(k,now,was)>0)newAll.push(k);
});
if(newAll.length)nb.push('pb');

honours(B,card,bats,spells,base);

if(card.ko==='final'){
var won=card.w===me;
mile(B,ext({ty:'final',won:won?1:0,t:str(card.r)},base,{st:card.st}),got);
B.fin.push([card.s,card.c,won?1:0,n]);
if(B.fin.length>80)B.fin.shift();
nb.push(won?'title':'final');
}
(Array.isArray(rep.records)?rep.records:[]).forEach(function(r){
if(r&&r.you){mile(B,ext({ty:'record',t:str(r.text).replace(/^RECORD: /,'')},base),got);nb.push('record');}
});
if(rep.stories&&rep.stories.farewell){mile(B,ext({ty:'farewell',t:str(card.r)},base),got);nb.push('farewell');}
(Array.isArray(rep.milestones)?rep.milestones:[]).forEach(function(m){if(m&&(m.kind==='debut'||m.kind==='cap'))nb.push(m.kind);});

var row={m:n,f:f,l:l,c:card.c,st:card.st,o:card.o,r:resultCode(card)};
if(batBits.length)row.bt=batBits.join(' & ')+' ('+batBalls+')';
if(figs.length)row.bw=figs.join(' & ')+' ('+oversText(mb)+')';
if(ct)row.ct=ct;
if(rep.potm&&rep.potm.isYou)row.pm=1;
var uniq=[];
nb.forEach(function(k){if(uniq.indexOf(k)<0)uniq.push(k);});
if(uniq.length)row.nb=uniq;
if(rowStands.length)row.ps=rowStands.slice(0,LIM.rowStands);
B.cur.rows.push(row);
B.n=n;

var hfx=ctx.fx||{};
if(hfx.ev||hfx.ko)pin(B,n,hfx.ko==='final'?0:hfx.ko?1:2);


if(rep.stories&&rep.stories.rival&&rep.stories.rival.keep&&(!has(B.keep,n)||B.keep[n]>1))B.keep[n]=1;


var ck=rep.care&&typeof rep.care.keep==='number'&&rep.care.keep>0?rep.care.keep:0;
if(ck&&(!has(B.keep,n)||B.keep[n]>ck))B.keep[n]=ck;

if(A&&p.id){
A.put(cardKey(p.id,card.id),JSON.stringify(card));
if(B.cards.indexOf(card.id)<0)B.cards.push(card.id);
A.put(seasonKey(p.id,B.cur.s),chunkText(B.cur.rows,B.cur.ms));
cacheOf(p.id).seasons[B.cur.s]={rows:B.cur.rows,ms:B.cur.ms};
}
return{id:card.id,best:got.best,miles:got.miles,pb:newAll};
}


function liveIds(p){
var live={};
if(p&&p.id)live[p.id]=true;
try{
var R=Pro(),list=R&&typeof R.slots==='function'?R.slots():[];
(list||[]).forEach(function(s){if(s&&s.card&&s.card.id)live[s.card.id]=true;});
}catch(e){}
return live;
}

function warm(p){
var A=arch();
if(!A|| !p|| !p.id)return Promise.resolve({keys:0,seasons:0});
var C=cacheOf(p.id);
if(C.warm)return C.warm;
C.warm=A.keys(p.id+'/').then(function(list){
if(!C.swept){C.swept=true;sweep(p);}
var jobs=[];
list.forEach(function(k){
var parts=k.split('/');
if(parts[1]!=='s')return;
var s=Number(parts[2]);
if(!(s>0)||s>num(p.season,0)||has(C.seasons,s))return;
jobs.push(loadSeason(p,s));
});
return Promise.all(jobs).then(function(){C.done=true;return{keys:list.length,seasons:jobs.length};});
},function(){C.warm=null;return{keys:0,seasons:0};});
return C.warm;
}
function warmed(p){return!!(p&&p.id&&CACHE[p.id]&&CACHE[p.id].done);}
function hasCard(p,id){
var A=arch();
if(!A|| !p|| !p.id|| !id)return false;
var v=A.has(cardKey(p.id,id));
return v===null||v===undefined?null: !!v;
}
function card(p,id){
var A=arch();
if(!A|| !p|| !p.id|| !id)return Promise.resolve(null);
return A.get(cardKey(p.id,id)).then(function(t){
if(typeof t!=='string')return null;
t=lgRead(t);
try{var c=JSON.parse(t);if(isObj(c)&&Array.isArray(c.i)){c.cid=p.id;return c;}return null;}catch(e){return null;}
},function(){return null;});
}


function chunkOf(p,s){
var B=p&&isObj(p.book)?p.book:null;
if(B&&isObj(B.cur)&&B.cur.s===s)return{rows:B.cur.rows,ms:B.cur.ms};
if(p&&s===num(p.season,0))return{rows:[],ms:[]};
if(p&&p.id&&CACHE[p.id]&&has(CACHE[p.id].seasons,s))return CACHE[p.id].seasons[s];
return null;
}
function loadSeason(p,s){
var have=chunkOf(p,s);
if(have)return Promise.resolve(have);
var A=arch();
if(!A|| !p|| !p.id)return Promise.resolve(null);
var C=cacheOf(p.id);
return A.get(seasonKey(p.id,s)).then(function(t){
var c=readChunk(t)||{rows:[],ms:[]};
C.seasons[s]=c;
return c;
},function(){return null;});
}


function sweep(p){
var A=arch();
if(!A)return Promise.resolve({removed:0});
return A.keys('').then(function(all){
var live=liveIds(p),B=p&&isObj(p.book)?p.book:null,mine={},removed=0;
if(B)B.cards.forEach(function(id){mine[cardKey(p.id,id)]=true;});
all.forEach(function(k){
var parts=k.split('/'),cid=parts[0];
if(cid==='mgr')return;
if(!live[cid]){A.remove(k);removed++;return;}
if(!p||cid!==p.id|| !B)return;
if(parts[1]==='c'&& !mine[k]){A.remove(k);removed++;}
else if(parts[1]==='s'&&Number(parts[2])>num(p.season,0)){A.remove(k);removed++;delete cacheOf(cid).seasons[parts[2]];}
else if(parts[1]==='t'&&Number(parts[2])>num(p.season,0)){A.remove(k);removed++;if(cacheOf(cid).tours)delete cacheOf(cid).tours[parts[2]];}
});
return{removed:removed};
},function(){return{removed:0};});
}

function forget(ids){
var A=arch();
if(!A)return Promise.resolve(0);
var live=liveIds(null),n=0;
var jobs=[].concat(ids||[]).filter(function(id){return typeof id==='string'&&id&& !live[id];}).map(function(id){
delete CACHE[id];
return A.removePrefix(id+'/').then(function(k){n+=k;});
});
return Promise.all(jobs).then(function(){return n;},function(){return n;});
}

function archiveSize(p){
var A=arch();
if(!A|| !p|| !p.id)return Promise.resolve({cards:0,seasons:0,bytes:0,cardBytes:0,tours:0,tourBytes:0});
return A.keys(p.id+'/').then(function(list){
var out={cards:0,seasons:0,bytes:0,cardBytes:0,tours:0,tourBytes:0};
return Promise.all(list.map(function(k){
return A.get(k).then(function(t){
var b=typeof t==='string'?t.length:0,kind=k.split('/')[1];
out.bytes+=b;
if(kind==='c'){out.cards++;out.cardBytes+=b;}else if(kind==='t'){out.tours++;out.tourBytes+=b;}else out.seasons++;
});
})).then(function(){return out;});
});
}


























var FINISH={W:'CHAMPIONS',F:'RUNNERS-UP',SF:'SEMI-FINAL',QF:'QUARTER-FINAL',S8:'SUPER 8',GS:'GROUP STAGE',LS:'LEAGUE STAGE',
TB:'IN THE TABLE',DNQ:'DID NOT QUALIFY',S6:'SUPER SIX',Q:'QUALIFIED',PO:'PLAYOFFS'};
var KO_LABEL={qf:'QUARTER-FINALS',semi:'SEMI-FINALS',final:'FINAL',q1:'QUALIFIER 1',elim:'ELIMINATOR',q2:'QUALIFIER 2'};
var KO_ONE={q1:'QUALIFIER 1',elim:'ELIMINATOR',q2:'QUALIFIER 2'};

function hStage(h,i){return Array.isArray(h.st)&&h.st[i]?h.st[i]:h.stage;}
var T_ORDER={wc:0,t20wc:0,odiwc:0,champions:0,tcf:1,tcfinal:1,wq:1,wcq:1,yw:1,u19wc:1,yq:1,u19q:1,cc:1,cce:1,ccw:1,tpl:2,ofl:2,nt20:3,dcup:3,odc:3,fc:4,spl:5};
var EVENT_IDS={t20wc:1,odiwc:1,champions:1,tcfinal:1,wcq:1,u19wc:1,u19q:1,cce:1,ccw:1};
var SERIES_LABELS={T20I:1,ODI:1,Test:1,'A tour':1};
function tKey(cid,s){return cid+'/t/'+s;}
function Tour(){var T=TC.Tourney;return T&&typeof T.view==='function'?T:null;}

function natCode(ref){var m= /^(?:natA?|u19):([A-Z]{3})$/.exec(str(ref));return m?m[1]:null;}
function natOf(ref){var D=PD(),c=str(ref).replace(/^(natA?|u19):/,'');return D&&typeof D.nation==='function'?D.nation(c):null;}
function natName(ref){var n=natOf(ref);return n?n.name:str(ref).replace(/^(natA?|u19):/,'');}
function natShort(ref){var n=natOf(ref);return n?(n.short||n.code):str(ref).replace(/^(natA?|u19):/,'');}
function teamInfoOf(p,ref){var R=Pro(),i=null;try{i=R&&typeof R.teamInfo==='function'?R.teamInfo(ref,p):null;}catch(e){i=null;}return i;}
function compFullName(p,id){
var C=PD()&&PD().COMPETITIONS?PD().COMPETITIONS[id]:null,n=p?natOf(p.nation):null;
if(id==='nt20')return(n?n.name+' ':'')+'T20 Championship';
if(id==='fc')return p&&PD()&&typeof PD().fcNames==='function'?PD().fcNames(p.nation,p.g==='f'?'f':'m').name:(n?n.name+' ':'')+'First-Class Championship';
if(id==='odc')return(n?n.name+' ':'')+'One-Day Cup';
var R=Tour(),d=EVENT_IDS[id]&&R&&typeof R.def==='function'?R.def(id):null;
return d?d.name:C?str(C.name):str(id);
}

function lgShort(id){var C=PD()&&PD().COMPETITIONS?PD().COMPETITIONS[id]:null;return C&&C.lg?str(C.short):'';}
function prizeOf(id){var C=PD()&&PD().COMPETITIONS?PD().COMPETITIONS[id]:null;return C&&C.trophy?str(C.trophy):null;}
function idOfLabel(lab){
for(var k in COMP_LABEL)if(has(COMP_LABEL,k)&&COMP_LABEL[k]===lab)return k;
var CS=PD()&&PD().COMPETITIONS?PD().COMPETITIONS:{};
for(var c in CS)if(has(CS,c)&&(CS[c].short===lab||CS[c].name===lab))return c;
return null;
}
function finishText(id,fn,ps){
if(fn==='DNQ')return id==='tcfinal'?'NOT IN THE FINAL':FINISH.DNQ;
if(fn==='TB')return ps?ordinal(ps)+' IN THE TABLE':'THE TABLE';
if(ps&&(fn==='LS'||fn==='GS'||fn==='S8'||fn==='S6'))return ordinal(ps)+(fn==='LS'?' IN THE LEAGUE':fn==='GS'?' IN THE GROUP':fn==='S6'?' IN THE SUPER SIX':' IN THE SUPER 8');
return FINISH[fn]||'';
}

function sideOfOld(p,id,shorts){
var D=PD(),n=natOf(p.nation),list=[];
if(!D|| !Array.isArray(shorts)|| !shorts.length)return null;
if(id==='spl')list=(D.CLUBS||[]).map(function(c){return'club:'+c.id;});
else if(id==='tpl')list=(D.FRANCHISES||[]).map(function(f){return'tpl:'+f.id;});
else if(id==='nt20'||id==='fc')list=(n&&Array.isArray(n.provinces)?n.provinces:[]).map(function(x){return'dom:'+x.id;});
for(var i=0;i<list.length;i++){var t=teamInfoOf(p,list[i]);if(t&&shorts.indexOf(t.short)>=0)return t;}
return null;
}

function roster(){
var list=[],ix={};
return{list:list,at:function(id,name,code){
var k=String(id);
if(!has(ix,k)){ix[k]=list.length;list.push([id,str(name),str(code)]);}
else{
if(name&& !list[ix[k]][1])list[ix[k]][1]=str(name);
if(code&& !list[ix[k]][2])list[ix[k]][2]=str(code);
}
return ix[k];
}};
}



function autoText(nameOf,wi,fl,sc,fmt){
var W=wi>=0?str(nameOf(wi)):'';
if(fl&8)return'No result';
if(fl&4)return'Match drawn';
if(fl&2)return W?'Tied: '+W+' won the Super Over':'Match tied';
if(fl&1)return'Match tied';
if(!W)return'';
if(fmt!=='TEST'&&sc.length===2){
if(sc[1][0]===wi){var wk=10-sc[1][2];return W+' won by '+wk+' wicket'+(wk===1?'':'s');}
if(sc[0][0]===wi){var d=sc[0][1]-sc[1][1];return W+' won by '+d+' run'+(d===1?'':'s');}
}
return W+' won';
}

function worldName(id){
var W=TC.World;
try{if(W&&typeof W.isActive==='function'&&W.isActive()&&typeof W.player==='function'){var v=W.player(id);return v&&v.name?str(v.name):'';}}catch(e){}
return'';
}








function logGame(comp,key,a,b,w,g,x){
if(!isObj(comp)|| !Array.isArray(comp.teams)|| !key)return false;
var ai=comp.teams.indexOf(a),bi=comp.teams.indexOf(b);
if(ai<0||bi<0)return false;
var L=isObj(comp.lg)?comp.lg:(comp.lg={g:[],pl:[]});
if(!Array.isArray(L.g))L.g=[];
if(!Array.isArray(L.pl))L.pl=[];
g=isObj(g)?g:{};
x=isObj(x)?x:{};

var wi=w===a?ai:w===b?bi: -1,drawn= !!(g.drawn||x.dr),nr= !!x.nr&&wi<0,tied= !drawn&& !nr&&(!!g.tied|| !!x.so||wi<0);
var fl=(tied?1:0)|(x.so?2:0)|(drawn?4:0)|(nr?8:0),sc=[];
(Array.isArray(g.scores)?g.scores:[]).forEach(function(s){
var t=isObj(s)?(s.side===a?ai:s.side===b?bi: -1): -1;
if(t>=0)sc.push([t,num(s.runs,0)|0,num(s.wk,0)|0,num(s.balls,0)|0]);
});
var ix=null,again=L.g.some(function(y){return Array.isArray(y)&&y[0]===String(key);});
function at(id,name,side){
if(!ix){ix={};L.pl.forEach(function(y,i){if(Array.isArray(y))ix[String(y[0])]=i;});}
var k=String(id),nm=str(name);

if(!has(ix,k)){ix[k]=L.pl.length;L.pl.push([id,nm&&nm===worldName(id)?'':nm]);}
var y=L.pl[ix[k]];
if(typeof side==='number'&&side>=0)y[2]=side;
return ix[k];
}

var R=Tour(),tp=sc.length&&R&&typeof R.topOf==='function'?R.topOf(g.scores,g.lines,num(x.m,0)>0||x.text?2:1):null,top=0;
if(tp)top=tp.inns.map(function(inn){return[inn[0].map(function(y){return[at(y[0],tp.names[String(y[0])]),y[1],y[2],y[3]];}),inn[1].map(function(y){return[at(y[0],tp.names[String(y[0])]),y[1],y[2],y[3]];})];});


if(!again&&sc.length&&Array.isArray(g.lines)&&g.lines.length&&R&&typeof R.bookLines==='function'){
if(!isObj(L.ag))L.ag={};
var codeA=String(a).split(':')[1],codeB=String(b).split(':')[1],blk= -1,after=false,booked=[];
g.lines.forEach(function(y){
if(!Array.isArray(y)||y[0]===undefined||y[0]===null)return;
var bat= !!y[12];
if(bat&&(blk<0||after)){blk++;after=false;}
if(!bat)after=true;
var s0=g.scores[Math.max(0,Math.min(blk,g.scores.length-1))],bs=s0?s0.side:null;
var side=y[2]===codeA?ai:y[2]===codeB?bi:bs===a?(bat?ai:bi):bs===b?(bat?bi:ai): -1;
booked.push([String(at(y[0],y[1],side)),'',String(side),y[3],y[4],y[5],y[6],y[7],y[8],y[9],y[10],y[11],y[12]]);
});
R.bookLines({ps:L.ag},booked);
}
var C=PD()&&PD().COMPETITIONS?PD().COMPETITIONS[comp.compId]||{}:{},R2=Pro();
var auto=autoText(function(i){var t=null;try{t=R2&&typeof R2.teamInfo==='function'?R2.teamInfo(comp.teams[i]):null;}catch(e){t=null;}return t?t.name:'';},wi,fl,sc,C.format);
var e=[String(key),ai,bi,wi,fl,sc,top,num(x.m,0)|0],tx=str(x.text||g.text);
if(tx&&tx!==auto&& !(fl&2))e.push(tx.slice(0,100));
for(var i=0;i<L.g.length;i++)if(Array.isArray(L.g[i])&&L.g[i][0]===e[0]){L.g[i]=e;return true;}
L.g.push(e);
return true;
}


function hisNumbers(p){
var out={},cur=p&&p.cur,B=p&&isObj(p.book)?p.book:null;
if(!cur|| !Array.isArray(cur.played)|| !B|| !isObj(B.cur)|| !Array.isArray(B.cur.rows)||B.cur.s!==num(cur.season,p.season))return out;
var rows=B.cur.rows.filter(function(r){return isObj(r)&& !r.old&&num(r.m,0)>0;}),j=0;
cur.played.forEach(function(x){
if(!isObj(x)||x.absent||typeof x.key!=='string')return;
var c=compLabel(x.comp),st=str(x.stage),o=str(x.oppName);
for(var i=j;i<rows.length;i++){
if(rows[i].c===c&&str(rows[i].st)===st&&str(rows[i].o)===o){out[x.key]=rows[i].m;j=i+1;return;}
}
});
return out;
}

function evFinish(T,me){
if(T.teams.indexOf(me)<0)return'DNQ';
if(T.champion===me)return'W';
if(T.runnerUp===me)return'F';
var last=null;
T.fx.forEach(function(f){if(f.res&&(f.a===me||f.b===me))last=f;});
var sid=last&&T.stages[last.s]?T.stages[last.s].id:'';

if(T.id==='u19q'&&T.done){var R=Tour(),q=false;Object.keys(T.groups).forEach(function(k){R.table(T,k).forEach(function(r){if(r.ref===me&&r.rank<=2)q=true;});});if(q)return'Q';}
return sid==='semi'?'SF':sid==='super8'?'S8':sid==='super6'?'S6':sid==='league'?'LS':'GS';
}

function evRecord(p,comp,wins){
var R=Tour(),T=comp.t;
if(!R|| !T||typeof R.valid!=='function'|| !R.valid(T)|| !T.done)return null;
var mine=(comp.u19?'u19:':'nat:')+p.nation,V=R.view(T,mine),tm=T.teams.slice(),P=roster(),nums=null,sidx={};
function ix(ref){return ref?tm.indexOf(ref): -1;}
function pl(id){var L=T.ps[String(id)];return P.at(id,L?L[1]:'',L?L[0]:'');}
T.stages.forEach(function(s,i){sidx[s.id]=i;});
var x=[];
T.fx.forEach(function(f){
var res=f.res;
if(!res)return;
var m=num(res.m,0)|0;
if(!m&&res.my){nums=nums||hisNumbers(p);m=num(nums[num(p.cur.season,p.season)+':'+comp.key+':'+f.k],0)|0;}
var cd=Array.isArray(res.tp)?res.tp.map(function(inn){
return[(inn[0]||[]).map(function(y){return[pl(y[0]),y[1],y[2],y[3]?1:0];}),(inn[1]||[]).map(function(y){return[pl(y[0]),y[1],y[2],y[3]];})];
}):0;
var fl=(res.t?1:0)|(res.so?2:0)|(res.dr?4:0)|(res.nr?8:0),sc=(res.sc||[]).map(function(s){return[ix(s[0]),num(s[1],0),num(s[2],0),num(s[3],0)];});
var e=[f.k,f.s,f.g||'',R.label(T,f),ix(f.a),ix(f.b),ix(res.w),fl,sc,cd,m];
if(res.tx&& !(fl&2)&&str(res.tx)!==autoText(function(i){return natName(tm[i]);},ix(res.w),fl,sc,T.format))e.push(str(res.tx));
x.push(e);
});
var gr=V.groups.filter(function(g){return g.known;}).map(function(g){
return[g.key,num(sidx[g.stage],0),g.label,g.adv,g.rows.map(function(r){return[ix(r.ref),r.p,r.w,r.l,r.t,r.nr,r.pts,r.nrr,r.q?1:0];}),str(g.short)];
});
var ld={},aw={},A=T.awards||{},meI=ix(mine),pos=0;
['runs','wkts','hs','best','sixes'].forEach(function(k){ld[k]=(V.leaders[k]||[]).map(function(r){return[P.at(r.id,r.name,r.code),r.value,str(r.text)];});});
['pot','topBat','topBowl','hs','best'].forEach(function(k){var a=A[k];if(isObj(a)&&a.id!==undefined&&a.id!==null)aw[k]=[P.at(a.id,a.name,a.code),str(a.line)];});
gr.forEach(function(g){g[4].forEach(function(r,i){if(meI>=0&&r[0]===meI)pos=i+1;});});
var rec={v:1,k:comp.key,id:T.id,n:T.name,sh:T.short||T.name,s:T.season,f:T.format,l:comp.u19?'u19':'international',h:T.host||'',
tm:tm.map(function(ref){return[ref,natName(ref),natShort(ref)];}),ch:ix(T.champion),ru:ix(T.runnerUp),me:meI,
my:[mine,natName(mine),natShort(mine)],
sq:wins.some(function(w){return!!w.involved;})?1:0,fn:evFinish(T,mine),ps:pos,
st:T.stages.map(function(s){return[s.id,s.label,s.kind==='ko'?'k':'g'];}),gr:gr,x:x,pp:P.list,ld:ld,aw:aw};

if(XI_IDS[T.id]&&typeof R.teamOf==='function')rec.xi=R.teamOf(T,roleLookup(p)).map(function(y){return[P.at(y.id,y.name,y.code),y.slot,str(y.line)];});
if(T.id==='tcfinal'){

var W=TC.World,tc=null;
try{tc=W&&typeof W.testChampionship==='function'?W.testChampionship():null;}catch(e){tc=null;}
if(isObj(tc)&&Array.isArray(tc.table))rec.tc={s:Array.isArray(tc.seasons)?tc.seasons.slice(0,2):[],t:tc.table.map(function(r){return[r.nation,r.played,r.won,r.lost,r.drawn,r.points,r.pct];})};
}
return rec;
}

function lgRecord(p,comp,wins){
if(!comp.done|| !Array.isArray(comp.teams))return null;
var me=null,squad=false,left=false;
wins.forEach(function(w){if(w.team&& !me)me=w.team;if(w.involved)squad=true;if(w.left)left=true;});
var L=isObj(comp.lg)&&Array.isArray(comp.lg.g)?comp.lg:{g:[],pl:[]},lpl=Array.isArray(L.pl)?L.pl:[];
var season=num(p.cur.season,p.season)|0,pre=season+':'+comp.key+':';
var hisAny=L.g.some(function(e){return Array.isArray(e)&&num(e[7],0)>0;})||
(Array.isArray(p.cur.played)?p.cur.played:[]).some(function(y){return isObj(y)&&typeof y.key==='string'&&y.key.indexOf(pre)===0&& !y.absent;});
if(!squad&& !hisAny)return null;
var C=PD()&&PD().COMPETITIONS?PD().COMPETITIONS[comp.compId]||{}:{},tm=comp.teams.slice(),P=roster();
function ix(ref){return ref?tm.indexOf(ref): -1;}
var ko=isObj(comp.ko)?comp.ko:null,stages=ko&&Array.isArray(ko.stages)?ko.stages:[],hist=ko&&Array.isArray(ko.history)?ko.history:[];
var st=[['league',ko?'THE LEAGUE':'THE TABLE','g']].concat(stages.map(function(s){return[s,KO_LABEL[s]||upper(s),'k'];}));
var rows=[];
try{var R=Pro();rows=R&&typeof R.standings==='function'?R.standings(p,comp.key)||[]:[];}catch(e){rows=[];}
var q={};
if(hist[0]&&Array.isArray(hist[0].pairs))hist[0].pairs.forEach(function(pr){q[pr[0]]=1;q[pr[1]]=1;});
var adv=stages[0]==='qf'?8:stages[0]==='semi'||stages[0]==='q1'?4:stages[0]==='elim'?3:stages[0]==='final'?2:0;
var gr=[['lg',0,st[0][1],adv,rows.map(function(r){return[ix(r.ref),r.p,r.w,r.l,r.t,num(r.nr,0),r.pts,num(r.nrr,0),q[r.ref]?1:0];}),'L']];
function stOf(key){if(/^r\d+\./.test(key))return 0;var i=stages.indexOf(key.split('.')[0]);return i<0?0:i+1;}
function ord(key){var mr= /^r(\d+)\.(\d+)$/.exec(key);if(mr)return Number(mr[1])*100+Number(mr[2]);var k=key.split('.');return 10000+Math.max(0,stages.indexOf(k[0]))*100+num(Number(k[1]),0);}
function lp(pi){var y=lpl[pi];return Array.isArray(y)?P.at(y[0],y[1]||worldName(y[0]),typeof y[2]==='number'&&tm[y[2]]?tm[y[2]][0]:''): -1;}
var x=[],seen={},part=false;


L.g.forEach(function(e){
if(!Array.isArray(e)||typeof e[0]!=='string'||seen[e[0]])return;
seen[e[0]]=1;
var cd=Array.isArray(e[6])?e[6].map(function(inn){
return[(inn[0]||[]).map(function(y){return[lp(y[0]),y[1],y[2],y[3]?1:0];}),(inn[1]||[]).map(function(y){return[lp(y[0]),y[1],y[2],y[3]];})];
}):0;
var row=[e[0],stOf(e[0]),stOf(e[0])?'':'lg','',e[1],e[2],e[3],e[4]|0,Array.isArray(e[5])?e[5]:[],cd,num(e[7],0)|0];
if(e[8])row.push(str(e[8]));
x.push(row);
});

var nums=null;
(Array.isArray(p.cur.played)?p.cur.played:[]).forEach(function(y){
if(!isObj(y)||typeof y.key!=='string'||y.key.indexOf(pre)!==0|| !me)return;
var tail=y.key.slice(pre.length),key=null,pair=null,mr= /^r(\d+)$/.exec(tail);
if(mr)((comp.schedule||[])[Number(mr[1])]||[]).forEach(function(pr,i){if(pr[0]===me||pr[1]===me){key='r'+mr[1]+'.'+i;pair=pr;}});
else hist.forEach(function(h){if(Array.isArray(h.pairs))h.pairs.forEach(function(pr,i){if(hStage(h,i)===tail&&(pr[0]===me||pr[1]===me)){key=tail+'.'+i;pair=pr;}});});
if(!key||seen[key])return;
seen[key]=1;part=true;
nums=nums||hisNumbers(p);
var w=y.won?me:y.tied||y.drawn?null:(pair[0]===me?pair[1]:pair[0]);
x.push([key,stOf(key),stOf(key)?'':'lg','',ix(pair[0]),ix(pair[1]),ix(w),y.drawn?4:y.tied?1:0,[],0,y.absent?0:num(nums[y.key],0)|0,str(y.result)]);
});

hist.forEach(function(h){
(Array.isArray(h.pairs)?h.pairs:[]).forEach(function(pr,i){
var key=hStage(h,i)+'.'+i;
if(seen[key])return;
seen[key]=1;part=true;
x.push([key,stOf(key),'','',ix(pr[0]),ix(pr[1]),ix(h.winners?h.winners[i]:null),0,[],0,0]);
});
});
x.sort(function(a,b){return ord(a[0])-ord(b[0]);});
var expect=0;
(comp.schedule||[]).forEach(function(rd,r){if(comp.played&&comp.played[r])expect+=(rd||[]).length;});
hist.forEach(function(h){expect+=Array.isArray(h.pairs)?h.pairs.length:0;});
if(x.length<expect)part=true;
var champ=comp.champion||null,ru=null,lastKo=hist.length?hist[hist.length-1]:null;
if(lastKo&&Array.isArray(lastKo.pairs)&&lastKo.pairs[0])ru=lastKo.pairs[0][0]===champ?lastKo.pairs[0][1]:lastKo.pairs[0][0];
else if(!ko&&rows[1])ru=rows[1].ref;
var fn='',pos=0;
rows.forEach(function(r,i){if(r.ref===me)pos=i+1;});
if(me){
if(champ===me)fn='W';
else if(ko&&ru===me)fn='F';
else hist.forEach(function(h){(h.pairs||[]).forEach(function(pr,i){var hs=hStage(h,i);if(pr[0]===me||pr[1]===me)fn=hs==='semi'?'SF':hs==='qf'?'QF':hs==='final'?'F':KO_ONE[hs]?'PO':fn;});});
if(!fn)fn=ko?'LS':'TB';
}
var rec={v:1,k:comp.key,id:comp.compId,n:compFullName(p,comp.compId),sh:comp.compId==='fc'?'FIRST-CLASS':str(C.short||comp.compId).toUpperCase(),s:season,f:str(C.format),l:str(C.level),h:'',
tm:tm.map(function(ref){var i=teamInfoOf(p,ref);return[ref,i?i.name:ref,i?i.short:ref];}),ch:ix(champ),ru:ix(ru),me:ix(me),sq:squad?1:0,
fn:fn,ps:pos,st:st,gr:gr,x:x,pp:P.list};
if(part)rec.pt=1;
if(left)rec.lf=1;

var hon=leagueHonours(p,L,tm,ix(champ),ix(ru),str(C.format),P);
if(hon){rec.ld=hon.ld;rec.aw=hon.aw;if(XI_IDS[comp.compId]&&hon.xi.length)rec.xi=hon.xi;}
return rec;
}



var XI_IDS={t20wc:1,odiwc:1,champions:1,tpl:1,nt20:1,u19wc:1};

function roleLookup(p){
var W=TC.World,on=false;
try{on= !!(p&&p.id&&W&&typeof W.isActive==='function'&&W.isActive(p.id)&&typeof W.player==='function');}catch(e){on=false;}
return function(id){
if(p&&id===p.id)return{role:p.role,keeper:false};
if(!on)return null;
var v=null;
try{v=W.player(id);}catch(e){v=null;}
return v?{role:v.role,keeper: !!v.keeper}:null;
};
}


function leagueHonours(p,L,tm,chI,ruI,format,P){
var R=Tour(),ag=isObj(L.ag)?L.ag:null,pl=Array.isArray(L.pl)?L.pl:[];
if(!R|| !ag||typeof R.leaders!=='function'||typeof R.teamOf!=='function')return null;

var T={ps:{},format:format,champion:chI>=0?'nat:'+chI:null,runnerUp:ruI>=0?'nat:'+ruI:null};
Object.keys(ag).forEach(function(k){var y=pl[Number(k)],line=ag[k];if(!Array.isArray(y)|| !Array.isArray(line))return;line=line.slice();line[1]=str(y[1])||worldName(y[0]);T.ps[String(y[0])]=line;});
if(Object.keys(T.ps).length<11)return null;
function refOf(code){var t=tm[Number(code)];return t?t[0]:'';}
function at(x){return P.at(x.id,x.name,refOf(x.code));}
var ld={},aw={},A=R.awards(T);
['runs','wkts','hs','best','sixes'].forEach(function(k){ld[k]=R.leaders(T,k,5).map(function(r){return[at(r),r.value,str(r.text)];});});
['pot','topBat','topBowl','hs','best'].forEach(function(k){var a=A[k];if(isObj(a)&&a.id!==undefined&&a.id!==null)aw[k]=[P.at(a.id,a.name,refOf(a.code)),str(a.line)];});
return{ld:ld,aw:aw,xi:R.teamOf(T,roleLookup(p)).map(function(x){return[at(x),x.slot,str(x.line)];})};
}

function seasonRecords(p){
var cur=p&&p.cur,out=[],seen={};
if(!cur|| !isObj(cur.comps)|| !Array.isArray(cur.windows))return out;
cur.windows.forEach(function(w){
if(!isObj(w)|| !w.comp||seen[w.comp])return;
seen[w.comp]=true;
var comp=cur.comps[w.comp],wins=cur.windows.filter(function(y){return isObj(y)&&y.comp===w.comp;}),rec=null;
if(!isObj(comp))return;

if(comp.u19&& !wins.some(function(y){return y.involved;})&& !(TC.ProU19&&TC.ProU19.eligible(p)))return;
try{
if(comp.type==='event')rec=evRecord(p,comp,wins);
else if(comp.type==='league')rec=isObj(comp.rec)&&Array.isArray(comp.rec.x)?comp.rec:lgRecord(p,comp,wins);
}catch(e){rec=null;}
if(rec)out.push(rec);
});
return out;
}



function compDone(p,comp){
if(!p|| !isObj(p.cur)|| !isObj(comp)||comp.type!=='league'|| !comp.done||isObj(comp.rec))return null;
var wins=(Array.isArray(p.cur.windows)?p.cur.windows:[]).filter(function(y){return isObj(y)&&y.comp===comp.key;}),rec=null;
try{rec=lgRecord(p,comp,wins);}catch(e){return null;}
if(rec){comp.rec=rec;giveHonours(p,rec,false);}
delete comp.lg;
return rec;
}





var HON_TAIL={
pot:['',' The trophy has your name spelled right on the first go.',' The team bus waited while you did the photos.',' You thanked the groundstaff in the speech.'],
xi:[' There is no trophy, only a team photo.','',' The team photo has you in the back row, as tall people always are.',' The other ten in it are very good players.'],
topBat:[' The scorer double-checked.','',' No other batter came close.',' The bowlers of the tournament are glad it is over.'],
topBowl:[' The scorer double-checked.','',' The batters of the tournament are glad it is over.',' Your bowling boots need new studs.']
};
function honHash(s){var h=2166136261>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
var HON_NAME={pot:'Player of the Tournament',topBat:'Leading run-scorer',topBowl:'Leading wicket-taker',xi:'Team of the Tournament'};
function giveHonours(p,rec,xiOnly){
if(!p|| !Array.isArray(p.awards))return;
var R=Pro();
honoursOf(rec,p.id).forEach(function(h){
if(xiOnly&&h.k!=='xi')return;
if(h.k!=='xi'){
var id='tour:'+rec.id+':'+h.k+':'+rec.s;
if(p.awards.some(function(a){return isObj(a)&&a.id===id;}))return;
p.awards.push({id:id,season:rec.s,kind:'tour',name:HON_NAME[h.k]+' · '+rec.n,text:h.line,comp:rec.id,shape:h.k==='pot'?'star':'plaque',
tier:h.k==='pot'?'gold':'silver'});
}

var tail=HON_TAIL[h.k]?HON_TAIL[h.k][honHash(String(rec.id)+':'+rec.s+':'+h.k)%HON_TAIL[h.k].length]:'';
var line=h.k==='pot'?'Player of the Tournament at the '+rec.n+' ('+h.line+').'+tail
:h.k==='xi'?'Named in the '+rec.n+' Team of the Tournament ('+h.line+').'+tail
:(h.k==='topBat'?'The most runs at the ':'The most wickets at the ')+rec.n+': '+h.line+'.'+tail;
line=TC.tidy(line);
try{if(R&&typeof R.addNews==='function')R.addNews(p,'award',line,'tour');}catch(e){}
});
}
function readTours(t,s){
var o=null;
t=lgRead(t);
if(typeof t==='string'){try{o=JSON.parse(t);}catch(e){o=null;}}
if(!isObj(o)|| !Array.isArray(o.list))return null;
return o.list.filter(function(r){return isObj(r)&&typeof r.k==='string'&&Array.isArray(r.tm)&&Array.isArray(r.x)&&Array.isArray(r.st);})
.map(function(r){if(!Array.isArray(r.gr))r.gr=[];if(!Array.isArray(r.pp))r.pp=[];r.s=num(r.s,s);return r;});
}

function repack(rec){
var used={},map={},list=[];
function each(fn){
rec.x.forEach(function(e){if(Array.isArray(e)&&Array.isArray(e[9]))e[9].forEach(function(inn){(inn[0]||[]).concat(inn[1]||[]).forEach(fn);});});
if(isObj(rec.ld))Object.keys(rec.ld).forEach(function(k){(Array.isArray(rec.ld[k])?rec.ld[k]:[]).forEach(fn);});
if(isObj(rec.aw))Object.keys(rec.aw).forEach(function(k){if(Array.isArray(rec.aw[k]))fn(rec.aw[k]);});
if(Array.isArray(rec.xi))rec.xi.forEach(function(y){if(Array.isArray(y))fn(y);});
}
each(function(y){if(typeof y[0]==='number'&&y[0]>=0)used[y[0]]=true;});
rec.pp.forEach(function(x,i){if(used[i]){map[i]=list.length;list.push(x);}});
each(function(y){y[0]=has(map,y[0])?map[y[0]]: -1;});
rec.pp=list;
}


function trimRec(rec){
if(rec.tr)return rec;
var fin={};
rec.st.forEach(function(s,i){if(Array.isArray(s)&&s[0]==='final')fin[i]=true;});
rec.x.forEach(function(e){if(Array.isArray(e)&& !(num(e[10],0)>0)&& !fin[e[1]])e[9]=0;});
if(isObj(rec.ld))rec.ld={runs:(Array.isArray(rec.ld.runs)?rec.ld.runs:[]).slice(0,3),wkts:(Array.isArray(rec.ld.wkts)?rec.ld.wkts:[]).slice(0,3)};
repack(rec);
rec.tr=1;
return rec;
}
function trimOld(p,s){
var A=arch(),C=cacheOf(p.id),lim=s-LIM.tSeasons;
if(!A||lim<1)return;
if(!C.trimmed)C.trimmed={};
A.keys(p.id+'/t/').then(function(list){
list.forEach(function(k){
var t=Number(k.split('/')[2]);
if(!(t>0)||t>lim||C.trimmed[t])return;
C.trimmed[t]=true;
A.get(k).then(function(txt){
var L=readTours(txt,t);
if(!L||L.every(function(r){return r.tr;}))return;
L=L.map(trimRec);
A.put(k,JSON.stringify({v:1,s:t,list:L}));
if(C.tours)C.tours[t]=L;
},function(){C.trimmed[t]=false;});
});
},function(){});
}

function archiveSeason(p){
if(!p|| !p.id|| !isObj(p.cur))return null;
var A=arch(),list=seasonRecords(p),s=num(p.cur.season,num(p.season,1))|0,C=cacheOf(p.id);
if(!C.tours)C.tours={};
C.tours[s]=list;
if(A){A.put(tKey(p.id,s),JSON.stringify({v:1,s:s,list:list}));trimOld(p,s);}
try{archiveEditions(p,list);}catch(eE){}

list.forEach(function(r){
var c=p.cur.comps[r.k];
if(EVENT_IDS[r.id]&&isObj(c)&&c.type==='event'&& !c.hon){c.hon=1;giveHonours(p,r,true);}
});
return{season:s,n:list.length};
}


function warmTours(p){
var A=arch();
if(!A|| !p|| !p.id)return Promise.resolve(0);
var C=cacheOf(p.id);
if(C.toursP)return C.toursP;
if(!C.tours)C.tours={};
C.toursP=Promise.all([A.keys(p.id+'/t/').then(function(list){
var jobs=[];
list.forEach(function(k){
var s=Number(k.split('/')[2]);
if(!(s>0)||s>=num(p.season,0)||has(C.tours,s))return;
jobs.push(A.get(k).then(function(t){var L=readTours(t,s);if(L&& !has(C.tours,s))C.tours[s]=L;},function(){}));
});
return Promise.all(jobs).then(function(){return jobs.length;});
}),warm(p)]).then(function(r){C.toursDone=true;return r[0];},function(){C.toursP=null;return 0;});
return C.toursP;
}
function toursWarmed(p){return!arch()|| !!(p&&p.id&&CACHE[p.id]&&CACHE[p.id].toursDone);}

function tourney(p,season,key){
if(!p)return null;
var list=season===num(p.season,1)?seasonRecords(p):(p.id&&CACHE[p.id]&&CACHE[p.id].tours&&CACHE[p.id].tours[season])||[];
for(var i=0;i<list.length;i++)if(list[i].k===key||list[i].id===key)return list[i];
return null;
}

var HONOUR={pot:'PLAYER OF THE TOURNAMENT',topBat:'THE MOST RUNS',topBowl:'THE MOST WICKETS',xi:'TEAM OF THE TOURNAMENT'};
function honoursOf(rec,pid){
var out=[],me= -1;
if(!isObj(rec)||pid===undefined||pid===null)return out;
(Array.isArray(rec.pp)?rec.pp:[]).forEach(function(x,i){if(Array.isArray(x)&&x[0]===pid)me=i;});
if(me<0)return out;
var A=isObj(rec.aw)?rec.aw:{};
['pot','topBat','topBowl'].forEach(function(k){if(Array.isArray(A[k])&&A[k][0]===me)out.push({k:k,title:HONOUR[k],line:str(A[k][1])});});
(Array.isArray(rec.xi)?rec.xi:[]).forEach(function(r){if(Array.isArray(r)&&r[0]===me)out.push({k:'xi',title:HONOUR.xi,line:str(r[2])});});
return out;
}
function summaryOf(rec,pid){
var tm=rec.tm||[],t=function(i){return typeof i==='number'&&i>=0&&tm[i]?tm[i]:null;},ch=t(rec.ch),ru=t(rec.ru);
var me=t(rec.me)||(Array.isArray(rec.my)?rec.my:null);
return{key:rec.s+':'+rec.k,kind:'full',season:rec.s,k:rec.k,id:rec.id,name:str(rec.n),short:shownLabel(str(rec.sh||rec.n)),format:rec.f,level:rec.l,
event: !!EVENT_IDS[rec.id],champion:ch?ch[0]:null,championName:ch?str(ch[1]):'',runnerUp:ru?ru[0]:null,runnerUpName:ru?str(ru[1]):'',
championShort:ch?str(ch[2]||ch[1]):'',runnerUpShort:ru?str(ru[2]||ru[1]):'',
mine:me?me[0]:null,mineName:me?str(me[1]):'',mineShort:me?str(me[2]||me[1]):'',finish:str(rec.fn),finishText:finishText(rec.id,rec.fn,rec.ps),
pos:num(rec.ps,0),played:rec.x.filter(function(e){return Array.isArray(e)&&num(e[10],0)>0;}).length,squad: !!rec.sq,partial: !!rec.pt,left: !!rec.lf,
open:true,order:has(T_ORDER,rec.k)?T_ORDER[rec.k]:9,honours:honoursOf(rec,pid)};
}

function oldRows(p,s,hist,titles){
var out=[],ch=chunkOf(p,s),by={};
(ch&&Array.isArray(ch.rows)?ch.rows:[]).forEach(function(r){
if(!isObj(r)|| !r.c||SERIES_LABELS[r.c])return;
var b=by[r.c]||(by[r.c]={n:0,w:0,l:0,ko:''}),stg=str(r.st);
b.n++;
if(r.r==='W')b.w++;else if(r.r==='L')b.l++;
var k= /^final/i.test(stg)?'final': /semi/i.test(stg)?'semi': /quarter/i.test(stg)?'qf':'';
if(k&&(!b.ko||['qf','semi','final'].indexOf(k)>['qf','semi','final'].indexOf(b.ko)))b.ko=k;
});
var nat=p.nation;
hist.forEach(function(h){
if(!isObj(h)||h.season!==s|| !EVENT_IDS[h.id])return;
var b=by[COMP_LABEL[h.id]],fn=h.champion===nat?'W':h.runnerUp===nat?'F':b&&b.ko==='semi'?'SF':'';
if(b)b.used=true;
out.push({key:'o:'+s+':'+h.id,kind:'old',season:s,id:h.id,name:str(h.name),event:true,champion:'nat:'+h.champion,championName:natName(h.champion),
runnerUp:'nat:'+h.runnerUp,runnerUpName:natName(h.runnerUp),mine:'nat:'+nat,mineName:natName(nat),mineShort:natShort(nat),finish:fn,
finishText:FINISH[fn]||'',played:b?b.n:0,open:true,order:T_ORDER[h.id],entry:h});
});

var shorts=[];
(Array.isArray(p.history)?p.history:[]).forEach(function(h){if(isObj(h)&&h.season===s&&Array.isArray(h.teams))shorts=h.teams.map(str);});
titles.forEach(function(a){
if(a.season!==s||a.event||EVENT_IDS[a.comp])return;
var b=by[compLabel(a.comp)],t=sideOfOld(p,a.comp,shorts);
if(b)b.used=true;
out.push({key:'t:'+s+':'+a.comp,kind:'title',season:s,id:a.comp,name:compFullName(p,a.comp),event:false,champion:t?t.ref:null,championName:'',
mine:t?t.ref:null,mineName:t?t.name:str(a.text).replace(/ won .*$/,''),mineShort:t?t.short:'',finish:'W',finishText:FINISH.W,played:b?b.n:0,
open:false,order:has(T_ORDER,a.comp)?T_ORDER[a.comp]:9});
});
Object.keys(by).forEach(function(lab){
var b=by[lab],id=idOfLabel(lab),fn=b.ko==='final'?'F':b.ko==='semi'?'SF':b.ko==='qf'?'QF':'',t=id?sideOfOld(p,id,shorts):null;
if(b.used||(id&&EVENT_IDS[id]))return;
out.push({key:'b:'+s+':'+lab,kind:'mine',season:s,id:id,name:id?compFullName(p,id):lab,event:false,champion:null,championName:'',
mine:t?t.ref:null,mineName:t?t.name:'',mineShort:t?t.short:'',
finish:fn,finishText:FINISH[fn]||'',played:b.n,won:b.w,lost:b.l,open:false,order:id&&has(T_ORDER,id)?T_ORDER[id]:9});
});
return out;
}



function history(p){
if(!p|| !p.stats)return null;
var C=p.id?cacheOf(p.id):{},tours=C.tours||{},cur=num(p.season,1)|0,out=[],from=null,hist=[],ages={};
try{var W=TC.World;if(p.id&&W&&typeof W.isActive==='function'&&W.isActive(p.id)&&typeof W.events==='function')hist=(W.events()||{}).history||[];}catch(e){hist=[];}
var titles=(Array.isArray(p.awards)?p.awards:[]).filter(function(a){return isObj(a)&&a.kind==='team';});
(Array.isArray(p.history)?p.history:[]).forEach(function(h){if(isObj(h))ages[h.season]=h.age;});
for(var s=cur;s>=1;s--){
var recs=s===cur?seasonRecords(p):has(tours,s)?tours[s]:null,row;
if(recs){
row={season:s,current:s===cur,age:s===cur?p.age:ages[s]||null,full:true,list:recs.map(function(r){return summaryOf(r,p.id);})};
if(s!==cur)from=s;
}else row={season:s,current:false,age:ages[s]||null,full:false,list:oldRows(p,s,hist,titles)};
row.list.sort(function(a,b){return a.order-b.order||(a.name<b.name? -1:a.name>b.name?1:0);});
out.push(row);
}
return{seasons:out,from:from,warmed:toursWarmed(p)};
}

function marginText(rec,e){
return autoText(function(i){return rec.tm[i]?str(rec.tm[i][1]):'';},typeof e[6]==='number'?e[6]: -1,e[7]|0,Array.isArray(e[8])?e[8]:[],rec.f);
}

function keyLabel(rec,key){
var mr= /^r(\d+)\./.exec(str(key));
if(mr)return'ROUND '+(Number(mr[1])+1);
var k=str(key).split('.'),n=0;
if(k[0]==='final')return'FINAL';
if(KO_ONE[k[0]])return KO_ONE[k[0]];
rec.x.forEach(function(e){if(Array.isArray(e)&&str(e[0]).split('.')[0]===k[0])n++;});
return(k[0]==='semi'?'SEMI-FINAL':k[0]==='qf'?'QUARTER-FINAL':upper(k[0]))+(n>1?' '+(Number(k[1])+1):'');
}

function fxOf(rec,e,i,mineI,live){
var tm=rec.tm,st=rec.st[e[1]]||['','','g'],fl=e[7]|0,sc=Array.isArray(e[8])?e[8]:[],m=num(e[10],0)|0;
function ref(t){return typeof t==='number'&&t>=0&&tm[t]?tm[t][0]:null;}
function nm(t){return typeof t==='number'&&t>=0&&tm[t]?str(tm[t][1]||tm[t][2]):'';}
function sh(t){return typeof t==='number'&&t>=0&&tm[t]?str(tm[t][2]||tm[t][1]):'';}
function scoreOf(t){
return sc.filter(function(s){return s[0]===t;}).map(function(s){return s[1]+(s[2]>=10?'':'/'+s[2])+(rec.f==='TEST'?'':' ('+oversText(s[3])+')');}).join(' & ');
}
function who(pi){var x=typeof pi==='number'&&pi>=0?rec.pp[pi]:null;return x?{id:x[0],name:live(x[0],x[1])||'?'}:{id:null,name:'?'};}
var cd=sc.length?sc.map(function(s,j){
var c=Array.isArray(e[9])&&Array.isArray(e[9][j])?e[9][j]:null;
return{side:ref(s[0]),sideName:nm(s[0]),sideShort:sh(s[0]),runs:s[1],wk:s[2],balls:s[3],
bats:c&&Array.isArray(c[0])?c[0].map(function(y){var w=who(y[0]);return{id:w.id,name:w.name,runs:y[1],balls:y[2],out: !!y[3]};}):[],
bowls:c&&Array.isArray(c[1])?c[1].map(function(y){var w=who(y[0]);return{id:w.id,name:w.name,wkts:y[1],runs:y[2],balls:y[3]};}):[]};
}):null;
return{k:e[0],n:i+1,stage:st[0],label:str(e[3])||keyLabel(rec,e[0]),group:e[2]||null,week:null,a:ref(e[4]),b:ref(e[5]),aName:nm(e[4]),bName:nm(e[5]),
aShort:sh(e[4]),bShort:sh(e[5]),aScore:scoreOf(e[4]),bScore:scoreOf(e[5]),played:true,winner:ref(e[6]),tied: !!(fl&1),superOver: !!(fl&2),
drawn: !!(fl&4),noResult: !!(fl&8),text:str(e[11])||marginText(rec,e),yours:mineI>=0&&(e[4]===mineI||e[5]===mineI),mine:m>0,m:m,
card:m>0?'m'+m:null,cd:cd};
}


function tourneyView(p,rec){
if(!isObj(rec))return null;
if(rec.kind==='old'||rec.old)return oldView(p,rec);
if(!Array.isArray(rec.tm)|| !Array.isArray(rec.x)|| !Array.isArray(rec.st))return null;
var R=Tour(),cid=p?p.id:null,Wd=TC.World,inWorld=false,xs=rec.x.filter(Array.isArray),tm=rec.tm,mineI=typeof rec.me==='number'?rec.me: -1;
try{inWorld= !!(cid&&Wd&&typeof Wd.isActive==='function'&&Wd.isActive(cid)&&typeof Wd.player==='function');}catch(e){inWorld=false;}

function live(id,stored){
try{
var RD=TC.RealData,sid=String(id);
if(/^rd-/.test(sid)&&RD&&typeof RD.player==='function'){var rp=RD.player(sid);if(rp&&rp.name)return rp.name;}
if(inWorld){var v=Wd.player(id);if(v&&v.name&&v.name!==sid)return v.name;}
}catch(e){}
return str(stored);
}
function ref(t){return typeof t==='number'&&t>=0&&tm[t]?tm[t][0]:null;}
function nm(t){return typeof t==='number'&&t>=0&&tm[t]?str(tm[t][1]||tm[t][2]):null;}
var fixtures=xs.map(function(e,i){return fxOf(rec,e,i,mineI,live);});
var groups=rec.gr.filter(Array.isArray).map(function(g){
var st=rec.st[g[1]]||['group'],adv=num(g[3],0);
return{key:g[0],stage:st[0],label:str(g[2]),short:str(g[5]),known:true,done:true,adv:adv,
rows:(Array.isArray(g[4])?g[4]:[]).map(function(r,i){
return{rank:i+1,ref:ref(r[0]),code:natCode(ref(r[0])),p:r[1],w:r[2],l:r[3],t:r[4],nr:r[5],pts:r[6],nrr:num(r[7],0),q: !!r[8],out: !r[8]&&adv>0,
name:nm(r[0])||'?',short:tm[r[0]]?str(tm[r[0]][2]):'',you:mineI>=0&&r[0]===mineI};
})};
});
var knock=[];
rec.st.forEach(function(s,si){
if(!Array.isArray(s)||s[2]!=='k')return;
knock.push({stage:s[0],label:str(s[1]),matches:fixtures.filter(function(f,i){return xs[i][1]===si;})});
});
function person(r){var x=typeof r[0]==='number'&&r[0]>=0?rec.pp[r[0]]:null;return x?{id:x[0],name:live(x[0],x[1]),code:str(x[2])}:{id:null,name:'?',code:''};}
var leaders=null;
if(isObj(rec.ld)){
leaders={};
['runs','wkts','hs','best','sixes'].forEach(function(k){
leaders[k]=(Array.isArray(rec.ld[k])?rec.ld[k]:[]).map(function(r,i){var w=person(r);return{rank:i+1,id:w.id,name:w.name,code:w.code,value:r[1],text:str(r[2])};});
});
}
var awards={champion:ref(rec.ch),runnerUp:ref(rec.ru)};
if(isObj(rec.aw))['pot','topBat','topBowl','hs','best'].forEach(function(k){var a=rec.aw[k];if(Array.isArray(a)){var w=person(a);awards[k]={id:w.id,name:w.name,code:w.code,line:str(a[1])};}});
var tc=null;
if(isObj(rec.tc)&&Array.isArray(rec.tc.t)){
var fin=tm.map(function(t){return natCode(t[0]);});
tc={seasons:Array.isArray(rec.tc.s)?rec.tc.s:[],table:rec.tc.t.map(function(r,i){
return{rank:i+1,nation:r[0],name:natName(r[0]),played:r[1],won:r[2],lost:r[3],drawn:r[4],points:r[5],pct:num(r[6],0),finalist:fin.indexOf(r[0])>=0,you: !!p&&r[0]===p.nation};
})};
}
var last=rec.st.length-1,ev= !!EVENT_IDS[rec.id],my=Array.isArray(rec.my)?rec.my:null;
return{id:rec.id,name:str(rec.n),short:shownLabel(str(rec.sh||rec.n)),format:rec.f,level:rec.l,season:rec.s,host:rec.h||null,hostName:rec.h?natName(rec.h):null,
trophy:ev&&R&&typeof R.trophy==='function'?R.trophy(rec.id):null,stage:{idx:last,id:rec.st[last][0],label:str(rec.st[last][1])},done:true,
champion:ref(rec.ch),championName:nm(rec.ch),runnerUp:ref(rec.ru),runnerUpName:nm(rec.ru),teams:tm.map(function(t){return t[0];}),
groups:groups,knockouts:knock,fixtures:fixtures,leaders:leaders,awards:awards,alive:null,played:fixtures.length,total:fixtures.length,
past:true,kind:ev?'event':'league',key:rec.s+':'+rec.k,mine:ref(mineI)||(my?my[0]:null),mineName:nm(mineI)||(my?str(my[1]):''),
mineShort:mineI>=0&&tm[mineI]?str(tm[mineI][2]):my?str(my[2]):'',prize:ev?null:prizeOf(rec.id),
finish:str(rec.fn),finishText:finishText(rec.id,rec.fn,rec.ps),pos:num(rec.ps,0),squad: !!rec.sq,
hisMatches:fixtures.filter(function(f){return f.mine;}).length,partial: !!rec.pt,left: !!rec.lf,trimmed: !!rec.tr,tc:tc,

xi:Array.isArray(rec.xi)?rec.xi.filter(Array.isArray).map(function(r){var w=person(r);return{id:w.id,name:w.name,code:w.code,slot:str(r[1]),line:str(r[2]),you: !!p&&w.id===p.id};}):null,
honours:p?honoursOf(rec,p.id):[]};
}

function oldView(p,x){
var h=isObj(x.entry)?x.entry:x,R=Tour(),d=R&&typeof R.def==='function'?R.def(h.id):null;
var aw={champion:'nat:'+h.champion,runnerUp:'nat:'+h.runnerUp};
if(isObj(h.pot))aw.pot={id:h.pot.id,name:str(h.pot.name),code:str(h.pot.code),line:str(h.pot.line)};
if(isObj(h.topBat))aw.topBat={id:h.topBat.id,name:str(h.topBat.name),code:str(h.topBat.code),line:num(h.topBat.runs,0)+' runs'};
if(isObj(h.topBowl))aw.topBowl={id:h.topBowl.id,name:str(h.topBowl.name),code:str(h.topBowl.code),line:num(h.topBowl.wkts,0)+' wickets'};
return{id:h.id,name:str(h.name),short:d?d.short:str(h.name),format:d?d.format:'',level:'international',season:num(h.season,0),host:h.host||null,
hostName:h.host?natName(h.host):null,trophy:R&&typeof R.trophy==='function'?R.trophy(h.id):null,stage:{idx:0,id:'final',label:'FINAL'},done:true,
champion:'nat:'+h.champion,championName:natName(h.champion),runnerUp:'nat:'+h.runnerUp,runnerUpName:natName(h.runnerUp),teams:[],groups:[],knockouts:[],
fixtures:[],leaders:null,awards:aw,alive:null,played:0,total:0,past:true,old:true,kind:'event',key:'o:'+h.season+':'+h.id,finalText:str(h.final),
mine:p?'nat:'+p.nation:null,mineName:p?natName(p.nation):'',finish:str(x.finish),finishText:str(x.finishText),squad:false,hisMatches:num(x.played,0)};
}















var ED={keep:20,max:400};
var FIN_RANK={W:9,F:8,SF:7,PO:6,QF:5,S8:4,S6:4,Q:4,LS:2,TB:2,GS:1,DNQ:0};
function eKey(cid,c){return cid+'/e/'+c;}
function sharedPrefix(list){
var m=list.length? /^([a-zA-Z0-9]+:)/.exec(str(list[0])):null,px=m?m[1]:'';
return px&&list.every(function(r){return str(r).indexOf(px)===0;})?px:'';
}

function lgPseudo(p,comp){
var R=Pro(),tm=arr(comp.teams).slice(),ko=isObj(comp.ko)?comp.ko:null,stages=ko?arr(ko.stages):[],hist=ko?arr(ko.history):[];
if(!R|| !tm.length|| !comp.champion)return null;
function ix(ref){return ref?tm.indexOf(ref): -1;}
function rows(key){return arr(R.standings(p,key)).map(function(r){return[ix(r.ref),r.p,r.w,r.l,r.t,num(r.nr,0),r.pts,num(r.nrr,0),0];});}
var adv=ko&&ko.fmt&&TC.Comp&&TC.Comp.ADV?num(TC.Comp.ADV[ko.fmt],0):{qf:8,semi:4,final:2}[stages[0]]||0;
var grouped=Array.isArray(comp.groups)&&comp.groups.length>1;
var gr=grouped?comp.groups.map(function(g,i){return['g'+i,0,'GROUP '+'ABCD'.charAt(i),2,rows(comp.key+':'+'ABCD'.charAt(i))];})
:[['lg',0,ko?'THE LEAGUE':'THE TABLE',adv,rows(comp.key)]];
var st=[['league','THE LEAGUE','g']].concat(stages.map(function(s){return[s,KO_LABEL[s]||upper(s),'k'];})),x=[];
hist.forEach(function(h){
arr(h.pairs).forEach(function(pr,i){
var sw=hStage(h,i),id=Array.isArray(h.ids)?h.ids[i]:null,rs=id&&isObj(ko.res)?ko.res[id]:null;
x.push([sw+'.'+i,Math.max(0,stages.indexOf(sw))+1,'','',ix(pr[0]),ix(pr[1]),ix(h.winners?h.winners[i]:null),(rs&&rs.so?2:0)|(rs&&rs.dr?4:0)|(rs&&rs.fi?16:0),[],0,0]);
});
});
var f=isObj(ko&&ko.res)?ko.res.f:null,ru=comp.runnerUp||(f?f.l:null);
if(!ru){var last=hist.length?hist[hist.length-1]:null;if(last&&last.pairs&&last.pairs[0])ru=last.pairs[0][0]===comp.champion?last.pairs[0][1]:last.pairs[0][0];}
return{id:comp.compId,s:num(p.cur.season,p.season)|0,tm:tm.map(function(r){return[r];}),gr:gr,st:st,x:x,ch:ix(comp.champion),ru:ix(ru),me: -1,pp:[]};
}



function editionOf(rec){
if(!isObj(rec)|| !Array.isArray(rec.tm)|| !rec.tm.length|| !rec.id)return null;
var all=rec.tm.map(function(t){return str(Array.isArray(t)?t[0]:t);}),used=[],map={};
function ix(i){
if(typeof i!=='number'||i<0|| !all[i])return-1;
if(!has(map,i)){map[i]=used.length;used.push(all[i]);}
return map[i];
}
var E={c:str(rec.id),s:num(rec.s,0)|0};

var gr=arr(rec.gr).filter(function(g){return Array.isArray(g)&&Array.isArray(g[4])&&g[4].length;}),last= -1;
gr.forEach(function(g){last=Math.max(last,num(g[1],0));});
gr=gr.filter(function(g){return num(g[1],0)===last;});
E.g=gr.map(function(g){
var lab=gr.length===1&& /^THE (LEAGUE|TABLE)$/.test(str(g[2]))?'':str(g[2]);
return[lab,num(g[3],0)|0,g[4].map(function(r){


ix(r[0]);
var w=r[2]|0,t=r[4]|0,nr=num(r[5],0)|0,n=Math.round(num(r[7],0)*100),odd=num(r[6],0)!==2*w+t+nr;
return t||nr||odd?[w,r[3]|0,t,nr,n].concat(odd?[num(r[6],0)]:[]):[w,r[3]|0,n];
})];
});
var k=[];
arr(rec.x).forEach(function(e){
var s=Array.isArray(e)?arr(rec.st)[e[1]]:null;
if(!s||s[2]!=='k')return;
var row=[str(s[0]),ix(e[4]),ix(e[5]),ix(typeof e[6]==='number'?e[6]: -1)],fl=(e[7]|0)&6;
if(fl)row.push(fl);
k.push(row);
});
if(k.length)E.k=k;
E.ch=ix(rec.ch);
E.ru=ix(rec.ru);
if((typeof rec.me==='number'&&rec.me>=0)||rec.fn)E.me=[ix(rec.me),str(rec.fn),num(rec.ps,0)|0];
var px=sharedPrefix(used);
E.tm=used.map(function(r){return px?r.slice(px.length):r;});
if(px)E.px=px;

var A=isObj(rec.aw)?rec.aw:null,pp=arr(rec.pp);
if(A){
var aw={};
[['pot','pot'],['topBat','bat'],['topBowl','bowl']].forEach(function(z){
var a=A[z[0]],who=Array.isArray(a)&&typeof a[0]==='number'?pp[a[0]]:null,n= /\d+/.exec(Array.isArray(a)?str(a[1]):'');
if(Array.isArray(who))aw[z[1]]=z[0]==='pot'?who[0]:[who[0],n?Number(n[0]):0];
});
if(Object.keys(aw).length)E.aw=aw;
}
if(E.aw&&JSON.stringify(E).length>ED.max)delete E.aw;
return E;
}

function finOf(E){
var me=E&&E.me;
if(!me|| !me[1])return'';
return me[1]+(/^(LS|TB|GS|S8|S6)$/.test(me[1])&&me[2]?String(me[2]):'');
}
function refOf(E,i){return typeof i==='number'&&i>=0&&E.tm[i]!==undefined?(E.px||'')+E.tm[i]:null;}
function honLine(E){var l=[E.c,E.s,refOf(E,E.ch),refOf(E,E.ru)],f=finOf(E);if(f)l.push(f);return l;}

function seasonEditions(p,list){
var out=[],seen={},cur=p&&p.cur;
if(!cur|| !isObj(cur.comps))return out;
(list||seasonRecords(p)).forEach(function(r){var E=null;try{E=editionOf(r);}catch(e){E=null;}if(E&& !seen[E.c]){seen[E.c]=1;out.push(E);}});
Object.keys(cur.comps).forEach(function(k){
var c=cur.comps[k],rec=null;
if(!isObj(c)||seen[c.compId])return;
try{
if(c.type==='league'&&c.done&&c.champion)rec=lgPseudo(p,c);
else if(c.type==='event'&&isObj(c.t)&&c.t.done&& !c.u19){
rec=evRecord(p,c,[]);

if(rec&&rec.fn==='DNQ'){rec.fn='';rec.me= -1;rec.ps=0;}
}
}catch(e){rec=null;}
var E=rec?editionOf(rec):null;
if(E&& !seen[E.c]){seen[E.c]=1;out.push(E);}
});
return out;
}

function archiveEditions(p,list){
var eds=seasonEditions(p,list),A=arch(),C=cacheOf(p.id);
if(!Array.isArray(p.hon))p.hon=[];
eds.forEach(function(E){
p.hon=p.hon.filter(function(l){return!(Array.isArray(l)&&l[0]===E.c&&l[1]===E.s);});
p.hon.push(honLine(E));
if(!C.eds)C.eds={};
C.eds[E.c]=keepEds((C.eds[E.c]||[]).filter(function(x){return x.s!==E.s;}).concat([E]));
if(!A)return;

if(!C.edQ)C.edQ={};
var k=eKey(p.id,E.c),put=function(L){A.put(k,JSON.stringify({v:1,c:E.c,list:keepEds(L)}));};
C.edQ[E.c]=(C.edQ[E.c]||Promise.resolve()).then(function(){
return A.get(k).then(function(txt){put(readEds(txt).filter(function(x){return x.s!==E.s;}).concat([E]));},function(){put([E]);});
}).then(null,function(){});
});
return eds.length;
}
function readEds(t){
var o=null;
t=lgRead(t);
if(typeof t==='string'){try{o=JSON.parse(t);}catch(e){o=null;}}
return isObj(o)&&Array.isArray(o.list)?o.list.filter(function(E){return isObj(E)&&Array.isArray(E.tm)&&Array.isArray(E.g)&&typeof E.s==='number';}):[];
}

function keepEds(L){
L.sort(function(a,b){return a.s-b.s;});
return L.filter(function(E,i){return i>=L.length-ED.keep||(E.me&&E.me[0]>=0);});
}

function editions(p,c){
if(!p|| !p.id|| !c)return Promise.resolve([]);
var A=arch(),C=cacheOf(p.id),cur=num(p.season,1)|0;
var live=seasonEditions(p).filter(function(E){return E.c===c;});
function done(L){return L.filter(function(E){return E.s<cur;}).concat(live).sort(function(a,b){return a.s-b.s;});}
if(!A)return Promise.resolve(done((C.eds&&C.eds[c])||[]));
return A.get(eKey(p.id,c)).then(function(t){var L=readEds(t);if(!C.eds)C.eds={};C.eds[c]=L;return done(L);},function(){return done((C.eds&&C.eds[c])||[]);});
}

function personName(p,id){
if(p&&id===p.id)return str(p.name);
try{var RD=TC.RealData;if(/^rd-/.test(str(id))&&RD&&typeof RD.player==='function'){var rp=RD.player(str(id));if(rp&&rp.name)return str(rp.name);}}catch(e){}
return worldName(id)||'?';
}
function teamNames(p,ref){
var cd=natCode(ref);
if(cd)return{name:natName(ref),short:natShort(ref)};
var i=teamInfoOf(p,ref);
return{name:i?str(i.name):str(ref),short:i?str(i.short||i.name):str(ref)};
}




function rollOfHonour(p){
if(!p)return{comps:[]};

var lines=arr(p.hon).filter(function(l){return Array.isArray(l)&&l[0]&&l[2];}).map(function(l){return l.slice();}),have={},cur=num(p.season,1)|0;
lines=lines.filter(function(l){return num(l[1],0)<cur;});
lines.forEach(function(l){have[l[0]+':'+l[1]]=1;});
seasonEditions(p).forEach(function(E){if(!have[E.c+':'+E.s]&&E.ch>=0){have[E.c+':'+E.s]=1;lines.push(honLine(E));}});
var hist=[];
try{var W=TC.World;if(p.id&&W&&typeof W.isActive==='function'&&W.isActive(p.id)&&typeof W.events==='function')hist=(W.events()||{}).history||[];}catch(e){hist=[];}
hist.forEach(function(h){
if(!isObj(h)|| !EVENT_IDS[h.id]||have[h.id+':'+h.season]|| !h.champion||num(h.season,0)>=cur)return;
have[h.id+':'+h.season]=1;
lines.push([h.id,num(h.season,0),'nat:'+h.champion,h.runnerUp?'nat:'+h.runnerUp:null]);
});
var by={},out=[];
lines.forEach(function(l){
var c=str(l[0]),b=by[c];
if(!b){b=by[c]={c:c,name:compFullName(p,c),short:upper(shownLabel(COMP_LABEL[c]||lgShort(c)||c)),event: !!EVENT_IDS[c],rows:[],best:null,titles:0};out.push(b);}
var f=str(l[4]),m= /^([A-Z]+?)(\d*)$/.exec(f),code=m?m[1]:'',pos=m&&m[2]?Number(m[2]):0;
var ch=l[2]?teamNames(p,l[2]):null,ru=l[3]?teamNames(p,l[3]):null;
var row={s:num(l[1],0),ch:l[2]||null,chName:ch?ch.name:'',chShort:ch?ch.short:'',ru:l[3]||null,ruName:ru?ru.name:'',ruShort:ru?ru.short:'',
fin:code,pos:pos,finText:code?finishText(c,code,pos):'',won:code==='W',current:num(l[1],0)===cur};
b.rows.push(row);
if(row.won)b.titles++;

if(code&&code!=='DNQ'&&(!b.best||num(FIN_RANK[code],0)>num(FIN_RANK[b.best.fin],0)||(FIN_RANK[code]===FIN_RANK[b.best.fin]&&pos&&(!b.best.pos||pos<b.best.pos))))b.best={fin:code,pos:pos,finText:row.finText,s:row.s};
});
out.forEach(function(b){b.rows.sort(function(a,z){return z.s-a.s;});b.order=has(T_ORDER,b.c)?T_ORDER[b.c]:lgShort(b.c)?2.5:9;});
out.sort(function(a,z){return a.order-z.order||(a.name<z.name? -1:a.name>z.name?1:0);});
return{comps:out};
}


function editionView(p,E){
if(!isObj(E)|| !Array.isArray(E.tm))return null;
var refs=E.tm.map(function(t,i){return refOf(E,i);}),mineRef=E.me&&E.me[0]>=0?refs[E.me[0]]:null;
var nm={};
refs.forEach(function(r){nm[r]=teamNames(p,r);});
function N(i){var r=refs[i];return r?nm[r]:{name:'',short:''};}
var run=0;
var groups=arr(E.g).map(function(g,gi){
var cut=num(g[1],0);
return{key:'g'+gi,stage:'group',label:str(g[0])||(E.k&&E.k.length?'THE LEAGUE':'THE TABLE'),short:'',known:true,done:true,adv:cut,
rows:arr(g[2]).map(function(r,i){
var ref=refs[run++]||null,full=r.length>=5,w=r[0]|0,l=r[1]|0,t=full?r[2]|0:0,nr=full?r[3]|0:0;
return{rank:i+1,ref:ref,code:natCode(ref),p:w+l+t+nr,w:w,l:l,t:t,nr:nr,pts:r.length>5?num(r[5],0):2*w+t+nr,
nrr:num(full?r[4]:r[2],0)/100,q: !!cut&&i<cut,out: !!cut&&i>=cut,name:ref?nm[ref].name:'?',short:ref?nm[ref].short:'',you: !!mineRef&&ref===mineRef};
})};
});
var fixtures=arr(E.k).map(function(k,i){
var a=refs[k[1]]||null,b=refs[k[2]]||null,w=refs[k[3]]||null,fl=k[4]|0;
return{k:'e'+i,n:i+1,stage:k[0],label:KO_ONE[k[0]]||(k[0]==='final'?'FINAL':k[0]==='semi'?'SEMI-FINAL':k[0]==='qf'?'QUARTER-FINAL':upper(k[0])),
group:null,week:null,a:a,b:b,aName:N(k[1]).name,bName:N(k[2]).name,aShort:N(k[1]).short,bShort:N(k[2]).short,aScore:'',bScore:'',played:true,winner:w,
tied:false,superOver: !!(fl&2),drawn: !!(fl&4),noResult:false,
text:w?nm[w].name+(fl&2?' won the Super Over':fl&16?' won on first-innings lead':fl&4?' took it, top of the table':' won'):'No result',
yours: !!mineRef&&(a===mineRef||b===mineRef),mine:false,m:0,card:null,cd:null};
});
var stageIds=[];
fixtures.forEach(function(f){if(stageIds.indexOf(f.stage)<0)stageIds.push(f.stage);});
var knock=stageIds.map(function(s){return{stage:s,label:KO_LABEL[s]||upper(s),matches:fixtures.filter(function(f){return f.stage===s;})};});
var awards={champion:refOf(E,E.ch),runnerUp:refOf(E,E.ru)};
var aw=isObj(E.aw)?E.aw:{};
[['pot','pot',''],['bat','topBat',' runs'],['bowl','topBowl',' wickets']].forEach(function(z){
var a=aw[z[0]],id=Array.isArray(a)?a[0]:a;
if(id===undefined||id===null)return;
awards[z[1]]={id:id,name:personName(p,id),code:'',line:Array.isArray(a)?a[1]+z[2]:''};
});
var R=Tour(),ev= !!EVENT_IDS[E.c],d=ev&&R&&typeof R.def==='function'?R.def(E.c):null,C=PD()&&PD().COMPETITIONS?PD().COMPETITIONS[E.c]:null;
var fin=E.me?str(E.me[1]):'',ps=E.me?num(E.me[2],0):0,ch=refOf(E,E.ch),ru=refOf(E,E.ru);
return{id:E.c,name:compFullName(p,E.c),short:d?d.short:C?str(C.short||C.name):upper(E.c),format:d?d.format:C?C.format:'',level:C?C.level:'international',
season:E.s,host:null,hostName:null,trophy:ev&&R&&typeof R.trophy==='function'?R.trophy(E.c):null,stage:{idx:0,id:'final',label:'FINAL'},done:true,
champion:ch,championName:ch?nm[ch].name:'',runnerUp:ru,runnerUpName:ru?nm[ru].name:'',teams:refs,groups:groups,knockouts:knock,fixtures:fixtures,
leaders:null,awards:awards,alive:null,played:fixtures.length,total:fixtures.length,past:true,ed:true,kind:ev?'event':'league',key:'e:'+E.s+':'+E.c,
mine:mineRef,mineName:mineRef?nm[mineRef].name:'',mineShort:mineRef?nm[mineRef].short:'',prize:ev?null:prizeOf(E.c),finish:fin,finishText:fin?finishText(E.c,fin,ps):'',
pos:ps,squad:false,hisMatches:0,partial:false,left:false,trimmed:false,tc:null,xi:null,honours:[]};
}


function pastView(p,c,E){
var s=E?E.s:null,recs=null;
if(s===num(p.season,1))recs=seasonRecords(p);
else if(p.id&&CACHE[p.id]&&CACHE[p.id].tours&&CACHE[p.id].tours[s])recs=CACHE[p.id].tours[s];
var rec=null;
arr(recs).forEach(function(r){if(!rec&&r.id===c)rec=r;});
return rec?tourneyView(p,rec):E?editionView(p,E):null;
}








var HON_W={team:70,event:80,national:75,night:65,tour:50,season:45};

function honourRow(a){
var name=str(a.name),cut=name.indexOf(' · '),head=cut>=0?name.slice(0,cut):name,comp=cut>=0?name.slice(cut+3):'';
var pot= /^Player of the (Tournament|Series)/i.test(head),w=num(HON_W[a.kind],40),title=upper(head),line=str(a.text);
if(a.kind==='team'){title='CHAMPIONS';comp=name.replace(/ champions$/i,'');w=a.event||EVENT_IDS[a.comp]?100:70;line='';}
else if(a.kind==='event'&&pot)w=95;
else if(a.kind==='tour'&&pot)w=60;
else if(a.kind==='season'&&pot)w=48;
else if(a.kind==='night'){title=upper(name.replace(/\s*\([^)]*\)$/,''));comp=str(a.text);line='';}
return{k:str(a.kind),id:str(a.id),title:title,comp:upper(comp).replace(/ V /g,' v '),line:line,w:w,gold:w>=60};
}

function seasonBests(rows){
var bat=null,bowl=null;
(Array.isArray(rows)?rows:[]).forEach(function(r){
if(!isObj(r))return;
str(r.bt).replace(/\s*\([^)]*\)\s*$/,'').split(' & ').forEach(function(x){
var m= /^(\d+)(\*?)$/.exec(x.trim()),v=m?Number(m[1]): -1;
if(m&&(!bat||v>bat.v||(v===bat.v&&m[2]&& !bat.no)))bat={v:v,no: !!m[2],r:r};
});
str(r.bw).replace(/\s*\([^)]*\)\s*$/,'').split(' & ').forEach(function(x){
var m= /^(\d+)\/(\d+)$/.exec(x.trim()),wk=m?Number(m[1]):0,rr=m?Number(m[2]):0;
if(wk>0&&(!bowl||wk>bowl.w||(wk===bowl.w&&rr<bowl.rr)))bowl={w:wk,rr:rr,r:r};
});
});
function where(r){return glue([oppOf(r),compOf(r)]);}
return{bat:bat?{text:bat.v+(bat.no?'*':''),ctx:where(bat.r),m:num(bat.r.m,0)}:null,
bowl:bowl?{text:bowl.w+'/'+bowl.rr,ctx:where(bowl.r),m:num(bowl.r.m,0)}:null};
}
var SERIES_NAME={test:'TEST SERIES',odi:'ODI SERIES',t20i:'T20I SERIES',aser:'A SERIES'};
var MARK_W={record:10,rank1:9,hat:8,'300':8,'250':8,'200':8,cap:7,rank10:7,world:6,first:5,career:5,debut:2};
var BIG_MILE={hat:'Hat-trick','200':'Double hundred','250':'Two hundred and fifty','300':'Triple hundred'};
BIG_BANDS.forEach(function(b){BIG_MILE[b]=BIG_WORDS[b][1];MARK_W[b]=9;});



function seasonClose(p,o){
o=o||{};
if(!p|| !p.stats|| !isObj(p.cur))return null;
var s=num(p.cur.season,num(p.season,1))|0,R=Pro(),out={season:s,age:num(p.age,0),honours:[],numbers:null,bests:{bat:null,bowl:null},finishes:[],marks:[],next:null};
var recs=[];
try{recs=seasonRecords(p);}catch(e){recs=[];}

(Array.isArray(p.awards)?p.awards:[]).forEach(function(a){
if(!isObj(a)||a.season!==s|| !has(HON_W,a.kind)||(o.night&&a.kind==='night'))return;
out.honours.push(honourRow(a));
});
recs.forEach(function(rec){
honoursOf(rec,p.id).forEach(function(h){if(h.k==='xi')out.honours.push({k:'xi',id:'xi:'+rec.id,title:h.title,comp:upper(rec.n),line:h.line,w:EVENT_IDS[rec.id]?40:35,gold:false});});
});
out.honours.sort(function(a,b){return b.w-a.w;});

var st=null;
try{st=R&&typeof R.stats==='function'?R.stats(p,{season:s}):null;}catch(e){st=null;}
if(st&&st.matches){
var b=st.batting||{},w=st.bowling||{},f=st.fielding||{};
out.numbers={m:num(st.matches,0),won:num(st.won,0),potm:num(st.potm,0),inns:num(b.inns,0),runs:num(b.runs,0),avg:typeof b.avg==='number'?b.avg:null,
sr:typeof b.sr==='number'?b.sr:null,h100:num(b.h100,0),h50:num(b.h50,0),hs:str(b.hsText),wkts:num(w.wkts,0),
bAvg:typeof w.avg==='number'?w.avg:null,econ:typeof w.econ==='number'?w.econ:null,bbi:str(w.bbi),w5:num(w.w5,0),ct:num(f.catches,0)};
}
var B=isObj(p.book)?p.book:null;
if(B&&isObj(B.cur)&&B.cur.s===s)out.bests=seasonBests(B.cur.rows);

var byKey={},seen={};
recs.forEach(function(rec){byKey[rec.k]=rec;});
(Array.isArray(p.cur.windows)?p.cur.windows:[]).forEach(function(w){
if(!isObj(w)|| !w.comp||seen[w.comp])return;
var c=isObj(p.cur.comps)?p.cur.comps[w.comp]:null;
if(!isObj(c))return;
if(c.type==='series'){
var wins=p.cur.windows.filter(function(y){return isObj(y)&&y.comp===w.comp&&y.involved;});
if(!wins.length|| !isObj(c.summary))return;
seen[w.comp]=true;
var us=num(c.summary.us,0),them=num(c.summary.them,0),dr=num(c.summary.drawn,0),a=wins[0].mode==='atour';
out.finishes.push({k:'series',name:(SERIES_NAME[c.compId]||'SERIES')+' v '+upper(natName(c.opp)),side:natName(p.nation)+(a?' A':''),
text:(us>them?'WON ':us<them?'LOST ':'DRAWN ')+us+'-'+them+(dr?', '+dr+(c.compId==='test'?' DRAWN':' NO RESULT'):''),fn:us>them?'W':'',gold:false});
return;
}
var rec=byKey[w.comp];
if(!rec)return;
seen[w.comp]=true;
var sm=summaryOf(rec,p.id);
if(!sm.squad&& !(sm.played>0))return;
out.finishes.push({k:sm.event?'event':'league',name:upper(sm.name),side:sm.mineName,text:sm.finishText||(sm.partial?'PLAYED':''),fn:sm.finish,gold:sm.finish==='W'});
});

var marks=[],texts={};
function mark(k,text){text=str(text).replace(/^RECORD: /,'');if(!text||texts[text])return;texts[text]=1;marks.push({k:k,text:text,w:num(MARK_W[k],3)});}
(B&&isObj(B.cur)&&B.cur.s===s&&Array.isArray(B.cur.ms)?B.cur.ms:[]).forEach(function(e){
if(!isObj(e))return;
if(e.ty==='record')mark('record','World record: '+str(e.t));
else if(BIG_MILE[e.ty]){
var x=str(mileRow(e).text);
mark(e.ty,BIG_MILE[e.ty]+': '+(/^[A-Z][a-z]/.test(x)?x.charAt(0).toLowerCase()+x.slice(1):x)+(e.o?' v '+str(e.o):''));
}
});
(Array.isArray(p.milestones)?p.milestones:[]).forEach(function(m){
if(!isObj(m)||m.season!==s|| !m.text)return;
var id=str(m.id),k= /^rank1:/.test(id)?'rank1': /^rank10:/.test(id)?'rank10':m.kind==='cap'||m.kind==='first'||m.kind==='career'||m.kind==='debut'||m.kind==='record'?str(m.kind):'career';
if(k==='debut'&&m.level!=='international'&&m.level!=='franchise')return;
mark(k,m.text);
});
(Array.isArray(p.timeline)?p.timeline:[]).forEach(function(t){if(isObj(t)&&t.season===s&&t.kind==='world')mark('world',t.text);});


var nv=isObj(p.cur.review)&&isObj(p.cur.review.nation)?p.cur.review.nation:null;
if(nv&& !nv.granted&&num(nv.to,0)-num(nv.from,0)>=0.8)mark('world',natName(p.nation)+' on the rise: a stronger national side (+'+(num(nv.to,0)-num(nv.from,0)).toFixed(1)+'), the board\u2019s money behind it');
out.marks=marks.sort(function(a,b){return b.w-a.w;}).slice(0,6);


var nx=null;
try{nx=R&&typeof R.seasonAhead==='function'?R.seasonAhead(p):null;}catch(e){nx=null;}
if(nx){
if(nx.events.some(function(e){return e.id==='tcfinal';})){
var tc=null,W=TC.World;
try{tc=W&&typeof W.testChampionship==='function'&&typeof W.isActive==='function'&&W.isActive(p.id)?W.testChampionship():null;}catch(e){tc=null;}
var row=tc&&Array.isArray(tc.table)?tc.table.filter(function(r){return r.nation===p.nation;})[0]:null;
nx.tc={rank:row?row.rank:0,name:natName(p.nation),finalist: !!(row&&row.finalist),played:row?row.played:0,table:tc?tc.table.length:0};
}
var rv=null,Sx=TC.ProStories;
try{rv=Sx&&typeof Sx.rival==='function'?Sx.rival(p):null;}catch(e){rv=null;}
if(isObj(rv)&&rv.name&& !rv.ended)nx.rival={name:str(rv.name),nation:rv.nation?natName(rv.nation):'',team:str(rv.team),line:str(rv.line)};
}
out.next=nx;
return out;
}





var DOT='\u00a0· ';
function glue(list){return list.filter(function(x){return x!==null&&x!==undefined&&x!=='';}).join(DOT);}
function oppOf(e){return e&&e.o?'v '+upper(e.o):'';}
function compOf(e){var c=upper(e&&e.c);if(c&&e.st&&isKo(e.st))c+=' '+upper(e.st);return c;}
function metaOf(e,noSeason){return e?glue([!noSeason&&e.s?'S'+e.s:'',compOf(e)]):'';}
function ctxLine(e){return glue([oppOf(e),metaOf(e)]);}

function ballsOf(n){return n+(n===1?' BALL':' BALLS');}
function bestRow(kind,e){
var row={kind:kind,label:KINDS[kind].label,value:'\u2014',unit:'',sub:'',ctx:'',who:null,card:null,inn:0,old:false,none: !e,m:0};
if(!e)return row;
var no=e.no?'*':'';
switch(kind){
case'hs':row.value=e.v+no;row.sub=typeof e.b==='number'?ballsOf(e.b):'';break;
case'f50':case'f100':row.value=String(e.b);row.unit=e.b===1?'BALL':'BALLS';row.sub=typeof e.r==='number'?'ON THE WAY TO '+e.r+no:'';break;
case'six':row.value=String(e.v);row.unit=e.v===1?'SIX':'SIXES';row.sub=typeof e.r==='number'?'IN '+e.r+no+(typeof e.b==='number'?' ('+e.b+')':''):'';break;
case'sr':row.value=num(e.v,0).toFixed(1);row.sub=e.r+no+' OFF '+e.b;break;
case'lg':row.value=String(e.v);row.unit=e.v===1?'BALL':'BALLS';row.sub=typeof e.r==='number'?e.r+no:'';break;
case'ps':row.value=e.v+(e.u?'*':'');row.wkt=ordinal(e.w)+' WKT';row.balls=typeof e.b==='number'?ballsOf(e.b):'';
row.sub=glue([row.wkt,row.balls]);row.who=e.p||null;break;
case'bb':row.value=e.w+'/'+e.r;row.sub=typeof e.b==='number'?oversText(e.b)+' OVERS':'';break;
case'bm':row.value=e.w+'/'+e.r;row.sub=e.t?str(e.t):'';break;
case'ec':row.value=num(e.v,0).toFixed(2);row.unit='AN OVER';row.sub=oversText(e.bl)+'-'+(e.md|0)+'-'+e.r+'-'+e.w;break;
case'ct':row.value=String(e.v);row.unit=e.v===1?'CATCH':'CATCHES';break;
}
row.old= !!e.old;
row.s=num(e.s,0);
row.opp=oppOf(e);
row.meta=e.old?glue([e.s?'S'+e.s:'','BEFORE THE BOOK']):metaOf(e);
row.ctx=glue([row.opp,row.meta]);
row.card=cardOfEntry(e);
row.inn=num(e.i,0);
row.m=num(e.m,0);
if(e.ap)row.approx=true;
return row;
}
function since(B){return B.from>1?{season:B.fromSeason,match:B.from}:null;}
function viewBests(p,B,fmt,lvl){
function group(id,title,kinds){
return{id:id,title:title,rows:kinds.filter(function(k){return k!=='bm'||fmt==='all'||fmt==='TEST';}).map(function(k){
return bestRow(k,k==='ps'?bestOf(B.ps,'ps',fmt,lvl):bestOf(B.bests[k],k,fmt,lvl));
})};
}
var groups=[group('bat','BATTING',BAT_KINDS),group('bowl','BOWLING',BOWL_KINDS),group('field','FIELDING',FIELD_KINDS)];
var bowls=p.role&&p.role!=='batter';
groups=groups.filter(function(g){return g.id!=='bowl'||bowls||g.rows.some(function(r){return!r.none;});});
return{groups:groups,since:since(B),any:groups.some(function(g){return g.rows.some(function(r){return!r.none;});})};
}
function viewStands(p,B,fmt,lvl){
var tot=[0,0,0,0,0];
Object.keys(B.pt).forEach(function(key){
var fl=key.split('|');
if((fmt!=='all'&&fl[0]!==fmt)||(lvl!=='all'&&fl[1]!==lvl))return;
for(var i=0;i<5;i++)tot[i]+=num(B.pt[key][i],0);
});
var top=B.ps.filter(function(e){return matchesFilter(e,fmt,lvl);}).sort(function(a,b){return cmpBest('ps',b,a)||num(b.m,0)-num(a.m,0);}).slice(0,10);
var merged={};
Object.keys(B.pp).forEach(function(f){
if(fmt!=='all'&&f!==fmt)return;
var map=B.pp[f];
Object.keys(map).forEach(function(k){
var x=map[k],y=merged[k];
if(!Array.isArray(x))return;
if(!y){merged[k]=y=[x[0],0,0,0,0,0,0,0,null];}
for(var i=1;i<7;i++)y[i]+=num(x[i],0);
if(num(x[7],0)>=y[7]){y[7]=num(x[7],0);y[0]=x[0];}
if(Array.isArray(x[8])&&(!y[8]||x[8][0]>y[8][0]))y[8]=x[8];
});
});
var partners=Object.keys(merged).map(function(k){return{id:k,x:merged[k]};})
.sort(function(a,b){return b.x[2]-a.x[2]||b.x[1]-a.x[1];}).slice(0,12).map(function(o){
var x=o.x,outs=x[1]-x[4],b=x[8];
return{id:o.id,who:str(x[0]),stands:x[1],runs:x[2],balls:x[3],avg:outs>0?r1(x[2]/outs):null,s50:x[5],s100:x[6],
best:b?b[0]+(b[1]?'*':''):'\u2014',bestWkt:b?b[2]:0,bestSeason:b?b[3]:0,
line:glue([x[1]+' '+(x[1]===1?'STAND':'STANDS'),outs>0?'AVG '+r1(x[2]/outs).toFixed(1):'',x[6]?x[6]+' × 100+':'',x[5]?x[5]+' × 50+':'']),
bestLine:b?glue(['BEST '+b[0]+(b[1]?'*':''),b[2]?ordinal(b[2])+' WKT':'',b[3]?'S'+b[3]:'']):'',card:b&&b[5]?'m'+b[5]:null,inn:b?b[4]:0,m:b?b[5]:0};
});
return{totals:{stands:tot[0],s50:tot[1],s100:tot[2],runs:tot[3],balls:tot[4]},top:top.map(function(e){return bestRow('ps',e);}),
partners:partners,since:since(B)};
}
function linesFor(p,fmt){
var L={c50:0,c100:0,w3:0,w5:0,w10:0,fours:0,sixes:0,runs:0,inns:0},lines=p.stats&&isObj(p.stats.lines)?p.stats.lines:{};
Object.keys(lines).forEach(function(key){
if(fmt!=='all'&&key.split('|')[0]!==fmt)return;
var x=lines[key],bt=x&&x.bat||{},bw=x&&x.bowl||{};
L.c50+=num(bt.c50,0);L.c100+=num(bt.c100,0);L.fours+=num(bt.fours,0);L.sixes+=num(bt.sixes,0);L.runs+=num(bt.runs,0);L.inns+=num(bt.inns,0);
L.w3+=num(bw.w3,0);L.w5+=num(bw.w5,0);L.w10+=num(bw.w10,0);
});
return L;
}
function compFormat(id){var C=PD()&&PD().COMPETITIONS&&PD().COMPETITIONS[id];return C?C.format:null;}
var FIRST_FAMILY={first50:['50','100','150','200','250','300'],first100:['100','150','200','250','300'],first5w:['5w'],
test100:['100','150','200','250','300'],test5w:['5w']};
['first50','first100','test100'].forEach(function(k){FIRST_FAMILY[k]=FIRST_FAMILY[k].concat(BIG_BANDS);});
function mileRow(e){
var meta=MILE[e.ty]||[upper(e.ty),3],no=e.no?'*':'',text;
switch(BIG_WORDS[e.ty]?'300':e.ty){
case'50':case'100':case'150':case'200':case'250':case'300':text=e.v+no+(typeof e.b==='number'?' off '+e.b+' balls':'');break;
case'3w':case'5w':text=e.w+'/'+e.r+(typeof e.b==='number'?' in '+oversText(e.b)+' overs':'');break;
case'10w':text=e.w+'/'+e.r+(e.t?' ('+e.t+')':'');break;
case'hat':text=num(e.v,3)>3?e.v+' wickets in '+e.v+' balls':'Three wickets in three balls';break;
case'final':text=e.won?'Won it. '+str(e.t):str(e.t)||'Lost it';break;
default:text=str(e.t);
}
return{type:e.ty,title:meta[0]+(e.ty==='final'&&e.won?' WON':''),text:text,opp:oppOf(e),meta:metaOf(e,true),ctx:ctxLine(e),
s:num(e.s,0),m:num(e.m,0),f:e.f||null,card:cardOfEntry(e),inn:num(e.i,0),old: !!e.old};
}

function allMiles(p,B){
var out=B.cur.ms.slice(),seen={},C=p&&p.id?CACHE[p.id]:null;
seen[B.cur.s]=true;
if(C)Object.keys(C.seasons).forEach(function(s){
var sn=Number(s);
if(seen[sn]||sn>num(p.season,0))return;
seen[sn]=true;
(C.seasons[s].ms||[]).forEach(function(e){out.push(e);});
});
return out;
}
function viewMiles(p,B,fmt,limit){
var L=linesFor(p,fmt),list=[];
var hats=0,HC=B.cnt.hat||{};
Object.keys(HC).forEach(function(f){if(fmt==='all'||f===fmt)hats+=num(HC[f],0);});
var titles=(Array.isArray(p.awards)?p.awards:[]).filter(function(a){return isObj(a)&&a.kind==='team'&&(fmt==='all'||compFormat(a.comp)===fmt);});
var caps=0,CAPF={T20I:'T20',ODI:'ODI',Test:'TEST'};
if(p.intl&&isObj(p.intl.caps))Object.keys(p.intl.caps).forEach(function(k){if(p.intl.caps[k]&&(fmt==='all'||CAPF[k]===fmt))caps++;});
var tally=[{id:'50',label:'FIFTIES',value:L.c50},{id:'100',label:'HUNDREDS',value:L.c100},{id:'5w',label:'FIVE-FORS',value:L.w5},
{id:'10w',label:'TEN IN A MATCH',value:L.w10},{id:'hat',label:'HAT-TRICKS',value:hats,book:B.from>1},
{id:'caps',label:'CAPS',value:caps},{id:'title',label:'TITLES',value:titles.length}];
if(fmt!=='all'&&fmt!=='TEST')tally=tally.filter(function(t){return t.id!=='10w';});
if(fmt==='T10')tally=tally.filter(function(t){return t.id!=='caps';});

var where={},C0=p&&p.id?CACHE[p.id]:null;
function know(rows,s){(rows||[]).forEach(function(r){if(isObj(r)&&r.m)where[r.m]={o:r.o,c:r.c,st:r.st,s:s};});}
if(C0)Object.keys(C0.seasons).forEach(function(s){know(C0.seasons[s].rows,Number(s));});
know(B.cur.rows,B.cur.s);

var byMatch={};
allMiles(p,B).forEach(function(e){
if(fmt!=='all'&&e.f!==fmt)return;
var r=mileRow(e);
list.push(r);
(byMatch[e.m]||(byMatch[e.m]=[])).push(r);
});

(Array.isArray(p.milestones)?p.milestones:[]).forEach(function(m){
if(!isObj(m)|| !m.text)return;
var mf=m.format||null;
if(fmt!=='all'&&mf!==fmt)return;
var fam=FIRST_FAMILY[String(m.id).split(':')[0]],hit=null;
if(fam&&byMatch[m.match])byMatch[m.match].forEach(function(r){if(!hit&&fam.indexOf(r.type)>=0)hit=r;});
if(hit){hit.first=upper(str(m.text).split(':')[0]);return;}
var old=num(m.match,0)<B.from;
var kind=m.kind==='cap'?'cap':m.kind==='debut'?'debut':m.kind==='first'?'first':m.kind==='record'?'record':'career';
list.push({type:kind,title:{cap:'CAPPED',debut:'DEBUT',first:'A FIRST',record:'RECORD',career:'LANDMARK'}[kind],
text:str(m.text),opp:oppOf(where[m.match]),meta:metaOf(where[m.match],true),ctx:where[m.match]?ctxLine(where[m.match]):'',
s:num(m.season,0),m:num(m.match,0),f:mf,card:old|| !m.match?null:'m'+m.match,inn:0,old:old});
});

titles.forEach(function(a){
var fin=null,label=compLabel(a.comp);
B.fin.forEach(function(x){if(x[0]===a.season&&x[2]&&(!a.comp||x[1]===label))fin=x;});
var wf=fin?where[fin[3]]:null;
list.push({type:'title',title:'CHAMPIONS',text:str(a.name),opp:oppOf(wf),meta:metaOf(wf,true),ctx:wf?ctxLine(wf):'',s:num(a.season,0),m:fin?fin[3]:0,f:compFormat(a.comp),
card:fin?'m'+fin[3]:null,inn:0,old: !fin&&num(a.season,0)<B.fromSeason,after:1});
});
list.sort(function(a,b){return(b.s-a.s)||(b.m-a.m)||((b.after|0)-(a.after|0));});
var C=p&&p.id?CACHE[p.id]:null;
return{tally:tally,list:list.slice(0,limit||40),total:list.length,since:since(B),complete: !!(C&&C.done)||B.fromSeason>=num(p.season,1)};
}
function seasonSummary(p,s,fmt,lvl){
var R=Pro(),st=null;
try{st=R&&typeof R.stats==='function'?R.stats(p,{season:s,format:fmt==='all'?undefined:fmt,level:lvl==='all'?undefined:lvl}):null;}catch(e){st=null;}
if(!st)return null;
var b=st.batting||{},w=st.bowling||{};
return{m:num(st.matches,0),runs:num(b.runs,0),hs:str(b.hsText),avg:typeof b.avg==='number'?b.avg:null,wkts:num(w.wkts,0),bbi:str(w.bbi),won:num(st.won,0)};
}
function viewSeasons(p,B,fmt,lvl){
var out=[],ages={},A=arch();
(Array.isArray(p.history)?p.history:[]).forEach(function(h){if(isObj(h))ages[h.season]=h.age;});
for(var s=num(p.season,1);s>=1;s--){
var ch=chunkOf(p,s),rows=ch?ch.rows:null;
var shown=rows?rows.filter(function(r){return(fmt==='all'||r.f===fmt)&&(lvl==='all'||r.l===lvl);}).slice().reverse():null;
var known=rows?true:null;
if(!rows&&A&&p.id){var hv=A.has(seasonKey(p.id,s));known=hv===null||hv===undefined?null: !!hv;}
out.push({season:s,age:s===num(p.season,1)?p.age:(ages[s]||null),current:s===num(p.season,1),sum:seasonSummary(p,s,fmt,lvl),
rows:shown,all:rows?rows.length:0,known:known,
state:s<B.fromSeason?'before':s===B.fromSeason&&B.from>1?'partial':'book'});
}
return{seasons:out,since:since(B)};
}
var HOW={caught:'CAUGHT',caught_behind:'CAUGHT BEHIND',bowled:'BOWLED',lbw:'LBW',run_out:'RUN OUT',stumped:'STUMPED',played_on:'PLAYED ON',
hit_wicket:'HIT WICKET',retired_out:'RETIRED OUT',out:'OUT'};
function viewSplits(p,B,fmt){
var counts={},outs=0,notouts=0;
Object.keys(B.out).forEach(function(f){
if(fmt!=='all'&&f!==fmt)return;
var O=B.out[f];
Object.keys(O).forEach(function(k){if(k==='notout')notouts+=num(O[k],0);else{counts[k]=(counts[k]||0)+num(O[k],0);outs+=num(O[k],0);}});
});
var how=Object.keys(counts).sort(function(a,b){return counts[b]-counts[a];}).map(function(k){
return{id:k,label:HOW[k]||upper(k.replace(/_/g,' ')),n:counts[k],pct:outs?Math.round(counts[k]*100/outs):0};
});
function foes(map){
return Object.keys(map).map(function(k){return{id:k,who:str(map[k][0]),n:num(map[k][1],0),last:num(map[k][2],0)};}).filter(function(x){return x.n>=2&&x.who;})
.sort(function(a,b){return b.n-a.n||b.last-a.last;}).slice(0,5);
}
function tallies(map){
return Object.keys(isObj(map)?map:{}).map(function(k){
var t=Array.isArray(map[k])?map[k]:[],outsT=num(t[1],0)-num(t[2],0);
return{name:k,m:num(t[0],0),inns:num(t[1],0),runs:num(t[3],0),avg:outsT>0?r1(num(t[3],0)/outsT):null,wkts:num(t[4],0)};
}).filter(function(x){return x.m>0;}).sort(function(a,b){return b.m-a.m||b.runs-a.runs;}).slice(0,8);
}
var L=linesFor(p,fmt),inFours=L.fours*4,inSixes=L.sixes*6,st=p.stats||{};
return{how:how,outs:outs,notouts:notouts,bogeymen:foes(B.nem),bunnies:foes(B.bun),
sides:tallies(st.vs),grounds:tallies(st.at),tallyFrom:num(st.recFrom,0),
runs:{total:L.runs,fours:inFours,sixes:inSixes,rest:Math.max(0,L.runs-inFours-inSixes),n4:L.fours,n6:L.sixes},
since:since(B),bowls: !!(p.role&&p.role!=='batter')||Object.keys(B.bun).length>0};
}
function view(p,o){
o=o||{};
var B=ensure(p);
if(!B)return null;
var fmt=FMTS.indexOf(o.fmt)>=0?o.fmt:'all',lvl=LVLS.indexOf(o.lvl)>=0?o.lvl:'all';
switch(o.tab){
case'stands':return viewStands(p,B,fmt,lvl);
case'miles':return viewMiles(p,B,fmt,o.n);
case'matches':return viewSeasons(p,B,fmt,lvl);
case'splits':return viewSplits(p,B,fmt);
default:return viewBests(p,B,fmt,lvl);
}
}

function filters(p){
var lines=p&&p.stats&&isObj(p.stats.lines)?p.stats.lines:{},fmtM={},lvlM={};
Object.keys(lines).forEach(function(key){var fl=key.split('|'),m=num(lines[key]&&lines[key].m,0);if(m){fmtM[fl[0]]=1;lvlM[fl[1]]=1;}});
var LBL={club:'CLUB',u19:'U19',domestic:'DOMESTIC',A:'A SIDE',franchise:'FRANCHISE',international:'INTL'};
return{fmts:[{id:'all',label:'ALL'}].concat(FMTS.map(function(f){return{id:f,label:f,empty: !fmtM[f]};})),

lvls:[{id:'all',label:'ALL LEVELS'}].concat(LVLS.filter(function(l){return(l!=='A'&&l!=='u19')||lvlM[l];}).map(function(l){return{id:l,label:LBL[l],empty: !lvlM[l]};}))};
}


function tileSub(p){
var B=p&&isObj(p.book)?p.book:null;
if(!B)return'BESTS'+DOT+'SPLITS';
var hs=bestOf(B.bests.hs,'hs','all','all'),parts=[];
if(hs)parts.push('HS '+hs.v+(hs.no?'*':''));
parts.push('SPLITS');
return parts.length>1?glue(parts):'BESTS'+DOT+'SPLITS';
}







LIM.hb=100;
var HB={G:0,T:1,V:2,S:3,O:4,F:5,M:6,I:7};
function groundKey(g){return str(g).split(', ')[0].replace(/\s+/g,' ').trim();}
function hbName(B,n){
var i=B.hbn.indexOf(n);
if(i<0){B.hbn.push(n);i=B.hbn.length-1;}
return i;
}
function hbOk(B,e){
return Array.isArray(e)&&e.length>=7&&typeof B.hbn[e[HB.G]]==='string'&&B.hbn[e[HB.G]]!==''&&(e[HB.T]==='b'||e[HB.T]==='w');
}


function hbAdd(B,x){
var g=groundKey(x.g);
if(!g||(x.t!=='b'&&x.t!=='w'))return false;
if(!Array.isArray(B.hb))B.hb=[];
if(!Array.isArray(B.hbn))B.hbn=[];
B.hb.push([hbName(B,g),x.t,str(x.v),num(x.s,0),hbName(B,str(x.o)),str(x.f),num(x.m,0),num(x.i,0)]);
if(B.hb.length>LIM.hb){
B.hb.splice(0,B.hb.length-LIM.hb);

var used={},map={},names=[];
B.hb.forEach(function(e){used[e[HB.G]]=1;used[e[HB.O]]=1;});
B.hbn.forEach(function(n,i){if(used[i]){map[i]=names.length;names.push(n);}});
B.hb.forEach(function(e){e[HB.G]=map[e[HB.G]];e[HB.O]=map[e[HB.O]];});
B.hbn=names;
}
return true;
}
function honours(B,card,bats,spells,base){
var g=groundKey(card.g);
if(!g)return;
bats.forEach(function(x){
var r=x.r;
if(r&&r.runs>=100)hbAdd(B,{g:g,t:'b',v:r.runs+(r.notOut?'*':''),s:base.s,o:base.o,f:base.f,m:base.m,i:x.i});
});
spells.forEach(function(x){
var w=x.w;
if(w&&w.wickets>=5)hbAdd(B,{g:g,t:'w',v:w.wickets+'-'+w.runs,s:base.s,o:base.o,f:base.f,m:base.m,i:x.i});
});
}

function onBoard(p,ground){
var B=p&&isObj(p.book)?p.book:null,g=groundKey(ground).toUpperCase();
if(!B|| !Array.isArray(B.hb)|| !Array.isArray(B.hbn)|| !g)return 0;
return B.hb.filter(function(e){return hbOk(B,e)&&B.hbn[e[HB.G]].toUpperCase()===g;}).length;
}



function boards(p){
var B=ensure(p);
if(!B)return{boards:[],total:0,since:null};
var by={},order=[];
B.hb.forEach(function(e){
var gn=B.hbn[e[HB.G]],k=gn.toUpperCase();
if(!by[k]){by[k]={ground:gn,n:0,bat:0,bowl:0,last:0,rows:[]};order.push(k);}
var b=by[k];
b.n++;if(e[HB.T]==='b')b.bat++;else b.bowl++;
b.last=Math.max(b.last,num(e[HB.M],0));
b.rows.push({t:e[HB.T],v:str(e[HB.V]),season:num(e[HB.S],0),opp:str(B.hbn[e[HB.O]]),fmt:str(e[HB.F]),m:num(e[HB.M],0),i:num(e[HB.I],0)});
});
var list=order.map(function(k){return by[k];});
list.forEach(function(b){b.rows.sort(function(x,y){return x.m-y.m||(x.t===y.t?0:x.t==='b'? -1:1);});});
list.sort(function(a,b){return b.n-a.n||b.last-a.last;});
return{boards:list,total:B.hb.length,since:B.hbFrom>B.from&&B.hbSeason?B.hbSeason:null};
}

TC.ProBook={
boards:boards,onBoard:onBoard,groundKey:groundKey,
hbAdd:function(p,x){var B=ensure(p);return!!B&&hbAdd(B,x||{});},HB:HB,
VERSION:VERSION,LIM:LIM,KINDS:KINDS,MILE:MILE,BIG_BANDS:BIG_BANDS,batBand:batBand,
ensure:ensure,afterMatch:afterMatch,view:view,filters:filters,shownLabel:shownLabel,
chunkOf:chunkOf,loadSeason:loadSeason,warm:warm,warmed:warmed,hasCard:hasCard,card:card,expand:expand,
compact:compact,stands:stands,forget:forget,sweep:sweep,tileSub:tileSub,archiveSize:archiveSize,
cardKey:cardKey,seasonKey:seasonKey,bestOf:bestOf,glue:glue,

logGame:logGame,archiveSeason:archiveSeason,seasonRecords:seasonRecords,warmTours:warmTours,toursWarmed:toursWarmed,compDone:compDone,
history:history,tourney:tourney,tourneyView:tourneyView,tKey:tKey,FINISH:FINISH,

editionOf:editionOf,editions:editions,editionView:editionView,rollOfHonour:rollOfHonour,pastView:pastView,seasonEditions:seasonEditions,
honLine:honLine,eKey:eKey,ED:ED,_keepEds:function(L){return keepEds(L.slice());},
seasonClose:seasonClose,
_trim:function(rec){return trimRec(JSON.parse(JSON.stringify(rec)));},
_wanted:function(p){var B=ensure(p);return B?Object.keys(wanted(p,B)):[];},
_useArchive:function(a){ARCH=a||null;CACHE={};},
_reset:function(){CACHE={};}
};
})(typeof window!=='undefined'?window:globalThis);
