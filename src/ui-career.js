




































(function(TC){
'use strict';

var CUI={};
var U=TC.Util||{};
var hasOwn=Object.prototype.hasOwnProperty;


function now(){return U.now?U.now():Date.now();}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function isNum(v){return typeof v==='number'&&isFinite(v);}
function num(v,d){return isNum(v)?v:(d===undefined?0:d);}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function fmtInt(n){
n=Math.round(num(n));
var s=String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');
return(n<0?'\u2212':'')+s;
}
function pct(f){return Math.round(f*1000)/10+'%';}
function plural(n,one,many){return n===1?one:(many||one+(/[A-Z]/.test(one)&&one===one.toUpperCase()?'S':'s'));}
function hashStr(s){
s=String(s||'');
if(U.hashString)return U.hashString(s);
var hh=2166136261>>>0;
for(var i=0;i<s.length;i++){hh^=s.charCodeAt(i);hh=Math.imul(hh,16777619);}
return hh>>>0;
}
function rngFrom(seed){
if(U.makeRng)return U.makeRng(seed);
var a=seed>>>0;
var r=function(){a=(a*1664525+1013904223)>>>0;return a/4294967296;};
r.pick=function(arr){return arr[Math.floor(r()*arr.length)];};
return r;
}
function pad2(n){return(n<10?'0':'')+n;}
function todayStr(d){

if(!d&&TC.Career&&typeof TC.Career.dateStr==='function'){try{return TC.Career.dateStr();}catch(e){}}
d=d||new Date();
return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
}
function prettyDate(ds){
var p=String(ds||todayStr()).split('-');
var d=new Date(Number(p[0]),Number(p[1])-1,Number(p[2]));
if(isNaN(d.getTime()))return upper(ds);
var days=['SUN','MON','TUE','WED','THU','FRI','SAT'];
var mons=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
return days[d.getDay()]+' '+d.getDate()+' '+mons[d.getMonth()];
}
function clone(o){try{return JSON.parse(JSON.stringify(o));}catch(e){return o;}}
function safeColor(c,fallback){return(typeof c==='string'&& /^#[0-9a-f]{3,8}$/i.test(c))?c:fallback;}
function shade(hex,f){
hex=safeColor(hex,'#3B2A1E');
if(hex.length===4)hex='#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];
var n=parseInt(hex.slice(1,7),16);
var r=Math.round(((n>>16)&255)*f),g=Math.round(((n>>8)&255)*f),b=Math.round((n&255)*f);
return'#'+((1<<24)|(clamp(r,0,255)<<16)|(clamp(g,0,255)<<8)|clamp(b,0,255)).toString(16).slice(1);
}

function reducedMotion(){
try{if(TC.UI&&typeof TC.UI.reducedMotion==='function')return!!TC.UI.reducedMotion();}catch(e){}
try{return!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}
catch(e){return false;}
}

function fx(){return TC.UI&&TC.UI.fx?TC.UI.fx:null;}
function sfx(name,opts){
try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name,opts);}catch(e){}
}

function sfxAlt(name,fallback,opts){
try{
var A=TC.Audio;
if(!A|| !A.play)return;
if(typeof A.has==='function'&& !A.has(name)){if(fallback)A.play(fallback,opts);return;}
A.play(name,opts);
}catch(e){}
}

function vibrate(p){
try{
var In=TC.Input;
if(In&&typeof In.getHaptics==='function'&& !In.getHaptics())return;
var N=TC.Native;
if(N&&typeof N.vibrate==='function'){
var ua=navigator.userActivation;
if(N.platform!=='android'&&ua&& !ua.hasBeenActive)return;
N.vibrate(p);
return;
}
if(In&&In.vibrate)In.vibrate(p);
}catch(e){}
}
function warn(msg,e){if(window.console)console.warn('[TC.CareerUI] '+msg,e||'');}
function later(fn,ms){return setTimeout(fn,ms);}
function raf(fn){return(window.requestAnimationFrame||function(f){return setTimeout(f,16);})(fn);}
function caf(id){(window.cancelAnimationFrame||clearTimeout)(id);}


function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs&&(Array.isArray(attrs)||attrs.nodeType)&&kids===undefined){kids=attrs;attrs=null;}
if(attrs){
for(var k in attrs){
if(!hasOwn.call(attrs,k))continue;
var v=attrs[k];
if(v===null||v===undefined||v===false)continue;
if(k==='text')el.textContent=v;
else if(k==='html')el.innerHTML=v;
else if(k==='style'){for(var sk in v)if(hasOwn.call(v,sk))el.style.setProperty(sk,v[sk]);}
else el.setAttribute(k,v===true?'':String(v));
}
}
if(kids!==undefined&&kids!==null)append(el,kids);
return el;
}
function append(el,kids){
if(!Array.isArray(kids))kids=[kids];
for(var i=0;i<kids.length;i++){
var k=kids[i];
if(k===null||k===undefined||k===false)continue;
if(Array.isArray(k)){append(el,k);continue;}
el.appendChild(typeof k==='string'||typeof k==='number'?document.createTextNode(String(k)):k);
}
return el;
}
function setText(el,txt){
if(!el)return;
txt=txt===null||txt===undefined?'':String(txt);
if(el.textContent!==txt)el.textContent=txt;
}
function toggle(el,cls,on){if(el)el.classList[on?'add':'remove'](cls);}
function restartAnim(el,cls){
if(!el)return;
el.classList.remove(cls);
void el.offsetWidth;
el.classList.add(cls);
}
function removeEl(el){if(el&&el.parentNode)el.parentNode.removeChild(el);}


function svg(inner,vb){return'<svg viewBox="'+(vb||'0 0 24 24')+'" aria-hidden="true" focusable="false">'+inner+'</svg>';}
var STAR_PATH='M12 1.6l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.6 5.7 21l1.3-7.1L1.8 9l7.1-.9z';
var SK=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
var BAT_G='<rect x="10.2" y="1.4" width="3.6" height="13.6" rx="1.6"/><rect x="11.2" y="14.6" width="1.6" height="7.6" rx=".8"/>';
var I={
star:svg('<path d="'+STAR_PATH+'"/>'),
back:svg('<path d="M15 4.5L7.5 12l7.5 7.5"'+SK+' stroke-width="3.2"/>'),
next:svg('<path d="M9 4.5l7.5 7.5L9 19.5"'+SK+' stroke-width="3.2"/>'),
check:svg('<path d="M4.5 12.5l5 5 10-11"'+SK+' stroke-width="3.4"/>'),
cross:svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"'+SK+' stroke-width="3.2"/>'),
plus:svg('<path d="M12 5v14M5 12h14"'+SK+' stroke-width="3.4"/>'),
play:svg('<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
home:svg('<path d="M3.5 11.5L12 4l8.5 7.5M6 10v10h4.5v-5.5h3V20H18V10"'+SK+' stroke-width="2.4"/>'),
restart:svg('<path d="M19.5 12a7.5 7.5 0 11-2.4-5.5"'+SK+' stroke-width="2.6"/><path d="M19.8 3.5v4.8H15"'+SK+' stroke-width="2.6"/>'),
lock:svg('<rect x="4.8" y="10.2" width="14.4" height="10.8" rx="2.2"/><path d="M8.2 10.4V7.8a3.8 3.8 0 017.6 0v2.6"'+SK+' stroke-width="2.5"/>'),
flame:svg('<path d="M12.3 2.2c.6 2.9-1.2 4.5-2.7 6.2C8 10.2 6.2 12.3 6.2 15.2c0 3.5 2.6 6.4 5.8 6.4s5.8-2.7 5.8-6.2c0-2.3-1-4.1-2.2-5.5-.3 1.4-1 2.5-2 3 .4-3.8-.2-7.8-1.3-10.7z"/><path class="ic-flame-core" d="M12 21.4c-1.8 0-3-1.4-3-3.1 0-1.9 1.4-3 2.4-4.3.2 1.2.9 1.9 1.7 2.2.2-.8.5-1.5 1-2 .6.9 1 1.9 1 3 0 2.4-1.3 4.2-3.1 4.2z"/>'),
trophy:svg('<path d="M6.5 3h11v5.2a5.5 5.5 0 01-11 0z"/><path d="M6.6 5H3.6v1.6a3.6 3.6 0 003.6 3.6M17.4 5h3v1.6a3.6 3.6 0 01-3.6 3.6"'+SK+' stroke-width="1.9"/><path d="M10.7 13.4h2.6v3.4h-2.6zM7.5 17h9v3.8h-9z"/>'),
bag:svg('<path d="M8.4 7.6V5.8A1.8 1.8 0 0110.2 4h3.6a1.8 1.8 0 011.8 1.8v1.8"'+SK+' stroke-width="2"/><path d="M5.5 7.5h13a3 3 0 013 3v7.5a2.5 2.5 0 01-2.5 2.5H5a2.5 2.5 0 01-2.5-2.5v-7.5a3 3 0 013-3z"/><path d="M2.8 12.8h18.4" stroke="#0E1210" stroke-opacity=".45" stroke-width="1.6"/>'),
shirt:svg('<path d="M8.2 3.2L3 5.8l1.9 5.1 2.6-1v10.6h9V9.9l2.6 1L21 5.8l-5.2-2.6c-.6 1.6-2 2.6-3.8 2.6s-3.2-1-3.8-2.6z"/>'),
list:svg('<rect x="4.5" y="3.8" width="15" height="17.4" rx="2.2"'+SK+' stroke-width="2.2"/><path d="M9 2.6h6v3.2H9z"/><path d="M7.8 10.2l1.4 1.4 2.4-2.6M7.8 15.6l1.4 1.4 2.4-2.6"'+SK+' stroke-width="1.9"/><path d="M13.6 10.4h3.2M13.6 15.8h3.2"'+SK+' stroke-width="2"/>'),
medal:svg('<path d="M6.8 2.4h3.6l1.6 4.4 1.6-4.4h3.6L14 9.8h-4z"/><circle cx="12" cy="15.2" r="6.3"/><path d="M12 11.6l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" fill="#0E1210" fill-opacity=".38"/>'),
stopwatch:svg('<circle cx="12" cy="13.6" r="7.6"'+SK+' stroke-width="2.3"/><path d="M9.8 2.8h4.4M12 3v2.8M18.4 6.8l1.5-1.5"'+SK+' stroke-width="2.2"/><path d="M12 13.6V9.4"'+SK+' stroke-width="2.4"/><circle cx="12" cy="13.6" r="1.6"/>'),
bolt:svg('<path d="M13.5 2L5 13.5h6l-1.5 8.5L19 10h-6z"/>'),
target:svg('<circle cx="12" cy="12" r="9"'+SK+' stroke-width="2.2"/><circle cx="12" cy="12" r="5"'+SK+' stroke-width="2.2"/><circle cx="12" cy="12" r="1.8"/>'),
shield:svg('<path d="M12 2.6l7.6 3v5.6c0 5-3.3 8.6-7.6 10.2-4.3-1.6-7.6-5.2-7.6-10.2V5.6z"/><path d="M8.4 12.2l2.5 2.5 4.8-5" fill="none" stroke="#0E1210" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'),
six:svg('<circle cx="15.4" cy="8.6" r="5.2"/><path d="M12.6 4.9c1.7 1.8 2.3 4.4 1.7 7M18.2 5c-1.7 1.8-2.2 4.4-1.6 7" fill="none" stroke="#0E1210" stroke-opacity=".4" stroke-width="1.2"/><path d="M3.2 20.8l6.2-6.2M2.8 15.6l4.2-4.2M8.4 21.2l4.2-4.2"'+SK+' stroke-width="2.2"/>'),
pulse:svg('<path d="M2.5 12.5h4l2-5 3.6 11 2.8-8 1.6 2h5"'+SK+' stroke-width="2.4"/>'),
rival:svg('<g transform="rotate(-38 12 12)">'+BAT_G+'</g><g transform="rotate(38 12 12)">'+BAT_G+'</g>'),
dice:svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4"'+SK+' stroke-width="2.2"/><circle cx="8.3" cy="8.3" r="1.7"/><circle cx="15.7" cy="8.3" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="8.3" cy="15.7" r="1.7"/><circle cx="15.7" cy="15.7" r="1.7"/>'),
pencil:svg('<path d="M4 20l1-4.6L15.6 4.8a2 2 0 012.8 0l.8.8a2 2 0 010 2.8L8.6 19z"/><path d="M13.8 6.6l3.6 3.6" stroke="#0E1210" stroke-opacity=".5" stroke-width="1.6"/>'),
gift:svg('<rect x="3.5" y="9" width="17" height="4" rx="1"/><rect x="5" y="13" width="14" height="8" rx="1"/><path d="M12 9v12" stroke="#0E1210" stroke-opacity=".4" stroke-width="2"/><path d="M12 8.8C10.6 5 7 4.4 7 6.6c0 1.6 2.6 2.2 5 2.2zm0 0c1.4-3.8 5-4.4 5-2.2 0 1.6-2.6 2.2-5 2.2z"'+SK+' stroke-width="1.8"/>'),
map:svg('<path d="M3 6.2l5.4-2.4 7.2 2.4L21 3.8v14l-5.4 2.4-7.2-2.4L3 20.2z"'+SK+' stroke-width="2"/><path d="M8.4 3.8v14M15.6 6.2v14"'+SK+' stroke-width="2"/>'),
table:svg('<rect x="3.5" y="4" width="17" height="16" rx="2"'+SK+' stroke-width="2.2"/><path d="M3.5 9h17M3.5 14.5h17M9 9v11"'+SK+' stroke-width="2"/>'),
calendar:svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"'+SK+' stroke-width="2.2"/><path d="M3.5 10h17"'+SK+' stroke-width="2.2"/><path d="M8 3v4M16 3v4"'+SK+' stroke-width="2.4"/><rect x="7" y="13" width="3.4" height="3.4" rx=".6"/>'),
sparkle:svg('<path d="M12 1.5l2.3 7.2 7.2 2.3-7.2 2.3L12 20.5l-2.3-7.2L2.5 11l7.2-2.3z"/>'),
day:svg('<circle cx="12" cy="12" r="4.4"/><path d="M12 2.2v2.6M12 19.2v2.6M2.2 12h2.6M19.2 12h2.6M5 5l1.8 1.8M17.2 17.2L19 19M5 19l1.8-1.8M17.2 6.8L19 5"'+SK+' stroke-width="2"/>'),
night:svg('<path d="M15.5 3.2a8.8 8.8 0 105.3 13.9A7.4 7.4 0 0115.5 3.2z"/>'),
dusk:svg('<path d="M5.5 16a6.5 6.5 0 0113 0z"/><path d="M2 19h20M12 4v3M4.4 8.4l2 1.8M19.6 8.4l-2 1.8"'+SK+' stroke-width="2"/>'),
points:svg('<path d="M5 13.5l7-6.5 7 6.5M5 19l7-6.5 7 6.5"'+SK+' stroke-width="2.8"/>'),
info:svg('<circle cx="12" cy="12" r="9.5"'+SK+' stroke-width="2.2"/><path d="M12 11v6"'+SK+' stroke-width="2.6"/><circle cx="12" cy="7.4" r="1.5"/>'),

bat:svg('<g transform="rotate(35 12 12)">'+BAT_G+'</g>'),
helmet:svg('<path d="M3.5 14.5a8.5 8.5 0 0117 0v1.2H3.5z"/><path d="M5 17.6h14M7.2 20.2h9.6M12 15.7v5"'+SK+' stroke-width="1.8"/>'),
cap:svg('<path d="M4 15.5a8 8 0 0116 0z"/><path d="M12 15.5h9.5a1 1 0 01-.4 1.5c-2.8 1-6 1.3-9.1 1z"/><circle cx="12" cy="7.3" r="1.1"/>'),
beanie:svg('<path d="M4.5 15a7.5 7.5 0 0115 0z"/><rect x="3.8" y="14.6" width="16.4" height="4.2" rx="1.4"/><circle cx="12" cy="5" r="1.9"/>'),
sunhat:svg('<path d="M7 13.5c0-4.4 2.2-7 5-7s5 2.6 5 7z"/><ellipse cx="12" cy="14.4" rx="10" ry="2.8"/>'),
cone:svg('<path d="M10 3h4l4.6 15H5.4z"/><path d="M8.3 9h7.4M6.9 13.6h10.2" stroke="#F4ECD8" stroke-width="2"/><rect x="3" y="18" width="18" height="3" rx="1"/>'),
glasses:svg('<rect x="2.5" y="9" width="8" height="6.4" rx="1.6"'+SK+' stroke-width="2.2"/><rect x="13.5" y="9" width="8" height="6.4" rx="1.6"'+SK+' stroke-width="2.2"/><path d="M10.5 11.4c1-.9 2-.9 3 0"'+SK+' stroke-width="2"/>'),
comb:svg('<rect x="3" y="6" width="18" height="4.4" rx="1.4"/><path d="M5 10.4v7M8 10.4v7M11 10.4v7M14 10.4v7M17 10.4v7M19.8 10.4v5"'+SK+' stroke-width="1.7"/>'),
drop:svg('<path d="M12 2.8c3 4.4 6.2 7.8 6.2 11.6a6.2 6.2 0 01-12.4 0c0-3.8 3.2-7.2 6.2-11.6z"/>'),
mustache:svg('<path d="M12 11.2c1.4-2.2 4.2-2.6 5.6-1.2 1.2 1.2 2.4 1.6 4 .8-.6 3.2-3.8 4.6-6.4 3.8-1.4-.4-2.4-1.2-3.2-2-.8.8-1.8 1.6-3.2 2-2.6.8-5.8-.6-6.4-3.8 1.6.8 2.8.4 4-.8 1.4-1.4 4.2-1 5.6 1.2z"/>'),
comet:svg('<circle cx="17" cy="7" r="4"/><path d="M14 10L3 21M12.4 7.8L4.2 16M16.2 11.6L8 19.8"'+SK+' stroke-width="2.2" opacity=".7"/>'),
party:svg('<path d="M4 20l4.8-12.6 7.8 7.8z"/><path d="M13 3.5l.8 2.2M19.5 6.2l-2 1.2M20.5 11.2l-2.2-.4M16.5 2.8l-.6 2.3"'+SK+' stroke-width="2"/><circle cx="18.6" cy="15.6" r="1.3"/><circle cx="9.6" cy="3.6" r="1.1"/>'),

timing:svg('<path d="M8.3 3.2h7.4l3.4 17.2H4.9z"'+SK+' stroke-width="2.2"/><path d="M12 16.4l4.6-9.2"'+SK+' stroke-width="2.4"/><circle cx="12" cy="16.4" r="1.8"/>'),
power:svg('<path d="M13.2 1.8L4.6 13.4h6.2l-1.6 8.8 9.6-12.4h-6.3z"/>'),
placement:svg('<circle cx="12" cy="12" r="7.5"'+SK+' stroke-width="2.2"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"'+SK+' stroke-width="2.2"/><circle cx="12" cy="12" r="2"/>'),
nerve:svg('<path d="M12 20.6s-8.2-5-8.2-11A4.6 4.6 0 0112 6.8a4.6 4.6 0 018.2 2.8c0 6-8.2 11-8.2 11z"/><path d="M6.2 12h3l1.3-2.4 2 4.6 1.4-2.2h4" fill="none" stroke="#0E1210" stroke-opacity=".5" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>'),
running:svg('<path d="M4 16.5c0-1.6.6-3.2 1.6-4.5l1.8-2.6c.4-.6 1.2-.8 1.8-.4l1.4.9c.6.4 1.4.3 1.9-.2l.9-.9 3.2 3.4c.8.8 1.8 1.3 3 1.4 1.4.2 2.4 1.3 2.4 2.7v1.2H4z"/><path d="M4 19.6h17M1.5 9.5h3M1 12.8h2"'+SK+' stroke-width="1.9"/>')
};
I.crown=svg('<path d="M3 8.5l4.6 3.8L12 5l4.4 7.3L21 8.5l-2 10.5H5z"/><path d="M5 19h14v2.2H5z"/><circle cx="3" cy="7.6" r="1.6"/><circle cx="12" cy="4" r="1.6"/><circle cx="21" cy="7.6" r="1.6"/>');
I.eyes=svg('<circle cx="7.4" cy="12.5" r="5.2" fill="#FBFAF4" stroke="currentColor" stroke-width="1.8"/><circle cx="16.6" cy="12.5" r="5.2" fill="#FBFAF4" stroke="currentColor" stroke-width="1.8"/><path d="M2.2 11.6a5.2 5.2 0 0110.4 0zM11.4 11.6a5.2 5.2 0 0110.4 0z"/><circle cx="8.2" cy="14.2" r="1.2" fill="#0E1210"/><circle cx="15.8" cy="14.2" r="1.2" fill="#0E1210"/>');
I.whistle=svg('<path d="M2.6 12.2a5.6 5.6 0 1011.2 0v-.7h7.6V7.6H9.4a5.6 5.6 0 00-6.8 4.6z"/><circle cx="8.2" cy="12.2" r="2.1" fill="#0E1210" fill-opacity=".42"/><path d="M13.4 7.6V5"'+SK+' stroke-width="2.2"/>');
I.four=svg('<rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M13.6 6H11L6.8 13.8v2.2h6.4V19h2.6v-3h1.7v-2.3h-1.7zm-.4 7.7H9.5l3.7-6.7z"/>');
I.grass=svg('<path d="M2 21h20v1.5H2z"/><path d="M4 21c0-5 1-9 3-12-1 4-.6 8 .4 12zM9 21c0-6 1.4-11 4-15-1.5 5-1.2 10 0 15zM14.5 21c.2-4.6 1.6-8.4 4.5-11-1.6 3.6-2 7.2-1.6 11z"/>');
I.hook=svg('<path d="M5.5 19C7 11 12 6.4 18.6 6"'+SK+' stroke-width="2.6"/><path d="M15.4 2.8L19.6 6l-3.4 4.2"'+SK+' stroke-width="2.6"/><circle cx="5" cy="19.4" r="2.5"/>');

I.focus=svg('<path d="M3 8.5V4.8A1.8 1.8 0 014.8 3h3.7M15.5 3h3.7A1.8 1.8 0 0121 4.8v3.7M21 15.5v3.7a1.8 1.8 0 01-1.8 1.8h-3.7M8.5 21H4.8A1.8 1.8 0 013 19.2v-3.7"'+SK+' stroke-width="2.4"/><circle cx="12" cy="12" r="4.6"'+SK+' stroke-width="2.2"/><circle cx="12" cy="12" r="1.7"/>');
I.cup=I.trophy;I.fist=I.power;I.clock=I.stopwatch;I.up=I.points;I.heart=I.nerve;I.shoe=I.running;
I.chase=I.target;I.survive=I.shield;I.sixes=I.six;I.thriller=I.pulse;I.final=I.trophy;
I.headwear=I.cap;I.hair=I.comb;I.hairColor=I.drop;I.facialHair=I.mustache;I.trail=I.comet;I.celebration=I.party;
I.challenge=I.list;I.achievement=I.medal;I.trial=I.stopwatch;I.quick=I.bolt;I.locker=I.shirt;I.reroll=I.restart;

I.undo=svg('<path d="M9 5.5L4.5 10 9 14.5"'+SK+' stroke-width="2.8"/><path d="M5 10h9.2a5.3 5.3 0 010 10.6H11"'+SK+' stroke-width="2.8"/>');
I.zoom=svg('<circle cx="10.4" cy="10.4" r="6.6"'+SK+' stroke-width="2.6"/><path d="M15.4 15.4l5.2 5.2"'+SK+' stroke-width="3"/>');
I.turn=svg('<path d="M4 12.5c0 2.6 3.6 4.6 8 4.6s8-2 8-4.6-3.6-4.6-8-4.6"'+SK+' stroke-width="2.4"/><path d="M14.6 18.8L12 17.1l2-2.4"'+SK+' stroke-width="2.4"/>');

var COIN_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.3" fill="#C98E14" stroke="#0E1210" stroke-width="1.6"/>'+
'<circle cx="12" cy="11.1" r="8.5" fill="#F2C230"/><circle cx="12" cy="11.1" r="6.2" fill="none" stroke="#C98E14" stroke-width="1.3"/>'+
'<path d="M8.7 7.8h6.6V10h-2.2v5.6h-2.2V10H8.7z" fill="#9C6406"/></svg>';
var BALL_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="#B81E2A" stroke="#0E1210" stroke-width="1.6"/><path d="M8.2 3.2c2.6 5.4 2.6 12.2 0 17.6M15.8 3.2c-2.6 5.4-2.6 12.2 0 17.6" fill="none" stroke="#F4ECD8" stroke-width="1.3" stroke-dasharray="1.6 1.4"/></svg>';

function icon(name,cls){
var markup=name==='coin'?COIN_SVG:name==='ball'?BALL_SVG:(I[name]||I.star);
return h('span','ic cui-ic '+(cls||''),{html:markup,'aria-hidden':'true'});
}
function coinIcon(cls){return h('span','ic cui-coin '+(cls||''),{html:COIN_SVG,'aria-hidden':'true'});}
function starIcon(cls){return h('span','ic cui-star '+(cls||''),{html:I.star,'aria-hidden':'true'});}
function coinAmount(n,cls){
return h('span','cui-amt '+(cls||''),null,[coinIcon(),h('b','num',{text:fmtInt(n)})]);
}


var DEFAULT_LOOK={
skin:'#F1C9A5',hair:'sidepart',hairColor:'#3B2A1E',brows:'thick',headShape:'round',
eyes:{size:1,lid:0.45,pupil:0.27,bloodshot:0,bags:0.3},
facialHair:'none',glasses:'none',headwear:'none',mouth:'flat'
};
function normLook(a){
a=a||{};
var out={},k;
for(k in DEFAULT_LOOK)out[k]=DEFAULT_LOOK[k];
for(k in a)if(hasOwn.call(a,k)&&a[k]!==undefined&&a[k]!==null&&k!=='eyes')out[k]=a[k];
out.eyes={};
for(k in DEFAULT_LOOK.eyes)out.eyes[k]=DEFAULT_LOOK.eyes[k];
if(a.eyes)for(k in a.eyes)if(hasOwn.call(a.eyes,k)&&isNum(a.eyes[k]))out.eyes[k]=a.eyes[k];
out.skin=safeColor(out.skin,DEFAULT_LOOK.skin);
out.hairColor=safeColor(out.hairColor,DEFAULT_LOOK.hairColor);
out.browColor=safeColor(a.browColor,shade(out.hairColor,0.68));
return out;
}


function portraitSVG(appearance,opts){
opts=opts||{};
var a=normLook(appearance);
var skin=a.skin,hc=a.hairColor,bc=a.browColor,e=a.eyes;
var bg=opts.bg==='none'?null:safeColor(opts.bg,'#1E3563');
var shirt=safeColor(opts.shirt,'#2E6FD8');
var skinSh=shade(skin,0.82);
var line='rgba(60,30,20,.3)';
var s=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'];
if(bg)s.push('<rect width="64" height="64" fill="'+bg+'"/>');
var hw=a.headwear&&a.headwear!=='none'?a.headwear:(a.fieldHeadwear||'none');
if(hw==='traffic_cone')hw='cone';

if(a.hair==='long')s.push('<path d="M12 30 Q12 8 32 8 Q52 8 52 30 L54 55 L10 55 Z" fill="'+hc+'"/>');
if(a.hair==='bob')s.push('<path d="M12.5 32 Q12 8 32 8 Q52 8 51.5 32 L51 45 Q46 47 44 42 L20 42 Q18 47 13 45 Z" fill="'+hc+'"/>');
if(a.hair==='afro'&&hw!=='helmet')s.push('<circle cx="32" cy="21" r="21" fill="'+hc+'"/>');
if(a.hair==='mullet')s.push('<path d="M15 32 L13.5 50 Q22 53 24 46 L40 46 Q42 53 50.5 50 L49 32 Z" fill="'+hc+'"/>');
if(a.hair==='ponytail')s.push('<path d="M47 18 Q59 22 56 42 Q53 35 48 31 Z" fill="'+hc+'"/>');

s.push('<path d="M8 64 Q11 51 32 51 Q53 51 56 64 Z" fill="'+shirt+'"/><path d="M26 51.5 Q32 56 38 51.5" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.6"/>');
s.push('<rect x="27" y="44" width="10" height="9" fill="'+skinSh+'"/>');
s.push('<ellipse cx="14.5" cy="33" rx="3" ry="4.2" fill="'+skin+'"/><ellipse cx="49.5" cy="33" rx="3" ry="4.2" fill="'+skin+'"/>');

if(a.headShape==='long')s.push('<ellipse cx="32" cy="30" rx="15.8" ry="21" fill="'+skin+'"/>');
else if(a.headShape==='square')s.push('<rect x="15" y="11" width="34" height="38.5" rx="11" fill="'+skin+'"/>');
else s.push('<ellipse cx="32" cy="30.5" rx="17" ry="19.5" fill="'+skin+'"/>');

var er=6.3*clamp(num(e.size,1),0.85,1.2);
var pr=1.45*clamp(num(e.pupil,0.27)/0.27,0.7,1.4);
var red=clamp(num(e.bloodshot,0),0,1);
var white=red>0.05?mixHex('#FBFAF4','#F2B8B4',red*0.7):'#FBFAF4';
var lid=clamp(num(e.lid,0.45),0,0.72);
var bags=clamp(num(e.bags,0.3),0,1);
[[24.5,32],[39.5,32]].forEach(function(p,i){
var cx=p[0],cy=p[1];
if(bags>0.08)s.push('<path d="M'+(cx-5.6)+' '+(cy+5.3)+' Q'+cx+' '+(cy+9.4+bags*1.6)+' '+(cx+5.6)+' '+(cy+5.3)+'" fill="none" stroke="rgba(70,40,40,'+(0.12+bags*0.4).toFixed(2)+')" stroke-width="'+(1+bags*1.4).toFixed(2)+'"/>');
s.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+er.toFixed(2)+'" fill="'+white+'" stroke="'+line+'" stroke-width=".8"/>');
if(red>0.3)s.push('<path d="M'+(cx-er+1)+' '+(cy+1)+' l2.4 -.8 M'+(cx+er-1)+' '+(cy+1.4)+' l-2.2 -1" stroke="#C94A4A" stroke-width=".6" opacity="'+red.toFixed(2)+'"/>');
var y0=cy-er+2*er*lid;

s.push('<circle cx="'+(cx+(i? -0.6:0.6))+'" cy="'+Math.max(cy+1.3,y0+0.35*pr).toFixed(2)+'" r="'+pr.toFixed(2)+'" fill="#0E1210"/>');
var dy=y0-cy;
var dx=Math.sqrt(Math.max(0,er*er-dy*dy));
var large=lid>0.5?1:0;
s.push('<path d="M'+(cx-dx).toFixed(2)+' '+y0.toFixed(2)+' A'+er.toFixed(2)+' '+er.toFixed(2)+' 0 '+large+' 1 '+(cx+dx).toFixed(2)+' '+y0.toFixed(2)+' Z" fill="'+skin+'"/>');
s.push('<path d="M'+(cx-dx).toFixed(2)+' '+y0.toFixed(2)+' L'+(cx+dx).toFixed(2)+' '+y0.toFixed(2)+'" stroke="'+line+'" stroke-width="1.1" stroke-linecap="round"/>');
});

var bh=a.brows==='thin'?1.8:3.3,by=22.4,tIn=0,tOut=0;
if(a.brows==='angry'){tIn=2.2;tOut= -0.6;}
if(a.brows==='worried'){tIn= -2;tOut=0.8;}
s.push('<path d="M17.4 '+(by+tOut)+' L30.6 '+(by+tIn)+' L30.6 '+(by+tIn+bh)+' L17.4 '+(by+tOut+bh)+' Z" fill="'+bc+'"/>');
s.push('<path d="M33.4 '+(by+tIn)+' L46.6 '+(by+tOut)+' L46.6 '+(by+tOut+bh)+' L33.4 '+(by+tIn+bh)+' Z" fill="'+bc+'"/>');

s.push('<path d="M31 38.5 Q32.2 40.6 33.6 38.8" fill="none" stroke="'+line+'" stroke-width="1.2" stroke-linecap="round"/>');
var fh=a.facialHair,fcol=safeColor(a.facialHairColor,shade(hc,0.9));
if(fh==='stubble')s.push('<path d="M17.5 38 Q19 50.5 32 51 Q45 50.5 46.5 38 Q44 46.5 32 47 Q20 46.5 17.5 38 Z" fill="'+fcol+'" opacity=".32"/>');
if(fh==='beard')s.push('<path d="M15.8 33 Q16 50.5 32 52 Q48 50.5 48.2 33 L46 36 Q44.5 45.5 32 46.2 Q19.5 45.5 18 36 Z" fill="'+fcol+'"/>');
var mouth=a.mouth==='smirk'?'M28.2 44.6 Q33 44.8 36.4 42.9':a.mouth==='frown'?'M28.2 45.2 Q32 43.3 36.2 45.2':'M28.2 44.4 H36.2';
s.push('<path d="'+mouth+'" fill="none" stroke="#3B211B" stroke-width="1.45" stroke-linecap="round"/>');
if(fh==='mustache'||fh==='beard'||fh==='goatee')s.push('<path d="M25.6 43.3 Q28.6 40.4 32 42 Q35.4 40.4 38.4 43.3 Q35 44.4 32 43.4 Q29 44.4 25.6 43.3 Z" fill="'+fcol+'"/>');
if(fh==='goatee')s.push('<path d="M28 46.6 Q32 53 36 46.6 L35 46 Q32 47.8 29 46 Z" fill="'+fcol+'"/>');

var HAIRF={
bowl:'M14 27 Q13 9 32 9 Q51 9 50 27 L50 22 Q41 18.5 32 19 Q23 18.5 14 22 Z',
sidepart:'M14.5 26 Q14 9 33 9 Q50 9.5 50 24 Q44 15.5 30 16.5 Q22 17.5 14.5 26 Z',
buzz:'M15 24 Q15 10.5 32 10.5 Q49 10.5 49 24 Q41 16.5 32 16.8 Q23 16.5 15 24 Z',
long:'M14 30 Q13 9 32 9 Q51 9 50 30 Q48 20 40 17 Q32 21 22 18 Q15 22 14 30 Z',
bob:'M14 28 Q13 9 32 9 Q51 9 50 28 L50 21 Q41 17.5 32 18 Q23 17.5 14 21 Z',
ponytail:'M14.5 25 Q14 9 32 9 Q50 9 49.5 25 Q44 15 32 15.5 Q20 15 14.5 25 Z',
curtains:'M14 28 Q13 9 32 9 Q51 9 50 28 Q46 17 33 16 L32 22 L31 16 Q18 17 14 28 Z',
afro:'M13 28 Q10 7 32 6 Q54 7 51 28 Q46 17 32 17 Q18 17 13 28 Z',
mullet:'M15 24 Q15 10 32 10 Q49 10 49 24 Q42 16 32 16.5 Q22 16 15 24 Z',
mohawk:'M28.4 21 Q27.6 2.5 32 1.8 Q36.4 2.5 35.6 21 Z'
};
if(HAIRF[a.hair]&&hw!=='helmet'&& !(hw!=='none'&&a.hair==='mohawk')){
s.push('<path d="'+HAIRF[a.hair]+'" fill="'+hc+'"'+(a.hair==='buzz'?' opacity=".82"':'')+'/>');
}

var cap=safeColor(opts.cap||a.hatColor,'#14264A');
if(hw==='cap')s.push('<path d="M13.5 24 Q14 8 32 8 Q50 8 50.5 24 Z" fill="'+cap+'"/><path d="M30 22 Q46 19.5 58 23.5 Q46 26.5 30 25.2 Z" fill="'+shade(cap,0.8)+'"/>');
if(hw==='beanie')s.push('<path d="M13.5 23 Q13 5 32 5 Q51 5 50.5 23 Z" fill="'+cap+'"/><rect x="12.5" y="19" width="39" height="6" rx="2" fill="'+shade(cap,0.8)+'"/><circle cx="32" cy="4.5" r="3" fill="'+shade(cap,1.2)+'"/>');
if(hw==='sunhat')s.push('<path d="M19 18 Q20 5 32 5 Q44 5 45 18 Z" fill="#E8DDB8"/><ellipse cx="32" cy="19" rx="24" ry="4.4" fill="#D9CB9E"/>');
if(hw==='cone')s.push('<path d="M25 20 L29.4 0.8 L34.6 0.8 L39 20 Z" fill="#F26B1D" stroke="#0E1210" stroke-width="1.2"/><path d="M27.2 10.4 H36.8 M26 15.2 H38" stroke="#F4ECD8" stroke-width="2.4"/><rect x="17" y="18.6" width="30" height="4.6" rx="1.4" fill="#D9561A" stroke="#0E1210" stroke-width="1.2"/>');
if(hw==='umpire_hat')s.push('<path d="M17 20 Q17 7 32 7 Q47 7 47 20 Z" fill="#F4F1E8"/><ellipse cx="32" cy="20.5" rx="20" ry="3.4" fill="#E3DDCB"/>');
if(hw==='helmet'){
var hel=safeColor(opts.helmet||a.helmetColor,'#14264A');
var hacc=safeColor(a.helmetAccent,'#F4ECD8');
s.push('<path d="M12 27 Q11.5 5 32 5 Q52.5 5 52 27 L49 27 Q48 19 32 19 Q16 19 15 27 Z" fill="'+hel+'"/>');
if(a.helmetPattern==='stripe')s.push('<path d="M29.4 5.2 Q32 5 34.6 5.2 L34.2 18.4 L29.8 18.4 Z" fill="'+hacc+'"/>');
if(a.helmetPattern==='check')s.push('<path d="M20 9 h5 v5 h-5z M30 6.5 h5 v5 h-5z M40 9 h5 v5 h-5z M25 14 h5 v4.6 h-5z M35 14 h5 v4.6 h-5z" fill="'+hacc+'" opacity=".85"/>');
if(a.helmetPattern==='flames')s.push('<path d="M14 21 Q16 12 19 16 Q20 9 24 15 Q26 8 29 16 L29 19.6 Q20 19 14 21 Z M50 21 Q48 12 45 16 Q44 9 40 15 Q38 8 35 16 L35 19.6 Q44 19 50 21 Z" fill="'+hacc+'"/>');
s.push('<path d="M13 20.5 Q32 16 51 20.5 L52.5 24 Q32 19.6 11.5 24 Z" fill="'+shade(hel,0.75)+'"/>');
s.push('<path d="M17 39.5 Q32 42 47 39.5 M18 43.5 Q32 46.5 46 43.5 M24 38 L25 47 M40 38 L39 47" fill="none" stroke="#9AA3AE" stroke-width="1.3"/>');
}

var gl=a.glasses,gc=safeColor(a.glassesColor,'#1A1A1A');
if(gl==='square')s.push('<g fill="none" stroke="'+gc+'" stroke-width="1.6"><rect x="17.4" y="27" width="14.2" height="10.4" rx="1.6"/><rect x="32.4" y="27" width="14.2" height="10.4" rx="1.6"/></g><path d="M31.6 30 H32.4" stroke="'+gc+'" stroke-width="1.6"/>');
if(gl==='round')s.push('<g fill="none" stroke="'+gc+'" stroke-width="1.6"><circle cx="24.5" cy="32" r="7.4"/><circle cx="39.5" cy="32" r="7.4"/></g><path d="M31.6 30.5 Q32 29.6 32.4 30.5" fill="none" stroke="'+gc+'" stroke-width="1.4"/>');
if(gl==='shades')s.push('<path d="M16.8 27.2 H31.4 L30.4 35.6 Q24 38.4 18 35.6 Z M32.6 27.2 H47.2 L46 35.6 Q40 38.4 33.6 35.6 Z" fill="'+(gc==='#1A1A1A'?'#141414':shade(gc,0.55))+'" stroke="#0E1210" stroke-width="1"/><path d="M31.4 28.4 H32.6" stroke="#141414" stroke-width="1.6"/><path d="M19.5 29 L23 29" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="1.2"/>');
s.push('</svg>');
return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.join(''));
}
function mixHex(a,b,t){
var pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);
var r=Math.round(((pa>>16)&255)*(1-t)+((pb>>16)&255)*t);
var g=Math.round(((pa>>8)&255)*(1-t)+((pb>>8)&255)*t);
var bl=Math.round((pa&255)*(1-t)+(pb&255)*t);
return'#'+((1<<24)|(r<<16)|(g<<8)|bl).toString(16).slice(1);
}

