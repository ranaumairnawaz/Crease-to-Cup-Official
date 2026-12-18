
























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var DEF=1000;

function store(){return TC.Store||null;}
function coins(){var C=TC.Coins;return C&&typeof C.spend==='function'?C:null;}
function price(){var S=store(),n=S?Number(S.SKIP_COINS):NaN;return isFinite(n)&&n>0?Math.floor(n):DEF;}
function owned(){var S=store();try{return!!(S&&typeof S.has==='function'&&S.has('full'));}catch(e){return false;}}
function grouped(n){return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}

function words(n){return'SKIP ADVERT · '+grouped(n===undefined?price():n)+' COINS';}
function tell(o){var E=TC.Events;if(E&&typeof E.emit==='function'){try{E.emit('ads:skip',o);}catch(e){}}}


function forcedReady(){
var p=price(),C=coins();
if(owned())return{ok:false,why:'owned',price:p};
if(!C||(typeof C.on==='function'&& !C.on()))return{ok:false,why:'off',price:p};
if(typeof C.ready==='function'&& !C.ready())return{ok:false,why:'loading',price:p};
if(!(C.balance()>=p))return{ok:false,why:'short',price:p};
return{ok:true,price:p};
}

function forced(where){
var r=forcedReady();
if(!r.ok)return r;
var sp=null;
try{sp=coins().spend('adskip',r.price);}catch(e){sp=null;}
if(!sp|| !sp.ok)return{ok:false,why:(sp&&sp.why)||'short',price:r.price};
tell({placement:String(where||'forced').slice(0,20),coins:r.price,kind:'forced'});
return{ok:true,price:r.price,bal:sp.bal};
}
function rewardedReady(placement,ctx){
var S=store();
if(!S||typeof S.skipReady!=='function')return{ok:false,why:'none',price:price()};
try{return S.skipReady(placement,ctx);}catch(e){return{ok:false,why:'none',price:price()};}
}

function sfx(n){try{if(TC.Audio&&typeof TC.Audio.play==='function')TC.Audio.play(n);}catch(e){}}

function button(o){
o=o||{};
var d=root.document;
if(!d)return null;
var r=null;
try{r=typeof o.ready==='function'?o.ready():forcedReady();}catch(e){r=null;}
if(!r|| !r.ok)return null;
var b=d.createElement('button');
b.type='button';
b.className='btn btn-ghost btn-sm as-skip'+(o.cls?' '+o.cls:'');
b.textContent=typeof o.text==='function'?String(o.text(r.price,grouped(r.price))):words(r.price);
b.setAttribute('data-fid',o.fid||'ad-skip');
b.setAttribute('aria-label',o.label||('Skip the advert for '+grouped(r.price)+' coins'));
b.addEventListener('click',function(ev){
if(ev)ev.stopPropagation();
if(b.getAttribute('aria-disabled')==='true')return;
if(typeof o.go==='function')o.go(b);
});
return b;
}

function rewarded(placement,ctx,then,o){
o=o||{};
return button({cls:o.cls,fid:o.fid||'ad-skip',label:o.label,text:o.text,
ready:function(){return rewardedReady(placement,ctx);},
go:function(b){
var S=store();
if(!S||typeof S.skipAd!=='function')return;
b.setAttribute('aria-disabled','true');
b.classList.add('is-busy');
S.skipAd(placement,ctx).then(function(r){
b.classList.remove('is-busy');
if(r&&(r.granted||r.rewarded)){sfx('ui_confirm');if(then)then(r);return;}
b.removeAttribute('aria-disabled');
if(b.parentNode)b.parentNode.removeChild(b);
},function(){b.classList.remove('is-busy');b.removeAttribute('aria-disabled');});
}});
}

TC.AdSkip={DEF:DEF,price:price,words:words,forcedReady:forcedReady,forced:forced,rewardedReady:rewardedReady,button:button,rewarded:rewarded};
})(typeof window!=='undefined'?window:globalThis);
