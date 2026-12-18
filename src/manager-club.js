






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var MG=TC.Manager;
if(!MG|| !MG._x)return;
var X=MG._x,T0=X.TUNE,num=X.num,clamp=X.clamp,isObj=X.isObj,has=X.has,clone=X.clone,hash=X.hash;








var TUNE={
haggle:{rounds:3,star:1.1,room:[0.04,0.1,0.06],roomMin:0.02,roomMax:0.18,starRoom:0.5,noise:0.02,fee:[0.05,0.1,0.05],feeMax:0.2,
len:{short:0.04,long:0.02},insult:0.2,step:0.5,vet:33,young:23,mood:{lowball: -3,walk: -10,agreed:2},patience:2},


loan:{maxOut:3,share:0.5,len:4,coverMin:2,coverMax:6,mood:4},

cover:{long:3,key:7},


plan:{retire:[0.06,0.15],ready:4,leave:19}
};

var RETIRE=[[29,0.002],[30,0.006],[31,0.015],[32,0.03],[33,0.06],[34,0.1],[35,0.16],[36,0.25],[37,0.36],[38,0.5],[39,0.65],[99,0.8]];
(function(){
var O=TC.ManagerTune&&TC.ManagerTune.club;
if(!isObj(O))return;
(function merge(into,from){for(var k in from)if(has(from,k)){if(isObj(from[k])&&isObj(into[k]))merge(into[k],from[k]);else into[k]=from[k];}})(TUNE,O);
})();


var WORDS={
patience:['WALKED','CHECKING THE CLOCK','LISTENING','IN NO HURRY'],
player:{
accept:['Done. {He} signed before you\'d finished the sentence.','{His} agent says yes.','Agreed. {He} shook your hand on it.'],
counter:['{His} agent says {wage} a season, and not a penny under.','{He}\'d like {wage} a season, and a parking space at the ground.',
'{His} agent has written {wage} on a napkin and slid it across the table.'],
final:['Final offer: {wage} a season, {len}. {His} agent has put {his} coat on.','{His} agent says {wage}, {len}, is the last number.'],
walk:['{He}\'s walked away from the table.','{His} agent has stopped answering the phone.','Talks are off. {He} said it wasn\'t about the money.'],
insult:'That offer was read out in {his} dressing room. Twice. ',
oneYear:'One year only. {He} knows {his} knees are not getting any younger. ',
long:'{He} wants three years. {His} mum has read the small print. '
},
club:{
counter:['{club} want {fee} for {him}. Their chairman won\'t budge.','{club} say {fee}. They\'ve had a valuation done.'],
final:['{club}\'s last word is {fee}. The chairman has left the room.'],
walk:['{club} have hung up.','{club} have stopped returning calls.']
},
renew:{
accept:['{He} signs on. {He} had a pen ready, just in case.','Agreed. {He} stays.'],
counter:['{He} wants {wage} a season to stay. {He}\'s been reading about other people\'s contracts.','{He}\'d stay for {wage} a season.'],
final:['{His} last word: {wage} a season, {len}. Then {he} is looking elsewhere.'],
walk:['{He} won\'t sign again. {He} goes when the season ends.','No deal. {He}\'s started saying goodbyes around the club.'],
letGo:['You thanked {him} for everything. {He} goes when the season ends.']
},
ask:['The assistant paid what {he} asked. It took four minutes.','The assistant didn\'t haggle and paid the asking price.'],
loanOut:['{player} goes on loan to {team} for the season. {He} has been promised games, and a lift.','{player} joins {team} on loan until the season\'s end.'],
loanIn:['{player} arrives on loan from {team} for {n} matches. We pay half {his} wages.','{player} is with us on loan from {team} for {n} matches.'],
loanBack:['{player}\'s loan is over. {He} has gone back to {team} with a thank-you card.'],
loanHome:['{player} is back from {team}: {m} {matches} there. {He}\'s played well there.'],
coverOpen:['INJURY COVER: {player} is out for {n} matches. The board allows one replacement outside the window.'],
coverShut:['The injury cover for {player} has lapsed. {He} is fit again, and the board has remembered the budget.'],
plan:{
retireLikely:'Likely to retire at the season\'s end. Line up {his} replacement now.',
retireLikelyKid:'Likely to retire at the season\'s end. {kid} is the one to bring through.',
retirePossible:'Thinking about the garden. If {he} stays, offer one year, not three.',
endingOld:'Contract ends at {age}. {He} will want one year. Decide before the review does.',
endingFringe:'Contract ends and {he} hardly plays. Let it run down, or loan {him} out first.',
ending:'Contract ends. {He} asks {wage} a season: open talks early.',
endingAgreed:'Renewed already: {wage} a season, {len}.',
endingWalked:'Talks failed. {He} goes when the season ends.',
asked:'Wants to talk. Answer {him} before the season ends, or {he} goes for nothing.',
unhappy:'Unhappy. Pick {him}, talk to {him}, or loan {him} out for games.',
unsettled:'Unsettled. A few games would help. So would a word.',
readyXI:'Ready to step up: {runs} runs and {wkts} wickets in the second XI. Promote {him}.',
readyAge:'Turns 20 this year: promote {him}, or lose {him}.',
ready:'Close to the XI already. Promote {him} and give {him} a game.'
},
err:{
post:'That\'s a province\'s business. This side signs at the auction, or picks.',player:'That player isn\'t on the market.',
walked:'{He} has walked away from the table this season. {He} is not taking calls.',window:'The window is shut: three signings a season. An injury cover would open it.',
full:'The squad is full at eighteen.',seller:'Their club cannot spare {him}: they would not have a side.',gloves:'Their club won\'t lend its only keeper.',loan:'{He}\'s out on loan.',
fund:'The signing fund will not stretch to that.',cap:'The wage bill would go over the board\'s cap.',early:'Too early: {his} contract runs past this season.',
agreed:'Already agreed.',none:'There are no talks open.',final:'That was the final offer: take it, or walk away.',
min:'The squad would drop under thirteen.',max:'Three out on loan already. That\'s the limit.',injured:'{He}\'s injured. No side takes an injured player on loan.',
season:'The season is over. Loans wait for the new one.',world:'No side would take {him}.',xi:'{He} is in the XI. Loans are for the players who are not.',
name:'A name needs two letters at least.',code:'A code is two to four letters.'
}
};


function r500(v){return Math.round(num(v,0)/500)*500;}
function up500(v){return Math.ceil(num(v,0)/500-1e-9)*500;}
function fill(t,vars){var s=X.fill(t,vars||{});return s===null?X.pron(t,vars||{}):s;}
function pick(list,vars,seed){if(!list|| !list.length)return'';var s=X.line(list,vars||{},seed);return s||fill(list[0],vars);}
function lenWord(n){return n===1?'one season':n===2?'two seasons':'three seasons';}
function week(mgr){return mgr.cur?mgr.cur.week|0:0;}
function fixYc(c){
var o=isObj(c)?c:{};
o.v=1;
o.neg=isObj(o.neg)?o.neg:null;
o.deal=isObj(o.deal)?o.deal:{};
o.renew=isObj(o.renew)?o.renew:{};
o.loans=isObj(o.loans)?o.loans:{};
o.loans.out=isObj(o.loans.out)?o.loans.out:{};
o.loans.inn=isObj(o.loans.inn)?o.loans.inn:{};
o.cover=isObj(o.cover)?o.cover:{};
o.walked=isObj(o.walked)?o.walked:{};
o.plan=isObj(o.plan)?o.plan:{s:0,seen:0};
o.seq=Math.max(0,Math.floor(num(o.seq,0)));
return o;
}

