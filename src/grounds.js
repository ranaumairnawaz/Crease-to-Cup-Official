






















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var PREMIUM=['lantern','highmist','wrenfield'];
var DEFAULT='westville';
var LINE='Included with any purchase in THE SHOP.';

function store(S){return S||TC.Store||null;}
function isPremium(id){return PREMIUM.indexOf(id)>=0;}
function qa(){try{return!TC.RELEASE&& !root.TC_RELEASE&& !!TC.Params&&TC.Params.grounds==='all';}catch(e){return false;}}
function unlocked(S){
if(qa())return true;
S=store(S);
try{return!!S&&typeof S.has==='function'&&(S.has('full')||S.has('manager')||S.has('founders'));}catch(e){return false;}
}
function allowed(id,S){return!isPremium(id)||unlocked(S);}
function fallback(id,alt,S){
if(id&&allowed(id,S))return id;
return alt&&allowed(alt,S)?alt:DEFAULT;
}
function preview(id){var P=TC.GroundPreviews;return P&&typeof P[id]==='string'?P[id]:null;}
function on(fn){
var S=store();
if(!S||typeof S.on!=='function'||typeof fn!=='function')return function(){};
return S.on(function(ev){var w=ev&&ev.what;if(w==='ent'||w==='reload'||w==='refresh'){try{fn();}catch(e){}}});
}

TC.Grounds={PREMIUM:PREMIUM.slice(),DEFAULT:DEFAULT,LINE:LINE,isPremium:isPremium,unlocked:unlocked,allowed:allowed,
fallback:fallback,preview:preview,on:on};
})(typeof window!=='undefined'?window:globalThis);
