
























































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var hasOwn=Object.prototype.hasOwnProperty;

var MAX_EVENTS=800,KEEP_EVENTS=300,KEEP_CHARS=90000;
var FILE_MAX=3*1024*1024,BUDGET=2900000;
var NOTE_MAX=140,SMALL=64*1024;
var REC_KEY='tonk.bugrec.v1';

var DOG_EVERY=500,STALL_MS=1500,STALL_REPORT_MS=5000,STALL_SUSPEND_MS=30000;


function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function isNum(v){return typeof v==='number'&&isFinite(v);}
function clip(s,n){
s=s===null||s===undefined?'':String(s).replace(/\s+/g,' ').replace(/^ | $/g,'');
return s.length>n?s.slice(0,n-1)+'\u2026':s;
}
function pad(n){n=String(n);return n.length<2?'0'+n:n;}
function fmtOv(balls){balls=Math.max(0,Math.floor(Number(balls)||0));return Math.floor(balls/6)+'.'+(balls%6);}
function perfNow(){try{return root.performance&&root.performance.now?root.performance.now():Date.now();}catch(e){return Date.now();}}
function safe(fn,d){try{var v=fn();return v===undefined?(d===undefined?null:d):v;}catch(e){return d===undefined?null:d;}}
function P(){return root.Promise;}
function hasCls(el,c){return!!(el&&el.classList&&el.classList.contains(c));}
function lsObj(){try{return root.localStorage||null;}catch(e){return null;}}
function lsGet(k){try{var L=lsObj();return L?L.getItem(k):null;}catch(e){return null;}}
function lsSet(k,v){try{var L=lsObj();if(!L)return false;L.setItem(k,v);return true;}catch(e){return false;}}

function utf8Len(s){
s=String(s);
var n=0,c;
for(var i=0;i<s.length;i++){
c=s.charCodeAt(i);
if(c<0x80)n+=1;
else if(c<0x800)n+=2;
else if(c>=0xD800&&c<=0xDBFF&&i+1<s.length){n+=4;i++;}
else n+=3;
}
return n;
}

function jsonSafe(v,cap){
if(v===null||v===undefined)return null;
var s;
try{s=JSON.stringify(v);}catch(e){return{error:'unserialisable: '+clip(e&&e.message,80)};}
if(typeof s!=='string')return null;
if(cap&&s.length>cap)return{truncated:true,chars:s.length,head:s.slice(0,Math.min(2000,cap))};
try{return JSON.parse(s);}catch(e2){return null;}
}


function Ring(max){this.max=Math.max(1,max|0);this.buf=[];this.head=0;this.dropped=0;}
Ring.prototype.push=function(e){
if(this.buf.length<this.max)this.buf.push(e);
else{this.buf[this.head]=e;this.head=(this.head+1)%this.max;this.dropped++;}
return e;
};
Ring.prototype.list=function(){
return this.buf.length<this.max?this.buf.slice():this.buf.slice(this.head).concat(this.buf.slice(0,this.head));
};
Ring.prototype.last=function(){
var n=this.buf.length;
if(!n)return null;
return n<this.max?this.buf[n-1]:this.buf[(this.head+this.max-1)%this.max];
};
Ring.prototype.size=function(){return this.buf.length;};
Ring.prototype.clear=function(){this.buf=[];this.head=0;this.dropped=0;};



function createRecorder(o){
o=o||{};
var perf=o.perf||perfNow,ring=new Ring(o.max||MAX_EVENTS),t0=perf();
var startedAt=o.now?o.now():Date.now();
function t(){return Math.round(perf()-t0);}
var rec={

note:function(k,f){
var e={t:t(),k:String(k)};
if(f)for(var key in f)if(hasOwn.call(f,key)&&f[key]!==undefined&&f[key]!==null&&f[key]!=='')e[key]=f[key];
ring.push(e);
if(o.onNote){try{o.onNote(e);}catch(x){}}
return e;
},


sim:function(f){
var L=ring.last(),now=t(),w= /^W/.test(String(f.o||''))?1:0;
if(L&&L.k==='sim'&&L.m===f.m&&L.i===f.i&&now-(L.t2||L.t)<15000){
L.n++;L.w=(L.w||0)+w;L.to=f.sc+' ('+f.ov+')';L.t2=now;
return L;
}
return rec.note('sim',{m:f.m,i:f.i,from:f.from,to:f.sc+' ('+f.ov+')',n:1,w:w,t2:now});
},
list:function(){return ring.list();},
last:function(){return ring.last();},
size:function(){return ring.size();},
t:t,
info:function(){return{started:new Date(startedAt).toISOString(),uptimeMs:t(),kept:ring.size(),dropped:ring.dropped,max:ring.max};},
clear:function(){ring.clear();}
};
return rec;
}


var EXCLUDE=[/\.(bak|corrupt)(\.|$)/,/^tonk\.recover\.v1\./,/^tonk\.errlog\.v1$/,/^tonk\.bugrec\./,/^tonk\.bugrec\.v1$/,
/^tonk\.saves\.v1$/,/^tonk\.fb\.v1/,/^tonk\.store\.v1\.[me]$/];
var RE_PRO= /^tonk\.pro\.v1(?:\.s([23]))?(\.meta)?$/;
var RE_PRO_KEPT= /^tonk\.pro\.v1(?:\.s([23]))?\.corrupt$/,RE_MGR_KEPT= /^tonk\.mgr\.v1(?:\.s([23]))?\.corrupt$/;
var RE_PRO_LIVE= /^tonk\.pro\.live\.v1(?:\.s([23]))?$/;
var RE_WORLD= /^tonk\.world\.v1(?:\.s([23]))?$/;
var RE_MWORLD= /^tonk\.world\.v1\.m([123])$/;
var RE_MGR= /^tonk\.mgr\.v1(?:\.s([23]))?$/;
var RE_MGR_LIVE= /^tonk\.mgr\.live\.v1(?:\.s([23]))?$/;
function slotOf(m){return m&&m[1]?Number(m[1]):1;}


function classify(k,c){
k=String(k);
c=c||{};
if(k.lastIndexOf('tonk.',0)!==0)return null;
var m,pro=c.focus==='pro'?2:3,mgr=c.focus==='mgr'?2:3;



if((m=RE_PRO_KEPT.exec(k)))return slotOf(m)===(c.proSlot||1)?{g:'pro',p:c.proFail?pro:4}:{skip:'another slot'};
if((m=RE_MGR_KEPT.exec(k)))return slotOf(m)===(c.mgrSlot||1)?{g:'mgr',p:c.mgrFail?mgr:4}:{skip:'another slot'};
for(var i=0;i<EXCLUDE.length;i++)if(EXCLUDE[i].test(k))return{skip:'kept out'};
if((m=RE_PRO.exec(k)))return slotOf(m)===(c.proSlot||1)?{g:'pro',p:pro}:{skip:'another slot'};
if((m=RE_PRO_LIVE.exec(k)))return slotOf(m)===(c.proSlot||1)?{g:'live',p:1}:{skip:'another slot'};
if((m=RE_WORLD.exec(k)))return slotOf(m)===(c.proSlot||1)?{g:'pro',p:pro}:{skip:'another slot'};
if((m=RE_MWORLD.exec(k)))return Number(m[1])===(c.mgrSlot||1)?{g:'mgr',p:mgr}:{skip:'another slot'};
if((m=RE_MGR.exec(k)))return slotOf(m)===(c.mgrSlot||1)?{g:'mgr',p:mgr}:{skip:'another slot'};
if((m=RE_MGR_LIVE.exec(k)))return slotOf(m)===(c.mgrSlot||1)?{g:'live',p:1}:{skip:'another slot'};
if(k==='tonk.resume.v1')return{g:'live',p:1};
if(/^tonk\.(modes|scenarios)\./.test(k))return{g:'modes',p:c.focus==='quick'?2:4};
if(k==='tonk.career.v1')return{g:'tour',p:5};
return{g:'misc',p:(c.len||0)<=SMALL?0:4};
}
function lsKeys(L){
var out=[];
if(!L)return out;
try{
if(typeof L.keys==='function'&&typeof L.length!=='number')return L.keys();
for(var i=0;i<L.length;i++){var k=L.key(i);if(typeof k==='string')out.push(k);}
}catch(e){}
return out;
}


function pickSaves(env){
env=env||{};
var S=env.saves||null,L=env.ls||null,items=[],skipped=[],seen={};
var c={proSlot:Number(env.proSlot)>=1?Number(env.proSlot):1,mgrSlot:Number(env.mgrSlot)>=1?Number(env.mgrSlot):1,focus:env.focus||null,
proFail: !!env.proFail,mgrFail: !!env.mgrFail};
function add(k,text){
if(typeof k!=='string'||seen[k])return;
seen[k]=true;
if(typeof text!=='string')return;
c.len=text.length;
var cl=classify(k,c);
if(!cl)return;
if(cl.skip){skipped.push({key:k,len:text.length,why:cl.skip});return;}
items.push({key:k,text:text,g:cl.g,p:cl.p});
}
var keys=[];
try{keys=S&&typeof S.keys==='function'?S.keys()||[]:[];}catch(e){keys=[];}
for(var i=0;i<keys.length;i++){var v=null;try{v=S.getItem(keys[i]);}catch(e1){v=null;}add(keys[i],v);}
var lk=lsKeys(L);
for(var j=0;j<lk.length;j++){
var k=lk[j];
if(seen[k])continue;

if(S&&typeof S.isManaged==='function'&&safe(function(){return S.isManaged(k);},false))continue;
var t=null;
try{t=L.getItem(k);}catch(e2){t=null;}
add(k,t);
}
items.sort(function(a,b){return a.p-b.p||(a.key<b.key? -1:a.key>b.key?1:0);});
return{items:items,skipped:skipped,slots:{pro:c.proSlot,mgr:c.mgrSlot},focus:c.focus};
}


var SUM_KEYS=['name','short','season','role','nation','team','club','stage','level','format','mode','id',
'career','current','status','slot','v','version','savedAt','week','round','day'];
function summary(text){
if(typeof text!=='string'|| !text)return null;
var c=text.charAt(0);
if(c!=='{'&&c!=='[')return{text:clip(text,40)};
var o;
try{o=JSON.parse(text);}catch(e){return{unreadable:true};}
if(Array.isArray(o))return{items:o.length};
if(!isObj(o))return{value:clip(String(o),40)};
var s={},n=0;
for(var i=0;i<SUM_KEYS.length&&n<12;i++){
var k=SUM_KEYS[i],v=o[k];
if(typeof v==='string'&&v.length<=60){s[k]=v;n++;}
else if(isNum(v)||typeof v==='boolean'){s[k]=v;n++;}
}
if(isObj(o.label)){if(o.label.title)s.title=clip(o.label.title,60);if(o.label.line)s.line=clip(o.label.line,60);}
s.keys=Object.keys(o).length;
return s;
}


