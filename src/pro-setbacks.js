


























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData;}
function Pro(){return TC.Pro||null;}
function Fm(){return TC.ProForm||null;}

var TUNE={


surgery:{kinds:['back','knee','hand','calf','sidere','backop','kneerec'],min:4,
op:{out:2,k: -0.25,risk:0.5},manage:{out:0.6,k:0.15,fade:3,risk:1.5}},


fitness:{missed:5,pass:0.65,book:0.05,push: -0.06,lo:0.4,hi:0.85,passK: -0.1,netsK: -0.25,netsFade: -1},



drought:{n:8,perf:42,big:70,first:20,gap:30,max:3,mercy:6,sel: -6,lapse:12,nets:5,away:4,steady:42,back:6,within:3,morale:4,fans:3,age:17},



flaw:{last:6,need:3,needS:2,gap:25,max:3,first:25,fix:3,fix0: -2,fixOk:4,trust:6,again: -4,clean:3,dossK:0.6,dossOut:3},

tour:{seam:['ENG','NZL','IRE','SCO'],spin:['IND','SRI','BAN','PAK','AFG'],age:18,camp:4,good:55,morale:5,fans:4},


coach:{age:20,every:7,sure:9,chance:0.3,quiet:5,up:1.3,down:0.85,buy:4,own: -4},



contract:{age:[21,31],gap:3,chance:0.3,at:0.4,low:0.8,up:1.1,down:0.75,holdForm:40,market:1},

controversy:{prov:3,send:2,gap:3,max:2,sorry:{selectors:2,fans: -3},stand:{selectors: -8,fans:5},ban:{selectors: -6,fans:4},quiet:{selectors: -4}},

quiet:{age:27,at:0.55},




gate:{perf:{peak:0,hot:0.5},life:{peak:0.5,hot:0.8}},


fresh:1,



pace:{at:[0.5,0.85],p:0.5,age:18,max:1,gap:3,cap:2}
};



var LIFE=[
{id:'bag',kicker:'THE AIRPORT',icon:'globe',title:'THE LOST BAG',auto:'borrow',
text:'The airline has sent your kit bag to another city. Your bats, your pads and your spare boots are in it. The next match is in two days.',
choices:[{id:'borrow',label:'BORROW KIT',sub:'A team-mate\'s spare bat and pads. Not quite right.',fx:{form: -2,team:2},
t:'The bag comes back on Thursday, the day after the match. The label says it went to three countries.'},
{id:'buy',label:'BUY NEW KIT',sub:'A new bat from the shop near the hotel. It will be stiff for a while.',fx:{form: -1,morale:2},
t:'You knock the new bat in on the hotel carpet. The guests in the room below complain.'}]},
{id:'bug',kicker:'THE PHYSIO',icon:'medic',title:'A STOMACH BUG',auto:'rest',when:function(p,nx){return!!nx&& !nx.ko;},
text:'Half the squad has a stomach bug from the team hotel, and now you have it too. The next match is tomorrow.',
choices:[{id:'rest',label:'SIT IT OUT',sub:'Miss the next match. Back fully well.',fx:{rest:1},
t:'A day in bed with dry toast. The physio checks on you by phone, from a distance.'},
{id:'play',label:'PLAY ANYWAY',sub:'Play while still weak.',fx:{form: -4},
t:'You play. The captain puts you at fine leg, close to the dressing room.'}]},
{id:'move',kicker:'AT HOME',icon:'house',title:'MOVING HOUSE',auto:'wait',
text:'The new flat is ready a month early. The removal van can come this week, in the middle of the season, or in six weeks, when it is over.',
choices:[{id:'now',label:'MOVE NOW',sub:'Boxes every evening for a week, then a home of your own.',fx:{form: -3,morale:4},
t:'Forty boxes, three of them marked BATS. The kettle was in the last one.'},
{id:'wait',label:'WAIT FOR THE SEASON\'S END',sub:'Live out of a bag until then.',fx:{morale: -2},
t:'The boxes wait in the hall. You step over them every morning on the way to training.'}]},
{id:'boots',kicker:'YOUR AGENT',icon:'contract',title:'THE BOOT DEAL',auto:'drop',when:function(p,nx){return lvlAt(nx)>=2;},
text:'Your boot sponsor is cutting costs. They will keep you on if you film two adverts and open a shop, all in the next two weeks.',
choices:[{id:'film',label:'DO IT',sub:'Two days of filming and a ribbon to cut.',fx:{form: -2,fans:3},
t:'The advert shows you running in slow motion towards a pair of boots. It is on before the evening news.'},
{id:'drop',label:'LET THEM GO',sub:'Buy your own boots and keep the two weeks for cricket.',fx:{morale: -2},
t:'You buy your own boots. They are the same boots, at full price.'}]},
{id:'roof',kicker:'AT HOME',icon:'house',title:'THE BUILDERS NEXT DOOR',auto:'plugs',
text:'The house next door is getting a new roof. The builders start at seven every morning, and they bring a radio.',
choices:[{id:'plugs',label:'EARPLUGS',sub:'Sleep through most of it.',fx:{form: -2},
t:'The earplugs block the hammering. They do not block the radio.'},
{id:'hotel',label:'THE TEAM HOTEL',sub:'Stay at the team hotel until the roof is on.',fx:{morale: -2,team:2},
t:'Three weeks in room 214. Your team-mates knock on the door to borrow the iron.'}]},
{id:'visa',kicker:'THE TEAM MANAGER',icon:'globe',title:'THE VISA',auto:'late',when:function(p,nx){return!!awayTour(p,nx);},
text:'Your visa for the tour of {nation} is stuck in an office. The rest of the squad flies on Monday.',
choices:[{id:'late',label:'FLY WHEN IT COMES',sub:'Join the squad two days late, with no time to settle.',fx:{form: -3},
t:'The visa arrives on Tuesday. You land the night before the match and find the hotel at midnight.'},
{id:'board',label:'ASK THE BOARD TO HELP',sub:'The board makes a call. The visa comes in time.',fx:{selectors: -2},
t:'The board makes one phone call and the visa arrives the next morning. The board mentions it at the next meeting, and the one after.'}]},
{id:'car',kicker:'AT HOME',icon:'house',title:'THE CAR',auto:'bus',
text:'Your car has broken down. The garage needs it for a week, and the training ground is forty minutes away.',
choices:[{id:'bus',label:'TAKE THE BUS',sub:'Up an hour earlier every day.',fx:{form: -1,fans:2},
t:'Someone takes a photo of you on the bus with your kit bag on your knees. It does well online.'},
{id:'lift',label:'ASK FOR LIFTS',sub:'A team-mate drives you in for a week.',fx:{morale: -1,team:2},
t:'A week of lifts from the reserve keeper. The same song plays all the way, every day.'}]},
{id:'tooth',kicker:'THE PHYSIO',icon:'medic',title:'THE TOOTHACHE',auto:'now',
text:'A back tooth has hurt for a week. The dentist can see you on the morning of the next match, or after the weekend.',
choices:[{id:'now',label:'THE MORNING OF THE MATCH',sub:'Fixed in time, with one side of your face numb for the warm-up.',fx:{form: -1,morale:2},
t:'The tooth is fixed by nine. You cannot feel your lip until the tea break.'},
{id:'wait',label:'AFTER THE WEEKEND',sub:'Play with it for a few more days.',fx:{form: -3},
t:'You play with the tooth. At lunch you chew on the other side.'}]},
{id:'lunch',kicker:'THE CLUB',icon:'calendar',title:'THE SPONSORS\' LUNCH',auto:'go',when:function(p,nx){return lvlAt(nx)>=2;},
text:'The club has booked you for a sponsors\' lunch on the morning of a match. Someone in the office put it in the wrong week.',
choices:[{id:'go',label:'GO TO THE LUNCH',sub:'A speech and some photos, then a short warm-up.',fx:{form: -2,fans:2},
t:'Soup, a speech and forty photos. You get to the ground with ten minutes of the warm-up left.'},
{id:'no',label:'SEND YOUR APOLOGIES',sub:'A signed shirt goes instead of you.',fx:{fans: -2},
t:'A signed shirt goes in your place. The sponsors frame it, and they mention it.'}]},
{id:'bus',kicker:'THE TEAM MANAGER',icon:'whistle',title:'THE TEAM BUS',auto:'wait',when:function(p,nx){return!!nx;},
text:'The team bus has broken down on the motorway, an hour from the ground. The match starts in three hours.',
choices:[{id:'wait',label:'WAIT WITH THE SQUAD',sub:'Arrive late together, with no proper warm-up.',fx:{form: -2,team:1},
t:'The new bus comes after ninety minutes. The squad warms up in the car park.'},
{id:'taxi',label:'TAKE A TAXI',sub:'Arrive in time to warm up, alone.',fx:{team: -2},
t:'You warm up alone on the outfield. The squad arrives as you finish. The dressing room is quiet all day.'}]}
];
var LIFE_BY={};
LIFE.forEach(function(L){LIFE_BY[L.id]=L;});
var FX_WORD={form:'FORM',morale:'MORALE',fans:'FANS',team:'DRESSING ROOM',selectors:'SELECTORS'};
var FLAWS={
b:{title:'THE GATE',word:'bowled',say:'The bowlers have seen the gap between bat and pad.',fixed:'the gap between bat and pad'},
l:{title:'ACROSS THE LINE',word:'LBW',say:'They have worked out that you play across the line early.',fixed:'playing across the line'},
s:{title:'OUT OF YOUR GROUND',word:'stumped',say:'The spinners have seen you come down the pitch too early.',fixed:'coming down the pitch too early'},
k:{title:'THE OUTSIDE EDGE',word:'caught behind',say:'They bowl a line outside off stump and wait for you to push at it.',fixed:'pushing at the ball outside off stump'},
short:{title:'THE SHORT BALL',word:'out to the short ball',say:'The analysts have the numbers: you get out to the short ball more than to anything else.',fixed:'the short ball'}
};
var HOW={bowled:'b',played_on:'b',lbw:'l',stumped:'s',caught_behind:'k'};

