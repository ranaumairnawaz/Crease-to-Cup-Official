































































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var DB_NAME='tonk-saves',DB_VERSION=1,STORE='kv',MARKER='tonk.saves.v1';
var NS='tonk.fb.v1:',NS_META='tonk.fb.v1',REC='tonk.recover.v1.';





var MGR= /^tonk\.mgr\.v1(\.|$)/;

var COINS= /^tonk\.coins\.v1$/;


var KEPT= /^tonk\.forever\.v1$/;




var ACH= /^tonk\.ach\.v1$/;
var EAGER=[/^tonk\.world\.v1(\.|$)/,/^tonk\.pro\.v1(\.|$)/,/^tonk\.modes\.(v1|cup\.v1|pnp\.v1|make\.v1|bak)(\.|$)/,/^tonk\.scenarios\.(v1|bak)(\.|$)/,/^tonk\.recover\.v1\./,/^tonk\.store\.v1$/,ACH,MGR,KEPT,COINS];






var LAZY=[/^tonk\.resume\.v1$/,/^tonk\.pro\.live\.v1(\.s\d+)?$/,/^tonk\.mgr\.live\.v1(\.s\d+)?$/,/^tonk\.modes\.qpm\.v1$/];

var PROBE=(function(){
var out=[],i,j,sx=['','.s2','.s3'],px=['','.bak','.bak.s','.bak.p','.meta','.corrupt'];
for(i=0;i<sx.length;i++){
out.push('tonk.world.v1'+sx[i],'tonk.world.v1'+sx[i]+'.bak','tonk.pro.live.v1'+sx[i],'tonk.mgr.live.v1'+sx[i]);
for(j=0;j<px.length;j++)out.push('tonk.pro.v1'+sx[i]+px[j]);
out.push('tonk.mgr.v1'+sx[i],'tonk.mgr.v1'+sx[i]+'.bak','tonk.mgr.v1'+sx[i]+'.bak.s','tonk.mgr.v1'+sx[i]+'.corrupt','tonk.world.v1.m'+(i+1));
}
out=out.concat(['tonk.modes.v1','tonk.modes.cup.v1','tonk.modes.pnp.v1','tonk.modes.make.v1','tonk.modes.bak','tonk.modes.bak.cup','tonk.modes.bak.make','tonk.scenarios.v1','tonk.scenarios.bak','tonk.resume.v1']);
return out.concat(out.map(function(k){return NS+k;}),[NS_META]);
})();


var SLOT_RE=[
{re: /^tonk\.pro\.v1(?:\.s([23])(?=\.|$))?((?:\..*)?)$/,base:'tonk.pro.v1'},
{re: /^tonk\.pro\.live\.v1(?:\.s([23]))?()$/,base:'tonk.pro.live.v1'},
{re: /^tonk\.world\.v1(?:\.s([23])(?=\.|$))?((?:\..*)?)$/,base:'tonk.world.v1'}
];
var SLOT_TAILS=[['tonk.pro.v1',''],['tonk.pro.v1','.bak'],['tonk.pro.v1','.corrupt'],['tonk.pro.v1','.bak.s'],['tonk.pro.v1','.bak.p'],
['tonk.pro.v1','.meta'],['tonk.pro.live.v1',''],['tonk.world.v1',''],['tonk.world.v1','.bak']];
function slotOf(k){
for(var i=0;i<SLOT_RE.length;i++){var m=SLOT_RE[i].re.exec(k);if(m)return{n:m[1]?Number(m[1]):1,base:SLOT_RE[i].base,tail:m[2]||''};}
return null;
}
function slotKey(base,n,tail){return base+(n>1?'.s'+n:'')+(tail||'');}
function slotMain(n){return slotKey('tonk.pro.v1',n,'');}
function slotKeys(n){var out=[];for(var i=0;i<SLOT_TAILS.length;i++)out.push(slotKey(SLOT_TAILS[i][0],n,SLOT_TAILS[i][1]));return out;}
function remap(k,to){var s=slotOf(k);return s?slotKey(s.base,to,s.tail):k;}

var SHED=[/\.corrupt$/,/^tonk\.world\.v1(\.s[23])?\.bak$/,/\.bak\.p$/,/\.bak\.s$/,/^tonk\.(modes|scenarios)\.bak/];

function matches(list,k){for(var i=0;i<list.length;i++)if(list[i].test(k))return true;return false;}
function isEager(k){return typeof k==='string'&&matches(EAGER,k);}
function isLazy(k){return typeof k==='string'&& !isEager(k)&&matches(LAZY,k);}
function isManaged(k){return isEager(k)||isLazy(k);}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function num(v,d){return typeof v==='number'&&isFinite(v)&&v>=0?v:d;}
function errName(e){try{return e?String(e.name||e.message||e):'';}catch(x){return'error';}}
function quiet(ev){try{if(ev&&ev.preventDefault)ev.preventDefault();if(ev&&ev.stopPropagation)ev.stopPropagation();}catch(e){}}
function idbOf(){try{return root.indexedDB||null;}catch(e){return null;}}
function parseObj(s){if(typeof s!=='string')return null;try{var o=JSON.parse(s);return o&&typeof o==='object'?o:null;}catch(e){return null;}}









var PACK='\u0001TZ1',P_MIN=4,P_WIN=32768,P_MAXL=8195,P_HB=15,P_CHAIN=12;
function fnv(s){
var h=0x811c9dc5;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h+(h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24))>>>0;}
return h&0x3fffffff;
}
function isPacked(raw){return typeof raw==='string'&&raw.lastIndexOf(PACK,0)===0;}
function pack(s){
s=String(s);
var n=s.length,cap=1024+(n>>1),out=new Uint16Array(cap),o=0;
var HS=1<<P_HB,head=new Int32Array(HS);
var PB=1;
while(PB<P_WIN&&PB<n)PB<<=1;
var prev=new Int32Array(PB),PM=PB-1;
function grow(need){
if(o+need<=cap)return;
while(o+need>cap)cap*=2;
var nb=new Uint16Array(cap);nb.set(out.subarray(0,o));out=nb;
}
function hashAt(j){
return((s.charCodeAt(j)*2654435761)^(s.charCodeAt(j+1)*40503)^(s.charCodeAt(j+2)<<7)^s.charCodeAt(j+3))&(HS-1);
}
function lits(from,end){
var j=from,a,r,len,q,c;
while(j<end){
a=j;
while(a<end&&a-j<8192&&s.charCodeAt(a)<128)a++;
if(a-j>=2||(a>j&&a===end)){
len=a-j;
grow(1+((len+1)>>1));
out[o++]=0x2000|(len-1);
for(q=0;q<len;q+=2)out[o++]=(s.charCodeAt(j+q)<<7)|(q+1<len?s.charCodeAt(j+q+1):0);
j=a;
continue;
}
r=j;
while(r<end&&r-j<8192&& !(s.charCodeAt(r)<128&&r+1<end&&s.charCodeAt(r+1)<128))r++;
if(r===j)r=j+1;
len=r-j;
grow(1+len*3);
out[o++]=len-1;
for(q=0;q<len;q++){
c=s.charCodeAt(j+q);
if(c<0x7fff)out[o++]=c;
else{out[o++]=0x7fff;out[o++]=c>>>8;out[o++]=c&0xff;}
}
j=r;
}
}
var sum=fnv(s);
grow(4);
out[o++]=n&0x7fff;out[o++]=(n>>>15)&0x7fff;out[o++]=sum&0x7fff;out[o++]=(sum>>>15)&0x7fff;
var i=0,lit=0,h,cand,best,bestD,chain,d,l,max,nx,end,j2,h2;
while(i+P_MIN<=n){
h=hashAt(i);cand=head[h]-1;best=0;bestD=0;chain=P_CHAIN;
while(cand>=0&&chain-- >0){
d=i-cand;
if(d>P_WIN)break;
if(s.charCodeAt(cand+best)===s.charCodeAt(i+best)){
l=0;max=n-i<P_MAXL?n-i:P_MAXL;
while(l<max&&s.charCodeAt(cand+l)===s.charCodeAt(i+l))l++;
if(l>best){best=l;bestD=d;if(l>=max)break;}
}
nx=prev[cand&PM]-1;
if(nx<0||nx>=cand)break;
cand=nx;
}
prev[i&PM]=head[h];head[h]=i+1;
if(best>=P_MIN){
lits(lit,i);
grow(2);
if(best<=11&&bestD<=1024)out[o++]=0x4000|((best-4)<<10)|(bestD-1);
else{out[o++]=0x6000|(best-4);out[o++]=bestD-1;}
end=i+best;
for(j2=i+1;j2<end&&j2+P_MIN<=n;j2++){h2=hashAt(j2);prev[j2&PM]=head[h2];head[h2]=j2+1;}
i=end;lit=i;
}else i++;
}
lits(lit,n);
var parts=[],a2,sl,q2;
for(a2=0;a2<o;a2+=8192){
sl=out.subarray(a2,a2+8192<o?a2+8192:o);
for(q2=0;q2<sl.length;q2++)sl[q2]+=0x20;
parts.push(String.fromCharCode.apply(null,sl));
}
return PACK+parts.join('');
}
function unpack(p){
if(!isPacked(p))return null;
try{
var k=PACK.length,L=p.length;
if(L<k+4)return null;
var n=(p.charCodeAt(k)-0x20)|((p.charCodeAt(k+1)-0x20)<<15),sum=(p.charCodeAt(k+2)-0x20)|((p.charCodeAt(k+3)-0x20)<<15);
if(!(n>=0))return null;
k+=4;
var o=new Uint16Array(n),w=0,hdr,t,len,q,c,v,d,from;
while(k<L){
hdr=p.charCodeAt(k++)-0x20;
if(!(hdr>=0&&hdr<=0x7fff))return null;
t=hdr>>>13;
if(t===0){
len=(hdr&0x1fff)+1;
if(w+len>n)return null;
for(q=0;q<len;q++){
c=p.charCodeAt(k++)-0x20;
if(c===0x7fff){o[w++]=((p.charCodeAt(k)-0x20)<<8)|(p.charCodeAt(k+1)-0x20);k+=2;}else o[w++]=c;
}
}else if(t===1){
len=(hdr&0x1fff)+1;
if(w+len>n)return null;
for(q=0;q<len;q+=2){v=p.charCodeAt(k++)-0x20;o[w++]=v>>>7;if(q+1<len)o[w++]=v&127;}
}else{
if(t===2){len=((hdr>>>10)&7)+4;d=(hdr&0x3ff)+1;}
else{len=(hdr&0x1fff)+4;d=p.charCodeAt(k++)-0x20+1;}
from=w-d;
if(!(from>=0)||w+len>n)return null;
for(q=0;q<len;q++)o[w++]=o[from++];
}
if(k>L)return null;
}
if(w!==n)return null;
var parts=[];
for(var a=0;a<n;a+=8192)parts.push(String.fromCharCode.apply(null,o.subarray(a,a+8192<n?a+8192:n)));
var s=parts.join('');
return fnv(s)===sum?s:null;
}catch(e){return null;}
}