function canGzip(){
try{return typeof root.CompressionStream==='function'&&typeof root.Response==='function'&&typeof root.Blob==='function'&& !!root.Blob.prototype.stream&&typeof root.btoa==='function';}catch(e){return false;}
}
function b64(u8){
var parts=[],CH=0x8000;
for(var i=0;i<u8.length;i+=CH)parts.push(String.fromCharCode.apply(null,u8.subarray(i,Math.min(u8.length,i+CH))));
return root.btoa(parts.join(''));
}
function gz64(text){
var cs=new root.CompressionStream('gzip');
var stream=new root.Blob([text]).stream().pipeThrough(cs);
return new root.Response(stream).arrayBuffer().then(function(buf){return b64(new Uint8Array(buf));});
}

function encode(items,opt){
var Pr=P(),out={},gz= !(opt&&opt.gzip===false)&&canGzip();
var chain=Pr.resolve();
(items||[]).forEach(function(it){
chain=chain.then(function(){
var r={g:it.g,p:it.p,len:it.text.length,enc:'text',data:it.text,sum:summary(it.text)};
out[it.key]=r;
if(!gz||it.text.length<512)return null;
return gz64(it.text).then(function(d){r.enc='gz64';r.data=d;},function(){});
});
});
return chain.then(function(){return out;});
}


function fileName(version,d){
d=d instanceof Date?d:new Date(isNum(d)?d:Date.now());
var v=String(version||'dev').replace(/[^0-9A-Za-z._-]/g,'_').slice(0,24);
return'tonk-bug-'+v+'-'+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())+'.json';
}



function assemble(p,opt){
p=p||{};
var budget=opt&&opt.budget>0?opt.budget:BUDGET;
var info=isObj(p.savesInfo)?p.savesInfo:{};
if(!Array.isArray(info.left))info.left=[];
var obj={
kind:'tonk-bug',v:1,version:p.version||null,app:p.app||null,made:p.made||new Date().toISOString(),
note:p.note||'',from:p.from||null,where:p.where||null,device:p.device||null,settings:p.settings||null,
game:p.game||null,events:Array.isArray(p.events)?p.events:[],session:p.session||null,previous:p.previous||null,
errors:Array.isArray(p.errors)?p.errors:[],saves:isObj(p.saves)?p.saves:{},savesInfo:info,
screenshot:p.screenshot||null,frame3d:p.frame3d||null,bytes:0
};
var keys=Object.keys(obj.saves),size={},total=0;
keys.forEach(function(k){size[k]=JSON.stringify(obj.saves[k]).length+k.length+6;total+=size[k];});
var saves=obj.saves;
obj.saves={};
var base=JSON.stringify(obj).length+32;
obj.saves=saves;
if(base+total>budget&&obj.frame3d){
info.left.push({key:'frame3d',why:'size'});
base-=JSON.stringify(obj.frame3d).length;
obj.frame3d=null;
}
if(base+total>budget){
keys.slice().sort(function(a,b){return((saves[b].p|0)-(saves[a].p|0))||(size[b]-size[a]);}).forEach(function(k){
if(base+total<=budget)return;
info.left.push({key:k,why:'size',len:saves[k].len});
total-=size[k];
delete saves[k];
});
}
var json=JSON.stringify(obj);
if(json.length>budget&&obj.screenshot){info.left.push({key:'screenshot',why:'size'});obj.screenshot=null;json=JSON.stringify(obj);}
if(json.length>budget&&obj.previous){info.left.push({key:'previous',why:'size'});obj.previous=null;json=JSON.stringify(obj);}
while(json.length>budget&&obj.events.length>50){
var cut=Math.ceil(obj.events.length/4);
info.left.push({key:'events',why:'size',n:cut});
obj.events=obj.events.slice(cut);
json=JSON.stringify(obj);
}
obj.bytes=utf8Len(json);
json=JSON.stringify(obj);
return{obj:obj,json:json,bytes:utf8Len(json),name:fileName(obj.version,p.madeAt||new Date(obj.made))};
}


var R=createRecorder({onNote:function(){PS.dirty=true;}});
var ON=false;
var DOC=typeof document!=='undefined'?document:null;


var LIVE={st:null,fm:null,full:null,lastT: -1e9,lastKey:'',lastFrom:''};
var W={sig:null,phase:null,soonT:0};
var HUD={mo:null,els:null,sig:null,chip:null,chipT: -1,ballT: -1};
var VIEW={w:0,h:0,t:0};
var FPS={list:[],last:0};
var TAP={last:null};
var MC={sig:null};
var PS={mine:REC_KEY+'.a',prev:null,dirty:false,last:0,idle:0,soon:0};
var CAP={seq:0,pend:{}};
var LOG={last:null};
var LAST=null;
var CARD=null,OPENING=false;

function note(k,f){return ON?R.note(k,f):null;}
function G(){return TC.Game||null;}
function gameState(){var g=G();return g&&typeof g.getState==='function'?safe(function(){return g.getState();}):null;}
var PLAY={PRE_BALL:1,RUNUP:1,DELIVERY:1,IN_PLAY:1,RESULT:1};
function phaseOf(st){return st&&PLAY[st]?'play':st||null;}


function where(){
var w={},g=G();
var cur=function(L){return L&&typeof L.current==='function'&&(typeof L.isOpen!=='function'||L.isOpen())?L.current():null;};
var put=function(k,v){if(v&&v!=='none')w[k]=String(v);};
put('ui',safe(function(){return TC.UI.currentScreen();}));
put('pro',safe(function(){return cur(TC.ProUI);}));
put('mgr',safe(function(){return cur(TC.ManagerUI);}));
put('md',safe(function(){return cur(TC.ModesUI);}));
put('cui',safe(function(){return cur(TC.CareerUI);}));
if(safe(function(){return TC.ManagerCentre&&TC.ManagerCentre.isOpen();},false))w.mc='open';
if(safe(function(){return TC.StoreUI&&TC.StoreUI.isOpen();},false))w.store='open';
if(safe(function(){return g&&g.isPaused&&g.isPaused();},false))w.paused=true;
var st=gameState();
if(st)w.st=st;
return w;
}
function screenSig(w){return[w.ui,w.pro,w.mgr,w.md,w.cui,w.mc,w.store,w.paused?'p':''].join('|');}
function sample(){
if(!ON)return;
var w=where(),s=screenSig(w);
if(s!==W.sig){
W.sig=s;
var e={};
for(var k in w)if(hasOwn.call(w,k)&&k!=='st')e[k]=w[k];
if(!e.ui&& !e.pro&& !e.mgr&& !e.md&& !e.cui&& !e.mc&& !e.store)e.ui='none';
R.note('screen',e);
}
var ph=phaseOf(w.st);
if(ph!==W.phase){W.phase=ph;R.note('state',{s:ph});}
}
function sampleSoon(){
if(W.soonT)return;
W.soonT=setTimeout(function(){W.soonT=0;sample();},400);
}


function hudSig(){
var E=HUD.els;
if(!E)return'';
var out=[];
if(hasCls(E.hud,'is-hidden'))out.push('bar-');
if(hasCls(E.foot,'is-hidden'))out.push('controls-');
if(hasCls(E.mid,'is-hidden'))out.push('mid-');
if(hasCls(E.mid,'is-broadcast'))out.push('broadcast');
if(hasCls(E.play,'is-suspended'))out.push('suspended');
if(hasCls(E.play,'is-tut'))out.push('tutorial');
var stg=[];
['prompt','drs','moment','clip','streak'].forEach(function(k){if(hasCls(E.root,'stg-'+k))stg.push(k);});
if(stg.length)out.push('stage:'+stg.join(','));
return out.join(' ');
}
function chipText(){
var E=HUD.els,t=E&&E.timing;
if(!t)return null;
var l=t.querySelector('.tm-label'),wh=t.querySelector('.tm-where.is-on');
return clip((l?l.textContent:'')+(wh&&wh.textContent?' · '+wh.textContent:''),32)||'chip';
}
function onMutations(list){
if(!ON|| !HUD.els)return;
var chip=false,screen=false;
for(var i=0;i<list.length;i++){
var tg=list[i].target;
if(tg===HUD.els.timing)chip=true;
else if(tg===HUD.els.root&&list[i].attributeName==='data-screen')screen=true;
}
if(chip&&hasCls(HUD.els.timing,'is-on')){HUD.chip=chipText();HUD.chipT=R.t();}
var s=hudSig();
if(s!==HUD.sig){HUD.sig=s;R.note('hud',{s:s||'normal'});}
if(screen)sample();
}
function attachObservers(){
if(HUD.mo|| !DOC||typeof root.MutationObserver!=='function')return!!HUD.mo;
var ui=DOC.getElementById('ui-root');
if(!ui)return false;
var q=function(s){return ui.querySelector(s);};
var E={root:ui,play:q('.tc-play'),hud:q('.tc-hud'),mid:q('.tc-mid'),foot:q('.tc-foot'),timing:q('.tc-timing')};
if(!E.play|| !E.mid)return false;
HUD.els=E;
HUD.mo=new root.MutationObserver(onMutations);
HUD.mo.observe(ui,{attributes:true,attributeFilter:['class','data-screen']});
['play','hud','mid','foot','timing'].forEach(function(k){if(E[k])HUD.mo.observe(E[k],{attributes:true,attributeFilter:['class']});});
HUD.sig=hudSig();
R.note('hud',{s:HUD.sig||'normal'});
return true;
}

function chipSince(){
var c=HUD.chipT>HUD.ballT?HUD.chip:'-';
HUD.ballT=R.t();
return c;
}


