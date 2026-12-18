






























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var O=TC.Oddballs={};
var TOP=O.TOP=3;

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:(d===undefined?0:d);}
function str(v){return v===null||v===undefined?'':String(v);}
function r1(v){return Math.round(v*10)/10;}
function overs(balls){balls=Math.max(0,Math.round(num(balls)));return Math.floor(balls/6)+(balls%6?'.'+(balls%6):'');}
function pl(n,one,many){return n===1?one:(many||one+'S');}




var CAT=O.CAT=[
{k:'s50',g:'bat',label:'SLOWEST FIFTY',dir:'hi',q:60,src:'PWQ',line:'A fifty you could watch, go for lunch and come back for.'},
{k:'s100',g:'bat',label:'SLOWEST HUNDRED',dir:'hi',q:110,src:'PWQ',line:'By the time the hundred came up, the ball was a different colour.'},
{k:'lduck',g:'bat',label:'LONGEST DUCK',dir:'hi',q:4,src:'PWQ',line:'All that time in the middle. The scorebook still says nothing.'},
{k:'slowsr',g:'bat',label:'SLOWEST FIFTY-PLUS (STRIKE RATE)',dir:'lo',q:75,src:'PWQ',line:'Fifty in the book counts the same, however long it took.'},
{k:'nobdry',g:'bat',label:'MOST RUNS WITHOUT A BOUNDARY',dir:'hi',q:20,tb:'lo',src:'PWQ',line:'Every run was run. The physio has been told.'},
{k:'allb',g:'bat',label:'MOST RUNS, ALL IN FOURS AND SIXES',dir:'hi',q:16,tb:'lo',src:'PWQ',line:'Not one run was run. The pads are still clean.'},
{k:'no11',g:'bat',label:'HIGHEST SCORE AT NUMBER 11',dir:'hi',q:10,tb:'lo',src:'PWQ',line:'Last on the team sheet, first in the papers the next day.'},
{k:'long11',g:'bat',label:'MOST BALLS FACED AT NUMBER 11',dir:'hi',q:15,src:'PWQ',line:'The last man in was the hardest one to get out.'},
{k:'dots',g:'bat',label:'MOST DOT BALLS IN A ROW',dir:'hi',q:6,src:'PW',line:'The scoreboard stood still for so long that people thought it was broken.'},
{k:'w99',g:'bat',label:'LONGEST WAIT ON 99',dir:'hi',q:3,src:'PW',line:'One run from a hundred. Every ball on 99 felt an over long.'},
{k:'lostb',g:'bat',label:'MOST BALLS FACED IN A LOSING CAUSE',dir:'hi',q:60,src:'PWQ',line:'Saw off more balls than anyone and still walked off on the losing side.'},
{k:'lost6',g:'bat',label:'MOST SIXES IN A LOSING INNINGS',dir:'hi',q:4,src:'PWQ',line:'Plenty of sixes for the crowd to catch. Not enough runs to win.'},
{k:'exp',g:'bowl',label:'MOST RUNS CONCEDED IN AN INNINGS',dir:'hi',q:50,src:'PW',line:'The ball spent more time in the stands than in the bowler\u2019s hand.'},
{k:'exp5',g:'bowl',label:'MOST EXPENSIVE FIVE-FOR',dir:'hi',q:40,src:'PW',line:'Five wickets. The batters made the bowler pay for every one.'},
{k:'nowk',g:'bowl',label:'MOST OVERS WITHOUT A WICKET',dir:'hi',q:24,src:'PW',line:'Bowled and bowled and bowled. The batters said thank you.'},
{k:'xtra',g:'bowl',label:'MOST WIDES AND NO-BALLS IN A SPELL',dir:'hi',q:4,src:'PW',line:'The umpire\u2019s arms got more exercise than the fielders.'},
{k:'lover',g:'bowl',label:'LONGEST OVER',dir:'hi',q:8,src:'PW',line:'Six balls is the rule. This over took it as a rough guide.'},
{k:'bigov',g:'bowl',label:'MOST RUNS OFF ONE OVER',dir:'hi',q:20,src:'PW',line:'The scoreboard operator needed a sit-down after this over.'},
{k:'lostbb',g:'bowl',label:'BEST FIGURES IN A LOSING CAUSE',dir:'hi',q:3,tb:'lo',src:'PW',line:'Did the job with the ball. The rest of the side did not.'},
{k:'lowwin',g:'team',label:'LOWEST TOTAL DEFENDED',dir:'lo',q:200,src:'PW',line:'A total to make any captain nervous. It was enough.'},
{k:'hilose',g:'team',label:'HIGHEST TOTAL THAT STILL LOST',dir:'hi',q:150,src:'PWQ',line:'A huge total on the board. The other side still got there.'},
{k:'ducks',g:'team',label:'MOST DUCKS IN ONE INNINGS',dir:'hi',q:3,src:'PWQ',line:'Batter after batter came back with nothing to show for it.'},
{k:'extr',g:'team',label:'MOST EXTRAS GIVEN IN AN INNINGS',dir:'hi',q:15,src:'PW',line:'Enough extras to make up another batter\u2019s innings.'},
{k:'last',g:'team',label:'MOST RUNS FOR THE LAST WICKET',dir:'hi',q:20,src:'PWQ',line:'Nine down. The last two batted as if it was the start.'},
{k:'clps',g:'team',label:'BIGGEST COLLAPSE',dir:'hi',q:4,tb:'lo',src:'PWQ',line:'From steady to all out in a handful of overs.'},
{k:'gd',g:'career',label:'FIRST-BALL DUCKS',dir:'hi',q:1,src:'P',line:'Walked out, faced one, walked back. The walk took longer.'},
{k:'o99',g:'career',label:'OUT ON 99',dir:'hi',q:1,src:'P',line:'Ninety-nine and out. The hundred was one run away.'},
{k:'n90',g:'career',label:'OUT IN THE NINETIES',dir:'hi',q:1,src:'P',line:'Close enough to see the hundred, not close enough to reach it.'},
{k:'d50',g:'career',label:'LONGEST WAIT FOR A FIFTY',dir:'hi',q:5,src:'P',line:'Match after match, the fifty stayed just out of reach.'},
{k:'d100',g:'career',label:'LONGEST WAIT FOR A HUNDRED',dir:'hi',q:10,src:'P',line:'The longest wait for a hundred. Patience is a skill too.'}
];
var BY={};
CAT.forEach(function(c){BY[c.k]=c;});
O.byK=function(k){return BY[k]||null;};
O.GROUPS=[{g:'bat',title:'BATTING'},{g:'bowl',title:'BOWLING'},{g:'team',title:'TEAM'},{g:'career',title:'THE CAREER'}];

