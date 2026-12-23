
















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var MODES=['bat','bowl','both'];
var WORDS={
title:'PLAY THE WHOLE TEAM',
line:'Your side\'s balls, in your hands. Their runs and wickets stay theirs. Yours stay yours.',
note:'FOCUS is for your own balls only.',
modes:{
bat:{label:'BATTING',sub:'Every batter of yours. In the field, just your own overs.'},
bowl:{label:'BOWLING',sub:'Every over your side bowls, and who bowls it. At the crease, just your own balls.'},
both:{label:'BOTH',sub:'Every ball your side plays.'}
}
};

function FMx(){return TC.FullMatch||null;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}



function unlocked(){
var S=TC.Store;
try{return!!(S&&typeof S.has==='function'&&S.has('full'));}catch(e){return false;}
}
function sideOf(fm){
if(!fm|| !fm.teams||fm.playerId===null||fm.playerId===undefined)return null;
var out=null;
['A','B'].forEach(function(s){
var t=fm.teams[s];
((t&&t.players)||[]).forEach(function(p){if(!out&&p&&p.id===fm.playerId)out=s;});
});
return out;
}

function started(fm){return!!(fm&&((fm.balls|0)>0||(fm.log&&fm.log.length)||(fm.current|0)>0));}
function can(fm){return!!(fm&&fm.innings&& !fm.result&&sideOf(fm));}
function set(fm,mode){
if(!fm)return false;
if(mode==='me'||mode===null||mode===undefined||mode===false){delete fm.human;return true;}
if(MODES.indexOf(mode)<0|| !can(fm))return false;

fm.human={side:sideOf(fm),bat:mode!=='bowl',bowl:mode!=='bat',mode:mode};
return true;
}

function mode(fm){
var h=fm&&fm.human;
if(!h||typeof h!=='object'||fm.playerId===null||fm.playerId===undefined)return null;
return h.bat&&h.bowl?'both':h.bat?'bat':h.bowl?'bowl':null;
}
function handBack(fm){
if(!fm|| !has(fm,'human'))return false;
delete fm.human;
return true;
}
function who(fm){
var X=FMx();
if(!X|| !fm||fm.result|| !X.currentInnings(fm))return null;
if(X.isPlayerOnStrike(fm)||X.isPlayerBowling(fm))return'me';
return mode(fm)&&typeof X.humanBall==='function'&&X.humanBall(fm)?'team':'ai';
}




function feasible(rem,n,last){
if(n<=0)return true;
var s=0;
for(var i=0;i<rem.length;i++)s+=Math.min(rem[i],i===last?Math.floor(n/2):Math.ceil(n/2));
return s>=n;
}


function bowlable(fm,idx){
var X=FMx(),inn=X&&fm?X.currentInnings(fm):null,bw=inn&&inn.bowlers;
if(!bw|| !bw[idx]|| !bw[idx].player)return false;
if(idx===inn.lastBowlerIdx&&bw.length>1)return false;
if(X.isTest(fm)|| !isFinite(num(fm.overs,Infinity)))return true;
var maxO=num(fm.maxOversPerBowler,99);
var rem=bw.map(function(e){return Math.max(0,Math.min(num(e.quota,maxO),maxO)-(e.oversBowled|0));});
if(rem[idx]<=0)return false;
rem[idx]--;
return feasible(rem,num(fm.overs,0)-Math.floor(num(inn.balls,0)/6)-1,idx);
}


function bowlerCall(fm){
var X=FMx(),PC=TC.ProCaptain,h=fm&&fm.human,inn=X&&fm?X.currentInnings(fm):null;
if(!inn|| !h|| !h.bowl||inn.bowlingSide!==h.side|| !PC||typeof PC.bowlerCall!=='function')return null;
var cap=fm.captain,shim= !cap||cap.side!==h.side,b=null;
if(shim)fm.captain={side:h.side};
try{b=PC.bowlerCall(fm);}catch(e){b=null;}finally{if(shim){if(cap)fm.captain=cap;else delete fm.captain;}}
if(!b|| !b.pick)return null;
b.alts=(b.alts||[]).filter(function(a){return bowlable(fm,a.idx);});
return b;
}