function yc(mgr){if(!isObj(mgr.yc)||mgr.yc.v!==1|| !isObj(mgr.yc.loans))mgr.yc=fixYc(mgr.yc);return mgr.yc;}
function homePost(mgr){return X.post(mgr,'domestic')||X.post(mgr,'club');}
function postOfMan(mgr,id){
for(var i=0;i<mgr.posts.length;i++){var p=mgr.posts[i];if((p.kind==='domestic'||p.kind==='club')&&X.rosterOf(p.ref).indexOf(id)>=0)return p;}
return null;
}
function teamName(ref){var t=X.teamInfo(ref);return t?t.name:String(ref||'');}
function vars(v,extra){var o={pron:v,player:v?v.name:''};for(var k in extra||{})if(has(extra,k))o[k]=extra[k];return o;}
function err(code,v){return{error:code,text:fill(WORDS.err[code]||'Not now.',vars(v))};}

function dropXI(mgr,ref,id){
var t=mgr.tactics[ref];
if(t&&isObj(t.xi))for(var fk in t.xi)if(has(t.xi,fk)&&Array.isArray(t.xi[fk]))t.xi[fk]=t.xi[fk].filter(function(x){return x!==id;});
}

function lastGloves(ref,id){
var r=X.recOf(id);
if(!r|| !r.k)return false;
return!X.rosterOf(ref).some(function(x){var u=X.recOf(x);return x!==id&&u&&u.k;});
}
function inAnyXI(mgr,p,id){
var fks=X.formatsOf(p);
for(var i=0;i<fks.length;i++)if(X.xiFor(mgr,p.ref,fks[i]).indexOf(id)>=0)return true;
return false;
}



function prefLen(v){var H=TUNE.haggle,a=num(v&&v.age,27);return a>=H.vet?1:a<=H.young?3:2;}


function askFor(mgr,p,v,kind,id){
var H=TUNE.haggle,wage,fee=0,free=false,from=null;
if(kind==='renew'){
var wg=X.wageFor(v,p.kind);
wage=X.homegrown(mgr,id,p.ref)?r500(wg*T0.loyal.hometown):wg;
}else{
var r=X.recOf(id);
from=r?r.t||null:null;free=X.isFreeRef(from);
fee=free?0:r500(X.feeFor(v,p.kind)*(p.kind==='club'?0.25:1));
wage=X.wageFor(v,p.kind);
}
if(v&&v.star)wage=r500(wage*H.star);
return{fee:fee,wage:wage,len:prefLen(v),free:free,from:from};
}



function stance(mgr,p,v,kind,id,ask){
var H=TUNE.haggle,mood=kind==='renew'?X.moodNum(mgr,id):60,info=X.teamInfo(p.ref)||{},age=num(v.age,27),star= !!v.star;
var pull=clamp(0.5+(num(info.strength,0.5)-0.5)*0.8+(num(mgr.rep,20)-35)/150,0,1);
var pat=H.patience+(mood>=65?1:0)+(pull>=0.6?1:0)+(age<=H.young?1:0)+(kind==='renew'&&age>=H.vet?1:0)-(mood<45?1:0)-(star?1:0);
var noise=((hash(mgr.id+':hg:'+id+':'+mgr.season)%1001)/1000-0.5)*2*H.noise;
var room=H.room[0]+H.room[1]*pull+H.room[2]*clamp((mood-60)/40,-1,1);
if(star)room*=H.starRoom;
room=clamp(room+noise,H.roomMin,H.roomMax);
var spare=ask.from&& !ask.free?X.rosterOf(ask.from).length:0;
var froom=ask.free?0:clamp(H.fee[0]+H.fee[1]*clamp((spare-14)/4,0,1)+(age>=30?H.fee[2]:0)+noise,0.02,H.feeMax);
return{pat:clamp(pat,1,3),room:room,froom:froom,mood:mood,pull:pull};
}

function lenK(n,len){var L=TUNE.haggle.len,d=len-n.ask.len;return d<0?1+L.short* -d:1-L.long*d;}
function vetOf(n){return n.ask.len===1&&n.age>=TUNE.haggle.vet;}
function reqWage(n,len){return n.floor.wage*lenK(n,len);}
function posWage(n,len){return n.pos.wage*lenK(n,len)/lenK(n,n.pos.len);}

function signCheck(mgr,p,id,v){
if(!p||(p.kind!=='domestic'&&p.kind!=='club'))return err('post',v);
var r=X.recOf(id);
if(!v|| !r|| !X.activeId(id))return err('player',v);
var mine=X.rosterOf(p.ref);
if(mine.indexOf(id)>=0)return err('player',v);
if(onLoan(mgr,id))return err('loan',v);
if(mine.length+awayFrom(mgr,p.ref)>=T0.squad.max)return err('full',v);
if(p.budget.signings>=T0.squad.signings&& !coverFor(mgr,p.ref))return err('window',v);
if(r.t&& !X.isFreeRef(r.t)&&X.rosterOf(r.t).length<=T0.squad.sellerMin)return err('seller',v);
return null;
}


function hOpen(mgr,id,kind,ref){
X.need(mgr);
var Y=yc(mgr),v=X.pview(id);
kind=kind==='renew'?'renew':'sign';
var p=ref?X.postFor(mgr,ref):kind==='renew'?postOfMan(mgr,id):homePost(mgr);
if(!v|| !X.activeId(id))return err('player',v);
if(Y.neg&&Y.neg.pid===id&&Y.neg.kind===kind&&Y.neg.status==='open'&&Y.neg.s===mgr.season)return hView(mgr);
if(Y.walked[id]===mgr.season)return err('walked',v);
if(kind==='sign'){var bad=signCheck(mgr,p,id,v);if(bad)return bad;}
else{
if(!p||p.kind!=='domestic')return err('post',v);
var c=mgr.contracts[id];
if(!c||X.rosterOf(p.ref).indexOf(id)<0)return err('player',v);
if(c.loan||onLoan(mgr,id))return err('loan',v);
if(c.until>mgr.season)return err('early',v);
var R=Y.renew[id];
if(R&&R.s===mgr.season)return err(R.walk?'walked':'agreed',v);
}
var ask=askFor(mgr,p,v,kind,id),st=stance(mgr,p,v,kind,id,ask);
Y.seq++;
Y.neg={id:'ng'+Y.seq,kind:kind,pid:id,ref:p.ref,s:mgr.season,w:week(mgr),age:num(v.age,27),star: !!v.star,ask:ask,
pos:{fee:ask.fee,wage:ask.wage,len:ask.len},floor:{wage:r500(ask.wage*(1-st.room)),fee:ask.free?0:r500(ask.fee*(1-st.froom))},
pat:st.pat,pat0:st.pat,round:0,final:false,status:'open',log:[],from:ask.from,fromName:ask.free?'the free agents':teamName(ask.from)};
return hView(mgr);
}