var CSEP='\u0001',BROKEN='TONK:BROKEN-CHUNKS',C_MIN=512,C_MAX=32768;
function isChunkKey(k){return typeof k==='string'&&k.indexOf(CSEP)>=0;}
function sdbm(s){var h=0;for(var i=0;i<s.length;i++)h=(s.charCodeAt(i)+(h<<6)+(h<<16)-h)|0;return h>>>0;}
function cutChunks(s,mask){
var out=[],h=0,start=0,n=s.length,len;
for(var i=0;i<n;i++){
h=((h<<1)+Math.imul(s.charCodeAt(i)+1,0x9E3779B1))|0;
len=i-start+1;
if((len>=C_MIN&&(h&mask)===0)||len>=C_MAX){out.push(s.slice(start,i+1));start=i+1;h=0;}
}
if(start<n)out.push(s.slice(start));
return out;
}
function chunkKey(k,c){return k+CSEP+fnv(c).toString(36)+'.'+c.length.toString(36)+'.'+sdbm(c).toString(36);}


function progressOf(v){
if(!v||typeof v!=='object')return null;
if(v.kind==='pro')return[num(v.season,0),num(v.stats&&v.stats.matches,0),v.cur&&v.cur.played&&v.cur.played.length||0];
if(v.kind==='manager')return[num(v.season,0),num(v.record&&v.record.m,0),num(v.cur&&v.cur.week,0)];
return null;
}
function isManifest(rec){return!!rec&&typeof rec==='object'&&rec.m===2&&Object.prototype.toString.call(rec.c)==='[object Array]';}

