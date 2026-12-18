

























(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function arr(v){return Array.isArray(v)?v:[];}
var PARTICLES={van:1,de:1,der:1,den:1,da:1,du:1,von:1,le:1,la:1};

function title(s){
var w=str(s).toLowerCase().split(/\s+/).filter(Boolean);
return w.map(function(x,i){
if(i>0&&PARTICLES[x]&&i<w.length-1)return x;
return x.split('-').map(function(y){return y.charAt(0).toUpperCase()+y.slice(1);}).join('-');
}).join(' ');
}
function ord(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function fill(t,v){return str(t).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined&&v[k]!==null?String(v[k]):m;});}
function plural(n,one,many){return n===1?one:(many||one+'s');}



var FMT={
T10:{pp:2,death:2,stand:9,wv:6,par:11.2,open:15,big:16,named:24},
T20:{pp:6,death:5,stand:14,wv:9,par:8.6,open:24,big:18,named:40},
ODI:{pp:10,death:10,stand:26,wv:16,par:5.8,open:32,big:16,named:65},
TEST:{nb:20,stand:33,wv:25,par:3.3,open:30,big:14,named:85}
};
function fmtOf(fm){var f=fm&&fm.format;return f==='TEST'||f==='FC'?'TEST':FMT[f]?f:'T20';}

