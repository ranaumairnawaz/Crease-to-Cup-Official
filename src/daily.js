

























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var DAY_MS=86400000,KEY='tonk.daily.v1';





var AWAY_DAYS=(function(){var R=TC.Remote,v=R&&typeof R.get==='function'?Number(R.get('daily_away_days',7)):7;return isFinite(v)&&v>=2&&v<=30?Math.floor(v):7;})();
var RESTORE_DAYS=7,MISSION_TICKETS=0,ALL_TICKETS=0,REWARD_TICKETS=0,WELCOME_TICKETS=0,SET_BACK_DAYS=2;

function restoreAds(){var R=TC.Remote,v=R&&typeof R.get==='function'?Number(R.get('streak_restore_ads',2)):2;return isFinite(v)&&v>=1&&v<=3?Math.floor(v):2;}
var FMTS={T10:1,T20:1,ODI:1,TEST:1};


function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function int(v,d,lo,hi){v=Math.floor(num(v,d));return Math.max(lo,Math.min(hi,v));}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function str(v,n){return typeof v==='string'?v.slice(0,n||80):'';}
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h+((h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24)))>>>0;}return h>>>0;}
function rngOf(seed){
var a=seed>>>0;
return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
}
function pick(r,list){return list[Math.floor(r()*list.length)];}
function plural(n,w){return n+' '+w+(n===1?'':'s');}
function r5(x){return Math.max(5,Math.round(x/5)*5);}
function lerp(a,b,t){return a+(b-a)*t;}
function parse(s){if(typeof s!=='string'|| !s)return null;try{return JSON.parse(s);}catch(e){return null;}}

function atSchool(){return false;}




var RUNS={T10:[10,18],T20:[16,30],ODI:[24,50],TEST:[28,60]};
var BOUND={T10:[2,4],T20:[2,5],ODI:[3,7],TEST:[3,7]};
var WKTS={T10:[1,2],T20:[1,2],ODI:[1,3],TEST:[2,3]};
var ECON={T10:[1,10,8.5],T20:[2,8.5,7],ODI:[4,6,5.2],TEST:[8,3.6,3.1]};
var FMT_NAME={T10:'T10',T20:'T20',ODI:'one-day',TEST:'Test'};

var BRUNS={T10:[12,20],T20:[16,28],ODI:[20,36],TEST:[20,40]};
var STAND={T10:[30,30],T20:[40,50],ODI:[50,60],TEST:[50,75]};
var PACE={pace:1,allrounder_pace:1};

function mission(slot,type,target,text,extra){
var m={slot:slot,type:type,target:target,text:text,prog:0,done:false,paid:false};
if(extra)for(var k in extra)if(Object.prototype.hasOwnProperty.call(extra,k))m[k]=extra[k];
return m;
}




