








































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config||{},U=TC.Util||{};
var SC=TC.Scenarios={};


function clamp(v,a,b){return v<a?a:v>b?b:v;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function merge(a,b){var o={},k;for(k in a)if(has(a,k))o[k]=a[k];for(k in b)if(has(b,k)&&b[k]!==undefined)o[k]=b[k];return o;}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function rngOf(seed){return U.makeRng?U.makeRng((seed>>>0)||1):Math.random;}
function hash(s){return U.hashString?U.hashString(String(s)):7;}
function plural(n,a){return n+' '+a+(n===1?'':'S');}
function overs(balls){return Math.floor(balls/6)+'.'+(balls%6);}
function pad2(n){return(n<10?'0':'')+n;}
function pickW(rng,pairs){
var t=0,i;
for(i=0;i<pairs.length;i++)t+=Math.max(0,pairs[i][1]);
var x=rng()*t;
for(i=0;i<pairs.length;i++){x-=Math.max(0,pairs[i][1]);if(x<0)return pairs[i][0];}
return pairs[pairs.length-1][0];
}
function M(){return TC.Match||null;}
function teamOf(id){try{return TC.Data&&TC.Data.getTeam?TC.Data.getTeam(id):null;}catch(e){return null;}}
function hasTeam(id){try{return!!(TC.Data&&TC.Data.hasTeam&&TC.Data.hasTeam(id));}catch(e){return false;}}
function venueOf(id){
var L=TC.Stadium&&TC.Stadium.VENUES?TC.Stadium.VENUES:[];
for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===id)return L[i];
return null;
}
function today(d){var x=d instanceof Date?d:d?new Date(d):new Date();return x.getFullYear()+'-'+pad2(x.getMonth()+1)+'-'+pad2(x.getDate());}


