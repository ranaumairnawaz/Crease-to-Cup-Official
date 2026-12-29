
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var KIND='tonk-backup',VERSION=1,PREV='tonk.backup.prev.v1',PREV_NOTE='tonk.backup.prev.at',CB_PREFIX='tcbk';
var INSTALL='tonk.install.v1';
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function fnv(s){
var h=0x811c9dc5;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h+(h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24))>>>0;}
return h.toString(36);
}
function PG(){return TC.PlayGames||null;}
function store(){try{var S=TC.Saves;if(S&&typeof S.getItem==='function')return S;}catch(e){}try{return root.localStorage||null;}catch(e2){return null;}}
function getItem(k){var s=store();try{return s?s.getItem(k):null;}catch(e){return null;}}
function setItem(k,v){var s=store();if(s)s.setItem(k,v);}
function removeItem(k){var s=store();if(s)s.removeItem(k);}
function dev(){try{return TC.Native&&typeof TC.Native.deviceWord==='function'?TC.Native.deviceWord():'phone';}catch(e){return'phone';}}

function savesOk(){
var S=TC.Saves;
if(!S||typeof S.status!=='function')return true;
try{var st=S.status();return st.phase==='ready'&&st.careers!==false;}catch(e){return false;}
}
function pad(n){return(n<10?'0':'')+n;}
function fileName(d){
return'tonk-backup-'+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())+'.json';
}
function topOf(cs){
var top=cs[0];
cs.forEach(function(c){if(num(c.matches,0)>num(top.matches,0))top=c;});
return top;
}
function nameOf(c){return String(c.name||'Your career')+(c.kind==='mgr'?' (Manager)':'');}
function seasonOf(c){var m=num(c.matches,0);return'Season '+num(c.season,1)+' · '+m+(m===1?' match':' matches');}
function describe(sum){
var cs=sum&&Array.isArray(sum.careers)?sum.careers:[];
if(!cs.length)return'No career yet';
var top=topOf(cs);
return nameOf(top)+' · '+seasonOf(top)+(cs.length>1?' (+'+(cs.length-1)+' more)':'');
}


function names(sum){
var cs=sum&&Array.isArray(sum.careers)?sum.careers.slice():[];
if(!cs.length)return'No career yet';
var top=topOf(cs);
return[top].concat(cs.filter(function(c){return c!==top;})).map(nameOf).join(', ');
}


function careersCard(M,tag,lime,sum,extra){
var cs=sum&&Array.isArray(sum.careers)?sum.careers:[];
if(!cs.length)return M.card(tag,lime,'No career yet',[extra||'']);
var top=topOf(cs),lines=[seasonOf(top)];
cs.forEach(function(c){if(c!==top)lines.push('Also: '+nameOf(c)+' · '+seasonOf(c));});

lines=lines.map(function(l){return l.replace(/(\d) (match)/g,'$1\u00a0$2');});
if(extra)lines.push(extra);
return M.card(tag,lime,nameOf(top),lines);
}


function make(nowMs){
var P=PG();
if(!P||typeof P.payload!=='function')return{error:'saves'};
if(!savesOk())return{error:'saves'};
var at=num(nowMs,Date.now()),body;
try{body=P.payload(getItem,at);}catch(e){return{error:'saves'};}
if(!body|| !isObj(body.keys)|| !body.n)return{error:'empty'};
var file={kind:KIND,v:VERSION,made:new Date(at).toISOString(),app:TC.VERSION||null,device:dev(),at:at,sum:body.sum,n:body.n,keys:body.keys};
if(body.fresh)file.fresh=body.fresh;
file.check=fnv(JSON.stringify(file.keys));
var text=JSON.stringify(file);
return{name:fileName(new Date(at)),text:text,bytes:text.length,sum:body.sum};
}
function read(text){
if(typeof text!=='string'|| !text)return{error:'empty'};
var o=null;
try{o=JSON.parse(text.charCodeAt(0)===0xFEFF?text.slice(1):text);}catch(e){return{error:'format'};}
if(!isObj(o))return{error:'format'};
if(o.kind!==KIND)return{error:'kind'};
if(num(o.v,0)>VERSION)return{error:'version'};
if(!isObj(o.keys))return{error:'format'};
if(typeof o.check==='string'&&o.check!==fnv(JSON.stringify(o.keys)))return{error:'check'};

var F=TC.FreshStart;
try{if(F&&typeof F.stampOk==='function'&& !F.stampOk(o.fresh))return{error:'epoch'};}catch(eF){}
var sum=isObj(o.sum)?o.sum:null;
if(!sum&&PG()&&typeof PG().summarize==='function'){
try{sum=PG().summarize(function(k){return Object.prototype.hasOwnProperty.call(o.keys,k)?o.keys[k]:null;});}catch(e2){sum=null;}
}
return{ok:true,file:o,sum:sum||{matches:0,careers:[]},made:typeof o.made==='string'?o.made:null,app:o.app||null};
}

