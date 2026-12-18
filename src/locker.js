



















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.locker.v1';
var PRO_KEYS=['tonk.pro.v1','tonk.pro.v1.s2','tonk.pro.v1.s3'],MGR_KEYS=['tonk.mgr.v1','tonk.mgr.v1.s2','tonk.mgr.v1.s3'];

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function arr(v){return Array.isArray(v)?v:[];}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:(d===undefined?0:d);}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function parse(t){if(typeof t!=='string'|| !t)return null;try{var o=JSON.parse(t);return isObj(o)?o:null;}catch(e){return null;}}
function storageOf(s){
if(s&&typeof s.getItem==='function')return s;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{return root.localStorage||null;}catch(e2){return null;}
}
function read(S,k){try{return parse(S?S.getItem(k):null);}catch(e){return null;}}
function isCheat(p){return!!(p&&(isObj(p.cheat)||p.cheat===true));}


function sumLines(lines){
var t={m:0,runs:0,c50:0,c100:0,c150:0,c200:0,sixes:0,wkts:0,w5:0,w10:0,ct:0,st:0,dh:0};
for(var k in lines){
if(!has(lines,k)|| !isObj(lines[k]))continue;
var L=lines[k],b=isObj(L.bat)?L.bat:{},w=isObj(L.bowl)?L.bowl:{};
t.m+=num(L.m);t.runs+=num(b.runs);t.c50+=num(b.c50);t.c100+=num(b.c100);t.c150+=num(b.c150);t.c200+=num(b.c200);
t.sixes+=num(b.sixes);t.wkts+=num(w.wkts);t.w5+=num(w.w5);t.w10+=num(w.w10);
t.ct+=num(L.ct);t.st+=num(L.st);t.dh+=num(L.dh);
}
return t;
}
function cntSum(B,ty){var c=B&&isObj(B.cnt)&&isObj(B.cnt[ty])?B.cnt[ty]:null,n=0;if(c)for(var f in c)if(has(c,f))n+=num(c[f]);return n;}

