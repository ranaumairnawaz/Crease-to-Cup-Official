
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var VERSION=1;
var LIM={log:1200,grounds:300,hist:8};
var SCORER={name:'Norman Tally',short:'NORMAN',title:'THE SCORER'};
var FMTS=['T10','T20','ODI','TEST'];
var LVLS=['school','club','u19','domestic','A','franchise','international'];
var SENIOR={domestic:1,A:1,franchise:1,international:1};


function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function arr(v){return Array.isArray(v)?v:[];}
function r1(v){return Math.round(v*10)/10;}
function r2(v){return Math.round(v*100)/100;}
function upper(s){return str(s).toUpperCase();}
function n2(v){v=Math.round(num(v,0));return(v<0?'-':'')+String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function pl(n,one,many){return n2(n)+' '+(n===1?one:(many||one+'s'));}
function cap1(s){s=str(s);return s.charAt(0).toUpperCase()+s.slice(1);}
function hash(s){s=str(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h*16777619)>>>0;}return h;}
function Pro(){return TC.Pro||null;}
function call(mod,fn,args,d){var M=TC[mod];try{return M&&typeof M[fn]==='function'?M[fn].apply(M,args||[]):d;}catch(e){return d;}}
function avgOf(runs,outs){return outs>0?r2(runs/outs):null;}
function d2(v){return v===null||v===undefined?'\u2014':(Math.round(v*100)/100).toFixed(2);}
function d1(v){return v===null||v===undefined?'\u2014':(Math.round(v*10)/10).toFixed(1);}
function own(t){return TC.Pron&&typeof TC.Pron.fill==='function'&&typeof t==='string'?TC.Pron.fill(t,null,{}):t;}
function money(v){var R=Pro();return R&&typeof R.money==='function'?R.money(Math.round(num(v,0))):'T$'+n2(v);}
function words(n){var W=['no','one','two','three','four','five','six','seven','eight','nine','ten'];return n>=0&&n<=10&&n===Math.floor(n)?W[n]:n2(n);}
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}

var FMT_LABEL={T10:'T10',T20:'T20',ODI:'one-day',TEST:'long-format'};
var FMT_PLURAL={T10:'T10s',T20:'T20s',ODI:'one-dayers',TEST:'long-format matches'};
var LVL_LABEL={school:'school',club:'club',u19:'Under-19',domestic:'provincial',A:'A-side',franchise:'franchise',international:'international'};
function fmtWord(f,l){
if(f==='TEST')return l==='international'?'Test':l==='domestic'?'first-class':l==='u19'?'youth Test':'long-format';
if(f==='ODI')return l==='international'?'ODI':'one-day';
if(f==='T20')return l==='international'?'T20I':'T20';
return FMT_LABEL[f]||str(f);
}
function fmtPlural(f,l){
var w=fmtWord(f,l);
return w==='Test'?'Tests':w==='ODI'?'ODIs':w==='T20I'?'T20Is':w==='T20'?'T20s':w==='T10'?'T10s':w==='youth Test'?'youth Tests':w+' matches';
}
function yearOf(p,s){var y=num(p&&p.y0,0);return y>1900?y-1+s:null;}


function seasonText(p,s){var y=yearOf(p,s);return'season '+s+(y?'\u2002('+y+')':'');}
function seasonOfYear(p,y){var y0=num(p&&p.y0,0);return y0>1900?y-y0+1:null;}


function ensure(p,n){
if(!p||typeof p!=='object')return null;
var A=p.ask;
if(!isObj(A)||A.v!==VERSION){
var played=num(p.stats&&p.stats.matches,0)|0;
A=p.ask={v:VERSION,n0:typeof n==='number'&&n>0?n:played+1,s0:num(p.season,1)|0,g:[],log:[]};
}
if(!Array.isArray(A.g))A.g=[];
if(!Array.isArray(A.log))A.log=[];
A.log=A.log.filter(function(r){return Array.isArray(r)&&num(r[0],0)>0;});
A.n0=Math.max(1,num(A.n0,1)|0);A.s0=Math.max(1,num(A.s0,1)|0);
return A;
}
var HOW_CODE={caught:'c',caught_behind:'k',bowled:'b',lbw:'l',run_out:'r',stumped:'s',hit_wicket:'w',played_on:'b','not out':'n'};
var CODE_HOW={c:'caught',k:'caught behind',b:'bowled',l:'lbw',r:'run out',s:'stumped',w:'hit wicket',o:'out',n:'not out'};
var HOW_KEY={caught:'c',caught_behind:'k',bowled:'b',played_on:'b',lbw:'l',run_out:'r',stumped:'s',hit_wicket:'w'};
function playedWeek(p,key){
var pl0=p&&p.cur&&Array.isArray(p.cur.played)?p.cur.played:[];
for(var i=pl0.length-1;i>=0;i--)if(pl0[i]&&pl0[i].key===key)return typeof pl0[i].wk==='number'?pl0[i].wk:0;
return 0;
}

function afterMatch(p,fm,ctx){
if(!p|| !fm|| !isObj(p.stats))return null;
ctx=ctx||{};
var n=num(p.stats.matches,0)|0;
if(n<1)return null;
var A=ensure(p,n);
if(A.log.length&&A.log[A.log.length-1][0]>=n)return null;
var fx=ctx.fx||{},R=Pro(),g='';

try{g=R&&typeof R.venueOf==='function'&&fx.key?str(R.venueOf(p,fx)):'';}catch(e){g='';}
if(!g){try{g=TC.ProCare&&typeof TC.ProCare.groundOf==='function'?str(TC.ProCare.groundOf(fm,p,null)):str(fm.venueName);}catch(e1){g='';}}
if(g==='the ground')g='';
var gi= -1;
if(g){gi=A.g.indexOf(g);if(gi<0&&A.g.length<LIM.grounds){A.g.push(g);gi=A.g.length-1;}}
var ext=null;
try{ext=R&&typeof R.extract==='function'?R.extract(fm,p):null;}catch(e2){ext=null;}
var bats=ext&&Array.isArray(ext.bats)?ext.bats:[];
var h=bats.map(function(b){return b.notOut?'n':HOW_CODE[str(b.how)]||'o';}).join('');
var row=[n,gi,h,playedWeek(p,fx.key)|0];
bats.forEach(function(b){row.push(num(b.balls,0)|0);});
A.log.push(row);
if(A.log.length>LIM.log)A.log.splice(0,A.log.length-LIM.log);
return row;
}


function parseBat(t){
t=str(t);
var m= /^(.*?)\s*\((\d+)\)\s*$/.exec(t),body=m?m[1]:t,balls=m?Number(m[2]):null,out=[];
body.split('&').forEach(function(x){var q= /(\d+)(\*?)/.exec(x);if(q)out.push({r:Number(q[1]),no:q[2]==='*',b:null,how:q[2]==='*'?'n':null});});
if(out.length===1&&balls!==null)out[0].b=balls;
return{inns:out,balls:balls};
}
function parseBowl(t){
t=str(t);
var m= /^(.*?)\s*\(([\d.]+)\)\s*$/.exec(t),body=m?m[1]:t,balls=null,out=[];
if(m){var ov=m[2].split('.');balls=Number(ov[0])*6+(ov[1]?Number(ov[1]):0);}
body.split('&').forEach(function(x){var q= /(\d+)\s*\/\s*(\d+)/.exec(x);if(q)out.push({w:Number(q[1]),r:Number(q[2])});});
return{sp:out,balls:balls};
}
function lvlOfRow(row){var l=str(row.l);if(/shield/i.test(str(row.c))&&(l==='club'|| !l))return'school';return l||null;}
function fromBook(row,s){
var M={n:num(row.m,0)|0,s:s,f:row.f||null,l:lvlOfRow(row),c:str(row.c),st:str(row.st),o:str(row.o),g:null,
res:str(row.r)||null,inns:[],sp:[],bb:null,wb:null,ct:num(row.ct,0)|0,st2:0,ro:0,pm: !!row.pm,
nb:arr(row.nb),ps:arr(row.ps),wk:0,src:'book'};
if(row.bt){var b=parseBat(row.bt);M.inns=b.inns;M.bb=b.balls;}
if(row.bw){var w=parseBowl(row.bw);M.sp=w.sp;M.wb=w.balls;}
return M;
}
function fromLog(e){
var bt=isObj(e.bat)?e.bat:null,bw=isObj(e.bowl)?e.bowl:null;
var M={n:num(e.n,0)|0,s:num(e.season,1)|0,f:str(e.format)||null,l:str(e.level)||null,c:str(e.comp),st:str(e.stage),o:str(e.opp),g:null,
res:e.won?'W':e.drawn?'D':e.tied?'T':'L',inns:[],sp:[],bb:null,wb:null,ct:num(e.catches,0)|0,st2:num(e.st,0)|0,
ro:num(e.ro,0)|0,dr:num(e.drops,0)|0,pm: !!e.potm,nb:[],ps:[],wk:0,team:str(e.team),src:'log',six:bt?num(bt.sixes,0)|0:0,four:bt?num(bt.fours,0)|0:0};
if(bt){
if(Array.isArray(bt.inns)&&bt.inns.length)M.inns=bt.inns.map(function(x){return{r:num(x[0],0)|0,b:num(x[1],0)|0,no: !!x[2],how:x[2]?'n':null};});
else M.inns=[{r:num(bt.runs,0)|0,b:num(bt.balls,0)|0,no: !!bt.notOut,how:bt.notOut?'n':HOW_KEY[str(bt.how)]||'o'}];
M.bb=num(bt.balls,0)|0;
}
if(bw&&(num(bw.balls,0)>0||num(bw.runs,0)>0)){M.sp=[{w:num(bw.wkts,0)|0,r:num(bw.runs,0)|0}];M.wb=num(bw.balls,0)|0;}
return M;
}
var CACHE={key:null,val:null};

function matches(p){
var S=p&&isObj(p.stats)?p.stats:null,B=p&&isObj(p.book)?p.book:null,A=p&&isObj(p.ask)?p.ask:null;
var total=S?num(S.matches,0)|0:0,known=0;
var seasons=[];
if(B)for(var s=Math.max(1,num(B.fromSeason,1)|0);s<=num(p.season,1);s++)seasons.push(s);
var chunks=seasons.map(function(s2){
var c=B&&isObj(B.cur)&&B.cur.s===s2?B.cur:call('ProBook','chunkOf',[p,s2],null);
return c?arr(c.rows).length: -1;
});
var key=(p&&p.id)+':'+total+':'+chunks.join(',')+':'+(A?A.log.length:0);
if(CACHE.key===key&&CACHE.p===p)return CACHE.val;
var map={},missing=[];
seasons.forEach(function(s2,i){
if(chunks[i]<0){missing.push(s2);return;}
var c=B&&isObj(B.cur)&&B.cur.s===s2?B.cur:call('ProBook','chunkOf',[p,s2],null);
arr(c&&c.rows).forEach(function(row){if(isObj(row)&&num(row.m,0)>0)map[row.m]=fromBook(row,s2);});
});
arr(S&&S.log).forEach(function(e){
if(!isObj(e)|| !(num(e.n,0)>0))return;
var M=fromLog(e),old=map[M.n];

if(old){M.nb=old.nb;M.ps=old.ps;if(!M.c||M.c===str(e.comp))M.c=old.c||M.c;if(old.res==='N'||old.res==='T')M.res=old.res;if(old.sp.length>1)M.sp=old.sp;}
map[M.n]=M;
});
var gs=A?arr(A.g):[];
arr(A&&A.log).forEach(function(r){
var M=map[r[0]];
if(!M)return;
if(r[1]>=0&&gs[r[1]])M.g=gs[r[1]];
var hs=str(r[2]);
M.inns.forEach(function(x,i){if(hs.charAt(i))x.how=hs.charAt(i);if(typeof r[4+i]==='number')x.b=r[4+i];});
M.wk=num(r[3],0)|0;
M.rich=1;
});
var list=Object.keys(map).map(function(k){return map[k];}).sort(function(a,b){return a.n-b.n;});
known=list.length;
var from=list.length?list[0].n:total+1;
var val={list:list,from:from,fromSeason:list.length?list[0].s:num(p&&p.season,1),full:from<=1&&known>=total,known:known,total:total,missing:missing,
askFrom:A?A.n0:null,askSeason:A?A.s0:null};
CACHE={key:key,p:p,val:val};
return val;
}


var CONTRACT={millie:'alfie',millies:'alfies',
whats:'what is',whos:'who is',wheres:'where is',whens:'when is',hows:'how is',im:'i am',ive:'i have',
didnt:'did not',dont:'do not',doesnt:'does not',havent:'have not',hasnt:'has not',cant:'can not',cannot:'can not',wont:'will not',
isnt:'is not',wasnt:'was not',arent:'are not',youre:'you are',ur:'your',u:'you',r:'are',wat:'what',wot:'what',wen:'when',
hw:'how',gimme:'give me',whn:'when',hve:'have',iv:'i have',lst:'last',howmany:'how many',hundy:'hundred',tonne:'ton',tonnes:'tons',
centurys:'centuries',fiftys:'fifties',wickits:'wickets',wikets:'wickets',wkts:'wickets',wkt:'wicket',avg:'average',ave:'average',
yr:'year',yrs:'years',szn:'season',ssn:'season',mtch:'match',gme:'game',ctch:'catch',pls:'',plz:'',please:'',mate:'',bro:'',bru:'',
boet:'',lol:'',hey:'hello',hi:'hello',howzit:'hello',yo:'hello',thx:'thanks',ty:'thanks',ta:'thanks',cheers:'thanks',mr:'',sir:'',norman:'',scorer:'scorer',
'1st':'first','2nd':'second','3rd':'third','150s':'150','200s':'200','300s':'300',motms:'potm',potms:'potm',moms:'potm',xi:'eleven',t20s:'t20',t20is:'t20i',odis:'odi',t10s:'t10',tests:'test','100s':'100','50s':'50','6s':'sixes','4s':'fours'};
var NUMW={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,
fifteen:15,twenty:20,thirty:30,forty:40,sixty:60,seventy:70,eighty:80,ninety:90};

var PHRASES=[

['league money|league pay|league earnings|money from leagues|money from the leagues|earned from leagues|earned from the leagues|earn from leagues|earn from the leagues|made from leagues|made from the leagues|earned in leagues|earned in the leagues|paid by leagues|paid by the leagues','lgmoney'],
['won a league|won any league|won any leagues|win a league|league title|league titles|league trophy|league trophies|league champion|league champions|league winner|league winners|league final|league finals','lgtitle'],
['went for at|go for at|sold for|base price|draft pick|which pick|what pick|drafted|the draft|a draft|draft|the auction|an auction|auction|auctions|auctioned|unsold|undrafted','lgnight'],
['franchise leagues|the leagues|leagues|league season|league seasons|league career|my league','lgq'],
['half a century|half century|half centuries|half centurys|half ton|half tons','fifty'],
['double century|double centuries|double hundred|double hundreds|double ton|double tons','h200'],
['triple century|triple hundred|triple ton','h300'],
['quadruple century|quadruple centuries|quadruple hundred|quadruple hundreds|quadruple ton','h400'],
['(5|five) (wicket|wickets) (haul|hauls|innings)|(5|five) (fer|fers|for|fors|fa|wkt haul)|fivefer|fivefers|fifer|fifers|five wickets|5 wickets|5wi|5w|5 for','fivefor'],
['(3|three) (wicket|wickets) (haul|hauls)|(3|three) (fer|fers|for|fors|fa)|three wickets|3 wickets|3w','threefor'],
['(4|four) (wicket|wickets) (haul|hauls)|(4|four) (fer|fers|for|fors|fa)|four wickets|4 wickets','fourfor'],
['(10|ten) (wicket|wickets) (in a match|match|matches|haul|hauls)|ten wickets|10 wickets|10 for|ten for|10w','tenfor'],
['hat trick|hat tricks|hattricks|hat-trick','hattrick'],
['strike rate|strike rates|scoring rate|strikerate|how fast do i score|how quickly do i score','strikerate'],
['run rate|runs per over|runs an over|runs a over|economy rate|go for an over|go for per over|an over|per over','economy'],
['in a row|on the trot|back to back|one after another|consecutive|consecutively|straight games|straight matches|straight innings|on the bounce|in succession|run of|runs of|string of|sequence of','inarow'],
['how far|how close|how near|how long until|how many more|how much more|how many till|how many until|away from|short of','howfar'],
['how many|how much|number of|total number|amount of','howmany'],
['how long since|how long ago|since my last|since i last|since the last|without a|without any|drought|gone without|going without|been without','since'],
['how long have i|how long ive','howlong'],
['how old','howold'],
['first team|first eleven|1st team|1st eleven|first 11|1st 11|top team|national team|national side|national squad|the side|the team sheet|starting eleven|the eleven|playing eleven|test side|test team|odi side|odi team|t20 side|t20 team','firstteam'],
['get picked|get selected|be picked|be selected|get chosen|get a game|get in the side|get into the side|get in the team|get into the team|make the team|make the side|break into|get into|get in to|make it into|get a place in|get a spot in|get a call up|get called up|get a callup|call up|callup|called up|get capped|earn a cap|get a cap|win a cap|next level|step up|move up|get promoted|promotion|go up a level|national call up','picked'],
['ahead of me|in front of me|above me|man to beat|the man to beat|who to beat|who do i need to beat|who must i beat|who i need to beat|competition for my place|competing with|keeping me out|blocking me|selectors order|pecking order|the queue|in the queue','ahead'],
['player of the match|man of the match|players of the match|men of the match|motm|mom|potm','potm'],
['player of the tournament|player of the series|man of the series','pots'],
['one day international|one day|one dayer|one dayers|50 over|50 overs|fifty over|list a|50ov','odi'],
['first class|red ball|four day|4 day|five day|5 day|multi day|test match|test matches|test cricket|long format','test'],
['twenty20|twenty 20|t 20|t20 international|t20 internationals','t20'],
['t 10|ten10|ten over','t10'],
['under 19|under19|u 19|u19s|youth team|youth side|youth cricket|juniors|junior','u19'],
['a side|a team|the a side|a squad|a tour|emerging','aside'],
['this season|this year|current season|so far this season|this summer','thisseason'],
['last season|last year|previous season|last summer|the season before','lastseason'],
['been run out|got run out|get run out|times run out|times i was run out|am i run out','outrunout'],
['been stumped|got stumped|get stumped|times stumped|times i was stumped|am i stumped','outstumped'],
['who have i dismissed|who have i got out|who did i dismiss|who have i bowled out|who do i dismiss|who do i get out|who have i taken|whose wicket','bunny'],
['catches have i dropped|catches did i drop|catches i have dropped|have i dropped|did i drop','dropct'],
['paid a season|paid per season|paid a year|paid per year|get paid a season|earn a season|earn per season','salary'],
['teams have i played for|sides have i played for|clubs have i played for|have i played for|did i play for','myteam'],
['run out|run outs|runouts|ran out','runout'],
['caught behind','caughtbehind'],
['nervous nineties|the nineties|in the 90s|in the nineties|90s','nineties'],
['not out|not outs|notouts|unbeaten','notout'],
['double figures','dblfig'],
['bat deal|bat sponsor|bat sponsorship|bat contract|sponsorship|sponsor|sponsors|endorsement|endorsements','batdeal'],
['skill points|skill point|points to spend','skillpts'],
['been bowled|got bowled|get bowled|gets me bowled|bowled out|clean bowled|bowled me','outbowled'],
['been caught|got caught|get caught|caught out','outcaught'],
['get out|got out|gets me out|got me out|get me out|getting out|dismissed me|dismisses me|dismissed|out the most|been out|my dismissals|how am i out','getout'],
['dropped catch|dropped catches|drop catches|drop a catch|dropped a catch|catches dropped|catches i dropped|put down|grassed','dropct'],
['what can i ask|what can you|what do you know|what questions|help me|how does this work|what should i ask|example questions|give me ideas','helpme'],
['who are you|whats your name|what is your name|who is this|tell me about yourself|about you','whoareyou'],
['tell me a joke|say something funny|make me laugh|a joke','joke'],
['personal best|career best|my best ever|pb','best'],
['how am i doing|how is my career|how is it going|hows it going|career summary|my career|sum up|summary of my career|tell me about my career|overview|how good am i','careerq'],
['who do i play for|what team do i play for|which team am i|my team|my club|my clubs|which club|what club|teams i have played for|sides i have played for|clubs i have played for','myteam'],
['next match|next game|next fixture|who do we play|who are we playing|who am i playing|play next|playing next|upcoming|coming up|whats next','nextmatch'],
['partnership|partnerships|stands|batting partner|batting partners|best partner|my partner|partners|stand','stand'],
['where do i bat|batting position|batting order|what number do i bat|number am i batting|where am i batting|batting at|bat at|batting slot|open the batting|opening','batpos'],
['bat best with|bat well with|bat with|batting with|best with the bat alongside','stand'],
['top score|top scores','highest score'],
['personal best|career best|pb','best'],
['all time|ever|of all time|in my career|in my whole career|career','career'],
['how many times|how often','howmany times'],
['best way|what should i do|what do i need|what must i do|what do i have to do|what have i got to do|how do i|how can i|how should i|what will it take|what does it take|tips|advice|any tips|chance of|chances of|will i','needq'],
['world record|world records|record holder|hold a record|hold any record|hold any records|records i hold|records do i hold|my records|any records','recordsq'],
['how did i do|how did my|how was my|how did the','howdid'],
['best season|best year|my best seasons|greatest season','bestseason'],
['worst season|worst year','worstseason']
];
var PHRASE_RX=PHRASES.map(function(x){return[new RegExp('(^| )(?:'+x[0]+')(?= |$)','g'),x[1]];});
var PHRASE_OUT={};
PHRASES.forEach(function(x){x[1].split(' ').forEach(function(w){PHRASE_OUT[w]=1;});});


var CONCEPTS={
last:'last latest recent recently previous lately most-recent',
first:'first maiden earliest',
best:'best highest biggest top greatest max maximum',
worst:'worst lowest poorest smallest weakest',
most:'most',
least:'least fewest',
count:'howmany count total tally times often',
streak:'inarow streak streaks row straight successive running',
since:'since without drought',
avg:'average averages averaging',
sr:'strikerate sr',
econ:'economy econ rpo economical',
when:'when date day',
where:'where ground grounds venue venues',
who:'who whom',
howfar:'howfar until till left remaining reach close closer away need needed',
need:'needq need should must way improve better chance chances advice tips',
h100:'hundred hundreds ton tons century centuries 100',
h150:'150',
h200:'h200 200',
h300:'h300 300',
h400:'h400',
f50:'fifty fifties 50',
duck:'duck ducks nought noughts zero golden pair',
nineties:'nineties',
notout:'notout',
dblfig:'dblfig',
fivefor:'fivefor fivefors',
threefor:'threefor threefors',
fourfor:'fourfor',
tenfor:'tenfor',
hattrick:'hattrick',
wicket:'wicket wickets scalp scalps victims',
maiden:'maiden maidens',
runs:'runs',
score:'score scores scored scoring innings inning knock knocks batted made',
bat:'bat batting batter batsman batted batted',
bowl:'bowl bowling bowler bowled bowls spell spells overs figures figs bbi',
catch:'catch catches catching caught held',
keep:'keeping keeper wicketkeeper wicketkeeping gloves stumping stumpings stumped byes bye',
runout:'runout direct',
dropct:'dropct',
six:'six sixes maximums sixer sixers',
four:'fours boundary boundaries',
fast:'fastest quickest quick fast slowest',
longest:'longest',
stand:'stand',
batpos:'batpos',
match:'match matches game games played appearances outings fixtures',
win:'win wins won winning victory victories',
loss:'loss losses lost lose losing defeat defeats beaten',
draw:'draw draws drawn',
tie:'tie ties tied',
potm:'potm',
pots:'pots',
award:'award awards gong gongs medal medals honour honours honor honors cabinet prize prizes',
title:'title titles trophy trophies champion champions championship final finals cup cups silverware',
record:'record records',
recordsq:'recordsq',
rival:'rival rivals nemesis enemy rivalry',
bogey:'bogey bogeyman bogeymen getout',
bunny:'bunny bunnies victim',
money:'money cash rich earned earn earning earnings bank balance paid pay wealth wealthy income worth broke savings spend dollars',
contract:'contract contracts salary wages wage signed deal',
batdeal:'batdeal',
injury:'injury injuries injured hurt fit fitness niggle strain broken rehab physio sore pain',
form:'form touch slump purple patch hot cold rhythm',
ovr:'ovr overall rating ratings skill skills attributes skillpts',
age:'age howold birthday born',
cap:'cap caps capped debut debuts',
picked:'picked selected selection selectors squad chosen firstteam promoted national country international callup',
ahead:'ahead',
captain:'captain captaincy captained skipper skip armband lead leading',
next:'next nextmatch',
nextmatch:'nextmatch',
fav:'favourite favorite favourites favorites love loves like likes enjoy happiest lucky luckiest',
against:'against versus opponent opponents opposition',
which:'which',
scared:'scared afraid fear fears danger dangerous threat trouble troubles worry worried',
season:'season seasons year years summer',
thisseason:'thisseason',
lastseason:'lastseason',
career:'career lifetime',
milestone:'milestone milestones landmark landmarks',
helpme:'helpme help',
whoareyou:'whoareyou',
joke:'joke',
greet:'hello morning evening afternoon',
thanks:'thanks thank',
careerq:'careerq',
myteam:'myteam',
howlong:'howlong',
since2:'since',
out:'getout dismissal dismissals outbowled outcaught outstumped outrunout lbw caughtbehind',
outbowled:'outbowled',
outcaught:'outcaught',
outlbw:'lbw',
outstumped:'outstumped',
outrunout:'outrunout',
caughtbehind:'caughtbehind',
recent:'recent recently lately',
howdid:'howdid',
bestseason:'bestseason',
worstseason:'worstseason',
fmt_T10:'t10',
fmt_T20:'t20 t20i',
fmt_ODI:'odi',
fmt_TEST:'test',
intl:'t20i international internationals intl',
lvl_school:'school schools shield',
lvl_club:'club clubs',
lvl_domestic:'domestic provincial province provinces',
lvl_franchise:'franchise franchises tpl league',
lvl_u19:'u19 youth',
lvl_A:'aside',
plus:'plus more over above',
lgq:'lgq',lgmoney:'lgmoney',lgtitle:'lgtitle',lgnight:'lgnight',
me:'i me my mine myself',
we:'we us our team side',
inn:'innings inning spell'
};
var WORDS={};
Object.keys(CONCEPTS).forEach(function(c){CONCEPTS[c].split(' ').forEach(function(w){if(!w)return;(WORDS[w]||(WORDS[w]=[])).push(c);});});
var EXTRA_VOCAB='what when where who how many much is are was were did do does have has had my the a an of in at on for to from v vs versus against and or with '+
'score scored hundred fifty wicket wickets catch catches runs average strike rate economy season match matches game games last first best worst highest '+
'lowest most fewest times often ever career team side squad picked selected selectors national first second third how long since '+
'innings bowled bowling batting fielding keeping captain money contract injury form rating rival record records award awards trophy title '+