function create(opt){
opt=opt||{};
var IDB=opt.idb!==undefined?opt.idb:idbOf();
var lsOf=opt.ls!==undefined?function(){return opt.ls;}:function(){try{return root.localStorage||null;}catch(e){return null;}};
var now=opt.now||function(){return Date.now();};
var perf=opt.perf||function(){try{return root.performance&&root.performance.now?root.performance.now():Date.now();}catch(e){return Date.now();}};
var setT=opt.setTimeout||function(f,ms){return root.setTimeout(f,ms);};
var clearT=opt.clearTimeout||function(h){root.clearTimeout(h);};
var DEBOUNCE=num(opt.debounceMs,250),MAX_WAIT=num(opt.maxWaitMs,1000);
var RETRY=opt.retryMs&&opt.retryMs.length?opt.retryMs:[1000,3000,10000],EMERGENCY_AFTER=3;

var BOOT_RETRY=opt.bootRetryMs&&opt.bootRetryMs.length?opt.bootRetryMs:[400,1500,4000];
var BG_RETRY=num(opt.bgRetryMs,10000),PACK_MIN=num(opt.packMin,1024);





var BIG_WAIT=num(opt.bigMs,30000),SMALL_MAX=num(opt.smallMax,32768);
var CHUNK_MIN=num(opt.chunkMin,65536),CHUNK_MASK=num(opt.chunkMask,4095);


var BUSY_RETRY=num(opt.busyRetryMs,1000),BUSY_MAX=num(opt.busyMaxMs,60000),busyFn=null;
var madeK={};



var STUCK_MS=num(opt.stuckMs,20000);

var mode='pending';
var kind=null;
var phase='loading';
var home='none';
var marker=null;
var db=null,reopening=false;
var cache={};
var ver={};
var disk={};
var inflight={};
var stamp={};
var lsAfter={};
var lazyGone={};
var lsw={};
var dec={};
var packedKeys={};
var turn=null;
var firstAt={};
var lastAt={};
var bigK={};
var lazyFn={};
var man={};




var redo={};
var io={};
var dropLater=null;
var stuckT={};
var stuckK={};
var fullSaid=false;


var kfails={};
var emVer={};
var makeFail={};
var timer=null,timerAt=0,firstDirty=0,retryTimer=null,fails=0,warned=false;
var bootT=null,opening=0,foundSeq=0,flushFull=false;
var waiters=[],notes=[],flushFailed=false,listeners={phase:[],late:[],trouble:[]};
var S={start:perf(),armed:null,opened:null,loaded:null,ready:null,reason:null,writes:0,fails:0,lastError:null,
lastWriteMs:null,imported:0,corrupt:0,early:0,emergency:0,late:false,records:0,adoptMs:null,
attempts:0,errors:0,found:0,dropped:0,packed:0,shed:0,full:0,limitedAt:null,metaWritten:false,
bytesOut:0,chunksOut:0,chunksGone:0,orphans:0,quota:0,stuck:0,kept:0,busyWaits:0,makeFails:0,lastFail:null};
var readyResolve=null;
var readyP=new Promise(function(r){readyResolve=r;});

function emit(name,data){
var l=listeners[name]?listeners[name].slice():[];
for(var i=0;i<l.length;i++){try{l[i](data);}catch(e){}}
}


function lsRaw(k){try{var ls=lsOf();var v=ls?ls.getItem(k):null;return v===undefined?null:v;}catch(e){return null;}}
function lsSetRaw(k,s){try{var ls=lsOf();if(!ls)return false;ls.setItem(k,s);return true;}catch(e){return false;}}
function lsDel(k){delete dec[k];try{var ls=lsOf();if(ls)ls.removeItem(k);return!!ls;}catch(e){return false;}}

function lsGet(k){
var raw=lsRaw(k);
if(!isPacked(raw))return raw;
var d=dec[k];
if(d&&d.raw===raw)return d.text;
var t=unpack(raw);
if(t===null){note('save '+k+' is packed but will not unpack: left as it is');S.corrupt++;return null;}
dec[k]={raw:raw,text:t};
return t;
}
function lsKeys(){
var ls=lsOf(),out=[];
try{
if(ls&&typeof ls.key==='function'&&typeof ls.length==='number'){for(var i=0;i<ls.length;i++){var k=ls.key(i);if(typeof k==='string')out.push(k);}return out;}
}catch(e){out=[];}
for(var j=0;j<PROBE.length;j++)if(lsRaw(PROBE[j])!==null)out.push(PROBE[j]);
return out;
}
function readMarker(){try{var m=JSON.parse(lsRaw(MARKER)||'null');return m&&typeof m==='object'?m:null;}catch(e){return null;}}
function writeMarker(){
var m={v:1,idb:1,at:now(),lsw:{}},any=false,old=readMarker();
if(old&&typeof old.at==='number')m.at=old.at;
for(var k in lsw)if(has(lsw,k)){m.lsw[k]=lsw[k];any=true;}
if(!any)delete m.lsw;
lsSetRaw(MARKER,JSON.stringify(m));
}


function turnOf(){
if(!turn){
var T=turn={keys:{},list:[],failed:false};
var end=function(){if(turn===T)turn=null;};
try{Promise.resolve().then(end);}catch(e){setT(end,0);}
}
return turn;
}
function journal(T,k){if(!has(T.keys,k)){T.keys[k]=true;T.list.push({k:k,prev:lsRaw(k),lsw:has(lsw,k)?lsw[k]: -1});}}


function rollback(T){
var list=T.list.map(function(e){var cur=lsRaw(e.k);return{k:e.k,prev:e.prev,lsw:e.lsw,grow:(cur===null?0:cur.length)-(e.prev===null?0:e.prev.length)};});
list.sort(function(a,b){return b.grow-a.grow;});
var marks=false;
for(var i=0;i<list.length;i++){
var e=list[i];
if(e.prev===null)lsDel(e.k);
else if(!lsSetRaw(e.k,e.prev))note('save '+e.k+' could not be put back');
delete dec[e.k];
if(e.lsw>=0?lsw[e.k]!==e.lsw:has(lsw,e.k)){if(e.lsw>=0)lsw[e.k]=e.lsw;else delete lsw[e.k];marks=true;}
}
if(marks&&mode==='idb')writeMarker();
T.list=[];T.keys={};
}
function ours(k){return isManaged(k.lastIndexOf(NS,0)===0?k.slice(NS.length):k);}


function compact(except,T){
var list=lsKeys(),any=false;
for(var i=0;i<list.length;i++){
var k=list[i];
if(k===except|| !ours(k))continue;
var raw=lsRaw(k);
if(raw===null||raw.length<PACK_MIN||isPacked(raw))continue;
var p=pack(raw);
if(p.length>=raw.length)continue;
journal(T,k);
if(lsSetRaw(k,p)){packedKeys[k]=true;dec[k]={raw:p,text:raw};any=true;S.packed++;}
}
if(any)note('localStorage nearly full: the saves are stored packed');
return any;
}


function shedOne(except,T){
var list=lsKeys(),nsSide=except.lastIndexOf(NS,0)===0;
for(var r=0;r<SHED.length;r++){
for(var i=0;i<list.length;i++){
var k=list[i],inNs=k.lastIndexOf(NS,0)===0,base=inNs?k.slice(NS.length):k;
if(k===except||inNs!==nsSide|| !isManaged(base)||has(lsw,base)|| !SHED[r].test(base))continue;
journal(T,k);
lsDel(k);
return base;
}
}
return null;
}

function lsPut(k,text){
var T=turnOf();
if(T.failed)return false;
journal(T,k);
if(!packedKeys[k]&&lsSetRaw(k,text)){delete dec[k];return true;}
var p=text.length>=PACK_MIN?pack(text):null;
if(p!==null&&p.length>=text.length)p=null;
var v=p!==null?p:text;
var stored=function(){
if(p!==null){packedKeys[k]=true;dec[k]={raw:p,text:text};S.packed++;}else delete dec[k];
return true;
};
if(lsSetRaw(k,v))return stored();
if(compact(k,T)&&lsSetRaw(k,v))return stored();
var gone=[],g;
while((g=shedOne(k,T))!==null){
gone.push(g);
if(lsSetRaw(k,v)){
S.shed+=gone.length;
note('localStorage full: old backups cleared to keep '+k+' ('+gone.join(', ')+')');
emit('trouble',{kind:'shed',key:k,keys:gone,size:text.length,store:'ls'});
return stored();
}
}
rollback(T);
T.failed=true;
S.full++;flushFull=true;
note('save '+k+' did not fit: localStorage is full (this save and the rest of it were not written)');
emit('trouble',{kind:'full',key:k,size:text.length,store:'ls'});
return false;
}
function lsRemove(k){var T=turnOf();if(T.failed)return false;journal(T,k);return lsDel(k);}

function lsKeyOf(k){return kind==='limited'?NS+k:k;}
function sessionNote(){
if(kind!=='limited'||S.metaWritten)return;
S.metaWritten=true;
lsSetRaw(NS_META,JSON.stringify({v:1,at:now(),reason:S.reason}));
}


function note(msg){
notes.push(String(msg));
deliver();
}
function deliver(){
try{
var L=TC.ErrorLog;
if(!L||typeof L.add!=='function')return;
while(notes.length)L.add(notes.shift(),'saves');
}catch(e){}
}


function dirty(k){return(ver[k]||0)>(disk[k]||0);}
function put(k,s){
cache[k]=s;
ver[k]=(ver[k]||0)+1;
var t=now();
if(typeof s==='string'&&s.length>SMALL_MAX)bigK[k]=true;
if(!has(firstAt,k))firstAt[k]=t;
lastAt[k]=t;
schedule();
}


function make(k){
if(!has(lazyFn,k))return true;
var fn=lazyFn[k],s=null;
try{s=fn();}catch(e){



var n=makeFail[k]=(makeFail[k]||0)+1;
firstAt[k]=now();
S.makeFails++;
if(n===1||n===EMERGENCY_AFTER){
note('save '+k+': its maker failed ('+n+' in a row): '+errName(e));
emit('trouble',{kind:'make',key:k,store:'idb',error:errName(e)||'maker threw',fails:n});
}
schedule();
return false;
}
delete makeFail[k];
if(typeof s!=='string'){firstAt[k]=now()-BIG_WAIT+2000;return false;}
if(lazyFn[k]===fn)delete lazyFn[k];
if(!(has(cache,k)&&cache[k]===s)){
var f=firstAt[k];
put(k,s);
if(typeof f==='number')firstAt[k]=f;
}else if(!dirty(k))delete firstAt[k];
return true;
}
function makeAll(){for(var k in lazyFn)if(has(lazyFn,k))make(k);}
function after(k,lsKey){(lsAfter[k]||(lsAfter[k]=[])).push(lsKey);}
function early(){
S.early++;
if(!warned){warned=true;try{if(root.console&&root.console.warn)root.console.warn('[TC.Saves] a save was touched before TC.Saves.ready()');}catch(e){}}
}


function getItem(k){
try{
k=String(k);
if(!isManaged(k))return lsRaw(k);
if(mode==='ls')return lsGet(lsKeyOf(k));
if(mode==='pending'){early();return has(cache,k)?cache[k]:lsGet(k);}
if(has(lazyFn,k))make(k);
if(has(cache,k))return cache[k];
if(isLazy(k)&& !lazyGone[k]){
var v=lsGet(k);
if(v!==null){after(k,k);put(k,v);}
return v;
}
return null;
}catch(e){return null;}
}
function setItem(k,s){
try{
k=String(k);s=String(s);
if(!isManaged(k))return lsSetRaw(k,s);
if(mode==='ls'){sessionNote();return lsPut(lsKeyOf(k),s);}
if(mode==='pending')early();
delete lazyFn[k];
if(isLazy(k)&& !has(cache,k)&& !lazyGone[k]&&lsRaw(k)!==null)after(k,k);
if(has(cache,k)&&cache[k]===s)return true;
put(k,s);
return true;
}catch(e){return false;}
}
function removeItem(k){
try{
k=String(k);
if(!isManaged(k))return lsDel(k);
if(mode==='ls')return lsRemove(lsKeyOf(k));
if(mode==='pending')early();
delete lazyFn[k];
if(isLazy(k)&& !has(cache,k))return lazyGone[k]?true:lsDel(k);
if(has(cache,k)&&cache[k]===null)return true;
if(lsRaw(k)!==null&& !lazyGone[k])after(k,k);
put(k,null);
return true;
}catch(e){return false;}
}

function backup(k,text){
var b=k+'.bak';
if(getItem(b)!==null)b=k+'.corrupt';
setItem(b,text);
return b;
}
function get(k){
var s=getItem(k);
if(s===null||s===undefined)return null;
try{return JSON.parse(s);}catch(e){
try{
var b=backup(String(k),s);
removeItem(k);
S.corrupt++;
note('save '+k+' was not readable: kept in '+b);
}catch(e2){}
return null;
}
}
function set(k,v){
if(v===undefined)return removeItem(k);
var s;
try{s=JSON.stringify(v);}catch(e){return false;}
return typeof s==='string'?setItem(k,s):false;
}




function setLazy(k,fn){
try{
k=String(k);
if(typeof fn!=='function')return false;
if(mode!=='idb'|| !isManaged(k)){var s=fn();return typeof s==='string'?setItem(k,s):false;}
lazyFn[k]=fn;
bigK[k]=true;
if(!has(firstAt,k))firstAt[k]=now();
lastAt[k]=now();
schedule();
return true;
}catch(e){return false;}
}


function openDb(cb){
var req,called=false,poke=null;
function once(err,d){
if(called)return;
called=true;
if(poke){clearT(poke);poke=null;}
cb(err,d);
}
try{req=IDB.open(DB_NAME,DB_VERSION);}catch(e){once(errName(e)||'open threw');return;}
req.onupgradeneeded=function(){
try{var d=req.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE);}catch(e){}
};
req.onsuccess=function(){
var d=req.result;
try{
d.onversionchange=function(){try{d.close();}catch(e){}if(db===d)db=null;};
d.onclose=function(){if(db===d)db=null;};
}catch(e){}
once(null,d);
};
req.onerror=function(ev){quiet(ev);once(errName(req.error)||'open error');};
req.onblocked=function(){};

if(typeof IDB.databases==='function'){
var tick=function(){
poke=null;
if(called)return;
try{var p=IDB.databases();if(p&&p.then)p.then(null,function(){});}catch(e){}
poke=setT(tick,100);
};
poke=setT(tick,300);
}
}
function loadAll(d,cb){
var tx,st,out=[],called=false;
function once(err,recs){if(!called){called=true;cb(err,recs);}}
try{
tx=d.transaction(STORE,'readonly');
st=tx.objectStore(STORE);
if(typeof st.getAll==='function'&&typeof st.getAllKeys==='function'){
var kr=st.getAllKeys(),vr=st.getAll();
tx.oncomplete=function(){
if(kr.error||vr.error|| !kr.result|| !vr.result||kr.result.length!==vr.result.length){once('load incomplete');return;}
var ks=kr.result,vs=vr.result;
for(var i=0;i<ks.length;i++)out.push([ks[i],vs[i]]);
once(null,out);
};
}else{
var cr=st.openCursor();
cr.onsuccess=function(){var c=cr.result;if(c){out.push([c.key,c.value]);c['continue']();}};
tx.oncomplete=function(){once(null,out);};
}

tx.onabort=function(){once(errName(tx.error)||'load aborted');};
}catch(e){once(errName(e)||'load threw');}
}
function decode(rec){
if(typeof rec==='string')return{s:rec,t:0};
if(rec&&typeof rec==='object'&&(typeof rec.s==='string'||rec.s===null))return{s:rec.s,t:typeof rec.t==='number'?rec.t:0};
return null;
}
function textOf(rec){
var t=null;
try{t=typeof rec==='object'&&rec!==null?JSON.stringify(rec):String(rec);}catch(e){t=null;}
if(typeof t!=='string'){try{t=String(rec);}catch(e2){t='(unreadable)';}}
return t;
}