function proFacts(p){
if(!isObj(p)||isCheat(p))return null;
var st=isObj(p.stats)?p.stats:{},T=sumLines(isObj(st.lines)?st.lines:{}),B=isObj(p.book)?p.book:null,R=isObj(p.records)?p.records:{};
var F={h50:T.c50+T.c100,h100:T.c100,runs:T.runs,wkts:T.wkts,w5:T.w5,w10:T.w10,dh:T.dh,ct:T.ct};
var hs=isObj(R.hs)?num(R.hs.runs):0;
F.hs=hs;

var n150=0;
['150','200','250','300','400','500','600','700','800','900','1000'].forEach(function(ty){n150+=cntSum(B,ty);});
F.h150=Math.max(T.c150,hs>=150?1:0,n150);
F.h200=Math.max(T.c200,hs>=200?1:0);

var fast=0,FR=isObj(R.fastest)?R.fastest:{};
for(var k in FR)if(has(FR,k)&&isObj(FR[k])&&isObj(FR[k].f100)){var b=num(FR[k].f100.balls,0);if(b>0&&(!fast||b<fast))fast=b;}
F.fast100=fast;

var S=isObj(st.seasons)?st.seasons:{},sr=0,ss=0;
for(var sn in S)if(has(S,sn)&&isObj(S[sn])){var t=sumLines(S[sn]);sr=Math.max(sr,t.runs);ss=Math.max(ss,t.sixes);}
F.seasonRuns=sr;F.seasonSixes=ss;
F.hats=cntSum(B,'hat');
F.keeperDis=p.keeper===true?T.ct+T.st:0;
var bc=B&&isObj(B.bests)?B.bests.ct:null;
F.catchesMatch=isObj(bc)?num(bc.v):num(bc);
var caps=p.intl&&isObj(p.intl.caps)?p.intl.caps:{},nc=0,capped=false;
for(var f in caps)if(has(caps,f)&&caps[f]){capped=true;nc+=num(caps[f].matches);}
F.capped=capped?1:0;F.caps=nc;

var chl=isObj(p.challenge)?p.challenge:null;
if(chl&&chl.won&&typeof chl.reward==='string'){F['ch_'+chl.id]=1;F['rw_'+chl.reward]=1;}
var cp=isObj(p.captaincy)?p.captaincy:null;
F.captain=cp&&((isObj(cp.roles)&&Object.keys(cp.roles).length)||arr(cp.history).length)?1:0;
var wc=0,pots=0;
arr(p.awards).forEach(function(a){
if(!isObj(a))return;
if(a.kind==='team'&&(a.event==='odiwc'||a.event==='t20wc'))wc++;
if(/^pots:/.test(String(a.id||'')))pots++;
});
F.wc=wc;F.pots=pots;
var rk=isObj(p.rank)?p.rank:{};
F.no1=(isObj(rk.bat)&&rk.bat.best===1)||(isObj(rk.bowl)&&rk.bowl.best===1)||(p.flags&&(p.flags.top1bat||p.flags.top1bowl))?1:0;
var Sy=isObj(p.stories)?p.stories:{},ret=isObj(Sy.retire)?Sy.retire:null;
F.hof=ret&&isObj(ret.hof)&&ret.hof.level&&ret.hof.level!=='club'?1:0;
var won=0,lost=0;
arr(Sy.pastRivals).forEach(function(r){
var why=r&&isObj(r.ended)?r.ended.why:null;
if(why==='won'||(why==='dropped'&&r.kind!=='selection'))won++;
if(why==='lost')lost++;
});
F.rivalWon=won;F.rivalLost=lost;
var hw=0;
if(B&&isObj(B.out))for(var fo in B.out)if(has(B.out,fo)&&isObj(B.out[fo]))hw+=num(B.out[fo].hit_wicket);
if(isObj(p.pstat)&&isObj(p.pstat.bat)&&isObj(p.pstat.bat.out))hw=Math.max(hw,num(p.pstat.bat.out.hit_wicket));
F.hitwkt=hw;
var six=isObj(p.pstat)&&isObj(p.pstat.bat)&&isObj(p.pstat.bat.six)?num(p.pstat.bat.six.m):0;
F.longest=six;
return F;
}
function mgrFacts(m){
if(!isObj(m)||isCheat(m))return null;
var L=isObj(m.legacy)?m.legacy:{},rec=isObj(m.record)?m.record:{},F={};
F.seasons=Math.max(arr(L.seasons).length,Math.max(0,num(m.season,1)-1));
F.w=num(rec.w);F.m=num(rec.m);
F.winRate=F.m>=100?Math.round(F.w*100/F.m):0;
var tr=arr(m.trophies);
F.titles=tr.length;
F.ups=num(L.ups);
var by={},dbl=0;
tr.forEach(function(t){
if(!isObj(t))return;
var k=t.season+'|'+(t.team||''),o=by[k]||(by[k]={});
o[t.kind==='league'?'league':'cup']=1;
if(o.league&&o.cup)dbl=1;
});
F.dbl=dbl;
var unb=0;
arr(L.seasons).forEach(function(s){var r=s&&s.res;if(Array.isArray(r)&&num(r[0])>=5&&num(r[2])===0)unb=1;});
F.unbeaten=unb;
var pr=m.dyn&&isObj(m.dyn.products)?m.dyn.products:{},ac=0;
for(var id in pr)if(has(pr,id)&&isObj(pr[id])&&pr[id].cap)ac++;
F.academy=ac;
return F;
}
function maxInto(dst,src){if(!src)return;for(var k in src)if(has(src,k))dst[k]=Math.max(num(dst[k]),num(src[k]));}