'going doing play plays player players playing good well bad about tell know think give show need want like this that these those '+
'there their they them then than been being which while would could should will shall into over under ever every some much more less '+
'very really still just only also again away back after before between through during against without within mine your yours '+
'fors fers fifer sixes fours four three five seven eight nine hundred thousand double triple half once twice third fourth fifth '+
'name life world quick fast slow long short bigger smaller since until average averaging stand stands people person time times '+
'happen happened today tomorrow yesterday week weeks month months grade level levels step order place places spot spots slot '+
'side sides team teams club clubs country nation home away ground grounds field lose losses loss draw draws tied tie ties '+
'scoring hitting hits batted batter batters bowler bowlers keeper wicketkeeper spinner spinners seamer seamers pace pacer '+
'deal deals salary pay paid bank earn earned earnings rich worth spend spent sponsor bonus prize prizes '+
'injured injuries injury fitness fit hurt broken pulled torn strain sore back ankle finger knee shoulder hamstring groin '+
'season seasons year years summer career careers ever lifetime total totals count number numbers '+
'make makes making take takes taking took give gave come came goes went does done said want wish mean many most look looks '+
'help here what which whose whom with from into onto upon ever also even both each either neither must need needs needed '+
'next last first best worst good great better than just right wrong true false maybe sure keep kept hold held';
var VOCAB={};
Object.keys(WORDS).concat(Object.keys(NUMW)).concat(EXTRA_VOCAB.split(' ')).forEach(function(w){if(w&& !/\d/.test(w)&&w.length>=3)VOCAB[w]=1;});
var VOCAB_LIST=Object.keys(VOCAB);

function dist(a,b,max){
if(Math.abs(a.length-b.length)>max)return max+1;
var d=[],i,j;
for(i=0;i<=a.length;i++){d[i]=[i];}
for(j=0;j<=b.length;j++)d[0][j]=j;
for(i=1;i<=a.length;i++){
var rowMin=1e9;
for(j=1;j<=b.length;j++){
var cost=a.charAt(i-1)===b.charAt(j-1)?0:1;
var v=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+cost);
if(i>1&&j>1&&a.charAt(i-1)===b.charAt(j-2)&&a.charAt(i-2)===b.charAt(j-1))v=Math.min(v,d[i-2][j-2]+1);
d[i][j]=v;
if(v<rowMin)rowMin=v;
}
if(rowMin>max)return max+1;
}
return d[a.length][b.length];
}
var TYPO_CACHE={};
function fixTypo(w){
if(VOCAB[w]||w.length<4|| /\d/.test(w))return w;
if(has(TYPO_CACHE,w))return TYPO_CACHE[w];
var max=w.length>=8?2:1,best=null,bd=max+1;
for(var i=0;i<VOCAB_LIST.length;i++){
var v=VOCAB_LIST[i];
if(v.length<4)continue;
var dd=dist(w,v,max);
if(dd<bd||(dd===bd&&best&&v.length===w.length&&best.length!==w.length)){bd=dd;best=v;if(dd===0)break;}
}
TYPO_CACHE[w]=bd<=max&&best?best:w;
return TYPO_CACHE[w];
}
var QUOTES=new RegExp('['+String.fromCharCode(8217,8216,96,180)+']','g');

function normalise(text){
var t=' '+str(text).toLowerCase().replace(QUOTES,"'")+' ';
t=t.replace(/(\d),(\d{3})/g,'$1$2').replace(/(\d+(?:\.\d+)?)\s*k\b/g,function(m,a){return String(Math.round(Number(a)*1000));});
t=t.replace(/'s\b/g,'s').replace(/'/g,'').replace(/&/g,' and ').replace(/(\d+)\s*\+/g,'$1 plus ').replace(/[-_/]/g,' ');
t=t.replace(/(\d+)\s*(st|nd|rd|th)\b/g,function(m,a){return a==='1'?'first':a==='2'?'second':a==='3'?'third':a+' th';});
t=t.replace(/[^a-z0-9.\s]/g,' ').replace(/\.(?!\d)/g,' ').replace(/\s+/g,' ').trim();
var ws=t.split(' ').map(function(w){return has(CONTRACT,w)?CONTRACT[w]:w;}).join(' ').split(' ').filter(Boolean);


t=' '+ws.join(' ')+' ';
PHRASE_RX.forEach(function(x){t=t.replace(x[0],'$1'+x[1]);});
ws=t.trim().split(' ').map(function(w){return PROPER[w]||PHRASE_OUT[w]?w:fixTypo(w);});
t=' '+ws.join(' ')+' ';
PHRASE_RX.forEach(function(x){t=t.replace(x[0],'$1'+x[1]);});

t=t.replace(/ (a|one) thousand /g,' 1000 ').replace(/ (\d+) thousand /g,function(m,a){return' '+Number(a)*1000+' ';});
t=t.replace(/ (a|one) hundred (runs|wickets|matches|games|catches|caps|sixes|innings) /g,' 100 $2 ');
t=t.split(' ').map(function(w){return has(NUMW,w)?String(NUMW[w]):w;}).join(' ');

t=(' '+t+' ').replace(/ (?:over|more than|above|at least|upwards of|beyond) (\d+) /g,' $1 plus ');
return t.replace(/\s+/g,' ').trim();
}
var PROPER={};
var GENERIC={the:1,of:1,and:1,club:1,college:1,school:1,high:1,boys:1,cricket:1,united:1,park:1,oval:1,ground:1,field:1,
lawn:1,stadium:1,bowl:1,top:1,xi:1,cc:1,city:1,town:1,county:1,old:1,st:1,new:1,north:1,south:1,east:1,west:1,a:1,u19:1,
under:1,'19':1,international:1,academy:1,team:1,side:1,road:1,green:1,sports:1,arena:1,centre:1,center:1,memorial:1,national:1};
function nameWords(name){return str(name).toLowerCase().replace(/'s\b/g,'s').replace(/'/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);}

function vocabOf(p){
var S=p&&isObj(p.stats)?p.stats:{},sides={},grounds={};
Object.keys(isObj(S.vs)?S.vs:{}).forEach(function(k){sides[k]=1;});
Object.keys(isObj(S.at)?S.at:{}).forEach(function(k){grounds[k]=1;});
arr(S.log).forEach(function(e){if(e&&e.opp)sides[e.opp]=1;});
var A=p&&isObj(p.ask)?p.ask:null;
arr(A&&A.g).forEach(function(g){if(g)grounds[g]=1;});
var B=p&&isObj(p.book)?p.book:null;
arr(B&&B.cur&&B.cur.rows).forEach(function(r){if(r&&r.o)sides[r.o]=1;});
return{sides:Object.keys(sides),grounds:Object.keys(grounds)};
}
function bestName(names,ws,kind){
var best=null,bs=0;
names.forEach(function(nm){
var nw=nameWords(nm),strong=0,hit=0;
nw.forEach(function(w){
var on=ws.indexOf(w)>=0||(w.length>=6&&ws.some(function(q){return q.length>=5&&dist(q,w,1)<=1;}));
if(!on)return;
hit++;
if(!GENERIC[w]&&w.length>=3&& !WORDS[w])strong++;
});
if(!strong)return;
var sc=strong*2+hit+hit/Math.max(1,nw.length);
if(sc>bs){bs=sc;best=nm;}
});
return best?{name:best,score:bs,kind:kind}:null;
}


function readQuestion(text,p){
PROPER={};
var V=p?vocabOf(p):{sides:[],grounds:[]};
V.sides.concat(V.grounds).forEach(function(nm){nameWords(nm).forEach(function(w){if(!GENERIC[w]&&w.length>=3)PROPER[w]=1;});});
var norm=normalise(text),ws=norm?norm.split(' '):[],c={},sl={};
var raw=nameWords(text);
ws.forEach(function(w){arr(WORDS[w]).forEach(function(k){c[k]=(c[k]||0)+1;});});

var nums=[];
sl.nums=nums;
ws.forEach(function(w,i){if(/^\d+(\.\d+)?$/.test(w))nums.push({v:Number(w),i:i,next:ws[i+1]||'',prev:ws[i-1]||''});});

var mN= /(?:^| )(?:last|previous|past) (\d+) (innings|knocks|matches|games|outings|times|spells|scores|starts|hits|digs)(?= |$)/.exec(norm);
if(mN){sl.lastN=Number(mN[1]);sl.lastWhat=mN[2];delete c.last;}
else if(/(?:^| )(?:last|previous) (innings|knock|match|game|outing|time out|time|spell|dig|hit)(?= |$)|(?:^| )(?:in the|in my|from my|from the) (last|previous) (game|match)/.test(norm)&& !/ (since|ago|did i last|was my last|i last|last time (i|we|you)) /.test(' '+norm+' ')){
if(!c.h100&& !c.f50&& !c.duck&& !c.fivefor&& !c.threefor&& !c.fourfor&& !c.tenfor&& !c.win&& !c.loss&& !c.potm&& !c.hattrick&& !c.nineties&& !c.notout&& !c.h200&& !c.h150&& !c.catch&& !c.injury&& !c.six&& !c.outbowled&& !c.outcaught&& !c.outlbw&& !c.outstumped&& !c.outrunout&& !c.title){sl.lastN=1;sl.lastWhat='match';delete c.last;}
}

if(c.thisseason)sl.season=p?num(p.season,1):'cur';
if(c.lastseason)sl.season=p?Math.max(1,num(p.season,1)-1):'prev';
var mS= /(?:^| )season (\d+)(?= |$)|(?:^| )(\d+)(?: th)? season(?= |$)/.exec(norm);
if(mS)sl.season=Number(mS[1]||mS[2]);
if(/(?:^| )first season(?= |$)/.test(norm)){sl.season=1;delete c.first;}
nums.forEach(function(x){
if(x.v>=2020&&x.v<=2100){sl.year=x.v;var s=p?seasonOfYear(p,x.v):null;if(s!==null)sl.season=s;}
});
var mA= /(?:^| )(?:at|aged|age|when i was|as a) (\d\d)(?: years? old| year old)?(?= |$)/.exec(norm);
if(mA&&Number(mA[1])>=14&&Number(mA[1])<=45&& !c.season)sl.age=Number(mA[1]);

nums.forEach(function(x){
if(x.v>=2020&&x.v<=2100)return;
if(sl.lastN===x.v||sl.season===x.v||sl.age===x.v)return;
if(/^(runs|run)$/.test(x.next)||(/^(wickets|wicket|catches|matches|games|caps|sixes|hundreds|tons|fifties|centuries|innings|stumpings|appearances)$/.test(x.next))){
sl.target={v:x.v,what:x.next};
}
if(sl.thresh===undefined&&x.v>0&&x.v<=400&& !/^(wickets|wicket|catches|matches|games|caps|sixes|hundreds|tons|fifties|centuries|innings|stumpings|appearances|th|season|seasons|years|year)$/.test(x.next))sl.thresh=x.v;
if(x.next==='wickets'||x.next==='wicket')sl.wN=x.v;
});
if(sl.target&&sl.target.what==='runs'&&sl.target.v<400&& !c.howfar&& !c.milestone){sl.thresh=sl.target.v;}

FMTS.forEach(function(f){if(c['fmt_'+f])sl.fmt=f;});
if(c.intl)sl.lvl='international';
['school','club','domestic','franchise','u19','A'].forEach(function(l){if(c['lvl_'+l])sl.lvl=l;});
if(/(?:^| )(test|odi|t20i)(?= |$)/.test(norm)&& !sl.lvl&& /(?:^| )(test|odi|t20i)(?= |$)/.test(normalise(str(text).replace(/first class|four day|4 day|red ball|one day|50 over|list a/gi,' '))))sl.intlHint=true;
if(/(?:^| )(first class|four day|4 day)(?= |$)/i.test(str(text).toLowerCase().replace(/-/g,' '))){sl.fmt='TEST';if(!sl.lvl)sl.lvl='domestic';}

var rawPlus=raw.concat(ws);
var side=bestName(V.sides,rawPlus,'side'),ground=bestName(V.grounds,rawPlus,'ground');
var atPrep= /(?:^| )(at|on|in) /.test(' '+norm+' '),vPrep= /(?:^| )(against|v|vs|versus|facing|playing|off) /.test(' '+norm+' ');
if(side&&ground){
if(side.name===ground.name||(ground.score>side.score)||(atPrep&& !vPrep))side=side.score>ground.score+2&&vPrep?side:null;
else ground=null;
}
if(side)sl.opp=side.name;
if(ground)sl.ground=ground.name;

[side,ground].forEach(function(x){
if(!x)return;
nameWords(x.name).forEach(function(w){
if(ws.indexOf(w)<0)return;
arr(WORDS[w]).forEach(function(k){if(c[k]){c[k]--;if(!c[k])delete c[k];}});
});
});
if(side||ground){delete sl.lvl;['school','club','domestic','franchise','u19','A'].forEach(function(l){if(c['lvl_'+l])sl.lvl=l;});if(c.intl)sl.lvl=sl.lvl||'international';}

return{text:str(text),norm:norm,words:ws,c:c,sl:sl};
}



function route(q){
var c=q.c,sl=q.sl,n=q.words.length;
var batMark=c.h100||c.h150||c.h200||c.h300||c.h400||c.f50||c.duck||c.nineties||c.notout||c.dblfig;
var bowlMark=c.fivefor||c.threefor||c.fourfor||c.tenfor||c.hattrick||c.maiden||(c.wicket&& !c.keep);
var outHow=c.outbowled||c.outcaught||c.outlbw||c.outstumped||c.outrunout||c.caughtbehind;
var who=c.who;
if(!n)return'help';
if(c.helpme)return'help';
if(c.whoareyou)return'scorer';
if(c.joke)return'joke';
if(c.thanks&&n<=4)return'thanks';
if(c.greet&&n<=3)return'greet';

if(c.lgmoney||(c.lgq&&c.money))return'lg_money';
if(c.lgtitle||(c.lgq&&(c.title||(c.win&& !c.match))))return'lg_titles';
if(c.lgnight&& !c.need)return'lg_night';
if(c.lgq&& !c.need)return c.best||c.bestseason||c.worst||c.worstseason?'lg_best':'lg_list';
var statCtx=batMark||bowlMark||c.avg||c.runs||c.score||c.sr||c.econ||c.catch||c.six||c.four;

if(c.ahead||(who&&(c.picked||c.firstteam)&& !c.captain&& !c.myteam)||(c.picked&&c.rival))return'select_ahead';
if(c.cap&&(c.need||c.howfar))return'select_need';
if((c.picked||c.firstteam)&& !c.captain&& !c.myteam&& !(c.cap&&(c.count||c.first||c.when)&& !c.need)&& !(statCtx&& !c.need))return'select_need';
if(c.cap&& !statCtx&&(c.count||c.first||c.when||c.last||n<=4))return'select_caps';
if(c.intl&&c.count&& !statCtx&&(c.match|| /(^| )played( |$)/.test(q.norm)))return'select_caps';
if(c.captain)return'captain';
if(c.myteam)return'team_now';
if(c.nextmatch||(c.next&&(c.match||who)))return'next_match';
if(c.injury)return'injury';
if(c.batdeal)return'batdeal';
if(c.keep&& !c.wicket&& !outHow)return'field_keep';
if(c.contract&& !(c.money&&(c.best||c.most)))return'contract';
if(c.money)return(c.season||c.thisseason||c.lastseason||c.best||c.most||c.bestseason)&& !c.contract?'money_season':'money';
if(c.ovr)return'ratings';
if(c.age)return'age';
if(c.rival&& !c.bogey&& !c.bunny)return'rival';
if(c.bunny||(who&&(c.wicket||(c.bowl&& !c.outbowled))&&(c.most||c.count)&& !c.bogey))return'bowl_bunny';
if((c.bogey||c.scared)&&(who||c.which))return'bogey';
if(c.stand)return'bat_stand';
if(c.batpos)return'bat_order';
var rank=c.most||c.best||c.fav||c.worst||c.least;
if(!sl.ground&&c.where&&rank&& !c.money)return'at_record';
if(!sl.opp&&(c.against||(c.which&&c.we))&&rank&& !c.money)return'vs_record';
if(c.howfar&&(sl.target||c.milestone||c.runs||c.wicket||c.match||c.h100)&& !sl.lastN&& !(c.since))return'milestone';
if(c.milestone||(c.next&&(c.milestone||sl.target)))return'milestone';
if(c.potm)return'potm';
if(c.pots||c.award)return'awards';
if(c.title&& !c.where)return'titles';
if(c.recordsq||(c.record&& !sl.opp&& !sl.ground&& !c.captain&&(c.most||c.best||c.hold||n<=4||c.world)))return sl.opp||sl.ground?(sl.opp?'vs_record':'at_record'):'records';
if(c.bestseason)return'best_season';
if(c.worstseason)return'best_season';
if(c.form&& !c.avg&& !c.sr&& !batMark&& !bowlMark)return'form';
if(c.careerq&&(c.thisseason||c.lastseason||typeof sl.season==='number')&& !statCtx)return'season_sum';
if(c.careerq&& !batMark&& !bowlMark&& !c.avg)return'career';

if(outHow||(c.out&& !c.bogey)||(c.bogey&& !who)){
if(c.bogey&& !outHow&&who)return'bogey';
return'bat_out';
}
if(c.bogey)return'bogey';

if(c.dropct)return'field_drop';
if(c.keep&& !c.wicket)return'field_keep';
if(c.runout)return'field_runout';
if(c.catch&& !outHow)return'field_catch';

var bowlCtx=bowlMark||c.econ||(c.bowl&& !c.bat)||sl.wN;
if(bowlCtx&& !batMark){
if(c.streak)return'bowl_streak';
if(c.since)return'bowl_drought';
if(sl.lastN||(c.recent&& !bowlMark))return'bowl_recent';
if(c.first)return'bowl_first';
if(c.last||(c.when&& !c.count))return'bowl_last';
if(c.econ)return'bowl_econ';
if(c.sr)return'bowl_sr';
if(c.avg)return'bowl_avg';
if(c.best||c.worst||(c.most&& !c.count&&(c.match||c.inn)))return'bowl_best';
if(bowlMark&&(c.fivefor||c.threefor||c.fourfor||c.tenfor||c.hattrick||c.maiden))return'bowl_count';
if(c.wicket||c.count||c.most)return'bowl_wkts';
return'bowl_wkts';
}

var batCtx=batMark||c.runs||c.score||c.bat||c.six||c.four||c.fast||c.longest||c.avg||c.sr||sl.thresh;
if(batCtx){
if(c.six||c.four)return c.fast?'bat_fast':'bat_boundary';
if(c.fast&&(c.f50||c.h100||c.h200||c.h150))return'bat_fast';
if(c.streak)return'bat_streak';
if(c.since)return'bat_drought';
if(sl.lastN&& !c.avg&& !c.sr)return'bat_recent';
if(c.sr)return'bat_sr';
if(c.avg)return'bat_avg';
if(c.first&&(batMark||sl.thresh))return'bat_first';
if((c.last||c.when)&&(batMark||sl.thresh))return'bat_last';
if(c.recent&& !batMark)return'bat_recent';
if(c.worst||c.least)return'bat_worst';
if(c.best||c.longest||(c.most&&c.runs&&(c.match||c.score)))return'bat_best';
if(batMark||(sl.thresh&&c.count))return'bat_count';
if(c.runs||(c.count&&c.score))return'bat_runs';
if(c.last&&c.score)return'bat_recent';
if(c.score)return c.count?'bat_count':'bat_best';
return'bat_runs';
}
if(c.win||c.loss||c.draw||c.tie)return'results';
if(sl.opp)return'vs_record';
if(sl.ground)return'at_record';
if(c.match&&(c.count||c.howlong))return'matches';
if(c.howdid&&(c.season||c.thisseason||c.lastseason||sl.year||typeof sl.season==='number'))return'season_sum';
if(c.season||c.thisseason||c.lastseason||sl.year||(sl.season&&n<=4))return'season_sum';
if(c.howdid)return'bat_recent';
if(c.howlong)return'matches';
if(c.record)return'records';
if(c.avg)return'bat_avg';
if(sl.lastN)return'bat_recent';
if(c.best||c.most)return'bat_best';
if(c.worst||c.least)return'bat_worst';
if(c.need&&(c.better||c.improve))return'select_need';
if(c.careerq||(c.career&&n<=4))return'career';
if(c.greet)return'greet';
if(c.thanks)return'thanks';
return null;
}


function parse(text,p){
var q=readQuestion(text,p);

var lf=lateFamily(q);
if(lf){q.family=lf;return q;}


var H=TC.ProAskHelp,hm=null;
try{hm=H&&typeof H.match==='function'?H.match(text):null;}catch(e){hm=null;}
if(hm){q.family='howto';q.help=hm;return q;}
q.family=route(q);


if(q.family&& /^(bat_|bowl_|field_)/.test(q.family)&&q.family!=='bat_out'&&HOW_TO.test(' '+nameWords(text).join(' ')+' ')){q.weak=q.family;q.family=null;}
return q;
}
var HOW_TO= /^ (how (to|do i|can i|should i|would i|does|do you)|why) /;


function lineSum(p,f,l,s,compF){
var S=p&&isObj(p.stats)?p.stats:{},src=s?(isObj(S.seasons)&&isObj(S.seasons[s])?S.seasons[s]:{}):(isObj(S.lines)?S.lines:{});
var T={m:0,won:0,potm:0,drawn:0,ct:0,dr:0,ro:0,dh:0,st:0,km:0,by:0,
bat:{inns:0,no:0,runs:0,bf:0,hs:0,hsNo:false,c100:0,c50:0,ducks:0,fours:0,sixes:0,c150:0,c200:0},
bowl:{inns:0,balls:0,maidens:0,runs:0,wkts:0,bbW:0,bbR:null,w3:0,w5:0,w10:0},keys:[]};
Object.keys(src).forEach(function(k){
var fl=k.split('|'),L=src[k];
if(!isObj(L))return;
if(f&&fl[0]!==f)return;
if(l&&fl[1]!==l)return;
if(compF&& !compF(fl))return;
T.keys.push(k);
['m','won','potm','drawn','ct','dr','ro','dh','st','km','by'].forEach(function(x){T[x]+=num(L[x],0);});
var b=isObj(L.bat)?L.bat:{},w=isObj(L.bowl)?L.bowl:{};
['inns','no','runs','bf','c100','c50','ducks','fours','sixes','c150','c200'].forEach(function(x){T.bat[x]+=num(b[x],0);});
if(num(b.hs,0)>T.bat.hs||(num(b.hs,0)===T.bat.hs&&b.hsNo)){T.bat.hs=num(b.hs,0);T.bat.hsNo= !!b.hsNo;}
['inns','balls','maidens','runs','wkts','w3','w5','w10'].forEach(function(x){T.bowl[x]+=num(w[x],0);});
if(typeof w.bbR==='number'&&num(w.inns,0)>0&&(T.bowl.bbR===null||num(w.bbW,0)>T.bowl.bbW||(num(w.bbW,0)===T.bowl.bbW&&w.bbR<T.bowl.bbR))){T.bowl.bbW=num(w.bbW,0);T.bowl.bbR=w.bbR;}
});
T.bat.outs=T.bat.inns-T.bat.no;
T.bat.avg=avgOf(T.bat.runs,T.bat.outs);
T.bat.sr=T.bat.bf>0?r2(T.bat.runs*100/T.bat.bf):null;
T.bowl.avg=T.bowl.wkts>0?r2(T.bowl.runs/T.bowl.wkts):null;
T.bowl.econ=T.bowl.balls>0?r2(T.bowl.runs*6/T.bowl.balls):null;
T.bowl.sr=T.bowl.wkts>0?r1(T.bowl.balls/T.bowl.wkts):null;
return T;
}

function listSum(list){
var T={m:list.length,won:0,potm:0,drawn:0,ct:0,st:0,ro:0,
bat:{inns:0,no:0,runs:0,bf:0,bfKnown:true,hs:0,hsNo:false,c100:0,c50:0,ducks:0,sixes:0,fours:0},
bowl:{inns:0,balls:0,ballsKnown:true,runs:0,wkts:0,bbW:0,bbR:null,w3:0,w5:0,w10:0}};
list.forEach(function(M){
if(M.res==='W')T.won++;
if(M.res==='D')T.drawn++;
if(M.pm)T.potm++;
T.ct+=M.ct|0;T.st+=M.st2|0;T.ro+=M.ro|0;
M.inns.forEach(function(x){
T.bat.inns++;if(x.no)T.bat.no++;T.bat.runs+=x.r;
if(x.r>T.bat.hs||(x.r===T.bat.hs&&x.no)){T.bat.hs=x.r;T.bat.hsNo=x.no;}
if(x.r>=100)T.bat.c100++;else if(x.r>=50)T.bat.c50++;
if(x.r===0&& !x.no)T.bat.ducks++;
});
if(M.inns.length){if(typeof M.bb==='number')T.bat.bf+=M.bb;else T.bat.bfKnown=false;}
T.bat.sixes+=M.six|0;T.bat.fours+=M.four|0;
var mw=0;
M.sp.forEach(function(w){
T.bowl.inns++;T.bowl.runs+=w.r;T.bowl.wkts+=w.w;mw+=w.w;
if(T.bowl.bbR===null||w.w>T.bowl.bbW||(w.w===T.bowl.bbW&&w.r<T.bowl.bbR)){T.bowl.bbW=w.w;T.bowl.bbR=w.r;}
if(w.w>=5)T.bowl.w5++;else if(w.w>=3)T.bowl.w3++;
});
if(mw>=10)T.bowl.w10++;
if(M.sp.length){if(typeof M.wb==='number')T.bowl.balls+=M.wb;else T.bowl.ballsKnown=false;}
});
T.bat.outs=T.bat.inns-T.bat.no;
T.bat.avg=avgOf(T.bat.runs,T.bat.outs);
T.bat.sr=T.bat.bf>0&&T.bat.bfKnown?r2(T.bat.runs*100/T.bat.bf):null;
T.bowl.avg=T.bowl.wkts>0?r2(T.bowl.runs/T.bowl.wkts):null;
T.bowl.econ=T.bowl.balls>0&&T.bowl.ballsKnown?r2(T.bowl.runs*6/T.bowl.balls):null;
T.bowl.sr=T.bowl.wkts>0&&T.bowl.ballsKnown&&T.bowl.balls>0?r1(T.bowl.balls/T.bowl.wkts):null;
return T;
}


