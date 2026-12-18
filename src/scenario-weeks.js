

















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var SW=TC.ScenarioWeeks={};

var RC_KEY='weeks_schedule',MAX_JSON=16000,MAX_WEEKS=60,MAX_SPAN=21,PER_WEEK=3;
var OVERS={T20:20,ODI:50,T10:10,TEST:0};
var RATE={T20:8.0,ODI:5.5,T10:10.0};
var GOALS={chase:'bat',survive:'bat',score:'bat',defend:'bowl',limit:'bowl'};
var TEAMS=['WST','SCX','DOC','NTN','UPT','RSA','ENG','IND','AUS','NZL','PAK','SRI','WIN','BAN','AFG','IRE','ZIM','NED','SCO','USA','NAM',
'NEP','CAN','UAE','OMA',
'ITA','PNG',

'RSA-W','ENG-W','IND-W','AUS-W','NZL-W','PAK-W','SRI-W','WIN-W','BAN-W','IRE-W','ZIM-W','NED-W','SCO-W','USA-W','NAM-W'];
var W_ID= /^[A-Z]{3}-W$/;
function isW(id){return typeof id==='string'&&W_ID.test(id);}
var CLUBS={WST:1,SCX:1,DOC:1,NTN:1,UPT:1};
var VENUES=['westville','docks','grand','village','beach','koppie','snowline','cay','megabowl','fort','mirage','patang',

'saltspray','saltspray-cc','saltspray-high','camelthorn','camelthorn-cc','camelthorn-high','castlecrag','castlecrag-cc','castlecrag-high',
'highrise','highrise-cc','highrise-high',

'oldslope','sixtowers'];
var TEST_GROUNDS=['westville','grand','village','beach','koppie','snowline','cay','fort','saltspray','camelthorn','castlecrag','oldslope','sixtowers'];
var TIMES={day:1,dusk:1,night:1};
var CONDS={dew:1,overcast:1,cloudy:1,green:1,dry:1,cracked:1,final:1};
var BOWLERS={fast:1,medium:1,spin:1};
var STYLES={fast:1,medium:1,legspin:1,offspin:1};
var FIELDS={id:1,from:1,to:1,tag:1,title:1,hook:1,goal:1,format:1,team:1,opp:1,need:1,balls:1,overs:1,wickets:1,
lose:1,day:1,venue:1,time:1,bowler:1,style:1,conditions:1};
var WORD=['NONE','ONE','TWO','THREE','FOUR','FIVE','SIX'];