var DEATH={length:{yorker:0.3},slower:0.25};
var NEWBALL={length:{good:0.45,full:0.2}};
var LIBRARY=[

{id:'death-24',kind:'bat',unlock:0,title:'24 OFF THE LAST OVER',short:'24 OFF 6',
brief:'Twenty-four off six balls against their death specialist.',
sub:'He has bowled forty yorkers this season.',
format:'T20',team:'DOC',opp:'SCX',venue:'docks',time:null,overs:20,target:167,
at:{balls:114,runs:143,wickets:6,set:30,bowler:'fast'},goal:{type:'chase'},bias:DEATH,
stars:[{t:'Score 12 or more',runs:12},{t:'Score 18 or more',runs:18},{t:'Win it',win:true}]},
{id:'no-11',kind:'bat',unlock:0,title:'THE NUMBER 11',short:'6 OFF 3',
brief:'Six off three balls. Nine down. The number 11 is backing up.',
sub:'He holds the bat like it might bite him. Do not give him the strike.',
format:'T20',team:'UPT',opp:'WST',venue:'grand',time:null,overs:20,target:139,
at:{balls:117,runs:133,wickets:9,lastWickets:1,set:25,striker:'set',bowler:'fast'},goal:{type:'chase'},bias:DEATH,
stars:[{t:'Win it',win:true},{t:'With a ball to spare',win:true,left:1},{t:'Win with 2 balls to spare',win:true,left:2}]},
{id:'super-final',kind:'bat',unlock:0,title:'SUPER OVER, CUP FINAL',short:'SUPER OVER',
brief:'The final is tied. They made 15 in the Super Over. You need 16.',
sub:'One over each. The trophy is waiting on its table.',
format:'SUPER',team:'IND',opp:'AUS',venue:'megabowl',time:null,overs:1,wickets:2,target:16,
at:{balls:0,runs:0,wickets:0,bowler:'fast'},goal:{type:'chase'},bias:DEATH,final:true,
event:{kind:'t20_world_cup',final:true,teams:['IND','AUS'],nations:['IND','AUS'],title:'T20 WORLD CUP FINAL',trophy:'bats'},
stars:[{t:'Score 10 or more',runs:10},{t:'Win the cup',win:true},{t:'Win the cup with a ball to spare',win:true,left:1}]},
{id:'defend-9',kind:'bowl',unlock:0,title:'DEFEND NINE',short:'DEFEND 9',
brief:'They need nine off the last over. You have the ball.',
sub:'The captain has handed you the ball and gone to fine leg.',
format:'T20',team:'SCX',opp:'DOC',venue:'docks',time:null,overs:20,innings:2,level:'franchise',
first:{runs:160,wickets:6},target:161,at:{balls:114,runs:152,wickets:7,set:25},goal:{type:'defend'},
you:{slot:10,style:'fast',ratings:{accuracy:76,pace:74,movement:60,variation:74,stamina:72}},
stars:[{t:'Defend it',win:true},{t:'Concede 5 or fewer',win:true,conceded:5},{t:'Concede 5 or fewer, take a wicket',win:true,conceded:5,took:1}]},

{id:'dew-chase',kind:'bat',unlock:4,title:'THE DEW CHASE',short:'DEW CHASE',
brief:'Fifty-six off five overs under lights. The ball is a bar of soap.',
sub:'Their spinner can barely grip it.',
format:'T20',team:'NTN',opp:'UPT',venue:'megabowl',time:'night',wx:{dew:1},overs:20,target:174,
at:{balls:90,runs:118,wickets:4,set:30,bowler:'spin'},goal:{type:'chase'},
stars:[{t:'Win it',win:true},{t:'With two balls to spare',win:true,left:2},{t:'Win with 3 balls to spare, 1 wicket down at most',win:true,left:3,lost:1}]},
{id:'green-top',kind:'bat',unlock:4,title:'THE NEW BALL',short:'NEW BALL',
brief:'Day one, a green pitch, low cloud. See off the first eight overs.',
sub:'The ball will swing and seam. Leave well.',
format:'TEST',team:'ENG',opp:'RSA',venue:'koppie',time:null,wx:{sky:'overcast',pitch:'green'},overs:8,target:null,
at:{balls:0,runs:0,wickets:0,bowler:'fast'},goal:{type:'survive',lose:1},bias:NEWBALL,
test:{day:1,session:1,wear:0,ballOvers:0,inn:1,lead:0},
stars:[{t:'Lose one wicket at most',win:true},{t:'Lose none',win:true,lost:0},{t:'Lose none, score 20',win:true,lost:0,runs:20}]},
{id:'hat-trick',kind:'bat',unlock:4,title:'THE HAT-TRICK BALL',short:'HAT-TRICK BALL',
brief:'Two wickets in two balls. You walk in on a hat-trick. 32 off 16 to win.',
sub:'Four slips, a gully and a short leg for the hat-trick ball.',
format:'T20',team:'SCX',opp:'NTN',venue:'grand',time:null,overs:20,target:160,
at:{balls:104,runs:128,wickets:6,lastWickets:2,set:20,striker:'new',bowler:'fast'},goal:{type:'chase'},
stars:[{t:'Win it',win:true},{t:'With two balls to spare',win:true,left:2},{t:'Win with 2 balls to spare, 1 wicket down at most',win:true,left:2,lost:1}]},
{id:'keep-under',kind:'bowl',unlock:4,title:'KEEP IT UNDER 170',short:'UNDER 170',
brief:'The last over of their innings. 158 for 4. Keep it under 170.',
sub:'Their number four has hit six sixes and is now pointing at the stand. The stand is pointing back.',
format:'T20',team:'UPT',opp:'NTN',venue:'grand',time:null,overs:20,innings:1,level:'franchise',target:null,
at:{balls:114,runs:158,wickets:4,set:40},goal:{type:'limit',runs:11},
you:{slot:10,style:'fast',ratings:{accuracy:74,pace:78,movement:62,variation:70,stamina:72}},
stars:[{t:'Concede 11 or fewer',win:true},{t:'Concede 7 or fewer',win:true,conceded:7},{t:'Concede 7 or fewer, take a wicket',win:true,conceded:7,took:1}]},

{id:'rescue',kind:'bat',unlock:9,title:'THE RESCUE',short:'THE RESCUE',
brief:'30 for 5 chasing 150. The top order has gone for a lie-down.',
sub:'The dressing room can hardly watch.',
format:'T20',team:'WST',opp:'UPT',venue:'westville',time:null,overs:20,target:150,
at:{balls:48,runs:30,wickets:5,set:12,bowler:'spin'},goal:{type:'chase'},
stars:[{t:'Get within 20',runs:100},{t:'Win it',win:true},{t:'Win with 3 wickets in hand',win:true,lost:2}]},
{id:'odi-finish',kind:'bat',unlock:9,title:'THE FIFTY-OVER FINISH',short:'35 OFF 24',
brief:'Thirty-five off four overs, five wickets left. Forty-six overs of graft for this.',
sub:'Sore legs. The job is not done yet.',
format:'ODI',team:'SCX',opp:'DOC',venue:'koppie',time:null,overs:50,target:285,
at:{balls:276,runs:250,wickets:5,set:60,bowler:'fast'},goal:{type:'chase'},bias:DEATH,
stars:[{t:'Win it',win:true},{t:'With two balls to spare',win:true,left:2},{t:'Win with 2 balls to spare, 1 wicket down at most',win:true,left:2,lost:1}]},
{id:'nightwatch',kind:'bat',unlock:9,title:'THE NIGHTWATCHMAN',short:'TO STUMPS',
brief:'Four overs to stumps on day two. A wicket just fell. You are the nightwatchman.',
sub:'You are a bowler. You have been padded up since lunch, just in case. This is the case.',
format:'TEST',team:'NZL',opp:'ENG',venue:'snowline',time:null,wx:{sky:'cloudy'},overs:52,target:null,
at:{balls:288,runs:167,wickets:3,lastWickets:1,set:40,striker:'new',bowler:'fast'},goal:{type:'survive',lose:0},
test:{day:2,session:3,wear:0.12,ballOvers:48,inn:2,lead: -173},
stars:[{t:'Make it to stumps',win:true},{t:'And add 8',win:true,runs:8},{t:'Make it to stumps and add 16',win:true,runs:16}]},
{id:'one-wicket',kind:'bowl',unlock:9,title:'ONE MORE WICKET',short:'ONE MORE',
brief:'The last over of a fifty-over final. They need seven. One wicket left.',
sub:'Their number 11 has never faced a ball in this competition.',
format:'ODI',team:'DOC',opp:'WST',venue:'koppie',time:null,overs:50,innings:2,level:'franchise',
first:{runs:271,wickets:7},target:272,at:{balls:294,runs:265,wickets:9,set:40},goal:{type:'defend'},final:true,
you:{slot:10,style:'fast',ratings:{accuracy:74,pace:80,movement:64,variation:66,stamina:70}},
stars:[{t:'Defend it',win:true},{t:'Bowl them out',win:true,took:1},{t:'Bowl them out for 2 or fewer',win:true,took:1,conceded:2}]},
{id:'wet-ball',kind:'bowl',unlock:9,title:'THE WET BALL',short:'DEFEND 12',
brief:'Twelve to defend, heavy dew, the last over. The ball keeps slipping.',
sub:'The towel is soaked through. The ball is no better.',
format:'T20',team:'WST',opp:'NTN',venue:'megabowl',time:null,wx:{dew:1},overs:20,innings:2,level:'franchise',
first:{runs:171,wickets:5},target:172,at:{balls:114,runs:160,wickets:5,set:40},goal:{type:'defend'},
you:{slot:7,style:'medium',ratings:{accuracy:78,pace:62,movement:58,variation:76,stamina:72}},
stars:[{t:'Defend it',win:true},{t:'Concede 7 or fewer',win:true,conceded:7},{t:'Concede 4 or fewer',win:true,conceded:4}]},

{id:'day-five',kind:'bat',unlock:15,title:'BAT OUT THE DAY',short:'BAT OUT THE DAY',
brief:'Day five. Fifteen overs left. Three wickets. Do not get out.',
sub:'They set 412. Nobody is chasing it. The ball is turning square and everybody is watching the clock.',
format:'TEST',team:'ENG',opp:'IND',venue:'cay',time:null,wx:{pitch:'cracked'},overs:76,target:null,
at:{balls:366,runs:171,wickets:7,set:25,bowler:'spin'},goal:{type:'survive',lose:2},
test:{day:5,session:3,wear:0.9,ballOvers:61,inn:4,lead: -240},
stars:[{t:'Save the Test',win:true},{t:'Losing one wicket at most',win:true,lost:1},{t:'Save the Test without losing a wicket',win:true,lost:0}]},
{id:'collapse',kind:'bat',unlock:15,title:'STOP THE ROT',short:'STOP THE ROT',
brief:'61 for 6 after twelve overs, batting first. Get them to something.',
sub:'Six down already. Someone has to stay in.',
format:'T20',team:'DOC',opp:'WST',venue:'docks',time:null,overs:20,target:null,
at:{balls:72,runs:61,wickets:6,set:20,bowler:'medium'},goal:{type:'score',runs:60},
stars:[{t:'Get to 121',runs:60},{t:'Get to 136',runs:75},{t:'Get to 136, lose two at most',runs:75,lost:2}]},
{id:'t10',kind:'bat',unlock:15,title:'TEN-OVER CARNAGE',short:'42 OFF 18',
brief:'Ten-over cricket. 42 off the last three. Seven wickets in hand. Swing.',
sub:'Ten overs leaves no time for blocking. Everyone swings from the first ball.',
format:'T10',team:'UPT',opp:'NTN',venue:'beach',time:null,overs:10,target:121,
at:{balls:42,runs:79,wickets:3,set:30,bowler:'medium'},goal:{type:'chase'},
stars:[{t:'Win it',win:true},{t:'With two balls to spare',win:true,left:2},{t:'Win with 2 balls to spare, 1 wicket down at most',win:true,left:2,lost:1}]},
{id:'final-over',kind:'bowl',unlock:15,title:'THE FINAL OVER',short:'DEFEND 14',
brief:'A World Cup final. Fourteen to defend off the last over. Two wickets left.',
sub:'A billion people are watching.',
format:'T20',team:'AUS',opp:'IND',venue:'grand',time:null,overs:20,innings:2,level:'international',
first:{runs:168,wickets:7},target:169,at:{balls:114,runs:155,wickets:8,set:30},goal:{type:'defend'},final:true,
event:{kind:'t20_world_cup',final:true,teams:['AUS','IND'],nations:['AUS','IND'],title:'T20 WORLD CUP FINAL',trophy:'bats'},
you:{slot:9,style:'fast',ratings:{accuracy:80,pace:82,movement:66,variation:76,stamina:74}},
stars:[{t:'Win the cup',win:true},{t:'Concede 8 or fewer',win:true,conceded:8},{t:'Bowl them out',win:true,took:2}]},

{id:'last-three',kind:'bat',unlock:22,title:'THE LAST THREE',short:'LAST 3 OVERS',
brief:'Batting first, 138 for 4 with three overs left. Set them something enormous.',
sub:'The analyst says 180 is par. The analyst has never faced their left-armer.',
format:'T20',team:'WST',opp:'SCX',venue:'village',time:null,overs:20,target:null,
at:{balls:102,runs:138,wickets:4,set:40,bowler:'fast'},goal:{type:'score',runs:25},bias:DEATH,
stars:[{t:'Add 25',runs:25},{t:'Add 30',runs:30},{t:'Add 36',runs:36}]},
{id:'declaration',kind:'bat',unlock:22,title:'QUICK RUNS, THEN DECLARE',short:'QUICK RUNS',
brief:'Day four. The captain declares in eight overs. He wants fifty more. Quickly.',
sub:'He has his pads off already. He is watching the clock.',
format:'TEST',team:'AUS',opp:'ENG',venue:'beach',time:null,overs:63,target:null,
at:{balls:330,runs:245,wickets:4,set:50,bowler:'spin'},goal:{type:'score',runs:50},
test:{day:4,session:3,wear:0.6,ballOvers:55,inn:3,lead:255},
stars:[{t:'Add 50',runs:50},{t:'Add 60',runs:60},{t:'Add 60, lose one at most',runs:60,lost:1}]},
{id:'spin-death',kind:'bowl',unlock:22,title:'THE SPINNER\'S OVER',short:'DEFEND 11',
brief:'Eleven to defend off the last over, and the captain has thrown you the ball. You bowl leg-spin.',
sub:'He has a theory about leg-spin at the death.',
format:'T20',team:'UPT',opp:'SCX',venue:'westville',time:null,overs:20,innings:2,level:'franchise',
first:{runs:149,wickets:8},target:150,at:{balls:114,runs:139,wickets:6,set:35},goal:{type:'defend'},
you:{slot:8,style:'legspin',ratings:{accuracy:76,pace:44,movement:78,variation:80,stamina:70}},
stars:[{t:'Defend it',win:true},{t:'Concede 6 or fewer',win:true,conceded:6},{t:'Concede 6 or fewer, take a wicket',win:true,conceded:6,took:1}]},

{id:'last-two',kind:'bat',unlock:0,title:'THE LAST TWO BALLS',short:'5 OFF 2',
brief:'Five to win off the last two balls. Eight down. Their quickest has walked back to the sightscreen.',
sub:'Forty thousand phones are up.',
format:'T20',team:'DOC',opp:'UPT',venue:'fort',time:'night',overs:20,target:158,
at:{balls:118,runs:153,wickets:8,set:30,bowler:'fast'},goal:{type:'chase'},bias:DEATH,
stars:[{t:'Score 3 or more',runs:3},{t:'Win it',win:true},{t:'Win off the first of the two',win:true,left:1}]},
{id:'part-timer',kind:'bowl',unlock:0,title:'THE PART-TIMER',short:'DEFEND 6',
brief:'Six to defend off the last over. Every proper bowler is bowled out. You bowl a bit of medium pace.',
sub:'Your last wicket in a match was in the under-15s, off a ball that bounced twice. It still counts. You have checked.',
format:'T20',team:'NTN',opp:'UPT',venue:'westville',time:null,overs:20,innings:2,level:'franchise',
first:{runs:141,wickets:7},target:142,at:{balls:114,runs:136,wickets:6,set:30},goal:{type:'defend'},
you:{slot:4,style:'medium',ratings:{accuracy:74,pace:52,movement:60,variation:66,stamina:60}},
stars:[{t:'Defend it',win:true},{t:'Concede 3 or fewer',win:true,conceded:3},{t:'Concede 3 or fewer, take a wicket',win:true,conceded:3,took:1}]},

{id:'last-pair',kind:'bat',unlock:4,title:'LAST PAIR, NINE TO WIN',short:'9 OFF 8',
brief:'The last pair, nine to win off eight balls. The number 11 is on strike, and already on a career best.',
sub:'Before today the number 11 had never scored a run.',
format:'ODI',team:'WST',opp:'DOC',venue:'village',time:null,overs:50,target:214,
at:{balls:292,runs:205,wickets:9,set:30,striker:'last',bowler:'fast'},goal:{type:'chase'},bias:DEATH,
stars:[{t:'Score 5 or more',runs:5},{t:'Win it',win:true},{t:'Win with 2 balls to spare',win:true,left:2}]},
{id:'five-overs',kind:'bat',unlock:4,title:'FIVE OVERS A SIDE',short:'66 OFF 30',
brief:'Rain all afternoon. Five overs a side. They made 65. The umpires would like it done before the next shower.',
sub:'The groundstaff are standing by the covers.',
format:'T20',team:'SCX',opp:'WST',venue:'snowline',time:'dusk',wx:{sky:'overcast'},overs:5,target:66,
at:{balls:0,runs:0,wickets:0,bowler:'medium'},goal:{type:'chase'},
stars:[{t:'Score 50 or more',runs:50},{t:'Win it',win:true},{t:'Win with a ball to spare',win:true,left:1}]},
{id:'nine-down',kind:'bowl',unlock:4,title:'FIVE TO DEFEND',short:'DEFEND 5',
brief:'They need five off the last over. They are nine down. Their number 11 is on strike.',
sub:'Their number 11 has faced four balls all season.',
format:'T20',team:'UPT',opp:'DOC',venue:'docks',time:null,overs:20,innings:2,level:'franchise',
first:{runs:150,wickets:6},target:151,at:{balls:114,runs:146,wickets:9,set:20,striker:'last'},goal:{type:'defend'},
you:{slot:10,style:'fast',ratings:{accuracy:72,pace:76,movement:60,variation:64,stamina:70}},
stars:[{t:'Defend it',win:true},{t:'Bowl them out',win:true,took:1},{t:'Bowl them out for none',win:true,took:1,conceded:0}]},

{id:'powerplay',kind:'bat',unlock:9,title:'THE POWERPLAY',short:'POWERPLAY',
brief:'A huge chase begins. Six overs with the field up. The captain wants ninety off them and nobody back in the hut.',
sub:'Two fielders allowed out on the rope.',
format:'T20',team:'UPT',opp:'WST',venue:'megabowl',time:'night',overs:6,target:null,
at:{balls:0,runs:0,wickets:0,bowler:'fast'},goal:{type:'score',runs:90},bias:NEWBALL,
stars:[{t:'Add 70',runs:70},{t:'Add 90',runs:90},{t:'Add 90, lose one at most',runs:90,lost:1}]},
{id:'anchor',kind:'bat',unlock:9,title:'SEE IT THROUGH',short:'66 OFF 48',
brief:'Sixty-six off eight overs, eight down. The tail is with you. The tail is looking at you.',
sub:'Farm the strike. The tail cannot hold out for long.',
format:'ODI',team:'NTN',opp:'SCX',venue:'koppie',time:null,overs:50,target:243,
at:{balls:252,runs:177,wickets:8,set:55,bowler:'spin'},goal:{type:'chase'},
stars:[{t:'Win it',win:true},{t:'With three balls to spare',win:true,left:3},{t:'Win with 3 balls to spare, no wicket lost',win:true,left:3,lost:0}]},
{id:'under-300',kind:'bowl',unlock:9,title:'UNDER 300',short:'UNDER 300',
brief:'The last over of their fifty. 291 for 5. Keep it under 300.',
sub:'The scoreboard operator has the three and the two zeroes out ready. Do not make anybody use them.',
format:'ODI',team:'IND',opp:'ENG',venue:'patang',time:null,overs:50,innings:1,level:'international',target:null,
at:{balls:294,runs:291,wickets:5,set:70},goal:{type:'limit',runs:8},
you:{slot:9,style:'fast',ratings:{accuracy:78,pace:80,movement:64,variation:72,stamina:72}},
stars:[{t:'Concede 8 or fewer',win:true},{t:'Concede 5 or fewer',win:true,conceded:5},{t:'Concede 5 or fewer, take a wicket',win:true,conceded:5,took:1}]},

{id:'fourth-innings',kind:'bat',unlock:15,title:'THE FOURTH-INNINGS CHASE',short:'72 TO WIN',
brief:'Day five, the last session. 72 to win off fifteen overs, four wickets left, and the ball is turning.',
sub:'Both sides can win it, and the draw is still there.',
format:'TEST',team:'AUS',opp:'IND',venue:'patang',time:null,wx:{pitch:'dry'},overs:65,target:301,
at:{balls:300,runs:229,wickets:6,set:40,bowler:'spin'},goal:{type:'chase'},
test:{day:5,session:3,wear:0.8,ballOvers:50,inn:4,lead: -72},
stars:[{t:'Get within 20',runs:52},{t:'Win the Test',win:true},{t:'Win the Test, 2 wickets down at most',win:true,lost:2}]},
{id:'village-final',kind:'bat',unlock:15,title:'THE VILLAGE CUP FINAL',short:'15 OFF 6',
brief:'The village cup final. Fifteen off the last over, three wickets left. The whole village is on the boundary.',
sub:'The bowler is the club treasurer. He has not bowled a wide since 1987.',
format:'T10',team:'WST',opp:'SCX',venue:'village',time:null,overs:10,target:101,
at:{balls:54,runs:86,wickets:7,set:18,bowler:'medium'},goal:{type:'chase'},final:true,
stars:[{t:'Score 10 or more',runs:10},{t:'Win the cup',win:true},{t:'Win the cup with a ball to spare',win:true,left:1}]},
{id:'t10-defend',kind:'bowl',unlock:15,title:'TEN-OVER TERROR',short:'DEFEND 10',
brief:'Ten-over cricket. They need ten off the last over with two big hitters in. You bowl off-spin.',
sub:'Both batters have taken their helmets off against the spin.',
format:'T10',team:'SCX',opp:'NTN',venue:'beach',time:'night',overs:10,innings:2,level:'franchise',
first:{runs:128,wickets:5},target:129,at:{balls:54,runs:119,wickets:3,set:35},goal:{type:'defend'},
you:{slot:8,style:'offspin',ratings:{accuracy:78,pace:46,movement:74,variation:76,stamina:70}},
stars:[{t:'Defend it',win:true},{t:'Concede 6 or fewer',win:true,conceded:6},{t:'Concede 6 or fewer, take a wicket',win:true,conceded:6,took:1}]},

{id:'follow-on',kind:'bat',unlock:22,title:'SAVE THE FOLLOW-ON',short:'ADD 20',
brief:'Nine down, twenty short of saving the follow-on, ten overs to stumps. You and the number 11.',
sub:'The number 11 asked what the follow-on is. Batting again, straight after this. He went quiet.',
format:'TEST',team:'NZL',opp:'RSA',venue:'snowline',time:null,wx:{sky:'cloudy'},overs:90,target:null,
at:{balls:480,runs:211,wickets:9,set:45,striker:'set',bowler:'fast'},goal:{type:'score',runs:20},
test:{day:2,session:3,wear:0.15,ballOvers:72,inn:2,lead: -219},
stars:[{t:'Add 10',runs:10},{t:'Add 20',runs:20},{t:'Add 30',runs:30}]}
];
var BY_ID={};
LIBRARY.forEach(function(s){BY_ID[s.id]=s;});
SC.LIBRARY=LIBRARY;


function calById(id){
var W=TC.ScenarioWeeks;
if(typeof id!=='string'||id.indexOf('wk-')!==0|| !W||typeof W.get!=='function')return null;
try{return W.get(id);}catch(e){return null;}
}
function isCal(id){return typeof id==='string'&& /^wk-[a-z0-9][a-z0-9-]{2,23}$/.test(id);}

SC.get=function(id){return BY_ID[id]||calById(id)||dailyById(id)||null;};
SC.list=function(kind){return LIBRARY.filter(function(s){return!kind||s.kind===kind;});};