function hasIntl(p,f){var L=p&&p.stats&&p.stats.lines&&p.stats.lines[f+'|international'];return!!(L&&L.m>0);}

function filtersOf(p,q){
var sl=q.sl,F={f:sl.fmt||null,l:sl.lvl||null,opp:sl.opp||null,ground:sl.ground||null,s:typeof sl.season==='number'?sl.season:null,lastN:sl.lastN||null,age:sl.age||null,
byInns: !!sl.lastN&& /^(innings|knocks|scores|digs|hits)$/.test(str(sl.lastWhat))};
if(F.f&& !F.l&&sl.intlHint&&hasIntl(p,F.f))F.l='international';
if(F.age&&p&&Array.isArray(p.history)){
var ss=[];
p.history.forEach(function(h){if(h&&h.age===F.age)ss.push(h.season);});
if(num(p.age,0)===F.age)ss.push(num(p.season,1));
F.seasons=ss;
}
if(F.s!==null&&p&&(F.s<1||F.s>num(p.season,1)))F.badSeason=true;
return F;
}
function filterText(p,F,o){
o=o||{};
var parts=[];
if(F.f)parts.push(o.noIn?fmtPlural(F.f,F.l):'in '+fmtPlural(F.f,F.l));
if(F.l&& !(F.f&& /^(Test|ODI|T20I|first-class|youth Test)$/.test(fmtWord(F.f,F.l))))parts.push(F.l==='A'?'for the A side':F.l==='international'?'in international cricket':'in '+LVL_LABEL[F.l]+' cricket');
if(F.opp)parts.push('v '+F.opp);
if(F.ground)parts.push('at '+F.ground);
if(F.s)parts.push(p&&F.s===num(p.season,1)?'this season':'in '+seasonText(p,F.s));
if(F.age)parts.push('at '+F.age);
return parts.join(' ');
}
function plainF(F){return!F.opp&& !F.ground&& !F.lastN&& !F.age;}
function applyF(p,list,F){
var out=list.filter(function(M){
if(F.f&&M.f!==F.f)return false;
if(F.l&&M.l!==F.l)return false;
if(F.opp&&M.o!==F.opp)return false;
if(F.ground&&M.g!==F.ground&&str(M.g).split(', ')[0]!==F.ground.split(', ')[0])return false;
if(F.s&&M.s!==F.s)return false;
if(F.seasons&&F.seasons.indexOf(M.s)<0)return false;
return true;
});
return out;
}
function sinceText(p,K,needs){

if(needs==='ground'||needs==='how'){
if(K.askFrom&&K.askFrom>1)return'since match '+K.askFrom+' ('+seasonText(p,K.askSeason)+'), when I started writing '+(needs==='ground'?'down the grounds':'down how you got out');
return null;
}
if(!K.full&&K.known)return'from the '+pl(K.known,'match','matches')+' in my book (since match '+K.from+', '+seasonText(p,K.fromSeason)+')';
return null;
}


function markOf(q){
var c=q.c,sl=q.sl;
if(c.h400)return{id:'h400',inn:1,min:400,label:'score of 400 or more',pl:'scores of 400 or more'};
if(c.h300)return{id:'h300',inn:1,min:300,label:'triple hundred',pl:'triple hundreds'};
if(c.h200)return{id:'h200',inn:1,min:200,label:'double hundred',pl:'double hundreds'};
if(c.h150)return{id:'h150',inn:1,min:150,label:'150',pl:'150s'};
if(c.h100)return{id:'h100',inn:1,min:100,label:'hundred',pl:'hundreds'};
if(c.nineties)return{id:'n90',inn:1,min:90,max:99,out:1,label:'score in the nineties',pl:'scores in the nineties'};
if(c.duck)return{id:'duck',inn:1,min:0,max:0,out:1,label:'duck',pl:'ducks'};
if(c.f50)return{id:'f50',inn:1,min:50,max:99,label:'fifty',pl:'fifties',plus:{min:50,label:'score of 50 or more',pl:'scores of 50 or more'}};
if(c.notout)return{id:'no',inn:1,notOut:1,label:'not out',pl:'not outs'};
if(c.dblfig)return{id:'dbl',inn:1,min:10,label:'score in double figures',pl:'scores in double figures'};
if(typeof sl.thresh==='number'&&sl.thresh>0)return{id:'t'+sl.thresh,inn:1,min:sl.thresh,label:'score of '+sl.thresh+' or more',pl:'scores of '+sl.thresh+' or more'};
return null;
}
function bowlMarkOf(q){
var c=q.c,sl=q.sl;
if(c.tenfor)return{id:'w10',match:1,min:10,label:'ten-wicket match',pl:'ten-wicket matches'};
if(c.hattrick)return{id:'hat',hat:1,label:'hat-trick',pl:'hat-tricks'};
if(c.fivefor)return{id:'w5',min:5,label:'five-for',pl:'five-fors'};
if(c.fourfor)return{id:'w4',min:4,label:'four-for',pl:'four-fors'};
if(c.threefor)return{id:'w3',min:3,label:'three-for',pl:'three-fors'};
if(typeof sl.wN==='number'&&sl.wN>1)return{id:'w'+sl.wN,min:sl.wN,label:sl.wN+'-wicket haul',pl:sl.wN+'-wicket hauls'};
if(c.maiden)return null;
return{id:'w1',min:1,label:'wicket',pl:'wickets',any:1};
}
function innOk(x,mk){
if(mk.notOut)return x.no;
if(mk.out&&x.no)return false;
if(typeof mk.min==='number'&&x.r<mk.min)return false;
if(typeof mk.max==='number'&&x.r>mk.max)return false;
return true;
}
function spellHit(M,mk){
if(mk.hat)return M.nb.indexOf('hat')>=0;
if(mk.match){var t=0;M.sp.forEach(function(w){t+=w.w;});return t>=mk.min;}
for(var i=0;i<M.sp.length;i++)if(M.sp[i].w>=mk.min)return true;
if(mk.any){var tt=0;M.sp.forEach(function(w){tt+=w.w;});return tt>=1;}
return false;
}
function innsOf(list){var out=[];list.forEach(function(M){M.inns.forEach(function(x,i){out.push({M:M,x:x,i:i});});});return out;}
function innText(x){return x.r+(x.no?'*':'')+(typeof x.b==='number'&&x.b>0?' off '+pl(x.b,'ball'):'');}
function figText(M){return M.sp.map(function(w){return w.w+'/'+w.r;}).join(' & ');}
function batText(M){return M.inns.map(function(x){return x.r+(x.no?'*':'');}).join(' & ');}
function where(M){return M.g?' at '+M.g:'';}
function agoText(p,M){
var tot=num(p.stats&&p.stats.matches,0)|0,k=tot-M.n;
if(k<=0)return'your last match';
if(k===1)return'the match before last';
return pl(k,'match','matches')+' ago';
}
function dateOfM(M){
if(!M.wk)return'';
try{var C=TC.ProCal;return C&&typeof C.dateOf==='function'?C.dateOf(M.wk,0).long:'';}catch(e){return'';}
}
function matchText(p,M,o){
o=o||{};
var bits='v '+(M.o||'someone')+(o.noFmt?'':' ('+fmtWord(M.f,M.l)+(M.l&& !/^(Test|ODI|T20I)$/.test(fmtWord(M.f,M.l))?', '+LVL_LABEL[M.l]:'')+')')+where(M);
var d=dateOfM(M);
return bits+', '+(d?d+' in ':'')+seasonText(p,M.s);
}
function resultWord(M){return M.res==='W'?'won':M.res==='L'?'lost':M.res==='D'?'drawn':M.res==='T'?'tied':'no result';}





var ASIDES={
h100:['I wrote that one in pen.','I went through two pencils that day.','I stood up for it. I don\'t stand up much.',
'A hundred gets a box drawn round it. I keep a ruler for that.'],
none100:['I keep the page ready.','The page is still blank. It is a nice page.','Every hundred starts with one run. You have that part.',
'The good pen is out of the drawer. Just in case.'],
duck:['I checked it twice. It was still nought.','A nought is the easiest number to write. I take no pleasure in it.',
'Ducks happen to the best. I have the scorecards to prove it.','The next innings starts from nought as well. Everyone\'s does.'],
streak:['The book only counts. It doesn\'t get excited.','Streaks end. The book stays.','I count them. I don\'t say the number out loud.',
'Every streak in this book started with one good day.'],
drought:['Runs often come in a rush after a wait like this.','The book has a long memory and no opinions.',
'Every dry spell in this book has ended. Yours will too.','The pencil is sharp and ready for the next one.'],
avg:['Averages don\'t care how you got out.','That\'s every innings, the good and the other ones.',
'One big innings can move it a long way. That\'s the nice part.','I work it out to two decimal places. The selectors read the first number.'],
money:['I get paid in tea.','I don\'t ask what you spend it on.','I keep the money in a different book. A thinner one.',
'Runs first, money second. That\'s the order the bat makers go in.'],
select:['The selectors read the same book I do. They read it slower.','I only keep the numbers. The selectors keep the secrets.',
'The selectors don\'t tell me anything. I find out when you do.','The best way into their book is a big score in mine.'],
injury:['The physio has the details. I only note the matches missed.','Rest is part of the game. I note that too.',
'Rest up. The book will still be here.','I don\'t write injuries in pen. They heal.'],
form:['Form is the last few matches. Class is the book.','Form comes and goes. The book stays.',
'One good innings changes it. That\'s the nice thing about form.','Form changes every match. I just write it down.'],
rival:['{own.He}\'s in my book too. I keep it fair.','I write {own.his} name the same size as everyone\'s.',
'I don\'t take sides. I just count who got who out.','Rivals are good for the book. Both of you try harder.'],
none:['Nothing to write yet. I sharpen the pencil anyway.','The book can\'t make things up. That\'s the point of a book.',
'Play a match and I\'ll have something to say.','An empty page is how every book starts.'],
wkt:['Every wicket gets a tick. I like a tick.','Bowlers do the hard work. I just add them up.',
'A wicket is one line in my book. The batter remembers it longer.','I sharpen the pencil before every spell. Just in case.'],
record:['Records are there to be broken. Mostly by you, I hope.','I underline records. Twice.',
'A record gets its own page. I don\'t hand those out often.','I check a record three times before I write it. Then once more.'],
team:['The scoreboard decides. I only copy it down.','Results go in the book the same way, win or lose.'],
career:['It\'s all in the book. Every ball I was told about.','It\'s a long book. I\'ve read all of it.'],
milestone:['I\'ve got the ink ready.','Close enough to see. Not close enough to write.',
'Nearly there. I\'ve already found the right page.','I won\'t say the number. Batters get nervous.']
};
function aside(p,key,salt){
var L=ASIDES[key];
if(!L|| !L.length)return null;
var k=hash(str(p&&p.id)+':'+key+':'+(salt||'')+':'+num(p&&p.stats&&p.stats.matches,0));

if(k%3===2)return null;
return L[k%L.length];
}



function A(o){
var lines=arr(o.text).filter(Boolean).map(own);
return{family:o.family,title:o.title||'',big:o.big||'',lines:lines,text:lines.join(' '),aside:o.aside?own(o.aside):null,facts:o.facts||{},since:o.since||null,follow:o.follow||[]};
}


function noMatches(p,F,fam,what){
var cur=p&&F.s===num(p.season,1)&& !lineSum(p,null,null,F.s).m;
return A({family:fam,title:upper(what||'NOTHING YET'),big:'NOTHING YET',text:['I have no '+(what||'matches')+' of yours '+(filterText(p,F)||'in the book')+' yet.',cur?'The season starts with your next match. Ask me about last season.':''],aside:aside(p,'none'),facts:{n:0}});
}
function setFor(p,F){
var K=matches(p),list=applyF(p,K.list,F);
if(F.lastN&&F.byInns){

var out=[],got=0;
for(var i=list.length-1;i>=0&&got<F.lastN;i--){
var M=list[i];
if(!M.inns.length)continue;
var take=Math.min(M.inns.length,F.lastN-got);
if(take<M.inns.length){var C={};for(var k in M)if(has(M,k))C[k]=M[k];C.inns=M.inns.slice(M.inns.length-take);C.bb=null;C.sp=[];M=C;}
out.unshift(M);got+=take;
}
list=out;
}else if(F.lastN)list=list.slice(-Math.max(1,F.lastN));
return{K:K,list:list,since:plainF(F)?sinceText(p,K):F.ground?sinceText(p,K,'ground')||sinceText(p,K):sinceText(p,K)};
}
function batLast(p,q,first){
var F=filtersOf(p,q),mk=markOf(q)||{id:'h100',inn:1,min:100,label:'hundred',pl:'hundreds'},fam=first?'bat_first':'bat_last';
var X=setFor(p,F),all=innsOf(X.list);
var use=mk.plus&& !first&& !q.c.f50only?mk:mk;
var hits=all.filter(function(y){return innOk(y.x,use);});
var ft=filterText(p,F);
if(!hits.length){

var hs=null;
all.forEach(function(y){if(!hs||y.x.r>hs.x.r)hs=y;});
var t=['No '+mk.label+' yet'+(ft?' '+ft:'')+'.'];
if(mk.id==='f50'&&all.some(function(y){return y.x.r>=100;}))t=['No fifty between 50 and 99'+(ft?' '+ft:'')+', which is a strange way to go about it: every time you got past 50 you went on to a hundred.'];
if(hs&&mk.min&&mk.min>0&& !mk.out)t.push('The closest: '+hs.x.r+(hs.x.no?'*':'')+' '+matchText(p,hs.M)+'.');
if(!all.length)t=['I have no innings of yours '+(ft||'in the book')+' yet.'];
return A({family:fam,title:(first?'FIRST ':'LAST ')+upper(mk.label),big:'NOT YET',text:t,since:X.since,aside:mk.id==='duck'?'Long may it last.':aside(p,mk.min>=100?'none100':'none'),facts:{found:false,best:hs?hs.x.r:null}});
}
var y=first?hits[0]:hits[hits.length-1];
var txt=[cap1((first?'your first ':'your last ')+mk.label)+': '+innText(y.x)+' '+matchText(p,y.M)+'.'];
if(!first)txt.push('That was '+agoText(p,y.M)+'.');
if(!first&&hits.length>1){
var after=all.filter(function(z){return z.M.n>y.M.n||(z.M.n===y.M.n&&z.i>y.i);}).length;
if(after>0&&mk.min>=50)txt.push('You\'ve batted '+pl(after,'time')+' since.');
}
if(first&&hits.length>1)txt.push('You\'ve made '+pl(hits.length,mk.label,mk.pl)+(ft?' '+ft:'')+' since I started counting.');
if(first&&hits.length===1)txt.push('It\'s still your only one'+(ft?' '+ft:'')+'.');
return A({family:fam,title:(first?'FIRST ':'LAST ')+upper(mk.label),big:innText(y.x).split(' off ')[0]+' v '+upper(y.M.o),text:txt,since:X.since,
aside:mk.id==='duck'?aside(p,'duck'):mk.min>=100?aside(p,'h100',y.M.n):null,
facts:{found:true,runs:y.x.r,n:y.M.n,season:y.M.s,opp:y.M.o,count:hits.length}});
}
function batCount(p,q){
var F=filtersOf(p,q),mk=markOf(q)||{id:'h100',inn:1,min:100,label:'hundred',pl:'hundreds'},ft=filterText(p,F);
var n=null,since=null,extra=[];
if(plainF(F)&&(mk.id==='h100'||mk.id==='f50'||mk.id==='duck'||mk.id==='h150'||mk.id==='h200')){
var T=lineSum(p,F.f,F.l,F.s);
n=mk.id==='h100'?T.bat.c100:mk.id==='f50'?T.bat.c50:mk.id==='duck'?T.bat.ducks:mk.id==='h150'?T.bat.c150:T.bat.c200;
if(mk.id==='f50'&&T.bat.c100)extra.push('And '+pl(T.bat.c100,'hundred')+' on top: fifties here are 50 to 99.');
if(mk.id==='h100'&&T.bat.c50)extra.push('Plus '+pl(T.bat.c50,'fifty','fifties')+'.');
if(mk.id==='duck'&&T.bat.inns)extra.push('That\'s in '+pl(T.bat.inns,'innings','innings')+'.');
}else{
var X=setFor(p,F),all=innsOf(X.list);
n=all.filter(function(y){return innOk(y.x,mk);}).length;
since=X.since;
if(F.lastN)extra.push('That\'s out of your last '+pl(X.list.length,'match','matches')+'.');
else if(all.length)extra.push('That\'s in '+pl(all.length,'innings','innings')+'.');
}
var t=[n?'You\'ve made '+pl(n,mk.label,mk.pl)+(ft?' '+ft:'')+'.':'No '+mk.pl+(ft?' '+ft:'')+' yet.'].concat(extra);
return A({family:'bat_count',title:upper(mk.pl),big:n2(n),text:t,since:since,aside:mk.id==='duck'&&n?aside(p,'duck'):mk.min>=100&& !n?aside(p,'none100'):null,facts:{count:n}});
}
function runs(list,mk){return list.map(function(y){return innOk(y.x,mk);});}
function longestRun(flags){
var best=0,bestEnd= -1,cur=0;
flags.forEach(function(f,i){if(f){cur++;if(cur>best){best=cur;bestEnd=i;}}else cur=0;});
var now=0;
for(var i=flags.length-1;i>=0&&flags[i];i--)now++;
return{best:best,end:bestEnd,start:bestEnd-best+1,now:now};
}
function batStreak(p,q,drought){
var F=filtersOf(p,q),mk0=markOf(q)||{id:'f50',inn:1,min:50,max:99,label:'fifty',pl:'fifties',plus:{min:50,label:'score of 50 or more',pl:'scores of 50 or more'}};
var mk=mk0.plus?{id:mk0.id+'p',inn:1,min:mk0.plus.min,label:mk0.plus.label,pl:mk0.plus.pl}:mk0;
var X=setFor(p,F),all=innsOf(X.list),ft=filterText(p,F),fam=drought?'bat_drought':'bat_streak';
if(!all.length)return noMatches(p,F,fam,'innings');
var flags=runs(all,mk);
if(drought){
var neg=flags.map(function(f){return!f;}),R=longestRun(neg);
var lastHit= -1;
for(var i=flags.length-1;i>=0;i--)if(flags[i]){lastHit=i;break;}
var t=[];
if(lastHit<0)t.push('You haven\'t had a '+mk.label.replace(/^score of /,'score of ')+(ft?' '+ft:'')+' yet: '+pl(all.length,'innings','innings')+' and counting.');
else if(R.now===0)t.push('No drought: your last innings'+(ft?' '+ft:'')+' was '+innText(all[all.length-1].x)+'.');
else t.push('It\'s been '+pl(R.now,'innings','innings')+' since your last '+mk.label+(ft?' '+ft:'')+' ('+innText(all[lastHit].x)+' '+matchText(p,all[lastHit].M)+').');
if(R.best>R.now&&R.best>1)t.push('Your longest wait between them: '+pl(R.best,'innings','innings')+', ending '+seasonText(p,all[Math.min(all.length-1,R.end+1)].M.s)+'.');
return A({family:fam,title:'SINCE YOUR LAST '+upper(mk.label),big:lastHit<0?n2(all.length)+' INNINGS':R.now?n2(R.now)+' INNINGS':'NONE',text:t,since:X.since,aside:R.now>=5?aside(p,'drought'):null,facts:{now:R.now,longest:R.best,found:lastHit>=0}});
}
var R2=longestRun(flags),t2=[];
if(!R2.best)t2.push('No '+mk.pl+(ft?' '+ft:'')+' at all yet, so no run of them either.');
else{
var seq=all.slice(R2.start,R2.end+1).map(function(y){return y.x.r+(y.x.no?'*':'');});
var nHit=flags.filter(Boolean).length;
if(R2.best===1)t2.push('You haven\'t put two together yet'+(ft?' '+ft:'')+': '+(nHit===1?'one '+mk.label+' ('+seq[0]+'), '+seasonText(p,all[R2.start].M.s):pl(nHit,mk.label,mk.pl)+', never two innings in a row')+'.');
else t2.push('Your longest run of '+mk.pl+(ft?' '+ft:'')+': '+pl(R2.best,'innings','innings')+' in a row ('+seq.join(', ')+'), '+(all[R2.start].M.s===all[R2.end].M.s?seasonText(p,all[R2.start].M.s):'seasons '+all[R2.start].M.s+' to '+all[R2.end].M.s)+'.');
t2.push(R2.now?'Right now you\'re on '+pl(R2.now,'in a row','in a row')+'.':'Right now the run is at nought: your last innings was '+innText(all[all.length-1].x)+'.');
var matchesIn={};all.slice(R2.start,R2.end+1).forEach(function(y){matchesIn[y.M.n]=1;});
if(Object.keys(matchesIn).length!==R2.best)t2.push('That\'s across '+pl(Object.keys(matchesIn).length,'match','matches')+'.');
}
return A({family:fam,title:upper(mk.pl)+' IN A ROW',big:n2(R2.best),text:t2,since:X.since,aside:R2.best>=3?aside(p,'streak'):null,facts:{longest:R2.best,now:R2.now}});
}
function batBest(p,q,worst){
var F=filtersOf(p,q),ft=filterText(p,F),fam=worst?'bat_worst':'bat_best';
if(q.c.longest&& !worst){
var X0=setFor(p,F),best0=null;
innsOf(X0.list).forEach(function(y){if(typeof y.x.b==='number'&&(!best0||y.x.b>best0.x.b))best0=y;});
if(best0)return A({family:fam,title:'LONGEST INNINGS',big:best0.x.b+(best0.x.b===1?' BALL':' BALLS'),text:['Your longest innings'+(ft?' '+ft:'')+': '+innText(best0.x)+' '+matchText(p,best0.M)+'.'],since:X0.since,facts:{balls:best0.x.b}});
}
if(!worst&&plainF(F)){
var T=lineSum(p,F.f,F.l,F.s);
if(!T.bat.inns)return noMatches(p,F,fam,'innings');
var X=setFor(p,F),hit=null;
innsOf(X.list).forEach(function(y){if(y.x.r===T.bat.hs&&(!hit||(y.x.no&& !hit.x.no)))hit=y;});
var t=['Your highest score'+(ft?' '+ft:'')+': '+T.bat.hs+(T.bat.hsNo?'*':'')+(hit?' '+matchText(p,hit.M)+'.':'.')];
if(hit&&hit.x.b)t.push('It took '+hit.x.b+(hit.x.b===1?' ball.':' balls.'));
var R=p.records&&p.records.hs;
if(!hit&&R&&R.runs===T.bat.hs)t[0]='Your highest score'+(ft?' '+ft:'')+': '+T.bat.hs+(T.bat.hsNo?'*':'')+' v '+R.vs+', '+seasonText(p,R.season)+'.';
return A({family:fam,title:'HIGHEST SCORE',big:T.bat.hs+(T.bat.hsNo?'*':''),text:t,aside:T.bat.hs>=100?aside(p,'h100','hs'):null,facts:{hs:T.bat.hs}});
}
var X2=setFor(p,F),all=innsOf(X2.list);
if(!all.length)return noMatches(p,F,fam,'innings');
var pick=null;
all.forEach(function(y){
if(!pick){pick=y;return;}
if(worst?(y.x.r<pick.x.r||(y.x.r===pick.x.r&& !y.x.no&&pick.x.no)||(y.x.r===pick.x.r&&y.M.n>pick.M.n)):(y.x.r>pick.x.r||(y.x.r===pick.x.r&&y.x.no&& !pick.x.no)))pick=y;
});
var t2=[(worst?'Your lowest score':'Your highest score')+(ft?' '+ft:'')+': '+innText(pick.x)+' '+matchText(p,pick.M)+'.'];
if(worst){
var ducks=all.filter(function(y){return y.x.r===0&& !y.x.no;}).length;
if(ducks>1)t2.push('It\'s one of '+pl(ducks,'duck')+'. I picked the latest.');
var outs=all.filter(function(y){return!y.x.no;});
if(outs.length>=5){var L5=all.slice(-5).map(function(y){return y.x.r+(y.x.no?'*':'');});t2.push('Your last five: '+L5.join(', ')+'.');}
}
return A({family:fam,title:worst?'LOWEST SCORE':'HIGHEST SCORE',big:pick.x.r+(pick.x.no?'*':''),text:t2,since:X2.since,aside:worst&&pick.x.r===0?aside(p,'duck'):null,facts:{runs:pick.x.r,n:pick.M.n}});
}
function totalsFor(p,F){
if(plainF(F))return{T:lineSum(p,F.f,F.l,F.s),since:null,exact:true};
if((F.opp||F.ground)&& !F.f&& !F.l&& !F.s&& !F.lastN&& !F.age){
var map=F.opp?p.stats.vs:p.stats.at,t=isObj(map)?map[F.opp||F.ground]:null;
if(Array.isArray(t)){
var T={m:num(t[0],0),bat:{inns:num(t[1],0),no:num(t[2],0),runs:num(t[3],0)},bowl:{wkts:num(t[4],0),runs:num(t[5],0)}};
T.bat.outs=T.bat.inns-T.bat.no;T.bat.avg=avgOf(T.bat.runs,T.bat.outs);T.bowl.avg=T.bowl.wkts?r2(T.bowl.runs/T.bowl.wkts):null;
var from=num(p.stats.recFrom,0);
return{T:T,since:from>0?'since match '+(from+1)+', when I started keeping sides and grounds':null,exact:true,tally:true};
}
}
var X=setFor(p,F);
return{T:listSum(X.list),since:X.since,exact:false,list:X.list};
}
function batAvg(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),R=totalsFor(p,F),b=R.T.bat;
if(!b.inns)return noMatches(p,F,'bat_avg','innings');
var t=[];
if(b.avg===null)t.push('No average yet'+(ft?' '+ft:'')+': you\'ve never been out. '+pl(b.runs,'run')+' in '+pl(b.inns,'innings','innings')+'.');
else t.push('You average '+d2(b.avg)+(ft?' '+ft:'')+': '+pl(b.runs,'run')+' in '+pl(b.inns,'innings','innings')+', '+pl(b.no,'not out','not outs')+'.');
if(plainF(F)&& !F.f&& !F.l&& !F.s){
var S=senior(p);
if(S&&S.bat.inns&&S.bat.avg!==null&&S.bat.inns<b.inns)t.push('In senior cricket (provincial and up): '+d2(S.bat.avg)+'.');
}
if(F.lastN&&R.list)t.push(F.byInns?'That\'s your last '+pl(innsOf(R.list).length,'innings','innings')+'.':'That\'s your last '+pl(R.list.length,'match','matches')+'.');
var role=str(p.role);
if(/pace|spin/.test(role)&& !/allrounder/.test(role)&& !q.c.bat){
var bw=R.T.bowl;
if(bw&&bw.wkts)t.push('With the ball, your wickets cost '+d2(bw.avg)+' each.');
}
return A({family:'bat_avg',title:'BATTING AVERAGE',big:b.avg===null?'\u2014':d2(b.avg),text:t,since:R.since,aside:aside(p,'avg'),facts:{avg:b.avg,runs:b.runs,inns:b.inns}});
}
function senior(p){
var T=null;
['domestic','A','franchise','international'].forEach(function(l){
var x=lineSum(p,null,l,null);
if(!T){T=x;return;}
T.bat.inns+=x.bat.inns;T.bat.no+=x.bat.no;T.bat.runs+=x.bat.runs;T.bat.bf+=x.bat.bf;
T.bowl.wkts+=x.bowl.wkts;T.bowl.runs+=x.bowl.runs;T.bowl.balls+=x.bowl.balls;T.m+=x.m;
});
T.bat.avg=avgOf(T.bat.runs,T.bat.inns-T.bat.no);
T.bowl.avg=T.bowl.wkts?r2(T.bowl.runs/T.bowl.wkts):null;
return T;
}
function batSr(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),R=totalsFor(p,F),b=R.T.bat;
if(R.tally){var X=setFor(p,F);R={T:listSum(X.list),since:X.since};b=R.T.bat;}
if(!b.inns)return noMatches(p,F,'bat_sr','innings');
if(b.sr===null)return A({family:'bat_sr',title:'STRIKE RATE',big:'\u2014',text:['I don\'t have the balls faced for all of those innings'+(ft?' '+ft:'')+', so I won\'t guess a strike rate.'],since:R.since,facts:{sr:null}});
var t=['Your strike rate'+(ft?' '+ft:'')+' is '+d2(b.sr)+': '+pl(b.runs,'run')+' off '+pl(b.bf,'ball')+'.'];
if(!F.f){
var bits=[];
FMTS.forEach(function(f){var L=lineSum(p,f,F.l,F.s);if(L.bat.bf>0&&f!=='TEST')bits.push(fmtPlural(f,F.l)+' '+d1(L.bat.sr));});
if(bits.length>1&&plainF(F))t.push('By format: '+bits.join(', ')+'.');
}
return A({family:'bat_sr',title:'STRIKE RATE',big:d2(b.sr),text:t,since:R.since,facts:{sr:b.sr}});
}
function batRuns(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),R=totalsFor(p,F),b=R.T.bat;
if(!b.inns)return noMatches(p,F,'bat_runs','innings');
var t=['You\'ve scored '+pl(b.runs,'run')+(ft?' '+ft:'')+' in '+pl(b.inns,'innings','innings')+(b.avg!==null?', at '+d2(b.avg):'')+'.'];
if(plainF(F)&& !F.s&& !F.f&& !F.l){
var cur=lineSum(p,null,null,num(p.season,1)).bat;
if(cur.inns)t.push('This season: '+pl(cur.runs,'run')+'.');
}
var g=goalFor(p,'runs',b.runs);
if(g&&plainF(F)&& !F.f&& !F.l&& !F.s)t.push(g);
return A({family:'bat_runs',title:'RUNS',big:n2(b.runs),text:t,since:R.since,facts:{runs:b.runs}});
}
function batRecent(p,q){
var F=filtersOf(p,q),N=F.lastN||1,X=setFor(p,F);
if(!X.list.length)return noMatches(p,F,'bat_recent','matches');
var ft=filterText(p,F);
if(N===1){
var M=X.list[X.list.length-1];
var t=['Your last match'+(ft?' '+ft:'')+' was '+matchText(p,M)+': '];
var bits=[];
if(M.inns.length)bits.push('you made '+M.inns.map(innText).join(' and '));
else bits.push('you didn\'t bat');
if(M.sp.length)bits.push('took '+figText(M)+(typeof M.wb==='number'?' off '+oversOf(M.wb)+' overs':''));
if(M.ct)bits.push('held '+pl(M.ct,'catch','catches'));
t[0]+=bits.join(', ')+'. The side '+resultWord(M)+(M.res==='N'||M.res==='D'||M.res==='T'?'':'')+'.';
if(M.pm)t.push('Player of the Match.');
return A({family:'bat_recent',title:'LAST MATCH',big:M.inns.length?batText(M):M.sp.length?figText(M):resultWord(M).toUpperCase(),text:t,facts:{n:M.n}});
}
var all=innsOf(X.list),sc=all.map(function(y){return y.x.r+(y.x.no?'*':'');});
var T=listSum(X.list);
var t2=['Your last '+(F.byInns?pl(all.length,'innings','innings'):pl(X.list.length,'match','matches'))+(ft?' '+ft:'')+': '+(sc.length?sc.join(', '):'no innings')+'.'];
if(T.bat.inns)t2.push(pl(T.bat.runs,'run')+(T.bat.avg!==null?' at '+d2(T.bat.avg):'')+(T.bat.sr!==null?', strike rate '+d1(T.bat.sr):'')+'.');
if(T.bowl.inns)t2.push('With the ball: '+pl(T.bowl.wkts,'wicket')+(T.bowl.avg!==null?' at '+d2(T.bowl.avg):'')+'.');
return A({family:'bat_recent',title:'LAST '+X.list.length,big:n2(T.bat.runs)+' RUNS',text:t2,aside:aside(p,'form',N),facts:{runs:T.bat.runs,n:X.list.length}});
}
function oversOf(b){return Math.floor(b/6)+(b%6?'.'+(b%6):'');}
var HOW_NAME={c:'caught',k:'caught behind',b:'bowled',l:'lbw',r:'run out',s:'stumped',w:'hit wicket',o:'out another way',n:'not out'};
function batOut(p,q){
var c=q.c,F=filtersOf(p,q),ft=filterText(p,F);
var want=c.outbowled?'b':c.outlbw?'l':c.outstumped?'s':c.outrunout?'r':c.caughtbehind?'k':c.outcaught?'c':null;
var B=p.book,map={},total=0;
var useBook=isObj(B)&&isObj(B.out)&& !F.opp&& !F.ground&& !F.lastN&& !F.s&& !F.l&& !F.age;
if(useBook){
Object.keys(B.out).forEach(function(f){
if(F.f&&f!==F.f)return;
var O=B.out[f];
Object.keys(isObj(O)?O:{}).forEach(function(h){if(h==='notout')return;var k=HOW_KEY[h]||'o';map[k]=(map[k]||0)+num(O[h],0);total+=num(O[h],0);});
});
}
var since=null;
if(!total){
var X=setFor(p,F),all=innsOf(X.list).filter(function(y){return!y.x.no&&y.x.how;});
all.forEach(function(y){map[y.x.how]=(map[y.x.how]||0)+1;total++;});
since=sinceText(p,X.K,'how')||X.since;
}else if(B.from>1)since='since match '+B.from+', when my book began';
if(!total)return A({family:'bat_out',title:'HOW YOU GET OUT',big:'\u2014',text:['I have no dismissals of yours written down'+(ft?' '+ft:'')+' yet.'],since:since,facts:{total:0}});
var keys=Object.keys(map).sort(function(a,b){return map[b]-map[a];});
if(want){
var nW=(map[want]||0)+(want==='c'?map.k||0:0);
var t=['You\'ve been '+HOW_NAME[want]+' '+pl(nW,'time')+(ft?' '+ft:'')+', out of '+pl(total,'dismissal')+' ('+Math.round(nW*100/total)+'%).'];

var X2=setFor(p,F),lastW=null;
innsOf(X2.list).forEach(function(y){if(y.x.how===want||(want==='c'&&y.x.how==='k'))lastW=y;});
if(lastW)t.push('The last time: '+innText(lastW.x)+' '+matchText(p,lastW.M)+'.');
return A({family:'bat_out',title:upper(HOW_NAME[want]),big:n2(nW),text:t,since:since,facts:{n:nW,total:total}});
}
var parts=keys.slice(0,4).map(function(k){return HOW_NAME[k]+' '+map[k];});
var t2=['Mostly '+HOW_NAME[keys[0]]+': '+pl(map[keys[0]],'time')+' out of '+pl(total,'dismissal')+(ft?' '+ft:'')+'.','The full list: '+parts.join(', ')+'.'];
var nem=topFoe(p,'nem');
if(nem)t2.push(nem.who+' has got you out '+pl(nem.n,'time')+', more than anyone.');
return A({family:'bat_out',title:'HOW YOU GET OUT',big:upper(HOW_NAME[keys[0]]),text:t2,since:since,facts:{top:keys[0],total:total}});
}

