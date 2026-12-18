




































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(v){return str(v).toUpperCase();}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;}
function pick(list,key){return list&&list.length?list[hash(key)%list.length]:'';}


var WORDS={

shot:{
leave:'SHOULDERING ARMS',duck:'SWAYS OUT OF IT',block:'DEAD BAT',rotate:'WORKS IT AWAY',drive:'DRIVES',
charge:'ON THE CHARGE',loft:'GOES AERIAL',swing:'SWINGS AND MISSES',edge:'SWINGS, EDGES'
},

label:{
leave:'SHOULDERS ARMS',duck:'SWAYS OUT OF IT',block:'DEAD BAT',rotate:'WORKS IT AWAY',drive:'DRIVES ON THE UP',
charge:'ON THE CHARGE',loft:'GOES AERIAL',swing:'SWINGS AND MISSES',edge:'SWINGS, EDGES'
},

story:{
leave:['Shoulders arms. The bowler stares.','Left alone. He has seen enough of those.','Bat raised, ball gone. Nothing doing.'],
duck:['Sways out of the way. Nothing silly.','Under it. He has been told not to bother.'],
block:['Pushes it back.','Dead bat. No run.','Forward, bat and pad together. Not today.'],
rotate:['Works it away. Nothing in the air.'],
drive:['Drives on the up. He has been told to look for runs.','Into the drive. The step said go.'],
charge:['Down the track. Over the top, or that was the idea.','On the charge. The spinner did not enjoy that.'],
loft:['Goes aerial, as told.','Up and over. Or at least up.','In the air. He has been told to.'],
swing:['Swings and misses. He will swing again.','A huge swing at fresh air. He will be back.'],
edge:['Swings, edges, survives. Lucky.','A big swing, a thick edge, and it flies away.']
},
again:{
leave:['Leaves it. Again.','Another one left. He is doing this on purpose.'],
duck:['Under another one. Again.'],
block:['Pushes it back. Again.','Another block. The dots pile up.','Dead bat. Again. The crowd has started counting.'],
rotate:['Works another one away.'],
drive:['Drives again. The step has not changed.'],
charge:['On the charge again. Nobody told him to stop.'],
loft:['In the air again. He has been told to.','Up it goes. Again.'],
swing:['Swings and misses. Again. He is committed, at least.'],
edge:['Another edge off another swing. The slips are taking an interest.']
},

bowl:{'-2':'BOWLING DRY','-1':'HOLDING AN END','1':'ATTACKING','2':'FLAT OUT'},

step:{
bat:{
'-2':{T20:'{name}: blocks and leaves from here. Expect dots, the odd single and nothing in the air.',
ODI:'{name}: blocks and leaves from here. Expect dots. He will still be there at the end.',
TEST:'{name}: leaves outside off, dead bat to the rest. Expect a long afternoon.'},
'-1':{T20:'{name}: plays himself in. Singles, the odd four, nothing silly.',
ODI:'{name}: plays himself in. Singles, the odd four, nothing silly.',
TEST:'{name}: plays himself in. Fewer drives, more leaves.'},
'0':{T20:'{name}: plays the situation. The batter decides.',ODI:'{name}: plays the situation. The batter decides.',TEST:'{name}: plays the situation. The batter decides.'},
'1':{T20:'{name}: looks for the boundary. More drives, a few in the air.',
ODI:'{name}: looks for the boundary. Takes on the ring.',
TEST:'{name}: looks for runs. More drives, fewer leaves.'},
'2':{T20:'{name}: swings at most things. Sixes, edges and the odd wicket.',
ODI:'{name}: swings at most things. Expect fours, sixes and a few edges.',
TEST:'{name}: drives on the up. Quicker runs, and more edges.'}
},
bowl:{
'-2':'{name}: bowls dry. A length outside off. Expect dots, not wickets.',
'-1':'{name}: holds an end. A good length, the channel, a few dots.',
'0':'{name}: bowls to the plan. The captain\'s book decides.',
'1':'{name}: attacks the stumps. Fuller, a bouncer or two, a touch quicker.',
'2':'{name}: flat out. A few km/h quicker, full, straight and short. Expensive when it misses.'
}
},

pitch:{
green:{name:'GREEN',line:'Grass on it. The seamers will find movement and bounce; edges will carry.'},
flat:{name:'FLAT',line:'A true surface. Runs for whoever bats well; the bowlers will need a plan.'},
dry:{name:'DRY',line:'Dusty and slow. It will grip; the spinners will want the ball.'},
twopaced:{name:'TWO-PACED',line:'Cracked: some keep low, some climb. Play late and hope.'}
},
sky:{sunny:'SUNNY',hot:'HOT AND SUNNY',cloudy:'CLOUDY',overcast:'OVERCAST',humid:'HUMID',damp:'DAMP',clear:'CLEAR'},

skyLine:{
sunny:'Sunshine: little swing, a good day to bat.',hot:'Hot: the bowlers tire, the outfield runs quick.',
cloudy:'Cloud about: a little swing for the new ball.',overcast:'Overcast: the new ball will swing. Bowl first if you can.',
humid:'Humid: the ball swings and everyone tires.',damp:'Damp: seam movement and a slow outfield. It will dry out by the afternoon.'
},

pundit:{
green:['Green top. Win the toss, bowl, have an early lunch.','If it is green, bowl. I always did.'],
greenCloud:['Green and grey. The new ball will do the talking. Bowl.','Grass and cloud. I would not want to open the batting.'],
flat:['Flat. Bat first, bat long, bring a book.','A road. The bowlers have my sympathy.'],
dry:['It will spin. Pick your spinners and somebody brave at short leg.','Dry. Bat first; by the end the ball goes sideways.'],
twopaced:['Two-paced. Some keep low, some fly. Play late and hope.','Cracked. Whoever bats last will struggle.'],
dew:['Dew later. Bowl first and let them bowl with a wet ball.'],
testTurn:['Two days of batting, then the footmarks. Bat first.','It turns from day three. Bat, and let it break up for them.']
},
toss:{bat:'BAT FIRST',bowl:'BOWL FIRST'},

notes:{
seam:'A green top: pick the extra seamer. We have {n}.',
seamSky:'Swing weather: pick the extra seamer. We have {n}.',
spin0:'It will turn{when}. We have no spinner.',
spin1:'It turns{when}. A second spinner would earn his lunch.',
dew:'Dew later: the side bowling second grips a wet ball, like soap. Bowl first if you win it.'
},

persona:{
mind:{name:'THE MIND-GAMER',short:'MIND-GAMER',line:'Says things to the papers. Some of them are about your players.'},
old:{name:'THE OLD-SCHOOL ONE',short:'OLD-SCHOOL',line:'Nets, lunch, nets. Distrusts laptops, the papers and you.'},
money:{name:'THE MONEYBAGS',short:'MONEYBAGS',line:'A rich chairman, and a club that likes to spend.'},
copy:{name:'THE COPYCAT',short:'COPYCAT',line:'Watches what you do, then copies it a week later.'}
}
};
var PERSONAS=['mind','old','money','copy'];