var DAY=86400000,EPOCH_MON=19723;
function dateOf(d){var x=d instanceof Date?d:(d!==undefined&&d!==null?new Date(d):new Date());return isNaN(x.getTime())?new Date():x;}
function dayNo(d){return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY);}


function week(date){
var d=dateOf(date),dn=dayNo(d),wd=((dn+3)%7+7)%7,mon=dn-wd,thu=mon+3;
var ty=new Date(thu*DAY).getUTCFullYear(),jan1=Math.floor(Date.UTC(ty,0,1)/DAY);
var wk=Math.floor((thu-jan1)/7)+1;
var next=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(7-wd),0,0,0,0).getTime();
return{index:Math.floor((mon-EPOCH_MON)/7),year:ty,week:wk,key:ty+'-W'+pad2(wk),next:next,day:wd};
}
SC.week=week;

SC.weekLabel=function(date){
var d=dateOf(date),mon=new Date(d.getFullYear(),d.getMonth(),d.getDate()-week(d).day),sun=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+6);
var mm=D_MON[mon.getMonth()],sm=D_MON[sun.getMonth()];
return mm===sm?mon.getDate()+'-'+sun.getDate()+' '+mm:mon.getDate()+' '+mm+'-'+sun.getDate()+' '+sm;
};

SC.refreshIn=function(date){var d=dateOf(date);return Math.max(0,week(d).next-d.getTime());};

SC.countdown=function(ms){
var m=Math.max(0,Math.floor(num(ms,0)/60000)),dd=Math.floor(m/1440),hh=Math.floor((m%1440)/60),mm=m%60;

return dd>0?dd+(dd===1?' DAY ':' DAYS ')+hh+'H':hh>0?hh+'H '+pad2(mm)+'M':Math.max(1,mm)+'M';
};
function shuffle(list,rng){
var a=list.slice();
for(var i=a.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}
return a;
}

function cycleLen(){
var nb=SC.list('bat').length,nw=SC.list('bowl').length;
return Math.max(1,Math.ceil(nb/2),nw);
}

function rotation(cycle){
var r=rngOf((0x5CE7A510^Math.imul((cycle|0)+1,0x9E3779B1))>>>0);
var bat=shuffle(SC.list('bat').map(function(s){return s.id;}),r),bowl=shuffle(SC.list('bowl').map(function(s){return s.id;}),r);
var n=cycleLen(),out=[];
for(var w=0;w<n;w++){
var pick=[];
[bat[(2*w)%bat.length],bat[(2*w+1)%bat.length],bowl.length?bowl[w%bowl.length]:bat[(2*w+2)%bat.length]].forEach(function(id){
if(id&&pick.indexOf(id)<0)pick.push(id);
});
for(var k=0;pick.length<3&&k<LIBRARY.length;k++)if(pick.indexOf(LIBRARY[k].id)<0)pick.push(LIBRARY[k].id);
out.push(pick);
}
return out;
}
SC.rotation=rotation;
SC.cycleLen=cycleLen;

SC.rotationWeek=function(date){
var w=week(date),n=cycleLen(),cyc=Math.floor(w.index/n),k=w.index-cyc*n;
return rotation(cyc)[k].slice();
};



SC.featured=function(date){
var rot=SC.rotationWeek(date),W=TC.ScenarioWeeks,cal=[];
try{cal=W&&typeof W.forWeek==='function'?W.forWeek(date):[];}catch(e){cal=[];}
cal=(cal||[]).filter(function(id){return!!calById(id);}).slice(0,3);
if(!cal.length)return rot;
var out=cal.slice(),nb=0,nw=0;
cal.forEach(function(id){if(calById(id).kind==='bowl')nw++;else nb++;});
var needBat=Math.max(0,2-nb),needBowl=Math.max(0,1-nw);
rot.forEach(function(id){
var k=BY_ID[id]?BY_ID[id].kind:'bat';
if(out.length>=3)return;
if(k==='bowl'&&needBowl>0){out.push(id);needBowl--;}else if(k!=='bowl'&&needBat>0){out.push(id);needBat--;}
});
rot.forEach(function(id){if(out.length<3&&out.indexOf(id)<0)out.push(id);});
return out;
};
SC.isFeatured=function(id,date){return SC.featured(date).indexOf(id)>=0;};


var KEY='tonk.scenarios.v1',BAK='tonk.scenarios.bak',WEEKS_KEPT=12;
var IO=null,STORE=null,NOTICE=null;


