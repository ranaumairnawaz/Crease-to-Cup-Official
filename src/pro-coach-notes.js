





































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var VERSION=1;
var TUNE={
every:5,
trend:0.05,
clean:0.15,
minMiss:3,
side:0.62,
weak:{n:6,gap:0.12,miss:3},
report:4
};
var GROUPS=['a','pace','spin','full','good','short'];
var WHAT={pace:'pace',spin:'spin',full:'the full ball',good:'a good length',short:'the short ball'};

var DRILL={spin:'sweep',pace:'yorkers',full:'cover_drive',good:'defence',short:'pull'};
var DRILL_NAME={sweep:'SWEEP THE SPINNER',yorkers:'DIG OUT YORKERS',cover_drive:'THE COVER DRIVE',defence:'THE DEAD BAT',pull:'THE PULL'};




var BANKS={
ctn_first:[
'Five matches. You middled {share} of the balls you played at.',
'I\'ve watched five of your matches now. You middled {share} of what you played at.',
'Five matches in. {Share} of your shots came off the middle.',
'After five matches, {share} of your shots found the middle of the bat.',
'Over five matches you middled {share} of the balls you played at.',
'Your last five matches: {share} of your shots off the middle.',
'Five matches watched. {Share} of your shots were middled.',
'I kept count for five matches. You middled {share} of the balls you played at.'
],
ctn_up:[
'Five matches. You middled {share} of the balls you played at, up from {prev}.',
'Better. {Share} of your shots came off the middle in these five matches. Last time it was {prev}.',
'Five more matches. You middled {share} of your shots, up from {prev}.',
'Up from {prev} to {share}: that\'s how many of your shots found the middle in the last five matches.',
'{Share} of your shots off the middle in five matches. It was {prev}. That\'s progress.',
'The middle of the bat is getting more use: {share} of your shots, up from {prev}.',
'Five matches, {share} of your shots middled. Last time, {prev}. Good.',
'You middled {share} of the balls you played at in these five matches, against {prev} before. Keep it up.'
],
ctn_down:[
'Five matches. You middled {share} of the balls you played at, down from {prev}.',
'Worse this time. {Share} of your shots came off the middle. Last time it was {prev}.',
'Down from {prev} to {share}: that\'s how many of your shots found the middle in the last five matches.',
'{Share} of your shots off the middle in five matches. It was {prev}. That\'s a step back.',
'The middle of the bat had a quiet spell: {share} of your shots, down from {prev}.',
'Five matches, {share} of your shots middled. Last time, {prev}. Not good enough.',
'You middled {share} of the balls you played at in these five matches, against {prev} before. That\'s a dip.',
'Five more matches. {Share} of your shots came off the middle, down from {prev}.'
],
ctn_level:[
'Five matches. You middled {share} of the balls you played at, about the same as last time.',
'{Share} of your shots came off the middle again. Steady, not better.',
'About the same as the last five matches: {share} of your shots off the middle.',
'Five matches, {share} of your shots middled. Little change from last time.',
'You middled {share} of the balls you played at. Last time it was about the same. Steady.',
'The count hasn\'t moved much: {share} of your shots off the middle, like the last five matches.',
'Five more matches, {share} of your shots middled again. Level.',
'{Share} of your shots found the middle, about as before.'
],
ctn_lean:[
'When you miss, you\'re {lean}.',
'Most of the misses were {lean}.',
'The pattern is plain: {lean}.',
'You\'re {lean}, more often than not.',
'The bat is arriving {lean}.',
'Your timing leans one way: {lean}.',
'If there\'s a habit, it\'s this: {lean}.',
'The misses point the same way: {lean}.'
],
ctn_split:[
'The misses go both ways: early one ball, late the next.',
'No pattern to the misses. Some early, some late.',
'You\'re early one ball and late the next. That\'s guessing.',
'The misses are split between early and late.',
'Early, then late, then early. The bat is guessing.',
'Half the misses were early, half were late.',
'There\'s no one fault. You\'re early as often as you\'re late.',
'Early and late in equal measure. At least be consistent.'
],
ctn_clean:[
'Hardly a ball mistimed.',
'Very few misses. Nothing to fix there.',
'The misses were rare enough that I stopped writing them down.',
'Barely a mistimed shot. Don\'t let it go to your head.',
'Not much to say about the misses. There weren\'t many.',
'The timing was clean. I checked twice.',
'Few misses, and no pattern to them.',
'I had a pencil ready for the mistakes. It\'s still sharp.'
],
ctn_weak:[
'Against {what} you\'re {lean}.',
'The trouble is {what}: you\'re {lean} there.',
'{What} is the weak spot. You\'re {lean} against it.',
'Your misses come against {what}. They\'re {lean}.',
'{What} is getting you: {lean}, mostly.',
'Against {what}, the bat comes down {lean}.',
'I watched you against {what}. You\'re {lean}.',
'Look at {what}: you\'re {lean}, ball after ball.'
],
ctn_weakmix:[
'Against {what} the timing goes: early one ball, late the next.',
'{What} is the weak spot. Early, late, never quite on it.',
'The trouble is {what}. You\'re guessing against it.',
'Your misses come against {what}, both early and late.',
'Against {what} you\'re early as often as you\'re late.',
'{What} is getting you, and not in one way.',
'Most of your misses are against {what}, some early, some late.',
'Against {what}, the bat doesn\'t know when to come down.'
],
ctn_try_early:[
'Let it come.',
'Wait for it. The ball will get there.',
'Try waiting a fraction longer.',
'Watch it all the way onto the bat.',
'Give it a moment longer before you swing.',
'Play it later, under your eyes.',
'Let the ball do the travelling.',
'Don\'t go looking for it. Let it arrive.'
],
ctn_try_late:[
'Pick it up earlier, out of the hand.',
'Start the swing a fraction sooner.',
'Watch the bowler\'s hand, not the run-up.',
'Have the bat up before the ball is let go.',
'Move your feet earlier.',
'Decide early, then go.',
'The ball isn\'t waiting for you. Go to meet it.',
'Trust your first read and go.'
],
ctn_try_mixed:[
'Pick one thing: watch the ball out of the hand.',
'Keep your head still and watch the ball.',
'Slow down. Watch the ball, not the field.',
'Same routine every ball. The timing follows.',
'Watch the seam, not the bowler.',
'Stop guessing. Watch it, then play it.',
'Breathe before each ball. It helps more than it sounds.',
'Head still, eyes on the ball, then swing.'
],
ctn_try_clean:[
'Keep doing that.',
'Change nothing.',
'Carry on.',
'Same again, please.',
'Whatever you had for breakfast, have it again.',
'Keep it simple, like that.',
'Don\'t fix what isn\'t broken.',
'More of the same.'
],
ctn_nets:[
'The nets are open: {drill}.',
'Do a session in the nets: {drill}.',
'There\'s a drill for it in the nets: {drill}.',
'Book the nets for {drill}.',
'{drill} in the nets. Twelve balls. Go.',
'The nets have a drill for exactly this: {drill}.',
'Before the next match, try {drill} in the nets.',
'Go to the nets and do {drill}. I\'ll be watching.'
]
};
var TITLE='THE COACH\'S NOTES';


