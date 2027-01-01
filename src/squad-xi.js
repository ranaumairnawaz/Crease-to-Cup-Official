(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='ctc.squadxi.v1';
var PLAYER_KEY='ctc.players.v1';

function isObj(o){return!!o&&typeof o==='object'&&!Array.isArray(o);}
function clone(x,depth){
if(x===null||x===undefined||typeof x!=='object')return x;
var d=depth===undefined?0:depth;
if(d>6)return x;
if(Array.isArray(x)){
var a=new Array(x.length);
for(var i=0;i<x.length;i++)a[i]=clone(x[i],d+1);
return a;
}
var o={};
var keys=Object.keys(x);
for(var k=0;k<keys.length;k++){
var key=keys[k];
var v=x[key];
o[key]=(v!==null&&typeof v==='object')?clone(v,d+1):v;
}
return o;
}
function normName(s){return String(s||'').toLowerCase().replace(/['’-]/g,'').replace(/\s+/g,' ').trim();}
function upper(s){return String(s===null||s===undefined?'':s).toUpperCase();}
function shortOf(name){
var p=String(name||'').trim().split(/\s+/);
return (p[p.length-1]||name||'').toUpperCase();
}
function clampRating(v,d){
var n=Math.round(+v);
if(!isFinite(n))return d!==undefined?d:60;
return n<1?1:n>99?99:n;
}
function storageOf(){
try{if(root.localStorage)return root.localStorage;}catch(e){}
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e2){}
return null;
}
function storeGet(){
try{
var st=storageOf();
var s=st?st.getItem(KEY):null;
var o=s?JSON.parse(s):null;
return isObj(o)&&isObj(o.teams)?o:{v:1,teams:{}};
}catch(e){return{v:1,teams:{}};}
}
function storeSet(o){
try{
var st=storageOf();
if(!st)return false;
st.setItem(KEY,JSON.stringify({v:1,teams:o.teams||{}}));
return true;
}catch(e){return false;}
}
function playerStoreGet(){
try{
var st=storageOf();
var s=st?st.getItem(PLAYER_KEY):null;
var o=s?JSON.parse(s):null;
return isObj(o)?{
v:1,
edits:isObj(o.edits)?o.edits:{},
custom:Array.isArray(o.custom)?o.custom.filter(function(cp){return isObj(cp)&&!!cp.id&&!!cp.name;}):[]
}:{v:1,edits:{},custom:[]};
}catch(e){return{v:1,edits:{},custom:[]};}
}
function playerStoreSet(o){
try{
var st=storageOf();
if(!st)return false;
st.setItem(PLAYER_KEY,JSON.stringify({
v:1,
edits:isObj(o.edits)?o.edits:{},
custom:Array.isArray(o.custom)?o.custom:[]
}));
return true;
}catch(e){return false;}
}
var BOWL_STYLES=[
{code:'none',label:'Does Not Bowl',short:'NONE',arm:null,bowl:null,style:null},
{code:'RF',label:'Right-Arm Fast (RF)',short:'FAST',arm:'R',bowl:'fast',style:'fast'},
{code:'RFM',label:'Right-Arm Fast-Medium (RFM)',short:'FAST MED',arm:'R',bowl:'fast',style:'fast'},
{code:'RMF',label:'Right-Arm Medium-Fast (RMF)',short:'MED FAST',arm:'R',bowl:'medium',style:'medium'},
{code:'RM',label:'Right-Arm Medium (RM)',short:'MEDIUM',arm:'R',bowl:'medium',style:'medium'},
{code:'OB',label:'Right-Arm Off Spin (OB)',short:'OFF SPIN',arm:'R',bowl:'offspin',style:'offspin'},
{code:'LB',label:'Right-Arm Leg Spin (LB)',short:'LEG SPIN',arm:'R',bowl:'legspin',style:'legspin'},
{code:'LF',label:'Left-Arm Fast (LF)',short:'LA FAST',arm:'L',bowl:'fast',style:'fast'},
{code:'LFM',label:'Left-Arm Fast-Medium (LFM)',short:'LA F-MED',arm:'L',bowl:'fast',style:'fast'},
{code:'LMF',label:'Left-Arm Medium-Fast (LMF)',short:'LA M-FST',arm:'L',bowl:'medium',style:'medium'},
{code:'LM',label:'Left-Arm Medium (LM)',short:'LA MED',arm:'L',bowl:'medium',style:'medium'},
{code:'SLA',label:'Slow Left-Arm Orthodox (SLA)',short:'LA SPIN',arm:'L',bowl:'offspin',style:'offspin'},
{code:'SLC',label:'Left-Arm Wrist Spin (SLC)',short:'LA WRIST',arm:'L',bowl:'legspin',style:'legspin'}
];
var BOWL_MIRROR={RF:'LF',LF:'RF',RFM:'LFM',LFM:'RFM',RMF:'LMF',LMF:'RMF',RM:'LM',LM:'RM',OB:'SLA',SLA:'OB',LB:'SLC',SLC:'LB'};
function bowlStyleMeta(code){
var c=String(code||'').toUpperCase();
for(var i=0;i<BOWL_STYLES.length;i++)if(BOWL_STYLES[i].code===c)return BOWL_STYLES[i];
return BOWL_STYLES[0];
}
function inferBowlCode(p){
if(!p)return'none';
var bt=String(p.bowlType||'').toUpperCase().trim();
if(bt){for(var i=0;i<BOWL_STYLES.length;i++)if(BOWL_STYLES[i].code===bt)return bt;}
var st=String(p.style||p.bowl||'').toLowerCase().trim();
var left=p.arm==='L';
if(!st||st==='none')return'none';
if(st.indexOf('leg')>=0||st.indexOf('wrist')>=0||st==='slc'||st==='lb')return left?'SLC':'LB';
if(st.indexOf('off')>=0||st.indexOf('sla')>=0||st.indexOf('ortho')>=0||st.indexOf('spin')>=0)return left?'SLA':'OB';
if(st.indexOf('fast-med')>=0||st.indexOf('fast med')>=0||st==='rfm'||st==='lfm')return left?'LFM':'RFM';
if(st.indexOf('med-fast')>=0||st.indexOf('med fast')>=0||st==='rmf'||st==='lmf')return left?'LMF':'RMF';
if(st.indexOf('fast')>=0||st.indexOf('pace')>=0)return left?'LF':'RF';
if(st.indexOf('med')>=0||st.indexOf('seam')>=0)return left?'LM':'RM';
return'none';
}
function normalizeRatings(r,role,hasBowl){
var src=isObj(r)?r:{};
var sb=isObj(src.bat)?src.bat:src;
var sw=isObj(src.bowl)?src.bowl:src;
var sf=isObj(src.field)?src.field:src;
var rl=String(role||'batter').toLowerCase();
var defBat=rl==='bowler'?48:rl==='allrounder'?68:rl==='keeper'?72:74;
var defBowl=hasBowl?(rl==='bowler'?74:rl==='allrounder'?68:46):36;
var defCat=rl==='keeper'?84:70;
return{
bat:{
timing:clampRating(sb.timing,defBat),
power:clampRating(sb.power,defBat),
placement:clampRating(sb.placement,defBat),
vsPace:clampRating(sb.vsPace,defBat),
vsSpin:clampRating(sb.vsSpin,defBat),
temperament:clampRating(sb.temperament,defBat)
},
bowl:{
accuracy:clampRating(sw.accuracy,defBowl),
pace:clampRating(sw.pace,defBowl),
movement:clampRating(sw.movement,defBowl),
variation:clampRating(sw.variation,defBowl),
stamina:clampRating(sw.stamina,defBowl)
},
field:{
catching:clampRating(sf.catching,defCat)
}
};
}
function hash(s){
var h=2166136261>>>0;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
}
function stablePlayerKey(origId,origName){
var id=String(origId||'').trim();
if(id&&!/^px-/.test(id))return'id:'+id;
var nm=normName(origName);
return nm?'nm:'+nm:'';
}
function findEditFor(p,ps){
if(!p)return null;
var edits=(ps||playerStoreGet()).edits;
if(!edits)return null;
var cands=[];
if(p._origId&&!/^px-/.test(String(p._origId)))cands.push('id:'+String(p._origId));
if(p.id&&!/^px-/.test(String(p.id)))cands.push('id:'+String(p.id));
if(p.realId)cands.push('id:rd-'+String(p.realId),'id:'+String(p.realId));
if(p._origName)cands.push('nm:'+normName(p._origName));
if(p.name)cands.push('nm:'+normName(p.name));
for(var i=0;i<cands.length;i++){
if(edits[cands[i]])return{key:cands[i],patch:edits[cands[i]]};
}
return null;
}
function applyPatchToCopy(base,patch,editKey){
var c=clone(base);
if(!c._origId)c._origId=String(base.id||'');
if(!c._origName)c._origName=String(base.name||'');
if(patch.name){c.name=String(patch.name).trim();}
if(patch.short){c.short=upper(String(patch.short).trim());}
else if(patch.name){c.short=shortOf(c.name);}
if(patch.bat==='L'||patch.bat==='R')c.bat=patch.bat;
if(patch.arm==='L'||patch.arm==='R')c.arm=patch.arm;
var bCode=patch.bowlType!==undefined?String(patch.bowlType||'none'):inferBowlCode(c);
var meta=bowlStyleMeta(bCode);
if(meta.code==='none'){
c.bowl=null;c.bowlType=null;c.style=null;c.bowlStyle='';
}else{
c.bowl=meta.bowl;
c.bowlType=meta.code;
c.style=meta.style;
c.bowlStyle=meta.short;
c.arm=patch.arm==='L'||patch.arm==='R'?patch.arm:meta.arm;
}
if(patch.role)c.role=patch.role;
if(patch.keeper!==undefined){
c.keeper=!!patch.keeper;
if(c.keeper&&c.role!=='allrounder')c.role='keeper';
}
if(patch.ratings){
c.ratings=normalizeRatings(patch.ratings,c.role,meta.code!=='none');
}
if(patch.shirtNo!==undefined){
if(patch.shirtNo===null||patch.shirtNo===''){delete c.shirtNo;delete c.jerseyNo;delete c.number;}
else{c.shirtNo=patch.shirtNo;c._shirtSrc='custom';}
}
if(patch.shirtName!==undefined){
var psn=String(patch.shirtName||'').trim().toUpperCase().slice(0,14);
if(psn)c.shirtName=psn;else delete c.shirtName;
}
if(patch.look&&isObj(patch.look)){
c.look=mergeLook(c.look,patch.look);
if(patch.look.height!==undefined)c.heightCm=heightToCm(patch.look.height);
}
if(patch.heightCm!==undefined&&isFinite(Number(patch.heightCm))){
c.heightCm=clampHeightCm(patch.heightCm);
if(!c.look)c.look={};
c.look.height=cmToHeight(c.heightCm);
}
c._edited=true;
c._editKey=editKey||'';
return c;
}
function patchPlayerObj(p,ps){
if(!p)return p;
var store=ps||playerStoreGet();
if(p.id&&store.custom&&store.custom.length){
for(var ci=0;ci<store.custom.length;ci++){
if(store.custom[ci].id===p.id){
var cc=clone(store.custom[ci]);
if(p._poolTag)cc._poolTag=p._poolTag;
return cc;
}
}
}
var hit=findEditFor(p,store);
if(!hit)return p;
return applyPatchToCopy(p,hit.patch,hit.key);
}
function syncRenameInSavedXIs(oldNorm,newNorm){
if(!oldNorm||!newNorm||oldNorm===newNorm)return;
var o=storeGet(),changed=false;
Object.keys(o.teams).forEach(function(tk){
var t=o.teams[tk];
if(!isObj(t))return;
if(Array.isArray(t.xi)){
for(var i=0;i<t.xi.length;i++)if(normName(t.xi[i])===oldNorm){t.xi[i]=newNorm;changed=true;}
}
if(normName(t.captain)===oldNorm){t.captain=newNorm;changed=true;}
if(normName(t.keeper)===oldNorm){t.keeper=newNorm;changed=true;}
if(Array.isArray(t.drafted)){
for(var j=0;j<t.drafted.length;j++){
if(typeof t.drafted[j]==='string'&&normName(t.drafted[j])===oldNorm){t.drafted[j]=newNorm;changed=true;}
else if(isObj(t.drafted[j])&&normName(t.drafted[j].name)===oldNorm){t.drafted[j].name=newNorm;changed=true;}
}
}
});
if(changed)storeSet(o);
}
function removeNameFromSavedXIs(remNorm){
if(!remNorm)return;
var o=storeGet(),changed=false;
Object.keys(o.teams).forEach(function(tk){
var t=o.teams[tk];
if(!isObj(t))return;
if(Array.isArray(t.xi)){
var nf=t.xi.filter(function(x){return normName(x)!==remNorm;});
if(nf.length!==t.xi.length){t.xi=nf;changed=true;}
}
if(normName(t.captain)===remNorm){t.captain='';changed=true;}
if(normName(t.keeper)===remNorm){t.keeper='';changed=true;}
if(Array.isArray(t.drafted)){
var df=t.drafted.filter(function(x){return typeof x==='string'?normName(x)!==remNorm:(!isObj(x)||normName(x.name)!==remNorm);});
if(df.length!==t.drafted.length){t.drafted=df;changed=true;}
}
});
if(changed)storeSet(o);
}
function savePlayerEdit(origId,origName,data){
if(!data||!String(data.name||'').trim())return null;
var key=stablePlayerKey(origId,origName);
if(!key)return null;
var ps=playerStoreGet();
var prev=ps.edits[key];
var prevName=(prev&&prev.name)||origName;
var cleanName=String(data.name).trim();
var meta=bowlStyleMeta(data.bowlType);
var arm=(data.arm==='L'||data.arm==='R')?data.arm:(meta.arm||'R');
var role=String(data.role||(data.keeper?'keeper':(meta.code!=='none'?'bowler':'batter'))).toLowerCase();
var parsedNo=(function(v){
if(v===null||v===undefined||String(v).trim()==='')return'';
var n=parseInt(String(v).trim(),10);
return isFinite(n)&&n>=0&&n<=99?n:'';
})(data.shirtNo);
var cleanShirtNm=String(data.shirtName||'').trim().toUpperCase().slice(0,14);
var patch={
name:cleanName,
short:upper(String(data.short||'').trim())||shortOf(cleanName),
bat:data.bat==='L'?'L':'R',
arm:arm,
bowlType:meta.code,
bowl:meta.bowl,
style:meta.style,
keeper:!!data.keeper,
role:role,
shirtNo:parsedNo,
shirtName:cleanShirtNm,
ratings:normalizeRatings(data.ratings,role,meta.code!=='none'),
origId:String(origId||''),
origName:String(origName||cleanName),
updatedAt:Date.now()
};
if(data.look&&isObj(data.look)){
patch.look=normalizeLook(data.look,prev&&prev.look);
patch.heightCm=heightToCm(patch.look.height);
}else if(prev&&isObj(prev.look)){
patch.look=clone(prev.look);
if(prev.heightCm!==undefined)patch.heightCm=prev.heightCm;
}
ps.edits[key]=patch;
if(!playerStoreSet(ps))return null;
syncRenameInSavedXIs(normName(prevName),normName(cleanName));
if(origName)syncRenameInSavedXIs(normName(origName),normName(cleanName));
return patch;
}
function resetPlayerEdit(origId,origName){
var ps=playerStoreGet();
var keys=[];
if(origId&&!/^px-/.test(String(origId)))keys.push('id:'+String(origId));
if(origName)keys.push('nm:'+normName(origName));
var removed=false;
keys.forEach(function(k){
if(ps.edits[k]){
var oldEditedName=ps.edits[k].name;
delete ps.edits[k];
removed=true;
if(oldEditedName&&origName)syncRenameInSavedXIs(normName(oldEditedName),normName(origName));
}
});
if(removed)playerStoreSet(ps);
return removed;
}
function addCustomPlayer(teamId,data){
if(!data||!String(data.name||'').trim())return null;
var ps=playerStoreGet();
var cleanName=String(data.name).trim();
var id='cp-'+Date.now().toString(36)+'-'+(hash(cleanName+Math.random())&0xffff).toString(16);
var meta=bowlStyleMeta(data.bowlType);
var arm=(data.arm==='L'||data.arm==='R')?data.arm:(meta.arm||'R');
var role=String(data.role||(data.keeper?'keeper':(meta.code!=='none'?'bowler':'batter'))).toLowerCase();
var tk=normKey(teamId);
var teams=Array.isArray(data.teams)&&data.teams.length?data.teams.map(normKey).filter(Boolean):(tk?[tk]:[]);
var addShirtNo=(function(v){
if(v!==null&&v!==undefined&&String(v).trim()!==''){
var n=parseInt(String(v).trim(),10);
if(isFinite(n)&&n>=0&&n<=99)return n;
}
if(TC.JerseyNumbers&&typeof TC.JerseyNumbers.pickUnused==='function'){
try{var rt=rawTeam(teamId);return TC.JerseyNumbers.pickUnused(buildPool(teamId,rt),rt);}catch(e){}
}
return undefined;
})(data.shirtNo);
var addShirtName=String(data.shirtName||'').trim().toUpperCase().slice(0,14);
var cp={
id:id,
name:cleanName,
short:upper(String(data.short||'').trim())||shortOf(cleanName),
bat:data.bat==='L'?'L':'R',
arm:arm,
bowlType:meta.code==='none'?null:meta.code,
bowl:meta.bowl,
style:meta.style,
bowlStyle:meta.code==='none'?'':meta.short,
keeper:!!data.keeper,
role:role,
ratings:normalizeRatings(data.ratings,role,meta.code!=='none'),
seed:hash('cp:'+id),
g:data.g==='f'||isFemaleTeamId(teamId)?'f':undefined,
_customPlayer:true,
_poolTag:'CUSTOM',
_teams:teams,
createdAt:Date.now()
};
if(addShirtNo!==undefined){cp.shirtNo=addShirtNo;cp._shirtSrc='custom';}
if(addShirtName)cp.shirtName=addShirtName;
if(data.look&&isObj(data.look)){
cp.look=normalizeLook(data.look);
cp.heightCm=heightToCm(cp.look.height);
}
ps.custom.push(cp);
if(!playerStoreSet(ps))return null;
return clone(cp);
}
function updateCustomPlayer(id,data){
if(!id||!data||!String(data.name||'').trim())return null;
var ps=playerStoreGet();
var idx=-1;
for(var i=0;i<ps.custom.length;i++)if(ps.custom[i].id===id){idx=i;break;}
if(idx<0)return null;
var old=ps.custom[idx];
var cleanName=String(data.name).trim();
var meta=bowlStyleMeta(data.bowlType);
var arm=(data.arm==='L'||data.arm==='R')?data.arm:(meta.arm||'R');
var role=String(data.role||(data.keeper?'keeper':(meta.code!=='none'?'bowler':'batter'))).toLowerCase();
var updShirtNo=(function(v){
if(v===null||v===undefined||String(v).trim()==='')return'';
var n=parseInt(String(v).trim(),10);
return isFinite(n)&&n>=0&&n<=99?n:'';
})(data.shirtNo);
var updShirtName=String(data.shirtName||'').trim().toUpperCase().slice(0,14);
var updated={
id:old.id,
name:cleanName,
short:upper(String(data.short||'').trim())||shortOf(cleanName),
bat:data.bat==='L'?'L':'R',
arm:arm,
bowlType:meta.code==='none'?null:meta.code,
bowl:meta.bowl,
style:meta.style,
bowlStyle:meta.code==='none'?'':meta.short,
keeper:!!data.keeper,
role:role,
ratings:normalizeRatings(data.ratings,role,meta.code!=='none'),
seed:old.seed||hash('cp:'+old.id),
g:old.g,
_customPlayer:true,
_poolTag:'CUSTOM',
_teams:Array.isArray(data.teams)&&data.teams.length?data.teams.map(normKey).filter(Boolean):(old._teams||[]),
createdAt:old.createdAt||Date.now(),
updatedAt:Date.now()
};
if(updShirtNo!==''){updated.shirtNo=updShirtNo;updated._shirtSrc='custom';}
if(updShirtName)updated.shirtName=updShirtName;
if(data.look&&isObj(data.look)){
updated.look=normalizeLook(data.look,old.look);
updated.heightCm=heightToCm(updated.look.height);
}else if(old.look&&isObj(old.look)){
updated.look=clone(old.look);
if(old.heightCm!==undefined)updated.heightCm=old.heightCm;
}
ps.custom[idx]=updated;
if(!playerStoreSet(ps))return null;
syncRenameInSavedXIs(normName(old.name),normName(cleanName));
return clone(updated);
}
function deleteCustomPlayer(id){
if(!id)return false;
var ps=playerStoreGet();
var removed=null;
ps.custom=ps.custom.filter(function(cp){
if(cp.id===id){removed=cp;return false;}
return true;
});
if(!removed)return false;
playerStoreSet(ps);
removeNameFromSavedXIs(normName(removed.name));
return true;
}
function getCustomPlayers(teamId){
var ps=playerStoreGet();
if(!teamId)return ps.custom.map(clone);
var k=normKey(teamId);
return ps.custom.filter(function(cp){
return Array.isArray(cp._teams)&&cp._teams.indexOf(k)>=0;
}).map(clone);
}
function getPlayerEdits(){return clone(playerStoreGet().edits);}
function isPlayerEdited(p){
if(!p)return false;
if(p._customPlayer||p._edited)return true;
return!!findEditFor(p,playerStoreGet());
}
function keyString(id){
if(!id)return'';
if(typeof id==='object')return String(id.ref||id.id||'').trim();
return String(id).trim();
}
function normKey(id){
var s=keyString(id).toUpperCase();
if(!s)return'';
var isW=false;
if(s.indexOf('W:')===0){isW=true;s=s.slice(2);}
if(s.indexOf('PS:')===0)s=s.slice(3);
if(s.indexOf('NAT:')===0)s=s.slice(4);
if(isW){
if(/^[A-Z]{3}$/.test(s))return s+'-W';
if(/^[A-Z]{3}-W$/.test(s))return s;
if(/^H100-/.test(s))return s.replace(/^H100-/,'H100W-');
if(/^H100W-/.test(s))return s;
return'W:'+s;
}
return s;
}
function isFemaleTeamId(id){
var raw=keyString(id).toUpperCase();
if(/^W:/.test(raw)||/:F$/.test(raw))return true;
var k=normKey(raw);
return /-W$/.test(k)||/^H100W-/.test(k)||/^W:/.test(k);
}
function resolvePlaySide(id){
var PS=TC.PlaySides;
if(!PS||!id)return null;
try{
if(typeof PS.isGreat==='function'&&PS.isGreat(id)&&typeof PS.greatsTeam==='function'){
var gt=PS.greatsTeam(id);
if(gt&&Array.isArray(gt.players)&&gt.players.length)return gt;
}
if(typeof PS.isHundred==='function'&&PS.isHundred(id)&&typeof PS.hundredTeam==='function'){
var ht=PS.hundredTeam(id);
if(ht&&Array.isArray(ht.players)&&ht.players.length)return ht;
}
if(typeof PS.isLeagueTeam==='function'&&PS.isLeagueTeam(id)&&typeof PS.leagueTeam==='function'){
var lt=PS.leagueTeam(id);
if(lt&&Array.isArray(lt.players)&&lt.players.length)return lt;
}
}catch(e){}
return null;
}
function rawTeam(idOrRef){
var D=TC.Data;
if(!idOrRef)return null;
if(typeof idOrRef==='object'&&Array.isArray(idOrRef.players))return idOrRef;
var raw=String(idOrRef).trim();
if(!raw)return null;
var k=normKey(raw);
if(TC.RepTeams&&typeof TC.RepTeams.isRep==='function'&&TC.RepTeams.isRep(k)){
var rt=TC.RepTeams.buildTeam(k);
if(rt&&Array.isArray(rt.players)&&rt.players.length)return rt;
}
var psDirect=resolvePlaySide(k);
if(psDirect)return psDirect;
var isRef=/^(w:|ps:|nat:|tpl:|lg:|dom:|club:|sch:)/i.test(raw);
var bare=raw.replace(/^w:/i,'').replace(/^ps:/i,'').replace(/^nat:/i,'');
var psBare=resolvePlaySide(bare);
if(psBare)return psBare;
if(D&&typeof D.getTeam==='function'){
var want=(isRef&&k.indexOf(':')>=0)?'':k;
if(want){
var t=D.getTeam(want);
if(t&&Array.isArray(t.players)&&t.players.length){
var tid=normKey(t.id||'');
if(tid===want)return t;
}
}
}
if(TC.QPMatch&&typeof TC.QPMatch._rawTeam==='function'){
var qt=TC.QPMatch._rawTeam(raw,'T20');
if(qt&&Array.isArray(qt.players)&&qt.players.length)return qt;
}
if(D&&typeof D.getTeam==='function'&&k&&k.indexOf(':')<0){
var ft=D.getTeam(k);
if(ft&&Array.isArray(ft.players)&&ft.players.length){
if(normKey(ft.id||'')===k)return ft;
}
}
return null;
}
function batScore(p){
var b=p&&p.ratings&&p.ratings.bat;
if(!b)return 50;
return Math.round(((b.timing||50)+(b.power||50)+(b.placement||50)+(b.vsPace||50)+(b.vsSpin||50))/5);
}
function bowlScore(p){
var b=p&&p.ratings&&p.ratings.bowl;
if(!b)return 30;
return Math.round(((b.accuracy||30)+(b.pace||30)+(b.movement||30)+(b.variation||30))/4);
}
function roleCode(p,isKeeper){
if(isKeeper||p&&p.keeper||p&&p.role==='keeper')return'WK';
var r=String((p&&p.role)||'').toLowerCase();
var bl=bowlScore(p),bt=batScore(p);
if(r==='allrounder'||(p&&p.bowl&&bt>=62&&bl>=56))return'AR';
if(r==='bowler'||(p&&p.bowl&&bl>=58&&bt<64))return'BOWL';
return'BAT';
}
function roleLabel(p,isKeeper){
var c=roleCode(p,isKeeper);
if(c==='WK')return'WK-BAT';
if(c==='AR')return'ALL-ROUNDER';
if(c==='BOWL'){
var st=String((p&&p.bowl)||'').toLowerCase();
if(st==='offspin'||st==='legspin'||st==='spin')return'SPIN BOWL';
if(st==='seam'||st==='medium')return'SEAM BOWL';
return'PACE BOWL';
}
return'BATTER';
}
function realPool(women){
var R=TC.RealData;
if(!R)return[];
var src=women?(typeof R.women==='function'&&R.women()?R.women().nations:null):R.nations;
if(!src)return[];
var D=TC.Data,out=[],seen={};
Object.keys(src).forEach(function(code){
var nat=src[code];
if(!nat||!Array.isArray(nat.players))return;
nat.players.forEach(function(x){
var nm=normName(x.name);
if(!nm||seen[nm])return;
seen[nm]=true;
var pl=null;
try{pl=D&&typeof D.realPlayer==='function'?D.realPlayer(x):null;}catch(e){pl=null;}
if(!pl)return;
if(x.ratings&&!pl.ratings)pl.ratings=clone(x.ratings);
if(x.role&&!pl.role)pl.role=x.role;
if(x.bowl&&!pl.bowl)pl.bowl=x.bowl;
if(x.bowlType&&!pl.bowlType)pl.bowlType=x.bowlType;
if(x.keeper)pl.keeper=true;
if(x.star)pl.star=true;
if(women)pl.g='f';
pl._nation=code;
out.push(pl);
});
});
return out;
}
var GLOBAL_CACHE={m:null,f:null};
function getGlobalPool(women){
var key=women?'f':'m';
if(GLOBAL_CACHE[key])return GLOBAL_CACHE[key];
var list=realPool(women);
// Sort by overall strength (best stars first)
list.sort(function(a,b){
var oa=Math.max(batScore(a),bowlScore(a))+Math.min(batScore(a),bowlScore(a))*0.25;
var ob=Math.max(batScore(b),bowlScore(b))+Math.min(batScore(b),bowlScore(b))*0.25;
return ob-oa;
});
GLOBAL_CACHE[key]=list;
return list;
}
function findRealByName(name,women){
var target=normName(name);
var pool=getGlobalPool(women);
for(var i=0;i<pool.length;i++)if(normName(pool[i].name)===target)return pool[i];
return null;
}
function findRealById(id,women){
var s=String(id||'');
var pool=getGlobalPool(women);
for(var i=0;i<pool.length;i++)if(String(pool[i].id||'')===s)return pool[i];
return null;
}
var LEAGUE_HOME={
IPL:'IND',
PSL:'PAK',
HUNDRED:'ENG',
BBL:'AUS',
SA20:'RSA',
CPL:'WIN',
ILT20:'UAE'
};
function nationOfTeam(id){
var k=normKey(id);
if(/^[A-Z]{3}(-W)?$/.test(k))return k.replace(/-W$/,'');
var gr=/^GR-([A-Z]{3})$/.exec(k);
if(gr)return gr[1];
var lg=/^LG-([A-Z0-9]+)-/.exec(k);
if(lg&&LEAGUE_HOME[lg[1]])return LEAGUE_HOME[lg[1]];
if(/^H100W?-/.test(k))return'ENG';
return null;
}
function buildPool(idOrRef,baseObj,storeObj,psObj){
var raw=baseObj||rawTeam(idOrRef);
if(!raw||!Array.isArray(raw.players))return[];
var reqKey=normKey(idOrRef);
var baseKey=normKey(raw.ref||raw.id||idOrRef);
var k=reqKey||baseKey;
var women=!!raw.women||isFemaleTeamId(idOrRef)||isFemaleTeamId(raw.ref||raw.id);
var psSnap=psObj&&isObj(psObj)?psObj:playerStoreGet();
var pool=[],seen={};
function pushPlayer(p,tag){
if(!p||!p.name)return;
var patched=patchPlayerObj(p,psSnap);
var nm=normName(patched.name);
if(!nm||seen[nm])return;
seen[nm]=true;
var c=clone(patched);
if(tag&&!c._poolTag)c._poolTag=tag;
if(!c.id)c.id='px-'+k.toLowerCase()+'-'+(hash(c.name)&0xfffff).toString(16);
pool.push(c);
}
// 1. Base team players (always first so default 11 stays intact; enrich missing ratings from RealData)
raw.players.forEach(function(p){
var enrich=clone(p);
if(!enrich.ratings){
var match=findRealByName(p.name,women);
if(match){
if(match.ratings)enrich.ratings=clone(match.ratings);
if(match.role&&!enrich.role)enrich.role=match.role;
if(match.bowl&&!enrich.bowl)enrich.bowl=match.bowl;
if(match.bowlType&&!enrich.bowlType)enrich.bowlType=match.bowlType;
if(match.star)enrich.star=true;
}
}
pushPlayer(enrich,'SQUAD');
});

// 2. RealData extra format players for national teams (T20/ODI/TEST + full nation pool)
var R=TC.RealData;
var natCode=raw.nation||nationOfTeam(k)||nationOfTeam(baseKey);
var natData=R?(women?(typeof R.women==='function'&&R.women()?R.women().nations:null):R.nations):null;
var D=TC.Data;
if(natCode&&natData&&natData[natCode]&&Array.isArray(natData[natCode].players)){
natData[natCode].players.forEach(function(x){
if(pool.length>=26)return;
var np=null;
try{np=D&&typeof D.realPlayer==='function'?D.realPlayer(x):null;}catch(e){np=null;}
if(np){
if(x.ratings)np.ratings=clone(x.ratings);
if(x.role)np.role=x.role;
if(x.bowl)np.bowl=x.bowl;
if(x.bowlType)np.bowlType=x.bowlType;
if(x.keeper)np.keeper=true;
if(x.star)np.star=true;
if(women)np.g='f';
pushPlayer(np,natCode+' POOL');
}
});
}

// 3. For Franchise Leagues, ensure deep 18-20 player pool with top international & domestic T20 reserves
var isLg=/^LG-/.test(k)||/^H100/.test(k)||/^(W:)?(TPL|LG):/.test(k)||/^LG-/.test(baseKey)||/^H100/.test(baseKey);
var isGreats=/^GR-/.test(k)||/^GR-/.test(baseKey);
if(isLg&&pool.length<18){
var gPool=getGlobalPool(women);
var seed=hash(k);
var start=seed%Math.max(1,gPool.length-40);
if(natCode&&natData&&natData[natCode]){
for(var h=0;h<gPool.length&&pool.length<16;h++){
if(gPool[h]._nation===natCode)pushPlayer(gPool[h],'RESERVE');
}
}
for(var gi=0;gi<gPool.length&&pool.length<18;gi++){
var gp=gPool[(start+gi*7)%gPool.length];
if(gp)pushPlayer(gp,'T20 POOL');
}
}
// 4. For All-Time Greats / World XI, ensure deep legends pool (up to 22)
if(isGreats&&pool.length<22){
var gPool2=getGlobalPool(women);
for(var gr=0;gr<gPool2.length&&pool.length<22;gr++){
var gx=gPool2[gr];
if(gx)pushPlayer(gx,'ALL-STAR');
}
}
// 5. Append any user-drafted extra players saved for this team
var allTeams=(storeObj&&isObj(storeObj.teams)?storeObj:storeGet()).teams;
var st=allTeams[k]||(baseKey&&allTeams[baseKey])||null;
if(st&&Array.isArray(st.drafted)){
st.drafted.forEach(function(dp){
if(!dp)return;
if(typeof dp==='string'){
var found=findRealByName(dp,women)||findRealById(dp,women);
if(found)pushPlayer(found,'DRAFTED');
}else if(isObj(dp)&&dp.name){
pushPlayer(dp,'DRAFTED');
}
});
}
// 6. Append user-created custom players assigned to this team
if(psSnap&&Array.isArray(psSnap.custom)){
psSnap.custom.forEach(function(cp){
if(!cp||!cp.name)return;
var assigned=Array.isArray(cp._teams)?cp._teams:[];
if(assigned.indexOf(k)>=0||(baseKey&&assigned.indexOf(baseKey)>=0)){
pushPlayer(cp,'CUSTOM');
}
});
}
return pool;
}

function defaultState(pool,baseTeam){
var xi=[];
var n=Math.min(11,pool.length);
for(var i=0;i<n;i++)xi.push(normName(pool[i].name));
var cap=(baseTeam&&typeof baseTeam.captain==='number'&&baseTeam.captain>=0&&baseTeam.captain<n)?xi[baseTeam.captain]:xi[0]||'';
var wk=(baseTeam&&typeof baseTeam.keeper==='number'&&baseTeam.keeper>=0&&baseTeam.keeper<n)?xi[baseTeam.keeper]:'';
if(!wk){
for(var j=0;j<n;j++)if(pool[j].keeper||pool[j].role==='keeper'){wk=xi[j];break;}
if(!wk&&xi.length)wk=xi[Math.min(4,xi.length-1)];
}
return{xi:xi,captain:cap,keeper:wk,drafted:[]};
}

function getSaved(id){
var k=normKey(id);
var o=storeGet().teams[k];
return isObj(o)&&Array.isArray(o.xi)&&o.xi.length===11?o:null;
}
function isCustom(id){return!!getSaved(id);}

function saveSelection(id,data){
var k=normKey(id);
if(!k||!data||!Array.isArray(data.xi))return false;
var xi=[],seen={};
data.xi.forEach(function(nm){
var n=normName(nm);
if(n&&!seen[n]&&xi.length<11){seen[n]=true;xi.push(n);}
});
if(xi.length<11)return false;
var o=storeGet();
o.teams[k]={
xi:xi,
captain:normName(data.captain)||xi[0],
keeper:normName(data.keeper)||xi[Math.min(4,xi.length-1)],
drafted:Array.isArray(data.drafted)?data.drafted.filter(function(dp){return typeof dp==='string'?!!dp.trim():(isObj(dp)&&!!dp.name);}).slice(0,24):[]
};
return storeSet(o);
}
function resetTeam(id){
var k=normKey(id);
if(!k)return true;
var o=storeGet();
if(o.teams[k]){delete o.teams[k];storeSet(o);}
return true;
}

function applyTeam(teamOrId,baseOverride){
var base=baseOverride||rawTeam(teamOrId);
if(!base||!Array.isArray(base.players)||base.players.length<11)return base;
var cands=[
typeof teamOrId==='string'?teamOrId:(teamOrId&&teamOrId.ref?teamOrId.ref:''),
base.ref||'',
base.id||'',
(teamOrId&&typeof teamOrId==='object'&&teamOrId.id)?teamOrId.id:''
];
var saved=null,hitKey='';
for(var ci=0;ci<cands.length;ci++){
var ck=normKey(cands[ci]);
if(!ck)continue;
var sv=getSaved(ck);
if(sv){saved=sv;hitKey=ck;break;}
}
if(!saved){
var psDef=playerStoreGet(),anyEdit=false;
var patchedDef=base.players.map(function(bp){
var pp=patchPlayerObj(bp,psDef);
if(pp!==bp)anyEdit=true;
return pp;
});
if(!anyEdit)return base;
var outDef={};
Object.keys(base).forEach(function(k){outDef[k]=base[k];});
outDef.players=patchedDef;
outDef._customXI=true;
return outDef;
}
var pool=buildPool(hitKey,base);
var byName={};
pool.forEach(function(p){byName[normName(p.name)]=p;});
var picked=[];
var used={};
saved.xi.forEach(function(nm){
var key=normName(nm);
if(byName[key]&&!used[key]){
used[key]=true;
picked.push(clone(byName[key]));
}
});
// Backfill if any player was missing
for(var i=0;i<pool.length&&picked.length<11;i++){
var pn=normName(pool[i].name);
if(!used[pn]){used[pn]=true;picked.push(clone(pool[i]));}
}
if(picked.length<11)return base;
var capIdx=0,wkIdx=-1;
var capKey=normName(saved.captain),wkKey=normName(saved.keeper);
picked.forEach(function(p,idx){
p.captain=false;p.keeper=false;
var pn=normName(p.name);
if(pn===capKey)capIdx=idx;
if(pn===wkKey)wkIdx=idx;
});
if(wkIdx<0){
for(var w=0;w<picked.length;w++)if(picked[w].role==='keeper'){wkIdx=w;break;}
if(wkIdx<0)wkIdx=Math.min(4,picked.length-1);
}
picked[capIdx].captain=true;
picked[wkIdx].keeper=true;
var out={};
Object.keys(base).forEach(function(k){out[k]=base[k];});
out.players=picked;
out.captain=capIdx;
out.keeper=wkIdx;
out._customXI=true;
return out;
}

function applyCustomXI(teamOrId,baseOverride,xiObj){
var base=baseOverride||rawTeam(teamOrId);
if(!base||!Array.isArray(base.players)||base.players.length<11||!xiObj||!Array.isArray(xiObj.xi)||xiObj.xi.length<11)return base;
var pool=buildPool(teamOrId,base);
var byName={};
pool.forEach(function(p){byName[normName(p.name)]=p;});
var picked=[],used={};
xiObj.xi.forEach(function(nm){
var key=normName(nm);
if(byName[key]&&!used[key]&&picked.length<11){used[key]=true;picked.push(clone(byName[key]));}
});
for(var i=0;i<pool.length&&picked.length<11;i++){
var pn=normName(pool[i].name);
if(!used[pn]){used[pn]=true;picked.push(clone(pool[i]));}
}
if(picked.length<11)return base;
var capIdx=0,wkIdx=-1;
var capKey=normName(xiObj.captain),wkKey=normName(xiObj.keeper);
picked.forEach(function(p,idx){
p.captain=false;p.keeper=false;
var pn=normName(p.name);
if(pn===capKey)capIdx=idx;
if(pn===wkKey)wkIdx=idx;
});
if(wkIdx<0){
for(var w=0;w<picked.length;w++)if(picked[w].role==='keeper'){wkIdx=w;break;}
if(wkIdx<0)wkIdx=Math.min(4,picked.length-1);
}
picked[capIdx].captain=true;
picked[wkIdx].keeper=true;
var out={};
Object.keys(base).forEach(function(k){out[k]=base[k];});
out.players=picked;
out.captain=capIdx;
out.keeper=wkIdx;
out._customXI=true;
return out;
}

function autoBestXI(pool){
if(!Array.isArray(pool)||!pool.length)return{xi:[],captain:'',keeper:''};
var scoreOf=function(p){
var bt=batScore(p),bl=bowlScore(p);
return Math.max(bt,bl)+Math.min(bt,bl)*0.22;
};
var sorted=pool.slice().sort(function(a,b){return scoreOf(b)-scoreOf(a);});
var wk=sorted.find(function(p){return p.keeper||p.role==='keeper';})||null;
var picked=[];
var used={};
function take(p){
var nm=normName(p.name);
if(used[nm]||picked.length>=11)return false;
used[nm]=true;picked.push(p);return true;
}
// 1. Ensure 1 wicketkeeper
if(wk)take(wk);
// 2. Ensure at least 4 genuine bowlers/all-rounders
var bowlers=sorted.filter(function(p){return roleCode(p,false)==='BOWL'||roleCode(p,false)==='AR';});
for(var b=0;b<bowlers.length&&picked.length<5;b++)take(bowlers[b]);
// 3. Fill with best remaining batters / all-rounders / bowlers
for(var i=0;i<sorted.length&&picked.length<11;i++)take(sorted[i]);
// 4. Sort realistic batting order: BAT/WK top, AR middle, BOWL tail
picked.sort(function(a,b){
var ra=roleCode(a,a===wk),rb=roleCode(b,b===wk);
var rank=function(r){return r==='BAT'?0:r==='WK'?1:r==='AR'?2:3;};
if(rank(ra)!==rank(rb))return rank(ra)-rank(rb);
return batScore(b)-batScore(a);
});
var cap=picked.reduce(function(best,p){return batScore(p)>batScore(best)?p:best;},picked[0]);
var wkPick=wk&&picked.indexOf(wk)>=0?wk:(picked.find(function(p){return p.role==='keeper';})||picked[Math.min(4,picked.length-1)]);
return{
xi:picked.map(function(p){return normName(p.name);}),
captain:normName(cap.name),
keeper:normName(wkPick.name)
};
}

/* ==================== DOM HELPERS ==================== */
function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs){
Object.keys(attrs).forEach(function(k){
var v=attrs[k];
if(v===null||v===undefined||v===false)return;
if(k==='text')el.textContent=String(v);
else if(k==='html')el.innerHTML=String(v);
else if(v===true)el.setAttribute(k,'');
else el.setAttribute(k,String(v));
});
}
if(kids!==undefined&&kids!==null){
(Array.isArray(kids)?kids:[kids]).forEach(function(c){
if(c===null||c===undefined||c===false)return;
el.appendChild(typeof c==='string'||typeof c==='number'?document.createTextNode(String(c)):c);
});
}
return el;
}
function teamBadgeEl(id,size){
var sz=size||34;
var k=normKey(id);
if(TC.RepTeams&&typeof TC.RepTeams.isRep==='function'&&TC.RepTeams.isRep(k)){
var bw=h('span','rcxi-rep-emblem',{style:'display:inline-flex;align-items:center;justify-content:center;width:'+sz+'px;height:'+sz+'px;flex:0 0 '+sz+'px'});
bw.innerHTML=TC.RepTeams.emblemSvg(k,sz);
return bw;
}
var t=rawTeam(id);
var PS=TC.PlaySides;
if(PS&&typeof PS.teamMeta==='function'&&typeof PS.isLeagueTeam==='function'&&typeof PS.isHundred==='function'&&(PS.isLeagueTeam(k)||PS.isHundred(k))){
var tm=PS.teamMeta(k);
if(tm){
var sh=(tm.kit&&tm.kit.shirt)||'#1E3563',ac=(tm.kit&&tm.kit.accent)||'#1BA887';
return h('span','rcxi-badge',{style:'width:'+sz+'px;height:'+Math.round(sz*0.72)+'px;background:'+sh+';border-color:'+ac+';font-size:'+Math.max(8,Math.round(sz*0.3))+'px'},String(tm.abbr||tm.code||'').replace(/ W$/,'').slice(0,4));
}
}
var nat=t&&(t.nation||(/^[A-Z]{3}(-W)?$/.test(k)?k.replace(/-W$/,''):null));
if(nat&&TC.Flags&&typeof TC.Flags.el==='function'&&(!TC.Flags.has||TC.Flags.has(nat))){
try{var fl=TC.Flags.el(nat,{w:sz,h:Math.round(sz*0.67),rounded:2});fl.classList.add('rcxi-flag');return fl;}catch(e){}
}
var kit=(t&&t.kit)||{};
var code=String((t&&(t.abbr||t.id))||k).replace(/^GR-/,'').replace(/^W:/,'').slice(0,4);
return h('span','rcxi-badge',{style:'width:'+sz+'px;height:'+Math.round(sz*0.72)+'px;background:'+(kit.shirt||'#23262B')+';border-color:'+(kit.accent||'#1BA887')+';font-size:'+Math.max(8,Math.round(sz*0.28))+'px'},code);
}
function toast(msg){
try{if(TC.ModesUI&&typeof TC.ModesUI.toast==='function'){TC.ModesUI.toast(msg);return;}}catch(e){}
try{if(TC.UI&&typeof TC.UI.toast==='function'){TC.UI.toast(msg);return;}}catch(e2){}
}
function sfx(name){try{if(TC.Audio&&typeof TC.Audio.play==='function'&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,{});}catch(e){}}

/* ==================== OVERLAY HOST ==================== */
var ACTIVE_OVERLAY=null;
var ACTIVE_KEY=null;
function closeOverlay(immediate){
if(ACTIVE_KEY){
try{document.removeEventListener('keydown',ACTIVE_KEY,true);}catch(e){}
ACTIVE_KEY=null;
}
var old=ACTIVE_OVERLAY;
ACTIVE_OVERLAY=null;
if(!old||!old.parentNode)return;
if(immediate){
old.parentNode.removeChild(old);
return;
}
old.classList.remove('is-in');
old.classList.add('is-leaving');
window.setTimeout(function(){
if(old.parentNode)old.parentNode.removeChild(old);
},220);
}
function mountOverlay(node){
closeOverlay(true);
var wrap=h('div','rcxi-wrap',{role:'dialog','aria-modal':'true'});
var scrim=h('div','rcxi-scrim');
scrim.addEventListener('click',function(){closeOverlay(false);});
wrap.appendChild(scrim);
wrap.appendChild(node);
var host=document.getElementById('ui-root')||document.body;
host.appendChild(wrap);
void wrap.offsetWidth;
wrap.classList.add('is-in');
ACTIVE_OVERLAY=wrap;
ACTIVE_KEY=function(ev){
if(ev&&ev.key==='Escape'){
ev.stopPropagation();
closeOverlay();
}
};
try{document.addEventListener('keydown',ACTIVE_KEY,true);}catch(e){}
return wrap;
}

/* ==================== SHARED BROADCAST SQUAD BOARD ==================== */
/* Used everywhere: Quick Match Step 3, Tournaments, Tournament Hub, Squad Hub */
function roleIconEl(rc){
var d;
if(rc==='WK')d='<path d="M7 18V9a1.5 1.5 0 0 1 3 0v3h1V7a1.5 1.5 0 0 1 3 0v5h1V8a1.5 1.5 0 0 1 3 0v8a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-3z" fill="currentColor"/>';
else if(rc==='BOWL')d='<circle cx="12" cy="12" r="7" fill="currentColor"/><path d="M8.5 6.5c2 3.5 2 7.5 0 11M15.5 6.5c-2 3.5-2 7.5 0 11" stroke="#fff" stroke-width="1.3" fill="none"/>';
else if(rc==='AR')d='<path d="M16.5 3.5l4 4-9 9-3.5 3.5-2-2 3.5-3.5 7-11z" fill="currentColor"/><circle cx="7.5" cy="16.5" r="3.4" fill="currentColor"/>';
else d='<path d="M16.2 3.2l4.4 4.4-9.5 9.5L7.6 13.6l8.6-10.4zM6.8 14.5l2.7 2.7-4.3 4.3-2.7-2.7 4.3-4.3z" fill="currentColor"/>';
var s=h('span','rc-sq-ric',{'aria-hidden':'true'});
s.innerHTML='<svg viewBox="0 0 24 24" focusable="false">'+d+'</svg>';
return s;
}
function batStyleLabel(p){
if(!p)return'MASTER';
var r=String(p.role||'').toUpperCase();
if(r==='WK'||r==='WICKETKEEPER')return'KEEPER';
if(r==='AR'||r==='ALLROUNDER')return'ALL-ROUNDER';
if(r==='BOWL'||r==='BOWLER')return'BOWLER';
var b=batScore(p);
return b>=82?'FINISHER':b>=76?'MASTER':b>=70?'ANCHOR':'STRIKER';
}
function bowlStyleLabel(p){
if(!p)return'NA';
if(p._edited||p._customPlayer){
var bc=inferBowlCode(p);
return bc==='none'?'NA':bowlStyleMeta(bc).short;
}
var s=String(p.bowlStyle||p.bowlingStyle||p.style||'').trim();
if(s)return upper(s).replace(/RIGHT[- ]ARM\s*/,'').replace(/LEFT[- ]ARM\s*/,'LA ').replace(/MEDIUM FAST/,'FAST MED').replace(/SLOW LEFT ARM/,'LA SPIN').slice(0,12);
var bl=bowlScore(p);
if(bl<=32)return'NA';
var r=String(p.role||'').toLowerCase();
if(r.indexOf('spin')>=0)return'SPIN';
if(r.indexOf('fast')>=0||r.indexOf('pace')>=0)return'FAST';
return'MEDIUM';
}
function normalizeSideState(s,cache){
if(cache&&cache[s.id])return cache[s.id];
var base=rawTeam(s.id);
if(!base)return null;
var pool=buildPool(s.id,base);
var saved=getSaved(s.id);
var def=defaultState(pool,base);
var st={
id:s.id,
label:s.label||base.name,
base:base,
name:base.name||s.id,
women:!!base.women||isFemaleTeamId(s.id),
pool:pool,
xi:saved?saved.xi.slice():def.xi.slice(),
captain:saved?saved.captain:def.captain,
keeper:saved?saved.keeper:def.keeper,
drafted:saved&&Array.isArray(saved.drafted)?saved.drafted.slice():[],
dirty:false
};
var byName={},seenXi={};
pool.forEach(function(p){byName[normName(p.name)]=p;});
st.xi=st.xi.map(normName).filter(function(nm){
if(!nm||seenXi[nm]||!byName[nm])return false;
seenXi[nm]=true;
return true;
});
for(var i=0;i<pool.length&&st.xi.length<11;i++){
var pn=normName(pool[i].name);
if(pn&&!seenXi[pn]){seenXi[pn]=true;st.xi.push(pn);}
}
st.captain=normName(st.captain);
st.keeper=normName(st.keeper);
if(st.xi.indexOf(st.captain)<0&&st.xi.length)st.captain=st.xi[0];
if(st.xi.indexOf(st.keeper)<0&&st.xi.length)st.keeper=st.xi[Math.min(4,st.xi.length-1)];
if(cache)cache[s.id]=st;
return st;
}
function makeBadgeFor(id,size){
size=size||28;
if(TC.RepTeams&&typeof TC.RepTeams.isRep==='function'&&TC.RepTeams.isRep(id))return teamBadgeEl(id,size);
var E=TC.Emblems;
if(E&&typeof E.team==='function'){
try{return E.team(rawTeam(id)||{id:id,code:id},size);}catch(e){}
}
return teamBadgeEl(id,size);
}
function buildBoard(opts){
opts=opts||{};
var st=opts.state||normalizeSideState({id:opts.teamId,label:opts.label||'YOUR TEAM'},null);
var wrap=h('div','rc-sqb'+(opts.compact?' is-compact':''));
if(!st){
wrap.appendChild(h('div','rc-sq-empty',{text:'Default squad ready for this side.'}));
return wrap;
}
var autoSave=opts.autoSave!==false;
var pMap=function(){
var m={};
st.pool.forEach(function(p){m[normName(p.name)]=p;});
return m;
};
var focusNm=normName(st.xi[0]||(st.pool[0]&&st.pool[0].name)||'');
var swapIdx=null; // Armed Final 11 slot index (0..10)
var roleFilter='ALL';
var searchQ='';
var draftOpen=false;
var draftQ='';
var mobPane='squad'; // 'squad' | 'xi' (used on narrow/portrait screens)

function commit(){
st.dirty=true;
if(autoSave)saveSelection(st.id,st);
if(typeof opts.onChange==='function'){try{opts.onChange(st);}catch(e){}}
}
function orderedAll(map){
var xiSet={};
var xiList=st.xi.map(function(nm){xiSet[nm]=true;return map[nm];}).filter(Boolean);
var bench=st.pool.filter(function(p){return!xiSet[normName(p.name)];});
return{all:xiList.concat(bench),xiSet:xiSet,benchCount:bench.length};
}
function renderBoard(){
wrap.innerHTML='';
var map=pMap();
var ord=orderedAll(map);
var selP=map[focusNm]||map[st.xi[0]]||st.pool[0];
var selNm=selP?normName(selP.name):'';
var selXiIdx=st.xi.indexOf(selNm);
var selBat=selP?batScore(selP):50;
var selBowl=selP?bowlScore(selP):30;
var selOvr=Math.round((selBat+selBowl*0.55)/1.55);
var selIsCap=!!selNm&&selNm===normName(st.captain);
var selIsWk=!!selNm&&selNm===normName(st.keeper);

// Top Broadcast Strip: Selected Player Stats + Appoint Captain + Appoint WK + Draft
var capBtn=h('button','rc-sq-capbtn'+(selIsCap?' is-on':''),{type:'button',title:'Appoint selected player as Captain'},[
h('span',null,{text:selIsCap?'CAPTAIN (C)':'APPOINT CAPTAIN'})
]);
capBtn.addEventListener('click',function(){
if(!selNm)return;
if(selXiIdx<0){toast('Bring player into Final 11 first');return;}
st.captain=selNm;sfx('ui_tap');commit();renderBoard();
});
var wkBtn=h('button','rc-sq-wkbtn'+(selIsWk?' is-on':''),{type:'button',title:'Appoint selected player as Wicketkeeper'},[
h('span',null,{text:selIsWk?'KEEPER (WK)':'APPOINT WK'})
]);
wkBtn.addEventListener('click',function(){
if(!selNm)return;
if(selXiIdx<0){toast('Bring player into Final 11 first');return;}
st.keeper=selNm;sfx('ui_tap');commit();renderBoard();
});
var editBtn=h('button','rc-sq-editbtn',{type:'button',title:'Edit selected player details & abilities','aria-label':'Edit selected player'},[
h('span',null,{text:'EDIT'})
]);
editBtn.addEventListener('click',function(){
if(!selP)return;
var prevNm=normName(selP.name);
sfx('ui_tap');
openPlayerEditor({
mode:'edit',
teamId:st.id,
teamName:st.name,
player:selP,
onSave:function(res){
var freshPool=buildPool(st.id,st.base);
st.pool=freshPool;
var newNm=res&&res.name?normName(res.name):prevNm;
if(newNm&&newNm!==prevNm){
st.xi=st.xi.map(function(x){return x===prevNm?newNm:x;});
if(normName(st.captain)===prevNm)st.captain=newNm;
if(normName(st.keeper)===prevNm)st.keeper=newNm;
if(Array.isArray(st.drafted))st.drafted=st.drafted.map(function(d){return typeof d==='string'&&normName(d)===prevNm?res.name:d;});
}
focusNm=newNm||prevNm;
if(res&&res.deleted){
var outIdx=st.xi.indexOf(prevNm);
if(outIdx>=0){
var usedSet={};st.xi.forEach(function(x){usedSet[x]=true;});
var repl=freshPool.find(function(fp){return!usedSet[normName(fp.name)];});
if(repl)st.xi[outIdx]=normName(repl.name);else st.xi.splice(outIdx,1);
}
if(normName(st.captain)===prevNm)st.captain=st.xi[0]||'';
if(normName(st.keeper)===prevNm)st.keeper=st.xi[Math.min(4,Math.max(0,st.xi.length-1))]||'';
focusNm=st.xi[0]||(freshPool[0]&&normName(freshPool[0].name))||'';
}
commit();renderBoard();
}
});
});
var newBtn=h('button','rc-sq-newbtn',{type:'button',title:'Create a new player in this squad','aria-label':'Add new player'},[
h('span',null,{text:'+ NEW'})
]);
newBtn.addEventListener('click',function(){
sfx('ui_tap');
openPlayerEditor({
mode:'add',
teamId:st.id,
teamName:st.name,
onSave:function(res){
st.pool=buildPool(st.id,st.base);
if(res&&res.name)focusNm=normName(res.name);
commit();renderBoard();
}
});
});
var draftBtn=h('button','rc-sq-poolbtn'+(draftOpen?' is-on':''),{type:'button'},[
h('span',null,{text:draftOpen?'FULL SQUAD':'+ DRAFT'})
]);
draftBtn.addEventListener('click',function(){draftOpen=!draftOpen;sfx('ui_tap');renderBoard();});

var topStrip=h('div','rc-sq-strip'+(swapIdx!==null?' is-swapping':''),null,[
h('div','rc-sq-stats',null,[
h('span','rc-sq-style',{text:batStyleLabel(selP)}),
h('span','rc-sq-sep',{'aria-hidden':'true'},'|'),
h('span','rc-sq-stat num',null,[h('small',null,{text:'BAT'}),h('b',null,{text:selBat+'%'})]),
h('span','rc-sq-sep',{'aria-hidden':'true'},'|'),
h('span','rc-sq-stat num',null,[h('small',null,{text:'BWL'}),h('b',null,{text:selBowl+'%'})]),
h('span','rc-sq-sep',{'aria-hidden':'true'},'|'),
h('span','rc-sq-stat num',null,[h('small',null,{text:'OVR'}),h('b',null,{text:selOvr+'%'})]),
h('span','rc-sq-sep',{'aria-hidden':'true'},'|'),
h('span','rc-sq-active-name',{text:selP?upper(selP.name):''})
]),
h('div','rc-sq-actions',null,[
capBtn,
wkBtn,
editBtn,
newBtn,
draftBtn
])
]);

// Swap helper banner when a Final 11 slot is armed
var hintBar=swapIdx!==null?h('div','rc-sq-swaphint',null,[
h('span','rc-sq-sh-txt',{text:'SWAPPING #'+(swapIdx+1)+' '+upper((map[st.xi[swapIdx]]&&map[st.xi[swapIdx]].name)||'')+' \u2014 TAP ANY BENCH PLAYER ON LEFT TO REPLACE, OR ANOTHER FINAL 11 PLAYER TO REORDER'}),
h('button','rc-sq-sh-cancel',{type:'button'},'CANCEL')
]):null;
if(hintBar){
hintBar.querySelector('.rc-sq-sh-cancel').addEventListener('click',function(){swapIdx=null;sfx('ui_back');renderBoard();});
}

// LEFT PANEL: ALL Players in Squad (or Draft Browser)
var leftPanel=h('div','rc-sq-table');
if(draftOpen){
var dHead=h('div','rc-sq-lhead',null,[
h('span','rc-sq-lhead-t',{text:'DRAFT STAR INTO '+upper(st.name)}),
h('input','rc-sq-search',{type:'search',value:draftQ,placeholder:'Search player or nation\u2026',autocomplete:'off'})
]);
var dBody=h('div','rc-sq-tbody');
var paintDraft=function(){
dBody.innerHTML='';
var q=normName(draftQ);
var hits=getGlobalPool(st.women).filter(function(gp){
if(map[normName(gp.name)])return false;
if(!q)return true;
return normName(gp.name+' '+(gp._nation||'')).indexOf(q)>=0;
}).slice(0,50);
if(!hits.length){
dBody.appendChild(h('div','rc-sq-empty-sm',{text:'No matching players outside this squad.'}));
return;
}
hits.forEach(function(gp){
var gRc=roleCode(gp,false);
var r=h('button','rc-sq-tr rc-sq-tr--draft',{type:'button'},[
h('span','rc-sq-c-name',null,[
roleIconEl(gRc),
h('span','rc-sq-pname',{text:upper(gp.name)}),
gp._nation?h('i','rc-sq-tag rc-sq-tag--nat',{text:gp._nation}):null
]),
h('span','rc-sq-c-num num',{text:String(batScore(gp))}),
h('span','rc-sq-c-num num',{text:bowlScore(gp)>32?String(bowlScore(gp)):'0'}),
h('span','rc-sq-c-role',{text:gRc}),
h('span','rc-sq-c-add',{text:'+ ADD'})
]);
r.addEventListener('click',function(){
var dp=clone(gp);dp._poolTag='DRAFTED';
st.pool.push(dp);
st.drafted.push(gp.name);
focusNm=normName(gp.name);
draftOpen=false;
sfx('ui_tap');
toast(gp.name+' added to squad');
commit();renderBoard();
});
dBody.appendChild(r);
});
};
dHead.querySelector('.rc-sq-search').addEventListener('input',function(ev){draftQ=ev.target.value;paintDraft();});
paintDraft();
leftPanel.appendChild(dHead);
leftPanel.appendChild(h('div','rc-sq-thead',null,[
h('span',null,{text:'PLAYER'}),h('span',null,{text:'BAT'}),h('span',null,{text:'BWL'}),h('span',null,{text:'ROLE'}),h('span',null,{text:'ACTION'})
]));
leftPanel.appendChild(dBody);
}else{
// Inline compact header with role filters + search (ALL players shown!)
var fWrap=h('div','rc-sq-filters');
['ALL','BAT','WK','AR','BOWL'].forEach(function(f){
var fb=h('button','rc-sq-fbtn'+(roleFilter===f?' is-on':''),{type:'button'},f);
fb.addEventListener('click',function(){roleFilter=f;sfx('ui_tap');renderBoard();});
fWrap.appendChild(fb);
});
var sIn=h('input','rc-sq-search',{type:'search',value:searchQ,placeholder:'Search ('+ord.all.length+')\u2026',autocomplete:'off'});
var lHead=h('div','rc-sq-lhead',null,[
h('span','rc-sq-lhead-t',{text:'SQUAD ('+ord.all.length+')'}),
fWrap,
sIn
]);
var tblHead=h('div','rc-sq-thead',null,[
h('span',null,{text:'NAME'}),
h('span',null,{text:'BAT'}),
h('span',null,{text:'BWL'}),
h('span',null,{text:'ROLE'}),
h('span',null,{text:'STYLE'})
]);
var tblBody=h('div','rc-sq-tbody');
var paintPool=function(){
tblBody.innerHTML='';
var q=normName(searchQ);
var list=ord.all.filter(function(p){
var nm=normName(p.name),isWk=nm===normName(st.keeper);
var rc=roleCode(p,isWk);
if(roleFilter!=='ALL'&&rc!==roleFilter)return false;
if(q&&normName(p.name+' '+(p._poolTag||'')).indexOf(q)<0)return false;
return true;
});
if(!list.length){
tblBody.appendChild(h('div','rc-sq-empty-sm',{text:'No players match filter. Try "+ DRAFT" to add stars.'}));
return;
}
list.forEach(function(p){
var nm=normName(p.name);
var xiPos=st.xi.indexOf(nm);
var inXI=xiPos>=0;
var isCap=nm===normName(st.captain),isWk=nm===normName(st.keeper);
var rc=roleCode(p,isWk);
var isSel=nm===selNm;
var isSwapTarget=swapIdx!==null&&!inXI;
var row=h('button','rc-sq-tr'+(isSel?' is-on':'')+(inXI?' is-inxi':' is-bench')+(isSwapTarget?' is-can-swap':''),{type:'button'},[
h('span','rc-sq-c-name',null,[
roleIconEl(rc),
h('span','rc-sq-pname',{text:upper(p.name)}),
inXI?h('i','rc-sq-tag rc-sq-tag--xi',{text:'XI'}):h('i','rc-sq-tag rc-sq-tag--sub',{text:isSwapTarget?'SWAP IN':'SUB'}),
isCap?h('i','rc-sq-mini rc-sq-mini--c',{text:'C'}):null,
isWk?h('i','rc-sq-mini rc-sq-mini--wk',{text:'WK'}):null,
p._customPlayer?h('i','rc-sq-mini rc-sq-mini--cu',{text:'CUSTOM'}):(p._edited?h('i','rc-sq-mini rc-sq-mini--ed',{text:'EDIT'}):null)
]),
h('span','rc-sq-c-num num',{text:String(batScore(p))}),
h('span','rc-sq-c-num num',{text:bowlScore(p)>32?String(bowlScore(p)):'0'}),
h('span','rc-sq-c-role',{text:rc}),
h('span','rc-sq-c-style',{text:bowlStyleLabel(p)})
]);
row.addEventListener('click',function(){
if(swapIdx!==null){
if(!inXI){
// Swap bench player into armed Final 11 slot!
var outNm=st.xi[swapIdx];
st.xi[swapIdx]=nm;
if(normName(st.captain)===outNm)st.captain=nm;
if(normName(st.keeper)===outNm)st.keeper=nm;
var placedAt=swapIdx+1;
swapIdx=null;
focusNm=nm;
sfx('ui_tap');
toast(upper(p.name)+' in at #'+placedAt);
commit();renderBoard();
return;
}else if(xiPos!==swapIdx){
// Swap batting order between two XI players!
var tmp=st.xi[swapIdx];
st.xi[swapIdx]=st.xi[xiPos];
st.xi[xiPos]=tmp;
sfx('ui_tap');
toast('#'+(swapIdx+1)+' \u2194 #'+(xiPos+1)+' swapped');
swapIdx=null;
focusNm=nm;
commit();renderBoard();
return;
}else{
swapIdx=null;
sfx('ui_back');
renderBoard();
return;
}
}
focusNm=nm;
sfx('ui_tap');
renderBoard();
});
tblBody.appendChild(row);
});
};
sIn.addEventListener('input',function(ev){searchQ=ev.target.value;paintPool();});
paintPool();
leftPanel.appendChild(lHead);
leftPanel.appendChild(tblHead);
leftPanel.appendChild(tblBody);
}

// RIGHT PANEL: FINAL 11 (Tap one, tap another to reorder — or tap left bench player to swap!)
var autoB=h('button','rc-f11-util',{type:'button',title:'Auto-select best XI'},'AUTO');
autoB.addEventListener('click',function(){
var a=autoBestXI(st.pool);
st.xi=a.xi;st.captain=a.captain;st.keeper=a.keeper;
swapIdx=null;focusNm=st.xi[0]||'';
sfx('ui_tap');toast('Best XI selected');
commit();renderBoard();
});
var resetB=h('button','rc-f11-util',{type:'button',title:'Reset to default squad'},'RESET');
resetB.addEventListener('click',function(){
resetTeam(st.id);
var fresh=normalizeSideState({id:st.id,label:st.label},null);
if(fresh){st.pool=fresh.pool;st.xi=fresh.xi;st.captain=fresh.captain;st.keeper=fresh.keeper;st.drafted=[];st.dirty=false;}
swapIdx=null;focusNm=st.xi[0]||'';
sfx('ui_back');toast('Squad reset to default');
if(typeof opts.onChange==='function'){try{opts.onChange(st);}catch(e){}}
renderBoard();
});
var f11Head=h('div','rc-f11-head',null,[
h('span',null,{text:'FINAL 11'}),
h('div','rc-f11-utils',null,[autoB,resetB])
]);
var f11List=h('div','rc-f11-list');
st.xi.forEach(function(nm,idx){
var p=map[nm];
if(!p)return;
var isCap=nm===normName(st.captain),isWk=nm===normName(st.keeper);
var rc=roleCode(p,isWk);
var isArmed=swapIdx===idx;
var isSel=nm===selNm&&swapIdx===null;
var row=h('button','rc-f11-row'+(isArmed?' is-swap':'')+(isSel?' is-on':''),{type:'button',title:swapIdx===null?'Tap to select / swap position':'Tap to swap with #'+(swapIdx+1)},[
h('span','rc-f11-num num',{text:String(idx+1)}),
roleIconEl(rc),
h('span','rc-f11-name',{text:upper(p.name)}),
isCap?h('span','rc-f11-badge rc-f11-badge--c',{text:'C'}):null,
isWk?h('span','rc-f11-badge rc-f11-badge--wk',{text:'WK'}):null,
isArmed?h('span','rc-f11-swaptag',{text:'SWAP'}):null
]);
row.addEventListener('click',function(){
if(swapIdx===null){
swapIdx=idx;
focusNm=nm;
mobPane='squad';
sfx('ui_tap');
renderBoard();
}else if(swapIdx===idx){
swapIdx=null;
sfx('ui_back');
renderBoard();
}else{
var aNm=st.xi[swapIdx];
st.xi[swapIdx]=nm;
st.xi[idx]=aNm;
var msg='#'+(swapIdx+1)+' \u2194 #'+(idx+1)+' swapped';
swapIdx=null;
focusNm=nm;
sfx('ui_tap');
toast(msg);
commit();renderBoard();
}
});
f11List.appendChild(row);
});

var rightPanel=h('aside','rc-f11-panel',null,[f11Head,f11List]);
var mTabs=h('div','rc-sqb-mtabs',null,[
(function(){var b=h('button','rc-sqb-mtab'+(mobPane==='squad'?' is-on':''),{type:'button'},'SQUAD ('+ord.all.length+')');b.addEventListener('click',function(){mobPane='squad';sfx('ui_tap');renderBoard();});return b;})(),
(function(){var b=h('button','rc-sqb-mtab'+(mobPane==='xi'?' is-on':''),{type:'button'},'FINAL 11 ('+st.xi.length+')');b.addEventListener('click',function(){mobPane='xi';sfx('ui_tap');renderBoard();});return b;})()
]);
var grid=h('div','rc-sq-grid',{'data-mpane':mobPane},[leftPanel,rightPanel]);

wrap.appendChild(topStrip);
if(hintBar)wrap.appendChild(hintBar);
wrap.appendChild(mTabs);
wrap.appendChild(grid);
}
renderBoard();
wrap._refresh=renderBoard;
wrap._getState=function(){return st;};
return wrap;
}

/* ==================== REPRESENTATIVE 20-PLAYER REGIONAL SQUAD PANEL ==================== */
function buildRepSquadManager(repId,onChange){
var RT=TC.RepTeams;
var def=RT&&RT.defOf(repId);
var wrap=h('div','rc-repsq');
if(!def){wrap.appendChild(h('div','rc-sq-empty',{text:'Regional pool unavailable.'}));return wrap;}
var nations=RT.nationsInRegion(def.region);
var selCountries=[];
var roleFilt='ALL';
var searchQ='';
var armedOutId=null;
var mobPane='squad'; /* 'pool' | 'squad' (narrow/portrait screens) */

function paint(){
wrap.innerHTML='';
var squadIds=RT.getSquadIds(def.id);
var team=RT.buildTeam(def.id);
var squadPlayers=team&&Array.isArray(team.players)?team.players:[];
var isCust=RT.isCustomSquad(def.id);
var armedName='';
if(armedOutId){
var found=squadPlayers.filter(function(p){return p.id===armedOutId;})[0];
armedName=found?upper(found.name):'PLAYER';
}

/* Single compact toolbar: Search + Role chips + Reset */
var searchIn=h('input','rc-repsq-search',{type:'search',value:searchQ,placeholder:'Search '+def.region.toLowerCase()+' pool\u2026',autocomplete:'off'});
searchIn.addEventListener('input',function(){searchQ=searchIn.value;paintLeftList();});

var roleBar=h('div','rc-repsq-roles');
['ALL','BAT','AR','BOWL','WK'].forEach(function(rl){
var rb=h('button','rc-repsq-chip'+(roleFilt===rl?' is-on':''),{type:'button'},rl);
rb.addEventListener('click',function(){roleFilt=rl;sfx('ui_tap');paint();});
roleBar.appendChild(rb);
});

var resetB=h('button','rc-repsq-reset',{type:'button',disabled:!isCust,title:'Reset to default 20-player squad'},[
h('span',null,{text:'RESET'}),
h('span','rc-repsq-reset-lg',{text:' DEFAULT'})
]);
resetB.addEventListener('click',function(){
RT.resetSquad(def.id);
armedOutId=null;
sfx('ui_back');
toast(def.name+' reset to default 20-player squad');
if(typeof onChange==='function')onChange();
paint();
});

var topTools=h('div','rc-repsq-top',null,[
h('div','rc-repsq-row',null,[searchIn,roleBar,resetB])
]);

/* Only show swap banner while actively swapping so player lists get max height */
var swapBar=null;
if(armedOutId){
var cancelSwap=h('button','rc-repsq-cancel',{type:'button'},'CANCEL');
cancelSwap.addEventListener('click',function(){armedOutId=null;sfx('ui_back');paint();});
swapBar=h('div','rc-repsq-hint is-armed',null,[
h('span',null,{text:'SWAPPING '+armedName+' \u2014 TAP AN ELIGIBLE PLAYER TO SWAP IN'}),
cancelSwap
]);
}

/* Country multi-filter strip lives inside the left pool card (horizontal scroll, zero wasted height on right) */
var natBar=h('div','rc-repsq-nats');
var allNatBtn=h('button','rc-repsq-chip'+(selCountries.length===0?' is-on':''),{type:'button'},'ALL');
allNatBtn.addEventListener('click',function(){selCountries=[];sfx('ui_tap');paint();});
natBar.appendChild(allNatBtn);
nations.forEach(function(code){
var active=selCountries.indexOf(code)>=0;
var nb=h('button','rc-repsq-chip'+(active?' is-on':''),{type:'button'},code);
nb.addEventListener('click',function(){
var i=selCountries.indexOf(code);
if(i>=0)selCountries.splice(i,1);else selCountries.push(code);
sfx('ui_tap');paint();
});
natBar.appendChild(nb);
});

/* Split columns: Left = Eligible Regional Pool, Right = Current 20-Player Squad */
var leftBody=h('div','rc-repsq-scroll');
var leftCount=h('span','rc-repsq-cnt',{text:''});
var paintLeftList=function(){
leftBody.innerHTML='';
var hits=RT.eligiblePlayers(def.id,{countries:selCountries,role:roleFilt,search:searchQ,excludeIds:squadIds});
leftCount.textContent=hits.length+' ELIGIBLE';
if(!hits.length){
leftBody.appendChild(h('div','rc-sq-empty-sm',{text:'No eligible players match these filters.'}));
return;
}
hits.slice(0,120).forEach(function(ep){
var canSwap=!!armedOutId&&!ep.inSquad;
var row=h('button','rc-repsq-item'+(ep.inSquad?' is-in':'')+(canSwap?' is-ready':''),{type:'button',disabled:ep.inSquad},[
h('span','rc-repsq-main',null,[
h('b',null,{text:upper(ep.name)}),
h('small',null,{text:ep.nation+' \u00b7 '+ep.role+(ep.bowlStyle?' \u00b7 '+upper(ep.bowlStyle):'')})
]),
h('span','rc-repsq-nums num',null,[
h('em',null,{text:'B '+ep.bat}),
h('em',null,{text:'W '+(ep.bowl>32?ep.bowl:0)})
]),
h('span','rc-repsq-act',{text:ep.inSquad?'IN':(armedOutId?'SWAP IN':'ADD')})
]);
row.addEventListener('click',function(){
if(ep.inSquad)return;
if(!armedOutId){toast('First tap a squad player to replace');mobPane='squad';paint();return;}
var ok=RT.swapSquadPlayer(def.id,armedOutId,ep.id);
if(ok){
sfx('ui_tap');
toast(ep.name+' added to '+def.name);
armedOutId=null;
mobPane='squad';
if(typeof onChange==='function')onChange();
paint();
}
});
leftBody.appendChild(row);
});
};
paintLeftList();

var rightBody=h('div','rc-repsq-scroll');
squadPlayers.forEach(function(pl,idx){
var isArmed=armedOutId===pl.id;
var rc=roleCode(pl,pl.keeper);
var row=h('button','rc-repsq-item rc-repsq-item--sq'+(isArmed?' is-armed':''),{type:'button'},[
h('span','rc-repsq-num num',{text:String(idx+1)}),
h('span','rc-repsq-main',null,[
h('b',null,{text:upper(pl.name)}),
h('small',null,{text:(pl.nation||pl._nation||'')+' \u00b7 '+rc})
]),
h('span','rc-repsq-nums num',null,[
h('em',null,{text:'B '+batScore(pl)}),
h('em',null,{text:'W '+(bowlScore(pl)>32?bowlScore(pl):0)})
]),
h('span','rc-repsq-act',{text:isArmed?'OUT':'SWAP'})
]);
row.addEventListener('click',function(){
if(isArmed){armedOutId=null;}
else{armedOutId=pl.id;mobPane='pool';}
sfx('ui_tap');
paint();
});
rightBody.appendChild(row);
});

var mTabs=h('div','rc-repsq-mtabs',null,[
(function(){var b=h('button','rc-sqb-mtab'+(mobPane==='pool'?' is-on':''),{type:'button'},def.region+' POOL');b.addEventListener('click',function(){mobPane='pool';sfx('ui_tap');paint();});return b;})(),
(function(){var b=h('button','rc-sqb-mtab'+(mobPane==='squad'?' is-on':''),{type:'button'},'SQUAD ('+squadPlayers.length+'/'+RT.MAX_SQUAD+')');b.addEventListener('click',function(){mobPane='squad';sfx('ui_tap');paint();});return b;})()
]);

var cols=h('div','rc-repsq-grid',{'data-mpane':mobPane},[
h('div','rc-repsq-col rc-repsq-col--pool',null,[
h('div','rc-repsq-chead',null,[h('span',null,{text:def.region+' PLAYER POOL'}),leftCount]),
natBar,
leftBody
]),
h('div','rc-repsq-col rc-repsq-col--squad',null,[
h('div','rc-repsq-chead',null,[h('span',null,{text:upper(def.name)+' \u00b7 '+squadPlayers.length+'/'+RT.MAX_SQUAD}),h('span','rc-repsq-cnt',{text:isCust?'CUSTOM':'DEFAULT'})]),
rightBody
])
]);

wrap.appendChild(topTools);
if(swapBar)wrap.appendChild(swapBar);
wrap.appendChild(mTabs);
wrap.appendChild(cols);
}
paint();
return wrap;
}

/* ==================== PLAYING XI MODAL (Tournaments, Hub, Anywhere) ==================== */
function openEditor(opts){
opts=opts||{};
var sides=Array.isArray(opts.teams)&&opts.teams.length?opts.teams.slice():[{id:opts.teamId,label:opts.label||'YOUR TEAM'}];
var activeSide=0;
var states={};
var repMode='xi'; /* 'xi' | 'squad20' */
var card=h('div','rcxi-modal rcxi-modal--v13');

function renderModal(){
card.innerHTML='';
var s=sides[activeSide];
var isRepSide=!!(TC.RepTeams&&typeof TC.RepTeams.isRep==='function'&&TC.RepTeams.isRep(s.id));
if(!isRepSide)repMode='xi';
var st=normalizeSideState(s,states);
var closeBtn=h('button','rcxi-x',{type:'button','aria-label':'Close'},'\u2715');
closeBtn.addEventListener('click',closeOverlay);

var sideTabs=sides.length>1?h('div','rcxi-sidetabs',null,sides.map(function(sd,idx){
var b=h('button','rcxi-stab'+(idx===activeSide?' is-on':''),{type:'button'},[
makeBadgeFor(sd.id,22),
h('span',null,{text:sd.label||sd.id})
]);
b.addEventListener('click',function(){activeSide=idx;repMode='xi';sfx('ui_tap');renderModal();});
return b;
})):null;

var repTabs=isRepSide?h('div','rcxi-reptabs',null,[
(function(){var b=h('button','rcxi-stab'+(repMode==='xi'?' is-on':''),{type:'button'},'FINAL XI (11)');b.addEventListener('click',function(){repMode='xi';sfx('ui_tap');renderModal();});return b;})(),
(function(){var b=h('button','rcxi-stab'+(repMode==='squad20'?' is-on':''),{type:'button'},'20-MAN SQUAD');b.addEventListener('click',function(){repMode='squad20';sfx('ui_tap');renderModal();});return b;})()
]):null;

var head=h('div','rcxi-head',null,[
h('div','rcxi-head-l',null,[
st?makeBadgeFor(st.id,28):null,
h('div','rcxi-head-txt',null,[
h('h2','rcxi-title',{text:(repMode==='squad20'?'SQUAD MAKER \u00b7 ':'FINAL XI \u00b7 ')+upper(st?st.name:(s.label||s.id))})
])
]),
sideTabs||repTabs,
closeBtn
]);

var mainBody;
if(isRepSide&&repMode==='squad20'){
mainBody=buildRepSquadManager(s.id,function(){delete states[s.id];});
}else{
mainBody=buildBoard({
state:st,
teamId:s.id,
label:s.label,
autoSave:true
});
}

var cancelB=h('button','rcxi-fcta rcxi-fcta--ghost',{type:'button'},'CLOSE');
cancelB.addEventListener('click',closeOverlay);
var saveB=h('button','rcxi-fcta rcxi-fcta--go',{type:'button'},repMode==='squad20'?'DONE \u00b7 PICK FINAL XI':(sides.length>1?'SAVE ALL & CONFIRM':'CONFIRM XI'));
saveB.addEventListener('click',function(){
if(isRepSide&&repMode==='squad20'){
repMode='xi';delete states[s.id];sfx('ui_tap');renderModal();return;
}
var ok=true;
Object.keys(states).forEach(function(sid){
var x=states[sid];
if(x&&!saveSelection(x.id,x))ok=false;
});
if(st&&!saveSelection(st.id,st))ok=false;
if(!ok){toast('Could not save Playing XI.');return;}
sfx('ui_tap');
toast('Playing XI saved');
closeOverlay();
if(typeof opts.onSave==='function'){try{opts.onSave(st);}catch(e){}}
});
var foot=h('div','rcxi-foot',null,[
h('div','rcxi-foot-note',{text:repMode==='squad20'?'Filter by country, role, or name to customize your 20-man regional squad. Changes auto-save.':'Tap a Final 11 slot, then tap another Final 11 player to reorder or any SUB on the left to swap.'}),
h('div','rcxi-foot-btns',null,[cancelB,saveB])
]);

card.appendChild(head);
if(isRepSide&&sideTabs&&repTabs)card.appendChild(h('div','rcxi-repsubtabs',null,[repTabs]));
card.appendChild(h('div','rcxi-v13-body',null,[mainBody]));
card.appendChild(foot);
}
renderModal();
mountOverlay(card);
}

/* ==================== SQUAD HUB BROWSER ==================== */
function openHub(opts){
opts=opts||{};
var cat=opts.cat||'intl'; // intl | franchise | women | greats
var lgPick=opts.league||'IPL';
var q='';
var card=h('div','rcxi-modal rcxi-modal--hub');

function teamsForCat(){
var D=TC.Data,PS=TC.PlaySides;
var out=[];
if(cat==='intl'){
(D&&D.nationalTeams?D.nationalTeams():[]).forEach(function(t){
out.push({id:t.id,name:t.name,sub:t.short||t.id,group:'INTERNATIONAL'});
});
}else if(cat==='rep'){
if(TC.RepTeams&&typeof TC.RepTeams.all==='function'){
TC.RepTeams.all().forEach(function(t){
var cust=TC.RepTeams.isCustomSquad(t.id);
out.push({id:t.id,name:t.name,sub:(cust?'CUSTOM 20-MAN':'DEFAULT 20-MAN')+' \u00b7 '+t.region,group:'ALL-STARS'});
});
}
}else if(cat==='women'){
(D&&D.womenTeams?D.womenTeams():[]).forEach(function(t){
out.push({id:t.id,name:t.name,sub:'WOMEN\'S NATIONAL',group:'WOMEN\'S'});
});
if(PS&&typeof PS.leagueTeams==='function'){
PS.leagueTeams('HUNDRED',true).forEach(function(t){
out.push({id:t.id,name:t.name,sub:'THE HUNDRED WOMEN',group:'WOMEN\'S'});
});
}
}else if(cat==='greats'){
if(PS&&typeof PS.pickerTeams==='function'){
PS.pickerTeams().forEach(function(t){
if(t.group==='greats')out.push({id:t.id,name:t.name,sub:'ALL-TIME LEGENDS',group:'THE GREATS'});
});
}
}else if(cat==='franchise'){
if(PS&&typeof PS.leagueTeams==='function'){
PS.leagueTeams(lgPick,false).forEach(function(t){
out.push({id:t.id,name:t.name,sub:(t.city?t.city+' \u00b7 ':'')+(t.abbr||t.code),group:lgPick});
});
}
}
return out;
}

function renderHub(){
card.innerHTML='';
var closeBtn=h('button','rcxi-x',{type:'button','aria-label':'Close'},'\u2715');
closeBtn.addEventListener('click',closeOverlay);
var hubTeamsForAdd=teamsForCat();
var defAddTeam='IND';
if(hubTeamsForAdd.length){
var hasInd=hubTeamsForAdd.some(function(t){return normKey(t.id)==='IND';});
defAddTeam=hasInd?'IND':hubTeamsForAdd[0].id;
}
var addPlayerBtn=h('button','rcxi-addp-btn',{type:'button','aria-label':'Add new player'},'+ ADD PLAYER');
addPlayerBtn.addEventListener('click',function(){
sfx('ui_tap');
openPlayerEditor({
mode:'add',
teamId:defAddTeam,
teamOptions:hubTeamsForAdd.map(function(t){return{id:t.id,name:t.name};}),
onSave:function(){renderHub();}
});
});
var head=h('div','rcxi-head',null,[
h('div','rcxi-head-l',null,[
h('div','rcxi-head-txt',null,[
h('span','rcxi-eyebrow',{text:'TEAM MANAGER & PLAYER POOLS'}),
h('h2','rcxi-title',{text:'SQUADS & PLAYING XI'})
])
]),
h('div','rcxi-head-r',null,[
addPlayerBtn,
closeBtn
])
]);

var catBar=h('div','rcxi-cats');
[
{id:'intl',label:'INTERNATIONAL'},
{id:'rep',label:'ALL-STARS'},
{id:'franchise',label:'FRANCHISE LEAGUES'},
{id:'women',label:'WOMEN\'S'},
{id:'greats',label:'ALL-TIME GREATS'}
].forEach(function(c){
var cb=h('button','rcxi-cat'+(cat===c.id?' is-on':''),{type:'button'},c.label);
cb.addEventListener('click',function(){cat=c.id;q='';sfx('ui_tap');renderHub();});
catBar.appendChild(cb);
});

var lgBar=null;
if(cat==='franchise'){
lgBar=h('div','rcxi-lgbar');
['IPL','PSL','HUNDRED','BBL','SA20','CPL','ILT20'].forEach(function(lg){
var lb=h('button','rcxi-fbtn'+(lgPick===lg?' is-on':''),{type:'button'},lg==='HUNDRED'?'THE HUNDRED':lg);
lb.addEventListener('click',function(){lgPick=lg;q='';sfx('ui_tap');renderHub();});
lgBar.appendChild(lb);
});
}

var searchIn=h('input','rcxi-search rcxi-search--hub',{type:'search',value:q,placeholder:'Search team name or code\u2026',autocomplete:'off'});
searchIn.addEventListener('input',function(){q=searchIn.value;paintGrid();});

var snap=storeGet();
var psHubSnap=playerStoreGet();
var hubTeams=teamsForCat();
var metaCache={};
var grid=h('div','rcxi-tgrid');
var paintGrid=function(){
grid.innerHTML='';
var nq=normName(q);
var list=hubTeams.filter(function(t){
if(!nq)return true;
return normName(t.name+' '+t.id+' '+t.sub).indexOf(nq)>=0;
});
if(!list.length){
grid.appendChild(h('div','rcxi-empty',{text:'No teams found.'}));
return;
}
list.forEach(function(t){
var info=metaCache[t.id];
if(!info){
var k=normKey(t.id);
var savedObj=snap.teams[k];
var cust=!!(isObj(savedObj)&&Array.isArray(savedObj.xi)&&savedObj.xi.length===11);
var raw=rawTeam(t.id);
var poolLen=raw?buildPool(t.id,raw,snap,psHubSnap).length:0;
info=metaCache[t.id]={cust:cust,poolLen:poolLen};
}
var tile=h('button','rcxi-tcard'+(info.cust?' is-custom':''),{type:'button'},[
h('div','rcxi-tcard-top',null,[
teamBadgeEl(t.id,34),
h('span','rcxi-tcard-meta',{text:info.cust?'CUSTOM XI \u00b7 '+info.poolLen+' POOL':info.poolLen+' PLAYERS'})
]),
h('b','rcxi-tcard-n',{text:t.name}),
h('span','rcxi-tcard-s',{text:t.sub})
]);
tile.addEventListener('click',function(){
sfx('ui_tap');
openEditor({
teamId:t.id,
label:t.group,
onSave:function(){openHub({cat:cat,league:lgPick});}
});
});
grid.appendChild(tile);
});
};
paintGrid();

card.appendChild(head);
card.appendChild(catBar);
if(lgBar)card.appendChild(lgBar);
card.appendChild(h('div','rcxi-hub-tools',null,[searchIn]));
card.appendChild(h('div','rcxi-hub-scroll',null,[grid]));
}
renderHub();
mountOverlay(card);
}

/* Tournament Squad Pool Editor (select 15-18 player pool for a tournament) */
function openPoolEditor(opts){
opts=opts||{};
var tid=opts.teamId;
var base=rawTeam(tid);
if(!base){toast('Squad unavailable for this team.');return;}
var minP=Math.max(11,opts.min||15);
var maxP=Math.max(minP,opts.max||18);
var fullPool=buildPool(tid,base);
if(fullPool.length<11){toast('Not enough players in team pool.');return;}
var maxAllowed=Math.min(maxP,fullPool.length);
var minAllowed=Math.min(minP,maxAllowed);
var chosen={};
var initList=Array.isArray(opts.selected)&&opts.selected.length>=11
?opts.selected
:fullPool.slice(0,Math.min(16,maxAllowed)).map(function(p){return p.name;});
initList.forEach(function(nm){chosen[normName(nm)]=true;});
function chosenArr(){
return fullPool.filter(function(p){return chosen[normName(p.name)];}).map(function(p){return normName(p.name);});
}
var roleFilter='ALL';
var searchQ='';
var card=h('div','rcxi-modal rcxi-modal--pool');

function renderPool(){
card.innerHTML='';
var sel=chosenArr();
var xBtn=h('button','rcxi-close',{type:'button','aria-label':'Close'},'\u2715');
xBtn.addEventListener('click',function(){sfx('ui_back');closeOverlay();});
var head=h('header','rcxi-head',null,[
h('div','rcxi-head-l',null,[
teamBadgeEl(tid,34),
h('div','rcxi-title-blk',null,[
h('span','rcxi-kicker',{text:'TOURNAMENT SQUAD POOL'}),
h('h2','rcxi-title',{text:upper(opts.label||base.name||tid)})
])
]),
h('div','rcxi-head-r',null,[
h('span','rcxi-pool-count num',{text:sel.length+' / '+maxAllowed+' SELECTED'}),
xBtn
])
]);

var fWrap=h('div','rc-sq-filters');
['ALL','BAT','WK','AR','BOWL'].forEach(function(f){
var fb=h('button','rc-sq-fbtn'+(roleFilter===f?' is-on':''),{type:'button'},f);
fb.addEventListener('click',function(){roleFilter=f;sfx('ui_tap');renderPool();});
fWrap.appendChild(fb);
});
var sIn=h('input','rc-sq-search',{type:'search',value:searchQ,placeholder:'Search player\u2026',autocomplete:'off'});
var autoBtn=h('button','rc-f11-util',{type:'button'},'AUTO '+Math.min(16,maxAllowed));
autoBtn.addEventListener('click',function(){
chosen={};
var best=autoBestXI(fullPool);
best.xi.forEach(function(nm){chosen[nm]=true;});
fullPool.forEach(function(p){
var nm=normName(p.name);
if(chosenArr().length<Math.min(16,maxAllowed)&&!chosen[nm])chosen[nm]=true;
});
sfx('ui_tap');renderPool();
});
var newPBtn=h('button','rc-sq-newbtn',{type:'button',title:'Add a new custom player'},'+ NEW');
newPBtn.addEventListener('click',function(){
sfx('ui_tap');
openPlayerEditor({
mode:'add',
teamId:tid,
teamName:opts.label||base.name||tid,
onSave:function(res){
fullPool=buildPool(tid,base);
maxAllowed=Math.min(maxP,fullPool.length);
if(res&&res.name&&chosenArr().length<maxAllowed)chosen[normName(res.name)]=true;
renderPool();
}
});
});
var bar=h('div','rc-sq-lhead rcxi-pool-bar',null,[fWrap,sIn,newPBtn,autoBtn]);

var listEl=h('div','rcxi-pool-grid');
var paintList=function(){
listEl.innerHTML='';
var q=normName(searchQ);
fullPool.forEach(function(p){
var nm=normName(p.name),isWk=!!(p.keeper||p.role==='keeper');
var rc=roleCode(p,isWk);
if(roleFilter!=='ALL'&&rc!==roleFilter)return;
if(q&&normName(p.name).indexOf(q)<0)return;
var on=!!chosen[nm];
var row=h('button','rcxi-pitem'+(on?' is-on':''),{type:'button'},[
h('span','rcxi-pcheck',{text:on?'\u2713':'+'}),
roleIconEl(rc),
h('span','rcxi-pinfo',null,[
h('b',null,{text:upper(p.name)}),
h('small',null,{text:roleLabel(p,isWk)+' \u00b7 BAT '+batScore(p)+' \u00b7 BWL '+(bowlScore(p)>32?bowlScore(p):'-')})
]),
h('span','rcxi-prate num',{text:String(Math.round((batScore(p)+bowlScore(p)*0.5)/1.5))})
]);
row.addEventListener('click',function(){
if(chosen[nm]){
if(chosenArr().length<=minAllowed){toast('Minimum '+minAllowed+' players required in pool');return;}
delete chosen[nm];
}else{
if(chosenArr().length>=maxAllowed){toast('Maximum '+maxAllowed+' players in tournament squad');return;}
chosen[nm]=true;
}
sfx('ui_tap');renderPool();
});
listEl.appendChild(row);
});
};
sIn.addEventListener('input',function(ev){searchQ=ev.target.value;paintList();});
paintList();

var saveBtn=h('button','rcxi-savebtn',{type:'button',disabled:sel.length<minAllowed},'SAVE SQUAD ('+sel.length+')');
saveBtn.addEventListener('click',function(){
var finalPool=chosenArr();
if(finalPool.length<minAllowed){toast('Pick at least '+minAllowed+' players');return;}
sfx('ui_confirm');
closeOverlay();
if(typeof opts.onSave==='function')opts.onSave(finalPool);
});
var cancelBtn=h('button','rcxi-cancelbtn',{type:'button'},'CANCEL');
cancelBtn.addEventListener('click',function(){sfx('ui_back');closeOverlay();});
var foot=h('footer','rcxi-foot',null,[
h('span','rcxi-foot-note',{text:'Select '+minAllowed+'\u2013'+maxAllowed+' players. Pick your Playing XI before every match.'}),
h('div','rcxi-foot-acts',null,[cancelBtn,saveBtn])
]);
card.appendChild(head);
card.appendChild(bar);
card.appendChild(h('div','rcxi-pool-scroll',null,[listEl]));
card.appendChild(foot);
}
renderPool();
mountOverlay(card);
}

/* Pre-Match Playing XI Picker (strictly from the tournament squad pool) */
function openMatchXI(opts){
opts=opts||{};
var tid=opts.teamId;
var base=rawTeam(tid);
if(!base){if(typeof opts.onConfirm==='function')opts.onConfirm(null);return;}
var allPool=buildPool(tid,base);
var allowedMap=null;
if(Array.isArray(opts.poolNames)&&opts.poolNames.length>=11){
allowedMap={};
opts.poolNames.forEach(function(nm){allowedMap[normName(nm)]=true;});
}
var matchPool=allowedMap?allPool.filter(function(p){return allowedMap[normName(p.name)];}):allPool.slice(0,18);
if(matchPool.length<11)matchPool=allPool.slice(0,Math.max(11,Math.min(18,allPool.length)));
var saved=opts.current&&Array.isArray(opts.current.xi)&&opts.current.xi.length===11?opts.current:getSaved(tid);
var def=defaultState(matchPool,base);
var st={
id:tid,
label:opts.label||base.name,
base:base,
name:base.name||tid,
women:!!base.women||isFemaleTeamId(tid),
pool:matchPool,
xi:(saved?saved.xi:def.xi).map(normName),
captain:normName(saved?saved.captain:def.captain),
keeper:normName(saved?saved.keeper:def.keeper),
drafted:[],
dirty:false
};
var byNm={},seen={};
matchPool.forEach(function(p){byNm[normName(p.name)]=p;});
st.xi=st.xi.filter(function(nm){if(!nm||seen[nm]||!byNm[nm])return false;seen[nm]=true;return true;});
for(var i=0;i<matchPool.length&&st.xi.length<11;i++){
var pn=normName(matchPool[i].name);
if(!seen[pn]){seen[pn]=true;st.xi.push(pn);}
}
if(st.xi.indexOf(st.captain)<0)st.captain=st.xi[0]||'';
if(st.xi.indexOf(st.keeper)<0)st.keeper=st.xi[Math.min(4,st.xi.length-1)]||'';

var card=h('div','rcxi-modal');
var xBtn=h('button','rcxi-close',{type:'button','aria-label':'Close'},'\u2715');
xBtn.addEventListener('click',function(){sfx('ui_back');closeOverlay();if(typeof opts.onCancel==='function')opts.onCancel();});
var head=h('header','rcxi-head',null,[
h('div','rcxi-head-l',null,[
teamBadgeEl(tid,34),
h('div','rcxi-title-blk',null,[
h('span','rcxi-kicker',{text:opts.title||'PRE-MATCH PLAYING XI'}),
h('h2','rcxi-title',{text:upper(opts.label||base.name||tid)+(opts.oppLabel?' vs '+upper(opts.oppLabel):'')})
])
]),
xBtn
]);
var board=buildBoard({state:st,autoSave:false,onChange:function(){}});
var startBtn=h('button','rcxi-savebtn',{type:'button'},opts.startLabel||'START MATCH');
startBtn.addEventListener('click',function(){
var xiData={xi:st.xi.slice(0,11),captain:st.captain,keeper:st.keeper};
// Also persist globally so any fallback reads stay consistent
saveSelection(tid,xiData);
sfx('ui_confirm');
closeOverlay(true);
if(typeof opts.onConfirm==='function')opts.onConfirm(xiData);
});
var backBtn=h('button','rcxi-cancelbtn',{type:'button'},'CANCEL');
backBtn.addEventListener('click',function(){sfx('ui_back');closeOverlay();if(typeof opts.onCancel==='function')opts.onCancel();});
var foot=h('footer','rcxi-foot',null,[
h('span','rcxi-foot-note',{text:'Picking 11 from your '+matchPool.length+'-player tournament squad pool.'}),
h('div','rcxi-foot-acts',null,[backBtn,startBtn])
]);
card.appendChild(head);
card.appendChild(board);
card.appendChild(foot);
mountOverlay(card);
}

/* ==================== PLAYER EDITOR / ADD PLAYER MODAL ==================== */
var PE_OV=null;
var PE_KEY=null;
function closePlayerEditor(immediate){
if(PE_KEY){
try{document.removeEventListener('keydown',PE_KEY,true);}catch(e){}
PE_KEY=null;
}
var old=PE_OV;
PE_OV=null;
if(!old||!old.parentNode)return;
try{
var ae=document.activeElement;
if(ae&&old.contains(ae)&&typeof ae.blur==='function')ae.blur();
}catch(e){}
if(immediate){old.parentNode.removeChild(old);return;}
old.classList.remove('is-in');
old.classList.add('is-leaving');
window.setTimeout(function(){if(old.parentNode)old.parentNode.removeChild(old);},200);
}

var PE_BAT_STATS=[
{k:'timing',l:'Timing'},
{k:'power',l:'Power'},
{k:'placement',l:'Placement'},
{k:'vsPace',l:'vs Pace'},
{k:'vsSpin',l:'vs Spin'},
{k:'temperament',l:'Temperament'}
];
var PE_BOWL_STATS=[
{k:'accuracy',l:'Accuracy'},
{k:'pace',l:'Pace / Flight'},
{k:'movement',l:'Movement / Turn'},
{k:'variation',l:'Variation'},
{k:'stamina',l:'Stamina'}
];
var PE_PRESETS={
club:{label:'CLUB',hi:58,mid:50,lo:42,wk:60},
pro:{label:'PRO',hi:74,mid:64,lo:50,wk:74},
star:{label:'STAR',hi:86,mid:76,lo:56,wk:86},
legend:{label:'LEGEND',hi:95,mid:86,lo:64,wk:94}
};

function calcPePreset(tierKey,role,hasBowl,keeper){
var t=PE_PRESETS[tierKey]||PE_PRESETS.pro;
var isBat=role==='batter'||role==='keeper';
var isBwl=role==='bowler';
var isAR=role==='allrounder';
var bBase=isBat?t.hi:isAR?Math.round((t.hi+t.mid)/2):t.lo;
var wBase=!hasBowl?30:(isBwl?t.hi:isAR?Math.round((t.hi+t.mid)/2):t.mid-10);
var fBase=keeper?t.wk:t.mid;
return{
bat:{
timing:clampRating(bBase),
power:clampRating(bBase+(isAR?2:0)),
placement:clampRating(bBase-1),
vsPace:clampRating(bBase),
vsSpin:clampRating(bBase-2),
temperament:clampRating(bBase-1)
},
bowl:{
accuracy:clampRating(wBase),
pace:clampRating(wBase+(isBwl?1:0)),
movement:clampRating(wBase-1),
variation:clampRating(wBase-2),
stamina:clampRating(hasBowl?Math.max(wBase,t.mid):Math.max(45,t.mid-8))
},
field:{
catching:clampRating(fBase)
}
};
}

var PE_HEIGHT_MIN=160,PE_HEIGHT_MAX=206,PE_HEIGHT_BASE=180;
function clampHeightCm(v){
var n=Math.round(Number(v));
if(!isFinite(n))return PE_HEIGHT_BASE;
return Math.max(PE_HEIGHT_MIN,Math.min(PE_HEIGHT_MAX,n));
}
function cmToHeight(cm){
return Math.round(Math.max(0.88,Math.min(1.15,clampHeightCm(cm)/PE_HEIGHT_BASE))*1000)/1000;
}
function heightToCm(h){
var n=Number(h);
if(!isFinite(n)||n<=0)return PE_HEIGHT_BASE;
return clampHeightCm(n*PE_HEIGHT_BASE);
}
function fmtFtIn(cm){
var totalIn=Math.round(clampHeightCm(cm)/2.54);
var ft=Math.floor(totalIn/12),inch=totalIn%12;
return ft+'\''+inch+'"';
}
var PE_HEAD_SHAPES=[
{k:'round',l:'ROUND'},{k:'oval',l:'OVAL'},{k:'square',l:'SQUARE'},{k:'long',l:'LONG'}
];
var PE_BUILDS=[
{k:'thin',l:'SLIM'},{k:'average',l:'AVG'},{k:'tall',l:'ATHLETIC'},{k:'stocky',l:'STOCKY'},{k:'heavy',l:'HEAVY'}
];
var PE_SKINS=[
['#F7DECE','Pale'],['#F3D7C2','Porcelain'],['#F1C9A5','Fair'],['#EFC1A5','Rosy'],
['#E9BC95','Light'],['#E0AC80','Tan'],['#D49D71','Wheat'],['#C68A5E','Olive'],
['#B47A50','Caramel'],['#A0663F','Chestnut'],['#8D5A3B','Brown'],['#744629','Umber'],
['#5C3A26','Deep'],['#472A1B','Ebony']
];
var PE_HAIR_COLORS=[
['#1A1A1A','Black'],['#3B2A1E','Dark Brown'],['#5A3A22','Medium Brown'],['#8C6A44','Sandy'],
['#B5532A','Auburn'],['#C27543','Ginger'],['#D8B26A','Blonde'],['#6A6560','Salt & Pepper'],
['#9C9C9C','Grey'],['#DAD6CF','Silver']
];
var PE_HAIR_LIST=[
'bald','buzz','sidepart','undercut','spiky','curly','afro','bowl','curtains','mullet',
'mohawk','receding','long','long_curly','ponytail','high_pony','low_pony','bun','top_bun',
'sleek_bun','curly_pony','bob','fringe_bob','pixie','plait','long_braid','double_buns',
'crown_braid','box_braids','cornrows','afro_puff','half_up','waves'
];
var PE_FACIAL_LIST=[
'none','stubble','goatee','mustache','beard','boxed','long_beard','chinstrap','handlebar'
];
var PE_BROW_LIST=[
'thick','thin','angry','worried','arched','thin_arch','soft_straight','rounded',
'high_arch','feathered','short_soft','tapered'
];
var PE_GLASSES_LIST=[
'none','square','round','shades','thick','aviators','sport','monocle'
];
var PE_ENUM_LABELS={
none:'None',bald:'Bald / Shaved',buzz:'Buzz Cut',sidepart:'Side Part',undercut:'Undercut Fade',
spiky:'Spiky',curly:'Short Curly',afro:'Afro',bowl:'Classic Bowl',curtains:'Curtains',
mullet:'Mullet',mohawk:'Mohawk',receding:'Receding',long:'Long Flow',long_curly:'Long Curly',
ponytail:'Ponytail',high_pony:'High Ponytail',low_pony:'Low Ponytail',bun:'Man Bun / Bun',
top_bun:'Top Bun',sleek_bun:'Sleek Bun',curly_pony:'Curly Ponytail',bob:'Bob',
fringe_bob:'Fringe Bob',pixie:'Pixie Cut',plait:'Plait',long_braid:'Long Braid',
double_buns:'Double Buns',crown_braid:'Crown Braid',box_braids:'Box Braids',cornrows:'Cornrows',
afro_puff:'Afro Puff',half_up:'Half Up',waves:'Waves',
stubble:'Light Stubble',goatee:'Goatee',mustache:'Mustache',beard:'Full Beard',
boxed:'Boxed Beard',long_beard:'Long Beard',chinstrap:'Chinstrap',handlebar:'Handlebar',
thick:'Thick',thin:'Thin',angry:'Sharp / Intense',worried:'Soft',arched:'Arched',
thin_arch:'Thin Arch',soft_straight:'Straight',rounded:'Rounded',high_arch:'High Arch',
feathered:'Feathered',short_soft:'Short Soft',tapered:'Tapered'
};
var PE_GLASSES_LABELS={
none:'None',square:'Square Glasses',round:'Round Glasses',shades:'Sunglasses',
thick:'Thick Frames',aviators:'Aviators',sport:'Sport Visor',monocle:'Monocle'
};
function labelOfEnum(k,map){
var src=map||PE_ENUM_LABELS;
if(src[k])return src[k];
return String(k||'').replace(/_/g,' ').replace(/\b\w/g,function(m){return m.toUpperCase();});
}
function isHex6(v){return typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v);}
function darkenHex(hex,f){
if(!isHex6(hex))return'#2A1C12';
var r=Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(1,3),16)*f)));
var g=Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(3,5),16)*f)));
var b=Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(5,7),16)*f)));
return'#'+('0'+r.toString(16)).slice(-2)+('0'+g.toString(16)).slice(-2)+('0'+b.toString(16)).slice(-2);
}
function mergeLook(base,over){
var out={};
if(isObj(base))Object.keys(base).forEach(function(k){out[k]=isObj(base[k])?clone(base[k]):base[k];});
if(isObj(over))Object.keys(over).forEach(function(k){if(over[k]!==undefined)out[k]=isObj(over[k])?clone(over[k]):over[k];});
return out;
}
function normalizeLook(src,base){
var o=mergeLook(base,src);
var out={};
out.skin=isHex6(o.skin)?o.skin.toUpperCase():'#C68A5E';
out.height=cmToHeight(o.height!==undefined?heightToCm(o.height):PE_HEIGHT_BASE);
out.build=PE_BUILDS.some(function(b){return b.k===o.build;})?o.build:'average';
out.headShape=PE_HEAD_SHAPES.some(function(s){return s.k===o.headShape;})?o.headShape:'oval';
var hairPool=(TC.Characters&&TC.Characters.ENUMS&&Array.isArray(TC.Characters.ENUMS.hair))?TC.Characters.ENUMS.hair:PE_HAIR_LIST;
out.hair=hairPool.indexOf(o.hair)>=0?o.hair:'sidepart';
out.hairColor=isHex6(o.hairColor)?o.hairColor.toUpperCase():'#1A1A1A';
out.brows=PE_BROW_LIST.indexOf(o.brows)>=0?o.brows:'thick';
out.browColor=isHex6(o.browColor)?o.browColor.toUpperCase():darkenHex(out.hairColor,0.68);
out.facialHair=PE_FACIAL_LIST.indexOf(o.facialHair)>=0?o.facialHair:'none';
out.glasses=PE_GLASSES_LIST.indexOf(o.glasses)>=0?o.glasses:'none';
if(o.eyes&&isObj(o.eyes))out.eyes=clone(o.eyes);
if(o.mouth)out.mouth=o.mouth;
if(o.g==='f')out.g='f';
if(o.fieldHeadwear)out.fieldHeadwear=o.fieldHeadwear;
if(o.headwear)out.headwear=o.headwear;
return out;
}
function resolveInitialLook(p,teamId,isAdd){
if(!isAdd&&p){
var base=null;
if(TC.Characters&&typeof TC.Characters.appearanceFor==='function'){
try{base=TC.Characters.appearanceFor(p,rawTeam(teamId)||null);}catch(e){}
}
var merged=mergeLook(base,p.look);
if(p.heightCm!==undefined&&isFinite(Number(p.heightCm)))merged.height=cmToHeight(p.heightCm);
return normalizeLook(merged);
}
var f=isFemaleTeamId(teamId);
return normalizeLook({
skin:'#C68A5E',height:1.0,build:'average',headShape:'oval',
hair:f?'ponytail':'sidepart',hairColor:'#1A1A1A',brows:'thick',
facialHair:'none',glasses:'none',g:f?'f':undefined
});
}

