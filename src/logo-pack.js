




































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var KIND='tonk-logos',VERSION=1,DB_NAME='tonk-logos',DB_V=1,STORE='img',FLAG='tonk.logos.v1',SEEN='tonk.logos.seen.v1';
var LIMITS={file:20*1024*1024,images:600,px:256,srcPx:4096,image:8*1024*1024,unzipped:64*1024*1024,
manifest:512*1024,entries:2000,packName:32,author:24};
var LINE='This pack is your own file. Matchday Cricket does not provide, host or check packs.';
var IMG_RE= /^[A-Za-z0-9 _.()+&,'-]{1,96}\.(png|jpe?g|webp)$/i;

function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function str(v){return v===undefined||v===null?'':String(v);}
function P(){return root.Promise;}
function NP(){return TC.NamePack||null;}
function cleanText(s,max){return typeof s==='string'?s.replace(/[\u0000-\u001f\u007f<>{}\[\]\\`"$]/g,'').replace(/\s+/g,' ').trim().slice(0,max).trim():'';}
function tkey(k){
var N=NP();
if(N&&typeof N.tkey==='function')return N.tkey(k);
return typeof k==='string'&& /^(nat|dom|tpl|club|ofl|qp):[A-Za-z0-9_-]{1,40}(:f)?$/.test(k.trim())?k.trim():'';
}
function knownTeam(k){var N=NP();return N&&typeof N.knownTeam==='function'?N.knownTeam(k): !!tkey(k);}
function teamName(k){
var N=NP(),v=null;
try{v=N&&typeof N.teamView==='function'?N.teamView(k):null;}catch(e){v=null;}
return v?str(v.name):str(k);
}


function r16(u,p){return u[p]|(u[p+1]<<8);}
function r32(u,p){return(u[p]|(u[p+1]<<8)|(u[p+2]<<16)|(u[p+3]<<24))>>>0;}
function b16(u,p){return(u[p]<<8)|u[p+1];}
function b32(u,p){return((u[p]<<24)|(u[p+1]<<16)|(u[p+2]<<8)|u[p+3])>>>0;}
function utf8(u){
var s='';
for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);
try{return decodeURIComponent(escape(s));}catch(e){return s;}
}
function enc(s){
var b=unescape(encodeURIComponent(s)),u=new Uint8Array(b.length);
for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
return u;
}


function Tree(){this.table=new Uint16Array(16);this.trans=new Uint16Array(288);}
var LBITS=new Uint8Array(30),LBASE=new Uint16Array(30),DBITS=new Uint8Array(30),DBASE=new Uint16Array(30);
var CLC=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
var FIXL=new Tree(),FIXD=new Tree(),OFFS=new Uint16Array(16);
(function(){
var bits=function(b,base,delta,first){
var i,sum;
for(i=0;i<delta;i++)b[i]=0;
for(i=0;i<30-delta;i++)b[i+delta]=(i/delta)|0;
for(sum=first,i=0;i<30;i++){base[i]=sum;sum+=1<<b[i];}
};
bits(LBITS,LBASE,4,3);bits(DBITS,DBASE,2,1);
LBITS[28]=0;LBASE[28]=258;
var i;
for(i=0;i<7;i++)FIXL.table[i]=0;
FIXL.table[7]=24;FIXL.table[8]=152;FIXL.table[9]=112;
for(i=0;i<24;i++)FIXL.trans[i]=256+i;
for(i=0;i<144;i++)FIXL.trans[24+i]=i;
for(i=0;i<8;i++)FIXL.trans[24+144+i]=280+i;
for(i=0;i<112;i++)FIXL.trans[24+144+8+i]=144+i;
for(i=0;i<5;i++)FIXD.table[i]=0;
FIXD.table[5]=32;
for(i=0;i<32;i++)FIXD.trans[i]=i;
})();
function build(t,lengths,off,num){
var i,sum;
for(i=0;i<16;i++)t.table[i]=0;
for(i=0;i<num;i++)t.table[lengths[off+i]]++;
t.table[0]=0;
for(sum=0,i=0;i<16;i++){OFFS[i]=sum;sum+=t.table[i];}
for(i=0;i<num;i++)if(lengths[off+i])t.trans[OFFS[lengths[off+i]]++]=i;
}
function fail(){throw new Error('inflate');}
function bit(d){
if(!d.cnt--){if(d.i>=d.n)fail();d.tag=d.src[d.i++];d.cnt=7;}
var b=d.tag&1;
d.tag>>>=1;
return b;
}
function fill(d){while(d.cnt<24){if(d.i>d.n+4)fail();d.tag|=(d.i<d.n?d.src[d.i]:0)<<d.cnt;d.i++;d.cnt+=8;}}
function bits(d,num,base){
if(!num)return base;
fill(d);
var v=d.tag&(0xffff>>>(16-num));
d.tag>>>=num;d.cnt-=num;
return v+base;
}
function sym(d,t){
fill(d);
var sum=0,cur=0,len=0,tag=d.tag;
do{
cur=2*cur+(tag&1);tag>>>=1;++len;
if(len>15)fail();
sum+=t.table[len];cur-=t.table[len];
}while(cur>=0);
d.tag=tag;d.cnt-=len;
return t.trans[sum+cur];
}
function trees(d,lt,dt){
var hlit=bits(d,5,257),hdist=bits(d,5,1),hclen=bits(d,4,4),i,num,len,prev;
var L=d.lens;
for(i=0;i<19;i++)L[i]=0;
for(i=0;i<hclen;i++)L[CLC[i]]=bits(d,3,0);
build(d.code,L,0,19);
for(num=0;num<hlit+hdist;){
var s=sym(d,d.code);
if(s===16){if(!num)fail();prev=L[num-1];for(len=bits(d,2,3);len;--len)L[num++]=prev;}
else if(s===17){for(len=bits(d,3,3);len;--len)L[num++]=0;}
else if(s===18){for(len=bits(d,7,11);len;--len)L[num++]=0;}
else L[num++]=s;
if(num>hlit+hdist)fail();
}
build(lt,L,0,hlit);build(dt,L,hlit,hdist);
}
function put(d,b){if(d.len>=d.out.length)fail();d.out[d.len++]=b;}
function block(d,lt,dt){
for(;;){
var s=sym(d,lt);
if(s===256)return;
if(s<256){put(d,s);continue;}
s-=257;
if(s>28)fail();
var length=bits(d,LBITS[s],LBASE[s]),ds=sym(d,dt);
if(ds>29)fail();
var from=d.len-bits(d,DBITS[ds],DBASE[ds]);
if(from<0)fail();
for(var i=from;i<from+length;i++)put(d,d.out[i]);
}
}
function stored(d){
while(d.cnt>8){d.i--;d.cnt-=8;}
d.cnt=0;d.tag=0;
if(d.i+4>d.n)fail();
var length=d.src[d.i]|(d.src[d.i+1]<<8),inv=d.src[d.i+2]|(d.src[d.i+3]<<8);
if(length!==(~inv&0xffff))fail();
d.i+=4;
if(d.i+length>d.n)fail();
for(var i=0;i<length;i++)put(d,d.src[d.i++]);
}

function inflate(src,size){
var d={src:src,i:0,n:src.length,tag:0,cnt:0,out:new Uint8Array(size),len:0,lens:new Uint8Array(320),code:new Tree(),lt:new Tree(),dt:new Tree()};
var last;
do{
last=bit(d);
var type=bits(d,2,0);
if(type===0)stored(d);
else if(type===1)block(d,FIXL,FIXD);
else if(type===2){trees(d,d.lt,d.dt);block(d,d.lt,d.dt);}
else fail();
}while(!last);
if(d.len!==size)fail();
return d.out;
}

function inflateAsync(src,size){
var DS=root.DecompressionStream,ok=false;
try{ok=typeof DS==='function'&&typeof root.Response==='function'&&typeof root.Blob==='function'&& !!new DS('deflate-raw');}catch(e){ok=false;}
if(!ok){try{return P().resolve(inflate(src,size));}catch(e2){return P().reject(e2);}}
var stream;
try{stream=new root.Blob([src]).stream().pipeThrough(new DS('deflate-raw'));}catch(e3){try{return P().resolve(inflate(src,size));}catch(e4){return P().reject(e4);}}
return new root.Response(stream).arrayBuffer().then(function(b){
if(b.byteLength!==size)throw new Error('size');
return new Uint8Array(b);
});
}


function cleanPath(n){
n=str(n).replace(/\\/g,'/').replace(/^\.\//,'').replace(/^\/+/,'');
if(/(^|\/)\.\.(\/|$)/.test(n))return'';
return n;
}

function unzipIndex(u){
if(u.length<22||r32(u,0)!==0x04034b50)return{error:'format'};
var e= -1,stop=Math.max(0,u.length-65557);
for(var i=u.length-22;i>=stop;i--)if(r32(u,i)===0x06054b50){e=i;break;}
if(e<0)return{error:'format'};
var n=r16(u,e+10),off=r32(u,e+16);
if(n===0xffff||off===0xffffffff)return{error:'zip64'};
if(n>LIMITS.entries)return{error:'too_many'};
var out=[],p=off;
for(var k=0;k<n;k++){
if(p+46>u.length||r32(u,p)!==0x02014b50)return{error:'format'};
var flags=r16(u,p+8),method=r16(u,p+10),cs=r32(u,p+20),us=r32(u,p+24),nl=r16(u,p+28),xl=r16(u,p+30),cl=r16(u,p+32),lho=r32(u,p+42);
var name=cleanPath(utf8(u.subarray(p+46,p+46+nl)));
p+=46+nl+xl+cl;
if(!name|| /\/$/.test(name)|| /(^|\/)(__MACOSX|\.)/.test(name))continue;
if(flags&1)return{error:'encrypted'};
out.push({name:name,method:method,csize:cs,usize:us,at:lho});
}
return{entries:out};
}

function entryBytes(u,e,max){
if(e.usize>max)return P().reject(new Error('too_big'));
var p=e.at;
if(p+30>u.length||r32(u,p)!==0x04034b50)return P().reject(new Error('format'));
var start=p+30+r16(u,p+26)+r16(u,p+28);
if(start+e.csize>u.length)return P().reject(new Error('format'));
var data=u.subarray(start,start+e.csize);
if(e.method===0)return e.csize===e.usize?P().resolve(data):P().reject(new Error('format'));
if(e.method===8)return inflateAsync(data,e.usize);
return P().reject(new Error('method'));
}

function unzip(buf){
var u=buf instanceof Uint8Array?buf:new Uint8Array(buf),ix=unzipIndex(u);
if(ix.error)return P().reject(new Error(ix.error));
var out={},chain=P().resolve();
ix.entries.forEach(function(e){chain=chain.then(function(){return entryBytes(u,e,LIMITS.unzipped).then(function(b){out[e.name]=b;});});});
return chain.then(function(){return out;});
}
var CRC=null;
function crc32(u){
if(!CRC){CRC=new Int32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC[n]=c;}}
var x= -1;
for(var i=0;i<u.length;i++)x=CRC[(x^u[i])&255]^(x>>>8);
return(x^ -1)>>>0;
}

function zip(files){
var parts=[],cen=[],off=0,size=0;
var w16=function(a,v){a.push(v&255,(v>>>8)&255);};
var w32=function(a,v){a.push(v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255);};
files.forEach(function(f){
var nm=enc(f.name),d=f.data,c=crc32(d),h=[];
w32(h,0x04034b50);w16(h,20);w16(h,0x0800);w16(h,0);w16(h,0);w16(h,0x21);w32(h,c);w32(h,d.length);w32(h,d.length);w16(h,nm.length);w16(h,0);
var head=new Uint8Array(h.length+nm.length);
head.set(h,0);head.set(nm,h.length);
parts.push(head,d);
var ch=[];
w32(ch,0x02014b50);w16(ch,20);w16(ch,20);w16(ch,0x0800);w16(ch,0);w16(ch,0);w16(ch,0x21);w32(ch,c);w32(ch,d.length);w32(ch,d.length);
w16(ch,nm.length);w16(ch,0);w16(ch,0);w16(ch,0);w16(ch,0);w32(ch,0);w32(ch,off);
var cr=new Uint8Array(ch.length+nm.length);
cr.set(ch,0);cr.set(nm,ch.length);
cen.push(cr);
off+=head.length+d.length;
});
cen.forEach(function(c){size+=c.length;});
var end=[];
w32(end,0x06054b50);w16(end,0);w16(end,0);w16(end,files.length);w16(end,files.length);w32(end,size);w32(end,off);w16(end,0);
var all=parts.concat(cen,[new Uint8Array(end)]),total=0,i;
for(i=0;i<all.length;i++)total+=all[i].length;
var out=new Uint8Array(total),q=0;
for(i=0;i<all.length;i++){out.set(all[i],q);q+=all[i].length;}
return out;
}



function sniff(u){
if(!u||u.length<12)return null;
if(u[0]===0x89&&u[1]===0x50&&u[2]===0x4E&&u[3]===0x47&&u.length>=24)return{type:'image/png',w:b32(u,16),h:b32(u,20)};
if(u[0]===0xFF&&u[1]===0xD8){
var p=2;
while(p+9<u.length){
if(u[p]!==0xFF){p++;continue;}
var m=u[p+1];
if(m===0xFF){p++;continue;}
if(m===0xD8||m===0x01||(m>=0xD0&&m<=0xD7)){p+=2;continue;}
if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC)return{type:'image/jpeg',w:b16(u,p+7),h:b16(u,p+5)};
p+=2+b16(u,p+2);
}
return{type:'image/jpeg',w:0,h:0};
}
if(u[0]===0x52&&u[1]===0x49&&u[2]===0x46&&u[3]===0x46&&u[8]===0x57&&u[9]===0x45&&u[10]===0x42&&u[11]===0x50&&u.length>=30){
var c=String.fromCharCode(u[12],u[13],u[14],u[15]);
if(c==='VP8 ')return{type:'image/webp',w:r16(u,26)&0x3fff,h:r16(u,28)&0x3fff};
if(c==='VP8L')return{type:'image/webp',w:1+(((u[22]&0x3F)<<8)|u[21]),h:1+(((u[24]&0xF)<<10)|(u[23]<<2)|((u[22]&0xC0)>>6))};
if(c==='VP8X')return{type:'image/webp',w:1+(u[24]|(u[25]<<8)|(u[26]<<16)),h:1+(u[27]|(u[28]<<8)|(u[29]<<16))};
return null;
}
var head=utf8(u.subarray(0,Math.min(u.length,256))).replace(/^\s+/,'').toLowerCase();
if(head.charCodeAt(0)===0xFEFF)head=head.slice(1);
if(/^<\?xml|^<svg|^<!doctype svg/.test(head))return{svg:true};
return null;
}



function manifest(text){
var o=null;
if(typeof text!=='string'|| !text.replace(/\s+/g,''))return{error:'manifest'};
if(text.length>LIMITS.manifest)return{error:'too_big'};
try{o=JSON.parse(text.charCodeAt(0)===0xFEFF?text.slice(1):text);}catch(e){return{error:'manifest'};}
if(!isObj(o))return{error:'manifest'};
if(o.kind!==KIND)return{error:'kind'};
if(typeof o.v!=='number'||o.v<1)return{error:'manifest'};
if(o.v>VERSION)return{error:'version'};
if(!isObj(o.teams))return{error:'manifest'};
var rep={teams:0,unknown:0,bad:0,svg:0,over:0,unknownKeys:[]},teams=[],seen={};
Object.keys(o.teams).forEach(function(k){
rep.teams++;
var v=o.teams[k],img=typeof v==='string'?v:isObj(v)&&typeof v.img==='string'?v.img:'';
img=cleanPath(img).replace(/^images\//i,'');
var key=tkey(k);
if(!key|| !knownTeam(key)){rep.unknown++;if(rep.unknownKeys.length<20)rep.unknownKeys.push(str(k).slice(0,40));return;}
if(/\.svgz?$/i.test(img)){rep.svg++;return;}
if(!IMG_RE.test(img)||img.indexOf('/')>=0){rep.bad++;return;}
if(seen[key]){rep.bad++;return;}
if(teams.length>=LIMITS.images){rep.over++;return;}
seen[key]=1;
teams.push({key:key,img:img});
});
return{ok:true,meta:{name:cleanText(o.name,LIMITS.packName),author:cleanText(o.author,LIMITS.author)},teams:teams,report:rep};
}


var CANVAS=null;
function decodeDefault(bytes,info){
var doc=root.document;
if(!doc||typeof doc.createElement!=='function')return P().resolve({blob:new root.Blob([bytes],{type:info.type}),w:info.w,h:info.h});
var blob=new root.Blob([bytes],{type:info.type});
var load=typeof root.createImageBitmap==='function'
?root.createImageBitmap(blob)
:new(P())(function(res,rej){
var url=root.URL.createObjectURL(blob),im=new root.Image();
im.onload=function(){res(im);setTimeout(function(){root.URL.revokeObjectURL(url);},0);};
im.onerror=function(){root.URL.revokeObjectURL(url);rej(new Error('decode'));};
im.src=url;
});
return load.then(function(img){
var w=img.width,h=img.height,k=Math.min(1,LIMITS.px/Math.max(w,h,1));
var cw=Math.max(1,Math.round(w*k)),ch=Math.max(1,Math.round(h*k));
var cv=CANVAS||(CANVAS=doc.createElement('canvas'));
cv.width=cw;cv.height=ch;
var cx=cv.getContext('2d');
cx.clearRect(0,0,cw,ch);
cx.imageSmoothingEnabled=true;
try{cx.imageSmoothingQuality='high';}catch(e){}
cx.drawImage(img,0,0,cw,ch);
try{if(typeof img.close==='function')img.close();}catch(e2){}
return toBlob(cv,'image/webp',0.9).then(function(b){
return b&&b.type==='image/webp'?b:toBlob(cv,'image/png');
}).then(function(b){
if(!b)throw new Error('encode');
return{blob:b,w:cw,h:ch};
});
});
}
function toBlob(cv,type,q){
return new(P())(function(res){try{cv.toBlob(function(b){res(b||null);},type,q);}catch(e){res(null);}});
}




function readPack(buf,opt){
opt=opt||{};
var u=buf instanceof Uint8Array?buf:buf?new Uint8Array(buf):null;
if(!u|| !u.length)return P().resolve({error:'empty'});
if(u.length>LIMITS.file)return P().resolve({error:'too_big'});
var ix=unzipIndex(u);
if(ix.error)return P().resolve({error:ix.error==='zip64'?'too_big':ix.error});
var byName={},man=null;
ix.entries.forEach(function(e){
var low=e.name.toLowerCase(),base=low.replace(/^.*\//,'');
if(base==='manifest.json'&&(!man||low.length<man.name.length))man=e;
byName[base]=byName[base]||e;
if(/^images\//.test(low))byName[base]=e;
});
if(!man)return P().resolve({error:'manifest'});
var decode=typeof opt.decode==='function'?opt.decode:decodeDefault,total=0;
return entryBytes(u,man,LIMITS.manifest).then(function(mb){
var M=manifest(utf8(mb));
if(!M.ok)return{error:M.error};
var rep={teams:M.report.teams,matched:0,unknown:M.report.unknown,missing:0,bad:M.report.bad,svg:M.report.svg,over:M.report.over,unknownKeys:M.report.unknownKeys};
var items=[],chain=P().resolve(),done=0;
M.teams.forEach(function(t){
chain=chain.then(function(){
var e=byName[t.img.toLowerCase()];
if(opt.onProgress){try{opt.onProgress(++done,M.teams.length);}catch(x){}}
if(!e){rep.missing++;return null;}
if(e.usize>LIMITS.image){rep.bad++;return null;}
if(total+e.usize>LIMITS.unzipped){rep.over++;return null;}
total+=e.usize;
return entryBytes(u,e,LIMITS.image).then(function(b){
var info=sniff(b);
if(info&&info.svg){rep.svg++;return null;}
if(!info|| !info.w|| !info.h||info.w>LIMITS.srcPx||info.h>LIMITS.srcPx||info.w<8||info.h<8){rep.bad++;return null;}
return decode(b,info).then(function(img){
if(!img|| !img.blob){rep.bad++;return null;}
items.push({key:t.key,name:teamName(t.key),blob:img.blob,w:img.w,h:img.h,url:null});
rep.matched++;
return null;
});
}).then(null,function(){rep.bad++;return null;});
});
});
return chain.then(function(){return{ok:true,meta:M.meta,items:items,report:rep};});
},function(){return{error:'format'};});
}


function idb(){try{return root.indexedDB||null;}catch(e){return null;}}
var DBP=null;
function openDb(){
if(DBP)return DBP;
var I=idb();
if(!I)return P().reject(new Error('no idb'));
DBP=new(P())(function(res,rej){
var rq;
try{rq=I.open(DB_NAME,DB_V);}catch(e){rej(e);return;}
rq.onupgradeneeded=function(){var db=rq.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'key'});};
rq.onsuccess=function(){res(rq.result);};
rq.onerror=function(){rej(rq.error||new Error('open'));};
rq.onblocked=function(){rej(new Error('blocked'));};
});
DBP.then(null,function(){DBP=null;});
return DBP;
}
function tx(mode,fn){
return openDb().then(function(db){
return new(P())(function(res,rej){
var t=db.transaction(STORE,mode),st=t.objectStore(STORE),out=fn(st);
t.oncomplete=function(){res(out&&out.result!==undefined?out.result:true);};
t.onerror=function(){rej(t.error||new Error('tx'));};
t.onabort=function(){rej(t.error||new Error('abort'));};
});
});
}
var IDB_BACK={
all:function(){return tx('readonly',function(st){return st.getAll();});},
put:function(recs,drop){return tx('readwrite',function(st){(drop||[]).forEach(function(k){st['delete'](k);});recs.forEach(function(r){st.put(r);});});},
clear:function(){return tx('readwrite',function(st){st.clear();});}
};
function memBack(){
var m={};
return{
all:function(){return P().resolve(Object.keys(m).map(function(k){return m[k];}));},
put:function(recs,drop){(drop||[]).forEach(function(k){delete m[k];});recs.forEach(function(r){m[r.key]=r;});return P().resolve(true);},
clear:function(){m={};return P().resolve(true);},
_m:function(){return m;}
};
}
var BACK=null;
function back(){return BACK||(BACK=idb()?IDB_BACK:memBack());}


var REC={},META=null,LOADP=null,REV={n:0};
function urlFor(blob){try{return root.URL&&typeof root.URL.createObjectURL==='function'?root.URL.createObjectURL(blob):'';}catch(e){return'';}}
function revoke(u){try{if(u&&root.URL&&typeof root.URL.revokeObjectURL==='function')root.URL.revokeObjectURL(u);}catch(e){}}
function lsGet(k){try{return root.localStorage?root.localStorage.getItem(k):null;}catch(e){return null;}}
function lsSet(k,v){try{if(root.localStorage){if(v===null)root.localStorage.removeItem(k);else root.localStorage.setItem(k,v);}}catch(e){}}
function flagRead(){var o=null;try{o=JSON.parse(lsGet(FLAG)||'null');}catch(e){o=null;}return isObj(o)?o:null;}
function changed(){
REV.n++;NAMES=null;
var n=Object.keys(REC).length;
lsSet(FLAG,n?JSON.stringify({n:n,name:META&&META.name||'',author:META&&META.author||'',at:META&&META.at||0}):null);
try{if(TC.Crests&&typeof TC.Crests.clearCache==='function')TC.Crests.clearCache();}catch(e){}
try{if(root.document&&typeof root.CustomEvent==='function')root.document.dispatchEvent(new root.CustomEvent('tonk:logos',{detail:{n:n}}));}catch(e2){}
}
function take(list){
Object.keys(REC).forEach(function(k){revoke(REC[k].url);});
REC={};META=null;
(list||[]).forEach(function(r){
if(!r|| !r.key|| !r.blob)return;
if(r.key==='#meta'){META={name:r.name||'',author:r.author||'',at:r.at||0,n:r.n|0};return;}
var k=tkey(r.key);
if(!k)return;
REC[k]={key:k,src:r.src==='own'?'own':'pack',w:r.w|0,h:r.h|0,at:r.at||0,url:urlFor(r.blob)};
});
}

function load(force){
if(LOADP&& !force)return LOADP;
LOADP=back().all().then(function(list){

take((list||[]).map(function(r){return r&&r.key==='#meta'?{key:'#meta',blob:1,name:r.name,author:r.author,at:r.at,n:r.n}:r;}));
changed();
return Object.keys(REC).length;
},function(){take([]);return 0;});
return LOADP;
}

function ready(){var f=flagRead();return f&&f.n?load():P().resolve(0);}

function on(){for(var k in REC)if(has(REC,k))return true;return false;}
function count(){return Object.keys(REC).length;}
function keys(){return Object.keys(REC).sort();}
function info(k){var r=REC[tkey(k)];return r?{key:r.key,src:r.src,w:r.w,h:r.h,at:r.at}:null;}
function urlOf(k){var r=REC[tkey(k)];return r?r.url:'';}
function meta(){return META?{name:META.name,author:META.author,at:META.at,n:META.n}:null;}


var NAMES=null,NAMES_AT='';
function norm(n){return str(n).toLowerCase().replace(/[^a-z0-9]+/g,'');}
function namesStamp(){var N=NP(),w='';try{w=TC.ProData&&TC.ProData.world?TC.ProData.world():'';}catch(e){w='';}return REV.n+'|'+(N&&N.rev?N.rev.n:0)+'|'+w;}
function names(){
var st=namesStamp();
if(NAMES&&NAMES_AT===st)return NAMES;
var m={},N=NP();
Object.keys(REC).forEach(function(k){
var v=null,sh=null;
try{v=N&&N.teamView?N.teamView(k):null;sh=N&&N.shipped?N.shipped(k):null;}catch(e){v=null;}

var women= /:f$/.test(k),wn= /\|f$/.test(st);
if(k.indexOf('tpl:')===0&&women!==wn)return;
[v&&v.name,sh&&sh.name].forEach(function(nm){var x=norm(nm);if(x&& !m[x])m[x]=k;});
});
NAMES=m;NAMES_AT=st;
return m;
}

function keyFor(team,nat){
if(!on())return'';
if(nat){var nk='nat:'+str(nat).toUpperCase().slice(0,3);return REC[nk]?nk:'';}
if(!team)return'';
if(typeof team==='object'&&typeof team.packKey==='string'&&REC[team.packKey])return team.packKey;
if(typeof team==='object'&&team.edited)return'';
var nm=typeof team==='object'?(team.name||team.shortName||team.short||team.id):team;
return names()[norm(nm)]||'';
}
function markupFor(team,size,nat){
var k=keyFor(team,nat),r=k?REC[k]:null;
if(!r|| !r.url)return'';
size=size==='sm'||size==='lg'?size:'md';
return'<img class="tc-crest tc-crest--'+size+' tc-crest--logo" src="'+r.url.replace(/"/g,'')+'" alt="" aria-hidden="true" draggable="false" decoding="async">';
}
function nodeFor(team,size,nat){
var k=keyFor(team,nat),r=k?REC[k]:null,doc=root.document;
if(!r|| !r.url|| !doc)return null;
size=size==='sm'||size==='lg'?size:'md';
var im=doc.createElement('img');
im.className='tc-crest tc-crest--'+size+' tc-crest--logo';
im.alt='';im.setAttribute('aria-hidden','true');im.draggable=false;im.decoding='async';
im.src=r.url;
return im;
}



function applyPack(r){
if(!r|| !r.ok|| !r.items)return P().resolve({error:'format'});
var at=Date.now(),recs=[],drop=[],inPack={};
r.items.forEach(function(it){inPack[it.key]=1;recs.push({key:it.key,blob:it.blob,src:'pack',w:it.w,h:it.h,at:at});});
Object.keys(REC).forEach(function(k){if(REC[k].src==='pack'&& !inPack[k])drop.push(k);});
recs.push({key:'#meta',name:r.meta&&r.meta.name||'',author:r.meta&&r.meta.author||'',at:at,n:r.items.length});
return back().put(recs,drop).then(function(){discard(r);return load(true);}).then(function(n){return{ok:true,n:r.items.length,total:n};},function(){return{error:'store'};});
}

function discard(r){if(r&&r.items)r.items.forEach(function(it){if(it.url){revoke(it.url);it.url=null;}});}

function setOwn(key,buf,opt){
opt=opt||{};
key=tkey(key);
if(!key|| !knownTeam(key))return P().resolve({error:'key'});
var u=buf instanceof Uint8Array?buf:buf?new Uint8Array(buf):null;
if(!u|| !u.length)return P().resolve({error:'bad'});
if(u.length>LIMITS.image)return P().resolve({error:'too_big'});
var inf=sniff(u);
if(inf&&inf.svg)return P().resolve({error:'svg'});
if(!inf|| !inf.w|| !inf.h||inf.w>LIMITS.srcPx||inf.h>LIMITS.srcPx||inf.w<8||inf.h<8)return P().resolve({error:'bad'});
var decode=typeof opt.decode==='function'?opt.decode:decodeDefault;
return decode(u,inf).then(function(img){
if(!img|| !img.blob)return{error:'bad'};
return back().put([{key:key,blob:img.blob,src:'own',w:img.w,h:img.h,at:Date.now()}]).then(function(){return load(true);}).then(function(){return{ok:true};});
},function(){return{error:'bad'};}).then(null,function(){return{error:'store'};});
}
function reset(key){
key=tkey(key);
if(!REC[key])return P().resolve({ok:true});
return back().put([],[key]).then(function(){return load(true);}).then(function(){return{ok:true};},function(){return{error:'store'};});
}
function removeAll(){
return back().clear().then(function(){return load(true);}).then(function(){return{ok:true};},function(){return{error:'store'};});
}




function pickFile(max){
var doc=root.document;
if(!doc|| !doc.createElement||typeof root.FileReader!=='function')return P().resolve({error:'none'});
max=max||LIMITS.file;
return new(P())(function(resolve){
var inp=doc.createElement('input'),done=false;
inp.type='file';
inp.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;';
var finish=function(v){if(done)return;done=true;try{if(inp.parentNode)inp.parentNode.removeChild(inp);}catch(e){}resolve(v);};
inp.addEventListener('change',function(){
var f=inp.files&&inp.files[0];
if(!f){finish({error:'cancelled'});return;}
if(f.size>max){finish({error:'too_big'});return;}
var fr=new root.FileReader();
fr.onload=function(){finish({buf:fr.result,name:str(f.name),size:f.size});};
fr.onerror=function(){finish({error:'read'});};
fr.readAsArrayBuffer(f);
});
inp.addEventListener('cancel',function(){finish({error:'cancelled'});});
(doc.body||doc.documentElement).appendChild(inp);
inp.click();
});
}
function seen(){return lsGet(SEEN)==='1';}
function markSeen(){lsSet(SEEN,'1');}


function slugKey(k){return str(k).replace(/:/g,'-').replace(/[^A-Za-z0-9_-]/g,'');}
function kitOf(key){
var PD=TC.ProData,k=String(key).split(':'),t=null;
try{
if(k[0]==='dom')t=PD.province(k[1]);else if(k[0]==='tpl')t=PD.franchise(k[1]);else if(k[0]==='club')t=PD.club(k[1]);
else if(k[0]==='ofl')t=PD.overseas(k[1]);else if(k[0]==='qp'&&TC.Data)t=TC.Data.getTeam(k[1]);
}catch(e){t=null;}
return t&&t.kit?t.kit:null;
}

function templateKeys(){
var N=NP(),out=[],seenK={};
if(!N||typeof N.teamKeys!=='function')return out;
['nat','dom','tpl','club','qp'].forEach(function(g){
(N.teamKeys(g)||[]).forEach(function(v){
if(!v||seenK[v.key])return;
seenK[v.key]=1;
out.push({key:v.key,name:str(v.shipped&&v.shipped.name||v.name),now:str(v.name),code:v.code||''});
});
});
return out;
}
function crestPng(t){
var C=TC.Crests,doc=root.document,mk='';
try{
if(C)mk=t.key.indexOf('nat:')===0?C.nationMarkup(t.key.slice(4),'lg'):C.markup({name:t.now,code:t.code,kit:kitOf(t.key)},'lg');
}catch(e){mk='';}
if(!mk|| !doc)return P().resolve(null);
mk=mk.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="223" height="256" ');
return new(P())(function(res){
var im=new root.Image();
im.onload=function(){
var cv=CANVAS||(CANVAS=doc.createElement('canvas'));
cv.width=LIMITS.px;cv.height=LIMITS.px;
var cx=cv.getContext('2d');
cx.clearRect(0,0,LIMITS.px,LIMITS.px);
cx.drawImage(im,Math.round((LIMITS.px-223)/2),0,223,256);
toBlob(cv,'image/png').then(function(b){
if(!b){res(null);return;}
if(typeof b.arrayBuffer==='function')b.arrayBuffer().then(function(ab){res(new Uint8Array(ab));},function(){res(null);});
else{var fr=new root.FileReader();fr.onload=function(){res(new Uint8Array(fr.result));};fr.onerror=function(){res(null);};fr.readAsArrayBuffer(b);}
});
};
im.onerror=function(){res(null);};
im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(mk);
});
}
var README=[
'MATCHDAY CRICKET LOGO PACK TEMPLATE',
'',
'Every side in the game is listed in manifest.json, with the game\'s own name and its crest in images/.',
'To make a pack: put your own picture in images/ in place of a crest, with the same file name',
'(PNG, JPG or WEBP; square looks best; 256 pixels is plenty; no SVG).',
'Remove the lines of the sides you do not change, then zip the folder (manifest.json at the top).',
'In the game: Settings, MORE, NAMES, LOGOS, PICK A FILE. You see every logo before you apply it.',
'Limits: 20 MB, 600 pictures.',
'',
LINE
].join('\r\n');

function makeTemplate(onProgress){
var list=templateKeys(),files=[],teams={},chain=P().resolve(),done=0;
list.forEach(function(t){
chain=chain.then(function(){
return crestPng(t).then(function(png){
var img=slugKey(t.key)+'.png';
teams[t.key]={img:img,team:t.name};
if(png)files.push({name:'images/'+img,data:png});
done++;
if(onProgress){try{onProgress(done,list.length);}catch(e){}}
});
});
});
return chain.then(function(){
var man={kind:KIND,v:VERSION,name:'My logos',author:'',note:'Each side: its key, the picture in images/, and the game\'s own name (team, for you to read; the game ignores it).',teams:teams};
files.unshift({name:'README.txt',data:enc(README)},{name:'manifest.json',data:enc(JSON.stringify(man,null,1))});
var z=zip(files);
return{blob:new root.Blob([z],{type:'application/zip'}),name:'tonk-logos-template.tonkpack',n:list.length,bytes:z.length};
});
}

TC.LogoPack={
KIND:KIND,VERSION:VERSION,LIMITS:LIMITS,LINE:LINE,FLAG:FLAG,DB:DB_NAME,rev:REV,
ready:ready,load:load,on:on,count:count,keys:keys,has:function(k){return!!REC[tkey(k)];},info:info,urlOf:urlOf,meta:meta,
keyFor:keyFor,markupFor:markupFor,nodeFor:nodeFor,
readPack:readPack,applyPack:applyPack,discard:discard,setOwn:setOwn,reset:reset,removeAll:removeAll,
makeTemplate:makeTemplate,templateKeys:templateKeys,pickFile:pickFile,seen:seen,markSeen:markSeen,
_zip:zip,_unzip:unzip,_inflate:inflate,_sniff:sniff,_manifest:manifest,_crc32:crc32,
_useMemory:function(){BACK=memBack();LOADP=null;take([]);REV.n++;NAMES=null;return BACK;}
};
try{ready();}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
