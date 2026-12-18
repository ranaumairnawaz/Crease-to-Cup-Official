










































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
var VERSION=1;
function PD(){return TC.ProData||null;}
function Pro(){return TC.Pro||null;}


var TUNE={


fee:{school:{},club:{T10:150},domestic:{T20:1500,TEST:3000,ODI:2000},franchise:{T20:5000},
A:{T20:2500,ODI:3500,TEST:5000},
international:{T20:12000,ODI:16000,TEST:25000},
u19:{ODI:500,TEST:800}},
event:1.5,
win:0.5,
potm:{club:300,u19:500,domestic:2500,A:4000,franchise:10000,international:25000},

prize:{spl:2000,nt20:25000,fc:30000,tpl:200000,t20wc:500000,odiwc:750000,champions:350000,tcfinal:600000},
runnerUp:0.35,
series:{t20i:25000,odi:40000,test:60000,atour:8000},
award:{club:500,domestic:7500,franchise:40000,international:75000,national:100000,emerging:20000},


deal:{
tier:[0,16,50,80],top:100,
fee:[null,[5000,15000],[40000,180000],[250000,900000]],
bonus:[0,1000,6000,25000],grade:[null,'g2','g1','players'],len:[null,[1,2],[2,3],[2,3]],
renew:1.15,dropPay:0.5,offers:2,keep:4
},
reserveSeasons:1,




pay:{from:90000,base:60000,k:0.42,min:40000},



income:3.5
};
(function scaleIncome(){
var m=TUNE.income;
function sc(o){Object.keys(o).forEach(function(k){if(typeof o[k]==='number')o[k]=Math.round(o[k]*m/25)*25;else if(o[k]&&typeof o[k]==='object')sc(o[k]);});}
sc(TUNE.fee);sc(TUNE.potm);sc(TUNE.prize);sc(TUNE.series);sc(TUNE.award);sc(TUNE.deal.fee);
TUNE.deal.bonus=TUNE.deal.bonus.map(function(v){return Math.round(v*m/500)*500;});
TUNE.pay.base=Math.round(TUNE.pay.base*m);TUNE.pay.k=TUNE.pay.k*m;TUNE.pay.min=Math.round(TUNE.pay.min*m);
})();







var FACILITIES=[
{id:'gym',name:'HOME GYM',icon:'gym',tiers:[
{n:1,name:'HOME GYM',price:1000000,xp:0.05,text:'+5% XP from every match',
line:'The garage, converted.'},
{n:2,name:'THE ANNEXE',price:2500000,xp:0.06,text:'+6% XP from every match',
line:''},
{n:3,name:'THE PERFORMANCE CENTRE',price:6000000,xp:0.07,text:'+7% XP from every match',
line:''}]},
{id:'nets',name:'THE NETS',icon:'nets',tiers:[
{n:1,name:'BACK-GARDEN NET',price:25000,drill:0.25,text:'Nets drills bank +25% skill XP',
line:'The neighbours have been told. They weren\'t asked.'},
{n:2,name:'BOWLING MACHINE',price:250000,drill:0.5,text:'Nets drills bank +50% skill XP',
line:'Bowls at ninety miles an hour for as long as you like.'}]},
{id:'physio',name:'PHYSIO ROOM',icon:'physio',tiers:[
{n:1,name:'PHYSIO ROOM',price:150000,risk:0.9,recovery:0.75,text:'Injuries heal 25% faster · 10% less injury risk',
line:'A massage table and a fridge full of ice.'},
{n:2,name:'THE CRYO CHAMBER',price:1500000,risk:0.8,recovery:0.6,text:'Injuries heal 40% faster · 20% less injury risk',
line:''}]},
{id:'analyst',name:'ANALYST\u2019S OFFICE',icon:'analyst',tiers:[
{n:1,name:'ANALYST\u2019S OFFICE',price:400000,edge:0.97,sim:0.3,note:'one',
text:'A scouting note on Match Day · their batters\u2019 weak zones known from ball one · 3% fewer edges',
line:''},
{n:2,name:'THE VIDEO ROOM',price:2000000,edge:0.94,sim:0.6,note:'all',
text:'Every bowler scouted on Match Day · their batters\u2019 weak zones known from ball one · 6% fewer edges',
line:''}]}
];
var STAFF=[
{id:'batcoach',name:'BATTING COACH',icon:'bat',grades:[
{n:1,who:'Clive, ex-county',wage:60000,bat:0.03,text:'+3% XP from your batting',
line:'Made four thousand first-class runs.'},
{n:2,who:'A former Test great',wage:350000,bat:0.05,text:'+5% XP from your batting',
line:'Averaged fifty-two in Tests.'}]},
{id:'bowlcoach',name:'BOWLING COACH',icon:'ball',grades:[
{n:1,who:'Big Trev',wage:60000,bowl:0.03,text:'+3% XP from your bowling',
line:'Bowled fast in the eighties.'},
{n:2,who:'A swing guru',wage:350000,bowl:0.05,text:'+5% XP from your bowling',
line:''}]},
{id:'fitcoach',name:'FITNESS COACH',icon:'fit',grades:[
{n:1,who:'Dawn, strength and conditioning',wage:80000,risk:0.85,age:0.8,text:'15% less injury risk · ageing from 33 is 20% slower',
line:'Her warm-up is your whole workout.'},
{n:2,who:'A sports scientist with a lanyard',wage:300000,risk:0.7,recovery:0.9,age:0.55,
text:'30% less injury risk · heal 10% faster · ageing from 33 is 45% slower',
line:''}]},
{id:'agent',name:'AGENT',icon:'contract',grades:[
{n:1,who:'Barry from the car wash',cut:0.08,contract:1.12,sponsor:1.2,wage:0,
text:'+12% on contract offers · +20% on bat deals · takes 8% of both',
line:''},
{n:2,who:'A super-agent',cut:0.12,contract:1.25,sponsor:1.4,extra:1,wage:0,need:'cap',
text:'+25% on contract offers · +40% on bat deals · one more brand calls · takes 12% of both',
line:''}]}
];


var BATS=[
{id:'club',grade:0,name:'CLUB BAT',wood:'Kashmir willow',price:0,sweet:0,power:0,sim:0,blade:'#D4B07C',grip:'#1C1C20',sheen:0,
line:'Kashmir willow. Heavier and harder than English willow.'},
{id:'g3',grade:1,name:'GRADE 3 WILLOW',wood:'English willow',price:3000,sweet:0.01,power:0,sim:0.2,blade:'#E0C08A',grip:'#1E3563',sheen:0.15,
line:'English willow with wide grains, a few knots and some red wood.'},
{id:'g2',grade:2,name:'GRADE 2 WILLOW',wood:'English willow',price:15000,sweet:0.015,power:0.003,sim:0.4,blade:'#E6C892',grip:'#7A1F2B',sheen:0.3,
line:'English willow with six to eight grains and a few marks on the face.'},
{id:'g1',grade:3,name:'GRADE 1 WILLOW',wood:'English willow',price:60000,sweet:0.02,power:0.005,sim:0.6,blade:'#EBCF9C',grip:'#2E6B3A',sheen:0.5,
line:'Grade 1 English willow. Straight grains and a clean face.'},
{id:'players',grade:4,name:'PLAYERS\u2019 GRADE',wood:'English willow',price:250000,sweet:0.025,power:0.008,sim:0.8,blade:'#F0D6A6',grip:'#0E7A8C',sheen:0.75,
line:'Ten or more straight grains and no marks. The grade the pros use.'},
{id:'elite',grade:5,name:'THE ONE IN TEN THOUSAND',wood:'English willow',price:900000,sweet:0.03,power:0.01,sim:1,blade:'#F5DDB0',grip:'#B8932E',sheen:1,
line:'A hand-picked cleft with tight, straight grains. One in ten thousand makes the cut.'}
];


(function scaleGear(){
var m=TUNE.income;
FACILITIES.forEach(function(F){F.tiers.forEach(function(t){t.price=Math.round(t.price*m/500)*500;});});
STAFF.forEach(function(S){S.grades.forEach(function(g){if(g.wage)g.wage=Math.round(g.wage*m/500)*500;});});
BATS.forEach(function(B){if(B.price)B.price=Math.round(B.price*m/500)*500;});
})();

