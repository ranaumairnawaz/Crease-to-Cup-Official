






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.region.v1';


var TZ={'Asia/Kolkata':'IN','Asia/Calcutta':'IN','Asia/Karachi':'PK','Asia/Dhaka':'BD','Asia/Dacca':'BD',
'Asia/Colombo':'LK','Asia/Kabul':'AF'};
var COUNTRIES=['IN','PK','BD','LK','AF'];

var LANG={hi:'IN',mr:'IN',gu:'IN',ta:'IN',te:'IN',kn:'IN',ml:'IN',or:'IN',as:'IN',pa:'IN',kok:'IN',
ur:'PK',sd:'PK',bn:'BD',si:'LK',ps:'AF',prs:'AF'};
var NATION={IN:'IND',PK:'PAK',BD:'BAN',LK:'SRI',AF:'AFG'};

function lower(s){return String(s||'').toLowerCase();}

function fromTag(tag){
var p=lower(tag).replace(/_/g,'-').split('-');
if(!p[0])return null;
for(var i=1;i<p.length;i++){
var c=p[i].toUpperCase();
if(c.length===2)return COUNTRIES.indexOf(c)>=0?c:null;
}
return LANG[p[0]]||null;
}
function detect(env){
env=env||{};
var langs=env.languages&&env.languages.length?env.languages:[];
var hindi=false;
for(var i=0;i<langs.length;i++)if(/^hi\b/i.test(String(langs[i]||'')))hindi=true;
var tz=TZ[String(env.timeZone||'')];
if(tz)return{country:tz,via:'tz',hindi:hindi};
var c=langs.length?fromTag(langs[0]):null;
return{country:c,via:c?'lang':null,hindi:hindi};
}

function env(){
var tz=null,langs=[];
try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||null;}catch(e){tz=null;}
try{
var n=root.navigator;
if(n)langs=n.languages&&n.languages.length?[].slice.call(n.languages):n.language?[n.language]:[];
}catch(e2){langs=[];}
return{timeZone:tz,languages:langs};
}


function storage(){try{return root.localStorage||null;}catch(e){return null;}}
function readRec(){
var ls=storage();
if(!ls)return null;
try{var o=JSON.parse(ls.getItem(KEY)||'null');return o&&typeof o==='object'?o:null;}catch(e){return null;}
}
function writeRec(o){var ls=storage();if(!ls)return;try{ls.setItem(KEY,JSON.stringify(o));}catch(e){}}

function hadKeys(ls){
try{
for(var i=0;i<ls.length;i++){var k=ls.key(i);if(k&&k!==KEY&& /^tonk[.\-]/.test(k))return true;}
}catch(e){return true;}
return false;
}
var REC=null;
function settle(){
if(REC)return REC;
var ls=storage(),r=readRec();
if(!r){



var FS=TC.FreshStart,wiped=false;
try{wiped= !!(FS&&typeof FS.wipedNow==='function'&&FS.wipedNow());}catch(eF){wiped=false;}
r={v:1,fresh: !!ls&&(wiped|| !hadKeys(ls)),at:new Date().toISOString()};
if(ls)writeRec(r);
}
REC=r;
return r;
}
function param(){var p=TC.Params||{};return typeof p.region==='string'?p.region.toUpperCase():null;}
function fresh(){var q=param();if(q==='OFF')return false;if(q&&NATION[q])return true;return!!settle().fresh;}
var DET=null;
function code(){
var q=param();
if(q==='OFF')return null;
if(q&&NATION[q])return q;
if(!fresh())return null;
if(!DET)DET=detect(env());
return DET.country||null;
}
function nation(c){c=c===undefined?code():c;return c?NATION[String(c).toUpperCase()]||null:null;}
function nationOr(def){return nation()||def;}



var TONES={pale:'#F7DECE',porcelain:'#F3D7C2',fair:'#F1C9A5',rosy:'#EFC1A5',light:'#E9BC95',tan:'#E0AC80',
wheat:'#D49D71',olive:'#C68A5E',caramel:'#B47A50',chestnut:'#A0663F',brown:'#8D5A3B',umber:'#744629',
deep:'#5C3A26',ebony:'#472A1B'};
var HAIRS={dark:'#3B2A1E',black:'#1A1A1A',ginger:'#B5532A',blond:'#D8B26A',grey:'#9C9C9C',mid:'#5A3A22',
strawberry:'#C27543',sandy:'#8C6A44',pepper:'#6A6560',white:'#DAD6CF'};