var PACK={v:1,weeks:[
{id:'tour-decider',from:'2026-11-30',to:'2026-12-06',tag:'T20 SERIES',title:'Defend eleven at home',
hook:'Bangladesh need 11 off the last over to square the series. You have the ball.',
goal:'defend',format:'T20',team:'RSA',opp:'BAN',need:11,wickets:4,venue:'koppie',time:'night',style:'fast'},
{id:'qualifier-playoff',from:'2026-12-04',to:'2026-12-13',tag:'QUALIFIER',title:'Win and stay in it',
hook:'A World Cup play-off. 31 off 24 balls, and the side that loses goes home.',
goal:'chase',format:'ODI',team:'NAM',opp:'SCO',need:31,balls:24,wickets:4,venue:'westville'},
{id:'first-test-nz',from:'2026-12-09',to:'2026-12-13',tag:'FIRST TEST',title:'Eight overs to stumps',
hook:'The first Test, day four, on a quick, bouncy pitch. Eight overs to stumps. Lose one at most.',
goal:'survive',format:'TEST',team:'NZL',opp:'AUS',overs:8,wickets:6,lose:1,day:4,venue:'beach',bowler:'fast'},
{id:'lights-odi',from:'2026-12-14',to:'2026-12-19',tag:'ONE-DAY SERIES',title:'The chase under lights',
hook:'Sri Lanka need 38 off the last four overs in India. The dew is down and the ball is wet.',
goal:'chase',format:'ODI',team:'SRI',opp:'IND',need:38,balls:24,wickets:5,venue:'megabowl',time:'night',conditions:['dew']},
{id:'desert-final',from:'2026-12-14',to:'2026-12-20',tag:'LEAGUE FINAL',title:'The desert final',
hook:'The desert league final. 24 off 12 balls under lights, five wickets in hand.',
goal:'chase',format:'T20',team:'DOC',opp:'UPT',need:24,balls:12,wickets:5,venue:'mirage',time:'night',conditions:['final']},
{id:'first-test-eng',from:'2026-12-17',to:'2026-12-20',tag:'ENGLAND TOUR',title:'See off the new ball',
hook:'England in South Africa, day one. A green pitch and low cloud. See off ten overs.',
goal:'survive',format:'TEST',team:'ENG',opp:'RSA',overs:10,wickets:10,lose:1,day:1,venue:'koppie',bowler:'fast',conditions:['green','overcast']},
{id:'second-test-nz',from:'2026-12-21',to:'2026-12-21',tag:'SECOND TEST',title:'Day five, 64 to win',
hook:'The second Test against New Zealand, day five. 64 to win off 18 overs with five wickets left.',
goal:'chase',format:'TEST',team:'AUS',opp:'NZL',need:64,overs:18,wickets:5,day:5,venue:'beach',bowler:'spin',conditions:['dry']},
{id:'boxing-day',from:'2026-12-26',to:'2026-12-27',tag:'BOXING DAY TEST',title:'The Boxing Day morning',
hook:'Boxing Day, a full house, a new ball. Twelve overs to lunch. Lose one wicket at most.',
goal:'survive',format:'TEST',team:'NZL',opp:'AUS',overs:12,wickets:10,lose:1,day:1,venue:'grand',time:'day',bowler:'fast'},
{id:'boxing-day-rsa',from:'2026-12-28',to:'2026-12-30',tag:'ENGLAND TOUR',title:'Runs before the declaration',
hook:'South Africa against England, day four. The captain wants 60 more in ten overs before he declares.',
goal:'score',format:'TEST',team:'RSA',opp:'ENG',need:60,overs:10,wickets:6,day:4,venue:'koppie',bowler:'spin'},
{id:'third-test-eng',from:'2027-01-04',to:'2027-01-07',tag:'ENGLAND TOUR',title:'Save the series',
hook:'The third Test, day five. England must bat out 15 overs on a cracked pitch. Four wickets left.',
goal:'survive',format:'TEST',team:'ENG',opp:'RSA',overs:15,wickets:4,lose:2,day:5,venue:'koppie',bowler:'spin',conditions:['cracked']},
{id:'new-year-test',from:'2027-01-04',to:'2027-01-08',tag:'NEW YEAR TEST',title:'The last Test of the summer',
hook:'The fourth Test, day four. Australia want 70 quick runs off twelve overs to set up the win.',
goal:'score',format:'TEST',team:'AUS',opp:'NZL',need:70,overs:12,wickets:5,day:4,venue:'grand',bowler:'spin'},
{id:'zim-odi',from:'2027-01-05',to:'2027-01-09',tag:'ONE-DAY SERIES',title:'Hold them under 280',

hook:'Zimbabwe are 270 for 4 in India with one over left. Keep them under 280.',
goal:'limit',format:'ODI',team:'IND',opp:'ZIM',need:9,wickets:6,venue:'megabowl',time:'night',style:'fast'},
{id:'eng-odi',from:'2027-01-11',to:'2027-01-15',tag:'ONE-DAY SERIES',title:'The one-day decider',
hook:'England need 9 off the last over in South Africa, three wickets left. The series is on it.',
goal:'defend',format:'ODI',team:'RSA',opp:'ENG',need:9,wickets:3,venue:'koppie',style:'fast'},
{id:'summer-league',from:'2026-12-28',to:'2027-01-03',tag:'SUMMER LEAGUE',title:'Under lights by the sea',
hook:'The summer league, a full house on a warm night. 52 off five overs, seven wickets in hand.',
goal:'chase',format:'T20',team:'WST',opp:'SCX',need:52,balls:30,wickets:7,venue:'beach',time:'night'},
{id:'nz-sl',from:'2027-01-16',to:'2027-01-17',tag:'TOUR OPENER',title:'Ten to defend in the dew',
hook:'New Zealand against Sri Lanka. Ten to defend off the last over, and the ball keeps slipping.',
goal:'defend',format:'T20',team:'NZL',opp:'SRI',need:10,wickets:5,venue:'snowline',time:'dusk',style:'medium',conditions:['dew']},
{id:'india-first',from:'2027-01-21',to:'2027-01-24',tag:'FIRST TEST',title:'Fifteen overs to save it',
hook:'The first Test in India, day five. The ball turns square. Fifteen overs to save it, three wickets left.',
goal:'survive',format:'TEST',team:'AUS',opp:'IND',overs:15,wickets:3,lose:2,day:5,venue:'megabowl',time:'day',bowler:'spin',conditions:['cracked']},
{id:'league-final',from:'2027-01-26',to:'2027-01-26',tag:'LEAGUE FINAL',title:'The summer league final',
hook:'The summer league final. They need 9 off the last over. The captain throws you the ball.',
goal:'defend',format:'T20',team:'SCX',opp:'DOC',need:9,wickets:3,venue:'grand',time:'night',style:'fast',conditions:['final']},
{id:'india-second',from:'2027-01-29',to:'2027-01-31',tag:'SECOND TEST',title:'India chase on day five',
hook:'The second Test, day five. India need 75 off 20 overs on a pitch that is breaking up.',
goal:'chase',format:'TEST',team:'IND',opp:'AUS',need:75,overs:20,wickets:5,day:5,venue:'megabowl',time:'day',bowler:'spin',conditions:['dry']},
{id:'england-spin',from:'2027-02-01',to:'2027-02-07',tag:'TEST TOUR',title:'Spin before tea',
hook:'England in Bangladesh, day three. The spinners are on and the field is round the bat. Six overs to tea.',
goal:'survive',format:'TEST',team:'ENG',opp:'BAN',overs:6,wickets:7,lose:0,day:3,venue:'fort',bowler:'spin',conditions:['dry']},
{id:'india-third',from:'2027-02-11',to:'2027-02-14',tag:'THIRD TEST',title:'Set them a target',
hook:'The third Test, day four. Australia want 80 more in 15 overs, then a go at India before stumps.',
goal:'score',format:'TEST',team:'AUS',opp:'IND',need:80,overs:15,wickets:6,day:4,venue:'megabowl',time:'day',bowler:'spin'},
{id:'caribbean-t20',from:'2027-02-08',to:'2027-02-14',tag:'T20 SERIES',title:'Sixes at the seaside',
hook:'Afghanistan in the West Indies. 41 off the last three overs on a small ground.',
goal:'chase',format:'T20',team:'AFG',opp:'WIN',need:41,balls:18,wickets:6,venue:'cay',bowler:'medium'},
{id:'india-fourth',from:'2027-02-19',to:'2027-02-21',tag:'FOURTH TEST',title:'Nine down, ten overs left',
hook:'The fourth Test, day five. India are nine down. Ten overs to save it with the number 11.',
goal:'survive',format:'TEST',team:'IND',opp:'AUS',overs:10,wickets:1,lose:0,day:5,venue:'megabowl',time:'day',bowler:'fast'},
{id:'world-cup-qualifier',from:'2027-02-22',to:'2027-02-28',tag:'QUALIFIER',title:'A place at the World Cup',
hook:'The World Cup qualifier in southern Africa. The Netherlands need 8 off the last over.',
goal:'defend',format:'ODI',team:'SCO',opp:'NED',need:8,wickets:2,venue:'koppie',style:'medium'},
{id:'india-fifth',from:'2027-03-01',to:'2027-03-03',tag:'FIFTH TEST',title:'Win the series',
hook:'The fifth Test, the series level. Australia need 48 off 12 overs on day five, four wickets left.',
goal:'chase',format:'TEST',team:'AUS',opp:'IND',need:48,overs:12,wickets:4,day:5,venue:'megabowl',time:'day',bowler:'spin',conditions:['cracked']},
{id:'qualifier-decider',from:'2027-03-01',to:'2027-03-07',tag:'QUALIFIER',title:'The last World Cup place',
hook:'The qualifier\'s last day. Ireland need 27 off 18 balls for the last place at the World Cup.',
goal:'chase',format:'ODI',team:'IRE',opp:'USA',need:27,balls:18,wickets:3,venue:'koppie'},
{id:'anniversary-test',from:'2027-03-11',to:'2027-03-14',tag:'ANNIVERSARY TEST',title:'The pink ball at twilight',
hook:'A one-off Test between England and Australia. The pink ball swings at twilight. Six overs to stumps.',
goal:'survive',format:'TEST',team:'ENG',opp:'AUS',overs:6,wickets:8,lose:1,day:1,venue:'grand',time:'dusk',bowler:'fast',conditions:['cloudy']},
{id:'pakistan-test',from:'2027-03-08',to:'2027-03-14',tag:'TEST TOUR',title:'Hold on in Pakistan',
hook:'New Zealand in Pakistan, day five. Twelve overs left on a dry pitch, five wickets in hand.',
goal:'survive',format:'TEST',team:'NZL',opp:'PAK',overs:12,wickets:5,lose:1,day:5,venue:'patang',time:'day',bowler:'spin',conditions:['dry']},
{id:'pakistan-second',from:'2027-03-15',to:'2027-03-21',tag:'TEST TOUR',title:'The last-day chase',
hook:'The second Test against New Zealand, day five. Pakistan need 55 off 15 overs to win the series.',
goal:'chase',format:'TEST',team:'PAK',opp:'NZL',need:55,overs:15,wickets:6,day:5,venue:'patang',time:'day',bowler:'spin',conditions:['cracked']},
{id:'afg-ire',from:'2027-03-22',to:'2027-03-28',tag:'T20 SERIES',title:'Defend twelve',
hook:'Ireland need 12 off the last over against Afghanistan. You bowl leg-spin.',
goal:'defend',format:'T20',team:'AFG',opp:'IRE',need:12,wickets:4,venue:'westville',style:'legspin'},







{id:'w-only-test',from:'2026-12-09',to:'2026-12-13',tag:'WOMEN\'S TEST',title:'Chase it on the last day',
hook:'The only Test, the last day. India Women need 72 off 15 overs in South Africa, four wickets left.',
goal:'chase',format:'TEST',team:'IND-W',opp:'RSA-W',need:72,overs:15,wickets:4,day:4,venue:'koppie',time:'day',bowler:'spin',conditions:['dry']},
{id:'w-heat-odi',from:'2026-12-14',to:'2026-12-20',tag:'WOMEN\'S ODI',title:'Ten to defend in the heat',
hook:'Australia Women need 10 off the last over in the heat. Sri Lanka Women give you the ball.',
goal:'defend',format:'ODI',team:'SRI-W',opp:'AUS-W',need:10,wickets:4,venue:'fort',time:'day',style:'medium'},
{id:'w-boxing-t20',from:'2026-12-21',to:'2026-12-27',tag:'WOMEN\'S T20',title:'Thirteen on Boxing Day',
hook:'Boxing Day at dusk. India Women need 13 off the last over, and South Africa Women give you the ball.',
goal:'defend',format:'T20',team:'RSA-W',opp:'IND-W',need:13,wickets:5,venue:'koppie',time:'dusk',style:'fast'},
{id:'w-t20-decider',from:'2026-12-28',to:'2027-01-03',tag:'WOMEN\'S T20',title:'Take the series',
hook:'The last T20 of the tour. India Women need 44 off four overs to take the series.',
goal:'chase',format:'T20',team:'IND-W',opp:'RSA-W',need:44,balls:24,wickets:5,venue:'koppie',time:'night'},
{id:'w-spin-t20',from:'2027-02-01',to:'2027-02-07',tag:'WOMEN\'S T20',title:'Against the spin',
hook:'England Women in Sri Lanka. 46 off the last three overs, and the spinners are on.',
goal:'chase',format:'T20',team:'ENG-W',opp:'SRI-W',need:46,balls:18,wickets:4,venue:'fort',time:'day',bowler:'spin'},
{id:'w-cup-opener',from:'2027-02-14',to:'2027-02-14',tag:'SIX-NATION CUP',title:'Opening night',
hook:'The women\'s six-nation cup opens in India. Australia Women need 10 off the last over. You bowl off-spin.',
goal:'defend',format:'T20',team:'IND-W',opp:'AUS-W',need:10,wickets:4,venue:'megabowl',time:'night',style:'offspin'},
{id:'w-cup-group',from:'2027-02-15',to:'2027-02-21',tag:'SIX-NATION CUP',title:'Something to bowl at',
hook:'The six-nation cup. New Zealand Women bat first against England Women. Add 60 off the last four overs.',
goal:'score',format:'T20',team:'NZL-W',opp:'ENG-W',need:60,balls:24,wickets:4,venue:'megabowl',time:'night'},
{id:'w-cup-final',from:'2027-02-22',to:'2027-02-28',tag:'SIX-NATION FINAL',title:'Win it at home',
hook:'The final, a full house in India. India Women need 19 off 12 balls against Australia Women.',
goal:'chase',format:'T20',team:'IND-W',opp:'AUS-W',need:19,balls:12,wickets:4,venue:'megabowl',time:'night',conditions:['final']},
{id:'w-after-cup-odi',from:'2027-03-01',to:'2027-03-07',tag:'WOMEN\'S ODI',title:'Nine or fewer',
hook:'England Women back in Sri Lanka. Sri Lanka Women bat first: keep the last over to nine or fewer.',
goal:'limit',format:'ODI',team:'ENG-W',opp:'SRI-W',need:9,wickets:5,venue:'fort',time:'day',style:'medium'},
{id:'w-first-tour',from:'2027-03-22',to:'2027-03-28',tag:'WOMEN\'S T20',title:'Twenty-two off twelve',
hook:'Australia Women\'s first tour of South Africa. South Africa Women need 22 off 12 balls.',
goal:'chase',format:'T20',team:'RSA-W',opp:'AUS-W',need:22,balls:12,wickets:3,venue:'koppie',time:'night'}
]};
SW.PACK=PACK;
SW.KEY=RC_KEY;