var BRANDS=[
{id:'shed',name:'Gran\u2019s Shed Willow',sticker:'GRAN\u2019S SHED',tier:1,bg:'#F4ECD8',fg:'#2E5E3A',grip:'#2E5E3A',
line:'Hand-made in a garden shed.'},
{id:'linseed',name:'Linseed & Sons',sticker:'LINSEED & SONS',tier:1,bg:'#E8B04A',fg:'#2A1C12',grip:'#5A3A22',
line:''},
{id:'dozing',name:'Dozing Green Bats',sticker:'DOZING GREEN',tier:1,bg:'#2E5E3A',fg:'#F4ECD8',grip:'#2E5E3A',
line:'A village bat maker. Closed Wednesday afternoons.'},
{id:'backyard',name:'Backyard Blade Co.',sticker:'BACKYARD BLADE',tier:1,bg:'#C8F03C',fg:'#14264A',grip:'#14264A',
line:''},
{id:'cornershop',name:'Corner Shop Bats',sticker:'CORNER SHOP',tier:1,bg:'#F4ECD8',fg:'#B81E2A',grip:'#B81E2A',
line:''},
{id:'tuckshop',name:'Tuck Shop Willow',sticker:'TUCK SHOP',tier:1,bg:'#FF4FA3',fg:'#14264A',grip:'#14264A',
line:''},
{id:'thwack',name:'Thwackford',sticker:'THWACKFORD',tier:2,bg:'#B81E2A',fg:'#F4ECD8',grip:'#B81E2A',
line:''},
{id:'cleft',name:'Cleft & Grain',sticker:'CLEFT & GRAIN',tier:2,bg:'#1E3563',fg:'#F2C230',grip:'#1E3563',
line:'They count the grains so you don\'t have to.'},
{id:'sweetspot',name:'Sweetspot',sticker:'SWEETSPOT',tier:2,bg:'#F4ECD8',fg:'#6A3F9E',grip:'#6A3F9E',
line:''},
{id:'middlestump',name:'Middle Stump Bats',sticker:'MIDDLE STUMP',tier:2,bg:'#14264A',fg:'#F4ECD8',grip:'#B81E2A',
line:''},
{id:'knockin',name:'Knock-In Labs',sticker:'KNOCK-IN LABS',tier:2,bg:'#F4ECD8',fg:'#1E3563',grip:'#3FD0E8',
line:'Every bat knocked in by hand.'},
{id:'sixfold',name:'Sixfold',sticker:'SIXFOLD',tier:2,bg:'#6A3F9E',fg:'#F2C230',grip:'#6A3F9E',
line:''},
{id:'megatonk',name:'MegaCap',sticker:'MEGACAP',tier:3,bg:'#0E1210',fg:'#C8F03C',grip:'#C8F03C',
line:'The loudest bat in cricket.'},
{id:'goliath',name:'Goliath Willow',sticker:'GOLIATH',tier:3,bg:'#F2C230',fg:'#0E1210',grip:'#0E1210',
line:'Thick edges and a big middle.'},
{id:'wardrobe',name:'The Wardrobe Co.',sticker:'THE WARDROBE',tier:3,bg:'#3FD0E8',fg:'#0E1210',grip:'#14264A',
line:''},
{id:'thunderwood',name:'Thunderwood',sticker:'THUNDERWOOD',tier:3,bg:'#14264A',fg:'#3FD0E8',grip:'#0E1210',
line:''},
{id:'ropefinder',name:'Rope Finder',sticker:'ROPE FINDER',tier:3,bg:'#B81E2A',fg:'#C8F03C',grip:'#0E1210',
line:''},
{id:'kingpin',name:'Kingpin Willow',sticker:'KINGPIN',tier:3,bg:'#0E1210',fg:'#F2C230',grip:'#F2C230',
line:''}
];

var LIFESTYLE=[
{id:'beeper',group:'watch',name:'A WATCH THAT BEEPS',price:40,flex:0,item:'a digital watch that beeps on the hour',
line:''},
{id:'hatch',group:'car',name:'A SENSIBLE HATCHBACK',price:14000,flex:0.2,item:'a sensible hatchback',
line:'Five doors and room for the kit bag.'},
{id:'diver',group:'watch',name:'A DIVER\u2019S WATCH',price:9000,flex:0.2,item:'a diver\u2019s watch',
line:''},
{id:'mpv',group:'car',name:'A SEVEN-SEATER',price:32000,flex:0.3,item:'a seven-seater car',
line:''},
{id:'flat',group:'home',name:'A FLAT ABOVE THE BAKERY',price:140000,flex:0.5,item:'a flat above a bakery',
line:'Everything smells of fresh bread.'},
{id:'moonwatch',group:'watch',name:'A WATCH WITH A MOON ON IT',price:75000,flex:0.6,item:'a watch with a moon on it',
line:''},
{id:'saloon',group:'car',name:'A LUXURY SEDAN',price:95000,flex:0.6,item:'a luxury sedan that parks itself',
line:''},
{id:'horse',group:'odd',name:'A RACEHORSE CALLED MIDDLE STUMP',price:250000,upkeep:40000,flex:1,item:'a racehorse called Middle Stump',
line:'Hasn\'t won a race yet.'},
{id:'semi',group:'home',name:'A HOUSE WITH A LAWN',price:480000,flex:0.7,item:'a house with a striped lawn',
line:''},
{id:'supercar',group:'car',name:'A SUPERCAR',price:420000,flex:1.5,item:'a supercar',
line:'It\'s never been out of third gear. The ground\'s four minutes away.'},
{id:'pies',group:'odd',name:'A STAKE IN PAT\u2019S PIES, GATE C',price:600000,flex:1,item:'a 51% stake in Pat\u2019s Pies at Gate C',
line:'You own most of a pie stall. Pat still makes you pay.'},
{id:'gadget',group:'watch',name:'A WATCH NOBODY CAN AFFORD TO LOOK AT',price:550000,flex:1.2,item:'a watch that costs more than a house',
line:''},
{id:'villa',group:'home',name:'A VILLA WITH A POOL',price:2200000,flex:1.5,item:'a villa with a bat-shaped pool',
line:''},
{id:'stand',group:'odd',name:'A STAND NAMED AFTER YOU',price:3500000,flex:2,item:'a stand named after {own.himself} at {club}',
line:'It seats forty.'},
{id:'mansion',group:'home',name:'A MANSION WITH ITS OWN GROUND',price:9000000,upkeep:150000,flex:2,item:'a mansion with its own cricket ground',
line:''},
{id:'yacht',group:'odd',name:'A YACHT',price:15000000,upkeep:400000,flex:2.5,item:'a yacht',
line:''},
{id:'jet',group:'odd',name:'A PRIVATE JET',price:32000000,upkeep:900000,flex:3,item:'a private jet with a bat rack',
line:''},
{id:'island',group:'odd',name:'A PRIVATE ISLAND',price:65000000,upkeep:1200000,flex:4,item:'a private island',
line:'There\'s a pitch on it, and it turns.'}
];
var HORSE_RACES=['the Selling Plate at Kempton-on-Sea','a maiden hurdle at Little Dribbling','the Bramble Handicap','the Mayor\u2019s Cup',
'a novice chase in the drizzle','the Two-Mile Teatime Stakes','the Midsummer Plodders\u2019 Plate','a race that was mostly fog'];
var HORSE_EXCUSES=['the ground was too soft','the ground was too hard','it stopped to look at a cow','it was facing the wrong way at the start',
'it waited for the others','it does not like left-hand bends','it does not like right-hand bends','it was thinking about something else'];


function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function int(v,lo,hi,d){if(typeof v!=='number'|| !isFinite(v))return d;v=Math.round(v);return v<lo?lo:v>hi?hi:v;}
function hash(s){return U&&U.hashString?U.hashString(String(s)):0;}
function rngFor(s){return U.makeRng(hash(s)||1);}
function round500(v){return Math.round(v/500)*500;}
function money(n){
var P=Pro();
if(P&&typeof P.money==='function'){try{return(n<0?'\u2212':'')+P.money(Math.abs(n));}catch(e){}}
n=Math.round(num(n,0));

var a=Math.abs(n),s=a>=999500?'T$'+(Math.round(a/1e5)/10)+'M':a>=1e4?'T$'+Math.round(a/1e3)+'k':'T$'+String(a).replace(/\B(?=(\d{3})+(?!\d))/g,',');
return(n<0?'\u2212':'')+s;
}

function full(n){n=Math.round(num(n,0));return(n<0?'\u2212':'')+'T$'+String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function byId(list,id){for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];return null;}
function facility(id){return byId(FACILITIES,id);}
function staffDef(id){return byId(STAFF,id);}
function batDef(id){return byId(BATS,id)||BATS[0];}
function brand(id){return byId(BRANDS,id);}
function lifeDef(id){return byId(LIFESTYLE,id);}
function season(p){return int(p&&p.season,1,100,1);}
function matchNo(p){return p&&p.stats?int(p.stats.matches,0,1e7,0):0;}
function news(p,kind,text,tag){
var P=Pro();
if(P&&typeof P.addNews==='function'){try{P.addNews(p,kind,text,tag||'money');}catch(e){}}
}
function feed(p,ev){
var F=TC.ProFeed;
if(!F||typeof F.onEvent!=='function')return null;
try{return F.onEvent(p,ev);}catch(e){return null;}
}
function clubName(p){
var P=Pro(),ref=p&&(p.startClub||(p.contracts&&p.contracts.club&&p.contracts.club.team));
try{var t=P&&ref?P.teamInfo(ref,p):null;return t&&t.name?t.name:ownW('{own.his} old club',p);}catch(e){return ownW('{own.his} old club',p);}
}
function itemText(p,L){return ownW(String(L.item||L.name).replace('{club}',clubName(p)),p);}