function owe(mgr,p,wage){return X.oweFor?X.oweFor(mgr,p,wage):0;}

function hView(mgr){
var Y=yc(mgr),n=Y.neg;
if(!n)return null;
var v=X.pview(n.pid),p=X.postFor(mgr,n.ref),H=TUNE.haggle;
var row=X.rowFor(mgr,n.pid,n.kind==='renew'?n.ref:null);
var B=p?p.budget:{fund:0,cap:0},bill=p?X.wageBill(mgr,p):0,cur=mgr.contracts[n.pid];
return{id:n.id,kind:n.kind,pid:n.pid,ref:n.ref,team:p?p.name:'',player:row,name:v?v.name:n.pid,age:n.age,star:n.star,
ask:clone(n.ask),askText:{fee:X.money(n.ask.fee),wage:X.money(n.ask.wage),len:lenWord(n.ask.len)},pos:clone(n.pos),
posText:{fee:X.money(n.pos.fee),wage:X.money(n.pos.wage),len:lenWord(n.pos.len)},free: !!n.ask.free,from:n.from,fromName:n.fromName,
round:n.round,rounds:H.rounds,final: !!n.final,status:n.status,patience:Math.max(0,n.pat),patienceWord:WORDS.patience[clamp(n.pat,0,3)],
pref:n.ask.len,prefText:lenWord(n.ask.len),oneYear:vetOf(n),log:clone(n.log),last:n.log.length?clone(n.log[n.log.length-1]):null,
fund:B.fund,fundText:X.money(B.fund),cap:B.cap,bill:bill-(n.kind==='renew'&&cur?cur.wage:0),billText:X.money(bill),
cover:n.kind==='sign'&&p? !!(p.budget.signings>=T0.squad.signings&&coverFor(mgr,n.ref)):false,
now:cur?{wage:cur.wage,wageText:X.money(cur.wage),until:cur.until}:null};
}
function sayFor(n,key,v,extra){
var W=n.kind==='renew'?WORDS.renew:WORDS.player,seed=n.id+':'+key+':'+n.round;
var o=vars(v,{wage:X.money(n.pos.wage),fee:X.money(n.pos.fee),len:lenWord(n.pos.len),club:n.fromName});
for(var k in extra||{})if(has(extra,k))o[k]=extra[k];
return pick(W[key]||WORDS.player[key],o,seed);
}

function clubSay(n,key,v){return pick(WORDS.club[key],vars(v,{fee:X.money(n.pos.fee),club:n.fromName}),n.id+':c'+key+':'+n.round);}

function hOffer(mgr,o){
X.need(mgr);
var Y=yc(mgr),n=Y.neg,H=TUNE.haggle;
if(!n||n.status!=='open')return err('none');
var v=X.pview(n.pid),p=X.postFor(mgr,n.ref);
if(!v|| !p)return err('player',v);
if(n.final)return err('final',v);
o=o||{};
var len=clamp(Math.floor(num(o.len,n.pos.len)),1,3),wage=Math.max(0,Math.round(num(o.wage,n.pos.wage))),fee=n.ask.free||n.kind==='renew'?0:Math.max(0,Math.round(num(o.fee,n.pos.fee)));
if(n.kind==='sign'){
if(fee+owe(mgr,p,wage)>p.budget.fund)return err('fund',v);
if(X.wageBill(mgr,p)+wage>p.budget.cap)return err('cap',v);
}
n.round++;
var vet=vetOf(n),lenBad=vet&&len>1,req=reqWage(n,len);
n.log.push({by:'you',fee:fee,wage:wage,len:len});
if(wage>=req-0.5&&fee>=n.floor.fee&& !lenBad){

var deal={fee:Math.min(fee,n.pos.fee),wage:Math.min(wage,up500(Math.max(req,posWage(n,len)))),len:len};
return hDeal(mgr,n,deal,sayFor(n,'accept',v));
}
var gapW=Math.max(0,req-wage)/Math.max(1,n.ask.wage),gapF=n.ask.fee?Math.max(0,n.floor.fee-fee)/n.ask.fee:0,gap=Math.max(gapW,gapF);
var cost=gap>H.insult?2:1;
n.pat-=cost;
if(n.kind==='renew'&&cost>1)X.moodShift(mgr,n.pid,H.mood.lowball,n.ref);
if(n.pat<=0){
n.status='walked';Y.walked[n.pid]=mgr.season;
if(n.kind==='renew'){Y.renew[n.pid]={walk:true,s:mgr.season};X.moodShift(mgr,n.pid,H.mood.walk,n.ref);}
var sw=gapF>gapW&&n.kind==='sign'&& !n.ask.free?clubSay(n,'walk',v):sayFor(n,'walk',v);
n.log.push({by:'them',walk:true,say:sw});
return{result:'walk',say:sw,view:hView(mgr)};
}

var lenC=lenBad?1:len,posW=posWage(n,lenC),reqC=reqWage(n,lenC);
var newW=Math.max(reqC,posW-(posW-Math.max(wage,reqC))*H.step);
var newF=n.ask.fee?Math.max(n.floor.fee,n.pos.fee-(n.pos.fee-Math.max(fee,n.floor.fee))*H.step):0;
n.pos={fee:n.ask.fee?Math.min(n.ask.fee,up500(newF)):0,wage:Math.min(up500(n.ask.wage*lenK(n,lenC)),up500(newW)),len:lenC};
n.final=n.round>=H.rounds;
var pre=(cost>1?fill(WORDS.player.insult,vars(v)):'')+(lenBad?fill(WORDS.player.oneYear,vars(v)):n.ask.len===3&&len<3&&n.kind==='sign'?fill(WORDS.player.long,vars(v)):'');
var feeTalk=n.kind==='sign'&& !n.ask.free&&gapF>=gapW&&gapF>0;
var say=pre+(feeTalk?clubSay(n,n.final?'final':'counter',v):sayFor(n,n.final?'final':'counter',v));
n.log.push({by:'them',fee:n.pos.fee,wage:n.pos.wage,len:n.pos.len,say:say,final:n.final});
return{result:n.final?'final':'counter',say:say,counter:clone(n.pos),view:hView(mgr)};
}

function hAccept(mgr){
X.need(mgr);
var n=yc(mgr).neg;
if(!n||n.status!=='open')return err('none');
var v=X.pview(n.pid);
return hDeal(mgr,n,{fee:n.pos.fee,wage:n.pos.wage,len:n.pos.len},sayFor(n,'accept',v));
}