function generate(c,day){
c=c||{};
var r=rngOf(hash('tonk.mission:'+str(c.seed,60)+':'+day)),fmt=FMTS[c.format]?c.format:'T20';
var s=clamp((num(c.ovr,50)-40)/50,0,1),bats=c.bats==='tail'?'tail':c.bats==='middle'?'middle':'top';
var rf=bats==='tail'?0.45:bats==='middle'?0.8:1;
var bowls=c.bowls===true,out=[],n,t;




var thirdPlan=planThird(r,c,bowls,bats);
var bk0=bats==='tail'?['runs','bound','bruns','balls']:fmt==='TEST'?['runs','bound','six','bruns','balls','balls','notout']:['runs','bound','six','bruns','fast','balls','balls','notout'];
var kind=thirdPlan.career?pick(r,['bound','six','six','bound','runs']):pick(r,bk0);
if(thirdPlan.career&&kind==='runs')kind='six';
if(kind==='runs'){n=r5(lerp(RUNS[fmt][0],RUNS[fmt][1],s)*rf*0.85);out.push(mission('bat','bat_runs',n,'Score '+n+' runs in a match'));}
else if(kind==='bound'){n=Math.max(1,Math.round(lerp(BOUND[fmt][0],BOUND[fmt][1],s)*rf));out.push(mission('bat','bat_bound',n,'Hit '+(n===1?'a boundary':n+' boundaries')+' in a match'));}
else if(kind==='bruns'){n=Math.max(8,Math.round(lerp(BRUNS[fmt][0],BRUNS[fmt][1],s)*rf/2)*2);out.push(mission('bat','bat_bound_runs',n,'Score '+n+' runs in boundaries in a match'));}
else if(kind==='fast'){
n=r5(lerp(RUNS[fmt][0],RUNS[fmt][1],s)*rf*0.7);
var mb=Math.max(4,Math.ceil(n/SR[fmt]));
out.push(mission('bat','bat_fast',n,'Score '+n+' runs off '+mb+' balls or fewer',{maxBalls:mb}));
}
else if(kind==='balls'){n=Math.max(4,Math.round(lerp(FACE[fmt][0],FACE[fmt][1],s)*rf));out.push(mission('bat','bat_balls',n,'Face '+n+' balls in a match'));}
else if(kind==='notout'){n=r5(lerp(RUNS[fmt][0],RUNS[fmt][1],s)*rf*0.5);out.push(mission('bat','bat_notout',n,'Score '+n+' runs and finish not out'));}
else{n=1+(s>0.8&&fmt!=='TEST'?1:0);out.push(mission('bat','bat_sixes',n,'Hit '+(n===1?'a six':n+' sixes')+' in a match'));}

if(bowls){
var pure=c.role==='pace'||c.role==='spin',bk=['wkts','wkts','econ','overs','overs'];
var bkind=pick(r,bk);
if(bkind==='overs'){n=Math.max(1,Math.round(lerp(OVERS[fmt][0],OVERS[fmt][1],pure?1:0.4+s*0.4)));out.push(mission('bowl','bowl_overs',n,'Bowl '+plural(n,'over')+' in a match'));}
else if(bkind==='wkts'){
n=clamp(Math.round(lerp(WKTS[fmt][0],WKTS[fmt][1],pure?s:s*0.5)),1,3);
out.push(mission('bowl','bowl_wkts',n,'Take '+(n===1?'a wicket':plural(n,'wicket'))+' in a match'));
}else{
var e=ECON[fmt],lim=Math.round(lerp(e[1],e[2],s)*2)/2;
out.push(mission('bowl','bowl_econ',1,'Bowl at least '+plural(e[0],'over')+' at '+lim+' an over or fewer',{minBalls:e[0]*6,limit:lim}));
}
}else if(c.keeps===true&&r()<0.5){
n=fmt==='TEST'||fmt==='ODI'?2:1;
out.push(mission('field','field_dismiss',n,'Take '+(n===1?'a catch or a stumping':n+' catches or stumpings')+' behind the stumps'));
}else out.push(mission('field','field_catch',1,'Take a catch in a match'));

t=thirdPlan.kind;
if(t==='win')out.push(mission('career','c_win',1,'Win a match'));
else if(t==='catch')out.push(mission('career','c_catch',1,'Take a catch in a match'));
else if(t==='stand'){n=r5(lerp(STAND[fmt][0],STAND[fmt][1],s));out.push(mission('career','c_stand',n,'Share a '+n+'-run partnership'));}
else if(t==='beat')out.push(mission('career','c_beat',1,'Beat '+str(c.opp,40),{opp:str(c.opp,40),oppRef:str(c.oppRef,60)}));
else if(t==='rival_bound')out.push(mission('career','c_rival_bound',1,'Hit a boundary off '+str(c.rival.name,40),{rid:String(c.rival.id),rname:str(c.rival.name,40)}));
else if(t==='rival_wkt')out.push(mission('career','c_rival_wkt',1,'Get '+str(c.rival.name,40)+' out',{rid:String(c.rival.id),rname:str(c.rival.name,40)}));
else if(t==='daily')out.push(mission('career','c_daily',1,'Play today\'s Daily Challenge'));
else out.push(modeMission(t,fmt,s,r));
return out;
}

var SR={T10:1.5,T20:1.2,ODI:0.95,TEST:0.55};
var FACE={T10:[5,9],T20:[9,16],ODI:[20,40],TEST:[40,90]};
var OVERS={T10:[1,2],T20:[2,4],ODI:[4,8],TEST:[8,14]};

var MODE_KINDS=[['m_quick_play',3],['m_quick_win',1],['m_smash_sixes',2],['m_smash_long',1],['m_smash_score',1],['m_super_play',2],['m_super_win',1],['m_last_play',2],['m_last_win',1],
['m_last_stars',1],['m_bowlout_play',2],['m_bowlout_win',1],['m_cup_play',2],['m_cup_win',1],['m_scn_star',3],['m_scn_three',1],['m_nets_balls',3],['m_nets_drill',1],
['m_nets_catches',1]];


function planThird(r,c,bowls,bats){
var x=r();
if(x<0.28)return{career:false,kind:'daily'};
if(x<0.6){
var list=[],tot=0,i,k;
for(i=0;i<MODE_KINDS.length;i++)tot+=MODE_KINDS[i][1];
k=r()*tot;
for(i=0;i<MODE_KINDS.length;i++){k-=MODE_KINDS[i][1];if(k<0)return{career:false,kind:MODE_KINDS[i][0]};}
return{career:false,kind:'m_quick_play'};
}
var opts=['win'];
if(c.opp)opts.push('beat');
if(c.rival&&c.rival.id!==undefined&&c.rival.id!==null&&c.rival.name){
if(c.rival.kind==='bowler')opts.push('rival_bound');else if(c.rival.kind==='batter'&&bowls)opts.push('rival_wkt');
}
if(c.opp){if(bats!=='tail')opts.push('stand');if(bowls)opts.push('catch');}
return{career:true,kind:pick(r,opts)};
}