var BAG_TONES={
basic:{body:'#F4ECD8',end:'#CFC6B0',stripe:'#14264A',badge:'#B81E2A',mark:'#F4ECD8',handle:'#14264A'},
pro:{body:'#B81E2A',end:'#7A1018',stripe:'#F4ECD8',badge:'#14264A',mark:'#C8F03C',handle:'#F4ECD8'},
legend:{body:'#14264A',end:'#0B1733',stripe:'#C8F03C',badge:'#F2C230',mark:'#0E1210',handle:'#C8F03C'}
};

function bagArt(tier,cls){
var T=BAG_TONES[tier]||BAG_TONES.basic;
return'<svg class="cui-bagart '+(cls||'')+'" viewBox="0 0 160 116" aria-hidden="true" focusable="false">'+
'<ellipse cx="80" cy="108" rx="62" ry="6" fill="#0E1210" opacity=".35"/>'+
'<path d="M54 38 Q54 10 80 10 Q106 10 106 38" fill="none" stroke="#0E1210" stroke-width="12" stroke-linecap="round"/>'+
'<path d="M54 38 Q54 10 80 10 Q106 10 106 38" fill="none" stroke="'+T.handle+'" stroke-width="6" stroke-linecap="round"/>'+
'<rect x="14" y="32" width="132" height="70" rx="24" fill="'+T.body+'" stroke="#0E1210" stroke-width="4"/>'+
'<path d="M16 60 H144 V76 H16 Z" fill="'+T.stripe+'"/><path d="M15.5 60 H144.5 M15.5 76 H144.5" stroke="#0E1210" stroke-width="3"/>'+
'<path d="M38 33 Q31 67 38 101 M122 33 Q129 67 122 101" fill="none" stroke="#0E1210" stroke-width="3"/>'+
'<path d="M16 50 Q25 34 38 33 M144 50 Q135 34 122 33" fill="none" stroke="'+T.end+'" stroke-width="5" opacity=".7"/>'+
'<path d="M44 44 H116" stroke="#0E1210" stroke-width="2.6" stroke-dasharray="4 3"/>'+
'<path d="M112 44 l6 0 l0 10" fill="none" stroke="#0E1210" stroke-width="3" stroke-linecap="round"/>'+
'<g transform="translate(80 68) rotate(-6)"><rect x="-24" y="-15" width="48" height="30" rx="5" fill="'+T.badge+'" stroke="#0E1210" stroke-width="3.2"/>'+
'<text x="0" y="9" text-anchor="middle" class="cui-bag-mark" fill="'+T.mark+'">T!</text></g>'+
'<path d="M30 42 Q34 37 42 36" fill="none" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>'+
'</svg>';
}

function jerseySVG(kit){
kit=kit||{};
var shirt=safeColor(kit.shirt,'#8892A6');
var acc=safeColor(kit.accent,'#F4ECD8');
var tr=safeColor(kit.trousers,'#2B2F36');
var vest=safeColor(kit.vest,null);
return'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">'+
'<rect x="15" y="38" width="18" height="8" rx="1.5" fill="'+tr+'" stroke="#0E1210" stroke-width="1.8"/>'+
'<path d="M17 5 L6 10.5 L9.5 20.5 L14.5 18.5 L14.5 40 L33.5 40 L33.5 18.5 L38.5 20.5 L42 10.5 L31 5 Q29.5 9.5 24 9.5 Q18.5 9.5 17 5 Z" fill="'+shirt+'" stroke="#0E1210" stroke-width="2" stroke-linejoin="round"/>'+
(!vest&&TC.Kits&&TC.Kits.shirtArt?TC.Kits.shirtArt(kit,'M17 5 L6 10.5 L9.5 20.5 L14.5 18.5 L14.5 40 L33.5 40 L33.5 18.5 L38.5 20.5 L42 10.5 L31 5 Q29.5 9.5 24 9.5 Q18.5 9.5 17 5 Z',2,'#0E1210'):'')+
(vest?'<path d="M16.5 13 L31.5 13 L32.5 40 L15.5 40 Z" fill="'+vest+'" stroke="#0E1210" stroke-width="1.4"/>':'')+
'<path d="M17 5 Q18.5 9.5 24 9.5 Q29.5 9.5 31 5" fill="none" stroke="'+acc+'" stroke-width="2.6"/>'+
'<path d="M7.6 14.6 L12.4 12.6 M40.4 14.6 L35.6 12.6" stroke="'+acc+'" stroke-width="2.4" stroke-linecap="round"/></svg>';
}
var CLUB_SHIRTS=['#2E6FD8','#FF7A1A','#7A8C7E','#F3F0E6','#2F7A35','#8E2A5A','#E2C28A','#1B2F5E','#C8402E','#3FA7A0'];
function clubKit(id,name){
var Ls=TC.CareerData&&Array.isArray(TC.CareerData.LEAGUES)?TC.CareerData.LEAGUES:[];
for(var i=0;i<Ls.length;i++){
var cl=Array.isArray(Ls[i].clubs)?Ls[i].clubs:[];
for(var j=0;j<cl.length;j++){
if(cl[j]&&cl[j].id===id){
if(cl[j].kit)return cl[j].kit;
if(cl[j].team)id=cl[j].team;
}
}
}
try{
if(TC.Data&&TC.Data.getTeam&&TC.Data.hasTeam&&TC.Data.hasTeam(id))return TC.Data.getTeam(id).kit||{};
}catch(e){}
var r=rngFrom(hashStr(String(id||'')+'|'+String(name||'')));
var shirt=r.pick(CLUB_SHIRTS);
return{shirt:shirt,accent:shirt==='#F3F0E6'?'#14264A':'#F4ECD8',trousers:'#2B2F36'};
}



function trailArt(tr){
tr=tr||{};
var c=safeColor(tr.color,'#F4ECD8'),st=tr.style||'plain',tail;
if(st==='lightning')tail='<path d="M4 44 L14 33 L10 31 L21 21 L17 19 L28 10" fill="none" stroke="#0E1210" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 44 L14 33 L10 31 L21 21 L17 19 L28 10" fill="none" stroke="'+c+'" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>';
else if(st==='dotted')tail='<path d="M5 43 L27 21" stroke="'+c+'" stroke-width="5.5" stroke-dasharray="0.1 8" stroke-linecap="round"/>';
else if(st==='rainbow')tail=['#E23B3B','#F2C230','#3FA7A0','#3A6FD8'].map(function(col,i){
return'<path d="M'+(1+i*2.6)+' '+(41+i*2.6)+' L'+(24+i*2.6)+' '+(18+i*2.6)+'" stroke="'+col+'" stroke-width="3" stroke-linecap="round"/>';
}).join('');
else if(st==='flame')tail='<path d="M3 45 Q10 30 22 20 Q20 30 29 26 Q18 38 3 45 Z" fill="#F26B1D" stroke="#0E1210" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 40 Q15 31 23 25 Q20 32 26 30 Q17 37 9 40 Z" fill="#FFD34D"/>';
else if(st==='mist')tail='<path d="M4 44 L28 20" stroke="'+c+'" stroke-width="12" stroke-linecap="round" opacity=".35"/><path d="M8 42 L27 23" stroke="'+c+'" stroke-width="5" stroke-linecap="round" opacity=".6"/>';
else tail='<path d="M4 44 L28 20" stroke="#0E1210" stroke-width="8" stroke-linecap="round" opacity=".35"/><path d="M4 44 L28 20" stroke="'+c+'" stroke-width="5" stroke-linecap="round"/>';
return'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">'+tail+
'<circle cx="33" cy="15" r="8.5" fill="#B81E2A" stroke="#0E1210" stroke-width="2"/>'+
'<path d="M29.3 8.4c2.6 4 2.6 9.2 0 13.2M36.7 8.4c-2.6 4-2.6 9.2 0 13.2" fill="none" stroke="#F4ECD8" stroke-width="1.2" stroke-dasharray="1.4 1.2"/></svg>';
}
var CELEB_ARMS={
shrug:'M24 24 L16 22 L12 15 M24 24 L32 22 L36 15',
finger_guns:'M24 24 L32 23 L39 22 M24 25 L31 28 L38 27',
salute:'M24 24 L31 20 L28 11 M24 24 L18 31',
point_sky:'M24 24 L29 15 L31 5 M24 24 L18 31',
check_watch:'M24 24 L16 27 L23 29 M24 24 L30 31',
lie_down:''
};
function celebArt(clip){
var arms=CELEB_ARMS[clip]!==undefined?CELEB_ARMS[clip]:CELEB_ARMS.shrug;
var ink='#0E1210',body='#F4ECD8';
var limbs='M24 20.5 V34 M24 34 L19 44 M24 34 L29 44'+(arms?' '+arms:'');
var fig='<path d="'+limbs+'" fill="none" stroke="'+ink+'" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>'+
'<path d="'+limbs+'" fill="none" stroke="'+body+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+
'<circle cx="24" cy="13" r="7.4" fill="#E0AC80" stroke="'+ink+'" stroke-width="1.6"/>'+
'<circle cx="21" cy="13" r="2.4" fill="#FBFAF4"/><circle cx="27" cy="13" r="2.4" fill="#FBFAF4"/>'+
'<path d="M18.6 12 H23.4 M24.6 12 H29.4" stroke="#C98F63" stroke-width="1.8"/>'+
'<circle cx="21.3" cy="13.8" r=".8" fill="'+ink+'"/><circle cx="27.3" cy="13.8" r=".8" fill="'+ink+'"/>';
if(clip==='lie_down')fig='<g transform="rotate(-90 24 30) translate(0 4)">'+fig+'</g><path d="M4 45 H44" stroke="#2F7A35" stroke-width="3" stroke-linecap="round"/>';
if(clip==='finger_guns')fig+='<path d="M41 19 l3 -2 M41 25 l3 1" stroke="#C8F03C" stroke-width="2" stroke-linecap="round"/>';
if(clip==='check_watch')fig+='<circle cx="22.5" cy="28.6" r="2.2" fill="#C8F03C" stroke="'+ink+'" stroke-width="1"/>';
return'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">'+fig+'</svg>';
}
function itemArt(item,baseLook){
item=item||{};
var t=item.type||'bat';
var look=item.look||{};
if(t==='bat'){
var b=item.bat||{};
var blade=safeColor(b.blade,'#E2C28A'),grip=safeColor(b.grip,'#B81E2A');
return'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g transform="rotate(32 24 24)">'+
'<rect x="18.5" y="3" width="11" height="29" rx="4" fill="'+blade+'" stroke="#0E1210" stroke-width="2.2"/>'+
'<path d="M21 7 V28" stroke="#FFFFFF" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/>'+
'<rect x="18.8" y="16" width="10.4" height="6" fill="'+grip+'" opacity=".55"/>'+
'<rect x="21.6" y="31" width="4.8" height="14" rx="2.2" fill="'+grip+'" stroke="#0E1210" stroke-width="2"/>'+
'<path d="M21.8 35 H26.2 M21.8 39 H26.2" stroke="#0E1210" stroke-opacity=".35" stroke-width="1.2"/></g></svg>';
}
if(t==='trail')return trailArt(item.trail);
if(t==='celebration')return celebArt(item.celebration);
if(t==='headwear'&&(look.fieldHeadwear==='traffic_cone'|| /cone/i.test(item.name||''))){
return'<span class="cui-art-glyph" style="color:#F26B1D">'+I.cone+'</span>';
}
var a=normLook(baseLook||DEFAULT_LOOK);
a.headwear='none';
a.fieldHeadwear=null;
var opts={bg:'none',shirt:'#2E6FD8'};
if(t==='helmet'){a.headwear='helmet';a.helmetColor=look.helmetColor||look.color;a.helmetPattern=look.helmetPattern;a.helmetAccent=look.helmetAccent;}
else if(t==='headwear'){a.fieldHeadwear=look.fieldHeadwear||'cap';a.hatColor=look.hatColor||look.color;}
else if(t==='glasses'){a.glasses=look.glasses||'square';a.glassesColor=look.glassesColor||look.color;}
else if(t==='hair'){a.hair=look.hair||a.hair;if(look.hairColor)a.hairColor=look.hairColor;a.browColor=shade(a.hairColor,0.68);}
else if(t==='hairColor'){a.hairColor=look.hairColor||a.hairColor;a.browColor=shade(a.hairColor,0.68);if(a.hair==='bald'||a.hair==='buzz')a.hair='sidepart';}
else if(t==='facialHair'){a.facialHair=look.facialHair||'mustache';a.facialHairColor=look.facialHairColor;}
else return'<span class="cui-art-glyph">'+(I[typeMeta(t).icon]||I.star)+'</span>';
return'<img class="cui-art-face" alt="" draggable="false" src="'+portraitSVG(a,opts)+'">';
}


function CD(){return TC.CareerData||{};}
function careerFn(name,args){
var C=TC.Career;
if(!C||typeof C[name]!=='function')return undefined;
try{return C[name].apply(C,args||[]);}catch(e){warn('TC.Career.'+name+' threw',e);return undefined;}
}
var RARITIES=['common','rare','epic','legendary'];
function rarityOf(x){
var r=String((x&&typeof x==='object'?x.rarity:x)||'common').toLowerCase();
return RARITIES.indexOf(r)>=0?r:'common';
}
var TYPE_META={
bat:{label:'Bat',tab:'BATS',icon:'bat',optional:false},
helmet:{label:'Helmet',tab:'HELMETS',icon:'helmet',optional:false},
headwear:{label:'Headwear',tab:'HATS',icon:'cap',optional:true},
glasses:{label:'Glasses',tab:'GLASSES',icon:'glasses',optional:true},
trail:{label:'Ball trail',tab:'TRAILS',icon:'comet',optional:true},
celebration:{label:'Celebration',tab:'CELEBS',icon:'party',optional:true},
hair:{label:'Hairstyle',tab:'HAIR',icon:'comb',optional:false},
hairColor:{label:'Hair dye',tab:'DYES',icon:'drop',optional:false},
facialHair:{label:'Facial hair',tab:'FUZZ',icon:'mustache',optional:true}
};
var TYPE_ORDER=['bat','helmet','headwear','glasses','trail','celebration','hair','hairColor','facialHair'];
function typeMeta(t){return TYPE_META[t]||{label:upper(t),tab:upper(t),icon:'star',optional:true};}

function items(){var a=CD().ITEMS;return Array.isArray(a)?a:[];}
var itemIndex={src:null,map:{}};
function itemById(id){
if(!id)return null;
var list=items();
if(itemIndex.src!==list||itemIndex.n!==list.length){
itemIndex={src:list,n:list.length,map:{}};
list.forEach(function(it){if(it&&it.id)itemIndex.map[it.id]=it;});
}
return itemIndex.map[id]||null;
}
function owns(p,id){return!!(p&&p.inventory&&p.inventory[id]);}

function myLook(effective){
var p=S.profile;
if(!p)return null;
if(effective){var e=careerFn('effectiveAppearance',[p]);if(e)return e;}
return p.appearance||null;
}
function equippedId(p,slot){return p&&p.equipped?p.equipped[slot]:null;}

function leagues(){var a=CD().LEAGUES;return Array.isArray(a)?a:[];}
function fxList(L){return L&&Array.isArray(L.fixtures)?L.fixtures:[];}
function isFinalFx(f,i,L){return!!f&&(f.kind==='final'||(i===fxList(L).length-1&& /final/i.test(String(f.id||''))));}
var fxIndex={src:null,map:{}};

function findFixture(id){
var list=leagues();
if(fxIndex.src!==list){
fxIndex={src:list,map:{}};
list.forEach(function(L,li){
var fx=fxList(L),regular=0;
fx.forEach(function(f,fi){if(!isFinalFx(f,fi,L))regular++;});
fx.forEach(function(f,fi){
if(!f|| !f.id)return;
var fin=isFinalFx(f,fi,L);
fxIndex.map[f.id]={league:L,li:li,fixture:f,fi:fi,isFinal:fin,number:fin?regular+1:fi+1,regular:regular};
});
});
}
return fxIndex.map[id]||null;
}
function progressOf(p,id){
var fp=p&&p.career&&p.career.fixtureProgress;
return(fp&&fp[id])||null;
}
function starArr(pr){
var s=pr&&Array.isArray(pr.stars)?pr.stars:[];
return[!!s[0],!!s[1],!!s[2]];
}
function starCount(arr){var n=0;for(var i=0;i<arr.length;i++)if(arr[i])n++;return n;}
function isWon(p,id){var pr=progressOf(p,id);return!!(pr&&pr.won);}
function allRegularWon(p,L){
var fx=fxList(L);
for(var i=0;i<fx.length;i++)if(!isFinalFx(fx[i],i,L)&& !isWon(p,fx[i].id))return false;
return true;
}


function leagueStatus(p,li){
var L=leagues()[li];
if(!L)return{unlocked:false,stars:0,maxStars:0,finalUnlocked:false,won:false,table:null,need:0};
var fx=fxList(L),stars=0,fin=null;
fx.forEach(function(f,i){stars+=starCount(starArr(progressOf(p,f.id)));if(isFinalFx(f,i,L))fin=f;});
var local={
unlocked:li===0,
stars:stars,
maxStars:fx.length*3,
finalUnlocked:allRegularWon(p,L),
won:fin?isWon(p,fin.id):false,
table:(p&&p.career&&p.career.tables&&p.career.tables[L.id])||null
};
if(li>0){
var prev=leagueStatus(p,li-1);
local.unlocked=prev.won&&prev.stars>=prev.needTotal;
}
var st=p&&p.career?careerFn('leagueStatus',[p,li]):null;
if(st&&typeof st==='object')for(var k in st)if(hasOwn.call(st,k)&&st[k]!==undefined&&st[k]!==null)local[k]=st[k];
var pctNeed=isNum(L.unlockStarPct)?L.unlockStarPct:0.6;
local.needTotal=Math.ceil(local.maxStars*pctNeed-1e-9);
local.need=Math.max(0,local.needTotal-local.stars);
return local;
}
function fixtureUnlocked(p,li,fi){
var L=leagues()[li];
var fx=fxList(L);
if(!fx[fi]|| !leagueStatus(p,li).unlocked)return false;
if(isFinalFx(fx[fi],fi,L))return allRegularWon(p,L);
return fi===0||isWon(p,fx[fi-1].id);
}

function nextFixture(p){
var list=leagues();
if(!list.length)return null;
var ct=p&&p.career?careerFn('continueTarget',[p]):null;
if(ct&&ct.fixtureId&&findFixture(ct.fixtureId)){
var ci=findFixture(ct.fixtureId);
return ct.reason==='stars'||ct.reason==='done'?Object.assign({replay:true,reason:ct.reason},ci):Object.assign({reason:ct.reason},ci);
}
var cur=clamp(Math.floor(num(p&&p.career&&p.career.leagueIdx,0)),0,list.length-1);
for(var li=cur;li<list.length;li++){
if(!leagueStatus(p,li).unlocked)break;
var fx=fxList(list[li]);
for(var fi=0;fi<fx.length;fi++){
if(fixtureUnlocked(p,li,fi)&& !isWon(p,fx[fi].id))return findFixture(fx[fi].id);
}
}

var best=null,bestStars=4;
for(var lj=cur;lj>=0;lj--){
fxList(list[lj]).forEach(function(f){
var c=starCount(starArr(progressOf(p,f.id)));
if(c<bestStars){bestStars=c;best=f;}
});
if(best)break;
}
var info=best?findFixture(best.id):findFixture(fxList(list[cur])[0]&&fxList(list[cur])[0].id);
if(info)info=Object.assign({replay:true},info);
return info;
}

function xpToNext(level){
var v=careerFn('xpToNext',[level]);
if(isNum(v)&&v>0)return v;
return Math.round(120+45*Math.pow(Math.max(0,num(level,1)-1),1.3));
}
var MAX_LEVEL=60;