var PLANS={
bat:[{id:'time',name:'BAT TIME',say:'Bat for a session before you play a shot in the air.',up:['temperament','placement'],down:'power'},
{id:'attack',name:'TAKE THEM ON',say:'Put the bowlers under pressure from the first ball.',up:['power','timing'],down:'temperament'},
{id:'spin',name:'PLAY SPIN BETTER',say:'Use your feet to the spinners and sweep them off a length.',up:['vsSpin','placement'],down:'power'}],
pace:[{id:'dry',name:'BOWL DRY',say:'Six dots an over. Wait for the batter to get bored.',up:['accuracy','stamina'],down:'pace'},
{id:'deck',name:'HIT THE DECK',say:'Bang it in, hit the bat hard, and make them hop.',up:['pace','movement'],down:'variation'}],
spin:[{id:'air',name:'GIVE IT AIR',say:'Flight it, spin it hard, and get it to dip.',up:['movement','variation'],down:'accuracy'},
{id:'straight',name:'BOWL STRAIGHTER',say:'Bowl at the stumps every ball and let the pitch do the rest.',up:['accuracy','stamina'],down:'variation'}]
};
var SKILL={timing:'TIMING',power:'POWER',placement:'PLACEMENT',vsPace:'V PACE',vsSpin:'V SPIN',temperament:'TEMPERAMENT',
accuracy:'ACCURACY',pace:'PACE',movement:'MOVEMENT',variation:'VARIATION',stamina:'STAMINA',catching:'CATCHING',keeping:'GLOVEWORK'};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function hash(s){return U&&U.hashString?U.hashString(String(s)):7;}
function rngFor(s){return U.makeRng(hash(s));}
function upper(s){return String(s===null||s===undefined?'':s).toUpperCase();}
function lower(s){return String(s===null||s===undefined?'':s).toLowerCase();}
function own(s,p){return TC.Pron&&typeof s==='string'?TC.Pron.fill(s,null,{own:p||null}):s;}
function matchesOf(p){return p&&p.stats?p.stats.matches|0:0;}
function sbOf(p){if(!p)return null;if(!isObj(p.sb))p.sb={v:1};return p.sb;}
function news(p,kind,text,tag){var P=Pro();if(P&&typeof P.addNews==='function'){try{P.addNews(p,kind,text,tag);}catch(e){}}}
function timeline(p,kind,text){if(p&&Array.isArray(p.timeline))p.timeline.push({season:p.season,age:p.age,match:matchesOf(p),kind:kind,text:text});}
function queue(p){return p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue:[];}
function nextFx(p){return queue(p)[0]||null;}

function nextAfter(p,fx){var q=queue(p);return q[0]&&fx&&q[0].key===fx.key?q[1]||null:q[0]||null;}
function form(p,d){p.form=clamp(Math.round(num(p.form,50)+d),1,99);return d;}
function relOf(p){
var St=TC.ProStories;
if((!p.stories|| !isObj(p.stories.rel))&&St&&typeof St.ensure==='function'){try{St.ensure(p);}catch(e){}}
return p.stories&&isObj(p.stories.rel)?p.stories.rel:null;
}

function rel(p,k,d){
var R=relOf(p);
if(!R|| !isFinite(R[k]))return 0;
var was=R[k];
R[k]=clamp(Math.round(R[k]+d),0,100);
return R[k]-was;
}
function roleKind(p){
if(p.role==='pace')return'pace';
if(p.role==='spin')return'spin';
if(p.role==='allrounder_pace')return'arp';
if(p.role==='allrounder_spin')return'ars';
return'bat';
}
function bats(p){var k=roleKind(p);return k==='bat'||k==='arp'||k==='ars';}
function bowls(p){return roleKind(p)!=='bat';}
function seasonShare(p){
var c=p.cur||{},pl=Array.isArray(c.played)?c.played.length:0,q=queue(p).length;
return pl+q>0?pl/(pl+q):0;
}
function chip(text,up){return{text:text,up:up!==false};}
function pl(n,one,many){return n+' '+(n===1?one:many);}
function nationName(code){var n=PD()&&PD().nation?PD().nation(code):null;return n?n.name:code;}
function money(n){var P=Pro();try{return P&&typeof P.money==='function'?P.money(n):'T$'+Math.round(n);}catch(e){return'T$'+Math.round(n);}}
function active(p,slot){var P=Pro();try{return P&&P._xr?P._xr.activeContract(p,slot):null;}catch(e){return null;}}
function teamName(p,ref){var P=Pro();try{var t=P&&ref?P.teamInfo(ref,p):null;return t?t.name:'';}catch(e){return'';}}
function injNow(p){var S=p&&p.formState;return S&&S.inj?S.inj:null;}
function bigKind(kind){var F=Fm();return!!(F&&F.isBig&&F.isBig(kind));}