function ownW(s,p){return TC.Pron&&typeof s==='string'?TC.Pron.fill(s,null,{own:p||null}):s;}


function newLedger(s){return{s:s,inn:{},out:{},n:0,missed:0};}
function fresh(p){
var earned=Math.max(0,Math.round(num(p.earnings,0)));

return{v:VERSION,inc:TUNE.income,bal:earned,start:season(p),carried:earned,seenEarn:earned,fac:{},bats:{},staff:{},life:{},deal:null,offers:[],
sigs:[],paid:{},am:Array.isArray(p.awards)?p.awards.length:0,led:newLedger(season(p)),hist:[],log:[],horse:null,seen:{}};
}

function sync(p,E){
var e=Math.max(0,Math.round(num(p.earnings,0))),gap=e-num(E.seenEarn,e);
if(gap>0){
var L=ledger(p,E);
L.inn.salary=(L.inn.salary||0)+gap;
E.bal+=gap;
}
E.seenEarn=e;
return gap>0?gap:0;
}
function cleanDeal(d){
if(!isObj(d)|| !brand(d.brand))return null;
var out={id:String(d.id||'d1'),brand:d.brand,tier:int(d.tier,1,3,brand(d.brand).tier),fee:Math.max(0,Math.round(num(d.fee,0))),
from:int(d.from,1,100,1),until:int(d.until,1,100,1),grade:byId(BATS,d.grade)?d.grade:'g2',
bonus:Math.max(0,Math.round(num(d.bonus,0))),cut:clamp(num(d.cut,0),0,0.3),share:clamp(num(d.share,1),0,1),
conds:Array.isArray(d.conds)?d.conds.filter(function(c){return isObj(c)&&typeof c.k==='string';}).slice(0,3):[],
renew: !!d.renew,exp:int(d.exp,1,101,1),poach: !!d.poach};
if(out.until<out.from)out.until=out.from;
return out;
}

function ensure(p){
if(!p||typeof p!=='object')return null;
var E=p.economy;
if(isObj(E)&&E.v===VERSION&&E.__ok)return E;
if(!isObj(E)||E.v!==VERSION){
E=p.economy=fresh(p);
try{Object.defineProperty(E,'__ok',{value:true,enumerable:false,configurable:true});}catch(e){}
welcome(p,E);
return E;
}

E.bal=Math.max(0,Math.round(num(E.bal,0)));
E.start=int(E.start,1,100,season(p));
E.carried=Math.max(0,Math.round(num(E.carried,0)));
E.seenEarn=Math.max(0,Math.round(num(E.seenEarn,num(p.earnings,0))));
var fac=isObj(E.fac)?E.fac:{};
E.fac={};
FACILITIES.forEach(function(f){var n=int(fac[f.id],0,f.tiers.length,0);if(n)E.fac[f.id]=n;});
var bats=isObj(E.bats)?E.bats:{};
E.bats={};
BATS.forEach(function(b){if(b.price&&bats[b.id])E.bats[b.id]=int(bats[b.id],1,100,1);});
var st=isObj(E.staff)?E.staff:{};
E.staff={};
STAFF.forEach(function(s){
var x=st[s.id];
if(!isObj(x))return;
var g=int(x.g,1,s.grades.length,0);
if(g)E.staff[s.id]={g:g,since:int(x.since,1,100,season(p)),paid:int(x.paid,0,101,season(p))};
});
var life=isObj(E.life)?E.life:{};
E.life={};
LIFESTYLE.forEach(function(l){if(life[l.id])E.life[l.id]=int(life[l.id],1,100,1);});
E.deal=cleanDeal(E.deal);
E.offers=Array.isArray(E.offers)?E.offers.map(cleanDeal).filter(Boolean).slice(0,6):[];
E.sigs=Array.isArray(E.sigs)?E.sigs.filter(function(s){return typeof s==='string';}).slice(-16):[];
E.paid=isObj(E.paid)?E.paid:{};
E.am=int(E.am,0,1e6,Array.isArray(p.awards)?p.awards.length:0);
if(!isObj(E.led)||typeof E.led.s!=='number'|| !isObj(E.led.inn)|| !isObj(E.led.out))E.led=newLedger(season(p));
E.led.n=int(E.led.n,0,1e4,0);E.led.missed=int(E.led.missed,0,1e4,0);
E.hist=Array.isArray(E.hist)?E.hist.filter(isObj).slice(-26):[];
E.log=Array.isArray(E.log)?E.log.filter(isObj).slice(0,20):[];
E.horse=isObj(E.horse)?{name:'Middle Stump',runs:int(E.horse.runs,0,1e4,0),best:int(E.horse.best,2,99,9),last:typeof E.horse.last==='string'?E.horse.last:''}:null;
E.seen=isObj(E.seen)?E.seen:{};
migrateIncome(p,E);
try{Object.defineProperty(E,'__ok',{value:true,enumerable:false,configurable:true});}catch(e){}
return E;
}



function migrateIncome(p,E){
if(num(E.inc,0)>0)return false;
var m=TUNE.income;
E.inc=m;
if(p.retired|| !(m>1))return false;
function up(v){return Math.round(num(v,0)*m);}
function upC(c){if(isObj(c)&&num(c.salary,0)>0)c.salary=up(c.salary);}
E.bal=up(E.bal);E.carried=up(E.carried);E.seenEarn=up(E.seenEarn);
p.earnings=up(p.earnings);
if(isObj(p.contracts))Object.keys(p.contracts).forEach(function(k){upC(p.contracts[k]);});
if(Array.isArray(p.offers))p.offers.forEach(upC);
if(E.deal){E.deal.fee=up(E.deal.fee);E.deal.bonus=up(E.deal.bonus);}
E.offers.forEach(function(o){o.fee=up(o.fee);o.bonus=up(o.bonus);});
E.sigs=E.sigs.map(function(s){
var a=s.split('#'),b=String(a[0]).split('|');
if(b.length===3){b[2]=String(up(+b[2]));return b.join('|')+'#'+a.slice(1).join('#');}
return s;
});
return true;
}

function welcome(p,E){
if(!p.cur||p.retired)return;
var pr=profile(p);
if(pr.tier>=1)E.offers=makeOffers(p,E,pr,season(p),'welcome');
}
function ledger(p,E){


if(!E.led||E.led.s<season(p)){
if(E.led&&E.led.s<season(p))E.hist.push(compactOf(summaryOf(E.led,E.bal,null),null));
E.led=newLedger(season(p));
}
return E.led;
}
function credit(p,E,k,amount){
amount=Math.round(num(amount,0));
if(!amount)return 0;
var L=ledger(p,E);
L.inn[k]=(L.inn[k]||0)+amount;
E.bal+=amount;
p.earnings=Math.max(0,num(p.earnings,0))+amount;
E.seenEarn=num(E.seenEarn,0)+amount;
return amount;
}
function debit(p,E,k,amount){
amount=Math.round(num(amount,0));
if(!amount)return 0;
var L=ledger(p,E);
L.out[k]=(L.out[k]||0)+amount;
E.bal=Math.max(0,E.bal-amount);
return amount;
}


function award(p,amount,text){
var E=ensure(p);
amount=Math.round(num(amount,0));
if(!E|| !amount||p.retired)return 0;
if(amount>0){credit(p,E,'extras',amount);logIt(p,E,'extras',text||'Odd jobs',amount);return amount;}
var a=Math.min(-amount,Math.max(0,E.bal));
if(a<=0)return 0;
debit(p,E,'gifts',a);
logIt(p,E,'gifts',text||'A donation',-a);
return-a;
}
function logIt(p,E,k,text,amount){
E.log.unshift({s:season(p),m:matchNo(p),k:k,t:String(text).slice(0,80),a:Math.round(num(amount,0))});
if(E.log.length>20)E.log.length=20;
}


function tierOf(p,id){var E=p&&isObj(p.economy)?p.economy:null;return E&&isObj(E.fac)?int(E.fac[id],0,9,0):0;}
function facTier(p,id){var f=facility(id),n=tierOf(p,id);return f&&n?f.tiers[Math.min(n,f.tiers.length)-1]:null;}
function staffNow(p,id){
var E=p&&isObj(p.economy)?p.economy:null,x=E&&isObj(E.staff)?E.staff[id]:null,s=staffDef(id);
return x&&s&&x.g?s.grades[Math.min(x.g,s.grades.length)-1]:null;
}
function bestOwnedBat(p){
var E=p&&isObj(p.economy)?p.economy:null,best=BATS[0];
if(E&&isObj(E.bats))BATS.forEach(function(b){if(E.bats[b.id]&&b.grade>best.grade)best=b;});
return best;
}

