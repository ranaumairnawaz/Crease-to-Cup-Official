






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var LW={};

var RECS=10;
var ROLL=8;
var CACHE={},CACHE_N=0,CACHE_ID=null;

var SHAPE={tpl:null,bbf:'plate',dlt:'bowl',sat:'bats',nzs:'plate',sup:'urn',hat:'urn',spi:'bowl',crn:'urn',wpl:'urn',mjl:'urn',acl:'urn',mom:'urn',gtl:'urn'};
var FIN_TEXT={W:'CHAMPIONS',F:'RUNNERS-UP',PO:'PLAYOFFS'};

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function arr(v){return Array.isArray(v)?v:[];}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function PD(){return TC.ProData||null;}
function Pro(){return TC.Pro||null;}
function Cmp(){var C=TC.Comp;return C&&typeof C.playoff==='function'?C:null;}
function Cal(){return TC.ProCal||null;}
function hash(s){var U=TC.Util;if(U&&U.hashString)return U.hashString(str(s));var h=2166136261>>>0;s=str(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rngOf(seed){
var U=TC.Util;
if(U&&U.makeRng)return U.makeRng(hash(seed)||1);
var a=hash(seed)||1;
var r=function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
r.range=function(lo,hi){return lo+(hi-lo)*r();};
r.int=function(lo,hi){return lo+Math.floor((hi-lo+1)*r());};
return r;
}
function leagues(){var D=PD();return D&&Array.isArray(D.LEAGUES)?D.LEAGUES:[];}
function lgOf(id){var L=leagues();for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null;}
function womenOf(p){var P=Pro();try{if(P&&P._lg&&P._lg.womenOf)return!!P._lg.womenOf(p);}catch(e){}return!!(p&&p.g==='f');}
function nameOf(L){var c=PD().COMPETITIONS?PD().COMPETITIONS[L.id]:null;return c&&c.name?c.name:L.name;}
function shortOf(L){var c=PD().COMPETITIONS?PD().COMPETITIONS[L.id]:null;return c&&c.short?c.short:L.short;}
function info(ref,p){var P=Pro();try{return P&&P.teamInfo?P.teamInfo(ref,p):null;}catch(e){return null;}}
function sideName(ref,p){var i=ref?info(ref,p):null;return i?i.name:'';}
function nationName(code){var n=PD().nation?PD().nation(code):null;return n?n.name:str(code);}
function seasonOf(p){return num(p&&p.season,1)|0;}


function firstOf(p,L){
var PLg=TC.ProLeagues,f= -999;
if(L&&L.l3&&PLg&&typeof PLg.l3From==='function'){try{f=num(PLg.l3From(p),-999);}catch(e){f= -999;}}
return f;
}
function liveIn(p,L,s){return s>=firstOf(p,L);}
function compOf(p,L){
var c=p&&p.cur&&isObj(p.cur.comps)?p.cur.comps[L.win]:null;
return isObj(c)&&c.compId===L.id&&c.type==='league'?c:null;
}

function sidesOf(p,L,s){
var PLg=TC.ProLeagues;
if(L.id==='tpl'&&PLg&&typeof PLg.tplTeams==='function'){try{return PLg.tplTeams(p,s).slice();}catch(e){}}
return L.sides.map(function(x){return x.ref;});
}
function weeksText(L){
var C=Cal();
if(!C)return'WEEKS '+L.weeks[0]+'-'+L.weeks[1];
var a=C.dateOf(L.weeks[0],0).mon,b=C.dateOf(L.weeks[1],6).mon;
return a===b?a:a+' \u2013 '+b;
}
function startsText(L){var C=Cal();return C?C.dateOf(L.weeks[0],0).label:'WEEK '+L.weeks[0];}

function weekOf(p){
if(p&&p.cur&&p.cur.ended)return 48;
var P=Pro(),c=null;
try{c=P&&P.calendarNow?P.calendarNow(p):null;}catch(e){c=null;}
if(c&&c.week)return c.week;
var PLg=TC.ProLeagues;
return PLg&&PLg.weekNow?PLg.weekNow(p):1;
}

function trophyLine(L){
var t=str(L&&L.trophy).trim();
if(!t)return'';
var m= /^(.*?)\s*\((.*)\)\s*$/.exec(t),a=m?m[1]:t,b=m?m[2]:'';
var cap=function(x){return x?x.charAt(0).toUpperCase()+x.slice(1):x;};
return cap(a)+'.'+(b?' '+cap(b)+'.':'');
}
LW.trophy=function(id){
var L=lgOf(id);
if(!L)return null;
return{shape:SHAPE[id]||null,say:trophyLine(L),name:nameOf(L)};
};


function cacheGet(p,k){if(CACHE_ID!==str(p&&p.id)){CACHE={};CACHE_N=0;CACHE_ID=str(p&&p.id);}return CACHE[k];}
function cacheSet(k,v){if(CACHE_N>240){CACHE={};CACHE_N=0;}CACHE[k]=v;CACHE_N++;return v;}
function roundRobin(teams){
var list=teams.slice(),n=list.length,rounds=[],r,i;
if(n%2){list.push(null);n++;}
for(r=0;r<n-1;r++){
var pairs=[];
for(i=0;i<n/2;i++){var a=list[i],b=list[n-1-i];if(a&&b)pairs.push(r%2?[b,a]:[a,b]);}
rounds.push(pairs);
list.splice(1,0,list.pop());
}
return rounds;
}
function strengthOf(ref,p){var i=info(ref,p);return i?num(i.strength,0.5):0.5;}

function play(rng,a,b,p,ko){
if(!ko&&rng()<0.025)return{nr:true,winner:null,scores:[]};
var d=strengthOf(a,p)-strengthOf(b,p)+0.04,pa=1/(1+Math.exp(-d*4));
var tie= !ko&&rng()<0.012,win=rng()<pa?a:b,lose=win===a?b:a;
var first=rng()<0.5?a:b,second=first===a?b:a;
var t1=Math.max(105,Math.min(245,Math.round(166+(rng()+rng()+rng()-1.5)*34)));
var sc;
if(tie)sc=[{side:first,runs:t1,wk:6,balls:120},{side:second,runs:t1,wk:8,balls:120}];
else if(win===first){var mg=1+Math.floor(rng()*rng()*70),w2=4+Math.floor(rng()*7);sc=[{side:first,runs:t1,wk:3+Math.floor(rng()*6),balls:120},{side:second,runs:t1-mg,wk:w2,balls:w2>=10?100+Math.floor(rng()*20):120}];}
else sc=[{side:first,runs:t1,wk:4+Math.floor(rng()*6),balls:120},{side:second,runs:t1+1+Math.floor(rng()*5),wk:2+Math.floor(rng()*7),balls:120-Math.floor(rng()*rng()*30)}];
return{winner:tie?null:win,loser:tie?null:lose,scores:sc};
}

function draw(p,L,s){
var key=L.id+':'+s,hit=cacheGet(p,key);
if(hit)return hit;
var C=Cmp(),rng=rngOf(str(p&&p.id)+':lgw:'+L.id+':'+s),refs=sidesOf(p,L,s);
var order=refs.slice();
for(var i=order.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var x=order[i];order[i]=order[j];order[j]=x;}
var sched=roundRobin(order).slice(0,L.rounds),rows={},games=[];
refs.forEach(function(r,k){rows[r]=C?C.row():{p:0,w:0,l:0,t:0,nr:0,pts:0,rf:0,bf:0,ra:0,bb:0};rows[r].seed=k;});
var after=[];
sched.forEach(function(pairs,r){
pairs.forEach(function(pr){
var g=play(rng,pr[0],pr[1],p,false);
if(C)C.book(rows[pr[0]],rows[pr[1]],pr[0],pr[1],g,120);
games.push({a:pr[0],b:pr[1],w:g.winner,r:r});
});
after.push(snapshot(rows,refs,games));
});
var fmt=L.playoff,P=C?C.playoff(fmt):null,res={},po=[];
var fin=after.length?after[after.length-1]:snapshot(rows,refs,games);
var place=function(n){return fin[n-1]?fin[n-1][0]:null;};
if(P)P.days.forEach(function(ids){
ids.forEach(function(id){
var sd=C.sides(fmt,id,place,res);
if(!sd[0]|| !sd[1])return;
var g=play(rng,sd[0],sd[1],p,true);
res[id]={w:g.winner,l:g.loser};
po.push({id:id,st:P.m[id].st,a:sd[0],b:sd[1],w:g.winner});
});
});
var f=res.f||null;
var E={lg:L.id,s:s,refs:refs,sched:sched,after:after,games:games,fmt:fmt,po:po,ch:f?f.w:fin[0]?fin[0][0]:null,ru:f?f.l:fin[1]?fin[1][0]:null};
return cacheSet(key,E);
}

function awOf(p,L,E){
if(E.aw===undefined){try{E.aw=awards(p,L,E.s,E,rngOf(str(p&&p.id)+':lgw-aw:'+L.id+':'+E.s));}catch(e){E.aw=null;}}
return E.aw;
}
function snapshot(rows,refs,games){
var C=Cmp(),list=refs.map(function(r){var x=rows[r];return{ref:r,p:x.p,w:x.w,l:x.l,t:x.t|0,nr:x.nr|0,pts:x.pts,nrr:C?C.nrr(x):0,seed:x.seed};});
if(C)C.order(list,{h2h:C.h2hOf(games)});
return list.map(function(x){return[x.ref,x.p,x.w,x.l,x.t,x.nr,x.pts,x.nrr];});
}


function awards(p,L,s,E,rng){
var P=Pro();
if(!P||typeof P.squad!=='function')return null;
var games=L.rounds+2;
var deep=[E.ch,E.ru].concat(E.po.map(function(m){return m.a;}),E.po.map(function(m){return m.b;})).filter(function(r,i,a){return r&&a.indexOf(r)===i;});
if(!deep.length)return null;
var sq={};
function man(ref,slots){
if(!sq[ref]){try{sq[ref]=P.squad(p,ref,{season:s,withPlayer:false,format:'T20'});}catch(e){sq[ref]=null;}}
var t=sq[ref],pl=t&&t.players?t.players[slots[Math.floor(rng()*slots.length)]]:null;
return pl&&pl.name?{name:str(pl.name),side:ref,sideName:sideName(ref,p)}:null;
}
function side(){var r=rng();return r<0.4?deep[0]:r<0.65&&deep[1]?deep[1]:deep[Math.floor(rng()*deep.length)];}
var bat=man(side(),[0,1,2,3]),bowl=man(side(),[7,8,9,10,5]);
if(!bat|| !bowl)return null;
bat.v=Math.round(games*(36+rng()*18));
bowl.v=Math.max(9,Math.round(games*(1.6+rng()*0.8)));
var r=rng(),pot;
if(r<0.5)pot={name:bat.name,side:bat.side,sideName:bat.sideName,line:bat.v+' runs'};
else if(r<0.8)pot={name:bowl.name,side:bowl.side,sideName:bowl.sideName,line:bowl.v+' wickets'};
else{
var ar=man(E.ch,[5,6]);
pot=ar?{name:ar.name,side:ar.side,sideName:ar.sideName,line:Math.round(games*(20+rng()*10))+' runs and '+Math.round(games*(0.9+rng()*0.6))+' wickets'}
:{name:bat.name,side:bat.side,sideName:bat.sideName,line:bat.v+' runs'};
}
return{pot:pot,bat:bat,bowl:bowl};
}


function honLine(p,id,s){
var out=null;
arr(p&&p.hon).forEach(function(l){if(Array.isArray(l)&&l[0]===id&&l[1]===s&&l[2])out=l;});
return out;
}
function base(p,L,s){
var hn=L.hosts.map(nationName).join(', ');
return{lg:L.id,season:s,name:nameOf(L),short:shortOf(L),host:L.host,hostName:hn,weeksText:weeksText(L),startsText:startsText(L),
real:false,kept:false,status:'upcoming',rounds:L.rounds,played:0,adv:Cmp()?num(Cmp().ADV[L.playoff],0):0,fmt:L.playoff,
rows:[],playoff:[],ch:null,chName:'',ru:null,ruName:'',aw:null,mine:null,defending:null,trophy:trophyLine(L)};
}
function rowsOf(p,list,mine,marks){
return list.map(function(x,i){
var t=info(x[0],p)||{};
return{rank:i+1,ref:x[0],name:str(t.name),short:str(t.short||t.name),code:str(t.code),kit:t.kit||null,p:x[1],w:x[2],l:x[3],t:x[4],nr:x[5],
pts:x[6],nrr:x[7],mark:marks&&marks[x[0]]?marks[x[0]]:'',you: !!mine&&x[0]===mine};
});
}
function markWord(m){return!m?'':m.tq?'T':m.q?'Q':m.e?'E':'';}

function marksOf(L,list,left,adv){
var C=Cmp();
if(!C|| !adv)return{};
var top=L.playoff==='page'?2:L.playoff==='top3'?1:0,out={};
try{
var m=C.marks({rows:list.map(function(x){return{ref:x[0],pts:x[6],w:x[2],nrr:x[7]};}),left:left,cut:adv,top:top});
for(var k in m)out[k]=markWord(m[k]);
}catch(e){out={};}
return out;
}
function poView(p,list,mine){
var C=Cmp();
return list.map(function(m){
return{id:m.id,st:m.st,name:C?upper(C.stageName?C.stageName(m.st):m.st):upper(m.st),a:m.a,b:m.b,aName:sideName(m.a,p),bName:sideName(m.b,p),w:m.w,
you: !!mine&&(m.a===mine||m.b===mine)};
});
}

function drawnView(p,L,s,wk){
var E=draw(p,L,s),V=base(p,L,s),span=L.weeks[1]-L.weeks[0]+1;
var played=wk<L.weeks[0]?0:wk>L.weeks[1]?E.sched.length:Math.min(E.sched.length,Math.floor((wk-L.weeks[0])*(E.sched.length+1)/span));
var done=wk>L.weeks[1];
V.played=played;
V.rounds=E.sched.length;
V.status=done?'done':played>=E.sched.length?'playoffs':played>0?'current':'upcoming';
var list=played>0?E.after[played-1]:E.refs.map(function(r){return[r,0,0,0,0,0,0,0];});
var left=[];
for(var r=played;r<E.sched.length;r++)E.sched[r].forEach(function(pr){left.push(pr);});
V.rows=rowsOf(p,list,null,played>0?marksOf(L,list,left,V.adv):null);
if(done){
V.playoff=poView(p,E.po,null);
V.ch=E.ch;V.chName=sideName(E.ch,p);V.ru=E.ru;V.ruName=sideName(E.ru,p);
V.aw=awOf(p,L,E);
}
return V;
}

function realView(p,L,s,comp){
var P=Pro(),C=Cmp(),V=base(p,L,s);
V.real=true;
V.mine=comp.you||null;
if(L.id==='tpl'){var PLg=TC.ProLeagues,d=null;try{(PLg&&PLg.deals?PLg.deals(p,s):[]).forEach(function(x){if(x.lg==='tpl')d=x;});}catch(e){d=null;}V.mine=d?d.team:null;}
var st=[];
try{st=arr(P.standings(p,comp.key));}catch(e){st=[];}
var list=st.map(function(r){return[r.ref,r.p,r.w,r.l,r.t|0,r.nr|0,r.pts,num(r.nrr,0)];});
V.rounds=arr(comp.schedule).length;
V.played=arr(comp.played).filter(Boolean).length;
var left=[];
arr(comp.schedule).forEach(function(pairs,r){if(!comp.played[r])arr(pairs).forEach(function(pr){left.push(pr);});});
V.rows=rowsOf(p,list,V.mine,V.played>0?marksOf(L,list,left,V.adv):null);
var ko=isObj(comp.ko)?comp.ko:null,res=ko&&isObj(ko.res)?ko.res:{},po=[];
if(C&&ko&&ko.fmt){
var Pf=C.playoff(ko.fmt),place=function(n){return V.played>=V.rounds&&list[n-1]?list[n-1][0]:null;};
if(Pf)Pf.days.forEach(function(ids){ids.forEach(function(id){var sd=C.sides(ko.fmt,id,place,res);if(sd[0]&&sd[1])po.push({id:id,st:Pf.m[id].st,a:sd[0],b:sd[1],w:res[id]?res[id].w:null});});});
}
V.playoff=poView(p,po,V.mine);
V.status=comp.done?'done':V.played>=V.rounds?'playoffs':V.played>0?'current':'upcoming';
if(comp.done&&comp.champion){
V.ch=comp.champion;V.chName=sideName(comp.champion,p);
V.ru=res.f&&res.f.l?res.f.l:comp.runnerUp||null;V.ruName=V.ru?sideName(V.ru,p):'';
}
return V;
}

function keptView(p,L,s,line){
var V=base(p,L,s);
V.real=true;V.kept=true;V.status='done';V.played=V.rounds;
V.ch=line[2];V.chName=sideName(line[2],p);V.ru=line[3]||null;V.ruName=line[3]?sideName(line[3],p):'';
return V;
}
function view(p,L,s,wk){
var cur=seasonOf(p),comp=s===cur?compOf(p,L):null;
var V;
if(comp)V=realView(p,L,s,comp);
else{
var line=s<cur?honLine(p,L.id,s):null;
V=line?keptView(p,L,s,line):drawnView(p,L,s,s<cur?48:wk);
}
if(s>1){var c=LW.champion(p,L.id,s-1);V.defending=c?{ref:c.ref,name:c.name}:null;}
V.first=Math.max(1,firstOf(p,L));
return V;
}
LW.now=function(p,id,o){
var L=lgOf(id);
if(!p|| !L|| !liveIn(p,L,seasonOf(p)))return null;
try{return view(p,L,seasonOf(p),o&&o.week?num(o.week,1):weekOf(p));}catch(e){if(root.console)console.warn('[TC.LeagueWorld] now',e);return null;}
};
LW.edition=function(p,id,s){
var L=lgOf(id),cur=seasonOf(p);
s=num(s,cur)|0;
if(!p|| !L||s<1||s>cur|| !liveIn(p,L,s))return null;
try{return view(p,L,s,s<cur?48:weekOf(p));}catch(e){if(root.console)console.warn('[TC.LeagueWorld] edition',e);return null;}
};
LW.champion=function(p,id,s){
var L=lgOf(id),cur=seasonOf(p);
if(!p|| !L|| !(s>=1)||s>cur|| !liveIn(p,L,s))return null;
var line=honLine(p,id,s);
if(line)return{ref:line[2],name:sideName(line[2],p),ru:line[3]||null,ruName:line[3]?sideName(line[3],p):'',real:true};
if(s===cur){
var comp=compOf(p,L);
if(comp)return comp.done&&comp.champion?{ref:comp.champion,name:sideName(comp.champion,p),ru:null,ruName:'',real:true}:null;
if(weekOf(p)<=L.weeks[1])return null;
}
try{var E=draw(p,L,s);return E.ch?{ref:E.ch,name:sideName(E.ch,p),ru:E.ru,ruName:sideName(E.ru,p),real:false}:null;}catch(e){return null;}
};
LW.roll=function(p,id,n){
var L=lgOf(id),cur=seasonOf(p),out=[];
if(!p|| !L)return out;
n=num(n,ROLL);
for(var s=cur;s>=1&&out.length<n;s--){
var c=LW.champion(p,id,s);
if(!c)continue;
var line=honLine(p,id,s),f=line&&line[4]?str(line[4]):'',m= /^([A-Z]+?)(\d*)$/.exec(f);
var code=m?m[1]:'',pos=m&&m[2]? +m[2]:0;
if(!line&&s===cur){var comp=compOf(p,L);if(comp&&comp.you&&comp.done)code=comp.champion===comp.you?'W':'';}
out.push({s:s,ch:c.ref,chName:c.name,ru:c.ru,ruName:c.ruName,fin:code,finText:code?(FIN_TEXT[code]||(pos?ordinal(pos)+' IN THE TABLE':'')):'',you:code==='W',real:c.real});
}
return out;
};
function ordinal(n){var s=['TH','ST','ND','RD'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
LW.order=function(p){
var all=leagues().filter(function(L){return(!womenOf(p)||L.women)&&liveIn(p,L,seasonOf(p));}),s=seasonOf(p),mine={},PLg=TC.ProLeagues;
try{(PLg&&PLg.deals?PLg.deals(p,s):[]).forEach(function(d){mine[d.lg]=1;});}catch(e){mine={};}
var home=function(L){return p&&L.hosts.indexOf(p.nation)>=0?1:0;};
return all.slice().sort(function(a,b){
return(mine[b.id]?1:0)-(mine[a.id]?1:0)||home(b)-home(a)||a.weeks[0]-b.weeks[0]||(a.id<b.id? -1:1);
});
};
LW.mine=function(p){
var s=seasonOf(p),out=[],PLg=TC.ProLeagues;
try{(PLg&&PLg.deals?PLg.deals(p,s):[]).forEach(function(d){out.push(d.lg);});}catch(e){out=[];}
return out;
};


function recOf(p){return p&&isObj(p.lg)&&isObj(p.lg.rec)?p.lg.rec:null;}
LW.record=function(p,id){
var R=recOf(p),r=R&&Array.isArray(R[id])?R[id]:null;
if(!r)return null;
var pots=arr(p.awards).filter(function(a){return isObj(a)&&str(a.id).indexOf('tour:'+id+':pot:')===0;}).length;
return{seasons:r[0]|0,m:r[1]|0,runs:r[2]|0,wkts:r[3]|0,titles:r[4]|0,finals:r[5]|0,pots:pots,
bestRuns:r[6]>0?[r[6]|0,r[7]|0]:null,bestWkts:r[8]>0?[r[8]|0,r[9]|0]:null};
};
LW.records=function(p,id){
var L=lgOf(id),cur=seasonOf(p);
if(!p|| !L)return null;
var best={runs:null,wkts:null};
for(var s=Math.max(1,cur-RECS+1,firstOf(p,L));s<=cur;s++){
if(honLine(p,id,s)&&honLine(p,id,s)[4])continue;
if(s===cur&&(compOf(p,L)||weekOf(p)<=L.weeks[1]))continue;
var E=null;
try{E=draw(p,L,s);}catch(e){E=null;}
if(!E|| !awOf(p,L,E))continue;
if(!best.runs||E.aw.bat.v>best.runs.v)best.runs={v:E.aw.bat.v,name:E.aw.bat.name,sideName:E.aw.bat.sideName,s:s,you:false};
if(!best.wkts||E.aw.bowl.v>best.wkts.v)best.wkts={v:E.aw.bowl.v,name:E.aw.bowl.name,sideName:E.aw.bowl.sideName,s:s,you:false};
}
var me=LW.record(p,id);
if(me&&me.bestRuns&&(!best.runs||me.bestRuns[0]>best.runs.v))best.runs={v:me.bestRuns[0],name:str(p.name),sideName:'',s:me.bestRuns[1],you:true};
if(me&&me.bestWkts&&(!best.wkts||me.bestWkts[0]>best.wkts.v))best.wkts={v:me.bestWkts[0],name:str(p.name),sideName:'',s:me.bestWkts[1],you:true};
return best.runs||best.wkts?best:null;
};
LW.honours=function(p){
var R=recOf(p),out=[];
if(!R)return out;
leagues().forEach(function(L){
var r=LW.record(p,L.id);
if(!r)return;
out.push({lg:L.id,name:nameOf(L),short:shortOf(L),titles:r.titles,finals:r.finals,pots:r.pots,seasons:r.seasons,best:r.titles?'W':r.finals?'F':''});
});
return out;
};


var LISTEN=[];
LW.on=function(fn){if(typeof fn==='function'&&LISTEN.indexOf(fn)<0)LISTEN.push(fn);return fn;};
LW.off=function(fn){var i=LISTEN.indexOf(fn);if(i>=0)LISTEN.splice(i,1);};
function finishOf(p,L,comp,team){
var C=Cmp(),res=comp.ko&&isObj(comp.ko.res)?comp.ko.res:{},pos=0,st=[];
try{st=arr(Pro().standings(p,comp.key));}catch(e){st=[];}
st.forEach(function(r,i){if(r.ref===team)pos=i+1;});
if(comp.champion===team)return{fin:'W',pos:pos};
if(res.f&&res.f.l===team)return{fin:'F',pos:pos};
for(var k in res)if(res[k]&&(res[k].w===team||res[k].l===team))return{fin:'PO',pos:pos};
return{fin:'LS',pos:pos};
}
LW.closeSeason=function(p){
var out=[];
if(!p|| !p.cur|| !isObj(p.lg)||p.lg.v!==1)return out;
var s=seasonOf(p),cs=isObj(p.cur.compStats)?p.cur.compStats:{};
leagues().forEach(function(L){
var comp=compOf(p,L),st=cs[L.id];
if(!comp|| !isObj(st)|| !(st.games>0))return;
var team=comp.you||null;
if(L.id==='tpl'){var dd=null;try{arr(TC.ProLeagues.deals(p,s)).forEach(function(x){if(x.lg==='tpl')dd=x;});}catch(e){dd=null;}team=dd?dd.team:null;}
if(!team)return;
if(!isObj(p.lg.rec))p.lg.rec={};
var r=Array.isArray(p.lg.rec[L.id])&&p.lg.rec[L.id].length===11?p.lg.rec[L.id]:[0,0,0,0,0,0,0,0,0,0,0];
if(r[10]===s)return;
var f=comp.done?finishOf(p,L,comp,team):{fin:'LS',pos:0},runs=num(st.runs,0)|0,wk=num(st.wkts,0)|0;
r[0]++;r[1]+=st.games|0;r[2]+=runs;r[3]+=wk;
if(f.fin==='W')r[4]++;
if(f.fin==='W'||f.fin==='F')r[5]++;
if(runs>r[6]){r[6]=runs;r[7]=s;}
if(wk>r[8]){r[8]=wk;r[9]=s;}
r[10]=s;
p.lg.rec[L.id]=r;
var x={kind:'season',lg:L.id,name:nameOf(L),season:s,team:team,teamName:sideName(team,p),fin:f.fin,pos:f.pos,won:f.fin==='W',final:f.fin==='W'||f.fin==='F',
m:st.games|0,runs:runs,wkts:wk};
out.push(x);
LISTEN.forEach(function(fn){try{fn(x,p);}catch(e){if(root.console)console.warn('[TC.LeagueWorld] listener',e);}});
});
return out;
};

LW.defending=function(p,id,s){var c=s>1?LW.champion(p,id,s-1):null;return c?{ref:c.ref,name:c.name}:null;};
LW._draw=function(p,id,s){var L=lgOf(id);return L?draw(p,L,s):null;};
LW._reset=function(){CACHE={};CACHE_N=0;CACHE_ID=null;};
LW.SHAPE=SHAPE;
LW.RECS=RECS;
LW.ROLL=ROLL;
TC.LeagueWorld=LW;
})(typeof window!=='undefined'?window:globalThis);