function openPlayerEditor(opts){
opts=opts||{};
closePlayerEditor(true);
var srcP=opts.player||null;
var isCustomP=!!(srcP&&srcP._customPlayer);
var isAdd=opts.mode==='add'||!srcP;
var isEditedDefault=!!(!isAdd&&!isCustomP&&isPlayerEdited(srcP));
var origId=srcP?String(srcP._origId||srcP.id||''):'';
var origName=srcP?String(srcP._origName||srcP.name||''):'';
var origShort=srcP?String(srcP.short||shortOf(srcP.name)): '';

var teamId=normKey(opts.teamId||(srcP&&Array.isArray(srcP._teams)&&srcP._teams[0])||'IND');
var teamOptions=Array.isArray(opts.teamOptions)&&opts.teamOptions.length?opts.teamOptions.slice():null;
if(!teamOptions&&isAdd){
teamOptions=[];
try{
if(TC.Data&&typeof TC.Data.nationalTeams==='function'){
TC.Data.nationalTeams().forEach(function(t){teamOptions.push({id:normKey(t.id),name:t.name});});
}
}catch(e){}
if(teamId&&!teamOptions.some(function(t){return normKey(t.id)===teamId;})){
teamOptions.unshift({id:teamId,name:opts.teamName||teamId});
}
}

var initBowl=isAdd?'none':inferBowlCode(srcP);
var initMeta=bowlStyleMeta(initBowl);
var initArm=(!isAdd&&(srcP.arm==='L'||srcP.arm==='R'))?srcP.arm:(initMeta.arm||'R');
var initKeeper=!isAdd&&!!(srcP.keeper||srcP.role==='keeper');
var initRole=isAdd?'batter':String(srcP.role||(initKeeper?'keeper':(initBowl!=='none'?'bowler':'batter'))).toLowerCase();
if(['batter','keeper','allrounder','bowler'].indexOf(initRole)<0)initRole=initKeeper?'keeper':(initBowl!=='none'?'bowler':'batter');

var initShirtRes=(TC.JerseyNumbers&&typeof TC.JerseyNumbers.resolve==='function')?TC.JerseyNumbers.resolve(isAdd?null:srcP,rawTeam(teamId)):{shirtNo:'',shirtName:'',src:'auto'};
var initAutoNo=isAdd&&(TC.JerseyNumbers&&typeof TC.JerseyNumbers.pickUnused==='function')?TC.JerseyNumbers.pickUnused(buildPool(teamId,rawTeam(teamId)),rawTeam(teamId)):initShirtRes.shirtNo;
var initHasCustomNo=!isAdd&&srcP&&srcP._shirtSrc==='custom'&&srcP.shirtNo!==undefined&&srcP.shirtNo!==null&&srcP.shirtNo!=='';
var initShirtNo=isAdd?String(initAutoNo!==undefined&&initAutoNo!==null?initAutoNo:''):(initHasCustomNo?String(srcP.shirtNo):'');
var initShirtName=isAdd?'':(srcP&&typeof srcP.shirtName==='string'?srcP.shirtName:'');
var initLook=resolveInitialLook(srcP,teamId,isAdd);
var form={
name:isAdd?'':String(srcP.name||''),
short:isAdd?'':origShort,
shortDirty:!isAdd,
shirtNo:initShirtNo,
shirtName:initShirtName,
teamId:teamId,
role:initRole,
bat:(!isAdd&&srcP.bat==='L')?'L':'R',
arm:initArm,
bowlType:initBowl,
keeper:initKeeper,
look:initLook,
heightCm:heightToCm(initLook.height),
ratings:isAdd?calcPePreset('pro','batter',false,false):normalizeRatings(srcP.ratings,initRole,initBowl!=='none')
};
var lookPreviewTimer=null;
var delArmed=false;
var errMsg='';

var ov=h('div','rcpe-ov',{role:'dialog','aria-modal':'true','aria-label':isAdd?'Add New Player':'Edit Player'});
var scrim=h('div','rcpe-scrim');
scrim.addEventListener('click',function(){sfx('ui_back');closePlayerEditor(false);});
var card=h('div','rcpe-card');
ov.appendChild(scrim);
ov.appendChild(card);

var sumBat,sumBwl,sumFld,sumOvr;
function computeScores(){
var b=form.ratings.bat,w=form.ratings.bowl,f=form.ratings.field;
var bt=Math.round(((b.timing||50)+(b.power||50)+(b.placement||50)+(b.vsPace||50)+(b.vsSpin||50))/5);
var bl=form.bowlType==='none'?0:Math.round(((w.accuracy||30)+(w.pace||30)+(w.movement||30)+(w.variation||30))/4);
var fl=clampRating(f.catching,70);
var ovr=bl>0?Math.round((bt+bl*0.55)/1.55):bt;
return{bt:bt,bl:bl,fl:fl,ovr:ovr};
}
function refreshSummary(){
var s=computeScores();
if(sumBat)sumBat.textContent=String(s.bt);
if(sumBwl)sumBwl.textContent=s.bl>0?String(s.bl):'--';
if(sumFld)sumFld.textContent=String(s.fl);
if(sumOvr)sumOvr.textContent=String(s.ovr);
}

function render(){
card.innerHTML='';
var titleTxt=isAdd?'ADD NEW PLAYER':(isCustomP?'EDIT CUSTOM PLAYER':'EDIT PLAYER');
var subTxt=isAdd?(opts.teamName?'Adding to '+upper(opts.teamName):'Create a player for any squad'):(isEditedDefault?'Modified Default \u00b7 '+upper(origName):upper(origName));

var closeB=h('button','rcpe-x',{type:'button','aria-label':'Close player editor'},'\u2715');
closeB.addEventListener('click',function(){sfx('ui_back');closePlayerEditor(false);});

var sc=computeScores();
sumBat=h('b','num',{text:String(sc.bt)});
sumBwl=h('b','num',{text:sc.bl>0?String(sc.bl):'--'});
sumFld=h('b','num',{text:String(sc.fl)});
sumOvr=h('b','num',{text:String(sc.ovr)});

var head=h('header','rcpe-head',null,[
h('div','rcpe-head-l',null,[
h('span','rcpe-kicker',{text:isAdd?'CUSTOM ROSTER':'PLAYER EDITOR'}),
h('h2','rcpe-title',{text:titleTxt}),
h('span','rcpe-sub',{text:subTxt})
]),
h('div','rcpe-head-r',null,[
h('div','rcpe-pills',null,[
h('span','rcpe-pill',null,[h('small',null,{text:'BAT'}),sumBat]),
h('span','rcpe-pill',null,[h('small',null,{text:'BWL'}),sumBwl]),
h('span','rcpe-pill',null,[h('small',null,{text:'FLD'}),sumFld]),
h('span','rcpe-pill rcpe-pill--ovr',null,[h('small',null,{text:'OVR'}),sumOvr])
]),
closeB
])
]);

var body=h('div','rcpe-body');

// Error banner
if(errMsg){
body.appendChild(h('div','rcpe-err',{role:'alert',text:errMsg}));
}

// Section 1: Identity & Team
var idGrid=h('div','rcpe-grid2');
var nameIn=h('input','rcpe-input',{id:'rcpe-name',type:'text',maxlength:'34',value:form.name,placeholder:'e.g. Aryan Verma',autocomplete:'off'});
var shortIn=h('input','rcpe-input rcpe-input--short',{id:'rcpe-short',type:'text',maxlength:'14',value:form.short,placeholder:'e.g. VERMA',autocomplete:'off'});
nameIn.addEventListener('input',function(){
form.name=nameIn.value;
if(errMsg){errMsg='';var eEl=body.querySelector('.rcpe-err');if(eEl)eEl.remove();}
if(!form.shortDirty){
form.short=form.name.trim()?shortOf(form.name):'';
shortIn.value=form.short;
}
});
shortIn.addEventListener('input',function(){
form.short=shortIn.value.toUpperCase();
form.shortDirty=!!form.short.trim();
});
idGrid.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label',{for:'rcpe-name',text:'FULL NAME'}),nameIn]));
idGrid.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label',{for:'rcpe-short',text:'SCOREBOARD NAME'}),shortIn]));
body.appendChild(idGrid);

// Jersey # & Shirt Name row with live provenance badge
var jGrid=h('div','rcpe-grid2 rcpe-jersey-row');
var resolvedSrc=form.shirtNo.trim()!==''?'CUSTOM':(isAdd?'AUTO':upper(initShirtRes.src||'AUTO'));
var srcBadge=h('span','rcpe-src-badge is-'+resolvedSrc.toLowerCase(),{text:resolvedSrc});
var jNoPlaceholder=isAdd?String(initAutoNo!==undefined&&initAutoNo!==null?initAutoNo:'Auto'):String(initShirtRes.shirtNo!==undefined?initShirtRes.shirtNo:'Auto');
var jNoIn=h('input','rcpe-input rcpe-input--jno num',{id:'rcpe-jno',type:'number',min:'0',max:'99',step:'1',value:form.shirtNo,placeholder:jNoPlaceholder,inputmode:'numeric',autocomplete:'off'});
var jNamePh=(TC.JerseyNumbers&&typeof TC.JerseyNumbers.shirtNameFor==='function')?(TC.JerseyNumbers.shirtNameFor({name:form.name||origName||'PLAYER'})||'SURNAME'):'SURNAME';
var jNameIn=h('input','rcpe-input rcpe-input--short',{id:'rcpe-jname',type:'text',maxlength:'14',value:form.shirtName,placeholder:jNamePh,autocomplete:'off'});
jNoIn.addEventListener('input',function(){
var v=jNoIn.value.replace(/[^0-9]/g,'').slice(0,2);
if(v!==jNoIn.value)jNoIn.value=v;
form.shirtNo=v;
var ns=v!==''?'CUSTOM':(isAdd?'AUTO':upper(initShirtRes.src||'AUTO'));
srcBadge.textContent=ns;
srcBadge.className='rcpe-src-badge is-'+ns.toLowerCase();
});
jNameIn.addEventListener('input',function(){
form.shirtName=jNameIn.value.toUpperCase().slice(0,14);
});
jGrid.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label rcpe-label--row',{for:'rcpe-jno'},[h('span',null,{text:'JERSEY # (0–99)'}),srcBadge]),jNoIn]));
jGrid.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label',{for:'rcpe-jname',text:'SHIRT NAME (OPTIONAL)'}),jNameIn]));
body.appendChild(jGrid);

if(isAdd&&teamOptions&&teamOptions.length){
var teamSel=h('select','rcpe-select',{id:'rcpe-team'});
teamOptions.forEach(function(to){
var opt=h('option',null,{value:normKey(to.id),text:to.name});
if(normKey(to.id)===normKey(form.teamId))opt.selected=true;
teamSel.appendChild(opt);
});
teamSel.addEventListener('change',function(){form.teamId=normKey(teamSel.value);});
body.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label',{for:'rcpe-team',text:'ASSIGN TO SQUAD'}),teamSel]));
}

// Section 2: Role, Hands, Keeper & Bowling Style
var attrGrid=h('div','rcpe-grid2 rcpe-attrs');

// Role segmented buttons
var roleSeg=h('div','rcpe-seg',{role:'group','aria-label':'Player role'});
[
{k:'batter',l:'BAT'},
{k:'keeper',l:'WK'},
{k:'allrounder',l:'AR'},
{k:'bowler',l:'BOWL'}
].forEach(function(r){
var b=h('button','rcpe-segbtn'+(form.role===r.k?' is-on':''),{type:'button'},r.l);
b.addEventListener('click',function(){
form.role=r.k;
if(r.k==='keeper')form.keeper=true;
else if(r.k==='batter'||r.k==='bowler')form.keeper=false;
if((r.k==='bowler'||r.k==='allrounder')&&form.bowlType==='none'){
form.bowlType=form.arm==='L'?'LFM':'RFM';
}
sfx('ui_tap');render();
});
roleSeg.appendChild(b);
});
attrGrid.appendChild(h('div','rcpe-field',null,[h('span','rcpe-label',{text:'PRIMARY ROLE'}),roleSeg]));

// Wicketkeeper toggle
var wkSeg=h('div','rcpe-seg',{role:'group','aria-label':'Wicketkeeper'});
[
{v:false,l:'NO'},
{v:true,l:'WICKETKEEPER'}
].forEach(function(opt){
var b=h('button','rcpe-segbtn'+(form.keeper===opt.v?' is-on':'')+(opt.v?' is-wk':''),{type:'button'},opt.l);
b.addEventListener('click',function(){
form.keeper=opt.v;
if(opt.v&&form.role!=='allrounder')form.role='keeper';
if(!opt.v&&form.role==='keeper')form.role='batter';
sfx('ui_tap');render();
});
wkSeg.appendChild(b);
});
attrGrid.appendChild(h('div','rcpe-field',null,[h('span','rcpe-label',{text:'WICKETKEEPER (WK)'}),wkSeg]));

// Batting hand
var batSeg=h('div','rcpe-seg',{role:'group','aria-label':'Batting hand'});
[
{v:'R',l:'RIGHT-HAND (RHB)'},
{v:'L',l:'LEFT-HAND (LHB)'}
].forEach(function(opt){
var b=h('button','rcpe-segbtn'+(form.bat===opt.v?' is-on':''),{type:'button'},opt.l);
b.addEventListener('click',function(){form.bat=opt.v;sfx('ui_tap');render();});
batSeg.appendChild(b);
});
attrGrid.appendChild(h('div','rcpe-field',null,[h('span','rcpe-label',{text:'BATTING HAND'}),batSeg]));

// Bowling hand (auto-mirrors bowlType)
var armSeg=h('div','rcpe-seg',{role:'group','aria-label':'Bowling hand'});
[
{v:'R',l:'RIGHT-ARM'},
{v:'L',l:'LEFT-ARM'}
].forEach(function(opt){
var b=h('button','rcpe-segbtn'+(form.arm===opt.v?' is-on':''),{type:'button'},opt.l);
b.addEventListener('click',function(){
if(form.arm===opt.v)return;
form.arm=opt.v;
if(form.bowlType!=='none'&&BOWL_MIRROR[form.bowlType]){
form.bowlType=BOWL_MIRROR[form.bowlType];
}
sfx('ui_tap');render();
});
armSeg.appendChild(b);
});
attrGrid.appendChild(h('div','rcpe-field',null,[h('span','rcpe-label',{text:'BOWLING HAND'}),armSeg]));

body.appendChild(attrGrid);

// Bowling Style dropdown
var bowlSel=h('select','rcpe-select',{id:'rcpe-bowl-style'});
BOWL_STYLES.forEach(function(bs){
var opt=h('option',null,{value:bs.code,text:bs.label});
if(bs.code===form.bowlType)opt.selected=true;
bowlSel.appendChild(opt);
});
bowlSel.addEventListener('change',function(){
form.bowlType=bowlSel.value;
var m=bowlStyleMeta(form.bowlType);
if(m.arm)form.arm=m.arm;
sfx('ui_tap');
render();
});
body.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label',{for:'rcpe-bowl-style',text:'BOWLING STYLE'}),bowlSel]));

// Section 2B: Appearance & Height (face shape, build, skin, hair, beard, brows, glasses, height)
var lookSec=h('section','rcpe-look');
var lookHead=h('div','rcpe-look-head',null,[
h('h3','rcpe-look-title',{text:'APPEARANCE & HEIGHT'}),
(function(){
var rndB=h('button','rcpe-pbtn',{type:'button'},'RANDOM LOOK');
rndB.addEventListener('click',function(){
var skinPick=PE_SKINS[Math.floor(Math.random()*PE_SKINS.length)][0];
var hairColPick=PE_HAIR_COLORS[Math.floor(Math.random()*PE_HAIR_COLORS.length)][0];
var hairPool=form.look.g==='f'?['ponytail','high_pony','low_pony','bob','fringe_bob','long','long_curly','waves','bun','sleek_bun','curly_pony','pixie','plait','box_braids']:PE_HAIR_LIST.slice(0,16);
var hPick=hairPool[Math.floor(Math.random()*hairPool.length)];
var fhPick=form.look.g==='f'?'none':PE_FACIAL_LIST[Math.floor(Math.random()*PE_FACIAL_LIST.length)];
var hsPick=PE_HEAD_SHAPES[Math.floor(Math.random()*PE_HEAD_SHAPES.length)].k;
var bdPick=PE_BUILDS[Math.floor(Math.random()*PE_BUILDS.length)].k;
var cmPick=168+Math.floor(Math.random()*30);
form.heightCm=cmPick;
form.look=mergeLook(form.look,{skin:skinPick,hairColor:hairColPick,browColor:darkenHex(hairColPick,0.68),hair:hPick,facialHair:fhPick,headShape:hsPick,build:bdPick,height:cmToHeight(cmPick)});
sfx('ui_tap');render();
});
return rndB;
})()
]);
lookSec.appendChild(lookHead);

var lookTop=h('div','rcpe-look-top');
var prevWrap=h('div','rcpe-look-prev');
var prevImg=h('img','rcpe-look-img',{alt:'Player preview'});
prevImg.style.display='none';
var prevFallback=h('div','rcpe-look-fb',{text:'3D'});
var prevHtBadge=h('span','rcpe-look-ht num',{text:form.heightCm+' cm \u00b7 '+fmtFtIn(form.heightCm)});
prevWrap.appendChild(prevImg);
prevWrap.appendChild(prevFallback);
prevWrap.appendChild(prevHtBadge);
function refreshLookPreview(){
if(prevHtBadge)prevHtBadge.textContent=form.heightCm+' cm \u00b7 '+fmtFtIn(form.heightCm);
if(lookPreviewTimer)window.clearTimeout(lookPreviewTimer);
lookPreviewTimer=window.setTimeout(function(){
lookPreviewTimer=null;
var G=TC.Game||root.Game;
if(!G||typeof G.portraitFor!=='function')return;
try{
var rt=rawTeam(form.teamId)||null;
var kit=(rt&&rt.kit)?{shirt:rt.kit.shirt||'#0e2236',trousers:rt.kit.trousers||'#0b1b2b',accent:rt.kit.accent||'#2ce0d4'}:{shirt:'#0e2236',trousers:'#0b1b2b',accent:'#2ce0d4'};
var lk=normalizeLook(form.look);
var url=G.portraitFor(lk,{kit:kit,size:144,headwear:'none'});
if(url){prevImg.src=url;prevImg.style.display='block';prevFallback.style.display='none';}
}catch(e){}
},35);
}

var lookMeta=h('div','rcpe-look-meta');
// Height slider
var htValEl=h('span','rcpe-look-htval num',{text:form.heightCm+' cm  ('+fmtFtIn(form.heightCm)+')'});
var htRng=h('input','rcpe-range rcpe-range--ht',{type:'range',min:String(PE_HEIGHT_MIN),max:String(PE_HEIGHT_MAX),step:'1',value:String(form.heightCm),'aria-label':'Player height in centimeters'});
htRng.addEventListener('input',function(){
var cm=clampHeightCm(htRng.value);
form.heightCm=cm;
form.look.height=cmToHeight(cm);
htValEl.textContent=cm+' cm  ('+fmtFtIn(cm)+')';
refreshLookPreview();
});
lookMeta.appendChild(h('div','rcpe-field',null,[
h('label','rcpe-label rcpe-label--row',null,[h('span',null,{text:'PLAYER HEIGHT'}),htValEl]),
htRng
]));

// Face shape segmented
var fsSeg=h('div','rcpe-seg',{role:'group','aria-label':'Face shape'});
PE_HEAD_SHAPES.forEach(function(s){
var b=h('button','rcpe-segbtn'+(form.look.headShape===s.k?' is-on':''),{type:'button'},s.l);
b.addEventListener('click',function(){form.look.headShape=s.k;sfx('ui_tap');render();});
fsSeg.appendChild(b);
});
lookMeta.appendChild(h('div','rcpe-field',null,[h('span','rcpe-label',{text:'FACE TYPE / SHAPE'}),fsSeg]));

// Body build segmented
var bdSeg=h('div','rcpe-seg',{role:'group','aria-label':'Body build'});
PE_BUILDS.forEach(function(bd){
var b=h('button','rcpe-segbtn'+(form.look.build===bd.k?' is-on':''),{type:'button'},bd.l);
b.addEventListener('click',function(){form.look.build=bd.k;sfx('ui_tap');render();});
bdSeg.appendChild(b);
});
lookMeta.appendChild(h('div','rcpe-field',null,[h('span','rcpe-label',{text:'BODY BUILD'}),bdSeg]));

lookTop.appendChild(prevWrap);
lookTop.appendChild(lookMeta);
lookSec.appendChild(lookTop);

// Skin tone swatches
var skinRow=h('div','rcpe-swatches',{role:'group','aria-label':'Skin tone'});
var curSkin=String(form.look.skin||'').toUpperCase();
PE_SKINS.forEach(function(sk){
var sw=h('button','rcpe-swatch'+(curSkin===sk[0].toUpperCase()?' is-on':''),{type:'button',title:sk[1],'aria-label':'Skin tone '+sk[1]});
sw.style.background=sk[0];
sw.addEventListener('click',function(){form.look.skin=sk[0];sfx('ui_tap');render();});
skinRow.appendChild(sw);
});
lookSec.appendChild(h('div','rcpe-field',null,[h('span','rcpe-label',{text:'SKIN TONE'}),skinRow]));

// Hair color swatches
var hcRow=h('div','rcpe-swatches',{role:'group','aria-label':'Hair color'});
var curHC=String(form.look.hairColor||'').toUpperCase();
PE_HAIR_COLORS.forEach(function(hc){
var sw=h('button','rcpe-swatch'+(curHC===hc[0].toUpperCase()?' is-on':''),{type:'button',title:hc[1],'aria-label':'Hair color '+hc[1]});
sw.style.background=hc[0];
sw.addEventListener('click',function(){
form.look.hairColor=hc[0];
form.look.browColor=darkenHex(hc[0],0.68);
sfx('ui_tap');render();
});
hcRow.appendChild(sw);
});
lookSec.appendChild(h('div','rcpe-field',null,[h('span','rcpe-label',{text:'HAIR COLOR'}),hcRow]));

// Dropdowns: Hairstyle, Facial Hair, Eyebrows, Glasses
var lookDdGrid=h('div','rcpe-grid2');
var hairPool=(TC.Characters&&TC.Characters.ENUMS&&Array.isArray(TC.Characters.ENUMS.hair))?TC.Characters.ENUMS.hair:PE_HAIR_LIST;
var hairSel=h('select','rcpe-select',{id:'rcpe-hair'});
hairPool.forEach(function(hk){
var opt=h('option',null,{value:hk,text:labelOfEnum(hk)});
if(hk===form.look.hair)opt.selected=true;
hairSel.appendChild(opt);
});
hairSel.addEventListener('change',function(){form.look.hair=hairSel.value;sfx('ui_tap');refreshLookPreview();});
lookDdGrid.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label',{for:'rcpe-hair',text:'HAIRSTYLE'}),hairSel]));

var fhSel=h('select','rcpe-select',{id:'rcpe-facial'});
PE_FACIAL_LIST.forEach(function(fk){
var opt=h('option',null,{value:fk,text:labelOfEnum(fk)});
if(fk===form.look.facialHair)opt.selected=true;
fhSel.appendChild(opt);
});
fhSel.addEventListener('change',function(){form.look.facialHair=fhSel.value;sfx('ui_tap');refreshLookPreview();});
lookDdGrid.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label',{for:'rcpe-facial',text:'FACIAL HAIR / BEARD'}),fhSel]));

var brSel=h('select','rcpe-select',{id:'rcpe-brows'});
PE_BROW_LIST.forEach(function(bk){
var opt=h('option',null,{value:bk,text:labelOfEnum(bk)});
if(bk===form.look.brows)opt.selected=true;
brSel.appendChild(opt);
});
brSel.addEventListener('change',function(){form.look.brows=brSel.value;sfx('ui_tap');refreshLookPreview();});
lookDdGrid.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label',{for:'rcpe-brows',text:'EYEBROWS'}),brSel]));

var glSel=h('select','rcpe-select',{id:'rcpe-glasses'});
PE_GLASSES_LIST.forEach(function(gk){
var opt=h('option',null,{value:gk,text:labelOfEnum(gk,PE_GLASSES_LABELS)});
if(gk===form.look.glasses)opt.selected=true;
glSel.appendChild(opt);
});
glSel.addEventListener('change',function(){form.look.glasses=glSel.value;sfx('ui_tap');refreshLookPreview();});
lookDdGrid.appendChild(h('div','rcpe-field',null,[h('label','rcpe-label',{for:'rcpe-glasses',text:'GLASSES / SHADES'}),glSel]));

lookSec.appendChild(lookDdGrid);
body.appendChild(lookSec);
refreshLookPreview();

// Section 3: Ability Presets + 12 Ratings Sliders
var pBar=h('div','rcpe-presets',null,[h('span','rcpe-label',{text:'ABILITY PRESETS'})]);
var pBtns=h('div','rcpe-preset-btns');
Object.keys(PE_PRESETS).forEach(function(pk){
var pb=h('button','rcpe-pbtn',{type:'button'},PE_PRESETS[pk].label);
pb.addEventListener('click',function(){
form.ratings=calcPePreset(pk,form.role,form.bowlType!=='none',form.keeper);
sfx('ui_tap');render();
});
pBtns.appendChild(pb);
});
pBar.appendChild(pBtns);
body.appendChild(pBar);

function buildSliderGroup(title,groupKey,defs,muted){
var sec=h('section','rcpe-sgrp rcpe-sgrp--'+groupKey+(muted?' is-muted':''));
sec.appendChild(h('h3','rcpe-sgrp-h',{text:title}));
var list=h('div','rcpe-slist');
defs.forEach(function(d){
var val=clampRating(form.ratings[groupKey][d.k],60);
var valEl=h('span','rcpe-sval num',{text:String(val)});
var rng=h('input','rcpe-range',{
type:'range',min:'1',max:'99',step:'1',
value:String(val),
'aria-label':title+' '+d.l
});
rng.addEventListener('input',function(){
var nv=clampRating(rng.value,60);
form.ratings[groupKey][d.k]=nv;
valEl.textContent=String(nv);
refreshSummary();
});
list.appendChild(h('div','rcpe-srow',null,[
h('span','rcpe-sname',{text:d.l}),
rng,
valEl
]));
});
sec.appendChild(list);
return sec;
}

var sCols=h('div','rcpe-sgrid');
sCols.appendChild(buildSliderGroup('BATTING','bat',PE_BAT_STATS,false));
var rCol=h('div','rcpe-scol-r');
rCol.appendChild(buildSliderGroup('BOWLING','bowl',PE_BOWL_STATS,form.bowlType==='none'));
rCol.appendChild(buildSliderGroup('FIELDING','field',[{k:'catching',l:'Catching & Keeping'}],false));
sCols.appendChild(rCol);
body.appendChild(sCols);

// Footer actions
var leftActs=h('div','rcpe-foot-l');
if(isEditedDefault){
var rstB=h('button','rcpe-btn rcpe-btn--warn',{type:'button'},'RESET DEFAULT');
rstB.addEventListener('click',function(){
resetPlayerEdit(origId,origName);
sfx('ui_back');
toast(origName+' reset to default');
closePlayerEditor(false);
if(typeof opts.onSave==='function')opts.onSave({reset:true,name:origName});
});
leftActs.appendChild(rstB);
}else if(isCustomP){
var delB=h('button','rcpe-btn '+(delArmed?'rcpe-btn--danger':'rcpe-btn--warn'),{type:'button'},delArmed?'CONFIRM DELETE?':'DELETE PLAYER');
delB.addEventListener('click',function(){
if(!delArmed){
delArmed=true;
sfx('ui_tap');
render();
return;
}
deleteCustomPlayer(srcP.id);
sfx('ui_back');
toast(srcP.name+' deleted');
closePlayerEditor(false);
if(typeof opts.onSave==='function')opts.onSave({deleted:true,name:srcP.name});
});
leftActs.appendChild(delB);
}

var cancelB=h('button','rcpe-btn rcpe-btn--ghost',{type:'button'},'CANCEL');
cancelB.addEventListener('click',function(){sfx('ui_back');closePlayerEditor(false);});
var saveB=h('button','rcpe-btn rcpe-btn--go',{type:'button'},isAdd?'CREATE PLAYER':'SAVE PLAYER');
saveB.addEventListener('click',function(){
var nm=String(form.name||'').trim();
if(!nm){
errMsg='Enter a player name before saving.';
render();
var inp=body.querySelector('#rcpe-name');
if(inp)inp.focus();
return;
}
var payload={
name:nm,
short:upper(String(form.short||'').trim())||shortOf(nm),
shirtNo:form.shirtNo.trim(),
shirtName:String(form.shirtName||'').trim().toUpperCase().slice(0,14),
bat:form.bat,
arm:form.arm,
bowlType:form.bowlType,
keeper:form.keeper,
role:form.role,
look:normalizeLook(mergeLook(form.look,{height:cmToHeight(form.heightCm)})),
heightCm:form.heightCm,
ratings:form.ratings
};
var saved=null;
if(isAdd){
saved=addCustomPlayer(form.teamId,payload);
if(!saved){errMsg='Could not save player to storage.';render();return;}
toast(nm+' added to squad');
}else if(isCustomP){
saved=updateCustomPlayer(srcP.id,payload);
if(!saved){errMsg='Could not update custom player.';render();return;}
toast(nm+' updated');
}else{
saved=savePlayerEdit(origId,origName,payload);
if(!saved){errMsg='Could not save player edit.';render();return;}
toast(nm+' updated');
}
sfx('ui_confirm');
closePlayerEditor(false);
if(typeof opts.onSave==='function'){
var cb=opts.onSave;
window.setTimeout(function(){try{cb(saved);}catch(e){if(root.console)console.error(e);}},0);
}
});

var foot=h('footer','rcpe-foot',null,[
leftActs,
h('div','rcpe-foot-r',null,[cancelB,saveB])
]);

card.appendChild(head);
card.appendChild(body);
card.appendChild(foot);
}

render();
var host=document.getElementById('ui-root')||document.body;
host.appendChild(ov);
if(typeof root.requestAnimationFrame==='function'){
root.requestAnimationFrame(function(){ov.classList.add('is-in');});
}else{
ov.classList.add('is-in');
}
PE_OV=ov;
PE_KEY=function(ev){
if(ev&&ev.key==='Escape'){
ev.stopPropagation();
ev.preventDefault();
sfx('ui_back');
closePlayerEditor(false);
}
};
try{document.addEventListener('keydown',PE_KEY,true);}catch(e){}
return ov;
}