function bat(p){
var own=bestOwnedBat(p),E=p&&isObj(p.economy)?p.economy:null,d=E?E.deal:null,b=own,br=null;
if(d&&brand(d.brand)){
br=brand(d.brand);
var sup=batDef(d.grade);
if(sup.grade>own.grade)b=sup;
}
return{id:b.id,grade:b.grade,name:b.name,wood:b.wood,sweet:b.sweet,power:b.power,sim:b.sim,blade:b.blade,sheen:b.sheen,
grip:br?br.grip:b.grip,brand:br?{id:br.id,name:br.name,sticker:br.sticker,bg:br.bg,fg:br.fg}:null,
supplied: !!(br&&b!==own),text:batText(b),line:b.line};
}
function batText(b){
if(!b.sweet&& !b.power)return'No effect';
var bits=[];
if(b.sweet)bits.push('Sweet spot +'+pct(b.sweet));
if(b.power)bits.push('Power +'+pct(b.power));
return bits.join(' · ');
}
function pct(v){var x=Math.round(v*1000)/10;return(x===Math.round(x)?String(x):x.toFixed(1))+'%';}

function batLook(p){
if(!p|| !isObj(p.economy))return null;
var b=bat(p);
if(!b.brand&&b.id==='club')return null;
return{blade:b.blade,grip:b.grip,sheen:b.sheen,
sticker:b.brand?{text:b.brand.sticker,bg:b.brand.bg,fg:b.brand.fg,brand:b.brand.id}:null};
}


function matchMods(p){
var out={bat:{},bowl:{},field:{},sim:{bat:0,bowl:0}};
if(!p|| !isObj(p.economy))return out;
try{
var b=bat(p),an=facTier(p,'analyst');
if(b.sweet)out.bat.timingScale=1+b.sweet;
if(b.power)out.bat.powerMul=1+b.power;
if(an&&an.edge&&an.edge!==1)out.bat.edgeMul=an.edge;
out.sim.bat=Math.round(((b.sim||0)+(an?an.sim||0:0))*100)/100;
}catch(e){}
return out;
}
var BAT_LINE= /^(Runs|Balls faced|Boundaries|Ground game|Hundred|Fifty)\b/,BOWL_LINE= /^(Wickets|Five-for|Three-for|Economy|Maidens)\b/;

function xpLines(p,lines,fx){
var out=[];
if(!p|| !isObj(p.economy)|| !Array.isArray(lines))return out;
var bat0=0,bowl0=0,tot=0;
lines.forEach(function(l){
var a=num(l&&l.amount,0),t=String(l&&l.label||'');
tot+=a;
if(BAT_LINE.test(t))bat0+=a;else if(BOWL_LINE.test(t))bowl0+=a;
});
var bc=staffNow(p,'batcoach'),wc=staffNow(p,'bowlcoach'),gym=facTier(p,'gym'),extra=0;
function add(label,v){v=Math.round(v);if(v>0){out.push({label:label,amount:v});extra+=v;}}
if(bc&&bat0>0)add('Batting coach +'+pct(bc.bat),bat0*bc.bat);
if(wc&&bowl0>0)add('Bowling coach +'+pct(wc.bowl),bowl0*wc.bowl);
if(gym&&tot+extra>0)add('Home gym +'+pct(gym.xp),(tot+extra)*gym.xp);
return out;
}
function xpMul(p){var g=facTier(p,'gym');return g?1+g.xp:1;}
function injuryRiskMul(p){
var ph=facTier(p,'physio'),fc=staffNow(p,'fitcoach'),m=1;
if(ph&&ph.risk)m*=ph.risk;
if(fc&&fc.risk)m*=fc.risk;
return clamp(m,0.5,1);
}
function recoveryMul(p){
var ph=facTier(p,'physio'),fc=staffNow(p,'fitcoach'),m=1;
if(ph&&ph.recovery)m*=ph.recovery;
if(fc&&fc.recovery)m*=fc.recovery;
return clamp(m,0.4,1);
}
function drillMul(p){var n=facTier(p,'nets');return n?1+n.drill:1;}
function ageMul(p){var fc=staffNow(p,'fitcoach');return fc&&fc.age?clamp(fc.age,0.25,1):1;}


function payFor(slot,salary){
var PY=TUNE.pay,v=num(salary,0);
if(!(v>0))return v;
if(slot==='franchise')return round500(Math.max(PY.min,PY.base+(v-PY.from)*PY.k));
return round500(v*TUNE.income);
}

function onOffer(p,o){
if(!p|| !o||typeof o!=='object'|| !p.stats|| !ensure(p))return o;
if(num(o.salary,0)>0)o.salary=payFor(o.slot,o.salary);
var ag=staffNow(p,'agent');
if(!ag|| !(num(o.salary,0)>0))return o;
o.salary=round500(o.salary*ag.contract);
o.agent=true;
var E=p.economy;
E.sigs.push(sigOf(o.team,o.season,o.salary)+'#'+ag.cut);
if(E.sigs.length>16)E.sigs.splice(0,E.sigs.length-16);
return o;
}
function sigOf(team,from,salary){return String(team)+'|'+int(from,0,101,0)+'|'+Math.round(num(salary,0));}

function cutOn(E,c){
if(!c)return 0;
var key=sigOf(c.team,c.from,c.salary)+'#';
for(var i=0;i<E.sigs.length;i++)if(E.sigs[i].indexOf(key)===0)return clamp(num(+E.sigs[i].slice(key.length),0.08),0,0.3);
return 0;
}


function bowlScore(r){r=r||{};return 0.35*num(r.accuracy,50)+0.25*num(r.pace,50)+0.25*num(r.movement,50)+0.15*num(r.variation,50);}
function batScore(r){r=r||{};return 0.3*num(r.timing,50)+0.2*num(r.power,50)+0.15*num(r.placement,50)+0.15*num(r.vsPace,50)+0.15*num(r.vsSpin,50)+0.05*num(r.temperament,50);}
var STYLE_WORD={fast:'fast',medium:'medium pace',offspin:'off-spin',legspin:'leg-spin'};
function bowlerRead(pl){
var r=pl.ratings||{},st=pl.style||'medium',spin=st==='offspin'||st==='legspin',left=pl.arm==='L';
var kind=(left?'left-arm ':'')+(spin?(st==='offspin'?(left?'orthodox spin':'off-spin'):(left?'wrist spin':'leg-spin')):STYLE_WORD[st]||'pace');
var tell;
if(spin)tell=num(r.movement,50)>=72?'turns it a long way: play with the spin, not against it':num(r.variation,50)>=70?'the one that goes the other way is coming: watch the hand':'tight, flat and patient: be patient back';
else if(num(r.pace,50)>=78)tell='genuinely quick: the bouncer comes early; get forward late';
else if(num(r.movement,50)>=72)tell='moves it late off the seam: leave the wide ones';
else if(num(r.variation,50)>=70)tell='hides a slower ball: about one an over at the death';
else if(num(r.accuracy,50)>=74)tell='never misses a length: the runs come off the others';
else tell='gives you something to hit most overs: wait for it';
return{id:pl.id,name:pl.name,short:pl.short||pl.name,kind:kind,tell:tell};
}



function scouting(p,ev){
var an=facTier(p,'analyst');
if(!an|| !ev|| !ev.matchConfig)return null;

var mc=ev.matchConfig,opp=mc.teamB;
var players=opp&&Array.isArray(opp.players)?opp.players:[];
if(!players.length)return null;
var bowlers=players.filter(function(x){return x&&x.role&&x.role!=='batter';});
bowlers.sort(function(a,b){return bowlScore(b.ratings)-bowlScore(a.ratings);});
var picks=an.note==='all'?bowlers.slice(0,5):bowlers.slice(0,1);
var bats=players.slice().sort(function(a,b){return batScore(b.ratings)-batScore(a.ratings);});
var top=bats[0]||null,BM=TC.BowlMode,zones=[],topProf=null;
if(BM&&typeof BM.profile==='function'){
players.forEach(function(x){
try{var pf=BM.profile(x);if(pf&&pf.weak)zones.push({id:x.id,zone:pf.weak,label:pf.weakLabel||pf.weak});if(x===top)topProf=pf;}catch(e){}
});
}
return{
tier:an.n,team:opp.name||'',bowlers:picks.map(bowlerRead),
batter:top?{id:top.id,name:top.name,short:top.short||top.name,weak:topProf?topProf.weakLabel||topProf.weak:null,
strong:topProf?topProf.strongLabel||topProf.strong:null}:null,
zones:zones
};
}