function foes(p,which){
var B=p.book,map=B&&isObj(B[which])?B[which]:{};
return Object.keys(map).map(function(k){var x=map[k];return Array.isArray(x)?{who:str(x[0]),n:num(x[1],0),last:num(x[2],0)}:null;})
.filter(function(x){return x&&x.who&&x.n>0;}).sort(function(a,b){return b.n-a.n||b.last-a.last;});
}
function topFoe(p,which){var L=foes(p,which);return L.length?L[0]:null;}
function batBoundary(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),c=q.c,six= !!c.six|| !c.four;
if((c.most||c.best)&&(c.score||c.inn||c.match||c.most)&&six&&p.book&&p.book.bests&&p.book.bests.six){
var list=arr(p.book.bests.six).filter(function(e){return(!F.f||e.f===F.f)&&(!F.l||e.l===F.l);});
var best=null;
list.forEach(function(e){if(!best||num(e.v,0)>num(best.v,0))best=e;});
if(best)return A({family:'bat_boundary',title:'MOST SIXES IN AN INNINGS',big:n2(best.v),text:['Most sixes in one innings'+(ft?' '+ft:'')+': '+best.v+(typeof best.r==='number'?', in a knock of '+best.r+(best.no?'*':''):'')+(best.o?' v '+best.o:'')+(best.s?', '+seasonText(p,best.s):'')+'.'],facts:{six:best.v}});
}
if(plainF(F)){
var T=lineSum(p,F.f,F.l,F.s),n=six?T.bat.sixes:T.bat.fours;
var t=['You\'ve hit '+pl(n,six?'six':'four',six?'sixes':'fours')+(ft?' '+ft:'')+'.'];
if(T.bat.inns)t.push('That\'s one every '+(n?d1(T.bat.bf/n):'\u2014')+' balls.');
if(six&&T.bat.fours)t.push('And '+pl(T.bat.fours,'four')+'.');
return A({family:'bat_boundary',title:six?'SIXES':'FOURS',big:n2(n),text:t,facts:{n:n}});
}
var X=setFor(p,F),k=0,known=0;
X.list.forEach(function(M){if(M.src==='log'){known++;k+=six?M.six:M.four;}});
return A({family:'bat_boundary',title:six?'SIXES':'FOURS',big:known?n2(k):'\u2014',text:[known?pl(k,six?'six':'four',six?'sixes':'fours')+(ft?' '+ft:'')+', from the '+pl(known,'match','matches')+' I have ball-by-ball.':'I only keep sixes and fours as totals, not by side or ground. Ask me for your total.'],facts:{n:known?k:null}});
}
function batFast(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),hundred= !!(q.c.h100||q.c.h150||q.c.h200),kind=hundred?'f100':'f50';
var B=p.book,list=B&&B.bests?arr(B.bests[kind]):[],best=null;
list.forEach(function(e){if((F.f&&e.f!==F.f)||(F.l&&e.l!==F.l))return;if(!best||num(e.b,1e9)<num(best.b,1e9))best=e;});
if(!best){
var R=p.records&&p.records.fastest;
Object.keys(isObj(R)?R:{}).forEach(function(k){
var fl=k.split('|'),s=R[k]&&R[k][kind];
if(!s||(F.f&&fl[0]!==F.f)||(F.l&&fl[1]!==F.l))return;
if(!best||s.balls<best.b)best={b:s.balls,o:s.vs,s:s.season,f:fl[0],l:fl[1]};
});
}
if(!best)return A({family:'bat_fast',title:hundred?'FASTEST HUNDRED':'FASTEST FIFTY',big:'NOT YET',text:['No '+(hundred?'hundred':'fifty')+(ft?' '+ft:'')+' yet, so no fastest one.'],aside:aside(p,hundred?'none100':'none'),facts:{balls:null}});
return A({family:'bat_fast',title:hundred?'FASTEST HUNDRED':'FASTEST FIFTY',big:best.b+' BALLS',text:['Your fastest '+(hundred?'hundred':'fifty')+(ft?' '+ft:'')+': '+pl(best.b,'ball')+(best.o?', v '+best.o:'')+(best.f?' ('+fmtWord(best.f,best.l)+')':'')+(best.s?', '+seasonText(p,best.s):'')+'.'],facts:{balls:best.b}});
}
function batStand(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),B=p.book,c=q.c;
if(!B)return A({family:'bat_stand',title:'PARTNERSHIPS',big:'\u2014',text:['My partnership book is empty.'],facts:{}});
if(c.who||c.best&& /partner/.test(q.norm)|| /partner/.test(q.norm)){
var best=null;
Object.keys(isObj(B.pp)?B.pp:{}).forEach(function(f){
if(F.f&&f!==F.f)return;
Object.keys(B.pp[f]).forEach(function(k){
var x=B.pp[f][k];
if(!Array.isArray(x))return;
if(!best||x[2]>best.runs)best={name:str(x[0]),n:num(x[1],0),runs:num(x[2],0),balls:num(x[3],0),f50:num(x[5],0),f100:num(x[6],0),top:x[8]};
});
});
if(!best)return A({family:'bat_stand',title:'BEST PARTNER',big:'\u2014',text:['No partnerships of yours in my book yet.'],facts:{}});
return A({family:'bat_stand',title:'BEST PARTNER',big:upper(best.name),text:['Your best partner'+(ft?' '+ft:'')+' is '+best.name+': '+pl(best.runs,'run')+' together in '+pl(best.n,'stand')+(best.f100?', '+pl(best.f100,'hundred stand'):'')+(best.f50?', '+pl(best.f50,'fifty stand'):'')+'.',best.top?'Your best together: '+best.top[0]+(best.top[1]?'*':'')+' for the '+ordinal(num(best.top[2],1)).toLowerCase()+' wicket.':''],facts:{name:best.name,runs:best.runs}});
}
var top=null;
arr(B.ps).forEach(function(e){if((F.f&&e.f!==F.f)||(F.l&&e.l!==F.l)||(F.s&&e.s!==F.s))return;if(!top||num(e.v,0)>num(top.v,0))top=e;});
var stands=0,h=0,f=0;
Object.keys(isObj(B.pt)?B.pt:{}).forEach(function(k){var fl=k.split('|'),t=B.pt[k];if((F.f&&fl[0]!==F.f)||(F.l&&fl[1]!==F.l))return;stands+=num(t[0],0);f+=num(t[1],0);h+=num(t[2],0);});
if(!top)return A({family:'bat_stand',title:'PARTNERSHIPS',big:'\u2014',text:['No partnerships of yours in my book'+(ft?' '+ft:'')+' yet.'],facts:{}});
var t=['Your biggest partnership'+(ft?' '+ft:'')+': '+top.v+(top.u?'*':'')+' with '+top.p+' for the '+ordinal(num(top.w,1)).toLowerCase()+' wicket'+(top.o?', v '+top.o:'')+(top.s?', '+seasonText(p,top.s):'')+'.'];
if(stands&& !F.s)t.push('In all: '+pl(stands,'stand')+', '+pl(h,'hundred stand')+' and '+pl(f,'fifty stand')+'.');
return A({family:'bat_stand',title:'BIGGEST PARTNERSHIP',big:n2(top.v),text:t,since:B.from>1?'since match '+B.from+', when my book began':null,facts:{runs:top.v,stands:stands}});
}
function batOrder(p){
var v=null;
try{v=Pro()&&typeof Pro().batting==='function'?Pro().batting(p):null;}catch(e){v=null;}
var last=null,S=p.stats;
arr(S&&S.log).forEach(function(e){if(e&&e.bat&&e.bat.pos)last=e;});
var t=[];
if(last)t.push('Last match you batted at number '+last.bat.pos+', v '+last.opp+'.');
var counts={};
arr(S&&S.log).forEach(function(e){if(e&&e.bat&&e.bat.pos)counts[e.bat.pos]=(counts[e.bat.pos]||0)+1;});
var ks=Object.keys(counts).sort(function(a,b){return counts[b]-counts[a];});
if(ks.length>1)t.push('Over your last '+pl(arr(S.log).length,'match','matches')+': '+ks.slice(0,3).map(function(k){return'number '+k+' '+pl(counts[k],'time');}).join(', ')+'.');
if(v&&v.line)t.push(str(v.line));
else if(v&&v.text)t.push(str(v.text));
t.push('You can say where you want to bat at any time, in CAREER PLANS.');
return A({family:'bat_order',title:'WHERE YOU BAT',big:last?'NO. '+last.bat.pos:'\u2014',text:t,facts:{pos:last?last.bat.pos:null}});
}


function spellsOf(list){var out=[];list.forEach(function(M){if(M.sp.length)out.push(M);});return out;}
function bowlLast(p,q,first){
var F=filtersOf(p,q),mk=bowlMarkOf(q),fam=first?'bowl_first':'bowl_last',ft=filterText(p,F);
if(!mk)return bowlCount(p,q);
var X=setFor(p,F),sp=spellsOf(X.list),hits=sp.filter(function(M){return spellHit(M,mk);});
if(mk.hat){var hits2=X.list.filter(function(M){return M.nb.indexOf('hat')>=0;});hits=hits2;}
if(!sp.length&& !mk.hat)return A({family:fam,title:(first?'FIRST ':'LAST ')+upper(mk.label),big:'NOT YET',text:['You haven\'t bowled'+(ft?' '+ft:'')+' yet, as far as my book goes.'],since:X.since,facts:{found:false}});
if(!hits.length){
var bb=null;
sp.forEach(function(M){M.sp.forEach(function(w){if(!bb||w.w>bb.w.w||(w.w===bb.w.w&&w.r<bb.w.r))bb={M:M,w:w};});});
return A({family:fam,title:(first?'FIRST ':'LAST ')+upper(mk.label),big:'NOT YET',text:['No '+mk.label+(ft?' '+ft:'')+' yet.',bb&& !mk.any?'Your best: '+bb.w.w+'/'+bb.w.r+' '+matchText(p,bb.M)+'.':''],since:X.since,aside:aside(p,'none'),facts:{found:false}});
}
var M=first?hits[0]:hits[hits.length-1];
var t=[cap1((first?'your first ':'your last ')+mk.label)+': '+(M.sp.length?figText(M)+' ':'')+matchText(p,M)+'.'];
if(!first)t.push('That was '+agoText(p,M)+'.');
if(first&&hits.length>1)t.push('You\'ve had '+pl(hits.length,mk.any?'match with a wicket':mk.label,mk.any?'matches with a wicket':mk.pl)+(ft?' '+ft:'')+' since I started counting.');
return A({family:fam,title:(first?'FIRST ':'LAST ')+upper(mk.label),big:(M.sp.length?figText(M)+' ':'')+'v '+upper(M.o),text:t,since:X.since,aside:aside(p,'wkt',M.n),facts:{found:true,n:M.n,count:hits.length}});
}
function bowlCount(p,q){
var F=filtersOf(p,q),mk=bowlMarkOf(q),ft=filterText(p,F),c=q.c;
if(c.maiden){
var T0=lineSum(p,F.f,F.l,F.s);
return A({family:'bowl_count',title:'MAIDENS',big:n2(T0.bowl.maidens),text:['You\'ve bowled '+pl(T0.bowl.maidens,'maiden')+(ft?' '+ft:'')+', in '+pl(Math.floor(T0.bowl.balls/6),'over')+'.'],facts:{n:T0.bowl.maidens}});
}
if(mk.hat){
var cnt=p.book&&isObj(p.book.cnt)?p.book.cnt:{},nh=0;
Object.keys(cnt).forEach(function(k){if(/^hat/.test(k))nh+=num(cnt[k],0);});
var X0=setFor(p,F),listH=X0.list.filter(function(M){return M.nb.indexOf('hat')>=0;});
nh=Math.max(nh,listH.length);
if(!plainF(F)||F.f||F.l||F.s)nh=listH.length;
return A({family:'bowl_count',title:'HAT-TRICKS',big:n2(nh),text:[nh?'You\'ve taken '+pl(nh,'hat-trick')+(ft?' '+ft:'')+'.'+(listH.length?' The last: '+matchText(p,listH[listH.length-1])+'.':''):'No hat-trick'+(ft?' '+ft:'')+' yet. Two in a row is the hard part. Then three.'],since:X0.since,facts:{count:nh}});
}
var n,since=null;
if(plainF(F)&&(mk.id==='w5'||mk.id==='w3'||mk.id==='w10')){
var T=lineSum(p,F.f,F.l,F.s);
n=mk.id==='w5'?T.bowl.w5:mk.id==='w10'?T.bowl.w10:T.bowl.w3+T.bowl.w5;
}else{
var X=setFor(p,F);
n=spellsOf(X.list).filter(function(M){return spellHit(M,mk);}).length;
since=X.since;
}
var t=[n?'You\'ve taken '+pl(n,mk.label,mk.pl)+(ft?' '+ft:'')+'.':'No '+mk.pl+(ft?' '+ft:'')+' yet.'];
if(mk.id==='w3')t.push('That counts every haul of three or more.');
return A({family:'bowl_count',title:upper(mk.pl),big:n2(n),text:t,since:since,aside:n?aside(p,'wkt',mk.id):null,facts:{count:n}});
}
function bowlWkts(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),R=totalsFor(p,F),b=R.T.bowl;
if(!b.wkts&& !(b.balls>0)&& !b.inns)return A({family:'bowl_wkts',title:'WICKETS',big:'0',text:['No wickets'+(ft?' '+ft:'')+' yet. You have to be given the ball first.'],since:R.since,facts:{wkts:0}});
var t=['You\'ve taken '+pl(b.wkts,'wicket')+(ft?' '+ft:'')+(b.avg!==null?' at '+d2(b.avg)+' each':'')+'.'];
if(plainF(F)&& !F.s&& !F.f&& !F.l){var cur=lineSum(p,null,null,num(p.season,1)).bowl;if(cur.wkts)t.push('This season: '+pl(cur.wkts,'wicket')+'.');var g=goalFor(p,'wkts',b.wkts);if(g)t.push(g);}
return A({family:'bowl_wkts',title:'WICKETS',big:n2(b.wkts),text:t,since:R.since,aside:b.wkts?aside(p,'wkt','all'):null,facts:{wkts:b.wkts}});
}
function bowlRate(p,q,kind){
var F=filtersOf(p,q),ft=filterText(p,F),R=totalsFor(p,F);
if(R.tally&&kind!=='avg'){var X=setFor(p,F);R={T:listSum(X.list),since:X.since};}
var b=R.T.bowl,fam='bowl_'+kind;
if(!b.wkts&& !b.balls&& !b.runs)return A({family:fam,title:kind==='econ'?'ECONOMY':kind==='sr'?'BOWLING STRIKE RATE':'BOWLING AVERAGE',big:'\u2014',text:['You haven\'t bowled'+(ft?' '+ft:'')+' yet, as far as my book goes.'],since:R.since,facts:{}});
var t,big;
if(kind==='avg'){big=b.avg===null?'\u2014':d2(b.avg);t=[b.avg===null?'No wickets'+(ft?' '+ft:'')+', so no average yet: '+pl(b.runs,'run')+' conceded.':'Your wickets cost '+d2(b.avg)+' each'+(ft?' '+ft:'')+': '+pl(b.wkts,'wicket')+' for '+pl(b.runs,'run')+'.'];}
else if(kind==='econ'){big=b.econ===null?'\u2014':d2(b.econ);t=[b.econ===null?'I don\'t have the overs for all of those spells, so I won\'t guess.':'You go for '+d2(b.econ)+' an over'+(ft?' '+ft:'')+': '+pl(b.runs,'run')+' off '+oversOf(b.balls)+' overs.'];}
else{big=b.sr===null?'\u2014':d1(b.sr);t=[b.sr===null?'No strike rate yet'+(ft?' '+ft:'')+'.':'A wicket every '+d1(b.sr)+' balls'+(ft?' '+ft:'')+'.'];}
if(kind==='econ'&& !F.f&&plainF(F)){
var bits=[];
FMTS.forEach(function(f){var L=lineSum(p,f,F.l,F.s);if(L.bowl.balls>0)bits.push(fmtPlural(f,F.l)+' '+d2(L.bowl.econ));});
if(bits.length>1)t.push('By format: '+bits.join(', ')+'.');
}
return A({family:fam,title:kind==='econ'?'ECONOMY':kind==='sr'?'BOWLING STRIKE RATE':'BOWLING AVERAGE',big:big,text:t,since:R.since,facts:{avg:b.avg,econ:b.econ,sr:b.sr,wkts:b.wkts}});
}
function bowlBest(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),c=q.c,worst= !!c.worst;
if(!worst&&plainF(F)&& !(c.match&&F.f==='TEST')){
var T=lineSum(p,F.f,F.l,F.s);
if(T.bowl.bbR===null)return A({family:'bowl_best',title:'BEST BOWLING',big:'\u2014',text:['You haven\'t bowled'+(ft?' '+ft:'')+' yet, as far as my book goes.'],facts:{}});
var X=setFor(p,F),hit=null;
spellsOf(X.list).forEach(function(M){M.sp.forEach(function(w){if(w.w===T.bowl.bbW&&w.r===T.bowl.bbR)hit=M;});});
var t=['Your best bowling'+(ft?' '+ft:'')+': '+T.bowl.bbW+'/'+T.bowl.bbR+(hit?' '+matchText(p,hit):'')+'.'];
if(T.bowl.w5)t.push('You\'ve got '+pl(T.bowl.w5,'five-for')+' in all.');
return A({family:'bowl_best',title:'BEST BOWLING',big:T.bowl.bbW+'/'+T.bowl.bbR,text:t,aside:aside(p,'wkt','best'),facts:{w:T.bowl.bbW,r:T.bowl.bbR}});
}
var X2=setFor(p,F),pick=null;
spellsOf(X2.list).forEach(function(M){M.sp.forEach(function(w){
if(!pick){pick={M:M,w:w};return;}
var better=w.w>pick.w.w||(w.w===pick.w.w&&w.r<pick.w.r);
var worse=w.r-w.w*25>pick.w.r-pick.w.w*25;
if(worst?worse:better)pick={M:M,w:w};
});});
if(!pick)return A({family:'bowl_best',title:worst?'WORST BOWLING':'BEST BOWLING',big:'\u2014',text:['You haven\'t bowled'+(ft?' '+ft:'')+' yet, as far as my book goes.'],since:X2.since,facts:{}});
return A({family:'bowl_best',title:worst?'WORST BOWLING':'BEST BOWLING',big:pick.w.w+'/'+pick.w.r,text:[(worst?'Your most expensive day':'Your best bowling')+(ft?' '+ft:'')+': '+pick.w.w+'/'+pick.w.r+' '+matchText(p,pick.M)+'.'],since:X2.since,aside:worst?'Everybody has one. I don\'t underline it.':null,facts:{w:pick.w.w,r:pick.w.r}});
}
function bowlStreak(p,q,drought){
var F=filtersOf(p,q),mk=bowlMarkOf(q)||{id:'w1',min:1,label:'wicket',pl:'wickets',any:1},ft=filterText(p,F),fam=drought?'bowl_drought':'bowl_streak';
var X=setFor(p,F),sp=spellsOf(X.list);
if(!sp.length)return A({family:fam,title:'IN A ROW',big:'\u2014',text:['You haven\'t bowled'+(ft?' '+ft:'')+' yet, as far as my book goes.'],since:X.since,facts:{}});
var flags=sp.map(function(M){return spellHit(M,mk);}),what=mk.any?'matches with a wicket':mk.pl;
if(drought){
var R0=longestRun(flags.map(function(f){return!f;}));
var lastHit= -1;for(var i=flags.length-1;i>=0;i--)if(flags[i]){lastHit=i;break;}
var t0=lastHit<0?['No '+mk.label+' yet'+(ft?' '+ft:'')+': '+pl(sp.length,'match','matches')+' with the ball and counting.']:R0.now?['It\'s '+pl(R0.now,'match','matches')+' with the ball since your last '+mk.label+(ft?' '+ft:'')+' ('+matchText(p,sp[lastHit])+').']:['No drought: you took '+(mk.any?'a wicket':'one')+' in your last match with the ball.'];
if(R0.best>R0.now&&R0.best>1)t0.push('Your longest wait: '+pl(R0.best,'match','matches')+'.');
return A({family:fam,title:'SINCE YOUR LAST '+upper(mk.label),big:n2(lastHit<0?sp.length:R0.now),text:t0,since:X.since,aside:R0.now>=4?aside(p,'drought'):null,facts:{now:R0.now,longest:R0.best}});
}
var R=longestRun(flags),t=[];
if(!R.best)t.push('No '+what+(ft?' '+ft:'')+' yet.');
else{
t.push('Your longest run of '+what+(ft?' '+ft:'')+': '+pl(R.best,'match','matches')+' in a row ('+sp.slice(R.start,R.end+1).map(figText).join(', ')+'), '+(sp[R.start].s===sp[R.end].s?seasonText(p,sp[R.start].s):'seasons '+sp[R.start].s+' to '+sp[R.end].s)+'.');
t.push(R.now?'Right now you\'re on '+R.now+'.':'Right now the run is at nought.');
}
return A({family:fam,title:upper(what)+' IN A ROW',big:n2(R.best),text:t,since:X.since,aside:R.best>=3?aside(p,'streak'):null,facts:{longest:R.best,now:R.now}});
}
function bowlRecent(p,q){
var F=filtersOf(p,q),N=F.lastN||5,X=setFor(p,F),sp=spellsOf(X.list).slice(-N),ft=filterText(p,F);
if(!sp.length)return A({family:'bowl_recent',title:'RECENT SPELLS',big:'\u2014',text:['No spells of yours'+(ft?' '+ft:'')+' in my book yet.'],facts:{}});
var T=listSum(sp);
return A({family:'bowl_recent',title:'LAST '+sp.length+' SPELLS',big:T.bowl.wkts+' WKTS',text:['Your last '+pl(sp.length,'match','matches')+' with the ball'+(ft?' '+ft:'')+': '+sp.map(figText).join(', ')+'.',T.bowl.avg!==null?pl(T.bowl.wkts,'wicket')+' at '+d2(T.bowl.avg)+(T.bowl.econ!==null?', '+d2(T.bowl.econ)+' an over':'')+'.':''],since:X.since,facts:{wkts:T.bowl.wkts}});
}
function bowlBunny(p){
var b=topFoe(p,'bun');
if(!b)return A({family:'bowl_bunny',title:'YOUR BUNNY',big:'\u2014',text:['Nobody has fallen to you more than once yet. Keep at it.'],facts:{}});
var B=p.book,list=foes(p,'bun').slice(0,3);
return A({family:'bowl_bunny',title:'YOUR BUNNY',big:upper(b.who),text:[b.who+': you\'ve had {own.him} out '+pl(b.n,'time')+'.',list.length>1?'Then '+list.slice(1).map(function(x){return x.who+' ('+x.n+')';}).join(', ')+'.':''],since:B.from>1?'since match '+B.from+', when my book began':null,aside:'I don\'t tell them. It\'s not my place.',facts:{who:b.who,n:b.n}});
}