function liveInnings(){
var g=G(),fm=g&&typeof g.fullMatch==='function'?g.fullMatch():null;
if(!fm)return null;
var F=TC.FullMatch;
return F&&typeof F.currentInnings==='function'?F.currentInnings(fm):fm.innings?fm.innings[fm.current]:null;
}
function autoplay(){var p=TC.Params||{};return p.autoplay!==undefined&&p.autoplay!=='0';}
function qa(){var p=TC.Params||{};return!!TC.DEBUG||p.hooks!==undefined;}
function whoOf(st,fm){
if(gameState()==='SIM')return'sim';
var bot=autoplay();
if(!fm)return bot?'bot':'him';
if(safe(function(){return TC.FullMatch.humanBall(fm);}))return'side';
var pid=fm.playerId,s=st.batters?st.batters[st.strikerIdx]:null,b=st.bowlers?st.bowlers[st.bowlerIdx]:null;
var mine=pid!==null&&pid!==undefined&&((s&&s.player&&s.player.id===pid)||(b&&b.player&&b.player.id===pid));
return mine?(bot?'bot':'him'):'ai';
}
function matchTag(st,fm){
if(fm){
var mgr=safe(function(){var f=G().fullState();return!!(f&&f.manager);},false);
return(mgr?'mgr ':'pro ')+(fm.format||'?')+(typeof fm.competition==='string'?' '+clip(fm.competition,24):'');
}
return String(st.mode||'match')+(isNum(st.oversLimit)?' '+st.oversLimit+'ov':'');
}
function outcomeOf(br,ev){
if(!br)return'?';
var x=br.extrasType,o;
if(br.dismissal&&ev.indexOf('wicket')>=0)o=(x==='wide'?'wd ':'')+'W '+(br.dismissal.how||'');
else if(x==='wide')o='wd'+((br.extras|0)>1?br.extras:'');
else if(x==='noball')o='nb'+((br.runs|0)?'+'+br.runs:'');
else if((br.byes|0)>0)o=(br.byesType==='legbye'?'lb':'b')+br.byes;
else o=String(br.runs|0);
if(ev.indexOf('free_hit_survived')>=0&&x!=='noball')o+=' (free hit)';
return o;
}
function fpsNow(){return safe(function(){var s=G().getStats();return isNum(s.fps)?Math.round(s.fps):null;});}
function beforeBall(st){
var fm=st===LIVE.st?null:LIVE.fm;
var s=st.batters?st.batters[st.strikerIdx]:null,b=st.bowlers?st.bowlers[st.bowlerIdx]:null;
return{fm:fm,balls:st.balls,runs:st.runs,wk:st.wickets,bat:s?s.short||s.name:null,bowl:b?b.short||b.name:null,who:whoOf(st,fm)};
}
function afterBall(st,br,res,pre){
var ev=res&&Array.isArray(res.events)?res.events:[];
var fm=pre.fm,now=R.t();
var e={m:matchTag(st,fm),i:fm?(fm.current|0)+1:isNum(st.inningsNo)?st.inningsNo+1:1,ov:fmtOv(st.balls),
bat:pre.bat,bowl:pre.bowl,who:pre.who,o:outcomeOf(br,ev),r:(st.runs|0)-(pre.runs|0),sc:st.runs+'/'+st.wickets};
var from=pre.runs+'/'+pre.wk+' ('+fmtOv(pre.balls)+')',key=e.m+'|'+e.i;


var burst=key===LIVE.lastKey&&now-LIVE.lastT<40;
var firstFrom=LIVE.lastFrom;
LIVE.lastT=now;LIVE.lastKey=key;LIVE.lastFrom=from;
if(pre.who==='sim'||burst){
var L=R.last();
if(burst&&L&&L.k==='ball'&&L.m===e.m&&L.i===e.i)toSim(L,firstFrom);
e.from=from;
R.sim(e);
return;
}
e.chip=chipSince();
e.fps=fpsNow();
if(HUD.sig)e.hud=HUD.sig;
var rec=R.note('ball',e);


P().resolve().then(function(){attachLog(rec);});
}

function toSim(L,from){
var keep={t:1,m:1,i:1,sc:1,ov:1,o:1};
for(var k in L)if(hasOwn.call(L,k)&& !keep[k])delete L[k];
L.k='sim';L.from=from||null;L.to=L.sc+' ('+L.ov+')';L.n=1;L.w= /^W/.test(String(L.o||''))?1:0;L.t2=L.t;
delete L.sc;delete L.ov;delete L.o;
}
function attachLog(rec){
var L=safe(function(){var a=G().debugBallLog(1);return a&&a.length?a[a.length-1]:null;});
if(!L||L===LOG.last)return;
LOG.last=L;
if(rec.k!=='ball'||rec.who==='ai')return;
if(L.grade)rec.g=L.grade;
if(L.pressed){rec.sh=(L.shot||'?')+(L.lofted?' lofted':'');if(isNum(L.deltaMs))rec.d=L.deltaMs;}
else if(L.pressed===false&&rec.who==='him')rec.sh='none';
if(L.outcome)rec.oc=L.outcome;
if(L.early)rec.early=L.early;
if(isNum(L.maxFrameMs)&&L.maxFrameMs>=50)rec.gap=L.maxFrameMs;
}
function wrapBalls(){
var M=TC.Match;
if(!M||typeof M.applyBall!=='function'||M.applyBall.__bugRec)return;
var orig=M.applyBall;
var wrapped=function(st,br){
var pre=null;
if(ON&&st){
try{
if(st===LIVE.st){LIVE.fm=null;pre=beforeBall(st);}
else{
var inn=liveInnings();
if(inn&&st===inn){LIVE.fm=G().fullMatch();pre=beforeBall(st);}
}
}catch(e){pre=null;}
}
var res=orig.apply(this,arguments);
if(pre){try{afterBall(st,br,res,pre);}catch(e2){}}
return res;
};
wrapped.__bugRec=true;
M.applyBall=wrapped;
}


function hookDirector(d){
if(!d||typeof d.setMode!=='function'||d.__bugRec)return d;
var set=d.setMode;
d.__bugRec=true;
d.setMode=function(){
var before=this.mode;
var r=set.apply(this,arguments);
if(this.mode!==before){try{note('cam',{m:this.mode,from:before||'-'});}catch(e){}}
return r;
};

if(typeof d.setStyle==='function'){
var setS=d.setStyle;
var styleOf=function(x){return safe(function(){return typeof x.style==='function'?x.style():x._style;});};
d.setStyle=function(){
var was=styleOf(this);
var r=setS.apply(this,arguments);
try{var now=styleOf(this);if(now!==was)note('camstyle',{s:now,from:was||'-',simple:this._simple?1:null});}catch(e){}
return r;
};
}
return d;
}
function wrapCamera(){
var CD=TC.CameraDirector;
if(!CD||typeof CD.create!=='function'||CD.create.__bugRec)return;
var orig=CD.create;
var wrapped=function(){var d=orig.apply(this,arguments);try{hookDirector(d);}catch(e){}return d;};
wrapped.__bugRec=true;
CD.create=wrapped;
}

function watch(obj,name,after){
if(!obj||typeof obj[name]!=='function'||obj[name].__bugRec)return;
var orig=obj[name];
var wrapped=function(){
var r=orig.apply(this,arguments);
try{after(arguments,r);}catch(e){}
return r;
};
wrapped.__bugRec=true;
obj[name]=wrapped;
}
function wrapClips(){
watch(TC.Broadcast,'clipOffer',function(a){if(a[0])note('clip',{s:'offer',l:clip(a[0].label,30)});});
watch(TC.Broadcast,'clipReady',function(a){if(a[0])note('clip',{s:'ready',title:clip(a[0].title,40),line:clip(a[0].line,60),sec:isNum(a[0].seconds)?Math.round(a[0].seconds*10)/10:null});});
watch(TC.Clip,'start',function(a,r){note('clip',{s:r?'rec':'rec-fail'});});
}


function onMatchStart(e){
var st=e&&e.match;
LIVE.st=st||null;
if(!st)return;
note('match',{s:e.resumed?'resumed':'start',m:matchTag(st,null),bat:safe(function(){return st.battingTeam.short;}),
bowl:safe(function(){return st.bowlingTeam.short;}),sc:st.runs+'/'+st.wickets+' ('+fmtOv(st.balls)+')'});
}
function onMatchEnd(e){
var st=e&&e.match;
note('match',{s:'end',status:e&&e.status,won:e&&typeof e.won==='boolean'?e.won:null,sc:st?st.runs+'/'+st.wickets+' ('+fmtOv(st.balls)+')':null});
}

function checkFull(){
var g=G(),fm=g&&typeof g.fullMatch==='function'?safe(function(){return g.fullMatch();}):null;
if(fm===LIVE.full)return;
LIVE.full=fm;
if(!fm){note('match',{s:'full-off'});return;}
var inn=safe(function(){return TC.FullMatch.currentInnings(fm);});
var tm=function(s){return safe(function(){return fm.teams[s].short||fm.teams[s].name;});};
note('match',{s:'full',m:inn?matchTag(inn,fm):'full '+(fm.format||'?'),teams:(tm('A')||'?')+' v '+(tm('B')||'?'),i:(fm.current|0)+1,
sc:inn?inn.runs+'/'+inn.wickets+' ('+fmtOv(inn.balls)+')':null});
}

function checkCentre(){
var C=TC.ManagerCentre;
if(!C||typeof C.isOpen!=='function')return;
if(!safe(function(){return C.isOpen();},false)){if(MC.sig){MC.sig=null;note('mc',{s:'closed'});}return;}
var st=safe(function(){return C.state();});
if(!st)return;
var run=st.run?st.run.kind+(st.run.count?' '+st.run.count:''):'';
var sig=[run,st.card,st.sheet,st.watch,st.cam,st.view].join('|');
if(sig===MC.sig)return;
MC.sig=sig;
note('mc',{run:run,card:st.card,sheet:st.sheet,watch:st.watch,cam:st.cam,view:st.view,sc:st.score,result:st.result});
}
function fpsBeat(){
var now=R.t(),inMatch=safe(function(){return G().inMatch();},false);
if(now-FPS.last<(inMatch?15000:60000)||safe(function(){return G().isPaused();},false))return;
FPS.last=now;
var f=fpsNow();
if(f===null)return;
FPS.list.push([now,f]);
if(FPS.list.length>40)FPS.list.splice(0,FPS.list.length-40);
}
function noteView(){
if(!root.innerWidth)return;
var w=root.innerWidth,h=root.innerHeight;
if(w===VIEW.w&&h===VIEW.h)return;
VIEW.w=w;VIEW.h=h;
note('view',{w:w,h:h,o:w>h?'landscape':'portrait'});
}


var TAP_SEL='button, a[href], input, select, textarea, label, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="option"], [data-act], [tabindex]';
function layerOf(t){
for(var el=t,n=0;el&&n<8;el=el.parentNode,n++){
if(el.tagName==='CANVAS')return'canvas';
var c=el.className&&typeof el.className==='string'?el.className.split(/\s+/)[0]:'';
if(c)return c;
}
return'page';
}
function labelOf(el){
var tag=String(el.tagName||'').toUpperCase();
if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return clip(el.getAttribute('aria-label')||el.getAttribute('placeholder')||tag.toLowerCase(),40);
var l=el.getAttribute('aria-label')||el.getAttribute('data-label')||el.getAttribute('title')||el.textContent||'';
l=clip(l,40);
if(!l&&el.id)l='#'+el.id;
if(!l)l='.'+String(typeof el.className==='string'?el.className:tag.toLowerCase()).split(/\s+/).slice(0,2).join('.');
return l;
}


function fidOf(el,t){
var f=null,x=el||t;
try{var c=x&&x.closest?x.closest('[data-fid]'):null;if(c)f=c.getAttribute('data-fid');}catch(e){f=null;}
if(!f&&x)f=String(typeof x.className==='string'?x.className:'').split(/\s+/)[0]||String(x.tagName||'').toLowerCase();
return f?String(f).replace(/[^A-Za-z0-9_-]+/g,'').slice(0,32)||null:null;
}

