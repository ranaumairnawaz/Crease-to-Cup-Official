

































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
function M(){return TC.Manager||null;}
function Wd(){var W=TC.World;return W&&typeof W.player==='function'?W:null;}
function PD(){return TC.ProData||{};}
var LIM={h:1500,ss:80,big:3,p:40,cm:30,top:5,rc:120};
var FMT={X:'T10',T:'T20',O:'ODI',D:'TEST',F:'4-DAY'};
var KIND_OF={club:'club',dom:'domestic',tpl:'franchise',nat:'national'};
var ID_OK= /^[A-Za-z0-9_.\-]+$/;

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function arr(v){return Array.isArray(v)?v:[];}
function kindOf(ref){return KIND_OF[String(ref||'').split(':')[0]]||null;}
function info(ref){var m=M();try{return(m&&m.teamInfo(ref))||null;}catch(e){return null;}}
function pv(id){var W=Wd();try{return W?W.player(id):null;}catch(e){return null;}}
function round1(x){return Math.round(x*10)/10;}
function fmtChar(f,level){return f==='T10'?'X':f==='ODI'?'O':f==='TEST'?(level==='international'?'D':'F'):'T';}




function newHx(mgr){return{v:1,s0:Math.max(1,Math.floor(num(mgr&&mgr.season,1))),r:[],n:[],t:[],h:[],ss:[],cm:{},cb:{},rc:[],pn:{}};}

function fix(x,mgr){
if(!isObj(x)||x.v!==1)return newHx(mgr);
var o=newHx(mgr);
o.s0=Math.max(1,Math.floor(num(x.s0,o.s0)));
o.r=arr(x.r).filter(function(s){return typeof s==='string';});
var R=o.r.length;
o.n=arr(x.n).filter(function(s){return typeof s==='string';});
o.t=arr(x.t).filter(function(i){return typeof i==='number'&&i>=0&&i<R;});
o.h=arr(x.h).filter(function(s){var e=typeof s==='string'?dec(s):null;return!!e&&e.si<R&&e.oi<R;}).slice(-LIM.h);
o.ss=arr(x.ss).filter(function(s){return isObj(s)&&typeof s.s==='number';}).slice(-LIM.ss);
o.ss.forEach(function(s){s.L=arr(s.L).filter(Array.isArray);s.S=arr(s.S).filter(Array.isArray);s.E=arr(s.E).filter(Array.isArray);});
if(isObj(x.cm))for(var k in x.cm)if(has(x.cm,k)&& +k<R)o.cm[k]=arr(x.cm[k]).filter(function(e){return Array.isArray(e)&&typeof e[0]==='number'&&typeof e[1]==='number';});
if(isObj(x.cb))for(var j in x.cb)if(has(x.cb,j)&& +j<R&&isObj(x.cb[j]))o.cb[j]=fixBook(x.cb[j]);
o.rc=arr(x.rc).filter(function(e){return recOk(e,R);}).slice(-LIM.rc);
if(isObj(x.pn)){
var inH={};
o.h.forEach(function(s){inH[String(s).split(',')[2]]=1;});
for(var q in x.pn)if(has(x.pn,q)&&inH[q]&&typeof x.pn[q]==='string')o.pn[q]=x.pn[q].slice(0,60);
}
return o;
}
function fixBook(b){
var o=newBook();
if(Array.isArray(b.r)&&b.r.length===5&&b.r.every(function(v){return typeof v==='number';}))o.r=b.r.slice();
['wr','wk','lr','lk'].forEach(function(k){o[k]=arr(b[k]).filter(Array.isArray).slice(0,LIM.big);});
if(isObj(b.p))for(var id in b.p)if(has(b.p,id)&&Array.isArray(b.p[id])&&b.p[id].length===2)o.p[id]=[num(b.p[id][0],0),num(b.p[id][1],0)];
return o;
}
function newBook(){return{r:[0,0,0,0,0],wr:[],wk:[],lr:[],lk:[],p:{}};}



function recOk(e,R){
return Array.isArray(e)&&e.length===12&&typeof e[0]==='number'&& /^(hs|bb|tt)$/.test(e[1])&& /^[cnp]$/.test(e[2])&&typeof e[3]==='number'&&e[3]>=0&&e[3]<R&&
typeof e[4]==='number'&&e[4]>=0&&e[4]<R&& !!FMT[e[5]]&&(e[6]===''||ID_OK.test(String(e[6])))&&typeof e[8]==='number'&&typeof e[9]==='number';
}