function logTail(p,n){var L=p.stats&&Array.isArray(p.stats.log)?p.stats.log:[];return L.slice(Math.max(0,L.length-n));}
function bigDay(e){
if(!e)return false;
return(e.bat&&num(e.bat.runs,0)>=50)||(e.bowl&&num(e.bowl.wkts,0)>=3)||num(e.perf,0)>=TUNE.drought.big;
}

function outOf(e){
var b=e&&e.bat;
if(!b||b.notOut)return null;
var h=String(b.how||'');
if(!h||h==='not out'||h==='retired')return null;
return HOW[h]||(h==='caught'?'c':'o');
}

function cardsThisSeason(p){
var s=p.season,n=0,Q=p.sb&&p.sb.qy;
if(isObj(p.tales)&&isObj(p.tales.n))n+=num(p.tales.n[s],0);
if(isObj(p.xr)&&isObj(p.xr.n))n+=num(p.xr.n[s],0);
if(isObj(Q)&&Q.s===s)n+=num(Q.n,0);
return n;
}
function noteCard(p,id){
var S=sbOf(p);
if(!S)return;
if(!isObj(S.qy)||S.qy.s!==p.season)S.qy={s:p.season,n:0};
S.qy.n=(S.qy.n|0)+1;

if(typeof id==='string'&&id){if(!isObj(S.cs))S.cs={};S.cs[id]=p.season;}
}

function recent(p,id){var C=p.sb&&isObj(p.sb.cs)?p.sb.cs:null;return!!C&&typeof C[id]==='number'&&p.season-C[id]<=TUNE.fresh;}

function formGate(p,kind,salt){
var F=Fm(),G=TUNE.gate[kind]||{},b=F&&F.band?F.band(p.form).id:'steady',m=num(G[b],1);
if(m>=1)return true;
if(m<=0)return false;
return rngFor(p.id+':gate:'+kind+':'+salt+':'+b+':'+p.season)()<m;
}
var LV={school:0,u19:0,club:1,domestic:2,franchise:3,international:4};
function lvlAt(fx){return fx?num(LV[fx.level],1):0;}

function awayTour(p,nx){
if(!nx||nx.level!=='international'||num(nx.gameNo,0)>0||num(nx.round,0)>0)return null;
var h=hostOf(p,nx);
return h&&h!==p.nation?h:null;
}

function sinceBigReturn(p){
var S=p.formState,L=S&&Array.isArray(S.log)?S.log:[],best=Infinity;
L.forEach(function(x){if(x&&x.done&&bigKind(x.kind))best=Math.min(best,matchesOf(p)-x.done);});
return best;
}


function surgeryPending(p){
var j=injNow(p),S=p.sb||{},T=TUNE.surgery;
if(!j||j.phase!=='out'||j.missed>0|| !bigKind(j.kind)||T.kinds.indexOf(j.kind)<0||num(j.out,0)<T.min)return null;
if(isObj(S.su)&&S.su.j===j.id)return null;
return j;
}
function surgeryOuts(p,j){
var F=Fm(),T=TUNE.surgery,cap=F&&F.outCap?F.outCap(p,j):99;
return{now:j.out,op:Math.max(j.out,Math.min(cap,j.out+T.op.out)),manage:Math.max(2,Math.round(j.out*T.manage.out))};
}
function fitnessPending(p){
var j=injNow(p),S=p.sb||{};
if(!j||j.phase!=='out'|| !bigKind(j.kind)||num(j.missed,0)<TUNE.fitness.missed||num(j.out,0)!==1|| !nextFx(p))return null;
if(isObj(S.pf)&&S.pf.j===j.id)return null;
return j;
}
function passChance(j){
var T=TUNE.fitness,rb=j.rehab||{};
return clamp(T.pass+T.book*num(rb.book,0)+T.push*num(rb.push,0),T.lo,T.hi);
}


function droughtCheck(p,fx){
var T=TUNE.drought,S=sbOf(p);
if(S.dr&& !S.dr.end)return;
if(num(p.age,0)<T.age||matchesOf(p)<T.first||(S.drN|0)>=T.max||matchesOf(p)-num(S.drL,-999)<T.gap)return;
if(injNow(p)||(fx&&(fx.level==='school'||fx.level==='u19')))return;
if(sinceBigReturn(p)<T.n+T.mercy)return;
var L=logTail(p,T.n);
if(L.length<T.n)return;
var kind=bats(p)?'bat':'bowl',i,sum=0;
for(i=0;i<L.length;i++){if(bigDay(L[i]))return;sum+=num(L[i].perf,50);}
if(sum/L.length>=T.perf)return;

if(recent(p,'drought')||(S.dr&&p.season-num(S.dr.s,-99)<=TUNE.fresh)|| !formGate(p,'perf','drought'))return;
if(kind==='bat'&&L.filter(function(e){return e.bat;}).length<T.n-2)kind='bowl';
var list=L.map(function(e){return kind==='bat'?(e.bat?e.bat.runs+(e.bat.notOut?'*':''):'-'):(e.bowl?e.bowl.wkts+'/'+e.bowl.runs:'-');});
S.dr={s:p.season,m:matchesOf(p),k:kind,list:list.slice(-5),c:null,sel:rel(p,'selectors',T.sel)};
S.drN=(S.drN|0)+1;
S.drL=matchesOf(p);
}

function droughtAfter(p,e){
var S=p.sb,D=S&&S.dr,T=TUNE.drought;
if(!D||D.end)return;
if(bigDay(e)){
D.end=matchesOf(p);
if(D.sel)rel(p,'selectors',-D.sel);
var what=e.bat&&e.bat.runs>=50?e.bat.runs+(e.bat.notOut?'*':''):e.bowl&&e.bowl.wkts>=3?e.bowl.wkts+'/'+e.bowl.runs:'a big day';
if(D.c==='back'&&matchesOf(p)-D.m<=T.within+1){
form(p,T.back);rel(p,'morale',T.morale+1);rel(p,'fans',T.fans);
timeline(p,'note','BACK MYSELF paid off: the drought ended with '+what);
news(p,'press',own('THE DROUGHT IS OVER: '+what+'. {own.He} changed nothing and said so afterwards. The selectors have put the pen down.',p),'comeback');
}else{
timeline(p,'note','The drought ended: '+what);
news(p,'press','THE DROUGHT IS OVER: '+what+'. The selectors have put the pen down.','comeback');
}
delete D.list;
return;
}
if(matchesOf(p)-D.m>=T.lapse){D.end=matchesOf(p);delete D.list;if(D.sel)rel(p,'selectors',-D.sel);}
}


