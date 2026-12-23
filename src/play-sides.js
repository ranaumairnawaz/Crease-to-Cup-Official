























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var PS=TC.PlaySides={};

function D(){return TC.Data||null;}
function PD(){return TC.ProData||null;}
function ML(){return TC.ManagerLegends||null;}
function nationOf(code){var P=PD();try{return P&&P.nation?P.nation(code):null;}catch(e){return null;}}
function strengthOf(code){var n=nationOf(code);return n&&typeof n.strength==='number'?n.strength:0.5;}
function round2(v){return Math.round(v*100)/100;}


var GREAT_RE= /^GR-([A-Z]{3})$/;
var H100_RE= /^H100(W?)-([A-Z]{2,3})$/;
var WORLD_KIT={shirt:'#0B1733',trousers:'#F4ECD8',accent:'#E2B23A',helmet:'#0B1733',cap:'#0B1733'};
var BUILT={stamp:null,t:{}};
var H_BUILT={stamp:null,t:{}};
function isGreat(id){return typeof id==='string'&&GREAT_RE.test(id);}
function isHundred(id){return typeof id==='string'&&H100_RE.test(id);}
function greatCodes(){
var R=TC.RealData;
if(!R|| !R.nations)return[];
var P=PD(),order=P&&Array.isArray(P.NATION_CODES)?P.NATION_CODES.filter(function(c){return!!R.nations[c];}):Object.keys(R.nations);
return order;
}
function rosterStamp(){try{return(root.localStorage&&root.localStorage.getItem('tonk.roster.v1'))||'';}catch(e){return'';}}

function greatsTeam(id){
var m=GREAT_RE.exec(String(id||'')),Dt=D(),L=ML();
if(!m|| !Dt||typeof Dt.realPlayer!=='function'|| !L||typeof L.allTime!=='function')return null;
var stamp=rosterStamp();
if(BUILT.stamp!==stamp)BUILT={stamp:stamp,t:{}};
if(BUILT.t[id]!==undefined)return BUILT.t[id];
var code=m[1],at=L.allTime(code==='WLD'?'world':'nat:'+code,'T20'),out=null;
if(at&&at.players.length===11){
var players=at.players.map(function(x){var p=Dt.realPlayer(x);delete p.keeper;delete p.captain;return p;});
var k=at.keeper>=0?at.keeper:Math.min(4,players.length-1);
players[k].keeper=true;
var cap=0;
for(var i=0;i<at.players.length;i++)if(at.players[i].star&&i!==k){cap=i;break;}
players[cap].captain=true;
var n=nationOf(code),nk=(n&&n.kit)||{};
var kit=code==='WLD'?WORLD_KIT:{shirt:'#F4ECD8',trousers:'#F4ECD8',accent:nk.shirt||'#1E3563',helmet:nk.helmet||nk.shirt||'#14264A',cap:nk.cap||nk.shirt||'#1E3563'};
var blurb=code==='WLD'?'The best players of every nation in one side.'
:'The best '+((n&&n.adj)||at.name.replace(/ Greats$/,''))+' side the game can pick. In creams, because some things should not change.';
out=Dt.makeTeam(id,at.name,at.short,blurb,kit,players);
out.greats=true;
out.abbr=code==='WLD'?'WORLD XI':code+' GREATS';
if(code!=='WLD')out.nation=code;
}
BUILT.t[id]=out;
return out;
}

/* ============================================================
   THE HUNDRED — 2026 Franchises (8 Men's & 8 Women's sides)
   ============================================================ */