function live(k){return has(cache,k)&&cache[k]!==null;}


function foundCareer(k,text){
var a=parseObj(text);
if(!a||a.kind!=='pro')return false;
var at=num(a.savedAt,0);
if(!live(k))return at>0&&at>num(stamp[k],0);
var b=parseObj(cache[k]);
if(!b||b.kind!=='pro')return true;
if(typeof a.id==='string'&&typeof b.id==='string'&&a.id!==b.id)return true;
if(careerBehind(text,cache[k]))return false;
return at>num(b.savedAt,0);
}





function careerBehind(a,b){
var x=parseObj(a),y=parseObj(b);
if(!x|| !y||typeof x.id!=='string'||x.id!==y.id||x.kind!==y.kind)return false;
var px=progressOf(x),py=progressOf(y);
if(!px|| !py)return false;
for(var i=0;i<px.length;i++)if(px[i]!==py[i])return px[i]<py[i];
return false;
}




function mgrCopy(k){
var a=parseObj(lsGet(k));
if(!a||a.kind!=='manager'||typeof a.id!=='string')return null;
var at=num(a.savedAt,0);
if(!live(k))return at>0&&at>num(stamp[k],0)?'take':null;
var b=parseObj(cache[k]);
if(!b||b.kind!=='manager'||typeof b.id!=='string'||a.id!==b.id)return'keep';
if(careerBehind(lsGet(k),cache[k]))return null;
return at>num(b.savedAt,0)?'take':null;
}

function keptAlready(b){
var list=found(),i,j,k;
if(b.kind==='career'){
var m=b.keys[slotMain(b.slot)];
if(typeof m!=='string')return false;
for(i=1;i<=3;i++)if(cache[slotMain(i)]===m)return true;
for(i=0;i<list.length;i++)if(list[i].kind==='career'&&foundText(list[i].id,slotMain(list[i].slot))===m)return true;
return false;
}
for(i=0;i<list.length;i++){
if(list[i].kind!=='progress')continue;
var same=true,n=0;
for(k in b.keys)if(has(b.keys,k)){n++;if(foundText(list[i].id,k)!==b.keys[k]){same=false;break;}}
for(j=0;j<list[i].keys.length&&same;j++)if(!has(b.keys,list[i].keys[j]))same=false;
if(same&&n)return true;
}
return false;
}

function keepFound(b,sess){
var k;
if(keptAlready(b)){for(k in b.src)if(has(b.src,k))lsDel(b.src[k]);if(sess)lsDel(NS_META);S.dropped++;return;}
var id='f'+now().toString(36)+(++foundSeq).toString(36),keys=[];
for(k in b.keys)if(has(b.keys,k)){keys.push(k);put(REC+id+':'+k,b.keys[k]);after(REC+id+':'+k,b.src[k]);}
keys.sort();
put(REC+id,JSON.stringify({v:1,id:id,kind:b.kind,slot:b.slot,at:now(),session:sess||null,keys:keys}));
if(sess)after(REC+id,NS_META);
S.found++;
note('found '+(b.kind==='career'?'a career (slot '+b.slot+')':'Play Now progress')+' saved while the saves were out of reach: kept for the player ('+id+', '+keys.length+' keys)');
}


function adopt(recs){
var have={},bad=[],i,k,n,chunks={},used={};
S.records=recs.length;

for(i=0;i<recs.length;i++){
if(!isChunkKey(recs[i][0]))continue;
var cr=recs[i][1];
chunks[recs[i][0]]=cr&&typeof cr==='object'&&typeof cr.s==='string'?cr.s:null;
}
for(i=0;i<recs.length;i++){
k=recs[i][0];
if(typeof k!=='string'||isChunkKey(k))continue;
have[k]=true;
var v=null;
if(isManifest(recs[i][1])){
var M=recs[i][1],parts=[],ok=true;
for(var j=0;j<M.c.length;j++){var ck=String(M.c[j]);used[ck]=true;if(typeof chunks[ck]!=='string')ok=false;else parts.push(chunks[ck]);}
man[k]=M.c.map(String);
var text=ok?parts.join(''):null;
if(text===null||text.length!==M.n||fnv(text)!==M.h){
S.corrupt++;
note('save record '+k+' (in '+M.c.length+' chunks) could not be put together: read as broken, its backup takes over');
text=BROKEN;
redo[k]=true;
}
v={s:text,t:typeof M.t==='number'?M.t:0};
bigK[k]=true;
}
if(dirty(k))continue;
if(!v)v=decode(recs[i][1]);
if(!v){bad.push(recs[i]);continue;}
cache[k]=v.s;stamp[k]=v.t;
if(typeof v.s==='string'&&v.s.length>SMALL_MAX)bigK[k]=true;
}

var orphans=[];
for(k in chunks)if(has(chunks,k)&& !used[k])orphans.push(k);
if(orphans.length){S.orphans=orphans.length;dropLater=orphans;}
for(i=0;i<bad.length;i++){
k=bad[i][0];
var b=k+'.bak';
if((has(cache,b)&&cache[b]!==null)||(have[b]&& !has(cache,b)))b=k+'.corrupt';
put(b,textOf(bad[i][1]));
put(k,null);
S.corrupt++;
note('save record '+k+' was not readable: kept in '+b);
}
var list=lsKeys(),plain=[],ns={},nsAny=false;
for(i=0;i<list.length;i++){
k=list[i];
if(k.lastIndexOf(NS,0)===0){if(isManaged(k.slice(NS.length))){ns[k.slice(NS.length)]=k;nsAny=true;}}
else if(isManaged(k))plain.push(k);
}
var emergencyNewer=function(key){var t=num(lsw[key],0);return t>0&&t>num(stamp[key],0)&& !dirty(key);};


var slotWay={},bundles=[],slotB={};
for(n=1;n<=3;n++){
var mk=slotMain(n);
if(plain.indexOf(mk)<0||dirty(mk)||emergencyNewer(mk))continue;
if(!have[mk]){slotWay[n]='take';continue;}
var mt=lsGet(mk);
try{if(mt!==null&&mt!==cache[mk]&&foundCareer(mk,mt))slotWay[n]=live(mk)?'found':'take';}catch(eF){}
}
for(i=0;i<plain.length;i++){
k=plain[i];
var sl=slotOf(k),way=sl?slotWay[sl.n]:null;
if(way==='found'&& !emergencyNewer(k)&& !dirty(k)){
var tx=lsGet(k);
if(tx===null)continue;
var bb=slotB[sl.n]||(slotB[sl.n]={kind:'career',slot:sl.n,keys:{},src:{},sess:null});
bb.keys[k]=tx;bb.src[k]=k;
if(isLazy(k))lazyGone[k]=true;
continue;
}
if(way==='take'&&(have[k]||has(cache,k))&& !emergencyNewer(k)&& !dirty(k)){

var tk=lsGet(k);
if(tk!==null){after(k,k);put(k,tk);S.imported++;continue;}
}
if(have[k]||has(cache,k)){
if(emergencyNewer(k)){
var e=lsGet(k);

if(e!==null&&live(k)&&careerBehind(e,cache[k])){
lsDel(k);S.kept++;
note('save '+k+': the emergency copy in localStorage is behind the record (fewer matches): the record is kept');
continue;
}
if(e!==null){after(k,k);put(k,e);S.imported++;continue;}
}
var mw=MGR.test(k)&& !dirty(k)?mgrCopy(k):null;
if(mw==='take'){var mc=lsGet(k);if(mc!==null){after(k,k);put(k,mc);S.imported++;note('save '+k+': the copy in localStorage is newer: taken');continue;}}
if(mw==='keep'){note('save '+k+': localStorage holds another manager career: left there, never dropped');continue;}
if(dirty(k))after(k,k);
else lsDel(k);
}else if(isEager(k)||num(lsw[k],0)){
var s=lsGet(k);
if(s!==null){after(k,k);put(k,s);S.imported++;}
}
}
for(n=1;n<=3;n++)if(slotB[n])bundles.push(slotB[n]);

if(nsAny){
var meta=parseObj(lsRaw(NS_META));
var sess=meta?{at:num(meta.at,0),reason:String(meta.reason||'')}:null;
var nsSlots={},progress={kind:'progress',slot:null,keys:{},src:{},sess:sess},anyProgress=false;
for(k in ns){
if(!has(ns,k))continue;
var t2=lsGet(ns[k]);
if(t2===null)continue;
var s2=slotOf(k);
if(s2){(nsSlots[s2.n]||(nsSlots[s2.n]={}))[k]=t2;continue;}
if(!live(k)){put(k,t2);after(k,ns[k]);S.imported++;}
else if(cache[k]===t2)lsDel(ns[k]);
else{progress.keys[k]=t2;progress.src[k]=ns[k];anyProgress=true;}
}
for(n=1;n<=3;n++){
var group=nsSlots[n];
if(!group)continue;
var main=slotMain(n);
if(!live(main)){
for(k in group)if(has(group,k)){put(k,group[k]);after(k,ns[k]);S.imported++;}
}else if(!has(group,main)||group[main]===cache[main]){

for(k in group)if(has(group,k))lsDel(ns[k]);
note('a limited session\'s copies of slot '+n+' carried no career of their own: dropped');
}else{
var cb={kind:'career',slot:n,keys:{},src:{},sess:sess};
for(k in group)if(has(group,k)){cb.keys[k]=group[k];cb.src[k]=ns[k];}
bundles.push(cb);
}
}
if(anyProgress)bundles.push(progress);

var nsFound=false;
for(i=0;i<bundles.length;i++)if(bundles[i].sess)nsFound=true;
if(!nsFound)lsDel(NS_META);
}
for(i=0;i<bundles.length;i++){try{keepFound(bundles[i],bundles[i].sess);}catch(eK){note('saves: a found copy: '+errName(eK));}}

var drop=false;
for(k in lsw)if(has(lsw,k)&&lsRaw(k)===null){delete lsw[k];drop=true;}
if(drop)writeMarker();
}