function facts(storage){
var S=storageOf(storage),F={pro:{},mgr:{},modes:{},track:{}};
PRO_KEYS.forEach(function(k){maxInto(F.pro,proFacts(read(S,k)));});
MGR_KEYS.forEach(function(k){maxInto(F.mgr,mgrFacts(read(S,k)));});


var hof=null;
try{hof=S?JSON.parse(S.getItem('tonk.pro.hof.v1')||'null'):null;}catch(e){hof=null;}
if(Array.isArray(hof)&&hof.some(function(h){return isObj(h)&& !h.cheat&&h.level&&h.level!=='club';}))F.pro.hof=1;
var lg=read(S,'tonk.ledger.v1');
if(lg&&isObj(lg.t)&&isObj(lg.t.bat)&&isObj(lg.t.bat.six))F.pro.longest=Math.max(num(F.pro.longest),num(lg.t.bat.six.m));

var md=read(S,'tonk.modes.v1')||{},sm=isObj(md.smash)?md.smash:{},best=isObj(sm.best)?sm.best:{};
F.modes.smashBrutalGold=['balls:hard','timed:hard','outs:hard'].some(function(k){return isObj(best[k])&&best[k].medal==='gold';})?1:0;
F.modes.longest=Math.max(arr(sm.board).length&&isObj(sm.board[0])?num(sm.board[0].d):0,num(F.pro.longest));
var cup=isObj(md.cup)?md.cup:{};
F.modes.cupHard=arr(cup.history).some(function(h){return isObj(h)&&h.finish==='Champions'&&h.df==='hard';})?1:0;
F.modes.pnp=isObj(md.pnp)?num(md.pnp.played):0;
var sc=read(S,'tonk.scenarios.v1')||{},sb=isObj(sc.best)?sc.best:{},lib=TC.Scenarios&&Array.isArray(TC.Scenarios.LIBRARY)?TC.Scenarios.LIBRARY:[];
F.modes.scenAll=lib.length&&lib.every(function(s){return s&&isObj(sb[s.id])&&num(sb[s.id].stars)>=3;})?1:0;
var dl=read(S,'tonk.daily.v1'),dc=isObj(sc.daily)?sc.daily:{};
F.modes.streak=Math.max(dl&&isObj(dl.s)?Math.max(num(dl.s.top),num(dl.s.n)):0,num(dc.top),num(dc.run));
var tk=read(S,KEY)||{};
F.track={ducks3:num(tk.ducks3),bowled3:num(tk.bowled3),leaves:num(tk.leaves),carry:num(tk.carry),allround:num(tk.allround)};

F.season={};
var ss=read(S,'tonk.seasons.v1'),si=ss&&isObj(ss.s)?ss.s:{};
for(var sk in si)if(has(si,sk)&&isObj(si[sk])&&si[sk].done&& /-\d{4}$/.test(sk))F.season[sk.slice(0,-5)]=1;
return F;
}