function addRecord(mgr,e){
if(!mgr|| !e|| !e.ref|| !e.oref)return false;
var H=of(mgr),row=[num(e.s,mgr.season),String(e.k),String(e.c),ri(H,e.ref),ri(H,e.oref),fmtChar(e.f,e.l),e.id?String(e.id):'',String(e.nm||'').slice(0,40),
num(e.a,0),num(e.b,0),Math.max(0,num(e.n,0)|0),String(e.cn||'').slice(0,60)];
if(!recOk(row,H.r.length))return false;
H.rc=arr(H.rc);
H.rc.push(row);
if(H.rc.length>LIM.rc)H.rc.splice(0,H.rc.length-LIM.rc);
return true;
}
var REC_WHAT={hs:'HIGHEST SCORE',bb:'BEST BOWLING',tt:'HIGHEST TOTAL'};
function recRow(H,e,cards){
var o=H.r[e[4]],ot=info(o)||{},me=info(H.r[e[3]])||{},k=e[1];
var scope=e[2]==='p'?String(e[11]||'THE COMPETITION').toUpperCase()+' RECORD':e[2]==='n'?'TEAM RECORD':'CLUB RECORD';
return{season:e[0],id:e[6]||null,name:k==='tt'?(me.name||H.r[e[3]]):e[7],short:e[7],kind:'record',rec:k,label:scope+' · '+REC_WHAT[k],
fig:k==='hs'?e[8]+(e[9]?'*':''):k==='bb'?e[8]+'/'+e[9]:e[8]+(e[9]<10?'/'+e[9]:''),
runs:k==='bb'?e[9]:e[8],wkts:k==='bb'?e[8]:null,balls:null,notOut:k==='hs'&& !!e[9],
ref:H.r[e[3]],oppRef:o,opp:ot.name||o,oppShort:ot.short||ot.name||o,fmt:e[5],format:FMT[e[5]],
match:e[10]?'m'+e[10]:null,card: !!(e[10]&&cards[e[10]])};
}

function of(mgr){
if(!isObj(mgr.hx)||mgr.hx.v!==1|| !Array.isArray(mgr.hx.r)|| !Array.isArray(mgr.hx.h))mgr.hx=fix(mgr.hx,mgr);
var H=mgr.hx;
track(H,'nat:'+mgr.nation);
arr(mgr.posts).forEach(function(p){if(p&&p.ref)track(H,p.ref);});
return H;
}

function ri(H,ref){
var c=H.__ri;
if(!c||c.n!==H.r.length){
c={n:H.r.length,m:{}};
H.r.forEach(function(r,i){c.m[r]=i;});
try{Object.defineProperty(H,'__ri',{value:c,enumerable:false,writable:true,configurable:true});}catch(e){H.__ri=c;}
}
if(has(c.m,ref))return c.m[ref];
H.r.push(ref);c.m[ref]=H.r.length-1;c.n=H.r.length;
return c.m[ref];
}
function find(H,ref){var i=H.r.indexOf(ref);return i;}
function ni(H,name){var i=H.n.indexOf(name);if(i<0){H.n.push(name);i=H.n.length-1;}return i;}
function track(H,ref){if(!info(ref))return;var i=ri(H,ref);if(H.t.indexOf(i)<0)H.t.push(i);}
function tracked(H,ref){var i=find(H,ref);return i>=0&&H.t.indexOf(i)>=0;}




function enc(e){return[e.s,e.k,e.id,e.f,e.x,e.si,e.oi,e.F,e.n||0].join(',');}
function dec(s){
var a=String(s).split(',');
if(a.length!==9|| !ID_OK.test(a[2])||'CcW'.indexOf(a[1])<0|| !FMT[a[7]])return null;
var e={s: +a[0],k:a[1],id:a[2],f: +a[3],x: +a[4],si: +a[5],oi: +a[6],F:a[7],n: +a[8]};
return isFinite(e.s)&&isFinite(e.f)&&isFinite(e.x)&&e.si>=0&&e.oi>=0&&e.n>=0?e:null;
}
function add(H,e,name){
if(!e.id|| !ID_OK.test(String(e.id)))return;
if(name&&typeof name==='string'){if(!isObj(H.pn))H.pn={};H.pn[e.id]=name.slice(0,60);}
H.h.push(enc(e));
if(H.h.length>LIM.h)H.h.splice(0,H.h.length-LIM.h);
}


function bookOf(H,si){return H.cb[si]||(H.cb[si]=newBook());}

function marginOf(res){
var m=res&&res.margin;
if(!m)return null;
if(m.runs!==undefined)return{k:'r',v:(m.innings?1000:0)+(m.runs|0),t:m.innings?'an innings and '+m.runs+' runs':m.runs+(m.runs===1?' run':' runs')};
if(m.wickets!==undefined)return{k:'w',v:(m.wickets|0)*1000+(m.balls|0),t:m.wickets+(m.wickets===1?' wicket':' wickets')};
return null;
}

function marginText(text){
var t=String(text||''),mi= /by an innings and (\d+) runs?/.exec(t),mr= /by (\d+) runs?/.exec(t),mw= /by (\d+) wickets?/.exec(t);
if(mi)return{k:'r',v:1000+(+mi[1]),t:'an innings and '+mi[1]+' runs'};
if(mr)return{k:'r',v: +mr[1],t:mr[1]+(+mr[1]===1?' run':' runs')};
if(mw)return{k:'w',v:(+mw[1])*1000,t:mw[1]+(+mw[1]===1?' wicket':' wickets')};
return null;
}
function offer(L,e){
var i=L.length;
while(i>0&&e[0]>L[i-1][0])i--;
if(i>=LIM.big)return;
L.splice(i,0,e);
if(L.length>LIM.big)L.length=LIM.big;
}