function modeMission(t,fmt,s,r){
var n;
switch(t){
case'm_quick_win':return mission('career',t,1,'Win a Quick Match');
case'm_smash_sixes':n=Math.round(lerp(4,8,s));return mission('career',t,n,'Hit '+n+' sixes in one game of Six Smash');
case'm_smash_long':n=Math.round(lerp(80,92,s)/5)*5;return mission('career',t,n,'Hit a six '+n+' m or more in Six Smash');
case'm_smash_score':n=Math.round(lerp(600,1400,s)/100)*100;return mission('career',t,n,'Score '+n+' points in Six Smash');
case'm_super_play':return mission('career',t,1,'Play a Super Over');
case'm_last_play':return mission('career',t,1,'Play a Last Over to Win');
case'm_bowlout_play':return mission('career',t,1,'Play a Bowl-Out');
case'm_cup_play':return mission('career',t,1,'Play a World Cup match');
case'm_super_win':return mission('career',t,1,'Win a Super Over');
case'm_last_win':return mission('career',t,1,'Win a Last Over to Win');
case'm_last_stars':return mission('career',t,2,'Win a Last Over to Win with 2 stars or more');
case'm_bowlout_win':return mission('career',t,1,'Win a Bowl-Out');
case'm_cup_win':return mission('career',t,1,'Win a World Cup match');
case'm_scn_star':return mission('career',t,1,'Earn a star on a scenario or today\'s Daily Challenge');
case'm_scn_three':return mission('career',t,3,'Earn three stars on a scenario or today\'s Daily Challenge');
case'm_nets_balls':n=12+6*Math.floor(r()*3);return mission('career',t,n,'Face '+n+' balls in the nets');
case'm_nets_drill':return mission('career',t,1,'Finish a drill in the nets');
case'm_nets_catches':n=Math.round(lerp(5,8,s));return mission('career',t,n,'Hold '+n+' catches in one catch practice');
}
return mission('career','m_quick_play',1,'Play a Quick Match');
}
function bestInns(b){
var list=Array.isArray(b&&b.innings)&&b.innings.length?b.innings:b?[b]:[],best=0;
for(var i=0;i<list.length;i++)best=Math.max(best,num(list[i].runs,0));
return best;
}


function evaluate(m,x){
if(x&&x.mode)return evaluateMode(m,x.mode);
var rep=x&&x.rep||{},b=rep.yourBatting,w=rep.yourBowling,fm=x&&x.fm||null,i,e,hit;
switch(m.type){
case'bat_runs':return b?bestInns(b):null;
case'bat_bound':return b?num(b.fours,0)+num(b.sixes,0):null;
case'bat_sixes':return b?num(b.sixes,0):null;
case'bowl_wkts':return w?num(w.wkts,0):null;
case'bowl_econ':return w&&num(w.balls,0)>=num(m.minBalls,12)?(num(w.runs,0)*6/w.balls<=num(m.limit,8)?1:0):null;
case'field_catch':return num(rep.catches,0);
case'c_beat':{
var o=rep.event&&rep.event.opponent||{};
return o&&(o.name===m.opp||(m.oppRef&&o.ref===m.oppRef))?(rep.won?1:0):null;
}
case'c_rival_bound':case'c_rival_wkt':{
var log=fm&&Array.isArray(fm.log)?fm.log:null;
if(!log||fm.playerId===null||fm.playerId===undefined)return null;
var me=String(fm.playerId);
hit=0;
for(i=0;i<log.length;i++){
e=log[i];
if(!e)continue;
if(m.type==='c_rival_bound'){if(String(e.b)===m.rid&&String(e.s)===me&&(e.r===4||e.r===6)){hit=1;break;}}
else if(e.w&&e.w!=='run_out'&&String(e.out)===m.rid&&String(e.b)===me){hit=1;break;}
}
return hit;
}

case'bat_six_spin':{
if(!b)return null;
var lg=fm&&Array.isArray(fm.log)?fm.log:null;
if(!lg||fm.playerId===null||fm.playerId===undefined)return null;
var mine=String(fm.playerId);
for(i=0;i<lg.length;i++){e=lg[i];if(e&&String(e.s)===mine&&e.r===6&& !e.t&&bowlerType(fm,e.b)==='spin')return 1;}
return 0;
}
case'bat_bound_runs':return b?num(b.fours,0)*4+num(b.sixes,0)*6:null;
case'bowl_maiden':return w?num(w.maidens,0):null;
case'bowl_yorker_wkt':return w?yorkerWkts(fm):null;
case'c_catch':return num(rep.catches,0);
case'c_runout':return num(rep.runOuts,0);
case'c_toss_win':{
var ts=fm&&fm.toss?fm.toss.winner:null,sd=sideOf(fm);
return ts&&sd?(ts===sd&&rep.won?1:0):null;
}
case'c_stand':return b?bestStand(fm):null;

case'bat_fast':return b?fastRuns(b,num(m.maxBalls,12)):null;
case'bat_balls':return b?mostOf(b,'balls'):null;
case'bat_notout':return b?notOutRuns(b):null;
case'bowl_overs':return w?Math.floor(num(w.balls,0)/6):null;
case'field_dismiss':return num(rep.catches,0)+num(rep.stumpings,0);
case'c_win':return rep.won?1:0;
}
return null;
}
function inningsList(b){return Array.isArray(b&&b.innings)&&b.innings.length?b.innings:b?[b]:[];}
function mostOf(b,k){var l=inningsList(b),best=0;for(var i=0;i<l.length;i++)best=Math.max(best,num(l[i][k],0));return best;}

function fastRuns(b,maxBalls){
var l=inningsList(b),best=0;
for(var i=0;i<l.length;i++)if(num(l[i].balls,0)<=maxBalls&&num(l[i].balls,0)>0)best=Math.max(best,num(l[i].runs,0));
return best;
}

function notOutRuns(b){
var l=inningsList(b),best=0;
for(var i=0;i<l.length;i++)if(l[i].notOut===true)best=Math.max(best,num(l[i].runs,0));
return best;
}