var WORDS={
turn:{
stand:'{a} and {b} put on {runs} for the {nth} wicket, from {s} for {w}.',
standThem:'{a} and {b} put on {runs} for the {nth} wicket against you, from {s} for {w}.',
standOpen:'{a} and {b} opened with a stand of {runs}.',
standOpenThem:'Their openers, {a} and {b}, put on {runs} before the first wicket.',

collapse:'They went from {s0} for {w0} to {s1} for {w1} in {span}.',
collapseThem:'You went from {s0} for {w0} to {s1} for {w1} in {span}.',
allOut:'You bowled them out for {s1} in {span}.',
allOutThem:'You were all out for {s1} in {span}.',
spell:'{bowler} took {w} for {r} in a spell of {o} {overs} from the {nth} over.',
spellThem:'{bowler} took {w} for {r} against you in a spell of {o} {overs} from the {nth} over.',
over:'Your batters took {r} off {bowler} in the {nth} over.',
overThem:'They took {r} off {bowler} in the {nth} over.',
finish:'You scored {r} off the last {n} overs.',
finishThem:'They scored {r} off the last {n} overs.',
won:'That won it.',lost:'That lost it.',wonAnyway:'You won it anyway.',lostAnyway:'It was not enough.'
},

phase:{pp:'POWERPLAY',middle:'MIDDLE OVERS',death:'THE DEATH',nb:'FIRST 20 OVERS',ob:'AFTER 20 OVERS'},
phaseIn:{pp:'the powerplay',middle:'the middle overs',death:'the death overs',nb:'the first 20 overs',ob:'the overs after the 20th'},
field:{auto:'The assistant\'s field',attacking:'A field with slips in',standard:'A standard field',defensive:'Fielders on the rope',
test:'A new-ball field',test_old:'An old-ball field'},
fieldPP:{attacking:'Slips in with the new ball',defensive:'Fielders on the rope with the new ball'},
bat:{'-2':'Very defensive batting','-1':'Defensive batting','0':'Normal batting','1':'Aggressive batting','2':'Very aggressive batting',mixed:'Mixed batting'},
bowl:{'-2':'very defensive bowling','-1':'defensive bowling','1':'aggressive bowling','2':'very aggressive bowling'},
diff:{
wMore:'{d} more {wickets} than your average',wFewer:'{d} fewer {wickets} than your average',
rMore:'{d} more runs than your average',rFewer:'{d} fewer runs than your average',
lostMore:'{d} more {wickets} lost than your average',lostFewer:'{d} fewer {wickets} lost than your average',
even:'about your average',
rpw:'{x} runs a wicket, your average is {y}'
},
headBatT:'{call} in {phase}: {r} for {w}, {x} runs a wicket against your average of {y}.',
headBowlT:'{call} in {phase}: {w} {wickets} at {x} runs each, against your average of {y}.',
headBowlW:'{call} in {phase}: {w} {wickets}, {diff}.',
headBowlR:'{call} in {phase}: {r} runs conceded, {diff}.',
headBat:'{call} in {phase}: {r} for {w}, {diff}.',
first:'Too few {fmt} matches for an average yet. From your third, each phase is measured against it.',
fmtName:{T10:'T10',T20:'T20',ODI:'one-day',TEST:'multi-day'},
allNormal:'Every slider was on NORMAL. Move one in TACTICS and this card shows what it was worth in runs.',

dec:{
kicker:'PAT HAS A QUESTION',title:'THE OPENER',who:'PAT CLIPBOARD · ASSISTANT MANAGER',
ask:'{out} has {r} {runs} in {n} {innings}. {His} batting rating is {outOvr}; {in}, on the bench, has {inOvr}. Do we drop {him} for {in}, or back {him}?',
news:'Pat Clipboard has a question about {out}, your opener: drop {him} or back {him}. It is at the top of the inbox.',
drop:'DROP HIM',back:'BACK HIM',
dropDone:'{in} opens in the next match. SELECTION can change it back.',
backDone:'{out} keeps {his} place at the top of the order.',
dropped:'You dropped {out} for {in}.',backed:'You backed {out}.',silent:'You gave no answer. {out} played.',
made:'{who} made {r} off {b}.',madeNo:'{who} made {r} not out off {b}.',missed:'{who} did not bat.',benched:'{who} was not in the XI.',
so:'{n} OF 3 MATCHES · {r} {runs} SO FAR',
worked:'IT WORKED',failed:'IT DID NOT WORK',even:'IT CAME OUT EVEN',
verdict:'Three matches since your call on {out}. {line} {who} has {r} {runs} in {i} {innings} since.',
vWorked:'The call worked.',vFailed:'The call did not work.',vEven:'It came out even.'
},

beat:{
kick:{half:'HALFWAY',slump:'A BAD RUN',derby:'DERBY WEEK',draw:'THE DRAW',final:'THE FINAL',decider:'THE LAST ROUND'},

hub:{half:'{pos} of {n} in the {comp}, {gap}.',comp:{nt20:'T20',fc:'four-day league',spl:'league',tpl:'TPL'},slump:'Three defeats in a row. The board wants a win next.',derby:'{opp} next, in {name}.',
drawGroup:'Group {g} of the {comp}. The top two go through.',drawKo:'{stage}: {team} v {opp}, week {w}.',final:'{team} v {opp}, week {w}.'},
half:'Halfway in the {comp}. {team} are {pos} of {n} on {pts} {points}, {gap}.',
gapTop:'{g} {points} clear at the top',gapOff:'{g} {points} off the top',levelTop:'level on points with the top',alone:'top of the table',
wants:' The board wants the top {t}.',inPlace:' That is where the board wants you.',
slump:'{n} defeats in a row. {chairman} rang this morning to say the board wants a win in the next match. Its confidence is {c} out of 100.',
derby:'Derby week. {opp} next, in {name}.',
drawGroup:'The {comp} draw is out. {team} are in Group {g} with {others}. The top two go through to the semi-finals.',
drawKo:'The draw is out. {stage}, week {w}: {team} v {opp}.',
final:'The final is set for week {w}: {team} v {opp}.',
decider:'The last round of the {comp}. {stake}',
dIn:'You are {pos}, inside the top {t}. Win and you stay there. Lose and {other} can pass you.',
dOut:'You are {pos}, {g} {points} off the top {t}. Win and you can still get in.',
dTop:'You are top. Win and the {comp} table is yours.',
dDown:'You are {pos}, in the relegation place. Win and you can still get out of it.',
dSafe:'You are {pos}, {g} {points} clear of the relegation place. A win makes it safe.'
},
lead:{title:'THE LEADERS',runs:'MOST RUNS',wkts:'MOST WICKETS',none:'No runs or wickets yet.',note:'This season, every match in the competition.'}
};