function stampOf(ball){
if(!ball|| !ball.choice)return null;
var ch=ball.choice,c=ball.contact||{},d=ball.delivery||{};
return{m:ch.mode||(ch.shot?'drive':'leave'),l:ch.lofted?1:0,c:c.connected?1:0,e:c.edge&&c.edge!=='none'?c.edge:0,
mo:c.missOutcome||0,bt:d.bowlerType||null,b:c.bouncer?1:0,n:c.shotName||null};
}

function intentOf(x){
if(!x)return null;
var s=x.sh||(x.choice?stampOf(x):null);
if(!s|| !s.m)return null;
var k=null,m=s.m;
if(m==='leave')k=s.b?'duck':'leave';
else if(m==='defend')k=s.b||s.n==='Duck'?'duck':'block';
else if(m==='rotate')k='rotate';
else if(m==='drive')k=s.l?'loft':'drive';
else if(m==='attack'){
if(!s.c&&(s.mo==='beaten'||s.mo==='bowled'||s.mo==='lbw'||s.mo==='pad_not_out'||s.mo==='stumped'))k='swing';
else if(s.e)k='edge';
else k=s.bt==='spin'?'charge':'loft';
}else return null;
var attack=k==='drive'||k==='charge'||k==='loft'||k==='swing'||k==='edge';
return{k:k,attack:attack,defend:k==='leave'||k==='block'||k==='duck',lofted: !!s.l,word:WORDS.shot[k]};
}



function fits(level,it,fmt){
if(!it|| !level)return 0;
if(level<0)return it.k==='leave'||it.k==='block'?3:it.k==='duck'?2:0;
var long=fmt==='TEST'||fmt==='FC';
return it.k==='swing'||it.k==='edge'||it.k==='loft'||it.k==='charge'?3:it.k==='drive'?(long?3:1):0;
}