function levelOf(p){
var P=Pro(),c=p&&p.contracts?p.contracts:{};
if(p&&p.stage==='school')return'school';
if(p&&p.intl&&p.intl.status==='squad')return'international';
var s=season(p);
function on(x){return x&&num(x.from,99)<=s&&(x.until===null||x.until===undefined||num(x.until,0)>=s);}
if(on(c.franchise))return'franchise';
if(on(c.domestic))return'domestic';
return'club';
}
function followers(p){return p&&isObj(p.feed)?Math.max(0,num(p.feed.followers,0)):0;}
function ovrOf(p){var P=Pro();try{return P&&typeof P.ovr==='function'?P.ovr(p):50;}catch(e){return 50;}}
function profile(p){
var lvl=levelOf(p),base={school:0,club:4,domestic:22,franchise:44,international:60}[lvl];
var o=ovrOf(p),f=followers(p),form=num(p&&p.form,50);
var caps=0;
if(p&&p.intl&&isObj(p.intl.caps))for(var k in p.intl.caps)if(p.intl.caps[k])caps+=num(p.intl.caps[k].matches,0);
var score=base+(o-60)*0.85+clamp(Math.log(Math.max(1,f))/Math.LN10-2,0,5)*3+(form-50)*0.12+Math.min(10,caps/10);
score=clamp(Math.round(score),0,100);
var T=TUNE.deal.tier,tier=score>=T[3]?3:score>=T[2]?2:score>=T[1]?1:0;
if(lvl==='club'||lvl==='school')tier=0;
if(tier===3&&lvl!=='international')tier=2;
return{score:score,tier:tier,level:lvl,next:tier<3?T[tier+1]:null};
}


function bats_(p){return p&&p.role!=='pace'&&p.role!=='spin';}
function bowls_(p){return p&&p.role!=='batter';}
var COND_TEXT={
avg:function(v){return'Bat average '+v+'+ this season';},
wpm:function(v){return v.toFixed(1)+' wickets a match this season';},
form:function(v){return'Finish the season in form ('+v+'+)';},
apps:function(v){return'Play '+v+' matches this season';},
level:function(){return'Keep a franchise deal or a national place';}
};
function makeConds(p,tier,rng){
var out=[],perfBat=bats_(p)&&(!bowls_(p)||rng()<0.5);
if(perfBat)out.push({k:'avg',v:[0,18,26,33][tier]});
else out.push({k:'wpm',v:[0,0.7,1,1.3][tier]});
var second=rng.weighted([['form',3],['apps',2],['level',tier>=2?2:0]]);
if(second==='form')out.push({k:'form',v:[0,38,42,46][tier]});
else if(second==='apps')out.push({k:'apps',v:[0,6,8,10][tier]});
else out.push({k:'level',v:1});
out.forEach(function(c){c.text=COND_TEXT[c.k](c.v);});
return out;
}
function makeOffer(p,E,pr,tier,rng,s,why,used,from){
var pool=BRANDS.filter(function(b){return b.tier===tier&& !used[b.id]&& !(E.deal&&E.deal.brand===b.id);});
if(!pool.length)return null;
var b=pool[Math.floor(rng()*pool.length)];
used[b.id]=1;
var T=TUNE.deal,F=T.fee[tier],lo=T.tier[tier],hi=tier<3?T.tier[tier+1]:T.top;
var frac=clamp((pr.score-lo)/Math.max(1,hi-lo),0,1),ag=staffNow(p,'agent');
var fee=(F[0]+(F[1]-F[0])*frac)*(0.9+0.25*rng())*(ag?ag.sponsor:1);
var len=T.len[tier],n=len[0]+Math.floor(rng()*(len[1]-len[0]+1));
var d={id:'b'+s+'-'+b.id+'-'+Math.floor(rng()*1e6),brand:b.id,tier:tier,fee:round500(Math.max(500,fee)),from:from,until:from+n-1,
grade:T.grade[tier],bonus:Math.round(T.bonus[tier]*(ag?ag.sponsor:1)/500)*500,cut:ag?ag.cut:0,conds:makeConds(p,tier,rng),
exp:s+1,renew:why==='renew',poach:why==='poach'};
return cleanDeal(d);
}


function makeOffers(p,E,pr,s,why){
var rng=rngFor(p.id+':deals:'+s+':'+why),out=[],used={};
if(pr.tier<1)return out;
var ag=staffNow(p,'agent'),n=TUNE.deal.offers+(ag&&ag.extra?ag.extra:0)-(pr.tier===1?1:0);

var from=why==='season'||(p.cur&&p.cur.ended)?s+1:s;
if(E.deal&&E.deal.until>s){
if(pr.tier<=E.deal.tier)return out;
var po=makeOffer(p,E,pr,pr.tier,rng,s,'poach',used,from);
return po?[po]:out;
}
for(var i=0;i<n;i++){
var t=i===n-1&&i>0&&pr.tier>1&&rng()<0.5?pr.tier-1:pr.tier;
var o=makeOffer(p,E,pr,t,rng,s,why,used,from);
if(o)out.push(o);
}
return out;
}

function condProgress(p,d){
var P=Pro(),st=null,s=season(p);
try{st=P&&typeof P.stats==='function'?P.stats(p,{season:s}):null;}catch(e){st=null;}
var m=st?num(st.matches,0):0,b=st&&st.batting?st.batting:{},w=st&&st.bowling?st.bowling:{};
var missed=0,Fm=TC.ProForm;
try{missed=Fm&&typeof Fm.missed==='function'?num(Fm.missed(p,s),0):0;}catch(e){missed=0;}
return(d&&d.conds?d.conds:[]).map(function(c){
var r={k:c.k,v:c.v,text:c.text||COND_TEXT[c.k](c.v),now:null,ok:true,judged:true,nowText:''};
if(c.k==='avg'){
var inns=num(b.inns,0),outs=inns-num(b.no,0),avg=outs>0?num(b.runs,0)/outs:null;
r.now=avg;r.judged=inns>=5;r.ok= !r.judged||(avg===null?num(b.runs,0)>=c.v:avg>=c.v);
r.nowText=avg===null?(inns?num(b.runs,0)+' runs, never out':'no innings yet'):'now '+avg.toFixed(1);
}else if(c.k==='wpm'){
var bm=num(w.inns,num(w.m,0)),wpm=bm>0?num(w.wkts,0)/bm:null;
r.now=wpm;r.judged=bm>=5;r.ok= !r.judged||(wpm!==null&&wpm>=c.v);
r.nowText=wpm===null?'no spells yet':'now '+wpm.toFixed(2);
}else if(c.k==='form'){
r.now=num(p.form,50);r.ok=r.now>=c.v;r.nowText='now '+Math.round(r.now);
}else if(c.k==='apps'){
r.now=m;r.ok=m+missed>=c.v|| !!(p.cur&& !p.cur.ended&&p.cur.queue&&p.cur.queue.length);r.nowText='now '+m+(missed?' (+'+missed+' injured)':'');
if(p.cur&&p.cur.ended)r.ok=m+missed>=c.v;
}else if(c.k==='level'){
var lv=levelOf(p);r.now=lv;r.ok=lv==='franchise'||lv==='international';r.nowText=lv==='international'?'in the national squad':lv==='franchise'?'on a franchise deal':'not right now';
}

if(!r.ok&&missed>=3&&(c.k==='avg'||c.k==='wpm'||c.k==='apps')){r.ok=true;r.forgiven=true;}
return r;
});
}
function acceptDeal(p,id){
var E=ensure(p);
if(!E)return{error:'unknown'};
if(p.retired)return{error:'retired'};
var o=null;
E.offers.forEach(function(x){if(x.id===id)o=x;});
if(!o)return{error:'unknown'};
var s=season(p),out={ok:true},prev=E.deal;
if(prev&&prev.brand!==o.brand){

var sh=seasonShare(p);
if(prev.from<=s&& !(p.cur&&p.cur.ended))E.pend=(E.pend||[]).concat([{brand:prev.brand,amount:Math.round(prev.fee*prev.share*(1-sh)*0.5)}]);
out.boughtOut={brand:prev.brand,name:brand(prev.brand).name};
}
var d=cleanDeal(o);
if(d.from<=s&& !(p.cur&&p.cur.ended))d.share=seasonShare(p);
E.deal=d;
E.offers=[];
var b=brand(d.brand);
logIt(p,E,'deal','Signed with '+b.name+' ('+money(d.fee)+' a season)',0);
news(p,'offer','Bat deal: '+b.name+', '+money(d.fee)+' a season to '+(d.until>d.from?'season '+d.until:'the end of season '+d.until)+
'.'+(b.line?' '+b.line:'')+(out.boughtOut?' They bought out your '+out.boughtOut.name+' deal and paid you for it.':''),'sponsor');
feed(p,{kind:'sponsor',brand:b.name,amount:d.fee});
out.deal=d;
return out;
}
function declineDeal(p,id){
var E=ensure(p);
if(!E)return{error:'unknown'};
var n=E.offers.length;
E.offers=E.offers.filter(function(x){return x.id!==id;});
return n===E.offers.length?{error:'unknown'}:{ok:true};
}

function seasonShare(p){
var c=p&&p.cur;
if(!c||c.ended)return 1;
var played=Array.isArray(c.played)?c.played.length:0,left=Array.isArray(c.queue)?c.queue.length:0;
if(!played)return 1;
return clamp(Math.round(left/Math.max(1,played+left)*100)/100,0.1,1);
}


