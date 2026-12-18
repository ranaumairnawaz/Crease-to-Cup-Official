









































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var SEASON_WEEKS=47;

var WEEKS2={club:[1,9],ccup:[10,17],dom1:[10,14],fc:[15,17],intl1:[18,20],test:[21,23],dom2:[24,29],tpl:[30,38],
test2:[32,33],intl2:[39,41],tcf:[41,41],intl3:[42,44],wc:[42,47],school:[1,9],atour:[21,23],
u19a:[18,20],u19t:[21,23],u19w:[18,23],u19q:[39,41],odc:[18,23],fcf:[40,40],
lgbbf:[18,23],lgdlt:[18,23],lgsat:[24,29],lgnzs:[24,29],lgsup:[30,36],lghat:[1,5],lgspi:[1,4],lgcrn:[2,8],lgwpl:[6,9],lgmjl:[42,47],lgacl:[18,21],lgmom:[12,14],lggtl:[1,3]};
var WEEKS1={club:[1,9],ccup:[10,17],fc:[10,12],dom1:[13,17],intl1:[18,20],test:[21,23],dom2:[24,29],tpl:[30,38],
test2:[32,33],intl2:[39,41],tcf:[41,41],intl3:[42,44],wc:[42,47],school:[1,9],atour:[21,23],
u19a:[18,20],u19t:[21,23],u19w:[18,23],u19q:[39,41],odc:[18,23],fcf:[40,40],
lgbbf:[18,23],lgdlt:[18,23],lgsat:[24,29],lgnzs:[24,29],lgsup:[30,36],lghat:[1,5],lgspi:[1,4],lgcrn:[2,8],lgwpl:[6,9],lgmjl:[42,47],lgacl:[18,21],lgmom:[12,14],lggtl:[1,3]};
var START={m:8,d:1};
var DIM=[31,28,31,30,31,30,31,31,30,31,30,31];
var MONTHS=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];

function WEEKS(order){return order===2?WEEKS2:WEEKS1;}
function weekRange(win,order){var r=WEEKS(order)[win];return r?[r[0],r[1]]:null;}
function fixtureWeek(win,off,order){
var r=WEEKS(order)[win];
if(!r)return null;
var w=r[0]+Math.max(0,off|0);
return Math.max(r[0],Math.min(r[1],w));
}

function doyOf(m,d){
var n=0,i=START.m-1;
for(var k=0;k<12;k++){
if(i+1===m)return n+d-START.d;
n+=DIM[i];
i=(i+1)%12;
}
return 0;
}
function dateOfDay(n){
n=Math.max(0,Math.floor(n))+START.d-1;
var i=START.m-1;
while(n>=DIM[i]){n-=DIM[i];i=(i+1)%12;}
var mon=MONTHS[i];
return{m:i+1,d:n+1,mon:mon.slice(0,3),month:mon,label:(n+1)+' '+mon.slice(0,3),
long:(n+1)+' '+mon.charAt(0)+mon.slice(1).toLowerCase()};
}
function dateOf(week,day){
var w=Math.max(1,Math.min(SEASON_WEEKS,Math.floor(+week||1)));
var o=dateOfDay((w-1)*7+Math.max(0,Math.min(6,day|0)));
o.doy=(w-1)*7+Math.max(0,Math.min(6,day|0));
return o;
}
function rangeLabel(win,order){
var r=WEEKS(order)[win];
if(!r)return'';
return dateOf(r[0],0).label+' \u2013 '+dateOf(r[1],6).label;
}
function monthLine(week){return dateOf(week,0).month;}

function hash(s){
s=String(s);
var h=2166136261;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
}
function pick(list,key){return list[hash(key)%list.length];}