function oversOf(inn){
var log=arr(inn&&inn.overLog),out=[],pr=0,pw=0,ob=arr(inn&&inn.overBowlers);
for(var i=0;i<log.length;i++){
var r=num(log[i][0],0),w=num(log[i][1],0);
out.push({i:i,runs:r-pr,wkts:w-pw,bw:ob[i]===undefined? -1:ob[i],balls:6});
pr=r;pw=w;
}
var bl=num(inn&&inn.balls,0)%6;
if(inn&&(bl||num(inn.runs,0)>pr||num(inn.wickets,0)>pw)&&log.length===Math.floor(num(inn.balls,0)/6)){
out.push({i:log.length,runs:num(inn.runs,0)-pr,wkts:num(inn.wickets,0)-pw,bw:num(inn.bowlerIdx,-1),balls:bl||0});
}
return out;
}

function bowlerWkts(inn){
var fow=arr(inn.fallOfWickets),dis=arr(inn.dismissals),out={};
fow.forEach(function(f,k){
var how=dis[k]?dis[k].how:'out';
if(how==='run_out'||how==='retired'||how==='retired_hurt'||how==='timed_out'||how==='obstructing')return;
var o=Math.floor((Math.max(1,num(f.balls,1))-1)/6);
out[o]=(out[o]||0)+1;
});
return out;
}
function batName(inn,idx){var b=arr(inn.batters)[idx];return b?title(b.short||b.name):'';}
function bowlName(inn,idx){var b=arr(inn.bowlers)[idx];return b?title(b.short||b.name):'';}
function spanText(balls){return balls<=30?balls+' '+plural(balls,'ball'):Math.ceil(balls/6)+' overs';}