function io(){
if(IO)return IO;
try{var S=TC.Saves;if(S&&typeof S.getItem==='function')return S;}catch(e){}
try{if(root.localStorage)return root.localStorage;}catch(e){}
return null;
}
function durable(){if(IO)return;try{if(TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}}
function blank(){return{v:1,best:{},played:0,done:0,weeks:{},daily:dailyBlank()};}
function store(){
if(STORE)return STORE;
var s=io(),raw=null,out=blank();
try{raw=s?s.getItem(KEY):null;}catch(e){raw=null;}
if(raw){
try{
var o=JSON.parse(raw);
if(!o||typeof o!=='object'||o.v!==1)throw new Error('version');
if(o.best&&typeof o.best==='object'){
Object.keys(o.best).forEach(function(id){
var b=o.best[id];
if(b&&typeof b==='object'&&(BY_ID[id]||isCal(id)))out.best[id]={stars:clamp(Math.round(num(b.stars,0)),0,3),line:String(b.line||''),at:String(b.at||''),week:String(b.week||'')};
});
}
out.played=Math.max(0,Math.round(num(o.played,0)));
out.done=Math.max(0,Math.round(num(o.done,0)));
if(o.weeks&&typeof o.weeks==='object')out.weeks=o.weeks;
out.daily=dailyClean(o.daily);
}catch(e){
try{if(s)s.setItem(BAK,raw);}catch(e2){}
out=blank();
NOTICE='Your scenario stars could not be read. They were backed up and started fresh.';
}
}
STORE=out;
return STORE;
}
function save(){
var s=io();
if(!s|| !STORE)return false;
try{s.setItem(KEY,JSON.stringify(STORE));durable();return true;}catch(e){return false;}
}

SC.useStorage=function(adapter){IO=adapter||null;STORE=null;NOTICE=null;};
SC.store=store;
SC.notice=function(){store();var n=NOTICE;NOTICE=null;return n;};
SC.best=function(id){
var dn=dailyDayOf(id);
if(dn>=0){var e=store().daily.days[String(dn)];return e?e.s:0;}
var b=store().best[id];return b?b.stars:0;
};

SC.totalStars=function(){var t=0,b=store().best;for(var k in b)if(has(b,k)&&BY_ID[k])t+=b[k].stars;return t;};
SC.maxStars=function(){return LIBRARY.length*3;};



SC.isUnlocked=function(id){
if(dailyDayOf(id)>=0)return!!SC.get(id);
if(isCal(id))return!!calById(id);
return!!BY_ID[id];
};

SC.nextUnlock=function(){return null;};


SC.record=function(id,v,date){
var S=store(),s=BY_ID[id]||calById(id);
if(!s|| !v)return null;
var prev=S.best[id]?S.best[id].stars:0,w=week(date),stars=v.simmed?0:clamp(v.stars|0,0,3);
S.played++;
if(v.done&& !v.simmed)S.done++;
var newBest=stars>prev||(!S.best[id]&& !v.simmed);
if(newBest||(stars===prev&&stars>0))S.best[id]={stars:stars,line:String(v.line||''),at:today(date),week:w.key};
if(SC.isFeatured(id,date)&& !v.simmed){
var wk=S.weeks[w.key]||(S.weeks[w.key]={});
wk[id]=Math.max(wk[id]||0,stars);
var keys=Object.keys(S.weeks).sort();
while(keys.length>WEEKS_KEPT)delete S.weeks[keys.shift()];
}
save();
return{prev:prev,best:Math.max(prev,stars),newBest:stars>prev,stars:stars};
};

SC.weekStars=function(date){
var w=week(date),ids=SC.featured(date),wk=store().weeks[w.key]||{},t=0;
ids.forEach(function(id){t+=Math.max(wk[id]||0,0);});
return{stars:t,of:ids.length*3,ids:ids,key:w.key,week:w.week};
};



var TEMPO={t20:[36,36,9,1,11,7],odi:[48,34,7,1,8,2],test:[70,18,4,1,6,1]};
var VALS=[0,1,2,3,4,6];
var UP={0:1,1:2,2:4,3:4,4:6},DOWN={6:4,4:2,3:2,2:1,1:0};
function styleOf(scn){var f=scn&&scn.format;return f==='TEST'?'test':f==='ODI'?'odi':'t20';}




function script(at,seed,style){
var rng=rngOf(seed),B=Math.max(0,at.balls|0),W=clamp(at.wickets|0,0,B),R=Math.max(0,at.runs|0);
var E=at.wides!==undefined?Math.max(0,at.wides|0):R>=30?Math.round(R*0.035):0;
E=Math.min(E,R);
var RB=R-E,i;

var wk={},tail=clamp(at.lastWickets|0,0,W),pool=[];
for(i=0;i<tail;i++)wk[B-1-i]=true;
for(i=0;i<B-tail;i++)pool.push(i);
pool=shuffle(pool,rng);
for(i=0;i<W-tail&&i<pool.length;i++)wk[pool[i]]=true;

var T=TEMPO[style]||TEMPO.t20,pairs=VALS.map(function(v,k){return[v,T[k]];});
var vals=[],idx=[],sum=0;
for(i=0;i<B;i++){
var v=wk[i]?0:pickW(rng,pairs);
vals.push(v);sum+=v;
if(!wk[i])idx.push(i);
}
var guard=0;
while(sum!==RB&&idx.length&&guard++ <40000){
var j=idx[Math.floor(rng()*idx.length)],cur=vals[j],nv;
if(sum<RB)nv=RB-sum>=2?UP[cur]:(cur<=2?cur+1:undefined);
else nv=sum-RB>=2?DOWN[cur]:(cur>=1&&cur<=3?cur-1:undefined);
if(nv===undefined||nv===5)continue;
sum+=nv-cur;vals[j]=nv;
}

var widesAt={};
for(i=0;i<E&&B>0;i++){var p=Math.floor(rng()*B);widesAt[p]=(widesAt[p]||0)+1;}
var out=[];
for(i=0;i<B;i++){
for(var k2=0;k2<(widesAt[i]||0);k2++)out.push({r:0,w:false,wide:true});
out.push({r:vals[i],w: !!wk[i],wide:false});
}
out.sum=sum+E;
return out;
}
SC.script=script;


function dryRun(items,nBat){
var N=nBat||11,bat=[],s=0,n=1,next=2,legal=0,i;
for(i=0;i<N;i++)bat.push({r:0,b:0,out:false});
for(i=0;i<items.length;i++){
var it=items[i];
if(it.wide)continue;
bat[s].b++;
legal++;
var overDone=legal%6===0,swap;
if(it.w){
bat[s].out=true;
if(next>=N)break;
s=next++;
swap=overDone;
}else{
bat[s].r+=it.r;
swap=it.r%2===1;
if(overDone)swap= !swap;
}
if(swap){var t=s;s=n;n=t;}
}
return{s:s,n:n,bat:bat,legal:legal};
}
SC.dryRun=dryRun;
var SEEDS=32;


function pick(scn){
var at=scn.at||{},base=hash('scenario:'+scn.id),best=null;
for(var k=0;k<SEEDS;k++){
var seed=(base+Math.imul(k,0x2545F491))>>>0,items=script(at,seed,styleOf(scn)),run=dryRun(items);
var a=run.bat[run.s],b=run.bat[run.n];
var set=a.r>=b.r?run.s:run.n,fresh=set===run.s?run.n:run.s;
var ok= !(at.set>0)||run.bat[set].r>=at.set;
var cand={seed:seed,items:items,run:run,set:set,fresh:fresh};
if(ok)return cand;
if(!best||run.bat[set].r>best.run.bat[best.set].r)best=cand;
}
return best;
}
SC.pick=pick;
var PICKS={};
function pickOf(scn){return PICKS[scn.id]||(PICKS[scn.id]=pick(scn));}


function keeperName(st){try{var k=M().keeperPlayer(st);return k?k.short:null;}catch(e){return null;}}
function fielderName(st,rng){
try{var f=M().fieldingPlayers(st)||[];return f.length?f[Math.floor(rng()*f.length)].short:null;}catch(e){return null;}
}
function ballFor(st,it,rng){
if(it.wide)return{runs:0,extras:1,extrasType:'wide',legal:false,boundary:null,dismissal:null,timingGrade:null,callout:null};
var br={runs:it.w?0:it.r,extras:0,extrasType:null,legal:true,boundary: !it.w&&(it.r===4||it.r===6)?it.r:null,
dismissal:null,timingGrade:null,callout:null};
if(it.w){
var bw=M().currentBowler(st),spin= !!bw&&bw.type==='spin';
var how=pickW(rng,[['caught',52],['bowled',17],['lbw',14],['caught_behind',9],['run_out',4],['stumped',spin?6:0]]);
var d={how:how};
if(how==='caught'||how==='run_out')d.fielder=fielderName(st,rng);
else if(how==='caught_behind'||how==='stumped')d.fielder=keeperName(st);
if(!d.fielder)delete d.fielder;
br.dismissal=d;
}
return br;
}

function specialistIdx(st,type){
if(!type|| !st|| !st.bowlers)return-1;
for(var i=st.bowlers.length-1;i>=0;i--)if(st.bowlers[i].type===type)return i;
return-1;
}
function setBowler(st,idx){
if(idx<0|| !st.bowlers[idx]||st.bowlerIdx===idx)return;
if(st.bowlerIdx>=0&&st.bowlers[st.bowlerIdx])st.bowlers[st.bowlerIdx].partial=false;
st.bowlerIdx=idx;
st.bowlers[idx].partial=true;
}
function altBowler(st,not1,not2){
var best= -1;
st.bowlers.forEach(function(b,i){if(i!==not1&&i!==not2&&(best<0||b.oversBowled<st.bowlers[best].oversBowled))best=i;});
return best;
}
var EYE_AT=[25,50,75];
function eyeLevel(v){return v>=EYE_AT[2]?3:v>=EYE_AT[1]?2:v>=EYE_AT[0]?1:0;}

function settle(st,scn,pk,keep){
var at=scn.at||{};
if(keep){st.live=keep.live;st.fire=keep.fire;st.rhythm=keep.rhythm;st.stats=keep.stats;}
st.lastBall=null;
st.freeHit=false;
if(st.status==='in_progress'&&st.batters[st.strikerIdx]&&st.batters[st.nonStrikerIdx]){
var a=st.strikerIdx,b=st.nonStrikerIdx,A=st.batters[a],Bt=st.batters[b],face=a;
var mode=at.striker||'set';
if(mode==='new')face=A.balls<=Bt.balls?a:b;
else if(mode==='tail')face=a===st.batters.length-1?b:b===st.batters.length-1?a:(A.runs>=Bt.runs?a:b);

else if(mode==='last')face=a===st.batters.length-1?a:b===st.batters.length-1?b:(A.runs<=Bt.runs?a:b);
else face=A.runs>=Bt.runs?a:b;
st.strikerIdx=face;st.nonStrikerIdx=face===a?b:a;

var cap=num(at.eye,55);
[st.batters[st.strikerIdx],st.batters[st.nonStrikerIdx]].forEach(function(x){
if(!x)return;
var e=x.eye&&typeof x.eye.value==='number'?x.eye.value:0;
var v=x.balls<2?0:Math.min(e,cap);
x.eye={value:Math.round(v*10)/10,level:eyeLevel(v)};
});
}
st.pickedUp={runs:st.runs,wickets:st.wickets,balls:st.balls,id:scn.id};
}




function fastForward(st,scn,o){
o=o||{};
if(!st|| !scn|| !M())return st;
var at=scn.at||{},pk=pickOf(scn),rng=rngOf(((o.seed>>>0)^0xD15A55)>>>0);
var keep=clone({live:st.live,fire:st.fire,rhythm:st.rhythm,stats:st.stats});
var B=at.balls|0,mOv=Math.floor(B/6),spec=specialistIdx(st,at.bowler);
if(spec>=0&&mOv===0&&B%6!==0)setBowler(st,spec);
for(var i=0;i<pk.items.length&&st.status==='in_progress';i++){
var res=M().applyBall(st,ballFor(st,pk.items[i],rng));
if(spec>=0&&res&&res.events&&res.events.indexOf('new_bowler')>=0){
var ov=Math.floor(st.balls/6);

if(ov===mOv-1&&st.bowlerIdx===spec)setBowler(st,altBowler(st,spec,st.lastBowlerIdx));
else if(ov===mOv&&B%6!==0&&spec!==st.lastBowlerIdx)setBowler(st,spec);
}
}
if(spec>=0&&B%6===0&&spec!==st.lastBowlerIdx)setBowler(st,spec);
settle(st,scn,pk,keep);

if(scn.format==='TEST'){
var t=scn.test||{};
st.oversLimit=scn.overs;
st.test=merge(st.test||{},{day:t.day||1,session:t.session||1,oversToday:Math.floor(B/6),inningsNo:t.inn||1,
lead:num(t.lead,0),declared:false,followOn:false,wear:num(t.wear,0),ballOvers:num(t.ballOvers,Math.floor(B/6))});
var Sh=TC.Shots;
if(Sh&&typeof Sh.createHeat==='function'){
st.batters.forEach(function(b){
if(b.out)return;
try{b.heat=Sh.createHeat('TEST');if(typeof Sh.heatTest==='function')Sh.heatTest(b.heat,{day:st.test.day,session:st.test.session,ballOvers:st.test.ballOvers,wear:st.test.wear});}catch(e){}
});
}
}
return st;
}
SC.fastForward=fastForward;


var PITCH_FEEL={green:{pace:0.75,spin:0.25,bounce:0.6},flat:{pace:0.5,spin:0.4,bounce:0.55},dry:{pace:0.4,spin:0.75,bounce:0.45},
cracked:{pace:0.55,spin:0.85,bounce:0.7}};
function fmtOf(scn){return scn.format==='SUPER'?null:scn.format;}
function conditionsFor(scn,seed){
var Cd=TC.Conditions,v=venueOf(scn.venue),wx=scn.wx||{};
if(!Cd||typeof Cd.make!=='function')return null;
var vEntry=v?merge(v,{}):scn.venue;
if(v&&wx.pitch&&PITCH_FEEL[wx.pitch])vEntry.pitch=merge(PITCH_FEEL[wx.pitch],{kind:wx.pitch});
var o={seed:((seed>>>0)^hash(scn.id))>>>0,venue:vEntry,format:fmtOf(scn)||'T20'};
if(scn.pitchOf)o.pitchOf=scn.pitchOf;
if(scn.time)o.time=scn.time;
if(wx.sky)o.sky=wx.sky;
if(typeof wx.dew==='number')o.dew=wx.dew;
if(scn.format==='TEST')o.days=5;
try{return Cd.make(o);}catch(e){return null;}
}
SC.conditionsFor=conditionsFor;
function wicketsLimit(scn){
var at=scn.at||{},g=scn.goal||{};
if(g.type==='survive')return(at.wickets|0)+Math.max(0,g.lose|0)+1;
return scn.wickets||10;
}
SC.wicketsLimit=wicketsLimit;

SC.matchFor=function(id,seed){
var scn=SC.get(id);
if(!scn||scn.kind!=='bat')return null;
return matchOf(scn,seed);
};


SC.matchForDef=function(scn,seed){return scn&&scn.id&&scn.at?matchOf(scn,seed):null;};
function matchOf(scn,seed){
var id=scn.id;
seed=(seed>>>0)||1;
var fmt=fmtOf(scn),cond=conditionsFor(scn,seed),tgt=scn.target>0?scn.target:null;
var match={overs:scn.overs,wickets:wicketsLimit(scn),final: !!scn.final,inningsNo:tgt?1:0};
if(tgt)match.target=tgt;else match.setTotal=true;
if(fmt)match.format=fmt;
if(scn.bias)match.bowlerBias=clone(scn.bias);
if(cond)match.conditions=cond;
return{id:id,mode:scn.format==='SUPER'?'superover':'chase',team:scn.team,opponent:scn.opp,venue:scn.venue,time:scn.time||null,
target:tgt||undefined,match:match,heat: !!fmt,event:scn.event?clone(scn.event):null,seed:seed,
setup:function(st){return fastForward(st,scn,{seed:seed});}};
}


var LEVEL_BASE={club:44,domestic:57,franchise:66,international:74};


var SHAPE={
batter:[4,1,2,3,1,2,-28,-34,-32,-36,-20,2],
keeper:[0,-2,2,1,1,1,-60,-60,-60,-60,-60,12],
allrounder_pace:[-7,-4,-8,-8,-9,-6,-3,-1,-3,-6,0,1],
allrounder_spin:[-7,-6,-6,-9,-6,-6,-3,-22,-2,-3,0,1],
pace:[-28,-22,-30,-30,-32,-26,3,6,3,-2,3,-2],
spin:[-27,-26,-28,-32,-28,-24,4,-18,5,3,2,-2]
};
var RKEYS=['timing','power','placement','vsPace','vsSpin','temperament','accuracy','pace','movement','variation','stamina','catching'];


function fmTeam(id,level,seed){
var t=teamOf(id);
if(!t)return null;
if(TC.SquadXI&&typeof TC.SquadXI.applyTeam==='function'){
try{var applied=TC.SquadXI.applyTeam(id,t);if(applied&&Array.isArray(applied.players)&&applied.players.length>=11)t=applied;}catch(eXI){}
}
var rng=rngOf((hash('fm:'+t.id)^seed)>>>0),base=LEVEL_BASE[level]||LEVEL_BASE.franchise;
var players=t.players.slice(0,11).map(function(p,i){
var role=p.bowl==='fast'?'pace':p.bowl==='medium'?(i<7?'allrounder_pace':'pace'):p.bowl==='spin'?(i<6?'allrounder_spin':'spin'):'batter';
var shape=SHAPE[i===t.keeper?'keeper':role]||SHAPE.batter,pb=base+(rng()-0.5)*6-(role==='batter'?i*0.6:0),r={};
RKEYS.forEach(function(k,j){r[k]=Math.round(clamp(pb+shape[j]+(rng()-0.5)*8,12,97));});
var style=p.bowl==='fast'?'fast':p.bowl==='medium'?'medium':p.bowl==='spin'?(hash(p.n0||p.name||i)%3===0?'legspin':'offspin'):'medium';
if(TC.Sim&&TC.Sim.styleByTurn)style=TC.Sim.styleByTurn(style,p.arm);
var q={id:p.id||(t.id+'-'+(i+1)),name:p.name,short:p.short,look:p.look,seed:p.seed,bat:p.bat==='L'?'L':'R',arm:p.arm==='L'?'L':'R',
role:role,style:style,ratings:r,keeper:i===t.keeper};
if(p.g==='f')q.g='f';
return q;
});
return{id:t.id,name:t.name,short:t.short||t.name,kit:t.kit||{},level:level||'franchise',keeper:typeof t.keeper==='number'?t.keeper:4,players:players};
}
SC.fmTeam=fmTeam;

function fullScript(fm,at,items,rng,pid){
var FM=TC.FullMatch,startIdx=fm.current;
for(var i=0;i<items.length;i++){
var inn=FM.currentInnings(fm);
if(!inn||fm.result||fm.current!==startIdx||inn.status!=='in_progress')break;
var r=FM.applyBall(fm,ballFor(inn,items[i],rng),{sim:true});
if(pid===null|| !r|| !r.events||r.events.indexOf('new_bowler')<0||fm.current!==startIdx)continue;
var bw=FM.currentBowler(fm);
if(bw&&bw.player&&bw.player.id===pid){
var alt= -1,maxO=fm.maxOversPerBowler||99;
inn.bowlers.forEach(function(e,k){
if(k===inn.lastBowlerIdx||(e.player&&e.player.id===pid)||e.oversBowled>=Math.min(num(e.quota,maxO),maxO))return;
if(alt<0||e.oversBowled<inn.bowlers[alt].oversBowled)alt=k;
});
if(alt>=0)FM.chooseBowler(fm,alt);
}
}
}

SC.fullMatchFor=function(id,seed){
var scn=SC.get(id),FM=TC.FullMatch;
if(!scn||scn.kind!=='bowl'|| !FM|| !TC.Sim|| !M())return null;
seed=(seed>>>0)||1;
var lvl=scn.level||'franchise',A=fmTeam(scn.team,lvl,seed),B=fmTeam(scn.opp,lvl,seed^0xB0B);
if(!A|| !B)return null;
var you=scn.you||{},me=A.players[clamp(you.slot|0,0,A.players.length-1)];
me.role=you.style==='offspin'||you.style==='legspin'?'spin':'pace';
me.style=you.style||'fast';

if(you.arm)me.arm=you.arm;
else if(me.role==='spin')me.arm='R';
me.ratings=merge(me.ratings,you.ratings||{});
me.isPlayer=true;
var idx=scn.innings===1?0:1,cond=conditionsFor(scn,seed),v=venueOf(scn.venue);
var fm=FM.create({format:scn.format,teamA:A,teamB:B,playerId:me.id,battingFirst:idx===1?'A':'B',tossWinner:'A',seed:seed,
venue:scn.venue,venueName:v?v.name:null,level:lvl,conditions:cond||undefined,playerOvers:1,


cameras:true,
event:scn.event?clone(scn.event):undefined});
var rng=rngOf(((seed>>>0)^0xF0115)>>>0);
if(idx===1){

var f=scn.first||{runs:(scn.target|0)-1,wickets:6};
var fi=script({balls:fm.overs*6,runs:f.runs,wickets:f.wickets},hash('first:'+scn.id),styleOf(scn));
fullScript(fm,null,fi,rng,null);
if(fm.current!==1)return null;
}
var pk=pickOf(scn),inn=FM.currentInnings(fm);
fullScript(fm,scn.at,pk.items,rng,me.id);
inn=FM.currentInnings(fm);
if(!inn||fm.result||inn.balls!==(scn.at.balls|0))return null;
settle(inn,scn,pk,null);
var mine= -1;
inn.bowlers.forEach(function(e,k){if(e.player&&e.player.id===me.id)mine=k;});
if(mine<0)return null;
var ch=FM.chooseBowler(fm,mine);
if(!ch|| !ch.ok)return null;
return{fm:fm,playerId:me.id,idx:idx,venue:scn.venue,scn:scn};
};



SC.moment=function(id){
var scn=SC.get(id);
if(!scn)return null;
var pk=pickOf(scn),at=scn.at||{},batT=teamOf(scn.kind==='bowl'?scn.opp:scn.team),bowlT=teamOf(scn.kind==='bowl'?scn.team:scn.opp);
var crease=[];
if((at.balls|0)>0||(at.wickets|0)>0){
var r=pk.run,a=r.bat[r.s],b=r.bat[r.n],face=r.s;
var mode=at.striker||'set',last=10;
if(mode==='new')face=a.b<=b.b?r.s:r.n;
else if(mode==='tail')face=r.s===last?r.n:r.n===last?r.s:(a.r>=b.r?r.s:r.n);
else if(mode==='last')face=r.s===last?r.s:r.n===last?r.n:(a.r<=b.r?r.s:r.n);
else face=a.r>=b.r?r.s:r.n;
[face,face===r.s?r.n:r.s].forEach(function(i,k){
var p=batT&&batT.players[i];
crease.push({name:p?upper(p.short):'#'+(i+1),runs:r.bat[i].r,balls:r.bat[i].b,on:k===0,no:i+1});
});
}else if(batT){
crease.push({name:upper(batT.players[0].short),runs:0,balls:0,on:true,no:1},{name:upper(batT.players[1].short),runs:0,balls:0,on:false,no:2});
}
var bowler=null;
if(scn.kind==='bowl'){
var me=bowlT&&scn.you?bowlT.players[scn.you.slot|0]:null;
bowler={name:me?upper(me.short):'YOU',type:scn.you&&scn.you.style?upper(scn.you.style==='legspin'?'leg-spin':scn.you.style==='offspin'?'off-spin':scn.you.style):'FAST',you:true};
}else if(at.bowler&&bowlT){
for(var i=bowlT.players.length-1;i>=0;i--)if(bowlT.players[i].bowl===at.bowler){bowler={name:upper(bowlT.players[i].short),type:upper(at.bowler),you:false};break;}
}
return{crease:crease,bowler:bowler};
};


function ballsLeftOf(st){return st&&isFinite(st.oversLimit)?Math.max(0,Math.round(st.oversLimit*6-st.balls)):0;}





SC.outcome=function(scn,x,o){
o=o||{};
var at=scn.at||{},g=scn.goal||{},out={done:false,tied:false,simmed: !!o.simmed};
if(scn.kind==='bowl'){
var fm=x,inn=fm&&fm.innings?fm.innings[o.idx!==undefined?o.idx:(scn.innings===1?0:1)]:null;
if(!inn)return out;
out.conceded=inn.runs-(at.runs|0);out.took=inn.wickets-(at.wickets|0);out.balls=inn.balls-(at.balls|0);
out.left=ballsLeftOf(inn);out.runs=out.conceded;out.lost=0;
out.need=scn.target?Math.max(0,scn.target-inn.runs):null;
if(g.type==='defend'){
var res=fm.result;
out.tied= !!(res&&res.tied);
out.done= !!(res&&res.winner==='A'&& !res.tied);
out.margin=res&&res.margin&&res.margin.runs?res.margin.runs:0;
}else if(g.type==='limit')out.done=inn.status!=='in_progress'&&out.conceded<=(g.runs|0);
out.status=fm.result?(out.done?'won':'lost'):inn.status;
out.allOut=inn.wickets>=inn.wicketsLimit;
return out;
}
var st=x;
if(!st)return out;
out.runs=st.runs-(at.runs|0);out.balls=st.balls-(at.balls|0);out.left=ballsLeftOf(st);out.lost=st.wickets-(at.wickets|0);
out.took=0;out.conceded=0;out.status=st.status;
out.need=scn.target?Math.max(0,scn.target-st.runs):null;
out.allOut=st.wickets>=st.wicketsLimit;
if(g.type==='chase'){out.done=st.status==='won';out.tied=st.status==='tied';}
else if(g.type==='survive')out.done=st.status!=='in_progress'&& !out.allOut;
else if(g.type==='score')out.done=out.runs>=(g.runs|0);
return out;
};



SC.simmedOwn=function(fm,from){
var log=fm&&Array.isArray(fm.log)?fm.log:[],pid=fm?fm.playerId:null;
if(pid===null||pid===undefined)return false;
for(var i=Math.max(0,from|0);i<log.length;i++){var e=log[i];if(e&&e.sim&&(e.b===pid||e.s===pid))return true;}
return false;
};


SC.finalLine=function(scn,out){
if(!scn|| !out||typeof out.balls!=='number'|| !isFinite(out.balls))return'';
var at=scn.at||{},bowl=scn.kind==='bowl',g=(scn.goal||{}).type;
var runs=(at.runs|0)+num(bowl?out.conceded:out.runs,0),wk=(at.wickets|0)+num(bowl?out.took:out.lost,0),balls=(at.balls|0)+out.balls;
var line='FINAL · '+(out.allOut?runs+' ALL OUT':runs+'/'+wk)+' ('+overs(balls)+' OV)',res='';
if(out.tied)res='TIED';
else if(g==='defend')res=out.done?(out.margin>0?'WON BY '+plural(out.margin,'RUN'):'WON'):out.status==='lost'?'LOST':'';
else if(g==='chase')res=out.done?'WON'+(out.left>0?' WITH '+plural(out.left,'BALL')+' LEFT':' OFF THE LAST BALL'):out.need>1?'LOST BY '+plural(out.need-1,'RUN'):'LOST';
return res?line+' · '+res:line;
};
function starMet(s,out){
if(!s)return false;
if(s.win&& !out.done)return false;
if(s.runs!==undefined&& !(num(out.runs,0)>=s.runs))return false;
if(s.left!==undefined&& !(num(out.left,0)>=s.left))return false;
if(s.lost!==undefined&& !(num(out.lost,0)<=s.lost))return false;
if(s.took!==undefined&& !(num(out.took,0)>=s.took))return false;
if(s.conceded!==undefined&& !(num(out.conceded,99)<=s.conceded))return false;
return true;
}
var LINES={

chase:{won:['Done with {left} to spare.','Got there. The dressing room has stopped pretending to be calm.',
'Chased down with {left} left. Their bowlers are staring at the ground.','Won. You can take your helmet off now.'],
last:['Off the last ball. What a finish.','Won off the last ball. Breathe out.',
'The last ball, and the winning runs. That is the one they will talk about.'],
tied:['Tied. Somehow that feels worse than losing.','Tied. Both dressing rooms are quiet.'],


lost:['Lost by {by}. Their bowlers held on.','Lost by {by}.','Lost by {by}. The target will still be there next time.']},
survive:{won:['Saved. They needed one more wicket and never got it.','Still there at the end. Job done.',
'Survived. Their bowlers ran out of overs before you ran out of patience.'],
lost:['All out with {left} to go. The dressing room has gone very quiet.','Gone with {left} left.',
'{left} short of safety. Their fielders are already celebrating.']},
score:{won:['{runs} added. Good hitting.','{runs} from the moment.','{runs} added. The bowlers will be glad to sit down.'],
lost:['{runs} added. Not enough.','Only {runs}.','{runs} added. The next try needs a few more.']},
defend:{won:['Defended. You may now point at the dressing room.','They fell short. Well bowled.',
'Defended. That ball is going on your shelf at home.'],
tied:['Tied. Level on runs.','Tied. Neither side knows whether to clap.'],
lost:['They got there.','Gone. The captain has taken the ball back very gently.','They chased it. The bowling coach is writing notes.']},

limit:{won:['{conceded} off the over. The scoreboard barely moved.','Only {conceded} conceded. Your captain says that was the plan all along.',
'{conceded} off the over. The batters never got going.'],
lost:['{conceded} off the over. The batters got hold of that one.','{conceded} conceded. Too many.']}
};
function lineFor(scn,out,seed){
var g=(scn.goal||{}).type||'chase',L=LINES[g]||LINES.chase,list;
if(out.simmed)return'Simulated. The stars only count what you play.';
if(out.tied&&L.tied)list=L.tied;
else if(out.done)list=g==='chase'&&out.left===0&&L.last?L.last:L.won;
else list=L.lost;
var s=list[(seed>>>0)%list.length];
return s.replace('{left}',plural(num(out.left,0),'ball').toLowerCase()).replace('{short}',String(Math.max(0,num(out.need,0))))
.replace('{by}',plural(Math.max(1,num(out.need,0)-1),'run').toLowerCase())
.replace('{runs}',String(num(out.runs,0))).replace('{conceded}',String(num(out.conceded,0)));
}

SC.verdict=function(scn,out,seed){
var met=(scn.stars||[]).map(function(s){return starMet(s,out);}),stars=0;
for(var i=0;i<met.length;i++){if(met[i])stars++;else break;}
if(out.simmed)stars=0;
var g=(scn.goal||{}).type,tone=out.done?'won':out.tied?'tie':'lost';
var banner=out.simmed?'SIMULATED':out.done?(g==='survive'?'SAVED':g==='defend'?'DEFENDED':'DONE IT'):out.tied?'TIED':stars>0?'SO CLOSE':'NOT TODAY';
return{stars:stars,met:met,done: !!out.done&& !out.simmed,tone:tone,banner:banner,line:lineFor(scn,out,num(seed,hash(scn.id+JSON.stringify(out)))),simmed: !!out.simmed};
};



SC.objective=function(scn){
var g=scn.goal||{},at=scn.at||{},left=scn.overs*6-(at.balls|0);
if(g.type==='chase')return'WIN: '+(scn.target-at.runs)+' OFF '+plural(left,'BALL');
if(g.type==='survive'){
var all=(at.wickets|0)+(g.lose|0)+1>=10;
return'SURVIVE '+(left%6?overs(left)+' OVERS':plural(left/6,'OVER'))+(all?'':g.lose?' · LOSE '+g.lose+' AT MOST':' · LOSE NONE');
}
if(g.type==='score')return'ADD '+g.runs+' IN '+(left%6?overs(left)+' OVERS':plural(left/6,'OVER'));
if(g.type==='defend')return'DEFEND: THEY NEED '+(scn.target-at.runs)+' OFF '+left;
if(g.type==='limit')return'CONCEDE '+g.runs+' OR FEWER';
return'';
};

SC.hud=function(scn,st){
if(!scn|| !st)return null;
var g=scn.goal||{},at=scn.at||{},left=ballsLeftOf(st),items=[];
if(g.type==='chase')items=[{k:'NEED',v:String(Math.max(0,scn.target-st.runs)),big:true},{k:'BALLS',v:String(left),warn:left<=3}];
else if(g.type==='survive'){
var can=Math.max(0,(g.lose|0)-(st.wickets-(at.wickets|0)));
items=[{k:'OVERS',v:overs(left),big:true},{k:'CAN LOSE',v:String(can),warn:can===0}];
}else if(g.type==='score')items=[{k:'ADDED',v:(st.runs-(at.runs|0))+'/'+g.runs,big:true,hot:st.runs-(at.runs|0)>=g.runs},{k:'BALLS',v:String(left)}];



else if(g.type==='defend')items=[];
else if(g.type==='limit'){
var c=st.runs-(at.runs|0);
items=[{k:'CONCEDED',v:c+'/'+g.runs,big:true,warn:c>g.runs},{k:'BALLS',v:String(left)}];
}

var bowl=scn.kind==='bowl',live={done:false,runs:st.runs-(at.runs|0),left:left,lost:bowl?0:st.wickets-(at.wickets|0),
took:bowl?st.wickets-(at.wickets|0):0,conceded:bowl?st.runs-(at.runs|0):0};
var best='',stars=scn.stars||[],mark='';
for(var i=0;i<stars.length;i++){
mark+='\u2605';
if(!stars[i]|| !stars[i].t)continue;
if(!stars[i].win&&stars[i].conceded===undefined&&stars[i].lost===undefined&&stars[i].left===undefined&&starMet(stars[i],live))continue;
best=mark+' '+upper(stars[i].t);
break;
}

var race='';
if(scn.daily>=0){var de=store().daily.days[String(scn.daily)];if(de&&de.m)race='YOUR BEST: '+upper(de.m);}
return{title:scn.short||scn.title,items:items,best:best,race:race};
};
var TIME_WORD={day:'DAY',dusk:'TWILIGHT',night:'UNDER LIGHTS'};
var FORMAT_WORD={T20:'T20',ODI:'ONE-DAY',T10:'T10',TEST:'TEST MATCH',SUPER:'SUPER OVER'};


SC.card=function(id,date){
var scn=SC.get(id);
if(!scn)return null;
var at=scn.at||{},v=venueOf(scn.venue),batT=teamOf(scn.kind==='bowl'?scn.opp:scn.team),fldT=teamOf(scn.kind==='bowl'?scn.team:scn.opp);
var time=scn.time||(v&&v.time)||'day',left=scn.overs*6-(at.balls|0),mom=SC.moment(id)||{crease:[],bowler:null};

var bName=function(t){return t.women&&t.abbr?String(t.abbr):upper(t.short||t.name);};
var board={bat:batT?bName(batT):upper(scn.team),batId:batT?batT.id:scn.team,fld:fldT?bName(fldT):upper(scn.opp),fldId:fldT?fldT.id:scn.opp,
score:(at.runs|0)+'/'+(at.wickets|0),overs:overs(at.balls|0),of:scn.format==='TEST'?null:scn.overs,target:scn.target||null,line:''};
if(scn.target)board.line='NEED '+(scn.target-at.runs)+' OFF '+left;
else if(scn.format==='TEST')board.line='DAY '+((scn.test&&scn.test.day)||1)+' · '+(left%6?overs(left):left/6)+' OVERS LEFT';
else board.line=(scn.goal&&scn.goal.type==='limit'?'THE LAST OVER':plural(Math.ceil(left/6),'OVER')+' LEFT');
if(scn.target&&at.balls>0)board.rrr=Math.round((scn.target-at.runs)*60/Math.max(1,left))/10;
var chips=[];
chips.push(FORMAT_WORD[scn.format]||scn.format);
if(scn.format!=='TEST'||time!=='day')chips.push(TIME_WORD[time]||'DAY');
var wx=scn.wx||{};
if(wx.sky)chips.push(upper(wx.sky));
if(typeof wx.dew==='number'&&wx.dew>0)chips.push('DEW');
var pk=wx.pitch||(v&&v.pitch&&v.pitch.kind)||null;
if(pk)chips.push(upper(pk)+' PITCH');
if(scn.test&&scn.test.day)chips.push('DAY '+scn.test.day+(scn.test.wear>=0.7?' · BIG TURN':''));
if(scn.final)chips.push('FINAL');
return{id:id,kind:scn.kind,title:scn.title,brief:scn.brief,sub:scn.sub,venue:v?upper(v.name):upper(scn.venue),
eyebrow:(FORMAT_WORD[scn.format]||scn.format)+' · '+(v?upper(v.name):upper(scn.venue)),board:board,crease:mom.crease,bowler:mom.bowler,
objective:SC.objective(scn),stars:(scn.stars||[]).map(function(s){return s.t;}),chips:chips,best:SC.best(id),
locked: !SC.isUnlocked(id,date),unlock:scn.unlock,featured:SC.isFeatured(id,date),goal:scn.goal?scn.goal.type:null,
daily:scn.daily>=0?{day:scn.daily,key:dailyKey(scn.daily),label:dailyLabel(scn.daily)}:null,
tag:scn.cal&&scn.cal.tag?scn.cal.tag:''};
};

function shareLink(t,k){var S=TC.Share;return S&&typeof S.withLink==='function'?S.withLink(t,k):t;}
SC.shareText=function(scn,v,out,date){
var st='',i;
for(i=0;i<3;i++)st+=i<(v?v.stars:0)?'\u2605':'\u2606';
var g=(scn.goal||{}).type,what='';
if(out){

var at=scn.at||{},ask=scn.target?scn.target-(at.runs|0):0,of=scn.overs*6-(at.balls|0);
var balls=function(n){return n+(n===1?' ball':' balls');};
if(g==='chase')what='Needed '+ask+' off '+of+', got '+num(out.runs,0)+(out.done&&out.left?' with '+balls(out.left)+' to spare':'');
else if(g==='survive')what='Faced '+balls(num(out.balls,0))+', lost '+num(out.lost,0);
else if(g==='score')what='Added '+num(out.runs,0)+' off '+balls(num(out.balls,0));
else if(g==='defend'||g==='limit')what='Conceded '+num(out.conceded,0)+' off '+balls(num(out.balls,0))+(out.took?', '+out.took+(out.took===1?' wicket':' wickets'):'');
}
var w=week(date),feat=SC.isFeatured(scn.id,date);
return shareLink('MATCHDAY CRICKET · SCENARIO\n'+scn.title+' '+st+'\n'+(what?what+'. ':'')+(v&&v.line?v.line:'')+
(feat?'\nThis week\'s scenarios (week '+w.week+'). Your turn.':''),'scenario');
};















var DAY_MS=86400000,DAILY_EPOCH=Math.floor(Date.UTC(2026,0,1)/DAY_MS),DAYS_KEPT=30;
var D_CLUBS=['WST','SCX','DOC','NTN','UPT'];
var D_NATIONS=['RSA','ENG','IND','AUS','NZL','PAK','SRI','WIN','BAN','AFG','IRE','ZIM','NED','SCO','USA','NAM'];
var D_VENUES=['westville','docks','grand','village','beach','koppie','snowline','cay','megabowl','fort','mirage','patang'];
var D_LIT={docks:1,megabowl:1,mirage:1,patang:1};
var D_TEST=['westville','grand','village','beach','koppie','snowline','cay','fort'];
var D_WEEK=['chase','chase','defend','chase','survive','chase','defend'];
var D_WORD=['NONE','ONE','TWO','THREE','FOUR','FIVE','SIX'];
var D_WD=['MON','TUE','WED','THU','FRI','SAT','SUN'];
var D_MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
var D_BOWLER={fast:'Their quickest bowler has the ball.',medium:'Their medium-pacer has the ball. {He} calls them cutters.',
spin:'Their spinner has the ball. Brave.'};


function dBowlerLine(opp,type){
var t=TC.Data&&TC.Data.hasTeam&&TC.Data.hasTeam(opp)?TC.Data.getTeam(opp):null,who=null;
if(t)for(var i=0;i<t.players.length;i++)if(t.players[i].bowl===type)who=t.players[i];
return TC.Pron?TC.Pron.fill(D_BOWLER[type],who):D_BOWLER[type];
}



var D_SUBS={
chase:['Every dot ball from here makes the ask bigger.','The field is back on the rope. The singles are there to take.',
'One clean hit and the sum looks very different.','Their captain has had a long word with the bowler. They have a plan.',
'Run the first one hard. Twos win chases like this.','The crowd is on its feet for every ball now.',
'Watch the ball, not the scoreboard.','A boundary now and the ask comes right down.',
'Their fielders are diving at everything. Runs will have to be earned.','Both sides think they can win this from here.'],
final:['It is a final. Win this and the trophy is yours.','It is a final. The trophy goes to the side that holds its nerve.',
'It is a final. A whole season comes down to these balls.'],
defend:['Six balls. Keep it tight and make them take the risks.','Hit your length. They need boundaries, so give them no width.',
'A dot ball now is worth almost as much as a wicket.','The field is set for full and straight. Bowl to it.',
'They have to go for it. That gives you a chance at a wicket.','One loose ball and the game is theirs.',
'Your best fielders are out where the big hits go.','One ball at a time. Forget the last one and bowl the next.'],
survive:['The light is fading and the bowlers are running in harder.','The fielders are round the bat, waiting for an edge.',
'Short leg is close enough to touch.','The umpires keep checking the time. Close of play is near.',
'They want one more wicket before stumps. Give them nothing.','Leave what you can. Every ball you see off is one fewer.',
'Runs are a bonus here. Your wicket is what matters.','Your partner meets you mid-pitch after every over. Keep each other going.']
};

SC.SUBS=D_SUBS;
SC.BIAS={death:DEATH,newball:NEWBALL};


function dailyDay(date){var d=dateOf(date);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY_MS);}