function bookResult(H,si,oi,s,F,won,lost,drawn,mg,n){
var B=bookOf(H,si);
B.r[0]++;B.r[won?1:lost?2:drawn?3:4]++;
if(mg&&(won||lost))offer(B[(won?'w':'l')+(mg.k==='r'?'r':'k')],[mg.v,s,oi,F,n|0,mg.t]);
}



function onMatch(mgr,mm,fm,side,fx,bk){
var FM=TC.FullMatch;
if(!fm|| !FM|| !fm.result)return;
var H=of(mgr),s=mgr.season,opp=side==='A'?'B':'A',sc=FM.scorecard(fm);
var ref=fm.teams[side].ref,oref=fm.teams[opp].ref;
if(!ref|| !oref)return;
var F=fmtChar(fx&&fx.f||fm.format,fx&&fx.l),n=bk&&bk.id?parseInt(String(bk.id).replace(/^m/,''),10)||0:0;
(sc.innings||[]).forEach(function(inn){
if(!inn)return;
var bs=inn.battingSide,br=fm.teams[bs].ref,wr=fm.teams[bs==='A'?'B':'A'].ref,bi=ri(H,br),wi=ri(H,wr);
arr(inn.batting).forEach(function(x){if(x.id&&x.runs>=100)add(H,{s:s,k:x.notOut?'c':'C',id:x.id,f:x.runs,x:x.balls|0,si:bi,oi:wi,F:F,n:n},x.name);});
arr(inn.bowling).forEach(function(x){if(x.id&&x.wickets>=5)add(H,{s:s,k:'W',id:x.id,f:x.wickets,x:x.runs|0,si:wi,oi:bi,F:F,n:n},x.name);});
});
var res=fm.result,mg=marginOf(res),wA=res.winner===side,wB= !!res.winner&& !wA,d= !!res.drawn,sa=ri(H,ref),sb=ri(H,oref);
if(tracked(H,ref))bookResult(H,sa,sb,s,F,wA,wB,d,mg,n);
if(tracked(H,oref))bookResult(H,sb,sa,s,F,wB,wA,d,mg,n);
}



function onBg(mgr,fx,r){
if(!fx|| !r|| !fx.a|| !fx.b)return;
var H=of(mgr);
var ta=tracked(H,fx.a),tb=tracked(H,fx.b);
if(!ta&& !tb)return;
var s=mgr.season,F=fmtChar(fx.f,fx.l),ai=ri(H,fx.a),bi=ri(H,fx.b),sc=arr(r.scores),lines=arr(r.lines);
var inn=0,sawBowl=false,mine={};
arr(mgr.posts).forEach(function(p){mine[p.ref]=1;});
lines.forEach(function(l){
if(!Array.isArray(l)||l.length<13)return;
var bat= !!l[12];
if(bat&&sawBowl){inn++;sawBowl=false;}
if(!bat)sawBowl=true;
var S=sc[inn];
if(!S||(S.side!==fx.a&&S.side!==fx.b))return;
var batI=S.side===fx.a?ai:bi,bowlI=batI===ai?bi:ai,own=bat?batI:bowlI,oth=own===ai?bi:ai;
var ownRef=own===ai?fx.a:fx.b;
if(bat&&l[3]>=100)add(H,{s:s,k:l[5]?'C':'c',id:String(l[0]),f:l[3]|0,x:l[4]|0,si:own,oi:oth,F:F,n:0},l[1]);
if(!bat&&l[8]>=5)add(H,{s:s,k:'W',id:String(l[0]),f:l[8]|0,x:l[10]|0,si:own,oi:oth,F:F,n:0},l[1]);

if(tracked(H,ownRef)&&kindOf(ownRef)!=='national'&& !mine[ownRef]&&(l[3]>0||l[8]>0)){
var B=bookOf(H,own),P=B.p[l[0]]||(B.p[l[0]]=[0,0]);
P[0]+=l[3]|0;P[1]+=l[8]|0;
}
});
var won=r.winner===fx.a,lost=r.winner===fx.b,d= !!r.drawn&& !r.winner,mg=marginText(r.text);
if(ta&& !mine[fx.a])bookResult(H,ai,bi,s,F,won,lost,d,mg,0);
if(tb&& !mine[fx.b])bookResult(H,bi,ai,s,F,lost,won,d,mg,0);
}