function flawCheck(p,fx,relaxed){
var T=TUNE.flaw,S=sbOf(p);
if(!bats(p)||(S.fl&& !S.fl.end)||(S.flN|0)>=T.max||matchesOf(p)<T.first||matchesOf(p)-num(S.flL,-999)<T.gap)return null;
if(fx&&(fx.level==='school'||fx.level==='club'||fx.level==='u19'))return null;
var outs=[],L=p.stats&&Array.isArray(p.stats.log)?p.stats.log:[];
for(var i=L.length-1;i>=0&&outs.length<T.last;i--){var o=outOf(L[i]);if(o)outs.push(o);}
if(outs.length<T.last)return null;
var cnt={};
outs.forEach(function(o){cnt[o]=(cnt[o]|0)+1;});
var need=relaxed?T.need-1:T.need,k=null;
['l','b','k'].forEach(function(x){if(!k&&(cnt[x]|0)>=need)k=x;});
if(!k&&(cnt.s|0)>=(relaxed?T.needS-1:T.needS)&&(cnt.s|0)>=1)k='s';

if(!k&&(cnt.c|0)>=T.dossOut){
var St=TC.ProStories,d=null;
try{d=St&&typeof St.scoutFor==='function'?St.scoutFor(p):null;}catch(e){d=null;}
if(d&&d.weak==='short'&&num(d.k,0)>=T.dossK)k='short';
}
if(!k)return null;

if(recent(p,'flaw')||(S.fl&&p.season-num(S.fl.s,-99)<=TUNE.fresh)|| !formGate(p,'perf','flaw'))return null;
S.fl={k:k,s:p.season,m:matchesOf(p),n:k==='short'?0:cnt[k]|0,of:outs.length,c:null,left:0};
S.flN=(S.flN|0)+1;
S.flL=matchesOf(p);
return S.fl;
}
function flawAfter(p,e){
var S=p.sb,F=S&&S.fl,T=TUNE.flaw;
if(!F||F.end|| !F.c)return;
var W=FLAWS[F.k],o=outOf(e),same=F.k!=='short'&&o===F.k;
if(F.c==='nets'){
F.left=Math.max(0,(F.left|0)-1);
if(F.left<=0){
F.end=matchesOf(p);
form(p,T.fixOk);
timeline(p,'note','Fixed a flaw in the nets: '+W.fixed);
news(p,'press',own('FIXED: {own.he} has worked on '+W.fixed+' in the nets, and it shows. The analysts need a new plan.',p),'comeback');
}
return;
}
if(same){
form(p,T.again);
F.hit=(F.hit|0)+1;
news(p,'press',own('THE SAME AGAIN: '+W.word+' again. The press asked about '+W.fixed+', and {own.he} said {own.he} was not worried.',p),'press');
}
F.left=Math.max(0,(F.left|0)-1);
if(F.left<=0){
F.end=matchesOf(p);
if(F.k==='short'){var St=TC.ProStories,d=null;try{d=St&&St.scoutFor?St.scoutFor(p):null;}catch(eS){d=null;}if(d&&d.weak==='short')F.hit=1;}
if(!F.hit){form(p,T.clean);timeline(p,'note','A flaw gone without the nets: '+W.fixed);}
}
}


function condOf(code){var T=TUNE.tour;return T.seam.indexOf(code)>=0?'seam':T.spin.indexOf(code)>=0?'spin':null;}
function hostOf(p,fx){
if(!fx)return null;
if(fx.home)return p.nation;
if(fx.ev){
var c=p.cur&&p.cur.comps?p.cur.comps[fx.comp]:null;
return c&&c.t&&c.t.host?c.t.host:null;
}
var o=String(fx.opp||'');
return o.indexOf('nat:')===0?o.slice(4):null;
}
function tourPending(p){
var nx=nextFx(p),T=TUNE.tour,S=p.sb||{};
if(!nx||injNow(p)||nx.level!=='international'||num(p.age,0)<T.age||num(nx.gameNo,0)>0||num(nx.round,0)>0)return null;
var host=hostOf(p,nx),cond=host&&host!==p.nation?condOf(host):null;
if(!cond||(isObj(S.trS)&&S.trS[cond]))return null;

if(isObj(S.trS)&&(S.trS.seam===p.season||S.trS.spin===p.season))return null;
return{fx:nx,host:host,cond:cond};
}
function tourAfter(p,fx,e){
var S=p.sb,R=S&&S.tr,T=TUNE.tour;
if(!R)return;
if(R.done){S.tr=null;return;}
if(fx&&fx.window===R.w){R.perf.push(Math.round(num(e&&e.perf,50)));R.runs+=e&&e.bat?num(e.bat.runs,0):0;R.wk+=e&&e.bowl?num(e.bowl.wkts,0):0;}
var nx=nextAfter(p,fx);
if(nx&&nx.window===R.w)return;
S.tr=null;
if(!R.perf.length)return;
var m=R.perf.reduce(function(a,b){return a+b;},0)/R.perf.length,nm=nationName(R.host);
var figs=(bats(p)?R.runs+' runs':'')+(bats(p)&&bowls(p)?' and ':'')+(bowls(p)?pl(R.wk,'wicket','wickets'):'');
if(m>=T.good){
timeline(p,'note','The tour of '+nm+': '+figs+' in '+pl(R.perf.length,'match','matches')+'. Conditions mastered');
if(R.c==='trust'){rel(p,'morale',T.morale);rel(p,'fans',T.fans);}
news(p,'press',own('THE TOUR OF '+upper(nm)+': '+figs+'. {own.He} worked out the conditions, and the selectors wrote that down.',p),'press');
}else{
timeline(p,'note','The tour of '+nm+': '+figs+' in '+pl(R.perf.length,'match','matches')+'. A hard tour');
news(p,'press','THE TOUR OF '+upper(nm)+': '+figs+'. A hard tour, and a lesson for the next one.','press');
}
}


function planFor(p){
var k=roleKind(p),L=k==='pace'||k==='arp'?PLANS.pace:k==='spin'||k==='ars'?PLANS.spin:PLANS.bat;
if((k==='arp'||k==='ars')&&hash(p.id+':coachk:'+p.season)%2)L=PLANS.bat;
return L[hash(p.id+':coach:'+p.season)%L.length];
}
function planById(id){var all=PLANS.bat.concat(PLANS.pace,PLANS.spin);for(var i=0;i<all.length;i++)if(all[i].id===id)return all[i];return null;}
function coachWho(p){
var I=p.intl||{};
if(I.status==='squad')return{who:nationName(p.nation),intl:true};
var d=active(p,'domestic');
return d?{who:teamName(p,d.team)||'Your province',intl:false}:null;
}
function coachCheck(p,force){
var T=TUNE.coach,S=sbOf(p);
if(p.retired||num(p.age,0)<T.age||(S.co&&S.co.s===p.season))return false;
var since=p.season-num(S.coS,-99),w=coachWho(p);
if(!w)return false;
if(!force){
if(since<T.every)return false;
if(since<T.sure&&rngFor(p.id+':coachroll:'+p.season)()>=T.chance)return false;
}else if(since<T.quiet)return false;
var P=planFor(p);
S.co={s:p.season,plan:P.id,who:w.who,intl:w.intl?1:0,c:null};
S.coS=p.season;
return true;
}
function contractCheck(p,force){
var T=TUNE.contract,S=sbOf(p),d=active(p,'domestic');
if(!d||d.until!==p.season||num(p.age,0)<T.age[0]||num(p.age,0)>T.age[1]||p.retired)return false;
if((S.ct&&S.ct.s===p.season)||p.season-num(S.ctS,-99)<T.gap)return false;
var X=isObj(p.xr)?p.xr:null,plan=X&&X.plan?X.plan:{};
if(plan.prov||plan.nat||plan.lastDeal)return false;
if(TC.ProStanding&&TC.ProStanding.atRisk(p))return false;
if(!force&&seasonShare(p)<T.at)return false;
var F=p.formState,big=F&&Array.isArray(F.big)&&F.big.some(function(s){return p.season-s<=1;});
if(!force&& !big&&rngFor(p.id+':ctroll:'+p.season)()>=T.chance)return false;
if(!formGate(p,'life','contract'))return false;
S.ct={s:p.season,team:d.team,sal:num(d.salary,0),inj:big?1:0,c:null};
S.ctS=p.season;
return true;
}
function provThisSeason(p){
var St=p.stories,t=St&&St.persona&&St.persona.t?num(St.persona.t.provocative,0):0,S=sbOf(p);
if(!isObj(S.pv)||S.pv.s!==p.season)S.pv={s:p.season,n0:t};
return t-num(S.pv.n0,t);
}
function rowCheck(p,fx,fig){
var T=TUNE.controversy,S=sbOf(p),n=provThisSeason(p);
if(!fx||fx.level==='school'||fx.level==='club'||fx.level==='u19')return false;
if((S.cvN|0)>=T.max||p.season-num(S.cvS,-99)<T.gap||(S.cv&& !S.cv.c))return false;
var send=n>=T.send&&fig&&fig.bowl&&num(fig.bowl.wkts,0)>=3;
if(!send&&n<T.prov)return false;
if(!formGate(p,'life','row'))return false;
S.cv={s:p.season,k:send?'sendoff':'misquote',c:null,opp:fx.opp?teamName(p,fx.opp):''};
S.cvS=p.season;
S.cvN=(S.cvN|0)+1;
return true;
}



