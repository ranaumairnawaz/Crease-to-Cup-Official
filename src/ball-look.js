
























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var BL=TC.BallLook={};



var WEAR={red:[2,72],pink:[8,70],white:[1,34]};
var STAGES=6;
BL.WEAR=WEAR;
BL.STAGES=STAGES;

function num(v){return typeof v==='number'&&isFinite(v)?v:null;}


BL.overs=function(st){
if(!st||typeof st!=='object')return 0;
var t=st.test||null,cd=st.conditions||null;
if(t)return Math.max(0,Math.floor(num(t.ballOvers)||0));
var ov=Math.floor((num(st.balls)||0)/6),fmt=st.format||(cd&&cd.format)||null;
var lim=num(st.oversLimit);
if(fmt==='ODI'||(!fmt&&lim!==null&&lim>=30))return Math.floor(ov/2);
return ov;
};

BL.wear=function(colour,overs){
var W=WEAR[colour]||WEAR.red,o=Math.max(0,num(overs)||0);
var u=Math.max(0,Math.min(1,(o-W[0])/(W[1]-W[0])));
return Math.round(Math.sqrt(u)*1000)/1000;
};

BL.stage=function(w){
var x=Math.max(0,Math.min(1,num(w)||0));
return Math.round(x*(STAGES-1));
};

function oversText(n){return n===1?'1 OVER OLD.':n+' OVERS OLD.';}

function revMax(brand){
var C=TC.Conditions,B=C&&C.TUNING&&C.TUNING.BALL&&C.TUNING.BALL[brand];
return B&&B.rev?B.rev[2]:null;
}




BL.line=function(age){
if(!age||typeof age!=='object'||num(age.overs)===null)return null;
var n=Math.max(0,Math.floor(age.overs)),ph=age.phase,name=age.name?String(age.name).toUpperCase():'';
var bits=[];
if(n===0&&ph!=='twilight')bits.push('NEW BALL.');
else bits.push(oversText(n));
if(ph==='reverse'){

var rm=revMax(age.brand),rv=num(age.rev);
bits.push(rm&&rv!==null&&rv<rm*0.5?'STARTING TO REVERSE.':'REVERSING.');
}else if(ph==='twilight')bits.push('IT SWINGS MORE AT TWILIGHT.');
else if(ph==='night')bits.push('IT SEAMS MORE UNDER LIGHTS.');
else if(ph==='swing'&&n>=20)bits.push('STILL SWINGING.');
return(name?name+' · ':'')+bits.join(' ');
};
})(typeof window!=='undefined'?window:globalThis);