function fieldCatch(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),c=q.c;
if((c.most||c.best)&&c.match){
var X0=setFor(p,F),pick=null;
X0.list.forEach(function(M){if(M.ct&&(!pick||M.ct>pick.ct))pick=M;});
var bk=p.book&&p.book.bests?arr(p.book.bests.ct):[],bb=null;
bk.forEach(function(e){if((!F.f||e.f===F.f)&&(!F.l||e.l===F.l)&&(!bb||e.v>bb.v))bb=e;});
if(bb&&(!pick||bb.v>pick.ct))return A({family:'field_catch',title:'MOST CATCHES IN A MATCH',big:n2(bb.v),text:['Most catches in a match'+(ft?' '+ft:'')+': '+bb.v+(bb.o?', v '+bb.o:'')+(bb.s?', '+seasonText(p,bb.s):'')+'.'],facts:{n:bb.v}});
if(!pick)return A({family:'field_catch',title:'CATCHES',big:'0',text:['No catches'+(ft?' '+ft:'')+' in my book yet.'],facts:{n:0}});
return A({family:'field_catch',title:'MOST CATCHES IN A MATCH',big:n2(pick.ct),text:['Most catches in a match'+(ft?' '+ft:'')+': '+pick.ct+', '+matchText(p,pick)+'.'],since:X0.since,facts:{n:pick.ct}});
}
if(c.last||c.when||c.first){
var X=setFor(p,F),ms=X.list.filter(function(M){return M.ct>0;});
if(!ms.length)return A({family:'field_catch',title:'CATCHES',big:'0',text:['No catches'+(ft?' '+ft:'')+' in my book yet.'],since:X.since,facts:{n:0}});
var M=c.first?ms[0]:ms[ms.length-1];
return A({family:'field_catch',title:c.first?'FIRST CATCH':'LAST CATCH',big:'v '+upper(M.o),text:[(c.first?'Your first catch in my book: ':'Your last catch: ')+matchText(p,M)+(M.ct>1?' (you took '+M.ct+' that day)':'')+'.',c.first?'':'That was '+agoText(p,M)+'.'],since:X.since,facts:{n:M.n}});
}
var R=totalsFor(p,F),T=R.T,n=num(T.ct,0);
if(R.tally){var X2=setFor(p,F);n=listSum(X2.list).ct;R.since=X2.since;}
var t=['You\'ve held '+pl(n,'catch','catches')+(ft?' '+ft:'')+(T.m?' in '+pl(T.m,'match','matches'):'')+'.'];
if(plainF(F)&&T.dr)t.push('And dropped '+pl(T.dr,'one','some').replace(/^(\d+) some$/,'$1')+'.');
return A({family:'field_catch',title:'CATCHES',big:n2(n),text:t,since:R.since,facts:{n:n}});
}
function fieldKeep(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),T=lineSum(p,F.f,F.l,F.s);
if(!T.km&& !T.st)return A({family:'field_keep',title:'KEEPING',big:'\u2014',text:['You haven\'t kept wicket'+(ft?' '+ft:'')+' in a match I\'ve written down.'+(/keep/.test(str(p.role))?'':' The gloves are someone else\'s job.')],facts:{st:0}});
return A({family:'field_keep',title:'KEEPING',big:n2(T.st)+' ST',text:['Behind the stumps'+(ft?' '+ft:'')+': '+pl(T.km,'match','matches')+' with the gloves, '+pl(T.st,'stumping')+', '+pl(T.ct,'catch','catches')+' in all.',T.km?pl(T.by,'bye')+' let through: '+d1(T.by/T.km)+' a match.':''],facts:{st:T.st,km:T.km}});
}
function fieldRunout(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),T=lineSum(p,F.f,F.l,F.s);
var t=['You\'ve run out '+pl(T.ro,'batter')+(ft?' '+ft:'')+(T.dh?', '+pl(T.dh,'with a direct hit','with direct hits').replace(/^(\d+) with/,'$1 of them with'):'')+'.'];
var X=setFor(p,F),last=null;X.list.forEach(function(M){if(M.ro)last=M;});
if(last)t.push('The last one: '+matchText(p,last)+'.');
return A({family:'field_runout',title:'RUN OUTS',big:n2(T.ro),text:t,facts:{n:T.ro}});
}
function fieldDrop(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),T=lineSum(p,F.f,F.l,F.s);
var tot=T.ct+T.dr;
return A({family:'field_drop',title:'DROPPED CATCHES',big:n2(T.dr),text:[T.dr?'You\'ve put down '+pl(T.dr,'catch','catches')+(ft?' '+ft:'')+' and held '+T.ct+'.':'No drops'+(ft?' '+ft:'')+' in my book. '+pl(T.ct,'catch','catches')+' held.',tot?'That\'s '+Math.round(T.ct*100/tot)+'% held.':''],aside:T.dr?'I write them in pencil. Lightly.':null,facts:{dr:T.dr,ct:T.ct}});
}


function captain(p){
var C=isObj(p.captaincy)?p.captaincy:null,rec=call('ProCaptain','record',[p],null),roles=C&&isObj(C.roles)?Object.keys(C.roles).map(function(k){return C.roles[k];}):[];
var now=roles.filter(function(r){return r&& !r.until;});
if(!rec|| !num(rec.m,0)){
var t0=['You haven\'t captained a side yet.'];
t0.push('The armband goes to a senior {own.man} the dressing room backs: keep scoring, keep winning, keep the team on side.');
var rel=p.stories&&p.stories.rel;
if(rel&&typeof rel.team==='number')t0.push('The dressing room rates you '+Math.round(rel.team)+' out of 100 right now.');
return A({family:'captain',title:'CAPTAINCY',big:'NOT YET',text:t0,facts:{m:0}});
}
var pct=Math.round(num(rec.w,0)*100/Math.max(1,rec.m));
var t=['As captain: '+pl(rec.m,'match','matches')+', '+rec.w+' won, '+rec.l+' lost'+(rec.d?', '+rec.d+' drawn':'')+(rec.t?', '+rec.t+' tied':'')+'. That\'s '+pct+'% won.'];
if(now.length)t.push('You captain '+now.map(function(r){return r.teamName||r.team;}).join(' and ')+' now.');
return A({family:'captain',title:'CAPTAINCY',big:rec.w+'-'+rec.l,text:t,aside:aside(p,'team'),facts:rec});
}
function moneyA(p,q){
var E=isObj(p.economy)?p.economy:null,bal=E?num(E.bal,0):num(p.earnings,0),life=num(p.earnings,0);
var t=['You\'ve got '+money(bal)+' in the bank.','You\'ve earned '+money(life)+' in your career.'];
var cur=E&&arr(E.hist).filter(function(h){return h&&h.s===num(p.season,1);})[0];
var inc=cur&&isObj(cur.i)?Object.keys(cur.i).reduce(function(a,k){return a+num(cur.i[k],0);},0):0;
if(inc)t.push('This season so far: '+money(inc)+' in.');
if(q.c.need||q.c.plus)t.push('More money: play higher up (the match fees grow with the level), win (a bonus every win), be Player of the Match, sign a bat deal, and ask for a better contract when the offers come at the season\'s end.');
if(q.c.when)t.push('Match fees and bonuses come in after every match. Salaries are paid at the season\'s end.');
return A({family:'money',title:'MONEY',big:money(bal),text:t,aside:aside(p,'money'),facts:{bal:bal,earned:life}});
}
function moneySeason(p,q){
var E=isObj(p.economy)?p.economy:null,H=E?arr(E.hist):[],c=q.c;
var rows=H.map(function(h){var inc=isObj(h.i)?Object.keys(h.i).reduce(function(a,k){return a+num(h.i[k],0);},0):0;return{s:h.s,inc:inc,i:h.i||{}};});
if(!rows.length){
arr(p.history).forEach(function(h){if(h&&typeof h.earnings==='number')rows.push({s:h.season,inc:h.earnings,i:{}});});
}
if(!rows.length)return moneyA(p,q);
if(c.best||c.most){
var best=rows.slice().sort(function(a,b){return b.inc-a.inc;})[0];
return A({family:'money_season',title:'BEST PAYDAY',big:money(best.inc),text:['Your best season for money: '+seasonText(p,best.s)+', '+money(best.inc)+' in.'],facts:{s:best.s,inc:best.inc}});
}
var s=typeof q.sl.season==='number'?q.sl.season:c.lastseason?num(p.season,1)-1:num(p.season,1);
var row=rows.filter(function(r){return r.s===s;})[0];
if(!row)return A({family:'money_season',title:'MONEY',big:'\u2014',text:['I have nothing in the books for '+seasonText(p,s)+'.'],facts:{}});
var parts=Object.keys(row.i).filter(function(k){return num(row.i[k],0)>0;}).sort(function(a,b){return row.i[b]-row.i[a];}).map(function(k){return k+' '+money(row.i[k]);});
return A({family:'money_season',title:'MONEY · SEASON '+s,big:money(row.inc),text:[(s===num(p.season,1)?'This season':cap1(seasonText(p,s)))+': '+money(row.inc)+' in.',parts.length?'Where it came from: '+parts.join(', ')+'.':''],aside:aside(p,'money',s),facts:{s:s,inc:row.inc}});
}
function contractA(p){
var C=isObj(p.contracts)?p.contracts:{},live=[];
['central','franchise','domestic','club'].forEach(function(k){var x=C[k];if(isObj(x)&&x.team&&(x.until===null||x.until===undefined||num(x.until,0)>=num(p.season,1)))live.push({k:k,x:x});});
if(!live.length)return A({family:'contract',title:'CONTRACTS',big:'NONE',text:['No contract on the books right now.'+(p.stage==='school'?' You\'re at school: the clubs come at the season\'s end.':'')],facts:{n:0}});
var t=live.map(function(y){
var x=y.x;
return(x.teamName||x.team)+': '+(x.salary?money(x.salary)+' a season':'no salary')+(x.until?', until the end of '+seasonText(p,x.until):'')+(x.perk?'. Perk: '+x.perk:'')+'.';
});
var offers=arr(p.offers).length;
if(offers)t.push(pl(offers,'offer')+' on the table: see OFFERS.');
return A({family:'contract',title:'CONTRACTS',big:upper(live[0].x.teamName||live[0].x.team),text:t,facts:{n:live.length}});
}
function batDeal(p){
var E=isObj(p.economy)?p.economy:null,d=E&&E.deal;
if(d&&isObj(d)){
var name=call('ProEconomy','brandName',[d.brand],null)||upper(d.brand);
return A({family:'batdeal',title:'BAT DEAL',big:upper(name),text:['You\'re with '+name+': '+money(num(d.fee,0))+' a season'+(d.until?', until the end of '+seasonText(p,d.until):'')+'.',arr(d.conds).length?'Their conditions: '+arr(d.conds).map(function(x){return str(x.text);}).join('; ')+'.':''],facts:{brand:d.brand}});
}
var n=E?arr(E.offers).length:0;
return A({family:'batdeal',title:'BAT DEAL',big:n?n+' OFFER'+(n>1?'S':''):'NONE',text:[n?'No bat deal yet, but '+pl(n,'offer is','offers are')+' waiting in MONEY.':'No bat deal yet. The bat makers want runs and a bit of fame first.'],facts:{offers:n}});
}
function formA(p){
var st=call('ProForm','state',[p],null),f=Math.round(num(p.form,50)),band=call('ProForm','band',[f],null);
var t=['Your form is '+f+' out of 100'+(band?': '+str(band.label||band.word).toUpperCase():'')+'.'];
if(st&&st.trend)t.push(st.trend==='up'?'It\'s going up.':st.trend==='down'?'It\'s going down.':'It\'s holding steady.');
var K=matches(p),last5=K.list.slice(-5),bits=last5.map(function(M){return(M.inns.length?batText(M):'')+(M.sp.length?(M.inns.length?', ':'')+figText(M):'')||'DNB';});
if(bits.length)t.push('Your last '+bits.length+': '+bits.join(' · ')+'.');
return A({family:'form',title:'FORM',big:band?upper(band.label||band.word):String(f),text:t,aside:aside(p,'form'),facts:{form:f,band:band?band.id:null}});
}
function injuryA(p,q){

var FS=isObj(p.formState)?p.formState:{},log=arr(FS.log),out=call('ProForm','absence',[p],null),carry=out?null:call('ProForm','carrying',[p],null);
var t=[],cur= !!out;
if(out){
var j=out.injury||{},left=num(out.left,0);
t.push('You\'re injured: '+(str(j.label)||str(j.kind)||'an injury').toLowerCase()+'. '+(left>0?'Out for about '+pl(left,'more match','more matches')+'.':'Nearly back.'));
t.push('Rehab on the hub helps: by the book, or push it to be back sooner.');
}else if(carry)t.push('You\'re playing with '+str(carry.label||carry.kind).toLowerCase()+(carry.says?': '+str(carry.says).replace(/\.?$/,'.'):'.'));
else t.push('You\'re fit.');
if(log.length){
var missed=log.reduce(function(a,x){return a+num(x.missed,0);},0),last=log[log.length-1];
t.push(pl(log.length,'injury','injuries')+' in your career, '+pl(missed,'match','matches')+' missed.');
var lab=labelOfInj(p,last);
t.push('The last: '+lab+', '+seasonText(p,num(last.season,1))+'.');
}else t.push('Not one injury in your career so far.');
return A({family:'injury',title:'FITNESS',big:cur?'INJURED':carry?'STILL SORE':'FIT',text:t,aside:log.length?aside(p,'injury'):'Touch wood. I\'m touching the scorebox.',facts:{injured:cur,count:log.length}});
}
function labelOfInj(p,x){
var FS=p.formState||{},lab='';
arr(FS.moments).forEach(function(m){if(m&&m.inj===x.id&&m.label)lab=m.label;});
return(lab||str(x.kind)||'an injury').toLowerCase();
}
var SKILL_NAME={timing:'timing',power:'power',placement:'placement',vsPace:'against pace',vsSpin:'against spin',temperament:'temperament',catching:'catching',
accuracy:'accuracy',pace:'pace',movement:'movement',variation:'variation',stamina:'stamina',keeping:'keeping',turn:'turn',running:'running',fielding:'fielding'};
function ratingsA(p,q){
var R=Pro(),o=R&&typeof R.ovr==='function'?R.ovr(p):null,rt=isObj(p.ratings)?p.ratings:{};
var keys=Object.keys(rt).filter(function(k){return typeof rt[k]==='number';});
var role=p.role,PD=TC.ProData,w=PD&&PD.ROLES&&PD.ROLES[role]?PD.ROLES[role].weights:null;
if(w)keys=keys.filter(function(k){return has(w,k);});
keys.sort(function(a,b){return rt[b]-rt[a];});
var t=['Your overall rating is '+(o===null?'\u2014':Math.round(o))+'.'];
if(keys.length)t.push('Best: '+(SKILL_NAME[keys[0]]||keys[0])+' '+Math.round(rt[keys[0]])+'. Weakest that matters: '+(SKILL_NAME[keys[keys.length-1]]||keys[keys.length-1])+' '+Math.round(rt[keys[keys.length-1]])+'.');
var sp=num(p.points,0),bank=sp?call('Pro','pointsBank',[p],null):null;

if(sp&&bank&&bank.idle)t.push(pl(sp,'skill point')+' banked.'+(bank.line?' '+bank.line:''));
else if(sp)t.push(pl(sp,'skill point')+' waiting to be spent in SKILLS.');
var L=p.legend&&num(p.legend.best,0);
if(L&&o!==null&&L>Math.round(o))t.push('Your best was '+L+'.');
return A({family:'ratings',title:'RATINGS',big:'OVR '+(o===null?'\u2014':Math.round(o)),text:t,facts:{ovr:o,points:sp}});
}
function ageA(p){
var b=call('ProCare','birthday',[p],null);
var t=['You\'re '+num(p.age,0)+'. This is your '+ordinal(num(p.season,1))+' season.'];
if(b&&b.long)t.push('Your birthday is '+b.long+'.');

var rl=retireLine(p);
if(rl&& !p.retired&&num(p.age,0)>=26)t.push(rl);
return A({family:'age',title:'AGE',big:String(num(p.age,0)),text:t,facts:{age:num(p.age,0)}});
}

function retireLine(p){
var R=call('ProStories','retireAges',[p],null);
if(!R)return'';
var age=num(p&&p.age,0),t=age<R.fmt?'From '+R.fmt+', CAREER PLANS lets you retire from one format. ':'';
t+='Retiring altogether: at a season\'s end the game asks IS IT TIME? at '+R.full+', or from '+R.form+' if your form or ratings fall away, or from '+R.injury+' after a serious injury.';
if(R.push)t+=' That is '+pl(R.push,'season')+' later than usual, for the '+(R.push===1?'format':'formats')+' you have left.';

if(R.body)t+=' At '+R.body+', your body decides: that season is your last.';
return t;
}






var LATE_NAV= /(^| )(where|screen|tile|page|menu|button|take me|show me|open|find)( |$)/;
var LATE_HOW= /^ (how (to|do i|can i|should i|would i|do you)|can i|could i|should i|what should i|is it possible) /;

function lateFamily(q){
var raw=' '+nameWords(q.text).join(' ')+' ';
if(LATE_NAV.test(raw)||LATE_HOW.test(raw)|| / (teach|nets) /.test(raw))return null;

if(!/ (what|whats|which|who|whos|how|have|has|had|did|do|does|is|are|am|my|ticked|done|left) /.test(raw))return null;
if(/ (alfie|alfies|millie|millies|heir) /.test(raw))return'heir';


if(HEIR_ASK.test(raw))return'heir';
if(/ (dream|dreams|bucket|bucketlist) /.test(raw))return'dreams';
if(/ (setback|setbacks|knockback|knockbacks) /.test(raw))return'setbacks';
if((/ (partner|wife|girlfriend|boyfriend|husband|married|family|mum|mom|dad|mother|father|parents) /.test(raw)&& !/ (batting|bowling|opening) partners? /.test(raw))|| / first coach /.test(raw))return'family';
if(/ (pace|speed|ratings?|skills?|body|stamina|power|reflexes) (is |are )?(dropping|dropped|falling|fallen|declining|going down|getting worse|slowing)/.test(raw)||
/ getting (worse|old|older|slower) / .test(raw)|| / (worse|slower|declining) with age / .test(raw)|| / (old age|ageing|aging|decline) /.test(raw))return'decline';
return null;
}
var HEIR_KID= / (my|have (a|any)?) ?(daughter|daughters|son|sons|child|children|kid|kids) /;
var HEIR_GEN= / (next generation|next gen) /;
var HEIR_ASK= / ((my|have (a|any)?) ?(daughter|daughters|son|sons|child|children|kid|kids)|the kid|next generation|next gen) /;
function heirA(p,q){





var raw=q&&q.text?' '+nameWords(q.text).join(' ')+' ':'',lead=null;
if(HEIR_GEN.test(raw))lead='THE NEXT GENERATION comes after you retire: in the Hall of Fame, NEXT GENERATION starts a new career for one of your family, at your hometown club.';
else if(HEIR_KID.test(raw))lead='You have no children in my book.';
var H=TC.ProHeir,out=heirA0(p,!!lead);
if(lead){out.lines=[lead].concat(out.lines);out.text=out.lines.join(' ');}
if(!H||typeof H.her!=='function'|| !p||(p.g!=='f'&& !(H.renamed&&H.renamed(p))))return out;
out.title=H.her(p,out.title);out.big=H.her(p,out.big);
out.lines=out.lines.map(function(s){return H.her(p,s);});out.text=out.lines.join(' ');
return out;
}