function setPhase(p){
if(phase===p)return;
phase=p;
emit('phase',status());
}
function finishReady(){
if(S.ready!==null)return;
S.ready=perf();
try{readyResolve(stats());}catch(e){}
if(notes.length){setT(deliver,0);setT(deliver,4000);}
}
function stopBoot(){if(bootT){clearT(bootT);bootT=null;}}

function fallback(k2,reason){
if(mode!=='pending')return;
stopBoot();
mode='ls';
kind=k2;
S.reason=String(reason||'unavailable');
if(kind==='limited')S.limitedAt=now();

for(var k in cache)if(has(cache,k)&&dirty(k)){if(cache[k]===null)lsRemove(lsKeyOf(k));else{sessionNote();lsPut(lsKeyOf(k),cache[k]);}}
cache={};ver={};disk={};stamp={};lsAfter={};lazyGone={};firstAt={};lastAt={};lazyFn={};man={};
if(timer){clearT(timer);timer=null;timerAt=0;}
if(kind==='limited')note('saves out of reach this session ('+S.reason+'): careers locked, anything saved kept apart for the next launch');
else if(S.reason!=='no indexedDB'||root.document)note('saves use localStorage this session ('+S.reason+')');
setPhase('ready');
finishReady();
settle(false);
}
function lateAnswer(){
if(S.late)return;
S.late=true;
note('IndexedDB answered after this session started on localStorage ('+kind+')');
emit('late',status());
}
function attempt(){
if(mode!=='pending')return;
if(!IDB||typeof IDB.open!=='function'){S.lastError='no indexedDB';S.reason='no indexedDB';setPhase('error');return;}
S.attempts++;
opening++;
openDb(function(err,d){
if(mode!=='pending'){opening--;if(d){try{d.close();}catch(e){}if(mode==='ls')lateAnswer();}return;}
if(err){opening--;attemptFailed(err);return;}
if(S.opened===null)S.opened=perf();
loadAll(d,function(err2,recs){
opening--;
if(mode!=='pending'){try{d.close();}catch(e){}if(!err2&&mode==='ls')lateAnswer();return;}
if(err2){try{d.close();}catch(e){}attemptFailed(err2);return;}
stopBoot();
S.loaded=perf();
db=d;
mode='idb';
kind='idb';
var ta=perf();
try{adopt(recs);}catch(e3){note('saves import: '+errName(e3));}
S.adoptMs=Math.round((perf()-ta)*100)/100;
if(!marker|| !marker.idb)writeMarker();
setPhase('ready');
finishReady();
writeDirty();
});
});
}
function attemptFailed(err){
var name=String(err||'open failed');
S.errors++;S.lastError=name;
if(S.errors===1||S.errors===BOOT_RETRY.length+1)note('saves: IndexedDB did not open ('+name+', attempt '+S.attempts+')');
if(opening>0||bootT)return;
if(S.errors<=BOOT_RETRY.length){bootT=setT(function(){bootT=null;attempt();},BOOT_RETRY[S.errors-1]);return;}
setPhase('error');
bootT=setT(function(){bootT=null;attempt();},BG_RETRY);
}
function lsHasSaves(){
var l=lsKeys();
for(var i=0;i<l.length;i++)if(isManaged(l[i]))return true;
return false;
}
function start(){
marker=readMarker();
lsw={};
if(marker&&marker.lsw&&typeof marker.lsw==='object')for(var k in marker.lsw)if(has(marker.lsw,k)&&isManaged(k))lsw[k]=num(marker.lsw[k],0);
home=marker&&marker.idb?'idb':lsHasSaves()?'ls':'none';
if(!IDB||typeof IDB.open!=='function'){


if(home!=='idb'){fallback('local','no indexedDB');return;}
note('saves: no IndexedDB in this session, but the saves live there');
}


if(opt.armed)arm();
attempt();
}

function arm(){if(S.armed===null)S.armed=perf();}

function retry(){
if(mode!=='pending')return status();
if(bootT){clearT(bootT);bootT=null;}
S.errors=0;
setPhase('loading');
attempt();
return status();
}



function useLocal(why){
if(mode==='pending')fallback((IDB&&typeof IDB.open==='function')||home==='idb'?'limited':'local',why||'the player');
return status();
}




function dueOf(k){
var f=has(firstAt,k)?firstAt[k]:now();
if(bigK[k])return f+BIG_WAIT;
return Math.min((has(lastAt,k)?lastAt[k]:f)+DEBOUNCE,f+MAX_WAIT);
}
function waiting(k){return(has(lazyFn,k)||dirty(k))&& !has(inflight,k);}
function schedule(){
if(mode!=='idb')return;
var due=Infinity,k;
for(k in lazyFn)if(has(lazyFn,k)&& !has(firstAt,k))firstAt[k]=now();
for(k in firstAt)if(has(firstAt,k)&&waiting(k)){var d=dueOf(k);if(d<due)due=d;}
if(due===Infinity){if(timer){clearT(timer);timer=null;timerAt=0;}return;}
if(timer&&timerAt<=due)return;
if(timer)clearT(timer);
var t=now();
timerAt=due;
timer=setT(function(){timer=null;timerAt=0;firstDirty=0;writeDue();},Math.max(0,due-t));
}






function writeDue(){
if(mode!=='idb')return;
if(!db){reopen();return;}
var t=now()+5,k,list=[],late=0;
for(k in firstAt)if(has(firstAt,k)&&waiting(k)&&dueOf(k)<=t){list.push(k);if(bigK[k]&&t-dueOf(k)>late)late=t-dueOf(k);}
var big=0;
for(var b=0;b<list.length;b++)if(bigK[list[b]])big++;
if(big&&late<BUSY_MAX&&busyNow()){
if(timer)clearT(timer);
timerAt=now()+BUSY_RETRY;
timer=setT(function(){timer=null;timerAt=0;writeDue();},BUSY_RETRY);
S.busyWaits++;

for(var j=0;j<list.length;j++){k=list[j];if(bigK[k])continue;if(has(lazyFn,k)&& !make(k))continue;if(dirty(k)&& !has(inflight,k)){writeOne(k);if(!db)break;}}
settle(false);
return;
}
var bigDone=false;
for(var i=0;i<list.length;i++){
k=list[i];
if(bigK[k]&&bigDone)continue;


if(has(madeK,k))delete madeK[k];
else if(has(lazyFn,k)){
if(!make(k))continue;
if(bigK[k]&&dirty(k)){madeK[k]=true;bigDone=true;continue;}
}
if(dirty(k)&& !has(inflight,k)){writeOne(k);if(bigK[k])bigDone=true;if(!db)break;}
}
schedule();
settle(false);
}
function busyNow(){if(!busyFn)return false;try{return!!busyFn();}catch(e){return false;}}