function dailyRefreshIn(date){var d=dateOf(date);return Math.max(0,new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime()-d.getTime());}

function tzEast(){try{return new Date().getTimezoneOffset()<0;}catch(e){return false;}}
function dailyKey(dn){var d=new Date(dn*DAY_MS);return d.getUTCFullYear()+pad2(d.getUTCMonth()+1)+pad2(d.getUTCDate());}
function dailyWd(dn){return((dn+3)%7+7)%7;}

function dailyLabel(dn){var d=new Date(dn*DAY_MS);return D_WD[dailyWd(dn)]+' '+d.getUTCDate()+' '+D_MON[d.getUTCMonth()];}

function dailyDayOf(id){
var m=typeof id==='string'? /^daily-(\d{4})(\d{2})(\d{2})$/.exec(id):null;
if(!m)return-1;
var dn=Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3])/DAY_MS);
return isFinite(dn)&&dn>=DAILY_EPOCH&&dailyKey(dn)===m[1]+m[2]+m[3]?dn: -1;
}

function dInt(r,a,b){return a+Math.floor(r()*(b-a+1));}
function dPick(r,list){return list[Math.floor(r()*list.length)];}





var D_FAMOUS=null;
function dSides(r,pool){
var a=dPick(r,pool),b=a;
while(b===a)b=dPick(r,pool);
return D_FAMOUS?[D_FAMOUS.a,D_FAMOUS.b]:[a,b];
}
function dOvers(fmt){return fmt==='ODI'?50:fmt==='T10'?10:20;}
function dRate(r,fmt){return fmt==='ODI'?4.8+r()*1.2:fmt==='T10'?8.5+r()*2.5:7.2+r()*1.8;}