function standsOf(inn,F,out){
var fow=arr(inn.fallOfWickets),st=arr(inn.stands).slice();

if(inn.partnership&&num(inn.partnership.runs,0)>0)st.push({runs:inn.partnership.runs,balls:inn.partnership.balls,ai:inn.strikerIdx,bi:inn.nonStrikerIdx,open:true});
st.forEach(function(s,k){
var runs=num(s.runs,0);
if(runs<F.named)return;
var prev=k>0?fow[k-1]:null,slow=F.par&&fmtKey!=='TEST'?Math.max(0,num(s.balls,0)*F.par/6-runs)*0.5:0;
var a=batName(inn,s.ai),b=batName(inn,s.bi);
if(!a|| !b)return;
out.push({kind:k===0?'standOpen':'stand',ben:inn.battingSide,swing:runs-F.stand-slow,at:prev?num(prev.balls,0):0,
v:{a:a,b:b,runs:runs,nth:ord(k+1),s:prev?num(prev.runs,0):0,w:prev?num(prev.wicket,k):0}});
});
}
var fmtKey='T20';
function collapsesOf(inn,F,out){
var fow=arr(inn.fallOfWickets),best=null;
for(var j=0;j<fow.length;j++){
for(var e=j+2;e<fow.length;e++){
var k=e-j+1,s0=j>0?num(fow[j-1].runs,0):0,b0=j>0?num(fow[j-1].balls,0):0,added=num(fow[e].runs,0)-s0,span=num(fow[e].balls,0)-b0;
var all=j===0&&e+1>=num(inn.wicketsLimit,10);
if(added>k*F.wv*0.5)continue;
if(fmtKey!=='TEST'?span>6*(k+3): !all&&span>30*k)continue;
var sw=k*F.wv-added;
if(!best||sw>best.swing)best={kind:all?'allOut':'collapse',ben:inn.bowlingSide,swing:sw,at:b0,v:{s0:s0,w0:j,s1:num(fow[e].runs,0),w1:e+1,span:spanText(Math.max(1,span))}};
}
}
if(best)out.push(best);
}
function spellsOf(inn,F,out,ovs){
var bw=bowlerWkts(inn),by={};
ovs.forEach(function(o){if(o.bw>=0)(by[o.bw]||(by[o.bw]=[])).push(o);});
Object.keys(by).forEach(function(k){
var list=by[k],cur=null,spells=[];
list.forEach(function(o){
if(cur&&o.i-cur.last<=2){cur.ovs.push(o);cur.last=o.i;}else{cur={ovs:[o],last:o.i};spells.push(cur);}
});
spells.forEach(function(sp){
var r=0,w=0,balls=0;
sp.ovs.forEach(function(o){r+=o.runs;w+=bw[o.i]||0;balls+=o.balls;});
if(w<(fmtKey==='T10'?2:3))return;
var o=Math.floor(balls/6)+(balls%6?'.'+balls%6:'');
out.push({kind:'spell',ben:inn.bowlingSide,swing:w*F.wv-(r-balls*F.par/6),at:sp.ovs[0].i*6,
v:{bowler:bowlName(inn,+k),w:w,r:r,o:o,overs:balls===6?'over':'overs',nth:ord(sp.ovs[0].i+1)}});
});
});
}
function bigOverOf(inn,F,out,ovs){
var best=null;
ovs.forEach(function(o){if(o.balls===6&&o.runs>=F.big&&(!best||o.runs>best.runs))best=o;});
if(!best)return;
out.push({kind:'over',ben:inn.battingSide,swing:best.runs-F.par,at:best.i*6,v:{r:best.runs,bowler:bowlName(inn,best.bw)||'the bowler',nth:ord(best.i+1)}});
}
function finishOf(inn,F,out,ovs,fm){
if(fmtKey==='TEST'|| !F.death)return;
var lim=num(fm.overs,0);
if(!lim||ovs.length<lim)return;
var last=ovs.slice(-F.death),r=0;
last.forEach(function(o){r+=o.runs;});
var exp=F.death*F.par*1.3,sw=r-exp;
if(sw<F.wv*1.5)return;
out.push({kind:'finish',ben:inn.battingSide,swing:sw,at:(lim-F.death)*6,v:{r:r,n:F.death}});
}
function turning(fm,side,o){
o=o||{};
if(!fm|| !Array.isArray(fm.innings))return null;
fmtKey=fmtOf(fm);
var F=FMT[fmtKey],cands=[];
fm.innings.forEach(function(inn){
if(!inn|| !inn.battingSide)return;
var ovs=oversOf(inn);
standsOf(inn,F,cands);collapsesOf(inn,F,cands);spellsOf(inn,F,cands,ovs);bigOverOf(inn,F,cands,ovs);finishOf(inn,F,cands,ovs,fm);
});
if(!cands.length)return null;
var opp=side==='A'?'B':'A',want=o.won?side:o.lost?opp:null;
var pool=want?cands.filter(function(c){return c.ben===want;}):cands;
if(!pool.length)pool=cands;
pool.sort(function(a,b){return b.swing-a.swing||a.at-b.at;});
var c=pool[0],ours=c.ben===side,W=WORDS.turn;
var t=fill(W[c.kind+(ours?'':'Them')],c.v);
var end=o.won?(ours?W.won:W.wonAnyway):o.lost?(ours?W.lostAnyway:W.lost):'';
return{kind:c.kind==='standOpen'?'stand':c.kind==='allOut'?'collapse':c.kind,ours:ours,swing:Math.round(c.swing),text:t,end:end};
}


function phaseKeys(fm){return fmtOf(fm)==='TEST'?['nb','ob']:['pp','middle','death'];}
function phaseOfOver(fm,i){
var k=fmtOf(fm),F=FMT[k];
if(k==='TEST')return i<F.nb?'nb':'ob';
var lim=num(fm.overs,20);
if(i<F.pp)return'pp';
if(i>=lim-F.death)return'death';
return'middle';
}