function qualifies(c,v){return c.dir==='lo'?v<=c.q:v>=c.q;}


O.better=function(k,a,b){
var c=BY[k];
if(!c|| !a)return false;
if(!b)return true;
var d=num(a.v)-num(b.v);
if(c.dir==='lo')d= -d;
if(d>0)return true;
if(d<0)return false;
if(c.tb){var t=num(a.x)-num(b.x);if(c.tb==='lo')t= -t;return t>0;}
return false;
};

O.offer=function(list,k,e,top){
top=top||TOP;
var i=0;
while(i<list.length&& !O.better(k,e,list[i]))i++;
if(i>=top)return-1;
list.splice(i,0,e);
if(list.length>top)list.length=top;
return i;
};



function fromState(inn,ii){
var over=inn.status!=='in_progress';
var bats=[];
(inn.batters||[]).forEach(function(b,i){
var batted=num(b.balls)>0|| !!b.out||(over&&i<num(inn.nextBatIdx,0));
if(!batted)return;
var p=b.player||{};
bats.push({id:p.id===undefined?null:p.id,n:str(b.name||p.name),pos:i+1,r:num(b.runs),b:num(b.balls),f4:num(b.fours),f6:num(b.sixes),
out: !!b.out,how:b.out?str(b.out.how):''});
});
var bowls=[];
(inn.bowlers||[]).forEach(function(w,i){
if(!num(w.balls)&& !num(w.runs))return;
var p=w.player||{};
bowls.push({id:p.id===undefined?null:p.id,n:str(w.name||p.name),i:i,b:num(w.balls),r:num(w.runs),w:num(w.wickets),wd:num(w.wides),nb:num(w.noballs)});
});
var ov=[],logO=Array.isArray(inn.overLog)?inn.overLog:null,ch=Array.isArray(inn.overs)?inn.overs:null;
if(ch&&logO){
ch.forEach(function(o,i){
if(!Array.isArray(o)|| !logO[i])return;
var bi=Array.isArray(inn.overBowlers)?inn.overBowlers[i]:undefined,bw=typeof bi==='number'&&inn.bowlers?inn.bowlers[bi]:null;
ov.push({d:o.length,r:num(logO[i][0])-(i?num(logO[i-1]&&logO[i-1][0]):0),bw:bw&&bw.player?{id:bw.player.id,n:str(bw.name||bw.player.name)}:null});
});
}
return{ii:ii,side:inn.battingSide||null,runs:num(inn.runs),wk:num(inn.wickets),balls:num(inn.balls),ext:num(inn.extras),
lim:num(inn.wicketsLimit,10),bats:bats,bowls:bowls,fow:(inn.fallOfWickets||[]).map(function(f){return num(f&&f.runs);}),ov:ov};
}