var SP={
boxing:{name:'THE BOXING DAY TEST',short:'BOXING DAY TEST',kicker:'BOXING DAY',tone:'gold',
why:'The traditional Boxing Day Test, on 26 December.',
lines:['Boxing Day. The ground is full by ten, the sandwiches are yesterday\'s turkey, and nobody wants to be anywhere else.',
'The Boxing Day Test. Eighty thousand people, a great deal of leftover turkey, and a pitch that has been waiting all year.',
'Boxing Day. Tradition says the crowd is louder than the cricket. Tradition is usually right.']},
nytest:{name:'THE NEW YEAR TEST',short:'NEW YEAR TEST',kicker:'NEW YEAR',tone:'gold',
why:'The traditional New Year Test: the first Test of the year.',
lines:['The New Year Test. Everyone is on holiday, the sun is out, and the resolutions are already four days old.',
'The first Test of the year. The crowd brought the hats, the sun cream and a firm opinion about the opening pair.']},
pinktest:{name:'THE PINK TEST',short:'PINK TEST',kicker:'NEW YEAR TEST',tone:'pink',theme:'pink',
why:'A day in pink for breast cancer awareness: pink stumps, caps and zinc.',
lines:['The Pink Test. Pink stumps, pink caps, a sea of pink in the stands: the New Year Test, played for breast cancer awareness.',
'Pink Day at the New Year Test. The stumps are pink, the caps are pink, and the groundsman has a pink tie he is very proud of.']},
pinkodi:{name:'THE PINK ODI',short:'PINK ODI',kicker:'ONE-DAY PINK',tone:'pink',theme:'pink',kits:true,
why:'A one-day international in pink kits, for breast cancer awareness.',
lines:['The Pink ODI. The home side in pink shirts, pink stumps, the stands in pink, and a one-day crowd that arrived early to be loud about it.',
'Pink ODI day. One hundred overs, one very pink ground, all of it for breast cancer awareness.']},
pinkday:{name:'PINK DAY',short:'PINK DAY',kicker:'FOR BREAST CANCER AWARENESS',tone:'pink',theme:'pink',
why:'A day in pink for breast cancer awareness.',
lines:['Pink Day. Pink stumps and pink caps, the crowd in pink, all of it for breast cancer awareness.',
'Pink Day. Wear it loud: pink stumps, pink caps and a boundary rope that has gone along with it.']},
redday:{name:'RED DAY',short:'RED DAY',kicker:'FOR CANCER AWARENESS',tone:'red',theme:'red',
why:'A day in red for cancer awareness: red caps and red zinc.',
lines:['Red Day. Red caps in the field, red in the stands, and a good cause that takes up a lot of space on the scoreboard.',
'Red Day. The caps are red, the zinc is red, and the bunting has been red since breakfast.']},
histtest:{name:'THE HISTORIC GROUND TEST',short:'HISTORIC TEST',kicker:'THE OLD GROUND',tone:'gold',
why:'A Test at the old ground, with the five-minute bell and the long walk through the pavilion.',
lines:['The old ground. The five-minute bell rings, the members rise, and the walk down the pavilion steps takes longer than the innings might.',
'A Test at the old ground. The bell, the slope, the long room and a great deal of tradition that nobody can explain.']},
opening:{name:'OPENING DAY',short:'OPENING DAY',kicker:'THE SEASON OPENER',tone:'lime',why:'The first match of the season.',
lines:['Opening day of the season. Fresh whites, a fresh pitch, and nobody has dropped a catch yet.',
'The season opens. Everyone is fit, everyone is in form, and nobody has played a real match yet.']},
tplopen:{name:'OPENING NIGHT',short:'OPENING NIGHT',kicker:'PREMIER T20 LEAGUE',tone:'lime',why:'The first night of the Premier T20 League.',
lines:['Opening night of the Premier T20 League. Floodlights, fireworks and a great many very expensive haircuts.',
'The Premier T20 League opens tonight. The mascots have been rehearsing. It shows.']}
};