function restore(file){
var P=PG();
if(!P||typeof P.applyPayload!=='function')return{error:'saves'};
if(!savesOk())return{error:'saves'};
if(!isObj(file)|| !isObj(file.keys))return{error:'format'};
var kept=null;
try{
var Ar=TC.Saves&&TC.Saves.archive,here=P.payload(getItem,Date.now());


if(Ar&&typeof Ar.put==='function'&&here&&here.sum&&here.sum.careers&&here.sum.careers.length&&Ar.put(PREV,JSON.stringify(here)))kept=here.sum;
}catch(e){}
var r=P.applyPayload({v:1,keys:file.keys,fresh:file.fresh},setItem,removeItem,getItem);

if(r&&r.ok){try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('saves:replaced',{from:'file'});}catch(eR){}}
if(r&&r.ok&&kept){try{setItem(PREV_NOTE,JSON.stringify({at:Date.now(),sum:{careers:kept.careers}}));}catch(e2){}}
return r&&r.ok?{ok:true,n:r.n}:{error:(r&&r.error)||'failed'};
}

function prevNote(){
var o=null;
try{o=JSON.parse(getItem(PREV_NOTE)||'null');}catch(e){o=null;}
return isObj(o)&&isObj(o.sum)&&Array.isArray(o.sum.careers)&&o.sum.careers.length?o:null;
}

function prevFile(){
var Ar=TC.Saves&&TC.Saves.archive,note=prevNote();
if(!note|| !Ar||typeof Ar.get!=='function')return Promise.resolve({error:'none'});
return Promise.resolve(Ar.get(PREV)).then(function(text){
var o=null;
try{o=text?JSON.parse(text):null;}catch(e){o=null;}
if(!isObj(o)|| !isObj(o.keys))return{error:'none'};
return{ok:true,file:{keys:o.keys,fresh:o.fresh},sum:isObj(o.sum)?o.sum:note.sum,made:new Date(num(note.at,0)||Date.now()).toISOString(),undo:true};
},function(){return{error:'none'};});
}
function restart(){
var go=function(){try{root.location.reload();}catch(e){}};
try{var S=TC.Saves,f=S&&typeof S.flush==='function'?S.flush():null;if(f&&typeof f.then==='function'){f.then(go,go);setTimeout(go,3000);return;}}catch(e){}
go();
}


function share(){
var m=make();
if(m.error)return Promise.resolve(m.error);
var Sh=TC.Share;
if(!Sh||typeof Sh.file!=='function')return Promise.resolve('failed');
var blob=null;
try{blob=new Blob([m.text],{type:'application/json'});}catch(e){return Promise.resolve('failed');}
return Sh.file(blob,m.name,'application/json','My Matchday Cricket careers: '+names(m.sum)+'. Keep this file safe.');
}

function nativeSaver(){
try{return root.TonkNative&&typeof root.TonkNative.saveTextFile==='function'?root.TonkNative:null;}catch(e){return null;}
}
function canSaveToPhone(){return!!nativeSaver();}



function saveToPhone(){
var NT=nativeSaver();
if(!NT)return share();
var m=make();
if(m.error)return Promise.resolve(m.error);
routeCb();
return new Promise(function(resolve){
var id=CB_PREFIX+(++CB.seq)+'_'+Date.now().toString(36);
CB.pend[id]=function(v){resolve(v&&v.ok?'saved':v&&v.error==='cancelled'?'cancelled':'failed');};
try{NT.saveTextFile(id,m.name,m.text);}catch(e){delete CB.pend[id];resolve('failed');}
});
}