function logMarks(log,ii,only){
var M={};
(log||[]).forEach(function(e){
if(!e||num(e.i,0)!==ii||e.s===null||e.s===undefined||e.t==='wide')return;
if(only!==undefined&&only!==null&&e.s!==only)return;
var m=M[e.s]||(M[e.s]={r:0,b:0,b50:0,b100:0,dot:0,dmax:0,on99:0});
var bat=e.t==='bye'||e.t==='legbye'?0:num(e.r);
if(m.r===99)m.on99++;
m.b++;
m.r+=bat;
if(!bat&&e.t!=='noball'){m.dot++;if(m.dot>m.dmax)m.dmax=m.dot;}else m.dot=0;
if(!m.b50&&m.r>=50)m.b50=m.b;
if(!m.b100&&m.r>=100)m.b100=m.b;
});
return M;
}

function scan(m){

var out=[],ok=function(k,v){var c=BY[k];return!!c&&qualifies(c,v);},add=function(k,e){out.push({k:k,e:e});};
var white=m.fmt!=='TEST',loser=m.winner==='A'?'B':m.winner==='B'?'A':null;
var tName=function(s){return m.teams&&m.teams[s]?m.teams[s]:'';};
var other=function(s){return s==='A'?'B':s==='B'?'A':null;};
var lostBalls={};
m.inns.forEach(function(inn,j){
var bs=inn.side,ws=other(bs),mk=(m.marks&&m.marks[j])||{},ducks=0;
var who=function(x){return{id:x.id,n:x.n,side:bs,team:tName(bs),vs:tName(ws)};};
var whoB=function(x){return{id:x.id,n:x.n,side:ws,team:tName(ws),vs:tName(bs)};};
inn.bats.forEach(function(b){
var e=function(o){var w=who(b);for(var q in o)w[q]=o[q];return w;};
var mm=b.id!==null?mk[b.id]:null;
if(b.r===0&&b.out){ducks++;if(ok('lduck',b.b))add('lduck',e({v:b.b}));}
if(b.r>=50&&b.b>0)ok('slowsr',r1(b.r*100/b.b))&&add('slowsr',e({v:r1(b.r*100/b.b),x:b.r,b:b.b,no:b.out?0:1}));
if(!b.f4&& !b.f6)ok('nobdry',b.r)&&add('nobdry',e({v:b.r,x:b.b,no:b.out?0:1}));
if(b.r>0&&b.r===b.f4*4+b.f6*6)ok('allb',b.r)&&add('allb',e({v:b.r,x:b.b,no:b.out?0:1}));
if(b.pos===11){ok('no11',b.r)&&add('no11',e({v:b.r,x:b.b,no:b.out?0:1}));ok('long11',b.b)&&add('long11',e({v:b.b,x:b.r}));}
if(loser&&bs===loser){
if(b.f6)ok('lost6',b.f6)&&add('lost6',e({v:b.f6,x:b.r}));
if(b.id!==null&&b.id!==undefined){
var L=lostBalls[b.id]||(lostBalls[b.id]=e({v:0,x:0}));
L.v+=b.b;L.x+=b.r;
}
}
if(mm){
if(mm.b50)ok('s50',mm.b50)&&add('s50',e({v:mm.b50}));
if(mm.b100)ok('s100',mm.b100)&&add('s100',e({v:mm.b100}));
ok('dots',mm.dmax)&&add('dots',e({v:mm.dmax}));
if(mm.on99)ok('w99',mm.on99)&&add('w99',e({v:mm.on99,x:b.r}));
}else if(m.live&&m.live[b.id]){
var lv=m.live[b.id];
if(lv.b50)ok('s50',lv.b50)&&add('s50',e({v:lv.b50}));
if(lv.b100)ok('s100',lv.b100)&&add('s100',e({v:lv.b100}));
}
});
inn.bowls.forEach(function(w){
var e=function(o){var x=whoB(w);for(var q in o)x[q]=o[q];return x;};
ok('exp',w.r)&&add('exp',e({v:w.r,x:w.w,b:w.b}));
if(w.w>=5)ok('exp5',w.r)&&add('exp5',e({v:w.r,x:w.w,b:w.b}));
if(!w.w)ok('nowk',w.b)&&add('nowk',e({v:w.b,x:w.r}));
ok('xtra',w.wd+w.nb)&&add('xtra',e({v:w.wd+w.nb,x:w.wd,b:w.nb}));
if(loser&&ws===loser&&w.w)ok('lostbb',w.w)&&add('lostbb',e({v:w.w,x:w.r,b:w.b}));
});
inn.ov.forEach(function(o,oi){
if(!o.bw||(!ok('lover',o.d)&& !ok('bigov',o.r)))return;
var base={id:o.bw.id,n:o.bw.n,side:ws,team:tName(ws),vs:tName(bs),o:oi+1};
var a={},c={},q;
for(q in base){a[q]=base[q];c[q]=base[q];}
a.v=o.d;a.x=o.r;c.v=o.r;c.x=o.d;
if(ok('lover',a.v))add('lover',a);
if(ok('bigov',c.v))add('bigov',c);
});
var team={side:bs,team:tName(bs),vs:tName(ws)};
var te=function(o){var x={},q;for(q in team)x[q]=team[q];for(q in o)x[q]=o[q];return x;};
if(inn.lim>=10)ok('ducks',ducks)&&add('ducks',te({v:ducks,x:inn.runs}));
if(ok('extr',inn.ext))add('extr',{side:ws,team:tName(ws),vs:tName(bs),v:inn.ext,x:inn.runs});

if(inn.lim>=10&&inn.fow.length>=9)ok('last',(inn.fow.length>=10?inn.fow[9]:inn.runs)-inn.fow[8])&&add('last',te({v:(inn.fow.length>=10?inn.fow[9]:inn.runs)-inn.fow[8],x:inn.fow.length>=10?1:0}));

if(inn.fow.length>=4){
var best=null;
for(var s=0;s<inn.fow.length;s++){
var from=s?inn.fow[s-1]:0;
for(var t=s;t<inn.fow.length;t++){
var runs=inn.fow[t]-from,n=t-s+1;
if(runs>10)break;
if(!best||n>best.v||(n===best.v&&runs<best.x))best={v:n,x:runs,a:from,z:inn.fow[t],w0:s,w1:t+1};
}
}
if(best&&ok('clps',best.v))add('clps',te(best));
}
if(white&&loser&&bs===loser)ok('hilose',inn.runs)&&add('hilose',te({v:inn.runs,x:inn.wk}));
if(white&&m.byRuns&&m.winner===bs&&j===0)ok('lowwin',inn.runs)&&add('lowwin',te({v:inn.runs,x:inn.wk,all:inn.wk>=inn.lim?1:0}));
});
Object.keys(lostBalls).forEach(function(id){if(ok('lostb',lostBalls[id].v))add('lostb',lostBalls[id]);});
return out;
}
O._scan=scan;