function dGround(r,fmt){
var v=dPick(r,D_VENUES),lit= !!D_LIT[v],time=null,wx=null;
if(!lit&&fmt!=='ODI'&&r()<0.2){time='night';lit=true;}
if(lit&&r()<0.35)wx={dew:1};
else if(!lit&&r()<0.15)wx={sky:'overcast'};
return{venue:v,time:time,wx:wx};
}

function dChase(r){
var fmt=pickW(r,[['T20',70],['T10',15],['ODI',15]]),ov=dOvers(fmt);
var B=pickW(r,[[6,55],[12,30],[18,15]]);
var W=B===6?pickW(r,[[1,12],[2,30],[3,33],[4,25]]):pickW(r,[[2,15],[3,35],[4,30],[5,20]]);
var ask=B===6?dInt(r,11,17):B===12?dInt(r,19,27):dInt(r,35,44);
if(fmt==='ODI')ask=Math.round(ask*0.85);
if(W===1)ask-=2;
var sides=dSides(r,r()<0.45?D_CLUBS:D_NATIONS),g=dGround(r,fmt);
var bowler=B===18?pickW(r,[['fast',45],['medium',30],['spin',25]]):pickW(r,[['fast',65],['medium',25],['spin',10]]);
var balls=ov*6-B,runs=Math.round(dRate(r,fmt)*balls/6),fresh=W>1&&r()<0.3,fin=r()<0.1;
var at={balls:balls,runs:runs,wickets:10-W,set:Math.min(dInt(r,18,52),runs-20),bowler:bowler};
if(fresh||W===1){at.lastWickets=1;at.striker=fresh?'new':'set';}
var low=ask-(B===6?5:B===12?6:10),spare=B/6;
var s={kind:'bat',format:fmt,team:sides[0],opp:sides[1],venue:g.venue,time:g.time,overs:ov,target:runs+ask,at:at,
goal:{type:'chase'},final:fin,
title:ask+' OFF THE LAST '+(B===6?'OVER':D_WORD[spare]+' OVERS'),short:ask+' OFF '+B,
brief:ask+' to win off '+B+' balls. '+(W===1?'One wicket left.':W+' wickets in hand.')+' '+dBowlerLine(sides[1],bowler),
sub:dPick(r,fin?D_SUBS.final:D_SUBS.chase),
stars:[{t:'Score '+low+' or more',runs:low},{t:'Win it',win:true},
{t:spare===1?'With a ball to spare':'With '+D_WORD[spare].toLowerCase()+' balls to spare',win:true,left:spare}]};
if(g.wx)s.wx=g.wx;
if(bowler!=='spin'&&B<=12)s.bias=DEATH;
return s;
}

function dDefend(r){
var fmt=pickW(r,[['T20',70],['T10',15],['ODI',15]]),ov=dOvers(fmt);
var Wl=pickW(r,[[1,10],[2,25],[3,30],[4,20],[5,15]]),N=Wl===1?dInt(r,5,9):dInt(r,8,14);
var clubs=r()<0.45,sides=dSides(r,clubs?D_CLUBS:D_NATIONS),g=dGround(r,fmt);
var style=pickW(r,[['fast',45],['medium',25],['legspin',15],['offspin',15]]),spin=style==='legspin'||style==='offspin';
var you={slot:style==='fast'?dInt(r,8,10):dInt(r,6,9),style:style,
ratings:{accuracy:dInt(r,72,80),pace:style==='fast'?dInt(r,74,82):style==='medium'?dInt(r,60,66):dInt(r,42,48),
movement:spin?dInt(r,74,80):dInt(r,58,66),variation:dInt(r,66,80),stamina:dInt(r,70,74)}};
var balls=ov*6-6,runs=Math.round(dRate(r,fmt)*balls/6),target=runs+N,cheap=Math.max(1,N-4);
var s={kind:'bowl',format:fmt,team:sides[0],opp:sides[1],venue:g.venue,time:g.time,overs:ov,innings:2,level:clubs?'franchise':'international',
first:{runs:target-1,wickets:dInt(r,4,9)},target:target,
at:{balls:balls,runs:runs,wickets:10-Wl,set:Math.min(dInt(r,20,50),runs-20)},goal:{type:'defend'},you:you,
title:'DEFEND '+N+' OFF THE LAST OVER',short:'DEFEND '+N,
brief:'They need '+N+' off the last over. '+(Wl===1?'One wicket left.':Wl+' wickets left.')+' You have the ball.',
sub:dPick(r,D_SUBS.defend),
stars:[{t:'Defend it',win:true},{t:'Concede '+cheap+' or fewer',win:true,conceded:cheap},
Wl<=2?{t:'Bowl them out',win:true,took:Wl}:{t:'And take a wicket',win:true,conceded:cheap,took:1}]};
if(g.wx)s.wx=g.wx;
return s;
}