function shareText(name,text,msg){
var Sh=TC.Share,blob=null;
if(!Sh||typeof Sh.file!=='function')return Promise.resolve('failed');
try{blob=new Blob([text],{type:'application/json'});}catch(e){return Promise.resolve('failed');}
return Sh.file(blob,name,'application/json',msg||'');
}
function saveText(name,text,msg){
var NT=nativeSaver();
if(!NT)return shareText(name,text,msg);
routeCb();
return new Promise(function(resolve){
var id=CB_PREFIX+(++CB.seq)+'_'+Date.now().toString(36);
CB.pend[id]=function(v){resolve(v&&v.ok?'saved':v&&v.error==='cancelled'?'cancelled':v&&v.error==='too_big'?'too_big':'failed');};
try{NT.saveTextFile(id,name,text);}catch(e){delete CB.pend[id];resolve('failed');}
});
}
var CB={seq:0,pend:{}};
function routeCb(){
var N=TC.Native=TC.Native||{};
if(N.__bkRoute)return;
var prev=N._cb;
N._cb=function(id,json){
if(typeof id==='string'&&id.lastIndexOf(CB_PREFIX,0)===0){
var f=CB.pend[id];
if(!f)return false;
delete CB.pend[id];
var v=null;
try{v=typeof json==='string'?JSON.parse(json):json;}catch(e){v=null;}
f(isObj(v)?v:{error:'read'});
return true;
}
return typeof prev==='function'?prev.apply(this,arguments):false;
};
N.__bkRoute=true;
}

function pick(){
var NT=null;
try{NT=root.TonkNative&&typeof root.TonkNative.pickTextFile==='function'?root.TonkNative:null;}catch(e){NT=null;}
if(NT){
routeCb();
return new Promise(function(resolve){
var id=CB_PREFIX+(++CB.seq)+'_'+Date.now().toString(36);
CB.pend[id]=resolve;
try{NT.pickTextFile(id);}catch(e){delete CB.pend[id];resolve({error:'none'});}
});
}
var doc=root.document;
if(!doc|| !doc.createElement)return Promise.resolve({error:'none'});
return new Promise(function(resolve){
var inp=doc.createElement('input'),done=false;
inp.type='file';
inp.accept='.json,application/json,text/plain';
inp.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;';
var finish=function(v){if(done)return;done=true;try{if(inp.parentNode)inp.parentNode.removeChild(inp);}catch(e){}resolve(v);};
inp.addEventListener('change',function(){
var f=inp.files&&inp.files[0];
if(!f){finish({error:'cancelled'});return;}
if(f.size>40*1024*1024){finish({error:'too_big'});return;}
var fr=new FileReader();
fr.onload=function(){finish({text:String(fr.result||'')});};
fr.onerror=function(){finish({error:'read'});};
fr.readAsText(f);
});
(doc.body||doc.documentElement).appendChild(inp);
inp.click();
});
}


var WHY={
format:'That file is not a Matchday Cricket backup.',kind:'That file is not a Matchday Cricket backup.',
version:'That backup is from a newer version of the game. Update the game first.',
epoch:TC.FreshStart&&TC.FreshStart.WHY?TC.FreshStart.WHY.backup:'That backup is from a test version of the game. It can\'t be loaded.',
check:'That backup is damaged. Try another copy of it.',empty:'That file is empty.',
too_big:'That file is too big to be a backup.',read:'The file could not be read. Try again.',none:'This device has no way to pick a file here.'
};