function evaluateMode(m,f){
var k=f&&f.kind;
if(!k)return null;
switch(m.type){

case'bat_sixes':return k==='quick'||k==='smash'?num(f.sixes,0):null;
case'bat_bound':return k==='quick'?num(f.fours,0)+num(f.sixes,0):null;
case'm_quick_play':return k==='quick'?1:null;
case'm_quick_win':return k==='quick'?(f.won?1:0):null;
case'm_smash_sixes':return k==='smash'?num(f.sixes,0):null;
case'm_smash_long':return k==='smash'?num(f.longest,0):null;
case'm_smash_score':return k==='smash'?num(f.score,0):null;
case'm_super_play':return k==='superover'?1:null;
case'm_last_play':return k==='lastover'?1:null;
case'm_bowlout_play':return k==='bowlout'?1:null;
case'm_cup_play':return k==='cup'?1:null;
case'm_super_win':return k==='superover'?(f.won?1:0):null;
case'm_last_win':return k==='lastover'?(f.won?1:0):null;
case'm_last_stars':return k==='lastover'?(f.won?num(f.stars,0):0):null;
case'm_bowlout_win':return k==='bowlout'?(f.won?1:0):null;
case'm_cup_win':return k==='cup'?(f.won?1:0):null;
case'm_scn_star':case'm_scn_three':return k==='scenario'?num(f.stars,0):null;
case'm_nets_balls':return k==='nets'?num(f.balls,0):null;
case'm_nets_drill':return k==='nets'?(f.drill?1:0):null;
case'm_nets_catches':return k==='nets'?num(f.catches,0):null;
case'c_daily':return k==='scenario'&&f.daily?1:null;
}
return null;
}

function bowlerType(fm,id){
var inns=fm&&Array.isArray(fm.innings)?fm.innings:[];
for(var i=0;i<inns.length;i++){
var bw=inns[i]&&inns[i].bowlers||[];
for(var j=0;j<bw.length;j++)if(bw[j]&&bw[j].player&&String(bw[j].player.id)===String(id))return bw[j].type||null;
}
return null;
}

function sideOf(fm){
if(!fm|| !fm.teams||fm.playerId===null||fm.playerId===undefined)return null;
var pid=String(fm.playerId),out=null;
['A','B'].forEach(function(s){var t=fm.teams[s];(t&&t.players||[]).forEach(function(p){if(p&&(String(p.id)===pid||p.isPlayer))out=s;});});
return out;
}


function yorkerWkts(fm){
var n=0,k,i,e,bm=fm&&fm.bowlMode&&fm.bowlMode.inns?fm.bowlMode.inns:null;
if(bm)for(k in bm){var L0=bm[k]&&bm[k].log||[];for(i=0;i<L0.length;i++){e=L0[i];if(e&&e.r==='W'&&(e.v==='yorker'||(num(e.d,9)> -0.5&&num(e.d,9)<=1.8)))n++;}}
var lg=fm&&Array.isArray(fm.log)?fm.log:[],me=fm?String(fm.playerId):'';
for(i=0;i<lg.length;i++){e=lg[i];if(e&&e.sim&&String(e.b)===me&&e.w&&e.w!=='run_out'&&typeof e.pd==='number'&&e.pd> -0.5&&e.pd<=1.8)n++;}
return n;
}

function bestStand(fm){
if(!fm||fm.playerId===null||fm.playerId===undefined)return null;
var pid=String(fm.playerId),side=sideOf(fm),best=0,inns=Array.isArray(fm.innings)?fm.innings:[];
for(var i=0;i<inns.length;i++){
var inn=inns[i];
if(!inn||(side&&inn.battingSide&&inn.battingSide!==side))continue;
var bt=inn.batters||[],me= -1;
for(var j=0;j<bt.length;j++)if(bt[j]&&bt[j].player&&(String(bt[j].player.id)===pid||bt[j].player.isPlayer))me=j;
if(me<0)continue;
(inn.stands||[]).forEach(function(s){if(s&&(s.ai===me||s.bi===me))best=Math.max(best,num(s.runs,0));});
if(inn.partnership&&(inn.strikerIdx===me||inn.nonStrikerIdx===me)&& !(bt[me]&&bt[me].out))best=Math.max(best,num(inn.partnership.runs,0));
}
return best;
}