var DEFAULT_BAGS={
basic:{name:'Basic Kit Bag',price:180,count:3,odds:[70,25,5,0]},
pro:{name:'Pro Kit Bag',price:800,count:4,odds:[48,38,12,2]},
legend:{name:'Legend Kit Bag',price:1800,count:5,odds:[22,46,26,6],guarantee:'1 epic or better guaranteed'}
};
function oddsArr(o){
var a;
if(Array.isArray(o))a=o.slice(0,4);
else if(o&&typeof o==='object')a=RARITIES.map(function(r){return num(o[r]);});
else a=[0,0,0,0];
while(a.length<4)a.push(0);
a=a.map(function(v){return num(Number(v));});
var sum=a[0]+a[1]+a[2]+a[3];
if(sum>0&&sum<=1.01)a=a.map(function(v){return v*100;});
return a.map(function(v){return Math.round(v*10)/10;});
}
function bagList(){
var B=CD().BAGS||DEFAULT_BAGS;
var ids=['basic','pro','legend'];
for(var k in B)if(hasOwn.call(B,k)&&ids.indexOf(k)<0)ids.push(k);
return ids.filter(function(id){return B[id];}).map(function(id){
var b=B[id],d=DEFAULT_BAGS[id]||{};
var g=b.guarantee!==undefined?b.guarantee:d.guarantee;
if(g&&RARITIES.indexOf(String(g).toLowerCase())>=0)g='1 '+String(g).toLowerCase()+' or better guaranteed';
return{
id:id,name:b.name||d.name||(upper(id.charAt(0))+id.slice(1)+' Kit Bag'),
price:num(b.price,num(d.price,0)),count:num(b.count,num(d.count,3)),
odds:oddsArr(b.odds||d.odds),guarantee:g||'',blurb:b.blurb||'',
pity:b.pity!==undefined? !!b.pity:id!=='basic'
};
});
}
function bagById(id){var l=bagList();for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
function bagName(id){var b=bagById(id);return b?b.name:(upper(id)+' KIT BAG');}
function pityLimit(){return isNum(CD().PITY_BAGS)?CD().PITY_BAGS:12;}
function ownedBags(p,id){return Math.max(0,Math.floor(num(p&&p.bags&&p.bags[id],0)));}

var DEFAULT_PRICES={common:150,rare:400,epic:1000,legendary:2800};
function priceOf(item){
if(!item)return 0;
if(isNum(item.price))return item.price;
var v=careerFn('priceOf',[item.id]);
if(isNum(v))return v;
var r=rarityOf(item);
var RR=CD().RARITY;
if(RR&&RR[r]&&isNum(RR[r].price))return RR[r].price;
var P=CD().SHOP_PRICES;
if(P&&isNum(P[r]))return P[r];
return DEFAULT_PRICES[r];
}


function rulesDay(p){
var v=careerFn('rulesDay',[p]);
return typeof v==='string'?v:(p&&p.daily&& /^\d{4}-\d{2}-\d{2}$/.test(p.daily.date)?p.daily.date:todayStr());
}
function shopToday(p,override){
if(Array.isArray(override))return override;
var v=p&&p.daily?careerFn('shopToday',[p,rulesDay(p)]):null;
if(Array.isArray(v))return v;
var pool=items().filter(function(it){return it&&it.id&&rarityOf(it)!=='legendary';});
var r=rngFrom(hashStr('shop|'+rulesDay(p)));
var out=[];
for(var guard=0;out.length<4&&guard<200&&pool.length;guard++){
var it=pool[Math.floor(r()*pool.length)];
if(out.indexOf(it.id)<0)out.push(it.id);
}
return out;
}


function objShort(o){
if(!o)return'';
if(o.short)return upper(o.short);
var n=o.n;
switch(o.type){
case'win':return'WIN';
case'balls_spare':return n+' '+plural(n,'BALL','BALLS')+' SPARE';
case'sixes':return n+' '+plural(n,'SIX','SIXES');
case'max_wickets':return n===0?'NO WICKETS':'LOSE \u2264 '+n;
case'perfects':return n+' '+plural(n,'PERFECT','PERFECTS');
case'no_dots_last_over':return'NO DOTS, LAST OVER';
case'boundary_runs':return n+' IN 4s & 6s';
case'no_loft':return'NO LOFTS';
case'score':return'SCORE '+n;
}
return upper(o.label||o.type||'');
}
function objLong(o){
if(!o)return'';
if(o.label)return String(o.label);
var n=o.n;
switch(o.type){
case'win':return'Win the match';
case'balls_spare':return'Win with '+n+'+ balls to spare';
case'sixes':return'Hit '+n+' '+plural(n,'six','sixes');
case'max_wickets':return n===0?'Lose no wickets':'Lose '+n+' '+plural(n,'wicket')+' or fewer';
case'perfects':return'Time '+n+' shots perfectly';
case'no_dots_last_over':return'No dot balls in the final over';
case'boundary_runs':return'Score '+n+' in boundaries';
case'no_loft':return'Never loft it. Ground shots only';
case'score':return'Score '+n+' or more';
}
return String(o.type||'Objective');
}
var KIND={
chase:{label:'CHASE',icon:'target'},survive:{label:'SURVIVE',icon:'shield'},
sixes:{label:'SIXES',icon:'six'},thriller:{label:'THRILLER',icon:'pulse'},
rival:{label:'RIVAL',icon:'rival'},final:{label:'FINAL',icon:'trophy'}
};
function kindOf(f){return KIND[f&&f.kind]?f.kind:'chase';}

function teamName(id,L){
if(!id)return'';
if(L&&Array.isArray(L.clubs))for(var i=0;i<L.clubs.length;i++)if(L.clubs[i]&&L.clubs[i].id===id)return L.clubs[i].name||L.clubs[i].short||id;
try{if(TC.Data&&TC.Data.hasTeam&&TC.Data.hasTeam(id))return TC.Data.getTeam(id).name;}catch(e){}
return String(id);
}
var VENUE_FALLBACK={westville:['St George\'s Park','day'],docks:['Edgbaston','night'],grand:['The Gabba','dusk']};
function venueInfo(id){
var v=null;
try{if(TC.Stadium&&Array.isArray(TC.Stadium.VENUES))TC.Stadium.VENUES.forEach(function(x){if(x&&x.id===id)v=x;});}catch(e){}
var fb=VENUE_FALLBACK[id]||[upper(id||'Somewhere'),'day'];
return{id:id,name:(v&&v.name)||fb[0],time:(v&&v.time)||fb[1]};
}
var LENGTH_WORD={yorker:'YORKERS',full:'FULL ONES',good:'GOOD LENGTH',short:'SHORT STUFF',bouncer:'BOUNCERS'};
function rivalSignature(r){
if(!r)return'';
if(r.signature)return upper(r.signature);
if(r.tag)return upper(r.tag);
var len=r.deliveryBias&&r.deliveryBias.length;
if(!len)return'';
var sum=0,best=null,bw= -1;
for(var k in len)if(hasOwn.call(len,k)&&isNum(len[k])){sum+=len[k];if(len[k]>bw){bw=len[k];best=k;}}
if(!best||sum<=0)return'';
return Math.round(bw/sum*100)+'% '+(LENGTH_WORD[best]||upper(best));
}
function typeLabel(type){
var bt=TC.Config&&TC.Config.BOWLER_TYPES&&TC.Config.BOWLER_TYPES[type];
return bt?bt.label:upper(type||'');
}

function lookFromSeed(seed){
var r=rngFrom(hashStr(String(seed||'anon')));
var E=lookEnums();
var sk=skinTones(),hc=hairColors();
return{
skin:r.pick(sk).hex,hair:r.pick(E.hair),hairColor:r.pick(hc).hex,brows:r.pick(E.brows),
eyes:{lid:0.38+r()*0.2,bags:r()*0.6,bloodshot:r()<0.3?0.5:0,size:1,pupil:0.26},
facialHair:r()<0.4?r.pick(E.facialHair):'none',glasses:r()<0.2?r.pick(E.glasses):'none',
mouth:r.pick(['flat','flat','smirk','frown'])
};
}


var FALLBACK_ENUMS={
hair:['bald','buzz','bowl','sidepart','long','bob','ponytail','mohawk','afro','mullet','curtains'],
brows:['thick','thin','angry','worried'],
facialHair:['none','stubble','goatee','mustache','beard'],
glasses:['none','square','round','shades']
};
function lookEnums(){
var E=(TC.Characters&&TC.Characters.ENUMS)||(TC.Data&&TC.Data.LOOK_ENUMS)||FALLBACK_ENUMS;
return{hair:E.hair||FALLBACK_ENUMS.hair,brows:E.brows||FALLBACK_ENUMS.brows,facialHair:E.facialHair||FALLBACK_ENUMS.facialHair,glasses:E.glasses||FALLBACK_ENUMS.glasses,
build:Array.isArray(E.build)&&E.build.length?E.build:['thin','average','stocky']};
}

var NEW_FREE_LOOKS={hair:['undercut','curly','bun','receding','spiky','long_curly','high_pony','plait','top_bun','pixie'],facialHair:['boxed','long_beard','chinstrap','handlebar'],
brows:['arched']};

if(TC.WomenLook&&TC.WomenLook.NEW_HAIR){NEW_FREE_LOOKS.hair=NEW_FREE_LOOKS.hair.concat(TC.WomenLook.NEW_HAIR);NEW_FREE_LOOKS.brows=NEW_FREE_LOOKS.brows.concat(TC.WomenLook.NEW_BROWS);}

function charPalette(kind){
var P=TC.Characters&&TC.Characters.PALETTE&&TC.Characters.PALETTE[kind];
return paletteList(P,[]);
}

function hexLight(hex){
var m= /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex||''));
return m?parseInt(m[1],16)*0.299+parseInt(m[2],16)*0.587+parseInt(m[3],16)*0.114:0;
}
function paletteList(obj,fallback){
var out=[];
if(obj&&typeof obj==='object')for(var k in obj)if(hasOwn.call(obj,k)&&safeColor(obj[k],null))out.push({name:k,hex:obj[k]});
return out.length?out:fallback;
}
function skinTones(){
return paletteList(TC.Data&&TC.Data.SKIN_TONES,[
{name:'porcelain',hex:'#F3D7C2'},{name:'fair',hex:'#F1C9A5'},{name:'tan',hex:'#E0AC80'},
{name:'olive',hex:'#C68A5E'},{name:'brown',hex:'#8D5A3B'},{name:'deep',hex:'#5C3A26'}]);
}
function hairColors(){
return paletteList(TC.Data&&TC.Data.HAIR_COLORS,[
{name:'dark',hex:'#3B2A1E'},{name:'black',hex:'#1A1A1A'},{name:'ginger',hex:'#B5532A'},
{name:'blond',hex:'#D8B26A'},{name:'grey',hex:'#9C9C9C'},{name:'mid',hex:'#5A3A22'}]);
}
var LOOK_LABEL={
bald:'Bald',buzz:'Buzz',bowl:'Bowl cut',sidepart:'Side part',long:'Long',bob:'Bob',ponytail:'Ponytail',
mohawk:'Mohawk',afro:'Afro',mullet:'Mullet',curtains:'Curtains',thick:'Thick',thin:'Thin',angry:'Cross',
worried:'Worried',none:'None',stubble:'Stubble',goatee:'Goatee',mustache:'Tache',beard:'Beard',
square:'Square',round:'Round',shades:'Shades',

undercut:'Undercut',curly:'Curly',bun:'Man bun',receding:'Receding',spiky:'Spiky',long_curly:'Long curls',
boxed:'Boxed beard',long_beard:'Long beard',chinstrap:'Chinstrap',handlebar:'Handlebar',
high_pony:'High ponytail',plait:'Plait',top_bun:'Top bun',pixie:'Pixie',arched:'Arched',
low_pony:'Low ponytail',long_braid:'Long braid',double_buns:'Two buns',crown_braid:'Crown braid',box_braids:'Box braids',
cornrows:'Cornrows',afro_puff:'Afro puff',half_up:'Half up',waves:'Waves',fringe_bob:'Fringe bob',sleek_bun:'Sleek bun',
curly_pony:'Curly ponytail',thin_arch:'Thin arch',soft_straight:'Soft straight',rounded:'Rounded',high_arch:'High arch',
feathered:'Feathered',short_soft:'Short soft',tapered:'Tapered',
headband:'Headband',average:'Average',stocky:'Stocky',tall:'Tall',heavy:'Heavy',
aviators:'Aviators',sport:'Sport',monocle:'Monocle',

oval:'Oval',flat:'Straight',smirk:'Smirk',frown:'Frown'
};
function lookLabel(v){return upper(LOOK_LABEL[v]||v);}

var FALLBACK_NAMES={
first:['Doug','Kev','Barry','Wendell','Nigel','Trev','Gavin','Denise','Maureen','Clive','Terry','Shaz','Bev','Colin','Pauline','Dazza'],
last:['Pettigrew','Doonan','Voss','Crumb','Kettleby','Oakes','Mellish','Grubb','Speers','Ostrowski','Plimsoll','Nettles','Budge','Hapgood']
};


function randomName(seed,g,keep){
var N=CD().NAMES||{};
var first=Array.isArray(N.first)&&N.first.length?N.first:FALLBACK_NAMES.first;
var last=Array.isArray(N.last)&&N.last.length?N.last:FALLBACK_NAMES.last;
if((g==='f'||g==='m')&&TC.Pron){
var gf=first.filter(function(f){return TC.Pron.ofFirst(f)===g;});
if(gf.length)first=gf;
}
if(keep)last=[keep];
var r=rngFrom(seed===undefined?(Math.random()*4294967296)>>>0:seed);
for(var i=0;i<6;i++){
var n=r.pick(first)+' '+r.pick(last);
if(n.length<=16)return n;
}
return r.pick(first).slice(0,16);
}


var ATTRS=[
{id:'timing',name:'TIMING',icon:'timing',blurb:'Wider timing windows.',
effect:function(r){return'+'+pct(0.035*r)+' timing windows';}},
{id:'power',name:'POWER',icon:'power',blurb:'More carry. More sixes.',
effect:function(r){return'+'+pct(0.012*r)+' exit speed';}},
{id:'placement',name:'PLACEMENT',icon:'placement',blurb:'Finds gaps, dodges hands.',
effect:function(r){return'\u2212'+pct(0.05*r)+' wayward · \u2212'+pct(0.02*r)+' catches';}},

{id:'nerve',name:'NERVE',icon:'nerve',blurb:'Fewer edges, faster EYE IN, calm in the last over.',
effect:function(r){
return'\u2212'+pct(0.05*r)+' edges · +'+pct(Math.min(0.3,0.025*r))+' EYE IN'+(r>=6?' · no last-over wobble':'');
}},
{id:'running',name:'RUNNING',icon:'running',blurb:'Quicker between the wickets.',
effect:function(r){return'\u2212'+pct(0.025*r)+' run time';}},

{id:'focus',name:'FOCUS',icon:'focus',blurb:'Slow one delivery right down. Limited charges.',always:true,
effect:function(r){
var f=focusFor(r);
return f.charges+' '+plural(f.charges,'charge')+' a match · slow-mo '+(Math.round(f.scale*100)/100)+'×';
}}
];


function focusFor(rank){
var f=careerFn('focusFor',[rank]);
if(f&&isNum(f.charges)&&isNum(f.scale))return f;
var r=clamp(Math.floor(num(rank)),0,10);
return{charges:Math.min(4,1+(r>=3?1:0)+(r>=6?1:0)+(r>=9?1:0)),scale:0.6-0.015*r};
}

function focusNext(eff){
var a=focusFor(eff),b=focusFor(eff+1);
if(b.charges>a.charges)return'NEXT RANK: +1 CHARGE';
return b.scale<a.scale?'NEXT RANK: '+(Math.round(b.scale*100)/100)+'× SLOW-MO':'MAXED OUT';
}

function attrList(){
var list=CD().ATTRS;
if(!Array.isArray(list)|| !list.length)return ATTRS.filter(function(a){return a.id!=='focus';});
return ATTRS.filter(function(a){return list.some(function(x){return x&&x.id===a.id;});});
}
var ATTR_MAX=10,ATTR_EFFECTIVE_MAX=12,RESPEC_COST=250;
function attrPer(a){
var list=CD().ATTRS;
if(Array.isArray(list))for(var i=0;i<list.length;i++)if(list[i]&&list[i].id===a.id&&list[i].per)return list[i].per;
return a.blurb;
}
function respecCost(){var E=CD().ECONOMY;return E&&isNum(E.respecCost)?E.respecCost:RESPEC_COST;}
function attrRank(p,id){return clamp(Math.floor(num(p&&p.attrs&&p.attrs[id],0)),0,ATTR_MAX);}
function attrCost(rank){return rank<5?1:2;}
function gearBonus(p,id){
var total=0;
var eq=(p&&p.equipped)||{};
for(var slot in eq){
if(!hasOwn.call(eq,slot))continue;
var it=itemById(eq[slot]);
var b=it&&it.bat&&it.bat.bonus;
if(b&&isNum(b[id]))total+=b[id];
}
return total;
}
function batBonusText(it){
var b=it&&it.bat&&it.bat.bonus;
if(!b)return'';
var parts=[];
ATTRS.forEach(function(a){if(isNum(b[a.id])&&b[a.id])parts.push('+'+b[a.id]+' '+a.name);});
return parts.join(' · ');
}

function rewardInfo(reward){
if(!reward||typeof reward!=='object')return{icon:'gift',text:'Surprise',sub:''};
if(isNum(reward.coins)&& !reward.bag&& !reward.item)return{icon:'coin',text:'+'+fmtInt(reward.coins),sub:'COINS',coins:reward.coins};
if(reward.bag)return{icon:'bag',text:bagName(reward.bag).replace(/ kit bag$/i,'')+' Bag',sub:'KIT BAG',bag:reward.bag};
if(reward.item){
var it=itemById(reward.item);
return{icon:it?typeMeta(it.type).icon:'gift',text:it?it.name:String(reward.item),sub:it?upper(rarityOf(it)):'ITEM',rarity:it?rarityOf(it):'common',item:it};
}
if(isNum(reward.skillPoints))return{icon:'points',text:'+'+reward.skillPoints,sub:'SKILL '+plural(reward.skillPoints,'POINT')};
return{icon:'gift',text:'Reward',sub:''};
}
function trackAhead(p,n){
var T=CD().TRACK;
var lvl=num(p&&p.level,1);
if(!Array.isArray(T))return[];
return T.filter(function(t){return t&&t.level>lvl;}).sort(function(a,b){return a.level-b.level;}).slice(0,n||3);
}
function achList(){var a=CD().ACHIEVEMENTS;return Array.isArray(a)?a:[];}
function achState(p,id){return(p&&p.achievements&&p.achievements[id])||{progress:0,unlocked:false,claimed:false};}
function achIcon(a){
var k=a&&a.icon;
if(k&&I[k])return k;
var s=String((a&&(a.stat||a.id))||'');
if(/six/.test(s))return'six';
if(/fire/.test(s))return'flame';
if(/bag/.test(s))return'bag';
if(/league|final|trophy/.test(s))return'trophy';
if(/level/.test(s))return'points';
if(/perfect/.test(s))return'timing';
if(/bat/.test(s))return'bat';
if(/star/.test(s))return'star';
return'medal';
}
function claimableChallenges(p){
var d=(p&&p.daily)||{};
var list=(Array.isArray(d.challenges)?d.challenges:[]).concat(d.weekly?[d.weekly]:[]);
return list.filter(function(c){return c&&c.done&& !c.claimed;}).length;
}
function claimableAch(p){
return achList().filter(function(a){var s=achState(p,a.id);return s.unlocked&& !s.claimed;}).length;
}
function unlockedAch(p){return achList().filter(function(a){return achState(p,a.id).unlocked;}).length;}
function loginClaimedToday(p){
var d=(p&&p.daily)||{};
return!d.loginPending&&(d.lastClaimDate===todayStr()||(!!d.date&&d.lastClaimDate===d.date));
}

function loginState(p){
var d=(p&&p.daily)||{};
if(d.loginPending)return{day:clamp(Math.floor(num(d.pendingDay,1)),1,7),claimed:false,due:true};
var claimed=loginClaimedToday(p);
return{day:clamp(Math.floor(num(d.loginDay,1))||1,1,7),claimed:claimed,due: !claimed&&d.loginPending===undefined&& !!p&& !!p.daily};
}


var S={
inited:false,root:null,layer:null,screens:null,modals:null,toasts:null,fx:null,
handlers:{},profile:null,screen:'none',screenEl:null,data:{},stack:[],ui:{},
modalEl:null,modal:null,navSeq:0,slotKey:'',seq:null,bag:null,draft:null,
toastQ:[],toastCur:null,streakQ:[],streakCur:null,streakEl:null,holdUntil:0,resizeT:0,
tabDir:null,
segFrom:{}
};

function call(name){
var fn=S.handlers&&S.handlers[name];
if(typeof fn!=='function')return undefined;
var args=Array.prototype.slice.call(arguments,1);
try{return fn.apply(null,args);}
catch(e){if(window.console)console.error('[TC.CareerUI] handler '+name+' threw',e);}
return undefined;
}
function hasHandler(name){return!!(S.handlers&&typeof S.handlers[name]==='function');}

function act(name,args,fallback){
var before=S.navSeq;
var res=call.apply(null,[name].concat(args||[]));
if(S.navSeq!==before)return res;
if(res&&typeof res==='object'&&res.error){errorToast(res.error);refresh();return res;}
if(fallback)fallback(res);else refresh();
return res;
}
function errorToast(err){
var msg={coins:'Not enough coins.',points:'No skill points left. Level up first.',owned:'You already own that.',max:'Already at the maximum.',
unavailable:'The shop just restocked. Have another look.',restocked:'The shop just restocked. Have another look.'}[err];
toast('info',{text:msg||String(err)});
}
function inputKeys(){try{return!!(TC.UI&&TC.UI.getInputMode&&TC.UI.getInputMode()==='keys');}catch(e){return false;}}


CUI.init=function(rootEl,handlers){
if(handlers)S.handlers=handlers;
if(S.inited){
if(rootEl&&rootEl!==S.root){S.root=rootEl;ensureMounted();}
return CUI;
}
S.inited=true;
S.root=rootEl||document.getElementById('ui-root')||document.body;
S.layer=h('div','tc-ui cui',{'data-cui':''});
var defs=h('div','tc-defs',{'aria-hidden':'true',html:
'<svg width="0" height="0" focusable="false"><defs>'+
'<linearGradient id="cuig-lime" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEFF9A"/><stop offset=".45" stop-color="#C8F03C"/><stop offset="1" stop-color="#86B41A"/></linearGradient>'+
'<linearGradient id="cuig-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D23446"/><stop offset=".55" stop-color="#B81E2A"/><stop offset="1" stop-color="#8E1520"/></linearGradient>'+
'<linearGradient id="cuig-cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFCF2"/><stop offset=".6" stop-color="#F4ECD8"/><stop offset="1" stop-color="#D9CBA6"/></linearGradient>'+
'<linearGradient id="cuig-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A0"/><stop offset=".5" stop-color="#F2C230"/><stop offset="1" stop-color="#C98E14"/></linearGradient>'+
'</defs></svg>'});
S.screens=h('div','cui-screens');
S.modals=h('div','cui-modals');
S.toasts=h('div','cui-toasts',{'aria-live':'polite'});
S.fx=h('div','cui-fx',{'aria-hidden':'true'});
append(S.layer,[defs,S.screens,S.modals,S.toasts,S.fx]);
ensureMounted();
window.addEventListener('resize',onResize);
window.addEventListener('orientationchange',onResize);
return CUI;
};
function ensureMounted(){
if(!S.layer)return;
if(!S.root|| !document.body.contains(S.root))S.root=document.getElementById('ui-root')||document.body;
if(S.layer.parentNode!==S.root)S.root.appendChild(S.layer);
}
function onResize(){
clearTimeout(S.resizeT);
S.resizeT=later(function(){
if(S.screenEl&&typeof S.screenEl.__resize==='function'){try{S.screenEl.__resize();}catch(e){warn('resize',e);}}
notifySlot();
positionToasts();
},90);
}


var BUILDERS={};
var ROOT_SCREENS={hub:1,rewards:1};
var LABELS={
hub:'Cap Tour hub',create:'Create your cricketer',league:'League',brief:'Match brief',rewards:'Match rewards',
bags:'Kit bags',bagopen:'Opening a kit bag',locker:'Locker',challenges:'Challenges',achievements:'Achievements',trial:'Daily trial'
};