function dSurvive(r){
var day=pickW(r,[[1,15],[2,20],[3,20],[4,20],[5,25]]);
var N=day===5?dInt(r,5,8):dInt(r,3,5),lose=day===5?pickW(r,[[1,60],[2,40]]):pickW(r,[[0,55],[1,45]]);
var O=dInt(r,24,70),wk=Math.min(dInt(r,2,6),9-lose),runs=Math.round(O*(2.6+r()));
var sides=dSides(r,D_NATIONS),venue=dPick(r,D_TEST);
var inn=day===1?1:day===2?pickW(r,[[1,30],[2,70]]):day===3?pickW(r,[[2,50],[3,50]]):day===4?3:4;
var lead=inn===1?0:inn===2?runs-dInt(r,250,420):inn===3?runs+dInt(r,-60,120):runs-dInt(r,280,420);
var wear=Math.round(([0.04,0.12,0.3,0.55,0.82][day-1]+r()*0.08)*100)/100;
var wx=day>=4?{pitch:r()<0.6?'cracked':'dry'}:day===1&&r()<0.5?{sky:'overcast',pitch:'green'}:null;
var bowler=r()<0.75?(day>=4?'spin':'fast'):(day>=4?'fast':'spin'),fresh=r()<0.35;
var at={balls:O*6,runs:runs,wickets:wk,set:Math.min(dInt(r,20,60),runs-20),bowler:bowler};
if(fresh){at.striker='new';at.lastWickets=1;}
var add=N*3,add2=N*5,save=day===5;
var s={kind:'bat',format:'TEST',team:sides[0],opp:sides[1],venue:venue,time:null,overs:O+N,target:null,at:at,
goal:{type:'survive',lose:lose},test:{day:day,session:3,wear:wear,ballOvers:O%80,inn:inn,lead:lead},
title:save?'SAVE THE TEST':N+' OVERS TO STUMPS',short:save?'SAVE THE TEST':'TO STUMPS',
brief:N+' overs to stumps on day '+D_WORD[day].toLowerCase()+'. '+(lose===0?'Do not lose a wicket.':lose===1?'Lose one at most.':'Lose two at most.')+
(fresh?' A wicket has just gone.':''),
sub:dPick(r,D_SUBS.survive),
stars:lose>0?[{t:lose===1?'Lose one at most':'Lose two at most',win:true},{t:'Lose none',win:true,lost:0},
{t:'Lose none, add '+add2,win:true,lost:0,runs:add2}]
:[{t:'Make it to stumps',win:true},{t:'And add '+add,win:true,runs:add},{t:'And add '+add2,win:true,runs:add2}]};
if(wx)s.wx=wx;
return s;
}
var D_CACHE={},D_ORDER=[];

function dailyScn(dn){
if(D_CACHE[dn])return D_CACHE[dn];
var r=rngOf((hash('tonk.daily:'+dn)^0x0DA11E5)>>>0),kind=D_WEEK[dailyWd(dn)],s,F=TC.FamousSides;
D_FAMOUS=null;
try{D_FAMOUS=F&&typeof F.forDay==='function'&&dn>=F.D_FROM&&hasTeam(F.forDay(dn).a)?F.forDay(dn):null;}catch(e){D_FAMOUS=null;}
try{s=kind==='defend'?dDefend(r):kind==='survive'?dSurvive(r):dChase(r);}finally{D_FAMOUS=null;}
s.id='daily-'+dailyKey(dn);s.unlock=0;s.daily=dn;
D_CACHE[dn]=s;D_ORDER.push(dn);
while(D_ORDER.length>8)delete D_CACHE[D_ORDER.shift()];
return s;
}
function dailyById(id){var dn=dailyDayOf(id);return dn>=0?dailyScn(dn):null;}





function dailyBlank(){return{days:{},run:0,last: -1,top:0,lz:1,g:0};}
function dailyPrune(d){var ks=Object.keys(d.days).sort(function(a,b){return+a- +b;});while(ks.length>DAYS_KEPT)delete d.days[ks.shift()];}

function dailyClean(o){
var d=dailyBlank();
if(!o||typeof o!=='object')return d;
if(o.days&&typeof o.days==='object'){
Object.keys(o.days).forEach(function(k){
var e=o.days[k],n= +k;
if(!e||typeof e!=='object'|| !(n>=DAILY_EPOCH)||String(Math.floor(n))!==k)return;
d.days[k]={s:clamp(Math.round(num(e.s,0)),0,3),r:clamp(Math.round(num(e.r,0)),0,255),sc:Math.max(0,Math.round(num(e.sc,0))),
n:Math.max(0,Math.round(num(e.n,0))),l:String(e.l||'').slice(0,200),w:String(e.w||'').slice(0,60),m:String(e.m||'').slice(0,60)};
});
dailyPrune(d);
}
d.last=Math.round(num(o.last,-1));
d.run=d.last>=DAILY_EPOCH?Math.max(0,Math.round(num(o.run,0))):0;
d.top=Math.max(d.run,Math.round(num(o.top,0)));

d.g=o.lz===1?(o.g===1&&d.run>0?1:0):(d.run>0&&tzEast()?1:0);
return d;
}

function dailyStreak(date){var D=store().daily,t=dailyDay(date);return D.last>=t-1-(D.g?1:0)?D.run:0;}
function oversWord(balls){var b=Math.max(0,balls|0);return b%6?Math.floor(b/6)+'.'+(b%6)+' overs':(b/6)+(b===6?' over':' overs');}


function measureOf(scn,out){
var g=(scn&&scn.goal||{}).type;
out=out||{};
if(g==='chase'||g==='score')return num(out.runs,0)+' off '+num(out.balls,0);
if(g==='survive')return num(out.runs,0)+' for '+num(out.lost,0)+' off '+oversWord(num(out.balls,0));
return num(out.took,0)+' for '+num(out.conceded,0)+' off the last over';
}
SC.daily={
EPOCH:DAILY_EPOCH,KEPT:DAYS_KEPT,

day:dailyDay,
key:dailyKey,
label:dailyLabel,
id:function(dn){return'daily-'+dailyKey(dn);},

dayOf:dailyDayOf,

scenario:function(dn){return dn>=DAILY_EPOCH?dailyScn(Math.floor(dn)):null;},

seed:function(dn){return SC.seedOf('daily',dn);},

refreshIn:dailyRefreshIn,

dateOf:function(dn){var x=new Date(Math.floor(dn)*DAY_MS);return new Date(x.getUTCFullYear(),x.getUTCMonth(),x.getUTCDate(),12);},

today:function(date){
var dn=dailyDay(date),D=store().daily,e=D.days[String(dn)]||null;
return{day:dn,id:'daily-'+dailyKey(dn),scn:dailyScn(dn),label:dailyLabel(dn),entry:e,streak:dailyStreak(date),top:D.top,tried: !!e};
},
streak:dailyStreak,

entry:function(dn){return store().daily.days[String(dn)]||null;},

history:function(date,n){
var t=dailyDay(date),D=store().daily,out=[];
for(var k=(n||7)-1;k>=0;k--){
var dn=t-k,x=new Date(dn*DAY_MS);
out.push({day:dn,key:dailyKey(dn),wd:D_WD[dailyWd(dn)],d:x.getUTCDate(),e:D.days[String(dn)]||null,today:dn===t});
}
return out;
},



record:function(dn,v,out,scn){
if(!v|| !out||v.simmed|| !(dn>=DAILY_EPOCH))return null;
var S=store(),D=S.daily,k=String(dn),e=D.days[k],ms=codeScore(scn||dailyScn(dn),out,v);
var prev=e?{s:e.s,r:e.r}:null,better= !e||ms.stars>e.s||(ms.stars===e.s&&ms.r>e.r);
if(!e)e=D.days[k]={s:0,r:0,sc:0,n:0,l:'',w:'',m:''};
e.n++;

if(better){e.s=ms.stars;e.r=ms.r;e.sc=ms.stars*1000+ms.r;e.l=String(v.line||'').slice(0,200);e.w=codeWords(scn||dailyScn(dn),ms).slice(0,60);e.m=measureOf(scn||dailyScn(dn),out).slice(0,60);}


var prevLast=D.last,graced=false;
if(dn>D.last){graced= !!D.g&&dn===D.last+2;D.run=D.last===dn-1||graced?D.run+1:1;D.last=dn;D.top=Math.max(D.top,D.run);D.g=0;}
dailyPrune(D);
save();
if(better){try{SC.daily.submit({day:dn,id:'daily-'+dailyKey(dn),score:e.sc,stars:e.s});}catch(er){}}
var res={first: !prev,newBest:better&&(!!prev||ms.stars>0),best:{s:e.s,r:e.r,sc:e.sc},prev:prev,streak:D.run,top:D.top,tries:e.n};

try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('daily:record',{day:dn,stars:ms.stars,won:v.tone==='won',result:res,graced:graced,prevLast:prevLast});}catch(eV){}

if(dn===dailyDay()){try{if(TC.Daily&&typeof TC.Daily.challengePlayed==='function')TC.Daily.challengePlayed({day:dn,stars:ms.stars});}catch(er2){}}
return res;
},



submit:function(entry){
var G=TC.PlayGames;
if(!entry|| !G||typeof G.submitScore!=='function')return false;
G.submitScore('daily',entry.score);
return true;
},

measure:function(scn,out){return measureOf(scn,out);},



shareText:function(o){
o=o||{};
var dn=o.day,st='',i,lines=[],hist=SC.daily.history(o.date,7),row=[],any=0;
for(i=0;i<3;i++)st+=i<(o.v?o.v.stars|0:0)?'\u2605':'\u2606';
lines.push('Matchday Cricket Daily Challenge, '+dailyLabel(dn));
lines.push(st+'  '+(o.out?measureOf(o.scn,o.out):''));
hist.forEach(function(x){row.push(x.e?String(x.e.s)+'\u2605':'-');if(x.e&& !x.today)any++;});
if(any)lines.push('Last 7 days: '+row.join(' '));
var D=TC.Daily,run=D&&typeof D.streakDays==='function'?D.streakDays():0;
if(run>0)lines.push('Daily streak: '+run+(run===1?' day':' days'));
if(o.code)lines.push('Beat it: code '+o.code+' (Play Now, ENTER A CODE)');
return shareLink(lines.join('\n'),'daily');
}
};











var CODE_IDS=['death-24','no-11','super-final','defend-9','dew-chase','green-top','hat-trick','keep-under','rescue','odi-finish',
'nightwatch','one-wicket','wet-ball','day-five','collapse','t10','final-over','last-three','declaration','spin-death',

'last-two','part-timer','last-pair','five-overs','nine-down','powerplay','anchor','under-300','fourth-innings',
'village-final','t10-defend','follow-on'];
var CODE_TEAMS=['WST','SCX','DOC','NTN','UPT','NAM','RSA','ENG','IND','AUS','NZL','PAK','SRI','WIN','BAN','AFG','IRE','ZIM','NED','SCO','USA'];
var CODE_VENUES=D_VENUES.slice();
var C_ALPHA='23456789ACDEFHJKMPQRTXY',C_B=23,C_M=Math.pow(C_B,7),C_A=1234567891,C_C=917264351;
var C_LOOK={S:'5',Z:'2',B:'8',G:'6'},C_DIFF=['easy','normal','hard'],C_KINDS=['scn','daily','last'];
var SCN_SEEDS=4096,LAST_SEEDS=32,LAST_NEED0=8;

var C_LAYOUT=[
[['i',32],['seed',SCN_SEEDS],['stars',4],['r',256]],
[['d',8192],['stars',4],['r',256]],
[['need',24],['diff',3],['team',21],['opp',21],['venue',12],['r',40],['seed',LAST_SEEDS]]
];

function mulmod(a,b,m){var hi=Math.floor(b/65536),lo=b%65536;return((a*hi%m)*65536%m+a*lo%m)%m;}
function modInv(a,m){
var t=0,nt=1,r=m,nr=a%m,q,x;
while(nr!==0){q=Math.floor(r/nr);x=t-q*nt;t=nt;nt=x;x=r-q*nr;r=nr;nr=x;}
return t<0?t+m:t;
}
var C_AI=modInv(C_A,C_M);
function cPack(kind,f){
var L=C_LAYOUT[kind],v=0,mul=1;
for(var i=0;i<L.length;i++){
var x=f[L[i][0]];
if(typeof x!=='number'||x!==Math.floor(x)||x<0||x>=L[i][1])return-1;
v+=x*mul;mul*=L[i][1];
}
return kind+4*v;
}
function cUnpack(V){
var kind=V%4,L=C_LAYOUT[kind],f={kind:kind},P=Math.floor(V/4);
if(!L)return{kind:kind,newer:true};
for(var i=0;i<L.length;i++){f[L[i][0]]=P%L[i][1];P=Math.floor(P/L[i][1]);}
return P===0?f:null;
}
function cEncode(V){
var w=(mulmod(V,C_A,C_M)+C_C)%C_M,d=[],s=0,i;
for(i=6;i>=0;i--){d[i]=w%C_B;w=Math.floor(w/C_B);}
for(i=0;i<7;i++)s+=(i+1)*d[i];
d[7]=((C_B-s%C_B)%C_B)*3%C_B;
return d.map(function(x){return C_ALPHA.charAt(x);}).join('');
}