function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function isInt(v){return typeof v==='number'&&isFinite(v)&&Math.floor(v)===v;}
function pad2(n){return(n<10?'0':'')+n;}
function hashStr(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h>>>0;}

function dayNum(s){
var m=typeof s==='string'? /^(\d{4})-(\d{2})-(\d{2})$/.exec(s):null;
if(!m)return-1;
var t=Date.UTC(+m[1],+m[2]-1,+m[3]),d=new Date(t);
if(d.getUTCFullYear()!== +m[1]||d.getUTCMonth()!== +m[2]-1||d.getUTCDate()!== +m[3])return-1;
return Math.floor(t/86400000);
}
function ymd(d){return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());}
function dateOf(x){var d=x instanceof Date?x:(x!==undefined&&x!==null?new Date(x):new Date());return isNaN(d.getTime())?new Date():d;}

function weekOf(date){
var d=dateOf(date),wd=(d.getDay()+6)%7;
var mon=new Date(d.getFullYear(),d.getMonth(),d.getDate()-wd,12),sun=new Date(d.getFullYear(),d.getMonth(),d.getDate()-wd+6,12);
return{mon:ymd(mon),sun:ymd(sun)};
}
SW.weekOf=weekOf;


var CHARS= /^[A-Za-z0-9 ,.'!?:;()\-]+$/;

var CAPS_OK=['test','tests','odi','odis','t20','t10','world','cup','final','super','over','boxing','day','new','year','years',
'christmas','i','xi','number'];
var NOT_HERE=['beer','beers','wine','wines','pint','pints','drunk','booze','champagne','lager','whisky','whiskey','vodka','pub','pubs',
'cocktail','cocktails','hangover'];
var CAPS=null;
function capsOk(){
if(CAPS)return CAPS;
CAPS={};
var add=function(s){String(s||'').toLowerCase().split(/[^a-z0-9]+/).forEach(function(w){if(w)CAPS[w]=1;});};
CAPS_OK.forEach(add);

['South Africa','England','India','Australia','New Zealand','Pakistan','Sri Lanka','West Indies','Bangladesh','Afghanistan','Ireland',
'Zimbabwe','the Netherlands','Scotland','USA','Namibia'].forEach(add);
try{
TEAMS.forEach(function(id){
var t=TC.Data&&TC.Data.hasTeam&&TC.Data.hasTeam(id)?TC.Data.getTeam(id):null;

var NPk=TC.NamePack,sh=NPk&&typeof NPk.shipped==='function'?NPk.shipped(/^[A-Z]{3}$/.test(id)&&TC.ProData&&TC.ProData.nation(id)?'nat:'+id:'qp:'+id):null;
if(sh){add(sh.name);add(sh.short);}else if(t){add(t.name);add(t.short);}
});
var L=TC.Stadium&&TC.Stadium.VENUES?TC.Stadium.VENUES:[];
for(var i=0;i<L.length;i++)if(L[i]){add(L[i].name);add(L[i].short);}
}catch(e){}
return CAPS;
}

function wordsProblem(text,max,what,plainCase){
if(typeof text!=='string'|| !text.replace(/\s+/g,''))return what+': missing';
if(text.length>max)return what+': '+text.length+' characters ('+max+' at most)';
if(!CHARS.test(text))return what+': only letters, digits, spaces and . , \' ! ? : ; ( ) -';
var NG=TC.NameGuard,h=NG&&typeof NG.hit==='function'?NG.hit(text):null;
if(h)return what+': "'+h.word+'" is a real cricketer\'s name';
var lower=text.toLowerCase();
for(var j=0;j<NOT_HERE.length;j++)if(new RegExp('(^|[^a-z])'+NOT_HERE[j]+'([^a-z]|$)').test(lower))return what+': no "'+NOT_HERE[j]+'" (no alcohol)';
if(plainCase)return null;
var ok=capsOk(),parts=text.split(/([.!?:;]\s+)/),first=true;
for(var p=0;p<parts.length;p++){
if(/^[.!?:;]\s+$/.test(parts[p])){first=true;continue;}
var ws=parts[p].split(/[\s,()]+/);
for(var k=0;k<ws.length;k++){
var w=ws[k].replace(/[.!?:;']+$/,'').replace(/'s$/,'');
if(!w)continue;
if(first){first=false;continue;}
if(/^[A-Z]/.test(w)){
var bits=w.toLowerCase().split('-');
for(var b=0;b<bits.length;b++)if(bits[b]&& !ok[bits[b]]&& !/^\d/.test(bits[b]))return what+': "'+w+'" looks like a name (write names only through the sides: team and opp)';
}
}
}
return null;
}
SW.wordsProblem=wordsProblem;

SW.capsWord=function(w){return!!capsOk()[String(w||'').toLowerCase()];};


function entryProblems(e,i){
var p=[],at='entry '+(i+1)+(e&&typeof e.id==='string'?' ('+e.id+')':'');
function bad(s){p.push(at+': '+s);}
if(!e||typeof e!=='object'||Object.prototype.toString.call(e)!=='[object Object]'){bad('not an object');return p;}
for(var k in e)if(has(e,k)&& !FIELDS[k])bad('unknown field "'+String(k).slice(0,20)+'"');
if(typeof e.id!=='string'|| !/^[a-z0-9][a-z0-9-]{2,23}$/.test(e.id))bad('id: a-z, 0-9 and -, 3 to 24 characters');
var f=dayNum(e.from),t=dayNum(e.to);
if(f<0)bad('from: a date YYYY-MM-DD');
if(t<0)bad('to: a date YYYY-MM-DD');
if(f>=0&&t>=0&&t<f)bad('to is before from');
if(f>=0&&t>=0&&t-f+1>MAX_SPAN)bad('more than '+MAX_SPAN+' days');
var g=e.goal,fmt=e.format;
if(!has(GOALS,g))bad('goal: chase, defend, survive, score or limit');
if(!has(OVERS,fmt))bad('format: T20, ODI, T10 or TEST');
if(g==='survive'&&fmt!=='TEST')bad('survive is a Test\'s goal');
if((g==='defend'||g==='limit')&&fmt==='TEST')bad(g+' is a one-over goal: not a Test');
if(TEAMS.indexOf(e.team)<0)bad('team: one of '+TEAMS.join(' '));
if(TEAMS.indexOf(e.opp)<0)bad('opp: one of '+TEAMS.join(' '));
if(e.team===e.opp)bad('team and opp are the same side');
if(TEAMS.indexOf(e.team)>=0&&TEAMS.indexOf(e.opp)>=0&&isW(e.team)!==isW(e.opp))bad('a women\'s XI plays a women\'s XI (team and opp both -W, or neither)');
if(has(e,'venue')&&VENUES.indexOf(e.venue)<0)bad('venue: one of '+VENUES.join(' '));
if(has(e,'time')&& !has(TIMES,e.time))bad('time: day, dusk or night');
if(has(e,'bowler')&& !has(BOWLERS,e.bowler))bad('bowler: fast, medium or spin');
if(has(e,'style')&& !has(STYLES,e.style))bad('style: fast, medium, legspin or offspin');
if(has(e,'conditions')){
if(!Array.isArray(e.conditions)||e.conditions.length>4)bad('conditions: a list (4 at most)');
else e.conditions.forEach(function(c){if(!has(CONDS,c))bad('condition "'+String(c).slice(0,12)+'": dew, overcast, cloudy, green, dry, cracked or final');});
}
if(has(e,'balls')&&has(e,'overs'))bad('balls or overs, not both');
var balls=has(e,'overs')?(isInt(e.overs)?e.overs*6: -1):has(e,'balls')?(isInt(e.balls)?e.balls: -1):null;
var W=e.wickets,N=e.need;
if(!isInt(W)||W<1||W>10)bad('wickets: 1 to 10 (in hand)');
if(g==='chase'||g==='score'){
if(balls===null||balls<2)bad('balls (or overs): 2 or more');
else if(fmt!=='TEST'&&balls>OVERS[fmt]*6)bad('balls: the innings has '+OVERS[fmt]*6);
else if(fmt==='TEST'&&(balls%6||balls>180))bad('a Test\'s window is whole overs, 30 at most');
if(!isInt(N)||N<1)bad('need: 1 or more');
else if(balls>0&&N>6*balls)bad('need: more than six a ball');
else if(g==='score'&&N<5)bad('need: 5 or more to add');
}
if(g==='survive'){
if(balls===null||balls<6||balls%6||balls>180)bad('overs: 1 to 30');
if(has(e,'lose')&&(!isInt(e.lose)||e.lose<0||(isInt(W)&&e.lose>=W)))bad('lose: 0 to wickets - 1');
if(has(e,'need'))bad('need: not for survive');
}
if(g==='defend'||g==='limit'){
if(balls!==null&&balls!==6)bad('balls: the last over (6)');
if(!isInt(N)||N<3||N>36)bad('need: 3 to 36');
}
if(has(e,'day')&&(fmt!=='TEST'|| !isInt(e.day)||e.day<1||e.day>5))bad('day: 1 to 5, a Test only');
var x;
if((x=wordsProblem(e.title,28,'title')))bad(x);
if((x=wordsProblem(e.hook,110,'hook')))bad(x);
if(has(e,'tag')&&(x=wordsProblem(e.tag,16,'tag',true)))bad(x);
return p;
}

function parse(input){
var o=input,problems=[];
if(typeof input==='string'){
if(input.length>MAX_JSON)return{ok:false,entries:[],problems:['the schedule is '+input.length+' characters ('+MAX_JSON+' at most)']};
try{o=JSON.parse(input);}catch(e){return{ok:false,entries:[],problems:['not JSON: '+String(e&&e.message||e).slice(0,80)]};}
}
if(!o||typeof o!=='object'||Object.prototype.toString.call(o)!=='[object Object]')return{ok:false,entries:[],problems:['not an object {"v": 1, "weeks": [...]}']};
if(o.v!==1)problems.push('"v" must be 1');
if(!Array.isArray(o.weeks))problems.push('"weeks" must be a list');
else if(o.weeks.length>MAX_WEEKS)problems.push(o.weeks.length+' entries ('+MAX_WEEKS+' at most)');
if(problems.length)return{ok:false,entries:[],problems:problems};
var seen={};
o.weeks.forEach(function(e,i){
problems=problems.concat(entryProblems(e,i));
if(e&&typeof e.id==='string'){if(seen[e.id])problems.push('entry '+(i+1)+': the id "'+e.id+'" is used twice');seen[e.id]=1;}
});
return problems.length?{ok:false,entries:[],problems:problems}:{ok:true,entries:JSON.parse(JSON.stringify(o.weeks)),problems:[]};
}
SW.parse=parse;


function upper(s){return String(s||'').toUpperCase();}
function ballsOf(e){return has(e,'overs')?e.overs*6:has(e,'balls')?e.balls:6;}
function oversWords(n){return n===1?'an over':n+' overs';}
function ballsWords(n){return n===1?'a ball':(n<=6?WORD[n].toLowerCase():String(n))+' balls';}
function venueFor(e){
if(e.venue)return e.venue;
var list=e.format==='TEST'?TEST_GROUNDS:VENUES;
return list[hashStr('wk-venue:'+e.id)%list.length];
}
function subFor(e,fin){
var SC=TC.Scenarios,S=SC&&SC.SUBS?SC.SUBS:null,key=fin?'final':e.goal==='limit'?'defend':e.goal==='score'?'chase':e.goal;
var list=S&&S[key]&&S[key].length?S[key]:['One ball at a time.'];
return list[hashStr('wk-sub:'+e.id)%list.length];
}
var WEAR=[0.04,0.12,0.3,0.55,0.85];

function build(e){
if(!e|| !has(GOALS,e.goal)|| !has(OVERS,e.format))return null;
var SC=TC.Scenarios||{},BIAS=SC.BIAS||{},conds={},i;
(e.conditions||[]).forEach(function(c){conds[c]=1;});
var fin= !!conds.final,g=e.goal,fmt=e.format,ov=OVERS[fmt],B=ballsOf(e),W=e.wickets|0,N=e.need|0;
var s={id:'wk-'+e.id,kind:GOALS[g],unlock:0,cal:{from:e.from,to:e.to,tag:e.tag?upper(e.tag):''},
title:upper(e.title),brief:String(e.hook),sub:subFor(e,fin),format:fmt,team:e.team,opp:e.opp,
venue:venueFor(e),time:e.time||null,final:fin};
var wx={};
if(conds.dew)wx.dew=1;
if(conds.overcast)wx.sky='overcast';else if(conds.cloudy)wx.sky='cloudy';
if(conds.green)wx.pitch='green';else if(conds.cracked)wx.pitch='cracked';else if(conds.dry)wx.pitch='dry';
var day=fmt==='TEST'?(e.day||(g==='score'?4:5)):0;
var bowler=e.bowler||(fmt==='TEST'?(day>=4?'spin':'fast'):B>12?'medium':'fast');
var runsAt=function(balls){return Math.round(RATE[fmt]*balls/6);};
if(g==='chase'&&fmt!=='TEST'){
var balls=ov*6-B,runs=runsAt(balls),low=Math.max(1,N-(B<=6?5:B<=12?6:10)),spare=Math.max(1,Math.min(3,Math.floor(B/6)));
s.overs=ov;s.target=runs+N;s.goal={type:'chase'};
s.at={balls:balls,runs:runs,wickets:10-W,set:Math.max(0,Math.min(35,runs-20)),bowler:bowler};
if(W===1){s.at.lastWickets=1;s.at.striker='set';}
s.short=N+' OFF '+B;
s.stars=[{t:'Score '+low+' or more',runs:low},{t:'Win it',win:true},
{t:spare===1?'With a ball to spare':'With '+ballsWords(spare)+' to spare',win:true,left:spare}];
if(bowler!=='spin'&&B<=12&&BIAS.death)s.bias=BIAS.death;
}else if(g==='chase'){
var O=60,tb=O*6,tr=Math.round(O*3.1),lostOk=Math.min(2,W-1);
s.overs=O+B/6;s.target=tr+N;s.goal={type:'chase'};
s.at={balls:tb,runs:tr,wickets:10-W,set:40,bowler:bowler};
s.test={day:day,session:3,wear:WEAR[day-1],ballOvers:O%80,inn:4,lead: -N};
s.short=N+' TO WIN';
s.stars=[{t:'Get within 20',runs:Math.max(1,N-20)},{t:'Win the Test',win:true},
lostOk>=1?{t:'Win the Test, '+lostOk+(lostOk===1?' wicket':' wickets')+' down at most',win:true,lost:lostOk}:{t:'Win with an over to spare',win:true,left:6}];
}else if(g==='survive'){
var So=50+hashStr('wk-o:'+e.id)%20,sr=Math.round(So*3.1),lose=has(e,'lose')?e.lose:(W>=3?1:0),n=B/6;
var inn=day===1?1:day===2?2:day===5?4:3;
s.overs=So+n;s.target=null;s.goal={type:'survive',lose:lose};
s.at={balls:So*6,runs:sr,wickets:10-W,set:30,bowler:bowler};
if(W===1)s.at.striker='set';
var fresh=day===1&&W===10;
if(fresh){s.at={balls:0,runs:0,wickets:0,bowler:bowler};s.overs=n;if(BIAS.newball&&bowler!=='spin')s.bias=BIAS.newball;}
s.test={day:day,session:fresh?1:3,wear:WEAR[day-1],ballOvers:fresh?0:So%80,inn:inn,
lead:inn===1?0:inn===2?sr-330:inn===3?sr+60:sr-360};
s.short=day===5?'SAVE THE TEST':'SEE IT OUT';
var add=Math.max(4,Math.round(n*2)),add2=Math.max(8,Math.round(n*3.5));
s.stars=lose>0?[{t:lose===1?'Lose one at most':'Lose '+WORD[lose].toLowerCase()+' at most',win:true},{t:'Lose none',win:true,lost:0},
{t:'Lose none, add '+add2,win:true,lost:0,runs:add2}]
:[{t:'Make it to the close',win:true},{t:'And add '+add,win:true,runs:add},{t:'And add '+add2,win:true,runs:add2}];
}else if(g==='score'){
var n2=N+Math.max(5,Math.round(N*0.2)),lostS=Math.min(1,W-1);
s.target=null;s.goal={type:'score',runs:N};
if(fmt==='TEST'){
var Oc=70,rc=Math.round(Oc*3.4);
s.overs=Oc+B/6;
s.at={balls:Oc*6,runs:rc,wickets:10-W,set:45,bowler:bowler};
s.test={day:day,session:3,wear:WEAR[day-1],ballOvers:Oc%80,inn:3,lead:150};
}else{
var bs=ov*6-B,rs=runsAt(bs);
s.overs=ov;
s.at={balls:bs,runs:rs,wickets:10-W,set:Math.max(0,Math.min(35,rs-20)),bowler:bowler};
if(bowler!=='spin'&&B<=18&&BIAS.death)s.bias=BIAS.death;
}
s.short='ADD '+N;
s.stars=[{t:'Add '+N,runs:N},{t:'Add '+n2,runs:n2},
lostS>=1?{t:'Add '+n2+', lose one at most',runs:n2,lost:1}:{t:'Add '+(n2+5),runs:n2+5}];
}else{

var bb=ov*6-6,rb=runsAt(bb),style=e.style||'fast',spin=style==='legspin'||style==='offspin';
s.overs=ov;s.level=CLUBS[e.team]&&CLUBS[e.opp]?'franchise':'international';
s.you={slot:style==='fast'?10:8,style:style,
ratings:{accuracy:76,pace:style==='fast'?78:style==='medium'?63:45,movement:spin?77:62,variation:spin?76:72,stamina:72}};
s.at={balls:bb,runs:rb,wickets:10-W,set:Math.max(0,Math.min(35,rb-20))};
if(W===1)s.at.striker='last';
if(g==='defend'){
var cheap=Math.max(1,N-4);
s.innings=2;s.target=rb+N;s.first={runs:rb+N-1,wickets:6};s.goal={type:'defend'};
s.short='DEFEND '+N;
s.stars=[{t:'Defend it',win:true},{t:'Concede '+cheap+' or fewer',win:true,conceded:cheap},
W<=2?{t:'Bowl them out',win:true,took:W}:{t:'Concede '+cheap+' or fewer, take a wicket',win:true,conceded:cheap,took:1}];
}else{
var tight=Math.max(0,N-4);
s.innings=1;s.target=null;s.goal={type:'limit',runs:N};
s.short='CONCEDE '+N;
s.stars=[{t:'Concede '+N+' or fewer',win:true},{t:'Concede '+tight+' or fewer',win:true,conceded:tight},
{t:'Concede '+tight+' or fewer, take a wicket',win:true,conceded:tight,took:1}];
}
}
for(i in wx)if(has(wx,i)){s.wx=wx;break;}
return s;
}
SW.build=build;


function check(input){
var r=parse(input),scns=[],problems=r.problems.slice();
if(r.ok){
r.entries.forEach(function(e,i){
var s=build(e);
if(!s){problems.push('entry '+(i+1)+' ('+e.id+'): could not be made');return;}
var SC=TC.Scenarios,v=SC&&typeof SC.validate==='function'?SC.validate(s):[];
if(v.length)problems.push('entry '+(i+1)+' ('+e.id+'): '+v.join(', '));
scns.push(s);
});
}
return{ok: !problems.length,problems:problems,scenarios:problems.length?[]:scns,entries:problems.length?[]:r.entries};
}
SW.check=check;


var LOADED=null,OVERRIDE;
function load(){
if(LOADED)return LOADED;
var raw=null,src='builtin',rej=[],chosen=null;
if(OVERRIDE!==undefined)raw=OVERRIDE;
else{try{var R=TC.Remote;raw=R&&typeof R.text==='function'?R.text(RC_KEY):null;}catch(e){raw=null;}}
if(raw!==null&&raw!==undefined&&raw!==''){
var c=check(raw);
if(c.ok){chosen=c;src=c.scenarios.length?'remote':'off';}else rej=c.problems.slice(0,20);
}
if(!chosen)chosen=check(PACK);

if(!chosen.ok)chosen=check({v:1,weeks:PACK.weeks.filter(function(e){return!isW(e.team);})});
if(!chosen.ok)chosen={ok:true,scenarios:[],entries:[],problems:[]};
var by={},ent={};
chosen.scenarios.forEach(function(s,i){by[s.id]=s;ent[s.id]=chosen.entries[i];});
LOADED={source:src,rejected:rej,scenarios:chosen.scenarios,entries:chosen.entries,by:by,ent:ent};
return LOADED;
}
SW.load=function(){load();return SW;};
SW.source=function(){return load().source;};
SW.rejected=function(){return load().rejected.slice();};
SW.entries=function(){return JSON.parse(JSON.stringify(load().entries));};
SW.get=function(id){return(typeof id==='string'&&load().by[id])||null;};
SW.has=function(id){return!!SW.get(id);};
SW.entryOf=function(id){var e=typeof id==='string'?load().ent[id]:null;return e?JSON.parse(JSON.stringify(e)):null;};




SW.forWeek=function(date){
var L=load(),w=weekOf(date),men=[],women=[];
L.entries.forEach(function(e,i){
if(e.from<=w.sun&&e.to>=w.mon)(isW(e.team)?women:men).push({id:'wk-'+e.id,to:e.to,from:e.from,i:i});
});
var order=function(a,b){return a.to<b.to? -1:a.to>b.to?1:a.from<b.from? -1:a.from>b.from?1:a.i-b.i;};
men.sort(order);women.sort(order);
var hits=women.slice(0,1).concat(men.slice(0,PER_WEEK-Math.min(1,women.length)));
hits.sort(order);
return hits.map(function(x){return x.id;});
};

SW.isWomen=function(id){var e=typeof id==='string'?load().ent[id]:null;return!!e&&isW(e.team);};

SW._use=function(input){OVERRIDE=input===undefined||input===null?undefined:input;LOADED=null;};
})(typeof window!=='undefined'?window:globalThis);