TC.SquadXI={
KEY:KEY,
PLAYER_KEY:PLAYER_KEY,
BOWL_STYLES:BOWL_STYLES,
bowlStyleMeta:bowlStyleMeta,
inferBowlCode:inferBowlCode,
buildPool:buildPool,
applyTeam:applyTeam,
applyCustomXI:applyCustomXI,
isCustom:isCustom,
resetTeam:resetTeam,
getSaved:getSaved,
defaultState:defaultState,
saveSelection:saveSelection,
autoBestXI:autoBestXI,
rawTeam:rawTeam,
normName:normName,
normKey:normKey,
openEditor:openEditor,
openPoolEditor:openPoolEditor,
openMatchXI:openMatchXI,
openPlayerEditor:openPlayerEditor,
closePlayerEditor:closePlayerEditor,
savePlayerEdit:savePlayerEdit,
resetPlayerEdit:resetPlayerEdit,
addCustomPlayer:addCustomPlayer,
updateCustomPlayer:updateCustomPlayer,
deleteCustomPlayer:deleteCustomPlayer,
getCustomPlayers:getCustomPlayers,
getPlayerEdits:getPlayerEdits,
isPlayerEdited:isPlayerEdited,
patchPlayerObj:patchPlayerObj,
buildBoard:buildBoard,
openHub:openHub,
close:closeOverlay,
batScore:batScore,
bowlScore:bowlScore,
roleCode:roleCode,
roleLabel:roleLabel
};
})(typeof window!=='undefined'?window:globalThis);