function hDeal(mgr,n,deal,say){
var Y=yc(mgr),v=X.pview(n.pid),H=TUNE.haggle;
if(n.kind==='renew'){
n.status='agreed';
Y.renew[n.pid]={wage:deal.wage,len:deal.len,s:mgr.season};
X.moodShift(mgr,n.pid,H.mood.agreed,n.ref);
X.news(mgr,'contract',fill('{player} agrees new terms: {wage} a season, {len}, from next season.',vars(v,{wage:X.money(deal.wage),len:lenWord(deal.len)})));
return{result:'accept',say:say,renewed:true,deal:deal,view:hView(mgr)};
}
var p=X.postFor(mgr,n.ref);
if(p&&deal.fee+owe(mgr,p,deal.wage)>p.budget.fund)return err('fund',v);
Y.deal[n.pid]={fee:deal.fee,wage:deal.wage,len:deal.len,s:mgr.season,ref:n.ref};
n.status='agreed';
var r=MG.sign(mgr,n.pid,{ref:n.ref});
if(r&&r.ok)n.status='signed';
else if(r&&r.error&& !r.war){delete Y.deal[n.pid];n.status='open';}
return{result:'accept',say:say,deal:deal,signed:r,view:hView(mgr)};
}

function hWalk(mgr){
X.need(mgr);
var Y=yc(mgr),n=Y.neg;
if(!n||n.status!=='open')return err('none');
var v=X.pview(n.pid);
n.status='left';Y.walked[n.pid]=mgr.season;
var say='';
if(n.kind==='renew'){Y.renew[n.pid]={walk:true,s:mgr.season,you:1};say=pick(WORDS.renew.letGo,vars(v),n.id+':let');}
return{result:'left',say:say,view:hView(mgr)};
}

function hPay(mgr,id,kind,ref){
var Y=yc(mgr),n=Y.neg;
if(!(n&&n.pid===id&&n.status==='open'&&n.s===mgr.season&&n.kind===(kind==='renew'?'renew':'sign'))){
var o=hOpen(mgr,id,kind,ref);
if(!o||o.error)return o||err('none');
n=Y.neg;
}
var v=X.pview(id);
return hDeal(mgr,n,{fee:n.pos.fee,wage:n.pos.wage,len:n.pos.len},pick(WORDS.ask,vars(v),n.id+':ask'));
}
function hClose(mgr){var Y=yc(mgr);if(Y.neg&&Y.neg.status!=='open')Y.neg=null;return{ok:true};}

function hAsk(mgr,id,kind,ref){
var v=X.pview(id),p=ref?X.postFor(mgr,ref):kind==='renew'?postOfMan(mgr,id):homePost(mgr);
if(!v|| !p)return null;
var a=askFor(mgr,p,v,kind==='renew'?'renew':'sign',id);
a.wageText=X.money(a.wage);a.feeText=X.money(a.fee);a.lenText=lenWord(a.len);
return a;
}


function onLoan(mgr,id){var L=isObj(mgr.yc)&&isObj(mgr.yc.loans)?mgr.yc.loans:null;return!!(L&&((L.out&&L.out[id])||(L.inn&&L.inn[id])));}

function awayFrom(mgr,ref){var O=yc(mgr).loans.out,n=0;for(var id in O)if(has(O,id)&&O[id].from===ref)n++;return n;}


function loanDest(mgr,ref,id){
var v=X.pview(id);
if(!v)return null;
var kindOf=function(r){return r==='batter'?'bat':r==='pace'||r==='spin'?'bowl':'ar';},mine=kindOf(v.role),w=X.worthOf(v);
var best=null,bs=Infinity,O=yc(mgr).loans.out,there={};
for(var lid in O)if(has(O,lid)&&lid!==id)there[O[lid].to]=(there[O[lid].to]||0)+1;
X.domRefs(mgr.nation).forEach(function(r){
if(r===ref||X.postFor(mgr,r))return;
var ids=X.rosterOf(r);
if(!ids.length||ids.length>=T0.squad.max)return;
var ahead=0;
ids.forEach(function(x){var u=X.pview(x);if(u&&x!==id&&kindOf(u.role)===mine&&X.worthOf(u)>w)ahead++;});

var info=X.teamInfo(r)||{},s=(ahead+1.5*(there[r]||0))*100+ids.length*2+num(info.strength,0.5);
if(s<bs||(s===bs&&r<best)){bs=s;best=r;}
});
return best;
}

function loanOut(mgr,id){
X.need(mgr);
var Y=yc(mgr),p=X.post(mgr,'domestic'),v=X.pview(id);
if(!p)return err('post',v);
if(!mgr.cur||mgr.cur.done||mgr.cur.ended)return err('season',v);
var mine=X.rosterOf(p.ref);
if(!v||mine.indexOf(id)<0)return err('player',v);
if(Y.loans.inn[id])return err('loan',v);
if(X.injury(mgr,id))return err('injured',v);
if(mine.length-1<T0.squad.min)return err('min',v);
if(awayFrom(mgr,p.ref)>=TUNE.loan.maxOut)return err('max',v);
var to=loanDest(mgr,p.ref,id);
if(!to|| !X.moveTo(id,to))return err('world',v);
var r=X.recOf(id);
Y.loans.out[id]={from:p.ref,to:to,s:mgr.season,w:week(mgr),g0:r?r.g|0:0};
dropXI(mgr,p.ref,id);
X.moodShift(mgr,id,TUNE.loan.mood,p.ref);
var text=pick(WORDS.loanOut,vars(v,{team:teamName(to)}),mgr.id+':lo:'+id+':'+mgr.season);
X.news(mgr,'loan',text);
X.feedPost(mgr,'release',{player:v.short,pron:v});
return{ok:true,to:to,toName:teamName(to),text:text};
}


function loanIn(mgr,id){
X.need(mgr);
var Y=yc(mgr),p=X.post(mgr,'domestic'),v=X.pview(id),r=X.recOf(id);
if(!p)return err('post',v);
if(!mgr.cur||mgr.cur.done||mgr.cur.ended)return err('season',v);
if(!v|| !r|| !X.activeId(id))return err('player',v);
var from=r.t||'';
if(from.indexOf('dom:')!==0||X.postFor(mgr,from))return err('player',v);
if(onLoan(mgr,id))return err('loan',v);
var mine=X.rosterOf(p.ref);
if(mine.length+awayFrom(mgr,p.ref)>=T0.squad.max)return err('full',v);
if(X.rosterOf(from).length<=T0.squad.sellerMin)return err('seller',v);
if(lastGloves(from,id))return err('gloves',v);
var cover=coverFor(mgr,p.ref);
if(!cover&&p.budget.signings>=T0.squad.signings)return err('window',v);
var wage=r500(X.wageFor(v,p.kind)*TUNE.loan.share);
if(X.wageBill(mgr,p)+wage>p.budget.cap)return err('cap',v);
var C=cover?Y.cover[cover]:null,n=C?clamp(num(C.n,TUNE.loan.len),TUNE.loan.coverMin,TUNE.loan.coverMax):TUNE.loan.len;
if(!X.moveTo(id,p.ref))return err('world',v);
mgr.contracts[id]={until:mgr.season,wage:wage,since:mgr.season,loan:true};
Y.loans.inn[id]={from:from,to:p.ref,s:mgr.season,w:week(mgr),left:n,n:n,cover:cover||null,wage:wage};
if(cover)coverUsed(mgr,p.ref,cover,id,'loan');else p.budget.signings++;
try{if(TC.ManagerCharter)TC.ManagerCharter.hooks.loanIn(mgr,id,p.ref);}catch(eC){}
X.morOf(mgr).p[id]={m:65,out:0,xi:{}};
var text=pick(WORDS.loanIn,vars(v,{team:teamName(from),n:n}),mgr.id+':li:'+id+':'+mgr.season);
X.news(mgr,'loan',text);
return{ok:true,from:from,fromName:teamName(from),n:n,wage:wage,wageText:X.money(wage),cover: !!cover,text:text};
}