function writeNow(list){
if(mode!=='idb'|| !list|| !list.length)return 0;
if(!db){reopen();return 0;}
var n=0;
for(var i=0;i<list.length;i++){
var k=String(list[i]);
if(!isManaged(k)||has(inflight,k))continue;
if(has(lazyFn,k)&& !make(k))continue;
if(has(madeK,k))delete madeK[k];
if(dirty(k)){writeOne(k);n++;if(!db)break;}
}
schedule();
return n;
}

function writeDirty(){
if(mode!=='idb')return;
makeAll();

for(var ks in stuckK)if(has(stuckK,ks)&&dirty(ks))emergency(ks);
if(!db){reopen();return;}


if(dropLater)dropChunks();
for(var k in ver)if(has(ver,k)&&dirty(k)&& !has(inflight,k)){writeOne(k);if(!db)break;}
schedule();
settle(false);
}

function dropChunks(){
var list=dropLater,tx;
dropLater=null;
try{
tx=db.transaction(STORE,'readwrite');
var st=tx.objectStore(STORE);
for(var i=0;i<list.length;i++)st['delete'](list[i]);
tx.oncomplete=function(){S.chunksGone+=list.length;note('saves: '+list.length+' unused chunks cleared');};
tx.onabort=function(){};
if(typeof tx.commit==='function')tx.commit();
}catch(e){if(tx){try{tx.abort();}catch(e2){}}}
}
function writeOne(k){
var v=ver[k],s=has(cache,k)?cache[k]:null,t=now(),t0=perf(),tx,plan=null;
inflight[k]=v;
delete firstAt[k];delete lastAt[k];
try{
tx=db.transaction(STORE,'readwrite');
var st=tx.objectStore(STORE),old=has(man,k)?man[k]:null,keep={},out=0,i;
if(typeof s==='string'&&s.length>=CHUNK_MIN&&s!==BROKEN){

var parts=cutChunks(s,CHUNK_MASK),keys=[],had={};
if(old&& !redo[k])for(i=0;i<old.length;i++)had[old[i]]=true;
for(i=0;i<parts.length;i++){
var ck=chunkKey(k,parts[i]);
keys.push(ck);
if(!had[ck]&& !keep[ck]){st.put({s:parts[i],t:t,o:k},ck);out+=parts[i].length;S.chunksOut++;}
keep[ck]=true;
}
st.put({m:2,t:t,n:s.length,h:fnv(s),c:keys},k);
plan=keys;
}else{
st.put({s:s,t:t},k);
out=s===null?0:s.length;
plan=[];
}
if(old)for(i=0;i<old.length;i++)if(!keep[old[i]]){st['delete'](old[i]);keep[old[i]]=true;}
var ioK=io[k]||(io[k]=[0,0]);
tx.oncomplete=function(){man[k]=plan;if(!plan.length)delete man[k];delete redo[k];ioK[0]++;ioK[1]+=out;S.bytesOut+=out;written(k,v,t,t0);};



tx.onabort=function(){
if((old||plan.length)&& !/Quota/i.test(errName(tx.error)))redo[k]=true;
failed(k,tx.error);
};
if(typeof tx.commit==='function')tx.commit();
watch(k,v,out);
}catch(e){
if(tx){try{tx.abort();}catch(e2){}}
failed(k,e);
}
}

function watch(k,v,size){
unwatch(k);
stuckT[k]=setT(function(){
delete stuckT[k];
if(!has(inflight,k)||inflight[k]!==v||stuckK[k])return;
stuckK[k]=true;
S.stuck++;
note('save '+k+': its write has had no answer for '+Math.round(STUCK_MS/1000)+' s: copied to localStorage meanwhile');
if(dirty(k))emergency(k);
emit('trouble',{kind:'stuck',key:k,size:size,store:'idb'});
},STUCK_MS);
}
function unwatch(k){if(has(stuckT,k)){clearT(stuckT[k]);delete stuckT[k];}delete stuckK[k];}


function shedIdb(except){
for(var r=0;r<SHED.length;r++){
var gone=[];
for(var k in cache){
if(!has(cache,k)||k===except||cache[k]===null||isChunkKey(k)|| !isManaged(k)||k.lastIndexOf(REC,0)===0|| !SHED[r].test(k))continue;
removeItem(k);
gone.push(k);
}
if(gone.length){S.shed+=gone.length;return gone;}
}
return[];
}
function written(k,v,t,t0){
if(!has(inflight,k)||inflight[k]!==v)return;
unwatch(k);
delete inflight[k];
if((disk[k]||0)<v)disk[k]=v;
stamp[k]=t;
S.writes++;S.lastWriteMs=Math.round((perf()-t0)*10)/10;fails=0;fullSaid=false;
delete kfails[k];delete emVer[k];
if(has(lsAfter,k)){var L=lsAfter[k];delete lsAfter[k];for(var i=0;i<L.length;i++)lsDel(L[i]);}

if(has(lsw,k)&& !dirty(k)){delete lsw[k];lsDel(k);writeMarker();}
if(dirty(k)){if(waiters.length)writeDirty();else schedule();}
settle(false);
}
function failed(k,err){
if(!has(inflight,k))return;
unwatch(k);
delete inflight[k];
var name=errName(err)||'write failed';
S.fails++;fails++;S.lastError=name;
var kf=kfails[k]=(kfails[k]||0)+1;
S.lastFail={key:k,error:name,fails:kf,at:now()};
if(waiters.length)flushFailed=true;

if(/InvalidState|Unknown|TransactionInactive|closing|closed|connection/i.test(name))dropDb();
if(kf>=EMERGENCY_AFTER||fails>=EMERGENCY_AFTER){if(emVer[k]!==ver[k]){emergency(k);if(has(lsw,k))emVer[k]=ver[k];}}
if(kf===1||kf===EMERGENCY_AFTER)note('save '+k+' write failed: '+name+' ('+kf+' in a row)');



var size=typeof cache[k]==='string'?cache[k].length:0;
if(/Quota/i.test(name)){
S.quota++;

var gone=typeof cache[k]==='string'?shedIdb(k):[];
if(gone.length){

for(var g=0;g<gone.length;g++)if(db&&dirty(gone[g])&& !has(inflight,gone[g]))writeOne(gone[g]);
note('storage full: old backups cleared to keep '+k+' ('+gone.join(', ')+')');
emit('trouble',{kind:'shed',key:k,keys:gone,size:size,store:'idb',error:name});
}else if(!fullSaid){
fullSaid=true;
emit('trouble',{kind:'full',key:k,size:size,store:'idb',error:name,fails:kf});
}
}else if(kf===1||kf===EMERGENCY_AFTER)emit('trouble',{kind:'write',key:k,size:size,store:'idb',error:name,fails:kf});
retryLater();
settle(true);
}
function dropDb(){var d=db;db=null;if(d){try{d.close();}catch(e){}}}
function reopen(){
if(reopening||mode!=='idb')return;
reopening=true;
openDb(function(err,d){
reopening=false;
if(err|| !d){
fails++;S.fails++;S.lastError=String(err||'reopen failed');
if(waiters.length)flushFailed=true;
if(fails>=EMERGENCY_AFTER)for(var k in ver)if(has(ver,k)&&dirty(k))emergency(k);
retryLater();
settle(true);
return;
}
db=d;
writeDirty();
});
}
function retryLater(){
if(retryTimer||mode!=='idb')return;
var ms=RETRY[Math.min(Math.max(0,fails-1),RETRY.length-1)];
retryTimer=setT(function(){retryTimer=null;writeDirty();},ms);
}


function emergency(k){
var s=has(cache,k)?cache[k]:null,ok=s===null?lsDel(k):lsPut(k,s);
if(!ok)return;
lsw[k]=now();
S.emergency++;
writeMarker();
}
function settle(fail){
if(!waiters.length)return;
var pending=0,busy=0,k;
fail=fail||flushFailed;
for(k in ver)if(has(ver,k)&&dirty(k))pending++;
for(k in inflight)if(has(inflight,k))busy++;
if(mode==='idb'&&busy)return;
if(mode==='idb'&&pending&& !fail){
if(db){writeDirty();return;}
if(reopening)return;
}
var res={ok:mode==='ls'? !flushFull:mode!=='idb'||(!pending&& !busy),mode:mode,pending:mode==='idb'?pending:0};
var w=waiters;waiters=[];flushFailed=false;flushFull=false;
for(var i=0;i<w.length;i++){try{w[i](res);}catch(e){}}
}
function flush(){
return new Promise(function(resolve){
try{
if(mode==='pending'){readyP.then(function(){flush().then(resolve);});return;}
if(mode!=='idb'){var full=flushFull;flushFull=false;resolve({ok: !full,mode:mode,pending:0});return;}
if(timer){clearT(timer);timer=null;timerAt=0;firstDirty=0;}
if(!waiters.length)flushFailed=false;
waiters.push(resolve);
writeDirty();
settle(false);
}catch(e){resolve({ok:false,mode:mode,pending: -1});}
});
}