function heirA0(p,intro){
var H=TC.ProHeir,v=null;
if(H&&isObj(p.heir))v=call('ProHeir','view',[p],null);
var age=num(call('ProHeir','alfieAge',[p],null),0);
if(!v){

var since=age>9?'He is '+age+' now, and has followed you since he was nine.':age?'He is '+age+', and he follows your career.':'He has followed you since he was nine.';
var t0=[(intro?'The young one in your story is Alfie, the kid in your Feed. ':'Alfie is the kid in your Feed. ')+since];
if(isObj(p.heir)&&p.heir.st==='x')t0.push('His club stopped asking. I have nothing more on him in the book.');
else t0.push(num(p.age,0)<30?'From when you are 30, his club may ask you to look at him in the nets. I\'ll keep his numbers then.':'His club has not asked for you yet.');
return A({family:'heir',title:'ALFIE',big:age?'AGE '+age:'ALFIE',text:t0,facts:{st:null,age:age}});
}
var proper=function(s){return str(s).toLowerCase().replace(/(^|\s)([a-z])/g,function(m,a,b){return a+b.toUpperCase();}).replace(/\bA\b$/,'A').replace(/\b(\d+)(Nds|Sts|Rds|Ths)\b/g,function(m,d,x){return d+x.toLowerCase();});};
var t=[(intro?'The young one in your story is '+v.name+', '+v.age+': ':v.name+' is '+v.age+', ')+(v.roleWord?'a'+(/^[aeiou]/i.test(v.roleWord)?'n ':' ')+str(v.roleWord).toLowerCase():'a cricketer')+(v.levelWord?' at '+proper(v.levelWord):'')+'.'];
t.push('His rating: '+Math.round(num(v.ovr,0))+' (batting '+num(v.bat,0)+', bowling '+num(v.bowl,0)+').');
if(v.st==='on'){
var L=arr(v.line),last=L.length?L[0]:null;
if(last&& !last.first&&(num(last.runs,0)||num(last.wkts,0)))t.push('Last season: '+[num(last.runs,0)?pl(last.runs,'run'):'',num(last.wkts,0)?pl(last.wkts,'wicket'):''].filter(Boolean).join(' and ')+'.');
if(v.forecast){var fc=str(v.forecast).toLowerCase().replace(/\.?$/,'.');t.push('The forecast: '+fc.replace(/\b(his|her) country\b/,'$1 country'));}
if(v.nets&&v.nets.open)t.push('This season\'s nets are still to pick, on his card on the hub.');
}else if(v.st==='o')t.push('His club is asking for you: ALFIE ASKED FOR YOU on the hub.');
else if(v.st==='no')t.push('You said NOT NOW. His club may ask again next season.');
return A({family:'heir',title:'ALFIE',big:'OVR '+Math.round(num(v.ovr,0)),text:t,facts:{st:v.st,age:v.age,ovr:v.ovr,level:v.level}});
}
function dreamsA(p,q){
var D=call('ProGoals','dreams',[p],null);
if(!D|| !num(D.of,0))return A({family:'dreams',title:'THE BUCKET LIST',big:'\u2014',text:['I have no bucket list of yours in the book.'],facts:{n:0}});
var done=arr(D.list).filter(function(x){return x&&x.done;}).sort(function(a,b){return num(a.done.s,0)-num(b.done.s,0);});
var open=arr(D.list).filter(function(x){return x&& !x.done&& !x.lost;});
var t=['You\'ve ticked off '+num(D.n,0)+' of your '+num(D.of,0)+' dreams'+(num(D.lost,0)?', and '+num(D.lost,0)+' can\'t happen any more.':'.')];
var last=done.slice(-4).reverse();
last.forEach(function(x){t.push('· '+str(x.t)+(isNum(x.done.age)?', at '+x.done.age:''));});
if(done.length>4)t.push('And '+pl(done.length-4,'more','more')+' before those.');
if(open.length)t.push('Still open: '+open.slice(0,3).map(function(x){return str(x.t);}).join('; ')+(open.length>3?'; and '+(open.length-3)+' more':'')+'.');
return A({family:'dreams',title:'THE BUCKET LIST',big:num(D.n,0)+' / '+num(D.of,0),text:t,facts:{n:num(D.n,0),of:num(D.of,0),lost:num(D.lost,0)}});
}
function isNum(v){return typeof v==='number'&&isFinite(v);}
function setbacksA(p){
var FS=isObj(p.formState)?p.formState:{},log=arr(FS.log),S=isObj(p.sb)?p.sb:{},t=[],n=0;
if(log.length){
var missed=log.reduce(function(a,x){return a+num(x&&x.missed,0);},0),last=log[log.length-1];
t.push('· Injuries: '+log.length+', '+pl(missed,'match','matches')+' missed. The last: '+labelOfInj(p,last)+', '+seasonText(p,num(last.season,1))+'.');
n+=log.length;
}
var when=function(o){return isObj(o)&&isNum(o.s)?', '+seasonText(p,o.s):'';};
if(num(S.drN,0)){t.push('· THE DROUGHT: '+(S.drN===1?'once':S.drN===2?'twice':S.drN+' times')+(isObj(S.dr)?'; the last'+when(S.dr):'')+'.');n+=num(S.drN,0);}
if(isObj(S.fl)){t.push('· A FLAW in your batting'+when(S.fl)+'.');n++;}
if(isObj(S.co)){t.push('· A NEW COACH'+when(S.co)+'.');n++;}
if(isObj(S.ct)){t.push('· THE CONTRACT, a hard talk with your province'+when(S.ct)+'.');n++;}
if(num(S.cvN,0)){t.push('· A row in the papers: '+(S.cvN===1?'once':S.cvN===2?'twice':S.cvN+' times')+(isObj(S.cv)?'; the last'+when(S.cv):'')+'.');n+=num(S.cvN,0);}
if(isObj(S.su)){t.push('· Surgery: you were asked '+(S.su.c==='op'?'and had the operation.':'and chose to manage it.'));}
if(!t.length)return A({family:'setbacks',title:'SETBACKS',big:'NONE',text:['None in the book: no injury, no drought, no row in the papers.'],facts:{n:0}});
t.unshift('The setbacks I have in the book (for the cards, the latest of each kind):');
return A({family:'setbacks',title:'SETBACKS',big:String(n),text:t,facts:{n:n,injuries:log.length}});
}
function familyA(p){
var K=call('ProFamily','cast',[p],null);
if(!K)return A({family:'family',title:'FROM HOME',big:'\u2014',text:['I have nobody from home in the book.'],facts:{}});
var F=isObj(p.fam)?p.fam:{},t=[];
t.push('From home: your '+K.par.word+', your first coach '+K.coach.n+(K.coach.at?' (at '+K.coach.at+')':'')+' and your old mate '+K.mate.n+'.');
if(F.pt==='y')t.push('A partner: '+K.pt.n+', '+(/^[aeiou]/i.test(str(K.pt.job))?'an ':'a ')+str(K.pt.job)+'. You said yes to A COFFEE'+(isNum(F.ps)?' in '+seasonText(p,F.ps):'')+'.');
else if(F.pt==='n')t.push('No partner in the book: you said NOT NOW to A COFFEE'+(isNum(F.ps)?' in '+seasonText(p,F.ps):'')+'. It came once.');
else if(F.pt==='o')t.push('A COFFEE is waiting on the hub.');
else t.push(num(p.age,0)<=26?'No partner in the book yet. A COFFEE may come once, between 21 and 26.':'No partner in the book.');
var lines=arr(p.news).filter(function(x){return x&&x.kind==='home';}).length;
t.push(lines?pl(lines,'message')+' from home are still in your INBOX.':'They write once at a big moment, as FROM HOME in the INBOX.');
return A({family:'family',title:'FROM HOME',big:upper(K.par.word),text:t,facts:{partner:F.pt==='y',messages:lines}});
}
function declineA(p){
var R=Pro(),age=num(p.age,0),T=R&&R.TUNE&&R.TUNE.decline,g=call('Pro','declineGroup',[p],null),G=T&&g?T.group[g]:null;
var t=[],push=num(call('Pro','formatPush',[p],0),0);
if(!G)return A({family:'decline',title:'AGE',big:String(age),text:['You\'re '+age+'. I have no ageing figures in the book.'],facts:{}});
var WORD={fast:'a fast bowler',medium:'a medium pacer or an all-rounder',batter:'a batter',spin:'a spinner'};
var phys=G.phys+push,reflex=G.reflex+push;
t.push('You\'re '+age+'. For '+(WORD[g]||'you')+', age lowers the ceiling of the physical ratings from '+phys+' and the reflexes from '+reflex+', a little more each season. Craft never drops.'+
(push?' (That is '+pl(push,'season')+' later than usual, for the formats you have left.)':''));
var C=isObj(p.ageCap)?p.ageCap:{},rows=[],PDt=TC.ProData,W=PDt&&PDt.ROLES&&PDt.ROLES[p.role]?PDt.ROLES[p.role].weights:null;

Object.keys(C).forEach(function(k){
var r=num(p.ratings&&p.ratings[k],null);
if(isNum(C[k])&&C[k]<99&&(!W||has(W,k)||k==='keeping')&&(r===null||C[k]-r<=6))rows.push({k:k,c:Math.round(C[k]),r:r});
});
rows.sort(function(a,b){return a.c-b.c;});
if(rows.length){
t.push('Skill points can\'t lift a rating past its ceiling. Your ceilings now:');
rows.slice(0,5).forEach(function(x){t.push('· '+upper(call('Pro','ratingLabel',[x.k],x.k))+': '+x.c+(x.r!==null?' (now '+Math.round(x.r)+')':''));});
}else t.push(age<phys?'Nothing has come down yet.':'Nothing has come down yet this career.');
var hist=arr(p.history),best=null;
hist.forEach(function(h){if(h&&isNum(h.ovr)&&(!best||h.ovr>best.ovr))best=h;});
var o=R&&typeof R.ovr==='function'?Math.round(R.ovr(p)):null;
if(best&&o!==null)t.push('Your overall rating is '+o+'; your best was '+Math.round(best.ovr)+', at the end of '+seasonText(p,num(best.season,1))+'.');
return A({family:'decline',title:'AGE',big:o!==null?'OVR '+o:String(age),text:t,facts:{age:age,group:g,phys:phys,reflex:reflex,ceilings:rows.length}});
}


function selectNeed(p,q){
var W=call('ProPathway','watch',[p],null),c=q.c,t=[],big='',facts={};
if(p.retired)return A({family:'select_need',title:'SELECTION',big:'RETIRED',text:['You\'ve retired. The selectors have stopped ringing. I still have the book.'],facts:{retired:true}});
if(p.stage==='school'||(p.contracts&&p.contracts.club&& /^sch:/.test(str(p.contracts.club.team)))){
var T=lineSum(p,null,'school',num(p.season,1));
t.push('You\'re at school. The club scouts watch the Shield, and at the season\'s end the clubs make their offers.');
if(T.bat.inns)t.push('This season: '+pl(T.bat.runs,'run')+(T.bat.avg!==null?' at '+d2(T.bat.avg):'')+(T.bowl.wkts?', '+pl(T.bowl.wkts,'wicket'):'')+'.');
t.push('Best way into a first team: score runs and take wickets in the Shield. The better the season, the better the clubs that call.');
return A({family:'select_need',title:'SELECTION',big:'AT SCHOOL',text:t,aside:aside(p,'select'),facts:{school:true}});
}
var I=p.intl||{};
if(!W|| !arr(W.rows).length){
if(I.status==='squad'){
t.push('You\'re in the national squad. Nobody is ahead of you: the job now is staying there.');
t.push('The selectors drop a {own.man} whose form falls away over a long run. Keep your form above STEADY.');
return A({family:'select_need',title:'SELECTION',big:'IN THE SQUAD',text:t,aside:aside(p,'select'),facts:{status:'squad'}});
}
return A({family:'select_need',title:'SELECTION',big:'\u2014',text:['Nothing on the selectors\' list for you right now: every level you can reach, you\'ve reached.'],facts:{}});
}

var rows=arr(W.rows),want=null;
var lvlAsk=q.sl.lvl==='domestic'?'province':q.sl.lvl==='A'?'a':q.sl.lvl==='franchise'?'franchise':q.sl.lvl==='u19'?'u19':q.sl.lvl==='international'|| /national|country|test|odi|t20i|cap/.test(q.norm)?'national':null;
if(lvlAsk)rows.forEach(function(r){if(r.id===lvlAsk)want=r;});
if(!want){
var open0=rows.filter(function(r){return!r.met;});
want=open0.length?open0.slice().sort(function(a,b){return b.pct-a.pct;})[0]:rows[0];
if(/first team|firstteam|eleven|national|country/.test(q.norm))rows.forEach(function(r){if(r.id==='national')want=r;});
}
big=(want.label||'')+' · '+Math.round(num(want.pct,0)*100)+'%';
facts={row:want.id,pct:want.pct,met: !!want.met};
if(want.met)t.push('You\'re in the frame for '+(want.team||want.label)+(want.when?': '+str(want.when).toLowerCase():'')+'.');
else t.push('Next up: '+(want.team||want.label)+'. The selectors have you '+Math.round(num(want.pct,0)*100)+'% of the way there.');
var reqs=arr(want.reqs).filter(function(r){return r&& !r.ok;}).sort(function(a,b){return num(a.prog,0)-num(b.prog,0);});
if(reqs.length){
t.push('What they still want:');

reqs.slice(0,3).forEach(function(r){var x=str(r.text||r.short).replace(/^His /,'Your ').replace(/^He /,'You ');t.push('· '+x+(/[.!?]$/.test(x)?'':'.'));});
}else if(want.text)t.push(str(want.text));
var sp=num(p.points,0),spBank=sp?call('Pro','pointsBank',[p],null):null;
if(spBank&&spBank.idle)sp=0;
var ovrReq=reqs.filter(function(r){return r.k==='ovr';})[0];
if(ovrReq&&sp)t.push('Quickest fix: you have '+pl(sp,'skill point')+' to spend, and the selectors pick on ratings.');
else if(ovrReq)t.push('Your rating is the thing: the nets and good days in matches raise it.');
var formReq=reqs.filter(function(r){return r.k==='form';})[0];
if(formReq)t.push('Form counts: a few good days in a row lifts it fastest.');
if(want.id==='national'&&W.board&&W.board.rival){
var rv=W.board.rival,part=rv.part,said=reqs.slice(0,3).some(function(r){return r.k==='rival';});
if(!said)t.push(rv.name+' holds the last place. '+(part.k==='bat'?'He averages '+d1(part.mark)+(part.have!==null?'; you average '+d1(part.have)+' over your last 8 senior matches.':'.'):'His wickets cost '+d1(part.mark)+(part.have!==null?'; yours cost '+d1(part.have)+' over your last 8 senior matches.':'.')));
facts.rival=rv.name;
}
return A({family:'select_need',title:'GETTING PICKED',big:big,text:t,aside:aside(p,'select'),facts:facts});
}
function selectAhead(p,q){
var W=call('ProPathway','watch',[p],null),bd=W&&W.board,I=p.intl||{};
if(I.status==='squad')return A({family:'select_ahead',title:'THE SELECTORS\' ORDER',big:'IN THE SIDE',text:['Nobody ahead of you: you\'re in the national squad. The selectors\' order is for the {own.men|women} waiting, and you aren\'t waiting.'],facts:{status:'squad'}});
if(!bd){
var row=W&&arr(W.rows).filter(function(r){return!r.met;})[0];
var t0=['The national selectors don\'t have an order with you in it yet.'];
if(row)t0.push('First: '+(row.team||row.label)+'. '+str(row.text));
return A({family:'select_ahead',title:'THE SELECTORS\' ORDER',big:'\u2014',text:t0,aside:aside(p,'select'),facts:{board:false}});
}
var rows=arr(bd.rows),me=rows.filter(function(r){return r.me;})[0],above=rows.filter(function(r){return!r.me&&r.place<(me?me.place:99);});
var t=[str(bd.line)];
if(above.length)t.push('Ahead of you: '+above.slice(-4).map(function(r){return r.name+(r.avg!==null&&r.avg!==undefined?' ('+d1(r.avg)+')':'');}).join(', ')+'.');
var rv=bd.rival;
if(rv){
var part=rv.part;
t.push('The {own.man} to beat: '+rv.name+'. '+(part.k==='bat'?'{own.He} averages '+d1(part.mark)+'; you '+(part.have===null?'need more innings first ('+part.n+' of '+part.min+').':'average '+d1(part.have)+' over your last 8 senior matches.'):'{own.His} wickets cost '+d1(part.mark)+'; yours '+(part.have===null?'need more overs first.':'cost '+d1(part.have)+'.')));
if(part.have!==null&& !part.ok)t.push(part.k==='bat'?'Average more than '+d1(part.mark)+' over your last 8 senior matches and the place is yours, if your rating is close.':'Get your bowling average under '+d1(part.mark)+' and the place is yours, if your rating is close.');
}
return A({family:'select_ahead',title:'THE SELECTORS\' ORDER',big:me?ordinal(me.place).toUpperCase()+' OF '+rows.length:'\u2014',text:t,aside:aside(p,'select'),facts:{place:me?me.place:null,rival:rv?rv.name:null}});
}
function selectCaps(p,q){
var ms=arr(p.milestones),caps=ms.filter(function(m){return m&&(m.kind==='cap'|| /^cap/.test(str(m.id))||(m.kind==='debut'&&m.level==='international'));});
var debuts=ms.filter(function(m){return m&&m.kind==='debut';});
var T=lineSum(p,null,'international',null);
if(!T.m){
var t0=['No caps yet. Your country hasn\'t picked you.'];
if(debuts.length)t0.push('Your debuts so far: '+debuts.slice(-3).map(function(m){return str(m.text);}).join('; ')+'.');
t0.push('Ask me what you need to get picked.');
return A({family:'select_caps',title:'CAPS',big:'0',text:t0,facts:{caps:0},follow:['What do I need to get picked?']});
}
var t=['You\'ve played '+pl(T.m,'international','internationals')+': '+FMTS.map(function(f){var L=lineSum(p,f,'international',null);return L.m?L.m+' '+fmtPlural(f,'international'):'';}).filter(Boolean).join(', ')+'.'];
if(caps.length)t.push('Your first: '+str(caps[0].text)+', '+seasonText(p,num(caps[0].season,1))+'.');
return A({family:'select_caps',title:'CAPS',big:n2(T.m),text:t,facts:{caps:T.m}});
}


function potmA(p,q){
var F=filtersOf(p,q),c=q.c,aw=arr(p.awards).filter(function(a){return a&&a.kind==='potm';});
if(F.s)aw=aw.filter(function(a){return a.season===F.s;});
var n=F.s|| !plainF(F)||F.f||F.l?null:num(p.stats&&p.stats.potm,aw.length);
if(F.f||F.l||F.opp||F.ground||F.lastN){var X=setFor(p,F);n=X.list.filter(function(M){return M.pm;}).length;}
if(n===null)n=aw.length;
var ft=filterText(p,F);
if(c.streak){
var K=matches(p),R=longestRun(applyF(p,K.list,F).map(function(M){return M.pm;}));
return A({family:'potm',title:'PLAYER OF THE MATCH',big:n2(R.best),text:['Most Player of the Match awards in a row: '+R.best+'.',R.now?'You\'re on '+R.now+' now.':''],facts:{longest:R.best}});
}
if((c.last||c.when||c.first)&&aw.length){
var a=c.first?aw[0]:aw[aw.length-1];
return A({family:'potm',title:(c.first?'FIRST':'LAST')+' PLAYER OF THE MATCH',big:upper(str(a.text).split(' (')[0]),text:[(c.first?'Your first':'Your last')+' Player of the Match: '+str(a.text)+', '+seasonText(p,num(a.season,1))+'.','You\'ve won '+pl(aw.length,'of them','of them').replace(/^1 of them$/,'one')+' in all.'],facts:{count:aw.length}});
}
return A({family:'potm',title:'PLAYER OF THE MATCH',big:n2(n),text:[n?'You\'ve been Player of the Match '+pl(n,'time')+(ft?' '+ft:'')+'.':'No Player of the Match award'+(ft?' '+ft:'')+' yet.',n&&num(p.stats&&p.stats.matches,0)?'One every '+d1(num(p.stats.matches,0)/Math.max(1,num(p.stats.potm,n)))+' matches.':''],facts:{count:n}});
}
function awardsA(p,q){
var aw=arr(p.awards),F=filtersOf(p,q);
if(F.s)aw=aw.filter(function(a){return a.season===F.s;});
var by={};
aw.forEach(function(a){var k=a.kind==='potm'?'Player of the Match':str(a.name).split(' · ')[0];by[k]=(by[k]||0)+1;});
var ks=Object.keys(by).sort(function(a,b){return by[b]-by[a];});
if(!aw.length)return A({family:'awards',title:'AWARDS',big:'0',text:['No awards'+(F.s?' in '+seasonText(p,F.s):'')+' yet. The cabinet is dusted and waiting.'],facts:{count:0}});
var nonP=aw.filter(function(a){return a.kind!=='potm';}),last=nonP[nonP.length-1];
return A({family:'awards',title:'AWARDS',big:n2(aw.length),text:['You\'ve won '+pl(aw.length,'award')+(F.s?' in '+seasonText(p,F.s):'')+': '+ks.slice(0,5).map(function(k){return k+' '+by[k];}).join(', ')+'.',last?'The latest big one: '+str(last.name)+', '+seasonText(p,num(last.season,1))+'.':''],facts:{count:aw.length}});
}
function titlesA(p,q){
var B=p.book,fin=B?arr(B.fin):[],won=fin.filter(function(f){return f[2];});
var team=arr(p.awards).filter(function(a){return a&&(a.kind==='team'||(a.kind!=='potm'&&a.kind!=='tour'&&a.kind!=='season'&& / (champions|winners)$/i.test(str(a.name))));});
var t=[];
if(fin.length)t.push('You\'ve played '+pl(fin.length,'final')+' and won '+won.length+'.');
if(team.length)t.push('Titles in the cabinet: '+pl(team.length,'one','of them').replace(/^(\d+) of them$/,'$1')+'. The latest: '+str(team[team.length-1].name)+', '+seasonText(p,num(team[team.length-1].season,1))+'.');
if(!t.length)t.push('No finals and no titles yet. Win the group first.');
if(won.length&&q.c.last){var w=won[won.length-1];t.unshift('Your last final won: '+str(w[1])+', '+seasonText(p,w[0])+'.');}
return A({family:'titles',title:'TITLES',big:n2(Math.max(won.length,team.length)),text:t,aside:won.length?aside(p,'record','titles'):null,facts:{finals:fin.length,won:won.length,titles:team.length}});
}
function recordsA(p,q){
var R=isObj(p.records)?p.records:{},world=arr(R.world),t=[];
if(world.length){
t.push('Records with your name on them: '+pl(world.length,'one','of them').replace(/^(\d+) of them$/,'$1')+'.');
world.slice(-3).forEach(function(w){t.push('· '+str(w.text).replace(/^RECORD: /,'')+' ('+seasonText(p,num(w.season,1))+').');});
}else t.push('No world or tournament records in your name yet.');
var T=lineSum(p),hs=T.bat.hs;
var bests=[];
if(T.bat.inns)bests.push('highest score '+hs+(T.bat.hsNo?'*':''));
if(T.bowl.bbR!==null)bests.push('best bowling '+T.bowl.bbW+'/'+T.bowl.bbR);
var f=p.book&&p.book.bests?arr(p.book.bests.f100):[],fb=null;f.forEach(function(e){if(!fb||e.b<fb.b)fb=e;});
if(fb)bests.push('fastest hundred '+fb.b+' balls');
var st=p.book?arr(p.book.ps):[],sb=null;st.forEach(function(e){if(!sb||e.v>sb.v)sb=e;});
if(sb)bests.push('biggest stand '+sb.v);
if(bests.length)t.push('Your own book: '+bests.join(', ')+'.');
return A({family:'records',title:'RECORDS',big:n2(world.length),text:t,aside:world.length?aside(p,'record'):null,facts:{world:world.length}});
}
var MILES={runs:[100,250,500,1000,2000,3000,4000,5000,6000,7500,8000,10000,12000,15000,20000,25000],wkts:[10,25,50,100,150,200,250,300,400,500,600,700],
h100:[1,5,10,20,25,30,40,50,75,100],matches:[10,25,50,100,150,200,250,300,400,500],catches:[10,25,50,100,150,200],caps:[1,10,25,50,100,150,200]};
function goalFor(p,what,have){
var L=MILES[what];
if(!L)return'';
for(var i=0;i<L.length;i++)if(L[i]>have){var need=L[i]-have;return need<=Math.max(50,L[i]*0.2)?(what==='runs'?pl(need,'run'):pl(need,'wicket'))+' to '+n2(L[i])+'.':'';}
return'';
}
function milestoneA(p,q){
var sl=q.sl,c=q.c,T=lineSum(p),have={runs:T.bat.runs,wkts:T.bowl.wkts,h100:T.bat.c100,matches:num(p.stats&&p.stats.matches,0),catches:T.ct,caps:lineSum(p,null,'international').m,f50:T.bat.c50,sixes:T.bat.sixes,w5:T.bowl.w5};
var label={runs:['run','runs'],wkts:['wicket','wickets'],h100:['hundred','hundreds'],matches:['match','matches'],catches:['catch','catches'],caps:['cap','caps'],f50:['fifty','fifties'],sixes:['six','sixes'],w5:['five-for','five-fors']};
var key=null,target=null;
if(sl.target){
var w=sl.target.what;
key= /run/.test(w)?'runs': /wicket/.test(w)?'wkts': /hundred|ton|centur/.test(w)?'h100': /fift/.test(w)?'f50': /catch/.test(w)?'catches': /cap/.test(w)?'caps': /six/.test(w)?'sixes': /match|game|appear/.test(w)?'matches':null;
target=sl.target.v;
}
if(!key)key=c.wicket?'wkts':c.h100?'h100':c.f50?'f50':c.catch?'catches':c.cap?'caps':c.match?'matches':c.six?'sixes':c.fivefor?'w5':c.runs?'runs':null;
if(key&&target===null)arr(sl.nums).forEach(function(x){if(target===null&&x.v>=10&& !(x.v>=2020&&x.v<=2100))target=x.v;});
if(key&&target===null){var L=MILES[key]||[1,5,10,25,50,100];for(var i=0;i<L.length;i++)if(L[i]>have[key]){target=L[i];break;}}
if(!key){

var opts=[];
['runs','wkts','h100','matches','catches'].forEach(function(k){var L2=MILES[k];for(var j=0;j<L2.length;j++)if(L2[j]>have[k]){if(k!=='wkts'||have.wkts>0)opts.push({k:k,t:L2[j],left:L2[j]-have[k],share:(L2[j]-have[k])/L2[j]});break;}});
opts.sort(function(a,b){return a.share-b.share;});
if(!opts.length)return A({family:'milestone',title:'MILESTONES',big:'\u2014',text:['You\'ve passed every milestone I keep. I may need a bigger book.'],facts:{}});
var o=opts[0];
return A({family:'milestone',title:'NEXT MILESTONE',big:n2(o.left)+' TO '+n2(o.t),text:['Your nearest milestone: '+n2(o.t)+' '+label[o.k][1]+'. You need '+pl(o.left,label[o.k][0],label[o.k][1])+'.',opts[1]?'After that: '+n2(opts[1].left)+' more '+label[opts[1].k][1]+' for '+n2(opts[1].t)+'.':''],aside:aside(p,'milestone'),facts:{key:o.k,target:o.t,left:o.left}});
}
var left=Math.max(0,target-have[key]);
if(left===0)return A({family:'milestone',title:'MILESTONE',big:'DONE',text:['You\'ve passed '+n2(target)+' '+label[key][1]+' already: you have '+n2(have[key])+'.'],facts:{key:key,target:target,left:0}});
var t=['You have '+n2(have[key])+' '+label[key][1]+'. '+n2(target)+' is '+pl(left,label[key][0],label[key][1])+' away.'];

var cur=lineSum(p,null,null,num(p.season,1)),per=null;
if(key==='runs'&&cur.m)per=cur.bat.runs/cur.m;else if(key==='wkts'&&cur.m)per=cur.bowl.wkts/cur.m;
if(per===null&&T.m)per=key==='runs'?T.bat.runs/T.m:key==='wkts'?T.bowl.wkts/T.m:key==='h100'?T.bat.c100/T.m:null;
if(per&&per>0){var mm=Math.ceil(left/per);t.push('At your rate that\'s about '+pl(mm,'match','matches')+'.');}
return A({family:'milestone',title:n2(target)+' '+upper(label[key][1]),big:n2(left)+' TO GO',text:t,aside:left<=target*0.1?aside(p,'milestone'):null,facts:{key:key,target:target,left:left,have:have[key]}});
}
function rivalA(p){
var r=call('ProStories','rival',[p],null);
if(!r){
var W=call('ProPathway','rivalOf',[p],null);
if(W)return A({family:'rival',title:'THE RIVAL',big:upper(W.name),text:['No grudge match yet. For selection, the {own.man} in your way is '+W.name+': {own.he} holds the last place in the national side.'],facts:{name:W.name}});
return A({family:'rival',title:'THE RIVAL',big:'NOBODY',text:['No rival yet. A rival needs a few meetings: a bowler who keeps getting you out, or a batter you keep taking apart.'],aside:aside(p,'rival'),facts:{}});
}
var h=isObj(r.h2h)?r.h2h:null,t=[r.name+(r.nation?' ('+r.nation+')':'')+' is your rival.'];
if(h)t.push(r.kind==='bowler'?'{own.He}\'s bowled '+pl(num(h.balls,0),'ball')+' at you: '+pl(num(h.runs,0),'run')+', out '+pl(num(h.outs,0),'time')+'.':'You\'ve bowled '+pl(num(h.balls,0),'ball')+' at {own.him}: '+pl(num(h.runs,0),'run')+', out '+pl(num(h.outs,0),'time')+'.');
if(r.why)t.push(str(r.why));
return A({family:'rival',title:'THE RIVAL',big:upper(r.name),text:t,aside:aside(p,'rival'),facts:{name:r.name}});
}
function bogeyA(p){
var b=topFoe(p,'nem');
if(!b)return A({family:'bogey',title:'YOUR BOGEYMAN',big:'NOBODY',text:['Nobody has got you out more than once in my book. Long may that last.'],facts:{}});
var B=p.book,list=foes(p,'nem').slice(0,3);
return A({family:'bogey',title:'YOUR BOGEYMAN',big:upper(b.who),text:[b.who+' has got you out '+pl(b.n,'time')+(list.length>1&&list[1].n===b.n?', level with '+list[1].who+'.':', more than anyone.'),list.length>1&&list[1].n!==b.n?'Then '+list.slice(1).map(function(x){return x.who+' ('+x.n+')';}).join(', ')+'.':''],since:B.from>1?'since match '+B.from+', when my book began':null,aside:aside(p,'rival','bogey'),facts:{who:b.who,n:b.n}});
}