function isObj(x){return!!x&&typeof x==='object'&& !Array.isArray(x);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function PD(){return TC.ProData||null;}
function hash(s){var U=TC.Util;if(U&&U.hashString)return U.hashString(String(s))>>>0;var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;}
function cap(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1);}
function fill(t,v){return String(t).replace(/\{(\w+)\}/g,function(m,k){return v[k]!==undefined&&v[k]!==null?String(v[k]):m;});}
function zeros(){return[0,0,0,0,0,0];}
function tally(){var T={};GROUPS.forEach(function(g){T[g]=zeros();});return T;}

function fixTally(T){
if(!isObj(T))T={};
GROUPS.forEach(function(g){
var a=Array.isArray(T[g])?T[g]:[];
for(var i=0;i<6;i++)a[i]=Math.max(0,num(a[i],0));
a.length=6;
T[g]=a;
});
return T;
}
function addTally(into,from){
GROUPS.forEach(function(g){for(var i=0;i<6;i++)into[g][i]+=num(from[g]&&from[g][i],0);});
return into;
}


function shareWords(x){
x=num(x,0);
if(x>=0.92)return'nearly all';
if(x>=0.8)return'about four in five';
if(x>=0.71)return'about three in four';
if(x>=0.6)return'about two in three';
if(x>0.52)return'more than half';
if(x>=0.45)return'about half';
if(x>=0.37)return'a bit under half';
if(x>=0.28)return'about a third';
if(x>=0.22)return'about one in four';
if(x>=0.15)return'about one in five';
if(x>=0.06)return'about one in ten';
return'hardly any';
}

function tenWords(x){return Math.max(0,Math.min(10,Math.round(num(x,0)*10)))+' OUT OF 10';}


function band(avg){avg=num(avg,1);return avg<0.67?'a touch':avg<1.34?'':'way too';}
function bandOf(grade){return grade==='ok'?0:grade==='miss'?2:1;}
function leanWords(side,avg){var b=band(avg);return(b?b+' ':'')+side;}