var HUNDRED_TEAMS=[
{
code:'BP',id:'bpb',name:'Birmingham Phoenix',short:'Phoenix',city:'Birmingham',
ground:'Edgbaston',stadium:'docks',strength:0.78,wStrength:0.79,
kit:{shirt:'#364452',trousers:'#192027',accent:'#FF6B00',trim:'#F5F5F2',design:'chevron',helmet:'#192027',cap:'#364452'},
blurb:'Explosive batting and smart spin at Edgbaston.',
men:[
{n:'Jacob Bethell',r:'allrounder',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:78,bowl:64},
{n:'Will Smeed',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:75,bowl:34},
{n:'Joe Clarke',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:76,bowl:30,k:1},
{n:'Liam Livingstone',r:'allrounder',b:'R',a:'R',bw:'legspin',bt:'LB',bat:81,bowl:66,c:1},
{n:'Donovan Ferreira',r:'batter',b:'R',a:'R',bw:'offspin',bt:'OB',bat:77,bowl:52},
{n:'Mitchell Owen',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:75,bowl:66},
{n:'Rehan Ahmed',r:'allrounder',b:'R',a:'R',bw:'legspin',bt:'LB',bat:68,bowl:76},
{n:'Saqib Mahmood',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:42,bowl:78},
{n:'Mustafizur Rahman',r:'bowler',b:'L',a:'L',bw:'fast',bt:'LF',bat:34,bowl:82},
{n:'Tom Helm',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RFM',bat:40,bowl:74},
{n:'Chris Benjamin',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:70,bowl:30},
{n:'Benny Howell',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:62,bowl:73},
{n:'Dan Mousley',r:'allrounder',b:'L',a:'R',bw:'offspin',bt:'OB',bat:70,bowl:64},
{n:'Tim Southee',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RFM',bat:48,bowl:78}
],
women:[
{n:'Ellyse Perry',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:86,bowl:78,c:1},
{n:'Tammy Beaumont',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:82,bowl:30},
{n:'Alice Capsey',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:79,bowl:68},
{n:'Emma Lamb',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:75,bowl:62},
{n:'Davina Perrin',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:72,bowl:30},
{n:'Amy Jones',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:77,bowl:30,k:1},
{n:'Fatima Sana',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:64,bowl:78},
{n:'Alana King',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:50,bowl:83},
{n:'Lauren Filer',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:38,bowl:77},
{n:'Linsey Smith',r:'bowler',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:42,bowl:76},
{n:'Hannah Baker',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:38,bowl:72},
{n:'Emily Arlott',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RM',bat:50,bowl:73},
{n:'Sterre Kalis',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:70,bowl:30},
{n:'Charis Pavely',r:'allrounder',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:62,bowl:66}
]
},
{
code:'LS',id:'lgh',name:'London Spirit',short:'Spirit',city:'London',
ground:'Lord\'s',stadium:'oldslope',strength:0.79,wStrength:0.77,
kit:{shirt:'#0A2D8C',trousers:'#0B1020',accent:'#D41B35',trim:'#F5F5F2',design:'yoke',helmet:'#0B1020',cap:'#0A2D8C'},
blurb:'Traditional home at Lord\'s with an aggressive white-ball edge.',
men:[
{n:'Jonny Bairstow',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:82,bowl:30,k:1},
{n:'Lhuan-dre Pretorius',r:'batter',b:'L',a:'L',bw:null,bt:null,bat:76,bowl:30},
{n:'Dewald Brevis',r:'batter',b:'R',a:'R',bw:'legspin',bt:'LB',bat:79,bowl:54},
{n:'Liam Livingstone',r:'allrounder',b:'R',a:'R',bw:'legspin',bt:'LB',bat:81,bowl:66,c:1},
{n:'James Coles',r:'allrounder',b:'R',a:'L',bw:'offspin',bt:'SLA',bat:72,bowl:66},
{n:'Jamie Overton',r:'allrounder',b:'R',a:'R',bw:'fast',bt:'RF',bat:66,bowl:78},
{n:'David Willey',r:'allrounder',b:'L',a:'L',bw:'seam',bt:'LF',bat:64,bowl:77},
{n:'Adam Milne',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:38,bowl:79},
{n:'Nathan Ellis',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RFM',bat:42,bowl:80},
{n:'Luke Wood',r:'bowler',b:'L',a:'L',bw:'fast',bt:'LF',bat:42,bowl:77},
{n:'Daniel Worrall',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RFM',bat:44,bowl:75},
{n:'Max Holden',r:'batter',b:'L',a:'R',bw:null,bt:null,bat:72,bowl:30},
{n:'Michael Pepper',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:72,bowl:30},
{n:'Ollie Stone',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:36,bowl:76}
],
women:[
{n:'Grace Harris',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:82,bowl:68},
{n:'Danielle Wyatt-Hodge',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:80,bowl:32},
{n:'Deandra Dottin',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:79,bowl:72},
{n:'Marizanne Kapp',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:76,bowl:84},
{n:'Amy Jones',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:77,bowl:30,k:1},
{n:'Nadine de Klerk',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:71,bowl:76},
{n:'Charlie Dean',r:'bowler',b:'R',a:'R',bw:'offspin',bt:'OB',bat:56,bowl:80,c:1},
{n:'Sterre Kalis',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:70,bowl:30},
{n:'Mahika Gaur',r:'bowler',b:'L',a:'L',bw:'fast',bt:'LF',bat:38,bowl:74},
{n:'Sarah Glenn',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:46,bowl:80},
{n:'Tara Norris',r:'bowler',b:'L',a:'L',bw:'seam',bt:'LF',bat:40,bowl:73},
{n:'Eva Gray',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RM',bat:42,bowl:71},
{n:'Georgia Redmayne',r:'batter',b:'L',a:'L',bw:null,bt:null,bat:73,bowl:30},
{n:'Sophie Munro',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RM',bat:40,bowl:71}
]
},
{
code:'MSG',id:'mdp',name:'Manchester Super Giants',short:'Super Giants',city:'Manchester',
ground:'Old Trafford',stadium:'millground',strength:0.81,wStrength:0.82,
kit:{shirt:'#0052A8',trousers:'#08172E',accent:'#F2C230',trim:'#F5F5F2',design:'sides',helmet:'#08172E',cap:'#0052A8'},
blurb:'Express pace and heavyweight batting under the Old Trafford lights.',
men:[
{n:'Jos Buttler',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:88,bowl:30,k:1,c:1},
{n:'Tim Seifert',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:78,bowl:30},
{n:'Aiden Markram',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:82,bowl:62},
{n:'Heinrich Klaasen',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:86,bowl:30},
{n:'Liam Dawson',r:'allrounder',b:'R',a:'L',bw:'offspin',bt:'SLA',bat:66,bowl:76},
{n:'Gus Atkinson',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:52,bowl:82},
{n:'Josh Tongue',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:38,bowl:78},
{n:'Noor Ahmad',r:'bowler',b:'R',a:'L',bw:'legspin',bt:'LAC',bat:38,bowl:82},
{n:'Phil Salt',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:84,bowl:30},
{n:'Paul Walter',r:'allrounder',b:'L',a:'L',bw:'seam',bt:'LF',bat:66,bowl:72},
{n:'Jamie Overton',r:'allrounder',b:'R',a:'R',bw:'fast',bt:'RF',bat:66,bowl:77},
{n:'Richard Gleeson',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:34,bowl:75},
{n:'Tom Hartley',r:'bowler',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:46,bowl:75},
{n:'Sikandar Raza',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:77,bowl:74}
],
women:[
{n:'Smriti Mandhana',r:'batter',b:'L',a:'L',bw:null,bt:null,bat:87,bowl:30},
{n:'Meg Lanning',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:86,bowl:30,c:1},
{n:'Richa Ghosh',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:80,bowl:30,k:1},
{n:'Kathryn Bryce',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:74,bowl:75},
{n:'Paige Scholfield',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:70,bowl:69},
{n:'Sophie Ecclestone',r:'bowler',b:'R',a:'L',bw:'offspin',bt:'SLA',bat:46,bowl:90},
{n:'Maitlan Brown',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RFM',bat:48,bowl:76},
{n:'Mady Villiers',r:'bowler',b:'R',a:'R',bw:'offspin',bt:'OB',bat:44,bowl:74},
{n:'Beth Mooney',r:'batter',b:'L',a:'L',bw:null,bt:null,bat:85,bowl:30},
{n:'Laura Wolvaardt',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:85,bowl:30},
{n:'Emma Lamb',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:73,bowl:60},
{n:'Lauren Filer',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:38,bowl:76},
{n:'Evelyn Jones',r:'batter',b:'L',a:'L',bw:null,bt:null,bat:71,bowl:30},
{n:'Phoebe Graham',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RM',bat:40,bowl:71}
]
},
{
code:'MIL',id:'oin',name:'MI London',short:'MI London',city:'London',
ground:'The Oval',stadium:'gasholder',strength:0.83,wStrength:0.81,
kit:{shirt:'#004BA0',trousers:'#071A38',accent:'#E8B83A',trim:'#00AEEF',design:'sash',helmet:'#071A38',cap:'#004BA0'},
blurb:'Star-studded trophy hunters dominating Kennington Oval.',
men:[
{n:'Will Jacks',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:82,bowl:66},
{n:'Ollie Pope',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:77,bowl:30},
{n:'James Vince',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:78,bowl:30},
{n:'Nicholas Pooran',r:'keeper',b:'L',a:'L',bw:null,bt:null,bat:85,bowl:30,k:1},
{n:'Sam Curran',r:'allrounder',b:'L',a:'L',bw:'seam',bt:'LF',bat:74,bowl:80,c:1},
{n:'Sherfane Rutherford',r:'batter',b:'L',a:'R',bw:'seam',bt:'RM',bat:78,bowl:48},
{n:'Tom Curran',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:62,bowl:77},
{n:'Rashid Khan',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:58,bowl:91},
{n:'Trent Boult',r:'bowler',b:'R',a:'L',bw:'fast',bt:'LF',bat:38,bowl:86},
{n:'Saqib Mahmood',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:42,bowl:78},
{n:'Jordan Cox',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:75,bowl:30},
{n:'Adam Zampa',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:38,bowl:82},
{n:'Nathan Sowter',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:36,bowl:73},
{n:'Tawanda Muyeye',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:72,bowl:30}
],
women:[
{n:'Hayley Matthews',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:83,bowl:82,c:1},
{n:'Danielle Wyatt-Hodge',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:80,bowl:30},
{n:'Amelia Kerr',r:'allrounder',b:'R',a:'R',bw:'legspin',bt:'LB',bat:80,bowl:85},
{n:'Hollie Armitage',r:'batter',b:'R',a:'R',bw:'legspin',bt:'LB',bat:73,bowl:48},
{n:'Chinelle Henry',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:72,bowl:74},
{n:'Alice Davidson-Richards',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:71,bowl:70},
{n:'Nicola Carey',r:'allrounder',b:'L',a:'R',bw:'seam',bt:'RM',bat:68,bowl:74},
{n:'Lauren Winfield-Hill',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:75,bowl:30,k:1},
{n:'Tara Norris',r:'bowler',b:'L',a:'L',bw:'seam',bt:'LF',bat:40,bowl:73},
{n:'Sophia Smale',r:'bowler',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:40,bowl:73},
{n:'Amanda-Jade Wellington',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:44,bowl:78},
{n:'Ryana MacDonald-Gay',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RM',bat:48,bowl:73},
{n:'Jo Gardner',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:64,bowl:64},
{n:'Rachel Slater',r:'bowler',b:'L',a:'L',bw:'seam',bt:'LF',bat:40,bowl:72}
]
},
{
code:'SB',id:'sse',name:'Southern Brave',short:'Brave',city:'Southampton',
ground:'Rose Bowl',stadium:'pierground',strength:0.8,wStrength:0.8,
kit:{shirt:'#00A859',trousers:'#0D221B',accent:'#14264A',trim:'#F7F5EF',design:'hoop',helmet:'#0D221B',cap:'#00A859'},
blurb:'Clinical bowling attack and fearless power on the south coast.',
men:[
{n:'James Vince',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:79,bowl:30,c:1},
{n:'Jamie Smith',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:80,bowl:30,k:1},
{n:'Tristan Stubbs',r:'batter',b:'R',a:'R',bw:'offspin',bt:'OB',bat:82,bowl:48},
{n:'David Miller',r:'batter',b:'L',a:'R',bw:null,bt:null,bat:84,bowl:30},
{n:'Marcus Stoinis',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:79,bowl:74},
{n:'Moeen Ali',r:'allrounder',b:'L',a:'R',bw:'offspin',bt:'OB',bat:76,bowl:74},
{n:'Chris Jordan',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:56,bowl:79},
{n:'Jofra Archer',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:48,bowl:86},
{n:'Adil Rashid',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:46,bowl:85},
{n:'Luke Wood',r:'bowler',b:'L',a:'L',bw:'fast',bt:'LF',bat:42,bowl:77},
{n:'Tymal Mills',r:'bowler',b:'R',a:'L',bw:'fast',bt:'LF',bat:34,bowl:78},
{n:'Leus du Plooy',r:'batter',b:'L',a:'L',bw:null,bt:null,bat:74,bowl:30},
{n:'Laurie Evans',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:75,bowl:30},
{n:'Craig Overton',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RFM',bat:54,bowl:75}
],
women:[
{n:'Laura Wolvaardt',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:86,bowl:30},
{n:'Maia Bouchier',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:79,bowl:30},
{n:'Jemimah Rodrigues',r:'batter',b:'R',a:'R',bw:'offspin',bt:'OB',bat:81,bowl:44},
{n:'Lizelle Lee',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:80,bowl:30,k:1},
{n:'Georgia Adams',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:73,bowl:70,c:1},
{n:'Sophie Molineux',r:'allrounder',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:66,bowl:81},
{n:'Freya Kemp',r:'allrounder',b:'L',a:'L',bw:'seam',bt:'LF',bat:70,bowl:74},
{n:'Sarah Glenn',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:46,bowl:80},
{n:'Lauren Bell',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RFM',bat:36,bowl:81},
{n:'Issy Wong',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:46,bowl:77},
{n:'Chloe Tryon',r:'allrounder',b:'R',a:'L',bw:'offspin',bt:'SLA',bat:74,bowl:68},
{n:'Rhianna Southby',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:68,bowl:30},
{n:'Kaleah Moore',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RM',bat:38,bowl:69},
{n:'Tilly Corteen-Coleman',r:'bowler',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:38,bowl:70}
]
},
{
code:'SRL',id:'npc',name:'SunRisers Leeds',short:'SunRisers',city:'Leeds',
ground:'Headingley',stadium:'viaductground',strength:0.8,wStrength:0.81,
kit:{shirt:'#F26522',trousers:'#19130E',accent:'#1E242B',trim:'#F7B538',design:'fade',helmet:'#19130E',cap:'#F26522'},
blurb:'High-octane scoring and fierce pace at Headingley.',
men:[
{n:'Zak Crawley',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:78,bowl:30},
{n:'Ryan Rickelton',r:'keeper',b:'L',a:'L',bw:null,bt:null,bat:81,bowl:30,k:1},
{n:'Harry Brook',r:'batter',b:'R',a:'R',bw:'seam',bt:'RM',bat:86,bowl:42,c:1},
{n:'Mitchell Marsh',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:82,bowl:72},
{n:'Dan Lawrence',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:75,bowl:58},
{n:'Abrar Ahmed',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:34,bowl:80},
{n:'Brydon Carse',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:58,bowl:79},
{n:'Matthew Potts',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RFM',bat:46,bowl:77},
{n:'Nathan Ellis',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RFM',bat:42,bowl:80},
{n:'Ben Stokes',r:'allrounder',b:'L',a:'R',bw:'fast',bt:'RFM',bat:80,bowl:76},
{n:'Adam Hose',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:74,bowl:30},
{n:'Jordan Clark',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:64,bowl:73},
{n:'Callum Parkinson',r:'bowler',b:'R',a:'L',bw:'offspin',bt:'SLA',bat:40,bowl:74},
{n:'Dillon Pennington',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:38,bowl:74}
],
women:[
{n:'Phoebe Litchfield',r:'batter',b:'L',a:'L',bw:null,bt:null,bat:83,bowl:30},
{n:'Lauren Winfield-Hill',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:75,bowl:30,k:1},
{n:'Bryony Smith',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:74,bowl:68},
{n:'Annabel Sutherland',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:80,bowl:82,c:1},
{n:'Deepti Sharma',r:'allrounder',b:'L',a:'R',bw:'offspin',bt:'OB',bat:74,bowl:83},
{n:'Jess Jonassen',r:'allrounder',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:68,bowl:81},
{n:'Dani Gibson',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:70,bowl:72},
{n:'Kate Cross',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RFM',bat:44,bowl:78},
{n:'Linsey Smith',r:'bowler',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:42,bowl:77},
{n:'Grace Ballinger',r:'bowler',b:'L',a:'L',bw:'seam',bt:'LF',bat:40,bowl:72},
{n:'Marie Kelly',r:'batter',b:'R',a:'R',bw:'offspin',bt:'OB',bat:69,bowl:48},
{n:'Bess Heath',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:71,bowl:30},
{n:'Lucy Higham',r:'bowler',b:'R',a:'R',bw:'offspin',bt:'OB',bat:48,bowl:72},
{n:'Davina Perrin',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:70,bowl:30}
]
},
{
code:'TR',id:'nar',name:'Trent Rockets',short:'Rockets',city:'Nottingham',
ground:'Trent Bridge',stadium:'forestground',strength:0.8,wStrength:0.82,
kit:{shirt:'#FCD800',trousers:'#141414',accent:'#C8102E',trim:'#141414',design:'chevron',helmet:'#141414',cap:'#FCD800'},
blurb:'Boundary-packed innings and relentless scoring at Trent Bridge.',
men:[
{n:'Ben Duckett',r:'batter',b:'L',a:'R',bw:null,bt:null,bat:82,bowl:30},
{n:'Finn Allen',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:81,bowl:30},
{n:'Tom Banton',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:78,bowl:30,k:1},
{n:'Tim David',r:'batter',b:'R',a:'R',bw:'offspin',bt:'OB',bat:83,bowl:42},
{n:'Sam Billings',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:76,bowl:30},
{n:'Lewis Gregory',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:66,bowl:75,c:1},
{n:'Mitchell Santner',r:'allrounder',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:68,bowl:82},
{n:'Matt Henry',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RFM',bat:46,bowl:82},
{n:'Mohammad Amir',r:'bowler',b:'L',a:'L',bw:'fast',bt:'LF',bat:40,bowl:81},
{n:'Luke Wood',r:'bowler',b:'L',a:'L',bw:'fast',bt:'LF',bat:42,bowl:77},
{n:'Sam Cook',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RFM',bat:38,bowl:76},
{n:'Calvin Harrison',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:44,bowl:73},
{n:'Alex Hales',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:80,bowl:30},
{n:'John Turner',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:36,bowl:75}
],
women:[
{n:'Beth Mooney',r:'keeper',b:'L',a:'L',bw:null,bt:null,bat:86,bowl:30,k:1},
{n:'Sophia Dunkley',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:79,bowl:32},
{n:'Nat Sciver-Brunt',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:88,bowl:80,c:1},
{n:'Ashleigh Gardner',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:82,bowl:83},
{n:'Suzie Bates',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:78,bowl:60},
{n:'Bess Heath',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:72,bowl:30},
{n:'Georgia Adams',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:72,bowl:70},
{n:'Kim Garth',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RFM',bat:56,bowl:80},
{n:'Kirstie Gordon',r:'bowler',b:'R',a:'L',bw:'offspin',bt:'SLA',bat:42,bowl:76},
{n:'Katie Levick',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:38,bowl:75},
{n:'Grace Scrivens',r:'allrounder',b:'L',a:'R',bw:'offspin',bt:'OB',bat:70,bowl:68},
{n:'Heather Graham',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:66,bowl:73},
{n:'Alexa Stonehouse',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RM',bat:40,bowl:70},
{n:'Josie Groves',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:38,bowl:71}
]
},
{
code:'WF',id:'wfl',name:'Welsh Fire',short:'Fire',city:'Cardiff',
ground:'Sophia Gardens',stadium:'grand',strength:0.79,wStrength:0.78,
kit:{shirt:'#D7141A',trousers:'#23090E',accent:'#1F8A4C',trim:'#F5F5F2',design:'sash',helmet:'#23090E',cap:'#D7141A'},
blurb:'Proud, fiery powerplay attack lighting up Cardiff.',
men:[
{n:'Phil Salt',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:84,bowl:30,k:1},
{n:'Tom Kohler-Cadmore',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:77,bowl:30},
{n:'Joe Root',r:'batter',b:'R',a:'R',bw:'offspin',bt:'OB',bat:86,bowl:58,c:1},
{n:'Rachin Ravindra',r:'allrounder',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:81,bowl:68},
{n:'Matthew Short',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:79,bowl:64},
{n:'Jordan Cox',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:76,bowl:30},
{n:'Marco Jansen',r:'allrounder',b:'R',a:'L',bw:'fast',bt:'LF',bat:64,bowl:82},
{n:'Chris Woakes',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:62,bowl:80},
{n:'Lockie Ferguson',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:36,bowl:83},
{n:'Matt Henry',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RFM',bat:44,bowl:81},
{n:'Benny Howell',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RM',bat:62,bowl:73},
{n:'Mason Crane',r:'bowler',b:'R',a:'R',bw:'legspin',bt:'LB',bat:36,bowl:73},
{n:'David Payne',r:'bowler',b:'R',a:'L',bw:'seam',bt:'LF',bat:40,bowl:76},
{n:'Stephen Eskinazi',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:73,bowl:30}
],
women:[
{n:'Sophie Devine',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:83,bowl:75,c:1},
{n:'Georgia Voll',r:'batter',b:'R',a:'R',bw:null,bt:null,bat:77,bowl:32},
{n:'Sarah Bryce',r:'keeper',b:'R',a:'R',bw:null,bt:null,bat:74,bowl:30,k:1},
{n:'Heather Graham',r:'allrounder',b:'R',a:'R',bw:'seam',bt:'RFM',bat:68,bowl:74},
{n:'Freya Kemp',r:'allrounder',b:'L',a:'L',bw:'seam',bt:'LF',bat:70,bowl:73},
{n:'Georgia Wareham',r:'allrounder',b:'R',a:'R',bw:'legspin',bt:'LB',bat:64,bowl:81},
{n:'Fi Morris',r:'allrounder',b:'R',a:'R',bw:'offspin',bt:'OB',bat:64,bowl:70},
{n:'Sophia Smale',r:'bowler',b:'L',a:'L',bw:'offspin',bt:'SLA',bat:40,bowl:74},
{n:'Shabnim Ismail',r:'bowler',b:'R',a:'R',bw:'fast',bt:'RF',bat:38,bowl:83},
{n:'Freya Davies',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RFM',bat:40,bowl:74},
{n:'Katie George',r:'allrounder',b:'L',a:'L',bw:'seam',bt:'LF',bat:62,bowl:69},
{n:'Phoebe Franklin',r:'batter',b:'R',a:'R',bw:'seam',bt:'RM',bat:68,bowl:58},
{n:'Claire Nicholas',r:'bowler',b:'R',a:'R',bw:'offspin',bt:'OB',bat:42,bowl:71},
{n:'Beth Langston',r:'bowler',b:'R',a:'R',bw:'seam',bt:'RM',bat:42,bowl:72}
]
}
];

function surnameOf(full){
var parts=String(full||'').trim().split(/\s+/);
return parts[parts.length-1].toUpperCase();
}
function normRealName(s){
return String(s||'').toLowerCase().replace(/['’-]/g,'').replace(/\s+/g,' ').trim();
}
function lookupReal(name,women){
var R=TC.RealData;
if(!R)return null;
var pool=women?(typeof R.women==='function'&&R.women()&&R.women().nations):R.nations;
if(!pool)return null;
var target=String(name||'').trim().toLowerCase(),nt=normRealName(name);
var codes=Object.keys(pool);
for(var i=0;i<codes.length;i++){
var arr=pool[codes[i]]&&pool[codes[i]].players;
if(!arr)continue;
for(var j=0;j<arr.length;j++){
var p=arr[j],pn=String(p.name||'').toLowerCase();
if(pn===target||normRealName(pn)===nt)return p;
}
}
return null;
}
function synthPlayer(spec,teamCode,idx,women){
var Dt=D(),sk=['#F7DECE','#E9C3A8','#D8A985','#C28B63','#A66E49','#7C4B2E'];
var hc=['#1A1410','#2B2017','#4A3525','#6B4C32','#8A6B46'];
var si=(teamCode.charCodeAt(0)*7+idx*5)%sk.length;
var hi=(teamCode.charCodeAt(1||0)*11+idx*3)%hc.length;
var real=lookupReal(spec.n,women);
if(real&&Dt&&typeof Dt.realPlayer==='function'){
var rp=Dt.realPlayer(real);
delete rp.keeper;delete rp.captain;
if(spec.k)rp.keeper=true;
if(spec.c)rp.captain=true;
if(women)rp.gender='f';
return rp;
}
var bat=spec.bat||68,bowl=spec.bowl||40;
var p={
id:'h100-'+(women?'w-':'')+teamCode.toLowerCase()+'-'+idx,
name:spec.n,
short:surnameOf(spec.n),
nation:'ENG',
role:spec.r||'batter',
bat:spec.b||'R',
arm:spec.a||'R',
bowl:spec.bw||null,
bowlType:spec.bt||null,
ratings:{
bat:{timing:bat,power:Math.min(95,bat+2),placement:Math.max(40,bat-2),vsPace:bat,vsSpin:Math.max(40,bat-1),temperament:Math.max(45,bat-3)},
bowl:{accuracy:bowl,pace:spec.bw==='fast'?Math.min(94,bowl+5):spec.bw==='seam'?bowl:44,movement:bowl,variation:Math.max(38,bowl-1),stamina:Math.max(52,bowl)},
field:{catching:68+(idx%14)}
},
look:{
skin:sk[si],height:women?0.94:1.0,build:spec.r==='bowler'?'thin':'average',
headShape:idx%3===0?'round':'long',
hair:women?(idx%2?'ponytail':'bob'):(idx%2?'short':'sidepart'),
hairColor:hc[hi],brows:'thick',
eyes:{size:1,lid:0.46,pupil:0.26,bloodshot:0,bags:0.25},
facialHair:women?'none':(idx%3===0?'stubble':'none'),
glasses:'none',headwear:'none',mouth:'flat'
}
};
if(spec.k)p.keeper=true;
if(spec.c)p.captain=true;
if(women)p.gender='f';
return p;
}
function findHundredMeta(code){
for(var i=0;i<HUNDRED_TEAMS.length;i++)if(HUNDRED_TEAMS[i].code===code)return HUNDRED_TEAMS[i];
return null;
}
function hundredTeam(id){
var m=H100_RE.exec(String(id||'')),Dt=D();
if(!m|| !Dt||typeof Dt.makeTeam!=='function')return null;
var stamp=rosterStamp();
if(H_BUILT.stamp!==stamp)H_BUILT={stamp:stamp,t:{}};
if(H_BUILT.t[id]!==undefined)return H_BUILT.t[id];
var women=m[1]==='W',meta=findHundredMeta(m[2]);
if(!meta)return null;
var list=women?meta.women:meta.men;
var players=list.map(function(sp,idx){return synthPlayer(sp,meta.code,idx,women);});
// Disambiguate duplicate surnames inside the squad (e.g. S CURRAN / T CURRAN)
var counts={};
players.forEach(function(p){var k=p.short;counts[k]=(counts[k]||0)+1;});
players.forEach(function(p){
if(counts[p.short]>1){
var first=String(p.name||'').trim().charAt(0).toUpperCase();
if(first)p.short=first+' '+p.short;
}
});
var nm=meta.name+(women?' Women':'');
var sh=meta.short+(women?' W':'');
var out=Dt.makeTeam(id,nm,sh,meta.blurb,Object.assign({},meta.kit),players);
out.abbr=meta.code+(women?' W':'');
out.city=meta.city;
out.ground=meta.ground;
out.stadium=meta.stadium;
out.league='hat';
out.franchise=true;
out.nation='ENG';
if(women)out.women=true;
H_BUILT.t[id]=out;
return out;
}
function franchiseSides(){
return HUNDRED_TEAMS.map(function(t){
return{
id:'H100-'+t.code,name:t.name,short:t.short,abbr:t.code,flag:null,
kit:t.kit,stadium:t.stadium,ground:t.ground,city:t.city,league:'hat',
strength:t.strength,set:'franchises',franchise:true
};
});
}
function hundredWomenSides(){
return HUNDRED_TEAMS.map(function(t){
return{
id:'H100W-'+t.code,name:t.name+' Women',short:t.short+' W',abbr:t.code+' W',flag:null,
kit:t.kit,stadium:t.stadium,ground:t.ground,city:t.city,league:'hat',
strength:t.wStrength,set:'hundred-w',franchise:true,women:true
};
});
}

/* ============================================================
   2026 FRANCHISE LEAGUES (IPL, PSL, BBL, SA20, CPL, ILT20)
   Every squad uses TC.RealData profiles via lookupReal() where
   available, with calibrated domestic specialist fallbacks.
   ============================================================ */
function pl(n,r,b,a,bw,bt,bat,bowl,k,c){
var o={n:n,r:r,b:b,a:a,bw:bw||null,bt:bt||null,bat:bat,bowl:bowl};
if(k)o.k=1;if(c)o.c=1;return o;
}
var LG_RE=/^LG-([A-Z0-9]+)-([A-Z0-9]+)$/;
var LG_BUILT={stamp:null,t:{}};

var LEAGUE_DEFS=[
{
id:'IPL',pdId:'tpl',name:'Indian Premier League',short:'IPL 2026',season:'2026',nation:'IND',format:'T20',
blurb:'Ten franchises, India\'s biggest T20 stage. 2026 squads.',
teams:[
{code:'CSK',name:'Chennai Super Kings',short:'CSK',city:'Chennai',ground:'M. A. Chidambaram Stadium',stadium:'marina',strength:0.84,
kit:{shirt:'#F9CD05',trousers:'#1B2A55',accent:'#1B3E8A',trim:'#0F5257',design:'sides',helmet:'#1B2A55',cap:'#F9CD05'},
blurb:'Five-time champions built around composure and spin at Chepauk.',
squad:[
pl('Ruturaj Gaikwad','batter','R','R',null,null,84,30,0,1),
pl('Ayush Mhatre','batter','R','R',null,null,74,30),
pl('Sanju Samson','keeper','R','R',null,null,83,30,1,0),
pl('Dewald Brevis','batter','R','R','legspin','LB',79,52),
pl('Shivam Dube','allrounder','L','R','seam','RM',81,64),
pl('Sarfaraz Khan','batter','R','R',null,null,75,30),
pl('MS Dhoni','keeper','R','R',null,null,78,30),
pl('Jamie Overton','allrounder','R','R','fast','RF',66,77),
pl('Matthew Short','allrounder','R','R','offspin','OB',79,64),
pl('Noor Ahmad','bowler','R','L','legspin','LAC',38,84),
pl('Khaleel Ahmed','bowler','R','L','fast','LF',34,80),
pl('Nathan Ellis','bowler','R','R','seam','RFM',42,81),
pl('Matt Henry','bowler','R','R','fast','RFM',44,82),
pl('Akeal Hosein','bowler','L','L','offspin','SLA',52,79)
]},
{code:'MI',name:'Mumbai Indians',short:'Mumbai',city:'Mumbai',ground:'Wankhede Stadium',stadium:'seawall',strength:0.86,
kit:{shirt:'#0B4F8A',trousers:'#06223D',accent:'#F7D21E',trim:'#2CE0D4',design:'chevron',helmet:'#06223D',cap:'#0B4F8A'},
blurb:'Heavyweight trophy hunters thriving under the Wankhede lights.',
squad:[
pl('Rohit Sharma','batter','R','R',null,null,85,30),
pl('Quinton de Kock','keeper','L','L',null,null,83,30,1,0),
pl('Suryakumar Yadav','batter','R','R',null,null,89,30),
pl('Tilak Varma','batter','L','R','offspin','OB',82,48),
pl('Hardik Pandya','allrounder','R','R','fast','RFM',81,79,0,1),
pl('Sherfane Rutherford','batter','L','R','seam','RM',78,48),
pl('Naman Dhir','allrounder','R','R','offspin','OB',74,58),
pl('Mitchell Santner','allrounder','L','L','offspin','SLA',66,82),
pl('Will Jacks','allrounder','R','R','offspin','OB',81,66),
pl('Shardul Thakur','allrounder','R','R','seam','RFM',62,76),
pl('Jasprit Bumrah','bowler','R','R','fast','RF',36,94),
pl('Trent Boult','bowler','R','L','fast','LF',38,86),
pl('Deepak Chahar','bowler','R','R','seam','RFM',52,78),
pl('Allah Ghazanfar','bowler','R','R','offspin','OB',34,78)
]},
{code:'RCB',name:'Royal Challengers Bengaluru',short:'RCB',city:'Bengaluru',ground:'M. Chinnaswamy Stadium',stadium:'gardencity',strength:0.84,
kit:{shirt:'#C8102E',trousers:'#121418',accent:'#152238',trim:'#E2B84A',design:'halves',helmet:'#121418',cap:'#C8102E'},
blurb:'Superstar strokeplay chasing big totals at the Chinnaswamy.',
squad:[
pl('Virat Kohli','batter','R','R',null,null,91,30),
pl('Phil Salt','keeper','R','R',null,null,84,30,1,0),
pl('Devdutt Padikkal','batter','L','L',null,null,78,30),
pl('Rajat Patidar','batter','R','R',null,null,83,30,0,1),
pl('Venkatesh Iyer','allrounder','L','R','seam','RM',80,60),
pl('Jitesh Sharma','keeper','R','R',null,null,78,30),
pl('Tim David','batter','R','R','offspin','OB',83,42),
pl('Krunal Pandya','allrounder','L','L','offspin','SLA',71,76),
pl('Romario Shepherd','allrounder','R','R','seam','RFM',68,75),
pl('Jacob Bethell','allrounder','L','L','offspin','SLA',77,62),
pl('Bhuvneshwar Kumar','bowler','R','R','seam','RFM',48,82),
pl('Josh Hazlewood','bowler','L','R','fast','RFM',34,86),
pl('Yash Dayal','bowler','R','L','fast','LF',34,78),
pl('Suyash Sharma','bowler','R','R','legspin','LB',32,76)
]},
{code:'KKR',name:'Kolkata Knight Riders',short:'KKR',city:'Kolkata',ground:'Eden Gardens',stadium:'riverside',strength:0.83,
kit:{shirt:'#3B2063',trousers:'#1A0E2E',accent:'#F2C230',trim:'#F5F5F2',design:'sash',helmet:'#1A0E2E',cap:'#3B2063'},
blurb:'Mystery spin and fearless power hitting at Eden Gardens.',
squad:[
pl('Finn Allen','batter','R','R',null,null,81,30),
pl('Sunil Narine','allrounder','L','R','offspin','OB',76,86),
pl('Ajinkya Rahane','batter','R','R',null,null,79,30,0,1),
pl('Angkrish Raghuvanshi','batter','R','R',null,null,76,30),
pl('Rinku Singh','batter','L','R',null,null,83,30),
pl('Tim Seifert','keeper','R','R',null,null,78,30,1,0),
pl('Cameron Green','allrounder','R','R','fast','RFM',81,77),
pl('Rachin Ravindra','allrounder','L','L','offspin','SLA',80,68),
pl('Ramandeep Singh','allrounder','R','R','seam','RM',72,62),
pl('Varun Chakaravarthy','bowler','R','R','legspin','LB',34,87),
pl('Harshit Rana','bowler','R','R','fast','RF',44,81),
pl('Matheesha Pathirana','bowler','R','R','fast','RF',30,84),
pl('Vaibhav Arora','bowler','R','R','seam','RFM',38,77),
pl('Akash Deep','bowler','R','R','fast','RF',42,79)
]},
{code:'SRH',name:'Sunrisers Hyderabad',short:'SRH',city:'Hyderabad',ground:'Rajiv Gandhi Stadium',stadium:'lakeside',strength:0.83,
kit:{shirt:'#F26522',trousers:'#14161A',accent:'#16181D',trim:'#F7B538',design:'chevron',helmet:'#14161A',cap:'#F26522'},
blurb:'Explosive openers and lethal seamers led by Pat Cummins.',
squad:[
pl('Travis Head','batter','L','R','offspin','OB',88,48),
pl('Abhishek Sharma','allrounder','L','L','offspin','SLA',84,64),
pl('Ishan Kishan','keeper','L','L',null,null,81,30,1,0),
pl('Heinrich Klaasen','keeper','R','R',null,null,87,30),
pl('Nitish Kumar Reddy','allrounder','R','R','seam','RM',78,70),
pl('Liam Livingstone','allrounder','R','R','legspin','LB',81,66),
pl('Kamindu Mendis','allrounder','L','R','offspin','OB',77,64),
pl('Pat Cummins','bowler','R','R','fast','RF',56,87,0,1),
pl('Harshal Patel','bowler','R','R','seam','RFM',50,81),
pl('Brydon Carse','bowler','R','R','fast','RF',56,79),
pl('Jaydev Unadkat','bowler','R','L','seam','LF',40,76),
pl('Eshan Malinga','bowler','L','R','fast','RF',32,76),
pl('Shivam Mavi','bowler','R','R','fast','RF',44,75)
]},
{code:'RR',name:'Rajasthan Royals',short:'RR',city:'Jaipur',ground:'Sawai Mansingh Stadium',stadium:'grand',strength:0.81,
kit:{shirt:'#EA1A85',trousers:'#182B5A',accent:'#1B47A8',trim:'#F7F5EF',design:'yoke',helmet:'#182B5A',cap:'#EA1A85'},
blurb:'Bold young batting blended with championship experience.',
squad:[
pl('Yashasvi Jaiswal','batter','L','R',null,null,86,30),
pl('Vaibhav Suryavanshi','batter','L','L',null,null,74,30),
pl('Riyan Parag','allrounder','R','R','legspin','LB',80,58,0,1),
pl('Dhruv Jurel','keeper','R','R',null,null,79,30,1,0),
pl('Shimron Hetmyer','batter','L','R',null,null,80,30),
pl('Ravindra Jadeja','allrounder','L','L','offspin','SLA',78,83),
pl('Shubham Dubey','batter','L','R',null,null,72,30),
pl('Jofra Archer','bowler','R','R','fast','RF',48,86),
pl('Yuzvendra Chahal','bowler','R','R','legspin','LB',32,83),
pl('Sandeep Sharma','bowler','R','R','seam','RM',36,78),
pl('Maheesh Theekshana','bowler','R','R','offspin','OB',38,80),
pl('Tushar Deshpande','bowler','L','R','fast','RFM',34,76),
pl('Fazalhaq Farooqi','bowler','R','L','fast','LF',32,80)
]},
{code:'DC',name:'Delhi Capitals',short:'DC',city:'Delhi',ground:'Arun Jaitley Stadium',stadium:'openbook',strength:0.81,
kit:{shirt:'#17479E',trousers:'#0A1E44',accent:'#EF1B23',trim:'#F7F5EF',design:'stripes',helmet:'#0A1E44',cap:'#17479E'},
blurb:'Sharp spin control and fearless top-order intent in Delhi.',
squad:[
pl('KL Rahul','keeper','R','R',null,null,85,30,1,0),
pl('Jake Fraser-McGurk','batter','R','R',null,null,79,30),
pl('Abishek Porel','keeper','L','L',null,null,75,30),
pl('Nitish Rana','batter','L','R','offspin','OB',78,52),
pl('Tristan Stubbs','batter','R','R','offspin','OB',82,48),
pl('Axar Patel','allrounder','L','L','offspin','SLA',76,84,0,1),
pl('Ashutosh Sharma','batter','R','R',null,null,75,30),
pl('Mitchell Starc','bowler','L','L','fast','LF',48,87),
pl('Kuldeep Yadav','bowler','L','L','legspin','LAC',36,87),
pl('T Natarajan','bowler','L','L','seam','LF',32,79),
pl('Mukesh Kumar','bowler','R','R','seam','RFM',34,77),
pl('Mohit Sharma','bowler','R','R','seam','RFM',36,76),
pl('Sameer Rizvi','batter','R','R',null,null,72,30)
]},
{code:'LSG',name:'Lucknow Super Giants',short:'LSG',city:'Lucknow',ground:'BRSABV Ekana Stadium',stadium:'gardencity',strength:0.82,
kit:{shirt:'#00AEEF',trousers:'#1B2D60',accent:'#F26B1D',trim:'#F7F5EF',design:'sides',helmet:'#1B2D60',cap:'#00AEEF'},
blurb:'Dynamic leadership with explosive middle-order finishing.',
squad:[
pl('Mitchell Marsh','allrounder','R','R','seam','RFM',82,70),
pl('Aiden Markram','allrounder','R','R','offspin','OB',82,60),
pl('Rishabh Pant','keeper','L','R',null,null,85,30,1,1),
pl('Nicholas Pooran','keeper','L','L',null,null,86,30),
pl('David Miller','batter','L','R',null,null,83,30),
pl('Ayush Badoni','batter','R','R','offspin','OB',75,46),
pl('Abdul Samad','batter','R','R','legspin','LB',73,44),
pl('Shahbaz Ahmed','allrounder','L','L','offspin','SLA',68,74),
pl('Mohammed Shami','bowler','R','R','fast','RF',42,86),
pl('Ravi Bishnoi','bowler','R','R','legspin','LB',36,83),
pl('Mayank Yadav','bowler','R','R','fast','RF',32,82),
pl('Avesh Khan','bowler','R','R','fast','RF',38,79),
pl('Mohsin Khan','bowler','L','L','fast','LF',36,78)
]},
{code:'GT',name:'Gujarat Titans',short:'GT',city:'Ahmedabad',ground:'Narendra Modi Stadium',stadium:'crater',strength:0.83,
kit:{shirt:'#0C1528',trousers:'#141C30',accent:'#E2B23A',trim:'#4CC9F0',design:'chevron',helmet:'#0C1528',cap:'#141C30'},
blurb:'Classical top order paired with world-class spin and seam.',
squad:[
pl('Shubman Gill','batter','R','R',null,null,87,30,0,1),
pl('Sai Sudharsan','batter','L','R',null,null,84,30),
pl('Jos Buttler','keeper','R','R',null,null,87,30,1,0),
pl('Glenn Phillips','allrounder','R','R','offspin','OB',80,62),
pl('Rahul Tewatia','allrounder','L','R','legspin','LB',74,64),
pl('Shahrukh Khan','batter','R','R',null,null,74,30),
pl('Washington Sundar','allrounder','L','R','offspin','OB',71,79),
pl('Rashid Khan','bowler','R','R','legspin','LB',60,91),
pl('Kagiso Rabada','bowler','L','R','fast','RF',42,86),
pl('Mohammed Siraj','bowler','R','R','fast','RF',38,83),
pl('Prasidh Krishna','bowler','R','R','fast','RF',34,80),
pl('R Sai Kishore','bowler','L','L','offspin','SLA',40,78),
pl('Gerald Coetzee','bowler','R','R','fast','RF',48,80)
]},
{code:'PBKS',name:'Punjab Kings',short:'PBKS',city:'Mohali',ground:'Maharaja Yadavindra Stadium',stadium:'mustard',strength:0.82,
kit:{shirt:'#B5192E',trousers:'#280B10',accent:'#E2B23A',trim:'#F5F5F2',design:'fade',helmet:'#280B10',cap:'#B5192E'},
blurb:'High-tempo batting order led by Shreyas Iyer and Stoinis.',
squad:[
pl('Prabhsimran Singh','keeper','R','R',null,null,79,30,1,0),
pl('Priyansh Arya','batter','L','R',null,null,75,30),
pl('Shreyas Iyer','batter','R','R',null,null,84,30,0,1),
pl('Josh Inglis','keeper','R','R',null,null,80,30),
pl('Nehal Wadhera','batter','L','R',null,null,76,30),
pl('Marcus Stoinis','allrounder','R','R','seam','RM',80,74),
pl('Shashank Singh','batter','R','R',null,null,78,30),
pl('Marco Jansen','allrounder','R','L','fast','LF',64,83),
pl('Azmatullah Omarzai','allrounder','R','R','seam','RFM',72,77),
pl('Arshdeep Singh','bowler','L','L','fast','LF',38,86),
pl('Lockie Ferguson','bowler','R','R','fast','RF',36,83),
pl('Harpreet Brar','bowler','L','L','offspin','SLA',52,75),
pl('Xavier Bartlett','bowler','R','R','seam','RFM',44,78)
]}
]
},
{
id:'PSL',pdId:'sup',name:'Pakistan Super League',short:'PSL 2026',season:'2026',nation:'PAK',format:'T20',formatDesc:'ROUND ROBIN · PSL PLAYOFFS',
blurb:'Season 11 with 8 franchises including Hyderabad Kingsmen & Rawalpindiz. Round Robin + PSL Playoffs.',
teams:[
{code:'PZ',name:'Peshawar Zalmi',short:'Zalmi',city:'Peshawar',ground:'Arbab Niaz Stadium',stadium:'oldbazaar',strength:0.82,
kit:{shirt:'#F7D21E',trousers:'#141414',accent:'#141414',trim:'#F26522',design:'chevron',helmet:'#141414',cap:'#F7D21E'},
blurb:'Reigning PSL champions powered by Babar Azam and electric energy.',
squad:[
pl('Babar Azam','batter','R','R',null,null,87,30,0,1),
pl('Mohammad Haris','keeper','R','R',null,null,78,30,1,0),
pl('James Vince','batter','R','R',null,null,79,30),
pl('Kusal Mendis','keeper','R','R',null,null,80,30),
pl('Abdul Samad','batter','R','R','legspin','LB',74,44),
pl('Iftikhar Ahmed','allrounder','R','R','offspin','OB',76,66),
pl('Michael Bracewell','allrounder','L','R','offspin','OB',76,74),
pl('Aaron Hardie','allrounder','R','R','seam','RFM',74,74),
pl('Aamir Jamal','allrounder','R','R','fast','RFM',66,76),
pl('Mirza Tahir Baig','batter','R','R',null,null,71,30),
pl('Sufiyan Muqeem','bowler','L','L','legspin','LAC',36,78),
pl('Nahid Rana','bowler','R','R','fast','RF',32,79),
pl('Ali Raza','bowler','R','R','fast','RF',34,74),
pl('Luke Wood','bowler','L','L','fast','LF',40,77)
]},
{code:'HK',name:'Hyderabad Kingsmen',short:'Kingsmen',city:'Hyderabad',ground:'Niaz Stadium',stadium:'westville',strength:0.79,
kit:{shirt:'#18181C',trousers:'#7A0A18',accent:'#D4A82A',trim:'#F5F5F2',design:'sash',helmet:'#18181C',cap:'#7A0A18'},
blurb:'Bold new PSL finalists built on fearless young firepower.',
squad:[
pl('Saim Ayub','allrounder','L','R','offspin','OB',82,64),
pl('Marnus Labuschagne','batter','R','R','legspin','LB',81,52,0,1),
pl('Usman Khan','keeper','R','R',null,null,77,30,1,0),
pl('Maaz Sadaqat','allrounder','L','L','offspin','SLA',71,68),
pl('Tayyab Tahir','batter','R','R',null,null,74,30),
pl('Haseebullah Khan','keeper','L','L',null,null,72,30),
pl('Agha Salman','allrounder','R','R','offspin','OB',78,66),
pl('Mohammad Hasnain','bowler','R','R','fast','RF',34,77),
pl('Akif Javed','bowler','L','L','fast','LF',34,74),
pl('Faisal Akram','bowler','L','L','legspin','LAC',34,73),
pl('Ihsanullah','bowler','R','R','fast','RF',32,78),
pl('Shahnawaz Dahani','bowler','R','R','fast','RF',32,74),
pl('Dawid Malan','batter','L','R',null,null,79,30),
pl('Riley Meredith','bowler','R','R','fast','RF',32,78)
]},
{code:'IU',name:'Islamabad United',short:'United',city:'Islamabad',ground:'Rawalpindi Cricket Stadium',stadium:'starring',strength:0.81,
kit:{shirt:'#D91E26',trousers:'#0B1633',accent:'#F2A900',trim:'#F5F5F2',design:'yoke',helmet:'#0B1633',cap:'#D91E26'},
blurb:'Three-time winners packed with all-round tactical depth.',
squad:[
pl('Devon Conway','batter','L','R',null,null,83,30),
pl('Andries Gous','keeper','R','R',null,null,76,30,1,0),
pl('Mark Chapman','batter','L','L','offspin','SLA',78,48),
pl('Haider Ali','batter','R','R',null,null,74,30),
pl('Shadab Khan','allrounder','R','R','legspin','LB',77,80,0,1),
pl('Faheem Ashraf','allrounder','L','R','seam','RFM',68,75),
pl('Imad Wasim','allrounder','L','L','offspin','SLA',72,78),
pl('Azam Khan','keeper','R','R',null,null,76,30),
pl('Mohammad Wasim Jr','bowler','R','R','fast','RF',48,79),
pl('Shamar Joseph','bowler','R','R','fast','RF',36,81),
pl('Richard Gleeson','bowler','R','R','fast','RF',32,76),
pl('Salman Irshad','bowler','R','R','fast','RF',34,74),
pl('Matthew Short','allrounder','R','R','offspin','OB',79,64),
pl('Ben Dwarshuis','allrounder','L','L','fast','LF',54,78)
]},
{code:'KK',name:'Karachi Kings',short:'Kings',city:'Karachi',ground:'National Bank Stadium',stadium:'seaview',strength:0.8,
kit:{shirt:'#1434C4',trousers:'#0A1428',accent:'#D41B2C',trim:'#F5F5F2',design:'hoop',helmet:'#0A1428',cap:'#1434C4'},
blurb:'David Warner leads a star-studded Karachi outfit under lights.',
squad:[
pl('David Warner','batter','L','R',null,null,83,30,0,1),
pl('Johnson Charles','keeper','R','R',null,null,77,30,1,0),
pl('Shan Masood','batter','L','R',null,null,77,30),
pl('Tim Seifert','keeper','R','R',null,null,78,30),
pl('Khushdil Shah','allrounder','L','L','offspin','SLA',74,66),
pl('Moeen Ali','allrounder','L','R','offspin','OB',77,74),
pl('Mohammad Nawaz','allrounder','L','L','offspin','SLA',68,75),
pl('Hasan Ali','bowler','R','R','fast','RFM',46,80),
pl('Adam Zampa','bowler','R','R','legspin','LB',36,83),
pl('Mir Hamza','bowler','L','L','seam','LF',34,76),
pl('Abbas Afridi','bowler','R','R','fast','RFM',44,76),
pl('Zahid Mahmood','bowler','R','R','legspin','LB',34,74),
pl('Irfan Khan Niazi','batter','R','R',null,null,74,30),
pl('Arafat Minhas','allrounder','L','L','offspin','SLA',64,72)
]},
{code:'LQ',name:'Lahore Qalandars',short:'Qalandars',city:'Lahore',ground:'Gaddafi Stadium',stadium:'riverside',strength:0.82,
kit:{shirt:'#0E7C3A',trousers:'#082B16',accent:'#D41B2C',trim:'#F5F5F2',design:'fade',helmet:'#082B16',cap:'#0E7C3A'},
blurb:'Relentless express pace from Shaheen Afridi and Haris Rauf.',
squad:[
pl('Fakhar Zaman','batter','L','L',null,null,83,30),
pl('Abdullah Shafique','batter','R','R',null,null,79,30),
pl('Sahibzada Farhan','keeper','R','R',null,null,76,30,1,0),
pl('Sikandar Raza','allrounder','R','R','offspin','OB',80,78),
pl('Dasun Shanaka','allrounder','R','R','seam','RM',75,68),
pl('Jahandad Khan','allrounder','L','L','fast','LF',66,72),
pl('Shaheen Shah Afridi','bowler','L','L','fast','LF',48,88,0,1),
pl('Haris Rauf','bowler','R','R','fast','RF',36,85),
pl('Usama Mir','bowler','R','R','legspin','LB',44,78),
pl('Gudakesh Motie','bowler','L','L','offspin','SLA',48,80),
pl('Ubaid Shah','bowler','R','R','fast','RF',32,74),
pl('Zaman Khan','bowler','R','R','fast','RF',30,78),
pl('Mohammad Naeem','batter','R','R',null,null,73,30),
pl('Asif Afridi','bowler','L','L','offspin','SLA',42,74)
]},
{code:'MS',name:'Multan Sultans',short:'Sultans',city:'Multan',ground:'Multan Cricket Stadium',stadium:'orchard',strength:0.79,
kit:{shirt:'#0D6B4A',trousers:'#08261B',accent:'#4EE0B4',trim:'#E8B83A',design:'chevron',helmet:'#08261B',cap:'#0D6B4A'},
blurb:'Clinical all-rounders thriving in front of roaring Multan crowds.',
squad:[
pl('Ashton Turner','batter','R','R','offspin','OB',78,52,0,1),
pl('Yasir Khan','batter','R','R',null,null,74,30),
pl('Kamran Ghulam','batter','R','R','offspin','SLA',75,48),
pl('Shai Hope','keeper','R','R',null,null,81,30,1,0),
pl('Hussain Talat','allrounder','L','R','seam','RM',74,62),
pl('Chris Jordan','bowler','R','R','fast','RF',56,79),
pl('David Willey','allrounder','L','L','seam','LF',64,77),
pl('Mohammad Ali','bowler','R','R','seam','RFM',34,76),
pl('Usman Qadir','bowler','L','R','legspin','LB',38,73),
pl('Reece Topley','bowler','R','L','fast','LF',34,79),
pl('Michael Neser','allrounder','R','R','seam','RFM',64,78),
pl('Muhammad Amir Khan','bowler','R','R','fast','RF',34,73),
pl('Tayyab Abbas','bowler','R','R','seam','RFM',32,72),
pl('Shahid Aziz','allrounder','R','R','seam','RM',64,71)
]},
{code:'QG',name:'Quetta Gladiators',short:'Gladiators',city:'Quetta',ground:'Bugti Stadium',stadium:'valleyround',strength:0.79,
kit:{shirt:'#5B21B6',trousers:'#230A44',accent:'#F2C230',trim:'#F5F5F2',design:'sash',helmet:'#230A44',cap:'#5B21B6'},
blurb:'Saud Shakeel captains a vibrant spin-and-power Quetta unit.',
squad:[
pl('Saud Shakeel','batter','L','L',null,null,80,30,0,1),
pl('Ben McDermott','keeper','R','R',null,null,78,30,1,0),
pl('Rilee Rossouw','batter','L','R',null,null,81,30),
pl('Kusal Perera','keeper','L','L',null,null,78,30),
pl('Hassan Nawaz','batter','R','R',null,null,74,30),
pl('Tom Curran','allrounder','R','R','seam','RFM',64,77),
pl('Wanindu Hasaranga','allrounder','R','R','legspin','LB',66,84),
pl('Abrar Ahmed','bowler','R','R','legspin','LB',32,83),
pl('Spencer Johnson','bowler','L','L','fast','LF',34,81),
pl('Usman Tariq','bowler','R','R','offspin','OB',34,75),
pl('Mohammad Amir','bowler','L','L','fast','LF',40,81),
pl('Khurram Shahzad','bowler','R','R','seam','RFM',36,75),
pl('Finn Allen','batter','R','R',null,null,80,30),
pl('Kyle Jamieson','bowler','R','R','fast','RF',48,79)
]},
{code:'RDZ',name:'Rawalpindiz',short:'Pindiz',city:'Rawalpindi',ground:'Rawalpindi Cricket Stadium',stadium:'starring',strength:0.8,
kit:{shirt:'#1D3B8B',trousers:'#0A1428',accent:'#F2C230',trim:'#F5F5F2',design:'sides',helmet:'#0A1428',cap:'#1D3B8B'},
blurb:'New PSL powerhouse led by Mohammad Rizwan and Naseem Shah.',
squad:[
pl('Mohammad Rizwan','keeper','R','R',null,null,86,30,1,1),
pl('Sam Billings','keeper','R','R',null,null,77,30),
pl('Daryl Mitchell','allrounder','R','R','seam','RM',83,64),
pl('Imam-ul-Haq','batter','L','R',null,null,78,30),
pl('Rovman Powell','batter','R','R','seam','RM',80,48),
pl('Mohammad Huraira','batter','R','R',null,null,74,30),
pl('Aamer Yamin','allrounder','R','R','seam','RFM',62,72),
pl('Naseem Shah','bowler','R','R','fast','RF',42,84),
pl('Haris Sohail','batter','L','L',null,null,74,40),
pl('Mehran Mumtaz','bowler','L','L','offspin','SLA',40,73),
pl('Sajid Khan','bowler','R','R','offspin','OB',44,76),
pl('Noman Ali','bowler','L','L','offspin','SLA',42,77),
pl('Mohammad Abbas','bowler','R','R','seam','RM',36,78),
pl('Hunain Shah','bowler','R','R','fast','RF',32,74)
]}
]
},
{
id:'BBL',pdId:'bbf',name:'Big Bash League',short:'BBL 2025-26',season:'2025-26',nation:'AUS',format:'T20',
blurb:'Australia\'s summer T20 spectacle. All 8 BBL|15 franchises.',
teams:[
{code:'SCO',name:'Perth Scorchers',short:'Scorchers',city:'Perth',ground:'Optus Stadium',stadium:'swanbank',strength:0.82,
kit:{shirt:'#FF7A00',trousers:'#14161A',accent:'#16181D',trim:'#F5F5F2',design:'yoke',helmet:'#14161A',cap:'#FF7A00'},
blurb:'BBL|15 champions with relentless pace at Optus Stadium.',
squad:[
pl('Cameron Bancroft','batter','R','R',null,null,76,30),
pl('Stephen Eskinazi','batter','R','R',null,null,74,30),
pl('Mitchell Marsh','allrounder','R','R','seam','RFM',83,72),
pl('Josh Inglis','keeper','R','R',null,null,82,30,1,0),
pl('Ashton Turner','batter','R','R','offspin','OB',79,52,0,1),
pl('Cooper Connolly','allrounder','L','L','offspin','SLA',76,72),
pl('Aaron Hardie','allrounder','R','R','seam','RFM',75,75),
pl('Ashton Agar','allrounder','L','L','offspin','SLA',62,78),
pl('Jhye Richardson','bowler','R','R','fast','RF',48,81),
pl('Jason Behrendorff','bowler','R','L','fast','LF',34,80),
pl('Lance Morris','bowler','R','R','fast','RF',32,79),
pl('Andrew Tye','bowler','R','R','seam','RFM',44,77)
]},
{code:'SIX',name:'Sydney Sixers',short:'Sixers',city:'Sydney',ground:'SCG',stadium:'grand',strength:0.81,
kit:{shirt:'#EC008C',trousers:'#14161A',accent:'#1A1A1A',trim:'#F5F5F2',design:'chevron',helmet:'#14161A',cap:'#EC008C'},
blurb:'BBL|15 finalists built on smart batting and disciplined bowling.',
squad:[
pl('Josh Philippe','keeper','R','R',null,null,79,30,1,0),
pl('Daniel Hughes','batter','L','R',null,null,75,30),
pl('Moises Henriques','allrounder','R','R','seam','RFM',78,66,0,1),
pl('Jordan Silk','batter','R','R',null,null,74,30),
pl('Jack Edwards','allrounder','R','R','seam','RM',72,68),
pl('Hayden Kerr','allrounder','R','L','seam','LF',62,75),
pl('Ben Dwarshuis','allrounder','L','L','fast','LF',56,79),
pl('Sean Abbott','bowler','R','R','fast','RFM',56,80),
pl('Nathan Lyon','bowler','R','R','offspin','OB',38,80),
pl('Jackson Bird','bowler','R','R','seam','RFM',34,76),
pl('Todd Murphy','bowler','L','R','offspin','OB',36,75),
pl('Joel Davies','allrounder','L','L','offspin','SLA',66,68)
]},
{code:'STR',name:'Adelaide Strikers',short:'Strikers',city:'Adelaide',ground:'Adelaide Oval',stadium:'gardenoval',strength:0.79,
kit:{shirt:'#009FDF',trousers:'#0A2A3A',accent:'#143C6E',trim:'#F5F5F2',design:'hoop',helmet:'#0A2A3A',cap:'#009FDF'},
blurb:'Sharp powerplay hitting under the Adelaide Oval lights.',
squad:[
pl('Matthew Short','allrounder','R','R','offspin','OB',81,66,0,1),
pl('Finn Allen','batter','R','R',null,null,81,30),
pl('Chris Lynn','batter','R','R',null,null,80,30),
pl('Alex Carey','keeper','L','R',null,null,80,30,1,0),
pl('Jake Weatherald','batter','L','R',null,null,74,30),
pl('Alex Ross','batter','R','R',null,null,73,30),
pl('Ollie Pope','batter','R','R',null,null,77,30),
pl('Jamie Overton','allrounder','R','R','fast','RF',66,77),
pl('James Bazley','allrounder','R','R','seam','RFM',64,73),
pl('Henry Thornton','bowler','R','R','fast','RF',36,76),
pl('Brendan Doggett','bowler','R','R','fast','RF',34,76),
pl('Lloyd Pope','bowler','R','R','legspin','LB',32,75)
]},
{code:'HEA',name:'Brisbane Heat',short:'Heat',city:'Brisbane',ground:'The Gabba',stadium:'docks',strength:0.8,
kit:{shirt:'#00B3C4',trousers:'#0A2A31',accent:'#E3672A',trim:'#F5F5F2',design:'sides',helmet:'#0A2A31',cap:'#00B3C4'},
blurb:'Extra bounce at the Gabba and fearless top-order power.',
squad:[
pl('Usman Khawaja','batter','L','R',null,null,82,30,0,1),
pl('Colin Munro','batter','L','R',null,null,79,30),
pl('Marnus Labuschagne','batter','R','R','legspin','LB',81,54),
pl('Matt Renshaw','batter','L','R',null,null,76,36),
pl('Nathan McSweeney','batter','R','R','offspin','OB',75,46),
pl('Jimmy Peirson','keeper','R','R',null,null,74,30,1,0),
pl('Max Bryant','batter','R','R',null,null,74,30),
pl('Michael Neser','allrounder','R','R','seam','RFM',66,79),
pl('Paul Walter','allrounder','L','L','seam','LF',66,72),
pl('Xavier Bartlett','bowler','R','R','seam','RFM',46,80),
pl('Spencer Johnson','bowler','L','L','fast','LF',34,81),
pl('Matthew Kuhnemann','bowler','L','L','offspin','SLA',36,76)
]},
{code:'HUR',name:'Hobart Hurricanes',short:'Hurricanes',city:'Hobart',ground:'Blundstone Arena',stadium:'westville',strength:0.8,
kit:{shirt:'#69359C',trousers:'#261442',accent:'#9AD6F5',trim:'#F5F5F2',design:'fade',helmet:'#261442',cap:'#69359C'},
blurb:'Tim David and Nathan Ellis lead Hobart\'s explosive charge.',
squad:[
pl('Matthew Wade','keeper','L','R',null,null,78,30,1,1),
pl('Ben McDermott','batter','R','R',null,null,78,30),
pl('Shai Hope','batter','R','R',null,null,80,30),
pl('Tim David','batter','R','R','offspin','OB',83,42),
pl('Mitchell Owen','allrounder','R','R','seam','RM',75,66),
pl('Nikhil Chaudhary','allrounder','R','R','legspin','LB',72,66),
pl('D\'Arcy Short','allrounder','L','L','legspin','LAC',74,60),
pl('Nathan Ellis','bowler','R','R','seam','RFM',42,81),
pl('Riley Meredith','bowler','R','R','fast','RF',32,79),
pl('Joel Paris','bowler','L','L','fast','LF',44,76),
pl('Chris Jordan','bowler','R','R','fast','RF',56,78),
pl('Billy Stanlake','bowler','L','R','fast','RF',30,75)
]},
{code:'REN',name:'Melbourne Renegades',short:'Renegades',city:'Melbourne',ground:'Marvel Stadium',stadium:'grand',strength:0.78,
kit:{shirt:'#C41E2C',trousers:'#141414',accent:'#1A1A1A',trim:'#F5F5F2',design:'sash',helmet:'#141414',cap:'#C41E2C'},
blurb:'Dynamic youngsters hungry for late-chase drama at Docklands.',
squad:[
pl('Jake Fraser-McGurk','batter','R','R',null,null,80,30),
pl('Zak Crawley','batter','R','R',null,null,78,30),
pl('Sam Harper','keeper','R','R',null,null,75,30,1,0),
pl('Jonathan Wells','batter','R','R',null,null,74,30),
pl('Beau Webster','allrounder','R','R','seam','RM',76,72),
pl('Will Sutherland','allrounder','R','R','fast','RFM',66,77,0,1),
pl('Jack Wildermuth','allrounder','R','R','seam','RFM',64,73),
pl('Tom Rogers','bowler','R','R','seam','RFM',42,76),
pl('Kane Richardson','bowler','R','R','fast','RFM',40,77),
pl('Adam Zampa','bowler','R','R','legspin','LB',36,83),
pl('Fergus O\'Neill','bowler','R','R','seam','RFM',40,74),
pl('Gurinder Sandhu','bowler','L','R','seam','RFM',42,74)
]},
{code:'STA',name:'Melbourne Stars',short:'Stars',city:'Melbourne',ground:'MCG',stadium:'grand',strength:0.8,
kit:{shirt:'#00B13F',trousers:'#0A2A14',accent:'#124E28',trim:'#A8FF9E',design:'yoke',helmet:'#0A2A14',cap:'#00B13F'},
blurb:'Maxwell and Stoinis bring blockbuster power to the MCG.',
squad:[
pl('Joe Clarke','keeper','R','R',null,null,77,30,1,0),
pl('Sam Fanning','batter','L','R',null,null,72,30),
pl('Marcus Stoinis','allrounder','R','R','seam','RM',81,74),
pl('Glenn Maxwell','allrounder','R','R','offspin','OB',84,74,0,1),
pl('Hilton Cartwright','batter','R','R','seam','RM',75,52),
pl('Campbell Kellaway','batter','L','R',null,null,72,30),
pl('Tom Curran','allrounder','R','R','seam','RFM',64,77),
pl('Mark Steketee','bowler','R','R','fast','RFM',40,75),
pl('Luke Wood','bowler','L','L','fast','LF',42,77),
pl('Nathan Coulter-Nile','bowler','R','R','fast','RF',48,76),
pl('Liam Hatcher','bowler','R','R','fast','RF',34,74),
pl('Peter Siddle','bowler','R','R','seam','RFM',38,75)
]},
{code:'THU',name:'Sydney Thunder',short:'Thunder',city:'Sydney',ground:'ENGIE Stadium',stadium:'docks',strength:0.8,
kit:{shirt:'#97D700',trousers:'#141414',accent:'#141414',trim:'#F5F5F2',design:'classic',helmet:'#141414',cap:'#97D700'},
blurb:'Electric pace and Warner-led aggression in Western Sydney.',
squad:[
pl('David Warner','batter','L','R',null,null,84,30,0,1),
pl('Jason Sangha','batter','R','R','legspin','LB',74,46),
pl('Sam Billings','keeper','R','R',null,null,78,30,1,0),
pl('Matthew Gilkes','keeper','L','R',null,null,74,30),
pl('Oliver Davies','batter','R','R',null,null,75,30),
pl('Daniel Sams','allrounder','R','L','fast','LF',66,78),
pl('Chris Green','allrounder','R','R','offspin','OB',64,76),
pl('Nathan McAndrew','allrounder','R','R','seam','RFM',58,76),
pl('Lockie Ferguson','bowler','R','R','fast','RF',36,83),
pl('Wes Agar','bowler','R','R','fast','RF',36,75),
pl('Tanveer Sangha','bowler','R','R','legspin','LB',38,78),
pl('Sam Konstas','batter','R','R',null,null,74,30)
]}
]
},
{
id:'SA20',pdId:'sat',name:'SA20',short:'SA20 2026',season:'2026',nation:'RSA',format:'T20',
blurb:'South Africa\'s electric T20 spectacle. Season 4 squads.',
teams:[
{code:'SEC',name:'Sunrisers Eastern Cape',short:'Sunrisers EC',city:'Gqeberha',ground:'St George\'s Park',stadium:'docks',strength:0.83,
kit:{shirt:'#FF6200',trousers:'#14161A',accent:'#14161A',trim:'#FCD116',design:'fade',helmet:'#14161A',cap:'#FF6200'},
blurb:'SA20 Season 4 champions powered by Stubbs, de Kock and Jansen.',
squad:[
pl('Quinton de Kock','keeper','L','L',null,null,84,30,1,0),
pl('Jonny Bairstow','keeper','R','R',null,null,82,30),
pl('Matthew Breetzke','batter','R','R',null,null,78,30),
pl('Tristan Stubbs','batter','R','R','offspin','OB',83,48,0,1),
pl('James Coles','allrounder','R','L','offspin','SLA',72,66),
pl('Lewis Gregory','allrounder','R','R','seam','RFM',66,75),
pl('Marco Jansen','allrounder','R','L','fast','LF',66,83),
pl('Senuran Muthusamy','allrounder','L','L','offspin','SLA',66,75),
pl('Anrich Nortje','bowler','R','R','fast','RF',34,85),
pl('Adam Milne','bowler','R','R','fast','RF',38,79),
pl('Lutho Sipamla','bowler','R','R','fast','RF',32,76),
pl('Allah Ghazanfar','bowler','R','R','offspin','OB',34,78)
]},
{code:'PC',name:'Pretoria Capitals',short:'Capitals',city:'Pretoria',ground:'SuperSport Park',stadium:'unionlawns',strength:0.82,
kit:{shirt:'#2A1A6E',trousers:'#140C38',accent:'#00C2D1',trim:'#F7F5EF',design:'yoke',helmet:'#140C38',cap:'#2A1A6E'},
blurb:'Season 4 runners-up brimming with match-winners at Centurion.',
squad:[
pl('Phil Salt','keeper','R','R',null,null,84,30,1,0),
pl('Temba Bavuma','batter','R','R',null,null,79,30),
pl('Kyle Mayers','allrounder','L','R','seam','RM',78,70),
pl('Dewald Brevis','batter','R','R','legspin','LB',79,52),
pl('Sherfane Rutherford','batter','L','R','seam','RM',78,48),
pl('Andre Russell','allrounder','R','R','fast','RF',80,76),
pl('Roston Chase','allrounder','R','R','offspin','OB',74,76),
pl('Keshav Maharaj','bowler','R','L','offspin','SLA',52,82,0,1),
pl('Lungi Ngidi','bowler','R','R','fast','RF',34,81),
pl('Tymal Mills','bowler','R','L','fast','LF',32,78),
pl('Will Smeed','batter','R','R',null,null,75,30),
pl('Jordan Cox','batter','R','R',null,null,76,30)
]},
{code:'DSG',name:'Durban\'s Super Giants',short:'Super Giants',city:'Durban',ground:'Kingsmead',stadium:'docks',strength:0.82,
kit:{shirt:'#00A8E8',trousers:'#102246',accent:'#E0243C',trim:'#F7F5EF',design:'sides',helmet:'#102246',cap:'#00A8E8'},
blurb:'Markram, Buttler and Klaasen anchor an explosive Durban lineup.',
squad:[
pl('Jos Buttler','keeper','R','R',null,null,87,30,1,0),
pl('Devon Conway','batter','L','R',null,null,82,30),
pl('Kane Williamson','batter','R','R',null,null,84,38),
pl('Aiden Markram','allrounder','R','R','offspin','OB',82,64,0,1),
pl('Heinrich Klaasen','keeper','R','R',null,null,87,30),
pl('Liam Livingstone','allrounder','R','R','legspin','LB',81,66),
pl('David Wiese','allrounder','R','R','seam','RFM',70,74),
pl('Sunil Narine','allrounder','L','R','offspin','OB',74,85),
pl('Gerald Coetzee','bowler','R','R','fast','RF',48,81),
pl('Noor Ahmad','bowler','R','L','legspin','LAC',38,83),
pl('Kwena Maphaka','bowler','L','L','fast','LF',34,76),
pl('Simon Harmer','bowler','R','R','offspin','OB',52,78)
]},
{code:'MICT',name:'MI Cape Town',short:'MI Cape Town',city:'Cape Town',ground:'Newlands',stadium:'mountainview',strength:0.82,
kit:{shirt:'#004AB5',trousers:'#0A1630',accent:'#E0B838',trim:'#F7F5EF',design:'sash',helmet:'#0A1630',cap:'#004AB5'},
blurb:'Rashid Khan leads a superstar attack beneath Table Mountain.',
squad:[
pl('Ryan Rickelton','keeper','L','L',null,null,82,30,1,0),
pl('Reeza Hendricks','batter','R','R',null,null,81,30),
pl('Will Jacks','allrounder','R','R','offspin','OB',81,66),
pl('Nicholas Pooran','keeper','L','L',null,null,86,30),
pl('Jamie Smith','keeper','R','R',null,null,80,30),
pl('Corbin Bosch','allrounder','R','R','fast','RFM',66,76),
pl('George Linde','allrounder','L','L','offspin','SLA',66,77),
pl('Rashid Khan','bowler','R','R','legspin','LB',60,91,0,1),
pl('Trent Boult','bowler','R','L','fast','LF',38,86),
pl('Kagiso Rabada','bowler','L','R','fast','RF',42,86),
pl('Rassie van der Dussen','batter','R','R',null,null,80,30),
pl('Delano Potgieter','allrounder','L','R','seam','RM',68,70)
]},
{code:'PR',name:'Paarl Royals',short:'Royals',city:'Paarl',ground:'Boland Park',stadium:'westville',strength:0.8,
kit:{shirt:'#EC0A7C',trousers:'#182A5C',accent:'#2450B2',trim:'#F7F5EF',design:'fade',helmet:'#182A5C',cap:'#EC0A7C'},
blurb:'Spin craft and Miller finishing at fortress Boland Park.',
squad:[
pl('Lhuan-dre Pretorius','batter','L','L',null,null,77,30),
pl('Joe Root','batter','R','R','offspin','OB',85,56),
pl('Kyle Verreynne','keeper','R','R',null,null,76,30,1,0),
pl('David Miller','batter','L','R',null,null,84,30,0,1),
pl('Rovman Powell','batter','R','R','seam','RM',79,48),
pl('Dan Lawrence','allrounder','R','R','offspin','OB',75,58),
pl('Sikandar Raza','allrounder','R','R','offspin','OB',79,76),
pl('Bjorn Fortuin','bowler','R','L','offspin','SLA',44,77),
pl('Mujeeb Ur Rahman','bowler','R','R','offspin','OB',42,81),
pl('Ottneil Baartman','bowler','R','R','seam','RFM',34,79),
pl('Dayyaan Galiem','allrounder','R','R','seam','RFM',58,73),
pl('Andile Phehlukwayo','allrounder','L','R','seam','RFM',64,74)
]},
{code:'JSK',name:'Joburg Super Kings',short:'Super Kings',city:'Johannesburg',ground:'Wanderers Stadium',stadium:'koppie',strength:0.81,
kit:{shirt:'#FFD100',trousers:'#162856',accent:'#18429C',trim:'#F7F5EF',design:'chevron',helmet:'#162856',cap:'#FFD100'},
blurb:'Faf du Plessis marshals yellow shirts at the Bullring.',
squad:[
pl('Faf du Plessis','batter','R','R',null,null,83,30,0,1),
pl('James Vince','batter','R','R',null,null,79,30),
pl('Rilee Rossouw','batter','L','R',null,null,80,30),
pl('Donovan Ferreira','keeper','R','R','offspin','OB',78,52,1,0),
pl('Wiaan Mulder','allrounder','R','R','seam','RM',74,76),
pl('Moeen Ali','allrounder','L','R','offspin','OB',76,74),
pl('Akeal Hosein','bowler','L','L','offspin','SLA',52,79),
pl('Nandre Burger','bowler','L','L','fast','LF',34,80),
pl('Reece Topley','bowler','R','L','fast','LF',34,79),
pl('Richard Gleeson','bowler','R','R','fast','RF',32,76),
pl('Imran Tahir','bowler','R','R','legspin','LB',32,80),
pl('Daniel Worrall','bowler','R','R','seam','RFM',44,75)
]}
]
},
{
id:'CPL',pdId:'crn',name:'Caribbean Premier League',short:'CPL 2026',season:'2026',nation:'WIN',format:'T20',formatDesc:'ROUND ROBIN · PAGE PLAYOFFS',
blurb:'Seven Caribbean franchises including Jamaica Kingsmen & Barbados Tridents. Zero overlap 2026 squads.',
teams:[
{code:'ABF',name:'Antigua & Barbuda Falcons',short:'Falcons',city:'St John\'s',ground:'Sir Vivian Richards Stadium',stadium:'docks',strength:0.8,
kit:{shirt:'#FCD116',trousers:'#14161A',accent:'#D6182C',trim:'#14161A',design:'chevron',helmet:'#14161A',cap:'#FCD116'},
blurb:'Defending CPL champions blending island power and spin.',
squad:[
pl('Evin Lewis','batter','L','R',null,null,80,30),
pl('Amir Jangoo','keeper','L','L',null,null,74,30,1,0),
pl('Jewel Andrew','keeper','R','R',null,null,73,30),
pl('Fakhar Zaman','batter','L','L',null,null,82,30),
pl('Fabian Allen','allrounder','R','L','offspin','SLA',71,74),
pl('Roshon Primus','allrounder','R','R','seam','RM',68,68),
pl('Shadab Khan','allrounder','R','R','legspin','LB',76,79,0,1),
pl('Imad Wasim','allrounder','L','L','offspin','SLA',71,77),
pl('Chris Green','allrounder','R','R','offspin','OB',64,75),
pl('Hassan Ali','bowler','R','R','fast','RFM',44,79),
pl('Kelvin Pitman','bowler','R','R','fast','RF',32,71),
pl('Kofi James','allrounder','R','R','offspin','OB',68,66)
]},
{code:'JK',name:'Jamaica Kingsmen',short:'Kingsmen',city:'Kingston',ground:'Sabina Park',stadium:'bluemountain',strength:0.79,
kit:{shirt:'#16181D',trousers:'#0C0E12',accent:'#F4C430',trim:'#F7F5EF',design:'sash',helmet:'#0C0E12',cap:'#F4C430'},
blurb:'Jamaica\'s dynamic 2026 entrants led by Brandon King at Sabina Park.',
squad:[
pl('Brandon King','batter','R','R',null,null,80,30,0,1),
pl('Kennar Lewis','keeper','R','R',null,null,73,30,1,0),
pl('Jermaine Blackwood','batter','R','R',null,null,73,34),
pl('Kirk McKenzie','batter','L','R',null,null,72,30),
pl('Nkrumah Bonner','batter','R','R','legspin','LB',72,48),
pl('Raymon Reifer','allrounder','L','L','seam','LMF',68,71),
pl('Odean Smith','allrounder','R','R','fast','RFM',64,74),
pl('Oshane Thomas','bowler','L','R','fast','RF',32,76),
pl('Marquino Mindley','bowler','R','R','fast','RFM',34,72),
pl('Chris Gayle','batter','L','R','offspin','OB',76,46),
pl('Michael Bracewell','allrounder','L','R','offspin','OB',76,74),
pl('Imran Khan','bowler','R','R','legspin','LB',40,74)
]},
{code:'TKR',name:'Trinbago Knight Riders',short:'Knight Riders',city:'Port of Spain',ground:'Queen\'s Park Oval',stadium:'grand',strength:0.82,
kit:{shirt:'#CE112E',trousers:'#14161A',accent:'#E2B83C',trim:'#14161A',design:'yoke',helmet:'#14161A',cap:'#CE112E'},
blurb:'Pooran, Narine, Russell and Pollard keep the standard sky high.',
squad:[
pl('Alex Hales','batter','R','R',null,null,80,30),
pl('Colin Munro','batter','L','R',null,null,79,30),
pl('Nicholas Pooran','keeper','L','L',null,null,86,30,1,1),
pl('Kieron Pollard','allrounder','R','R','seam','RM',78,66),
pl('Andre Russell','allrounder','R','R','fast','RF',80,76),
pl('Sunil Narine','allrounder','L','R','offspin','OB',75,86),
pl('Keacy Carty','batter','R','R',null,null,75,30),
pl('Akeal Hosein','bowler','L','L','offspin','SLA',52,79),
pl('Mohammad Amir','bowler','L','L','fast','LF',40,81),
pl('Jayden Seales','bowler','L','R','fast','RF',36,80),
pl('Waqar Salamkheil','bowler','R','L','legspin','LAC',32,75),
pl('Terrance Hinds','allrounder','R','R','seam','RM',62,71)
]},
{code:'GAW',name:'Guyana Amazon Warriors',short:'Warriors',city:'Georgetown',ground:'Providence Stadium',stadium:'grand',strength:0.81,
kit:{shirt:'#008438',trousers:'#14161A',accent:'#FFC60F',trim:'#F7F5EF',design:'sides',helmet:'#14161A',cap:'#008438'},
blurb:'Relentless spin control marshalled by Imran Tahir.',
squad:[
pl('Shai Hope','keeper','R','R',null,null,82,30,1,0),
pl('Rahmanullah Gurbaz','keeper','R','R',null,null,80,30),
pl('Shimron Hetmyer','batter','L','R',null,null,81,30),
pl('Glenn Phillips','allrounder','R','R','offspin','OB',81,62),
pl('Romario Shepherd','allrounder','R','R','seam','RFM',70,76),
pl('Azam Khan','keeper','R','R',null,null,76,30),
pl('Dwaine Pretorius','allrounder','R','R','seam','RFM',66,76),
pl('Gudakesh Motie','bowler','L','L','offspin','SLA',48,81),
pl('Imran Tahir','bowler','R','R','legspin','LB',32,81,0,1),
pl('Shamar Joseph','bowler','R','R','fast','RF',36,81),
pl('Keemo Paul','allrounder','R','R','seam','RFM',64,74),
pl('Junior Sinclair','allrounder','R','R','offspin','OB',64,70)
]},
{code:'SLK',name:'Saint Lucia Kings',short:'Kings',city:'Gros Islet',ground:'Daren Sammy Stadium',stadium:'westville',strength:0.79,
kit:{shirt:'#58C4FF',trousers:'#122038',accent:'#FCD116',trim:'#122038',design:'fade',helmet:'#122038',cap:'#58C4FF'},
blurb:'Cool-headed cricket led by Roston Chase in Gros Islet.',
squad:[
pl('Johnson Charles','keeper','R','R',null,null,78,30,1,0),
pl('Tim Seifert','keeper','R','R',null,null,78,30),
pl('Faf du Plessis','batter','R','R',null,null,82,30),
pl('Roston Chase','allrounder','R','R','offspin','OB',76,77,0,1),
pl('David Wiese','allrounder','R','R','seam','RFM',70,74),
pl('Matthew Forde','allrounder','R','R','seam','RFM',64,76),
pl('Ackeem Auguste','batter','L','R',null,null,72,30),
pl('Alzarri Joseph','bowler','R','R','fast','RF',48,82),
pl('Tabraiz Shamsi','bowler','R','L','legspin','LAC',32,80),
pl('Noor Ahmad','bowler','R','L','legspin','LAC',38,83),
pl('Khary Pierre','bowler','L','L','offspin','SLA',40,74),
pl('Aaron Jones','batter','R','R',null,null,73,30)
]},
{code:'BT',name:'Barbados Tridents',short:'Tridents',city:'Bridgetown',ground:'Kensington Oval',stadium:'bayground',strength:0.8,
kit:{shirt:'#1A5DB8',trousers:'#0E2140',accent:'#F8D420',trim:'#F7F5EF',design:'hoop',helmet:'#0E2140',cap:'#1A5DB8'},
blurb:'Iconic blue and gold restored at Kensington Oval with de Kock.',
squad:[
pl('Quinton de Kock','keeper','L','L',null,null,84,30,1,1),
pl('Kraigg Brathwaite','batter','R','R',null,null,72,30),
pl('Rovman Powell','batter','R','R','seam','RM',80,48),
pl('Sherfane Rutherford','batter','L','R','seam','RM',78,48),
pl('David Miller','batter','L','R',null,null,83,30),
pl('Rahkeem Cornwall','allrounder','R','R','offspin','OB',68,75),
pl('Jason Holder','allrounder','R','R','seam','RFM',70,79),
pl('Maheesh Theekshana','bowler','R','R','offspin','OB',38,80),
pl('Obed McCoy','bowler','L','L','fast','LF',34,76),
pl('Kemar Roach','bowler','R','R','fast','RF',38,77),
pl('Ramon Simmonds','bowler','L','L','fast','LF',32,73),
pl('Nyeem Young','allrounder','R','R','seam','RFM',64,71)
]},
{code:'SNP',name:'St Kitts & Nevis Patriots',short:'Patriots',city:'Basseterre',ground:'Warner Park',stadium:'sugartrain',strength:0.78,
kit:{shirt:'#D41432',trousers:'#121C36',accent:'#142E60',trim:'#F7F5EF',design:'panels',helmet:'#121C36',cap:'#D41432'},
blurb:'Short boundaries and huge sixes at Warner Park.',
squad:[
pl('Joshua Da Silva','keeper','R','R',null,null,73,30),
pl('Andre Fletcher','keeper','R','R',null,null,77,30,1,0),
pl('Alick Athanaze','batter','L','R','offspin','OB',75,46),
pl('Kyle Mayers','allrounder','L','R','seam','RM',78,70,0,1),
pl('Mikyle Louis','batter','R','R',null,null,71,30),
pl('Mohammad Nawaz','allrounder','L','L','offspin','SLA',68,75),
pl('Wanindu Hasaranga','allrounder','R','R','legspin','LB',68,85),
pl('Tristan Stubbs','batter','R','R','offspin','OB',82,48),
pl('Fazalhaq Farooqi','bowler','R','L','fast','LF',32,80),
pl('Anrich Nortje','bowler','R','R','fast','RF',34,84),
pl('Dominic Drakes','bowler','L','L','fast','LF',48,74),
pl('Ashmead Nedd','bowler','L','L','offspin','SLA',38,72)
]}
]
},
{
id:'ILT20',pdId:'acl',name:'International League T20',short:'ILT20 2026',season:'2026',nation:'UAE',format:'T20',
blurb:'UAE\'s powerhouse winter league with 6 star-filled franchises.',
teams:[
{code:'ADKR',name:'Abu Dhabi Knight Riders',short:'ADKR',city:'Abu Dhabi',ground:'Sheikh Zayed Stadium',stadium:'westville',strength:0.8,
kit:{shirt:'#3B1E66',trousers:'#141418',accent:'#F0BE38',trim:'#F7F5EF',design:'yoke',helmet:'#141418',cap:'#3B1E66'},
blurb:'Caribbean flair meets spin mastery under Abu Dhabi lights.',
squad:[
pl('Finn Allen','batter','R','R',null,null,81,30),
pl('Colin Munro','batter','L','R',null,null,79,30),
pl('Andre Fletcher','keeper','R','R',null,null,76,30),
pl('Lorcan Tucker','keeper','R','R',null,null,75,30,1,0),
pl('Alishan Sharafu','batter','R','R',null,null,73,30),
pl('Moeen Ali','allrounder','L','R','offspin','OB',76,74),
pl('Andre Russell','allrounder','R','R','fast','RF',80,76),
pl('Jason Holder','allrounder','R','R','seam','RFM',70,80,0,1),
pl('Sunil Narine','allrounder','L','R','offspin','OB',74,85),
pl('Gulbadin Naib','allrounder','R','R','seam','RFM',68,73),
pl('Usman Tariq','bowler','R','R','offspin','OB',34,75),
pl('David Willey','allrounder','L','L','seam','LF',64,77)
]},
{code:'DV',name:'Desert Vipers',short:'Vipers',city:'Dubai',ground:'Dubai International Stadium',stadium:'westville',strength:0.81,
kit:{shirt:'#E0243C',trousers:'#16181D',accent:'#16181D',trim:'#F7F5EF',design:'chevron',helmet:'#16181D',cap:'#E0243C'},
blurb:'Babar, Fakhar, Shadab and Naseem drive Dubai\'s clinical outfit.',
squad:[
pl('Fakhar Zaman','batter','L','L',null,null,82,30),
pl('Babar Azam','batter','R','R',null,null,86,30),
pl('Andries Gous','keeper','R','R',null,null,76,30,1,0),
pl('Joe Clarke','keeper','R','R',null,null,77,30),
pl('Shimron Hetmyer','batter','L','R',null,null,80,30),
pl('Dan Lawrence','allrounder','R','R','offspin','OB',75,58),
pl('Harry Tector','batter','R','R','offspin','OB',77,50),
pl('Shadab Khan','allrounder','R','R','legspin','LB',76,80,0,1),
pl('Naseem Shah','bowler','R','R','fast','RF',42,84),
pl('Mujeeb Ur Rahman','bowler','R','R','offspin','OB',42,81),
pl('David Payne','bowler','R','L','seam','LF',40,76),
pl('Lockie Ferguson','bowler','R','R','fast','RF',36,83)
]},
{code:'DC',name:'Dubai Capitals',short:'Capitals',city:'Dubai',ground:'Dubai International Stadium',stadium:'skylinebowl',strength:0.81,
kit:{shirt:'#1234CC',trousers:'#0A1630',accent:'#E2B83C',trim:'#F7F5EF',design:'sides',helmet:'#0A1630',cap:'#1234CC'},
blurb:'Explosive finishing with Powell, Stoinis and Noor Ahmad.',
squad:[
pl('Faf du Plessis','batter','R','R',null,null,82,30),
pl('Sam Billings','keeper','R','R',null,null,78,30,1,1),
pl('Rovman Powell','batter','R','R','seam','RM',80,48),
pl('Marcus Stoinis','allrounder','R','R','seam','RM',80,74),
pl('Dasun Shanaka','allrounder','R','R','seam','RM',75,68),
pl('Karim Janat','allrounder','R','R','seam','RM',70,73),
pl('Noor Ahmad','bowler','R','L','legspin','LAC',38,83),
pl('Mustafizur Rahman','bowler','L','L','fast','LF',34,82),
pl('Hasan Ali','bowler','R','R','fast','RFM',46,79),
pl('Matthew Potts','bowler','R','R','fast','RFM',46,77),
pl('Luke Wood','bowler','L','L','fast','LF',42,77),
pl('Sikandar Raza','allrounder','R','R','offspin','OB',79,76)
]},
{code:'GG',name:'Gulf Giants',short:'Giants',city:'Dubai',ground:'Dubai International Stadium',stadium:'docks',strength:0.81,
kit:{shirt:'#F5641E',trousers:'#1E1816',accent:'#F2C038',trim:'#16181D',design:'fade',helmet:'#1E1816',cap:'#F5641E'},
blurb:'Klaasen, Miller and Gurbaz power the Giants\' relentless chase.',
squad:[
pl('Rahmanullah Gurbaz','keeper','R','R',null,null,81,30),
pl('Ibrahim Zadran','batter','R','R',null,null,79,30),
pl('Heinrich Klaasen','keeper','R','R',null,null,87,30,1,1),
pl('David Miller','batter','L','R',null,null,84,30),
pl('Liam Livingstone','allrounder','R','R','legspin','LB',81,66),
pl('Azmatullah Omarzai','allrounder','R','R','seam','RFM',74,77),
pl('Curtis Campher','allrounder','R','R','seam','RM',70,73),
pl('David Wiese','allrounder','R','R','seam','RFM',70,74),
pl('Alzarri Joseph','bowler','R','R','fast','RF',48,82),
pl('Shamar Joseph','bowler','R','R','fast','RF',36,80),
pl('Blessing Muzarabani','bowler','R','R','fast','RF',34,80),
pl('Chris Jordan','bowler','R','R','fast','RF',56,78)
]},
{code:'MIE',name:'MI Emirates',short:'MI Emirates',city:'Abu Dhabi',ground:'Sheikh Zayed Stadium',stadium:'corniche',strength:0.84,
kit:{shirt:'#004AB5',trousers:'#0A1630',accent:'#E2B83C',trim:'#F7F5EF',design:'hoop',helmet:'#0A1630',cap:'#004AB5'},
blurb:'Pollard, Pooran, Rashid and Boult chase silver in Abu Dhabi.',
squad:[
pl('Muhammad Waseem','batter','R','R',null,null,79,30),
pl('Kusal Perera','keeper','L','L',null,null,78,30),
pl('Nicholas Pooran','keeper','L','L',null,null,86,30,1,0),
pl('Sherfane Rutherford','batter','L','R','seam','RM',78,48),
pl('Kieron Pollard','allrounder','R','R','seam','RM',78,66,0,1),
pl('Romario Shepherd','allrounder','R','R','seam','RFM',70,76),
pl('Rashid Khan','bowler','R','R','legspin','LB',60,91),
pl('Trent Boult','bowler','R','L','fast','LF',38,86),
pl('Fazalhaq Farooqi','bowler','R','L','fast','LF',32,80),
pl('Akeal Hosein','bowler','L','L','offspin','SLA',52,79),
pl('Allah Ghazanfar','bowler','R','R','offspin','OB',34,78),
pl('Dwayne Bravo','allrounder','R','R','seam','RFM',62,76)
]},
{code:'SW',name:'Sharjah Warriorz',short:'Warriorz',city:'Sharjah',ground:'Sharjah Cricket Stadium',stadium:'grand',strength:0.79,
kit:{shirt:'#FAD41E',trousers:'#12264E',accent:'#12264E',trim:'#F7F5EF',design:'sash',helmet:'#12264E',cap:'#FAD41E'},
blurb:'Fearless boundary hitters lighting up Sharjah\'s short ropes.',
squad:[
pl('Johnson Charles','keeper','R','R',null,null,78,30,1,0),
pl('Tom Kohler-Cadmore','batter','R','R',null,null,78,30),
pl('James Vince','batter','R','R',null,null,79,30),
pl('Tim David','batter','R','R','offspin','OB',83,42),
pl('Tom Abell','batter','R','R','seam','RM',74,56),
pl('Jason Roy','batter','R','R',null,null,79,30,0,1),
pl('Dwaine Pretorius','allrounder','R','R','seam','RFM',66,76),
pl('Chris Woakes','allrounder','R','R','seam','RFM',62,80),
pl('Adam Milne','bowler','R','R','fast','RF',38,79),
pl('Adil Rashid','bowler','R','R','legspin','LB',46,84),
pl('Haris Rauf','bowler','R','R','fast','RF',36,84),
pl('Tim Southee','bowler','R','R','seam','RFM',46,78)
]}
]
}
];

function findLeagueDef(lgId){
var u=String(lgId||'').toUpperCase();
for(var i=0;i<LEAGUE_DEFS.length;i++)if(LEAGUE_DEFS[i].id===u)return LEAGUE_DEFS[i];
return null;
}
function findLeagueTeamMeta(lgId,code){
var ld=findLeagueDef(lgId);
if(!ld)return null;
for(var i=0;i<ld.teams.length;i++)if(ld.teams[i].code===code)return{league:ld,team:ld.teams[i]};
return null;
}
function isLeagueTeam(id){return typeof id==='string'&&LG_RE.test(id);}
function leagueTeam(id){
var m=LG_RE.exec(String(id||'')),Dt=D();
if(!m|| !Dt||typeof Dt.makeTeam!=='function')return null;
var stamp=rosterStamp();
if(LG_BUILT.stamp!==stamp)LG_BUILT={stamp:stamp,t:{}};
if(LG_BUILT.t[id]!==undefined)return LG_BUILT.t[id];
var hit=findLeagueTeamMeta(m[1],m[2]);
if(!hit)return null;
var ld=hit.league,tm=hit.team;
var players=tm.squad.map(function(sp,idx){
var p=synthPlayer(sp,tm.code,idx,false);
// Guarantee unique player ID per franchise team even if synth fell back
p.id=String(p.id||'');
if(p.id.indexOf('h100-')===0)p.id='lg-'+ld.id.toLowerCase()+'-'+tm.code.toLowerCase()+'-'+idx;
if(!p.nation)p.nation=ld.nation;
return p;
});
// Guarantee unique player IDs inside the squad
var seenIds={};
players.forEach(function(p,idx){
if(seenIds[p.id])p.id=p.id+'-'+idx;
seenIds[p.id]=true;
});
// Disambiguate duplicate surnames inside the squad
var counts={};
players.forEach(function(p){var k=p.short;counts[k]=(counts[k]||0)+1;});
players.forEach(function(p){
if(counts[p.short]>1){
var first=String(p.name||'').trim().charAt(0).toUpperCase();
if(first)p.short=first+' '+p.short;
}
});
var out=Dt.makeTeam(id,tm.name,tm.short,tm.blurb,Object.assign({},tm.kit),players);
out.abbr=tm.code;
out.city=tm.city;
out.ground=tm.ground;
out.stadium=tm.stadium;
out.league=ld.pdId;
out.leagueId=ld.id;
out.franchise=true;
out.nation=ld.nation;
out.strength=tm.strength;
LG_BUILT.t[id]=out;
return out;
}
function leagueSidesFor(lgId){
var ld=findLeagueDef(lgId);
if(!ld)return[];
return ld.teams.map(function(t){
return{
id:'LG-'+ld.id+'-'+t.code,name:t.name,short:t.short,abbr:t.code,code:t.code,flag:null,
kit:t.kit,stadium:t.stadium,ground:t.ground,city:t.city,league:ld.pdId,leagueId:ld.id,
nation:ld.nation,strength:t.strength,set:'lg-'+ld.id.toLowerCase(),franchise:true
};
});
}
function leagueFormatDesc(id){
var Cup=TC.Party&&TC.Party.worldCup;
var lf=Cup&&Cup.LEAGUE_FORMATS&&Cup.LEAGUE_FORMATS[id];
return lf?lf.formatDesc:'ROUND ROBIN · PLAYOFFS';
}
function leagueList(){
var out=LEAGUE_DEFS.map(function(ld){
return{
id:ld.id,pdId:ld.pdId,name:ld.name,short:ld.short,season:ld.season,nation:ld.nation,
format:ld.format,teams:ld.teams.length,blurb:ld.blurb,women:false,formatDesc:ld.formatDesc||leagueFormatDesc(ld.id)
};
});
out.splice(2,0,{
id:'HUNDRED',pdId:'hat',name:'The Hundred',short:'THE HUNDRED',season:'2026',nation:'ENG',
format:'HUNDRED',teams:HUNDRED_TEAMS.length,blurb:HUNDRED_NOTE,women:true,formatDesc:'ROUND ROBIN · TOP 3 PLAYOFFS'
});
return out;
}
function leagueTeams(lgId,women){
var u=String(lgId||'').toUpperCase();
if(u==='HUNDRED')return women?hundredWomenSides():franchiseSides();
return leagueSidesFor(u);
}
function teamMeta(id){
var s=String(id||'');
var hm=H100_RE.exec(s);
if(hm){
var h=findHundredMeta(hm[2]);
if(!h)return null;
var w=hm[1]==='W';
return{id:s,code:h.code,abbr:h.code+(w?' W':''),name:h.name+(w?' Women':''),short:h.short+(w?' W':''),
kit:h.kit,stadium:h.stadium,ground:h.ground,city:h.city,nation:'ENG',strength:w?h.wStrength:h.strength,league:'hat',leagueId:'HUNDRED',women:w,franchise:true};
}
var lm=LG_RE.exec(s);
if(lm){
var hit=findLeagueTeamMeta(lm[1],lm[2]);
if(!hit)return null;
var ld=hit.league,tm=hit.team;
return{id:s,code:tm.code,abbr:tm.code,name:tm.name,short:tm.short,
kit:tm.kit,stadium:tm.stadium,ground:tm.ground,city:tm.city,nation:ld.nation,strength:tm.strength,league:ld.pdId,leagueId:ld.id,women:false,franchise:true};
}
return null;
}

PS.isGreat=isGreat;
PS.isHundred=isHundred;
PS.isLeagueTeam=isLeagueTeam;
PS.greatsTeam=greatsTeam;
PS.hundredTeam=hundredTeam;
PS.leagueTeam=leagueTeam;
PS.hundredTeams=function(){return HUNDRED_TEAMS.slice();};
PS.leagueList=leagueList;
PS.leagueTeams=leagueTeams;
PS.leagueMeta=function(id){
var u=String(id||'').toUpperCase();
if(u==='HUNDRED')return{id:'HUNDRED',pdId:'hat',name:'The Hundred',short:'THE HUNDRED',season:'2026',nation:'ENG',format:'HUNDRED',teams:HUNDRED_TEAMS.length,blurb:HUNDRED_NOTE,women:true,formatDesc:'ROUND ROBIN · TOP 3 PLAYOFFS'};
var d=findLeagueDef(u);
return d?{id:d.id,pdId:d.pdId,name:d.name,short:d.short,season:d.season,nation:d.nation,format:d.format,teams:d.teams.length,blurb:d.blurb,women:false,formatDesc:d.formatDesc||leagueFormatDesc(d.id)}:null;
};
PS.teamMeta=teamMeta;
PS.reset=function(){BUILT={stamp:null,t:{}};H_BUILT={stamp:null,t:{}};LG_BUILT={stamp:null,t:{}};};


function nationSides(){
var Dt=D(),list=[];
try{list=Dt&&typeof Dt.nationalTeams==='function'?Dt.nationalTeams():[];}catch(e){list=[];}
return list.map(function(t){
return{id:t.id,name:t.name,short:t.short||t.name,abbr:t.id,flag:t.id,strength:strengthOf(t.id),set:'intl'};
});
}
function greatSides(){
var out=greatCodes().map(function(c){
var n=nationOf(c),nm=n?n.name:c;
return{id:'GR-'+c,name:nm+' Greats',short:(n?n.short||n.name:c)+' Greats',abbr:c+' GREATS',flag:c,strength:round2(Math.min(0.97,strengthOf(c)+0.05)),set:'greats'};
});
if(out.length)out.push({id:'GR-WLD',name:'World XI',short:'World XI',abbr:'WORLD XI',flag:null,strength:0.98,set:'greats'});
return out;
}

function womenStrength(code){
var P=PD(),w=P&&P.WOMEN&&P.WOMEN.strength?P.WOMEN.strength[code]:undefined;
return typeof w==='number'?w:strengthOf(code);
}
function womenSides(){
var Dt=D(),list=[];
try{list=Dt&&typeof Dt.womenTeams==='function'?Dt.womenTeams():[];}catch(e){list=[];}
return list.map(function(t){
var c=t.nation||String(t.id).replace(/-W$/,'');
return{id:t.id,name:t.name,short:t.name,abbr:t.abbr||t.id,flag:c,strength:round2(womenStrength(c)),set:'women'};
});
}
var W_RE= /^([A-Z]{3}-W|H100W-[A-Z]{2,3})$/;
function isWomen(id){return typeof id==='string'&&W_RE.test(id);}
PS.isWomen=isWomen;

PS.line=function(id){return isWomen(id)?'f':'m';};

PS.counterpart=function(id){
var Dt=D(),s=String(id||''),g=GREAT_RE.exec(s),hm=H100_RE.exec(s);
if(hm)return(hm[1]==='W'?'H100-':'H100W-')+hm[2];
if(isWomen(s))return s.slice(0,3);
var c=g?g[1]: /^[A-Z]{3}$/.test(s)?s:null;
try{return c&&Dt&&typeof Dt.womenId==='function'?Dt.womenId(c):null;}catch(e){return null;}
};

var SETS=[
{id:'intl',label:'NATIONS',order:10,sides:nationSides},
{id:'franchises',label:'THE HUNDRED',order:15,sides:franchiseSides},
{id:'women',label:'WOMEN\'S',order:20,sides:womenSides},
{id:'hundred-w',label:'HUNDRED (W)',order:25,sides:hundredWomenSides},
{id:'greats',label:'THE GREATS',order:30,sides:greatSides}
];
LEAGUE_DEFS.forEach(function(ld,i){
SETS.push({id:'lg-'+ld.id.toLowerCase(),label:ld.short,order:16+i*0.1,sides:function(){return leagueSidesFor(ld.id);}});
});
SETS.sort(function(a,b){return a.order-b.order;});

PS.register=function(set){
if(!set||typeof set.id!=='string'||typeof set.sides!=='function')return false;
SETS=SETS.filter(function(s){return s.id!==set.id;});
SETS.push({id:set.id,label:String(set.label||set.id).toUpperCase(),order:typeof set.order==='number'?set.order:50,sides:set.sides});
SETS.sort(function(a,b){return a.order-b.order;});
if(typeof set.team==='function'&&D()&&typeof D().addTeamSource==='function')D().addTeamSource(set.team);
return true;
};
PS.sets=function(){
return SETS.map(function(s){
var l=[];
try{l=s.sides()||[];}catch(e){l=[];}
l.forEach(function(x){if(!x.set)x.set=s.id;});
return{id:s.id,label:s.label,sides:l};
}).filter(function(s){return s.sides.length>0;});
};
PS.all=function(){var out=[];PS.sets().forEach(function(s){out=out.concat(s.sides);});return out;};
PS.side=function(id){
var l=PS.all();
for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];
return null;
};

var GREATS_NOTE='Each nation\'s best-ever XI, and a World XI, picked from the game\'s own players.';
var HUNDRED_NOTE='All 8 franchises from The Hundred (2026 squads, Men\'s & Women\'s).';
PS.GREATS_NOTE=GREATS_NOTE;
PS.HUNDRED_NOTE=HUNDRED_NOTE;

PS.pickerTeams=function(){
var hMen=franchiseSides().map(function(s){
var t=hundredTeam(s.id);
return t?{id:s.id,name:s.name,sheetName:s.name,short:s.short,kit:t.kit||{},code:s.abbr,intl:false,group:'franchises',groupLabel:'FRANCHISES · THE HUNDRED',
groupNote:HUNDRED_NOTE,tag:'THE HUNDRED',stadium:s.stadium,ground:s.ground,league:'hat'}:null;
}).filter(Boolean);
var hWom=hundredWomenSides().map(function(s){
var t=hundredTeam(s.id);
return t?{id:s.id,name:s.name,sheetName:s.name,short:s.short,kit:t.kit||{},code:s.abbr,intl:false,group:'hundred-w',groupLabel:'THE HUNDRED · WOMEN\'S',
groupNote:HUNDRED_NOTE,tag:'HUNDRED (W)',stadium:s.stadium,ground:s.ground,league:'hat',women:true}:null;
}).filter(Boolean);
var lgOut=[];
LEAGUE_DEFS.forEach(function(ld){
leagueSidesFor(ld.id).forEach(function(s){
var t=leagueTeam(s.id);
if(t)lgOut.push({id:s.id,name:s.name,sheetName:s.name,short:s.short,kit:t.kit||{},code:s.abbr,intl:false,
group:'lg-'+ld.id.toLowerCase(),groupLabel:'FRANCHISES · '+ld.short,groupNote:ld.blurb,tag:ld.short,stadium:s.stadium,ground:s.ground,league:ld.pdId});
});
});
var gr=greatSides().map(function(s){
var t=greatsTeam(s.id);
var n=s.flag?nationOf(s.flag):null;
return t?{id:s.id,name:s.name,sheetName:s.flag?(n?n.name:s.flag):s.name,short:s.short,kit:t.kit||{},code:s.flag||'WLD',intl: !!s.flag,group:'greats',groupLabel:'THE GREATS',
groupNote:GREATS_NOTE,tag:s.flag?s.flag+' GREATS':'ALL NATIONS'}:null;
}).filter(Boolean);
return hMen.concat(hWom,lgOut,gr);
};


function hook(){
var Dt=D();
if(Dt&&typeof Dt.addTeamSource==='function'){
Dt.addTeamSource(function(id){
if(isGreat(id))return greatsTeam(id);
if(isHundred(id))return hundredTeam(id);
if(isLeagueTeam(id))return leagueTeam(id);
return null;
});
return true;
}
return false;
}
if(!hook()&&root.setTimeout)root.setTimeout(hook,0);
})(typeof window!=='undefined'?window:globalThis);