O.scanFm=function(fm){
if(!fm|| !Array.isArray(fm.innings))return[];
var full=fm.format!=='TEST'&& !fm.quick,pid=fm.playerId;
var inns=[],marks=[];
fm.innings.forEach(function(inn,ii){
if(!inn)return;
inns.push(fromState(inn,ii));
marks.push(logMarks(fm.log,ii,full?null:(pid===undefined?null:pid)));
});
var res=fm.result||{},T=fm.teams||{};
return scan({fmt:fm.format,inns:inns,marks:marks,winner:res.winner==='A'||res.winner==='B'?res.winner:null,
byRuns: !!(res.margin&&typeof res.margin.runs==='number'),teams:{A:str(T.A&&(T.A.name||T.A.short)),B:str(T.B&&(T.B.name||T.B.short))}});
};

O.scanQuick=function(st,live){
if(!st|| !Array.isArray(st.batters))return[];
var inn=fromState(st,0);
inn.side='A';
var won=st.status==='won',lost=st.status==='lost';
var bt=st.battingTeam||{},bw=st.bowlingTeam||{};

return scan({fmt:'T20',inns:[inn],marks:[{}],live:live||null,winner:won?'A':lost?'B':null,byRuns:false,
teams:{A:str(bt.name||bt.short),B:str(bw.name||bw.short)}}).filter(function(c){
var g=BY[c.k].g;
return(g==='bat'||g==='team')&&c.e.side==='A'&&c.k!=='lowwin';
});
};