function changeDue(fm){
var b=bowlerCall(fm);
return!!(b&&b.change);
}
var ORD=['TH','ST','ND','RD'];
function ordinal(n){var v=n%100;return n+(ORD[(v-20)%10]||ORD[v]||ORD[0]);}



function bowlerList(fm){
var X=FMx(),inn=X&&fm?X.currentInnings(fm):null,bw=inn&&inn.bowlers||[];
if(!inn||!bw.length)return[];
var isTest=X.isTest(fm)||!isFinite(num(fm.overs,Infinity));
var isHun=!!(fm&&fm.format==='HUNDRED');
var bpo=isHun?5:6;
var maxO=isTest?Infinity:num(fm.maxOversPerBowler,Math.ceil(num(fm.overs,20)/5));
var prev=inn.lastBowlerIdx;
var fmt=function(n){return n%1===0?String(n):n.toFixed(1);};
return bw.map(function(e,idx){
var p=e.player||{},cap=isTest?Infinity:Math.min(num(e.quota,maxO),maxO);
var done=num(e.oversBowled,0),balls=num(e.balls,done*bpo),left=isTest?Infinity:Math.max(0,cap-done);
var ovStr=Math.floor(balls/bpo)+'.'+(balls%bpo);
var econ=balls>0?((num(e.runs,0)*bpo)/balls).toFixed(1):'-';
var blockedPrev=(!isHun&&idx===prev&&bw.length>1);
var ok=true;
try{ok=!isTest&&left<=0?false:(blockedPrev?false:bowlable(fm,idx));}catch(err){ok=!blockedPrev&&(isTest||left>0);}
var reason='';
if(blockedPrev)reason='BOWLED LAST';
else if(!isTest&&left<=0)reason='QUOTA DONE';
else if(!ok)reason='RESTING';
var rawType=e.type||p.bowl||p.bowlStyle||p.bowlType||'medium';
var type=String(rawType).replace(/_/g,' ').toUpperCase();
return{
idx:idx,id:p.id!==undefined?p.id:idx,name:String(p.name||e.name||p.short||e.short||('Bowler '+(idx+1))),
short:String(p.short||e.short||p.name||e.name||('B'+(idx+1))),
type:type,isPrev:idx===prev,isCur:idx===inn.bowlerIdx,isTest:isTest,
overs:ovStr,runs:num(e.runs,0),wickets:num(e.wickets,0),maidens:num(e.maidens,0),econ:econ,
fig:ovStr+'-'+num(e.maidens,0)+'-'+num(e.runs,0)+'-'+num(e.wickets,0),
oversLeft:isTest?null:left,maxOvers:isTest?null:cap,oversBowled:done,
leftLabel:isTest?'UNLIMITED':(left===0?'0 LEFT':(left===1?'1 OVER LEFT':fmt(left)+' OVERS LEFT')),
rating:Math.round(num(p.ratings&&(p.ratings.bowling||p.ratings.bowl)||e.skill||p.bowlSkill,70)),
canBowl:ok,reason:reason,you:!!(p.isPlayer||e.isPlayer)
};
});
}