function show(name,data){
if(!S.inited)CUI.init();
ensureMounted();
data=data||{};
if(data.profile)S.profile=data.profile;
if(name==='login'){openLogin(data);return;}
if(!name||name==='none'){hide();return;}
if(!BUILDERS[name]){warn('unknown screen '+name);return;}
var nav='fade';
if(ROOT_SCREENS[name]||(name==='create'&& !data.editing))S.stack=[];
else if(S.screen!=='none'&&S.screen!==name&&S.screen!=='bagopen'&&S.screen!=='rewards'){S.stack.push({name:S.screen,data:S.data});nav='fwd';}
if(S.stack.length>12)S.stack.splice(0,S.stack.length-12);
if(name==='bagopen')nav='pop';
render(name,data,{nav:nav});
}
function captureState(el){
var out={scroll:{},focus:null};
if(!el)return out;
var list=el.querySelectorAll('[data-scroll]');
for(var i=0;i<list.length;i++)out.scroll[list[i].getAttribute('data-scroll')]=[list[i].scrollTop,list[i].scrollLeft];
var a=document.activeElement;
if(a&&el.contains(a)&&a.getAttribute('data-fid'))out.focus=a.getAttribute('data-fid');
return out;
}
function restoreState(el,st){
if(!st)return;
var list=el.querySelectorAll('[data-scroll]');
for(var i=0;i<list.length;i++){
var v=st.scroll[list[i].getAttribute('data-scroll')];
if(v){list[i].scrollTop=v[0];list[i].scrollLeft=v[1];}
}
if(st.focus){
var f=el.querySelector('[data-fid="'+st.focus.replace(/"/g,'')+'"]');
if(f){try{f.focus({preventScroll:true});}catch(e){f.focus();}}
}
}
function render(name,data,opts){
opts=opts||{};
S.navSeq++;
stopSequences();
var old=S.screenEl;
var keep=opts.keep?captureState(old):null;
S.screen=name;
S.data=data||{};
var el;
try{el=BUILDERS[name](S.data);}
catch(e){
if(window.console)console.error('[TC.CareerUI] building '+name+' failed',e);
el=h('div',null,null,h('div','cui-fail',null,[h('p',null,{text:'Something went wrong opening this screen. Go back and try again.'}),
btn('btn-secondary','BACK',function(){back();})]));
}
el.classList.add('tc-screen','cui-screen','cui-screen--'+name);
el.setAttribute('role','dialog');
el.setAttribute('aria-label',LABELS[name]||name);

var nav=opts.nav||'fade';
el.setAttribute('data-nav',nav);

if(!opts.instant){
var lists=el.querySelectorAll('.cui-tiles, .cui-chs, .cui-achs, .cui-items, .cui-bags, .cui-shop, .cui-attrs, .cui-track-row');
for(var li=0;li<lists.length;li++)lists[li].classList.add('tx-stagger');
}

if(opts.instant&&S.tabDir){el.setAttribute('data-tab',S.tabDir);S.tabDir=null;}
S.screens.appendChild(el);
S.screenEl=el;
if(old&&old.__ro){try{old.__ro.disconnect();}catch(e){}old.__ro=null;}
if(old){
if(opts.instant)removeEl(old);
else{
old.classList.remove('is-in');
old.setAttribute('data-nav-out',nav);
old.classList.add('is-leaving');
old.setAttribute('aria-hidden','true');
later(function(){removeEl(old);},reducedMotion()?0:220);
}
}
if(opts.instant)el.classList.add('is-in','is-instant');
else{
try{TC.UI.calmIn(el);}catch(eC){}
void el.offsetWidth;el.classList.add('is-in');
}
toggle(S.layer,'has-screen',true);
if(keep)restoreState(el,keep);
if(typeof el.__mounted==='function'){
var first= !keep;
raf(function(){if(S.screenEl===el){try{el.__mounted(first);}catch(e){warn('mounted '+name,e);}}});
}
if(!keep&&inputKeys()){
var primary=el.querySelector('[data-primary]');
if(primary){try{primary.focus({preventScroll:true});}catch(e){primary.focus();}}
}
if(!opts.instant)call('onScreen',name);
notifySoon();
}
function refresh(){
if(S.screen==='none'|| !BUILDERS[S.screen])return;
if(S.screen==='rewards'||S.screen==='bagopen'){syncCoinPills();return;}
render(S.screen,S.data,{instant:true,keep:true});
}
function stopSequences(){
if(S.seq){S.seq.cancel();S.seq=null;}
if(S.bag){S.bag.cancel();S.bag=null;}
}
function hide(){
if(!S.inited)return;
S.navSeq++;
stopSequences();
closeModal(true);
var old=S.screenEl;
S.screenEl=null;
S.screen='none';
S.stack=[];
toggle(S.layer,'has-screen',false);
if(old&&old.__ro){try{old.__ro.disconnect();}catch(e){}old.__ro=null;}
if(old){
old.classList.remove('is-in');
old.classList.add('is-leaving');
later(function(){removeEl(old);},reducedMotion()?0:220);
}
notifySoon();
}
function back(){
if(!S.inited)return false;
if(S.modalEl){modalBack();return true;}
if(S.screen==='none')return false;
if(S.screen==='bagopen'&&S.bag&& !S.bag.isDone()){S.bag.skipAll();return true;}
if(S.screen==='rewards'){
if(S.seq&& !S.seq.done){S.seq.skip();return true;}
sfx('ui_back');
act('onHub',[],function(){show('hub',{});});
return true;
}
sfx('ui_back');
goBack();
return true;
}
function goBack(){
keepCreateLook();
var prev=S.stack.pop();
if(prev){render(prev.name,prev.data,{nav:'back'});return;}
var from=S.screen;
var before=S.navSeq;
call('onBack',from);
if(S.navSeq===before&&from!=='hub'&&from!=='create'&&S.profile)show('hub',{});
}
function syncCoinPills(){
var p=S.profile||{};
var list=S.layer?S.layer.querySelectorAll('[data-coins]'):[];
for(var i=0;i<list.length;i++)setText(list[i].querySelector('b'),fmtInt(p.coins));
}


function previewSlot(){
if(!S.screenEl||S.screen==='none')return null;
var el=S.screenEl.querySelector('[data-preview]');
if(!el|| !el.getClientRects().length)return null;
var r=el.getBoundingClientRect();
if(r.width<24||r.height<24)return null;
return r;
}


var FACE_SLOTS={helmet:1,headwear:1,glasses:1,hair:1,hairColor:1,facialHair:1};
function previewFocus(){
if(S.screen==='create'){
var z=S.ui.create&&S.ui.create.zoom;
if(z==='face'||z==='body')return z;
var t=S.ui.create&&S.ui.create.tab;return t==='hair'||t==='face'||t==='eyes'?'face':'body';
}
if(S.screen==='locker'){var L=S.ui.locker||{};return L.mode!=='attrs'&&FACE_SLOTS[L.slot]?'face':'body';}
return'body';
}
function notifySlot(){
var r=previewSlot();

var key=(r?[r.left,r.top,r.width,r.height].map(Math.round).join(','):'none')+'|'+previewFocus();
if(key===S.slotKey)return;
S.slotKey=key;
call('onPreviewSlot',r);
}
function notifySoon(){raf(function(){raf(notifySlot);});later(notifySlot,280);}


function btn(cls,content,onActivate,opts){
opts=opts||{};
var el=h('button','btn '+cls,{type:'button','aria-label':opts.label||null,'data-fid':opts.fid||null},content);
if(opts.disabled){el.setAttribute('aria-disabled','true');el.classList.add('is-disabled');}
el.addEventListener('click',function(ev){
ev.stopPropagation();
if(el.getAttribute('aria-disabled')==='true'){if(opts.onDisabled)opts.onDisabled();else sfx('ui_back');return;}
sfx(opts.back?'ui_back':(opts.sound||'ui_tap'));
onActivate(ev,el);
});
return el;
}

function tap(cls,attrs,kids,onActivate,sound){
attrs=attrs||{};
attrs.type='button';
var el=h('button',cls+' tx-press',attrs,kids);
el.addEventListener('click',function(ev){ev.stopPropagation();sfx(sound||'ui_tap');onActivate(ev,el);});
return el;
}
function confirmBtn(cls,content,confirmText,onConfirm,opts){
var armed=false,t=0;
var label=h('span','btn-label',{text:content});
var el=btn(cls,[opts&&opts.icon?icon(opts.icon):null,label],function(){
if(armed){armed=false;clearTimeout(t);el.classList.remove('is-armed');setText(label,content);onConfirm();return;}
armed=true;
el.classList.add('is-armed');
setText(label,confirmText);
t=later(function(){armed=false;el.classList.remove('is-armed');setText(label,content);},3200);
},opts);
return el;
}
function coinPill(n,cls){
return h('div','cui-pill cui-pill--coins '+(cls||''),{'data-coins':'','aria-label':fmtInt(n)+' coins'},[coinIcon(),h('b','num',{text:fmtInt(n)})]);
}
function backBtn(label){
return btn('btn-icon cui-back',icon('back'),function(){goBack();},{label:label||'Back',back:true});
}

function topBar(title,right,opts){
opts=opts||{};
return h('div','cui-bar',null,[
opts.noBack?null:backBtn(),
h('h2','cui-bar-title',null,h('span','cui-bar-slab',null,h('span',null,{text:title}))),
h('div','cui-bar-right',null,right||null)
]);
}

function panelScreen(o){
var head=h('div','panel-head cui-head'+(String(o.title||'').length>11?' is-long':''),null,[
o.noBack?null:btn('btn-icon panel-back',icon('back'),function(){goBack();},{label:'Back',back:true}),
h('h2','panel-title',{text:o.title}),
o.right?h('div','cui-head-right',null,o.right):null
]);
var body=h('div','panel-body cui-body '+(o.bodyCls||''),{'data-scroll':o.scrollKey||'body'},o.body);
var panel=h('div','panel cui-panel '+(o.cls||''),null,[head,o.sub||null,body,
o.foot?h('div','panel-foot cui-foot '+(o.footCls||''),null,o.foot):null]);
var root=h('div','cui-scrim-screen',null,panel);
root.__body=body;
return root;
}


function segmented(items,value,onChange,ariaLabel,cls){
var group=h('div','seg '+(cls||''),{role:'tablist','aria-label':ariaLabel||null});
var els=[];
var ind=null;
var key=ariaLabel||'';
function indexOf(id){for(var k=0;k<items.length;k++)if(String(items[k].id)===String(id))return k;return-1;}
function select(id,focus){
value=id;
var cur=null;
els.forEach(function(b){
var on=b.getAttribute('data-id')===String(id);
toggle(b,'is-on',on);
b.setAttribute('aria-selected',on?'true':'false');
b.setAttribute('tabindex',on?'0':'-1');
if(on)cur=b;
if(on&&focus)b.focus();
});
if(ind)ind.update(cur);
}
function pick(id,focus){
var from=indexOf(value),to=indexOf(id);
S.segFrom[key]=from;
S.tabDir=to>from?'r':'l';
sfx('ui_tap');select(id,focus);onChange(id);

delete S.segFrom[key];
S.tabDir=null;
}
items.forEach(function(it,i){
var b=h('button','seg-btn',{type:'button',role:'tab','data-id':String(it.id),'data-fid':'seg-'+key+'-'+it.id},it.label);
b.addEventListener('click',function(ev){
ev.stopPropagation();
if(String(value)===String(it.id))return;
pick(it.id,false);
});
b.addEventListener('keydown',function(ev){
var dir=ev.key==='ArrowRight'?1:ev.key==='ArrowLeft'? -1:0;
if(!dir)return;
ev.preventDefault();ev.stopPropagation();
var n=items[(i+dir+items.length)%items.length];
pick(n.id,true);
});
els.push(b);
group.appendChild(b);
});
select(value);
var F=fx();
if(F&&F.indicator){
var from=S.segFrom[key];
delete S.segFrom[key];
ind=F.indicator(group,{from:isNum(from)&&from>=0?from:undefined});
}
return group;
}
function switchBtn(on,label,onChange){
var el=h('button','switch',{type:'button',role:'switch','aria-checked':on?'true':'false','aria-label':label,'data-fid':'sw-'+label},[
h('span','switch-track',null,h('span','switch-thumb')),
h('span','switch-txt',{text:on?'ON':'OFF'})
]);
el.addEventListener('click',function(ev){
ev.stopPropagation();
on= !on;
sfxAlt('ui_toggle','ui_tap');
el.setAttribute('aria-checked',on?'true':'false');
setText(el.lastChild,on?'ON':'OFF');
onChange(on);
});
return el;
}
function bar(frac,cls,label){
frac=clamp(num(frac),0,1);
var fill=h('span','cui-meter-fill',{style:{width:(frac*100).toFixed(1)+'%'}});
var el=h('span','cui-meter '+(cls||''),{role:'progressbar','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':String(Math.round(frac*100)),'aria-label':label||null},fill);
el.__fill=fill;
return el;
}
function starsRow(arr,cls,newArr){
var el=h('span','cui-stars '+(cls||''),{'aria-label':starCount(arr)+' of 3 stars'});
for(var i=0;i<3;i++)el.appendChild(starIcon((arr[i]?'is-on':'is-off')+(newArr&&newArr[i]?' is-new':'')));
return el;
}
function label(text,right,cls){
return h('h3','sec-label cui-label '+(cls||''),null,[h('span','cui-label-t',{text:text}),right?h('span','cui-label-r',null,right):null]);
}
function kindBadge(kind,cls){
var k=KIND[kind]||KIND.chase;
return h('span','cui-kind cui-kind--'+kind+' '+(cls||''),{title:k.label},icon(k.icon));
}
function kindChip(kind){
var k=KIND[kind]||KIND.chase;
return h('span','cui-chiplabel cui-chiplabel--'+kind,null,[icon(k.icon),h('span',null,{text:k.label})]);
}
function rewardChip(reward,cls){
var r=rewardInfo(reward);
return h('span','cui-reward '+(r.rarity?'r-'+r.rarity+' ':'')+(cls||''),null,[
r.icon==='coin'?coinIcon():icon(r.icon),h('b','num',{text:r.text}),r.sub&&r.icon!=='coin'?h('small',null,{text:r.sub}):null
]);
}
function portraitImg(appearance,cls,opts){
var img=h('img','cui-portrait '+(cls||''),{alt:'',draggable:'false'});
img.setAttribute('src',portraitSVG(appearance,opts));
return img;
}


function myPortrait(cls,prof){
var look=prof?(careerFn('effectiveAppearance',[prof])||prof.appearance||null):myLook(true);
var club=CD().CLUB;
var kit=clubKit((club&&club.team)||'WST',club&&club.name)||null;
var G=TC.Game;
if(look&&G&&typeof G.portraitFor==='function'){
var url='';
try{url=G.portraitFor(look,{kit:kit,size:96,headwear:look.fieldHeadwear||'none'});}catch(e){url='';}
if(url){
var img=h('img','cui-portrait '+(cls||''),{alt:'',draggable:'false'});
img.setAttribute('src',url);
return img;
}
}
return portraitImg(look,cls,{bg:'#1E3563',shirt:kit&&kit.shirt});
}
function levelRing(level,frac,cls,portrait){
var R=27,C=2*Math.PI*R;
frac=clamp(num(frac),0,1);
var el=h('div','cui-ring '+(cls||''),{'aria-label':'Level '+level});
el.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="'+R+'" class="cui-ring-bg"/>'+
'<circle cx="32" cy="32" r="'+R+'" class="cui-ring-fg" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+(C*(1-frac)).toFixed(2)+'" transform="rotate(-90 32 32)"/></svg>';
if(portrait)el.appendChild(portrait);
el.appendChild(h('span','cui-ring-lv num',{text:String(level)}));
el.__set=function(f){
var c=el.querySelector('.cui-ring-fg');
if(c)c.setAttribute('stroke-dashoffset',(C*(1-clamp(f,0,1))).toFixed(2));
};
return el;
}
function rivalCard(L,fixture,p,compact,eyebrow){
var r=L&&L.rival;
if(!r)return null;
var rivalFx=null;
fxList(L).forEach(function(f){if(f.kind==='rival')rivalFx=f;});
var beaten=rivalFx?isWon(p,rivalFx.id):false;
var sig=rivalSignature(r);
var taunts=Array.isArray(r.taunts)?r.taunts:[];
var taunt=taunts.length?taunts[hashStr(todayStr()+r.name)%taunts.length]:'';
if(TC.Pron&&taunt)taunt=TC.Pron.fill(taunt,null,{own:p||'m'});
var prize=itemById(r.item||r.itemId||r.reward);
return h('div','cui-rival'+(compact?' is-compact':'')+(beaten?' is-beaten':''),null,[
h('div','cui-rival-pic',null,[portraitImg(r.look||lookFromSeed(r.name),'',{shirt:clubKit(r.team,r.name).shirt,bg:'#7A1018'})]),
h('div','cui-rival-txt',null,[
h('span','cui-eyebrow',{text:eyebrow||(beaten?'RIVAL · BEATEN':'LEAGUE RIVAL')}),
h('span','cui-rival-name',{text:r.name||'The Rival'}),
h('span','cui-rival-meta',null,[
r.type||r.bowl?h('span','pill pill--'+(r.type||r.bowl),{text:typeLabel(r.type||r.bowl)}):null,
sig?h('span','cui-rival-sig num',{text:sig}):null
]),
!compact&&taunt?h('span','cui-rival-taunt',{text:'\u201c'+taunt+'\u201d'}):null,
!compact&&prize?h('span','cui-rival-prize',null,[icon(typeMeta(prize.type).icon),h('span',null,{text:(beaten?'Won: ':'Beat them for: ')+prize.name})]):null
]),
beaten?h('span','cui-stamp cui-stamp--beaten',{text:'BEATEN'}):null
]);
}


function recordBits(p){
var rec=(p&&p.records)||{},st=(p&&p.stats)||{};
var fmtRec=function(v){
if(isNum(v))return fmtInt(v);
if(v&&typeof v==='object'&&isNum(v.runs))return v.runs+(isNum(v.balls)?' ('+v.balls+')':'');
return null;
};
var cand=[
['BEST',rec.highestScore!==undefined?rec.highestScore:rec.bestScore!==undefined?rec.bestScore:st.bestScore],
['MOST SIXES',rec.mostSixes],['ON FIRE',rec.longestOnFire],['BEST CHASE',rec.bestChase],['TRIAL',rec.trialBest]
];
var out=[];
cand.forEach(function(c){var v=fmtRec(c[1]);if(v!==null&&v!=='0')out.push([c[0],v]);});
return out.slice(0,3);
}
function editLook(){
act('onEditLook',[],function(){show('create',{editing:true});});
}
function hubTile(id,ic,title,sub,badge,onTap,extraCls){
return tap('cui-tile cui-tile--'+id+(extraCls?' '+extraCls:''),{'aria-label':title+(sub&&typeof sub==='string'?', '+sub:'')+(badge?', '+badge+' to claim':''),'data-fid':'tile-'+id},[
h('span','cui-tile-ic',null,icon(ic)),
h('span','cui-tile-txt',null,[h('span','cui-tile-t',{text:title}),h('span','cui-tile-sub',null,sub)]),
badge?h('span','cui-badge num',{text:Number(badge)>9?'9+':String(badge)}):null
],onTap);
}
BUILDERS.hub=function(d){
var p=S.profile||{};
var lvl=clamp(Math.floor(num(p.level,1)),1,MAX_LEVEL);
var need=xpToNext(lvl),xp=num(p.xp);
var frac=lvl>=MAX_LEVEL?1:xp/need;
var sp=num(p.skillPoints);
var face=d.portrait?h('img','cui-portrait',{alt:'',src:d.portrait}):myPortrait();

var chip=tap('cui-profile',{'aria-label':(p.name||'You')+', level '+lvl+'. Open skills','data-fid':'profile'},[
levelRing(lvl,frac,'cui-profile-ring',face),
h('span','cui-profile-txt',null,[
h('span','cui-eyebrow cui-profile-mode',{text:'CAP TOUR'}),h('span','cui-profile-name',{text:p.name||'You'}),
h('span','cui-profile-xp',null,[bar(frac,'cui-meter--xp','Experience'),
h('span','cui-profile-xpn num',{text:lvl>=MAX_LEVEL?'MAX LEVEL':fmtInt(xp)+' / '+fmtInt(need)+' XP'})])
])
],function(){show('locker',{mode:'attrs'});});

var barEl=h('div','cui-bar cui-bar--hub',null,[
btn('btn-icon cui-back',icon('home'),function(){goBack();},{label:'Back to title',back:true}),
chip,
h('div','cui-bar-right',null,coinPill(p.coins))
]);

var recs=recordBits(p);
var loginDue=d.loginDue!==undefined? !!d.loginDue:loginState(p).due;
var stage=h('div','cui-stage cui-hub-stage',null,[
h('div','cui-preview',{'data-preview':'','aria-hidden':'true'}),

h('div','cui-toast-anchor',{'data-toast-anchor':'','aria-hidden':'true'}),
h('div','cui-stage-tools',null,[
loginDue?tap('cui-stage-pill cui-stage-pill--gift',{'aria-label':'Claim your daily reward','data-fid':'gift'},[icon('gift'),h('span',null,{text:'DAILY REWARD'})],function(){openLogin({});}):h('span'),
btn('btn-icon cui-stage-btn',icon('pencil'),editLook,{label:'Edit look'})
]),
recs.length?h('div','cui-records num',null,recs.map(function(r){return h('span','cui-rec',null,[h('small',null,{text:r[0]}),h('b',null,{text:r[1]})]);})):null
]);


var nx=d.nextFixtureId?findFixture(d.nextFixtureId):nextFixture(p);
var hero;
if(nx){
var f=nx.fixture,st=leagueStatus(p,nx.li);
var cont=function(){act('onContinue',[],function(){show('brief',{fixtureId:f.id});});};
var go=btn('btn-primary cui-hero-go',[h('span',null,{text:nx.replay?'REPLAY':'CONTINUE'}),icon('play','btn-play-ic')],cont,{fid:'continue'});
go.setAttribute('data-primary','');
hero=h('section','cui-hero',{'aria-label':'Next fixture'},[
h('div','cui-hero-top',null,[
h('span','cui-eyebrow',{text:upper(nx.league.name)+' · '+(nx.isFinal?'THE FINAL':'FIXTURE '+nx.number+'/'+nx.regular)}),
h('span','cui-hero-lstars num',null,[starIcon('is-on'),h('span',null,{text:st.stars+'/'+st.maxStars})])
]),
h('div','cui-hero-main',null,[
kindBadge(kindOf(f),'cui-kind--lg'),
h('div','cui-hero-txt',null,[h('h3','cui-hero-title',{text:f.title||'Next fixture'}),f.blurb?h('p','cui-hero-blurb',{text:f.blurb}):null]),
starsRow(starArr(progressOf(p,f.id)),'cui-stars--sm cui-hero-stars')
]),
h('div','cui-hero-foot',null,[
btn('btn-secondary cui-hero-map',[icon('map'),h('span',null,{text:'MAP'})],function(){show('league',{leagueIdx:nx.li});},{label:'League map'}),
go
])
]);
}else{
hero=h('section','cui-hero cui-hero--empty',null,[h('p','cui-hero-blurb',{text:'The fixture list is still being typed up by the club secretary.'})]);
}


var daily=p.daily||{};
var tr=daily.trial||{};
var today=rulesDay(p);
var trialDone= !!(tr.completed&&(tr.date===today||tr.lastCompletedDate===today));
var streak=num(tr.streak);
var chList=Array.isArray(daily.challenges)?daily.challenges:[];
var chDone=chList.filter(function(c){return c&&(c.done||c.claimed);}).length;
var cheapest=bagList().reduce(function(m,b){return Math.min(m,b.price);},Infinity);
var bagsOwned=bagList().reduce(function(m,b){return m+ownedBags(p,b.id);},0);
var tiles=h('div','cui-tiles',null,[
hubTile('trial','stopwatch','DAILY TRIAL',
trialDone?[icon('check','cui-tile-okic'),'DONE TODAY']:streak>0?[icon('flame','cui-tile-flame'),h('b','num',{text:String(streak)}),' DAY STREAK']:'NEW TODAY',
0,function(){show('trial',{});},trialDone?'is-done':streak>0?'is-hot':''),
hubTile('challenges','list','CHALLENGES',[h('b','num',{text:chDone+'/'+(chList.length||3)}),' DONE'],claimableChallenges(p),function(){show('challenges',{});}),
hubTile('bags','bag','KIT BAGS',bagsOwned?[h('b','num',{text:String(bagsOwned)}),' TO OPEN']:isFinite(cheapest)?[coinIcon('cui-tile-coin'),h('b','num',{text:fmtInt(cheapest)}),' +']:'SHOP',bagsOwned,function(){show('bags',{});}),
hubTile('locker','shirt','LOCKER',sp>0?[h('b','num',{text:String(sp)}),' SKILL '+plural(sp,'PT')]:'GEAR & SKILLS',sp>0?sp:0,function(){show('locker',{mode:sp>0?'attrs':'gear'});}),
hubTile('achievements','medal','AWARDS',[h('b','num',{text:unlockedAch(p)+'/'+achList().length})],claimableAch(p),function(){show('achievements',{});}),
hubTile('quick','bolt','PLAY NOW','PURE SKILL',0,function(){act('onQuickPlay',[],function(){});})
]);


var ahead=trackAhead(p,3);
var track=h('section','cui-track',{'aria-label':'Cap Track: next rewards'},[
h('div','cui-track-head',null,[h('span','cui-track-t',{text:'CAP TRACK'}),h('span','cui-track-sub num',{text:lvl>=MAX_LEVEL?'COMPLETE':'NEXT 3 LEVELS'})]),
ahead.length?h('div','cui-track-row',null,ahead.map(function(t,i){
var r=rewardInfo(t.reward);
return h('div','cui-track-card'+(i===0?' is-next':'')+(r.rarity?' r-'+r.rarity:''),null,[
h('span','cui-track-lv num',{text:'LV '+t.level}),
r.icon==='coin'?coinIcon('cui-track-ic'):icon(r.icon,'cui-track-ic'),
h('span','cui-track-txt',{text:r.icon==='coin'?r.text:r.text}),
r.sub&&r.icon!=='coin'?h('small','cui-track-sub2',{text:r.sub}):null
]);
})):h('p','cui-track-none',{text:'Track complete. Nothing left but pride.'})
]);

return h('div','cui-full cui-hub',null,[
h('div','cui-scrim cui-scrim--top',{'aria-hidden':'true'}),
h('div','cui-scrim cui-scrim--bottom',{'aria-hidden':'true'}),
h('div','cui-hub-grid',null,[
h('div','cui-hub-a',null,[barEl,stage]),
h('div','cui-hub-b',{'data-scroll':'hub'},[hero,tiles,track])
])
]);
};




function looksFree(){
var F=TC.Config&&TC.Config.FEATURES,P=TC.Params||{};
if(S.handlers&&S.handlers.__pro)return true;
if(P.tour!==undefined&&P.tour!=='0')return false;
return!!(F&&F.tonkTour===false);
}


function creatorOptions(p){
var C=CD().CREATOR||{},free=looksFree();
var E=lookEnums();
function hexList(list,fallback){
return Array.isArray(list)&&list.length?list.filter(function(x){return safeColor(x,null);}).map(function(x,i){return{name:String(i+1),hex:x};}):fallback;
}
var o={
skin:hexList(C.skin,skinTones()),
hairColor:hexList(C.hairColor,hairColors()),
hair:(Array.isArray(C.hair)?C.hair:E.hair).slice(),
brows:(Array.isArray(C.brows)?C.brows:E.brows).slice(),
facialHair:(Array.isArray(C.facialHair)?C.facialHair:E.facialHair).slice(),
glasses:(Array.isArray(C.glasses)?C.glasses:E.glasses).slice(),
locked:{hair:[],facialHair:[],glasses:[],hairColor:[],brows:[]},
lid:Array.isArray(C.lid)&&C.lid.length===2?C.lid:[0.2,0.7],
nameMax:isNum(C.nameMax)?C.nameMax:16
};
var hasHex=function(list,hex){for(var i=0;i<list.length;i++)if(String(list[i].hex).toLowerCase()===String(hex).toLowerCase())return true;return false;};
items().forEach(function(it){
var key=it&&(it.type==='hair'||it.type==='facialHair'||it.type==='glasses'||it.type==='hairColor')?it.type:null;
if(!key|| !it.look)return;
var v=it.look[key];
if(!v)return;
var own=free||owns(p,it.id);
if(key==='hairColor'){
if(hasHex(o.hairColor,v))return;
if(own)o.hairColor.push({name:it.name,hex:v,item:it});
else if(!hasHex(o.locked.hairColor,v))o.locked.hairColor.push({name:it.name,hex:v,item:it});
return;
}
if(o[key].indexOf(v)>=0)return;
if(own){o[key].push(v);o.locked[key]=o.locked[key].filter(function(x){return x.v!==v;});}
else if(!o.locked[key].some(function(x){return x.v===v;}))o.locked[key].push({v:v,item:it});
});
o.locked.hairColor=o.locked.hairColor.filter(function(x){return!hasHex(o.hairColor,x.hex);});


['hair','facialHair','brows'].forEach(function(k){
NEW_FREE_LOOKS[k].forEach(function(v){
if(E[k].indexOf(v)<0||o[k].indexOf(v)>=0)return;
o[k].push(v);
o.locked[k]=o.locked[k].filter(function(x){return x.v!==v;});
});
});
charPalette('skin').forEach(function(c){if(!hasHex(o.skin,c.hex))o.skin.push({name:c.name,hex:c.hex});});
o.skin.sort(function(a,b){return hexLight(b.hex)-hexLight(a.hex);});
charPalette('hair').forEach(function(c){if(!hasHex(o.hairColor,c.hex))o.hairColor.push({name:c.name,hex:c.hex});});
o.locked.hairColor=o.locked.hairColor.filter(function(x){return!hasHex(o.hairColor,x.hex);});



var nat=[],grey=[],dyes=[];
o.hairColor.forEach(function(c){(c.item?dyes:isGreyHex(c.hex)?grey:nat).push(c);});
var byLight=function(a,b){return hexLight(a.hex)-hexLight(b.hex);};
nat.sort(byLight);grey.sort(byLight);
o.hairColor=nat.concat(grey,dyes);
o.hairNatural=nat.length?nat:o.hairColor;
o.build=E.build.slice();

var CE=(TC.Characters&&TC.Characters.ENUMS)||{};
o.headShape=Array.isArray(CE.headShape)&&CE.headShape.length?CE.headShape.slice():['round','long','square'];
o.mouth=Array.isArray(CE.mouth)&&CE.mouth.length?CE.mouth.slice():['flat','smirk','frown'];
return o;
}

function isGreyHex(hex){
var m= /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex||''));
if(!m)return false;
var r=parseInt(m[1],16),g=parseInt(m[2],16),b=parseInt(m[3],16);
return Math.max(r,g,b)-Math.min(r,g,b)<24&&hexLight(hex)>=90;
}
function pickW(r,list){return list[Math.floor(r()*list.length)];}


var WOMEN_HAIR=['bob','ponytail','long','curtains','afro','bun','curly','long_curly'];


var LONG_HAIR=['bob','ponytail','long','bun','long_curly','high_pony','plait','top_bun','pixie'];


function pickBy(r,list,w){
var tot=0,i,ws=[],up={};
for(var h0 in w||{})if(hasOwn.call(w,h0))up[String(h0).toUpperCase()]= +w[h0]||0;
for(i=0;i<list.length;i++){var x=up[String(list[i]&&list[i].hex||list[i]).toUpperCase()]||0;ws.push(x>0?x:0);tot+=ws[i];}
if(!(tot>0))return pickW(r,list);
var u=r()*tot;
for(i=0;i<list.length;i++){u-=ws[i];if(u<=0&&ws[i]>0)return list[i];}
for(i=list.length-1;i>=0;i--)if(ws[i]>0)return list[i];
return pickW(r,list);
}



var PD_SKIN={porcelain:'#F3D7C2',fair:'#F1C9A5',tan:'#E0AC80',olive:'#C68A5E',brown:'#8D5A3B',deep:'#5C3A26'};
function lookWeights(nation){
var R=TC.Region,w=null,nat=null;
try{
if(nation&&R&&typeof R.looks==='function')w=R.looks(nation);
if(!w&&nation&&TC.ProData&&typeof TC.ProData.nation==='function')nat=TC.ProData.nation(nation);
if(!w&&nat&&nat.skin){var sk={};for(var k in nat.skin)if(hasOwn.call(nat.skin,k)&&PD_SKIN[k])sk[PD_SKIN[k]]=nat.skin[k];w={skin:sk,hair:null};}
if(!w&& !nation&&R&&typeof R.regionLooks==='function')w=R.regionLooks();
}catch(e){w=null;}
return w;
}


function randomLook(opts,g,young0,w){
var o=opts||creatorOptions(S.profile);
var base=null;
try{if(TC.Characters&&TC.Characters.randomAppearance)base=TC.Characters.randomAppearance(Math.random);}catch(e){base=null;}
if(!base)base=lookFromSeed(Math.random());
var r=Math.random;



var young=young0===true||young0===false?young0: !!(S.handlers&&S.handlers.__pro);

var gt=g==='f'?'f':'m',LT=TC.LookTags;
if(LT)o={skin:o.skin,hairColor:o.hairColor,hairNatural:o.hairNatural,glasses:o.glasses,lid:o.lid,hair:LT.list(gt,'hair',o.hair),
brows:LT.list(gt,'brows',o.brows),facialHair:LT.list(gt,'facialHair',o.facialHair),build:LT.list(gt,'build',o.build||[])};
var hairs=young?o.hair.filter(function(x){return x!=='receding'&&x!=='bald';}):o.hair;
if(g!=='f')hairs=hairs.filter(function(x){return LONG_HAIR.indexOf(x)<0;});
base.skin=(w&&w.skin?pickBy(r,o.skin,w.skin):pickW(r,o.skin)).hex;
base.hair=pickW(r,hairs.length?hairs:o.hair);
base.hairColor=(w&&w.hair?pickBy(r,o.hairNatural||o.hairColor,w.hair):pickW(r,o.hairNatural||o.hairColor)).hex;
delete base.browColor;
base.brows=pickW(r,o.brows);
base.facialHair= !young&&r()<0.35?pickW(r,o.facialHair):'none';
if(g==='f'){
var wh=o.hair.filter(function(x){return WOMEN_HAIR.indexOf(x)>=0;}),wb=o.build?o.build.filter(function(x){return x!=='stocky';}):[];
if(wh.length)base.hair=pickW(r,wh);
base.facialHair='none';
if(wb.length)base.build=pickW(r,wb);
}
var specs=young?o.glasses.filter(function(x){return x!=='shades';}):o.glasses;
base.glasses=r()<0.2?pickW(r,specs.length?specs:o.glasses):'none';
base.eyes=base.eyes||{};
base.eyes.lid=Math.round((0.3+r()*0.34)*100)/100;
base.eyes.bags=Math.round(r()*(young?0.25:0.7)*100)/100;
base.eyes.bloodshot= !young&&r()<0.3?0.62:0;
base.headwear='none';


if(g==='f'&&TC.WomenLook){
TC.WomenLook.apply(base,'cr:'+r());
if(o.hair.indexOf(base.hair)<0){var wh2=o.hair.filter(function(x){return TC.WomenLook.HAIR.indexOf(x)>=0;});if(wh2.length)base.hair=pickW(r,wh2);}
if(o.brows.indexOf(base.brows)<0)base.brows='thin';
if(young)base.eyes.bloodshot=0;
}else delete base.g;
if(LT)LT.fix(base,gt);
return base;
}




function genderLook(a,g){
var T=TC.LookTags;
if(!T|| !a)return a;
var w=g==='f'||(g!=='m'&& !!(TC.WomenLook&&TC.WomenLook.is(a)));
if(!w)delete a.g;
T.fix(a,w?'f':'m');
return a;
}
function tidyLook(a,lid){
var out=a;
try{if(TC.Characters&&TC.Characters.normalizeAppearance)out=TC.Characters.normalizeAppearance(a);}catch(e){out=a;}
if(out===a)out=normLook(a);
lid=lid||[0.2,0.7];
out.eyes.lid=clamp(num(out.eyes.lid,0.45),lid[0],lid[1]);
out.headwear='none';
return out;
}