function resultsA(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),c=q.c,kind=c.loss?'L':c.draw?'D':c.tie?'T':'W';
var word={W:['win','wins','won'],L:['loss','losses','lost'],D:['draw','draws','drawn'],T:['tie','ties','tied']}[kind];
var X=setFor(p,F),list=X.list;
if(c.streak){
var R=longestRun(list.map(function(M){return M.res===kind;}));
return A({family:'results',title:upper(word[1])+' IN A ROW',big:n2(R.best),text:['Your sides\' longest run of '+word[1]+(ft?' '+ft:'')+': '+pl(R.best,'match','matches')+' in a row.',R.now?'Right now: '+R.now+' in a row.':''],since:X.since,aside:aside(p,'team'),facts:{longest:R.best,now:R.now}});
}
if(c.last||c.when||c.first){
var hits=list.filter(function(M){return M.res===kind;});
if(!hits.length)return A({family:'results',title:upper(word[0]),big:'NONE',text:['No '+word[1]+(ft?' '+ft:'')+' in my book.'],since:X.since,facts:{found:false}});
var M=c.first?hits[0]:hits[hits.length-1];
return A({family:'results',title:(c.first?'FIRST ':'LAST ')+upper(word[0]),big:'v '+upper(M.o),text:[(c.first?'The first ':'The last ')+word[0]+(ft?' '+ft:'')+': '+matchText(p,M)+'.',c.first?'':'That was '+agoText(p,M)+'.'],since:X.since,facts:{found:true,n:M.n}});
}
var tot={W:0,L:0,D:0,T:0,N:0},m=0;
if(plainF(F)){var T=lineSum(p,F.f,F.l,F.s);m=T.m;tot.W=T.won;tot.D=T.drawn;list.forEach(function(M){if(M.res==='T')tot.T++;if(M.res==='N')tot.N++;});tot.L=Math.max(0,m-tot.W-tot.D-tot.T-tot.N);}
else{list.forEach(function(M){tot[M.res]=(tot[M.res]||0)+1;});m=list.length;}
if(!m)return noMatches(p,F,'results','matches');
return A({family:'results',title:'RESULTS',big:tot.W+'-'+tot.L,text:['Your sides'+(ft?' '+ft:'')+': '+pl(m,'match','matches')+', '+tot.W+' won, '+tot.L+' lost'+(tot.D?', '+tot.D+' drawn':'')+(tot.T?', '+tot.T+' tied':'')+(tot.N?', '+tot.N+' no result':'')+'.','That\'s '+Math.round(tot.W*100/m)+'% won.'],since:plainF(F)?null:X.since,aside:aside(p,'team'),facts:{m:m,W:tot.W,L:tot.L,D:tot.D}});
}
function matchesA(p,q){
var F=filtersOf(p,q),ft=filterText(p,F),T=plainF(F)?lineSum(p,F.f,F.l,F.s):listSum(setFor(p,F).list);
var t=['You\'ve played '+pl(T.m,'match','matches')+(ft?' '+ft:'')+'.'];
if(plainF(F)&& !F.f&& !F.l&& !F.s){
var bits=[];
LVLS.forEach(function(l){var L=lineSum(p,null,l);if(L.m)bits.push(LVL_LABEL[l]+' '+L.m);});
if(bits.length>1)t.push('By level: '+bits.join(', ')+'.');
t.push('This is your '+ordinal(num(p.season,1))+' season.');
}
return A({family:'matches',title:'MATCHES',big:n2(T.m),text:t,facts:{m:T.m}});
}
function vsRecord(p,q,ground){
var F=filtersOf(p,q),fam=ground?'at_record':'vs_record',key=ground?F.ground:F.opp;
if(!key)return ranking(p,q,ground);
var R=totalsFor(p,F),T=R.T,X=setFor(p,F),list=X.list;
if(!T.m&& !list.length)return noMatches(p,F,fam,'matches');
var t=['v'.length&&(ground?'At '+key:'Against '+key)+': '+pl(T.m||list.length,'match','matches')+'.'];
if(T.bat&&T.bat.inns)t.push('Batting: '+pl(T.bat.runs,'run')+' in '+pl(T.bat.inns,'innings','innings')+(T.bat.avg!==null?', average '+d2(T.bat.avg):'')+'.');
if(T.bowl&&T.bowl.wkts)t.push('Bowling: '+pl(T.bowl.wkts,'wicket')+(T.bowl.avg!==null?' at '+d2(T.bowl.avg):'')+'.');
var res={W:0,L:0};list.forEach(function(M){res[M.res]=(res[M.res]||0)+1;});
if(list.length)t.push('Results'+(X.since?' in my book':'')+': '+res.W+' won, '+res.L+' lost'+(res.D?', '+res.D+' drawn':'')+'.');
var all=innsOf(list),hs=null;all.forEach(function(y){if(!hs||y.x.r>hs.x.r)hs=y;});
if(hs)t.push('Best innings there: '+innText(hs.x)+', '+seasonText(p,hs.M.s)+'.');
return A({family:fam,title:(ground?'AT ':'v ')+upper(key),big:T.bat&&T.bat.avg!==null?'AVG '+d2(T.bat.avg):n2(T.m||list.length)+' MATCHES',text:t,since:R.since||(ground?sinceText(p,X.K,'ground'):null),facts:{m:T.m||list.length,avg:T.bat?T.bat.avg:null,runs:T.bat?T.bat.runs:0}});
}

function ranking(p,q,ground){
var fam=ground?'at_record':'vs_record',map=p.stats&&isObj(ground?p.stats.at:p.stats.vs)?(ground?p.stats.at:p.stats.vs):{};
var rows=Object.keys(map).map(function(k){var t=map[k],o=num(t[1],0)-num(t[2],0);return{k:k,m:num(t[0],0),inns:num(t[1],0),runs:num(t[3],0),avg:o>0?num(t[3],0)/o:null,wkts:num(t[4],0)};});
if(!rows.length)return A({family:fam,title:ground?'YOUR GROUNDS':'YOUR OPPONENTS',big:'\u2014',text:['I haven\'t kept '+(ground?'grounds':'sides')+' for you yet. Ask me again after your next match.'],facts:{}});
var worst= !!(q.c.worst||q.c.least||q.c.scared),bowler=q.c.wicket||q.c.bowl;
var key=bowler?function(r){return r.wkts;}:function(r){return r.runs;};
rows.sort(function(a,b){return worst?key(a)-key(b)||b.m-a.m:key(b)-key(a)||b.m-a.m;});
var top=rows[0],t=[];
if(bowler)t.push((worst?'Fewest wickets':'Most wickets')+(ground?' at a ground: ':' against a side: ')+top.k+', '+pl(top.wkts,'wicket')+' in '+pl(top.m,'match','matches')+'.');
else t.push((worst?'Fewest runs':'Most runs')+(ground?' at a ground: ':' against a side: ')+top.k+', '+pl(top.runs,'run')+' in '+pl(top.inns,'innings','innings')+(top.avg!==null?' at '+d2(top.avg):'')+'.');
var avgs=rows.filter(function(r){return r.inns>=3&&r.avg!==null;}).sort(function(a,b){return worst?a.avg-b.avg:b.avg-a.avg;});
if(!bowler&&avgs.length&&avgs[0].k!==top.k)t.push((worst?'Lowest average':'Best average')+' (3 innings or more): '+avgs[0].k+', '+d2(avgs[0].avg)+'.');
if(rows.length>1)t.push('Then: '+rows.slice(1,4).map(function(r){return r.k+' ('+(bowler?r.wkts:r.runs)+')';}).join(', ')+'.');
var from=num(p.stats.recFrom,0);
return A({family:fam,title:ground?'YOUR GROUNDS':'YOUR OPPONENTS',big:upper(top.k),text:t,since:from>0?'since match '+(from+1)+', when I started keeping sides and grounds':null,facts:{top:top.k}});
}
function nextMatch(p){
var R=Pro(),ev=null;
try{ev=R&&typeof R.nextEvent==='function'?R.nextEvent(p):null;}catch(e){ev=null;}
if(!ev)return A({family:'next_match',title:'NEXT MATCH',big:'NONE',text:['No match left this season. The season\'s end comes next.'],facts:{}});
var t=['Next: '+(ev.team?ev.team.name:'your side')+' v '+(ev.opponent?ev.opponent.name:'someone')+', '+str(ev.competition&&ev.competition.name)+(ev.stage?' ('+ev.stage+')':'')+', a '+fmtWord(ev.format,ev.level)+(ev.venue&&ev.venue.name?' at '+ev.venue.name:'')+'.'];
var opp=ev.opponent?ev.opponent.name:null,vs=opp&&p.stats&&p.stats.vs?p.stats.vs[opp]:null;
if(Array.isArray(vs)&&vs[0]){var o=vs[1]-vs[2];t.push('Against them before: '+pl(vs[0],'match','matches')+', '+pl(vs[3],'run')+(o>0?' at '+d2(vs[3]/o):'')+(vs[4]?', '+pl(vs[4],'wicket'):'')+'.');}
else if(opp)t.push('You haven\'t played them before.');
if(ev.battingPosition)t.push('You\'re down to bat at '+ev.battingPosition+'.');
return A({family:'next_match',title:'NEXT MATCH',big:'v '+upper(ev.opponent?ev.opponent.short||ev.opponent.name:'?'),text:t,facts:{opp:opp}});
}
function teamNow(p){
var C=isObj(p.contracts)?p.contracts:{},now=[];
['club','domestic','franchise','central'].forEach(function(k){var x=C[k];if(isObj(x)&&x.team&&(x.until===null||x.until===undefined||num(x.until,0)>=num(p.season,1)))now.push(x.teamName||x.team);});
var past={};
arr(p.history).forEach(function(h){arr(h&&h.teams).forEach(function(t){past[t]=1;});});
var t=[now.length?'You play for '+now.join(', ')+'.':'No contract right now.'];
var ps=Object.keys(past);
if(ps.length)t.push('Sides you\'ve played for: '+ps.join(', ')+'.');
if(p.intl&&p.intl.status==='squad')t.push('And your country.');
return A({family:'team_now',title:'YOUR SIDES',big:now.length?upper(now[0]):'\u2014',text:t,facts:{now:now}});
}
function seasonSum(p,q){
var s=typeof q.sl.season==='number'?q.sl.season:q.c.lastseason?num(p.season,1)-1:num(p.season,1),pre='';

if(typeof q.sl.season!=='number'&& !q.c.lastseason&& !q.c.thisseason&&s>1&& !lineSum(p,null,null,s).m){s--;pre='This season hasn\'t started yet, so here\'s the last one. ';}
if(s<1||s>num(p.season,1))return A({family:'season_sum',title:'SEASON',big:'\u2014',text:['There\'s no '+seasonText(p,Math.max(1,s)).replace(/\s\(.*\)$/,'')+' in your career'+(s>num(p.season,1)?' yet':'')+'. This is season '+num(p.season,1)+'.'],facts:{}});
var T=lineSum(p,null,null,s),H=arr(p.history).filter(function(h){return h&&h.season===s;})[0];
if(!T.m)return A({family:'season_sum',title:'SEASON '+s,big:'0 MATCHES',text:[s===num(p.season,1)?'No matches yet this season.':'No matches in '+seasonText(p,s)+'.'],facts:{m:0}});
var t=[pre+(s===num(p.season,1)?'This season':cap1(seasonText(p,s)))+': '+pl(T.m,'match','matches')+(H&&H.age?', aged '+H.age:'')+'.'];
if(T.bat.inns)t.push('Batting: '+pl(T.bat.runs,'run')+(T.bat.avg!==null?' at '+d2(T.bat.avg):'')+', best '+T.bat.hs+(T.bat.hsNo?'*':'')+(T.bat.c100?', '+pl(T.bat.c100,'hundred'):'')+(T.bat.c50?', '+pl(T.bat.c50,'fifty','fifties'):'')+'.');
if(T.bowl.wkts||T.bowl.balls)t.push('Bowling: '+pl(T.bowl.wkts,'wicket')+(T.bowl.avg!==null?' at '+d2(T.bowl.avg):'')+(T.bowl.bbR!==null?', best '+T.bowl.bbW+'/'+T.bowl.bbR:'')+'.');
t.push('Won '+T.won+' of '+T.m+(T.potm?', '+pl(T.potm,'Player of the Match award'):'')+'.');
var aw=arr(p.awards).filter(function(a){return a&&a.season===s&&a.kind!=='potm';});
if(aw.length)t.push('Awards: '+aw.map(function(a){return str(a.name);}).slice(0,3).join('; ')+'.');
return A({family:'season_sum',title:'SEASON '+s,big:T.bat.inns?n2(T.bat.runs)+' RUNS':n2(T.bowl.wkts)+' WKTS',text:t,facts:{s:s,runs:T.bat.runs,wkts:T.bowl.wkts,m:T.m}});
}
function bestSeason(p,q){
var worst= !!q.c.worstseason|| !!q.c.worst,S=p.stats&&isObj(p.stats.seasons)?p.stats.seasons:{},rows=[];
var bowler= /pace|spin/.test(str(p.role))&& !/allrounder/.test(str(p.role));
Object.keys(S).forEach(function(k){var s=Number(k),T=lineSum(p,null,null,s);if(T.m)rows.push({s:s,T:T,score:bowler?T.bowl.wkts*20-num(T.bowl.avg,40):T.bat.runs+T.bowl.wkts*20});});
if(!rows.length)return A({family:'best_season',title:'BEST SEASON',big:'\u2014',text:['No full season in the book yet.'],facts:{}});
rows.sort(function(a,b){return worst?a.score-b.score:b.score-a.score;});
var b=rows[0],T=b.T;
return A({family:'best_season',title:worst?'QUIETEST SEASON':'BEST SEASON',big:'SEASON '+b.s,text:[(worst?'Your quietest season: ':'Your best season: ')+seasonText(p,b.s)+'.',pl(T.bat.runs,'run')+(T.bat.avg!==null?' at '+d2(T.bat.avg):'')+(T.bowl.wkts?', '+pl(T.bowl.wkts,'wicket'):'')+' in '+pl(T.m,'match','matches')+'.'],facts:{s:b.s}});
}
function careerA(p){
var T=lineSum(p),t=[p.name+', '+num(p.age,0)+', '+ordinal(num(p.season,1))+' season: '+pl(T.m,'match','matches')+'.'];
if(T.bat.inns)t.push(pl(T.bat.runs,'run')+(T.bat.avg!==null?' at '+d2(T.bat.avg):'')+', '+pl(T.bat.c100,'hundred')+', '+pl(T.bat.c50,'fifty','fifties')+', best '+T.bat.hs+(T.bat.hsNo?'*':'')+'.');
if(T.bowl.wkts)t.push(pl(T.bowl.wkts,'wicket')+' at '+d2(T.bowl.avg)+', best '+T.bowl.bbW+'/'+T.bowl.bbR+'.');
var I=lineSum(p,null,'international');
if(I.m)t.push(pl(I.m,'international','internationals')+'.');
t.push(pl(num(p.stats&&p.stats.potm,0),'Player of the Match award')+', '+pl(arr(p.awards).length,'award')+' in all.');
return A({family:'career',title:'YOUR CAREER',big:n2(T.bat.runs)+' RUNS · '+n2(T.bowl.wkts)+' WKTS',text:t,aside:aside(p,'career'),facts:{runs:T.bat.runs,wkts:T.bowl.wkts,m:T.m}});
}


function helpA(p){
return A({family:'help',title:'ASK THE SCORER',big:'ASK AWAY',text:['I keep your scorebook: every match, every run, every wicket. Ask me about it in your own words.','For example: when did I last score a hundred? How many fifties in a row? What\'s my average v a side? Who\'s ahead of me for selection? How far am I from 1,000 runs?',
'I know my way round the game too. Ask me where the cheat menu is, or how to save a backup.'],follow:suggest(p,4),facts:{}});
}
function scorerA(p){
return A({family:'scorer',title:'THE SCORER',big:upper(SCORER.name),text:[SCORER.name+'. I keep the book for your side. I\'ve got a pencil, a sharpener and a flask of tea.','I only know what\'s in the book. I can\'t tell you what happens next. Nobody can, but I don\'t pretend to.'],facts:{}});
}
function greetA(p){return A({family:'greet',title:'THE SCORER',big:'MORNING',text:['Morning. The book\'s open. What do you want to know?'],follow:suggest(p,3),facts:{}});}
function thanksA(p){return A({family:'thanks',title:'THE SCORER',big:'ANY TIME',text:['Any time. I\'m here every match. I don\'t get out much.'],facts:{}});}
function jokeA(p){

var J=['A scorer\'s favourite shot? The one that goes for one. Easy to write down.',
'I\'ve never dropped a catch. Then again, no one has ever thrown me one.',
'Extras are my favourite runs. No one hits them and they still count.',
'My pencil has scored more hundreds than most batters.',
'A batter once asked me what they needed for fifty. I said one. Out next ball. I don\'t tell them any more.',
'Why do scorers love Test cricket? Five days of writing, and lunch is provided.',
'The umpire counts to six every over. I count everything else.',
'I bowled once, in a school match. Those are the only figures I have never written down.',
'Rain is my day off. I still bring the pencil.'];
return A({family:'joke',title:'THE SCORER',big:'A JOKE',text:[J[hash(p&&p.id+':'+num(p&&p.stats&&p.stats.matches,0))%J.length]],facts:{}});
}





function lgName(id){
var D=TC.ProData,c=D&&D.COMPETITIONS?D.COMPETITIONS[id]:null,L=D&&typeof D.franchiseLeague==='function'?D.franchiseLeague(id):null;
return str((c&&c.name)||(L&&L.name)||id).replace(/^the /i,'');
}
function lgIds(){
var D=TC.ProData,ids={ofl:1};
arr(D&&D.LEAGUES).forEach(function(L){ids[L.id]=1;});
return ids;
}
function lgSide(ref){
var D=TC.ProData,id=str(ref).split(':')[1],s=id&&D&&typeof D.leagueSide==='function'?D.leagueSide(id):null;
if(!s&&id&&D&&typeof D.overseas==='function')s=D.overseas(id);
return s?s.name:'';
}

function lgLines(p){
var S=isObj(p.stats)?p.stats:{},ids=lgIds(),out={};
function add(o,L){var b=isObj(L.bat)?L.bat:{},w=isObj(L.bowl)?L.bowl:{};o.m+=num(L.m,0);o.runs+=num(b.runs,0);o.wkts+=num(w.wkts,0);o.won+=num(L.won,0);}
Object.keys(isObj(S.cl)?S.cl:{}).forEach(function(k){
var f=k.split('|');
if(!ids[f[0]]||f[2]!=='franchise'|| !isObj(S.cl[k]))return;
if(!out[f[0]])out[f[0]]={id:f[0],m:0,runs:0,wkts:0,won:0,seasons:{}};
add(out[f[0]],S.cl[k]);
});
Object.keys(isObj(S.cs)?S.cs:{}).forEach(function(sn){
var row=S.cs[sn];
if(!isObj(row))return;
Object.keys(row).forEach(function(k){
var f=k.split('|');
if(!out[f[0]]||f[2]!=='franchise'|| !isObj(row[k]))return;
var o=out[f[0]].seasons[sn]||(out[f[0]].seasons[sn]={m:0,runs:0,wkts:0,won:0});
add(o,row[k]);
});
});
Object.keys(out).forEach(function(id){if(!out[id].m)delete out[id];});
return out;
}
function lgLine(o){return pl(o.m,'match','matches')+', '+pl(o.runs,'run')+(o.wkts?', '+pl(o.wkts,'wicket'):'');}

