
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var PREFIX='TONKXI',VERSION=1,KIT_KEY='tonk.xikit.v1',UNDO_KEY='tonk.xi.undo.v1';
var A32='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
var LIMITS={chars:1400,men:11,side:28,short:16,name:24};


var PALETTE=[
{id:'navy',shirt:'#1E3563',accent:'#C8F03C',trim:'#F4ECD8'},
{id:'maroon',shirt:'#7A1C2E',accent:'#F2B705',trim:'#F4ECD8'},
{id:'forest',shirt:'#1F5F3A',accent:'#F4ECD8',trim:'#F2C230'},
{id:'sky',shirt:'#6FB7E8',accent:'#1B2A55',trim:'#F7F5EF'},
{id:'black',shirt:'#16181D',accent:'#F06FA6',trim:'#F4ECD8'},
{id:'orange',shirt:'#F36C21',accent:'#1B2A55',trim:'#F7F5EF'},
{id:'royal',shirt:'#1C5FB8',accent:'#D7263D',trim:'#F7F5EF'},
{id:'cream',shirt:'#F3F0E6',accent:'#1F5F3A',trim:'#B81E2A'},
{id:'purple',shirt:'#4B2A7B',accent:'#B9A3E3',trim:'#F2C230'},
{id:'red',shirt:'#B81E2A',accent:'#16181D',trim:'#F4ECD8'},
{id:'teal',shirt:'#0F7B7B',accent:'#E8D9A8',trim:'#16181D'},
{id:'gold',shirt:'#F2C230',accent:'#1F5F3A',trim:'#16181D'}
];
var DESIGNS_DEF=['panels','sides','hoop','sash','yoke','chevron','fade','stripes','classic','halves'];

function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function safe(f,d){try{var v=f();return v===undefined?d:v;}catch(e){return d;}}
function NP(){return TC.NamePack||null;}
function DT(){return TC.Data||null;}
function designs(){var K=TC.Kits;return K&&Array.isArray(K.DESIGNS)&&K.DESIGNS.length?K.DESIGNS.slice():DESIGNS_DEF.slice();}
function isHex(v){return typeof v==='string'&& /^#[0-9A-Fa-f]{6}$/.test(v);}
function fnv(s){
var h=0x811c9dc5;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
return h>>>0;
}


function storage(){try{var S=TC.Saves;return S&&typeof S.getItem==='function'?S:(root.localStorage||null);}catch(e){return null;}}
function rawGet(k){try{var s=storage(),v=s?s.getItem(k):null;return v===undefined?null:v;}catch(e){return null;}}
function rawSet(k,v){try{var s=storage();return!!s&&s.setItem(k,v)!==false;}catch(e){return false;}}
function rawDel(k){try{var s=storage();if(s)s.removeItem(k);return true;}catch(e){return false;}}
function readJson(k){var t=rawGet(k);if(!t)return null;try{return JSON.parse(t);}catch(e){return null;}}


function utf8(s){return unescape(encodeURIComponent(s));}
function unutf8(b){return decodeURIComponent(escape(b));}

function encode32(bin){
var out='',buf=0,bits=0;
for(var i=0;i<bin.length;i++){
buf=((buf<<8)|(bin.charCodeAt(i)&255))&0xFFFF;bits+=8;
while(bits>=5){out+=A32.charAt((buf>>>(bits-5))&31);bits-=5;}
}
if(bits>0)out+=A32.charAt((buf<<(5-bits))&31);
return out;
}

function val32(c){
c=c.toUpperCase();
if(c==='O')c='0';
else if(c==='I'||c==='L')c='1';
return A32.indexOf(c);
}

function decode32(s){
var out='',buf=0,bits=0;
for(var i=0;i<s.length;i++){
var v=val32(s.charAt(i));
if(v<0)return null;
buf=((buf<<5)|v)&0xFFFF;bits+=5;
if(bits>=8){out+=String.fromCharCode((buf>>>(bits-8))&255);bits-=8;}
}
return out;
}
function check(words){var x=fnv(words)%1024;return A32.charAt(x>>5)+A32.charAt(x&31);}

function grouped(body){var g=[];for(var i=0;i<body.length;i+=5)g.push(body.slice(i,i+5));return g.join('-');}


function playNowSide(id){var D=DT();if(!D|| !D.TEAMS)return null;for(var i=0;i<D.TEAMS.length;i++)if(D.TEAMS[i].id===id)return D.TEAMS[i];return null;}
function nationSide(id){
var D=DT();
if(!D||typeof D.nationalTeams!=='function'|| !/^[A-Z]{3}$/.test(String(id)))return null;
var list=safe(function(){return D.nationalTeams();},[])||[];
for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];
return null;
}
function sideOf(id){id=String(id||'').toUpperCase();return playNowSide(id)||nationSide(id);}
function keyOf(t){return t.national?'nat:'+t.id:'qp:'+t.id;}