O.scanEngine=function(res,xiA,xiB,nameOf,names,gate){
if(!res|| !Array.isArray(res.inns))return[];
var out=[],T=names||{A:'',B:''},white=res.fmt!=='TEST';
var win=res.winner==='A'||res.winner==='B'?res.winner:null,loser=win==='A'?'B':win==='B'?'A':null;
var byRuns= !!(res.margin&&typeof res.margin.runs==='number'),lost={};
var want=function(k,v){var c=BY[k];return qualifies(c,v)&&(!gate||gate(k,v));};
var add=function(k,e){out.push({k:k,e:e});};
res.inns.forEach(function(x,j){
var bs=x.bs,ws=bs==='A'?'B':'A',bat=bs==='A'?xiA:xiB,bowl=bs==='A'?xiB:xiA,ducks=0;
var who=function(id,o){var e={id:id,n:null,side:bs,team:T[bs]||'',vs:T[ws]||''};for(var q in o)e[q]=o[q];return e;};
var whoB=function(id,o){var e={id:id,n:null,side:ws,team:T[ws]||'',vs:T[bs]||''};for(var q in o)e[q]=o[q];return e;};
var i,r,b,f4,f6,ot,id;
for(i=0;i<bat.length;i++){
if(!x.batted|| !x.batted[i])continue;
id=bat[i];r=x.r[i]|0;b=x.b[i]|0;f4=x.f4?x.f4[i]|0:0;f6=x.f6?x.f6[i]|0:0;ot= !!x.out[i];
if(r===0&&ot){ducks++;if(want('lduck',b))add('lduck',who(id,{v:b}));}
if(r>=50&&b>0){var sr=r1(r*100/b);if(want('slowsr',sr))add('slowsr',who(id,{v:sr,x:r,b:b,no:ot?0:1}));}
if(!f4&& !f6&&want('nobdry',r))add('nobdry',who(id,{v:r,x:b,no:ot?0:1}));
if(r>0&&r===f4*4+f6*6&&want('allb',r))add('allb',who(id,{v:r,x:b,no:ot?0:1}));
if(i===10){if(want('no11',r))add('no11',who(id,{v:r,x:b,no:ot?0:1}));if(want('long11',b))add('long11',who(id,{v:b,x:r}));}
if(loser&&bs===loser){
if(f6&&want('lost6',f6))add('lost6',who(id,{v:f6,x:r}));
var L=lost[id]||(lost[id]={id:id,v:0,x:0,side:bs,team:T[bs]||'',vs:T[ws]||''});
L.v+=b;L.x+=r;
}
var b50=x.b50?x.b50[i]|0:0,b100=x.b100?x.b100[i]|0:0;
if(b50&&want('s50',b50))add('s50',who(id,{v:b50}));
if(b100&&want('s100',b100))add('s100',who(id,{v:b100}));
}
for(i=0;i<bowl.length;i++){
if(!x.wb|| !x.wb[i])continue;
id=bowl[i];b=x.wb[i]|0;r=x.wr[i]|0;var w=x.ww[i]|0;
if(want('exp',r))add('exp',whoB(id,{v:r,x:w,b:b}));
if(w>=5&&want('exp5',r))add('exp5',whoB(id,{v:r,x:w,b:b}));
if(!w&&want('nowk',b))add('nowk',whoB(id,{v:b,x:r}));
if(loser&&ws===loser&&w&&want('lostbb',w))add('lostbb',whoB(id,{v:w,x:r,b:b}));
}
var runs=x.runs|0,wk=x.wk|0;
if(want('ducks',ducks))add('ducks',{side:bs,team:T[bs]||'',vs:T[ws]||'',v:ducks,x:runs});
if(white&&loser&&bs===loser&&want('hilose',runs))add('hilose',{side:bs,team:T[bs]||'',vs:T[ws]||'',v:runs,x:wk});
if(white&&byRuns&&win===bs&&j===0&&want('lowwin',runs))add('lowwin',{side:bs,team:T[bs]||'',vs:T[ws]||'',v:runs,x:wk,all:wk>=10?1:0});
});
Object.keys(lost).forEach(function(id){if(want('lostb',lost[id].v))add('lostb',lost[id]);});
return out;
};



O.valueOf=function(k,e){
var v=num(e&&e.v),x=num(e&&e.x),star=e&&e.no?'*':'';
switch(k){
case's50':case's100':return{value:String(v),unit:pl(v,'BALL')};
case'lduck':return{value:String(v),unit:pl(v,'BALL')+' FOR 0'};
case'slowsr':return{value:String(v),unit:'SR',sub:x+star+' OFF '+num(e.b)+' '+pl(num(e.b),'BALL')};
case'nobdry':case'allb':case'no11':return{value:v+star,unit:pl(v,'RUN'),sub:'OFF '+x+' '+pl(x,'BALL')};
case'long11':return{value:String(v),unit:pl(v,'BALL'),sub:x+' '+pl(x,'RUN')};
case'dots':return{value:String(v),unit:'IN A ROW'};
case'w99':return{value:String(v),unit:pl(v,'BALL')+' ON 99',sub:x>=100?'THEN MADE '+x:'OUT ON 99'};
case'lostb':return{value:String(v),unit:pl(v,'BALL'),sub:x+' '+pl(x,'RUN')};
case'lost6':return{value:String(v),unit:pl(v,'SIX','SIXES'),sub:x+' '+pl(x,'RUN')};
case'exp':return{value:String(v),unit:pl(v,'RUN'),sub:x+'/'+v+' IN '+overs(e.b)+' '+pl(Math.ceil(num(e.b)/6),'OVER')};
case'exp5':return{value:x+'/'+v,unit:'',sub:'IN '+overs(e.b)+' '+pl(Math.ceil(num(e.b)/6),'OVER')};
case'nowk':return{value:overs(v),unit:pl(Math.ceil(v/6),'OVER'),sub:'0/'+x};
case'xtra':return{value:String(v),unit:'EXTRAS',sub:x+' '+pl(x,'WIDE')+', '+num(e.b)+' '+pl(num(e.b),'NO-BALL')};
case'lover':return{value:String(v),unit:'BALLS',sub:x+' '+pl(x,'RUN')+(e.ov?' · OVER '+e.ov:'')};
case'bigov':return{value:String(v),unit:pl(v,'RUN'),sub:x+' '+pl(x,'BALL')+(e.ov?' · OVER '+e.ov:'')};
case'lostbb':return{value:v+'/'+x,unit:'',sub:'IN '+overs(e.b)+' '+pl(Math.ceil(num(e.b)/6),'OVER')};
case'lowwin':return{value:String(v)+(x<10?'/'+x:''),unit:'',sub:e.all?'ALL OUT, AND STILL WON':''};
case'hilose':return{value:String(v)+(x<10?'/'+x:''),unit:''};
case'ducks':return{value:String(v),unit:pl(v,'DUCK'),sub:x+' ALL OUT'};
case'extr':return{value:String(v),unit:'EXTRAS',sub:'IN '+x+' '+pl(x,'RUN')};
case'last':return{value:String(v),unit:pl(v,'RUN'),sub:x?'THE TENTH WICKET':'NINE DOWN, UNBEATEN'};
case'clps':return{value:v+' FOR '+x,unit:'',sub:num(e.a)+'/'+num(e.w0)+' TO '+num(e.z)+'/'+num(e.w1)};
case'gd':case'o99':case'n90':return{value:String(v),unit:v===1?'TIME':'TIMES'};
case'd50':case'd100':return{value:String(v),unit:pl(v,'MATCH','MATCHES'),sub:e.now?'STILL GOING':''};
}
return{value:String(v),unit:''};
};