function lgTeamIn(p,id,s){
var g=isObj(p.lg)?p.lg:{},d=isObj(g.deals)&&isObj(g.deals[s])?g.deals[s][id]:null;
if(isObj(d)&&d.team)return lgSide(d.team);
var nt=arr(g.nights).filter(function(x){return isObj(x)&&x.lg===id&&x.s===num(s,0)&&x.sold&&x.team;})[0];
if(nt)return lgSide(nt.team);
var fr=p.contracts&&p.contracts.franchise;
if(id==='tpl'&&isObj(fr)&&num(fr.from,99)<=num(s,0)&&num(fr.until,0)>=num(s,0))return str(fr.teamName);
return'';
}
function lgTitles(p){
var ids=lgIds();
return arr(p.awards).filter(function(a){return isObj(a)&& /^champ:/.test(str(a.id))&&ids[str(a.id).split(':')[1]];})
.map(function(a){var f=str(a.id).split(':');return{id:f[1],s:num(Number(f[2]),num(a.season,0)),text:str(a.text)};});
}
function times(k){return k===1?'once':k===2?'twice':n2(k)+' times';}
var LG_NONE='No league cricket in the book yet. The leagues open on CONTRACTS once you have played a senior match for your province.';
function lgList(p){
var L=lgLines(p),ids=Object.keys(L).sort(function(a,b){return L[b].m-L[a].m;});
var nights=arr(isObj(p.lg)?p.lg.nights:[]);
if(!ids.length){
return A({family:'lg_list',title:'YOUR LEAGUES',big:'NONE YET',text:[nights.length?'No league matches yet. Your name has been in '+pl(nights.length,'auction or draft','auctions and drafts')+': ask me how they went.':LG_NONE],facts:{n:0}});
}
var t=['You\'ve played in '+(ids.length===1?'one franchise league':words(ids.length)+' franchise leagues')+':'];
ids.forEach(function(id){var o=L[id];t.push('· the '+lgName(id)+': '+lgLine(o)+', '+pl(Object.keys(o.seasons).length,'season')+'.');});
var T={m:0,runs:0,wkts:0};
ids.forEach(function(id){T.m+=L[id].m;T.runs+=L[id].runs;T.wkts+=L[id].wkts;});
if(ids.length>1)t.push('In all: '+lgLine(T)+'.');
var ti=lgTitles(p).length;
if(ti)t.push('League titles: '+n2(ti)+'.');
return A({family:'lg_list',title:'YOUR LEAGUES',big:ids.length+(ids.length===1?' LEAGUE':' LEAGUES'),text:t,facts:{n:ids.length,m:T.m}});
}
function lgBest(p,q){
var L=lgLines(p),rows=[];
Object.keys(L).forEach(function(id){Object.keys(L[id].seasons).forEach(function(sn){var o=L[id].seasons[sn];rows.push({id:id,s:Number(sn),o:o,v:o.runs+25*o.wkts});});});
if(!rows.length)return A({family:'lg_best',title:'BEST LEAGUE SEASON',big:'NONE YET',text:[LG_NONE],facts:{n:0}});
var worst= !!(q.c.worst||q.c.worstseason);
rows.sort(function(a,b){return worst?a.v-b.v||a.s-b.s:b.v-a.v||a.s-b.s;});
var r=rows[0],team=lgTeamIn(p,r.id,r.s),champ=lgTitles(p).some(function(x){return x.id===r.id&&x.s===r.s;});
var t=['Your '+(worst?'quietest':'best')+' league season: the '+lgName(r.id)+' in '+seasonText(p,r.s)+(team?', for the '+team:'')+'.',
lgLine(r.o)+(champ?'. Your side won it.':'.')];
if(rows.length>1&& !worst)t.push('I measure a season by its runs, with a wicket worth 25 of them.');
return A({family:'lg_best',title:worst?'QUIETEST LEAGUE SEASON':'BEST LEAGUE SEASON',big:upper(lgName(r.id)),text:t,facts:{id:r.id,s:r.s}});
}
function lgMoney(p){
var g=isObj(p.lg)?p.lg:{},D=isObj(g.deals)?g.deals:{},s0=num(p.season,1),ended= !!(p.cur&&p.cur.ended),tot=0,n=0,best=null,ss={};
Object.keys(D).forEach(function(sn){
var s=Number(sn);
if(!(s<s0||(s===s0&&ended))|| !isObj(D[sn]))return;
Object.keys(D[sn]).forEach(function(id){
var d=D[sn][id];
if(!isObj(d)||d.off||d.missed|| !(num(d.salary,0)>0))return;
tot+=num(d.salary,0);n++;ss[s]=1;
if(!best||d.salary>best.amt)best={amt:num(d.salary,0),id:id,s:s,team:lgSide(d.team)};
});
});
var fr=p.contracts&&p.contracts.franchise,t=[];
if(n)t.push('League deals have paid you '+money(tot)+': '+pl(n,'deal')+' over '+pl(Object.keys(ss).length,'season')+'.','The biggest: '+money(best.amt)+' from the '+(best.team||lgName(best.id))+', the '+lgName(best.id)+' in '+seasonText(p,best.s)+'.');
else t.push('No league deal has paid out yet.');
if(isObj(fr)&&num(fr.until,0)>=s0&&num(fr.salary,0)>0)t.push('Your TPL contract with the '+str(fr.teamName)+' pays '+money(fr.salary)+' a season'+(fr.until?', until the end of '+seasonText(p,fr.until):'')+'.');
t.push('A league pays at the season\'s end. A league you miss for national duty pays nothing.');
return A({family:'lg_money',title:'LEAGUE MONEY',big:n?money(tot):'\u2014',text:t,aside:aside(p,'money'),facts:{total:tot,n:n}});
}
function lgNightText(p,x){
var name=lgName(x.lg),what=x.kind==='draft'?'draft':'auction',team=x.team?lgSide(x.team):'';
if(!x.sold)return'the '+name+' '+what+', '+seasonText(p,x.s)+': '+(x.kind==='draft'?'not picked':'unsold')+'.';
if(x.kind==='draft')return'the '+name+' draft, '+seasonText(p,x.s)+': picked by the '+team+(x.band?' in the '+cap1(str(x.band).toLowerCase())+' round':'')+(x.pick?', pick '+x.pick:'')+'.';
return'the '+name+' auction, '+seasonText(p,x.s)+': sold to the '+team+' for '+money(x.price)+(x.base?' (base price '+money(x.base)+')':'')+'.';
}
function lgNight(p,q){
var all=arr(isObj(p.lg)?p.lg.nights:[]).filter(function(x){return isObj(x)&&x.lg;}),w=' '+nameWords(q.text).join(' ')+' ';
var kind= /(^| )(draft|drafted|undrafted|pick)( |$)/.test(w)&& !/(^| )(auction|auctions|auctioned|unsold)( |$)/.test(w)?'draft': /(^| )(auction|auctions|auctioned|unsold|price)( |$)/.test(w)?'auction':null;
var list=kind?all.filter(function(x){return x.kind===kind;}):all;
if(!list.length){
var none=all.length?'No '+kind+' in the book: your nights were all '+(kind==='draft'?'auctions':'drafts')+'.':'You haven\'t been through an auction or a draft yet. Your agent enters you on CONTRACTS once the leagues open.';
return A({family:'lg_night',title:'THE NIGHTS',big:'NONE YET',text:[none],facts:{n:0}});
}
var last=list[list.length-1],sold=list.filter(function(x){return x.sold;}),t=['Your last one: '+lgNightText(p,last)];
if(list.length>1)t.push('In the book: '+pl(list.length,'night')+', '+(sold.length?(kind==='draft'?'picked ':kind==='auction'?'bought ':'bought or picked ')+times(sold.length):'none of them a deal')+'.');
var top=null;
sold.forEach(function(x){if(x.kind==='auction'&&(!top||num(x.price,0)>num(top.price,0)))top=x;});
if(top&&top!==last)t.push('Your top price: '+money(top.price)+' from the '+lgSide(top.team)+', the '+lgName(top.lg)+' in '+seasonText(p,top.s)+'.');
var firsts=sold.filter(function(x){return x.kind==='draft'&&x.band==='GOLD'&&x.pick===1;}).length;
if(firsts)t.push('First pick of a draft: '+times(firsts)+'.');
var big= !last.sold?(last.kind==='draft'?'NOT PICKED':'UNSOLD'):last.kind==='draft'?(last.band?upper(last.band)+' ROUND'+(last.pick?' · PICK '+last.pick:''):'PICKED'):money(last.price);
return A({family:'lg_night',title:'THE NIGHTS',big:big,text:t,facts:{n:list.length,sold:sold.length}});
}
function lgTitlesA(p){
var T=lgTitles(p),t=[],ids=lgIds();
var tops=arr(p.awards).filter(function(a){var f=str(isObj(a)&&a.id).split(':');return f[0]==='tour'&&ids[f[1]]&&(f[2]==='topBat'||f[2]==='topBowl');});
if(T.length){
t.push('Yes: '+(T.length===1?'one league title':words(T.length)+' league titles')+'.');
T.slice(-4).forEach(function(x){var team=lgTeamIn(p,x.id,x.s);t.push('· the '+lgName(x.id)+', '+seasonText(p,x.s)+(team?', with the '+team:'')+'.');});
}else t.push('Not yet. No franchise league title in the cabinet.');
if(tops.length){
var bat=tops.filter(function(a){return/:topBat:/.test(a.id);}).length,bowl=tops.length-bat;
t.push('You have topped a league\'s '+(bat&&bowl?'runs '+times(bat)+' and its wickets '+times(bowl):bat?'runs '+times(bat):'wickets '+times(bowl))+'.');
}

var names=Object.keys(ids).map(function(id){return lgName(id).toLowerCase();});
var fin=arr(p.book&&p.book.fin).filter(function(x){var c=str(x&&x[1]).toLowerCase();return!!c&&(ids[c]||names.some(function(nm){return c.indexOf(nm)>=0;}));});
if(fin.length)t.push('League finals you played in: '+n2(fin.length)+', won '+n2(fin.filter(function(x){return x[2];}).length)+'.');
if(!T.length&& !Object.keys(lgLines(p)).length)t.push(LG_NONE);
return A({family:'lg_titles',title:'LEAGUE TITLES',big:n2(T.length),text:t,facts:{titles:T.length}});
}

var HANDLERS={
lg_list:lgList,lg_best:lgBest,lg_money:lgMoney,lg_night:lgNight,lg_titles:lgTitlesA,
bat_last:function(p,q){return batLast(p,q,false);},bat_first:function(p,q){return batLast(p,q,true);},bat_count:batCount,
bat_streak:function(p,q){return batStreak(p,q,false);},bat_drought:function(p,q){return batStreak(p,q,true);},
bat_best:function(p,q){return batBest(p,q,false);},bat_worst:function(p,q){return batBest(p,q,true);},bat_avg:batAvg,bat_sr:batSr,
bat_runs:batRuns,bat_recent:batRecent,bat_out:batOut,bat_boundary:batBoundary,bat_fast:batFast,bat_stand:batStand,bat_order:batOrder,
bowl_last:function(p,q){return bowlLast(p,q,false);},bowl_first:function(p,q){return bowlLast(p,q,true);},bowl_count:bowlCount,
bowl_streak:function(p,q){return bowlStreak(p,q,false);},bowl_drought:function(p,q){return bowlStreak(p,q,true);},bowl_best:bowlBest,
bowl_avg:function(p,q){return bowlRate(p,q,'avg');},bowl_econ:function(p,q){return bowlRate(p,q,'econ');},bowl_sr:function(p,q){return bowlRate(p,q,'sr');},
bowl_wkts:bowlWkts,bowl_recent:bowlRecent,bowl_bunny:bowlBunny,
field_catch:fieldCatch,field_keep:fieldKeep,field_runout:fieldRunout,field_drop:fieldDrop,
captain:captain,money:moneyA,money_season:moneySeason,contract:contractA,batdeal:batDeal,form:formA,injury:injuryA,ratings:ratingsA,age:ageA,
select_need:selectNeed,select_ahead:selectAhead,select_caps:selectCaps,
potm:potmA,awards:awardsA,titles:titlesA,records:recordsA,milestone:milestoneA,rival:rivalA,bogey:bogeyA,
results:resultsA,matches:matchesA,vs_record:function(p,q){return vsRecord(p,q,false);},at_record:function(p,q){return vsRecord(p,q,true);},
next_match:nextMatch,team_now:teamNow,season_sum:seasonSum,best_season:bestSeason,career:careerA,
help:helpA,scorer:scorerA,greet:greetA,thanks:thanksA,joke:jokeA,howto:howtoA,

heir:heirA,dreams:dreamsA,setbacks:setbacksA,family:familyA,decline:declineA
};

function howtoA(p,q){
var H=TC.ProAskHelp,h=H&&q.help?H.answer(p,q.help):null;
if(!h)return A({family:'howto',title:'THE SCORER',big:'\u2014',text:['I\'ve lost my place in the book on that one. Ask me another way.'],facts:{}});
var o=A(h);
o.path=h.path;o.go=h.go;o.topic=h.topic;o.none=h.none;
return o;
}


var FILL={
mark:['hundred','fifty','duck','150','double hundred','score in the nineties'],
marks:['hundreds','fifties','ducks','150s','double hundreds','not outs'],
bmark:['five-for','three-for','wicket','hat-trick','four-for'],
bmarks:['five-fors','three-fors','hat-tricks','ten-wicket matches','maidens'],
fmt:['T20s','ODIs','Tests','T10s','first-class cricket'],
lvl:['club cricket','the franchise league','the U19s','the A side','internationals','provincial cricket'],
opp:['%OPP%'],ground:['%GROUND%'],n:['5','10','3'],season:['this season','last season','season 2'],
miles:['1,000 runs','100 wickets','10 hundreds','5,000 runs','50 catches','100 matches'],
thr:['30','40','70']
};
var FORMS={
bat_last:['when did I last score a {mark}','when last did i score a {mark}','when was my last {mark}','my last {mark}','when did I last make a {mark} in {fmt}','last time I got a {mark} against {opp}','when did i last score {thr}','when did I last score a {mark} {season}','when was the last time i got a {mark}','last {mark} at {ground}'],
bat_first:['when did I score my first {mark}','my first {mark}','when was my first {mark} in {fmt}','first {mark} in {lvl}','who was my first {mark} against'],
bat_count:['how many {marks} have I scored','how many {marks} do i have','how many {marks} in {fmt}','number of {marks} against {opp}','how many {marks} {season}','how many times have I scored {thr} or more','total {marks} in {lvl}','how many {marks} at {ground}','how many times have i made a {mark}'],
bat_streak:['how many games have i scored 50 in a row','most {marks} in a row','how many {marks} in a row have i scored','longest run of {marks}','consecutive {marks}','how many innings in a row have I made {thr}','back to back {marks}','whats my best streak of {marks} in {fmt}'],
bat_drought:['how long since my last {mark}','how many innings since my last {mark}','how long have i gone without a {mark}','longest drought without a {mark}','innings since I last made a {mark} in {fmt}'],
bat_best:['what is my highest score','my highest score in {fmt}','best score against {opp}','highest score at {ground}','whats my top score {season}','my biggest innings in {lvl}','my longest innings','what is my career best'],
bat_worst:['what is my lowest score','my worst innings','worst score in {fmt}','lowest score against {opp}'],
bat_avg:['what is my batting average','my average in {fmt}','what do i average against {opp}','my average at {ground}','batting average {season}','whats my average in {lvl}','my average in my last {n} innings','what was my average at 17'],
bat_sr:['what is my strike rate','my strike rate in {fmt}','strike rate {season}','strike rate against {opp}','how fast do i score','whats my sr in {lvl}'],
bat_runs:['how many runs have i scored','total runs in {fmt}','how many runs {season}','runs against {opp}','how many runs at {ground}','my runs in {lvl}','career runs'],
bat_recent:['what did i score last game','my last {n} innings','how did i bat in my last match','scores in my last {n} games','what did I do last match','last {n} knocks'],
bat_out:['how do i usually get out','how many times have i been bowled','how often am I out lbw','how many times have I been caught','how do I get out in {fmt}','how many times have i been run out','how many times stumped','my dismissals'],
bat_boundary:['how many sixes have i hit','how many fours have i hit','sixes in {fmt}','most sixes in an innings','how many sixes {season}','boundaries in {lvl}'],
bat_fast:['what is my fastest fifty','my fastest hundred','quickest hundred in {fmt}','fastest fifty in {lvl}'],
bat_stand:['what is my biggest partnership','who is my best batting partner','best partnership in {fmt}','how many hundred partnerships','my best stand'],
bat_order:['where do i bat','what is my batting position','what number do i bat','can I open the batting'],
bowl_last:['when did i last take a {bmark}','my last {bmark}','when was my last {bmark} in {fmt}','last time i took a {bmark} against {opp}','when did I last take 4 wickets'],
bowl_first:['when did i take my first {bmark}','my first {bmark}','first {bmark} in {lvl}'],
bowl_count:['how many {bmarks} have i taken','how many {bmarks} in {fmt}','number of {bmarks} {season}','how many {bmarks} against {opp}','total {bmarks}'],
bowl_streak:['most matches in a row with a wicket','how many games in a row have i taken a wicket','consecutive {bmarks}','longest wicket streak in {fmt}'],
bowl_drought:['how long since my last {bmark}','how many games without a wicket','matches since my last {bmark}'],
bowl_best:['what are my best bowling figures','best bowling in {fmt}','my best figures against {opp}','best spell {season}','my worst bowling figures'],
bowl_avg:['what is my bowling average','bowling average in {fmt}','bowling average against {opp}','my bowling average {season}'],
bowl_econ:['what is my economy','economy rate in {fmt}','how many runs do i go for an over','my economy {season}'],
bowl_sr:['what is my bowling strike rate','bowling strike rate in {fmt}'],
bowl_wkts:['how many wickets have i taken','wickets in {fmt}','how many wickets {season}','wickets against {opp}','how many wickets at {ground}','total wickets in {lvl}'],
bowl_recent:['my last {n} spells','how did i bowl in my last {n} games','wickets in my last {n} matches'],
bowl_bunny:['who is my bunny','who have i dismissed the most','who have I got out most','my favourite victim'],
field_catch:['how many catches have i taken','catches in {fmt}','when did i last take a catch','most catches in a match','catches {season}'],
field_keep:['how many stumpings have i done','my keeping record','how many byes have i let through'],
field_runout:['how many run outs have i done','how many direct hits'],
field_drop:['how many catches have i dropped','dropped catches'],
captain:['what is my record as captain','am i captain','how do i become captain','how many games have i won as captain'],
money:['how much money do i have','how rich am i','how much have i earned','whats my bank balance'],
money_season:['how much did i earn this season','how much did i earn last season','my best season for money'],
contract:['what is my contract','when does my contract end','what is my salary','how much am I paid a season'],
batdeal:['do i have a bat deal','who sponsors me','whats my bat sponsor'],
form:['am i in form','what is my form','how is my form','am i in a slump'],
injury:['am i injured','how many injuries have i had','when was my last injury','am i fit','how many matches have i missed injured'],
ratings:['what is my overall rating','what is my best skill','what is my weakest skill','how many skill points do i have','whats my ovr'],
age:['how old am i','when is my birthday','what age am i'],

heir:['how is alfie doing','who is alfie','how good is alfie','what level is alfie at','whats alfies rating',

'how is millie doing','what is my daughter doing','how is my son doing','do i have kids','what is the next generation','how is the kid doing'],
dreams:['what dreams have i ticked','what is on my bucket list','how many dreams have i ticked off','which dreams are left'],
setbacks:['what setbacks have i had','my setbacks','how many setbacks have i had'],
family:['do i have a partner','how is my family','who is my mum','am i married'],
decline:['why is my pace dropping','am i getting worse with age','why are my ratings going down','am i getting old'],
select_need:['whats the best way for me to get into the 1st team','what do i need to get picked','how do i get into the national side','when will i get a call up','how do i get promoted','what do i need to do to play for my country','how do i get into the franchise league','how do i get picked for the A side','how close am i to a cap'],
select_ahead:['who is ahead of me','who do i need to beat to get picked','whos the man to beat','where am i in the selectors order','who is keeping me out of the side'],
select_caps:['how many caps do i have','when did i make my debut','when was my first cap','how many internationals have i played'],
potm:['how many player of the match awards do i have','when did i last win player of the match','my first man of the match','how many potms {season}'],
awards:['what awards have i won','how many awards do i have','awards {season}','have i won player of the tournament'],
titles:['how many trophies have i won','how many finals have i played','have i won a title','my last trophy'],
records:['do i hold any records','what records do i have','my records','any world records'],
milestone:['how far am i from {miles}','how many runs until 1000','how close am i to {miles}','whats my next milestone','how many more wickets to 100','how many runs do i need for 5000'],
rival:['who is my rival','tell me about my rival','do i have a nemesis'],
bogey:['who gets me out the most','who is my bogeyman','which bowler has dismissed me most'],
results:['how many games have we won','how many matches have we lost','when did we last win','how many wins in a row','what is my win rate in {fmt}','how many games have we won {season}'],
matches:['how many matches have i played','how many games have i played in {fmt}','how long have i been playing'],
vs_record:['what is my record against {opp}','how do i do against {opp}','my stats v {opp}'],
at_record:['what is my record at {ground}','how do i do at {ground}','my stats at {ground}'],
next_match:['who do we play next','whats my next match','when is the next game'],
team_now:['who do i play for','what teams have i played for','what club am i at'],
season_sum:['how did my season go','how was last season','tell me about season 2','how am i doing this season','what did i do in {season}'],
best_season:['what was my best season','my worst season'],
career:['how is my career going','career summary','how am i doing','sum up my career'],
help:['what can i ask you','help'],
scorer:['who are you','what is your name'],
greet:['hello','hi there'],
thanks:['thanks','cheers'],
joke:['tell me a joke'],

lg_list:['which leagues have i played in','what leagues have i played','how many leagues have i played in','my franchise leagues','how have i done in the leagues','tell me about my league career'],
lg_best:['what was my best league season','my best season in the leagues','my worst league season'],
lg_money:['how much have i earned from leagues','how much money have i made from the leagues','what is my league money','league earnings'],
lg_night:['where did i go in the draft','what pick was i in the draft','how much did i go for at the auction','what was my base price','was i unsold at the auction','have i been drafted','my last auction'],
lg_titles:['have i won a league','how many league titles have i won','have i won any leagues','league titles','have i lost a league final']
};
var FAMILIES=Object.keys(FORMS);
function fillAll(tpl){
var m= /\{(\w+)\}/.exec(tpl);
if(!m)return[tpl];
var opts=FILL[m[1]]||[m[1]],out=[];
opts.forEach(function(o){fillAll(tpl.replace(m[0],o)).forEach(function(x){out.push(x);});});
return out;
}
var FORMS_CACHE=null;

function forms(p){
if(!FORMS_CACHE){
FORMS_CACHE=[];
FAMILIES.forEach(function(f){FORMS[f].forEach(function(tpl){fillAll(tpl).forEach(function(t){FORMS_CACHE.push({family:f,text:t});});});});
}
if(!p)return FORMS_CACHE;
var V=vocabOf(p),opp=V.sides[0]||'them',gr=V.grounds[0]||'home';
return FORMS_CACHE.map(function(x){return{family:x.family,text:x.text.replace('%OPP%',opp).replace('%GROUND%',gr)};});
}




function suggest(p,n){
n=n||6;
if(!p|| !p.stats)return['What can I ask you?'];
var T=lineSum(p);


var HC=[];
try{HC=TC.ProAskHelp&&typeof TC.ProAskHelp.chips==='function'?TC.ProAskHelp.chips(p,2):[];}catch(eH){HC=[];}
if(!num(p.stats.matches,0))return['Who are you?','What can I ask you?'].concat(HC,['Who do we play next?','What do I need to get picked?']).slice(0,Math.max(n,4));
if(n>=5&&HC.length){var withHelp=suggest0(p,n-1,T);withHelp.splice(2,0,HC[0]);return withHelp;}
return suggest0(p,n,T);
}
function suggest0(p,n,T){
var out=[],add=function(q){if(out.indexOf(q)<0)out.push(q);},pool=[];
var I=p.intl||{},bowls=T.bowl.balls>0,bats=T.bat.inns>0;
if(bats)pool.push(T.bat.c100?'When did I last score a hundred?':'What\'s my highest score?');
if(bats&&T.bat.c50+T.bat.c100>=2)pool.push('How many games have I scored 50 in a row?');
if(bats)pool.push('What\'s my batting average?');
if(bowls)pool.push(T.bowl.w5?'When did I last take a five-for?':'What are my best bowling figures?');
if(bowls)pool.push('How many wickets have I taken this season?');
if(!p.retired&&I.status!=='squad')pool.push(p.stage==='school'?'What\'s the best way into the first team?':'What do I need to get picked?');
if(call('ProPathway','board',[p],null))pool.push('Who\'s ahead of me?');
if(call('ProForm','absence',[p],null))pool.unshift('When will I be fit again?');
var nxt=null;try{nxt=Pro()&&Pro().nextEvent?Pro().nextEvent(p):null;}catch(e){nxt=null;}
if(nxt&&nxt.opponent&&p.stats.vs&&p.stats.vs[nxt.opponent.name])pool.push('What\'s my record against '+nxt.opponent.name+'?');
else if(nxt)pool.push('Who do we play next?');
pool.push('How far am I from my next milestone?');

if(isObj(p.lg)&&arr(p.lg.nights).length)pool.push(arr(p.lg.nights).some(function(x){return x&&x.kind==='draft';})?'Where did I go in the draft?':'How much did I go for at the auction?');
if(Object.keys(lgLines(p)).length)pool.push('Which leagues have I played in?');
pool.push('Am I in form?');
if(num(p.stats.matches,0)>=10)pool.push('How did my season go?');
if(topFoe(p,'nem'))pool.push('Who gets me out the most?');
if(num(p.earnings,0)>0)pool.push('How much money have I got?');
if(T.bat.ducks)pool.push('How many ducks have I made?');
if(num(p.stats.potm,0))pool.push('When was my last Player of the Match?');
pool.push('How do I usually get out?');
if(bats)pool.push('What did I score in my last 5 innings?');

if(isObj(p.heir)&&(p.heir.st==='on'||p.heir.st==='o'))pool.push('How is '+(TC.ProHeir&&TC.ProHeir.kidName?TC.ProHeir.kidName(p):'Alfie')+' doing?');
if(num(p.age,0)>=30)pool.push('What dreams have I ticked?');
if(num(p.age,0)>=31)pool.push('Am I getting worse with age?');

var head=pool.slice(0,2),rest=pool.slice(2),k=Math.floor(num(p.stats.matches,0)/3);
head.forEach(add);
for(var i=0;i<rest.length&&out.length<n;i++)add(rest[(i+k)%rest.length]);
return out.slice(0,n);
}
function overlap(a,b){
var A2={},hit=0;
a.forEach(function(w){A2[w]=1;});
b.forEach(function(w){if(A2[w])hit+=w.length>3?2:1;});
return hit;
}
var STOP={what:1,is:1,my:1,i:1,the:1,a:1,do:1,have:1,how:1,in:1,of:1,did:1,am:1,to:1,me:1,you:1,for:1,at:1,was:1,are:1};

function close(text,p,n){
n=n||3;
var ws=normalise(text).split(' ').filter(function(w){return w&& !STOP[w];});
var seen={},scored=[];
forms(p).forEach(function(f){
if(/%/.test(f.text))return;
var fw=normalise(f.text).split(' ').filter(function(w){return w&& !STOP[w];});
var s=overlap(ws,fw);
if(s>0)scored.push({f:f,s:s-fw.length*0.05});
});
scored.sort(function(a,b){return b.s-a.s;});
var out=[];
scored.forEach(function(x){if(out.length>=n||seen[x.f.family])return;seen[x.f.family]=1;out.push(cap1(x.f.text)+'?');});
if(out.length<n)suggest(p,n).forEach(function(q){if(out.length<n&&out.indexOf(q)<0)out.push(q);});
return out;
}


function answer(p,input){
var q=typeof input==='string'|| !input?parse(str(input),p):input;
var out;
if((!p|| !isObj(p.stats))&&q.family!=='howto')out=A({family:q.family||'none',title:'THE SCORER',big:'\u2014',text:['No career in the book. Start one and I\'ll keep it.'],facts:{}});
else if(!q.family|| !HANDLERS[q.family]){
out=A({family:'none',title:'THE SCORER',big:'NOT IN MY BOOK',text:[q.weak
?'That sounds like a how-to, and I keep numbers. I know where things are in the game, though: did you mean one of these?'
:'I don\'t keep that one. I keep runs, wickets, catches, money, form, fitness, selection and the rest of your career. I can tell you where things are in the game, too.'],facts:{}});

var hn=[];
try{hn=TC.ProAskHelp&&typeof TC.ProAskHelp.near==='function'?TC.ProAskHelp.near(q.text,1):[];}catch(eN){hn=[];}
out.suggest=hn.length?(q.weak?hn.concat(close(q.text,p,2)):close(q.text,p,2).concat(hn)):close(q.text,p,3);
out.follow=out.suggest;
}else{
if(q.family!=='howto'&&q.sl.season!==undefined&&typeof q.sl.season==='number'&&(q.sl.season<1||q.sl.season>num(p.season,1))&&q.family!=='season_sum'){
out=A({family:q.family,title:'THE SCORER',big:'\u2014',text:['There\'s no season '+q.sl.season+' in your career'+(q.sl.season>num(p.season,1)?' yet':'')+'. You\'re in season '+num(p.season,1)+'.'],facts:{}});
}else{
try{out=HANDLERS[q.family](p,q);}catch(e){
out=A({family:q.family,title:'THE SCORER',big:'\u2014',text:['I\'ve lost my place in the book on that one. Ask me another way.'],facts:{error:String(e&&e.message||e)}});
}
}
}
out.q=q.text;
out.slots=q.sl;
if(!out.follow|| !out.follow.length)out.follow=followUps(p,q,out);
return out;
}
var FOLLOW={
bat_last:['How many hundreds have I scored?','What\'s my highest score?'],bat_count:['When did I last score a hundred?','How many fifties in a row?'],
bat_streak:['How long since my last fifty?','What did I score in my last 5 innings?'],bat_avg:['What\'s my strike rate?','What do I need to get picked?'],
bowl_last:['How many five-fors have I taken?','What are my best bowling figures?'],bowl_wkts:['What\'s my bowling average?','Who is my bunny?'],
select_need:['Who\'s ahead of me?','Am I in form?'],select_ahead:['What do I need to get picked?','What\'s my batting average?'],
money:['What is my contract?','Do I have a bat deal?'],form:['What did I score in my last 5 innings?','Am I injured?'],
milestone:['How many runs have I scored?','How many wickets have I taken?'],rival:['Who gets me out the most?','Who is my bunny?']
};
function followUps(p,q,out){return(FOLLOW[out.family]||[]).slice(0,2);}

TC.ProAsk={
VERSION:VERSION,LIM:LIM,SCORER:SCORER,FAMILIES:FAMILIES,FORMS:FORMS,
ensure:ensure,afterMatch:afterMatch,matches:matches,
parse:parse,answer:answer,ask:answer,suggest:suggest,close:close,forms:forms,
normalise:normalise,_route:route,_lineSum:lineSum,_listSum:listSum,_fixTypo:fixTypo,
_known:function(w){return has(VOCAB,w);}
};
})(typeof window!=='undefined'?window:globalThis);