function manId(t,p,i){return t.national?String(p.id||''):'qp:'+t.id+':'+i;}
function slotOf(t,p,i){return t.national?String(p.id||'').replace(/^rd-/,''):String(i);}
function guardHit(s){var G=TC.NameGuard;return!!(G&&typeof G.hit==='function'&&safe(function(){return G.hit(String(s));},null));}
function shortOf(name){var N=NP();return N&&typeof N.shortOf==='function'?N.shortOf(name):String(name||'').split(/\s+/).pop().toUpperCase();}
function clean(s,max){
var N=NP();
if(N&&typeof N.cleanName==='function')return N.cleanName(s,max);
var t=typeof s==='string'?s.replace(/[\u0000-\u001f|=~<>{}\[\]\\`"$^*#@%;]/g,'').replace(/\s+/g,' ').trim().slice(0,max):'';
return t.replace(/[\s0-9.,'\-&()!?:\/+_]/g,'').length>=2?t:'';
}


function view(id){
var t=sideOf(id),N=NP();
if(!t)return null;
var key=keyOf(t),sh=N&&typeof N.shipped==='function'?N.shipped(key):null;
var v={id:t.id,key:key,national: !!t.national,name:t.name,short:t.short||t.name,kit:kitNow(t),
shippedName:sh?sh.name:t.name,shippedShort:sh?sh.short:(t.short||t.name),players:[]};
(t.players||[]).slice(0,LIMITS.men).forEach(function(p,i){
var mid=manId(t,p,i),sp=N&&typeof N.shippedPlayer==='function'?N.shippedPlayer(mid):null;
var pe=N&&typeof N.player==='function'?N.player(mid):null;
v.players.push({slot:slotOf(t,p,i),id:mid,name:p.name,short:p.short||shortOf(p.name),
shipped:sp?sp.name:p.name,shippedShort:sp?sp.short:(p.short||shortOf(p.name)),edited: !!(pe&&pe.name)});
});
return v;
}


var SHIPK={};
function kitStore(){var o=readJson(KIT_KEY);return isObj(o)&&isObj(o.k)?o:{v:1,k:{}};}
function cleanKit(k){
if(!isObj(k))return null;
var d=designs();
if(!isHex(k.shirt)|| !isHex(k.accent)|| !isHex(k.trim)||d.indexOf(k.design)<0)return null;
return{design:k.design,shirt:k.shirt.toUpperCase(),accent:k.accent.toUpperCase(),trim:k.trim.toUpperCase()};
}
function shade(hex,f){
var n=parseInt(hex.slice(1),16),r=Math.round(((n>>16)&255)*f),g=Math.round(((n>>8)&255)*f),b=Math.round((n&255)*f);
return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1).toUpperCase();
}

function kitOf(id){var s=kitStore(),k=s.k[String(id||'').toUpperCase()];return cleanKit(k);}
function kitNow(t){var k=t&&t.kit?t.kit:(t&&t.shirt?t:{});
return{design:k.design||'panels',shirt:k.shirt||'#1E3563',accent:k.accent||'#C8F03C',trim:k.trim||k.accent||'#F4ECD8'};}
function sameKit(a,b){return!!a&& !!b&&a.design===b.design&&a.shirt===b.shirt&&a.accent===b.accent&&a.trim===b.trim;}

function applyKits(){
var D=DT(),s=kitStore(),n=0;
if(!D|| !D.TEAMS)return 0;
D.TEAMS.forEach(function(t){
if(!t.kit)return;
if(!SHIPK[t.id])SHIPK[t.id]=JSON.parse(JSON.stringify(t.kit));
var base=SHIPK[t.id],k=cleanKit(s.k[t.id]),want=JSON.parse(JSON.stringify(base));
if(k&& !sameKit(k,kitNow(base))){
want.design=k.design;want.shirt=k.shirt;want.accent=k.accent;want.trim=k.trim;
want.cap=k.shirt;want.helmet=shade(k.shirt,0.62);
if(want.altDesign===k.design|| !want.altDesign)want.altDesign=k.design==='panels'?'sides':'panels';
['altShirt','altAccent','altTrim'].forEach(function(x){delete want[x];});
}
var cur=JSON.stringify(t.kit),nw=JSON.stringify(want);
if(cur!==nw){
Object.keys(t.kit).forEach(function(x){delete t.kit[x];});
for(var x in want)if(has(want,x))t.kit[x]=want[x];
n++;
}
});
if(n){try{if(TC.Crests&&typeof TC.Crests.clearCache==='function')TC.Crests.clearCache();}catch(e){}}
return n;
}

function setKit(id,kit){
id=String(id||'').toUpperCase();
var t=playNowSide(id);
if(!t)return{error:'side'};
var s=kitStore();
if(kit===null||kit===undefined)delete s.k[id];
else{
var k=cleanKit(kit);
if(!k)return{error:'kit'};
if(!SHIPK[id]&&t.kit)SHIPK[id]=JSON.parse(JSON.stringify(t.kit));
if(SHIPK[id]&&sameKit(k,kitNow(SHIPK[id])))delete s.k[id];else s.k[id]=k;
}
if(Object.keys(s.k).length)rawSet(KIT_KEY,JSON.stringify({v:1,k:s.k}));else rawDel(KIT_KEY);
applyKits();
return{ok:true};
}
function shippedKit(id){var t=playNowSide(id);if(!t)return null;if(!SHIPK[t.id]&&t.kit)SHIPK[t.id]=JSON.parse(JSON.stringify(t.kit));return SHIPK[t.id]?kitNow(SHIPK[t.id]):null;}


function make(id){
var v=view(id);
if(!v)return null;
var parts=[v.id,'','',''],names=0,skipped=0;
if(v.name!==v.shippedName&& !guardHit(v.name))parts[1]=clean(v.name,LIMITS.side);
if(v.short!==v.shippedShort&& !guardHit(v.short))parts[2]=clean(v.short,LIMITS.short);
var ownKit= !v.national?kitOf(v.id):null;
if(ownKit)parts[3]=[ownKit.design,ownKit.shirt.slice(1),ownKit.accent.slice(1),ownKit.trim.slice(1)].join('.');
v.players.forEach(function(p){
if(!p.edited||p.name===p.shipped)return;
if(guardHit(p.name)){skipped++;return;}
var nm=clean(p.name,LIMITS.name);
if(!nm)return;
var sh=clean(p.short,LIMITS.short);
parts.push(p.slot+'='+nm+(sh&&sh!==shortOf(nm)?'~'+sh:''));
names++;
});
var words=parts.join('|').replace(/\|+$/,''),body=encode32(utf8(words))+check(words);
var code=PREFIX+VERSION+'-'+grouped(body);
var who=v.name;
var text='My Matchday Cricket XI: '+who+'.\nPaste this into Matchday Cricket: PLAY NOW, QUICK MATCH, YOUR XI.\n'+code;
var Sh=TC.Share;
if(Sh&&typeof Sh.withLink==='function')text=Sh.withLink(text,'xi');
return{code:code,text:text,names:names,kit: !!ownKit,side: !!(parts[1]||parts[2]),skipped:skipped,id:v.id};
}


var FIND= /TONKXI\s*(\d{1,2})[\s\-]*([0-9A-Za-z][0-9A-Za-z \t\-]*)/i;
function find(text){return typeof text==='string'&&FIND.test(text);}
function parseWords(words){
var a=words.split('|');
if(!a[0]|| !/^[A-Z]{3}$/.test(a[0]))return{error:'format'};
var t=sideOf(a[0]);
if(!t)return{error:'side'};
var xi={id:t.id,national: !!t.national,name:'',short:'',kit:null,players:{}},rep={names:0,skipped:0,unknown:0,bad:0};
if(a[1]){var nm=clean(a[1],LIMITS.side);if(nm&& !guardHit(nm))xi.name=nm;else if(nm)rep.skipped++;else rep.bad++;}
if(a[2]){var sh=clean(a[2],LIMITS.short);if(sh&& !guardHit(sh))xi.short=sh;else if(sh)rep.skipped++;else rep.bad++;}
if(a[3]&& !t.national){
var kp=a[3].split('.'),k=kp.length===4?cleanKit({design:kp[0],shirt:'#'+kp[1],accent:'#'+kp[2],trim:'#'+kp[3]}):null;
if(k)xi.kit=k;else rep.bad++;
}
var slots={};
(t.players||[]).slice(0,LIMITS.men).forEach(function(p,i){slots[slotOf(t,p,i)]=i;});
for(var j=4;j<a.length;j++){
if(!a[j])continue;
if(Object.keys(xi.players).length>=LIMITS.men){rep.bad++;continue;}
var eq=a[j].indexOf('='),slot=eq>0?a[j].slice(0,eq):'',rest=eq>0?a[j].slice(eq+1):'';
if(!has(slots,slot)){if(slot)rep.unknown++;else rep.bad++;continue;}
var til=rest.indexOf('~'),name=clean(til>=0?rest.slice(0,til):rest,LIMITS.name),shrt=til>=0?clean(rest.slice(til+1),LIMITS.short):'';
if(!name){rep.bad++;continue;}
if(guardHit(name)){rep.skipped++;continue;}
xi.players[slot]={name:name,short:shrt?shrt.toUpperCase():shortOf(name)};
rep.names++;
}
return{ok:true,xi:xi,report:rep};
}
function read(text){
if(typeof text!=='string'|| !text.replace(/\s+/g,''))return{error:'empty'};
if(text.length>20000)text=text.slice(0,20000);
var m=FIND.exec(text);
if(!m)return{error:'none'};
if(+m[1]!==VERSION)return{error: +m[1]>VERSION?'version':'format'};

var cand=m[2].replace(/[\s\-]+$/,'');
if(cand.length>LIMITS.chars)cand=cand.slice(0,LIMITS.chars);
var tries=0,why='check';
while(cand&&tries++ <12){
var body=cand.replace(/[\s\-]+/g,'');
if(body.length>=3){
var bin=decode32(body.slice(0,-2));
if(bin===null)why='format';
else{
var words=null;
try{words=unutf8(bin);}catch(e){words=null;}
if(words!==null&&check(words).toUpperCase()===body.slice(-2).toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1'))return parseWords(words);
}
}
var sp=cand.search(/\s+\S*$/);
if(sp<=0)break;
cand=cand.slice(0,sp);
}
return{error:why};
}


function wantFor(r){
var v=view(r.xi.id);
if(!v)return null;
var out={v:v,name:r.xi.name||v.shippedName,short:r.xi.short||v.shippedShort,kit:v.national?null:(r.xi.kit||shippedKit(v.id)),players:[]};
v.players.forEach(function(p){
var w=r.xi.players[p.slot];
out.players.push({id:p.id,slot:p.slot,name:w?w.name:p.shipped,short:w?w.short:p.shippedShort,was:p.name,wasEdited:p.edited});
});
return out;
}

function preview(r){
if(!r|| !r.ok)return null;
var w=wantFor(r);
if(!w)return null;
var v=w.v,ch={names:0,side:false,kit:false,mine:0};
w.players.forEach(function(p){if(p.name!==p.was){ch.names++;if(p.wasEdited)ch.mine++;}});
ch.side=w.name!==v.name||w.short!==v.short;
ch.kit= !v.national&& !!w.kit&& !sameKit(w.kit,v.kit);
var mineKit= !v.national&& !!kitOf(v.id);
var mineSide=v.name!==v.shippedName||v.short!==v.shippedShort;
return{id:v.id,national:v.national,name:w.name,short:w.short,kit:w.kit||v.kit,players:w.players.map(function(p){return{name:p.name,short:p.short,changed:p.name!==p.was};}),
changes:ch,same: !ch.names&& !ch.side&& !ch.kit,overwrites:{men:ch.mine,side:mineSide&&ch.side,kit:mineKit&&ch.kit},
sideName:v.name,report:r.report};
}
function snapshot(v){
var N=NP(),snap={id:v.id,at:Date.now(),team:null,men:{},kit:v.national?null:kitOf(v.id)};
snap.team=N&&typeof N.team==='function'?N.team(v.key):null;
v.players.forEach(function(p){var e=N&&typeof N.player==='function'?N.player(p.id):null;snap.men[p.id]=e&&e.name?{name:e.name,short:e.short}:null;});
return snap;
}
function write(v,team,men,kit){
var N=NP();
if(N&&typeof N.setTeam==='function')N.setTeam(v.key,{name:team&&team.name?team.name:'',short:team&&team.short?team.short:''});
v.players.forEach(function(p){
var m=men[p.id];
if(N&&typeof N.setPlayer==='function')N.setPlayer(p.id,m&&m.name?{name:m.name,short:m.short||''}:{name:''});
});
if(!v.national)setKit(v.id,kit||null);
}

function apply(r){
var w=r&&r.ok?wantFor(r):null;
if(!w)return{error:'format'};
var v=w.v;
rawSet(UNDO_KEY,JSON.stringify(snapshot(v)));
var men={};
w.players.forEach(function(p,i){var s=v.players[i];men[p.id]=s&&p.name===s.shipped&&p.short===s.shippedShort?null:{name:p.name,short:p.short};});
write(v,{name:w.name!==v.shippedName?w.name:'',short:w.short!==v.shippedShort?w.short:''},men,w.kit&& !sameKit(w.kit,shippedKit(v.id)||{})?w.kit:null);
return{ok:true,id:v.id};
}
function canUndo(){var u=readJson(UNDO_KEY);return!!(isObj(u)&&u.id&&sideOf(u.id));}
function undo(){
var u=readJson(UNDO_KEY);
if(!isObj(u)|| !u.id)return{error:'none'};
var v=view(u.id);
if(!v){rawDel(UNDO_KEY);return{error:'none'};}
write(v,isObj(u.team)?u.team:null,isObj(u.men)?u.men:{},cleanKit(u.kit));
rawDel(UNDO_KEY);
return{ok:true,id:v.id};
}

var API=TC.ShareXI={
PREFIX:PREFIX+VERSION,VERSION:VERSION,KIT_KEY:KIT_KEY,UNDO_KEY:UNDO_KEY,PALETTE:PALETTE,LIMITS:LIMITS,
designs:designs,view:view,make:make,read:read,find:find,preview:preview,apply:apply,undo:undo,canUndo:canUndo,
kitOf:kitOf,setKit:setKit,shippedKit:shippedKit,applyKits:applyKits,encode32:encode32,decode32:decode32,check:check,
_reset:function(){SHIPK={};}
};
try{applyKits();}catch(e){}


var doc=root.document;
if(!doc||typeof doc.createElement!=='function')return;

function h(tag,cls,attrs,kids){
var e=doc.createElement(tag);
if(cls)e.className=cls;
if(attrs)for(var k in attrs)if(has(attrs,k)&&attrs[k]!==null&&attrs[k]!==undefined){
if(k==='text')e.textContent=attrs[k];
else if(k==='html')e.innerHTML=attrs[k];
else e.setAttribute(k,attrs[k]);
}
(kids||[]).forEach(function(c){if(c)e.appendChild(typeof c==='string'?doc.createTextNode(c):c);});
return e;
}
function onTap(el,fn){el.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{fn(ev);}catch(e){if(root.console)root.console.warn('[TC.ShareXI]',e);}});return el;}
function sfx(id){try{if(TC.Audio&&typeof TC.Audio.play==='function')TC.Audio.play(id);}catch(e){}}
function btn(cls,label,fn,fid){return onTap(h('button','btn '+cls,{type:'button','data-fid':fid||null},[h('span',null,{text:label})]),function(){sfx('ui_tap');fn();});}
function crestEl(v,size){
var C=TC.Crests,box=h('span','sx-crest',{'aria-hidden':'true'});
if(v.national){
var F=TC.Flags;
var fl=F&&typeof F.el==='function'?safe(function(){return F.el(v.id,{w:56,h:37,rounded:3});},null):null;
if(fl){box.classList.add('sx-crest--flag');box.appendChild(fl);return box;}
}
var mk=C&&typeof C.markup==='function'?safe(function(){return C.markup({name:v.name,code:v.id,kit:v.kit},size||'lg');},''):'';
if(mk)box.innerHTML=mk;else box.appendChild(h('b',null,{text:String(v.short||v.id).slice(0,1)}));
return box;
}
function shirt(kit,px){var K=TC.Kits;var s=K&&typeof K.shirtSvg==='function'?safe(function(){return K.shirtSvg(kit,px||30);},''):'';return h('span','sx-shirt',{'aria-hidden':'true',html:s});}
function nameRow(p,i,changed){
return h('li','sx-man'+(changed?' is-new':''),null,[h('b','sx-man-n num',{text:String(i+1)}),h('span','sx-man-t tc-name',{text:p.name})]);
}

var UI={el:null,onUse:null,team:null,tab:'share',last:null,code:'',showCode:false};
function isOpen(){return!!(UI.el&&UI.el.parentNode);}
function close(){
var el=UI.el;
UI.el=null;
if(el&&el.parentNode)el.parentNode.removeChild(el);
try{doc.removeEventListener('keydown',onKey,true);}catch(e){}
}
function onKey(ev){if(ev.key==='Escape'&&isOpen()){ev.stopPropagation();close();}}
var WHY={
empty:'Paste the whole message your friend sent. The code starts TONKXI1.',
none:'There is no XI code in that. It starts TONKXI1.',
version:'That code is from a newer Matchday Cricket. Update the game, then try it again.',
check:'That code is not complete. Copy the whole message again.',
format:'That code is not complete. Copy the whole message again.',
side:'That side is not in this version of the game.'
};
function plural(n,one,many){return n+' '+(n===1?one:many||one+'s');}


function render(keep){
if(!UI.el)return;
var body=UI.el.querySelector('.sx-body'),sc=UI.el.querySelector('.sx-scroll'),top=sc&&keep?sc.scrollTop:0;
body.innerHTML='';
var tabs=UI.el.querySelectorAll('.sx-tab');
for(var i=0;i<tabs.length;i++){var on=tabs[i].getAttribute('data-tab')===UI.tab;tabs[i].classList.toggle('is-on',on);tabs[i].setAttribute('aria-selected',on?'true':'false');}
if(UI.tab==='share')shareBody(body);else codeBody(body);
if(sc)sc.scrollTop=top;
}
function headInto(v){
var head=UI.el.querySelector('.sx-head');
head.innerHTML='';
head.appendChild(crestEl(v,'lg'));
head.appendChild(h('div','sx-head-t',null,[h('p','sx-eyebrow',{text:'YOUR XI'}),h('h3','sx-title',{text:String(v.name).toUpperCase()}),h('p','sx-sub',{text:v.national?'In its own colours':'Your Quick Play side'})]));
if(!v.national)head.appendChild(shirt(v.kit,40));
}
function shareBody(body){
var v=view(UI.team);
if(!v){body.appendChild(h('p','sx-note',{text:'Pick a side first.'}));return;}
headInto(v);
if(!v.national){
var cur=kitOf(v.id)||shippedKit(v.id)||v.kit,own=shippedKit(v.id);
var cols=h('div','sx-swatches',{role:'radiogroup','aria-label':'Kit colours'});
var list=[{id:'own',shirt:own.shirt,accent:own.accent,trim:own.trim}].concat(PALETTE);
list.forEach(function(c){
var on=c.shirt===cur.shirt&&c.accent===cur.accent&&c.trim===cur.trim;
var b=onTap(h('button','sx-swatch'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false','aria-label':c.id==='own'?'The club\'s own colours':c.id+' kit','data-fid':'xi-col-'+c.id,
style:'background:'+c.shirt+';box-shadow:inset 0 -9px 0 '+c.accent+', inset 0 0 0 2px '+c.trim},c.id==='own'?[h('i',null,{text:'OWN'})]:[]),function(){
sfx('ui_tap');
var k=c.id==='own'?null:{design:cur.design,shirt:c.shirt,accent:c.accent,trim:c.trim};
if(k&&own&&sameKit(k,own))k=null;
if(!k&&cur.design!==own.design)k={design:cur.design,shirt:own.shirt,accent:own.accent,trim:own.trim};
setKit(v.id,k);render(true);
});
cols.appendChild(b);
});
var dz=h('div','sx-designs',{role:'radiogroup','aria-label':'Kit design'});
designs().forEach(function(d){
var on=d===cur.design;
dz.appendChild(onTap(h('button','sx-design'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false','aria-label':d+' design','data-fid':'xi-des-'+d},
[shirt({design:d,shirt:cur.shirt,accent:cur.accent,trim:cur.trim},30)]),function(){
sfx('ui_tap');
var k={design:d,shirt:cur.shirt,accent:cur.accent,trim:cur.trim};
setKit(v.id,own&&sameKit(k,own)?null:k);render(true);
}));
});
body.appendChild(h('section','sx-sec',null,[h('h4','sx-k',{text:'THE KIT'}),cols,dz,h('p','sx-fine',{text:'Your side wears it in every match.'})]));
}
var mk=make(v.id);
UI.code=mk?mk.code:'';
var renamed=v.players.filter(function(p){return p.edited;}).length;
var what=mk?[mk.side?'its name':'',mk.names?plural(mk.names,'name'):'',mk.kit?'the kit':''].filter(Boolean):[];
var line=what.length?'It carries '+what.join(', ').replace(/, ([^,]*)$/,' and $1')+'. The crest comes with them.':
'Nothing changed yet, so it is short: your friend gets the side as it comes.';



body.insertBefore(h('p','sx-fine sx-what',{text:'SHARE IT sends your XI as a code. Your friend pastes it into ENTER A CODE. '+line}),body.firstChild);
var box=h('p','sx-code',{'data-fid':'xi-code','aria-label':'Your XI code',text:UI.code});
var hold=h('div','sx-codebox',null,[box,h('p','sx-fine',{text:'Hold the code to copy it.'})]);
hold.hidden= !UI.showCode;
var showB=btn('btn-secondary btn-sm sx-show',UI.showCode?'HIDE THE CODE':'SHOW THE CODE',function(){UI.showCode= !UI.showCode;render(true);},'xi-code-show');
showB.setAttribute('aria-expanded',UI.showCode?'true':'false');
var men=h('ol','sx-men',{'data-names':'plain','aria-label':'The XI'});
v.players.forEach(function(p,i){men.appendChild(nameRow(p,i,p.edited));});
body.appendChild(h('section','sx-sec',null,[h('h4','sx-k',{text:'THE XI'}),men,
h('p','sx-fine',{text:renamed?plural(renamed,'man','men')+' renamed. Rename more in Settings, MORE, NAMES.':'Rename them in Settings, MORE, NAMES.'})]));
body.appendChild(h('section','sx-sec',null,[h('h4','sx-k',{text:'THE CODE'}),showB,hold,
mk&&mk.skipped?h('p','sx-fine',{text:plural(mk.skipped,'name')+' left out: '+(mk.skipped===1?'it reads':'they read')+' like a real player\'s. Tonk! keeps to made-up names.'}):null]));
var foot=UI.el.querySelector('.sx-foot');
foot.innerHTML='';
var sh=btn('btn-primary btn-block','SHARE IT',function(){
var m2=make(v.id),S=TC.Share;
if(!m2)return;
var p=S&&typeof S.message==='function'?S.message(m2.text,'Matchday Cricket','xi'):null;
if(p&&typeof p.then==='function')p.then(function(how){
if(how==='copied')flash('Copied. Paste it into a message.');
else if(how==='failed'){UI.showCode=true;render(true);flash('No share sheet here. Hold the code to copy it.');}
},function(){});
},'xi-share');
sh.setAttribute('data-primary','');
foot.appendChild(sh);
}
function flash(t){var n=UI.el&&UI.el.querySelector('.sx-msg');if(n){n.textContent=t;n.hidden=false;}}
function codeBody(body){
var v0=view(UI.team);
if(v0)headInto(v0);
var input=h('textarea','sx-input',{rows:'3','aria-label':'Your friend\'s XI code',placeholder:'Paste the message here',spellcheck:'false',autocapitalize:'characters',autocomplete:'off','data-fid':'xi-input'});
var msg=h('p','sx-why',{role:'status','aria-live':'polite','data-fid':'xi-why'});
var prev=h('div','sx-prev',{'data-fid':'xi-preview'});
msg.hidden=true;prev.hidden=true;
body.appendChild(h('section','sx-sec',null,[h('h4','sx-k',{text:'YOUR FRIEND\'S CODE'}),input,msg]));
body.appendChild(prev);
var foot=UI.el.querySelector('.sx-foot');
foot.innerHTML='';
var go=btn('btn-primary btn-block','CHECK THE CODE',function(){run(true);},'xi-check');
go.setAttribute('data-primary','');
foot.appendChild(go);
function grow(){try{input.style.height='auto';input.style.height=Math.max(84,input.scrollHeight+4)+'px';}catch(e){}}
function run(final){
grow();
var raw=String(input.value||'');
if(!raw.replace(/\s+/g,'')){msg.hidden= !final;msg.textContent=final?WHY.empty:'';prev.hidden=true;return;}
var r=read(raw);
UI.last=r;
if(!r.ok){prev.hidden=true;prev.innerHTML='';msg.hidden= !(final||r.error!=='check');msg.textContent=WHY[r.error]||WHY.format;return;}
msg.hidden=true;
showPreview(r,prev,foot);
}
input.addEventListener('input',function(){run(false);});
input.addEventListener('keydown',function(ev){ev.stopPropagation();});
if(UI.paste){input.value=UI.paste;UI.paste='';run(true);}
else setTimeout(function(){try{if(isOpen())input.focus({preventScroll:true});}catch(e){}},300);
}
function showPreview(r,prev,foot){
var pv=preview(r);
prev.innerHTML='';
if(!pv){prev.hidden=true;return;}
prev.hidden=false;
var v={id:pv.id,national:pv.national,name:pv.name,short:pv.short,kit:pv.kit};
var men=h('ol','sx-men',{'data-names':'plain','aria-label':'Their XI'});
pv.players.forEach(function(p,i){men.appendChild(nameRow(p,i,p.changed));});
var rep=pv.report||{},notes=[];
if(rep.skipped)notes.push(plural(rep.skipped,'name')+' kept as the game has '+(rep.skipped===1?'it':'them')+': '+(rep.skipped===1?'it reads':'they read')+' like a real player\'s.');
if(rep.unknown)notes.push(plural(rep.unknown,'man')+' not in this version: skipped.');
var o=pv.overwrites,mine=[];
if(o.men)mine.push(plural(o.men,'renamed man','renamed men'));
if(o.side)mine.push('its name');
if(o.kit)mine.push('its kit');
var warn=mine.length?'It replaces your '+pv.sideName+': '+mine.join(', ').replace(/, ([^,]*)$/,' and $1')+'. You can undo it.':'';
prev.appendChild(h('div','sx-prev-head',null,[crestEl(v,'md'),h('div','sx-head-t',null,[h('p','sx-eyebrow',{text:'THEIR XI'}),h('h3','sx-title',{text:String(pv.name).toUpperCase()})]),!pv.national?shirt(pv.kit,36):null]));
prev.appendChild(men);
notes.forEach(function(t){prev.appendChild(h('p','sx-fine',{text:t}));});
if(pv.same)prev.appendChild(h('p','sx-fine sx-fine--ok',{text:'You have this XI already.'}));
else if(warn)prev.appendChild(h('p','sx-warn',{text:warn,'data-fid':'xi-warn'}));
foot.innerHTML='';
if(pv.same){
var useS=btn('btn-primary btn-block','PLAY AS THEM',function(){use(pv.id,false);},'xi-use');
useS.setAttribute('data-primary','');
foot.appendChild(useS);
return;
}
var b=btn(warn?'btn-danger btn-block':'btn-primary btn-block',warn?'REPLACE MY XI':'USE THIS XI',function(){
var res=apply(r);
if(res&&res.ok)use(pv.id,true);
},'xi-apply');
b.setAttribute('data-primary','');
foot.appendChild(b);
}
function use(id,changed){
var cb=UI.onUse;
UI.team=id;
UI.tab='share';
sfx('ui_confirm');
render();
if(changed)undoLine();
try{if(cb)cb(id);}catch(e){}
}
function undoLine(){
var m=UI.el&&UI.el.querySelector('.sx-msg');
if(!m)return;
m.innerHTML='';
m.hidden=false;
m.appendChild(h('span',null,{text:'Their XI is yours now.'}));
m.appendChild(onTap(h('button','sx-undo',{type:'button','data-fid':'xi-undo'},[h('span',null,{text:'UNDO'})]),function(){
var r=undo();
m.hidden=true;
if(r&&r.ok){render();try{if(UI.onUse)UI.onUse(r.id);}catch(e){}}
}));
}

function open(o){
o=o||{};
close();
UI.team=sideOf(o.team)?String(o.team).toUpperCase():(DT()&&DT().TEAMS?DT().TEAMS[0].id:'WST');
UI.tab=o.tab==='code'||o.paste?'code':'share';
UI.paste=typeof o.paste==='string'?o.paste:'';
UI.onUse=typeof o.onUse==='function'?o.onUse:null;
UI.showCode=false;
var tabs=h('div','sx-tabs',{role:'tablist'},[
onTap(h('button','sx-tab',{type:'button',role:'tab','data-tab':'share','data-fid':'xi-tab-share'},[h('span',null,{text:'YOUR XI'})]),function(){UI.tab='share';sfx('ui_tap');render();}),
onTap(h('button','sx-tab',{type:'button',role:'tab','data-tab':'code','data-fid':'xi-tab-code'},[h('span',null,{text:'ENTER A CODE'})]),function(){UI.tab='code';sfx('ui_tap');render();})
]);
var closeB=onTap(h('button','sx-close',{type:'button','aria-label':'Close','data-fid':'xi-close'},[h('span',null,{text:'×'})]),function(){sfx('ui_back');close();});
var card=h('div','sx-card',{role:'dialog','aria-modal':'true','aria-label':'Your XI'},[
h('div','sx-top',null,[tabs,closeB]),

h('div','sx-scroll',null,[h('div','sx-head'),h('div','sx-body')]),
h('p','sx-msg',{role:'status','aria-live':'polite',hidden:''}),
h('div','sx-foot')
]);
var scrim=onTap(h('div','sx-scrim'),function(){close();});
UI.el=h('div','tc-ui sx',{'data-sx':''},[scrim,card]);
(doc.getElementById('ui-root')||doc.body).appendChild(UI.el);
doc.addEventListener('keydown',onKey,true);
render();
return true;
}
API.open=open;
API.close=close;
API.isOpen=isOpen;
})(typeof window!=='undefined'?window:globalThis);