function batLevel(ev){return ev&&ev.ours==='bat'&&ev.agg&&ev.agg.kind==='bat'?num(ev.agg.level,0):0;}


var REEL={rank:12,perOver:{1:1,2:2},spanMax:3,overMax:2};


function reelQuota(longSpan){return{o:{},n:0,max:longSpan?REEL.spanMax:REEL.overMax,seen:{}};}
function runsWord(ev){
var r=num(ev&&ev.runs,0)|0;
if(ev&&ev.wicket)return'';
if(ev&&ev.boundary)return ev.boundary===6?'SIX':'FOUR';
return r?r+(r===1?'\u00a0RUN':'\u00a0RUNS'):'';
}






function reelIntent(q,ev,o){
o=o||{};
if(!q|| !ev||ev.wicket||ev.extrasType)return null;
if(o.watch&&o.watch!=='bch'&&o.watch!=='wch')return null;
var lv=batLevel(ev),it=intentOf(ev),fmt=fmtOf(o.format),f=fits(lv,it,fmt);
var key=String(ev.inn|0)+':'+(ev.over|0),cap=REEL.perOver[Math.min(2,Math.abs(lv))]||1;


var driveIn=lv>=2&&it&&it.k==='drive'&& !ev.boundary&& !(q.o[key]|0);
if(!lv||(f<(Math.abs(lv)>=2?2:3)&& !driveIn))return null;
if(q.n>=q.max)return null;
if((q.o[key]|0)>=cap)return null;
q.o[key]=(q.o[key]|0)+1;
q.n++;
var seen=q.seen[str(ev.batterId)+':'+it.k]|0;
q.seen[str(ev.batterId)+':'+it.k]=seen+1;
var bank=seen?WORDS.again[it.k]:WORDS.story[it.k],rw=runsWord(ev);
return{kind:'intent',rank:REEL.rank,k:it.k,side:'OURS',level:lv,
label:WORDS.label[it.k]+(rw?' · '+rw:''),story:pick(bank,str(o.key)+':'+key+':'+seen)};
}


var DEFEND_NAME={yorker:'Dig Out',full:'Forward Defence',good:'Block',short:'Back-foot Defence',bouncer:'Back-foot Defence'};
var KEEP_ANIM={defend:1,duck:1,leave:1};


function shownContact(b){
var ch=b&&b.choice,c=b&&b.contact;
if(!ch|| !c||ch.mode!=='defend'||ch.lofted||KEEP_ANIM[c.anim])return null;
var out={};
for(var k in c)if(has(c,k))out[k]=c[k];
var d=b.delivery||{};
out.anim='defend';
out.shotName=c.bouncer?'Fend':DEFEND_NAME[d.length]||'Block';
if(out.swingAndMiss)out.swingAndMiss=false;
return out;
}



function kmh(x){
if(!x)return null;
if(typeof x.kmh==='number'&&x.kmh>0)return Math.round(x.kmh);
var d=x.delivery;
return d&&typeof d.speed==='number'&&d.speed>0?Math.round(d.speed*3.6):null;
}

function speedBand(bt){return bt==='spin'?[55,100]:bt==='medium'?[80,135]:[90,160];}


function fmtOf(f){f=upper(f);return f==='TEST'||f==='FC'?'TEST':f==='ODI'?'ODI':'T20';}

function resultWord(ev){
if(!ev)return'';
if(ev.wicket)return'OUT';
if(ev.boundary===6)return'SIX';
if(ev.boundary===4)return'FOUR';
if(ev.extrasType==='wide')return'WIDE';
if(ev.extrasType==='noball')return'NO BALL';
var r=num(ev.runs,0)|0,x=num(ev.extras,0)|0;
if(r)return r+(r===1?'\u00a0RUN':'\u00a0RUNS');
if(x)return x+(x===1?'\u00a0BYE':'\u00a0BYES');
return'DOT';
}




function ballLine(ev,o){
if(!ev)return null;
var it=intentOf(ev),lv=batLevel(ev),sp=kmh(ev),named=null,bw=null;
if(lv&&fits(lv,it,fmtOf(o&&o.format))>=(it&&it.k==='drive'?1:2))named=it;
if(ev.ours==='bowl'&&ev.agg&&ev.agg.kind==='bowl'&&ev.agg.level)bw=WORDS.bowl[String(ev.agg.level)]||null;
var who=upper(ev.batter||'');
var parts={ball:str(ev.ball),kmh:sp?sp+'\u00a0KM/H':'',who:who,intent:named?named.word:'',bowl:bw?upper(ev.bowler||'')+', '+bw:'',bowler:bw?upper(ev.bowler||''):'',bowlStep:bw||'',result:resultWord(ev)};
var bits=[parts.ball];
if(parts.kmh)bits.push(parts.kmh);
if(parts.bowl)bits.push(parts.bowl);
bits.push(parts.intent?who+', '+parts.intent:who);
bits.push(parts.result);
return{text:bits.filter(Boolean).join(' · '),parts:parts,intent:named?named.k:null,bowl:bw};
}

