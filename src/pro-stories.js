





































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData;}
function Pro(){return TC.Pro;}
function Wd(){var W=TC.World;return W&&typeof W.isActive==='function'&&W.isActive()?W:null;}

var VERSION=1;
var HALL_KEY='tonk.pro.hof.v1';
var SETTINGS={press:['off','big','often','every'],rival:['on','off'],ratings:['every','big','off'],
awards:['ceremony','results'],callups:['full','short']};
var DEFAULTS={press:'big',rival:'on',ratings:'every',awards:'ceremony',callups:'full'};
var TONES=['humble','confident','deadpan','provocative'];
var LIM={h2h:40,shots:140,balls:140,catches:50,ratings:60,cards:32,pressLog:30,events:20,nights:24};


function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function round1(v){return Math.round(v*10)/10;}
function hash(s){return U.hashString(String(s));}
function commas(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function rngFor(s){return U.makeRng(hash(s)||1);}
function pickOf(list,seed){return list&&list.length?list[hash(seed)%list.length]:'';}
function fill(tpl,vars){
return pron(String(tpl).replace(/\{(\w+)\}/g,function(m,k){return!PRON_WORD.test(k)&&vars&&vars[k]!==undefined&&vars[k]!==null?String(vars[k]):m;}),vars);
}



var PRON_WORD= /^(he|him|his|hers|himself|man|lad|boy)$/i;
function pron(text,vars){
if(!TC.Pron||text.indexOf('{')<0)return text;
var v=vars||{},roles={};


var wW= !!(TC.World&&typeof TC.World.isWomen==='function'&&TC.World.isWomen());
var gw=function(x){return!wW||x===undefined||x===null||x==='m'||x==='f'||(typeof x==='object'&&(x.g==='f'||x.g==='m'||x.isPlayer||x.isYou))?x:'f';};
text.replace(/\{([A-Za-z_]+)\.[^{}]+\}/g,function(m,r){var x=v['$'+r]!==undefined?v['$'+r]:v[r];roles[r]=r==='own'||r==='boss'?x:gw(x);return m;});
return TC.Pron.fill(text,gw(v.$who!==undefined?v.$who:v.$rival!==undefined?v.$rival:v.rival),roles);
}

function pronPlan(o,X){
var f=function(t){return typeof t==='string'?pron(t,{$who:X}):t;};
o.note=f(o.note);
if(o.tactic){o.tactic.label=f(o.tactic.label);o.tactic.note=f(o.tactic.note);}
if(o.adapt){o.adapt.label=f(o.adapt.label);o.adapt.note=f(o.adapt.note);}
return o;
}
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function mean(a){if(!a.length)return 0;var s=0;for(var i=0;i<a.length;i++)s+=a[i];return s/a.length;}
function nationName(code){var n=PD()&&PD().nation(code);return n?n.name:String(code||'');}
function storage(){try{return root.localStorage||null;}catch(e){return null;}}
function news(p,kind,text,tag){

var n={id:'n'+(++p.seq),season:p.season,match:p.stats.matches,kind:kind,tag:tag||kind,text:text,read:false};

if(TC.Pro&&TC.Pro.READ_TAG&&TC.Pro.READ_TAG[n.tag])n.read=true;
p.news.unshift(n);

if(TC.Pro&&typeof TC.Pro.trimNews==='function')TC.Pro.trimNews(p);
else if(p.news.length>80)p.news.length=80;
return n;
}
function tl(p,kind,text,extra){
var e={season:p.season,age:p.age,match:p.stats.matches,kind:kind,text:text};
if(extra)for(var k in extra)e[k]=extra[k];
p.timeline.push(e);
return e;
}
function levelOf(p){
var c=p.contracts||{};
if(p.intl&&p.intl.status==='squad')return'international';
if(c.franchise&&num(c.franchise.until,99)>=p.season)return'franchise';
if(c.domestic&&num(c.domestic.until,99)>=p.season)return'domestic';
return'club';
}


function fresh(){
return{
v:VERSION,settings:clone(DEFAULTS),
rel:{morale:55,fans:30,team:50,selectors:50,lead:10},
persona:{t:{humble:0,confident:0,deadpan:0,provocative:0,silent:0},n:0,id:'rookie',since:0},
press:{pending:null,held:0,log:[],follow:[],silentRun:0},
h2h:{},rival:null,pastRivals:[],rivalCool:0,


sel:null,cap:null,caps:{},bogey:{},broken:[],rmo:[],selCool:0,capCool:0,
ratings:{log:[],seasons:{},last:null},
map:{shots:[],sectors:{runs:[0,0,0,0,0,0,0,0],fours:[0,0,0,0,0,0,0,0],sixes:[0,0,0,0,0,0,0,0]},
balls:[],lengths:{n:[0,0,0,0,0],w:[0,0,0,0,0]},catches:[],positions:{}},
night:null,nights:[],
cards:{},heroes:null,records:{},
retire:{plan:null,done:false,speech:null,hof:null,farewellKey:null,prompted:0,series:null}
};
}
var SHAPE={settings:'o',rel:'o',persona:'o',press:'o',h2h:'o',pastRivals:'a',ratings:'o',map:'o',nights:'a',
cards:'o',records:'o',retire:'o',caps:'o',broken:'a',rmo:'a'};
function ensure(p){
if(!p||typeof p!=='object')return null;
var s=p.stories,f=fresh();


if(!isObj(s)||s.v!==VERSION){p.stories=f;return f;}

if(!isObj(s.bogey))s.bogey=seedBogey(p);
['sel','cap'].forEach(function(x){if(s[x]!==null&&(!isObj(s[x])||s[x].id===undefined))s[x]=null;});
if(s.cap){ensureR(s.cap);s.cap.captain=true;}
if(s.sel&& !Array.isArray(s.sel.events))s.sel.events=[];
for(var k in SHAPE){
var want=SHAPE[k];
if(want==='o'? !isObj(s[k]): !Array.isArray(s[k]))s[k]=f[k];
}
for(var sk in DEFAULTS)if(SETTINGS[sk].indexOf(s.settings[sk])<0)s.settings[sk]=DEFAULTS[sk];
for(var rk in f.rel)s.rel[rk]=clamp(num(s.rel[rk],f.rel[rk]),0,100);
if(!isObj(s.persona.t))s.persona=f.persona;
['pending'].forEach(function(x){if(s.press[x]!==null&& !isObj(s.press[x]))s.press[x]=null;});
['log','follow'].forEach(function(x){if(!Array.isArray(s.press[x]))s.press[x]=[];});

if(s.press.st!==undefined&&s.press.st!==null&& !isObj(s.press.st))s.press.st=null;
['qb','sx'].forEach(function(x){if(s.press[x]!==undefined&& !Array.isArray(s.press[x]))s.press[x]=[];});
if(s.press.ar!==undefined&& !isObj(s.press.ar))s.press.ar=null;
if(s.rival!==null&&(!isObj(s.rival)||s.rival.id===undefined))s.rival=null;
if(s.rival)ensureR(s.rival);

Object.keys(s.h2h).forEach(function(hk){
var row=s.h2h[hk],nk='t:'+hk.slice(2);
if(hk.slice(0,2)!=='b:'|| !isObj(row)||row.k!=='batter')return;
if(!s.h2h[nk])s.h2h[nk]=row;
delete s.h2h[hk];
if(s.rival&&s.rival.key===hk)s.rival.key=nk;
s.pastRivals.forEach(function(x){if(x&&x.key===hk)x.key=nk;});
});
if(s.night!==null&& !isObj(s.night))s.night=null;
if(s.heroes!==null&& !Array.isArray(s.heroes))s.heroes=null;
if(!Array.isArray(s.ratings.log))s.ratings.log=[];
if(!isObj(s.ratings.seasons))s.ratings.seasons={};
var m=s.map,fm=f.map;
['shots','balls','catches'].forEach(function(x){if(!Array.isArray(m[x]))m[x]=[];});
if(!isObj(m.sectors)|| !Array.isArray(m.sectors.runs))m.sectors=fm.sectors;
if(!isObj(m.lengths)|| !Array.isArray(m.lengths.n))m.lengths=fm.lengths;
if(!isObj(m.positions))m.positions={};
return s;
}

function S(p){return p.stories&&p.stories.v===VERSION&&Array.isArray(p.stories.rmo)?p.stories:ensure(p);}
function settings(p){return clone(S(p).settings);}
function setSetting(p,key,value){
if(!SETTINGS[key]||SETTINGS[key].indexOf(value)<0)return false;
S(p).settings[key]=value;
return true;
}


function teamRows(fm){
var out={};
['A','B'].forEach(function(side){
var t=fm.teams&&fm.teams[side];
((t&&t.players)||[]).forEach(function(pl,i){
out[pl.id]={id:pl.id,name:pl.name,short:pl.short,side:side,team:t.name,teamShort:t.short||t.name,ref:t.ref||t.id||null,
role:pl.role,style:pl.style,look:pl.look||null,nation:pl.nation||null,keeper: !!pl.keeper||(t.keeper===i),
isPlayer: !!pl.isPlayer,real: !!pl.real,age:pl.age||null,order:i};
});
});
return out;
}
function innsOf(fm){return(fm&&Array.isArray(fm.innings)?fm.innings:[]).filter(function(x){return!!x;});}
function winnerOf(fm){var w=fm.result?fm.result.winner:null;return w==='A'||w==='B'?w:null;}
function formatOf(fm){return fm.format==='TEST'?'TEST':fm.format==='ODI'?'ODI':fm.format==='T10'?'T10':'T20';}




var RATE={
T10:{par:12,rpw:16,k:13,srK:9,wkt:0.62,ecoK:7,test:1},
T20:{par:18,rpw:22,k:17,srK:11,wkt:0.56,ecoK:9,test:1},
ODI:{par:26,rpw:30,k:23,srK:17,wkt:0.5,ecoK:15,test:1},
TEST:{par:27,rpw:31,k:26,srK:0,wkt:0.4,ecoK:26,test:0.85}
};
var POS_F=[1.15,1.15,1.1,1.05,0.95,0.85,0.72,0.52,0.38,0.3,0.25];
function victimWeight(pos){return pos<=4?1.2:pos<=7?1:0.6;}

function rateMatch(fm,o){
o=o||{};
var fmt=o.format||formatOf(fm),R=RATE[fmt]||RATE.T20,rows=teamRows(fm),inns=innsOf(fm),pid=o.playerId!==undefined?o.playerId:fm.playerId;
var acc={},tr=0,tb=0,tw=0;
function A(id){
if(!acc[id])acc[id]={why:[],bat:[],bowl:[],ct:0,stp:0,ro:0,drops:0,d:0};
return acc[id];
}
inns.forEach(function(inn){tr+=num(inn.runs,0);tb+=num(inn.balls,0);tw+=num(inn.wickets,0);});
var rpb=tb>0?tr/tb:1.2,rpw=tw>0?tr/tw:R.rpw,scoreF=clamp(rpw/R.rpw,0.6,1.6);
var win=winnerOf(fm),drawn= !!(fm.result&&fm.result.drawn);
inns.forEach(function(inn,ii){
var batters=inn.batters||[],bowlers=inn.bowlers||[];
var deathFrom=fmt==='TEST'?Infinity:(fm.overs||(fmt==='ODI'?50:fmt==='T10'?10:20))*6-(fmt==='ODI'?60:fmt==='T10'?12:24);
var chase=inn.target!==null&&inn.target!==undefined&& !!inn.target;
var batWon=win!==null&&win===inn.battingSide;
batters.forEach(function(b,j){
var id=b.player?b.player.id:b.id;
var came=b.balls>0|| !!b.out||(typeof inn.nextBatIdx==='number'&&j<inn.nextBatIdx);
if(!came||id===undefined)return;
var a=A(id),pos=j+1,runs=b.runs|0,balls=b.balls|0,exp=R.par*POS_F[Math.min(10,j)]*scoreF;
var d=(runs-exp)/R.k;
if(R.srK&&balls>=6)d+=clamp((runs-balls*rpb)/R.srK,-0.9,1);
if(fmt==='TEST')d+=Math.min(0.5,balls/240);
if(b.out&&runs===0&&pos<=7)d-=balls<=1?0.25:0.15;
if(chase&&batWon&& !b.out&&balls>=6&&ii===inns.length-1)d+=0.3;


if(!b.out&&d<0)d*=Math.min(1,balls/12);
d=clamp(d,-1.4,3.6);
a.bat.push({runs:runs,balls:balls,notOut: !b.out,pos:pos,d:d,fours:b.fours|0,sixes:b.sixes|0});

var out=b.out;
if(out&&out.fielderId!==undefined&&out.fielderId!==null){
var f=A(out.fielderId);
if(out.how==='caught'||out.how==='caught_behind')f.ct++;
else if(out.how==='stumped')f.stp++;
else if(out.how==='run_out')f.ro++;
}
});

var victims={};
batters.forEach(function(b,j){
var out=b.out;
if(!out||out.how==='run_out'|| !out.bowler)return;
(victims[out.bowler]=victims[out.bowler]||[]).push({pos:j+1,runs:b.runs|0});
});
var deathW={};
(fm.log||[]).forEach(function(e){
if(e.i!==inn.inningsNo|| !e.w||e.w==='run_out')return;
var parts=String(e.ball||'0.0').split('.'),ballNo=(parseInt(parts[0],10)||0)*6+(parseInt(parts[1],10)||1);
if(ballNo>deathFrom)deathW[e.b]=(deathW[e.b]||0)+1;
});
var bowlWon=win!==null&&win!==inn.battingSide;
bowlers.forEach(function(w){
var id=w.player?w.player.id:w.id;
if(id===undefined|| !((w.balls|0)||(w.runs|0)))return;
var a=A(id),vs=victims[w.short]||victims[w.player&&w.player.short]||[],wk=0;
vs.forEach(function(v){wk+=victimWeight(v.pos)+(v.runs>=30?0.2:0);});
if(!vs.length&&(w.wickets|0))wk=(w.wickets|0)*0.95;
var d=wk*R.wkt;
if((w.balls|0)>=6)d+=clamp((rpb*w.balls-w.runs)/R.ecoK,-1.3,1.2);
d+=Math.min(0.4,(w.maidens|0)*(fmt==='TEST'?0.03:0.1));
if(bowlWon&&deathW[id])d+=0.15*deathW[id];
a.bowl.push({balls:w.balls|0,runs:w.runs|0,wkts:w.wickets|0,d:clamp(d,-1.6,4)});
});
});

if(pid!==null&&pid!==undefined){
var drops=0;
inns.forEach(function(inn){if(inn.playerField&&inn.playerField.drops)drops+=inn.playerField.drops;});
if(!drops&&Array.isArray(fm.log))fm.log.forEach(function(e){if(e.ch==='d')drops++;});
if(drops)A(pid).drops=drops;
}
var players=[];
Object.keys(rows).forEach(function(id){
var r=rows[id],a=acc[id]||{why:[],bat:[],bowl:[],ct:0,stp:0,ro:0,drops:0};
var why=[],total=0;
function add(t,v){if(Math.abs(v)>=0.05){why.push({t:t,v:round1(v)});total+=v;}}
var bd=0,bt=[];
a.bat.forEach(function(b){bd+=b.d;bt.push(b.runs+(b.notOut?'*':'')+' ('+b.balls+')');});
if(a.bat.length){
var b0=a.bat[0],text=a.bat.length>1?bt.join(' & '):b0.runs+(b0.notOut?'*':'')+' off '+b0.balls+(b0.balls>=6&&fmt!=='TEST'?' · SR '+Math.round(b0.runs*100/Math.max(1,b0.balls)):'');
if(a.bat.length===1&&b0.runs===0&& !b0.notOut)text='Out for a duck';
add(text,bd*R.test);
}
var wd=0,wl=[];
a.bowl.forEach(function(w){wd+=w.d;wl.push(w.wkts+'/'+w.runs+' ('+U.formatOvers(w.balls)+')');});
if(a.bowl.length)add(wl.join(' & ')+(fmt!=='TEST'&&a.bowl.length===1&&a.bowl[0].balls>=6?' · econ '+(a.bowl[0].runs*6/a.bowl[0].balls).toFixed(1):''),wd*R.test);
var keeper=r.keeper;
if(a.ct)add(a.ct+(a.ct===1?' catch':' catches'),a.ct*(keeper?0.2:0.3));
if(a.stp)add(a.stp+(a.stp===1?' stumping':' stumpings'),a.stp*0.3);
if(a.ro)add(a.ro+(a.ro===1?' run out':' run outs'),a.ro*0.35);
if(a.drops)add(a.drops+(a.drops===1?' dropped catch':' dropped catches'),-0.45*a.drops);
if(o.knockout&&total){var ko=total*0.1;add('A knockout: it mattered more',ko);}
if(win)add(win===r.side?'Won the match':'Lost the match',win===r.side?0.3: -0.2);
else if(drawn)add('Match drawn',0);
var potm=o.potmId!==undefined&&o.potmId!==null&&String(o.potmId)===String(id);
if(potm)add('Player of the Match',0.3);
if(!a.bat.length&& !a.bowl.length&& !a.ct&& !a.stp&& !a.ro)why.unshift({t:'A quiet day: no bat, no ball',v:0});

var rating=clamp(round1(total>=0?6+4*Math.tanh(total/4.5):6+3*Math.tanh(total/3)),3,10);
var k=total?(rating-6)/total:1;
why.forEach(function(x){x.v=round1(x.v*k);});
why.sort(function(x,y){return Math.abs(y.v)-Math.abs(x.v);});
players.push({id:id,name:r.name,short:r.short,side:r.side,team:r.teamShort,role:r.role,rating:rating,why:why.slice(0,5),
bat:bt.join(' & ')||null,bowl:wl.join(' & ')||null,you:r.isPlayer||String(id)===String(pid),potm:potm,keeper:keeper,
look:r.look,nation:r.nation,real:r.real});
});
players.sort(function(x,y){return y.rating-x.rating||(x.side<y.side? -1:1);});
var you=null;
players.forEach(function(x){if(x.you)you=x;});
return{format:fmt,players:players,best:players[0]||null,you:you};
}

function ratings(p){
var R=S(p).ratings,log=R.log,season=R.seasons[p.season]||null,trend=log.slice(-10).map(function(x){return x.r;});
var a=trend.slice(0,5),b=trend.slice(-5),form=trend.length>=6?(mean(b)-mean(a)>0.35?'rising':mean(b)-mean(a)< -0.35?'falling':'steady'):'steady';
return{last:R.last?clone(R.last):null,log:clone(log.slice(-30)),trend:trend,form:form,say:trendSay(p,form),
season:season?{n:season.n,avg:round1(season.sum/Math.max(1,season.n)),best:season.best||null}:null,
career:log.length?round1(mean(log.map(function(x){return x.r;}))):null};
}



function trendSay(p,form){
if(form!=='rising'&&form!=='falling')return null;
var F=TC.ProForm,b=null;
try{b=F&&typeof F.band==='function'&&p&&typeof p.form==='number'?F.band(p.form).id:null;}catch(e){b=null;}
if(form==='falling'&&(b==='hot'||b==='peak'))return null;
if(form==='rising'&&(b==='cold'||b==='slump'))return null;
return form==='rising'?'RATINGS GOING UP':'RATINGS GOING DOWN';
}
function recentAvg(p,n){
var log=S(p).ratings.log.slice(-(n||6));
return log.length?mean(log.map(function(x){return x.r;})):null;
}

function selectionEdge(p){
var s=S(p),avg=recentAvg(p,6),n=s.ratings.log.length;
var e=(s.rel.selectors-50)*0.05+(avg!==null&&n>=3?(avg-6.4)*1.1:0);

if(s.sel&& !s.sel.ended)e+=clamp(num(s.sel.lead,0),-1,1)*1.2;
return round1(clamp(e,-3,3));
}


function h2hRow(H,key,id,kind,rows){
var h=H[key];
var r=rows[id]||{};
if(!h)h=H[key]={id:id,k:kind,n:r.name||String(id),s:r.short||'',c:r.nation||null,t:r.team||'',ref:r.ref||null,
role:r.role||null,st:r.style||null,m:0,b:0,r:0,o:0,f4:0,f6:0,lm:0,ls:0,last:null};
if(r.name){h.n=r.name;h.s=r.short||h.s;h.t=r.team||h.t;if(r.ref)h.ref=r.ref;if(r.nation)h.c=r.nation;}
return h;
}
function intensity(h){
var base=h.o*10+Math.max(0,h.r-h.b*1.25)/2.5+h.b/15+(h.f4+h.f6*2)*0.5;
return round1(base*(h.m>=2?1:0.6));
}

function trackH2H(p,fm,rows){
var s=S(p),H=s.h2h,pid=fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id,now={};
(fm.log||[]).forEach(function(e){
if(!e)return;
var kind=null,oid=null;
if(e.s===pid&&e.b!==null&&e.b!==undefined&&e.b!==pid){kind='bowler';oid=e.b;}
else if(e.b===pid&&e.s!==null&&e.s!==undefined&&e.s!==pid){kind='batter';oid=e.s;}
if(!kind)return;

var key=(kind==='batter'?'t:':'b:')+oid,h=h2hRow(H,key,oid,kind,rows);
var m=now[key]||(now[key]={b:0,r:0,o:0,f4:0,f6:0});
if(e.t==='wide')return;
h.b++;m.b++;
var br= !e.t||e.t==='noball'?e.r|0:0;
if(!e.t||e.t==='noball'){h.r+=e.r|0;m.r+=e.r|0;if(e.r===4){h.f4++;m.f4++;}if(e.r===6){h.f6++;m.f6++;}}
var victim=kind==='bowler'?pid:oid,outNow= !!(e.w&&e.w!=='run_out'&&e.out===victim);
if(outNow){h.o++;m.o++;}

var bd=kind==='bowler'?(typeof e.ln==='number'?band3(e.ln): -1):(typeof e.pd==='number'?band3(bandOf(e.pd)): -1);
if(bd>=0){
var L=Array.isArray(h.L)&&h.L.length===3?h.L:(h.L=[[0,0,0],[0,0,0],[0,0,0]]);
L[bd][0]++;L[bd][1]+=br;if(outNow)L[bd][2]++;
}
});
for(var key in now){
var h=H[key];
h.m++;h.lm=p.stats.matches;h.ls=p.season;h.last=now[key];
}

var keys=Object.keys(H);
if(keys.length>LIM.h2h){
var riv=s.rival?s.rival.key:null;
keys.sort(function(a,b){return(intensity(H[a])+H[a].ls*2)-(intensity(H[b])+H[b].ls*2);});
keys.slice(0,keys.length-LIM.h2h).forEach(function(k){if(k!==riv)delete H[k];});
}
return now;
}
function h2hView(h,key){
return{key:key,id:h.id,kind:h.k,name:h.n,short:h.s,nation:h.c,team:h.t,m:h.m,balls:h.b,runs:h.r,outs:h.o,
fours:h.f4,sixes:h.f6,sr:h.b?round1(h.r*100/h.b):null,intensity:intensity(h),season:h.ls};
}
function h2h(p){
var H=S(p).h2h;
return Object.keys(H).map(function(k){return h2hView(H[k],k);}).sort(function(a,b){return b.intensity-a.intensity;});
}


var RIVAL_PERSONA=['sledger','silent','showman','veteran'];
var RIVAL_TEXT={
born_out:[
'{rival} has now had you out {outs} times in {m} meetings. The papers are calling it a rivalry. {He}\'s calling it "a habit".',
'A rivalry is born: {rival} ({team}) keeps getting you out. {outs} times now. {He} has started waving.',
'{rival} again. That\'s {outs} dismissals in {m} games, and the TV has made a graphic.'
],
born_hit:[
'You\'ve taken {rival} for {runs} off {balls} balls across {m} games. {He} has asked for a word. The word is "rivalry".',
'A rivalry is born: {rival} ({team}) can\'t bowl to you, and {he} has told everyone {he} can. {runs} off {balls}.'
],
born_bat_out:[
'You\'ve dismissed {rival} {outs} times in {m} meetings. {He}\'s started taking it personally.',
'A rivalry is born: {rival} ({team}) has fallen to you {outs} times. {His} coach has a whiteboard about you.'
],
born_bat_hit:[
'{rival} has taken {runs} off {balls} balls of your bowling, and {he} calls you "a net bowler with a contract".'
],
sledge_out:{
sledger:['{rival} walked past you after the wicket and said "same time next week?" {He} says it was a friendly question.',
'"Bring a bigger bat," said {rival} as you walked off. You didn\'t have a bigger bat.'],
silent:['{rival} didn\'t celebrate your wicket. {He} just pointed at the pavilion, twice.',
'{rival} took your wicket and stared at you until you were behind the rope. It took a while.'],
showman:['{rival} celebrated your wicket with a routine. It had clearly been rehearsed. In front of a mirror.',
'{rival} has posted a photo of your stumps with the caption "a regular customer".'],
veteran:['{rival}, afterwards: "Nice {own.lad}. Plays the same shot every time. {own.He}\'ll learn, like I did."',
'{rival} on getting you out again: "I\'ve bowled that ball since before {own.he} had teeth."']
},
smashed:{
sledger:['{rival} on your {runs} off {him}: "Lucky. Very lucky, that."','{rival} says your bat "has a spring in it" and wants it checked.'],
silent:['{rival} said nothing after you took {runs} off {him}. {He} did kick a water bottle quite far.','{rival} declined to comment on your {runs} off {his} bowling. {His} captain declined harder.'],
showman:['{rival} posted "great to see the young {own.lad} get a few" with three crying-laughing faces.',
'{rival} has deleted {his} post about "owning" you. The internet hasn\'t.'],
veteran:['{rival}: "Fair play. {own.He} got me today. Tomorrow I\'m older and {own.he}\'s better, which is annoying."']
},
bat_out:{
sledger:['{rival} on falling to you again: "Fluke. I\'m calling it a fluke until it stops happening."'],
silent:['{rival} walked off without a word after you got {him} again. {He} was seen practising your stock ball in the nets.'],
showman:['{rival} has posted a slow-motion video of {his} own dismissal "for {his} records".'],
veteran:['{rival}: "{own.He} has my number. I have changed my number. {own.He} still has it."']
},
bat_hit:{
sledger:['{rival} after taking you for {runs}: "I could bat against {own.him} in my slippers."'],
silent:['{rival} raised {his} bat towards you after {his} {runs}. Just towards you.'],
showman:['{rival} celebrated hitting you for six with a bow to the press box. The press box bowed back.'],
veteran:['{rival}: "{own.He} bowls a lovely ball. I hit a lovely ball back. That\'s cricket."']
},
press:{
sledger:['"{you}? Nice {own.lad}. Can\'t play the short ball."','"I\'ve seen better batting at a school sports day."','"Tell {own.him} I said hello. And goodbye."'],
silent:['"No comment." ({He} then commented, at length, with {his} face.)','"{own.He} knows."'],
showman:['"{you} is my favourite batter. To bowl at."','"{you} is great for my highlights. Every week, a new clip."'],
veteran:['"{own.He}\'ll be a fine player. Not against me, obviously."','"Ask me again in ten years. I\'ll be retired. {own.He}\'ll still be out."']
},
showdown:['The final. {rival} against you, one more time, with everything on it. The papers have used the word "showdown" eleven times.',
'A final, and {rival} is in the other XI. Whoever wins this one wins the argument, for now.'],
showdown_won:['You won the showdown. {rival} shook your hand at the end and held on for a second too long. Respect, of a sort.'],
showdown_lost:['{rival} won the showdown. {He} found you afterwards and said "good game". {He} meant it, which was worse.'],
respect_him:['{rival} has retired. {His} last message to you: "You were a pain for {seasons} seasons. Thanks for that." You read it twice.',
'{rival} retires. In {his} farewell interview {he} named you as "the one I wanted to get out most". Then {he} got emotional about the groundsman.'],
respect_you:['{rival} on your retirement: "Toughest opponent I had. I\'d say that to {own.his} face. I did, every time, quite loudly."',
'{rival}: "We never had a coffee together. We should have. {own.He} can buy."'],
faded:['You haven\'t met {rival} in two seasons. The rivalry has gone quiet, like a library at closing time.'],

first_blood:['First blood: you got {rival} out for the first time. {He} looked at the scoreboard for a while, as if it might change its mind.',
'You have finally got {rival} out. {He} walked off and didn\'t look at you. {He} did look back twice, from the gate.',
'{rival}, out, to you, at last. The dressing room has started calling it "the day".'],
revenge:['Revenge, served at room temperature: {score} against {team}, after {rival} had you cheaply last time.',
'Last time {rival} had you for next to nothing. Today: {score}. {He} clapped, briefly, without looking.',
'{score} against {rival}\'s side. No one mentioned last time, but everyone thought about it.'],
hundred:['That\'s {n} runs off {rival} now. The TV made a graphic, and {he}\'s asked for it to be taken down.',
'Run number {n} off {rival}: {he} didn\'t watch it go. The Stats Goblin watched it four times.',
'{n} runs off {rival} in all. {His} figures against you have been described as "a long read".'],
dropped_him:['You dropped {rival}. {He} thanked you on the way past. Twice. Then {he} made {score}.',
'You put {rival} down. {He} has asked for the replay to be sent to {his} house.',
'A catch, {rival}, and you dropped it. {He} did a little bow that only you saw.'],
showdown_set:['THE SHOWDOWN: the {stage} against {opp}, and {rival} is in their side. The papers have used the word "showdown" eleven times already.',
'THE SHOWDOWN is set: the {stage}, {opp}, and {rival}. The tickets went in an hour. Half of them went to {his} family.'],
respect_hand:['At the end {rival} walked over and shook your hand. It went on for a while. Then {he} said "same again next time?" and meant it.',
'{rival} found you at the handshakes. No words. A nod, a long handshake, a hand on the shoulder. The cameras got all of it.'],
respect_press:['{rival}: "The best I\'ve played against. I wouldn\'t have said that a year ago. I\'m saying it now, once."',
'{rival}: "We\'ve had our moments. Today {own.he} was better. Some days I was. That\'s a rivalry. That was the end of one."'],
farewell_set:['{rival} has announced this season will be {his} last. {He} says it\'s for the family. {His} family say it\'s for {his} knees.',
'{rival} retires at the end of the season. {He} has asked for one more go at you first.'],
tribute:['{rival} has played {his} last. The final tally: {tally}. {His} last word on you: "Annoying, and brilliant."',
'The end of {rival}: {tally}. {He} sent a signed ball. The note says "for the next one who gets you out".'],
won:['{rival} has no answer to you any more: {streak}. The rivalry is over. You won it.',
'Four meetings, four times you came out ahead of {rival}. {He} has stopped talking about you. That\'s how you know.'],

left:['You play for {mine} now and {rival} is still at {team}, so you will not meet in matches any more. The rivalry ends here: {tally}.'],
mates:['You and {rival} both play for {mine} now, so you will not meet in matches any more. The rivalry ends here: {tally}.'],
changed:['You have picked a new rival. The rivalry with {rival} ends here: {tally}.'],
picked:['You have picked {rival} ({team}) as your rival. So far: {tally}.'],
picked_new:['You have picked {rival} ({team}) as your rival. You have not met in a match yet.'],
dropped_out:['{rival} has been dropped by {team}. The selectors didn\'t mention you. They didn\'t need to.',
'{rival} is out of the side. The rivalry ends where most of them end: with one of you not picked.'],
mood_harder:['{rival} has read what you said. {He} has had it printed and put on {his} fridge. {He}\'s coming harder.'],
mood_cooler:['Your kind words reached {rival}. They have unsettled {him}. {He} has gone quiet, which is worse.'],

sel_born:['A team-mate is after your place: {rival}. Same role, same spot, same selectors. They\'ve started comparing you, out loud.',
'The selectors have a list of two for your spot. Your name is on it. So is {rival}\'s, in slightly bigger writing.'],
sel_lead:['The selectors\' notebook: you {you}, {rival} {rivalFig}. You\'re ahead. It\'s written in pencil.'],
sel_trail:['The selectors\' notebook: {rival} {rivalFig}, you {you}. {He}\'s ahead. They have underlined {his} name.'],
sel_won:['You won the race for the place. {rival} is back in the domestic game. {He} has asked for a rematch. That isn\'t a thing.',
'The place is yours. {rival} has been left out. {He} says {he} will be back. Everyone says that.'],
sel_lost:['{rival} has your place. The race is now a chase. The selectors say the door is open. It\'s a heavy door.'],
cap_born:['{rival}, the {team} captain, has worked you out. Or says {he} has. {He} has drawn you a field. It has your name on it.',
'The {team} captain, {rival}, has started setting a field just for you. It\'s a compliment. It\'s also a trap.'],
cap_won:['You beat {rival}\'s {team} again. {He} has gone back to the drawing board. The board is mostly about you.'],
cap_lost:['{rival}\'s {team} had the better of you. {His} field did its job. {He} has had it framed.'],
cap_end:['{rival} has run out of plans for you: {streak}. The captains\' rivalry is over. You won it.'],

bogey_set:['THE BOGEY TEAM: {opp}. Played {n}, won none. The dressing room has stopped mentioning them, which is how you know.',
'{opp}: {n} matches, no wins. The fans have suggested a different coloured shirt.'],
bogey_again:['{opp} again. {n} played, none won. The kit man has started washing the shirts in a different order.',
'Another one to {opp}. That\'s {n} without a win. The coach called it "a sequence". It\'s a curse.'],
bogey_broken:['At the {nth} attempt, a win over {opp}. The bogey is broken, and the kit man has kept the shirt.',
'You\'ve finally beaten {opp}. It took {n} matches.']
};

var DUEL_TEXT={
survive_won:['You survived {rival}\'s spell: {runs} off {balls}, never out to {him}. {He} bowled {his} last ball and walked off muttering.',
'{He} came at you for {balls} balls. You were still there at the end of them. {rival} took {his} cap without a word.'],
survive_lost:['{rival} got you again. The duel goes to {him}. {He} has started a tally on {his} boot.',
'The duel is {rival}\'s: {he} had you, {runs} off {balls}. {He} pointed at the pavilion in case you had forgotten where it was.'],
takedown_won:['You took {rival} down: {best} off one over. {He} asked the umpire to check the ball. The ball was fine.',
'{best} off one {rival} over. {He} bowled the next one with {his} eyes narrowed. It went for four anyway.'],
takedown_lost:['{rival} kept you quiet: {best} was the most you got off one of {his} overs. The duel is {hers} this time.'],
getout_won:['You got {rival} out. The duel is yours. {He} stood there a moment, then went.',
'Your duel with {rival}: won. {He} was out, and to you, and {he} knows it.'],
getout_lost:['{rival} saw you off: {runs} off {balls} of yours, never out. {He} waved {his} bat at your end. Just your end.'],
quiet_won:['You kept {rival} quiet: {runs} off {balls}. {He} tried to hit you out of the ground and found the fielders instead.'],
quiet_lost:['{rival} got away from you: {runs} off {balls}. {He} celebrated every boundary in your direction.'],
trap_won:['You beat {rival}\'s trap: {runs} against {his} field. {He} moved the fielders twice. You found the gaps more often.'],
trap_lost:['{rival}\'s trap worked: you went for {runs}, where {his} field said you would. {He} tapped {his} head on the way past.'],
outwit_won:['You outwitted {rival}\'s side: {wkts} wickets. {He} changed {his} batting order twice. It didn\'t help.'],
outwit_lost:['{rival}\'s side saw you off. {He} sent them out with a plan. It was a plan about you.']
};
function rivalText(p,key,vars,salt){
var list=RIVAL_TEXT[key];
if(!Array.isArray(list))list=list&&vars&&vars.persona&&list[vars.persona]?list[vars.persona]:null;
if(!list|| !list.length)return'';
return fill(list[hash(p.id+':'+key+':'+p.stats.matches+':'+(salt||''))%list.length],vars);
}
function rivalVars(p,R,extra){
var h=S(p).h2h[R.key]||{};
var v={rival:R.name,$rival:R,team:R.team||'',you:p.short||p.name,outs:h.o||0,m:h.m||0,runs:h.r||0,balls:h.b||0,
persona:R.persona,seasons:Math.max(1,p.season-R.since+1)};
if(extra)for(var k in extra)v[k]=extra[k];
return v;
}
function stageOf(heat){return heat>=70?'bitter':heat>=35?'heated':'emerging';}
function worldStatus(id){
var W=Wd();
if(!W)return null;
try{var v=W.player(id);return v?v.status:null;}catch(e){return null;}
}
function worldPlayer(id){
var W=Wd();
if(!W)return null;
try{return W.player(id)||null;}catch(e){return null;}
}

function lookOf(X){if(X&&X.look)return X.look;var v=X?worldPlayer(X.id):null;return v&&v.look?v.look:null;}
function canRivalKind(role,kind){
if(role==='batter')return kind==='bowler';
if(role==='pace'||role==='spin')return kind==='batter';
return true;
}












var BAND3_LENS=[['yorker','full'],['good'],['short','bouncer']],BAND3_WORD=['full','good-length','short'];
function band3(ix){return ix<=1?0:ix===2?1:2;}
function round3(v){return Math.round(v*1000)/1000;}
function round2(v){return Math.round(v*100)/100;}


var TACTIC={
sledger:{label:'CHIN MUSIC',note:'The short stuff, at the body. {He} calls the bouncer "a conversation".',aim:0.5,
pace:{len:{bouncer:0.1,short:0.08},line:{middle:0.08}},
spin:{len:{good:0.06},line:{middle:0.1}},spinNote:'Flat and quick at the stumps, with commentary.'},
silent:{label:'AT YOUR WEAKNESS',note:'{target}, over after over. {He} doesn\'t need to say anything.',aim:1,acc:1.08},
showman:{label:'THE BIG WICKET BALL',note:'Yorkers and slower balls: {he} wants the replay. It costs {him} a few loose ones.',aim:0.5,acc:0.94,
pace:{len:{yorker:0.1},slower:0.08},spin:{len:{full:0.08},slower:0.06},spinNote:'Tossed up, begging you to go. The slower one is coming.'},
veteran:{label:'THE TRAP',note:'A field for the shot you love, and the ball that tempts it.',aim:0.5}
};

var BAT_TACTIC={
sledger:{label:'{HE} TAKES YOU ON',note:'{He} goes after your bowling, and tells you about it between balls.',intent:0.12},
silent:{label:'{HE} READS YOU',note:'{He} has watched every ball you have bowled {him}. {He} leaves the good ones alone.',intent:0.06,read:1.1},
showman:{label:'{HE} GOES AFTER YOU',note:'From ball one, in the air. {He} wants the highlights.',intent:0.18,loft:0.08},
veteran:{label:'{HE} KNOWS YOUR TRICKS',note:'Your variations don\'t surprise {him}. {He} has seen them all, from better bowlers.',intent:0.05,mis:0.8}
};


var POS_WORD={deepSquareLeg:'DEEP SQUARE LEG',fineLeg:'FINE LEG',deepMidwicket:'DEEP MIDWICKET',shortLeg:'SHORT LEG',longOn:'LONG-ON',
midOn:'MID-ON',longOff:'LONG-OFF',midOff:'MID-OFF',deepCover:'DEEP COVER',point:'POINT',deepPoint:'DEEP POINT',
gully:'GULLY',thirdMan:'THIRD MAN',slip2:'SECOND SLIP',slip:'SLIP'};
var TRAPS={
midwicket:{label:'THE HOOK TRAP',note:'Two {men|fielders} back for your pull, and the short ball to tempt it.',field:['deepSquareLeg','fineLeg'],len:{short:0.12},
spin:{label:'THE SWEEP TRAP',note:'{A man|A fielder} deep for the slog-sweep, one under your nose for the bat-pad.',field:['deepMidwicket','shortLeg'],len:{full:0.06}}},
longon:{label:'THE STRAIGHT TRAP',note:'{A man|A fielder} on the rope and one at mid-on for the mistimed drive. {He} pitches it up.',field:['longOn','midOn'],len:{full:0.1}},
longoff:{label:'THE STRAIGHT TRAP',note:'{A man|A fielder} on the rope and one at mid-off for the mistimed drive. {He} pitches it up.',field:['longOff','midOff'],len:{full:0.1}},
cover:{label:'THE DRIVE TRAP',note:'Full and wide outside off, and deep cover waiting for the one in the air.',field:['deepCover','point'],len:{full:0.08},line:{off:0.1}},
point:{label:'THE CUT TRAP',note:'Short and wide, a gully for the uppish one and a sweeper for the rest.',field:['deepPoint','gully'],len:{short:0.08},line:{off:0.1}},
thirdman:{label:'THE CORRIDOR TRAP',note:'Fourth stump, and two slips for the dab you love.',field:['thirdMan','slip2'],len:{good:0.08},line:{off:0.1}},
fineleg:{label:'THE GLANCE TRAP',note:'On your pads, {a man|a fielder} fine and one under the helmet.',field:['fineLeg','shortLeg'],line:{leg:0.1}}
};
TRAPS.square=TRAPS.midwicket;

var DUEL={
survive:{label:'SURVIVE {HIS} SPELL',line:'Don\'t give {him} your wicket.'},
takedown:{label:'TAKE {HIM} DOWN',line:'{n} off one of {his} overs.',test:'{n} off {him} in the match.'},
getout:{label:'GET {HIM} OUT',line:'One wicket. {Hers}.'},
quiet:{label:'KEEP {HIM} QUIET',line:'A run a ball or less off your bowling.',test:'Two an over or less off your bowling.'},
trap:{label:'BEAT {HIS} TRAP',line:'{n} runs against {his} field.'},
outwit:{label:'OUTWIT {HIM}',line:'{n} wickets against {his} side.'}
};

var DUEL_FX={won:{fans:3,morale:2},lost:{fans: -2,morale: -1}};
var DUEL_HEAT={survive:[4,5],takedown:[8,5],getout:[8,5],quiet:[4,5],trap:[6,4],outwit:[6,4]};
var LIM2={words:24,duels:12,caps:12,bogey:30,broken:6,moments:6,sel:12};
function duelText(p,key,vars){
var list=DUEL_TEXT[key];
if(!list|| !list.length)return'';
return fill(list[hash(p.id+':duel:'+key+':'+p.stats.matches)%list.length],vars);
}

function ensureR(R){
if(!R||typeof R!=='object')return R;
if(!Array.isArray(R.events))R.events=[];
if(!Array.isArray(R.words))R.words=[];
if(!Array.isArray(R.duels))R.duels=[];
if(typeof R.form!=='string')R.form='';
if(R.mood!==null&&R.mood!==undefined&& !(isObj(R.mood)&&(R.mood.k==='harder'||R.mood.k==='cooler')))R.mood=null;
if(R.next!==null&&R.next!==undefined&& !(isObj(R.next)&&R.next.key))R.next=null;
R.heat=clamp(num(R.heat,25),0,100);
return R;
}

function addWords(p,R,by,text){
if(!R|| !text)return;
ensureR(R);
var t=String(text);
if(R.words.length&&R.words[R.words.length-1].t===t)return;
R.words.push({s:p.season,m:p.stats.matches,by:by==='you'?'you':'him',t:t});
if(R.words.length>LIM2.words)R.words.splice(0,R.words.length-LIM2.words);
}

var NEM_EV={out:1,smashed:1,got_him:1,hit_you:1,first_blood:1,revenge:1,hundred:1,dropped_him:1,showdown:1,duel_won:1,duel_lost:1,
farewell_set:1,born:1,showdown_set:1};
function logRivalEvents(p,evs){
var R=S(p).rival;
if(!R)return;
ensureR(R);
evs.forEach(function(ev){
if(!ev||ev.logged|| !NEM_EV[ev.kind]||ev.captain)return;
ev.logged=1;
var e={season:p.season,match:p.stats.matches,kind:ev.kind,text:ev.text};
if(ev.key)e.key=1;
R.events.push(e);
if(ev.words)addWords(p,R,'him',ev.text);
});

while(R.events.length>LIM.events){
var i= -1;
for(var k=0;k<R.events.length&&i<0;k++)if(!R.events[k].key)i=k;
R.events.splice(i<0?0:i,1);
}
}

function pushMoment(p,mo){
var s=S(p),L=s.rmo;
if(s.settings.rival==='off')return mo;
mo.id='rm'+(++p.seq);
mo.season=p.season;mo.match=p.stats.matches;mo.seen=false;
L.push(mo);
while(L.length>LIM2.moments){
var i= -1;
for(var k=0;k<L.length&&i<0;k++)if(L[k].seen)i=k;
L.splice(i<0?0:i,1);
}
return mo;
}


function pendingMoments(p){
var L=S(p).rmo,now=num(p.stats&&p.stats.matches,0);
for(var i=L.length-1;i>=0;i--)if(!L[i]||now-num(L[i].match,now)>3)L.splice(i,1);
return L.filter(function(m){return!m.seen;}).slice(-3).map(clone);
}

function markMomentSeen(p,id){
var L=S(p).rmo,n=L.length;
for(var i=L.length-1;i>=0;i--)if(L[i]&&L[i].id===id)L.splice(i,1);
return L.length<n;
}


function rivalK(R){
var k=0.85+0.3*clamp(num(R&&R.heat,25),0,100)/100,md=R&&R.mood?R.mood.k:null;
if(md==='harder')k*=1.15;else if(md==='cooler')k*=0.85;
return round2(clamp(k,0.7,1.35));
}




function adaptOf(row,kind){
var L=row&&Array.isArray(row.L)?row.L:null;
if(!L)return null;
var B=function(i){var x=Array.isArray(L[i])?L[i]:[0,0,0];return{b:x[0]|0,r:x[1]|0,o:x[2]|0};};
var sh=B(2),fu=B(0),i,best= -1,bw=0;
if(kind==='bowler'){
if(sh.b>=12&&sh.r>=sh.b*1.45)return{id:'noshort',label:'{HE} HAS STOPPED BOWLING SHORT',note:'You took '+sh.r+' off {his} '+sh.b+' short balls. {He} has noticed.',
cut:{short:0.35,bouncer:0.35},len:{full:0.06,good:0.04}};
if(fu.b>=12&&fu.r>=fu.b*1.6)return{id:'nofull',label:'NO MORE HALF-VOLLEYS',note:'You took '+fu.r+' off {his} '+fu.b+' full ones. {He} keeps it back now.',
cut:{full:0.55,yorker:0.85},len:{good:0.08}};
for(i=0;i<3;i++){var x=B(i);if(x.o>=2&&x.o>=x.b*0.08&&x.o/Math.max(1,x.b)>bw){bw=x.o/Math.max(1,x.b);best=i;}}
if(best<0)return null;
var ln={};
BAND3_LENS[best].forEach(function(k){ln[k]=round3(0.08/BAND3_LENS[best].length);});
return{id:'more',label:'MORE OF WHAT WORKS',note:'{His} '+BAND3_WORD[best]+' ball has had you '+B(best).o+' times. {He} bowls more of it.',len:ln};
}
for(i=0;i<3&&best<0;i++){var y=B(i);if(y.o>=2&&y.o>=y.b*0.08)best=i;}
var feast= -1;
for(i=0;i<3&&feast<0;i++){var z=B(i);if(i!==best&&z.b>=10&&z.r>=z.b*1.6)feast=i;}
if(best<0&&feast<0)return null;
return{id:best>=0?'wary':'feast',wary:best>=0?BAND3_LENS[best].slice():null,feast:feast>=0?BAND3_LENS[feast].slice():null,
label:best>=0?'{HE} IS CAREFUL WITH YOUR '+BAND3_WORD[best].toUpperCase()+' BALL':'{HE} WAITS FOR YOUR '+BAND3_WORD[feast].toUpperCase()+' ONE',
note:best>=0?'Your '+BAND3_WORD[best]+' ball has had {him} '+B(best).o+' times. {He} plays it like it might go off.'
:'{He} has taken '+B(feast).r+' off '+B(feast).b+' of your '+BAND3_WORD[feast]+' balls. {He} waits for it.'};
}


function weaknessOf(p,spin){
var r=p.ratings||{};
var outs={bowled:0,lbw:0,caught:0,stumped:0},n=0;
(p.stats.log||[]).forEach(function(e){if(e.bat&&e.bat.how&&outs[e.bat.how]!==undefined){outs[e.bat.how]++;n++;}});
var straight=n>=4&&(outs.bowled+outs.lbw)/n>=0.38;
if(spin){
if(num(r.vsSpin,50)<num(r.vsPace,50)-4||outs.stumped>=2){
return{target:{length:'full',line:'off',label:'Flighted, wide of off: drag you out of your crease'},weakness:'flight outside off',
field:[{id:'slip',label:'SLIP',why:'the edge when you reach'}]};
}
return{target:{length:'good',line:'middle',label:'On the stumps, no width, nothing to free the arms'},weakness:'no width',
field:[{id:'shortLeg',label:'SHORT LEG',why:'the bat-pad catch'}]};
}
if(num(r.vsPace,50)<=Math.min(num(r.timing,50),num(r.temperament,50))-2&& !straight){
return{target:{length:'short',line:'middle',label:'The short ball, at the ribs'},weakness:'the short ball',
field:[{id:'fineLeg',label:'FINE LEG',why:'the top-edged hook'}]};
}
if(straight){
return{target:{length:'full',line:'middle',label:'Full and straight: at the stumps and the pads'},weakness:'full and straight',
field:[{id:'midOn',label:'MID-ON',why:'the flick that goes straight'}]};
}
return{target:{length:'good',line:'off',label:'Fourth stump, back of a length: the corridor'},weakness:'the corridor outside off',
field:[{id:'slip2',label:'SECOND SLIP',why:'the nick'}]};
}


function trapFor(p,spin){
var sec=S(p).map.sectors.runs,fav= -1,fr=0;
sec.forEach(function(v,i){if(v>fr){fr=v;fav=i;}});
if(fav<0||fr<30)return null;
var sx=SECTORS[fav],T0=TRAPS[sx.id],T=T0&&spin&&T0.spin?T0.spin:T0;
if(!T)return null;
return{label:T.label,note:T.note,len:T.len||null,line:T.line||null,favourite:sx.label,
field:T.field.map(function(id,i){return{id:id,label:POS_WORD[id]||id.toUpperCase(),why:i===0?'your favourite shot':'the one you mistime'};}),
deep:{id:sx.deep,label:POS_WORD[sx.deep]||'DEEP '+sx.label,why:'your favourite shot'}};
}
function addW(o,src,k){if(src)for(var x in src)o[x]=round3((o[x]||0)+src[x]*k);}


function rivalPlan(p,R){
R=R||S(p).rival;
if(!R)return null;
var s=S(p),spin=R.style==='offspin'||R.style==='legspin',mine=p.style==='offspin'||p.style==='legspin';
var K=rivalK(R),persona=TACTIC[R.persona]?R.persona:'silent';
if(R.kind==='batter'){
var BT=BAT_TACTIC[persona],ab=adaptOf(s.h2h[R.key],'batter');
var ob={intent:round2(BT.intent*K),target:null,field:[],weakness:null,favourite:null,k:K,
tactic:{id:persona,label:BT.label,note:BT.note},adapt:ab?{id:ab.id,label:ab.label,note:ab.note}:null,
note:BT.note+(ab?' '+ab.note:'')};
if(BT.read)ob.read=BT.read;
if(BT.mis)ob.mis=BT.mis;
if(BT.loft)ob.loft=round2(BT.loft*K);
if(ab&&ab.wary)ob.wary=ab.wary;
if(ab&&ab.feast)ob.feast=ab.feast;
if(!ab&&mine)ob.note=BT.note+' {He} gets down the track to your spin.';
return pronPlan(ob,R);
}
var wk=weaknessOf(p,spin),target=wk.target,field=wk.field.slice(),favourite=null,trap=null;
var T=TACTIC[persona],len={},line={},slower=0,cut=null;

var aim=num(T.aim,0.5)*K;
len[target.length]=round3(0.34*aim);
if(target.length==='short')len.bouncer=round3(0.34*0.35*aim);
line[target.line]=round3(0.3*aim);
var ps=spin?T.spin:T.pace;
if(ps){addW(len,ps.len,K);addW(line,ps.line,K);if(ps.slower)slower=round3(ps.slower*K);}

var tp=trapFor(p,spin);
if(tp){
favourite=tp.favourite;
if(persona==='veteran'){trap=tp;field=tp.field.slice();addW(len,tp.len,K);addW(line,tp.line,K);}
else field.unshift(tp.deep);
}

var ad=adaptOf(s.h2h[R.key],'bowler');
if(ad){
if(ad.cut){cut=ad.cut;for(var ck in ad.cut)delete len[ck];}
addW(len,ad.len,1);
}
var tnote=persona==='veteran'?(trap?trap.note:T.note):persona==='silent'?fill(T.note,{target:target.label,$who:R})
:spin&&T.spinNote?T.spinNote:T.note;
var out={target:target,field:field.slice(0,2),intent:0,weakness:wk.weakness,favourite:favourite,len:len,line:line,k:K,
tactic:{id:persona,label:persona==='veteran'&&trap?trap.label:T.label,note:tnote},
adapt:ad?{id:ad.id,label:ad.label,note:ad.note}:null,note:tnote+(ad?' '+ad.note:'')};
if(cut)out.cut=cut;
if(slower)out.slower=slower;
if(T.acc)out.acc=T.acc;
return pronPlan(out,R);
}



function capPlan(p,C){
var K=rivalK(C),tp=trapFor(p,false),wk=weaknessOf(p,false),len={},line={},field;
if(tp){field=tp.field.slice();addW(len,tp.len,K);addW(line,tp.line,K);}
else{field=wk.field.slice();len[wk.target.length]=round3(0.2*K);line[wk.target.line]=round3(0.15*K);}
var label=tp?'THE CAPTAIN\'S '+tp.label.replace(/^THE /,''):'THE CAPTAIN\'S PLAN',note=(tp?tp.note:wk.target.label+'.')+' Every bowler {he} has is in on it.';
return pronPlan({target:wk.target,field:field.slice(0,2),intent:0,weakness:wk.weakness,favourite:tp?tp.favourite:null,len:len,line:line,k:K,
tactic:{id:'captain',label:label,note:note},adapt:null,note:note},C);
}


function showKind(p,fx){
if(!fx)return null;
if(fx.ko==='final')return'final';
var comp=p.cur&&p.cur.comps&&fx.comp?p.cur.comps[fx.comp]:null;
if(comp&&comp.type==='series'&&typeof fx.gameNo==='number'&&comp.games>=3&&fx.gameNo===comp.games-1){
var w=0,l=0;
(p.cur.played||[]).forEach(function(x){if(x&&x.window===fx.window&&x.comp===fx.compId){if(x.won)w++;else if(!x.tied&& !x.drawn&& !x.nr)l++;}});
if(w===l)return'decider';
}
return null;
}

function duelFor(p,X,fx,cap,h){
var fmt=fx&&fx.format?fx.format:'T20',test=fmt==='TEST',id,n=null,rpb=null;
h=h||{};
if(cap){
if(p.role==='pace'||p.role==='spin'){id='outwit';n=2;}
else{id='trap';n=test?50:fmt==='ODI'?40:fmt==='T10'?20:30;}
}else if(X.kind==='bowler'){
var had=(h.o|0)>=2&&(h.r|0)<(h.b|0)*1.3,last= !!(h.last&&(h.last.o|0)>0);
id=had||last?'survive':'takedown';
if(id==='takedown')n=test?30:fmt==='ODI'?12:15;
}else{
id=(h.r|0)>=(h.b|0)*1.2|| !(h.o|0)?'getout':'quiet';
if(id==='quiet')rpb=test?0.34:fmt==='T10'?1.25:fmt==='ODI'?0.9:1;
}
var D=DUEL[id];
return{id:id,n:n,rpb:rpb,test:test,label:fill(D.label,{$who:X}),line:fill(test&&D.test?D.test:D.line,{n:n,$who:X})};
}



function rivalFor(p,teamB,fx){
var s=S(p),R=s.rival,C=s.cap;
if(!teamB|| !Array.isArray(teamB.players))return null;
var inXI=function(X){return!!X&& !X.ended&&teamB.players.some(function(pl){return pl&&String(pl.id)===String(X.id);});};
var X=inXI(R)?R:inXI(C)?C:null;
if(!X)return null;
ensureR(X);
var cap=X===C,h=(X.key&&s.h2h[X.key])||{m:0,b:0,r:0,o:0},plan=cap?capPlan(p,X):rivalPlan(p,X);
var show=showKind(p,fx),kind=cap?(X.role==='pace'||X.role==='spin'?'bowler':'batter'):X.kind;
var line=cap?'The '+(X.team||'other')+' captain'+((X.w|0)+(X.l|0)?': you '+(X.w|0)+', {his} side '+(X.l|0):'')
:X.kind==='bowler'?(h.o?'Has had you out '+h.o+(h.o===1?' time':' times')+' in '+h.m+' meetings':'You\'ve taken '+h.r+' off '+h.b+' balls from {him}')
:(h.o?'You\'ve got {him} out '+h.o+(h.o===1?' time':' times'):'{He} has taken '+h.r+' off '+h.b+' of your balls');
line=fill(line,{$who:X});
return{id:X.id,kind:kind,captain:cap,name:X.name,short:X.short,persona:X.persona,stage:show?'showdown':X.stage,heat:X.heat,
h2h:{m:h.m|0,balls:h.b|0,runs:h.r|0,outs:h.o|0},
intro:{title:show?'THE SHOWDOWN':cap?'THE RIVAL CAPTAIN':'THE RIVAL',line:line,quote:rivalText(p,'press',rivalVars(p,X),'intro'),
figs:cap?'RIVAL CAPTAIN · W'+(X.w|0)+' L'+(X.l|0):null},
plan:plan,duel:duelFor(p,X,fx,cap,h),mood:X.mood?X.mood.k:null,last:X.retiring===p.season?'season':null,
showdown:show,scenes:s.settings.rival!=='off'};
}

function fielderOuts(fm,rid,pid){
var n=0;
(fm&&Array.isArray(fm.innings)?fm.innings:[]).forEach(function(inn){
(inn&&Array.isArray(inn.batters)?inn.batters:[]).forEach(function(b){
var id=b&&b.player?b.player.id:b?b.id:null;
if(b&&b.out&&String(id)===rid&&b.out.fielderId!==null&&b.out.fielderId!==undefined&&String(b.out.fielderId)===pid)n++;
});
});
return n;
}






function duelState(fm){
var R=fm&&fm.rival,D=R&&R.duel;
if(!D|| !DUEL[D.id]||fm.playerId===null||fm.playerId===undefined)return null;
var pid=String(fm.playerId),rid=String(R.id),log=Array.isArray(fm.log)?fm.log:[],done= !!fm.result,test=fm.format==='TEST';
var face=D.id==='survive'||D.id==='takedown',team=D.id==='trap'||D.id==='outwit',overs={};
var o={id:D.id,label:D.label,line:D.line,mode:team?'team':face?'bat':'bowl',balls:0,runs:0,outs:0,best:0,n:D.n,rpb:D.rpb,
you:{runs:0,balls:0,out:false,wkts:0,bowled:0},status:'pending',progress:'',done:done,rival:R.short||R.name};
log.forEach(function(e){
if(!e)return;
var s=String(e.s),b=String(e.b);
if(team){
if(s===pid&&e.t!=='wide'){o.you.balls++;if(!e.t||e.t==='noball')o.you.runs+=e.r|0;}
if(e.w&&String(e.out)===pid)o.you.out=true;
if(b===pid&&e.t!=='wide')o.you.bowled++;
if(b===pid&&e.w&&e.w!=='run_out')o.you.wkts++;
return;
}
if(!(face?s===pid&&b===rid:s===rid&&b===pid))return;
if(e.t==='wide')return;
o.balls++;
var r= !e.t||e.t==='noball'?e.r|0:0,ok=(e.i|0)+':'+String(e.ball||'0.0').split('.')[0];
o.runs+=r;
overs[ok]=(overs[ok]||0)+r;
if(overs[ok]>o.best)o.best=overs[ok];
if(e.w&&e.w!=='run_out'&&String(e.out)===(face?pid:rid))o.outs++;
});
if(D.id==='getout'&& !o.outs&&fielderOuts(fm,rid,pid))o.outs=1;
var met=o.balls>0,idle=done?'void':'pending',Y=o.you;
if(D.id==='survive')o.status=o.outs?'lost': !met?idle:done?(o.balls>=6?'won':'void'):'live';
else if(D.id==='takedown')o.status=(test?o.runs:o.best)>=D.n?'won': !met?idle:done?(o.balls>=6?'lost':'void'):'live';
else if(D.id==='getout')o.status=o.outs?'won': !met?idle:done?(o.balls>=6?'lost':'void'):'live';
else if(D.id==='quiet')o.status= !met?idle:done?(o.balls>=6?(o.runs<=Math.round(num(D.rpb,1)*o.balls)?'won':'lost'):'void'):'live';
else if(D.id==='trap')o.status=Y.runs>=D.n?'won':Y.out&& !test?'lost': !Y.balls&& !Y.out?idle:done?'lost':'live';
else o.status=Y.wkts>=D.n?'won': !Y.bowled?idle:done?(Y.bowled>=12?'lost':'void'):'live';
var P={
survive:{live:o.runs+' OFF '+o.balls+' · NOT OUT TO {HIM}',won:'SURVIVED {HIS} SPELL',lost:'{HE} GOT YOU'},
takedown:{live:test?o.runs+' OF '+D.n+' OFF {HIM}':'BEST OVER '+o.best+' OF '+D.n,won:'TAKEN DOWN · '+(test?o.runs+' OFF {HIM}':o.best+' OFF AN OVER'),lost:'NOT TODAY'},
getout:{live:'{HE} HAS '+o.runs+' OFF '+o.balls,won:'GOT {HIM}',lost:'{HE} SURVIVED'},
quiet:{live:o.runs+' OFF '+o.balls,won:'KEPT QUIET · '+o.runs+' OFF '+o.balls,lost:'{HE} GOT AWAY · '+o.runs+' OFF '+o.balls},
trap:{live:Y.runs+' OF '+D.n+' RUNS',won:'TRAP BEATEN · '+Y.runs,lost:'CAUGHT IN IT'},
outwit:{live:Y.wkts+' OF '+D.n+' WICKETS',won:'OUTWITTED · '+Y.wkts+' WICKETS',lost:'NOT TODAY'}
}[D.id];
o.progress=fill(o.status==='pending'||o.status==='void'?D.label:P[o.status]||D.label,{$who:R});
return o;
}

function bigDayOf(fm,id){
var runs=0,wk=0,sid=String(id);
(fm&&Array.isArray(fm.innings)?fm.innings:[]).forEach(function(inn){
(inn&&inn.batters||[]).forEach(function(b){var bid=b&&b.player?b.player.id:b?b.id:null;if(String(bid)===sid)runs=Math.max(runs,b.runs|0);});
(inn&&inn.bowlers||[]).forEach(function(w){var wid=w&&w.player?w.player.id:w?w.id:null;if(String(wid)===sid)wk+=w.wickets|0;});
});
return{runs:runs,wkts:wk,big:runs>=50||wk>=3};
}

function yourDay(ctx){
var rep=ctx.report||{},yb=rep.yourBatting,yw=rep.yourBowling;
var b=yb?(yb.best||yb):null,w=yw?(yw.best||yw):null;
var runs=b?b.runs|0:0,wk=w?w.wkts|0:0;
return{runs:runs,wkts:wk,big:runs>=50||wk>=3,out: !!(yb&& !yb.notOut),
score:runs>=50|| !wk?runs+(yb&&yb.notOut?'*':''):wk+'/'+(w.runs|0)};
}


function playedDropOf(fm,rid){
var r=String(rid),yes=false;
(fm&&Array.isArray(fm.innings)?fm.innings:[]).forEach(function(inn){
var log=inn&&inn.playerField&&Array.isArray(inn.playerField.log)?inn.playerField.log:[];
log.forEach(function(e){if(e&& !e.caught&& !e.auto&&String(e.batterId)===r)yes=true;});
});
return yes;
}

function gotHimIn(fm,rid,pid){
var n=0,r=String(rid),me=String(pid);
(fm&&fm.log||[]).forEach(function(e){if(e&&e.w&&e.w!=='run_out'&&String(e.out)===r&&String(e.b)===me)n++;});
return Math.max(n,n?n:fielderOuts(fm,r,me));
}


function rivalAfter(p,now,ctx,fm){
var s=S(p),events=[],R=s.rival,fx=ctx.fx||{},pid=fm&&fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id;
if(R){
ensureR(R);
var m=now[R.key],you=yourDay(ctx),rep=ctx.report||{},theirs= !!(ctx.opp&&R.team&&ctx.opp.name===R.team);
var vars=rivalVars(p,R,{runs:m?m.r:0,balls:m?m.b:0,score:you.score,team:R.team||(ctx.opp?ctx.opp.name:'')});
var lost=rep.won===false&& !rep.tied&& !rep.drawn&& !rep.nr;

if(R.owe&&(m||theirs)&&you.big&&rep.won){events.push({kind:'revenge',key:1,text:rivalText(p,'revenge',vars)});R.owe=0;}
if(m){
R.meetings=(R.meetings|0)+1;
R.lastSeason=p.season;R.lastMatch=p.stats.matches;R.lvl=fx.level||R.lvl||null;
if(ctx.opp&&ctx.opp.name)R.team=ctx.opp.name;
var heat=8,verdict='D';
if(R.kind==='bowler'){
if(m.o){heat+=12;verdict='L';events.push({kind:'out',words:1,text:rivalText(p,'sledge_out',vars)});}
else if(m.r>=25&&m.r>=m.b*1.35){heat+=10;events.push({kind:'smashed',words:1,text:rivalText(p,'smashed',vars)});}
if(!m.o&&m.b>=6&&m.r>=m.b*1.2)verdict='W';
}else{
if(m.o){heat+=12;verdict='W';events.push({kind:'got_him',words:1,text:rivalText(p,'bat_out',vars)});}
else if(m.r>=25&&m.r>=m.b*1.4){heat+=10;events.push({kind:'hit_you',words:1,text:rivalText(p,'bat_hit',vars)});}
if(!m.o&&m.b>=6&&m.r>=m.b*1.3)verdict='L';
}

var got=fm?gotHimIn(fm,R.id,pid):0;
if(got&& !(R.got|0)){heat+=6;events.push({kind:'first_blood',key:1,text:rivalText(p,'first_blood',vars)});}
R.got=(R.got|0)+got;

var bk='b:'+R.id,bRow=s.h2h[bk],nowB=now[bk];
if(bRow&&nowB){
var aft=bRow.r|0,bef=aft-(nowB.r|0);
if(aft>=100&&Math.floor(aft/100)>Math.floor(bef/100))events.push({kind:'hundred',key:1,n:Math.floor(aft/100)*100,text:rivalText(p,'hundred',rivalVars(p,R,{n:Math.floor(aft/100)*100}))});
}

var dropped=(fm&&fm.log||[]).some(function(e){return e&&e.ch==='d'&&String(e.s)===String(R.id);});
if(dropped){
heat+=5;
var his=fm?bigDayOf(fm,R.id).runs:0;

events.push({kind:'dropped_him',key:1,words:1,seen:playedDropOf(fm,R.id),text:rivalText(p,'dropped_him',rivalVars(p,R,{score:his}))});
}
if(fx.ko)heat+=6;

if(fx.ko==='final'||(R.next&&R.next.key===fx.key)){
var won= !!rep.won;
R.showdown={season:p.season,match:p.stats.matches,won:won,key:fx.key,comp:fx.compId,kind:fx.ko==='final'?'final':'decider'};
R.stage='settled';
events.push({kind:'showdown',key:1,text:rivalText(p,won?'showdown_won':'showdown_lost',vars)});
tl(p,'rival',(won?'Won':'Lost')+' the showdown with '+R.name+(fx.ko==='final'?' in the final':' in the decider'),{rival:R.id});
R.next=null;
}

if(!events.some(function(ev){return ev.kind==='revenge';}))R.owe=(R.kind==='bowler'&&m.o&&you.runs<20)||(lost&&(verdict==='L'||bigDayOf(fm||{},R.id).big))?1:0;
R.mood=null;
R.heat=clamp(R.heat+heat,0,100);
R.peak=Math.max(R.peak|0,R.heat);
if(R.stage!=='settled'&&R.stage!=='showdown')R.stage=stageOf(R.heat);
R.form=(R.form+verdict).slice(-6);
}else if(R.mood&&p.stats.matches-num(R.mood.m,0)>8)R.mood=null;
}
return events;
}


function duelAfter(p,fm,ctx,events){
var s=S(p),st=fm?duelState(fm):null;
if(!st||(st.status!=='won'&&st.status!=='lost'))return st;
var X=fm.rival.captain?s.cap:s.rival;
if(!X||String(X.id)!==String(fm.rival.id))return st;
ensureR(X);
var ok=st.status==='won',hk=DUEL_HEAT[st.id]||[5,5];
var text=duelText(p,st.id+(ok?'_won':'_lost'),rivalVars(p,X,{runs:st.mode==='team'?st.you.runs:st.runs,balls:st.balls,best:st.best,wkts:st.you.wkts}));
X.heat=clamp(X.heat+(ok?hk[0]:hk[1]),0,100);
X.peak=Math.max(X.peak|0,X.heat);
if(!X.captain&&X.stage!=='settled'&&X.stage!=='showdown')X.stage=stageOf(X.heat);
applyFx(p,DUEL_FX[ok?'won':'lost'],1);
X.duels.push({s:p.season,m:p.stats.matches,id:st.id,ok:ok?1:0});
if(X.duels.length>LIM2.duels)X.duels.splice(0,X.duels.length-LIM2.duels);
var fx=ctx.fx||{};
events.push({kind:ok?'duel_won':'duel_lost',duel:st.id,captain: !!X.captain,key:fx.ko||fm.rival.showdown?1:0,words:ok?0:1,text:text});
if(X.captain){
X.events.push({season:p.season,match:p.stats.matches,kind:ok?'duel_won':'duel_lost',text:text});
if(X.events.length>LIM.events)X.events.splice(0,X.events.length-LIM.events);
}
return st;
}


function rivalEnds(p,now,ctx,fm,events){
var s=S(p),R=s.rival;
if(!R)return;
var m=now[R.key],st=worldStatus(R.id),you=yourDay(ctx);
var epic= !!m&&fm&&((bigDayOf(fm,R.id).big&&you.big)||(events.some(function(e){return e.kind==='showdown';})&&(you.big||bigDayOf(fm,R.id).big)));
if(st==='retired')endRival(p,'retired',events);
else if(leftBehind(p,R))endRival(p,'left',events);
else if(epic&&R.heat>=60&&(R.meetings|0)>=6&&p.season>num(R.since,p.season))endRival(p,'respect',events);
else if(m&& /WWWW$/.test(R.form||'')&&(R.meetings|0)>=6)endRival(p,'won',events);
else if(p.season-(R.lastSeason||R.since)>=2)endRival(p,'faded',events);
}


function rivalBorn(p,ctx){
var s=S(p);
if(s.rival||s.settings.rival==='off'||p.season<=num(s.rivalCool,0))return[];
var best=null,bi=0,H=s.h2h;
Object.keys(H).forEach(function(k){
var h=H[k];
if(h.m<2|| !canRivalKind(p.role,h.k)||p.season-h.ls>1)return;
if(s.pastRivals.some(function(x){return x.key===k||(x.kind==='selection'&&String(x.id)===String(h.id));}))return;
if(worldStatus(h.id)==='retired')return;
var I=intensity(h),hot=h.o>=2||(h.r>=35&&h.r>=h.b*1.4)||I>=24;
if(hot&&I>bi){bi=I;best=k;}
});
return best?newRival(p,best,ctx):[];
}



function junior(lv){return lv==='club'||lv==='school';}
function provinceNow(p){var c=p.contracts&&p.contracts.domestic;return c&&contractAt(p,'domestic')&&num(c.from,0)<=p.season?c:null;}


function clubMan(v){return!v||(!/^dom:/.test(String(v.team||''))&& !v.franchise&& !v.squad);}

function leftBehind(p,R){
var c=provinceNow(p);
if(!R|| !c||p.retired)return false;
if(R.lvl==='domestic'&&R.team&&R.team===c.teamName)return'mates';
return(junior(R.lvl)|| !R.lvl)&&clubMan(worldPlayer(R.id))?'left':false;
}

function meets(p,h){
var v=worldPlayer(h.id),c=provinceNow(p),f=p.contracts&&p.contracts.franchise;
if(v&&v.status!=='active')return false;
if(!c)return clubMan(v);
if((v&&v.team===c.team||h.t===c.teamName)&& !(f&&contractAt(p,'franchise')&&h.lv==='franchise'))return false;
return!clubMan(v);
}
function hadBefore(s,key,id){return s.pastRivals.some(function(x){return x.key===key||(x.kind==='selection'&&String(x.id)===String(id));});}
var PICKS=4;


function rivalPicks(p){
var s=S(p),H=s.h2h,out=[],cur=s.rival?String(s.rival.id):null,c=provinceNow(p),W=Wd(),seen={};
var row=function(key,id,kind,n,sh,t,nat,role,h){
var v=worldPlayer(id);
seen[String(id)]=1;
out.push({key:key,id:id,name:n,short:sh,team:t,nation:nat||(v?v.nation:null),role:role||(v?v.role:null),kind:kind,look:v&&v.look?v.look:null,
m:h?h.m|0:0,balls:h?h.b|0:0,runs:h?h.r|0:0,outs:h?h.o|0:0});
};
Object.keys(H).filter(function(k){
var h=H[k];
return h&&h.m>0&&canRivalKind(p.role,h.k)&&p.season-num(h.ls,0)<=1&&String(h.id)!==cur&& !hadBefore(s,k,h.id)&&meets(p,h);
}).sort(function(a,b){return intensity(H[b])-intensity(H[a])||(a<b? -1:1);}).forEach(function(k){
var h=H[k];
if(out.length<PICKS&& !seen[String(h.id)])row(k,h.id,h.k,h.n,h.s,h.t,h.c,h.role,h);
});
if(out.length<PICKS&&c&&W&&typeof W.roster==='function'){
var kind=canRivalKind(p.role,'bowler')?'bowler':'batter',nat=TC.Pro&&TC.Pro._pw?TC.Pro._pw.nationOf(p):null,best=[];
(nat&&nat.provinces||[]).forEach(function(pv){
var ref='dom:'+pv.id,top=null,ids=[];
if(ref===c.team)return;
try{ids=W.roster(ref);}catch(e){ids=[];}
ids.forEach(function(id){
var v=worldPlayer(id),key=(kind==='bowler'?'b:':'t:')+id;
if(!v||v.status!=='active'||v.you||seen[String(id)]||String(id)===cur||hadBefore(s,key,id))return;
if(kind==='bowler'?v.role!=='pace'&&v.role!=='spin':v.role!=='batter')return;
if(!top||num(v.worth,0)>num(top.v.worth,0))top={v:v,key:key};
});
if(top)best.push(top);
});
best.sort(function(a,b){return num(b.v.worth,0)-num(a.v.worth,0)||(a.key<b.key? -1:1);}).slice(0,PICKS-out.length)
.forEach(function(x){row(x.key,x.v.id,kind,x.v.name,x.v.short,x.v.teamName,x.v.nation,x.v.role,null);});
}
return out;
}


function rivalChoice(p){
var s=S(p),R=s.rival,left=R? !!leftBehind(p,R):false;
var out={can:false,why:null,left:left,now:R?{id:R.id,name:R.name,team:R.team||''}:null,picks:[]};
if(p.retired){out.why='You have retired.';return out;}
if(s.settings.rival==='off'){out.why='THE RIVAL is off in Settings, under Stories.';return out;}
if(R&&R.next&&p.cur&&(p.cur.queue||[]).some(function(fx){return fx&&fx.key===R.next.key;})){out.why='You have a showdown with '+R.name+' to play first.';return out;}
if(R&& !left&&s.rvPick===p.season){out.why='You picked this season. You can pick again next season.';return out;}
out.picks=rivalPicks(p);
out.can=out.picks.length>0;
if(!out.can)out.why=p.role==='pace'||p.role==='spin'?'Play a few matches first. The batters you bowl to are listed here.':'Play a few matches first. The bowlers you face are listed here.';
return out;
}

function pickRival(p,key){
var s=S(p),C=rivalChoice(p),x=C.picks.filter(function(r){return r.key===key;})[0];
if(!C.can|| !x)return{error:C.why||'Pick one from the list.'};
if(s.rival)endRival(p,C.left?'left':'changed',null,true);
if(!s.h2h[key]){
s.h2h[key]={id:x.id,k:x.kind,n:x.name,s:x.short||'',c:x.nation||null,t:x.team||'',ref:null,role:x.role||null,st:null,m:0,b:0,r:0,o:0,f4:0,f6:0,
lm:p.stats.matches,ls:p.season,last:null,lv:'domestic'};
}
var ev=newRival(p,key,{fx:{level:s.h2h[key].lv||'domestic'}},true);
s.rvPick=p.season;
if(ev.length)logRivalEvents(p,ev);
return{ok:true,text:ev.length?ev[0].text:'',name:x.name};
}

function newRival(p,key,ctx,picked){
var s=S(p),h=s.h2h[key],rows=ctx.rows||{},r=rows[h.id]||{};
var wv=worldPlayer(h.id);
var age=wv?wv.age:r.age||null,rng=rngFor(p.id+':rival:'+h.id);
var persona=age&&age>=32&&rng()<0.6?'veteran':RIVAL_PERSONA[Math.floor(rng()*3)];
var hit=h.o<2,tRow=s.h2h['t:'+h.id];
var R=s.rival={key:key,id:h.id,kind:h.k,name:h.n,short:h.s,nation:h.c||(wv?wv.nation:null),team:h.t,ref:h.ref,
role:h.role||(wv?wv.role:null),style:h.st||(wv?wv.style:null),look:r.look||(wv?wv.look:null),
persona:persona,heat:25,peak:25,stage:'emerging',since:p.season,sinceMatch:p.stats.matches,meetings:h.m,
lastSeason:p.season,lastMatch:p.stats.matches,why:h.k==='bowler'?(hit?'smash':'out'):(hit?'hit':'got'),
events:[],words:[],duels:[],form:'',got:h.k==='batter'?h.o|0:tRow?tRow.o|0:0,
lvl:ctx.fx?ctx.fx.level||null:null,showdown:null,ended:null};
var vars=rivalVars(p,R);
if(picked)vars.tally=tallyText(p,R);
var text=rivalText(p,picked?(h.m?'picked':'picked_new'):h.k==='bowler'?(hit?'born_hit':'born_out'):(hit?'born_bat_hit':'born_bat_out'),vars);
news(p,'rival',text,'rival');
tl(p,'rival','A rivalry begins: '+R.name+(R.team?' ('+R.team+')':''),{rival:R.id});
if(!picked)pushMoment(p,{kind:'born',who:'nemesis',id:R.id,name:R.name,short:R.short,nation:R.nation,team:R.team,persona:persona,
line:text,h2h:{m:h.m,balls:h.b,runs:h.r,outs:h.o},rk:h.k});
return[{kind:'born',key:1,text:text,isNew:true}];
}

function streakText(R){
var f=String(R&&R.form||'').slice(-4);
return f?f.split('').join('-'):'';
}

function tallyText(p,R){
var h=S(p).h2h[R.key]||{};


var D=' · ',m=h.m|0,r=h.r|0;
return pron(m+(m===1?' meeting':' meetings')+D+(R.kind==='bowler'?'{he} got you '+(h.o|0)+(h.o===1?' time':' times')+D+r+(r===1?' run':' runs')+' off {him}'
:'you got {him} '+(h.o|0)+(h.o===1?' time':' times')+D+'{he} took '+r+' off you'),{$who:R});
}

function keyMoments(R,n){
return(R&&Array.isArray(R.events)?R.events:[]).filter(function(e){return e&&e.key;}).slice(-(n||6))
.map(function(e){return{s:e.season,m:e.match,k:e.kind,t:e.text};});
}
function endRival(p,why,events,quiet){
var s=S(p),R=s.rival;
if(!R)return;
ensureR(R);
var h=s.h2h[R.key];

var owned=(why==='retired'||why==='you'||why==='farewell')&&ownsYou(p,R);
var vars=rivalVars(p,R,{tally:tallyText(p,R),streak:streakText(R),team:R.team||''});
var mates=why==='left'&&leftBehind(p,R)==='mates',dc=provinceNow(p);
vars.mine=dc?dc.teamName:'';
var key=why==='left'?(mates?'mates':'left'):why==='changed'?'changed':why==='retired'?'respect_him':why==='you'?'respect_you':why==='respect'?'respect_hand':why==='farewell'?'tribute'
:why==='won'?'won':why==='dropped'?'dropped_out':'faded';
var text=rivalText(p,key,vars),press=why==='respect'||why==='farewell'?rivalText(p,'respect_press',vars):null;
if(owned){
text=fill('{rival} had the better of you to the end: '+tallyText(p,R)+'. That one is {hers}.',vars);
if(why!=='you')why='lost';
}
R.ended={season:p.season,match:p.stats.matches,why:why,text:text};
if(press)R.ended.press=press;
R.stage=why==='faded'||why==='left'||why==='changed'?'faded':why==='won'||why==='dropped'?'won':why==='lost'?'lost':'respect';
if(owned)R.ended.lost=1;
R.events.push({season:p.season,match:p.stats.matches,kind:'end',key:1,text:text});
s.pastRivals.push({key:R.key,id:R.id,name:R.name,short:R.short,nation:R.nation,team:R.team,kind:R.kind,since:R.since,
ended:R.ended,h2h:h?{m:h.m,balls:h.b,runs:h.r,outs:h.o}:null,showdown:R.showdown,persona:R.persona,look:R.look,
meetings:R.meetings|0,peak:Math.max(R.peak|0,R.heat|0),mom:keyMoments(R,4),
duels:[R.duels.filter(function(d){return d.ok;}).length,R.duels.filter(function(d){return!d.ok;}).length]});
if(s.pastRivals.length>8)s.pastRivals.shift();
if(why!=='you')news(p,'rival',text,'rival_end');
if(press)news(p,'press',press,'rival_respect');
var tlText={retired:R.name+' retired: the rivalry ends in respect',respect:'Respect: the rivalry with '+R.name+' ends in a handshake',
farewell:pron(R.name+' played {his} last: the rivalry ends',{$who:R}),won:'You won the rivalry with '+R.name,dropped:R.name+' dropped: the rivalry is yours',
lost:'Lost the rivalry with '+R.name,left:'The rivalry with '+R.name+' ends: you no longer meet'}[why];
if(tlText)tl(p,'rival',tlText,{rival:R.id});

if(events)events.push({kind:why==='retired'?'respect':why==='respect'?'handshake':why,key:1,text:text});
if(why!=='faded'&&why!=='you'&& !quiet){
pushMoment(p,{kind:why==='lost'?'lost':why==='retired'||why==='farewell'?'tribute':why==='dropped'?'won':why,who:'nemesis',id:R.id,name:R.name,short:R.short,
nation:R.nation,team:R.team,persona:R.persona,line:text,sub:press||null,tally:tallyText(p,R),rk:R.kind});
}
s.rival=null;
s.rivalCool=why==='left'||why==='changed'?0:p.season+1;
}


function rivalFarewellSet(p,events){
var s=S(p),R=s.rival;
if(!R||R.annS===p.season||R.retiring)return;
R.annS=p.season;
var v=worldPlayer(R.id);
if(!v||v.status!=='active'|| !(v.age>=35))return;
var chance=v.age>=37?70:v.age>=36?45:25;
if(hash(p.id+':last:'+R.id+':'+p.season)%100>=chance)return;
R.retiring=p.season;
var W=Wd();
try{if(W&&typeof W.retireAfter==='function')W.retireAfter(R.id,p.season);}catch(e){}
var text=rivalText(p,'farewell_set',rivalVars(p,R));
news(p,'rival',text,'rival_farewell');
events.push({kind:'farewell_set',key:1,text:text});
}
function rival(p){
var s=S(p),R=s.rival;
if(!R)return null;
ensureR(R);
var out=clone(R),h=s.h2h[R.key];
out.h2h=h?{m:h.m,balls:h.b,runs:h.r,outs:h.o,fours:h.f4,sixes:h.f6,sr:h.b?round1(h.r*100/h.b):null}:null;
out.plan=rivalPlan(p,R);

function nw(n,one,many){return n+' '+(n===1?one:many);}
out.line=R.kind==='bowler'?(out.h2h?nw(out.h2h.outs,'WICKET','WICKETS')+' · '+nw(out.h2h.runs,'RUN','RUNS')+' OFF '+nw(out.h2h.balls,'BALL','BALLS'):'')
:(out.h2h?pron('YOU GOT {HIM} '+(out.h2h.outs===1?'ONCE':out.h2h.outs+' TIMES')+' · {HE} TOOK '+out.h2h.runs+' OFF '+out.h2h.balls,{$who:R}):'');
out.quote=rivalText(p,'press',rivalVars(p,R),'quote');
out.duelRec={won:R.duels.filter(function(d){return d.ok;}).length,lost:R.duels.filter(function(d){return!d.ok;}).length};
out.moments=R.events.filter(function(e){return e&&e.key;}).map(function(e){return{s:e.season,m:e.match,kind:e.kind,text:e.text,card:e.match>0?'m'+e.match:null};});
return out;
}
function pastRivals(p){return clone(S(p).pastRivals);}

var SECTORS=[
{id:'longoff',label:'LONG OFF',a:22.5,deep:'longOff'},{id:'cover',label:'COVER',a:67.5,deep:'deepCover'},
{id:'point',label:'POINT',a:112.5,deep:'deepPoint'},{id:'thirdman',label:'THIRD MAN',a:157.5,deep:'thirdMan'},
{id:'fineleg',label:'FINE LEG',a: -157.5,deep:'fineLeg'},{id:'square',label:'SQUARE LEG',a: -112.5,deep:'deepSquareLeg'},
{id:'midwicket',label:'MIDWICKET',a: -67.5,deep:'deepMidwicket'},{id:'longon',label:'LONG ON',a: -22.5,deep:'longOn'}
];
function sectorOf(angle){
var a=((num(angle,0)+180)%360+360)%360-180,best=0,bd=999;
SECTORS.forEach(function(sx,i){var d=Math.abs(a-sx.a);if(d>180)d=360-d;if(d<bd){bd=d;best=i;}});
return best;
}



function sameKind(a,b){
var bat=function(r){return r==='batter'|| /^allrounder/.test(r);},pace=function(r){return r==='pace'||r==='allrounder_pace';};
if(a==='batter')return bat(b);
if(a==='pace')return pace(b);
if(a==='spin')return b==='spin'||b==='allrounder_spin';
return/^allrounder/.test(String(b))||(a==='allrounder_pace'?b==='pace':b==='spin')||b==='batter';
}


function raceFig(st,bowl){
if(!st|| !st.m)return null;
if(bowl)return{v:(st.wkts|0)/Math.max(1,st.m|0)*20+Math.max(0,9-num(st.econ,9))*2,text:(st.wkts|0)+((st.wkts|0)===1?' WKT':' WKTS')+(st.bAvg?' AT '+st.bAvg.toFixed(1):'')};
var inns=Math.max(1,st.inns|0);
return{v:(st.runs|0)/inns*0.7+num(st.avg,0)*0.3+(st.hundreds|0)*4+(st.fifties|0)*1.5,text:(st.runs|0)+((st.runs|0)===1?' RUN':' RUNS')+(st.avg?' AT '+st.avg.toFixed(1):'')};
}
function formWord(f){f=num(f,50);return f>=75?'PEAK':f>=60?'HOT':f>=40?'STEADY':f>=25?'COLD':'SLUMP';}


function raceOf(p,X){
var W=Wd(),v=worldPlayer(X.id);
if(!W|| !v)return null;
var me=null,him=null,bowl=p.role==='pace'||p.role==='spin';
try{if(typeof W.seasonStats==='function'){me=raceFig(W.seasonStats(p.id),bowl);him=raceFig(W.seasonStats(X.id),bowl);}}catch(e){me=him=null;}
var fl=clamp((num(p.form,50)-num(v.form,50))/50,-1,1);
var sl=me&&him?(me.v-him.v)/Math.max(10,me.v,him.v):me?0.3:him? -0.3:0;

return{lead:round2(clamp(fl*0.5+sl*0.5,-1,1)),you:formWord(p.form)+' FORM'+(me?'\u00A0· '+me.text:''),
him:formWord(v.form)+' FORM'+(him?'\u00A0· '+him.text:'')};
}



function callupNow(p){
var now=num(p.stats&&p.stats.matches,0);
return Array.isArray(p.callups)&&p.callups.some(function(c){return c&&c.m===now;});
}

function selAfter(p,ctx,events){
var s=S(p),X=s.sel;
if(!Wd()||p.retired)return;
if(X){
var race=raceOf(p,X);
if(!race)return;
var was=num(X.lead,0);
X.lead=race.lead;X.you=race.you;X.him=race.him;X.at=p.stats.matches;
var flip=(was>=0.1&&race.lead<= -0.1)||(was<= -0.1&&race.lead>=0.1);
if(flip&&p.stats.matches-num(X.flipAt,-9)>=3){
X.flipAt=p.stats.matches;
var text=rivalText(p,race.lead>0?'sel_lead':'sel_trail',{rival:X.name,$rival:X,you:race.you,rivalFig:race.him});
X.events.push({season:p.season,match:p.stats.matches,kind:race.lead>0?'sel_lead':'sel_trail',text:text});
if(X.events.length>LIM2.sel)X.events.splice(0,X.events.length-LIM2.sel);
news(p,'rival',text,'sel');
events.push({kind:race.lead>0?'sel_lead':'sel_trail',sel:1,text:text});
}
return;
}

var I=p.intl||{},nx=p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null;
if(s.settings.rival==='off'||I.status!=='squad'|| !nx||nx.level!=='international'||p.season<=num(s.selCool,0))return;
if(callupNow(p))return;
var rep=null;
try{rep=Pro()&&typeof Pro().replacementFor==='function'?Pro().replacementFor(p):null;}catch(e){rep=null;}
if(!rep||rep.id===undefined|| !sameKind(p.role,rep.role))return;
if(s.pastRivals.some(function(x){return x.kind==='selection'&&String(x.id)===String(rep.id);}))return;
var v=worldPlayer(rep.id);
if(!v||v.status!=='active')return;
var nat=PD().nation(p.nation);
X=s.sel={id:rep.id,name:v.name||rep.name,short:v.short||rep.short,role:rep.role,nation:p.nation,team:nat?nat.name:'',
since:p.season,sinceMatch:p.stats.matches,lead:0,you:'',him:'',events:[],ended:null};
var r0=raceOf(p,X);
if(r0){X.lead=r0.lead;X.you=r0.you;X.him=r0.him;}
var bt=rivalText(p,'sel_born',{rival:X.name});
X.events.push({season:p.season,match:p.stats.matches,kind:'sel_born',text:bt});
news(p,'rival',bt,'sel');
tl(p,'rival','A selection rival: '+X.name+', after the same place',{rival:X.id});
pushMoment(p,{kind:'sel',who:'selection',id:X.id,name:X.name,short:X.short,nation:p.nation,team:X.team,line:bt,you:X.you,him:X.him});
events.push({kind:'sel_born',sel:1,text:bt});
}
function endSel(p,why){
var s=S(p),X=s.sel;
if(!X)return;
var text=rivalText(p,why==='won'?'sel_won':why==='lost'?'sel_lost':'faded',{rival:X.name});
X.ended={season:p.season,why:why,text:text};
s.pastRivals.push({key:'sel:'+X.id,id:X.id,name:X.name,short:X.short,nation:X.nation,team:X.team,kind:'selection',since:X.since,ended:X.ended,
h2h:null,showdown:null,persona:null,look:null,meetings:0,peak:Math.round(Math.abs(num(X.lead,0))*60)+30,
mom:X.events.slice(-4).map(function(e){return{s:e.season,m:e.match,k:e.kind,t:e.text};}),race:{you:X.you,him:X.him}});
if(s.pastRivals.length>8)s.pastRivals.shift();
news(p,'rival',text,'sel_end');
if(why==='won'){
tl(p,'rival','Won the race for the place: '+X.name+' left out',{rival:X.id});
pushMoment(p,{kind:'won',who:'selection',id:X.id,name:X.name,short:X.short,nation:X.nation,team:X.team,line:text});
}
s.sel=null;
s.selCool=p.season+1;
}


function capAfter(p,fm,ctx,events){
var s=S(p),fx=ctx.fx||{};
if(fx.level!=='franchise'|| !fm|| !fm.teams)return;
var pid=String(fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id);
var mine=['A','B'].filter(function(k){return fm.teams[k]&&(fm.teams[k].players||[]).some(function(pl){return pl&&String(pl.id)===pid;});})[0];
if(!mine)return;
var T=fm.teams[mine==='A'?'B':'A'],capRow=null;
(T.players||[]).forEach(function(pl){if(pl&&pl.captain)capRow=pl;});
if(!capRow)return;
var rep=ctx.report||{},won= !!rep.won,lost=rep.won===false&& !rep.tied&& !rep.drawn&& !rep.nr,C=s.cap;
if(C&&String(C.id)===String(capRow.id)){
ensureR(C);
C.met=(C.met|0)+1;C.lastSeason=p.season;C.team=T.name||C.team;
if(won)C.w=(C.w|0)+1;
if(lost)C.l=(C.l|0)+1;
C.form=(C.form+(won?'W':lost?'L':'D')).slice(-6);
C.heat=clamp(C.heat+(won||lost?7:3),0,100);
C.peak=Math.max(C.peak|0,C.heat);
C.mood=null;
if(won||lost){
var t=rivalText(p,won?'cap_won':'cap_lost',{rival:C.name,team:C.team});
C.events.push({season:p.season,match:p.stats.matches,kind:won?'cap_won':'cap_lost',text:t});
if(C.events.length>LIM.events)C.events.splice(0,C.events.length-LIM.events);
events.push({kind:won?'cap_won':'cap_lost',captain:1,text:t});
}
if(/WWW$/.test(C.form)&&(C.met|0)>=5)endCap(p,'won',events);
return;
}

var id=String(capRow.id),tal=s.caps[id]||(s.caps[id]=[0,0,0,'','',p.season]);
tal[0]++;if(won)tal[1]++;if(lost)tal[2]++;
tal[3]=String(capRow.name||'');tal[4]=String(T.name||'');tal[5]=p.season;
var keys=Object.keys(s.caps);
if(keys.length>LIM2.caps){
keys.sort(function(a,b){return s.caps[a][5]-s.caps[b][5]||s.caps[a][0]-s.caps[b][0];});
keys.slice(0,keys.length-LIM2.caps).forEach(function(k){if(k!==id)delete s.caps[k];});
}
if(!C&&s.settings.rival!=='off'&&p.season>num(s.capCool,0)&&tal[0]>=3&&tal[2]>=2&& !callupNow(p)&&
!s.pastRivals.some(function(x){return x.kind==='captain'&&String(x.id)===id;})&& !(s.rival&&String(s.rival.id)===id)){
var wv=worldPlayer(capRow.id),rng=rngFor(p.id+':cap:'+id);
var age=wv?wv.age:capRow.age||null;
C=s.cap={id:capRow.id,captain:true,name:capRow.name,short:capRow.short,team:T.name,ref:T.ref||null,role:capRow.role,style:capRow.style||null,
nation:capRow.nation||(wv?wv.nation:null),
persona:age&&age>=32&&rng()<0.6?'veteran':RIVAL_PERSONA[Math.floor(rng()*3)],
heat:30,peak:30,stage:'emerging',since:p.season,sinceMatch:p.stats.matches,met:tal[0],w:tal[1],l:tal[2],
lastSeason:p.season,events:[],words:[],duels:[],form:'',ended:null};
var bt=rivalText(p,'cap_born',{rival:C.name,team:C.team});
C.events.push({season:p.season,match:p.stats.matches,kind:'cap_born',key:1,text:bt});
news(p,'rival',bt,'cap');
tl(p,'rival','A rival captain: '+C.name+' ('+C.team+')',{rival:C.id});
pushMoment(p,{kind:'cap',who:'captain',id:C.id,name:C.name,short:C.short,nation:C.nation,team:C.team,persona:C.persona,line:bt});
events.push({kind:'cap_born',captain:1,text:bt});
}
}
function endCap(p,why,events){
var s=S(p),C=s.cap;
if(!C)return;
var text=why==='won'?rivalText(p,'cap_end',{rival:C.name,streak:streakText(C)}):rivalText(p,'faded',{rival:C.name});
C.ended={season:p.season,why:why,text:text};
s.pastRivals.push({key:'cap:'+C.id,id:C.id,name:C.name,short:C.short,nation:C.nation,team:C.team,kind:'captain',since:C.since,ended:C.ended,
h2h:null,showdown:null,persona:C.persona,look:null,meetings:C.met|0,peak:Math.max(C.peak|0,C.heat|0),
mom:(C.events||[]).slice(-4).map(function(e){return{s:e.season,m:e.match,k:e.kind,t:e.text};}),rec:[C.w|0,C.l|0]});
if(s.pastRivals.length>8)s.pastRivals.shift();
news(p,'rival',text,'cap_end');
if(events)events.push({kind:why==='won'?'cap_end':'faded',captain:1,text:text});
if(why==='won'){
tl(p,'rival','Won the captains\' rivalry with '+C.name,{rival:C.id});
pushMoment(p,{kind:'won',who:'captain',id:C.id,name:C.name,short:C.short,nation:C.nation,team:C.team,line:text});
}
s.cap=null;
s.capCool=p.season+1;
}


function bogeyOf(b){return!!b&&b[0]>=4&&b[1]===0;}
function seedBogey(p){
var B={};
(p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[]).forEach(function(e){
if(!e|| !e.opp)return;
var b=B[e.opp]||(B[e.opp]=[0,0,0,0,e.oppShort||'',0]);
b[0]++;
if(e.won)b[1]++;else if(e.tied||e.drawn)b[3]++;else b[2]++;
b[5]=e.n|0;
});
return B;
}


function ownSide(p,name,short){
var c=p&&p.contracts||{},n=String(name||'').toUpperCase(),sh=String(short||'').toUpperCase(),hit=false;
['club','domestic','franchise'].forEach(function(k){
var x=c[k];
[x,x&&x.was].forEach(function(y){if(y&&y.teamName&&String(y.teamName).toUpperCase()===n)hit=true;});
});
if(!hit&&sh)(p&&Array.isArray(p.history)?p.history:[]).forEach(function(h){if(h&&Array.isArray(h.teams)&&h.teams.some(function(t){return String(t).toUpperCase()===sh;}))hit=true;});
return hit;
}
function bogeyAfter(p,ctx,events){
var s=S(p),rep=ctx.report||{},opp=ctx.opp?String(ctx.opp.name||''):'';
if(!opp)return;
if(ownSide(p,opp,ctx.opp.short)){delete s.bogey[opp];return;}
var B=s.bogey,b=B[opp]||(B[opp]=[0,0,0,0,ctx.opp.short||'',0]),was=bogeyOf(b);
var won= !!rep.won,lost=rep.won===false&& !rep.tied&& !rep.drawn&& !rep.nr;
b[0]++;if(won)b[1]++;else if(lost)b[2]++;else b[3]++;
b[4]=ctx.opp.short||b[4];b[5]=p.stats.matches;
var v={opp:opp,n:b[0],nth:ordinal(b[0]),rival:opp};
if(was&&won){
var text=rivalText(p,'bogey_broken',v);
s.broken.push({name:opp,short:b[4],n:b[0],s:p.season,m:p.stats.matches});
if(s.broken.length>LIM2.broken)s.broken.shift();
news(p,'rival',text,'bogey');
tl(p,'rival','The bogey broken: a first win over '+opp+' at the '+ordinal(b[0])+' attempt');
pushMoment(p,{kind:'bogey',who:'bogey',name:opp,short:b[4],line:text,n:b[0]});
events.push({kind:'bogey_broken',key:1,bogey:opp,text:text});
}else if(!was&&bogeyOf(b)){
var t2=rivalText(p,'bogey_set',v);
news(p,'rival',t2,'bogey');
events.push({kind:'bogey_set',bogey:opp,text:t2});
}else if(was&&lost)events.push({kind:'bogey',bogey:opp,text:rivalText(p,'bogey_again',v)});
var keys=Object.keys(B);
if(keys.length>LIM2.bogey){
keys.sort(function(a,c){return(bogeyOf(B[a])?1:0)-(bogeyOf(B[c])?1:0)||B[a][5]-B[c][5];});
keys.slice(0,keys.length-LIM2.bogey).forEach(function(k){if(k!==opp)delete B[k];});
}
}

function bogeys(p){
var B=S(p).bogey,out=[];
Object.keys(B).forEach(function(k){var b=B[k];if(bogeyOf(b)&& !ownSide(p,k,b[4]))out.push({name:k,short:b[4]||'',n:b[0],d:b[3]});});
return out.sort(function(a,b){return b.n-a.n;});
}

function bogeyFor(p,name){
var b=name?S(p).bogey[String(name)]:null;
return b?{n:b[0],w:b[1],l:b[2],d:b[3],bogey:bogeyOf(b)}:null;
}


function showdownNext(p,ctx,events){
var s=S(p),R=s.rival,ev=ctx.next,fx0=p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null;
if(!R|| !ev|| !fx0||ev.key!==fx0.key|| !ev.matchConfig|| !ev.matchConfig.rival||String(ev.matchConfig.rival.id)!==String(R.id))return;
var kind=showKind(p,fx0);
if(!kind||(R.next&&R.next.key===fx0.key))return;
var comp=ev.competition?String(ev.competition.name||''):'',opp=ev.opponent?String(ev.opponent.name||''):'';
var stage=kind==='final'?(comp?comp.replace(/\s+final$/i,'')+' final':'final'):'decider';
R.next={key:fx0.key,kind:kind,s:p.season,opp:opp,comp:comp,stage:stage};
var text=rivalText(p,'showdown_set',rivalVars(p,R,{stage:stage,opp:opp}));
news(p,'rival',text,'showdown');
pushMoment(p,{kind:'showdown',who:'nemesis',id:R.id,name:R.name,short:R.short,nation:R.nation,team:R.team,persona:R.persona,
line:text,stage:stage,opp:opp,quote:rivalText(p,'press',rivalVars(p,R),'showdown')});
events.push({kind:'showdown_set',key:1,stage:stage,text:text});
}


function rivalsSeasonEnd(p){
var s=S(p),R=s.rival;
if(R){
ensureR(R);
var v=worldPlayer(R.id),I=p.intl||{};
if(R.retiring===p.season)endRival(p,'farewell',null);
else if(v&&v.status==='active'&&R.lastSeason===p.season&&R.meetings>=4&&
((R.lvl==='international'&& !v.squad&&I.status==='squad')||(R.lvl==='franchise'&& !v.franchise&&contractAt(p,'franchise'))))endRival(p,'dropped',null);
}
var X=s.sel;
if(X){
var w=worldPlayer(X.id),J=p.intl||{};
if(!w||w.status==='retired')endSel(p,'won');
else if(J.status==='squad'&& !w.squad)endSel(p,'won');
else if(J.status==='dropped'&&w.squad)endSel(p,'lost');
else if(p.season-num(X.since,p.season)>=2)endSel(p,'faded');
}
var C=s.cap;
if(C&&p.season-num(C.lastSeason,C.since)>=1&& !contractAt(p,'franchise'))endCap(p,'faded',null);
rv3Check(p,[],true);
}








var RV3={every:6,top:20,near:3,lim:8,ev:10,hist:8,gone:10};
var RK_FMTS=['T20I','ODI','Test'];
var RV3_KIND={c:'contender',t:'throne'};
function rkOrd(n){n=n|0;var t=n%100,u=n%10;return n+(t>=11&&t<=13?'TH':u===1?'ST':u===2?'ND':u===3?'RD':'TH');}
function rkKind(role){return role==='pace'||role==='spin'?'bowl': /^allrounder/.test(String(role||''))?'allround':'bat';}
function rv3Of(s){
var x=s.rv3;
if(!isObj(x))x=s.rv3={c:null,t:null,past:[],spark:null,tf:{}};
if(!Array.isArray(x.past))x.past=[];
if(!isObj(x.tf))x.tf={};
['c','t'].forEach(function(k){if(x[k]!==null&&(!isObj(x[k])||x[k].id===undefined))x[k]=null;});
return x;
}

function rkNow(p){
var W=Wd();
if(!W||typeof W.rankings!=='function')return[];
var kind=rkKind(p.role),out=[];
RK_FMTS.forEach(function(f){
var rows=[];
try{rows=W.rankings(f,kind,30)||[];}catch(e){rows=[];}
var me=null;
rows.forEach(function(r){if(r&&r.you)me=r;});
out.push({fmt:f,kind:kind,rows:rows,me:me});
});
return out;
}
function rowOf(rows,id){for(var i=0;i<rows.length;i++)if(rows[i]&&String(rows[i].id)===String(id))return rows[i];return null;}
function rv3Event(p,Y,text,key){
Y.ev.push([p.season,p.stats.matches,text]);
if(Y.ev.length>RV3.ev)Y.ev.splice(0,Y.ev.length-RV3.ev);
news(p,'rival',text,'rival3');
if(key)tl(p,'rival',text,{rival:Y.id});
}
function rv3New(p,k,row,fmt,kind,events){
var v=worldPlayer(row.id),X=rv3Of(S(p));
var Y=X[k]={id:row.id,k:k,name:row.name,short:row.short,nation:row.nation||(v?v.nation:null),role:v?v.role:null,
age:v?v.age:null,fmt:fmt,rk:kind,since:p.season,sinceMatch:p.stats.matches,mine:0,his:row.rank,
best:0,ahead:0,gone:0,lostS:0,hist:[],ev:[],ended:null};
var FW=fmt==='Test'?'Test':fmt;
var text=k==='t'
?row.name+' is the No. 1 '+(kind==='bowl'?'bowler':kind==='allround'?'all-rounder':'batter')+' in '+FW+' cricket. You have just broken into the top '+RV3.top+'. The throne is '+pron('{his}',{$who:Y})+' to lose.'
:row.name+(Y.age?', '+Y.age+',':'')+' is '+rkOrd(row.rank).toLowerCase()+' in the '+FW+' rankings, right on your heels. A contender.';
rv3Event(p,Y,text,true);
pushMoment(p,{kind:k==='t'?'throne':'contender',who:RV3_KIND[k],id:Y.id,name:Y.name,short:Y.short,nation:Y.nation,line:text,
you:null,him:rkOrd(row.rank)+' IN '+FW.toUpperCase()});
if(events)events.push({kind:k==='t'?'throne':'contender',key:1,text:text,isNew:true});
return Y;
}
function rv3End(p,k,why,events){
var X=rv3Of(S(p)),Y=X[k];
if(!Y)return;
var FW=Y.fmt==='Test'?'Test':Y.fmt,text;
if(k==='t')text=why==='won'?'You are the No. 1 in '+FW+' cricket. '+Y.name+' had it; now you do.'
:why==='lost'?pron(Y.name+' retired still ranked above you in '+FW+' cricket. {He} kept the throne to the end.',{$who:Y})
:why==='retired'?pron(Y.name+' has retired. You had already passed {him}.',{$who:Y})
:pron(Y.name+' has slipped out of the top ten. The throne is someone else\'s now.',{$who:Y});
else text=why==='won'?pron(Y.name+' has fallen away in the '+FW+' rankings. The contender is beaten.',{$who:Y})
:why==='lost'?pron(Y.name+' is the No. 1 in '+FW+' cricket for a second season running, ahead of you. {He} won the race.',{$who:Y})
:why==='retired'?pron(Y.name+' has retired. The race is over.',{$who:Y})
:pron('You and '+Y.name+' are no longer near each other in the rankings. The race has faded.',{$who:Y});
Y.ended={season:p.season,match:p.stats.matches,why:why,text:text};
rv3Event(p,Y,text,why!=='faded');
X.past.push({id:Y.id,k:k,kind:RV3_KIND[k],name:Y.name,short:Y.short,nation:Y.nation,fmt:Y.fmt,since:Y.since,ended:Y.ended,best:Y.best,hist:Y.hist.slice(-4)});
if(X.past.length>RV3.lim)X.past.shift();
if(why==='won'||why==='lost'){
pushMoment(p,{kind:why==='won'?(k==='t'?'crown':'won'):'lost',who:RV3_KIND[k],id:Y.id,name:Y.name,short:Y.short,nation:Y.nation,line:text});
}
if(events)events.push({kind:k==='t'?'throne_'+why:'contender_'+why,key:why==='faded'?0:1,text:text});
X[k]=null;
}


function rv3Check(p,events,seasonEnd){
var s=S(p),X=rv3Of(s);
if(s.settings.rival==='off'||p.retired)return events;
var R=rkNow(p);
if(!R.length)return events;
var byF={};
R.forEach(function(r){byF[r.fmt]=r;});

['t','c'].forEach(function(k){
var Y=X[k];
if(!Y)return;
var r=byF[Y.fmt],me=r?r.me:null,him=r?rowOf(r.rows,Y.id):null,st=worldStatus(Y.id);
Y.mine=me?me.rank:0;Y.his=him?him.rank:0;
if(me&&(!Y.best||me.rank<Y.best))Y.best=me.rank;
if(seasonEnd){Y.hist.push([p.season,Y.mine,Y.his]);if(Y.hist.length>RV3.hist)Y.hist.shift();}
if(k==='t'){
if(me&&me.rank===1)rv3End(p,'t','won',events);
else if(st==='retired')rv3End(p,'t',Y.mine&&Y.his&&Y.mine<Y.his?'retired': !Y.mine||(Y.his&&Y.his<Y.mine)|| !Y.his?'lost':'retired',events);
else if(!him||him.rank>RV3.gone){Y.gone++;if(Y.gone>=2)rv3End(p,'t','faded',events);}
else Y.gone=0;
return;
}
if(st==='retired'){rv3End(p,'c','retired',events);return;}
var ahead= !!(him&&(!me||him.rank<me.rank));
Y.ahead=ahead?Y.ahead+1:0;
if(seasonEnd)Y.lostS=ahead&&him.rank===1?Y.lostS+1:0;
var away= !him||him.rank>RV3.gone||(me&&him.rank-me.rank>RV3.gone);
Y.gone=away?Y.gone+1:0;
if(Y.lostS>=2)rv3End(p,'c','lost',events);
else if(Y.gone>=2)rv3End(p,'c',me?'won':'faded',events);
});

var best=null;
R.forEach(function(r){if(r.me&&(!best||r.me.rank<best.me.rank))best=r;});
if(!best||best.me.rank>RV3.top){X.spark=null;return events;}
var taken=function(id){
var sid=String(id);
return(X.c&&String(X.c.id)===sid)||(X.t&&String(X.t.id)===sid)||(s.rival&&String(s.rival.id)===sid)||
X.past.some(function(q){return String(q.id)===sid;});
};

if(!X.t&& !X.tf[best.fmt]&&best.me.rank>1){
var top=best.rows[0];
if(top&& !top.you&& !taken(top.id)){X.tf[best.fmt]=p.season;rv3New(p,'t',top,best.fmt,best.kind,events);}
}

if(!X.c){
var sp=X.spark,cand=null,myR=best.me.rank;
best.rows.forEach(function(r){
if(!r||r.you||cand||taken(r.id)||Math.abs(r.rank-myR)>RV3.near)return;
if(sp&&String(sp.id)===String(r.id)&&sp.fmt===best.fmt)cand=r;
});
if(cand){X.spark=null;rv3New(p,'c',cand,best.fmt,best.kind,events);}
else{
var near=null;
best.rows.forEach(function(r){if(r&& !r.you&& !taken(r.id)&&Math.abs(r.rank-myR)<=RV3.near&&(!near||Math.abs(r.rank-myR)<Math.abs(near.rank-myR)))near=r;});
X.spark=near?{id:near.id,fmt:best.fmt,at:p.stats.matches}:null;
}
}
return events;
}


function board(p){
var s=S(p),X=rv3Of(s);
var view=function(Y){
if(!Y)return null;
return{id:Y.id,kind:RV3_KIND[Y.k],name:Y.name,short:Y.short,nation:Y.nation,age:Y.age,look:lookOf(Y),fmt:Y.fmt,rk:Y.rk,
since:Y.since,mine:Y.mine|0,his:Y.his|0,best:Y.best|0,hist:clone(Y.hist),events:Y.ev.map(function(e){return{season:e[0],match:e[1],text:e[2]};}).reverse()};
};
return{c:view(X.c),t:view(X.t),past:clone(X.past).reverse(),live:(s.rival?1:0)+(X.c?1:0)+(X.t?1:0)};
}


var RV3_OWN={outs:3,avg:25};
function ownsYou(p,R){
var h=R?S(p).h2h[R.key]:null;
return!!(R&&R.kind==='bowler'&&h&&(h.o|0)>=RV3_OWN.outs&&(h.r|0)/Math.max(1,h.o|0)<RV3_OWN.avg);
}



function zoneAfter(p,fm,rows){
var Mi=TC.Mind,pid=fm&&fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id;
if(!Mi||typeof Mi.zoneAdd!=='function'|| !fm|| !Array.isArray(fm.log))return;
var balls=[];
fm.log.forEach(function(e){
if(!e||String(e.s)!==String(pid)||e.t==='wide')return;
var bw=rows&&e.b!==null&&e.b!==undefined?rows[e.b]:null,role=bw?String(bw.role||''):'';
balls.push({len:typeof e.ln==='number'?e.ln: -1,runs:num(e.r,0),out: !!e.w&&String(e.out)===String(pid),
angle:typeof e.a==='number'?e.a:null,type: /spin/.test(role)|| /spin/.test(String(bw&&bw.style||''))?'spin':'pace'});
});
if(!balls.length)return;
S(p).zone=Mi.zoneAdd(S(p).zone,balls);
}


function scoutFor(p){
var Mi=TC.Mind,z=S(p).zone;
if(!Mi||typeof Mi.dossier!=='function'|| !z)return null;
var d=Mi.dossier(z);
return d&&d.k>0?d:null;
}
function contractAt(p,slot){var c=p.contracts&&p.contracts[slot];return!!(c&&num(c.until,99)>=p.season);}


function rivals(p){
var s=S(p),X=s.sel,C=s.cap;
return{
nemesis:rival(p),
sel:X?{id:X.id,name:X.name,short:X.short,role:X.role,team:X.team,look:lookOf(X),nation:X.nation,since:X.since,
lead:num(X.lead,0),you:X.you||'',him:X.him||'',events:clone(X.events||[]).reverse()}:null,
cap:C?{id:C.id,name:C.name,short:C.short,team:C.team,look:lookOf(C),nation:C.nation,persona:C.persona,since:C.since,heat:C.heat,
met:C.met|0,w:C.w|0,l:C.l|0,form:C.form||'',plan:capPlan(p,C),events:clone(C.events||[]).reverse()}:null,
bogey:bogeys(p).slice(0,3),broken:clone(s.broken).reverse().slice(0,3),
past:clone(s.pastRivals).reverse(),greatest:greatest(p),

board:board(p)
};
}



function greatest(p){
var s=S(p),list=[];
var WHY={respect:'ENDED IN RESPECT',retired:'{HE} RETIRED',farewell:'{HIS} FAREWELL',won:'YOU WON IT',dropped:'YOU WON IT',lost:'{HE} WON IT',
faded:'IT FADED',you:'YOU RETIRED',left:'YOU NO LONGER MEET',changed:'YOU PICKED ANOTHER'};
function add(x,live){
if(!x|| !x.name)return;
var mom=Array.isArray(x.mom)?x.mom.length:live?keyMoments(x,6).length:0,mt=num(x.meetings,x.h2h?x.h2h.m:0);
var why=x.ended?(x.ended.lost?'lost':x.ended.why):null;
var score=mt*2+num(x.peak,num(x.heat,0))/10+mom*3+(x.showdown?6:0)+(why==='respect'||why==='won'||why==='farewell'||why==='dropped'?4:0);
if(x.kind==='selection')score=8+mom*3+num(x.peak,30)/10;
var h=x.h2h;
var line=pron(x.kind==='selection'?'THE SELECTION RACE'+(x.race?' · YOU '+x.race.you+' · {HIM} '+x.race.him:'')
:x.kind==='captain'?'THE RIVAL CAPTAIN'+(x.rec?' · YOU '+x.rec[0]+', {HIM} '+x.rec[1]:'')
:h?(h.m|0)+' MEETINGS · '+(x.kind==='bowler'?'{HE} GOT YOU '+(h.outs|0)+' · '+(h.runs|0)+' OFF {HIM}':'YOU GOT {HIM} '+(h.outs|0)+' · '+(h.runs|0)+' OFF YOU'):'',{$who:x});
list.push({id:x.id||null,name:x.name,short:x.short,kind:x.kind==='selection'||x.kind==='captain'?x.kind:'nemesis',nation:x.nation||null,look:x.look||null,
since:x.since,until:x.ended?x.ended.season:null,why:live?'STILL GOING':pron(WHY[why]||'',{$who:x}),line:line,score:Math.round(score*10)/10,
showdown:x.showdown?{won: !!x.showdown.won,season:x.showdown.season}:null});
}
s.pastRivals.forEach(function(x){add(x,false);});
if(s.rival){var R=s.rival,h=s.h2h[R.key];add({id:R.id,name:R.name,short:R.short,kind:R.kind,nation:R.nation,look:R.look,since:R.since,meetings:R.meetings,
peak:Math.max(R.peak|0,R.heat|0),showdown:R.showdown,events:R.events,
h2h:h?{m:h.m,outs:h.o,runs:h.r}:null},true);}
list.sort(function(a,b){return b.score-a.score;});
return list.slice(0,3);
}


var OUTLETS={

school:['the school newsletter','the school magazine','the lunchtime school radio','the Year 10 media club'],
club:['The {town} Echo','Radio {town}','The {town} Advertiser','the club newsletter','The {town} Gazette & Parish News'],
domestic:['The {nation} Herald','SportsDesk {nation}','The Provincial Post','Radio Cricket {nation}','The Weekend {nation}'],
franchise:['The Franchise Gazette','T20 Today','The Late Edition','SixHitters Weekly','Powerplay Podcast'],
international:['The Times of Cricket','The International Broadsheet','The Tabloid Spin','Wireless Cricket Service','The Cricket Monthly Weekly','Long Leg Live']
};
var REPORTERS=['Barry Fenwick','Lorraine Pike','Gavin Ostler','Mandla Dube','Priya Venkat','Colin Tapp','Deidre Moss','Faisal Qureshi',
'Trudy Hollings','Sanjay Rao','Kev Doyle','Annelie Smit','Morag Lindsay','Tunde Bakare','Hamish Cole','Rekha Menon',
'Pieter Joubert','Siobhan Keane','Wasim Akhtar-Lee','Gloria Mensah'];



var SCHOOL_REPORTERS=['Jess, Year 10','Arjun, Year 9','Lerato, Year 11','Callum, Year 8','Priya, Year 10','Tomas, Year 9','Aisha, Year 11','Ben, Year 8'];
var PRESENTERS={school:['The head of PE, holding a phone','The media club, all six of them'],club:['Our media volunteer, Den','Our media volunteer, Shirl'],domestic:['Nisha Pillay','Dougie Fairweather'],
franchise:['Thandi Mokoena','Rory Penhaligon'],international:['Clive Barraclough','Aisha Karim']};
var TV={school:'the media club\'s tablet',club:'the club\'s phone, on a stick',domestic:'SportsDesk {nation} TV',franchise:'T20 Today TV',international:'Crease Sports 1'};

var ROOMS={
school:['The library. A prefect is shushing the reporters.','The school hall after assembly. The chairs are still out.',
'A classroom with the timetable on the board. The reporter is in Year 9 and has prepared a list.',
'The canteen queue. The questions are quick: the bell goes in four minutes.','The pavilion steps. The reporter\'s mum is waiting in the car.'],
club:['The press room is the tea room. Two reporters, one of them is pouring.','A gazebo behind the scorebox. It\'s raining inside the gazebo.',
'The tea room, mid-washing-up. Questions are shouted over the clatter of cups.','The committee room. The committee are still in it, eating sandwiches.',
'The changing room corridor. A reporter is standing on the kit bags to see.','A trestle table by the honours board. The microphone is a cassette recorder from 1994.'],
domestic:['A room with a sponsor\'s board and a broken chair. Six reporters, one radio.','The media room. It\'s also the physio room. The physio stays.',
'A portable cabin by the nets. The air conditioning is a man fanning a folder.','The members\' lounge, cleared of members.',
'A sponsor\'s board, a jug of orange juice and four chairs that don\'t match.'],
franchise:['A big backdrop of sponsors. Three cameras, one ring light, a man selling energy drinks.','The franchise media room: a carpet, a podium, a DJ who won\'t stop.',
'A room the colour of the team kit. All of it. The ceiling too.','Eight microphones taped to one stand.',
'The mascot sits in the front row, taking notes, with a question ready.',

'A tent beside the practice nets has the sponsor\'s name on every chair.','The media room is under the stand. Every seat has a team water bottle on it.',
'A big screen behind you plays your last six on a loop.','The team photographer keeps asking you to smile between questions.',
'The hotel function room has the sponsor\'s banner taped up slightly crooked.'],
international:['The main press conference room. Forty reporters and a phone ringing somewhere.','Flash photography, a long table, a microphone that whistles when you lean in.',
'A wall of sponsors, a wall of cameras and a glass of water.','Two hundred seats, every one taken. A translator in a booth, sighing.',
'The big room under the stand. The air smells of coffee and deadlines.']
};
var FORMAT_ROOMS={
boundary:['On the boundary, by the rope. The crowd behind you are waving at their own faces on the big screen.','Just inside the rope. A stump microphone, a sponsor\'s cap and a man saying "and we\'re live".',
'The boundary, where the advertising boards are. A cameraman walks backwards into one.','By the sightscreen. The presenter has the microphone at an angle that suggests a long day.',

'The presenter waits by the rope with a microphone and a towel for you.','A fan leans over the advertising boards to hear your answer.',
'The boundary cushion is your seat. The cameraman kneels in front of you.','Under the big screen, your own six is being replayed above your head.'],
doorstep:['By the team bus. A reporter has found you between the kit bag and the door.','The players\' gate. One reporter, one question, one hand already on your car door.',
'The walk to the team bus. A microphone appears from behind a bin.','Outside the dressing room. A reporter has been waiting by the vending machine. He has had three crisps.',
'The hotel lobby. A reporter has been sitting by the lift for an hour.','At the airport check-in desk, a reporter is two places behind you in the queue.',
'The car park lights flicker. A reporter steps out from behind a team van.','Outside the gym, a reporter is holding two coffees and one question.'],
prefinal:['The eve of the final. The trophy sits on the table between you and the microphones.','Final eve. Both captains\' chairs, one empty. The trophy has its own spotlight.',
'The pre-final press conference. The cup is on the table. A man in white gloves stands next to it, watching you.','The day before the final. The room is full.',
'The captains sit either side of the trophy. The photographers count down from three.','The room is full of flags from both sides. The trophy sits under a glass cover.',
'A long table, two captains and a trophy taller than both chairs.','The final is tomorrow. The organisers have put out more chairs than reporters.']
};



var MORE_ROOMS={
school:['The school gate at home time. The reporter has a bike and a clipboard.','The sports hall. Somebody is still playing badminton at the far end.',
'The music room, because it was free. A drum kit sits behind the reporter.','The edge of the field, by the long-jump pit. The reporter has sand in her shoes.'],
club:['The clubhouse hatch, which serves tea and biscuits until six. One reporter, one biscuit.','The scorebox. Three people in a space built for two.',
'The car park, next to the roller. The reporter leans on it, then thinks better of it.','The clubhouse kitchen. The urn is boiling for the second team\'s tea.',
'The front steps of the pavilion. A dog sits at the reporter\'s feet and listens to every answer.','The practice nets, under the netting. Questions come through the gaps.'],
domestic:['A county ground\'s media room, up three flights of stairs. The reporters are still out of breath.','The players\' dining room. Lunch is cleared away, mostly.',
'A room under the old stand. You can hear the crowd leaving above you.','The indoor school. The bowling machine has been switched off for this, just about.',
'A gazebo in the sponsors\' village. A man is selling raffle tickets at the back.','A small media room with a big window. The groundstaff are pulling the covers on outside.',
'The scorer\'s room, borrowed for ten minutes. The scorer is still adding up.','A press box with five seats and four reporters. The fifth seat has the kettle on it.',
'The pavilion\'s long room. Old team photos look down from every wall.'],
franchise:['The mixed zone: a barrier, a carpet and a line of microphones on sticks.','A studio by the dugout with the team\'s colours on every surface. The lights are very bright.',
'The sponsors\' lounge. A waiter is clearing glasses of mango juice around you.','A pop-up media tent by the car park. The generator hums under every question.',
'The team hotel\'s ballroom, rented for the night. A wedding is setting up next door.','A podium with the league logo on it. The logo spins slowly behind your head.',
'The tunnel, with the team still walking past to the bus.','A media room with a cheerleader squad rehearsing in the corridor.',
'Three rows of plastic chairs and a podium. The franchise\'s mascot waits by the door for a photo.'],
international:['The main room, packed, with reporters from four countries and three time zones.','A long table, two team officials and a translator with a headset.',
'The mixed zone after the match. Thirty microphones and a barrier between you and all of them.','A hotel conference room on tour. The carpet has a pattern you\'ll remember.',
'A TV studio in the stand, behind glass. The crowd below is still singing.','The press room at the old ground. The microphones are new, the chairs are not.',
'A media centre the size of a cinema. The question comes from the back, through a speaker.','A small room for the overseas press. They have flown a long way for this.',
'The press conference room. The team\'s media officer has a stopwatch on the table.','The big room. Two languages, two sets of questions, the same answers.',
'A conference room with the trophy for the series on a stand beside you.'],
boundary:['On the outfield by the boundary rope. A camera on a crane swings over your head.','By the advertising boards, in the sun. The presenter has sunglasses, you don\'t.',
'Just past the rope, with the crowd behind you chanting your name.','On the boundary, on a little stage with the sponsor\'s logo on the front.',
'In front of the sightscreen. The presenter has to shout over the music.','By the rope, with the groundstaff rolling the pitch behind you.',
'On the outfield, where the presentation table is set up. The trophies are lined up by size.','The boundary, between two cameras. One of them is a phone held by a ball boy.',
'Near the rope. The presenter asks the crowd to be quiet. They aren\'t.','By the boundary. You are still holding your gloves.',

'By the scoreboard, which still shows your score in big numbers.','On the outfield, where children from the crowd are already playing with a tennis ball.',
'By the boundary rope. The presenter holds an umbrella over both of you.'],
doorstep:['The car park. A reporter walks beside you all the way to your car.','The tunnel. One reporter, one recorder and one question about today.',
'Outside the gym. A microphone, a reporter and a man with a mop.','The hotel lobby, back from the ground. A reporter stands up from a sofa.',
'The players\' entrance. A reporter holds the door open and asks the question at the same time.','On the stairs to the dressing room. The reporter is two steps below you.',
'The airport, the next morning. A reporter has been waiting by the luggage belt.','By the nets, as you pack your kit. A reporter has climbed over the fence.',
'At the gate, signing autographs. A reporter holds out a phone between two programmes.','The walk from the dressing room to the bus. It\'s a short walk, so it\'s a short question.',
'The lift down to the car park. The reporter pressed every button, so there is time for three questions.',
'The hotel breakfast room. A reporter waits by the toaster with a notebook.','Outside the physio room. A reporter sits on the bench with the questions on a napkin.',
'The steps of the team bus. The driver has started the engine, so the reporter talks fast.',
'A petrol station on the way home. The reporter at the next pump recognises you.'],
prefinal:['The day before the final. Both team photos are on the wall behind you.','Final eve. The trophy is on a stand, and everyone is told not to touch it.',
'The press room the day before the final. The cameras are set up in three rows.','The last training session before the final. The press are lined up along the nets.',
'The pre-final press conference. A countdown clock to the first ball is on the screen.','The eve of the final. The ground is empty and very quiet behind the glass.']
};
var LATE_ROOMS={
domestic:['The veterans\' corner of the dressing room. The reporter sits on your kit bag, which you allow.','A quiet room. The reporter covered your first match here, years ago.',
'The members\' lounge. Two old members wave at you from the window seat.','The press room. Half the reporters are younger than your first bat.'],
franchise:['The mixed zone. The young players go past fast. You stop for the microphones, as you always have.','A studio by the dugout. The presenter played against you, once.',
'The sponsors\' lounge. The reporter asks how long you will go on. It\'s the first question now.'],
international:['A TV studio at the ground. The presenter has a list of your records on a card.','The hotel lobby on your last tour here. The reporters know your coffee order.',
'The big room. A reporter who was at your debut sits in the front row.','A press room with a photo of you on the wall, from a long time ago.',
'The main room. The first question is about the young players. You answer it like a senior player.'],
boundary:['On the boundary. The presenter is a player you once got out, now in a suit.','By the rope. The crowd sings a song about you that is older than some of them.',
'Just inside the rope. The presenter starts with "after all these years".','On the outfield, in front of the old stand. You have done this many times now.'],
doorstep:['The car park. The reporter has been covering you for ten years and asks one easy question.','The players\' gate. Your kit bag has more tape on it than bag now.',
'The walk to the bus, a little slower than it used to be. The reporter keeps pace.','The hotel lobby. The reporter asks about next season, as they always do now.']
};
(function(){
var k;
for(k in MORE_ROOMS){var B=ROOMS[k]||FORMAT_ROOMS[k];if(B)Array.prototype.push.apply(B,MORE_ROOMS[k]);}
})();












var Q={
hundred:{g:'good',q:[
['A hundred against {opp}. Talk us through it.',
'I saw off the new ball and the partnerships did the rest.','I felt in from the first over and never let them settle.','I batted for a while and the numbers kept going up.','{opp} bowled where I wanted it. So I said thank you.'],
['{runs} off {balls}. When did you know it was your day?',
'Not until the last ball.','After the first boundary, which came right out of the middle.','When the scoreboard told me. I don\'t do sums out there.','When I saw who was opening the bowling.'],
['Was that the best innings of your life?',
'It\'s up there. But plenty of people helped me get here.','So far, yes, and I\'d like to beat it soon.','Top three. The other two were in the back garden.','Ask {opp}, who had the best view of it.'],
['Three figures at {ground}. Does this ground suit you?',
'The groundstaff prepare a good pitch here, so credit to them.','It does, with the bounce and the short boundary.','It has twenty-two yards in the middle, like the others.','Every ground suits me when the bowling is like that.'],
['You hit {sixes} today. Was that the plan, or did the plan change?',
'The plan was to bat long and the sixes were a bonus.','The plan was to hit the bad ones, and there were a few.','The plan changed when the ball went over the rope.','Their plan changed a lot more than mine did.'],
['How did the nineties feel? You looked calm. Were you calm?',
'No, my partner talked me through every ball of them.','I knew the hundred was coming.','I looked calm, which is the main thing.','Calmer than their captain, who moved the field every ball.'],
['Where does {runs} rank among your innings? Be honest.',
'Near the top, though the bowling was kinder than usual.','At the top, for now.','Between my best and my second best.','Higher than anything their attack will remember fondly.'],
['You raised the bat to the dressing room first. Anyone in particular?',
'The coaches, who\'ve put in more hours than I have.','Everyone in there knew this was coming.','The dressing room is where my sandwiches are.','The ones who said I bat too slowly.'],
['{opp} tried everything. Which ball came closest?',
'Plenty came close and I rode my luck early on.','None of them came that close, if I\'m honest.','The one that hit me on the pad.','They tried everything except bowling straight.'],
['A hundred off {balls} balls. Do you ever just block one?',
'Plenty, but you don\'t see those on the highlights.','When the ball deserves it, which wasn\'t often today.','I blocked one once and didn\'t enjoy it.','Not against that attack.'],
['Did you look at the scoreboard on 99, or do you not look?',
'I tried not to and failed.','I looked, and I knew the next one was going.','I looked, and it said ninety-nine.','I looked at their field, which was far more interesting.'],
['Is there a bigger one in you?',
'I hope so. But I\'ll take this one for now.','Yes. It isn\'t far away.','Lunch first, then we\'ll see.','Ask the bowlers I face next week.'],
['A hundred, and {fours} along the way. Which one did you enjoy most?',
'The first one, which settled the nerves.','The cover drive off the quick, which I\'d waited all day for.','Whichever one got me to the hundred.','The ones off their best bowler. There were a few.'],
['{bowler} got you in the end. Do you send {bowler.him} a thank-you card for waiting so long?',
'{bowler} bowled well all day and deserved a wicket.','No, I\'ll see {bowler} next time and start again.','A card seems a lot. So I might wave.','I think {bowler} has had enough of me for one day.']
]},
fifty:{g:'good',q:[
['{runs} off {balls} today. Pleased?',
'Pleased for the team. But I\'d have liked a few more.','Pleased. But I should have gone on to three figures.','This is me pleased.','Pleased. Their bowlers will be pleased it ended.'],
['A fifty. Did you think about going on to a hundred?',
'You always think about it, but I didn\'t manage it.','Every time, and next time I will.','I thought about it, then I was out.','Yes. It took their best ball to stop me.'],
['You looked set today. What got you there?',
'Hard work in the nets. A partner who kept me calm.','I trusted my game and let the bad balls come.','Bat, pads, and a lot of standing still.','Their bowlers gave me time to get set, which was kind.'],
['Fifty at {ground}. What was the pitch doing?',
'A bit early on, then it was a good one to bat on.','Nothing I couldn\'t handle once I was in.','Lying there.','Less than their bowlers were hoping.'],
['Was {runs} enough, or did you leave some out there?',
'I left some out there. So I need to finish the job.','It was enough today, and there\'s more to come.','I left a few and I know roughly where.','Enough to make their captain change the field six times.'],
['{bowler} got you on {runs}. Good ball, or a gift?',
'A good ball, {bowler} deserved that one.','A gift, and {bowler} won\'t get another.','A bit of both. But more the gift.','{bowler} will tell you it was a good ball, but I won\'t.'],
['You hit {sixes} in that innings. Is the rope getting closer?',
'The pitch was true. So you can trust your shots.','It feels that way when you\'re timing it like that.','It was where it always is and I checked.','The rope\'s fine. But the bowling was short.'],
['Another half-century. Do you count them?',
'No, I count the wins.','I count the ones I turn into hundreds, and I want more of those.','I leave that to the scorers.','Someone has to. The selectors don\'t seem to.'],
['What did you say to your partner when you reached fifty?',
'Thanks, mainly, for the hard work at the other end.','Let\'s go big today.','I said two, and we were still running.','Something about their bowlers I won\'t repeat here.'],
['A modest wave of the bat for fifty. Saving the big wave for something?',
'Fifty is half a job. So the wave can wait.','For the hundred. It isn\'t far off.','The big wave hurts my shoulder.','Saving it for a ground with a bigger crowd.'],
['How much of that innings was the first ten balls?',
'I was lucky to get through them.','All of it, once I was through them it was mine.','About ten balls of it.','Ten balls was all their new-ball pair had.'],
['Is fifty a good day or half a good day?',
'It\'s a good day if the team wins.','Half a good day, and I\'m after the full one.','Half, but I\'m not a maths teacher.','Ask their bowlers how good a day it was for them.'],
['A strike rate of {sr} today. Is that the gear now?',
'The pitch let me play my shots. It won\'t always.','That\'s the gear and there\'s another one above it.','It\'s one of the gears and the car has five.','It\'s the gear when the bowling is that friendly.']
]},
fivefor:{g:'good',q:[
['{figures}. Is that the best you have bowled?',
'Maybe, but the fielders held everything, which helps.','I felt it from my first over.','The figures are, but the bowling was about the same as usual.','It\'s the worst they have batted. So it\'s hard to tell.'],
['Five wickets. Talk us through the plan.',
'The captain set the plan and I just kept hitting a length.','Top of off, all day, and wait for the mistake.','Bowl at the stumps, appeal when they get hit.','Bowl straight and let them do the rest.'],
['They couldn\'t lay a bat on you. What changed?',
'Nothing much, the ball just came out well today.','I found my rhythm early and never lost it.','I was further away from their bats than usual.','Nothing changed. They were always going to struggle.'],
['{figures} at {ground}. Is there something in this pitch, or something in you?',
'A bit in the pitch. I was lucky to bowl on it.','Something in me, since the pitch was fine for batting.','The pitch had grass in it and I had porridge.','Their batters made the pitch look worse than it was.'],
['Which of the five was your favourite? You have to pick one.',
'The first, which got the team going.','The last one, which I set up for three overs.','The fourth, which I didn\'t see coming either.','The one who said I was easy to face last time.'],
['You got {victim} early. Did that open the door?',
'{victim} is their best player. So it gave us a chance.','It did. Once it was open I kept walking through it.','It opened a door, and then four more doors.','Once {victim} went, there wasn\'t much behind {victim.him}.'],
['Five wickets against {opp}. Do they need to have a long think?',
'They\'re a good side and they\'ll be back.','They\'ll think about it, as I would.','They can think as long as they like.','A long think and maybe some extra net sessions.'],
['Was there a moment you felt the ball was doing what you told it?',
'A spell in the middle, but it doesn\'t always listen.','Most of the day I felt in control.','Once. I didn\'t tell anyone in case it stopped.','From the first over. Their batters knew it too.'],
['Who gets the ball? You or the trophy shelf?',
'My parents, who paid for the first one.','The shelf, next to the last one.','The shelf, which has been waiting.','Their dressing room might want it, as a reminder.'],
['You held the ball up to the crowd. Have you done that before, in the mirror?',
'No, I wasn\'t sure what to do with it.','I knew this day was coming.','Once, and the mirror wasn\'t impressed.','No, I usually save that for better batting sides.'],
['Five for. Are the batters in this league reading you yet?',
'They will. So I have to keep learning.','Reading me is one thing, playing me is another.','They read me, then they walk off.','Not from what I saw today.']
]},
threefor:{g:'good',q:[
['{figures} today. Happy with the rhythm?',
'Happy enough. But there\'s still work to do.','It came out well all day.','It was rhythmic, yes.','Happier than their batters were.'],
['Three wickets. Which one did you enjoy most?',
'The first, which is always the hardest.','The best batter, the one you always want.','The third, so I could stop counting.','The one that walked off arguing.'],
['{victim} was the big one. Was {victim.he} the plan?',
'{victim} is a fine player and we got a bit of luck.','Yes, we worked on {victim} all week.','The plan was all of them and {victim} was one of them.','{victim} was the plan, and {victim.he} played along.'],
['Three wickets at {ground}. What did you see in the pitch?',
'A bit of help. I tried not to waste it.','Enough to know it would suit me.','Grass, a bit of mud, a lost glove.','More than their batters saw.'],
['Three today. Were you thinking about a fourth?',
'You always want one more. But the team got there.','And a fifth, which I\'ll get next time.','I thought about it, then the overs ran out.','Their tail didn\'t hang around long enough.'],
['{figures}. Was it the pace or the patience?',
'The patience, bowling in the same place over and over.','Both, which is the job.','The patience, since the pace was the same as always.','Their lack of patience, mainly.'],
['You beat the bat a lot today. Is that luck, or are they just not good enough?',
'A bit of luck against a good side.','It isn\'t luck when it happens that often.','One of those two, yes.','I\'ll let you work that one out.'],
['Were you bowling to a plan or to a feeling?',
'The plan, after a lot of work from the analysts.','We had a plan and it felt like it was working.','A plan, written on my hand.','A plan, which is more than they had.'],
['Three wickets. Is the captain giving you the ball at the right time?',
'The captain knows best and I bowl when I\'m asked.','Today, yes, and I\'ll keep asking for it.','The captain gives it and I bowl it.','Today the timing was right, which makes a change.']
]},
potm:{g:'good',q:[
['Player of the Match. What\'s the secret?',
['B|Bat time early and the runs come later.','W|Hit the same spot and let the pitch do the rest.','No secret, just a team that made it easy for me.'],['B|Trust my game and back my shots.','W|Bowl my best ball more often than they can handle it.','Believing it would happen.'],'If I told you, it wouldn\'t be a secret.','The secret is the other side letting me do it.'],
['Another award. Where are you keeping them?',
'My mum has them and she dusts them more than I do.','There\'s a shelf. But it\'ll need extending.','In a drawer with the receipts.','Where the opposition can see them.'],
['Player of the Match against {opp}. Who are you thanking first?',
'The team, because you don\'t win these on your own.','Everyone who backed me and knew this was coming.','The person who handed it to me, out of manners.','{opp}, who made it very easy.'],
['That\'s a big cheque you are holding. Is it heavy?',
'Heavy enough. It\'s going in the team kitty.','Not heavy. I could hold a few more.','It\'s cardboard. So no.','Not as heavy as their defeat.'],
['Player of the Match. Did you know when you walked off?',
'No, there were other good performances out there.','I had an idea that it was my day.','I knew I\'d walked off and the rest was a surprise.','No one else on that field was in the running.'],
['The crowd were chanting your name. Did you hear it?',
'I did and it means a lot, so thank you to them.','I heard it. I want to hear it again.','I heard something and assumed it was me.','Louder than the away end, which went quiet.'],
['You have the award. Your team-mates say you are buying lunch. Are you?',
'Of course, they earned it as much as I did.','Lunch is on me, and probably next week too.','I\'m buying a lunch and they can share it.','Only for the ones who held their catches.'],
['Your best day in this side?',
'One of them. But the wins are what I remember.','So far, with better ones coming.','It\'s in the top one or two.','The best day for us and the worst for {opp}.'],
['Player of the Match on a day like this. How does it compare?',
'It\'s special and I won\'t forget it in a hurry.','It compares well. I want more days like it.','The trophy\'s the same size as the others, so about the same.','Better than any day {opp} have had lately.'],
['Who was the hardest player to face today?',
['B|Their opening bowler. I was lucky to survive that spell.','W|Their top order, because I had to work for every wicket.','Their captain, a very good player.'],'No one, to be honest, as I felt on top all day.','Whoever was at the other end.','None of them were that hard, which is a worry for them.'],
['Anything you want to say to the people back home?',
'I wouldn\'t be here without you.','Keep watching for plenty more.','Hello. Keep my dinner warm.','Tell the doubters I said hello.']
]},
catch:{g:'good',q:[
['That catch. Have you practised that?',
'The fielding coach makes sure of it.','Hundreds of times. So I expected to take it.','Not that exact one.','More than their batters practise their shots, by the look of it.'],
['Talk us through the catch. Slowly, for the radio.',
'I ran, I dived, and I was very lucky it stuck.','I read it off the bat and got there early.','It went up, it came down, and I was underneath it.','Their batter hit it in the air, which was a mistake.'],
['Were you sure you had it?',
'Not until it was in my hands and stayed there.','From the moment it left the bat.','I was sure after I looked in my hands.','More sure than the batter was about the shot.'],
['The replay says you were airborne. How long for?',
'Long enough to get lucky.','As long as it took. I\'d do it again.','About a second. But it felt like a holiday.','Longer than their middle order lasted.'],
['Was that the best catch you have taken?',
'One of them and the bowler deserved it.','Yes. The next one will be better.','It\'s the most recent. So it\'s in the lead.','It\'s the best they have seen, judging by their faces.'],
['You caught {victim} off a skier that went into the clouds. Did you lose it at any point?',
'For a second, then I found it again, thankfully.','I was under it the whole way.','It went into a cloud and came out of the same one.','{victim} lost it more than I did.'],
['The crowd gasped before you caught it. Did you gasp too?',
'Afterwards, mainly in relief.','No, I had it covered.','Quietly, inside.','Their dressing room gasped louder.'],
['Is fielding underrated?',
'It wins games, ask any bowler.','I take it as seriously as anything.','It\'s rated. But I don\'t know by how much.','Not by our side. But I can\'t speak for theirs.'],
['Your hands today: glue, or luck?',
'Luck, and a lot of practice.','Glue, because I\'ve been working on them.','Hands, mainly.','Glue, and theirs were butter.']
]},
debut:{g:'good',q:[
['Your debut today. How did it feel?',
'I\'m grateful for the chance.','Like I belong here. I want to stay.','Quick and over before I noticed.','Easier than people told me it would be.'],
['First game at this level. Nervous?',
'Very. But the senior players looked after me.','A bit, then I realised I was ready.','Only before, during and after.','Not as nervous as their bowlers looked.'],
['You walked out at {ground} for the first time. What did you notice?',
'How many people had come, which was humbling.','That it felt like home straight away.','The steps. There are a lot of them.','That their fielders looked more nervous than me.'],
['A debut against {opp}. Did they say anything to you?',
'A few words, nothing I didn\'t deserve.','I enjoyed every word.','They said hello and I said hello back.','They tried, but it didn\'t seem to help them.'],
['What did your family say this morning?',
'To enjoy it and say thank you to everyone.','That they knew this day would come.','Eat your breakfast, mainly.','Not to listen to the press, so here I am.'],
['Did you sleep last night?',
'A little, but I was too excited.','Like a baby.','I slept, but I didn\'t stay asleep.','Better than {opp} will tonight.'],
['Who gave you the best advice before today?',
'My first coach, who told me to enjoy it.','Myself, telling me to back my game.','The bus driver said "mind the step", which helped.','Not you lot, that\'s for sure.'],
['Has it sunk in yet?',
'Not yet, maybe when I see the photos.','It has and I want plenty more of these.','It\'s sinking, slowly.','It sank in for {opp} quite quickly.'],
['Is this level faster than you thought?',
'Much faster. I\'ve a lot to learn.','It\'s fast. But so am I.','Everything is faster, including lunch.','Not as fast as people make out.']
]},
cap:{g:'good',q:[
['{cap}. Who did you call first?',
'My parents, who drove me to every game.','My old coach, to say I told you so.','My mum. But she didn\'t answer because she was in the stand.','Everyone who said I\'d never get one.'],
['You were presented with {cap} today. What does it mean?',
'I\'m proud to wear it.','It means I\'m here to stay.','It means I have a new hat.','It means the selectors finally watched some cricket.'],
['Who put the cap on your head, and what did they say?',
'A legend of the game, who told me to enjoy every minute.','The captain, who said they had been waiting for me.','The captain. They said it was a bit big.','The captain, who told me not to listen to you lot.'],
['Will you sleep in it?',
'I might, just tonight.','I won\'t need to with plenty more to come.','Only if it\'s cold.','I might. So they can\'t take it back.'],
['Your first cap. Where is it going to live?',
'With my family, who earned it as much as me.','On the wall, next to the space for the next one.','On my head, mostly.','Where the selectors can see it, in case they forget.'],
['Did you think about this day as a kid at {town}?',
'Everyone at the club helped me get here.','I always knew it would happen.','Some days. The rest I thought about lunch.','Every day, which is more than some of the coaches there did.'],
['A cap is for ever. Does that frighten you?',
'No, it makes me proud.','No, I plan on collecting plenty.','Only if it doesn\'t fit.','It should frighten the bowlers, not me.'],
['What did the dressing room do when you got it?',
'They clapped me in and I won\'t forget it.','They clapped and said it was overdue.','They clapped and then went back to their phones.','Some clapped louder than others, and I noticed.'],
['Are your parents here?',
'They are and they\'ve been at every game I ever played.','They are, and they always said this day would come.','Yes, and my dad has brought the binoculars.','They are. Louder than the whole away end.']
]},
won:{g:'good',q:[
['A good win today. Where does this side go from here?',
'To the next game, doing the basics well.','This side can win everything.','To the next ground, on the bus.','Up the table and past a few people.'],
['Comfortable in the end. Was it ever in doubt?',
'There were times when they pushed us hard.','We were in control.','It was in doubt for about an over.','Only to the people who picked against us.'],
['A win against {opp}. What did you do differently?',
'We held our catches, and that was the difference.','Nothing, we played our game better than they played theirs.','We scored more runs. I think that was it.','We turned up, which is more than they did.'],
['Is this the best this side has played?',
'It\'s close, but we can still get better.','Yes. We aren\'t finished yet.','The best since the last time we played well.','It\'s the best we needed to play.'],
['A win at {ground}. Is this place a fortress now?',
'We love playing here, and the crowd help.','Teams know it.','It\'s a ground, with a fence round it.','Ask {opp}, who\'ll tell you.'],
['What was the turning point today?',
['B|A couple of partnerships in the middle, and I was in one.','W|The wickets in the middle overs, where the bowlers all chipped in.','The fielding, where we took our chances.'],['B|When I got in, I knew we had enough.','W|My spell, because once I got going they couldn\'t get away.','The middle overs, when we took the game away from them.'],'The bit where we went ahead and stayed there.','Their first mistake. There were plenty after it.'],
['Who was the unsung hero today?',
'Our physio, who had a busy week.','Me, possibly, though no one\'s singing yet.','The groundstaff, who did a great job.','Whoever picked their side.'],
['You won with something to spare. Do you take the foot off now?',
'Every game is hard.','No, we push harder now.','The foot stays where it is.','Not while there are sides like {opp} to play.'],
['How do you celebrate a win like that? Honestly.',
'A team song, then an ice bath, then bed.','There\'s another one to win.','Honestly, a sandwich.','Loudly. So they can hear it next door.'],
['Is the dressing room happy, or just relieved?',
'Happy, after a proper team effort.','We expected to win.','Both, in different corners.','Theirs is the relieved one now it\'s over.'],
['What did the coach say afterwards?',
'Well done. Don\'t get carried away.','That\'s more like it, so now do it again.','Bus leaves at six.','Something about {opp} I\'ll keep to myself.'],
['Does a win like that change the table, or just the mood?',
'Both. But we take it one game at a time.','The table, since the mood was already good.','The table, which I\'ve seen updated.','It changes the table for {opp} more than us.']
]},
final_won:{g:'good',q:[
['Champions. How does it feel?',
'This group deserved it.','Like it was always going to happen.','I\'d recommend it.','Better than it feels for {opp}.'],
['You\'ve won the final. Who are you thanking?',
'Everyone: the staff, the families and the fans.','The team, for believing what I believed.','The person who invented finals.','{opp}, for turning up.'],
['A final, at {ground}, against {opp}. Has it sunk in?',
'Not yet, maybe tomorrow.','It sank in before the last ball.','Not yet, but I\'ll let you know.','It has sunk in for {opp}.'],
['Where will the trophy sleep tonight?',
'Wherever the team wants it.','Next to me, where it\'s earned a place.','In its box, after a long day.','Not in {opp}\'s dressing room.'],
['Did you think about the final all week?',
'Of course, we all did.','I knew we\'d win it.','All week and most of the nights.','More than {opp} did, it seems.'],
['What did you say to each other in the huddle?',
'Enjoy it. Look after each other.','This is ours, go and take it.','"Get closer", mainly.','That they would crack first, and they did.'],
['Is this the best day of your career?',
'It is, with these people.','So far, and I want more of them.','It\'s in the top one.','It\'s the worst of {opp}\'s.'],
['The trophy is heavier than it looks. Is that true?',
'It is, but there were plenty of us to hold it.','I could lift it all night.','It is and the handles don\'t help.','Heavier for the people who have never lifted it.'],
['Who gets to lift the cup first?',
'The captain, and then all of us together.','The captain, then me, because I\'ve earned a go.','Whoever is nearest to it at the time.','Not {opp}, which is all that matters.']
]},
form_hot:{g:'good',q:[
['That\'s {n} good games in a row. Best form of your life?',
'It\'s going well. But form comes and goes.','Yes. I intend to keep it going.','It\'s the best run since the last one.','Best form in this league.'],
['You\'re in the form of your life. Can it last?',
'I\'ll keep working.','As long as I keep preparing like this, yes.','Until it stops.','Longer than the opposition would like.'],
['What has changed? Diet, technique, a lucky sock?',
'Nothing big, just a lot of hard work with the coaches.','Confidence, and believing in what I\'m doing.','The sock, but I\'m not telling you which one.','The opposition, mainly.'],
['Do you feel unstoppable?',
'No, the game will humble me soon enough.','Right now, yes.','I stop at red lights.','No one has stopped me yet.'],
['Bowlers look scared of you. Do you notice?',
'They\'re good bowlers and I don\'t think they\'re scared.','I notice. I try to use it.','I notice they look, and that\'s about it.','Some of them. They should be.'],
['Is there a danger of getting carried away?',
'Not in our dressing room, where they keep me grounded.','No, I know exactly what I\'m doing.','Only by a strong wind.','The danger is for the other sides.'],
['You make it look easy. Is it easy?',
'There\'s a lot of work behind it.','It feels easy when you\'ve done the work.','It isn\'t. But thank you for saying so.','It\'s easy against some sides.'],
['Have you changed anything at all, or are you scared to?',
'I\'m trying to keep it simple.','A few things, and they\'re working.','I haven\'t even changed my socks.','There\'s no point changing something that\'s working this well.'],
['What do you think about at the crease when it\'s going this well?',
'Just the next ball.','How many more I can get.','Very little. It seems to help.','How long the other side can keep going.']
]},
duck:{g:'bad',q:[
['Out for nought. What happened?',
'I got a good ball and I didn\'t handle it.','One bad ball, and I\'ll be back next week.','I went out and came back quite quickly.','Ask the umpire, while I\'m still thinking about it.'],
['A duck. How do you bounce back from that?',
'Back to the nets tomorrow, which is the only way.','The same way I always do, with runs.','Slowly, then quickly.','Ducks happen to everyone, even the people writing about them.'],
['Nought, {balls} faced. What were you thinking?',
'Too much. So I need to keep it simple.','I was thinking about scoring and next time I will.','I was thinking about the first run, which never came.','That the pitch was doing more than people say.'],
['{bowler} got you for a duck. Did you see it?',
'I saw it late and {bowler} bowled well.','I saw it and I\'ll see the next one better.','I saw it afterwards, on the big screen.','I saw it and so did the umpire, eventually.'],
['A duck at {ground}. Do you want to talk about it?',
'I wasn\'t good enough.','I\'ll let the next innings do the talking.','No. But here we are.','I\'d rather talk about the pitch.'],
['Nought today. Is that a technical problem or a bad day?',
'A bit of both. I\'ll work on it.','A bad day. The technique is fine.','It was a day and it was bad.','It\'s a cricket problem that happens to the best.'],
['The duck: was it the ball or the shot?',
'The shot. I got it wrong.','A good ball that would have got most people.','One of them, possibly both.','The ball, and their luck.'],
['A duck against {opp}. What did the dressing room say?',
'They were good about it, and they know how it feels.','They know I\'ll be back.','Very little, with their headphones in.','More than {opp} did, while they were busy celebrating.'],
['Do you watch the replay of a duck, or do you hide it?',
'I watch it and learn from it.','I watch it once and then move on.','I watch it with the sound off.','I watch it to see how lucky they were.'],
['You walked off for nought to complete silence. How was the walk?',
'Long. But I deserved it.','I walked quickly.','About seventy metres, give or take.','Quieter than their dressing room will be next week.'],
['Out for a duck, first ball you faced. Golden. Any comment?',
'It was a good ball, well bowled.','One ball doesn\'t define anyone.','It was golden and I\'d have preferred bronze.','Golden, like their luck.'],
['A duck. Have you ever had a pair?',
'Once, at school, and I still remember it.','No. I don\'t intend to start.','Of socks, yes.','Not against this lot.']
]},
failure:{g:'bad',q:[
['{runs} today. Are you worried about your batting?',
'I need to spend more time in the middle.','The runs will come.','I\'m worried about lunch. But my batting is fine.','No. But some of the people writing about it are.'],
['Another short stay. Is something wrong technically?',
'I\'m working on it with the coaches.','No, it\'s just a matter of time.','Something is wrong. It\'s short.','Nothing a better pitch wouldn\'t fix.'],
['{bowler} got you for {runs}. Has {bowler.he} found something?',
'{bowler} bowled well and I have to find an answer.','It was a good day for {bowler}, not a pattern.','{bowler} found my stumps. That\'s all.','{bowler} found a bit of luck.'],
['Out for {runs} at {ground}. What went wrong?',
'I got myself out, simple as that.','One mistake. I won\'t make it again.','The bit where I got out.','The pitch at {ground} didn\'t help anyone.'],
['You got in and got out. Frustrating?',
'The hard work was done and I gave it away.','I know I should have gone big.','In and out, like a fire drill.','Frustrating for me, lucky for them.'],
['{runs} off {balls}. Were you trying to be positive?',
'I was, and I got it wrong today.','Yes. I\'ll keep being positive.','I was positive and then I was out.','One of us had to be on a slow pitch.'],
['Is the pressure on you now?',
'There\'s always pressure and I have to respond.','Pressure is a privilege and I enjoy it.','Only the air pressure.','Only in the newspapers.'],
['Did you get a good one, or did you get yourself out?',
'I got myself out, no excuses.','A good one. I\'d play it the same way again.','I got out, and I was there.','A good one, the best ball they bowled all day.'],
['What\'s the plan to turn this around?',
'Hard work in the nets and a clear head.','The same plan, with the runs around the corner.','Score more runs, and I\'ve written it down.','Keep going, and keep you lot busy.'],
['Are you thinking too much out there?',
'Maybe. So I need to keep it simple.','No, I know my game.','I try not to think at all.','Less than the people thinking about me.']
]},
hammered:{g:'bad',q:[
['{figures} off your overs. Tough day?',
'They played me well and I have to be better.','One bad day. I\'ll be back.','Long.','The boundaries here are tiny.'],
['They went after you today. What went wrong?',
'My length gave them too much to hit.','Nothing much. But they got lucky with a few edges.','They hit most of them, which was the problem.','They swung and connected. They won\'t do it every week.'],
['Is there anything you would bowl differently?',
'Fuller and earlier. But I\'ll look at the footage.','Not much, I backed my plan.','Most of the balls, if I could.','The ones they hit, obviously.'],
['{figures} at {ground}. Was the boundary too short, or the length?',
'The length. I can\'t blame the ground.','The boundary, because I bowled better than the figures say.','One of them was short, possibly both.','The boundary, ask any bowler who has played here.'],
['Did the captain take you off too late, or too early?',
'The captain did the right thing and I wasn\'t good enough.','I\'d have come back strongly.','At about the right time, when they\'d stopped missing.','That\'s one for the captain to answer.'],
['Were they reading you?',
'They were. So I need more variations.','Not really, but they took a few risks and they came off.','Like a book, a short one.','They were guessing and they guessed well.'],
['Expensive today. Is that the format, or you?',
'Me. I\'ll take responsibility.','The format, every bowler goes for a few.','It was me and the format just watched.','The format, and the pitch, and the boundaries.'],
['How do you come back from a day like that with the ball?',
'Back to the nets and work on my length.','With wickets, next game.','By bowling again, which is the only way.','By bowling at a team that can\'t bat.'],
['Did you consider bowling underarm?',
'No, I\'ll stick to overarm and get it right.','No, my normal action is good enough.','Briefly, then I remembered the rules.','No, they\'d still have slogged it.']
]},
drop:{g:'bad',q:[
['You put one down. How costly was it?',
'Costly. I\'m sorry to the bowler.','It happens. I\'ll take the next one.','About as costly as the runs after it.','Less costly than their fielding all day.'],
['That drop: hands, eyes or sun?',
'My hands. No excuses.','Sun, and I take those nine times out of ten.','All three, in that order.','Sun and a very bright sightscreen.'],
['Have you apologised to the bowler yet?',
'Straight away. I\'ll buy the coffees.','Yes. I\'ll catch the next one off them.','Twice. Once more on the bus.','The bowler has dropped a few in their time.'],
['What went through your mind as it went down?',
'That I had let the team down.','That I\'d get the next one.','The ball and then the grass.','That it was a difficult chance, whatever the replay says.'],
['Was it a hard chance, or are we being polite?',
'I should have caught it.','Hard, but I usually take them.','You\'re being polite, thank you.','I\'d like to see you try it.'],
['Do you think about drops for long?',
'Until the next catch. Then I let it go.','No, a fielder needs a short memory.','About as long as this conversation.','Not as long as the press do.'],
['The crowd let you know about the drop. Did you hear them?',
'I did and they were right.','I heard them. They\'ll cheer the next one.','I heard them. They were quite specific.','I heard them. I\'ve seen them try to catch a ball.'],
['How many catches do you take in practice? Should it be more?',
'It\'ll be more now.','Hundreds a week. So this was a one-off.','Lots. But they don\'t count today.','Enough. But the practice ones don\'t swing in the wind.'],
['Did the bowler say anything to you after it?',
'Not much, which was worse.','Next one. We moved on.','One word, which I won\'t repeat.','Not to my face.']
]},
lost:{g:'bad',q:[
['Beaten today. Where did it go wrong?',
'We weren\'t good enough in the key moments.','A couple of moments. We\'ll fix them.','Between the toss and the end.','Some of those decisions were interesting, and that\'s all I\'ll say.'],
['Is this side good enough?',
'It is, but we have to show it.','One result doesn\'t change that.','On a good day, yes, and this wasn\'t one.','Good enough to beat the sides above us.'],
['A tough loss. What do you say to the fans?',
'Sorry. Thank you for sticking with us.','This side will win plenty.','See you next week.','Don\'t believe everything you read tomorrow.'],
['Beaten by {opp}. Were they just better?',
'Today, yes, and credit to them.','Today, not over a season.','They had more runs, which helps.','They were luckier.'],
['A defeat at {ground}. Is this ground cursed?',
'No, we just didn\'t play well.','No, we\'ll win here next time.','We keep losing here, so I won\'t rule it out.','The pitch here should be dug up.'],
['What did the coach say in the dressing room?',
'That we let ourselves down, and the coach was right.','Heads up and go again.','Quite a lot, quite loudly.','That stays in the dressing room, unlike some things.'],
['Was it the batting or the bowling?',
'Both. The fielding, because we were all below par.','We lost a couple of key moments.','Yes, both of those.','Ask the selectors, who picked it.'],
['How do you lift a dressing room after that?',
'By being honest with each other.','By winning the next one.','One person at a time.','By getting out of this ground, for a start.'],
['Is anyone\'s place under threat after today?',
'That\'s for the selectors, not me.','Not mine.','Everyone\'s, every day, which is the job.','You\'d have to ask the people who pick the side.'],
['Do you think the toss mattered?',
'A bit. But we should have done better anyway.','We should still have won.','It mattered to the people who called it.','The pitch changed a lot.'],
['Did you get the tactics wrong?',
'We\'ll look at it honestly.','No, we just didn\'t execute them.','We had tactics and then we had a different day.','Our tactics were fine but our luck wasn\'t.'],
['Was that a bad day, or a sign?',
'A bad day. We\'ll learn from it.','A bad day. We\'ll bounce back.','A bad day, because signs are for roads.','A sign that we\'re due a big win.']
]},
final_lost:{g:'bad',q:[
['You lost the final. How do you pick yourself up?',
'Together, as a team, and it\'ll take time.','By getting back here and winning it.','I\'m still on the floor.','By remembering they needed luck to beat us.'],
['So close. What will you remember about today?',
'The fans, who were brilliant all day.','How close we were. That we\'ll finish it next time.','The bus journey home.','The decisions, mainly.'],
['A final lost against {opp}. Where did it slip?',
'In the moments that matter, {opp} were better.','One or two moments. We\'ll learn from them.','In the middle overs. I\'ll find it.','When their luck turned up, around halfway.'],
['You were applauded as runners-up. How did that feel?',
'Hard. But the fans have been brilliant.','Wrong, and we won\'t be runners-up again.','Like applause. But quieter.','Like being clapped for second place, which is no fun.'],
['Did nerves play a part?',
'It was a big occasion for all of us.','No, we were ready and just fell short.','Nerves play a part in everything.','We were calmer than them.'],
['Will you watch the replay?',
'Once, to learn from it.','I will, to see how we win it next time.','Not with the sound on.','Only the umpiring.'],
['What do you say to the people who travelled to {ground}?',
'Thank you and sorry we couldn\'t finish it for you.','Come back next year and we\'ll win it.','Drive safely.','You were louder than their fans and better behaved.'],
['Runners-up medal: in the drawer, or on the wall?',
'In the drawer. But I\'m proud of what we did.','In the drawer, until the winners\' one goes next to it.','In the drawer, with the others.','In a drawer, and {opp} can have the photos.'],
['Does this hurt more than you expected?',
'This group deserved more.','It hurts, and that will drive us.','About as much as I expected, which was a lot.','It hurts that it was {opp}.']
]},
form_cold:{g:'bad',q:[
['The runs have dried up. Are you worried?',
'A little. So I need to work harder.','No, they\'ll come back.','The runs went missing and I\'m looking.','Not as worried as the people who keep asking.'],
['It has been a lean spell. What are you working on?',
['B|My defence, so I earn the right to score.','W|My length, which has been too short.','The basics, every day in the nets.'],'I trust my game.','Mainly on not reading the papers.','My patience with questions like this.'],
['Is your place at risk?',
'Everyone\'s is. So I have to perform.','I\'ve done enough over time.','Every place is at risk. I\'ve looked into it.','Ask the people who would replace me.'],
['Have you talked to anyone about it?',
'The coaches, who\'ve been great.','I know what to do, so I don\'t need to talk.','You, now.','Not the press.'],
['Are you watching footage, or avoiding it?',
'Watching it, every ball, and it isn\'t fun.','Watching the good days, not the bad ones.','Watching it with my hands over my eyes.','Avoiding the footage you lot show.'],
['Does this happen to everyone, or just you?',
'Everyone, but that\'s no excuse.','Everyone and the good players come out of it.','Everyone. I\'ve asked around.','Everyone. But some of them hide it better.'],
['What would it take to turn it round?',
['B|One good innings, and a bit of luck.','W|One good spell and a bit of luck.','One good day, and a bit of luck.'],'One game is all I need.','About one good day.','A bowler having an off day, ideally.'],
['Is it technique, or is it in the head?',
'A bit of both. I\'m working on both.','It\'s just a bad run.','It\'s in the head, which is attached to the technique.','It\'s in the newspapers.'],
['Have you been back to your old coach?',
'They know my game better than anyone.','I know what\'s wrong.','I went back to the club, but the coach was at lunch.','My old coach doesn\'t read the papers, which helps.']
]},

comeback:{g:'self',q:[
['First game back after the {injury}. How did it feel out there?',
'Good to be back. The physios have done a great job.','Like I had never been away.','Like cricket, which was nice.','Better than the people who wrote me off expected.'],
['You\'ve been out with a {injury}. Were you worried about your place?',
'There are good players waiting.','No, I knew I\'d get it back.','I was worried about the {injury}.','The side hasn\'t looked the same without me.'],
['Back from the {injury}. Any twinges, or are we past that?',
'A few, but the physios are on top of it.','We\'re past that and I feel as good as ever.','One twinge. I\'m ignoring it.','None, ask their bowlers if they noticed.'],
['How hard was the rehab?',
'I owe the physios a lot.','Hard. But I came back stronger.','Hard, with a lot of stairs.','Harder than anything they threw at me today.'],
['Did you watch the games you missed?',
'Every one. The team did really well.','Yes. I could see where I\'d fit back in.','Some, from the sofa, with ice.','Yes. They missed me.'],
['Back at {ground}. Did you miss it?',
'It\'s good to see everyone again.','I did and I\'m back for good.','I missed the tea, but the rest was fine.','Not as much as the side missed me.'],
['Is the {injury} fully healed, or is that a question for the physio?',
'A question for the physio, who knows best.','Fully healed, or I wouldn\'t be here.','A question for the physio, who\'s over there.','Healed. The opposition will find out.'],
['What did you learn on the sidelines?',
'How much I love this game and this team.','That I want it more than ever.','Where the good seats are.','Who calls when you\'re injured. Who doesn\'t.'],
['How long did it take to trust it again?',
'A few weeks. The physios were patient with me.','About one ball and then I forgot about it.','Until today, about lunchtime.','Less time than it took the press to write me off.']
]},
rival_out:{g:'rival',q:[
['{rival} got you again. That\'s {outs} times now. Does {he} have your number?',
'{He} does at the moment. So I have to find a way.','For now. Numbers change.','{He} has it and I\'ll ask for it back.','{He} has my number and I have {his} average.'],
['{rival} says you "look nervous" against {him}. Response?',
'{He}\'s a fine player and I have to respect that.','I\'m not nervous, just patient.','I always look like this.','{He} looks nervous when I get past twenty.'],
['What\'s it about {rival}?',
'{He}\'s just very good, and credit to {him}.','Nothing I can\'t solve. I\'ll work it out.','{He} turns up. I walk off.','Luck. {He}\'s had plenty of it.'],
['Do you watch footage of {rival}, or does {he} watch footage of you?',
'I watch {him} and learn plenty.','Both. I\'ll be ready.','We both watch and neither of us enjoys it.','{He} watches me. {He} needs to.'],
['{rival} out of the attack, you\'re fine. {rival} on, you\'re gone. Coincidence?',
'No, {he}\'s had the better of me, simple as that.','For now, and that will change.','It\'s a pattern and I\'ve noticed it too.','Coincidence. {He} knows it.'],
['Will you change something against {rival}?',
'I\'ll have to. {He} keeps finding a way.','A small thing, and that will be enough.','My luck, ideally.','{He}\'ll run out of luck first.'],
['Did {rival} say anything when {he} got you?',
'A few words. {He} earned them.','I\'ll remember every one.','Goodbye, more or less.','More than {he} usually says when {he} bats.'],
['Is {rival} in your head now?',
'A little, if I\'m honest.','No, I\'m in {his}.','There isn\'t a lot of room in there.','{He} would like to be.']
]},


rival_win:{g:'rival',q:[
['You took {runs} off {rival} today. Was it personal?',
'No, I just played the ball, and {he}\'s still a fine bowler.','It was cricket and I was ready for {him}.','It was personal for one of us.','Ask {him}, since {he} looked like {he} took it personally.'],
['Is the {rival} rivalry getting to {him}?',
'You\'d have to ask {him}.','It looked that way today.','{He} seemed fine, apart from the scoreboard.','Something is getting to {him}. It\'s the ball.'],
['{rival} went for plenty today. Did you enjoy that?',
'It was a good day for me, and {he}\'ll be back.','I\'d been looking forward to it.','Most of it, but the running was hard work.','I enjoyed it more than {he} did.'],
['You looked like you had a plan for {rival}. Did you?',
'A simple one. It came off today.','I did, and I\'ll have another one next time.','Yes, written down, but I lost the paper.','Yes. {He} still hasn\'t worked it out.'],
['Was there a word exchanged with {rival} out there?',
'Just a nod at the end, out of respect.','A few. Mine were last.','One word each. We aren\'t big talkers.','{He} went quiet after the second boundary.'],
['Is that the end of {rival} having your number?',
'One day doesn\'t change much, and {he}\'s a quality player.','I\'ve changed the number.','I have a new number and I won\'t be giving it out.','{He} never had it. But {he} had a good week.'],
['Did you look at {rival} after the big one?',
'No, I just got on with the next ball.','Just once. So {he} knew.','I looked at the ball, which was more interesting.','I did, and {he} looked away first.'],
['Is this rivalry yours now?',
'It isn\'t about who owns it. I just want to win games.','Today it is. I want to keep it that way.','It\'s shared, like the pitch.','It was always mine, and {he} was just visiting.']
]},
rival_words:{g:'rival',q:[
['{rival} said this before the game: {quote} Your response?',
'{He}\'s entitled to {his} opinion, and my cricket can answer.','I heard it, and I\'ll answer on the field.','I read it. It was spelled correctly.','{He} talks a lot for someone with {his} average.'],
['Your rival {rival} has been talking about you. Want to talk back?',
'No, I respect {him} too much for that.','I\'ll talk in the middle, where it\'s louder.','I have a sore throat.','{He} should spend less time talking and more in the nets.'],
['{rival} keeps mentioning you. Do you read it?',
'I try to focus on my own game.','I read it, because I like being mentioned.','I read the first line. The rest looked similar.','I read it, and I\'ve never once mentioned {him}.'],
['{rival} told our paper you are "a fine {nation} player, but not a great one". Thoughts?',
'I\'m proud to be a {nation} player, and that\'s enough for me.','I\'m more than fine, and {he} knows it.','Fine is fine. I\'ll take fine.','That\'s high praise coming from {him}.'],
['Do you and {rival} speak off the field?',
'We get on fine, but it\'s a competitive game.','Now and then. But it\'s all business when we play.','We nodded once in a lift.','Not since {he} started giving interviews about me.'],
['Who started it, you or {rival}?',
'Neither of us, really, because it\'s just good competition.','{He} did, and I intend to finish it.','I wasn\'t there at the start because I came in later.','{He} did and {he}\'s regretting it.'],
['{rival} says {he} would rather bowl to you than to anyone else. Compliment?',
'I\'ll take it as one from a fine bowler.','I\'d rather face {him} than anyone too, so we agree.','It\'s nice to be wanted.','Tell {him} to check the scorecards first.'],
['Is the rivalry with {rival} good for the game?',
'It\'s good for both of us because it makes us better.','It\'s good for the game and good for me.','It sells papers, so it\'s good for you.','Good for the game, less good for {his} figures.']
]},
rival_show:{g:'rival',q:[
['The final, and {rival} in the other side. How much did that one mean?',
'{He} brings the best out of me.','These are the days I play for.','About a final\'s worth.','More than {he} will admit.'],
['You and {rival} in a final. Will you remember it?',
'It was a privilege.','It\'s the kind of day I live for.','I\'ll try and I have a good memory.','I will. But I\'m not sure {he}\'ll want to.'],
['Did you say anything to {rival} at the end?',
'Well played, and I meant it.','See you next time. I meant that too.','Something short, because we were both tired.','I didn\'t need to.'],
['The final, with {rival} watching every ball you played. How was that?',
'{He} doesn\'t give you anything.','I enjoyed it. I like an audience.','Like being watched, which is what it was.','{He} had a good view and I hope {he} learned something.'],
['Was the final about the trophy, or about {rival}?',
'The trophy, always, in a team game.','The trophy. {He} was just in the way.','The trophy, which is shinier.','{He} made it about {him} and I made it about the trophy.'],
['Is that the last chapter of you and {rival}?',
'{He} makes me a better player.','No, there are plenty more chapters.','I haven\'t read ahead.','That depends whether {he} wants another one.'],
['What did you see in {rival}\'s face today?',
'A competitor, the same as me.','Someone who knew I was ready.','A face, under a helmet.','Doubt, from about halfway.'],
['A final with {rival} in it. Better or worse?',
'The big players make the big games.','I want the best in the other side.','Busier.','Better for me, worse for {him}.']
]},

rival_next:{g:'rival',q:[
['The {stage} next, and {rival} in their side. Ready for {him}?',
'As ready as I can be against a fine player.','I\'ve been ready for weeks.','I\'ve packed my bag. So yes.','The question is whether {he}\'s ready for me.'],
['{rival} says {he} has been waiting for this {stage}. Have you?',
'We all have and it\'s a big game for both sides.','Since the draw came out.','I\'ve been waiting for lots of things, and this is one.','{He}\'s been waiting and I\'ve been practising.'],
['Who wins the {stage}: you or {rival}?',
'The better team on the day, not me or {him}.','My side. I want to be the reason.','One of us.','Me. {He} knows it.'],
['The {stage}, with {rival} at the other end. Sleeping well?',
'Not badly. The nerves are part of it.','Like a log.','Eight hours. I counted.','Better than {he} is.'],
['Is the {stage} about the trophy or about {rival}?',
'The trophy and the team.','The trophy. Beating {him} comes with it.','The trophy, since {rival} isn\'t going in the cabinet.','Everyone makes it about {him}, but it\'s about the trophy.'],
['Any message for {rival} before the {stage}?',
'Good luck and may the best side win.','See you out there. I\'ll be ready.','Bring a hat. It\'s meant to be sunny.','Enjoy the build-up and I\'ll take the result.'],
['{rival} in the {stage}. Is that the match you have been waiting for?',
'Every big game is special. {He} makes it bigger.','Yes, these are the games I want.','It\'s the next one. So yes.','I\'ve been waiting for {him} to turn up in a big one.'],
['The whole country is talking about you and {rival} in the {stage}. Are you?',
'We\'re talking about our plans.','I like the attention.','I\'m talking to you. So yes.','Not as much as {he} is.']
]},
rival_first:{g:'rival',q:[
['You finally got {rival} out. How did that feel?',
'It took a long time against a fine player.','I always knew it would come.','Like a wicket. But more so.','Like it should have happened a long time ago.'],
['First time you have dismissed {rival}. Did you say anything to {him}?',
'Well played, after {he}\'s had the better of me for a while.','Just "first of many", quietly.','I said "out" and the umpire agreed.','I waved. But {he} didn\'t wave back.'],
['Was getting {rival} out the plan all along?',
'The plan was to win the game and {his} wicket helped.','For months, and today it worked.','It was on the list, near the top.','It was the easy part of the plan, in the end.'],
['You celebrated getting {rival} quite loudly. Fair?',
'Maybe too loudly, and I got carried away.','I\'d waited a long time.','I celebrate everything loudly, as the neighbours will tell you.','{He} celebrated louder when {he} got me.'],
['How long have you waited to get {rival}?',
'A long time, and {he}\'s made me work for it.','Too long. It won\'t be as long next time.','A few seasons. I kept the receipts.','Longer than {he} will last against me now.'],
['{rival} walked off without looking at you. Did you notice?',
'I was too busy with the team.','It told me plenty.','I noticed the back of {his} helmet.','{He} usually has plenty to say.'],
['Is that wicket going on the wall?',
'It\'ll go in the scrapbook.','Right in the middle of it.','The wall is full. So it\'s going on the fridge.','It\'s going where {he} can see it.'],
['What did the dressing room say about getting {rival}?',
'They were happy for me because they know what it took.','They said "about time" and they were right.','Well bowled, mainly.','They had been waiting longer than I had.']
]},
rival_revenge:{g:'rival',q:[
['Was that innings for {rival}?',
'It was for the team and {he} just happened to be there.','I owed {him} one.','It was for the scorebook, and {rival} can read it.','Every run of it.'],
['{rival} had the better of you last time. Not today. Personal?',
'No, that\'s just how the game goes, up and down.','I don\'t like losing to anyone.','Professional, with a bit of personal.','I hope {he} took it that way.'],
['How sweet was that, after what {rival} did to you?',
'Nice. But {he}\'ll be back at me next time.','I\'d been waiting.','About two sugars.','Sweeter than anything {he} has done to me.'],
['Did {rival} have anything to say today?',
'Then a handshake at the end, which was good.','That says it all.','{He} said less than usual, and I noticed the quiet.','Not after the first hour.'],
['The tables turned on {rival}. Do they stay turned?',
'Not for long. {He}\'s too good.','I\'ve worked it out now.','They\'re turned for now. Ask me again next match.','They stay turned. {He} knows it.'],
['Revenge on {rival}: a dish best served at what temperature?',
'I wouldn\'t call it revenge, just a good day.','Hot, straight out of the middle.','Room temperature on a warm day.','Any temperature, as long as {he} has to eat it.'],
['Did you think about the last time while you were out there?',
'It helped me concentrate.','It kept me going.','Only between overs.','I thought about it more than {he} wanted me to.'],
['Is that the end of the {rival} chapter, or the start of a new one?',
'A new one, I hope, with a great opponent.','A new one. I\'m writing it.','A chapter. But I\'ve lost the page number.','The start of a new one, with a better ending for me.']
]},
rival_drop:{g:'rival',q:[
['You dropped {rival}. What happened?',
'My fault, and I should have caught it.','It happens. But I take those normally.','It went in and then it came out.','It was a hard chance and {he} wouldn\'t have caught it either.'],
['{rival} says your catching is "a gift". Response?',
'{He}\'s right today and I\'ll put it right.','One drop. I\'ll catch the next one off {him}.','I\'m a generous person.','{He} needed a gift. {His} batting needed the help.'],
['Of everyone to drop: {rival}. How does that feel?',
'Bad. I\'m sorry to the bowler.','It stings, but I\'ll make it up to the side.','Like dropping anyone else, but louder.','{He}\'ll enjoy it, since it\'s about all {he} had today.'],
['Did {rival} say thank you?',
'Not in words. But {he} said it with the bat.','{He} won\'t get the chance again.','I didn\'t hear one, as I was looking at the grass.','{He} should, since {he} needed it.'],
['How much did the drop of {rival} cost?',
'Too much. That\'s on me.','Some runs. We\'ll get them back.','It\'s in the book.','Less than {he} thinks it did.'],
['Did you look at {rival} after it went down?',
'No, I looked at the bowler and apologised.','Yes, so {he} knew it wouldn\'t happen again.','I looked at my hands first.','Yes. {He} looked very relieved.'],
['Will you be dreaming about that drop?',
'I hate letting the side down.','No, I\'ll be dreaming about the next one I take.','I don\'t dream, I just sleep.','No, {he} will be dreaming about the luck.'],
['Was it the sun, the wind, or {rival}?',
'Me, and no one else.','The wind moved it late.','The sun, which was in the sky.','Not {rival}, who hit it straight up.']
]},
rival_hundred:{g:'rival',q:[
['That\'s {n} runs off {rival} now. Do you enjoy facing {him}?',
'I enjoy the contest and {he}\'s always a challenge.','I see the ball well against {him}.','I enjoy the runs and the facing is all right.','More than {he} enjoys bowling at me.'],
['{n} runs off {rival} in all. Does {he} dread you?',
'{He}\'s had plenty of success too.','Ask {him}. But I would.','I haven\'t asked and we don\'t chat.','The numbers say {he} should.'],
['Is {rival} your favourite bowler to face?',
'There are no favourites and they\'re all hard.','One of them. I like {his} pace onto the bat.','In the top few, after the bowling machine.','At the moment, yes, by a distance.'],
['You\'ve taken {n} off {rival}. Should {he} stop bowling to you?',
'No, {he}\'ll get me eventually, as good bowlers do.','That\'s up to {his} captain. But I hope not.','That\'s between {him} and {his} captain.','It would save {him} a lot of trouble.'],
['What\'s it about {rival}\'s bowling that suits you?',
'I\'ve just been lucky.','I pick {his} length early, which is half of it.','It comes towards me, which helps.','It arrives at a nice height, every time.'],
['Do you prepare differently for {rival}?',
'{He}\'s too good not to.','No, I just make sure I\'m switched on.','I have a coffee, the same as for anyone.','No, {he} prepares differently for me.'],
['{rival} says {he} has "a plan" for you. Has {he}?',
'I\'m sure {he} has. So I\'ll have to be ready.','I have one for {him} too.','Everyone has a plan. Mine is to watch the ball.','If {he} has, it\'s well hidden.'],
['Will {rival}\'s captain keep bowling {him} at you?',
'I\'d think so, with {him} their best bowler.','I hope so.','The captain has a phone, ask the captain.','If they want to lose, yes.']
]},
duel_won:{g:'rival',q:[
['You won the duel with {rival} today. Was that the plan?',
'The plan was to win the game and the duel was part of it.','Yes. It worked the way I wanted.','It was on the list, and I ticked it.','It was the plan, and {he} didn\'t seem to have one.'],
['{rival} came at you and you saw {him} off. Satisfying?',
'Satisfying, but {he} made me work very hard.','That\'s what I train for.','Quite, and I\'ll have a sit down.','{He} came hard and went home early.'],
['You had {rival}\'s measure today. What clicked?',
'I stayed patient. It could easily have gone {his} way.','I read {him} from the first ball.','My knees. But it worked.','I worked {him} out. It didn\'t take long.'],
['Did {rival} say anything after the duel?',
'A handshake and well played, which was good of {him}.','{He} knew.','I think {he} said goodbye. But it was quiet.','Nothing, for once.'],
['Round to you against {rival}. Is it over?',
'{He}\'ll be back stronger.','This round is, and I\'m ready for the next.','This round is, and I heard the bell.','It\'s over when {he} admits it.'],
['Was {rival} as good as you expected today?',
'Better. So I had to be at my best.','Good. But I was better.','About as good as I\'d expected.','Not today, no.'],
['What was the key moment against {rival}?',
'Getting through the first few overs, where I rode my luck.','The first contest, which I won and never looked back.','The one where it went my way.','When {he} started trying too hard.'],
['How much did beating {rival} today mean to the dressing room?',
'A lot, but it was a team win more than anything.','They know how big {he} is to their side.','They clapped, so something.','No one in there likes {him} much.']
]},
duel_lost:{g:'rival',q:[
['{rival} won the duel today. What do you do about {him}?',
'Learn from it. {He} was better today.','Come back stronger next time.','Go home and think about {him}.','{He} got lucky on a good day for {him}.'],
['Is {rival} in your head?',
'{He}\'s a fine player.','I have a plan for {him} now.','Only on the days {he} plays.','No. But I\'m clearly in {his}, the way {he} talks about me.'],
['{rival} had your number again. Is it the length?',
'{He} bowls a very good length to me.','It\'s a length I can handle. But I didn\'t today.','It\'s the length and the line, and {him}.','It\'s the luck and the length is fine.'],
['What will you change for next time against {rival}?',
'A few things. I\'ll work on them with the coaches.','Very little, as I was close today.','My shirt, which is unlucky.','The result.'],
['Did {rival} say anything to you out there?',
'A few words, nothing that wasn\'t fair.','I\'ll save my answer for next time.','Something about the weather.','Too much, as usual.'],
['Is {rival} better than you right now?',
'Today {he} was. I have to accept that.','Today, not over a career.','Right now, possibly, but ask me later.','Ask me again when {he} has played a few more.'],
['Do you watch {rival} on TV?',
'There\'s plenty to learn.','Only to see where I can get {him}.','Only when nothing else is on.','I switch over.'],
['How do you get past {rival}?',
'Patience.','I know how, and I just have to do it.','With a lot of difficulty.','Wait for {him} to get tired, which doesn\'t take long.']
]},
sel_race:{g:'selection',q:[
['{selr} is after your place. Do you look at {selr.his} scores?',
'{selr} is a fine player and deserves the talk.','No, I look at mine, and they\'re good.','I look at all the scores, and there are a lot of them.','I\'ve looked and they\'re fine.'],
['The selectors are comparing you with {selr}. Is that pressure?',
'It\'s healthy and it makes us both better.','No, I like the comparison.','It\'s a comparison and that\'s all it is.','Only for one of us.'],
['{selr} scored runs again this week. Did you notice?',
'I did. Good for {selr}.','I also noticed mine.','It was in the paper, on page nineteen.','I noticed who they were against.'],
['Is there room for you and {selr} in the same side?',
'It\'d be good for the team.','Yes, as long as I\'m in it.','There are eleven places. So maybe.','There\'s room for me.'],
['Do you and {selr} get on?',
'Very well, with no bad blood at all.','We get on fine. But we both want the same thing.','We once shared a taxi, and it went fine.','Well enough, until the team is picked.'],
['Who should get the spot: you or {selr}?',
'That\'s for the selectors and I\'ll respect it.','Me. I think the numbers say so.','One of us. I\'d go with me.','Look at the numbers, then pick up the phone.'],
['Does the {selr} debate keep you up at night?',
'No, I just focus on my own cricket.','I sleep fine.','The neighbour\'s dog keeps me up, not {selr}.','It might keep {selr} up.'],
['What does {selr} have that you don\'t?',
'Plenty of talent. {selr} is a fine player.','Nothing I\'m worried about.','A different name, mainly.','A better agent.']
]},
bogey:{g:'bad',q:[
['{opp} again. You\'ve never beaten them. Why?',
'They play well against us. So we need to be better.','Never is a long time. It\'s about to end.','We keep scoring fewer runs, and I\'ve noticed.','Luck. Theirs runs out soon.'],
['Is {opp} in your head now?',
'Maybe a little. We have to deal with it.','No, we\'re coming for them.','Only on the days we play them.','We\'re in theirs, but they don\'t know it yet.'],
['What\'s it about {opp}?',
'They\'re a very good side and credit to them.','Nothing we can\'t solve.','They turn up and beat us, as a habit.','Their luck and some interesting umpiring.'],
['Do you dread the {opp} fixture?',
'No, we look forward to the challenge.','No, I circle it on the calendar.','I dread the traffic on the way there.','They should dread it. It\'s coming.'],
['Will you ever beat {opp}?',
'We\'ll keep working at it.','Yes. Soon.','At something, eventually.','Sooner than they think.'],
['Is there something about how {opp} play that you can\'t solve?',
'They\'re disciplined and we have to match that.','No, we\'ve solved it, and we just have to do it.','There\'s something and we\'re looking for it.','Only how they keep getting away with it.'],
['{opp} again. Same story. Same answer?',
'Same answer. We have to be better.','New answer and next time we win.','Same answer, and I have it written down.','Same story, but a different ending is coming.'],
['Is there a curse on this fixture?',
'No, they\'ve just been better.','No. If there is, we\'ll break it.','There might be, and I\'d like it checked.','Only if you believe {opp}\'s press releases.']
]},
bogey_broken:{g:'good',q:[
['A first win over {opp}. The monkey is off your back. Was it heavy?',
'It\'s a great feeling for the whole group.','Heavy, but we were always going to put it down.','It had been eating well.','Not as heavy as {opp} made it sound.'],
['You have finally beaten {opp}. What changed?',
'We stuck at it. The luck went our way.','We stopped worrying about them.','The result, mainly.','Nothing on our side, but their luck finally ran out.'],
['Beating {opp} at last. How did the dressing room celebrate?',
'A team song and a lot of hugs.','Quietly, like we expected to win.','Loudly and then we ran out of songs.','Loud enough for {opp} to hear it on their bus.'],
['Is the {opp} jinx gone for good?',
'One win at a time. They\'ll want it back.','Gone. It isn\'t coming back.','It\'s gone, but I didn\'t see it leave.','It was never a jinx and they were just lucky.'],
['Did you think it would ever happen against {opp}?',
'We hoped. We kept working.','It was a matter of time.','I thought it might, eventually.','They were never as good as their record.'],
['What will you say to {opp} next time?',
'Good luck. It\'s always a tough game against you.','See you again. We\'ll be ready.','Hello, and well played.','The scorebook will say it.'],
['Who deserves the credit for finally beating {opp}?',
'Everyone, in a team performance.','The whole side, me included.','Whoever scored the runs.','{opp}\'s selectors, a bit.'],
['How long has this one been coming?',
'A while. So it\'s all the sweeter.','Since the last time, when we knew it was close.','A few seasons, give or take a winter.','Longer than it should have.']
]},
sel_push:{g:'selection',q:[
['There are calls for you to be in the {nation} squad. Are you ready?',
'I just want to keep performing for my side, and the rest will follow.','I\'m ready and I\'ve been ready for a while.','My bag is always packed.','I\'ve been ready longer than the selectors have been looking.'],
['The selectors were in the stand today. Did you know?',
'No, and I\'m glad I didn\'t.','I did and I hope they enjoyed it.','I didn\'t, as I was looking at the ball.','About time.'],
['Is this the season you get picked for {nation}?',
'That\'s up to the selectors and I just want to keep performing.','I believe it is.','It\'s a season, so maybe.','It should have been last season.'],
['Have the selectors been in touch?',
'No. That\'s fine, so I\'ll keep working.','Not yet. But they\'ll be.','My phone is on, which is all I can do.','Not that I know of, so maybe they lost my number.'],
['If the call comes, are you ready for that level?',
'I\'d give it everything.','Yes, and I\'d win games for {nation}.','I\'ll answer if they call.','More ready than some of the people already there.'],
['What do you need to do to get picked?',
'Keep performing and keep learning.','More of the same, since it\'s working.','Get a phone call, mainly.','I think I\'ve done it. So ask them.'],
['The papers say you are knocking on the door. How hard?',
'I\'m just trying to play well.','Hard enough to be heard.','I don\'t want to break it.','The door seems to be locked.'],
['Do you think about {nation} when you\'re batting?',
'No, I just think about the next ball.','It drives me on.','I think about the ball, which is closer.','I think about the selectors, in case they are watching.']
]},
sel_fringe:{g:'selection',q:[
['Are you worried about your place in the side?',
'You always worry, so I have to perform.','No, I know what I bring.','I worry about lots of things. That\'s one.','I\'d be worried about some of the others first.'],
['The papers say this could be your last game for a while. Thoughts?',
'The papers might be right. So I have to earn it.','The papers have been wrong before.','I don\'t read the papers.','The papers aren\'t picking the side.'],
['Do you feel the selectors are watching every ball?',
'They should be. That\'s their job.','I want them to see what I can do.','I hope they blink now and then.','I hope they watch every ball of the others too.'],
['Is the pressure of the place getting to you?',
'A little. But that\'s the level.','No, pressure is what I play for.','Pressure is everywhere. So I\'ve stopped noticing.','Not as much as it gets to you lot.'],
['Have the selectors said anything to you?',
'Just to keep working, which is fair.','They\'ve been supportive because they know what I can do.','They said hello and it was friendly.','Not to me, since they seem to talk to you first.'],
['Do you need runs next game?',
'I need to contribute, however I can.','I want runs every game, not just the next.','Everyone needs runs in this game.','I need a better pitch than the last one.'],
['How do you play with your place on the line?',
'One ball at a time. Try not to think about it.','The same way, trusting my game.','With a bat, the same as usual.','Better than most.'],
['Do you read what\'s written about your place?',
'I try not to. I focus on the cricket.','I know where I stand.','Only the crossword page.','I read it, and I remember who wrote it.']
]},
sel_back:{g:'selection',q:[
['How did it feel to be dropped?',
'It hurt. But I understand the decision.','Wrong, and I\'ll prove that.','Like being dropped, which I don\'t recommend.','Like a decision made by people who didn\'t watch.'],
['What did the selectors tell you when they left you out?',
'To keep working. I will.','That the door is open, so I\'m walking back through it.','They told me the team, and I wasn\'t in it.','Not much that made sense.'],
['Was it the right call to drop you?',
'They made the call and I have to respect it.','No. My next few games will show it.','It was a call and they made it.','Look at who they picked instead.'],
['What do you need to do to get back in?',
'Perform every week and make it hard for them.','What I\'ve always done, which is play well.','Get picked, mainly.','Wait for them to realise.'],
['Were you surprised to be left out?',
'A little. But I understand why.','I didn\'t think I deserved it.','I was surprised and then I was less surprised.','Nothing the selectors do surprises me now.'],
['Have you spoken to the chairman of selectors?',
'It was a fair conversation.','Yes, and I told them I\'d be back.','We spoke, mainly about the weather.','I tried. But the chairman was busy.'],
['Did you see the team sheet before or after everyone else?',
'Before. They did it properly, which I appreciate.','Before. I plan on being back on it soon.','At about the same time, on my phone.','After, which tells you something.'],
['Is being dropped a wake-up call?',
'I have to be better.','I was already awake, and I\'ll show them.','I\'m a light sleeper. So not really.','It should be a wake-up call for the selectors.']
]},
persona:{g:'self',q:[
['People are calling you "{persona}". Fair?',
'People can call me what they like.','I wouldn\'t argue with it.','It\'s a name and I\'ve had worse.','Fairer than what I call some of them.'],
['You have a reputation now: "{persona}". Do you read the papers?',
'I try to stay out of it.','I read the back pages, since I\'m usually on them.','I do the puzzles, because they\'re less personal.','I read them and they read me, which is fair.'],
['Is "{persona}" the real you, or the press conference you?',
'The real me is a lot more boring.','It\'s all me.','There\'s only one of me, as far as I know.','You\'ll never know.'],
['Your team-mates call you "{persona}" now. Did you know?',
'I didn\'t, so I\'ll have a word.','I did and I like it.','They call me lots of things.','They call me worse in the dressing room.'],
['"{persona}". Would you put it on a T-shirt?',
'No, I\'d put the team badge on it.','Yes. It would sell.','Only in a small font.','A fan already has, without asking.'],
['Did you set out to be "{persona}"?',
'No, I just answer the questions honestly.','No, but I\'ll take it.','I set out to play cricket and this happened on the way.','No, you lot made it up.'],
['Does "{persona}" help you, or get in the way?',
'It doesn\'t matter much, since the cricket is what counts.','It helps. The opposition read the papers too.','It sits on the shelf and doesn\'t do much.','It gets in your way more than mine.'],
['If you could choose a nickname, would it be "{persona}"?',
'I\'d let the team choose.','Close enough.','I\'d choose my name.','I\'d choose one you can\'t spell.']
]},
captaincy:{g:'self',q:[
['Would you like to captain {team} one day?',
'If the time is right, it would be an honour.','Yes. I think I\'d be good at it.','If no one else wants it, one day.','Some days I think I already am.'],
['Are you a leader in this dressing room?',
'I try to help where I can, and there are plenty of leaders.','Yes, by performing.','I lead the queue for lunch.','One of us has to be.'],
['Do the younger players come to you for advice?',
'I learn as much from them.','All the time. I\'m happy to help.','They ask me what time the bus leaves.','More than they go to the coaches.'],
['If you were captain, what would you change?',
'The side is in good hands.','A few things. We\'d win more.','The lunch menu, first.','Plenty. But I\'ll save it for the interview.'],
['Have you ever captained a side?',
'At school, and I loved it.','Yes. We won most of the time.','A school side, and we lost the toss a lot.','Yes, and no one questioned my calls.'],
['What makes a good captain?',
'Someone who looks after the people around them.','A captain who takes the big decisions and owns them.','Calling heads or tails correctly.','A captain who doesn\'t listen to the press box.'],
['Are you a captain who talks or a captain who does?',
'I\'d like to think I do.','Both. But mostly I do.','I talk. Then I do.','I do and then I talk about it.'],
['Would the armband change you?',
'I\'d stay the same person.','It would make me better.','It would change my sleeve.','It would change the results.']
]},

capcall:{g:'captain',cap:true,q:['{capq}']},
silence:{g:'self',q:[
['You\'ve said nothing to us for weeks. Is this a boycott?',
'No, I just prefer to let the cricket talk.','No, I had nothing to say until now.','It was a long pause, and it\'s over now.','It was a holiday, from you.'],
['You keep saying "no comment". Is something wrong?',
'Nothing is wrong. I\'m just a private person.','I didn\'t need to say anything.','It was a phase.','Something was wrong with the questions.'],
['Have we upset you?',
'You have a job to do.','You couldn\'t upset me if you tried.','A little, with the tea question.','Some of you, and you know who you are.'],
['Your silence is a story now. Do you know that?',
'I didn\'t mean it to be, sorry.','The stories about my cricket are better.','It\'s a short story.','Then I\'ve given you more than usual.'],
['Will you ever talk to us again?',
'I\'m talking now.','When I have something worth saying, like today.','I\'m doing it now.','Depends on the questions.'],
['Is the silence a tactic?',
'No, I just wanted to focus on the cricket.','If it was, it worked.','It was quiet, but I wouldn\'t call it a tactic.','It worked on you lot.'],
['The fans want to hear from you. Anything at all?',
'Thank you for the support, which means everything.','Keep coming. The best is still to come.','Hello.','The fans hear from me every time I play.'],
['Is there something you want to say, but not here?',
'No, everything is fine.','Everything I want to say, I say out there.','Yes. But it\'s about parking.','Not to you.']
]},
hero:{g:'world',q:[
['{hero} retired this week. What did {he} mean to you?',
'{He}\'s the reason I picked up a bat.','{He} showed me what was possible, and now I want to go further.','I had the poster.','A lot, though {he} went on a bit long.'],
['You grew up watching {hero}. Now {he} has gone. Thoughts?',
'The game will miss {him} and I know I will.','I\'ll volunteer to take over.','Great player, and I hope {he} enjoys gardening.','Good timing for some of us who want the attention.'],
['Did you ever bowl to {hero}?',
'Once, and {he} hit me everywhere.','Once, and I got {him} out, and I still have the ball.','Once. {He} was polite about it.','No, lucky for {him}.'],
['What\'s your favourite {hero} memory?',
'Watching {him} on TV with my family, on the sofa.','Sharing a field with {him} and holding my own.','The time {he} waved, maybe at me.','The highlights, since the rest was a bit slow.'],
['{hero} has retired. Who takes over now?',
'There are plenty of good young players about.','I\'d like to think it\'s me.','Whoever wears that shirt next.','Whoever is better than {him}, which is a few of us.'],
['Did {hero} ever give you any advice?',
'Once, to enjoy every game, and I try to.','Yes, to back myself, and I do.','{He} told me where to park.','Yes, and I didn\'t take it.'],
['Is the game poorer without {hero}?',
'Much poorer. {He} was one of the greats.','For now, but the rest of us will fill the gap.','Slightly, by one player.','Not for long.'],
['You had {hero}\'s poster on your wall. Is it still there?',
'It\'s staying.','Mine will be next to it one day.','It is. But it\'s quite faded.','It came down when I started playing against {him}.']
]},

promise_kept:{g:'good',q:[
['Last time you promised a big one. You delivered. Told you so?',
'No, I was just pleased to back it up.','Told you so.','I said it and then I did it, in that order.','You didn\'t believe me, which is the fun bit.'],
['Last time you told me: "{said}" Today: {line}. Smug?',
'Not smug, relieved.','I earned it.','I\'m pleased and this is my pleased face.','Smug is for people who are surprised, and I expected this.'],
['You said you would come good, and you have. Was there ever a doubt?',
'There\'s always doubt in cricket.','Not in my head.','Not that I noticed.','Only among the people who doubted me.'],
['Last week: "{said}" This week: {line}. Do you plan these things?',
'No, I just try to do my job.','I plan to play well, every week.','I plan lunch and the rest just happens.','I plan them, and you just write them down.'],
['Promise kept. Are you making another one?',
'No, I\'ll keep my head down this time.','There\'s more to come.','I\'ll make one when I need one.','Yes, and the next side can read it too.'],
['You backed yourself last time and today you showed it. What do you say to the doubters?',
'They\'re entitled to their view.','It helps me.','Hello, nice to see you again.','I\'d say it. But they\'ve gone quiet.'],
['Last time you said "{said}" We wrote it down. We\'re crossing it off.',
'Thank you. I\'m glad I could back it up.','Get a new page ready.','Use a good pen.','You might need a bigger list.'],
['Do you enjoy proving us wrong?',
'I enjoy helping the team and the rest is noise.','Very much.','It\'s a hobby.','It\'s the easiest part of the job.']
]},
promise_broken:{g:'bad',q:[
['Last time you promised a big performance. Today: {line}. Comment?',
'I didn\'t deliver, and I\'ll take that.','It\'s coming and one game doesn\'t change that.','Today was smaller than promised.','I promised a big performance, not a date.'],
['Last time you told me: "{said}" Today: {line}. Still standing by it?',
'I\'ll be more careful what I say.','Every word.','I\'m standing, so yes.','Yes. But you\'ll have to wait a bit longer.'],
['You said big things last time. Today was small. Fair?',
'I have to back my words up.','Fair today, but not over a season.','It was quite small.','Small for me is still big for some.'],
['Last week: "{said}" This week: {line}. Do you regret saying it?',
'I should let the cricket talk.','No, I still believe it.','I regret the timing.','No, I regret that you wrote it down.'],
['Will you make any more promises?',
'Not for a while.','Yes. I\'ll keep the next one.','Only small ones.','Yes. You\'ll still write them down.'],
['You backed yourself loudly last time. Is that pressure now?',
'That\'s my own fault.','No, I like pressure.','It\'s pressure, and I said it loudly.','Only in this room.'],
['Last time you said "{said}" We wrote it down. Do you want it back?',
'Yes please. I\'ll keep it quieter next time.','Keep it. You\'ll need it soon.','Keep it, as I have a copy.','Frame it. It\'ll be right soon enough.'],
['Was it a mistake to talk it up?',
'I\'ll keep it simple from now on.','No, I back myself, always.','It was a mistake to talk.','The mistake was today, not the talking.']
]},
sel_reply:{g:'selection',q:[
['The chairman of selectors says your comments were "noted, in pencil". Do you regret them?',
'I should have chosen my words better.','No, I meant them, and my form backs them up.','Pencil is fine, and it\'s easy to rub out.','Pencil suits them. They keep changing their minds.'],
['The selectors have responded to what you said. Have you read it?',
'I have and I respect their view.','I have, and it changes nothing for me.','I\'ve read it and it was short.','I read it. I expected better.'],
['Have you spoken to the chairman since your comments?',
'Yes. We cleared the air.','We both know where we stand.','The chairman is hard to find.','No, but the chairman knows where I am.'],
['The selectors called your comments "unhelpful". Your response?',
'Fair enough. I\'ll let my cricket talk.','My performances are helpful and that\'s what matters.','I\'ll try to be more helpful.','Leaving me out is unhelpful too.'],
['Do you think you have damaged your chances?',
'I\'ll work hard to show them.','No, performances pick teams.','Maybe slightly, around the edges.','If they pick on comments, that says more about them.'],
['Was it wise to talk about the selectors like that?',
'Maybe not. But I spoke from the heart.','It was honest and I stand by honest.','Wise is a strong word.','It needed saying.'],
['Would you say it again?',
'Probably not in those words.','Yes, every word.','I\'d say it more slowly.','If they\'re still not listening, louder.'],
['The chairman says his door is "open, but squeaky". Will you knock?',
'Yes, I\'ll knock and have a proper chat.','I\'ll knock, and then I\'ll make my case.','I\'ll bring some oil.','I\'ve knocked, and no one answered.']
]},
rival_reply:{g:'rival',q:[
['{rival} has answered your comments. {He} says you "talk a better game than you play".',
'{He} may have a point, so I\'ll let my cricket do it.','My numbers say otherwise.','I talk quite well, to be fair.','{He} would know about talking.'],
['{rival} has responded to what you said. Have you seen it?',
'I have, and fair enough, because it\'s all part of it.','I have, and it didn\'t keep me up.','I saw it and it was a lot of words.','I saw it, and {he} must have had help writing it.'],
['{rival} says your comments were "cheap". Fair?',
'Maybe, so I\'ll keep it to the cricket.','Honest isn\'t cheap.','Everything is cheap if you wait for the sales.','{His} wicket is cheaper.'],
['Is this getting out of hand with {rival}?',
'It should stay on the field and I\'ll make sure of that.','No, it\'s good competition.','No, it\'s all in hand, and I\'ve checked.','Only for {him}.'],
['{rival} says {he} will "let the cricket do the talking". Will you?',
'Yes, which is the right way.','Mine has been talking all season.','The cricket talks more than I do.','I hope {his} cricket has something to say, then.'],
['Did you expect {rival} to answer back?',
'I did and that\'s fair.','I did and I\'m ready for the next bit.','I expected something, and this was it.','I expected it to be better.'],
['Is this war of words good for you, or for {rival}?',
'For neither of us. We should just play.','For me. I\'m winning it.','For the papers, mainly.','For {him}. It\'s the only thing {he}\'s winning.'],
['{rival} called you "a lot of noise". Anything to add?',
'No, I\'ll keep it quiet from here.','Noise that wins games.','Not much, to keep the noise down.','{He} would know, and {he} makes plenty.']
]},

qualified:{g:'final',q:[
['You\'re going to the {wc}. What does that mean to {nation}?',
'The whole country has been behind us.','It means we belong there. We always did.','It means a lot of very early flights.','It means the big teams have to play us now.'],
['The semi-final was the one that mattered. How did it feel at the end?',
'Relief first, then a great deal of hugging.','Like the start of something big for us.','Tired and then very loud.','Like a formality we had to get through.'],
['There\'s still a final to play. Does it matter now?',
'It does, and we want to go there as winners.','We want the place and the final.','It matters to the people who like finals.','It matters more to them than to us.'],
['Who do you want to face at the {wc}?',
'We\'ll prepare properly for whoever we get.','The best side there, why not.','A side with a slow bowler, ideally.','Anyone who thinks we are there to make up the numbers.'],
['How long has {nation} waited for this?',
'Too long, and this one is for everyone who waited.','Long enough. We won\'t be waiting again.','About four years, give or take a rain delay.','Longer than it should have, ask the selectors.'],
['What did the dressing room do when the last wicket fell?',
'We sang, badly, and then we thanked the staff.','We celebrated like we expected it, because we did.','One of us cried into a kit bag.','We made more noise than the other lot did all week.'],
['Is the qualifier harder than the {wc} itself?',
'It might be, since no one gives you anything in it.','It is, so the {wc} should feel easier.','It\'s certainly longer. It took us all season.','For us it was the warm-up.'],
['What\'s the first thing you will do now?',
'Ring my family and tell them to book the flights.','Start getting ready to win the thing.','Sleep and then sleep again.','Remind everyone who wrote us off.']
]},

final_next:{g:'final',q:[
['The final is next. How are you sleeping?',
'Not brilliantly, but that\'s part of a final.','I\'m ready.','Horizontally.','Better than the other lot.'],
['One game for the trophy. What\'s the mood like?',
'Calm, and everyone is looking after each other.','Confident, and we know we\'re good enough.','Fine, and there are biscuits.','Better than in their camp, from what I hear.'],
['Who\'s their biggest danger in the final?',
'They have plenty and we respect every one of them.','We have a plan for whoever it is.','Whoever has the ball, usually.','No one I\'ll lose sleep over.'],
['Have you thought about lifting it?',
'There\'s a game to win first.','Every night this week.','I\'ve thought about how heavy it is.','I have and I\'ve thought about their faces.'],
['What\'s the plan for the final: same as always, or something special?',
'Same as always, trusting what got us here.','Same as always, since it\'s been good enough all season.','Same as always, with a nicer shirt.','Something special, and they\'ll find out tomorrow.'],
['How do you keep the nerves down before a final?',
'Talk to the team and keep it normal.','I don\'t get nervous, just excited.','I count the stumps. There are always six.','I leave the nerves to the other side.'],
['The trophy is on the table. Do you want to touch it?',
'Not until we\'ve earned it.','Tomorrow, when it\'s ours.','There\'s a man in white gloves watching, so no.','I\'ll touch it tomorrow and they can look at it today.'],
['Is this the biggest game of your career?',
'So far, and I feel lucky to be in it.','So far. I want plenty more like it.','It\'s the next one, which makes it the biggest.','For them, maybe, but I\'ve played in big games.'],
['What would winning the final mean to {town}?',
'They\'ve supported me since I was a kid.','A party, and they should start planning it.','A busy weekend at the club.','More than any final the other lot have won.'],
['Do you have a lucky routine for finals?',
'Nothing special, because I just do what I always do.','I don\'t need luck because I prepare.','Same breakfast, same socks, same everything.','My routine is winning them.'],
['Who do you call the night before a final?',
'My family, who talk about anything but cricket.','My old coach, to say we will win it.','Nobody, because I go to bed at nine.','Nobody, because they\'re the ones who need the phone calls.']
]},


veteran:{g:'self',q:[
['{seasons} seasons now. What keeps you going?',
'The people around me. I still love a net session.','I\'m still one of the best in the side. Simple as that.','An alarm clock.','Being better than the ones trying to replace me.'],
['That\'s {matches} matches. Does your body tell you the number?',
'Most mornings, yes.','It tells me I\'m fit. I listen to that bit.','It tells me in the car park, getting out of the car.','Less than it tells some of the younger ones.'],
['{cruns} career runs. Do you ever look at the total?',
'Only when someone like you reads it out.','I look at it and want more.','I know it has a comma in it.','I look at it when people say I\'m finished.'],
['{cwkts} career wickets. Which one do you remember best?',
'The first one. My dad still has the ball.','The next one, I hope.','The one where the batter tripped over.','Ask the batters. They remember them all.'],
['You\'re {age}. How long can you keep doing this?',
'As long as I\'m helping the side.','Longer than you think.','Until my knees send a letter.','Longer than the people asking.'],
['Some of your team-mates were at school when you started. Do they ask for advice?',
'Now and then. I\'m happy to help.','They should. Most of them do.','They ask where the good parking is.','The clever ones do.'],
['Is there one thing left you still want to win?',
'Whatever the next trophy is. I\'m not fussy.','All of them, again.','A raffle. I\'ve never won a raffle.','Yes. I\'m not telling the other teams.'],
['The young players coming through: is any of them after your place?',
'Plenty of them. That\'s good for the side.','They can try.','One of them has already taken my seat on the bus.','Let them earn it the way I did.'],
['Do you still get nervous before a match?',
'A little, every time. It means I still care.','No. I get ready.','Only about the traffic.','The bowlers are the nervous ones.'],
['Has the game changed since you started?',
'It\'s quicker. The young players are fitter than I was.','Yes. I\'ve changed with it.','The sandwiches are smaller.','The questions haven\'t.'],
['What would you tell yourself in your first season?',
'Enjoy it more. It goes quickly.','You\'ll be fine. Keep going.','Buy better pads.','Ignore the press.'],
['People are starting to say "veteran". Do you mind?',
'Not at all. I\'ve earned it.','I prefer "the best player in the side".','I mind a bit.','Only when it comes from people who never played.'],
['Are you thinking about coaching yet?',
'One day, maybe. Not yet.','I\'m still playing well.','I\'ve bought a whistle. That\'s as far as it goes.','When I\'m finished. That is not soon.'],
['When you retire, what will you miss most?',
'The dressing room. The people.','Winning.','The lunches.','Not this.']
]},
generic:{g:'generic',q:[
['How was the tea?',
'Lovely, thank you to the tea staff.','Excellent, like everything today.','There was a sandwich, and I ate it.','Better than this question.'],
['Describe today in one word.',
'Grateful.','Mine.','Adequate.','Inevitable.'],
['Who\'s the funniest player in the dressing room?',
'All of them, in a happy dressing room.','Me. No one else comes close.','The one who doesn\'t know they are funny.','The one who thinks they can bat.'],
['What\'s your pre-match routine?',
'Stretch, a few throwdowns, then I listen to the coaches.','Prepare properly, then go out and win.','Breakfast, then the match.','Not telling you. The other side read the papers.'],
['What did you have for breakfast?',
'Whatever the team chef made, which was lovely.','Eggs. A lot of them.','Toast, two slices, buttered.','Something better than the press room gets.'],
['What music is on in the dressing room?',
'Whatever the youngsters choose.','Mine, since I have the speaker.','Music, at a volume.','Something louder than the other dressing room.'],
['Who\'s the worst dresser in the side?',
'Me, and I\'ll take that one.','Not me. I\'ve seen the photos.','The one in the brown shoes.','The coach, and the coach knows it.'],
['What do you do on a rest day?',
'See my family and switch off.','Rest. So I can win the next one.','Rest, which is in the name.','Watch the other sides, which is relaxing.'],
['Who\'s the best cook in the squad?',
'The team chef, by a long way.','Me. Ask anyone who\'s been round.','Whoever is nearest the toaster.','No one, and I\'ve tasted it all.'],
['Do you have any superstitions?',
'A few small ones, nothing interesting.','No, I make my own luck.','Left pad first, then the right one.','Only that you ask this every week.'],
['What was the crowd like at {ground}?',
'Brilliant. Thank you to everyone who came.','Loud. They got their money\'s worth.','Large, and mostly sitting down.','Louder for us than for the home side.'],
['If you weren\'t a cricketer, what would you be?',
'A coach. I love helping young players.','Good at something else.','A groundsman. I like the roller.','A journalist. It looks easy.'],
['Who takes the longest in the shower?',
'Not fair to name anyone, we all take a while.','Not me, since I\'m quick at everything.','The one who sings.','Whoever just got out cheaply.'],
['What\'s in your kit bag that shouldn\'t be?',
'A drawing my niece did, which comes everywhere.','Nothing, everything in there wins games.','A spoon. I don\'t know why.','Something I borrowed from the other side.'],
['Who\'s the slowest between the wickets?',
'Me, sometimes, but I\'m working on it.','Not me, so ask my partners.','The one still running.','Our wicketkeeper. And the keeper knows it too.'],
['Do you read the scoreboard or try not to?',
'I try not to. I stay in the moment.','I read it. It usually has good news.','I read it, since it\'s quite large.','I read it to see how far behind the other side are.'],
['What did you make of the pitch at {ground}?',
'A good one and credit to the groundstaff.','It suited me. I could tell straight away.','It was green, then brown, then over.','Better than the one we got last week.'],
['Best sledge you have ever heard?',
'I don\'t hear many, and people are mostly nice.','Nothing that has worked on me.','A keeper told me my laces were untied, and they were.','I can\'t repeat mine. It\'s too good.'],
['Who do you room with, and do they snore?',
'A good team-mate. I won\'t tell on them.','No one, since I have my own room now.','Yes. They say the same about me.','Ask them who snores louder.'],
['What\'s the first thing you do when you get home?',
'Call my family.','Watch the highlights, the good bits.','Take my shoes off.','Read what you lot wrote.']
]}
};



var MORE_Q={
potm:[
['Player of the Match. Who gets the first phone call?',
'My first coach, who will want to talk about my feet.','My family, who will say they saw it coming.','Whoever rings first. My phone is in my bag.','Not {opp}. They have heard enough from me today.'],
['What did you have for breakfast? People will want to copy it.',
'Toast and a banana, the same as most days.','The usual. Copy away.','Toast. Two slices, both brown.','More than {opp} had, by the look of it.'],
['Does the award go on a shelf or in the kit bag?',
'On a shelf at home, next to my first school trophy.','In the kit bag, to remind me what to do next time.','In the kit bag, with the sandwiches.','In the kit bag. It comes out when we next play {opp}.'],
['You looked calm out there. Were you?',
'Not really. The senior players kept me steady.','Yes. I trusted the plan.','My face was calm. The rest of me was busy.','Calmer than {opp}, which was the idea.'],
['The coach was smiling on the balcony. Have you seen that before?',
'Not often. I will remember it.','I plan to see it a lot more.','Once, when lunch came early.','It happens most times we play {opp}.'],
['Who are you sharing the award with?',
'The whole dressing room and the ground staff.','I will keep this one and share the next.','The cheque splits nicely. The trophy does not.','Not with {opp}, who had their chance to win it.'],
['Is this the best you have played this season?',
'Maybe, though there were a few good days before it.','Yes. The season is not over yet.','It was better than last week. I checked.','{opp} would say so, after watching it all day.'],
['Your name was on the big screen all afternoon. Did you look?',
'Once. Then I made myself stop.','Every time. It looked right up there.','It was spelt right, which was nice.','I liked the bit underneath, with their total.']
],
promise_kept:[
['You told us it was coming. Did anyone believe you?',
'My family did. That was enough for me.','I did. I was right.','My mum did. She believes most things I say.','Not in this room, which made it better.'],
['Promise made, promise kept. Will you make one before every match now?',
'No, I would rather let the cricket do the talking.','Only when I know I can keep it.','Only on days with a press conference.','Why not, while they keep coming true.'],
['Some said you talk too much. What do you say now?',
'I understand it. I will keep working.','Now I say it and then I do it.','Now I talk a bit more, about this.','Now they can do the talking.'],
['Did you feel the pressure after what you said last time?',
'A bit. I tried to keep it simple.','No, I said it because I meant it.','Only when I read it back in the paper.','The pressure was on the other side.'],
['Who did you prove wrong today?',
'No one in particular. I just wanted to help the side.','Anyone who wrote me off last week.','The weather forecast, as well.','A few people in this room know who they are.'],
['That promise is going on a T-shirt. Happy?',
'Happy for the fans who want one.','Very. I want the first one.','Only if it comes in my size.','Print one for the next promise too.']
],


duck:[
['Out for nought. Will you change anything for the next match?',
'I\'ll do some extra work in the nets.','No. I\'ll trust what got me here.','My grip. Maybe my bat.','The bowler. I\'d like an easier one.'],
['A duck. What did the coach say to you?',
'"Keep your head still." The coach is right.','"Forget it and go again." So I will.','"Bad luck." Then the coach went for lunch.','That it was a good ball. It wasn\'t that good.'],
['Is a duck harder to take at {ground}, in front of this crowd?',
'It\'s hard anywhere. The crowd were kind.','No. I\'ll score here next time.','A bit. The walk back is longer here.','The crowd enjoyed it more than I did.'],
['How long until you stop thinking about that duck?',
'Until I score my next run.','It\'s gone already.','About a day. Two if they show it on TV.','Until {opp} stop talking about it.']
],
threefor:[
['Three wickets. Did you change anything from last week?',
'A small thing in my run-up. The coach spotted it.','Nothing. I just bowled better.','My socks. I\'m keeping these ones.','No. {opp} just made it easier.'],
['Three today. Who gets the credit, you or the fielders?',
'The fielders. Two of those were hard catches.','Both. But I made the chances.','The fielders. Then they keep catching them.','Me. And {opp}, for the shots they played.'],
['What were you trying to do to {opp} today?',
'Bowl in good areas and be patient.','Get them out. It worked.','Hit the stumps. Some days it\'s a simple game.','Make them nervous. They were.'],
['Three wickets at {ground}. Do you like bowling here?',
'I do. The groundstaff give us a fair pitch.','I like it more now.','I like the lunch here more. The bowling is a close second.','More than {opp} like batting here.'],
['The captain kept you on for a long spell. Were you tired?',
'A bit. You don\'t say no to the captain.','No. I asked to keep going.','Only my legs. The rest of me was fine.','Not as tired as their batters.']
],
fifty:[
['Fifty against {opp}. Which shot are you happiest with?',
'The first one. It got me going.','All of them. That\'s why I kept playing them.','The one that went for four. I\'ve seen it twice already.','The one their captain had no fielder for.'],
['Did you enjoy batting at {ground} today?',
'I did. It\'s a good pitch for batting.','Very much. I\'d like to bat here every week.','Yes. The ball kept arriving where I could hit it.','More than {opp} enjoyed bowling here.'],
['You got to fifty and kept going. What was the plan after that?',
'Stay in for the team as long as I could.','More runs. That\'s always the plan.','Keep going until I got out.','Make {opp} bowl for another hour.']
]
};
var Q_ADDED=[];
(function(){
var k;
for(k in MORE_Q){if(!Q[k])continue;MORE_Q[k].forEach(function(e){Q[k].q.push(e);Q_ADDED.push(e[0]);});}
})();





var STORY_Q={
turnaround:{g:'good',q:[
['Last match, {last}. Today, {runs}. What changed?',
'Nothing big. I spent an extra hour in the nets.','Nothing. I knew the runs were coming.','The score. Mostly the score.','The bowling. Today\'s lot were kinder.'],
['From {last} to {runs} in one match. Which one is the real you?',
'Somewhere in between. I\'ll keep working on it.','Today\'s. The other one was a visitor.','Both. I have the scorecards to prove it.','Today\'s. Ask {opp}.'],
['Does today feel sweeter after {last} last match?',
'A bit. Walking off early is never fun.','No. I was always going to put it right.','It made today longer, which is the idea.','It made {opp} relax, which helped me.'],
['After {last} last time out, were you nervous walking in today?',
'Yes. The first run was a big relief.','No. One bad day doesn\'t change how I bat.','Only for the first ball. Then it was just batting.','Not as nervous as their bowlers were by the end.'],
['The papers had you in trouble after {last}. Was that fair?',
'They write what they see. I\'m glad today was better.','One match isn\'t trouble.','It was trouble that lasted one match.','They needed a story. I needed one innings.'],
['{runs} today. Did you change anything after last time?',
'My grip, a little. The coach spotted it.','Not a thing. I trusted my game.','The date. It was a different day.','No. The bowlers changed, and not for the better.'],
['Who did you talk to after {last} last time?',
'My first coach, who keeps it simple.','I kept it to myself. I knew what to do.','The bus driver. We talked about traffic.','Not a single reporter.'],
['{runs} today. Is the bad day forgotten?',
'Nearly. I\'ll remember what it taught me.','Forgotten already.','The scorebook still has it. I don\'t.','By me, yes. {opp} will remember today instead.']
]},
nineties:{g:'bad',q:[
['Out on {runs}. How long will that one sting?',
'A while. But the team got what it needed.','Until my next hundred, which won\'t be long.','All the way home. It\'s a long drive.','Less than it stings their bowlers.'],
['{runs}. So close. What happened?',
'I lost concentration. That\'s on me.','A good ball. I\'ll get the next one.','I got out. It was quick.','I gave them a chance and they took it, finally.'],
['Were you thinking about the hundred when you got out?',
'I think so. I need to stay in the moment.','No. I was thinking about the next run.','I was thinking about the next ball, which got me.','I was thinking about their field. So were they.'],
['Out in the nineties. Do you get nervous near three figures?',
'Everyone does. I\'m no different.','No. I\'ve been there before and I\'ll be back.','Only between ninety and a hundred.','Their bowlers got more nervous than I did.'],
['{runs} runs is a lot of runs. Does it feel like a failure?',
'No. But I know I left a hundred out there.','No. It feels like a warning to the next side.','It feels like {runs}.','It feels like a failure for their attack.'],
['Will you watch the replay of your dismissal?',
'Once, to see what I did wrong.','No. I know what went wrong.','Twice. Once with the sound off.','Yes, with their bowler. They\'ll enjoy it more than me.'],
['The crowd stood for you as you walked off on {runs}. Did you see?',
'I did. That meant a lot.','I saw. Next time they\'ll stand for a hundred.','I saw them stand. Then they sat down again.','I saw. {opp}\'s fans stood up fastest.'],
['How close did the hundred feel, in your head?',
'Too close. I started thinking about it.','Close. It will come soon.','About as close as the scoreboard said.','Closer than {opp} wanted it to be.']
]},
landmark:{g:'good',q:[
['That takes you past {mark}. What does it mean to you?',
'It means a lot of people have helped me for a long time.','It means I\'ve been doing this right.','It means the scorers have been busy.','It means the other sides have had a long few years.'],
['{mark}. Did you know you were close?',
'Someone in the dressing room told me. I wish they hadn\'t.','Yes. I wanted it today.','The scoreboard told me. The crowd told me louder.','I knew. So did {opp}, by the end.'],
['Who do you think of when you hear {mark}?',
'My first coach and everyone who drove me to games.','Myself at fifteen, who said this would happen.','The scorers. They wrote every one down.','Everyone who said I wouldn\'t last.'],
['{mark}. What is the next number?',
'The next win. The numbers can wait.','A bigger one. I\'m not done.','The one after this one.','Whatever number worries the other sides most.'],
['Is {mark} the one you will remember?',
'I\'ll remember the people more than the number.','I\'ll remember it, then go past it.','I\'ll remember it because it\'s on the board.','The other sides will remember it longer.'],
['They put {mark} up on the big screen. Embarrassed?',
'A little. The game should come first.','No. I enjoyed every second.','I read it twice to check the spelling.','No. {opp} needed something else to look at.'],
['How long have you been chasing {mark}?',
'I didn\'t chase it. It came with the matches.','Since my first game. It was always the plan.','A long time. I\'ve been busy.','Long enough to be tired of this question.'],
['A lot of good players never reach {mark}. Why you?',
'Luck, good coaches and staying fit.','Hard work. I always believed it would happen.','I kept turning up, mostly.','The others retired. I didn\'t.']
]},
st_chase:{g:'self',q:[
['{need} short of {mark}. Are you counting?',
'No. I\'m counting wins.','Yes. It\'s close now.','The scorers are counting. I\'m just playing.','Everyone in this room is counting for me.'],
['{mark} is {need} away. Next match?',
'If it comes, it comes. The team comes first.','Next match. Write it down.','It\'s {need} away. So maybe.','Next match. Somebody tell their captain.'],
['Does {mark} keep you awake at night?',
'No. I sleep fine after a day like this.','No. I sleep well, because it\'s coming.','The neighbours\' dog does. This doesn\'t.','It keeps the other sides awake.'],
['Is your family counting down to {mark}?',
'They are. They\'ve been there for every one.','They\'ve booked seats for the next match.','My mum has a chart on the fridge.','Them and everyone who said I\'d never get there.'],
['How many more matches until {mark}, do you think?',
'I don\'t know. I\'ll just keep doing my job.','One. Maybe two.','Depends how many I play.','Fewer than the critics think.'],
['There is a countdown to {mark} in the papers. Have you seen it?',
'I try not to look. It doesn\'t help.','I\'ve seen it. I like it.','I saw it. The number goes down, which is the idea.','I\'ve seen it. So has every analyst in the league.'],
['Is {mark} the number you think about most?',
'No. I think about winning.','Since the first match, yes.','One of them. The other is my car\'s mileage.','Yes. And now the press do too.'],
['{need} more for {mark}. What would it mean?',
'It would mean a lot to the people who helped me.','It would mean I\'m on my way to the next one.','It would mean I\'d stop getting asked about it.','It would mean you\'d need a new question.']
]},
st_conv:{g:'bad',q:[
['This season: {fifties} and no hundred. What goes wrong after fifty?',
'I lose concentration. It\'s something I\'m working on.','Nothing. The hundreds are coming.','The bit between fifty and a hundred.','The bowlers get desperate. Desperate works.'],
['Do you hear the word "hundred" when you pass fifty?',
'Yes. I need to stop listening.','I hear it. I like the sound of it.','I hear the crowd. They say it a lot.','I hear it from you lot. Every match.'],
['Still {fifties} and no hundred. Is it in your head now?',
'A bit. I\'ll keep it simple next time.','No. A big one is close.','It\'s in the papers, which is near my head.','It\'s in your head. Mine\'s fine.'],
['The papers have started counting your fifties. Have you?',
'No. I count the team\'s wins.','I count them. They\'re turning into hundreds soon.','Someone has to. It\'s easier than counting hundreds.','Good. You needed something to write about.'],
['What will it take to turn the next fifty into a hundred?',
'Patience. Some help from the other end too.','Just the next fifty. It\'s coming.','Another fifty runs, roughly.','A bowler who isn\'t lucky.'],
['Are you a fifty player now?',
'Not if I can help it. I\'m working on it.','No. Watch the next one.','I\'m a player who scores fifties. So, yes.','Fifty players don\'t get asked about hundreds.'],
['Your coach says the hundreds will come. Do you believe it?',
'I do. The coach is usually right.','I believe it more than the coach does.','The coach says a lot of things. That one is true.','I believe it. I\'m not sure you do.'],
['How many fifties before it becomes a problem?',
'It\'s a problem if we lose. That\'s what matters.','It isn\'t a problem. It\'s a warning.','I\'ll let you know when I\'ve counted them.','Ask the bowlers. It\'s their problem.']
]},
st_conv_end:{g:'good',q:[
['After {fifties}, a hundred. Was the wait in your head?',
'It was. I\'m glad it\'s over.','Never. I said it was coming.','It was in the papers. Now it can come out.','It was in your head, I think.'],
['The fifties became a hundred. What was different today?',
'I stayed patient and my partner kept me calm.','Nothing. This was always coming.','It went on for longer.','Their bowling ran out of ideas at fifty.'],
['Can we stop asking about the fifties now?',
'Please. But thank you for asking politely.','Yes. Ask about the hundreds now.','Yes. You can ask about the weather.','You can. You\'ll need new questions.'],
['When you reached ninety today, what were you thinking?',
'Don\'t do anything silly. Keep running.','That the hundred was mine.','Ninety-one, then ninety-two.','That the papers would have to change the story.'],
['That hundred took a while. Worth the wait?',
'Every ball. The team waited with me.','Yes. The next one won\'t take as long.','It was worth about a hundred runs.','Worth it. Ask the bowlers, they waited too.'],
['Who did you look at first when you reached the hundred?',
'The dressing room. They\'d heard me talk about it.','My family, who never stopped believing it.','The scoreboard, to check.','The press box. You know why.'],
['The story was "fifties, not hundreds". What is the story now?',
'That the team won, I hope.','That the hundreds have started.','That it was a hundred.','That you\'ll need a new story.'],
['How does it feel to finally get there?',
'Like a weight off. I can just play now.','It feels like the first of many.','It feels like a hundred.','Finally is your word, not mine.']
]},
st_slump:{g:'bad',q:[
['That\'s {spell} without a good day. How are you sleeping?',
'Not brilliantly. But I\'m working hard.','Fine. Form comes back.','On my back, mostly.','Better than the other sides will, soon.'],
['Is it your technique or your head?',
'Some of each. I\'m working on both.','Neither. It\'s a run of bad luck.','They\'re attached. It\'s hard to tell.','Neither. It\'s the questions.'],
['People are talking about a slump. Is it a slump?',
'It\'s a lean spell. I need to put it right.','It\'s a few bad days. That\'s all.','It\'s a slump if you write slump.','It\'s a story. You need one every match.'],
['It\'s been {spell} now. What are you doing differently in the nets?',
'More hours. I listen to the coaches.','Nothing. My game is fine.','Standing in them for longer.','Working. Somebody in here should try it.'],
['Have the selectors been in touch during the bad run?',
'They\'ve been supportive. I\'m grateful.','They know what I can do.','Hello, mostly.','Nothing I\'d repeat in here.'],
['How do you get out of a run like this?',
'One good day, then another one.','Like I always do, with a big day.','One match at a time. That\'s the only way they come.','Ask me next match, when I\'m out of it.'],
['Do you read what is being written about you right now?',
'I try not to. My family does.','No. I know where my game is.','Only the crossword.','I read it. Some of it was nearly right.'],
['Are you worried about your place?',
'No place is safe. I need a good day.','No. One game turns it.','I\'m worried about my car. My place is fine.','Not as worried as some of you would like.']
]},
st_slump_end:{g:'good',q:[
['After {spell} of nothing, today. Relief?',
'Huge relief, mostly for the team.','No. I knew it was coming.','Some relief. Also some lunch.','Relief for me. Bad news for whoever we play next.'],
['Is the lean spell over?',
'I hope so. I\'ll take it one match at a time.','Over and done. Next question.','It\'s over today. We\'ll see about tomorrow.','It was never a lean spell. It was a short one.'],
['What turned it around?',
'Hard work with the coaches. They never gave up on me.','Nothing changed. The luck came back.','Today did.','All the talk in here. I enjoyed proving it wrong.'],
['Did you hear the crowd today?',
'I did. They stuck with me, and I\'m thankful.','I heard them. They knew it was coming.','They were loud. I couldn\'t miss it.','I heard them. Some of them changed their tune.'],
['Was there a moment you thought it would never end?',
'Yes, last match. I\'m glad I kept going.','Never. Not for a second.','Last Tuesday, around four.','Only when I read the papers.'],
['Who helped you most through the bad run?',
'My family and the coaches. They never stopped.','I helped myself. I knew what to do.','The physio, who also has the best biscuits.','Not the papers, I can tell you that.'],
['Do you feel like yourself again?',
'Close to it. I\'ll keep working.','I always felt like myself.','I always do. It\'s the only option.','I feel like the one the other sides worry about.'],
['After {spell}, what did you tell yourself before today?',
'Keep it simple and help the team.','That today was the day.','To set an alarm.','That the slump was your story, not mine.']
]},
st_name:{g:'self',q:[
['Everyone calls you {legend}\'s {rel}. Does that bother you?',
'No. I\'m proud of it.','Not for long. They\'ll use my name soon.','It\'s accurate. I can\'t complain.','It will stop when I pass the numbers.'],
['Does {legend} still give you advice?',
'Every day. Most of it is good.','Yes. Now I give some back.','Mostly about parking.','Yes. I listen to about half.'],
['Are you a better player than {legend} was at your age?',
'No. I\'m just trying to learn.','Yes. And I\'ll tell {legend} that.','I don\'t know. We were never the same age at once.','Ask {legend}. Then ask me again in ten years.'],
['Is the family name heavy to carry?',
'It is. I\'m proud to carry it.','Not to me. It fits.','It\'s a name on a shirt. It weighs nothing.','It\'s heavier for the bowlers.'],
['What did {legend} say after today?',
'Well played. Then a list of things to fix.','"Better than me," which I already knew.','Something about my feet. It\'s always my feet.','I didn\'t ask. I\'ll tell {legend} at dinner.'],
['When will people stop comparing you with {legend}?',
'Maybe never. That\'s fine.','When my numbers are bigger. Not long.','When they get bored. That might be soon.','When they start comparing {legend} with me.'],
['Growing up with {legend} at home, was cricket ever a choice?',
'It was. I chose it because I love it.','It was the only choice I wanted.','There was a bat in my cot. So, no.','Cricket chose me. It has good taste.'],
['What can you do that {legend} never could?',
'I can\'t think of one yet. Give me time.','Plenty. I\'ll show you, not tell you.','Use the new phones.','Beat me in the back garden.']
]},
archive:{g:'self',q:[
['{when}, asked about {about}, you told me: "{said}" Do you still stand by it?',
'I\'d say it more quietly now.','Every word of it.','I said it. I suppose I do.','I\'d say it louder now.'],
['{when}, on {about}, you said: "{said}" Today, {line}. Was it true?',
'Today it was. Some days it isn\'t.','It was true then and it\'s true now.','It was true when I said it.','True enough for the back pages.'],
['This was on our back page {whenl}, about {about}: "{said}" Any regrets?',
'A few. I\'ve learned to choose my words.','None. I\'d say it again.','I regret the photo you used.','Only that you didn\'t print it bigger.'],
['People still quote what you said about {about}: "{said}" Does that annoy you?',
'No. I\'m glad people remember anything I say.','No. It was a good line.','Only when they get it wrong.','Only when they say it better than I did.'],
['{when}, talking about {about}, you said: "{said}" Would you say it again today?',
'Maybe not in those words.','Yes. Today, tomorrow, next season.','I could. I\'ve had practice.','I just did, in my head.'],
['A reporter has dug this up from {whenl}, about {about}: "{said}" Who said that?',
'I did. I was younger then.','I did. I was right then too.','Someone with my name and my face.','Someone who knew what they were talking about.'],
['"{said}" Your words on {about}, {whenl}. Has anything changed?',
'I\'ve learned a lot since then.','Only the number of people who agree.','My haircut.','Your opinion of me, I hope.'],
['Your team-mates still tease you about this line on {about}: "{said}" Fair?',
'Fair. I\'d tease me too.','They can. I backed it up.','They tease me about everything. This is one.','They wish they\'d said it first.']
]}
};
(function(){for(var k in STORY_Q)Q[k]=STORY_Q[k];})();




var CAP_ANS={
dec_won:{humble:['It was a team decision and the bowlers made it look clever.','I took advice from the senior players, and they were right.'],
confident:['I backed my gut, and it worked.','I knew we had enough, so I didn\'t wait.'],
deadpan:['I made a decision and it turned out to be a good one.','I thought about it, and then I did it.'],
provocative:['Their batters made it look like a good call.','You\'d be writing about it if it had gone wrong.']},
dec_drawn:{humble:['Too cautious, maybe, and I\'ll look at it again.','Too cautious and the bowlers deserved more time.'],
confident:['One more wicket and we win it.','The clock beat us, not the declaration.'],
deadpan:['A bit of both on a fine line.','Just right, apart from the result.'],
provocative:['Too greedy is better than too scared.','Their tail blocked for a draw, which is their choice.']},
dec_lost:{humble:['Maybe not. I got that one wrong.','I\'ll think hard about it, because it cost us.'],
confident:['Yes, I\'d make the same call tomorrow.','We were playing to win the game.'],
deadpan:['Not in this match, which is over.','I\'d declare again, just later.'],
provocative:['The bowlers had enough runs to work with.','I would, because the call wasn\'t what lost it.']},
fo_won:{humble:['There was a debate, and the bowlers said they were fine.','A little, so I checked with the bowlers first.'],
confident:['Not for a second.','No, we were on top and I wanted to stay there.'],
deadpan:['Briefly, then I said "follow on".','It was in doubt for about a minute.'],
provocative:['No, they weren\'t going to bat any better second time.','I\'d seen them bat once already.']},
fo_lost:{humble:['I asked too much of the bowlers.','A few, with tired bowlers, and that\'s on me.'],
confident:['It was the right call at the time.','None. I\'d enforce it again.'],
deadpan:['One, the result.','Only the bit where it didn\'t work.'],
provocative:['No, the pitch went flat, which isn\'t my fault.','No, we just didn\'t take our chances.']},
bowl_won:{humble:['The groundstaff gave me a hint and I listened.','The bowlers made the call look good.'],
confident:['I read the pitch, as I usually do.','I read it right, and the bowlers did the rest.'],
deadpan:['I looked at the pitch and it looked back.','I said bowl, so we bowled and won.'],
provocative:['Simple, when the other side bats like that.','Simple for us, not for them.']},
bowl_lost:{humble:['It didn\'t work and I\'ll take that on the chin.','I misread the pitch. That\'s on me.'],
confident:['It was the right call. But we didn\'t bowl well enough.','Same call tomorrow, since the conditions said bowl.'],
deadpan:['I said bowl and they said thank you.','The coin went up, I said bowl, and it all went downhill.'],
provocative:['The call was fine but the execution wasn\'t.','I don\'t take advice from the press box.']},
bat_won:{humble:['It worked today. The batters made it look simple.','It was the senior players\' advice, and I listened.'],
confident:['Old-fashioned and right.','It\'s that simple when you bat well.'],
deadpan:['Bat first, then bowl, as it says in the rules.','I won the toss and we batted.'],
provocative:['Old-fashioned works, ask them.','Simple, when you have the better batters.']},
bat_lost:{humble:['Maybe not, as I misjudged the pitch.','I\'ll think about it, since it didn\'t work.'],
confident:['Yes, the pitch said bat, but we didn\'t bat well.','Yes, it was the right call.'],
deadpan:['I\'d bat again, with a different result.','I would, just not like that.'],
provocative:['The call was right but the batting wasn\'t.','Yes, and I don\'t take advice from the armchairs.']},

sel:{humble:['It was a hard call and I told {sout} myself.','{sout} took it better than I\'d have.'],
confident:['Yes, {sin} earned it and I\'d pick the same side again.','Yes. I\'d make it again tomorrow.'],
deadpan:['I picked eleven. {sout} wasn\'t one of them.','It was a selection and I made it.'],
provocative:['I pick the side, you pick the headlines.','Ask me again when you\'ve picked a side.']},
any:{humble:['I listened to the senior players, and I stand by it.','It was a team call, and I just said it out loud.'],
confident:['Same call tomorrow.','I made the call and I\'d make it again.'],
deadpan:['It was a decision, and I made it.','I made a call, and then we played.'],
provocative:['The armchair captains can have the armband any time.','My plan was fine, judge me on the season.']}
};

var SILENT=['No comment.','I have nothing to say about that.','Next question, please.','I\'ll keep that to myself.','Not today.','I\'ll leave that one.','Pass.','Ask me another day.'];

var TONE_FX={
humble:{morale:1,fans:1,team:3,selectors:2,lead:1,form:0,heat: -3},
confident:{morale:3,fans:2,team:0,selectors:0,lead:2,form:1,heat:4},
deadpan:{morale:1,fans:3,team:1,selectors:0,lead:0,form:0,heat:1},
provocative:{morale:2,fans:4,team: -3,selectors: -3,lead: -2,form:1,heat:9},
silent:{morale: -1,fans: -4,team:0,selectors: -2,lead: -1,form:0,heat:0}
};

var GROUP_FX={
bad:{humble:{team:1,morale: -1},confident:{morale:2,form:1,fans: -1},provocative:{selectors: -2,team: -1},silent:{fans: -1}},
rival:{humble:{heat: -3,team:1},confident:{heat:4},deadpan:{heat:2,fans:1},provocative:{heat:8,fans:2,morale:1}},
selection:{humble:{selectors:3},confident:{selectors:1,lead:1},provocative:{selectors: -6,fans:2},silent:{selectors: -2}},
self:{humble:{lead:2,team:2},confident:{lead:3},provocative:{lead: -1,team: -3}},
captain:{humble:{team:2,lead:1},confident:{lead:2},deadpan:{fans:1},provocative:{lead: -1,team: -2,fans:2}},
world:{humble:{fans:2},provocative:{fans: -4,team: -1}}
};
var PERSONAS={
rookie:{label:'THE NEW FACE',line:'The press haven\'t worked you out yet. Neither have you.'},
goodegg:{label:'THE GOOD EGG',line:'Says the right things and means them. Selectors like that.'},
believer:{label:'THE BELIEVER',line:'Backs yourself out loud. The back pages love it, when it works.'},
cocky:{label:'COCKY',line:'Confident and provocative. Every quote is a headline, some of them on purpose.'},
assassin:{label:'QUIET ASSASSIN',line:'Says very little, does a great deal. Bowlers find it unsettling.'},
deadpan:{label:'THE DEADPAN ONE',line:'Answers questions like a {own.man} reading out a shopping list. People love it.'},
firebrand:{label:'FIREBRAND',line:'Picks fights with microphones. The microphones are losing.'},
closedbook:{label:'THE CLOSED BOOK',line:'"No comment" is now your catchphrase. It\'s on a T-shirt.'},
cannon:{label:'LOOSE CANNON',line:'No one knows what you\'ll say next.'}
};
function personaOf(p){
var s=S(p),P=s.persona,t=P.t,tot=0,k,dom=null;
for(k in t)tot+=t[k];
if(P.n<3||tot<=0)return'rookie';
for(k in t)if(!dom||t[k]>t[dom])dom=k;
var sh=function(x){return t[x]/tot;},avg=recentAvg(p,10);
if(dom==='silent'&&sh('silent')>=0.35)return'closedbook';
if(sh(dom)<0.34)return'cannon';
if(dom==='provocative')return sh('confident')>=0.22?'cocky':sh('humble')>=0.25?'cannon':'firebrand';
if(dom==='confident')return sh('provocative')>=0.22?'cocky':'believer';
if(dom==='deadpan')return avg!==null&&avg>=6.9?'assassin':'deadpan';
if(dom==='humble')return avg!==null&&avg>=7.1&&sh('deadpan')>=0.2?'assassin':'goodegg';
return'cannon';
}
function persona(p){
var s=S(p),id=s.persona.id||'rookie',P=PERSONAS[id]||PERSONAS.rookie,t=clone(s.persona.t);
return{id:id,label:P.label,line:fill(P.line,{$own:p}),tones:t,held:s.press.held};
}
function pressVars(p,ctx){
var rep=ctx.report||{},yb=rep.yourBatting,yw=rep.yourBowling,R=S(p).rival,nat=PD().nation(p.nation);
var cap=null;
(rep.milestones||[]).forEach(function(m){if(m.kind==='cap')cap=m.text.split(' for ')[0];});
return{opp:ctx.opp?ctx.opp.name:'',team:ctx.me?ctx.me.name:'',runs:yb?yb.runs:0,balls:yb?yb.balls:0,
figures:yw?yw.wkts+'/'+yw.runs:'',nation:nat?nat.name:'',town:p.homeCity||'',cap:cap||'Your cap',
rival:R?R.name:'',persona:PERSONAS[S(p).persona.id]?PERSONAS[S(p).persona.id].label.toLowerCase():'',
line:(yb?yb.runs+(yb.notOut?'*':''):'')+(yb&&yw?' and ':'')+(yw?yw.wkts+'/'+yw.runs:'')||'very little',n:0,outs:0,quote:'',

stage:R&&R.next?R.next.stage:'final',selr:S(p).sel?S(p).sel.name:'',
$rival:R||undefined,$selr:S(p).sel||undefined};
}


function pressFacts(p,ctx){
var out={},fm=ctx.fm||null,rows=ctx.rows||(fm?teamRows(fm):{}),pid=fm&&fm.playerId!==undefined&&fm.playerId!==null?String(fm.playerId):String(p.id);
var rep=ctx.report||{},yb=rep.yourBatting,b=yb?(yb.best||yb):null;
var nameOf=function(id){var r=id!==undefined&&id!==null?rows[id]:null;return r?(r.short||r.name):null;};
var six=b?num(b.sixes,-1): -1,four=b?num(b.fours,-1): -1,victim=null,victimP=null,vOrd=99;
innsOf(fm).forEach(function(inn){
(inn.batters||[]).forEach(function(bt,i){
if(!bt)return;
var id=bt.player?bt.player.id:bt.id,o=bt.out;
if(String(id)===pid){
if(six<0&&isFinite(bt.sixes))six=bt.sixes;
if(four<0&&isFinite(bt.fours))four=bt.fours;
if(o&& !out.bowler&&o.how!=='run_out'&&o.how!=='runout'){out.bowler=nameOf(o.bowlerId)||(typeof o.bowler==='string'?o.bowler:null);if(o.bowlerId!==undefined&&rows[o.bowlerId])out.$bowler=rows[o.bowlerId];}
return;
}
if(o&&o.how!=='run_out'&&o.how!=='runout'&&o.bowlerId!==undefined&&o.bowlerId!==null&&String(o.bowlerId)===pid&&i<vOrd){vOrd=i;victim=bt.short||bt.name||nameOf(id);victimP=rows[id]||bt.player||bt;}
});
});
if(six>0)out.sixes=six===1?'a six':six+' sixes';
if(four>0)out.fours=four===1?'one four':four+' fours';
if(b&&b.balls>=10)out.sr=String(Math.round(b.runs*100/b.balls));
if(victim){out.victim=victim;out.$victim=victimP;}
var P=Pro();
try{var g=P&&typeof P.venueOf==='function'&&ctx.fx?P.venueOf(p,ctx.fx):null;if(g)out.ground=g;}catch(e){}
if(!out.bowler)delete out.bowler;
return out;
}

function pressTopics(p,ctx,events){
var s=S(p),rep=ctx.report||{},fx=ctx.fx||{},yb=rep.yourBatting,yw=rep.yourBowling,list=[],intl=fx.level==='international';
function add(topic,w,vars,follow){list.push({topic:topic,w:w,vars:vars||{},follow: !!follow});}


s.press.follow.forEach(function(f){
var fv=f.said?{said:f.said}:null;
if(f.kind==='promise'){add(rep.perf>=60?'promise_kept':'promise_broken',9,fv,true);list[list.length-1].by=f.by||null;}
if(f.kind==='selectors'){add('sel_reply',8,null,true);list[list.length-1].by=f.by||null;}
if(f.kind==='rival'&&s.rival){add('rival_reply',8,null,true);list[list.length-1].by=f.by||null;}
});

if(finalNext(p,fx))add('final_next',8.5);
var best=yb?(yb.best||yb):null,bestW=yw?(yw.best||yw):null;
if(best&&best.runs>=100)add('hundred',8,{runs:best.runs,balls:best.balls});
else if(best&&best.runs>=50)add('fifty',5,{runs:best.runs,balls:best.balls});
if(bestW&&bestW.wkts>=5)add('fivefor',8,{figures:bestW.wkts+'/'+bestW.runs});
else if(bestW&&bestW.wkts>=3)add('threefor',4,{figures:bestW.wkts+'/'+bestW.runs});
if(yb&& !yb.notOut&&yb.runs===0)add('duck',intl?7:6,{balls:yb.balls});
else if(yb&& !yb.notOut&&yb.runs<10&&(p.role==='batter'|| /^allrounder/.test(p.role)))add('failure',3);
if(yw&&yw.balls>=12&&yw.runs*6/yw.balls>({T10:12,T20:10.5,ODI:7.2,TEST:4.6}[fx.format]||10)&& !yw.wkts)add('hammered',4);



var dropsSeen=typeof rep.dropsPlayed==='number'?rep.dropsPlayed:rep.drops,catchesSeen=typeof rep.catchesPlayed==='number'?rep.catchesPlayed:rep.catches;
if(dropsSeen)add('drop',5);
if(catchesSeen>=2||(ctx.bestCatch&&ctx.bestCatch>=0.6))add('catch',3);
if(rep.potm&&rep.potm.isYou)add('potm',3);
(rep.milestones||[]).forEach(function(m){if(m.kind==='cap')add('cap',7);else if(m.kind==='debut')add('debut',4);});



if(rep.progress&&rep.progress.kind==='qualified')add('qualified',9,{wc:rep.progress.to||'World Cup'});
if(fx.ko==='final'){if(rep.won)add('final_won',8);else if(rep.won===false&& !rep.tied&& !rep.drawn)add('final_lost',8);}
else if(rep.won)add('won',1);else if(rep.won===false&& !rep.tied&& !rep.drawn&& !rep.nr)add('lost',2);
events.forEach(function(ev){
if(ev.kind==='out')add('rival_out',7);
if(ev.kind==='smashed')add('rival_win',6);
if(ev.kind==='showdown')add('rival_show',8);
if(ev.kind==='born')add('rival_words',5);

if(ev.kind==='showdown_set'&&s.rival)add('rival_next',7);
if(ev.kind==='first_blood')add('rival_first',7);
if(ev.kind==='revenge')add('rival_revenge',7);
if(ev.kind==='dropped_him'&&ev.seen!==false)add('rival_drop',6);
if(ev.kind==='hundred')add('rival_hundred',4,{n:ev.n});
if(ev.kind==='duel_won'&& !ev.captain&&s.rival)add('duel_won',6);
if(ev.kind==='duel_lost'&& !ev.captain&&s.rival)add('duel_lost',5);
if(ev.kind==='bogey'||ev.kind==='bogey_set')add('bogey',5,{opp:ev.bogey});
if(ev.kind==='bogey_broken')add('bogey_broken',6,{opp:ev.bogey});
});
if(s.rival&& !events.length&&hash(p.id+p.stats.matches+'rq')%4===0)add('rival_words',3);

var SX=s.sel;
if(SX&& !SX.ended&&num(SX.lead,0)<0.15&&hash(p.id+p.stats.matches+'sq')%3===0)add('sel_race',num(SX.lead,0)< -0.15?5:4);
var I=p.intl||{};
if(I.status==='none'&&Pro()&&Pro().ovr(p)>=Pro().intlThreshold(p)-6)add('sel_push',4);
if(I.status==='squad'&&I.recent&&I.recent.length>=3&&mean(I.recent.slice(-3))<40)add('sel_fringe',5);
if(I.status==='dropped'&&I.sinceDrop<=2)add('sel_back',5);
var log=p.stats.log.slice(-4);


var Fm=TC.ProForm,fst=p.formState,jn=fst&&fst.inj;
var peakNow= !!(Fm&&Fm.band&&Fm.band(p.form).id==='peak'),slumpNow= !!(Fm&&Fm.band&&Fm.band(p.form).id==='slump');
if((log.length===4&&log.every(function(e){return e.perf>=62;}))||peakNow)add('form_hot',4,{n:Math.max(2,log.filter(function(e){return e.perf>=55;}).length)});
if((log.length===4&&log.every(function(e){return e.perf<32;}))||slumpNow)add('form_cold',4);
if(jn&&jn.phase==='back'&&(jn.played|0)===1)add('comeback',7,{injury:String(jn.label||'injury').toLowerCase()});


if(s.persona.n>=4&&s.persona.id!=='rookie'&&s.persona.asked!==p.season&&(intl||fx.ko)&&hash(p.id+p.stats.matches+'pq')%3===0)add('persona',3);
if(s.rel.lead>=45&&s.rel.team>=55&&hash(p.id+p.stats.matches+'cq')%4===0)add('captaincy',3);


if(ctx.capPress&&ctx.capPress.q)add('capcall',ctx.capPress.w||5,{capq:ctx.capPress.q,capk:ctx.capPress.k||''},true);


else if(ctx.selPress&&ctx.selPress.q)add('capcall',ctx.selPress.w||6,{capq:ctx.selPress.q,capk:'sel',sin:ctx.selPress.sin,sout:ctx.selPress.sout},true);
if(s.press.silentRun>=2)add('silence',6);
if(ctx.heroRetired)add('hero',6,{hero:ctx.heroRetired});

if(p.age>=30&&hash(p.id+p.stats.matches+'vq')%2===0){
var ct=careerTot(p),vv={seasons:p.season,matches:p.stats.matches,age:p.age};
if(ct.runs>=2000)vv.cruns=commas(ct.runs);
if(ct.wkts>=100)vv.cwkts=commas(ct.wkts);
add('veteran',3.5,vv);
}


var Lg=p.stats.log||[],cur=Lg[Lg.length-1],prev=cur&&cur.n===p.stats.matches?Lg[Lg.length-2]:null;
if(best&&best.runs>=50&&prev&&prev.bat&& !prev.bat.notOut&&logBest(prev)>=0&&logBest(prev)<10)add('turnaround',5.2,{runs:best.runs,last:logBest(prev)===0?'a duck':'just '+logBest(prev)});
if(best&&best.runs>=90&&best.runs<100&& !best.notOut)add('nineties',6,{runs:best.runs});
var sto=ctx.story||{},se=sto.end;
if(se&&se.how==='end'&&se.k==='conv')add('st_conv_end',8.6,se.v);
if(se&&se.how==='end'&&se.k==='slump')add('st_slump_end',6.5,se.v);
if(sto.landmark)add('landmark',7,sto.landmark);
var so=storyOf(p);
if(so&&Q['st_'+so.k]&&p.stats.matches-num(so.a,-99)>=STORY_GAP){
add('st_'+so.k,7,storyVars(p,so),true);
list[list.length-1].tag='THE STORY · '+STORY[so.k].label;
}
var arc=archivePick(p,ctx,fx.level==='A'?'domestic':fx.level||levelOf(p));
if(arc){add('archive',7.5,arc.vars,true);list[list.length-1].by=arc.by;list[list.length-1].qbi=arc.i;list[list.length-1].tag='FROM THE ARCHIVE';}
add('generic',0.5);
return list;
}
var PRESS_TIER={big:2.5,often:1.5,every:0};



var PRESS_COOL=0.75;
function pressWeight(topics,fx){
var w=0;
topics.forEach(function(t){if(!t.follow)w+=t.w>=7?2:t.w>=4?1:t.w>=3?0.5:0;});
if(fx.level==='international')w+=1;
if(fx.ko)w+=1;
return w;
}









var FORMAT_TITLE={boundary:'ON THE BOUNDARY',doorstep:'A QUICK WORD',prefinal:'THE EVE OF THE FINAL'};
var STORY_W=6;

var TOPIC_KIND={hundred:'B',fifty:'B',duck:'D',failure:'B',fivefor:'W',threefor:'W',hammered:'W'};
var DAY_TOPICS={potm:1,won:1,lost:1,form_hot:1,form_cold:1,final_won:1,final_lost:1,promise_kept:1,promise_broken:1};
function finalNext(p,fx){
var q=p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null;
return!!(q&&q.ko==='final'&& !(fx&&fx.ko==='final')&& !p.retired);
}

function dayKind(ctx){
var rep=ctx.report||{},yb=rep.yourBatting,yw=rep.yourBowling,b=yb?(yb.best||yb):null,w=yw?(yw.best||yw):null;
var runs=b?b.runs|0:0,wk=w?w.wkts|0:0;
return wk>=3&&runs<40?'W':runs>=25?'B':wk>=2?'W':'';
}
function memOf(p){
var s=S(p),m=s.press.mem;
if(!isObj(m)|| !isObj(m.q)|| !isObj(m.a))m=s.press.mem={n:0,season:p.season,ss:0,q:{},a:{},r:{}};
if(!isObj(m.r))m.r={};

if(!Array.isArray(m.hs))m.hs=[num(m.ss,0)];
if(m.season!==p.season){m.season=p.season;m.ss=m.n;m.hs.push(m.n);}
if(m.hs.length>PRESS_RECENT)m.hs.splice(0,m.hs.length-PRESS_RECENT);
return m;
}



var PRESS_RECENT=2;

function usable(t,vars){
var ok=true;
String(t).replace(/\{(\w+)\}/g,function(x,k){if(PRON_WORD.test(k))return x;var v=vars?vars[k]:undefined;if(v===undefined||v===null||v==='')ok=false;return x;});
return ok;
}
function tagOf(t){var m= /^([BWD])\|/.exec(String(t));return m?m[1]:'';}
function untag(t){return String(t).replace(/^[BWD]\|/,'');}

function qText(e){return Array.isArray(e)?e[0]:e;}


function ownAnswer(slot,vars,tk){
var L=Array.isArray(slot)?slot:[slot];
for(var i=0;i<L.length;i++){
var tg=tagOf(L[i]);
if((!tg||tg===tk||(tg==='B'&&tk==='D'))&&usable(untag(L[i]),vars))return fill(untag(L[i]),vars);
}
return fill(untag(L[L.length-1]),vars);
}


function pressPick(p,bucket,key,list,vars,seed,ok){
if(!list|| !list.length)return null;
var m=memOf(p),B=isObj(m[bucket])?m[bucket]:(m[bucket]={}),st=Array.isArray(B[key])?B[key]:(B[key]=[]),best= -1,bs=0,bh=0;
for(var i=0;i<list.length;i++){
var t=qText(list[i]);
if((ok&& !ok(t))|| !usable(untag(t),vars))continue;
var sv=num(st[i],0),hh=hash(seed+':'+i);
if(best<0||sv<bs||(sv===bs&&hh<bh)){best=i;bs=sv;bh=hh;}
}
if(best<0)return null;
while(st.length<list.length)st.push(0);
st[best]= ++m.n;
return{i:best,text:fill(untag(qText(list[best])),vars),fresh:bs<=m.ss};
}

function freshLeft(p,topic,vars,seasons){
var q=Q[topic],m=memOf(p),st=Array.isArray(m.q[topic])?m.q[topic]:[];
var since=seasons>1?num(m.hs[Math.max(0,m.hs.length-seasons)],m.ss):m.ss;
if(!q)return false;
for(var i=0;i<q.q.length;i++)if(num(st[i],0)<=since&&usable(qText(q.q[i]),vars))return true;
return false;
}

function deskOf(p,lvl){
var s=S(p),D=isObj(s.press.desk)?s.press.desk:(s.press.desk={}),want={school:2,club:2,domestic:3,franchise:3,international:4}[lvl]||3;
var outs=OUTLETS[lvl]||OUTLETS.club,RP=lvl==='school'?SCHOOL_REPORTERS:REPORTERS;
if(!Array.isArray(D[lvl])||D[lvl].length<want){
var taken={},out=[],k;
for(k in D)if(k!==lvl)(Array.isArray(D[k])?D[k]:[]).forEach(function(x){if(x)taken[x[0]]=1;});
var rng=rngFor(p.id+':desk:'+lvl),pool=RP.filter(function(n){return!taken[n];});
if(pool.length<want)pool=RP.slice();
while(out.length<want&&pool.length){var j=Math.floor(rng()*pool.length);out.push([pool[j],out.length%outs.length]);pool.splice(j,1);}
D[lvl]=out;
}
return D[lvl];
}











var STORY={
chase:{label:'THE COUNTDOWN',
open:['The papers have started a countdown: {need} to {mark}.','{need} to go to {mark}. The papers are counting them down.','The back pages have a new number for you: {need} to {mark}.','The countdown is on: {need} to {mark}. Every paper has a graphic.'],
end:['{mark}. The countdown is over, and the papers have moved on.','{mark}. The papers have taken the countdown graphic down.','{mark}. The number is yours. The papers want the next one.','{mark}, done. The back pages have found a new number.'],
fade:['The papers have stopped the countdown to {mark}. The number will wait.','The countdown to {mark} has gone quiet. The number is still there.']},
slump:{label:'THE LEAN SPELL',
open:['That\'s {spell} without a good day. The papers are calling it a slump.','The papers have noticed: {spell} without a good day.','The papers have counted {spell} without a good day. They call it a slump.'],
end:['The lean spell is over. The papers have found someone else to worry about.','A good day at last. The papers have dropped the word "slump".','The slump headlines are gone. A good day will do that.'],
fade:['The papers have stopped writing about the slump. They ran out of ways to say it.','The slump has dropped out of the papers. Nothing else has changed.']},
conv:{label:'FIFTIES, NOT HUNDREDS',
open:['This season: {fifties} and no hundred. The papers have started counting.','The papers are counting again: {fifties} this season, no hundred.','Another fifty and still no hundred. The papers count {fifties} this season.'],
end:['The hundred came. The papers have stopped counting your fifties.','A hundred at last. The papers have put the fifties away.','The fifties became a hundred. The papers need a new story.'],
fade:['A new season. The papers have stopped counting your fifties, for now.','A new season. The fifties count starts again at nothing.']},
name:{label:'THE NAME',
open:['The papers call you {legend}\'s {rel}. They will until you give them a reason not to.'],
end:['Your own headline, with your own name in it. {legend} gets the last line.'],
fade:['The papers have mostly stopped calling you {legend}\'s {rel}.']}
};
function storyLine(st,how){var L=STORY[st.k][how]||STORY[st.k].end;return L[Math.max(0,num(st.i,1)-1)%L.length];}
var RUN_MARKS=[1000,2000,3000,4000,5000,6000,7500,10000,12500,15000,20000],WKT_MARKS=[50,100,150,200,250,300,400,500,600,700];
var STORY_LIFE=15,STORY_GAP=3,ARCHIVE_GAP=8,ARCHIVE_SEASON=2,QB_MAX=5;
var NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
function numWord(n){return n>=0&&n<NUMW.length?NUMW[n]:String(n);}
function capFirst(t){t=String(t);return t.charAt(0).toUpperCase()+t.slice(1);}
function markText(n,w){return commas(n)+(w==='w'?' career wickets':' career runs');}

function logBest(e){
var b=e&&e.bat,r;
if(!b)return-1;
r=num(b.runs,-1);
if(Array.isArray(b.inns)){r= -1;b.inns.forEach(function(x){if(x&&num(x[0],-1)>r)r=num(x[0],-1);});}
return r;
}
function logRuns(e){
var b=e&&e.bat,r=0;
if(!b)return 0;
if(Array.isArray(b.inns)){b.inns.forEach(function(x){r+=x?num(x[0],0):0;});return r;}
return num(b.runs,0);
}
function storyOf(p){var st=S(p).press.st;return isObj(st)&&STORY[st.k]&&isObj(st.v)?st:null;}
function batsFor(p){return p.role!=='pace'&&p.role!=='spin';}
function bowlsFor(p){return p.role!=='batter'&&p.role!=='keeper';}

function storyVars(p,st){
var v=st.v,ct=careerTot(p),out={};
if(st.k==='chase'){
var need=Math.max(1,num(v.mk,0)-(v.w==='w'?ct.wkts:ct.runs));
out.mark=markText(v.mk,v.w);out.need=need+(v.w==='w'?(need===1?' wicket':' wickets'):(need===1?' run':' runs'));
}
if(st.k==='slump')out.spell=numWord(num(v.c,3))+' matches';
if(st.k==='conv')out.fifties=numWord(num(v.c,3))+' fifties';
if(st.k==='name'){var lg=p.legacy||{};out.legend=lg.name||'';out.rel=lg.relation||'son';}
return out;
}
function nextMark(list,now){for(var i=0;i<list.length;i++)if(list[i]>now)return list[i];return 0;}



function storyAfter(p,ctx){
var s=S(p),pr=s.press,L=p.stats.log||[],e=L[L.length-1],out={end:null,open:null,landmark:null};
if(!e||e.n!==p.stats.matches)return out;
if(!Array.isArray(pr.sx))pr.sx=[];
var st=storyOf(p),best=logBest(e),perf=num(e.perf,50),fx=ctx.fx||{},lvl=fx.level==='A'?'domestic':fx.level||levelOf(p);
var ct=careerTot(p),wk=e.bowl?num(e.bowl.wkts,0):0,rn=logRuns(e),lm=null,i;
for(i=0;i<RUN_MARKS.length&& !lm;i++)if(ct.runs>=RUN_MARKS[i]&&ct.runs-rn<RUN_MARKS[i])lm={mk:RUN_MARKS[i],w:'r'};
for(i=0;i<WKT_MARKS.length&& !lm;i++)if(ct.wkts>=WKT_MARKS[i]&&ct.wkts-wk<WKT_MARKS[i])lm={mk:WKT_MARKS[i],w:'w'};
if(lm)out.landmark={mark:markText(lm.mk,lm.w)};
var big=lvl!=='club'&&lvl!=='school'&&lvl!=='u19';

var lean=0;
for(i=L.length-1;i>=0&&num(L[i].perf,50)<34;i--)lean++;
var season=L.filter(function(x){return x&&x.season===p.season;}),fifties=0,tons=0;
season.forEach(function(x){var b=logBest(x);if(b>=100)tons++;else if(b>=50)fifties++;});
if(st){
if(st.k==='slump'&&perf<34)st.v.c=Math.max(num(st.v.c,3),lean);
if(st.k==='conv')st.v.c=fifties;
var ended=st.k==='chase'?(st.v.w==='w'?ct.wkts:ct.runs)>=num(st.v.mk,0)
:st.k==='slump'?perf>=62
:st.k==='conv'?best>=100
:st.k==='name'?big&&(best>=100||wk>=5):false;
var how=ended?'end':(st.k==='conv'&&st.s!==p.season)||p.stats.matches-num(st.m,0)>=STORY_LIFE||(st.k==='name'&&num(st.n,0)>=3)?'fade':null;
if(how){
var sv=storyVars(p,st),line=fill(storyLine(st,how),sv);
news(p,'press',line,'story');
pr.sx.push([st.k,p.season,st.k==='chase'?st.v.mk+st.v.w:0]);
if(pr.sx.length>6)pr.sx.splice(0,pr.sx.length-6);
out.end={k:st.k,how:how,label:STORY[st.k].label,line:line,v:sv};
pr.st=null;st=null;
}
}
if(!st&& !out.end){
var told=function(k,mk){return pr.sx.some(function(x){return x&&x[0]===k&&(mk?x[2]===mk:p.season-num(x[1],0)<1);});};
var k=null,v=null,nr=nextMark(RUN_MARKS,ct.runs),nw=nextMark(WKT_MARKS,ct.wkts);
if(batsFor(p)&&nr&&nr-ct.runs<=100&& !told('chase',nr+'r')){k='chase';v={mk:nr,w:'r'};}
else if(bowlsFor(p)&&nw&&nw-ct.wkts<=4&& !told('chase',nw+'w')){k='chase';v={mk:nw,w:'w'};}
else if(lean>=3&& !told('slump')){k='slump';v={c:lean};}
else if(batsFor(p)&&fifties>=3&& !tons&& !told('conv')){k='conv';v={c:fifties};}
else if(p.legacy&&p.legacy.name&&big&& !pr.sx.some(function(x){return x&&x[0]==='name';})){k='name';v={};}
if(k){
pr.sn=num(pr.sn,0)+1;
pr.st={k:k,s:p.season,m:p.stats.matches,a: -99,n:0,i:pr.sn,v:v};
var ol=fill(storyLine(pr.st,'open'),storyVars(p,pr.st));
news(p,'press',ol,'story');
out.open={k:k,label:STORY[k].label,line:ol};
}
}
return out;
}


function storyCard(p,story){
var so=storyOf(p);
if(story&&story.end)return{h:story.end.how,label:story.end.label,line:story.end.line};
if(story&&story.open)return{h:'open',label:story.open.label,line:story.open.line};
return so?{h:'on',label:STORY[so.k].label,line:fill(storyLine(so,'open'),storyVars(p,so))}:null;
}

function archivePick(p,ctx,lvl){
var pr=S(p).press,qb=Array.isArray(pr.qb)?pr.qb:[],ar=isObj(pr.ar)?pr.ar:null,opp=ctx.opp?ctx.opp.name:'',pick= -1;
if(!qb.length||(ar&&ar.s===p.season&&num(ar.n,0)>=ARCHIVE_SEASON))return null;
qb.forEach(function(e,i){
if(!isObj(e)|| !e.x||p.stats.matches-num(e.m,0)<ARCHIVE_GAP)return;
var same= !!opp&&e.o===opp;
if(!same&&e.s===p.season)return;
if(pick<0||(same&&qb[pick].o!==opp))pick=i;
});
if(pick<0)return null;
var e=qb[pick];
if(e.o!==opp&&hash(p.id+':arc:'+p.stats.matches)%2)return null;
var gap=p.season-num(e.s,p.season),when=gap<=0?'Earlier this season':gap===1?'Last season':capFirst(numWord(gap))+' seasons ago';
return{i:pick,vars:{said:e.x,about:e.a||'your game',when:when,whenl:when.toLowerCase()},by:e.w&&e.l===lvl?{who:e.w,outlet:e.u||''}:null};
}


var FILE_G={good:'your day against {opp}',bad:'a bad day against {opp}',self:'your game',rival:'your rivalry with {rival}',selection:'the selectors',final:'the final against {opp}'};
var ABOUT={hundred:'your hundred against {opp}',fifty:'your fifty against {opp}',fivefor:'your five wickets against {opp}',threefor:'your three wickets against {opp}',
duck:'your duck against {opp}',failure:'a quiet day against {opp}',hammered:'an expensive day against {opp}',drop:'a dropped catch against {opp}',
potm:'your Player of the Match award against {opp}',won:'the win over {opp}',lost:'the defeat by {opp}',form_hot:'your form',form_cold:'your form',
comeback:'your comeback',promise_kept:'a promise you kept',promise_broken:'a promise you made',persona:'your press name',captaincy:'the captaincy',
silence:'your silences',veteran:'your long career',turnaround:'a big day after a bad one',nineties:'getting out in the nineties',landmark:'a career landmark',
st_chase:'a career landmark',st_conv:'your fifties and the missing hundred',st_slump:'your lean spell',st_name:'your family name',generic:'your game',
bogey:'your record against {opp}',bogey_broken:'your record against {opp}',qualified:'the World Cup',final_next:'the final'};

var FILE_NOT= /^(?:(?:Until|Ask|Because|Since|Them|That|This|Both|Neither|Next|One|Two|Three|Fewer|Every|All|Plenty)\b|Yes\.|No\.)/;
function fileQuote(p,c,q,tone,said){
if((tone!=='confident'&&tone!=='provocative')|| !FILE_G[q.group]||c.filed||q.topic==='archive'|| /_end$/.test(q.topic)||q.topic==='capcall')return false;
var x=String(said||'');
if(x.length<20||x.length>90||x.indexOf('"')>=0||FILE_NOT.test(x))return false;
var pr=S(p).press,R=S(p).rival,ab=fill(ABOUT[q.topic]||FILE_G[q.group],{opp:c.opp||'them',rival:R?R.name:'your rival'});
if(!Array.isArray(pr.qb))pr.qb=[];
pr.qb.push({m:c.match,s:c.season,l:c.level||'',o:c.opp||'',a:ab.slice(0,60),x:x,w:q.who||'',u:q.outlet||''});
if(pr.qb.length>QB_MAX)pr.qb.splice(0,pr.qb.length-QB_MAX);
c.filed=1;
return true;
}


function holdPress(p,ctx,events,o){
o=o||{};
var s=S(p),set=s.settings.press,fx=ctx.fx||{};
if(s.press.pending)autoPress(p);
if(set==='off'&& !o.format){s.press.follow=[];return null;}

var tale=ctx.story=storyAfter(p,ctx);
var topics=pressTopics(p,ctx,events),weight=pressWeight(topics,fx);
var since=p.stats.matches-num(s.press.lastAt,-99),rep=ctx.report||{};
var potm= !!(rep.potm&&rep.potm.isYou),prefinal=topics.some(function(t){return t.topic==='final_next';});
var story=topics.some(function(t){return!t.follow&&t.w>=STORY_W;});
var minor=topics.some(function(t){return!t.follow&&t.w>=3;});
var due=false,fmt='room';
if(o.format)due=true;
else if(set==='big'){


if(story||prefinal)due=true;
else if(potm&&since>=2)due=true;
else if(minor&&since>=3&&(fx.level==='international'||fx.ko||hash(p.id+':'+p.stats.matches+':door')%2===0)){due=true;fmt='doorstep';}


if(due&&since<=1&& !prefinal&& !topics.some(function(t){return!t.follow&&(t.w>=8||t.topic==='cap');}))due=false;
}else{
var cool=Math.max(0,3-since)*PRESS_COOL*(set==='often'?0.5:0);
var head=topics.some(function(t){return!t.follow&&t.w>=7;});
due=set==='every'||weight>=PRESS_TIER[set]+cool||(head&&since>=2)||(set==='often'&&p.stats.matches%3===0&&since>=2);
}
if(!due){

s.press.follow=s.press.follow.filter(function(f){return p.stats.matches-f.at<5;});
return null;
}
if(o.format){fmt=o.format;if(fmt==='prefinal'&& !prefinal)topics.push({topic:'final_next',w:8.5,vars:{},follow:false});}
else if(prefinal)fmt='prefinal';
else if(potm&&fmt==='room')fmt='boundary';
s.press.lastAt=p.stats.matches;
topics.sort(function(a,b){return b.w-a.w||(a.topic<b.topic? -1:1);});

if(fmt==='boundary')topics.sort(function(a,b){return(b.topic==='potm')-(a.topic==='potm');});
var lvl=fx.level==='A'?'domestic':fx.level||levelOf(p),base=pressVars(p,ctx),facts=pressFacts(p,ctx),R=s.rival,k;
for(k in facts)base[k]=facts[k];
if(R){var hh=s.h2h[R.key]||{};base.outs=hh.o||0;base.quote=rivalText(p,'press',rivalVars(p,R),'q');}
var varsOf=function(t){
var v={},x;for(x in base)v[x]=base[x];for(x in t.vars)v[x]=t.vars[x];
if(t.topic==='hero'&&v.hero)v.$who=v.hero;
return v;
};
var n=fmt==='doorstep'?1:fmt==='boundary'?2:fmt==='prefinal'||set==='big'?3:weight>=5?4:3;

if(set==='big'&& !o.format&&since<=1)n=Math.min(n,2);
var used={},groups={},picked=[];
var pass=function(strict){
topics.forEach(function(t){
if(picked.length>=n||used[t.topic]|| !Q[t.topic])return;
var g=Q[t.topic].g;
if(fmt==='doorstep'&&t.follow)return;
if(groups[g]>=2||(t.topic==='generic'&&picked.length<2&&topics.length>2))return;


if(strict&& !t.follow&& !freshLeft(p,t.topic,varsOf(t),strict))return;
used[t.topic]=true;groups[g]=(groups[g]||0)+1;
picked.push(t);
});
};
pass(PRESS_RECENT);
if(picked.length<Math.min(n,2))pass(1);
if(picked.length<Math.min(n,2))pass(0);
if(!picked.length||(picked.length<2&&fmt!=='doorstep'))picked.push({topic:'generic',w:0,vars:{}});
if(picked.some(function(t){return t.topic==='persona';}))s.persona.asked=p.season;

picked.forEach(function(t){
var so=storyOf(p);
if(so&&t.topic==='st_'+so.k){so.a=p.stats.matches;so.n=num(so.n,0)+1;}
if(t.topic==='archive'&&Array.isArray(s.press.qb)&&s.press.qb[t.qbi]){
s.press.qb.splice(t.qbi,1);
var ar=isObj(s.press.ar)&&s.press.ar.s===p.season?s.press.ar:(s.press.ar={s:p.season,n:0});
ar.n=num(ar.n,0)+1;
}
});
var outlets=OUTLETS[lvl]||OUTLETS.club,desk=deskOf(p,lvl),ci=s.press.held|0,kd=dayKind(ctx);
var presenter=fmt==='boundary'?pickOf(PRESENTERS[lvl]||PRESENTERS.club,p.id+':tv:'+lvl):null;
var roomList=fmt==='room'?(ROOMS[lvl]||ROOMS.club):FORMAT_ROOMS[fmt]||ROOMS.club,seed0=p.id+':'+p.stats.matches;

var lateRooms=p.age>=30?LATE_ROOMS[fmt==='room'?lvl:fmt]:null;
if(lateRooms)roomList=roomList.concat(lateRooms);
var room=pressPick(p,'r',fmt==='room'?lvl:fmt,roomList,base,seed0+':room');
var conf={
id:'pc'+(++p.seq),season:p.season,match:p.stats.matches,key:fx.key||null,level:lvl,format:fmt,
title:fmt!=='room'?FORMAT_TITLE[fmt]:lvl==='international'?'POST-MATCH PRESS CONFERENCE':lvl==='club'?'A WORD WITH THE LOCAL PRESS':lvl==='school'?'A WORD FOR THE SCHOOL NEWSLETTER':'PRESS CONFERENCE',
room:room?room.text:fill(roomList[0],base),opp:base.opp,result:ctx.report?ctx.report.result:'',presenter:presenter,
questions:picked.map(function(t,i){
var q=Q[t.topic],vars=varsOf(t),g=q.g,seed=seed0+':'+t.topic+':'+i;


var pq=pressPick(p,'q',t.topic,q.q,vars,seed,function(x){return!/first ball you faced/.test(x)||num(vars.balls,0)===1;})||{i:0,text:fill(qText(q.q[0]),vars)};
var who,outlet;
if(presenter){who=presenter;outlet=fill(TV[lvl]||TV.domestic,base);}
else if(t.by&&t.by.who){who=t.by.who;outlet=t.by.outlet||'';}
else{var d=desk[(ci+i)%desk.length]||[REPORTERS[0],0];who=d[0];outlet=fill(outlets[num(d[1],0)%outlets.length],base);}
var tk=TOPIC_KIND[t.topic]||(DAY_TOPICS[t.topic]?kd:'');

var own=q.q[pq.i],ck=CAP_ANS[vars.capk]?vars.capk:'any';
return{id:'q'+i,k:t.topic+'.'+pq.i,topic:t.topic,group:g,by:who+(outlet?', '+outlet:''),who:who,outlet:outlet,follow: !!t.follow,tag:t.tag||null,text:pq.text,
answers:TONES.map(function(tone,ti){
if(Array.isArray(own))return{tone:tone,text:ownAnswer(own[ti+1],vars,tk)};
var pa=pressPick(p,'a','cap.'+ck+'.'+tone,CAP_ANS[ck][tone],vars,seed+tone);
return{tone:tone,text:pa?pa.text:CAP_ANS[ck][tone][0]};
}).concat([{tone:'silent',text:(pressPick(p,'a','silent',SILENT,vars,seed+'s')||{text:SILENT[0]}).text}]),offer:offerOf(g,seed),picked:null};
}),
fx:{morale:0,fans:0,team:0,selectors:0,lead:0,form:0,heat:0},done:false,

st:storyCard(p,tale)
};
s.press.pending=conf;

s.press.follow=fmt==='doorstep'?s.press.follow.filter(function(f){return p.stats.matches-f.at<5;}):[];

if(R&&base.quote&&conf.questions.some(function(q){return q.topic==='rival_words';}))addWords(p,R,'him',base.quote);
if(typeof TC.ProStories._tap==='function'){try{TC.ProStories._tap(clone(conf));}catch(et){}}
return conf;
}
function pendingPress(p){var c=S(p).press.pending;return c?clone(c):null;}
function applyFx(p,fx,k){
var s=S(p),out={};
k=num(k,1);
['morale','fans','team','selectors','lead'].forEach(function(x){
var v=Math.round(num(fx[x],0)*k);
if(!v)return;
var before=s.rel[x];
s.rel[x]=clamp(before+v,0,100);
out[x]=s.rel[x]-before;
});
var f=Math.round(num(fx.form,0)*k);
if(f){var fb=p.form;p.form=clamp(p.form+f,0,100);out.form=p.form-fb;}
var h=Math.round(num(fx.heat,0)*k);
if(h&&s.rival){var hb=s.rival.heat;s.rival.heat=clamp(hb+h,0,100);if(s.rival.stage!=='settled')s.rival.stage=stageOf(s.rival.heat);out.heat=s.rival.heat-hb;}
return out;
}
function fxFor(tone,group){
var base=TONE_FX[tone]||{},g=GROUP_FX[group]&&GROUP_FX[group][tone]||{},out={},k;
for(k in base)out[k]=base[k];
for(k in g)out[k]=(out[k]||0)+g[k];
return out;
}

function answerPress(p,qi,tone){
var s=S(p),c=s.press.pending;
if(!c)return{error:'none'};
var q=c.questions[qi];
if(!q)return{error:'none'};
if(q.picked)return{error:'answered'};
if(TONES.indexOf(tone)<0&&tone!=='silent')return{error:'tone'};
q.picked=tone;
var fx=applyFx(p,fxFor(tone,q.group),1);
for(var k in fx)c.fx[k]=(c.fx[k]||0)+fx[k];

var P=s.persona;
for(var t in P.t)P.t[t]=round1(P.t[t]*0.94);
P.t[tone]=round1((P.t[tone]||0)+1);


var said=null;
q.answers.forEach(function(a){if(a.tone===tone)said=a.text;});
var fwho=q.who?{who:q.who,outlet:q.outlet||''}:null;
if(tone==='confident'&&(q.group==='good'||q.group==='bad'))addFollow(p,'promise',fwho,said);
if(tone==='provocative'&&q.group==='selection')addFollow(p,'selectors',fwho,said);
if(tone==='provocative'&&q.group==='rival')addFollow(p,'rival',fwho,said);


if(q.group==='rival'&&s.rival&&tone!=='silent'){
var ans=null;
q.answers.forEach(function(a){if(a.tone===tone)ans=a;});
if(ans)addWords(p,s.rival,'you',ans.text);
if(tone==='provocative'||tone==='humble'){
var mk=tone==='provocative'?'harder':'cooler',was=s.rival.mood?s.rival.mood.k:null;
s.rival.mood={k:mk,m:p.stats.matches};

if(mk==='cooler'&&was!==mk)news(p,'rival',rivalText(p,'mood_cooler',rivalVars(p,s.rival)),'rival_mood');
fx.mood=mk;c.mood=mk;
}
}

var seed=c.id+':'+qi+':'+tone,who=q.who||'The reporter',R=REACT;
var room=R.crowd[c.format]||R.crowd.room;
var react={nod:fill(pickOf(R.nod[tone]||R.nod.humble,seed+'n'),{who:who}),crowd:pickOf(room[tone]||room.humble,seed+'c'),
headline:fill(pickOf(HEADLINE[tone]||HEADLINE.humble,seed+'h'),{name:p.name,quote:String(said||'No comment').replace(/"/g,'\'').replace(/[.!?]$/,''),$own:p})};


if(fileQuote(p,c,q,tone,said))react.filed=true;
return{ok:true,tone:tone,fx:fx,react:react};
}
var REACT={
nod:{humble:['{who} nods and writes it down.','{who} smiles. That will do nicely.'],confident:['{who} raises an eyebrow. That one will run.','{who} grins and checks the recorder is on.'],
deadpan:['{who} waits for more. There\'s no more.','{who} looks at the camera, then back at you.'],provocative:['{who} underlines it twice.','{who} looks up from the notebook. Really?'],
silent:['{who} sighs and moves on.','{who} lowers the microphone a little.']},
crowd:{
boundary:{humble:['Warm applause from the stand behind.'],confident:['A cheer goes up from the boundary seats.'],deadpan:['A laugh from the front row.'],
provocative:['Whistles and a few boos from the away end.'],silent:['A murmur from the crowd behind the rope.']},
room:{humble:['A few nods round the room.'],confident:['Pens move quickly round the room.'],deadpan:['A ripple of laughter round the room.'],
provocative:['The room goes quiet, then everybody types at once.'],silent:['A reporter at the back shakes their head.']},
prefinal:{humble:['A few nods round the room.'],confident:['The cameras flash. The trophy gleams.'],deadpan:['A ripple of laughter round the room.'],
provocative:['The room goes quiet, then everybody types at once.'],silent:['A reporter at the back shakes their head.']},
doorstep:{humble:['A passing fan gives you a thumbs-up.'],confident:['A kid by the gate cheers.'],deadpan:['The car park attendant laughs.'],
provocative:['A passing fan says "ooh".'],silent:['Your car beeps as you unlock it.']}
}
};


var SPIKY={rival:1,rival_up:1,rival_drop:1,rival_big:1,selection:1,captain:1};
function offerOf(group,seed){
var third=SPIKY[group]?'provocative':hash(seed)%3===0?'provocative':'deadpan';
return['humble','confident',third,'silent'];
}
function addFollow(p,kind,by,said){
var f=S(p).press.follow;
if(!f.some(function(x){return x.kind===kind;})){
var e={kind:kind,at:p.stats.matches};
if(by)e.by=by;
if(said)e.said=String(said).slice(0,140);
f.push(e);
}
}
var HEADLINE={
provocative:['"{quote}" \u2014 {name} lights the fuse','{name}: "{quote}"','FIRESTARTER: {name} says "{quote}"'],
confident:['"{quote}" \u2014 {name} backs {own.himself}','{name}: "{quote}"'],
silent:['{name} says nothing, at length','"No comment": {name} keeps it to {own.himself}'],
deadpan:['"{quote}" \u2014 {name}, deadpan as ever','{name} keeps it short: "{quote}"'],
humble:['"{quote}" \u2014 {name} keeps it humble','{name}: "{quote}"']
};

function finishPress(p,o){
var s=S(p),c=s.press.pending;
if(!c)return null;
var auto=0;
c.questions.forEach(function(q){if(!q.picked){q.picked='auto';auto++;}});
if(auto===c.questions.length){
var cool=applyFx(p,{fans: -1},1);
for(var ck in cool)c.fx[ck]=(c.fx[ck]||0)+cool[ck];
}
var picked=c.questions.filter(function(q){return q.picked!=='auto';});
var order=['provocative','silent','confident','deadpan','humble'],top=null;
order.forEach(function(t){if(!top)picked.forEach(function(q){if(!top&&q.picked===t)top=q;});});
var name=p.name,headline;



var skipT= !top&&PD()&&PD().freshLine?PD().freshLine(p,'press_skip',null,hash(c.id+':skip'),{plain:['']}):null;
if(!top)headline=fill(skipT||(skipT===''?'{name} did not take questions after the match.'
:pickOf(['{name} sent the media officer. The media officer read a statement about "taking the positives".',
'No questions answered: {name} had "a prior engagement". It was the ice bath.'],c.id)),{name:name});
else{
var ans=null;
top.answers.forEach(function(a){if(a.tone===top.picked)ans=a;});

headline=fill(pickOf(HEADLINE[top.picked]||HEADLINE.humble,c.id),{name:name,quote:ans?ans.text.replace(/"/g,'\'').replace(/[.!?]$/,''):'',$own:p});
}
var silentNow=picked.length&&picked.every(function(q){return q.picked==='silent';});
s.press.silentRun=silentNow?s.press.silentRun+1:picked.length?0:s.press.silentRun;
if(picked.length)s.persona.n++;
var before=s.persona.id;
s.persona.id=personaOf(p);


var personaNew=s.persona.id!==before&&s.persona.id!=='rookie';
if(personaNew){
s.persona.since=p.season;
news(p,'press','The press have a new name for you: '+PERSONAS[s.persona.id].label+'. '+fill(PERSONAS[s.persona.id].line,{$own:p}),'persona');
}


if(top||skipT!==''){var hn=news(p,'press',headline,'conference');if(o&&o.seen&&hn)hn.read=true;}

if(top&&TC.ProFeed&&typeof TC.ProFeed.onPress==='function'){
try{
var qa=null;
top.answers.forEach(function(a){if(a.tone===top.picked)qa=a;});
TC.ProFeed.onPress(p,{top:top.picked,quote:qa?qa.text:'',headline:headline,persona:s.persona.id});
}catch(ef){}
}

s.press.follow.forEach(function(f){
if(f.kind==='selectors')news(p,'press','The chairman of selectors responds to '+p.short+': "Noted. In pencil. Then rubbed out."','selectors');
if(f.kind==='rival'&&s.rival){
var rq=rivalText(p,'press',rivalVars(p,s.rival),'reply');
news(p,'rival',s.rival.name+' responds: '+rq,'rival');
addWords(p,s.rival,'him',rq);
}
});
s.press.held++;

if(top&&picked.length){
var tq=null;
top.answers.forEach(function(a){if(a.tone===top.picked)tq=a.text;});
var tw={provocative:3,deadpan:2.6,confident:2.2,humble:1.6,silent:1.2}[top.picked]||1;
if(silentNow&&picked.length>=2){tw=2.5;tq='No comment. ('+picked.length+' times)';}
tw+=(c.level==='international'?0.8:c.level==='franchise'?0.5:0)+(c.format==='prefinal'?0.6:0)+picked.length*0.15+(hash(c.id)%40)/100;
var A=awOf(p);
if(tq){
A.press.push({q:String(tq).slice(0,160),t:top.picked,w:round1(tw),opp:c.opp||'',m:c.match,f:c.format||'room'});
A.press.sort(function(a,b){return b.w-a.w;});
if(A.press.length>4)A.press.length=4;
}
}
s.press.log.push({season:c.season,match:c.match,tones:c.questions.map(function(q){return q.picked;})});
if(s.press.log.length>LIM.pressLog)s.press.log.splice(0,s.press.log.length-LIM.pressLog);
s.press.pending=null;
return{headline:headline,persona:persona(p),personaNew:personaNew,fx:clone(c.fx),follow:clone(s.press.follow),auto:auto,mood:c.mood||null,
story:c.st?clone(c.st):null};
}
function autoPress(p){return finishPress(p);}


var LEN_BANDS=[[-9,1.8],[1.8,4],[4,7],[7,9.5],[9.5,99]];
function bandOf(d){for(var i=0;i<LEN_BANDS.length;i++)if(d<LEN_BANDS[i][1])return i;return 4;}
function mapAfter(p,fm,ctx){
var M=S(p).map,pid=fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id;
var shots=[];
(ctx.wagon||[]).forEach(function(w){
if(w&&isFinite(w.angleDeg)&&w.runs>0)shots.push([round1(w.angleDeg),Math.round(clamp(num(w.dist,0.5),0,1.06)*100)/100,w.runs|0]);
});
(fm.log||[]).forEach(function(e){
if(!e)return;
if(e.s===pid&&e.a!==undefined&&e.r>0)shots.push([e.a,e.d,e.r|0]);
if(e.b===pid&&e.px!==undefined){
var res=e.w&&e.w!=='run_out'?9:e.r>=4?4:e.r>0?1:0;
M.balls.push([e.px,e.pd,res]);
var bi=bandOf(e.pd);
M.lengths.n[bi]++;
if(res===9)M.lengths.w[bi]++;
}
});
shots.forEach(function(sh){
var si=sectorOf(sh[0]);
M.sectors.runs[si]+=sh[2];
if(sh[2]===4)M.sectors.fours[si]++;
if(sh[2]>=6)M.sectors.sixes[si]++;
M.shots.push(sh);
});

var yb=ctx.report&&ctx.report.yourBatting;
if(!shots.length&&yb&&yb.runs>0&&fm.quick){
var tot=0,sec=M.sectors.runs;
sec.forEach(function(v){tot+=v;});
var lean=(hash(p.id+':lean')%9-4)/100;
var spread=tot>0?sec.map(function(v){return v/tot;}):[0.15+lean,0.15+lean,0.1,0.08,0.07,0.12-lean,0.18-lean,0.15];
spread.forEach(function(f,i){sec[i]+=Math.round(yb.runs*f);});
}

var Fm=TC.FullMatch,pf=null;
try{pf=Fm&&typeof Fm.playerFielding==='function'&& !fm.quick?Fm.playerFielding(fm):null;}catch(e){pf=null;}
if(pf){
var pos=pf.position||null;
if(pos)M.positions[pos]=(M.positions[pos]||0)+1;

(pf.log||[]).forEach(function(c){M.catches.push([c.kind||'regular',Math.round(num(c.difficulty,0.3)*100)/100,c.caught?1:0,pos,c.auto?1:0,p.season]);});
}else if(ctx.report&&ctx.report.catches){
for(var i=0;i<ctx.report.catches;i++)M.catches.push(['regular',0.3,1,null,0,p.season]);
}
if(M.shots.length>LIM.shots)M.shots.splice(0,M.shots.length-LIM.shots);
if(M.balls.length>LIM.balls)M.balls.splice(0,M.balls.length-LIM.balls);
if(M.catches.length>LIM.catches)M.catches.splice(0,M.catches.length-LIM.catches);
}

var EMBLEMS=[
{id:'first50',map:'bat',label:'FIRST FIFTY',test:function(p,ms){return!!ms.first50;}},
{id:'first100',map:'bat',label:'FIRST HUNDRED',test:function(p,ms){return!!ms.first100;}},
{id:'runs1000',map:'bat',label:'1,000 RUNS',test:function(p,ms){return!!ms['runs:1000'];}},
{id:'runs5000',map:'bat',label:'5,000 RUNS',test:function(p,ms){return!!ms['runs:5000'];}},
{id:'sixes50',map:'bat',label:'50 SIXES',test:function(p,ms,t){return t.sixes>=50;}},
{id:'sixes150',map:'bat',label:'150 SIXES',test:function(p,ms,t){return t.sixes>=150;}},
{id:'hs150',map:'bat',label:'150 IN AN INNINGS',test:function(p){return!!(p.records.hs&&p.records.hs.runs>=150);}},
{id:'test100',map:'bat',label:'TEST HUNDRED',test:function(p,ms){return!!ms.test100;}},
{id:'fast50',map:'bat',label:'FIFTY IN UNDER 25 BALLS',test:function(p){var f=Pro()&&Pro().fastest?Pro().fastest(p):null;return!!(f&&f.fifty&&f.fifty.balls<25);}},
{id:'firstwkt',map:'bowl',label:'FIRST WICKET',test:function(p,ms){return!!ms.firstwkt;}},
{id:'first5w',map:'bowl',label:'FIRST FIVE-FOR',test:function(p,ms){return!!ms.first5w;}},
{id:'wkts50',map:'bowl',label:'50 WICKETS',test:function(p,ms){return!!ms['wkts:50'];}},
{id:'wkts100',map:'bowl',label:'100 WICKETS',test:function(p,ms){return!!ms['wkts:100'];}},
{id:'test5w',map:'bowl',label:'TEST FIVE-FOR',test:function(p,ms){return!!ms.test5w;}},
{id:'yorkers',map:'bowl',label:'YORKER KING (10 YORKER WICKETS)',test:function(p){return S(p).map.lengths.w[0]>=10;}},
{id:'catches10',map:'field',label:'10 CATCHES',test:function(p,ms,t){return t.catches>=10;}},
{id:'catches50',map:'field',label:'50 CATCHES',test:function(p,ms,t){return t.catches>=50;}},
{id:'diver',map:'field',label:'THE DIVE (A DIVING CATCH)',test:function(p){return S(p).map.catches.some(function(c){return c[0]==='dive'&&c[2];});}},
{id:'safe',map:'field',label:'SAFE HANDS (20 HELD, 90%)',test:function(p,ms,t){return t.catches>=20&&t.catches/Math.max(1,t.catches+t.drops)>=0.9;}},
{id:'cap',map:'all',label:'INTERNATIONAL CAP',test:function(p){return!!(p.intl&&p.intl.caps&&(p.intl.caps.T20I||p.intl.caps.ODI||p.intl.caps.Test));}}
];
function careerTot(p){
var t={sixes:0,catches:0,drops:0,runs:0,wkts:0};
var L=p.stats&&p.stats.lines||{};
for(var k in L){var x=L[k];t.sixes+=num(x.bat&&x.bat.sixes,0);t.runs+=num(x.bat&&x.bat.runs,0);t.wkts+=num(x.bowl&&x.bowl.wkts,0);t.catches+=num(x.ct,0);t.drops+=num(x.dr,0);}
return t;
}
function map(p){
var M=S(p).map,ms={},t=careerTot(p);
(p.milestones||[]).forEach(function(m){ms[m.id]=m;});
var emblems=EMBLEMS.map(function(e){
var on=false;
try{on= !!e.test(p,ms,t);}catch(er){on=false;}
return{id:e.id,map:e.map,label:e.label,on:on};
});
var out=clone(M);
out.emblems=emblems;
out.sectorsMeta=SECTORS.map(function(sx){return{id:sx.id,label:sx.label,a:sx.a};});
out.totals=t;
return out;
}


function cardOf(p,fm,ctx,rated){
var rows=teamRows(fm),pid=fm.playerId!==undefined?fm.playerId:p.id,fx=ctx.fx||{};
var inns=innsOf(fm).map(function(inn){
var bt=fm.teams[inn.battingSide],bw=fm.teams[inn.battingSide==='A'?'B':'A'];
var bats=(inn.batters||[]).map(function(b,j){
var id=b.player?b.player.id:b.id,came=b.balls>0|| !!b.out||(typeof inn.nextBatIdx==='number'&&j<inn.nextBatIdx);
return came?[b.short||b.name,b.runs|0,b.balls|0,b.out?(b.out.how||'out'):'not out',String(id)===String(pid)?1:0]:null;
}).filter(Boolean);
var top=bats.slice().sort(function(a,b){return b[1]-a[1];}).slice(0,4);
bats.forEach(function(b){if(b[4]&&top.indexOf(b)<0)top.push(b);});
var bowls=(inn.bowlers||[]).filter(function(w){return(w.balls|0)>0;}).map(function(w){
var id=w.player?w.player.id:w.id;
return[w.short||w.name,U.formatOvers(w.balls|0),w.runs|0,w.wickets|0,String(id)===String(pid)?1:0];
});
var topW=bowls.slice().sort(function(a,b){return b[3]-a[3]||a[2]-b[2];}).slice(0,3);
bowls.forEach(function(w){if(w[4]&&topW.indexOf(w)<0)topW.push(w);});
return{team:bt?bt.short||bt.name:'',total:(inn.runs|0)+'/'+(inn.wickets|0)+(inn.declared?'d':''),
overs:U.formatOvers(inn.balls|0),bat:top,bowl:topW};
});
var rep=ctx.report||{},tot=careerTot(p);
return{key:fx.key||null,season:p.season,match:p.stats.matches,age:p.age,format:fx.format||fm.format,level:fx.level||fm.level||null,
title:(ctx.me?ctx.me.short:'')+' v '+(ctx.opp?ctx.opp.name:''),stage:fx.stage||'',comp:fx.compId||null,
result:rep.result||(fm.result?fm.result.text:''),won: !!rep.won,inns:inns,
you:{bat:rep.yourBatting?(rep.yourBatting.text||rep.yourBatting.runs+(rep.yourBatting.notOut?'*':''))+' ('+rep.yourBatting.balls+')':null,
bowl:rep.yourBowling?(rep.yourBowling.text||rep.yourBowling.wkts+'/'+rep.yourBowling.runs)+' ('+rep.yourBowling.overs+')':null,
rating:rated&&rated.you?rated.you.rating:null,potm: !!(rep.potm&&rep.potm.isYou)},
career:{m:p.stats.matches,runs:tot.runs,wkts:tot.wkts,catches:tot.catches}};
}
var CARD_MS={debut:1,cap:1,first:1,record:1};
function cardWorthy(p,ctx,rated){
var rep=ctx.report||{},fx=ctx.fx||{},why=null;
(rep.milestones||[]).forEach(function(m){if(!why&&CARD_MS[m.kind])why=m.kind==='record'?'record':m.kind;});
if(!why&&fx.ko==='final')why='final';
if(!why&&ctx.farewell)why='farewell';
if(!why&&rated&&rated.you&&rated.you.rating>=8.6)why='great';
if(!why&&rep.potm&&rep.potm.isYou&&fx.level==='international')why='potm';
if(!why&&ctx.rivalEvent)why='rival';
return why;
}
function storeCard(p,card,why){
var s=S(p),id='m'+card.match;
card.why=why;
s.cards[id]=card;
var keys=Object.keys(s.cards);
if(keys.length>LIM.cards){
keys.sort(function(a,b){return s.cards[a].match-s.cards[b].match;});
var drop=keys.filter(function(k){return['great','potm','rival','record'].indexOf(s.cards[k].why)>=0;});
(drop.length?drop:keys).slice(0,keys.length-LIM.cards).forEach(function(k){delete s.cards[k];});
}
return id;
}
var TL_KIND={
start:{icon:'bat',title:'THE START'},debut:{icon:'cap',title:'DEBUT'},cap:{icon:'cap',title:'CAPPED'},
first:{icon:'medal',title:'A FIRST'},career:{icon:'medal',title:'MILESTONE'},record:{icon:'star',title:'RECORD'},
milestone:{icon:'medal',title:'MILESTONE'},callup:{icon:'up',title:'CALL-UP'},dropped:{icon:'down',title:'DROPPED'},
award:{icon:'trophy',title:'AWARD'},contract:{icon:'contract',title:'SIGNED'},retired:{icon:'flag',title:'RETIRED'},
rival:{icon:'rival',title:'RIVALRY'},hero:{icon:'globe',title:'A HERO RETIRES'},world:{icon:'globe',title:'ALL-TIME'},
final:{icon:'trophy',title:'THE FINAL'},great:{icon:'star',title:'A GREAT DAY'},farewell:{icon:'flag',title:'FAREWELL'},
night:{icon:'trophy',title:'AWARDS NIGHT'},

injury:{icon:'down',title:'INJURED'},comeback:{icon:'up',title:'COMEBACK'},

format:{icon:'flag',title:'FORMAT FAREWELL'}
};
function fmtOfText(text){
var t=String(text||'');
if(/\bTest\b/.test(t))return'TEST';
if(/\bODI\b/.test(t))return'ODI';
if(/T20I|T20\b/.test(t))return'T20';
if(/T10/.test(t))return'T10';
return null;
}


function timeline(p,o){
o=o||{};
var s=S(p),out=[],byMatch={};
Object.keys(s.cards).forEach(function(k){byMatch[s.cards[k].match]=k;});
(p.timeline||[]).forEach(function(e,i){
var kind=e.kind==='milestone'?(/debut/i.test(e.text)?'debut': /cap #/i.test(e.text)?'cap': /^First/.test(e.text)?'first':'career'):e.kind;
var meta=TL_KIND[kind]||TL_KIND.milestone,card=null;
if(byMatch[e.match]&&(kind==='debut'||kind==='cap'||kind==='first'||kind==='career'||kind==='rival'||kind==='record'))card=byMatch[e.match];
var c=card?s.cards[card]:null;
out.push({id:'t'+i,season:e.season,age:e.age,match:e.match,kind:kind,icon:meta.icon,title:meta.title,text:e.text,
format:c?c.format:(e.format||fmtOfText(e.text)),level:c?c.level:null,card:card});
});

Object.keys(s.cards).forEach(function(k){
var c=s.cards[k];
if(out.some(function(e){return e.card===k;}))return;
var kind=c.why==='final'?'final':c.why==='farewell'?'farewell':c.why==='potm'||c.why==='great'?'great':c.why==='rival'?'rival':'great';
var meta=TL_KIND[kind];
out.push({id:'c'+k,season:c.season,age:c.age,match:c.match,kind:kind,icon:meta.icon,title:meta.title,
text:(c.stage?c.stage+': ':'')+c.title+' · '+[c.you.bat,c.you.bowl].filter(Boolean).join(' · ')+(c.you.rating?' · rated '+c.you.rating:''),
format:c.format,level:c.level,card:k});
});
out.sort(function(a,b){return b.match-a.match||b.season-a.season||(a.id<b.id?1: -1);});
if(o.format)out=out.filter(function(e){return!e.format||e.format===o.format||(o.format==='T20'&&e.format==='T20I');});
return out;
}
function card(p,id){var c=S(p).cards[id];return c?clone(c):null;}
function shareLink(t,k){var S=TC.Share;return S&&typeof S.withLink==='function'?S.withLink(t,k):t;}
function shareText(p,entryId){
var list=timeline(p),e=null;
list.forEach(function(x){if(x.id===entryId)e=x;});
var tot=careerTot(p);
if(e)return shareLink(p.name+' · '+e.title+' · Season '+e.season+' (age '+e.age+')\n'+e.text+'\n#CreaseToCap','career');
return shareLink(p.name+' ('+nationName(p.nation)+') · '+p.stats.matches+' matches · '+tot.runs+' runs · '+tot.wkts+' wickets\n'+
list.slice(0,5).map(function(x){return'· S'+x.season+' '+x.text;}).join('\n')+'\n#CreaseToCap','career');
}

function heroesUp(p,ctx){
var s=S(p),W=Wd();
if(!W)return null;
if(!s.heroes){
var list=[];
try{
['Test','ODI','T20I'].forEach(function(f){
W.records(f,'runs',60).concat(W.records(f,'wkts',60)).forEach(function(r){
if(r.real&& !r.retired&& !r.you&&r.nation===p.nation&&list.indexOf(r.id)<0)list.push(r.id);
});
});
}catch(e){list=[];}
s.heroes=list.slice(0,3).map(function(id){var v=W.player(id);return{id:id,name:v?v.name:String(id),done:false};});
}
var gone=null;
s.heroes.forEach(function(h){
if(h.done)return;
var v=null;
try{v=W.player(h.id);}catch(e){v=null;}
if(v&&v.status==='retired'){
h.done=true;gone=h.name;
tl(p,'hero',fill('Your {own.boyhood|girlhood} hero ',{$own:p})+h.name+' retired',{hero:h.id});
news(p,'press',pron(h.name+' has retired. You had {his} poster on your wall, and it\'s still there.',{$who:h}),'hero');
}
});
return gone;
}










var DEATH={T20:4,T10:2,ODI:10},DEATH_PAR={T20:1.5,T10:1.75,ODI:1.15};
function awOf(p){
var s=S(p),A=s.aw;
if(!isObj(A)||A.season!==p.season)A=s.aw={season:p.season,ducks:{},death:{},spells:[],pairs:{},drs:[],press:[],nines:{}};
['ducks','death','pairs','nines'].forEach(function(k){if(!isObj(A[k]))A[k]={};});
['spells','drs','press'].forEach(function(k){if(!Array.isArray(A[k]))A[k]=[];});
return A;
}
function spellScore(x){return x.w*10-x.r*0.25+num(x.k,0);}
function pairScore(x){return x[3]*10+x[1]/12+Math.max(0,x[2]-x[1]*1.25)/3+x[0]*4;}
function prune(obj,n,score){
var keys=Object.keys(obj);
if(keys.length<=n)return;
keys.sort(function(a,b){return score(obj[b])-score(obj[a]);});
keys.slice(n).forEach(function(k){delete obj[k];});
}

function tallyMatch(p,fm,ctx){
var A=awOf(p),rows=ctx.rows||teamRows(fm),fx=ctx.fx||{},pid=String(fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id);
var k0=(fx.level==='international'?1:0)+(fx.ko?1:0)+(fx.ko==='final'?1:0);
A.pid=pid;
var rowOf=function(id){return id!==undefined&&id!==null?rows[id]||null:null;};
innsOf(fm).forEach(function(inn){
var bt=fm.teams&&fm.teams[inn.battingSide];
(inn.batters||[]).forEach(function(b){
if(!b|| !b.out|| /retired/.test(String(b.out.how||'')))return;
var id=b.player?b.player.id:b.id;
if(id===undefined||id===null)return;

if((b.runs|0)>=90&&(b.runs|0)<=99){
var r9=rowOf(id),n9=A.nines[id]||(A.nines[id]=[0,(r9&&r9.name)||b.name||'',(r9&&r9.nation)||null,[]]);
n9[0]++;
n9[3].push(b.runs|0);
if(n9[3].length>4)n9[3].shift();
return;
}
if((b.runs|0)!==0)return;
var r=rowOf(id),d=A.ducks[id]||(A.ducks[id]=[0,0,(r&&r.name)||b.name||'',(r&&r.nation)||null]);
d[0]++;
if((b.balls|0)<=1)d[1]++;
});
(inn.bowlers||[]).forEach(function(w){
if(!w||(w.wickets|0)<3)return;
var id=w.player?w.player.id:w.id,r=rowOf(id);
A.spells.push({id:id,n:(r&&r.name)||w.name||'',na:(r&&r.nation)||null,w:w.wickets|0,r:w.runs|0,v:bt?bt.name||'':'',k:k0,you:String(id)===pid});
});
});
A.spells.sort(function(a,b){return spellScore(b)-spellScore(a);});
if(A.spells.length>8)A.spells.length=8;
prune(A.ducks,40,function(d){return d[0]*2+d[1];});
prune(A.nines,40,function(d){return d[0];});

var log=Array.isArray(fm.log)?fm.log:[],fk=formatOf(fm),dk=DEATH[fk],ov=num(fm.overs,0),now={};
log.forEach(function(e){
if(!e||e.s===undefined||e.s===null||e.b===undefined||e.b===null)return;
var wide=e.t==='wide',legal= !wide&&e.t!=='noball',conceded=e.t==='bye'||e.t==='legbye'?0:(e.r|0)+(wide||e.t==='noball'?Math.max(1,e.x|0):0);

if(dk&&ov>dk&&e.ball!==undefined){
var o=parseInt(String(e.ball).split('.')[0],10);
if(o>=ov-dk){
var r=rowOf(e.b),D=A.death[e.b]||(A.death[e.b]=[0,0,0,(r&&r.name)||'',(r&&r.nation)||null,0]);
if(legal){D[0]++;D[5]=round1(D[5]+DEATH_PAR[fk]);}
D[1]+=conceded;
if(e.w&&e.w!=='run_out'&&String(e.out)===String(e.s))D[2]++;
}
}

if(wide)return;
var a=String(e.s),b=String(e.b),key=a<b?a+'|'+b:b+'|'+a,m=now[key]||(now[key]={a:e.s,b:e.b,n:0,r:0,o:0});
m.n++;
if(!e.t||e.t==='noball')m.r+=e.r|0;
if(e.w&&e.w!=='run_out'&&String(e.out)===a)m.o++;
});
for(var key in now){
var m=now[key];
if(m.n<4&& !m.o)continue;
var ra=rowOf(m.a),rb=rowOf(m.b);
var P=A.pairs[key]||(A.pairs[key]=[0,0,0,0,(ra&&ra.name)||'',(rb&&rb.name)||'',-1,m.a,m.b,(ra&&ra.nation)||null]);
if(P[6]!==p.stats.matches){P[6]=p.stats.matches;P[0]++;}
P[1]+=m.n;P[2]+=m.r;P[3]+=m.o;
}
prune(A.pairs,30,pairScore);
prune(A.death,40,function(d){return d[0];});

DRS_NOTES.splice(0).forEach(function(d){
var w=1+k0+(d.kind==='lbw'?0.3:0)+(d.out?0.5:0);
A.drs.push({you:d.you,n:d.you?'':(ctx.opp?ctx.opp.name:''),t:d.text,w:round1(w),opp:ctx.opp?ctx.opp.name:''});
});
A.drs.sort(function(a,b){return b.w-a.w;});
if(A.drs.length>6)A.drs.length=6;
}


var DRS_NOTES=[];
(function listenDrs(){
var E=TC.Events;
if(!E||typeof E.on!=='function')return;
try{
E.on('match_start',function(){DRS_NOTES.length=0;});
E.on('ball_live',function(ev){
var ap=ev&&ev.full==='pro'?ev.drs:null,rv=ap&&ap.result;
if(!rv|| !rv.overturned)return;
var mine=(ap.reviewer==='batting'&&ev.batting)||(ap.reviewer==='fielding'&&ev.bowling),theirs=ap.reviewer==='fielding'&&ev.batting;
if(!mine&& !theirs)return;
var kind=ap.kind==='lbw'?'an lbw':ap.kind==='caught'?'a caught behind':'a decision';
var text=mine?(ap.reviewer==='batting'?'Reviewed '+kind+' given out. Overturned: not out.':'Reviewed '+kind+' that was turned down. Overturned: out.')
:'They reviewed '+kind+' not given against you. Overturned: out.';
DRS_NOTES.push({you: !!mine,kind:ap.kind,out:rv.final==='out',text:text});
if(DRS_NOTES.length>12)DRS_NOTES.shift();
});
}catch(e){}
})();

var SPECIALS=[
{id:'wall',title:'THE WALL',name:'The Wall',shape:'bat',tier:'silver',blurb:'For the most balls faced per dismissal.'},
{id:'comeback',title:'COMEBACK OF THE YEAR',name:'Comeback of the Year',shape:'shield',tier:'silver',blurb:'For the longest way back.'},
{id:'six',title:'SIX OF THE SEASON',name:'Six of the Season',shape:'ball',tier:'silver',blurb:'For clearing the rope more often than anyone.'},
{id:'spell',title:'SPELL OF THE SEASON',name:'Spell of the Season',shape:'ball',tier:'silver',blurb:'For the best figures of the season.'},
{id:'death',title:'DEATH OVERS SPECIALIST',name:'Death Overs Specialist',shape:'ball',tier:'silver',blurb:'For the tightest overs at the end of an innings.'},
{id:'drs',title:'DRS CALL OF THE YEAR',name:'DRS Call of the Year',shape:'plaque',tier:'bronze',blurb:'For the review that turned the umpire round.'},
{id:'rivalry',title:'RIVALRY OF THE SEASON',name:'Rivalry of the Season',shape:'plaque',tier:'silver',blurb:'For two players who still don\'t say hello.'},
{id:'presser',title:'PRESS CONFERENCE OF THE YEAR',name:'Press Conference of the Year',shape:'plaque',tier:'bronze',blurb:'For services to the back pages.'},
{id:'breakthrough',title:'BREAKTHROUGH PLAYER',name:'Breakthrough Player',shape:'star',tier:'silver',blurb:'For arriving.'},
{id:'fans',title:'FAN FAVOURITE',name:'Fan Favourite',shape:'star',tier:'silver',blurb:'Voted by the fans. Some of them twice.'},
{id:'duck',title:'THE DUCK AWARD',name:'The Duck Award',shape:'plaque',tier:'bronze',blurb:'For services to nought.'},

{id:'nines',title:'NERVOUS NINETIES',name:'Nervous Nineties',shape:'bat',tier:'bronze',blurb:'For the hundreds that got away.'},
{id:'umpires',title:'THE UMPIRES\' AWARD',name:'The Umpires\' Award',shape:'plaque',tier:'silver',blurb:'For walking when the umpire said not out.'}
];

var SOLO_SPECIALS={drs:1,presser:1,nines:1,umpires:1};
function nf(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}

function voteOf(noms,rng,k){
var votes=noms.map(function(n){return Math.max(0.01,num(n.score,1)*(1+(rng()-0.5)*(k||0.12))*num(n.boost,1));});
var wi=0;
votes.forEach(function(v,i){if(v>votes[wi])wi=i;});
var vmax=votes[wi],shares=votes.map(function(v){return Math.pow(v/vmax,6);}),tot=shares.reduce(function(a,b){return a+b;},0);
return{winner:wi,votes:shares.map(function(v){return Math.round(v*100/tot);})};
}



function buildSpecials(p,W,scope,night,rng){
var s=S(p),A=awOf(p),pid=A.pid||String(p.id),out=[],none=[],season=p.season;
var pool=[];
try{pool=W.seasonLeaders({scope:scope,nation:p.nation,kind:'player',n:150,youngAge:23})||[];}catch(e){pool=[];}
var prev=isObj(s.prevLines)&&s.prevLines.season===season-1?s.prevLines.L||{}:null;
var cut=pool.length>40?pool[39].score:pool.length?pool[pool.length-1].score:0;
var wv=function(id){try{return id!==undefined&&id!==null&&W.player?W.player(id):null;}catch(e){return null;}};
var inScope=function(na,you){return you||scope!=='nation'|| !na||na===p.nation;};
var fromRow=function(x,stat,score){
return{id:x.id,name:x.you?p.name:x.name,short:x.you?p.short:x.short,nation:x.nation,team:x.franchiseName||x.teamName||'',
stat:stat,you: !!x.you,score:round1(score)};
};
var fromId=function(id,name,nation,stat,score,you){
var v=you?null:wv(id);
return{id:you?p.id:id,name:you?p.name:v&&v.name?v.name:name,short:you?p.short:v&&v.short?v.short:'',nation:you?p.nation:v&&v.nation?v.nation:nation,
team:v?v.franchiseName||v.teamName||'':'',stat:stat,you: !!you,score:round1(score)};
};
var NB=' ',pl=function(n,one,many){return n+NB+(n===1?one:many);};
var C={};

C.wall=pool.filter(function(x){return x.inns>=5&&x.balls>=150;}).map(function(x){
var outs=Math.max(1,x.inns-x.no),bpd=x.balls/outs;
return fromRow(x,nf(x.balls)+NB+'balls faced · out every '+Math.round(bpd),bpd*Math.min(1.3,Math.sqrt(x.balls/400)));
});

C.six=pool.filter(function(x){return x.sixes>=3;}).map(function(x){
return fromRow(x,pl(x.sixes,'six','sixes')+(x.sr?' · strike rate '+Math.round(x.sr):''),x.sixes+num(x.sr,0)/100);
});

var youngWin=null;
(night.categories||[]).forEach(function(c){if(c.id==='young'&&c.nominees[c.winner])youngWin=String(c.nominees[c.winner].id);});
C.breakthrough=pool.filter(function(x){
var pv=prev?prev[x.id]:null;
return num(x.age,99)<=25&&x.score>=cut&&String(x.id)!==youngWin&&(!pv||pv[0]<x.score*0.5);
}).map(function(x){return fromRow(x,statLine(x),x.score);});

C.comeback=prev?pool.filter(function(x){var pv=prev[x.id];return num(x.age,0)>=26&&x.score>=cut&&pv&&pv[0]<x.score*0.5;}).map(function(x){
var pv=prev[x.id];
return fromRow(x,(pv[2]?nf(pv[2])+NB+'runs':pv[3]?pv[3]+NB+'wkts':pl(pv[1],'match','matches'))+' last season · '+statLine(x).replace(/^.*?·\s/,''),x.score-pv[0]);
}):[];
var hurt=(function(){
var Fm=TC.ProForm,L=p.formState&&Array.isArray(p.formState.log)?p.formState.log:[],lab=null;
L.forEach(function(x){var t=Fm&&Fm.INJURIES?Fm.INJURIES[x.kind]:null;if(x.season===season&&t)lab=t.label;});
return lab;
})();
var meRow=null;
pool.forEach(function(x){if(x.you)meRow=x;});
if(hurt&&meRow&&meRow.score>=cut&& !C.comeback.some(function(n){return n.you;}))C.comeback.push(fromRow(meRow,'Back from a '+String(hurt).toLowerCase()+' · '+statLine(meRow).replace(/^.*?·\s/,''),meRow.score*0.6));

C.fans=pool.map(function(x){
var ent=x.sixes*4+x.fours+x.wkts*3+x.catches*3+(x.sr>=140&&x.runs>=150?25:0)+(x.star?30:0)+(x.real?10:0);
var parts=[];
if(x.sixes)parts.push(pl(x.sixes,'six','sixes'));
if(x.wkts)parts.push(pl(x.wkts,'wkt','wkts'));
if(x.catches>=5)parts.push(pl(x.catches,'catch','catches'));
if(!parts.length)parts.push(nf(x.runs)+NB+'runs');
var n=fromRow(x,parts.join(NB+'· '),ent);
if(x.you)n.boost=0.8+s.rel.fans/100;
return n;
});

var spells=A.spells.map(function(x){return fromId(x.id,x.n,x.na,x.w+'/'+x.r+(x.v?' v '+x.v:''),spellScore(x),x.you);});
try{
(W.news(season*100)||[]).forEach(function(x){
var m=x&&x.kind==='milestone'? /takes (\d+)\/(\d+)/.exec(String(x.text)):null,id=m&&x.ids?x.ids[0]:null;
if(!m||id===undefined||id===null)return;
var v=wv(id);
if(!v||v.you)return;
var vs= /\bv(?:s)?\.? ([A-Z][\w .'-]+?)(?:[,.(]|$)/.exec(String(x.text));
spells.push(fromId(id,v.name,v.nation,m[1]+'/'+m[2]+(vs?' v '+vs[1]:''),spellScore({w: +m[1],r: +m[2],k:1}),false));
});
}catch(e){}
C.spell=spells;

C.death=Object.keys(A.death).filter(function(id){return A.death[id][0]>=18;}).map(function(id){
var D=A.death[id],econ=D[1]*6/D[0];
return fromId(id,D[3],D[4],D[0]+NB+'balls at the death · '+econ.toFixed(1)+' an over'+(D[2]?' · '+pl(D[2],'wkt','wkts'):''),D[5]-D[1]+D[2]*6+20,String(id)===pid);
});

C.drs=A.drs.map(function(d,i){
var n=d.you?fromId(p.id,p.name,p.nation,d.t+(d.opp?' v '+d.opp:''),d.w,true):{id:null,name:'The '+d.n+' captain',short:'',nation:null,team:d.n,stat:d.t,you:false,score:d.w};
n.k=i;
return n;
});

var seenDrs={};
C.drs=C.drs.filter(function(n){var k=n.you?'you':n.name;if(seenDrs[k])return false;seenDrs[k]=1;return true;});

var R=s.rival;
C.rivalry=Object.keys(A.pairs).filter(function(k){return A.pairs[k][0]>=2;}).map(function(k){
var P=A.pairs[k],ida=String(P[7]),idb=String(P[8]),youIn=ida===pid||idb===pid,other=ida===pid?idb:idb===pid?ida:null;
var va=wv(P[7]),vb=wv(P[8]),na=ida===pid?p.name:va&&va.name?va.name:P[4],nb=idb===pid?p.name:vb&&vb.name?vb.name:P[5];
var sc=pairScore(P)+(R&&youIn&&String(R.id)===other?15+R.heat/5:0);

var pair=youIn?[p.name,ida===pid?nb:na]:[na,nb];
return{id:youIn?other:P[7],name:pair[0]+' v '+pair[1],short:'',nation:youIn?(ida===pid?(vb&&vb.nation):(va&&va.nation))||null:P[9],
team:'',stat:pl(P[0],'meeting','meetings')+' · '+nf(P[1])+NB+'balls · '+pl(P[3],'wicket','wickets')+' · '+nf(P[2])+NB+'runs',
you:youIn,pair:pair,score:round1(sc)};
});


var rvLately=(s.nights||[]).some(function(n){return n&&num(n.season,0)>=season-2&&n.season<season&&(n.won||[]).indexOf('rivalry')>=0;});
if(rvLately)C.rivalry=C.rivalry.filter(function(n){return!n.you;});

C.presser=A.press.slice(0,1).map(function(x){return fromId(p.id,p.name,p.nation,'"'+x.q+'"'+(x.opp?' (after '+x.opp+')':''),x.w,true);});
if(R&&Array.isArray(R.words)){
var rw=null;
R.words.forEach(function(w){if(w&&w.by==='him'&&w.s===season&&(!rw||String(w.t).length>String(rw.t).length))rw=w;});
if(rw)C.presser.push(fromId(R.id,R.name,R.nation||null,'"'+String(rw.t).replace(/^"|"$/g,'')+'"',2+num(R.heat,0)/30,false));
}

C.duck=Object.keys(A.ducks).filter(function(id){return A.ducks[id][0]>=2;}).map(function(id){
var d=A.ducks[id];
return fromId(id,d[2],d[3],pl(d[0],'duck','ducks')+(d[1]?' · '+d[1]+' golden':''),d[0]+d[1]*0.5,String(id)===pid);
});

C.nines=Object.keys(A.nines).filter(function(id){return A.nines[id][0]>=1;}).map(function(id){
var d=A.nines[id],sc=(d[3]||[]).slice().sort(function(a,b){return b-a;});
return fromId(id,d[1],d[2],'Out on '+sc.join(', '),d[0]*10+(sc[0]||90)/10,String(id)===pid);
});

var CS=isObj(p.care)&&isObj(p.care.sp)?p.care.sp:null;
C.umpires=CS&&num(CS.ump,0)===season?[fromId(p.id,p.name,p.nation,'Walked for an edge the umpire missed',5,true)]:[];
SPECIALS.forEach(function(sp){
var list=(C[sp.id]||[]).filter(function(n){return n&&n.name&&inScope(n.nation,n.you);});
list.sort(function(a,b){return b.score-a.score||(String(a.name)<String(b.name)? -1:1);});

var seen={};
list=list.filter(function(n){var k=n.pair?n.name:n.you?'you':String(n.id);if(seen[k])return false;seen[k]=1;return true;}).slice(0,3);
if(!list.length||(list.length<2&& !SOLO_SPECIALS[sp.id])){none.push(sp.name);return;}
var v=voteOf(list,rng,sp.id==='fans'?0.3:0.1);
list.forEach(function(n){delete n.boost;delete n.k;});
out.push({id:sp.id,title:sp.title,name:sp.name,shape:sp.shape,tier:sp.tier,blurb:sp.blurb,special:true,nominees:list,winner:v.winner,votes:v.votes});
});

var L={};
pool.slice(0,100).forEach(function(x){L[x.id]=[Math.round(x.score),x.m|0,x.runs|0,x.wkts|0];});
pool.forEach(function(x){if(x.you)L[x.id]=[Math.round(x.score),x.m|0,x.runs|0,x.wkts|0];});
return{cats:out,none:none,prev:{season:season,L:L}};
}



var RACE={key:null,v:null};
var RACE_CATS=[{id:'pots',kind:'player',title:'PLAYER OF THE SEASON'},{id:'bat',kind:'bat',title:'BEST BATTER'},
{id:'bowl',kind:'bowl',title:'BEST BOWLER'},{id:'young',kind:'young',title:'YOUNG PLAYER'}];
function race(p){
var W=Wd();
if(!p|| !W||typeof W.seasonLeaders!=='function'||p.retired||(p.cur&&p.cur.ended))return null;
var key=p.id+':'+p.season+':'+p.stats.matches;
if(RACE.key===key)return clone(RACE.v);
var played=(p.stats.log||[]).filter(function(e){return e&&e.season===p.season;}).length;
var lvl=levelOf(p),scope=lvl==='international'||lvl==='franchise'?'world':'nation',best=null;
var s0=S(p),rv=s0.rival?String(s0.rival.id):null,ln=s0.nights.length?s0.nights[s0.nights.length-1]:null;
var lastSnub=ln&&ln.season===p.season-1?ln.snubCat||null:null;
if(played>=3){
var run=function(){
RACE_CATS.forEach(function(c){
if(c.kind==='young'&&num(p.age,99)>23)return;
var list=[];
try{list=W.seasonLeaders({scope:scope,nation:p.nation,kind:c.kind,n:12,youngAge:23})||[];}catch(e){list=[];}
var rank=0;
list.forEach(function(x,i){if(x.you&& !rank)rank=i+1;});
if(!rank||rank>5)return;
if(!best||rank<best.rank){
best={cat:c.id,title:c.title,rank:rank,n:list.length,scope:scope,
top:list.slice(0,3).map(function(x){return{name:x.you?p.name:x.name,you: !!x.you,nation:x.nation,rival: !!(rv&&String(x.id)===rv)};})};
best.leader=best.top[0];

best.rival=null;
list.slice(0,5).forEach(function(x,i){if(rv&& !x.you&&String(x.id)===rv)best.rival={rank:i+1,name:x.name};});

best.reply= !!(lastSnub&&lastSnub===c.id);
}
});
};
if(typeof W.readScope==='function')W.readScope(run);else run();
}
RACE.key=key;RACE.v=best;
return clone(best);
}


var NIGHT_HOSTS=['Dennis Plumridge','Marjorie Kettle','Sipho Nkwane','Ravi Bhatnagar','Gwen Underhill','Trevor Askew'];
var NIGHT_VENUES={
nation:['the Function Room of the {city} Country Club','the {city} Civic Centre (the big hall, not the small hall)','a hotel ballroom in {city} with a slightly sticky carpet'],
world:['the Grand Ballroom, {city}','an enormous glass hall in {city} with its own weather','the Opera House, {city}: four hundred guests and one microphone'],

hall:['the clubhouse at {city}, the chairs stacked against the honours board','the {city} Bowls Club hall (the cricket club\'s roof is being done)','the Function Room of the {city} Country Club'],
ballroom:['a hotel ballroom in {city} with a slightly sticky carpet','the Grand Ballroom of the {city} Regent: chandeliers, and no air','the {city} Civic Centre (the big hall, not the small hall)'],
tv:['the Grand Ballroom, {city}, live on television','an enormous glass hall in {city} with its own weather','the Opera House, {city}: four hundred guests and one microphone']
};

var HOST_LINES={
first:{hall:'A first awards night for {short}. {own.He} has worn a tie. It\'s a clip-on.',ballroom:'A first big night for {short}. {own.His} mum has bought a new hat for it. It\'s a large hat.',
tv:'{own.His} first time on the big stage. {short} has been told which camera to look at.'},
pots:'Last year\'s Player of the Season is with us. {short} has brought the trophy back, as asked. It has a small dent.',
won:'{short} went home with {n} last year. {own.He} still mentions it. Mostly to people who were there.',
snub:'Last year the voters left {short} out in the cold. {own.He} has been very gracious about it. Mostly in interviews.',
back:'{short} is back with us. Last year {own.he} clapped politely all evening. Tonight, who knows.',

speech:{
humble:'Last year {short} thanked everyone in the room by name. It took a while. We have booked the hall for longer tonight.',
confident:'Last year {short} told this room {own.he} would be back for more. {own.He} is back. We\'ll see about the more.',
deadpan:'Last year {short} gave the shortest speech this night has ever had. We\'ve left a little more time tonight. Just in case.',
provocative:'Last year {short} had a few words for the voting panel. The panel is here again. They have long memories.'
}
};
var NIGHT_ROOM={club:'hall',domestic:'ballroom',franchise:'ballroom',international:'tv'};


function venueOf(list,p){return list&&list.length?list[(hash(p.id+':v')+num(p.season,0))%list.length]:'';}
function hostLine(p,room){
var s=S(p),last=s.nights.length?s.nights[s.nights.length-1]:null,v={short:String(p.name||p.short||'').trim().split(/\s+/).pop(),$own:p};
if(!last)return fill(HOST_LINES.first[room]||HOST_LINES.first.hall,v);
var won=Array.isArray(last.won)?last.won:[];
if(last.speech&&HOST_LINES.speech[last.speech])return fill(HOST_LINES.speech[last.speech],v);
if(won.indexOf('pots')>=0)return fill(HOST_LINES.pots,v);
if(won.length){v.n=won.length===1?'an award':won.length+' awards';return fill(HOST_LINES.won,v);}
if(last.snub)return fill(HOST_LINES.snub,v);
return fill(HOST_LINES.back,v);
}
var CATS=[
{id:'pots',title:'PLAYER OF THE SEASON',kind:'player',shape:'cup',tier:'gold'},
{id:'young',title:'YOUNG PLAYER OF THE SEASON',kind:'young',shape:'star',tier:'silver'},
{id:'bat',title:'BEST BATTER',kind:'bat',shape:'bat',tier:'gold'},
{id:'bowl',title:'BEST BOWLER',kind:'bowl',shape:'ball',tier:'gold'},
{id:'catch',title:'CATCH OF THE SEASON',kind:'catch',shape:'plaque',tier:'silver'},
{id:'moment',title:'MOMENT OF THE SEASON',kind:'moment',shape:'shield',tier:'silver'}
];
var CATCH_DESC=['one-handed at deep square leg, the other hand holding the cap on','a full-length dive at gully that the cameras missed and the crowd didn\'t',
'running back from mid-off, over {his} shoulder, into the sun','at the rope, juggled twice, the third time in the air over it',
'a reflex grab at short leg, eyes shut, still not sure how','at slip, at ankle height, off a thick edge travelling quite fast'];



function avg2(v){var n=Number(v);return isFinite(n)?n.toFixed(2):String(v);}
function statLine(x){
var parts=[],NB='\u00a0';
if(x.runs)parts.push(x.runs+NB+'runs'+(x.avg?NB+'at'+NB+avg2(x.avg):''));
if(x.wkts)parts.push(x.wkts+NB+'wkts'+(x.bAvg?NB+'at'+NB+avg2(x.bAvg):''));
if(!parts.length&&x.catches)parts.push(x.catches+NB+'catches');
return(x.m?x.m+NB+'matches'+NB+'· ':'')+parts.join(NB+'· ');
}
function nominee(x,p){
return{id:x.id,name:x.you?p.name:x.name,short:x.you?p.short:x.short,nation:x.nation,team:x.franchiseName||x.teamName||'',
age:x.age,stat:statLine(x),you: !!x.you,score:Math.round(num(x.score,0)*10)/10,real: !!x.real};
}





function moments(p,W,scope){
var out=[],s=S(p),season=p.season,told={};
(p.milestones||[]).forEach(function(m){if(m&&m.season===season)told[m.match]=1;});
var BK=p.book&&p.book.cur&&p.book.cur.s===season&&Array.isArray(p.book.cur.ms)?p.book.cur.ms:[];
BK.forEach(function(e){if(e&& /^(record|hat|200|250|300|400|500|600|700|800|900|1000)$/.test(String(e.ty)))told[e.m]=1;});
var best=null;
s.ratings.log.forEach(function(r){if(r.season===season&& !told[r.n]&&(!best||r.r>best.r))best=r;});
var R=s.rival;
if(R&&R.showdown&&R.showdown.season===season&&R.showdown.won)out.push({you:true,text:'Beating '+R.name+' in the final',w:9.1});
if(best&&best.r>=8.5)out.push({you:true,text:'A '+best.r+'/10 day against '+best.opp,w:6.2+(best.r-8.5)*2});
if(W){
var n=[];
try{n=W.news((season)*100);}catch(e){n=[];}
n.filter(function(x){
if(x.kind!=='milestone')return false;
if(scope!=='nation')return true;
var v=null;
try{v=x.ids&&x.ids[0]?W.player(x.ids[0]):null;}catch(e){v=null;}
return!!(v&&v.nation===p.nation);
}).slice(0,12).forEach(function(x){
var w= /double century|double/i.test(x.text)?9.4: /Maiden/i.test(x.text)?8: /takes \d\//.test(x.text)?8.4: /passes/.test(x.text)?8.6:7.6;
out.push({you:false,text:x.text,w:w,id:x.ids&&x.ids[0]});
});
}
out.sort(function(a,b){return b.w-a.w;});
var mine=out.filter(function(x){return x.you;})[0],rest=out.filter(function(x){return!x.you;}).slice(0,3);

if(mine&&rest.length>=3&&mine.w<rest[2].w*0.92)mine=null;
if(mine&&rest.length>=3)rest=rest.slice(0,2);
var list=(mine?[mine]:[]).concat(rest);
list.sort(function(a,b){return b.w-a.w;});
return list;
}

function buildNight(p){
var W=Wd(),s=S(p);
if(!W||typeof W.seasonLeaders!=='function')return null;
var lvl=levelOf(p),scope=lvl==='international'||lvl==='franchise'?'world':'nation',nat=PD().nation(p.nation);
var rng=rngFor(p.id+':night:'+p.season),host=NIGHT_HOSTS[Math.floor(rng()*NIGHT_HOSTS.length)];
var room=NIGHT_ROOM[lvl]||'hall';
var city=scope==='world'?pickOf(['London','Dubai','Mumbai','Melbourne','Cape Town'],p.id+p.season):room==='hall'?(p.homeCity||nat.cities[0]):(nat.cities[0]||p.homeCity);


var night={season:p.season,scope:scope,title:scope==='world'?'THE WORLD CRICKET AWARDS':'THE '+nat.name.toUpperCase()+' CRICKET AWARDS',
venue:fill(venueOf(NIGHT_VENUES[room],p),{city:city}),host:host,categories:[],won:[],speech:null,seen:false,
level:lvl,room:room,hostLine:hostLine(p,room),rivalId:s.rival?String(s.rival.id):null,rival:s.rival?s.rival.name:null,
specials:[],none:[],firstPots:false};
var avg=s.ratings.seasons[p.season];
var youRating=avg&&avg.n>=4?avg.sum/avg.n:null;

var wonYoung=(s.nights||[]).some(function(n){return(n.winners||[]).some(function(w){return w.cat==='young'&&w.you;});});
CATS.forEach(function(c){
var noms=[];
if(c.kind==='moment'){
noms=moments(p,W,scope).map(function(m){return{id:m.id||(m.you?p.id:null),name:m.you?p.name:(m.id?(W.player(m.id)||{}).name||'':''),stat:m.text,you:m.you,score:m.w};});
}else{
var list=[];
try{list=W.seasonLeaders({scope:scope,nation:p.nation,kind:c.kind,n:8,youngAge:23});}catch(e){list=[];}
if(c.kind==='young'&&wonYoung)list=list.filter(function(x){return!x.you;});


if(c.kind==='young'){
var pc=night.categories.filter(function(k){return k.id==='pots';})[0],pw=pc?pc.nominees[pc.winner]:null;
if(pw)list=list.filter(function(x){return pw.you? !x.you:String(x.id)!==String(pw.id);});
}
var top=list.slice(0,3),you=null;
list.forEach(function(x){if(x.you)you=x;});

if(you&&top.indexOf(you)<0&&top.length>=3&&you.score>=top[2].score*0.88)top[2]=you;
noms=top.map(function(x){return nominee(x,p);});
if(c.kind==='catch'){


var mine=S(p).map.catches.filter(function(k){return k[2]&&k[5]===p.season;}).sort(function(a,b){return b[1]-a[1];})[0];
noms.forEach(function(n){var cd=pron(CATCH_DESC[hash(n.id+':'+p.season)%CATCH_DESC.length],{$who:n});n.stat=cd.charAt(0).toUpperCase()+cd.slice(1)+'.';n.score=0.55+(hash(n.id+'c'+p.season)%30)/100;});
if(mine&&mine[1]>=0.45&& !noms.some(function(n){return n.you;})){
noms.pop();
noms.push({id:p.id,name:p.name,short:p.short,you:true,stat:'Your '+(mine[0]==='dive'?'full-length dive':mine[0]==='boundary'?'catch at the rope':mine[0]==='running'?'running catch':'catch')+(mine[3]?' at '+String(mine[3]).replace(/([A-Z])/g,' $1').toLowerCase():''),score:mine[1]+0.1});
}
}
}
if(!noms.length)return;

var votes=noms.map(function(n){
var v=num(n.score,1)*(1+(rng()-0.5)*0.12);
if(n.you&&c.kind==='moment')v*=1+s.rel.fans/900;
if(n.you&&youRating!==null&&c.kind!=='moment'&&c.kind!=='catch')v*=1+(youRating-6.5)*0.03;
return Math.max(0.01,v);
});
var wi=0;
votes.forEach(function(v,i){if(v>votes[wi])wi=i;});
var vmax=votes[wi],shares=votes.map(function(v){return Math.pow(v/vmax,6);});
var tot=shares.reduce(function(a,b){return a+b;},0);
var cat={id:c.id,title:c.title,shape:c.shape,tier:c.tier,nominees:noms,winner:wi,votes:shares.map(function(v){return Math.round(v*100/tot);})};
night.categories.push(cat);
if(noms[wi].you)night.won.push(c.id);
});

try{
var sp=buildSpecials(p,W,scope,night,rng);
night.specials=sp.cats;night.none=sp.none;
sp.cats.forEach(function(c){if(c.nominees[c.winner]&&c.nominees[c.winner].you)night.won.push(c.id);});
night._prev=sp.prev;
}catch(e){night.specials=[];night.none=[];}

night.firstPots=night.won.indexOf('pots')>=0&& !(s.nights||[]).some(function(n){return(n.won||[]).indexOf('pots')>=0;});

night.snub=night.categories.some(function(c){
var top= -1,best= -Infinity;
c.nominees.forEach(function(n,i){if(num(n.score,-Infinity)>best){best=num(n.score,-Infinity);top=i;}});
var snubbed=top>=0&&c.nominees[top].you&&c.winner!==top;
if(snubbed&& !night.snubCat)night.snubCat=c.id;
return snubbed;
});

var lastN=s.nights.length?s.nights[s.nights.length-1]:null;
if(lastN&&lastN.snubCat&&lastN.season===p.season-1)night.proveIt=lastN.snubCat;
return night;
}

function nightCats(nt){return(nt&&Array.isArray(nt.categories)?nt.categories:[]).concat(nt&&Array.isArray(nt.specials)?nt.specials:[]);}
function night(p){var n=S(p).night;return n?clone(n):null;}
function nightSeen(p){
var s=S(p),n=s.night;
if(!n)return false;
n.seen=true;
return true;
}
var SPEECH={
humble:['I\'d like to thank my team-mates, the coaches, the groundstaff and my mum.',
'This belongs to everyone who ever threw me a ball in the nets. Especially the ones who threw it badly.',
'I didn\'t expect this. I didn\'t prepare anything. I\'m now regretting that.',
'Thank you to the team. Most of this is theirs. The heavy bit is mine.',
'To everyone back at {town}: this is for the tea ladies and everyone who rolls the pitch on a Friday.'],
confident:['I said at the start of the season I\'d be standing here. Thank you for the trophy. I\'ll be back for the next one.',
'Great award. Next year I want two.','I\'d like to thank myself, mainly. And everyone who got out of my way.',
'Lovely trophy. It will look good next to the one I win next year.','Thank you. I knew. I think you all knew. Now it\'s official.'],
deadpan:['Thank you. It\'s heavier than it looks. Goodnight.','I have prepared a speech. This is it. Thank you.',
'Thank you. It\'s going on a shelf.','Good. Thank you. Is the buffet still open?','I\'ve been asked to keep it short. Done.'],
provocative:['Thank you to the voters. Most of you got it right eventually.','I\'d thank the other nominees, but they know what they did.',
'Some people said I couldn\'t do it. Some of them are in this room. Hello.','I\'d like to dedicate this to everyone who left me out last year.',
'Thank you. It\'s a shame some of the other candidates had to turn up.']
};



var SPEECH_KIND={bat:'bat',six:'bat',wall:'bat',bowl:'bowl',spell:'bowl',death:'bowl',catch:'catch',duck:'duck',presser:'presser',
rivalry:'rivalry',fans:'fans',nines:'nines',umpires:'umpires'};
var SPEECH_FOR={
bat:{humble:['Thank you to everyone who batted with me this year. I did the running. They did the calling.',
'This is for the net bowlers, who kept bowling at me long after they wanted to go home.'],
confident:['Thank you. Most of these runs came off the bad balls. There were a lot of them.','Thank you. There are more runs in this bat. I\'ve checked.'],
deadpan:['Thank you. I hit the ball and it went a long way.','I batted. It went well. Thank you.'],
provocative:['I\'d like to thank the bowlers of this league. You know what you did. Keep doing it.',
'Some of the bowlers are here tonight. I recognise most of you from the other end.']},
bowl:{humble:['This belongs to the fielders. I let go of the ball and they did the catching.','Thank you to the keeper, the slips and everyone who ran after my bad ones.'],
confident:['Thank you. I bowled at the stumps all season. The batters kept missing the ball.','Thank you. The arm is fine, by the way. It\'s ready for next year.'],
deadpan:['Thank you. I ran in, I let go, they missed. Goodnight.','I bowled. They were out. Thank you.'],
provocative:['I\'d like to thank the batters of this league. You made it very easy.','A few of the batters I got out are here tonight. Hello again.']},
catch:{humble:['Thank you. The bowler did the hard work. I just stood in the right place.','This is for the fielding coach, who has hit me ten thousand of those.'],
confident:['Thank you. I\'d have caught it with my eyes shut. I nearly did.','I practise these every day. Nice to see it pay off.'],
deadpan:['It went up, it came down and I was there. Thank you.','Thank you. I\'d shake all your hands, but mine are insured now.'],
provocative:['Thank you. I\'d thank the batter, but the batter is still sulking.','Some people drop those. I\'m not naming anyone. They know.']},
duck:{humble:['Thank you. I\'d like to thank every bowler who got me first ball. It was a team effort.','I didn\'t do this alone. Several very good bowlers helped.'],
confident:['I won\'t be defending this one. Thank you, and goodbye.','I\'m giving this back next year. I have plans for some runs.'],
deadpan:['Nought. Thank you.','I have nothing to say. That seems right.'],
provocative:['I\'d like to thank the umpires, who made several of these possible.','Thank you. I\'d like to see the other nominees get nought with this much style.']},
presser:{humble:['Thank you to the press. You ask the questions, I try to answer them.','I didn\'t know anyone was listening. Thank you.'],
confident:['Thank you. I knew some of those quotes were good when I said them.','Thank you. There are plenty more where those came from.'],
deadpan:['No comment. Thank you.','Thank you. I won\'t be taking questions.'],
provocative:['Thank you to the press. Without your questions I\'d have had nothing to say no to.','I\'d like to thank every reporter who asked me how I felt. I felt fine.']},
rivalry:{humble:['Thank you. I share this with my rival, who made me better every time.','This is half mine. The other half belongs to my rival.'],
confident:['Thank you. It takes two to make a rivalry. It takes one to win it.','Thank you. I\'ll keep the plaque, my rival can keep the memories.'],
deadpan:['Thank you. We don\'t speak, but I\'ll send a photo.','Thank you. We won\'t be sharing a table.'],
provocative:['Thank you. My rival couldn\'t be here. Probably in the nets, practising for me.','I\'d thank my rival, but it would only encourage them.']},
fans:{humble:['Thank you to everyone who voted. I play for you.','I don\'t know how many of you voted twice, but thank you, all of you.'],
confident:['Thank you. You have very good taste.','Thank you to the fans. You picked the right one.'],
deadpan:['Thank you for voting. Some of you twice, I\'m told.','Thank you. Please don\'t vote for anyone else.'],
provocative:['Thank you to the fans. The other voters could learn something from you.','The fans got it right. The judges could take notes.']},

nines:{humble:['Thank you. I got close a few times. The bowlers got closer.','This is for everyone who stood up to clap a hundred and had to sit back down.'],
confident:['I won\'t be back for this one. Next year the scoreboard shows three figures.','Thank you. Next season I run the last few singles faster.'],
deadpan:['Ninety-something. Thank you.','I was nearly up here for something else. Thank you.'],
provocative:['I\'d like to thank the bowler who got me on 99. I haven\'t forgotten you.','Some of those were very good balls. Most of them weren\'t.']},
umpires:{humble:['Thank you. I hit it, so I walked. My mum would have made me.','Thank you to the umpires. You have a hard job. I tried not to make it harder.'],
confident:['Thank you. I knew I hit it. Everybody knew. I just said so first.','I\'d walk again tomorrow. Next time I\'d like to hit it in the middle.'],
deadpan:['I hit it, so I went. Thank you.','It was a thin edge. This is a thin speech. Thank you.'],
provocative:['Thank you. Some of the players in this room should try walking. It\'s good exercise.','I walked. I\'m told some people in this room have never tried it.']}
};



var SPEECH_PRESS={
humble:'The back pages liked the speech. "A team {own.man|player}," says one. Another printed the full list of people {short} thanked. It ran to two columns.',
confident:'The back pages ran the speech in full. One headline: "{SHORT} WANTS MORE". The other nominees have read it.',
deadpan:'The shortest speech of the night made the most headlines. One paper printed all of it on the front page, in very large type.',
provocative:'The back pages loved the speech. The voting panel didn\'t. "{SHORT} TAKES ON THE VOTERS", says one headline.'
};
var SPEECH_RIVAL={
humble:'{rival} was asked about your speech. "Nice words," {he} said. "Let\'s see the runs."',
confident:'{rival} was asked about your speech. "{own.He} wants more next year? So do I."',
deadpan:'{rival} was asked about your speech. "Was that the whole thing? I\'ve bowled longer overs."',
provocative:'{rival} was asked about your speech. "I was in the room. I\'m one of the people. Hello to you too."'
};
var SPEECH_SPONSOR={
humble:'{brand} sent a note: "Lovely speech. Next time, could the bat\'s sticker face the camera?"',
confident:'{brand} sent a note: "More trophies next year, and the sticker in every photo. Deal?"',
deadpan:'{brand} sent a note: "Short and sharp, like our new bat. Please mention the bat."',
provocative:'{brand} sent a note: "We love the attention. We\'d love it more without the voting panel writing to us."'
};
var SPEECH_LEVEL={humble:4,confident:3,deadpan:4,provocative:2};
var SPEECH_HOST={
humble:'Very gracious. A big hand, everyone.',
confident:'Bold words. We\'ll see you back here next year, then.',
deadpan:'That was the whole speech. Right, moving on.',
provocative:'The voting panel is in the room tonight. They\'re writing things down.'
};

var SPEECH_ROOM={


humble:{hall:'Warm applause. A grandmother cries into a napkin.',ballroom:'Warm applause from every table.',tv:'Warm applause round the room.'},
confident:{hall:'A cheer, and a groan from the committee.',ballroom:'Applause, and one whistle.',tv:'Applause. The other nominees smile with their teeth.'},
deadpan:{hall:'A pause, then laughter from the back.',ballroom:'A pause, then a big laugh.',tv:'Silence, then the room laughs.'},
provocative:{hall:'A gasp. The committee writes something down.',ballroom:'Gasps, and a fork drops.',tv:'The room gasps.'}
};


function acceptSpeech(p,tone){
var s=S(p),n=s.night;
if(!n|| !n.won.length||n.speech)return{error:'none'};
if(TONES.indexOf(tone)<0)tone='humble';
n.speech=tone;
var bank=SPEECH_FOR[SPEECH_KIND[n.won[0]]]||SPEECH;
var text=fill(pickOf(bank[tone],p.id+':speech:'+p.season),{town:p.homeCity||'home'});
var R=SPEECH_ROOM[tone]||SPEECH_ROOM.humble,room=R[n.room]||R.hall;
n.speechText=text;n.speechRoom=room;
var fx=applyFx(p,fxFor(tone,'good'),1.5);
var P=s.persona;
for(var t in P.t)P.t[t]=round1(P.t[t]*0.94);
P.t[tone]=round1((P.t[tone]||0)+1.5);
P.n++;
P.id=personaOf(p);
news(p,'award','Awards night: "'+text+'" \u2014 '+p.name+'.','speech');
var echo=speechEcho(p,n,tone,text);
return{text:text,room:room,fx:fx,persona:persona(p),level:echo.level,host:echo.host,press:echo.press,rival:echo.rival,sponsor:echo.sponsor};
}


function speechEcho(p,n,tone,text){
var s=S(p),short=String(p.name||p.short||'').trim().split(/\s+/).pop(),out={level:SPEECH_LEVEL[tone]||3,host:SPEECH_HOST[tone]||''};
if(n.room==='tv')out.level=Math.min(5,out.level+1);
out.press=fill(SPEECH_PRESS[tone]||'',{short:short,SHORT:short.toUpperCase(),$own:p});
n.speechPress=out.press;
var pn=news(p,'press',out.press,'speech');
if(pn)pn.title='THE MORNING AFTER';
var R=s.rival;
if(R&&R.name){
out.rival=fill(SPEECH_RIVAL[tone]||'',{rival:R.name,$rival:R,$own:p});
var rn=news(p,'press',out.rival,'rival');
if(rn)rn.title='YOUR RIVAL';
}
var E=null,Ec=TC.ProEconomy;
try{E=Ec&&typeof Ec.ensure==='function'?Ec.ensure(p):null;}catch(e){E=null;}
var br=E&&E.deal&&Ec&&typeof Ec.brand==='function'?Ec.brand(E.deal.brand):null;
if(br&&br.name){
out.sponsor=fill(SPEECH_SPONSOR[tone]||'',{brand:br.name});
var sn=news(p,'note',out.sponsor,'sponsor');
if(sn)sn.title=String(br.name).toUpperCase();
}

for(var i=s.nights.length-1;i>=0;i--){
if(s.nights[i]&&s.nights[i].season===n.season){s.nights[i].speech=tone;s.nights[i].said=String(text).slice(0,200);break;}
}
return out;
}


function nightIn(title){
var SMALL={the:1,and:1,of:1};
return String(title||'').toLowerCase().split(' ').map(function(w){return SMALL[w]?w:w.charAt(0).toUpperCase()+w.slice(1);}).join(' ');
}
function nightAwards(p,nt){

var won=[];
nt.won.forEach(function(cid){
var c=null;
nightCats(nt).forEach(function(x){if(x.id===cid)c=x;});
if(!c)return;
var name=c.name||c.title.charAt(0)+c.title.slice(1).toLowerCase();
p.awards.push({id:'night:'+cid+':'+p.season,season:p.season,kind:'night',name:name+' ('+(nt.scope==='world'?'World':nationName(p.nation))+')',
text:nt.title,shape:c.shape,tier:c.tier,comp:'night'});
tl(p,'award',name+' at '+nightIn(nt.title));

var tail=PD()&&PD().freshLine?PD().freshLine(p,'night_tail',null,hash(p.id+':tail:'+p.season+':'+cid)):'The trophy is on the back seat of your car, with a seatbelt on.';
news(p,'award','You won '+name+' at '+nightIn(nt.title)+'.'+(tail?' '+tail:''),'night');
won.push(name);
});

if(won.length&&TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'){
try{TC.ProFeed.onEvent(p,{kind:'night',award:won.length>1?won.slice(0,-1).join(', ')+' and '+won[won.length-1]:won[0]});}catch(ef){}
}
}
var SHAPES={potm:'mug',season:'plaque',team:'cup',national:'star',night:'cup',hof:'shield',cap:'cap'};

function cabinet(p){
var out=[],potm=0,potmLast=null;
(p.awards||[]).forEach(function(a){
if(!a)return;

if(a.kind==='potm'){potm++;if(!potmLast||a.m|| !potmLast.m)potmLast=a;return;}
out.push({id:a.id,kind:a.kind,shape:a.shape||SHAPES[a.kind]||'plaque',tier:a.tier||(a.kind==='team'||a.kind==='national'?'gold':'silver'),
name:a.name,season:a.season,text:a.text||'',count:1,m:a.m||null});
});
if(potm)out.push({id:'potm',kind:'potm',shape:'mug',tier:'bronze',name:'Player of the Match',season:potmLast.season,text:potm+(potm===1?' mug':' mugs'),count:potm,m:potmLast.m||null});
var caps=p.intl&&p.intl.caps||{},capMs={};
(p.milestones||[]).forEach(function(m){if(m&&typeof m.id==='string'&&m.id.indexOf('cap:')===0)capMs[m.id]=m.match||null;});
['Test','ODI','T20I'].forEach(function(f){var c=caps[f];if(c)out.push({id:'cap:'+f,kind:'cap',shape:'cap',tier:f==='Test'?'gold':'silver',name:f+' cap #'+c.number,season:c.season,text:(c.matches|0)+' matches',count:1,m:capMs['cap:'+f]||null});});
var hof=S(p).retire.hof;
if(hof&&hof.level!=='club')out.push({id:'hof',kind:'hof',shape:'shield',tier:'gold',name:'Hall of Fame',season:p.season,text:hof.tier,count:1});

var order={urn: -4,bats: -3,plate: -2,bowl: -1,cup:0,shield:1,star:2,bat:3,ball:4,cap:5,plaque:6,mug:7};
out.sort(function(a,b){return((order[a.shape]===undefined?6:order[a.shape])-(order[b.shape]===undefined?6:order[b.shape]))||(b.season-a.season);});
return out;
}


function peakOvr(p){var m=0;(p.history||[]).forEach(function(h){m=Math.max(m,num(h.ovr,0));});return m;}


function seriousThisSeason(p){
var Fm=TC.ProForm,L=p&&p.formState&&Array.isArray(p.formState.log)?p.formState.log:[],out=null;
if(!Fm|| !Fm.INJURIES)return null;
L.forEach(function(x){var t=Fm.INJURIES[x.kind];if(x.season===p.season&&t&&t.sev==='serious')out=t.label;});
return out;
}




var RETIRE_AGES={full:37,form:34,injury:33};
function retireAges(p){
var push=p?agePush(p):0,F=Pro()&&Pro().FMT;
return{full:RETIRE_AGES.full+push,form:RETIRE_AGES.form+push,injury:RETIRE_AGES.injury+push,push:push,fmt:F&&typeof F.minAge==='number'?F.minAge:28,body:BODY_AGE};
}
function retirePrompt(p){
var s=S(p),R=s.retire;
if(p.retired||R.prompted===p.season)return null;
if(R.plan&&R.plan.body)return null;
var ovrNow=Pro()?Pro().ovr(p):0,drop=peakOvr(p)-ovrNow,why=null;


if(R.plan){
var stale=R.plan.mode==='series'?num(R.plan.season,p.season)<p.season:num(R.plan.season,p.season)<p.season;
if(!stale)return null;
why=R.plan.mode==='series'?'The farewell series never came: the selectors moved on before you did. The speech is still in your blazer pocket.'
:'The farewell season came and went, and you\'re still here.';
R.plan=null;
}


else if(p.age>=retireAges(p).full)why='At '+p.age+', the body is sending memos. Some of them are in capitals.';

else if(p.age>=retireAges(p).injury&&seriousThisSeason(p))why='At '+p.age+', after the '+seriousThisSeason(p).toLowerCase()+', the physio asked a question no player wants to hear: "Have you thought about coaching?"';
else if(p.age>=retireAges(p).form&&(p.form<42||drop>=4))why='At '+p.age+', with '+(p.form<42?'the runs drying up':'the legs a yard slower')+', people have started asking. Politely. Then less politely.';
if(!why)return null;
R.prompted=p.season;
var opts=['now','season','later'];
if(p.intl&&p.intl.status==='squad')opts.splice(2,0,'series');
return{why:why,age:p.age,options:opts};
}


function planRetirement(p,mode){
var s=S(p),R=s.retire;
if(p.retired)return{error:'retired'};
if(R.plan&&R.plan.body)return{error:'body'};
if(mode==='cancel'){R.plan=null;return{ok:true,plan:null};}
if(['now','season','series'].indexOf(mode)<0)return{error:'mode'};
if(mode==='series'&& !(p.intl&&p.intl.status==='squad'))return{error:'not_selected'};
if(p.age<30&&mode!=='now')return{error:'too_young'};
R.plan={mode:mode,season:mode==='season'&&p.cur&&p.cur.ended?p.season+1:p.season,at:p.stats.matches,series:null};
news(p,'press',mode==='series'?'It\'s official: the next international series will be your last. The press office has ordered more chairs.'
:mode==='season'?'You have announced that next season is your last. The farewell tour starts with a slightly awkward press release.'
:'You have announced your retirement at the end of the season. Your kit bag is already looking at you differently.','retire');
return{ok:true,plan:clone(R.plan)};
}












var BODY_AGE=45;
function bodyWords(p,end){
var age=num(p.age,BODY_AGE),cheat= !!(TC.Cheat&&typeof TC.Cheat.isCheat==='function'&&TC.Cheat.isCheat(p));
if(end){
return{kind:'end',kicker:'AGE '+age+' · THE SEASON IS OVER',title:'TIME TO TAKE A BOW',
text:'The season ended without your farewell match, but the career ends with the season all the same. Your body said so at the start of it, and it was right.',
lines:['The farewell, the Hall of Fame, then what comes after.'],cheat:null,go:'THE FAREWELL'};
}
return{kind:'start',kicker:'AGE '+age+' · SEASON '+p.season,title:'ONE LAST SEASON',
text:'At '+age+', your body has made the call for you. Your knees held a meeting. The vote was unanimous.',
lines:['This season is your last. Its last match is your farewell, then the Hall of Fame.','After that, you choose: THE NEXT GENERATION or a job as a coach.'],
cheat:cheat?'The cheats can bend the ball. They can\'t bend the years.':null,go:'THE LAST SEASON'};
}


function bodyCall(p){
if(!p||p.retired||num(p.age,0)<BODY_AGE)return null;
var s=S(p),R=s.retire;
if(R.body&&R.body.season===p.season)return null;
var own= !!(R.plan&&R.plan.mode==='season'&&num(R.plan.season,99)<=p.season);
if(!own)R.plan={mode:'season',season:p.season,at:p.stats.matches,series:null};
R.plan.body=true;
R.body={season:p.season,age:p.age,seen:own};
R.prompted=p.season;
if(!own)news(p,'press','It is official: at '+p.age+', this season is your last. Your body made the call for you.','retire');
return own?null:bodyCard(p);
}

function bodyCard(p){
var R=p&& !p.retired?S(p).retire:null,B=R&&R.body;
if(!B||B.seen||B.season!==p.season|| !(R.plan&&R.plan.body))return null;
return bodyWords(p,false);
}
function bodySeen(p){var B=p?S(p).retire.body:null;if(B)B.seen=true;return!!B;}

function bodyEnd(p){
var R=p&& !p.retired?S(p).retire:null;
if(!R|| !R.plan|| !R.plan.body|| !p.cur|| !p.cur.ended||num(R.plan.season,99)>p.season)return null;
return bodyWords(p,true);
}



function agePush(p){var P=Pro();try{return P&&typeof P.formatPush==='function'?Math.max(0,Math.min(2,P.formatPush(p)|0)):0;}catch(e){return 0;}}
function mayPlay(p,w){
var comp=p.cur.comps[w.comp],c=p.contracts||{},s=p.season;
if(!comp||w.ret)return false;


var P=Pro();
try{if(P&&typeof P.windowSurelyOut==='function'&&P.windowSurelyOut(p,w))return false;}catch(e){}
if(comp.compId==='ofl')return true;
var has=function(k){return!!(k&&num(k.from,0)<=s&&(k.until===null||num(k.until,0)>=s));};
if(comp.type==='league'){
if(w.id==='club')return!has(c.domestic);
if(comp.compId==='tpl')return has(c.franchise);
return has(c.domestic);
}
if(comp.type==='event'&&comp.t&&comp.t.teams.indexOf('nat:'+p.nation)<0)return false;

return!!(p.intl&&p.intl.status==='squad');
}





function farewellFor(p,fx,after){
var R=S(p).retire.plan;
if(!R|| !fx|| !p.cur)return false;
if(R.mode==='series'){
var comp=p.cur.comps[fx.comp];
if(!comp||comp.type!=='series'||fx.level!=='international')return false;
if(R.series&&R.series!==fx.comp+':'+p.season)return false;
return fx.gameNo===comp.games-1;
}
if(p.season<R.season)return false;
var q=p.cur.queue||[],w=p.cur.windows||[];
if(after)return!q.length&& !p.cur.ended;
if(q.length!==1||(q[0]&&q[0].key!==fx.key))return false;
for(var i=p.cur.wi+1;i<w.length;i++)if(w[i]&&w[i].status==='pending'&&mayPlay(p,w[i]))return false;
if(fx.ko&&fx.ko!=='final')return false;
var cw=w[p.cur.wi],comp2=cw?p.cur.comps[cw.comp]:null;

if(comp2&&comp2.type==='event')return fx.ko==='final';
return fx.ko==='final'|| !(comp2&&comp2.ko&& !comp2.done);
}
function stakes(p,fx){
var s=S(p),out={farewell:farewellFor(p,fx),rival:null};
if(s.rival){
var info=Pro()&&typeof Pro().squad==='function'?null:null;
out.rival={id:s.rival.id,name:s.rival.name,short:s.rival.short};
}
return out;
}
var FAREWELL_SPEECH={
humble:'Thank you. To my team-mates, the coaches, the groundstaff, the tea ladies, and everyone who ever bowled me a half-volley. I was lucky, and I knew it every day.',
confident:'I gave it everything and I think the numbers say it worked. I\'ll miss the noise. You\'ll miss me. That\'s fine. That\'s how it should be.',
deadpan:'I played some cricket. Some of it was good. I\'m going to sit down now. Thank you.',
provocative:'To every bowler who said I couldn\'t play the short ball: I\'m retiring, not apologising. To everyone else, thank you. It was a lot of fun.'
};



function farewellDue(p){
if(!p|| !p.retired)return false;
var R=S(p).retire;
return!R.done&& !R.hof;
}

function retirement(p){
var s=S(p),R=s.retire;
var rv=s.rival||null,past=s.pastRivals[s.pastRivals.length-1]||null,rr=rv||past;
var tribute=rr?rivalText(p,'respect_you',rivalVars(p,rr.key?rr:{key:rr.key,name:rr.name,persona:rr.persona,since:rr.since}),'farewell'):null;


var L=p.stats&&Array.isArray(p.stats.log)?p.stats.log[p.stats.log.length-1]:null,last=null;
if(L){
var bits=[];
if(L.bat)bits.push(L.bat.runs+(L.bat.notOut?'*':'')+' off '+L.bat.balls);
if(L.bowl&&L.bowl.balls)bits.push(L.bowl.wkts+'/'+L.bowl.runs);
last={opp:L.opp||'',won: !!L.won,figs:bits.join(' and '),guard: !!R.farewellKey&&R.farewellKey===L.key};
}
return{speech:R.speech,options:TONES.map(function(t){return{tone:t,text:FAREWELL_SPEECH[t]};}),last:last,
documentary:documentary(p),hof:R.hof||hallOfFame(p),rivalTribute:tribute,rival:rr?{name:rr.name,id:rr.id,look:rr.look||null}:null,

home:familyFarewell(p)};
}

function familyFarewell(p){
var Fm=TC.ProFamily,GI=TC.GullyInvite,out=[];
try{out=Fm&&typeof Fm.farewell==='function'?Fm.farewell(p)||[]:[];}catch(e){out=[];}

try{if(GI&&typeof GI.farewell==='function')out=out.concat(GI.farewell(p)||[]);}catch(e2){}
return out;
}
function farewellSpeech(p,tone){
var s=S(p),R=s.retire;
if(TONES.indexOf(tone)<0)tone='humble';
R.speech=tone;
var P=s.persona;
P.t[tone]=round1((P.t[tone]||0)+2);
P.n++;
P.id=personaOf(p);
return{text:FAREWELL_SPEECH[tone],persona:persona(p)};
}
function statsBy(p,format,level){
var st=null;
try{st=Pro().stats(p,{format:format,level:level});}catch(e){st=null;}
return st;
}


function documentary(p){
var s=S(p),ch=[],tot=careerTot(p),nat=nationName(p.nation);
var start=(p.timeline||[])[0];
ch.push({id:'start',title:'THE BEGINNING',kicker:'SEASON 1 · AGE '+(start&&start.age?start.age:18),text:(start?start.text+'. ':'')+'A kid from '+(p.homeCity||nat)+' with a borrowed helmet and a '+(p.role==='batter'?'cover drive':'run-up')+'.'});
var rise=(p.timeline||[]).filter(function(e){return e.kind==='callup'||(e.kind==='milestone'&& /cap #|debut/.test(e.text));}).slice(0,4);
if(rise.length)ch.push({id:'rise',title:'THE RISE',kicker:'CALL-UPS AND CAPS',lines:rise.map(function(e){return'S'+e.season+' · '+e.text;})});
var rows=[];
[['TEST','international','TESTS'],['ODI','international','ODIs'],['T20','international','T20Is'],['T20','franchise','FRANCHISE T20'],['T20','domestic','DOMESTIC T20'],
['TEST','domestic','FIRST-CLASS'],['T10','club','CLUB T10'],['T10','school','SCHOOL T10']].forEach(function(f){
var st=statsBy(p,f[0],f[1]);
if(st&&st.matches)rows.push({label:f[2],m:st.matches,runs:st.batting.runs,avg:st.batting.avgText||st.batting.avg,hs:st.batting.hsText,h100:st.batting.h100,
wkts:st.bowling.wkts,bAvg:st.bowling.avg,bbi:st.bowling.bbiText||null});
});
ch.push({id:'numbers',title:'THE NUMBERS',kicker:p.stats.matches+' MATCHES · '+tot.runs.toLocaleString('en-GB')+' RUNS · '+tot.wkts+' WICKETS',table:rows});
var best=s.ratings.log.slice().sort(function(a,b){return b.r-a.r;}).slice(0,4);
var cards=Object.keys(s.cards).map(function(k){return s.cards[k];}).filter(function(c){return c.you&&c.you.rating>=8;})
.sort(function(a,b){return b.you.rating-a.you.rating;}).slice(0,4);
if(cards.length||best.length)ch.push({id:'highlights',title:'THE HIGHLIGHTS',kicker:'THE DAYS PEOPLE STILL BRING UP',
lines:cards.length?cards.map(function(c){return'S'+c.season+' · '+c.title+' · '+[c.you.bat,c.you.bowl].filter(Boolean).join(' · ')+' · '+c.you.rating+'/10';})
:best.map(function(b){return'S'+b.season+' · v '+b.opp+' · '+b.r+'/10';})});
var rr=s.rival||s.pastRivals[s.pastRivals.length-1],gr=greatest(p);

if(gr.length>1||(gr.length&&rr&&(rr.kind==='selection'||rr.kind==='captain'))){
ch.push({id:'rival',title:gr.length>1?'YOUR GREATEST RIVALRIES':'THE RIVALRY',kicker:gr.length>1?gr.length+' THAT MATTERED':String(gr[0].name).toUpperCase(),
lines:gr.map(function(g){return String(g.name).toUpperCase()+' · S'+g.since+(g.until?'\u2013'+g.until:'')+(g.line?' · '+g.line:'')+(g.why?' · '+g.why:'');})});
}else if(rr){
var h=s.h2h[rr.key]||{};
ch.push({id:'rival',title:'THE RIVALRY',kicker:String(rr.name).toUpperCase(),text:pron((rr.kind==='bowler'?'{He} dismissed you '+(h.o||0)+' times in '+(h.m||0)+' meetings; you took '+(h.r||0)+' runs off {him}.'
:'You dismissed {him} '+(h.o||0)+' times; {he} took '+(h.r||0)+' off your bowling.')+(rr.showdown?' The final in season '+rr.showdown.season+' went '+(rr.showdown.won?'your way.':'{his} way.'):''),{$who:rr})});
}
var cab=cabinet(p);
ch.push({id:'trophies',title:'THE TROPHIES',kicker:cab.length+' ON THE SHELF',lines:cab.slice(0,8).map(function(c){return c.name+(c.count>1?' × '+c.count:'')+' · S'+c.season;})});
var P=persona(p);



var capsN=0,IC=p.intl&&p.intl.caps||{};
['T20I','ODI','Test'].forEach(function(f){if(IC[f])capsN+=IC[f].matches|0;});
var seasonsN=Math.max(1,num(p.season,1)),matchesN=num(p.stats&&p.stats.matches,0);
ch.push({id:'last',title:'THE LAST WORD',kicker:P.id==='rookie'|| !P.label?seasonsN+(seasonsN===1?' SEASON':' SEASONS'):P.label,
text:'You played '+seasonsN+(seasonsN===1?' season and ':' seasons and ')+matchesN+(matchesN===1?' match':' matches')+
(capsN>1?', '+capsN+' of them internationals':capsN===1?', one of them an international':'')+'. Next: the Hall of Fame, then the next generation or a job as a coach.'});
return ch;
}

function hallOfFame(p){
var tot=careerTot(p),W=Wd(),caps=0,ranks=[],greats=[];
var C=p.intl&&p.intl.caps||{};
['T20I','ODI','Test'].forEach(function(f){if(C[f])caps+=C[f].matches|0;});
var trophies=(p.awards||[]).filter(function(a){return a.kind==='team'||a.kind==='night'||a.kind==='national';}).length;


var EVW={odiwc:30,t20wc:25,tcfinal:20,champions:15},evScore=0,evWins=[];
(p.awards||[]).forEach(function(a){
if(a&&a.kind==='team'&&a.event&&EVW[a.event]){evScore+=EVW[a.event];evWins.push(a.name.replace(/ champions$/,''));}
else if(a&&a.kind==='event')evScore+= /^Player of the Tournament/.test(a.name)?10:6;
});
var capt=p.captaincy&&p.captaincy.history?p.captaincy.history.filter(function(h){return/^nat/.test(h.key||'');}).reduce(function(s,h){return s+(h.m|0);},0):0;

var intl=statsBy(p,null,'international'),iR=intl?num(intl.batting.runs,0):0,iW=intl?num(intl.bowling.wkts,0):0;
var score=iR/40+iW*1.1+((tot.runs-iR)/40+(tot.wkts-iW)*1.1)*0.3+caps*1.2+trophies*5+(p.stats.potm|0)*0.5+evScore+Math.min(40,capt*0.6);
var lists={};
if(W){
['Test','ODI','T20I'].forEach(function(f){
['runs','wkts'].forEach(function(k){
var list=[];
try{list=W.records(f,k,200);}catch(e){list=[];}
lists[f+'|'+k]=list;
list.forEach(function(r){if(r.you)ranks.push({format:f,kind:k,rank:r.rank,value:r.value});});
if(k==='runs')list.slice(0,3).forEach(function(r){if(!r.you&&greats.length<6)greats.push({id:r.id,name:r.name,format:f,value:r.value,kind:k});});
});
});
}
var bestRank=ranks.slice().sort(function(a,b){return a.rank-b.rank;})[0]||null;


if(bestRank&&lists[bestRank.format+'|'+bestRank.kind]){
greats=lists[bestRank.format+'|'+bestRank.kind].filter(function(r){return!r.you;}).slice(0,5)
.map(function(r){return{id:r.id,name:r.name,format:bestRank.format,value:r.value,kind:bestRank.kind};});
}




var br=bestRank?bestRank.rank:999;
var level=br<=25||(br<=50&&caps>=100)||(br<=80&&evScore>=50)?'world'
:caps>=20||br<=120||score>=100?'national':'club';
var tier=level==='world'?(br<=5||(br<=12&&evScore>=25)?'FIRST-BALLOT HALL OF FAMER':'HALL OF FAMER')
:level==='national'?nationName(p.nation).toUpperCase()+' HALL OF FAME':'CLUB LEGEND';
var team=honourTeam(p);
var line=level==='world'?'Inducted into the Hall of Fame'+(bestRank?', #'+bestRank.rank+' on the all-time '+bestRank.format+' '+(bestRank.kind==='runs'?'run-scorers':'wicket-takers')+' list':'')+'. The plaque has your name on it, spelled right.'

:level==='national'?'A dinner, a plaque, a speech by someone who once played with your uncle.'
:'The '+(team?team.name:'club')+' Hall of Fame: a laminated photo by the canteen, between the notice board and the fire extinguisher.';

var evN={},evList=[];
evWins.forEach(function(e){if(!evN[e])evList.push(e);evN[e]=(evN[e]||0)+1;});
var TIMES=['','',' twice',' three times',' four times',' five times',' six times',' seven times',' eight times',' nine times'];
evList=evList.map(function(e){return e+(TIMES[evN[e]]!==undefined?TIMES[evN[e]]:' '+evN[e]+' times');});
if(evWins.length)line+=' '+(evWins.length===1?'A '+evWins[0]+' winner.':'Winner of the '+(evList.length===1?evList[0]:evList.slice(0,-1).join(', the ')+' and the '+evList[evList.length-1])+'.')+' The medals are in the sock drawer, polished.';


var marks=[],LIST={runs:'RUN-SCORERS',wkts:'WICKET-TAKERS'};
if(W){
[['Test','TEST'],['ODI','ODI'],['T20I','T20']].forEach(function(f){
var st=statsBy(p,f[1],'international');
['runs','wkts'].forEach(function(k){
var mine=st?num(k==='runs'?st.batting.runs:st.bowling.wkts,0):0,list=[];
if(mine<(k==='runs'?500:25))return;
try{list=W.records(f[0],k,200);}catch(e){list=[];}
if(!list.length)return;
var me=null;list.forEach(function(r){if(r.you)me=r;});
marks.push({format:f[0],kind:k,list:LIST[k],rank:me?me.rank:null,value:me?me.value:mine,top:list[0].you?null:{name:list[0].name,value:list[0].value}});
});
});
marks.sort(function(a,b){return(a.rank||999)-(b.rank||999);});
}
var bestTxt=bestRank?'#'+bestRank.rank+' on the all-time '+bestRank.format+' '+(bestRank.kind==='runs'?'run-scorers':'wicket-takers'):null;

var verdict=level==='world'?'The Hall of Fame takes the top 25 of an all-time list, or the top 50 with 100 caps.'+(caps>=100?' You won '+caps+' caps.':'')
:level==='national'?'The world Hall of Fame takes the top 25 of an all-time list'+(bestTxt?'. Your best: '+bestTxt+'.':'.')
:'Not inducted. The '+nationName(p.nation)+' Hall of Fame asks for 20 international caps or a top-120 place on an all-time list'+(caps?'. You won '+caps+' cap'+(caps===1?'':'s')+'.':'.');
var career={seasons:num(p.season,1),matches:num(p.stats.matches,0),runs:tot.runs,wkts:tot.wkts,catches:tot.catches,caps:caps,potm:num(p.stats.potm,0),
awards:(p.awards||[]).filter(function(a){return a&&a.kind!=='potm';}).length,from:num(p.age,0)-num(p.season,1)+1,to:num(p.age,0)};
return{level:level,tier:tier,score:Math.round(score),caps:caps,trophies:trophies,ranks:ranks,best:bestRank,greats:greats,marks:marks,verdict:verdict,career:career,
events:evWins,captainMatches:capt,rivals:greatest(p),
honour:team?{team:team.name,shirt:p.shirt||null,text:team.name+' retire the #'+(p.shirt||7)+' shirt.'}:null,line:line};
}
function honourTeam(p){
var counts={};
(p.history||[]).forEach(function(h){(h.teams||[]).forEach(function(t){counts[t]=(counts[t]||0)+1;});});
var c=p.contracts||{},ref=c.franchise?c.franchise.team:c.domestic?c.domestic.team:c.club?c.club.team:null,name=null;

var best=null,bn=0,P=Pro();
Object.keys(counts).forEach(function(short){if(counts[short]>bn){bn=counts[short];best=short;}});
try{var ti=ref&&P?P.teamInfo(ref,p):null;name=ti?ti.name:null;}catch(e){name=null;}
if(!name&&best)name=best;
return name?{name:name}:null;
}
function hall(){
var st=storage(),list=[];
try{var raw=st?st.getItem(HALL_KEY):null;list=raw?JSON.parse(raw):[];}catch(e){list=[];}
return Array.isArray(list)?list.filter(function(x){return x&&typeof x.name==='string';}):[];
}

function inductHall(p){
var s=S(p),R=s.retire,hof=hallOfFame(p),tot=careerTot(p);
R.hof=hof;R.done=true;
var entry={id:p.id,name:p.name,nation:p.nation,role:p.role,seasons:p.season,age:p.age,matches:p.stats.matches,runs:tot.runs,wkts:tot.wkts,
caps:hof.caps,level:hof.level,tier:hof.tier,score:hof.score,shirt:p.shirt||null,team:hof.honour?hof.honour.team:null,
homeCity:p.homeCity,startClub:p.startClub,home:p.home,persona:s.persona.id,legacyOf:p.legacy?p.legacy.name:null,at:Date.now(),

rivals:greatest(p).map(function(g){return{name:g.name,kind:g.kind,why:g.why};})};

if(p.cheat&&typeof p.cheat==='object'){entry.cheat=true;tl(p,'retired','Hall of Fame: '+hof.tier);return entry;}
careerScoreInto(entry,p,hof);

var list=hall().filter(function(x){return x.id!==p.id;});
list.push(entry);
list.sort(function(a,b){return b.score-a.score;});
try{var st=storage();if(st)st.setItem(HALL_KEY,JSON.stringify(list.slice(0,40)));}catch(e){}
tl(p,'retired','Hall of Fame: '+hof.tier);
return entry;
}


function careerScoreInto(entry,p,hof){
if(p.custom&&typeof p.custom==='object'){entry.cu=1;return;}
var CS=TC.CareerScore;
if(!CS||typeof CS.entry!=='function')return;
try{var cs=CS.entry(p,hof);if(cs)entry.cs=cs;}catch(e){}
}

function nextGeneration(p){
var last=String(p.name).split(' ').slice(-1)[0],rng=rngFor(p.id+':next');
var nat=PD().nation(p.nation),pool=PD().NAMES[nat.names]||PD().NAMES.suburban;
var first=pool.first[Math.floor(rng()*pool.first.length)];

if(pool.comm&&pool.comm.byLast[last]&&typeof PD().firstFor==='function')first=PD().firstFor(pool,last,rngFor(p.id+':next:first'));
else if(typeof PD().fixFirst==='function')first=PD().fixFirst(pool.first,first,last);
var rel=rng()<0.6?'son':rng()<0.5?'nephew':'grandson';
return{name:first+' '+last,nation:p.nation,role:p.role,style:p.style,bat:p.bat,arm:p.arm,
legacy:{name:p.name,id:p.id,relation:rel,shirt:p.shirt||null,homeCity:p.homeCity,startClub:p.startClub,home:p.home,
tier:S(p).retire.hof?S(p).retire.hof.tier:null,g:p.g==='f'?'f':undefined,
cheat:p.cheat&&typeof p.cheat==='object'?(TC.Cheat&&TC.Cheat.legacyOf?TC.Cheat.legacyOf(p):p.cheat.lim||{}):undefined,

dreams:TC.ProGoals&&typeof TC.ProGoals.heirOf==='function'?(function(){try{return TC.ProGoals.heirOf(p);}catch(eD){return undefined;}})():undefined,

heir:TC.ProHeir&&typeof TC.ProHeir.legacyOf==='function'?(function(){try{return TC.ProHeir.legacyOf(p)||undefined;}catch(eH){return undefined;}})():undefined,

wall:TC.GullyInvite&&typeof TC.GullyInvite.legacyOf==='function'?(function(){try{return TC.GullyInvite.legacyOf(p);}catch(eW){return undefined;}})():undefined},
line:'The '+rel+' of '+p.name+' signs for '+(Pro()&&p.startClub?(Pro().teamInfo(p.startClub)||{}).name:'the hometown club')+'. The scorers have already started the comparisons.'};
}
var REL_F={son:'daughter',nephew:'niece',grandson:'granddaughter'};

function applyLegacy(p,legacy){
if(!legacy|| !legacy.name)return;

var rel=legacy.relation||'son';
if(p.g==='f')rel=REL_F[rel]||rel;
p.legacy={name:legacy.name,relation:rel,shirt:legacy.shirt||null,tier:legacy.tier||null};
if(legacy.g==='f')p.legacy.g='f';
if(Array.isArray(legacy.dreams)&&legacy.dreams.length)p.legacy.dreams=legacy.dreams.filter(function(d){return typeof d==='string';}).slice(0,40);
if(legacy.homeCity)p.homeCity=legacy.homeCity;
if(legacy.startClub&&Pro()&&Pro().teamInfo(legacy.startClub)){
var info=Pro().teamInfo(legacy.startClub);
p.startClub=legacy.startClub;
p.contracts.club.team=legacy.startClub;p.contracts.club.teamName=info.name;
}
if(legacy.home)p.home=legacy.home;

var LW=legacy.wall;
if(LW&&typeof LW.b==='number'&&typeof LW.n==='string'&&LW.n)p.legacy.wall={n:LW.n.slice(0,16),b:LW.b|0,no:LW.no?1:0};
news(p,'press','The '+p.legacy.relation+' of '+legacy.name+' has joined the club. '+(legacy.tier?'Your '+(legacy.g==='f'?'mum':'dad')+'\'s '+legacy.tier.toLowerCase()+' plaque is in the clubhouse. ':'')+'It will come up.','legacy');
tl(p,'start','The '+p.legacy.relation+' of '+legacy.name+': the next generation');

if(legacy.heir&&typeof legacy.heir.n==='string'){
p.legacy.heir={n:legacy.heir.n.slice(0,40),lv:typeof legacy.heir.lv==='number'?legacy.heir.lv:0};
if(TC.ProHeir&&typeof TC.ProHeir.welcome==='function'){try{TC.ProHeir.welcome(p);}catch(eH){}}
}
}





function afterMatch(p,fm,ctx){
ctx=ctx||{};
var s=S(p),fx=ctx.fx||{},rows=teamRows(fm);
ctx.rows=rows;

var rated=rateMatch(fm,{playerId:fm.playerId!==undefined?fm.playerId:p.id,potmId:ctx.potm?ctx.potm.id:null,
format:formatOf(fm),level:fx.level,knockout: !!fx.ko});
if(rated.you){
var R=s.ratings,entry={n:p.stats.matches,season:p.season,r:rated.you.rating,opp:ctx.opp?ctx.opp.short||ctx.opp.name:'',f:fx.format};
R.log.push(entry);
if(R.log.length>LIM.ratings)R.log.splice(0,R.log.length-LIM.ratings);
var ss=R.seasons[p.season]||(R.seasons[p.season]={n:0,sum:0,best:null});
ss.n++;ss.sum=round1(ss.sum+rated.you.rating);
if(!ss.best||rated.you.rating>ss.best.r)ss.best={r:rated.you.rating,opp:entry.opp,n:entry.n};
R.last={key:fx.key||null,n:p.stats.matches,season:p.season,title:(ctx.me?ctx.me.short:'')+' v '+(ctx.opp?ctx.opp.name:''),
you:rated.you.rating,players:rated.players.map(function(x){return{id:x.id,name:x.name,short:x.short,side:x.side,team:x.team,rating:x.rating,why:x.why.slice(0,x.you?5:3),you:x.you,potm:x.potm,role:x.role};})};



var nudge=TC.ProForm&&typeof TC.ProForm.nextForm==='function'?0:Math.round((s.rel.morale-55)/22);
if(nudge)p.form=clamp(p.form+nudge,0,100);
}

s.rel.team=round1(s.rel.team+(50-s.rel.team)*0.03);
s.rel.selectors=round1(s.rel.selectors+(50-s.rel.selectors)*0.03);
s.rel.morale=round1(s.rel.morale+(55-s.rel.morale)*0.05+(rated.you?(rated.you.rating-6.4)*0.8:0));
s.rel.morale=clamp(s.rel.morale,0,100);
if(rated.you)s.rel.fans=clamp(round1(s.rel.fans+(rated.you.rating-6.6)*0.6+(fx.level==='international'?0.4:0.1)),0,100);


var now=trackH2H(p,fm,rows),events=[];
for(var hk in now)if(s.h2h[hk])s.h2h[hk].lv=fx.level||null;
if(s.rival)rivalFarewellSet(p,events);
events=events.concat(rivalAfter(p,now,ctx,fm));
var duel=duelAfter(p,fm,ctx,events);
logRivalEvents(p,events);
rivalEnds(p,now,ctx,fm,events);
var born=rivalBorn(p,ctx);
logRivalEvents(p,born);
events=events.concat(born);
capAfter(p,fm,ctx,events);
selAfter(p,ctx,events);

if(p.stats.matches%RV3.every===0)rv3Check(p,events,false);
bogeyAfter(p,ctx,events);
showdownNext(p,ctx,events);
logRivalEvents(p,events);
var rv=s.rival;

mapAfter(p,fm,ctx);
try{zoneAfter(p,fm,rows);}catch(ez){}

var heroGone=heroesUp(p,ctx);
var farewell= !!(s.retire.plan&&farewellFor(p,fx,true)&& !p.retired);
ctx.farewell=farewell;
ctx.rivalEvent=events.some(function(e){return e.kind==='showdown'||e.kind==='born'||(e.key&&e.kind!=='showdown_set'&&e.kind!=='farewell_set');});
var why=cardWorthy(p,ctx,rated),cardId=why?storeCard(p,cardOf(p,fm,ctx,rated),why):null;

var bestCatch=0;

s.map.catches.slice(-4).forEach(function(c){if(c[2]&& !c[4])bestCatch=Math.max(bestCatch,c[1]);});
ctx.bestCatch=bestCatch;ctx.heroRetired=heroGone;

try{var Cp=TC.ProCaptain;ctx.capPress=Cp&&typeof Cp.pressFor==='function'&&fm&&fm.captain&&Cp.isCaptainFor(p,fx)?Cp.pressFor(p,fm,ctx.report):null;}catch(ecp){ctx.capPress=null;}

try{tallyMatch(p,fm,ctx);}catch(eaw){}
ctx.fm=fm;

try{var Sx=TC.ProSelect;ctx.selPress=Sx&&typeof Sx.pressFor==='function'?Sx.pressFor(p):null;}catch(esp){ctx.selPress=null;}
var conf=holdPress(p,ctx,events);
if(conf&&ctx.selPress&&conf.questions.some(function(q){return q.topic==='capcall'&&q.text===ctx.selPress.q;})){try{TC.ProSelect.asked(p);}catch(esa){}}

if(farewell){
s.retire.farewellKey=fx.key||null;
s.retire.done=false;
p.retired=true;
tl(p,'retired','The farewell: '+(ctx.me?ctx.me.short:'')+' v '+(ctx.opp?ctx.opp.name:'')+', aged '+p.age);
if(s.rival)endRival(p,'you',null);
}

var keepCard=events.some(function(e){return e.key&&e.kind!=='showdown_set'&&e.kind!=='farewell_set';});
return{rating:rated.you?rated.you.rating:null,ratings:rated,
rival:events.length||rv?{events:events.map(function(e){return{kind:e.kind,text:e.text,key:e.key?1:0,duel:e.duel||null,stage:e.stage||null,captain: !!e.captain,bogey:e.bogey||null,sel: !!e.sel};}),
name:rv?rv.name:null,isNew:events.some(function(e){return e.isNew;}),keep:keepCard,
duel:duel&&duel.status!=='pending'?{id:duel.id,label:duel.label,status:duel.status,progress:duel.progress}:null}:null,
press: !!conf,card:cardId,farewell:farewell};
}



function snubNews(p,nt){
if(!nt|| !nt.snubCat)return null;
var sc=null;
(nt.categories||[]).forEach(function(c){if(c.id===nt.snubCat)sc=c;});
var sw=sc?sc.nominees[sc.winner]:null;
if(!sc|| !sw)return null;
var n=news(p,'press','Snubbed. The numbers had you top for '+sc.title.charAt(0)+sc.title.slice(1).toLowerCase()+'; the vote went to '+sw.name+'. Next season is the reply.','snub');
if(n)n.title='THE SNUB';
return n;
}


function afterSeason(p,review){
var W0=Wd();
if(W0&&typeof W0.readScope==='function')return W0.readScope(function(){return afterSeasonIn(p,review);});
return afterSeasonIn(p,review);
}
function afterSeasonIn(p,review){
var s=S(p);
if(s.press.pending)autoPress(p);
var nt=null;

try{nt=p.stage==='school'?null:buildNight(p);}catch(e){nt=null;}
if(nt){

if(nt._prev)s.prevLines=nt._prev;
delete nt._prev;
s.aw=null;
s.night=nt;
nightAwards(p,nt);
s.nights.push({season:nt.season,scope:nt.scope,title:nt.title,won:nt.won.slice(),snub: !!nt.snub,snubCat:nt.snubCat||null,winners:nt.categories.map(function(c){var w=c.nominees[c.winner];return{cat:c.id,name:w?w.name:'',you: !!(w&&w.you)};})});
if(s.nights.length>LIM.nights)s.nights.shift();
snubNews(p,nt);
}


rivalsSeasonEnd(p);

var W=Wd();
if(W){
['Test','ODI','T20I'].forEach(function(f){
['runs','wkts'].forEach(function(k){
var list=[];


try{var mine=typeof W.recordsMine==='function'?W.recordsMine(f,k,50):undefined;list=mine===undefined?W.records(f,k,50):mine?[{you:true,rank:mine.rank,value:mine.value}]:[];}catch(e){list=[];}
list.forEach(function(r){
if(!r.you)return;
var key=f+':'+k,best=s.records[key];
[1,10,50].forEach(function(cut){
if(r.rank<=cut&&(!best||best>cut)){
s.records[key]=cut;
tl(p,'world',(cut===1?'Top of':'Into the top '+cut+' of')+' the all-time '+f+' '+(k==='runs'?'run-scorers':'wicket-takers')+' ('+r.value+')',{format:f==='Test'?'TEST':f==='ODI'?'ODI':'T20'});
best=cut;
}
});
});
});
});
}
var prompt=retirePrompt(p);
if(review){review.night=nt?{title:nt.title,won:nt.won.slice()}:null;review.retirePrompt=prompt;}
return{night: !!nt,retirePrompt:prompt};
}

TC.ProStories={
VERSION:VERSION,SETTINGS:SETTINGS,DEFAULTS:DEFAULTS,TONES:TONES,PERSONAS:PERSONAS,SECTORS:SECTORS,LEN_BANDS:LEN_BANDS,CATS:CATS,
HALL_KEY:HALL_KEY,
ensure:ensure,settings:settings,setSetting:setSetting,

pendingPress:pendingPress,answerPress:answerPress,finishPress:finishPress,autoPress:autoPress,persona:persona,

rivalChoice:rivalChoice,pickRival:pickRival,_leftBehind:leftBehind,
h2h:h2h,rival:rival,pastRivals:pastRivals,rivalPlan:rivalPlan,rivalFor:rivalFor,

duelState:duelState,rivals:rivals,greatest:greatest,bogeys:bogeys,bogeyFor:bogeyFor,capPlan:capPlan,
pendingMoments:pendingMoments,markMomentSeen:markMomentSeen,TACTIC:TACTIC,BAT_TACTIC:BAT_TACTIC,TRAPS:TRAPS,DUEL:DUEL,
_adaptOf:adaptOf,_rivalK:rivalK,_showKind:showKind,_seedBogey:seedBogey,

rateMatch:rateMatch,ratings:ratings,selectionEdge:selectionEdge,

night:night,nightSeen:nightSeen,acceptSpeech:acceptSpeech,cabinet:cabinet,SPECIALS:SPECIALS,nightCats:nightCats,race:race,


_rooms:function(){
var all=[],late=0,seen={},dupes=[],k;
for(k in ROOMS)all=all.concat(ROOMS[k]);
for(k in FORMAT_ROOMS)all=all.concat(FORMAT_ROOMS[k]);
for(k in LATE_ROOMS){all=all.concat(LATE_ROOMS[k]);late+=LATE_ROOMS[k].length;}
all.forEach(function(t){if(seen[t])dupes.push(t);seen[t]=1;});
return{total:all.length,late:late,dupes:dupes};
},
_Q:Q,_Q_ADDED:Q_ADDED,_CAP_ANS:CAP_ANS,_SILENT:SILENT,_ownAnswer:ownAnswer,_SPEECH:SPEECH,_SPEECH_FOR:SPEECH_FOR,_SPEECH_KIND:SPEECH_KIND,_tap:null,

_RIVAL_TEXT:RIVAL_TEXT,_DUEL_TEXT:DUEL_TEXT,_CATCH_DESC:CATCH_DESC,_fill:fill,

_pressTopics:pressTopics,

timeline:timeline,card:card,shareText:shareText,

retirePrompt:retirePrompt,retireAges:retireAges,RETIRE_AGES:RETIRE_AGES,planRetirement:planRetirement,farewellFor:farewellFor,farewellDue:farewellDue,retirement:retirement,farewellSpeech:farewellSpeech,
documentary:documentary,hallOfFame:hallOfFame,hall:hall,inductHall:inductHall,nextGeneration:nextGeneration,applyLegacy:applyLegacy,

map:map,sectorOf:sectorOf,

afterMatch:afterMatch,afterSeason:afterSeason,stakes:stakes,

scoutFor:scoutFor,board:board,RV3:RV3,_rv3Check:rv3Check,_zoneAfter:zoneAfter,_ownsYou:ownsYou,_endRival:endRival,
_buildNight:function(p){var n=buildNight(p);if(n)delete n._prev;return n;},_trackH2H:trackH2H,_holdPress:holdPress,_tally:tallyMatch,_snubNews:snubNews,

_storyAfter:storyAfter,_STORY:STORY,_STORY_Q:STORY_Q,_storyOf:function(p){var so=storyOf(p);return so?clone(so):null;},_archivePick:archivePick,_fileQuote:fileQuote
};

TC.ProStories.BODY_AGE=BODY_AGE;TC.ProStories.bodyCall=bodyCall;TC.ProStories.bodyCard=bodyCard;
TC.ProStories.bodySeen=bodySeen;TC.ProStories.bodyEnd=bodyEnd;
})(typeof window!=='undefined'?window:globalThis);