function loanBack(mgr,id,quiet){
var Y=yc(mgr),L=Y.loans.inn[id];
if(!L)return null;
var v=X.pview(id),here=X.rosterOf(L.to).indexOf(id)>=0;
if(here&&X.activeId(id))X.moveTo(id,L.from);
delete Y.loans.inn[id];
var c=mgr.contracts[id];
if(c&&c.loan)delete mgr.contracts[id];
dropXI(mgr,L.to,id);
var I=X.injOf(mgr);
if(I.p[id])delete I.p[id];
var text=pick(WORDS.loanBack,vars(v,{team:teamName(L.from)}),mgr.id+':lb:'+id+':'+mgr.season);
if(!quiet&&v)X.news(mgr,'loan',text);
return{id:id,name:v?v.name:id,to:L.from,toName:teamName(L.from),text:text};
}

function loanHome(mgr,id){
var Y=yc(mgr),L=Y.loans.out[id];
if(!L)return null;
var v=X.pview(id),r=X.recOf(id),m=r?Math.max(0,(r.g|0)-num(L.g0,0)):0;
if(X.activeId(id)&&X.postFor(mgr,L.from))X.moveTo(id,L.from);
delete Y.loans.out[id];
var text=pick(WORDS.loanHome,vars(v,{team:teamName(L.to),m:m,matches:m===1?'match':'matches'}),mgr.id+':lh:'+id+':'+mgr.season);
if(v)X.news(mgr,'loan',text);
return{id:id,name:v?v.name:id,from:L.to,fromName:teamName(L.to),m:m,text:text};
}
function loansView(mgr,ref){
X.need(mgr);
var Y=yc(mgr),p=ref?X.postFor(mgr,ref):X.post(mgr,'domestic');
if(!p||p.kind!=='domestic')return{error:'post',text:WORDS.err.post};
var out=[],inn=[],cands=[],lenders=[];
Object.keys(Y.loans.out).sort().forEach(function(id){
var L=Y.loans.out[id],row=X.rowFor(mgr,id,null),r=X.recOf(id);
if(row&&L.from===p.ref){row.loan={to:L.to,toName:teamName(L.to),m:r?Math.max(0,(r.g|0)-num(L.g0,0)):0};out.push(row);}
});
Object.keys(Y.loans.inn).sort().forEach(function(id){
var L=Y.loans.inn[id],row=X.rowFor(mgr,id,p.ref);
if(row&&L.to===p.ref){row.loan={from:L.from,fromName:teamName(L.from),left:L.left,n:L.n,cover: !!L.cover,wage:L.wage,wageText:X.money(L.wage)};inn.push(row);}
});
var S=X.secondView(mgr,p.ref),book={};
(S&&S.book?S.book:[]).forEach(function(b){book[b.id]=b;});
var mine=X.rosterOf(p.ref),room=mine.length-T0.squad.min,cap=TUNE.loan.maxOut-out.length;
mine.forEach(function(id){
if(Y.loans.inn[id]||X.injury(mgr,id)||inAnyXI(mgr,p,id))return;
var row=X.rowFor(mgr,id,p.ref);
if(!row)return;
var to=loanDest(mgr,p.ref,id),b=book[id];
row.dest=to?{ref:to,name:teamName(to)}:null;
row.second=b?{m:b.m,runs:b.runs,wkts:b.wkts}:null;
row.can=room>0&&cap>0&& !!to;
cands.push(row);
});
cands.sort(function(a,b){return a.ovr-b.ovr||(a.id<b.id? -1:1);});

X.domRefs(mgr.nation).forEach(function(r){
if(r===p.ref||X.postFor(mgr,r)||X.rosterOf(r).length<=T0.squad.sellerMin)return;
X.rosterOf(r).forEach(function(id){
if(onLoan(mgr,id))return;
var row=X.rowFor(mgr,id,null),v=X.pview(id);
if(!row|| !v)return;
row.from=r;row.fromName=teamName(r);row.loanWage=r500(X.wageFor(v,p.kind)*TUNE.loan.share);row.loanWageText=X.money(row.loanWage);
lenders.push(row);
});
});
lenders.sort(function(a,b){return b.ovr-a.ovr||a.loanWage-b.loanWage||(a.id<b.id? -1:1);});
var covers=coversView(mgr,p.ref),B=p.budget;
return{ref:p.ref,team:p.name,out:out,inn:inn,candidates:cands,lenders:lenders.slice(0,30),covers:covers,open:covers.filter(function(c){return c.open;}).length,
window:{used:B.signings,max:T0.squad.signings},squad:mine.length,away:out.length,maxOut:TUNE.loan.maxOut,min:T0.squad.min,
share:TUNE.loan.share,len:TUNE.loan.len,season: !!(mgr.cur&& !mgr.cur.done&& !mgr.cur.ended),academy:coverAcademy(mgr,p.ref)};
}

function coverAcademy(mgr,ref){
var A=null;
try{A=X.academyView(mgr,ref);}catch(e){A=null;}
if(!A|| !A.players|| !A.players.length)return null;
var best=null;
A.players.forEach(function(r){var s=r.ovr+(r.second?(r.second.runs+r.second.wkts*20)/40:0);if(!best||s>best.s)best={s:s,row:r};});
return best?best.row:null;
}
function coverKey(id,J){return id+'@'+J.s+'.'+J.w;}

function coverFor(mgr,ref){
var C=isObj(mgr.yc)&&isObj(mgr.yc.cover)?mgr.yc.cover:null;
if(!C)return null;
var keys=Object.keys(C).sort();
for(var i=0;i<keys.length;i++){var c=C[keys[i]];if(c&&c.open&&c.ref===ref&&c.s===mgr.season)return keys[i];}
return null;
}
function coverUsed(mgr,ref,key,id,how){
var c=yc(mgr).cover[key];
if(!c)return null;
c.open=false;c.used={id:id,how:how||'sign',w:week(mgr)};
return c;
}
function coversView(mgr,ref){
var C=yc(mgr).cover,out=[];
Object.keys(C).sort().forEach(function(k){
var c=C[k];
if(!c||(ref&&c.ref!==ref)||c.s!==mgr.season)return;
var v=X.pview(c.pid),I=X.injury(mgr,c.pid),u=c.used?X.pview(c.used.id):null;
out.push({key:k,ref:c.ref,pid:c.pid,name:v?v.name:c.pid,short:v?v.short:c.pid,n:I?I.n:0,n0:c.n,open: !!c.open,
used:c.used?{id:c.used.id,name:u?u.name:c.used.id,how:c.used.how}:null,kind:I?I.k:null});
});
return out;
}