function readGroup(a){
a=a||zeros();
var n=a[0],mid=a[1],e=a[2],l=a[3],miss=e+l,side=null,avg=1;
if(miss>=2){
if(e/miss>=TUNE.side){side='early';avg=a[4]/Math.max(1,e);}
else if(l/miss>=TUNE.side){side='late';avg=a[5]/Math.max(1,l);}
else side='mixed';
}
return{n:n,mid:mid,share:n?mid/n:0,miss:miss,side:side,lean:side==='early'||side==='late'?leanWords(side,avg):null};
}

function read(T){
T=fixTally(T);
var all=readGroup(T.a),clean=all.miss<TUNE.minMiss||all.miss/Math.max(1,all.n)<TUNE.clean,weak=null;
if(!clean){
['spin','pace','short','full','good'].forEach(function(g){
var r=readGroup(T[g]);
if(r.n<TUNE.weak.n||r.miss<TUNE.weak.miss||r.share>all.share-TUNE.weak.gap)return;
if(!weak||r.share<weak.share-1e-9||(Math.abs(r.share-weak.share)<1e-9&&r.n>weak.n)){weak=r;weak.id=g;}
});
}
return{all:all,clean:clean,weak:weak};
}


function fullMatch(){try{return TC.Game&&typeof TC.Game.fullMatch==='function'?TC.Game.fullMatch():null;}catch(e){return null;}}
function lenGroup(len){return len==='yorker'||len==='full'?'full':len==='short'||len==='bouncer'?'short':len==='good'?'good':null;}

function onBall(ev,fmIn){
if(!ev||ev.bot||ev.full!=='pro'|| !ev.batting)return false;
var lg=ev.log,sx=ev.stat||{};
if(!lg|| !lg.pressed||lg.bot)return false;
var fm=fmIn||fullMatch();
if(!fm||fm.playerId===null||fm.playerId===undefined||sx.batterId!==fm.playerId)return false;
var T=fm.ctn=fixTally(isObj(fm.ctn)?fm.ctn:tally());
var g=lg.grade,groups=['a',lg.bowler==='spin'?'spin':lg.bowler?'pace':null,lenGroup(lg.length)];
var mid=g==='perfect'||g==='good',early= !mid&&num(lg.deltaMs,0)<0,b=bandOf(g);
groups.forEach(function(k){
if(!k)return;
var a=T[k];
a[0]++;
if(mid)a[1]++;
else if(early){a[2]++;a[4]+=b;}
else{a[3]++;a[5]+=b;}
});
return true;
}


function ensure(p){
if(!p||typeof p!=='object')return null;
var C=p.ctn;
if(!isObj(C)||C.v!==VERSION)C=p.ctn={v:VERSION,c:0,B:tally(),last:null,k:0};
C.c=Math.max(0,Math.floor(num(C.c,0)));
C.k=Math.max(0,Math.floor(num(C.k,0)));
C.B=fixTally(C.B);
if(!(Array.isArray(C.last)&&C.last.length===2&&num(C.last[0],0)>0))C.last=null;
return C;
}


function line(p,key,seed){
var list=BANKS[key]||[],P=PD();
if(!list.length)return'';
if(P&&typeof P.freshLine==='function'){try{return P.freshLine(p,key,list,seed,{gap:1,plain:null})||list[seed%list.length];}catch(e){}}
return list[seed%list.length];
}
function drillName(id){
var N=TC.Nets,d=N&&typeof N.drill==='function'?N.drill(id):null;
return d&&d.name?String(d.name):DRILL_NAME[id]||String(id).toUpperCase();
}

function note(p,T,last){
var R=read(T),all=R.all,k=p&&p.ctn?num(p.ctn.k,0):0,base=(p&&p.id?p.id:'p')+':ctn:'+k+':';
var s=function(key){return line(p,key,hash(base+key));};
var share=shareWords(all.share),prevShare=last?last[1]/Math.max(1,last[0]):null,prev=prevShare===null?null:shareWords(prevShare);
var tc=prevShare===null?'first':prev===share||Math.abs(all.share-prevShare)<TUNE.trend?'level':all.share>prevShare?'up':'down';
var v={share:share,Share:cap(share),prev:prev};
var parts=[fill(s('ctn_'+tc),v)],side=null,nets=null;
if(R.clean){parts.push(s('ctn_clean'));side='clean';}
else if(R.weak){
var W=R.weak,wv={what:WHAT[W.id],What:cap(WHAT[W.id]),lean:W.lean};
if(W.lean){parts.push(fill(s('ctn_weak'),wv));side=W.side;}
else{parts.push(fill(s('ctn_weakmix'),wv));side=all.side==='early'||all.side==='late'?all.side:'mixed';}
nets=DRILL[W.id]||null;
}else if(all.side==='early'||all.side==='late'){parts.push(fill(s('ctn_lean'),{lean:all.lean}));side=all.side;}
else{parts.push(s('ctn_split'));side='mixed';}
parts.push(s('ctn_try_'+side));
if(nets)parts.push(fill(s('ctn_nets'),{drill:drillName(nets)}));
return{text:parts.join(' '),trend:tc,side:side,weak:R.weak?R.weak.id:null,nets:nets,lean:R.weak&&R.weak.lean?R.weak.lean:all.lean,share:all.share};
}