function onSeason(mgr,out){
var H=of(mgr),cur=mgr.cur,s=mgr.season,Mo=M();
if(!cur|| !isObj(cur.comps)|| !Mo)return;
if(H.ss.some(function(x){return x.s===s;}))return;
var row={s:s,L:[],S:[],E:[]},seen={};
var see=function(ref){if(ref)seen[ref]=1;return ref?ri(H,ref): -1;};
Object.keys(cur.comps).forEach(function(k){
var c=cur.comps[k];
if(!isObj(c))return;
if(c.type==='league'&&isObj(c.table)){
var st=[];
try{st=Mo._standings(c);}catch(e){st=[];}
row.L.push([k,String(c.compId||k),c.div|0,st.map(function(x){return see(x.ref);}),c.champion?see(c.champion): -1,c.runnerUp?see(c.runnerUp): -1,fmtChar(c.format,c.compId==='fc'?'domestic':null)]);
}else if(c.type==='series'&&c.opp){
var sm=c.summary||{us:0,them:0,drawn:0};
row.S.push([k,String(c.compId||k),see('nat:'+mgr.nation),see('nat:'+c.opp),sm.us|0,sm.them|0,sm.drawn|0,fmtChar(c.format,'international')]);
}else if(c.type==='event'&&c.t){
row.E.push([k,String(c.t.id||c.compId||k),c.champion?see(c.champion): -1,c.t.runnerUp?see(c.t.runnerUp): -1,arr(c.t.teams).map(see),String(c.t.name||''),fmtChar(c.t.format||c.format,'international')]);
}
});
H.ss.push(row);
if(H.ss.length>LIM.ss)H.ss.splice(0,H.ss.length-LIM.ss);

var his={};
arr(out&&out.posts).forEach(function(p){if(p&&p.ref)his[p.ref]=1;});
arr(mgr.posts).forEach(function(p){his[p.ref]=1;});
var co=mgr.market&&isObj(mgr.market.coaches)?mgr.market.coaches:{};
Object.keys(seen).forEach(function(ref){
var who=his[ref]? -1:co[ref]&&co[ref].name?ni(H,String(co[ref].name)):null;
if(who===null)return;
var si=ri(H,ref),L=H.cm[si]||(H.cm[si]=[]),last=L[L.length-1];
if(!last||last[1]!==who){L.push([s,who]);if(L.length>LIM.cm)L.splice(0,L.length-LIM.cm);}
else last[2]=s;
});

Object.keys(H.cb).forEach(function(si){
var P=H.cb[si].p,ids=Object.keys(P);
if(ids.length<=LIM.p)return;
ids.sort(function(a,b){return(P[b][0]+20*P[b][1])-(P[a][0]+20*P[a][1])||(a<b? -1:1);});
ids.slice(LIM.p).forEach(function(id){delete P[id];});
});
}

function keepCard(fm){
var FM=TC.FullMatch;
if(!fm|| !FM)return false;
var sc=null;
try{sc=FM.scorecard(fm);}catch(e){return false;}
return arr(sc&&sc.innings).some(function(inn){
return!!inn&&(arr(inn.batting).some(function(x){return x.runs>=100;})||arr(inn.bowling).some(function(x){return x.wickets>=5;}));
});
}


function team(ref){
var t=info(ref)||{};
return{ref:ref,team:t.name||ref,short:t.short||t.name||ref,code:t.code||'',kind:kindOf(ref),kit:t.kit||{},nation:t.nation||null,level:t.level||null};
}
function cardsOf(mgr){var B=mgr.book,o={};arr(B&&B.cards).forEach(function(n){o[n]=1;});return o;}


function nameOf(id,H){
var v=pv(id);
if(v)return{name:v.name,short:v.short||v.name};
var n=H&&isObj(H.pn)&&typeof H.pn[id]==='string'?H.pn[id]:null;
if(!n&&H)arr(H.rc).forEach(function(q){if(!n&&String(q[6])===String(id)&&typeof q[7]==='string'&&q[7])n=q[7];});
n=n||'A former player';
return{name:n,short:n};
}
function rowOf(H,e,cards){
var nm=nameOf(e.id,H),o=H.r[e.oi],ot=info(o)||{};
var hundred=e.k!=='W';
return{season:e.s,id:e.id,name:nm.name,short:nm.short,kind:hundred?'hundred':'five',
fig:hundred?e.f+(e.k==='c'?'*':''):e.f+'/'+e.x,runs:hundred?e.f:e.x,wkts:hundred?null:e.f,balls:hundred?e.x:null,notOut:e.k==='c',
ref:H.r[e.si],oppRef:o,opp:ot.name||o,oppShort:ot.short||ot.name||o,fmt:e.F,format:FMT[e.F],
match:e.n?'m'+e.n:null,card: !!(e.n&&cards[e.n])};
}

function board(mgr,ref){
var H=of(mgr),si=find(H,ref),cards=cardsOf(mgr),t=team(ref);
var out={ref:ref,team:t.team,short:t.short,kind:t.kind,kit:t.kit,nation:t.nation,level:t.level,tracked:tracked(H,ref),
'for':{hundreds:[],fives:[],records:[]},against:{hundreds:[],fives:[],records:[]},n:0};
if(si<0)return out;

for(var j=arr(H.rc).length-1;j>=0;j--){
var q=H.rc[j];
if(q[3]===si)out['for'].records.push(recRow(H,q,cards));
else if(q[4]===si&&q[2]==='p')out.against.records.push(recRow(H,q,cards));
else continue;
out.n++;
}
for(var i=H.h.length-1;i>=0;i--){
var e=dec(H.h[i]);
if(!e||(e.si!==si&&e.oi!==si))continue;
var r=rowOf(H,e,cards),g=e.si===si?out['for']:out.against;
(e.k==='W'?g.fives:g.hundreds).push(r);
out.n++;
}

var by=function(a,b){return b.season-a.season||(a.kind==='five'?(b.wkts-a.wkts||a.runs-b.runs):(b.runs-a.runs));};
['for','against'].forEach(function(k){out[k].hundreds.sort(by);out[k].fives.sort(by);});
return out;
}
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
var COMP={nt20:'T20 Championship',fc:'First-Class Championship',tpl:'Premier T20 League',t20i:'T20I series',odi:'ODI series',test:'Test series'};
var COMP_SHORT={nt20:'T20',fc:'4-DAY',tpl:'TPL',t20i:'T20I SERIES',odi:'ODI SERIES',test:'TEST SERIES'};
function compName(cid,div,evName){
var C=PD().COMPETITIONS&&PD().COMPETITIONS[cid];
var n=evName||COMP[cid]||(C&&C.name)||String(cid||'').toUpperCase();
return n+(div?', Division '+div:'');
}
function compShort(cid,div,evName){return(evName?String(evName).toUpperCase():COMP_SHORT[cid]||(cid==='spl'&&PD().COMPETITIONS&&PD().COMPETITIONS.spl?PD().COMPETITIONS.spl.short:null)||String(cid||'').toUpperCase())+(div?' D'+div:'');}