function bowlerCard(fm,o){
o=o||{};
var X=FMx(),inn=X&&fm?X.currentInnings(fm):null;
var list=bowlerList(fm);
if(!inn||!list.length)return null;
var avail=list.filter(function(r){return r.canBowl;});
var b=null;
try{b=bowlerCall(fm);}catch(e){b=null;}
var first=!!o.first;
var isHun=!!(fm&&fm.format==='HUNDRED');
var bpo=isHun?5:6;
var overNo=Math.floor(num(inn.balls,0)/bpo)+1;
var isTest=X.isTest(fm)||!isFinite(num(fm.overs,Infinity));
var maxO=isTest?null:num(fm.maxOversPerBowler,null);
var pickRow=null;
if(b&&b.pick){
for(var i=0;i<list.length;i++)if(list[i].idx===b.pick.idx&&list[i].canBowl){pickRow=list[i];break;}
}
if(!pickRow)pickRow=avail[0]||list[inn.bowlerIdx]||list[0];
var byIdx={};
list.forEach(function(r){byIdx[r.idx]=r;});
var fmtLeft=function(idx){var r=byIdx[idx];return r&&!r.isTest?' · '+r.leftLabel:'';};
var alts=(b&&b.alts&&b.alts.length?b.alts:avail.filter(function(r){return r.idx!==pickRow.idx;})).slice(0,11);
return{kind:'bowler',compact:true,team:true,listMode:true,first:first,change:!!(b&&b.change),
bowlers:list,maxOvers:maxO,overNo:overNo,
kicker:first?'OPENING OVER':'OVER '+overNo,
title:pickRow.name,
sub:pickRow.fig+fmtLeft(pickRow.idx),
word:b&&b.pick?b.pick.word:'',
options:[{id:pickRow.idx,label:'KEEP',primary:true}],
more:alts.length?{label:'CHANGE',rows:alts.map(function(a){
var r=byIdx[a.idx]||a;
return{id:r.idx,label:r.name,sub:(r.fig||'')+fmtLeft(r.idx),word:a.word||'',you:!!r.you};
})}:null,
auto:pickRow.idx,seconds:0};
}


var SIDE_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="7" r="3.4"/><path d="M5.6 20.6a6.4 6.4 0 0112.8 0z"/>'+
'<circle cx="4.7" cy="9.5" r="2.5" opacity=".72"/><path d="M.6 19.6a4.2 4.2 0 016.9-3.2 7.6 7.6 0 00-2 3.2z" opacity=".72"/>'+
'<circle cx="19.3" cy="9.5" r="2.5" opacity=".72"/><path d="M23.4 19.6a4.2 4.2 0 00-6.9-3.2 7.6 7.6 0 012 3.2z" opacity=".72"/></svg>';
function kit(){var P=TC.ProUI;return P&&P.kit?P.kit:null;}
function sideIcon(cls){
var K=kit();
return K?K.h('span','ic pui-ic '+(cls||''),{html:SIDE_SVG,'aria-hidden':'true'}):null;
}
function words(m){return WORDS.modes[m]||null;}
var MODE_IC={bat:'bat',bowl:'ball',both:'allround'};


function picker(o){
o=o||{};
var K=kit();
if(!K)return null;
var h=K.h;
var list=MODES.map(function(m){
var w=WORDS.modes[m];
var b=K.btn('btn-secondary btn-block pt-opt pt-opt--'+m,[K.icon(MODE_IC[m],'pt-opt-ic'),h('span','pt-opt-t',null,[h('b',null,{text:w.label}),h('small',null,{text:w.sub})])],
function(){
K.closeModal(true);
if(typeof o.onPick==='function')o.onPick(m);else K.act('onTeamPlay',[m],function(){});
},{fid:'team-'+m,label:'Play the whole team: '+w.label.toLowerCase()});
if(m==='both')b.setAttribute('data-primary','');
return h('li',null,b);
});
var box=h('div','pt-pick',null,[h('h3','pui-celebs-t',{text:WORDS.title}),h('p','sec-note',{text:WORDS.line}),
h('ul','pt-opts',null,list),h('p','pt-note',null,[K.icon('info','pt-note-ic'),h('span',null,{text:WORDS.note})])]);
return K.openModal(box,{cls:'pui-modal-card--team',label:'Play the whole team',onClose:typeof o.onClose==='function'?o.onClose:null});
}

TC.ProTeam={
MODES:MODES,WORDS:WORDS,
unlocked:unlocked,sideOf:sideOf,started:started,can:can,set:set,mode:mode,handBack:handBack,who:who,
bowlable:bowlable,bowlerList:bowlerList,bowlerCall:bowlerCall,changeDue:changeDue,bowlerCard:bowlerCard,words:words,picker:picker,sideIcon:sideIcon
};
})(typeof window!=='undefined'?window:globalThis);