function keepCreateLook(){
var d=S.screen==='create'?S.data:null,D=d&&d.__draft;
if(!D||d.editing|| !d.draft|| !D.appearance)return;
S.createKeep={look:clone(D.appearance),lookAuto: !!D.lookAuto,g:D.g||null,tab:S.ui.create&&S.ui.create.tab};
}
function cleanName(v,max){return String(v||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').slice(0,max||16);}
function sleepWord(v){return v<0.3?'WIDE AWAKE':v<0.42?'ALERT-ISH':v<0.55?'DROWSY':v<0.64?'SLEEPY':'BARELY THERE';}
function bagsWord(v){return v<0.15?'FRESH':v<0.4?'SLIGHT':v<0.7?'TIRED':'NIGHT SHIFT';}






function eyeSizeWord(v){return v<0.95?'SMALL':v<1.05?'MEDIUM':v<1.12?'BIG':'VERY BIG';}

function swatchName(kind,list,hex){
var h=String(hex||'').toLowerCase(),P=TC.Characters&&TC.Characters.PALETTE&&TC.Characters.PALETTE[kind];
for(var i=0;i<(list||[]).length;i++){
if(String(list[i].hex).toLowerCase()!==h)continue;
if(list[i].item&&list[i].name)return upper(list[i].name);
if(P)for(var n in P)if(hasOwn.call(P,n)&&String(P[n]).toLowerCase()===h)return upper(n);
return'TONE '+(i+1);
}
return'';
}

var BROW_TONES=[{v:'light',t:'LIGHT'},{v:'natural',t:'NATURAL'},{v:'dark',t:'DARK'}];
function browColorFor(a,tone){
var base=shade(a.hairColor,0.68);
return tone==='light'?mixHex(base,safeColor(a.skin,'#F1C9A5'),0.34):tone==='dark'?shade(a.hairColor,0.42):base;
}

function browToneOf(a){
var c=String(a&&a.browColor||''),best='natural',bd=Infinity;
if(!/^#[0-9a-f]{6}$/i.test(c))return best;
BROW_TONES.forEach(function(t){
var x=browColorFor(a,t.v),dd=0;
for(var k=1;k<7;k+=2){var q=parseInt(c.substr(k,2),16)-parseInt(x.substr(k,2),16);dd+=q*q;}
if(dd<bd-1){bd=dd;best=t.v;}
});
return best;
}



function skinRow(list,tone0){
var t=String(tone0||'').toLowerCase(),at= -1;
for(var i=0;i<list.length;i++)if(String(list[i].hex).toLowerCase()===t)at=i;
return at>0?list.slice(at).concat(list.slice(0,at)):list;
}



function presetLooks(O,g,nation,page,young,n){
var Hk=TC.Pro&&TC.Pro._u19h,nat=null,out=[];

if(!nation){try{nation=TC.Region&&typeof TC.Region.nation==='function'?TC.Region.nation():null;}catch(eR){nation=null;}}
try{nat=nation&&TC.ProData&&typeof TC.ProData.nation==='function'?TC.ProData.nation(nation):null;}catch(e){nat=null;}
var skinW=nat&&nat.skin?nat.skin:{porcelain:1,fair:1.2,tan:1,olive:1,brown:1,deep:1};
for(var i=0;i<n;i++){
var key='cz:'+(nation||'-')+':'+(g==='f'?'f':'m')+':'+page+':'+i,a=null;
try{if(Hk&&typeof Hk.genLook==='function'&&U.makeRng&&U.hashString)a=Hk.genLook(U.makeRng(U.hashString(key)||1),skinW,young?15:24,g==='f');}catch(e){a=null;}
if(!a)a=randomLook(O,g,young);
delete a.fieldHeadwear;
a.headwear='none';
if(young){a.facialHair='none';if(a.glasses==='shades')a.glasses='none';if(a.eyes)a.eyes.bloodshot=0;}
if(O.glasses.indexOf(a.glasses)<0)a.glasses='none';
if(g!=='f')delete a.g;
genderLook(a,g);



if(g==='f'&&TC.WomenLook&&typeof TC.WomenLook.front==='function'&&(page===0||i%7!==6))TC.WomenLook.front(a,key);
if(O.hair.indexOf(a.hair)<0)a.hair=(TC.LookTags?TC.LookTags.list(g==='f'?'f':'m','hair',O.hair):O.hair)[0]||a.hair;
out.push(tidyLook(a,O.lid));
}
return out;
}

function presetFace(img,a){
var url='';
try{url=TC.Game&&typeof TC.Game.portraitFor==='function'?TC.Game.portraitFor(a,{size:72}):'';}catch(e){url='';}
if(!url){try{url=portraitSVG(a,{bg:'#1E3563'});}catch(e2){url='';}}
if(url&&img)img.setAttribute('src',url);
}

BUILDERS.create=function(d){
var p=S.profile;
var O=creatorOptions(p);
var ui=S.ui.create||(S.ui.create={tab:'you'});
if(!d.__draft){
ui.tab=d.tab||'you';
ui.zoom=null;ui.page=0;
var src=d.draft||(p&&p.appearance?{name:p.name,appearance:p.appearance,bat:p.bat,arm:p.arm,g:p.g==='f'?'f':undefined}:null);

var lw=lookWeights(d.nation||null);
var draft=src?clone(src):{name:'',appearance:randomLook(O,undefined,undefined,lw),lookAuto:true};
var kept=S.createKeep;
if(kept&&d.draft&& !d.editing&& !draft.appearance&&kept.g===(draft.g||null)){
draft.appearance=clone(kept.look);draft.lookAuto=kept.lookAuto;
if(kept.tab)ui.tab=kept.tab;
}
if(!draft.appearance)draft.lookAuto=true;
var rolled= !src|| !draft.appearance;
draft.appearance=tidyLook(draft.appearance||randomLook(O,draft.g,undefined,lw),O.lid);
genderLook(draft.appearance,draft.g);

draft.tone0=rolled&&lw?draft.appearance.skin:null;
draft.lw=lw;
if(!cleanName(draft.name,O.nameMax))draft.nameAuto=true;
draft.name=cleanName(draft.name,O.nameMax)||randomName(undefined,draft.g);

draft.bat=draft.bat==='L'?'L':'R';
draft.arm=draft.arm==='L'?'L':'R';
d.__draft=draft;
}
var showHands= !d.noHands;

var showName= !d.noName;
var D=d.__draft;
var A=D.appearance;
var editing= !!d.editing;


var askG=TC.WOMEN_CAREERS&& !editing&&showName&& !d.noGender;


var proNew= !editing&& !!(S.handlers&&S.handlers.__pro);
if(!TC.WOMEN_CAREERS&& !editing&&showName&& !d.noGender)D.g='m';
if(askG&&D.g!=='f'&&D.g!=='m')D.g='m';

var hist=d.__hist||(d.__hist={stack:[],auto0: !!D.lookAuto,k:null,t:0});
var undoB=null,zoomB=null,stageEl=null;
function snap(k){
var t=now();
if(k&&hist.k===k&&t-hist.t<900){hist.t=t;return;}
hist.k=k||null;hist.t=t;
hist.stack.push(clone(A));
if(hist.stack.length>40)hist.stack.shift();
paintUndo();
}
function paintUndo(){
if(!undoB)return;
var none= !hist.stack.length;
toggle(undoB,'is-disabled',none);
undoB.setAttribute('aria-disabled',none?'true':'false');
}
function undo(){
if(!hist.stack.length)return;
D.appearance=A=tidyLook(hist.stack.pop(),O.lid);
genderLook(A,D.g);
D.lookAuto=hist.stack.length?false:hist.auto0;
hist.k=null;
render('create',d,{instant:true,keep:true});
call('onCreateChange',clone(D));
}

function wholeLook(a,auto){
snap();
D.appearance=A=tidyLook(a,O.lid);D.lookAuto= !!auto;
render('create',d,{instant:true,keep:true});
call('onCreateChange',clone(D));
}

var SECTION_PARTS={you:['skin','build'],hair:['hair','hairColor'],face:['headShape','brows','facialHair','mouth','glasses'],eyes:['eyes']};
function rollSection(t){
var parts=SECTION_PARTS[t];
if(!parts)return;
var r=tidyLook(randomLook(O,isWoman()?'f':D.g,undefined,D.lw||null),O.lid),tone=browToneOf(A);
snap();
parts.forEach(function(k){A[k]=k==='eyes'?clone(r.eyes):r[k];});
if(t==='hair')A.browColor=browColorFor(A,tone);
if(t==='face'&&isWoman())A.facialHair='none';
if(t==='you'&&TC.LookTags&& !TC.LookTags.allows(gOf(),'build',A.build))A.build=TC.LookTags.nearest(gOf(),'build',A.build);
D.appearance=A=tidyLook(A,O.lid);D.lookAuto=false;
render('create',d,{instant:true,keep:true});
call('onCreateChange',clone(D));
}

function changed(){
setText(capName,D.name||'\u2014');
var ok= !!D.name.trim();
toggle(done,'is-disabled',!ok||(askG&& !D.g));
done.setAttribute('aria-disabled',ok?'false':'true');
call('onCreateChange',clone(D));
}
function setLook(k,v){
if(TC.LookTags&& !TC.LookTags.allows(gOf(),k,v))return;
snap();
var tone=k==='hairColor'?browToneOf(A):null;
A[k]=v;if(k==='hairColor')delete A.browColor;D.appearance=A=tidyLook(A,O.lid);
if(tone&&tone!=='natural')A.browColor=browColorFor(A,tone);
D.lookAuto=false;changed();
}

function isWoman(){return D.g==='f'||(D.g!=='m'&& !!(TC.WomenLook&&TC.WomenLook.is(A)));}
function gOf(){return isWoman()?'f':'m';}

function gList(part,list){return TC.LookTags?TC.LookTags.list(gOf(),part,list):list;}

function chipLabel(v){return v==='bun'&&isWoman()?'BUN':lookLabel(v);}
function gLocked(part,list){
if(!TC.LookTags)return list;
return(list||[]).filter(function(x){return TC.LookTags.allows(gOf(),part,x.v);});
}


function setGender(v){
D.g=v;
if(D.nameAuto){var parts=String(D.name||'').trim().split(/\s+/);D.name=cleanName(randomName(undefined,v,parts.length>1?parts.slice(1).join(' '):null),O.nameMax);}
if(D.lookAuto)D.appearance=A=tidyLook(randomLook(O,v,undefined,D.lw||null),O.lid);


else if(v==='f'){if(TC.LookTags)TC.LookTags.fix(A,'f');else{A.facialHair='none';A.g='f';}D.appearance=A=tidyLook(A,O.lid);}
else{delete A.g;if(TC.LookTags)TC.LookTags.fix(A,'m');D.appearance=A=tidyLook(A,O.lid);}
hist.stack=[];hist.auto0= !!D.lookAuto;hist.k=null;ui.page=0;
render('create',d,{instant:true,keep:true});
call('onCreateChange',clone(D));
}
function setEye(k,v){snap('eye:'+k);A.eyes[k]=v;changed();}
function teaser(it){
toast('info',{text:(it?it.name+': unlock':'Unlock')+' it from Kit Bags, then it lives here.'});
}


function choiceRow(list,lockedList,getter,onPick,kind,swatch){
var row=h('div',swatch?'cui-swatches':'cui-chips',{role:'radiogroup','aria-label':kind});
var els=[];
list.forEach(function(v,i){
var val=swatch?v.hex:v;
var on=String(getter()).toLowerCase()===String(val).toLowerCase();
var b=swatch
?h('button','cui-swatch',{type:'button',role:'radio','aria-checked':on?'true':'false','aria-label':kind+' '+(v.item?v.name:typeof swatch==='string'?swatchName(swatch,list,val).toLowerCase():i+1),'data-fid':kind+i,style:{'--sw':val}},h('span','cui-swatch-dot',null,icon('check')))
:h('button','cui-chip',{type:'button',role:'radio','aria-checked':on?'true':'false','data-fid':kind+i},chipLabel(v));
toggle(b,'is-on',on);
b.addEventListener('click',function(ev){
ev.stopPropagation();
sfx('ui_tap');
els.forEach(function(x){toggle(x,'is-on',x===b);x.setAttribute('aria-checked',x===b?'true':'false');});
onPick(val);
});
els.push(b);
row.appendChild(b);
});
(lockedList||[]).forEach(function(x,i){
var b=swatch
?h('button','cui-swatch is-locked',{type:'button','aria-label':kind+' '+x.name+' (locked)','data-fid':kind+'L'+i,style:{'--sw':x.hex}},h('span','cui-swatch-lock',null,icon('lock')))
:h('button','cui-chip is-locked',{type:'button','aria-label':chipLabel(x.v)+' (locked)','data-fid':kind+'L'+i},[icon('lock'),h('span',null,{text:chipLabel(x.v)})]);
b.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_back');teaser(x.item);});
row.appendChild(b);
});
return row;
}
function rangeRow(title,min,max,step,value,word,onInput,ends){
var out=h('b','num',{text:word(value)});
var input=h('input','cui-range',{type:'range',min:String(min),max:String(max),step:String(step),value:String(value),'aria-label':title,'data-fid':'range-'+title});
var paint=function(v){input.style.setProperty('--pct',((v-min)/(max-min)*100).toFixed(1)+'%');setText(out,word(v));input.setAttribute('aria-valuetext',word(v));};
input.addEventListener('input',function(){var v=Number(input.value);paint(v);onInput(v);});
input.addEventListener('keydown',function(ev){ev.stopPropagation();});
paint(value);
return h('div','cui-field cui-rangerow',null,[
h('div','cui-field-head',null,[h('span','cui-field-label',{text:title}),out]),
input,
h('div','cui-range-ends',{'aria-hidden':'true'},[h('span',null,{text:ends[0]}),h('span',null,{text:ends[1]})])
]);
}
function field(title,kids,right){
return h('div','cui-field',null,[h('div','cui-field-head',null,[h('span','cui-field-label',{text:title}),right||null]),kids]);
}

function handRow(opts,getter,onPick,kind){
var row=h('div','cui-chips cui-hands',{role:'radiogroup','aria-label':kind});
var els=[];
opts.forEach(function(o,i){
var on=getter()===o.v;
var b=h('button','cui-chip',{type:'button',role:'radio','aria-checked':on?'true':'false','data-fid':kind.replace(/\s+/g,'')+i},o.t);
toggle(b,'is-on',on);
b.addEventListener('click',function(ev){
ev.stopPropagation();
sfx('ui_tap');
els.forEach(function(x){toggle(x,'is-on',x===b);x.setAttribute('aria-checked',x===b?'true':'false');});
onPick(o.v);
});
els.push(b);
row.appendChild(b);
});
return row;
}


var nameInput=h('input','cui-input',{type:'text',maxlength:String(O.nameMax),value:D.name,'aria-label':'Your name',autocomplete:'off',autocapitalize:'words',spellcheck:'false',enterkeyhint:'done','data-fid':'name'});
nameInput.addEventListener('input',function(){D.name=cleanName(nameInput.value,O.nameMax);D.nameAuto=false;changed();});
['keydown','keyup','keypress'].forEach(function(t){
nameInput.addEventListener(t,function(ev){ev.stopPropagation();if(t==='keydown'&&ev.key==='Enter')nameInput.blur();});
});
var dice=btn('btn-secondary btn-sm cui-dice',[icon('dice'),h('span',null,{text:'RANDOM'})],function(){
D.name=cleanName(randomName(undefined,D.g),O.nameMax);D.nameAuto=true;nameInput.value=D.name;changed();
},{label:'Random name'});


var SEC_WORD={you:'BODY',hair:'HAIR',face:'FACE',eyes:'EYES'};
var SEC_LINE={you:'A new skin tone and build.',hair:'A new style and colour.',face:'A new face. The hair stays.',eyes:'New eyes. The rest stays.'};
function secTools(t){
return h('div','cui-sectools',null,[
h('p','cui-sectools-l',{text:SEC_LINE[t]}),
btn('btn-secondary btn-sm cui-secdice',[icon('dice'),h('span',null,{text:'RANDOM '+SEC_WORD[t]})],function(){rollSection(t);},
{label:'Random '+SEC_WORD[t].toLowerCase()+': '+SEC_LINE[t].toLowerCase(),fid:'secdice-'+t})
]);
}

function presetField(){
var looks=presetLooks(O,gOf(),d.nation||null,ui.page||0,proNew,7),now0=JSON.stringify(A),els=[];
var grid=h('div','cui-presets',{role:'group','aria-label':'Starting looks'});
looks.forEach(function(a,i){
var img=h('img','cui-preset-img',{alt:'',draggable:'false'}),on=JSON.stringify(a)===now0;
var b=h('button','cui-preset'+(on?' is-on':''),{type:'button','aria-pressed':on?'true':'false','aria-label':'Starting look '+(i+1),'data-fid':'preset'+i},[img]);
b.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_tap');wholeLook(clone(a),false);});
b.__look=a;b.__img=img;
els.push(b);
grid.appendChild(b);
});
var more=h('button','cui-preset cui-preset--more',{type:'button','aria-label':'Seven more starting looks','data-fid':'preset-more'},[icon('dice'),h('span',null,{text:'MORE'})]);
more.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_tap');ui.page=(ui.page||0)+1;render('create',d,{instant:true,keep:true});});
grid.appendChild(more);

var k=0;
raf(function next(){
if(k>=els.length)return;
var b=els[k++];
if(b.isConnected===false)return;
presetFace(b.__img,b.__look);
raf(next);
});
var nat=null;
try{nat=d.nation&&TC.ProData&&typeof TC.ProData.nation==='function'?TC.ProData.nation(d.nation):null;}catch(e){nat=null;}
return field('STARTING LOOKS',grid,nat&&nat.name?h('span','cui-field-hint',{text:'FROM '+upper(nat.name)}):null);
}

var tabs={
you:function(){
var rows=showName?[
field('NAME',h('div','cui-namerow',null,[nameInput,dice]),h('span','cui-field-hint num',{text:'MAX '+O.nameMax}))
]:[];
if(askG){
var gRow=field('MAN OR WOMAN',handRow([{v:'m',t:'MAN'},{v:'f',t:'WOMAN'}],function(){return D.g;},setGender,'Man or woman'));
gRow.classList.add('cui-gender');
if(d.__askG&& !D.g){gRow.classList.add('is-ask');gRow.appendChild(h('p','cui-field-hint cui-gender-ask',{text:'Pick one first.',role:'status'}));}
rows.unshift(gRow);
}
if(showHands){
rows.push(field('BATS',handRow([{v:'R',t:'RIGHT-HANDED'},{v:'L',t:'LEFT-HANDED'}],function(){return D.bat;},
function(v){D.bat=v;changed();},'Batting hand')));
rows.push(field('BOWLS',handRow([{v:'R',t:'RIGHT ARM'},{v:'L',t:'LEFT ARM'}],function(){return D.arm;},
function(v){D.arm=v;changed();},'Bowling arm')));
}

rows.push(secTools('you'));
rows.push(presetField());
var skinName=h('span','cui-field-hint cui-swatch-name',{text:swatchName('skin',O.skin,A.skin)});
rows.push(field('SKIN',choiceRow(skinRow(O.skin,D.tone0),null,function(){return A.skin;},function(v){setLook('skin',v);setText(skinName,swatchName('skin',O.skin,v));},'Skin tone','skin'),skinName));
rows.push(field('BUILD',choiceRow(gList('build',O.build),null,function(){return A.build||'average';},function(v){setLook('build',v);},'Build')));
return rows;
},
hair:function(){
var hairName=h('span','cui-field-hint cui-swatch-name',{text:swatchName('hair',O.hairColor,A.hairColor)});
return[
field('STYLE',choiceRow(gList('hair',O.hair),gLocked('hair',O.locked.hair),function(){return A.hair;},function(v){setLook('hair',v);},'Hair style'),
proNew?h('span','cui-field-hint',{text:'THE SCHOOL HAS NOTED THE HAIR. THAT IS ALL.'}):null),
field('COLOUR',choiceRow(O.hairColor,O.locked.hairColor,function(){return A.hairColor;},function(v){setLook('hairColor',v);setText(hairName,swatchName('hair',O.hairColor,v));},'Hair colour','hair'),hairName)
];
},
face:function(){
return[

field('HEAD SHAPE',choiceRow(O.headShape,null,function(){return A.headShape;},function(v){setLook('headShape',v);},'Head shape')),
field('BROWS',choiceRow(gList('brows',O.brows),null,function(){return A.brows;},function(v){setLook('brows',v);},'Brows')),
field('BROW COLOUR',handRow(BROW_TONES.map(function(t){return{v:t.v,t:t.t};}),function(){return browToneOf(A);},
function(v){snap();A.browColor=browColorFor(A,v);D.appearance=A=tidyLook(A,O.lid);D.lookAuto=false;changed();},'Brow colour')),

isWoman()?null:field('FACIAL HAIR',choiceRow(gList('facialHair',O.facialHair),gLocked('facialHair',O.locked.facialHair),function(){return A.facialHair;},function(v){setLook('facialHair',v);},'Facial hair'),
proNew?h('span','cui-field-hint',{text:'FROM 18'}):null),
field('MOUTH',choiceRow(O.mouth,null,function(){return A.mouth||'flat';},function(v){setLook('mouth',v);},'Mouth')),
field('GLASSES',choiceRow(O.glasses,O.locked.glasses,function(){return A.glasses;},function(v){setLook('glasses',v);},'Glasses'))
];
},


style:function(){
var P=d.play||{};
var row=function(t,v){return v?h('div','cui-field cui-playrow',null,[h('span','cui-field-label',{text:t}),h('b','cui-playrow-v',{text:v})]):null;};
return[
h('p','cui-play-lede',{text:'How you bat and bowl. You picked these on step 1. Your look never changes them.'}),
row('ROLE',P.role),row('BATS',P.bats),row('ORDER',P.order),row('BOWLS',P.bowls),
hasHandler('onEditPlay')?btn('btn-secondary cui-play-edit',[icon('pencil'),h('span',null,{text:'CHANGE ON STEP 1'})],function(){act('onEditPlay',[],function(){});},{fid:'play-edit',label:'Change how you bat and bowl on step 1; your look is kept'}):null
];
},
eyes:function(){
return[
rangeRow('EYE SIZE',0.9,1.15,0.01,clamp(num(A.eyes.size,1),0.9,1.15),eyeSizeWord,function(v){setEye('size',v);},['SMALL','BIG']),
rangeRow('SLEEPINESS',O.lid[0],O.lid[1],0.01,A.eyes.lid,sleepWord,function(v){setEye('lid',v);},['ALERT','ASLEEP']),
rangeRow('EYE BAGS',0,1,0.01,A.eyes.bags,bagsWord,function(v){setEye('bags',v);},['NONE','PACKED']),
h('div','cui-field cui-field--row',null,[
h('div','cui-field-head',null,[h('span','cui-field-label',{text:'BLOODSHOT'}),h('span','cui-field-hint',{text:'Up all night?'})]),
switchBtn(num(A.eyes.bloodshot)>0.05,'Bloodshot eyes',function(on){setEye('bloodshot',on?0.62:0);})
])
];
}
};


var tabItems=[{id:'you',label:showName||askG||showHands?'YOU':'BODY'},{id:'hair',label:'HAIR'},{id:'face',label:'FACE'},{id:'eyes',label:'EYES'}];
if(d.play)tabItems.push({id:'style',label:'STYLE'});
else delete tabs.style;
var tab=tabs[ui.tab]?ui.tab:'you';
if(tab!==ui.tab)ui.tab=tab;

function tabRows(t){var r=tabs[t]();return t!=='you'&&SECTION_PARTS[t]?[secTools(t)].concat(r):r;}
var sheetBody=h('div','cui-sheet-body',{'data-scroll':'create-'+tab},tabRows(tab));
var tabSeg=segmented(tabItems,
tab,function(v){
ui.tab=v;
ui.zoom=null;
sheetBody.innerHTML='';
sheetBody.setAttribute('data-scroll','create-'+v);
append(sheetBody,tabRows(v));
sheetBody.scrollTop=0;
var F=fx();
if(F)F.enter(sheetBody,S.tabDir==='l'?'left':'right');
paintZoom();
notifySoon();
},'Creator sections','cui-tabs');

var done=btn('btn-primary btn-block cui-done',[h('span',null,{text:editing?'SAVE LOOK':"THAT'S ME"}),icon('check')],function(){
if(askG&&D.g!=='f'&&D.g!=='m'){
d.__askG=true;ui.tab='you';
render('create',d,{instant:true,keep:true});
return;
}
if(!D.name.trim()){toast('info',{text:'Type a name first.'});nameInput.focus();return;}
D.name=D.name.trim();
var out=clone(D);
delete out.nameAuto;delete out.lookAuto;delete out.tone0;delete out.lw;
S.createKeep=null;
if(editing)out.editing=true;
if(!showHands){delete out.bat;delete out.arm;}
var tour=showHands&& !d.draft&& !(S.handlers&&S.handlers.__pro);
act('onCreate',[out],function(){if(editing)goBack();else show('hub',{});});

if(tour){
try{
var Ca=TC.Career;
if(S.profile&&Ca&&typeof Ca.setHands==='function'&&Ca.setHands(S.profile,out.bat,out.arm)&&typeof Ca.save==='function')Ca.save(S.profile);
}catch(e){warn('hands',e);}
}
},{fid:'done',sound:'bat_perfect'});
done.setAttribute('data-primary','');



var randB=btn('btn-secondary cui-randlook',[icon('dice'),h('span',null,{text:'RANDOM'})],function(){
wholeLook(randomLook(O,isWoman()?'f':D.g,undefined,D.lw||null),true);
},{label:'Random look: every part'});



function focusNow(){return ui.zoom==='face'||ui.zoom==='body'?ui.zoom:ui.tab==='hair'||ui.tab==='face'||ui.tab==='eyes'?'face':'body';}
undoB=btn('btn-secondary cui-undo',[icon('undo'),h('span',null,{text:'UNDO'})],undo,{label:'Undo the last change',fid:'undo'});
zoomB=btn('btn-secondary cui-zoom',[icon('zoom'),h('span',null,{text:'ZOOM IN'})],function(){
ui.zoom=focusNow()==='face'?'body':'face';
paintZoom();
notifySoon();
},{fid:'zoom'});
function paintZoom(){
if(!zoomB)return;
var f=focusNow()==='face';
setText(zoomB.lastChild,f?'ZOOM OUT':'ZOOM IN');
zoomB.setAttribute('aria-label',f?'Zoom out: the whole body':'Zoom in: the face');
if(stageEl)toggle(stageEl,'is-face',f);
}
paintUndo();paintZoom();

var capName=h('span','cui-caption-name',{text:D.name||'\u2014'});
var root=h('div','cui-full cui-create',null,[
h('div','cui-scrim cui-scrim--top',{'aria-hidden':'true'}),
h('div','cui-create-grid',null,[
h('div','cui-create-a',null,[
topBar(editing?'EDIT LOOK':d.title||'NEW CRICKETER',[d.step&& !editing?h('span','cui-step num',{text:d.step}):null],{noBack: !editing&& !hasHandler('onBack')}),
stageEl=h('div','cui-stage cui-create-stage'+(focusNow()==='face'?' is-face':''),null,[
h('div','cui-preview',{'data-preview':'','aria-hidden':'true'}),
h('div','cui-toast-anchor',{'data-toast-anchor':'','aria-hidden':'true'}),
h('div','cui-caption',{'aria-hidden':'true'},[h('span','cui-caption-eb',{text:editing?'NOW BATTING':'INTRODUCING'}),capName]),



h('div','cui-stage-tools cui-stage-tools--row',null,[
h('p','cui-turnhint',{'aria-hidden':'true'},[icon('turn'),h('span',null,{text:'DRAG TO TURN'})]),

TC.LockerUI?btn('btn-secondary cui-locker',[icon('locker'),h('span',null,{text:'LOCKER'})],function(){TC.LockerUI.open({look:clone(D).appearance||null});},{label:'The locker: your earned helmets and stumps'}):null,
undoB,zoomB
])
])
]),
h('div','cui-sheet',null,[tabSeg,sheetBody,h('div','cui-sheet-foot',null,[randB,done])])
])
]);
root.__mounted=function(first){if(first)call('onCreateChange',clone(D));};
toggle(done,'is-disabled',!D.name.trim()||(askG&& !D.g));
return root;
};


function openFixture(p,li,fi){
var L=leagues()[li],f=fxList(L)[fi];
if(!f)return;
if(!fixtureUnlocked(p,li,fi)){
var fin=isFinalFx(f,fi,L);
toast('info',{text: !leagueStatus(p,li).unlocked?'This league is locked. Earn your way in.':fin?'The Final unlocks when every fixture is won.':'Win the previous fixture first. One at a time.'});
return;
}
show('brief',{fixtureId:f.id});
}
function gateText(p,li,st){
var list=leagues(),nextL=list[li+1],L=list[li];
if(!st.unlocked){
var prev=list[li-1],ps=leagueStatus(p,li-1);
return'LOCKED · '+(!ps.won?'WIN THE '+upper(prev.name)+' FINAL':'')+(!ps.won&&ps.need>0?' + ':'')+(ps.need>0?ps.need+' MORE \u2605 THERE':'');
}
if(!nextL)return st.won?'CHAMPIONS. THE TROPHY IS SLIGHTLY BENT.':'THE LAST LEAGUE. NOTHING AFTER THIS. JUST YOU.';
if(leagueStatus(p,li+1).unlocked)return upper(nextL.name)+' UNLOCKED';
if(st.need>0&& !st.won)return'WIN THE FINAL + '+st.need+' MORE \u2605 TO UNLOCK '+upper(nextL.name);
if(st.need>0)return st.need+' MORE \u2605 UNLOCK THE '+upper(nextL.name);
return'WIN THE '+upper(L.name)+' FINAL TO UNLOCK '+upper(nextL.name);
}
function drawMap(map){
if(!map|| !map.getClientRects().length)return;
var lines=map.querySelector('.cui-map-lines');
var mr=map.getBoundingClientRect();
if(!lines||mr.width<10)return;
var discs=map.querySelectorAll('.cui-node-disc');
var pts=[];
for(var i=0;i<discs.length;i++){
var r=discs[i].getBoundingClientRect();
pts.push({x:r.left+r.width/2-mr.left,y:r.top+r.height/2-mr.top,done:discs[i].parentNode.classList.contains('cui-node--won')});
}
var out='';
for(var j=0;j<pts.length-1;j++){
var a=pts[j],b=pts[j+1],my=(a.y+b.y)/2;
var dd='M'+a.x.toFixed(1)+' '+a.y.toFixed(1)+' C'+a.x.toFixed(1)+' '+my.toFixed(1)+' '+b.x.toFixed(1)+' '+my.toFixed(1)+' '+b.x.toFixed(1)+' '+b.y.toFixed(1);
out+='<path class="cui-map-shadow" d="'+dd+'"/><path class="cui-map-path'+(a.done?' is-done':'')+'" d="'+dd+'"/>';
}
lines.setAttribute('viewBox','0 0 '+mr.width.toFixed(1)+' '+mr.height.toFixed(1));
lines.setAttribute('width',mr.width.toFixed(1));
lines.setAttribute('height',mr.height.toFixed(1));
lines.innerHTML=out;
}
function tableRows(p,L,st){
var rows=Array.isArray(st.table)?st.table:null;
var you=(p&&(p.clubName||p.club))||'Your XI';
if(!rows|| !rows.length){
rows=[{name:you,you:true}].concat((L.clubs||[]).map(function(c){return{id:c.id,name:c.name||c.short};}));
}
return rows.map(function(r){
return{
name:r.name||r.short||r.club||r.id||'?',you: !!(r.you||r.isPlayer||r.player||r.id==='YOU'||r.id==='you'),
p:num(r.p!==undefined?r.p:r.played),w:num(r.w!==undefined?r.w:r.won),l:num(r.l!==undefined?r.l:r.lost),
nrr:num(r.nrr),pts:num(r.pts!==undefined?r.pts:r.points)
};
}).sort(function(a,b){return b.pts-a.pts||b.nrr-a.nrr||(b.you?1:0)-(a.you?1:0);});
}
BUILDERS.league=function(d){
var p=S.profile||{};
var list=leagues();
var ui=S.ui.league||(S.ui.league={tab:'fixtures'});
if(!list.length)return panelScreen({title:'LEAGUE',body:h('p','sec-note',{text:'No leagues loaded.'})});
var li;
if(isNum(d.leagueIdx))li=d.leagueIdx;
else if(d.fixtureId&&findFixture(d.fixtureId))li=findFixture(d.fixtureId).li;
else li=num(p.career&&p.career.leagueIdx,0);
li=clamp(Math.floor(li),0,list.length-1);
var L=list[li],st=leagueStatus(p,li);
var nx=nextFixture(p);

var tiers=h('div','cui-tiers',{role:'tablist','aria-label':'Leagues'},list.map(function(Lx,i){
var sx=leagueStatus(p,i);
return tap('cui-tier'+(i===li?' is-on':'')+(sx.unlocked?'':' is-locked')+(sx.won?' is-won':''),
{role:'tab','aria-selected':i===li?'true':'false','aria-label':'League '+(i+1)+': '+Lx.name+(sx.unlocked?'':', locked'),'data-fid':'tier-'+i},
[h('span','cui-tier-n num',{text:String(i+1)}),sx.won?icon('trophy','cui-tier-ic'):sx.unlocked?null:icon('lock','cui-tier-ic')],
function(){d.leagueIdx=i;render('league',d,{instant:true});});
}));
var gateFrac=st.maxStars?st.stars/st.maxStars:0;
var gateMark=st.maxStars?st.needTotal/st.maxStars:0.6;
var gateBar=bar(gateFrac,'cui-meter--gate','Stars collected');
gateBar.appendChild(h('span','cui-gate-mark',{style:{left:(gateMark*100).toFixed(1)+'%'},'aria-hidden':'true'}));
var gate=h('div','cui-gate'+(st.unlocked?'':' is-locked'),null,[
h('div','cui-gate-top',null,[
h('span','cui-gate-stars num',null,[starIcon('is-on'),h('b',null,{text:String(st.stars)}),h('span',null,{text:' / '+st.maxStars})]),
h('span','cui-gate-venue',null,[icon(venueInfo(L.venue).time==='night'?'night':venueInfo(L.venue).time==='dusk'?'dusk':'day'),
h('span',null,{text:upper(venueInfo(L.venue).name)+' · '+num(L.overs,1)+' '+plural(num(L.overs,1),'OVER')})])
]),
gateBar,
h('p','cui-gate-note',{text:gateText(p,li,st)})
]);
var tab=ui.tab==='table'?'table':'fixtures';
var tabSeg=segmented([{id:'fixtures',label:[icon('map'),' FIXTURES']},{id:'table',label:[icon('table'),' TABLE']}],tab,
function(v){ui.tab=v;render('league',d,{instant:true});},'League view','cui-tabs');

var content;
if(tab==='fixtures'){
var map=h('div','cui-map',null,[h('span','cui-map-svgwrap',{'aria-hidden':'true',html:'<svg class="cui-map-lines" aria-hidden="true" focusable="false"></svg>'})]);
fxList(L).forEach(function(f,fi){
var fin=isFinalFx(f,fi,L);
var unlocked=fixtureUnlocked(p,li,fi);
var pr=progressOf(p,f.id),won= !!(pr&&pr.won),stars=starArr(pr);
var isNext= !!(nx&&nx.fixture&&nx.fixture.id===f.id);
var state=won?'won':unlocked?'open':'locked';
var kind=kindOf(f);
var disc= !unlocked?icon('lock')
:kind==='rival'&&L.rival?portraitImg(L.rival.look||lookFromSeed(L.rival.name),'cui-node-face',{bg:'#7A1018',shirt:clubKit(L.rival.team,L.rival.name).shirt})
:icon((KIND[kind]||KIND.chase).icon);
var open=function(){openFixture(p,li,fi);};
var aria=(fin?'The Final':'Fixture '+(fi+1))+': '+(f.title||'')+', '+(won?starCount(stars)+' of 3 stars':unlocked?'ready':'locked');
var node=tap('cui-node cui-node--'+state+' cui-node--'+kind+(isNext?' is-next':'')+(fin?' is-final':''),{'aria-label':aria,'data-fid':'fx-'+f.id},[
h('span','cui-node-disc',null,disc),
isNext?h('span','cui-node-next',{text:'NEXT'}):null
],open);
var card=tap('cui-ncard cui-ncard--'+state+(isNext?' is-next':''),{'aria-hidden':'true',tabindex:'-1'},[
h('span','cui-ncard-no',{text:fin?'THE FINAL':'FIXTURE '+(fi+1)}),
h('span','cui-ncard-title',{text:f.title||''}),
h('span','cui-ncard-meta',null,[kindChip(kind),state==='locked'?h('span','cui-ncard-lock',{text:fin?'WIN THEM ALL':'LOCKED'}):starsRow(stars,'cui-stars--xs')])
],open);
map.appendChild(h('div','cui-mrow cui-mrow--'+(fi%2?'r':'l')+(fin?' is-final':''),null,[node,card]));
});
content=[L.rival?rivalCard(L,null,p):null,map];
}else{
var rows=tableRows(p,L,st);
content=[h('div','cui-table',{role:'table','aria-label':L.name+' table'},[
h('div','cui-tr cui-th',{role:'row'},['#','CLUB','P','W','L','NRR','PTS'].map(function(t,i){return h('span',i===1?'c-club':'c-n',{role:'columnheader',text:t});}))
].concat(rows.map(function(r,i){
return h('div','cui-tr'+(r.you?' is-you':''),{role:'row'},[
h('span','c-n c-pos num',{text:String(i+1)}),
h('span','c-club',null,[h('b',null,{text:r.name}),r.you?h('span','cui-you',{text:'YOU'}):null]),
h('span','c-n num',{text:String(r.p)}),h('span','c-n num',{text:String(r.w)}),h('span','c-n num',{text:String(r.l)}),
h('span','c-n num',{text:(r.nrr>0?'+':r.nrr<0?'\u2212':'')+Math.abs(r.nrr).toFixed(2)}),
h('span','c-n c-pts num',{text:String(r.pts)})
]);
}))),h('p','sec-note',{text:'2 points a win. Net run rate breaks ties.'})];
}
var root=panelScreen({
title:upper(L.name),cls:'cui-panel--league',scrollKey:'league-'+li+'-'+tab,
right:h('span','cui-head-tier num',{text:'TIER '+(li+1)}),
sub:h('div','cui-league-sub',null,[tiers,gate,tabSeg]),
body:content
});
var body=root.__body;
root.__mounted=function(first){
var m=root.querySelector('.cui-map');
drawMap(m);
if(first&&m&&body){
var cur=m.querySelector('.cui-node.is-next')||m.querySelector('.cui-node--open');
if(cur){
var br=body.getBoundingClientRect(),cr=cur.getBoundingClientRect();
body.scrollTop=Math.max(0,body.scrollTop+cr.top-br.top-br.height/2+cr.height/2);
}
}
if(m&&typeof ResizeObserver!=='undefined'){
try{var ro=new ResizeObserver(function(){drawMap(m);});ro.observe(m);root.__ro=ro;}catch(e){}
}
};
root.__resize=function(){drawMap(root.querySelector('.cui-map'));};
return root;
};


function bigStats(f){
var k=kindOf(f),out=[];
var overs=num(f.overs,1),T=f.target;
if(k==='sixes'){var sx=num(f.sixesTarget,isNum(T)?T:3);out.push([plural(sx,'SIX','SIXES'),sx]);}
else if(k==='survive')out.push(['SCORE',num(f.surviveTarget,isNum(T)?T:0)+'+']);
else if(k==='thriller')out.push(['NEED',isNum(T)?T:'?']);
else out.push(['TARGET',isNum(T)?T:'?']);
if(k==='thriller'){var bl=num(f.balls,Math.round(overs*6));out.push([plural(bl,'BALL'),bl]);}
else out.push([plural(overs,'OVER'),overs]);
out.push([k==='survive'?'MAX OUT':isNum(f.wickets)?plural(f.wickets,'WICKET'):'WICKETS',isNum(f.wickets)?f.wickets:'\u2014']);
return out;
}

function assistBody(a){
var label=String((a&&a.label)||'');
var m= /^\s*coach\s*[:\-\u2013\u2014]\s*/i.exec(label);
if(m)return label.slice(m[0].length);
if(label)return label;
return isNum(a&&a.timingBonus)?'+'+Math.round(a.timingBonus*100)+'% timing':'';
}
function assistNote(a){
return h('div','cui-assist-note',{role:'note','aria-label':'Coach: '+assistBody(a)},[
h('span','cui-assist-ic',null,icon('whistle')),
h('span','cui-assist-txt',null,[h('b',null,{text:'COACH'}),h('span',null,{text:assistBody(a)}),a.quip?h('small',null,{text:String(a.quip)}):null])
]);
}
function statCells(list){
return h('div','cui-bigstats',null,list.map(function(c){
return h('div','cui-bigstat',null,h('div','cui-bigstat-in',null,[h('b','num',{text:String(c[1])}),h('small',null,{text:c[0]})]));
}));
}
function objectiveList(objs,earned,fresh){
return h('ol','cui-objs',null,(objs||[]).slice(0,3).map(function(o,i){
var on=earned&&earned[i];
return h('li','cui-objrow'+(on?' is-on':''),null,[
starIcon(on?'is-on':'is-off'),
h('span','cui-objrow-t',{text:objLong(o)}),
on?h('span','cui-objrow-tag',{text:fresh&&fresh[i]?'NEW':'EARNED'}):i===0?h('span','cui-objrow-tag is-main',{text:'THE WIN'}):null
]);
}));
}
BUILDERS.brief=function(d){
var p=S.profile||{};
var info=d.fixture?{fixture:d.fixture,league:d.league||null,li:undefined,fi:0,isFinal:d.fixture.kind==='final',number:1,regular:1}:findFixture(d.fixtureId);
if(!info)return panelScreen({title:'MATCH BRIEF',body:h('p','sec-note',{text:'Fixture not found. It may have been rained off.'})});
var f=info.fixture,L=info.league||{};
var pr=progressOf(p,f.id),stars=starArr(pr);
var unlocked=info.li===undefined?true:fixtureUnlocked(p,info.li,info.fi);
var kind=kindOf(f);
var venue=venueInfo(f.venue||L.venue);
var oppId=f.opponent;
var oppName=kind==='rival'&&L.rival&&L.rival.team?teamName(L.rival.team,L):teamName(oppId,L);
var best=pr&&pr.best;
var play=btn('btn-primary btn-block cui-play',[h('span',null,{text:pr&&pr.won?'PLAY AGAIN':'PLAY'}),icon('play','btn-play-ic')],function(){
act('onPlayFixture',[f.id],function(){});
},{disabled: !unlocked,fid:'play',onDisabled:function(){toast('info',{text:'Locked. Win the fixture before this one.'});}});
play.setAttribute('data-primary','');
var ticket=h('div','cui-ticket cui-ticket--'+kind,null,[
h('div','cui-ticket-top',null,[
h('span','cui-eyebrow',{text:(L.name?upper(L.name)+' · ':'')+(info.isFinal?'THE FINAL':'FIXTURE '+info.number+' OF '+info.regular)}),
kindChip(kind)
]),
h('h3','cui-ticket-title',{text:f.title||'Fixture'}),
f.blurb?h('p','cui-ticket-blurb',{text:f.blurb}):null,
h('div','cui-vs',null,[
h('span','cui-vs-kit',{html:jerseySVG(clubKit(oppId,oppName))}),
h('span','cui-vs-txt',null,[h('span','cui-vs-label',{text:'VS'}),h('span','cui-vs-name',{text:oppName||'The opposition'})]),
h('span','cui-vs-venue',null,[icon(venue.time==='night'?'night':venue.time==='dusk'?'dusk':'day'),h('span',null,{text:upper(venue.name)})])
]),
statCells(bigStats(f))
]);

var assist=d.assist!==undefined?d.assist:(p&&p.attrs&&unlocked?careerFn('assistFor',[p,f.id]):null);
var body=[
h('div','cui-col-a',null,ticket),
h('div','cui-col-b',null,[
assist&&assist.label?assistNote(assist):null,
kind==='rival'?rivalCard(L,f,p):null,
h('section','cui-sec',null,[label('THREE STARS',h('span','num',{text:starCount(stars)+'/3 EARNED'})),objectiveList(f.stars,stars)]),
best&&(isNum(best.runs)||isNum(best))&&(num(best.runs,best)>0)?h('p','cui-best num',null,[icon('trophy'),h('span',null,{text:'YOUR BEST: '+(isNum(best)?best:best.runs+(isNum(best.balls)&&best.balls>0?' OFF '+best.balls+' BALLS':''))})]):null
])
];
return panelScreen({title:'MATCH BRIEF',cls:'cui-panel--brief',body:body,foot:[play],right:coinPill(p.coins)});
};


BUILDERS.trial=function(d){
var p=S.profile||{};
var today=rulesDay(p);
var cfg=d.trial||careerFn('dailyTrialConfig',[p&&p.attrs?p:null,today])||{};
var tst=(p.daily&&p.daily.trial)||{};
var doneToday= !!(tst.completed&&(tst.date===today||tst.lastCompletedDate===today));
var streak=num(tst.streak);
var best=tst.date===today|| !tst.date?tst.best:null;
var rival=cfg.rival||null;
var overs=num(cfg.overs,1);
var balls=num(cfg.balls,Math.round(overs*6));
var tkind=(cfg.trial&&cfg.trial.kind)||(isNum(cfg.sixesTarget)?'sixes':'chase');
var sixes=num(cfg.sixesTarget,3);
var stats=[tkind==='sixes'?[plural(sixes,'SIX','SIXES'),sixes]:[tkind==='thriller'?'NEED':'TARGET',isNum(cfg.target)?cfg.target:'?'],
[plural(balls,'BALL'),balls],[isNum(cfg.wickets)?plural(cfg.wickets,'WICKET'):'WICKETS',isNum(cfg.wickets)?cfg.wickets:'\u2014']];
var bestTxt=best===null||best===undefined?'NOT YET':isNum(best)?String(best):isNum(best.runs)?best.runs+(isNum(best.balls)?' ('+best.balls+')':''):'NOT YET';
var TR=CD().TRIAL_REWARD;
var reward=cfg.reward||d.reward||(TR&&isNum(TR.coins)?{coins:TR.coins+num(TR.streakCoins)*Math.min(num(TR.streakCap,7),streak+1)}:null);
var play=btn('btn-primary btn-block cui-play',[h('span',null,{text:doneToday?'GO AGAIN':'PLAY TRIAL'}),icon('play','btn-play-ic')],function(){
act('onTrial',[],function(){});
},{fid:'play'});
play.setAttribute('data-primary','');
var body=[
h('div','cui-col-a',null,h('div','cui-ticket cui-ticket--trial',null,[
h('div','cui-ticket-top',null,[
h('span','cui-datestamp num',null,[icon('calendar'),h('span',null,{text:prettyDate(today)})]),
h('span','cui-chiplabel cui-chiplabel--same',null,h('span',null,{text:'SAME FOR EVERYONE'}))
]),
h('h3','cui-ticket-title',{text:cfg.title||'Today\u2019s Trial'}),
h('p','cui-ticket-blurb',{text:cfg.blurb||cfg.desc||cfg.description||'One scenario. Unlimited goes. Your best one counts.'}),
statCells(stats)
])),
h('div','cui-col-b',null,[
rival?rivalCard({rival:rival,fixtures:[]},null,p,true,"TODAY'S BOWLER"):null,
h('div','cui-trial-row',null,[
h('div','cui-trial-card cui-trial-card--streak'+(streak>0?' is-hot':''),null,[
icon('flame','cui-trial-flame'),
h('b','num',{text:String(streak)}),
h('small',null,{text:plural(streak,'DAY')+' STREAK'})
]),
h('div','cui-trial-card',null,[
icon('trophy','cui-trial-best'),
h('b','num',{text:bestTxt}),
h('small',null,{text:"TODAY'S BEST"})
])
]),
cfg.objectives&&cfg.objectives.length?h('section','cui-sec',null,[label('OBJECTIVES'),objectiveList(cfg.objectives,null)]):null,
h('div','cui-trial-reward'+(doneToday?' is-done':''),null,doneToday
?[icon('check'),h('span',null,{text:'CLEARED TODAY. STREAK SAFE. KEEP TINKERING.'})]
:[h('span',null,{text:'FIRST CLEAR PAYS'}),reward?rewardChip(reward):h('b',null,{text:'COINS + XP'})])
])
];
return panelScreen({title:'DAILY TRIAL',cls:'cui-panel--trial',body:body,foot:[play],right:coinPill(p.coins)});
};


var TIER_BY_INDEX=['easy','medium','hard'];
function chText(c){return String((c&&(c.text||c.label||c.name))||'Challenge').replace(/\{n\}/g,c&&isNum(c.n)?String(c.n):'some');}
function challengeCard(c,tier,canReroll){
var n=Math.max(1,num(c.n,1)),prog=clamp(num(c.progress),0,n);
var done= !!c.done||prog>=n;
var rw=c.reward||{};
var coins=isNum(rw.coins)?rw.coins:isNum(c.coins)?c.coins:null;
var xp=isNum(rw.xp)?rw.xp:isNum(c.xp)?c.xp:null;
var actions;
if(c.claimed)actions=h('span','cui-done-tag',null,[icon('check'),h('span',null,{text:'CLAIMED'})]);
else if(done){
actions=btn('btn-primary btn-sm cui-claim',[icon('gift'),h('span',null,{text:'CLAIM'})],function(){
var had=S.profile?num(S.profile.coins):0;
var res=act('onClaimChallenge',[c.id]);
if(res&&res.error)return;
var got=S.profile?num(S.profile.coins)-had:0;
toast('challenge',{text:chText(c),coins:got>0?got:coins,xp:xp});
},{fid:'claim-'+c.id,sound:'bat_perfect'});
}else if(canReroll){
actions=btn('btn-ghost btn-sm cui-reroll',[icon('reroll'),h('span',null,{text:'REROLL'})],function(){
act('onReroll',[c.id]);
},{fid:'reroll-'+c.id,label:'Reroll this challenge (free, once a day)'});
}
return h('article','cui-ch cui-ch--'+tier+(done?' is-done':'')+(c.claimed?' is-claimed':''),null,[
h('div','cui-ch-top',null,[
h('span','cui-tierchip cui-tierchip--'+tier,null,h('span',null,{text:upper(tier)})),
h('span','cui-ch-reward',null,[
coins!==null?coinAmount(coins):null,
xp!==null?h('span','cui-xpchip num',{text:'+'+fmtInt(xp)+' XP'}):null,
rw.bag?h('span','cui-reward',null,[icon('bag'),h('b',null,{text:bagName(rw.bag).replace(/ kit bag$/i,'').toUpperCase()+' BAG'})]):null
])
]),
h('p','cui-ch-text',{text:chText(c)}),
h('div','cui-ch-bottom',null,[
h('div','cui-ch-prog',null,[bar(prog/n,'cui-meter--ch'+(done?' is-full':''),'Progress'),h('span','cui-ch-n num',{text:fmtInt(prog)+' / '+fmtInt(n)})]),
actions||null
])
]);
}



function waitingIds(kind){
var p=S.profile||{};
if(kind==='ach')return achList().filter(function(a){var s=achState(p,a.id);return s.unlocked&& !s.claimed;}).map(function(a){return a.id;});
var dl=p.daily||{};
return(Array.isArray(dl.challenges)?dl.challenges:[]).concat(dl.weekly?[dl.weekly]:[])
.filter(function(c){return c&&c.done&& !c.claimed;}).map(function(c){return c.id;});
}
function claimAll(kind){
var had=S.profile?num(S.profile.coins):0,before=S.navSeq,got=0,rounds=0,seen={},ids;
var todo=function(){return waitingIds(kind).filter(function(id){return!seen[id];});};
while(rounds++ <6&&(ids=todo()).length){
for(var i=0;i<ids.length;i++){
seen[ids[i]]=true;
var res=call(kind==='ach'?'onClaimAchievement':'onClaimChallenge',ids[i]);
if(S.navSeq!==before)return;
if(!(res&&res.error))got++;
}
}
var coins=S.profile?num(S.profile.coins)-had:0;
if(got)toast('coins',{eyebrow:'CLAIM ALL',text:got+(kind==='ach'?' awards claimed':' challenges claimed'),coins:coins>0?coins:0});
refresh();
}
function claimAllRow(kind,n){
if(n<2)return null;
return h('div','cui-claimall',null,btn('btn-primary btn-sm cui-claim cui-claimall-btn',[icon('gift'),h('span',null,{text:'CLAIM ALL'}),h('b','num cui-claimall-n',{text:String(n)})],
function(){claimAll(kind);},{fid:'claim-all-'+kind,sound:'bat_perfect',label:'Claim all '+n+' rewards'}));
}
BUILDERS.challenges=function(d){
var p=S.profile||{};
var daily=p.daily||{};
var list=Array.isArray(d.challenges)?d.challenges:Array.isArray(daily.challenges)?daily.challenges:[];
var weekly=d.weekly||daily.weekly||null;
var canReroll= !daily.rerolled;
var body=[
claimAllRow('ch',claimableChallenges(p)),
label('TODAY',h('span','cui-label-note',{text:canReroll?'1 FREE REROLL':'REROLL USED'})),
list.length?h('div','cui-chs',null,list.map(function(c,i){return challengeCard(c,c.tier||TIER_BY_INDEX[i]||'hard',canReroll);}))
:h('p','sec-note',{text:'No challenges yet.'}),
h('p','sec-note',{text:'Three new challenges every day.'}),
weekly?label('THIS WEEK',h('span','cui-label-note',{text:'BIGGER. PAYS A KIT BAG.'})):null,
weekly?challengeCard(weekly,'weekly',false):null
];
return panelScreen({title:'CHALLENGES',cls:'cui-panel--challenges',body:body,right:coinPill(p.coins)});
};


function achById(id){var l=achList();for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
BUILDERS.achievements=function(d){
var p=S.profile||{};
var ui=S.ui.ach||(S.ui.ach={filter:'all'});
var list=achList();
var unlocked=unlockedAch(p),claimable=claimableAch(p);
var shown=list.filter(function(a){
var s=achState(p,a.id);
return ui.filter==='done'?s.unlocked:ui.filter==='todo'? !s.unlocked:true;
}).sort(function(a,b){
var sa=achState(p,a.id),sb=achState(p,b.id);
var ra=sa.unlocked&& !sa.claimed?0:1,rb=sb.unlocked&& !sb.claimed?0:1;
return ra-rb;
});
var grid=h('div','cui-achs',null,shown.map(function(a){
var s=achState(p,a.id),goal=Math.max(1,num(a.goal,1)),prog=clamp(num(s.progress),0,goal);
var state=s.claimed?'claimed':s.unlocked?'unlocked':'locked';
var foot;
if(state==='unlocked')foot=btn('btn-primary btn-sm cui-claim',[h('span',null,{text:'CLAIM'}),coinAmount(a.coins)],function(){
var res=act('onClaimAchievement',[a.id]);
if(!(res&&res.error))toast('coins',{text:a.name,coins:a.coins});
},{fid:'ach-'+a.id,sound:'bat_perfect'});
else if(state==='claimed')foot=h('span','cui-done-tag',null,[icon('check'),h('span',null,{text:'CLAIMED'})]);
else foot=h('span','cui-ach-pay',null,[coinAmount(a.coins)]);
return h('article','cui-ach cui-ach--'+state,{'aria-label':a.name+', '+state},[
h('div','cui-medal',null,[h('span','cui-medal-hex',null,icon(achIcon(a))),state==='locked'?icon('lock','cui-medal-lock'):null]),
h('div','cui-ach-txt',null,[
h('h4','cui-ach-name',{text:a.name}),
h('p','cui-ach-desc',{text:a.desc||''}),
state==='locked'&&goal>1?h('div','cui-ach-prog',null,[bar(prog/goal,'cui-meter--ach'),h('span','num',{text:fmtInt(prog)+'/'+fmtInt(goal)})]):null,
h('div','cui-ach-foot',null,foot)
])
]);
}));
var summary=h('div','cui-achsum',null,[
h('div','cui-achsum-n num',null,[h('b',null,{text:String(unlocked)}),h('span',null,{text:' / '+list.length})]),
h('div','cui-achsum-bar',null,[bar(list.length?unlocked/list.length:0,'cui-meter--gate','Achievements unlocked'),h('span','cui-achsum-t',{text:claimable?claimable+' READY TO CLAIM':'UNLOCKED'})])
]);
var filter=segmented([{id:'all',label:'ALL'},{id:'todo',label:'TO DO'},{id:'done',label:'UNLOCKED'}],ui.filter,function(v){
ui.filter=v;render('achievements',d,{instant:true});
},'Filter achievements','cui-tabs');
return panelScreen({
title:'ACHIEVEMENTS',cls:'panel--wide cui-panel--ach',scrollKey:'ach-'+ui.filter,
sub:h('div','cui-ach-sub',null,[summary,claimAllRow('ach',claimable),filter]),
body:shown.length?grid:h('p','sec-note',{text:ui.filter==='done'?'Nothing unlocked yet.':'All done.'}),
right:coinPill(p.coins)
});
};




function wearable(p,it){
if(!it|| !it.look|| !TC.LookTags)return true;
if(it.type!=='hair'&&it.type!=='facialHair')return true;
return TC.LookTags.allows(p&&p.g==='f'?'f':'m',it.type,it.look[it.type]);
}
function lockerTypes(p){
var present={};
items().forEach(function(it){if(it&&it.type&&wearable(p,it))present[it.type]=true;});
var out=TYPE_ORDER.filter(function(t){return present[t];});
for(var t in present)if(hasOwn.call(present,t)&&out.indexOf(t)<0)out.push(t);
if(!out.length)out=['bat','helmet'];
return out;
}
function itemCard(it,p,slot,shopIds){
var r=rarityOf(it),own=owns(p,it.id),eq=equippedId(p,slot)===it.id;
var inShop=shopIds.indexOf(it.id)>=0;
var bonus=batBonusText(it);

var stock= !own&& !inShop?careerFn('itemStock',[p,it.id]):null;
var career= !!(stock&& !stock.droppable),later= !!(stock&&stock.droppable&& !stock.available);
var polish=own&&slot==='bat'?careerFn('polishInfo',[p,it.id]):null;
var state=eq?[icon('check'),h('span',null,{text:'EQUIPPED'})]
:own?[h('span',null,{text:'EQUIP'})]
:[icon('lock'),h('span',null,{text:inShop?'IN SHOP':career?'CAP TOUR':later?'LEAGUE '+(num(stock.league)+1):'KIT BAGS'})];
return tap('cui-item r-'+r+(own?' is-owned':' is-locked')+(eq?' is-equipped':''),{
'aria-label':it.name+', '+r+(eq?', equipped':own?', tap to equip':', not owned yet'),
'aria-pressed':eq?'true':'false','data-fid':'it-'+it.id
},[
h('span','cui-item-art',{html:itemArt(it,myLook())}),
h('span','cui-item-rar',{text:upper(r)}),
h('span','cui-item-name',{text:it.name||it.id}),
bonus?h('span','cui-item-bonus num',{text:bonus}):it.desc?h('span','cui-item-desc',{text:it.desc}):null,
polish&&polish.tier?h('span','cui-item-polish',{'aria-label':'Polish '+polish.tier+' of '+polish.maxTier},polishPips(polish)):null,
h('span','cui-item-state',null,state)
],function(){
if(eq){toast('info',{text:it.name+': already on. Looking sharp. Ish.'});return;}
if(own){act('onEquip',[slot,it.id]);return;}
toast('info',{text:inShop?it.name+" is in today's shop."
:career?it.name+' is won on the Cap Tour. No bag has one.'
:later?it.name+' arrives with the '+(stock.leagueName||'next league')+'. Keep climbing.'
:it.name+' drops from Kit Bags. Keep swinging.'});
});
}

function polishPips(info){
var out=[];
for(var i=0;i<num(info.maxTier,3);i++)out.push(h('i',i<info.tier?'is-on':''));
return out;
}

function polishRow(p,batId){
var info=batId?careerFn('polishInfo',[p,batId]):null;
if(!info|| !info.owned)return null;
var coins=num(p.coins),nx=info.next;
var ctl=nx
?btn((coins>=nx.cost?'btn-primary':'btn-secondary')+' btn-sm cui-polish-go',[icon('sparkle'),h('span',null,{text:'POLISH'}),coinAmount(nx.cost)],function(){
var r=act('onPolish',[batId]);
if(r&&r.ok){
sfxAlt('ui_toggle',null,{pitch:1.1+0.08*num(r.tier)});
toast('info',{text:upper(r.name||'Polished')+'. '+(r.tier>=info.maxTier?'It will never be cleaner.':'Shinier. Not faster.')});
}
},{
disabled:coins<nx.cost,fid:'polish',
label:'Polish the bat to '+nx.name+' for '+nx.cost+' coins',
onDisabled:function(){toast('info',{text:'Need '+fmtInt(nx.cost-coins)+' more coins for '+nx.name+'.'});}
})
:h('span','cui-done-tag',null,[icon('check'),h('span',null,{text:'GLEAMING'})]);
return h('div','cui-polish',null,[
h('span','cui-polish-ic',null,icon('sparkle')),
h('div','cui-polish-txt',null,[
h('span','cui-polish-t',null,[h('b',null,{text:info.tier?upper(info.name):'UNPOLISHED'}),
h('span','cui-item-polish',{'aria-hidden':'true'},polishPips(info))]),
h('span','cui-polish-sub',{text:nx?(info.tier?'Next: ':'')+nx.name+' · '+nx.desc:info.desc||'Cosmetic only. Pure vanity.'})
]),
ctl
]);
}
function noneCard(p,slot){
var eq= !equippedId(p,slot);
return tap('cui-item cui-item--none is-owned'+(eq?' is-equipped':''),{'aria-label':'No '+typeMeta(slot).label.toLowerCase()+(eq?', equipped':''),'aria-pressed':eq?'true':'false','data-fid':'it-none-'+slot},[
h('span','cui-item-art',null,icon('cross')),
h('span','cui-item-rar',{text:'NONE'}),
h('span','cui-item-name',{text:'Nothing'}),
h('span','cui-item-desc',{text:'Bold. Minimal. Cold ears.'}),
h('span','cui-item-state',null,eq?[icon('check'),h('span',null,{text:'EQUIPPED'})]:[h('span',null,{text:'EQUIP'})])
],function(){if(!eq)act('onEquip',[slot,null]);});
}
function attrRow(a,p){
var r=attrRank(p,a.id),gb=gearBonus(p,a.id),eff=Math.min(ATTR_EFFECTIVE_MAX,r+gb),sp=num(p.skillPoints);
var maxed=r>=ATTR_MAX,cost=attrCost(r),can= !maxed&&sp>=cost;
var pips=h('span','cui-pips',{'aria-hidden':'true'});
for(var i=0;i<ATTR_MAX;i++)pips.appendChild(h('i',(i<r?'is-on':'')+(i>=5?' is-hi':'')));
for(var g=0;g<Math.min(gb,ATTR_EFFECTIVE_MAX-r);g++)pips.appendChild(h('i','is-gear'));
var up=btn('btn-primary btn-sm cui-attr-up',maxed?[h('span',null,{text:'MAX'})]:[icon('plus'),h('span','num',{text:cost+' PT'})],function(){
act('onSpendPoint',[a.id]);
},{
disabled: !can,fid:'up-'+a.id,label:maxed?a.name+' is maxed':'Upgrade '+a.name+' for '+cost+' skill '+plural(cost,'point'),
onDisabled:function(){toast('info',{text:maxed?a.name.charAt(0)+a.name.slice(1).toLowerCase()+' is already at the maximum.':'Needs '+cost+' skill '+plural(cost,'point')+'. Level up to earn more.'});}
});
return h('div','cui-attr cui-attr--'+a.id+(maxed?' is-max':''),null,[
h('span','cui-attr-ic',null,icon(a.icon)),
h('div','cui-attr-main',null,[
h('div','cui-attr-head',null,[
h('span','cui-attr-name',{text:a.name}),
h('span','cui-attr-rank num',null,[h('b',null,{text:String(r)}),h('span',null,{text:'/10'}),gb?h('span','cui-attr-gear',{text:'+'+gb+' GEAR'}):null])
]),
pips,
h('span','cui-attr-eff',{text:eff>0||a.always?a.effect(eff):attrPer(a)}),
a.id==='focus'&& !maxed?h('span','cui-attr-next',{text:focusNext(eff)}):null
]),
up
]);
}
BUILDERS.locker=function(d){
var p=S.profile||{};
var ui=S.ui.locker||(S.ui.locker={mode:'gear'});
if(d.mode&& !d.__modeApplied){ui.mode=d.mode==='attrs'?'attrs':'gear';d.__modeApplied=true;}
if(d.slot&& !d.__slotApplied){ui.slot=d.slot;d.__slotApplied=true;}
var mode=ui.mode==='attrs'?'attrs':'gear';
var types=lockerTypes(p);
var slot=types.indexOf(ui.slot)>=0?ui.slot:types[0];
ui.slot=slot;
var sp=num(p.skillPoints);
var modeSeg=segmented([
{id:'gear',label:[icon('shirt'),h('span',null,{text:' GEAR'})]},
{id:'attrs',label:[icon('points'),h('span',null,{text:' SKILLS'}),sp>0?h('span','cui-segbadge num',{text:String(sp)}):null]}
],mode,function(v){ui.mode=v;render('locker',d,{instant:true});notifySoon();},'Locker section','cui-tabs');

var content;
if(mode==='gear'){
var shopIds=shopToday(p);
var slotTabs=h('div','cui-slots',{role:'tablist','aria-label':'Gear slots','data-scroll':'slots'},types.map(function(t){
var all=items().filter(function(it){return it.type===t&&wearable(p,it);});
var ownN=all.filter(function(it){return owns(p,it.id);}).length;
var eqIt=itemById(equippedId(p,t));
return tap('cui-slot'+(t===slot?' is-on':''),{role:'tab','aria-selected':t===slot?'true':'false','data-fid':'slot-'+t,
'aria-label':typeMeta(t).tab+': '+ownN+' of '+all.length+' owned'+(eqIt?', wearing '+eqIt.name:'')},[
h('span','cui-slot-ic',null,icon(typeMeta(t).icon)),
h('span','cui-slot-t',{text:typeMeta(t).tab}),
h('small','num',{text:ownN+'/'+all.length})
],function(){
if(t===ui.slot)return;
S.tabDir=types.indexOf(t)>types.indexOf(ui.slot)?'r':'l';
ui.slot=t;
render('locker',d,{instant:true,keep:true});
});
}));
var list=items().filter(function(it){return it.type===slot&&wearable(p,it);}).sort(function(a,b){
var oa=owns(p,a.id)?0:1,ob=owns(p,b.id)?0:1;
if(oa!==ob)return oa-ob;
return RARITIES.indexOf(rarityOf(a))-RARITIES.indexOf(rarityOf(b));
});
var cards=list.map(function(it){return itemCard(it,p,slot,shopIds);});
if(typeMeta(slot).optional)cards.unshift(noneCard(p,slot));
var eqItem=itemById(equippedId(p,slot));
content=[
slotTabs,
h('div','cui-lk-body',{'data-scroll':'items-'+slot},[
h('div','cui-lk-now',null,[h('span','cui-eyebrow',{text:'WEARING'}),h('b',null,{text:eqItem?eqItem.name:'Nothing'}),
eqItem&&batBonusText(eqItem)?h('span','cui-item-bonus num',{text:batBonusText(eqItem)}):null]),
slot==='bat'&&eqItem?polishRow(p,eqItem.id):null,
h('div','cui-items',null,cards.length?cards:h('p','sec-note',{text:'Nothing in this drawer yet.'}))
])
];
}else{
var anyRank=attrList().some(function(a){return attrRank(p,a.id)>0;});
var respecLabel=p.respecUsed?'RESPEC · '+respecCost():'RESPEC · FREE';
var respec=anyRank
?confirmBtn('btn-ghost btn-sm cui-respec',respecLabel,'TAP AGAIN',function(){act('onRespec',[]);},{icon:'reroll',label:'Refund all skill points'})
:null;
content=[h('div','cui-lk-body',{'data-scroll':'attrs'},[
h('div','cui-sp-head',null,[
h('div','cui-sp-big',null,[icon('points'),h('b','num',{text:String(sp)}),h('span',null,{text:'SKILL '+plural(sp,'POINT')})]),
respec
]),
h('p','cui-sp-note',{text:'Ranks 1\u20135 cost 1 point, 6\u201310 cost 2. Gear adds on top, up to 12. Cap Tour and Trials only: Play Now stays pure.'}),
h('div','cui-attrs',null,attrList().map(function(a){return attrRow(a,p);}))
])];
}

var root=h('div','cui-full cui-locker cui-locker--'+mode,null,[
h('div','cui-scrim cui-scrim--top',{'aria-hidden':'true'}),
h('div','cui-locker-grid',null,[
h('div','cui-locker-a',null,[
topBar('LOCKER',coinPill(p.coins)),
h('div','cui-stage cui-locker-stage',null,[
h('div','cui-preview',{'data-preview':'','aria-hidden':'true'}),
h('div','cui-toast-anchor',{'data-toast-anchor':'','aria-hidden':'true'}),
h('div','cui-stage-tools',null,[h('span'),btn('btn-secondary btn-sm cui-editlook',[icon('pencil'),h('span',null,{text:'EDIT LOOK'})],editLook,{fid:'editlook'})])
])
]),
h('div','cui-sheet cui-locker-sheet',null,[modeSeg].concat(content))
])
]);
root.__mounted=function(first){
var tabsEl=root.querySelector('.cui-slots');
var on=tabsEl&&tabsEl.querySelector('.cui-slot.is-on');
if(first&&on)tabsEl.scrollLeft=Math.max(0,on.offsetLeft-12);
};
return root;
};


var RARITY_WORD={common:'COMMON',rare:'RARE',epic:'EPIC',legendary:'LEGENDARY'};
function oddsBlock(odds){
var barEl=h('span','cui-odds-bar',{'aria-hidden':'true'});
RARITIES.forEach(function(r,i){if(odds[i]>0)barEl.appendChild(h('i','r-'+r,{style:{width:odds[i]+'%'}}));});
return h('div','cui-odds',{'aria-label':RARITIES.map(function(r,i){return RARITY_WORD[r].toLowerCase()+' '+odds[i]+'%';}).join(', ')},[
barEl,
h('span','cui-odds-legend num',{'aria-hidden':'true'},RARITIES.map(function(r,i){
return h('span','cui-odds-k r-'+r+(odds[i]>0?'':' is-zero'),null,[h('i'),h('span',null,{text:RARITY_WORD[r].charAt(0)+RARITY_WORD[r].slice(1).toLowerCase()+' '+odds[i]+'%'})]);
}))
]);
}
function openBag(bagId){
var before=S.navSeq;
var res=call('onOpenBag',bagId);
if(S.navSeq!==before)return;
if(res&&res.error){errorToast(res.error);refresh();return;}
if(res&&Array.isArray(res.items)){show('bagopen',{bagId:bagId,result:res});return;}
refresh();
}
BUILDERS.bags=function(d){
var p=S.profile||{};
var coins=num(p.coins);
var since=num(p.pity&&p.pity.sinceLegendary);
var bags=bagList().map(function(b){
var have=ownedBags(p,b.id);
var afford=have>0||coins>=b.price;
var open=btn((afford?'btn-primary':'btn-secondary')+' btn-sm cui-bag-open',have>0
?[h('span',null,{text:'OPEN · FREE'})]
:afford?[h('span',null,{text:'OPEN'}),coinAmount(b.price)]
:[h('span',null,{text:'NEED'}),coinAmount(b.price-coins),h('span',null,{text:'MORE'})],function(){openBag(b.id);},{
disabled: !afford,fid:'open-'+b.id,
label:have>0?'Open one of your '+have+' '+b.name+'s for free':afford?'Open '+b.name+' for '+b.price+' coins':b.name+': need '+(b.price-coins)+' more coins',
onDisabled:function(){toast('info',{text:'Need '+fmtInt(b.price-coins)+' more coins. Every run pays one.'});}
});
return h('article','cui-bagcard cui-bagcard--'+b.id+(afford?'':' is-poor')+(have?' is-owned':''),null,[
h('div','cui-bagcard-art',{html:bagArt(b.id)},have?h('span','cui-bagcard-have num',{text:'×'+have}):null),
h('div','cui-bagcard-info',null,[
h('div','cui-bagcard-head',null,[h('h3','cui-bagcard-name',{text:b.name}),h('span','cui-bagcard-count num',{text:b.count+' ITEMS'})]),
oddsBlock(b.odds),
b.guarantee?h('span','cui-bagcard-note',null,[icon('sparkle'),h('span',null,{text:b.guarantee})]):null,
b.pity?h('span','cui-bagcard-note',null,[icon('trophy'),h('span',null,{text:'Legendary guaranteed within '+Math.max(1,pityLimit()-since)+' Pro/Legend '+plural(Math.max(1,pityLimit()-since),'bag')})]):null,
open
])
]);
});

var sc=hasHandler('onShowcase')?call('onShowcase'):careerFn('showcase',[p]);
var showcaseEl=sc&&sc.item?showcaseCard(sc,p,coins):null;
var shopIds=shopToday(p,d.shop);
var shop=shopIds.map(function(id){
var it=itemById(id);
if(!it)return null;
var own=owns(p,id),price=priceOf(it),afford=coins>=price,r=rarityOf(it);
var buyBtn=own?h('span','cui-done-tag',null,[icon('check'),h('span',null,{text:'OWNED'})])
:btn((afford?'btn-primary':'btn-secondary')+' btn-sm cui-buy',[h('span',null,{text:'BUY'}),coinAmount(price)],function(){
act('onBuy',[id]);
if(owns(S.profile,id))toast('info',{text:it.name+' is yours. Find it in the Locker.'});
},{disabled: !afford,fid:'buy-'+id,label:'Buy '+it.name+' for '+price+' coins',onDisabled:function(){toast('info',{text:'Need '+fmtInt(price-coins)+' more coins.'});}});
return h('article','cui-shopitem r-'+r+(own?' is-owned':''),null,[
h('span','cui-item-art',{html:itemArt(it,myLook())}),
h('span','cui-item-rar',{text:upper(r)}),
h('span','cui-item-name',{text:it.name}),
h('span','cui-item-desc',{text:batBonusText(it)||typeMeta(it.type).label}),
buyBtn
]);
});
var body=[
label('KIT BAGS',h('span','cui-label-note',{text:'COINS ONLY · ODDS SHOWN'})),
h('div','cui-bags',null,bags),
showcaseEl?label('THE SHOWCASE',h('span','cui-label-note',{text:'ONE A WEEK'})):null,
showcaseEl,
label("TODAY'S SHOP",h('span','cui-label-note',{text:'NEW STOCK TOMORROW'})),
h('div','cui-shop',null,shop),
h('p','sec-note cui-fineprint',{text:'Coins are earned in play. Duplicates turn into coins.'})
];
return panelScreen({title:'KIT BAGS',cls:'panel--wide cui-panel--bags',body:body,right:coinPill(coins)});
};

function daysToMonday(){
var d=new Date().getDay();
return d===0?1:8-d;
}
function showcaseCard(sc,p,coins){
var it=sc.item,r=rarityOf(sc.rarity||it),own=owns(p,sc.itemId),price=num(sc.price),afford=coins>=price;
var left=daysToMonday();
var ctl=sc.sold||own?h('span','cui-done-tag',null,[icon('check'),h('span',null,{text:sc.sold?'SOLD · YOURS':'OWNED'})])
:btn((afford?'btn-primary':'btn-secondary')+' btn-sm cui-buy cui-sc-buy',[h('span',null,{text:'BUY'}),coinAmount(price)],function(){
var res=act('onBuyShowcase',[]);
if(res&&res.ok){
sfxAlt('reveal_'+r,'bat_perfect',{});
toast('info',{text:(it.name||'It')+' is yours. Find it in the Locker.'});
}
},{disabled: !afford,fid:'buy-showcase',label:'Buy '+it.name+' from the Showcase for '+price+' coins',
onDisabled:function(){toast('info',{text:'Need '+fmtInt(price-coins)+' more coins. It waits until Monday.'});}});
return h('article','cui-showcase r-'+r+(sc.sold||own?' is-sold':''),null,[
h('div','cui-sc-glass',null,[h('span','cui-item-art',{html:itemArt(it,myLook())}),h('span','cui-sc-shine',{'aria-hidden':'true'})]),
h('div','cui-sc-info',null,[
h('span','cui-item-rar',{text:upper(r)+' · '+upper(typeMeta(it.type).label)}),
h('h3','cui-sc-name',{text:it.name||sc.itemId}),
h('span','cui-item-desc',{text:batBonusText(it)||it.desc||''}),
h('span','cui-sc-blurb',{text:sc.sold?'A new piece goes behind the glass on Monday.':(sc.blurb||'')+' '+(left===1?'Gone tomorrow.':'Here for '+left+' more days.')}),
ctl
])
]);
}



var coinTickAt=0;
function coinTick(){
var t=now();
if(t-coinTickAt<62)return;
coinTickAt=t;
sfxAlt('coin_tick',null,{volume:0.5});
}
function countUp(el,from,to,ms,fmt,onStep){
fmt=fmt||fmtInt;
var start=now(),id=0,stopped=false,last=null;
function tick(){
if(stopped)return;
var t=clamp((now()-start)/ms,0,1),e=1-Math.pow(1-t,3);
var txt=fmt(from+(to-from)*e);
setText(el,txt);
if(onStep&&last!==null&&txt!==last)onStep();
last=txt;
if(t<1)id=raf(tick);
}
if(ms<=0||reducedMotion())setText(el,fmt(to));
else{setText(el,fmt(from));id=raf(tick);}
return{finish:function(){stopped=true;caf(id);setText(el,fmt(to));}};
}

function Sequencer(steps,onDone){
var i= -1,t=0,dead=false,anims=[];
var self={done:false};
function step(){
if(dead)return;
i++;
if(i>=steps.length){end();return;}
var ms=0;
try{ms=steps[i].run(self)||0;}catch(e){warn('reveal step',e);}
t=later(step,ms);
}
function end(){
if(self.done)return;
self.done=true;
anims.forEach(function(a){try{a.finish();}catch(e){}});
anims=[];
if(onDone)onDone();
}
self.track=function(a){anims.push(a);return a;};
self.start=function(){step();};
self.skip=function(){
if(self.done||dead)return;
clearTimeout(t);
anims.forEach(function(a){try{a.finish();}catch(e){}});
anims=[];
for(var k=Math.max(i,0);k<steps.length;k++){try{steps[k].finish(self);}catch(e){warn('reveal finish',e);}}
i=steps.length;
end();
};
self.cancel=function(){
dead=true;
clearTimeout(t);
anims.forEach(function(a){try{a.finish();}catch(e){}});
anims=[];
};
return self;
}


function resultWordSVG(word,tone){
var tl=word.length>5?' textLength="330" lengthAdjust="spacingAndGlyphs"':'';
return'<svg class="cui-rw-wordsvg" viewBox="0 0 360 112" role="img" aria-label="'+word+'" focusable="false">'+
'<text x="186" y="97" text-anchor="middle" class="cui-w-sh"'+tl+'>'+word+'</text>'+
'<text x="180" y="90" text-anchor="middle" class="cui-w-line"'+tl+'>'+word+'</text>'+
'<text x="180" y="90" text-anchor="middle" class="cui-w cui-w--'+tone+'"'+tl+'>'+word+'</text></svg>';
}
var BIGSTAR='<svg viewBox="-2 -2 28 28" aria-hidden="true" focusable="false"><path class="cui-bigstar-sh" d="'+STAR_PATH+'" transform="translate(.7 1.5)"/><path class="cui-bigstar" d="'+STAR_PATH+'"/></svg>';
function findChallenge(p,id){
var d=(p&&p.daily)||{};
var list=(Array.isArray(d.challenges)?d.challenges:[]).concat(d.weekly?[d.weekly]:[]);
for(var i=0;i<list.length;i++)if(list[i]&&list[i].id===id)return list[i];
return null;
}
function leagueRef(v){
if(isNum(v))return leagues()[v]||null;
if(typeof v==='string'){var l=leagues();for(var i=0;i<l.length;i++)if(l[i].id===v)return l[i];return null;}
return v&&typeof v==='object'?v:null;
}
function unlockLines(R,d,p,info){
var out=[];
var u=R.unlocks||{};
if(d.unlockText)out.push({tone:'lime',icon:'sparkle',text:upper(d.unlockText)});
if(u.league!==null&&u.league!==undefined&&u.league!==false){
var L=leagueRef(u.league);
out.push({tone:'lime',icon:'trophy',text:upper((L&&L.name)||'The next league')+' UNLOCKED'});

var li=L?leagues().indexOf(L): -1,IL=CD().ITEM_LEAGUE;
var fresh=li>0&&Array.isArray(IL)&&Array.isArray(IL[li])?IL[li].length:0;
if(fresh)out.push({tone:'cream',icon:'bag',text:fresh+' NEW '+(fresh===1?'ITEM':'ITEMS')+' IN THE KIT BAGS'});
}

if(R.trial&&R.trial.expired)out.push({tone:'navy',icon:'stopwatch',text:'THAT TRIAL WAS FROM THE DAY BEFORE YESTERDAY · SCORE KEPT'});
if(u.trophy){
var lr=u.leagueReward||{};
out.push({tone:'lime',icon:'trophy',text:'TROPHY: '+upper(u.trophy)+(lr.bag?' + '+upper(bagName(lr.bag)):'')});
}
if(u.rivalItem){
var it=itemById(typeof u.rivalItem==='object'?u.rivalItem.id:u.rivalItem);
out.push({tone:'red',icon:'rival',text:'RIVAL BEATEN · '+upper(it?it.name:'their gear')+' IS YOURS'});
}
if(u.nextFixture){
var nf=findFixture(typeof u.nextFixture==='object'?u.nextFixture.id:u.nextFixture);
if(nf)out.push({tone:'cream',icon:'map',text:'UNLOCKED: '+upper(nf.isFinal?'THE FINAL':nf.fixture.title)});
}
if(u.hint)out.push({tone:'navy',icon:'star',text:upper(u.hint)});
else if(info&&(u.league===null||u.league===undefined||u.league===false)){
var nextL=leagues()[info.li+1];
if(nextL&& !leagueStatus(p,info.li+1).unlocked){
var st=leagueStatus(p,info.li);
if(st.need>0)out.push({tone:'navy',icon:'star',text:st.need+' MORE '+(st.need===1?'STAR':'STARS')+(st.won?'':' + THE FINAL')+' UNLOCK THE '+upper(nextL.name)});
else if(!st.won)out.push({tone:'navy',icon:'trophy',text:'WIN THE FINAL TO UNLOCK THE '+upper(nextL.name)});
}
}
return out;
}
function lvlBurst(u){
return h('div','cui-lvlup',{role:'status'},[
h('span','cui-lvlup-rays',{'aria-hidden':'true'}),
h('div','cui-lvlup-card',null,[
h('span','cui-lvlup-t',{text:'LEVEL UP!'}),
h('span','cui-lvlup-n num',{text:String(num(u.level,2))}),
h('span','cui-lvlup-rw',null,[h('small',null,{text:'CAP TRACK'}),u.reward?rewardChip(u.reward):h('b',null,{text:'+1 SKILL POINT'})])
])
]);
}
BUILDERS.rewards=function(d){
var p=S.profile||{};
var R=d.rewards||{};
var won=R.won!==undefined? !!R.won: !!d.won;
var info=d.fixtureId?findFixture(d.fixtureId):null;
var f=d.fixture||(info&&info.fixture)||null;
var mode=d.mode||(f?'career':'quick');
var objectives=d.objectives||(f&&f.stars)||null;
var stars=starArr({stars:R.stars}),fresh=starArr({stars:R.newStars});
var showStars=mode!=='quick'&&(!!(objectives&&objectives.length)||(Array.isArray(R.stars)&& !!f));
var word=d.tied?'TIED':won?'WON':'LOST';
var tone=d.tied?'cream':won?'lime':'red';
var headline=d.headline||(d.summary&&d.summary.headline)||'';

var head=h('div','cui-rw-head cui-rw-head--'+tone+' cui-rv',null,[
h('div','cui-rw-word',{html:resultWordSVG(word,tone)}),
f||mode==='trial'?h('p','cui-rw-fx',{text:f?(info?upper(info.league.name)+' · ':'')+upper(f.title||''):'DAILY TRIAL'}):null,
headline?h('p','cui-rw-headline',{text:upper(headline)}):null,
d.scoreLine?h('p','cui-rw-score',null,h('span','cui-rw-score-in num',{text:upper(d.scoreLine)})):null
]);
var near=R.nearMiss?h('div','cui-nearmiss cui-rv',{role:'status'},h('div','cui-nearmiss-in',null,[icon('pulse'),h('span',null,{text:R.nearMiss})])):null;

var starSlots=[];
var starsEl=showStars?h('div','cui-rw-stars cui-rv',{'aria-label':starCount(stars)+' of 3 stars'},[0,1,2].map(function(i){
var o=objectives&&objectives[i];
var slot=h('div','cui-rw-star'+(fresh[i]?' is-fresh':''),null,[
h('span','cui-rw-star-art',{html:BIGSTAR}),
h('span','cui-sparks',{'aria-hidden':'true'},[h('i'),h('i'),h('i'),h('i'),h('i'),h('i')]),
h('span','cui-rw-star-lbl',{text:o?objShort(o):['WIN','STAR 2','STAR 3'][i]}),
fresh[i]?h('span','cui-rw-new',{text:'NEW'}):null
]);
starSlots.push(slot);
return slot;
})):null;


var cb=R.coins&&Array.isArray(R.coins.breakdown)?R.coins.breakdown.filter(function(l){return l&&num(l.amount)!==0;}):[];
var coinTotal=R.coins&&isNum(R.coins.total)?R.coins.total:cb.reduce(function(s,l){return s+num(l.amount);},0);
var totalEl=h('b','num',{text:'0'});
var lineEls=cb.map(function(l){
var v=h('b','num',{text:'0'});
var li=h('li','cui-rw-line cui-rv',null,[h('span','cui-rw-line-l',{text:l.label}),h('span','cui-rw-line-v',null,[h('span',null,{text:'+'}),v])]);
li.__v=v;li.__amt=num(l.amount);
return li;
});
var coinsEl=h('section','cui-rw-coins cui-rv',{'aria-label':'Coins earned: '+coinTotal},[
h('div','cui-rw-sec-head',null,[h('span','cui-rw-sec-t',{text:'COINS'}),h('span','cui-rw-total',null,[coinIcon(),totalEl])]),
lineEls.length?h('ul','cui-rw-lines',null,lineEls):null
]);


var X=R.xp||{};
var ups=Array.isArray(X.levelUps)?X.levelUps:[];
var gained=num(X.gained);
var toL,toX,fromL,fromX;
if(X.to&&typeof X.to==='object'){toL=num(X.to.level,num(p.level,1));toX=num(X.to.xp);}
else{toL=num(p.level,1);toX=isNum(X.to)?X.to:num(p.xp);}
if(X.from&&typeof X.from==='object'){fromL=num(X.from.level,Math.max(1,toL-ups.length));fromX=num(X.from.xp);}
else{
fromL=Math.max(1,toL-ups.length);
if(isNum(X.from)&&X.from<=xpToNext(fromL))fromX=X.from;
else if(!ups.length)fromX=toX-gained;
else{
var mid=0;
for(var ml=fromL+1;ml<toL;ml++)mid+=xpToNext(ml);
fromX=xpToNext(fromL)-(gained-toX-mid);
}
}
fromX=clamp(fromX,0,xpToNext(fromL));
var segs=[],Lc=fromL,xc=fromX;
ups.forEach(function(u){segs.push({lvl:Lc,a:xc/xpToNext(Lc),b:1,up:u});Lc=num(u.level,Lc+1);xc=0;});
segs.push({lvl:Lc,a:xc/xpToNext(Lc),b:Lc>=MAX_LEVEL?1:clamp(toX/xpToNext(Lc),0,1),end:true});
var lvNum=h('b','num',{text:String(fromL)});
var xpGain=h('b','num',{text:'0'});
var xpBar=bar(segs[0].a,'cui-meter--xp cui-rw-xpbar','Experience');
var xpN=h('span','cui-rw-xpn num',{text:fmtInt(fromX)+' / '+fmtInt(xpToNext(fromL))+' XP'});
var upsList=h('ul','cui-rw-ups');
var xpEl=h('section','cui-rw-xp cui-rv',null,[
h('div','cui-rw-sec-head',null,[
h('span','cui-rw-lv',null,[h('small',null,{text:'LEVEL'}),lvNum]),
h('span','cui-rw-xpgain num',null,[h('span',null,{text:'+'}),xpGain,h('span',null,{text:' XP'})])
]),
xpBar,xpN,upsList
]);
function setBar(frac,instant){
var fill=xpBar.__fill;
if(instant){fill.classList.add('no-anim');fill.style.width=(clamp(frac,0,1)*100).toFixed(1)+'%';void fill.offsetWidth;fill.classList.remove('no-anim');}
else fill.style.width=(clamp(frac,0,1)*100).toFixed(1)+'%';
}
var added=[];
function addUp(u){
if(added.indexOf(u)>=0)return;
added.push(u);
upsList.appendChild(h('li','cui-rw-up',null,[h('span','cui-rw-up-lv num',{text:'LV '+num(u.level)}),u.reward?rewardChip(u.reward,'cui-reward--sm'):null,h('span','cui-rw-up-sp',{text:'+1 SKILL PT'})]));
}


var tickItems=[];
(Array.isArray(R.challengesCompleted)?R.challengesCompleted:[]).forEach(function(c){
var o=typeof c==='string'?findChallenge(p,c):c;

var pend= !(o&&o.pending===false);
tickItems.push({ic:'list',eb:pend?'CHALLENGE DONE · TAP TO CLAIM':'CHALLENGE DONE',t:chText(o||{text:String(c)}),
rw:o&&o.reward?o.reward:null,pending:pend,to:'challenges'});
});
(Array.isArray(R.achievementsUnlocked)?R.achievementsUnlocked:[]).forEach(function(a){
var o=typeof a==='string'?achById(a):a&&a.id&& !a.name?achById(a.id):a;
var pend= !(a&&typeof a==='object'&&a.pending===false);
tickItems.push({ic:achIcon(o),eb:pend?'ACHIEVEMENT · TAP TO CLAIM':'ACHIEVEMENT',t:(o&&o.name)||String(a),
rw:o&&isNum(o.coins)?{coins:o.coins}:null,pending:pend,to:'achievements'});
});
(Array.isArray(R.records)?R.records:[]).forEach(function(r){
if(r&&r.label)tickItems.push({ic:'star',eb:'NEW RECORD',t:r.label+' · '+fmtInt(r.value),rw:null});
});
var pendItems=tickItems.filter(function(t){return t.pending;});
var pendSum=pendItems.reduce(function(s,t){return s+(t.rw&&isNum(t.rw.coins)?t.rw.coins:0);},0);
var pendCoins=R.coins&&isNum(R.coins.pending)&&R.coins.pending>0?R.coins.pending:pendSum;
var seq=null;
function goClaim(to){
if(seq&& !seq.done){seq.skip();return;}
show(to==='achievements'?'achievements':'challenges',{});
}
var tickEls=tickItems.map(function(t){
var kids=[
h('span','cui-rw-tick-box',null,icon('check')),
h('span','cui-rw-tick-txt',null,[h('small',null,{text:t.eb}),h('span',null,{text:t.t})]),
t.rw?rewardChip(t.rw,'cui-reward--sm'+(t.pending?' cui-reward--pending':'')):null
];
if(!t.pending|| !t.to)return h('li','cui-rw-tick cui-rv',null,kids);
kids.push(icon('next','cui-rw-tick-go'));
var b=tap('cui-rw-tick cui-rw-tick--claim',{'aria-label':t.t+': claim it on the '+t.to+' screen','data-fid':'goclaim-'+t.to},kids,function(){goClaim(t.to);});
return h('li','cui-rw-tickli cui-rv',null,b);
});
var claimHead=pendItems.length?h('div','cui-rw-claimhead cui-rv',{role:'status'},[
h('span','cui-rw-sec-t',{text:pendItems.length===1?'READY TO CLAIM':pendItems.length+' READY TO CLAIM'}),
pendCoins>0?h('span','cui-rw-claimtot',null,[coinIcon(),h('b','num',{text:'+'+fmtInt(pendCoins)}),h('small',null,{text:'TO CLAIM'})]):null
]):null;
var unl=unlockLines(R,d,p,info);
var unlockEls=unl.map(function(u){return h('div','cui-unlock cui-unlock--'+u.tone+' cui-rv',null,h('div','cui-unlock-in',null,[icon(u.icon),h('span',null,{text:u.text})]));});




var canNext=d.nextMatch!==undefined? !!d.nextMatch:d.next!==undefined? !!d.next:(mode==='career'&&(won|| !!(R.unlocks&&R.unlocks.nextFixture)));
var nm=d.nextMatch&&typeof d.nextMatch==='object'?d.nextMatch:null;
var nextSub=nm?(nm.title||nm.sub||''):'';
var nextB=canNext?btn((won?'btn-primary':'btn-secondary')+' cui-rw-next'+(nextSub?' btn-2l':''),[
h('span','btn-2l-t',null,[h('span',null,{text:'NEXT MATCH'}),nextSub?h('small',null,{text:upper(nextSub)}):null]),
icon('play','btn-play-ic')],function(){
act(hasHandler('onNextMatch')?'onNextMatch':'onNext',[],function(){var nx=nextFixture(S.profile||{});if(nx)show('brief',{fixtureId:nx.fixture.id});else show('hub',{});});
},{fid:'next'}):null;
var retryPrimary= !(won&&canNext);
var againSub=mode==='career'?'SAME FIXTURE':mode==='trial'?'SAME TRIAL':'SAME SETTINGS';
var pa=d.playAgain&&typeof d.playAgain==='object'?d.playAgain:null;
var retryB=btn((retryPrimary?'btn-primary':'btn-secondary')+' btn-2l cui-rw-retry',[icon('restart'),h('span','btn-2l-t',null,[
h('span',null,{text:upper((pa&&pa.label)||'PLAY AGAIN')}),h('small',null,{text:pa&&pa.sub?upper(pa.sub):againSub})])],function(){
act(hasHandler('onPlayAgain')?'onPlayAgain':'onRetry',[],function(){});
},{fid:'retry',label:'Play again: '+againSub.toLowerCase()});
var hubB=btn('btn-secondary cui-rw-hub',[icon('home'),h('span','cui-rw-hub-t',{text:'HUB'})],function(){
act('onHub',[],function(){show('hub',{});});
},{fid:'hub',label:'Back to the hub'});
(retryPrimary?retryB:nextB).setAttribute('data-primary','');

var hint=h('p','cui-rw-skip tc-skipchip',{'aria-hidden':'true',text:'TAP TO SKIP'});

var wagon=Array.isArray(d.wagon)&&d.wagon.length&&TC.UI&&typeof TC.UI.wagonBlock==='function'?TC.UI.wagonBlock(d.wagon,'cui-rw-wagon'):null;
var left=h('div','cui-rw-left',null,[head,near,starsEl,wagon]);
var right=h('div','cui-rw-right',null,[coinsEl,xpEl,claimHead,tickEls.length?h('ul','cui-rw-ticks',null,tickEls):null].concat(unlockEls));
var root=panelScreen({
title:mode==='trial'?'TRIAL RESULT':mode==='quick'?'MATCH REWARDS':'FULL TIME',noBack:true,
cls:'panel--wide cui-panel--rewards'+(near?' has-near':''),bodyCls:'cui-rw-body',
body:[h('div','cui-rw-cols',null,[left,right]),hint],
foot:[hubB,retryB,nextB],footCls:'panel-foot--row cui-rw-foot'+(nextB?' has-next':''),right:coinPill(p.coins)
});
var body=root.__body;
var panel=root.querySelector('.panel');
var pillB=root.querySelector('[data-coins] b');
var pillTo=num(p.coins),pillFrom=pillTo-coinTotal;
if(pillB)setText(pillB,fmtInt(pillFrom));

function reveal(el){
if(!el)return;
el.classList.add('is-shown');
if(!body||reducedMotion())return;
var br=body.getBoundingClientRect(),er=el.getBoundingClientRect();
if(er.bottom>br.bottom-8){
var top=body.scrollTop+er.bottom-br.bottom+28;
if(body.scrollTo)body.scrollTo({top:top,behavior:'smooth'});else body.scrollTop=top;
}
}
function shown(el){if(el)el.classList.add('is-shown');}
var burst=null;
function dropBurst(){
if(!burst)return;
var b=burst;burst=null;
b.classList.add('is-out');
later(function(){removeEl(b);},reducedMotion()?0:260);
}
var steps=[];
steps.push({run:function(){reveal(head);sfx(won?'win':'lose');return 700;},finish:function(){shown(head);}});
if(near)steps.push({run:function(){reveal(near);vibrate(20);return 700;},finish:function(){shown(near);}});
if(starsEl){
steps.push({run:function(){reveal(starsEl);return 220;},finish:function(){shown(starsEl);}});
starSlots.forEach(function(slot,i){
steps.push({
run:function(){
slot.classList.add('is-shown');
if(!stars[i])return 240;
slot.classList.add('is-earned','is-pop');
sfxAlt('star_pop','bat_perfect',{pitch:1+i*0.14});
vibrate(14);
return 520;
},
finish:function(){slot.classList.add('is-shown');if(stars[i])slot.classList.add('is-earned');}
});
});
}
var running=0;
steps.push({
run:function(sq){
reveal(coinsEl);
if(lineEls.length)return 260;
sq.track(countUp(totalEl,0,coinTotal,520,null,coinTick));
if(pillB)sq.track(countUp(pillB,pillFrom,pillTo,520));
return 560;
},
finish:function(){shown(coinsEl);setText(totalEl,fmtInt(coinTotal));if(pillB)setText(pillB,fmtInt(pillTo));}
});
lineEls.forEach(function(li,k){
steps.push({
run:function(sq){
reveal(li);
var a=running;
running+=li.__amt;
var to=k===lineEls.length-1?coinTotal:running;
sq.track(countUp(li.__v,0,li.__amt,340,null,coinTick));
sq.track(countUp(totalEl,a,to,340));
if(pillB)sq.track(countUp(pillB,pillFrom+a,pillFrom+to,340));
sfxAlt('coin_tick','ui_tap',{pitch:1.1+k*0.05});
return 360;
},
finish:function(){shown(li);setText(li.__v,fmtInt(li.__amt));setText(totalEl,fmtInt(coinTotal));if(pillB)setText(pillB,fmtInt(pillTo));}
});
});
steps.push({run:function(sq){reveal(xpEl);sq.track(countUp(xpGain,0,gained,800));return 260;},finish:function(){shown(xpEl);setText(xpGain,fmtInt(gained));}});
segs.forEach(function(sg){
var need=xpToNext(sg.lvl);
steps.push({
run:function(){
dropBurst();
setText(lvNum,String(sg.lvl));
setBar(sg.a,true);
raf(function(){setBar(sg.b);});
setText(xpN,sg.up?fmtInt(need)+' / '+fmtInt(need)+' XP':sg.lvl>=MAX_LEVEL?'MAX LEVEL':fmtInt(toX)+' / '+fmtInt(need)+' XP');
return sg.up?560:700;
},
finish:function(){
setText(lvNum,String(sg.lvl));
setBar(sg.b,true);
setText(xpN,sg.lvl>=MAX_LEVEL?'MAX LEVEL':fmtInt(sg.up?need:toX)+' / '+fmtInt(need)+' XP');
}
});
if(sg.up){
steps.push({
run:function(){
burst=lvlBurst(sg.up);
panel.appendChild(burst);
sfxAlt('level_up','six_horn');vibrate([20,40,30]);
setText(lvNum,String(num(sg.up.level,sg.lvl+1)));
addUp(sg.up);
later(function(){setBar(0,true);},200);
return 1700;
},
finish:function(){dropBurst();addUp(sg.up);setText(lvNum,String(num(sg.up.level,sg.lvl+1)));setBar(0,true);}
});
}
});
var tickMs=tickEls.length>4?220:320;
if(claimHead)steps.push({run:function(){reveal(claimHead);if(pendCoins>0)sfxAlt('coin_tick','ui_tap',{pitch:1.2});return 240;},finish:function(){shown(claimHead);}});
tickEls.forEach(function(el){
steps.push({run:function(){reveal(el);el.classList.add('is-pop');sfx('ui_tap',{pitch:1.3});return tickMs;},finish:function(){shown(el);}});
});
unlockEls.forEach(function(el,k){
steps.push({run:function(){reveal(el);if(unl[k].tone==='lime')sfx('crowd_cheer',{intensity:0.6});return 440;},finish:function(){shown(el);}});
});
seq=Sequencer(steps,function(){
dropBurst();
root.classList.add('is-done');
if(inputKeys()){var pr=root.querySelector('[data-primary]');if(pr){try{pr.focus({preventScroll:true});}catch(e){pr.focus();}}}
});
S.seq=seq;


if(TC.SkipTap)TC.SkipTap.bind(root,function(){if(!seq.done)seq.skip();},{when:function(){return!seq.done;}});
else if(body)body.addEventListener('click',function(){if(!seq.done)seq.skip();});
root.addEventListener('keydown',function(ev){
if(seq.done||(ev.key!==' '&&ev.key!=='Enter'&&ev.key!=='Spacebar'))return;
ev.preventDefault();ev.stopPropagation();
seq.skip();
});
root.__mounted=function(first){
if(!first){seq.skip();return;}
if(reducedMotion()||d.instant)seq.skip();else seq.start();
};
return root;
};


var CARD_BACK='<svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect x="2" y="2" width="96" height="136" rx="9" fill="#14264A"/>'+
'<path d="M0 30 L100 0 V18 L0 48 Z M0 92 L100 62 V80 L0 110 Z" fill="#1E3563"/>'+
'<rect x="10" y="10" width="80" height="120" rx="5" fill="none" stroke="#C8F03C" stroke-width="2" stroke-dasharray="5 4"/>'+
'<text x="50" y="84" text-anchor="middle" class="cui-cardback-mark cui-cardback-line" transform="rotate(-8 50 72)">T!</text>'+
'<text x="50" y="84" text-anchor="middle" class="cui-cardback-mark" transform="rotate(-8 50 72)">T!</text></svg>';
function normDrop(x){
if(!x)return{item:{name:'???',type:'bat',rarity:'common'},duplicate:false,coins:0};
var it=x.item&&typeof x.item==='object'?x.item:itemById(x.item||x.id);
if(!it)it={id:x.item||x.id,name:String(x.item||x.id||'???'),type:'bat',rarity:x.rarity||'common'};
return{item:it,duplicate: !!x.duplicate,coins:num(x.coins)};
}
function dropCard(dr,i){
var it=dr.item,r=rarityOf(it),bonus=batBonusText(it);
return h('div','cui-card r-'+r,{'data-i':String(i)},[
h('div','cui-card-inner',null,[
h('div','cui-card-face cui-card-back',{html:CARD_BACK}),
h('div','cui-card-face cui-card-front',null,[
h('span','cui-card-rar',{text:upper(r)}),
h('span','cui-card-art',{html:itemArt(it,myLook())}),
h('span','cui-card-type',{text:upper(typeMeta(it.type).label)}),
h('span','cui-card-name',{text:it.name||'???'}),
bonus?h('span','cui-card-bonus num',{text:bonus}):it.desc?h('span','cui-card-desc',{text:it.desc}):null
])
]),
dr.duplicate?h('span','cui-dupe',null,[h('span','cui-dupe-t',{text:'DUPLICATE'}),coinAmount(dr.coins)]):h('span','cui-newtag',{text:'NEW!'})
]);
}
BUILDERS.bagopen=function(d){
var bagId=d.bagId||'basic';
var res=d.result||{};
var drops=(Array.isArray(res.items)?res.items:[]).map(normDrop);
var best=0;
drops.forEach(function(x){best=Math.max(best,RARITIES.indexOf(rarityOf(x.item)));});
var b=bagById(bagId)||{name:bagName(bagId),price:0};
var dupeCoins=drops.reduce(function(s,x){return s+(x.duplicate?x.coins:0);},0);

var bagEl=h('div','cui-open-bag',{html:bagArt(bagId)});
var burstEl=h('div','cui-open-burst',{'aria-hidden':'true'},[h('span','cui-open-flash'),h('span','cui-open-ring'),
h('span','cui-sparks cui-sparks--big',null,[h('i'),h('i'),h('i'),h('i'),h('i'),h('i'),h('i'),h('i')])]);
var slot=h('div','cui-open-slot',{'aria-live':'polite'});
var hint=h('p','cui-open-hint',{text:'TAP THE BAG'});
var dots=h('div','cui-open-dots',{'aria-hidden':'true'},drops.map(function(){return h('i');}));
var tray=h('div','cui-open-tray',{'aria-hidden':'true'});
var summary=h('div','cui-open-sum');
var ctl;
var skipB=btn('btn-ghost btn-sm cui-open-skip',[h('span',null,{text:'SKIP'}),icon('next')],function(){ctl.skipAll();},{label:'Reveal everything'});
var root=h('div','cui-full cui-open cui-open--'+bagId+' best-'+RARITIES[best],{tabindex:'-1'},[
h('div','cui-open-rays',{'aria-hidden':'true'}),
h('div','cui-open-top',null,[h('span','cui-open-name',{text:upper(b.name)}),h('span','cui-open-count num',{text:drops.length+' '+plural(drops.length,'ITEM')}),skipB]),
h('div','cui-open-stage',null,[bagEl,burstEl,slot]),
h('div','cui-open-under',null,[dots,hint,tray]),
summary
]);
var phase='idle',idx= -1,timers=[],done=false;
function T(fn,ms){var t=later(fn,ms);timers.push(t);return t;}
function clearT(){timers.forEach(clearTimeout);timers=[];}
function shake(){
phase='shake';
setText(hint,'\u2026');
bagEl.classList.add('is-shaking');
sfxAlt('bag_shake','whoosh');vibrate(12);
T(function(){vibrate(16);},380);
T(function(){vibrate(24);},700);
T(boom,reducedMotion()?0:1000);
}
function boom(){
phase='burst';
bagEl.classList.remove('is-shaking');
bagEl.classList.add('is-gone');
root.classList.add('is-burst');
restartAnim(burstEl,'is-on');
sfxAlt('bag_burst','fireworks');vibrate([30,30,60]);
T(function(){showCard(0);},reducedMotion()?0:560);
}
function moveToTray(cardEl){
removeEl(cardEl);
var dr=drops[Number(cardEl.getAttribute('data-i'))];
if(dr)tray.appendChild(h('span','cui-tray-it r-'+rarityOf(dr.item),{html:itemArt(dr.item,myLook())}));
}
function showCard(i){
clearT();
phase='card';
idx=i;
bagEl.classList.add('is-gone');
root.classList.add('is-burst');
if(slot.firstChild)moveToTray(slot.firstChild);
var dr=drops[i];
if(!dr){showSummary();return;}
var card=dropCard(dr,i);
card.classList.add('is-big');
slot.appendChild(card);
var r=rarityOf(dr.item);
root.setAttribute('data-glow',r);
restartAnim(root,'is-reveal');
void card.offsetWidth;
card.classList.add('is-flip');
for(var k=0;k<dots.children.length;k++)toggle(dots.children[k],'is-on',k<=i);

sfxAlt('reveal_'+r,r==='legendary'?'crowd_cheer':r==='epic'?'six_horn':'whoosh',r==='legendary'?{intensity:1}:undefined);
if(r==='legendary'||r==='epic')vibrate([20,40,20]);
setText(hint,i<drops.length-1?'TAP FOR NEXT · '+(i+1)+' OF '+drops.length:'TAP FOR THE HAUL');
}
function showSummary(){
clearT();
phase='summary';
done=true;
root.classList.add('is-summary','is-burst');
root.removeAttribute('data-glow');
bagEl.classList.add('is-gone');
slot.innerHTML='';
tray.innerHTML='';
summary.innerHTML='';
var coins=num((S.profile||{}).coins);
var free=ownedBags(S.profile,bagId)>0;
var again=free||(b.price>0&&coins>=b.price);
var doneB=btn(again?'btn-secondary':'btn-primary',[icon('check'),h('span',null,{text:'DONE'})],function(){goBack();},{fid:'done'});
var againB=again?btn('btn-primary',[h('span',null,null,[h('span','cui-long',{text:'OPEN '}),'ANOTHER']),free?h('span','cui-free',{text:'FREE'}):coinAmount(b.price)],function(){openBag(bagId);},{fid:'again',label:'Open another '+b.name}):null;
(againB||doneB).setAttribute('data-primary','');
append(summary,[
h('h3','cui-open-sum-t',{text:'THE HAUL'}),
h('div','cui-open-grid',null,drops.map(function(dr,i){var c=dropCard(dr,i);c.classList.add('is-flip','is-static');return c;})),
dupeCoins?h('p','cui-open-dupes',null,[h('span',null,{text:'Duplicates melted down into'}),coinAmount(dupeCoins)]):null,
h('div','cui-open-actions',null,[doneB,againB])
]);
setText(hint,'');
if(inputKeys()){var pr=summary.querySelector('[data-primary]');if(pr)pr.focus();}
}
function advance(){
if(phase==='idle')shake();
else if(phase==='shake'||phase==='burst')showCard(0);
else if(phase==='card'){if(idx<drops.length-1)showCard(idx+1);else showSummary();}
}
root.addEventListener('click',function(ev){if(ev.target&&ev.target.closest&&ev.target.closest('button'))return;advance();});
root.addEventListener('keydown',function(ev){
if((ev.key===' '||ev.key==='Enter')&&phase!=='summary'){ev.preventDefault();ev.stopPropagation();advance();}
});
ctl={cancel:clearT,skipAll:showSummary,advance:advance,isDone:function(){return done;}};
S.bag=ctl;
root.__mounted=function(first){
if(!first)return;
if(!drops.length){showSummary();return;}
if(d.stage==='summary')showSummary();
else if(d.stage==='card')showCard(clamp(num(d.card,0),0,drops.length-1));
else if(d.stage==='shake')shake();
else if(d.autoOpen)T(shake,350);
try{root.focus({preventScroll:true});}catch(e){}
};
return root;
};


var DEFAULT_CAL=[{coins:50},{coins:75},{bag:'basic'},{coins:125},{coins:150},{coins:200},{bag:'pro'}];
function coinStack(n){
var k=n<100?1:n<150?2:3;
var el=h('span','cui-coinstack cui-coinstack--'+k,{'aria-hidden':'true'});
for(var i=0;i<k;i++)el.appendChild(coinIcon());
return el;
}
function openLogin(d){
if(!S.inited)CUI.init();
ensureMounted();
d=d||{};
if(d.profile)S.profile=d.profile;
var p=S.profile||{};
var cal=Array.isArray(d.calendar)?d.calendar:Array.isArray(CD().LOGIN_CALENDAR)?CD().LOGIN_CALENDAR:DEFAULT_CAL;
var ls=loginState(p);
var day=clamp(Math.floor(num(d.day,ls.day)),1,7);


var first=d.first!==undefined? !!d.first: !(p.daily&&p.daily.lastClaimDate);
S.modal={kind:'login',cal:cal,day:day,claimed:d.claimed!==undefined? !!d.claimed:ls.claimed,justClaimed:false,first:first};
renderModal(false);
call('onScreen','login');
}
function renderModal(instant){
var m=S.modal;
if(!m)return;
var old=S.modalEl;
var tiles=h('div','cui-cal',null,m.cal.slice(0,7).map(function(rw,i){
var dn=i+1;
var state=dn<m.day?'past':dn===m.day?(m.claimed?'claimed':'today'):'future';
var r=rewardInfo(rw);
var art=rw&&rw.bag?h('span','cui-day-art',{html:bagArt(rw.bag,'is-mini')}):h('span','cui-day-art',null,coinStack(num(rw&&rw.coins)));
return h('div','cui-day cui-day--'+state+(dn===7?' is-big':'')+(m.justClaimed&&dn===m.day?' is-stamp':''),{
role:'listitem','aria-label':'Day '+dn+': '+r.text+(r.sub&&r.icon!=='coin'?' '+r.sub:' coins')+(state==='past'||state==='claimed'?', claimed':state==='today'?', today':'')
},[
h('span','cui-day-n',{text:'DAY '+dn}),
art,
h('span','cui-day-v num',{text:r.icon==='coin'?fmtInt(r.coins):upper(r.text)}),
state==='past'||state==='claimed'?h('span','cui-day-tick',null,icon('check')):null,
state==='today'?h('span','cui-day-today',{text:'TODAY'}):null
]);
}));
tiles.setAttribute('role','list');
var go=m.claimed
?btn('btn-primary btn-block cui-login-go',[h('span',null,{text:m.justClaimed?'LOVELY':'SEE YOU TOMORROW'}),icon('check')],function(){closeModal();},{fid:'login-ok'})
:btn('btn-primary btn-block cui-login-go',[icon('gift'),h('span',null,{text:'CLAIM DAY '+m.day})],claimLogin,{fid:'login-claim',sound:'bat_perfect'});
go.setAttribute('data-primary','');
var nextDay=m.day>=7?1:m.day+1;
var card=h('div','cui-modal cui-login',{role:'dialog','aria-modal':'true','aria-label':'Daily reward'},[
h('div','cui-modal-head',null,[
h('span','cui-eyebrow',{text:'DAILY CAP · DAY '+m.day+' OF 7'}),
h('h2','cui-modal-title',{text:m.claimed?(m.justClaimed?'NICE ONE.':'ALREADY CLAIMED'):m.first?'DAY ONE. HERE\u2019S A GIFT.':'WELCOME BACK'})
]),
tiles,
h('p','cui-modal-note',{text:m.claimed?'Day '+nextDay+' is waiting tomorrow. Miss a day and it starts over. One free streak saver a week.'
:m.first?'One gift a day, just for turning up. Seven in a row ends with a Pro Kit Bag.'
:'Just for turning up. Seven days in a row ends with a Pro Kit Bag.'}),
go
]);
var scrim=h('div','cui-modal-scrim'+(instant?' is-in is-instant':''),null,card);
S.modals.appendChild(scrim);
S.modalEl=scrim;
if(old)removeEl(old);
if(!instant){void scrim.offsetWidth;scrim.classList.add('is-in');}
toggle(S.layer,'has-modal',true);
S.screens.setAttribute('aria-hidden','true');
try{S.screens.inert=true;}catch(e){}
try{go.focus({preventScroll:true});}catch(e){go.focus();}
notifySoon();
}
function claimLogin(){
var m=S.modal;
if(!m||m.claimed)return;
var res=call('onClaimLogin');
if(res&&res.error){errorToast(res.error);return;}
if(res&&res.day)m.day=clamp(Math.floor(num(res.day,m.day)),1,7);
m.claimed=true;
m.justClaimed=true;
renderModal(true);
vibrate([15,30,15]);
var rw=res&&typeof res==='object'?res:m.cal[m.day-1];
var tile=S.modalEl&&S.modalEl.querySelector('.cui-day--claimed');
if(tile&&rw&&isNum(rw.coins)&& !rw.bag){
var r=tile.getBoundingClientRect();
var pill=S.screenEl&&S.screenEl.querySelector('[data-coins] .cui-coin');
flyCoin(rw.coins,r.left+r.width/2,r.top+r.height/2,pill,function(){sfxAlt('coin_tick',null,{volume:0.6});});
}
if(S.screen!=='none')render(S.screen,S.data,{instant:true,keep:true});
}
function closeModal(silent){
var el=S.modalEl;
S.modalEl=null;
S.modal=null;
if(S.layer)toggle(S.layer,'has-modal',false);
if(S.screens){S.screens.removeAttribute('aria-hidden');try{S.screens.inert=false;}catch(e){}}
if(!el)return;
if(silent){removeEl(el);return;}
sfx('ui_back');
el.classList.remove('is-in');
el.classList.add('is-leaving');
later(function(){removeEl(el);},reducedMotion()?0:220);
if(S.screen==='none'&&S.profile)show('hub',{});
else refresh();
notifySoon();
}
function modalBack(){
var m=S.modal;
if(m&& !m.claimed){
var b=S.modalEl&&S.modalEl.querySelector('.cui-login-go');
if(b){restartAnim(b,'is-nudge');try{b.focus({preventScroll:true});}catch(e){b.focus();}}
return;
}
closeModal();
}


var H={els:null,coinTarget:0,coinShown:0,inFlight:0,coinsKnown:false,coinAnim:null,fireState:''};
function hudEls(){
if(H.els)return H.els;
var E={};



E.strip=h('div','cui-strip',{'aria-label':'Star objectives'});
E.objN=h('b','cui-objchip-n num',{text:'0/3'});
E.objChip=h('button','cui-objchip',{type:'button',tabindex:'-1','data-noskip':'','aria-expanded':'false','aria-label':'Star objectives'},
[starIcon('cui-objchip-star'),E.objN,h('span','cui-objchip-t',{text:'STARS'}),icon('next','cui-objchip-chev')]);
E.objList=h('div','cui-objlist',{role:'list'});
append(E.strip,[E.objChip,E.objList]);
E.objChip.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.stopPropagation();
objOpen(!E.strip.classList.contains('is-open'),true);
});
E.objChip.addEventListener('click',function(ev){if(ev.detail===0)objOpen(!E.strip.classList.contains('is-open'),true);});
E.segs=[h('i','cui-fire-seg'),h('i','cui-fire-seg'),h('i','cui-fire-seg')];
E.balls=h('span','cui-fire-balls',{'aria-hidden':'true'});
E.fireTag=h('span','cui-fire-tag-t');
E.fireN=h('span','cui-fire-n num');
E.fire=h('div','cui-fire is-cold',{role:'status','aria-live':'polite','aria-label':'On fire meter'},[
h('div','cui-fire-meter',null,[
h('span','cui-fire-ic',{html:I.flame}),
h('span','cui-fire-tube',null,E.segs.slice().reverse()),
E.fireN
]),
h('div','cui-fire-tag',null,[E.fireTag,E.balls])
]);
E.coinN=h('b','num',{text:'0'});
E.coinIc=coinIcon('cui-coinbox-ic');
E.coins=h('div','cui-coinbox is-off',{'aria-label':'Coins this match'},[E.coinIc,E.coinN]);
E.streaks=h('div','cui-streaks',{'aria-live':'polite'});
E.assistT=h('span','cui-assist-t num');
E.assist=h('div','cui-assist is-off',{role:'status'},[h('span','cui-assist-ic',null,icon('whistle')),E.assistT]);
H.els=E;
return E;
}
function playLayer(){
return(S.root&&S.root.querySelector&&S.root.querySelector('.tc-play'))||document.querySelector('.tc-play');
}
function mountHud(){
if(!S.inited)CUI.init();
ensureMounted();
var play=playLayer();
if(!play)return null;
var E=hudEls();
var mid=play.querySelector('.tc-mid');
if(E.strip.parentNode!==play)play.insertBefore(E.strip,mid||null);
if(mid)[E.fire,E.coins,E.assist,E.streaks].forEach(function(el){if(el.parentNode!==mid)mid.appendChild(el);});
play.classList.add('has-cui');
return E;
}
function tickState(t){
if(t===true)return'done';
if(t==='failed'||t==='fail'||(t&&typeof t==='object'&&(t.failed||t.state==='failed')))return'failed';
if(t&&typeof t==='object'&&(t.ok||t.done||t.state==='done'))return'done';
return'open';
}
function hud(m){
if(!m){clearHud();return;}
var E=mountHud();
if(!E)return;
var play=E.strip.parentNode;

var objs=Array.isArray(m.objectives)?m.objectives.slice(0,3):[];
var ticks=Array.isArray(m.liveTicks)?m.liveTicks:[];
toggle(play,'has-cui-strip',objs.length>0);
toggle(E.strip,'is-off',!objs.length);
var key=objs.map(objShort).join('|');
if(E.strip.__key!==key){
E.strip.__key=key;
E.objList.innerHTML='';
E.cells=objs.map(function(o,i){
var txt=h('span','cui-obj-t',{text:objShort(o)});
var prog=h('span','cui-obj-p num');
var cell=h('div','cui-obj is-open'+(i===0?' is-main':''),{role:'listitem','aria-label':objLong(o)},[
h('span','cui-obj-in',null,[h('span','cui-obj-box',null,[starIcon('cui-obj-star'),icon('check','cui-obj-tick'),icon('cross','cui-obj-x')]),txt,prog])
]);
cell.__prog=prog;
cell.__state='open';
E.objList.appendChild(cell);
return cell;
});
}
(E.cells||[]).forEach(function(cell,i){
var t=ticks[i];
var st=tickState(t);
if(st!==cell.__state){
cell.className='cui-obj is-'+st+(i===0?' is-main':'');
if(st==='done'&&cell.__state==='open')restartAnim(cell,'is-pop');
if(st==='failed')restartAnim(cell,'is-shake');
cell.__state=st;
}
var pt=t&&typeof t==='object'?(t.progress!==undefined&&t.progress!==null?t.progress:t.text):null;
setText(cell.__prog,pt!==null&&pt!==undefined&&st==='open'?String(pt):'');
});
var done=(E.cells||[]).filter(function(c){return c.__state==='done';}).length;
var gone=(E.cells||[]).filter(function(c){return c.__state==='failed';}).length;
var chipKey=done+'/'+objs.length+'/'+gone;
if(E.objChip.__key!==chipKey){
var prev=E.objChip.__key?E.objChip.__key.split('/'):null;
E.objChip.__key=chipKey;
setText(E.objN,done+'/'+objs.length);
toggle(E.objChip,'is-all',objs.length>0&&done===objs.length);
if(prev&&done>Number(prev[0]))restartAnim(E.objChip,'is-pop');
else if(prev&&gone>Number(prev[2]))restartAnim(E.objChip,'is-shake');
E.objChip.setAttribute('aria-label','Star objectives: '+done+' of '+objs.length+' done'+(gone?', '+gone+' gone':'')+'. Tap to see them');
}

var fire=m.fire;
toggle(E.fire,'is-off',!fire);
if(fire){
var streak=clamp(Math.floor(num(fire.streak)),0,3),active= !!fire.active,left=clamp(Math.floor(num(fire.ballsLeft)),0,12);
var state=active?'onfire':streak>=2?'heating':streak>0?'warm':'cold';
if(state!==H.fireState){
E.fire.className='cui-fire is-'+state;
if(state==='onfire')restartAnim(E.fire,'is-ignite');
if(state==='heating')restartAnim(E.fire,'is-bump');
H.fireState=state;
}
E.segs.forEach(function(s,i){toggle(s,'is-on',active||i<streak);});
setText(E.fireN,active?String(left):streak+'/3');
setText(E.fireTag,active?'ON FIRE':streak>=2?'HEATING UP':'');
E.balls.innerHTML='';
if(active)for(var b=0;b<Math.max(left,0);b++)E.balls.appendChild(h('i'));
E.fire.setAttribute('aria-label',active?'On fire, '+left+' '+plural(left,'ball')+' left':'Boundary streak '+streak+' of 3');
}

var as=m.assist&&typeof m.assist==='object'?m.assist:null;
toggle(E.assist,'is-off',!as);
toggle(play,'has-cui-assist',!!as);
if(as){
var pctTxt=isNum(as.timingBonus)&&as.timingBonus>0?'+'+Math.round(as.timingBonus*100)+'%':'';
setText(E.assistT,as.short?upper(as.short):pctTxt?'COACH '+pctTxt:'COACH');
E.assist.setAttribute('aria-label','Coach: '+assistBody(as));
E.assist.setAttribute('title',assistBody(as));
}

if(isNum(m.coins)){
H.coinsKnown=true;
E.coins.classList.remove('is-off');
if(m.coins<H.coinShown&&m.coins<H.coinTarget){H.coinShown=m.coins;H.inFlight=0;setText(E.coinN,fmtInt(m.coins));}
H.coinTarget=m.coins;
updateCoinDisplay();
}else if(!H.coinsKnown)E.coins.classList.add('is-off');
positionToasts();
}

function objOpen(open,fromTap){
var E=H.els;
if(!E|| !E.strip)return;
clearTimeout(H.objTimer);
var play=E.strip.parentNode;
if(open&&play&&play.classList&&play.classList.contains('is-ball-live')){if(fromTap)restartAnim(E.objChip,'is-shake');return;}
toggle(E.strip,'is-open',!!open);
E.objChip.setAttribute('aria-expanded',open?'true':'false');

if(open){try{if(TC.UI&&typeof TC.UI.showCards==='function')TC.UI.showCards(false);}catch(e){}}
if(open){if(fromTap)sfx('ui_tap',{volume:0.5});H.objTimer=later(function(){objOpen(false);},4500);}
}
function updateCoinDisplay(){
var E=H.els;
if(!E)return;
var goal=Math.max(H.coinShown,H.coinTarget-H.inFlight);
if(goal===H.coinShown)return;
if(H.coinAnim)H.coinAnim.finish();
var from=H.coinShown;
H.coinShown=goal;
H.coinAnim=countUp(E.coinN,from,goal,320);
}
function clearHud(){
var E=H.els;
if(E){
var play=E.strip.parentNode;
if(play&&play.classList)play.classList.remove('has-cui','has-cui-strip','has-cui-assist');
[E.strip,E.fire,E.coins,E.assist,E.streaks].forEach(removeEl);
E.assist.classList.add('is-off');
E.strip.__key=null;
E.objChip.__key=null;
toggle(E.strip,'is-open',false);
E.streaks.innerHTML='';
setText(E.coinN,'0');
E.coins.classList.add('is-off');
}
if(H.coinAnim)H.coinAnim.finish();
H.coinTarget=0;H.coinShown=0;H.inFlight=0;H.coinsKnown=false;H.coinAnim=null;H.fireState='';
S.streakQ=[];
S.streakCur=null;
S.streakEl=null;
}


function flyCoin(amount,x,y,target,onLand){
if(!S.fx){if(onLand)onLand();return;}
var W=window.innerWidth,Hh=window.innerHeight;
x=clamp(num(x,W/2),14,W-14);
y=clamp(num(y,Hh/2),14,Hh-14);
var tr=target&&target.getClientRects().length?target.getBoundingClientRect():null;
var tx=tr?tr.left+tr.width/2:W-36,ty=tr?tr.top+tr.height/2:36;
var el=h('div','cui-coinfly',null,[coinIcon(),h('b','num',{text:'+'+fmtInt(amount)})]);
S.fx.appendChild(el);
if(reducedMotion()){
el.style.transform='translate('+(x-14).toFixed(1)+'px,'+(y-14).toFixed(1)+'px)';
later(function(){removeEl(el);if(onLand)onLand();},380);
return;
}
var start=now(),dur=860;
var sx=x,sy=y-30;
var cx=sx+(tx-sx)*0.25,cy=Math.min(sy,ty)-110;
(function frame(){
var t=clamp((now()-start)/dur,0,1);
var px,py,sc,lab;
if(t<0.26){
var a=t/0.26,e=1-Math.pow(1-a,3);
px=x;py=y-30*e;sc=0.45+0.75*e;lab=1;
}else{
var b=(t-0.26)/0.74,q=b*b;
px=(1-q)*(1-q)*sx+2*(1-q)*q*cx+q*q*tx;
py=(1-q)*(1-q)*sy+2*(1-q)*q*cy+q*q*ty;
sc=1.2-0.62*b;lab=clamp(1-b*2.2,0,1);
}
el.style.transform='translate('+(px-14).toFixed(1)+'px,'+(py-14).toFixed(1)+'px) scale('+sc.toFixed(3)+')';
el.lastChild.style.opacity=lab.toFixed(2);
if(t<1)raf(frame);
else{removeEl(el);if(target)restartAnim(target.closest?(target.closest('.cui-coinbox, [data-coins]')||target):target,'is-bump');if(onLand)onLand();}
})();
}
function coinPop(amount,from){
amount=Math.round(num(amount));
if(!amount)return;
if(!S.inited)CUI.init();
var E=mountHud();
var fx,fy;
if(Array.isArray(from)){fx=from[0];fy=from[1];}
else if(from&&typeof from==='object'){fx=isNum(from.x)?from.x:from.left;fy=isNum(from.y)?from.y:from.top;}
var target=E&& !E.coins.classList.contains('is-off')&&E.coins.getClientRects().length?E.coinIc:null;
if(!target&&S.screenEl)target=S.screenEl.querySelector('[data-coins] .cui-coin');
H.inFlight+=amount;
flyCoin(amount,fx,fy,target,function(){
H.inFlight=Math.max(0,H.inFlight-amount);
updateCoinDisplay();
sfxAlt('coin_tick',null,{volume:0.45});
});
}


function popupsBusy(){
var pop=document.querySelector('.tc-popups');
return!!(pop&&pop.children.length);
}


function ballLive(){
var play=playLayer();
return!!(play&&play.classList.contains('is-ball-live')&&play.classList.contains('is-live'));
}


function overlaysHeld(){
if(now()<(S.holdUntil||0))return true;
if(!inMatch())return false;
var root=document.getElementById('ui-root');
return ballLive()|| !!(root&&root.classList.contains('has-intro'));
}




function waitForPopups(fn,maxMs,alsoStreak,alive){
var start=now();
(function poll(){
if(alive&& !alive())return;
if(overlaysHeld()){start=now();later(poll,120);return;}
var busy=popupsBusy()||(alsoStreak&& !!S.streakCur);
if(!busy||now()-start>(maxMs||2400))fn();
else later(poll,110);
})();
}
function streakPopup(text){
if(!text)return;
if(!S.inited)CUI.init();
S.streakQ.push(String(text));
if(S.streakQ.length>3)S.streakQ.shift();
if(!S.streakCur)nextStreak();
}
function nextStreak(){
var t=S.streakQ.shift();
if(!t){S.streakCur=null;return;}
var tok=S.streakCur={t:t};
waitForPopups(function(){
if(S.streakCur!==tok)return;
var E=mountHud();
var host=E?E.streaks:S.fx;
var el=h('div','cui-streak',{role:'status'},h('div','cui-streak-in',null,[icon('flame','cui-streak-ic'),h('span','cui-streak-t',{text:upper(t),style:{'--wl':String(Math.max(4,String(t).split(/\s+/).reduce(function(m,w){return Math.max(m,w.length);},0)))}})]));
host.appendChild(el);
hugStreak(el);
S.streakEl=el;
el.__tcT=later(function(){endStreak(el,false);},STREAK_MS-260);
},2400,false,function(){return S.streakCur===tok;});
}
var STREAK_MS=1760;





function hugStreak(el){
var t=el.querySelector('.cui-streak-t'),text=t?t.textContent:'';
if(!t|| !text|| !document.createRange)return;

var lines=function(){
var rg=document.createRange();
rg.selectNodeContents(t);
var rs=rg.getClientRects(),tops=[],w=0;
for(var i=0;i<rs.length;i++){
if(rs[i].width<1)continue;
w=Math.max(w,rs[i].width);
if(!tops.some(function(y){return Math.abs(y-rs[i].top)<3;}))tops.push(rs[i].top);
}
return{n:tops.length,w:w};
};
try{
el.style.animation='none';
var at=lines();
if(at.n>1){
var best=null,re= /\. (?=\S)/g,m;
t.style.whiteSpace='pre-line';
while((m=re.exec(text))){
t.textContent=text.slice(0,m.index+1)+'\n'+text.slice(m.index+2);
var c=lines();
if(c.n===2&&(!best||c.w<best.w))best={text:t.textContent,w:c.w};
}
if(best&&best.w<=at.w*1.25){t.textContent=best.text;at=best;}
else{t.textContent=text;t.style.whiteSpace='';at=lines();}
if(at.w>0&&at.w<t.clientWidth-2)t.style.maxWidth=Math.ceil(at.w+2)+'px';
}
}catch(e){t.textContent=text;t.style.whiteSpace='';t.style.maxWidth='';}


try{
var fs=parseFloat(window.getComputedStyle(t).fontSize)||0;
while(fs>13&&t.scrollWidth>t.clientWidth+1){fs-=1;t.style.fontSize=fs+'px';}
}catch(e2){}
el.style.animation='';
}
function endStreak(el,hard){
clearTimeout(el.__tcT);
if(S.streakEl===el)S.streakEl=null;
if(el.__tcDone)return;
el.__tcDone=true;
var fin=function(){removeEl(el);if(!S.streakEl)nextStreak();};
if(hard||reducedMotion()){fin();return;}
el.classList.add('is-out');
later(fin,260);
}


function inMatch(){
var play=playLayer();
return!!(play&&play.classList.contains('is-live')&& !play.classList.contains('is-covered'));
}
function positionToasts(){
if(!S.toasts)return;


if(TC.UI&&typeof TC.UI.placeToastBox==='function'){
try{TC.UI.placeToastBox(S.toasts);return;}catch(e){}
}
var top=null;
if(inMatch()){
var strip=H.els&& !H.els.strip.classList.contains('is-off')&&H.els.strip.parentNode?H.els.strip:null;
var stripInFlow=false;
try{stripInFlow= !!strip&&getComputedStyle(strip).position!=='absolute';}catch(e){stripInFlow=false;}
var ref=stripInFlow?strip:document.querySelector('.tc-hud');
if(ref&&ref.getClientRects().length)top=ref.getBoundingClientRect().bottom+8;
}
S.toasts.style.top=top!==null?Math.round(top)+'px':'';
}
function buildToast(kind,d){
var eb=null,title='',sub=null,ic='ball',reward=null,lead=null;
if(kind==='achievement'){
var a=d.name?d:achById(d.id||d.text)||d;
eb='ACHIEVEMENT UNLOCKED';title=a.name||d.text||'Achievement';sub=a.desc||null;ic=achIcon(a);
reward=isNum(d.coins)?{coins:d.coins}:isNum(a.coins)?{coins:a.coins}:null;
}else if(kind==='challenge'){
var c=d.text?d:findChallenge(S.profile,d.id)||d;
eb='CHALLENGE COMPLETE';title=chText(c);ic='list';
reward=isNum(d.coins)?{coins:d.coins}:c.reward&&isNum(c.reward.coins)?{coins:c.reward.coins}:null;
if(isNum(d.xp))sub='+'+fmtInt(d.xp)+' XP';
else if(c.reward&&isNum(c.reward.xp))sub='+'+fmtInt(c.reward.xp)+' XP'+(c.reward.bag?' + '+bagName(c.reward.bag):'');
}else if(kind==='levelup'||kind==='level-up'||kind==='level'){
eb='LEVEL UP';title='Level '+num(d.level,2)+'. +1 skill point.';reward=d.reward||null;
lead=h('b','num',{text:String(num(d.level,2))});
kind='levelup';
}else if(kind==='coins'){
eb=d.eyebrow||'COINS';title=d.text||'Coins';ic='coin';reward=isNum(d.coins)?{coins:d.coins}:null;
}else{
title=d.text||String(d.title||'');ic=d.icon||'ball';kind='info';
}
return h('div','cui-toast cui-toast--'+kind,{role:'status'},[
h('span','cui-toast-ic',null,lead||(ic==='coin'?coinIcon():icon(ic))),
h('span','cui-toast-txt',null,[eb?h('span','cui-toast-eb',{text:eb}):null,h('span','cui-toast-title',{text:title}),sub?h('span','cui-toast-sub',{text:sub}):null]),
reward?rewardChip(reward,'cui-toast-rw'):null
]);
}
function toast(kind,data){
if(!S.inited)CUI.init();
ensureMounted();
if(typeof data==='string')data={text:data};
if(typeof kind==='object'&&kind){data=kind;kind=data.kind||'info';}
S.toastQ.push({kind:String(kind||'info'),data:data||{}});
if(S.toastQ.length>6)S.toastQ.shift();
if(!S.toastCur)nextToast();
}

var TOAST_MATCH_MS=2400;

function otherToastUp(){
try{return!!(TC.UI&&typeof TC.UI.toastBusy==='function'&&TC.UI.toastBusy());}catch(e){return false;}
}
function nextToast(){
var t=S.toastQ.shift();
if(!t){S.toastCur=null;return;}
S.toastCur=t;
var go=function(){
if(S.toastCur!==t)return;
if(otherToastUp()){later(go,180);return;}
var el;
try{el=buildToast(t.kind,t.data);}catch(e){warn('toast',e);nextToast();return;}
positionToasts();
S.toasts.appendChild(el);
if(t.kind==='levelup'||t.kind==='level-up')sfxAlt('level_up','bat_perfect',{pitch:1.2});
else if(t.kind==='achievement')sfxAlt('star_pop','bat_perfect',{pitch:1.2});
raf(function(){raf(function(){if(!el.classList.contains('is-out'))el.classList.add('is-in');});});
var ms=inMatch()?TOAST_MATCH_MS:t.kind==='info'?2300:2900;
el.__tc={at:now(),item:t,done:false,timer:later(function(){endToastEl(el,false);},ms)};
};
if(inMatch())waitForPopups(go,4200,true,function(){return S.toastCur===t;});else go();
}
function endToastEl(el,hard){
var k=el.__tc;
if(!k||k.done){if(hard)removeEl(el);return;}
k.done=true;
clearTimeout(k.timer);
var fin=function(){removeEl(el);if(S.toastCur===k.item)nextToast();};
if(hard||reducedMotion()){fin();return;}
el.classList.remove('is-in');
el.classList.add('is-out');
later(fin,280);
}



function clearForDelivery(hard){
S.holdUntil=now()+1500;
objOpen(false);
S.streakQ=[];
S.streakCur=null;
if(S.streakEl)endStreak(S.streakEl,hard);
var els=S.toasts?Array.prototype.slice.call(S.toasts.children):[];
els.forEach(function(el){
var k=el.__tc;
if(k&& !k.done&&now()-k.at<1200){
S.toastQ.unshift(k.item);
S.toastCur=null;
k.item=null;
}
endToastEl(el,hard);
});
if(!S.toastCur&&S.toastQ.length)nextToast();
if(hard&&S.fx)Array.prototype.slice.call(S.fx.querySelectorAll('.cui-coinfly')).forEach(function(c){c.style.visibility='hidden';});
}




function peekProfile(){
if(S.profile)return S.profile;
var C=TC.Career;
if(!C|| !U.store)return null;
try{
var raw=U.store.get(C.STORAGE_KEY||'tonk.career.v1',null);
if(!raw||(typeof C.looksLikeProfile==='function'&& !C.looksLikeProfile(raw)))return null;
return typeof C.migrate==='function'?C.migrate(raw):raw;
}catch(e){return null;}
}


function teaser(){
var p=peekProfile();
if(!p||typeof p!=='object')return{has:false};
var lvl=clamp(Math.floor(num(p.level,1)),1,MAX_LEVEL);
var out={
has:true,name:String(p.name||'You'),level:lvl,
frac:lvl>=MAX_LEVEL?1:clamp(num(p.xp)/xpToNext(lvl),0,1),
points:Math.max(0,Math.floor(num(p.skillPoints)))
};
var nx=null;
try{nx=nextFixture(p);}catch(e){nx=null;}
if(nx&&nx.fixture){
out.league=String((nx.league&&(nx.league.short||nx.league.name))||'');
out.fixture=String(nx.fixture.title||'Next fixture');
out.kind=kindOf(nx.fixture);
out.kindLabel=KIND[out.kind].label;
out.kindIcon=I[KIND[out.kind].icon]||'';
out.replay= !!nx.replay;
out.label=nx.replay?'REPLAY FOR STARS':nx.isFinal?'THE FINAL':'FIXTURE '+nx.number+'/'+nx.regular;
}
var d=p.daily||{},today=todayStr();
out.gift= !!d.loginPending||(!!d.lastClaimDate&&d.lastClaimDate!==today)||(!d.lastClaimDate&&d.date!==today);
out.fresh=d.date!==today;
out.claim=(out.fresh?0:claimableChallenges(p))+claimableAch(p);
try{out.portrait=myPortrait('tt-hero-face',p);}catch(e){out.portrait=null;}
return out;
}


CUI.teaser=teaser;
CUI.show=show;
CUI.hide=hide;
CUI.back=back;

CUI.skip=function(){
if(S.screen==='rewards'&&S.seq&& !S.seq.done){S.seq.skip();return true;}
if(S.screen==='bagopen'&&S.bag&& !S.bag.isDone()){S.bag.advance();return true;}
return false;
};
CUI.update=function(profile){
if(profile)S.profile=profile;
if(S.modalEl&&S.modal)renderModal(true);
refresh();
};
CUI.current=function(){return S.modalEl?'login':S.screen;};
CUI.isOpen=function(){return S.screen!=='none'|| !!S.modalEl;};
CUI.setProfile=function(profile){S.profile=profile||null;};
CUI.getProfile=function(){return S.profile;};
CUI.hud=hud;
CUI.clearHud=clearHud;
CUI.coinPop=coinPop;
CUI.streakPopup=streakPopup;
CUI.toast=toast;
CUI.clearForDelivery=clearForDelivery;

CUI.pendingToasts=function(){return S.toastQ.length+(S.toastCur?1:0);};

CUI.toastBusy=function(){return!!(S.toasts&&S.toasts.querySelector('.cui-toast:not(.is-out)'));};

CUI.pendingMs=function(){
var streaks=S.streakQ.length+(S.streakCur?1:0);
return streaks*STREAK_MS+CUI.pendingToasts()*(TOAST_MATCH_MS+380);
};
CUI.TOAST_MATCH_MS=TOAST_MATCH_MS;



CUI.randomLook=function(g,young){var O=creatorOptions(S.profile);return tidyLook(randomLook(O,g==='f'?'f':'m',young!==false),O.lid);};
CUI.LONG_HAIR=LONG_HAIR;
CUI.previewSlot=previewSlot;


CUI.previewFocus=previewFocus;
CUI.portraitSVG=portraitSVG;
CUI.bagArt=bagArt;
CUI.objectiveLabel=function(o,long){return long?objLong(o):objShort(o);};

TC.CareerUI=CUI;
})(window.TC=window.TC||{});