function afterMatch(p,ctx){
if(!p||p.retired)return;
var fx=ctx&&ctx.fx,fig=(ctx&&ctx.fig)||{},S=sbOf(p),e=logTail(p,1)[0]||null;
provThisSeason(p);
droughtAfter(p,e);
flawAfter(p,e);
tourAfter(p,fx,e);
if(injNow(p))return;

if(pendingAny(p))return;
droughtCheck(p,fx);
if(S.dr&& !S.dr.c&& !S.dr.end)return;
if(flawCheck(p,fx,false))return;
if(rowCheck(p,fx,fig))return;
if(contractCheck(p,false))return;

var Q=TUNE.quiet;
if(num(p.age,0)>=Q.age&&seasonShare(p)>=Q.at&& !cardsThisSeason(p)&& !(S.qf===p.season)){
S.qf=p.season;
if(contractCheck(p,true)||flawCheck(p,fx,true)||coachCheck(p,true))return;
}
paceCheck(p,fx);
}

function paceCheck(p,fx){
var T=TUNE.pace,S=sbOf(p);
if(num(p.age,0)<T.age|| !fx||lvlAt(fx)<1)return false;
var share=seasonShare(p),want=0;
T.at.forEach(function(a){if(share>=a)want++;});
var Q=isObj(S.lq)&&S.lq.s===p.season?S.lq:(S.lq={s:p.season,k:0,n:0});
if(want<=Q.k)return false;
Q.k=want;
if(Q.n>=T.max||cardsThisSeason(p)>=want||otherCard(p))return false;
if(rngFor(p.id+':pace:'+p.season+':'+want)()>=T.p)return false;
return lifeDraw(p,nextAfter(p,fx));
}

function otherCard(p){
if(pendingAny(p)||lifePending(p))return true;
var K=TC.ProSkills,v=null;
try{v=K&&typeof K.pending==='function'?K.pending(p):null;}catch(e){v=null;}
return!!v|| !!(isObj(p.tales)&&p.tales.pend)|| !!(isObj(p.xr)&&p.xr.pend);
}

function lifeDraw(p,nx){
var T=TUNE.pace,S=sbOf(p),U=isObj(S.lu)?S.lu:(S.lu={});
if(!formGate(p,'life','pace'+(S.lq?S.lq.k:0)))return false;
var ok=LIFE.filter(function(L){
var u=U[L.id];
if(u&&(p.season-num(u[0],-99)<T.gap||num(u[1],0)>=T.cap))return false;
try{return!L.when|| !!L.when(p,nx);}catch(e){return false;}
});
if(!ok.length)return false;
var L=ok[hash(p.id+':life:'+p.season+':'+matchesOf(p))%ok.length],v={};
if(L.id==='visa')v.nation=nationName(awayTour(p,nx));
S.lf={id:L.id,s:p.season,m:matchesOf(p),c:null,v:v};
U[L.id]=[p.season,num(U[L.id]&&U[L.id][1],0)+1];
if(isObj(S.lq))S.lq.n++;
return true;
}
function lifePending(p){var L=p.sb&&p.sb.lf;return L&& !L.c&&L.s===p.season&&LIFE_BY[L.id]?L:null;}

function fxText(fx){
var W={form:'form',morale:'morale',fans:'the fans',team:'the dressing room',selectors:'the selectors'},out=[];
['form','morale','fans','team','selectors'].forEach(function(k){if(fx&&fx[k])out.push(W[k]+' '+(fx[k]>0?'+':'\u2212')+Math.abs(fx[k]));});
if(!out.length)return'';
var t=out.join(', ');
return' '+t.charAt(0).toUpperCase()+t.slice(1)+'.';
}

function lifeApply(p,L,c){
var chips=[],fx=c.fx||{};
if(fx.rest&&nextFx(p)){sbOf(p).rest={key:nextFx(p).key,why:L.id};chips.push(chip('NEXT MATCH OFF',false));}
if(fx.form){form(p,fx.form);chips.push(chip('FORM '+(fx.form>0?'+':'\u2212')+Math.abs(fx.form),fx.form>0));}
['morale','fans','team','selectors'].forEach(function(k){
if(!fx[k])return;
var d=rel(p,k,fx[k]);


if(Math.abs(d)>=0.05)chips.push(chip(FX_WORD[k]+' '+(fx[k]>0?'+':'\u2212')+Math.abs(fx[k]),fx[k]>0));
});
return chips;
}

function seasonTurn(p){
if(!p||p.retired)return;
var S=sbOf(p);
if(S.cv&& !S.cv.c)S.cv.c='quiet';
if(S.ct&& !S.ct.c)S.ct.c='sign';
if(S.co&& !S.co.c)S.co.c='buy';
if(S.dr&& !S.dr.end){S.dr.end=matchesOf(p);if(S.dr.sel)rel(p,'selectors',-S.dr.sel);}
if(S.lf&& !S.lf.c)S.lf.c='gone';
S.tr=null;
coachCheck(p,false);
}

function restText(p,why){
if(why==='drought')return own('A match off, as {own.he} chose: away from the nets and the numbers for a week. Back fresher.',p);
if(why==='ban')return own('Banned for one match after the send-off. {own.He} watched from the stands.',p);
if(why==='bug')return own('Off sick: a stomach bug from the team hotel. {own.He} will be back for the next one.',p);
return null;
}

function offers(p,list){
var S=p&&p.sb,C=S&&S.ct,T=TUNE.contract,P=Pro();
if(!C||C.s!==p.season||C.done|| !Array.isArray(list)|| !P|| !P._xr)return list;
if(!C.c)C.c='sign';
C.done=1;
var out=list.filter(function(o){return!(o.slot==='domestic'&&o.team===C.team);});
var H=P._xr,rng=rngFor(p.id+':ctoffer:'+p.season),base=Math.max(1000,C.sal||12000+H.selOvr(p)*450),promise=H.naturalPromise(p);
try{
if(C.c==='market'){
var n=PD().nation(p.nation),provs=n?n.provinces.filter(function(v){return'dom:'+v.id!==C.team;}):[];
if(provs.length){
var pick=provs[hash(p.id+':market:'+p.season)%provs.length];
out.unshift(H.makeOffer(p,'domestic','dom:'+pick.id,base*T.market,2,promise,rng,'You tested the market. They want you, at the going rate.'));
}
}else if(C.c==='sign'){
out.unshift(H.makeOffer(p,'domestic',C.team,base*T.low,2,promise,rng,'The deal you signed: two seasons, a little less money.'));
}else{
var fit= !injNow(p)&&num(p.form,50)>=T.holdForm&& !(p.formState&&p.formState.missed&&num(p.formState.missed[p.season],0)>num(C.mis,0)+3);
out.unshift(H.makeOffer(p,'domestic',C.team,base*T.low*(fit?T.up/T.low:T.down/T.low),1,promise,rng,
fit?'You held out, and the season did the talking. A better offer.':'You held out, and the season did not help. A lower offer.'));
C.fit=fit?1:0;
}
}catch(e){return list;}
return out;
}