function matchLine(T){
T=fixTally(T);
var all=readGroup(T.a);
if(all.n<TUNE.report)return null;
var tend=all.side==='early'||all.side==='late'?all.lean.toUpperCase():all.side==='mixed'?'EARLY AND LATE':'IN TIME';
return{text:'MIDDLED '+tenWords(all.share)+' · '+tend,mid:all.mid,n:all.n,lean:tend};
}
function addNote(p,text,nets){
var P=TC.Pro,n=P&&typeof P.addNews==='function'?P.addNews(p,'note',text,'coach'):null;
if(!n&&p&&Array.isArray(p.news)){
n={id:'n'+(p.seq=num(p.seq,0)+1),season:p.season,match:p.stats?p.stats.matches:0,kind:'note',tag:'coach',text:text,read:false};
p.news.unshift(n);
}
if(n){n.title=TITLE;if(nets)n.nets=nets;}
return n;
}




function afterMatch(p,fm,ctx){
ctx=ctx||{};
if(!p||typeof p!=='object'||ctx.simulated|| !fm|| !isObj(fm.ctn))return null;
var T=fixTally(fm.ctn);
if(T.a[0]<1)return null;
var C=ensure(p),out=matchLine(T)||{text:null,mid:T.a[1],n:T.a[0],lean:null};
addTally(C.B,T);
C.c++;
out.note=null;
if(C.c>=TUNE.every){
var N=note(p,C.B,C.last),n=addNote(p,N.text,N.nets);
out.note=n?{id:n.id,text:N.text,nets:N.nets||null,trend:N.trend,side:N.side,weak:N.weak}:null;
C.last=[C.B.a[0],C.B.a[1]];
C.B=tally();
C.c=0;
C.k++;
}
return out;
}



var CATCH={drops:2,drill:'catches',
line:'Two catches dropped so far. CATCH PRACTICE in the nets has ten for you, from a sitter to one on the rope.'};


function catchNote(p,report){
var C=ensure(p);
if(!C||C.cp)return null;
var d=Math.max(0,Math.floor(num(report&&report.dropsPlayed,0)));
if(!d)return null;
C.dp=Math.max(0,Math.floor(num(C.dp,0)))+d;
if(C.dp<CATCH.drops)return null;
C.cp=1;
var n=addNote(p,CATCH.line,CATCH.drill);
return n?{id:n.id,text:CATCH.line,nets:CATCH.drill}:null;
}


function _force(p,kind){
if(!p)return null;
var C=ensure(p),T=tally(),put=function(g,a){for(var i=0;i<6;i++)T[g][i]+=a[i];};
kind=kind||'early-spin';
if(kind==='early-spin'){put('a',[60,34,18,8,22,8]);put('spin',[20,6,13,1,15,1]);put('pace',[40,28,5,7,7,7]);put('good',[30,17,9,4,11,4]);}
else if(kind==='late'){put('a',[50,22,6,22,6,9]);put('pace',[36,16,4,16,4,6]);put('spin',[14,6,2,6,2,3]);}
else if(kind==='short'){put('a',[50,30,6,14,6,20]);put('short',[12,3,1,8,1,14]);put('pace',[40,24,5,11,5,15]);}
else if(kind==='split'){put('a',[50,25,12,13,12,13]);}
else{put('a',[50,46,2,2,2,2]);}
if(!C.last)C.last=[55,18];
var N=note(p,T,C.last),n=addNote(p,N.text,N.nets);
C.last=[T.a[0],T.a[1]];C.k++;
return n;
}

var CN=TC.ProCoachNotes={
VERSION:VERSION,TUNE:TUNE,BANKS:BANKS,WHAT:WHAT,DRILL:DRILL,TITLE:TITLE,
onBall:onBall,afterMatch:afterMatch,matchLine:matchLine,read:read,note:note,ensure:ensure,
shareWords:shareWords,tenWords:tenWords,band:band,tally:tally,_force:_force,
catchNote:catchNote,CATCH:CATCH
};


if(TC.Game&&typeof TC.Game.on==='function')TC.Game.on('ball_live',function(ev){try{CN.onBall(ev);}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