var LOOKS={
IND:{skin:{light:0.3,tan:1,wheat:3,olive:3,caramel:3,chestnut:2.4,brown:2,umber:1,deep:0.5},
hair:{black:5,dark:4,mid:1}},
PAK:{skin:{fair:0.3,light:0.8,tan:2,wheat:3.5,olive:3,caramel:2.5,chestnut:1.5,brown:1,umber:0.3},
hair:{black:5,dark:4,mid:1.2}},
BAN:{skin:{tan:0.6,wheat:2,olive:2.5,caramel:3,chestnut:3,brown:2.5,umber:1,deep:0.4},
hair:{black:6,dark:3,mid:0.6}},
SRI:{skin:{tan:0.4,wheat:1.5,olive:2,caramel:3,chestnut:3,brown:3,umber:1.5,deep:0.6},
hair:{black:6,dark:3,mid:0.6}},
AFG:{skin:{rosy:0.3,fair:0.8,light:1.5,tan:2.5,wheat:3,olive:2.5,caramel:1.5,chestnut:0.6,brown:0.3},
hair:{black:4,dark:4,mid:1.5,sandy:0.2}}
};
function byHex(w,names){var o={};for(var k in w)if(Object.prototype.hasOwnProperty.call(w,k)&&names[k])o[names[k]]=w[k];return o;}
function looks(n){
var L=LOOKS[String(n||'').toUpperCase()];
return L?{skin:byHex(L.skin,TONES),hair:byHex(L.hair,HAIRS)}:null;
}
function regionLooks(){return looks(nation());}


function fallbackLook(n){
var L=LOOKS[String(n===undefined?nation()||'':n||'').toUpperCase()];
if(!L)return null;
function top(w,names){var b=null;for(var k in w)if(Object.prototype.hasOwnProperty.call(w,k)&&(!b||w[k]>w[b]))b=k;return b?names[b]:null;}
return{skin:top(L.skin,TONES),hairColor:top(L.hair,HAIRS)};
}



var CROWD={
IND:{uni:['#D6A277','#A86F4C','#5E3B26'],painted:['#D6A277','#BC8559','#A86F4C','#6B4431'],
hair:['#1C1612','#3B2A1E'],paintedHair:['#1A1A1E','#2A1C14','#2A1C14','#1A1A1E','#3A2A1E','#4A3424']},
PAK:{uni:['#DBA67A','#B47A50','#6B4431'],painted:['#DBA67A','#C68A5E','#A86F4C','#7A4E33'],
hair:['#1C1612','#3B2A1E'],paintedHair:['#1A1A1E','#2A1C14','#2A1C14','#1A1A1E','#3A2A1E','#4A3424']},
BAN:{uni:['#C99061','#9A6340','#553522'],painted:['#C68A5E','#A86F4C','#8D5A3B','#5E3B26'],
hair:['#18130F','#2E2118'],paintedHair:['#1A1A1E','#1A1A1E','#2A1C14','#1A1A1E','#2A1C14','#3A2A1E']},
SRI:{uni:['#C48B5C','#94603D','#4F3120'],painted:['#C68A5E','#A0663F','#8D5A3B','#5C3A26'],
hair:['#18130F','#2E2118'],paintedHair:['#1A1A1E','#1A1A1E','#2A1C14','#1A1A1E','#2A1C14','#3A2A1E']},
AFG:{uni:['#E2B088','#B98158','#6B4431'],painted:['#E9BC95','#D49D71','#B47A50','#7A4E33'],
hair:['#1C1612','#4A3424'],paintedHair:['#1A1A1E','#2A1C14','#2A1C14','#3A2A1E','#4A3424','#6B4A2E']}
};
function crowd(n){
var c=CROWD[String(n||'').toUpperCase()];
return c?{uni:c.uni.slice(),painted:c.painted.slice(),hair:c.hair.slice(),paintedHair:c.paintedHair.slice()}:null;
}



var SIDES={
IN:{team:'IND',opponent:'SRI',venue:'megabowl'},
PK:{team:'PAK',opponent:'SRI',venue:'patang'},
BD:{team:'BAN',opponent:'SRI',venue:'megabowl'},
LK:{team:'SRI',opponent:'BAN',venue:'fort'},
AF:{team:'AFG',opponent:'SRI',venue:'patang'}
};
function sideOf(v){
if(!v)return null;
if(Object.prototype.toString.call(v)==='[object Array]')return{team:v[0],opponent:v[1],venue:v[2]||null};
return typeof v==='object'?{team:v.team,opponent:v.opponent,venue:v.venue||null}:null;
}
function teamOk(id){
var D=TC.Data;
if(typeof id!=='string'|| !id)return false;
try{return D&&typeof D.hasTeam==='function'? !!D.hasTeam(id):true;}catch(e){return false;}
}
function defaultSides(c){
c=c===undefined?code():c;
if(!c|| !NATION[c])return null;
var D=TC.Data,x=D&&D.REGION_SIDES?sideOf(D.REGION_SIDES[c]):null,base=sideOf(TC.Region.SIDES[c]);
var s=x&&teamOk(x.team)?x:base;
if(!s|| !teamOk(s.team))return null;
var opp=teamOk(s.opponent)&&s.opponent!==s.team?s.opponent:(base&&teamOk(base.opponent)&&base.opponent!==s.team?base.opponent:null);
return{team:s.team,opponent:opp,venue:s.venue||(base&&base.venue)||null};
}
function opponentFor(team){
var s=defaultSides();
return s&&s.team===team&&s.opponent?s.opponent:null;
}