function confirmRestore(r,toast,opt){
opt=opt||{};
var M=TC.Main&&TC.Main.savesScreen;
var d=dev(),D=d.toUpperCase(),undo= !!r.undo;
var go=function(){
var res=restore(r.file);
if(!res.ok){
if(M)M.show({kicker:'SAVE BACKUP',title:'COULDN\'T RESTORE',body:[res.error==='saves'?'Your saves aren\'t loaded right now. Close the game and open it again, then try again.':res.error==='epoch'?WHY.epoch:'The backup could not be put back.','Nothing on this '+d+' was changed.'],
buttons:[{label:'OK',kind:'secondary',id:'ok',onTap:function(){M.close();if(opt.onCancel)opt.onCancel();}}]});
else if(toast)toast('The backup could not be put back.');
return;
}
if(M)M.show({kicker:'SAVE BACKUP',title:'RESTORING\u2026',body:['Your careers are back. The game starts again in a moment.']});
restart();
};
if(!M){go();return;}
var P=PG(),here=null;
try{here=P&&typeof P.summarize==='function'?P.summarize(getItem):null;}catch(e){here=null;}
var made=r.made?Date.parse(r.made):0;
var again=function(){confirmRestore(r,toast,opt);};
var cancel=function(){M.close();if(opt.onCancel)opt.onCancel();};
M.show({kicker:'SAVE BACKUP',title:undo?'UNDO THE LAST RESTORE?':'RESTORE THIS BACKUP?',
body:[(undo?'The careers from before the last restore come back in place of the ones on this '+d+'.':'It replaces the careers on this '+d+'.')+' Coins and tickets never go down.'],
cards:[careersCard(M,undo?'BEFORE THE RESTORE':'IN THE FILE',true,r.sum,made?(undo?'Replaced ':'Saved ')+M.when(made):''),
careersCard(M,'ON THIS '+D,false,here,'')],
buttons:[
{label:undo?'PUT THEM BACK':'RESTORE',kind:'primary',id:'restore',sub:'This '+d+'\'s careers are replaced by '+(undo?'those.':'the file\'s.'),
onTap:function(){


M.confirm('THIS '+D+'\'S CAREERS GO','They are replaced. This '+d+' keeps one copy of them: Settings, SAVE BACKUP, UNDO THE LAST RESTORE puts them back.',
go,undo?'PUT THEM BACK':'RESTORE',again,'');
}},
{label:'CANCEL',kind:'secondary',id:'cancel',sub:'Nothing is changed.',onTap:cancel}
]});
}


function openFile(toast,opt,onNone){
pick().then(function(p){
if(!p||p.error){onNone(p&&p.error&&p.error!=='cancelled'?WHY[p.error]||WHY.read:null);return;}
var r=read(p.text);
if(!r.ok){onNone(WHY[r.error]||WHY.format);return;}
confirmRestore(r,toast,opt);
},function(){onNone(WHY.read);});
}
function section(k){
if(!k||typeof k.section!=='function'||k.inMatch)return null;
var d=dev(),onPhone=canSaveToPhone();
var said=function(h){
if(h==='empty')k.toast('No career to back up yet.');
else if(h==='saves')k.toast('Your saves aren\'t loaded right now. Close the game and open it again, then try again.');
else if(h==='failed')k.toast('The backup file could not be made. Try again.');
else if(h==='downloaded')k.toast('Backup saved to your downloads.');
else if(h==='saved')k.toast('Backup saved on this '+d+'.');
};
var fail=function(){k.toast('The backup file could not be made. Try again.');};
var goBtn=function(word,fn,label,fid){
var b=k.btn('btn-secondary btn-sm set-go',[k.h('span',null,{text:word})],fn,{label:label,fid:fid});
try{if(b&&b.setAttribute)b.setAttribute('data-fid',fid);}catch(e){}
return b;
};
var rows=[];


if(TC.YourSaves&&typeof TC.YourSaves.open==='function'){
rows.push(k.row('list','YOUR SAVES','Every career on this '+d+', and the older copies the game keeps of each one.',
goBtn('OPEN',function(){TC.YourSaves.open('settings');},'Open your saves','set-your-saves')));
}
if(onPhone){


rows.push(k.row('download','SAVE TO THIS '+d.toUpperCase(),'Every career, its coins and tickets in one file, in Downloads or a folder you pick.',
goBtn('SAVE',function(){saveToPhone().then(said,fail);},'Save a backup file of every career on this '+d,'set-backup-save')));
rows.push(k.row('upload','SHARE A BACKUP','The same file to Drive, email or a chat.',
goBtn('SHARE',function(){share().then(said,fail);},'Share a backup file of every career','set-backup-share')));
}else{
rows.push(k.row('upload','BACKUP FILE','Every career, its coins and tickets in one file. Keep it in Drive or email it to yourself.',
goBtn('SAVE',function(){share().then(said,fail);},'Save a backup file of every career','set-backup-save')));
}
rows.push(k.row('download','RESTORE FROM A FILE','Puts a backup file back on this '+d+'.',
goBtn('OPEN',function(){openFile(k.toast,null,function(why){if(why)k.toast(why);});},'Restore from a backup file','set-backup-open')));
var note=prevNote();
if(note){
rows.push(k.row('restart','UNDO THE LAST RESTORE','Puts back '+names(note.sum)+', as this '+d+' had them before.',
goBtn('UNDO',function(){
prevFile().then(function(r){if(!r.ok){k.toast('There is nothing to put back.');return;}confirmRestore(r,k.toast);});
},'Undo the last restore','set-backup-undo')));
}
return k.section('Save backup',rows,'sec--savefile');
}