function drillMul(p,k){
var S=p&&p.sb,C=S&&S.co;
if(!C||C.s!==p.season||C.c!=='buy')return 1;
var P=planById(C.plan);
if(!P)return 1;
return P.up.indexOf(k)>=0?TUNE.coach.up:P.down===k?TUNE.coach.down:1;
}


function droughtPending(p){var D=p.sb&&p.sb.dr;return D&& !D.c&& !D.end&&nextFx(p)?D:null;}
function flawPending(p){var F=p.sb&&p.sb.fl;return F&& !F.c&& !F.end?F:null;}
function coachPending(p){var C=p.sb&&p.sb.co;return C&& !C.c&&C.s===p.season?C:null;}
function contractPending(p){var C=p.sb&&p.sb.ct;return C&& !C.c&&C.s===p.season?C:null;}
function rowPending(p){var C=p.sb&&p.sb.cv;return C&& !C.c&&C.s===p.season?C:null;}
function pendingAny(p){return!!(droughtPending(p)||flawPending(p)||coachPending(p)||contractPending(p)||rowPending(p));}


function pending(p,when){
if(!p||p.retired)return null;
var v=null;
if(when!=='later'){
var j=surgeryPending(p);
if(j){
var o=surgeryOuts(p,j),part=lower(j.part||'injury');
return{id:'surgery',key:'surgery:'+j.id,kicker:'THE SURGEON',icon:'medic',title:'SURGERY OR NOT?',auto:'op',src:'sb',



text:'The scan is back: '+lower(j.label)+'. As it stands you are out for '+o.now+' '+(o.now===1?'match':'matches')+'. The surgeon can operate now'+(o.op>o.now?': a longer wait, and the ':', and the ')+part+' comes back as good as new. Or the physio can manage it: back sooner, but stiff for a while and likelier to go again.',
choices:[{id:'op',label:'OPERATE NOW',sub:'Out for '+o.op+' '+(o.op===1?'match':'matches')+'. Back fully, and half as likely to go again.'},
{id:'manage',label:'MANAGE IT',sub:'Out for '+o.manage+' '+(o.manage===1?'match':'matches')+'. Back stiff for a few matches, and likelier to go again.'}]};
}
var f=fitnessPending(p);
if(f){
var pc=Math.round(passChance(f)*100);
return{id:'fitness',key:'fitness:'+f.id,kicker:'THE PHYSIO',icon:'medic',title:'PROVE YOUR FITNESS',auto:'test',src:'sb',
text:f.missed+' matches out, and one more to go. Before the selectors pick you again, the physio wants proof. Take a fitness test now, or spend an extra week in the nets first.',
choices:[{id:'test',label:'TAKE THE TEST',sub:'About '+pc+' in 100 pass. Pass: back next week, and sharper. Fail: one more match out.'},
{id:'nets',label:'AN EXTRA WEEK IN THE NETS',sub:'One more match out for certain. Back sharpest of all.'}]};
}
if(when==='now')return null;
}
var D=droughtPending(p);
if(D){
var bat=D.k==='bat';
return{id:'drought',key:'drought:'+D.m,kicker:'THE SELECTORS',icon:'down',title:'THE DROUGHT',auto:'nets',src:'sb',
text:(bat?'Eight innings without a fifty: ':'Eight matches without a three-for: ')+D.list.join(', ')+'. The selectors have noticed, and one of them said the word "rest" out loud. How do you answer it?',
choices:[{id:'nets',label:'EXTRA NETS',sub:'Two hours a day with the '+(bat?'batting':'bowling')+' coach. Form +'+TUNE.drought.nets+' now.'},
{id:'away',label:'A MATCH OFF',sub:'Miss the next match. Form back to steady, and morale up.'},
{id:'back',label:'BACK MYSELF',sub:'Change nothing. A big day in the next '+TUNE.drought.within+' matches pays double.'}]};
}
var F=flawPending(p);
if(F){
var W=FLAWS[F.k];
return{id:'flaw',key:'flaw:'+F.m,kicker:'THE ANALYSTS',icon:'eye',title:W.title,auto:'nets',src:'sb',
text:(F.k==='short'?W.say:upper(W.word.charAt(0))+W.word.slice(1)+' '+F.n+' times in your last '+F.of+' dismissals. '+W.say)+' Every analyst in the country has the footage.',
choices:[{id:'nets',label:'FIX IT IN THE NETS',sub:TUNE.flaw.fix+' matches to unlearn it. Form '+TUNE.flaw.fix0+' now, +'+TUNE.flaw.fixOk+' once it is fixed.'},
{id:'trust',label:'TRUST MY GAME',sub:'Change nothing. Out that way again in the next '+TUNE.flaw.trust+' matches and the press will ask each time.'}]};
}
var t=tourPending(p);
if(t){
var nm=nationName(t.host),r=p.ratings||{};
var line=t.cond==='seam'
?'The ball swings and seams there, and the pitches are green. '+(bats(p)?'Your V PACE is '+num(r.vsPace,50)+'.':'Your MOVEMENT is '+num(r.movement,50)+'.')
:'The pitches are dry and turn from the first day. '+(bats(p)?'Your V SPIN is '+num(r.vsSpin,50)+'.':'Your ACCURACY is '+num(r.accuracy,50)+'.');

var fn=p.condFam&&typeof p.condFam==='object'?num(p.condFam[t.cond],0):0,fc=TC.Pro&&TC.Pro.FAM_CAMP?TC.Pro.FAM_CAMP:2;
var seen=fn?' You have played '+pl(fn,'match','matches')+' in conditions like these.':' You have never played in conditions like these.';
return{id:'tour',key:'tour:'+t.fx.key,kicker:'THE TOUR',icon:'globe',title:'A TOUR OF '+upper(nm),auto:'camp',src:'sb',
text:'Your first tour of '+nm+'. '+line+seen+' The coach has a plan to get you ready.',
choices:[{id:'camp',label:'A CONDITIONS CAMP',sub:'A week early, on pitches like theirs. Form +'+TUNE.tour.camp+' for the tour, and it counts as '+fc+' matches in conditions like these.'},
{id:'trust',label:'TRUST MY GAME',sub:'Go as you are. A good tour earns more: morale up, and the fans.'}]};
}
var C=coachPending(p);
if(C){
var P=planById(C.plan);
if(P){
return{id:'coach',key:'coach:'+C.s,kicker:'THE NEW COACH',icon:'whistle',title:'A NEW COACH',auto:'buy',src:'sb',
text:C.who+' have a new coach, and a plan called '+P.name+': "'+P.say+'" The coach wants your nets this season spent on '+SKILL[P.up[0]]+' and '+SKILL[P.up[1]]+'.',
choices:[{id:'buy',label:'BUY IN',sub:SKILL[P.up[0]]+' and '+SKILL[P.up[1]]+' train 30% faster in the nets this season, '+SKILL[P.down]+' 15% slower. The coach backs you.'},
{id:'own',label:'KEEP MY GAME',sub:'Your nets stay as they are. The coach notices, and the selectors cool on you a little.'}]};
}
}
var K=contractPending(p);
if(K){
var nmK=teamName(p,K.team)||'Your province';
return{id:'contract',key:'contract:'+K.s,kicker:'YOUR AGENT',icon:'contract',title:'THE CONTRACT',auto:'sign',src:'sb',
text:nmK+' want to keep you, on 20% less: '+money(K.sal*TUNE.contract.low)+' a season. '+(K.inj?'They point to the matches you missed injured.':'They say the budget is tight this year.')+' What do you tell your agent?',
choices:[{id:'sign',label:'SIGN IT',sub:'Two seasons at 20% less. Settled.'},
{id:'hold',label:'HOLD OUT',sub:'Wait for the season\'s end. Fit and in form then: 10% more than now. If not, 25% less.'},
{id:'market',label:'TEST THE MARKET',sub:'Talk to the other provinces. One will pay the going rate. Your own side will not make an offer.'}]};
}
var R=rowPending(p);
if(R){
var send=R.k==='sendoff';
return{id:'controversy',key:'controversy:'+R.s,kicker:'THE PAPERS',icon:'news',title:send?'THE SEND-OFF':'A ROW IN THE PAPERS',auto:'sorry',src:'sb',
text:send?'The cameras caught what you said to '+(R.opp?TC.poss(R.opp):'their')+' batter after the wicket. The match referee has the footage, and so do the papers.'
:'A paper printed half of what you said at your last press conference, and it reads badly. The board have asked you to explain.',
choices:[{id:'sorry',label:'SAY SORRY',sub:'A short statement. The selectors relax. Some fans think less of you.'},
{id:'stand',label:'STAND BY IT',sub:send?'A one-match ban. The fans will love you for it, the selectors will not.':'The fans will love you for it, the selectors will not.'},
{id:'quiet',label:'SAY NOTHING',sub:'It blows over in a week or two. The selectors remember.'}]};
}

var Lf=lifePending(p);
if(Lf){
var LL=LIFE_BY[Lf.id],vv=Lf.v||{};
var fill=function(t){return own(String(t).replace(/\{nation\}/g,vv.nation||'the tour'),p);};
return{id:'life',life:LL.id,key:'life:'+LL.id+':'+Lf.s,kicker:LL.kicker,icon:LL.icon,title:LL.title,auto:LL.auto,src:'sb',
text:fill(LL.text),
choices:LL.choices.map(function(c){return{id:c.id,label:c.label,sub:fill(c.sub)+fxText(c.fx)};})};
}
return v;
}