function blankC(){return{gd:0,o99:0,n90:0,d50:[0,0],d100:[0,0]};}

O.ensure=function(p){
if(!p)return null;
var o=isObj(p.odd)?p.odd:(p.odd={});
o.v=1;
if(typeof o.n!=='number')o.n=0;
if(!isObj(o.b))o.b={};
if(!isObj(o.c))o.c=blankC();
var c=o.c,z=blankC();
Object.keys(z).forEach(function(q){if(Array.isArray(z[q])){if(!Array.isArray(c[q])||c[q].length<2)c[q]=z[q];}else if(typeof c[q]!=='number')c[q]=0;});
return o;
};

function fmtWord(f,l){
var F=f==='TEST'?'TEST':f==='ODI'?'ODI':str(f);
if(l==='international')return f==='T20'?'T20I':F;
if(l==='u19')return'YOUTH '+F;
if(l==='school')return'SCHOOL '+F;
if(l==='club')return'CLUB '+F;
if(l==='A')return'A SIDE '+F;
if(l==='franchise')return'FRANCHISE '+F;
if(f==='TEST')return'FIRST-CLASS';
if(f==='ODI')return'LIST A';
return F;
}
O.fmtWord=fmtWord;


O.afterMatch=function(p,fm,ctx){
if(!p|| !fm|| !isObj(p.stats)|| !Array.isArray(fm.innings))return[];
var n=num(p.stats.matches)|0,o=O.ensure(p);
if(n<1||o.n>=n)return[];
o.n=n;
var pid=p.id,side=null;
['A','B'].forEach(function(s){var t=fm.teams&&fm.teams[s];if(t&&Array.isArray(t.players)&&t.players.some(function(x){return x&&x.id===pid;}))side=s;});
var fx=(ctx&&ctx.fx)||{},f=fm.format,l=fm.level||fx.level||'';
var opp=side&&fm.teams&&fm.teams[side==='A'?'B':'A']?str(fm.teams[side==='A'?'B':'A'].name):'';
var got=[];
O.scanFm(fm).forEach(function(cnd){
var c=BY[cnd.k],e=cnd.e;
if(c.src.indexOf('P')<0)return;
var mine=c.g==='team'?side&&e.side===side:e.id===pid;
if(!mine)return;
var ent={v:e.v,m:n,s:num(p.season,1),f:f,l:l,o:opp};
['x','b','no','a','z','w0','w1','all','o'].forEach(function(q){if(e[q]!==undefined&&q!=='o')ent[q]=e[q];});
if(e.o!==undefined)ent.ov=e.o;
var prev=o.b[cnd.k]||null;
if(O.better(cnd.k,ent,prev)){o.b[cnd.k]=ent;got.push({k:cnd.k,e:ent,prev:prev});}
});

var best= -1,batted=false,C=o.c;
fm.innings.forEach(function(inn){
if(!inn)return;
(inn.batters||[]).forEach(function(b){
if(!b.player||b.player.id!==pid|| !(num(b.balls)>0||b.out))return;
batted=true;
var r=num(b.runs);
if(r>best)best=r;
if(b.out&&r===0&&num(b.balls)===1){C.gd++;got.push({k:'gd',e:{v:C.gd,m:n,s:num(p.season,1),f:f,l:l,o:opp},prev:null,count:true});}
if(b.out&&r===99){C.o99++;got.push({k:'o99',e:{v:C.o99,m:n,s:num(p.season,1),f:f,l:l,o:opp},prev:null,count:true});}
if(b.out&&r>=90&&r<=99)C.n90++;
});
});
if(batted){
[['d50',50],['d100',100]].forEach(function(d){
var a=C[d[0]];
if(best>=d[1])a[0]=0;else{a[0]++;if(a[0]>a[1])a[1]=a[0];}
});
}
got.forEach(function(g){g.text=O.newsText(g.k,g.e,g.prev,g.count);});
return got;
};