function nearText(t){
for(var el=t,n=0;el&&n<3;el=el.parentNode,n++){
var raw=el.textContent||'';
if(raw.length>400)return'';
var s=clip(raw,64);
if(s&&s.length<=60)return clip(s,30);
}
return'';
}
function onTap(ev){
if(!ON)return;
try{
var t=ev.target,el=t&&t.closest?t.closest(TAP_SEL):null;
var l=el?labelOf(el):'('+layerOf(t)+')',now=R.t(),L=TAP.last;
if(!el){var nt=t&&t.tagName!=='CANVAS'?nearText(t):'';if(nt)l+=' '+nt;}
if(L&&L.l===l&&now-(L.t2||L.t)<400&&R.last()===L){L.n=(L.n||1)+1;L.t2=now;return;}
TAP.last=R.note('tap',{l:l,f:fidOf(el,t),x:Math.round(ev.clientX||0),y:Math.round(ev.clientY||0)});
sampleSoon();
}catch(e){}
}



function background(why){
if(!ON)return false;
var L=R.last();
if(!(L&&L.k==='app'&&L.s==='hidden'))R.note('app',{s:'hidden',why:String(why||'native').slice(0,12)});
persist();
return true;
}
function onVisibility(){
if(!ON|| !DOC)return;
var hidden= !!DOC.hidden;

var ph=W.phase,live=ph==='play'||ph==='SIM'||ph==='CATCH'||ph==='RUNOUT';
R.note('app',{s:hidden?'hidden':'shown',st:hidden&&live?gameState():null});
if(hidden){dogStop();persist();}else{dogStart();sampleSoon();}
}


function beat(){
if(!ON||(DOC&&DOC.hidden))return;
try{
attachObservers();
sample();
checkFull();
checkCentre();
fpsBeat();
boxBeat();
if(PS.dirty)persistLater();
}catch(e){}
}


function persistInit(){
var m=lsGet(REC_KEY);
PS.prev=m==='a'||m==='b'?REC_KEY+'.'+m:null;
PS.mine=REC_KEY+'.'+(m==='a'?'b':'a');
}
function persistAllowed(){
var S=TC.Saves;
if(!S||typeof S.mode!=='function')return true;
return safe(function(){return S.mode();})==='idb';
}
function persist(){
if(!ON|| !persistAllowed())return false;
try{
var list=R.list();
if(list.length>KEEP_EVENTS)list=list.slice(-KEEP_EVENTS);
var rec={v:1,started:R.info().started,at:new Date().toISOString(),version:TC.VERSION||null,events:list};
var s=JSON.stringify(rec);
while(s.length>KEEP_CHARS&&rec.events.length>20){rec.events=rec.events.slice(Math.ceil(rec.events.length/4));s=JSON.stringify(rec);}
if(!lsSet(PS.mine,s))return false;
lsSet(REC_KEY,PS.mine.slice(-1));
PS.dirty=false;
PS.last=Date.now();
return true;
}catch(e){return false;}
}
function idle(fn,ms){
if(typeof root.requestIdleCallback==='function')return root.requestIdleCallback(fn,{timeout:ms||5000});
return setTimeout(fn,800);
}

function persistLater(){
if(PS.idle||Date.now()-PS.last<60000)return;
PS.idle=idle(function(){PS.idle=0;persist();},5000);
}

function persistSoon(){
if(PS.soon)return;
PS.soon=setTimeout(function(){PS.soon=0;idle(function(){persist();},2000);},1500);
}
function previous(){
if(!PS.prev||PS.prev===PS.mine)return null;
var raw=lsGet(PS.prev);
if(!raw)return null;
try{var o=JSON.parse(raw);return isObj(o)&&Array.isArray(o.events)?o:null;}catch(e){return null;}
}




function createWatchdog(o){
o=o||{};
var every=o.every||DOG_EVERY,min=o.min||STALL_MS,perf=o.perf||perfNow,last=null;
return{
tick:function(hidden){
var now=perf(),gap=last===null?0:now-last;
last=now;
if(hidden)return 0;
var blocked=Math.round(gap-every);
if(blocked<min)return 0;
if(o.onStall){try{o.onStall(blocked);}catch(e){}}
return blocked;
},
reset:function(){last=null;}
};
}
var DOG={iv:0,w:null,sent:false,quiet:0};

function scrOf(w){
var out=[];
['ui','pro','mgr','md','cui','mc','store'].forEach(function(k){if(w&&w[k]&&w[k]!=='none')out.push(k+':'+w[k]);});
return out.join(' ')||'none';
}
function remoteOn(key){var X=TC.Remote;return!(X&&typeof X.on==='function')||X.on(key);}
function onStall(ms){
if(!ON||perfNow()<DOG.quiet)return;
var w=where(),boot=R.t()<15000|| !w.st||w.st==='loading';
var e={ms:ms,st:w.st||null,scr:scrOf(w),boot:boot?1:null,sus:ms>=STALL_SUSPEND_MS?1:null};
note('stall',e);
persistSoon();


if(ms>=STALL_REPORT_MS&& !boot&& !e.sus&& !DOG.sent&&remoteOn('stall_report_on')){
DOG.sent=true;
safe(function(){var A=TC.Analytics;return A&&typeof A.crash==='function'?A.crash('Main thread stall over 5 s',''):false;});
}
}
function dogStart(){
if(!DOC||typeof setInterval!=='function')return;
if(!DOG.w)DOG.w=createWatchdog({onStall:onStall});
DOG.quiet=perfNow()+1000;
if(DOG.iv)return;
DOG.w.reset();DOG.w.tick(true);
DOG.iv=setInterval(function(){DOG.w.tick(!!(DOC&&DOC.hidden));},DOG_EVERY);
}
function dogStop(){if(DOG.iv){clearInterval(DOG.iv);DOG.iv=0;}if(DOG.w)DOG.w.reset();}



function shortStack(s){
var out=[],lines=String(s||'').split('\n');
for(var i=0;i<lines.length&&out.length<6;i++){
var m= /^\s*at\s+(?:(.+?)\s+\()?(?:[^()\s]*\/)?([^\/()\s:]+\.js)(?:\?[^:()\s]*)?:(\d+):(\d+)\)?\s*$/.exec(lines[i])||
/^\s*([^@\s]*)@(?:[^@\s]*\/)?([^\/@\s:]+\.js)(?:\?[^:\s]*)?:(\d+):(\d+)/.exec(lines[i]);
if(m)out.push((m[1]||'anonymous')+'@'+m[2]+':'+m[3]+':'+m[4]);
}
return out.join('\n');
}

function attachStack(msg,st){
if(!st|| !msg)return false;
var list=R.list();
for(var i=list.length-1;i>=0&&i>=list.length-12;i--){
var e=list[i];
if(e.k==='err'&& !e.st&&String(e.m).indexOf(msg)>=0){e.st=st;PS.dirty=true;return true;}
}
return false;
}
function onWinError(ev){
if(!ON|| !ev|| !ev.message)return;
attachStack(clip(ev.message,200),shortStack(ev.error&&ev.error.stack));
}
function onRejection(ev){
var r=ev&&ev.reason;
if(!ON|| !r||typeof r!=='object')return;
attachStack(clip(r.message,200),shortStack(r.stack));
}


var CON={n:0,max:40};
function conArg(a){
if(typeof a==='string')return a.split('\n')[0];
if(typeof a==='number'||typeof a==='boolean')return String(a);
if(a&&typeof a==='object'&&typeof a.message==='string')return(a.name?a.name+': ':'')+a.message;
return a===undefined?'':a===null?'null':'{\u2026}';
}
function stackIn(a){
if(a&&typeof a==='object'&&typeof a.stack==='string')return shortStack(a.stack);
if(typeof a==='string'&&a.indexOf('\n')>0&& /\.js:\d+/.test(a))return shortStack(a);
return'';
}
function onConsole(level,args){
if(!ON|| !args|| !args.length)return;

if(level==='error'&&typeof args[0]==='string'&&args[0].lastIndexOf('[TC.Game] ',0)===0){
attachStack(clip(args[0].slice(10),200),stackIn(args[1]));
return;
}
var parts=[],st='';
for(var i=0;i<args.length&&i<6;i++){var p=conArg(args[i]);if(p)parts.push(p);if(!st)st=stackIn(args[i]);}
var m=clip(parts.join(' '),200);
if(!m)return;
var L=R.last(),now=R.t();
if(L&&L.k==='con'&&L.m===m&&now-(L.t2||L.t)<5000){L.n=(L.n||1)+1;L.t2=now;return;}
if(CON.n>=CON.max){if(CON.n++ ===CON.max)R.note('con',{l:'cap',m:'more console lines not kept this session'});return;}
CON.n++;
R.note('con',{l:level,m:m,st:st||null});
}
function wrapConsole(){
var C=root.console;
if(!C||C.__bugRec)return;
['warn','error'].forEach(function(lv){
var orig=C[lv];
if(typeof orig!=='function')return;
C[lv]=function(){
try{onConsole(lv,arguments);}catch(e){}
return orig.apply(C,arguments);
};
});
C.__bugRec=true;
}



function pre(obj,name,before){
if(!obj||typeof obj[name]!=='function'||obj[name].__bugRec)return;
var orig=obj[name];
var wrapped=function(){
var a=arguments;
try{var b=before(Array.prototype.slice.call(arguments));if(b)a=b;}catch(e){a=arguments;}
return orig.apply(this,a);
};
wrapped.__bugRec=true;
obj[name]=wrapped;
}