function cClean(text){
var t=String(text===null||text===undefined?'':text).toUpperCase(),raw=t.replace(/[^A-Z0-9]/g,'');
if(raw.length!==8){
var m= /CODE[^A-Z0-9]{0,3}([A-Z0-9]{4})[\s\-]?([A-Z0-9]{4})(?![A-Z0-9])/.exec(t);
if(m)raw=m[1]+m[2];
}
var out='';
for(var i=0;i<raw.length;i++){var ch=raw.charAt(i);out+=C_LOOK[ch]||ch;}
return out;
}
function cFormat(code){var c=String(code||'');return c.length===8?c.slice(0,4)+'-'+c.slice(4):c;}
function lastStars(need,r){return r>=need?(r-need>=2?3:2):need-r<=3?1:0;}


function cMake(o){
if(!o)return null;
var st=clamp(Math.round(num(o.stars,0)),0,3),r=Math.max(0,Math.round(num(o.r,0))),V= -1;
if(o.kind==='scn')V=cPack(0,{i:CODE_IDS.indexOf(o.id),seed:o.seed,stars:st,r:Math.min(255,r)});
else if(o.kind==='daily')V=cPack(1,{d:num(o.day,-1)-DAILY_EPOCH,stars:st,r:Math.min(255,r)});
else if(o.kind==='last'&&o.team!==o.opp){

V=cPack(2,{need:num(o.need,0)-LAST_NEED0,diff:C_DIFF.indexOf(o.diff==='rookie'?'easy':o.diff),team:CODE_TEAMS.indexOf(o.team),opp:CODE_TEAMS.indexOf(o.opp),
venue:CODE_VENUES.indexOf(o.venue),r:Math.min(39,r),seed:o.seed});
}
return V>=0?cEncode(V):null;
}



function cRead(text,date){
var raw=cClean(text),i;
if(!raw)return{ok:false,why:'empty'};

if(raw.length>9)return{ok:false,why:'length',n:raw.length,code:raw};
for(i=0;i<raw.length;i++)if(C_ALPHA.indexOf(raw.charAt(i))<0)return{ok:false,why:'char',ch:raw.charAt(i),code:raw};
if(raw.length!==8)return{ok:false,why:'length',n:raw.length,code:raw};
var d=[],s=0,w=0;
for(i=0;i<8;i++){d[i]=C_ALPHA.indexOf(raw.charAt(i));s+=(i+1)*d[i];}
if(s%C_B!==0)return{ok:false,why:'check',code:raw};
for(i=0;i<7;i++)w=w*C_B+d[i];
var f=cUnpack(mulmod((w-C_C+C_M)%C_M,C_AI,C_M));
if(!f)return{ok:false,why:'bad',code:raw};
if(f.newer)return{ok:false,why:'newer',code:raw};
var theirs={stars:f.stars,r:f.r};
if(f.kind===0){
var id=CODE_IDS[f.i];
if(!id)return{ok:false,why:'newer',code:raw};
if(!BY_ID[id])return{ok:false,why:'bad',code:raw};
return{ok:true,kind:'scn',code:raw,id:id,seed:f.seed,theirs:theirs};
}
if(f.kind===1){
var dn=DAILY_EPOCH+f.d;
if(dn>dailyDay(date))return{ok:false,why:'future',code:raw};
return{ok:true,kind:'daily',code:raw,day:dn,id:'daily-'+dailyKey(dn),theirs:theirs};
}
var need=f.need+LAST_NEED0;
if(f.team===f.opp||f.r>need+5)return{ok:false,why:'bad',code:raw};
theirs.stars=lastStars(need,f.r);
return{ok:true,kind:'last',code:raw,need:need,diff:C_DIFF[f.diff],team:CODE_TEAMS[f.team],opp:CODE_TEAMS[f.opp],venue:CODE_VENUES[f.venue],
seed:f.seed,theirs:theirs};
}



function codeScore(scn,out,v){
var g=(scn&&scn.goal||{}).type,at=scn&&scn.at||{},B=scn?scn.overs*6-(at.balls|0):0,r=0;
out=out||{};
if(g==='chase'){var ask=scn.target-(at.runs|0);r=out.done?ask+clamp(num(out.left,0),0,B):clamp(num(out.runs,0),0,ask-1);}
else if(g==='survive')r=out.done?B+clamp(num(out.runs,0),0,255-B):clamp(num(out.balls,0),0,B-1);
else if(g==='score')r=num(out.runs,0);
else if(g==='defend'){var n=scn.target-(at.runs|0);r=out.done?6+clamp(n-1-num(out.conceded,0),1,249):out.tied?6:clamp(num(out.balls,1)-1,0,5);}
else if(g==='limit')r=63-clamp(num(out.conceded,0),0,63);
return{stars:clamp(v?v.stars|0:0,0,3),r:clamp(Math.round(r),0,255)};
}
function ballsWord(n){return n+(n===1?' BALL':' BALLS');}
function chaseWords(ask,r){return r>=ask?(r===ask?'WON OFF THE LAST BALL':'WON WITH '+ballsWord(r-ask)+' TO SPARE'):r===ask-1?'TIED':'LOST BY '+(ask-1-r)+(ask-1-r===1?' RUN':' RUNS');}

function codeWords(scn,s){
var g=(scn&&scn.goal||{}).type,at=scn&&scn.at||{},B=scn?scn.overs*6-(at.balls|0):0,r=s?s.r|0:0;
if(g==='chase')return chaseWords(scn.target-(at.runs|0),r);
if(g==='survive')return r>=B?'SURVIVED, '+(r-B)+' ADDED':'OUT WITH '+ballsWord(B-r)+' LEFT';
if(g==='score')return'ADDED '+r;
if(g==='defend'){var n=scn.target-(at.runs|0);return r>=7?'DEFENDED, '+(n+5-r)+' CONCEDED':r===6?'TIED':'THEY WON OFF BALL '+(r+1);}
if(g==='limit')return(63-r)+' CONCEDED';
return'';
}
function cScnOf(c){return c&&c.kind==='last'?null:SC.get(c&&c.id);}
function oversText(balls){var b=Math.max(0,balls|0);return b%6?Math.floor(b/6)+'.'+(b%6)+' overs':(b/6)+(b===6?' over':' overs');}
SC.code={
ALPHA:C_ALPHA,LENGTH:8,SCN_SEEDS:SCN_SEEDS,LAST_SEEDS:LAST_SEEDS,IDS:CODE_IDS,TEAMS:CODE_TEAMS,VENUES:CODE_VENUES,
make:cMake,
read:cRead,
clean:cClean,

format:cFormat,
score:codeScore,

lastScore:function(res){
if(!res)return{stars:0,r:0};
var r=res.won?res.need+clamp(num(res.ballsLeft,0),0,5):clamp(num(res.runs,0),0,res.need-1);
return{stars:lastStars(res.need,r),r:clamp(r,0,39)};
},

words:function(x,s){return x&&x.kind==='last'&&x.need?chaseWords(x.need,s?s.r|0:0):codeWords(x&&x.goal?x:cScnOf(x),s);},

compare:function(a,b){return(a.stars-b.stars)||(a.r-b.r);},


gate:function(c){
if(!c|| !c.ok)return null;
if(c.kind==='scn')return SC.gateId(c.id);
if(c.kind==='daily')return c.id;
return'code-'+cMake({kind:'last',need:c.need,diff:c.diff,team:c.team,opp:c.opp,venue:c.venue,seed:c.seed,stars:0,r:0});
},

why:function(x){
x=x||{};
if(x.why==='empty')return'Type in the code a friend sent you.';
if(x.why==='length')return'A code has 8 letters and numbers. That one has '+(x.n|0)+'.';
if(x.why==='char')return'There is no '+(x.ch==='0'?'zero':x.ch==='1'?'one':x.ch)+' in our codes. Check it and try again.';
if(x.why==='check')return'That code does not add up. A letter or a number is wrong.';
if(x.why==='newer')return'That code comes from a newer Matchday Cricket. Update the game to play it.';
if(x.why==='future')return'That code is for a day that has not happened yet.';
return'That code does not add up. Check it and try again.';
},

about:function(c){
if(!c|| !c.ok)return null;
if(c.kind==='last'){
var a=teamOf(c.team),b=teamOf(c.opp),v=venueOf(c.venue);
return{title:'LAST OVER TO WIN',eyebrow:'PLAY NOW · '+TC.Diff.name(c.diff),
line:c.need+' OFF 6 · '+upper(a?a.short||a.name:c.team)+' V '+upper(b?b.short||b.name:c.opp)+' · '+upper(v?v.name:c.venue)};
}
var scn=SC.get(c.id),cd=scn?SC.card(c.id):null;
if(!scn|| !cd)return null;
return{title:scn.title,eyebrow:c.kind==='daily'?'THE DAILY CHALLENGE · '+dailyLabel(c.day):'SCENARIO · '+cd.eyebrow,
line:[cd.board.line].concat(cd.chips.slice(0,2)).join(' · ')};
},


text:function(o){
o=o||{};
var mine='',what='',i,st='';
if(o.last){
mine=o.last.runs+' off '+o.last.balls;
for(i=0;i<3;i++)st+=i<(o.last.stars|0)?'\u2605':'\u2606';
what='LAST OVER TO WIN, '+o.last.need+' OFF 6 '+st+(o.last.level>0?' · LEVEL '+(o.last.level|0):'');
}else if(o.scn&&o.out){
var g=(o.scn.goal||{}).type,out=o.out;
if(g==='chase'||g==='score')mine=num(out.runs,0)+' off '+num(out.balls,0);
else if(g==='survive')mine=num(out.runs,0)+' for '+num(out.lost,0)+' off '+oversText(num(out.balls,0));
else mine=num(out.took,0)+' for '+num(out.conceded,0)+' off the last over';
for(i=0;i<3;i++)st+=i<(o.v?o.v.stars:0)?'\u2605':'\u2606';
what=(o.scn.daily>=0?'THE DAILY CHALLENGE, '+dailyLabel(o.scn.daily)+': ':'')+o.scn.title+' '+st;
}
return shareLink('Beat my '+mine+' in Matchday Cricket: code '+cFormat(o.code)+'\n'+what+'\nIn Play Now: ENTER A CODE.','challenge');
}
};

SC.seedOf=function(kind,n){return(hash('tonk.seed:'+kind+':'+(n|0))>>>0)||1;};

SC.gateId=function(id){return dailyDayOf(id)>=0?String(id):'scn-'+id;};



SC.validate=function(scn){
var p=[],at=scn&&scn.at,g=scn&&scn.goal;
if(!scn|| !scn.id)return['no id'];
['title','brief','sub','short'].forEach(function(k){if(!scn[k]||typeof scn[k]!=='string')p.push('no '+k);});
if(scn.kind!=='bat'&&scn.kind!=='bowl')p.push('kind '+scn.kind);
if(!FORMAT_WORD[scn.format])p.push('format '+scn.format);
if(!at||typeof at!=='object'){p.push('no moment');return p;}
if(!g|| !g.type){p.push('no goal');return p;}
if(scn.kind==='bat'&&['chase','survive','score'].indexOf(g.type)<0)p.push('goal '+g.type+' for batting');
if(scn.kind==='bowl'&&['defend','limit'].indexOf(g.type)<0)p.push('goal '+g.type+' for bowling');
if(TC.Data&&(!hasTeam(scn.team)|| !hasTeam(scn.opp)))p.push('team '+scn.team+' / '+scn.opp);
if(scn.team===scn.opp)p.push('same sides');
if(TC.Stadium&&TC.Stadium.VENUES&& !venueOf(scn.venue))p.push('venue '+scn.venue);
var B=at.balls|0,total=scn.overs*6;
if(!(scn.overs>0)||B>=total)p.push('moment '+B+' balls of '+total);
if((at.wickets|0)>=wicketsLimit(scn))p.push('already all out');
if((at.wickets|0)>B)p.push('more wickets than balls');
if(g.type==='chase'||g.type==='defend'){
if(!(scn.target>at.runs))p.push('target '+scn.target+' already reached');
if(scn.target-at.runs>6*(total-B)+6)p.push('target out of reach');
}
if((g.type==='survive'||g.type==='score'||g.type==='limit')&&scn.target)p.push('a '+g.type+' goal has no target');
if(scn.kind==='bowl'){
if(!scn.you||typeof scn.you.slot!=='number')p.push('no bowler');
if(scn.innings===2&&(!scn.first||scn.first.runs+1!==scn.target))p.push('the target is not their first innings + 1');
if(scn.format!=='T20'&&scn.format!=='ODI'&&scn.format!=='T10')p.push('bowling format '+scn.format);
if(total-B>6)p.push('a bowling scenario is one over');
}
if(!Array.isArray(scn.stars)||scn.stars.length<1||scn.stars.length>3)p.push('stars');
else scn.stars.forEach(function(s,i){if(!s|| !s.t)p.push('star '+(i+1)+' label');});
if(typeof scn.unlock!=='number'||scn.unlock<0)p.push('unlock');
if(at.set>0&&at.runs<at.set)p.push('set batter > the score');
return p;
};
})(typeof window!=='undefined'?window:globalThis);