function canAfford(E,price){return E.bal>=price;}
function receipt(p,label,price,after){
return{label:label,price:price,balance:after,season:season(p),match:matchNo(p),no:'R'+(season(p)*1000+(matchNo(p)%1000))};
}
function buy(p,kind,id){
var E=ensure(p);
if(!E)return{error:'unknown'};
sync(p,E);
var price,label,item,s=season(p);
if(kind==='facility'){
if(p.retired)return{error:'retired'};
var f=facility(id);
if(!f)return{error:'unknown'};
var n=int(E.fac[id],0,f.tiers.length,0);
if(n>=f.tiers.length)return{error:'owned'};
var t=f.tiers[n];
price=t.price;
if(!canAfford(E,price))return{error:'funds',need:price-E.bal};
debit(p,E,'shop',price);
E.fac[id]=n+1;
label=t.name;item={kind:kind,id:id,tier:n+1,name:t.name,text:t.text};
feed(p,{kind:'purchase',item:(id==='gym'?'a home gym (':ownW(id==='nets'?'a net in {own.his} back garden (':id==='physio'?'{own.his} own physio room (':'{own.his} own video analyst (',p))+t.name.toLowerCase()+')',amount:price});
}else if(kind==='bat'){
if(p.retired)return{error:'retired'};
var b=byId(BATS,id);
if(!b|| !b.price)return{error:'unknown'};
if(E.bats[id])return{error:'owned'};
if(bestOwnedBat(p).grade>=b.grade)return{error:'owned'};
price=b.price;
if(!canAfford(E,price))return{error:'funds',need:price-E.bal};
debit(p,E,'shop',price);
E.bats[id]=s;
label=b.name;item={kind:kind,id:id,name:b.name,text:batText(b)};
if(b.grade>=4)feed(p,{kind:'purchase',item:'a new bat ('+b.name.toLowerCase().replace('\u2019',"'")+')',amount:price});
}else if(kind==='life'){
var L=lifeDef(id);
if(!L)return{error:'unknown'};
if(E.life[id])return{error:'owned'};
price=L.price;
if(!canAfford(E,price))return{error:'funds',need:price-E.bal};
debit(p,E,'shop',price);
E.life[id]=s;
if(id==='horse')E.horse={name:'Middle Stump',runs:0,best:9,last:''};
label=L.name;item={kind:kind,id:id,name:L.name,text:L.line};
feed(p,{kind:'purchase',item:itemText(p,L),amount:price,flex:L.flex||0});
}else return{error:'unknown'};
logIt(p,E,'buy',label,-price);
if(price>=100000||kind==='facility')news(p,'press','Bought: '+titleCase(label)+' for '+full(price)+'.'+(item.text?' '+item.text:''),'purchase');
return{ok:true,item:item,price:price,balance:E.bal,receipt:receipt(p,label,price,E.bal)};
}
function titleCase(s){return String(s).toLowerCase().replace(/(^|[\s'\u2019-])([a-z])/g,function(m,a,b){return a+b.toUpperCase();}).replace(/\u2019S\b/g,'\u2019s');}

function hire(p,id,g){
var E=ensure(p);
if(!E)return{error:'unknown'};
if(p.retired)return{error:'retired'};
var s=staffDef(id);
if(!s)return{error:'unknown'};
sync(p,E);
g=int(g,1,s.grades.length,1);
var G=s.grades[g-1],cur=E.staff[id];
if(cur&&cur.g===g)return{error:'owned'};
if(G.need==='cap'&& !hasCap(p))return{error:'locked'};
var share=p.cur&&p.cur.ended?1:seasonShare(p),paid=0;
if(G.wage){
var prevWage=cur?s.grades[cur.g-1].wage:0,already=cur&&cur.paid>=season(p)+(p.cur&&p.cur.ended?1:0);
paid=Math.round(Math.max(0,G.wage-(already?prevWage:0))*share);
if(!canAfford(E,paid))return{error:'funds',need:paid-E.bal};
debit(p,E,'wages',paid);
}
E.staff[id]={g:g,since:cur?cur.since:season(p),paid:season(p)+(p.cur&&p.cur.ended?1:0)};
logIt(p,E,'hire',(cur?'Upgraded: ':'Hired: ')+G.who,-paid);
news(p,'press',(cur?'Upgraded ':'Hired ')+(/^[aeiou]/i.test(s.name)?'an ':'a ')+s.name.toLowerCase()+': '+G.who+'.'+(G.line?' '+G.line:''),'staff');
return{ok:true,paid:paid,wage:G.wage,who:G.who};
}
function fire(p,id){
var E=ensure(p);
if(!E|| !E.staff[id])return{error:'unknown'};
var s=staffDef(id),G=s.grades[E.staff[id].g-1];
delete E.staff[id];
logIt(p,E,'fire','Let go: '+G.who,0);
return{ok:true,who:G.who};
}
function hasCap(p){var c=p&&p.intl&&p.intl.caps;return!!(c&&(c.T20I||c.ODI||c.Test));}


function feeFor(level,format){
var F=TUNE.fee[level]||TUNE.fee.club;
return num(F[format],num(F.T20,num(F.T10,0)));
}
function payAwards(p,E,add){
var A=Array.isArray(p.awards)?p.awards:[];
if(E.am>A.length)E.am=A.length;
var D=PD();
for(var i=E.am;i<A.length;i++){
var a=A[i];
if(!a|| !a.id||E.paid[a.id])continue;
var amount=0,label='';
if(a.kind==='team'){
amount=num(TUNE.prize[a.comp],0);
label='Prize money: '+String(a.name||'champions');
}else if(a.kind==='season'){
var c=D&&D.COMPETITIONS?D.COMPETITIONS[a.comp]:null;
amount=num(TUNE.award[c?c.level:'domestic'],0);
label=String(a.name||'Award').split(' · ')[0];
}else if(a.kind==='national'){

amount= /^emerging/.test(String(a.id))?TUNE.award.emerging:TUNE.award.national;label=String(a.name||'Award');
}
if(amount>0){add('prize',label,amount);E.paid[a.id]=season(p);}
}
E.am=A.length;
}
function paySeries(p,E,add){
var comps=p.cur&&isObj(p.cur.comps)?p.cur.comps:{};
for(var k in comps){
var c=comps[k];
if(!c||c.type!=='series'|| !c.summary||E.paid['ser:'+season(p)+':'+k])continue;
var cs=p.cur.compStats?p.cur.compStats['series:'+k]:null;
if(!cs|| !(cs.games>0))continue;
E.paid['ser:'+season(p)+':'+k]=season(p);
if(c.summary.us>c.summary.them){
var amt=num(TUNE.series[c.compId],0);
if(amt)add('prize','Series won: '+seriesName(p,c),amt);
}
}
}
function seriesName(p,c){
var D=PD(),cc=D&&D.COMPETITIONS?D.COMPETITIONS[c.compId]:null,opp=null;
try{opp=D&&c.opp?D.nation(c.opp).name:null;}catch(e){opp=null;}
return(cc?cc.short+' series':'the series')+(opp?' v '+opp:'');
}
function afterMatch(p,fm,o){
var E=ensure(p);
if(!E)return null;
sync(p,E);
o=o||{};
var fx=o.fx||{},rep=o.report||{},lines=[],notes=[];
function add(k,label,amount){amount=Math.round(num(amount,0));if(amount>0){lines.push({k:k,label:label,amount:amount});credit(p,E,k,amount);}}
var lvl=fx.level||(rep.event&&rep.event.level)||'club',fmt=fx.format||(rep.event&&rep.event.format)||'T20',ev= !!fx.ev;
var fee=Math.round(feeFor(lvl,fmt)*(ev?TUNE.event:1));
add('fees',ev?'Match fee (tournament)':'Match fee',fee);
if(rep.won)add('wins','Win bonus',fee*TUNE.win);
if(rep.potm&&rep.potm.isYou)add('potm','Player of the Match',num(TUNE.potm[lvl],0)*(ev?TUNE.event:1));

if(fx.ko==='final'&& !rep.won&& !rep.tied&& !rep.drawn){
var pz=num(TUNE.prize[fx.compId],0);
if(pz)add('prize','Runners-up',pz*TUNE.runnerUp);
}
payAwards(p,E,add);
paySeries(p,E,add);

var d=E.deal,s=season(p);
if(d&&d.from<=s&&d.bonus>0){
var b=brand(d.brand);
(rep.yourBatting?(rep.yourBatting.bats||[rep.yourBatting]):[]).forEach(function(x){if(x&&num(x.runs,0)>=100)add('bonus',b.name+': a hundred',d.bonus);});
var w=rep.yourBowling;
(w?(w.bowls||[w]):[]).forEach(function(x){if(x&&num(x.wkts,0)>=5)add('bonus',b.name+': a five-for',d.bonus);});
}
var L=ledger(p,E);
L.n++;
var total=0;
lines.forEach(function(x){total+=x.amount;});
return{lines:lines,total:total,balance:E.bal,season:s,notes:notes};
}
function afterAbsent(p,fm,o){
var E=ensure(p);
if(!E)return null;
ledger(p,E).missed++;
return{lines:[],total:0,balance:E.bal,missed:true,note:'No match fee: you were in the physio\u2019s room. The salary still lands at the season\u2019s end.'};
}


var IN_LABEL={salary:'Salaries',fees:'Match fees',wins:'Win bonuses',potm:'Player of the Match',prize:'Prize money and awards',
sponsor:'Bat deal',bonus:'Deal bonuses',extras:'Appearances and odd jobs'};
var OUT_LABEL={shop:'Purchases',wages:'Staff wages',cut:'Agent\u2019s cut',upkeep:'Upkeep',gifts:'Donations'};
var IN_ORDER=['salary','sponsor','fees','wins','potm','prize','bonus','extras'],OUT_ORDER=['wages','cut','upkeep','shop','gifts'];

function compactOf(st,events){
var c={s:st.s,i:{},o:{},b:st.bal,n:st.n,m:st.missed||0};
st.inn.forEach(function(x){c.i[x.k]=x.amount;});
st.out.forEach(function(x){c.o[x.k]=x.amount;});
if(events&&events.length)c.ev=events.slice(0,6);
if(st.deal)c.d=st.deal.brand;
if(typeof st.tier==='number')c.t=st.tier;
return c;
}
function expand(c){
if(!isObj(c))return null;
if(Array.isArray(c.inn))return c;
var L={s:int(c.s,1,100,1),inn:isObj(c.i)?c.i:{},out:isObj(c.o)?c.o:{},n:int(c.n,0,1e4,0),missed:int(c.m,0,1e4,0)};
var st=summaryOf(L,Math.max(0,num(c.b,0)),null);
st.events=Array.isArray(c.ev)?c.ev.filter(function(x){return typeof x==='string';}):[];
st.tier=typeof c.t==='number'?c.t:null;
st.deal=c.d&&brand(c.d)?{brand:c.d,name:brand(c.d).name}:null;
return st;
}

function history(p){var E=p&&isObj(p.economy)?p.economy:null;return E&&Array.isArray(E.hist)?E.hist.map(expand).filter(Boolean):[];}
function summaryOf(L,bal,extra){
var inn=[],out=[],ti=0,to=0;
IN_ORDER.forEach(function(k){if(L.inn[k]){inn.push({k:k,label:IN_LABEL[k],amount:L.inn[k]});ti+=L.inn[k];}});
OUT_ORDER.forEach(function(k){if(L.out[k]){out.push({k:k,label:OUT_LABEL[k],amount:L.out[k]});to+=L.out[k];}});
var s={s:L.s,inn:inn,out:out,tin:ti,tout:to,net:ti-to,bal:bal,n:L.n,missed:L.missed||0};
if(extra)for(var k in extra)s[k]=extra[k];
return s;
}
function afterSeason(p,review){
var E=ensure(p);
if(!E)return null;
var s=season(p),L=ledger(p,E),events=[];
review=review||{};

sync(p,E);
var pay=review.earnings&&Array.isArray(review.earnings.lines)?review.earnings.lines:[];
var cut=0;
pay.forEach(function(x){
var amt=Math.max(0,Math.round(num(x.amount,0))),c=p.contracts?p.contracts[x.slot]:null;
cut+=amt*cutOn(E,c);
});

var d=E.deal,sp=0;
(E.pend||[]).forEach(function(x){if(x.amount>0){sp+=x.amount;}});
E.pend=[];
if(d&&d.from<=s){
var prog=condProgress(p,d),ok=prog.every(function(c){return c.ok;}),b=brand(d.brand);
var fee=Math.round(d.fee*(d.share!==undefined?d.share:1)*(ok?1:TUNE.deal.dropPay));
sp+=fee;
if(d.cut)cut+=fee*d.cut;
d.share=1;
if(!ok){
var why=prog.filter(function(c){return!c.ok;})[0];
events.push(b.name+' have let you go ('+(why?why.text.toLowerCase():'a bad season')+'). They paid half and kept the stickers.');
news(p,'offer',b.name+' have ended your bat deal: '+(why?why.text.toLowerCase()+' was in the contract':'it was a bad season')+'. They paid half.','sponsor');
feed(p,{kind:'sponsor_dropped',brand:b.name});
E.deal=null;
}else if(d.until<=s){
events.push(poss(b.name)+' deal is up. They want to go again.');
E.deal=null;
var rr=rngFor(p.id+':renew:'+s),ro=cleanDeal({id:'r'+s+'-'+d.brand,brand:d.brand,tier:d.tier,fee:round500(d.fee*TUNE.deal.renew*(0.95+0.15*rr())),
from:s+1,until:s+1+(d.tier>=2?1:0)+(rr()<0.5?1:0),grade:d.grade,bonus:d.bonus,cut:staffNow(p,'agent')?staffNow(p,'agent').cut:0,
conds:makeConds(p,d.tier,rr),exp:s+1,renew:true});
E.offers=[ro];
}else events.push(b.name+' are happy. The stickers stay on.');
}
if(sp)credit(p,E,'sponsor',sp);

if(cut>0)debit(p,E,'cut',Math.round(cut));

LIFESTYLE.forEach(function(Li){
if(!Li.upkeep|| !E.life[Li.id]||E.life[Li.id]>s)return;
if(E.bal>=Li.upkeep)debit(p,E,'upkeep',Li.upkeep);
else{delete E.life[Li.id];events.push(titleCase(Li.name)+' had to go: there was not enough money for its upkeep.');}
});

if(E.life.horse&&E.horse){
var hr=rngFor(p.id+':horse:'+s),field=5+Math.floor(hr()*8),pos=Math.max(2,field-Math.floor(hr()*3));
E.horse.runs++;E.horse.best=Math.min(E.horse.best,pos);
E.horse.last='Middle Stump finished '+ordinal(pos)+' of '+field+' in '+HORSE_RACES[Math.floor(hr()*HORSE_RACES.length)]+'. The trainer says '+HORSE_EXCUSES[Math.floor(hr()*HORSE_EXCUSES.length)]+'.';
events.push(E.horse.last);
}

STAFF.forEach(function(S){
var x=E.staff[S.id];
if(!x)return;
var G=S.grades[x.g-1];
if(!G.wage||x.paid>s)return;
if(E.bal>=G.wage){debit(p,E,'wages',G.wage);x.paid=s+1;}
else{delete E.staff[S.id];events.push(G.who+' has left: there was not enough in the account for next season. '+(S.id==='batcoach'||S.id==='bowlcoach'?'He took the cones.':'No hard feelings.'));}
});

var pr=profile(p);
if(!(E.offers.length&&E.offers[0].renew)){
var fresh2=makeOffers(p,E,pr,s,'season');
E.offers=fresh2;
}
E.offers.forEach(function(o){o.exp=s+1;});
if(E.offers.length)events.push(E.offers.length>1?E.offers.length+' bat deals are on the table.':E.offers[0].renew?'A renewal is on the table.':
E.offers[0].poach?brand(E.offers[0].brand).name+' want to buy you out of your deal.':'A bat deal is on the table.');

for(var pk in E.paid)if(num(E.paid[pk],0)<s-1)delete E.paid[pk];
E.hist.forEach(function(h0,i0){if(i0<E.hist.length-3&&h0&&h0.ev)delete h0.ev;});

var st=summaryOf(L,E.bal,{events:events,offers:E.offers.length,deal:E.deal?{brand:E.deal.brand,name:brand(E.deal.brand).name,fee:E.deal.fee,until:E.deal.until}:null,
tier:pr.tier,score:pr.score});
E.hist.push(compactOf(st,events));
if(E.hist.length>26)E.hist.splice(0,E.hist.length-26);
E.led=newLedger(s+1);

st.balance=E.bal;st.balanceText=money(E.bal);
return st;
}
function poss(name){return/s$/i.test(name)?name+'\u2019':name+'\u2019s';}
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}


function view(p){
var E=ensure(p);
if(!E)return null;
sync(p,E);
var s=season(p),L=ledger(p,E),pr=profile(p),retired= !!p.retired;
var cur=summaryOf(L,E.bal,null);
var fac=FACILITIES.map(function(f){
var n=int(E.fac[f.id],0,f.tiers.length,0);
return{id:f.id,name:f.name,icon:f.icon,level:n,max:f.tiers.length,
tiers:f.tiers.map(function(t,i){
var owned=i<n,next=i===n;
return{n:t.n,name:t.name,price:t.price,text:t.text,line:t.line,owned:owned,next:next,locked: !owned&& !next,
afford:next&&E.bal>=t.price,short:next?Math.max(0,t.price-E.bal):0};
})};
});
var staff=STAFF.map(function(S){
var x=E.staff[S.id];
return{id:S.id,name:S.name,icon:S.icon,hired:x?{g:x.g,since:x.since,who:S.grades[x.g-1].who,wage:S.grades[x.g-1].wage}:null,
grades:S.grades.map(function(G,i){
var on= !!(x&&x.g===i+1),locked=G.need==='cap'&& !hasCap(p);
var share=p.cur&&p.cur.ended?1:seasonShare(p);
var prevWage=x?S.grades[x.g-1].wage:0,already=x&&x.paid>=s+(p.cur&&p.cur.ended?1:0);
var now=Math.round(Math.max(0,G.wage-(already?prevWage:0))*share);
return{n:i+1,who:G.who,wage:G.wage,now:now,text:G.text,line:G.line,on:on,locked:locked,
lockText:locked?'Needs an international cap':'',afford:E.bal>=now,cut:G.cut||0};
})};
});
var b=bat(p),own=bestOwnedBat(p);
var bats=BATS.map(function(B){
return{id:B.id,name:B.name,wood:B.wood,price:B.price,text:batText(B),line:B.line,grade:B.grade,blade:B.blade,grip:B.grip,sheen:B.sheen,
owned: !B.price|| !!E.bats[B.id],below:B.grade<own.grade&& !E.bats[B.id]&& !!B.price,inUse:B.id===b.id,
afford:E.bal>=B.price};
});
var deal=null;
if(E.deal){
var br=brand(E.deal.brand);
deal={id:E.deal.id,brand:br,fee:E.deal.fee,from:E.deal.from,until:E.deal.until,grade:batDef(E.deal.grade),bonus:E.deal.bonus,
cut:E.deal.cut,started:E.deal.from<=s,progress:condProgress(p,E.deal)};
}
var offers=E.offers.map(function(o){
var br=brand(o.brand);
return{id:o.id,brand:br,fee:o.fee,from:o.from,until:o.until,grade:batDef(o.grade),bonus:o.bonus,cut:o.cut,conds:o.conds,
renew:o.renew,poach:o.poach,exp:o.exp};
});
var life=LIFESTYLE.map(function(Li){
return{id:Li.id,group:Li.group,name:Li.name,price:Li.price,upkeep:Li.upkeep||0,line:Li.line,owned: !!E.life[Li.id],
afford:E.bal>=Li.price,since:E.life[Li.id]||null};
});
var wages=0,upkeep=0;
STAFF.forEach(function(S){var x=E.staff[S.id];if(x)wages+=S.grades[x.g-1].wage;});
LIFESTYLE.forEach(function(Li){if(E.life[Li.id]&&Li.upkeep)upkeep+=Li.upkeep;});
return{
season:s,balance:E.bal,earnings:Math.max(0,num(p.earnings,0)),carried:E.carried,start:E.start,retired:retired,
current:cur,last:E.hist.length?expand(E.hist[E.hist.length-1]):null,hist:E.hist.slice(-12).map(expand).filter(Boolean),log:E.log.slice(0,12),
facilities:fac,staff:staff,bat:b,bats:bats,deal:deal,offers:offers,profile:pr,lifestyle:life,horse:E.horse,
commitments:{wages:wages,upkeep:upkeep},ownedCount:Object.keys(E.life).length
};
}

function tile(p){
var E=ensure(p);
if(!E)return{text:'T$0',badge:0};
sync(p,E);
return{text:money(E.bal),badge:E.offers.length,balance:E.bal};
}





var BOT={
casual:{every:4,reserve:0.6,take:'first',plan:['b:g3','l:hatch','b:g2','l:diver','l:mpv','b:g1','l:flat','f:gym','l:saloon','l:moonwatch','s:agent:1',
'l:semi','s:batcoach:1','s:bowlcoach:1','f:physio','l:supercar','l:horse','b:players','f:gym','l:villa','f:analyst','l:pies','b:elite','l:stand','l:mansion','l:yacht']},
good:{every:2,reserve:1,take:'best',plan:['b:g3','b:g2','b:g1','s:coach:1','f:gym','s:agent:1','l:hatch','f:physio','s:fitcoach:1','b:players','f:analyst','f:gym',
'l:flat','s:agent:2','b:elite','s:coach:2','l:semi','f:physio','f:gym','l:supercar','f:analyst','s:fitcoach:2','l:villa','l:horse','l:stand','l:mansion','l:yacht','l:jet','l:island']},
elite:{every:1,reserve:1,take:'best',plan:['b:g3','b:g2','b:g1','s:coach:1','f:gym','s:agent:1','b:players','f:analyst','f:physio','s:fitcoach:1','f:gym','s:agent:2','b:elite',
's:coach:2','f:gym','f:analyst','f:physio','s:fitcoach:2','l:hatch','l:semi','l:supercar','l:villa','l:stand','l:horse','l:mansion','l:yacht','l:jet','l:island']}
};
function bot(p,o){
o=o||{};
var E=ensure(p),P=BOT[o.persona]||BOT.good,out=[];
if(!E||p.retired)return out;
sync(p,E);
var tick=(E.seen.botTick=(E.seen.botTick||0)+1);

if(E.offers.length){
var pick=P.take==='first'?E.offers[0]:E.offers.slice().sort(function(a,b){return b.tier-a.tier||b.fee-a.fee;})[0];
if(!E.deal||pick.tier>E.deal.tier||pick.renew||E.deal.until<=season(p)){var r=acceptDeal(p,pick.id);if(r.ok)out.push('deal:'+pick.brand);}
}
if(!o.force&&tick%P.every)return out;
var wages=0,upkeep=0;
STAFF.forEach(function(S){var x=E.staff[S.id];if(x)wages+=S.grades[x.g-1].wage;});
LIFESTYLE.forEach(function(Li){if(E.life[Li.id]&&Li.upkeep)upkeep+=Li.upkeep;});
var reserve=(wages+upkeep)*P.reserve*TUNE.reserveSeasons;
var coach=p.role==='batter'?'batcoach':p.role==='pace'||p.role==='spin'?'bowlcoach':(p.ratings&&num(p.ratings.timing,50)>=num(p.ratings.accuracy,50)?'batcoach':'bowlcoach');
var counts={};
for(var i=0;i<P.plan.length&&out.length<3;i++){
var step=P.plan[i].split(':'),kind=step[0],id=step[1]==='coach'?coach:step[1];
var key=kind+':'+id;
counts[key]=(counts[key]||0)+1;
if(kind==='f'){
var f=facility(id),n=int(E.fac[id],0,9,0);
if(n>=counts[key])continue;
if(n+1!==counts[key]||n>=f.tiers.length)continue;
if(E.bal-f.tiers[n].price<reserve)break;
if(buy(p,'facility',id).ok)out.push(key+':'+(n+1));
continue;
}
if(kind==='b'){
var B=byId(BATS,id);
if(E.bats[id]||bestOwnedBat(p).grade>=B.grade)continue;
if(E.bal-B.price<reserve)break;
if(buy(p,'bat',id).ok)out.push(key);
continue;
}
if(kind==='s'){
var g=int(+step[2],1,2,1),S=staffDef(id),x=E.staff[id];
if(x&&x.g>=g)continue;
if(S.grades[g-1].need==='cap'&& !hasCap(p))continue;
if(id==='agent'&&(levelOf(p)==='club'||levelOf(p)==='school'))continue;
if(id==='agent'&&g===1&&levelOf(p)==='domestic')continue;
var w=S.grades[g-1].wage;
if(E.bal-w*2<reserve)break;
if(hire(p,id,g).ok)out.push(key+':'+g);
continue;
}
if(kind==='l'){
var Li=lifeDef(id);
if(E.life[id])continue;
var spare=E.bal-reserve-(Li.upkeep||0)*3;
if(spare<Li.price*(P===BOT.casual?1.2:3)){if(P===BOT.casual)continue;break;}
if(buy(p,'life',id).ok)out.push(key);
}
}
return out;
}

TC.ProEconomy={
VERSION:VERSION,TUNE:TUNE,FACILITIES:FACILITIES,STAFF:STAFF,BATS:BATS,BRANDS:BRANDS,LIFESTYLE:LIFESTYLE,BOT:BOT,
ensure:ensure,view:view,tile:tile,buy:buy,hire:hire,fire:fire,acceptDeal:acceptDeal,declineDeal:declineDeal,award:award,
afterMatch:afterMatch,afterAbsent:afterAbsent,afterSeason:afterSeason,
matchMods:matchMods,xpLines:xpLines,xpMul:xpMul,injuryRiskMul:injuryRiskMul,recoveryMul:recoveryMul,drillMul:drillMul,ageMul:ageMul,
onOffer:onOffer,payFor:payFor,scouting:scouting,batLook:batLook,bat:bat,profile:profile,condProgress:condProgress,levelOf:levelOf,
bot:bot,history:history,money:money,full:full,pct:pct,brand:brand,facility:facility,staff:staffDef,batDef:batDef,life:lifeDef
};
})(typeof window!=='undefined'?window:globalThis);