function r(how,need,of){return{how:how,need:need,of:of};}
var RULES={
helmet_e_fifty:r('Score a fifty in a Pro Career.',1,function(F){return F.pro.h50;}),
helmet_e_ton:r('Score a hundred in a Pro Career.',1,function(F){return F.pro.h100;}),
helmet_e_tons10:r('Score 10 hundreds in one Pro Career.',10,function(F){return F.pro.h100;}),
stumps_e_tons25:r('Score 25 hundreds in one Pro Career.',25,function(F){return F.pro.h100;}),
stumps_e_150:r('Score 150 in an innings.',1,function(F){return F.pro.h150;}),
helmet_e_double:r('Score 200 in an innings.',1,function(F){return F.pro.h200;}),
helmet_e_triple:r('Score 300 in an innings.',300,function(F){return F.pro.hs;}),
stumps_e_power:r('Score a hundred in under 40 balls.',1,function(F){return F.pro.fast100>0&&F.pro.fast100<40?1:0;}),
helmet_e_sixes:r('Hit 50 sixes in one season.',50,function(F){return F.pro.seasonSixes;}),
stumps_e_1000:r('Score 1,000 runs in one season.',1000,function(F){return F.pro.seasonRuns;}),
helmet_e_10k:r('Score 10,000 runs in one Pro Career.',10000,function(F){return F.pro.runs;}),

helmet_e_1000:r('Score 1,000 runs in one Pro Career.',1000,function(F){return F.pro.runs;}),
stumps_e_carry:r('Carry your bat: open the batting and be not out when your side is all out.',1,function(F){return F.track.carry;}),
helmet_e_50w:r('Take 50 wickets in one Pro Career.',50,function(F){return F.pro.wkts;}),
helmet_e_allround:r('Score a fifty and take three wickets in the same match.',1,function(F){return F.track.allround;}),
helmet_e_ct50:r('Take 50 catches in one Pro Career.',50,function(F){return F.pro.ct;}),
stumps_e_streak7:r('Keep a 7-day daily streak.',7,function(F){return F.modes.streak;}),
stumps_e_100m:r('Hit a six over 100 metres.',100,function(F){return F.modes.longest;}),
stumps_e_fivefor:r('Take five wickets in an innings.',1,function(F){return F.pro.w5;}),
stumps_e_100w:r('Take 100 wickets in one Pro Career.',100,function(F){return F.pro.wkts;}),
helmet_e_300w:r('Take 300 wickets in one Pro Career.',300,function(F){return F.pro.wkts;}),
stumps_e_hattrick:r('Take a hat-trick.',1,function(F){return F.pro.hats;}),
helmet_e_hats3:r('Take three hat-tricks in one Pro Career.',3,function(F){return F.pro.hats;}),
helmet_e_ten:r('Take ten wickets in a match.',1,function(F){return F.pro.w10;}),
stumps_e_bowled3:r('Bowl three batters in one over.',1,function(F){return F.track.bowled3;}),
helmet_e_keeper:r('Make 100 dismissals as a wicketkeeper.',100,function(F){return F.pro.keeperDis;}),
stumps_e_catches:r('Take five catches in a match.',5,function(F){return F.pro.catchesMatch;}),
stumps_e_direct:r('Run out 10 batters with a direct hit.',10,function(F){return F.pro.dh;}),
helmet_e_cap:r('Play for your country.',1,function(F){return F.pro.capped;}),
helmet_e_caps50:r('Win 50 caps for your country.',50,function(F){return F.pro.caps;}),
helmet_e_caps100:r('Win 100 caps for your country.',100,function(F){return F.pro.caps;}),
helmet_e_captain:r('Captain a side in a Pro Career.',1,function(F){return F.pro.captain;}),
helmet_e_wc:r('Win a World Cup in a Pro Career.',1,function(F){return F.pro.wc;}),
helmet_e_no1:r('Reach No. 1 in the world rankings.',1,function(F){return F.pro.no1;}),
helmet_e_hof:r('Make the Hall of Fame.',1,function(F){return F.pro.hof;}),
stumps_e_pots:r('Win Player of the Series five times.',5,function(F){return F.pro.pots;}),
stumps_e_rival:r('Beat a rival in a Pro Career.',1,function(F){return F.pro.rivalWon;}),
stumps_e_rivallost:r('Lose a rivalry for a place in the side.',1,function(F){return F.pro.rivalLost;}),
helmet_e_mgr10:r('Manage 10 seasons.',10,function(F){return F.mgr.seasons;}),
stumps_e_mgr100:r('Win 100 matches as a manager.',100,function(F){return F.mgr.w;}),
helmet_e_mgr50:r('Win half your matches over 100 as a manager.',50,function(F){return F.mgr.winRate;}),
stumps_e_title:r('Win a title as a manager.',1,function(F){return F.mgr.titles;}),
stumps_e_promo:r('Win promotion as a manager.',1,function(F){return F.mgr.ups;}),
helmet_e_mgrdbl:r('Win the league and a cup in the same season.',1,function(F){return F.mgr.dbl;}),
helmet_e_unbeaten:r('Go a whole season unbeaten as a manager.',1,function(F){return F.mgr.unbeaten;}),
stumps_e_academy:r('See 10 of your academy players capped.',10,function(F){return F.mgr.academy;}),
helmet_e_streak30:r('Keep a 30-day daily streak.',30,function(F){return F.modes.streak;}),
stumps_e_stars:r('Get three stars on every challenge.',1,function(F){return F.modes.scenAll;}),
helmet_e_smash:r('Win gold at Six Smash on BRUTAL.',1,function(F){return F.modes.smashBrutalGold;}),
stumps_e_cup:r('Win the World Cup in Play Now on BRUTAL.',1,function(F){return F.modes.cupHard;}),
stumps_e_long6:r('Hit a six over 120 metres.',120,function(F){return F.modes.longest;}),
stumps_e_pnp:r('Play 100 matches of Pass & Play.',100,function(F){return F.modes.pnp;}),
stumps_e_duck:r('Get out first ball three innings in a row.',1,function(F){return F.track.ducks3;}),
stumps_e_hitwkt:r('Get out hit wicket.',1,function(F){return F.pro.hitwkt;}),
helmet_e_leave:r('Leave 50 balls in Pro Career matches.',50,function(F){return F.track.leaves;}),

helmet_c_lasttour:r('Win the ONE LAST TOUR career challenge.',1,function(F){return F.pro.rw_helmet_c_lasttour;}),
stumps_c_eleven:r('Win THE NUMBER ELEVEN career challenge.',1,function(F){return F.pro.rw_stumps_c_eleven;}),
stumps_c_recall:r('Win the DROPPED AFTER ONE TEST career challenge.',1,function(F){return F.pro.rw_stumps_c_recall;}),
stumps_c_province:r('Win THE PROVINCE PRO career challenge.',1,function(F){return F.pro.rw_stumps_c_province;}),
helmet_c_skipper:r('Win the CAPTAIN AT 24 career challenge.',1,function(F){return F.pro.rw_helmet_c_skipper;}),
stumps_c_late:r('Win THE LATE STARTER career challenge.',1,function(F){return F.pro.rw_stumps_c_late;}),
helmet_c_wonder:r('Win THE WONDERKID career challenge.',1,function(F){return F.pro.rw_helmet_c_wonder;}),
helmet_c_prodigy:r('Win THE CHOSEN PRODIGY career challenge.',1,function(F){return F.pro.rw_helmet_c_prodigy;}),

helmet_s_tests:r('Finish THE SUMMER OF TESTS: its three Test goals, any year from 3 Dec to 31 Jan.',1,function(F){return(F.season||{})['summer-tests'];}),
helmet_cheater:{how:'Start a cheat career.',need:1,of:null,cheat:true},
stumps_cheater:{how:'Start a cheat career.',need:1,of:null,cheat:true}
};