function found(){
var out=[];
if(mode!=='idb')return out;
for(var k in cache){
if(!has(cache,k)||cache[k]===null||k.lastIndexOf(REC,0)!==0||k.indexOf(':')>=0)continue;
var m=parseObj(cache[k]);
if(!m||typeof m.id!=='string'|| !Array.isArray(m.keys))continue;
out.push({id:m.id,kind:m.kind==='career'?'career':'progress',slot:m.kind==='career'?Number(m.slot)||1:null,
at:num(m.at,0),session:m.session&&typeof m.session==='object'?{at:num(m.session.at,0),reason:String(m.session.reason||'')}:null,
keys:m.keys.slice()});
}
out.sort(function(a,b){return a.at-b.at||(a.id<b.id? -1:1);});
return out;
}
function foundText(id,k){var t=mode==='idb'?cache[REC+id+':'+k]:null;return typeof t==='string'?t:null;}

function freeSlot(not){
var best=0;
for(var n=1;n<=3;n++){
if(n===not||getItem(slotMain(n))!==null)continue;
var ks=slotKeys(n),any=false;
for(var i=0;i<ks.length&& !any;i++)if(getItem(ks[i])!==null)any=true;
if(!any)return n;
if(!best)best=n;
}
return best;
}
function settleFound(id,how,o){
o=o||{};
if(mode!=='idb')return{error:'mode'};
var list=found(),m=null,i,k,t,to=null;
for(i=0;i<list.length;i++)if(list[i].id===id)m=list[i];
if(!m)return{error:'none'};
if(how==='keep'){
if(m.kind==='career'){
to=Math.floor(Number(o.slot||m.slot));
if(!(to>=1&&to<=3))return{error:'slot'};
if(!o.replace&&getItem(slotMain(to))!==null)return{error:'taken'};
if(o.replace){try{var RBk=TC.RecordBook;if(RBk&&typeof RBk.keep==='function')RBk.keep({getItem:getItem,setItem:setItem},getItem(slotMain(to)),'replaced');}catch(eK){}}
var ks=slotKeys(to);
for(i=0;i<ks.length;i++)if(getItem(ks[i])!==null)removeItem(ks[i]);
for(i=0;i<m.keys.length;i++){k=m.keys[i];t=foundText(id,k);if(t!==null)setItem(remap(k,to),t);}
}else{
for(i=0;i<m.keys.length;i++){k=m.keys[i];t=foundText(id,k);if(t!==null)setItem(k,t);}
}
}else if(how!=='discard')return{error:'how'};
for(i=0;i<m.keys.length;i++)removeItem(REC+id+':'+m.keys[i]);
removeItem(REC+id);
note('found copy '+id+' ('+m.kind+'): '+(how==='keep'?'kept'+(to?' in slot '+to+(o.replace?', replacing its career':''):''):'discarded')+' by the player');
flush();
return{ok:true,slot:to};
}


function status(){
return{mode:mode,kind:kind,phase:phase,home:home,careers:mode==='idb'||(mode==='ls'&&kind==='local'),
reason:S.reason,attempts:S.attempts,errors:S.errors,lastError:S.lastError,
waitedMs:S.armed===null?null:Math.round((S.ready!==null?S.ready:perf())-S.armed),
found:mode==='idb'?found().length:0,late:S.late,packed:S.packed,full:S.full,shed:S.shed,
failing:failing(),lastFail:S.lastFail};
}

function failing(){
var out=[];
for(var k in kfails)if(has(kfails,k)&&kfails[k]>0)out.push({key:k,fails:kfails[k]});
for(var m in makeFail)if(has(makeFail,m)&&makeFail[m]>0&& !has(kfails,m))out.push({key:m,fails:makeFail[m],make:true});
return out;
}
function stats(){
var live2=0,bytes=0,pending=0,busy=0,k;
for(k in cache)if(has(cache,k)&&cache[k]!==null){live2++;bytes+=cache[k].length;}
for(k in ver)if(has(ver,k)&&dirty(k))pending++;
for(k in inflight)if(has(inflight,k))busy++;
var lazyN=0,ioOut={};
for(k in lazyFn)if(has(lazyFn,k))lazyN++;
for(k in io)if(has(io,k))ioOut[k]=io[k].slice();
var rel=function(t){return t===null?null:Math.round((t-S.start)*10)/10;};
return{mode:mode,kind:kind,phase:phase,home:home,ready:mode!=='pending',reason:S.reason,keys:live2,bytes:bytes,records:S.records,
dirty:pending,inflight:busy,writes:S.writes,fails:S.fails,lastError:S.lastError,lastWriteMs:S.lastWriteMs,
imported:S.imported,corrupt:S.corrupt,early:S.early,emergency:S.emergency,late:S.late,attempts:S.attempts,
errors:S.errors,found:S.found,dropped:S.dropped,packed:S.packed,shed:S.shed,full:S.full,
failing:failing(),lastFail:S.lastFail,makeFails:S.makeFails,
lazy:lazyN,bytesOut:S.bytesOut,chunksOut:S.chunksOut,chunksGone:S.chunksGone,orphans:S.orphans,quota:S.quota,stuck:S.stuck,kept:S.kept,busyWaits:S.busyWaits,io:ioOut,bigMs:BIG_WAIT,
ms:{open:rel(S.opened),load:rel(S.loaded),ready:rel(S.ready),adopt:S.adoptMs,armed:rel(S.armed)},startedAt:Math.round(S.start*10)/10};
}
function keys(){
var out=[],i,k;
if(mode!=='idb'){
var ls=lsKeys();
for(i=0;i<ls.length;i++){
k=ls[i];
if(kind==='limited'){if(k.lastIndexOf(NS,0)===0&&isManaged(k.slice(NS.length)))out.push(k.slice(NS.length));}
else if(isManaged(k))out.push(k);
}
return out.sort();
}
makeAll();
for(k in cache)if(has(cache,k)&&cache[k]!==null)out.push(k);
return out.sort();
}

var api={
ready:function(){return readyP;},
get:get,set:set,remove:removeItem,
getItem:getItem,setItem:setItem,removeItem:removeItem,setLazy:setLazy,
setBusy:function(fn){busyFn=typeof fn==='function'?fn:null;return api;},
flush:flush,stats:stats,status:status,keys:keys,isManaged:isManaged,
writeNow:writeNow,
mode:function(){return mode;},
storage:function(){return api;},
arm:arm,retry:retry,useLocal:useLocal,
found:found,foundText:foundText,settle:settleFound,freeSlot:freeSlot,slotMain:slotMain,
on:function(name,fn){if(listeners[name]&&typeof fn==='function')listeners[name].push(fn);return api;},
pack:pack,unpack:unpack,
start:function(){if(mode==='pending'&&S.ready===null&& !api._started){api._started=true;start();}return readyP;},
_started:false
};
if(opt.autoStart!==false)api.start();
return api;
}












var ARCH_DB='tonk-archive',ARCH_STORE='kv',ARCH_VERSION=1;
function openStore(IDB,name,store,version,cb){
var req,called=false;
function once(err,d){if(!called){called=true;cb(err,d);}}
try{req=IDB.open(name,version);}catch(e){once(errName(e)||'open threw');return;}
req.onupgradeneeded=function(){
try{var d=req.result;if(!d.objectStoreNames.contains(store))d.createObjectStore(store);}catch(e){}
};
req.onsuccess=function(){once(null,req.result);};
req.onerror=function(ev){quiet(ev);once(errName(req.error)||'open error');};
req.onblocked=function(){};
}