O.newsText=function(k,e,prev,count){
var c=BY[k];
if(!c)return'';
var V=O.valueOf(k,e),val=k==='slowsr'?'a strike rate of '+V.value+' ('+str(V.sub).toLowerCase()+')':(V.value+(V.unit?' '+V.unit:'')).toLowerCase();
var lab=c.label.toLowerCase().replace(/^./,function(s){return s.toUpperCase();});
if(count)return'THE ODDBALLS: '+lab+', '+e.v+' in the career now. '+c.line;
var P=prev?O.valueOf(k,prev):null,was=P?' (it was '+(P.value+(P.unit&&k!=='slowsr'?' '+P.unit:'')).toLowerCase()+')':'';
return'THE ODDBALLS: '+lab+' of the career so far, '+val+(e.o?' v '+e.o:'')+was+'. '+c.line;
};

O.shortText=function(g){
var c=g&&BY[g.k];
if(!c)return'';
if(g.count)return c.label.toLowerCase()+', '+num(g.e.v)+' now';
var V=O.valueOf(g.k,g.e);
return c.label.toLowerCase()+', '+(g.k==='slowsr'?'a strike rate of '+V.value:(V.value+(V.unit?' '+V.unit:'')).toLowerCase());
};

O.worthNews=function(got,p){
var pick=null,o=p&&isObj(p.odd)?p.odd:null;

if(o&&typeof o.ln==='number'&&num(o.n)-o.ln<NEWS_GAP)return null;
(got||[]).forEach(function(g){
var c=BY[g.k];
if(!c)return;
var ok=g.count?(g.e.v===3||g.e.v===5||g.e.v%10===0): !!g.prev;
if(ok&& !pick)pick=g;
});
if(pick&&o)o.ln=num(o.n);
return pick;
};
var NEWS_GAP=8;

O.proView=function(p){
var o=p&&isObj(p.odd)?p.odd:null,b=o&&isObj(o.b)?o.b:{},c=o&&isObj(o.c)?o.c:blankC();
return O.GROUPS.map(function(G){
var rows=CAT.filter(function(x){return x.g===G.g&&x.src.indexOf('P')>=0;}).map(function(x){
var e=null;
if(x.g==='career'){
if(x.k==='gd'||x.k==='o99'||x.k==='n90')e=num(c[x.k])?{v:num(c[x.k])}:null;
else{var a=Array.isArray(c[x.k])?c[x.k]:[0,0];e=num(a[1])>=x.q?{v:num(a[1]),now:num(a[0])>0&&num(a[0])===num(a[1])?1:0}:null;}
}else e=b[x.k]||null;
return rowOf(x,e,e&&e.m?[e.s?'S'+e.s:'',fmtWord(e.f,e.l)].filter(Boolean).join(' · '):'',e&&e.o?'v '+str(e.o).toUpperCase():'');
});
return{g:G.g,title:G.title,rows:rows};
});
};
function rowOf(x,e,meta,opp){
if(!e)return{k:x.k,label:x.label,line:x.line,none:true};
var V=O.valueOf(x.k,e);
return{k:x.k,label:x.label,line:x.line,value:V.value,unit:V.unit,sub:V.sub||'',meta:meta||'',opp:opp||'',m:e.m||0,none:false,e:e};
}

O.merge=function(list){
var out={v:1,n:0,b:{},c:blankC()};
(list||[]).forEach(function(it){
var o=it&&isObj(it.odd)?it.odd:null;
if(!o)return;
Object.keys(isObj(o.b)?o.b:{}).forEach(function(k){
var e=o.b[k];
if(!BY[k]|| !isObj(e))return;
if(O.better(k,e,out.b[k])){var x={};for(var q in e)x[q]=e[q];x.who=str(it.name);x.slot=it.slot;out.b[k]=x;}
});
var c=isObj(o.c)?o.c:{};
out.c.gd+=num(c.gd);out.c.o99+=num(c.o99);out.c.n90+=num(c.n90);
['d50','d100'].forEach(function(q){var a=Array.isArray(c[q])?c[q]:[0,0];if(num(a[1])>out.c[q][1])out.c[q]=[num(a[0]),num(a[1])];});
});
return out;
};