function phaseOvers(fm,ph){
var k=fmtOf(fm),F=FMT[k],lim=num(fm.overs,20);
if(ph==='nb')return'OVERS 1-'+F.nb;
if(ph==='ob')return'OVER '+(F.nb+1)+' ON';
if(ph==='pp')return'OVERS 1-'+F.pp;
if(ph==='death')return'OVERS '+(lim-F.death+1)+'-'+lim;
return'OVERS '+(F.pp+1)+'-'+(lim-F.death);
}
function phases(fm,side){
if(!fm|| !Array.isArray(fm.innings))return null;
var keys=phaseKeys(fm),out={fmt:fmtOf(fm),keys:keys,bat:{},bowl:{},overs:{}},any=false;
keys.forEach(function(k){out.bat[k]={runs:0,wkts:0,balls:0};out.bowl[k]={runs:0,wkts:0,balls:0};out.overs[k]=phaseOvers(fm,k);});
fm.innings.forEach(function(inn){
if(!inn|| !inn.battingSide|| !Array.isArray(inn.overLog))return;
var kind=inn.battingSide===side?'bat':inn.bowlingSide===side?'bowl':null;
if(!kind)return;
oversOf(inn).forEach(function(o){
var x=out[kind][phaseOfOver(fm,o.i)];
if(!x)return;
x.runs+=o.runs;x.wkts+=o.wkts;x.balls+=o.balls;any=true;
});
});
return any?out:null;
}


function calls(fm,side,plan,usage,agg){
var keys=phaseKeys(fm),out={bat:{},bowl:{}},PH=usage&&usage.ph?usage.ph:null,field=plan&&plan.field?plan.field:{};
keys.forEach(function(k){
var lv=agg&&typeof agg.defBat==='number'?agg.defBat:0,bl=agg&&typeof agg.defBowl==='number'?agg.defBowl:0;
['bat','bowl'].forEach(function(kind){
var u=PH?PH[kind+':'+k]:null;
if(!u)return;
var tot=0,top=null;
Object.keys(u).forEach(function(l){tot+=u[l];if(!top||u[l]>u[top])top=l;});
var pick=top!==null&&u[top]>=tot*0.75? +top:'mixed';
if(kind==='bat')lv=pick;else bl=pick;
});
var fk=k==='nb'||k==='ob'?'test':k,f=field[fk]&&field[fk]!=='auto'?field[fk]:'auto';
if(k==='ob'&&f==='test')f='test_old';
out.bat[k]=lv;
out.bowl[k]={field:f,level:bl};
});
return out;
}
function callText(kind,ph,c){
var W=WORDS;
if(kind==='bat')return W.bat[String(c)]||W.bat['0'];
var f=c&&c.field?c.field:'auto',base=ph==='pp'&&W.fieldPP[f]?W.fieldPP[f]:W.field[f]||W.field.auto,lv=c?c.level:0;
return base+(lv&&lv!=='mixed'&&W.bowl[String(lv)]?', '+W.bowl[String(lv)]:'');
}
function tactics(ph,avg,cl){
if(!ph)return null;

var F=FMT[ph.fmt]||FMT.T20,A=avg&&avg[ph.fmt]&&avg[ph.fmt].n>=2?avg[ph.fmt]:null,D=WORDS.diff,rows=[],head=null,best= -1;
['bat','bowl'].forEach(function(kind){
ph.keys.forEach(function(k){
var x=ph[kind][k];
if(!x|| !x.balls)return;
var call=callText(kind,k,cl&&cl[kind]?cl[kind][k]:null);
var row={kind:kind,ph:k,label:(kind==='bat'?'BATTING':'BOWLING')+' · '+(ph.overs[k]||WORDS.phase[k]),call:call,
runs:x.runs,wkts:x.wkts,balls:x.balls,dR:null,dW:null,diff:null};
var a=A&&A[kind]&&A[kind][k],ab=a?num(a[2],0):0;
if(ph.fmt==='TEST'&&ab>=60&&x.balls>=60){

var rw=Math.round(x.runs/Math.max(1,x.wkts)),aw=Math.round(a[0]/Math.max(1,a[1])),rel=(rw-aw)/Math.max(1,aw);
row.diff=Math.abs(rel)<0.2?D.even:fill(D.rpw,{x:rw,y:aw});
row.even=row.diff===D.even;
row.good=kind==='bat'?rw>aw:rw<aw;
var wT=row.even?0:Math.abs(rel)*30;
if(wT>best){
best=wT;
head=fill(kind==='bat'?WORDS.headBatT:WORDS.headBowlT,{call:call,phase:WORDS.phaseIn[k],r:x.runs,w:x.wkts,x:rw,y:aw,wickets:plural(x.wkts,'wicket')});
}
}else if(ph.fmt!=='TEST'&&ab>=6){
row.dR=Math.round(x.runs-a[0]/ab*x.balls);
row.dW=Math.round(x.wkts-a[1]/ab*x.balls);
var dr=row.dR,dw=row.dW,big=Math.abs(dw)*F.wv>=Math.abs(dr),wd=Math.abs(dw),rd=Math.abs(dr);
var evenR=rd<Math.max(4,F.wv*0.6);
if(kind==='bowl')row.diff=wd>=1&&big?fill(dw>0?D.wMore:D.wFewer,{d:wd,wickets:plural(wd,'wicket')})
: !evenR?fill(dr<0?D.rFewer:D.rMore,{d:rd}):D.even;
else row.diff=wd>=1&&big?fill(dw>0?D.lostMore:D.lostFewer,{d:wd,wickets:plural(wd,'wicket')})
: !evenR?fill(dr>0?D.rMore:D.rFewer,{d:rd}):D.even;

row.good=kind==='bowl'?(wd>=1&&big?dw>0:dr<0):(wd>=1&&big?dw<0:dr>0);
row.even=row.diff===D.even;
var weight=row.even?0:Math.max(wd*F.wv,rd);
if(weight>best){
best=weight;
var phIn=WORDS.phaseIn[k],wkts=plural(x.wkts,'wicket');
head=kind==='bowl'?(wd>=1&&big?fill(WORDS.headBowlW,{call:call,phase:phIn,w:x.wkts,wickets:wkts,diff:row.diff})
:fill(WORDS.headBowlR,{call:call,phase:phIn,r:x.runs,diff:row.diff}))
:fill(WORDS.headBat,{call:call,phase:phIn,r:x.runs,w:x.wkts,diff:row.diff});
}
}
row.text=x.runs+' for '+x.wkts;
rows.push(row);
});
});
return{rows:rows,head:head,first: !A,fmt:ph.fmt};
}