function coachIn(mgr,H,si,s){
var L=H.cm[si],at=null;
arr(L).forEach(function(e){if(e[0]<=s)at=e;});
if(!at)return null;
return at[1]<0?{name:mgr.name,you:true}:{name:H.n[at[1]]||'',you:false};
}

function history(mgr,ref){
var H=of(mgr),si=find(H,ref),t=team(ref),Mo=M(),L=mgr.legacy&&isObj(mgr.legacy)?mgr.legacy:null;
var lb=L&&isObj(L.sides)?L.sides[ref]:null,now=arr(mgr.posts).some(function(p){return p.ref===ref;});
var out={ref:ref,team:t.team,short:t.short,code:t.code,kind:t.kind,kit:t.kit,nation:t.nation,level:t.level,tracked:tracked(H,ref),now:now,managed: !!lb||now,
seasons:[],trophies:[],managers:[],record:null,under:null,bat:[],bowl:[],leaders:null,wins:[],losses:[],board:{n:0,hundreds:0,fives:0}};
var bySeason={},rowAt=function(s){return bySeason[s]||(bySeason[s]={season:s,finishes:[],coach:null});};

H.ss.forEach(function(S){
if(si<0)return;
S.L.forEach(function(l){
var pos=arr(l[3]).indexOf(si);
if(pos<0)return;
var champ=l[4]===si,ru=l[5]===si;
rowAt(S.s).finishes.push({comp:compShort(l[1],l[2]),name:compName(l[1],l[2]),text:champ?'CHAMPIONS':ru?'RUNNERS-UP':ordinal(pos+1).toUpperCase()+' OF '+l[3].length,champion:champ,final:champ||ru});
if(champ)out.trophies.push({season:S.s,name:compName(l[1],l[2])});
});
S.S.forEach(function(x){
if(x[2]!==si&&x[3]!==si)return;
var us=x[2]===si,w=us?x[4]:x[5],l2=us?x[5]:x[4],other=H.r[us?x[3]:x[2]],ot=info(other)||{};
rowAt(S.s).finishes.push({comp:compShort(x[1])+' V '+String(ot.short||ot.name||other).toUpperCase(),name:compName(x[1])+' v '+(ot.name||other),
text:(w>l2?'WON ':w<l2?'LOST ':'LEVEL ')+Math.max(w,l2)+'-'+Math.min(w,l2)+(x[6]?' ('+x[6]+' DRAWN)':''),champion:false,final:false});
});
S.E.forEach(function(x){
if(arr(x[4]).indexOf(si)<0)return;
var champ=x[2]===si,ru=x[3]===si;
rowAt(S.s).finishes.push({comp:compShort(x[1],0,x[5]),name:x[5]||compName(x[1]),text:champ?'CHAMPIONS':ru?'RUNNERS-UP':'OUT',champion:champ,final:champ||ru});
if(champ)out.trophies.push({season:S.s,name:x[5]||compName(x[1])});
});
var c=coachIn(mgr,H,si,S.s);
if(c&&bySeason[S.s])bySeason[S.s].coach=c;
});

if(L)arr(L.seasons).forEach(function(x){
if(bySeason[x.s]||x.s>=H.s0)return;
arr(x.jobs).forEach(function(j){
if(j.ref!==ref)return;
var R=rowAt(x.s);
R.coach={name:mgr.name,you:true};
arr(j.finishes).forEach(function(f){var parts=String(f).split(' · ');R.finishes.push({comp:String(parts[1]||'').toUpperCase(),name:parts[1]||'',text:String(parts[0]||'').toUpperCase(),champion: /^champions/i.test(f),final: /^(champions|runners-up)/i.test(f)});});
});
});
arr(mgr.trophies).forEach(function(x){
if(x.team!==ref)return;
if(out.trophies.some(function(y){return y.season===x.season&&(y.name===x.name||String(x.name).indexOf(y.name)>=0||String(y.name).indexOf(x.name)>=0);}))return;
out.trophies.push({season:x.season,name:x.name});
});
out.trophies.sort(function(a,b){return b.season-a.season||(a.name<b.name? -1:1);});
out.seasons=Object.keys(bySeason).map(function(k){return bySeason[k];}).filter(function(r){return r.finishes.length||r.coach;}).sort(function(a,b){return b.season-a.season;});

var spells=[];
out.seasons.slice().reverse().forEach(function(r){
if(!r.coach)return;
var last=spells[spells.length-1];
if(last&&last.name===r.coach.name&&last.you===r.coach.you&&last.to===r.season-1)last.to=r.season;
else spells.push({name:r.coach.name,you:r.coach.you,from:r.season,to:r.season});
});
if(now&& !spells.some(function(x){return x.you&&x.to>=mgr.season;})){
var lastS=spells[spells.length-1];
if(lastS&&lastS.you&&lastS.to===mgr.season-1)lastS.to=mgr.season;else spells.push({name:mgr.name,you:true,from:mgr.season,to:mgr.season});
}else if(si>=0&& !now&&mgr.cur&& !mgr.cur.ended){

var co=mgr.market&&mgr.market.coaches?mgr.market.coaches[ref]:null,ls=spells[spells.length-1];
if(co&&co.name){if(ls&& !ls.you&&ls.name===co.name&&ls.to>=mgr.season-1)ls.to=mgr.season;else if(!ls||ls.to<mgr.season)spells.push({name:co.name,you:false,from:mgr.season,to:mgr.season});}
}
spells.forEach(function(x){x.seasons=x.to-x.from+1;});
out.managers=spells.reverse();

var B=si>=0?H.cb[si]:null,cards=cardsOf(mgr);
if(B&&B.r[0])out.record={m:B.r[0],w:B.r[1],l:B.r[2],d:B.r[3],t:B.r[4]};
if(lb&&lb.m)out.under={m:lb.m,w:lb.w,l:lb.l,d:lb.d,t:lb.t};
var big=function(list,won){
return list.map(function(e){var o=H.r[e[2]],ot=info(o)||{};return{text:(won?'WON BY ':'LOST BY ')+String(e[5]).toUpperCase(),value:e[0],season:e[1],oppRef:o,opp:ot.name||o,oppShort:ot.short||ot.name||o,format:FMT[e[3]],fmt:e[3],match:e[4]?'m'+e[4]:null,card: !!(e[4]&&cards[e[4]])};});
};
if(B){out.wins=big(B.wr,true).concat(big(B.wk,true));out.losses=big(B.lr,false).concat(big(B.lk,false));}

var BK=mgr.book&&isObj(mgr.book.sides)?mgr.book.sides[ref]:null;
if(BK&&isObj(BK.f)){
var seenN={};
out.wins.concat(out.losses).forEach(function(x){if(x.match)seenN[x.match]=1;});
Object.keys(BK.f).forEach(function(f){
[['winR',true],['winW',true],['lossR',false],['lossW',false]].forEach(function(q){
arr(BK.f[f][q[0]]).slice(0,LIM.big).forEach(function(e){
if(!Array.isArray(e)||seenN['m'+e[1]])return;
seenN['m'+e[1]]=1;
var o=e[3],ot=info(o)||{},rk= /R$/.test(q[0]);
var val=rk?e[0]:e[0];
var tx=String(e[6]||'').replace(/\s*\(.*\)$/,'');
(q[1]?out.wins:out.losses).push({text:(q[1]?'WON BY ':'LOST BY ')+tx.toUpperCase(),value:val,season:e[2],oppRef:o,opp:ot.name||o,oppShort:ot.short||ot.name||o,
format:f==='TEST'?(t.kind==='national'?'TEST':'4-DAY'):f,fmt:null,match:'m'+e[1],card: !!cards[e[1]]});
});
});
});
}
var bigSort=function(a,b){var ka= /WICKET/.test(a.text)?1:0,kb= /WICKET/.test(b.text)?1:0;return ka-kb||b.value-a.value||b.season-a.season;};
out.wins.sort(bigSort);out.losses.sort(bigSort);
out.wins=out.wins.slice(0,LIM.top);out.losses=out.losses.slice(0,LIM.top);

var lead=leaders(mgr,H,ref,si,lb);
out.bat=lead.bat;out.bowl=lead.bowl;out.leaders=lead.from;
var bd=board(mgr,ref);
out.board={n:bd.n,hundreds:bd['for'].hundreds.length,fives:bd['for'].fives.length,against:bd.against.hundreds.length+bd.against.fives.length};
return out;
}
function leaders(mgr,H,ref,si,lb){
var W=Wd(),out={bat:[],bowl:[],from:null};
if(kindOf(ref)==='national'&&W&&typeof W.list==='function'&&typeof W.stats==='function'){
var code=String(ref).split(':')[1],rows=[];
try{rows=W.list({nation:code,status:'all',limit:5000}).rows.filter(function(r){return r.caps>0;});}catch(e){rows=[];}
var tot=rows.map(function(r){
var t={id:r.id,name:r.name,short:r.short,retired:r.status==='retired',runs:0,wkts:0,m:0};
['Test','ODI','T20I'].forEach(function(f){var s=null;try{s=W.stats(r.id,f);}catch(e){s=null;}if(s){t.runs+=s.runs|0;t.wkts+=s.wkts|0;t.m+=s.m|0;}});
return t;
});
out.bat=tot.filter(function(x){return x.runs>0;}).sort(function(a,b){return b.runs-a.runs||(a.id<b.id? -1:1);}).slice(0,LIM.top);
out.bowl=tot.filter(function(x){return x.wkts>0;}).sort(function(a,b){return b.wkts-a.wkts||(a.id<b.id? -1:1);}).slice(0,LIM.top);
out.from='world';
return out;
}
var R={},Wk={},B=si>=0?H.cb[si]:null;
if(lb){
Object.keys(lb.bat||{}).forEach(function(id){R[id]=(R[id]||0)+num(lb.bat[id][0],0);});
Object.keys(lb.bowl||{}).forEach(function(id){Wk[id]=(Wk[id]||0)+num(lb.bowl[id][0],0);});
}
if(B)Object.keys(B.p).forEach(function(id){R[id]=(R[id]||0)+B.p[id][0];Wk[id]=(Wk[id]||0)+B.p[id][1];});
var mk=function(map,k){
return Object.keys(map).filter(function(id){return map[id]>0;}).sort(function(a,b){return map[b]-map[a]||(a<b? -1:1);}).slice(0,LIM.top).map(function(id){
var v=pv(id),o={id:id,name:v?v.name:id,short:v?v.short:id,retired: !v||v.status==='retired'};
o[k]=map[id];
return o;
});
};
out.bat=mk(R,'runs');out.bowl=mk(Wk,'wkts');
out.from=out.bat.length||out.bowl.length?'book':null;


var fk={domestic:'FC',club:'T10'}[kindOf(ref)];
if(!out.from&&fk&&W&&typeof W.list==='function'&&typeof W.stats==='function'){
var men=[];
try{men=W.list({status:'all',limit:30000}).rows.filter(function(r){return r.team===ref&& !r.you;});}catch(e){men=[];}
var all=men.map(function(r){var s=null;try{s=W.stats(r.id,fk);}catch(e){s=null;}return{id:r.id,name:r.name,short:r.short,retired:r.status==='retired',runs:s?s.runs|0:0,wkts:s?s.wkts|0:0};});
out.bat=all.filter(function(x){return x.runs>0;}).sort(function(a,b){return b.runs-a.runs||(a.id<b.id? -1:1);}).slice(0,LIM.top);
out.bowl=all.filter(function(x){return x.wkts>0;}).sort(function(a,b){return b.wkts-a.wkts||(a.id<b.id? -1:1);}).slice(0,LIM.top);
out.from=out.bat.length||out.bowl.length?(fk==='FC'?'world-fc':'world-t10'):null;
}
return out;
}