var RESULT={
surgery:{op:['OPERATE NOW','The surgeon operated on Tuesday. The physio has the plan on the wall, a match at a time.'],
manage:['MANAGE IT','Ice, strapping and a careful plan. The physio will manage it a week at a time.']},
fitness:{pass:['TAKE THE TEST','Sprints, a bleep test, then forty minutes in the nets. The physio signed the form.'],
fail:['TAKE THE TEST','The sprints were fine. The last ten minutes in the nets were not. One more week, then the test again.'],
nets:['AN EXTRA WEEK IN THE NETS','A week of nets and middle practice. No rush, and no doubts when you are back.']},
drought:{nets:['EXTRA NETS','Two hours a day. The coach found the problem on the second morning.'],
away:['A MATCH OFF','A week at home. The scorebook stays in the bag.'],
back:['BACK MYSELF','You change nothing. The selectors will be watching the next three matches.']},
flaw:{nets:['FIX IT IN THE NETS','A hundred balls a day on it. It feels strange for a while, then it feels normal.'],
trust:['TRUST MY GAME','You tell the analysts nothing and the press less.']},
tour:{camp:['A CONDITIONS CAMP','A week early, on pitches like theirs. Your feet know where to go now.'],
trust:['TRUST MY GAME','You pack the same bat and the same plan.']},
coach:{buy:['BUY IN','The coach has your nets for the season. The coach also has your phone number.'],
own:['KEEP MY GAME','You thank the coach for the plan and keep your own.']},
contract:{sign:['SIGN IT','Two seasons, signed. Your agent wanted more, but your agent always wants more.'],
hold:['HOLD OUT','Your agent tells them you will talk at the season\'s end. They did not like it.'],
market:['TEST THE MARKET','Your agent makes some calls. The other provinces are interested.']},
controversy:{sorry:['SAY SORRY','A short statement, and you meant it. The story is gone by the weekend.'],
stand:['STAND BY IT','You said what you said. The fans made a banner of it.'],
quiet:['SAY NOTHING','No statement. The story runs for a week, then something else happens.']}
};

