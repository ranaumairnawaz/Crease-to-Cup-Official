

























(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var ORDERS={
own:{lv:0,label:'OWN GAME',sub:'HIS CALL',line:'Plays the situation.',said:'play your own game'},
block:{lv: -2,label:'BLOCK',sub:'FEW RUNS',line:'Blocks out the over. Leaves what {he} can. Few runs, few risks.',said:'block it out'},
hard:{lv:1,label:'GO HARD',sub:'MORE RISK',line:'Goes for {his} shots. More fours, more risk.',said:'go hard'}
};
var IDS=['own','block','hard'];

function Ma(){return TC.Match;}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function r4(x){return Math.round(x*10000)/10000;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function curInn(fm){return TC.FullMatch&&typeof TC.FullMatch.currentInnings==='function'?TC.FullMatch.currentInnings(fm):null;}
function isMe(fm,p){return!!p&&fm.playerId!==null&&fm.playerId!==undefined&&p.id===fm.playerId;}
function fmtKey(f){return f==='TEST'?'TEST':f==='ODI'?'ODI':'T20';}


function partner(fm,inn){
if(!fm||fm.result||fm.playerId===null||fm.playerId===undefined|| !Ma())return null;
if(fm.human&&fm.human.bat)return null;
inn=inn||curInn(fm);
if(!inn||inn.status!=='in_progress')return null;
var st=Ma().striker(inn),ns=Ma().nonStriker(inn);
if(!st|| !ns|| !st.player||ns.out||st.out|| !isMe(fm,ns.player)||isMe(fm,st.player))return null;
return st;
}

function orderOf(fm,st){
var po=fm&&fm.po;
if(!po|| !has(ORDERS,po.id)|| !st|| !st.player||po.ix!==fm.current||String(po.pid)!==String(st.player.id))return'own';
return po.id;
}
function order(fm,inn){var st=partner(fm,inn);return st?orderOf(fm,st):'own';}
function shortName(p){
if(!p)return'';

var sh=typeof p.short==='string'?p.short.replace(/^(?:[A-Za-z]{1,2}\.?\s+)+(?=\S{3,})/,''):'';
if(sh)return sh;
var n=String(p.name||'').split(/\s+/);
return n[n.length-1]||'';
}
function titleCase(s){return String(s).toLowerCase().replace(/(^|[\s'-])([a-z])/g,function(m,a,b){return a+b.toUpperCase();});}
function fill(t,p){return TC.Pron&&typeof TC.Pron.fill==='function'?TC.Pron.fill(t,p):String(t).replace(/\{he\}/g,'he').replace(/\{his\}/g,'his');}

function lineFor(id,p){var o=ORDERS[id]||ORDERS.own;return'A word with '+titleCase(shortName(p))+': '+o.said+'.';}


function set(fm,id){
var st=partner(fm);
if(!st|| !has(ORDERS,id))return null;
var was=orderOf(fm,st);
if(was===id)return{changed:false,id:id,line:''};
if(id==='own')fm.po=null;
else fm.po={id:id,lv:ORDERS[id].lv,pid:st.player.id,ix:fm.current};
return{changed:true,id:id,line:lineFor(id,st.player)};
}

function chip(fm,inn){
var st=partner(fm,inn);
if(!st)return null;
var id=orderOf(fm,st);
return{id:id,label:ORDERS[id].label,name:shortName(st.player),ids:IDS.slice(),
choices:IDS.map(function(k){var o=ORDERS[k];return{id:k,label:o.label,sub:o.sub,line:fill(o.line,st.player)};})};
}

function nudge(fm,inn,st){
var po=fm&&fm.po;
if(!po|| !po.lv|| !has(ORDERS,po.id))return null;
var M=TC.Manager,bal=M&&M._bal;
if(!M|| !M.TUNE|| !M.TUNE.agg|| !bal||typeof bal.aggSit!=='function')return null;
if(!st||st!==partner(fm,inn)||orderOf(fm,st)!==po.id)return null;
var lv=ORDERS[po.id].lv,row=M.TUNE.agg.bat[fmtKey(fm.format)],A=row?row[String(lv)]:null;
if(!A)return null;
var s=bal.aggSit(fm,inn,lv,A);

var n={intentAdd:r4(num(s.i,0))};
if(s.loft)n.loft=r4(s.loft);
if(typeof s.leave==='number'&&s.leave!==1)n.leave=r4(s.leave);
if(typeof s.sigma==='number'&&s.sigma!==1)n.sigma=r4(s.sigma);
if(typeof s.mis==='number'&&s.mis!==1)n.mis=r4(s.mis);
if(ORDERS[po.id].run)n.run=ORDERS[po.id].run;
return n;
}

TC.ProPartner={ORDERS:ORDERS,IDS:IDS,partner:partner,order:order,set:set,chip:chip,nudge:nudge,line:lineFor};
})(typeof window!=='undefined'?window:globalThis);