var FLAGS='The national day, with the flags out in the stands.';
var RULES={
AUS:{test:{1:'boxing',2:'pinktest'},pinkDay:true,days:[[1,26,'AUSTRALIA DAY','The national day, with the flags out and the barbecue lit.']]},
RSA:{test:{1:'boxing',2:'nytest'},odi:{1:'pinkodi'},pinkDay:true,
days:[[4,27,'FREEDOM DAY','The national holiday, played with the flags out.'],[9,24,'HERITAGE DAY','The national holiday, with the barbecue lit before the toss.']]},
ENG:{test:{0:'histtest',2:'redday'},days:[[4,23,"ST GEORGE'S DAY","The patron saint's day, with the flags out."]]},
NZL:{test:{1:'boxing',2:'nytest'},days:[[2,6,'WAITANGI DAY','The national day, with the flags out.']]},
IND:{days:[[1,26,'REPUBLIC DAY','The national day, with the flags out in the stands.'],[8,15,'INDEPENDENCE DAY','The national day, with the flags out in the stands.'],
[11,1,'THE DIWALI MATCH','The festival of lights: the crowd brings the sparklers.']]},
PAK:{days:[[8,14,'INDEPENDENCE DAY',FLAGS],[3,23,'PAKISTAN DAY',FLAGS]]},
SRI:{days:[[2,4,'INDEPENDENCE DAY',FLAGS]]},
BAN:{days:[[12,16,'VICTORY DAY',FLAGS],[3,26,'INDEPENDENCE DAY',FLAGS],[2,21,'LANGUAGE DAY','A national day, with the flags out in the stands.']]},
WIN:{days:[[8,1,'EMANCIPATION DAY','A day of remembrance and celebration across the islands.'],[2,13,'THE CARNIVAL MATCH','Carnival week: the band, the costumes and the steel pans in the stands.']]},
AFG:{days:[[8,19,'INDEPENDENCE DAY',FLAGS]]},
IRE:{days:[[3,17,"ST PATRICK'S DAY","The patron saint's day, with the green out in force."]]},
ZIM:{days:[[4,18,'INDEPENDENCE DAY',FLAGS],[8,11,'HEROES DAY','A national holiday, with the flags out.']]},
NED:{days:[[4,27,"KING'S DAY",'The orange day: the whole ground in orange.'],[12,5,'THE SINTERKLAAS MATCH','A winter festival, with sweets thrown from the stands.']]},
SCO:{days:[[11,30,"ST ANDREW'S DAY","The patron saint's day, with the blue-and-white flag out."],[1,25,'BURNS NIGHT','Scotland\'s night for its favourite poet: poems read out at tea in the pavilion.']]},
NAM:{days:[[3,21,'INDEPENDENCE DAY',FLAGS],[8,26,'HEROES DAY','A national day, with the flags out.']]},
USA:{days:[[11,26,'THE THANKSGIVING MATCH','A holiday weekend, with the turkey in the pavilion.']]},

NEP:{days:[[9,19,'CONSTITUTION DAY',FLAGS]]},
CAN:{days:[[10,12,'THANKSGIVING WEEKEND','A long weekend, with the families in the stands.']]},
UAE:{days:[[12,2,'NATIONAL DAY',FLAGS]]},
OMA:{days:[[11,18,'NATIONAL DAY',FLAGS]]},

ITA:{days:[[6,2,'REPUBLIC DAY',FLAGS]]},
PNG:{days:[[9,16,'INDEPENDENCE DAY',FLAGS]]}
};
var NATIONAL_DAYS={};
Object.keys(RULES).forEach(function(n){NATIONAL_DAYS[n]=(RULES[n].days||[]).map(function(d){return d.slice(0,3);});});
function natLine(name){
var t=name.toLowerCase().replace(/(^|[ '])([a-z])/g,function(m,a,b){return a+b.toUpperCase();}).replace("'S ","'s ");
return t+'. Flags in the stands, a crowd that knows every word of the anthem, and a lot to live up to.';
}
function make(id,wk,o){
var dy=typeof o.day==='number'?Math.max(0,Math.min(6,o.day|0)):null,d=dateOf(wk,dy||0),th=o.theme||null;
var sp={id:id,name:o.name,short:o.short,kicker:o.kicker,announce:o.name,line:o.line,why:o.why,date:d.label,month:d.month,week:wk,
tone:o.tone||'lime',theme:th,pink:th==='pink',kits: !!o.kits,card:{kicker:o.kicker,name:o.name,sub:d.long.toUpperCase()}};
if(dy!==null)sp.day=dy;
return sp;
}
function fromSp(key,wk,k,id){
var t=SP[key];
return make(id||key,wk,{name:t.name,short:t.short,kicker:t.kicker,tone:t.tone,theme:t.theme,kits:t.kits,why:t.why,line:pick(t.lines,k)});
}







var LG_OPEN={
bbf:{cols:['#FF8000','#14264A','#00B3C4','#97D700'],tick:'The Big Biff League opens. The crowd wants a big hit.',
lines:['The Big Biff League opens today. The barbecues were lit hours ago and the crowd wants a big hit.',
'The Big Biff League starts today. Every side says this is their year. Most of them are wrong.'],
banners:['BIFF IT!','FIRST GAME, FIRST SIX','BARBECUE SINCE TEN']},
dlt:{cols:['#1E9BF0','#0B1A4A','#8EE000','#F7D21E'],tick:'The Delta League opens. The horns have been going for hours.',
lines:['The Delta League opens today. The river is high, the stands are full and the horns have been going for hours.',
'The Delta League starts today. Six sides, two big rivers and a crowd that knows every player\'s average.'],
banners:['DELTA DAYS','HORNS READY','WHERE THE RIVERS MEET']},
sat:{cols:['#EA0774','#1B2A55','#00A3E0','#FF6600'],tick:'The Braai League opens. The barbecues are lit.',
lines:['The Braai League opens today. The smoke from the barbecues reached the ground before the players did.',
'The Braai League starts today. The trophy is a pair of gold-plated tongs. Nobody has ever used them.'],
banners:['THE FIRE IS LIT','BRAAI LEAGUE IS BACK','BRING YOUR OWN TONGS']},
nzs:{cols:['#5BC2E7','#14264A','#00843D','#F28C28'],tick:'The Super Splash opens. Towels at the ready.',
lines:['The Super Splash opens today. Rain is forecast. Everyone has brought a towel anyway.',
'The Super Splash starts today. Six cities, one shield and a groundsman watching the radar.'],
banners:['TOWEL READY','THE SPLASH IS BACK','RAIN? NOT TODAY']},
sup:{cols:['#2E7D32','#0A1428','#F7D21E','#D63384'],tick:'The Superior League opens. A full house, two hours early.',
lines:['The Superior League opens today. Eight sides, one star-shaped trophy, and a crowd that arrived two hours early.',
'The Superior League starts today. The trophy says SUPERIOR on it, in case anyone forgets.'],
banners:['SUPERIOR CRICKET','HERE TWO HOURS EARLY','STARS OUT TODAY']},
hat:{cols:['#004BA0','#071A38','#F26522','#00A859'],tick:'The Hundred opens. 100 legal balls each.',
lines:['The Hundred opens today. One hundred legal balls an innings, five-ball sets, and ends swapping every ten balls.',
'The Hundred starts today. Eight city sides, packed English and Welsh grounds, and every ball counts.'],
banners:['100 BALLS. ALL ACTION.','COUNTING EVERY BALL','THE HUNDRED IS BACK']},
spi:{cols:['#E07A1F','#1E1033','#006D5B','#F48FB1'],tick:'The Spice Island League opens. The spinners are ready.',
lines:['The Spice Island League opens today. Five sides, one island, and the spinners are already loosening up.',
'The Spice Island League starts today. The trophy is a bowl that smells of cinnamon.'],
banners:['SPIN TO WIN','SPICE IS BACK','ONE ISLAND, FIVE SIDES']},
crn:{cols:['#FCD116','#141414','#BE1E2D','#00A6A6'],tick:'The Carnival League opens. The steel band is in.',
lines:['The Caribbean Carnival League opens today. The steel band started at breakfast and has no plans to stop.',
'The Carnival League starts today. Seven sides, a lot of sea between them and one very loud band.'],
banners:['CARNIVAL TIME','BAND SINCE BREAKFAST','SEVEN SIDES, ONE CUP']},
wpl:{cols:['#6CB4E4','#22262B','#FF6600','#0F8A4A'],tick:'The Weather Permitting League opens. Covers off. For now.',
lines:['The Weather Permitting League opens today. The covers are off. For now.',
'The Weather Permitting League starts today, weather permitting. The trophy stays under a cover, just in case.'],
banners:['COVERS OFF!','BROUGHT A BROLLY','WEATHER PERMITTING']},
mjl:{cols:['#D61F2C','#05163E','#1F2BAE','#F47A20'],tick:'The Major-ish League opens. It is fairly major.',
lines:['The Major-ish League opens today. The stadium is new and the rules were explained on the big screen twice.',
'The Major-ish League starts today. It is fairly major.'],
banners:['FAIRLY MAJOR','WHAT IS A WICKET?','FIRST GAME, BIG SCREEN']},

acl:{cols:['#D1AB3E','#0A1428','#4B1A7A','#E73501'],tick:'The Air-Con League opens. Six sides, players from everywhere.',
lines:['The Air-Con League opens today. Six sides, players from all over the world, and a cool evening.',
'The Air-Con League starts today. The ground is full and the evening is cool.'],
banners:['AIR-CON LEAGUE','SIX SIDES, ONE CUP','COOL EVENING']},
mom:{cols:['#C8102E','#1E2A5A','#3FA9F5','#E8B83A'],tick:'The Momo League opens. Eight sides and a full ground.',
lines:['The Momo League opens today. Eight sides, and the ground was full an hour before the first ball.',
'The Momo League starts today. The momo stalls opened at noon and the queue is still there.'],
banners:['MOMO LEAGUE','EIGHT SIDES, ONE CUP','FULL HOUSE']},
gtl:{cols:['#1E5AA8','#0A2A1A','#F28C28','#C8102E'],tick:'The Green Tea League opens. Five sides, one summer.',
lines:['The Green Tea League opens today. Five sides and a full ground, with tea at every break.',
'The Green Tea League starts today. Five regional sides play for one cup.'],
banners:['GREEN TEA LEAGUE','FIVE SIDES, ONE CUP','TEA AT THE BREAK']}
};

function lgName(id){
var D=TC.ProData,c=D&&D.COMPETITIONS?D.COMPETITIONS[id]:null,n=c&&c.name?String(c.name):id.toUpperCase();
return n.replace(/^The /,'');
}

function lgOpen(id,wk,key,c){
var t=LG_OPEN[id];
if(!t)return null;
var name=lgName(id),line=pick(t.lines,key);
if(c&&c.defYou)line+=' Your side are the defending champions.';
else if(c&&c.defending)line+=' Defending champions: '+c.defending+'.';
var r=make('lgopen',wk,{name:'THE OPENER',short:'THE OPENER',kicker:name.toUpperCase(),tone:'lime',why:'The first match of the '+name+'.',line:line});
r.lg=id;
return r;
}






function specialAt(c){
var r=specialAt0(c);
if(r)r.host=c.host||null;
return r;
}
function specialAt0(c){
if(!c)return null;
var order=c.order===2?2:1,win=String(c.win||'');
var wk=c.week||fixtureWeek(win,c.off|0,order);
if(!wk)return null;
var key=c.key||(win+':'+wk),s0=(wk-1)*7,s1=s0+6,R=c.host?RULES[c.host]:null;

var lgm= /^lg([a-z]{3})$/.exec(win);
if(lgm&&(c.nth|0)===0&&LG_OPEN[lgm[1]])return lgOpen(lgm[1],wk,key,c);
if(R){

if(win==='test'&&c.format==='TEST'&&c.level==='international'&&R.test&&R.test[c.off|0])return fromSp(R.test[c.off|0],wk,key);
if(win==='intl2'&&c.format==='ODI'&&R.odi&&R.odi[c.off|0])return fromSp(R.odi[c.off|0],wk,key);

if(win!=='wc'&&win!=='tcf'&&R.days){
for(var i=0;i<R.days.length;i++){
var d=R.days[i],n=doyOf(d[0],d[1]);
if(n>=s0&&n<=s1){

var nm= /MATCH$/.test(d[2])?d[2]:'THE '+d[2]+' MATCH';
return make('natday',wk,{name:nm,short:d[2],kicker:'NATIONAL DAY',tone:'gold',why:d[3],line:natLine(d[2]),day:n-s0});
}
}
}

if(R.pinkDay&&win==='dom2'&& !c.testLikely&&(c.nth|0)===0)return fromSp('pinkday',wk,key);
}
if(win==='tpl'&&(c.nth|0)===0)return fromSp('tplopen',wk,key);
if(c.first)return fromSp('opening',wk,key);
return null;
}


function sample(id,host){
var R=host?RULES[host]:null,wk;
if(id==='natday'){
var d=R&&R.days&&R.days[0];
if(!d)return null;
wk=Math.floor(doyOf(d[0],d[1])/7)+1;
var nm= /MATCH$/.test(d[2])?d[2]:'THE '+d[2]+' MATCH',r0=make('natday',wk,{name:nm,short:d[2],kicker:'NATIONAL DAY',tone:'gold',why:d[3],line:natLine(d[2]),day:doyOf(d[0],d[1])-(wk-1)*7});
r0.host=host;
return r0;
}

if(id==='lgopen'){var lgx=host&&LG_OPEN[host]?host:'bbf',Lx=TC.ProData&&TC.ProData.franchiseLeague?TC.ProData.franchiseLeague(lgx):null,r1=lgOpen(lgx,Lx?Lx.weeks[0]:18,'lgopen:'+lgx,{defending:Lx&&Lx.sides[0]?Lx.sides[0].name:null});if(r1)r1.host=Lx?Lx.host:null;return r1;}
if(!SP[id])return null;
var tw={boxing:['test',1],nytest:['test',2],pinktest:['test',2],histtest:['test',0],redday:['test',2],pinkodi:['intl2',1],pinkday:['dom2',0],tplopen:['tpl',0],opening:['club',0]}[id]||['club',0];
wk=fixtureWeek(tw[0],tw[1],2);
var r=fromSp(id,wk,id+':'+(host||''));
r.host=host||null;
return r;
}













var THEME_INK='#0E1210';
var PINKS=['#FF7EB6','#F06FA6','#FFB3D1','#E8559A','#FF9CC8'],REDS=['#E8323C','#C62828','#FF6B74','#D23446'];

var NAT_COLS={NAM:['#003580','#D21034','#009543','#FFCE00'],RSA:['#007749','#FFB612','#E03C31','#001489'],ENG:['#FFFFFF','#CE1124'],
IND:['#FF9933','#FFFFFF','#138808'],AUS:['#012169','#FFFFFF','#E4002B','#FFCD00'],NZL:['#111111','#FFFFFF','#CC142B'],
PAK:['#01411C','#FFFFFF'],SRI:['#8D153A','#FFBE29','#00534E','#EB7400'],WIN:['#7A1B34','#F2B230'],BAN:['#006A4E','#F42A41'],
AFG:['#000000','#D32011','#007A36'],IRE:['#0F8A4A','#FFFFFF','#FF883E'],ZIM:['#319208','#FFD200','#D40000','#000000'],
NED:['#F36C21','#FFFFFF','#21468B'],SCO:['#005EB8','#FFFFFF'],USA:['#B22234','#FFFFFF','#3C3B6E'],
NEP:['#DC143C','#003893','#FFFFFF'],CAN:['#D52B1E','#FFFFFF'],UAE:['#00732F','#FFFFFF','#000000','#FF0000'],
OMA:['#DF1A23','#FFFFFF','#007E3C'],ITA:['#009246','#FFFFFF','#CE2B37'],PNG:['#CE1126','#000000','#FCD116']};
var FEST_COLS={"KING'S DAY":['#F36C21','#FF9A3D','#FFFFFF'],"ST PATRICK'S DAY":['#0F8A4A','#3CB371','#FFFFFF'],
'THE DIWALI MATCH':['#FFB627','#E8590C','#7B2D8E','#FFFFFF'],'THE CARNIVAL MATCH':['#FFD400','#E8193C','#00A6A6','#7B2D8E'],
'THE SINTERKLAAS MATCH':['#C8102E','#FFFFFF','#F2B705'],'BURNS NIGHT':['#005EB8','#1F4D35','#FFFFFF'],
'THE THANKSGIVING MATCH':['#C8551E','#7A3B12','#F2B705']};
var NAT_LINES=['FLAGS OUT SINCE BREAKFAST','I KNOW ALL THE WORDS','NATIONAL DAY. NATIONAL SIXES.'];
function hexL(h){var n=parseInt(String(h).slice(1),16);return((n>>16&255)*0.299+(n>>8&255)*0.587+(n&255)*0.114)/255;}
function themeOf(s){
if(!s||typeof s!=='object'|| !s.id)return null;
var id=s.id,host=s.host||null,th=s.theme||(s.pink?'pink':null),short=String(s.short||s.name||'').toUpperCase();
var o={id:id,kind:'season',name:String(s.name||'').toUpperCase(),short:short,host:host,flag:null,tone:s.tone||'lime',
accent:'#C8F03C',deep:'#6E8A1E',ink:THEME_INK,shirts:null,share:0,stand:null,decks:null,hats:null,members:null,
boards:[],banners:null,looks:null,full:false,screen:null,old:false};
if(th==='pink'){
o.kind='pink';o.accent='#FF7EB6';o.deep='#D9548F';
o.shirts=PINKS;o.share=0.42;o.stand={cols:['#FF7EB6','#F06FA6'],k:1};o.decks={cols:['#FF7EB6','#F06FA6','#FFB3D1'],k:0.75,fans:0.5};
o.hats={col:'#FF7EB6',share:0.16,trim:false};
o.boards=[{text:short,bg:'#FF7EB6',fg:THEME_INK,ac:'#FFFFFF'},{text:'THINK PINK',bg:'#14264A',fg:'#FF7EB6',ac:'#FF7EB6'},
{text:'IN THE PINK',bg:'#F06FA6',fg:'#FFFFFF',ac:'#14264A'},{text:'GET CHECKED',bg:'#FFD3E6',fg:'#B0306A',ac:'#FF7EB6'}];
o.banners=id==='pinkodi'?['PINK SHIRTS. LOUD VOICES.','PINK SINCE 6AM','MUM KNITTED THIS PINK']
:['PINK IS OUR COLOUR','PINK SINCE 6AM','MUM KNITTED THIS PINK'];
o.looks=[['#FF7EB6',THEME_INK],['#FFFFFF','#D9548F'],['#14264A','#FF9CC8']];
o.full=id!=='pinkday';
}else if(th==='red'){
o.kind='red';o.accent='#FF6B74';o.deep='#B81E2A';
o.shirts=REDS;o.share=0.4;o.stand={cols:['#E8323C','#C62828'],k:1};o.decks={cols:['#E8323C','#C62828','#FF6B74'],k:0.75,fans:0.5};
o.hats={col:'#D23446',share:0.14,trim:false};
o.boards=[{text:'RED DAY',bg:'#E8323C',fg:'#FFFFFF',ac:'#14264A'},{text:'SEE RED',bg:'#14264A',fg:'#FF6B74',ac:'#FF6B74'},
{text:'RED FOR A REASON',bg:'#B81E2A',fg:'#F4ECD8',ac:'#FFFFFF'},{text:'GET CHECKED',bg:'#F4ECD8',fg:'#B81E2A',ac:'#E8323C'}];
o.banners=['RED ALL OVER','RED SINCE BREAKFAST','GRAN WORE RED. WE ALL DID.'];
o.looks=[['#E8323C','#FFFFFF'],['#FFFFFF','#B81E2A'],['#14264A','#FF6B74']];
o.full=true;
}else if(id==='boxing'){
o.kind='festive';o.accent='#FFC857';o.deep='#B8860B';
o.shirts=['#D7263D','#1F7A3A','#F4F1EA','#D7263D'];o.share=0.16;o.decks={cols:['#D7263D','#1F7A3A','#F4F1EA'],k:0.35};
o.hats={col:'#D7263D',share:0.24,trim:true};
o.boards=[{text:'BOXING DAY TEST',bg:'#D7263D',fg:'#FFFFFF',ac:'#FFC857'},{text:"SEASON'S GREETINGS",bg:'#1F7A3A',fg:'#FFFFFF',ac:'#FFC857'},
{text:'HAPPY HOLIDAYS',bg:'#F4F1EA',fg:'#D7263D',ac:'#1F7A3A'},{text:'LEFTOVERS AT LUNCH',bg:'#14264A',fg:'#FFC857',ac:'#D7263D'}];
o.banners=['SANTA BROUGHT TICKETS','TURKEY SANDWICH NO. 4','BEST PRESENT: A HUNDRED'];
o.looks=[['#D7263D','#FFFFFF'],['#F4F1EA','#1F7A3A'],['#1F7A3A','#FFFFFF']];
o.full=true;
}else if(id==='nytest'){
o.kind='summer';o.accent='#FFC857';o.deep='#B8860B';
o.shirts=['#FFD84D','#38B6FF','#FF8A3D','#F4F1EA'];o.share=0.18;o.decks={cols:['#FFD84D','#38B6FF','#FF8A3D'],k:0.3};
o.hats={col:'#EFE2B8',share:0.3,trim:false};
o.boards=[{text:'HAPPY NEW YEAR',bg:'#14264A',fg:'#FFC857',ac:'#FFFFFF'},{text:'THE NEW YEAR TEST',bg:'#FFC857',fg:THEME_INK,ac:'#14264A'},
{text:'SUN CREAM: ON',bg:'#38B6FF',fg:'#FFFFFF',ac:'#FFD84D'},{text:'FIRST TEST OF THE YEAR',bg:'#F4F1EA',fg:'#14264A',ac:'#FFC857'}];
o.banners=['NEW YEAR. SAME OPENERS.','RESOLUTION: CATCH IT','HAT ON. SUN CREAM ON.'];
o.looks=[['#FFC857',THEME_INK],['#F4F1EA','#14264A'],['#38B6FF','#FFFFFF']];
o.full=true;
}else if(id==='natday'){
var cols=FEST_COLS[short]||(host&&NAT_COLS[host])||['#C8F03C','#14264A'];
var lead=cols[0],second=cols[1]||cols[0],bright=cols.filter(function(c){return hexL(c)>0.18&&hexL(c)<0.92;});
o.kind='national';o.flag=host;o.accent=bright[0]||'#FFC857';o.deep=cols.filter(function(c){return hexL(c)<0.45;})[0]||'#14264A';
o.shirts=cols.slice();o.share=0.5;o.stand={cols:cols.slice(0,3),k:0.9};o.decks={cols:cols.slice(),k:0.7,home:true};
o.hats={col:cols[cols.length>2?2:1]||lead,share:0.12,trim:false};
var dn=short.replace(/^THE /,'').replace(/ MATCH$/,'');
o.boards=[{text:dn,bg:lead,fg:hexL(lead)>0.6?THEME_INK:'#FFFFFF',ac:second},{text:'HAPPY '+dn,bg:second,fg:hexL(second)>0.6?THEME_INK:'#FFFFFF',ac:lead},
{text:'FLAGS OUT',bg:'#14264A',fg:o.accent,ac:lead}];
o.banners=['HAPPY '+dn+'!',NAT_LINES[0],NAT_LINES[1]];
o.looks=[[lead,hexL(lead)>0.6?THEME_INK:'#FFFFFF'],[second,hexL(second)>0.6?THEME_INK:'#FFFFFF'],['#F4F1EA',o.deep]];
o.full=true;
}else if(id==='histtest'){
o.kind='historic';o.accent='#E8C872';o.deep='#1F4D35';
o.members={cols:['#1B2A4A','#6E1A2C','#1F4D35','#2B2B2B','#1B2A4A'],share:0.85};
o.decks=null;o.hats={col:'#E9DFC4',share:0.14,trim:false};
o.boards=[{text:'THE OLD GROUND',bg:'#1F4D35',fg:'#F0E4C6',ac:'#C9A227'},{text:"MEMBERS' ENCLOSURE",bg:'#F0E4C6',fg:'#1F4D35',ac:'#6E1A2C'},
{text:'TEA AT FOUR',bg:'#6E1A2C',fg:'#F0E4C6',ac:'#C9A227'},{text:'NO WALKING BEHIND THE BOWLER',bg:'#1F4D35',fg:'#F0E4C6',ac:'#C9A227'}];
o.banners=['I CAME FOR THE BELL','JACKET AND TIE (REQUIRED)','EST. A VERY LONG TIME AGO'];
o.looks=[['#F0E4C6','#1F4D35'],['#F0E4C6','#6E1A2C'],['#1F4D35','#F0E4C6']];
o.full=true;o.old=true;
}else if(id==='tplopen'){
o.kind='night';o.accent='#C8F03C';o.deep='#14264A';
o.shirts=['#C8F03C','#FF4FA3','#38B6FF','#FFD84D'];o.share=0.2;o.decks={cols:['#C8F03C','#FF4FA3','#38B6FF'],k:0.3};
o.boards=[{text:'PREMIER T20 LEAGUE',bg:'#14264A',fg:'#C8F03C',ac:'#FF4FA3'},{text:'OPENING NIGHT',bg:'#C8F03C',fg:THEME_INK,ac:'#14264A'},
{text:'THE TPL IS BACK',bg:'#FF4FA3',fg:'#FFFFFF',ac:'#C8F03C'}];
o.banners=['OPENING NIGHT!','THE TPL IS BACK','PUT US ON THE BIG SCREEN'];
o.looks=[['#C8F03C',THEME_INK],['#14264A','#FF4FA3'],['#FF4FA3','#FFFFFF']];
o.full=true;
}else if(id==='lgopen'&&LG_OPEN[s.lg]){

var lo=LG_OPEN[s.lg],lc=lo.cols,ln=lgName(s.lg).toUpperCase(),inkOn=function(c){return hexL(c)>0.6?THEME_INK:'#FFFFFF';};
o.kind='season';o.lg=s.lg;o.accent=lc[0];o.deep=lc[1];
o.shirts=[lc[0],lc[2],lc[3],'#F4F1EA'];o.share=0.22;o.decks={cols:[lc[0],lc[2],lc[3]],k:0.32};
o.boards=[{text:ln,bg:lc[1],fg:lc[0],ac:lc[2]},{text:'THE OPENER',bg:lc[0],fg:inkOn(lc[0]),ac:lc[1]},
{text:lo.banners[0],bg:lc[2],fg:inkOn(lc[2]),ac:lc[0]}];
o.banners=lo.banners.slice();
o.looks=[[lc[0],inkOn(lc[0])],[lc[1],lc[0]],[lc[2],inkOn(lc[2])]];
o.full=true;
o.tick=lo.tick;
}else if(id==='opening'){
o.kind='season';
o.boards=[{text:'THE SEASON OPENER',bg:'#C8F03C',fg:THEME_INK,ac:'#14264A'},{text:'FRESH WHITES',bg:'#14264A',fg:'#C8F03C',ac:'#FFFFFF'}];
o.banners=['SEASON STARTS HERE','NOBODY HAS DROPPED ONE YET','FRESH WHITES. FRESH HOPE.'];
o.looks=[['#C8F03C',THEME_INK],['#F4F1EA','#14264A'],['#14264A','#C8F03C']];
}else return null;
o.screen='WELCOME TO\n'+(o.lg?lgName(o.lg).toUpperCase():o.kind==='national'?short.replace(/ MATCH$/,''):o.name);


var dayName=short.toLowerCase().replace(/(^|[ '])([a-z])/g,function(m,a,b){return a+b.toUpperCase();}).replace("'S ","'s ");
o.tick=o.tick||TICKS[id]||(dayName+'. Flags in the stands and a lot to live up to.');
return o;
}
var TICKS={
pinktest:'The Pink Test. Pink stumps, pink caps and a sea of pink in the stands.',
pinkodi:'The Pink ODI. Pink shirts, pink stumps, and the stands have joined in.',
pinkday:'Pink Day. Pink stumps, pink caps, the whole crowd in on it.',
redday:'Red Day. Red caps in the field, red in the stands, red everywhere.',
boxing:'Boxing Day. A full house and a great deal of leftover turkey.',
nytest:'The New Year Test. Holiday crowd, sun hats on, resolutions wobbling.',
histtest:'The old ground. The bell rings and the members rise in their blazers.',
tplopen:'Opening night of the Premier T20 League. Lights on, house full.',
opening:'Opening day. Fresh whites, a fresh pitch, nobody has dropped one yet.'
};

function next(list,nowWeek){
var best=null;
(list||[]).forEach(function(x){
if(!x|| !x.special||x.week<(nowWeek|0))return;
if(!best||x.week<best.week)best=x;
});
return best;
}

TC.ProCal={
WEEKS:WEEKS,SEASON_WEEKS:SEASON_WEEKS,START:START,MONTHS:MONTHS,NATIONAL_DAYS:NATIONAL_DAYS,RULES:RULES,SPECIALS:SP,
weekRange:weekRange,fixtureWeek:fixtureWeek,dateOf:dateOf,rangeLabel:rangeLabel,monthLine:monthLine,
specialAt:specialAt,next:next,doyOf:doyOf,sample:sample,themeOf:themeOf
};
})(typeof window!=='undefined'?window:globalThis);