function choose(p,cid){
var v=pending(p);
if(!v)return{error:'none'};
if(!v.choices.some(function(c){return c.id===cid;}))return{error:'choice'};
var S=sbOf(p),chips=[],res=cid,F=Fm(),T,j,adj;
if(v.id==='life'){

var LL=LIFE_BY[v.life],cc=null;
LL.choices.forEach(function(c){if(c.id===cid)cc=c;});
S.lf.c=cid;
chips=lifeApply(p,LL,cc);
timeline(p,'note',LL.title.charAt(0)+LL.title.slice(1).toLowerCase()+': '+cc.label.toLowerCase());
noteCard(p,'life-'+LL.id);
return{ok:true,label:cc.label,text:own(cc.t,p),chips:chips};
}
if(v.id==='surgery'){
T=TUNE.surgery;j=injNow(p);
var o=surgeryOuts(p,j);
S.su={j:j.id,c:cid};
if(cid==='op'){
adj=F.adjust(p,{out:o.op-j.out,k:T.op.k,risk:T.op.risk});
chips.push(chip('OUT '+adj.out+' MATCHES',false),chip('BACK FULLY'),chip('SETBACK RISK HALVED'));
timeline(p,'injury','Surgery on the '+lower(j.part||'injury')+': out for '+adj.out+' matches');
}else{
adj=F.adjust(p,{out:o.manage-j.out,k:T.manage.k,fade:T.manage.fade,risk:T.manage.risk});
chips.push(chip('OUT '+adj.out+' MATCHES'),chip('STIFF FOR A FEW MATCHES BACK',false),chip('SETBACK RISK ×'+T.manage.risk,false));
timeline(p,'injury','Managing the '+lower(j.part||'injury')+' without surgery: out for '+adj.out+' matches');
}
}else if(v.id==='fitness'){
T=TUNE.fitness;j=injNow(p);
S.pf={j:j.id,c:cid};
if(cid==='test'){
var pass=rngFor(p.id+':fit:'+j.id)()<passChance(j);
if(!pass){adj=F.adjust(p,{out:1});if(!adj.out||adj.out<2)pass=true;}
if(pass){F.adjust(p,{k:T.passK});chips.push(chip('TEST PASSED'),chip('BACK NEXT WEEK'));res='pass';}
else{chips.push(chip('TEST FAILED',false),chip('ONE MORE MATCH OUT',false));res='fail';}
S.pf.r=pass?'pass':'fail';
}else{
adj=F.adjust(p,{out:1,k:T.netsK,fade:T.netsFade});
chips.push(chip('ONE MORE MATCH OUT',false),chip('BACK SHARPEST'));
}
}else if(v.id==='drought'){
T=TUNE.drought;S.dr.c=cid;
if(cid==='nets'){form(p,T.nets);chips.push(chip('FORM +'+T.nets));}
else if(cid==='away'){
S.rest={key:nextFx(p).key,why:'drought'};
var d0=Math.max(T.away,T.steady-num(p.form,50));
form(p,d0);rel(p,'morale',T.morale);
chips.push(chip('NEXT MATCH OFF',false),chip('FORM +'+d0),chip('MORALE +'+T.morale));
}else chips.push(chip('NO CHANGE YET'),chip('A BIG DAY PAYS DOUBLE'));
chips.push(chip('THE SELECTORS ARE WATCHING',false));
}else if(v.id==='flaw'){
T=TUNE.flaw;S.fl.c=cid;
if(cid==='nets'){S.fl.left=T.fix;form(p,T.fix0);chips.push(chip('FORM '+T.fix0+' NOW',false),chip('FIXED IN '+T.fix+' MATCHES'));}
else{S.fl.left=T.trust;chips.push(chip('NO CHANGE'),chip('THE PRESS WILL ASK',false));}
}else if(v.id==='tour'){
T=TUNE.tour;
var tp=tourPending(p);
S.trS=isObj(S.trS)?S.trS:{};
S.trS[tp.cond]=p.season;
S.tr={host:tp.host,cond:tp.cond,w:tp.fx.window,c:cid,perf:[],runs:0,wk:0};
if(cid==='camp'){
form(p,T.camp);chips.push(chip('FORM +'+T.camp));

if(TC.Pro&&typeof TC.Pro.famAdd==='function'){TC.Pro.famAdd(p,tp.cond,TC.Pro.FAM_CAMP);chips.push(chip('USED TO THE CONDITIONS'));}
}else chips.push(chip('A GOOD TOUR EARNS MORE'));
}else if(v.id==='coach'){
T=TUNE.coach;S.co.c=cid;
var P=planById(S.co.plan);
if(cid==='buy'){rel(p,'selectors',T.buy);chips.push(chip(SKILL[P.up[0]]+' AND '+SKILL[P.up[1]]+' +30% IN THE NETS'),chip(SKILL[P.down]+' \u221215% IN THE NETS',false));}
else{rel(p,'selectors',T.own);chips.push(chip('THE NETS AS THEY WERE'),chip('THE SELECTORS COOL',false));}
timeline(p,'note','A new coach and a plan, '+P.name+(cid==='buy'?': bought in':': kept the old game'));
}else if(v.id==='contract'){
S.ct.c=cid;
S.ct.mis=p.formState&&p.formState.missed?num(p.formState.missed[p.season],0):0;
if(cid==='sign')chips.push(chip('TWO SEASONS'),chip('PAY \u221220%',false));
else if(cid==='hold')chips.push(chip('THE OFFER WAITS FOR THE SEASON\'S END'),chip('FIT AND IN FORM, +10%'),chip('IF NOT, \u221225%',false));
else chips.push(chip('A RIVAL PROVINCE WILL OFFER'),chip('NO OFFER FROM YOUR SIDE',false));
}else if(v.id==='controversy'){
T=TUNE.controversy;S.cv.c=cid;
var send=S.cv.k==='sendoff',E=cid==='sorry'?T.sorry:cid==='quiet'?T.quiet:send?T.ban:T.stand;
var ds=rel(p,'selectors',num(E.selectors,0)),df=rel(p,'fans',num(E.fans,0));
if(cid==='stand'&&send&&nextFx(p)){S.rest={key:nextFx(p).key,why:'ban'};chips.push(chip('BANNED FOR ONE MATCH',false));}
if(df)chips.push(chip('FANS '+(df>0?'+':'\u2212')+Math.abs(df),df>0));
if(ds)chips.push(chip('SELECTORS '+(ds>0?'+':'\u2212')+Math.abs(ds),ds>0));
timeline(p,'note',(send?'The send-off: ':'A row in the papers: ')+(cid==='sorry'?'said sorry':cid==='stand'?'stood by it':'said nothing'));
}
noteCard(p,v.id);
var R=RESULT[v.id]&&RESULT[v.id][res];
return{ok:true,label:R?R[0]:upper(cid),text:R?own(R[1],p):'',chips:chips};
}


function debug(p,what){
var S=sbOf(p),F=Fm(),nx=nextFx(p);
if(what==='clear'){
['su','pf','dr','fl','tr','co','ct','cv','lf'].forEach(function(k){S[k]=null;});
S.cs={};S.lu={};S.lq=null;
S.trS={seam:1,spin:1};

var Q=S.qaFx;
if(isObj(Q)){queue(p).forEach(function(x){if(x.key===Q.key){for(var k in Q.was){if(Q.was[k]===null)delete x[k];else x[k]=Q.was[k];}}});}
delete S.qaFx;
return true;
}
if(what==='surgery'&&F){if(p.formState)p.formState.inj=null;F.debugInjure(p,'knee',{out:7});return surgeryPending(p);}
if(what==='fitness'&&F){
if(p.formState)p.formState.inj=null;
F.debugInjure(p,'back',{out:1});
var j=injNow(p);j.missed=7;j.rehab.book=4;
S.su={j:j.id,c:'op'};
return fitnessPending(p);
}
if(what==='drought'){S.dr={s:p.season,m:matchesOf(p),k:bats(p)?'bat':'bowl',list:bats(p)?['12','4','31','0','9']:['0/34','1/41','0/28','1/52','0/30'],c:null,sel:rel(p,'selectors',TUNE.drought.sel)};return S.dr;}
if(what==='flaw'){S.fl={k:'l',s:p.season,m:matchesOf(p),n:3,of:6,c:null,left:0};return S.fl;}
if(what==='tour'&&nx){
S.trS={};
if(!isObj(S.qaFx)){
var was={};
['level','home','opp','gameNo','round','ev'].forEach(function(k){was[k]=nx[k]===undefined?null:nx[k];});
S.qaFx={key:nx.key,was:was};
}
nx.level='international';nx.home=false;nx.opp='nat:IND';nx.gameNo=0;nx.round=0;delete nx.ev;
return tourPending(p);
}
if(what==='coach'){S.co={s:p.season,plan:'time',who:nationName(p.nation),intl:1,c:null};return S.co;}
if(what==='contract'){var d=active(p,'domestic');S.ct={s:p.season,team:d?d.team:'dom:'+p.home,sal:d?num(d.salary,30000):30000,inj:1,c:null};return S.ct;}
if(what==='controversy'){S.cv={s:p.season,k:'misquote',c:null,opp:''};return S.cv;}

if(String(what).indexOf('life')===0){
var lid=String(what).split(':')[1],L=LIFE_BY[lid]||LIFE[0];
S.lf={id:L.id,s:p.season,m:matchesOf(p),c:null,v:L.id==='visa'?{nation:nationName(awayTour(p,nx)||'IND')}:{}};
return S.lf;
}
return null;
}

TC.ProSetbacks={
TUNE:TUNE,FLAWS:FLAWS,PLANS:PLANS,LIFE:LIFE,

formGate:formGate,recent:recent,lifePending:lifePending,_paceCheck:paceCheck,_lifeDraw:lifeDraw,
afterMatch:afterMatch,seasonTurn:seasonTurn,restText:restText,offers:offers,drillMul:drillMul,
pending:pending,choose:choose,noteCard:noteCard,cardsThisSeason:cardsThisSeason,
surgeryPending:surgeryPending,fitnessPending:fitnessPending,tourPending:tourPending,passChance:passChance,
_flawCheck:flawCheck,_droughtCheck:droughtCheck,_coachCheck:coachCheck,_contractCheck:contractCheck,_rowCheck:rowCheck,
debug:debug
};
})(typeof window!=='undefined'?window:globalThis);