function progress(id,F){
var R=RULES[id];
if(!R)return null;
if(!R.of)return{have:0,need:R.need,done:false};
var have=0;
try{have=Math.max(0,Math.floor(num(R.of(F||facts()),0)));}catch(e){have=0;}
return{have:Math.min(have,R.need),need:R.need,done:have>=R.need};
}
function coins(o){return(o&&o.coins)||TC.Coins||null;}

function check(o){
o=o||{};
var C=coins(o),out=[];
if(!C||typeof C.grantItem!=='function')return out;
if(typeof C.ready==='function'&& !C.ready())return out;
var F=facts(o.storage);
for(var id in RULES){
if(!has(RULES,id)||RULES[id].cheat)continue;
if(typeof C.owns==='function'&&C.owns(id))continue;
var pr=progress(id,F);
if(pr&&pr.done){var g=C.grantItem(id,'earned');if(g&&g.ok)out.push(id);}
}
if(out.length){try{if(TC.Events&&TC.Events.emit)TC.Events.emit('locker:earned',{ids:out.slice(),pro: !!o.pro});}catch(e){}}
return out;
}

function view(F){
var C=coins(),list=C&&typeof C.locker==='function'?C.locker():[];
F=F||facts();
return list.map(function(it){
var R=RULES[it.id]||{how:'',need:1},pr=progress(it.id,F)||{have:0,need:1};
it.how=R.how;it.have=it.owned?R.need:pr.have;it.need=R.need;it.done= !!it.owned;
return it;
});
}