function seeCallbacks(o,cbs){
if(!isObj(o))return o;
var c={};
for(var k in o)if(hasOwn.call(o,k))c[k]=o[k];
Object.keys(cbs).forEach(function(k){
var f=o[k];
if(typeof f!=='function')return;
c[k]=function(){try{cbs[k]();}catch(e){}return f.apply(this,arguments);};
});
return c;
}
function brokeOf(mgr){return safe(function(){return mgr.cc.c.broke||null;});}
function wireMoments(){
var g=G();
if(g&&typeof g.on==='function'){
g.on('sim_stop',function(e){note('simstop',{s:'shown',id:e&&e.id});});
g.on('full_skip',function(e){note('skip',{kind:e&&e.kind});});
g.on('settings',function(e){
if(!e|| !Array.isArray(e.keys))return;
var s=e.settings||{};
note('set',{c:e.keys.slice(0,8).map(function(k){var v=s[k];return k+'='+(v!==null&&typeof v==='object'?'{\u2026}':clip(v,14));}).join(' ')});
});
}

pre(TC.Broadcast,'simStop',function(a){
if(!isObj(a[0]))return null;
a[0]=seeCallbacks(a[0],{onPlay:function(){note('simstop',{s:'play'});},onKeep:function(){note('simstop',{s:'keep'});}});
return a;
});

watch(TC.UI,'callout',function(a){if(a[0]==='duel')note('duel',{r:a[1]&&a[1].tone==='lime'?'won':'lost'});});

watch(TC.ProSelect,'decide',function(a,r){
if(!r)return;
if(r.error){note('select',{s:'error',why:r.error});return;}
note('select',{s:r.coach?'coach':'changed',n:Array.isArray(r.swaps)?r.swaps.length:null,kinds:Array.isArray(r.kinds)?r.kinds.join(','):null});
});

var E=TC.Events;
if(E&&typeof E.on==='function')E.on('mgr:charter',function(o){if(o&&o.kind)note('charter',{s:o.kind,id:o.id,season:o.season,met:o.met_now?1:null});});
var H=TC.ManagerCharter&&TC.ManagerCharter.hooks;
if(isObj(H))Object.keys(H).forEach(function(k){
var f=H[k];
if(typeof f!=='function'||f.__bugRec)return;
var w=function(mgr){
var was=brokeOf(mgr),r=f.apply(this,arguments);
try{var now=brokeOf(mgr);if(now&&now!==was)note('charter',{s:'broken',id:safe(function(){return mgr.cc.c.id;}),by:k});}catch(e){}
return r;
};
w.__bugRec=true;
H[k]=w;
});

watch(TC.ProStories,'acceptSpeech',function(a,r){if(r&& !r.error)note('speech',{s:'awards',tone:clip(a[1],16)});});
watch(TC.ProStories,'farewellSpeech',function(a){note('speech',{s:'farewell',tone:clip(a[1],16)});});

var Rv=TC.Review;
if(Rv&&typeof Rv.on==='function')Rv.on(function(e){
if(!e)return;
if(e.e==='launch')note('review',{s:'launch',trigger:e.trigger});
else if(e.e==='result')note('review',{s:'result',r:e.result,ms:e.ms});
else if(e.e==='skip')note('review',{s:'skip',why:e.why,trigger:e.trigger});
});

pre(TC.ProTablesUI,'stepUpCard',function(a){
var s=a[0];
if(!isObj(s))return null;
note('stepup',{s:'shown',from:s.from,to:s.to,avg:s.avg});
a[2]=seeCallbacks(a[2]||{},{onTry:function(){note('stepup',{s:'try'});},onLater:function(){note('stepup',{s:'later'});}});
return a;
});
}


var BOX={n:0,glEl:null,audio:null,adog:null,ahealth:null,saves:null,mem:[],low:false,heapHi:false};
function glWatch(){
var cv=safe(function(){return TC.Main.canvas();});
if(!cv||cv===BOX.glEl||typeof cv.addEventListener!=='function')return;
BOX.glEl=cv;
cv.addEventListener('webglcontextlost',function(){note('gl',{s:'lost',st:gameState()});persist();},false);

cv.addEventListener('webglcontextrestored',function(){note('gl',{s:'restored'});persist();},false);
}
function audioWatch(){
var A=TC.Audio;
if(!A||typeof A.getState!=='function')return;
var s=safe(function(){return A.getState();});
if(s&&s!==BOX.audio){note('audio',{s:s,from:BOX.audio||'-'});BOX.audio=s;}
var d=safe(function(){return A.watchdog();});
if(isObj(d)){
var k=(d.stalls|0)+'/'+(d.rebuilds|0);
if(BOX.adog!==null&&k!==BOX.adog)note('audio',{s:'watchdog',stalls:d.stalls|0,rebuilds:d.rebuilds|0});
BOX.adog=k;
}


var h=typeof A.health==='function'?safe(function(){return A.health();}):null;
if(isObj(h)){
var hk=[h.errors|0,h.ctxFails|0,h.resumeFails|0,h.steals|0,h.refused|0,h.fileFails|0].join('/');
if(BOX.ahealth!==null&&hk!==BOX.ahealth){
note('audio',{s:'health',errors:h.errors|0,ctxFails:h.ctxFails|0,resumeFails:h.resumeFails|0,drops:h.drops|0,
steals:h.steals|0,refused:h.refused|0,fileFails:h.fileFails|0,last:String(h.lastError||'').slice(0,80)});
}
BOX.ahealth=hk;
}
}
function savesWatch(){
var S=TC.Saves;
if(!S||typeof S.stats!=='function')return;
var s=safe(function(){return S.stats();});
if(!isObj(s))return;
var k=[s.fails|0,s.errors|0,s.corrupt|0,s.emergency|0,s.dropped|0].join('/');
if(BOX.saves!==null&&k!==BOX.saves){
note('saves',{s:'fail',fails:s.fails|0,errors:s.errors|0,corrupt:s.corrupt|0||null,emergency:s.emergency|0||null,
dropped:s.dropped|0||null,err:clip(s.lastError,60),mode:s.mode});
}
BOX.saves=k;
}

function memWatch(){
var pm=safe(function(){return root.performance.memory;}),heap=pm&&isNum(pm.usedJSHeapSize)?Math.round(pm.usedJSHeapSize/1048576):null;
var lim=pm&&isNum(pm.jsHeapSizeLimit)?Math.round(pm.jsHeapSizeLimit/1048576):null;
var ni=nativeInfo(),avail=ni&&isNum(ni.availMB)?ni.availMB:null;
if(heap===null&&avail===null)return;
BOX.mem.push([R.t(),heap,avail]);
if(BOX.mem.length>40)BOX.mem.splice(0,BOX.mem.length-40);
var low= !!(ni&&(ni.lowMemory===true||(isNum(ni.thresholdMB)&&avail!==null&&avail<ni.thresholdMB*1.5)));
if(low!==BOX.low){BOX.low=low;note('mem',{s:low?'low':'ok',avail:avail,heap:heap});}
var hi= !!(heap&&lim&&heap>lim*0.8);
if(hi!==BOX.heapHi){BOX.heapHi=hi;if(hi)note('mem',{s:'heap-high',heap:heap,limit:lim});}
}
function boxBeat(){
BOX.n++;
glWatch();
audioWatch();
if(BOX.n%5===1)savesWatch();
if(BOX.n%15===1)memWatch();
}

function storageInfo(){
var Pr=P(),st=safe(function(){return root.navigator.storage;});
if(!st||typeof st.estimate!=='function')return Pr.resolve(null);
return new Pr(function(res){
var tm=setTimeout(function(){res(null);},600);
try{
st.estimate().then(function(e){
clearTimeout(tm);

res(e?{usageMB:Math.round((e.usage||0)/1048576*10)/10,quotaMB:Math.round((e.quota||0)/1048576),
persisted:TC.Saves&&typeof TC.Saves.persisted==='boolean'?TC.Saves.persisted:null}:null);
},function(){clearTimeout(tm);res(null);});
}catch(x){clearTimeout(tm);res(null);}
});
}



function crumbBody(e){
var x=function(k){var v=e[k];return v===undefined||v===null?'':String(v);};
var two=function(s){return String(s||'').split(' ').slice(0,2).join(' ');};
switch(e.k){
case'init':return'v'+x('v')+' '+x('platform')+' '+x('tier')+' '+x('vp');
case'screen':return scrOf(e)+(e.paused?' paused':'');
case'state':case'hud':return x('s');
case'app':return x('s')+(e.st?' mid '+e.st:'');
case'tap':return(x('f')||'?')+(e.n>1?' x'+e.n:'');
case'action':return x('a');
case'ball':return two(e.m)+' i'+x('i')+' '+x('ov')+' '+x('who')+' '+x('o')+' '+x('sc')+(e.g?' '+e.g:'')+(e.fps?' '+e.fps+'fps':'')+(e.gap?' gap'+e.gap:'');
case'sim':return two(e.m)+' i'+x('i')+' '+x('from')+' > '+x('to')+' n'+x('n');
case'cam':return x('m')+' < '+x('from');
case'camstyle':return x('s')+(e.simple?' simple':'');
case'clip':return x('s');
case'match':return[x('s'),two(e.m),x('sc'),x('status'),e.won===true?'won':e.won===false?'lost':''].filter(Boolean).join(' ');
case'mc':return[e.run?'run '+e.run:'',e.card?'card '+e.card:'',e.sheet?'sheet '+e.sheet:'',e.view?'view '+e.view:'',x('s')].filter(Boolean).join(' ');
case'view':return x('w')+'x'+x('h');
case'err':return scrubLine(x('m'),70)+(e.n>1?' x'+e.n:'');
case'con':return x('l')+' '+scrubLine(x('m'),60);
case'saves':return[x('s'),x('kind'),x('phase'),e.fails?'fails '+e.fails:'',e.err?scrubLine(e.err,30):''].filter(Boolean).join(' ');
case'store':return x('what');
case'report':return x('s');
case'stall':return x('ms')+'ms '+x('st')+' '+x('scr')+(e.boot?' boot':'')+(e.sus?' asleep':'');
case'gl':case'audio':case'mem':return[x('s'),x('from'),e.avail!==undefined?'avail '+e.avail:'',e.heap!==undefined?'heap '+e.heap:''].filter(Boolean).join(' ');
case'set':return String(x('c')).split(' ').map(function(p){return p.split('=')[0];}).join(',');
case'skip':return x('kind');
case'simstop':return x('s')+' '+x('id');
case'duel':return x('r');
case'select':return x('s')+' '+x('n')+' '+x('kinds');
case'charter':return x('s')+' '+x('id')+' '+x('by');
case'speech':return x('s')+' '+x('tone');
case'review':return[x('s'),x('trigger'),x('r'),x('why')].filter(Boolean).join(' ');
case'stepup':return x('s')+' '+x('from')+' '+x('to');
case'crashcard':return[x('s'),x('kind'),x('why')].filter(Boolean).join(' ');
case'vitals':return[x('s'),x('r'),x('imp'),e.rss!==undefined?x('rss')+'MB':'',e.ver?'v'+x('ver'):'',e.n?'n'+x('n'):'',x('prio')].filter(Boolean).join(' ');
default:return'';
}
}