function shell(){try{var n=root.TonkNative;return n&&typeof n.installInfo==='function'?n:null;}catch(e){return null;}}
function installInfo(){
var NT=shell(),o=null;
if(!NT)return null;
try{o=JSON.parse(String(NT.installInfo()||'null'));}catch(e){o=null;}
return isObj(o)&&typeof o.id==='string'&&o.id?o:null;
}

function lastSaved(){
var best=0,sx=['','.s2','.s3'];
['tonk.pro.v1','tonk.mgr.v1'].forEach(function(base){
sx.forEach(function(x){
var t=getItem(base+x),v=null;
if(!t)return;
try{v=JSON.parse(t);}catch(e){v=null;}
if(isObj(v)&&num(v.savedAt,0)>best)best=v.savedAt;
});
});
return best;
}

function restoredCheck(){
var info=installInfo();
if(!info||info.checked|| !savesOk())return null;
var P=PG(),here=null,prev=null;
try{here=P&&typeof P.summarize==='function'?P.summarize(getItem):null;}catch(e){here=null;}
try{prev=root.localStorage?root.localStorage.getItem(INSTALL):null;}catch(e2){prev=null;}
var has= !!(here&&here.careers&&here.careers.length);
var restored=has&&(info.fresh===true||(!!prev&&prev!==info.id));
try{if(root.localStorage)root.localStorage.setItem(INSTALL,info.id);}catch(e3){}
try{shell().installChecked();}catch(e4){}
return{restored:restored,info:info,sum:here,at:restored?lastSaved():0};
}


function restoreNotice(done){
var fin=false,finish=function(){if(fin)return;fin=true;try{done();}catch(e){}};
var c=null;
try{c=restoredCheck();}catch(e){c=null;}
var M=TC.Main&&TC.Main.savesScreen;
if(!c|| !c.restored|| !M){finish();return false;}
var d=dev(),D=d.toUpperCase();
var show=function(why){
var day=c.at?M.when(c.at).split(',')[0]:'';
M.show({kicker:'WELCOME BACK',title:'YOUR '+D+' RESTORED A BACKUP',
body:['Your '+d+' restored a backup'+(day?' from '+day:'')+'. It can be older than your last game.',
'If you have a newer backup file, import it here.',why||''],
cards:[careersCard(M,'ON THIS '+D+' NOW',true,c.sum,c.at?'Last saved '+M.when(c.at):'')],
buttons:[
{label:'IMPORT A BACKUP FILE',kind:'primary',id:'import',sub:'From Downloads, Drive or an email. Coins and tickets never go down.',
onTap:function(){openFile(null,{onCancel:function(){show();}},function(w){show(w);});}},
{label:'KEEP THIS',kind:'secondary',id:'keep',sub:'Play on from here. Settings, SAVE BACKUP can import a file later.',
onTap:function(){M.close();finish();}}
]});
};
show();
return true;
}

TC.SaveBackup={make:make,read:read,restore:restore,share:share,saveToPhone:saveToPhone,canSaveToPhone:canSaveToPhone,pick:pick,
saveText:saveText,shareText:shareText,
section:section,describe:describe,names:names,prevNote:prevNote,prevFile:prevFile,restoreNotice:restoreNotice,KIND:KIND,PREV:PREV,
PREV_NOTE:PREV_NOTE,INSTALL:INSTALL,WHY:WHY,_fnv:fnv,_confirm:confirmRestore,_restoredCheck:restoredCheck};
})(typeof window!=='undefined'?window:globalThis);