function onMatch(mgr,ref,hurt,fm,side){
var Y=yc(mgr),opened=[],back=[],lapsed=[],p=X.postFor(mgr,ref);
if(!p||(p.kind!=='domestic'&&p.kind!=='club'))return null;
var xi=fm&&fm.teams&&fm.teams[side]?(fm.teams[side].players||[]).map(function(x){return String(x.id);}):[];
var worth=xi.map(function(id){return{id:id,w:X.worthOf(X.pview(id))};}).sort(function(a,b){return b.w-a.w||(a.id<b.id? -1:1);});
var key=worth.slice(0,TUNE.cover.key).map(function(x){return x.id;}),I=X.injOf(mgr);
(hurt||[]).forEach(function(h){
if(!h||h.fit||num(h.n,0)<TUNE.cover.long||key.indexOf(String(h.id))<0)return;
var J=I.p[h.id];
if(!J)return;
var k=coverKey(h.id,J);
if(Y.cover[k])return;
Y.cover[k]={ref:ref,pid:h.id,s:mgr.season,w:J.w|0,n:num(J.n0,J.n),open:true,used:null};
var v=X.pview(h.id);
X.news(mgr,'cover',pick(WORDS.coverOpen,vars(v,{n:J.n}),mgr.id+':cv:'+k));
opened.push({key:k,pid:h.id,name:v?v.name:h.id,n:J.n});
});
Object.keys(Y.cover).forEach(function(k){
var c=Y.cover[k];
if(!c.open||c.ref!==ref||X.injury(mgr,c.pid))return;
c.open=false;c.lapsed=true;
var v=X.pview(c.pid);
X.news(mgr,'cover',pick(WORDS.coverShut,vars(v),mgr.id+':cs:'+k));
lapsed.push({key:k,pid:c.pid});
});
Object.keys(Y.loans.inn).sort().forEach(function(id){
var L=Y.loans.inn[id];
if(L.to!==ref)return;
if(X.rosterOf(ref).indexOf(id)<0){delete Y.loans.inn[id];return;}
L.left=Math.max(0,num(L.left,1)-1);
if(L.left<=0){var b=loanBack(mgr,id);if(b)back.push(b);}
});
return opened.length||back.length||lapsed.length?{covers:opened,back:back,lapsed:lapsed}:null;
}

function onSeasonEnd(mgr){
var Y=yc(mgr),home=[],back=[];
Object.keys(Y.loans.out).sort().forEach(function(id){var h=loanHome(mgr,id);if(h)home.push(h);});
Object.keys(Y.loans.inn).sort().forEach(function(id){var b=loanBack(mgr,id,true);if(b)back.push(b);});
Object.keys(Y.cover).forEach(function(k){Y.cover[k].open=false;});
if(Y.neg&&Y.neg.kind==='sign')Y.neg=null;
return home.length||back.length?{home:home,back:back}:null;
}
function onAdvance(mgr){
onSeasonEnd(mgr);
var Y=yc(mgr);
Y.deal={};
if(Y.neg&&Y.neg.status!=='open')Y.neg=null;
if(Y.neg&&Y.neg.kind==='renew')Y.neg=null;
return null;
}
function onNewSeason(mgr){
var Y=yc(mgr);
Y.walked={};Y.renew={};Y.cover={};Y.deal={};Y.neg=null;
Y.plan={s:mgr.season,seen:0};
return null;
}


function onRenewal(mgr,id,ref,wDefault,lenDefault){
var Y=yc(mgr),R=Y.renew[id];
if(R&&R.s===mgr.season){delete Y.renew[id];return R.walk?(R.you?{walk:true,you:true}:{walk:true}):{wage:R.wage,len:R.len};}
var v=X.pview(id);
if(!v)return null;
var len=num(v.age,27)>=TUNE.haggle.vet?1:lenDefault;
return{wage:v.star?r500(wDefault*TUNE.haggle.star):wDefault,len:len};
}
function onTerms(mgr,id,ref){
var d=isObj(mgr.yc)&&isObj(mgr.yc.deal)?mgr.yc.deal[id]:null;
return d&&d.s===mgr.season&&(!ref||d.ref===ref)?{fee:d.fee,wage:d.wage,len:d.len}:null;
}
function onSigned(mgr,id){var Y=yc(mgr);delete Y.deal[id];if(Y.neg&&Y.neg.pid===id)Y.neg.status='signed';return null;}




function retireOdds(r,picked){
if(!r||r.x|| !r.q)return 0;
var a=(r.a|0)+1,pr=RETIRE[RETIRE.length-1][1];
for(var i=0;i<RETIRE.length;i++)if(a<=RETIRE[i][0]){pr=RETIRE[i][1];break;}

if(a>=30&&(picked===undefined?(r.g|0)<3: !picked))pr*=2;
if(a>=36)pr*=1.4;
pr*=r.f<35?1.3:r.f>70?0.7:1;
if(r.st)pr*=0.75;
return Math.min(0.95,pr);
}
function planning(mgr,ref){
X.need(mgr);
var Y=yc(mgr),p=ref?X.postFor(mgr,ref):homePost(mgr),P=TUNE.plan,W=WORDS.plan;
if(!p||(p.kind!=='domestic'&&p.kind!=='club'))return{error:'post',text:WORDS.err.post};
var mine=X.rosterOf(p.ref),retire=[],ending=[],unhappy=[],prospects=[];
var xiW=[];
X.formatsOf(p).forEach(function(fk){X.xiFor(mgr,p.ref,fk).forEach(function(id){var v=X.pview(id);if(v)xiW.push(X.worthOf(v));});});
var weakest=xiW.length?Math.min.apply(null,xiW):0;
var acad=null;
try{acad=X.academyView(mgr,p.ref);}catch(e){acad=null;}
var kid=acad&&acad.players&&acad.players.length?acad.players.slice().sort(function(a,b){return b.ovr-a.ovr;})[0]:null;
var base=function(id,v){return{id:id,name:v.name,short:v.short,age:v.age,ovr:X.worthOf(v),role:v.role,keeper: !!v.keeper};};
var ours=0;
if(mgr.cur&&mgr.cur.fx)mgr.cur.fx.forEach(function(f){if((f.a===p.ref||f.b===p.ref)&&f.res)ours++;});
mine.forEach(function(id){
var v=X.pview(id),r=X.recOf(id);
if(!v)return;
var loanIn= !!Y.loans.inn[id],ch=loanIn?0:retireOdds(r,ours>=6?undefined:inAnyXI(mgr,p,id));
if(ch>=P.retire[0]){
var row=base(id,v);
row.chance=Math.round(ch*100);row.word=ch>=P.retire[1]?'LIKELY':'POSSIBLE';
row.line=fill(ch>=P.retire[1]?(kid?W.retireLikelyKid:W.retireLikely):W.retirePossible,vars(v,{kid:kid?kid.name:''}));
row.act=ch>=P.retire[1]?(kid?'academy':'market'):'renew';
retire.push(row);
}
var c=mgr.contracts[id];
if(c&& !c.loan&& !loanIn&&c.until<=mgr.season&&p.kind==='domestic'){
var e=base(id,v),R=Y.renew[id],ask=askFor(mgr,p,v,'renew',id),plays=inAnyXI(mgr,p,id);
e.wage=c.wage;e.ask=ask.wage;e.askText=X.money(ask.wage);e.len=ask.len;e.release= !!c.release;
e.agreed=R&&R.s===mgr.season?(R.walk?{walk:true}:{wage:R.wage,wageText:X.money(R.wage),len:R.len}):null;
e.line=e.agreed?fill(e.agreed.walk?W.endingWalked:W.endingAgreed,vars(v,{wage:e.agreed.wageText||'',len:lenWord(e.agreed.len||1)}))
:fill(v.age>=TUNE.haggle.vet?W.endingOld: !plays?W.endingFringe:W.ending,vars(v,{age:v.age,wage:e.askText}));
e.act=e.agreed?null: !plays&&p.kind==='domestic'?'loan':'renew';
ending.push(e);
}
var mr=null;
try{mr=MG.morale.of(mgr,id);}catch(eM){mr=null;}
if(mr&& !loanIn&&(mr.ask||mr.go||mr.m<45)&& !mr.home){
var u=base(id,v);
u.mood=mr.word;u.m=mr.m;u.asked= !!mr.ask;
u.line=fill(mr.ask||mr.go?W.asked:mr.m<25?W.unhappy:W.unsettled,vars(v));
u.act=mr.ask?'talk':p.kind==='domestic'&& !inAnyXI(mgr,p,id)?'loan':'pick';
unhappy.push(u);
}
});
if(acad&&acad.players)acad.players.forEach(function(r){
var near=r.ovr>=weakest-P.ready,old=num(r.age,0)>=P.leave;
if(!near&& !old)return;
var v=X.pview(r.id);
if(!v)return;
var k=base(r.id,v),sec=r.second;
k.second=sec?{m:sec.m,runs:sec.runs,wkts:sec.wkts}:null;
k.stars=r.stars;
k.line=fill(old&& !near?W.readyAge:sec&&sec.m?W.readyXI:W.ready,vars(v,{runs:sec?sec.runs:0,wkts:sec?sec.wkts:0}));
k.act='promote';
prospects.push(k);
});
retire.sort(function(a,b){return b.chance-a.chance||b.age-a.age;});
ending.sort(function(a,b){return b.ovr-a.ovr;});
unhappy.sort(function(a,b){return a.m-b.m;});
prospects.sort(function(a,b){return b.ovr-a.ovr;});
return{season:mgr.season,ref:p.ref,team:p.name,preseason: !ours&& !(mgr.cur&&mgr.cur.ended),played:ours,
retire:retire,ending:ending,unhappy:unhappy,prospects:prospects,n:retire.length+ending.length+unhappy.length+prospects.length,
seen:Y.plan.s===mgr.season&& !!Y.plan.seen};
}
function planSeen(mgr){var Y=yc(mgr);Y.plan={s:mgr.season,seen:1};return{ok:true};}