function createArchive(opt){
opt=opt||{};
var IDB=opt.idb!==undefined?opt.idb:idbOf();
var setT=opt.setTimeout||function(f,ms){return root.setTimeout(f,ms);};
var clearT=opt.clearTimeout||function(h){root.clearTimeout(h);};
var now=opt.now||function(){return Date.now();};
var NAME=opt.name||ARCH_DB,DEBOUNCE=num(opt.debounceMs,250),MAX_WAIT=num(opt.maxWaitMs,1000),DEADLINE=num(opt.deadlineMs,3000);
var RETRY=opt.retryMs&&opt.retryMs.length?opt.retryMs:[1000,3000,10000];
var mode='idle';
var db=null,openP=null,reopening=false,indexP=null,index=null;
var mem={};
var gone={};
var dirty={},vn=0;
var inflight=null,timer=null,firstDirty=0,retryTimer=null,fails=0,waiters=[];
var S={writes:0,fails:0,lastError:null,reason:null,bytesOut:0};

function anyDirty(){for(var k in dirty)if(has(dirty,k))return true;return false;}
function countDirty(){var n=0;for(var k in dirty)if(has(dirty,k))n++;return n;}
function dropDb(){var d=db;db=null;if(d){try{d.close();}catch(e){}}}
function toMem(reason){
if(mode==='mem')return;
mode='mem';
S.reason=String(reason||'unavailable');
dirty={};gone={};
if(timer){clearT(timer);timer=null;}
settle(false);
}
function open(){
if(openP)return openP;
if(!IDB||typeof IDB.open!=='function'){toMem('no indexedDB');openP=Promise.resolve(mode);return openP;}
mode='opening';
openP=new Promise(function(resolve){
var done=false;
var dl=setT(function(){if(done)return;done=true;toMem('no answer in '+DEADLINE+' ms');resolve(mode);},DEADLINE);
openStore(IDB,NAME,ARCH_STORE,ARCH_VERSION,function(err,d){
if(done){if(d){try{d.close();}catch(e){}}return;}
done=true;clearT(dl);
if(err|| !d){toMem(err||'open failed');resolve(mode);return;}
watch(d);
db=d;mode='idb';
resolve(mode);
writeNow();
});
});
return openP;
}
function watch(d){
try{
d.onversionchange=function(){try{d.close();}catch(e){}if(db===d)db=null;};
d.onclose=function(){if(db===d)db=null;};
}catch(e){}
}
function reopen(){
if(reopening||mode!=='idb')return;
reopening=true;
openStore(IDB,NAME,ARCH_STORE,ARCH_VERSION,function(err,d){
reopening=false;
if(err|| !d){fails++;S.fails++;S.lastError=String(err||'reopen failed');settle(true);retryLater();return;}
watch(d);
db=d;
writeNow();
});
}
function touch(k){
dirty[k]= ++vn;
if(mode==='idle')open();
schedule();
}
function schedule(){
if(mode!=='idb'&&mode!=='opening')return;
var t=now();
if(!firstDirty)firstDirty=t;
var due=Math.min(t+DEBOUNCE,firstDirty+MAX_WAIT);
if(timer)clearT(timer);
timer=setT(function(){timer=null;firstDirty=0;writeNow();},Math.max(0,due-t));
}
function writeNow(){
if(mode!=='idb'){if(mode!=='opening')settle(false);return;}
if(inflight)return;
var batch=[],k;
for(k in dirty)if(has(dirty,k))batch.push([k,dirty[k]]);
if(!batch.length){settle(false);return;}
if(!db){reopen();return;}
var tx=null,t=now();
inflight=batch;
try{
tx=db.transaction(ARCH_STORE,'readwrite');
var st=tx.objectStore(ARCH_STORE);
batch.forEach(function(b){
if(gone[b[0]]|| !has(mem,b[0]))st['delete'](b[0]);
else{st.put({s:mem[b[0]],t:t},b[0]);S.bytesOut+=mem[b[0]].length;}
});
tx.oncomplete=function(){written(batch);};
tx.onabort=function(){failed(tx.error);};
if(typeof tx.commit==='function')tx.commit();
}catch(e){
if(tx){try{tx.abort();}catch(e2){}}
failed(e);
}
}
function written(batch){
if(inflight!==batch)return;
inflight=null;fails=0;S.writes++;
batch.forEach(function(b){
var k=b[0];
if(dirty[k]!==b[1])return;
delete dirty[k];
if(gone[k])delete gone[k];else delete mem[k];
});
if(anyDirty()){if(waiters.length)writeNow();else schedule();}
else settle(false);
}
function failed(err){
if(!inflight)return;
inflight=null;
fails++;S.fails++;S.lastError=errName(err)||'write failed';
if(/InvalidState|Unknown|TransactionInactive|closing|closed|connection/i.test(S.lastError))dropDb();
settle(true);
retryLater();
}
function retryLater(){
if(retryTimer||mode!=='idb')return;
var ms=RETRY[Math.min(Math.max(0,fails-1),RETRY.length-1)];
retryTimer=setT(function(){retryTimer=null;writeNow();},ms);
}
function settle(fail){
if(!waiters.length)return;
if(!fail&&mode==='idb'&&(inflight||anyDirty()))return;
var res={ok: !fail&&(mode!=='idb'|| !anyDirty()),mode:mode,pending:mode==='idb'?countDirty():0};
var w=waiters;waiters=[];
for(var i=0;i<w.length;i++){try{w[i](res);}catch(e){}}
}


function put(k,text){
try{
k=String(k);text=String(text);
mem[k]=text;
delete gone[k];
if(index)index[k]=true;
if(mode==='mem')return true;
touch(k);
return true;
}catch(e){return false;}
}
function remove(k){
try{
k=String(k);
delete mem[k];
if(index)delete index[k];
if(mode==='mem')return true;
gone[k]=true;
touch(k);
return true;
}catch(e){return false;}
}
function get(k){
k=String(k);
if(has(mem,k))return Promise.resolve(mem[k]);
if(gone[k]||mode==='mem')return Promise.resolve(null);
return open().then(function(){
if(has(mem,k))return mem[k];
if(mode!=='idb'|| !db||gone[k])return null;
return new Promise(function(resolve){
try{
var tx=db.transaction(ARCH_STORE,'readonly'),rq=tx.objectStore(ARCH_STORE).get(k);
tx.oncomplete=function(){
var v=rq.result;
if(has(mem,k)){resolve(mem[k]);return;}
resolve(gone[k]?null:typeof v==='string'?v:v&&typeof v.s==='string'?v.s:null);
};
tx.onabort=function(){resolve(null);};
}catch(e){resolve(null);}
});
},function(){return null;});
}
function loadIndex(){
if(indexP)return indexP;
indexP=open().then(function(){
if(mode!=='idb'|| !db){var m0={};for(var k0 in mem)if(has(mem,k0))m0[k0]=true;index=m0;return index;}
return new Promise(function(resolve){
var keysOut=[];
function adopt(){
var idx={};
keysOut.forEach(function(k){if(typeof k==='string')idx[k]=true;});
for(var m in mem)if(has(mem,m))idx[m]=true;
for(var g in gone)if(has(gone,g))delete idx[g];
index=idx;
resolve(index);
}
try{
var tx=db.transaction(ARCH_STORE,'readonly'),st=tx.objectStore(ARCH_STORE);
if(typeof st.getAllKeys==='function'){
var rq=st.getAllKeys();
tx.oncomplete=function(){keysOut=rq.result||[];adopt();};
}else{
var cr=st.openCursor();
cr.onsuccess=function(){var c=cr.result;if(c){keysOut.push(c.key);c['continue']();}};
tx.oncomplete=adopt;
}
tx.onabort=function(){indexP=null;resolve(null);};
}catch(e){indexP=null;resolve(null);}
});
},function(){indexP=null;return null;});
return indexP;
}
function keys(prefix){
return loadIndex().then(function(idx){
var out=[];
if(!idx)return out;
for(var k in idx)if(has(idx,k)&&(!prefix||k.indexOf(prefix)===0))out.push(k);
return out.sort();
});
}
function removePrefix(prefix){
return keys(prefix).then(function(list){list.forEach(remove);return list.length;});
}
function flush(){
return new Promise(function(resolve){
try{
if(mode==='idle'||mode==='mem'){resolve({ok:true,mode:mode,pending:0});return;}
if(timer){clearT(timer);timer=null;firstDirty=0;}
waiters.push(resolve);
if(mode==='idb'){writeNow();settle(false);}
}catch(e){resolve({ok:false,mode:mode,pending: -1});}
});
}
function stats(){
var nk=0,nm=0,k;
if(index)for(k in index)if(has(index,k))nk++;
for(k in mem)if(has(mem,k))nm++;
return{mode:mode,keys:index?nk:null,pending:countDirty(),inflight: !!inflight,mem:nm,writes:S.writes,fails:S.fails,
lastError:S.lastError,reason:S.reason,bytesOut:S.bytesOut};
}
return{
put:put,remove:remove,get:get,keys:keys,removePrefix:removePrefix,flush:flush,stats:stats,
has:function(k){return index?has(index,String(k)):null;},
ready:function(){return open();},
mode:function(){return mode;},
loaded:function(){return!!index;}
};
}

var Saves=create({});
Saves._create=create;
Saves.DB_NAME=DB_NAME;
Saves.MARKER=MARKER;

var Archive=createArchive({});
Saves.archive=Archive;
Saves._createArchive=createArchive;
Saves.ARCHIVE_DB=ARCH_DB;
var flushSaves=Saves.flush;
Saves.flush=function(){
var a=Archive.flush();
return flushSaves().then(function(r){
return a.then(function(ar){if(r&&typeof r==='object')r.archive=ar;return r;},function(){return r;});
});
};
TC.Saves=Saves;


function flushNow(){try{if(TC.Saves&&TC.Saves.flush)TC.Saves.flush();}catch(e){}}
try{
if(root.document&&root.document.addEventListener){
root.document.addEventListener('visibilitychange',function(){if(root.document.visibilityState==='hidden')flushNow();});
root.document.addEventListener('freeze',flushNow);
}
if(root.addEventListener&&root.document){
root.addEventListener('pagehide',flushNow);
root.addEventListener('beforeunload',flushNow);
}
}catch(e){}



Saves.persisted=null;
try{
var NS0=root.document&&root.navigator&&root.navigator.storage;
if(NS0&&typeof NS0.persist==='function'){
var pq=NS0.persist();
if(pq&&typeof pq.then==='function')pq.then(function(v){Saves.persisted= !!v;},function(){Saves.persisted=false;});
}
}catch(e2){}
})(typeof window!=='undefined'?window:globalThis);
