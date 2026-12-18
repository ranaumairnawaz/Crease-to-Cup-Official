




















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var NAME='coins2x';

function Co(){return TC.Coins||null;}
function St(){return TC.Store||null;}
function isDay(d){return typeof d==='number'&&isFinite(d)&&Math.floor(d)===d&&d>=0&&d<1e6;}


function offer(now){
var C=Co(),S=St();
if(!C|| !C.on()|| !(C.DOUBLE&&C.DOUBLE.on!==false))return{ok:false,why:'off'};
try{if(S&&S.has('full'))return{ok:false,why:'owned'};}catch(e){}
if(!C.ready())return{ok:false,why:'loading'};
var day=C.today(now);
if(C.paid(day,'x')>0)return{ok:false,why:'done',day:day};
var n=C.worth('double',{day:day});
if(!(n>0))return{ok:false,why:'none',day:day};
return{ok:true,day:day,n:n};
}
function placementFor(day){return NAME+':'+day;}


function register(S){
if(!S||typeof S.placement!=='function')return false;
return S.placement(NAME,{

ready:function(rest){
var d=Number(rest),o=offer();
if(!o.ok)return o.why;
return isDay(d)&&d===o.day?null:'day';
},

grant:function(rest){
var d=Number(rest),C=Co();
if(!C|| !isDay(d))return false;
var r=C.earn('double',{day:d});
return!!(r&&r.ok);
}
});
}


var NB=' ';
function button(o){
o=o||{};
var SU=TC.StoreUI,x=offer();
if(!x.ok|| !SU||typeof SU.bonusButton!=='function')return null;
var coins=x.n+NB+(x.n===1?'COIN':'COINS');
try{
return SU.bonusButton({placement:placementFor(x.day),cls:'cn-double'+(o.cls?' '+o.cls:''),
label:'WATCH AN ADVERT\u00a0· +'+coins,
line:'Doubles the '+x.n+(x.n===1?' coin':' coins')+' you earned today. Once a day.',
done:'+'+coins+'. Today\'s coins doubled.',
onGranted:o.onGranted});
}catch(e){return null;}
}

var CD={NAME:NAME,offer:offer,placement:placementFor,button:button,register:register};
TC.CoinDouble=CD;
register(St());
})(typeof window!=='undefined'?window:globalThis);