function trackLoad(S){var t=read(S,KEY);return isObj(t)?t:{v:1,run:{},ducks3:0,bowled3:0,leaves:0,carry:0,allround:0};}
function trackSave(S,t){try{if(S&&typeof S.setItem==='function')S.setItem(KEY,JSON.stringify(t));}catch(e){}}

function onMatch(p,fm,o){
o=o||{};
if(!isObj(p)||isCheat(p)|| !fm)return[];
var S=storageOf(o.storage),t=trackLoad(S),pid=fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id,A=TC.Achievements,F=null;
try{F=A&&typeof A.facts==='function'?A.facts(fm,pid):null;}catch(e){F=null;}
if(!isObj(t.run))t.run={};
var id=String(p.id||'p'),run=num(t.run[id]);
if(F&&F.played){
F.bat.forEach(function(b){if(b.out&&b.runs===0&&b.balls<=1){run++;if(run>=3)t.ducks3=1;}else if(b.balls>0||b.out)run=0;});
t.run[id]=run;
}

if(F&&F.played){
var best=0;
F.bat.forEach(function(b){if(b.runs>best)best=b.runs;});
if(best>=50&&num(F.bowl&&F.bowl.wkts)>=3)t.allround=1;
}

if(carried(fm,pid))t.carry=1;

var per={};
arr(fm.log).forEach(function(e){
if(!e||e.b!==pid||e.w!=='bowled')return;
var k=e.i+':'+parseInt(String(e.ball||'0'),10);
per[k]=(per[k]||0)+1;
if(per[k]>=3)t.bowled3=1;
});
trackSave(S,t);
o.pro=true;
return check(o);
}


function carried(fm,pid){
var any=false;
arr(fm&&fm.innings).forEach(function(inn){
var bs=inn&&arr(inn.batters),me= -1,outs=0;
if(!bs||bs.length<2)return;
bs.forEach(function(b,i){
if(!b|| !b.player)return;
if(b.player.id===pid)me=i;
else if(b.out)outs++;
});
if(me>=0&&me<2&& !bs[me].out&&outs>=bs.length-1&&num(bs[me].balls)>0)any=true;
});
return any;
}

function onBall(ev,o){
o=o||{};
if(!ev||ev.full!=='pro'|| !ev.batting||ev.bot)return;
var Ch=TC.Cheat;
try{if(Ch&&typeof Ch.active==='function'&&Ch.active())return;}catch(e){return;}

var L=ev.log,left= !!L&&ev.mode!=='nets'&& !L.pressed&& !L.early&&(ev.events||[]).indexOf('wicket')<0;
if(!left)return;
var S=storageOf(o.storage),t=trackLoad(S);
t.leaves=num(t.leaves)+1;
trackSave(S,t);
if(t.leaves===50)check(o);
}


(function wire(){
var E=TC.Events;
if(E&&typeof E.on==='function')E.on('pro:match',function(p,fm){try{onMatch(p,fm);}catch(e){}});


var due=0;
function soon(ms){if(due||typeof setTimeout!=='function')return;due=setTimeout(function(){due=0;try{check();}catch(e){}},ms||4000);}
if(E&&typeof E.on==='function'){E.on('mgr:save',function(){soon(6000);});E.on('daily:record',function(){soon(3000);});}
var Sv=TC.Saves;
try{var pr=Sv&&typeof Sv.ready==='function'?Sv.ready():null;if(pr&&typeof pr.then==='function')pr.then(function(){soon(5000);},function(){});}catch(e){}
var G=TC.Game;
if(G&&typeof G.on==='function')G.on('ball_live',function(ev){try{onBall(ev);}catch(e){}});
})();

TC.Locker={KEY:KEY,RULES:RULES,facts:facts,proFacts:proFacts,mgrFacts:mgrFacts,progress:progress,check:check,view:view,onMatch:onMatch,onBall:onBall};
})(typeof window!=='undefined'?window:globalThis);