function commentLine(ev,o){
var L=ballLine(ev,o);
if(!L|| !L.intent|| !WORDS.story[L.intent])return'';
return pick(WORDS.story[L.intent],str(ev.inn)+':'+str(ev.ball)+':'+str(ev.batterId));
}

function stepLine(kind,level,o){
o=o||{};
var lv=String(Math.max(-2,Math.min(2,Math.round(num(level,0))))),name=str(o.name)||(kind==='bowl'?'The bowler':'The batter');
var t=kind==='bowl'?WORDS.step.bowl[lv]:(WORDS.step.bat[lv]||{})[fmtOf(o.format)];
return str(t).replace('{name}',name);
}


function kindOf(p){
var k=p&&p.kind;
if(k==='green'||k==='flat'||k==='dry')return k;
if(k==='cracked')return'twopaced';
if(p&&num(p.spin,0.5)>=0.62)return'dry';
if(p&&num(p.pace,0.5)>=0.68&&num(p.bounce,0.5)>=0.6)return'green';
return'flat';
}

function tagOf(p){
if(!p)return'';
var out=[],pace=num(p.pace,0.5),b=num(p.bounce,0.5);
if(pace>=0.68)out.push('QUICK');else if(pace<=0.38)out.push('SLOW');
if(b>=0.7)out.push('BOUNCY');else if(b<=0.36)out.push('LOW');
return out.join(' · ');
}
function skyWord(sky,time){return sky==='sunny'&&time==='night'?WORDS.sky.clear:WORDS.sky[sky]||upper(sky||'');}
function pctOf(v){return Math.round((num(v,1)-1)*100);}

function bowlersOf(xi){
var n={seam:0,spin:0};
(xi||[]).forEach(function(r){
var ro=r&&r.role;
if(ro==='pace'||ro==='allrounder_pace')n.seam++;
else if(ro==='spin'||ro==='allrounder_spin')n.spin++;
});
return n;
}