O.afterQuick=function(rec,st,live){
if(!rec|| !st)return[];
if(!isObj(rec.odd))rec.odd={};
var got=[],day=new Date(),d=day.getFullYear()*10000+(day.getMonth()+1)*100+day.getDate();
O.scanQuick(st,live).forEach(function(c){
if(c.k==='s50'||c.k==='s100')return;
var e={v:c.e.v,d:d};
['x','b','no','a','z','w0','w1'].forEach(function(q){if(c.e[q]!==undefined)e[q]=c.e[q];});
if(c.e.vs)e.o=c.e.vs;
if(O.better(c.k,e,rec.odd[c.k])){rec.odd[c.k]=e;got.push(c.k);}
});
return got;
};

O.quickSlow=function(rec,T,balls){
var k=T===50?'s50':T===100?'s100':null;
if(!rec|| !k|| !(balls>0))return-1;
if(!isObj(rec.odd))rec.odd={};
var prev=rec.odd[k],e={v:balls};
if(!qualifies(BY[k],balls)|| !O.better(k,e,prev))return-1;
var day=new Date();
e.d=day.getFullYear()*10000+(day.getMonth()+1)*100+day.getDate();
rec.odd[k]=e;
return prev?num(prev.v):0;
};

O.quickView=function(rec){
var b=rec&&isObj(rec.odd)?rec.odd:{};
return O.GROUPS.map(function(G){
return{g:G.g,title:G.title,rows:CAT.filter(function(x){return x.g===G.g&&x.src.indexOf('Q')>=0;}).map(function(x){
var e=b[x.k];
var when=e&&e.d?(function(d){var M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];return(d%100)+' '+M[(Math.floor(d/100)%100)-1]+' '+Math.floor(d/10000);})(e.d):'';
return rowOf(x,isObj(e)?e:null,when,e&&e.o?'v '+str(e.o).toUpperCase():'');
})};
}).filter(function(G){return G.rows.length;});
};



O.worldOffer=function(book,cands,stamp,known){
var got=[];
(cands||[]).forEach(function(c){
var x=BY[c.k];
if(!x||x.src.indexOf('W')<0)return;
var e=c.e,ent={v:e.v};
['x','b','no','a','z','w0','w1','all'].forEach(function(q){if(e[q]!==undefined)ent[q]=e[q];});
if(e.o!==undefined)ent.ov=e.o;

if(x.g!=='team'){ent.id=e.id;if(!(typeof known==='function'&&known(e.id)))ent.n=e.n;}else if(e.team)ent.t=e.team;
if(e.vs)ent.vs=e.vs;
if(stamp)for(var q in stamp)ent[q]=stamp[q];
var list=Array.isArray(book[c.k])?book[c.k]:(book[c.k]=[]);
var r=O.offer(list,c.k,ent,TOP);
if(r>=0)got.push({k:c.k,rank:r,e:ent});
});
return got;
};

O.gateFor=function(book){
return function(k,v){
var L=book&&Array.isArray(book[k])?book[k]:null,c=BY[k];
if(!L||L.length<TOP|| !c)return true;
var last=num(L[L.length-1].v);
return c.dir==='lo'?v<=last:v>=last;
};
};


O.worldView=function(book,name,year){
book=isObj(book)?book:{};
return O.GROUPS.filter(function(G){return G.g!=='career';}).map(function(G){
return{g:G.g,title:G.title,rows:CAT.filter(function(x){return x.g===G.g&&x.src.indexOf('W')>=0;}).map(function(x){
var list=Array.isArray(book[x.k])?book[x.k]:[];
return{k:x.k,label:x.label,line:x.line,list:list.map(function(e,i){
var V=O.valueOf(x.k,e),you= !!e.you;
return{rank:i+1,value:V.value,unit:V.unit,sub:V.sub||'',id:e.id===undefined?null:e.id,
who:x.g==='team'?str(e.t):(typeof name==='function'?name(e.id,e.n):str(e.n))||str(e.n),team:str(e.t),vs:str(e.vs),
year:typeof year==='function'&&e.s?year(e.s):null,you:you};
})};
})};
});
};


var SLOW={
50:['Fifty up, off {balls} balls. That is the slowest one yet.',
'There is the fifty, off {balls} balls. Slower than any before it, and the crowd clap it all the same.',
'Fifty at last, off {balls} balls. It was not pretty, but it is in the book.'],
100:['A hundred, off {balls} balls. The slowest yet, and worth every one of them.',
'The hundred comes up in {balls} balls, the slowest yet. The crowd stayed for all of it.',
'There is the hundred, {balls} balls in the making. A long wait, and a proper innings.']
};


O.slowLine=function(T,balls,prev,rng){
var L=SLOW[T];
if(!L|| !(prev>0)|| !(balls>prev))return null;
var i=(typeof rng==='function'?Math.floor(rng()*L.length):balls)%L.length;
return L[i].replace('{balls}',String(balls));
};
})(typeof window!=='undefined'?window:globalThis);
