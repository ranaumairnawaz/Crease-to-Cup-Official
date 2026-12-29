

















































































(function(TC){
'use strict';

var PUI={};
var U=TC.Util||{};
var hasOwn=Object.prototype.hasOwnProperty;


function clamp(v,a,b){return v<a?a:v>b?b:v;}
function isNum(v){return typeof v==='number'&&isFinite(v);}
function num(v,d){return isNum(v)?v:(d===undefined?0:d);}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}

function ownT(s){return TC.Pron&&typeof s==='string'?TC.Pron.fill(s,null,{}):s;}
function arr(v){return Array.isArray(v)?v:[];}
function fmtInt(n){
n=Math.round(num(n));
var s=String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');
return(n<0?'\u2212':'')+s;
}
function fmtDec(v,dp){return isNum(v)?v.toFixed(dp):'\u2014';}
function fmtMoney(n,cur){
if(!cur&&TC.Pro&&typeof TC.Pro.money==='function'){try{return str(TC.Pro.money(n));}catch(e){}}
cur=cur||'$';
n=num(n);
if(Math.abs(n)>=1e6)return cur+(Math.round(n/1e5)/10).toFixed(n>=1e7?0:1).replace(/\.0$/,'')+'M';
return cur+fmtInt(n);
}
function oversText(balls){
balls=Math.max(0,Math.round(num(balls)));
var o=Math.floor(balls/6),b=balls%6;
return b?o+'.'+b:String(o);
}
function oversToBalls(v){
if(isNum(v)){var o=Math.floor(v);return o*6+Math.round((v-o)*10);}
var m= /^(\d+)(?:\.(\d))?$/.exec(str(v));
return m?Number(m[1])*6+Number(m[2]||0):0;
}
function plural(n,one,many){return n===1?one:(many||one+'S');}
function ordinal(n){var s=['TH','ST','ND','RD'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}

function batSlot(n){n=Math.round(Number(n))||0;return n>0&&n<=2?'OPENING · NO. '+n:'AT NO. '+n;}
function hashStr(s){
s=str(s);
if(U.hashString)return U.hashString(s);
var hh=2166136261>>>0;
for(var i=0;i<s.length;i++){hh^=s.charCodeAt(i);hh=Math.imul(hh,16777619);}
return hh>>>0;
}
function safeColor(c,fallback){return(typeof c==='string'&& /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c))?c:fallback;}
function hex6(c){c=safeColor(c,'#1E3563');return c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c;}
function lum(c){
var n=parseInt(hex6(c).slice(1),16);
var f=function(x){x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);};
return 0.2126*f((n>>16)&255)+0.7152*f((n>>8)&255)+0.0722*f(n&255);
}
function inkOn(c){return lum(c)>0.36?'#0E1210':'#F4ECD8';}
function shade(c,f){
var n=parseInt(hex6(c).slice(1),16);
var r=clamp(Math.round(((n>>16)&255)*f),0,255),g=clamp(Math.round(((n>>8)&255)*f),0,255),b=clamp(Math.round((n&255)*f),0,255);
return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1);
}
function esc(s){return str(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function reducedMotion(){
try{if(TC.UI&&TC.UI.fx&&typeof TC.UI.fx.reduced==='function')return!!TC.UI.fx.reduced();}catch(e){}
try{return!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}
}
function sfx(name){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name);}catch(e){}}
function warn(msg,e){if(window.console)console.warn('[TC.ProUI] '+msg,e||'');}
function later(fn,ms){return setTimeout(fn,ms);}
function raf(fn){return(window.requestAnimationFrame||function(f){return setTimeout(f,16);})(fn);}
function pick(o,keys,d){
if(!o)return d;
for(var i=0;i<keys.length;i++)if(o[keys[i]]!==undefined&&o[keys[i]]!==null)return o[keys[i]];
return d;
}
function pickNum(o,keys,d){
if(!o)return d;
for(var i=0;i<keys.length;i++)if(isNum(o[keys[i]]))return o[keys[i]];
return d;
}


function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs&&(Array.isArray(attrs)||attrs.nodeType||typeof attrs==='string')&&kids===undefined){kids=attrs;attrs=null;}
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
if(k===null||k===undefined||k===false||k==='')continue;
if(Array.isArray(k)){append(el,k);continue;}
el.appendChild(typeof k==='string'||typeof k==='number'?document.createTextNode(String(k)):k);
}
return el;
}
function setText(el,txt){if(el){txt=str(txt);if(el.textContent!==txt)el.textContent=txt;}}
function toggle(el,cls,on){if(el)el.classList[on?'add':'remove'](cls);}




function onGone(el,fn){
if(!el||typeof fn!=='function')return el;
var prev=el.__gone;
el.__gone=prev?function(){prev();fn();}:fn;
if(el.setAttribute)el.setAttribute('data-gone','');
return el;
}
function runGone(el){
var f=el.__gone;
if(!f)return;
el.__gone=null;
if(el.removeAttribute)el.removeAttribute('data-gone');
try{f();}catch(e){}
}

function dispose(root){
if(!root)return;
if(root.querySelectorAll){
var list=root.querySelectorAll('[data-gone]');
for(var i=0;i<list.length;i++)runGone(list[i]);
}
runGone(root);
}
function removeEl(el){if(!el)return;dispose(el);if(el.parentNode)el.parentNode.removeChild(el);}


function svg(inner){return'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+inner+'</svg>';}
var SK=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
var BAT_G='<rect x="10.2" y="1.4" width="3.6" height="13.6" rx="1.6"/><rect x="11.2" y="14.6" width="1.6" height="7.6" rx=".8"/>';




function r2(v){return Math.round(v*100)/100;}

function seamBall(cx,cy,r,turn){
var k=r/9.2,w=1.4/Math.max(k,0.72);
return'<g transform="translate('+r2(cx)+' '+r2(cy)+')'+(turn?' rotate('+turn+')':'')+' scale('+r2(k)+') translate(-12 -12)"><circle cx="12" cy="12" r="9.2"/>'+
'<path d="M8.3 3.9c2.4 5 2.4 11.2 0 16.2M15.7 3.9c-2.4 5-2.4 11.2 0 16.2" fill="none" stroke="#0E1210" stroke-opacity=".45" stroke-width="'+r2(w)+'" stroke-dasharray="'+r2(w*1.15)+' '+r2(w)+'"/></g>';
}


function spinArc(cx,cy,R,a0,a1,w,head){
var rad=Math.PI/180,P=function(a,rr){return r2(cx+rr*Math.cos(a*rad))+' '+r2(cy+rr*Math.sin(a*rad));};
var dl=head*0.9/R/rad,end=a1-dl*0.55;
return'<path d="M'+P(a0,R)+'A'+R+' '+R+' 0 '+(end-a0>180?1:0)+' 1 '+P(end,R)+'"'+SK+' stroke-width="'+w+'"/>'+
'<path d="M'+P(a1,R)+'L'+P(a1-dl,R+head*0.62)+'L'+P(a1-dl,R-head*0.62)+'z" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>';
}
var AR_BAT='<g transform="translate(-3.9 .9) rotate(35 12 12) translate(12 12) scale(.92) translate(-12 -12)">'+BAT_G+'</g>';
var I={
back:svg('<path d="M15 4.5L7.5 12l7.5 7.5"'+SK+' stroke-width="3.2"/>'),
next:svg('<path d="M9 4.5l7.5 7.5L9 19.5"'+SK+' stroke-width="3.2"/>'),
home:svg('<path d="M3.5 11.5L12 4l8.5 7.5M6 10v10h4.5v-5.5h3V20H18V10"'+SK+' stroke-width="2.4"/>'),
play:svg('<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
sim:svg('<path d="M2.8 5.8v12.4l8.6-6.2zM12.4 5.8v12.4l8.6-6.2z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'),
skip:svg('<path d="M3.6 5.6v12.8l9.2-6.4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="15.2" y="5.2" width="3.6" height="13.6" rx="1.2"/>'),
eye:svg('<path d="M1.8 12s3.8-6.6 10.2-6.6S22.2 12 22.2 12s-3.8 6.6-10.2 6.6S1.8 12 1.8 12z"'+SK+' stroke-width="2.2"/><circle cx="12" cy="12" r="3.3"/>'),
calendar:svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"'+SK+' stroke-width="2.2"/><path d="M3.5 10h17"'+SK+' stroke-width="2.2"/><path d="M8 3v4M16 3v4"'+SK+' stroke-width="2.4"/><rect x="7" y="13" width="3.4" height="3.4" rx=".6"/>'),

clock:svg('<circle cx="12" cy="12" r="8.6"'+SK+' stroke-width="2.4"/><path d="M12 7.2V12l3.4 2.2"'+SK+' stroke-width="2.4"/>'),

ribbon:svg('<path d="M7.6 21.2C11.4 15.4 16 9.6 12 3.2 8 9.6 12.6 15.4 16.4 21.2"'+SK+' stroke-width="3.4"/>'),
stats:svg('<rect x="3.2" y="12.5" width="4.4" height="8.3" rx="1"/><rect x="9.8" y="7.5" width="4.4" height="13.3" rx="1"/><rect x="16.4" y="3.2" width="4.4" height="17.6" rx="1"/>'),
skills:svg('<path d="M5 13.5l7-6.5 7 6.5M5 19l7-6.5 7 6.5"'+SK+' stroke-width="2.8"/>'),
contract:svg('<path d="M5.5 2.8h9l4 4v14.4h-13z"'+SK+' stroke-width="2.1"/><path d="M8.6 9.6h6.8M8.6 13h6.8"'+SK+' stroke-width="1.9"/><path d="M8.4 17.8c1.2-1.6 2-1.6 2.4 0 .4 1.3 1.2 1.3 2.2-.2.6-.9 1.4-.8 2.4.2"'+SK+' stroke-width="1.7"/>'),
news:svg('<path d="M3 5h13.6v13.2a2.3 2.3 0 002.3 2.3H5.3A2.3 2.3 0 013 18.2z"/><path d="M16.6 9h4.2v9.2a2.3 2.3 0 01-4.6 0"'+SK+' stroke-width="2"/><path d="M6 8.6h7.6M6 12h7.6M6 15.4h4.6" stroke="#0E1210" stroke-opacity=".5" stroke-width="1.7" stroke-linecap="round"/>'),
trophy:svg('<path d="M6.5 3h11v5.2a5.5 5.5 0 01-11 0z"/><path d="M6.6 5H3.6v1.6a3.6 3.6 0 003.6 3.6M17.4 5h3v1.6a3.6 3.6 0 01-3.6 3.6"'+SK+' stroke-width="1.9"/><path d="M10.7 13.4h2.6v3.4h-2.6zM7.5 17h9v3.8h-9z"/>'),
medal:svg('<path d="M6.8 2.4h3.6l1.6 4.4 1.6-4.4h3.6L14 9.8h-4z"/><circle cx="12" cy="15.2" r="6.3"/><path d="M12 11.6l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" fill="#0E1210" fill-opacity=".38"/>'),
star:svg('<path d="M12 1.6l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.6 5.7 21l1.3-7.1L1.8 9l7.1-.9z"/>'),
plus:svg('<path d="M12 5v14M5 12h14"'+SK+' stroke-width="3.4"/>'),
close:svg('<path d="M6 6l12 12M18 6L6 18"'+SK+' stroke-width="3.2"/>'),
edit:svg('<path d="M4 20l1-4.5L15.8 4.7a2 2 0 012.8 0l.7.7a2 2 0 010 2.8L8.5 19z"/><path d="M3.5 21.5h17"'+SK+' stroke-width="2"/>'),
code:svg('<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"'+SK+' stroke-width="2.8"/>'),
check:svg('<path d="M4.5 12.5l5 5 10-11"'+SK+' stroke-width="3.4"/>'),
flame:svg('<path d="M12.3 2.2c.6 2.9-1.2 4.5-2.7 6.2C8 10.2 6.2 12.3 6.2 15.2c0 3.5 2.6 6.4 5.8 6.4s5.8-2.7 5.8-6.2c0-2.3-1-4.1-2.2-5.5-.3 1.4-1 2.5-2 3 .4-3.8-.2-7.8-1.3-10.7z"/><path fill="#FFE27A" d="M12 21.4c-1.8 0-3-1.4-3-3.1 0-1.9 1.4-3 2.4-4.3.2 1.2.9 1.9 1.7 2.2.2-.8.5-1.5 1-2 .6.9 1 1.9 1 3 0 2.4-1.3 4.2-3.1 4.2z"/>'),
snow:svg('<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"'+SK+' stroke-width="2.3"/><path d="M9.3 3.9L12 6.4l2.7-2.5M9.3 20.1L12 17.6l2.7 2.5M3.4 10.6l3.6-.9-1-3.5M20.6 13.4l-3.6.9 1 3.5M6 17.8l1-3.5-3.6-.9M18 6.2l-1 3.5 3.6.9"'+SK+' stroke-width="1.8"/>'),
steady:svg('<path d="M3.5 12h17"'+SK+' stroke-width="3"/><circle cx="12" cy="12" r="3.4"/>'),
bat:svg('<g transform="rotate(35 12 12)">'+BAT_G+'</g>'),
ball:svg('<circle cx="12" cy="12" r="9.2"/><path d="M8.3 3.9c2.4 5 2.4 11.2 0 16.2M15.7 3.9c-2.4 5-2.4 11.2 0 16.2" fill="none" stroke="#0E1210" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="1.6 1.4"/>'),
spin:svg(seamBall(11.4,13.4,6.1,40)+spinArc(11.4,13.4,9.6,192,322,2.3,4.6)),
allround_pace:svg(AR_BAT+seamBall(17,16.8,5.5,0)),
allround_spin:svg(AR_BAT+seamBall(16.8,17.5,4.5,40)+spinArc(16.8,17.5,7.1,238,333,1.9,3.4)),
glove:svg('<path d="M7.2 21.2v-5.6L4.1 12.1a1.7 1.7 0 012.5-2.3l1.8 1.9V4.9a1.6 1.6 0 013.2 0v5.5-6.8a1.6 1.6 0 013.2 0v6.8-5.2a1.6 1.6 0 013.2 0v9.1c0 3.9-2.4 6.9-6.3 6.9z"/>'),
dice:svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4"'+SK+' stroke-width="2.2"/><circle cx="8.3" cy="8.3" r="1.7"/><circle cx="15.7" cy="8.3" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="8.3" cy="15.7" r="1.7"/><circle cx="15.7" cy="15.7" r="1.7"/>'),
info:svg('<circle cx="12" cy="12" r="9.5"'+SK+' stroke-width="2.2"/><path d="M12 11v6"'+SK+' stroke-width="2.6"/><circle cx="12" cy="7.4" r="1.5"/>'),
pin:svg('<path d="M12 22s-7-7.3-7-12.2a7 7 0 0114 0C19 14.7 12 22 12 22z"/><circle cx="12" cy="9.8" r="2.6" fill="#0E1210" fill-opacity=".45"/>'),
toss:svg('<ellipse cx="12" cy="12" rx="9.5" ry="9.5"'+SK+' stroke-width="2.2"/><circle cx="12" cy="12" r="5.6"/><path d="M12 9.2v5.6M9.8 10.6h4.4" stroke="#0E1210" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>'),
cap:svg('<path d="M4 15.5a8 8 0 0116 0z"/><path d="M12 15.5h9.5a1 1 0 01-.4 1.5c-2.8 1-6 1.3-9.1 1z"/><circle cx="12" cy="7.3" r="1.1"/>'),
lock:svg('<rect x="4.8" y="10.2" width="14.4" height="10.8" rx="2.2"/><path d="M8.2 10.4V7.8a3.8 3.8 0 017.6 0v2.6"'+SK+' stroke-width="2.5"/>'),
up:svg('<path d="M12 3.5l7.5 8.2h-4.6v8.8H9.1v-8.8H4.5z"/>'),
down:svg('<path d="M12 20.5l7.5-8.2h-4.6V3.5H9.1v8.8H4.5z"/>'),
mic:svg('<rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3.5M8.5 21.5h7"'+SK+' stroke-width="2.1"/>'),
whistle:svg('<path d="M2.6 12.2a5.6 5.6 0 1011.2 0v-.7h7.6V7.6H9.4a5.6 5.6 0 00-6.8 4.6z"/><circle cx="8.2" cy="12.2" r="2.1" fill="#0E1210" fill-opacity=".42"/>'),
globe:svg('<circle cx="12" cy="12" r="9.3"'+SK+' stroke-width="2.1"/><path d="M2.8 12h18.4M12 2.7c2.6 2.6 3.8 5.7 3.8 9.3s-1.2 6.7-3.8 9.3c-2.6-2.6-3.8-5.7-3.8-9.3S9.4 5.3 12 2.7z"'+SK+' stroke-width="1.9"/>'),
rank:svg('<path d="M3 20.5h18"'+SK+' stroke-width="2.2"/><rect x="9.2" y="6" width="5.6" height="13" rx="1"/><rect x="2.8" y="11" width="5.2" height="8" rx="1"/><rect x="16" y="13.5" width="5.2" height="5.5" rx="1"/><path d="M12 1.8l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/>')
};

I.bolt=svg('<path d="M13.6 1.8L4.6 13.4h6.2l-1.6 8.8 9.2-12.2h-6.3z"/>');
I.locker=svg('<rect x="4.5" y="2" width="15" height="20" rx="1.6"/><path d="M8 6.5h8M8 9.5h8"'+SK+' stroke-width="1.6" opacity=".55"/><circle cx="15.6" cy="14.6" r="1.2" fill="#000" opacity=".45"/>');
I.nets=svg('<path d="M3.5 20.5V6.5L12 3l8.5 3.5v14"'+SK+' stroke-width="2.2"/><path d="M3.5 11.5h17M3.5 16h17M9 4.5v16M15 4.5v16"'+SK+' stroke-width="1.4" opacity=".75"/>');
I.sky_sunny=svg('<circle cx="12" cy="12" r="4.6"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"'+SK+' stroke-width="2.2"/>');
I.sky_hot=svg('<circle cx="12" cy="12" r="5.4"/><path d="M12 1.5v2.6M12 19.9v2.6M1.5 12h2.6M19.9 12h2.6M4.6 4.6l1.9 1.9M17.5 17.5l1.9 1.9M4.6 19.4l1.9-1.9M17.5 6.5l1.9-1.9"'+SK+' stroke-width="2.6"/>');
I.sky_cloudy=svg('<circle cx="8.6" cy="8.4" r="3.4" opacity=".75"/><path d="M6.6 19.5h11a3.9 3.9 0 00.4-7.8 5.3 5.3 0 00-10.2-.6 4.2 4.2 0 00-1.2 8.4z"/>');
I.sky_overcast=svg('<path d="M5.2 17.4h12.6a3.6 3.6 0 00.3-7.2 5.2 5.2 0 00-10-.6 3.9 3.9 0 00-2.9 7.8z"/><path d="M4.5 20.6h15"'+SK+' stroke-width="2"/>');
I.sky_humid=svg('<path d="M5.4 14.4h12.4a3.4 3.4 0 00.3-6.8 5 5 0 00-9.6-.6 3.7 3.7 0 00-3.1 7.4z"/><path d="M8 17.4l-1 2.6M12.4 17.4l-1 2.6M16.8 17.4l-1 2.6"'+SK+' stroke-width="1.9" opacity=".7"/>');
I.sky_damp=svg('<path d="M5.4 13.4h12.4a3.4 3.4 0 00.3-6.8 5 5 0 00-9.6-.6 3.7 3.7 0 00-3.1 7.4z"/><path d="M8.2 16l-1.4 4M12.6 16l-1.4 4M17 16l-1.4 4"'+SK+' stroke-width="2.3"/>');
I.drop=svg('<path d="M12 2.8c3 4.4 6.2 7.8 6.2 11.6a6.2 6.2 0 01-12.4 0c0-3.8 3.2-7.2 6.2-11.6z"/>');
I.batting=I.bat;I.bowling=I.ball;I.fielding=I.glove;I.callup=I.up;I.dropped=I.down;I.milestone=I.medal;
I.award=I.trophy;I.offer=I.contract;I.press=I.mic;I.potm=I.star;I.season=I.trophy;I.team=I.trophy;
I.ranking=I.rank;I.debut=I.cap;I.selection=I.whistle;I.pace=I.ball;I.batter=I.bat;

if(!I.search)I.search=svg('<circle cx="10.5" cy="10.5" r="6.2"'+SK+' stroke-width="2.6"/><path d="M15.2 15.2l5.6 5.6"'+SK+' stroke-width="3"/>');
I.fileout=svg('<path d="M5 3.5h9l5 5v12H5z" opacity=".35"/><path d="M12 18V9.5M8.4 12.8L12 9.2l3.6 3.6"'+SK+' stroke-width="2.4"/>');
I.filein=svg('<path d="M5 3.5h9l5 5v12H5z" opacity=".35"/><path d="M12 9v8.5M8.4 14L12 17.6l3.6-3.6"'+SK+' stroke-width="2.4"/>');
I.shield=svg('<path d="M12 2.6l7.8 2.7v6.3c0 4.9-3.3 8.2-7.8 9.8-4.5-1.6-7.8-4.9-7.8-9.8V5.3z"'+SK+' stroke-width="2.2"/><path d="M4.4 9.8h15.2V5.3L12 2.6 4.4 5.3z" opacity=".45"/>');
I.undo=svg('<path d="M9 5L4 10l5 5"'+SK+' stroke-width="2.6"/><path d="M4.6 10H14a5.5 5.5 0 010 11h-3"'+SK+' stroke-width="2.6"/>');
I.allround=I.allround_pace;
function icon(name,cls){return h('span','ic pui-ic '+(cls||''),{html:I[name]||I.star,'aria-hidden':'true'});}


var ROLES=[
{id:'batter',name:'BATTER',short:'BATTER',tag:'BATTER',icon:'bat',bat:3,bowl:1,
line:'Top-order runs. Bowls part-time.'},

{id:'keeper',name:'WICKETKEEPER',short:'WK',tag:'WICKETKEEPER',icon:'glove',bat:3,bowl:0,keep:3,
line:'Bats in the top order and keeps wicket.'},
{id:'pace',name:'PACE BOWLER',short:'PACE',tag:'PACE BOWLER',icon:'ball',bat:1,bowl:3,
line:'Bowls the full quota. Bats low.'},
{id:'spin',name:'SPIN BOWLER',short:'SPIN',tag:'SPIN BOWLER',icon:'spin',bat:1,bowl:3,
line:'Long spells of spin. Bats low.'},
{id:'allrounder_pace',name:'ALL-ROUNDER · PACE',short:'AR · PACE',tag:'ALL-ROUNDER',icon:'allround_pace',bat:2,bowl:2,
line:'Bats 4-6, bowls a few overs of seam.'},
{id:'allrounder_spin',name:'ALL-ROUNDER · SPIN',short:'AR · SPIN',tag:'ALL-ROUNDER',icon:'allround_spin',bat:2,bowl:2,
line:'Bats 4-6, bowls a few overs of spin.'}
];
var STYLES={
fast:{id:'fast',name:'FAST',engine:'fast',line:'Fast, short-pitched.'},
medium:{id:'medium',name:'MEDIUM',engine:'medium',line:'Medium pace, swing.'},
offspin:{id:'offspin',name:'OFF-SPIN',engine:'spin',line:'Turns in to the right-hander.'},
legspin:{id:'legspin',name:'LEG-SPIN',engine:'spin',line:'Turns away from the right-hander.'}
};
var ROLE_STYLES={batter:['medium'],keeper:['medium'],pace:['fast','medium'],spin:['offspin','legspin'],allrounder_pace:['fast','medium'],allrounder_spin:['offspin','legspin']};
var RATINGS=[
{group:'batting',key:'timing',label:'TIMING',icon:'bat',line:'Wider timing windows.'},
{group:'batting',key:'power',label:'POWER',icon:'flame',line:'Hits the ball further.'},
{group:'batting',key:'placement',label:'PLACEMENT',icon:'pin',line:'Finds gaps, misses fielders.'},
{group:'batting',key:'vsPace',label:'VS PACE',icon:'ball',line:'Composure against the quicks.'},
{group:'batting',key:'vsSpin',label:'VS SPIN',icon:'spin',line:'Reads the turn earlier.'},
{group:'batting',key:'temperament',label:'TEMPERAMENT',icon:'steady',line:'Shrugs off pressure.'},
{group:'bowling',key:'accuracy',label:'ACCURACY',icon:'pin',line:'Hits the spot. Fewer wides.'},
{group:'bowling',key:'pace',label:'PACE',icon:'sim',line:'Quicker through the air.'},
{group:'bowling',key:'movement',label:'MOVEMENT',icon:'spin',line:'Swing, seam and turn.'},
{group:'bowling',key:'variation',label:'VARIATION',icon:'dice',line:'Unlocks the cleverer deliveries.'},
{group:'bowling',key:'stamina',label:'STAMINA',icon:'up',line:'Keeps the pace late in a spell.'},
{group:'fielding',key:'catching',label:'CATCHING',icon:'glove',line:'Holds on to them.'},

{group:'fielding',key:'keeping',label:'GLOVEWORK',icon:'glove',line:'Edges behind, stumpings, the take at the stumps.'}
];
var KEY_SKILLS={
batter:['timing','power','placement','vsPace','vsSpin','temperament'],
pace:['accuracy','pace','movement','stamina'],
spin:['accuracy','movement','variation','stamina'],
allrounder_pace:['timing','power','placement','accuracy','pace','movement'],
allrounder_spin:['timing','placement','vsSpin','accuracy','movement','variation'],
keeper:['timing','placement','vsPace','vsSpin','keeping']
};
var LEVELS=[
{id:'school',name:'SCHOOL',short:'SCHOOL'},
{id:'club',name:'CLUB',short:'CLUB'},
{id:'u19',name:'UNDER-19',short:'U19'},
{id:'domestic',name:'DOMESTIC',short:'DOM'},
{id:'A',name:'A SIDE',short:'A SIDE'},
{id:'franchise',name:'FRANCHISE',short:'FRAN'},
{id:'international',name:'INTERNATIONAL',short:'INTL'}
];
var FORMATS=['T10','T20','ODI','TEST'];
var NEWS_KIND={
callup:{icon:'up',label:'CALL-UP'},dropped:{icon:'down',label:'DROPPED'},milestone:{icon:'medal',label:'MILESTONE'},
award:{icon:'trophy',label:'AWARD'},offer:{icon:'contract',label:'OFFER'},press:{icon:'mic',label:'PRESS'},
rival:{icon:'rival',label:'THE RIVAL'},
note:{icon:'medal',label:'A NOTE'},
'class':{icon:'cls',label:'THE CLASS'},
select:{icon:'whistle',label:'THE XI'},
home:{icon:'house',label:'FROM HOME'}
};
var FALLBACK_NATIONS=[
{code:'NAM',name:'Namibia',kit:{shirt:'#1C3F94',accent:'#D21034',trousers:'#009A44'}},
{code:'RSA',name:'South Africa',kit:{shirt:'#007A4D',accent:'#FFB612',trousers:'#F4ECD8'}},
{code:'ENG',name:'England',kit:{shirt:'#1B3A8C',accent:'#CF142B',trousers:'#F4ECD8'}},
{code:'IND',name:'India',kit:{shirt:'#1F5FBF',accent:'#FF9933',trousers:'#F4ECD8'}},
{code:'AUS',name:'Australia',kit:{shirt:'#F2C230',accent:'#00843D',trousers:'#F4ECD8'}},
{code:'NZL',name:'New Zealand',kit:{shirt:'#111111',accent:'#8FD14F',trousers:'#F4ECD8'}}
];

function roleStyles(role){
var R=PD().ROLES&&PD().ROLES[role];
return R&&Array.isArray(R.styles)&&R.styles.length?R.styles:(ROLE_STYLES[role]||ROLE_STYLES.batter);
}
function keySkills(role){
var R=PD().ROLES&&PD().ROLES[role];
return R&&Array.isArray(R.primary)&&R.primary.length?R.primary:(KEY_SKILLS[role]||KEY_SKILLS.batter);
}
function roleMeta(id){for(var i=0;i<ROLES.length;i++)if(ROLES[i].id===id)return ROLES[i];return ROLES[0];}

function roleIdOf(p){var v=p?proFn('roleId',[p]):null;return typeof v==='string'&&v?v:(p&&p.role)||'batter';}
function keeperOf(p){return roleIdOf(p)==='keeper';}
function styleMeta(id){return STYLES[id]||STYLES.medium;}
function levelMeta(id){
var s=String(id||'').toLowerCase();
for(var i=0;i<LEVELS.length;i++)if(LEVELS[i].id.toLowerCase()===s||LEVELS[i].short.toLowerCase()===s)return LEVELS[i];
if(s==='intl'||s==='national')return LEVELS[LEVELS.length-1];
return{id:s||'club',name:upper(s||'club'),short:upper(s||'club').slice(0,5)};
}
function PD(){return TC.ProData||{};}
function nations(){var a=PD().NATIONS;return Array.isArray(a)&&a.length?a:FALLBACK_NATIONS;}
function nationOf(code){
if(code&&typeof code==='object')return code;
var list=nations(),c=upper(code);
for(var i=0;i<list.length;i++)if(upper(list[i].code)===c||upper(list[i].name)===c)return list[i];
return{code:c||'\u2014',name:code||'Unknown',kit:{shirt:'#1E3563',accent:'#3FD0E8',trousers:'#F4ECD8'}};
}
function proFn(name,args){
var P=TC.Pro;
if(!P||typeof P[name]!=='function')return undefined;
try{return P[name].apply(P,args||[]);}catch(e){warn('TC.Pro.'+name+' threw',e);return undefined;}
}


function flatRatings(p,d){
var r=(d&&d.ratings)||(p&&p.ratings)||{};
var out={},k;
for(k in r){
if(!hasOwn.call(r,k))continue;
if(r[k]&&typeof r[k]==='object'){for(var j in r[k])if(hasOwn.call(r[k],j)&&isNum(r[k][j]))out[j]=r[k][j];}
else if(isNum(r[k]))out[k]=r[k];
}
return out;
}
function nestedRatings(p){var r=p&&p.ratings;return!!(r&&r.batting&&typeof r.batting==='object');}
function ratingPath(p,meta){return nestedRatings(p)?meta.group+'.'+meta.key:meta.key;}
function ovrOf(p,d){
if(d&&isNum(d.ovr))return Math.round(d.ovr);
var v=proFn('ovr',[p]);
if(isNum(v))return Math.round(v);
if(p&&isNum(p.ovr))return Math.round(p.ovr);
var r=flatRatings(p),keys=keySkills(roleIdOf(p)),s=0,w=0;
RATINGS.forEach(function(m){if(isNum(r[m.key])){var wt=keys.indexOf(m.key)>=0?1:0.2;s+=r[m.key]*wt;w+=wt;}});
return w?Math.round(s/w):45;
}
function formOf(p,d){return clamp(num(d&&d.form,num(p&&p.form,50)),0,100);}


function formWord(f){
if(TC.ProForm&&typeof TC.ProForm.band==='function'){try{return TC.ProForm.band(f).label;}catch(e){}}
return f>=85?'ON FIRE':f>=65?'HOT':f>=40?'STEADY':f>=20?'COOL':'ICE COLD';
}
function formIcon(f){return TC.ProForm?(f>=60?'flame':f<40?'snow':'steady'):f>=65?'flame':f<40?'snow':'steady';}
function ovrTier(o){return o>=85?'elite':o>=75?'gold':o>=65?'lime':o>=50?'cyan':'base';}
function teamName(t){return t&&typeof t==='object'?str(t.name||t.short||t.id):str(t);}



function codeOf(t){
if(t.code)return String(t.code);
var m= /^(club|dom|tpl):(.+)$/.exec(str(t.ref)),P=TC.ProData,x=null;
if(m&&P){
try{x=m[1]==='club'?P.club(m[2]):m[1]==='dom'?P.province(m[2]):P.franchise(m[2]);}catch(e){x=null;}
if(x&&x.code)return String(x.code);
}
return/^[A-Z][A-Z0-9]{1,3}$/.test(str(t.id))?String(t.id):null;
}
function teamShort(t){
var nc=t&&typeof t==='object'?teamNation(t):null;
if(nc)return nc+(isASide(t)?' A':'');


var code=t&&typeof t==='object'?codeOf(t):null;
if(code||(t&&typeof t==='object'&&t.short))return upper(code||t.short).slice(0,4);
var n=teamName(t).replace(/\b(CC|XI|FC|THE)\b/gi,'').trim();
var parts=n.split(/\s+/).filter(Boolean);
if(parts.length>=2)return upper(parts[0][0]+parts[1][0]+(parts[2]?parts[2][0]:parts[1][1]||'')).slice(0,3);
return upper(n).slice(0,3)||'\u2014';
}
function kitOf(t){
var k=(t&&typeof t==='object'&&t.kit)||null;
if(k)return{shirt:safeColor(k.shirt,'#1E3563'),accent:safeColor(k.accent||k.helmet,'#3FD0E8'),trousers:safeColor(k.trousers,'#F4ECD8')};
var hue=hashStr(teamName(t))%360;
return{shirt:hslHex(hue,0.52,0.36),accent:hslHex((hue+150)%360,0.7,0.58),trousers:'#F4ECD8'};
}
function hslHex(hh,s,l){
var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((hh/60)%2-1)),m=l-c/2,r=0,g=0,b=0;
if(hh<60){r=c;g=x;}else if(hh<120){r=x;g=c;}else if(hh<180){g=c;b=x;}else if(hh<240){g=x;b=c;}else if(hh<300){r=x;b=c;}else{r=c;b=x;}
var t=function(v){return('0'+Math.round((v+m)*255).toString(16)).slice(-2);};
return'#'+t(r)+t(g)+t(b);
}
function playerName(p){return str(p&&p.name)||'Your Player';}

function surname(n){
var s=str(n).trim().split(/\s+/),i=s.length-1;
while(i>0&&PARTICLES[s[i-1].toLowerCase()])i--;
return s.slice(i).join(' ')||str(n);
}


function shortName(n){
var s=str(n).trim(),tail='',m= /(\s+(?:\(c\)|\(wk\)|\u2020|\*))+$/i.exec(s);
if(m){tail=m[0];s=s.slice(0,m.index);}
var w=s.split(/\s+/).filter(Boolean);
if(w.length>=2&& /^[A-Za-z]$/.test(w[0]))w[0]=w[0].toUpperCase()+'.';
if(w.length<2||w[0].length<=2)return w.join(' ')+tail;
return w[0].charAt(0).toUpperCase()+'. '+w.slice(1).join(' ')+tail;
}





var PARTICLES={van:1,von:1,de:1,du:1,da:1,di:1,der:1,den:1,del:1,della:1,le:1,la:1,ter:1,ten:1,dos:1,das:1,al:1,el:1,bin:1,ibn:1,st:1,'st.':1};
function nameText(n){
var w=str(n).trim().split(/\s+/).filter(Boolean),out='';
if(w.length>=2&& /^[A-Za-z]$/.test(w[0]))w[0]=w[0]+'.';
for(var i=0;i<w.length;i++){
if(i){
var prev=w[i-1],glue=PARTICLES[prev.toLowerCase()]|| /^(\(c\)|\(wk\)|\u2020|\*|\(YOU\))$/i.test(w[i]);
out+=glue?'\u00a0':' ';
}
out+=w[i];
}
return out.replace(/-(?=\S)/g,'-\u2060');
}
function nameEl(tag,cls,name,attrs){
var t=nameText(name),el=h(tag||'span','tc-name'+(cls?' '+cls:''),attrs||null);
el.textContent=t;
el.style.setProperty('--n',String(Math.max(6,t.length)));
return el;
}




function fitTitleLater(el){
var raf=typeof window!=='undefined'&&window.requestAnimationFrame;
if(!raf)return;
var tries=0;
var run=function(){
try{
if(!el.isConnected){if(++tries<40)window.requestAnimationFrame(run);return;}
var n=0,fs=parseFloat(window.getComputedStyle(el).fontSize)||24;
while(el.scrollWidth>el.clientWidth+0.5&&fs>10&&n++ <14){fs=fs*0.93;el.style.fontSize=fs.toFixed(1)+'px';}
}catch(e){}
};
window.requestAnimationFrame(function(){window.requestAnimationFrame(run);});
}





var PROF_NAME={min:12,floor:10};
function fitProfName(el){
var raf=typeof window!=='undefined'&&window.requestAnimationFrame;
if(!raf|| !el)return;
var tries=0;
var run=function(){
try{
if(!el.isConnected){if(++tries<40)window.requestAnimationFrame(run);return;}
var s=el.querySelector('.tc-name');
if(!s|| !(el.clientWidth>0))return;
var over=function(){return s.scrollWidth>el.clientWidth+0.5;};
var shrink=function(to){var fs=parseFloat(window.getComputedStyle(s).fontSize)||16,n=0;while(over()&&fs>to&&n++ <16){fs=Math.max(to,fs*0.93);s.style.fontSize=fs.toFixed(1)+'px';}};
el.classList.remove('is-two');s.style.fontSize='';
if(!over())return;
shrink(PROF_NAME.min);
if(!over())return;
s.style.fontSize='';
el.classList.add('is-two');
shrink(PROF_NAME.floor);
}catch(e){}
};
window.requestAnimationFrame(function(){window.requestAnimationFrame(run);});
}


function offerName(t){var b=h('b',null,{text:t});fitTitleLater(b);return b;}


function profName(name){var el=h('h3','pui-prof-name tc-fit',null,nameEl('span',null,upper(name)));fitProfName(el);return el;}
function fitName(cls,name,inner,attrs){return h('span','tc-fit '+(cls||''),attrs||null,nameEl('span',inner||null,name));}






var LAZY_MS=4;
function clockMs(){return window.performance&&performance.now?performance.now():Date.now();}
function lazyList(tag,cls,items,make,first,per){
items=items||[];
var now=S.keepBuild||items.length<=first?items.length:first,list=h(tag,cls),nav=S.navSeq,at=0;
for(;at<now;at++)append(list,make(items[at],at));
var step=function(){
if(S.navSeq!==nav)return;
var frag=document.createDocumentFragment(),end=Math.min(items.length,at+(per||8)),t0=clockMs();
try{do{append(frag,make(items[at],at));at++;}while(at<end&&clockMs()-t0<LAZY_MS);}catch(e){warn('lazyList',e);return;}
list.appendChild(frag);
if(at<items.length)raf(step);
};
if(at<items.length)raf(step);
return list;
}




function lazyRows(items,put,first,per){
items=items||[];
var nav=S.navSeq,at=0,now=S.keepBuild||items.length<=first?items.length:first;
var one=function(i){try{put(items[i],i);}catch(e){warn('row '+i,e);}};
for(;at<now;at++)one(at);
var step=function(){
if(S.navSeq!==nav)return;
var end=Math.min(items.length,at+(per||8)),t0=clockMs();
do{one(at);at++;}while(at<end&&clockMs()-t0<LAZY_MS);
if(at<items.length)raf(step);
};
if(at<items.length)raf(step);
}


var sumCache={p:null,nav: -1,v:null};
function proSummary(p){
if(!p|| !TC.Pro||typeof TC.Pro.summary!=='function')return null;
if(sumCache.p===p&&sumCache.nav===S.navSeq)return sumCache.v;
sumCache.p=p;sumCache.nav=S.navSeq;sumCache.v=proFn('summary',[p])||null;
return sumCache.v;
}

function tierOf(p,d){
if(d&&d.tier)return d.tier;
var sm=proSummary(p);
if(sm&&sm.tier)return sm.tier;
return p&&typeof p.level==='string'?p.level:(p&&typeof p.tier==='string'?p.tier:'club');
}
function teamsOf(p,d){
var sm=d&&d.teams?null:proSummary(p);
var src=(d&&d.teams)||(sm&&sm.badges)||(p&&p.teams)||null,out=[];
if(Array.isArray(src))src.forEach(function(t){if(t)out.push({level:t.level||'',team:t.team||t,cap:t.cap});});
else if(src&&typeof src==='object')LEVELS.forEach(function(L){
var t=src[L.id]||(L.id==='international'?src.national:null);
if(t)out.push({level:L.id,team:t.team||t});
});
if(!out.length&&p&&p.team)out.push({level:tierOf(p,d),team:p.team});
return out;
}
function capsOf(p,d){
var c=(d&&d.caps)||(p&&(p.caps||(p.intl&&p.intl.caps)))||null,out=[];
if(c&&typeof c==='object')for(var k in c)if(hasOwn.call(c,k)&&c[k]!==null&&c[k]!==undefined&&c[k]!==false){
var v=c[k];
out.push({format:upper(k),number:isNum(v)?v:pickNum(v,['number','cap','no'],null),count:v&&typeof v==='object'?pickNum(v,['matches','count','m'],null):null});
}
return out;
}
function currentTeam(p,d){
var ev=d&&d.next;
if(ev&&ev.team)return ev.team;
var ts=teamsOf(p,d);
return ts.length?ts[ts.length-1].team:null;
}


function hsOf(o){
var hs=pick(o,['hs','highest','highScore','best'],null);
if(typeof hs==='string'){var m= /^(\d+)(\*)?$/.exec(hs.trim());return m?{v:Number(m[1]),no: !!m[2]}:null;}
if(hs&&typeof hs==='object')return{v:pickNum(hs,['runs','v','score'],0),no: !!pick(hs,['notOut','no'],false)};
if(isNum(hs))return{v:hs,no: !!pick(o,['hsNotOut','hsNO','hsStar'],false)};
return null;
}
function batLine(o){
o=o||{};
if(o.batting&&typeof o.batting==='object'&& !isNum(o.runs))o=o.batting;
var inns=pickNum(o,['inns','innings','I'],0),no=pickNum(o,['no','notOuts','notOut','NO'],0);
var runs=pickNum(o,['runs','R'],0),bf=pickNum(o,['bf','balls','ballsFaced','BF'],0);
var outs=inns-no;
return{
m:pickNum(o,['m','matches','M'],inns),inns:inns,no:no,runs:runs,hs:hsOf(o),bf:bf,
avg:pickNum(o,['avg','average'],outs>0?runs/outs:null),
sr:pickNum(o,['sr','strikeRate'],bf>0?runs*100/bf:null),
h100:pickNum(o,['h100','hundreds','100s','tons'],0),h50:pickNum(o,['h50','fifties','50s'],0),
h150:pickNum(o,['h150','c150'],0),h200:pickNum(o,['h200','c200'],0),
ducks:pickNum(o,['ducks','zeros','0s','noughts'],0),fours:pickNum(o,['fours','4s'],0),sixes:pickNum(o,['sixes','6s'],0)
};
}
function bbiOf(o){
var b=pick(o,['bbi','best','bestFigures','bb'],null);
if(typeof b==='string'){var m= /^(\d+)\s*[\/\-]\s*(\d+)$/.exec(b.trim());return m?{w:Number(m[1]),r:Number(m[2])}:null;}
if(b&&typeof b==='object')return{w:pickNum(b,['w','wickets','wkts'],0),r:pickNum(b,['r','runs'],0)};
return null;
}
function bowlLine(o){
o=o||{};
if(o.bowling&&typeof o.bowling==='object'&& !isNum(o.wkts)&& !isNum(o.wickets))o=o.bowling;
var balls=pickNum(o,['balls','ballsBowled','legalBalls'],null);
if(balls===null)balls=o.overs!==undefined?oversToBalls(o.overs):0;
var runs=pickNum(o,['runs','conceded','runsConceded','R'],0),w=pickNum(o,['wkts','wickets','W'],0);
return{
m:pickNum(o,['m','matches','M'],0),inns:pickNum(o,['inns','innings'],0),balls:balls,
maidens:pickNum(o,['maidens','md'],0),runs:runs,wkts:w,bbi:bbiOf(o),
avg:pickNum(o,['avg','average'],w>0?runs/w:null),
econ:pickNum(o,['econ','economy','er'],balls>0?runs*6/balls:null),
sr:pickNum(o,['sr','strikeRate'],w>0?balls/w:null),
w3:pickNum(o,['w3','threeFors','3w'],0),w5:pickNum(o,['w5','fiveFors','5w'],0)
};
}
function fieldLine(o){
o=o||{};
if(o.fielding&&typeof o.fielding==='object'&& !isNum(o.catches))o=o.fielding;
var ct=pickNum(o,['catches','ct','c'],0),dr=pickNum(o,['drops','dr','dropped'],0);
var st=pickNum(o,['stumpings','st'],0);
return{m:pickNum(o,['m','matches','M'],0),catches:ct,drops:dr,chances:ct+dr,
pct:pickNum(o,['catchPct','pct'],ct+dr?ct*100/(ct+dr):null),runOuts:pickNum(o,['runOuts','ro'],null),

stumpings:st,dismissals:ct+st,kept:pickNum(o,['kept','km'],0),byes:pickNum(o,['byes','by'],0)};
}
function hsText(hs){return hs?hs.v+(hs.no?'*':''):'\u2014';}
function bbiText(b){return b?b.w+'/'+b.r:'\u2014';}


function compLabel(p,id){
var list=arr(proFn('statComps',[p]));
for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i].label;
return upper(id);
}


function compChips(p,ui,set){
var all=arr(proFn('statComps',[p]));
if(all.length<2&&ui.comp==='all')return null;
var inF={};
arr(proFn('statComps',[p,{format:ui.format!=='all'?ui.format:null,level:ui.level!=='all'?ui.level:null}])).forEach(function(c){inF[c.id]=1;});
return chipRow([{id:'all',label:'ALL COMPS'}].concat(all.map(function(c){return{id:c.id,label:c.label,disabled: !inF[c.id]};})),ui.comp,function(id){

if(id!=='all'&& !inF[id]){ui.format='all';ui.level='all';}
set('comp',id);
},'Competition');
}

function statsFor(p,d,f){
var q={};
if(f&&f.format&&f.format!=='all')q.format=f.format;
if(f&&f.level&&f.level!=='all')q.level=f.level;
if(f&&f.comp&&f.comp!=='all')q.comp=f.comp;
var s=null;
if(d&&typeof d.getStats==='function'){try{s=d.getStats(q);}catch(e){warn('getStats',e);}}
if(!s&&TC.Pro&&typeof TC.Pro.stats==='function'&&p)s=proFn('stats',[p,q]);
if(!s&&d&&d.stats&& !q.format&& !q.level&& !q.comp)s=d.stats;
if(!s&&d&&d.stats){s=d.stats;s.__unfiltered=true;}
return s||null;
}
function canFilter(p,d){return!!((d&&typeof d.getStats==='function')||(TC.Pro&&typeof TC.Pro.stats==='function'&&p));}


var S={
inited:false,root:null,layer:null,screens:null,over:null,toasts:null,handlers:{},player:null,
screen:'none',screenEl:null,data:{},stack:[],navSeq:0,ui:{},draft:null,
sim:null,simModel:null,bar:null,barModel:null,toastQ:[],toastCur:null,resizeT:0,modal:null,rosterRet:null,segFrom:{}
};
function call(name){
var fn=S.handlers&&S.handlers[name];
if(typeof fn!=='function')return undefined;
var args=Array.prototype.slice.call(arguments,1);
try{return fn.apply(null,args);}catch(e){if(window.console)console.error('[TC.ProUI] handler '+name+' threw',e);}
return undefined;
}
function hasHandler(name){return!!(S.handlers&&typeof S.handlers[name]==='function');}

function act(name,args,fallback){
var before=S.navSeq;
var res=call.apply(null,[name].concat(args||[]));
if(S.navSeq!==before)return res;
if(res&&typeof res==='object'&&res.error){errorToast(res.error);refresh();return res;}
if(res&&typeof res==='object'&&res.player)S.player=res.player;
if(fallback)fallback(res);else refresh();
return res;
}
function errorToast(err){
var msg={points:'Not enough skill points. Go and score some runs.',max:'Already at the maximum.',
expired:'That offer has ended.'}[err];
toast({text:msg||str(err),kind:'info'});
}


PUI.init=function(rootEl,handlers){
if(handlers)S.handlers=handlers;
if(S.inited){
if(rootEl&&rootEl!==S.root){S.root=rootEl;mount();}
return PUI;
}
S.inited=true;
S.root=rootEl||document.getElementById('ui-root')||document.body;
S.layer=h('div','tc-ui pui',{'data-pui':''});
S.over=h('div','pui-over');
S.screens=h('div','pui-screens');
S.toasts=h('div','pui-toasts',{'aria-live':'polite'});
append(S.layer,[S.over,S.screens,S.toasts]);
mount();
window.addEventListener('resize',onResize);
window.addEventListener('orientationchange',onResize);
keepScroll(S.layer);


try{document.addEventListener('pointerdown',noteTap,true);}catch(eT){}
return PUI;
};
function noteTap(ev){S.tapAt=Date.now();S.tapX=ev&&typeof ev.clientX==='number'?ev.clientX: -1;S.tapY=ev&&typeof ev.clientY==='number'?ev.clientY: -1;}
function mount(){
if(!S.layer)return;
if(!S.root|| !document.body.contains(S.root))S.root=document.getElementById('ui-root')||document.body;
if(S.layer.parentNode!==S.root)S.root.appendChild(S.layer);
}
function onResize(){
clearTimeout(S.resizeT);
S.resizeT=later(function(){placeBar();markChips(S.screenEl);},90);
}









var ROT={land:null,layers:[],mem:typeof WeakMap==='function'?new WeakMap():null,rafs:{},turnT:0};
function isLand(){return(window.innerWidth||0)>(window.innerHeight||0);}


function bigScreen(){return Math.min(window.innerWidth||0,window.innerHeight||0)>=600;}


function zoomOf(el){
var z=el&&el.currentCSSZoom;
if(z>0)return z;
var w=el?el.offsetWidth:0;
return w?(el.getBoundingClientRect().width/w)||1:1;
}
function scrollsY(el){
if(!el||el.nodeType!==1)return false;
var cs=getComputedStyle(el);
return cs.display!=='contents'&&(cs.overflowY==='auto'||cs.overflowY==='scroll')&&el.scrollHeight>el.clientHeight+1;
}


function anchorAt(sc){
var r=sc.getBoundingClientRect(),cs=getComputedStyle(sc);
if(r.height<20||r.width<20)return null;
var y0=r.top+(parseFloat(cs.paddingTop)||0)+4,x0=r.left+(parseFloat(cs.paddingLeft)||0)+12,big=sc.clientHeight*0.6;
var dys=[0,14,30,50,76],xs=[x0,r.left+r.width/2];
for(var i=0;i<dys.length;i++){
for(var j=0;j<xs.length;j++){
var y=y0+dys[i],el=document.elementFromPoint(xs[j],y);
if(!el|| !sc.contains(el))continue;

var er=el.getBoundingClientRect();
for(var k=0;k<12&&(el===sc||er.height>big);k++){
var next=null;
for(var c=el.firstElementChild;c&& !next;c=c.nextElementSibling){
var cr=c.getBoundingClientRect();
if(cr.height>=1&&cr.top<=y&&cr.bottom>y)next=c;
}
if(!next)break;
el=next;er=el.getBoundingClientRect();
}
if(el===sc||er.height<1||er.height>big)continue;
return{el:el,off:er.top-r.top,land:ROT.land};
}
}
return null;
}
function remember(sc){
if(!ROT.mem|| !sc|| !sc.getAttribute)return;
if(sc.scrollTop<2){ROT.mem.delete(sc);return;}
var a=anchorAt(sc);
if(a)ROT.mem.set(sc,a);
}
function keepScroll(layer){
if(!layer||ROT.layers.indexOf(layer)>=0)return;
ROT.layers.push(layer);
if(ROT.land===null){
ROT.land=isLand();
window.addEventListener('resize',onTurn);
window.addEventListener('orientationchange',onTurn);
}
layer.addEventListener('scroll',function(ev){
var sc=ev.target;
if(!sc||sc.nodeType!==1|| !sc.hasAttribute('data-scroll')||sc.scrollTop===undefined)return;
var key=sc.getAttribute('data-scroll');
if(ROT.rafs[key])return;
ROT.rafs[key]=raf(function(){ROT.rafs[key]=0;remember(sc);});
},true);
}
function onTurn(){
var land=isLand();
if(land===ROT.land)return;
ROT.land=land;

raf(function(){restoreTurn();raf(restoreTurn);});
clearTimeout(ROT.turnT);
ROT.turnT=later(function(){restoreTurn(true);},260);
}

function restoreTurn(last){
if(!ROT.mem)return;
ROT.layers.forEach(function(layer){
if(!layer.isConnected)return;
var list=layer.querySelectorAll('[data-scroll]');
for(var i=0;i<list.length;i++){
var a=ROT.mem.get(list[i]);
if(!a||a.land===ROT.land|| !a.el.isConnected|| !a.el.getClientRects().length)continue;


var sc=scrollsY(list[i])?list[i]:null;
for(var e=a.el.parentElement;!sc&&e&&e!==layer;e=e.parentElement){if(scrollsY(e))sc=e;}
if(!sc)continue;
var dy=(a.el.getBoundingClientRect().top-sc.getBoundingClientRect().top-a.off)/zoomOf(sc);
if(Math.abs(dy)>=1)sc.scrollTop+=dy;
}
if(last)for(var j=0;j<list.length;j++){if(scrollsY(list[j]))remember(list[j]);else ROT.mem.delete(list[j]);}
});
}


var BUILDERS={};
var ROOT_SCREENS={hub:1,quick:1,setup:1,prematch:1,innings_break:1,postmatch:1};
var LABELS={
quick:'Create your pro',setup:'Create your pro',hub:'Pro Career hub',calendar:'Season calendar',stats:'Stats book',stats_full:'Full stats',roster:'Rosters',skills:'Skills',
offers:'Contracts',news:'Inbox',awards:'Trophy cabinet',prematch:'Match Day',innings_break:'Innings break',
scorecard:'Scorecard',postmatch:'Match report',world:'The world'
};

function show(name,data){
if(!S.inited)PUI.init();
mount();
data=data||{};
if(data.player&&S.player&&data.player.id!==S.player.id)S.hubKeep=null;
if(data.player)S.player=data.player;
if(!name||name==='none'){hide();return;}
if(!BUILDERS[name]){warn('unknown screen '+name);return;}
closeModal(true);
if(ROOT_SCREENS[name])S.stack=[];
else if(S.screen!=='none'&&S.screen!==name)S.stack.push({name:S.screen,data:S.data});
if(S.stack.length>10)S.stack.splice(0,S.stack.length-10);
render(name,data,{});
}

function open(name,data){
data=data||{};
if(!data.player&&S.player)data.player=S.player;
if(hasHandler('provide')){var more=call('provide',name,data);if(more&&typeof more==='object')data=more;}
show(name,data);
}
function captureState(el){
var out={scroll:{}};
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
if(st.focus){var f=el.querySelector('[data-fid="'+st.focus.replace(/"/g,'')+'"]');if(f){try{f.focus({preventScroll:true});}catch(e){f.focus();}}}
}
function render(name,data,opts){
opts=opts||{};
S.navSeq++;
if(!opts.keep)S.shown=(S.shown|0)+1;
var old=S.screenEl;
var keep=opts.keep?captureState(old):null;


if(old&&S.screen==='hub'&&name!=='hub')S.hubKeep=captureState(old);
var hubBack=name==='hub'&& !keep&&S.hubKeep?{scroll:S.hubKeep.scroll}:null;
S.screen=name;
S.data=data||{};
var el;
S.keepBuild= !!opts.keep;
try{el=BUILDERS[name](S.data);}catch(e){
if(window.console)console.error('[TC.ProUI] building '+name+' failed',e);
el=h('div','pui-scrim-screen',null,h('div','pui-fail',null,[h('p',null,{text:'Something went wrong opening this screen. Go back and try again.'}),
btn('btn-secondary','BACK',function(){back();})]));
}
S.keepBuild=false;
el.classList.add('tc-screen','pui-screen','pui-screen--'+name);
var nav=opts.nav||(ROOT_SCREENS[name]?'fade':'fwd');
if(!opts.instant)el.setAttribute('data-nav',nav);
el.setAttribute('role','dialog');
el.setAttribute('aria-label',LABELS[name]||name);
S.screens.appendChild(el);
S.screenEl=el;
if(old){
if(opts.instant)removeEl(old);
else{
old.classList.remove('is-in');old.setAttribute('data-nav-out',nav);old.classList.add('is-leaving');old.setAttribute('aria-hidden','true');
later(function(){removeEl(old);},reducedMotion()?0:240);
}
}
if(opts.instant)el.classList.add('is-in','is-instant');
else{
try{TC.UI.calmIn(el);}catch(eC){}
void el.offsetWidth;el.classList.add('is-in');
}
toggle(S.layer,'has-screen',true);
if(!opts.keep)staleToasts();
if(keep)restoreState(el,keep);
else if(hubBack)restoreState(el,hubBack);
if(typeof el.__mounted==='function')raf(function(){if(S.screenEl===el){try{el.__mounted(!keep);}catch(e){warn('mounted '+name,e);}}});
raf(function(){if(S.screenEl===el)markChips(el);});
if(!keep&&inputKeys()){var pr=el.querySelector('[data-primary]');if(pr){try{pr.focus({preventScroll:true});}catch(e){pr.focus();}}}

if(!keep&&TC.A11y&&typeof TC.A11y.screen==='function'){try{TC.A11y.screen(el);}catch(eS){}}
if(!opts.instant)call('onScreen',name);
}
function refresh(){
if(S.screen==='none'|| !BUILDERS[S.screen])return;
render(S.screen,S.data,{instant:true,keep:true});
}
function hide(){
if(!S.inited)return;
S.navSeq++;
S.shown=(S.shown|0)+1;
closeModal(true);
var old=S.screenEl;
if(old&&S.screen==='hub')S.hubKeep=captureState(old);
S.screenEl=null;
S.screen='none';
S.stack=[];
toggle(S.layer,'has-screen',false);
staleToasts();
if(old){
old.classList.remove('is-in');old.classList.add('is-leaving');
later(function(){removeEl(old);},reducedMotion()?0:240);
}
}
function back(){
if(!S.inited)return false;


if(stageSkip())return true;
if(momentUp()){
try{if(!(TC.ProStoriesUI&&TC.ProStoriesUI.skip()))TC.ProFormUI.skip();}catch(e){warn('moment skip',e);}
return true;
}
if(LookEd.on){
var C=TC.CareerUI,done=false;
try{done= !!(C&&typeof C.back==='function'&&C.back());}catch(e){done=false;}
if(!done)finishLook(null,false);
return true;
}
if(closeModal())return true;
if(S.screen==='none')return false;
sfx('ui_back');
goBack();
return true;
}
function goBack(){
if(S.screen==='roster'&&rosterBack())return;
var prev=S.stack.pop();
if(prev){render(prev.name,prev.data,{nav:'back'});return;}
var from=S.screen,before=S.navSeq;
if(from==='roster'){closeRoster();return;}
if(from==='hub'){
if(hasHandler('onHome'))call('onHome');else call('onBack',from);
return;
}
call('onBack',from);
if(S.navSeq!==before)return;

if(from==='innings_break'||from==='postmatch'||from==='setup'||from==='school')return;
if(S.player)open('hub',{});
}
function inputKeys(){try{return!!(TC.UI&&TC.UI.getInputMode&&TC.UI.getInputMode()==='keys');}catch(e){return false;}}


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
function tap(cls,attrs,kids,onActivate){
attrs=attrs||{};
attrs.type='button';
var el=h('button',cls,attrs,kids);
el.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_tap');onActivate(ev,el);});
return el;
}

function confirmBtn(cls,content,confirmText,onConfirm,opts){
var armed=false,t=0;
var label=h('span','btn-label',{text:content});
var el=btn(cls,[opts&&opts.icon?icon(opts.icon):null,label],function(){
if(armed){armed=false;clearTimeout(t);el.classList.remove('is-armed');setText(label,content);onConfirm();return;}
armed=true;el.classList.add('is-armed');setText(label,confirmText);
t=later(function(){armed=false;el.classList.remove('is-armed');setText(label,content);},3200);
},opts);
return el;
}
function iconBtn(ic,label,onActivate,cls){return btn('btn-icon pui-iconbtn '+(cls||''),icon(ic),onActivate,{label:label,back:ic==='back'});}
function label(text,right,cls){
return h('h3','sec-label pui-label '+(cls||''),null,[h('span','pui-label-t',{text:text}),right?h('span','pui-label-r',null,right):null]);
}
function segmented(items,value,onChange,ariaLabel,cls){
var group=h('div','seg '+(cls||''),{role:'tablist','aria-label':ariaLabel||null}),cur= -1;
items.forEach(function(it,i){
var on=String(it.id)===String(value);
if(on)cur=i;
var b=h('button','seg-btn'+(on?' is-on':''),{type:'button',role:'tab','aria-selected':on?'true':'false','data-fid':'seg-'+(ariaLabel||'')+'-'+it.id},it.label);
b.addEventListener('click',function(ev){ev.stopPropagation();if(String(value)===String(it.id))return;sfx('ui_tap');onChange(it.id);});
group.appendChild(b);
});
var F=TC.UI&&TC.UI.fx;
if(F&&typeof F.indicator==='function'&&cur>=0){
var key=ariaLabel||'seg',prev=S.segFrom[key];
S.segFrom[key]=cur;
try{F.indicator(group,{from:isNum(prev)&&prev!==cur?prev:undefined});}catch(e){}
}
return group;
}

function chipRow(items,value,onChange,ariaLabel){
var row=h('div','pui-chips',{role:'group','aria-label':ariaLabel||null,'data-scroll':'chips-'+(ariaLabel||'')});
items.forEach(function(it){
var on=String(it.id)===String(value);
var b=h('button','pui-chipbtn'+(on?' is-on':'')+(it.disabled?' is-empty':''),{type:'button','aria-pressed':on?'true':'false','data-fid':'chip-'+(ariaLabel||'')+'-'+it.id},it.label);
b.addEventListener('click',function(ev){ev.stopPropagation();if(on)return;sfx('ui_tap');onChange(it.id);});
row.appendChild(b);
});
return row;
}





function markChips(root){
if(!root|| !root.querySelectorAll)return;
var rows=root.querySelectorAll('.pui-chips'),over=[];
for(var i=0;i<rows.length;i++){
var r=rows[i],was=r.classList.contains('is-over');
over.push(r.clientWidth>0&&r.scrollWidth-(was?44:0)>r.clientWidth+1);
}
for(var j=0;j<rows.length;j++)toggle(rows[j],'is-over',over[j]);



var tws=root.querySelectorAll('.pui-tablewrap, .pui-nats--setup'),tw=[];
for(var k=0;k<tws.length;k++)tw.push(tws[k].clientWidth>0&&tws[k].scrollWidth>tws[k].clientWidth+1);
tw.forEach(function(o,i){
var el=tws[i];
toggle(el,'is-over',o);
if(o&& !el.__endWatch){
el.__endWatch=true;
el.addEventListener('scroll',function(){toggle(el,'is-end',el.scrollLeft+el.clientWidth>=el.scrollWidth-2);},{passive:true});
}
toggle(el,'is-end',o&&el.scrollLeft+el.clientWidth>=el.scrollWidth-2);
});

if(TC.HStrip){try{TC.HStrip.sweep(root);}catch(eH){}}
}


function chipGroups(groups,ariaLabel){
var row=h('div','pui-chips pui-chips--groups',{role:'group','aria-label':ariaLabel||null,'data-scroll':'chips-'+(ariaLabel||'')});
groups.forEach(function(g,gi){
if(gi)row.appendChild(h('span','pui-chips-rule',{'aria-hidden':'true'}));
var part=chipRow(g.items,g.value,g.onChange,g.label);
while(part.firstChild)row.appendChild(part.firstChild);
});
return row;
}


function pickerRow(pickers,ariaLabel){
var row=h('div','pui-chips pui-pickers',{role:'group','aria-label':ariaLabel||null,'data-scroll':'pick-'+(ariaLabel||'')});
pickers.forEach(function(pk){
var cur=null,first=pk.items[0];
pk.items.forEach(function(it){if(String(it.id)===String(pk.value))cur=it;});
var set= !!(cur&&first&&cur!==first);
var b=h('button','pui-chipbtn pui-picker'+(set?' is-set':''),{type:'button','aria-haspopup':'dialog','data-fid':'pick-'+pk.key,'aria-label':pk.label+': '+(cur&&typeof cur.label==='string'?cur.label:'')},
[set||pk.always?h('small',null,{text:pk.label}):null,h('span','pui-picker-v',null,cur?cur.label:''),icon('down','pui-picker-ic')]);
b.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_tap');openPicker(pk);});
row.appendChild(b);
});
return row;
}
function openPicker(pk){
var opts=pk.items.map(function(it){
var on=String(it.id)===String(pk.value);
var b=h('button','pui-chipbtn'+(on?' is-on':'')+(it.disabled?' is-empty':''),{type:'button','aria-pressed':on?'true':'false','data-fid':'pick-'+pk.key+'-'+it.id},it.label);
b.addEventListener('click',function(ev){
ev.stopPropagation();sfx('ui_tap');closeModal(true);
if(on)return;
pk.onChange(it.id);

raf(function(){
var c=S.screenEl&&S.screenEl.querySelector('[data-fid="pick-'+String(pk.key).replace(/"/g,'')+'"]'),row=c&&c.parentNode;
if(!row|| !row.getBoundingClientRect)return;
var z=zoomOf(row),rr=row.getBoundingClientRect(),cr=c.getBoundingClientRect(),fade=(row.classList.contains('is-over')?32:0)*z;
if(cr.right>rr.right-fade)row.scrollLeft+=Math.ceil((cr.right-(rr.right-fade))/z);
else if(cr.left<rr.left)row.scrollLeft-=Math.ceil((rr.left-cr.left)/z)+12;
});
});
return b;
});
openModal(h('div','pui-pickersheet',null,[h('h3','pui-pickersheet-t',{text:pk.label}),h('div','pui-pickeropts',null,opts)]),{cls:'pui-modal-card--picker',label:pk.label});
}
function meter(frac,cls,lbl){
frac=clamp(num(frac),0,1);
return h('span','pui-meter '+(cls||''),{role:'progressbar','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':String(Math.round(frac*100)),'aria-label':lbl||null},
h('span','pui-meter-fill',{style:{width:(frac*100).toFixed(1)+'%'}}));
}




function crestTeam(team){
if(!team||typeof team!=='object')return{name:str(team),code:teamShort(team)};
return{name:teamName(team),code:teamShort(team),kit:team.kit||kitOf(team),kind:team.kind,level:team.level,ref:team.ref,edited:team.edited||undefined};
}
function teamBadge(team,cls,vs){
var C=TC.Crests,node=null;

if(C&&typeof C.node==='function'){try{node=C.node(crestTeam(team),C.sizeOf(cls),vs?crestTeam(vs):undefined);}catch(e){node=null;}}
if(node){var el=h('span','pui-badge '+(cls||''),{title:teamName(team)||null});el.appendChild(node);return el;}
var k=kitOf(team),code=esc(teamShort(team));

var fs=code.length>3?10.5:12.5,fit=code.length>3?23:code.length===3?21:0;
var markup='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false">'+
'<path d="M20 2.2L37.2 7v14.6c0 11-7.6 18.2-17.2 22.2C10.4 39.8 2.8 32.6 2.8 21.6V7z" fill="'+k.shirt+'" stroke="#0E1210" stroke-width="2.6" stroke-linejoin="round"/>'+
'<path d="M4.6 17.6L35.4 10.2v5.4L4.6 23z" fill="'+k.accent+'"/>'+
'<path d="M20 5.4L34 9.3v2l-28 6.7V9.3z" fill="#FFFFFF" fill-opacity=".14"/>'+
'<text x="20" y="33.6" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="'+fs+'" letter-spacing=".4"'+(fit?' textLength="'+fit+'" lengthAdjust="spacingAndGlyphs"':'')+' fill="'+inkOn(k.shirt)+'">'+code+'</text></svg>';
return h('span','pui-badge '+(cls||''),{html:markup,title:teamName(team)||null});
}


function flagsApi(){var F=TC.Flags;return F&&(typeof F.svg==='function'||typeof F.el==='function')?F:null;}




var FLAG_T={},flagSeq=0;
function flagCopy(F,code,mark){
var key=code+'|'+(mark||''),t=FLAG_T[key];
if(t===undefined){
t=null;
var s=F.svg(code,{w:36,h:24,border:false,mark:mark||null});
if(typeof s==='string'&&s.indexOf('<svg')>=0){t=document.createElement('span');t.innerHTML=s;}
FLAG_T[key]=t;
}
if(!t)return null;
var out=document.createDocumentFragment();
for(var c=t.firstChild;c;c=c.nextSibling)out.appendChild(c.cloneNode(true));
var ids=out.querySelectorAll('[id]');
if(ids.length){
var pre='tcfp'+(++flagSeq)+'_',map={},i,j,all;
for(i=0;i<ids.length;i++){map[ids[i].id]=pre+ids[i].id;ids[i].id=map[ids[i].id];}
all=out.querySelectorAll('*');
for(i=0;i<all.length;i++){
for(j=0;j<all[i].attributes.length;j++){
var at=all[i].attributes[j];
if(at.value.indexOf('url(#')<0)continue;
var nv=at.value.replace(/url\(#([^)]+)\)/g,function(m,id){return map[id]?'url(#'+map[id]+')':m;});
if(nv!==at.value)at.value=nv;
}
}
}
return out;
}


function flag(nation,cls,mark){
if(typeof nation==='string'){
var rm= /^(nat|natA|u19):([A-Za-z]{3})$/.exec(nation);
if(rm){nation=rm[2];if(!mark)mark=rm[1]==='u19'?'U19':rm[1]==='natA'?'A':null;}
}
mark=mark==='U19'||mark==='A'?mark:null;
var n=nationOf(nation),code=upper(n.code),F=flagsApi();
if(F&& /^[A-Z]{3}$/.test(code)){
var el=null;
try{
if(typeof F.svg==='function'){
var s=flagCopy(F,code,mark);
if(s)el=h('span','pui-flag pui-flag--real '+(cls||''),{'aria-hidden':'true'},s);
}
if(!el&&typeof F.el==='function'){
var e=F.el(code,{w:36,h:24,border:false,mark:mark});
if(e&&e.nodeType===1)el=h('span','pui-flag pui-flag--real '+(cls||''),{'aria-hidden':'true'},e);
}
}catch(err){el=null;}
if(el)return el;
}
var k=kitOf(n);
var vertical=(hashStr(n.code||n.name)&1)===0;
var bands=[k.shirt,k.accent,k.trousers];
var bg='linear-gradient('+(vertical?'90deg':'180deg')+', '+bands[0]+' 0 34%, '+bands[1]+' 34% 66%, '+bands[2]+' 66% 100%)';
return h('span','pui-flag '+(cls||''),{style:{background:bg},'aria-hidden':'true'});
}



function teamNation(t,level){
if(!t||typeof t!=='object')return null;
var m= /^natA?:([A-Z]{3})$/.exec(str(t.ref));
if(m)return m[1];
var id=upper(t.id||t.code),lookup=PD().nation;
if(t.kind==='nat'||t.kind==='natA')return upper(t.nation||id).slice(0,3)||null;
if((t.level||level)!=='international'||typeof lookup!=='function')return null;
if(lookup(id))return id;
if(/^[A-Z]{3}A$/.test(id)&&lookup(id.slice(0,3)))return id.slice(0,3);
return null;
}
function isASide(t){return!!t&&(t.kind==='natA'|| /^natA:/.test(str(t.ref))|| /^[A-Z]{3}A$/.test(upper(t.id||t.code)));}





function sideFlag(t,level){
var code=teamNation(t,level);
if(code)return{code:code,mark:isASide(t)?'A':null};
if(!t||typeof t!=='object')return null;
var m= /^u19:([A-Z]{3})$/.exec(str(t.ref)),lookup=PD().nation,c=null;
if(m)c=m[1];
else if(t.kind==='u19'||(t.level||level)==='u19')c=upper(t.nation||t.code||t.id).slice(0,3);
return c&&typeof lookup==='function'&&lookup(c)?{code:c,mark:'U19'}:null;
}


function crest(team,cls,level,vs){
var sf=sideFlag(team,level);
if(!sf)return teamBadge(team,cls,vs&& !sideFlag(vs,level)?vs:null);
var code=sf.code,C=TC.Crests,LP=TC.LogoPack;

if(LP&&LP.on()&& !sf.mark){
var lg=null;
try{lg=LP.nodeFor(null,C?C.sizeOf(cls):'md',code);}catch(e){lg=null;}
if(lg){var lb=h('span','pui-badge pui-badge--logo '+(cls||''),{title:teamName(team)||null});lb.appendChild(lg);return lb;}
}



return h('span','pui-badge pui-crest'+(sf.mark?' pui-crest--'+sf.mark.toLowerCase():'')+' '+(cls||''),{title:teamName(team)||null},[
flag(code,'pui-crest-flag',sf.mark),h('b','pui-crest-code',{text:code+(sf.mark==='A'?' A':'')})
]);
}
function levelChip(level,cls){
var L=levelMeta(level);
return h('span','pui-lvl pui-lvl--'+L.id+' '+(cls||''),{text:L.short});
}

function lowerThird(level,caption,cls){
return h('div','pui-lt '+(cls||''),null,[levelChip(level,'pui-lt-lvl'),h('span','pui-lt-t',{text:marks(upper(caption))})]);
}


function marks(t){return str(t).replace(/ · /g,'\u00a0· ').replace(/(\S) × (\S)/g,'$1\u00a0×\u00a0$2');}
function ovrRing(ovr,portrait,cls){
var R=42,C=2*Math.PI*R,frac=clamp(num(ovr)/99,0,1);
var el=h('div','pui-ovr pui-ovr--'+ovrTier(ovr)+' '+(cls||''),{role:'img','aria-label':'Overall rating '+ovr});
el.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="'+R+'" class="pui-ovr-bg"/>'+
'<circle cx="50" cy="50" r="'+R+'" class="pui-ovr-fg" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+(C*(1-frac)).toFixed(2)+'" transform="rotate(-90 50 50)"/></svg>';
if(portrait){portrait.classList.add('pui-ovr-face');el.appendChild(portrait);}
el.appendChild(h('span','pui-ovr-n num',null,[h('b',null,{text:String(ovr)}),h('small',null,{text:'OVR'})]));
return el;
}
function formMeter(form,cls){
form=Math.round(clamp(num(form,50),0,100));
var w=formWord(form),ic=formIcon(form);
return h('div','pui-form pui-form--'+ic+' '+(cls||''),{role:'meter','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':String(form),'aria-label':'Form '+form+', '+w},[
h('span','pui-form-ic',null,icon(ic)),
h('span','pui-form-txt',null,[h('small',null,{text:'FORM'}),h('b',null,{text:w})]),
h('span','pui-form-track',null,[h('span','pui-form-mark',{style:{left:form+'%'}})])
]);
}
var FALLBACK_FACE='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1E3563"/><path d="M8 64 Q11 50 32 50 Q53 50 56 64 Z" fill="#2A4580"/><circle cx="32" cy="29" r="14" fill="#E0AC80"/><path d="M18 26 Q18 12 32 12 Q46 12 46 26 Q40 19 32 20 Q24 19 18 26 Z" fill="#3B2A1E"/><rect x="24.5" y="28" width="5" height="2.2" rx="1" fill="#0E1210"/><rect x="34.5" y="28" width="5" height="2.2" rx="1" fill="#0E1210"/><path d="M27 37 H37" stroke="#7A3A2A" stroke-width="1.6"/></svg>');



function lookOf(p){
var look=p&&p.appearance;
if(!look||typeof p.age!=='number')return look;
var aged={};
for(var k in look)if(Object.prototype.hasOwnProperty.call(look,k))aged[k]=look[k];
aged.age=p.age;
return aged;
}
function portraitOf(p,d,team){
var kit=kitOf(team||currentTeam(p,d)||nationOf(p&&p.nation));

var hl=helmetPortrait(lookOf(p),kit);
if(hl){var img=h('img','pui-portrait pui-portrait--helmet',{alt:'',draggable:'false'});img.setAttribute('src',hl);return img;}
return portraitImg(lookOf(p),kit,null,d&&d.portrait);
}
function helmetPortrait(look,kit){
var HL=TC.HelmetLook,C=TC.Characters,G=TC.Game;
if(!look|| !HL|| !HL.novelty()|| !C||typeof C.renderPortrait!=='function'|| !G||typeof G.world!=='function')return'';
try{
if(!glR){var w=G.world();glR=w&&w.renderer?w.renderer:null;}
if(!glR)return'';
var dpr=clamp(window.devicePixelRatio||1,1,3),a=typeof G.characterLook==='function'?G.characterLook(look):look;
return C.renderPortrait(glR,HL.dress(a),{size:Math.min(512,Math.round(128*Math.max(1,dpr/2))),kit:{shirt:kit.shirt,trousers:kit.trousers,accent:kit.accent,helmet:kit.helmet},
role:'fielder',headwear:'helmet',zoomOut:1.22,headroom:0.05})||'';
}catch(e){return'';}
}


function portraitImg(look,kit,cls,url,framed){
var img=h('img','pui-portrait '+(cls||''),{alt:'',draggable:'false'});
kit=kit||kitOf(null);
if(!url&&look&&framed)url=framedPortrait(look,kit);
if(!url&&look&&TC.Game&&typeof TC.Game.portraitFor==='function'){
try{url=TC.Game.portraitFor(look,{kit:{shirt:kit.shirt,trousers:kit.trousers,accent:kit.accent},size:128,headwear:'none'});}catch(e){url='';}
}
if(!url&&TC.CareerUI&&typeof TC.CareerUI.portraitSVG==='function'){
try{url=TC.CareerUI.portraitSVG(look||{},{bg:'#1E3563',shirt:kit.shirt});}catch(e){url='';}
}
img.setAttribute('src',url||FALLBACK_FACE);
return img;
}


var glR=null;
function framedPortrait(look,kit){
var C=TC.Characters,G=TC.Game;
if(!C||typeof C.renderPortrait!=='function'|| !G||typeof G.world!=='function')return'';
try{
if(!glR){var w=G.world();glR=w&&w.renderer?w.renderer:null;}
if(!glR)return'';
var dpr=clamp(window.devicePixelRatio||1,1,3),a=typeof G.characterLook==='function'?G.characterLook(look):look;
return C.renderPortrait(glR,a,{size:Math.min(512,Math.round(128*Math.max(1,dpr/2))),kit:{shirt:kit.shirt,trousers:kit.trousers,accent:kit.accent},
role:'fielder',headwear:'none',zoomOut:1.1,headroom:0.03})||'';
}catch(e){return'';}
}

var faceQ=[],faceT=0;
function lazyPortrait(look,kit,cls){
var img=h('img','pui-portrait '+(cls||''),{alt:'',draggable:'false',src:FALLBACK_FACE});
faceQ.push({img:img,look:look,kit:kit});
if(!faceT)faceT=raf(pumpFaces);
return img;
}
function pumpFaces(){
faceT=0;
for(var n=0;n<3&&faceQ.length;n++){
var j=faceQ.shift();
if(!document.body.contains(j.img)){n--;continue;}
var src=portraitImg(j.look,j.kit,null,null,true).getAttribute('src');
if(src)j.img.setAttribute('src',src);
}
if(faceQ.length)faceT=raf(pumpFaces);
}
function statTile(value,lbl,sub,cls){
return h('div','pui-stat '+(cls||''),null,[
h('b','pui-stat-v num',{text:value}),h('span','pui-stat-l',{text:lbl}),sub?h('span','pui-stat-s num',{text:sub}):null
]);
}
function empty(text,ic){return h('div','pui-empty',null,[icon(ic||'info'),h('p',null,{text:text})]);}


function table(cols,rows,opts){
opts=opts||{};
var thead=h('thead',null,null,h('tr',null,null,cols.map(function(c,i){
return h('th',(i===0?'is-first ':'')+(c.cls||''),{scope:'col',title:c.title||null,text:c.t});
})));
var tbody=h('tbody');
rows.forEach(function(r){
var tr=h('tr',(opts.hi&&opts.hi(r)?'is-you ':'')+(opts.total&&opts.total(r)?'is-total ':'')+(r&&r.__cls?r.__cls:''));
cols.forEach(function(c,i){
var v=c.v?c.v(r):r[c.k];
var cell=h(i===0?'th':'td',(i===0?'is-first ':'')+(c.cls||''),i===0?{scope:'row'}:null);
if(v&&v.nodeType)cell.appendChild(v);else cell.textContent=v===null||v===undefined?'\u2014':String(v);
tr.appendChild(cell);
});
tbody.appendChild(tr);
});
var t=h('table','pui-table num'+(opts.compact?' is-compact':''),null,[thead,tbody]);
return h('div','pui-tablewrap'+(opts.tall?' is-tall':''),{'data-scroll':'tbl-'+(opts.key||'t'),tabindex:'0',role:'region','aria-label':opts.label||null},t);
}


function niceStep(max,ticks){
var raw=Math.max(1,max)/ticks,mag=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)),f=raw/mag;
return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*mag;
}
function axis(max,ticks){
var step=niceStep(max,ticks);
if(step<1)step=1;
step=Math.ceil(step);
var top=Math.max(step,Math.ceil(max/step)*step),list=[];
for(var v=0;v<=top+1e-9;v+=step)list.push(v);
return{top:top,ticks:list};
}
var CW=300,CH=150,ML=30,MR=8,MT=16,MB=22;
function chartFrame(title,sub,body,cls){
return h('figure','pui-chart '+(cls||''),null,[
h('figcaption','pui-chart-cap',null,[h('span','pui-chart-t',{text:title}),sub?h('span','pui-chart-s num',{text:sub}):null]),
body
]);
}
function gridSvg(ax){
var s='',ph=CH-MT-MB;
ax.ticks.forEach(function(v){
var y=MT+ph-(v/ax.top)*ph;
s+='<line x1="'+ML+'" x2="'+(CW-MR)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="pui-cg'+(v===0?' is-zero':'')+'"/>';
s+='<text x="'+(ML-5)+'" y="'+(y+3.5).toFixed(1)+'" text-anchor="end" class="pui-cl">'+fmtInt(v)+'</text>';
});
return s;
}

function barChart(title,items,opts){
opts=opts||{};
if(!items.length)return chartFrame(title,null,empty(opts.none||'Nothing to plot yet.','stats'),'is-empty');
var max=0;items.forEach(function(it){max=Math.max(max,num(it.value));});
var ax=axis(max||1,4),pw=CW-ML-MR,ph=CH-MT-MB;
var slot=pw/items.length,bw=Math.min(30,slot*0.64);
var s=gridSvg(ax);
items.forEach(function(it,i){
var v=num(it.value),bh=ax.top?(v/ax.top)*ph:0;
var x=ML+slot*i+(slot-bw)/2,y=MT+ph-bh;
s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(bh,v>0?1.5:0).toFixed(1)+'" rx="2" class="pui-cb '+(opts.cls||'')+(it.hi?' is-hi':'')+'"/>';
s+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(y-4).toFixed(1)+'" text-anchor="middle" class="pui-cv">'+fmtInt(v)+'</text>';
s+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(CH-7)+'" text-anchor="middle" class="pui-cx">'+esc(it.label)+'</text>';
});
var svgEl=h('div','pui-chart-svg',{html:'<svg viewBox="0 0 '+CW+' '+CH+'" role="img" aria-label="'+esc(title+': '+items.map(function(it){return it.label+' '+it.value;}).join(', '))+'">'+s+'</svg>'});
return chartFrame(title,opts.sub,svgEl,opts.frameCls);
}

function lineChart(title,pts,opts){
opts=opts||{};
if(!pts.length)return chartFrame(title,null,empty(opts.none||'No innings yet.','stats'),'is-empty');
var max=0;pts.forEach(function(p){max=Math.max(max,num(p.value));});
if(isNum(opts.avg))max=Math.max(max,opts.avg);
var ax=axis(max||1,4),pw=CW-ML-MR,ph=CH-MT-MB;
var n=pts.length,step=n>1?(pw-16)/(n-1):0,x0=ML+(n>1?8:pw/2);
var s=gridSvg(ax),path='';
var X=function(i){return x0+step*i;},Y=function(v){return MT+ph-(num(v)/ax.top)*ph;};

var maxCh=Math.max(3,Math.floor((n>1?step:pw)/4.6));
var xLabel=function(p,i){var t=String(p.label||(i+1));return t.length>maxCh?t.slice(0,Math.max(2,maxCh-1))+'.':t;};
if(isNum(opts.avg)&&opts.avg>0){
var ya=Y(opts.avg);
s+='<line x1="'+ML+'" x2="'+(CW-MR)+'" y1="'+ya.toFixed(1)+'" y2="'+ya.toFixed(1)+'" class="pui-cavg"/>';
s+='<text x="'+(CW-MR-2)+'" y="'+(ya-4).toFixed(1)+'" text-anchor="end" class="pui-cavg-t">AVG '+fmtDec(opts.avg,1)+'</text>';
}
pts.forEach(function(p,i){path+=(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.value).toFixed(1);});
s+='<path d="'+path+' L'+X(n-1).toFixed(1)+' '+(MT+ph)+' L'+X(0).toFixed(1)+' '+(MT+ph)+'Z" class="pui-carea"/>';
s+='<path d="'+path+'" class="pui-cline"/>';
pts.forEach(function(p,i){
var x=X(i),y=Y(p.value);
s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="3.6" class="pui-cdot'+(p.notOut?' is-no':'')+(num(p.value)>=50?' is-big':'')+'"/>';
s+='<text x="'+x.toFixed(1)+'" y="'+(y-7).toFixed(1)+'" text-anchor="middle" class="pui-cv">'+fmtInt(p.value)+(p.notOut?'*':'')+'</text>';
s+='<text x="'+x.toFixed(1)+'" y="'+(CH-7)+'" text-anchor="middle" class="pui-cx">'+esc(xLabel(p,i))+'</text>';
});
var svgEl=h('div','pui-chart-svg',{html:'<svg viewBox="0 0 '+CW+' '+CH+'" role="img" aria-label="'+esc(title+': '+pts.map(function(p){return p.value+(p.notOut?' not out':'');}).join(', '))+'">'+s+'</svg>'});
return chartFrame(title,opts.sub,svgEl,opts.frameCls);
}


function topBar(title,left,right,opts){
opts=opts||{};
return h('div','pui-bar',null,[
left||null,

h('h2','pui-bar-title',{style:{'--n':String(Math.max(4,str(title).length))}},h('span','pui-bar-slab',null,[h('span','pui-bar-tag',{text:opts.tag||'PRO'}),h('span','pui-bar-t',{text:title})])),
right?h('div','pui-bar-right',null,right):null
]);
}
function panelScreen(o){
var head=h('div','panel-head pui-head'+(str(o.title).length>12?' is-long':''),null,[
o.noBack?null:btn('btn-icon panel-back',icon('back'),function(){goBack();},{label:'Back',back:true}),

h('h2','panel-title',{style:{'--n':String(Math.max(6,str(o.title).length))}},h('span','pui-head-t',{text:o.title})),
o.right?h('div','pui-head-right',null,o.right):null
]);
var body=h('div','panel-body pui-body '+(o.bodyCls||''),{'data-scroll':o.scrollKey||'body'},o.body);
var sub=o.sub?h('div','pui-sub '+(o.subCls||''),null,o.sub):null;


var tabsOnly= !!(sub&&sub.children.length===1&&sub.firstElementChild.getAttribute('role')==='tablist');
if(tabsOnly)sub.classList.add('is-tabs');
var panel=h('div','panel pui-panel '+(o.cls||'')+(tabsOnly?' has-tabs':'')+(o.foot?' has-foot':''),null,[head,sub,body,
o.foot?h('div','panel-foot pui-foot '+(o.footCls||''),null,o.foot):null]);
return h('div','pui-scrim-screen',null,panel);
}
function pill(content,cls){return h('span','pui-pill '+(cls||''),null,content);}


function player(d){return(d&&d.player)||S.player||{};}
function offersOf(p,d){return arr((d&&d.offers)||(p&&(p.offers||p.pendingOffers)));}
function newsOf(p,d){return arr((d&&d.news)||(p&&(p.news||p.inbox)));}
function awardsOf(p,d){return arr((d&&d.awards)||(p&&p.awards));}
function unreadNews(p,d){return newsOf(p,d).filter(function(n){return n&& !n.read;}).length;}




function newsBadge(p,d,unread){
var played=num(p&&p.stats&&p.stats.matches,99);
if(!unread)return unread;
if(played<=1)return newsOf(p,d).filter(function(n){return n&& !n.read&&n.card;}).length;




if(TC.Pro&&typeof TC.Pro.newsForYou==='function'&&p&&Array.isArray(p.news)&&(!d|| !d.news))return TC.Pro.newsForYou(p);
var needs=TC.Pro&&typeof TC.Pro.newsNeeds==='function'?TC.Pro.newsNeeds:null;
return needs?newsOf(p,d).filter(function(n){return n&& !n.read&&needs(n);}).length:unread;
}



function newsLine(p,d,unread){
var played=num(p&&p.stats&&p.stats.matches,99),list=newsOf(p,d);
if(played<=1)return unread?[h('b','num',{text:String(unread)}),' UNREAD']:list.length?'ALL READ':'NOTHING YET';
var n=unread?newsBadge(p,d,unread):0;
return n?[h('b','num',{text:String(n)}),' FOR YOU']:list.length?(unread?'NOTHING FOR YOU':'ALL READ'):'NOTHING YET';
}



function inboxCount(p,d,unread){
var played=num(p&&p.stats&&p.stats.matches,99);
if(!unread)return{n:0,word:''};
return played<=1?{n:unread,word:'UNREAD'}:{n:newsBadge(p,d,unread),word:'FOR YOU'};
}
function inboxPill(c){
return c&&c.n?pill([h('b','num',{text:String(c.n)}),h('small',null,{text:' '+c.word})],'pui-pts is-live'):null;
}
PUI._inboxCount=inboxCount;
function pointsOf(p,d){return Math.max(0,Math.floor(num(d&&d.points,num(p&&(p.skillPoints!==undefined?p.skillPoints:p.points),0))));}
function rankingsOf(p,d){return(d&&d.rankings)||(p&&(p.rankings||p.ranking||p.rank))||{};}
function rankNum(r){return isNum(r)?r:r&&typeof r==='object'?pickNum(r,['rank','position','pos'],null):null;}
function nextOf(p,d){
if(d&&d.next!==undefined)return d.next;
var v=proFn('nextEvent',[p]);
return v===undefined?null:v;
}
function compName(c){
if(c&&typeof c==='object')return str(c.name||c.short||c.id);
var C=PD().COMPETITIONS;
if(typeof c==='string'&&C&&C[c]&&C[c].name)return str(C[c].name);
return str(c);
}
function venueName(v){return v&&typeof v==='object'?str(v.name||v.id):str(v);}
function stageText(st){
if(st&&typeof st==='object')return upper(st.label||st.name||(st.round?'ROUND '+st.round+(st.of?' OF '+st.of:''):''));
return upper(st);
}
function hasPlayer(team){return!!(team&&arr(team.players).some(function(pl){return pl&&pl.isPlayer;}));}

function eventView(ev,p,d){
if(!ev)return null;
var mc=ev.matchConfig||{};
var you=ev.team||null,opp=ev.opponent||null;
if(!you&&mc.teamA&&mc.teamB){var aIsYou=hasPlayer(mc.teamA)|| !hasPlayer(mc.teamB);you=aIsYou?mc.teamA:mc.teamB;if(!opp)opp=aIsYou?mc.teamB:mc.teamA;}
if(!you)you=currentTeam(p,d);
var role=p&&p.role;
var bowls=role&&role!=='batter';
var fmt=upper(ev.format||mc.format||'');
var quota={T10:2,T20:4,T20I:4,ODI:10}[fmt]||4;
var test=fmt==='TEST',days=pickNum(ev,['days'],pickNum(mc,['days'],5));
return{
level:ev.level||mc.level||tierOf(p,d),competition:compName(ev.competition)||'Friendly',
stage:stageText(ev.stage),ko: !!ev.knockout,format:fmt||'T20',you:you,opp:opp,venue:venueName(ev.venue||mc.venue),

test:test,days:test?days:null,oversASide:pickNum(mc,['overs'],pickNum(PD().FORMATS&&PD().FORMATS[fmt],['overs'],null)),
fmtLabel:test?upper(ev.formatLabel||(ev.level==='international'?'Test':'First-class'))+' · '+days+' DAYS':upper(ev.formatLabel||fmt||'T20'),
position:pickNum(ev,['battingPosition','position'],pickNum(mc,['playerPosition'],null)),
overs:test?null:pickNum(ev,['bowlingQuota','bowlingOvers','overs','quota'],pickNum(mc,['playerQuota','playerOvers'],bowls?quota:null)),bowls:bowls,
spells:test&&bowls,

spell: !test&&bowls&&ev.spell&&typeof ev.spell==='object'?ev.spell:null,

host:ev.host||(you&&you.host&&you.host.code)||null,



hostTag:(ev.level||mc.level)==='franchise'&&typeof ev.home==='boolean'?(ev.home?'HOME':'AWAY'):null,
note:str(ev.note||ev.blurb),home:ev.home,

special:ev.special||mc.special||null,

when:ev.when&&typeof ev.when==='object'?ev.when:null
};
}


function whenPill(w,cls,noDay){
if(!w|| !w.label)return null;
var bits=[w.label];
if(w.start)bits.push(w.start);


if(w.word&& !(noDay&&w.kind==='day'))bits.push(w.word);
if(w.ball==='pink')bits.push('PINK BALL');
return pill([icon('clock'),h('span',null,{text:bits.join(' · ')})],'pui-pill--when'+(w.kind&&w.kind!=='day'?' is-lights':'')+(cls?' '+cls:''));
}





var WHY_SAID={opening:1,tplopen:1};
function whyOf(s){return s&&s.why&& !WHY_SAID[s.id]?str(s.why):'';}


function awayLine(s){
var n=s&&isNum(s.away)?s.away: -1,w=s&&isNum(s.weeks)?s.weeks:0;
return n>0?n+' '+plural(n,'MATCH','MATCHES')+' AWAY':w>0?'IN '+w+' '+plural(w,'WEEK'):'';
}
function calStrip(s,here,hub){
if(!s)return null;
var why=hub&& !here?awayLine(s):whyOf(s);



if(hub&& !here&&s.kicker)why=upper(s.kicker)+(why?'\u00a0· '+why:'');
return h('div','pui-cal pui-cal--'+(s.tone||'lime')+(here?' is-here':''),{role:'note','aria-label':(here?'':'Later: ')+(s.kicker&& !here?s.kicker+', ':'')+s.name+', '+s.date},[
icon('calendar','pui-cal-ic'),
h('span','pui-cal-main',null,[h('span','pui-cal-t',null,[here?null:h('small',null,{text:'LATER: '}),h('b',null,{text:s.name})]),
why?h('span','pui-cal-why'+(hub&& !here?' num':''),{text:why}):null]),
h('span','pui-cal-d num',{text:s.date})]);
}

function lgOpenMark(id){
var LW=TC.LeagueWorld,WU=TC.ProWorldUI,T=null;
try{T=LW&&typeof LW.trophy==='function'?LW.trophy(id):null;}catch(e){T=null;}
if(!T|| !WU||typeof WU.trophySvg!=='function')return null;
try{return h('span','pui-spc-cup',{html:WU.trophySvg(T.shape,'gold'),title:T.name||''});}catch(e2){return null;}
}

function specialCard(s){
if(!s|| !s.name)return null;


var th=null;
try{th=TC.ProCal&&typeof TC.ProCal.themeOf==='function'?TC.ProCal.themeOf(s):null;}catch(e){th=null;}
var mark=th&&th.flag?flag(th.flag,'pui-spc-flag'):icon(th&&(th.kind==='pink'||th.kind==='red')?'ribbon':'calendar');


var lgM=s.id==='lgopen'&&s.lg?lgOpenMark(s.lg):null;
if(lgM){
return h('div','pui-spc pui-spc--'+(s.tone||'lime')+' pui-spc--day pui-spc--lg',
{role:'note','aria-label':(s.kicker?s.kicker+': ':'')+s.name+', '+s.date,'data-fid':'spc-lgopen',style:th?{'--cal-acc':th.accent,'--spc-deep':th.deep}:null},[
h('span','pui-spc-ic pui-spc-lgmark',null,lgM),
h('span','pui-spc-txt',null,[s.kicker?h('small','pui-spc-k',{text:upper(s.kicker)}):null,
h('b',null,{text:upper(s.name)+(s.date?' · '+String(s.date).replace(/ /g,'\u00a0'):'')})])]);
}
return h('div','pui-spc pui-spc--'+(s.tone||'lime')+(th?' pui-spc--day pui-spc--'+th.kind:''),
{role:'note','aria-label':s.name+', '+s.date,style:th?{'--cal-acc':th.accent,'--spc-deep':th.deep}:null},[
h('span','pui-spc-ic'+(th&&th.flag?' has-flag':''),null,mark),


h('span','pui-spc-txt',null,[h('b',null,{text:upper(s.name)+(s.date?' · '+String(s.date).replace(/ /g,' '):'')}),
whyOf(s)?h('span','pui-spc-why',{text:whyOf(s)}):null])]);
}

function calInfo(p){var v=proFn('calendarInfo',[p]);return v&&typeof v==='object'?v:null;}


function seasonNote(p){
var n=null;
try{n=p&&TC.ProSeason?TC.ProSeason.note(p):null;}catch(e){warn('season note',e);n=null;}
return n?h('div','pui-callout pui-seasonnote',{'data-fid':'season-note',role:'note'},[icon('calendar'),h('span',null,{text:n.text})]):null;
}

function noBat(d){
try{return d&&d.fm&&TC.FirstBall?TC.FirstBall.noBat(d.fm):null;}catch(e){warn('did not bat',e);return null;}
}

function seasonLine(p){
var t=null;
try{t=p&&TC.ProSeason?TC.ProSeason.line(p):null;}catch(e){warn('season line',e);t=null;}
return t?h('p','pui-next-note pui-next-season',{'data-fid':'season-line'},t.map(function(x,i){return h('span',null,{text:(i?' ':'')+x});})):null;
}


function calTileSub(info,no){
var nx=info&&info.next;
if(nx&&nx.weeks<=10)return[h('b',null,{text:nx.date}),' · ',h('span',null,{text:upper(nx.short||nx.name)})];
if(!no)return'THIS SEASON';
var played=h('span','num',{text:'MATCH '+no});
return info&&info.now&&info.now.mon?[h('b',null,{text:info.now.mon}),' · ',played]:played;
}


function vsName(t){
var n=upper(t),wl=4,ws=n.split(' '),l2=n.length;
ws.forEach(function(w){if(w.length>wl)wl=w.length;});


for(var i=1;i<ws.length;i++)l2=Math.min(l2,Math.max(ws.slice(0,i).join(' ').length,ws.slice(i).join(' ').length));
return h('span','pui-vs-name',{text:n,style:{'--wl':String(wl),'--l2':String(Math.max(wl,l2))}});
}
function vsBlock(you,opp,cls,level){
var bc='pui-vs-badge'+(/\bpui-vs--big\b/.test(cls||'')?' pui-vs-badge--big':'');
return h('div','pui-vs '+(cls||''),null,[
h('div','pui-vs-side is-you',null,[crest(you,bc,level),vsName(teamName(you)||'Your XI')]),
h('span','pui-vs-v',{text:'V'}),
h('div','pui-vs-side',null,[crest(opp,bc,level,you),vsName(teamName(opp)||'TBC')])
]);
}


function hostPill(host,city,tag){
var code=host&&typeof host==='object'?host.code:host,n=nationOf(code);
var c=city||(host&&typeof host==='object'?host.city:null);

return pill([flag(n,'pui-pill-flag'),h('span',null,[h('span',null,{text:(tag?tag+' · ':'IN ')+upper(n.name)}),c?' · '+upper(c):null])],'pui-pill--host');
}
function youChips(v){
var out=[];


if(v.position)out.push(pill([icon('bat'),h('span',null,{text:(v.position>2?'BATTING ':'')+batSlot(v.position)})],'is-you'));
if(v.bowls&&v.overs&& !(v.spell&&v.spellLine))out.push(pill([icon('ball'),h('span',null,{text:v.spell?(str(v.spell.overs)==='0'?'':'YOUR ')+spellOvers(v.spell.overs):'UP TO '+v.overs+' '+plural(v.overs,'OVER')})],'is-you'));
if(v.spells)out.push(pill([icon('ball'),h('span',null,{text:'BOWLS IN SPELLS'})],'is-you'));


if(v.fieldAt){
var fa=upper(v.fieldAt),fs=fa.split(' · ')[0];
out.push(fitShort(pill([icon('glove'),keepsWicket(fa)?null:h('small',null,{text:'FIELD '}),h('span','pui-fit-full',{text:fa}),fs!==fa?h('span','pui-fit-short',{text:fs}):null],
'is-you pui-pill--field'),'is-short'));
}
return out;
}



function fitShort(el,cls){
if(!el|| !el.querySelector('.pui-fit-short'))return el;
var w= -1;
var fit=function(){
if(!el.isConnected|| !el.clientWidth||el.clientWidth===w)return;
w=el.clientWidth;
el.classList.remove(cls);

var full=el.querySelector('.pui-fit-full'),rg=full?document.createRange():null;
if(rg)rg.selectNodeContents(full);
if(el.scrollWidth>el.clientWidth||(rg&&rg.getBoundingClientRect().width>full.getBoundingClientRect().width+0.05))el.classList.add(cls);
};
try{if(typeof ResizeObserver==='function')new ResizeObserver(function(){raf(fit);}).observe(el);}catch(e){}
raf(fit);
return el;
}







var SPELL_ROLE={opens:['OPENS THE BOWLING','NEW BALL'],'first change':['FIRST CHANGE','FIRST CHANGE'],
middle:['MIDDLE OVERS','MIDDLE OVERS'],death:['AT THE DEATH','DEATH']};
function spellOvers(o){o=str(o);return o==='1'?'1 OVER':o==='0'?'NONE PLANNED':o+' OVERS';}



function impactJob(ev,fm){
var R=TC.ImpactRule,imp=fm&&fm.impact,W=R&&R.WORDS;
if(!W)return null;
var sub=imp&&imp.meSub&& !(imp.used&&imp.used[imp.meSub.side])?imp.meSub:null;
var me= !imp&&ev&&ev.matchConfig&&ev.matchConfig.impact&&ev.matchConfig.impact.me?ev.matchConfig.impact.me:null;
var t=sub?(sub.role==='bat'?W.jobBat:W.jobBowl):me?(me.role==='bat'?W.meDayBat:W.meDayBowl):'';
return t?h('p','pui-spell pui-job-imp',{'data-fid':'job-impact',text:t}):null;
}
function spellLine(sp){
if(!sp||typeof sp!=='object'|| !str(sp.overs))return null;

var r=SPELL_ROLE[sp.role]||null,ov=spellOvers(sp.overs),more= !r&& !!sp.more;
var whole=r?r[0]+' · '+ov:ov+(more?' · MORE IF YOU BOWL WELL':''),brief=r?r[1]+' · '+ov:ov+(more?' · MORE ON MERIT':'');
var el=h('p','pui-spell',{'aria-label':'Your spell: '+whole.toLowerCase().replace(/ · /g,', ')},[
icon('ball'),
h('span','pui-spell-full',{'aria-hidden':'true'},[h('small',null,{text:'YOUR SPELL: '}),h('b',null,{text:whole})]),
h('span','pui-spell-short',{'aria-hidden':'true'},[h('b',null,{text:brief})])
]);
var w= -1;
var fit=function(){
if(!el.isConnected|| !el.clientWidth||el.clientWidth===w)return;
w=el.clientWidth;
el.classList.remove('is-mid','is-short','is-wrap');
['is-mid','is-short','is-wrap'].some(function(c){if(el.scrollWidth<=el.clientWidth)return true;el.classList.add(c);return false;});
};
try{if(typeof ResizeObserver==='function')new ResizeObserver(function(){raf(fit);}).observe(el);}catch(e){}
raf(fit);
return el;
}


var FIRST=['Doug','Kev','Barry','Trevor','Gavin','Lance','Neville','Colin','Dale','Wayne','Ricky','Graeme','Morne','Deon','Keegan','Hendrik','Sipho','Ravi','Callum','Tariq'];
var LAST=['Tomkins','Pettigrew','Van Wyk','Doonan','Kettleborough','Fairweather','Snell','Crumb','Botha','Mahlangu','Pillay','Okafor','McAlister','Gubbins','Stroebel','Naidoo','Visagie','Plumridge'];
var FIRST_F=['Sharon','Brenda','Trudy','Denise','Pam','Linda','Gail','Doreen','Bev','Maureen','Janet','Sandra','Carol','Glenda'];


function nameMax(){return TC.CareerData&&TC.CareerData.CREATOR&&TC.CareerData.CREATOR.nameMax>0?TC.CareerData.CREATOR.nameMax:16;}


function randomName(nationCode,g,keep){
for(var i=0;i<12;i++){var nm=rollName(nationCode,g,keep);if(nm&&nm.length<=nameMax())return nm;}
var f=(g==='f'?FIRST_F:FIRST).filter(function(x){return x.length<=6;});
var l=(g==='f'&&PD().SURNAMES_W?PD().SURNAMES_W:LAST).filter(function(x){return x.length<=8;});
return f[Math.floor(Math.random()*f.length)]+' '+(keep||l[Math.floor(Math.random()*l.length)]);
}
function rollName(nationCode,g,keep){
var N=PD().NAMES,r=Math.random,f=g==='f'?FIRST_F:FIRST,l=LAST;
if(N&& !Array.isArray(N)&& !Array.isArray(N.first)){
var nat=nationOf(nationCode),pool=(nat&&N[nat.names])||N.suburban||null;
if(pool&&Array.isArray(pool.first)&&Array.isArray(pool.last)&&pool.first.length&&pool.last.length)N=pool;
}

if(g==='f'&&N&&Array.isArray(N.last)&&typeof PD().womensPool==='function')N=PD().womensPool(N);

if(keep&&N&&Array.isArray(N.last)&&N.last.indexOf(keep)<0)keep=null;
if(N&&Array.isArray(N.first)&&Array.isArray(N.last)&&N.first.length&&N.last.length){f=g==='f'&&Array.isArray(N.firstF)&&N.firstF.length?N.firstF:N.first;l=N.last;}
else if(Array.isArray(N)&&N.length&&typeof N[0]==='string'&&N[0].indexOf(' ')>0)return N[Math.floor(r()*N.length)];

var last=keep||l[Math.floor(r()*l.length)];
if(g==='f'&&N&&N.firstF&&typeof PD().firstForF==='function')return PD().firstForF(N,last,r)+' '+last;
if(g!=='f'&&N&&N.comm&&typeof PD().firstFor==='function')return PD().firstFor(N,last,r)+' '+last;
var first=f[Math.floor(r()*f.length)];
return(typeof PD().fixFirst==='function'?PD().fixFirst(f,first,last):first)+' '+last;
}
function cleanName(v){return str(v).replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').slice(0,nameMax());}



function nationOrder(){
var list=nations().slice().sort(function(a,b){return str(a.name).localeCompare(str(b.name));});
return list.map(function(n){return n.code;});
}




var DIFF_ITEMS=TC.Diff.items();
var DIFF_NOTE={rookie:TC.Diff.sub('rookie'),easy:TC.Diff.sub('easy'),normal:TC.Diff.sub('normal'),hard:TC.Diff.sub('hard')};

function challengeOf(dr,role){
var X=TC.ProChallenge,ch=X&&typeof dr.challenge==='string'&& !dr.custom&& !dr.cheat?X.get(dr.challenge):null;
return ch&&X.canStart()&&X.roleOk(ch,role)?ch.id:null;
}

function phoneRow(){try{return!!(window.matchMedia&&window.matchMedia('(max-width: 599px), (max-height: 599px)').matches);}catch(e){return false;}}

var COUNT_NEAR=3;
function natFirst(order,code){
var list=arr(order);
return list.indexOf(code)<0?list.slice():[code].concat(list.filter(function(c){return c!==code;}));
}

function regionNation(def){try{return TC.Region&&typeof TC.Region.nationOr==='function'?TC.Region.nationOr(def):def;}catch(e){return def;}}
function normDraft(dr){
dr=dr||{};
var order=nationOrder();


var rn=TC.Region&&typeof TC.Region.nation==='function'?TC.Region.nation():null;
var nat=nationOf(dr.nation||(rn&&order.indexOf(rn)>=0?rn:null)||order[Math.floor(Math.random()*order.length)]||(nations()[0]&&nations()[0].code));
var role=roleMeta(dr.role||'allrounder_pace').id;
var styles=roleStyles(role),style=styles.indexOf(dr.style)>=0?dr.style:styles[0];
var g=dr.g==='f'||dr.g==='m'?dr.g:'m';
if(!TC.WOMEN_CAREERS)g='m';
return{name:cleanName(dr.name)||randomName(nat.code,g),nameAuto:dr.nameAuto!==false,g:g,nation:nat.code,role:role,style:style,appearance:dr.appearance||null,
bat:dr.bat==='L'?'L':'R',arm:dr.arm==='L'?'L':'R',order:order,
difficulty:DIFF_NOTE[dr.difficulty]?dr.difficulty:(TC.Diff?TC.Diff.DEFAULT:'easy'),
batOrder:dr.batOrder==='middle'||(dr.batOrder==='lower'&&role!=='keeper')?dr.batOrder:role==='keeper'&&dr.batOrder==='lower'?'middle':'top',

custom: !!dr.custom&& !!(TC.ProCustom&&TC.ProCustom.canStart()),cstart:dr.cstart||null,
cheat: !!dr.cheat&& !dr.custom&& !!(TC.Cheat&&TC.Cheat.gate().ok),
challenge:challengeOf(dr,role),
born:dr.born&&nationOf(dr.born).code===dr.born&&dr.born!==nat.code?dr.born:null};
}




var LEFT_STYLE={
fast:{name:'LEFT-ARM FAST',line:'Slants it across the right-hander at pace. Awkward for everyone.'},
medium:{name:'LEFT-ARM MEDIUM',line:'Swings it back into the right-hander. Mildly exotic.'},
offspin:{name:'LEFT-ARM ORTHODOX',line:'Finger spin from the left arm: turns away from the right-hander.'},
legspin:{name:'LEFT-ARM WRIST SPIN',line:'Turns into the right-hander. Rare, and baffling when it lands.'}
};
function styleName(id,arm){return arm==='L'&&LEFT_STYLE[id]?LEFT_STYLE[id].name:styleMeta(id).name;}


function moreLine(dr){
var out=[],O=TC.Legend&&TC.Legend.ORDERS;
if((dr.role==='batter'||dr.role==='keeper')&&O&&O[dr.batOrder])out.push(O[dr.batOrder].name);
if(dr.role==='batter')out.push('BOWLS PART-TIME');
else if(dr.role!=='keeper')out.push(dr.arm==='L'?styleName(dr.style,'L'):'RIGHT-ARM '+styleMeta(dr.style).name);
if(TC.Diff&&typeof TC.Diff.name==='function')out.push(upper(TC.Diff.name(dr.difficulty)));
if(dr.born&&dr.born!==dr.nation)out.push('BORN IN '+upper(nationOf(dr.born).name));
return out;
}
function styleLine(id,arm){return arm==='L'&&LEFT_STYLE[id]?LEFT_STYLE[id].line:styleMeta(id).line;}
BUILDERS.setup=function(d){
if(!d.__draft)d.__draft=normDraft(d.draft);
var dr=d.__draft;
var summary=h('div','panel-summary pui-setup-sum');




var moreSum=h('span','pui-moreyou-sum');
function paintMoreSum(){
var parts=moreLine(dr);
moreSum.innerHTML='';
parts.forEach(function(t,i){if(i)moreSum.appendChild(h('i','pui-moreyou-dot',{text:'·','aria-hidden':'true'}));moreSum.appendChild(h('span',null,{text:t}));});
}
function paintSummary(){





var rw={batter:'batter',keeper:'wicketkeeper',pace:'pace bowler',spin:'spin bowler',allrounder_pace:'pace-\u2060bowling all-\u2060rounder',
allrounder_spin:'spin-\u2060bowling all-\u2060rounder'}[roleMeta(dr.role).id]||'cricketer';
var nn=String(nationOf(dr.nation).name),the= /^(west indies|netherlands|usa|uae|united )/i.test(nn)?'the ':'';
var who=str(dr.name).trim()||'Your player',nb=nn.replace(/ /g,'\u00a0');
var full=who+', a '+(dr.bat==='L'?'left':'right')+'-\u2060handed '+rw+' from '+the+nb+'.';


var rs={batter:'batter',keeper:'wicketkeeper',pace:'pace bowler',spin:'spin bowler',allrounder_pace:'pace all-\u2060rounder',
allrounder_spin:'spin all-\u2060rounder'}[roleMeta(dr.role).id]||'cricketer';
summary.__fits=[full,who+', a '+rs+' from '+the+nb+'.',who+', a '+rs+'.',who+'.'];
setText(summary,full);
fitSummary();
}

function fitSummary(tries){
raf(function(){
if(!summary.__fits)return;
if(!summary.isConnected){if((tries|0)<20)fitSummary((tries|0)+1);return;}
var up=false,c=summary.__fits;
try{up=window.matchMedia('(orientation: portrait)').matches;}catch(e){up=false;}
toggle(summary,'is-one',up);
if(!up){setText(summary,c[0]);return;}

for(var i=0;i<c.length;i++){setText(summary,c[i]);if(summary.scrollWidth<=summary.clientWidth)return;}
toggle(summary,'is-one',false);
});
}
window.addEventListener('resize',function onTurn(){
if(!document.body.contains(summary)&&summary.__seen){window.removeEventListener('resize',onTurn);return;}
if(summary.isConnected)summary.__seen=true;
fitSummary(20);
});


var input=h('input','pui-input',{type:'text',value:dr.name,maxlength:String(nameMax()),autocomplete:'off',autocapitalize:'words',spellcheck:'false','aria-label':'Player name, up to '+nameMax()+' characters',enterkeyhint:'done','data-fid':'name'});

var nameCount=h('span','pui-label-note num pui-namecount');


function paintCount(){var n=String(input.value||'').length,mx=nameMax();setText(nameCount,n+' / '+mx+' CHARACTERS');toggle(nameCount,'is-full',n>=mx);nameCount.hidden=n<mx-COUNT_NEAR;}
paintCount();
input.addEventListener('input',function(){dr.name=cleanName(input.value);dr.nameAuto=false;paintSummary();syncGo();paintCount();});
input.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter')input.blur();});
input.addEventListener('blur',function(){dr.name=cleanName(input.value).trim();input.value=dr.name;paintSummary();syncGo();paintCount();typing(false);});



function keepInView(){
if(!document.body.contains(input)){window.removeEventListener('resize',keepInView);return;}
if(document.activeElement===input){try{input.scrollIntoView({block:'center'});}catch(e){}}
}
function typing(on){
var pn=input.closest?input.closest('.pui-panel'):null;
if(pn)toggle(pn,'is-typing',on);
if(on){window.addEventListener('resize',keepInView);setTimeout(keepInView,350);}else window.removeEventListener('resize',keepInView);
}
input.addEventListener('focus',function(){typing(true);});
var nameRow=h('div','pui-namerow',null,[input,iconBtn('dice','Random name',function(){dr.name=randomName(dr.nation,dr.g);dr.nameAuto=true;input.value=dr.name;paintSummary();syncGo();paintCount();},'pui-dice')]);





var genderBox=h('div','pui-gender');
function paintGender(){
genderBox.innerHTML='';
append(genderBox,[segmented([{id:'m',label:'MAN'},{id:'f',label:'WOMAN'}],dr.g,function(v){
dr.g=v;
if(dr.nameAuto){
var parts=str(dr.name).trim().split(/\s+/),last=parts.length>1?parts.slice(1).join(' '):null;
dr.name=randomName(dr.nation,v,last);
input.value=dr.name;
}
toggle(genderBox,'is-ask',false);
paintGender();paintSummary();syncGo();
},'Man or woman','pui-handseg pui-genderseg'),dr.askG&& !dr.g?h('p','sec-note pui-gender-ask',{text:'Pick one first.',role:'status'}):null]);
}





var natBtns=[];



var natRow=phoneRow()?natFirst(dr.order,dr.nation):dr.order;
var natGrid=h('div','pui-nats pui-nats--setup',{role:'radiogroup','aria-label':'Nation','data-scroll':'setup-nats'},natRow.map(nationOf).map(function(n){
var on=n.code===dr.nation;
var b=tap('pui-nat'+(on?' is-on':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'nat-'+n.code,'aria-label':n.name},[
flag(n),h('span','pui-nat-t',null,[h('b',null,{text:upper(n.code)}),h('span',null,{text:upper(n.name)})])
],function(){
dr.nation=n.code;
natBtns.forEach(function(x){var o=x.__code===n.code;toggle(x,'is-on',o);x.setAttribute('aria-checked',o?'true':'false');});


if(dr.nameAuto){dr.name=randomName(n.code,dr.g);input.value=dr.name;paintCount();syncGo();}
paintSummary();paintBorn();
});
b.__code=n.code;
natBtns.push(b);
return b;
}));



var natMore=tap('pui-nat-more',{'aria-label':'More nations','data-fid':'nat-more'},[icon('next')],function(){
var step=Math.max(104,Math.round(natGrid.clientWidth*0.8));
try{natGrid.scrollBy({left:step,behavior:'smooth'});}catch(e){natGrid.scrollLeft+=step;}
});
var natWrap=h('div','pui-natwrap',null,[natGrid,natMore]);

function natInView(tries){
raf(function(){

if(!natGrid.isConnected){if((tries|0)<20)natInView((tries|0)+1);return;}
if(natGrid.scrollWidth<=natGrid.clientWidth+1)return;
var on=null;
natBtns.forEach(function(x){if(x.__code===dr.nation)on=x;});
if(!on)return;
var l=on.getBoundingClientRect().left-natGrid.getBoundingClientRect().left+natGrid.scrollLeft,w=on.offsetWidth,v=natGrid.clientWidth;
if(l<natGrid.scrollLeft||l+w>natGrid.scrollLeft+v)natGrid.scrollLeft=Math.max(0,l-Math.round((v-w)/2));
});
}


var bornBox=h('div','pui-bornbox');
function paintBorn(){
bornBox.innerHTML='';
if(dr.born===dr.nation)dr.born=null;
var XU=TC.ProXroadsUI,row=XU&&typeof XU.bornRow==='function'?XU.bornRow(dr,function(){paintBorn();}):null;
if(row)bornBox.appendChild(row);
paintMoreSum();
}
paintBorn();


var styleBox=h('div','pui-styles');
function paintStyles(){
styleBox.innerHTML='';
var list=roleStyles(dr.role);
if(list.indexOf(dr.style)<0)dr.style=list[0];
var partTime=dr.role==='batter';

paintMoreSum();
if(dr.role==='keeper'){append(styleBox,[h('p','sec-note pui-style-note',{text:'A keeper never bowls. The gloves stay on all day.'})]);return;}
var chips=h('div','pui-stylechips',{role:'radiogroup','aria-label':'Bowling style'},list.map(function(id){
var m=styleMeta(id),on=id===dr.style;
return tap('pui-stylechip'+(on?' is-on':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'style-'+id},[
icon(m.engine==='spin'?'spin':'ball'),h('span',null,{text:(partTime?'PART-TIME ':'')+styleName(id,dr.arm)})
],function(){dr.style=id;paintStyles();});
}));
append(styleBox,[chips,h('p','sec-note pui-style-note',{text:partTime?'Batters bowl part-time medium. Emergencies only. Tired bowlers count.':styleLine(dr.style,dr.arm)})]);
}


var orderBox=h('div','pui-order');
function paintOrder(){
orderBox.innerHTML='';
paintMoreSum();
var O=TC.Legend&&TC.Legend.ORDERS;
if((dr.role!=='batter'&&dr.role!=='keeper')|| !O)return;

var ids=dr.role==='keeper'?TC.Legend.ORDER_IDS.filter(function(id){return id!=='lower';}):TC.Legend.ORDER_IDS;
if(ids.indexOf(dr.batOrder)<0)dr.batOrder=ids[ids.length-1];
append(orderBox,[label('BATTING ORDER'),segmented(ids.map(function(id){return{id:id,label:O[id].short};}),dr.batOrder,
function(v){dr.batOrder=v;paintOrder();},'Batting order','pui-handseg'),h('p','sec-note pui-style-note',{text:O[dr.batOrder].line})]);
}





var handBox=h('div','pui-hands pui-hands--pair');
function paintHands(){
handBox.innerHTML='';
paintMoreSum();
append(handBox,[
h('div','pui-hand pui-hand--bat',null,[label('BATS'),
segmented([{id:'R',label:'RIGHT'},{id:'L',label:'LEFT'}],dr.bat,function(v){dr.bat=v;paintHands();paintSummary();},'Batting hand','pui-handseg')]),
h('div','pui-hand pui-hand--arm',null,[label('BOWLS'),
segmented([{id:'R',label:'RIGHT'},{id:'L',label:'LEFT'}],dr.arm,function(v){dr.arm=v;paintHands();paintStyles();},'Bowling arm','pui-handseg')])
]);
}




var roleBtns=[];
var roles=h('div','pui-roles pui-rolechips',{role:'radiogroup','aria-label':'Role'},ROLES.map(function(r){
var on=r.id===dr.role,nm=String(r.name).split(' · ');
var b=tap('pui-rolechip pui-rolechip--'+r.id+(on?' is-on':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'role-'+r.id,'aria-label':nm.join(', ')+'. '+r.line},[
h('span','pui-rolechip-ic',null,icon(r.icon)),
h('b','pui-rolechip-t',{text:nm[0]}),
nm[1]?h('small','pui-rolechip-s',{text:nm[1]}):null
],function(){
if(dr.role===r.id)return;
dr.role=r.id;

var X=TC.ProChallenge,xc=X&&dr.challenge?X.get(dr.challenge):null;
if(xc&& !X.roleOk(xc,r.id)){dr.challenge=null;toast({text:X.words(xc,{g:dr.g,nation:dr.nation}).title+' needs another role. Back to THE PATHWAY.'});refresh();return;}
roleBtns.forEach(function(x){var o=x.__id===r.id;toggle(x,'is-on',o);x.setAttribute('aria-checked',o?'true':'false');});
paintStyles();paintSummary();paintOrder();paintRoleNote();
});
b.__id=r.id;
roleBtns.push(b);
return b;
}));
var roleNote=h('div','pui-role-note');
function paintRoleNote(){
var m=roleMeta(dr.role);
var dots=function(n,lbl){
var s=h('span','pui-role-bar',null,[h('small',null,{text:lbl})]);
for(var i=0;i<3;i++)s.appendChild(h('i',i<n?'is-on':''));
return s;
};
roleNote.innerHTML='';
append(roleNote,[h('p','sec-note pui-role-l',{text:m.line||''}),
h('span','pui-role-bars',{'aria-hidden':'true'},[dots(m.bat|0,'BAT'),m.keep?dots(m.keep,'KEEP'):dots(m.bowl|0,'BOWL')])]);
}
paintStyles();paintSummary();paintHands();paintOrder();paintRoleNote();

var go=btn('btn-primary btn-block pui-go',[h('span',null,{text:'NEXT'}),icon('next')],function(){
dr.name=cleanName(input.value).trim();
if(!dr.g&&TC.WOMEN_CAREERS){dr.askG=true;toggle(genderBox,'is-ask',true);paintGender();try{genderBox.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}return;}
if(!dr.name){input.focus();toast({text:'Your player needs a name.'});return;}
act('onSetupDone',[{name:dr.name,g:dr.g,nation:dr.nation,role:dr.role,style:dr.style,appearance:dr.appearance,
bat:dr.bat,arm:dr.arm,order:dr.order,difficulty:dr.difficulty,
batOrder:dr.role==='batter'||dr.role==='keeper'?dr.batOrder:null,
custom:dr.custom,cstart:dr.cstart,cheat:dr.cheat,
challenge:dr.challenge||null,
born:dr.born&&dr.born!==dr.nation?dr.born:null}],function(){});
},{fid:'go'});
go.setAttribute('data-primary','');


var pickMe=btn('btn-secondary pui-pickme',[icon('dice'),h('span',null,{text:'PICK FOR ME'})],function(){
var rr=function(list){return list[Math.floor(Math.random()*list.length)];};
var role=rr(ROLES.map(function(r){return r.id;}));
dr.role=role;dr.bat=Math.random()<0.2?'L':'R';dr.arm=Math.random()<0.2?'L':'R';
dr.style=rr(roleStyles(role));
dr.batOrder=rr(role==='keeper'?['top','middle']:['top','middle','lower']);
if(dr.nameAuto){dr.name=randomName(dr.nation,dr.g);}
var X=TC.ProChallenge,xc=X&&dr.challenge?X.get(dr.challenge):null;
if(xc&& !X.roleOk(xc,role))dr.challenge=null;
refresh();
},{fid:'pickme',label:'Pick for me: a random role, hands and bowling style'});
function syncGo(){toggle(go,'is-disabled',!str(dr.name).trim()||(!dr.g&&TC.WOMEN_CAREERS));}
syncGo();

paintGender();

var diffBox=h('div','pui-diff');

var diffBowl=TC.Diff.bowl?h('span',null):null;


var diffBat=h('span',null);


var diffNew=TC.FirstBall&& !TC.FirstBall.seasonDone()?h('p','sec-note pdiff-new',{role:'status'}):null;
function syncDiffBowl(){
var id=TC.Diff.norm(dr.difficulty,TC.Diff.DEFAULT);
if(diffBowl)diffBowl.textContent=TC.Diff.bowl(id);
diffBat.textContent=TC.Diff.sub(id);
if(diffNew){diffNew.textContent=TC.FirstBall.DIFF[id]||'';diffNew.hidden= !TC.FirstBall.DIFF[id];}
paintMoreSum();
}
function paintDiff(){
diffBox.innerHTML='';

append(diffBox,[TC.Diff.picker({value:dr.difficulty,label:'Difficulty',cls:'dpick--setup',onPick:function(v){dr.difficulty=v;syncDiffBowl();}})||
segmented(DIFF_ITEMS,dr.difficulty,function(v){dr.difficulty=v;paintDiff();},'Difficulty','pui-handseg'),diffNew,
h('p','sec-note pdiff-bowl pdiff-bat',null,[h('b',null,{text:'BATTING'}),diffBat]),
diffBowl?h('p','sec-note pdiff-bowl',null,[h('b',null,{text:'BOWLING'}),diffBowl]):null]);
syncDiffBowl();
}
paintDiff();









var gameHead=h('h3','pui-gamehead',null,[h('b','pui-gamehead-t',{text:'YOUR GAME'}),h('span','pui-gamehead-s',{text:'How you bat and how you bowl.'})]);

var colA=h('div','pui-col pui-col--you',null,[TC.WOMEN_CAREERS?h('div','pui-genderrow',null,[label('MAN OR WOMAN'),genderBox]):null,label('NAME',nameCount),nameRow,
label('NATION',h('span','pui-label-note',{text:nations().length+' NATIONS'})),natWrap]);



if(typeof dr.moreOpen!=='boolean')dr.moreOpen= !phoneRow();
var moreBody=h('div','pui-moreyou-body',{id:'pui-moreyou-body'},[orderBox,label('BOWLING STYLE'),styleBox,label('DIFFICULTY'),diffBox,bornBox]);
var moreHead=tap('pui-moreyou-head',{'aria-controls':'pui-moreyou-body','data-fid':'more-you'},[
h('span','pui-moreyou-t',null,[h('b',null,{text:'MORE ABOUT YOU'}),moreSum]),
h('span','pui-moreyou-chev',{'aria-hidden':'true'},icon('next'))
],function(){dr.moreOpen= !dr.moreOpen;paintMore();});
var moreBox=h('div','pui-moreyou',null,[moreHead,moreBody]);
function paintMore(){toggle(moreBox,'is-open',dr.moreOpen);moreBody.hidden= !dr.moreOpen;moreHead.setAttribute('aria-expanded',dr.moreOpen?'true':'false');}
paintMore();paintMoreSum();
var colB=h('div','pui-col pui-col--game',null,[gameHead,label('ROLE',null,'pui-label--role'),roles,roleNote,handBox,moreBox]);
natInView();
return panelScreen({
title:'NEW PRO',cls:'pui-panel--setup panel--wide',bodyCls:'pui-2col',scrollKey:'setup',
right:h('span','pui-step num',{text:dr.challenge?'STEP 1 OF 2':'STEP 1 OF 3'}),




body:[colA,colB,

TC.ProCustomUI&&TC.ProCustomUI.modeRow?TC.ProCustomUI.modeRow(dr,function(on){dr.custom=on===true;dr.cheat=on==='cheat';dr.challenge=on&&typeof on==='object'?on.challenge||null:null;refresh();}):null],
foot:[summary,h('div','pui-setup-acts',null,[pickMe,go])]
});
};







function schoolCrest(school,cls,size){
var C=TC.Crests,node=null,kit=school&&school.name?school.kit:school;
if(school&&school.name&&C&&typeof C.node==='function'){
try{node=C.node({name:school.name,code:school.code||school.short,kit:school.kit,kind:'sch'},size||C.sizeOf(cls));}catch(e){node=null;}
}
if(node){var ce=h('span','pui-crest '+(cls||''),{'aria-hidden':'true'});ce.appendChild(node);return ce;}
var a=str(kit&&kit.shirt)||'#14264A',b=str(kit&&kit.accent)||'#F4ECD8';
var el=h('span','pui-crest '+(cls||''),{'aria-hidden':'true'});
el.innerHTML='<svg viewBox="0 0 40 46" focusable="false"><path d="M20 2 L37 8 L37 22 C37 33 29 40 20 44 C11 40 3 33 3 22 L3 8 Z" fill="'+a+'"/>'+
'<path d="M20 2 L37 8 L37 22 C37 33 29 40 20 44 Z" fill="'+b+'"/>'+
'<path d="M20 2 L37 8 L37 22 C37 33 29 40 20 44 C11 40 3 33 3 22 L3 8 Z" fill="none" stroke="#0E1210" stroke-width="2.5" stroke-linejoin="round"/></svg>';
return el;
}
BUILDERS.school=function(d){
var dr=d.draft||{},nat=nationOf(dr.nation||regionNation('NAM')),list=PD().schoolPick?PD().schoolPick(nat.code)||[]:[];

if(dr.g==='f'&&PD().womensName)list=list.map(function(x){var y={};for(var k in x)y[k]=x[k];y.name=PD().womensName(x.name);return y;});
var byId={};
list.forEach(function(x){byId[x.id]=x;});
if(!byId[dr.school]&&list.length)dr.school=list[0].id;
var summary=h('div','panel-summary pui-setup-sum');
function paintSummary(){var x=byId[dr.school];setText(summary,x?'Age 15, at '+x.name+' in '+String(nat.name).replace(/ /g,'\u00a0')+'.':'Age 15. Pick a school.');}
var cards=[];
var grid=h('div','pui-schools',{role:'radiogroup','aria-label':'Your school'},list.map(function(x){
var on=x.id===dr.school,rv=x.rival&&PD().school?PD().school(x.rival):null;
var b=tap('pui-school'+(x.local?' is-local':'')+(on?' is-on':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'school-'+x.id,'aria-label':x.name},[


schoolCrest(x,'pui-school-crest','md'),
h('span','pui-school-txt',null,[
h('b','pui-school-t',{text:upper(x.name)}),
h('span','pui-school-l',{text:x.tag||x.blurb||''}),
rv?h('small','pui-school-rv',{text:marks((x.local?'THE UNDERDOG · ':'')+'BIG MATCH V '+upper(rv.short||rv.name))}):null
])
],function(){
dr.school=x.id;
cards.forEach(function(c){var o=c.__id===x.id;toggle(c,'is-on',o);c.setAttribute('aria-checked',o?'true':'false');});
paintSummary();
});
b.__id=x.id;
cards.push(b);
return b;
}));
paintSummary();
var go=btn('btn-primary btn-block pui-go',[h('span',null,{text:'NEXT'}),icon('next')],function(){
act('onSchoolDone',[dr.school||null],function(){});
},{fid:'go'});
go.setAttribute('data-primary','');
return panelScreen({
title:'NEW PRO',cls:'pui-panel--setup pui-panel--school panel--wide',scrollKey:'school',
right:h('span','pui-step num',{text:'STEP 2 OF 3'}),
body:[h('p','sec-note pui-intro',{text:'Your school sets your colours and your derby, and leaves your ratings alone.'}),
label('YOUR SCHOOL',h('span','pui-label-note',{text:upper(nat.name)})),grid,
h('p','sec-note pui-school-note',{text:'A season of school cricket. At sixteen, a club.'})],
foot:[summary,go]
});
};




function simPress(el){
if(!el||el.classList.contains('is-busy'))return false;
el.classList.add('is-busy');
el.setAttribute('aria-busy','true');
var t=el.querySelector('span');
if(t)setText(t,'SIMMING\u2026');
var row=el.parentNode;
if(row)[].forEach.call(row.querySelectorAll('button'),function(b){if(b!==el){b.setAttribute('aria-disabled','true');b.classList.add('is-disabled');}});
return true;
}




function holdBtn(cls,content,fn,opts,holdOpts){
var el=btn(cls,content,function(ev,b){if(!b.__tcHold)fn(ev,b);},opts);
var F=TC.UI&&TC.UI.fx;
if(F&&typeof F.hold==='function'){
var o={onDone:function(){fn(null,el);}},k;
if(holdOpts)for(k in holdOpts)if(hasOwn.call(holdOpts,k))o[k]=holdOpts[k];
try{F.hold(el,o);}catch(e){warn('hold',e);}
}
return el;
}




function firstHub(p){return!!(p&&p.flags&&p.flags.ftue&& !p.retired&& !(p.stats&&p.stats.matches>0));}












var HUB_AT={timeline:1,book:2,feed:3,offers:3,events:4,rival:4,country:5,awards:6,captain:7,players:8,world:9,money:Infinity};
var HUB_ALL=9,HUB_NEW_MAX=3;
function hubGrows(p){
if(!p||p.retired)return false;
if(TC.ProCustomUI&&TC.ProCustomUI.isCustom(p))return false;
if(TC.CheatUI&&TC.CheatUI.isCheat(p))return false;
return true;
}
function hubMatches(p){return Math.max(0,num(p&&p.stats&&p.stats.matches,0));}



function hubOpen(p,has){
var out={open:{},isNew:{}},grows=hubGrows(p),m=hubMatches(p),dirty=false,fresh0=[];
has=has||{};
if(!p.flags||typeof p.flags!=='object')p.flags={};
var seen=p.flags.hubT,fresh= !seen||typeof seen!=='object';
if(fresh)seen={v:1};
if(!seen.at||typeof seen.at!=='object'){seen.at={};dirty=true;}
Object.keys(HUB_AT).forEach(function(id){
var on= !grows||m>=HUB_AT[id]|| !!has[id];
out.open[id]=on;
if(on&&fresh)seen[id]=1;
if(on&&grows&& !seen[id]&&typeof seen.at[id]!=='number'){seen.at[id]=m;dirty=true;}
out.isNew[id]=on&&grows&& !seen[id]&&seen.at[id]>=m&&(id!=='money'|| !!has.paid);
if(out.isNew[id])fresh0.push(id);
});


var newMax=TC.Calm&&typeof TC.Calm.newMax==='function'?TC.Calm.newMax(p):HUB_NEW_MAX;
if(fresh0.length>newMax){
fresh0.sort(function(x,y){var ax=isFinite(HUB_AT[x])?HUB_AT[x]:99,ay=isFinite(HUB_AT[y])?HUB_AT[y]:99;return ay-ax;});
fresh0.slice(newMax).forEach(function(id){out.isNew[id]=false;});
}
if(fresh||dirty){
p.flags.hubT=seen;
try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(e){}
}
return out;
}
PUI._hubOpen=hubOpen;
PUI._hubAt=function(){return{at:HUB_AT,all:HUB_ALL};};

function eventTileSub(p){
var T=TC.Tourney,cs=p&&p.cur&&p.cur.comps,live=null;
if(!T|| !cs)return'THE WORLD\'S EVENTS';
(p.cur.windows||[]).forEach(function(w,i){
var c=cs[w.comp];

if(!live&&c&&c.type==='event'&&c.t&&w.status!=='done'&&(!c.u19||w.involved)){
var on=i===p.cur.wi&&w.status==='active';
live={name:c.t.short||c.t.name,st:on?T.STAGE[c.t.stages[T.stageNow(c.t)].id]:'S'+p.season,place:on?eventPlace(c.t,(c.u19?'u19:':'nat:')+p.nation):null,on:on};
}
});

if(live&&live.on)return[h('b',null,{text:upper(live.name)}),' · '+upper(live.place||live.st)];


var nu=p.intl&&p.intl.status==='squad'?null:proFn('nextU19',[p]);
var nw=nu||proFn('nextWorldCup',[p]);


if(nw&&nw.short)return[h('span','pui-tile-wc',{text:marks((nw.here?'':'NEXT: ')+(nw.title||nw.short)+' · '+(nw.here?'THIS SEASON':'SEASON '+nw.season))}),
h('b','pui-tile-st is-'+(nw.tone||'ok'),{text:nw.tail})];
return live?[h('b',null,{text:upper(live.name)}),' · '+upper(live.place||live.st)]:'ROLL OF HONOUR';
}


function eventPlace(t,mine){
var T=TC.Tourney,place=null;
try{
var si=T.stageNow(t);
var words={group:'IN GROUP',super8:'IN SUPER 8',super6:'IN SUPER SIX',league:'IN LEAGUE'};
for(var k=si;k>=0&& !place;k--){
var st=t.stages[k];
if(!st||st.kind!=='groups')continue;
st.groups.forEach(function(key){
if(place)return;
T.table(t,key).forEach(function(r){if(!place&&r.ref===mine&&r.p>0)place=ordinal(r.rank)+' '+(words[st.id]||'IN GROUP');});
});
}
}catch(e){place=null;}
return place;
}
function feedTileSub(p){
var s=null;
try{s=TC.ProFeed.stats(p);}catch(e){s=null;}
return s?[h('b','num',{text:s.followersText}),' FOLLOWERS']:'THE INTERNET';
}


function feedUnread(p){try{var s=TC.ProFeed.stats(p);return Math.min(99,typeof s.close==='number'?s.close:s.unread);}catch(e){return 0;}}


var RV_STAGE={emerging:'NEW',heated:'HEATED',bitter:'BAD BLOOD',settled:'SETTLED',showdown:'SHOWDOWN'};

var RV_PRI=['handshake','respect','won','farewell','dropped','showdown','first_blood','revenge','hundred','bogey_broken','cap_end','showdown_set','dropped_him',
'born','sel_born','cap_born','farewell_set','duel_won','duel_lost','out','smashed','got_him','hit_you','cap_won','cap_lost','bogey_set',
'bogey','sel_lead','sel_trail','faded'];
function rivalsTileSub(R,V){
V=V||{};
var kinds=(R?1:0)+(V.sel?1:0)+(V.cap?1:0)+(arr(V.bogey).length?1:0);
var many=kinds>1;


if(R&&R.next)return{many:many,badge:0,sub:[h('b',null,{text:'SHOWDOWN'})]};
var sn=upper(R?R.short||R.name:'');
var sw=R?RV_STAGE[R.stage]||'':'';
if(R)return{many:many,badge:0,sub:[nameEl('b',null,sn),sw&&sn.length+sw.length<=11?' · '+sw:'']};
if(V.sel)return{many:many,badge:0,sub:[h('b',null,{text:'SELECTION RACE'})]};
if(V.cap)return{many:many,badge:0,sub:[h('b',null,{text:'RIVAL CAPTAIN'})]};
if(arr(V.bogey).length)return{many:many,badge:0,sub:[h('b',null,{text:'BOGEY TEAM'})]};
if(arr(V.greatest).length)return{many:false,badge:0,sub:'THE GREATEST'};
return null;
}
function captainTileSub(p){
var c=null;
try{c=TC.ProCaptain.ensure(p);}catch(e){c=null;}
var n=c?Object.keys(c.roles).length:0;
if(n)return[h('b',null,{text:'CAPTAIN'}),' · '+n+' '+plural(n,'SIDE')];
var cs=[];
try{cs=TC.ProCaptain.cases(p);}catch(e){cs=[];}
var asked=cs.filter(function(x){return x.offer;})[0];
if(asked)return[h('b',null,{text:'OFFERED'}),' · '+asked.label];
var best=cs.filter(function(x){return x.verdict==='IN THE FRAME'||x.verdict==='ONE TO WATCH';})[0];
return best?[h('b',null,{text:best.verdict}),' · '+best.label]:'THE CAPTAIN\'S PLAN';
}


function wrapFirst(row,main){
if(!row|| !main)return row;
var w= -1;
var check=function(){
if(!row.isConnected|| !row.offsetWidth||row.offsetWidth===w)return;
w=row.offsetWidth;
row.classList.remove('is-wrapped');
var wrapped=[].some.call(row.children,function(k){return k!==main&&k.offsetWidth&&Math.abs(k.offsetTop-main.offsetTop)>4;});
toggle(row,'is-wrapped',wrapped);
};
try{
if(typeof ResizeObserver==='function'){
var ro=new ResizeObserver(function(){raf(check);});
ro.observe(row);
onGone(row,function(){ro.disconnect();});
}
}catch(e){}
raf(check);
return row;
}





var HUB_W={world:3,plans:2,events:2};




var HUB_FOLD={};
function hubFoldRow(gid,title,list){
var names=list.map(function(el){return el.__t||'';}).filter(Boolean);
var row=tap('pui-tile tx-press pui-tile--fold is-span3',{'data-fid':'hub-fold-'+gid,'data-fold':gid,'aria-expanded':'false','aria-label':title+': '+names.join(', ')},[
h('span','pui-tile-ic',null,icon(gid==='world'?'globe':'book')),
h('span','pui-tile-txt',null,[h('span','pui-tile-t',{text:title}),h('span','pui-tile-sub',{text:names.map(function(n){return n.replace(/ /g,'\u00a0');}).join('\u00a0· ')})]),
icon('next','pui-fold-chev')
],function(){hubFoldSet(row,row.getAttribute('aria-expanded')!=='true',true);});
row.__tiles=list;
return row;
}
function hubFoldSet(row,on,byHand){
if(!row|| !row.__tiles)return;
row.setAttribute('aria-expanded',on?'true':'false');
toggle(row,'is-open',on);
row.__tiles.forEach(function(el){el.hidden= !on;});
if(byHand)HUB_FOLD[row.getAttribute('data-fold')]=on;
}
function hubRows(T,groups,fold){
var out=[];
groups.forEach(function(g){
var list=g[1].map(function(id){var el=T[id];if(el)el.__w=HUB_W[id]||1;return el;}).filter(Boolean);
if(!list.length)return;
if(fold&&g[2]&&fold[g[2]]){
var row=hubFoldRow(g[2],g[0],list);
out.push(row);
hubFoldSet(row,!!HUB_FOLD[g[2]],false);
}else out.push(label(g[0],null,'pui-tiles-h'));
var row=[],used=0;
var span=function(el,n){el.__w=n;toggle(el,'is-span2',n===2);toggle(el,'is-span3',n>=3);};
var flush=function(){if(row.length&&used<3){var last=row[row.length-1];span(last,last.__w+3-used);}row=[];used=0;};
list.forEach(function(el){
if(used+el.__w>3)flush();
row.push(el);used+=el.__w;
if(el.__w>1)span(el,el.__w);
if(used>=3){row=[];used=0;}
out.push(el);
});
flush();
});
return out;
}


function badgeText(b){var n=Number(b);return b==='NEW'|| !isFinite(n)?String(b):n>9?'9+':String(n);}
function hubTile(id,ic,title,sub,badge,onTap){

var subM=typeof sub==='string'?marks(sub):Array.isArray(sub)?sub.map(function(x){return typeof x==='string'?marks(x):x;}):sub;
var el=tap('pui-tile tx-press pui-tile--'+id,{'aria-label':title+(sub?', '+(typeof sub==='string'?sub:''):'')+(badge==='NEW'?', new':badge?', '+badge+' new':''),'data-fid':'tile-'+id},[
h('span','pui-tile-ic',null,icon(ic)),
h('span','pui-tile-txt',null,[h('span','pui-tile-t',{text:title}),h('span','pui-tile-sub',null,subM)]),
badge?h('span','pui-badge-n num'+(badge==='NEW'?' pui-badge-new':''),{text:badgeText(badge)}):null
],onTap);
el.__t=title;
return el;
}



function personaTag(p){
var St=TC.ProStories,per=null;
try{per=St&&typeof St.persona==='function'?St.persona(p):null;}catch(e){per=null;}
if(!per|| !per.id||per.id==='rookie'|| !per.label)return null;
return tap('pui-card-persona',{'aria-label':'The press call you '+per.label+'. '+per.line,'data-fid':'hub-persona'},[h('span',null,{text:per.label})],
function(){toast({title:per.label,text:per.line,icon:'mic'});});
}
function playerCard(p,d,opts){
opts=opts||{};
var ovr=ovrOf(p,d),nat=nationOf(p.nation),role=roleMeta(roleIdOf(p)),st=styleMeta(p.style);
var teams=teamsOf(p,d),caps=capsOf(p,d),rk=rankingsOf(p,d);
var age=pickNum(p,['age'],null);
var badges=teams.map(function(t){
var host=t.team&&t.team.host?(typeof t.team.host==='object'?t.team.host.code:t.team.host):null;


return h('span','pui-team'+(t.level==='intl'||t.level==='international'?' pui-team--intl':''),{title:teamName(t.team)+(host?' ('+nationOf(host).name+')':'')},[crest(t.team,'pui-team-badge',t.level),
h('span','pui-team-t',null,[h('small',null,[levelMeta(t.level).short,host?flag(host,'pui-team-host'):null]),h('b',null,{text:upper(teamName(t.team)||teamShort(t.team))})])]);
});
var capEls=caps.map(function(c){
return h('span','pui-cap num',{title:c.format+' cap'},[icon('cap'),h('span',null,{text:c.format+(c.number?' #'+c.number:'')})]);
});

if(TC.ProXroadsUI&&typeof TC.ProXroadsUI.oldCaps==='function'){try{capEls=capEls.concat(TC.ProXroadsUI.oldCaps(p));}catch(eX){warn('old caps',eX);}}
var bat=rankNum(rk.bat||rk.batting),bowl=rankNum(rk.bowl||rk.bowling);
var rankEl=h('div','pui-rank num',null,[icon('rank'),bat||bowl?h('span',null,[bat?h('span',null,[h('small',null,{text:'BAT '}),h('b',null,{text:'#'+bat})]):null,bat&&bowl?' · ':null,bowl?h('span',null,[h('small',null,{text:'BOWL '}),h('b',null,{text:'#'+bowl})]):null])
:h('span','pui-rank-none',{text:'UNRANKED'})]);

var ovrToday=TC.ProForm&&TC.Pro&&typeof TC.Pro.ovrNow==='function'&&p.formState&&p.formState.inj?proFn('ovrNow',[p]):null;
var ring=ovrRing(isNum(ovrToday)?Math.round(ovrToday):ovr,portraitOf(p,d));
if(isNum(ovrToday)&&Math.round(ovrToday)<ovr){
ring.classList.add('is-hurt');
ring.setAttribute('aria-label','Overall rating '+Math.round(ovrToday)+', '+(ovr-Math.round(ovrToday))+' down injured');
ring.appendChild(h('span','pui-ovr-hurt num',{text:'\u2212'+(ovr-Math.round(ovrToday))}));
}


var ck=kitOf(currentTeam(p,d));

var card=h('section','pui-card pui-card--'+ovrTier(ovr),{'aria-label':'Player card: '+playerName(p)+', '+String(role.tag||role.short||'').toLowerCase()+', overall rating '+ovr,style:{'--kit':ck.shirt,'--kit2':ck.accent}},[
h('div','pui-card-top',null,[
ring,
h('div','pui-card-id',null,[
h('div','pui-card-nat',null,[flag(nat),h('span',null,{text:upper(nat.name)})]),
h('h3','pui-card-name tc-fit',null,nameEl('span',null,upper(playerName(p)))),
opts.persona?personaTag(p):null,
opts.persona&&TC.ProStoriesUI&&TC.ProStoriesUI.raceTag?TC.ProStoriesUI.raceTag(p):null,
h('div','pui-card-tags',null,[

h('span','pui-tag pui-tag--role pui-tag--r-'+role.id,null,[icon(role.icon),h('span',null,{text:role.tag||role.short})]),
role.id!=='batter'?h('span','pui-tag',{text:st.name}):null,
age?h('span','pui-tag num',{text:'AGE '+age}):null,
TC.ProCustomUI&&TC.ProCustomUI.isCustom(p)?TC.ProCustomUI.chip('pcu-chip--card'):null,
TC.CheatUI&&TC.CheatUI.isCheat(p)?TC.CheatUI.chip('pcu-chip--card'):null
])
])
]),
badges.length||capEls.length?h('div','pui-card-teams'+(capEls.length?' has-caps':''),null,[badges,capEls]):null,


(function(){
var cs=opts.persona&&TC.CareerScoreUI?TC.CareerScoreUI.hubTag(p):null;
return h('div','pui-card-foot'+(TC.ProFormUI?' is-rank-only':'')+(cs?' has-score':''),null,[TC.ProFormUI?null:formMeter(formOf(p,d)),cs,rankEl]);
})()
]);
if(opts.onTap){
card.classList.add('is-tappable');
card.setAttribute('tabindex','0');
card.setAttribute('role','button');
card.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_tap');opts.onTap();});
card.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();sfx('ui_tap');opts.onTap();}});
}
return card;
}
function calendarOf(p,d){
var c=(d&&d.calendar)||(p&&Array.isArray(p.calendar)?p.calendar:null);
if(!c&&p&&TC.Pro&&typeof TC.Pro.calendar==='function')c=proFn('calendar',[p]);
if(c&& !Array.isArray(c)&&Array.isArray(c.blocks))c=c.blocks;
return arr(c);
}
function calendarBlocks(list){
if(!list.length)return[];
if(list[0]&&(Array.isArray(list[0].matches)||Array.isArray(list[0].fixtures))){
return list.map(function(b){
return{competition:b.competition||b.name,level:b.level,format:b.format,status:b.status,note:b.note,result:b.result,
when:b.when,ahead:arr(b.ahead),matches:arr(b.matches||b.fixtures),ret:b.ret||null,conv:b.conv||null,comp:b.comp||null};
});
}
var blocks=[],byKey={};
list.forEach(function(m){
var key=compName(m.competition)+'|'+(m.format||'')+'|'+(m.level||'');
if(!byKey[key]){byKey[key]={competition:m.competition,level:m.level,format:m.format,matches:[]};blocks.push(byKey[key]);}
byKey[key].matches.push(m);
});
return blocks;
}
function matchStatus(m){
var s=str(m.status).toLowerCase();
if(s)return s==='played'||s==='complete'?'done':s;
return m.result||m.won!==undefined?'done':'upcoming';
}


function hubSide(p,d){
var parts=[],feed=null;
try{feed=TC.ProWorldUI&&typeof TC.ProWorldUI.hubSide==='function'?TC.ProWorldUI.hubSide(p):null;}catch(e){warn('hub feed',e);feed=null;}
var list=newsOf(p,d).slice(),unread=unreadNews(p,d);
var when=function(n){return n?num(n.season,0)*100000+num(n.match,0):0;};
if(list.length>1&&when(list[0])<when(list[list.length-1]))list.reverse();
var inbox=list.length?h('section','pui-side-inbox',{'aria-label':'Inbox'},[
label('INBOX',inboxPill(inboxCount(p,d,unread))),
h('ul','pui-newslist pui-newslist--side',null,list.slice(0,3).map(function(n,i){
return newsItem(n,i,undefined,p,function(m){if(m.read===false&&m.id!==undefined)call('onNewsRead',m.id);newsOpen(m,p);});
})),
btn('btn-secondary btn-block pui-side-go',[icon('news'),h('span',null,{text:'OPEN THE INBOX'})],function(){open('news',{});},{fid:'hub-inbox'})
]):null;
var feedFirst= !!(feed&&feed.querySelector('.pw-post'));
parts=feedFirst?[feed,inbox]:[inbox,feed];
parts=parts.filter(Boolean);
return parts.length?h('div','pui-side',null,parts):null;
}











function fitHubSide(hub){
var grid=hub.querySelector('.pui-hub-grid'),a=hub.querySelector('.pui-hub-a'),c=hub.querySelector('.pui-hub-c');
var side=c?c.querySelector('.pui-side'):null;
if(!grid|| !a|| !side)return;
var key='',daily=a.querySelector('.dly--hub');
var parts=[].slice.call(a.querySelectorAll('.pui-hub-a > *, .pui-hub-me > *'));
var over=function(){return c.scrollHeight>c.clientHeight+1;};


var sig=function(){
return grid.clientWidth+'x'+grid.clientHeight+'|'+parts.map(function(el){return el.offsetHeight;}).join(',')+
(daily&&daily.classList.contains('is-done')?'d':'');
};
var fit=function(){
if(!hub.isConnected|| !grid.clientWidth||sig()===key)return;
place();
key=sig();
};

var squeeze=function(ok){
if(ok())return true;
if(!daily)return false;
daily.classList.add('is-compact');
if(ok())return true;
if(daily.classList.contains('is-done')){daily.classList.add('is-compact2');if(ok())return true;}
daily.classList.remove('is-compact','is-compact2');
return false;
};

var aFits=function(){return a.scrollHeight<=a.clientHeight+1;};
var place=function(){
var off=[].slice.call(side.querySelectorAll('.pui-fit-off'));
off.forEach(function(el){el.classList.remove('pui-fit-off');});
hub.classList.remove('is-side-off');
if(daily)daily.classList.remove('is-compact','is-compact2');
if(getComputedStyle(c).display==='none'){squeeze(aFits);return;}

if(c.getBoundingClientRect().top<a.getBoundingClientRect().bottom-2)return;
if(!over())return;
var secs=[].slice.call(side.children);
secs.slice(1).forEach(function(s){s.classList.add('pui-fit-off');});
var items=[].slice.call(secs[0].querySelectorAll('ul > li'));
var trim=function(){
items.forEach(function(li){li.classList.remove('pui-fit-off');});
for(var i=items.length-1;i>=1&&over();i--)items[i].classList.add('pui-fit-off');
return!over();
};
if(squeeze(trim))return;

var ul=items.length?items[0].parentNode:null;
if(ul)ul.classList.add('pui-fit-off');
if(ul&& !over())return;
off=[].slice.call(side.querySelectorAll('.pui-fit-off'));
off.forEach(function(el){el.classList.remove('pui-fit-off');});
hub.classList.add('is-side-off');
squeeze(aFits);
};
try{
if(typeof ResizeObserver==='function'){
var ro=new ResizeObserver(function(){raf(fit);});
ro.observe(grid);
parts.forEach(function(el){ro.observe(el);});
onGone(hub,function(){ro.disconnect();});
}
}catch(e){}
raf(fit);

try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){key='';raf(fit);});}catch(e2){}
}

var OVR_TIP='OVR is your rating, out of 99. SIM plays the match for you, and stops when a catch comes to you.';


function coachGoal(info,goal){
var have=Math.max(0,num(goal.have,0)),need=Math.max(1,num(goal.need,1)),pct=Math.max(0,Math.min(100,Math.round(100*have/need)));
var unit=str(goal.unit||'runs'),count=have>0?have+' of '+need+' '+unit:(unit==='wickets'?'Take ':'Score ')+need+' '+unit+' this season';
var el=tap('pui-next-goal pui-coachgoal',{'data-goal':goal.id,'data-fid':'hub-coachgoal','aria-label':'The coach\'s goal: '+count+'. Reward: one skill point. Open your goals'},[
h('span','pui-coachgoal-top',null,[h('b','pui-coachgoal-k',{text:'COACH\u2019S GOAL'}),h('span','pui-coachgoal-n num',{text:count}),icon('next','pui-coachgoal-go')]),
h('span','pui-coachgoal-foot',null,[h('span','pui-coachgoal-bar',{'aria-hidden':'true'},h('i',null,{style:{width:pct+'%'}})),
h('small','pui-coachgoal-r',{text:'+1 SKILL POINT'})])
],function(){open('goals',{});});
return placeGoal(info,el);
}

function placeGoal(info,el){
var meta=null;
[].slice.call(info.children||[]).forEach(function(c){if(!meta&&c.classList&&c.classList.contains('pui-next-meta'))meta=c;});
if(meta&&meta.nextSibling)info.insertBefore(el,meta.nextSibling);else info.appendChild(el);
return el;
}
BUILDERS.hub=function(d){
var p=player(d);
var first=firstHub(p);
var sp=pointsOf(p,d),offers=offersOf(p,d),unread=unreadNews(p,d),awards=awardsOf(p,d);



var spPlan=sp?proFn('spendPlan',[p]):null,spBank=sp&&spPlan?proFn('pointsBank',[p,spPlan]):null;
var spGain=function(pl){var g=pl&&pl.status==='ok'&&pl.ovr?Math.round(num(pl.ovr.to,0)-num(pl.ovr.from,0)):0;return g>=1?g:0;};
if(spBank&&spBank.idle)sp=0;
var season=pickNum(p,['season'],1);
var SUI=TC.ProStoriesUI,St=TC.ProStories;

var slotN=TC.Pro&&typeof TC.Pro.slot==='function'?TC.Pro.slot():1;


var slotsUsed=1;
try{slotsUsed=TC.Pro&&typeof TC.Pro.slots==='function'?TC.Pro.slots().filter(function(s){return s&&s.card;}).length:1;}catch(eS){slotsUsed=1;}
var savesB=BUILDERS.saves?btn('btn-icon pui-iconbtn pui-savesbtn',[icon('save'),slotsUsed>1?h('i','num',{text:String(slotN)}):null],function(){open('saves',{});},{label:'Saves (slot '+slotN+')',fid:'hub-saves'}):null;
var bar=topBar('CAREER',iconBtn('home','Back to title',function(){goBack();},'pui-home'),
h('span','pui-hub-right',null,[savesB,pill([h('small',null,{text:'SEASON'}),h('b','num',{text:String(season)})],'pui-season')]),
TC.ProCustomUI&&TC.ProCustomUI.isCustom(p)?{tag:'CUSTOM'}:null);
var card=playerCard(p,d,{onTap:function(){open('stats',{});},persona:true});


var ev=nextOf(p,d),v=eventView(ev,p,d),next,cInfo=calInfo(p),ovrTip=null,hubDone= !!(p&& !p.retired&& !v);
if(p.retired&&BUILDERS.hof){

var hofB=btn('btn-primary btn-block',[h('span',null,{text:'THE HALL OF FAME'}),icon('trophy')],function(){open('hof',{});},{fid:'hub-hof'});
hofB.setAttribute('data-primary','');
next=h('section','pui-next pui-next--done',{'aria-label':'Retired'},[h('div','pui-next-top',null,[lowerThird(tierOf(p,d),'RETIRED · AGE '+(p.age||''))]),
h('div','pui-next-foot',null,[hofB]),TC.ManagerRetireUI?TC.ManagerRetireUI.hubBlock(p):null]);
}else if(v){

var outNow= !!(ev&&ev.absent);

var liveNow=false;
try{liveNow= !outNow&& !!(TC.ProFlow&&typeof TC.ProFlow.liveNow==='function'&&TC.ProFlow.liveNow());}catch(eL){liveNow=false;}
var playB=btn('btn-primary pui-next-play'+(liveNow?' is-resume':''),[h('span',null,{text:outNow?'MATCH DAY':liveNow?'RESUME MATCH':'PLAY'}),icon(outNow?'eye':'play','btn-play-ic')],function(){act('onPlay',[],function(){});},{fid:'play',label:outNow?ownT('Match day: {own.he} misses this one'):null});
playB.setAttribute('data-primary','');








var nowEl=null;
try{nowEl=TC.ProNowUI&&typeof TC.ProNowUI.hubStrip==='function'?TC.ProNowUI.hubStrip(p):null;}catch(eN){warn('now strip',eN);nowEl=null;}
var tixEl=null,tixTop=null,tixOff=true;
try{tixOff= !TC.Store||TC.Store.tickets().unlimited;}catch(eU){tixOff=true;}
if(!outNow&& !tixOff&&TC.StoreUI&&typeof TC.StoreUI.ticketStrip==='function'){
try{tixEl=TC.StoreUI.ticketStrip({p:p,at:'hub',first:first});tixTop=tixEl?TC.StoreUI.ticketStrip({p:p,at:'hub',cls:'st-tix--side'}):null;}catch(eT){warn('ticket strip',eT);tixEl=tixTop=null;}
}

next=h('section','pui-next'+(outNow?' pui-next--out':''),{'aria-label':outNow?'Next match, out injured':'Next match','data-scroll':'hub-next-card'},[
h('div','pls-col pui-next-info',{'data-scroll':'hub-next'},[


h('div','pui-next-top',null,[lowerThird(v.level,v.competition),v.stage?h('span','pui-next-stage'+(v.ko?' is-ko':''),{text:v.stage}):null,
!nowEl&&TC.ProTablesUI&&typeof TC.ProTablesUI.hubButton==='function'?TC.ProTablesUI.hubButton(p):null,tixTop]),

v.special?calStrip(v.special,true):cInfo&&cInfo.next&& !cInfo.next.here?calStrip(cInfo.next,false,true):null,
vsBlock(v.you,v.opp,null,v.level),
h('div','pui-next-meta',null,[



v.stage?h('span','pui-next-stage pui-next-stage--late'+(v.ko?' is-ko':''),{text:v.stage,'aria-hidden':'true'}):null,

pill(h('b',null,{text:(v.fmtLabel||v.format)+(!v.test&&isNum(v.oversASide)?' · '+v.oversASide+'\u00a0OVERS':'')}),'pui-pill--fmt'),v.host?hostPill(v.host,null,v.hostTag):null,
v.venue?pill([icon('pin'),h('span',null,{text:upper(v.venue)})],'pui-pill--venue'):null,whenPill(v.when),youChips(v),




!outNow&&hasHandler('onMatchDay')?btn('btn-ghost pui-next-md pui-next-teams',[icon('squad'),h('span',null,{text:'THE TEAMS'}),icon('next')],function(){act('onMatchDay',[],function(){});},{fid:'matchday',label:'The teams, the toss and the conditions'}):null]),
!first&& !outNow?seasonNote(p):null,
nowEl,
!first&& !outNow?seasonLine(p):null,
v.note?h('p','pui-next-note',{text:v.note}):null,





ovrTip= !outNow&&(p.season||1)<=3&&TC.UI&&typeof TC.UI.tip==='function'?TC.UI.tip('pro-ovr-sim',OVR_TIP):null
]),
tixEl,


wrapFirst(h('div','pui-next-foot'+(outNow?'':' pui-next-foot--hero is-hero'),null,[



holdBtn('btn-secondary pui-next-sim',[h('span','pui-sim-ic',null,[icon('sim'),h('i','hold-ring',{'aria-hidden':'true'})]),h('span',null,['SIM',h('span','pui-next-sim-m',{text:' MATCH'})])],function(ev,el){if(simPress(el))act('onSim',[],function(){});},{fid:'sim',label:'Sim match'}),

TC.ProWorldUI&&typeof TC.ProWorldUI.simSheet==='function'?btn('btn-secondary pui-next-simto',[h('span',null,{text:'SIM TO'}),icon('next')],function(){TC.ProWorldUI.simSheet(p);},{fid:'simto',label:'Sim to \u2026'}):null,
playB
]),playB)
]);
}else{
var endB=btn('btn-primary btn-block',[h('span',null,{text:offers.length?'SEE OFFERS':'END OF SEASON'}),icon('next')],function(){
if(offers.length&& !hasHandler('onContinue'))open('offers',{});else act('onContinue',['hub'],function(){if(offers.length)open('offers',{});});
},{fid:'season-end'});
endB.setAttribute('data-primary','');

var exits=p&&p.cur&&Array.isArray(p.cur.exits)&&p.cur.season===season?p.cur.exits.slice(-3):[];
var recap=seasonRecap(p,season);
next=h('section','pui-next pui-next--done',{'aria-label':'Season complete'},[
h('div','pui-next-top',null,[lowerThird(tierOf(p,d),'SEASON '+season+' COMPLETE')]),


h('div','pui-next-body',null,[
recap?h('p','pui-next-recap',null,[h('b',null,{text:'YOUR SEASON'}),h('span','num',{text:recap})]):null,
exits.length?h('ul','pui-next-exits',null,exits.map(function(x){return h('li',null,[icon('down'),h('span',null,{text:str(x.text)})]);})):null,
h('p','pui-next-note',{text:'No fixtures left.'})
]),
h('div','pui-next-foot',null,[endB])
]);
}


var st=statsFor(p,d,{})||{};
var bl0=batLine(st.batting),bw0=bowlLine(st.bowling),runs=bl0.runs,wk=bw0.wkts;


try{
var info0= !p.retired&&next?next.querySelector('.pui-next-info'):null;

var xLine=info0&&TC.ProXroadsUI&&typeof TC.ProXroadsUI.hubLine==='function'?TC.ProXroadsUI.hubLine(p):null;

var stEl=info0&&TC.ProStandingUI?TC.ProStandingUI.hubCard(p):null;
if(stEl)xLine=stEl;



var goal= !xLine&&info0&& !first&&p.stats&&p.stats.matches>0&&TC.ProGoals&&typeof TC.ProGoals.hubLine==='function'?TC.ProGoals.hubLine(p):null;
if(!goal)goal= !xLine&&info0&&TC.ProStats&&typeof TC.ProStats.nextGoal==='function'?TC.ProStats.nextGoal({runs:runs,h100:bl0.h100,wkts:wk,w5:bw0.w5}):null;
if(stEl)placeGoal(info0,stEl);else if(xLine)info0.appendChild(xLine);





var bigEl=null;
try{bigEl= !xLine&&info0&& !first&&TC.ProBigUI&&typeof TC.ProBigUI.hubLine==='function'?TC.ProBigUI.hubLine(p):null;}catch(eB){warn('big line',eB);bigEl=null;}
var cgEl=goal&&goal.id==='school'?coachGoal(info0,goal):null;
if(bigEl){


var bigAt=cgEl;
if(!bigAt)[].slice.call(info0.children).forEach(function(c){if(!bigAt&&c.classList&&c.classList.contains('pui-next-meta'))bigAt=c;});
if(bigAt&&bigAt.parentNode===info0)info0.insertBefore(bigEl,bigAt.nextSibling);else info0.appendChild(bigEl);
}else if(goal&& !cgEl)info0.appendChild(h('p','pui-next-goal',{text:goal.text,'data-goal':goal.id}));


}catch(eG){warn('next goal',eG);}
var potm=awards.filter(function(a){return a&&(a.kind==='potm'|| /match/i.test(str(a.title)));}).length;
var rivalNow=null,pressNow=null,rivalsNow=null;
try{rivalNow=St&&typeof St.rival==='function'?St.rival(p):null;pressNow=St&&typeof St.pendingPress==='function'?St.pendingPress(p):null;}catch(e){rivalNow=pressNow=null;}

try{rivalsNow=St&&typeof St.rivals==='function'?St.rivals(p):null;}catch(e){rivalsNow=null;}
var rvSub=rivalsTileSub(rivalNow,rivalsNow);

if(!rvSub&&TC.ProClass&&typeof TC.ProClass.has==='function'&&TC.ProClass.has(p))rvSub={many:true,badge:0,sub:[h('b',null,{text:'THE CLASS'})]};


var lgv= !sp&&TC.Legend&&typeof TC.Legend.view==='function'?(function(){try{return TC.Legend.view(p);}catch(e){return null;}})():null;
var lgWait=lgv?(lgv.open&& !lgv.sig? -1:lgv.spend):0;






var calmNew= !!(TC.Calm&&typeof TC.Calm.newMax==='function'&&TC.Calm.newMax(p)===1);
var ptsFirst=sp>0&&(sp<12||calmNew)&& !p.retired&& !(p.pointsSpent>0)&& !(p.flags&&p.flags.pt1);




var calm=null,secHidden=[];
try{calm= !first&&TC.Calm&&typeof TC.Calm.hub==='function'?TC.Calm.hub(p):null;}catch(eCm){warn('calm',eCm);calm=null;}
if(calm&&calm.dirty){try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(eCs){}}
var secOn=function(id){return!calm||calm.open[id]!==false;};

var ptsBar=ptsFirst&&secOn('points')&& !(pressNow&&secOn('press')&&BUILDERS.press);
var plansT=null;
try{plansT=BUILDERS.plans&&TC.ProFormatsUI&&typeof TC.ProFormatsUI.tile==='function'?TC.ProFormatsUI.tile(p):null;}catch(eP){warn('plans tile',eP);plansT=null;}



var T={
events:BUILDERS.events?hubTile('events','cupicon','TOURNAMENTS',eventTileSub(p),0,function(){open('events',{});}):null,
calendar:hubTile('calendar','calendar','CALENDAR',calTileSub(cInfo,v&&p&&p.cur?arr(p.cur.played).length+1:0),0,function(){open('calendar',{});}),
rival:BUILDERS.rival&&rvSub?hubTile('rival','rival',rvSub.many?'RIVALS':'THE RIVAL',rvSub.sub,rvSub.badge,function(){open('rival',{});}):null,




skills:hubTile('skills','skills','SKILLS',sp&& !ptsBar?[h('b','num',{text:String(sp)}),' TO SPEND'].concat(spGain(spPlan)?[' · ',h('b','num',{text:'+'+spGain(spPlan)}),' OVR']:[]):lgWait<0?'SIGNATURE':lgWait?['LEGEND · ',h('b','num',{text:String(lgWait)})]
:[h('span',null,{text:'OVR '}),h('b','num',{text:String(ovrOf(p,d))})],ptsFirst?0:sp||(lgWait<0?1:lgWait),function(){open('skills',{});}),
offers:hubTile('offers','contract','CONTRACTS',offers.length?[h('b','num',{text:String(offers.length)}),' ON THE TABLE']:'PHONE IS QUIET',offers.length,function(){open('offers',{});}),
news:hubTile('news','news','INBOX',newsLine(p,d,unread),newsBadge(p,d,unread),function(){open('news',{});}),

home:TC.ProHomeUI&&typeof TC.ProHomeUI.tile==='function'?(function(){try{return TC.ProHomeUI.tile(p,hubTile,first);}catch(eHm){warn('home tile',eHm);return null;}})():null,

world:worldOn()?hubTile('world','globe','THE WORLD',worldTileSub(p),0,function(){open('world',{});}):null,
stats:hubTile('stats','stats','STATS BOOK',[h('b','num',{text:fmtInt(runs)}),' R · ',h('b','num',{text:fmtInt(wk)}),' W'],0,function(){open('stats',{});}),
awards:hubTile('awards','trophy',BUILDERS.cabinet?'TROPHY CABINET':'AWARDS',awards.length?[h('b','num',{text:String(potm)}),' POTM · ',h('b','num',{text:String(awards.length)}),' TOTAL']:BUILDERS.cabinet?'NO TROPHIES YET':'CABINET EMPTY',0,function(){open(BUILDERS.cabinet?'cabinet':'awards',{});}),

book:BUILDERS.book?hubTile('book','book','MY BOOK',TC.ProBookUI&&typeof TC.ProBookUI.tileSub==='function'?TC.ProBookUI.tileSub(p):'BESTS · SPLITS',0,function(){open('book',{});}):null,

scorer:BUILDERS.scorer?hubTile('scorer','pencil','THE SCORER',TC.ProAskUI&&typeof TC.ProAskUI.tileSub==='function'?TC.ProAskUI.tileSub(p):'ASK ABOUT YOUR CAREER',0,function(){open('scorer',{});}):null,
feed:BUILDERS.feed&&TC.ProFeed?hubTile('feed','feed','THE FEED',feedTileSub(p),feedUnread(p),function(){open('feed',{});}):null,

money:BUILDERS.money?hubTile('money','money','MONEY',TC.ProEconomyUI&&typeof TC.ProEconomyUI.tileSub==='function'?TC.ProEconomyUI.tileSub(p):'THE BANK',
TC.ProEconomyUI&&typeof TC.ProEconomyUI.badge==='function'?TC.ProEconomyUI.badge(p):0,function(){open('money',{});}):null,
timeline:BUILDERS.timeline?hubTile('timeline','timeline','TIMELINE',[h('b','num',{text:String(arr(p.timeline).length)}),' '+plural(arr(p.timeline).length,'MOMENT')],0,function(){open('timeline',{});}):null,
captain:BUILDERS.captain&&TC.ProCaptain?hubTile('captain','armband','CAPTAINCY',captainTileSub(p),0,function(){open('captain',{});}):null,
players:BUILDERS.players&&worldOn()?hubTile('players','search','PLAYERS','SEARCH · COMPARE',0,function(){open('players',{});}):null,


stories:SUI&&typeof SUI.storySettings==='function'?hubTile('stories','cog','DIFFICULTY & STORIES',TC.Diff&&typeof TC.Diff.name==='function'?'DIFFICULTY: '+TC.Diff.name(p.difficulty):'YOUR CAREER',0,function(){SUI.storySettings(p);}):null,


plans:plansT&&plansT.show?hubTile('plans','flag','CAREER PLANS',plansT.sub,plansT.isNew?'NEW':0,function(){if(plansT.isNew&&TC.ProFormatsUI.seen)TC.ProFormatsUI.seen(p);open('plans',{});}):null,


selectors:BUILDERS.selectors&& !first&& !(TC.Pro&&TC.Pro._pw&&typeof TC.Pro._pw.schoolNow==='function'&&TC.Pro._pw.schoolNow(p))?hubTile('selectors','eye','THE SELECTORS',TC.ProNowUI.tileSub(p,'selectors'),0,function(){open('selectors',{});}):null,
country:BUILDERS.country?hubTile('country','flag','YOUR COUNTRY',TC.ProNowUI.tileSub(p,'country'),0,function(){open('country',{});}):null
};


try{
var mt=null;
try{mt=TC.ProEconomy&&typeof TC.ProEconomy.tile==='function'?TC.ProEconomy.tile(p):null;}catch(eMb){mt=null;}
var grow=hubOpen(p,{offers:offers.length>0,awards:awards.length>0,money: !!mt&&(mt.badge>0||mt.balance>0),paid: !!mt&&mt.balance>0});
Object.keys(grow.open).forEach(function(id){
var el=T[id];
if(!el)return;
if(!grow.open[id]){T[id]=null;return;}
if(!grow.isNew[id])return;
el.classList.add('is-new');
if(!el.querySelector('.pui-badge-n')){el.appendChild(h('span','pui-badge-n num pui-badge-new',{text:'NEW'}));el.setAttribute('aria-label',el.getAttribute('aria-label')+', new');}
el.addEventListener('click',function(){
var ht=p.flags&&p.flags.hubT;
if(!ht||ht[id])return;
ht[id]=1;
try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(eS){}
});
});
}catch(eH){warn('hub grows',eH);}

try{if(TC.ProNow&&typeof TC.ProNow.sync==='function')TC.ProNow.sync(p);}catch(eY){warn('nation log',eY);}






if(T.selectors&&TC.ProNowUI&&typeof TC.ProNowUI.selAria==='function'){try{T.selectors.setAttribute('aria-label',TC.ProNowUI.selAria(p));}catch(eSa){}}
var foldOn=TC.Calm&&typeof TC.Calm.foldHub==='function'&&TC.Calm.foldHub(p)?{world:true,records:true}:null;


if(!foldOn&&TC.Calm&&typeof TC.Calm.foldRecords==='function'&&TC.Calm.foldRecords(p))foldOn={records:true};
var tiles=h('div','pui-tiles is-grouped',null,hubRows(T,[
['YOUR CAREER',['skills','selectors','offers','news','home','money','captain','stories','plans']],
['THE WORLD',['country','events','calendar','rival','feed','players','world'],'world'],
['YOUR RECORDS',['stats','awards','book','timeline','scorer'],'records']
],foldOn));


if(pressNow&& !secOn('press')){pressNow=null;secHidden.push('press');}
var pressEl=pressNow&&BUILDERS.press?tap('pui-presswait',{'data-fid':'hub-press','aria-label':'Press conference waiting'},[icon('mic'),h('span',null,[h('b',null,{text:'THE PRESS ARE WAITING'}),
h('small',null,{text:pressNow.questions.length+' '+plural(pressNow.questions.length,'QUESTION')+' · '+upper(pressNow.opp?'AFTER '+pressNow.opp:'AFTER THE MATCH')})]),icon('next')],function(){open('press',{});}):null;






if(ptsFirst&& !secOn('points'))secHidden.push('points');
if(!pressEl&&ptsFirst&&secOn('points')){

pressEl=tap('pui-presswait pui-pointswait pui-pointsfirst',{'data-fid':'hub-points-first','aria-label':(sp===1?'Spend your first skill point':'Spend your '+sp+' skill points')+' in Skills'},[icon('skills'),h('span',null,[
h('b',null,{text:sp===1?'SPEND YOUR FIRST SKILL POINT':'SPEND YOUR '+sp+' SKILL POINTS'}),
h('small',null,{text:'MAKE YOURSELF BETTER · TAP TO TRAIN'})]),icon('next')],function(){
if(!p.flags||typeof p.flags!=='object')p.flags={};
p.flags.pt1=1;
try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(eS){}
open('skills',{});
});
}


var spHot=sp>=12&& !ptsFirst&& !p.retired&& !(spPlan&&(spPlan.status==='maxed'||spPlan.status==='retired'));
if(spHot&&T.skills){
T.skills.classList.add('is-hot');
T.skills.setAttribute('aria-label','Skills, '+sp+' points to spend. The selectors pick on ratings');
}




var ptsIn= !!pressEl&&pressEl.classList.contains('pui-pointsfirst')&& !!next&&next.classList.contains('pui-next')&&
[].slice.call(next.children||[]).some(function(c){return c&&c.classList&&c.classList.contains('pui-next-foot');});
if(ptsIn){pressEl.classList.add('pui-pointsfirst--in');next.appendChild(pressEl);}
else if(pressEl)next=h('div','pui-next-wrap',{'data-scroll':'hub-next-wrap'},[next,pressEl]);


var msgEl=null;
if(!first){try{msgEl=msgLine(p);}catch(eMs){warn('message line',eMs);msgEl=null;}}
if(msgEl&&next){
if(next.classList.contains('pui-next-wrap'))next.appendChild(msgEl);
else next=h('div','pui-next-wrap',{'data-scroll':'hub-next-wrap'},[next,msgEl]);
}


if(pressEl&&ovrTip&&ovrTip.parentNode)ovrTip.parentNode.removeChild(ovrTip);


try{hubNewCap([T.timeline,T.book,T.feed,T.offers,T.events,T.rival,T.country,T.awards,T.captain,T.players,T.world,T.money,T.plans],calmNew?(pressEl?0:1): -1);}catch(eNc){warn('hub new cap',eNc);}


var formStrip=null;
if(TC.ProFormUI&&typeof TC.ProFormUI.hubStrip==='function'){try{formStrip=TC.ProFormUI.hubStrip(p);}catch(eF){warn('form strip',eF);formStrip=null;}}


var dailyEl=null;



if(!first&&TC.DailyUI&&typeof TC.DailyUI.hubCard==='function'){
if(!secOn('daily')){if(!p.cheat)secHidden.push('daily');}
else{try{dailyEl=TC.DailyUI.hubCard(p);}catch(eD){warn('daily card',eD);dailyEl=null;}}
}


var pathEl=null;
if(!p.retired&& !T.selectors&&TC.ProNowUI&&typeof TC.ProNowUI.selLine==='function'){try{pathEl=TC.ProNowUI.selLine(p);}catch(eL){warn('selectors line',eL);pathEl=null;}}



var goalEl=null;
if(!first&&TC.ProGoalsUI&&typeof TC.ProGoalsUI.hubCard==='function'){try{goalEl=TC.ProGoalsUI.hubCard(p,{done:hubDone});}catch(eGl){warn('goal card',eGl);goalEl=null;}}

if(goalEl&&goalEl.classList&&goalEl.classList.contains('gl-hub--dreams')&& !secOn('bucket')){goalEl=null;secHidden.push('bucket');}

if(secHidden.length&&TC.Calm){
tiles.appendChild(tap('pui-tile tx-press pui-tile--later is-span3',{'data-fid':'hub-later','aria-label':'Also here: '+secHidden.map(TC.Calm.sectionName).join(', ')+'. Tap to show them'},[
h('span','pui-tile-ic',null,icon('plus')),
h('span','pui-tile-txt',null,[h('span','pui-tile-t',{text:'ALSO HERE'}),h('span','pui-tile-sub',{text:secHidden.map(function(id){return TC.Calm.sectionName(id).replace(/ /g,'\u00a0');}).join('\u00a0· ')})]),
icon('next','pui-fold-chev')
],function(){
try{TC.Calm.revealAll(p);if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(eR){warn('calm reveal',eR);}
refresh();
}));
}


var heirEl=null;
if(!first&&TC.ProHeirUI&&typeof TC.ProHeirUI.hubCard==='function'){try{heirEl=TC.ProHeirUI.hubCard(p);}catch(eHr){warn('heir card',eHr);heirEl=null;}}


var pairEl=goalEl&&heirEl?h('div','pui-hub-pair',{role:'group','aria-label':'Your goals and '+(TC.ProHeir&&TC.ProHeir.kidName?TC.ProHeir.kidName(p):'Alfie')},[goalEl,heirEl]):null;
if(pairEl)[goalEl,heirEl].forEach(function(c){if(c.querySelector('.pui-badge-n'))c.classList.add('has-badge');});



[pairEl||goalEl,pairEl?null:heirEl].forEach(function(c){if(c&&badgesIn(c).length)c.classList.add('pui-hub-act');});

[card,formStrip,pathEl,next,pairEl||goalEl,pairEl?null:heirEl,dailyEl].filter(Boolean).concat([].slice.call(tiles.children)).forEach(function(el,i){el.classList.add('tx-item');el.style.setProperty('--i',String(i));});


tiles.setAttribute('data-scroll','hub-tiles');





var side=bigScreen()?hubSide(p,d):null;


var saveLine=null;
try{
var ssv=TC.PlayGames&&typeof TC.PlayGames.saveStatus==='function'?TC.PlayGames.saveStatus():null;
if(ssv&&ssv.text)saveLine=h('p','pw-cloud pui-hub-save pw-cloud--'+(ssv.kind==='saved'?'saved':ssv.kind==='waiting'?'waiting':'signin'),{role:'status','data-save':ssv.kind},
[icon(ssv.kind==='saved'?'check':'save','pw-cloud-ic'),h('span',null,{text:ssv.text})]);
}catch(eSv){saveLine=null;}



var hubEl=h('div','pui-full pui-hub'+(side?' has-side':'')+(TC.ProCustomUI&&TC.ProCustomUI.isCustom(p)?' is-custom':'')+(TC.CheatUI&&TC.CheatUI.isCheat(p)?' is-cheat':''),{'data-cover':'full'},[
h('div','pui-bg',{'aria-hidden':'true'}),
h('div','pui-hub-grid',{'data-scroll':'hub-p'},[
h('div','pui-hub-a',null,[bar,h('div','pui-hub-me',{'data-scroll':'hub-me'},[dailyEl,card,formStrip,pathEl,pairEl||goalEl,pairEl?null:heirEl])]),
h('div','pui-hub-b',{'data-scroll':'hub'},[next,saveLine,tiles]),
side?h('div','pui-hub-c',{'data-scroll':'hub-side'},side):null
])
]);
if(side)fitHubSide(hubEl);

try{hubCalm(hubEl,[pressEl,goalEl,heirEl].concat(HUB_LEAD.map(function(id){return T[id];}),Object.keys(T).map(function(id){return T[id];})));}catch(eC){warn('hub calm',eC);}

try{
[].slice.call(tiles.children).forEach(function(row){
if(!row.__tiles||row.getAttribute('aria-expanded')==='true')return;
if(row.__tiles.some(function(el){return el.classList.contains('is-lead')||el.classList.contains('is-new');}))hubFoldSet(row,true,false);
});
}catch(eF){warn('hub fold',eF);}
return hubEl;
};





var HUB_LEAD=['offers','skills','money','captain','news','feed','plans'];



function hubNewCap(tiles,max){
if(!(max>=0))return-1;
var kept=0;
tiles.forEach(function(el){
if(!el|| !el.classList)return;
var marks=badgesIn(el).filter(function(b){return b.classList.contains('pui-badge-new');});
if(!marks.length)return;
if(kept<max){kept++;return;}
marks.forEach(function(b){if(b.parentNode)b.parentNode.removeChild(b);});
el.classList.remove('is-new');
var al=el.getAttribute('aria-label');
if(al)el.setAttribute('aria-label',al.replace(/, new$/,''));
});
return kept;
}
PUI._hubNewCap=hubNewCap;

function badgesIn(el,out){
out=out||[];
if(!el|| !el.classList)return out;
if(el.classList.contains('pui-badge-n'))out.push(el);
for(var i=0;el.children&&i<el.children.length;i++)badgesIn(el.children[i],out);
return out;
}




var HUB_NEWS={'tile-feed':1,'tile-money':1,'tile-plans':1};
function hubNews(el,mine){
if(!el.classList.contains('pui-tile'))return false;
if(HUB_NEWS[el.getAttribute('data-fid')||''])return true;
return mine.length>0&&mine.every(function(b){return b.classList.contains('pui-badge-new');});
}
function hubCalm(root,order){
var lead=null,mine=[];
for(var i=0;i<order.length&& !lead;i++){
var el=order[i];
if(!el|| !el.classList)continue;
mine=badgesIn(el);
if(el.classList.contains('pui-presswait')||(mine.length&& !hubNews(el,mine)))lead=el;
}
if(!lead)mine=[];
badgesIn(root).forEach(function(b){if(mine.indexOf(b)<0)b.classList.add('is-quiet');else b.classList.remove('is-quiet');});
if(lead){lead.classList.add('is-lead');root.setAttribute('data-lead',lead.getAttribute('data-fid')||'');}
return lead;
}
PUI._hubCalm=hubCalm;









var MSG={src:[]};
MSG.add=function(fn){if(typeof fn==='function'&&MSG.src.indexOf(fn)<0)MSG.src.push(fn);return MSG;};
MSG.list=function(p){
var out=[];
if(!p||p.retired)return out;
MSG.src.forEach(function(fn,i){
var m=null;
try{m=fn(p);}catch(e){warn('message',e);m=null;}
(Array.isArray(m)?m:[m]).forEach(function(x){if(x&&x.id&&typeof x.open==='function'){x.i=i;out.push(x);}});
});
out.sort(function(a,b){return(num(a.prio,5)-num(b.prio,5))||(a.i-b.i);});
return out;
};
MSG.clear=function(){MSG.src=[];};
function msgLine(p){
var L=MSG.list(p);
if(!L.length)return null;
var m=L[0],more=L.length-1;
var el=tap('pui-msgline pui-msgline--'+(m.kind||'message'),{'data-fid':'hub-msg','data-msg':m.id,
'aria-label':TC.dot(m.title)+' '+m.line+(more?'. '+more+' more waiting':'')},[
h('span','pui-msgline-ic',null,icon(m.icon||'news')),
h('span','pui-msgline-t',null,[h('b',null,{text:upper(m.title)}),h('small',null,{text:m.line})]),
more?h('span','pui-msgline-more num',{text:'+'+more}):null,
icon('next','pui-msgline-go')
],function(){try{m.open();}catch(e){warn('message open',e);}});
return el;
}
PUI._msgLine=msgLine;


function roundLabel(m,i){
if(isNum(m.round))return'R'+m.round;
var s=stageText(m.stage);
if(/SEMI/.test(s))return'SF';
if(/QUAL|PLAY/.test(s))return'Q';
if(/FINAL/.test(s))return'F';

if(/BIG MATCH/.test(s))return'BIG';
var m2= /^(?:ROUND|MATCH|GAME)\s*(\d+)/.exec(s);
return m2?'R'+m2[1]:String(i+1);
}
PUI._roundLabel=roundLabel;


function resultWord(r){
if(!r)return null;
if(r.won===true||r.result==='won'||r.result==='W')return{t:'WON',c:'won'};
if(r.drawn||r.result==='drawn'||r.result==='D')return{t:'DRAWN',c:'drawn'};
if(r.tied||r.result==='tied'||r.result==='T')return{t:'TIED',c:'tied'};
if(r.nr)return{t:'N/R',c:'nr'};
if(r.won===false||r.result==='lost'||r.result==='L')return{t:'LOST',c:'lost'};
return{t:'N/R',c:'nr'};
}


function chaseWords(o){
try{return TC.Match&&typeof TC.Match.chase==='function'?TC.Match.chase(o):null;}catch(e){return null;}
}


function testLine(t,m){
try{return t&&TC.UI&&typeof TC.UI.testLine==='function'?TC.UI.testLine(t,m):null;}catch(e){return null;}
}
function fxSub(stage,venue,home){
var parts=[],v=upper(venue),ha=home===true?'HOME':home===false?'AWAY':'';
if(stage&& !/^ROUND/.test(stage))parts.push(stage);
if(v&&v!==ha)parts.push(v);
if(ha)parts.push(ha);
return parts.join(' · ')||' ';
}

function figText(y){
if(!y)return'';
if(typeof y==='string')return y;
var parts=[];
var b=y.bat!==undefined?y.bat:y.batting,w=y.bowl!==undefined?y.bowl:y.bowling;
if(typeof b==='string')parts.push(b);else if(b&&typeof b==='object')parts.push(batFig(batState(b)));
if(typeof w==='string')parts.push(w);else if(w&&typeof w==='object')parts.push(bowlFig(bowlLine(w)));
return parts.join(' · ');
}



function dayBlock(date,dow,time){
var t=upper(date||''),m= /^(\d{1,2}) ([A-Z]{3,})$/.exec(t);
if(!m)return h('span','pui-fx-date num',{text:t||'TBC'});
return h('span','pui-fx-day num',{'aria-label':(dow?dow+' ':'')+t+(time?', '+time:'')},[dow?h('small','pui-fx-dow',{text:upper(dow)}):null,
h('b',null,{text:m[1]}),h('small',null,{text:m[2]}),time?h('small','pui-fx-time',{text:time}):null]);
}
BUILDERS.calendar=function(d){
var p=player(d),blocks=calendarBlocks(calendarOf(p,d)),season=pickNum(p,['season'],1);
var body=[];

var rvNow=null;
try{rvNow=TC.ProStories&&typeof TC.ProStories.rival==='function'?TC.ProStories.rival(p):null;}catch(e){rvNow=null;}
var showKey=rvNow&&rvNow.next?rvNow.next.key:null;

var reu=null;
try{reu=TC.ProClass&&typeof TC.ProClass.reunion==='function'?TC.ProClass.reunion(p):null;}catch(e){reu=null;}
if(reu)body.push(h('div','pui-cal-ahead pui-cal-reunion',null,calStrip(reu,false)));
if(!blocks.length)body.push(empty('No fixtures yet.','calendar'));
blocks.forEach(function(b){
var ms=arr(b.matches),done=ms.filter(function(m){return matchStatus(m)==='done';}).length;
var fmt=upper(b.format||(ms[0]&&ms[0].format)||'');
body.push(h('section','pui-calblock'+(b.ret?' is-ret':'')+(b.conv?' is-conv':''),{'aria-label':compName(b.competition)},[
h('div','pui-calblock-head',null,[
lowerThird(b.level||(ms[0]&&ms[0].level)||'club',compName(b.competition)||'Fixtures',b.status==='current'?'is-current':''),
h('span','pui-calblock-r num',null,[fmt?h('b',null,{text:fmt}):null,h('span',null,{text:(fmt?' · ':'')+done+'/'+ms.length+' PLAYED'})]),

b.comp&&TC.ProTablesUI&&typeof TC.ProTablesUI.blockButton==='function'?TC.ProTablesUI.blockButton(p,b.comp):null
]),

ms.length?h('i','pui-cal-prog',{'aria-hidden':'true',style:{'--cal-p':String(Math.round(done/ms.length*1000)/1000)}}):null,
b.note||b.result||b.when?h('p','sec-note pui-calnote',null,[b.when?h('b','pui-calwhen num',{text:str(b.when)}):null,[str(b.note),str(b.result)].filter(Boolean).join(' · ')]):null,

b.conv?h('p','pui-calconv',null,[icon('flag'),h('span',null,{text:'IN PLACE OF '+({TEST:'THE TESTS',ODI:'THE ODIS',T20I:'THE T20IS',TPL:'THE TPL',FC:'THE FOUR-DAY GAMES'}[b.conv]||'A FORMAT YOU LEFT')})]):null,

arr(b.ahead).length?h('div','pui-cal-ahead',null,arr(b.ahead).map(function(x){return calStrip(x,false);})):null,
ms.length||b.status==='done'||b.ret?null:h('p','pui-fx pui-fx--tbc',{text:'Fixtures to be announced.'}),

h('ol','pui-fxlist',null,ms.map(function(m,i){
var r=m.result&&typeof m.result==='object'?m.result:{won:m.won,tied:m.tied,drawn:m.drawn,text:typeof m.result==='string'?m.result:'',you:m.you};
var status=matchStatus(m),rw=status==='done'?resultWord(r):null;
var stage=stageText(m.stage),venue=venueName(m.venue),yours=status==='done'?figText(r.you):'';
var ha=m.home===true?'HOME':m.home===false?'AWAY':'';
var where=[stage&& !/^ROUND/.test(stage)?stage:'',upper(venue)!==ha?upper(venue):''].filter(Boolean).join(' · ');
return h('li','pui-fx pui-ev is-'+status+' tx-item',{'aria-current':status==='next'?'true':null,style:{'--i':String(Math.min(8,i))}},[
h('div','pui-ev-main',null,[

roundLabel(m,i)==='BIG'?h('span','pui-fx-no pui-fx-no--big',{role:'img','aria-label':'The Big Match'},icon('star')):h('span','pui-fx-no num',{text:roundLabel(m,i)}),
crest(m.opponent,'pui-fx-badge',b.level),
h('div','pui-fx-txt',null,[
h('b','pui-fx-opp',{text:'v '+upper(teamName(m.opponent)||'TBC')}),
h('span','pui-fx-sub',null,[showKey&&m.key===showKey&&status!=='done'?h('i','pui-ev-show',null,[icon('rival'),h('span',null,{text:'SHOWDOWN'})]):null,
ha?h('i','pui-ev-ha',{text:ha}):null,where||(ha?null:' ')]),

m.special?h('span','pui-fx-spc',null,[h('i','pui-ev-show pui-ev-spc pui-ev-spc--'+(m.special.tone||'lime'),null,[icon('calendar'),h('span',null,{text:upper(m.special.short||m.special.name)})]),
whyOf(m.special)?h('span','pui-fx-why',{text:whyOf(m.special)}):null]):null
]),
h('div','pui-fx-res',null,status==='done'&&rw?[h('b','pui-res pui-res--'+rw.c,{text:rw.t}),m.date?h('span','pui-fx-date num',{text:(m.dow?upper(m.dow)+' ':'')+upper(m.date)}):null]
:status==='next'?[h('b','pui-fx-next',{text:'NEXT UP'}),m.date?dayBlock(m.date,m.dow,m.time):null]
:status==='locked'?[icon('lock','pui-fx-lock')]
:status==='skipped'||status==='dropped'?[h('span',null,{text:'NOT PICKED'})]
:[dayBlock(m.date,m.dow,m.time)])
]),
status==='done'&&(yours||r.text)?h('div','pui-ev-foot',null,[
r.text?h('span','pui-ev-result',{text:str(r.text)}):null,
yours?h('b','pui-ev-you num',null,[h('small',null,{text:'YOU '}),yours]):null
]):null
]);
}))
]));
});
var el=panelScreen({title:'CALENDAR',cls:'pui-panel--calendar',scrollKey:'cal',body:body,
right:pill([h('small',null,{text:'SEASON'}),h('b','num',{text:String(season)})],'pui-season')});
el.__mounted=function(first){
if(!first)return;
var nx=el.querySelector('.pui-ev.is-next'),sc=el.querySelector('.pui-body');
if(!nx|| !sc)return;
var dy=(nx.getBoundingClientRect().top-sc.getBoundingClientRect().top)/zoomOf(sc);
if(dy>sc.clientHeight*0.6)sc.scrollTop+=dy-sc.clientHeight*0.3;
};
return el;
};


function matchesOf(s){
if(!s)return 0;
return Math.max(pickNum(s,['matches','m'],0),batLine(s.batting).m,bowlLine(s.bowling).m,fieldLine(s.fielding).m);
}
function seasonTeam(s){
var t=s.team||s.teams;
if(Array.isArray(t))return t.map(teamShort).join('/');
if(t)return teamShort(t);
return s.level?levelMeta(s.level).short:'\u2014';
}
function logEntry(e){
e=e||{};
var nested=e.batting!==undefined||e.bat!==undefined;
var b=e.batting&&typeof e.batting==='object'?e.batting:e.bat&&typeof e.bat==='object'?e.bat:nested?{}:e;
var runs=pickNum(b,['runs','r'],null);
var dnb= !!(b.dnb||e.dnb||runs===null);
var bw=e.bowling&&typeof e.bowling==='object'?e.bowling:e.bowl&&typeof e.bowl==='object'?e.bowl:null;
if(!bw&&(isNum(e.ballsBowled)||isNum(e.wkts)||isNum(e.wickets)||e.overs!==undefined)){
bw={balls:isNum(e.ballsBowled)?e.ballsBowled:oversToBalls(e.overs),runs:pickNum(e,['conceded','runsConceded'],0),wickets:pickNum(e,['wkts','wickets'],0)};
}
var bl=bw?bowlLine(bw):null;

var won=e.won===true||e.result==='won'||e.result==='W'?'W':e.drawn||e.result==='drawn'||e.result==='D'?'D'
:e.tied||e.result==='tied'||e.result==='T'?'T':e.nr?'NR':e.won===false||e.result==='lost'||e.result==='L'?'L':'\u2014';
return{
season:pickNum(e,['season'],null),format:upper(e.format||''),level:e.level||'',opp:e.opponent||e.opp||e.vs||'',oppShort:str(e.oppShort),
runs:runs,balls:pickNum(b,['balls','bf'],null),notOut: !!(b.notOut||b.no),dnb:dnb,

inns:Array.isArray(b.inns)&&b.inns.length>1?b.inns:null,fours:pickNum(b,['fours','4s'],0),sixes:pickNum(b,['sixes','6s'],0),
sim: !!(e.simulated||b.simulated),bowl:bl&&bl.balls>0?bl:null,ct:pickNum(e,['catches','ct'],pickNum(e.fielding,['catches'],0)),
dr:pickNum(e,['drops','dr'],pickNum(e.fielding,['drops'],0)),st:pickNum(e,['st','stumpings'],0),res:won
};
}

function innsOf(log){
var out=[];
log.forEach(function(e){
if(e.dnb)return;
if(e.inns)e.inns.forEach(function(x){var c={},k;for(k in e)c[k]=e[k];c.runs=num(x[0]);c.balls=x[1];c.notOut= !!x[2];c.inns=null;out.push(c);});
else out.push(e);
});
return out;
}
function milestonesOf(p,d){
if(d&&d.milestones)return arr(d.milestones);
var m=proFn('milestones',[p]);
return arr(m||(p&&p.milestones));
}
var BAT_COLS=[
{t:'M',v:function(r){return r.b.m;}},{t:'INNS',v:function(r){return r.b.inns;}},{t:'NO',v:function(r){return r.b.no;}},
{t:'RUNS',cls:'is-key',v:function(r){return fmtInt(r.b.runs);}},{t:'HS',v:function(r){return hsText(r.b.hs);}},
{t:'AVG',v:function(r){return fmtDec(r.b.avg,2);}},{t:'BF',v:function(r){return fmtInt(r.b.bf);}},
{t:'SR',v:function(r){return fmtDec(r.b.sr,2);}},{t:'100',v:function(r){return r.b.h100;}},

{t:'150',title:'150 or more',v:function(r){return r.b.h150||0;}},{t:'200',title:'200 or more',v:function(r){return r.b.h200||0;}},
{t:'50',v:function(r){return r.b.h50;}},
{t:'0',title:'Ducks',v:function(r){return r.b.ducks;}},{t:'4S',v:function(r){return r.b.fours;}},{t:'6S',v:function(r){return r.b.sixes;}}
];
var BOWL_COLS=[
{t:'M',v:function(r){return r.w.m||r.m;}},{t:'INNS',v:function(r){return r.w.inns;}},{t:'OVERS',v:function(r){return oversText(r.w.balls);}},
{t:'MDNS',v:function(r){return r.w.maidens;}},{t:'RUNS',v:function(r){return fmtInt(r.w.runs);}},{t:'WKTS',cls:'is-key',v:function(r){return r.w.wkts;}},
{t:'BBI',v:function(r){return bbiText(r.w.bbi);}},{t:'AVG',v:function(r){return fmtDec(r.w.avg,2);}},{t:'ECON',v:function(r){return fmtDec(r.w.econ,2);}},
{t:'SR',v:function(r){return fmtDec(r.w.sr,1);}},{t:'3W',v:function(r){return r.w.w3;}},{t:'5W',v:function(r){return r.w.w5;}}
];
var FIELD_COLS=[
{t:'M',v:function(r){return r.f.m||r.m;}},{t:'CT',cls:'is-key',v:function(r){return r.f.catches;}},
{t:'DROP',title:'Dropped catches',v:function(r){return r.f.drops;}},{t:'CT%',title:'Catches held',v:function(r){return isNum(r.f.pct)?Math.round(r.f.pct)+'%':'\u2014';}},
{t:'CT/M',v:function(r){var m=r.f.m||r.m;return m?fmtDec(r.f.catches/m,2):'\u2014';}}
];

var KEEP_COLS=[
{t:'M',v:function(r){return r.f.m||r.m;}},{t:'CT',v:function(r){return r.f.catches;}},
{t:'ST',title:'Stumpings',v:function(r){return r.f.stumpings;}},{t:'DIS',cls:'is-key',title:'Dismissals',v:function(r){return r.f.dismissals;}},
{t:'DROP',title:'Dropped catches',v:function(r){return r.f.drops;}},
{t:'DIS/M',v:function(r){var m=r.f.kept||r.f.m||r.m;return m?fmtDec(r.f.dismissals/m,2):'\u2014';}},
{t:'BYES',v:function(r){return r.f.byes;}}
];
function statRow(labelText,s,cls){
s=s||{};
return{label:labelText,m:matchesOf(s),b:batLine(s.batting),w:bowlLine(s.bowling),f:fieldLine(s.fielding),__cls:cls||''};
}

function uiFx(){var F=TC.UI&&TC.UI.fx;return F&&typeof F.countUp==='function'?F:null;}
function rollNums(root){
var F=uiFx();
if(F){
[].forEach.call(root.querySelectorAll('[data-roll]'),function(el){
var to=Number(el.getAttribute('data-roll')),dp=Number(el.getAttribute('data-dp')||0),txt=el.textContent;
if(isNum(to))F.countUp(el,to,{ms:420,fmt:function(v){return Math.abs(v-to)<1e-9?txt:dp?v.toFixed(dp):fmtInt(v);}});
});
return;
}
if(reducedMotion())return;
var list=root.querySelectorAll('[data-roll]'),t0=0;
if(!list.length)return;
var items=[].map.call(list,function(el){return{el:el,to:Number(el.getAttribute('data-roll')),dp:Number(el.getAttribute('data-dp')||0),txt:el.textContent};});
items.forEach(function(it){if(isNum(it.to))it.el.textContent=it.dp?(0).toFixed(it.dp):'0';});
function step(t){
if(!t0)t0=t;
var k=clamp((t-t0)/420,0,1),e=1-Math.pow(1-k,3);
items.forEach(function(it){if(isNum(it.to))it.el.textContent=k>=1?it.txt:it.dp?(it.to*e).toFixed(it.dp):fmtInt(it.to*e);});
if(k<1)raf(step);
}
raf(step);
}

function headCard(value,dp,lbl,sub,cls,i){
var shown=isNum(value)?(dp?value.toFixed(dp):fmtInt(value)):str(value)||'\u2014';


if(sub)sub=str(sub).replace(/ · /g,'\u00a0· ').replace(/ × /g,'\u00a0×\u00a0').replace(/(\d%?) (?=[A-Z])/g,'$1\u00a0');
return h('div','pui-hcard tx-item '+(cls||''),{style:{'--i':String(i||0)}},[
h('small','pui-hcard-l',{text:lbl}),
h('b','pui-hcard-v num',{text:shown,'data-roll':isNum(value)?String(value):null,'data-dp':dp?String(dp):null}),
sub?h('span','pui-hcard-s num',{text:sub}):null
]);
}

BUILDERS.stats=function(d){
var p=player(d);
var ui=S.ui.stats||(S.ui.stats={tab:'batting',format:'all',level:'all',comp:'all',all:false});
var filt=canFilter(p,d);
if(!filt){ui.format='all';ui.level='all';ui.comp='all';}
if(!ui.comp||(ui.comp!=='all'&& !arr(proFn('statComps',[p])).some(function(c){return c.id===ui.comp;})))ui.comp='all';
var st=statsFor(p,d,ui)||{};
function set(k,v){ui[k]=v;refresh();}
var sub=null;
if(filt){
var fmtStats=FORMATS.map(function(f){return{id:f,s:statsFor(p,d,{format:f,level:ui.level,comp:ui.comp})};});
var lvlStats=LEVELS.map(function(L){return{id:L.id,name:L.short,s:statsFor(p,d,{format:ui.format,level:L.id,comp:ui.comp})};})
.filter(function(L){return(L.id!=='school'&&L.id!=='A'&&L.id!=='u19')||matchesOf(statsFor(p,d,{level:L.id}));});
sub=h('div','pui-filters',null,[
chipRow([{id:'all',label:'ALL FORMATS'}].concat(fmtStats.map(function(f){return{id:f.id,label:f.id,disabled: !matchesOf(f.s)};})),ui.format,function(id){set('format',id);},'Format'),
chipRow([{id:'all',label:'ALL LEVELS'}].concat(lvlStats.map(function(L){return{id:L.id,label:L.name,disabled: !matchesOf(L.s)};})),ui.level,function(id){set('level',id);},'Level'),
compChips(p,ui,set)
]);
}
var B=batLine(st.batting),W=bowlLine(st.bowling),F=fieldLine(st.fielding),M=matchesOf(st),body=[];
if(!M&& !B.inns&& !W.balls){
body.push(empty(ui.format!=='all'||ui.level!=='all'||ui.comp!=='all'?'No matches for these filters.':'No matches yet.','stats'));
}else{
var won=pickNum(st,['won'],null);
body.push(h('p','pui-hline num',{text:fmtInt(M)+' '+plural(M,'MATCH','MATCHES')+(isNum(won)?' · '+fmtInt(won)+' WON':'')+(isNum(st.potm)&&st.potm?' · '+st.potm+' × POTM':'')}));
body.push(h('div','pui-hcards',null,[
headCard(B.runs,0,'RUNS',B.inns+' '+plural(B.inns,'INNS','INNS')+' · HS '+hsText(B.hs),'is-bat',0),
headCard(isNum(B.avg)?B.avg:'\u2014',2,'AVERAGE',B.h50+' × 50 · '+B.h100+' × 100','is-bat',1),
headCard(isNum(B.sr)?B.sr:'\u2014',1,'STRIKE RATE',fmtInt(B.bf)+' BALLS · '+fmtInt(B.sixes)+(B.sixes===1?' SIX':' SIXES'),'is-bat',2),
headCard(W.wkts,0,'WICKETS','BEST '+bbiText(W.bbi)+(W.w5?' · '+W.w5+' × 5W':''),'is-bowl',3),
headCard(isNum(W.econ)&&W.balls?W.econ:'\u2014',2,'ECONOMY',oversText(W.balls)+' OVERS','is-bowl',4),
keeperOf(p)?headCard(F.dismissals,0,'DISMISSALS',F.catches+' CT · '+F.stumpings+' ST'+(F.chances?' · '+Math.round(num(F.pct,0))+'% HELD':''),'is-field',5)
:headCard(F.catches,0,'CATCHES',F.chances?Math.round(num(F.pct,0))+'% HELD · '+F.drops+' '+plural(F.drops,'DROP'):'CLEAN HANDS SO FAR','is-field',5)
]));
body.push(btn('btn-secondary btn-block pui-more-stats',[h('span',null,{text:'VIEW FULL STATS'}),icon('next')],function(){open('stats_full',{});},{fid:'full'}));


if(BUILDERS.book)body.push(btn('btn-secondary btn-block btn-2l pui-more-stats pui-mybook',[icon('book'),h('span','btn-2l-t',null,[h('span',null,{text:'MY BOOK'}),
h('small',null,{text:'BESTS\u00a0· SPLITS: BY PHASE, V PACE, V SPIN'})]),icon('next')],function(){open('book',{});},{fid:'mybook',label:'My book: bests, partnerships, milestones and splits'}));

if(BUILDERS.scorer)body.push(btn('btn-secondary btn-block btn-2l pui-more-stats pui-askscorer',[icon('pencil'),h('span','btn-2l-t',null,[h('span',null,{text:'ASK THE SCORER'}),
h('small',null,{text:'WHEN DID I LAST SCORE A HUNDRED?'})]),icon('next')],function(){open('scorer',{});},{fid:'askscorer',label:'Ask the scorer about your career'}));

if(TC.LeaderboardsUI&&typeof TC.LeaderboardsUI.open==='function')body.push(btn('btn-secondary btn-block pui-more-stats',[icon('rank'),h('span',null,{text:'LEADERBOARDS'}),icon('next')],function(){
TC.LeaderboardsUI.open(undefined,{kind:'career_runs',dif:proFn('difficulty',[p])||'normal'});
},{fid:'leaderboards'}));
var rawLog=arr(st.log).slice();
if(rawLog.length>1&&isNum(rawLog[0].n)&&isNum(rawLog[rawLog.length-1].n))rawLog.sort(function(a,b){return a.n-b.n;});
var log=rawLog.map(logEntry),batted=innsOf(log).slice(-10),spells=log.filter(function(e){return e.bowl;}).slice(-10);
if(batted.length||spells.length){
body.push(label('FORM'));
body.push(h('div','pui-sparks tx-item',{style:{'--i':'6'}},[
spark('LAST '+batted.length+' '+plural(batted.length,'INNINGS','INNINGS'),batted.map(function(e){return e.runs;}),'bat'),
spells.length?spark('LAST '+spells.length+' '+plural(spells.length,'SPELL'),spells.map(function(e){return e.bowl.wkts;}),'bowl'):null
]));
}
}


var schoolName=p&&p.school&&p.school.name?str(p.school.name):'';
var fmtProfile=arr(proFn('formatsProfile',[p]));
body.push(h('dl','pui-profile',null,[
h('div','pui-profile-r',null,[h('dt',null,{text:'SCHOOL'}),h('dd',null,{text:schoolName?upper(schoolName):'\u2014'})]),
p&&p.homeCity?h('div','pui-profile-r',null,[h('dt',null,{text:'HOME TOWN'}),h('dd',null,{text:upper(p.homeCity)})]):null,

fmtProfile.length?h('div','pui-profile-r',null,[h('dt',null,{text:'FORMATS'}),h('dd',null,{text:fmtProfile.map(function(x){return x.text;}).join(' · ')})]):null,

TC.ProXroadsUI&&typeof TC.ProXroadsUI.profileRows==='function'?TC.ProXroadsUI.profileRows(p):null
]));
var ms=milestonesOf(p,d).filter(function(m){return m&&m.done!==false;});
if(ms.length){
body.push(label('LATEST MILESTONES',h('span','pui-label-note num',{text:ms.length+' IN ALL'})));
body.push(h('ul','pui-miles',null,ms.slice(-3).reverse().map(function(m){
return h('li','pui-mile is-done',null,[h('span','pui-mile-ic',null,icon('medal')),
h('div','pui-mile-txt',null,[h('b',null,{text:str(m.text||m.title||m.label)}),m.season?h('span','num',{text:'SEASON '+m.season}):null])]);
})));
}
var el=panelScreen({title:'STATS BOOK',cls:'pui-panel--stats pui-panel--stathead',scrollKey:'statshead',sub:sub,subCls:filt?'has-filters':'',body:body,
right:nameEl('span','pui-head-name',upper(surname(playerName(p))))});
el.__mounted=function(first){if(first)rollNums(el);};
return el;
};
BUILDERS.stats_full=function(d){
var p=player(d);
var ui=S.ui.stats||(S.ui.stats={tab:'batting',format:'all',level:'all',comp:'all',all:false});
if(d.tab&& !d.__tabApplied){ui.tab=d.tab;d.__tabApplied=true;}
if(!d.__fresh){d.__fresh=true;if(!d.tab)ui.tab=ui.tab||'batting';ui.all=false;}
var filt=canFilter(p,d);
if(!filt){ui.format='all';ui.level='all';ui.comp='all';}
if(!ui.comp||(ui.comp!=='all'&& !arr(proFn('statComps',[p])).some(function(c){return c.id===ui.comp;})))ui.comp='all';
var st=statsFor(p,d,ui)||{};
var tab=ui.tab,season=pickNum(p,['season'],null);
function set(k,v){ui[k]=v;refresh();}


var fmtStats=FORMATS.map(function(f){return{id:f,s:filt?statsFor(p,d,{format:f,level:ui.level,comp:ui.comp}):null};});
var lvlStats=LEVELS.map(function(L){return{id:L.id,name:L.short,s:filt?statsFor(p,d,{format:ui.format,level:L.id,comp:ui.comp}):null};})
.filter(function(L){return(L.id!=='school'&&L.id!=='A'&&L.id!=='u19')||(filt&&matchesOf(statsFor(p,d,{level:L.id})));});
var sub=[segmented([{id:'batting',label:'BATTING'},{id:'bowling',label:'BOWLING'},{id:'fielding',label:'FIELDING'}],tab,function(id){set('tab',id);},'Stats','pui-tabs')];
if(filt){
sub.push(h('div','pui-filters',null,[
chipRow([{id:'all',label:'ALL FORMATS'}].concat(fmtStats.map(function(f){return{id:f.id,label:f.id,disabled: !matchesOf(f.s)};})),ui.format,function(id){set('format',id);},'Format'),
chipRow([{id:'all',label:'ALL LEVELS'}].concat(lvlStats.map(function(L){return{id:L.id,label:L.name,disabled: !matchesOf(L.s)};})),ui.level,function(id){set('level',id);},'Level'),
compChips(p,ui,set)
]));
}

var body=[];
var B=batLine(st.batting),W=bowlLine(st.bowling),F=fieldLine(st.fielding),M=matchesOf(st);
if(!M&& !B.inns&& !W.balls){
body.push(empty(ui.format!=='all'||ui.level!=='all'||ui.comp!=='all'?'No matches for these filters.':'No matches yet.','stats'));
}else{

var tiles;
if(tab==='batting')tiles=[statTile(fmtInt(B.runs),'RUNS',B.inns+' INNS'),statTile(fmtDec(B.avg,2),'AVERAGE',B.no+' NOT OUT'),statTile(fmtDec(B.sr,1),'STRIKE RATE',fmtInt(B.bf)+' '+plural(B.bf,'BALL')),statTile(hsText(B.hs),'HIGHEST',B.h100+' × 100 · '+B.h50+' × 50'+(B.h150?' · '+B.h150+' × 150+':''))];
else if(tab==='bowling')tiles=[statTile(String(W.wkts),'WICKETS',oversText(W.balls)+' OVERS'),statTile(fmtDec(W.avg,2),'AVERAGE',fmtInt(W.runs)+' '+plural(W.runs,'RUN')),statTile(fmtDec(W.econ,2),'ECONOMY',W.maidens+' '+plural(W.maidens,'MAIDEN')),statTile(bbiText(W.bbi),'BEST',W.w3+' × 3W · '+W.w5+' × 5W')];
else if(keeperOf(p))tiles=[statTile(String(F.dismissals),'DISMISSALS',(F.kept||F.m||M)?fmtDec(F.dismissals/(F.kept||F.m||M),2)+' A MATCH KEPT':null),
statTile(String(F.catches),'CATCHES',F.drops+' '+plural(F.drops,'DROP')),statTile(String(F.stumpings),'STUMPINGS',null),statTile(String(F.byes),'BYES',(F.kept||0)+' '+plural(F.kept||0,'MATCH','MATCHES')+' KEPT')];
else tiles=[statTile(String(F.catches),'CATCHES',(F.m||M)?fmtDec(F.catches/(F.m||M),2)+' PER MATCH':null),statTile(String(F.drops),'DROPPED',F.chances+' '+plural(F.chances,'CHANCE')),statTile(isNum(F.pct)?Math.round(F.pct)+'%':'\u2014','CATCHES HELD',null),statTile(String(F.m||M),'MATCHES',null)];
body.push(h('div','pui-stats pui-stats--'+tiles.length,null,tiles));


var rows=[];
if(filt&&ui.format==='all')fmtStats.forEach(function(f){if(matchesOf(f.s))rows.push(statRow(f.id,f.s));});
else if(filt&&ui.level==='all')lvlStats.forEach(function(L){if(matchesOf(L.s))rows.push(statRow(L.name,L.s));});
var totalLabel=ui.comp!=='all'?compLabel(p,ui.comp)+(ui.format!=='all'?' '+ui.format:''):ui.format!=='all'&&ui.level!=='all'?ui.format+' '+levelMeta(ui.level).short:ui.format!=='all'?ui.format:ui.level!=='all'?levelMeta(ui.level).short:'CAREER';
if(rows.length!==1)rows.push(statRow(totalLabel,st,'is-total'));
var cols=tab==='batting'?BAT_COLS:tab==='bowling'?BOWL_COLS:keeperOf(p)?KEEP_COLS:FIELD_COLS;
body.push(label(ui.format==='all'?'BY FORMAT':'BY LEVEL'));
body.push(table([{t:'',v:function(r){return r.label;}}].concat(cols),rows,{key:'car-'+tab,total:function(r){return r.__cls==='is-total';},label:'Career breakdown'}));

var cRows=[];
if(filt&&ui.comp==='all')arr(proFn('statComps',[p,{format:ui.format!=='all'?ui.format:null,level:ui.level!=='all'?ui.level:null}])).forEach(function(c){
var cs=statsFor(p,d,{format:ui.format,level:ui.level,comp:c.id});
if(matchesOf(cs))cRows.push(statRow(c.label,cs));
});
if(cRows.length>1){
body.push(label('BY COMPETITION'));
body.push(table([{t:'',v:function(r){return r.label;}}].concat(cols),cRows,{key:'comp-'+tab,label:'By competition'}));
}


var seasons=arr(st.seasons);
var cur=function(s){return season!==null&&pickNum(s,['season'],-1)===season;};
var last=seasons.slice(-8);

var rawLog=arr(st.log).slice();
if(rawLog.length>1&&isNum(rawLog[0].n)&&isNum(rawLog[rawLog.length-1].n))rawLog.sort(function(a,b){return a.n-b.n;});
var log=rawLog.map(logEntry);
var batted=innsOf(log).slice(-10);
var runsChart=barChart('RUNS PER SEASON',last.map(function(s){return{label:'S'+pickNum(s,['season'],0),value:batLine(s.batting||s).runs,hi:cur(s)};}),{cls:'is-runs',none:'No seasons on the board yet.'});
var formChart=lineChart('FORM · LAST '+batted.length+' '+plural(batted.length,'INNINGS','INNINGS'),batted.map(function(e){return{value:e.runs,notOut:e.notOut,label:e.oppShort||(e.opp?teamShort(e.opp):'')};}),{avg:B.avg,none:'No innings yet. Pads are on, though.'});
var wktChart=barChart('WICKETS PER SEASON',last.map(function(s){return{label:'S'+pickNum(s,['season'],0),value:bowlLine(s.bowling||s).wkts,hi:cur(s)};}),{cls:'is-wkts',none:'No overs bowled yet.'});
body.push(label('GRAPHS'));
body.push(h('div','pui-charts',null,tab==='bowling'?[wktChart,runsChart,formChart]:[runsChart,formChart,wktChart]));


if(seasons.length){
var sc=tab==='batting'?[
{t:'M',v:function(s){return batLine(s.batting||s).m||matchesOf(s);}},{t:'INNS',v:function(s){return batLine(s.batting||s).inns;}},
{t:'RUNS',cls:'is-key',v:function(s){return fmtInt(batLine(s.batting||s).runs);}},{t:'HS',v:function(s){return hsText(batLine(s.batting||s).hs);}},
{t:'AVG',v:function(s){return fmtDec(batLine(s.batting||s).avg,2);}},{t:'SR',v:function(s){return fmtDec(batLine(s.batting||s).sr,1);}},
{t:'50',v:function(s){return batLine(s.batting||s).h50;}},{t:'100',v:function(s){return batLine(s.batting||s).h100;}}
]:tab==='bowling'?[
{t:'M',v:function(s){return bowlLine(s.bowling||s).m||matchesOf(s);}},{t:'OVERS',v:function(s){return oversText(bowlLine(s.bowling||s).balls);}},
{t:'WKTS',cls:'is-key',v:function(s){return bowlLine(s.bowling||s).wkts;}},{t:'BBI',v:function(s){return bbiText(bowlLine(s.bowling||s).bbi);}},
{t:'AVG',v:function(s){return fmtDec(bowlLine(s.bowling||s).avg,2);}},{t:'ECON',v:function(s){return fmtDec(bowlLine(s.bowling||s).econ,2);}}
]:[
{t:'M',v:function(s){return fieldLine(s.fielding||s).m||matchesOf(s);}},{t:'CT',cls:'is-key',v:function(s){return fieldLine(s.fielding||s).catches;}},
{t:'DROP',v:function(s){return fieldLine(s.fielding||s).drops;}}
].concat(keeperOf(p)?[{t:'ST',title:'Stumpings',v:function(s){return fieldLine(s.fielding||s).stumpings;}}]:[]);
body.push(label('SEASON BY SEASON'));
body.push(table([{t:'SEASON',v:function(s){return'S'+pickNum(s,['season'],0)+(isNum(s.age)?' · '+s.age:'');}},{t:'TEAM',cls:'is-txt',v:seasonTeam}].concat(sc),
seasons.slice().reverse(),{key:'sea-'+tab,hi:cur,tall:true,label:'Season by season'}));
}


var logRows=log.slice().reverse().filter(function(e){return tab==='batting'? !e.dnb:tab==='bowling'? !!e.bowl:true;});
if(logRows.length){
var shown=ui.all?logRows:logRows.slice(0,10);
var lc=[{t:'S',v:function(e){return e.season!==null?'S'+e.season:'\u2014';}},{t:'VS',cls:'is-txt',v:function(e){return e.oppShort||(e.opp?teamShort(e.opp):'\u2014');}},{t:'FMT',v:function(e){return e.format||'\u2014';}}];
if(tab==='batting')lc=lc.concat([{t:'R',cls:'is-key',v:function(e){return(e.inns?e.inns.map(function(x){return x[0]+(x[2]?'*':'');}).join(' & '):e.runs+(e.notOut?'*':''))+(e.sim?'·':'');}},{t:'B',v:function(e){return e.balls;}},{t:'4S',v:function(e){return e.fours;}},{t:'6S',v:function(e){return e.sixes;}}]);
else if(tab==='bowling')lc=lc.concat([{t:'O',v:function(e){return oversText(e.bowl.balls);}},{t:'R',v:function(e){return e.bowl.runs;}},{t:'W',cls:'is-key',v:function(e){return e.bowl.wkts;}},{t:'ECON',v:function(e){return fmtDec(e.bowl.econ,2);}}]);
else lc=lc.concat([{t:'CT',cls:'is-key',v:function(e){return e.ct;}},{t:'DROP',v:function(e){return e.dr;}}].concat(keeperOf(p)?[{t:'ST',v:function(e){return e.st;}}]:[]));
lc.push({t:'RES',v:function(e){return h('span','pui-res pui-res--'+({W:'won',L:'lost',T:'tied',D:'drawn'}[e.res]||'nr'),{text:e.res});}});
body.push(label(tab==='bowling'?'RECENT SPELLS':'RECENT INNINGS',h('span','pui-label-note num',{text:shown.length+' OF '+logRows.length})));
body.push(table(lc,shown,{key:'log-'+tab,compact:true,label:'Recent matches'}));
if(logRows.length>10)body.push(btn('btn-ghost btn-sm pui-more',ui.all?'SHOW LAST 10':'SHOW ALL '+logRows.length,function(){set('all',!ui.all);}));
if(tab==='batting'&&logRows.some(function(e){return e.sim;}))body.push(h('p','sec-note pui-fine',{text:'· simulated innings (you pressed SIM; the scorer still wrote it down).'}));
}
}


var ms=milestonesOf(p,d);
if(ms.length){
body.push(label('MILESTONES'));
body.push(h('ul','pui-miles',null,ms.map(function(m){
var done=m.done!==false&& !(isNum(m.progress)&&isNum(m.target)&&m.progress<m.target);
var meta=[m.season?'SEASON '+m.season:'',m.format?upper(m.format):'',m.level?levelMeta(m.level).short:'',m.date?upper(m.date):''].filter(Boolean).join(' · ');
return h('li','pui-mile'+(done?' is-done':''),null,[
h('span','pui-mile-ic',null,icon(m.icon&&I[m.icon]?m.icon:done?'medal':'lock')),
h('div','pui-mile-txt',null,[h('b',null,{text:str(m.text||m.title||m.label)}),meta?h('span','num',{text:meta}):null,
!done&&isNum(m.progress)&&isNum(m.target)?h('span','pui-mile-prog',null,[meter(m.progress/m.target),h('small','num',{text:fmtInt(m.progress)+' / '+fmtInt(m.target)})]):null])
]);
})));
}
return panelScreen({title:'FULL STATS',cls:'pui-panel--stats panel--wide',scrollKey:'stats',sub:sub,subCls:filt?'has-filters':'',body:body,
right:nameEl('span','pui-head-name',upper(surname(playerName(p))))});
};














function costOf(d,v,key){
if(d&&typeof d.cost==='function'){var c=d.cost(v,key);if(isNum(c))return c;}
var P=TC.Pro;
if(P&&typeof P.pointCost==='function'){
try{var probe={ratings:{}};probe.ratings[key]=v;var c2=P.pointCost(probe,key);if(isNum(c2))return c2;}catch(e){}
}
if(P&&typeof P.skillCost==='function'){try{var c3=P.skillCost(v,key);if(isNum(c3))return c3;}catch(e){}}
return v>=85?3:v>=70?2:1;
}

function costSteps(d){
var out=[],prev=costOf(d,1,'timing');
for(var v=2;v<99;v++){var c=costOf(d,v,'timing');if(c!==prev){out.push({at:v,cost:c});prev=c;}}
return out;
}
var SC_TABS=[{id:'batting',label:'BATTING'},{id:'bowling',label:'BOWLING'},{id:'fielding',label:'FIELDING'}];
var SC_KEYS={batting:['timing','power','placement','vsPace','vsSpin','temperament'],bowling:['accuracy','pace','movement','variation','stamina'],
fielding:['catching']};

function scTier(v){return v>=85?'elite':v>=75?'gold':v>=65?'lime':v>=55?'cyan':v>=40?'base':'raw';}
function scMeta(key){
for(var i=0;i<RATINGS.length;i++)if(RATINGS[i].key===key)return RATINGS[i];
return{key:key,label:upper(key),group:'batting',line:''};
}
function scTabOf(key){if(key==='keeping')return'fielding';for(var t in SC_KEYS)if(SC_KEYS[t].indexOf(key)>=0)return t;return'batting';}

function scKeysOf(p,tab){return tab==='fielding'&&keeperOf(p)?['keeping'].concat(SC_KEYS.fielding):SC_KEYS[tab];}

function topKmh(style,pace){
var T=TC.Config&&TC.Config.BOWLER_TYPES,st=PD().STYLES&&PD().STYLES[style];
var type=st?st.type:(style==='offspin'||style==='legspin'?'spin':style==='fast'?'fast':'medium');
var cfg=T&&T[type]?T[type].speed:type==='fast'?[35.5,40.5]:type==='spin'?[21,24.5]:[30,34];
return Math.round((cfg[0]+(cfg[1]-cfg[0])*clamp(num(pace,40),0,99)/99)*3.6);
}

function variationsFor(p){
var B=TC.BowlMode;
if(B&&typeof B.variations==='function'){try{var v=B.variations(p.style,p.ratings);if(Array.isArray(v)&&v.length)return v;}catch(e){}}
var spin=p.style==='offspin'||p.style==='legspin',vr=num(p.ratings&&p.ratings.variation,30);
var list=spin?[['stock','STOCK',0],['flight','FLIGHTED',15],['quicker','QUICKER',25],['arm','ARM BALL',35],['wrong',p.style==='legspin'?'GOOGLY':'DOOSRA',55]]
:[['stock','STOCK',0],['bouncer','BOUNCER',0],['yorker','YORKER',25],['outswing','OUT-SWING',30],['inswing','IN-SWING',40],['slower','SLOWER',45],
['offcutter','OFF-CUTTER',50],['legcutter','LEG-CUTTER',60],['wideyorker','WIDE YORKER',62]];
return list.map(function(x){return{id:x[0],name:x[1],short:x[1],unlock:x[2],locked:vr<x[2]};});
}


function skillShort(p,key,v){

var sf= !nestedRatings(p)&&TC.Pro&&typeof TC.Pro.skillFeel==='function'?(function(){try{return TC.Pro.skillFeel(p,key,v);}catch(e){return null;}})():null;
if(sf&&sf.text)return sf.text;
var Sim=TC.Sim,m=null,spin=p.style==='offspin'||p.style==='legspin';
if(Sim&&typeof Sim.batMods==='function'&&SC_KEYS.batting.indexOf(key)>=0){
try{
var r=flatRatings(p),o={};
for(var k in r)o[k]=r[k];
o[key]=v;
m=Sim.batMods(o,key==='vsSpin'?'spin':'fast',50);
}catch(e){m=null;}
}
switch(key){

case'timing':return'EASIER PERFECT AND GOOD';
case'vsPace':return'EASIER TIMING V PACE';
case'vsSpin':return'EASIER TIMING V SPIN';
case'power':return'HITS CARRY FURTHER';
case'placement':return'TIGHTER SHOT SPREAD';
case'temperament':if(m)return(num(m.edgeMul,1)<=1?'FEWER EDGES':'MORE EDGES')+(m.nerve?' · ICE COOL':' · ICE COOL AT 70');break;
case'accuracy':return'A STRAIGHTER LINE AND LENGTH';
case'pace':return'TOP SPEED '+topKmh(p.style,v)+' KM/H';

case'keeping':return'MORE TIME FOR A STUMPING';
case'movement':return(v<34?'A LITTLE ':v<67?'SOME ':'BIG ')+(spin?'TURN':'SWING AND SEAM');
case'variation':
var vs=variationsFor(p),have=vs.filter(function(x){return!x.locked&&x.id!=='stock';}).length;
var nxt=vs.filter(function(x){return x.locked;}).sort(function(a,b){return a.unlock-b.unlock;})[0];
if(!nxt)return have+' TRICKS · EVERY ONE UNLOCKED';
var nm=upper(nxt.short||nxt.name);
return have+' '+plural(have,'TRICK')+' · '+(nm.length<=11?nm+' AT ':'NEXT AT ')+nxt.unlock;
case'stamina':var ov=Math.round(2+7*v/99);return'FULL PACE FOR '+ov+' '+plural(ov,'OVER');
case'catching':return'DIVING RANGE '+(1.6+3.4*v/99).toFixed(1)+' M';
}
return upper(scMeta(key).line||'');
}


function scPlanOf(p){
var P=TC.Pro;
if(!P||typeof P.spendPlan!=='function'|| !p|| !p.ratings||p.retired||nestedRatings(p))return null;
try{return P.spendPlan(p);}catch(e){warn('spendPlan',e);return null;}
}

function scSnap(p){
var P=TC.Pro;
if(P&&typeof P.spendSnapshot==='function'){try{return P.spendSnapshot(p);}catch(e){}}
var r={};
for(var k in p.ratings)if(hasOwn.call(p.ratings,k))r[k]=p.ratings[k];
return{points:p.points,pointsSpent:p.pointsSpent,ratings:r};
}

function scPerTab(steps,gains){
var out={batting:0,bowling:0,fielding:0},k;
arr(steps).forEach(function(s){out[scTabOf(s.key)]+=s.n;});
if(gains)for(k in gains)if(hasOwn.call(gains,k))out[scTabOf(k)]+=gains[k].to-gains[k].from;
return out;
}

function scTabFor(per,cur){
if(per[cur])return cur;
var best=cur,bn=0;
SC_TABS.forEach(function(t){if(per[t.id]>bn){bn=per[t.id];best=t.id;}});
return best;
}

function scPlanWhy(plan){
var g=arr(plan&&plan.groups),bat=g.indexOf('batting')>=0,bowl=g.indexOf('bowling')>=0;
if(bat&&bowl)return'Your weakest skills first. The ones your role needs most are marked.';
if(bat)return'Your weakest skills first. No bowling: batters don\'t bowl here.';
return'Your weakest skills first. No batting: you bat at the tail.';
}



function starsText(n){n=clamp(Math.round(num(n)),0,3);return'\u2605\u2605\u2605'.slice(0,n)+'\u2606\u2606\u2606'.slice(0,3-n);}
function scNetsLine(trn){
return trn.reason==='today'?'Banked for this match. The coach says go home.':trn.reason==='retired'?'The nets are closed: you have retired.'
:trn.capped?'This season\'s nets points are in. Any more count next season.':'You can do one drill before each match.';
}
function scCanDrill(){var PF=TC.ProFlow;return!!(PF&&typeof PF.canDrill==='function'&&PF.canDrill());}
function scNets(p){
var trn=proFn('training',[p]);
if(!trn|| !trn.skills)return null;
var can=scCanDrill(),any=false,k;
for(k in trn.skills)if(hasOwn.call(trn.skills,k)&&(trn.skills[k].xp||trn.skills[k].gained))any=true;
if(!can&& !any&& !arr(trn.drills).some(function(x){return x.best>0;}))return null;
var sea=trn.season||{};
var short=trn.reason==='today'?'BANKED FOR THIS MATCH':trn.reason==='retired'?'CLOSED FOR GOOD':trn.capped?'SEASON\'S POINTS ARE IN':'ONE DRILL BEFORE EACH MATCH';
return tap('sc-nets'+(trn.open&&can?' is-open':''),{'data-fid':'nets','aria-label':(can?'Train in the nets':'The nets')+': '+scNetsLine(trn)},[
h('span','sc-nets-ic',null,icon('nets')),
h('span','sc-nets-t',null,[h('b',null,{text:can?'TRAIN IN THE NETS':'THE NETS'}),h('small',null,{text:short})]),
h('span','sc-nets-n',null,[h('b','num',{text:num(sea.pts)+'/'+num(sea.cap)}),h('small',null,{text:'THIS SEASON'})]),
icon('next')
],function(){scNetsSheet(p);});
}
function scNetsSheet(p){
var trn=proFn('training',[p]);
if(!trn|| !trn.skills)return;
var can=scCanDrill(),sea=trn.season||{};
var xpRows=SC_KEYS.batting.concat(trn.skills.keeping?['keeping']:[]).filter(function(k){return trn.skills[k];}).map(function(k){
var s=trn.skills[k],m=scMeta(k);
return h('li','sc-nx',null,[h('b',null,{text:m.label}),h('small','num',{text:Math.round(num(s.xp))+'/'+num(s.need)+' XP'+(s.gained?' · +'+s.gained:'')}),
meter(s.pct,'sc-nx-m',m.label+': nets XP towards the next point')]);
});
var drills=arr(trn.drills).map(function(x){
var kids=[h('span','sc-drill-t',null,[h('b',null,{text:x.name}),h('small',null,{text:arr(x.skills).slice(0,3).map(function(k){return scMeta(k).label;}).join(' · ')})]),
h('span','sc-drill-st'+(x.best?' is-on':''),{text:starsText(x.best),'aria-label':x.best+' of 3 stars'})];
if(!can)return h('li','sc-drill',null,kids);
return h('li',null,tap('sc-drill is-go',{'data-fid':'drill-'+x.id,'aria-label':'Train '+x.name+' in the nets'},kids.concat([icon('next')]),function(){
closeModal(true);
act('onDrill',[x.id],function(){toast({text:'Couldn\u2019t open the nets. Try again.'});});
}));
});
var box=h('div','sc-netsheet',null,[
h('h3','pui-celebs-t',{text:'THE NETS'}),
h('p','sec-note',{text:scNetsLine(trn)+' '+num(sea.pts)+' of '+num(sea.cap)+' rating points from the nets this season.'}),
label('NETS XP TOWARDS THE NEXT POINT'),
h('ul','sc-nx-list',null,xpRows),
label(can?'PICK A DRILL':'THE DRILLS'),
h('ul','sc-drills',null,drills)
]);
openModal(box,{cls:'pui-modal-card--nets',label:'The nets',onClose:function(){later(refresh,0);}});
}

function scFieldRec(p,d){
var st=statsFor(p,d,{})||{},f=fieldLine(st.fielding||{});
return h('div','sc-frec',{'aria-label':'Fielding record'},[
h('span',null,[h('small',null,{text:'CATCHES'}),h('b','num',{text:fmtInt(f.catches)})]),
h('span',null,[h('small',null,{text:'DROPPED'}),h('b','num',{text:fmtInt(f.drops)})]),
h('span',null,[h('small',null,{text:'HELD'}),h('b','num',{text:isNum(f.pct)?Math.round(f.pct)+'%':'\u2014'})])
]);
}

function celebrationRow(p){
var P=TC.Pro;
if(!P||typeof P.celebrations!=='function')return null;
var list=[];
try{list=P.celebrations(p);}catch(e){list=[];}
if(!list.length)return null;
var cur=null;
list.forEach(function(c){if(c.equipped)cur=c;});
var openPicker=function(){
var box=h('div','pui-celebs');
var paint=function(){
box.innerHTML='';
var L=[];
try{L=P.celebrations(S.player||p);}catch(e){L=[];}
append(box,[h('h3','pui-celebs-t',{text:'CELEBRATIONS'}),h('p','sec-note',{text:'Plays at your fifties, hundreds, five-fors and match-winning shots. Earned in the career, never bought.'}),
h('ul','pui-celebs-list',null,L.map(function(c){
return h('li',null,tap('pui-celeb'+(c.equipped?' is-on':'')+(c.unlocked?'':' is-locked'),{'aria-pressed':c.equipped?'true':'false','data-fid':'celeb-'+c.id},[
h('span','pui-celeb-ic',null,icon(c.unlocked?(c.equipped?'check':'star'):'lock')),
h('span','pui-celeb-txt',null,[h('b',null,{text:c.name}),h('span',null,{text:c.unlocked?ownT(c.line):'LOCKED · '+c.how})])
],function(){
if(!c.unlocked){toast({text:c.how});return;}
if(hasHandler('onCelebration'))call('onCelebration',c.equipped?null:c.id);
else{try{P.equipCelebration(S.player||p,c.equipped?null:c.id);}catch(e){}}
paint();
}));
}))]);
};
paint();
openModal(box,{cls:'pui-modal-card--celebs',label:'Celebrations',onClose:function(){later(refresh,0);}});
};
return tap('pui-celebrow',{'data-fid':'celebrations','aria-label':'Your celebration: '+(cur?cur.name:'the classic')},[
h('span','pui-celebrow-ic',null,icon('star')),
h('span','pui-celebrow-txt',null,[h('small',null,{text:'YOUR CELEBRATION'}),h('b',null,{text:cur?cur.name:'THE CLASSIC: BAT RAISED'})]),
h('span','pui-celebrow-n num',{text:list.filter(function(c){return c.unlocked;}).length+'/'+list.length}),icon('next')
],openPicker);
}
BUILDERS.skills=function(d){
var p=player(d),r=flatRatings(p,d),pts=pointsOf(p,d),ovr=ovrOf(p,d),role=roleMeta(roleIdOf(p)),keys=keySkills(role.id);
var ui=S.ui.skills||(S.ui.skills={});
if(!SC_KEYS[ui.tab])ui.tab=role.id==='pace'||role.id==='spin'?'bowling':'batting';

if(ui.preview&&ui.preview.data!==d)ui.preview=null;
if(ui.gain&&ui.gain.data!==d)ui.gain=null;
if(ui.undone&&(ui.undone.data!==d||ui.preview||ui.gain))ui.undone=null;
var plan=scPlanOf(p);


var bank=pts&&plan&& !p.retired?proFn('pointsBank',[p,plan]):null,banked= !!(bank&&bank.idle);
if(ui.preview&&(!plan||plan.sig!==ui.preview.plan.sig))ui.preview=null;
var pv=ui.preview?ui.preview.plan:null,gain=ui.gain,bumped=ui.bumped,bumpFrom=ui.bumpFrom;
ui.bumped=ui.bumpFrom=null;
var ghost={};
if(pv)pv.steps.forEach(function(s){ghost[s.key]=s;});
var flash= !!(gain&& !gain.rolled[ui.tab]);

var startPlan=function(){
var pl=scPlanOf(p);
if(!pl|| !pl.steps.length){refresh();return;}
ui.preview={data:d,plan:pl};
ui.gain=null;
ui.tab=scTabFor(scPerTab(pl.steps,null),ui.tab);
refresh();
};
var cancelPlan=function(){ui.preview=null;refresh();};
var confirmPlan=function(ev,el){
if(ui.busy|| !ui.preview)return;
var want=ui.preview.plan,now=scPlanOf(p);
if(!now|| !now.steps.length||now.sig!==want.sig){
ui.preview=now&&now.steps.length?{data:d,plan:now}:null;
toast({text:'The numbers moved. Here is the plan again.',kind:'info'});
refresh();
return;
}
ui.busy=true;
if(el){el.setAttribute('aria-disabled','true');el.classList.add('is-busy');}
var before=scSnap(p),seq=S.navSeq,res=null,keepToast=PUI.toast;
try{
if(hasHandler('onSpendAll'))res=call('onSpendAll',want);
else if(hasHandler('onAutoSpend')){



PUI.toast=function(){};
res=call('onAutoSpend');
}else res=proFn('spendAll',[p]);
}finally{PUI.toast=keepToast;ui.busy=false;}
if(S.navSeq!==seq)return;
var after=scSnap(p),won={},any=false,k;
for(k in after.ratings)if(hasOwn.call(after.ratings,k)&&after.ratings[k]!==before.ratings[k]){won[k]={from:before.ratings[k],to:after.ratings[k]};any=true;}
ui.preview=null;
if(!any){if(res&&res.error)toast({text:'Nothing to spend on just now.',kind:'info'});refresh();return;}
var o2=proFn('ovr',[p]);
ui.gain={data:d,keys:won,spent:before.points-after.points,left:after.points,ptsFrom:before.points,ovrFrom:want.ovr.from,
ovrTo:isNum(o2)?Math.round(o2):want.ovr.to,undo:{before:before,after:after},rolled:{},fresh:true};
ui.tab=scTabFor(scPerTab(null,won),ui.tab);
sfx('star_pop');
refresh();
};
var undoPlan=function(){
var g=ui.gain;
if(!g|| !g.undo||ui.busy)return;
var res=hasHandler('onSpendUndo')?call('onSpendUndo',g.undo):proFn('undoSpend',[p,g.undo]);
ui.gain=null;
if(res&&res.ok){ui.undone={data:d};sfx('ui_back');refresh();return;}
toast({text:'Too late to undo that: something has changed since.',kind:'info'});
refresh();
};

var firstUp=true;
var rows=scKeysOf(p,ui.tab).map(function(k){


var ageTop=TC.Pro&&typeof TC.Pro.capOf==='function'&&p&& !nestedRatings(p)?TC.Pro.capOf(p,k):99;
var capWhy=ageTop<99&&typeof TC.Pro.capWhy==='function'?TC.Pro.capWhy(p,k):null;
var m=scMeta(k),v=Math.round(clamp(num(r[k],0),0,99)),cost=costOf(d,v,k),maxed=v>=ageTop,isKey=keys.indexOf(k)>=0;
var g=ghost[k]||null,won=gain&&gain.keys[k]?gain.keys[k]:null;
var why=maxed?'max':pv?'plan':pts<cost?'short':null;
var up=btn('btn-primary sc-up'+(why?' is-disabled':'')+(maxed?' is-max':''),
maxed?[icon('check'),h('span','sc-up-t',{text:'MAXED'})]
:[h('span','sc-up-t',{text:'UPGRADE'}),h('small','sc-up-c num',{text:why==='short'?'NEED '+cost:cost+' '+plural(cost,'PT')})],
function(){
ui.gain=ui.undone=null;
ui.bumped=k;
ui.bumpFrom=v;
act('onSpend',[ratingPath(p,m)],function(){refresh();});
},{label:maxed?m.label+' is maxed':'Raise '+m.label+' for '+cost+' '+plural(cost,'point')+(why==='short'?': not enough points':''),
disabled: !!why,fid:'plus-'+k,
onDisabled:function(){
sfx('ui_back');
toast({text:why==='max'?(ageTop<99?(capWhy==='style'?'Your playing style tops this out at '+ageTop+'.':capWhy==='experience'?ageTop+' for now: experience opens it up, a point and a half a year, to 99 at 30.':'At your age, '+ageTop+' is as high as this goes.'):'Already at the maximum.'):why==='plan'?'The coach\'s plan is on the table. Confirm it or cancel it first.'
:'Not enough skill points: this one needs '+cost+'. Go and score some runs.'});
}});
if(!why&&firstUp){up.setAttribute('data-primary','');firstUp=false;}



var rose=bumped===k&&isNum(bumpFrom)&&v>bumpFrom,v0=rose?bumpFrom:won&&flash?won.from:v;
var val=[h('b','sc-v num',{text:String(v),'data-from':won&&flash?String(won.from):null,'data-was':rose?String(bumpFrom):null}),
h('span','sc-bar',{'aria-hidden':'true',style:{'--v':(clamp(v,0,99)/99).toFixed(3),'--v0':(clamp(v0,0,99)/Math.max(1,clamp(v,1,99))).toFixed(3)}},

ageTop<99?[h('i'),h('b','sc-ceil sc-ceil--'+(capWhy||'age'),{style:{'--c':(clamp(ageTop,0,99)/99).toFixed(3)}})]:h('i'))];
if(g)val.push(h('span','sc-plus num',{text:'+'+g.n}));
else if(won)val.push(h('span','sc-plus is-won num',{text:'+'+(won.to-won.from)}));


var chg=(won||bumped===k)&& !nestedRatings(p)&&TC.Pro&&typeof TC.Pro.skillChange==='function'
?(function(){try{return TC.Pro.skillChange(p,k,won?won.from:v-1,won?won.to:v);}catch(e){return null;}})():null;
return h('li','sc-row sc-tier--'+scTier(v)+(isKey?' is-key':'')+(g?' is-plan':'')+(won?' is-won'+(flash?' is-flash':''):'')+
(bumped===k?' is-bump':'')+(rose?' is-rose':'')+(maxed?' is-max':''),{'data-skill':k},[
h('div','sc-id',null,[h('b','sc-name',{text:m.label}),isKey?h('span','pui-key sc-key',{text:'KEY',title:'A key skill for your role'}):null,

ageTop<99&& !maxed?h('span','sc-capw',{text:'TO '+ageTop+' · '+(capWhy==='style'?'STYLE':capWhy==='experience'?'EXPERIENCE':'AGE')}):null]),
h('p','sc-fx'+(chg?' is-change':''),{text:marks(chg?chg.line:skillShort(p,k,v)),role:chg?'status':null}),
h('div','sc-val',{role:'img','aria-label':m.label+' '+v+(g?', the plan adds '+g.n:won?', up '+(won.to-won.from):'')},val),
up
]);
});

var tabMeta=SC_TABS.filter(function(t){return t.id===ui.tab;})[0]||SC_TABS[0];
var note=role.id==='batter'&&ui.tab==='bowling'?'A batter doesn\'t bowl in the career. These barely move your OVR.'
:role.id==='keeper'&&ui.tab==='bowling'?'A keeper never bowls in the career. These barely move your OVR.'
:(role.id==='pace'||role.id==='spin')&&ui.tab==='batting'?'You bat at the tail. These count for less in your OVR.':'';
var steps=costSteps(d),base=costOf(d,1,'timing');
var card=h('section','sc-card sc-card--'+ui.tab,{'aria-label':tabMeta.label+' skills'},[
h('div','sc-cap',null,[h('h3','sc-stamp',{text:tabMeta.label}),h('span','sc-col',{text:'RTG','aria-hidden':'true'}),
h('span','sc-col sc-col--up',{text:'UPGRADE','aria-hidden':'true'})]),
h('ol','sc-rows',null,rows),
note?h('p','sc-note',{text:note}):null,
ui.tab==='fielding'?scFieldRec(p,d):null,
h('p','sc-costs num',null,[h('span',null,{text:'COST '+base+' '+plural(base,'PT')})].concat(steps.map(function(x){return h('span',null,{text:x.cost+' FROM '+x.at});})))
]);

var status=p.retired?'RETIRED': !pts?'NO POINTS TO SPEND':plan&&plan.status==='short'?pts+' '+plural(pts,'POINT')+' · NEXT COSTS '+plan.need
:banked||(plan&&plan.status==='maxed')?'ALL MAXED · '+pts+' '+plural(pts,'POINT')+' BANKED':pts+' '+plural(pts,'POINT')+' TO SPEND';
if(ui.undone)status='UNDONE · '+status;

var per=pv?scPerTab(pv.steps,null):gain?scPerTab(null,gain.keys):null;
var hit=per?SC_TABS.filter(function(t){return per[t.id];}):[];
var action=null;
if(pv){

action=h('section','sc-plan',{'aria-label':'The coach\'s plan'},[
h('div','sc-plan-top',null,[h('b',null,{text:'THE COACH\'S PLAN'}),
h('span','num',{text:pv.spent+' '+plural(pv.spent,'PT')+' · OVR '+pv.ovr.from+' \u2192 '+pv.ovr.to+(pv.left?' · '+pv.left+' KEPT':'')})]),
h('p','sc-plan-why',{text:scPlanWhy(pv)}),
hit.length>1?h('p','sc-plan-tabs num',null,hit.map(function(t){return h('span',t.id===ui.tab?'is-here':null,{text:t.label+' +'+per[t.id]});})):null,
h('div','sc-plan-acts',null,[
btn('btn-secondary btn-sm sc-plan-no','CANCEL',cancelPlan,{fid:'spend-cancel',back:true}),
(function(){var b=btn('btn-primary btn-sm sc-plan-go',[icon('check'),h('span',null,{text:'CONFIRM'})],confirmPlan,{fid:'spend-confirm',label:'Confirm the coach\'s plan: spend '+pv.spent+' points'});b.setAttribute('data-primary','');return b;})()
])
]);
}else if(gain){
action=h('div','sc-done',{role:'status'},[
h('span','sc-done-ic',null,icon('check')),
h('span','sc-done-t',null,[h('b',null,{text:'SPENT '+gain.spent+' '+plural(gain.spent,'PT')}),
h('small','num',{text:'OVR '+gain.ovrFrom+' \u2192 '+gain.ovrTo+(gain.left?' · '+gain.left+' KEPT':'')})]),
gain.undo?btn('btn-secondary btn-sm sc-undo',[icon('back'),h('span',null,{text:'UNDO'})],undoPlan,{fid:'spend-undo',label:'Undo the coach\'s plan'}):null,

(function(){var t=null;try{t=selNote(p,gain.ovrFrom,gain.ovrTo,false);}catch(e){t=null;}return t?h('p','sc-done-sel',{'data-fid':'spend-sel',text:t}):null;})()
]);
}else if(plan&&plan.steps.length){
action=btn('btn-secondary btn-sm sc-spendall',[icon('skills'),h('span',null,{text:'SPEND ALL'}),h('b','sc-spendall-n num',{text:String(plan.spent)})],startPlan,
{fid:'spend-all',label:'Spend all '+plan.spent+' points: see the coach\'s plan first'});
}
var head=h('div','sc-head'+(pv?' is-plan':gain?' is-done':''),null,[ovrRing(ovr,null,'pui-ovr--sm'),
h('div','sc-head-txt',null,[h('b','tc-fit',null,nameEl('span',null,upper(playerName(p)))),h('small',null,{text:marks(upper(role.name))}),h('small','sc-head-st num'+(pts&& !p.retired&& !banked?' is-live':''),{text:status})]),action,
banked&&bank.line&& !pv&& !gain?h('p','sc-bank',{'data-fid':'skills-banked',text:bank.line}):null]);
var tabs=SC_TABS.map(function(t){
return{id:t.id,label:per&&per[t.id]?[t.label,h('i','sc-tabdot',{'aria-label':(pv?', the plan adds ':', up ')+per[t.id]})]:t.label};
});

var lgRow=TC.LegendUI&&typeof TC.LegendUI.row==='function'&& !nestedRatings(p)?TC.LegendUI.row(p):null;
var nkRow=TC.NicknamesUI&& !nestedRatings(p)?TC.NicknamesUI.row(p):null;
var scTip=TC.UI&&TC.UI.tip&&pts>0&& !banked?TC.UI.tip('pro-skills','Matches earn XP, and XP becomes skill points. Spend them here. The selectors pick on ratings.'):null;

var skRow=TC.ProSkillsUI&&typeof TC.ProSkillsUI.row==='function'&& !nestedRatings(p)?TC.ProSkillsUI.row(p):null;
var more=h('div','sc-more',null,[skRow,scTip,lgRow,nkRow,ui.tab==='batting'?scNets(p):null,celebrationRow(p)]);
var scr=panelScreen({title:'SKILLS',cls:'pui-panel--skills pui-panel--sc panel--wide',scrollKey:'skills-'+ui.tab,
body:h('div','sc-grid',null,[head,card,more]),
sub:segmented(tabs,ui.tab,function(id){ui.tab=id;refresh();},'Skills','pui-tabs sc-tabs'),
right:pill([h('b','num sc-pts-n',{text:String(pts)}),h('small',null,{text:' '+plural(pts,'PT')})],'pui-pts'+(pts&& !banked?' is-live':''))});

scr.__mounted=function(){
var G=ui.gain,F=uiFx();
if(!G||G.data!==d)return;
if(!G.rolled[ui.tab]){
G.rolled[ui.tab]=true;
if(F)[].forEach.call(scr.querySelectorAll('.sc-row.is-flash .sc-v[data-from]'),function(b){
var to=Number(b.textContent),from=Number(b.getAttribute('data-from'));
if(isNum(to)&&isNum(from))F.countUp(b,to,{from:from,ms:700});
});
}
if(G.fresh){
G.fresh=false;
var pn=scr.querySelector('.sc-pts-n'),on=scr.querySelector('.sc-head .pui-ovr-n b');
if(F&&pn)F.countUp(pn,pts,{from:G.ptsFrom,ms:700});
if(F&&on&&isNum(G.ovrFrom))F.countUp(on,Number(on.textContent),{from:G.ovrFrom,ms:700});
}
};
return scr;
};


function longestWord(t){return str(t).split(/[\s\-\/]+/).reduce(function(m,w){return Math.max(m,w.length);},0);}
function term(lbl,value,sub){

return h('div','pui-term',null,[h('small',null,{text:lbl}),h('b','num',{text:value,style:{'--wl':String(Math.max(4,longestWord(value)))}}),sub?h('span',null,{text:sub}):null]);
}
function teamFromRef(ref,name,short,kit){
if(ref&&typeof ref==='object')return ref;
var info=null;
if(typeof ref==='string'&&TC.Pro&&typeof TC.Pro.teamInfo==='function')info=proFn('teamInfo',[ref,S.player]);
return{name:name||(info&&info.name)||str(ref),short:short||(info&&info.short)||null,kit:kit||(info&&info.kit)||null,
ref:typeof ref==='string'?ref:null,kind:info?info.kind:null,nation:info?info.nation:null,level:info?info.level:null,
id:info?info.code:null};
}

function currentContract(p,d){
var c=(d&&d.contract)||(p&&p.contract)||null;
if(c)return c;
var cs=p&&p.contracts,season=pickNum(p,['season'],0);
if(!cs||typeof cs!=='object')return null;
var order=['central','franchise','domestic','club'];
for(var i=0;i<order.length;i++){
var k=cs[order[i]];
if(!k||(isNum(k.from)&&k.from>season)||(isNum(k.until)&&k.until<season))continue;
var promise=PD().PROMISE_TEXT&&k.promise?PD().PROMISE_TEXT[k.promise]:'';
return{team:teamFromRef(k.team,k.teamName),salary:k.salary,level:k.level||order[i],role:promise||k.role||'',
seasonsLeft:isNum(k.until)?k.until-season+1:null};
}
return null;
}


function signedAhead(p){
var cs=p&&p.contracts,season=pickNum(p,['season'],0),out=[];
if(!cs||typeof cs!=='object')return out;
['central','franchise','domestic','club'].forEach(function(slot){
var k=cs[slot];
if(!k|| !k.team|| !isNum(k.from)||k.from<=season)return;
out.push({team:teamFromRef(k.team,k.teamName),level:k.level||slot,salary:k.salary,from:k.from,seasons:isNum(k.until)?k.until-k.from+1:null});
});
return out;
}
PUI._signedAhead=signedAhead;
BUILDERS.offers=function(d){
var p=player(d),offers=offersOf(p,d),cur=currentContract(p,d),currency=d.currency||null;
var sel=d.selection?(typeof d.selection==='string'?d.selection:str(d.selection.text||d.selection.label)):'';
var body=[];



if(offers.length)body.push(h('p','sec-note pui-intro',{text:'Envelopes on the doormat. One smells faintly of chips. Pick one; the others will pretend not to mind.'}));



if(offers.length){
var keeps=cur&&(cur.team||cur.name)&&isNum(cur.seasonsLeft)&&cur.seasonsLeft>=2?teamName(cur.team||cur):'';
body.push(h('div','pui-callout pui-offers-opt',{'data-fid':'offers-optional'},[icon('info'),h('span',null,{

text:offers.every(function(o){return o.ask;})?'You asked for this move. Sign it to go, or stay with '+(p&&p.contracts&&p.contracts.domestic?p.contracts.domestic.teamName:'your province')+'.'
:(keeps?'No need to pick. Your '+keeps+' deal carries on either way. ':'No need to pick now. ')+'Leave these and your agent picks one for you when the new season starts. You can also say no to an offer.'})]));
}
if(sel)body.push(h('div','pui-callout',null,[icon('whistle'),h('span',null,{text:sel})]));


var ccS=null;
try{ccS=TC.ProBig&&typeof TC.ProBig.central==='function'?TC.ProBig.central(p):null;}catch(eCc){ccS=null;}
if(ccS)body.push(h('div','pui-callout pui-central pui-central--'+ccS.k,{'data-fid':'offers-central'},[icon('contract'),
h('span',null,[h('b',null,{text:'THE CENTRAL CONTRACT · '+ccS.label}),h('span',null,{text:' '+ccS.text})])]));

var stS=TC.ProStandingUI?TC.ProStandingUI.callout(p):null;
if(stS)body.push(stS);
if(cur&&(cur.team||cur.name)){
var ct=cur.team||cur;
body.push(label('CURRENT DEAL'));
body.push(h('div','pui-curdeal',null,[crest(ct,'pui-curdeal-badge',cur.level),
h('div','pui-curdeal-txt',null,[h('b',null,{text:upper(teamName(ct))}),h('span','num',{text:[isNum(cur.salary)&&cur.salary>0?fmtMoney(cur.salary,currency)+' / SEASON':'',isNum(cur.seasonsLeft)?cur.seasonsLeft+' '+plural(cur.seasonsLeft,'SEASON')+' LEFT':'',cur.role?upper(cur.role):''].filter(Boolean).join('\u00a0· ')})]),
cur.level?levelChip(cur.level):null]));
}


var ahead=signedAhead(p);
if(ahead.length){
if(!(cur&&(cur.team||cur.name)))body.push(label('CURRENT DEAL'));
ahead.forEach(function(k){
body.push(h('div','pui-curdeal pui-curdeal--ahead',{'data-fid':'curdeal-ahead'},[crest(k.team,'pui-curdeal-badge',k.level),
h('div','pui-curdeal-txt',null,[h('b',null,{text:upper(teamName(k.team))}),h('span','num',{text:['SIGNED · FROM SEASON '+k.from,
isNum(k.salary)&&k.salary>0?fmtMoney(k.salary,currency)+' / SEASON':'',isNum(k.seasons)?k.seasons+' '+plural(k.seasons,'SEASON'):''].filter(Boolean).join(' · ')})]),
k.level?levelChip(k.level):null]));
});
}


var LUI=TC.ProLeaguesUI;
if(LUI&&typeof LUI.deals==='function')body=body.concat(LUI.deals(p));
if(offers.length){
body.push(label('ON THE TABLE',h('span','pui-label-note num',{text:offers.length+' '+plural(offers.length,'OFFER')})));
body.push(h('div','pui-offers',null,offers.map(function(o,i){
var team=teamFromRef(o.team||o.club||o.franchise,o.teamName||o.name,o.short,o.kit),k=kitOf(team);
var seasons=pickNum(o,['seasons','length','years'],null);


var FU=TC.ProFormatsUI,no=FU&&typeof FU.sayNo==='function'?FU.sayNo(p,o):null;
var go=no&&no.open?null:confirmBtn('btn-primary btn-block pui-offer-go',no&&no.accept?no.accept:'ACCEPT','SIGN IT?',function(){
act('onAcceptOffer',[o.id!==undefined?o.id:i],function(){toast({title:'SIGNED',text:'Contract signed.',icon:'contract'});open('hub',{});});
},{icon:'contract',fid:'accept-'+(o.id!==undefined?o.id:i)});
return h('article','pui-offer',{style:{'--kit':k.shirt,'--kit2':k.accent}},[
h('div','pui-offer-head',null,[crest(team,'pui-offer-badge',o.level),
h('div','pui-offer-id',null,[offerName(upper(teamName(team))),h('span',null,{text:[compName(o.competition),upper(o.format||'')].filter(Boolean).join(' · ')||(levelMeta(o.level).name+(isNum(o.season)?' · FROM SEASON '+o.season:''))})]),
o.level?levelChip(o.level):null]),
o.host?h('div','pui-offer-host',null,hostPill(o.host)):null,
h('div','pui-offer-terms',null,[
term('SALARY',isNum(o.salary)?(o.salary>0?fmtMoney(o.salary,currency):'VOUCHER'):'\u2014','/ SEASON'),
term('LENGTH',seasons?String(seasons):'\u2014',seasons?plural(seasons,'SEASON'):''),
term('ROLE',upper(o.role||o.promisedRole||o.promiseText||'SQUAD'),'')
]),
o.perk?h('p','pui-offer-perk',null,[h('small',null,{text:'PERK'}),h('span',null,{text:str(o.perk)})]):null,
o.blurb||o.pitch?h('p','pui-offer-blurb',{text:str(o.blurb||o.pitch)}):null,
go,no?no.el:null
]);
})));
}
if(LUI&&typeof LUI.section==='function')body=body.concat(LUI.section(p));
if(!offers.length){
body.push(label('ON THE TABLE'));
body.push(h('p','sec-note pui-offers-none',{'data-fid':'offers-none',text:'No new contract offers right now. Most come at a season\'s end.'}));
}
return panelScreen({title:'CONTRACTS',cls:'pui-panel--offers',scrollKey:'offers',body:body,
right:isNum(p.earnings)?pill([h('small',null,{text:'EARNED '}),h('b','num',{text:fmtMoney(p.earnings,currency)})],'pui-earn'):null});
};



var NEWS_CAT=[
{id:'selection',label:'SELECTION',icon:'whistle',kinds:['callup','dropped','select']},
{id:'contracts',label:'CONTRACTS',icon:'contract',kinds:['offer']},


{id:'leagues',label:'LEAGUES',icon:'globe',kinds:[],tags:['franchise']},
{id:'media',label:'MEDIA',icon:'mic',kinds:['press','rival','class']},
{id:'milestones',label:'MILESTONES',icon:'medal',kinds:['milestone','award','note','home']},
{id:'world',label:'AROUND THE WORLD',icon:'globe',kinds:['world']}
];
var NEWS_FIRST=10;


function fitNews(n){
if(!n||n.kind!=='press')return false;
return n.tag==='injury'||(n.tag==='comeback'&& /^(FIT AGAIN|The niggle has settled)/.test(str(n.text)));
}
function newsCat(n){
var i;
if(fitNews(n))return NEWS_CAT[0];
for(i=0;i<NEWS_CAT.length;i++)if(NEWS_CAT[i].tags&&n&&NEWS_CAT[i].tags.indexOf(n.tag)>=0)return NEWS_CAT[i];
for(i=0;i<NEWS_CAT.length;i++)if(NEWS_CAT[i].kinds.indexOf(n&&n.kind)>=0)return NEWS_CAT[i];
return NEWS_CAT[3];
}

function newsCard(p,n){
var SU=TC.ProStoriesUI;
if(!p|| !n|| !n.card|| !SU||typeof SU.cardBtn!=='function')return null;
return SU.cardBtn(p,n.card,'news-card-'+(n.id||''),'pui-news-go');
}

function worldWords(tag,cls,text,d){
var NC=TC.NameCard,parts=[str(text)];
try{if(NC&&TC.World&&text)parts=NC.link(str(text),NC.worldIndex(),{kind:'pro',data:d});}catch(e){parts=[str(text)];}
var linked=parts.some(function(x){return x&&typeof x!=='string';});
return h(tag,(cls||'')+(linked?' tc-nlinks':''),null,parts);
}

function newsNets(p,n){
if(!p|| !n|| !n.nets||typeof n.nets!=='string'|| !hasHandler('onDrill')|| !scCanDrill())return null;
var N=TC.Nets&&typeof TC.Nets.drill==='function'?TC.Nets.drill(n.nets):null;

if(!N&&TC.CatchNets&&TC.CatchNets.DRILL&&n.nets===TC.CatchNets.DRILL.id)N=TC.CatchNets.DRILL;
if(!N)return null;
return btn('btn-secondary btn-sm pui-news-go pui-news-nets',[icon('nets'),h('span',null,{text:'NETS: '+upper(N.name)})],function(){
act('onDrill',[n.nets],function(){toast({text:'Couldn\u2019t open the nets. Try again.'});});
},{fid:'news-nets-'+(n.id||''),label:'Go to the nets: '+N.name});
}

function newsBits(n){
var kind=NEWS_KIND[n.kind]?n.kind:'press',K=NEWS_KIND[kind],C=newsCat(n);

if(fitNews(n))K={label:'FITNESS',icon:I.medic?'medic':K.icon};
var meta=[isNum(n.match)&&n.match?'AFTER MATCH '+n.match:'',n.when?upper(n.when):''].filter(Boolean).join(' · ');
return{kind:kind,K:K,C:C,meta:meta};
}



function newsItem(n,i,isNew,p,onOpen){
n=n||{};
var b=newsBits(n),K=b.K,C=b.C,meta=b.meta;
var unread=typeof isNew==='boolean'?isNew:n.read===false||(n.read===undefined&& !!n.id);
var dot=unread?h('i','pui-news-dot',{'aria-label':'unread'}):null;
var li=h('li','pui-news pui-news--'+b.kind+' pui-news--'+C.id+' tx-item'+(unread?' is-unread':'')+(onOpen?' pui-news--open tx-press':''),
{style:{'--i':String(Math.min(8,i||0))},role:onOpen?'button':null,tabindex:onOpen?'0':null,'data-fid':onOpen?'news-open-'+(n.id!==undefined?n.id:i):null},[
h('span','pui-news-ic',null,icon(K.icon)),
h('div','pui-news-txt',null,[

h('div','pui-news-top',null,[h('span','pui-news-cat',{text:C.label}),C.label.indexOf(K.label)===0?null:h('span','pui-news-kind',{text:K.label}),dot]),
n.title?h('b','pui-news-t',{text:str(n.title)}):null,
worldWords('p','pui-news-p',n.text),
meta?h('span','pui-news-k num',{text:meta}):null,
newsCard(p,n),
newsNets(p,n)
]),
onOpen?h('span','pui-news-chev',{'aria-hidden':'true'},icon('next')):null
]);
if(onOpen){
var go=function(){
sfx('ui_tap');
li.classList.remove('is-unread');
if(dot){removeEl(dot);dot=null;}
onOpen(n);
};
li.addEventListener('click',function(ev){
var t=ev.target;
if(t&&t.closest&&t!==li&&t.closest('button, a, [role="button"]')!==li)return;
go();
});
li.addEventListener('keydown',function(ev){
if(ev.target!==li||(ev.key!=='Enter'&&ev.key!==' '))return;
ev.preventDefault();
go();
});
}
return li;
}


function newsOpen(n,p){
n=n||{};
var b=newsBits(n),K=b.K,C=b.C;
var close=btn('btn-primary btn-block pui-newscard-close','CLOSE',function(){closeModal();},{fid:'news-close',back:true});
close.setAttribute('data-primary','');
return openModal(h('div','pui-newscard pui-news--'+b.kind+' pui-news--'+C.id,null,[
h('div','pui-newscard-head',null,[
h('span','pui-news-ic',null,icon(K.icon)),
h('div','pui-news-top',null,[h('span','pui-news-cat',{text:C.label}),C.label.indexOf(K.label)===0?null:h('span','pui-news-kind',{text:K.label})])
]),
n.title?h('h2','pui-newscard-t',{text:str(n.title)}):null,
worldWords('p','pui-newscard-p',n.text),
b.meta?h('span','pui-news-k num',{text:b.meta}):null,
newsCard(p,n),
newsNets(p,n),
close
]),{arm:0,cls:'pui-modal-card--news',label:C.label+' message'});
}
BUILDERS.news=function(d){
var p=player(d),list=newsOf(p,d).slice();
var when=function(n){return n?num(n.season,0)*100000+num(n.match,0):0;};
if(d.newestFirst===false||(d.newestFirst===undefined&&list.length>1&&when(list[0])<when(list[list.length-1])))list.reverse();
var ui=S.ui.news||(S.ui.news={cat:'all'});
if(!d.__fresh){

d.__fresh=true;ui.cat='all';d.__new={};d.__head=inboxCount(p,d.news?d:null,unreadNews(p,d.news?d:null));
list.forEach(function(n,i){if(n&& !n.read)d.__new[n.id!==undefined?n.id:'#'+i]=true;});
}
var isNew=function(n){return!!(n&&d.__new[n.id!==undefined?n.id:'#'+list.indexOf(n)]);};
var unread=list.filter(isNew).length;
var count=function(c){return list.filter(function(n){return c==='all'||newsCat(n).id===c;}).length;};
var fresh=function(c){return list.filter(function(n){return isNew(n)&&(c==='all'||newsCat(n).id===c);}).length;};
var chips=[{id:'all',label:'ALL'}].concat(NEWS_CAT).map(function(c){
var nNew=fresh(c.id);
return{id:c.id,label:[h('span',null,{text:c.label}),nNew?h('i','pui-chip-dot',{'aria-label':nNew+' unread'}):null],disabled: !count(c.id)};
});
var shown=list.filter(function(n){return ui.cat==='all'||newsCat(n).id===ui.cat;}),body=[],lastSeason=null;
if(!list.length)body.push(empty('No messages yet.','news'));
else if(!shown.length)body.push(empty('No messages here.','news'));
else{


var ul=null,rows=[];
shown.forEach(function(n){
var s=num(n&&n.season,0);
if(!ul||s!==lastSeason){lastSeason=s;if(s)body.push(label('SEASON '+s));ul=h('ul','pui-newslist');body.push(ul);}
rows.push({n:n,ul:ul});
});
var openMsg=function(m){
d.__new[m.id!==undefined?m.id:'#'+list.indexOf(m)]=false;
try{newsOpen(m,p);}catch(e){warn('news open',e);closeModal(true);toast({text:'Couldn\u2019t open that message.'});}
};
lazyRows(rows,function(r,i){r.ul.appendChild(newsItem(r.n,i,isNew(r.n),p,openMsg));},NEWS_FIRST,6);
}
var el=panelScreen({title:'INBOX',cls:'pui-panel--news',scrollKey:'news',body:body,
sub:list.length?chipRow(chips,ui.cat,function(id){ui.cat=id;refresh();},'Category'):null,
right:inboxPill(d.__head)});
if(list.some(function(n){return n&& !n.read;}))el.__mounted=function(first){if(first)call('onNewsRead');};
return el;
};


function awardIcon(a){return a.icon&&I[a.icon]?a.icon:{potm:'star',season:'trophy',team:'trophy',trophy:'trophy',ranking:'rank',cap:'cap',debut:'cap',milestone:'medal'}[a.kind]||'medal';}
BUILDERS.awards=function(d){
var p=player(d),list=awardsOf(p,d),rk=rankingsOf(p,d);
var count=function(fn){return list.filter(fn).length;};
var potm=count(function(a){return a.kind==='potm';});

var seasonAw=count(function(a){return a.kind==='season'||a.kind==='tour';});
var trophies=count(function(a){return a.kind==='team'||a.kind==='trophy';});
var rkRow=function(lbl,r){
var n=rankNum(r),best=r&&typeof r==='object'?pickNum(r,['best','highest'],null):null,pts=r&&typeof r==='object'?pickNum(r,['points','pts'],null):null;
return h('div','pui-rankrow',null,[h('small',null,{text:lbl}),h('b','num',{text:n?'#'+n:'\u2014'}),

h('span','num',{text:n?[pts!==null?fmtInt(pts)+' PTS':'',best?'BEST #'+best:''].filter(Boolean).join(' · '):'UNRANKED'})]);
};
var body=[
h('div','pui-stats pui-stats--4',null,[statTile(String(potm),'PLAYER OF THE MATCH'),statTile(String(seasonAw),'SEASON AWARDS'),statTile(String(trophies),'TEAM TROPHIES'),statTile(String(capsOf(p,d).length),'CAPPED FORMATS')]),
label('WORLD RANKINGS'),
h('div','pui-ranks',null,[rkRow('BATTING',rk.bat||rk.batting),rkRow('BOWLING',rk.bowl||rk.bowling),rk.allround||rk.allRound?rkRow('ALL-ROUND',rk.allround||rk.allRound):null])
];
if(!list.length)body.push(empty('Nothing won yet.','trophy'));
else{
var bySeason={},order=[];
list.forEach(function(a){var s=pickNum(a,['season'],0);if(!bySeason[s]){bySeason[s]=[];order.push(s);}bySeason[s].push(a);});
order.sort(function(a,b){return b-a;});
order.forEach(function(s){
body.push(label(s?'SEASON '+s:'CAREER'));
body.push(h('ul','pui-awards',null,bySeason[s].slice().reverse().map(function(a){

var SU=TC.ProStoriesUI,cid=a.m?'m'+a.m:null,go=cid&&SU&&typeof SU.hasCard==='function'&&SU.hasCard(p,cid)===true;
var kids=[h('span','pui-award-ic',null,icon(awardIcon(a))),
h('div','pui-award-txt',null,[h('b',null,{text:upper(a.title||a.name||'Award')}),h('span',null,{text:marks([compName(a.competition),str(a.detail||a.text)].filter(Boolean).join(' · '))})])];
if(go)return h('li',null,tap('pui-award pui-award--'+(a.kind||'misc')+' is-card tx-press',{'data-fid':'award-'+(a.id||''),'aria-label':(a.title||a.name||'Award')+'. Open the scorecard'},
kids.concat([icon('next','pui-award-go')]),function(){SU.openCard(p,cid);}));
return h('li','pui-award pui-award--'+(a.kind||'misc'),null,kids);
})));
});
}
return panelScreen({title:'AWARDS',cls:'pui-panel--awards',scrollKey:'awards',body:body});
};




function worldApi(){var Wd=TC.World;return Wd&&typeof Wd.rankings==='function'&&typeof Wd.isActive==='function'&&Wd.isActive()?Wd:null;}
function worldOn(){return!!worldApi();}
function worldTileSub(p){
var Wd=worldApi(),best=null;
if(!Wd)return'';
try{
['Test','ODI','T20I'].forEach(function(f){
['bat','bowl'].forEach(function(k){

if(typeof Wd.proRank==='function'){var rk=Wd.proRank(f,k,100);if(rk!==null&&(!best||rk<best.rank))best={rank:rk,f:f,k:k};return;}
Wd.rankings(f,k,100).forEach(function(r){if(r.you&&(!best||r.rank<best.rank))best={rank:r.rank,f:f,k:k};});
});
});
}catch(e){best=null;}
return best?[h('span',null,{text:'YOU: '}),h('b','num',{text:'#'+best.rank}),' '+upper(best.f)+' '+(best.k==='bat'?'BATTING':'BOWLING')]:'RANKINGS · NEWS FROM EVERYWHERE';
}
var WORLD_FMTS=[{id:'Test',label:'TEST'},{id:'ODI',label:'ODI'},{id:'T20I',label:'T20I'}];
var WORLD_KINDS=[{id:'bat',label:'BATTING'},{id:'bowl',label:'BOWLING'},{id:'allround',label:'ALL-ROUND'},{id:'teams',label:'TEAMS'},{id:'records',label:'RECORDS'}];



var REC_KINDS=[{id:'runs',label:'RUNS',unit:'RUNS'},{id:'wkts',label:'WICKETS',unit:'WKTS'},{id:'hundreds',label:'HUNDREDS',unit:'100s'},{id:'matches',label:'MATCHES',unit:'MATCHES'}];
function worldRecords(Wd,fmt,d,p,ui){
var kind=ui.rec||'runs',meta=REC_KINDS[0],list=[],you=null;
REC_KINDS.forEach(function(k){if(k.id===kind)meta=k;});
try{list=Wd.records(fmt,kind,10);}catch(e){list=[];}
if(!list.some(function(r){return r.you;})){try{Wd.records(fmt,kind,300).forEach(function(r){if(r.you)you=r;});}catch(e){you=null;}}
var row=function(r,gap){
var medal=r.rank<=3?' is-medal is-medal--'+r.rank:'';
return h('li','pui-wrank pui-rec'+medal+(r.you?' is-you':'')+(r.retired?' is-retired':'')+(gap?' is-gap':''),null,nameBtn({id:r.id,name:r.name,short:r.short,nation:r.nation,world:true},d,[
h('b','pui-wrank-n num',{text:String(r.rank)}),flag(r.nation,'pui-wrank-flag'),
h('span','pui-rec-id',null,[fitName('pui-wrank-name',r.you?upper(playerName(p))+' (YOU)':upper(r.name)),
h('small',null,[r.retired?h('i','pui-rec-ret',{text:'RETIRED'}):null,kind!=='matches'?fmtInt(r.matches)+' '+plural(r.matches,'MATCH','MATCHES'):(r.real?'INTERNATIONAL':'THE WORLD')])]),
h('span','pui-rec-v num',null,[h('b',null,{text:fmtInt(r.value)}),h('small',null,{text:meta.unit})])],'pui-wrank-btn'));
};
var rows=list.map(function(r){return row(r,false);});
if(you)rows.push(row(you,true));
return[chipRow(REC_KINDS,kind,function(id){ui.rec=id;refresh();},'Record'),
label('ALL-TIME '+upper(fmt==='Test'?'TEST':fmt)+' '+meta.label,h('span','pui-label-note',{text:'THE RETIRED INCLUDED'})),
rows.length?h('ol','pui-wranks',null,rows):empty('No '+fmt+' cricket on the books yet.','rank')];
}

function teamRanks(Wd,fmt,p){
var list=[];
try{list=Wd.teamRankings(fmt==='T20I'?'T20':fmt==='Test'?'TEST':'ODI');}catch(e){list=[];}
return list.length?teamRankList(list,p.nation,fmt==='Test'):empty('No team rankings yet.','rank');
}



function teamRankList(list,mine,test){
return h('div','pui-wteams',null,[h('ol','pui-wranks',null,arr(list).map(function(r){
var mv=r.move|0,last=r.last&&r.last.text?String(r.last.text).replace(' · ',' · '):'';
var arrow=mv>0?h('small','pui-wteam-mv is-up num',{text:'\u25b2'+mv,'aria-label':'up '+mv+' since the season began'})
:mv<0?h('small','pui-wteam-mv is-down num',{text:'\u25bc'+ -mv,'aria-label':'down '+ -mv+' since the season began'})
:h('small','pui-wteam-mv num',{text:'\u2013','aria-label':'no change since the season began'});
return h('li','pui-wrank pui-wrank--team'+(r.code===mine?' is-you':''),null,h('div','pui-wrank-btn',null,[h('b','pui-wrank-n num',{text:String(r.rank)}),flag(r.code,'pui-wrank-flag'),
h('span','pui-wteam-id',null,[h('span','pui-wrank-name',{text:upper(r.name)}),last?h('small','pui-wteam-last num'+(r.last.d>0?' is-up':r.last.d<0?' is-down':''),{text:last}):null]),
h('span','pui-wteam-pts',null,[h('b','pui-wrank-pts num',{text:fmtInt(r.rating)}),arrow])]));
})),h('p','pui-fine',{text:'Points per match over four seasons, the last two in full and the two before at half. Beat a side above you to climb; an away win counts a little more. The arrows count places since the season began.'+(test?' The Test nations only.':'')})]);
}
function worldLinks(){
var kids=[];
if(BUILDERS.events)kids.push(btn('btn-secondary btn-sm',[icon('cupicon'),h('span',null,{text:'TOURNAMENTS'})],function(){open('events',{});},{fid:'w-events'}));
if(BUILDERS.players)kids.push(btn('btn-secondary btn-sm',[icon('search'),h('span',null,{text:'PLAYERS'})],function(){open('players',{});},{fid:'w-players'}));
if(BUILDERS.records)kids.push(btn('btn-secondary btn-sm',[icon('rank'),h('span',null,{text:'RECORD BOOK'})],function(){open('records',{});},{fid:'w-records'}));
return kids.length?h('div','pui-wlinks',null,kids):null;
}
BUILDERS.world=function(d){
var p=player(d),Wd=worldApi(),ui=S.ui.world||(S.ui.world={fmt:'Test',kind:'bat'});
if(!Wd)return panelScreen({title:'THE WORLD',cls:'pui-panel--world',body:[empty('Start a Pro Career to see the rest of the world.','globe')]});
var records=ui.kind==='records'&&typeof Wd.records==='function',teams=ui.kind==='teams'&&typeof Wd.teamRankings==='function';
var list=[];
try{if(!records&& !teams)list=Wd.rankings(ui.fmt,ui.kind,30);}catch(e){list=[];}
var youRow=null;
try{if(!records&& !teams)Wd.rankings(ui.fmt,ui.kind,200).forEach(function(r){if(r.you)youRow=r;});}catch(e){youRow=null;}
var rows=list.map(function(r){
return h('li','pui-wrank'+(r.you?' is-you':''),null,nameBtn({id:r.id,name:r.name,short:r.short,nation:r.nation,world:true},d,[
h('b','pui-wrank-n num',{text:String(r.rank)}),flag(r.nation,'pui-wrank-flag'),
fitName('pui-wrank-name',r.you?upper(playerName(p))+' (YOU)':upper(r.name)),
h('span','pui-wrank-pts num',{text:fmtInt(r.rating)})],'pui-wrank-btn'));
});

if(youRow&&youRow.rank>30)rows.push(h('li','pui-wrank is-you is-gap',null,nameBtn({id:youRow.id,name:playerName(p),nation:youRow.nation,world:true},d,[h('b','pui-wrank-n num',{text:String(youRow.rank)}),flag(youRow.nation,'pui-wrank-flag'),
fitName('pui-wrank-name',upper(playerName(p))+' (YOU)'),h('span','pui-wrank-pts num',{text:fmtInt(youRow.rating)})],'pui-wrank-btn')));
var news=[];
try{news=Wd.news().slice(0,12);}catch(e){news=[];}
var wk=Wd.week?Wd.week():null;
var body=[
wk?h('p','sec-note',{text:'Season '+wk.season+', week '+Math.max(1,wk.week)+'.'}):null,
segmented(WORLD_FMTS,ui.fmt,function(id){ui.fmt=id;refresh();},'Ranking format','pui-tabs'),
chipRow(WORLD_KINDS,ui.kind,function(id){

if(id==='records'&&BUILDERS.records){var rs=S.ui.records||(S.ui.records={fmt:'ODI',kind:'runs'});rs.fmt=ui.fmt;open('records',{});return;}
ui.kind=id;refresh();
},'Ranking'),
teams?teamRanks(Wd,ui.fmt,p)
:records?h('div','pui-wrecords',null,worldRecords(Wd,ui.fmt,d,p,ui))
:rows.length?h('ol','pui-wranks',null,rows):empty('Not enough cricket played yet for a table. Give it a few weeks.','rank'),
worldLinks(),
label('AROUND THE WORLD'),
news.length?h('ul','pui-newslist',null,news.map(function(n,i){return newsItem({kind:'world',tag:n.kind,text:n.text,season:n.season,read:true},i,false);}))
:empty('No news from around the world yet.','globe')
];
return panelScreen({title:'THE WORLD',cls:'pui-panel--world panel--wide',scrollKey:'world-'+ui.fmt+ui.kind+(records?ui.rec||'runs':''),body:body});
};










function plw(n,one,many){return n===1?one:(many||one+'s');}

function rrowFit(t){return h('span','pui-rrow-fit tc-fit',null,nameEl('span',null,t));}

function fitHead(t){var u=upper(t);return h('b','pui-rhead-fit',null,h('span','pui-rhead-n',{text:u,style:{'--n':String(Math.max(6,longestWord(u)))}}));}
function realApi(){var R=TC.RealData;return R&&R.nations&&typeof R.squad==='function'?R:null;}
function rosterApi(){return TC.Pro&&TC.Pro.roster&&typeof TC.Pro.roster.set==='function'?TC.Pro.roster:null;}
function npApi(){var N=TC.NamePack;return N&&typeof N.setPlayer==='function'?N:null;}
function womenApi(){var R=realApi();try{return R&&typeof R.womenReady==='function'&&R.womenReady()?R.women():null;}catch(e){return null;}}

function rosterNeed(kind){
var R=realApi();
if(!R)return true;
var src=kind==='wdom'?womenApi():R;
if(kind==='wdom'&& !src)return rosterNeed('women')&&false;
var ready=kind==='women'? !!(R.womenReady&&R.womenReady()): !!(src.domesticReady&&src.domesticReady());
if(ready)return true;
S.rosterWait=S.rosterWait||{};
S.rosterTries=S.rosterTries||{};
if(!S.rosterWait[kind]&&(S.rosterTries[kind]|0)<3){
S.rosterWait[kind]=1;
S.rosterTries[kind]=(S.rosterTries[kind]|0)+1;

var done=function(){later(function(){S.rosterWait[kind]=0;if(S.screen==='roster')refresh();},0);};
try{if(kind==='women')R.loadWomen(done);else src.loadDomestic(done);}catch(e){done();}
}
return false;
}
function rosterNations(){
var R=realApi();
if(!R)return[];
var list=nations().filter(function(n){return R.nations[n.code]&&arr(R.nations[n.code].players).length;});
return list.length?list:Object.keys(R.nations).map(function(c){return nationOf(c);});
}

function rosterRows(code,src){
src=src||realApi();
var N=src&&src.nations[code],xi={},rows=[],sq=[];
if(!N)return rows;
try{sq=arr(src.squad(code,'T20'));}catch(e){sq=[];}
sq.forEach(function(x,i){if(x)xi[String(x.id)]=i+1;});
arr(N.players).forEach(function(x,i){
if(!x||x.id===undefined||x.id===null)return;
var info=proFn('realPlayer',[x.id]);
rows.push({id:String(x.id),raw:x,row:info?info.row:plainRow(String(x.id),x),xi:xi[String(x.id)]||0,i:i});
});
rows.sort(function(a,b){return(a.xi||99)-(b.xi||99)||a.i-b.i;});
return rows;
}

function plainRow(id,x){
var NP=npApi(),e=NP?NP.player(id):null,role=x&&x.role==='bowler'?((x.bowl==='offspin'||x.bowl==='legspin')?'spin':'pace')
:x&&x.role==='allrounder'?'allrounder_pace':x&&x.bowl==='spin'?'spin':x&&(x.bowl==='fast'||x.bowl==='medium')?'pace':'batter';
return{name:e&&e.name?e.name:str(x&&x.name),short:e&&e.name?e.short:str(x&&x.short),role:role,look:x&&x.look||null,keeper: !!(x&&(x.role==='keeper'||x.keeper)),
bat:x&&x.bat==='L'?'L':'R',edited: !!e,renamed: !!(e&&e.name),restyled: !!(e&&e.look),star: !!(x&&x.star)};
}
function domRows(pv,src){
var ids=[];
try{ids=src&&typeof src.domTeam==='function'?arr(src.domTeam(pv)):[];}catch(e){ids=[];}
return ids.map(function(id,i){var x=src.player(id);return x?{id:String(id),raw:x,row:plainRow(String(id),x),xi:0,i:i}:null;}).filter(Boolean);
}
function qpRows(teamId){
var NP=npApi(),T=TC.Data&&TC.Data.TEAMS?TC.Data.TEAMS.filter(function(t){return t.id===teamId;})[0]:null;
if(!NP|| !T)return[];
return NP.qpPlayers(teamId).map(function(q,i){
var p=T.players[i]||{},r=plainRow(q.id,p);
r.name=q.name;r.short=q.short;r.edited=r.renamed=q.edited;
return{id:q.id,raw:p,row:r,xi:0,i:i,kit:T.kit};
});
}
function rosterRow(r,n,i){
var row=r.row,rm=roleMeta(row.role||'batter');
var bits=[row.keeper?'WK':rm.short,row.bat==='L'?'LHB':'',row.renamed?'RENAMED':row.restyled?'NEW LOOK':''].filter(Boolean).join(' · ');
return h('li','tx-item',{style:{'--i':String(Math.min(10,i))}},tap('pui-rrow tx-press'+(row.edited?' is-edited':''),{'data-fid':'rp-'+r.id,'aria-label':row.name+', rename'},[
h('span','pui-rrow-face',null,lazyPortrait(row.look,r.kit||kitOf(n),'pui-rrow-img')),
h('span','pui-rrow-t',null,[
h('b',null,[rrowFit(row.name),row.star?icon('star','pui-rrow-star'):null]),
h('small',null,[icon(row.keeper?'glove':rm.icon),h('span',null,{text:bits})])
]),
r.xi?h('span','pui-rrow-n num',{text:String(r.xi)}):null,
icon('edit','pui-rrow-go')
],function(){openRosterEdit(r.id);}));
}

function sideRow(v,i,go){
var kind=v.kind,isNat=kind==='nat',code=isNat?v.key.slice(4):null;
var obj=isNat?nationOf(code):{name:v.name,short:v.short,code:v.code,kit:sideKit(v.key)};
var what=isNat?'NATION':kind==='dom'?'DOMESTIC':kind==='tpl'?(v.women?'WOMEN\'S LEAGUE':'LEAGUE'):kind==='ofl'?'PASSPORT LEAGUE':kind==='qp'?'PLAY NOW':'CLUB';
var sub=[what,v.code?v.code:'',v.edited?'RENAMED':'',lpApi()&&lpApi().has(v.key)?'LOGO':''].filter(Boolean).join(' · ');
return h('li','tx-item',{style:{'--i':String(Math.min(10,i))}},tap('pui-rrow pui-rside tx-press'+(v.edited?' is-edited':''),{'data-fid':'rs-'+v.key,'aria-label':v.name+(go?', its players':', rename')},[
h('span','pui-rrow-face pui-rside-badge',null,isNat?flag(code,'pui-rside-flag'):teamBadge(obj,'pui-rside-crest')),
h('span','pui-rrow-t',null,[h('b',null,[rrowFit(v.name)]),h('small',null,[h('span',null,{text:sub})])]),
icon(go?'next':'edit','pui-rrow-go')
],function(){if(go)go();else openTeamEdit(v.key);}));
}
function sideKit(key){
var PDx=PD(),k=String(key).split(':'),t=null;
try{
if(k[0]==='dom')t=PDx.province(k[1]);else if(k[0]==='tpl')t=PDx.franchise(k[1]);else if(k[0]==='club')t=PDx.club(k[1]);
else if(k[0]==='ofl')t=PDx.overseas(k[1]);else if(k[0]==='qp'&&TC.Data)t=TC.Data.getTeam(k[1]);
}catch(e){t=null;}
return t&&t.kit?t.kit:null;
}

function rosterSearch(q){
var NP=npApi(),R=realApi(),out={players:[],sides:[]},seen={};
q=str(q).toLowerCase().trim();
if(!NP||q.length<2)return out;
var hitP=function(id,x,src){
if(out.players.length>=40||seen[id])return;
var nm=NP.name(id,str(x.name)),sh=str(x.name);
if(nm.toLowerCase().indexOf(q)<0&&sh.toLowerCase().indexOf(q)<0)return;
seen[id]=1;
var info=src==='qp'?null:proFn('realPlayer',[id]);
out.players.push({id:id,raw:x,row:info?info.row:plainRow(id,x),xi:0,i:out.players.length,nat:x.nation||null});
};
var each=function(src){
if(!src)return;
Object.keys(src.nations||{}).forEach(function(c){arr(src.nations[c].players).forEach(function(x){if(x)hitP(String(x.id),x);});});
if(src.domesticReady&&src.domesticReady())Object.keys(src.nations||{}).forEach(function(c){arr(src.domestic(c)).forEach(function(x){if(x)hitP(String(x.id),x);});});
};
each(R);each(womenApi());
(TC.Data&&TC.Data.TEAMS||[]).forEach(function(t){NP.qpPlayers(t.id).forEach(function(p,i){if(out.players.length<40&& !seen[p.id]&&(p.name.toLowerCase().indexOf(q)>=0||p.shipped.name.toLowerCase().indexOf(q)>=0)){seen[p.id]=1;out.players.push({id:p.id,raw:t.players[i],row:(function(){var r=plainRow(p.id,t.players[i]);r.name=p.name;r.edited=r.renamed=p.edited;return r;})(),xi:0,i:out.players.length,kit:t.kit});}});});
['nat','tpl','club','qp','dom'].forEach(function(g){
NP.teamKeys(g).forEach(function(v){
if(out.sides.length>=20)return;
if(str(v.name).toLowerCase().indexOf(q)>=0||str(v.shipped.name).toLowerCase().indexOf(q)>=0||(v.code&&v.code.toLowerCase()===q))out.sides.push(v);
});
});
return out;
}
var ROSTER_TABS=[{id:'men',label:'MEN'},{id:'women',label:'WOMEN'},{id:'sides',label:'SIDES'},{id:'playnow',label:'PLAY NOW'}];
BUILDERS.roster=function(d){
var ui=S.ui.roster||(S.ui.roster={tab:'men',nation:null,side:null,q:''});
if(!ui.tab)ui.tab='men';
var R=realApi(),NP=npApi(),body=[],foot=null,title='NAMES',sub=null,women=ui.tab==='women';
if(!R|| !NP){
ui.nation=null;ui.side=null;
body.push(empty('The names are not in this build.','globe'));
return panelScreen({title:title,cls:'pui-panel--roster',scrollKey:'roster',body:body});
}
var src=women?womenApi():R;
if(ui.logos)return logosPage();
if(ui.side){

var sv=NP.teamView(ui.side),kd=String(ui.side).split(':')[0];
if(!sv){ui.side=null;return BUILDERS.roster(d);}
title=upper(sv.short||sv.name);
body.push(h('div','pui-rhead',null,[kd==='nat'?flag(ui.side.slice(4),'pui-rhead-flag'):teamBadge({name:sv.name,code:sv.code,kit:sideKit(sv.key)},'pui-rhead-crest'),
h('div','pui-rhead-t',null,[fitHead(sv.name),h('small',null,{text:'TAP A NAME TO CHANGE IT'})])]));
body.push(label('THE SIDE'));
body.push(h('ul','pui-rlist',null,[sideRow(sv,0)]));
var men=[];
if(kd==='qp')men=qpRows(ui.side.slice(3));
else if(kd==='dom'){
var dsrc=women?womenApi():R,ok=women?rosterNeed('women')&&rosterNeed('wdom'):rosterNeed('dom');
if(!ok)body.push(empty('Fetching the squad\u2026','globe'));
else men=domRows(ui.side.slice(4),dsrc);
}
if(men.length){
body.push(label(kd==='qp'?'THE XI':'THE SQUAD',h('span','pui-label-note num',{text:String(men.length)})));
body.push(h('ul','pui-rlist',null,men.map(function(r,i){return rosterRow(r,null,i);})));
}else if(kd!=='dom'|| !S.rosterWait|| !S.rosterWait[women?'wdom':'dom']){
body.push(h('p','sec-note pui-intro',{text:kd==='dom'?'This side has no named men of its own. Each career fills it: rename them from their player card there.':'Its men are made by each career\'s world. Rename them from their player card in that career.'}));
}
}else if(ui.nation&&(ui.tab==='men'||ui.tab==='women')&&src&&src.nations[ui.nation]){

var n=nationOf(ui.nation),rows=rosterRows(ui.nation,src);
title=upper(n.short||n.name);
body.push(h('div','pui-rhead',null,[flag(n.code,'pui-rhead-flag'),h('div','pui-rhead-t',null,[fitHead(n.name),h('small',null,{text:women?'TAP A PLAYER TO RENAME HER':'TAP A PLAYER TO RENAME HIM'})])]));
var nv=NP.teamView('nat:'+n.code);
if(nv){body.push(label('THE NATION'));body.push(h('ul','pui-rlist',null,[sideRow(nv,0)]));}
[{t:'PROBABLE XI',list:rows.filter(function(r){return r.xi;})},{t:'REST OF THE SQUAD',list:rows.filter(function(r){return!r.xi;})}].forEach(function(g){
if(!g.list.length)return;
body.push(label(g.t,h('span','pui-label-note num',{text:String(g.list.length)})));
body.push(h('ul','pui-rlist',null,g.list.map(function(r,i){return rosterRow(r,n,i);})));
});
var PDn=PD().nation(n.code),provs=PDn?arr(PDn.provinces).concat(arr(PDn.second)):[];
if(provs.length){
body.push(label('DOMESTIC SIDES',h('span','pui-label-note num',{text:String(provs.length)})));
body.push(h('ul','pui-rlist',null,provs.map(function(pv,i){
var v=NP.teamView('dom:'+pv.id);
return v?sideRow(v,i,function(){ui.side=v.key;render('roster',d,{nav:'fwd'});}):null;
})));
}
}else{

ui.nation=null;ui.side=null;
var c=NP.count();
sub=segmented(ROSTER_TABS,ui.tab,function(id){ui.tab=id;ui.q='';render('roster',d,{instant:true});},'Names','pui-tabs');
body.push(h('p','sec-note pui-intro',{text:c.total?'Your names show in every mode: '+c.players+' '+plw(c.players,'player')+' and '+c.teams+' '+plw(c.teams,'side')+' renamed so far.'
:'Rename any player or side. Your names show in every mode: scorecards, commentary, the news.'}));

var LPn=lpApi()?lpApi().count():0;
if(lpApi())body.push(tap('pui-rrow pui-rside pui-rlogos tx-press'+(LPn?' is-edited':''),{'data-fid':'logos','aria-label':'Logos'},[
h('span','pui-rrow-face pui-rside-badge',null,icon('shield','pui-rlogos-ic')),
h('span','pui-rrow-t',null,[h('b',null,{text:'LOGOS'}),h('small',null,[h('span',null,{text:LPn?LPn+' '+plw(LPn,'SIDE','SIDES')+' WITH YOUR LOGOS':'YOUR OWN TEAM LOGOS, FROM A FILE'})])]),
icon('next','pui-rrow-go')
],function(){ui.logos=true;render('roster',d,{nav:'fwd'});}));
var results=h('div','pui-rsearch-out',{'aria-live':'polite'});
var list=h('div','pui-rtab');
var q=h('input','pui-input pui-rsearch',{type:'search',value:ui.q||'',maxlength:'24',autocomplete:'off',autocapitalize:'words',spellcheck:'false',placeholder:'Search a name','aria-label':'Search a player or side by name',enterkeyhint:'search','data-fid':'rsearch'});
var paint=function(){
var v=str(q.value).trim();
ui.q=v;
results.innerHTML='';
var on=v.length>=2;
toggle(list,'is-hidden',on);
if(!on)return;
var r=rosterSearch(v),kids=[];
if(r.sides.length){kids.push(label('SIDES',h('span','pui-label-note num',{text:String(r.sides.length)})));kids.push(h('ul','pui-rlist',null,r.sides.map(function(x,i){return sideRow(x,i);})));}
if(r.players.length){kids.push(label('PLAYERS',h('span','pui-label-note num',{text:String(r.players.length)+(r.players.length>=40?'+':'')})));kids.push(h('ul','pui-rlist',null,r.players.map(function(x,i){return rosterRow(x,x.nat?nationOf(x.nat):null,i);})));}
if(!kids.length)kids.push(empty('No player or side by that name.','search'));
append(results,kids);
};
var qt=0;
q.addEventListener('input',function(){clearTimeout(qt);qt=later(paint,140);});
['keydown','keyup','keypress'].forEach(function(t){q.addEventListener(t,function(ev){ev.stopPropagation();if(t==='keydown'&&ev.key==='Enter'){try{q.blur();}catch(e){}}});});

q.addEventListener('focus',function(){if(NP.ensureAll)NP.ensureAll(function(){if(S.screen==='roster'&&str(q.value).trim().length>=2)paint();});});
body.push(h('label','pui-rsearch-box',null,[icon('search','pui-rsearch-ic'),q]));
body.push(results);
if(ui.tab==='men'||ui.tab==='women'){
var ready=ui.tab==='men'||rosterNeed('women'),wsrc=ui.tab==='women'?womenApi():R;
if(!ready|| !wsrc)list.appendChild(empty('Fetching the women\'s squads\u2026','globe'));
else{
var all=NP.data().players;
list.appendChild(h('div','pui-rnats',null,rosterNations().filter(function(n){return wsrc.nations[n.code]&&arr(wsrc.nations[n.code].players).length;}).map(function(n,i){
var ps=arr(wsrc.nations[n.code].players),edited=ps.filter(function(x){return x&&all[String(x.id)];}).length;
return tap('pui-rnat tx-item tx-press'+(edited?' is-edited':''),{'data-fid':'rnat-'+n.code,'aria-label':n.name+', '+ps.length+' players'+(edited?', '+edited+' renamed':''),style:{'--i':String(Math.min(12,i))}},[
flag(n.code,'pui-rnat-flag'),
h('span','pui-rnat-t',null,[h('b',null,{text:upper(n.name),style:{'--wl':String(Math.max(4,longestWord(n.name)))}}),h('small','num',{text:edited?edited+' RENAMED':ps.length+' PLAYERS'})])
],function(){ui.nation=n.code;render('roster',d,{nav:'fwd'});});
})));
}
}else if(ui.tab==='sides'){
[{g:'nat',t:'NATIONS'},{g:'tpl',t:'THE LEAGUES'},{g:'club',t:'CLUBS'}].forEach(function(G){
var vs=NP.teamKeys(G.g);
if(!vs.length)return;
list.appendChild(label(G.t,h('span','pui-label-note num',{text:String(vs.length)})));
list.appendChild(h('ul','pui-rlist',null,vs.map(function(v,i){return sideRow(v,i);})));
});
list.appendChild(h('p','sec-note pui-intro',{text:'The domestic sides are under each nation, on MEN and WOMEN.'}));
}else{
var qs=NP.teamKeys('qp');
list.appendChild(label('THE PLAY NOW SIDES',h('span','pui-label-note num',{text:String(qs.length)})));
list.appendChild(h('ul','pui-rlist',null,qs.map(function(v,i){return sideRow(v,i,function(){ui.side=v.key;render('roster',d,{nav:'fwd'});});})));
}
body.push(list);
if(str(ui.q).length>=2)later(paint,0);
}
var cnt=NP.count();
foot=[btn('btn-secondary',[icon('fileout'),h('span',null,{text:'YOUR PACK'})],function(){openPackSheet();},{fid:'pack'}),

cnt.total||cnt.looks?confirmBtn('btn-secondary','RESET ALL','RESET '+(cnt.total||cnt.looks)+' '+(cnt.total?plw(cnt.total,'NAME','NAMES'):plw(cnt.looks,'LOOK','LOOKS'))+'?',function(){
NP.resetAll();toast({text:'Every name is back as the game shipped it. YOUR PACK, UNDO puts yours back.'});refresh();
},{fid:'reset-all'}):null];
return panelScreen({title:title,cls:'pui-panel--roster',scrollKey:'roster-'+ui.tab+(ui.nation||'')+(ui.side||''),sub:sub,body:body,foot:foot,footCls:'panel-foot--row'});
};

function rosterBack(){
var ui=S.ui.roster;
if(!ui)return false;
if(ui.logos){ui.logos=false;render('roster',S.data,{nav:'back'});return true;}
if(ui.side){ui.side=null;render('roster',S.data,{nav:'back'});return true;}
if(ui.nation){ui.nation=null;render('roster',S.data,{nav:'back'});return true;}
return false;
}
function keyStop(el,onEnter){
['keydown','keyup','keypress'].forEach(function(t){el.addEventListener(t,function(ev){ev.stopPropagation();if(t==='keydown'&&ev.key==='Enter'&&onEnter)onEnter();});});
}
function textIn(value,max,label0,fid,o){
o=o||{};
var el=h('input','pui-input',{type:'text',value:value||'',maxlength:String(max),autocomplete:'off',autocapitalize:o.caps||'words',spellcheck:'false','aria-label':label0,enterkeyhint:'done','data-fid':fid,placeholder:o.placeholder||null});
return el;
}


function openRosterEdit(id){
var NP=npApi(),RA=rosterApi();
if(!NP)return;
id=NP.pid(id);
var info= /^qp:/.test(id)?null:proFn('realPlayer',[id]),sp=NP.shippedPlayer(id);
if(!sp)return;
var ed=NP.player(id)||{},cur=ed.name?{name:ed.name,short:ed.short}:sp;
var raw=info?info.real:null,row=info?info.row:null,n=info?nationOf(info.nation):null,kit=n?kitOf(n):kitOf(null);
var woman= !!(raw&&raw.g==='f')|| !!(row&&row.g==='f');
var nameIn=textIn(cur.name,NP.LIMITS.name,'Player name','rname');
var shortIn=textIn(ed.name?cur.short:'',NP.LIMITS.short,'Scorecard name','rshort',{caps:'characters',placeholder:NP.shortOf(cur.name)});
var shortTouched= !!ed.name&&ed.short!==NP.shortOf(ed.name);
var msg=h('p','pui-code-msg',{role:'status','aria-live':'polite'});
nameIn.addEventListener('input',function(){var s=NP.shortOf(nameIn.value);shortIn.setAttribute('placeholder',s||'');if(!shortTouched)shortIn.value='';});
shortIn.addEventListener('input',function(){shortTouched= !!str(shortIn.value).trim();});
keyStop(nameIn,save);keyStop(shortIn,save);
function save(){
var v=str(nameIn.value).replace(/\s+/g,' ').trim();
var r=NP.setPlayer(id,{name:v,short:str(shortIn.value).trim()});
if(r.error){setText(msg,'That name needs at least two letters.');msg.className='pui-code-msg is-warn';return;}
closeModal(true);

toast({text:r.reset?'Back to '+sp.name+'.':(cur.name&&cur.name!==r.name?cur.name+' is now '+r.name+'. ':r.name+': ')+r.short+' on the scorecard.'});
refresh();
}
var saveB=btn('btn-primary',[h('span',null,{text:'SAVE'}),icon('check')],save,{fid:'rsave'});
saveB.setAttribute('data-primary','');
var canLook= !!(info&&RA&&lookEditable());
var qpM= /^qp:([A-Z]+):(\d+)$/.exec(id),qpT=qpM&&TC.Data?TC.Data.getTeam(qpM[1]):null,qpP=qpT?qpT.players[+qpM[2]]:null;
if(qpT&&qpT.kit)kit={shirt:qpT.kit.shirt,accent:qpT.kit.accent||qpT.kit.shirt,trousers:qpT.kit.trousers};
var face=row?portraitImg(row.look,kit,'pui-prof-img',null,true):lazyPortrait(qpP?qpP.look:null,kit,'pui-prof-img');
var content=h('div','pui-redit',null,[
h('div','pui-prof-head',{style:{'--kit':kit.shirt,'--kit2':kit.accent}},[
h('div','pui-prof-face',null,[face,n?flag(n.code,'pui-prof-flag'):null]),
h('div','pui-prof-id',null,[
n?h('div','pui-card-nat',null,[flag(n.code),h('span',null,{text:upper(n.name)})]):h('div','pui-card-nat',null,h('span',null,{text:qpT?'PLAY NOW':'DOMESTIC'})),
profName(cur.name),
h('small','pui-redit-orig',{text:ed.name?'THE GAME CALLS '+(woman?'HER ':'HIM ')+upper(sp.name):'THE GAME\'S OWN NAME'})
])
]),
label('NAME',ed.name?btn('btn-ghost btn-sm pui-redit-reset','RESET',function(){nameIn.value=sp.name;shortIn.value='';shortTouched=false;shortIn.setAttribute('placeholder',sp.short);try{nameIn.focus();}catch(e){}},{fid:'rname-reset'}):null),
nameIn,
label('ON THE SCORECARD',h('span','pui-label-note',{text:'THE SURNAME IF BLANK'})),
shortIn,
msg,
info?label('LOOK',ed.look?h('span','pui-label-note',{text:'EDITED'}):null):null,
info?h('div','pui-redit-look',null,[
canLook?btn('btn-secondary',[icon('edit'),h('span',null,{text:'EDIT LOOK'})],function(){closeModal(true);openLookEditor(id);},{fid:'rlook'})
:h('p','sec-note',{text:'Looks are edited in the game itself, with the 3D preview.'}),
ed.look?confirmBtn('btn-ghost','RESET LOOK','SURE?',function(){NP.resetPlayer(id,'look');refresh();openRosterEdit(id);},{fid:'rlook-reset'}):null
]):null,
h('div','pui-redit-foot',null,[info?btn('btn-ghost',[icon('info'),h('span',null,{text:'CARD'})],function(){openProfile({id:id,realId:String(id)},{});},{fid:'rcard',label:'Player card'}):null,saveB])
]);
openModal(content,{cls:'pui-modal-card--edit',label:'Rename '+cur.name});
}


function openTeamEdit(key){
var NP=npApi();
var v=NP?NP.teamView(key):null;
if(!v)return;
var sh=v.shipped,isNat=v.kind==='nat',code=isNat?key.slice(4):null,LP=lpApi();
var nameIn=textIn(v.name,NP.LIMITS.team,'Side name','tname');
var shortIn=textIn(v.short,NP.LIMITS.teamShort,'Short name','tshort');
var codeIn=v.code!==undefined?textIn(v.code,NP.LIMITS.code,'Code','tcode',{caps:'characters'}):null;
var adjIn=isNat?textIn(v.adj,NP.LIMITS.adj,'Its people','tadj'):null;
var msg=h('p','pui-code-msg',{role:'status','aria-live':'polite'});
[nameIn,shortIn,codeIn,adjIn].forEach(function(el){if(el)keyStop(el,save);});
function save(){
var patch={name:str(nameIn.value).trim(),short:str(shortIn.value).trim()};
if(codeIn)patch.code=str(codeIn.value).trim();
if(adjIn)patch.adj=str(adjIn.value).trim();
var r=NP.setTeam(key,patch);
if(r.error){setText(msg,r.error==='code'?'A code is two to four letters.':'A name needs at least two letters.');msg.className='pui-code-msg is-warn';return;}
closeModal(true);
toast({text:r.view.edited?(v.name&&v.name!==r.view.name?v.name+' is now '+r.view.name+'.':'Saved: '+r.view.name+'.'):'Back to '+sh.name+'.'});
refresh();
}
var saveB=btn('btn-primary',[h('span',null,{text:'SAVE'}),icon('check')],save,{fid:'tsave'});
saveB.setAttribute('data-primary','');
var lgo=isNat&&LP&&LP.has(key)?LP.nodeFor(null,'md',code):null;
var badge=lgo?h('span','pui-badge pui-rhead-crest',null,lgo):isNat?flag(code,'pui-rhead-flag'):teamBadge({name:v.name,code:v.code,kit:sideKit(key)},'pui-rhead-crest');
var content=h('div','pui-redit pui-tedit',null,[
h('div','pui-rhead',null,[badge,h('div','pui-rhead-t',null,[fitHead(v.name),
h('small',null,{text:v.edited?'THE GAME CALLS IT '+upper(sh.name):'THE GAME\'S OWN NAME'})])]),
label('NAME',v.edited?btn('btn-ghost btn-sm pui-redit-reset','RESET',function(){
nameIn.value=sh.name||'';shortIn.value=sh.short||'';if(codeIn)codeIn.value=sh.code||'';if(adjIn)adjIn.value=sh.adj||'';
},{fid:'tname-reset'}):null),
nameIn,
label('SHORT NAME'),shortIn,
codeIn?label('CODE',h('span','pui-label-note',{text:'2 TO 4 LETTERS'})):null,codeIn,
adjIn?label('ITS PEOPLE',h('span','pui-label-note',{text:'AS IN "THE '+upper(sh.adj||'')+' XI"'})):null,adjIn,
isNat?h('p','sec-note',{text:'Its three letters, '+code+', stay: that is how the game knows it.'}):null,
msg,

LP?label('LOGO',LP.has(key)?h('span','pui-label-note',{text:LP.info(key).src==='own'?'YOUR PICTURE':'FROM YOUR PACK'}):null):null,
LP?h('div','pui-redit-look pui-tedit-logo',null,[
btn('btn-secondary',[icon('filein'),h('span',null,{text:'PICK A PICTURE'})],function(){closeModal(true);pickTeamLogo(key,function(){openTeamEdit(key);});},{fid:'tlogo'}),
LP.has(key)?confirmBtn('btn-ghost','RESET LOGO','SURE?',function(){LP.reset(key).then(function(){refresh();openTeamEdit(key);});},{fid:'tlogo-reset'}):null
]):null,
LP?h('p','sec-note',{text:'PNG, JPG or WEBP. It stays on this phone.'}):null,
h('div','pui-redit-foot',null,[saveB])
]);
openModal(content,{cls:'pui-modal-card--edit',label:'Rename '+v.name});
}


var PACK_WHY={format:'That isn\'t a Matchday Cricket name pack.',kind:'That isn\'t a Matchday Cricket name pack.',check:'That code was changed or mistyped.',
version:'That pack is from a newer version of the game. Update the game first.',empty:'That file is empty.',too_big:'That file is too big to be a name pack.',
read:'The file could not be read. Try again.',none:'This device has no way to pick a file here.'};
function packWho(m){
var bits=[m&&m.author?'BY '+upper(m.author):''];
var t=m&&m.made?Date.parse(m.made):0;
if(t){var dt=new Date(t);bits.push(dt.getDate()+' '+['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][dt.getMonth()]+' '+dt.getFullYear());}
return bits.filter(Boolean).join(' · ');
}
function openPackSheet(){
var NP=npApi(),SB=TC.SaveBackup;
if(!NP)return;
var c=NP.count(),m=NP.meta(),note=NP.prevNote();
var msg=h('p','pui-code-msg',{role:'status','aria-live':'polite'});
var say=function(t,tone){setText(msg,t||'');msg.className='pui-code-msg'+(tone?' is-'+tone:'');};
var nameIn=textIn(m.name||'',NP.LIMITS.packName,'Pack name','pname',{placeholder:'My names',caps:'sentences'});
var byIn=textIn(m.author||'',NP.LIMITS.author,'Made by','pby',{placeholder:'Your name'});
var keepMeta=function(){NP.setMeta({name:nameIn.value,author:byIn.value});};
[nameIn,byIn].forEach(function(el){keyStop(el,keepMeta);el.addEventListener('change',keepMeta);el.addEventListener('blur',keepMeta);});
var none= !c.total&& !c.looks;
var out=function(how){
return function(){
keepMeta();
if(none){say('No names to share yet. Rename a player or side first.','warn');return;}
var f=NP.makeFile({name:nameIn.value,author:byIn.value});
var p= !SB?Promise.resolve('failed'):how==='save'?SB.saveText(f.name,f.text,''):SB.shareText(f.name,f.text,'My Matchday Cricket names: '+f.count.players+' '+plw(f.count.players,'player')+', '+f.count.teams+' '+plw(f.count.teams,'side')+'. Open it in the game: Settings, MORE, NAMES.');
p.then(function(r){
if(r==='saved')say('Saved: '+f.name+'.','ok');
else if(r==='downloaded')say('Saved to your downloads: '+f.name+'.','ok');
else if(r==='cancelled')say('');
else if(r==='failed'||r==='too_big')say('The file could not be made. Try again.','warn');
else say('Sent. '+f.count.players+' '+plw(f.count.players,'player')+' and '+f.count.teams+' '+plw(f.count.teams,'side')+' in it.','ok');
},function(){say('The file could not be made. Try again.','warn');});
};
};
var onPhone= !!(SB&&typeof SB.canSaveToPhone==='function'&&SB.canSaveToPhone());
var row=function(ic,t,s,b){return h('div','pui-pack-row',null,[icon(ic,'pui-pack-ic'),h('span','pui-pack-t',null,[h('b',null,{text:t}),h('small',null,{text:s})]),b]);};
var go=function(word,fn,fid,cls){return btn((cls||'btn-secondary')+' btn-sm pui-pack-go',[h('span',null,{text:word})],fn,{fid:fid});};
var from=m.from&&m.from.length?m.from[m.from.length-1]:null;
var rows=[];
if(onPhone)rows.push(row('fileout','SAVE TO THIS PHONE','A small file, in Downloads or a folder you pick.',go('SAVE',out('save'),'pack-save')));
rows.push(row('fileout',onPhone?'SHARE IT':'SAVE THE FILE',onPhone?'The same file to a chat, email or Drive.':'A small file of your names. Keep it, or send it to a friend.',go(onPhone?'SHARE':'SAVE',out('share'),'pack-share')));
rows.push(row('filein','OPEN A PACK','A file a friend sent. You see what it changes first.',go('OPEN',function(){keepMeta();openPackFile(say);},'pack-open','btn-primary')));
rows.push(row('code','PACK CODE','Small packs fit in a line of text you can paste.',go('CODE',function(){keepMeta();openPackCode();},'pack-code')));
if(note)rows.push(row('undo',note.what==='reset'?'UNDO THE RESET':'UNDO THE LAST PACK',note.what==='reset'?'Your '+note.n+' '+plw(note.n,'name')+' from before RESET ALL come back.':'Your names as they were before '+(note.name?'"'+note.name+'"':'that pack')+'.',
confirmBtn('btn-secondary btn-sm pui-pack-go','UNDO','SURE?',function(){var r=NP.undo();closeModal(true);toast({text:r.ok?'Done. Your names are as they were.':'There is nothing to undo.'});refresh();},{fid:'pack-undo'})));
openModal(h('div','pui-codebox pui-packbox',null,[
h('h3','pui-modal-t',{text:'YOUR NAME PACK'}),
h('p','sec-note',{text:none?'Nothing renamed yet. Every name is the game\'s own.':c.players+' '+plw(c.players,'player')+' and '+c.teams+' '+plw(c.teams,'side')+' renamed'+(c.looks?', '+c.looks+' new '+plw(c.looks,'look'):'')+'.'}),
from?h('p','sec-note pui-pack-from',{text:'Last pack opened: '+from.name+(from.author?' by '+from.author:'')+'.'}):null,
h('div','pui-pack-meta',null,[h('label',null,[h('small',null,{text:'PACK NAME'}),nameIn]),h('label',null,[h('small',null,{text:'MADE BY'}),byIn])]),
h('div','pui-pack-rows',null,rows),
msg,
h('p','sec-note pui-pack-note',{text:'A pack is yours: the game never sends one anywhere or lists anybody\'s.'})
]),{cls:'pui-modal-card--code pui-modal-card--pack',label:'Your name pack'});
}
function openPackFile(say){
var SB=TC.SaveBackup,NP=npApi();
if(!SB||typeof SB.pick!=='function'){say(PACK_WHY.none,'warn');return;}
SB.pick().then(function(p){
if(!p||p.error){if(p&&p.error&&p.error!=='cancelled')say(PACK_WHY[p.error]||PACK_WHY.read,'warn');return;}
NP.ensureAll(function(){
var r=NP.read(p.text);
if(!r.ok){say(PACK_WHY[r.error]||PACK_WHY.format,'warn');return;}
openPackPreview(r);
});
},function(){say(PACK_WHY.read,'warn');});
}

function openPackPreview(r){
var NP=npApi(),pv=NP.preview(r),mt=pv.meta||{};
var lines=[];
lines.push(pv.total?'It renames '+pv.players+' '+plw(pv.players,'player')+' and '+pv.teams+' '+plw(pv.teams,'side')+'.':'Nothing in it is new: every name in it is already yours.');
if(pv.same&&pv.total)lines.push(pv.same+' '+plw(pv.same,'name is','names are')+' already the same.');
if(pv.kept)lines.push('Your other '+pv.kept+' '+plw(pv.kept,'rename')+' stay.');
if(pv.unknown)lines.push(pv.unknown+' '+plw(pv.unknown,'name is','names are')+' for players or sides this version of the game doesn\'t have. '+(pv.unknown===1?'It is':'They are')+' skipped.');
if(pv.bad)lines.push(pv.bad+' '+plw(pv.bad,'name','names')+' could not be read. Skipped.');
if(pv.looks)lines.push('It brings '+pv.looks+' new '+plw(pv.looks,'look')+' too.');
var apply=btn('btn-primary',[h('span',null,{text:'APPLY'}),icon('check')],function(){
var res=NP.importPack(r);
closeModal(true);
toast({text:res.ok?'Pack on: '+(res.players+res.teams)+' '+plw(res.players+res.teams,'name')+' changed. YOUR PACK, UNDO takes it off.':'That pack could not be applied.'});
refresh();
},{fid:'pack-apply',disabled: !pv.total&& !pv.looks});
apply.setAttribute('data-primary','');
openModal(h('div','pui-codebox pui-packbox pui-packprev',null,[
h('h3','pui-modal-t',{text:'OPEN THIS PACK?'}),
h('div','pui-pack-card',null,[icon('filein','pui-pack-ic'),h('span','pui-pack-t',null,[h('b',null,{text:upper(mt.name||'A name pack')}),h('small',null,{text:packWho(mt)||'NO NAME ON IT'})])]),
h('ul','pui-pack-lines',null,lines.map(function(t){return h('li',null,{text:t});})),
h('p','sec-note',{text:'You can take it off again: YOUR PACK, UNDO.'}),
h('div','pui-redit-foot',null,[btn('btn-ghost',[h('span',null,{text:'CANCEL'})],function(){closeModal();},{fid:'pack-cancel',back:true}),apply])
]),{cls:'pui-modal-card--code pui-modal-card--pack',label:'Open this pack?'});
}

function openPackCode(){
var NP=npApi();
if(!NP)return;
var msg=h('p','pui-code-msg',{role:'status','aria-live':'polite'});
var say=function(t,tone){setText(msg,t||'');msg.className='pui-code-msg'+(tone?' is-'+tone:'');};
var c=NP.count(),code=c.total||c.looks?NP.exportCode():null;
var out=h('textarea','pui-code',{readonly:true,rows:'3',spellcheck:'false','aria-label':'Your pack code'});
var inp=h('textarea','pui-code',{rows:'3',spellcheck:'false',autocomplete:'off',autocapitalize:'off',autocorrect:'off',placeholder:'Paste a pack code here','aria-label':'Pack code to open'});
out.value=code||'';
[out,inp].forEach(function(ta){keyStop(ta);});
function selectAll(ta){try{ta.focus({preventScroll:true});ta.select();ta.setSelectionRange(0,ta.value.length);}catch(e){}}
var copy=btn('btn-secondary btn-sm',[h('span',null,{text:'COPY'})],function(){
var ok=function(){say('Copied. Paste it to a friend, or somewhere safe.','ok');};
var fallback=function(){
selectAll(out);
var done=false;
try{done= !!(document.execCommand&&document.execCommand('copy'));}catch(e){done=false;}
if(done)ok();else say('The clipboard is shy. The code is selected: long-press it and copy.','warn');
};
try{
var cb=navigator.clipboard;
if(cb&&typeof cb.writeText==='function'){var pr=cb.writeText(out.value);if(pr&&typeof pr.then==='function'){pr.then(ok,fallback);return;}}
}catch(e){}
fallback();
},{fid:'copy',disabled: !code});
var go=btn('btn-primary btn-sm',[h('span',null,{text:'OPEN'})],function(){
NP.ensureAll(function(){
var r=NP.read(inp.value);
if(!r.ok){say(PACK_WHY[r.error]||'That code did not work.','warn');return;}
openPackPreview(r);
});
},{fid:'import'});
openModal(h('div','pui-codebox',null,[
h('h3','pui-modal-t',{text:'PACK CODE'}),
h('p','sec-note',{text:code?'Your names in one line. Back them up, or send them to a friend.':c.total?'Too many names for a code. Save the pack as a file instead.':'No names yet: this is the game as shipped.'}),
label('YOUR CODE'),out,h('div','pui-code-row',null,copy),
label('OPEN A CODE'),inp,h('div','pui-code-row',null,go),
msg
]),{cls:'pui-modal-card--code',label:'Pack code'});
}







function lpApi(){var L=TC.LogoPack;return L&&typeof L.readPack==='function'?L:null;}
var LOGO_WHY={empty:'That file is empty.',too_big:'That file is too big. A logo pack is 20 MB at most.',
format:'That isn\'t a logo pack. A pack is a .tonkpack or .zip file.',manifest:'That file has no manifest.json the game can read.',
kind:'That isn\'t a Matchday Cricket logo pack.',version:'That pack is from a newer version of the game. Update the game first.',
encrypted:'That zip has a password. Use one without.',too_many:'That zip holds too many files.',read:'The file could not be read. Try again.',
none:'This device has no way to pick a file here.',store:'The logos could not be kept on this phone. Try again.',
svg:'SVG pictures are not taken. Use a PNG, JPG or WEBP.',bad:'That picture could not be read. Use a PNG, JPG or WEBP.',key:'That side is not in this version of the game.'};
function kindWord(key){
var k=String(key).split(':')[0];
return k==='nat'?'NATION':k==='dom'?'DOMESTIC':k==='tpl'?(/:f$/.test(key)?'WOMEN\'S LEAGUE':'LEAGUE'):k==='ofl'?'PASSPORT LEAGUE':k==='qp'?'PLAY NOW':'CLUB';
}
function logoImg(url,cls){return h('img',cls||'pui-logo-img',{src:url,alt:'','aria-hidden':'true',draggable:'false',decoding:'async',loading:'lazy'});}

function logoFirst(go){
var L=lpApi();
if(!L||L.seen()){go();return;}
var pick=btn('btn-primary',[h('span',null,{text:'PICK A FILE'})],function(){L.markSeen();closeModal(true);go();},{fid:'logo-first-go'});
pick.setAttribute('data-primary','');
openModal(h('div','pui-codebox pui-packbox',null,[
h('h3','pui-modal-t',{text:'YOUR OWN LOGOS'}),
h('p','sec-note pui-logo-line',{text:L.LINE}),
h('p','sec-note',{text:'Nothing changes until you press APPLY. REMOVE ALL puts our crests back.'}),
h('div','pui-redit-foot',null,[btn('btn-ghost',[h('span',null,{text:'CANCEL'})],function(){closeModal();},{fid:'logo-first-cancel',back:true}),pick])
]),{cls:'pui-modal-card--code pui-modal-card--pack',label:'Your own logos'});
}

function openLogoFile(say){
var L=lpApi();
if(!L)return;
logoFirst(function(){
L.pickFile().then(function(p){
if(!p||p.error){if(p&&p.error&&p.error!=='cancelled')say(LOGO_WHY[p.error]||LOGO_WHY.read,'warn');return;}
var line=h('p','sec-note num',{role:'status','aria-live':'polite',text:'Opening the file\u2026'});
openModal(h('div','pui-codebox pui-packbox',null,[h('h3','pui-modal-t',{text:'READING THE PACK'}),line]),{cls:'pui-modal-card--code pui-modal-card--pack',label:'Reading the pack'});
L.readPack(p.buf,{onProgress:function(n,of){setText(line,n+' of '+of+' pictures');}}).then(function(r){
closeModal(true);
if(!r|| !r.ok){say(LOGO_WHY[r&&r.error]||LOGO_WHY.format,'warn');return;}
openLogoPreview(r);
},function(){closeModal(true);say(LOGO_WHY.read,'warn');});
},function(){say(LOGO_WHY.read,'warn');});
});
}

function openLogoPreview(r){
var L=lpApi(),rp=r.report,mt=r.meta||{},lines=[];
r.items.forEach(function(it){if(!it.url){try{it.url=window.URL.createObjectURL(it.blob);}catch(e){it.url='';}}});
if(rp.unknown)lines.push(rp.unknown+' '+plw(rp.unknown,'side is','sides are')+' not in this version of the game. Skipped.');
if(rp.missing)lines.push(rp.missing+' '+plw(rp.missing,'picture is','pictures are')+' missing from the file. Skipped.');
if(rp.bad)lines.push(rp.bad+' '+plw(rp.bad,'picture','pictures')+' could not be read. Skipped.');
if(rp.svg)lines.push(rp.svg+' SVG '+plw(rp.svg,'picture','pictures')+' skipped. Use PNG, JPG or WEBP.');
if(rp.over)lines.push(rp.over+' over the limit of '+L.LIMITS.images+' pictures. Skipped.');
var done=false,drop=function(){if(!done){done=true;L.discard(r);}};
var apply=btn('btn-primary',[h('span',null,{text:'APPLY'}),icon('check')],function(){
done=true;
L.applyPack(r).then(function(res){
closeModal(true);
toast({text:res.ok?'Logos on: '+res.n+' '+plw(res.n,'side')+'. REMOVE ALL puts our crests back.':LOGO_WHY.store});
refresh();
});
},{fid:'logo-apply',disabled: !r.items.length});
apply.setAttribute('data-primary','');
var grid=h('ul','pui-logo-grid',null,r.items.map(function(it){
return h('li','pui-logo-cell',{title:it.name},[logoImg(it.url,'pui-logo-img'),h('small',null,{text:upper(it.name)})]);
}));
openModal(h('div','pui-codebox pui-packbox pui-packprev pui-logoprev',null,[
h('h3','pui-modal-t',{text:'APPLY THESE LOGOS?'}),
h('div','pui-pack-card',null,[icon('filein','pui-pack-ic'),h('span','pui-pack-t',null,[h('b',null,{text:upper(mt.name||'A logo pack')}),h('small',null,{text:mt.author?'BY '+upper(mt.author):'NO NAME ON IT'})])]),
h('p','pui-logo-count num',{text:rp.matched+' of '+rp.teams+' teams matched'}),
lines.length?h('ul','pui-pack-lines',null,lines.map(function(t){return h('li',null,{text:t});})):null,
r.items.length?grid:empty('No logo in this file matches a side in the game.','info'),
h('p','sec-note pui-logo-line',{text:L.LINE}),
h('div','pui-redit-foot',null,[btn('btn-ghost',[h('span',null,{text:'CANCEL'})],function(){drop();closeModal();},{fid:'logo-cancel',back:true}),apply])
]),{cls:'pui-modal-card--code pui-modal-card--pack pui-modal-card--logos',label:'Apply these logos?',onClose:drop});
}

function exportLogoTemplate(say,b){
var L=lpApi(),Sh=TC.Share;
if(!L|| !Sh||typeof Sh.file!=='function'){say('The template could not be made here.','warn');return;}
if(b)b.disabled=true;
say('Drawing the crests\u2026');
L.makeTemplate(function(n,of){if(n%10===0||n===of)say('Drawing the crests\u2026 '+n+' of '+of);}).then(function(t){
return Sh.file(t.blob,t.name,'application/zip','').then(function(how){
if(b)b.disabled=false;
if(how==='cancelled')say('');
else if(how==='failed')say('The template could not be made. Try again.','warn');
else say(how==='downloaded'?'Saved to your downloads: '+t.name+'.':'Made: '+t.n+' sides in '+t.name+'.','ok');
});
}).then(null,function(){if(b)b.disabled=false;say('The template could not be made. Try again.','warn');});
}

function pickTeamLogo(key,after){
var L=lpApi();
if(!L)return;
logoFirst(function(){
L.pickFile(L.LIMITS.image).then(function(p){
if(!p||p.error){if(p&&p.error&&p.error!=='cancelled')toast({text:p.error==='too_big'?'That picture is too big: 8 MB at most.':LOGO_WHY[p.error]||LOGO_WHY.read});return;}
L.setOwn(key,p.buf).then(function(r){
toast({text:r.ok?'Your picture is on. RESET LOGO puts our crest back.':LOGO_WHY[r.error]||LOGO_WHY.bad});
refresh();
if(after)after();
});
});
});
}

function logosPage(){
var L=lpApi(),NP=npApi(),body=[];
if(!L|| !NP){body.push(empty('Logos are not in this build.','info'));return panelScreen({title:'LOGOS',cls:'pui-panel--roster pui-panel--logos',scrollKey:'roster-logos',body:body});}
var n=L.count(),m=L.meta();
var msg=h('p','pui-code-msg',{role:'status','aria-live':'polite'});
var say=function(t,tone){setText(msg,t||'');msg.className='pui-code-msg'+(tone?' is-'+tone:'');};
body.push(h('p','sec-note pui-intro',{text:n?'Your logos show in place of our crests on '+n+' '+plw(n,'side')+'. Every other side keeps its crest.'
:'Put your own logos on the sides, from one pack file. Every side without one keeps our crest.'}));
if(m&&m.name)body.push(h('div','pui-pack-card',null,[icon('filein','pui-pack-ic'),h('span','pui-pack-t',null,[h('b',null,{text:upper(m.name)}),h('small',null,{text:(m.author?'BY '+upper(m.author)+' · ':'')+m.n+' '+plw(m.n,'LOGO','LOGOS')})])]));
var row=function(ic,t,s,b){return h('div','pui-pack-row',null,[icon(ic,'pui-pack-ic'),h('span','pui-pack-t',null,[h('b',null,{text:t}),h('small',null,{text:s})]),b]);};
var go=function(word,fn,fid,cls){var b=btn((cls||'btn-secondary')+' btn-sm pui-pack-go',[h('span',null,{text:word})],function(){fn(b);},{fid:fid});return b;};
var rows=[
row('filein','PICK A FILE','A .tonkpack or .zip of pictures. You see every logo before it goes on.',go('PICK',function(){openLogoFile(say);},'logo-pick','btn-primary')),
row('fileout','EXPORT A TEMPLATE','Every side with our crest and its file name. Swap in your pictures.',go('EXPORT',function(b){exportLogoTemplate(say,b);},'logo-template'))
];
if(n)rows.push(row('undo','REMOVE ALL','Our crests come back on every side.',confirmBtn('btn-secondary btn-sm pui-pack-go','REMOVE','SURE?',function(){
L.removeAll().then(function(){toast({text:'Our crests are back on every side.'});refresh();});
},{fid:'logo-remove-all'})));
body.push(h('div','pui-pack-rows',null,rows));
body.push(msg);
body.push(h('p','sec-note pui-logo-line',{text:L.LINE}));
if(n){
body.push(label('YOUR LOGOS',h('span','pui-label-note num',{text:String(n)})));
body.push(h('ul','pui-rlist',null,L.keys().map(function(k,i){
var v=NP.teamView(k),inf=L.info(k);
if(!v)return null;
return h('li','tx-item',{style:{'--i':String(Math.min(10,i))}},h('div','pui-rrow pui-rside pui-rlogo',{'data-fid':'rl-'+k},[
h('span','pui-rrow-face pui-rside-badge',null,logoImg(L.urlOf(k),'pui-rlogo-img')),
h('span','pui-rrow-t',null,[h('b',null,[h('span','pui-rlogo-n',{text:v.name})]),h('small',null,[h('span',null,{text:kindWord(k)+' · '+(inf&&inf.src==='own'?'YOUR PICTURE':'FROM THE PACK')})])]),
confirmBtn('btn-ghost btn-sm pui-rlogo-reset','RESET','SURE?',function(){L.reset(k).then(function(){toast({text:v.name+' has our crest again.'});refresh();});},{fid:'rl-reset-'+k})
]));
})));
}
return panelScreen({title:'LOGOS',cls:'pui-panel--roster pui-panel--logos',scrollKey:'roster-logos',body:body});
}


function openMadeEdit(id,name0){
var Wd=worldApi(),NP=npApi();
if(!Wd||typeof Wd.renameMade!=='function')return;
var v=null;
try{v=Wd.player(id);}catch(e){v=null;}
if(!v)return;
var was=v.edited&&v.edited.was?v.edited.was:v.name;
var nameIn=textIn(v.name||name0,24,'Player name','mname');
var shortIn=textIn(v.edited&&v.edited.name?v.short:'',16,'Scorecard name','mshort',{caps:'characters',placeholder:NP?NP.shortOf(v.name):''});
var msg=h('p','pui-code-msg',{role:'status','aria-live':'polite'});
nameIn.addEventListener('input',function(){if(NP)shortIn.setAttribute('placeholder',NP.shortOf(nameIn.value));});
keyStop(nameIn,save);keyStop(shortIn,save);
function save(){
var r=Wd.renameMade(id,str(nameIn.value).trim(),str(shortIn.value).trim());
if(r.error){setText(msg,'That name needs at least two letters.');msg.className='pui-code-msg is-warn';return;}
try{if(typeof Wd.saveSoon==='function')Wd.saveSoon();}catch(e){}
closeModal(true);
toast({text:r.reset?'Back to '+r.name+'.':(v.name&&v.name!==r.name?v.name+' is now '+r.name+' in this career.':r.name+': saved in this career.')});
refresh();
}
var saveB=btn('btn-primary',[h('span',null,{text:'SAVE'}),icon('check')],save,{fid:'msave'});
saveB.setAttribute('data-primary','');
openModal(h('div','pui-redit',null,[
h('h3','pui-modal-t',{text:'RENAME '+upper(v.name)}),
h('p','sec-note',{text:'The game made '+(v.g==='f'?'her':'him')+' for this career, so the new name stays in this career.'}),
label('NAME',v.edited&&v.edited.name?btn('btn-ghost btn-sm pui-redit-reset','RESET',function(){nameIn.value=was;shortIn.value='';},{fid:'mname-reset'}):null),
nameIn,label('ON THE SCORECARD',h('span','pui-label-note',{text:'THE SURNAME IF BLANK'})),shortIn,msg,
h('div','pui-redit-foot',null,[saveB])
]),{cls:'pui-modal-card--edit',label:'Rename '+v.name});
}



function rosterEditor(opts){
opts=opts||{};
if(!S.inited)PUI.init();
mount();
S.rosterRet={screen:S.screen,data:S.data,stack:S.stack.slice(),onClose:typeof opts.onClose==='function'?opts.onClose:null};

var RU=S.ui.roster||(S.ui.roster={});
RU.logos= !!opts.logos;
RU.tab=opts.tab||'men';RU.nation=opts.nation&&realApi()&&realApi().nations[opts.nation]?opts.nation:null;RU.side=opts.side||null;RU.q='';
closeModal(true);
S.stack=[];
render('roster',{},{});
return PUI;
}
function closeRoster(){
var ret=S.rosterRet;
S.rosterRet=null;
closeModal(true);
if(ret&&ret.screen&&ret.screen!=='none'&&ret.screen!=='roster'&&BUILDERS[ret.screen]){S.stack=ret.stack||[];render(ret.screen,ret.data,{nav:'back'});}
else hide();
if(ret&&ret.onClose){try{ret.onClose();}catch(e){warn('roster onClose',e);}}
}




var LookEd={on:false,tour:null,id:null,look:null,lookKey:'',name0:''};
(function wrapCareerInit(){
var C=TC.CareerUI;
if(!C||typeof C.init!=='function'||C.init.__rosterWrapped)return;
var orig=C.init;
var wrapped=function(root,hs){if(hs&& !hs.__pro&& !hs.__roster)LookEd.tour=hs;return orig.call(C,root,hs);};
wrapped.__rosterWrapped=true;
C.init=wrapped;
})();
function lookEditable(){
var C=TC.CareerUI,G=TC.Game;
if(!C||typeof C.show!=='function'||typeof C.init!=='function'|| !G|| !window.THREE)return false;
if(typeof G.setPreviewCharacter!=='function'||typeof G.getPreviewCharacter!=='function'||typeof G.framePreview!=='function')return false;
try{return!(typeof G.inMatch==='function'&&G.inMatch());}catch(e){return false;}
}
function lookKit(){
if(LookEd.cb&&LookEd.cb.kit&&LookEd.cb.kit.shirt){var ck=LookEd.cb.kit;return{shirt:ck.shirt,trousers:ck.trousers||'#F4ECD8',accent:ck.accent||ck.shirt};}
var info=LookEd.id!==null?proFn('realPlayer',[LookEd.id]):null,k=kitOf(info?nationOf(info.nation):null);
return{shirt:k.shirt,trousers:k.trousers,accent:k.accent};
}
function lookSlot(){try{return TC.CareerUI.previewSlot();}catch(e){return null;}}
function lookPreview(){
var G=TC.Game;
if(!LookEd.on|| !LookEd.look)return false;
var opts={role:'batter',kit:lookKit(),headwear:'none'},key=JSON.stringify([LookEd.look,opts]);
try{
if(!G.getPreviewCharacter()){G.setPreviewCharacter(LookEd.look,opts);LookEd.lookKey=key;return true;}
if(key!==LookEd.lookKey){LookEd.lookKey=key;G.updatePreviewCharacter(LookEd.look,opts);}
}catch(e){warn('look preview',e);}
return false;
}
function lookFrame(rect,blend){
var G=TC.Game,ch=null;
try{ch=G.getPreviewCharacter();}catch(e){ch=null;}
if(!ch|| !LookEd.on)return;
try{
if(typeof G.setPreviewRect==='function')G.setPreviewRect(rect||null);
var W=window.innerWidth||1,H=window.innerHeight||1,span=1.3;
var r=rect||{left:W*0.08,top:H*0.06,width:W*0.84,height:H*0.6};
var fov=W>H?26:30,dist=clamp(span*H/(r.height*2*Math.tan(fov*Math.PI/360)),1.5,14);
ch.update(1/120);
var v=ch.getHeadWorldPosition(new window.THREE.Vector3());
v.y-=span*0.5-0.3;
G.framePreview(v,r,{dir:{x:0,z:1},dist:dist,fov:fov,side:0,push:0,blend:blend===undefined?0.6:blend});
}catch(e){warn('look frame',e);}
}
var lookHandlers={
__pro:true,__roster:true,
onCreate:function(dd){finishLook(dd||null,true);},
onCreateChange:function(dd){if(dd&&dd.appearance)LookEd.look=dd.appearance;if(lookPreview())lookFrame(lookSlot(),0);},
onBack:function(){finishLook(null,false);},
onScreen:function(name){
if(name!=='create')return;
try{TC.Game.showMenuScene({lineup:false,blend:0});}catch(e){}
lookPreview();
lookFrame(lookSlot(),0);
},
onPreviewSlot:function(rect){if(LookEd.on)lookFrame(rect,0.45);}
};


function lookEditorFor(o){
var C=TC.CareerUI;
if(!o|| !lookEditable()||LookEd.on)return false;
LookEd.on=true;LookEd.id=null;LookEd.lookKey='';LookEd.cb=o;
LookEd.look=JSON.parse(JSON.stringify(o.look||{}));
delete LookEd.look.age;
LookEd.name0=str(o.name).slice(0,16);
LookEd.hw0=LookEd.look.headwear&&LookEd.look.headwear!=='none'?LookEd.look.headwear:null;
if(S.layer)toggle(S.layer,'is-away',true);
toggle(document.body,'pui-look-edit',true);
try{if(typeof o.onOpen==='function')o.onOpen();}catch(e){warn('look open',e);}
try{
C.init(null,lookHandlers);
C.show('create',{editing:true,noHands:true,draft:{name:LookEd.name0,appearance:LookEd.look}});
}catch(e){warn('look editor',e);finishLook(null,false);return false;}
return true;
}

function lookBack(){
if(!LookEd.on)return false;
var C=TC.CareerUI,done=false;
try{done= !!(C&&typeof C.back==='function'&&C.back());}catch(e){done=false;}
if(!done)finishLook(null,false);
return true;
}
function openLookEditor(id){
var info=proFn('realPlayer',[id]),C=TC.CareerUI;
if(!info|| !lookEditable())return;
LookEd.on=true;LookEd.id=id;LookEd.lookKey='';LookEd.cb=null;
LookEd.look=JSON.parse(JSON.stringify(info.row.look||{}));
LookEd.name0=str(info.row.name).slice(0,16);
LookEd.hw0=LookEd.look.headwear&&LookEd.look.headwear!=='none'?LookEd.look.headwear:null;


closeModal(true);
toggle(S.layer,'is-away',true);
toggle(document.body,'pui-look-edit',true);
try{
C.init(null,lookHandlers);
C.show('create',{editing:true,noHands:true,draft:{name:LookEd.name0,appearance:LookEd.look}});
}catch(e){warn('look editor',e);finishLook(null,false);}
}
function finishLook(dd,save){
if(!LookEd.on)return;
LookEd.on=false;
var C=TC.CareerUI,G=TC.Game,RA=rosterApi(),id=LookEd.id;
try{C.init(null,LookEd.tour||{});}catch(e){warn('look restore',e);}
try{C.hide();}catch(e){}
try{G.setPreviewCharacter(null);if(typeof G.setPreviewRect==='function')G.setPreviewRect(null);}catch(e){}
try{if(!(typeof G.inMatch==='function'&&G.inMatch()))G.showMenuScene({lineup:true,blend:0});}catch(e){}
var cb=LookEd.cb;
if(cb){
LookEd.cb=null;
if(S.layer)toggle(S.layer,'is-away',false);
toggle(document.body,'pui-look-edit',false);
var lk=save&&dd&&dd.appearance?dd.appearance:null;
if(lk&&LookEd.hw0&&(!lk.headwear||lk.headwear==='none'))lk.headwear=LookEd.hw0;
try{if(lk&&typeof cb.onSave==='function')cb.onSave(lk,str(dd.name).trim());}catch(e){warn('look save',e);}
try{if(typeof cb.onClose==='function')cb.onClose(!!lk);}catch(e){warn('look close',e);}
return;
}
if(save&&RA&&dd&&dd.appearance){
var patch={look:dd.appearance},nm=str(dd.name).trim();
if(LookEd.hw0&&(!patch.look.headwear||patch.look.headwear==='none'))patch.look.headwear=LookEd.hw0;
if(nm&&nm!==LookEd.name0)patch.name=nm;
RA.set(id,patch);
}
toggle(S.layer,'is-away',false);
toggle(document.body,'pui-look-edit',false);
if(S.screen==='roster'){
refresh();
if(save)toast({text:'New look saved.'});
later(function(){if(S.screen==='roster'&& !LookEd.on)openRosterEdit(id);},80);
}
}


function scorecardOf(d){
if(d.scorecard)return d.scorecard;
if(d.report&&d.report.scorecard)return d.report.scorecard;
if(d.fm&&TC.FullMatch&&typeof TC.FullMatch.scorecard==='function'){try{return TC.FullMatch.scorecard(d.fm);}catch(e){warn('scorecard',e);}}
return null;
}
function fmTeams(d){
var t=d.teams||(d.fm&&d.fm.teams)||(d.scorecard&&d.scorecard.teams)||null;
return t&&(t.A||t.B)?t:null;
}


function capRow(r,inn,d){
if(!r)return false;
if(r.captain)return true;
var t=fmTeams(d||{}),side=inn?inn.battingSide:null,ps=t&&side&&t[side]?arr(t[side].players):[];
for(var i=0;i<ps.length;i++)if(ps[i]&&ps[i].id===r.id)return!!ps[i].captain;
return false;
}

function wkRow(r,inn,d){
if(!r)return false;
if(r.keeper||r.wk)return true;
var t=fmTeams(d||{}),side=inn?inn.battingSide:null,tm=t&&side?t[side]:null,ps=tm?arr(tm.players):[];
if(tm&&isNum(tm.keeper)&&ps[tm.keeper])return ps[tm.keeper].id===r.id;
for(var i=0;i<ps.length;i++)if(ps[i]&&ps[i].id===r.id)return!!ps[i].keeper;
return false;
}
function yourSide(d,p){
if(d.yourSide)return d.yourSide;
var t=fmTeams(d);
if(t){if(hasPlayer(t.B)&& !hasPlayer(t.A))return'B';if(hasPlayer(t.A))return'A';}
var pid=(d.fm&&d.fm.playerId)||(p&&p.id);
if(t&&pid){if(arr(t.B.players).some(function(x){return x&&x.id===pid;}))return'B';}
return'A';
}


function innTeam(inn,d,i){
if(!inn)return null;
var t=inn.team||inn.battingTeam;
var teams=fmTeams(d),side=inn.battingSide||(d.fm&&d.fm.innings&&d.fm.innings[i]&&d.fm.innings[i].battingSide);
var full=teams&&side&&teams[side]?teams[side]:null;
if(full&&(!t||typeof t!=='object'|| !t.id||full.id===t.id))return full;
if(t&&typeof t==='object')return t;
return full||t||null;
}

function matchLevel(d){
var ev=d&&(d.event||d.next);
return(d&&d.level)||(d&&d.fm&&d.fm.level)||(ev&&ev.level)||null;
}

function nameBtn(row,d,kids,cls){
return tap('pui-namebtn '+(cls||''),{'aria-label':'Player card: '+nameOf(row),'data-fid':'pl-'+str(row&&row.id)},kids,function(){openProfile(row,d);});
}
function innTotal(inn){
inn=inn||{};
var t=inn.total;
if(t&&typeof t==='object')return{runs:pickNum(t,['runs'],0),wkts:pickNum(t,['wickets','wkts'],0),balls:isNum(t.balls)?t.balls:oversToBalls(t.overs)};
return{runs:isNum(t)?t:pickNum(inn,['runs'],0),wkts:pickNum(inn,['wickets','wkts'],0),balls:isNum(inn.balls)?inn.balls:oversToBalls(inn.overs)};
}
function isYou(row,d,p){
if(!row)return false;
if(row.isPlayer||row.you||row.isYou)return true;
var pid=(d.fm&&d.fm.playerId)||(p&&p.id);
return!!(pid&&row.id===pid);
}
function batRows(inn){return arr(inn&&(inn.batting||inn.batters||inn.bat));}
function bowlRows(inn){return arr(inn&&(inn.bowling||inn.bowlers||inn.bowl));}
function batState(r){
var runs=pickNum(r,['runs','r'],null),balls=pickNum(r,['balls','b','bf'],0);
var dnb= !!(r.dnb||r.didNotBat||(runs===null&& !balls&& !r.out));
var notOut= !dnb&&r.notOut!==false&& !!(r.notOut||r.out===false||(r.out===undefined&& !r.dismissal&& !r.howOut));
return{runs:runs||0,balls:balls,dnb:dnb,notOut:notOut,fours:pickNum(r,['fours','4s'],0),sixes:pickNum(r,['sixes','6s'],0),
how:dnb?'':notOut?'not out':str(r.dismissal||r.howOut||r.how||(r.out&&typeof r.out==='string'?r.out:'out'))};
}
function nameOf(r){return str(r&&(r.name||r.short))||'\u2014';}
function batFig(b){return b.dnb?'DNB':b.runs+(b.notOut?'*':'')+' ('+b.balls+')';}
function bowlFig(w){return w.wkts+'/'+w.runs+' ('+oversText(w.balls)+')';}
function potmOf(d,sc,rep){
var pm=(rep&&rep.potm)||(sc&&sc.potm)||(d.fm&&d.fm.potm)||null;
if(!pm)return null;
if(typeof pm==='string')return{name:pm};
return pm;
}


function closeModal(silent){
var m=S.modal;
if(!m)return false;
S.modal=null;
if(!silent)sfx('ui_back');
m.classList.remove('is-in');m.classList.add('is-leaving','is-shield');


m.addEventListener('click',shieldTap,true);
later(function(){removeEl(m);},400);


m.setAttribute('aria-hidden','true');
if(m.__ax)m.__ax.close();
if(typeof m.__onClose==='function'){try{m.__onClose();}catch(e){warn('modal close',e);}}
return true;
}
function shieldTap(ev){ev.stopPropagation();ev.preventDefault();}







var ARM_MS=600;
function armCard(wrap,card,ms){
if(!wrap|| !card|| !(ms>0))return false;
wrap.__armUntil=Date.now()+ms;
card.classList.add('is-arming');
try{card.style.setProperty('--arm-ms',(Math.round(ms)/1000)+'s');}catch(e){}
wrap.setAttribute('data-arming','');
wrap.addEventListener('click',function(ev){
if(!(Date.now()<wrap.__armUntil))return;
ev.stopPropagation();
if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
ev.preventDefault();
},true);
later(function(){card.classList.remove('is-arming');card.classList.add('is-armed');wrap.removeAttribute('data-arming');},ms);
return true;
}

function arming(wrap){return!!(wrap&&wrap.__armUntil&&Date.now()<wrap.__armUntil);}

function unasked(){return!!(ST.cur&&ST.cur.kind!=='call');}


function openModal(content,opts){
opts=opts||{};
if(!S.inited)PUI.init();
mount();
closeModal(true);
var x=btn('btn-icon pui-modal-x',icon('close'),function(){closeModal();},{label:'Close',back:true,fid:'modal-x'});
var card=h('div','pui-modal-card '+(opts.cls||''),{role:'dialog','aria-modal':'true','aria-label':opts.label||null},[x,content]);
var el=h('div','pui-modal',null,card);
el.addEventListener('click',function(ev){if(ev.target===el)closeModal();});
card.addEventListener('click',function(ev){ev.stopPropagation();});
el.__onClose=opts.onClose||null;
S.layer.appendChild(el);
S.modal=el;
void el.offsetWidth;
el.classList.add('is-in');
armCard(el,card,opts.arm!==undefined?num(opts.arm,0):unasked()?ARM_MS:0);
if(TC.A11y&&typeof TC.A11y.dialog==='function'){try{el.__ax=TC.A11y.dialog(card,{wrap:el});}catch(eA){warn('a11y',eA);}}
if(inputKeys()){var pr=card.querySelector('[data-primary]')||x;try{pr.focus({preventScroll:true});}catch(e){}}
return el;
}


function findTeamPlayer(d,id){
var t=fmTeams(d||{});
if(!t||id===undefined||id===null)return null;
var sides=['A','B'];
for(var s=0;s<sides.length;s++){
var tm=t[sides[s]],ps=arr(tm&&tm.players);
for(var i=0;i<ps.length;i++)if(ps[i]&&ps[i].id===id)return{pl:ps[i],team:tm};
}
return null;
}
function realFmt(id,s){
if(!s||typeof s!=='object'|| !num(s.m))return null;
return{id:id,m:num(s.m),bat:{inns:num(s.inns),runs:num(s.runs),avg:isNum(s.avg)?s.avg:null,sr:isNum(s.sr)?s.sr:null,
hs:isNum(s.hs)&&num(s.inns)?s.hs:null,hsNo: !!s.hsNotOut,c50:num(s.fifties),c100:num(s.hundreds)},
bowl:{wkts:num(s.wkts),econ:isNum(s.econ)&&num(s.bBalls)?s.econ:null,best:s.best&&num(s.wkts)?str(s.best):null,balls:num(s.bBalls)},
ct:num(s.catches),dr:null};
}
function proFmt(id,s){
if(!s|| !num(s.matches))return null;
var b=batLine(s.batting),w=bowlLine(s.bowling),f=fieldLine(s.fielding);
return{id:id,m:num(s.matches),bat:{inns:b.inns,runs:b.runs,avg:b.avg,sr:b.sr,hs:b.hs?b.hs.v:null,hsNo: !!(b.hs&&b.hs.no),c50:b.h50,c100:b.h100},
bowl:{wkts:w.wkts,econ:w.balls?w.econ:null,best:w.bbi&&w.balls?bbiText(w.bbi):null,balls:w.balls},ct:f.catches,dr:f.drops};
}


function profileModel(ref,d){
d=d||{};
var p=player(d),row=ref&&ref.player&&typeof ref.player==='object'?ref.player:(ref||{});
var id=row.id!==undefined?row.id:null,hit=findTeamPlayer(d,id);
var pl=hit?hit.pl:row,team=hit?hit.team:(ref&&ref.team)||null;
var you=isYou(pl,d,p)||isYou(ref,d,p);
var info=you?null:proFn('realPlayer',[pl.realId!==undefined?pl.realId:id])||null;
var src=info?info.row:pl,code;
if(you)code=p.nation;
else if(info)code=info.nation;
else code=pl.nation||teamNation(team,matchLevel(d));
var nat=code?nationOf(code):null;
var m={
name:you?playerName(p):str(src.name||pl.name||row.name)||'\u2014',you:you,real: !!info,star: !!src.star,edited: !!src.edited,
realId:info?str(info.real.id):null,nation:nat&&nat.code&&nat.code!=='\u2014'?{code:upper(nat.code),name:nat.name}:null,
team:team,kit:kitOf(team||nat||null),look:you?p.appearance:(src.look||pl.look||null),
role:you?p.role:(src.role||pl.role||null),style:you?p.style:(src.style||pl.style||null),
bat:you?null:(src.bat||pl.bat||null),keeper: !!(pl.keeper||src.keeper),captain: !!pl.captain,
ratings:you?p.ratings:(src.ratings||pl.ratings||null),formats:[],form:null
};


var Wd=worldApi(),wv=null;
if(Wd&& !you&&id!==null&&typeof Wd.player==='function'){try{wv=Wd.player(id);}catch(e){wv=null;}}
if(wv){
m.age=wv.age;m.retired=wv.status==='retired';m.worldTeam=wv.teamName;

if(!m.retired&&isNum(wv.potential)&&wv.age<=23)m.potential=wv.potential;
if(wv.regenOf&&wv.regenOf.name)m.nextOf=wv.regenOf.name;
m.quit=arr(wv.formatsQuit);
if(!m.bat)m.bat=wv.bat;
m.arm=wv.arm;
['Test','ODI','T20I','FC','T20','T10'].forEach(function(f){
var s=null;
try{s=Wd.stats(id,f);}catch(e){s=null;}
var x=s?realFmt(f==='FC'?'FIRST-CLASS':f==='T20'?'T20 (DOM)':f==='T10'?'T10 (CLUB)':f.toUpperCase(),s):null;
if(x){x.world=s.world;m.formats.push(x);}
});
if(!m.look)m.look=wv.look;
m.worldPlayer=true;
m.worldId=id;
if(wv.real&&wv.realId)m.worldReal=str(wv.realId);
}
if(info){
var st=info.real.stats||{},fm=info.real.form||{};
if(!wv)['Test','ODI','T20I'].forEach(function(f){var x=realFmt(f==='Test'?'TEST':f,st[f]);if(x)m.formats.push(x);});
m.form={bat:arr(fm.bat).filter(isNum).slice(-10),bowl:arr(fm.bowl).filter(isNum).slice(-10)};
m.bowlType=bowlTypeText(info.real.bowlType);
m.noData= !m.formats.length;
}else if(you&&TC.Pro&&typeof TC.Pro.stats==='function'){
var t20=proFmt('T20I',proFn('stats',[p,{format:'T20',level:'international'}])),odi=proFmt('ODI',proFn('stats',[p,{format:'ODI',level:'international'}]));
var tst=proFmt('TEST',proFn('stats',[p,{format:'TEST',level:'international'}])),fc=proFmt('FIRST-CLASS',proFn('stats',[p,{format:'TEST',level:'domestic'}]));
var all=proFn('stats',[p,{}]),car=proFmt('CAREER',all);
[tst,odi,t20,fc,car].forEach(function(x){if(x)m.formats.push(x);});
var log=arr(all&&all.log).slice().reverse();
m.form={bat:log.filter(function(e){return e.bat;}).slice(-10).map(function(e){return e.bat.runs;}),
bowl:log.filter(function(e){return e.bowl;}).slice(-10).map(function(e){return e.bowl.wkts;})};
}
return m;
}
function openProfile(ref,d){
var m;
try{m=profileModel(ref,d||S.data);}catch(e){warn('profile',e);return;}
openModal(profileCard(m),{cls:'pui-modal-card--prof',label:'Player card: '+m.name});
}

function spark(title,vals,kind){
if(!vals|| !vals.length)return null;
var W=150,H=40,n=vals.length,gap=3,bw=(W-gap*(n-1))/n;
var max=Math.max(kind==='bowl'?4:50,Math.max.apply(null,vals)),s='';
vals.forEach(function(v,i){
var bh=Math.max(2.5,(v/max)*(H-4)),x=i*(bw+gap),hot=kind==='bowl'?v>=3:v>=50;
s+='<rect x="'+x.toFixed(1)+'" y="'+(H-bh).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="1.5" class="pui-spark-b'+(hot?' is-hot':v===0?' is-zero':'')+'"/>';
});
var tot=vals.reduce(function(a,b){return a+b;},0);
return h('figure','pui-spark pui-spark--'+kind,null,[
h('figcaption',null,[h('small',null,{text:title}),h('b','num',{text:kind==='bowl'?tot+' '+plural(tot,'WKT'):fmtInt(tot)+' '+plural(tot,'RUN')})]),
h('div','pui-spark-svg',{html:'<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="'+esc(title+': '+vals.join(', '))+'">'+s+'</svg>'})
]);
}


var BOWL_TYPE={RF:'RIGHT-ARM FAST',RFM:'RIGHT-ARM FAST-MEDIUM',RMF:'RIGHT-ARM MEDIUM-FAST',RM:'RIGHT-ARM MEDIUM',RS:'RIGHT-ARM SLOW',
LF:'LEFT-ARM FAST',LFM:'LEFT-ARM FAST-MEDIUM',LMF:'LEFT-ARM MEDIUM-FAST',LM:'LEFT-ARM MEDIUM',LS:'LEFT-ARM SLOW',
OB:'OFF-BREAK',LB:'LEG-BREAK',LBG:'LEG-BREAK GOOGLY',SLA:'LEFT-ARM ORTHODOX',SLC:'LEFT-ARM WRIST SPIN'};
function bowlTypeText(code){var c=upper(code).replace(/[^A-Z]/g,'');return c?(BOWL_TYPE[c]||c):'';}
function pstat(v,lbl,cls){return h('div','pui-pstat '+(cls||''),null,[h('b','num',{text:v}),h('small',null,{text:lbl})]);}


function profileCard(m,o){
o=o||{};
var box=h('div','pui-prof');
var ui={fmt:m.formats.length?m.formats[0].id:null};
var role=m.role?roleMeta(m.role):null,st=m.style?styleMeta(m.style):null;
var bowlsToo=role&&role.id!=='batter';


var bowlWord=m.bowlType?m.bowlType:st&&(bowlsToo||m.style!=='medium')?(m.arm==='L'?'LEFT-ARM ':'')+(bowlsToo?'':'PART-TIME ')+st.name:'';
var potTier=isNum(m.potential)?(m.potential>=85?'elite':m.potential>=75?'gold':'cyan'):'';

var capRec=null;
try{capRec=m.you&&TC.ProCaptain&&typeof TC.ProCaptain.record==='function'?TC.ProCaptain.record(player()):null;}catch(e){capRec=null;}
var tags=[
role?h('span','pui-tag pui-tag--role',null,[icon(m.keeper?'glove':role.icon),h('span',null,{text:m.keeper?'WICKETKEEPER':role.short})]):null,
m.star?h('span','pui-tag pui-tag--star',null,[icon('star'),h('span',null,{text:'STAR'})]):null,
m.captain?h('span','pui-tag pui-tag--cap',{text:'CAPTAIN'}):null,
capRec&&capRec.m?h('span','pui-tag pui-tag--cap num',{text:'AS CAPTAIN · W'+capRec.w+' L'+capRec.l+(capRec.d?' D'+capRec.d:'')+(capRec.t?' T'+capRec.t:'')}):null,
m.bat||bowlWord?h('span','pui-tag',{text:[m.bat?(m.bat==='L'?'LEFT-HAND BAT':'RIGHT-HAND BAT'):'',bowlWord].filter(Boolean).join(' · ')}):null,
isNum(m.age)?h('span','pui-tag num',{text:'AGE '+m.age}):null,
m.retired?h('span','pui-tag pui-tag--retired',{text:'RETIRED'}):null,
!m.retired&&m.quit&&m.quit.length?h('span','pui-tag pui-tag--quit',{text:'QUIT '+m.quit.join(' · ')}):null,
isNum(m.potential)?h('span','pui-tag pui-tag--pot pui-tag--pot-'+potTier,null,[h('small',null,{text:'POTENTIAL '}),h('b','num',{text:String(m.potential)})]):null,
m.nextOf?h('span','pui-tag pui-tag--next',{text:'THE NEXT '+upper(String(m.nextOf).split(' ').pop())}):null
];
var head=h('div','pui-prof-head',{style:{'--kit':m.kit.shirt,'--kit2':m.kit.accent}},[
h('div','pui-prof-face',null,[portraitImg(m.look,m.kit,'pui-prof-img',null,true),m.nation?flag(m.nation.code,'pui-prof-flag'):null]),
h('div','pui-prof-id',null,[
h('div','pui-card-nat',null,[m.nation?flag(m.nation.code):null,h('span',null,{text:upper(m.you?'YOU · '+(m.nation?m.nation.name:''):m.nation?m.nation.name:teamName(m.team))})]),
profName(m.name),
h('div','pui-card-tags',null,tags)
])
]);
var statsBox=h('div','pui-prof-stats');
function paintStats(){
statsBox.innerHTML='';
var F=null;
m.formats.forEach(function(x){if(x.id===ui.fmt)F=x;});
if(!F)return;
var b=F.bat,w=F.bowl;
append(statsBox,[
m.formats.length>1?segmented(m.formats.map(function(x){return{id:x.id,label:x.id};}),ui.fmt,function(id){ui.fmt=id;paintStats();},'Format','pui-tabs pui-prof-tabs'):label(F.id),
h('small','pui-prof-cap',{text:'BATTING'}),
h('div','pui-pstats',null,[pstat(fmtInt(F.m),'M'),pstat(fmtInt(b.runs),'RUNS','is-key'),pstat(fmtDec(b.avg,2),'AVG'),pstat(fmtDec(b.sr,1),'SR'),
pstat(b.hs===null?'\u2014':b.hs+(b.hsNo?'*':''),'HS'),pstat(b.c50+'/'+b.c100,'50s/100s')]),
w.balls||w.wkts?h('small','pui-prof-cap',{text:'BOWLING · FIELDING'}):h('small','pui-prof-cap',{text:'FIELDING'}),
h('div','pui-pstats',null,[w.balls||w.wkts?[pstat(fmtInt(w.wkts),'WKTS','is-key'),pstat(fmtDec(w.econ,2),'ECON'),pstat(w.best||'\u2014','BEST')]:null,
pstat(fmtInt(F.ct),'CATCHES'),isNum(F.dr)&&F.ct+F.dr>0?pstat(Math.round(F.ct*100/(F.ct+F.dr))+'%','HELD'):null])
]);
}
paintStats();
var body=[head];
if(m.formats.length)body.push(statsBox);
if(m.noData)body.push(h('div','pui-callout pui-prof-nodata',null,[icon('info'),h('span',null,{text:'No international numbers on record: the scorers never sent them in. The ratings are the selectors\u2019 best guess.'})]));
var scoutKeys=keySkills(m.role||'batter').slice(0,4);

if(!m.formats.length&& !m.you&& !m.worldPlayer&&(m.ratings|| !o.note)&& !(o.noCompare&& !scoutKeys.some(function(k){return num(m.ratings&&m.ratings[k],0)>0;}))){
var r=m.ratings||{},keys=scoutKeys;
body.push(label('SCOUTING REPORT'));
body.push(h('div','pui-prof-scout',null,keys.map(function(k){
var meta=null;
RATINGS.forEach(function(x){if(x.key===k)meta=x;});
var v=Math.round(clamp(num(r[k],0),0,99));
return h('div','pui-prof-rt',null,[h('small',null,{text:meta?meta.label:upper(k)}),h('span','pui-skill-bar pui-skill-bar--'+ovrTier(v),null,h('span','pui-skill-fill',{style:{width:(v/99*100).toFixed(1)+'%'}})),h('b','num',{text:String(v)})]);
})));
}
if(m.form&&(m.form.bat.length||m.form.bowl.length)){
body.push(h('div','pui-sparks',null,[spark('LAST '+m.form.bat.length+' INNINGS',m.form.bat,'bat'),bowlsToo?spark('LAST '+m.form.bowl.length+' '+plural(m.form.bowl.length,'SPELL'),m.form.bowl,'bowl'):null]));
}
if(o.extra)body.push(o.extra);
body.push(h('p','pui-prof-note',{text:o.note&& !m.real&& !m.you&& !m.worldPlayer?o.note:m.real?'Career numbers: Cricsheet (cricsheet.org)'+(m.worldPlayer?', plus every match since in your career\u2019s world':'')+'. The name has been changed to protect the innocent.'+(m.edited?' Renamed in your roster.':'')
:m.you?'Your Pro Career in numbers. The international columns fill up once you get the cap.'
:m.worldPlayer?'A cricketer of your career\u2019s world'+(m.worldTeam?' ('+m.worldTeam+')':'')+'. Every match he plays goes in the book.'
:'A fictional cricketer. No career numbers, no fixed address.'}));


var npId=m.realId||(m.worldReal?m.worldReal:null);
if(!m.you&& !o.noCompare&&npApi()&&(npId||(m.worldId!==undefined&&m.worldId!==null&&worldApi()&&typeof worldApi().renameMade==='function'))){
body.push(btn('btn-ghost btn-block pui-prof-rename',[icon('edit'),h('span',null,{text:'RENAME'})],function(){
closeModal(true);
if(npId)openRosterEdit(npId);else openMadeEdit(m.worldId,m.name);
},{fid:'prof-rename'}));
}
if(m.worldId!==undefined&&m.worldId!==null&& !m.you&&BUILDERS.compare&& !o.noCompare){
body.push(btn('btn-secondary btn-block pui-prof-cmp',[icon('compare'),h('span',null,{text:'COMPARE WITH YOU'})],function(){closeModal(true);open('compare',{b:m.worldId});},{fid:'prof-compare'}));
}
append(box,body);
return box;
}


function roleIcon(pl){
var r=str(pl&&pl.role);
return r==='pace'?'ball':r==='spin'?'spin':r==='allrounder_spin'?'allround_spin': /allrounder/.test(r)?'allround_pace': /keep|wk/.test(r)?'glove':'bat';
}






function stackSheets(box){
var w= -1;
var tooLong=function(){
var els=box.querySelectorAll('.pui-sheet-name > .tc-name'),rg,i;
for(i=0;i<els.length;i++){
if(els[i].scrollWidth>els[i].clientWidth)return true;
rg=document.createRange();
rg.selectNodeContents(els[i]);
if(rg.getClientRects().length>1)return true;
}
return false;
};
var fit=function(){
if(!box.isConnected|| !box.clientWidth||box.clientWidth===w)return;
w=box.clientWidth;
box.classList.remove('is-stack');
if(tooLong())box.classList.add('is-stack');
};
try{if(typeof ResizeObserver==='function')new ResizeObserver(function(){raf(fit);}).observe(box);}catch(e){}
raf(fit);
try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){w= -1;raf(fit);});}catch(e2){}
return box;
}
function teamSheet(team,d,p,you){
var players=arr(team&&team.players);
return h('div','pui-sheet'+(you?' is-yours':''),null,[
h('div','pui-sheet-head',null,[crest(team,'pui-sheet-badge',matchLevel(d)),h('b',null,{text:upper(teamName(team)||'TBC')})]),
players.length?h('ol','pui-sheet-list',null,players.map(function(pl,i){
var me=isYou(pl,d,p);
return h('li',me?'is-you':'',null,nameBtn(pl,d,[h('span','pui-sheet-n num',{text:String(i+1)}),icon(roleIcon(pl),'pui-sheet-ic'),
fitName('pui-sheet-name',shortName(nameOf(pl)+(pl.captain?' (c)':'')+(pl.keeper||pl.wk?' \u2020':''))),
pl.star&& !me?icon('star','pui-sheet-star'):null,me?h('span','pui-youtag',{text:'YOU'}):null],'pui-sheet-row'));
})):h('p','sec-note',{text:'Team sheet not handed in yet.'})
]);
}


function carryRow(p){
var F=TC.ProForm,c=null;
try{c=F&&typeof F.carrying==='function'?F.carrying(p):null;}catch(e){c=null;}
if(!c)return null;
var fit=c.through?'PLAYING THROUGH IT':'FIT IN '+c.left+' '+plural(c.left,'MATCH','MATCHES');
var risk='PLAYING ON: '+(c.riskWord==='REAL'?'A REAL':c.riskWord==='SOME'?'SOME':'A SMALL')+' RISK IT GOES AGAIN'+(c.pushed?' (PUSHED BACK EARLY)':'');
return h('div','pui-carry'+(c.through?' is-through':''),{role:'note','aria-label':(c.through?'Strapped up: ':'Still sore: ')+c.label},
[h('span','pui-carry-ic',{'aria-hidden':'true'},'+'),
h('span','pui-carry-t',null,[h('b',null,{text:(c.through?'STRAPPED UP: ':'STILL SORE: ')+upper(c.label)}),
c.says?h('small','pui-carry-fx',{text:upper(c.says)}):null,
h('small','pui-carry-fit',{text:fit+' · '+risk})])]);
}
BUILDERS.prematch=function(d){
var p=player(d),fm=d.fm||null;
var ev=d.event||d.next||(fm?null:nextOf(p,d));
var v=eventView(ev||{format:fm&&fm.format,level:d.level,competition:d.competition,stage:d.stage,venue:d.venue||(fm&&fm.venue)},p,d)||{};
var teams=fmTeams(d),side=yourSide(d,p);
var you=teams?teams[side]:v.you,opp=teams?teams[side==='A'?'B':'A']:v.opp;
var pos=d.position||v.position;
if(!pos&&you)arr(you.players).forEach(function(pl,i){if(!pos&&isYou(pl,d,p))pos=i+1;});
var vv={position:pos,bowls:v.bowls,overs:d.overs||v.overs,fieldAt:d.fieldAt||null,spell:v.spell,spellLine: !!v.spell};

if(!vv.fieldAt&&fm&&TC.FullMatch&&typeof TC.FullMatch.playerFieldPosition==='function'){
try{var fpos=TC.FullMatch.playerFieldPosition(fm);vv.fieldAt=fpos&&fpos.line?fpos.line:null;}catch(e){vv.fieldAt=null;}
}

var toss=d.toss||(fm&&(fm.toss||(fm.tossWinner?{winner:fm.tossWinner,decision:fm.tossDecision}:null)))||null;
var tossText='',tossShort='';
if(toss){
if(toss.text)tossText=str(toss.text);
else{
var w=toss.winner,wt=w==='A'||w==='B'?(teams&&teams[w]):w;
var wn=teamName(wt)||'Somebody';
var dec=str(toss.decision||toss.choice).toLowerCase();
tossText=wn+' won the toss and chose to '+(dec==='bowl'||dec==='field'?'bowl':'bat')+'.';

var ws=wt&&typeof wt==='object'?str(wt.short||wt.code||wt.name):str(wn);
tossShort=upper(ws)+' WON THE TOSS · '+(dec==='bowl'||dec==='field'?'BOWL':'BAT');
}
}
var battingFirst=d.battingFirst||(fm&&(fm.battingFirst||(fm.innings&&fm.innings[0]&&fm.innings[0].battingSide)))||null;
var youBatFirst=battingFirst?battingFirst===side:null;




var capEl=captainCalls(ev,fm),cfg0=ev&&ev.matchConfig;
var wxB=weatherBits((cfg0&&cfg0.conditions)||(fm&&fm.conditions)||null);
var body=[
h('div','pui-pm-top',null,[lowerThird(v.level||'club',v.competition||'Match'),v.stage?h('span','pui-next-stage',{text:v.stage}):null]),
vsBlock(you,opp,'pui-vs--big',v.level),

p&&p.stats&& !(p.stats.matches>0)?null:raceMD(p,fm),
h('div','pui-next-meta pui-pm-meta',null,[pill(h('b',null,{text:v.fmtLabel||v.format||(fm&&upper(fm.format))||'T20'}),'pui-pill--fmt'),
v.host?hostPill(v.host,null,v.hostTag):null,v.venue?pill([icon('pin'),h('span',null,{text:upper(v.venue)})],'pui-pill--venue'):null,whenPill(v.when,null,true),
wxB?wxB.pill:null,
!capEl&&tossShort?pill([icon('toss'),h('span',null,{text:tossShort})],'pui-pill--when pui-pill--toss'):null,
!capEl&& !tossShort&&tossText?pill([icon('toss'),h('span',null,{text:upper(tossText)})],'pui-pill--when pui-pill--toss'):null]),
wxB?wxB.more:null,

specialCard((ev&&ev.special)||(ev&&ev.matchConfig&&ev.matchConfig.special)||(fm&&fm.special)||null),
capEl,
matchDayExtras(ev,fm,p),
matchRecords(p,ev,opp),
recordWatchMD(p),
h('div','pui-job',null,[
h('span','pui-job-t',{text:'YOUR JOB'}),
h('div','pui-job-row',null,[
youBatFirst===null?null:pill(h('b',null,{text:youBatFirst?'BATTING FIRST':v.test?'BOWLING FIRST':'CHASING'}),'pui-pill--fmt'),
youChips(vv)
]),
spellLine(vv.spell),
impactJob(ev,fm),
formMeter(formOf(p,d),'pui-form--sm'),
carryRow(p)
]),

TC.ProEconomyUI&&typeof TC.ProEconomyUI.scoutingBlock==='function'?TC.ProEconomyUI.scoutingBlock({player:p,event:ev}):null
];



var tixM=null,tixS=null;
if(!(fm&&fm.result)&&TC.StoreUI&&typeof TC.StoreUI.ticketStrip==='function'){
try{tixM=TC.StoreUI.ticketStrip({p:p,key:d.ticketKey||null,at:'match'});tixS=tixM?TC.StoreUI.ticketStrip({p:p,key:d.ticketKey||null,at:'match',cls:'st-tix--side'}):null;}catch(eT){warn('ticket strip',eT);tixM=tixS=null;}
}


var tixRule=d.tixFirst&&TC.StoreUI&&typeof TC.StoreUI.ticketsRule==='function'?TC.StoreUI.ticketsRule(p):null;





var sl=d.startLine,NOTE_AT=5;
if(sl&&(sl.title||sl.text))body.splice(NOTE_AT,0,h('div','pui-callout pui-tixnote pui-startnote',{'data-fid':'start-note',role:'note'},[icon(sl.icon||'contract'),
h('span',null,[sl.title?h('b',null,{text:str(sl.title)}):null,sl.text?h('span',null,{text:str(sl.text)}):null,
sl.help?h('span','pui-startnote-tix',{'data-fid':'start-help',text:str(sl.help)}):null,
tixRule?h('span','pui-startnote-tix',{'data-fid':'tix-note',text:tixRule.line}):null])]));
else if(tixRule)body.splice(NOTE_AT,0,h('div','pui-callout pui-tixnote',{'data-fid':'tix-note',role:'note'},h('span',null,[h('b',null,{text:tixRule.title}),h('span',null,{text:tixRule.line})])));
body=[h('div','pls-col pls-col--a',null,body),
h('div','pls-col pls-col--b',null,[tixS,label('TEAM SHEETS'),stackSheets(h('div','pui-sheets',null,[teamSheet(you,d,p,true),teamSheet(opp,d,p,false)]))])];



var Tm=TC.ProTeam,teamOn= !!(Tm&&fm&& !fm.result&& !Tm.started(fm)&&hasHandler('onTeam')),teamLock=teamOn&& !Tm.unlocked();


if(teamLock&&p&&p.stage==='school'){teamOn=false;teamLock=false;}
var playB=btn('btn-primary pui-next-play',[h('span',null,{text:teamOn?'PLAY AS ME':'PLAY'}),icon('play','btn-play-ic')],function(){act('onPlay',[],function(){});},{fid:'play'});
playB.setAttribute('data-primary','');
var teamB=teamOn?btn('btn-secondary pui-pm-team'+(teamLock?' is-locked':''),[teamLock?icon('lock'):Tm.sideIcon(),h('span','pui-pm-team-t',null,[h('span',null,{text:'WHOLE'}),h('span',null,{text:'TEAM'})]),
teamLock?h('i','pui-pm-tag',{'aria-hidden':'true',text:'FULL GAME'}):null],
function(){act('onTeam',[],function(){});},{fid:'pm-team',label:'Play the whole team'+(teamLock?': the Full Game':'')}):null;
return panelScreen({title:'MATCH DAY',cls:'pui-panel--prematch panel--wide',scrollKey:'pm',body:body,footCls:'panel-foot--row'+(teamB?' has-team':''),

foot:[holdBtn('btn-secondary',[icon('sim'),h('span',null,{text:'SIM MATCH'})],function(ev,el){if(simPress(el))act('onSim',[],function(){});},{fid:'sim'}),teamB,tixM,playB]});
};




function captainCalls(ev,fm){
if(!ev|| !ev.captain)return null;
var started= !!(fm&&((fm.balls|0)>0||(fm.log&&fm.log.length)));
var tz=ev.toss||null,kids=[],teamA=ev.matchConfig&&ev.matchConfig.teamA;
var won=tz&&tz.won,chose=tz?tz.choose:null;
kids.push(h('div','pui-cap-top',null,[icon('armband'),h('b',null,{text:'CAPTAIN'}),h('small',null,{text:'YOUR SIDE, YOUR CALLS'})]));


if(!tz&& !started){
var autoT=false;
try{autoT= !!(TC.Game&&TC.Game.getSettings&&TC.Game.getSettings().toss===false);}catch(e){autoT=false;}
kids.push(h('div','pui-cap-toss',null,[icon('toss','pui-toss-ic'),h('span',null,{text:autoT?'AUTO TOSS: the coin is tossed for you, and your captain\'s plan picks bat or bowl.':'The toss is in the middle. The coin has been polished.'})]));
}else if(tz){
var line='You called '+tz.call+'. It came down '+tz.coin+'. '+(won?'You chose to '+(chose==='bat'?'bat':'bowl')+'.':'They chose to '+(chose==='bat'?'bat':'bowl')+'.');
kids.push(h('div','pui-cap-toss',null,[icon('toss','pui-toss-ic'),h('span',null,{text:line})]));
}
var orderB= !started&&teamA&&TC.ProWorldUI&&typeof TC.ProWorldUI.orderEditor==='function'
?btn('btn-secondary btn-sm',[icon('bat'),h('span',null,{text:'BATTING ORDER'})],function(){TC.ProWorldUI.orderEditor(teamA,function(ids){act('onOrder',[ids],function(){});});},{fid:'cap-order'}):null;
var bookB=BUILDERS.captain?btn('btn-secondary btn-sm',[icon('armband'),h('span',null,{text:'THE PLAN'})],function(){open('captain',{});},{fid:'cap-book'}):null;
if(orderB||bookB)kids.push(h('div','pui-cap-acts',null,[orderB,bookB]));
return h('div','pui-capcalls',null,kids);
}


var PITCH_WORD={green:'GREEN',flat:'FLAT',dry:'DRY',cracked:'CRACKED'};

var SKY_WORD={sunny:'sky_sunny',hot:'sky_hot',cloudy:'sky_cloudy',overcast:'sky_overcast',humid:'sky_humid',damp:'sky_damp'};


function weatherBits(cond){
var Cd=TC.Conditions,w=null;
if(!cond|| !Cd||typeof Cd.describe!=='function')return null;
try{w=Cd.describe(cond);}catch(e){w=null;}
if(!w)return null;
var fx=arr(w.effects).filter(function(e){return e.id!=='fatigue'||e.pct>=8;}).slice(0,4).map(function(e){
return h('span','pui-wx-fx '+(e.pct>0?'is-up':'is-down'),null,[h('small',null,{text:e.label}),h('b','num',{text:(e.pct>0?'+':'')+e.pct+'%'})]);
});
if(w.dewLater)fx.push(h('span','pui-wx-fx is-dew',null,[icon('drop'),h('small',null,{text:'DEW LATER'})]));
var days=w.days&&w.days.length?h('div','pui-wx-days',{'aria-label':'The forecast by day'},w.days.map(function(s,i){
return h('span','pui-wx-day'+(s==='overcast'||s==='damp'||s==='humid'?' is-swing':''),null,[h('small','num',{text:'DAY '+(i+1)}),icon(SKY_WORD[s]||'sky_cloudy')]);
})):null;
var pillEl=pill([icon(SKY_WORD[w.sky]||'sky_cloudy'),h('span',null,{text:upper(w.title)+' · '+w.wind+'\u00a0KM/H'})],'pui-pill--when pui-pill--wx pui-pill--wx-'+(w.sky||'cloudy'));
return{pill:pillEl,more:fx.length||days?h('div','pui-wx-strip',null,[fx.length?h('div','pui-wx-fxs',null,fx):null,days]):null};
}


function matchRecords(p,ev,opp){
var Pr=TC.Pro;
if(!Pr||typeof Pr.recordAt!=='function'|| !ev|| !p|| !p.stats|| !(p.stats.matches>0))return null;

if(!p.stats.at&& !p.stats.vs)return null;
var partial=p.stats.recFrom>0;
var ground=(ev.venue&&ev.venue.name)||(ev.matchConfig&&ev.matchConfig.venueName)||null;
var oppName=(ev.opponent&&ev.opponent.name)||teamName(opp)||null,bowls=p.role&&p.role!=='batter';
function says(r){
var bits=[r.m+' '+plural(r.m,'MATCH','MATCHES')];
if(r.inns)bits.push(fmtInt(r.runs)+' '+plural(r.runs,'RUN')+(r.avg!==null?' AT '+r.avg.toFixed(1):', NEVER OUT'));
if(r.wkts||bowls)bits.push(r.wkts+' '+plural(r.wkts,'WKT')+(r.bAvg!==null?' AT '+r.bAvg.toFixed(1):''));
return bits.join(' · ');
}
function row(ic,lbl,r,first){
return h('div','pui-rec'+(r?'':' is-first'),null,[icon(ic),h('small',null,{text:lbl}),h('b',r?'num':null,{text:r?says(r):first})]);
}
var rows=[],ra=ground?Pr.recordAt(p,'at',ground):null,rv=oppName?Pr.recordAt(p,'vs',oppName):null;
if(ground&&(ra|| !partial))rows.push(row('pin','AT '+upper(String(ground).split(',')[0]),ra,'First time here. The scoreboard is still learning your name.'));
if(oppName&&(rv|| !partial))rows.push(row('rival','V '+upper(oppName),rv,'Never played them. They have seen the highlights.'));
return rows.length?h('div','pui-recs',null,[h('span','pui-job-t',{text:'YOUR NUMBERS'})].concat(rows)):null;
}


function recordWatchMD(p){
var Pr=TC.Pro,WU=TC.ProWorldUI,ch=null;
if(!Pr||typeof Pr.recordChaseFor!=='function'|| !WU||typeof WU.recWatch!=='function'|| !p|| !p.cur)return null;
try{ch=Pr.recordChaseFor(p);}catch(e){ch=null;}
return ch&&ch.rows&&ch.rows.length?WU.recWatch(ch.rows,1):null;
}
var SCHOOL_SEATS=1500;
PUI._schoolSeats=SCHOOL_SEATS;


function raceMD(p,fm){
var TU=TC.ProTablesUI,fx=p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null,st=null;
if(!TU||typeof TU.raceLine!=='function'|| !fx|| !TC.Pro||typeof TC.Pro.matchStakes!=='function')return null;
try{st=TC.Pro.matchStakes(p,fm&& !fm.result?fm:undefined);}catch(e){st=null;}
var q=st&&st.qual;
if(!q|| !q.line)return null;
var comp=p.cur.comps?p.cur.comps[fx.comp]:null,isEv=comp&&comp.type==='event';
var go=q.kind==='series'?null:function(){open(isEv?'event':'table',{key:fx.comp});};
try{return TU.raceLine(q,go,'pm-race');}catch(e2){warn('race line',e2);return null;}
}
function matchDayExtras(ev,fm,p){
var out=[],g=ev&&ev.venue&&ev.venue.ground,cfg=ev&&ev.matchConfig,rv=(cfg&&cfg.rival)||(fm&&fm.rival)||null;



var pcond=(cfg&&cfg.conditions)||(fm&&fm.conditions)||null,PR=null;


var seats=g&&g.capacity?(((ev&&ev.level)||(cfg&&cfg.level))==='school'?Math.min(g.capacity,SCHOOL_SEATS):g.capacity):0;
try{PR=pcond&&pcond.prof&&TC.Pitch&&TC.PitchUI?TC.Pitch.report(pcond):null;}catch(eP){PR=null;}
if(PR){
out.push(h('div','pui-pitch pui-pitch--rep',null,[h('div','pui-pitch-top',null,[icon('pin'),h('b',null,{text:'THE PITCH REPORT'}),
seats?h('span','pui-pitch-kind',{text:fmtInt(seats)+' SEATS'}):null]),TC.PitchUI.block(PR)]));
}else if(g&&g.pitch){
var pt=g.pitch,bar=function(lbl,v){return h('span','pui-pitchbar',null,[h('span','pui-pitchbar-t',null,[h('small',null,{text:lbl}),h('b','num',{text:String(Math.round(v*100))})]),meter(v,'pui-pitchbar-m',lbl)]);};
var note=pt.spin>=0.65?'It will turn. Spinners will be on early.':pt.pace>=0.75?'Quick and bouncy.':pt.kind==='green'?'Green tinge. Seamers will want to bowl first.':'A good one to bat on.';
out.push(h('div','pui-pitch',null,[h('div','pui-pitch-top',null,[icon('pin'),h('b',null,{text:'THE PITCH'}),h('span','pui-pitch-kind',{text:(PITCH_WORD[pt.kind]||'PITCH')+(seats?' · '+fmtInt(seats)+' SEATS':'')})]),
h('div','pui-pitch-bars',null,[bar('PACE',pt.pace),bar('SPIN',pt.spin),bar('BOUNCE',pt.bounce)]),h('p','pui-pitch-note',{text:note})]));
}
if(rv&&rv.name&&rv.scenes!==false){
var pl=rv.plan||{},du=rv.duel||null;

var rvP=function(t){return TC.Pron?TC.Pron.fill(t,rv):t;};
var flag=rvP(rv.mood==='harder'?'{HE} HAS READ WHAT YOU SAID. {HE} IS COMING HARDER.':rv.mood==='cooler'?'YOUR KIND WORDS HAVE COOLED {HIM}. FOR NOW.'
:rv.last==='season'?'{HIS} LAST SEASON. ONE MORE GO AT YOU.':'');
out.push(tap('pui-rivalpm',{'data-fid':'pm-rival','aria-label':(rv.captain?'The rival captain ':'Your rival ')+rv.name},[h('span','pui-rivalpm-ic',null,icon('rival')),
h('span','pui-rivalpm-txt',null,[h('small',null,{text:rv.stage==='showdown'?'THE SHOWDOWN':rv.captain?'THE RIVAL CAPTAIN':'YOUR RIVAL IS PLAYING'}),h('b','tc-fit',null,nameEl('span',null,upper(rv.name))),
h('span',null,{text:(rv.intro?rv.intro.line+'. ':'')+(pl.tactic?rvP('{His} plan: ')+pl.tactic.label.toLowerCase()+'.':pl.note||'')}),
du?h('span','pui-rivalpm-duel',null,[h('b',null,{text:marks('THE DUEL · '+du.label)}),' '+(du.line||'')]):null,
flag?h('span','pui-rivalpm-flag',{text:flag}):null])],function(){if(BUILDERS.rival)open('rival',{tab:rv.captain?'cap':'nemesis'});}));
}

var St2=TC.ProStories,rvs=null,bg=null,oppN=ev&&ev.opponent?ev.opponent.name:null;
try{rvs=p&&St2&&typeof St2.rivals==='function'?St2.rivals(p):null;bg=p&&oppN&&St2&&typeof St2.bogeyFor==='function'?St2.bogeyFor(p,oppN):null;}catch(eR){rvs=bg=null;}
if(rvs&&rvs.sel&&ev&&ev.level==='international'){
var ld=num(rvs.sel.lead,0);
out.push(tap('pui-rivalpm pui-rivalpm--sel',{'data-fid':'pm-sel','aria-label':'The selection race with '+rvs.sel.name},[h('span','pui-rivalpm-ic',null,icon('rival')),
h('span','pui-rivalpm-txt',null,[h('small',null,{text:'THE SELECTION RACE'}),h('b','tc-fit',null,nameEl('span',null,upper(rvs.sel.name))),
h('span',null,{text:marks((TC.Pron?TC.Pron.fill:function(t){return t;})('You: '+(rvs.sel.you||'\u2014').toLowerCase()+'. {Him}: '+(rvs.sel.him||'\u2014').toLowerCase()+'. '+(ld>0.1?'The selectors lean your way.':ld< -0.1?'The selectors lean {his} way.':'Neck and neck.'),rvs.sel))})])],
function(){if(BUILDERS.rival)open('rival',{tab:'sel'});}));
}
if(bg&&bg.bogey){
out.push(tap('pui-rivalpm pui-rivalpm--bogey',{'data-fid':'pm-bogey','aria-label':'The bogey team '+oppN},[h('span','pui-rivalpm-ic',null,icon('down')),
h('span','pui-rivalpm-txt',null,[h('small',null,{text:'THE BOGEY TEAM'}),h('b',null,{text:upper(oppN)}),
h('span',null,{text:'Played '+bg.n+', won none'+(bg.d?', drawn '+bg.d:'')+'. Today, perhaps.'})])],function(){if(BUILDERS.rival)open('rival',{tab:'bogey'});}));
}
if(cfg&&cfg.farewell)out.push(h('div','pui-callout pui-farewell',null,[icon('flag'),h('span',null,{text:'YOUR LAST MATCH. The guard of honour is rehearsing. The groundsman has ironed the boundary rope.'})]));
return out.length?h('div','pui-pm-extras',null,out):null;
}


function topN(rows,key,n){return rows.slice().sort(function(a,b){return key(b)-key(a);}).slice(0,n);}







function ibName(r,d,el){return r.row&&d?nameBtn(r.row,d,el,'pui-namebtn--tall pui-ibl-nbtn'):el;}
function ibCard(stamp,team,level,rows,cls,d){
var cap=h('div','pui-ibl-cap',null,[h('span','pui-ibl-stamp',{text:stamp}),
team?h('span','pui-ibl-side',null,[crest(team,'pui-ibl-badge',level),h('b',null,{text:upper(teamShort(team))})]):null]);
var list=rows.length?h('ol','pui-ibl-rows',null,rows.map(function(r){
return h('li','pui-ibl-row'+(r.you?' is-you':''),null,[ibName(r,d,fitName('pui-ibl-n',shortName(r.name),null,{title:r.name})),
h('b','pui-ibl-v num',{text:r.v}),h('span','pui-ibl-x num',{text:r.x})]);
})):h('p','pui-ibl-none',{text:'No one yet.'});
return h('div','pui-ibl-card '+(cls||''),null,[cap,list]);
}
function ibBatRows(inn,d,p){
return topN(batRows(inn).map(function(r){var b=batState(r);return{row:r,name:nameOf(r),runs:b.runs,v:b.runs+(b.notOut?'*':''),x:'('+b.balls+')',you:isYou(r,d,p),dnb:b.dnb};})
.filter(function(r){return!r.dnb;}),function(r){return r.runs;},3);
}
function ibBowlRows(inn,d,p){
return topN(bowlRows(inn).map(function(r){var w=bowlLine(r);return{row:r,name:nameOf(r),w:w.wkts,r:w.runs,v:w.wkts+'/'+w.runs,x:'('+oversText(w.balls)+')',you:isYou(r,d,p)};}),
function(r){return r.w*1000-r.r;},3);
}

function bowlTeamOf(inn,d,i){
var teams=fmTeams(d),bat=innTeam(inn,d,i);
if(!teams)return null;
if(inn&&inn.bowlingSide&&teams[inn.bowlingSide])return teams[inn.bowlingSide];
return bat&&teams.A&&(teams.A===bat||teams.A.id===bat.id)?teams.B:teams.A;
}
function ibLists(inn,i,d,p,first){
var level=matchLevel(d),bat0=ibBatRows(inn,d,p)[0],bowl0=ibBowlRows(inn,d,p)[0];



var lead=function(cap,r){
return r?h('li','pui-iblead-row'+(r.you?' is-you':''),null,[h('small',null,{text:cap}),
h('span','pui-iblead-l',null,[ibName(r,d,fitName('pui-iblead-n',shortName(r.name),null,{title:r.name})),h('b','num',{text:r.v}),h('span','num',{text:r.x})])]):null;
};
return h('div','pui-ibl',null,[first||null,
bat0||bowl0?h('ul','pui-iblead',null,[lead('TOP SCORER',bat0),lead('BEST BOWLING',bowl0)]):null,
ibCard('TOP SCORERS',innTeam(inn,d,i),level,ibBatRows(inn,d,p),'pui-ibl-card--bat',d),
ibCard('BEST BOWLING',bowlTeamOf(inn,d,i),level,ibBowlRows(inn,d,p),'pui-ibl-card--bowl',d)]);
}
function scoreSlab(team,tot,cls,level){
return h('div','pui-score '+(cls||''),null,[crest(team,'pui-score-badge',level),
h('div','pui-score-txt',null,[h('span','pui-score-team',{text:upper(teamName(team)||'Innings')}),
h('b','pui-score-n num',null,[String(tot.runs),h('span',null,{text:tot.wkts>=10?'':'/'+tot.wkts})]),h('span','pui-score-ov num',{text:'('+oversText(tot.balls)+' OV)'})])]);
}


function ibScoreBtn(d,innings){
return btn('btn-secondary rs-menu is-iconic pui-ib-sc',[icon('stats'),h('span','rs-menu-t',{text:'SCORECARD'})],
function(){open('scorecard',{fm:d.fm,scorecard:d.scorecard,teams:d.teams,innings:innings});},{label:'Scorecard',fid:'ib-scorecard'});
}














function winOf(d){
var WP=TC.WinPredictor,fm=d&&d.fm,w=null;
if(!WP|| !fm||typeof WP.state!=='function')return null;
try{w=WP.state(fm);}catch(e){warn('win',e);return null;}
if(!w)return null;
var teams=fmTeams(d);
w.teams.forEach(function(t){
var full=teams&&teams[t.side],c=full?upper(teamShort(full)||''):'',n=full?upper(teamName(full)||''):'';
if(c)t.short=c;
if(n)t.name=n;
});
return w;
}

function turnOf(d){
var WP=TC.WinPredictor,fm=d&&d.fm;
if(!WP|| !fm|| !fm.result||typeof WP.turningPoint!=='function')return null;
var t=null;
try{t=WP.turningPoint(fm);}catch(e){warn('turning point',e);return null;}

var teams=fmTeams(d);
if(t&&teams&&typeof WP.turnWords==='function'){
try{t.text=WP.turnWords(t,function(side){var c=teams[side]?upper(teamName(teams[side])||teamShort(teams[side])||''):'';return c||side;});}catch(e2){}
}
return t;
}

function turnLine(t,cls){

var parts=String(t.text).split(/(\d+-\d+)/).map(function(x){return/^\d+-\d+$/.test(x)?h('span','pui-turn-ov',{text:x}):x;});
return h('p','pui-turn '+(cls||''),{'data-fid':'turning-point'},[h('small',null,{text:'THE TURNING POINT '}),h('span','num',null,parts)]);
}

function winStrip(d,cls,o){
var w=winOf(d),BU=TC.BoardUI;
if(!w|| !BU||typeof BU.winStrip!=='function')return null;
try{return BU.winStrip(w,cls,o);}catch(e){warn('win strip',e);return null;}
}





function scGraph(d){
var WP=TC.WinPredictor,fm=d&&d.fm,B=TC.Board,MC=TC.ManagerCentre;
if(!WP|| !fm|| !fm.result|| !B||typeof B.wormOf!=='function'|| !MC||typeof MC.drawChart!=='function')return null;
var wl=null;
try{wl=WP.series(fm);}catch(e){warn('win line',e);wl=null;}
if(!wl|| !wl.pts.length)return null;
var teams=fmTeams(d),sides=wl.sides||[];
wl.teams=wl.teams.map(function(t,k){var full=teams&&teams[sides[k]],c=full?upper(teamShort(full)||''):'';return c||t;});
var worms=[];
arr(fm.innings).forEach(function(I){if(I)worms.push({w:B.wormOf(I),team:''});});
var ui=S.ui.scGraph||(S.ui.scGraph={mode:'win'});
var cv=h('canvas','pui-scg-cv',{role:'img'});
var legend=h('span','pui-ibtv-leg pui-scg-leg',null,wl.teams.map(function(t,k){
return h('span',null,[h('i',null,{style:{background:k?'#C8F03C':'#3FD0E8'}}),t]);
}));


var turn=turnOf(d);
if(turn)wl.turn={x0:turn.x0,x1:turn.x1};
var seg=h('div','seg pui-scg-seg',{role:'radiogroup','aria-label':'Graph'}),btns={};
var w0=0,h0=0,tries=0;
function draw(force){
if(!cv.isConnected|| !cv.clientWidth|| !cv.clientHeight){if(++tries<40)window.requestAnimationFrame(function(){draw(force);});return;}
if(!force&&cv.clientWidth===w0&&cv.clientHeight===h0)return;
w0=cv.clientWidth;h0=cv.clientHeight;
try{MC.drawChart(cv,ui.mode==='win'?[{win:wl,w:[]}]:worms,ui.mode);}catch(e){warn('graph',e);}
}
function set(m){
ui.mode=m;
Object.keys(btns).forEach(function(k){btns[k].classList.toggle('is-on',k===m);btns[k].setAttribute('aria-checked',k===m?'true':'false');});
cv.setAttribute('aria-label',m==='win'?'The chance of winning, over by over':m==='worm'?'The worm: runs over by over':'The Manhattan: runs in each over');
tries=0;
window.requestAnimationFrame(function(){draw(true);});
}
[['win','WIN'],['worm','WORM'],['bars','MANHATTAN']].forEach(function(x){
var b=h('button','seg-btn',{type:'button',role:'radio','data-fid':'scg-'+x[0],text:x[1]});
b.addEventListener('click',function(ev){ev.stopPropagation();if(ui.mode===x[0])return;sfx('ui_tap');set(x[0]);});
btns[x[0]]=b;
seg.appendChild(b);
});

var cb=null;
try{cb=typeof WP.comeback==='function'?WP.comeback(fm,wl):null;}catch(eC){cb=null;}
var cbName=cb&&teams&&teams[cb.side]?upper(teamName(teams[cb.side])||''):'';
var cbEl=cb?h('p','pui-turn pui-scg-turn',null,[h('small',null,{text:'THE COMEBACK '}),h('span','num',{text:(cbName||wl.teams[wl.sides[0]===cb.side?0:1])+' WON FROM A '+cb.pct+'% CHANCE'})]):null;
var box=h('section','pui-scg',{'aria-label':'The match on a graph'},[label('THE MATCH',legend),seg,cv,turn?turnLine(turn,'pui-scg-turn'):null,cbEl]);
if(['win','worm','bars'].indexOf(ui.mode)<0)ui.mode='win';
set(ui.mode);
try{
if(typeof ResizeObserver==='function'){
var ro=new ResizeObserver(function(){tries=0;window.requestAnimationFrame(function(){draw(false);});});
ro.observe(cv);
onGone(cv,function(){try{ro.disconnect();}catch(e){}});
}
}catch(e2){}
return box;
}

function ibtvName(t,d){
var el=h('span','tc-name',{text:t}),ix=scIndex(d),k=str(t).replace(/[\u00a0\s]+/g,' ').trim().toLowerCase();
return scBtn((ix&&ix.map[k])||{name:str(t)},d,el);
}
function breakCard(d,p,o){
var M=TC.Moments,fm=d.fm,raw=fm&&fm.innings?fm.innings[o.idx]:null;
if(!M|| !raw||typeof M.keyMoments!=='function')return null;
var me=(fm&&fm.playerId)||(p&&p.id)||null,km=[];
try{km=M.keyMoments(raw,{log:fm.log,me:me});}catch(e){warn('moments',e);km=[];}
var tot=o.tot;
var head=h('div','pui-ibtv-head',null,[crest(o.team,'pui-ibtv-badge',o.level),
h('span','pui-ibtv-team',{text:upper(teamName(o.team)||'Innings')}),
h('span','pui-ibtv-tot',null,[h('b','pui-ibtv-score num',null,[String(tot.runs),h('span',null,{text:tot.wkts>=10?'':'/'+tot.wkts})]),
h('span','pui-ibtv-ov num',{text:'('+oversText(tot.balls)+' OV)'})])]);

var series=[],B=TC.Board,legend=null;
arr(o.compact?[]:o.worms).forEach(function(ix){
var I=fm.innings[ix];
if(!I|| !B||typeof B.wormOf!=='function')return;
var t=innTeam({battingSide:I.battingSide},d,ix);
series.push({w:B.wormOf(I),team:upper(teamShort(t)||''),no:I.sideInnings||null});
});
if(series.length>1){
legend=h('span','pui-ibtv-leg',null,series.map(function(s,k){
return h('span',null,[h('i',null,{style:{background:k%2===0?'#3FD0E8':'#C8F03C'}}),s.team+(series.length>2?' '+(k<2?'1ST':'2ND'):'')]);
}));
}
var cv=h('canvas','pui-ibtv-cv',{role:'img','aria-label':'The worm: runs over by over'});
var worm=h('div','pui-ibtv-worm',null,[h('span','pui-ibtv-lbl',null,[h('span',null,{text:'THE WORM'}),legend]),cv]);
if(series.length)drawWorm(cv,series);
else worm=null;
var keys=km.length&& !o.compact?h('ol','pui-ibtv-keys',null,km.map(function(m){
return h('li','pui-ibtv-key'+(m.mine?' is-you':''),null,[h('span','pui-ibtv-ball num',{text:m.ball||''}),
h('span','pui-ibtv-txt tc-nlinks',null,m.parts.map(function(pt){return pt.name?ibtvName(pt.t,d):pt.t;})),
m.tag?h('b','pui-ibtv-tag',{text:m.tag}):null]);
})):null;
var nd=o.need,need=nd?h('div','pui-ibtv-need'+(nd.first?' is-first':''),null,[nd.kick?h('small',null,{text:nd.kick}):null,h('b','num',{text:nd.head||''}),
nd.sub?h('span','num',{text:nd.sub}):null]):null;



var win=o.compact?gbWin(d,o.you||null):winStrip(d,'sbd-win--break',{you:o.you||null});
var lists=o.compact&&o.sc?gbLists(o.sc,d,p,o.idx):null;
return h('section','pui-ibtv'+(o.compact?' pui-ibtv--gb':''),{'aria-label':'The innings at the break'},[
h('div','pui-ibtv-kick',null,h('span',null,{text:o.kick||'THE INNINGS'})),
h('div','pui-ibtv-card',null,[head,lists,need,win,worm,keys?h('div','pui-ibtv-cap',null,h('span',null,{text:'KEY MOMENTS'})):null,keys])]);
}






function gbLists(inn,d,p,idx){
var bat=ibBatRows(inn,d,p),bowl=ibBowlRows(inn,d,p);
if(!bat.length&& !bowl.length)return null;
var col=function(cap,rows,cls){
return h('div','pui-gbl-col '+cls,null,[h('p','pui-gbl-cap',{text:cap}),
rows.length?h('ol','pui-gbl-rows',null,rows.map(function(r){
return h('li','pui-gbl-row'+(r.you?' is-you':''),{'data-fid':r.you?'gb-you':null},[
ibName(r,d,fitName('pui-gbl-n',shortName(r.name),null,{title:r.name})),
h('b','pui-gbl-v num',{text:r.v}),h('span','pui-gbl-x num',{text:r.x})]);
})):h('p','pui-gbl-none',{text:'No one yet.'})]);
};
return h('div','pui-gbl',{role:'group','aria-label':'Top scorers and best bowling'},[col('TOP SCORERS',bat,'pui-gbl-col--bat'),col('BEST BOWLING',bowl,'pui-gbl-col--bowl')]);
}


function gbWin(d,you){
var w=winOf(d);
if(!w|| !w.teams||w.teams.length!==2)return null;
var A=w.teams[0],B=w.teams[1];
var lab=function(t){return you&&t.side===you?h('b','sbd-win-you',{text:'YOU'}):h('span','pui-gbw-c',{text:String(t.short||t.name||'').toUpperCase()});};
var said='The chance of winning: '+String(A.name||A.short)+' '+A.pct+' percent, '+String(B.name||B.short)+' '+B.pct+' percent';
return h('div','pui-gbw',{role:'group','aria-label':said,'data-fid':'gb-win'},[
h('p','pui-gbw-k',{'aria-hidden':'true',text:'WIN PREDICTOR'}),
h('div','pui-gbw-row',{'aria-hidden':'true'},[
h('span','pui-gbw-a',null,[lab(A),h('b','num',{text:A.pct+'%'})]),
h('span','sbd-win-bar pui-gbw-bar',null,[h('i','sbd-win-ba',{style:{width:A.pct+'%'}}),h('i','sbd-win-bb',{style:{width:B.pct+'%'}})]),
h('span','pui-gbw-b',null,[h('b','num',{text:B.pct+'%'}),lab(B)])])]);
}


function drawWorm(cv,series){
var MC=TC.ManagerCentre,tries=0,w0=0,h0=0;
if(!MC||typeof MC.drawChart!=='function')return;
var draw=function(){
if(!cv.isConnected|| !cv.clientWidth|| !cv.clientHeight){if(++tries<40)window.requestAnimationFrame(draw);return;}
if(cv.clientWidth===w0&&cv.clientHeight===h0)return;
w0=cv.clientWidth;h0=cv.clientHeight;
try{MC.drawChart(cv,series,'worm');}catch(e){warn('worm',e);}
};
window.requestAnimationFrame(draw);
try{
if(typeof ResizeObserver==='function'){
var ro=new ResizeObserver(function(){tries=0;window.requestAnimationFrame(draw);});
ro.observe(cv);
onGone(cv,function(){try{ro.disconnect();}catch(e){}});
}
}catch(e2){}
}


function ibCols(parts,n){return[h('div','pls-col pls-col--a',null,parts.slice(0,n)),h('div','pls-col pls-col--b',null,parts.slice(n))];}


function testBreak(d,p,sc){
var fm=d.fm,inns=arr(sc.innings),done=inns.filter(function(x,i){return i<inns.length-1||(fm&&fm.result);});
var last=done[done.length-1]||inns[0]||null,next=fm&& !fm.result?inns[inns.length-1]:null;
var team=innTeam(last,d,inns.indexOf(last)),tot=innTotal(last);
var T=fm&&TC.FullMatch&&TC.FullMatch.testState?TC.FullMatch.testState(fm):null;
var side=yourSide(d,p);


var lines=inns.map(function(x,i){
var t=innTotal(x),cur=next&&x===next;
return h('li','pui-ibl-inn'+(x.battingSide===side?' is-you':'')+(cur?' is-cur':''),null,[
h('small',null,{text:upper(teamShort(innTeam(x,d,i)))+' '+(x.sideInnings===2?'2ND':'1ST')+(x.followOn?' (F/O)':'')}),
h('b','num',{text:cur?'NEXT':t.runs+(t.wkts>=10?'':'/'+t.wkts)+(x.declared?'d':'')}),
cur?null:h('span','num',{text:'('+oversText(t.balls)+' OV)'})]);
});
var nextTxt='',nextSub='';
if(next){
var nt=upper(teamName(innTeam(next,d,inns.length-1)));

var nw=T?chaseWords({test:true,runs:0,lead:T.lead,inningsNo:next.inningsNo}):null;
if(next.inningsNo===4&&isNum(next.target)){
var tw=chaseWords({test:true,who:nt,runs:0,target:next.target});
nextTxt=tw?tw.text:nt+' NEED '+next.target+' TO WIN';nextSub=T?T.oversLeft+' OVERS LEFT IN THE MATCH':'';
}
else if(next.followOn){nextTxt='FOLLOW-ON: '+nt+' BAT AGAIN';nextSub=nw?nw.text:'';}
else{nextTxt=nt+' TO BAT';nextSub=nw?nw.text:'';}
}
var clock=T?'DAY '+T.day+' OF '+T.days+' · '+upper(T.sessionName):'';
var yourBat=null;
batRows(last).forEach(function(r){if(isYou(r,d,p))yourBat=batState(r);});
var yourBowl=null;
bowlRows(last).forEach(function(r){if(isYou(r,d,p))yourBowl=bowlLine(r);});
var youLine=yourBat&& !yourBat.dnb?'YOU MADE '+batFig(yourBat):yourBowl?'YOU BOWLED '+bowlFig(yourBowl):'';
var soFar=h('div','pui-ibl-card pui-ibl-card--sofar',null,[h('div','pui-ibl-cap',null,h('span','pui-ibl-stamp',{text:'THE MATCH SO FAR'})),
h('ol','pui-ibl-board',null,lines)]);

var li=inns.indexOf(last),wl=[];
for(var wi=0;wi<=li;wi++)wl.push(wi);
var tv=li>=0?breakCard(d,p,{idx:li,team:team,level:matchLevel(d),tot:tot,worms:wl,kick:ordinal(li+1)+' INNINGS',
need:nextTxt?{kick:clock||'NEXT',head:nextTxt,sub:nextSub}:null}):null;
var body=[
h('div','pui-pm-top',null,[lowerThird(d.level||(fm&&fm.level)||tierOf(p,d),compName(d.competition||(fm&&fm.competition))||'TEST MATCH'),
h('span','pui-next-stage',{text:last&&last.declared?'DECLARED':'END OF INNINGS '+(inns.indexOf(last)+1)})]),
tv||scoreSlab(team,tot,'is-big',matchLevel(d)),
!tv&&nextTxt?h('div','pui-target',null,[h('small',null,{text:clock||'NEXT'}),h('b','num',{text:nextTxt}),nextSub?h('span','num',{text:nextSub}):null]):null,
youLine?h('div','pui-callout is-you',null,[icon('bat'),h('span',null,{text:youLine})]):null,
ibLists(last,inns.indexOf(last),d,p,soFar),
wagonOf(d,'pui-wagon')
];
body=ibCols(body,4);
var go=btn('btn-primary',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){act('onContinue',['innings_break'],function(){});},{fid:'continue'});
go.setAttribute('data-primary','');
return panelScreen({title:'INNINGS BREAK',noBack:true,cls:'pui-panel--break',scrollKey:'ib',body:body,footCls:'panel-foot--row',
foot:[ibScoreBtn(d,inns.indexOf(last)),go]});
}







function groundBreak(d,tv){
var nb=noBat(d);
var full=btn('btn-secondary pui-gb-full',[icon('stats'),h('span',null,{text:'FULL CARD'})],function(){
var nd={};
Object.keys(d).forEach(function(k){nd[k]=d[k];});
nd.ground=false;
render('innings_break',nd,{nav:'fwd'});
},{fid:'ib-full',label:'The full innings break: the worm, the key moments, the scorecard'});
var go=btn('btn-primary pui-gb-go',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){act('onContinue',['innings_break'],function(){});},{fid:'continue'});
go.setAttribute('data-primary','');
return h('div','pui-gb',null,h('div','pui-gb-card'+(nb?' has-nobat':''),{role:'group','aria-label':'Innings break'},[tv,ibImpact(d),nb?h('div','pui-ib-imp',{'data-fid':'no-bat'},h('p','pui-ib-imp-l is-you',null,h('b',null,{text:nb.text}))):null,h('div','pui-gb-foot',null,[full,go])]));
}


function ibImpact(d){
var fm=d&&d.fm,es=fm&&fm.impact&&Array.isArray(fm.impact.log)?fm.impact.log.filter(function(e){return e.brk==='break';}):[];
if(!es.length)return null;
return h('div','pui-ib-imp',null,es.map(function(e){
var t=fm.teams&&fm.teams[e.side]?fm.teams[e.side]:{};
return h('p','pui-ib-imp-l'+(e.me?' is-you':''),null,[h('small',null,{text:'IMPACT PLAYER · '+(e.me?'YOUR SIDE':upper(t.short||t.name||''))}),
h('b',null,{text:e.me?'YOU COME ON FOR '+upper(e.outShort||e.outName):upper(e.inShort||e.inName)+' IN FOR '+upper(e.outShort||e.outName)})]);
}));
}
BUILDERS.innings_break=function(d){
var p=player(d),sc=scorecardOf(d)||{},inns=arr(sc.innings),inn=inns[0]||null;
if(upper(sc.format||(d.fm&&d.fm.format))==='TEST')return testBreak(d,p,sc);
var team=innTeam(inn,d,0),tot=innTotal(inn);
var teams=fmTeams(d),side=yourSide(d,p);
var chasing=null;
if(teams)chasing=teams.A===team||(team&&teams.A&&teams.A.id===team.id)?teams.B:teams.A;
if(!chasing&&inns[1])chasing=innTeam(inns[1],d,1);
var fmOvers=num(d.overs,num(d.fm&&d.fm.overs,20));
var target=num(d.target,tot.runs+1),balls=num(d.ballsLeft,fmOvers*6);
var youChase=teams?chasing===teams[side]:null;
var yourBat=null,yourBowl=null;
batRows(inn).forEach(function(r){if(isYou(r,d,p))yourBat=batState(r);});
bowlRows(inn).forEach(function(r){if(isYou(r,d,p))yourBowl=bowlLine(r);});
var youLine=yourBat?'YOU MADE '+batFig(yourBat):yourBowl?'YOU BOWLED '+bowlFig(yourBowl):'';


var cw=chaseWords({who:teamName(chasing)||'Chasing side',runs:0,target:target,ballsLeft:balls});
var needWords=String(cw?cw.text:upper(teamName(chasing)||'Chasing side')+' NEED '+target+' OFF '+balls).replace(/ (?=\d|OFF\b)/g,'\u00a0');

var ch=TC.Moments?TC.Moments.chase({runs:tot.runs,target:target,balls:balls,youChase:youChase}):null;
var tv=ch?breakCard(d,p,{idx:0,team:team,level:matchLevel(d),tot:tot,worms:[0],kick:'FIRST INNINGS',compact: !!d.ground,sc:inn,




you:teams?side:null,need:{kick:ch.mode==='chase'?'YOU CHASE':'',first:youChase===false,
head:ch.mode==='defend'?'YOU '+ch.head:ch.head+(ch.rate?'\u00a0\u00b7 '+ch.rate:''),
sub:d.ground&&ch.mode==='chase'?null:needWords+(ch.mode==='defend'&&ch.rate?'\u00a0\u00b7 '+ch.rate:'')}}):null;
if(d.ground&&tv)return groundBreak(d,tv);
var nb=noBat(d);
var body=[
h('div','pui-pm-top',null,[lowerThird(d.level||(d.fm&&d.fm.level)||tierOf(p,d),compName(d.competition||(d.fm&&d.fm.competition))||'FIRST INNINGS'),h('span','pui-next-stage',{text:'HALFWAY'})]),
tv||scoreSlab(team,tot,'is-big',matchLevel(d)),
tv?null:h('div','pui-target',null,[h('small',null,{text:youChase===null?'TARGET':youChase?'YOU CHASE':'YOU DEFEND'}),
h('b','num',{text:needWords}),
h('span','num',{text:'REQUIRED RATE '+fmtDec(balls?target*6/balls:0,2)})]),
nb?h('div','pui-callout is-you',{'data-fid':'no-bat'},[icon('bat'),h('span',null,{text:nb.text})]):youLine?h('div','pui-callout is-you',null,[icon('bat'),h('span',null,{text:youLine})]):null,
ibImpact(d),
ibLists(inn,0,d,p),
wagonOf(d,'pui-wagon'),
(function(){var hb=highlightsBtn('innings_break',d);return hb?h('div','pui-hlrow',null,hb):null;})()
];
body=ibCols(body,4);
var go=btn('btn-primary',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){act('onContinue',['innings_break'],function(){});},{fid:'continue'});
go.setAttribute('data-primary','');
return panelScreen({title:'INNINGS BREAK',noBack:true,cls:'pui-panel--break',scrollKey:'ib',body:body,footCls:'panel-foot--row',
foot:[ibScoreBtn(d,0),go]});
};


function extrasText(x){
if(x===null||x===undefined)return'';
if(isNum(x))return String(x);
var parts=[],m={b:['b','byes'],lb:['lb','legbyes','legByes'],w:['wd','w','wides'],nb:['nb','noballs','noBalls'],pen:['pen','penalty']};
Object.keys(m).forEach(function(k){var v=pickNum(x,m[k],0);if(v)parts.push(k+' '+v);});
var tot=pickNum(x,['total'],null);
if(tot===null){tot=0;Object.keys(m).forEach(function(k){tot+=pickNum(x,m[k],0);});}
return tot+(parts.length?' ('+parts.join(', ')+')':'');
}
function fowText(f){
if(!f)return'';
if(typeof f==='string')return f;
return arr(f).map(function(w,i){
if(typeof w==='string')return w;
var n=pickNum(w,['wicket','n','wkt'],i+1),r=pickNum(w,['runs','score'],0),who=str(w.name||w.batter);
var ov=isNum(w.balls)?oversText(w.balls):w.over!==undefined?str(w.over):'';
return n+'-'+r+(who?' ('+nameText(surname(who))+(ov?', '+ov+' ov':'')+')':'');
}).join(', ');
}

function soLineOf(d){
var fm=d&&d.fm,r=fm&&fm.result,C=TC.Comp;
if(!r|| !r.tied)return'';
if(fm.superOver&&fm.superOver.played)return'Super Over runs don\'t count in career stats.';
if(r.tieBy==='none'&&fm.tie&&C&&C.tieLine)return C.tieLine('none',fm.tie.name);
return'';
}
function resultText(sc,d){
var r=d.result||(sc&&sc.result)||(d.fm&&d.fm.result)||null;
return r?(typeof r==='string'?r:str(r.text||r.summary)):'';
}


function scIndex(d){
if(d.__nix)return d.__nix;
var out=[],seen={},sc=scorecardOf(d)||{},t=fmTeams(d);
function add(r){
if(!r||typeof r!=='object'|| !(r.name||r.short))return;
var k=r.id!==undefined&&r.id!==null?'i'+r.id:'n'+nameOf(r);
if(!seen[k]){seen[k]=true;out.push(r);}
}
if(t)['A','B'].forEach(function(s2){arr(t[s2]&&t[s2].players).forEach(add);});
arr(sc.innings).forEach(function(inn){batRows(inn).forEach(add);bowlRows(inn).forEach(add);arr(inn.didNotBat||inn.dnb).forEach(add);});
d.__nix=TC.NameCard?TC.NameCard.index(out,{single:true}):null;
return d.__nix;
}

function scLink(text,d){return TC.NameCard&&scIndex(d)?TC.NameCard.link(text,scIndex(d),{kind:'pro',data:d}):[text];}

function scBtn(r,d,el){return TC.NameCard&&r?TC.NameCard.btn(r,el,null,{kind:'pro',data:d}):el;}

function fowEls(f,d){
if(!f||typeof f==='string')return[fowText(f)];
var ix=scIndex(d),out=[];
arr(f).forEach(function(w,i){
if(i)out.push(', ');
if(typeof w==='string'){out.push(w);return;}
var n=pickNum(w,['wicket','n','wkt'],i+1),r=pickNum(w,['runs','score'],0),who=str(w.name||w.batter);
var ov=isNum(w.balls)?oversText(w.balls):w.over!==undefined?str(w.over):'';
var ref=who&&ix?ix.map[who.replace(/[\u00a0\s]+/g,' ').trim().toLowerCase()]:null;
var nm=nameEl('span',null,nameText(surname(who)));
out.push(n+'-'+r);
if(who)out.push(' (',scBtn(ref||{name:who},d,nm),(ov?', '+ov+' ov':'')+')');
});
return out;
}


function impTag(r){
var p0=r&&r.player?r.player:null,t=r&&(r.sub||(p0&&p0.impact))?'IMPACT':r&&(r.desig==='bat'||(p0&&p0.desig==='bat'))?'DESIGNATED':'';
return t?h('small','pui-imp-tag',{text:t}):null;
}
function impLines(d,inn){
var sc=scorecardOf(d)||{},side=inn&&inn.battingSide,out=[];
if(!side)return out;
arr(sc.impact).concat(arr(sc.desig)).forEach(function(e){
if(e&&e.side===side)out.push(h('div','pui-sc-imp',null,[h('dt',null,{text:e.inName?'IMPACT PLAYER':'DESIGNATED'}),h('dd',null,{text:e.inName?String(e.text||'').replace(/^[A-Z ]+: /,''):String(e.text||'').replace(/DESIGNATED /g,'')})]));
});
return out;
}


function inningsBlock(inn,i,d,p,open,testSc,onToggle){
var tot=innTotal(inn),team=innTeam(inn,d,i),rows=batRows(inn),batted=[],dnb=[];
var head=tap('pui-scsec-h'+(open?' is-open':''),{'data-fid':'sc-inn-'+i,'aria-expanded':open?'true':'false'},[
crest(team,'pui-scsec-badge',matchLevel(d)),
h('span','pui-scsec-t',null,[h('small',null,{text:(testSc?ordinal(inn.sideInnings===2?2:1)+' INNINGS\u00a0· ':i===0?'1ST INNINGS\u00a0· ':'2ND INNINGS\u00a0· ')+upper(teamName(team))}),
h('b','num',null,[String(tot.runs),h('span',null,{text:tot.wkts>=10?'':'/'+tot.wkts}),inn.declared?h('small',null,{text:' DEC'}):null,inn.followOn?h('small',null,{text:' F/O'}):null])]),

h('span','pui-scsec-ov num',null,[h('span',null,{text:oversText(tot.balls)+' OV'}),tot.balls?h('span',null,{text:'RR '+fmtDec(tot.runs*6/tot.balls,2)}):null]),
icon(open?'close':'next','pui-scsec-go')
],onToggle);
if(!open)return h('section','pui-scsec',null,head);
rows.forEach(function(r){var b=batState(r);if(b.dnb)dnb.push(r);else batted.push({r:r,b:b});});
arr(inn.didNotBat||inn.dnb).forEach(function(r){dnb.push(r);});


var kids=[head,h('div','pls-col pui-sc-bat',null,[label('BATTING'),table([


{t:'BATTER',cls:'is-name',v:function(x){return h('span','pui-bn',null,[nameBtn(x.r,d,nameEl('b',null,shortName(nameOf(x.r)+(capRow(x.r,inn,d)?' (c)':'')+(wkRow(x.r,inn,d)?' \u2020':'')+(x.b.notOut?' *':''))),'pui-namebtn--tall'),impTag(x.r),
x.b.notOut|| !x.b.how?h('small',null,{text:x.b.how}):h('small','tc-nlines',null,scLink(x.b.how,d))]);}},
{t:'R',cls:'is-key',v:function(x){return x.b.runs;}},{t:'B',v:function(x){return x.b.balls;}},
{t:'4S',v:function(x){return x.b.fours;}},{t:'6S',v:function(x){return x.b.sixes;}},
{t:'SR',v:function(x){return x.b.balls?fmtDec(x.b.runs*100/x.b.balls,1):'\u2014';}}
],batted,{key:'bat-'+i,hi:function(x){return isYou(x.r,d,p);},label:'Batting'}),
h('dl','pui-sclines num',null,[
h('div',null,[h('dt',null,{text:'EXTRAS'}),h('dd',null,{text:extrasText(inn.extras)||'0'})]),
h('div','is-total',null,[h('dt',null,{text:'TOTAL'}),h('dd',null,{text:tot.runs+'/'+tot.wkts+(inn.declared?' dec':'')+(inn.followOn?' (f/o)':'')+' ('+oversText(tot.balls)+' ov'+(tot.balls?', RR '+fmtDec(tot.runs*6/tot.balls,2):'')+')'})]),

dnb.length?h('div',null,[h('dt',null,{text:'DID NOT BAT'}),h('dd','tc-nlines',null,dnb.map(function(r,k){
return[k?', ':null,scBtn(r,d,nameEl('span','pui-dnb-n',shortName(nameOf(r))+(isYou(r,d,p)?' (YOU)':'')))];
}))]):null,
inn.fow?h('div',null,[h('dt',null,{text:'FALL OF WICKETS'}),h('dd','tc-nlines',null,fowEls(inn.fow,d))]):null
].concat(impLines(d,inn)))])];
var bw=bowlRows(inn);
if(bw.length){
kids.push(h('div','pls-col pui-sc-bowl',null,[label('BOWLING'),table([
{t:'BOWLER',cls:'is-name',v:function(r){return h('span','pui-bn',null,[nameBtn(r,d,h('span','pui-bn',null,nameEl('b',null,shortName(nameOf(r))))),impTag(r)]);}},
{t:'O',v:function(r){return oversText(bowlLine(r).balls);}},{t:'M',v:function(r){return bowlLine(r).maidens;}},
{t:'R',v:function(r){return bowlLine(r).runs;}},{t:'W',cls:'is-key',v:function(r){return bowlLine(r).wkts;}},
{t:'ECON',v:function(r){return fmtDec(bowlLine(r).econ,2);}},
{t:'WD',v:function(r){return pickNum(r,['wides','wd'],0);}},{t:'NB',v:function(r){return pickNum(r,['noballs','nb'],0);}}
],bw,{key:'bowl-'+i,hi:function(r){return isYou(r,d,p);},label:'Bowling'})]));
}
return h('section','pui-scsec is-open',null,kids);
}


function scorecardBody(d){
var p=player(d),sc=scorecardOf(d)||{},inns=arr(sc.innings);
var ui=S.ui.scorecard||(S.ui.scorecard={});
if(!d.__init){
d.__init=true;
var first=isNum(d.innings)?d.innings:resultText(sc,d)?inns.length-1:Math.max(0,inns.length-1);
ui.open={};
ui.open[clamp(first,0,Math.max(0,inns.length-1))]=true;

if(bigScreen())inns.forEach(function(x,i){ui.open[i]=true;});
}
if(!ui.open)ui.open={0:true};
var testSc=upper(sc.format)==='TEST';
var body=[];
var res=resultText(sc,d),pm=potmOf(d,sc,null);

if(d.context)body.push(h('p','pui-sc-ctx',{text:str(d.context)}));

if(TC.CheatUI&&TC.CheatUI.isCheat(p))body.push(TC.CheatUI.scoreNote(p));
if(res)body.push(h('div','pui-result-line',null,[icon('trophy'),h('b',null,{text:upper(res)})]));
if(pm)body.push(h('div','pui-potm-line'+(isYou(pm,d,p)?' is-you':''),null,[icon('star'),h('span',null,[h('small',null,{text:'PLAYER OF THE MATCH '}),scBtn(pm,d,nameEl('b',null,upper(nameOf(pm)))),pm.line||pm.figures?' · '+str(pm.line||pm.figures):null])]));

var gr=res&&inns.length?scGraph(d):null;
if(gr)body.push(gr);
if(!inns.length)body.push(empty('No scorecard yet.','stats'));
else{
var all=inns.length>1?btn('btn-secondary btn-sm pui-sc-all',[h('span',null,{text:inns.every(function(x,i){return ui.open[i];})?'CLOSE ALL':'OPEN ALL'})],function(){
var openAll= !inns.every(function(x,i){return ui.open[i];});
inns.forEach(function(x,i){ui.open[i]=openAll;});
refresh();
},{fid:'sc-all'}):null;
if(all)body.push(h('div','pui-sc-tools',null,[label('INNINGS'),all]));
body.push(h('div','pui-sc-inns',null,inns.map(function(inn,i){
return inningsBlock(inn,i,d,p,!!ui.open[i],testSc,function(){ui.open[i]= !ui.open[i];refresh();});
})));
}
return body;
}
BUILDERS.scorecard=function(d){
var body=scorecardBody(d);
var foot=null;
if(d.continue){
var go=btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){act('onContinue',['scorecard'],function(){});},{fid:'continue'});
go.setAttribute('data-primary','');
foot=[go];
}
return panelScreen({title:'SCORECARD',cls:'pui-panel--scorecard pui-panel--scbig panel--wide',scrollKey:'sc',body:body,foot:foot});
};


var XP_LABEL={runs:'RUNS',balls:'BALLS FACED',ballsFaced:'BALLS FACED',boundaries:'BOUNDARIES',fours:'FOURS',sixes:'SIXES',wickets:'WICKETS',wkts:'WICKETS',
economy:'ECONOMY',dots:'DOT BALLS',maidens:'MAIDENS',catches:'CATCHES',win:'WIN BONUS',won:'WIN BONUS',potm:'PLAYER OF THE MATCH',milestone:'MILESTONES',milestones:'MILESTONES',played:'MATCH FEE',match:'MATCH FEE'};




function selNote(p,o0,o1,lv){
var mark=isNum(o0)&&isNum(o1)&&o1>=50&&Math.floor(o1/10)>Math.floor(o0/10)?Math.floor(o1/10)*10:0;
if(!mark&& !lv)return null;
var W=null;
try{W=TC.ProPathway&&typeof TC.ProPathway.watch==='function'&&p?TC.ProPathway.watch(p):null;}catch(e){W=null;}
var row=null,rq=null;
arr(W&&W.rows).forEach(function(r){
if(row)return;
var q=arr(r.reqs).filter(function(x){return x&&x.k==='ovr';})[0];
if(q&&(!q.ok||r.met)){row=r;rq=q;}
});
var who=row?str(row.team||row.label):'',head=mark?'OVR '+mark+'. ':'';
if(!row|| !who)return null;
if(rq.ok)return mark?head+'That is '+who+'\'s mark: you are in the frame.':null;
return head+who+' pick from about OVR '+Math.ceil(num(rq.need,0))+' and have you on '+Math.floor(num(rq.have,0))+' (form counts).';
}
PUI.selNote=selNote;
function xpRows(x){
var b=x&&x.breakdown;
if(Array.isArray(b))return b.map(function(r){return{t:upper(r.label||r.name||r.kind||r.id),v:pickNum(r,['xp','value','v','amount'],0)};});
if(b&&typeof b==='object')return Object.keys(b).filter(function(k){return isNum(b[k])&&b[k]!==0;}).map(function(k){
return{t:XP_LABEL[k]||upper(k.replace(/([a-z])([A-Z])/g,'$1 $2')),v:b[k]};
});
return[];
}









var XP_SIM='SIMMED MATCH: LESS XP THAN PLAYING IT';

function xpShare(r,of,first){
var to=of+r.v;
if(!(of>0)|| !(to>=0))return r;
r.pct=Math.round(to*100/of);r.of=of;r.to=to;
r.why='The '+fmtInt(of)+' XP'+(first?' above':'')+' becomes '+fmtInt(to)+' XP.';
return r;
}
function xpPart(t){
var m;
if((m= /^AGE (\d+)/.exec(t)))return'AGE '+m[1];
if(/^SIMULATED/.test(t))return'SIMMED';
if(/^LAST \d+ MATCHES/.test(t))return'FORM';
if((m= /^(.+) LEVEL$/.exec(t)))return m[1]+' CRICKET';
return t;
}
function xpFold(rows){
var sim=rows.filter(function(r){return/×/.test(r.t)&& /^SIMULATED/.test(r.t);});
var mult=rows.filter(function(r){return/×/.test(r.t)&&sim.indexOf(r)<0;});

var late=rows.filter(function(r){return/^(MINIMUM MATCH FEE|ACADEMY)$/.test(r.t);});
var out=rows.filter(function(r){return sim.indexOf(r)<0&&mult.indexOf(r)<0&&late.indexOf(r)<0;});
var sum=out.reduce(function(a,r){return a+r.v;},0),first=true;
if(mult.length){
var parts=mult.map(function(r){return xpPart(r.t.replace(/\s*×.*$/,''));}),v=mult.reduce(function(a,r){return a+r.v;},0);

if(v){out.push(xpShare({t:parts.join(', '),parts:parts,v:v,fold:true},sum,true));sum+=v;first=false;}
}
sim.forEach(function(r){if(r.v)out.push(xpShare({t:XP_SIM,v:r.v,sim:true},sum,first));sum+=r.v;});
return out.concat(late);
}
PUI._xpFold=xpFold;
PUI._natFirst=natFirst;
PUI._countNear=COUNT_NEAR;


function highlightsBtn(name,d){
var G=TC.Game,list=[];
if(!G||typeof G.playHighlights!=='function'||typeof G.highlights!=='function')return null;
try{list=G.highlights()||[];}catch(e){list=[];}
if(!list.length)return null;
return btn('btn-secondary pui-hlbtn',[icon('play'),h('span',null,[h('b',null,{text:'YOUR HIGHLIGHTS'}),h('small','num',{text:list.length+' '+plural(list.length,'MOMENT')})])],function(){
var keep=S.data;
hide();
var ok=false;
try{ok=G.playHighlights(function(){show(name,keep);})!==false;}catch(e){ok=false;}
if(!ok)show(name,keep);
},{fid:'highlights'});
}


function practiseCard(name,d){
var MD=TC.Modes,MU=TC.ModesUI,b=null;
if(!d|| !d.fm|| !MD||typeof MD.practiseFor!=='function'|| !MU||typeof MU.practiseCard!=='function')return null;
try{b=MD.practiseFor({fm:d.fm});}catch(e){b=null;}
if(!b)return null;
var keep=d;
try{return MU.practiseCard({ball:b,source:'pro',cls:'pui-prac',hide:function(){hide();},back:function(){show(name,keep);}});}catch(e2){warn('practise',e2);return null;}
}

function wagonOf(d,cls){
if(!d|| !Array.isArray(d.wagon)|| !d.wagon.length|| !TC.UI||typeof TC.UI.wagonWheel!=='function')return null;
try{return h('section','ww-block '+(cls||''),null,[label('WAGON WHEEL'),TC.UI.wagonWheel(d.wagon)]);}catch(e){return null;}
}


function progressLine(prog){
if(!prog|| !prog.text)return null;
var out=prog.kind==='out',why=str(prog.why),qual=prog.kind==='qualified';
return h('div','pui-rs-prog pui-rs-prog--'+(out?'out':'through'),null,[icon(out?'down':'up'),h('span',null,[
h('small',null,{text:out?'KNOCKED OUT':upper(prog.comp)}),

h('b',null,{text:out?'OUT OF THE '+upper(prog.comp):qual?'QUALIFIED FOR THE '+upper(prog.to||'World Cup'):prog.stage==='final'?'INTO THE FINAL':'THROUGH TO THE '+upper(prog.stage)}),
out&&why?h('span',null,{text:why.charAt(0).toUpperCase()+why.slice(1)+'.'}):null])]);
}


function seasonRecap(p,season){
var st=null,rt=null,NB='\u00a0',parts=[];
try{st=p&&TC.Pro&&typeof TC.Pro.stats==='function'?TC.Pro.stats(p,{season:season}):null;}catch(e){st=null;}
if(!st|| !st.matches)return null;
var b=st.batting||{},w=st.bowling||{};
parts.push(st.matches+NB+plural(st.matches,'MATCH','MATCHES'));
if(b.inns)parts.push(fmtInt(b.runs)+NB+'RUNS'+(isNum(b.avg)?NB+'AT'+NB+b.avg.toFixed(2):''));
if(w.wkts)parts.push(w.wkts+NB+plural(w.wkts,'WKT','WKTS')+(isNum(w.avg)?NB+'AT'+NB+w.avg.toFixed(2):''));
try{rt=TC.ProStories&&typeof TC.ProStories.ratings==='function'?TC.ProStories.ratings(p):null;}catch(e){rt=null;}
if(rt&&rt.season&&rt.season.n&&p.season===season)parts.push('RATED'+NB+Number(rt.season.avg).toFixed(1));
return parts.join(NB+'· ');
}

function milestoneShare(p,ms,yb,yw,res){
var figs=[];
if(yb){var bs=batState(yb);if(!bs.dnb)figs.push((yb.text?str(yb.text):bs.runs+(bs.notOut?'*':''))+' ('+bs.balls+')');}
if(yw){var w=bowlLine(yw);if(w.balls)figs.push((yw.text?str(yw.text):w.wkts+'/'+w.runs)+' ('+oversText(w.balls)+' ov)');}
var top=playerName(p)+' · '+ms.map(function(m){return typeof m==='string'?m:str(m.text||m.title);}).filter(Boolean).join(' · ');
return[top,figs.concat(res?[res]:[]).join(' · '),'#CreaseToCap'].filter(Boolean).join('\n');
}



function bestMoment(p,rep,yb,yw,ct,youPotm){
var c=[],life=null,NB=' ';
try{life=TC.Pro&&typeof TC.Pro.stats==='function'&&p?TC.Pro.stats(p):null;}catch(e){life=null;}
var lifeW=life&&life.bowling?num(life.bowling.wkts,-1): -1,lifeR=life&&life.batting?num(life.batting.runs,-1): -1;
if(youPotm)c.push({s:100,icon:'star',title:'PLAYER OF THE MATCH',line:(rep.potm&&rep.potm.why)||'The best on the field. You.'});
if(yw){
var w=bowlLine(yw);
if(w.wkts>0){
var firstW=lifeW>=0&&lifeW===w.wkts;
c.push({s:30*w.wkts+(firstW?15:0),icon:'ball',title:firstW?(w.wkts===1?'YOUR FIRST WICKET':'YOUR FIRST '+w.wkts+NB+'WICKETS'):w.wkts===1?'A WICKET':w.wkts+NB+'WICKETS',
line:w.wkts+'/'+w.runs+' off '+oversText(w.balls)+(w.balls===6?' over.':' overs.')});
}else if(w.balls>=6&&w.runs*6/w.balls<=6.5)c.push({s:9,icon:'ball',title:'A TIGHT SPELL',line:'0/'+w.runs+' off '+oversText(w.balls)+(w.balls===6?' over.':' overs.')});
}
if(yb){
var b=batState(yb);
if(!b.dnb&&(b.runs>0||b.sixes>0)){
var s=b.runs+6*b.sixes+(b.notOut&&b.balls>=6?4:0),bits=[];
if(b.fours)bits.push(b.fours+NB+(b.fours===1?'four':'fours'));
if(b.sixes)bits.push(b.sixes+NB+(b.sixes===1?'six':'sixes'));
var title=b.runs<15&&b.sixes?(b.sixes===1?'A SIX':b.sixes+NB+'SIXES'):b.runs+(b.notOut?'*':'')+NB+'OFF'+NB+b.balls;
if(lifeR>=0&&lifeR===b.runs&&b.runs>=10)title='YOUR FIRST '+b.runs+' RUNS';
c.push({s:s,icon:'bat',title:title,line:bits.length?bits.join(', ')+'.':b.runs+(b.notOut?'*':'')+' off '+b.balls+(b.balls===1?' ball.':' balls.')});
}
}
if(ct>0)c.push({s:15*ct,icon:'glove',title:ct===1?'A CATCH':ct+NB+'CATCHES',line:null});
c=c.filter(function(x){return x.s>=8;});
if(!c.length)return null;
c.sort(function(a,z){return z.s-a.s;});
return c[0];
}
BUILDERS.postmatch=function(d){
var p=player(d),rep=d.report||{},sc=scorecardOf(d);
var won=rep.won,res=resultText(sc,d)||str(rep.resultText)||(rep.result?(typeof rep.result==='string'?rep.result:str(rep.result.text)):'');

var tied= !won&& !!(typeof rep.tied==='boolean'?rep.tied: /\btie/i.test(res)),nr= !won&& /no result|abandon/i.test(res);
var drawn= !won&& !!(rep.drawn|| /\bdrawn\b/i.test(res));
if(drawn)tied=false;
var word=won?'WON':drawn?'DRAWN':tied?'TIED':nr?'NO RESULT':won===false?'LOST':'FULL TIME';
var pm=potmOf(d,sc,rep),youPotm=pm&&(pm.isPlayer||pm.you||isYou(pm,d,p)||rep.potm===true);
var yb=rep.yourBatting||null,yw=rep.yourBowling||null,ct=pickNum(rep,['catches'],0);
var body=[];



var bm=null;
try{bm=bestMoment(p,rep,yb,yw,ct,youPotm);}catch(eB){warn('best moment',eB);bm=null;}
if(bm)body.push(h('div','pui-best',{'data-fid':'best-moment'},[h('span','pui-best-ic',null,icon(bm.icon)),h('div','pui-best-txt',null,[
h('small',null,{text:'YOUR BEST MOMENT'}),h('b','num',{text:bm.title}),bm.line?h('span','num',{text:bm.line}):null])]));

if(d.missions&&TC.DailyUI&&typeof TC.DailyUI.reportEl==='function'){try{var misEl=TC.DailyUI.reportEl(d.missions);if(misEl)body.push(misEl);}catch(eM){warn('missions',eM);}}

var turn=turnOf(d);


var drawWhy=null;
if(drawn&&d.fm&&TC.Commentary&&typeof TC.Commentary.forDraw==='function'){
try{var tms=fmTeams(d);drawWhy=TC.Commentary.forDraw(d.fm,function(side){return tms&&tms[side]?teamName(tms[side])||teamShort(tms[side]):null;});}catch(eD){warn('draw words',eD);drawWhy=null;}
}
body.push(h('div','pui-rs-head pui-rs-head--'+(won?'won':won===false&& !tied&& !nr&& !drawn?'lost':'even'),null,[
h('span','pui-rs-word',null,h('span',null,{text:word})),
res?h('p','pui-rs-text',{text:res}):null,

soLineOf(d)?h('p','pui-turn pui-rs-turn',{'data-fid':'so-note'},[h('span',null,{text:soLineOf(d)})]):null,
turn?turnLine(turn,'pui-rs-turn'):null,
drawWhy?h('p','pui-turn pui-rs-turn',{'data-fid':'draw-why'},[h('small',null,{text: /^Saved/.test(drawWhy)?'HOW IT WAS SAVED ':'HOW IT ENDED '}),
h('span','num',{text:upper(drawWhy.replace(/^Saved: /,''))})]):null
]));

var nb=yb?null:noBat(d),nbTop= !!nb&&(p.season||1)===1;
if(nbTop)body.push(h('div','pui-callout is-you',{'data-fid':'no-bat'},[icon('bat'),h('span',null,{text:nb.text})]));

var snEl=seasonNote(p);
if(snEl)body.push(snEl);



if(d.rainTicket&&TC.StoreUI&&typeof TC.StoreUI.rainLine==='function'){try{body.push(TC.StoreUI.rainLine());}catch(eRn){warn('rain line',eRn);}}

if(d.idleTicket&&TC.StoreUI&&typeof TC.StoreUI.idleLine==='function'){try{body.push(TC.StoreUI.idleLine());}catch(eId){warn('idle line',eId);}}
if(d.ticketUsed&&TC.StoreUI&&typeof TC.StoreUI.ticketStrip==='function'){try{var tixA=TC.StoreUI.ticketStrip({p:p,at:'after'});if(tixA)body.push(tixA);}catch(eT){warn('ticket strip',eT);}}


if(TC.StoreUI&&typeof TC.StoreUI.houseLine==='function'){try{var houseEl=TC.StoreUI.houseLine({p:p});if(houseEl)body.push(houseEl);}catch(eH){warn('house line',eH);}}



var PT=TC.Calm&&TC.Calm.PACE_TIP,ptEl=d.paceTip&& !houseEl&&PT&&TC.UI&&typeof TC.UI.tip==='function'?TC.UI.tip(PT.id,PT.text,{inSight:true}):null;
if(ptEl)body.push(ptEl);
var progEl=progressLine(rep.progress);
if(progEl)body.push(progEl);

try{var achEl=TC.UI&&typeof TC.UI.achLine==='function'?TC.UI.achLine(d):null;if(achEl)body.push(achEl);}catch(eA){warn('achievements',eA);}


var SUI0=TC.ProStoriesUI,rateTop=null;
if(SUI0&&typeof SUI0.ratingsBlock==='function'){try{rateTop=SUI0.ratingsBlock(d,{part:'you'});if(rateTop)body.push(rateTop);}catch(eR){warn('ratings',eR);rateTop=null;}}

var WUI=TC.ProWorldUI,tro=rep.trophy;
if(tro&&WUI&&typeof WUI.trophyEl==='function'){
var tdef=tro.event&&tro.event.trophy?tro.event.trophy:null;
var troTitle=h('b','pui-tl-t',{text:tro.title,style:{'--w':String(longestWord(tro.title))}});
fitTitleLater(troTitle);
body.push(h('div','pui-trophyline',null,[WUI.trophyEl(tdef||{shape:tro.trophy||'urn',metal:'gold'},'pw-cup--lg'),
h('div',null,[h('small',null,{text:'CHAMPIONS · SEASON '+(tro.season||p.season)}),troTitle,

h('span',null,{text:tro.story?String(tro.story):tdef?tdef.name+' goes home with '+(tro.winner&&tro.winner.name?tro.winner.name:'you')+'.':'The trophy goes in the kit bag. Carefully.'})])]));
}
arr(rep.records).filter(function(r){return r&&r.you;}).forEach(function(r){
body.push(h('div','pui-recline',null,[icon('rank'),h('span',null,[h('small',null,{text:str(r.scope||'WORLD RECORD')}),h('b',null,{text:str(r.text).replace(/^RECORD: /,'')})])]));
});

var potmSaid= !!(bm&&youPotm&&bm.title==='PLAYER OF THE MATCH');
if(pm&& !potmSaid)body.push(h('div','pui-potm'+(youPotm?' is-you':''),null,[h('span','pui-potm-ic',null,icon('star')),
h('div','pui-potm-txt',null,[h('small',null,{text:'PLAYER OF THE MATCH'}),

h('b','pui-potm-n',null,[fitName(null,upper(youPotm?playerName(p):nameOf(pm))),youPotm?h('span','pui-potm-you',{text:'THAT\u2019S YOU.'}):null]),
pm.line||pm.figures||pm.team?h('span','num',{text:[str(pm.line||pm.figures),pm.team?upper(teamName(pm.team)):''].filter(Boolean).join(' · ')}):null,
pm.why?h('span','pui-potm-why',{text:str(pm.why)}):null])]));


var figs=[];
if(yb){
var bs=batState(yb);
figs.push(h('div','pui-fig',null,[h('span','pui-fig-ic',null,icon('bat')),h('div','pui-fig-txt',null,bs.dnb?[h('b',null,{text:'DID NOT BAT'}),h('span',null,{text:'Padded up. Unpadded. Character building.'})]:[
h('b','num',null,[yb.text?str(yb.text):String(bs.runs)+(bs.notOut?'*':''),h('small',null,{text:' ('+bs.balls+')'})]),
h('span','num',{text:[num(bs.fours,0)+' '+plural(num(bs.fours,0),'FOUR'),num(bs.sixes,0)+' '+plural(num(bs.sixes,0),'SIX','SIXES'),bs.balls?'SR '+fmtDec(bs.runs*100/bs.balls,1):'',isNum(yb.position)?'BATTED AT NO. '+yb.position:''].filter(Boolean).join(' · ')+(yb.simulated||num(yb.simulatedBalls)>0?' · PART SIMMED':'')})])]));
}
else if(nb&& !nbTop)figs.push(h('div','pui-fig',{'data-fid':'no-bat'},[h('span','pui-fig-ic',null,icon('bat')),h('div','pui-fig-txt',null,[h('b',null,{text:'DID NOT BAT'}),h('span',null,{text:nb.why})])]));
if(yw){
var w=bowlLine(yw);
figs.push(h('div','pui-fig',null,[h('span','pui-fig-ic',null,icon('ball')),h('div','pui-fig-txt',null,w.balls?[
h('b','num',null,[yw.text?str(yw.text):w.wkts+'/'+w.runs,h('small',null,{text:' ('+oversText(w.balls)+' OV)'})]),
h('span','num',{text:['ECON '+fmtDec(w.econ,2),w.maidens?w.maidens+' '+plural(w.maidens,'MAIDEN'):''].filter(Boolean).join(' · ')})
]:[h('b',null,{text:'DID NOT BOWL'}),h('span',null,{text:'The captain forgot you exist. Bold tactic.'})])]));
}
var dr=pickNum(rep,['drops'],0),kp=rep.keeping&&typeof rep.keeping==='object'?rep.keeping:null;
if(kp){

var kst=pickNum(kp,['stumpings'],0),kms=pickNum(kp,['missed'],0),kby=pickNum(kp,['byes'],0);
var kbits=[ct?ct+' '+plural(ct,'CATCH','CATCHES'):'',kst?kst+' '+plural(kst,'STUMPING'):''].filter(Boolean);
var ksub=[dr?dr+' '+plural(dr,'DROP'):'',kms?kms+' '+plural(kms,'STUMPING')+' MISSED':'',kby+' '+plural(kby,'BYE')].filter(Boolean).join('\u00a0· ');
figs.push(h('div','pui-fig pui-fig--keep',null,[h('span','pui-fig-ic',null,icon('glove')),h('div','pui-fig-txt',null,[
h('b','num',{text:kbits.length?kbits.join('\u00a0· '):'NO CHANCES'}),
h('span','num',{text:'BEHIND THE STUMPS\u00a0· '+ksub+(kbits.length||dr||kms?'':'. A quiet day in the gloves.')})])]));
}else if(ct||dr){
var pct=Math.round(ct*100/(ct+dr));
figs.push(h('div','pui-fig',null,[h('span','pui-fig-ic',null,icon('glove')),h('div','pui-fig-txt',null,[
h('b','num',{text:[ct?ct+' '+plural(ct,'CATCH','CATCHES'):'',dr?dr+' '+plural(dr,'DROP'):''].filter(Boolean).join(' · ')}),
h('span','num',{text:dr?pct+'% HELD.':'Every chance held.'})])]));
}
if(figs.length){body.push(label('YOUR FIGURES'));body.push(h('div','pui-figs',null,figs));}

var tml=rep.timing&&typeof rep.timing==='object'&&typeof rep.timing.text==='string'&&rep.timing.text?rep.timing.text:'';
if(tml)body.push(h('div','pui-timingline',{'data-fid':'timing-line'},[h('small',null,{text:'TIMING'}),h('b','num',{text:tml})]));


var skr=rep.skipper&&typeof rep.skipper==='object'&&typeof rep.skipper.text==='string'?rep.skipper:null;
if(skr)body.push(h('div','pui-timingline pui-askline',{'data-fid':'ask-line'},[h('small',null,{text:str(skr.who)}),h('b','num',{text:str(skr.text)+' FORM UP.'})]));
var hlB=highlightsBtn('postmatch',d);
if(hlB)body.push(h('div','pui-hlrow',null,hlB));
var prB=practiseCard('postmatch',d);
if(prB)body.push(prB);
if(rep.captain&&rep.captain.captain&&rep.captain.record){
var cr=rep.captain.record;
body.push(h('div','pui-callout pui-capnote',null,[icon('armband'),h('span',null,{text:'AS CAPTAIN: P'+cr.m+' W'+cr.w+' L'+cr.l+(cr.d?' D'+cr.d:'')+(cr.t?' T'+cr.t:'')+'.'})]));
}

if(TC.ProStoriesUI&&typeof TC.ProStoriesUI.ratingsBlock==='function'){try{var rb=TC.ProStoriesUI.ratingsBlock(d,rateTop?{part:'rest'}:null);if(rb)body.push(rb);}catch(e){warn('ratings',e);}}
var rvs=rep.stories&&rep.stories.rival&&rep.stories.rival.events?rep.stories.rival.events:[];


if(rvs.length){
var topE=null,rd=rep.stories.rival.duel||null;
for(var ri=0;ri<RV_PRI.length&& !topE;ri++)rvs.forEach(function(e){if(!topE&&e.kind===RV_PRI[ri])topE=e;});
topE=topE||rvs[rvs.length-1];
var duelT=rd&&(rd.status==='won'||rd.status==='lost')&&topE.kind!=='duel_won'&&topE.kind!=='duel_lost'?marks('THE DUEL · '+(rd.status==='won'?'WON':'LOST')+' · '+rd.progress):null;
body.push(h('div','pui-callout pui-rivalnote',null,[icon('rival'),h('span',null,[h('span',null,{text:topE.text}),duelT?h('b','pui-rivalnote-duel',{text:duelT}):null])]));
}


var xp=rep.xp||{},rows=xpFold(xpRows(xp)),gained=pickNum(xp,['gained','total'],rows.reduce(function(s,r){return s+r.v;},0));
var spG=pickNum(rep,['skillPointsGained','points'],0);
var spBk=spG&&p?proFn('pointsBank',[p]):null,spIdle= !!(spBk&&spBk.idle);


if(TC.ProNowUI&&typeof TC.ProNowUI.reportBlock==='function'){try{var nowRep=TC.ProNowUI.reportBlock(p,d);if(nowRep)body.push(nowRep);}catch(eNw){warn('where we are now',eNw);}}


if(TC.ProGoalsUI&&typeof TC.ProGoalsUI.reportBlock==='function'){try{var glRep=TC.ProGoalsUI.reportBlock(p,d);if(glRep)body.push(glRep);}catch(eGl){warn('season goal',eGl);}}
var colB=body.length;


var lvUp=isNum(xp.levelAfter)&&isNum(xp.levelBefore)&&xp.levelAfter>xp.levelBefore;
var xpOn=gained>0||lvUp||spG>0;
if(xpOn)body.push(label('EXPERIENCE',h('span','pui-label-note num',{text:'+'+fmtInt(gained)+' XP'})));

var selT=null;
if(xpOn){try{selT=selNote(p,pickNum(rep,['ovrBefore'],null),pickNum(rep,['ovr'],null),lvUp);}catch(eSn){selT=null;}}
var xpBox= !xpOn?null:h('div','pui-xp',null,[
rows.length?h('ul','pui-xp-list num',null,rows.map(function(r){

var lab=r.parts?h('span',null,null,r.parts.reduce(function(a,t,i){if(i)a.push(h('i',null,{text:', '}));a.push(h('i',null,{text:t}));return a;},[])):h('span',null,{text:r.t});
return h('li',(isNum(r.pct)?'is-share':r.v<0?'is-down':'')+(r.why?' pui-xp-fold':'')||null,[lab,h('b',null,{text:isNum(r.pct)?r.pct+'% XP':(r.v>=0?'+':'')+fmtInt(r.v)}),
r.why?h('small','pui-xp-why',{'data-fid':'xp-why',text:r.why}):null]);
})):null,
isNum(xp.levelAfter)&&isNum(xp.levelBefore)&&xp.levelAfter>xp.levelBefore?h('div','pui-lvup',null,[icon('up'),h('b','num',{text:'LEVEL UP · '+xp.levelBefore+' \u2192 '+xp.levelAfter})]):null,
selT?h('p','pui-lvup-sel',{'data-fid':'lvup-sel',text:selT}):null,
isNum(xp.level)&&isNum(xp.next)?h('div','pui-xp-lv',null,[h('small','num',{text:'LEVEL '+xp.level}),meter(num(xp.cur,num(xp.xp,0))/Math.max(1,xp.next),'pui-meter--xp','Experience'),h('small','num',{text:fmtInt(num(xp.cur,num(xp.xp,0)))+' / '+fmtInt(xp.next)})]):null,

spG&&spIdle?h('div','pui-spgain is-banked',{'data-fid':'report-points-banked'},[icon('skills'),h('b','num',{text:'+'+spG+' SKILL '+plural(spG,'POINT')+' · BANKED'}),
h('small',null,{text:'ALL MAXED'})]):null,
spG&& !spIdle?h('div','pui-spgain',null,[icon('skills'),h('b','num',{text:'+'+spG+' SKILL '+plural(spG,'POINT')}),
btn('btn-secondary btn-sm pui-spgain-go','SPEND',function(){open('skills',{});},{label:'Spend skill points'})]):null
]);
if(xpBox)body.push(xpBox);

if(TC.ProEconomyUI&&typeof TC.ProEconomyUI.reportBlock==='function'){try{var payB=TC.ProEconomyUI.reportBlock(d);if(payB)body.push(payB);}catch(e){warn('money',e);}}
var fb=pickNum(rep,['formBefore'],null),fa=pickNum(rep,['formAfter'],null);
if(fa!==null){
var delta=fb===null?0:Math.round(fa-fb);
var fm=formMeter(fa);
if(fb!==null){var tr=fm.querySelector('.pui-form-track');if(tr)tr.insertBefore(h('span','pui-form-ghost',{style:{left:clamp(fb,0,100)+'%'}}),tr.firstChild);}
body.push(label('FORM',h('span','pui-delta num pui-delta--'+(delta>0?'up':delta<0?'down':'flat'),null,[icon(delta>0?'up':delta<0?'down':'steady'),(delta>0?'+':'')+delta])));
body.push(fm);
}
var ww=wagonOf(d,'pui-wagon');
if(ww)body.push(ww);
var ms=arr(rep.milestones);
if(ms.length){
body.push(label('MILESTONES'));
body.push(h('div','pui-mschips',null,ms.map(function(m){return h('span','pui-mschip',null,[icon('medal'),h('span',null,{text:typeof m==='string'?m:str(m.text||m.title)})]);})));


var SUs=TC.ProStoriesUI;
if(SUs&&typeof SUs.share==='function')body.push(btn('btn-secondary btn-block pui-ms-share',[icon('share'),h('span',null,{text:'SHARE IT'})],function(){
SUs.share(milestoneShare(p,ms,yb,yw,res));
},{fid:'ms-share',label:'Share the milestone'}));
}


var news=arr(rep.news).filter(function(n){return!(tro&&n&&n.tag==='champion');});
if(news.length){body.push(label('NEWS'));body.push(h('ul','pui-newslist',null,news.map(newsItem)));}

if(TC.ProFeed&&WUI&&typeof WUI.feedReacts==='function'&&p){
try{var fr=WUI.feedReacts(TC.ProFeed.forMatch(p));if(fr)body.push(fr);}catch(e){warn('feed',e);}
}





body=[h('div','pls-col pls-col--a',null,body.slice(0,colB)),h('div','pls-col pls-col--b',null,body.slice(colB))];
var nm=d.nextMatch&&typeof d.nextMatch==='object'?d.nextMatch:null,nextOn= !!(nm&&hasHandler('onNextMatch'));
var go=btn(nextOn?'btn-secondary':'btn-primary',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){act('onContinue',['postmatch'],function(){open('hub',{});});},{fid:'continue'});
var nextSub=nm?(nm.opponent?'V '+upper(nm.opponent):upper(nm.title||'')):'';
var nextB=nextOn?btn('btn-primary btn-2l rs-next',[h('span','btn-2l-t',null,[h('span',null,{text:'NEXT MATCH'}),nextSub?h('small',null,{text:nextSub}):null]),
icon('play','btn-play-ic')],function(){act('onNextMatch',[nm],function(){});},{fid:'next',label:'Next match'+(nm.opponent?' against '+nm.opponent:'')}):null;
(nextB||go).setAttribute('data-primary','');
var scB=sc?btn('btn-secondary'+(nextOn?' rs-menu is-iconic':''),[icon('stats'),h('span',nextOn?'rs-menu-t':null,{text:'SCORECARD'})],
function(){open('scorecard',{fm:d.fm,scorecard:sc,teams:d.teams,result:d.result});},{fid:'scorecard',label:nextOn?'Scorecard':null}):null;
return panelScreen({title:'MATCH REPORT',noBack:true,cls:'pui-panel--post panel--wide',scrollKey:'post',body:body,footCls:'panel-foot--row'+(nextOn&&scB?' has-next':''),bodyCls:'pui-post-body',
foot:[scB,go,nextB]});
};



function chipFor(e){
if(e===null||e===undefined)return null;
if(typeof e==='string'||typeof e==='number')return String(e);
if(e.chip||e.token)return String(e.chip||e.token);
var br=e.ballResult||e.result||e;
if(br.extrasType==='wide')return br.wicket||br.out===true||(br.dismissal&&br.out!==false&& !br.protectedOut)?'wdW':'wd';
if(br.extrasType==='noball')return'nb';
if(br.dismissal||br.wicket||br.out===true)return'W';
var r=pickNum(br,['runs'],0);

var by=r?0:pickNum(br,['byes'],0)||(br.extrasType==='legbye'||br.extrasType==='bye'?pickNum(br,['extras'],0):0);
if(by>0)return by+((br.byesType||br.extrasType)==='bye'?'b':'lb');
return r?String(r):'\u2022';
}
function chipEl(tok,isNew){
var t=str(tok),wdW=t==='wdW',kind=t==='W'?'wkt':t==='4'?'four':t==='6'?'six':t==='wd'||wdW?'wd':t==='nb'?'nb':t==='\u2022'||t==='0'?'dot':'run';
var byM= /^(\d+)(l?)b$/.exec(t);
var lbl=kind==='dot'?'dot ball':kind==='wkt'?'wicket':wdW?'wide, wicket':kind==='wd'?'wide':kind==='nb'?'no ball':
byM?byM[1]+(byM[2]?' leg bye':' bye')+(byM[1]==='1'?'':'s'):t+' '+(t==='1'?'run':'runs');
return h('span','chip chip--'+kind+(wdW?' chip--wdw':'')+(isNew?' is-new':''),{text:kind==='dot'?'':wdW?'wd W':t,'aria-label':lbl});
}
function commentaryOf(e){
if(!e)return'';
var c=e.commentary||e.line||e.text;
if(Array.isArray(c))c=c[0];
if(c&&typeof c==='object')c=c.text||c.line;
return str(c);
}
function scoreLine(sc){
if(!sc)return null;
if(typeof sc==='string')return{text:sc};
var balls=isNum(sc.balls)?sc.balls:sc.overs!==undefined?oversToBalls(sc.overs):null;
var need=str(sc.need);
if(!need&&isNum(sc.target)&&isNum(sc.runs)){

var left=isNum(sc.ballsLeft)?sc.ballsLeft:isNum(sc.maxBalls)&&balls!==null?sc.maxBalls-balls:null;
var cw=chaseWords({runs:sc.runs,target:sc.target,ballsLeft:left});
need=cw?cw.text:'';
}
return{team:sc.team,runs:num(sc.runs),wkts:pickNum(sc,['wickets','wkts'],0),overs:balls!==null?oversText(balls):str(sc.overs),need:need};
}
function statusOf(m){
if(m.status)return{text:str(m.status),kind:m.statusKind||(m.mode==='bowl'?'bowl':'bat')};
if(m.yourOver){
var yo=m.yourOver;
return{text:'YOUR OVER: '+num(yo.n,num(yo.over,1))+' OF '+num(yo.of,num(yo.quota,4)),kind:'bowl'};
}
var nx=m.next;
if(nx){
if(typeof nx==='string')return{text:nx,kind:'bat'};
if(nx.kind==='bowl')return{text:'NEXT: YOUR OVER'+(isNum(nx.n)?' ('+nx.n+(isNum(nx.of)?' OF '+nx.of:'')+')':'')+(isNum(nx.inBalls)?' · IN '+nx.inBalls+' '+plural(nx.inBalls,'BALL'):''),kind:'bowl'};
if(nx.kind==='strike')return{text:'NEXT: YOU\u2019RE ON STRIKE',kind:'bat'};
if(nx.kind==='done'||nx.kind==='none')return{text:str(nx.text)||'YOUR WORK IS DONE. FEET UP.',kind:'done'};
if(isNum(nx.position))return{text:'NEXT: YOU\u2019RE IN AT NO. '+nx.position,kind:'bat'};
}
return null;
}
function simBtn(id,ic,handler,held){
var t=h('span','pui-simbtn-t');


var go=id==='rest'?simRestGo:function(){call(handler);};
var b=held?holdBtn('pui-simbtn pui-simbtn--'+id,[icon(ic),t],go,{fid:'sim-'+id},
{alive:function(el){return!!el.closest('.pui-sim.is-on');}})
:btn('pui-simbtn pui-simbtn--'+id,[icon(ic),t],function(){call(handler);},{fid:'sim-'+id});
b.__t=t;
return b;
}

function noHoldsOn(){try{return!!(TC.UI&&TC.UI.fx&&typeof TC.UI.fx.noHolds==='function'&&TC.UI.fx.noHolds());}catch(e){return false;}}


function simRestGo(){
var m=S.simModel||{},p=null;
try{p=TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;}catch(e){p=null;}
if(str(m.simRestLabel)!=='SIM MY INNINGS'|| !p||(p.flags&&p.flags.simInnAsked)){call('onSimRest');return;}
var yes=btn('btn-primary',[h('span',null,{text:'YES'})],function(){
if(!p.flags||typeof p.flags!=='object')p.flags={};
p.flags.simInnAsked=1;
closeModal(true);
call('onSimRest');
},{fid:'simask-yes'});
var box=h('div','pui-simask',null,[
h('h3','pui-celebs-t',{text:'Sim your own innings?'}),
h('p','sec-note',{text:'You won\u2019t bat this time.'}),
h('div','pui-simask-btns',null,[btn('btn-secondary',[h('span',null,{text:'NO'})],function(){closeModal();},{fid:'simask-no',back:true}),yes])
]);
openModal(box,{cls:'pui-modal-card--simask',label:'Sim your own innings?'});
}
function buildSim(){
var R={};
R.score=h('div','pui-sim-score num');
R.need=h('span','pui-sim-need num');
R.modeT=h('span');
R.mode=h('span','pui-sim-mode',null,[h('i'),R.modeT]);
R.balls=h('div','pui-sim-balls',{'aria-label':'Last six balls'});
R.line=h('p','pui-sim-line',{'aria-live':'polite'});
R.statusIc=h('span','ic pui-ic',{'aria-hidden':'true'});
R.statusT=h('span','pui-sim-st');


R.poL=h('b','pui-po-v');
R.po=btn('pui-po-chip',[h('span','pui-po-k',{text:'PARTNER'}),h('span','pui-po-row',null,[R.poL,h('i','pui-po-car',{'aria-hidden':'true',text:'\u203a'})])],
function(){if(R.poOpen)poClose(R);else poOpen(R);},{fid:'sim-partner'});
R.po.hidden=true;
R.po.setAttribute('aria-expanded','false');
R.poHint=h('span','pui-po-hint');
R.poHint.hidden=true;

R.after=h('p','pui-sim-after',{'aria-live':'polite'});
R.after.hidden=true;
R.status=h('div','pui-sim-status',null,[R.statusIc,R.statusT,R.po,R.poHint,R.after]);
R.watch=simBtn('watch','eye','onWatch');


R.watchTag=h('i','pui-simbtn-tag',{'aria-hidden':'true',text:'SPEED'});
R.watch.insertBefore(R.watchTag,R.watch.firstChild);
R.skip=simBtn('skip','skip','onSkip');
R.rest=simBtn('rest','sim','onSimRest',true);

R.restS=h('small','pui-simbtn-s');
R.restS.hidden=true;
R.rest.insertBefore(R.restS,R.rest.__t.nextSibling);
R.session=simBtn('session','skip','onSkipSession',true);
R.stumps=simBtn('stumps','skip','onSkipStumps',true);
R.session.hidden=true;R.stumps.hidden=true;
R.btns=h('div','pui-sim-btns',null,[R.watch,R.skip,R.session,R.stumps,R.rest]);
R.poRow=h('div','pui-sim-btns pui-sim-po',{role:'group','aria-label':'Orders for your partner'});
R.poRow.hidden=true;
var el=h('section','pui-sim',{role:'region','aria-label':'Simulated play'},[
h('div','pui-sim-top',null,[R.score,R.need,R.mode]),
h('div','pui-sim-mid',null,[R.balls,R.line]),
R.status,
R.btns,
R.poRow
]);


try{

if(typeof ResizeObserver==='function')new ResizeObserver(function(){raf(function(){
var hgt=el.getBoundingClientRect().height;
if(hgt>0)document.documentElement.style.setProperty('--pui-sim-h',Math.ceil(hgt)+'px');
});}).observe(el);
}catch(e){}
el.__r=R;
return el;
}








function simTicker(model){
if(!S.inited)PUI.init();
if(Array.isArray(model))model={events:model,__merge:true};
if(!model){
S.simModel=null;S.simBalls=[];
if(S.simLine){clearTimeout(S.simLine.timer);S.simLine=null;}
if(S.sim)poClose(S.sim.__r);
if(S.poHint)poHintSeen();
if(S.sim){var old=S.sim;S.sim=null;old.classList.remove('is-on');later(function(){removeEl(old);},reducedMotion()?0:260);}
return;
}
var merge= !!model.__merge;
var m=merge&&S.simModel?shallow(S.simModel,model):shallow({},model);
delete m.__merge;
var events=Array.isArray(model.events)?model.events:[];
if(Array.isArray(model.balls))S.simBalls=model.balls.map(chipFor).filter(Boolean);
else if(events.length)S.simBalls=arr(S.simBalls).concat(events.map(chipFor).filter(Boolean));
S.simBalls=arr(S.simBalls).slice(-6);
var said='',keep= !!model.lineKeep,now=false;
for(var ei=events.length-1;ei>=0&& !said;ei--){
said=commentaryOf(events[ei]);
if(!said||str(model.line))continue;


var tk=chipFor(events[ei]);
now=tk==='W';
keep= !!events[ei].story||now||tk==='4'||tk==='6';
}
m.line=str(model.line)||said||str(S.simModel&&S.simModel.line);
delete m.lineKeep;
S.simModel=m;

var el=S.sim;
if(!el){el=S.sim=buildSim();S.over.appendChild(el);}
var R=el.__r,sc=scoreLine(m.score),st=statusOf(m),can=m.can||{};



var tm=sc&&sc.team?sc.team:null;
var scKey=sc?[sc.text||'',tm?[tm.id,tm.short,tm.name,tm.code,tm.ref,tm.level,teamNation(tm),isASide(tm)].join('/')+(tm.kit?JSON.stringify(tm.kit):''):'',sc.runs,sc.wkts,sc.overs||''].join('|'):'';
if(R.score.__k!==scKey){
R.score.__k=scKey;
R.score.innerHTML='';

if(sc)append(R.score,sc.text?h('b',null,{text:sc.text}):[sc.team?crest(sc.team,'pui-sim-badge'):null,
sc.team&& !teamNation(sc.team)&&teamShort(sc.team)?h('small','pui-sim-code',{text:upper(teamShort(sc.team))}):null,
h('b',null,{text:sc.runs+'/'+sc.wkts}),sc.overs?h('small',null,{text:'('+sc.overs+')'}):null]);
}

var tl=m.test?testLine(m.test,{runs:sc?sc.runs:0,target:m.score&&typeof m.score==='object'?m.score.target:null}):null;
if(tl){
var tk=tl.full+'|'+tl.short;
if(R.need.__tl!==tk){R.need.__tl=tk;R.need.textContent='';append(R.need,[h('span','tl-full',{text:tl.full}),h('span','tl-short',{text:tl.short})]);}
}else{
R.need.__tl=null;
setText(R.need,m.test&&m.test.label?str(m.test.label):sc&&sc.need?sc.need:m.innings?(m.innings===2?'2ND INNINGS':'1ST INNINGS'):'');
}
toggle(R.mode,'is-watch',!!m.watching);
setText(R.modeT,m.watching?'WATCHING':'SIMULATING');
R.balls.innerHTML='';
var chips=S.simBalls.map(function(t,i){return chipEl(t,events.length>0&&i===S.simBalls.length-1);});
while(chips.length<6)chips.unshift(h('span','chip chip--empty',{'aria-hidden':'true'}));
append(R.balls,chips);


var fresh= !m.score||typeof m.score!=='object'|| !(num(m.score.balls)>0);
simLine(R,m.line||(fresh?'First ball coming up.':''),keep,now);
R.status.hidden= !st;
if(st){
R.status.className='pui-sim-status pui-sim-status--'+st.kind;
R.statusIc.innerHTML=I[st.kind==='bowl'?'ball':st.kind==='done'?'check':'bat'];
setText(R.statusT,upper(st.text));
}
poPaint(R,st?m.partner||null:null);
R.watch.hidden=can.watch===false;
toggle(R.watch,'is-on',!!m.watching);
R.watch.setAttribute('aria-pressed',m.watching?'true':'false');
setText(R.watch.__t,m.watching?'WATCHING'+(m.speed?' '+m.speed+'×':''):'WATCH');
toggle(R.watch,'has-speed',!!(m.watching&&m.speed));
R.watch.setAttribute('aria-label',m.watching&&m.speed?'Speed: watching at '+m.speed+'×. Tap for '+(m.speed>1?'1×':'faster'):'Watch');
R.skip.hidden=can.skip===false;
setText(R.skip.__t,m.skipLabel||(st&&st.kind==='bowl'?'SKIP TO MY OVER':'SKIP TO MY TURN'));
R.rest.hidden=can.simRest===false;
setText(R.rest.__t,m.simRestLabel||'SIM REST');
setText(R.restS,str(m.restSkips));
R.restS.hidden= !m.restSkips;
toggle(R.rest,'has-skips',!!m.restSkips);



var go= !!(m.restGo&& !R.rest.hidden),aft=go&&st?str(m.after):'';
if(aft&&noHoldsOn())aft=aft.replace(/Hold SIM /,'Tap SIM ');
toggle(el,'is-go',go);
toggle(R.rest,'is-go',go);
setText(R.after,aft);
R.after.hidden= !aft;
toggle(R.status,'has-after',!!aft);
R.session.hidden= !can.session;
R.stumps.hidden= !can.stumps;
setText(R.session.__t,m.sessionLabel||'SIM TO THE NEXT SESSION');
setText(R.stumps.__t,m.stumpsLabel||'TO STUMPS');
toggle(el,'is-test',!!(can.session||can.stumps));
raf(function(){if(S.sim===el)el.classList.add('is-on');});
}




function poPaint(R,pm){
R.poM=pm;
R.po.hidden= !pm;
toggle(R.status,'has-po',!!pm);
if(!pm){poClose(R);R.poHint.hidden=true;return;}
if(R.po.__k!==pm.id+'|'+pm.name){
R.po.__k=pm.id+'|'+pm.name;
setText(R.poL,pm.label);
R.po.setAttribute('aria-label','Partner '+str(pm.name)+': '+pm.label+'. Change the orders');
}
var ck=arr(pm.choices).map(function(c){return c.id+':'+c.line;}).join('|')+'#'+pm.id;
if(R.poRow.__k!==ck){
R.poRow.__k=ck;
R.poRow.innerHTML='';
append(R.poRow,arr(pm.choices).map(function(c){
var b=btn('pui-simbtn pui-po-b'+(c.id===pm.id?' is-on':''),[h('b',null,{text:c.label}),h('small',null,{text:c.sub})],
function(){poPick(R,c.id);},{fid:'po-'+c.id,label:c.label+'. '+c.line});
b.setAttribute('aria-pressed',c.id===pm.id?'true':'false');
return b;
}));
}
var p=poPlayer();
S.poHint= !!(p&&(!p.flags|| !p.flags.poHint));
poHintPaint(R);
}
function poPlayer(){try{return TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;}catch(e){return null;}}

function poHintSeen(){
var p=poPlayer();
S.poHint=false;
if(!p)return;
if(!p.flags||typeof p.flags!=='object')p.flags={};
p.flags.poHint=1;
}

function poHintPaint(R){
var pm=R.poM,cur=pm?arr(pm.choices).filter(function(c){return c.id===pm.id;})[0]:null;
var t= !pm?'':R.poOpen?(cur?upper(pm.name)+': '+cur.line:''):S.poHint?'New: tap PARTNER to tell '+upper(pm.name)+' how to bat.':'';
setText(R.poHint,t);
R.poHint.hidden= !t;


if(t&&S.poHint&& !R.poOpen&& !R.poHintT){
R.poHintT=later(function(){
R.poHintT=0;
if(S.poHint)poHintSeen();
var cur=S.sim&&S.sim.__r;
poHintPaint(R);
if(cur&&cur!==R)poHintPaint(cur);
},PO_HINT_MS);
}
}
var PO_HINT_MS=6000;
function poOpen(R){
if(!R.poM||R.poOpen)return;
R.poOpen=true;
if(S.poHint)poHintSeen();
R.btns.hidden=true;R.poRow.hidden=false;
toggle(R.po,'is-open',true);
R.po.setAttribute('aria-expanded','true');
poHintPaint(R);
clearTimeout(R.poT);
R.poT=later(function(){poClose(R);},5000);
R.poOut=function(ev){var t=ev&&ev.target;if(t&&t.nodeType&&(R.poRow.contains(t)||R.po.contains(t)))return;poClose(R);};
document.addEventListener('pointerdown',R.poOut,true);
}
function poClose(R){
if(!R|| !R.poOpen)return;
R.poOpen=false;
clearTimeout(R.poT);
if(R.poOut){document.removeEventListener('pointerdown',R.poOut,true);R.poOut=null;}
R.btns.hidden=false;R.poRow.hidden=true;
toggle(R.po,'is-open',false);
R.po.setAttribute('aria-expanded','false');
poHintPaint(R);
}
function poPick(R,id){
var r=call('onPartnerOrder',id);
poClose(R);
if(!r)return;
if(r.chip!==undefined){if(S.simModel)S.simModel.partner=r.chip;poPaint(R,r.chip);}
if(r.changed&&r.line)simLine(R,r.line,true,true);
}





function simLine(R,t,keep,now){
var L=S.simLine&&S.simLine.R===R?S.simLine:(S.simLine={R:R,text:'',at:0,next:null,timer:0});
t=str(t);
if(t===L.text&& !L.next)return;
if(now&&t!==L.text){
var waited=L.next&&L.nextKeep?L.next:null;
clearTimeout(L.timer);
L.next=null;L.nextKeep=false;L.text=t;L.at=Date.now();
setText(R.line,t);
if(waited&&waited!==t)simLine(R,waited,true);
return;
}
if(!keep&&L.next&&L.nextKeep)return;
var w=L.text?L.text.split(/\s+/).filter(Boolean).length:0,left=L.text?clamp(1000+300*w,2200,4600)-(Date.now()-L.at):0;
clearTimeout(L.timer);
if(left>120&&t!==L.text){
L.next=t;L.nextKeep= !!keep;
L.timer=later(function(){if(S.simLine!==L|| !L.next)return;var nx=L.next;L.next=null;L.nextKeep=false;L.text=nx;L.at=Date.now();setText(R.line,nx);},left);
return;
}
L.next=null;L.nextKeep=false;L.text=t;L.at=Date.now();
setText(R.line,t);
}
function shallow(a,b){var o={},k;for(k in a)if(hasOwn.call(a,k))o[k]=a[k];for(k in b)if(hasOwn.call(b,k)&&b[k]!==undefined)o[k]=b[k];return o;}




function matchBar(model){
if(!S.inited)PUI.init();
var core=TC.UI&&typeof TC.UI.setHudContext==='function'?TC.UI:null;
if(core){
S.barModel=model||null;
if(S.bar){var gone=S.bar;S.bar=null;removeEl(gone);}
if(!model){core.setHudContext(null);return;}
var yb=model.you?batState(model.you):null,yw=model.bowling?bowlLine(model.bowling):null;
var you=yb?'YOU '+yb.runs+(yb.notOut?'*':'')+'('+yb.balls+')'
:yw&&yw.balls?'SPELL '+yw.wkts+'/'+yw.runs+' ('+oversText(yw.balls)+')'
:model.fieldAt?(keepsWicket(model.fieldAt)?'YOU KEEP WICKET':'YOU AT '+fieldSpot(model.fieldAt)):'';
var cap=[levelMeta(model.level||'club').name,compName(model.competition),stageText(model.stage)].filter(Boolean).join(' · ');

core.setHudContext({text:model.note?upper(model.note):'',you:you,caption:cap,kind:yb?'bat':yw&&yw.balls?'bowl':you?'field':'',
hurt:model.hurt||'',
duel:model.duel||null});
return;
}
if(!model){
S.barModel=null;
if(S.bar){var old=S.bar;S.bar=null;old.classList.remove('is-on');later(function(){removeEl(old);},reducedMotion()?0:260);}
return;
}
S.barModel=model;
var el=S.bar;
if(!el){el=S.bar=h('div','pui-mbar',{role:'status'});S.over.appendChild(el);}
el.innerHTML='';
var caption=[compName(model.competition),stageText(model.stage)].filter(Boolean).join(' · ');
var you=model.you?batState(model.you):null,bw=model.bowling?bowlLine(model.bowling):null;
append(el,[
lowerThird(model.level||'club',caption||'PRO CAREER','pui-mbar-lt'),
you?h('span','pui-mbar-you num',null,[h('small',null,{text:'YOU '}),h('b',null,{text:you.runs+(you.notOut?'*':'')}),h('small',null,{text:' ('+you.balls+')'})]):null,
bw&&bw.balls?h('span','pui-mbar-you num',null,[h('small',null,{text:'SPELL '}),h('b',null,{text:bw.wkts+'/'+bw.runs}),h('small',null,{text:' ('+oversText(bw.balls)+')'})]):null,
!you&& !(bw&&bw.balls)&&model.fieldAt?h('span','pui-mbar-you',null,keepsWicket(model.fieldAt)?[h('small',null,{text:'YOU '}),h('b',null,{text:'KEEP WICKET'})]
:[h('small',null,{text:'YOU AT '}),h('b',null,{text:upper(fieldSpot(model.fieldAt))})]):null,
model.note?h('span','pui-mbar-note',{text:upper(model.note)}):null,
isNum(model.form)?h('span','pui-mbar-form pui-form--'+formIcon(model.form),{title:'Form '+Math.round(model.form)},icon(formIcon(model.form))):null
]);
placeBar();
raf(function(){if(S.bar===el)el.classList.add('is-on');});
}

function fieldSpot(line){return str(line).split(' · ')[0];}

function keepsWicket(line){return/^keeping wicket/i.test(str(line));}
function placeBar(){
if(!S.bar)return;
var hud=document.querySelector('.tc-hud');
var top=null;
if(hud&& !hud.classList.contains('is-hidden')){
var r=hud.getBoundingClientRect(),lr=S.layer.getBoundingClientRect();
if(r.height>0)top=Math.round(r.bottom-lr.top+6);
}
S.bar.style.top=top!==null?top+'px':'';
}































var TOAST_MIN=2200,STAGE_GAP=420,TOAST_FRESH=300,HUB_CAP=1,TAP_CALM=900,AD_BEAT=1500;
var ST={q:[],cur:null,t:0,lastEnd:0,shown:0,waited:{}};
function capped(it){return!!it&&it.screen==='hub'&&it.kind!=='call';}
function critical(it){return!!it&&(it.prio===0||it.critical===true);}
function prioOf(it){return critical(it)? -99+(typeof it.prio==='number'&&isFinite(it.prio)?it.prio:0):(typeof it.prio==='number'&&isFinite(it.prio)?it.prio:3)-2*(ST.waited[it.id]|0);}

function stageDefer(){
var keep=[],out=[];
ST.q.forEach(function(it){(capped(it)&& !critical(it)?out:keep).push(it);});
ST.q=keep;
out.forEach(function(it){
if(it.id)ST.waited[it.id]=(ST.waited[it.id]|0)+1;
var fn=typeof it.defer==='function'?it.defer:it.drop;
if(typeof fn==='function'){try{fn();}catch(e){warn('stage defer',e);}}
});
return out.length;
}

function calmLeft(now){
var left=S.tapAt?TAP_CALM-(now-S.tapAt):0;
try{
var A=TC.PostAd,D=TC.Drinks;
if((A&&typeof A.isOpen==='function'&&A.isOpen())||(D&&typeof D.isOpen==='function'&&D.isOpen()))left=Math.max(left,250);
var ca=A&&typeof A.closedAt==='function'?A.closedAt():0;
if(ca)left=Math.max(left,AD_BEAT-(now-ca));
}catch(e){}
return left;
}


function stageBest(){
var bi=0,bp=prioOf(ST.q[0]),from=ST.q[0].from;
for(var i=1;i<ST.q.length&&capped(ST.q[i]);i++){
var pr=prioOf(ST.q[i]);
if(pr<bp){bp=pr;bi=i;}
}
if(!bi)return;
for(var j=0;j<=bi;j++)from=Math.max(from,ST.q[j].from);
var it=ST.q.splice(bi,1)[0];
it.from=from;
ST.q.unshift(it);
}
function toast(t){
if(!S.inited)PUI.init();
if(!t)return;
if(typeof t==='string')t={text:t};





t={title:t.title,text:t.text,kind:t.kind,icon:t.icon,ms:t.ms,at:Date.now(),screen:t.screen||(t.kind==='award'?'hub':null),nav:S.shown|0};
t.key=upper(t.title)+'|'+str(t.text);

if(S.toastCur&& !S.toastCur.gone&&S.toastCur.key===t.key)return;
for(var i=0;i<S.toastQ.length;i++)if(S.toastQ[i].key===t.key)return;
S.toastQ.push(t);
if(S.toastQ.length>4)S.toastQ.splice(0,S.toastQ.length-4);
if(!S.toastCur)nextToast();
}

function otherToastUp(){
try{
if(TC.UI&&typeof TC.UI.toastBusy==='function'&&TC.UI.toastBusy())return true;
if(TC.CareerUI&&typeof TC.CareerUI.toastBusy==='function'&&TC.CareerUI.toastBusy())return true;
if(TC.ModesUI&&typeof TC.ModesUI.toastBusy==='function'&&TC.ModesUI.toastBusy())return true;
}catch(e){}
return false;
}


function momentUp(){
try{
var SU=TC.ProStoriesUI,FU=TC.ProFormUI;
if(SU&&(typeof SU.busy==='function'?SU.busy():typeof SU.isPlaying==='function'&&SU.isPlaying()))return true;
if(TC.TrophyStage&&TC.TrophyStage.busy())return true;
return!!(FU&&(typeof FU.busy==='function'?FU.busy():typeof FU.isPlaying==='function'&&FU.isPlaying()));
}catch(e){return false;}
}

function storeUp(){
try{return!!(TC.StoreUI&&typeof TC.StoreUI.isOpen==='function'&&TC.StoreUI.isOpen());}catch(e){return false;}
}



function postTopUp(){
if(S.screen!=='postmatch'|| !S.screenEl)return false;
var b=S.screenEl.querySelector('.pui-post-body');
return!!(b&&b.offsetHeight&&b.scrollTop<60);
}
function nextToast(){

var t=null,qi=0;
for(;qi<S.toastQ.length;qi++)if(!S.toastQ[qi].screen||(S.toastQ[qi].screen===S.screen&&S.toastQ[qi].nav!==(S.shown|0))){t=S.toastQ[qi];break;}
if(!t){S.toastCur=null;return;}
S.toastQ.splice(qi,1);
S.toastCur=t;
var go=function(){
if(S.toastCur!==t||t.gone)return;
if(t.screen&&S.screen!==t.screen){S.toastQ.unshift(t);S.toastCur=null;nextToast();return;}

if(otherToastUp()||ST.cur||(ST.q.length&& !S.modal)||momentUp()){later(go,180);return;}
if(postTopUp()){later(go,250);return;}
if(hubCardRoom()==='none'){later(go,250);return;}
showToast(t);
};
go();
}
function showToast(t){
var kind=t.kind||(t.title?'news':'info');
var el=h('div','pui-toast pui-toast--'+kind,{role:'status'},[
h('span','pui-toast-ic',null,icon(t.icon||(kind==='info'?'info':NEWS_KIND[kind]?NEWS_KIND[kind].icon:'star'))),
h('div','pui-toast-txt',null,[t.title?h('b',null,{text:upper(t.title)}):null,t.text?h('span',null,{text:str(t.text)}):null])
]);
S.toasts.appendChild(el);
placeToasts();
t.el=el;
t.shownAt=Date.now();
raf(function(){if(!t.gone)el.classList.add('is-in');});
var ms=num(t.ms,2600+Math.min(1800,str(t.text).length*18));
t.timer=later(function(){dismissToast(t);},ms);
}

function dismissToast(t,quick){
if(!t||t.gone)return;
t.gone=true;
clearTimeout(t.timer);
var el=t.el;
if(el){el.classList.remove('is-in');el.classList.add('is-out');}
later(function(){
removeEl(el);
if(S.toastCur===t)nextToast();
},!el||reducedMotion()?0:quick?170:260);
}


function hubCardRoom(){
if(S.screen!=='hub'|| !S.screenEl)return null;
var mc=S.modal&&S.modal.isConnected?S.modal.querySelector('.pui-modal-card'):null;
if(!mc|| !mc.offsetWidth)return null;
var r=mc.getBoundingClientRect(),bar=S.screenEl.querySelector('.pui-bar'),br=bar?bar.getBoundingClientRect():null;
var vh=window.innerHeight||document.documentElement.clientHeight||0,need=(S.toasts&&S.toasts.offsetHeight>20?S.toasts.offsetHeight:64)+6;
var sab=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab'))||0;
if(r.top-((br&&br.bottom>0?br.bottom:0)+8)>=need)return'top';
if(vh&&vh-Math.max(sab,10)-12-r.bottom>=need)return'foot';
return'none';
}



function placeToasts(){
var box=S.toasts;
if(!box)return;
if(S.screen==='hub'&&S.screenEl){
box.setAttribute('data-slot','hubfoot');
box.style.top='';box.style.bottom='';box.style.left='';box.style.width='';


var nf=S.screenEl.querySelector('.pui-next-foot'),vh=window.innerHeight||document.documentElement.clientHeight||0;


var mc=S.modal&&S.modal.isConnected?S.modal.querySelector('.pui-modal-card'):null;
if(mc&&mc.offsetWidth){



if(hubCardRoom()==='foot')return;
var bar0=S.screenEl.querySelector('.pui-bar'),b0=bar0?bar0.getBoundingClientRect():null;
box.removeAttribute('data-slot');
if(b0&&b0.bottom>0)box.style.top=Math.round(b0.bottom+8)+'px';
return;
}
if(nf&&nf.offsetWidth&&vh){
var fr=nf.getBoundingClientRect(),sab=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab'))||0;

if(fr.top<vh&&fr.bottom>vh-Math.max(sab,10)-12-(box.offsetHeight||64)-4){
var bar=S.screenEl.querySelector('.pui-bar'),br=bar?bar.getBoundingClientRect():null;
box.removeAttribute('data-slot');
if(br&&br.bottom>0)box.style.top=Math.round(br.bottom+8)+'px';
}
}
return;
}
if(TC.UI&&typeof TC.UI.placeToastBox==='function'){try{TC.UI.placeToastBox(box);underTitle(box);fullOutOfHead(box);return;}catch(e){}}
box.removeAttribute('data-slot');
}



function fullOutOfHead(box){
var tl=box.lastElementChild,sp=tl?tl.querySelector('.pui-toast-txt span'):null;
if(!sp||box.getAttribute('data-slot')!=='head'|| !(sp.scrollHeight>sp.clientHeight+1))return;
box.setAttribute('data-slot','default');
box.style.top='';box.style.bottom='';box.style.left='';box.style.width='';
}



function underTitle(box){
if(!box||box.getAttribute('data-slot')!=='head'|| !S.screenEl)return;
var t=S.screenEl.querySelector('.panel-head .panel-title');
if(!t|| !t.firstChild||typeof document.createRange!=='function')return;
var rg=document.createRange();
rg.selectNodeContents(t);
var tr=rg.getBoundingClientRect(),br=box.getBoundingClientRect();
if(!(tr.width>0)||br.left>=tr.right+6)return;
var head=S.screenEl.querySelector('.panel-head'),hr=head?head.getBoundingClientRect():null;
var par=box.offsetParent?box.offsetParent.getBoundingClientRect():{top:0};
if(!hr)return;
box.setAttribute('data-slot','under');
box.style.top=Math.round(hr.bottom-par.top+6)+'px';
box.style.left='';box.style.width='';box.style.bottom='';
}

function staleToasts(){
var now=Date.now();
S.toastQ=S.toastQ.filter(function(t){return t.screen||now-t.at<=TOAST_FRESH;});
var c=S.toastCur;
if(c&& !c.gone&&c.screen&&S.screen!==c.screen){

if(c.el)dismissToast(c,true);
else{S.toastQ.unshift(c);S.toastCur=null;nextToast();}
}
else if(c&& !c.gone&& !c.screen&&now-c.at>TOAST_FRESH)dismissToast(c,true);
else if(c&&c.el&& !c.gone)placeToasts();
else if(!c&&S.toastQ.length)nextToast();
}


function stagePush(item){
if(!S.inited)PUI.init();
if(!item||typeof item.run!=='function')return false;
item.from=Date.now()+Math.max(0,num(item.wait,0));
ST.q.push(item);
stagePump();
return true;
}
function stageLater(ms){clearTimeout(ST.t);ST.t=later(stagePump,Math.max(40,ms));}
function stagePump(){
clearTimeout(ST.t);ST.t=0;
if(ST.cur|| !ST.q.length)return;
var item=ST.q[0],now=Date.now();

if(item.screen&&S.screen!==item.screen){
ST.q.shift();
if(typeof item.drop==='function'){try{item.drop();}catch(e){warn('stage drop',e);}}
stagePump();
return;
}


if(capped(item)){
if(ST.shown>=HUB_CAP&&stageDefer()){stagePump();return;}
stageBest();
item=ST.q[0];
}
if(now<item.from){stageLater(item.from-now);return;}

if(capped(item)){var cl=calmLeft(now);if(cl>0){stageLater(cl);return;}}


if(S.modal||LookEd.on||momentUp()||storeUp()){stageLater(250);return;}

var c=S.toastCur;
if(c&&c.el&& !c.gone){
var left=TOAST_MIN-(now-c.shownAt);
if(left>0){stageLater(left);return;}
dismissToast(c,true);
stageLater(STAGE_GAP);
return;
}
if(otherToastUp()){stageLater(200);return;}
if(now-ST.lastEnd<STAGE_GAP){stageLater(STAGE_GAP-(now-ST.lastEnd));return;}
ST.q.shift();
ST.cur=item;
var finished=false;
var done=function(){
if(finished)return;
finished=true;
if(ST.cur===item)ST.cur=null;
ST.lastEnd=Date.now();
stageLater(STAGE_GAP);
};
try{item.run(done);}catch(e){warn('stage '+(item.id||item.kind||''),e);done();}

if(capped(item)){
if(item.id)delete ST.waited[item.id];
if(!finished)ST.shown++;
}
}

function stageVisit(){ST.shown=0;}

function stageClear(){
var cur=ST.cur,q=ST.q;
ST.q=[];
clearTimeout(ST.t);ST.t=0;
q.forEach(function(it){if(typeof it.drop==='function'){try{it.drop();}catch(e){warn('stage drop',e);}}});
if(cur){
ST.cur=null;
if(typeof cur.cancel==='function'){try{cur.cancel();}catch(e){warn('stage cancel',e);}}
}
}

function stageSkip(){
var cur=ST.cur;
if(!cur||typeof cur.skip!=='function')return false;
try{return cur.skip()!==false;}catch(e){warn('stage skip',e);return false;}
}




PUI.define=function(name,builder,labelText,root){
if(typeof builder!=='function')return false;
BUILDERS[name]=builder;
if(labelText)LABELS[name]=labelText;
if(root)ROOT_SCREENS[name]=1;
return true;
};
PUI.has=function(name){return typeof BUILDERS[name]==='function';};
PUI.kit={
badgeText:badgeText,
h:h,append:append,setText:setText,toggle:toggle,removeEl:removeEl,onGone:onGone,dispose:dispose,icon:icon,ICONS:I,svg:svg,btn:btn,tap:tap,confirmBtn:confirmBtn,
iconBtn:iconBtn,label:label,segmented:segmented,chipRow:chipRow,meter:meter,teamBadge:teamBadge,flag:flag,crest:crest,sideFlag:sideFlag,
chipGroups:chipGroups,pickerRow:pickerRow,
markChips:markChips,
lazyList:lazyList,
arm:armCard,arming:arming,unasked:function(){return unasked();},ARM_MS:ARM_MS,
levelChip:levelChip,lowerThird:lowerThird,ovrRing:ovrRing,formMeter:formMeter,portraitImg:portraitImg,lazyPortrait:lazyPortrait,
statTile:statTile,empty:empty,table:table,topBar:topBar,panelScreen:panelScreen,pill:pill,openModal:openModal,closeModal:closeModal,
act:act,call:call,hasHandler:hasHandler,open:open,refresh:refresh,goBack:goBack,toast:toast,sfx:sfx,later:later,raf:raf,
reducedMotion:reducedMotion,esc:esc,upper:upper,str:str,num:num,isNum:isNum,arr:arr,clamp:clamp,fmtInt:fmtInt,fmtDec:fmtDec,
plural:plural,ordinal:ordinal,batSlot:batSlot,nationOf:nationOf,kitOf:kitOf,playerName:playerName,surname:surname,roleMeta:roleMeta,styleMeta:styleMeta,
shortName:shortName,nameText:nameText,nameEl:nameEl,fitName:fitName,profName:profName,marks:marks,
teamRankList:teamRankList,
levelMeta:levelMeta,teamName:teamName,teamShort:teamShort,newsItem:newsItem,worldWords:worldWords,nameBtn:function(row,d,kids,cls){return nameBtn(row,d,kids,cls);},
player:function(d){return player(d);},state:function(){return S;},ovrOf:ovrOf,formOf:formOf,hashStr:hashStr,flatRatings:flatRatings,
RATINGS:RATINGS,ROLES:ROLES,
bigScreen:bigScreen,scorecardBody:scorecardBody,
progressLine:progressLine,
lookOf:lookOf,
DIFF_ITEMS:DIFF_ITEMS,DIFF_NOTE:DIFF_NOTE
};
PUI.show=show;
PUI.hide=hide;
PUI.back=back;



PUI.replace=function(name,data){
var keep=S.stack.slice();
while(keep.length&&keep[keep.length-1].name===name)keep.pop();
open(name,data);
S.stack=keep;
};
PUI.current=function(){return S.screen;};
PUI.isOpen=function(){return S.screen!=='none';};
PUI.update=function(p){if(p)S.player=p;refresh();};
PUI.setPlayer=function(p){S.player=p||null;};
PUI.getPlayer=function(){return S.player;};
PUI.simTicker=simTicker;


PUI.setOverlayHidden=function(hidden){if(!S.inited)PUI.init();toggle(S.layer,'is-overlay-hidden',!!hidden);};

PUI.keepScroll=keepScroll;
PUI.matchBar=matchBar;
PUI.toast=toast;

PUI.toastBusy=function(){return!!(S.toasts&&S.toasts.querySelector('.pui-toast:not(.is-out)'));};


PUI.toastsMoved=function(){var c=S.toastCur;if(c&&c.el&& !c.gone)placeToasts();};


PUI.stage={
push:stagePush,
clear:stageClear,
skip:stageSkip,
busy:function(){return!!(ST.cur||ST.q.length);},
playing:function(){return ST.cur?(ST.cur.kind||'moment'):null;},
size:function(){return ST.q.length+(ST.cur?1:0);},

visit:stageVisit,
shownThisVisit:function(){return ST.shown;},
CAP:HUB_CAP,

TAP_CALM:TAP_CALM,AD_BEAT:AD_BEAT,critical:critical
};

PUI.msgs=MSG;

PUI.dropToasts=function(){
S.toastQ=[];
var c=S.toastCur;
if(c)dismissToast(c,true);
if(S.toasts)[].slice.call(S.toasts.querySelectorAll('.pui-toast:not(.is-out)')).forEach(function(el){el.classList.remove('is-in');el.classList.add('is-out');later(function(){removeEl(el);},200);});
};
PUI.teamBadge=teamBadge;
PUI.flag=flag;
PUI.crest=crest;
PUI.rosterEditor=rosterEditor;

PUI.lookEditor=lookEditorFor;


PUI.playWords=function(dr){
dr=dr||{};
var r=roleMeta(dr.role),O=TC.Legend&&TC.Legend.ORDERS,kp=r.id==='keeper';
var st=roleStyles(r.id),sid=st.indexOf(dr.style)>=0?dr.style:st[0];
var nm=dr.arm==='L'&&LEFT_STYLE[sid]?LEFT_STYLE[sid].name:(dr.arm==='L'?'LEFT-ARM ':'RIGHT-ARM ')+styleMeta(sid).name;
var bowls=kp?'KEEPS WICKET INSTEAD':(r.id==='batter'?'PART-TIME ':'')+nm;
var ord=(r.id==='batter'||kp)&&O&&O[dr.batOrder]?upper(O[dr.batOrder].name):null;
return{role:String(r.name),bats:dr.bat==='L'?'LEFT-HANDED':'RIGHT-HANDED',bowls:bowls,order:ord};
};
PUI.lookEditable=function(){return lookEditable();};
PUI.lookEditing=function(){return!!LookEd.on;};
PUI.lookBack=lookBack;
PUI.playerCard=function(ref,data){if(!S.inited)PUI.init();openProfile(ref,data||S.data);};


PUI.profileEl=function(ref,data,o){
var m;
try{m=profileModel(ref,data||S.data);}catch(e){warn('profile',e);return null;}
return{el:profileCard(m,o),name:m.name,model:m};
};
PUI.chipFor=chipFor;
PUI.ROLES=ROLES;
PUI.STYLES=STYLES;
PUI.ROLE_STYLES=ROLE_STYLES;
PUI.RATINGS=RATINGS;

TC.ProUI=PUI;
})(window.TC=window.TC||{});