function scrubLine(s,n){
return clip(String(s||'').replace(/https?:\/\/\S+/g,'').replace(/(["'`])[^"'`]*\1/g,'$1$1').replace(/\S+@\S+/g,'').replace(/\d{5,}/g,'#'),n);
}

function crumbLine(e,tEnd){
var d=Math.max(0,(tEnd-(e.t2||e.t))/1000);
var s='-'+d.toFixed(1)+'s '+e.k+' '+crumbBody(e);
return clip(s.replace(/[^A-Za-z0-9 _.:\/+\-#()',=<>*]/g,'_'),100);
}

function crumbsOf(list,n,tEnd){
var out=[],total=0;
for(var i=list.length-1;i>=0&&out.length<n;i--){
var c=crumbLine(list[i],tEnd);
if(total+c.length>2400)break;
total+=c.length+1;
out.unshift(c);
}
return out;
}

function crashKeysNow(){
var w=where(),g=G(),fs=safe(function(){return g.fullState();}),mode;
if(fs)mode=fs.manager?'mgr':'pro';
else if(w.mgr||w.mc)mode='mgr';
else if(w.pro||w.cui)mode='pro';
else if(w.md||phaseOf(w.st)==='play')mode='quick';
else mode=w.ui&&w.ui!=='none'?'menu':'none';
var match='none';
if(safe(function(){return g.inMatch();},false)){
var fm=safe(function(){return g.fullMatch();}),inn=fm?safe(function(){return TC.FullMatch.currentInnings(fm);}):LIVE.st;
if(fm&&inn)match=(fm.format||'?')+' i'+((fm.current|0)+1)+' '+fmtOv(inn.balls);
else if(inn)match=String(inn.mode||'match')+(isNum(inn.oversLimit)?' '+inn.oversLimit+'ov':'')+' i'+((inn.inningsNo|0)+1)+' '+fmtOv(inn.balls);
else match='on';
}
return{mode:mode,game_state:w.st||'none',match:match,screen:scrOf(w)};
}


function init(opt){
if(ON)return true;
opt=opt||{};
ON=true;
try{
wrapCamera();
wrapBalls();
wrapClips();
routeCallbacks();
persistInit();
var g=G();
if(g&&typeof g.on==='function'){g.on('match_start',function(e){try{onMatchStart(e);}catch(x){}});g.on('match_end',function(e){try{onMatchEnd(e);}catch(x){}});}
if(TC.Input&&typeof TC.Input.onAction==='function')TC.Input.onAction(function(a){note('action',{a:a});sampleSoon();});
if(TC.Saves&&typeof TC.Saves.on==='function')TC.Saves.on('trouble',function(x){note('saves',{s:'trouble',kind:x&&x.kind,key:x&&(x.key||(x.keys?String(x.keys):null))});});
if(TC.Store&&typeof TC.Store.on==='function')TC.Store.on(function(x){if(x&&x.what)note('store',{what:String(x.what)});});

if(TC.Saves&&typeof TC.Saves.on==='function'){
TC.Saves.on('phase',function(s){if(s)note('saves',{s:'phase',phase:s.phase,mode:s.mode,why:s.reason?clip(s.reason,40):null});});
TC.Saves.on('late',function(s){note('saves',{s:'late',mode:s&&s.mode});});
}
try{wireMoments();}catch(eM){}
try{wrapConsole();}catch(eC){}
if(DOC){
DOC.addEventListener('pointerdown',onTap,true);
DOC.addEventListener('visibilitychange',onVisibility,false);


root.addEventListener('pagehide',function(){
dogStop();
var L=R.last();
if(ON&& !(L&&L.k==='app'&&L.s==='hidden'))R.note('app',{s:'hidden',why:'pagehide'});
persist();
},false);
root.addEventListener('pageshow',function(){if(!DOC.hidden)dogStart();},false);



DOC.addEventListener('freeze',function(){dogStop();background('freeze');},false);
root.addEventListener('blur',function(){if(DOC.hasFocus&& !DOC.hasFocus())background('blur');},false);
root.addEventListener('focus',function(){var L=R.last();if(ON&&L&&L.k==='app'&&L.s==='hidden'&& !DOC.hidden)R.note('app',{s:'shown',why:'focus'});},false);
DOC.addEventListener('resume',function(){if(!DOC.hidden)dogStart();},false);
root.addEventListener('error',onWinError,false);
root.addEventListener('unhandledrejection',onRejection,false);
root.addEventListener('resize',function(){clearTimeout(VIEW.t);VIEW.t=setTimeout(noteView,500);},false);
VIEW.w=root.innerWidth;VIEW.h=root.innerHeight;
setInterval(beat,2000);
if(!DOC.hidden)dogStart();
}

var lt=safe(function(){var s=JSON.parse(lsGet('tonk.settings.v1')||'null');return!!(s&&s.largeText===true);},false);
R.note('init',{v:TC.VERSION||null,app:TC.Native&&TC.Native.appVersion||null,platform:TC.Native&&TC.Native.platform||null,
tier:opt.tier||null,vp:VIEW.w?VIEW.w+'x'+VIEW.h+'@'+(root.devicePixelRatio||1):null,lt:lt||null,
saves:safe(function(){var s=TC.Saves.status();return s.mode+'/'+s.phase;})});
try{ccInit();}catch(eCC){}
}catch(e){}
return true;
}

function onError(msg,where){
if(!ON)return;
var m=clip(msg,300),L=R.last(),now=R.t();
if(L&&L.k==='err'&&L.m===m&&now-(L.t2||L.t)<5000){L.n=(L.n||1)+1;L.t2=now;return;}
R.note('err',{m:m,w:where?String(where):null});
persistSoon();
}


function routeCallbacks(){
var N=TC.Native;
if(!N||N.__bugCb)return;
var prev=N._cb;
N._cb=function(id,json){
if(typeof id==='string'&&id.lastIndexOf('tcbug',0)===0){
var f=CAP.pend[id];
if(!f)return false;
var v=null;
try{v=typeof json==='string'?JSON.parse(json):json;}catch(e){v=null;}
f(v);
return true;
}
return typeof prev==='function'?prev.apply(this,arguments):false;
};
N.__bugCb=true;
}
function nativeCapture(ms){
var Pr=P(),N=TC.Native;
if(!N|| !N.canCapture||typeof N.captureScreen!=='function')return Pr.resolve(null);
routeCallbacks();
return new Pr(function(res){
var id='tcbug'+(++CAP.seq)+'_'+Date.now().toString(36),done=false;
var tm=setTimeout(function(){finish(null);},ms||2500);
function finish(v){
if(done)return;
done=true;
clearTimeout(tm);
delete CAP.pend[id];
res(v&&typeof v.jpeg==='string'&&v.jpeg.length>100?{how:'native',mime:'image/jpeg',w:v.w|0,h:v.h|0,data:v.jpeg}:null);
}
CAP.pend[id]=finish;
var ok=false;
try{ok= !!N.captureScreen(id);}catch(e){ok=false;}
if(!ok)finish(null);
});
}
function canvasCapture(){
var M=TC.Main;
if(!M||typeof M.capture!=='function')return null;
var src=safe(function(){return M.canvas();}),w=src?src.width:0,h=src?src.height:0;
if(!(w>0&&h>0))return null;
var hw=Math.max(1,Math.round(w/2)),hh=Math.max(1,Math.round(h/2));
var r=M.capture({width:hw,height:hh});
if(!r|| !r.canvas)return null;
var url=r.canvas.toDataURL('image/jpeg',0.72),i=url.indexOf(',');
if(i<0||url.indexOf('image/jpeg')<0)return null;
return{how:'canvas',mime:'image/jpeg',w:hw,h:hh,data:url.slice(i+1)};
}
function frames(n){
var Pr=P();
return new Pr(function(res){
var left=n,done=false;
var tm=setTimeout(function(){if(!done){done=true;res();}},400);
var step=function(){if(done)return;if(--left<=0){done=true;clearTimeout(tm);res();}else root.requestAnimationFrame(step);};
if(typeof root.requestAnimationFrame==='function')root.requestAnimationFrame(step);else{done=true;clearTimeout(tm);res();}
});
}
function delay(ms){var Pr=P();return new Pr(function(res){setTimeout(res,ms);});}

function hideScreens(){
var out=[];
if(!DOC)return out;
var list=DOC.querySelectorAll('#ui-root .tc-screens > .tc-screen');
for(var i=0;i<list.length;i++){out.push([list[i],list[i].style.visibility]);list[i].style.visibility='hidden';}
return out;
}
function showScreens(list){for(var i=0;i<list.length;i++)list[i][0].style.visibility=list[i][1]||'';}


function capture(){
var Pr=P(),hidden=hideScreens();
var canvasShot=function(){try{return canvasCapture();}catch(e){return null;}};
return frames(2).then(function(){return delay(50);}).then(function(){return nativeCapture(2500);}).then(function(shot){
var frame=canvasShot();
showScreens(hidden);
return shot?{screen:shot,frame:frame}:{screen:frame,frame:null};
},function(){showScreens(hidden);return{screen:null,frame:null};}).then(null,function(){return Pr.resolve({screen:null,frame:null});});
}


function nativeInfo(){
var N=TC.Native;
if(!N||typeof N.deviceInfo!=='function')return null;
var v=safe(function(){return N.deviceInfo();});
return isObj(v)?v:null;
}
function device(){
var nav=root.navigator||{},d={},html=DOC?DOC.documentElement:null;
d.platform=TC.Native&&TC.Native.platform||'web';
d.app=TC.Native&&TC.Native.appVersion||null;
d.ua=nav.userAgent||'';
var ni=nativeInfo();
if(ni){d.model=ni.model||null;d.maker=ni.maker||null;d.android=ni.android||null;d.sdk=ni.sdk||null;}


if(ni&&typeof ni.availMB==='number'){
d.ram={availMB:ni.availMB,totalMB:typeof ni.totalMB==='number'?ni.totalMB:null,lowMemory:ni.lowMemory===true,
thresholdMB:typeof ni.thresholdMB==='number'?ni.thresholdMB:null};
}
d.viewport={w:root.innerWidth||0,h:root.innerHeight||0};
d.screen=root.screen?{w:root.screen.width,h:root.screen.height}:null;
d.dpr=root.devicePixelRatio||1;
d.orientation=safe(function(){return root.screen.orientation.type;})||(d.viewport.w>d.viewport.h?'landscape':'portrait');
d.largeText=hasCls(html,'tc-lt');
d.reduceMotion=hasCls(html,'tc-rm');
d.cbTiming=hasCls(html,'tc-cb');
var a=jsonSafe(safe(function(){return TC.Main.adaptiveState();}),60000);
if(a){d.tier=a.tier||null;d.quality=a.qualityId||null;d.adaptive=a;}
d.fps=FPS.list.slice();
var f=fpsNow(),paused=safe(function(){return G().isPaused();},false);
if(f!==null&& !paused)d.fps.push([R.t(),f]);
d.cores=nav.hardwareConcurrency||null;
d.memory=nav.deviceMemory||null;
d.touch=nav.maxTouchPoints||0;
d.insets=safe(function(){return TC.Native.safeInsets();});

d.mem=BOX.mem.slice();
d.audio=safe(function(){return TC.Audio.getState();});
d.audioHealth=safe(function(){return TC.Audio.health();});

d.audioOut=jsonSafe(safe(function(){return TC.PhoneAudio.latency();}),4000);
d.phone=safe(function(){return TC.PhoneAudio.state();});


d.vitals=jsonSafe(safe(function(){return TC.Analytics.vitals();}),8000);
return d;
}
function settings(){
return{
game:jsonSafe(safe(function(){return G().getSettings();}),20000),
orientation:safe(function(){return TC.UI.orientation();}),
autoTiming:jsonSafe(safe(function(){return TC.Input.autoTiming.learned();}),4000),


remote:jsonSafe(safe(function(){return TC.Remote.nonDefault();}),4000)||{},
remoteVer:safe(function(){return TC.Remote.ver();})||'base'
};
}

function gameNow(){
var g=G(),U=TC.UI;
return{
state:jsonSafe(safe(function(){return g.debugState();}),300000),
full:jsonSafe(safe(function(){return g.fullState();}),20000),
manager:jsonSafe(safe(function(){return g.managerState();}),20000),
ball:jsonSafe(safe(function(){return g.debugBall();}),20000),
balls:jsonSafe(safe(function(){return g.debugBallLog(30);}),120000),
stage:jsonSafe(safe(function(){return U.stage();}),4000),
ui:{screen:safe(function(){return U.currentScreen();}),hud:safe(function(){return U.isHUDVisible();}),controls:safe(function(){return U.areControlsVisible();}),
suspended:safe(function(){return U.isSuspended();}),hudSig:HUD.sig},
broadcast:jsonSafe(safe(function(){return TC.Broadcast.debug();}),4000),
centre:jsonSafe(safe(function(){return TC.ManagerCentre&&TC.ManagerCentre.isOpen()?TC.ManagerCentre.state():null;}),20000),
saves:jsonSafe(safe(function(){return TC.Saves.status();}),8000),
store:jsonSafe(safe(function(){return TC.Store&&TC.Store.entitlements?TC.Store.entitlements():null;}),4000)
};
}
function errors(){return jsonSafe(safe(function(){return TC.ErrorLog.list();}),400000)||[];}
function savesEnv(w){
var focus=null,fs=safe(function(){return G().fullState();});
if(fs)focus=fs.manager?'mgr':'pro';
else if(w&&(w.mgr||w.mc))focus='mgr';
else if(w&&w.pro)focus='pro';
else if(w&&(w.md||phaseOf(w.st)==='play'))focus='quick';
return{
saves:TC.Saves&&typeof TC.Saves.getItem==='function'?TC.Saves:null,ls:lsObj(),focus:focus,
proSlot:safe(function(){return TC.Pro.slot();})||Number(lsGet('tonk.pro.slot'))||1,
mgrSlot:safe(function(){return TC.Manager.slot();})||Number(lsGet('tonk.mgr.slot'))||1,

proFail:safe(function(){var st=TC.Pro.lastLoadInfo.status;return!!TC.Pro.loadFailed||st==='lost'||st==='restored';},false),
mgrFail:safe(function(){var st=TC.Manager.lastLoadInfo.status;return st==='lost'||st==='restored'||st==='world';},false)
};
}


function build(o){
o=o||{};
var t0=perfNow(),made=new Date(),ctx=o.ctx||{where:where(),game:gameNow()};
var parts={
version:TC.VERSION||null,app:TC.Native&&TC.Native.appVersion||null,made:made.toISOString(),madeAt:made,
note:clip(o.note,NOTE_MAX),from:o.from||null,where:ctx.where||null,device:device(),settings:settings(),
game:ctx.game||null,events:R.list(),session:R.info(),previous:previous(),errors:errors(),screenshot:o.shot||null,
frame3d:o.frame||null
};
var picked=pickSaves(savesEnv(ctx.where));
return storageInfo().then(function(si){if(si&&parts.device)parts.device.storage=si;return encode(picked.items);}).then(function(saves){
parts.saves=saves;
parts.savesInfo={status:jsonSafe(safe(function(){return TC.Saves.status();}),8000),slots:picked.slots,focus:picked.focus,left:[],skipped:picked.skipped};
var out=assemble(parts,{budget:BUDGET});
out.ms=Math.round(perfNow()-t0);
LAST={name:out.name,json:out.json,bytes:out.bytes};
return out;
});
}


function el(tag,cls,attrs,kids){
var e=DOC.createElement(tag);
if(cls)e.className=cls;
if(attrs)for(var k in attrs)if(hasOwn.call(attrs,k)&&attrs[k]!==null&&attrs[k]!==undefined){if(k==='text')e.textContent=attrs[k];else e.setAttribute(k,attrs[k]);}
if(kids)for(var i=0;i<kids.length;i++)if(kids[i])e.appendChild(kids[i]);
return e;
}
function sfx(name){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name);}catch(e){}}
function button(cls,text,fn,label){
var b=el('button','btn '+cls,{type:'button','aria-label':label||null},[el('span','btn-label',{text:text})]);
b.addEventListener('click',function(ev){if(b.disabled)return;sfx('ui_tap');fn(ev);});
return b;
}
function setLabel(b,text){var s=b.querySelector('.btn-label');if(s)s.textContent=text;}
var COPY={
ask:'One file: the last few minutes of play, your saves and a picture of the screen. It stays on your phone until you send it.',
native:'Thanks! Every report is read by the developer. Closed the list by mistake? Tap SEND AGAIN.',
shared:'Thanks! Every report is read by the developer.',
downloaded:'Saved to your downloads.',
cancelled:'Not sent. It is here if you want it.',
failed:'The file would not build. Try again in a moment.',
nosheet:'The share sheet would not open. Try again in a moment.'
};


function cardState(state,how){
var c=CARD;
if(!c)return;
if(state==='done'&&(how==='failed'||how==='nosheet')){state='ask';if(how==='failed')c.blob=null;}
c.state=state;
c.send.disabled=state==='busy';
c.cancel.disabled=state==='busy';
c.el.setAttribute('data-state',state);
if(state==='ask'||state==='busy'){
setLabel(c.send,state==='busy'?'MAKING THE FILE\u2026':'SEND');
setLabel(c.cancel,'CANCEL');
c.what.textContent=how==='failed'||how==='nosheet'?COPY[how]:COPY.ask;
c.file.hidden=true;
c.input.hidden=false;
return;
}
c.what.textContent=COPY[how]||COPY.native;
c.file.hidden= !c.name;
c.file.textContent=c.name||'';
c.input.hidden=true;
setLabel(c.send,'DONE');
setLabel(c.cancel,'SEND AGAIN');
}
function shareFile(blob,name,text){
var Sh=TC.Share;
if(!Sh||typeof Sh.file!=='function')return P().resolve('failed');
return Sh.file(blob,name,'application/json',text);
}
function send(){
var c=CARD;
if(!c||c.state==='busy')return;
if(c.state==='done'){close();return;}
try{if(DOC.activeElement===c.input)c.input.blur();}catch(e0){}
if(c.blob){cardState('busy');again();return;}
cardState('busy');
c.note=clip(c.input.value,NOTE_MAX);
note('report',{s:'send',note:c.note?c.note.length+' chars':null});

frames(1).then(function(){return build({note:c.note,from:c.from,ctx:c.ctx,shot:c.shot,frame:c.frame});}).then(function(f){
if(CARD!==c)return null;
c.name=f.name;
c.blob=new root.Blob([f.json],{type:'application/json'});
note('report',{s:'built',bytes:f.bytes,ms:f.ms});
return again();
}).then(null,function(e){
note('report',{s:'failed',m:clip(e&&e.message,80)});
if(CARD===c)cardState('done','failed');
});
}

function again(){
var c=CARD;
if(!c|| !c.blob)return P().resolve(null);
var text='Matchday Cricket bug report '+(TC.VERSION||'')+(c.note?': '+c.note:'');
return shareFile(c.blob,c.name,text).then(function(how){

if(how==='downloaded'&&TC.Native&&TC.Native.available)how='nosheet';
note('report',{s:how});
if(CARD===c)cardState('done',how==='native'||how==='shared'||how==='downloaded'||how==='cancelled'?how:'nosheet');
return how;
},function(){if(CARD===c)cardState('done','nosheet');return'failed';});
}
function close(){
var c=CARD;
if(!c)return false;
CARD=null;
note('report',{s:'closed'});
if(!qa())LAST=null;
try{if(c.release)c.release();}catch(e){}
try{if(c.input&&DOC.activeElement===c.input)c.input.blur();}catch(e2){}
c.el.classList.remove('is-in');
c.el.classList.add('is-leaving');
var rm=function(){if(c.el.parentNode)c.el.parentNode.removeChild(c.el);};
var rmot=safe(function(){return TC.UI.reducedMotion();},false);
if(rmot)rm();else setTimeout(rm,200);
return true;
}
function mountCard(from,ctx,shots){
var host=DOC.getElementById('ui-root')||DOC.body,shot=shots.screen||null;

var input=el('input','bk-code bk-code--in bug-note',{type:'text',maxlength:String(NOTE_MAX),placeholder:'What happened just before this?',
'aria-label':'What went wrong, and what happened just before it? (optional)',autocomplete:'off',autocapitalize:'sentences',enterkeyhint:'done',spellcheck:'true'});
input.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();input.blur();}});
var what=el('p','rpm-quip bug-what',{text:COPY.ask});
var file=el('p','bug-file',null);
file.hidden=true;
var sendB=button('btn-primary btn-block','SEND',function(){send();},null);
sendB.setAttribute('data-primary','');
var cancelB=button('btn-ghost btn-block','CANCEL',function(){if(CARD&&CARD.state==='done')again();else close();},null);
var devEmail=(TC.CONTACT&&TC.CONTACT.email)||'ranaumairnawaz@gmail.com';
var emailMsg=el('p','bug-support',null,[
  el('span',null,{text:'Support email: '}),
  el('b',null,{text:devEmail})
]);
var mailNote=el('span','bug-mail-status',{'aria-live':'polite'});
var mailBtn=button('btn-secondary btn-block','EMAIL REPORT',function(){
  var noteVal=clip(input.value,NOTE_MAX);
  var subj='Matchday Cricket Bug Report '+(TC.VERSION||'');
  var body='Hi Rana Umair Nawaz,\n\n'+(noteVal?('Issue: '+noteVal+'\n\n'):'Describe what happened:\n\n')+'App Version: '+(TC.VERSION||'')+'\nScreen: '+(from||'in-game')+'\n';
  var a=DOC.createElement('a');
  a.href='mailto:'+devEmail+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body);
  a.style.display='none';
  DOC.body.appendChild(a);
  a.click();
  DOC.body.removeChild(a);
  mailNote.textContent='Opening mail app for '+devEmail;
},'Email bug report to '+devEmail);
var copyBtn=button('btn-ghost btn-block','COPY EMAIL',function(){
  var ok=function(){mailNote.textContent='Copied: '+devEmail;try{if(TC.UI&&TC.UI.toast)TC.UI.toast('Email copied');}catch(e){}};
  if(root.navigator&&root.navigator.clipboard&&root.navigator.clipboard.writeText){
    root.navigator.clipboard.writeText(devEmail).then(ok,function(){mailNote.textContent=devEmail;});
  }else{
    try{
      var ta=DOC.createElement('textarea');ta.value=devEmail;ta.style.position='fixed';ta.style.opacity='0';
      DOC.body.appendChild(ta);ta.select();DOC.execCommand('copy');DOC.body.removeChild(ta);ok();
    }catch(e){mailNote.textContent=devEmail;}
  }
},'Copy support email');
var card=el('div','rpm-card bug-card',{role:'dialog','aria-modal':'true','aria-labelledby':'tc-bug-t'},[
el('div','rpm-head',null,[
el('span','rpm-eb',null,[el('span',null,{text:'BUG REPORT'})]),
el('h2','rpm-title',{id:'tc-bug-t',text:'REPORT A PROBLEM'})
]),
el('div','rpm-body',null,[input,file,what,emailMsg,mailNote,el('div','rpm-btns',null,[sendB,mailBtn,copyBtn,cancelB])])
]);
var box=el('div','tc-modal tc-bug',{'data-noskip':''},[el('div','tc-modal-scrim'),card]);
host.appendChild(box);
void box.offsetWidth;
box.classList.add('is-in');
CARD={el:box,input:input,what:what,file:file,send:sendB,cancel:cancelB,from:from,ctx:ctx,shot:shot,frame:shots.frame||null,
state:'ask',name:null,blob:null,note:''};
cardState('ask');

CARD.release=safe(function(){return TC.UI.holdBack(function(){close();});});
note('report',{s:'card',shot:shot?shot.how+' '+shot.w+'x'+shot.h:'none'});
}

function open(o){
o=o||{};
if(!DOC|| !DOC.body||CARD||OPENING|| !P())return false;
if(!ON)init({});
OPENING=true;
var from=o.from==='pause'||o.from==='settings'?o.from:String(o.from||'other');
var ctx={where:where(),game:gameNow()};
note('report',{s:'open',from:from});

var block=el('div',null,{'data-noskip':'','aria-hidden':'true'});
block.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:59;background:transparent;pointer-events:auto;';
(DOC.getElementById('ui-root')||DOC.body).appendChild(block);
var done=function(shots){
if(block.parentNode)block.parentNode.removeChild(block);
OPENING=false;
try{mountCard(from,ctx,shots||{});}catch(e){note('report',{s:'card-failed',m:clip(e&&e.message,80)});}
};
capture().then(done,function(){done(null);});
return true;
}


















var CC_KEY='tonk.crashcard.v1',CC_STALE_MS=3*86400000,CC_EVERY=1500,CC_CALM=2,CC_TRIES=600;
var CC_TEXT='Something went wrong last time. Send a report?';
var CC={v:null,iv:0,tries:0,calm:0,el:null,release:null,kind:null};




function crashVerdict(prev,o){
o=o||{};
var out={show:false,kind:null,why:'none',inc:null};
if(!isObj(prev)|| !Array.isArray(prev.events)|| !prev.events.length|| !prev.started)return out;
out.inc=String(prev.started);
if(!prev.version|| !o.version||String(prev.version)!==String(o.version)){out.why='update';return out;}
var at=Date.parse(prev.at||''),nowMs=isNum(o.now)?o.now:Date.now();
if(!isNum(at)||nowMs-at>CC_STALE_MS||at-nowMs>60000){out.why='stale';return out;}
var seen=isObj(o.seen)?o.seen:{};
if(seen.inc===out.inc){out.why='seen';return out;}
if(seen.by===out.inc){out.why='consecutive';return out;}
var ev=prev.events,reached=false,stall=false;
for(var i=0;i<ev.length;i++){
var e=ev[i];
if(!isObj(e))continue;
if(e.k==='state'&&e.s&&e.s!=='boot'&&e.s!=='loading')reached=true;
if(e.k==='stall'&&isNum(e.ms)&&e.ms>=STALL_REPORT_MS&& !e.boot&& !e.sus)stall=true;
}
var last=ev[ev.length-1],hid=isObj(last)&&last.k==='app'&&last.s==='hidden';



var x=isObj(o.exit)?o.exit:null,xImp=x&&isNum(x.imp)?x.imp:0;
var xBg= !!x&&(xImp>200|| /^(user_requested|user_stopped|exit_self)$/.test(String(x.reason||'')));
if(reached&& !hid&&xBg&& !stall){out.why='background';return out;}
out.kind=reached&& !hid&& !xBg?'crash':stall?'stall':null;
if(!out.kind){out.why=reached?'clean':'boot';return out;}
out.show=true;
out.why=out.kind;
return out;
}
function ccSeen(){var o=safe(function(){return JSON.parse(lsGet(CC_KEY)||'null');});return isObj(o)?o:{};}
function ccKeep(what){
var s={inc:CC.v&&CC.v.inc||null,by:R.info().started,what:what,at:new Date().toISOString()};
lsSet(CC_KEY,JSON.stringify(s));
}
function automated(){return!!safe(function(){return root.navigator.webdriver;},false);}

function ccCalm(){
if(!DOC||DOC.hidden||CARD||OPENING||CC.el)return false;
var U=TC.UI;
if(!U||safe(function(){return U.currentScreen();})!=='title')return false;
if(safe(function(){return G().inMatch();},false))return false;
var open=function(L){return!!(L&&typeof L.isOpen==='function'&&safe(function(){return L.isOpen();},false));};
if(open(TC.ProUI)||open(TC.ManagerUI)||open(TC.ModesUI)||open(TC.CareerUI)||open(TC.StoreUI)||open(TC.RecordBookUI)||
open(TC.LeaderboardsUI)||open(TC.ManagerFieldUI))return false;
if(DOC.querySelector('.tc-modal, .bc-ftue, .pst-moment, #tc-saves-h'))return false;
if(safe(function(){return U.toastBusy();},false))return false;
return true;
}
function ccStop(){if(CC.iv){clearInterval(CC.iv);CC.iv=0;}}


function nativeExit(){
var A=TC.Analytics,v=safe(function(){return A&&typeof A.vitals==='function'?A.vitals():null;});
if(isObj(v))return{exit:isObj(v.exit)?v.exit:null};
var N=safe(function(){return root.TonkNative;});
if(!N||typeof N.vitals!=='function')return{};
var raw=safe(function(){return String(N.vitals());},'');
if(!raw)return{wait:true};
var o=safe(function(){return JSON.parse(raw);});
return{exit:isObj(o)&&isObj(o.exit)?o.exit:null};
}
function ccWatch(){
if(CC.iv|| !DOC||typeof setInterval!=='function')return;
CC.tries=0;CC.calm=0;
CC.iv=setInterval(function(){
if(++CC.tries>CC_TRIES|| !CC.v|| !CC.v.show){ccStop();return;}
CC.calm=ccCalm()?CC.calm+1:0;
if(CC.calm<CC_CALM)return;

var nx=nativeExit();
if(nx.wait&&CC.tries<12)return;
if(nx.exit&&CC.v.kind==='crash'){
var again=crashVerdict(previous(),{version:TC.VERSION||null,now:Date.now(),seen:ccSeen(),exit:nx.exit});
if(!again.show){ccStop();CC.v=again;note('crashcard',{s:'skip',why:again.why});return;}
}
ccStop();ccShow(CC.v.kind);
},CC_EVERY);
}

function crashCardSeen(what,kind){return what+':'+kind;}
function ccLog(what,kind){
note('crashcard',{s:what,kind:kind});
safe(function(){return TC.BugReport.crashCardSeen(what,kind);});
}
function ccClose(hard){
var box=CC.el;
if(!box)return;
CC.el=null;
try{if(CC.release)CC.release();}catch(e){}
CC.release=null;
box.classList.remove('is-in');
box.classList.add('is-leaving');
var rm=function(){if(box.parentNode)box.parentNode.removeChild(box);};
if(hard||safe(function(){return TC.UI.reducedMotion();},false))rm();else setTimeout(rm,200);
}
function ccAnswer(what){
if(!CC.el)return;
var kind=CC.kind;
ccKeep(what);
ccClose(what==='send');
ccLog(what,kind);
if(what==='send'){var B=TC.BugReport;if(B&&typeof B.open==='function')B.open({from:'crash'});else open({from:'crash'});}
}
function ccShow(kind){
if(!DOC||CC.el)return false;
var host=DOC.getElementById('ui-root')||DOC.body;
var line=el('p','crash-line',{id:'tc-crash-l',text:CC_TEXT});
var sendB=button('btn-primary btn-block','SEND',function(){ccAnswer('send');},'Send a report');
sendB.setAttribute('data-primary','');
var laterB=button('btn-ghost btn-block','NOT NOW',function(){ccAnswer('dismiss');},null);
var card=el('div','rpm-card crash-card',{role:'alertdialog','aria-modal':'true','aria-labelledby':'tc-crash-l'},[
el('div','rpm-body',null,[line,el('div','rpm-btns',null,[sendB,laterB])])
]);
var box=el('div','tc-modal tc-crash',{'data-noskip':''},[el('div','tc-modal-scrim'),card]);
host.appendChild(box);
void box.offsetWidth;
box.classList.add('is-in');
CC.el=box;
CC.kind=kind||'crash';
if(safe(function(){return TC.UI.getInputMode();})==='keys'){try{sendB.focus({preventScroll:true});}catch(e){}}

CC.release=safe(function(){return TC.UI.holdBack(function(){ccAnswer('dismiss');});});
ccKeep('shown');
ccLog('show',CC.kind);
return true;
}

function ccInit(){
if(automated()&& !(TC.Params&&TC.Params.crashcard==='1'))return;
var v=crashVerdict(previous(),{version:TC.VERSION||null,now:Date.now(),seen:ccSeen()});
CC.v=v;
if(v.show){note('crashcard',{s:'due',kind:v.kind});ccWatch();}
else if(v.why!=='none'&&v.why!=='clean'&&v.why!=='boot')note('crashcard',{s:'skip',why:v.why});
}

function crashCard(o){
o=o||{};
if(o.force){ccStop();ccClose(true);if(!CC.v)CC.v={show:true,kind:o.kind||'crash',why:'forced',inc:'qa'};return{shown:ccShow(o.kind||'crash'),verdict:CC.v};}
return{shown: !!CC.el,verdict:CC.v};
}


TC.BugReport={
init:init,
note:note,
events:function(){return R.list();},
onError:onError,
open:open,
isOpen:function(){return!!CARD||OPENING;},
close:close,
build:build,
capture:capture,
persist:persist,
lastFile:function(){return LAST;},

where:where,

crumbs:function(n){return crumbsOf(R.list(),Math.max(1,Math.min(40,n|0||25)),R.t());},

keys:function(){return crashKeysNow();},


crashCard:crashCard,
crashCardSeen:crashCardSeen,

background:background,
crashCardOpen:function(){return!!CC.el;},
state:function(){return{on:ON,events:R.size(),card:CARD?CARD.state:OPENING?'opening':null,hud:HUD.sig,observing: !!HUD.mo,where:W.sig,prev:PS.prev,mine:PS.mine,
watchdog: !!DOG.iv,stallSent:DOG.sent,console:CON.n,gl: !!BOX.glEl,audio:BOX.audio};},
MAX_EVENTS:MAX_EVENTS,FILE_MAX:FILE_MAX,

_Ring:Ring,_recorder:createRecorder,_pickSaves:pickSaves,_classify:classify,_summary:summary,_encode:encode,
_assemble:assemble,_fileName:fileName,_utf8Len:utf8Len,_canGzip:canGzip,_device:device,_settings:settings,
_watchdog:createWatchdog,_onStall:onStall,_shortStack:shortStack,_crumbLine:crumbLine,_crumbsOf:crumbsOf,_scrubLine:scrubLine,
_console:onConsole,_beat:boxBeat,_crashVerdict:crashVerdict,CC_KEY:CC_KEY,CC_TEXT:CC_TEXT
};
})(typeof window!=='undefined'?window:globalThis);