function pitchReport(cond,o){
if(!cond||typeof cond!=='object'|| !cond.pitch)return null;
o=o||{};
var Cd=TC.Conditions,F=fmtOf(o.format||cond.format),test=F==='TEST',key=str(o.key)+':'+num(cond.seed,0);
var L=null,D=null;
try{L=Cd&&Cd.at?Cd.at(cond,{innings:0,progress:0}):null;}catch(e){L=null;}
try{D=Cd&&Cd.describe?Cd.describe(cond):null;}catch(e2){D=null;}
var kind=kindOf(cond.pitch),P=WORDS.pitch[kind],sky=cond.sky||'sunny',time=cond.time||'day';
var grip=L?pctOf(L.grip):0,swing=L?pctOf(L.swing):0,seam=L?pctOf(L.seam):0;

var spin={from:null,text:'',pct:grip};
if(test&&D&&D.turnBy&&D.turnBy.length){
var from=null;
if(grip>=8||kind==='dry'||kind==='twopaced')from=1;
else D.turnBy.forEach(function(t){if(from===null&&t.pct>=Math.max(grip+8,8))from=t.day;});
spin.from=from;
spin.pct=D.turnBy[D.turnBy.length-1].pct;
spin.text=from===1?'SPINNERS FROM BALL ONE':from?'SPINNERS FROM DAY '+from:'LITTLE FOR THE SPINNERS';
}else{
spin.text=grip>=8?'GRIP FOR THE SPINNERS':grip<= -5?'LITTLE FOR THE SPINNERS':'A LITTLE FOR THE SPINNERS';
if(cond.dew>=0.25&& !test)spin.text+=' UNTIL THE DEW';
}

var fc=[];
if(test&&cond.days&&cond.days.length)cond.days.forEach(function(s,i){fc.push({label:'DAY '+(i+1),sky:s,word:skyWord(s,'day')});});
else{
var sk=cond.skies&&cond.skies.length?cond.skies:[sky];
if(sk.length<2||sk[0]===sk[1])fc.push({label:time==='night'?'UNDER LIGHTS':'ALL DAY',sky:sk[0],word:skyWord(sk[0],time)});
else{fc.push({label:'1ST INNINGS',sky:sk[0],word:skyWord(sk[0],time)});fc.push({label:'2ND INNINGS',sky:sk[1],word:skyWord(sk[1],time)});}
if(cond.dew>=0.25)fc.push({label:'LATER',sky:'dew',word:'DEW'});
}

var means=[P.line];
if(WORDS.skyLine[sky])means.push(WORDS.skyLine[sky]);

var tr=o.toss&&(o.toss.call==='bat'||o.toss.call==='bowl')?o.toss:null;
var toss=tr?{call:tr.call,strong: !!tr.strong,word:WORDS.toss[tr.call],line:str(tr.line)}:null;

var notes=[],n=bowlersOf(o.xi),want=test?4:F==='ODI'?4:3;
var seamDay=kind==='green'||((sky==='overcast'||sky==='damp'||sky==='humid')&&(swing>=10||seam>=10));
var spinDay=kind==='dry'||kind==='twopaced'||grip>=10||(test&&spin.from&&spin.from<=3);
if(o.xi&&seamDay&&n.seam<want)notes.push({code:'cond_seam',text:(kind==='green'?WORDS.notes.seam:WORDS.notes.seamSky).replace('{n}',String(n.seam))});
var when=test&&spin.from&&spin.from>1?' from day '+spin.from:'';
if(o.xi&&spinDay&&n.spin===0)notes.push({code:'cond_spin',text:WORDS.notes.spin0.replace('{when}',when)});
else if(o.xi&&test&&(kind==='dry'||kind==='twopaced')&&n.spin===1)notes.push({code:'cond_spin2',text:WORDS.notes.spin1.replace('{when}',when)});
if(!test&&cond.dew>=0.5&&time!=='day')notes.push({code:'cond_dew',text:WORDS.notes.dew});

var swingSky=sky==='overcast'||sky==='damp'||sky==='cloudy';
var pk= !test&&cond.dew>=0.5&&time!=='day'?'dew':kind==='green'&&swingSky?'greenCloud':test&&kind==='flat'&&spin.from?'testTurn':kind;
var pundit={name:'The Slip Cordon',handle:'@TheSlipCordon',who:'FORMER TEST PLAYER',line:pick(WORDS.pundit[pk]||WORDS.pundit.flat,key+':p')};
return{kind:kind,name:P.name,tag:tagOf(cond.pitch),line:P.line,spin:spin,forecast:fc,sky:sky,skyWord:skyWord(sky,time),time:time,
temp:cond.temp,means:means,toss:toss,notes:notes,pundit:pundit,effects:D?D.effects:[],dew:num(cond.dew,0),test:test,
bowlers:n};
}




function personaFor(coachName,teamRef){

var X=TC.Manager&&TC.Manager._x,nk=X&&X.nameKey?X.nameKey(coachName):coachName;
var key=coachName?'rival:'+nk:'side:'+str(teamRef);
return PERSONAS[hash(key)%PERSONAS.length];
}

function captainView(o){
o=o||{};
var cap=o.captain||null,co=o.coach||null,t=o.team||{};
if(!cap&& !co&& !t.name&& !t.short)return null;
var p=co&&co.persona&&WORDS.persona[co.persona]?co.persona:personaFor(co&&co.name,t.ref||t.id||t.name);
var W=WORDS.persona[p];
return{name:cap?str(cap.name||cap.short):'',short:cap?upper(cap.short||cap.name):'',id:cap?cap.id:null,coach:co?str(co.name):'',
team:str(t.name),teamShort:upper(t.short||t.name||''),ref:t.ref||null,persona:p,style:W.name,styleShort:W.short,line:W.line};
}

TC.ManagerFeel={
WORDS:WORDS,REEL:REEL,PERSONAS:PERSONAS,
stampOf:stampOf,intentOf:intentOf,fits:fits,batLevel:batLevel,
reelQuota:reelQuota,reelIntent:reelIntent,shownContact:shownContact,
kmh:kmh,speedBand:speedBand,ballLine:ballLine,resultWord:resultWord,stepLine:stepLine,commentLine:commentLine,
pitchReport:pitchReport,pitchKind:kindOf,bowlersOf:bowlersOf,
personaFor:personaFor,captainView:captainView
};
})(typeof window!=='undefined'?window:globalThis);
