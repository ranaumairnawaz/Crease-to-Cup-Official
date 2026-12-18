


















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.qpick.v1';

function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function storage(){try{var S=TC.Saves;return S&&typeof S.getItem==='function'?S:(root.localStorage||null);}catch(e){return null;}}
function load(){
var s=storage(),t=null,o=null;
try{t=s?s.getItem(KEY):null;}catch(e){t=null;}
if(t){try{o=JSON.parse(t);}catch(e2){o=null;}}
return isObj(o)&&isObj(o.o)?o:{v:1,o:{}};
}
function store(o){
var s=storage();
if(!s)return false;
try{
if(Object.keys(o.o).length)s.setItem(KEY,JSON.stringify({v:1,o:o.o}));else s.removeItem(KEY);
return true;
}catch(e){return false;}
}
function side(id){
var D=TC.Data;
if(!id|| !D||typeof D.hasTeam!=='function'|| !D.hasTeam(id))return null;
try{return D.getTeam(id);}catch(e){return null;}
}
function keyOf(id){return typeof id==='string'?id.toUpperCase():'';}


function valid(slots,n){
if(!Array.isArray(slots)||slots.length!==n||n<2)return false;
var seen={};
for(var i=0;i<n;i++){
var v=slots[i];
if(typeof v!=='number'||v!==Math.floor(v)||v<0||v>=n||seen[v])return false;
seen[v]=true;
}
return true;
}
function identity(slots){for(var i=0;i<slots.length;i++)if(slots[i]!==i)return false;return true;}
function swap(slots,i,j){
var s=slots.slice();
if(i<0||j<0||i>=s.length||j>=s.length||i===j)return s;
var t=s[i];s[i]=s[j];s[j]=t;
return s;
}
function own(n){var s=[];for(var i=0;i<n;i++)s.push(i);return s;}


function order(id,n){
var k=keyOf(id),t=null;
if(!k)return null;
if(typeof n!=='number'){t=side(k);if(!t)return null;n=t.players.length;}
var s=load().o[k];
return valid(s,n)&& !identity(s)?s.slice():null;
}
function set(id,slots){
var k=keyOf(id),t=side(k);
if(!t|| !valid(slots,t.players.length))return false;
var o=load();
if(identity(slots))delete o.o[k];else o.o[k]=slots.slice();
return store(o);
}
function reset(id){var k=keyOf(id),o=load();if(!o.o[k])return true;delete o.o[k];return store(o);}
function isSet(id){return!!order(id);}


function roleOf(t,slot){
var p=t&&t.players?t.players[slot]:null;
if(!p)return'BAT';
if(typeof t.keeper==='number'&&t.keeper===slot)return'KEEPER';
var b=String(p.bowl||'').toLowerCase();
return b==='fast'?'FAST':b==='medium'?'MEDIUM':b==='spin'|| /spin|off|leg/.test(b)?'SPIN':'BAT';
}

function rows(id){
var t=side(keyOf(id));
if(!t)return[];
var s=order(t.id,t.players.length)||own(t.players.length);
return s.map(function(slot){
var p=t.players[slot]||{};
return{slot:slot,name:p.name||'',short:p.short||p.name||'',role:roleOf(t,slot)};
});
}

function team(id){
var t=side(keyOf(id));
if(!t)return null;
var s=order(t.id,t.players.length);
if(!s)return null;
var c={};
Object.keys(t).forEach(function(k){c[k]=t[k];});
c.players=s.map(function(slot){return t.players[slot];});
if(typeof t.keeper==='number')c.keeper=s.indexOf(t.keeper);
if(typeof t.captain==='number')c.captain=s.indexOf(t.captain);
return c;
}


function onFm(fmt,id){
if(!fmt|| !Array.isArray(fmt.players))return fmt;
var s=order(keyOf(id||fmt.id),fmt.players.length);
if(!s)return fmt;
var was=fmt.players.slice(),kp=typeof fmt.keeper==='number'?was[fmt.keeper]:null;
fmt.players=s.map(function(slot){return was[slot];});
if(kp)fmt.keeper=fmt.players.indexOf(kp);
return fmt;
}

TC.QuickPick={KEY:KEY,order:order,set:set,reset:reset,isSet:isSet,swap:swap,valid:valid,rows:rows,team:team,
onFm:onFm,roleOf:roleOf};
})(typeof window!=='undefined'?window:globalThis);
