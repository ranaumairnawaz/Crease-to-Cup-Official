






















(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var ADV_KO={qf:8,semi:4,final:2,q1:4,elim:3};
var TOP={page:2,top3:1};
var CACHE={};

function stageWord(st){
if(st.fmt==='final'||(!st.fmt&&st.cut===2))return'final';
if(st.fmt==='semis'||(!st.fmt&&st.cut===4))return'semi-finals';
if(st.fmt)return'playoffs';
return st.cut>=8?'quarter-finals':'semi-finals';
}

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function arr(v){return Array.isArray(v)?v:[];}
function Pro(){return TC.Pro||null;}
function Cmp(){var C=TC.Comp;return C&&typeof C.scenarios==='function'?C:null;}
function Tr(){var T=TC.Tourney;return T&&typeof T.table==='function'?T:null;}
function call(o,fn,args,def){
try{return o&&typeof o[fn]==='function'?o[fn].apply(o,args||[]):def;}catch(e){if(root.console)console.warn('[TC.ProRace] '+fn,e);return def;}
}
function teamName(p,ref){
var i=call(Pro(),'teamInfo',[ref,p],null);
return i&&i.name?String(i.name):String(ref||'');
}
function compName(p,comp){
var D=TC.ProData,C=D&&D.COMPETITIONS?D.COMPETITIONS[comp.compId]:null,n=null;
try{n=D&&typeof D.nation==='function'?D.nation(p.nation):null;}catch(e){n=null;}
if(comp.compId==='nt20')return(n?n.name+' ':'')+'T20 Championship';
if(comp.compId==='fc')return D&&typeof D.fcNames==='function'?D.fcNames(p.nation,p.g==='f'?'f':'m').name:(n?n.name+' ':'')+'First-Class Championship';
if(comp.compId==='odc')return(n?n.name+' ':'')+'One-Day Cup';
if(comp.type==='event'&&comp.t&&comp.t.name)return String(comp.t.name);
return C&&C.name?String(C.name):String(comp.compId||'');
}
function formatOf(comp){
var D=TC.ProData,C=D&&D.COMPETITIONS?D.COMPETITIONS[comp.compId]:null;
return comp.type==='event'&&comp.t?comp.t.format:C?C.format:null;
}
function groupOf(comp,ref){
var g=arr(comp.groups);
for(var i=0;i<g.length;i++)if(arr(g[i]).indexOf(ref)>=0)return i;
return-1;
}
function leagueDone(comp){var s=arr(comp.schedule);for(var r=0;r<s.length;r++)if(!(comp.played&&comp.played[r]))return false;return true;}


function state(p,comp,ref){
if(!p|| !isObj(comp)|| !ref)return null;
var R=Pro();
if(comp.type==='league'&&isObj(comp.table)&&Array.isArray(comp.schedule)&&isObj(comp.ko)){
var ko=comp.ko,fmt=ko.fmt||null,grouped=Array.isArray(comp.groups)&&comp.groups.length>1;
var cut=grouped?2:fmt&&Cmp()&&Cmp().ADV?num(Cmp().ADV[fmt],0):num(ADV_KO[arr(ko.stages)[0]],0);
if(!cut)return null;
var gi=grouped?groupOf(comp,ref): -1;
if(grouped&&gi<0)return null;
var key=grouped?comp.key+':'+'ABCD'.charAt(gi):comp.key;
var rows=arr(call(R,'standings',[p,key],[])).map(function(r){return{ref:r.ref,pts:r.pts,w:r.w,nrr:num(r.nrr,0),p:r.p};});
if(!rows.length|| !rows.some(function(r){return r.ref===ref;}))return null;
var inT={};
rows.forEach(function(r){inT[r.ref]=1;});
var left=[];
comp.schedule.forEach(function(round,r){
if(comp.played&&comp.played[r])return;
arr(round).forEach(function(pr){if(pr&&inT[pr[0]]&&inT[pr[1]])left.push([pr[0],pr[1]]);});
});
return{rows:rows,left:left,cut:Math.min(cut,rows.length),top:grouped?0:num(TOP[fmt],0),fmt:fmt,draws:formatOf(comp)==='TEST',fc: !!comp.fcp,key:key};
}
if(comp.type==='event'&&isObj(comp.t)&&Tr()){
var T=comp.t,gk=null;

var si=call(Tr(),'stageNow',[T],0),st=T.stages[si];
if(!st||st.kind==='ko')return null;
arr(st.groups).forEach(function(k){var G=T.groups[k];if(!gk&&G&&arr(G.teams).indexOf(ref)>=0)gk=k;});
if(!gk|| !T.tb|| !T.tb[gk])return null;
var G2=T.groups[gk],er=arr(call(Tr(),'table',[T,gk],[])).filter(function(r){return!!r.ref;});
var el=[];
T.fx.forEach(function(f){if(f.g===gk&& !f.res&&f.a&&f.b)el.push([f.a,f.b]);});
return{rows:er.map(function(r){return{ref:r.ref,pts:r.pts,w:r.w,nrr:num(r.nrr,0),p:r.p};}),left:el,cut:num(G2.adv,2),top:0,fmt:null,
draws:T.format==='TEST',key:comp.key+':'+gk,group:gk};
}
return null;
}


function seriesQual(p,comp,fx){
var C=Cmp();
if(!C|| !Array.isArray(comp.results)|| !(comp.games>1))return null;
var us=0,them=0;
comp.results.forEach(function(r){
if(!r|| !r.winner||r.winner==='draw'||r.winner==='tie')return;
if(r.winner===fx.team)us++;else them++;
});
var s=C.seriesStakes(us,them,comp.games-comp.results.length);
if(!s.line&& !s.dead)return null;
return{kind:'series',status:s.status,line:s.line,dead:s.dead,help:null,magic:null,of:comp.games-comp.results.length};
}
function qual(p,fx){
fx=fx||(p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null);
var C=Cmp();
if(!C|| !fx|| !p|| !p.cur||p.cur.ended||fx.ko)return null;
var comp=p.cur.comps?p.cur.comps[fx.comp]:null;
if(!isObj(comp))return null;
if(comp.type==='series')return seriesQual(p,comp,fx);
var st=state(p,comp,fx.team);
if(!st)return null;
var sc=null;
try{sc=C.scenarios(st,fx.team,{next:[fx.team,fx.opp],name:function(r){return teamName(p,r);},draws:st.draws});}catch(e){sc=null;}
if(!sc)return null;
return{kind:comp.type==='event'?'event':'league',status:sc.status,line:sc.line,dead: !!sc.dead,help:sc.help,magic:sc.magic,of:sc.of,
q:sc.q,e:sc.e,behind:sc.behind,cut:st.cut,top:st.top,must: !!sc.must};
}
function dead(p,fx){var q=qual(p,fx);return!!(q&&q.dead);}


function sig(p,comp,st){
return[p.id,p.season,comp.key,st.key,st.left.length,st.rows.map(function(r){return r.ref+':'+r.pts+':'+r.w+':'+r.p;}).join(',')].join('|');
}
function marks(p,key){
var C=Cmp(),parts=String(key||'').split(':'),comp=p&&p.cur&&p.cur.comps?p.cur.comps[parts[0]]:null,out={};
if(!C|| !isObj(comp))return out;

var any=null;
if(Array.isArray(comp.groups)&&comp.groups.length>1)any=arr(comp.groups['ABCD'.indexOf(parts[1]||'A')])[0]||null;
else any=arr(comp.teams)[0]||null;
var st=any?state(p,comp,any):null;
if(!st|| !st.rows.some(function(r){return r.p>0;}))return out;
var k=sig(p,comp,st),ck=(p.id||'')+'|'+key;
if(CACHE[ck]&&CACHE[ck].k===k)return CACHE[ck].v;
var mk={};
try{mk=C.marks(st)||{};}catch(e){mk={};}
Object.keys(mk).forEach(function(ref){var m=mk[ref];out[ref]=m.q?(st.top&&m.tq?'T':'Q'):m.e?'E':'';});
CACHE[ck]={k:k,v:out};
return out;
}


function after(p,fx,before){
var C=Cmp();
if(!C|| !p|| !p.cur|| !fx||fx.ko|| !before||before.kind==='series')return null;
var comp=p.cur.comps?p.cur.comps[fx.comp]:null;
if(!isObj(comp))return null;
if(comp.type==='league'&&leagueDone(comp))return null;
if(comp.type==='event')return null;
var st=state(p,comp,fx.team);
if(!st)return null;
var m=(C.marks(st)||{})[fx.team];
if(!m)return null;
var name=compName(p,comp);
if(m.q&& !before.q){
var rounds=arr(comp.schedule).filter(function(x,r){return!(comp.played&&comp.played[r]);}).length;
var spare=rounds===1?', with a round to spare':rounds>1?', with '+rounds+' rounds to spare':'';
var stage=stageWord(st);
return{kind:'through',comp:name,stage:stage,why:null,text:(stage==='final'?'Into the final of the ':'Through to the '+stage+' of the ')+name+spare+'.',race:1};
}
if(m.e&& !before.e){
var why=before.help&&before.help.l?'needed '+teamName(p,before.help.l)+' to lose':'can no longer reach the '+stageWord(st);
comp.qx=1;
return{kind:'out',comp:name,stage:null,why:why,text:'Out of the '+name+': '+why+'.',race:1};
}
return null;
}


function elsewhere(p,fx){
if(!p|| !p.cur|| !fx||fx.ko||typeof fx.round!=='number')return null;
var comp=p.cur.comps?p.cur.comps[fx.comp]:null;
if(!isObj(comp)||comp.type!=='league'|| !Array.isArray(comp.schedule)||fx.round!==comp.schedule.length-1)return null;
var games=isObj(comp.lg)&&Array.isArray(comp.lg.g)?comp.lg.g:null,out=[],pre='r'+fx.round+'.';
if(games){
games.forEach(function(e){
if(!Array.isArray(e)||typeof e[0]!=='string'||e[0].indexOf(pre)!==0||e[0]===pre+fx.pair)return;
var a=comp.teams[e[1]],b=comp.teams[e[2]],w=typeof e[3]==='number'&&e[3]>=0?comp.teams[e[3]]:null,fl=e[4]|0;
out.push({a:a,b:b,aName:teamName(p,a),bName:teamName(p,b),w:w,wName:w?teamName(p,w):null,tie: !!(fl&1)&& !w,nr: !!(fl&8),
drawn: !!(fl&4),
text:w?teamName(p,w)+' beat '+teamName(p,w===a?b:a):fl&8?teamName(p,a)+' v '+teamName(p,b)+': no result, rain'
:teamName(p,a)+' and '+teamName(p,b)+(fl&4?' drew':' tied')});
});
}

return out.length?out:null;
}

TC.ProRace={VERSION:1,state:state,qual:qual,dead:dead,marks:marks,after:after,elsewhere:elsewhere,_cache:function(){CACHE={};}};
})(typeof window!=='undefined'?window:globalThis);