function sides(mgr){
var H=of(mgr),set={},L=mgr.legacy&&isObj(mgr.legacy)?mgr.legacy.sides:null;
var put=function(ref){if(ref&&info(ref))set[ref]=1;};
H.r.forEach(put);
if(mgr.cur&&isObj(mgr.cur.comps))Object.keys(mgr.cur.comps).forEach(function(k){
var c=mgr.cur.comps[k];
if(c&&c.type==='league')arr(c.teams).forEach(put);
else if(c&&c.type==='series'&&c.opp){put('nat:'+mgr.nation);put('nat:'+c.opp);}
else if(c&&c.type==='event'&&c.t)arr(c.t.teams).forEach(put);
});
if(isObj(L))Object.keys(L).forEach(put);
arr(mgr.posts).forEach(function(p){put(p.ref);});
var now={},ever={};
arr(mgr.posts).forEach(function(p){now[p.ref]=1;});
if(isObj(L))Object.keys(L).forEach(function(r){ever[r]=1;});
var counts={};
H.h.forEach(function(s){var e=dec(s);if(e)counts[H.r[e.si]]=(counts[H.r[e.si]]||0)+1;});
var ORDER={club:3,domestic:1,franchise:2,national:4};
return Object.keys(set).map(function(ref){
var t=team(ref);
return{ref:ref,team:t.team,short:t.short,code:t.code,kind:t.kind,kit:t.kit,nation:t.nation,now: !!now[ref],managed: !!now[ref]|| !!ever[ref],home:ref==='nat:'+mgr.nation,boardN:counts[ref]||0};
}).sort(function(a,b){
var ra=a.now?0:a.managed?1:a.home?2:3,rb=b.now?0:b.managed?1:b.home?2:3;
return ra-rb||(ORDER[a.kind]||9)-(ORDER[b.kind]||9)||(a.team<b.team? -1:1);
});
}