function book(avg,ph){
if(!avg|| !ph)return avg;
var A=avg[ph.fmt]||(avg[ph.fmt]={n:0,bat:{},bowl:{}});
A.n++;
['bat','bowl'].forEach(function(kind){
ph.keys.forEach(function(k){
var x=ph[kind][k],a=A[kind][k]||(A[kind][k]=[0,0,0]);
if(!x)return;
a[0]+=x.runs;a[1]+=x.wkts;a[2]+=x.balls;
});
});
return avg;
}



function leaders(ld,n){
n=n||5;
var ids=ld?Object.keys(ld):[];
var by=function(j){
return ids.filter(function(id){return num(ld[id][j],0)>0;}).sort(function(a,b){
return num(ld[b][j],0)-num(ld[a][j],0)||num(ld[a][2],0)-num(ld[b][2],0)||(a<b? -1:1);
}).slice(0,n).map(function(id){return{id:id,v:num(ld[id][j],0),i:num(ld[id][2],0)};});
};
return{runs:by(0),wkts:by(1)};
}


function tally(ld,lines){
var seen={};
arr(lines).forEach(function(L){
if(!Array.isArray(L)||L[0]===undefined||L[0]===null)return;
var id=String(L[0]),x=ld[id]||(ld[id]=[0,0,0]);
x[0]+=num(L[3],0);x[1]+=num(L[8],0);
if(L[12]&& !seen[id]){x[2]++;seen[id]=1;}
});
return ld;
}

TC.ManagerStory={FMT:FMT,WORDS:WORDS,turning:turning,phases:phases,calls:calls,tactics:tactics,book:book,
leaders:leaders,tally:tally,ord:ord,title:title,oversOf:oversOf,phaseOfOver:phaseOfOver,fmtOf:fmtOf};
})(typeof window!=='undefined'?window:this);