function create(opts){
opts=opts||{};
var clock=typeof opts.now==='function'?opts.now:function(){return Date.now();};
var listeners=[],S=null;

function saves(){var Sv=opts.saves!==undefined?opts.saves:TC.Saves;return Sv&&typeof Sv.getItem==='function'?Sv:null;}
function ls(){if(opts.ls!==undefined)return opts.ls;try{return root.localStorage||null;}catch(e){return null;}}
function store(){return opts.store!==undefined?opts.store:TC.Store||null;}
function coins(){var C=opts.coins!==undefined?opts.coins:TC.Coins||null;return C&&typeof C.earn==='function'?C:null;}
function PRO(){return opts.pro!==undefined?opts.pro:TC.Pro||null;}
function emit(what){listeners.slice().forEach(function(fn){try{fn({t:'change',what:what});}catch(e){}});}


function tzOff(ms){return typeof opts.tzMin==='number'?opts.tzMin:new Date(ms).getTimezoneOffset();}

function dayOf(ms){return Math.floor((ms-tzOff(ms)*60000)/DAY_MS);}




function blankToday(day){return{day:day,m:[],counted:false,pa:false,pg:0};}
function fresh(){return{v:1,hi:0,hd: -1,t:blankToday(-1),s:{n:0,last: -1,top:0,lost:null},c:{open: -1,claimed: -1},w:0,tot:{days:0,done:0}};}
function cleanMission(m){
if(!isObj(m)||typeof m.type!=='string')return null;
var o={slot:str(m.slot,8),type:str(m.type,20),target:Math.max(1,num(m.target,1)),text:str(m.text,90),prog:Math.max(0,num(m.prog,0)),done:m.done===true,paid:m.paid===true};
['opp','oppRef','rid','rname'].forEach(function(k){if(typeof m[k]==='string')o[k]=m[k].slice(0,60);});
if(isFinite(m.maxBalls))o.maxBalls=int(m.maxBalls,12,1,600);
if(isFinite(m.minBalls))o.minBalls=int(m.minBalls,12,1,600);
if(isFinite(m.limit))o.limit=clamp(num(m.limit,8),1,20);
return o.slot&&o.type&&o.text?o:null;
}
function clean(d){
var n=fresh();
if(!isObj(d))return n;
n.hi=Math.max(0,num(d.hi,0));
n.hd=int(d.hd,-1,-1,1e6);
if(isObj(d.t)){n.t.day=int(d.t.day,-1,-1,1e6);n.t.counted=d.t.counted===true;n.t.pa=d.t.pa===true;n.t.pg=int(d.t.pg,0,0,9);n.t.m=(Array.isArray(d.t.m)?d.t.m:[]).map(cleanMission).filter(Boolean).slice(0,3);}
if(isObj(d.s)){
n.s.n=int(d.s.n,0,0,1e5);n.s.last=int(d.s.last,-1,-1,1e6);n.s.top=Math.max(n.s.n,int(d.s.top,0,0,1e5));
if(isObj(d.s.lost)&&num(d.s.lost.n,0)>=1)n.s.lost={n:int(d.s.lost.n,0,1,1e5),last:int(d.s.lost.last,-1,-1,1e6),ads:int(d.s.lost.ads,0,0,3)};
}
if(isObj(d.c)){n.c.open=int(d.c.open,-1,-1,1e6);n.c.claimed=int(d.c.claimed,-1,-1,1e6);}
n.w=int(d.w,0,0,1e4);
if(isObj(d.tot)){n.tot.days=int(d.tot.days,0,0,1e5);n.tot.done=int(d.tot.done,0,0,1e6);}
return n;
}
function load(){
var Sv=saves(),L=ls(),a=null,b=null;
try{a=parse(Sv?Sv.getItem(KEY):null);}catch(e){a=null;}
try{b=parse(L&&L!==Sv?L.getItem(KEY+'.m'):null);}catch(e2){b=null;}

var pick2=isObj(a)&&isObj(b)?(num(b.q,0)>num(a.q,0)?b:a):isObj(a)?a:isObj(b)?b:null;
S=clean(pick2);
S.q=pick2?num(pick2.q,0):0;
return S;
}
function st(){if(!S)load();return S;}
function save(){
var s=st();
s.q=(s.q||0)+1;
var text=JSON.stringify(s),Sv=saves(),L=ls();
try{if(Sv)Sv.setItem(KEY,text);}catch(e){}
try{if(L&&L!==Sv)L.setItem(KEY+'.m',text);}catch(e2){}
}


function today(now){
var s=st(),t=num(now,num(clock(),0));
if(t<s.hi-SET_BACK_DAYS*DAY_MS){s.hi=t;s.hd= -1;}
else if(t>s.hi)s.hi=t;


var d=dayOf(Math.max(t,s.hi));
if(d>s.hd)s.hd=d;
return s.hd;
}

function roll(day){
var s=st(),r=s.s,changed=false;
if(s.t.day!==day){s.t=blankToday(day);changed=true;}
if(r.n>0&&r.last<day-1){r.lost={n:r.n,last:r.last};r.n=0;changed=true;}
if(r.lost&&day-r.lost.last>RESTORE_DAYS){r.lost=null;changed=true;}
if(changed)save();
return s.t;
}

function rolled(now){var d=today(now);roll(d);return d;}

function contextOf(p){
var PD=TC.ProData,R=PD&&PD.ROLES&&PD.ROLES[p.role]||null,Pr=PRO(),ev=null,c;
try{ev=Pr&&typeof Pr.nextEvent==='function'?Pr.nextEvent(p):null;}catch(e){ev=null;}
if(ev&&ev.absent)ev=null;
var rival=ev&&ev.matchConfig&&ev.matchConfig.rival||null;
var ovr=50;
try{ovr=Pr&&typeof Pr.ovr==='function'?Pr.ovr(p):num(p.ovr,50);}catch(e2){ovr=50;}

c={seed:str(p.id,60),role:p.role,bowls: !!(R&&R.bowls),bats:R?(p.role==='batter'&&p.batOrder==='lower'?'middle':R.bats):'top',ovr:ovr,keeps: !!(p.keeper===true&&p.role==='batter'),format:ev&&FMTS[ev.format]?ev.format:'T20',
opp:ev&&ev.opponent&&ev.opponent.name?ev.opponent.name:null,oppRef:ev&&ev.opponent&&ev.opponent.ref?ev.opponent.ref:null,
rival:rival&& !rival.captain&&rival.name?{id:rival.id,name:rival.name,kind:rival.kind}:null};
return c;
}

function ensure(p,now){
var day=today(now),t=roll(day);
if(!t.m.length&&p&& !p.retired&&typeof p==='object'){
var ctx=opts.context?opts.context(p):contextOf(p);
t.m=generate(ctx,day);
save();
emit('mission');
}
return t;
}


function streakView(day){
var r=st().s,doneToday=r.last===day&&r.n>0,lost=r.lost;
var S2=store(),free=false;
try{free= !!(S2&&S2.has&&S2.has('full'));}catch(e){free=false;}

var lostN=lost&&lost.n>=2&&r.n<=1?lost.n:0;
return{n:r.n,top:Math.max(r.top,r.n),doneToday:doneToday,alive:r.n>0&&r.last>=day-1,lost:lostN,lostDays:lostN?day-lost.last-1:0,restoreFree:free,
restoreAds:lostN?Math.max(1,restoreAds()-(lost.ads|0)):0,restoreNeed:restoreAds(),restoreHave:lostN?Math.min(lost.ads|0,restoreAds()-1):0};
}
function ticketsView(p){
var S2=store(),T=null;

try{T=S2&&S2.tickets?S2.tickets(undefined,p?{p:p}:undefined):null;}catch(e){T=null;}
return T?{unlimited: !!T.unlimited,n:T.n,max:T.max,spare:T.spare|0}:{unlimited:false,n:0,max:3,spare:0};
}


function payAll(t,p){
if(t.pa)return 0;
t.pa=true;
if(t.m.some(function(m){return m.paid;}))return 0;

if(atSchool(p)||ALL_TICKETS<=0)return 0;
var S2=store(),g=null;
try{g=S2&&typeof S2.giveTickets==='function'?S2.giveTickets(ALL_TICKETS,{p:p}):null;}catch(e){g=null;}

t.pg=g?Math.max(0,g.given|0):0;
return t.pg;
}

function countDay(day){
var s=st(),t=s.t,r=s.s;
if(t.counted||t.day!==day||t.m.length<3|| !t.m.every(function(m){return m.done;}))return null;
t.counted=true;
r.n=r.last===day-1?r.n+1:1;
r.last=day;r.top=Math.max(r.top,r.n);
s.tot.days++;
return{n:r.n,top:r.top};
}

function progress(p,now,up){

if(p&&typeof p==='object'&&p.cheat&&typeof p.cheat==='object')return{completed:[],streakDay:null,ticket:0,coins:null,left:0,cheat:true};
var day=today(now),t=ensure(p,now),done=[],any=false;
t.m.forEach(function(m){
if(m.done)return;
var v=null;
try{v=up(m);}catch(e){v=null;}
if(v===null||v===undefined)return;
v=num(v,0);
if(v>m.prog){m.prog=Math.min(v,m.target*100);any=true;}
if(m.prog>=m.target){m.done=true;m.prog=Math.min(m.prog,m.target);any=true;st().tot.done++;done.push(clone(m));}
});
var sd=done.length?countDay(day):null;

var tk=sd?payAll(t,p):0;
var cn=done.length||sd?payCoins(day,t,done,sd):null;
if(any){save();emit(sd?'streak':'mission');}
return{completed:done,streakDay:sd,ticket:tk,coins:cn,left:t.m.filter(function(m){return!m.done;}).length};
}


function payCoins(day,t,done,sd){
var C=coins();
if(!C)return null;
var out={n:0,from:null,bal:0,rows:[],streak:0},all=t.m.length===3&&t.m.every(function(m){return m.done;}),r;
var take=function(x){if(x&&x.ok){if(out.from===null)out.from=x.from;out.n+=x.n;return x.n;}return 0;};
for(var i=0;i<done.length;i++){
try{r=C.earn('mission',{day:day,slot:done[i].slot,last:all&&i===done.length-1});}catch(e){r=null;}
var n=take(r);
if(n)out.rows.push({slot:done[i].slot,n:n});
}
if(sd){try{r=C.earn('streak',{day:day,n:sd.n});}catch(e2){r=null;}out.streak=take(r);}
try{out.bal=C.balance();}catch(e3){out.bal=0;}
if(out.from===null)out.from=out.bal;
return out;
}

function coinOf(C,day,m,ms){
if(!C)return 0;
try{
if(m.done)return C.paid(day,'m:'+m.slot)|0;
var left=ms.filter(function(x){return!x.done;}).length;
return C.worth('mission',{last:ms.length===3&&left===1})|0;
}catch(e){return 0;}
}
function clone(o){return JSON.parse(JSON.stringify(o));}






function retarget(p,t){
if(!p||typeof p!=='object'||p.retired|| !t.m.some(function(m){return m.type==='c_beat'&& !m.done;}))return false;
var c=null;
try{c=opts.context?opts.context(p):contextOf(p);}catch(e){c=null;}
if(!c|| !c.opp)return false;
var opp=str(c.opp,40),ref=c.oppRef?str(c.oppRef,60):'',moved=false;
t.m.forEach(function(m){
if(m.type!=='c_beat'||m.done||(m.opp===opp&&(m.oppRef||'')===ref))return;
m.opp=opp;m.oppRef=ref;m.text='Beat '+opp;m.prog=0;moved=true;
if(!ref)delete m.oppRef;
});
if(moved)save();
return moved;
}
function view(p,now){
var day=today(now),t=ensure(p,now);
retarget(p,t);
var C=coins();
var ms=t.m.map(function(m){return{slot:m.slot,type:m.type,text:m.text,prog:Math.min(m.prog,m.target),target:m.target,done:m.done,paid:m.paid,coin:coinOf(C,day,m,t.m)};});
var tk=ticketsView(p);
return{day:day,none: !ms.length,missions:ms,done:ms.filter(function(m){return m.done;}).length,allDone:ms.length===3&&ms.every(function(m){return m.done;}),
allPaid: !!t.pa,allTicket:t.pa?t.pg|0:0,streak:streakView(day),tickets:tk,ticket:ALL_TICKETS>0&& !tk.unlimited,school:atSchool(p),claimed:st().c.claimed===day,
coins:C?{on: !!C.on(),bal:C.balance()}:null};
}
function careerSummary(p){
var L=p&&p.stats&&p.stats.lines||{},tot={m:0,runs:0,c100:0,wkts:0,won:0,potm:0};
Object.keys(L).forEach(function(k){
var l=L[k];if(!l)return;
tot.m+=l.m|0;tot.won+=l.won|0;tot.potm+=l.potm|0;
if(l.bat){tot.runs+=l.bat.runs|0;tot.c100+=l.bat.c100|0;}
if(l.bowl)tot.wkts+=l.bowl.wkts|0;
});
var ovr=null;
try{ovr=PRO()&&typeof PRO().ovr==='function'?PRO().ovr(p):null;}catch(e){ovr=null;}
return{name:str(p&&p.name,40),age:p&&p.age|0,season:p&&p.season|0,ovr:ovr,matches:tot.m,won:tot.won,runs:tot.runs,hundreds:tot.c100,wickets:tot.wkts,potm:tot.potm};
}

function claimOpen(p,now){
var s=st(),day=rolled(now);
if(s.c.claimed===day)return null;
var first=s.c.open<0,away=first?0:day-s.c.open,welcome= !first&&away>=AWAY_DAYS,S2=store(),g=null;
ensure(p,now);

var school=atSchool(p);
var amount=welcome?WELCOME_TICKETS:REWARD_TICKETS;
if(!school&&amount>0){try{g=S2&&typeof S2.giveTickets==='function'?S2.giveTickets(amount,{p:p}):null;}catch(e){g=null;}}

var Cn=coins(),cr=null;
if(Cn){try{cr=Cn.earn(welcome?'welcome':'open',{day:day});}catch(eC){cr=null;}}
s.c.claimed=day;s.c.open=day;
if(welcome)s.w++;
save();
emit('open');
var tk=ticketsView(p);
return{kind:welcome?'welcome':'daily',day:day,first:first,away:away,tickets:g?g.given:0,gift:g,school:school,unlimited:tk.unlimited,streak:streakView(day),career:welcome?careerSummary(p):null,
coins:cr&&cr.ok?{n:cr.n,from:cr.from,bal:cr.bal}:{n:0,from:Cn?Cn.balance():0,bal:Cn?Cn.balance():0}};
}
function afterMatch(p,fm,simulated,rep){
if(simulated|| !rep||rep.absent|| !p)return{completed:[],streakDay:null,ticket:0,left:3};
return progress(p,undefined,function(m){return evaluate(m,{rep:rep,fm:fm});});
}


function challengePlayed(info,p){
var Pp=p||(TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null);
if(!Pp)return{completed:[],streakDay:null,ticket:0,left:3};
var f={kind:'scenario',daily:true,stars:info&&isFinite(info.stars)?info.stars|0:0};
return progress(Pp,undefined,function(m){return evaluate(m,{mode:f});});
}



function modePlayed(f,p){
var Pp=p||(TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null);
if(!Pp|| !f||typeof f!=='object')return{completed:[],streakDay:null,ticket:0,left:3};
return progress(Pp,undefined,function(m){return evaluate(m,{mode:f});});
}

function linkCtx(){var lost=st().s.lost;return lost&&(lost.ads|0)>=1?{linked:true}:undefined;}
function canRestore(now){
var day=rolled(now),v=streakView(day),S2=store();
if(!v.lost)return{ok:false,why:'none',n:0};
if(v.restoreFree)return{ok:true,free:true,n:v.lost};
var ready=null;


try{ready=S2&&S2.adReady?S2.adReady('streak',linkCtx()):null;}catch(e){ready=null;}
var more={n:v.lost,left:v.restoreAds,have:v.restoreHave,need:v.restoreNeed};
return ready&&ready.ok?{ok:true,free:false,n:more.n,left:more.left,have:more.have,need:more.need}:{ok:false,free:false,n:more.n,left:more.left,have:more.have,need:more.need,why:ready?ready.why:'none'};
}
function applyRestore(day){
var s=st(),r=s.s,lost=r.lost;
if(!lost)return 0;

if(r.n>0)r.n=lost.n+r.n;
else{r.n=lost.n;r.last=day-1;}
r.top=Math.max(r.top,r.n);
r.lost=null;
save();
emit('restore');
return r.n;
}

function countAd(day){
var s=st(),lost=s.s.lost,need=restoreAds();
if(!lost)return{done:true,n:0,have:0,need:need};
lost.ads=(lost.ads|0)+1;
if(lost.ads>=need)return{done:true,n:applyRestore(day),have:need,need:need};
save();
emit('restore');
return{done:false,n:lost.n,have:lost.ads,need:need};
}


function restoreSkipReady(now){
var c=canRestore(now),S2=store();
if(!c.ok)return{ok:false,why:c.why||'none'};
if(c.free)return{ok:false,why:'free'};
if(!S2||typeof S2.skipReady!=='function')return{ok:false,why:'none'};
try{return S2.skipReady('streak',linkCtx());}catch(e){return{ok:false,why:'none'};}
}

function restoreStreak(now,o){
var Pr=root.Promise,day=rolled(now),c=canRestore(now),S2=store();
if(!c.ok)return Pr.resolve({ok:false,why:c.why||'none'});
if(c.free){var n0=applyRestore(day);return Pr.resolve({ok:true,how:'free',n:n0});}
var w=null;
try{w=o&&o.coins===true&&typeof S2.skipAd==='function'?S2.skipAd('streak',linkCtx()):S2.watchAd('streak',linkCtx());}catch(e){w=null;}
if(!w||typeof w.then!=='function')return Pr.resolve({ok:false,why:'failed'});
return w.then(function(r){
if(r&&(r.granted||r.rewarded)){
var d2=rolled(),k=countAd(d2);
return k.done?{ok:true,how:'ad',n:k.n}:{ok:true,how:'ad',n:k.n,partial:true,have:k.have,need:k.need};
}
return{ok:false,why:r&&r.why||'skipped'};
},function(){return{ok:false,why:'failed'};});
}

function notifyContext(p,now){
var t=num(now,num(clock(),0)),day=rolled(t),s=st(),v=streakView(day),tk=ticketsView(p),T=null,final=null;
try{T=store()&&store().tickets?store().tickets(undefined,p?{p:p}:undefined):null;}catch(e){T=null;}
try{
var ev=p&&PRO()&&typeof PRO().nextEvent==='function'?PRO().nextEvent(p):null;
if(ev&& !ev.absent&&ev.knockout==='final')final={name:str(ev.competition&&ev.competition.name||ev.title||'next',60)};
}catch(e2){final=null;}


return{now:t,day:day,unlimited:tk.unlimited,tickets:{n:tk.n+(tk.spare|0),max:tk.max,refillAt:T?T.refillAt:0,fullAt:T?T.fullAt||0:0},streak:{n:v.n,doneToday:v.doneToday},
claimedToday:s.c.claimed===day,career: !!(p&& !p.retired),final:final,school:atSchool(p)};
}
function reset(){S=fresh();S.q=0;save();emit('reset');}


(function(){
var S0=null;
try{S0=store();}catch(e){S0=null;}
if(!S0||typeof S0.on!=='function')return;
S0.on(function(e){if(e&&e.what==='ad_late'&&e.placement==='streak'){try{countAd(rolled());}catch(e2){}}});
})();
return{
DAY_MS:DAY_MS,AWAY_DAYS:AWAY_DAYS,RESTORE_DAYS:RESTORE_DAYS,MISSION_TICKETS:MISSION_TICKETS,ALL_TICKETS:ALL_TICKETS,REWARD_TICKETS:REWARD_TICKETS,WELCOME_TICKETS:WELCOME_TICKETS,
view:view,claimOpen:claimOpen,afterMatch:afterMatch,challengePlayed:challengePlayed,modePlayed:modePlayed,restoreStreak:restoreStreak,restoreSkipReady:restoreSkipReady,canRestore:canRestore,restoreAds:restoreAds,
notifyContext:notifyContext,dayOf:dayOf,today:function(now){return today(now);},
streakDays:function(now){return streakView(rolled(now)).n;},
on:function(fn){if(typeof fn!=='function')return function(){};listeners.push(fn);return function(){var i=listeners.indexOf(fn);if(i>=0)listeners.splice(i,1);};},
reload:function(){load();emit('reload');},
_state:function(){return JSON.parse(JSON.stringify(st()));},
_reset:reset,

_set:function(o){
var s=st(),day=today();
if(o.streak){s.s.n=o.streak.n|0;s.s.last=o.streak.last!==undefined?o.streak.last:day-1;s.s.top=Math.max(s.s.top,s.s.n);s.s.lost=o.streak.lost||null;}

if(o.missions){s.t=blankToday(day);s.t.m=o.missions.map(cleanMission).filter(Boolean);s.t.pa=o.paid!==undefined? !!o.paid:s.t.m.length===3&&s.t.m.every(function(m){return m.done;});

s.t.pg=s.t.pa?(o.given!==undefined?Math.max(0,o.given|0):ALL_TICKETS):0;}
if(o.claimed!==undefined)s.c.claimed=o.claimed;
if(o.open!==undefined)s.c.open=o.open;
save();emit('mission');
}
};
}

var D=create({});
D.create=create;
D.generate=generate;
D.evaluate=evaluate;
D.FMT_NAME=FMT_NAME;
TC.Daily=D;
})(typeof window!=='undefined'?window:globalThis);