var VERDICT={keep:'KEPT ON',extend:'EXTENDED',warning:'WARNED',sacked:'SACKED'};


function story(mgr){
var Mo=M(),rv=mgr&&mgr.review;
if(!Mo|| !rv|| !Array.isArray(rv.posts)|| !rv.posts.length)return null;
var rank={club:0,domestic:1,franchise:2,national:3},row=rv.posts.slice().sort(function(a,b){return(rank[a.kind]||0)-(rank[b.kind]||0);})[0];
var ref=row.ref,t=team(ref),H=of(mgr),s=rv.season,si=find(H,ref);
var cups=arr(mgr.trophies).filter(function(x){return x.season===s&&x.team===ref;}).map(function(x){return x.name;});
var fins=arr(row.finishes),top=fins.slice().sort(function(a,b){return(b.champion?2:b.final?1:0)-(a.champion?2:a.final?1:0)||num(a.pos,99)-num(b.pos,99);})[0]||null;
var finish=cups.length?{word:'CHAMPIONS',line:String(cups[0]).toUpperCase(),raw:'champions ('+cups[0]+')',trophy:true}
:top?{word:String(top.text||'').toUpperCase(),line:String(top.name||'').toUpperCase(),raw:String(top.text||'').toLowerCase()+(top.name?' ('+top.name+')':''),trophy:false}:{word:'A SEASON',line:'',raw:'a season',trophy:false};
if(row.moved==='up'&& !cups.length)finish={word:'PROMOTED',line:'TO DIVISION 1',raw:'promoted to Division 1',trophy:false};

var sv=null;
try{sv=Mo.legacy.season(mgr,ref);}catch(e){sv=null;}
var b0=sv&&sv.bat[0],w0=sv&&sv.bowl[0],best=null;
if(b0||w0){
var bv=b0?b0.runs:0,wv=w0?w0.wkts*(t.kind==='national'||row.kind==='domestic'?22:25):0;
best=bv>=wv&&b0?{id:b0.id,name:b0.name,short:b0.short,fig:String(b0.runs),unit:'RUNS',line:b0.inns+' INNINGS · AVERAGE '+(b0.avg===null?'\u2013':b0.avg)+(b0.hs?' · BEST '+b0.hs:'')}
:{id:w0.id,name:w0.name,short:w0.short,fig:String(w0.wkts),unit:'WICKETS',line:'AVERAGE '+(w0.avg===null?'\u2013':w0.avg)+' · ECONOMY '+(w0.econ===null?'\u2013':w0.econ)+' · BEST '+w0.best};
}

var moment=null,BK=mgr.book&&mgr.book.cur&&mgr.book.cur.s===s?arr(mgr.book.cur.rows):[];
var fin=BK.filter(function(x){return x[2]===ref&&x[5]==='final'&&x[7]==='W';})[0];
if(fin){var fo=info(fin[3])||{};moment={kicker:'THE FINAL',text:String(fin[8]||'won').toUpperCase()+' V '+String(fo.short||fo.name||fin[3]).toUpperCase(),raw:'The final '+String(fin[8]||'won')+' v '+(fo.name||fin[3])};}
if(!moment&&si>=0){
var bestE=null;
H.h.forEach(function(str){
var e=dec(str);
if(!e||e.s!==s||e.si!==si)return;
var v=e.k==='W'?100+e.f*20-e.x/10:e.f;
if(!bestE||v>bestE.v)bestE={v:v,e:e};
});
if(bestE){
var r=rowOf(H,bestE.e,{});
moment={kicker:r.kind==='five'?'FIVE FOR':'A HUNDRED',text:String(r.short).toUpperCase()+' '+r.fig+' V '+String(r.oppShort).toUpperCase(),raw:r.name+' '+r.fig+' v '+r.opp,id:r.id};
}
}
if(!moment){
var bw=null;
BK.forEach(function(x){if(x[2]!==ref||x[7]!=='W')return;var mt=String(x[8]||''),m1= /by (\d+) runs?/.exec(mt),m2= /by (\d+) wickets?/.exec(mt),v=m1? +m1[1]:m2? +m2[1]*12:0;if(!bw||v>bw.v)bw={v:v,x:x};});
if(bw){var bo=info(bw.x[3])||{};moment={kicker:'THE BIGGEST WIN',text:String(bw.x[8]||'won').toUpperCase()+' V '+String(bo.short||bo.name||bw.x[3]).toUpperCase(),raw:'The biggest win: '+String(bw.x[8]||'won')+' v '+(bo.name||bw.x[3])};}
}
var rec=row.record||{},v=row.verdict||'keep';
return{season:s,ref:ref,team:t.team,short:t.short,code:t.code,kind:row.kind,kit:t.kit,nation:t.nation,level:t.level,coach:mgr.name,
finish:finish,trophies:cups,best:best,moment:moment,
record:{w:num(rec.w,0),l:num(rec.l,0),d:num(rec.d,0),t:num(rec.t,0)},
verdict:{id:v,word:VERDICT[v]||String(v).toUpperCase(),line:row.statement||''}};
}

TC.ManagerHistory={
of:of,fix:fix,board:board,history:history,sides:sides,story:story,
match:function(mgr,mm,fm,side,fx,bk){return onMatch(mgr,mm,fm,side,fx,bk);},
bg:function(mgr,fx,r){return onBg(mgr,fx,r);},
season:function(mgr,out){return onSeason(mgr,out);},
keepCard:keepCard,
addRecord:addRecord,
size:function(mgr){return mgr&&mgr.hx?JSON.stringify(mgr.hx).length:0;},
tracked:function(mgr,ref){return tracked(of(mgr),ref);},
FMT:FMT,LIM:LIM,_dec:dec,_enc:enc,_marginText:marginText
};
})(typeof window!=='undefined'?window:globalThis);