var DESIGNS=['panels','sides','hoop','sash','yoke','chevron','fade','stripes','classic','halves'];
var DESIGN_WORD={panels:'PANELS',sides:'SIDES',hoop:'HOOP',sash:'SASH',yoke:'YOKE',chevron:'CHEVRON',fade:'FADE',stripes:'STRIPES',classic:'CLASSIC',halves:'HALVES'};
var PALETTE=['#14264A','#1E4FA8','#4FA3E0','#138A8A','#1F7A3A','#8DC63F','#F2C230','#E8762C','#C8242C','#7A1F2B','#E26FA3','#5B2C83',
'#1A1A1A','#3A3F47','#F4F1E8','#EAD9B0','#6B4423','#A8B0B8'];
function designs(){var K=TC.Kits;return K&&Array.isArray(K.DESIGNS)&&K.DESIGNS.length?K.DESIGNS.slice():DESIGNS.slice();}
function isHex(c){return typeof c==='string'&& /^#[0-9a-fA-F]{6}$/.test(c);}
function darken(hex,k){
var n=parseInt(hex.slice(1),16),f=function(v){v=Math.round(v*k);return(v<16?'0':'')+v.toString(16);};
return('#'+f((n>>16)&255)+f((n>>8)&255)+f(n&255)).toUpperCase();
}
function edStore(mgr){
var w=X.W0();
if(!w)return null;
if(!isObj(w.ed))w.ed={};
if(!isObj(w.ed.p))w.ed.p={};
if(!isObj(w.ed.t))w.ed.t={};
return w.ed;
}
var PARTICLES={van:1,de:1,du:1,der:1,den:1,von:1,da:1,le:1,la:1,ter:1,al:1,bin:1,el:1,st:1,'st.':1};

function shortOf(name){
var w=String(name||'').trim().split(/\s+/);
if(w.length<2)return String(name||'').toUpperCase();
var i=w.length-1;
while(i>1&&PARTICLES[w[i-1].toLowerCase()])i--;
return w.slice(i).join(' ').toUpperCase();
}
function cleanPlayerName(s){return X.cleanName(s);}

function edTeams(mgr){
X.need(mgr);
var PDx=TC.ProData,ed=edStore(mgr)||{p:{}},n=0;
for(var k in ed.p)if(has(ed.p,k))n++;
var mine=mgr.posts.map(function(p){return{ref:p.ref,name:X.teamInfo(p.ref)?X.teamInfo(p.ref).name:p.name,kind:p.kind,n:X.rosterOf(p.ref).length,own:true};})
.filter(function(t){return t.kind!=='national';});
var dom=X.domRefs(mgr.nation).filter(function(r){return!X.postFor(mgr,r)&&X.rosterOf(r).length;}).map(function(r){return{ref:r,name:teamName(r),n:X.rosterOf(r).length};});
var fr=(PDx.FRANCHISES||[]).map(function(f){var r='tpl:'+f.id;return{ref:r,name:teamName(r),n:X.rosterOf(r).length};}).filter(function(t){return t.n&& !X.postFor(mgr,t.ref);});
var nat=(PDx.NATIONS||[]).map(function(x){return{ref:'nat:'+x.code,name:x.name,code:x.code,n:0};});
return{edited:n,groups:[{id:'mine',label:'YOUR SIDES',teams:mine},{id:'dom',label:'DOMESTIC',teams:dom},{id:'tpl',label:'FRANCHISES',teams:fr},{id:'nat',label:'NATIONS',teams:nat}]};
}
function edRow(mgr,id){
var v=X.pview(id);
if(!v)return null;
return{id:id,name:v.name,short:v.short,role:v.role,keeper: !!v.keeper,age:v.age,ovr:X.worthOf(v),nation:v.nation,star: !!v.star,look:v.look||null,
edited:v.edited?clone(v.edited):null};
}

function edPlayers(mgr,ref){
X.need(mgr);
var ids=[];
if(ref==='edited'){var ed=edStore(mgr);if(ed)for(var k in ed.p)if(has(ed.p,k)&&X.recOf(k))ids.push(k);}
else if(String(ref).indexOf('nat:')===0){
var code=String(ref).slice(4),w=X.W0(),N=w&&w.nat?w.nat[code]:null;
ids=N&&N.pool?N.pool.filter(function(id){return X.activeId(id);}):[];
}else ids=X.rosterOf(ref);
var rows=ids.map(function(id){return edRow(mgr,id);}).filter(Boolean);
rows.sort(function(a,b){return b.ovr-a.ovr||(a.id<b.id? -1:1);});
return rows;
}

function rename(mgr,id,name){
X.need(mgr);
var ed=edStore(mgr),v=X.pview(id);
if(!ed|| !v|| !X.recOf(id))return err('player',v);
var nm=cleanPlayerName(name),e=ed.p[id]||{};
var was=v.edited&&v.edited.was?v.edited.was:v.name;
if(!nm||nm===was){delete e.n;delete e.s;}
else{
if(nm.replace(/[^A-Za-z]/g,'').length<2)return err('name',v);
e.n=nm;e.s=shortOf(nm);
}
if(e.n||e.lk)ed.p[id]=e;else delete ed.p[id];
var w=X.W0();if(w)w.dirty=true;
var u=X.pview(id);
return{ok:true,name:u.name,short:u.short,reset: !e.n,was:was};
}

function setLook(mgr,id,look){
X.need(mgr);
var ed=edStore(mgr);
if(!ed|| !X.recOf(id)|| !isObj(look))return err('player');
var e=ed.p[id]||{};
e.lk=clone(look);
delete e.lk.age;
ed.p[id]=e;
var w=X.W0();if(w)w.dirty=true;
return{ok:true};
}

function reset(mgr,id,what){
X.need(mgr);
var ed=edStore(mgr),e=ed?ed.p[id]:null;
if(!e)return{ok:true};
if(!what||what==='name'){delete e.n;delete e.s;}
if(!what||what==='look')delete e.lk;
if(!e.n&& !e.lk)delete ed.p[id];
var w=X.W0();if(w)w.dirty=true;
return{ok:true};
}
function edited(mgr){return edPlayers(mgr,'edited');}

function clubView(mgr,ref){
X.need(mgr);
var p=ref?X.postFor(mgr,ref):homePost(mgr)||mgr.posts.filter(function(x){return x.kind!=='national';})[0];
if(!p||p.kind==='national')return{error:'post',text:'A country keeps its flag and its anthem.'};
var now=X.teamInfo(p.ref),orig=X.teamInfo0(p.ref),ed=edStore(mgr),E=ed?ed.t[p.ref]:null;
var kit=X.isObj(now.kit)?clone(now.kit):{};
return{ref:p.ref,kind:p.kind,name:now.name,short:now.short,code:now.code,kit:kit,trim:kit.trim||null,design:kit.design||null,
orig:{name:orig.name,short:orig.short,code:orig.code,kit:clone(orig.kit||{})},edited: !!E,designs:designs(),designWords:clone(DESIGN_WORD),palette:PALETTE.slice(),
posts:mgr.posts.filter(function(x){return x.kind!=='national';}).map(function(x){return{ref:x.ref,kind:x.kind,name:x.name};})};
}

function setClub(mgr,ref,o){
X.need(mgr);
var p=X.postFor(mgr,ref),ed=edStore(mgr);
if(!p||p.kind==='national'|| !ed)return err('post');
o=o||{};
var orig=X.teamInfo0(ref),E=isObj(ed.t[ref])?ed.t[ref]:{};
if(o.name!==undefined){
var nm=String(o.name||'').replace(/[^A-Za-z0-9 .'&\-]/g,'').replace(/\s+/g,' ').trim().slice(0,28);
if(!nm||nm===orig.name){delete E.n;delete E.s;}
else{
if(nm.replace(/[^A-Za-z]/g,'').length<3)return err('name');
var w=nm.split(' ');
E.n=nm;E.s=w.length>1?w.slice(0,-1).join(' '):nm;
}
}
if(o.code!==undefined){
var cd=String(o.code||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
if(!cd||cd===orig.code)delete E.c;
else if(cd.length<2)return err('code');
else E.c=cd;
}
if(isObj(o.kit)){
var K=isObj(E.kit)?E.kit:{},D=designs();
['shirt','accent','trim'].forEach(function(k){if(o.kit[k]!==undefined){if(isHex(o.kit[k]))K[k]=String(o.kit[k]).toUpperCase();else delete K[k];}});
if(o.kit.design!==undefined){if(D.indexOf(o.kit.design)>=0)K.design=o.kit.design;else delete K.design;}
if(K.shirt){K.cap=K.shirt;K.helmet=darken(K.shirt,0.62);}else{delete K.cap;delete K.helmet;}

if(K.design)K.altDesign=K.design==='classic'?'panels':'classic';
var same=true;
for(var k in K)if(has(K,k)&&(k==='shirt'||k==='accent'||k==='trim'||k==='design')&&K[k]!==(orig.kit||{})[k])same=false;
if(!K.shirt&& !K.accent&& !K.trim&& !K.design)same=true;
if(same)delete E.kit;else E.kit=K;
}
if(E.n||E.s||E.c||E.kit)ed.t[ref]=E;else delete ed.t[ref];
var wd=X.W0();if(wd)wd.dirty=true;
var now=X.teamInfo(ref);
mgr.posts.forEach(function(x){if(x.ref===ref){x.name=now.name;x.short=now.short;}});
return{ok:true,view:clubView(mgr,ref)};
}
function resetClub(mgr,ref){
X.need(mgr);
var ed=edStore(mgr);
if(ed)delete ed.t[ref];
var wd=X.W0();if(wd)wd.dirty=true;
var now=X.teamInfo(ref);
mgr.posts.forEach(function(x){if(x.ref===ref&&now){x.name=now.name;x.short=now.short;}});
return{ok:true,view:clubView(mgr,ref)};
}


MG.club={
TUNE:TUNE,WORDS:WORDS,RETIRE:RETIRE,
haggle:{open:hOpen,offer:hOffer,accept:hAccept,walk:hWalk,payAsk:hPay,view:function(mgr){X.need(mgr);return hView(mgr);},close:hClose,ask:hAsk},
loans:{view:loansView,out:loanOut,inn:loanIn,dest:function(mgr,id){var p=X.post(mgr,'domestic');var r=p?loanDest(mgr,p.ref,id):null;return r?{ref:r,name:teamName(r)}:null;},
onLoan:function(mgr,id){return onLoan(mgr,id);}},
cover:function(mgr,ref){X.need(mgr);return coversView(mgr,ref);},
coverOpen:function(mgr,ref){var p=ref?X.postFor(mgr,ref):homePost(mgr);return p?coverFor(mgr,p.ref):null;},
planning:planning,planSeen:planSeen,retireOdds:retireOdds,
editor:{teams:edTeams,players:edPlayers,rename:rename,setLook:setLook,reset:reset,edited:edited,club:clubView,setClub:setClub,resetClub:resetClub,
shortOf:shortOf,DESIGNS:DESIGNS.slice(),DESIGN_WORD:DESIGN_WORD,PALETTE:PALETTE.slice(),designs:designs},
state:function(mgr){return clone(yc(mgr));},
_hooks:{terms:onTerms,signed:onSigned,renewal:onRenewal,onLoan:onLoan,away:awayFrom,coverFor:coverFor,coverUsed:coverUsed,match:onMatch,
seasonEnd:onSeasonEnd,advance:onAdvance,newSeason:onNewSeason}
};
})(typeof window!=='undefined'?window:globalThis);