function langDue(){
var p=TC.Params||{};
if(p.langcard==='0')return false;
var L=TC.Lang;
if(!L||typeof L.code!=='function'||L.code()!=='en')return false;
if(typeof L.choices==='function'&& !L.choices().some(function(c){return c.id==='hi';}))return false;
if(p.langcard==='1')return true;
if(p.lang==='en'||p.lang==='hi')return false;
if(!fresh()||settle().lang)return false;
var d=DET||(DET=detect(env()));
return code()==='IN'|| !!d.hindi;
}
function langPicked(c){
var r=settle();
r.lang=c==='hi'?'hi':'en';
writeRec(r);
}


function el(tag,cls,text){
var e=root.document.createElement(tag);
if(cls)e.className=cls;
if(text)e.textContent=text;
return e;
}
var CARD=null;
function langCard(then){
var doc=root.document;
if(!doc||CARD|| !langDue())return false;
var ui=doc.getElementById('ui-root')||doc.body;
var layer=el('div','tc-bc tc-bc-top');
var wrap=el('div','bc-ftue is-offer is-lang');
wrap.setAttribute('role','dialog');
wrap.setAttribute('aria-label','Language: English or Hindi');
wrap.setAttribute('translate','no');
var card=el('div','ft-card'),kick=el('div','ft-kick'),body=el('div','ft-body');
var ks=el('span',null,'LANGUAGE · '),kh=el('span',null,'\u092d\u093e\u0937\u093e');
kh.style.letterSpacing='0';
kh.style.display='inline';
ks.appendChild(kh);
kick.appendChild(ks);
body.appendChild(el('b','ft-title','ENGLISH / \u0939\u093f\u0928\u094d\u0926\u0940'));
function choice(id,big,small,cls){
var b=el('button','ft-choice '+cls);
b.type='button';
b.setAttribute('data-fid','lang-'+id);
b.setAttribute('lang',id);
var t=el('span','ft-ch-t');
t.appendChild(el('b',null,big));
t.appendChild(el('small',null,small));
b.appendChild(t);
b.addEventListener('click',function(ev){ev.stopPropagation();pick(id);});
return b;
}
body.appendChild(choice('en','ENGLISH','Play in English','ft-choice--mgr'));
body.appendChild(choice('hi','\u0939\u093f\u0928\u094d\u0926\u0940','\u0939\u093f\u0928\u094d\u0926\u0940 \u092e\u0947\u0902 \u0916\u0947\u0932\u0947\u0902','ft-choice--quick'));
var note=el('p','ft-text','Settings can change it later.');
note.appendChild(el('br'));
note.appendChild(doc.createTextNode('\u0907\u0938\u0947 \u092c\u093e\u0926 \u092e\u0947\u0902 \u0938\u0947\u091f\u093f\u0902\u0917\u094d\u0938 \u0938\u0947 \u092c\u0926\u0932 \u0938\u0915\u0924\u0947 \u0939\u0948\u0902\u0964'));
body.appendChild(note);
card.appendChild(kick);card.appendChild(body);wrap.appendChild(card);layer.appendChild(wrap);
var done=false;
function close(){CARD=null;if(layer.parentNode)layer.parentNode.removeChild(layer);}
function pick(id){
if(done)return;
done=true;
try{if(TC.Audio&&TC.Audio.sfx)TC.Audio.sfx('ui_confirm',{volume:0.7});}catch(e){}
langPicked(id);
if(id==='hi'&&TC.Lang&&typeof TC.Lang.set==='function'&&TC.Lang.set('hi')){
if(note)note.textContent='\u0939\u093f\u0928\u094d\u0926\u0940 \u092e\u0947\u0902 \u092b\u093f\u0930 \u0938\u0947 \u0936\u0941\u0930\u0942 \u0939\u094b \u0930\u0939\u093e \u0939\u0948\u2026';
setTimeout(function(){try{root.location.reload();}catch(e){close();}},450);
return;
}
close();
try{if(typeof then==='function')then();}catch(e2){}
}

wrap.addEventListener('click',function(ev){if(!card.contains(ev.target))pick('en');});
ui.appendChild(layer);
CARD=layer;
return true;
}


if(root.document)settle();

TC.Region={
KEY:KEY,TZ:TZ,COUNTRIES:COUNTRIES.slice(),NATIONS:NATION,TONES:TONES,HAIRS:HAIRS,SIDES:SIDES,
detect:detect,env:env,fresh:fresh,code:code,nation:nation,nationOr:nationOr,
looks:looks,regionLooks:regionLooks,fallbackLook:fallbackLook,crowd:crowd,
defaultSides:defaultSides,opponentFor:opponentFor,
langDue:langDue,langPicked:langPicked,langCard:langCard,
isOpen:function(){return!!CARD;},
_reset:function(){REC=null;DET=null;},
_setEnv:function(e){DET=detect(e);}
};
})(typeof window!=='undefined'?window:globalThis);
