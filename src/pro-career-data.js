
























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function hashString(str){
var h=2166136261>>>0;
for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
}


var RATINGS=[
{key:'timing',name:'Timing',group:'batting',blurb:'How wide your timing windows are.'},
{key:'power',name:'Power',group:'batting',blurb:'How far the ball goes when you do hit it.'},
{key:'placement',name:'Placement',group:'batting',blurb:'Finding the gaps instead of the fielders.'},
{key:'vsPace',name:'vs Pace',group:'batting',blurb:'Composure against the quicks.'},
{key:'vsSpin',name:'vs Spin',group:'batting',blurb:'Reading the spinners before they read you.'},
{key:'temperament',name:'Temperament',group:'batting',blurb:'Pressure immunity. Chases, finals, crowds.'},
{key:'accuracy',name:'Accuracy',group:'bowling',blurb:'Hitting the spot you aimed at.'},
{key:'pace',name:'Pace',group:'bowling',blurb:'Speed through the air.'},
{key:'movement',name:'Movement',group:'bowling',blurb:'Swing, seam and turn.'},
{key:'variation',name:'Variation',group:'bowling',blurb:'Slower balls, yorkers, the other one.'},
{key:'stamina',name:'Stamina',group:'bowling',blurb:'Pace and accuracy late in a spell.'},
{key:'catching',name:'Catching',group:'fielding',blurb:'Hands. Soft ones, ideally.'}
];
var BAT_KEYS=['timing','power','placement','vsPace','vsSpin','temperament'];
var BOWL_KEYS=['accuracy','pace','movement','variation','stamina'];



var STYLES={
fast:{id:'fast',name:'Fast',type:'fast',turn:0},
medium:{id:'medium',name:'Medium pace',type:'medium',turn:0},
offspin:{id:'offspin',name:'Off-spin',type:'spin',turn: -1},
legspin:{id:'legspin',name:'Leg-spin',type:'spin',turn:1}
};



var ROLES={
batter:{
id:'batter',name:'Batter',short:'BAT',bats:'top',bowls:false,styles:['medium'],
primary:['timing','power','placement','vsPace','vsSpin'],
weights:{timing:0.17,power:0.14,placement:0.14,vsPace:0.14,vsSpin:0.14,temperament:0.12,catching:0.08,
accuracy:0.02,pace:0.01,movement:0.02,variation:0.01,stamina:0.01}
},
pace:{
id:'pace',name:'Pace bowler',short:'PACE',bats:'tail',bowls:true,styles:['fast','medium'],
primary:['accuracy','pace','movement','stamina'],
weights:{accuracy:0.19,pace:0.17,movement:0.16,variation:0.12,stamina:0.12,catching:0.08,temperament:0.06,
timing:0.03,power:0.02,placement:0.01,vsPace:0.02,vsSpin:0.02}
},
spin:{
id:'spin',name:'Spin bowler',short:'SPIN',bats:'tail',bowls:true,styles:['offspin','legspin'],
primary:['accuracy','movement','variation','stamina'],
weights:{accuracy:0.2,movement:0.19,variation:0.17,stamina:0.1,pace:0.06,catching:0.08,temperament:0.08,
timing:0.03,power:0.02,placement:0.03,vsPace:0.02,vsSpin:0.02}
},
allrounder_pace:{
id:'allrounder_pace',name:'Pace all-rounder',short:'AR',bats:'middle',bowls:true,styles:['medium','fast'],
primary:['timing','power','vsPace','accuracy','pace','movement'],
weights:{timing:0.1,power:0.1,placement:0.07,vsPace:0.08,vsSpin:0.07,temperament:0.06,
accuracy:0.11,pace:0.1,movement:0.09,variation:0.06,stamina:0.06,catching:0.1}
},
allrounder_spin:{
id:'allrounder_spin',name:'Spin all-rounder',short:'AR',bats:'middle',bowls:true,styles:['offspin','legspin'],
primary:['timing','placement','vsSpin','accuracy','movement','variation'],
weights:{timing:0.1,power:0.08,placement:0.09,vsPace:0.07,vsSpin:0.08,temperament:0.06,
accuracy:0.12,pace:0.03,movement:0.11,variation:0.1,stamina:0.06,catching:0.1}
}
};
var ROLE_IDS=['batter','pace','spin','allrounder_pace','allrounder_spin'];





ROLES.keeper={
id:'keeper',name:'Wicketkeeper',short:'WK',bats:'top',bowls:false,styles:['medium'],keeper:true,base:'batter',
primary:['timing','placement','vsPace','vsSpin','keeping'],
weights:{timing:0.15,power:0.1,placement:0.12,vsPace:0.12,vsSpin:0.12,temperament:0.1,keeping:0.2,catching:0.04,
accuracy:0.01,pace:0.01,movement:0.01,variation:0.01,stamina:0.01}
};

var CAREER_ROLE_IDS=['batter','keeper','pace','spin','allrounder_pace','allrounder_spin'];
var KEEP_RATING={key:'keeping',name:'Glovework',group:'fielding',blurb:'Edges behind, stumpings, the take at the stumps.'};

function ratingsFor(role){return role==='keeper'?RATINGS.concat([KEEP_RATING]):RATINGS;}


var START={
batter:{timing:54,power:50,placement:52,vsPace:52,vsSpin:49,temperament:42,accuracy:28,pace:30,
movement:27,variation:25,stamina:34,catching:40},
pace:{timing:30,power:34,placement:28,vsPace:32,vsSpin:28,temperament:40,accuracy:53,pace:53,

movement:50,variation:40,stamina:50,catching:38},
spin:{timing:31,power:28,placement:33,vsPace:28,vsSpin:34,temperament:40,accuracy:54,pace:38,
movement:53,variation:49,stamina:48,catching:38},
allrounder_pace:{timing:49,power:50,placement:44,vsPace:48,vsSpin:40,temperament:38,accuracy:49,
pace:49,movement:46,variation:36,stamina:44,catching:40},
allrounder_spin:{timing:49,power:42,placement:48,vsPace:40,vsSpin:48,temperament:38,accuracy:50,
pace:34,movement:49,variation:45,stamina:42,catching:40},

keeper:{timing:52,power:45,placement:51,vsPace:51,vsSpin:50,temperament:42,accuracy:26,pace:28,
movement:25,variation:25,stamina:36,catching:46,keeping:52}
};


var LEVELS={




school:{id:'school',name:'School',order: -1,xpMul:0.6,mean:30,spread:12,stadium:'westville'},
club:{id:'club',name:'Club',order:0,xpMul:0.8,mean:36,spread:14,stadium:'westville'},





u19:{id:'u19',name:'Under-19',short:'U19',order:0.5,xpMul:0.2,mean:40,spread:16,stadium:'docks'},
domestic:{id:'domestic',name:'Domestic',order:1,xpMul:0.95,mean:48,spread:12,stadium:'docks'},
franchise:{id:'franchise',name:'Franchise',order:2,xpMul:1.2,mean:60,spread:10,stadium:'docks'},
international:{id:'international',name:'International',order:3,xpMul:1.3,mean:58,spread:24,stadium:'grand'}
};
var LEVEL_IDS=['club','domestic','franchise','international'];



var FORMATS={
T10:{id:'T10',name:'T10',overs:10,maxOversPerBowler:2,parRuns:14,parSR:150,parEcon:9.2,
avg:20,sr:150,leaderRuns:24,leaderWkts:1.25},
T20:{id:'T20',name:'T20',overs:20,maxOversPerBowler:4,parRuns:22,parSR:128,parEcon:8.0,
avg:24,sr:128,leaderRuns:40,leaderWkts:1.75},

ODI:{id:'ODI',name:'ODI',overs:50,maxOversPerBowler:10,parRuns:30,parSR:88,parEcon:5.4,
avg:32,sr:88,leaderRuns:55,leaderWkts:1.9},


TEST:{id:'TEST',name:'Test',overs:0,maxOversPerBowler:40,days:5,parRuns:45,parSR:52,parEcon:3.2,
avg:34,sr:52,leaderRuns:75,leaderWkts:3.6}
};
var FORMAT_IDS=['T10','T20','ODI','TEST'];


var SKIN={porcelain:'#F3D7C2',fair:'#F1C9A5',tan:'#E0AC80',olive:'#C68A5E',brown:'#8D5A3B',deep:'#5C3A26'};
var HAIR={dark:'#3B2A1E',black:'#1A1A1A',ginger:'#B5532A',blond:'#D8B26A',grey:'#9C9C9C',mid:'#5A3A22'};
var KIT_PALETTE=[
['#8E2331','#EFE6D2','#E8B83A'],['#1D2F5E','#161E33','#E8E8E8'],['#F26B1D','#33373C','#D7DCE0'],
['#2F7A35','#F4ECD8','#FFE14D'],['#6A2C91','#1F1530','#FFE14D'],['#0AA5A5','#12312F','#FFFFFF'],
['#B81E2A','#1A1A1A','#F4ECD8'],['#1E6FD9','#0F2747','#FFE14D'],['#E4412B','#2A1712','#F4ECD8'],
['#C8A23C','#2B2413','#14264A'],['#3E4C59','#1B2229','#C8F03C'],['#D94F8A','#2A1020','#FFFFFF'],
['#5B7F2A','#1E2A10','#F28C28'],['#14264A','#F4ECD8','#B81E2A'],['#7A1C2E','#F4ECD8','#F2B705'],
['#0E6B47','#0B2A1E','#F4ECD8']
];
function kitFrom(idx){
var k=KIT_PALETTE[idx%KIT_PALETTE.length];
return{shirt:k[0],trousers:k[1],accent:k[2],helmet:darken(k[0]),cap:k[0]};
}
function darken(hex){
var n=parseInt(hex.slice(1),16);
var r=Math.round(((n>>16)&255)*0.62),g=Math.round(((n>>8)&255)*0.62),b=Math.round((n&255)*0.62);
return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1).toUpperCase();
}
function kit(shirt,trousers,accent,helmet){
return{shirt:shirt,trousers:trousers,accent:accent,helmet:helmet||darken(shirt),cap:shirt};
}



var NICKNAMES=['Kettles','Parking Wardens','Tea Urns','Hedgehogs','Loose Tiles','Speed Bumps','Leaf Blowers',
'Roundabouts','Dial Tones','Plumbers','Ceiling Fans','Lanyards','Flat Whites','Traffic Cones','Gazebos',
'Wheelie Bins','Garden Gnomes','Postmen','Lunchboxes','Deckchairs','Carpet Fitters','Drizzle','Mild Salsas',
'Hatchbacks','Toasters','Umbrellas','Fax Machines','Lawnmowers','Pigeons','Tumble Dryers','Night Buses',
'Dog Walkers'];


var PROVINCE_NICKS={
'ENG-yorkshire':'Tykings','ENG-lancashire':'Lightweights','ENG-kent':'Spit Roasts','ENG-essex':'Bagels',
'AUS-newsouthwales':'Blouses','AUS-victoria':'Bushwhackers','AUS-queensland':'Bullfrogs','AUS-westernaustralia':'Worriers',
'AUS-southaustralia':'Red Backpacks','AUS-tasmania':'Tiger Prawns',
'NZL-auckland':'Acorns','NZL-wellington':'Fire Drills','NZL-canterbury':'Kea Birds','NZL-otago':'Vaults',
'NZL-northerndistricts':'Braces','NZL-centraldistricts':'Stagehands',
'RSA-gauteng':'Lambs','RSA-westerncape':'Cobwebs','RSA-kwazulunatal':'Dollops','RSA-easterncape':'Warthogs',
'RSA-freestate':'Nightingales','RSA-northwest':'Dragonflies',
'WIN-jamaica':'Scorecards','WIN-barbados':'Prime Ribs','WIN-trinidad':'Red Forks','WIN-guyana':'Hairpin Eagles',
'WIN-leewardislands':'Hurricane Lamps','WIN-windwardislands':'Vol-au-Vents',
'PAK-punjab':'Pantries','PAK-sindh':'Dolly Mixtures','PAK-khyber':'Marker Pens','PAK-balochistan':'Bearings',
'IRE-leinster':'Lightbulbs','IRE-munster':'Radishes','IRE-ulster':'Knitwear','IRE-northwest':'Wafflers',
'ZIM-mashonaland':'Easels','ZIM-matabeleland':'Tuck Shops','ZIM-manicaland':'Mountebanks','ZIM-midlands':'Rhubarbs',
'OMA-dhofar':'Coconut Palms',
'ITA-lazio':'Sunday Roasts'
};
var GROUND_WORDS=['Oval','Park','Showgrounds','Recreation Ground','Stadium','Sports Club'];

function nation(code,name,short,adj,k,strength,names,skin,cities,regions,capsBase){
var n={code:code,name:name,short:short,adj:adj,kit:k,strength:strength,names:names,skin:skin,
cities:cities,capsBase:capsBase,provinces:[]};

var pool=NICKNAMES.slice(),h=hashString('nick:'+code);
for(var i=0;i<regions.length;i++){
h=Math.imul(h^(h>>>13),1103515245)>>>0;
var nick=pool.splice(h%pool.length,1)[0];
var region=regions[i];
var id=code+'-'+region.toLowerCase().replace(/[^a-z]+/g,'');
nick=PROVINCE_NICKS[id]||nick;
var hs=hashString('prov:'+id);
n.provinces.push({
id:id,name:region+' '+nick,short:region,region:region,nation:code,
code:region.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),
kit:kitFrom(hs%KIT_PALETTE.length),
strength:Math.round((0.3+((hs>>>8)%1000)/1000*0.5)*100)/100,
ground:region+' '+GROUND_WORDS[(hs>>>4)%GROUND_WORDS.length],
stadium:((hs>>>2)&1)?'docks':'westville'
});
}
return n;
}
var SK=function(o){return o;};
var NATIONS=[
nation('NAM','Namibia','Namibia','Namibian',kit('#162E70','#0E1D45','#E02836','#0E1D45'),0.45,'namibia',
SK({deep:3,brown:3,tan:1.5,fair:2}),['Windhoek','Walvis Bay','Swakopmund'],
['Khomas','Erongo','Otjozondjupa','Oshana','Hardap','Kunene'],{T20I:64,ODI:38}),
nation('RSA','South Africa','South Africa','South African',kit('#0A6A3A','#073F22','#F5C11E','#073F22'),0.86,'southafrica',
SK({deep:3,brown:2,tan:1.5,fair:2.5,olive:1}),['Johannesburg','Cape Town','Durban'],
['Gauteng','Western Cape','KwaZulu-Natal','Eastern Cape','Free State','North West'],{T20I:112,ODI:148}),
nation('ENG','England','England','English',kit('#112C68','#0A1A40','#DA2432','#0A1A40'),0.9,'british',
SK({porcelain:2,fair:3,tan:1,olive:1,brown:1,deep:1}),['London','Manchester','Birmingham'],
['Yorkshire','Lancashire','Surrey','Kent','Essex','Somerset'],{T20I:118,ODI:272}),
nation('IND','India','India','Indian',kit('#1860DB','#0B2259','#FF7A18','#0B2259'),0.95,'india',
SK({olive:3,brown:3,tan:2}),['Mumbai','Kolkata','Chennai'],
['Mumbai','Delhi','Karnataka','Tamil Nadu','Bengal','Punjab'],{T20I:110,ODI:256}),
nation('AUS','Australia','Australia','Australian',kit('#F8C91C','#0C5E35','#0C5E35','#0C5E35'),0.92,'aus_nz',
SK({porcelain:1,fair:3,tan:2,olive:1,brown:0.5}),['Sydney','Melbourne','Perth'],
['New South Wales','Victoria','Queensland','Western Australia','South Australia','Tasmania'],{T20I:104,ODI:240}),
nation('NZL','New Zealand','New Zealand','New Zealand',kit('#12151A','#0B0D10','#B8C1CC','#0A0C0F'),0.84,'aus_nz',
SK({porcelain:1,fair:3,tan:2,olive:1,brown:1.5}),['Auckland','Wellington','Christchurch'],
['Auckland','Wellington','Canterbury','Otago','Northern Districts','Central Districts'],{T20I:98,ODI:214}),
nation('PAK','Pakistan','Pakistan','Pakistani',kit('#0D6E35','#073A1E','#1FB156','#073A1E'),0.82,'pakistan',
SK({olive:3,tan:3,brown:2}),['Lahore','Karachi','Rawalpindi'],
['Punjab','Sindh','Khyber','Balochistan','Islamabad','Karachi'],{T20I:106,ODI:238}),
nation('SRI','Sri Lanka','Sri Lanka','Sri Lankan',kit('#0F317D','#081B4A','#F8C118','#081B4A'),0.74,'srilanka',
SK({brown:4,olive:2,deep:1}),['Colombo','Kandy','Galle'],
['Colombo','Kandy','Galle','Jaffna','Dambulla','Kurunegala'],{T20I:102,ODI:206}),
nation('WIN','West Indies','West Indies','West Indian',kit('#7A152B','#4A0C1A','#F4BC12','#4A0C1A'),0.72,'caribbean',
SK({deep:5,brown:3,olive:1}),['Bridgetown','Kingston','Port of Spain'],
['Jamaica','Barbados','Trinidad','Guyana','Leeward Islands','Windward Islands'],{T20I:96,ODI:218}),
nation('BAN','Bangladesh','Bangladesh','Bangladeshi',kit('#0B5D38','#063621','#DC2035','#063621'),0.66,'bangladesh',
SK({brown:4,olive:3}),['Dhaka','Chattogram','Sylhet'],
['Dhaka','Chattogram','Khulna','Rajshahi','Sylhet','Barishal'],{T20I:88,ODI:142}),
nation('AFG','Afghanistan','Afghanistan','Afghan',kit('#1456BA','#0C3373','#D41D2F','#0C3373'),0.72,'afghan',
SK({olive:3,tan:3,fair:1}),['Kabul','Kandahar','Herat'],
['Kabul','Kandahar','Herat','Balkh','Nangarhar','Kunduz'],{T20I:72,ODI:58}),
nation('IRE','Ireland','Ireland','Irish',kit('#12945B','#0B4D30','#162958','#0B4D30'),0.52,'british',
SK({porcelain:4,fair:3,tan:1}),['Dublin','Belfast','Malahide'],
['Leinster','Munster','Ulster','Connacht','North West','Midlands'],{T20I:70,ODI:64}),
nation('ZIM','Zimbabwe','Zimbabwe','Zimbabwean',kit('#CC1E2C','#7E111A','#FCD116','#7E111A'),0.5,'zimbabwe',
SK({deep:5,brown:2,fair:1}),['Harare','Bulawayo','Mutare'],
['Harare','Bulawayo','Mashonaland','Matabeleland','Manicaland','Midlands'],{T20I:76,ODI:142}),
nation('NED','Netherlands','Netherlands','Dutch',kit('#F26316','#16254D','#16254D','#16254D'),0.48,'dutch',
SK({porcelain:2,fair:4,tan:1,olive:1,brown:1}),['Amstelveen','The Hague','Rotterdam'],
['North Holland','South Holland','Utrecht','Gelderland','Brabant','Zeeland'],{T20I:62,ODI:72}),
nation('SCO','Scotland','Scotland','Scottish',kit('#332070','#1C1242','#E04A92','#1C1242'),0.46,'british',
SK({porcelain:4,fair:3,tan:1}),['Edinburgh','Aberdeen','Glasgow'],
['Edinburgh','Glasgow','Aberdeen','Dundee','Highlands','Borders'],{T20I:68,ODI:66}),
nation('USA','USA','USA','American',kit('#142B5E','#0C193B','#D41D2F','#0C193B'),0.42,'usa',
SK({fair:2,tan:2,olive:2,brown:2,deep:2}),['Dallas','New York','Houston'],
['New York','Texas','California','Florida','New Jersey','Georgia'],{T20I:40,ODI:36}),




nation('NEP','Nepal','Nepal','Nepali',kit('#1848A6','#0E2B66','#DC2035','#0E2B66'),0.41,'india',
SK({tan:3,olive:2,fair:1,brown:1}),['Kathmandu','Kirtipur','Pokhara'],
['Bagmati','Gandaki','Lumbini','Koshi','Madhesh','Karnali'],{T20I:62,ODI:40}),
nation('CAN','Canada','Canada','Canadian',kit('#D62328','#14161A','#F5F5F2','#14161A'),0.39,'usa',
SK({brown:3,tan:2,fair:2,deep:2,olive:1}),['Toronto','King City','Vancouver'],
['Ontario','British Columbia','Alberta','Quebec','Manitoba','Nova Scotia'],{T20I:72,ODI:98}),
nation('UAE','United Arab Emirates','UAE','Emirati',kit('#2F3742','#1A1F26','#D41D2F','#1A1F26'),0.41,'pakistan',
SK({tan:3,olive:2,brown:2,fair:1}),['Dubai','Abu Dhabi','Sharjah'],
['Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah','Fujairah'],{T20I:88,ODI:96}),
nation('OMA','Oman','Oman','Omani',kit('#B8162A','#6B0B17','#178040','#6B0B17'),0.4,'india',
SK({tan:3,olive:2,brown:2,fair:1}),['Muscat','Al Amerat','Sohar'],
['Muscat','Dhofar','Al Batinah','Ad Dakhiliyah','Ash Sharqiyah','Al Dhahirah'],{T20I:56,ODI:38}),



nation('ITA','Italy','Italy','Italian',kit('#1758C2','#0E2F69','#F5F5F2','#0E2F69'),0.38,'italy',
SK({fair:3,tan:3,olive:3,brown:1.5}),['Rome','Bologna','Milan'],
['Lazio','Lombardy','Emilia-Romagna','Veneto','Sicily','Tuscany'],{T20I:48,ODI:0}),
nation('PNG','Papua New Guinea','PNG','Papua New Guinean',kit('#CC1424','#14161A','#F5C11E','#14161A'),0.36,'png',
SK({deep:3,brown:4,tan:1}),['Port Moresby','Lae','Mount Hagen'],
['Central','Morobe','East New Britain','Western Highlands','Milne Bay','Madang'],{T20I:52,ODI:64})
];



var TEST_CAPS={NAM:0,RSA:362,ENG:714,IND:316,AUS:471,NZL:293,PAK:262,SRI:170,WIN:341,BAN:105,AFG:26,
IRE:41,ZIM:132,NED:0,SCO:0,USA:0,NEP:0,CAN:0,UAE:0,OMA:0,ITA:0,PNG:0};
NATIONS.forEach(function(n){n.capsBase.Test=TEST_CAPS[n.code]||0;n.testNation=TEST_CAPS[n.code]>0;});







var SECOND={
ENG:[['Durham','DUR','Jetlags'],['Sussex','SUS','Shanties'],['Glamorgan','GLA','Wellies'],['Derbyshire','DER','Falafels'],
['Leicestershire','LEI','Foxtrots'],['Worcestershire','WOR','Rapscallions']],
IND:[['Saurashtra','SAU','Pressure Cookers'],['Vidarbha','VID','Vacuum Flasks'],['Baroda','BAR','Staplers'],['Hyderabad','HYD','Alarm Clocks'],
['Kerala','KER','Hammocks'],['Assam','ASM','Teapots']],
AUS:[['Canberra','CBR','Comedians'],['Northern Territory','NTR','Stripers'],['North Queensland','NQL','Mosquito Nets'],['Gold Coast','GLD','Sun Loungers'],
['Hunter Valley','HUN','Picnic Blankets'],['Riverina','RIV','Sprinklers']],
RSA:[['Boland','BOL','Cavalcades'],['Border','BDR','Bulldozers'],['Northern Cape','NCA','Satnavs'],['Limpopo','LIM','Imps'],
['Mpumalanga','MPU','Rhinestones'],['Easterns','ETS','Extension Leads']],
NZL:[["Hawke's Bay",'HAW','Magpie Pies'],['Taranaki','TAR','Raincoats'],['Southland','STH','Snow Shovels'],['Nelson','NEL','Egg Cups'],
['Manawatu','MAN','Wheelbarrows'],['Bay of Plenty','BOP','Ice Lollies']],
PAK:[['Faisalabad','FAI','Wolf Whistles'],['Multan','MUL','Swivel Chairs'],['Peshawar','PES','Photocopiers'],['Sialkot','SIA','Stepladders'],
['Rawalpindi','RAW','Remote Controls'],['Gujranwala','GUJ','Light Bulbs']],
SRI:[['Matara','MAT','Mop Buckets'],['Badulla','BAD','Bean Bags'],['Anuradhapura','ANU','Coat Hangers'],['Ratnapura','RAT','Rubber Ducks'],
['Batticaloa','BTC','Bird Baths'],['Trincomalee','TCO','Trampolines']],
WIN:[['Antigua','ANT','Paddling Pools'],['St Lucia','STL','Patio Heaters'],['Grenada','GRE','Spice Racks'],['St Vincent','STV','Kites'],
['Dominica','DOM','Dishwashers'],['St Kitts','STK','Kitchen Sinks']],
BAN:[['Mymensingh','MYM','Oven Gloves'],['Rangpur','RAN','Paper Clips'],['Comilla','COM','Coffee Tables'],['Bogura','BOG','Bookends'],
['Jessore','JES','Jigsaws'],['Narayanganj','NGJ','Washing Lines']],
AFG:[['Ghazni','GHA','Gate Latches'],['Paktia','PKT','Pencil Cases'],['Bamyan','BAM','Butter Dishes'],['Laghman','LAG','Lamp Posts']],
IRE:[['Kerry','KER','Clothes Pegs'],['Donegal','DON','Draught Excluders'],['Wexford','WEX','Watering Cans'],['Sligo','SLI','Spare Keys']],
ZIM:[['Masvingo','MSV','Rock Cakes'],['Kariba','KAR','Life Jackets'],['Hwange','HWA','Hairbrushes'],['Chinhoyi','CHI','Chimney Sweeps']],
NED:[['Friesland','FRI','Feather Dusters'],['Groningen','GRO','Bike Bells'],['Limburg','LIM','Locksmiths'],['Flevoland','FLE','Food Mixers']],
SCO:[['Fife','FIF','Fish Fingers'],['Perthshire','PER','Potting Sheds'],['Ayrshire','AYR','Anoraks'],['Stirling','STI','Sticky Notes']],
USA:[['Illinois','ILL','Ironing Boards'],['Washington','WAS','Window Cleaners'],['Maryland','MAR','Mailboxes'],['Pennsylvania','PEN','Pogo Sticks']],
NAM:[['Karas','KAR','Cattle Grids'],['Omaheke','OMA','Odd Socks'],['Kavango','KAV','Tape Measures'],['Zambezi','ZAM','Zebra Crossings']],
NEP:[['Chitwan','CHI','Rice Cookers'],['Dhankuta','DHA','Thermos Flasks'],['Mustang','MUS','Hot Water Bottles'],['Ilam','ILA','Tea Strainers']],
CAN:[['Saskatchewan','SAS','Electric Blankets'],['New Brunswick','NBR','Woolly Socks'],['Newfoundland','NFL','Lobster Pots'],['Yukon','YUK','Woolly Hats']],
UAE:[['Umm Al Quwain','UAQ','Sun Visors'],['Al Ain','AIN','Desk Fans'],['Khor Fakkan','KHF','Beach Umbrellas'],['Dibba','DIB','Picnic Tables']],
OMA:[['Nizwa','NIZ','Coffee Pots'],['Sur','SUR','Fishing Nets'],['Salalah','SAL','Rain Gauges'],['Khasab','KHA','Ferry Tickets']],

ITA:[['Piedmont','PIE','Mountain Huts'],['Liguria','LIG','Harbour Lights'],['Campania','CAM','Pizza Ovens'],['Sardinia','SAR','Sun Hats']],
PNG:[['Enga','ENA','Rain Jackets'],['Eastern Highlands','EHI','Coffee Mugs'],['Manus','MNS','Rope Swings'],['New Ireland','NIR','Paper Fans']]
};
NATIONS.forEach(function(n){
var used={},h=hashString('nick2:'+n.code);
n.provinces.forEach(function(pv){used[pv.name.slice(pv.region.length+1)]=1;});
var pool=NICKNAMES.filter(function(x){return!used[x];});
n.second=(SECOND[n.code]||[]).map(function(s){
h=Math.imul(h^(h>>>13),1103515245)>>>0;
var dealt=pool.splice(h%pool.length,1)[0];
var nick=s[2]||dealt,region=s[0],id=n.code+'-'+region.toLowerCase().replace(/[^a-z]+/g,''),hs=hashString('prov:'+id);
return{id:id,name:region+' '+nick,short:region,region:region,nation:n.code,code:s[1],kit:kitFrom(hs%KIT_PALETTE.length),
strength:Math.round((0.12+((hs>>>8)%1000)/1000*0.34)*100)/100,
ground:region+' '+GROUND_WORDS[(hs>>>4)%GROUND_WORDS.length],stadium:((hs>>>2)&1)?'docks':'westville',second:true};
});
});






var KIT_MORE=[['#F2B705','#14264A','#14264A'],['#00A3E0','#0B2A4A','#F4ECD8'],['#F4ECD8','#14264A','#B81E2A'],
['#1A1A1A','#1A1A1A','#C8F03C'],['#8B5A2B','#2A1A0E','#F4ECD8']];
function kitRow(r){return{shirt:r[0],trousers:r[1],accent:r[2],helmet:darken(r[0]),cap:r[0]};}
function distinctKits(teams){
var K=TC.Kits,used=[],all=KIT_PALETTE.length+KIT_MORE.length;
if(!K||typeof K.clash!=='function')return;
teams.forEach(function(pv){
var hit=function(kt){return used.some(function(u){return K.clash(u,kt);});};
if(hit(pv.kit)){
var base=hashString('prov:'+pv.id)%KIT_PALETTE.length,pick=null;
for(var i=1;i<all&& !pick;i++){
var j=(base+i)%all,cand=j<KIT_PALETTE.length?kitFrom(j):kitRow(KIT_MORE[j-KIT_PALETTE.length]);
if(!hit(cand))pick=cand;
}
if(pick)pv.kit=pick;
}
used.push(pv.kit);
});
}
NATIONS.forEach(function(n){distinctKits(n.provinces.concat(n.second||[]));});


var CLUBS=[
{id:'wcc',name:'Westville CC',short:'Westville',code:'WCC',kit:kit('#8E2331','#EFE6D2','#E8B83A','#5E1622'),
strength:0.5,ground:'Westville Oval',stadium:'westville',
blurb:'Neat lawns, honest cricket and tea at 3:40. Your club.'},
{id:'dock',name:'Docks Dockers',short:'Docks',code:'DOC',kit:kit('#F26B1D','#33373C','#D7DCE0','#2A2E33'),
strength:0.62,ground:'Docks Park',stadium:'docks',
blurb:'Dockworkers in hi-vis. They bowl fast and hit hard.'},
{id:'cons',name:'Constabulary XI',short:'Constabulary',code:'CON',kit:kit('#1D2F5E','#161E33','#E8E8E8','#0F1626'),
strength:0.58,ground:'Station Road Rec',stadium:'westville',
blurb:'Off-duty police. Tight bowlers, slow runners.'},
{id:'uptn',name:'Uptown Gentlemen',short:'Uptown',code:'UPT',kit:kit('#F4ECD8','#F4ECD8','#14264A','#14264A'),
strength:0.55,ground:'The Uptown Lawns',stadium:'westville',
blurb:'Old money and good kit. They like to declare at lunch.'},
{id:'hill',name:'Hillcrest Hedgers',short:'Hillcrest',code:'HIL',kit:kit('#2F7A35','#F4ECD8','#FFE14D'),
strength:0.47,ground:'Hillcrest Park',stadium:'westville',
blurb:'A tidy suburban side. Steady bowlers, a good fielding unit.'},
{id:'river',name:'Riverside Retirees',short:'Riverside',code:'RIV',kit:kit('#0AA5A5','#12312F','#FFFFFF'),
strength:0.4,ground:'Riverside Bowls & Cricket Club',stadium:'westville',
blurb:'Average age 61, average run-up four steps. Deceptively tidy.'},
{id:'barn',name:"St Barnaby's Old Boys",short:"St Barnaby's",code:'STB',kit:kit('#6A2C91','#1F1530','#FFE14D'),
strength:0.44,ground:"St Barnaby's Top Field",stadium:'westville',
blurb:'Old boys of the school down the road. They still wear the blazer.'},
{id:'allot',name:'Northgate Allotments',short:'Northgate',code:'NOR',kit:kit('#7A5230','#2A1A0E','#9ACD32'),
strength:0.36,ground:'Northgate Allotment Field',stadium:'westville',
blurb:'They play on the field next to the vegetable gardens. A six can land in the beans.'}
];












var LOCAL_CLUBS={
ENG:[['Little Puddling CC','Little Puddling','LPC','The Village Green','A village green with the post office at long-on. It has not been hit yet.'],
['Grimsditch Mills','Grimsditch','GRM','Mill Lane','A mill-town side. They bowl fast and finish before the light goes.'],
['County Constabulary','Constabulary','CCO','Police Sports Ground','Off-duty police. Tight bowling, and every appeal is written down.'],
['Upper Featherby Gentlemen','Upper Featherby','UFG','The Manor Lawn','Old money and new pads. They declare at lunch, whatever the score.'],
['Kettlewick Town','Kettlewick','KTW','Kettlewick Rec','A tidy town side with a roller older than the captain.'],
['Lower Wending Veterans','Lower Wending','LWV','The River Meadow','Average age 63, average run-up four paces. Very hard to get out.'],
['Old Muddlesburians','Muddlesbury','OMB','The School Top Field','Old boys of Muddlesbury School. They still wear the blazer to bat.'],
['Nether Sprouting','Nether Sprouting','NSP','The Allotment Field','They play next to the vegetable gardens. A six can land in the runner beans.']],
AUS:[['Wattle Creek District','Wattle Creek','WCD','Wattle Creek Oval','A district club with a hard pitch and pies at the drinks break.'],
['Port Gritty Wharfies','Port Gritty','PGW','The Wharf Reserve','Wharf workers in hi-vis. They bowl short and enjoy it.'],
['Emergency Services XI','Emergency','ESX','Station Street Oval','Police, fire and ambulance. Always first to the ground.'],
['Harbourview Gentlemen','Harbourview','HVG','The Harbourview Lawns','Good kit and better views. Lunch is a sit-down affair.'],
['Bluegum Heights','Bluegum Heights','BGH','Bluegum Reserve','A suburban side with steady bowlers and keen fielders.'],
['Billabong Veterans','Billabong','BBV','The Billabong Ground','Mostly retired, all in wide hats. Very tidy bowlers.'],
['Saltbush University','Saltbush Uni','SBU','The Uni Oval','Students with time on their hands. They bat all day.'],
['Dusty Gully','Dusty Gully','DGY','Dusty Gully Paddock','A bush side. Most weeks there are a few kangaroos on the outfield.']],
RSA:[['Jakkalsdrif CC','Jakkalsdrif','JKD','Jakkalsdrif Oval','A town club with a braai at fine leg. Tea is at half past three.'],
['Reef Mines XI','Reef Mines','RMX','The Headgear Ground','Mine workers. They bowl fast on a hard, bouncy pitch.'],
['Traffic Department XI','Traffic Dept','TDX','The Depot Ground','Off-duty traffic officers. They stop everything.'],
['Oak Avenue Gentlemen','Oak Avenue','OAG','The Avenue Ground','Old money under old oak trees. Spotless whites, and a long lunch.'],
['Koppie Heights','Koppie Heights','KPH','Koppie Park','A suburban side on the hill. Steady bowlers, sharp fielders.'],
['Vaalbank Veterans','Vaalbank','VBV','The River Ground','Average age 60. They still play in hats from the 1980s.'],
['Old Kloofians','Old Kloofians','OKL','The College Field','Old boys of Kloof College. They sing the school song after every win.'],
['Karoo Dorp','Karoo Dorp','KRD','The Gravel Patch','A farm side from a small Karoo town. They play on a mat laid over gravel.']],
IND:[['Lakeside Gymkhana','Lakeside','LGY','The Lakeside Maidan','An old gymkhana with a pavilion clock that runs five minutes fast.'],
['Textile Mills XI','Textile Mills','TMX','The Mill Compound','Mill workers who play before the morning shift. They bowl fast before breakfast.'],
['Electricity Board XI','Electricity','EBX','The Power House Ground','A company side that hires good bowlers. Their floodlights never fail.'],
['Racecourse Gymkhana','Racecourse','RCG','The Gymkhana Lawns','Old money, white flannels and a waiter at drinks.'],
['Sector Nine Union','Sector Nine','SNU','Sector Nine Maidan','A colony side. Twelve matches go on at once on their maidan.'],
['Old Banyan XI','Old Banyan','OBX','The Banyan Tree Ground','Retired bankers who meet under the banyan tree. Every lbw is debated.'],
['Cantonment Old Boys','Cantonment','COB','The Parade Ground','Old boys of the cantonment school. Nets at six, sharp.'],
['Tennis Ball Cricketers','Tennis Ball','TBC','The Building Compound','They learned with a tennis ball between parked scooters. A leather ball still surprises them.']],
PAK:[['Canal Bank Gymkhana','Canal Bank','CBG','The Canal Bank Ground','An old club by the canal. Tea comes with samosas.'],
['Harbour Cranes XI','Harbour Cranes','HCX','The Container Yard','Port workers from the container yard. They hit the ball a long way.'],
['National Postal Board XI','Postal Board','NPB','The Sorting Office Ground','A department side. Good jobs for good players, and every delivery on time.'],
['Mall Road Gentlemen','Mall Road','MRG','The Club Lawns','Old families, pressed whites and a long lunch.'],
['Margalla Heights','Margalla','MGH','Margalla Park','A side from the foot of the hills. Steady and well drilled.'],
['Ravi Bank Veterans','Ravi Bank','RBV','The Riverside Ground','Retired schoolteachers. They argue every lbw, politely.'],
['Old Cadets','Old Cadets','OCA','The Drill Square','Old boys of the cadet college. They march out to bat.'],
['Street Corner XI','Street Corner','SCX','The Street','Tape-ball players from the street. A full-length pitch still looks long to them.']],
SRI:[['Lagoon Sports Club','Lagoon SC','LSC','The Lagoon Grounds',"A big club with a members' stand and an old wooden scoreboard."],
['Port City CC','Port City','PCC','The Wharf Grounds','A port side. Fast bowlers and short boundaries.'],
['Coastguard SC','Coastguard','CGD','The Coastguard Grounds','A services club. Up at five, bowling by six.'],
['Frangipani Club','Frangipani','FRC','The Frangipani Lawns',"An old members' club. The whites are pressed and the pitch is rolled flat."],
['Tea Estate Union','Tea Estate','TEU','The Estate Ground','A hill-country side from the tea estates. Used to fielding on slopes.'],
['Kelani Bank Veterans','Kelani Bank','KBV','The Riverside Grounds','Retired players who still bowl ten overs each. The captain does not dare take them off.'],
['Old Lighthousians','Lighthousians','OLH','The Fort Grounds','Old boys of a seaside college. The big match against their rivals still decides everything.'],
['Paddy Field XI','Paddy Field','PFX','The Paddy Field','A village soft-ball side. Their ground is a paddy field after the harvest.']],
NZL:[['Kowhai Bay CC','Kowhai Bay','KBC','Kowhai Domain','A seaside club with a wooden pavilion and a southerly every afternoon.'],
['Freezing Works XI','Freezing Works','FWX','The Works Ground','Workers from the meat freezing works. Cold weather never bothers them.'],
['Fire Brigade XI','Fire Brigade','FBX','The Station Ground','Off-duty firefighters. They leave at the first siren.'],
['Merino Gentlemen','Merino','MRN','The Homestead Lawn','Old farming money. Good wool jumpers, better lunches.'],
['Totara Heights','Totara Heights','TTH','Totara Park','A suburban side. Steady seamers and keen fielders.'],
['Riverbed Veterans','Riverbed','RBD','The Stopbank Ground','Retired farmers who bowl into the wind all day without a word.'],
['Kauri Old Boys','Kauri Old Boys','KOB','The College Ground','Old boys of Kauri College. Still not over a final they lost in 1987.'],
['Woolshed XI','Woolshed','WSX','The Woolshed Paddock','A farm side. The sheep are moved before play, most weeks.']],
WIN:[['Breadfruit Hill CC','Breadfruit Hill','BHC','Breadfruit Hill Pasture','A village club. The whole village watches from the wall.'],
['Sugar Factory XI','Sugar Factory','SFX','The Factory Yard','Workers from the sugar factory. They bowl fast in the heat.'],
['Customs House XI','Customs House','CHX','The Customs Ground',"Customs officers. They check everything, the bowler's front foot too."],
['Bay Club Gentlemen','Bay Club','BCG','The Bay Club Lawn','Old members in white caps. Lunch runs into the afternoon session.'],
['Hibiscus Heights','Hibiscus','HBH','Hibiscus Park','A tidy town side. Their keeper talks all day.'],
['Domino Club Veterans','Domino Club','DCV','The Shade Tree Ground','Retired players who play dominoes at drinks. They still bowl tidy.'],
['Old Mahoganians','Old Mahoganians','OMH','The College Pasture','Old boys of Mahogany College. They still talk about the 1994 schools final.'],
['Windball XI','Windball','WBX','The Back Street','Raised on windball cricket in the street. They hit everything over the wall.']],
BAN:[['Kadam Tala Krira Chakra','Kadam Tala','KTK','Kadam Tala Ground','A neighbourhood sports club with loud supporters and a louder drum.'],
['Jute Mills XI','Jute Mills','JMX','The Mill Ground','Mill workers from the river port. Strong arms, long throws.'],
['Savings Bank XI','Savings Bank','SBX','The Bank Colony Ground','A bank side. They save their best for the last over.'],
['Lakeview Gentlemen','Lakeview','LVG','The Club Lawn','Old money, good kit, and the best tea in the city.'],
['Tea Garden Sporting','Tea Garden','TGS','The Garden Ground','A side from the tea gardens. Patient batters, tidy spinners.'],
['Monsoon Veterans','Monsoon','MSV','The High Ground','Retired players who have seen every flood. They always pick the high ground.'],
['Old Shimulians','Old Shimulians','OSH','The College Field','Old boys of Shimul College. Their reunion is a forty-over match.'],
['Char Island XI','Char Island','CIX','The Sandbank','A side from a river island. Their ground moves a little every year.']],
AFG:[['Pomegranate Valley CC','Pomegranate','PVC','The Orchard Ground','A valley club. Fielders try not to stand under the trees.'],
['Dry Fruit Market XI','Dry Fruit Market','DFM','The Market Ground','Traders from the dry fruit market. They bargain for every run.'],
['Telephone Exchange XI','The Exchange','TEX','The Exchange Ground','Linesmen and operators. They always call the run.'],
['Hilltop Gentlemen','Hilltop','HTG','The Hilltop Lawn','Old families in good kit. Green tea at every drinks break.'],
['Snow Peak Union','Snow Peak','SPU','The Foothills Ground','A side from the foothills. Quick bowlers with long run-ups.'],
['Carpet Weavers XI','Carpet Weavers','CWX','The Bazaar Ground','Carpet weavers. Patient people: they can bat for two days.'],
['Kite Hill Old Boys','Kite Hill','KHO','The Kite Hill Ground','Old boys of the school on Kite Hill. They watch the kites between balls.'],
['Mountain Road XI','Mountain Road','MRX','The Gravel Pitch','A side from the mountain road. Their pitch has one flat spot, and they know where it is.']],
IRE:[['Ballykettle CC','Ballykettle','BKC','Ballykettle Lawn','A village club whose pavilion is also the town hall.'],
['Shipyard XI','Shipyard','SYX','The Slipway Ground','Shipyard workers. Big arms, short run-ups.'],
['Rates Office XI','Rates Office','ROX','The Office Field','Council clerks. They check the scorebook twice.'],
['Demesne Gentlemen','Demesne','DMG','The Demesne Lawn','Old estate money. They bring a hamper to every away game.'],
['Drumlin Heights','Drumlin','DRH','Drumlin Park','A town side from the hills. Seam bowlers who love a damp morning.'],
['Weir Veterans','The Weir','WRV','The Weir Field','Retired members who play every Saturday, in rain or heavier rain.'],
['Old Glenmorians','Old Glenmorians','OGM','The College Pitch','Old boys of Glenmore College. They play in caps older than they are.'],
['Hurling Field XI','Hurling Field','HFX','The Hurling Pitch','They share a hurling pitch. The goalposts are at fine leg.']],
ZIM:[['Msasa Sports Club','Msasa','MSC','The Msasa Ground','A club ringed by msasa trees. The trees turn red every spring, and the pitch turns brown.'],
['Copper Mine XI','Copper Mine','CMX','The Mine Ground','Mine workers. They bowl quick on a hard red pitch.'],
['Grain Board XI','Grain Board','GBX','The Silo Ground','A company side. Steady, sensible and paid on Fridays.'],
['Jacaranda Gentlemen','Jacaranda','JCG','The Jacaranda Lawn','Old money in pressed whites. The tea is better than the cricket.'],
['Granite Hills','Granite Hills','GRH','Granite Park','A side from the granite hills. Their batters love a hard pitch.'],
['Vlei Veterans','The Vlei','VLV','The Vlei Ground','Retired farmers. They bowl slow, and they bowl straight.'],
['Old Mopanians','Old Mopanians','OMP','The College Oval','Old boys of Mopane College. They still bat in the school cap.'],
['Kombi Rank XI','Kombi Rank','KRX','The Rank Ground','They play by the minibus rank. The drivers count every run out loud.']],
NED:[["Windvang '12",'Windvang','WVG','Sportpark De Molen','A club with a year in its name, as Dutch clubs have. The windmill is at third man.'],
['Havenploeg','Havenploeg','HVP','Sportpark De Kade','A dock crew from the harbour. They play hard and finish early.'],
['Waterschap XI','Waterschap','WTS','Sportpark De Sluis','A water board side. Nothing gets through their defence.'],
['Kasteel Gentlemen','Kasteel','KSG','Sportpark Het Kasteel','Old money from the canal houses. They declare when the coffee is ready.'],
["Tulpenveld '31",'Tulpenveld','TPV','Sportpark Tulpenveld','A tidy club by the bulb fields. Their outfield is very flat, like everything here.'],
['Oude Fietsers','Oude Fietsers','OUF','Sportpark De Fietsbrug','Veterans who cycle to every match, away games too.'],
['Old Lyceans','Old Lyceans','OLY','Sportpark Het Lyceum','Old boys of the city lyceum. They argue in three languages.'],
['Slootspringers','Slootspringers','SSP','Sportpark De Sloot','A polder side. Their fielders can clear a ditch from a standing start.']],
SCO:[['Muirfoot CC','Muirfoot','MFC','Muirfoot Park','A town club with a stone pavilion and a heater that works one day in three.'],
['Clydeside Riveters','Clydeside','CLR','The Yard Ground','Shipyard workers. They bowl into the wind and like it.'],
['Hydro Board XI','Hydro Board','HBX','The Dam Ground','Engineers from the hydro dam. They switch the floodlights on themselves.'],
['Glen Estate Gentlemen','Glen Estate','GEG','The Estate Lawn','Tweed money and tidy whites. Lunch is soup, then more soup.'],
['Bracken Brae','Bracken Brae','BKB','Bracken Park','A town side from the braes. Their seamers love a cold wind.'],
['Lochside Veterans','Lochside','LSV','The Lochside Field','Retired members who play in two jumpers each. Hard to get out.'],
['Craigvale FP','Craigvale FP','CFP','The School Field','Former pupils of Craigvale Academy. They still sit in their old house teams.'],
['Puddock Moss XI','Puddock Moss','PMX','The Moss Field','A wee side on a boggy field. Puddock is Scots for frog, and the frogs field at short leg.']],
USA:[['Pine Hollow CC','Pine Hollow','PHC','Pine Hollow Field','A club that rents a baseball field on Sundays. The mat goes down at 7 am.'],
['Freight Yard XI','Freight Yard','FYX','The Rail Yard Field','Freight workers from the rail yard. They hit it a long way.'],
["Sheriff's Department XI","Sheriff's Dept",'SHX','The County Field','Off-duty deputies. Their appeals are very formal.'],
['Brownstone Gentlemen','Brownstone','BSG','The Brownstone Lawn','An old club from the 1890s. Blazers on, phones off.'],
['Mapleton Heights','Mapleton','MPH','Mapleton Park','A suburban side with keen fielders and a cooler of iced tea.'],
['Bayou Veterans','Bayou','BYV','The Bayou Field','Retired engineers. They plan every single.'],
['Hickory Alumni','Hickory Alumni','HKA','The Campus Field','Graduates of Hickory College who learned the game in a dorm corridor.'],
['Interstate XI','Interstate','ISX','The Rest Stop Field','A side that meets halfway, at a field off the interstate. It is an hour from everyone.']],
NAM:[['Kameeldoorn CC','Kameeldoorn','KDC','Kameeldoorn Oval','A club with one big camel thorn tree. Everyone sits under it.'],
['Fish Factory XI','Fish Factory','FFX','The Jetty Ground','Fish factory workers from the coast. They can see the ball in the fog.'],
['Water Utility XI','Water Utility','WUX','The Reservoir Ground','A company side in a dry country. They count every drop, and every run.'],
['Farmhouse Gentlemen','Farmhouse','FHG','The Farmhouse Lawn','Old farming families. Play stops to watch the sunset, every time.'],
['Auas Heights','Auas Heights','AUH','Auas Park','A suburban side under the mountains. Good catchers in the dry air.'],
['Dry River Veterans','Dry River','DRV','The Riverbed Ground','Retired players whose ground is a riverbed. It floods once a year, and they know when.'],
['Quivertree Old Boys','Quivertree','QOB','The College Ground','Old boys of Quivertree College. They still meet every Friday.'],
['Cattle Post XI','Cattle Post','CPX','The Kraal Field','A farm side. The cattle are moved off the pitch on Saturday morning.']],
NEP:[['Ridgeback CC','Ridgeback','RBC','Ridgeback Ground','A town club on a ridge. A big hit rolls a long way down the hill.'],
['Brick Kiln XI','Brick Kiln','BKX','The Kiln Ground','Brick workers from the valley. They bowl all day without a break.'],
['Postal Service XI','Postal Service','PSX','The Sorting Office Field','Post office workers. Every throw goes to the right end.'],
['Rhododendron Gentlemen','Rhododendron','RHG','The Rhododendron Lawn','Old families in pressed whites. The hedge at long-on flowers red every spring.'],
['Valley Heights','Valley Heights','VLH','Valley Heights Park','A suburban side above the valley. Their spinners love the dry winter pitches.'],
['Trekking Veterans','Trekkers','TKV','The Base Camp Field','Retired mountain guides. They walk to every away game.'],
['Old Pinecrestians','Old Pinecrest','OPC','The College Ground','Old boys of Pinecrest College. They still wear the school tie to nets.'],
['Bus Park XI','Bus Park','BPX','The Bus Park Ground','They play beside the bus park. The conductors shout out the score with the bus times.']],
CAN:[['Maple Grove CC','Maple Grove','MGC','Maple Grove Park','A town club that takes the covers off in May, when the snow has gone.'],
['Lumber Yard XI','Lumber Yard','LYX','The Sawmill Field','Lumber workers. They hit the ball as if they are splitting logs.'],
['Transit Depot XI','Transit Depot','TDX','The Depot Field','Bus drivers from the city depot. Every run is on time.'],
['Lakeshore Gentlemen','Lakeshore','LSG','The Lakeshore Lawn','An old club from the 1850s. They mention it before the toss.'],
['Cedar Heights','Cedar Heights','CDH','Cedar Park','A suburban side with keen fielders. Half the team learned the game in another country.'],
['Hockey Rink Veterans','Hockey Rink','HRV','The Rink Field','Retired players who play ice hockey all winter. They field in the same crouch.'],
['Old Northfieldians','Old Northfield','ONF','The College Field','Old boys of Northfield College. They keep a scrapbook of every season.'],
['Snowplough XI','Snowplough','SPX','The Plough Depot Field','Snowplough drivers. They clear the outfield in spring, then play on it.']],
UAE:[['Palm Creek CC','Palm Creek','PCC','Palm Creek Oval','A club beside the creek. Play starts at seven in the morning, before the heat.'],
['Tower Crane XI','Tower Crane','TCX','The Site Ground','Building-site workers. They play on Friday mornings, their one day off.'],
['Airport Staff XI','Airport Staff','APX','The Runway Field','Airport ground staff. A plane lands over long-on every two minutes.'],
['Marina Gentlemen','Marina','MRG','The Marina Lawn','Bankers in new whites. They book the nets a year ahead.'],
['Dune View Heights','Dune View','DVH','Dune View Park','A suburban side by the desert. The outfield is fast, and the sand blows on to the pitch.'],
['Night League Veterans','Night League','NLV','The Floodlit Field','Retired players who only play at night, when it is cooler.'],
['Old Creeksiders','Old Creekside','OCS','The School Field','Old boys of Creekside School. Some fly in from abroad for the big games.'],
['Car Park XI','Car Park','CPK','The Mall Car Park','They play in a shopping mall car park after closing time. The security guard keeps score.']],
OMA:[['Wadi Side CC','Wadi Side','WSC','The Wadi Ground','A club beside a dry riverbed. When it rains, the riverbed fills and play stops.'],
['Oil Field XI','Oil Field','OFX','The Pipeline Ground','Oil workers on a day off. They hit the ball hard and low.'],
['Port Authority XI','Port Authority','PAX','The Harbour Field','Harbour staff. They read the wind off the water.'],
['Old Fort Gentlemen','Old Fort','OFG','The Fort Lawn','Old families who play under a fort wall. Lunch lasts an hour and a half.'],
['Mountain View Heights','Mountain View','MVH','Mountain View Park','A suburban side below the mountains. Their quick bowlers like the morning breeze.'],
['Dhow Harbour Veterans','Dhow Harbour','DHV','The Boatyard Field','Retired fishermen. They catch everything that comes to them.'],
['Old Seafrontians','Old Seafront','OSF','The School Field','Old boys of Seafront School. They still sing the school song at the toss.'],
['Souq XI','Souq','SQX','The Market Ground','Market traders. They add up the runs faster than the scorer.']],

ITA:[['Tiber Bank CC','Tiber Bank','TBK','The Tiber Field','A club on the river in Rome. A big six lands in the water.'],
['Tile Works XI','Tile Works','TWX','The Tile Yard','Tile makers from Emilia. They bowl long spells without a fuss.'],
['Railway Staff XI','Railway Staff','RSX','The Station Field','Railway workers. They start every game on the minute.'],
['Portico Gentlemen','Portico','PTG','The Portico Lawn','Old families from Bologna in pressed whites. Lunch takes two hours.'],
['Olive Grove Heights','Olive Grove','OGH','Olive Grove Park','A suburban side outside Rome. The spinners like the dry summer pitches.'],
['Scooter Club Veterans','Scooter Club','SCV','The Piazza Field','Retired players who ride to every game on scooters.'],
['Old Seven Hillians','Old Seven Hills','OSH','The College Field','Old boys of Seven Hills College. Their scorer writes in fountain pen.'],
['Market Square XI','Market Square','MSQ','The Square','They play in the square after the market packs up. The cafe owners bring out chairs to watch.']],
PNG:[['Amenity Park CC','Amenity Park','AMP','Amenity Park','The big club in Port Moresby, near the harbour. The national side trains here too.'],
['Copra Shed XI','Copra Shed','CSX','The Copra Field','Coconut plantation workers. They throw the ball in flat and hard.'],
['Harbour Pilots XI','Harbour Pilots','HPX','The Wharf Field','Port staff. A ship\'s horn is the signal for the drinks break.'],
['Paga Hill Gentlemen','Paga Hill','PHG','The Paga Hill Lawn','Old families in pressed whites, on the headland with the best view of the harbour.'],
['Sea View Heights','Sea View','SVH','Sea View Park','A suburban side above the harbour. The sea breeze helps the swing bowlers.'],
['Stilt Village Veterans','Stilt Village','SVV','The Waterfront Field','Retired players from the village on stilts over the water. They walk to the ground along the boardwalk.'],
['Old Hillsiders','Old Hillside','OHS','The School Field','Old boys of Hillside School. They still play in the school colours.'],
['League Fans XI','League Fans','LFX','The Footy Field','Rugby league fans who play cricket in the off season. They dive on every ball.']]
};


var LOCAL_NICKS={
'ENG-surrey':'Commuters','ENG-somerset':'Hay Bales',
'IND-mumbai':'Local Trains','IND-delhi':'Auto Rickshaws','IND-karnataka':'Traffic Jams','IND-tamilnadu':'Steel Tumblers',
'IND-bengal':'Tram Bells','IND-punjab':'Tractors',
'PAK-islamabad':'Pine Cones','PAK-karachi':'Camel Carts',
'SRI-colombo':'Sea Breezes','SRI-kandy':'Tea Pluckers','SRI-galle':'Ramparts','SRI-jaffna':'Palmyras','SRI-dambulla':'Rock Climbers',
'SRI-kurunegala':'Coconut Scrapers',
'BAN-dhaka':'Rickshaw Bells','BAN-chattogram':'Container Ships','BAN-khulna':'Mangroves','BAN-rajshahi':'Mango Crates',
'BAN-sylhet':'Tea Tins','BAN-barishal':'Launch Horns',
'AFG-kabul':'Kite Strings','AFG-kandahar':'Pomegranates','AFG-herat':'Glassblowers','AFG-balkh':'Silk Roads',
'AFG-nangarhar':'Orange Groves','AFG-kunduz':'Watermelons',
'IRE-connacht':'Stone Walls','IRE-midlands':'Turf Stacks',
'ZIM-harare':'Flame Lilies','ZIM-bulawayo':'Steam Trains',
'NED-northholland':'Cheese Wheels','NED-southholland':'Greenhouses','NED-utrecht':'Bike Racks','NED-gelderland':'Orchards',
'NED-brabant':'Sausage Rolls','NED-zeeland':'Mussel Pots',
'SCO-edinburgh':'Cobbles','SCO-glasgow':'Tenements','SCO-aberdeen':'Granite Slabs','SCO-dundee':'Marmalades',
'SCO-highlands':'Midge Nets','SCO-borders':'Tweed Jackets',
'USA-newyork':'Yellow Cabs','USA-texas':'Ten-Gallon Hats','USA-california':'Smoothies','USA-florida':'Flip-Flops',
'USA-newjersey':'Turnpikes','USA-georgia':'Porch Swings',
'NAM-khomas':'Water Tanks','NAM-erongo':'Fog Horns','NAM-otjozondjupa':'Windpumps','NAM-oshana':'Grain Baskets',
'NAM-hardap':'Date Palms','NAM-kunene':'Sand Tracks',
'NEP-bagmati':'Momo Steamers','NEP-gandaki':'Paragliders','NEP-lumbini':'Rice Paddies','NEP-koshi':'Rope Bridges',
'NEP-madhesh':'Bicycle Bells','NEP-karnali':'Mule Trains',
'CAN-ontario':'Snow Tyres','CAN-britishcolumbia':'Log Rafts','CAN-alberta':'Pickup Trucks','CAN-quebec':'Toboggans',
'CAN-manitoba':'Grain Elevators','CAN-novascotia':'Lighthouse Keepers',
'UAE-dubai':'Escalators','UAE-abudhabi':'Speedboats','UAE-sharjah':'Market Stalls','UAE-ajman':'Dhow Builders',
'UAE-rasalkhaimah':'Mountain Roads','UAE-fujairah':'Water Taxis',
'OMA-muscat':'Harbour Walls','OMA-dhofar':'Camel Bells','OMA-albatinah':'Fishing Boats','OMA-addakhiliyah':'Fort Gates',
'OMA-ashsharqiyah':'Turtle Beaches','OMA-aldhahirah':'Water Channels',

'ITA-lazio':'Espresso Cups','ITA-lombardy':'Fog Lamps','ITA-emiliaromagna':'Cheese Graters','ITA-veneto':'Canal Boats',
'ITA-sicily':'Lemon Groves','ITA-tuscany':'Leaning Towers',
'PNG-central':'Stilt Houses','PNG-morobe':'Cargo Ships','PNG-eastnewbritain':'Coconut Groves','PNG-westernhighlands':'Bed Socks',
'PNG-milnebay':'Fruit Bowls','PNG-madang':'Lagoon Swimmers'
};







var LEAGUE_NAMES={
NAM:['Long Drive League','LONG DRIVE','Long Drive T20 Cup'],
RSA:['Highveld Storm League','HIGHVELD STORM','Highveld Storm T20 Cup'],
ENG:['Bad Light League','BAD LIGHT','Bad Light T20 Cup'],
AUS:['Back Paddock League','BACK PADDOCK','Back Paddock T20 Cup'],
NZL:['Gumboot League','GUMBOOT','Gumboot T20 Cup'],
IND:['Chai Break League','CHAI BREAK','Chai Break T20 Cup'],
PAK:['Five Rivers League','FIVE RIVERS','Five Rivers T20 Cup'],
SRI:['Coconut Grove League','COCONUT GROVE','Coconut Grove T20 Cup'],
WIN:['Trade Wind League','TRADE WIND','Trade Wind T20 Cup'],
BAN:['Mango Season League','MANGO SEASON','Mango Season T20 Cup'],
AFG:['Mountain Pass League','MOUNTAIN PASS','Mountain Pass T20 Cup'],
IRE:['Soft Rain League','SOFT RAIN','Soft Rain T20 Cup'],
ZIM:['Red Soil League','RED SOIL','Red Soil T20 Cup'],
NED:['Headwind League','HEADWIND','Headwind T20 Cup'],
SCO:['Sideways Rain League','SIDEWAYS RAIN','Sideways Rain T20 Cup'],
USA:['Borrowed Field League','BORROWED FIELD','Borrowed Field T20 Cup'],
NEP:['Thin Air League','THIN AIR','Thin Air T20 Cup'],
CAN:['Short Summer League','SHORT SUMMER','Short Summer T20 Cup'],
UAE:['Early Start League','EARLY START','Early Start T20 Cup'],
OMA:['Hot Sand League','HOT SAND','Hot Sand T20 Cup'],
ITA:['Long Lunch League','LONG LUNCH','Long Lunch T20 Cup'],
PNG:['Sea Breeze League','SEA BREEZE','Sea Breeze T20 Cup']
};










var FC_NAMES={
IND:['Rajma Trophy','RAJMA TROPHY','the Rajma Trophy (a silver pot with a lid)',1934,'Some sides spend two days on the train to reach an away game.'],
AUS:['Sheepfold Shield','SHEEPFOLD','the Sheepfold Shield (wood and silver; it takes two people to lift)',1892,'The final is at the top side\'s ground. The crowd brings its own chairs.'],
ENG:['Shires Championship','SHIRES','the Shires Championship trophy (a silver cup with three handles)',1890,'The season starts in April. Most fielders wear three jumpers.'],
NZL:['Woolly Blanket Shield','WOOLLY BLANKET','the Woolly Blanket Shield (it travels in a woollen bag)',1906,'The first round is in October, when the mornings are still cold.'],
RSA:['Karoo Shield','KAROO SHIELD','the Karoo Shield (a round shield of dark wood)',1889,'Half the sides fly over the Karoo to play the other half.'],
PAK:['Indus Valley Trophy','INDUS VALLEY','the Indus Valley Trophy (a tall silver jug)',1953,'The pitches are flat. The first innings often runs into the third day.'],
SRI:['Cinnamon Trophy','CINNAMON','the Cinnamon Trophy (a silver box; it smells of cinnamon)',1988,'The rain comes in the afternoon. Play starts early to beat it.'],
WIN:['Inter-Island Shield','INTER-ISLAND','the Inter-Island Shield (a silver map of the islands)',1965,'Every away game is a flight to another island.'],
BAN:['Delta Trophy','DELTA TROPHY','the Delta Trophy (a silver river boat with a sail)',2000,'Some away games start with a ferry across the river.'],
AFG:['Pomegranate Trophy','POMEGRANATE','the Pomegranate Trophy (a silver pomegranate)',2017,'The grounds are high up. The ball carries further in the thin air.'],
IRE:['Stone Wall Shield','STONE WALL','the Stone Wall Shield (slate, in an oak frame)',2013,'Most grounds have a stone wall for a boundary.'],
ZIM:['Balancing Rocks Cup','ROCKS CUP','the Balancing Rocks Cup (three stones, one on top of the other)',1903,'Named for the granite rocks near Harare that stand on top of each other.'],
NED:['Polder Trophy','POLDER','the Polder Trophy (a silver windmill; the sails turn)',1995,'Most grounds are on land taken back from the sea, behind the dykes.'],
SCO:['Heather Shield','HEATHER','the Heather Shield (silver, with heather pressed under glass)',1996,'Play starts at eleven if the rain has stopped.'],
USA:['Coast to Coast Trophy','COAST TO COAST','the Coast to Coast Trophy (a silver map of the country)',2004,'The two sides in the final can be five hours apart by plane.'],
NAM:['Quiver Tree Shield','QUIVER TREE','the Quiver Tree Shield (a quiver tree, carved in wood)',1990,'The away trips are long drives on gravel roads.'],

NEP:['Valley Shield','VALLEY SHIELD','the Valley Shield (a silver bowl with seven peaks round the rim)',2011,'Most games are in the valley. The away sides come by bus over the hills.'],
CAN:['Great Lakes Trophy','GREAT LAKES','the Great Lakes Trophy (a silver canoe)',2010,'The season is short. The first game is in May and the final is before the leaves fall.'],
UAE:['Seven Emirates Trophy','SEVEN EMIRATES','the Seven Emirates Trophy (seven silver stars on a stone base)',2009,'In the hot months play starts at dawn and stops at noon.'],
OMA:['Dhow Trophy','DHOW TROPHY','the Dhow Trophy (a model dhow in dark wood)',2012,'Every ground is near the sea. The afternoon breeze helps the swing bowlers.'],

ITA:['Seven Hills Shield','SEVEN HILLS','the Seven Hills Shield (a silver plate with seven hills on its rim)',2008,'Most games are near Rome. The away sides come down from the north by train.'],
PNG:['Kundu Drum Shield','KUNDU DRUM','the Kundu Drum Shield (a carved wooden drum)',2010,'Most games are in Port Moresby. The away sides fly in, because no road joins the big towns.']
};


function fcNames(code,g){
var row=g!=='f'&&typeof code==='string'?FC_NAMES[code]:null,n=typeof code==='string'?byCode[code]:null;
if(!row)return{name:(n?n.name+' ':'')+'First-Class Championship',short:'FC',trophy:'the four-day shield (it is a tray)',since:0,line:'',own:false};
return{name:row[0],short:row[1],trophy:row[2],since:row[3],line:row[4],own:true};
}



var FC_POINTS_NATIONS={IND:1};
function fcPointsOn(code){return FC_POINTS_NATIONS[code]===1;}

var FC_FINAL_RULE='The final is five days. A draw goes to the side ahead on first innings.';












var SCHOOL_ROWS={
RSA:[
['toffies','Toffies','Toffies','TOF','#0E3B7A','#F4ECD8','Toffies Oval','Top of the schools rankings most weeks. The first XI trains on Sundays too.','Top of the rankings, most weeks'],
['greyish','Greyish College','Greyish','GRY','#1F3A6E','#C9CED6','The Greyish Oval','Produces national players at a steady rate. The trophy cabinet is full.','The national-player factory'],
['archbishops','Archbishops','Archbishops','ARB','#14264A','#B8D4F0','The Archbishops Lawn','Blazers, Latin and a cover drive taught in three movements. Visitors get a map to the tea room.','Famous for its cover drives'],
['snacks','SNACKS College','SNACKS','SNK','#0F2A5C','#F2C230','SNACKS Top Field','The oldest school in the land, and it mentions this. The scorebook is bound in leather.','The oldest school in the land'],
['maritzburger','Maritzburger College','Maritzburger','MTZ','#8E1B22','#1A1A1A','Goldstone Field','Red, black and very old. The first XI has its own roller.','Has its own roller'],
['kingedmund','King Edmund IX School','King Edmund','KE9','#B81E2A','#14264A','The King Edmund Bowl','Turns out Test players year after year. The honours boards are running out of wall.','The honours boards are full'],
['dhighest','Durban Highest School','Durban Highest','DHI','#6A1F2B','#E8B83A','The Highest Ground','More Test caps than any school in the land, and it\'s read out in assembly.','The most Test caps'],
['rondebush',"Rondebush Boys' High",'Rondebush','RNB','#123E2B','#F4ECD8','Under the Mountain Field','Under the mountain and over the moon about their first XI. The cloud rolls down the mountain at three, so they bat first.','Under the mountain']
],
ENG:[
['eatonmess','Eaton Mess College','Eaton Mess','ETM','#7FB8DE','#14264A','The Ploughed End','Tailcoats, a very old grudge and an annual fixture at a famous ground. The parents bring hampers.','Tailcoats and a very old grudge'],
['barrow','Barrow-on-the-Hill School','Barrow Hill','BRW','#14264A','#F4ECD8','The Sixth Form Ground','Straw boaters in the stand and a two-day grudge in the middle. They sing about it at length.','Straw boaters and a long song'],
['windmillfield','Windmillfield','Windmillfield','WMF','#1D2F5E','#D8282E','The Edgarley Nets','A sports factory with lessons attached. Owns more bowling machines than some counties.','More bowling machines than a county'],
['wellies','Tonbridge Wellies School','Wellies','TWL','#0B2A5B','#7FB8DE','The Head\'s Field','Their academy has its own cricket academy. The outfield is like a carpet.','An outfield like a carpet'],
['sedbleak','Sedbleak School','Sedbleak','SDB','#1F4A2C','#C9A227','Up the Fell Field','Up a hill, often in the rain. The quicks bowl in sweaters.','Up a hill, in the rain'],
['giftwrap','Giftwrap School','Giftwrap','GFW','#1A1A1A','#C2A14D','The Peacock Field','Polished like a new ball, from the shoes to the roller.','Polished like a new ball'],
['winchestnut','Winchestnut College','Winchestnut','WCN','#5A1E2B','#F4ECD8','The Water Meadow','Very clever, very polite, and they\'ll run you out.','They\'ll run you out'],
['roundabout','Roundabout School','Roundabout','RDB','#2D3E7A','#9B2335','The Bottom Field','Out in the fields and quietly very good. The square is one of the best in the county.','Quietly very good']
],
IND:[
['duel','IES Duel English School','Duel English','IED','#0E3B7A','#F4ECD8','The Dadar Nets','Three nets, eleven hundred pupils and a queue for the bowling crease that starts at six.','A queue for the nets at six'],
['skittish','Bombay Skittish School','Skittish','BSK','#1D4E89','#C8102E','The Maidan End','Kilts on Founders\' Day and very nervous in the nineties. The tuck shop does excellent vada pav.','Nervous in the nineties'],
['postmodern','Postmodern School','Postmodern','PMS','#14264A','#F2C230','The Barakhamba Ground','Delhi\'s old favourite. The pavilion clock runs fifteen minutes fast, on purpose, for the openers.','The clock runs fast for the openers'],
['dune','The Dune School','The Dune','DUN','#0D3B66','#C9CED6','The Hill Field','Up in the hills. Their spinners loop it into the thin air and wait.','Spinners in the thin air'],
['wideyalaya','Kendriya Wideyalaya','Wideyalaya','KVW','#2F5D9E','#F2C230','The Central Ground','A school in every town, and a first XI in every one.','A school in every town'],
['mayonnaise','Mayonnaise College','Mayonnaise','MAY','#6E1A2D','#E8C66B','The Polo Ground','Palace blazers and a polo team on the side.','Palace blazers'],
['doily','Doily College','Doily','DOY','#7A1C2E','#F4ECD8','The Old Ground','Lace curtains in the pavilion and a doily under every teacup. The fielding is very neat.','Very neat fielding'],
['sherwould','Sherwould College','Sherwould','SHW','#1F4A2C','#E8B83A','The Lake Field','By the lake. Every six is a boat trip for the twelfth man.','Every six a boat trip']
],
AUS:[
['butterscotch','Butterscotch College','Butterscotch','BSC','#8E2331','#F2C230','The Tartan Oval','Melbourne, tartan and the oldest rivalry in town. The first XI takes it more seriously than the footballers.','Tartan and the oldest rivalry'],
['glamour','Melbourne Glamour School','Glamour','MGL','#14264A','#7FB8DE','The Bluestone Oval','Bluestone walls, very good shoes and a strong batting line-up.','Very good shoes'],
['alfresco','Prince Alfresco College','Prince Alfresco','PAL','#5A1E2B','#F2C230','The Kensington End','Adelaide\'s finest. Lunch is served outside. Has produced a Test captain.','Has produced a Test captain'],
['westerly','Westerly College','Westerly','WST','#0F2A5C','#C8102E','The Sea Breeze Oval','Perth. The sea breeze arrives at three o\'clock, and so do their seamers.','Seamers on the sea breeze'],
['nudgenudge','Nudge-Nudge College','Nudge-Nudge','NNC','#1A1A1A','#8E2331','The Brisbane Paddock','Brisbane. Nudges the ball into the gaps for six hours and calls it a philosophy.','Nudges it into the gaps'],
['kingpins','The Kingpin\'s School','Kingpin\'s','KPS','#B81E2A','#14264A','The Parade Ground','Red coats, a parade ground and a very straight cover drive.','A very straight cover drive'],
['seashore','Seashore School','Seashore','SEA','#0B2A5B','#F4ECD8','The Harbour Field','North of the harbour, by the water. The fielders know the tide times.','The fielders know the tides'],
['cranberry','Cranberry School','Cranberry','CRB','#7A1C2E','#E8B83A','The Eastern Oval','Harbour views from the slips. The cordon talks about property prices between overs.','Harbour views from the slips']
],
NZL:[
['hiviz','Christchurch Boys\' Hi-Viz','Hi-Viz','CHV','#0F2A5C','#C8F03C','The Hagley End','More national schools titles than anyone. The first XI is nearly always in the final.','Always in the final'],
['buoyant','Otago Buoyant High','Buoyant','OBH','#0E3B7A','#F2C230','The Harbour Terrace','Dunedin. Wears two sweaters in summer and floats the ball into the wind.','Two sweaters in summer'],
['kingsize','Kingsize College','Kingsize','KSZ','#1A1A1A','#B81E2A','The Otahuhu Oval','Auckland, blazers and a fast-bowling production line.','A fast-bowling production line'],
['clamour','Auckland Clamour School','Clamour','ACL','#14264A','#E8B83A','The Mountain Field','Very loud, very proud, and two thousand pupils watching the first XI from the bank.','Two thousand on the bank'],
['gale','Wellington Gale College','Gale','WGC','#0B2A5B','#B8D4F0','The Basin End','Wellington. The wind helps the swing bowlers.','The wind helps the swing'],
['hammerton','Hammerton Boys\' High','Hammerton','HMB','#8E2331','#14264A','The Waikato Field','Hits the ball very hard and apologises afterwards.','Hits hard, apologises'],
['balmy','Balmy Boys\' High','Balmy','BBH','#1F4A2C','#F4ECD8','The Manawatu Ground','Palmerston North, where it is never quite as balmy as the name says.','Never quite balmy'],
['sunshine','Nelson Sunshine College','Sunshine','NSC','#2D3E7A','#F28C28','The Orchard Oval','The sunniest school in the land. Plays with the sunscreen on and the apples ripening.','The sunniest school in the land']
],
PAK:[
['itchybison','Itchy Bison College','Itchy Bison','IBC','#1F4A2C','#C9A227','The Lahore Lawns','Lahore\'s grandest lawns. Has produced a World Cup-winning captain.','The grandest lawns in Lahore'],
['guvnor','Guv\'nor College Lahore','Guv\'nor','GVC','#5A1E2B','#F4ECD8','The Ravi Ground','An old college with older nets, and a fast bowler in every one of them.','Older nets than anyone'],
['grandstand','Karachi Grandstand School','Grandstand','KGS','#14264A','#C8102E','The Clifton Field','Karachi. Every pupil owns a tape-ball and a strong view on the lbw law.','A strong view on lbw'],
['lighthouse','Lighthouse School','Lighthouse','LHS','#0F2A5C','#F2C230','The Seafront Nets','A school in every city, and a fast bowler in every one of them.','A fast bowler in every city'],
['florence','Florence College, Ghora Gully','Florence','FLC','#0E6B47','#F4ECD8','The Pine Hill Ground','Up in the hills with the pine trees. Gully is the fielder nearest the cliff.','Gully is nearest the cliff'],
['cadence','Cadence College','Cadence','CDC','#3E4C59','#E8B83A','The Parade Field','Marches onto the field in step. Bowls in step. Appeals in step.','Appeals in step'],
['burntball','Burnt Ball School','Burnt Ball','BBS','#8E2331','#1A1A1A','The Abbottabad Field','High up, cold mornings, hot tea. The ball swings for the first hour.','Cold mornings, hot tea'],
['gritty','The Gritty School','Gritty','GRT','#B81E2A','#14264A','The Dusty Ground','Plays on a ground with more dust than grass. Their fielders never dive. They slide.','More dust than grass']
],
SRI:[
['royaljelly','Royal Jelly College','Royal Jelly','RJC','#14264A','#F2C230','The Reid Avenue Ground','Colombo blue and gold. The Big Match against the old rivals is three days long and nearly a holiday.','The Big Match is nearly a holiday'],
['thunderstan','Thunderstan College','Thunderstan','THC','#0B2A5B','#B8D4F0','The Thunder Field','Colombo. Louder than the thunder, which is saying something in April.','Louder than the thunder'],
['richmonsoon','Richmonsoon College','Richmonsoon','RMS','#0E6B47','#C8102E','The Galle Fort End','Galle. Plays through the monsoon rain.','Plays through the monsoon'],
['bails','Prince of Bails\' College','Prince of Bails','POB','#1A1A1A','#E8B83A','The Moratuwa Ground','Moratuwa. Keeps a bail from every stump its bowlers hit. The cabinet is full.','A cabinet full of bails'],
['kingswing','Kingswing College','Kingswing','KSW','#5A1E2B','#F2C230','The Hill Capital Ground','Kandy. The ball swings round the hills in the morning.','Swing round the hills'],
['lycra','Lycra International','Lycra','LYC','#2D3E7A','#F4ECD8','The Stretch Field','Very modern. The whites are a new stretch fabric.','Very stretchy whites'],
['getaway','Getaway College','Getaway','GTW','#0AA5A5','#14264A','The Escape Ground','Runs a quick single off every ball it can.','A quick single off every ball'],
['friction','Science Friction College','Science Friction','SFC','#3E4C59','#C8F03C','The Laboratory Field','Works out the required rate to four decimal places. Then misses it by one run.','The required rate, to four places']
],
WIN:[
['combover','Combover School','Combover','CMB','#5A1E2B','#F2C230','The Barbados Bowl','Barbados. More Test cricketers than any school in the islands, and a famous singer they mention less.','More Test players than anyone'],
['harrisand','Harrisand College','Harrisand','HRS','#14264A','#C8102E','The Crumpton Street Field','Better known for the books. Then their old pupils started playing Test cricket.','Better known for the books'],
['kingstorm','Kingstorm College','Kingstorm','KST','#5A1E2B','#7FB8DE','The North Street Ground','Kingston. Fast bowlers with long run-ups.','Long run-ups'],
['jamboree','Jamboree College','Jamboree','JBR','#0B2A5B','#C8F03C','The Hope Road Field','Every match is a party in the stand. The cricket is also very good.','A party in the stand'],
['dodgeball','The Dodgeball School','Dodgeball','DGB','#1F4A2C','#F2C230','The Lodge Hill Ground','Bounces you, then dodges your bouncer. They practise both.','Bounces you, dodges yours'],
['fondant','Fondant School','Fondant','FON','#C8102E','#F4ECD8','The Sugar Cane Field','A pace bowling factory. The quickest bowlers in the islands.','A pace bowling factory'],
['queensroti','Queen\'s Roti College','Queen\'s Roti','QRT','#14264A','#E8B83A','The Savannah End','Port of Spain, by the Savannah. Lunch is excellent, and they will tell you so.','An excellent lunch'],
['warmers','Warmer\'s School','Warmer\'s','WRM','#B81E2A','#F4ECD8','The Heroes Field','One of the oldest schools in the islands. Always warm, always early, always appealing.','Always appealing']
],
BAN:[
['sportsfactory','Savar Sports Factory','Sports Factory','SSF','#0E6B47','#C8102E','The Savar Nets','A school built for sport. Half the national side came through its gates.','Half the national side'],
['muddle','Dhaka Residential Muddle College','Muddle College','DRM','#14264A','#F2C230','The Mohammadpur Field','Boarders, early bells and a first XI that knows what it\'s doing.','Early bells'],
['labrador','Labrador High School','Labrador','LAB','#1D4E89','#F4ECD8','The Dhanmondi Ground','Loyal, keen and chases everything in the field.','Chases everything'],
['fantastica','Scholastic Fantastica','Fantastica','SCF','#6A2C91','#F2C230','The Gulshan Field','Uniforms pressed, appeals rehearsed.','Appeals rehearsed'],
['idle','Idle School','Idle','IDL','#3E4C59','#F28C28','The Rest Day Field','Not idle at all. Practises before school, after school and in the corridors.','Not idle at all'],
['mapleleg','Maple Leg International','Maple Leg','MLG','#B81E2A','#F4ECD8','The Leg Side Field','Hits everything to leg. The off side has a bench on it.','Everything to leg'],
['collywobbles','Rajshahi Collywobbles School','Collywobbles','RCW','#0F2A5C','#E8B83A','The Padma Bank Ground','Rajshahi. Very good, very nervous in finals.','Nervous in finals'],
['chinchilla','Khulna Chinchilla School','Chinchilla','KCS','#1F4A2C','#C9CED6','The Rupsha Field','Khulna. Small, quick and impossible to catch between the wickets.','Quick between the wickets']
],
ZIM:[
['awkward','Prince Awkward School','Prince Awkward','PAW','#1A1A1A','#B81E2A','The Harare Top Field','Harare. Has produced half the national side\'s history.','Half the national history'],
['balcony','Balcony College','Balcony','BAL','#0F2A5C','#C9CED6','The Esigodini Ground','Out in the bush, up on a balcony, watching the first XI with binoculars.','Watching from the balcony'],
['plumpudding','Plum Pudding School','Plum Pudding','PPS','#5A1E2B','#F2C230','The Border Field','Near the border. The batting goes deep and lasts all day.','Still going late in the day'],
['mildew','Mildew High School','Mildew','MDH','#1F4A2C','#F4ECD8','The Bulawayo Oval','Bulawayo. Damp. The covers are on a lot.','The covers are on a lot'],
['lemongundi','Lemongundi College','Lemongundi','LMG','#C9A227','#14264A','The Chinhoyi Field','Sharp in the field and hard to beat at home.','Sharp in the field'],
['hellacious','Hellacious Academy','Hellacious','HLC','#0E3B7A','#F4ECD8','The Academy Oval','A school of fast bowlers who love the bouncer.','They love the bouncer'],
['woodshed','Woodshed College','Woodshed','WSD','#0E6B47','#E8B83A','The Woodshed Field','Takes its practice very seriously. Nets before school, nets after.','Serious about practice'],
['gifted','Gifted High School','Gifted','GFT','#B81E2A','#C9CED6','The Suburbs Ground','Every pupil is told they are gifted. Two of them are, and they open the bowling.','Two of them are gifted']
],
AFG:[
['istiqbowl','Istiqbowl High School','Istiqbowl','IQB','#0E6B47','#C8102E','The Kabul School Ground','Kabul. An old school with a new cricket net, and a queue for it from dawn.','A queue for the net from dawn'],
['kitefliers','Kabul Kitefliers\' High','Kitefliers','KKH','#1D4E89','#F2C230','The Hilltop Field','Every pupil flies a kite. The fielders judge a high catch well.','Good under a high catch'],
['orangery','Jalalabad Orangery School','Orangery','JOS','#F28C28','#1A1A1A','The Orange Grove Ground','Spin bowling taught among the orange trees. A six into the grove is lunch.','Spin among the orange trees'],
['pomegranate','Kandahar Pomegranate School','Pomegranate','KPG','#8E2331','#F4ECD8','The Orchard Field','Famous fruit, famous fast bowlers. Both arrive in a hurry.','Famous fruit, famous quicks'],
['quicks','Khost Quicks\' Academy','Khost Quicks','KQA','#1A1A1A','#C8F03C','The Mountain Nets','Everyone wants the new ball. There are eleven of them and one ball.','Eleven quicks, one ball'],
['paghman','Paghman Gardens School','Paghman','PGS','#1F4A2C','#F4ECD8','The Gardens Field','Plays in the gardens on a summer weekend. Picnics on every boundary.','Picnics on the boundary'],
['bamyan','Bamyan Valley High','Bamyan Valley','BVH','#2D3E7A','#E8B83A','The Valley Ground','Up in the valley. Leg-spin is the school\'s pride.','Leg-spin first'],
['nangarhar','Nangarhar Nets School','Nangarhar Nets','NNS','#0AA5A5','#14264A','The River Nets','More nets than classrooms.','More nets than classrooms']
],
IRE:[
['belvedair','Belvedair College','Belvedair','BVA','#14264A','#F4ECD8','The Cabra Field','Dublin. The most schools cups in the province, and a breeze off the river for the swing bowlers.','The most schools cups'],
['longshoes','Longshoes Wood College','Longshoes','LSW','#1F4A2C','#F4ECD8','The Kildare Field','Out in the country. Long boots, long innings, long drive home.','Long innings, long drive home'],
['campfire','Campfire College','Campfire','CMF','#1A1A1A','#B81E2A','The Belmont Field','Belfast. Tells long stories about old cup finals. Bring a blanket.','Long stories of old finals'],
['acrobatical','Royal Belfast Acrobatical Institution','Acrobatical','RBA','#0F2A5C','#7FB8DE','The Inst Field','Dives for everything, catches most of it.','Dives for everything'],
['hospitality','The King\'s Hospitality School','King\'s Hospitality','KHS','#7A1C2E','#E8B83A','The Palmerstown Lawn','Dublin. The best teas in the schools game. Visitors stay for the sandwiches.','The best teas'],
['bangers','Bangers \'n\' Grammar School','Bangers','BNG','#14264A','#C8102E','The County Down Field','Bangor. Breakfast at seven, nets at eight, and a lot of cut shots.','A lot of cut shots'],
['armchair','Royal School Armchair','Armchair','RSC','#5A1E2B','#F2C230','The Orchard County Field','Armagh. The pavilion has the best view in the province.','The best view'],
['uppercut','Sullivan Uppercut','Uppercut','SUC','#0B2A5B','#F28C28','The Holywood Field','Hits everything short over the slips.','Everything over the slips']
],
SCO:[
['fettuccine','Fettuccine College','Fettuccine','FTC','#7A1C2E','#14264A','The Carrington Field','Edinburgh. Turrets, a long lunch and a strong first XI.','Turrets and a long lunch'],
['merchandise','Merchandise Castle School','Merchandise','MRC','#14264A','#B81E2A','The Colinton Field','Edinburgh. A castle with a shop. The scarves sell out before the first ball.','A castle with a shop'],
['whatsits','George Whatsit\'s College','Whatsit\'s','GWC','#8E2331','#F4ECD8','The Myreside Field','A very big school with a big squad.','A very big school'],
['meltdown','Stewart\'s Meltdown College','Meltdown','SMD','#14264A','#F2C230','The Inverleith Field','Schools champions most years.','Champions most years'],
['edinbrrr','Edinbrrr Academy','Edinbrrr','EDA','#0F2A5C','#C9CED6','The Raeburn Field','Cricket in two sweaters and a scarf.','Two sweaters and a scarf'],
['strathallout','Strathallout School','Strathallout','STO','#5A1E2B','#F2C230','The Forgandenny Field','Bowls sides out before lunch, then goes for a long walk in the hills.','All out before lunch'],
['penny','Penny Academy','Penny','PNY','#1F4A2C','#E8B83A','The Ochil Field','Counts every run, twice.','Counts every run twice'],
['gymkhana','Glasgow Gymkhana High','Gymkhana','GGH','#3E4C59','#7FB8DE','The Anniesland Field','Glasgow. More rugby than cricket, but the cricket has a lot of rugby in it.','Cricket with a lot of rugby in it']
],
NED:[
['hagglenum','Gymnasium Hagglenum','Hagglenum','HGN','#F28C28','#14264A','The Hague Field','The Hague. Argues every lbw politely and in four languages.','Argues lbws in four languages'],
['barnaclaeus','Barnaclaeus Gymnasium','Barnaclaeus','BRN','#14264A','#F4ECD8','The Canal Field','Amsterdam. Bats for a long time and is very hard to get out.','Clings to the crease'],
['kennel','Kennel Lyceum','Kennel','KNL','#1F4A2C','#F2C230','The Dune Edge Field','By the dunes near Haarlem. Keen in the field.','Keen in the field'],
['steadily','Steadily Gymnasium Haarlem','Steadily','STG','#5A1E2B','#F4ECD8','The Haarlem Wood Field','Haarlem. Bats steadily. Bowls steadily. Cycles home steadily.','Cycles home steadily'],
['alfrinkle','Alfrinkle College','Alfrinkle','AFK','#0E3B7A','#F28C28','The Polder Field','Schools champions once, and they\'ve kept the medals.','Champions once, medals kept'],
['clogcrease','Clog & Crease Lyceum','Clog & Crease','CNC','#F28C28','#1A1A1A','The Windmill Field','There\'s a windmill behind the bowler\'s arm at one end.','A windmill behind the arm'],
['amsterdampish','Amsterdampish Lyceum','Amsterdampish','ADL','#B81E2A','#F4ECD8','The Rainy Field','Plays between showers. The covers come on and off fourteen times a match.','Between the showers'],
['barnstorm','Het Barnstorm Lyceum','Barnstorm','BST','#0B2A5B','#E8B83A','The Barn Field','Out in the woods near Utrecht. Very sporty, very windy.','Very sporty, very windy']
],
NAM:[
['windyhook','Windy Hook High School','Windy Hook','WHH','#1C3F94','#F4ECD8','The Blue School Field','Windhoek\'s "Blue School". The hook shot is taught on the first day and argued about on the second.','The Blue School'],
['gymkhanawhk','Windhoek Gymkhana','Windhoek Gymkhana','WGY','#B81E2A','#14264A','The Gymkhana Ground','New school, big plans, and a bowling machine that has never been switched off.','New school, big plans'],
['pretzel','Pretzel Privatschule','Pretzel','PRZ','#1A1A1A','#E8B83A','The Pretzel Field','Windhoek. Very precise, very punctual. Tea at four exactly.','Tea at four exactly'],
['secondslip','Delta Second Slip School','Second Slip','DSS','#0E3B7A','#F2C230','The Delta Ground','Catches everything at second slip, and occasionally at first.','Catches everything at slip'],
['padkos','Windhoek Padkos Skool','Padkos','WPS','#1F4A2C','#F28C28','The Road Trip Field','Brings snacks for the bus, the match and the bus home.','Snacks for the bus'],
['whalebay','Whale Bay Private High','Whale Bay','WBP','#0AA5A5','#14264A','The Lagoon Field','By the lagoon, with flamingos past the boundary.','Flamingos on the boundary'],
['swakopfog','Swakopmund Fog School','Swakop Fog','SFS','#3E4C59','#F4ECD8','The Mist Field','The fog rolls in at four, and the high catches get hard.','The fog rolls in at four'],
['discordia','Discordia College','Discordia','DCC','#7A1C2E','#E8B83A','The Katutura Field','Argues about everything except the result, which they usually win.','Argues about everything']
],
USA:[
['thrill','Richmond Thrill High School','Richmond Thrill','RTH','#14264A','#F2C230','The Queens Field','New York. City champions more than once, and they still have the photo on the fridge.','City champions, more than once'],
['longinnings','Long Innings City High School','Long Innings','LIC','#B81E2A','#F4ECD8','The Long Island Field','New York. Every innings goes long. The bus driver has a book.','Every innings goes long'],
['haversack','Haversack School','Haversack','HVS','#7A1C2E','#F4ECD8','The Philadelphia Lawn','Philadelphia. The oldest school cricket in the country, carried round in a canvas bag.','The oldest school cricket here'],
['germstown','Germstown Academy','Germstown','GTA','#14264A','#B81E2A','The Old Philadelphia Field','Old school, old pavilion, old rivals.','Old school, old rivals'],
['newcomersluck','Newcomer\'s Luck High School','Newcomer\'s Luck','NCL','#1F4E2C','#E8B83A','The Newcomer\'s Ground','A school for families new to the country. Everybody can bowl.','Everybody is new'],
['appliance','Bronx Appliance School','Appliance','BXA','#5A1E2B','#C9CED6','The Bronx Field','Very scientific. The bowling machine is home-made and slightly too fast.','A home-made bowling machine'],
['fountainpen','Fountain Pen Charter School','Fountain Pen','FPC','#0F2A5C','#E8B83A','The Charter Field','Signs every scorebook with a flourish.','Signs with a flourish'],
['texasprairie','Texas Prairie High','Prairie High','TPH','#C8102E','#14264A','The Prairie Oval','Dallas. A cricket field in the middle of a lot of grass.','A lot of grass']
],

NEP:[
['pinecrest','Pinecrest College','Pinecrest','PNC','#1D4E89','#F4ECD8','The Pine Field','Kathmandu. A big first XI and a bigger crowd. The whole school comes to the derby.','The whole school comes'],
['valleyview','Valley View School','Valley View','VVS','#8E2331','#F2C230','The Terrace Field','Kathmandu. The ground is cut into the hill in steps. A six goes down three of them.','A ground cut into the hill'],
['lakeview','Lakeview Academy','Lakeview','LVA','#0AA5A5','#14264A','The Lake Field','Pokhara. The lake is past long-off, and the boatmen throw the ball back.','The boatmen throw it back'],
['ridgetop','Ridgetop Boarding School','Ridgetop','RTB','#1F4A2C','#E8B83A','The Ridge Field','A boarding school on a ridge. Nets before breakfast, in the cold.','Nets before breakfast'],
['terai','Terai Plains High','Terai Plains','TRP','#C9A227','#14264A','The Plains Field','Down on the flat land in the south. Hot, dry pitches and quick bowlers.','Hot pitches, quick bowlers'],
['suspension','Suspension Bridge School','Suspension Bridge','SBS','#3E4C59','#F28C28','The Riverside Field','The team crosses a swinging bridge to get to the ground, with the kit bag.','Over the swinging bridge'],
['brickfield','Brickfield Secondary','Brickfield','BFS','#7A1C2E','#F4ECD8','The Brick Field','The ground is next to the brick kilns. The outfield is red by the end of the day.','A red outfield'],
['monsoonhill','Monsoon Hill School','Monsoon Hill','MHS','#0E3B7A','#C9CED6','The Hill Field','Plays its season between the monsoons. The covers are never far away.','Between the monsoons']
],
CAN:[
['lakeshore','Lakeshore Collegiate','Lakeshore','LKC','#14264A','#C8102E','The Lake Field','Toronto. City champions most years. The wind off the lake helps the swing bowlers.','Champions most years'],
['upperridge','Upper Ridge College','Upper Ridge','URC','#7A1C2E','#F4ECD8','The Ridge Lawn','Toronto. Old, private and proud of it. The scorebook has a leather cover.','Old and proud of it'],
['pacificrim','Pacific Rim Secondary','Pacific Rim','PRS','#0F2A5C','#7FB8DE','The Rain Field','Vancouver. Plays in light rain all season and does not notice.','Plays in light rain'],
['harbourside','Harbourside Secondary','Harbourside','HBS','#1F4A2C','#F2C230','The Harbour Field','Vancouver. The ships wait in the bay behind the bowler.','Ships behind the bowler'],
['snowday','Snow Day High','Snow Day','SDH','#3E4C59','#F4ECD8','The Late Field','The field is under snow until May. They practise in the gym until then.','Under snow until May'],
['wheatfield','Wheatfield Collegiate','Wheatfield','WFC','#C9A227','#14264A','The Wheat Field','Out on the prairie. Every away game is a long drive.','Long drives to away games'],
['northernlights','Northern Lights Academy','Northern Lights','NLA','#123E2B','#7FB8DE','The Long Evening Field','On long summer evenings the nets go on until ten.','Nets until ten at night'],
['bilingual','Bilingual Secondary','Bilingual','BLS','#14264A','#F4ECD8','The Two Languages Field','Montreal. Appeals in two languages. The umpire answers in both.','Appeals in two languages']
],
UAE:[
['creekside','Creekside School','Creekside','CRK','#14264A','#F2C230','The Creek Field','Dubai. The biggest school squad in the country, with three coaches.','Three coaches'],
['oasis','Oasis Academy','Oasis','OAS','#1F4A2C','#F4ECD8','The Oasis Field','Al Ain. Green grass in the middle of the desert. The groundsman is very proud of it.','Green grass in the desert'],
['falcon','Falcon Heights School','Falcon Heights','FHS','#7A1C2E','#E8B83A','The Falcon Field','Abu Dhabi. Very quick bowlers and a falcon on the badge.','A falcon on the badge'],
['corniche','Corniche International','Corniche','CNI','#0AA5A5','#14264A','The Seafront Field','Abu Dhabi. The sea is past square leg. The breeze comes in at four.','The breeze comes in at four'],
['dunes','Dunes Private School','Dunes','DNS','#C9A227','#5A1E2B','The Sand Field','Sharjah. The outfield is very fast. The ball keeps going.','A very fast outfield'],
['skyline','Skyline High','Skyline','SKH','#3E4C59','#7FB8DE','The Top Floor Nets','Dubai. The nets are on the roof. The view is very good.','Nets on the roof'],
['dawnstart','Dawn Start School','Dawn Start','DWS','#F28C28','#14264A','The Early Field','Training starts at six, before it gets hot. Everyone is on time.','Training at six'],
['coolbreeze','Cool Breeze Academy','Cool Breeze','CBA','#0E3B7A','#F4ECD8','The Indoor Nets','The indoor nets are air-conditioned. The players stay in them all afternoon.','Air-conditioned nets']
],
OMA:[
['bayside','Bay Side School','Bay Side','BYS','#14264A','#F4ECD8','The Bay Field','Muscat. The mountains on one side and the sea on the other.','Mountains and the sea'],
['seafront','Seafront School','Seafront','SFT','#7A1C2E','#F2C230','The Promenade Field','Muscat. The oldest school side in the country. The old boys still come to watch.','The old boys come to watch'],
['fortwall','Fort Wall Academy','Fort Wall','FWA','#5A1E2B','#E8B83A','The Fort Field','The ground is under an old fort. The square leg umpire stands in its shade.','In the shade of the fort'],
['wadiroad','Wadi Road School','Wadi Road','WRS','#1F4A2C','#F4ECD8','The Wadi Field','Next to a dry riverbed. After rain, it is a river for a week.','After rain, a river'],
['khareef','Khareef High School','Khareef','KHH','#123E2B','#7FB8DE','The Green Field','Salalah. The summer rains turn the hills green, and the outfield too.','The summer rains'],
['dhowyard','Dhowyard School','Dhowyard','DHY','#0AA5A5','#14264A','The Boatyard Field','Sur. The field is next to the boatyard, and the hammering never stops.','Next to the boatyard'],
['turtlebay','Turtle Bay School','Turtle Bay','TBS','#3E4C59','#F28C28','The Beach Field','By the beach where the turtles come ashore. Play stops when they do.','Play stops for turtles'],
['greenmountain','Green Mountain School','Green Mountain','GMS','#1F4A2C','#C9CED6','The High Field','Up on the mountain, where it is cooler. Visiting sides bring a jumper.','Bring a jumper']
],

ITA:[
['sevenhills','Seven Hills College','Seven Hills','SHC','#14264A','#F4ECD8','The College Field','Rome. A big first XI and the best nets in the country.','The best nets in the country'],
['porticohigh','Portico High School','Portico','PHS','#7A1C2E','#F2C230','The Arcade Field','Bologna. When it rains, the team walks to the ground under the arcades.','Under the arcades'],
['lagoonacademy','Lagoon Academy','Lagoon','LGA','#0AA5A5','#14264A','The Island Field','Venice. The team goes to every away game by boat.','Away games by boat'],
['alpineschool','Alpine School','Alpine','ALP','#1F4A2C','#F4ECD8','The Meadow Field','Up in the mountains. The season starts when the snow melts.','When the snow melts'],
['lemongrove','Lemon Grove School','Lemon Grove','LGS','#C9A227','#14264A','The Grove Field','Sicily. Hot, dry pitches and a lot of spin.','Hot pitches and spin'],
['ricefield','Rice Field High','Rice Field','RFH','#3E4C59','#F28C28','The Paddy Field','Piedmont. The field floods in spring, so the season starts late.','The season starts late'],
['marblehill','Marble Hill School','Marble Hill','MBH','#5A1E2B','#E8B83A','The Quarry Field','Tuscany. The pitch is rolled flat with an old quarry roller.','An old quarry roller'],
['harbourwall','Harbour Wall School','Harbour Wall','HWS','#0E3B7A','#C9CED6','The Port Field','Genoa. The ships come in past long leg.','Ships past long leg']
],
PNG:[
['harbourcity','Harbour City High','Harbour City','HCH','#C8102E','#14264A','The Main Field','Port Moresby. The biggest school squad in the country, with two coaches.','Two coaches'],
['stiltvillage','Stilt Village School','Stilt Village','SVS','#1A1A1A','#F2C230','The Boardwalk Field','Port Moresby. The school stands on stilts over the water. Nets are on the beach at low tide.','Nets at low tide'],
['coffeehills','Coffee Hills School','Coffee Hills','CFH','#1F4A2C','#F4ECD8','The Hill Field','Goroka. Up in the Highlands, cool and wet. The covers come on most afternoons.','The covers come on'],
['wharfroad','Wharf Road Secondary','Wharf Road','WFR','#3E4C59','#F2C230','The Wharf Field','Lae. Next to the wharf. The cranes swing over the boundary.','Cranes over the boundary'],
['volcanoview','Volcano View School','Volcano View','VVW','#5A1E2B','#F28C28','The Ash Field','Rabaul. The outfield is dark with old volcanic ash, and the ball runs fast.','A dark, fast outfield'],
['lagoonside','Lagoon Side School','Lagoon Side','LSS','#0AA5A5','#14264A','The Lagoon Field','Madang. A six lands in the lagoon, and somebody swims for it.','Somebody swims for it'],
['islandferry','Island Ferry School','Island Ferry','IFS','#0E3B7A','#F4ECD8','The Jetty Field','Milne Bay. The away team arrives on the morning ferry.','The morning ferry'],
['mountainmist','Mountain Mist High','Mountain Mist','MMH','#123E2B','#C9CED6','The Mist Field','Mount Hagen. Mist on the field in the morning. Play starts when the umpire can see the stumps.','When the umpire can see']
]
};

var SCHOOL_LOCAL={
RSA:['tinroof','Tin Roof High','Tin Roof','TRH','#3E4C59','#F2C230','The Back Field','A tin roof, one net and a first XI that has never beaten the big schools. Yet.','A quiet local school with one good net'],
ENG:['ringroad','Ringroad Comprehensive','Ringroad','RRC','#1D2F5E','#F28C28','The Playing Field','Next to the ring road. The bowler\'s run-up starts at the bus stop.','An ordinary school by the ring road'],
IND:['gullylane','Gully Lane Public School','Gully Lane','GLP','#0E6B47','#F2C230','The Lane','Cricket in the lane with a tennis ball until the big schools let you in. The windows are all replaced.','Lane cricket, new windows'],
AUS:['backyard','Backyard State High','Backyard','BSH','#1F4A2C','#F2C230','The Back Paddock','A state school with one turf net and a lot of backyard cricket behind it.','Backyard cricket, one turf net'],
NZL:['paddockroad','Paddock Road College','Paddock Road','PRC','#3E4C59','#C8F03C','The Paddock','Shares the field with the sheep on Mondays. The sheep have a good eye.','Shares the field with the sheep'],
PAK:['tapeball','Tape Ball Government High','Tape Ball','TBG','#0E6B47','#F4ECD8','The Street Ground','Raised on tape-ball cricket in the street. The quicks have never seen a slow pitch.','Raised on tape-ball cricket'],
SRI:['lanecorner','Lane Corner Maha Vidyalaya','Lane Corner','LCM','#7A1C2E','#F2C230','The Corner Ground','A big village school with a small ground and a very good soft-ball team.','A village school, a small ground'],
WIN:['beachroad','Beach Road Secondary','Beach Road','BRS','#0AA5A5','#F2C230','The Beach','Learned the game on the sand. Fields like the tide is coming in.','Learned on the sand'],
BAN:['rooftop','Rooftop Model School','Rooftop','RMS','#1D4E89','#F28C28','The Rooftop Nets','Rooftop cricket with a net to stop the ball going over. It still goes over.','Rooftop cricket'],
ZIM:['dustyroad','Dusty Road High','Dusty Road','DRH','#8E2331','#F2C230','The Dust Bowl','One coach, one mat and a first XI that turns up early to sweep it.','One coach, one mat'],
AFG:['courtyard','Courtyard High School','Courtyard','CHS','#1F4A2C','#C8102E','The Courtyard','Cricket in the courtyard between lessons. The walls are the boundary.','The walls are the boundary'],
IRE:['bogroad','Bog Road Community School','Bog Road','BRC','#1F4A2C','#F4ECD8','The Wet Field','Plays on the field that floods. Knows exactly where it floods.','Knows where the field floods'],
SCO:['drizzle','Drizzle Academy','Drizzle','DRZ','#3E4C59','#7FB8DE','The Damp Field','A state school where it always drizzles. They\'ve never been rained off.','Never rained off'],
NED:['polderweg','Polderweg College','Polderweg','PWC','#F28C28','#14264A','The Ditch End','A school out on the polder. A six goes in the ditch, and the twelfth man fetches it on a bike.','A six goes in the ditch'],
NAM:['gravelroad','Gravel Road High','Gravel Road','GRH','#C9A227','#14264A','The Gravel Field','One mat on the gravel and a first XI that has never beaten the big Windhoek schools.','One mat on the gravel'],
USA:['parkinglot','Parking Lot High','Parking Lot','PLH','#3E4C59','#F2C230','The Parking Lot','Plays in the parking lot until the cricket field is free.','Cricket in the parking lot'],
NEP:['mountainpath','Mountain Path School','Mountain Path','MPS','#3E4C59','#F2C230','The Flat Bit','One flat bit of field on a hill. A ball past point rolls a long way down.','One flat bit of field'],
CAN:['plazaroad','Plaza Road Secondary','Plaza Road','PRD','#3E4C59','#F2C230','The Plaza Field','Tape-ball cricket behind the shopping plaza, until the club lets them use its net.','Tape ball behind the plaza'],
UAE:['sandlot','Sand Lot School','Sand Lot','SLS','#C9A227','#14264A','The Sand Lot','A mat on the sand behind the school. The boundary is wherever the ball stops.','A mat on the sand'],
ITA:['piazzaschool','Piazza School','Piazza','PZS','#3E4C59','#F2C230','The Piazza','Tennis-ball cricket in the town square after school, round the fountain.','Cricket round the fountain'],
PNG:['coralsand','Coral Sand School','Coral Sand','CSS','#3E4C59','#F2C230','The Beach','Cricket on the hard sand at low tide, with a bat cut from a coconut branch.','Cricket at low tide'],
OMA:['shopstreet','Shop Street School','Shop Street','SSS','#3E4C59','#F2C230','The Shop Street','Cricket in the street behind the shops. The shopkeepers keep the ball if it goes in.','Street cricket behind the shops']
};
var SCHOOLS={},SCHOOL_PICK={},bySchool={};


function schoolCity(blurb){var m= /^([A-Z][A-Za-z'\u2019-]*(?: [A-Z][A-Za-z'\u2019-]*)?)\. /.exec(String(blurb||''));return m?m[1]:null;}
function schoolOf(code,r,local){
return{id:code+'-'+r[0],name:r[1],short:r[2],code:r[3],kit:kit(r[4],'#F4ECD8',r[5]),ground:r[6],stadium:'westville',
blurb:r[7],tag:r[8],nation:code,local: !!local,city:schoolCity(r[7])};
}
Object.keys(SCHOOL_ROWS).forEach(function(code){
SCHOOLS[code]=SCHOOL_ROWS[code].map(function(r){var s=schoolOf(code,r,false);bySchool[s.id]=s;return s;});

SCHOOLS[code].forEach(function(s,i){if(i<4)s.rival=SCHOOLS[code][i^1].id;});
var L=SCHOOL_LOCAL[code]?schoolOf(code,SCHOOL_LOCAL[code],true):null;
if(L){L.rival=SCHOOLS[code][0].id;bySchool[L.id]=L;}
SCHOOL_PICK[code]=SCHOOLS[code].slice(0,4).concat(L?[L]:[]);
});





var TPL_FIRST=[

{id:'hbb',name:'Sydney Sixers',short:'Sixers',code:'SIX',kit:kit('#1E6FD9','#0F2747','#FFE14D'),strength:0.72,
ground:'Sydney Cricket Ground',stadium:'harbourbbq',blurb:'Big crowds, magenta energy and a fast batting track.',nation:'AUS',city:'Sydney'},
{id:'rrr',name:'Royal Challengers Bengaluru',short:'RCB',code:'RCB',kit:kit('#6A2C91','#1F1530','#E8B83A'),strength:0.66,
ground:'M. Chinnaswamy Stadium',stadium:'ringroad',blurb:'Never short of confidence. Every chase is "on".',nation:'IND',city:'Bengaluru'},
{id:'cdk',name:'Lahore Qalandars',short:'Qalandars',code:'LQ',kit:kit('#B81E2A','#1A1A1A','#9EE620'),strength:0.6,
ground:'Gaddafi Stadium',stadium:'closepark',blurb:'At their best under lights in front of a full house.',nation:'PAK',city:'Lahore'},
{id:'rpr',name:'Trinbago Knight Riders',short:'TKR',code:'TKR',kit:kit('#F26B1D','#2A2E33','#FFFFFF'),strength:0.55,
ground:'Queen\'s Park Oval',stadium:'unitseven',blurb:'A breezy ground by the sea. They hit the ball in the air a lot.',nation:'WIN',city:'Port of Spain'},
{id:'bpb',name:'Birmingham Phoenix',short:'Phoenix',code:'BP',kit:kit('#3E4C59','#1B2229','#FF6B00'),strength:0.56,
ground:'Edgbaston',stadium:'docks',blurb:'Aggressive middle order and explosive finish at Edgbaston.',nation:'ENG',city:'Birmingham'},
{id:'rdr',name:'Joburg Super Kings',short:'Super Kings',code:'JSK',kit:kit('#E8B83A','#22262B','#22262B'),strength:0.63,
ground:'The Wanderers Stadium',stadium:'gyratory',blurb:'Disciplined, athletic and built for big chases.',nation:'RSA',city:'Johannesburg'},
{id:'gcg',name:'Canterbury Kings',short:'Kings',code:'CK',kit:kit('#C8102E','#141414','#141414'),strength:0.58,
ground:'Hagley Oval',stadium:'avonlanding',blurb:'By the river. A patient, well-drilled side.',nation:'NZL',city:'Christchurch'},
{id:'app',name:'Texas Super Kings',short:'Super Kings',code:'TSK',kit:kit('#D94F8A','#2A1020','#FFFFFF'),strength:0.48,
ground:'Grand Prairie Stadium',stadium:'trinityriver',blurb:'New money, big hitters and a ground by the river.',nation:'USA',city:'Dallas'}
];


var COMPETITIONS={


sch:{id:'sch',name:'Schools Shield',short:'Shield',level:'school',format:'T10',kind:'league',teams:8,rounds:7,
knockouts:['semi','final'],days:3,formats:['T10','T10','T20','T10','ODI','T10','TEST'],
trophy:'the Schools Shield (wooden; the caretaker polishes it on Fridays)'},
spl:{id:'spl',name:'Suburban Premier League',short:'SPL',level:'club',format:'T10',kind:'league',
teams:8,rounds:7,knockouts:['semi','final'],trophy:'the SPL shield (a biscuit tin lid, mounted)'},



ccup:{id:'ccup',name:'Suburban T20 Cup',short:'CLUB CUP',level:'club',format:'T20',kind:'league',
teams:8,rounds:5,knockouts:['semi','final'],trophy:'the Suburban T20 Cup (a silver jug; the handle is original)'},


nt20:{id:'nt20',name:'National T20 Championship',short:'NT20',level:'domestic',format:'T20',kind:'league',
teams:6,rounds:10,knockouts:['final'],playoff:'top3',trophy:'the National T20 trophy (it has a dent)'},
tpl:{id:'tpl',name:'Indian Premier League',short:'IPL',level:'franchise',format:'T20',kind:'league',
teams:10,rounds:7,knockouts:['semi','final'],playoff:'page',trophy:'the IPL trophy and a championship cheque'},




odc:{id:'odc',name:'One-Day Cup',short:'ONE-DAY CUP',level:'domestic',format:'ODI',kind:'league',teams:6,rounds:3,groups:2,
knockouts:['semi','final'],playoff:'semis',trophy:'the One-Day Cup (a silver coffee pot; the lid is on a chain)'},
t20i:{id:'t20i',name:'T20I Series',short:'T20I',level:'international',format:'T20',kind:'series',games:3},
odi:{id:'odi',name:'ODI Series',short:'ODI',level:'international',format:'ODI',kind:'series',games:3},
atour:{id:'atour',name:'A-Tour',short:'A',level:'domestic',format:'T20',kind:'series',games:3},



fc:{id:'fc',name:'First-Class Championship',short:'FC',level:'domestic',format:'TEST',kind:'league',days:4,
teams:6,rounds:3,knockouts:null,playoff:'final',trophy:'the four-day shield (it is a tray)'},
test:{id:'test',name:'Test Series',short:'Test',level:'international',format:'TEST',kind:'series',games:2,days:5},
t20wc:{id:'t20wc',name:'T20 World Cup',short:'T20 WC',level:'international',format:'T20',kind:'cup',
groups:4,groupSize:4,knockouts:['qf','semi','final'],trophy:'the T20 World Cup (the Three Bats)'},


odiwc:{id:'odiwc',name:'World Cup',short:'WC',level:'international',format:'ODI',kind:'event',trophy:'the World Cup (the Golden Urn)'},
champions:{id:'champions',name:'Champions Cup',short:'CC',level:'international',format:'ODI',kind:'event',trophy:'the Champions Bowl'},
tcfinal:{id:'tcfinal',name:'Test Championship final',short:'TC final',level:'international',format:'TEST',kind:'event',days:5,
trophy:'the Silver Plate'},

wcq:{id:'wcq',name:'World Cup Qualifier',short:'QUALIFIER',level:'international',format:'ODI',kind:'event'},

cce:{id:'cce',name:'Monsoon Cup',short:'MONSOON CUP',level:'international',format:'T20',kind:'event',trophy:'the Monsoon Bowl'},
ccw:{id:'ccw',name:'Atlantic Cup',short:'ATLANTIC CUP',level:'international',format:'T20',kind:'event',trophy:'the Lighthouse Urn'},



dcup:{id:'dcup',name:'T20 Cup',short:'T20 CUP',level:'domestic',format:'T20',kind:'league',teams:6,rounds:5,knockouts:['final'],
trophy:'the T20 Cup (a teapot, engraved on both sides)'},
ofl:{id:'ofl',name:'Passport League',short:'PASSPORT',level:'franchise',format:'T20',kind:'league',teams:6,rounds:5,knockouts:['semi','final'],playoff:'top3',
trophy:'the Passport League shield (stamped, twice, by two different countries)'},


u19odi:{id:'u19odi',name:'Youth ODI Series',short:'Youth ODI',level:'u19',format:'ODI',kind:'series',games:3},
u19test:{id:'u19test',name:'Youth Test Series',short:'Youth Test',level:'u19',format:'TEST',kind:'series',games:2,days:4},
u19wc:{id:'u19wc',name:'Under-19 World Cup',short:'U19 WC',level:'u19',format:'ODI',kind:'event',trophy:'the Under-19 World Cup (the Little Urn)'},
u19q:{id:'u19q',name:'Under-19 World Cup Qualifier',short:'U19 QUALIFIER',level:'u19',format:'ODI',kind:'event'}
};

var OVERSEAS=[
{id:'ctt',name:'Colombo Strikers',short:'Strikers',code:'CS',kit:kit('#F7D21E','#1B2A55','#D7263D'),strength:0.62,
ground:'R. Premadasa Stadium',stadium:'threewheeler',blurb:'Quick between the wickets and good at finding the gaps.',nation:'SRI',city:'Colombo'},
{id:'rcl',name:'Rotterdam Lions',short:'Lions',code:'RL',kit:kit('#133A32','#0A1A14','#FF6600'),strength:0.5,
ground:'Hazelaarweg Stadion',stadium:'harbourcrane',blurb:'A port side, sturdy and hard to beat at home.',nation:'NED',city:'Rotterdam'},
{id:'ddz',name:'Dublin Wolves',short:'Wolves',code:'DW',kit:kit('#169B62','#0F2747','#FFD700'),strength:0.52,
ground:'Malahide Cricket Club',stadium:'coverspark',blurb:'Plays between the showers. Seamers love it here.',nation:'IRE',city:'Dublin'},
{id:'bhb',name:'Bulawayo Tuskers',short:'Tuskers',code:'BT',kit:kit('#D22630','#1A1A1A','#FCD116'),strength:0.56,
ground:'Queens Sports Club',stadium:'grand',blurb:'Loud in the field and quick to appeal.',nation:'ZIM',city:'Bulawayo'},
{id:'gmd',name:'Glasgow Giants',short:'Giants',code:'GG',kit:kit('#3C2A79','#231850','#7FD1F2'),strength:0.48,
ground:'Titwood',stadium:'repellent',blurb:'Relentless in the field and tough at home.',nation:'SCO',city:'Glasgow'},
{id:'cfm',name:'Chattogram Challengers',short:'Challengers',code:'CC',kit:kit('#0E6B47','#0A2A31','#F2C230'),strength:0.6,
ground:'Zahur Ahmed Chowdhury Stadium',stadium:'grand',blurb:'Steady, punctual and hard to knock off course.',nation:'BAN',city:'Chattogram'}
];



















var LEAGUE_TABLE=[
{id:'tpl',name:'Indian Premier League',short:'IPL',host:'IND',join:'auction',night:20,weeks:[30,38],pay:1,bar:66,rounds:7,
playoff:'page',overseas:4,women:true,line:'India\'s premier T20 league, and the richest. Ten franchises, one auction a year.',
sides:[
['mmn','Mumbai Indians','Mumbai','MI','#0B4F8A','#06223D','#F7D21E',0.72,'Wankhede Stadium','seawall','The city never sleeps. Neither does their batting.','IND','Mumbai',['Mumbai Indians','Mumbai','MI'],'hbb'],
['cfc','Chennai Super Kings','Chennai','CSK','#F9CD05','#1B2A55','#1B3E8A',0.63,'M. A. Chidambaram Stadium','marina','Strong, composed and best in the heat of the afternoon.','IND','Chennai',['Chennai Super Kings','Chennai','CSK'],'rdr'],
'rrr',
['kno','Kolkata Knight Riders','Kolkata','KKR','#0E5C63','#0A2A2E','#F4F4F4',0.6,'Eden Gardens','riverside','At their best under lights at Eden Gardens.','IND','Kolkata',['Kolkata Knight Riders','Kolkata','KKR'],'cdk'],
['hlr','Sunrisers Hyderabad','Sunrisers','SRH','#F4F4F4','#14264A','#3FA9F5',0.58,'Rajiv Gandhi Stadium','lakeside','Fierce bowling attack that defends any total.','IND','Hyderabad',['Sunrisers Hyderabad','Sunrisers','SRH'],'gcg'],
['jpu','Rajasthan Royals','Royals','RR','#EA1A85','#1B2A55','#254AA5',0.55,'Sawai Mansingh Stadium','grand','They play in the hottest weeks of the year and stay cool.','IND','Jaipur',['Rajasthan Royals','Royals','RR'],'rpr'],
['phv','Lucknow Super Giants','Super Giants','LSG','#00AEEF','#1C2C5B','#F26B1D',0.52,'BRSABV Ekana Stadium','gardencity','Disciplined, tactical and ruthless at the death.','IND','Lucknow',['Lucknow Super Giants','Super Giants','LSG'],'bpb'],
['dcl','Delhi Capitals','Capitals','DC','#EF1B23','#2A0A0F','#17479E',0.48,'Arun Jaitley Stadium','openbook','They go over the top and never back down.','IND','Delhi',['Delhi Capitals','Capitals','DC'],'app'],



['ppr','Punjab Kings','Punjab Kings','PBKS','#A6192E','#2A0A10','#C8C9CC',0.57,'Maharaja Yadavindra Stadium','mustard','Power-packed batting order that loves a high chase.','IND','Mohali',['Punjab Kings','Punjab','PBKS']],
['gsw','Gujarat Titans','Titans','GT','#0B1020','#1B2133','#DBA514',0.61,'Narendra Modi Stadium','crater','They pick swing bowlers first and bat all the way down.','IND','Ahmedabad',['Gujarat Titans','Titans','GT']]
]},










{id:'acl',name:'International League T20',short:'ILT20',host:'UAE',join:'auction',night:10,weeks:[18,21],pay:0.18,bar:62,rounds:5,l3:1,
playoff:'page',overseas:9,women:false,line:'The UAE\'s flagship T20 league: six franchises and global stars in the winter window.',trophy:'the ILT20 trophy',
sides:[
['dmw','Dubai Capitals','Dubai Capitals','DC','#1530C8','#0A1428','#D1AB3E',0.6,'Dubai International Stadium','skylinebowl','They cover a lot of ground in the field and rarely tire.','UAE','Dubai'],
['abr','Gulf Giants','Gulf Giants','GG','#8B5A2B','#2A1A10','#3FA9F5',0.54,'Dubai International Stadium','docks','Relentless energy in the field and smart death bowling.','UAE','Dubai'],
['adp','MI Emirates','MI Emirates','MIE','#4B1A7A','#1E1033','#E8B83A',0.58,'Sheikh Zayed Stadium','corniche','A tall, steady side that plays well under the desert lights.','UAE','Abu Dhabi'],
['sbw','Sharjah Warriorz','Sharjah Warriorz','SW','#F7D21E','#14264A','#14264A',0.56,'Sharjah Cricket Stadium','grand','Short boundaries and fearless strokeplay from ball one.','UAE','Sharjah'],
['rzl','Abu Dhabi Knight Riders','AD Knight Riders','ADKR','#E73501','#1A1A1A','#F4F4F4',0.52,'Sheikh Zayed Stadium','westville','They score fast once they get going.','UAE','Abu Dhabi'],
['act','Desert Vipers','Desert Vipers','DV','#2E8B57','#0E2A1A','#E8DCC0',0.55,'Dubai International Stadium','westville','Patient, clinical and dangerous in a tight chase.','UAE','Dubai']
]},
{id:'bbf',name:'Big Bash League',short:'BBL',host:'AUS',join:'draft',night:12,weeks:[18,23],pay:0.17,bar:63,rounds:5,
playoff:'top3',overseas:3,women:true,line:'Australia\'s summer T20 league. Packed grounds, fast pitches and big hits.',trophy:'the Big Bash League trophy',
sides:[
'hbb',
['ssg','Sydney Thunder','Thunder','THU','#97D700','#141414','#141414',0.6,'ENGIE Stadium','docks','Electric in the powerplay and fearless with the ball.','AUS','Sydney',['Sydney Thunder','Thunder','THU']],
['mst','Melbourne Stars','Stars','STA','#00B13F','#0A2A14','#98FF98',0.64,'Melbourne Cricket Ground','grand','Star-studded lineup under the MCG lights.','AUS','Melbourne',['Melbourne Stars','Stars','STA']],
['mlc','Melbourne Renegades','Renegades','REN','#B81E2A','#141414','#1A1A1A',0.56,'Marvel Stadium','grand','They always arrive in the last over.','AUS','Melbourne',['Melbourne Renegades','Renegades','REN']],
['bhu','Brisbane Heat','Heat','HEA','#00B3C4','#0A2A31','#E3672A',0.55,'The Gabba','docks','Fast bounce at the Gabba and fearless hitting.','AUS','Brisbane',['Brisbane Heat','Heat','HEA']],
['asp','Adelaide Strikers','Strikers','STR','#009FDF','#0A2A3A','#E8DCC0',0.52,'Adelaide Oval','gardenoval','Sharp bowling under the Adelaide Oval lights.','AUS','Adelaide',['Adelaide Strikers','Strikers','STR']],
['phw','Perth Scorchers','Scorchers','SCO','#FF8000','#1A1A1A','#1A1A1A',0.58,'Optus Stadium','swanbank','Forty degrees and a fast pitch. Bring a hat.','AUS','Perth',['Perth Scorchers','Scorchers','SCO']],
['hhs','Hobart Hurricanes','Hurricanes','HUR','#69359C','#2C1A4A','#A9D6F5',0.5,'Blundstone Arena','westville','Small, hard and they come down quickly.','AUS','Hobart',['Hobart Hurricanes','Hurricanes','HUR']]
]},
{id:'dlt',name:'Bangladesh Premier League',short:'BPL',host:'BAN',join:'auction',night:13,weeks:[18,23],pay:0.1,bar:62,rounds:5,
playoff:'top3',overseas:4,women:false,line:'Bangladesh\'s premier T20 league, played in front of passionate home crowds.',trophy:'the BPL trophy',
sides:[
['drh','Dhaka Capitals','Dhaka Capitals','DC','#1530C8','#0B1A4A','#C8102E',0.6,'Sher-e-Bangla Stadium','rushhour','Nothing moves until it all moves at once.','BAN','Dhaka'],
'cfm',
['stl','Sylhet Strikers','Sylhet Strikers','SS','#8EE000','#14264A','#14264A',0.54,'Sylhet International Stadium','teagarden','Lush green hills and a lively seam track.','BAN','Sylhet'],
['rsw','Durbar Rajshahi','Rajshahi','DR','#F7D21E','#3A2E10','#E73501',0.5,'Rajshahi Divisional Stadium','westville','Patient, careful, and they spin all day.','BAN','Rajshahi'],


['kmg','Khulna Tigers','Khulna Tigers','KT','#FF6A13','#14264A','#14264A',0.52,'Sheikh Abu Naser Stadium','docks','Aggressive top order and sharp spin bowling.','BAN','Khulna'],
['rrk','Rangpur Riders','Rangpur Riders','RR','#1E9BF0','#14264A','#F2C230',0.48,'Rangpur Cricket Ground','greenarch','Fast through the gaps.','BAN','Rangpur']
]},


{id:'sat',name:'SA20',short:'SA20',host:'RSA',join:'auction',night:14,xp:1,weeks:[24,29],pay:0.24,bar:64,rounds:5,
playoff:'top3',overseas:4,women:false,line:'South Africa\'s premier T20 league with electric crowds and bouncy tracks.',trophy:'the SA20 trophy',
sides:[
['cts','MI Cape Town','MI Cape Town','MICT','#0044AA','#0A1428','#D1AB3E',0.64,'Newlands','mountainview','The summer wind beneath Table Mountain.','RSA','Cape Town'],
'rdr',
['dlg','Durban\'s Super Giants','Super Giants','DSG','#00A3E0','#14264A','#D7263D',0.58,'Kingsmead','docks','Always watching and quick to strike at Kingsmead.','RSA','Durban'],
['pjc','Pretoria Capitals','Pretoria Capitals','PC','#A07CD6','#1E1033','#3E8E41',0.56,'SuperSport Park','unionlawns','Purple every summer at Centurion. Hard to miss.','RSA','Pretoria'],
['prk','Paarl Royals','Paarl Royals','PR','#EA0774','#1B2A55','#254AA5',0.54,'Boland Park','westville','Spin-friendly conditions and a tough home record.','RSA','Paarl'],
['eer','Sunrisers Eastern Cape','Sunrisers EC','SEC','#FF6600','#141414','#141414',0.52,'St George\'s Park','docks','Relentless energy with the brass band behind them.','RSA','Gqeberha']
]},
{id:'nzs',name:'Super Smash',short:'SUPER SMASH',host:'NZL',join:'draft',night:15,xp:1,weeks:[24,29],pay:0.1,bar:62,rounds:5,
playoff:'final',overseas:2,women:true,line:'New Zealand\'s summer T20 competition across six provinces.',trophy:'the Super Smash shield',
sides:[
'gcg',
['avo','Auckland Aces','Aces','AA','#5BC2E7','#14264A','#F28C28',0.6,'Eden Park','grand','Short straight boundaries at Eden Park.','NZL','Auckland',['Auckland Hearts','Hearts','AH']],
['wwb','Wellington Firebirds','Firebirds','WF','#1A1A1A','#0D0D0D','#E8C547',0.56,'Basin Reserve','harbourbasin','Windy every day. They bowl into it and smile.','NZL','Wellington',['Wellington Blaze','Blaze','WB']],
['dpg','Otago Volts','Volts','OV','#7A1F3D','#2A0A14','#F4F4F4',0.5,'University Oval','westville','Every chase at Dunedin is a battle.','NZL','Dunedin',['Otago Sparks','Sparks','OS']],
['tkf','Northern Brave','Brave','NB','#F4F4F4','#2F6DB5','#2F6DB5',0.52,'Seddon Park','dairyground','Out early, disciplined with the new ball.','NZL','Hamilton',['Northern Brave','Brave','NB']],
['csd','Central Stags','Stags','CS','#00843D','#0E2A1A','#FFB81C',0.54,'McLean Park','westville','Stylish, aggressive and always dangerous at Napier.','NZL','Napier',['Central Hinds','Hinds','CH']]
]},
{id:'sup',name:'Pakistan Super League',short:'PSL',host:'PAK',join:'auction',night:16,weeks:[30,36],pay:0.22,bar:63,rounds:5,
playoff:'top3',overseas:4,women:false,line:'Pakistan\'s premier T20 league: fierce pace bowling and packed stadiums.',trophy:'the PSL Supernova trophy',
sides:[
'cdk',
['kkf','Karachi Kings','Karachi Kings','KK','#1530C8','#0A1428','#C8102E',0.62,'National Bank Stadium','seaview','They are quick off the mark and thrive under lights.','PAK','Karachi'],
['iub','Islamabad United','Islamabad United','IU','#002051','#0A1020','#F21F23',0.6,'Rawalpindi Cricket Stadium','starring','Calm under pressure and built on data-driven power hitting.','PAK','Islamabad'],
['pzp','Peshawar Zalmi','Peshawar Zalmi','PZ','#F7D21E','#141414','#141414',0.56,'Arbab Niaz Stadium','oldbazaar','Fearless batting and electric atmosphere.','PAK','Peshawar'],
['qgl','Quetta Gladiators','Quetta Gladiators','QG','#D63384','#2A0A1A','#2E7D32',0.54,'Bugti Stadium','valleyround','Tough, colourful and never out of a contest.','PAK','Quetta'],
['mmg','Multan Sultans','Multan Sultans','MS','#F28C28','#1E3A10','#2E7D32',0.55,'Multan Cricket Stadium','orchard','Clinical at home in front of roaring Multan crowds.','PAK','Multan'],
['sst','Rawalpindiz','Rawalpindiz','RDZ','#1E3A8A','#0A1428','#E8B83A',0.54,'Rawalpindi Cricket Stadium','starring','Rawalpindi\'s PSL franchise: express pace and fierce home support.','PAK','Rawalpindi',['Rawalpindiz','Pindiz','RDZ']],
['fct','Hyderabad Kingsmen','Hyderabad Kingsmen','HK','#1A1A1A','#800010','#C9A227',0.5,'Niaz Stadium','westville','Loud, quick and never short of firepower.','PAK','Hyderabad']
]},
{id:'hat',name:'The Hundred',short:'THE HUNDRED',host:'ENG',join:'auction',night:0,weeks:[1,5],pay:0.22,bar:64,rounds:5,
playoff:'top3',overseas:3,women:true,line:'England & Wales\'s summer 100-ball franchise tournament across eight city sides.',trophy:'The Hundred trophy',
sides:[
['oin','MI London','MI London','MIL','#004BA0','#071A38','#D1AB3E',0.62,'The Oval','gasholder','Star power and relentless tempo at The Oval.','ENG','London',['MI London','MI London','MIL']],
['lgh','London Spirit','London Spirit','LS','#062C8F','#0A0A14','#C8102E',0.57,'Lord\'s','oldslope','Home of cricket, traditional yet explosive.','ENG','London',['London Spirit','London Spirit','LS']],
['mdp','Manchester Super Giants','Super Giants','MSG','#0052A5','#08172E','#E8B83A',0.58,'Old Trafford','millground','Big hitters and express pace at Old Trafford.','ENG','Manchester',['Manchester Super Giants','Super Giants','MSG']],
['npc','SunRisers Leeds','SunRisers','SRL','#F26522','#1A120B','#22262B',0.58,'Headingley','viaductground','Relentless energy and power hitting at Headingley.','ENG','Leeds',['SunRisers Leeds','SunRisers','SRL']],
['sse','Southern Brave','Southern Brave','SB','#00A859','#0E241C','#14264A',0.56,'Rose Bowl','pierground','Sharp fielding and disciplined bowling on the south coast.','ENG','Southampton',['Southern Brave','Southern Brave','SB']],
['wfl','Welsh Fire','Welsh Fire','WF','#D7141A','#2A0A0F','#2E7D32',0.55,'Sophia Gardens','grand','Proud, fiery and dangerous in Cardiff.','ENG','Cardiff',['Welsh Fire','Welsh Fire','WF']],
'bpb',
['nar','Trent Rockets','Trent Rockets','TR','#FEE600','#141414','#C8102E',0.57,'Trent Bridge','forestground','Fast scoring at Trent Bridge.','ENG','Nottingham',['Trent Rockets','Trent Rockets','TR']]
]},
{id:'spi',name:'Lanka Premier League',short:'LPL',host:'SRI',join:'draft',night:0,weeks:[1,4],pay:0.08,bar:61,rounds:4,
playoff:'final',overseas:4,women:false,line:'Sri Lanka\'s premier T20 league: five sides, tropical evenings and plenty of spin.',trophy:'the LPL trophy',
sides:[
'ctt',
['kfl','Kandy Falcons','Kandy Falcons','KF','#F48FB1','#1E1033','#4B1A7A',0.55,'Pallekele Stadium','lakeround','Flamboyant batting in the hills of Kandy.','SRI','Kandy'],
['gfw','Galle Marvels','Galle Marvels','GM','#006D5B','#141414','#F7D21E',0.56,'Galle International Stadium','docks','Right by the sea. The wind decides most games.','SRI','Galle'],
['jpm','Jaffna Kings','Jaffna Kings','JK','#1A2FA8','#0A1030','#E8C547',0.5,'R. Premadasa Stadium','lagoon','Serial winners with a ruthless bowling unit.','SRI','Jaffna'],
['dws','Dambulla Sixers','Dambulla Sixers','DS','#E07A1F','#2A1A10','#F4F4F4',0.52,'Rangiri Dambulla Stadium','marketground','Big totals and fearless powerplay hitting.','SRI','Dambulla']
]},
{id:'crn',name:'Caribbean Premier League',short:'CPL',host:'WIN',join:'draft',night:0,weeks:[2,8],pay:0.12,bar:62,rounds:5,
playoff:'top3',overseas:4,women:false,line:'The Caribbean\'s biggest party in sport: seven island franchises.',trophy:'the CPL trophy',
sides:[
'rpr',
['bff','Barbados Tridents','Barbados Tridents','BT','#1E5AA8','#0E1F3A','#F7D21E',0.58,'Kensington Oval','bayground','Out of the water and over the rope at Kensington Oval.','WIN','Bridgetown',['Barbados Tridents','Tridents','BT']],
['grb','Guyana Amazon Warriors','Amazon Warriors','GAW','#BE1E2D','#141414','#FFC20E',0.55,'Providence Stadium','grand','Relentless consistency every season.','WIN','Georgetown'],
['jto','Jamaica Kingsmen','Kingsmen','JK','#141414','#0A0A0A','#F4C430',0.58,'Sabina Park','bluemountain','Big targets, bigger hitters at Sabina Park.','WIN','Kingston',['Jamaica Kingsmen','Kingsmen','JK']],
['slp','Saint Lucia Kings','Saint Lucia Kings','SLK','#66CCFF','#141414','#FCD116',0.5,'Daren Sammy Stadium','westville','Cool under pressure in Gros Islet.','WIN','Gros Islet'],
['sks','St Kitts & Nevis Patriots','Patriots','SNP','#F4ECD8','#141414','#C8102E',0.5,'Warner Park','sugartrain','Small boundaries and massive sixes.','WIN','Basseterre'],
['asd','Antigua & Barbuda Falcons','Falcons','ABF','#FCD116','#141414','#CE1126',0.52,'Sir Vivian Richards Stadium','docks','Quick steps along the boundary in Antigua.','WIN','St John\'s']
]},
{id:'wpl',name:'Euro T20 Slam',short:'EURO SLAM',host:'IRE',hosts:['IRE','SCO','NED'],join:'draft',night:0,weeks:[6,9],
pay:0.06,bar:61,rounds:5,playoff:'final',overseas:4,women:false,line:'Ireland, Scotland and the Netherlands share a European T20 league.',trophy:'the Euro T20 Slam trophy',
sides:[
'ddz',
['bsb','Belfast Titans','Belfast Titans','BT','#6CB4E4','#14264A','#14264A',0.5,'Stormont','riversideground','They make a splash, then soak up the pressure.','IRE','Belfast'],
'gmd',
['edc','Edinburgh Rocks','Edinburgh Rocks','ER','#9AA4AE','#22262B','#FFD700',0.5,'The Grange','royalmile','Seam and swing under Scottish skies.','SCO','Edinburgh'],
'rcl',
['abc','Amsterdam Knights','Amsterdam Knights','AK','#FF6600','#141414','#141414',0.48,'VRA Cricket Ground','canalground','Everyone runs hard between the wickets.','NED','Amsterdam']
]},
{id:'mjl',name:'Major League Cricket',short:'MLC',host:'USA',join:'draft',night:28,weeks:[42,47],pay:0.15,bar:62,rounds:5,
playoff:'top3',overseas:6,women:false,line:'America\'s premier T20 league with six powerhouse franchises.',trophy:'the MLC championship trophy',
sides:[
'app',
['nyc','MI New York','MI New York','MINY','#1F2BAE','#0A1030','#D8A733',0.58,'Grand Prairie Stadium','grand','Everything happens fast here, including the chase.','USA','New York'],
['ssl','Seattle Orcas','Seattle Orcas','SO','#141414','#2A2E33','#94C83C',0.54,'Church Street Park','docks','Relentless pace and sharp fielding.','USA','Seattle'],
['sfs','San Francisco Unicorns','SF Unicorns','SFU','#F47A20','#1E2952','#1E2952',0.52,'Oakland Coliseum','docks','Big plans, quick starts, and massive sixes.','USA','San Francisco'],
['wcm','Washington Freedom','Washington Freedom','WF','#D61F2C','#05163E','#F48FB1',0.5,'Church Street Park','grand','Aggressive cricket from ball one.','USA','Washington'],
['aar','Los Angeles Knight Riders','LA Knight Riders','LAKR','#7A2E9A','#1F1530','#141414',0.5,'Church Street Park','grand','Hollywood flair and fearless hitting.','USA','Los Angeles']
]},


{id:'mom',name:'Nepal Premier League',short:'NPL',host:'NEP',join:'auction',night:0,weeks:[12,14],pay:0.04,bar:60,rounds:5,l3:1,
playoff:'page',overseas:4,women:false,line:'Nepal\'s premier T20 league, played in front of electric Kathmandu crowds.',trophy:'the NPL trophy',
sides:[
['ktm','Kathmandu Gurkhas','Gurkhas','KG','#C8102E','#1E2A5A','#F2C230',0.52,'TU Cricket Ground','durbar','Quick between the wickets and fearless with the ball.','NEP','Kathmandu'],
['cbe','Chitwan Rhinos','Rhinos','CR','#2E7D32','#14264A','#A9D6F5',0.5,'TU Cricket Ground','westville','Big hitters who finish strongly.','NEP','Bharatpur'],
['jpk','Janakpur Bolts','Bolts','JB','#1C7C9C','#0E2A33','#E8B83A',0.54,'TU Cricket Ground','westville','A colourful side that puts on a show in the field.','NEP','Janakpur'],
['bmc','Biratnagar Kings','Kings','BK','#4A4E57','#1A1A1A','#F28C28',0.48,'TU Cricket Ground','docks','Patient in the field and quick to pounce on a loose ball.','NEP','Biratnagar'],
['kap','Karnali Yaks','Yaks','KY','#7A4A2A','#2A1A10','#E8DCC0',0.44,'TU Cricket Ground','westville','A hard-working side from the far west.','NEP','Birendranagar'],
['lsc','Lumbini Lions','Lions','LL','#F4F4F4','#14264A','#C8102E',0.52,'TU Cricket Ground','westville','Tall bowlers who stay calm under pressure.','NEP','Butwal'],
['ssd','Sudurpaschim Royals','Royals','SR','#6B3FA0','#1E1033','#E8C547',0.5,'TU Cricket Ground','westville','Fast across the outfield and hard to catch out.','NEP','Dhangadhi'],
['psb','Pokhara Avengers','Avengers','PA','#3FA9F5','#0A2A3A','#F4F4F4',0.46,'TU Cricket Ground','docks','They play at a steady, attacking pace.','NEP','Pokhara']
]},


{id:'gtl',name:'Shpageeza Cricket League',short:'SCL',host:'AFG',join:'draft',night:0,weeks:[1,3],pay:0.03,bar:60,rounds:5,l3:1,
playoff:'final',overseas:2,women:false,line:'Afghanistan\'s premier T20 league. Five regional sides.',trophy:'the Shpageeza trophy',
sides:[
['knb','Kabul Eagles','Kabul Eagles','KE','#1E5AA8','#143E75','#F4ECD8',0.56,'Kabul International Stadium','gardenhill','They start every match fast.','AFG','Kabul'],
['kfg','Speen Ghar Tigers','Speen Ghar','SGT','#B0182A','#2A0A10','#2E7D32',0.55,'Kandahar Cricket Ground','westville','A tough, steady side.','AFG','Kandahar'],
['hcw','Band-e-Amir Dragons','Dragons','BAD','#0E6B47','#0A2A1A','#C8102E',0.52,'Kabul International Stadium','grand','A patient side that builds its innings slowly.','AFG','Herat'],
['mwp','Amo Sharks','Amo Sharks','AS','#F4F4F4','#2F6DB5','#2F6DB5',0.53,'Balkh Cricket Stadium','westville','A quick, light-footed side.','AFG','Mazar-i-Sharif'],
['kpn','Mis Ainak Knights','Knights','MAK','#C9A15A','#3A2A1A','#2E7D32',0.5,'Khost Cricket Stadium','westville','A tough, disciplined side.','AFG','Khost']
]}
];

var TPL_TEN=['ppr','gsw'];

var byFirst={},LEAGUES=[],bySide={},WOMEN_SIDES={};
TPL_FIRST.concat(OVERSEAS).forEach(function(s){byFirst[s.id]=s;});
LEAGUE_TABLE.forEach(function(L){
var lg={};
for(var k in L)if(k!=='sides')lg[k]=L[k];
lg.hosts=(L.hosts||[L.host]).slice();
lg.win=L.id==='tpl'?'tpl':'lg'+L.id;
lg.sides=L.sides.map(function(x){
var s;
if(typeof x==='string')s=byFirst[x];
else{
s={id:x[0],name:x[1],short:x[2],code:x[3],kit:kit(x[4],x[5],x[6]),strength:x[7],ground:x[8],stadium:x[9],blurb:x[10],nation:x[11],city:x[12]};
if(x[13])WOMEN_SIDES[x[0]]=x[13];
if(x[14])s.was=x[14];
if(TPL_TEN.indexOf(x[0])>=0)s.ten=1;
}
s.league=L.id;
s.ref=(L.id==='tpl'?'tpl:':'lg:')+s.id;
bySide[s.id]=s;
return s;
});
lg.teams=lg.sides.length;
LEAGUES.push(lg);
});

var FRANCHISES=LEAGUES[0].sides;
var ALL_SIDES=Object.keys(bySide).map(function(id){return bySide[id];});

LEAGUES.forEach(function(lg){
if(lg.id==='tpl')return;
COMPETITIONS[lg.id]={id:lg.id,name:lg.name,short:lg.short,level:'franchise',format:'T20',kind:'league',teams:lg.teams,rounds:lg.rounds,
knockouts:lg.playoff==='final'?['final']:['semi','final'],playoff:lg.playoff,trophy:lg.trophy,lg:true,xpFull: !!lg.xp};
});
var STAGE_NAMES={semi:'Semi-final',final:'Final',qf:'Quarter-final',q1:'Qualifier 1',elim:'Eliminator',q2:'Qualifier 2'};


var PROMISES={
batter:['opener','top_order','middle_order','finisher'],
pace:['new_ball','death_bowler','first_change'],
spin:['middle_overs','powerplay_spinner','holding_role'],
allrounder_pace:['batting_ar','bowling_ar','finisher','death_bowler'],
allrounder_spin:['batting_ar','bowling_ar','finisher','middle_overs'],
keeper:['opener','top_order','middle_order']
};
var PROMISE_TEXT={
opener:'Opener',top_order:'Top order',middle_order:'Middle order',finisher:'Finisher',
new_ball:'New-ball bowler',death_bowler:'Death bowler',first_change:'First change',
middle_overs:'Middle-overs spinner',powerplay_spinner:'Powerplay spinner',holding_role:'Holding role',
batting_ar:'Batting all-rounder',bowling_ar:'Bowling all-rounder',squad:'Squad player',
replacement:'Injury replacement',club:'Club regular',school:'First XI'
};
var PERKS=[
'a branded lanyard','one (1) parking space, shared','a team fleece in the wrong size',
'unlimited orange drink (from powder)','a canteen meal voucher, rest days only','your name on the dressing-room door, nearly spelled right',
'a bat deal with a hardware store','a courtesy car (a 2004 hatchback, beige)','a signed photo of the chairman',
'physio access (by appointment, next March)','a locker that nearly closes','a lifetime supply of sunscreen samples',
'a mug with the old logo','a laminated parking permit','two complimentary tickets you are not allowed to use'
];









var NAMES={
suburban:{
first:['Doug','Sharon','Kev','Brenda','Gary','Wendell','Trudy','Barry','Denise','Rod','Lyle','Pam','Clive',
'Bev','Stu','Gail','Terry','Linda','Rick','Doreen','Hank','Ron','Maureen','Neville','Colin','Janet',
'Keith','Sandra','Dennis','Carol','Malcolm','Derek','Howard','Leonard','Vernon','Cyril','Norman','Stanley',
'Gordon','Geoff','Wayne','Darren','Lionel','Percy','Reg','Bernard','Gladys','Valerie','Shirley','Glenda',
'Marjorie','Pauline','Yvonne','Lorraine','Debbie','Mervyn','Desmond','Clifford','Roland','Wilfred','Ernie',
'Phyllis','Hilary','Rodney','Kenneth',
'Alan','Arthur','Barney','Basil','Bert','Bill','Bob','Brian','Bruce','Cecil','Kit','Clarence',
'Cliff','Clyde','Col','Dale','Dave','Dean','Don','Duncan','Eddie','Edgar','Eric','Errol','Frank',
'Fred','Gavin','Glen','Graham','Grant','Greg','Harold','Harvey','Herb','Horace','Ian','Ivan','Jack',
'Jeff','Jim','Joe','Ken','Kevin','Lance','Les','Lloyd','Mal','Martin','Maurice','Mick','Monty',
'Morris','Murray','Neil','Nigel','Noel','Ollie','Oscar','Owen','Paul','Phil','Ray','Roger','Ross',
'Roy','Russell','Sid','Simon','Steve','Ted','Tony','Trevor','Vince','Wally','Warren','Wes','Wilbur',
'Alf','Archie','Benny','Bryan','Carl','Craig','Dudley','Elvis','Gus','Hugh','Jeremy','Lenny','Nev',
'Ralph','Rex','Rupert','Shane','Stewart','Vic','Warwick','Gilbert','Mervin','Sonny','Tina','Jodie',
'Julie','Stacey','Maxine','Rhonda','Mavis','Beryl','Leanne','Yvette','Cheryl','Lesley','Tabitha',
'Saffron','Imogen','Pippa','Agnes','Audrey','Barbara','Betty','Carmel','Christine','Coral','Dawn',
'Delia','Dot','Edna','Elaine','Elsie','Enid','Fay','Fiona','Gwen','Heather','Ida','Irene','Joan',
'June','Kath','Lois','Lyn','Marge','Moira','Muriel','Nancy','Norma','Olive','Pearl','Peggy',
'Rosemary','Ruth','Shelley','Sue','Thelma','Vera','Wendy','Hazel','Myrtle','Ethel','Marlene'],
last:['Pettigrew','Oakes','Mulder','Voss','Plimsoll','Pike','Mottram','Ottoway','Kettering','Bramble','Gripp',
'Hollis','Brisket','Wadge','Munt','Stroud','Dunmore','Speers','Pask','Tully','Figg','Pratley','Crumley',
'Nettleship','Hobday','Sprockett','Larkworthy','Pinchbeck','Dimmock','Fairbrass','Bagshaw','Clutterbuck',
'Gristwood','Higginbottom','Pocock','Scrivens','Tapsell','Thrupp','Ungless','Wapshott','Allbright',
'Boddington','Catchpole','Dabbs','Fothergill','Goodchild','Hambling','Inchley','Jopling','Kibble','Lumb',
'Mumby','Noakes','Orpin','Parfitt','Ringrose','Snook','Tebbit','Upcott','Vowles','Yapp','Ackroyd',
'Blenkinsop','Cudworth','Dewhurst','Entwistle','Fazackerley','Gurney','Hepplewhite','Ibbotson','Kitchingman',
'Leatherbarrow','Mossop','Nuttall','Oddie','Popplewell','Quilter','Rowbotham','Sowerbutts','Thistlethwaite',
'Bunce','Crabbe','Dowsett','Fudge','Gotobed','Huckle',
'Ackland','Aldridge','Applegate','Arkwright','Ashworth','Attwood','Babbage','Bainbridge','Barraclough',
'Battersby','Beckwith','Bickerstaff','Birtwistle','Blenkiron','Bloomfield','Bottomley','Brackenbury',
'Bradshaw','Brightwell','Broadbent','Brocklehurst','Bullimore','Burdock','Cardew','Catterall','Chadwick',
'Cheeseman','Chilvers','Clegg','Cockcroft','Collyer','Copplestone','Cottrell','Crabtree','Cresswell',
'Culpepper','Dagnall','Daintith','Dewsbury','Dinsdale','Dobbs','Duckworth','Dunkley','Earnshaw',
'Eggleston','Ellwood','Fairclough','Farnsworth','Featherstone','Fernyhough','Fitton','Frobisher',
'Gilbey','Gledhill','Gosling','Greenhalgh','Grimshaw','Gubbins','Halliwell','Hardcastle','Haworth',
'Heathcote','Hebblethwaite','Hesketh','Hindle','Holdsworth','Horrocks','Huxtable','Kershaw','Lambkin',
'Larkin','Lightfoot','Littlewood','Loveday','Marchbank','Merryweather','Micklethwaite','Middleditch',
'Moorcroft','Mountjoy','Netherwood','Ogden','Openshaw','Ormerod','Pannell','Peabody','Penrose',
'Pickersgill','Pilkington','Ramsbottom','Rawlinson','Redfern','Ridgeway','Sandercock','Satterthwaite',
'Scattergood','Shufflebottom','Smallwood','Spragg','Stubbings','Swindells','Tattersall','Thackeray',
'Threlfall','Tidmarsh','Todhunter','Tunnicliffe','Upjohn','Vickery','Wagstaff','Warburton','Whitehead',
'Whittle','Wigglesworth','Winterbottom','Womersley','Woodhouse','Wraight','Youngman','Ashdown',
'Blakemore','Cheetham','Dunnett','Eastham','Furness','Gaukroger','Haslam','Inskip','Jowett','Kenyon',
'Lomas','Mellor','Nicklin','Oldroyd','Pennington','Quarmby','Rimmer','Sutcliffe','Tetlow']
},
southafrica:{
first:['Pieter','Jannie','Thabo','Sipho','Hennie','Riaan','Kagiso','Ruan','Gerrit','Lwazi','Dawid','Jaco',
'Nhlanhla','Frikkie','Petrus','Stefan','Mandla','Wikus','Werner','Fanie','Danie','Christo','Schalk',
'Tiaan','Ettienne','Jaques','Kobus','Marius','Neels','Pierre','Sarel','Theuns','Wessel','Andile','Bongani',
'Lungile','Mthunzi','Siya','Thamsanqa','Vusi','Xolani','Zola','Lesego','Tumelo','Katlego','Tshepo','Kabelo',
'Thando','Ayanda','Lindani','Sizwe','Luthando','Bradley','Ryan','Brandon','Kelvin','Warren','Shaun','Byron',
'Yaqoob','Ziyaad','Riaad','Kreesan','Thirushen','Divan','Wian','Juan-Pierre','Henko','Dewan',
'Arno','Bennie','Charl','Dries','Gert','Hanno','Ockie','Ruben','Thinus','Waldo','Zander','Reinhardt',
'Jabulani','Lebo','Lindo','Mpho','Neo','Nkosinathi','Oupa','Phumlani','Sello','Simphiwe','Vuyo','Xolile',
'Zakhele','Deshan','Kerushan','Nivesh','Rajen','Sashen','Suren','Yashlin','Clint','Jody','Reagan',
'Cedric','Dean','Grant',
'Gareth','Murray','Darren','Ross','Wayne','Neil','Justin','Lloyd','Duncan','Glen','Mlungisi','Sandile',
'Siyabonga','Mxolisi','Khaya','Lunga','Mondli','Sakhile','Sanele','Tebogo','Karabo','Thapelo','Kamogelo',
'Tshiamo','Mothusi','Pule','Bokang','Molefi','Motlatsi','Kgosi','Ofentse','Rudzani','Tshilidzi',
'Ndivhuwo','Mashudu','Ntsako','Tsakani','Hlulani','Vutomi','Hlengani','Tiyani','Rendani','Lufuno',
'Ronewa','Takalani','Fhatuwani','Waleed','Faeez','Zaid','Nazeem','Fuad','Raees','Tashreeq','Shamiel',
'Fadiel','Nabeel','Achmat','Wesley','Lyle','Dylan','Prevan','Desigan','Kevashan','Ashlin','Logan',
'Rowan','Vinesh','Pranesh','Veneshen','Mervyn','Sanjeev','Viren','Ravin','Joao','Paulo','Antonio',
'Fernando','Jose','Luis','Nuno','Rui','Tiago','Vasco','Duarte','Manuel','Barend','Bertus','Casper',
'Cobus','Coenraad','Deon','Dirk','Eben','Faan','Frans','Gideon','Hendrik','Jakobus','Jan','Jurie',
'Kallie','Koos','Lukas','Martiens','Nico','Stoffel','Tjaart','Wouter','Ewald','Hugo','Leon','Christiaan',
'Albertus','Carel','Ernst','Gys','Henning','Jandre','Janco','Jurgens','Kobie','Nardus','Rikus','Rudolph',
'Sias','Stephanus','Tobie','Vian','Wynand','Zirk','Heinrich','Hendre','Ferdi','Eugene','Coenie','Daan',
'Gielie','Hanru','Jaap','Lodewyk','Marnus','Nicolaas','Pietie','Rian','Sakkie','Stiaan','Thys','Wiaan',
'Cameron','Jason','Lance','Brett','Clinton','Sean','Richard','Stuart','Gavin','Bhekani','Bonginkosi',
'Dumisani','Jabu','Khulekani','Lubabalo','Lusanda','Lwandile','Mbulelo','Mzwandile','Njabulo','Nkululeko',
'Phelelani','Phiwe','Sihle','Siphesihle','Siyanda','Thulani','Thembinkosi','Velile','Vuyani','Vuyisile',
'Wandile','Xola','Zwelakhe','Zwelethu','Mzamo','Lonwabo','Lukhanyo','Anele','Athenkosi','Bulelani',
'Kwanele','Lindokuhle','Luvo','Masixole','Mfundo','Mthobisi','Sabelo','Sbonelo','Sinethemba','Siphamandla',
'Thabani','Itumeleng','Kgotso','Lehlohonolo','Mosa','Motheo','Olebogeng','Omphile','Onkarabile','Phenyo',
'Refilwe','Relebohile','Rethabile','Thato','Tlotlo','Tshegofatso','Tumisang','Boitumelo','Kgothatso',
'Kopano','Obakeng','Otsile','Paballo','Seabelo','Tiro','Lefa','Mmoloki','Tsholofelo','Lesedi','Keabetswe',
'Mulalo','Murendeni','Tshifhiwa','Ndamulelo','Khathutshelo','Mbulaheni','Avhashoni','Nyiko','Hlayisani',
'Kulani','Nhlamulo','Ashraf','Ebrahim','Faiek','Ganief','Igshaan','Imraan','Mogamat','Nasief','Rashaad',
'Riyaad','Shafiek','Tauriq','Waseem','Yaseen','Zakariya','Clayton','Denver','Jerome','Marlon','Ricardo',
'Randall','Ashley','Chad','Darryn','Deveshan','Keshen','Kriyen','Naresh','Navin','Pragasen','Preshen',
'Reshen','Rishen','Seelan','Shalen','Thevan','Trevashan','Kubendran','Sagaren','Mahendran','Melvin',
'Carlos','Daniel','Diogo','Filipe','Marco','Miguel','Pedro','Sergio','Bandile','Bhekisisa','Hlumelo',
'Khulani','Lizo','Lungelo','Mabutho','Mthokozisi','Nkanyiso','Phakamani','Sibonelo','Siphosethu',
'Thembela','Thokozani','Wiseman','Xolisa','Zamokuhle','Zibusiso','Mpumelelo','Ntokozo','Khotso','Lebogang',
'Letlhogonolo','Mosebetsi','Oratile','Pako','Reabetswe','Sechaba','Tebatso','Thabang','Tshepang',
'Kgomotso','Lethabo','Ameen','Faizel','Irfaan','Moeneeb','Mujahid','Nadeem','Rafiek','Saadiq','Shaheed',
'Toufeeq','Yusrie','Desmond','Eldred','Vernon','Adriaan','Basie','Dirkie','Fanus','Gawie','Ivan',
'Johannes','Karel','Lood','Reinard','Tertius','Wilhelm','Ryno','Ridwaan','Mikaeel','Luqmaan','Junaid',
'Taahir','Ashwin','Kamal','Sivan','Yugen',
'Agostinho','Bruno','Gustavo','Khathu','Rhulani'],
last:['Grootboom','Swanepoel','van Wyk','Nkosi','Botha','Erasmus','Mokoena','Nel','Kotze','Venter','Mahlangu',
'Coetzee','Loubser','Visagie','Snyman','Pretorius','du Toit','Fourie','Jacobs','Booysen','Joubert',
'Liebenberg','Marais','Naude','Oosthuizen','Potgieter','Strydom','Uys','Wessels','Ziervogel','Bezuidenhout',
'Coertzen','Delport','Engelbrecht','Ferreira','Grobler','Kleynhans','Lombard','Prinsloo','Schoeman',
'Terblanche','van Zyl','Wolmarans','Badenhorst','Cilliers','Dlamini','Khumalo','Mthembu','Ngcobo','Shabalala',
'Mabaso','Buthelezi','Mkhize','Masilela','Mabena','Maseko','Ntuli','Zwane','Molefe','Mofokeng','Tshabalala',
'Motaung','Govender','Moodley','Chetty','Arendse','Cupido','Fortuin','September','Februarie','Hartzenberg',
'Kriel','Meintjes','Nieuwoudt','Opperman','Pienaar','Rabie','Slabbert','Vosloo','Yssel','Zondi','Gumede',
'Sithebe','Mokgadi','Seleka','Khoza',
'Basson','Bekker','Bester','Blignaut','Bosman','Bothma','Breytenbach','Brink','Bruwer','Claassens','Conradie',
'de Beer','de Jager','Diedericks','Dreyer','Geldenhuys','Gouws','Greeff','Hanekom','Hattingh','Heyns',
'Holtzhausen','Hough','Jonker','Jooste','Lamprecht','Lategan','Laubscher','le Roux','Lourens','Lubbe','Maritz',
'Minnaar','Moolman','Mouton','Nortier','Oberholzer','Odendaal','Pelser','Rademeyer','Rautenbach','Roets',
'Schutte','Spangenberg','Stander','Taljaard','Truter','van der Merwe','van der Walt','van Heerden','van Rensburg',
'van Vuuren','Vermaak','Visser','Vorster','Wolfaardt','Zeelie','Baloyi','Bhengu','Cele','Chauke','Gcabashe',
'Hadebe','Jiyane','Kgosana','Khanyile','Kubheka','Langa','Letsoalo','Mabunda','Madlala','Magubane','Majola',
'Makgoba','Makhanya','Maluleke','Masemola','Mashego','Mathebula','Mazibuko','Mbatha','Mchunu','Mhlongo','Mmusi',
'Modise','Mogale','Mohale','Mokwena','Molapo','Moseki','Mtshali','Mthethwa','Mudau','Myeni','Ndaba','Ngema',
'Nhlapo','Nkabinde','Ntshangase','Nxumalo','Rampedi','Sebola','Shezi','Sibiya','Tau','Thobejane','Xaba',
'Zikalala','Abrahams','Adonis','Cloete','Daniels','Davids','Jaftha','Josephs','Julies','Koopman','Lakay',
'Plaatjies','Solomons','Stuurman','Titus','Willemse','Naidoo','Pillay','Reddy','Naicker','Padayachee','Pather',
'Moonsamy','Perumal','Gounden','Chinsamy','Sewpersad','Ramlall','Bradfield','Harding','Kingwill','Thackwray',
'Spencer','Wallace','Whitehead','Fairbairn','Nicholson','Gouveia','Rodrigues','Fernandes','Correia','Teixeira',
'Nunes',
'Brinkworth','Dickinson','Hollander','Pickering','Shackleton','Thornton','Whitfield','Kidson','Ashworth',
'Bramley','Matlala','Nkadimeng','Phiri','Ramokgopa','Sekgobela','Tladi','Masilo','Pheko','Mogotsi',
'Molobi','Setshedi','Kekana','Maake','Moloi','Mokoka','Ravele','Mukwevho','Tshivhase','Rikhotso',
'Shirinda','Ngobeni','Hlungwani','Mathonsi','Mkhabela','Novela','Maswanganyi','Shibambo','Nemukula',
'Ramabulana','Munyai','Hendricks','Petersen','Isaacs','Kannemeyer','Swartz','Galant','Arries','Carelse',
'Damons','Fredericks','Goliath','Jantjies','Govindasamy','Munsamy','Ramsamy','Maharaj','Ramdass','Sooklal',
'Moodliar','Abreu','Barros','Lopes','Marques','Pereira','Sousa',
'Cardoso','Mendes','Ramaano','Nemakonde','Ndou']
},
namibia:{
first:['Ndapewa','Tuhafeni','Petrus','Pieter','Hennie','Dawid','Frikkie','Jaco','Stefan','Wikus','Panduleni',
'Simeon','Festus','Fillemon','Immanuel','Johannes','Lazarus','Matheus','Ndeulita','Paulus','Tobias','Vilho',
'Wilhelm','Penda','Tulonga','Ndapanda','Klaus','Dieter','Jurgen','Kurt','Franz','Lukas','Hendrik','Rainer',
'Ulrich','Wynand','Riaan','Francois','Danie','Stephan','Elago','Tangi','Nangula','Kaino','Mweneni','Iyaloo',
'Junias','Gideon','Hilarius','Kaleb','Oiva','Sakeus','Teofilus','Uerikua','Vetaruhe','Jesaya','Absalom',
'Erastus','Gottlieb','Malakia','Natangwe','Shiimi','Tjipee',
'Toivo','Eino','Erkki','Martti','Abisai','Elifas','Hafeni','Linus','Uwe','Volker','Bernd','Jens',
'Kaera','Tjiuai','Vipuira','Kauna','Jarii','Ngeama','Zacharias','Clemens','Samuel','Hosea','Gerson',
'Asser','Jakobus','Isak','Cornelius','Josef','Frans','Andreas','Simon','Christiaan','Bonifatius',
'Romanus','Hieronymus','Sebastian','Chrispin','Mubiana','Kennedy','Benson','Lister','Maxwell','Fidelis',
'Severinus','Helmut','Horst','Hans','Joachim','Karl','Uuno','Vaino','Veikko','Jafet','Josua','Sakaria',
'Salomo','Nikodemus','Mikael','Kristian','Eliaser','Efraim','Silas','Naftal','Kleopas','Ismael','Moses',
'Aron','Benjamin','Leonard','Mathias','Sem','Paavo','Wilbard','Lameck','Natanael','Tomas','Jason',
'Nehemia','Obed','Reinhold','Josephat','Jephta','Manasse','Gustav','Alfred','Rudolf','Bernhard','Abraham',
'Adam','Benedictus','Hiskia','Jeremias','Nikanor','Salomon','Willem','Ernst','Gert','Ferdinand',
'Aloysius','Cletus','Desiderius','Ignatius','Paulinus','Raphael','Fabian','Leopold','Valentinus',
'Ambrosius','Axel','Detlef','Eckhart','Florian','Gerd','Gunther','Hartmut','Heiko','Holger','Ingo',
'Jochen','Kai','Lothar','Manfred','Matthias','Norbert','Otto','Reinhard','Sven','Thorsten','Werner',
'Wolfgang','Henning','Dirk','Jan','Kobus','Barend','Deon','Eben','Hannes','Herman','Koos','Marius',
'Nico','Theuns','Christo','Ruan','Jacques','Gerrit','Bertus','Roelof','Tiaan',
'Tuyakula','Kalimbo','Lineekela','Mekondjo','Ndapuka','Nghidengwa','Ndjaleka','Tangeni','Amon','Elia',
'Gabriel','Jonas','Kalle','Lauri','Mateus','Nestor','Onni','Reino','Tauno','Usko','Wilho','Aatto',
'Hilifa','Kuaima','Vekuii','Mburumba','Kazenambo','Kaembo','Daniel','Erwin','Rehabeam','Deryck','Elias',
'Jakob','Eduard','Theodor','Justus','Engelbert','Sylvester','Timotheus','Augustinus','Bonaventura',
'Hubertus','Rochus','Kasian','Bastian','Benno','Carsten','Christoph','Eberhard','Elmar','Erich','Fritz',
'Harald','Heinz','Helge','Jorg','Konrad','Lutz','Markus','Nils','Rolf','Rudiger','Siegfried','Timo',
'Waldemar','Wilfried','Adriaan','Carel','Cobus','Ewald','Ferdi','Gys','Izak','Jandre','Jurie','Kallie',
'Lourens','Nardus','Rikus','Stoffel','Thys','Wouter'],
last:['Shikongo','Nangolo','Amutenya','Iipinge','Kandjii','Haufiku','Nghifindaka','Nambahu','Ithete','Mbumba',
'Uirab','Gariseb','Hoebeb','Kahiriri','Muundjua','Nghidinwa','Shaanika','Hangula','Nekundi','Shilongo',
'Kalenga','Indongo','Ekandjo','Namene','Hamutenya','Uugwanga','Kapofi','Becker','Schneider','Vogel',
'Hoffmann','Schwarz','Weber','Zimmermann','Wagner','Kuhn','Lange','Bauer','Fischer','Richter','Hartmann',
'Swanepoel','Coetzee','van Wyk','Visagie','Botha','Steenkamp','Burger','van Rooyen','Mostert','Nel','Kotze',
'Iita','Ashipala','Shivute','Nashandi','Kambonde','Tjiriange','Kaura','Tjongarero','Hengari','Karuaihe',
'Kavari','Muharukua','Ndjoze','Tjihuiko','Goagoseb','Khoeseb','Isaacks','Boois','Afrikaner','Swartbooi',
'Beukes','Diergaardt','Klazen','Esterhuizen','Theron','Pretorius','Louw','Lottering','Stroebel',
'Amadhila','Ankama','Haikali','Haimbodi','Hamunyela','Hausiku','Heita','Iiyambo','Iileka','Imene','Kamati',
'Kambala','Kapia','Kashuupulwa','Kaulinge','Mbango','Mukwiilongo','Nakale','Nambala','Namupala','Nashilongo',
'Nauyoma','Negumbo','Nekongo','Nghaamwa','Nghatanga','Shapumba','Shifeta','Shipanga','Shiweda','Shuuya',
'Uushona','Hamupembe','Kapenda','Shikalepo','Tjivikua','Kaapama','Kamatuka','Karamata','Kasaona','Katjiuongua',
'Kauaria','Kavetuna','Mbaeva','Murangi','Ngavirue','Tjambiru','Tjipueja','Tjituka','Uaandja','Kandovazu',
'Katjivena','Kazombiaze','Gaseb','Gawanab','Haoseb','Kharuchab','Noabeb','Oaseb','Seibeb','Tsuseb','Dausab',
'Ganeb','Gertze','Kooper','Rooi','Bock','Haingura','Kasera','Kaveto','Mbambo','Muyeu','Mushelenga','Muyunda',
'Simasiku','Sinvula','Liswaniso','Mwilima','Lisho','Matengu','Kamwi','Sitali','Likando','Mubita','Brandt',
'Engel','Gerdes','Hahn','Hellwig','Kaiser','Keller','Klein','Krause','Meier','Neumann','Schulz','Voigt',
'Walther','Winkler','Basson','Bester','Cloete','Kemp','Lubbe','Muller','Pieters','Venter','Vermeulen','Mouton',
'Bezuidenhout',
'Amupolo','Haipinge','Hamukwaya','Hango','Iipumbu','Kalimba','Kamanya','Kandume','Kanime','Kashikola',
'Kaukungua','Mupetami','Nakanyala','Nambinga','Namwandi','Nangombe','Nashikaku','Nghipondoka','Nghiwete',
'Shaningwa','Shifotoka','Shikesho','Shilunga','Shimuafeni','Shindume','Shivolo','Hamunime','Hangala',
'Iitula','Kakololo','Kalola','Kandjimi','Kapuka','Muatunga','Mwatile','Nakathingo','Nandago','Ndilula',
'Nepembe','Shatipamba','Shoombe']
},
zimbabwe:{
first:['Tendai','Tinashe','Tapiwa','Farai','Tafadzwa','Takudzwa','Tanaka','Tawanda','Tichaona','Tonderai',
'Brighton','Takunda','Kudakwashe','Munyaradzi','Nyasha','Panashe','Simbarashe','Tafara','Tinotenda','Kudzai',
'Chamu','Velaphi','Sizwe','Mthokozisi','Nkosana','Thulani','Lovemore','Gift','Trust','Learnmore','Prince',
'Admire','Clever','Godknows','Innocent','Tatenda','Ngoni','Rumbidzai','Shingai','Tatendaishe','Tavonga',
'Vimbai','Fungai','Garikai','Hamadziripi','Kundai','Mufaro','Nhamo','Ruvimbo','Dumisani','Lungelo','Mandla',
'Sizo','Zibusiso','Callum','Dylan','Gareth','Stuart','Trevor','Grant','Hugh','Neil','Duncan',
'Anesu','Tadiwa','Kundisai','Rufaro','Mthulisi','Bekithemba','Nqobizitha','Comfort','Shepherd',
'Ntokozo','Nkululeko','Mpumelelo','Bongani','Kevin','Anotida','Batsirai','Blessing','Dzikamai','Edmore',
'Farirai','Fortune','Givemore','Itai','Kudzanai','Kuziwa','Munashe','Obert','Pardon','Prosper',
'Rangarirai','Ruramai','Tapiwanashe','Taurai','Tendekai','Tinodaishe','Wellington','Wilbert','Wisdom',
'Witness','Takura','Tanatswa','Mukudzei','Ngonidzashe','Tadiwanashe','Talent','Never','Knowledge',
'Bhekimpilo','Busani','Khumbulani','Lwazi','Mbekezeli','Mduduzi','Mehluli','Mkhululi','Mlungisi','Ndumiso',
'Nhlanhla','Njabulo','Nkosilathi','Nkosinathi','Ntando','Qhubekani','Sibangilizwe','Siboniso','Sifiso',
'Sikhumbuzo','Sindiso','Thabani','Themba','Zenzo','Andrew','Brendan','Bruce','Clive','Colin','Derek',
'Fraser','Gavin','Graeme','Iain','Keith','Malcolm','Rory','Sean','Shingi','Warren','Ian','Alistair',
'Brett','Cameron','Ewan','Chengetai','Ishe','Kumbirai','Kupakwashe','Tsungai','Nokutenda','Mutsa',
'Simbai',
'Akashinga','Dzingai','Farayi','Hatitye','Kufakunesu','Kurai','Musiiwa','Pfungwa','Ruzivo','Shingirai',
'Tafadzwanashe','Tapfumanei','Tawananyasha','Zvikomborero','Brilliant','Forget','Honest','Marvellous',
'Nation','Progress','Promise','Silent','Simba','Talkmore','Tichafa','Trymore','Washington','Wonder',
'Godfrey','Tapera','Tinevimbo','Tungamirai','Mthabisi','Ndabezinhle','Nqaba','Sakhile','Sanele',
'Thamsanqa','Mzingaye','Ngqabutho','Phakamani','Lindani','Mpilo','Nkosiyabo','Craig','Douglas',
'Gregory','Timothy','Robert','Michael'],
last:['Moyo','Ncube','Dube','Sibanda','Ndlovu','Nyathi','Khumalo','Mlambo','Chikwanha','Mushonga','Mutasa',
'Shumba','Gumbo','Marufu','Chikore','Mudzingwa','Mapfumo','Chinembiri','Zvobgo','Mangwende','Makoni',
'Chigwada','Matanda','Mukanya','Nyamandi','Rusike','Sithole','Tshuma','Zhou','Banda','Phiri','Chirwa',
'Mhlanga','Dhliwayo','Gwatidzo','Hove','Jongwe','Kanengoni','Machingura','Nyoni','Muchemwa','Pasipanodya',
'Tagwireyi','Zimuto','Chakanyuka','Mlilo','Ngwenya','Nkala','Mathe','Masuku','Chitsinde','Gumunyu','Madondo',
'Manyika','Marimo','Mavhunga','Mhaka','Mukwena','Musarurwa','Mutero','Nyakudya','Rukuni','Tichagwa',
'Zinyemba','Chimutengwende','Bvute','Dzvairo','Gonese','Kamba','Mabika','Bennett','Fenner','Kerr','Murray',
'Pearce','Reid','Shaw','Tanner','Wright','Ross','Gordon','Maclean','Saunders','Lawson',
'Bere','Chabata','Chakaipa','Chanakira','Chapfika','Charamba','Chari','Chibanda','Chidziva','Chifamba',
'Chigumba','Chikomba','Chimedza','Chinyani','Chipunza','Chitando','Chiweshe','Chizema','Dewa','Dzingai',
'Dzviti','Gapare','Garwe','Goredema','Gwenzi','Hungwe','Jera','Kadungure','Kamota','Kanyemba','Kapfunde',
'Karimanzira','Katsande','Machaya','Madzima','Mafuta','Magaya','Mahachi','Makombe','Makumbe','Mandaza',
'Manyuchi','Mapanga','Marowa','Masawi','Matanga','Matemba','Matsika','Mawere','Mazarura','Mhuri',
'Mubaiwa','Muchenje','Mudenda','Mugari','Mukarati','Munemo','Munyoro','Mupfumira','Murambiwa','Murerwa',
'Musekiwa','Mushipe','Musiyiwa','Mutandwa','Mutungwazi','Muzondo','Ndoro','Nyamayaro','Nyandoro',
'Nyikadzino','Nzvere','Sigauke','Takawira','Tavengwa','Tembo','Zindoga','Zvavamwe','Zvinavashe','Bhebhe',
'Dlodlo','Gasela','Hlabangana','Mabhena','Mafu','Malaba','Mguni','Mkandla','Msipa','Ndiweni','Nleya',
'Sibindi','Siziba','Tshabangu','Vundla','Arnott','Cumming','Forbes','Graham','Haig','Kirkman',
'Mackie','Rowland','Sutherland','Todd',
'Mafukidze','Marange','Mashingaidze','Mazarire','Mhofu','Munatsi','Musonza','Rusere','Tagwirei',
'Zinyama','Hadebe','Mlotshwa','Mkwananzi','Ngulube','Mthethwa','Mpala','Nsingo','Bentley','Fairweather',
'Hendrie','Keightley','Ransome','Whitehead','Ainsworth']
},
british:{
first:['Nigel','Gareth','Colin','Trevor','Dermot','Ciaran','Hamish','Fergus','Declan','Alistair','Graham',
'Keith','Callum','Rupert','Giles','Owen','Niall','Euan','Tobias','Crispin','Duncan','Seamus','Angus',
'Brendan','Conor','Cormac','Darragh','Eamonn','Fintan','Gavin','Hugo','Iain','Jasper','Kieran','Lachlan',
'Magnus','Noel','Oisin','Padraig','Quentin','Rory','Struan','Torquil','Ruaridh','Barnaby','Benedict',
'Cameron','Dominic','Edmund','Felix','Gregor','Harvey','Ivor','Jolyon','Kit','Lorcan','Myles','Ned','Ollie',
'Piers','Rhodri','Sebastian','Tristan','Wilf','Alfie','Archie',
'Murray','Fraser','Cathal','Donal','Fiachra','Ronan','Tadhg','Colm','Diarmuid','Ruairi','Aidan','Dafydd',
'Gethin','Huw','Iwan','Emyr','Aled','Bryn','Geraint','Osian','Tomos','Rhys','Adrian','Ambrose','Bertie',
'Cedric','Clement','Cuthbert','Digby','Edgar','Freddie','Gilbert','Godfrey','Horace','Humphrey','Ivo',
'Jeremy','Julian','Laurence','Leonard','Lionel','Marcus','Monty','Neville','Percy','Peregrine','Ralph',
'Reggie','Roland','Rufus','Simon','Stanley','Theo','Timothy','Toby','Victor','Wilfred','Basil','Bertram',
'Desmond','Elliot','Ernest','Hector','Roderick','Rowan','Alfred','Arthur','Edward','Henry','Hugh',
'Oliver','Alasdair','Archibald','Dougal','Ewan','Finlay','Innes','Jamie','Kenneth','Lewis','Malcolm',
'Murdo','Neil','Robbie','Ross','Scott','Stuart','Blair','Brodie','Douglas','Grant','Kyle','Mungo',
'Sorley','Tavish','Aodhan','Barra','Cian','Daithi','Dara','Eamon','Enda','Feargal','Gearoid','Liam',
'Lochlann','Malachy','Odhran','Proinsias','Ruadhan','Senan','Tiernan','Turlough','Sean','Shay','Fionn',
'Donncha','Pearse','Alun','Cai','Carwyn','Dewi','Elis','Gwilym','Hywel','Ieuan','Llew','Morgan',
'Rhydian','Steffan','Gruffydd','Idris',
'Barney','Dudley','Gerald','Harold','Herbert','Maurice','Nathaniel','Reginald','Rodney','Spencer',
'Sydney','Terence','Vincent','Walter','Ultan','Cillian','Emmet','Kealan','Manus','Colum','Ferdia',
'Peadar','Tomas'],
last:['Higgins','Fairweather','McAllister','O\'Rourke','Brennan','Thistlewood','Pembleton','Crabtree',
'Galligan','Dunbar','Ashworth','Kilbride','Moncrieff','Ogilvie','Hartley','Wetherby','Scattergood','Mulligan',
'Braithwaite','Honeysett','Pocklington','Rudd','Abernethy','Blackadder','Cathcart','Drummond','Elphinstone',
'Farquharson','Galbraith','Haldane','Imrie','Kincaid','Lindsay','Macintyre','Nairn','Oliphant','Quigley',
'Rennie','Sinclair','Tennant','Urquhart','Varty','Wardrop','Yeats','Ainsworth','Bellingham','Chadwick',
'Dalrymple','Ellerby','Fenwick','Greenhalgh','Holloway','Ingleby','Jessup','Kershaw','Lethbridge',
'Merriweather','Northcott','Oxley','Penhaligon','Quayle','Ravenscroft','Southwell','Tregarthen','Underhill',
'Vickery','Whitmore','Doherty','Flanagan','Geraghty','Hennessy','Keogh','Lynch','McGuinness','Nolan',
'O\'Driscoll','Phelan','Quinlan','Rafferty','Sheehan','Twomey','Whelan','Coughlan','Devlin','Fitzpatrick',
'Allsop','Arkwright','Barraclough','Battersby','Beckwith','Birtwistle','Blakemore','Bottomley','Bramall',
'Bulmer','Butterworth','Clayton','Cotterill','Crossley','Dandridge','Dewsbury','Dobson','Earnshaw',
'Eckersley','Fairclough','Fawcett','Gledhill','Goodall','Greenwood','Grimshaw','Haigh','Halliwell',
'Haworth','Heseltine','Holroyd','Horsfall','Hoyle','Kenworthy','Lancaster','Lightfoot','Littlewood',
'Lumley','Marsden','Mellor','Metcalfe','Midgley','Moorhouse','Murgatroyd','Ormerod','Pickles','Pilling',
'Priestley','Ramsbottom','Rawcliffe','Robshaw','Sagar','Sowerby','Spedding','Stansfield','Sugden',
'Tattersall','Threlfall','Tomlinson','Townend','Uttley','Varley','Walmsley','Whitworth','Woodhead',
'Wormald','Chubb','Coombes','Cornish','Endacott','Hext','Hoskins','Jory','Kitto','Luscombe','Moyle',
'Nankivell','Penrose','Polglase','Retallack','Rundle','Sleeman','Tomkin','Trelawney','Trethewey','Vosper',
'Widdicombe','Aitken','Anstruther','Baird','Balfour','Buchanan','Carmichael','Chalmers','Cochrane',
'Crichton','Cunningham','Dewar','Erskine','Forsyth','Gilmour','Guthrie','Hendry','Laidlaw','Leckie',
'Learmonth','Lockhart','Mackay','McAlpine','McIntosh','McKinnon','McLaren','McNab','Menzies','Moffat',
'Muir','Napier','Ramsay','Robertson','Wallace','Weir','Wishart','Aherne','Barrett','Brady','Breslin',
'Cahill','Cassidy','Clancy','Cleary','Colgan','Comerford','Connolly','Corcoran','Costello','Cullinane',
'Daly','Deasy','Dolan','Donnelly','Dooley','Duggan','Dunne','Egan','Fahy','Fallon','Feeney','Finnegan',
'Foley','Gaffney','Gilligan','Gorman','Hanlon','Hanrahan','Heffernan','Hegarty','Hurley','Kavanagh',
'Kearney','Kehoe','Lafferty','Lalor','Lenihan','Lowry','Mahony','Maguire','McCann','McHugh','McKenna',
'McNulty','Meagher','Moloney','Moran','Moriarty','Noonan','O\'Callaghan','O\'Donovan','O\'Hara','O\'Leary',
'O\'Neill','O\'Shea','Prendergast','Purcell','Quirke','Redmond','Regan','Reilly','Scanlon','Sheridan',
'Spillane','Sweeney','Tierney','Toomey','Tracey','Bowen','Cadwallader','Gittins','Gwynne','Howells',
'Llewellyn','Maddox','Meredith','Parry','Prosser','Pugh','Rees','Pritchard','Probert','Watkins','Wynne']
},
india:{
first:['Aditya','Sanket','Vihaan','Kshitij','Pranav','Arjun','Varun','Atharva','Shaunak','Devdutt','Kunal',
'Harsh','Anirudh','Omkar','Sameer','Chirag','Eshan','Gaurav','Hemant','Jayant','Lalit','Manav','Nikhil',
'Parth','Sahil','Uday','Ojas','Ujjwal','Yatin','Ekansh','Chetan','Chinmay','Tejas','Hrishi','Jatin',
'Lakshay','Bhavin','Darshan','Hitesh','Ishaan','Jeevan','Mihir','Nitin','Rajat','Tarun','Vishesh','Yogesh',
'Advait','Aarav','Dhruv','Kabir','Ritvik','Shlok','Vedant','Pratik','Soham','Keshav','Raghav','Sushant',
'Amogh','Neel',
'Sumit','Akhil','Gurpreet','Taranjeet','Amarjeet','Baljeet','Kulwant','Sukhjit','Paramjit','Ravinder',
'Jaswinder','Harnoor','Ekam','Ishpreet','Inderpal','Lakhwinder','Rajveer','Sukhman','Tejinder','Yadwinder',
'Daljit','Gagandeep','Hardeep','Jaideep','Mandar','Ninad','Jignesh','Hemang','Prathamesh','Siddhesh',
'Pradeep','Anand','Sujith','Gokul','Kishore','Raghu','Shyam','Sudheer','Venu','Ajith','Abhilash',
'Jagadish','Senthil','Murali','Ramesh','Lokesh','Subhajit','Rupam','Dibyendu','Shubhankar','Manas',
'Pradyumna','Subrat','Bhaskar','Pranjal','Rituraj','Dhruba','Hiranya','Bhargav','Nilim','Ankur','Satyaki',
'Joydeep','Arunava','Devansh','Divyansh','Kartik','Naman','Prateek','Rachit','Ayush','Ankit','Amandeep',
'Arshdeep','Balwinder','Gurbir','Gurjot','Harjot','Jagjit','Karanbir','Manpreet','Navneet','Prabhjot',
'Simranjit','Sukhwinder','Ranjit','Kanwar','Jaspreet','Mandeep','Parminder','Hardev','Ashutosh',
'Chaitanya','Devendra','Gajanan','Harshal','Jayesh','Kedar','Ketan','Mayuresh','Nachiket','Nilesh',
'Paresh','Sandesh','Shrikant','Swapnil','Umesh','Vinayak','Mitesh','Dhaval','Jay','Arun','Balaji',
'Bharath','Dinesh','Ganesh','Hari','Jagan','Madhavan','Prasanna','Rajiv','Sarath','Satish','Siva',
'Srinivas','Sundar','Suresh','Vasanth','Vinod','Harish','Mahesh','Ravi','Amartya','Anirban','Arnab',
'Debasish','Debojyoti','Indranil','Kaushik','Partha','Prasenjit','Saikat','Sandipan','Shantanu','Soumya',
'Subhasis','Sudipto','Tanmoy','Ujjal','Alok','Amitabh','Ashish','Gagan','Mukul','Neeraj','Siddhant',
'Sumeet','Amey','Bhushan','Chandrakant','Dattatray','Hrishikesh','Jitendra','Kaustubh','Makarand',
'Mangesh','Prasad','Rajendra','Shailesh','Sunil','Vikrant','Vishal','Girish','Milind','Rupesh','Anantha',
'Bhaskaran','Chandrasekhar','Gopal','Jayaram','Mohan','Narayanan','Padmanabhan','Rajan','Rajkumar',
'Sekhar','Sridhar','Unni','Venkat','Sreejith','Jacob','Thomas','Joseph','Mathew','Abraham','Jose',
'Jobin','Jithin','Tinu','Binu','Shibu','Ajinkya','Avadhoot','Mukund','Niranjan','Pushkar','Sachit',
'Sudhir','Sumedh','Chintan','Dhruvil','Jainam','Jash','Kalpesh','Keval','Krunal','Malhar','Manan',
'Nirav','Pinakin','Rushabh','Saumil','Urvish','Vatsal','Viral','Bhavesh','Dipesh','Hiren','Kamlesh',
'Mehul','Mukesh','Nimesh',
'Ajo','Biju','Febin','Jaison','Jomon','Libin','Reji','Saji','Tom','Bibin','Jibin'],
last:['Kulkarni','Iyer','Deshpande','Nair','Bhatt','Chawla','Joshi','Rao','Pillai','Mehra','Gokhale',
'Banerjee','Kamble','Rathore','Sethi','Hegde','Trivedi','Dasgupta','Pandit','Pathak','Rawat','Bhosale',
'Jadhav','Naik','Kanojia','Malhotra','Khanna','Arora','Bajaj','Chhabra','Dixit','Agarwal','Bansal','Mittal',
'Goel','Rathi','Pande','Bhargava','Upadhyay','Chaturvedi','Kale','Phadke','Apte','Gadre','Bhattacharya',
'Chakraborty','Mukherjee','Ganguly','Sen','Bose','Ghosh','Mehta','Shah','Parikh','Doshi','Bhandari','Thakur',
'Negi','Bisht','Rawal','Sodhi','Bedekar','Ahluwalia','Grewal','Tandon','Sinha','Verma','Srivastava','Nigam',
'Raghavan','Krishnamurthy','Subramaniam','Venkataraman','Raman','Naidu','Gowda','Hebbar','Kini','Pai',
'Shenoy','Bhanot',
'Adhikari','Awasthi','Bajpai','Bakshi','Bhalla','Bhardwaj','Dhingra','Dua','Ghai','Gulati','Handa',
'Kakkar','Kalra','Kashyap','Kaul','Khatri','Lal','Luthra','Madan','Mathur','Narang','Rastogi',
'Sabharwal','Sahni','Talwar','Vohra','Wadhwa','Walia','Dhillon','Randhawa','Brar','Sekhon','Kalsi',
'Bains','Aulakh','Razdan','Tikoo','Ambekar','Abhyankar','Bapat','Barve','Bendre','Bhagwat','Bhave',
'Chitnis','Dandekar','Deo','Godbole','Joglekar','Karnik','Kelkar','Kshirsagar','Limaye','Mane','Marathe',
'Mhatre','Mohite','Nagarkar','Paranjpe','Patankar','Phatak','Ranade','Rane','Rege','Samant','Sathe',
'Sawant','Shinde','Vaidya','Vartak','Amin','Chokshi','Dave','Panchal','Shroff','Vora','Zaveri',
'Chandran','Iyengar','Kannan','Mani','Murthy','Nambiar','Panicker','Ranganathan','Rangarajan','Reddy',
'Seshadri','Sundaram','Swaminathan','Varghese','Vasudevan','Chettiar','Kurup','Nayar','Basu','Chatterjee',
'Guha','Lahiri','Majumdar','Sanyal','Sengupta','Talukdar','Mohanty','Patnaik','Bora','Baruah',
'Kurian','Chacko','Kuruvilla','Cherian','Ninan','Oommen','Thakkar','Solanki','Rathod','Vaghela','Makwana',
'Sanghavi','Kapadia','Gajjar','Barot','Dalal','Jhaveri','Nanavati','Kothari','Lakhani','Majithia',
'Sutaria','Vasavada','Bhavsar','Kansara',
'Eapen','Itty','Kallarackal','Mammen','Pothen','Punnoose','Tharakan','Vadakkan']
},
pakistan:{
first:['Faizan','Bilal','Owais','Hamayun','Talha','Kamran','Junaid','Waqas','Imad','Rizwan','Asad','Nayyar',
'Sajid','Riyaz','Gulzar','Gulfam','Chand','Vaqar','Irtaza','Taimur','Rafay','Altaf','Arsalan','Fahad',
'Zohaib','Shayan','Nabeel','Umair','Zafrullah','Sarmad','Qasim','Tabish','Wajahat','Zain','Ehtisham','Jibran',
'Kashan','Moiz','Raheel','Salar','Parvez','Gohar','Yaseen','Zarrar','Faraz','Shahzad','Anwar','Tanvir',
'Javed','Ejaz','Fawad','Danish','Sohail','Zafar','Akif','Aqib','Atif','Hammad','Huzaifa','Ibtisam',
'Jahanzeb','Mubashir','Nadir','Omer','Shahroz','Shahmeer','Tauqeer','Umer','Zohair','Fawwad','Ammar','Rohail',
'Aizaz','Akhtar','Amjad','Asfand','Asghar','Ashfaq','Aslam','Azam','Basim','Dawar','Ehsan','Faheem',
'Fahim','Farhan','Farrukh','Fazal','Haider','Haris','Hashim','Hassaan','Humayun','Ijaz','Imtiaz',
'Irshad','Ismat','Jamshed','Jawad','Kaleem','Khurram','Masood','Mehran','Murtaza','Mushtaq','Naveed',
'Nazir','Nauman','Obaid','Qaiser','Rameez','Rehan','Sabir','Sajjad','Saqib','Sarfraz','Shahbaz',
'Shakir','Shamsher','Sharjeel','Shehzad','Sikander','Sufyan','Tanzeel','Tasawar','Toqeer','Yawar',
'Zulqarnain','Zubair','Abrar','Ahmer','Akmal','Anees','Asim','Awais','Akhlaq','Bakhtiar','Danyal',
'Ehtesham','Faisal','Fakhar','Farooq','Furqan','Ghazanfar','Hamad','Haseeb','Hilal','Hussam','Iqrar',
'Israr','Jahangir','Kamil','Kumail','Mahad','Mairaj','Mazhar','Mubeen','Mudassar','Muneeb','Musaddiq',
'Qadeer','Rafiq','Saeem','Saim','Shahrukh','Shan','Sheharyar','Sohaib','Taimoor','Talat','Usama',
'Zaid','Zakir','Aftab','Arham','Burhan','Faiq','Hunain','Jalal','Rohan','Uzair','Aarish','Ahtisham',
'Ammad','Areeb','Arhum','Azlan','Durraiz','Emaad','Faique','Fasih','Haaris','Humayl','Ibad','Labeeb',
'Maaz','Mahir','Mustansar','Muzammil','Naufil','Orhan','Rayaan','Saarim','Sahir','Shahzaib','Shazil',
'Talal','Turab','Umaid','Waiz','Zaim','Zayan','Zohran','Zunair'],
last:['Qureshi','Sabzwari','Toor','Kiyani','Abbasi','Khokhar','Hashmi','Rana','Durrani','Bhatti','Ranjha',
'Jatoi','Lodhi','Awan','Niazi','Kazmi','Tarar','Baig','Gondal','Warraich','Bajwa','Swati','Jadoon','Tareen',
'Khattak','Marwat','Bangash','Leghari','Mazari','Soomro','Memon','Paracha','Sethi','Lone','Mughal','Janjua',
'Satti','Virk','Tiwana','Malik','Ansari','Farooqui','Shirazi','Kasuri','Lakhani','Effendi','Sadiq','Riaz',
'Arain','Rafiq','Saleem','Abro','Bhutta','Chandio','Dahar','Gilgiti','Hayat','Jamali','Kalhoro','Lashari',
'Magsi','Noon','Qaimkhani','Rind','Shaikh','Talpur','Unar','Wattoo','Buzdar','Dasti','Gujjar','Hotiana',
'Kharal','Langah','Mahar','Nutkani','Pirzada','Sial','Chughtai','Dogar','Ghauri','Minhas','Nagra','Qazi',
'Sahi','Uppal','Warsi','Bhinder','Gorsi','Kahlon','Kamboh','Sipra','Tung',
'Chattha','Ghuman','Goraya','Hanjra','Khichi','Mangat','Tatla','Thaheem','Thind','Vains','Malhi',
'Sandhu','Kathia','Dhothar','Sahotra','Bosal','Jappa','Kalyar','Lali','Langrial','Mekan','Rajput',
'Dhillon','Sukhera','Wahla','Daha','Joiya','Kanju','Khakwani','Sargana','Hiraj','Bharwana','Dhudhi',
'Orakzai','Kundi','Kakakhel','Mashwani','Utmankhel','Bettani','Barki','Turi','Khoso','Panhwar','Arbab',
'Bhurgri','Detho','Halepoto','Jokhio','Kandhro','Mangi','Nizamani','Palijo','Rajper','Rahoojo','Sangi',
'Solangi','Thebo','Wassan','Mirani','Marri','Mengal','Zehri','Lehri','Domki','Jamaldini','Notezai',
'Shahwani','Sumalani','Rizvi','Zaidi','Jafri','Abidi','Bilgrami','Kidwai','Hyder','Jaffery','Dehlvi',
'Dar','Wani','Changezi','Saigol','Chinoy','Ispahani','Valika','Dadabhoy','Hamdani',
'Alvi','Lakho','Naqvi','Jutt','Mian','Qamar','Bandial','Bosan','Daultana','Gardezi','Jaskani','Jasra',
'Khosa','Khuhro','Mahesar','Pitafi','Qizilbash','Shahani','Shar','Tahirkheli','Chandia','Dhakku',
'Ganjera','Jhakar','Kalro','Kasana','Khar','Maken','Mayo','Pasha']
},
srilanka:{
first:['Kasun','Dinesh','Charitha','Lasantha','Nuwan','Thenuka','Pasindu','Sahan','Isuru','Chathura',
'Dhanushka','Ashan','Lakshan','Nimesh','Sumudu','Buddhika','Chamara','Eranga','Gayan','Hasitha','Indika',
'Janaka','Kalana','Nadeesha','Oshada','Ravindu','Sachith','Tharaka','Udara','Viraj','Yasas','Anuradha',
'Bimal','Chanaka','Dulaj','Gihan','Harsha','Jeewan','Kavinda','Madushan','Nalin','Pubudu','Rasika',
'Tharindu','Upul','Vishwa','Ashen','Dasun','Hiran','Kalindu','Milinda','Nipun','Pramod','Ruwan','Sanjaya',
'Thilina','Yohan','Asanka','Dilan','Heshan',
'Kumaran','Senthuran','Nirmalan','Thayalan','Pathmanathan','Vimalraj','Ragavan','Anushan','Mathusan',
'Thanushan','Kajan','Sajeevan','Prashanth','Russel','Rodney','Clive','Noel','Basil','Malcolm','Dion',
'Desmond','Lionel','Gerard','Errol','Hilton','Trevor','Graham','Akila','Amila','Avishka','Chandana',
'Damith','Kamindu','Malinda','Minod','Nishan','Oshan','Ramesh','Roshan','Sadeera','Sandun','Sudeepa',
'Tissa','Vimukthi','Chamath','Gamini','Kanishka','Lakshitha','Nuwanidu','Pulina','Sandaru','Tharusha',
'Vihanga','Yasiru','Dushmantha','Sameera','Uditha','Dharshan','Gajan','Jathushan','Kirushan','Mayooran',
'Niroshan','Pirashanth','Rajeevan','Sathees','Sivakumar','Thushanthan','Yathusan','Brian','Geoffrey',
'Lorenz','Mervyn','Percival','Reginald','Vernon','Hubert','Christopher',
'Chaminda','Duminda','Gayantha','Hashan','Kalpa','Madura','Manoj','Nalaka','Nilan','Roshen','Saman',
'Sujeewa','Vidura','Chinthaka','Dulip','Harshana','Jagath','Nadun','Sampath','Thusitha','Viduranga',
'Chathuranga','Dinuka','Gimhan','Kavishka','Malith','Navod','Pasan','Randika','Sahas','Sithum',
'Tharuka','Vinura','Yeshan','Aravinthan','Balamurali','Gowtham','Kanthan','Manoharan','Nithushan',
'Prasanthan','Ragulan','Sanjeevan','Thanojan','Tharshan','Uthayan','Vasanthan','Vithushan','Kirubakaran',
'Sujeevan','Mathavan','Ranjan','Suthan','Kishanth','Pirathap','Jeyanthan','Kugan','Anton','Carl',
'Cecil','Conrad','Darrell','Derrick','Douglas','Edwin','Frederick','Gordon','Harold','Ivor','Kenneth',
'Lloyd','Maurice','Neville','Oswald','Rex','Roland','Stanley','Terrence','Wilfred'],
last:['Perera','Jayasekara','Wickramasinghe','Bandarage','Rathnayake','Gunawardena','Dissanayake','Herath',
'Kumara','Liyanage','Senanayake','Abeysinghe','Wijesinghe','Karunaratne','Amarasinghe','Bandaranayake',
'Chandrasiri','Dahanayake','Ekanayake','Gamage','Hettiarachchi','Ilangakoon','Jayawardena','Kodituwakku',
'Lokuge','Medagedara','Nanayakkara','Obeyesekere','Peiris','Rajapakse','Samarasinghe','Tennakoon','Udawatte',
'Vithanage','Warnakulasuriya','Yapa','Alwis','Basnayake','Cooray','Dias','Edirisinghe','Gunasekara',
'Hapuarachchi','Jayasuriya','Kariyawasam','Lakmal','Munasinghe','Nissanka','Pathiraja','Ranasinghe',
'Samaraweera','Thilakaratne','Weerasinghe','Wijeratne','Abeywardena','Bopage','Dharmasena','Gunatunga',
'Jayakody','Karunanayake','Medawatte','Munidasa','Nawaratne','Pinnaduwage','Rodrigo','Sooriyaarachchi','Tissera',
'Wanigasekara','Yatawara','Amunugama','Disanayaka','Kulathunga','Premasiri','Somaratne','Weerakoon',
'Ratnayake','Galappaththi','Hewage','Kandanage','Mapatuna','Rajakaruna',
'Abeyratne','Adikari','Aluthge','Amaratunga','Ariyaratne','Athukorala','Attanayake','Balasooriya','Boteju',
'Dharmadasa','Dharmaratne','Dodangoda','Ediriweera','Gajanayake','Galagedara','Gallage','Gamlath',
'Gunaratne','Gunasena','Hemachandra','Hettige','Jayalath','Jayamanne','Jayaratne','Jayasinghe',
'Jayatilleke','Jayaweera','Kahandawala','Katugampola','Kekulawala','Kularatne','Kumarasiri','Lokubandara',
'Manamperi','Marasinghe','Palliyaguru','Pitigala','Premaratne','Ranaweera','Ratnasiri','Ratwatte',
'Samarakoon','Senaratne','Somasiri','Subasinghe','Suraweera','Thalagala','Thenuwara','Ukwatte','Walgampaya',
'Wasala','Weeraratne','Weerasekera','Wijayasiri','Wijemanne','Wijesekara','Wijewardene','Yahampath',
'Alahakoon','Gunawansa','Jayakantha','Kodagoda','Mudalige','Rambukwella','Rathnapala','Abeykoon',
'Dematagoda','Hennayake','Kapuwatte','Arulampalam','Navaratnam','Rajasingham','Selvarajah','Thambiah',
'Thurairajah','Yogarajah','Sinnathamby','Sabaratnam','Ludowyke','Jansz','Kelaart','Spittel','Gratiaen',
'Schokman','Anthonisz','de Kretser',
'Kanagaratnam','Ponnambalam','Sivalingam','Kandiah','Nadarajah','Shanmugam','Thevarajah','Visvanathan',
'Ratnasingham','Bartholomeusz','Ebert','Koch','Ohlmus','Poulier','Toussaint','Vanderwall','Wambeek',
'Foenander','Loos',
'Abeygunawardena','Amarakoon','Bulathsinhala','Ellepola','Hulangamuwa','Jayasundara','Kalubowila',
'Meegama','Nawarathna','Panditharatne','Seneviratne','Weerakkody','Yapabandara','Balasingham',
'Jeyaratnam','Mahendran','Paramanathan','Rasiah','Selvanayagam','Somasundaram','Velupillai','Yoganathan',
'Puvanendran','Chelliah','Thambirajah','Altendorff','Beling','Jonklaas','Keegel','Leembruggen',
'Meerwald','Raffel','Siebel','Woutersz','Zybrandts']
},
bangladesh:{
first:['Nayeem','Rakib','Tariq','Jahid','Mahfuz','Anwar','Arif','Rafiq','Imran','Tanvir','Sohel','Rubel',
'Shamim','Nazmul','Farhan','Mizan','Nabil','Labib','Fardin','Rifat','Shuvo','Rony','Emon','Tushar','Mithun',
'Sumon','Polash','Shimul','Jewel','Robin','Tuhin','Faisal','Fahim','Nafis','Nasif','Wasif','Zubair','Ehsan',
'Omi','Udoy','Yamin','Zawad','Kawsar','Kaiser','Liakat','Ovi','Ishmam','Parvez','Biplob','Babul','Monir',
'Kamal','Jamil','Helal','Dulal','Pavel','Rasel','Chinmoy','Ekram','Bashar','Delwar','Enamul','Firoz',
'Hridoy','Jubair',
'Pritom','Sajal','Animesh','Arup','Dipankar','Partha','Sudip',
'Sanjib','Tapash','Uttam','Shuvro','Dipto','Sumit','Pallab','Ratan','Joy','Hiron','Prosenjit','Aung',
'Kyaw','Mong','Pulak','Kiron','Shanti','Prodip','Rabin','Supriyo','Jyotirmoy','Lakhan','Albert','Ronald',
'Peter','Anthony','Francis','Patrick','Jerome','Gilbert','Bernard','Dominic','Lawrence','Michael','Abir',
'Asif','Badhon','Habib','Masud','Mehedi','Mostafa','Naim','Nurul','Rakibul','Rashed','Rezaul','Sabbir',
'Saiful','Shafiul','Shahadat','Shakil','Shoriful','Sohag','Taskin','Towhid','Yasin','Zakir','Anup',
'Bikash','Biswajit','Debashis','Dipak','Gautam','Niloy','Rajib','Sanjoy','Shyamal','Tapan','Utpal',
'Ashim','Bodhi','Jyoti','Bijoy','Dipayan','Mrinal','Prashanta','Sudarshan','Hla','Maung','Thowai',
'Augustine','Benedict','Edward','Jacob','Joseph','Simon','Stephen','Thomas','Ariful','Azizul','Iftekhar',
'Kamrul','Khaled','Mahmudul','Mohsin','Nayan','Rafsan','Rezwan','Saddam','Shahin','Gopal','Kanai',
'Nirmal','Pintu','Sujan','Bappi',
'Ashiq','Fahad','Jisan','Rumman','Tasin','Zisan','Apu','Fuad','Imon','Jony','Raihan','Rakin',
'Shohan','Tanim','Tonmoy','Rafi','Sajid','Kaushik','Sukanta','Tarun','Christopher','Daniel','Felix',
'Mahbub','Paul'],
last:['Bepari','Dewan','Mridha','Mollik','Chowdhury','Uddin','Sarkar','Kabir','Alam','Pal','Bhuiyan','Molla',
'Sikder','Karim','Khandaker','Majumder','Howlader','Akanda','Pramanik','Biswas','Munshi','Patwary','Miah',
'Hawlader','Shikdar','Mazumder','Khondoker','Matbor','Siddique','Kibria','Akon','Kazi','Prodhan','Mondol',
'Shahriar','Shaon','Chisty','Dhali','Faruque','Jamader','Khalifa','Laskar','Mirdha','Nandy','Osmany',
'Pathan','Sardar','Tarafder','Ukil','Bhuiya','Chakladar','Daroga','Hazra','Joarder','Kundu','Lodi','Mazhar',
'Paik','Rahat','Tapadar','Dey','Saha','Roy','Ghosh','Bose','Datta','Barua','Chakma','Marma','Tripura',
'Rozario','Gomes','Costa','Halder','Mitra','Nath','Shil','Bhowmik','Jomadder','Sarder','Karmakar','Debnath',
'Shaha','Sinha','Purkayastha',
'Fakir','Mahbub','Bari','Faraji','Gharami','Lohani','Quraishi','Bokhtiar','Morshed','Murad','Hasnat',
'Alamgir','Arefin','Azad','Ferdous','Hashem','Mamun','Sadeq','Shafi','Anam','Ahsan','Jahangir','Akhand',
'Matubbar','Banik','Basak','Bhadra','Chanda','Deb','Dhar','Golder','Guha','Kar','Lahiri','Malakar',
'Mandal','Podder','Rakshit','Sutradhar','Bairagi','Baidya','Ghosal','Paul','Shome','Tanchangya','Bawm',
'Sangma','Hajong','Tudu','Hasda','Mardi','Kisku','Hembrom','Corraya','Gonsalves','Palma','Rebeiro',
'Baroi','Cruze',
'Babu','Bhuyan','Dafadar','Gain','Jamadar','Kabiraj','Kotwal','Lashkari','Majhi','Matin','Mojumder',
'Mustafi','Nayeb','Pasha','Peada','Rahi','Rumi','Saudagar','Shardar','Uzir','Zamadar','Akhanji',
'Hira','Daria','Akondo','Paikar','Dakua','Shikari','Tikadar','Bakaul','Lahori','Acharya','Adhikary',
'Bhattacharjee','Mohanta','Ray','Sen','Sengupta','Ghatak','Mallick','Nag','Sanyal','Som','Sur',
'Dasgupta','Mukherjee','Murmu','Soren','Marandi','Khiyang','Mro','Lushai','Rakhaine','D\'Costa',
'Gomez','Rodrigues','D\'Rozario']
},
afghan:{
first:['Farhad','Jawed','Nawid','Rahim','Karim','Zabi','Hasib','Najib','Farid','Haroon','Shafiq','Wahid',
'Azim','Qais','Bashir','Idrees','Jamal','Shahzad','Bilal','Zubair','Wais','Ajmal','Anees','Omid','Feroz',
'Jalal','Kamal','Naqib','Zalmai','Malang','Nasir','Qasim','Elham','Ehsan','Javid','Masood','Nazir','Obaid',
'Parwiz','Sultan','Tamim','Wahdat','Yama','Zia','Arash','Behzad','Emal','Fahim','Gul','Jawad','Nabil',
'Zaker','Ihsan','Ikram','Izhar','Fazal','Hamed','Rohid','Samir','Shams','Siddiq','Tariq','Waheed','Yasin',
'Zaher',
'Aimal','Akmal','Arif','Arman','Arsalan','Asef','Atal','Atiq','Babrak','Baktash','Baryal','Basir',
'Bahram','Bahroz','Bezhan','Fawad','Faiz','Farzad','Farhan','Faridun','Fazil','Firuz','Gulab',
'Hashmat','Hedayat','Hekmat','Homayoun','Ibrar','Ismat','Jahan','Kabir','Kaihan','Khalil','Khushal',
'Lal','Marwan','Mehran','Milad','Murad','Nadir','Nangialai','Naseer','Nezam','Niaz','Nijat','Noman',
'Omar','Pamir','Parvez','Rafi','Ramin','Raziq','Roshan','Sabir','Sahil','Sardar','Shaheen','Shakib',
'Sharif','Shekib','Sherzad','Sohrab','Suhail','Tahir','Timur','Tooryalai','Ubaid','Walid','Waseem',
'Yasir','Zahir','Zaid','Zakir','Zamir','Zarif','Zeeshan','Ziar','Abasin','Amin','Anwar','Arian',
'Arshad','Aslam','Atif','Azad','Azmat','Dilawar','Farooq','Ferdows','Haris','Hikmat','Ijaz','Ilham',
'Inam','Jalil','Jamil','Junaid','Khaled','Mohib','Munir','Mushtaq','Nadim','Nasim','Nazar','Nisar',
'Qudrat','Riaz','Rizwan','Sadeq','Shahpoor','Wazir','Zaki','Zarghun','Abed','Aryan','Baheer','Dost',
'Elyar','Fardin','Hamayun','Jawid','Kawsar','Laiq','Massoud','Naweed','Nawab','Omaid','Paiman',
'Rustam','Samim','Amanat','Barakat','Dastagir','Farshid','Ghairat','Khayal','Mamoor','Mehrab','Paigham',
'Rameen','Sangar','Sharafat','Spingul','Tamkin','Toryal','Yarmal','Zalan','Zmarai'],
last:['Popal','Safi','Wardak','Noori','Sahak','Mangal','Ahmadzai','Taniwal','Hotak','Kakar','Amiri','Sultani',
'Barakzai','Shinwari','Alikozai','Popalzai','Achakzai','Mohmand','Khogyani','Jalali','Nuristani','Paktiawal',
'Logari','Ghazniwal','Tokhi','Andar','Wazir','Momand','Sherzad','Jalalzai','Ghilzai','Durrani','Niazi',
'Hotaki','Ludin','Arsala','Zirak','Kharoti','Zadran','Sabari','Akbari','Baheer','Danishyar','Faizi',
'Haidari','Jabarkhel','Kamawal','Laghmani','Nasiri','Omari','Panjshiri','Saberi','Taheri','Wardaki','Zamani',
'Baryalai','Daudzai','Ghafari','Kohistani','Mujaddidi','Nazari','Parwani','Shirzad','Tanai','Waziri','Zahid',
'Faqiri','Ghaznawi','Helmandi','Kandahari','Kabuli','Mohseni','Nangarhari','Oruzgani','Paktiani','Rezai',
'Dawlatzai','Barikzai','Ghorbandi','Shirzai','Tarzi','Yaftali','Zakhilwal','Mangalzai','Sultanzai','Khpalwak',
'Alizai','Amirzai','Babakarkhel','Babozai','Chakmani','Dawari','Jaji','Karokhel','Kharokhel','Mandozai',
'Panizai','Shilmani','Zakhel','Badakhshi','Baghlani','Farahi','Faryabi','Ghori','Herawi','Jowzjani',
'Khosti','Kunari','Kunduzi','Nimrozi','Samangani','Takhari','Zabuli','Badghisi','Bamiyani','Andarabi',
'Bagrami','Charikari','Istalifi','Amini','Azimi','Bakhtari','Jafari','Mirzaei','Naseri','Qasemi',
'Sharifi','Zarifi','Asadi','Bakhshi','Farahmand','Hashimi','Jamshidi','Kazimi','Mansoori','Mirzad',
'Naderi','Nawabi','Parsa','Sadiqi','Shafaq','Shahrani','Taimani','Wafa','Ziaei','Atayee','Bakhtiari',
'Darwazi','Ghiasi','Hamdard','Kamgar','Malikzada','Nikzad','Sadozai','Saljuqi','Sarwari','Yarzada',
'Zaland','Zwak','Arghandiwal','Andiwal','Ghayur','Hamkar','Kandiwal','Khaksar','Maiwandi','Nadiri',
'Pashtunyar','Sangari','Sorosh','Tanha','Zarghun',
'Alokozay','Arsalai','Atmar','Babrakzai','Bahir','Dadfar','Faizzad','Ghaznavi','Jawhari','Kamawi',
'Kohdamani','Lalzad','Mangalzay','Mehrzad','Nazarzai','Noorzai','Pashtoon','Rostami','Safar','Sangin',
'Sherzai','Tokhay','Wardag','Alkozai','Barech','Dawlatyar','Emaq','Firozkohi','Ghorzang','Hazarbuz',
'Jaghori','Kakarzai','Lodin','Marjan','Nasrat','Paiwand','Qarizada','Sahel','Uruzgani','Wahdatyar',
'Zahirzai','Arghandabi','Baburi','Chamkani','Faizyar','Gardezai','Jajai','Khogiani','Lewal','Malakzai',
'Pasoon']
},
aus_nz:{
first:['Brodie','Kobi','Mitch','Jarrod','Hayden','Conor','Blake','Tane','Rhys','Lachie','Darcy','Wiremu',
'Travis','Beau','Nathan','Cameron','Hemi','Jed','Toby','Riley','Bailey','Cooper','Fletcher','Harley',
'Jackson','Kane','Liam','Mason','Noah','Oscar','Paddy','Quade','Reece','Sam','Tyson','Zac','Angus','Bodhi',
'Connor','Dylan','Ethan','Flynn','Hunter','Izaak','Jai','Kobe','Lincoln','Matiu','Nikau','Rawiri','Tama',
'Hamish','Jarrah','Kahu','Manaia','Taine','Tipene','Ari','Benji','Callan','Dane','Fraser','Gus','Hudson',
'Kieran','Lockie','Mackenzie',
'Ihaia','Hone','Pita','Mikaere','Hamiora','Rewi','Whetu','Kauri','Sione','Tevita','Viliami','Siaosi',
'Semisi','Malakai','Iosefa','Tavita','Falaniko','Lotu','Isileli','Feleti','Nick','Con','Steve','Peter',
'Andreas','Dimitri','Christos','Luca','Daniel','Michael','Anthony','Joe','Frank','Tony','Angelo','Paul',
'Kevin','Minh','Duc','Hoang','Wei','Jun','Eric','Tuan','Elias','Charbel','Fadi','Rami','Ziad','Aiden',
'Archer','Billy','Brayden','Bryce','Caleb','Charlie','Clancy','Damien','Declan','Elliot','Finn',
'Harrison','Isaac','Jake','Jesse','Jordan','Kai','Luke','Max','Nate','Ollie','Ryder','Sean','Seb',
'Shane','Tyler','Xavier','Zane','Lachlan','Will','Tom','Matt','Anaru','Eruera','Hamuera','Hirini',
'Hohepa','Paora','Petera','Raniera','Rua','Heta','Hoani','Ngahiwi','Pou','Waata','Tui','Manu','Sefo',
'Siosaia','Taniela','Tomasi','Uili','Vaea','Fetu','Lolo','Giorgos','Stavros','Marco','Matteo',
'Salvatore','Vince','Nikos','Vinh','Bao','Khoa','Andy','Jimmy','Henry','Danny','Elie','Jad','Karim',
'Nabil','Samir','Joseph','Antoine',
'Ashton','Blair','Bradley','Cody','Heath','Kurt','Lance','Ricky','Scott','Troy','Wade','Haare',
'Hemana','Matiaha','Tawhiri','Waka','Whiti','Rongo','Manaaki','Bassam','Georges','Marwan','Nassim',
'Wassim','Ghassan','Bilal','Anh','Hieu','Hung','Long','Nam','Phong','Quang','Thanh','Trung','Viet',
'Alan','Brian','Calvin','Desmond','Felix','Hao','Ken','Ming','Raymond','Simon','Victor','Yi','Aisea',
'Sitani','Soane','Toni','Uasi','Alapati','Ioane','Lealofi','Mikaele','Ropati','Toa','Pele',
'Alexandros','Angelos','Costas','Dimitrios','Harry','Jim','Kosta','Manny','Spiro','Yianni','Adriano',
'Carlo','Dino','Enzo','Gino','Massimo','Rocco','Silvio','Vito'],
last:['Pemberton','Buckley','Strachan','Whitlock','Tamihana','Ngata','Pickering','Dunstan','Hargreaves',
'Mowbray','Ferris','Kingsley','Rangi','Blackwood','Parata','Colquhoun','Treloar','Fenwick','Halliday','Moana',
'Ashby','Bannister','Delaney','Eastwood','Fairbanks','Hawthorne','Kennedy','Lister','McKenzie','Ormsby',
'Pardoe','Quilty','Rowntree','Sandilands','Tremayne','Vickers','Wainwright','Yeoman','Aperahama','Hohaia',
'Karaka','Mahuika','Ngarimu','Paewai','Rewiti','Tawhai','Tuhiwai','Waaka','Wihongi','Henare','Kereama',
'Maihi','Nikora','Poutama','Ruatapu','Tamati','Walker','Anderton','Burgess','Coulson','Drysdale','Elsworth',
'Goodwin','Hollingworth','Inglis','Joyner','Kilmister','Langford','Mullins','Northey','Oakley','Pockley',
'Radcliffe','Stockdale','Thornbury','Underwood','Venables','Whiteley','Ashcroft','Bramwell',
'Beasley','Birch','Brownlow','Caldwell','Chilcott','Cockburn','Coyle','Cracknell','Crowther','Dalgleish',
'Dawes','Dowling','Duffield','Edgeworth','Falconer','Fitzsimmons','Frawley','Garrard','Gaunt','Goldsmith',
'Gorringe','Harcourt','Hartigan','Hopwood','Kingston','Kinnear','Maher','Malone','Sayers','Spratt',
'Tuckey','Ainslie','Bassett','Bullock','Callaghan','Carrick','Chittick','Cosgrove','Crisp','Dunlop',
'Eade','Ewart','Grieve','Harrower','Hartnett','Heenan','Hocking','Kenny','Kerrigan','Lambert','Loughnan',
'Lucas','Luttrell','Makepeace','McAuliffe','McCormack','McInerney','Meaney','Morrissey','Newbold','Nott',
'O\'Dwyer','Pettit','Prentice','Reardon','Rowley','Sexton','Shadbolt','Sumner','Tasker','Tilley',
'Tolhurst','Treacy','Trickett','Varcoe','Wakefield','Wigley','Wilshire','Woodcock','Hapeta','Hata',
'Herewini','Hiroti','Hura','Iwikau','Kaiha','Karena','Katene','Kawana','Kingi','Kopua','Mako','Manihera',
'Matene','Mitai','Morehu','Ngapo','Ngatai','Ngawati','Paki','Potae','Rakena','Rata','Rihari','Ruka',
'Tahana','Taiaroa','Takerei','Tamatea','Tautahi','Toki','Tomoana','Tumai','Wineera','Witehira','Whaanga',
'Fifita','Fonoti','Latu','Leota','Mapusua','Matagi','Moala','Pulu','Taufa','Vaifale','Aumua','Lemalu',
'Tuipulotu','Andreou','Georgiou','Kyriakou','de Luca','Ferraro','Lombardo','Rinaldi','Romano','Santoro',
'Vitale','Nguyen','Tran','Pham','Wong','Nassar',
'Afamasaga','Faleolo','Fuimaono','Havili','Mafi','Naufahu','Taione','Fonua','Papadopoulos','Demetriou',
'Christodoulou','Marino','Esposito','Russo','Colombo','Greco','Bianchi','Le','Lam','Chan','Huynh','Phan',
'Dang','Bui','Truong','Cheng','Lin','Haddad','Khoury','Najjar','Hanna','Rahme','Saad','Yassine',
'Abboud','Azzi','Daher','Fakhoury','Karam','Salameh','Tannous','Do','Ho','Ngo','Vo','Vu','Duong',
'Ly','Chow','Leung','Li','Ng','Tan','Yip','Zhou','Kwok','Hufanga','Kata','Lolohea','Mahe','Vake',
'Kioa','Leiataua','Masoe','Seiuli','Sapolu','Toleafoa','Alexopoulos','Constantinou','Dimopoulos',
'Karras','Nikolaidis','Panagiotou','Stavrou','Vlahos','Bruno','Caruso','Conti','De Santis','Fontana',
'Galli','Mancuso','Ricci']
},
caribbean:{
first:['Delroy','Andre','Kirk','Jermaine','Nikolai','Romario','Marlon','Tevin','Keon','Dwayne','Akeem',
'Shamar','Jaden','Kavem','Odean','Leroy','Ackeem','Brandon','Carlton','Dalton','Everton','Fitzroy',
'Garfield','Horace','Ishmael','Junior','Kemar','Lennox','Marcus','Nathaniel','Orlando','Patrick','Quinton',
'Rawle','Sheldon','Tremaine','Vaughn','Winston','Xavier','Yannick','Zion','Alvin','Bertrand','Cleon',
'Desmond','Elroy','Floyd','Glenroy','Hayden','Jomel','Kyle','Lancelot','Mervyn','Neville','Omari','Percival',
'Rondell','Terrence','Uriah','Vernon','Wendell','Yohance','Anil','Ravi','Vishal','Navin','Rayad','Shiraz',
'Rajindra','Vikash','Dinesh','Rakesh','Mahendra','Kamal','Nazim','Rohan','Devin','Adrian','Barrington',
'Cecil','Clyde','Colin','Curtis','Devon','Donovan','Earl','Elvis','Errol','Fabian','Gavin','Hilton',
'Jason','Javon','Jerome','Kadeem','Keron','Kevon','Kimani','Lyndon','Marvin','Nehemiah','Oneil','Otis',
'Ricardo','Royston','Shannon','Tarique','Tyrone','Wavell','Denroy','Amit','Ashwin','Gajanand',
'Harrinarine','Khemraj','Navindra','Rabindra','Ramesh','Suresh','Vishnu','Deoraj','Sachin','Kevin',
'Ramnaresh','Sewnarine','Vijay',
'Akil','Andrel','Christon','Derron','Dexter','Dwight','Elton','Everald','Gidron','Jahmar','Jeremiah',
'Keegan','Kemol','Kenroy','Kevlon','Kirstan','Leon','Miles','Nkrumah','Orlanzo','Raymon','Renaldo',
'Rivaldo','Romel','Ronsford','Rashad','Sherwin','Tion','Tyrell','Vasbert','Wesley','Carlos','Damion',
'Delano','Dorian','Garvin','Jamar','Kerwin','Marcellus','Nigel','Ottis','Shane','Steffon','Aneil',
'Anand','Avinash','Darshan','Indar','Kamesh','Lalchan','Madan','Mukesh','Nandlal','Parmanand',
'Premnath','Rajendra','Ramdeo','Ravindra','Rishi','Sanjay','Satish','Sudesh','Surendra','Tilak',
'Trilochan','Umesh','Veerendra','Vinod','Chaitram','Dharamraj','Jagdeo','Amrit','Bhola','Deepak',
'Seenath','Hardat','Khemchand','Lochan'],
last:['Baptiste','Charles','St. Hill','Cumberbatch','Eastmond','Mottley','Greaves','Ramkissoon','Persaud',
'Fraser','Chandler','Lewis-Pryce','Toussaint','Belgrave','Maynard','Alleyne','Boyce','Clarke','Daniel',
'Edghill','Forde','Griffith','Hoyte','Inniss','Knight','Lashley','Murrell','Nurse','Osborne','Payne',
'Quintyne','Skeete','Thornhill','Usher','Vaughan','Yearwood','Bascombe','Codrington','Durant','Estwick',
'Farley','Gittens','Harewood','Ifill','Jemmott','Kirton','Lovell','Niles','Odle','Phillips','Rouse','Sealy',
'Tull','Wiltshire','Blackman','Cadogan','Dottin','Gooding','Jardine','Kellman','Moseley','Prescod','Rock',
'Scantlebury','Trotman','Waithe','Bacchus','Baksh','Jaggernauth','Mohabir','Rambarran','Seepersad','Sookdeo',
'Dookhan','Beckles','Bovell','Corbin','Cumberland','Dacosta','Elcock','Eversley','Grannum','Hackett','Ince',
'Jules','Kirnon','Licorish','Nedd','Pilgrim','Trim','Vanterpool','Wickham','Babb','Clement','Ollivierre',
'Redhead','Mapp','Grandison',
'Agard','Atherley','Bayley','Bellamy','Bynoe','Catlyn','Deane','Edey','Gibbons','Straker','Thorne',
'Workman','Bourne','Boxill','Brome','Callender','Carrington','Crichlow','Downes','Gollop','Hutson',
'Layne','Leacock','Marville','Massiah','Medford','Norville','Parris','Pinder','Rudder','Spooner','Taitt',
'Toppin','Walrond','Whittaker','Barnett','Beckford','Brissett','Chambers','Dacres','Ennis','Facey',
'Grizzle','Hylton','McFarlane','Mullings','Nugent','Spence','Stennett','Vassell','Wint','Burrell',
'Ebanks','Goldbourne','Hibbert','Mattis','Pottinger','Thwaites','Whyte','Wynter','Bogle','Jarrett','Mais',
'Nembhard','Rattray','Samms','Tulloch','Whitter','Alexis','Arneaud','Assee','Ballantyne','Bartholomew',
'Cudjoe','Dardaine','Granger','Guerra','Hosten','Lalla','Mendez','Quashie','Romain','Sandy','Superville',
'Trestrail','Valere','Bisram','Budhoo','Doodnauth','Gajadhar','Hardeen','Jagnarine','Kissoon','Lalbachan',
'Mangru','Nauth','Ramnath','Ramoutar','Ramroop','Rooplal','Sukhdeo','Surujbally','Athill','Francis',
'Hector','Lake','Nanton','Peters','Prospere','St. Rose','Antoine','Auguste','Charlemagne','Fevrier',
'Mathurin','Narcisse','Polius','Remy','Sylvester','Theophile','Etienne','Ferdinand','Hazell','Bowman',
'Browne','Gumbs','Liburd','Nisbett','Phipps','Skerritt','Wattley',
'Ramsaran','Rampersad','Beharry','Boodram','Dyal','Harripersad','Jagessar','Maraj','Moonsammy','Ramsingh',
'Sookram','Balgobin']
},
dutch:{
first:['Sjoerd','Maarten','Pim','Floris','Ruud','Wouter','Teun','Daan','Jasper','Joris','Stijn','Bram',
'Thijs','Gijs','Koen','Wessel','Arjen','Bart','Coen','Dirk','Erik','Freek','Gerben','Hidde','Ivo','Jeroen',
'Kees','Lars','Mees','Niels','Olaf','Pepijn','Quinten','Rutger','Sander','Tijmen','Ward','Yannick','Zeger',
'Anne','Berend','Casper','Diederik','Egbert','Frits','Gerrit','Hugo','Jelle','Kasper','Laurens','Menno',
'Noud','Otto','Pieter','Reinier','Sietse','Thomas','Valentijn','Bas','Hessel','Jochem','Marnix','Sybren',
'Tjeerd',
'Aart','Abel','Adriaan','Alwin','Arend','Arnoud','Auke','Barend','Bastiaan','Bauke','Bert',
'Boudewijn','Bouke','Cornelis','Daniel','Dennis','Derk','Dolf','Douwe','Durk','Eelco','Eelke','Emiel',
'Evert','Fedde','Feike','Ferdinand','Folkert','Fokke','Frans','Friso','Gerard','Gerlof','Gijsbert',
'Govert','Guus','Harm','Hein','Hendrik','Herman','Huib','IJsbrand','Jaap','Jacco','Jan','Jannes',
'Jarno','Job','Joep','Joost','Jordi','Jorrit','Jurre','Jurriaan','Karel','Klaas','Lennart','Leon',
'Lieuwe','Lodewijk','Luuk','Marijn','Mark','Martijn','Mathijs','Maurits','Meindert','Melle','Michiel',
'Mink','Nick','Niek','Nico','Okke','Olivier','Onno','Oscar','Paul','Piet','Pieterjan','Reinout',
'Remco','Rens','Rick','Rik','Rinse','Rob','Robbert','Rogier','Roel','Roeland','Rory','Ruben',
'Rudolf','Sebastiaan','Siebe','Siem','Sjaak','Sjors','Steven','Taco','Tako','Thom','Tim','Tjalling',
'Tom','Toon','Twan','Victor','Vincent','Wim','Wybren','Ysbrand','Abe','Ad','Alexander','Arie',
'Benno','Dick','Dries','Eduard','Ewout','Gert','Gijsbrecht','Hans','Henk','Ids','Jelmer','Jesse',
'Jilles','Joeri','Kevin','Koos','Leendert','Lucas','Mart','Matthijs','Max','Mischa','Nout','Pascal',
'Pelle','Quirijn','Rafael','Reinder','Sam','Stefan','Tobias','Tygo','Wiebe','Wijnand','Wout','Xander',
'Yorick','Zeno'],
last:['van der Berg','Jansen','de Groot','Visser','Bakker','Smit','Hendriks','Kuipers','van Dijk','Brouwer',
'Dekker','van Leeuwen','Vos','Mertens','Timmermans','de Wit','Boer','Bos','Dijkstra','Hoekstra','Jacobs',
'Koster','Meijer','Mulder','Peters','Prins','Schouten','Sluiter','Verhoeven','Vermeulen','Willemsen','de Boer',
'de Bruijn','de Graaf','de Haan','de Jong','de Lange','de Vries','Hermans','Kok','Maas','Martens','Post',
'Postma','Sanders','Schipper','Vink','Wouters','van den Broek','van der Heijden','van der Linden',
'van der Meer','van Beek','van Vliet','Veenstra','Wijnands','Zwart','Blom','Bosman','Claassen','Evers',
'Geerts','Hofman','Huisman','Kramer','Kroon','Lammers','Molenaar','Nijhuis','Oosterhuis','Pauwels','Rietveld',
'Scholten','Terpstra','Ubbink','Valk','Wolters','Zijlstra','Groenewegen','Hoogland','Kingma','Leenders',
'Aalbers','Achterberg','Admiraal','Adriaanse','Arends','Baas','Beekman','Bergsma','Beukema','Bijl',
'Bijlsma','Boersma','Boogaard','Bouma','Bouwman','Brinkman','Brugman','Buitenhuis','Bulthuis','Damen',
'de Koning','de Leeuw','de Man','de Ridder','de Roos','de Vos','de Waal','de Wilde','de Winter','Doornbos',
'Drost','Dubbeldam','Eijkelkamp','Elzinga','Faber','Feenstra','Gerritsen','Groen','Groenendijk',
'Haverkamp','Heemskerk','Hendriksen','Hettinga','Hiemstra','Hoogendoorn','Hoving','Huizinga','Jager',
'Janssens','Kemper','Klaver','Kleijn','Knol','Koenen','Kooistra','Koopman','Laan','Langeveld','Lindeboom',
'Meester','Mol','Nieuwenhuis','Noordhoek','Oosterbaan','Ottens','Pater','Pel','Plas','Pronk','Rademaker',
'Ramaker','Reinders','Rijpma','Roelofs','Rozendaal','Ruiter','Schaap','Schreurs','Siebenga','Sikkema',
'Snijders','Spaans','Steenbergen','Strijker','Talsma','ten Brink','ter Horst','Tuinstra','van Dam',
'van der Veen','van der Wal','van Doorn','van Es','van Gelder','van Ham','van Houten','van Kampen',
'van Wijk','van Zanten','Veldhuis','Verbeek','Verhagen','Verkerk','Vonk','Vreeswijk','Wagenaar',
'Westerhof','Wiersma','Witteveen','Zandstra','Zuidema',
'Akkerman','Bierman','Boekhout','Dalstra','Eerkens','Fokkema','Gerbrands','Hazelhoff','IJzerman',
'Jongsma','Kloosterman','Leeuwenburgh','Mulderij','Nauta','Oudshoorn','Prakken','Quakkelaar','Rijkens',
'Schotanus','Tamminga','Uiterwijk','Veltman','Wiegman','Zondervan']
},
usa:{
first:['Chad','Brodie','Tanner','Dev','Nikhil','Jaylen','Cody','Raj','Hunter','Marcus','Kyle','Aaron',
'Sanjay','Colton','Dante','Ravi','Austin','Blake','Carter','Dalton','Easton','Garrett','Hayes','Jalen',
'Kendrick','Logan','Malik','Noel','Owen','Parker','Quentin','Rhett','Tucker','Wyatt','Xavier','Zach',
'Akshay','Arjun','Dhruv','Ishaan','Karan','Rohan','Varun','Vikram','Abhi','Neel','Pranav','Ali','Faisal',
'Hamza','Omar','Tariq','Andre','Camden','Desmond','Elijah','Fernando','Gabriel','Hector','Isaiah','Jamal',
'Kwame','Luis','Mateo','Nnamdi',
'Javier','Alejandro','Rafael','Andres','Eduardo','Jorge','Ricardo','Sergio','Adrian','Julio','Oscar',
'Ruben','Cesar','Emilio','Angel','Darnell','Terrell','Cedric','Trevon','Darius','Jerome','Reggie',
'Maurice','Damon','Corey','Samir','Anish','Kunal','Ronak','Milan','Adnan','Zaid','George','Michael',
'Tony','Fadi','Rami','Nadim','Charbel','Chidi','Kofi','Tunde','Yaw','Kwabena','Obinna','Femi','Segun',
'Kojo','Mamadou','Dawit','Tesfaye','Bereket','Kevin','Brian','Eric','Ryan','Justin','Kenji','Wei','Jun',
'Kai','Steven','Tommy','Brady','Bryce','Caleb','Chase','Clay','Cole','Dawson','Dustin','Grady','Grant',
'Jace','Jake','Jared','Jordan','Kurt','Landon','Lane','Mason','Nolan','Preston','Reid','Ryder','Shane',
'Spencer','Travis','Trent','Troy','Weston','Wade','Bryson','Brock','Cooper','Ty','Wesley','Alberto',
'Alfredo','Armando','Carlos','Diego','Enrique','Esteban','Felipe','Francisco','Gustavo','Ignacio',
'Joaquin','Lorenzo','Manuel','Marco','Miguel','Pablo','Ramon','Raul','Roberto','Santiago','Tomas',
'Victor','Antoine','Cornell','DeShawn','Jamar','Lamar','Marquis','Quincy','Rashad','Terrance','Tyrell',
'Aditya','Ajay','Ankur','Deepak','Gautam','Harsh','Jay','Kiran','Manish','Vikas','Vivek','Ayaan',
'Hassan','Mustafa','Rayyan','Salman','Usman','Yusuf','Zayd','Elie','Fouad','Ghassan','Hadi','Jad',
'Karim','Nabil','Samer','Tarek','Wael','Ziad','Abdou','Babajide','Chinedu','Ebuka','Emeka','Ikenna',
'Kelechi','Kwesi','Olu','Oluwaseun','Ousmane','Sekou','Tobi','Uche','Yohannes','Andrew','Daniel','Hiro',
'Jason','Ken','Patrick','Ray','Sean','Takeshi','Brandon','Alex','Bradley','Brent','Brody','Cormac',
'Colby','Connor','Corbin','Dakota','Dean','Drew','Dylan','Eli','Evan','Gavin','Graham','Griffin','Hank',
'Holden','Jackson','Jesse','Josh','Kaden','Keith','Kirk','Lance','Levi','Luke','Matt','Max','Nate',
'Nick','Pierce','Quinn','Ross','Russell','Scott','Seth','Tate','Todd','Trey','Tristan','Tyler','Zane',
'Beau','Colt','Knox','Adan','Alonso','Arturo','Bernardo','Cristian','Emmanuel','Fabian','Gerardo',
'Guillermo','Hugo','Ivan','Jaime','Julian','Leonardo','Marcos','Mauricio','Nicolas','Octavio','Rodrigo',
'Salvador','Saul','Vicente','Cortez','DeMarcus','Jabari','Javon','Kareem','Keshawn','Malcolm','Rodney',
'Tyrone','Rishi','Sameer','Suraj','Tanay','Tejas','Vinay','Arnav','Advait','Krish','Nakul','Adebola',
'Bamidele','Chukwuemeka','Dayo','Ekow','Folarin','Kunle','Nana','Sola','Tayo','Kobina','Abiodun',
'Moussa','Ibrahima','Cheikh','Amadou','Lamine','Boubacar','Abel','Henok','Tewodros','Yonas','Biniam',
'Kidus',
'Adil','Nihal','Waleed','Zain','Faraz','Bassam','Marwan','Wassim','Adewale','Ayodele','Gbenga',
'Kayode','Olumide','Seun','Yemi','Chibuzo','Ifeanyi','Nonso','Obi','Uzoma','Ekene','Chidera','Kwaku',
'Kwadwo','Kwasi','Fiifi','Kweku','Paa','Aliou','Demba','Modou','Pape','Samba','Tidiane','Dagim',
'Fasil','Kaleb','Nahom','Robel','Yared','Bruk','Daisuke','Haruto','Kenta','Kota','Riku','Shota',
'Sora','Taro','Yuto','Alan','Calvin','Hao','Ming','Peter','Raymond','Vincent'],
last:['Parekh','Henderson','Kowalski','Brooks','Ramirez','Sullivan','Desai','McKinley','Okafor','Delgado',
'Whitaker','Shah','Lindqvist','Barnes','Moreno','Kothari','Abernathy','Bergstrom','Castellano','Dempsey',
'Esposito','Fitzgerald','Gallagher','Hollister','Iverson','Jankowski','Kaminski','Lombardi','Mancini','Novak',
'Oyelaran','Pulaski','Quintero','Rasmussen','Sandoval','Thibodeaux','Underwood','Valdez','Wozniak','Yamamoto',
'Zielinski','Acharya','Bhatia','Dalal','Jhaveri','Kapadia','Mehrotra','Nanavati','Oza','Rajput','Sanghvi',
'Thakkar','Vyas','Agyeman','Boateng','Chukwu','Diallo','Eze','Fofana','Mensah','Nwosu','Owusu','Adeyemi',
'Bakare','Okonkwo','Hashemi','Nazari','Siddiqi','Haddad','Khoury','Mansour','Tannous','Zayed','Castillo',
'Ortega','Rivera','Chen','Ellison','Forsberg','Hartman','Ishikawa','Kessler','Larsen','Nakamura','Petrov',
'Reyes','Schaefer','Vance',
'Albright','Ashford','Beckett','Blanchard','Bradford','Calloway','Coleman','Crandall','Dawkins','Donovan',
'Eastman','Emerson','Fairchild','Garrison','Hargrove','Hawkins','Holcomb','Kendall','Langley','Lockwood',
'Mercer','Montgomery','Pruitt','Radford','Stafford','Talbot','Tillman','Whitfield','Winslow','Acosta',
'Aguilar','Alvarado','Beltran','Cabrera','Cardenas','Cervantes','Contreras','Espinoza','Fuentes',
'Gallegos','Guerrero','Ibarra','Juarez','Lozano','Maldonado','Medina','Mejia','Navarro','Orozco',
'Pacheco','Padilla','Quintana','Rosales','Salazar','Serrano','Solis','Trevino','Velasquez','Zamora',
'Carbone','Ferrante','Giordano','Marchetti','Moretti','Santangelo','Brzezinski','Dabrowski','Nowicki',
'Wisniewski','Callahan','Mahoney','McBride','Abrams','Feldman','Goldberg','Kaplan','Levine','Rosen',
'Weiss','Booker','Carver','Dorsey','Gaines','Hairston','Jefferson','Lattimore','Mayfield','McGee',
'Pettaway','Rollins','Tolliver','Woodard','Agrawal','Kamdar','Vakil','Bhakta','Dhanani','Ganatra',
'Hirani','Karia','Lalani','Majmudar','Sachdev','Vasani','Abebe','Adebayo','Afolabi','Akande','Asante',
'Danso','Ekwueme','Gyamfi','Kamara','Ndiaye','Nnaji','Ogunleye','Okoro','Osei','Yeboah','Chang','Huang',
'Liu','Wu','Yang','Zhang','Hayashi','Kobayashi','Matsuda','Watanabe','Abboud','Azar','Karam','Shadid',
'Bynum','Gaither','Holloway','Spruill','Mabry','Cofield','Ivory','Chaudhry','Lodhi','Rahimi','Durrani',
'Bukhari',
'Traore','Sow','Keita','Cisse','Desta','Gebre','Tadesse','Wolde','Alemu','Girma','Kebede','Mulugeta',
'Ansari','Farooqui','Haidari','Jafri','Qureshi','Daher','Fakhoury','Nassar','Salameh','Saliba','Zogby',
'Adekunle','Afolayan','Ajayi','Balogun','Fashola','Ogunbanjo','Anyanwu','Ibe','Nnadi','Okeke','Onyeka',
'Uzor','Acheampong','Amoah','Appiah','Darko','Frimpong','Ofori','Sarpong','Ba','Camara','Coulibaly',
'Diop','Faye','Mbaye','Sylla','Asfaw','Bekele','Haile','Mekonnen','Negash','Worku','Fujita','Inoue',
'Kato','Mori','Saito','Suzuki','Takahashi','Tanaka','Ho','Lu','Ma','Sun','Tang','Zhao','Zhou']
},




italy:{
first:[
'Alessandro','Angelo','Antonio','Armando','Arturo','Augusto','Aurelio','Bruno','Carlo','Cesare',
'Claudio','Corrado','Dario','Davide','Domenico','Edoardo','Elio','Enrico','Enzo','Ettore','Fabio',
'Fabrizio','Federico','Ferdinando','Filippo','Flavio','Franco','Francesco','Gabriele','Giacomo',
'Gianluca','Gianni','Giorgio','Giovanni','Giulio','Giuseppe','Guido','Ivano','Lamberto','Leonardo',
'Lorenzo','Luca','Luciano','Luigi','Manuel','Marcello','Marco','Mario','Massimo','Matteo','Maurizio',
'Mirko','Nicolo','Orazio','Ottavio','Paolo','Pasquale','Piero','Pietro','Raffaele','Renato',
'Riccardo','Roberto','Rocco','Romano','Ruggero','Salvatore','Sandro','Sergio','Silvio','Stefano',
'Tommaso','Ugo','Umberto','Valerio','Vincenzo','Vittorio','Walter','Alberto','Aldo','Alfredo',
'Amedeo','Antonello','Bernardo','Carmine','Ciro','Cosimo','Dante','Diego','Duccio','Egidio','Emilio',
'Ernesto','Eugenio','Fausto','Felice','Fernando','Fiorenzo','Fulvio','Gaetano','Gerardo','Giacinto',
'Gilberto','Gino','Girolamo','Giuliano','Graziano','Gregorio','Ignazio','Italo','Jacopo','Lino',
'Livio','Loris','Mattia','Mauro','Nando','Nello','Nevio','Nino','Oreste','Osvaldo','Pierluigi',
'Pierpaolo','Primo','Remo','Rinaldo','Rodolfo','Rolando','Saverio','Sebastiano','Settimo','Severino',
'Silvano','Tiziano','Tullio','Ubaldo','Vasco','Vitale','Vito','Achille','Adriano','Agostino',
'Alfonso','Alvise','Ambrogio','Amilcare','Anselmo','Aristide','Arnaldo','Attilio','Baldo',
'Bartolomeo','Beppe','Biagio','Callisto','Camillo','Carmelo','Clemente','Costantino','Dino','Donato',
'Elmo','Ermanno','Ezio','Fabiano','Ferruccio','Filiberto','Gastone','Germano','Giampaolo',
'Gianfranco','Gianmarco','Giordano','Goffredo','Guglielmo','Ivo','Lauro','Leandro','Leopoldo',
'Libero','Lodovico','Mariano','Massimiliano','Nereo','Norberto','Oliviero','Orlando','Raimondo',
'Raniero','Rufino','Sabatino','Silvestro','Teodoro','Teo','Tito','Tobia','Tristano','Ulisse',
'Valter','Vinicio','Virgilio','Alessio','Daniele','Emiliano','Enea','Ivan','Manuele','Pino','Lillo',
'Toni','Gennaro','Mariolino','Corradino','Nicodemo','Ottone','Pompeo','Quirino','Renzo','Rosolino',
'Stelio','Tarcisio','Ugolino','Uberto','Justin','Anthony','Wayne','Grant','Benjamin','Jack','Joe',
'Nathan','Luke','Sam','Ben','Michael','Peter','Thomas','Gareth','Damian','Joel','Marcus','Ryan'],
last:[
'Bianchi','Ricci','Marino','Greco','Gallo','Costa','Giordano','Rizzo','Lombardi','Barbieri',
'Fontana','Santoro','Mariani','Rinaldi','Ferrara','Galli','Longo','Gentile','Martinelli','Vitale',
'Lombardo','Serra','Marchetti','Parisi','Villa','Ferraro','Ferri','Fabbri','Bianco','Marini',
'Grasso','Valentini','Messina','Sala','De Luca','Gatti','Palumbo','Sanna','Farina','Rizzi',
'Cattaneo','Morelli','Amato','Silvestri','Mazza','Testa','Grassi','Carbone','Barone','Rossetti',
'Caputo','Montanari','Guerra','Palmieri','Bernardi','Martino','Fiore','De Rosa','Ferretti','Basile',
'Riva','Donati','Piras','Vitali','Battaglia','Sartori','Neri','Costantini','Milani','Pagano',
'Ruggiero','D\'Amico','Orlando','Negri','Mele','Colonna','Fumagalli','Brambilla','Bertolini',
'Bonetti','Brunetti','Cappelli','Carletti','Cavalli','Ceccarelli','Coluccio','Corsi','Cusumano',
'D\'Alessandro','Del Vecchio','De Marco','Di Stefano','Esposito','Fadda','Falco','Fava','Ferrante',
'Fiorentino','Franchi','Furlan','Gallina','Gallucci','Gambardella','Gargiulo','Giacomelli','Giorgetti',
'Guidi','Iacono','Lanza','Lazzari','Leonardi','Lucchesi','Lupo','Maggi','Magnani','Manzo','Marchi',
'Marcucci','Mariotti','Martelli','Massa','Mattei','Mazzoni','Melis','Merlo','Messineo','Miceli',
'Montanaro','Muratori','Musso','Nardi','Nicoletti','Noto','Olivieri','Orsini','Pace','Pagani',
'Palma','Paoletti','Parodi','Perrone','Petrucci','Piazza','Piccolo','Pinna','Pirozzi','Poli','Porcu',
'Pozzi','Prati','Puglisi','Raimondi','Rea','Riccardi','Ricciardi','Rocca','Rota','Ruggeri','Russo',
'Russi','Sacco','Salvi','Sardo','Scala','Scotti','Spinelli','Tedesco','Tosi','Tranchida','Ugolini',
'Vaccaro','Valle','Venturi','Verde','Vianello','Volpe','Zanella','Zanon','Zappala','Zito','Accardi',
'Adami','Agostini','Alberti','Aloisi','Amoroso','Arena','Bagnoli','Baldini','Baldi','Barbaro',
'Bassi','Benini','Bergamini','Bertoni','Bettini','Biagi','Bonelli','Borghi','Borrelli','Bosco',
'Bottazzi','Buono','Cafiero','Calabrese','Caliendo','Campana','Cantoni','Capasso','Cappello','Carli',
'Carrara','Caso','Castelli','Catalano','Cavallaro','Celli','Cerri','Cocco','Colella','Conforti',
'Corradi','Crisafulli','Curcio','Dal Pozzo','Damiani','Della Valle','Di Giacomo','Di Martino','Errico',
'Fabiani','Fanelli','Fasano','Ferrucci','Florio','Forte','Fortunato','Franzese','Fusco','Gagliardi',
'Galante','Gallotti','Gatto','Giannini','Gigli','Giusti','Guarino','Ingrassia','Iorio','La Rosa',
'Labate','Lanzi','Laurenti','Lentini','Liguori','Loddo','Lorusso','Maffei','Magri','Malaspina',
'Manca','Mantovani','Marra','Marras','Martucci','Masala','Mastrangelo','Mercuri','Milano','Minelli',
'Mirabella','Modica','Molinari','Mora','Napoli','Nocera','Oliva','Palladino','Panza','Paolini',
'Pappalardo','Parrini','Pasini','Pedrini','Pepe','Perri','Pesce','Piccinini','Pinto','Pisani',
'Pugliese','Quaranta','Raso','Ravelli','Rizzuto','Ronchi','Rosati','Rossetto','Ruberto','Salerno',
'Scarpa','Schiavone','Scuderi','Sereni','Sorbello','Spada','Spano','Stella','Tassi','Tedeschi',
'Terzi','Toscano','Trevisan','Urso','Valente','Vecchio','Vesco','Villani','Viola','Zago','Zampieri',
'Zanini','Zucca']
},
png:{
first:[
'Aaron','Adam','Alan','Albert','Alex','Alfred','Allan','Andrew','Anthony','Arnold','Barry','Ben',
'Bernard','Bill','Bruce','Carl','Charles','Chris','Clement','Colin','Craig','Dan','Daniel','David',
'Dennis','Derek','Don','Douglas','Edward','Eric','Ernest','Frank','Fred','Gabriel','Gary',
'Geoffrey','George','Gerald','Gordon','Graham','Greg','Harold','Harry','Henry','Herbert','Ian',
'Isaac','Jack','Jacob','James','Jeffrey','Jerry','Jim','Joe','John','Jonathan','Joseph','Joshua',
'Justin','Keith','Ken','Kevin','Larry','Leo','Leonard','Lewis','Martin','Matthew','Max','Michael',
'Morris','Nathan','Neil','Nelson','Nicholas','Noel','Norman','Oscar','Patrick','Paul','Percy',
'Peter','Philip','Raymond','Richard','Robert','Roger','Ronald','Roy','Russell','Sam','Samuel',
'Scott','Sean','Simon','Stanley','Stephen','Steven','Terry','Thomas','Timothy','Tony','Vincent',
'Walter','Warren','William','Wilson','Allen','Benson','Cyril','Dominic','Felix','Francis','Gilbert',
'Hudson','Ivan','Jeremy','Kenneth','Lawrence','Lucas','Luke','Mark','Melvin','Nigel','Oliver',
'Owen','Ronnie','Rodney','Sylvester','Trevor','Wesley','Willie','Boio','Vagi','Igo','Heni','Gima',
'Hitolo','Iamo','Kevau','Mea','Rarua','Sere','Vele','Aisi','Daera','Lahui','Gari','Kepo','Kini',
'Kaupa','Wari','Siune','Kua','Bire','Kapi','Lamo','Kaiulo','Yakam','Ombi','Kuman','Kange',
'Kerenga','Kaiku','Malai','Mano','Opa','Pamu','Sapi','Tali','Toroi','Uvau','Yawe','Kuli','Avei',
'Baure','Gabi','Iru','Koim','Laki','Nalu','Oiwa','Paska','Siwi','Umba','Wenge','Bomai','Dimi',
'Eka','Hekoi','Heagi','Vaso','Daroa','Kaiva','Taumaku','Ravai','Renagi','Tabua','Tegi','Waiko',
'Ume','Lavu','Leka','Mabi','Muri','Naua','Nema','Nori','Paga','Peni','Rova','Saun','Sau',
'Vai','Gewa','Geno','Hau','Idau','Ila','Iova','Kala','Karo','Kave'],
last:[
'Agarobe','Aihi','Aisi','Ambe','Apa','Apini','Arava','Aruga','Avei','Avosa','Baure','Bena','Bire',
'Biri','Boga','Boino','Bomai','Bosai','Dabuma','Daera','Dagoa','Daroa','Dauma','Dege','Dibela',
'Dika','Dimi','Doiwa','Duma','Eka','Elai','Evara','Gabi','Gadiki','Gagau','Galeva','Gamoga',
'Garia','Gari','Gegeyo','Geno','Gewa','Gima','Gimisi','Goasa','Gorogo','Guma','Haiveta','Hane',
'Hau','Heagi','Hekoi','Heni','Hitolo','Hoa','Iamo','Idau','Igo','Ila','Ilai','Inara','Iova','Iru',
'Kaiku','Kaiulo','Kaiva','Kaiwi','Kala','Kalo','Kamuna','Kange','Kapi','Kara','Karo','Kasa','Kaul',
'Kaupa','Kave','Kavana','Keko','Kepo','Kerenga','Kevau','Kiage','Kilip','Kini','Koim','Kombra',
'Konga','Koraba','Koro','Kua','Kuma','Kuman','Lahari','Lahui','Laki','Lamo','Lapun','Lari','Lavu',
'Leka','Loko','Lui','Mabi','Mairi','Malai','Mano','Maraga','Marus','Mataio','Maue','Mea',
'Muri','Nalu','Naua','Nema','Nenta','Ninkama','Nimbi','Nori','Oiwa','Ombi','Ondo','Opa','Orere',
'Paga','Pamu','Paska','Peni','Pulpul','Pundia','Rabura','Rakatani','Rarua','Rau','Ravai','Renagi',
'Rova','Saun','Sapi','Sau','Sere','Siaguru','Siwi','Siune','Tabua','Taim','Tali','Tamate',
'Tamarua','Taumaku','Tegi','Toliman','Tobuna','Toroi','Tovue','Tukana','Ume','Umba','Uvau','Vagi',
'Vai','Vaso','Vele','Waim','Wagambie','Waiko','Wamp','Wanma','Wari','Wenge','Yakam','Yambi','Yawe',
'Yumbi','Aipe','Akuani','Apelis','Arek','Asi','Awaita','Banda','Bari','Barua','Bigi','Dimo',
'Doiki','Ebai','Erai','Gaiva','Gedare','Gidu','Haro','Hela','Hiri','Iapo','Ikupu','Iou','Kabui',
'Kaeka','Kalai','Karawa','Kauna','Kendi','Kepas','Keu','Kipu','Kolo','Kopal','Kubak','Kumo','Kupa',
'Lalai','Mabia','Maino','Manu','Meraga','Miria','Moge','Mondo','Mugi','Nagu','Naime','Ovia','Pais',
'Peipul','Puka','Ragi','Ramu','Rapa','Rei','Saliau','Samai','Sanda','Seta','Simoi','Soso','Suari',
'Taia','Tarue','Tiko','Tuke','Ulai','Vali','Vela','Vero','Vui','Wai','Waro','Wemin','Yaki','Yalu',
'Yandi','Yarua','Yobu']
}
};






var NAME_COMMUNITIES={
southafrica:{
afr:['Pieter Jannie Hennie Riaan Ruan Gerrit Dawid Jaco Frikkie Petrus Stefan Wikus Werner Fanie Danie '
+'Christo Schalk Tiaan Ettienne Jaques Kobus Marius Neels Pierre Sarel Theuns Wessel Divan Wian '
+'Juan-Pierre Henko Dewan Arno Bennie Charl Dries Gert Hanno Ockie Ruben Thinus Waldo Zander Reinhardt '
+'Barend Bertus Casper Cobus Coenraad Deon Dirk Eben Faan Frans Gideon Hendrik Jakobus Jan Jurie '
+'Kallie Koos Lukas Martiens Nico Stoffel Tjaart Wouter Ewald Hugo Leon Christiaan Albertus Carel '
+'Ernst Gys Henning Jandre Janco Jurgens Kobie Nardus Rikus Rudolph Sias Stephanus Tobie Vian Wynand '
+'Zirk Heinrich Hendre Ferdi Eugene Coenie Daan Gielie Hanru Jaap Lodewyk Marnus Nicolaas Pietie Rian '
+'Sakkie Stiaan Thys Wiaan Adriaan Basie Dirkie Fanus Gawie Ivan Johannes Karel Lood Reinard Tertius '
+'Wilhelm Ryno',
'*'],
eng:['Bradley Ryan Brandon Kelvin Warren Shaun Byron Cedric Dean Grant Clint Jody Gareth Murray Darren Ross '
+'Wayne Neil Justin Lloyd Duncan Glen Cameron Jason Lance Brett Clinton Sean Richard Stuart Gavin',
'Bradfield|Harding|Kingwill|Thackwray|Spencer|Wallace|Whitehead|Fairbairn|Nicholson|Brinkworth|'
+'Dickinson|Hollander|Pickering|Shackleton|Thornton|Whitfield|Kidson|Ashworth|Bramley'],
ngu:['Sipho Lwazi Nhlanhla Mandla Andile Bongani Lungile Mthunzi Siya Thamsanqa Vusi Xolani Zola Thando '
+'Ayanda Lindani Sizwe Luthando Jabulani Lindo Nkosinathi Phumlani Simphiwe Vuyo Xolile Zakhele '
+'Mlungisi Sandile Siyabonga Mxolisi Khaya Lunga Mondli Sakhile Sanele Bhekani Bonginkosi Dumisani '
+'Jabu Khulekani Lubabalo Lusanda Lwandile Mbulelo Mzwandile Njabulo Nkululeko Phelelani Phiwe Sihle '
+'Siphesihle Siyanda Thulani Thembinkosi Velile Vuyani Vuyisile Wandile Xola Zwelakhe Zwelethu Mzamo '
+'Lonwabo Lukhanyo Anele Athenkosi Bulelani Kwanele Lindokuhle Luvo Masixole Mfundo Mthobisi Sabelo '
+'Sbonelo Sinethemba Siphamandla Thabani Bandile Bhekisisa Hlumelo Khulani Lizo Lungelo Mabutho '
+'Mthokozisi Nkanyiso Phakamani Sibonelo Siphosethu Thembela Thokozani Wiseman Xolisa Zamokuhle '
+'Zibusiso Mpumelelo Ntokozo',
'Nkosi|Mahlangu|Dlamini|Khumalo|Mthembu|Ngcobo|Shabalala|Mabaso|Buthelezi|Mkhize|Masilela|Mabena|'
+'Maseko|Ntuli|Zwane|Tshabalala|Zondi|Gumede|Sithebe|Khoza|Bhengu|Cele|Gcabashe|Hadebe|Jiyane|Khanyile|'
+'Kubheka|Langa|Madlala|Magubane|Majola|Makhanya|Mazibuko|Mbatha|Mchunu|Mhlongo|Mthethwa|Mtshali|Myeni|'
+'Ndaba|Ngema|Nhlapo|Nkabinde|Ntshangase|Nxumalo|Shezi|Sibiya|Xaba|Zikalala'],
sot:['Thabo Kagiso Lesego Tumelo Katlego Tshepo Kabelo Mpho Neo Oupa Sello Lebo Tebogo Karabo Thapelo '
+'Kamogelo Tshiamo Mothusi Pule Bokang Molefi Motlatsi Kgosi Ofentse Itumeleng Kgotso Lehlohonolo Mosa '
+'Motheo Olebogeng Omphile Onkarabile Phenyo Refilwe Relebohile Rethabile Thato Tlotlo Tshegofatso '
+'Tumisang Boitumelo Kgothatso Kopano Obakeng Otsile Paballo Seabelo Tiro Lefa Mmoloki Tsholofelo '
+'Lesedi Keabetswe Khotso Lebogang Letlhogonolo Mosebetsi Oratile Pako Reabetswe Sechaba Tebatso '
+'Thabang Tshepang Kgomotso Lethabo',
'Mokoena|Molefe|Mofokeng|Motaung|Mokgadi|Seleka|Kgosana|Letsoalo|Makgoba|Masemola|Mashego|Mmusi|'
+'Modise|Mogale|Mohale|Mokwena|Molapo|Moseki|Rampedi|Sebola|Tau|Thobejane|Matlala|Nkadimeng|Phiri|'
+'Ramokgopa|Sekgobela|Tladi|Masilo|Pheko|Mogotsi|Molobi|Setshedi|Kekana|Maake|Moloi|Mokoka'],
vt:['Rudzani Tshilidzi Ndivhuwo Mashudu Ntsako Tsakani Hlulani Vutomi Hlengani Tiyani Rendani Mpho Lufuno '
+'Ronewa Takalani Fhatuwani Mulalo Murendeni Tshifhiwa Ndamulelo Khathutshelo Mbulaheni Avhashoni '
+'Nyiko Hlayisani Kulani Nhlamulo'
+' Khathu Rhulani',
'Baloyi|Chauke|Mabunda|Maluleke|Mathebula|Mudau|Ravele|Mukwevho|Tshivhase|Rikhotso|Shirinda|Ngobeni|'
+'Hlungwani|Mathonsi|Mkhabela|Novela|Maswanganyi|Shibambo|Nemukula|Ramabulana|Munyai|'
+'Ramaano|Nemakonde|Ndou'],
cape:['Yaqoob Ziyaad Riaad Reagan Clint Jody Shaun Brandon Bradley Ryan Warren Byron Dean Waleed Faeez Zaid '
+'Nazeem Fuad Raees Tashreeq Shamiel Fadiel Nabeel Achmat Wesley Lyle Dylan Ashraf Ebrahim Faiek '
+'Ganief Igshaan Imraan Mogamat Nasief Rashaad Riyaad Shafiek Tauriq Waseem Yaseen Zakariya Clayton '
+'Denver Jerome Marlon Ricardo Randall Ashley Chad Gavin Ameen Faizel Irfaan Moeneeb Mujahid Nadeem '
+'Rafiek Saadiq Shaheed Toufeeq Yusrie Desmond Eldred Vernon Ridwaan Mikaeel Luqmaan Junaid Taahir',
'Grootboom|Jacobs|Booysen|Arendse|Cupido|Fortuin|September|Februarie|Abrahams|Adonis|Cloete|Daniels|'
+'Davids|Jaftha|Josephs|Julies|Koopman|Lakay|Plaatjies|Solomons|Stuurman|Titus|Willemse|Hendricks|'
+'Petersen|Isaacs|Kannemeyer|Swartz|Galant|Arries|Carelse|Damons|Fredericks|Goliath|Jantjies'],
ind:['Kreesan Thirushen Deshan Kerushan Nivesh Rajen Sashen Suren Yashlin Prevan Desigan Kevashan Ashlin '
+'Logan Rowan Vinesh Pranesh Veneshen Mervyn Sanjeev Viren Ravin Darryn Deveshan Keshen Kriyen Naresh '
+'Navin Pragasen Preshen Reshen Rishen Seelan Shalen Thevan Trevashan Kubendran Sagaren Mahendran '
+'Melvin Ashwin Kamal Sivan Yugen',
'Govender|Moodley|Chetty|Naidoo|Pillay|Reddy|Naicker|Padayachee|Pather|Moonsamy|Perumal|Gounden|'
+'Chinsamy|Sewpersad|Ramlall|Govindasamy|Munsamy|Ramsamy|Maharaj|Ramdass|Sooklal|Moodliar'],
por:['Joao Paulo Antonio Fernando Jose Luis Nuno Rui Tiago Vasco Duarte Manuel Carlos Daniel Diogo Filipe '
+'Hugo Marco Miguel Pedro Ricardo Sergio'
+' Agostinho Bruno Gustavo',
'Gouveia|Rodrigues|Fernandes|Correia|Teixeira|Nunes|Abreu|Barros|Lopes|Marques|Pereira|Sousa|'
+'Cardoso|Mendes']
},
namibia:{
owa:['Ndapewa Tuhafeni Panduleni Simeon Festus Fillemon Immanuel Johannes Lazarus Matheus Ndeulita Paulus '
+'Petrus Vilho Penda Tulonga Ndapanda Elago Tangi Nangula Kaino Mweneni Iyaloo Junias Oiva Sakeus '
+'Teofilus Jesaya Absalom Erastus Malakia Natangwe Shiimi Toivo Eino Erkki Martti Abisai Elifas Hafeni '
+'Linus Gideon Uuno Vaino Veikko Jafet Josua Sakaria Salomo Nikodemus Mikael Kristian Eliaser Efraim '
+'Lukas Silas Naftal Kleopas Ismael Moses Aron Benjamin Leonard Mathias Tobias Sem Paavo Wilbard '
+'Lameck Natanael Tomas Jason Tuyakula Kalimbo Lineekela Mekondjo Ndapuka Nghidengwa Ndjaleka Tangeni '
+'Amon Elia Gabriel Jonas Kalle Lauri Mateus Nestor Onni Reino Tauno Usko Wilho Aatto Hilifa',
'*'],
her:['Uerikua Vetaruhe Tjipee Kaera Tjiuai Vipuira Kauna Jarii Ngeama Zacharias Clemens Samuel Hosea '
+'Gerson Asser Nehemia Obed Reinhold Josephat Jephta Manasse Gustav Alfred Rudolf Bernhard Kuaima '
+'Vekuii Mburumba Kazenambo Kaembo Daniel Erwin Rehabeam',
'Kandjii|Kahiriri|Muundjua|Tjiriange|Kaura|Tjongarero|Hengari|Karuaihe|Kavari|Muharukua|Ndjoze|'
+'Tjihuiko|Tjivikua|Kaapama|Kamatuka|Karamata|Kasaona|Katjiuongua|Kauaria|Kavetuna|Mbaeva|Murangi|'
+'Ngavirue|Tjambiru|Tjipueja|Tjituka|Uaandja|Kandovazu|Katjivena|Kazombiaze'],
nam:['Hendrik Gideon Kaleb Hilarius Jakobus Isak Cornelius Josef Frans Andreas Simon Christiaan Dawid '
+'Petrus Johannes Abraham Adam Benedictus Hiskia Jeremias Nikanor Salomon Willem Ernst Gert Ferdinand '
+'Deryck Elias Gabriel Jakob Eduard Theodor Justus Lukas',
'Uirab|Gariseb|Hoebeb|Goagoseb|Khoeseb|Isaacks|Boois|Afrikaner|Swartbooi|Beukes|Diergaardt|Klazen|'
+'Gaseb|Gawanab|Haoseb|Kharuchab|Noabeb|Oaseb|Seibeb|Tsuseb|Dausab|Ganeb|Gertze|Kooper|Rooi|Bock'],
kav:['Bonifatius Romanus Hieronymus Sebastian Chrispin Mubiana Kennedy Benson Lister Maxwell Fidelis '
+'Severinus Aloysius Cletus Desiderius Ignatius Paulinus Raphael Fabian Leopold Valentinus Ambrosius '
+'Engelbert Sylvester Timotheus Augustinus Bonaventura Hubertus Rochus Kasian',
'Haingura|Kasera|Kaveto|Mbambo|Muyeu|Mushelenga|Muyunda|Simasiku|Sinvula|Liswaniso|Mwilima|Lisho|'
+'Matengu|Kamwi|Sitali|Likando|Mubita'],
ger:['Klaus Dieter Jurgen Kurt Franz Lukas Rainer Ulrich Wilhelm Uwe Volker Bernd Jens Tobias Gottlieb '
+'Stephan Helmut Horst Hans Joachim Karl Andreas Axel Detlef Eckhart Florian Gerd Gunther Hartmut '
+'Heiko Holger Ingo Jochen Kai Lothar Manfred Matthias Norbert Otto Reinhard Sven Thorsten Werner '
+'Wolfgang Henning Dirk Bastian Benno Carsten Christoph Eberhard Elmar Erich Fritz Harald Heinz Helge '
+'Jorg Konrad Lutz Markus Nils Rolf Rudiger Siegfried Timo Waldemar Wilfried',
'Becker|Schneider|Vogel|Hoffmann|Schwarz|Weber|Zimmermann|Wagner|Kuhn|Lange|Bauer|Fischer|Richter|'
+'Hartmann|Brandt|Engel|Gerdes|Hahn|Hellwig|Kaiser|Keller|Klein|Krause|Meier|Neumann|Schulz|Voigt|'
+'Walther|Winkler'],
afr:['Pieter Hennie Dawid Frikkie Jaco Stefan Wikus Wynand Riaan Francois Danie Petrus Hendrik Jan Kobus '
+'Barend Deon Eben Gert Hannes Herman Koos Marius Nico Theuns Willem Christo Ruan Jacques Gerrit '
+'Bertus Roelof Tiaan Adriaan Carel Cobus Ewald Ferdi Gys Izak Jandre Jurie Kallie Lourens Nardus '
+'Rikus Stoffel Thys Wouter',
'Swanepoel|Coetzee|van Wyk|Visagie|Botha|Steenkamp|Burger|van Rooyen|Mostert|Nel|Kotze|Esterhuizen|'
+'Theron|Pretorius|Louw|Lottering|Stroebel|Basson|Bester|Cloete|Kemp|Lubbe|Muller|Pieters|Venter|'
+'Vermeulen|Mouton|Bezuidenhout']
},
zimbabwe:{
sho:['Tendai Tinashe Tapiwa Farai Tafadzwa Takudzwa Tanaka Tawanda Tichaona Tonderai Takunda Kudakwashe '
+'Munyaradzi Nyasha Panashe Simbarashe Tafara Tinotenda Kudzai Chamu Tatenda Ngoni Rumbidzai Shingai '
+'Tatendaishe Tavonga Vimbai Fungai Garikai Hamadziripi Kundai Mufaro Nhamo Ruvimbo Anesu Tadiwa '
+'Kundisai Rufaro Brighton Lovemore Gift Trust Learnmore Prince Admire Clever Godknows Innocent '
+'Comfort Shepherd Anotida Batsirai Blessing Dzikamai Edmore Farirai Fortune Givemore Itai Kudzanai '
+'Kuziwa Munashe Obert Pardon Prosper Rangarirai Ruramai Tapiwanashe Taurai Tendekai Tinodaishe '
+'Wellington Wilbert Wisdom Witness Takura Tanatswa Mukudzei Ngonidzashe Tadiwanashe Talent Never '
+'Knowledge Chengetai Ishe Kumbirai Kupakwashe Tsungai Nokutenda Mutsa Simbai'
+' Akashinga Dzingai Farayi Hatitye Kufakunesu Kurai Musiiwa Pfungwa Ruzivo Shingirai Tafadzwanashe Tapfumanei Tawananyasha Zvikomborero Brilliant Forget Honest Marvellous Nation Progress Promise Silent Simba Talkmore Tichafa Trymore Washington Wonder Godfrey Tapera Tinevimbo Tungamirai',
'*'],
nde:['Velaphi Sizwe Mthokozisi Nkosana Thulani Dumisani Lungelo Mandla Sizo Zibusiso Mthulisi Bekithemba '
+'Nqobizitha Ntokozo Nkululeko Mpumelelo Bongani Brighton Lovemore Gift Trust Learnmore Prince Admire '
+'Clever Godknows Innocent Comfort Shepherd Bhekimpilo Busani Khumbulani Lwazi Mbekezeli Mduduzi '
+'Mehluli Mkhululi Mlungisi Ndumiso Nhlanhla Njabulo Nkosilathi Nkosinathi Ntando Qhubekani '
+'Sibangilizwe Siboniso Sifiso Sikhumbuzo Sindiso Thabani Themba Zenzo'
+' Mthabisi Ndabezinhle Nqaba Sakhile Sanele Thamsanqa Mzingaye Ngqabutho Phakamani Lindani Mpilo Nkosiyabo',
'Ncube|Dube|Sibanda|Ndlovu|Nyathi|Khumalo|Mlambo|Tshuma|Mhlanga|Dhliwayo|Nyoni|Mlilo|Ngwenya|Nkala|'
+'Mathe|Masuku|Sithole|Bhebhe|Dlodlo|Gasela|Hlabangana|Mabhena|Mafu|Malaba|Mguni|Mkandla|Msipa|Ndiweni|'
+'Nleya|Sibindi|Siziba|Tshabangu|Vundla|'
+'Hadebe|Mlotshwa|Mkwananzi|Ngulube|Mthethwa|Mpala|Nsingo'],
wht:['Callum Dylan Gareth Stuart Trevor Grant Hugh Neil Duncan Kevin Andrew Brendan Bruce Clive Colin '
+'Derek Fraser Gavin Graeme Iain Keith Malcolm Rory Sean Shingi Warren Ian Alistair Brett Cameron Ewan'
+' Craig Douglas Gregory Timothy Robert Michael',
'Bennett|Fenner|Kerr|Murray|Pearce|Reid|Shaw|Tanner|Wright|Ross|Gordon|Maclean|Saunders|Lawson|Arnott|'
+'Cumming|Forbes|Graham|Haig|Kirkman|Mackie|Rowland|Sutherland|Todd|'
+'Bentley|Fairweather|Hendrie|Keightley|Ransome|Whitehead|Ainsworth']
},
british:{
eng:['Nigel Colin Trevor Graham Keith Rupert Giles Tobias Crispin Gavin Hugo Jasper Kieran Quentin Barnaby '
+'Benedict Dominic Edmund Felix Harvey Ivor Jolyon Kit Myles Ned Ollie Piers Sebastian Tristan Wilf '
+'Alfie Archie Noel Adrian Ambrose Bertie Cedric Clement Cuthbert Digby Edgar Freddie Gilbert Godfrey '
+'Horace Humphrey Ivo Jeremy Julian Laurence Leonard Lionel Marcus Monty Neville Percy Peregrine Ralph '
+'Reggie Roland Rufus Simon Stanley Theo Timothy Toby Victor Wilfred Basil Bertram Desmond Elliot '
+'Ernest Hector Roderick Rowan Alfred Arthur Edward Henry Hugh Oliver Barney Dudley Gerald Harold '
+'Herbert Maurice Nathaniel Reginald Rodney Spencer Sydney Terence Vincent Walter',
'*'],
sco:['Hamish Fergus Alistair Callum Euan Duncan Angus Iain Lachlan Magnus Struan Torquil Ruaridh Cameron '
+'Gregor Graham Colin Keith Gavin Rory Niall Archie Murray Fraser Alasdair Archibald Dougal Ewan '
+'Finlay Innes Jamie Kenneth Lewis Malcolm Murdo Neil Robbie Ross Scott Stuart Blair Brodie Douglas '
+'Grant Hector Kyle Mungo Sorley Tavish',
'McAllister|Dunbar|Moncrieff|Ogilvie|Abernethy|Blackadder|Cathcart|Drummond|Elphinstone|Farquharson|'
+'Galbraith|Haldane|Imrie|Kincaid|Lindsay|Macintyre|Nairn|Oliphant|Rennie|Sinclair|Tennant|Urquhart|'
+'Wardrop|Dalrymple|Aitken|Anstruther|Baird|Balfour|Buchanan|Carmichael|Chalmers|Cochrane|Crichton|'
+'Cunningham|Dewar|Erskine|Forsyth|Gilmour|Guthrie|Hendry|Laidlaw|Leckie|Learmonth|Lockhart|Mackay|'
+'McAlpine|McIntosh|McKinnon|McLaren|McNab|Menzies|Moffat|Muir|Napier|Ramsay|Robertson|Wallace|Weir|'
+'Wishart'],
iri:['Dermot Ciaran Declan Seamus Brendan Conor Cormac Darragh Eamonn Fintan Kieran Noel Oisin Padraig Rory '
+'Lorcan Niall Owen Fergus Dominic Ned Myles Cathal Donal Fiachra Ronan Tadhg Colm Diarmuid Ruairi '
+'Aidan Aodhan Barra Cian Daithi Dara Eamon Enda Feargal Gearoid Liam Lochlann Malachy Odhran '
+'Proinsias Ruadhan Senan Tiernan Turlough Sean Shay Fionn Donncha Pearse Ultan Cillian Emmet Kealan '
+'Manus Colum Ferdia Peadar Tomas',
'O\'Rourke|Brennan|Galligan|Kilbride|Mulligan|Quigley|Doherty|Flanagan|Geraghty|Hennessy|Keogh|Lynch|'
+'McGuinness|Nolan|O\'Driscoll|Phelan|Quinlan|Rafferty|Sheehan|Twomey|Whelan|Coughlan|Devlin|'
+'Fitzpatrick|Higgins|Aherne|Barrett|Brady|Breslin|Cahill|Cassidy|Clancy|Cleary|Colgan|Comerford|'
+'Connolly|Corcoran|Costello|Cullinane|Daly|Deasy|Dolan|Donnelly|Dooley|Duggan|Dunne|Egan|Fahy|Fallon|'
+'Feeney|Finnegan|Foley|Gaffney|Gilligan|Gorman|Hanlon|Hanrahan|Heffernan|Hegarty|Hurley|Kavanagh|'
+'Kearney|Kehoe|Lafferty|Lalor|Lenihan|Lowry|Mahony|Maguire|McCann|McHugh|McKenna|McNulty|Meagher|'
+'Moloney|Moran|Moriarty|Noonan|O\'Callaghan|O\'Donovan|O\'Hara|O\'Leary|O\'Neill|O\'Shea|Prendergast|'
+'Purcell|Quirke|Redmond|Regan|Reilly|Scanlon|Sheridan|Spillane|Sweeney|Tierney|Toomey|Tracey'],
wel:['Gareth Owen Rhodri Ivor Trevor Dafydd Gethin Huw Iwan Emyr Aled Bryn Geraint Osian Tomos Rhys Alun '
+'Cai Carwyn Dewi Elis Gwilym Hywel Ieuan Llew Morgan Rhydian Steffan Gruffydd Idris',
'Bowen|Cadwallader|Gittins|Gwynne|Howells|Llewellyn|Maddox|Meredith|Parry|Prosser|Pugh|Rees|Pritchard|'
+'Probert|Watkins|Wynne']
},
india:{
north:['Aditya Vihaan Pranav Arjun Varun Kunal Harsh Anirudh Sameer Eshan Gaurav Hemant Jayant Lalit Manav '
+'Nikhil Sahil Uday Ujjwal Yatin Ekansh Chetan Lakshay Ishaan Jeevan Nitin Rajat Tarun Vishesh Yogesh '
+'Aarav Dhruv Kabir Ritvik Shlok Vedant Keshav Raghav Sushant Devdutt Jatin Sumit Akhil Devansh '
+'Divyansh Kartik Naman Prateek Rachit Ayush Ankit Alok Amitabh Ashish Gagan Mukul Neeraj Siddhant '
+'Sumeet',
'*'],
pun:['Gurpreet Taranjeet Amarjeet Baljeet Kulwant Sukhjit Paramjit Ravinder Jaswinder Harnoor Ekam '
+'Ishpreet Inderpal Lakhwinder Rajveer Sukhman Tejinder Yadwinder Daljit Gagandeep Hardeep Jaideep '
+'Sahil Kunal Rajat Tarun Gaurav Lakshay Vishesh Jatin Nitin Ujjwal Kabir Varun Arjun Raghav Keshav '
+'Harsh Amandeep Arshdeep Balwinder Gurbir Gurjot Harjot Jagjit Karanbir Manpreet Navneet Prabhjot '
+'Simranjit Sukhwinder Ranjit Kanwar Jaspreet Mandeep Parminder Hardev',
'Chawla|Mehra|Sethi|Malhotra|Khanna|Arora|Chhabra|Sodhi|Ahluwalia|Grewal|Tandon|Bhanot|Bhalla|Dhingra|'
+'Dua|Ghai|Gulati|Handa|Kakkar|Kalra|Khatri|Luthra|Madan|Narang|Sabharwal|Sahni|Talwar|Vohra|Wadhwa|'
+'Walia|Dhillon|Randhawa|Brar|Sekhon|Kalsi|Bains|Aulakh|Bakshi'],
east:['Subhajit Rupam Dibyendu Shubhankar Manas Pradyumna Subrat Bhaskar Pranjal Rituraj Dhruba Hiranya '
+'Bhargav Nilim Ankur Satyaki Joydeep Arunava Aditya Arjun Nikhil Rajat Kunal Sameer Amartya Anirban '
+'Arnab Debasish Debojyoti Indranil Kaushik Partha Prasenjit Saikat Sandipan Shantanu Soumya Subhasis '
+'Sudipto Tanmoy Ujjal',
'Banerjee|Dasgupta|Bhattacharya|Chakraborty|Mukherjee|Ganguly|Sen|Bose|Ghosh|Basu|Chatterjee|Guha|'
+'Lahiri|Majumdar|Sanyal|Sengupta|Talukdar|Mohanty|Patnaik|Bora|Baruah|Sinha|Adhikari'],
mar:['Sanket Kshitij Atharva Shaunak Omkar Chinmay Tejas Hrishi Soham Amogh Ojas Pratik Advait Aditya '
+'Varun Pranav Nikhil Sameer Mandar Ninad Prathamesh Siddhesh Ashutosh Chaitanya Devendra Gajanan '
+'Harshal Kedar Mayuresh Nachiket Nilesh Sandesh Shrikant Swapnil Umesh Vinayak Yogesh Amey Bhushan '
+'Chandrakant Dattatray Hrishikesh Jitendra Kaustubh Makarand Mangesh Prasad Rajendra Shailesh Sunil '
+'Vikrant Vishal Girish Milind Rupesh Ajinkya Avadhoot Mukund Niranjan Pushkar Sachit Sudhir Sumedh',
'Kulkarni|Deshpande|Gokhale|Kamble|Bhosale|Jadhav|Naik|Kale|Phadke|Apte|Gadre|Bedekar|Ambekar|'
+'Abhyankar|Bapat|Barve|Bendre|Bhagwat|Bhave|Chitnis|Dandekar|Deo|Godbole|Joglekar|Karnik|Kelkar|'
+'Kshirsagar|Limaye|Mane|Marathe|Mhatre|Mohite|Nagarkar|Paranjpe|Patankar|Phatak|Ranade|Rane|Rege|'
+'Samant|Sathe|Sawant|Shinde|Vaidya|Vartak|Joshi'],
guj:['Bhavin Darshan Hitesh Chirag Parth Mihir Jatin Neel Jignesh Hemang Jayesh Ketan Paresh Mitesh Dhaval '
+'Jay Pratik Aditya Varun Pranav Nikhil Sameer Nilesh Sunil Vishal Rajendra Jitendra Devendra Umesh '
+'Chintan Dhruvil Jainam Jash Kalpesh Keval Krunal Malhar Manan Nirav Pinakin Rushabh Saumil Urvish '
+'Vatsal Viral Bhavesh Dipesh Hiren Kamlesh Mehul Mukesh Nimesh',
'Mehta|Shah|Parikh|Doshi|Amin|Chokshi|Dave|Panchal|Shroff|Vora|Zaveri|Trivedi|Bhatt|Thakkar|Solanki|'
+'Rathod|Vaghela|Makwana|Sanghavi|Kapadia|Gajjar|Barot|Dalal|Jhaveri|Nanavati|Kothari|Lakhani|Majithia|'
+'Sutaria|Vasavada|Bhavsar|Kansara'],
south:['Pradeep Anand Sujith Gokul Kishore Raghu Shyam Sudheer Venu Ajith Abhilash Jagadish Senthil Murali '
+'Ramesh Lokesh Aditya Pranav Nikhil Varun Arjun Anirudh Arun Balaji Bharath Dinesh Ganesh Hari Jagan '
+'Madhavan Prasanna Rajiv Sarath Satish Siva Srinivas Sundar Suresh Vasanth Vinod Harish Mahesh Ravi '
+'Anantha Bhaskaran Chandrasekhar Gopal Jayaram Mohan Narayanan Padmanabhan Rajan Rajkumar Sekhar '
+'Sridhar Unni Venkat Sreejith',
'Iyer|Nair|Rao|Pillai|Hegde|Raghavan|Krishnamurthy|Subramaniam|Venkataraman|Raman|Naidu|Gowda|Hebbar|'
+'Kini|Pai|Shenoy|Chandran|Iyengar|Kannan|Mani|Murthy|Nambiar|Panicker|Ranganathan|Rangarajan|Reddy|'
+'Seshadri|Sundaram|Swaminathan|Vasudevan|Chettiar|Kurup|Nayar'],
kchr:['Jacob Thomas Joseph Mathew Abraham Jose Jobin Jithin Tinu Binu Shibu'
+' Ajo Biju Febin Jaison Jomon Libin Reji Saji Tom Bibin Jibin',
'Varghese|Kurian|Chacko|Kuruvilla|Cherian|Ninan|Oommen|'
+'Eapen|Itty|Kallarackal|Mammen|Pothen|Punnoose|Tharakan|Vadakkan']
},
srilanka:{
sin:['Kasun Dinesh Charitha Lasantha Nuwan Thenuka Pasindu Sahan Isuru Chathura Dhanushka Ashan Lakshan '
+'Nimesh Sumudu Buddhika Chamara Eranga Gayan Hasitha Indika Janaka Kalana Nadeesha Oshada Ravindu '
+'Sachith Tharaka Udara Viraj Yasas Anuradha Bimal Chanaka Dulaj Gihan Harsha Jeewan Kavinda Madushan '
+'Nalin Pubudu Rasika Tharindu Upul Vishwa Ashen Dasun Hiran Kalindu Milinda Nipun Pramod Ruwan '
+'Sanjaya Thilina Yohan Asanka Dilan Heshan Akila Amila Avishka Chandana Damith Kamindu Malinda Minod '
+'Nishan Oshan Ramesh Roshan Sadeera Sandun Sudeepa Tissa Vimukthi Chamath Gamini Kanishka Lakshitha '
+'Nuwanidu Pulina Sandaru Tharusha Vihanga Yasiru Dushmantha Sameera Uditha'
+' Chaminda Duminda Gayantha Hashan Kalpa Madura Manoj Nalaka Nilan Roshen Saman Sujeewa Vidura Chinthaka Dulip Harshana Jagath Nadun Sampath Thusitha Viduranga Chathuranga Dinuka Gimhan Kavishka Malith Navod Pasan Randika Sahas Sithum Tharuka Vinura Yeshan',
'*'],
tam:['Kumaran Senthuran Nirmalan Thayalan Pathmanathan Vimalraj Ragavan Anushan Mathusan Thanushan Kajan '
+'Sajeevan Prashanth Dharshan Gajan Jathushan Kirushan Mayooran Niroshan Pirashanth Rajeevan Sathees '
+'Sivakumar Thushanthan Yathusan'
+' Aravinthan Balamurali Gowtham Kanthan Manoharan Nithushan Prasanthan Ragulan Sanjeevan Thanojan Tharshan Uthayan Vasanthan Vithushan Kirubakaran Sujeevan Mathavan Ranjan Suthan Kishanth Pirathap Jeyanthan Kugan',
'Arulampalam|Navaratnam|Rajasingham|Selvarajah|Thambiah|Thurairajah|Yogarajah|Sinnathamby|Sabaratnam|'
+'Kanagaratnam|Ponnambalam|Sivalingam|Kandiah|Nadarajah|Shanmugam|Thevarajah|Visvanathan|Ratnasingham|'
+'Balasingham|Jeyaratnam|Mahendran|Paramanathan|Rasiah|Selvanayagam|Somasundaram|Velupillai|Yoganathan|Puvanendran|Chelliah|Thambirajah'],
bur:['Russel Rodney Clive Noel Basil Malcolm Dion Desmond Lionel Gerard Errol Hilton Trevor Graham Brian '
+'Geoffrey Lorenz Mervyn Percival Reginald Vernon Hubert Christopher'
+' Anton Carl Cecil Conrad Darrell Derrick Douglas Edwin Frederick Gordon Harold Ivor Kenneth Lloyd Maurice Neville Oswald Rex Roland Stanley Terrence Wilfred',
'Ludowyke|Jansz|Kelaart|Spittel|Gratiaen|Schokman|Anthonisz|de Kretser|Bartholomeusz|Ebert|Koch|'
+'Ohlmus|Poulier|Toussaint|Vanderwall|Wambeek|Foenander|Loos|'
+'Altendorff|Beling|Jonklaas|Keegel|Leembruggen|Meerwald|Raffel|Siebel|Woutersz|Zybrandts']
},
bangladesh:{
mus:['Nayeem Rakib Tariq Jahid Mahfuz Anwar Arif Rafiq Imran Tanvir Sohel Rubel Shamim Nazmul Farhan Mizan '
+'Nabil Labib Fardin Rifat Shuvo Rony Emon Tushar Mithun Sumon Polash Shimul Jewel Robin Tuhin Faisal '
+'Fahim Nafis Nasif Wasif Zubair Ehsan Omi Udoy Yamin Zawad Kawsar Kaiser Liakat Ovi Ishmam Parvez '
+'Biplob Babul Monir Kamal Jamil Helal Dulal Pavel Rasel Chinmoy Ekram Bashar Delwar Enamul Firoz '
+'Hridoy Jubair Abir Asif Badhon Habib Masud Mehedi Mostafa Naim Nurul Rakibul Rashed Rezaul Sabbir '
+'Saiful Shafiul Shahadat Shakil Shoriful Sohag Taskin Towhid Yasin Zakir Ariful Azizul Iftekhar '
+'Kamrul Khaled Mahmudul Mohsin Nayan Rafsan Rezwan Saddam Shahin'
+' Ashiq Fahad Jisan Rumman Tasin Zisan Apu Fuad Imon Jony Raihan Rakin Shohan Tanim Tonmoy Rafi Sajid',
'*'],
hin:['Pritom Sajal Animesh Arup Dipankar Partha Sudip Sanjib Tapash Uttam Shuvro Dipto Sumit Pallab Ratan '
+'Joy Hiron Prosenjit Anup Bikash Biswajit Debashis Dipak Gautam Niloy Rajib Sanjoy Shyamal Tapan '
+'Utpal Ashim Gopal Kanai Nirmal Pintu Sujan Bappi'
+' Kaushik Sukanta Tarun',
'Pal|Dey|Saha|Roy|Ghosh|Bose|Datta|Halder|Mitra|Nath|Shil|Bhowmik|Karmakar|Debnath|Shaha|Sinha|'
+'Purkayastha|Kundu|Nandy|Banik|Basak|Bhadra|Chanda|Deb|Dhar|Golder|Guha|Kar|Lahiri|Malakar|Mandal|'
+'Podder|Rakshit|Sutradhar|Bairagi|Baidya|Ghosal|Paul|Shome|Barua|'
+'Acharya|Adhikary|Bhattacharjee|Mohanta|Ray|Sen|Sengupta|Ghatak|Mallick|Nag|Sanyal|Som|Sur|Dasgupta|Mukherjee'],
ind:['Aung Kyaw Mong Pulak Kiron Shanti Prodip Rabin Supriyo Jyotirmoy Lakhan Albert Ronald Bodhi Jyoti '
+'Bijoy Dipayan Mrinal Prashanta Sudarshan Hla Maung Thowai',
'Chakma|Marma|Tripura|Tanchangya|Bawm|Sangma|Hajong|Tudu|Hasda|Mardi|Kisku|Hembrom|'
+'Murmu|Soren|Marandi|Khiyang|Mro|Lushai|Rakhaine'],
chr:['Peter Anthony Francis Albert Patrick Jerome Robin Gilbert Bernard Dominic Lawrence Michael Augustine '
+'Benedict Edward Jacob Joseph Simon Stephen Thomas'
+' Christopher Daniel Felix Mahbub Paul',
'Rozario|Gomes|Costa|Corraya|Gonsalves|Palma|Rebeiro|Baroi|Cruze|'
+'D\'Costa|Gomez|Rodrigues|D\'Rozario']
},
aus_nz:{
anglo:['Brodie Kobi Mitch Jarrod Hayden Conor Blake Rhys Lachie Darcy Travis Beau Nathan Cameron Jed Toby '
+'Riley Bailey Cooper Fletcher Harley Jackson Kane Liam Mason Noah Oscar Paddy Quade Reece Sam Tyson '
+'Zac Angus Bodhi Connor Dylan Ethan Flynn Hunter Izaak Jai Kobe Lincoln Hamish Jarrah Benji Callan '
+'Dane Fraser Gus Hudson Kieran Lockie Mackenzie Aiden Archer Billy Brayden Bryce Caleb Charlie Clancy '
+'Damien Declan Elliot Finn Harrison Isaac Jake Jesse Jordan Kai Luke Max Nate Ollie Ryder Sean Seb '
+'Shane Tyler Xavier Zane Lachlan Will Tom Matt'
+' Ashton Blair Bradley Cody Heath Kurt Lance Ricky Scott Troy Wade',
'*'],
mao:['Tane Wiremu Hemi Matiu Nikau Rawiri Tama Kahu Manaia Taine Tipene Ari Ihaia Hone Pita Mikaere '
+'Hamiora Rewi Whetu Kauri Kane Tyson Dane Jarrod Conor Anaru Eruera Hamuera Hirini Hohepa Paora '
+'Petera Raniera Rua Heta Hoani Ngahiwi Pou Waata Tui'
+' Haare Hemana Matiaha Tawhiri Waka Whiti Rongo Manaaki',
'Tamihana|Ngata|Rangi|Parata|Moana|Aperahama|Hohaia|Karaka|Mahuika|Ngarimu|Paewai|Rewiti|Tawhai|'
+'Tuhiwai|Waaka|Wihongi|Henare|Kereama|Maihi|Nikora|Poutama|Ruatapu|Tamati|Hapeta|Hata|Herewini|Hiroti|'
+'Hura|Iwikau|Kaiha|Karena|Katene|Kawana|Kingi|Kopua|Mako|Manihera|Matene|Mitai|Morehu|Ngapo|Ngatai|'
+'Ngawati|Paki|Potae|Rakena|Rata|Rihari|Ruka|Tahana|Taiaroa|Takerei|Tamatea|Tautahi|Toki|Tomoana|Tumai|'
+'Wineera|Witehira|Whaanga'],
arb:['Elias Charbel Tony Michael Fadi Rami Ziad Elie Jad Karim Nabil Samir Joseph Antoine'
+' Bassam Georges Marwan Nassim Wassim Ghassan Bilal',
'Nassar|Haddad|Khoury|Najjar|Hanna|Rahme|Saad|Yassine|'
+'Abboud|Azzi|Daher|Fakhoury|Karam|Salameh|Tannous'],
viet:['Minh Duc Hoang Tuan Vinh Bao Khoa Kevin Tony Andy Danny Jimmy'
+' Anh Hieu Hung Long Nam Phong Quang Thanh Trung Viet',
'Nguyen|Tran|Pham|Le|Huynh|Phan|Dang|Bui|Truong|'
+'Do|Ho|Ngo|Vo|Vu|Duong|Ly'],
chi:['Wei Jun Eric Kevin Henry Jimmy Danny Andy Tony'
+' Alan Brian Calvin Desmond Felix Hao Ken Ming Raymond Simon Victor Yi',
'Wong|Lam|Chan|Cheng|Lin|'
+'Chow|Leung|Li|Ng|Tan|Yip|Zhou|Kwok'],
ton:['Sione Tevita Viliami Siaosi Semisi Malakai Isileli Feleti Siosaia Taniela Tomasi'
+' Aisea Sitani Soane Toni Uasi',
'Fifita|Latu|Moala|Pulu|Taufa|Tuipulotu|Havili|Mafi|Naufahu|Taione|Fonua|'
+'Hufanga|Kata|Lolohea|Mahe|Vake|Kioa'],
sam:['Iosefa Tavita Falaniko Lotu Sefo Manu Vaea Fetu Lolo Uili'
+' Alapati Ioane Lealofi Mikaele Ropati Toa Pele',
'Fonoti|Leota|Mapusua|Matagi|Vaifale|Aumua|Lemalu|Afamasaga|Faleolo|Fuimaono|'
+'Leiataua|Masoe|Seiuli|Sapolu|Toleafoa'],
gre:['Nick Con Steve Peter Andreas Dimitri Christos Giorgos Stavros Nikos Paul Michael'
+' Alexandros Angelos Costas Dimitrios Harry Jim Kosta Manny Spiro Yianni',
'Andreou|Georgiou|Kyriakou|Papadopoulos|Demetriou|Christodoulou|'
+'Alexopoulos|Constantinou|Dimopoulos|Karras|Nikolaidis|Panagiotou|Stavrou|Vlahos'],
ita:['Luca Marco Matteo Salvatore Vince Angelo Frank Tony Joe Anthony Daniel Michael Paul Nick Steve Peter'
+' Adriano Carlo Dino Enzo Gino Massimo Rocco Silvio Vito',
'de Luca|Ferraro|Lombardo|Rinaldi|Romano|Santoro|Vitale|Marino|Esposito|Russo|Colombo|Greco|Bianchi|'
+'Bruno|Caruso|Conti|De Santis|Fontana|Galli|Mancuso|Ricci']
},
caribbean:{
afro:['Delroy Andre Kirk Jermaine Nikolai Romario Marlon Tevin Keon Dwayne Akeem Shamar Jaden Kavem Odean '
+'Leroy Ackeem Brandon Carlton Dalton Everton Fitzroy Garfield Horace Ishmael Junior Kemar Lennox Marcus '
+'Nathaniel Orlando Patrick Quinton Rawle Sheldon Tremaine Vaughn Winston Xavier Yannick Zion Alvin '
+'Bertrand Cleon Desmond Elroy Floyd Glenroy Hayden Jomel Kyle Lancelot Mervyn Neville Omari Percival '
+'Rondell Terrence Uriah Vernon Wendell Yohance Adrian Barrington Cecil Clyde Colin Curtis Devon '
+'Donovan Earl Elvis Errol Fabian Gavin Hilton Jason Javon Jerome Kadeem Keron Kevon Kimani Lyndon '
+'Marvin Nehemiah Oneil Otis Ricardo Royston Shannon Tarique Tyrone Wavell Denroy'
+' Akil Andrel Christon Derron Dexter Dwight Elton Everald Gidron Jahmar Jeremiah Keegan Kemol Kenroy Kevlon Kirstan Leon Miles Nkrumah Orlanzo Raymon Renaldo Rivaldo Romel Ronsford Rashad Sherwin Tion Tyrell Vasbert Wesley Carlos Damion Delano Dorian Garvin Jamar Kerwin Marcellus Nigel Ottis Shane Steffon',
'*'],
indo:['Anil Ravi Vishal Navin Rayad Shiraz Rajindra Vikash Dinesh Rakesh Mahendra Kamal Nazim Rohan Devin '
+'Amit Ashwin Gajanand Harrinarine Khemraj Navindra Rabindra Ramesh Suresh Vishnu Deoraj Sachin Jason '
+'Kevin Ramnaresh Sewnarine Vijay'
+' Aneil Anand Avinash Darshan Indar Kamesh Lalchan Madan Mukesh Nandlal Parmanand Premnath Rajendra Ramdeo Ravindra Rishi Sanjay Satish Sudesh Surendra Tilak Trilochan Umesh Veerendra Vinod Chaitram Dharamraj Jagdeo Amrit Bhola Deepak Seenath Hardat Khemchand Lochan',
'Ramkissoon|Persaud|Bacchus|Baksh|Jaggernauth|Mohabir|Rambarran|Seepersad|Sookdeo|Dookhan|Bisram|'
+'Budhoo|Doodnauth|Gajadhar|Hardeen|Jagnarine|Kissoon|Lalbachan|Mangru|Nauth|Ramnath|Ramoutar|Ramroop|'
+'Rooplal|Sukhdeo|Surujbally|Lalla|Ramsaran|Rampersad|Beharry|Boodram|Dyal|Harripersad|Jagessar|Maraj|'
+'Moonsammy|Ramsingh|Sookram|Balgobin']
},
usa:{
anglo:['Chad Brodie Tanner Cody Hunter Marcus Kyle Aaron Colton Austin Blake Carter Dalton Easton Garrett '
+'Hayes Logan Noel Owen Parker Quentin Rhett Tucker Wyatt Zach Camden Brady Bryce Caleb Chase Clay '
+'Cole Dawson Dustin Grady Grant Jace Jake Jared Jordan Kurt Landon Lane Mason Nolan Preston Reid '
+'Ryder Shane Spencer Travis Trent Troy Weston Wade Bryson Brock Cooper Ty Wesley Alex Bradley Brent '
+'Brody Cormac Colby Connor Corbin Dakota Dean Drew Dylan Eli Evan Gavin Graham Griffin Hank Holden '
+'Jackson Jesse Josh Kaden Keith Kirk Lance Levi Luke Matt Max Nate Nick Pierce Quinn Ross Russell '
+'Scott Seth Tate Todd Trey Tristan Tyler Zane Beau Colt Knox',
'*'],
his:['Fernando Gabriel Hector Luis Mateo Xavier Javier Alejandro Rafael Andres Eduardo Jorge Ricardo '
+'Sergio Adrian Julio Oscar Ruben Cesar Emilio Angel Alberto Alfredo Armando Carlos Diego Enrique '
+'Esteban Felipe Francisco Gustavo Ignacio Joaquin Lorenzo Manuel Marco Miguel Pablo Ramon Raul '
+'Roberto Santiago Tomas Victor Adan Alonso Arturo Bernardo Cristian Emmanuel Fabian Gerardo Guillermo '
+'Hugo Ivan Jaime Julian Leonardo Marcos Mauricio Nicolas Octavio Rodrigo Salvador Saul Vicente',
'Ramirez|Delgado|Moreno|Castellano|Quintero|Sandoval|Valdez|Castillo|Ortega|Rivera|Reyes|Acosta|'
+'Aguilar|Alvarado|Beltran|Cabrera|Cardenas|Cervantes|Contreras|Espinoza|Fuentes|Gallegos|Guerrero|'
+'Ibarra|Juarez|Lozano|Maldonado|Medina|Mejia|Navarro|Orozco|Pacheco|Padilla|Quintana|Rosales|Salazar|'
+'Serrano|Solis|Trevino|Velasquez|Zamora'],
afm:['Jaylen Jalen Kendrick Malik Marcus Dante Andre Desmond Elijah Isaiah Jamal Xavier Darnell Terrell '
+'Cedric Trevon Darius Jerome Reggie Maurice Damon Corey Antoine Cornell DeShawn Jamar Lamar Marquis '
+'Quincy Rashad Terrance Tyrell Cortez DeMarcus Jabari Javon Kareem Keshawn Malcolm Rodney Tyrone',
'Brooks|Booker|Carver|Dorsey|Gaines|Hairston|Jefferson|Lattimore|Mayfield|McGee|Pettaway|Rollins|'
+'Tolliver|Woodard|Bynum|Gaither|Holloway|Spruill|Mabry|Cofield|Ivory'],
sas:['Dev Nikhil Raj Sanjay Ravi Akshay Arjun Dhruv Ishaan Karan Rohan Varun Vikram Abhi Neel Pranav Samir '
+'Anish Kunal Ronak Milan Aditya Ajay Ankur Deepak Gautam Harsh Jay Kiran Manish Vikas Vivek Rishi '
+'Sameer Suraj Tanay Tejas Vinay Arnav Advait Krish Nakul',
'Parekh|Desai|Shah|Kothari|Acharya|Bhatia|Dalal|Jhaveri|Kapadia|Mehrotra|Nanavati|Oza|Rajput|Sanghvi|'
+'Thakkar|Vyas|Agrawal|Kamdar|Vakil|Bhakta|Dhanani|Ganatra|Hirani|Karia|Lalani|Majmudar|Sachdev|Vasani'],
mus:['Ali Faisal Hamza Omar Tariq Adnan Zaid Ayaan Hassan Mustafa Rayyan Salman Usman Yusuf Zayd'
+' Adil Nihal Waleed Zain Faraz',
'Siddiqi|Hashemi|Nazari|Zayed|Mansour|Chaudhry|Lodhi|Rahimi|Durrani|Bukhari|'
+'Ansari|Farooqui|Haidari|Jafri|Qureshi'],
arb:['George Michael Tony Fadi Rami Nadim Charbel Elie Fouad Ghassan Hadi Jad Karim Nabil Samer Tarek Wael '
+'Ziad'
+' Bassam Marwan Wassim',
'Haddad|Khoury|Tannous|Abboud|Azar|Karam|Shadid|'
+'Daher|Fakhoury|Nassar|Salameh|Saliba|Zogby'],
yor:['Tunde Femi Segun Babajide Olu Oluwaseun Tobi Adebola Bamidele Dayo Folarin Kunle Sola Tayo Abiodun'
+' Adewale Ayodele Gbenga Kayode Olumide Seun Yemi',
'Oyelaran|Adeyemi|Bakare|Adebayo|Afolabi|Akande|Ogunleye|'
+'Adekunle|Afolayan|Ajayi|Balogun|Fashola|Ogunbanjo'],
igb:['Nnamdi Chidi Obinna Chinedu Ebuka Emeka Ikenna Kelechi Uche Chukwuemeka'
+' Chibuzo Ifeanyi Nonso Obi Uzoma Ekene Chidera',
'Okafor|Chukwu|Eze|Nwosu|Okonkwo|Ekwueme|Nnaji|Okoro|'
+'Anyanwu|Ibe|Nnadi|Okeke|Onyeka|Uzor'],
akan:['Kwame Kofi Yaw Kwabena Kojo Kwesi Nana Ekow Kobina'
+' Kwaku Kwadwo Kwasi Fiifi Kweku Paa',
'Agyeman|Boateng|Mensah|Owusu|Asante|Danso|Gyamfi|Osei|Yeboah|'
+'Acheampong|Amoah|Appiah|Darko|Frimpong|Ofori|Sarpong'],
wafr:['Mamadou Abdou Ousmane Sekou Moussa Ibrahima Cheikh Amadou Lamine Boubacar'
+' Aliou Demba Modou Pape Samba Tidiane',
'Diallo|Fofana|Kamara|Ndiaye|Traore|Sow|Keita|Cisse|'
+'Ba|Camara|Coulibaly|Diop|Faye|Mbaye|Sylla'],
eth:['Dawit Tesfaye Bereket Yohannes Abel Henok Tewodros Yonas Biniam Kidus'
+' Dagim Fasil Kaleb Nahom Robel Yared Bruk',
'Abebe|Desta|Gebre|Tadesse|Wolde|Alemu|Girma|Kebede|Mulugeta|'
+'Asfaw|Bekele|Haile|Mekonnen|Negash|Worku'],
jpn:['Kenji Hiro Takeshi Ken Kyle Brandon Kevin Ryan Justin Daniel Andrew Sean'
+' Daisuke Haruto Kenta Kota Riku Shota Sora Taro Yuto',
'Yamamoto|Ishikawa|Nakamura|Hayashi|Kobayashi|Matsuda|Watanabe|'
+'Fujita|Inoue|Kato|Mori|Saito|Suzuki|Takahashi|Tanaka'],
chi:['Wei Jun Kai Kevin Brian Eric Ryan Justin Steven Tommy Andrew Daniel Jason Patrick Ray Victor'
+' Alan Calvin Hao Ming Peter Raymond Vincent',
'Chen|Chang|Huang|Liu|Wu|Yang|Zhang|'
+'Ho|Lu|Ma|Sun|Tang|Zhao|Zhou']
}
};
var NAME_MIX=0.04;





var COMIC_SURNAMES=['Brisket','Fudge','Gotobed','Sprockett','Clutterbuck','Higginbottom',
'Shufflebottom','Sowerbutts','Ramsbottom','Winterbottom','Cheeseman','Scattergood','Gubbins','Plimsoll',
'Pinchbeck','Thistlethwaite','Fazackerley','Leatherbarrow','Merryweather','Lambkin','Peabody','Wigglesworth',
'Burdock','Popplewell','Kitchingman','Haddock','Pocket',
'Quibble','Tidy','Vetch','Wimble','Budge','Fennel','Gribble','Mould','Nettle','Thimble','Gammon','Hinge',
'Gumm','Hovis','Nobbs','Trundle','Cushion','Earwaker','Loosemore','Grimble'];
var COMIC_KEY={};
(function(){

var TW=[['son','sun'],['er','ar'],['ey','ay'],['ton','tun'],['ie','y'],['an','un'],['ell','elle'],['ck','k'],['ll','l']];
var SW={a:'o',e:'i',i:'e',o:'a',u:'o'};
COMIC_SURNAMES.forEach(function(s){
var l=s.toLowerCase(),i;
COMIC_KEY[l]=1;
for(i=0;i<TW.length;i++)if(l.length>TW[i][0].length+2&&l.slice(-TW[i][0].length)===TW[i][0])COMIC_KEY[l.slice(0,-TW[i][0].length)+TW[i][1]]=1;
for(i=1;i<l.length-1;i++)if(SW[l.charAt(i)])COMIC_KEY[l.slice(0,i)+SW[l.charAt(i)]+l.slice(i+1)]=1;
});
})();

function isComic(name){var p=String(name||'').trim().split(/\s+/);return!!COMIC_KEY[String(p[p.length-1]||'').toLowerCase()];}
(function(){
Object.keys(NAME_COMMUNITIES).forEach(function(id){
var pool=NAMES[id],C=NAME_COMMUNITIES[id],byLast={},first={},firstIdx={},rest=null;
Object.keys(C).forEach(function(c){
first[c]=C[c][0].split(' ');
firstIdx[c]=first[c].map(function(f){return pool.first.indexOf(f);});
if(C[c][1]==='*')rest=c;else C[c][1].split('|').forEach(function(l){byLast[l]=c;});
});
if(rest)pool.last.forEach(function(l){if(!byLast[l])byLast[l]=rest;});
pool.comm={byLast:byLast,first:first,firstIdx:firstIdx};
});
})();


function firstFor(pool,last,rng){
var C=pool&&pool.comm,c=C?C.byLast[last]:null;
var list=C&&rng()>=NAME_MIX&&c?C.first[c]:pool.first;
return list[farFrom(list,Math.floor(rng()*list.length),last)];
}

function firstIndexFor(pool,last,rng){
var C=pool&&pool.comm,c=C?C.byLast[last]:null;
var list=C&&rng()>=NAME_MIX&&c?C.firstIdx[c]:null;
if(!list)return farFrom(pool.first,Math.floor(rng()*pool.first.length),last);
var k=Math.floor(rng()*list.length);
for(var i=0;i<list.length&&nearName(pool.first[list[(k+i)%list.length]],last);i++){}
return list[(k+(i<list.length?i:0))%list.length];
}








var NAMES_W={
suburban:{
first:('Sharon Brenda Trudy Denise Pam Linda Gail Doreen Bev Tina Jodie Pauline Carol Julie Maureen Stacey Janet Sandra '
+'Lesley Maxine Shirley Rhonda Mavis Beryl Leanne Yvette Glenda Marjorie Cheryl Gladys Valerie Yvonne Lorraine Debbie '
+'Phyllis Hilary Tabitha Saffron Imogen Pippa Jean Margaret Wendy Dawn Jackie Tracey Kerry Mandy Gaynor Elaine Irene '
+'Hazel Muriel Joyce Sylvia Vera Edna Dot Rita Hilda Ethel Norma Bernice Jill Gillian Lynne Kirsty Shelley Tanya Sheila '
+'Marion Avril Moira Rosemary Daphne Freda Winifred').split(' ')
},
southafrica:{
first:('Annelie Marelize Elmarie Liezel Riana Anri Elsabe Hanlie Ilse Karlien Lizelle Mariska Ronel Sunette Wilma '
+'Chantelle Estelle Juanita Magda Mariette Thandeka Nomvula Zanele Lindiwe Nokuthula Sibongile Nompumelelo Thandiwe '
+'Nosipho Zodwa Hlengiwe Nokwanda Zinhle Nomsa Palesa Lerato Dineo Nthabiseng Masego Bontle Kelebogile Dikeledi '
+'Mamello Puleng Lineo Keitumetso Naledi Rotondwa Livhuwani Mihloti Khensani Tinyiko Kayla Megan Tarryn Candice '
+'Bianca Nicole Kirsten Courtney Robyn Bronwyn Belinda Natasha Nazeema Shireen Tasneem Zulfa Soraya Desiree Charmaine '
+'Lucinda Kamini Prenisha Kerisha Reshma Nalini Ines Joana Filipa').split(' '),
comm:{
afr:'Annelie Marelize Elmarie Liezel Riana Anri Elsabe Hanlie Ilse Karlien Lizelle Mariska Ronel Sunette Wilma '
+'Antoinette Alida Bettie Chantelle Elize Estelle Hester Inge Juanita Karien Lindie Magda Marlize Mariette Martie '
+'Nelmarie Petro Rentia Retha Riette Rolene Sanet Santie Suzaan Tersia Wilna Zelda Marike Annemarie Christelle '
+'Danelle Elana Jana Lize Mienkie Nellie Rina Sonja Talita Anel Ansie Corlia Elsie',
eng:'Kayla Megan Tarryn Candice Bianca Nicole Kirsten Courtney Jade Lauren Kelly Robyn Leigh Natasha Gemma Bronwyn '
+'Shelley Tanya Lisa Michelle Samantha Kim Belinda Lindsay Claire Jenna Caitlin Erin Paige Taryn Tracy Kirsty '
+'Lynette Sharlene Brigitte',
ngu:'Thandeka Nomvula Zanele Lindiwe Nokuthula Sibongile Nompumelelo Ntombi Thandiwe Nosipho Nonhlanhla Zodwa '
+'Busisiwe Hlengiwe Nandi Nokwanda Thobeka Zinhle Ntombifuthi Khanyisile Nomsa Ziyanda Siphokazi Nombuso '
+'Snenhlanhla Nolwazi Thembeka Phindile Gugu Zandile Ntsiki Nomalanga Thuli Nontobeko Zama Nosihle Mbali Londiwe '
+'Noluthando Nobuhle Simangele Nozipho Sindisiwe Thembi',
sot:'Palesa Lerato Dineo Nthabiseng Masego Bontle Kelebogile Dikeledi Mamello Nthati Puleng Lineo Keitumetso '
+'Matshidiso Mathapelo Kgalalelo Onalenna Naledi Tshidi Mmabatho Dimpho Mosidi Keneilwe Lebohang Mmathabo '
+'Nthabeleng Mpolokeng Seipati Reitumetso Masechaba Kedibone Ditebogo Rorisang Mmapula Botlhale Goitseone Gaone '
+'Kelello Tebello',
vt:'Rotondwa Phathutshedzo Livhuwani Mpfariseni Thilivhali Azwinndini Dakalo Masindi Khodani Mukondeleli '
+'Ntshengedzeni Pfarelo Vhonani Nyeleti Ntsakisi Hlamalani Mihloti Nsovo Tinyiko Khensani Tintswalo Basani '
+'Rhandzu Tsundzuka',
cape:'Nazeema Shireen Faranaaz Ruschda Tasneem Zulfa Nuraan Mymoena Gadija Raashida Shamila Soraya Wardah Zaida '
+'Rugaya Nasreen Mishka Ilhaam Desiree Natasha Ursula Bernadette Charmaine Lucinda Monique Chantal Raylene Shanaaz '
+'Wasiela Yumna Zaheera Leeana Melanie Natalie Priscilla Valencia Lizl Shanice Claudine',
ind:'Kamini Prenisha Kerisha Levashni Nirvasha Reshma Saloshni Sashni Thashni Yuvashni Deshnee Kamentha Leshni '
+'Melisha Nalini Pregashnee Rubeshni Selvie Shamala Tashlin Theshini Vanitha Kuveshni Prinola Nerisha Ashika '
+'Denisha Sureka Malini Rivona',
por:'Ana Sofia Ines Joana Beatriz Catarina Mariana Teresa Filipa Patricia Carla Paula Raquel Marta Sara Cristina '
+'Isabel Luisa Vanessa Claudia Daniela Leonor'
}
},
namibia:{
first:('Ndahafa Ndinelago Ndeshipanda Hilma Hileni Selma Saima Loide Aina Albertina Frieda Emilia Justina Aili Aune '
+'Magano Ndeyapo Twapewa Nelao Tuyeni Ndapandula Taimi Ndamona Ndilimeke Ottilie Lahja Helvi Rauna Saara Ida Bertha '
+'Johanna Kathrina Elfriede Mathilde Clementine Ernestine Paulina Magdalena Gertruida Magrieta Petronella Dorothea '
+'Susanna Inonge Namakau Mwangala Nalisa Namasiku Sepiso Liseli Romana Benedikta Scholastika Cecilia Ursula Gisela '
+'Heike Ingrid Karin Renate Sabine Ulrike Birgit Dagmar Elke Annelie Marelize Elmarie Liezel Riana Hanlie Karlien '
+'Mariska Ronel Sunette').split(' '),
comm:{
owa:'Ndahafa Ndinelago Ndeshipanda Hilma Hileni Selma Saima Loide Aina Albertina Frieda Emilia Justina Aili Aune '
+'Hilja Magano Ndeyapo Twapewa Nelao Tuyeni Ndapandula Taimi Martha Rachel Monika Ndamona Ndilimeke Ndeshihafela '
+'Ottilie Fiina Lahja Kaarina Helvi Eva Ester Lydia Rauna Saara Viktoria Wilhelmina',
her:'Ida Hilda Bertha Rosa Johanna Kathrina Elfriede Mathilde Clementine Ernestine Paulina Esther Magdalena Rebekka '
+'Bernadine Alfrieda Wilhelmine Josefine Olga Emma Amalia Kornelia Hedwig Auguste',
nam:'Gertruida Magrieta Sara Lena Anna Dorothea Christina Katrina Johanna Martha Regina Hilda Petronella Lea Rosalia '
+'Selma Bertha Elfriede Paulina Augustina Juliana Veronika Agnes Rebekka Susanna',
kav:'Inonge Namakau Mwangala Nalisa Namasiku Mbololwa Sepiso Liseli Romana Benedikta Scholastika Clementina Cecilia '
+'Agnes Regina Euphrasia Theresia Rosalia Petronella Valeria Hildegard Bernadette Marcelina Constantia',
ger:'Ursula Gisela Heike Ingrid Karin Monika Renate Sabine Ulrike Birgit Brigitte Dagmar Elke Gudrun Hannelore Helga '
+'Ilse Jutta Kerstin Anke Antje Silke Svenja Wiebke Bettina Christa Doris Edeltraud Gerlinde Gertrud Heidrun '
+'Irmgard Liesel Marlies Petra Roswitha Sieglinde Susanne Ute Waltraud Annika Friederike Katrin Maren',
afr:'Annelie Marelize Elmarie Liezel Riana Anri Elsabe Hanlie Ilse Karlien Lizelle Mariska Ronel Sunette Wilma '
+'Antoinette Chantelle Elize Estelle Hester Juanita Karien Lindie Magda Marlize Mariette Nelmarie Petro Retha '
+'Rolene Sanet Santie Tersia Wilna Zelda Marike Christelle Danelle Elana Sonja'
}
},
zimbabwe:{
first:('Chiedza Rudo Tsitsi Rutendo Nyarai Tariro Fadzai Runyararo Shamiso Tanyaradzwa Ropafadzo Vongai Chipo Danai '
+'Ratidzo Netsai Kudzaishe Mazvita Sekai Muchaneta Chido Paidamoyo Memory Precious Patience Beauty Loveness Mercy '
+'Charity Privilege Nomathemba Sithandazile Nokuthula Sibongile Siphilisiwe Nomalanga Busisiwe Thembelihle Nobuhle '
+'Sukoluhle Simisani Lindiwe Ntombizodwa Sithembile Nqobile Zanele Duduzile Nomusa Fiona Lynne Moira Alison Gillian '
+'Jacqueline Joanne Karen Nicola Sally Bridget Caroline Janine Tessa').split(' '),
comm:{
sho:'Chiedza Rudo Tsitsi Rutendo Nyarai Tariro Fadzai Runyararo Shamiso Tanyaradzwa Ropafadzo Vongai Chipo Danai '
+'Rudairo Ratidzo Netsai Kudzaishe Nyengeterai Mazvita Sekai Muchaneta Chido Paidamoyo Tsitsidzashe Memory '
+'Precious Patience Beauty Loveness Mercy Charity Privilege Fortunate Rejoice Pelagia Ruvarashe',
nde:'Nomathemba Sithandazile Nokuthula Sibongile Nkosazana Siphilisiwe Nomalanga Busisiwe Thembelihle Nobuhle '
+'Sukoluhle Simisani Lindiwe Ntombizodwa Sithembile Nqobile Zanele Duduzile Nomusa Simangaliso Thandeka Memory '
+'Precious Patience Beauty Loveness Mercy Charity',
wht:'Fiona Lynne Moira Alison Gillian Jacqueline Joanne Karen Lesley Mandy Nicola Sally Tracey Wendy Bridget '
+'Caroline Debbie Diana Helen Janine Linda Pamela Tessa Belinda Carol Elaine'
}
},
british:{
first:('Harriet Imogen Philippa Rosalind Henrietta Araminta Clementine Felicity Georgina Jemima Letitia Lucinda Octavia '
+'Penelope Prudence Rosamund Tamsin Verity Arabella Cordelia Esme Florence Hermione Honor Ottoline Sybil Agatha '
+'Beatrice Cecily Hester Juliet Kitty Lavinia Marigold Matilda Ophelia Primrose Rowena Theodora Violet Clarissa '
+'Elspeth Hattie Millicent Nell Phoebe Romilly Annabel Constance Morag Eilidh Ishbel Catriona Mhairi Ailsa Lorna '
+'Morven Siobhan Aoife Niamh Saoirse Roisin Caoimhe Grainne Clodagh Sinead Fionnuala Nuala Deirdre Bethan Cerys '
+'Ffion Angharad Rhiannon Sian Eirlys Nerys Eleri Catrin Delyth').split(' '),
comm:{
eng:'Harriet Imogen Philippa Rosalind Henrietta Araminta Clementine Felicity Georgina Jemima Letitia Lucinda Octavia '
+'Penelope Prudence Rosamund Tamsin Verity Arabella Cordelia Delphine Esme Florence Gwendolen Hermione Honor '
+'Ottoline Perdita Rosalie Sybil Thomasina Agatha Beatrice Cecily Dorothea Edwina Hester Juliet Kitty Lavinia '
+'Marigold Matilda Ophelia Primrose Rowena Theodora Violet Clarissa Elspeth Hattie Millicent Nell Phoebe Romilly '
+'Annabel Constance Tabitha Pippa Saffron Celia',
sco:'Morag Fiona Eilidh Kirsty Ishbel Catriona Mhairi Isla Ailsa Elspeth Iona Rhona Kirsteen Lorna Morven Seonaid '
+'Marsaili Euphemia Effie Jessie Agnes Mairi Flora Grizel Senga Wilma Jean Margo Elsie Ina Nessa Davina Lesley '
+'Gillian',
iri:'Siobhan Aoife Niamh Saoirse Roisin Caoimhe Grainne Clodagh Sinead Aisling Eimear Fionnuala Mairead Nuala '
+'Oonagh Deirdre Brid Eabha Meabh Sorcha Treasa Ailbhe Blathnaid Cliodhna Dearbhla Emer Laoise Muireann Sadhbh '
+'Ide Ita Peig Mairin Nora Kathleen Majella Eithne Gobnait',
wel:'Bethan Cerys Ffion Gwen Angharad Rhiannon Sian Nia Eirlys Carys Lowri Mererid Nerys Eleri Catrin Seren Heledd '
+'Llinos Delyth Elin Gwenllian Mali Nest Morfudd Olwen Branwen Dilys Glenys Myfanwy Tegwen Elen Haf Manon'
}
},
india:{
first:('Aditi Ananya Isha Kavya Meera Nandini Pallavi Riya Sakshi Tanvi Vrinda Aanchal Bhavna Charu Divya Garima Ishita '
+'Jahnavi Kritika Mansi Neha Nidhi Prachi Rashmi Shruti Tanya Urvashi Vidhi Yamini Avantika Aparna Bhumika Chhavi '
+'Diksha Himani Juhi Komal Sumathi Megha Namrata Payal Ritika Sanya Shalini Shweta Sonali Upasana Vaishali Jasleen '
+'Gurleen Simran Tavleen Debjani Paromita Rituparna Sohini Moumita Ketaki Madhura Rutuja Sayali Hetal Krupa Riddhi '
+'Kinjal Sejal Anitha Bhavana Kavitha Sangeetha Swathi Preethi Sindhu Annamma Sherin').split(' '),
comm:{
north:'Aditi Ananya Isha Kavya Meera Nandini Pallavi Riya Sakshi Tanvi Vrinda Aanchal Bhavna Charu Divya Garima '
+'Ishita Jahnavi Kritika Mansi Neha Nidhi Prachi Rashmi Shruti Tanya Urvashi Vidhi Yamini Ankita Aparna Bhumika '
+'Chhavi Diksha Himani Juhi Komal Lavanya Megha Namrata Payal Ritika Sanya Shalini Shweta Sonali Upasana Vaishali',
pun:'Jasleen Gurleen Prabhleen Navleen Tavleen Sukhleen Ravleen Simran Mehak Parneet Gurveen Jasveen Harveen '
+'Navkiran Aanchal Ishita Ritika Tanvi Kritika Sakshi Pallavi Bhavna Garima Neha Nidhi Rashmi Shruti Nikita '
+'Vandana Monika Anjali Sonal Shilpa Amrita',
east:'Ahana Barnali Debjani Ishani Mousumi Paromita Rituparna Sanchita Sohini Srabanti Tanushree Moumita Payel '
+'Poulomi Rupsha Sreoshi Sharmila Aparajita Rimjhim Tithi Jhilik Debolina Ishita Chandrima Mohua Nandini Trisha '
+'Urmi Pritha Arpita Damayanti Kakoli Malobika Oindrila Piyali Rupa Sayantani Sutapa Tanima Upasana Bidisha',
mar:'Ketaki Madhura Mrunal Revati Rutuja Sayali Shalaka Tejaswini Manasi Pranali Ruchira Sanika Shruti Ashwini '
+'Bhagyashree Deepali Gargi Hemangi Janhavi Kalyani Mrinmayee Nupur Pradnya Rajashree Smita Sonali Swapnali '
+'Trupti Urmila Varsha Yogita Amruta Aboli Kimaya Mugdha Isha Prajakta Shubhangi Supriya Vrushali Anagha Chaitali',
guj:'Hetal Krupa Mitali Nidhi Pinal Riddhi Urvi Vidhi Zalak Bhavika Dhara Foram Hiral Jinal Kinjal Komal Mansi '
+'Nirali Palak Rupal Sejal Shital Toral Trupti Vaishali Bijal Darshana Ekta Falguni Hemali Jagruti Khushbu Minal '
+'Nikita Payal Rachana Unnati Vrunda Avni Dhwani Grishma Jigna Kruti Mona Prachi Sonal',
south:'Anitha Bhavana Chitra Deepa Haritha Indu Janani Kavitha Nirmala Padmini Revathi Sangeetha Saranya Shobha '
+'Sowmya Sudha Swathi Vidya Vijaya Aishwarya Akshaya Anjali Archana Bhuvana Divya Harini Keerthana Sumathi '
+'Malavika Nandhini Nithya Preethi Poornima Roopa Sandhya Sharanya Shwetha Sneha Sruthi Suganya Supriya Varsha '
+'Vineetha Jyothi Krithika Anusha Asha Hema Latha Manju Neela Rekha Usha Vasantha Rohini Sindhu',
kchr:'Annamma Aleyamma Mariamma Kunjamma Rosamma Sosamma Thresiamma Elizabeth Susan Sherin Shiny Jincy Jisha Bincy '
+'Tincy Linta Neethu Ancy Jilu Tessy Ammu Jessy Liji Mini Sheeba Rinu Nimmy Annie Rosy Merin Anju Ashly Jomol '
+'Dona Sona'
}
},
pakistan:{
first:('Hira Mahin Anum Bushra Farah Hina Kinza Laiba Maham Mehwish Rabia Saba Sadia Sumaira Uzma Zara Zoya Aleena '
+'Arooj Fiza Ghazala Huma Iram Nazia Rimsha Samina Shazia Sobia Tehmina Urooj Yumna Ayla Erum Faiza Madiha Mehreen '
+'Nimra Rida Saira Shiza Sundas Unaiza Warda Zunaira Aiman Alishba Sumbul Hania Sehar Natasha Ramsha Sabeen Shanza '
+'Afshan Durdana Gulnaz Kanwal Mahrukh Nageen Rukhsana Shabana Tabassum Yasmin').split(' ')
},
srilanka:{
first:('Dilrukshi Sanduni Tharushi Nethmi Sachini Dulani Hiruni Kaveesha Malsha Nimesha Piyumi Sewwandi Thilini '
+'Upeksha Vindya Yashodha Chathurika Dinithi Gayani Imesha Kumudini Lakmini Madhavi Nadeeka Nirosha Ruwini Sandamali '
+'Shehani Thakshila Uthpala Wasana Anoma Chandima Damayanthi Erandi Iresha Jeewani Kalpani Lasanthi Manel Nayomi '
+'Pabasara Ramani Shanika Thamara Udari Dharshini Nirojini Sajeetha Thanuja Thusyanthi Yalini Sinthuja Suganthy '
+'Charmaine Ingrid Loretta Marlene Noeline Vivienne').split(' '),
comm:{
sin:'Dilrukshi Sanduni Tharushi Nethmi Sachini Dulani Hiruni Kaveesha Malsha Nimesha Piyumi Rashmi Sewwandi Thilini '
+'Upeksha Vindya Yashodha Chathurika Dinithi Gayani Imesha Janani Kumudini Lakmini Madhavi Nadeeka Nirosha '
+'Pavithra Ruwini Sandamali Shehani Thakshila Uthpala Wasana Anoma Chandima Damayanthi Erandi Hemali Iresha '
+'Jeewani Kalpani Lasanthi Manel Nayomi Pabasara Ramani Sajeewani Shanika Thamara Udari',
tam:'Tharshika Dharshini Janani Nirojini Pirathiba Sajeetha Sharmila Thanuja Thusyanthi Vanitha Yalini Kavitha '
+'Keerthana Mathivathani Priyanthi Rajitha Sangeetha Sinthuja Suganthy Thivya Vijitha Anushiya Jeyanthy '
+'Kirushanthy Lavanya Mayuri Nivetha Sobana Tharani',
bur:'Rosemary Gillian Charmaine Daphne Ingrid Loretta Marlene Noeline Pamela Rhonda Shirley Vivienne Yvonne Audrey '
+'Beverley Corinne Delores Estelle Fiona Geraldine Jacqueline Lorraine Maureen Rochelle Sharmaine Trudy Ursula '
+'Valerie'
}
},
bangladesh:{
first:('Tahmina Nusrat Farzana Sharmin Rehana Shirin Lubna Mithila Nabila Nafisa Sadia Tasnim Tania Afroza Maliha '
+'Mahjabin Nazneen Rokeya Runa Sabrina Sumi Taslima Tanjila Zinia Anika Arifa Bristi Dilruba Faria Ishrat Lamia Mim '
+'Oishi Parvin Raisa Samia Shabnam Tahsin Urmi Afsana Ruksana Shahnaz Jesmin Moushumi Sumana Anindita Moumita Payel '
+'Rituparna Debjani Priyanka Arpita Shampa Shipra Jharna Rupali Sonali Juliana Monica Cecilia').split(' '),
comm:{
mus:'Tahmina Nusrat Farzana Sharmin Rehana Shirin Lubna Mithila Nabila Nafisa Sadia Tasnim Tania Afroza Maliha '
+'Mahjabin Nazneen Rokeya Runa Sabrina Sumi Taslima Tanjila Zinia Anika Arifa Bristi Dilruba Faria Ishrat Lamia '
+'Mim Nusaiba Oishi Parvin Raisa Samia Sanzida Shabnam Tahsin Urmi Afsana Ruksana Shahnaz Jesmin Moushumi',
hin:'Sumana Anindita Tanushree Moumita Payel Rituparna Sharmila Debjani Ishita Priyanka Arpita Shampa Shipra '
+'Mousumi Papiya Rina Shikha Sraboni Swapna Tumpa Bithi Chaity Dipa Jhuma Keya Lipi Mala Nupur Ranu Shila Tithi '
+'Urmila',
ind:'Jharna Rupali Sonali Shefali Banani Ruby Mina Shopna Moni Mathui Nuching Mraching Uching Juliana Agnes Rosalind '
+'Monica Pauline Regina Lucia Bernadette Sumi',
chr:'Juliana Rita Monica Agnes Cecilia Bernadette Margaret Rosaline Lucia Sylvia Pauline Veronica Angela Irene '
+'Florence Gloria Josephine Philomena Sandra Shefali Doly Lipika'
}
},
afghan:{
first:('Zarghona Nazanin Shabnam Mursal Palwasha Nilofar Roya Zarlasht Spogmai Gulalai Pashtana Wagma Zuhal Sadaf '
+'Lailuma Mahbooba Nargis Parwana Rahela Shakila Soraya Tamana Wazhma Yalda Zakia Breshna Durkhanai Gulnar Khatera '
+'Laila Mina Nadia Nilab Pari Rangina Sahar Shahla Tahmina Arezo Benafsha Farkhunda Jamila Masuda Nasrin Hosai Malalai '
+'Mahgul Shirin Sima Storai Zarmina Gulpari Freshteh Marjan Homa Shukufa').split(' ')
},
aus_nz:{
first:('Kiralee Chelsea Courtney Ebony Georgia Ashlyn Jessica Kirra Lauren Maddison Mikayla Brianna Bronte Caitlin '
+'Chloe Elise Imogen Jacinta Kiara Kristy Leah Madeleine Matilda Mia Naomi Olivia Paige Rebekah Sienna Skye Tegan '
+'Abbey Bridie Briony Carly Danielle Emily Holly Indi Isla Jaimee Kaitlyn Kayla Kelsey Lily Maddie Nikita Peta Renee '
+'Sally Shae Tayla Tess Annika Bree Casey Cassie Erin Gemma Jade Kirsten Libby Molly Nina Aroha Huia Kiri Ngaio '
+'Pania Mere Rania Nadine Linh Mai Mele Lagi Eleni Giulia').split(' '),
comm:{
anglo:'Kiralee Chelsea Courtney Ebony Georgia Hayley Jessica Kirra Lauren Maddison Mikayla Brianna Bronte Caitlin '
+'Chloe Elise Imogen Jacinta Kiara Kristy Leah Madeleine Matilda Mia Naomi Olivia Paige Rebekah Sienna Skye '
+'Tegan Abbey Bridie Briony Carly Danielle Emily Holly Indi Isla Jaimee Kaitlyn Kayla Kelsey Lily Maddie Nikita '
+'Peta Renee Sally Shae Tayla Tess Annika Bree Casey Cassie Erin Gemma Jade Kirsten Libby Molly Nina',
mao:'Aroha Huia Kiri Mere Ngaio Ngaire Rangimarie Hine Hinemoa Kahurangi Mihi Pania Rahera Atawhai Awhina Hana '
+'Hiria Horiana Kiriana Marama Ngahuia Ngaroma Ngawai Puawai Ramari Reremoana Riria Ripeka Tia Waimarie '
+'Ataahua Hinewai Mahina',
arb:'Rania Nadine Maya Lara Rima Layla Yasmine Dalia Hala Joelle Mireille Rita Carla Nathalie Christelle Celine '
+'Josiane Zeina Samar Grace Liliane Pascale Ghada Hiba Mona',
viet:'Linh Mai Lan Thao Huong Trang Ngoc Hanh Phuong Quynh Thu Van Hoa Nhung Diep Hien Tuyet Yen Kim Vy Tina Jenny '
+'Lisa Amy Vicky Cindy Helen',
chi:'Mei Ling Xiu Yan Hui Jing Fang Lily Grace Michelle Vivian Jenny Cindy Karen Amy Winnie Joyce Fiona Stella Iris',
ton:'Salote Mele Lesieli Losaline Seini Luseane Sela Talia Lupe Ofa Kalolaine Vika Siueni Akanesi Meleane Heilala '
+'Saane Lavinia Elenoa Vailea Pisila Ana',
sam:'Lagi Malia Sina Tusi Vaiola Talia Lupe Tina Masina Pua Salamasina Tausala Losaline Mareta Ruta Litia Seini '
+'Mele Ana Leilani',
gre:'Eleni Sophia Katerina Georgia Despina Dimitra Anastasia Penelope Irini Vasiliki Stella Angela Helen Voula '
+'Toula Effie Kiki Fotini Xanthe Zoe Roula Nikki Joanna Tina Chrysa Kalliopi Melina Theodora Chrissy',
ita:'Giulia Francesca Chiara Alessandra Valentina Gabriella Rosa Lucia Teresa Carmela Antonella Daniela Elena '
+'Federica Giovanna Isabella Lorena Marisa Paola Rosanna Sabrina Silvana Tina Gina Sofia'
}
},
caribbean:{
first:('Shanice Tamika Keisha Latoya Shernette Nadia Kimone Tishana Alicia Charmaine Dionne Ebony Felicia Gabrielle '
+'Janelle Kadian Kimberly Marcia Natoya Nicole Odessa Patrice Rochelle Sasha Sherika Simone Tameka Tanisha Tonya '
+'Yolanda Zuri Ayana Candice Cherise Danielle Deneisha Fabienne Giselle Imani Jada Kenisha Lakeisha Monique '
+'Nekeisha Paulette Racquel Shaneka Shontelle Tricia Yanique Zaria Claudette Hyacinth Lorna Marlene Winsome Nalini '
+'Sunita Vashti Rajmattie Anita Babita Chandrika Reshma Sabita Shalini Yasmin Karishma Rehana').split(' '),
comm:{
afro:'Shanice Tamika Keisha Latoya Shernette Nadia Kimone Tishana Alicia Charmaine Dionne Ebony Felicia Gabrielle '
+'Janelle Kadian Kimberly Marcia Natoya Nicole Odessa Patrice Rochelle Sasha Sherika Simone Tameka Tanisha '
+'Tonya Yolanda Zuri Ayana Candice Cherise Danielle Deneisha Fabienne Giselle Imani Jada Kenisha Lakeisha '
+'Monique Nekeisha Paulette Racquel Shaneka Shontelle Tricia Yanique Zaria Antoinette Claudette Desiree '
+'Hyacinth Ingrid Joan Lorna Marlene Norma Pearl Sonia Winsome',
indo:'Nalini Sunita Vashti Rajmattie Dhanmattie Anita Asha Babita Chandrika Devika Kavita Malini Nadira Neesha '
+'Reshma Sabita Shalini Sunaina Usha Vidya Vimla Yasmin Karishma Rehana Shabana Natasha Nirmala Premwattie '
+'Sattie Kamini Rohini'
}
},
dutch:{
first:('Anouk Annelies Femke Fleur Ilse Inge Janneke Lieke Lotte Marieke Marloes Mirjam Renske Roos Sanne Saskia '
+'Sietske Sophie Tessa Wendela Willemijn Annemieke Bregje Carlijn Esther Froukje Geertje Hanneke Heleen Hilde '
+'Jolien Karlijn Lisanne Loes Maaike Margriet Merel Nienke Petra Rianne Romy Suze Tamara Tirza Vera Wietske Yfke '
+'Anneloes Dieuwke Evelien Gerda Ilona Jet Lies Mieke Nynke Riet Tineke Veerle').split(' ')
},
usa:{
first:('Madison Brittany Kaylee Brianna Hailey Savannah Kayla Abigail Addison Autumn Brooklyn Chelsea Courtney '
+'Gabrielle Hannah Jenna Jessica Kaitlyn Kelsey Lacey Lindsey Macy Mallory Megan Natalie Olivia Paige Rachel Sabrina '
+'Shelby Sierra Skylar Tiffany Whitney Allison Amanda Brooke Caroline Danielle Erin Jillian Kristen Lauren Molly '
+'Rylee Stephanie Tessa Tori Vanessa Alejandra Valeria Camila Gabriela Lucia Mariana Ximena Adriana Imani Jasmine '
+'Keisha Monique Tamika Tiana Priya Anika Divya Neha Amira Leila Yasmin Rania Nadine Folake Adaeze Akosua Awa Meron '
+'Yuki Mei').split(' '),
comm:{
anglo:'Madison Brittany Kaylee Brianna Hailey Savannah Kayla Abigail Addison Autumn Brooklyn Chelsea Courtney '
+'Gabrielle Hannah Jenna Jessica Kaitlyn Kelsey Lacey Lindsey Macy Mallory Megan Natalie Olivia Paige Rachel '
+'Sabrina Shelby Sierra Skylar Tiffany Whitney Allison Amanda Brooke Caroline Danielle Erin Jillian Kristen '
+'Lauren Molly Rylee Stephanie Tessa Tori Vanessa',
his:'Alejandra Valeria Camila Daniela Gabriela Isabel Lucia Mariana Paola Sofia Ximena Adriana Andrea Carolina '
+'Catalina Elena Esperanza Fernanda Graciela Jimena Juliana Leticia Liliana Lorena Marisol Natalia Pilar Raquel '
+'Rocio Silvia Yesenia Beatriz Consuelo Ines Marta Noemi Rebeca',
afm:'Imani Jasmine Keisha Latoya Monique Shanice Tamika Tiana Ebony Jada Kiara Nia Tanisha Danielle Brianna Alexis '
+'Kendra Tierra Shayla Ayanna Chantel Deja Janae Kenya Laila Makayla Nadia Raven Sierra Tasha Yolanda Patrice '
+'Regina Felicia Tamara Simone Gabrielle Danica Jamila Keandra Shantel',
sas:'Priya Anika Divya Neha Riya Shreya Kavya Anjali Nisha Sonia Maya Asha Meera Rina Sapna Trisha Anisha Deepa '
+'Esha Isha Jaya Kirti Leena Mira Naina Pallavi Rhea Sanjana Simran Tanvi Ritu Sheetal Ishani Avani',
mus:'Amira Leila Yasmin Nadia Samira Huda Dina Lina Hana Zara Aliya Rania Farah Amal Reem Dalia Laila Sabrina '
+'Soraya Hiba Asma Jamila Nasreen Lubna Mona',
arb:'Rania Nadine Maya Lara Rima Layla Dalia Hala Joelle Mireille Rita Carla Nathalie Celine Zeina Samar Grace '
+'Liliane Ghada Mona Najwa Nada Rola Suzanne Tania',
yor:'Folake Funmilayo Adunni Bisola Bukola Damilola Folasade Kemi Morenike Modupe Omolara Simisola Titilayo '
+'Yetunde Adebimpe Aduke Bolanle Feyisara Iyabo Jumoke Lola Motunrayo Omowunmi Oyinda Bunmi Toyin Wuraola '
+'Yewande Ronke Kike Busola',
igb:'Adaeze Chiamaka Ngozi Nkechi Chioma Ifeoma Obiageli Amarachi Chinwe Ebere Ijeoma Nneka Ogechi Onyinye Uju '
+'Adanna Chinyere Nnenna Obioma Uzoamaka Adaora Ifeyinwa Nwamaka Amaka Ugochi Oluchi Ezinne Akunna',
akan:'Akosua Adwoa Abena Akua Yaa Afua Ama Efua Esi Araba Adjoa Ekua Afia Aba Naa Dzifa Esinam Maame Serwaa '
+'Ohenewaa Pokuaa Konadu Agyeiwaa Boatemaa Achiaa',
wafr:'Awa Aissatou Binta Kadiatou Ramatoulaye Ndeye Coumba Astou Dieynaba Kadidia Oumou Rokhaya Nogaye Bintou '
+'Djeneba Kani Nafi Salimata Sira Tenin Ndella Nene Oumy',
eth:'Meron Selam Hanna Tigist Hirut Liya Mahlet Saba Sara Rahel Feven Helen Mekdes Nardos Selamawit Senait Tsehay '
+'Almaz Aster Meseret Hiwot Bezawit Yeshi Martha Lulit Ruth Abeba Azeb Saron Elsa',
jpn:'Yuki Aiko Emi Hana Haruka Keiko Mika Naomi Sakura Yumi Kaori Mai Ayumi Misaki Nao Rina Saki Yoko Akemi Chie '
+'Eri Mariko Natsumi Reiko Tomoko Megumi Amy Lisa Emily Jessica Michelle Karen Stephanie Lauren Christine',
chi:'Mei Ling Xiu Yan Hui Jia Fang Lily Grace Michelle Vivian Jenny Cindy Karen Amy Winnie Joyce Fiona Stella '
+'Iris Emily Angela Christine Cynthia'
}
},
italy:{
first:('Giulia Francesca Chiara Sara Valentina Elena Federica Silvia Martina Alessia Laura Paola Roberta Ilaria '
+'Elisa Serena Giorgia Arianna Claudia Antonella Daniela Lucia Marta Sofia Aurora Bianca Camilla Caterina '
+'Gaia Ginevra Greta Livia Ludovica Margherita Matilde Noemi Ottavia Rachele Viola Vittoria Benedetta '
+'Carlotta Cecilia Emma Fabiola Flavia Gemma Lorenza Michela Nadia Patrizia Rossella Simona Teresa Tiziana').split(' ')
},
png:{
first:('Agnes Alice Barbara Betty Cathy Dorothy Edna Gloria Grace Helen Irene Janet Joyce Judy Julie Lucy '
+'Margaret Nancy Naomi Rose Ruth Susan Wendy Lynette Josephine Rufina Peggy Ruby Doreen Florence Hilda '
+'Jennifer Kathy Linda Monica Pauline Priscilla Rebecca Sandra Shirley Stella Valerie Yvonne Dorcas').split(' ')
}
};
(function(){
Object.keys(NAMES_W).forEach(function(id){
var pool=NAMES[id],W=NAMES_W[id];
if(!pool)return;
pool.firstW=W.first;
if(pool.comm&&W.comm){
var fw={};
Object.keys(W.comm).forEach(function(c){fw[c]=W.comm[c].split(' ');});
pool.comm.firstW=fw;
}
});
})();



function firstForW(pool,last,rng){
var C=pool&&pool.comm,c=C?C.byLast[last]:null;
var list=C&&rng()>=NAME_MIX&&c&&C.firstW&&C.firstW[c]?C.firstW[c]:(pool.firstW||pool.first);
return list[farFrom(list,Math.floor(rng()*list.length),last)];
}





var NAMES_F={
southafrica:{
afr:'Annelie Elmarie Riana Marelize Anri Lizelle Sonja Hanlie Carina Elize Marike Liezl Mariska Ilse Karlien Suzaan Wilna Jolene Zelda Retha',
eng:'Kirsten Bronwyn Candice Tracey Megan Kelly Lindsay Tarryn Lauren Robyn Jenna Nicole Gemma Kerry Michelle',
ngu:'Nomvula Thandeka Zanele Nokuthula Sibongile Lindiwe Nompumelelo Ntombi Zodwa Busisiwe Nosipho Hlengiwe Zinhle Nandi Siphokazi',
sot:'Palesa Dineo Lerato Mmabatho Masego Naledi Reitumetse Mamello Puleng Lineo Nthabiseng Kelebogile Dimakatso Mapula',
vt:'Nyeleti Hlamalani Ntsakisi Tintswalo Khensani Rirhandzu Masindi',
cape:'Shireen Nazeema Raeesa Taahira Shanaaz Chantal Monique Bianca Charmaine Natasha Ashleigh Ilhaam',
ind:'Kreshni Nishana Prenitha Yuvashni Thashni Kerusha Theshni Sashni Denisha Kavitha Revashni Nirasha',
por:'Ana Mariana Sofia Carla Teresa Liliana Paula Rita Catarina Joana Ines',
'*':'Annelie Riana Sonja Elize Kirsten Megan Lauren Nomvula Zanele Lindiwe Palesa Lerato Naledi Shireen Kavitha Carla'
},
namibia:{
owa:'Selma Hilma Taimi Hileni Ndinelao Aina Loide Saima Rauha Lahja Ndahafa Ottilie',
ger:'Ingrid Heike Ute Sabine Petra Anke Brigitte Gisela Karin Monika Birgit Silke',
afr:'Annelie Elmarie Riana Marelize Anri Lizelle Sonja Hanlie Carina Elize Marike Liezl',
'*':'Selma Hilma Taimi Aina Saima Lahja Rauha Ottilie Ingrid Elize Annelie Riana Sonja Loide'
},
zimbabwe:{
sho:'Rutendo Chiedza Tsitsi Netsai Fadzai Shamiso Chipo Rudo Nyarai Paidamoyo',
nde:'Nomsa Sithembile Nokuthula Thandiwe Sibusisiwe Nomalanga Zanele Lindiwe Nobuhle Sinqobile',
wht:'Claire Fiona Alison Lisa Kirsty Joanne Shelley Kerry Tracey Nicola',
'*':'Rutendo Chiedza Tsitsi Netsai Chipo Rudo Nomsa Thandiwe Claire Fiona'
},
british:{
eng:'Philippa Harriet Lucy Charlotte Emma Rosie Hannah Sophie Georgina Kate Abigail Fran Becky Jess Tamsin',
sco:'Morag Kirsty Fiona Ailsa Isla Catriona Eilidh Shona Mhairi Kirsteen',
iri:'Siobhan Aoife Niamh Saoirse Roisin Sinead Ciara Grainne Clodagh Maeve Deirdre',
wel:'Bethan Cerys Ffion Gwen Rhian Sian Nia Eleri Angharad Carys Megan',
'*':'Philippa Harriet Lucy Charlotte Emma Rosie Hannah Kate Fiona Kirsty Aoife Niamh Bethan Cerys'
},
india:{
north:'Ananya Priya Neha Ruchika Shruti Ritika Kritika Aditi Ishita Tanvi Nikita Swati Megha Kavya',
pun:'Jasleen Gurleen Harleen Simran Sukhleen Sehaj Avneet Jasmine',
east:'Rituparna Moumita Sohini Debjani Paromita Ishani Srijani Tanushree Arpita Payel',
mar:'Sayali Mrunal Aboli Ketaki Rutuja Sanika Prajakta Ashwini Manasi Shraddha Tejaswini',
guj:'Hetal Krupa Dhara Foram Jinal Khushbu Nidhi Riddhi Bhavna Dimple Mansi',
south:'Divya Keerthana Aishwarya Vidhya Sowmya Anjali Deepthi Harini Sneha Swetha Revathi Anusha',
kchr:'Ann Teena Neethu Jincy Reshma Merin Ancy Liya Sherin Bincy',
'*':'Ananya Priya Neha Ruchika Shruti Aditi Ishita Kavya Divya Anjali Sneha Simran Ketaki Hetal'
},
pakistan:{'*':'Sana Hira Maham Sidra Rabia Sadia Mehwish Saba Anam Laiba Javeria Nazia Fariha Amna Mahnoor Zunaira'},
srilanka:{
sin:'Dilani Sanduni Tharushi Kaveesha Hasini Nethmi Sachini Imesha Piumi Dulani Madushani',
tam:'Tharshini Kavitha Nirosha Sinthuja Thanuja Mathumitha Keerthiga Nivetha Pirasanthy',
bur:'Rochelle Nadine Michelle Charmaine Yolande Natasha Simone Danielle Celeste',
'*':'Dilani Sanduni Tharushi Hasini Nethmi Sachini Piumi Tharshini Nivetha Rochelle'
},
bangladesh:{
mus:'Nusrat Farzana Sharmin Tahmina Shirin Nasrin Rubaiya Fahmida Tasnim Lamia Ishrat Afsana',
hin:'Moumita Rupa Shampa Tanushree Sumana Priyanka Ritu Dipika Sharmila Bithi',
chr:'Anita Rita Shila Monica Teresa Juliet Lucy Jessica Rosy',
'*':'Nusrat Farzana Sharmin Tahmina Shirin Nasrin Tasnim Afsana Moumita Rupa Sumana'
},
afghan:{'*':'Roya Shabana Zarghuna Mursal Parwana Nilofar Mina Lida Wajma Shakila Gulalai'},
aus_nz:{
anglo:'Tegan Chloe Jess Kayla Kristy Courtney Bec Jacinta Kirra Brianna Tayla Mikayla Danni Steph Lauren',
mao:'Aroha Mere Hine Kiri Huia Ngaio Hinemoa Marama Ataahua Pania',
arb:'Rania Nadine Layla Maya Rita Joelle Carla Nour Lara Dina',
viet:'Linh Thao Mai Hoa Ngoc Trang Huong Lan Vy Diem',
chi:'Mei Ling Jenny Grace Cindy Vivian Michelle Amy Fiona Jessica',
ton:'Mele Ana Salote Lose Sela Losaline Seini Lesieli Ofa Kalolaine',
sam:'Malia Sina Lusia Losa Talia Siniva',
gre:'Eleni Sophia Katerina Despina Georgia Vasiliki Dimitra Ioanna Penelope Zoe',
ita:'Giulia Francesca Chiara Alessia Serena Gina Rosa Lucia Antonella Carmela',
'*':'Tegan Chloe Jess Kayla Kristy Courtney Kirra Tayla Danni Steph Lauren Aroha Mere'
},
caribbean:{
afro:'Keisha Tamika Shontelle Latoya Kimone Shernelle Tishana Rochelle Marissa Simone',
indo:'Anisa Sharda Reshma Vashti Indira Kamini Nadira Shalini Asha Sunita',
'*':'Keisha Tamika Shontelle Latoya Kimone Shernelle Tishana Anisa Reshma Shalini'
},
dutch:{'*':'Sanne Femke Lotte Anouk Fleur Marieke Ilse Esther Maartje Roos Lieke Iris'},
usa:{
anglo:'Madison Brittany Kayleigh Haley Courtney Savannah Paige Brooke Megan Abby',
his:'Valentina Camila Daniela Lucia Isabella Ximena Paola Andrea Natalia Mariela',
afm:'Imani Ebony Kiara Tiana Jada Aaliyah Brianna Tamara Keyonna Monique',
sas:'Priya Anjali Ruchika Riya Sneha Nisha Kavya Meera Isha Diya',
mus:'Leila Yasmin Dunya Hana Amira Dalia Rania Lina Samira',
arb:'Rania Nadine Layla Maya Rita Joelle Carla Nour Lara Dina',
yor:'Funmilayo Bisola Yetunde Folake Bukola Funke Adunni Titilayo Omolara Morenike',
igb:'Ngozi Chiamaka Adaeze Nneka Ifeoma Chinwe Amaka Uju Ogechi Nkechi',
akan:'Ama Akosua Abena Adwoa Afia Akua Efua Yaa Esi Adjoa',
wafr:'Awa Kadiatou Oumou Ndeye Coumba Binta Rokhaya Astou Dieynaba',
eth:'Hiwot Selam Tigist Meron Helen Saron Mekdes Liya Eden Feven',
jpn:'Yuki Aiko Emi Haruka Naomi Mika Sakura Keiko Rina Megumi',
chi:'Mei Lily Grace Cindy Vivian Amy Jenny Emily Iris Wendy',
'*':'Madison Brittany Kayleigh Haley Courtney Savannah Paige Brooke Megan Abby Priya Camila Imani'
},
italy:{
'*':'Giulia Francesca Chiara Sara Valentina Elena Federica Silvia Martina Alessia Laura Paola Roberta Ilaria '
+'Elisa Serena Giorgia Arianna Claudia Antonella Daniela Lucia Marta Sofia Aurora Bianca Camilla Caterina '
+'Gaia Ginevra'
},
png:{
'*':'Agnes Alice Barbara Betty Cathy Dorothy Edna Gloria Grace Helen Irene Janet Joyce Judy Julie Lucy '
+'Margaret Nancy Naomi Rose Ruth Susan Wendy Lynette Josephine Rufina Peggy Ruby Doreen Florence'
}
};
(function(){
var men={};
Object.keys(NAMES).forEach(function(id){NAMES[id].first.forEach(function(f){men[f]=1;});});
var women=[];
Object.keys(NAMES).forEach(function(id){
var pool=NAMES[id],F=NAMES_F[id],comm={};
if(!F){
pool.firstF=pool.first.filter(function(f){return!!(TC.Pron&&TC.Pron.ofFirst(f)==='f');});
return;
}
Object.keys(F).forEach(function(c){comm[c]=F[c].split(' ');comm[c].forEach(function(f){if(!men[f]&&women.indexOf(f)<0)women.push(f);});});
pool.firstF=comm['*']||[];
pool.commF=comm;
});
if(TC.Pron&&typeof TC.Pron.learn==='function')TC.Pron.learn(women);

var w2=[];
Object.keys(NAMES_W).forEach(function(id){
var W2=NAMES_W[id];
(W2.first||[]).forEach(function(f){if(!men[f]&&w2.indexOf(f)<0)w2.push(f);});
Object.keys(W2.comm||{}).forEach(function(c){W2.comm[c].split(' ').forEach(function(f){if(!men[f]&&w2.indexOf(f)<0)w2.push(f);});});
});
if(TC.Pron&&typeof TC.Pron.learn==='function')TC.Pron.learn(w2);
})();


function firstForF(pool,last,rng){
var C=pool&&pool.comm,c=C?C.byLast[last]:null;
var list=pool&&pool.commF&&c&&pool.commF[c]&&rng()>=NAME_MIX?pool.commF[c]
:pool&&pool.firstF&&pool.firstF.length?pool.firstF:NAMES.suburban.firstF;
return list[farFrom(list,Math.floor(rng()*list.length),last)];
}








var SURNAMES_W=(''
+'Allegro Amplifier Anthem Lighthouse Armball Armguard Asteroid Atrium Attic Backgammon Balcony Ballad Ballotbox '
+'Bandroom Bandshell Barograph Basecamp Bassdrum Batgrip Belltower Billycan Windmill Biplane Birthstone Blizzard '
+'Boatyard Bonusround Bookbinder Bookplate Bookshop Bookstall Bookstand Boombox Boulevard Bowstring Brickworks '
+'Kitetail Bubblewrap Busshelter Busstop Bypass Cairn Calendar Campsite Canasta Canoe Carillon Carriage Carromball '
+'Cassette Ceramic Chalet Chapter Chime Chimney Chorus Circuit Cirrus Cliffpath Clifftop Coastline Coastpath '
+'Coathook Cogwheel Cointoss Collage Colonnade Compasses Concertina Concerto Cornfield Corridor Cottage Couplet '
+'Courtyard Crescendo Cribbage Crossbar Crossroads Crosswalk Cumulus Cycleway Cyclone Cymbal Dartboard Delta '
+'Dipper Divingboard Doorframe Doorway Downpour Drawingpin Drizzle Driftnet Dropkick Drumkit Drydock Easel '
+'Earthrise Eclipse Enamel Encore Engraving Epilogue Equinox Esplanade Estuary Etching Extratime Farmhouse '
+'Farmland Fencepost Fenland Finishline Fineleg Fireplace Firelight Flashcard Flashlight Floodgate Floodlight '
+'Flowerpot Flysheet Flywheel Fogbank Foglamp Followon Foothill Footnote Footstool Snowglobe Foyer Freehit Freekick '
+'Freestyle Fresco Frequency Fretboard Fulltime Funfair Fusebox Galaxy Gallery Gamepad Gatehouse Gateway '
+'Gearwheel Glenside Gluestick Gouache Grassland Groundsheet Groundstaff Guyrope Halftime Hallway Handcart Hangar '
+'Hatbox Haversack Hayfield Headland Headphones Headwind Heathland Heavyroller Helipad Highboard Highscore '
+'Highlighter Highway Hillfort Hillside Hinterland Hockeystick Hammock Hourhand Houseboat Icefield Indexcard '
+'Infield Inkjet Ironworks Isobar Isthmus Jetwash Joypad Jumprope Keelboat Keytar Kickball Knuckleball Lakeside '
+'Lampstand Lanerope Latecut Leaderboard Legbye Letterbox Lightbulb Lineout Lineside Lithograph Lochside Lockgate '
+'Lockkeeper Locomotive Logpile Longstop Lowland Mahjong Mambo Mapcase Medley Microscope Middlestump Midwicket '
+'Minuet Mistbank Mixingdesk Monument Seaspray Moondust Moonrise Moorland Moraine Morsecode Seashell Narrowboat '
+'Nebula Newsagent Newsstand Nimbus Nocturne Notecard Nurdle Oarlock Oasis Ocarina Octet Offstump Orbit Orchard '
+'Origami Outfield Overspin Overthrow Snowflake Paddlesweep Pannier Papercraft Parkland Pathway Patchwork Pavement '
+'Pendulum Penalty Pennant Pinwheel Phonebox Photocopy Photofinish Phrasebook Pitchpipe Plantpot Plaster Plateau '
+'Platform Plectrum Polka Pontoon Postbox Postcode Pottery Powerplay Powerup Prairie Precinct Prologue Protractor '
+'Pullshot Pulley Pulsar Pushpin Puzzlebox Quadrangle Quartet Quasar Quickstep Quintet Quoits Railway Railyard '
+'Raincloud Rainfall Raingauge Refrain Rehearsal Rhythm Ringbinder Riverbed Riverbend Roadside Rollerskate '
+'Rooftop Rosette Rosin Rounders Rowlock Rubberband Rubberstamp Paintbox Runup Runway Sandbar Sandbox Sanddune '
+'Sandhill Sandtimer Scoop Scorebook Scorebox Scorecard Scree Seaplane Seashore Seawall Seedtray Setsquare Shingle '
+'Shotput Sidespin Sidestep Sightscreen Signalflag Signboard Sirocco Skateboard Sketchbook Sketchpad Skiprope '
+'Skylab Skyway Slipstream Sluicegate Snaredrum Snickometer Snooker Snowdrift Snowfield Snowline Snowstorm '
+'Softball Solstice Sonata Songsheet Sonnet Soundboard Spacesuit Spaceship Spacewalk Spinet Spotlight Squall '
+'Squarecut Staircase Stairwell Starchart Starfield Starship Startline Statue Stencil Stethoscope Stile Stopclock '
+'Stratus Streetlamp Stucco Studio Stumpcam Suitcase Sunset Sunshower Superover Supernova Sweepshot Switchhit '
+'Symphony Tableland Tango Tapestry Tarpaulin Taxirank Teabreak Teatime Telegram Telegraph Tempo Tentpeg Terrace '
+'Textbook Theatre Throwdown Thumbtack Ticketbook Tideline Timetable Timpani Tollbooth Toolshed Tornado Touchdown '
+'Touchpad Touchstone Towpath Towrope Toyshop Trackside Tradewind Trailhead Tramcar Tramline Transistor Treeline '
+'Triangle Triplejump Tundra Turbine Turret Typewriter Underpass Updraft Upland Valley Varnish Walkway Waltz '
+'Watermill Waterbus Waterline Watershed Waterspout Waymark Waypoint Wharf Wheatfield Whetstone Whist Whiteboard '
+'Windchill Windgauge Windowpane Windowsill Wingtip Woodcut Woodland Woodpile Wordsearch Workbook Wristwatch '
+'Ziggurat').split(' ');
var WVIEW={};





function womensPool(pool){
if(!pool||pool.isW)return pool;
var id=null,k;
for(k in NAMES)if(NAMES[k]===pool){id=k;break;}
if(!id)return pool;
if(WVIEW[id])return WVIEW[id];
var N=SURNAMES_W.length,L=pool.last.length,at=hashString('women:'+id)%N,step=1+hashString('step:'+id)%(N-1);
var gcd=function(a,b){while(b){var t=a%b;a=b;b=t;}return a;};
while(gcd(step,N)!==1)step++;
var last=[],byLast={};
for(var i=0;i<L;i++){
var w=SURNAMES_W[(at+i*step)%N];
last.push(w);
if(pool.comm&&pool.comm.byLast[pool.last[i]])byLast[w]=pool.comm.byLast[pool.last[i]];
}
var v={isW:true,id:id,men:pool,first:pool.first,firstW:pool.firstW,firstF:pool.firstF,commF:pool.commF,last:last};
if(pool.comm)v.comm={byLast:byLast,first:pool.comm.first,firstIdx:pool.comm.firstIdx,firstW:pool.comm.firstW};
WVIEW[id]=v;
return v;
}








var NEAR_TXT=''
+'1017nsy 101lnki 102i7rh 102wer 106mgjw 107w1vl 10889y6 109enfv 10cbrp1 10cfpjk 10dwsea 10ebi0a 10h9gjk '
+'10losbm 10lzp0v 10m8naf 10mwz1a 10mzfrg 10oic3n 10pi95u 10qpojp 10qv0gt 10s0dk2 10sr6hp 10tfkv8 10udd9 '
+'10w8y14 10wog0b 111fiai 112xm6r 113bin1 114dqsn 114iboe 114uub2 11628q5 118z3a4 1192a53 119ddyb 119w6mt '
+'11d4t9m 11dbf3d 11ddkc 11fio6h 11gaw92 11hys95 11injae 11ips1s 11joqcq 11kujvt 11l5y9t 11mj46y 11mzz5w '
+'11nf9dh 11ol3uu 11p9g7l 11sh3fr 11sqpv2 11wk8d 11xd3ez 121f0z 1221xsp 1222m4u 124ngni 124pol4 1264cuu '
+'126jee1 128069g 129omp3 12bc0s 12d8xme 12e1hj 12evjvp 12f6ggz 12g3ocd 12gv2kr 12iagr0 12khwir 12kmwod '
+'12ll7ot 12mfkgp 12pear7 12q7sbh 12qacdm 12qd9c6 12r94sv 12rfdba 12sennz 12v176j 12wdns2 12ylvfh 12zoh9v '
+'132dt3j 13345df 133np72 1346jya 134c7gw 136mobm 136u46g 137k42d 137y303 13863ut 138si38 138vwqi 139ctbd '
+'139i5wn 13b8c6t 13bgp72 13ghzvq 13hoosa 13icynx 13kw5tp 13lb4a2 13li4v0 13nbv6z 13nhgww 13nhm39 13od03z '
+'13otowd 13owx61 13p6wvu 13qcdga 13qva2m 13rv89w 13scjtx 13v3yzx 13veksp 13z7q48 13zz252 140oeym 1417z9b '
+'1419bnm 1425wbe 142snzx 142v9em 143dhat 144in2a 145v1kd 146nmai 147y4xq 149igpo 149pcnz 14a7xfl 14bg4oq '
+'14cakjh 14cohfh 14csqr6 14cxxgg 14ddiin 14e0enf 14e3lxx 14e5oks 14emsin 14glngq 14gzv38 14j0382 14jhint '
+'14jlrgi 14k59eh 14k73u0 14kdu3h 14lbn6v 14li9gr 14lqk2g 14m2rbc 14mfx06 14mh9ag 14mo7e1 14mwdal 14mwjjr '
+'14nhq8n 14nkvit 14pc9lr 14qrzyi 14r0u86 14rpit 14tjvkm 14ugzfs 14wcx7k 14y4vyq 14zv1wk 14zvcaz 14zw3gu '
+'1504bvx 150hain 150lta8 1512tp3 1518q47 151l9z2 151t1xo 154ceim 154gler 154yhxc 157cyul 1589jg3 158e3ci '
+'15bml8w 15ckmw1 15cyaqv 15dj2yk 15eyp7q 15gxzgx 15r0701 15sd8j0 15ssv4m 15tq1e7 15utcz7 15y4en4 15y619w '
+'15yt5me 15zki81 161afhg 161vud5 162gmee 163c5p5 163lc0e 163y5gm 165s0gq 166vclg 1679q86 168tfwq 1691mgj '
+'169f4mh 169oxuq 169w1hd 16a38op 16an0br 16bar36 16e03eb 16f7lwg 16i1mfl 16i8a6u 16l316l 16lqgcn 16ow9oy '
+'16p3ikr 16p47s9 16pomym 16qjm7z 16rbtgt 16v9tj9 16vnas1 16wtjz9 16xu36l 16yptkh 16yx7v4 16z2jt9 170epos '
+'170fro9 172yeqd 174he7e 174uj43 1762emm 176zti1 177802u 177p2nl 17annhe 17b9xro 17bvs8p 17czn67 17g25m0 '
+'17gsajp 17iaa9 17ig2gm 17jupw1 17jyv1m 17kez27 17kigc4 17kklow 17kvops 17q8m1u 17qo37d 17sfaz4 17sfi5h '
+'17sje52 17tf76r 17tf7w3 17tz57l 17wnyby 17xo12x 17y6wkb 17yvask 17z1g2q 17zv3a2 1802s7a 180nr7o 181l8cg '
+'1827xvc 182cgvb 18330kt 1841cwe 184imw6 184q04s 185sw53 186cwco 1874iia 187elxr 188xmj1 18c238w 18ca4s8 '
+'18d4szf 18d7vdq 18duhlu 18e7tl0 18gnh9j 18kwgx4 18p0hgx 18pgl8n 18pvo5j 18pyfzd 18qthm5 18qtj45 18s736s '
+'18tv98w 18ubmze 18ukzvr 18uoon1 18wh9wy 18wikr7 18yc6bi 18ypwr0 18zut3f 1905g3m 1945g4t 196ue8n 197cmie '
+'197dfsk 199871o 19bel93 19c7san 19e84af 19ecrd7 19f6wgm 19h891 19j162w 19jcakt 19jj56j 19l4k73 19mgxr0 '
+'19pg5c1 19q1206 19t0yuz 19x83jz 19ygf6c 1a0jv2o 1a0oqcx 1a0z8v0 1a5lwog 1a6sthd 1a76ags 1a8eow9 1a9y55l '
+'1aa7k0p 1aaw2pq 1abm9jx 1abnz7j 1absu11 1acelf6 1acybqc 1adt8lv 1af5lmz 1agy1v5 1ah9x1g 1aiwhu0 1ajbvil '
+'1alep5q 1allo4w 1an7o4m 1ao04iz 1aqcyl6 1atj81 1att5s4 1auvu2g 1auylna 1av4p18 1avbj8w 1avfs9m 1aybfxy '
+'1az0yps 1b0nk7e 1b0xqry 1b20h8 1b468hk 1b4e3gq 1b519xl 1b5fb1j 1b7crz1 1b7j11o 1b7jl7e 1b8pk7 1b8shnm '
+'1b8w7n5 1ba1c98 1ba574q 1bahs6w 1bbmy06 1bcgdlz 1bcnfcq 1bdp2cw 1bdq2z3 1befyww 1beqtzz 1beuhhm 1bf667l '
+'1bgdhnm 1bhksv1 1bhsoh2 1bi8vk8 1bjamoa 1bjwmjv 1bpthiv 1bpum65 1bqsbyr 1bqst1f 1bqvc3w 1bsl86w 1bu04yd '
+'1bum1rx 1bvkyk6 1bx13j 1bx8hkl 1bxm8qa 1bxv0ys 1bxxa43 1c1a2kd 1c298x 1c3k20u 1c67tyv 1c84iq3 1c8tnl '
+'1c9gou2 1c9i5yn 1camrv3 1cc60y8 1cc7e7 1cdd9g1 1cfitd3 1ck6q2 1ckku1q 1ckzi1 1clv6j 1cm1kv 1cmc9s9 '
+'1co18c5 1cpyx0d 1cpyx4x 1cqm3a8 1cqqxo4 1cqt6zq 1cs9iig 1cswp3u 1ctd9qx 1cu6d97 1cujene 1cuulsq 1cvasl6 '
+'1cvels5 1cxagcl 1cyfecq 1czqk8 1d06cff 1d1c3p9 1d1lf38 1d1opp5 1d25v74 1d36d6l 1d3sgck 1d4fs78 1d7yios '
+'1dbr23d 1ddep3a 1ddqmx7 1df0140 1dghi3v 1dgit7w 1di1eum 1di927y 1dk6e1d 1dkcjzs 1dkp1ob 1dmqhbw 1dniorl '
+'1dqfx3i 1dr6bwf 1drbslo 1ds1ky9 1dv04dc 1dvxvgy 1dw8jac 1dwhp2v 1dwib5a 1dx4p4m 1dyiunq 1e02n51 1e23h2r '
+'1e2bdxw 1e3dvy9 1e44r7b 1e4li7w 1e5hjzc 1e6syvr 1e76ued 1e8tf4s 1e95d4v 1eahnfn 1ebiaaw 1ee6at0 1eeqck5 '
+'1efzvah 1eg6fzl 1ehvwv4 1eie8ev 1ek7838 1ekfu9q 1end3c7 1envym6 1ep8r5l 1er249q 1eryme7 1etianw 1etjp2f '
+'1evt6rp 1evtw18 1ezgzbv 1ezxfif 1f06k9c 1f0h8aq 1f24924 1f28p8h 1f3t0ql 1f3vw9z 1f6vlj6 1f823t9 1f834tg '
+'1f8spx7 1fbyz6v 1fdvi6p 1fdwf4v 1fifrfj 1fkqqkm 1flk9nz 1fmoej5 1fmv49c 1fns1c4 1fo4kpn 1fp2y9i 1fqw8qc '
+'1fr9ryd 1frdpu3 1fvfp5m 1fvrere 1fvzvg5 1fwy16l 1fy2sio 1fyjwtt 1fz31ot 1fz7kcw 1g12tmn 1g2nre7 1g2swqa '
+'1g2wxx4 1g4s1jx 1g4ybap 1g561v3 1g7get0 1g88siu 1gaqm03 1gbrqwk 1gc6fcx 1gcwol 1gd1juj 1gd3obb 1geiq6y '
+'1geqs2i 1gffphy 1gflkym 1gi2mxq 1gi89fa 1gj1kfh 1gjfqs3 1gjrtii 1glc7t1 1gmu93y 1gnr4ch 1gofr9b 1gp4kv7 '
+'1gqzvlc 1gri2i4 1gv0eo8 1gvxzae 1gw3v5i 1gw41uk 1gxmt9c 1gxnmb3 1h1fxuc 1h1qnt2 1h210zj 1h30hzj 1h3blyy '
+'1h6ddld 1h775zc 1h7frwc 1h95dck 1hbv1c8 1hcnv4p 1hco9tn 1hd3aq6 1he6r1b 1hfbe8s 1hfp2hn 1hfsryt 1hgauas '
+'1hi1r4u 1hit6qe 1hivswx 1hkcd4h 1hky777 1hneqk7 1honsmi 1hou7ws 1hrgwdn 1hrjfig 1hrn2ox 1hrstra 1hs9jc1 '
+'1hudcfp 1i121ag 1i54up7 1i5j72a 1i5p4ol 1i61s2z 1ibbphd 1icef8r 1icrh4p 1ieevzl 1ieiftz 1if518i 1ifnrj3 '
+'1ifxcdd 1ihcw9 1iiaglp 1iie9p8 1ilg330 1im35ni 1im4qhj 1imz4w8 1iowlz3 1ip36t0 1ipylo1 1iw04od 1iw9zw3 '
+'1iwbqe3 1ixo8q4 1iyh5ge 1iyvmte 1j28ux6 1j49ed2 1j4ivje 1j64wde 1j7u4ux 1j8bd02 1j8gk0s 1j9c1xv 1jbgcvi '
+'1jd40k5 1je1j5n 1jf33yv 1jfsg6r 1jgmc75 1jihnz5 1jj20c3 1jjqjb2 1jkhq7l 1jksxui 1jl9i04 1jpru4p 1jssirk '
+'1jt5d2a 1juhkqe 1jw229z 1jw7s0x 1jwemzy 1jwkm6a 1jxybq5 1k0f9c7 1k0peob 1k16l0n 1k1nu8s 1k2dfge 1k2m680 '
+'1k3q3cv 1k44o8l 1k5o0ym 1k6dg45 1k7057x 1k7uunh 1k89vod 1k8qtk6 1kbtevb 1kcn5nj 1kctq7s 1kd4737 1kdz8ct '
+'1kgugm1 1khni2a 1khnlmi 1kj520y 1kjb5k0 1kjs1bt 1kn3g6h 1knnb4z 1ko2l99 1kp1ia4 1kpfvsn 1kq5mhc 1kqqj7g '
+'1kqr0sw 1kqrnzw 1krqlps 1ks9gkh 1kssdbe 1kw3k8x 1kwzidj 1kxe98s 1l0rgrl 1l0w9m8 1l2plm2 1l3bfjq 1l4bs52 '
+'1l5ovg0 1l74m2p 1l7qu6x 1la31fr 1lc3dt4 1lcr5s2 1lgr41n 1lgr512 1lhtmq1 1lhuxnc 1lik89q 1liznhm 1ljmu88 '
+'1lk45it 1lkxnd1 1lo07ly 1lo4s53 1lpm61f 1lpvcyj 1lrqx2l 1lrt2mm 1lsu138 1lulduf 1lumqsf 1lvlabs 1lvttg0 '
+'1lw4o8e 1lzbnax 1m0qzwp 1m0uzw4 1m2lnrr 1m3cz4h 1m3erut 1m3f2a0 1m3ssh1 1m43g1x 1m4izfh 1m5bzbu 1m5fr11 '
+'1m5kvdg 1m5nj4b 1m6b8b7 1m6whab 1m76ezy 1m8sdhu 1m9sgwb 1mamool 1mamxo7 1mas2qc 1maxtdy 1me6dhk 1mexuu4 '
+'1mfg8km 1mg8h0b 1mgnfcz 1mgs9i2 1mgztp1 1mh9deb 1mi4f9j 1mije8s 1milzp3 1misx1o 1mizb08 1mj0f3t 1mjemmb '
+'1mklmmf 1mlr5ak 1mow24x 1mqoh7b 1mr1vkq 1msvt7y 1mtror7 1mvk4or 1mvs8d3 1mybr2e 1mzembc 1mzkrwg 1n00zyy '
+'1n0572v 1n0p3qm 1n1dhn9 1n1xgmo 1n31p1z 1n4jelm 1n5lpzk 1n5wnub 1n7wojt 1n8t360 1nd1do7 1nd8nbb 1ney57g '
+'1nfn5x0 1ngo1il 1ngoboh 1nhfsv9 1ni8h2r 1nihidj 1njmowj 1njtazl 1nl5rn3 1nmlf98 1nn61ry 1nnu6gx 1nopasj '
+'1nr7xme 1nr9yhx 1nsfk2m 1nunah8 1nv4qc6 1nww36d 1nx0omx 1nzrnul 1o259bi 1o2s6nc 1o50079 1o531fp 1o5ivyl '
+'1o74qvj 1o7c8s5 1o8nl6g 1o9bm5q 1oab7nb 1ob9q8s 1obis5u 1oc7l7a 1ocktwh 1odfn59 1ods6bx 1oe5pz3 1oe9d1f '
+'1oej9iy 1ofmhjz 1ohpr1c 1oipk10 1oj9gb3 1oln26x 1om6ujq 1ongm10 1onqz7x 1oogze7 1oq12qd 1oq5bqv 1ora4r9 '
+'1ot6mqc 1ouaf19 1oum9h1 1outwbk 1ovy9mp 1oxatf1 1oy5j60 1oypvy6 1p08v2g 1p0ye43 1p1ht5i 1p1pikf 1p39gke '
+'1p4hul5 1p4s4sf 1p7blwk 1p8ccta 1p984oj 1p9qnyk 1pbg3y3 1pcb9wn 1pgtmtl 1phxdb9 1pk36sy 1plrsst 1potdc9 '
+'1puijy1 1puqp3e 1pv19ed 1pvm7d6 1px2jyl 1px4bu3 1pxjaov 1py7yjz 1pyim4i 1pze0v0 1q01dff 1q23tag 1q4lqj2 '
+'1q4qt48 1q5xexo 1q8wbc3 1qcyms2 1qe9iss 1qhqufj 1qhtwul 1qi0zy0 1qiiihq 1qippqw 1qj63m1 1qjtmu2 1qkapqn '
+'1qkunaw 1qltq9u 1qmqxn 1qmt8og 1qnesya 1qopkaz 1qqjfry 1qs77pq 1qsu2 1qu83he 1quasp9 1qucwuv 1quk9v2 '
+'1qxrr17 1qz3cjn 1r006sm 1r34ez7 1r47ke6 1r509g8 1r5u36m 1r60tie 1r6282c 1r9jvmx 1ra1s3a 1rbmr22 1rf786y '
+'1rgpupc 1rhw88l 1rib7it 1rilu7 1rk1drn 1rkf522 1rkt2b9 1rlmidu 1rlrmbl 1rlwd5q 1rmdtun 1rmyw1t 1rn5144 '
+'1rpjiyv 1rqulkh 1rr9epq 1rru3km 1rrxloy 1rs597b 1rsovyx 1rtpyxh 1rtyd9k 1ru0kl9 1rubqmp 1rv4mgs 1rxa6ad '
+'1rxfs6l 1rxxuoh 1rxz9xj 1ryjdzc 1rz5hnd 1s0i6wv 1s2z5xf 1s3jw5q 1s3ta7r 1s3vz74 1s49thm 1s5kvh0 1s5vlnq '
+'1s66o5n 1s8478v 1s9mj1v 1sabtkw 1sbb3yo 1sbo3kc 1sbqjmq 1scqh3v 1sdflhq 1sdi3c9 1sg8lar 1sjbxtq 1sjr90v '
+'1skjjr0 1sklzs1 1slnai5 1sma37s 1sofjxm 1soiyyc 1spf1j3 1srejl8 1ss67gg 1ssbmlz 1sta8cz 1suih25 1sv8gjk '
+'1syl0qg 1sz7not 1t05kxq 1t0n4le 1t0uwgh 1t1ock4 1t2pvei 1t2u9nm 1t3gzaf 1t4t5y8 1t4uira 1t4wews 1t5a6cq '
+'1t5p4cg 1t6g5ro 1t7rjon 1t86o4n 1t8i3rs 1t8io2l 1t9mvnj 1t9vf5f 1tavz1w 1tay72u 1tcx300 1tdompu 1tehts9 '
+'1tg9j9 1tgfta5 1tgou5r 1thffft 1thvfmj 1tijryx 1tklnxp 1tldbly 1tn82rq 1tnabzj 1tp3fd 1tq7dy9 1tzl48p '
+'1u06vx1 1u1zxvj 1u331ej 1u3uh03 1u40o2g 1u52pad 1u5prl3 1uahvwl 1ub4vof 1uc3i2r 1uc3u7u 1ud0nhl 1uea4nq '
+'1uef8b4 1ufg0mm 1ufvjkm 1ug751i 1ui5usw 1ui8a5s 1uk44hx 1uk7at3 1ukobmx 1un5r1z 1uni097 1unsnb6 1uoidfq '
+'1upnokm 1upsxtx 1uqowch 1uqyxv0 1utat84 1uwqa80 1uwt1xj 1uxenhi 1uy79xh 1uy7c9d 1uyfhca 1v2f7h 1v2oi2b '
+'1v6d1n1 1v6ierv 1v70fo7 1v76rq3 1v8d0xb 1v9yk29 1vakxp0 1vbe9vc 1vcanel 1vdoxr9 1ve3gcx 1ves73g 1vew9v4 '
+'1vfyhg2 1vgwx82 1vh8x0h 1vhfzn5 1vhnag3 1vidpbj 1vj7u2x 1vkcvtv 1vki8g3 1vkmiei 1vlm406 1vlm88z 1vnfxe8 '
+'1vnpoqy 1vo0agz 1vo42vu 1voj1ov 1vooa31 1vp0tox 1vpdm70 1vq2x58 1vq50to 1vqwhu5 1vugii5 1vx6lst 1vy6bbt '
+'1vytln1 1w0rg8 1w1e50d 1w29upl 1w2iuye 1w5fa68 1w5inz3 1w6c4pp 1w6ynyw 1w7ovv5 1w7w1d1 1w8ntr1 1w8y3ca '
+'1w9jtwt 1wax6fa 1waxkr 1wbeojz 1wbflml 1wbvcgh 1wc8v26 1wd70w0 1weil0e 1wexu66 1wfvetc 1wgcuw1 1wgowg '
+'1wgu61j 1wgw6ym 1wh84jn 1whqsef 1wilw46 1wjf4o3 1wjgko2 1wk6roy 1wk6vz 1wl606h 1wo5ru3 1woanbb 1wogl3l '
+'1wosvqz 1wow1pw 1wp1es2 1wp82os 1wpv0tj 1wtxcwj 1wudz9s 1wvz0db 1wxz2rd 1wy2tiu 1wypbxz 1wz9m3c 1x2hjiu '
+'1x36wil 1x37mhs 1x3jurz 1x41inz 1x47hfu 1x4w2qj 1x5n2gq 1x7naer 1x8xxtu 1xagrua 1xc43i6 1xddzkl 1xfcyuk '
+'1xg65lt 1xixe62 1xk8t58 1xkiu7a 1xkp595 1xmly8l 1xn0nsa 1xnjub3 1xnq6r2 1xoulp5 1xpazrj 1xpbsp 1xpu4vo '
+'1xqer15 1xqtt0s 1xrior0 1xrx0rb 1xs9bf8 1xsp6gx 1xvltm9 1xxptez 1xxw49r 1xxwx32 1xzbqf7 1y09b3u 1y0nvah '
+'1y10vd3 1y15qt8 1y1jzq1 1y1kxkm 1y2w738 1y4ubie 1y64x2z 1y808m9 1y8ml99 1y9v3ug 1ya27ko 1ycco4a 1ycqhwt '
+'1yd02mh 1yfo9qp 1ygiw8n 1ygj8t 1ygv46r 1yh4830 1ykc73l 1ykh5o1 1ykzlsb 1ymxm0h 1youj6m 1yq1tg 1yq6dyz '
+'1yqz8cv 1yrabbh 1yrzg07 1yuv7cu 1yv83yh 1yvjhsh 1yws891 1yx7rj1 1yx9zt7 1yy7ioi 1yzf5as 1z0d8da 1z0ovkf '
+'1z0s9y0 1zi24l 20gh0u 20gq74 21l32y 227u16 22xna4 24jh5h 24y7av 28j0oy 29qra8 29uzzs 2ajp08 2bznuq '
+'2dhbks 2fl9s7 2fpgd3 2g0q1j 2govf1 2h43kq 2h58a7 2h7odi 2hcghm 2jpaw4 2jwp19 2m38lv 2n4xy9 2nluy4 2ocaw3 '
+'2of5lp 2rbu42 2tvef7 2vda7e 2wii9e 2xdnjg 2xdqji 2xw3ls 2zerpy 2zxz75 30zrpc 32em9z 32h50q 338pvq 344acd '
+'350m8d 35ljk0 367uh5 36b8x5 36kba0 36v783 386wln 39km6v 3aw3m3 3bed4x 3c4ogd 3cjwf 3d18s4 3d5jf5 3euhbx '
+'3ev85o 3f4e55 3fglz3 3g0au 3gqmme 3h1gdp 3i1lm6 3iaylk 3l4qjy 3nxo6m 3p7rub 3pannm 3pnzzz 3qe66u 3qomr3 '
+'3r0sio 3rhk0v 3s3fg5 3sesep 3ut2uh 3v1u7e 3v4qi1 3vy9a5 3wt8yl 3ydl 3zpton 410tll 43pgk4 45vb1p 46maz '
+'46nhmc 47fhb4 47odca 48wwbp 4ckuow 4clad9 4d6z24 4dd0g4 4emadq 4f9flp 4g8w4l 4gh52j 4gzeke 4hfps0 4imton '
+'4jidtq 4k1gl0 4ke6k3 4mtnt1 4nuqoj 4ok4b3 4ple3k 4qerac 4tkug1 4tv4w5 4ucli9 4y70u1 4ybyh8 50edn6 51egrg '
+'5232bt 52690m 541ejr 55980z 55vwph 5625xn 56kt3 573yj3 59av1z 5amr87 5cnykw 5cqp0u 5erf8q 5eyeoi 5fa3o2 '
+'5fmtcg 5i7jlb 5iwepw 5j7mw2 5liwsf 5mtpji 5nc2gq 5oknt4 5qy9o 5reu0q 5slyjr 5uqvct 5url1 5vgz94 5whabe '
+'5wl2fn 5wspam 5wyywn 5x1709 5xatyz 5yrdti 5z68dg 5zp3qh 61xfq0 63ee8s 63fim1 63fv44 64pv0p 668zcj 66eyz7 '
+'66p2z1 66q5q0 67ap62 68nuis 6aou3n 6b4o6y 6bdcek 6bvzf2 6cd7lj 6d3imq 6dja4l 6dpds 6emfjd 6esoub 6fiu4b '
+'6h2vbs 6lopi5 6q26lv 6qf82x 6qvcl7 6sbvuy 6tcy7o 6wabpe 6wxdu6 6yf13m 70d9ti 70q1bj 70rua3 71ao58 71i114 '
+'7600mf 76qfrt 77jr5o 78rw2f 79ae44 79zqpg 7anwps 7aoesz 7bw6sz 7d43pk 7dl6wv 7ecfn 7fvg6v 7g6l8l 7h92ao '
+'7ia7h4 7kr3mq 7ldgf5 7lln08 7lo0ag 7m7gqk 7msg5m 7ntbki 7oukfl 7pej9w 7qowyk 7roy5j 7tk10y 7twh4m 7uith3 '
+'7ukpxe 7vp93d 7w5n97 7yeewq 7ylz2h 7zhzks 808f47 808qha 812id5 82i5kv 82rsnp 83u84y 83vu95 84w2df 86ifx1 '
+'86p5nj 87ftm4 87t682 88r5kj 89hmez 8auksg 8b1k3k 8bem7d 8c0kqv 8d64bs 8ey57t 8gwn6c 8h2nhe 8hdgl5 8ic5z2 '
+'8ji6v2 8jqiif 8jvw80 8k1nbi 8k1xv0 8k3ds5 8m4v5v 8mbjkt 8ngv3f 8nnelk 8ov1gl 8p184k 8pkfod 8rr5t3 8rs77y '
+'8sq7dm 8sx0al 8tgasr 8toahk 8uxmvj 8vh18i 8yv737 911pve 91ilij 91qlly 92pe1r 93l3sm 93qo7o 93zdcn 946ze '
+'95e1co 961usg 966pme 98hykb 9avxzl 9axuw2 9bkjdy 9cxwdw 9dmvhd 9eqlf8 9jdk7h 9je20r 9kzobs 9mxx6n 9n3721 '
+'9nxvdx 9rbau8 9roj5m 9syg91 9tw5he 9ty4af 9ukv1n 9v35t7 9vq543 9wpdwh 9yjb48 a0yr06 a12zup a13qhm a1y2me '
+'a4q3vb a52qts a9nev6 a9oraw aa9p7g adjp8f adwv4s afhn0a agnw7i ahfz68 ai7e5p aiqytd aiytr9 ajieex akbyv7 '
+'amaqwf aokwsh aqlhh0 ar64k0 atlftv au3vjl axhxx0 axqv1t axwut9 b14tbu b3sit1 b3z9qq b3zjb2 b7up8w b8ewv4 '
+'b9c6m2 ba9lln bacxr2 ban50y bb7jbi bc8s5d bc949v bcvznv bd9s6a betjt5 bgco33 bhg94i bid341 bks1z4 bm94b1 '
+'bmg26w bnovun bnuwd9 bq85xz bqt1yq brirh5 bs6qzr bxjulr bylmpr byt9bh bzsy1a c0wj5z c37swn c39gwo c3bntz '
+'c3xyvl c4tc2j c5si73 c5x05h c6rfzx c7ay0 c7mf2x c7vnw6 c8ucwu c90xoy c9tygz ca3rkd cabuf5 cb5jo8 cdok4r '
+'ce6e3u cfc9df cg1ve4 cgskj5 ch45ag chfepx cjjc0g ck9vcy cnnxl5 cov17n cpkluw cqswjw cqzvrt cskyr3 cu6jkh '
+'cu8o9a cuwphj cws08p cyw2gr czkckc d10vbg d1l7rc d2jsph d5j8nj d5qi95 d81rsf d8juba da022b da6c4o dak9yh '
+'davjh dccuit dd00tv dfe9mt dh97s4 dhcfrt dhidsd divhv8 dlifxh dm07ml dnc1js dndof2 dnwz3b doq194 dp07tp '
+'dpjedd dqnq1w dt8kbb du09qs dufxz0 dusq9e dv7t62 dwkq3x dyf5eo e2rc7j e4s39b e53uwr e5dpuz e5imkf e5uclb '
+'e60myb e85vx0 e8bze5 e9g3w9 e9jiy5 eauk8v ecm45l edmweo egagmv egfmz2 egyqn6 eiio95 eiw8x5 eqflcs eqx11n '
+'ergy38 erogn7 errxrn esuacg eumu63 ewww3g ez2s5a f0peve f124s9 f2jyy9 f3zayb f4t23 f63jug f6i4cp f7fd71 '
+'f93etq f9cjhz f9prx9 farwaq fasors fd5mfz fhmfhf fhns8l finoki fjevid fljrnm flrkr3 fp353l fqh4c3 frzpcs '
+'ft7lq8 fv0oar fvmm5d fwxsxt fx4d81 fzhmoj g0k5y5 g0qjmw g1goyh g44cos g4ln99 g5d7ql g5to7e g5v9gq g722gg '
+'g7vupe ga2gv3 gb2iz3 gb9o1i gc3dib ggybaj ghy5pi gij93r gim953 gj8oxz gj9u7y gl9r37 gogqla gpyci7 gtnw36 '
+'gubcd gyqw8j gz5o80 h0l8nj h1maqy h2kvco h3so8j h9vgrm ha1a5e ha5czw hagnfi hb59o4 hb7awe hbhaz2 hg40t0 '
+'hgj8rt hiowh3 hjeiv5 hk1go9 hkpoql hlc5xd hm9gg1 hna9qb hno77c ho4ihx hp0sq hp9bm6 hpl3ra hq2pis hrl1ry '
+'hsn5u0 hte3iw hty2mb hube7k hublf4 hudmnh hvhrv1 hvniao hxh20t hybw29 hyw3h5 hzbrdf i0l5wt i0ploc i12n9j '
+'i2nbtr i2ztob i3nkn5 i4pqgi i4ybwy i5vrvc i6nog i6odhp i6vz85 i7358c i7bi2v i7kqaw i7v2er i88kaw i8iugl '
+'i8zhm7 i99koe i9dmj1 ibr4bg icxqk9 ietymi if1ysb if5j31 ih4rjw iho2dv ihrqvt iiyyya im6v2p imhw7x imvet9 '
+'imxknv imyzy8 in6mc8 in9ecw inm0cs inq3g5 io5vfk ipctqq iqd3x7 iqp97q iqvqs9 ireqel is1ryw isbsy8 itfohj '
+'iw2080 iw361q ix5ijl ixjvlv izd9hj iztz97 j1eg4c j45da1 j4cgs6 j4fdls j4qjh8 j7e4ig jaxmur jb84r7 jbj0dt '
+'jdispg je6tuu jf0w9e jf5c0f jhnf82 jk4ezr jl3nbr jlqf8r jp2xnt jpoyb8 jqi345 jqrwx3 jsm9yj jtfmlf jthisl '
+'ju6mr6 juqs1l jxi33s jymtlr jz8ghg k22ac8 k2j7e7 k34bzw k3ls5v k4s0hk k6bwfh k7xiv1 k85zv9 k9f8z1 k9sofc '
+'k9vw1h kbb8zz kcorf9 kdu75r kfe5sw kfuzf0 kga5ak kgbguo khnhkp ki4spp ki51sj kj4vgm km40p6 kneaug kovv4l '
+'kowjie kphdb krdfe6 kscl6q kt2xup kvjt7e kxzp9r kz8qps l07pn l0ndpe l0nl0i l22t6p l3ekj7 l4eiqh l4ivax '
+'l833vt l8fmzh l8karx l8lbrj l9456n lcaa6u lcz3hd leegbv leely7 lg0plk liz8j5 llmtkh lly9y6 lnax0k lnrxjj '
+'lpmiq9 lqqhxr lrcuvs lrm2xt ls189k ltlqhw lv3jb9 lw5ayo lwbeji lwl1vq lwn57p lwrf7 lxl6gv ly10s4 ly6do '
+'lzzwzi m1h1q5 m3erbs m4eer9 m4rwof m5lvpk m7y3wp m805ux m98ksx m9xfrz maibjn mbv2rx mc31zx mcd7s4 md0e1q '
+'md8hmw mdjwem mdna6h mdrosn mekzjh mertj4 mf6knn mgcbar mgxg91 mht9ks mlpeyw mn8ubb moapwt mojrgd mpozos '
+'mqlgpm mqox91 mr60q6 mrf8tj mru1lk msghgr msra27 mtknth mu1bue mux92b mvp0nv mw1jb9 mwrpuv mycb74 mynbj '
+'mzenum n3297y n3ifcc n427f n7btt3 n8nq0x nauic9 netql6 nhkvse nib03g niem2e nkg5ai nko8r9 nl7sxy nlbm6c '
+'nmlk69 nmwy8u np6wvd npdx2s nq0tgf nrgcg4 nuajml nvkbjm nw3efu nw45dq nw9cq0 nwfk4 nz2k6z o2fqxs o2od3 '
+'o5noc1 o68jfg o9re8t ocrbxw ocsbvx oddott ofppgx og6ro6 ogbbwo ogw5yn oh38lx oi4uac oiiyw5 okhpx1 ol19st '
+'omv2p6 onsjqz oo9nen oocj6 oojzcj op0w3k op1be opqlk7 optacl osb1yx owbyxd owypaz oyrzbe oz1zzn oz5a3w '
+'p15ph4 p39p9u p46skw p5bj3d p5ubvj p6h4zr p9vzj8 pa1rii pdmay pdo44a pes6d5 pesjtw pg6j5n pjc5jf pkh94s '
+'pla07d ploea4 pm5a3j pm5pe2 pnmtq8 pnr2fy po1lwv ponx2r pquljh prbgeu prhote prkh7 przqoa pu8wza pu9cdj '
+'puedx pvr21s pwr4f9 pwt7p0 px8kng py5hef py9swt pygpju pzg6pg pzpsk1 q0nz1h q2bp8t q2vudu q3wsjp q47021 '
+'q5ci1o q60ivi q7p9qo q8bkth q8uqyf q981ng qaso87 qb7dv2 qco9ig qcrpca qfhppw qfhtub qjyo0 qk87wp qm22b5 '
+'qmynct qpfoej qpk401 qqfjp1 qs3p7y qslovh qts8jr qttano qun7f1 qwtew7 qx1qss qz14g6 r0rcbb r0xz69 r1qcga '
+'r2vznq r3gxbu r3m8c9 r4z22f r68a7b r68wuf r6kj0n r6u95q r6xzxm r7gey0 r9g7bo rbe9k rd20ry rdr9gs rflto0 '
+'rgrtjt rhuoli rikp40 rlhbef rnxrta ro04st rp9qgj rpbmw0 rqt2q1 rrzgor rt3zw rt4uqf rui3yr rvt38h rw2m08 '
+'ryjz5e rz1xpd s08uts s24n60 s2qlce s3na1t s3pufi s5jzn9 s5nt7a s5r9gl s5vfjx s6rxgk s84kp3 s8psjz sbms6y '
+'sc864s se4hf7 sfjkfx sgu6n2 shzn7p sii9jl sjpbx5 sk9jnj skiycu sm6jk5 smhy9t sn0qrh sohfn3 spmkb1 sr2l3r '
+'srl72b srtdo8 stc9o6 svipa5 svmhct sztf0j t1a26 t1jsp6 t1u3uf t2ikb5 t3buwn t40ea5 t4xec2 t55udl t5mvbf '
+'t5ultr t9842l t9fk6d t9v1b4 tadju7 tc30te tcfc90 tcyb29 tdts6w teii50 tfxrzm tjv5gk tkyzgd tl22yq tlpejr '
+'tm0nfx tm1zo9 tpnzcr tsqfuq tuarsp tw1zmt twtvre ty6j3q tygq4p tz7ad8 tz8w6s u0uvpv u4mnwu u6jwbe ua60ow '
+'ual28h ubtws9 udc74d uesdi7 uf9khn ugj23r uhc78k uia2yd uj4z8h ujgyls ujmwwk ukbxrr uke2r3 ulkxzn un67ax '
+'unffm8 unv38a uo0k7u uo4y85 uob29y upd4f0 uqav2k utheqy utklgn uv2qy uwo63a uy4c8b uy63uq v4mzht v4tadj '
+'v7sgn6 v8ehdr v92h6t v9cqe4 va2zwq vaw9xa vcpi71 vdj9o9 vdk1r9 vffrid vhmgq6 vhv8af vijk0m viy1j3 vj52u1 '
+'vnv5ci vp6qv vp8838 vr0sn5 vrjpyo vrm1sj vtxukt vu8oog vwcm9r vyec7k vzbrre vzjfpj w0jfq w2wwz5 w3j27j '
+'w5c1qp w5f88r w5se19 w76fsf w7aq8q w8d4dp w94jj0 w99uy8 w9dc9i w9sarf warw90 wbdikv wbw1el wklect wlg8hg '
+'wlhqpw wma8lo wncarj wpnhw5 wqa9za wsduoy wtaas2 wu63fj wuo6zx wuyu45 wwnfb wwwt3s wze128 wzjshk x2m0p1 '
+'x2pfhd x31wj5 x36dr x5v5rv x6fwz4 x6puje xaau7i xbm0m0 xc4jcd xdvxrr xemp2n xey3ml xfmnac xi61gb xi78rl '
+'xkdzri xpefxi xr902f xszlze xvekil xvxb62 xweasf xwt269 xwtl3 xx74ht xy7dhm xyg4kg xz6vuj xz8nui y0qgiu '
+'y1ebcm y1w504 y46vxm y526uh y5aetw y8dnry y8ymd7 y9ssz6 yaqcxq yaw9vu ycuj4c ye0fld yeojal yfn208 ygawjn '
+'yhlggl yhswgw yjj59d ykss3c ylj07w yo5dan yob34i yp73qj ypioy yq2oqv yq8lmg yrkqya yro68e yshld7 yt1pwt '
+'ytrh25 ytul07 yztr2t z1ihvu z3f3r z5hq7p z91oma zate05 zbqhiq zbz15j zc2von zdz6fq zf5e79 zfjjsg zg1nee '
+'zhuowe zmmsqz zpkm8k zpm8bx zq4zww zq6lkf zsjpgd zsrc10 ztdcnp zwintc zwlbjl zwpjsj zx3sey zxv7tb zxwg32 '
+'zyaa3e zysakm zzlmgv zzqf2q ';
var NEAR=null;
function fnv(s){
var h=0x811c9dc5;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
return h>>>0;
}

function nearName(first,last){
if(!NEAR){NEAR={};NEAR_TXT.split(' ').forEach(function(x){if(x)NEAR[parseInt(x,36)]=1;});}
var l=String(last||'').toLowerCase();
return!!(NEAR[fnv('~'+l)]||NEAR[fnv(String(first||'').toLowerCase()+' '+l)]);
}

function farFrom(list,i,last){
for(var k=0;k<list.length;k++){var j=(i+k)%list.length;if(!nearName(list[j],last))return j;}
return i;
}

function fixFirst(list,first,last){
var i=list?list.indexOf(first): -1;
return i<0|| !nearName(first,last)?first:list[farFrom(list,i,last)];
}


var PRESS_LINES={



sch_welcome:[
'{name}, aged fifteen, is in the {club} first XI. The headmaster announced it in assembly, between the lost property and the lunch menu.',
'The {club} newsletter welcomes {name} to the first XI. The kit is in the pavilion.'
],
sch_debut:[
'First XI debut for {name}. The master in charge of cricket wrote it in the book in pencil, in case.',
'{name} plays for the {club} first XI. The family is on the boundary with a flask of tea and very strong opinions.'
],
sch_fifty:[
'The headmaster mentioned {name}\'s {runs} against {opp} in assembly. Then came the homework notices. The applause was for the runs.',
'School newsletter: "{short} {runs}, a fine innings against {opp}. Spelling tests are on Thursday."'
],
sch_hundred:[
'A HUNDRED for {name} against {opp}! The headmaster has given the whole school a half-day. Then taken it back. Then given it again.',
'School newsletter, front page: "{short} {runs}". The rest of the page is the canteen menu, which is also very good this week.'
],
sch_threefor:[
'{name} took {figures} against {opp}. The master in charge of cricket nodded once. Coming from this teacher, that is a standing ovation.',
'School newsletter: "{figures} for {short}. Well bowled. The nets will be repaired by Friday, the caretaker says."'
],
sch_fivefor:[
'FIVE WICKETS for {name}: {figures} against {opp}. The headmaster read the figures out twice in assembly, the second time slower.',
'School newsletter, front page: "{short} {figures}". The photograph is a little blurry.'
],
sch_duck:[
'A duck for {name} against {opp}. The groundsman says the pitch did a bit.',
'Out for nought against {opp}. The master in charge of cricket says it happens to everyone, and sent {name} to the nets with a smile.'
],
sch_potm:[
'Player of the Match for {name} against {opp}. The prize is a book token and a handshake from the headmaster. A firm one.',
'{name} is Player of the Match against {opp}. The school newsletter has a photo. The tie is not quite straight.'
],
sch_press:[
'The school newsletter covers the match against {opp} in a short paragraph and a long list of who forgot their whites.',
'The headmaster watched an hour of the match against {opp} from the office window, and reports seeing everything. Two overs, in fact.'
],
sch_poor:[
'A quiet day against {opp}. The master in charge of cricket says next week, and means it kindly.',
'Not the day against {opp}. The school nurse has a biscuit for that. The school nurse has a biscuit for most things.'
],
sch_champion:[
'{team} win the {comp}! The headmaster rang the old bell. The old bell has not been rung since the roof was fixed.',
'{team} are {comp} champions. The trophy goes in the front hall, next to the photograph of the school dog.'
],
sch_award_runs:['Leading run-scorer in the {comp}: {runs} runs. The prize-giving is in the hall on the last day of term. Wear the blazer.'],
sch_award_wkts:['Leading wicket-taker in the {comp}: {wkts} wickets. The prize-giving is in the hall on the last day of term. Wear the blazer.'],
sch_declared:['{name} was {runs} not out at the declaration. The master in charge of cricket made the call, and says sorry. Not very sorry.'],
sch_saved_draw:['{name} batted out the last session against {opp} to save the Big Match. The whole school watched from the bank. The bell rang late.'],
sch_offer:[
'{team} would like {name} to join them next season. The letter came to the school office and the secretary read it twice.',
'A club has called the school: {team}. The headmaster says the decision is yours, then says it again, louder, to the parents.'
],
sch_signed:['{name} will play for {team} next season. The school newsletter wishes {name} well and asks for the first XI cap back.'],
welcome:[
'{club} have registered {name}. The form was filled in by the club secretary.',
'You join {club} in {town}. The club captain shook your hand for slightly too long and said "right".'
],
debut:[
'{name} makes a {level} debut for {team}. A quiet start, which the selectors like.',
'First {level} match for {team}. You were handed a cap. It smelled of the previous owner.'
],

u19_debut:[
'An Under-19 debut for {team}. The cap is a size too big and the blazer two. The team manager says everyone grows into them.',
'{name} plays for {team} for the first time. The scorebook spells it right. The team sheet does not.'
],
cap:[
'{name} is presented with {format} cap #{cap}. It is slightly too big. It will always be slightly too big.',
'{format} cap #{cap} for {name}. The presentation took nine seconds. The photographer asked for another nine.'
],
callup_domestic:[
'The {team} selectors have called and left a voicemail with your name in it.',
'Call-up: {team} want you in the {comp}. The letter was addressed to "the batter from {clubShort}".',
'{name} is called up by {team}. {club} are proud, and a little short of a batter.'
],
callup_franchise:[
'Injury replacement: {team} need a body for the {comp}. The contract fits on a napkin. It is a napkin.',
'{team} have signed {name} as a late replacement. Their scout saw one innings and "a general vibe".'
],
atour:[
'Selected for {nation} A. The A stands for "almost", according to a man at the bus stop.',
'{name} named in the {nation} A squad for {opp}. Pack light: the kit bag is shared with the physio.'
],
selected:[
'{name} is named in the {nation} squad for the {comp} against {opp}. The chairman of selectors mispronounced it, confidently.',
'National call-up. The {nation} selectors describe {name} as "a cricketer", which is accurate.'
],
recall:[
'Recalled. The {nation} selectors say they "never stopped believing". They also never phoned.',
'You are back in the {nation} squad. The team manager has found your old tracksuit. It was in his car.'
],
dropped:[
'Dropped. The chairman of selectors says it is "not personal". He then did not return your pen.',
'You have been left out of the {nation} squad. The press release was one line long and spelled your name wrong.',
'Dropped by {nation}. A reporter asks how you feel. You say "fine". He writes "fine" in capital letters.'
],
fifty:[
'{name} makes {runs} off {balls} against {opp}. The groundsman nodded once.',
'A fifty. The dressing room applauded politely, then went back to the sandwiches.',
'{runs} runs from {name}. The old scoreboard ran out of number cards.'
],
hundred:[
'A hundred for {name}. The members\' stand is on its feet.',
'{runs} off {balls}. The local paper runs it on page two, under the dog show.',
'Century against {opp}. You raised the bat. A pigeon left. Everything else stayed exactly the same.'
],
threefor:[
'{figures} for {name}. The batters walked off looking slightly betrayed.',
'{name} takes {wkts} wickets against {opp}. The captain says "good" and nothing else.'
],
fivefor:[
'Five wickets, {figures}. You celebrated by asking if there was any cake left.',
'{figures} against {opp}. The ball has been kept. It is in the kitchen drawer with the batteries.'
],
duck:[
'{name} out for 0. The club photographer took a picture of the scoreboard anyway.',
'A duck against {opp}. The walk back was long. The walk out had been much shorter.',
'Nought. The coach says "these things happen". He says it every time. He means it every time.'
],
potm:[
'Player of the Match: {name}. The prize is a voucher for a shop that closed in March.',
'{name} is Player of the Match against {opp}. The trophy is a mug. It still has the price sticker on it.',
'Player of the Match. The interview lasted four questions. You answered three of them.'
],
champion:[
'{team} win the {comp}. The trophy is lifted, then put down carefully because it is heavier than it looks.',
'Champions. {team} celebrate with a lap of the ground at walking pace, then a sit-down.'
],
award_runs:[
'Leading run-scorer in the {comp}: {name}, {runs} runs. The award is a certificate and a handshake.'
],
award_wkts:[
'Leading wicket-taker in the {comp}: {name}, {wkts} wickets. The plaque is engraved "Bowler".'
],
award_series:[
'Player of the Series against {opp}. The trophy is a framed photograph of the trophy.',
'{name} is Player of the Series. The team manager says "well done" and means it, which unsettles everyone.'
],
award_emerging:[

'{name} is the {nation} Emerging Player of the Year. The trophy is a small glass cricket ball. It is already chipped.'
],
award_year:[
'{name} is the {nation} Cricketer of the Year. The speech was eleven words. Two of them were "thanks".'
],
offer:[
'{team} have made an offer: {salary} a season. It includes {perk}.',
'Your agent forwards an offer from {team}. It includes {perk}. He has highlighted the perk.'
],
signed:[
'{name} signs for {team}. The pen did not work. A second pen was located.',
'Contract signed with {team}. The club shop has already misprinted your name on a shirt.'
],
runs1000:[
'{name} passes {n} career runs. The club statistician underlined it twice, then had a lie-down.'
],
wkts100:[
'{n} career wickets for {name}.'
],
rank_top10:[
'{name} enters the top 10 of the world {discipline} rankings. The rankings website crashed, but not because of that.'
],
rank_top1:[
'You are the number one {discipline} in the world. Your mum has asked if that is "like the Olympics".'
],
retire_hint:[
'A journalist asks you about retirement. You ask him about his. It ends there.'
],


fmt_retire:[
'{name} retires from {fmt} at {age}, to focus on {rest}. The board says it "respects the decision" and would like the blazer back.',
'It is official: no more {fmtShort} for {name}, aged {age}. {rest} from here. The kit man has been told. The kit man took it badly.',
'{name} calls time on {fmtShort} at {age}. The press office has ordered fewer chairs: it is a smaller announcement than a retirement, but not by much.'
],
fmt_comeback:[
'{name} un-retires from {fmt}. The selectors have been told. They have not said anything yet. They have been seen with a calculator.',
'The comeback: {name} is available for {fmtShort} again, aged {age}. The blazer is back from the dry cleaner, with the ticket still pinned on.'
],
fmt_back_in:[
'Back in the {nation} {fmtSquad} squad. The comeback is on. The retirement speech has been filed under "drafts".',
'The selectors were convinced: {name} is in the {fmtSquad} squad again. The old locker still had the same sandwich in it.'
],

wcq_qualified:[
'{nation} are going to the {wc}. The qualifier is won where it matters: in the semi-final.',
'QUALIFIED: {nation} will be at the {wc}. The dressing room is very loud. The physio has asked everyone to stop jumping on the massage table.'
],
wcq_out:[
'{nation} miss the {wc}: out of the {comp}. The flights are cancelled. The kit bag goes back in the cupboard, slowly.',
'No {wc} for {nation} this time. The {comp} ended it. Four years is a long time. The selectors have started counting.'
],
wcq_qualified_away:[
'{nation} qualify for the {wc}, without you. You watched the semi-final on your phone.'
],
fmt_not_yet:[
'The selectors have not picked {name} for the {fmtSquad} squad this time. "We are watching," they said, which is what selectors say.',
'Not in the {fmtSquad} squad yet. The comeback needs runs and wickets first. The selectors are being polite about it.'
],
ageing:[
'Age {n}. The physio has started saying "at your age" in a kind voice.'
],
press:[
'A reporter asks whether you prefer day or night cricket. You say "yes". He writes it down.',
'Press conference. One question: "How was it?" You said "fine".',
'A fan asks you to sign a banana. You sign the banana.',
'The team bus left without you. It came back. The driver said sorry, twice.',
'A radio host asks for your "pre-match ritual". You say "the match". He seems satisfied.',
'The dressing-room kettle has been replaced. Team morale is described as "adequate".',
'You are recognised in a supermarket. The man asks where the lightbulbs are.',
'A coach says your technique is "unusual but legal". It is on a poster now.',
'A fan has made a flag with your face on it.',
'The groundsman asks you to keep off the square on match days.'
],
poor:[
'A difficult day against {opp}. The coach puts a hand on your shoulder, then forgets to take it off.',
'{name} struggles against {opp}. The local paper uses the word "workmanlike", which it means as an insult.'
],
win_big:[
'{team} beat {opp} comfortably. The opposition captain describes it as "a bit much".'
],

test_cap:[
'{name} is presented with Test cap #{cap}. It is a proper cap, wool, and it already smells of history and mothballs.',
'Test cap #{cap}. The old players formed a guard of honour. Two of them were asleep standing up.'
],
first_test:[
'History: {nation} play their first Test. {name} wears cap #{cap}. The whole country is watching.'
],
fc_debut:[
'First-class debut for {team}. Four days of cricket. Lunch is provided, all four times.'
],
test_hundred:[
'A Test hundred for {name}: {runs} against {opp}. The honours board painter has been booked. He charges by the letter.',
'{runs} in a Test. You took your helmet off. The crowd stood. The tea lady, crucially, also stood.'
],
test_fivefor:[
'Five in a Test innings: {figures} against {opp}. Your name goes on the board in gold leaf, then a typo is noticed.'
],
declared:[

'Your captain declared with you on {runs}*. {own.He} says it was "for the team". The team says it was for {own.him}.'
],
saved_draw:[
'Match saved. {team} batted out the last day against {opp}. A draw has never been celebrated this loudly.'
],
follow_on:[
'{opp} were made to follow on.'
],

event_squad:[
'{name} is named in the {nation} squad for the {comp}. The tournament badge on the shirt is sewn on upside down. It is staying.',
'{nation} name their {comp} squad. {name} is in it, between {own.a man called Dean|a woman called Deb} and the physio\'s {own.nephew|niece}.',
'The {comp} squad is out: {name} is in. The chairman of selectors read it out with the confidence of a man reading a shopping list.'
],
event_left_out:[
'Left out of the {nation} {comp} squad. The chairman says you are "on the standby list". The standby list is a sticky note.',
'No {comp} for {name}. The selectors went "a different way". The different way has a worse average.'
],
event_champion:[
'{team} win the {comp}. The trophy goes round the dressing room twice, then into the kit bag with the wet towels.',
'World champions. {team} lift the {comp} trophy on the stage.'
],
event_award:[
'{name} is {award} at the {comp}. The trophy is real silver. Even the engraving is spelled right.'
],




captain_appointed:[
'Captain of {team}: {name}. The coach handed over the toss coin like a family heirloom. It is the smallest coin in the country.',
'{team} announce you as captain. The previous captain has offered "any help you need", then left for a holiday.',
'{name} is named {team} captain. The toss, the team talk and the field are yours from the next match.',
'{team} name {name} as captain. The first job: the batting order, written on the dressing-room board, in pen.'
],
captain_appointed_nat:[
'You are named {team} captain. The chairman of selectors announced it at a press conference. You said "thank you" four times.',
'You are the new {team} captain. You walk out for the toss at the next match in the blazer.',
'Captain of {team}: {name}. The coach handed over the toss coin like a family heirloom. It is the smallest coin in the country.',
'You will captain {team}. The selectors want a fresh start; you get the toss, the field and the questions afterwards.'
],
captain_stripped:[
'You have been relieved of the {team} captaincy. The statement thanked you "for your service", in one line, near the bottom.',
'A new captain for {team}. {name} goes back to the ranks. Someone else goes out for the toss now.'
],
captain_resigned:[
'You step down as {team} captain. "To focus on my own game," you said. The nets are booked for six tomorrow.'
],
captain_won:[
'Captain {short} gets the win. The team talk was eleven words. Nine of them were "keep it tight".'
]
};

var WORLD_LINES={
upset:['Upset: {winner} beat {loser} ({text}). The {loserNation} board has been asked to "look into it".'],
big_win:['{winner} thrash {loser}: {text}.'],
series:['{winner} win the {comp} against {loser}, {score}.'],
milestone_100:['{player} ({team}) makes {runs} against {opp}. {ordinal} {format} hundred.'],
milestone_maiden:['Maiden {format} hundred for {player} ({team}): {runs} against {opp}.'],
milestone_double:['A double century: {player} makes {runs} for {team} against {opp}.'],
milestone_5w:['{player} takes {figures} for {team} against {opp}.'],
milestone_runs:['{player} passes {n} {format} runs. The scoreboard needed a fourth digit.'],
milestone_wkts:['{player} reaches {n} {format} wickets.'],
retire:['{player} ({nation}) retires at {age}. {legacy}','{player} hangs up the boots at {age}. {legacy}'],
debut:['Debut: {player} ({role}) is named in the {nation} squad. {hint}'],

quit_format:['{player} retires from {format} cricket at {age}. {He} plays on in {rest}.',
'{player} calls time on {his} {format} career at {age}: {rest} from here.',

'{player} retires from {formatPl} at {age} to focus on {rest}.',
'{player}, {age}, is done with {formatPl}: {rest} only from now on. The {format} side has a hole and a spare shirt.'],
promoted:['{player} ({age}) steps up from {from} to {team}.'],
signing:['{team} sign {player} ({age}) from {from}.','{player}, {age}, earns a {team} contract after a big season at {from}.'],
scout:['One to watch: {player}, {age}, {arole} at {team}. {hint}','The scouts are talking about {player} ({team}), {age}. {hint}'],
scout_like:['One to watch: {player}, {age}, {arole} at {team}. The scouts say {he} plays like a young {like}.',
'The next {like}? The scouts are watching {player}, {age}, {arole} at {team}.'],
recalled:['{player} is recalled by {nation} after a strong run of form.'],
dropped:['{player} is left out by {nation}. "Form," say the selectors, and nothing else.']
};









var NEWS_MORE={
fifty:[
'Fifty up for {name} against {opp}. The bat went up for a second, then it was back to work.',
'{runs} off {balls} for {name}. The coach wrote one word in the notebook, and it was a good one.',
'A half-century against {opp}. You touched your helmet to the dressing room and took a fresh guard.',
'{name} reaches fifty with a single into the covers. The applause lasted longer than the run.',
'{runs} for {name}. The opposition captain moved a fielder back to the rope, which is a compliment.',
'{name} makes {runs} against {opp}, and the team total looks a lot better for it.',
'A fifty. You changed your gloves on 49 and got there in the new pair.',
'{runs} against {opp}. You raised the bat to the dressing room, and they all stood up.',
'Your fifty was on the scoreboard before you had finished the run.',
'{name} gets to fifty against {opp} and asks for water. The twelfth man was already on the way.',
'{runs} off {balls}. Your partner tapped gloves with you, then pointed at the scoreboard.'
],
hundred:[
'{name} makes {runs} against {opp}. The whole ground stood up, including the stewards.',
'A century. You took your helmet off and the wind did something odd to your hair.',
'{runs} off {balls} against {opp}. The scoreboard operator had to find the third digit.',
'Three figures. The team bus waited outside, engine running, while you did the interviews.',
'A hundred against {opp}. The bowlers clapped it, which they did not have to do.',
'{name} brings up a hundred with a boundary. The noise reached the car park before the ball did.',
'You made {runs}. The coach shook your hand, then sat down for a rest.',
'A hundred against {opp}. You took off your helmet and the crowd saw how tired you were.',
'{runs} today. The ground announcer said your name twice, the second time louder.'
],
threefor:[
'{figures} for {name} against {opp}. Three batters walked back, each one looking at the pitch.',
'You take {wkts} wickets. The captain kept you on for one more over, then another.',
'Three wickets against {opp}. The keeper said "bowled" after every ball, and was right three times.',
'{figures}. You bowled the batters in front of their own fans.',
'{name} finishes with {figures} against {opp}. The ball has a scuff on it shaped like a smile.',
'A useful spell: {figures} against {opp}. The scorers had the bowling figures in big letters by tea.',
'{wkts} wickets for {name}. The batters who stayed in were very careful after that.',
'{wkts} wickets against {opp}. The fielders ran to you after each one, a little slower each time.',
'Figures of {figures}. You hit the top of off stump twice, and the coach will show the clips to everyone.',
'Three wickets against {opp}. After the third one the umpire handed your cap back with a small smile.',
'You finish with {figures}. The opposition coach wrote your name in a notebook and underlined it.'
],
fivefor:[
'You take five: {figures} against {opp}. You held the ball up to the crowd and nearly dropped it.',
'Five wickets. The captain gave you the ball at the start of the day and never asked for it back.',
'{figures} against {opp}. The batters will be watching the video of it tonight. So will you.',
'A five-wicket haul for {name}. The team-mates queued up for a high five. It took a while.',
'{name} finishes with {figures}. {opp} were bowled out before the drinks trolley came out again.',
'Five against {opp}. This ground has an honours board, and your name is going on it.',
'A five-for. You led the team off the field with the ball held up, the way the old players did.',
'You take five against {opp}. The whole team signed the match ball, and it is going on your shelf.'
],
duck:[
'{name} out for 0 against {opp}. The walk back took longer than the innings.',
'Nought. The bowler who got you is having the best day of the month.',
'A duck. The coach says the first ball of the next innings counts the same as any other one.',
'Out first ball against {opp}. You were padded up for an hour for that.',
'{name} is out for nought. The scoreboard shows the 0 for a long time, as scoreboards do.',
'No runs against {opp}. The bat goes back in the bag and comes out again next week.',
'A duck. Your team-mates are being very kind about it, which is worse.',
'Out for 0 against {opp}. You were back in the dressing room before the next batter was ready.',
'Out for a duck. The coach put an arm round you and said nothing, which helped.',
'Nought against {opp}. You went to the nets after the match and faced a hundred balls.',
'No score for {name}. Next week the scorebook starts on a clean page.'
],
potm:[
'Player of the Match: {name}. The cheque is the size of a door and has to go home on the roof rack.',
'You are Player of the Match against {opp}. You thanked the groundstaff first, which they liked.',
'Player of the Match against {opp}. The presenter asked about the plan. You said there was a plan.',
'The match award goes to you. Your team-mates made you carry the kit bags as well.',
'Player of the Match: {name}. The trophy is glass, quite heavy and already in bubble wrap.',
'You take the match award against {opp}. You said "thank you" four times in a short speech.',
'Player of the Match: you. The presenter said your name right first time. It has been a good day.',
'Player of the Match against {opp}. The trophy is a small silver bat with your name spelt right.',
'The match award against {opp} goes to you. Your mum has already asked for a photo of it.'
],
champion:[
'{team} win the {comp}. The captain lifts the trophy, and the photographer gets the picture on the second try.',
'{team} are champions of the {comp}. The trophy is passed round the team, and everyone gets a turn.',
'{team} win the {comp}. The team photo was taken six times because somebody blinked in all of them.',
'Champions: {team}. The groundstaff got the trophy first, for a photo. It was only fair.',
'{team} win the {comp}. The players do a lap of the ground. The fans stay for the whole lap.',
'The {comp} goes to {team}. You held one handle of the trophy and the captain held the other.'
],
award_runs:[
'Leading run-scorer in the {comp}: {name}, {runs} runs. The other batters on the list are a long way back.',
'{name} tops the {comp} batting with {runs} runs. The trophy is a silver bat, smaller than a real one.',
'Most runs in the {comp}: {name}, {runs}. The bowlers of the {comp} will be glad it is over.',
'{runs} runs in the {comp} for {name}, more than anyone else. The award comes with a dinner and a speech.',
'The {comp} batting award goes to you: {runs} runs. You kept the scorecards from every innings.'
],
award_wkts:[
'Leading wicket-taker in the {comp}: {name}, {wkts} wickets. The batters of the {comp} are pleased it is over.',
'{name} tops the {comp} bowling with {wkts} wickets. The trophy is a silver ball on a wooden stand.',
'You take the most wickets in the {comp}: {wkts}. Your bowling boots are on their third pair of laces.',
'{wkts} wickets in the {comp}, more than anyone else. The physio is proud of your shoulder.',
'The {comp} bowling award goes to you: {wkts} wickets. You thanked the fielders, who took a lot of the catches.'
],
award_series:[
'Player of the Series against {opp}: {name}. The trophy is the size of a teapot and twice as shiny.',
'Player of the Series: you, the one constant in a series full of changes.',
'Player of the Series against {opp}. The announcer said your name twice, the second time louder.',
'You take the series award. You said the team deserved it, and the team agreed.',
'Player of the Series. {opp} will be glad to see the back of you for a while.'
],
award_emerging:[
'{name} is the {nation} Emerging Player of the Year. The trophy is a young tree in a pot. It needs watering.',
'The {nation} Emerging Player of the Year: {name}. The award night has a buffet and a long list of names.',
'You are {nation} Emerging Player of the Year. Last year you were in the crowd at this dinner.'
],
award_year:[
'The {nation} Cricketer of the Year: {name}. The dinner had five courses and two of them were speeches.',
'You are {nation} Cricketer of the Year. Your old school has put it on the noticeboard.',
'Cricketer of the Year in {nation}: you. You wore a suit that fits, for once.',
'{name} wins {nation} Cricketer of the Year. The trophy goes on the shelf next to the first one from school.'
],
poor:[
'A quiet day for {name} against {opp}. The nets are open tomorrow at nine.',
'Not your day against {opp}. The coach says one bad match is one bad match.',
'{name} has a match to forget against {opp}. The video analyst has already sent the clips.',
'A hard day against {opp}. You were first into the nets the next morning.'
],
press:[
'A reporter asks if you have a pre-match routine. You say breakfast. The reporter writes "breakfast".',
'A young fan asks for your autograph on a cricket ball. You sign it near the seam, where it will last.',
'The team bus is late. You use the time to sign a programme for the driver\'s son.',
'The local radio station wants five minutes. You give them three, and they are delighted.'
],
test_hundred:[
'A Test hundred: {runs} against {opp}. Your name goes on the honours board here.',
'{runs} in a Test against {opp}. The dressing room stood on the balcony to applaud.',
'A Test century. You had waited your whole life for that single, and it was a quick one.',
'{name} makes {runs} in a Test. The five-day crowd stood up slowly, as five-day crowds do.'
],
test_fivefor:[
'Five wickets in a Test innings for {name}: {figures} against {opp}.',
'{figures} in a Test against {opp}. You led the team off and held the ball up to the pavilion.',
'A Test five-for for {name}. The honours board painter has been asked to clear some space.'
]
};
var NEWS_KEYED={
fifty:{
international:[
'A fifty for {nation} against {opp}. The TV graphic got your name right first time.',
'{runs} for {nation}. The commentators used the word "composed" four times.',
'{runs} off {balls} in {nation} colours. The selectors were in the stand, and they stayed for all of it.',
'An international fifty against {opp}. Your phone has 63 messages, most of them from your aunt.'
],
franchise:[
'Fifty for {team} under the lights. The owner clapped from a box with its own fridge.',
'{runs} off {balls} for {team}. The fan camera found your mum on the big screen. She was already waving.',
'A fifty in the league for {team}. The DJ played your name to a drum beat, which was new.'
],
domestic:[
'{runs} for {team} against {opp}. The national selectors get every scorecard, and this one is worth reading.',
'{name} makes {runs} for {team}. The local paper has it on the back page, with a photo.',
'A fifty for {team}. The members stood up to clap, then sat back down to finish their tea.'
],
late:[
'{runs} against {opp}. The knees complained afterwards, but the scorebook is happy.',
'A fifty for {name}, who has been doing this a long time now. The young players watched how it is done.',
'Another fifty from the old hand. {opp} have seen this before and still could not stop it.',
'{runs} for {name}. The physio says the legs are fine, in a careful voice.'
],
streak:[
'{name} makes {runs}, a third fifty in a row. The bowlers are running out of ideas.',
'Three fifties in a row now. The coach has stopped saying "well batted" and started saying "again".',
'Another fifty, the third in a row. {opp} tried a new plan, and it did not work either.'
],
comeback:[
'A fifty in your first games back from injury. The physio watched every ball from the boundary.',
'{runs} against {opp}, and the injury is behind you now. The strapping came off at the interval.',
'Back from the injury and straight into the runs: {runs} against {opp}.'
],
rival:[
'{runs} against {opp}, your rival\'s side. You made a point of not looking at their dressing room.',
'A fifty against your rival\'s team. The handshake at the end was a short one.',
'{runs} against {opp}. Your rival was in their side and saw every run of it.'
],
ground:[
'A fifty on your first visit to {ground}. The groundsman asked who you were. Now the groundsman knows.',
'{runs} at {ground}, a ground you had never played at before. You would like to come back.',
'First match at {ground}, first fifty there: {runs} against {opp}.'
]
},
hundred:{
international:[
'An international hundred for {nation} against {opp}. The anthem will sound different tomorrow.',
'{runs} for {nation}. Your hundred was on the evening news back home, before the weather.',
'A century in {nation} colours. You kissed the badge on the helmet. It tasted of sun cream.'
],
franchise:[
'A hundred in the league for {team}. The fireworks went off a bit early, at 98.',
'{runs} off {balls} for {team}. The team owner sent a message. It was all capital letters.',
'A league century for {team}. The fans in the cheap seats got most of the sixes.'
],
domestic:[
'A hundred for {team} against {opp}. The domestic game\'s best innings of the week, the papers say.',
'{runs} for {team}. The ground is small, the crowd is loyal, and they will talk about this one.'
],
late:[
'A hundred from the veteran. {opp} looked at the date of birth in the programme and could not believe it.',
'{runs} against {opp}. You raised the bat slowly, the way you do now, and the crowd waited for it.',
'Another century, years after the first. The young players asked how you still do it. You said sleep.'
],
streak:[
'A hundred, and the third big score in a row. The bowlers have started to bowl wide on purpose.',
'{runs}, another big one straight after the last. The opposition coach has asked for a meeting.'
],
comeback:[
'A hundred in your first games back from injury. The physio claims a share of it.',
'Back from the injury and straight to a century: {runs} against {opp}.'
],
rival:[
'A hundred against your rival\'s team. You did not celebrate any more than usual. It was hard.',
'{runs} against {opp}, with your rival in the field for all of it.'
],
ground:[
'A hundred at {ground} on your first match there. The ground has a new favourite.',
'First time at {ground}, first hundred at {ground}: {runs} against {opp}.'
]
},
threefor:{
international:[
'{figures} for {nation} against {opp}. The commentators replayed the second wicket four times.',
'{wkts} international wickets against {opp}. The bowling coach wrote the field down to use it again.'
],
franchise:[
'{figures} for {team} under the lights. The batters were aiming for the roof and found the fielders instead.',
'{wkts} wickets in the league for {team}. The big screen showed each one in slow motion.'
],
late:[
'{figures} against {opp}. A little slower than it used to be, and more cunning.',
'{wkts} wickets for the old hand. The young quicks asked what you did with the ball. You said "wait".'
],
streak:[
'{figures}, and three wickets or more for the third match in a row. The batters are reading up on you.'
],
comeback:[
'{figures} in your first games back from injury. The shoulder feels fine, thank you.'
],
rival:[
'{figures} against {opp}, your rival\'s team. You gave the ball to the umpire with a little extra care.'
],
ground:[
'{figures} on your first visit to {ground}. The pitch here likes you.'
]
},
fivefor:{
international:[
'Five international wickets: {figures} against {opp}. The ball is going in a frame.',
'{figures} for {nation}. The newspapers back home have the same photo on three front pages.'
],
franchise:[
'Five wickets in a league match: {figures} for {team}. In this league that almost never happens.',
'{figures} for {team}. The batters came to hit sixes and went home early.'
],
late:[
'{figures} against {opp}. The old shoulder had five more wickets in it.',
'Five wickets for the veteran. You walked off slowly, and the crowd stood for the whole walk.'
],
comeback:[
'Five wickets in your first games back from injury. The physio framed the scorecard.'
],
rival:[
'{figures} against your rival\'s team. Five wickets, and the rival was one of them.'
],
ground:[
'Five wickets on your first visit to {ground}: {figures} against {opp}.'
]
},
duck:{
international:[
'A duck for {nation} against {opp}. The TV cameras found you in the dressing room, staring at your bat.',
'Out for nought for {nation}. The replay shows it was a very good ball. That helps a little.'
],
franchise:[
'Out for nought for {team}. The DJ had to stop your walk-out music after a few seconds.',
'A duck in the league for {team}. The fans were still finding their seats.'
],
late:[
'A duck against {opp}. You have had them before and you have scored runs after every one.',
'Nought for the old hand. You walked off at the same pace as for a hundred, as you always do.'
],
streak:[
'A third duck in a row. The coach says to stop thinking about it, which does not help.'
],
comeback:[
'A duck in your first games back from injury. The body is ready. The timing will follow.'
],
rival:[
'Out for nought against your rival\'s team. Your rival made sure you saw the celebration.'
]
},
potm:{
international:[
'Player of the Match for {nation} against {opp}. The presentation was live on TV, so you stood up straight.',
'The match award in {nation} colours. You gave the cheque to the team fund, as players do.'
],
franchise:[
'Player of the Match for {team}. The prize is a car, for a week, with the sponsor\'s name on the side.',
'The match award goes to you. The franchise posted the clip before you were off the field.'
],
late:[
'Player of the Match, years after the first one. The trophy shelf at home needs another shelf.',
'{name} is Player of the Match against {opp}. The young players clapped the loudest.'
],
rival:[
'Player of the Match against your rival\'s team. You thanked {opp} for a good game, and meant some of it.'
],
ground:[
'Player of the Match on your first visit to {ground}. You would like to play here every week.'
]
},
test_hundred:{
late:['A Test hundred late in your career. The honours board here already has your name on it once. Now twice.'],
comeback:['A Test hundred in your first games back from injury. The physio watched from the balcony.']
}
};
for(var nk in NEWS_MORE)if(PRESS_LINES[nk])PRESS_LINES[nk]=PRESS_LINES[nk].concat(NEWS_MORE[nk]);
var LINE_MEM=400;



var NEWS_RECENT=3;
var NEWS_PLAIN={
fifty:['{name} makes {runs} off {balls} against {opp}.','{runs} for {name} against {opp}, from {balls} balls.','A fifty for {name} against {opp}: {runs} off {balls}.'],
hundred:['{name} makes {runs} off {balls} against {opp}.','A hundred for {name} against {opp}: {runs} off {balls}.','{runs} for {name} against {opp}, from {balls} balls.'],
threefor:['{figures} for {name} against {opp}.','{name} takes {wkts} wickets against {opp}.','{wkts} wickets for {name} against {opp}, {figures}.'],
fivefor:['{figures} for {name} against {opp}.','{wkts} wickets for {name} against {opp}, {figures}.','{name} takes {wkts} wickets against {opp}.'],
duck:['{name} out for nought against {opp}.','A duck for {name} against {opp}.'],
potm:['{name} is Player of the Match against {opp}.','Player of the Match against {opp}: {name}.']
};

function lineKey(t){return hashString(String(t)).toString(36);}

function newsState(p,key,v){
var S=p&&p.stats,log=S&&Array.isArray(S.log)?S.log:[],i,n;
var bat= /^(fifty|hundred|duck)$/.test(key),bowl= /^(threefor|fivefor)$/.test(key);
if(!bat&& !bowl&&key!=='potm'&&key!=='test_hundred')return null;

var j=p.formState&&p.formState.inj;
if(j&&j.backAt&&S&&S.matches-j.backAt<=3&&S.matches>=j.backAt){
var earlier=false;
for(i=log.length-2;i>=0&&log[i].n>j.backAt;i--){
if((bat&&log[i].bat&&(key==='duck'?log[i].bat.runs===0:log[i].bat.runs>=50))||(bowl&&log[i].bowl&&log[i].bowl.wkts>=3))earlier=true;
}
if(!earlier)return'comeback';
}

if((bat||bowl)&&log.length>=3){
for(n=0,i=log.length-1;i>=0&&n<3;i--){
var x=log[i];
if(bat? !x.bat: !x.bowl)continue;
var hit=bat?(key==='duck'?x.bat.runs===0:x.bat.runs>=50):x.bowl.wkts>=3;
if(!hit)break;
n++;
}
if(n>=3)return'streak';
}

var R=p.stories&&p.stories.rival;
if(R&&R.team&&v&&v.opp&&String(R.team).toLowerCase()===String(v.opp).toLowerCase()&&hashString(p.id+':rv:'+(S?S.matches:0))%2===0)return'rival';

var at=v&&v.ground&&S&&S.at?S.at[v.ground]:null;
if(at&&at[0]===1&&(S.matches|0)>(S.recFrom|0)+1)return'ground';
return null;
}





function pickLine(p,key,list,seed,v){
if(!list|| !list.length)return'';

if(key==='champion'&&v&&v.comp&&list===PRESS_LINES.champion){
var LT=leagueByName(v.comp);
if(LT){
v.league=String(v.comp).replace(/^the /i,'');
return freshLine(p,'lg_title',lgLines('lg_title',LT.id,'title'),seed,{gap:LG_GAP})||list[seed%list.length];
}
}
var K=NEWS_KEYED[key]||null,pool=list,st=null;
if(K&&list===PRESS_LINES[key]){
st=newsState(p,key,v||{});
var lvl=v&&v.level==='A'?'domestic':v&&v.level;
pool=list.concat(K[lvl]||[],p&&p.age>=30?K.late||[]:[]);
}


if(!p||typeof p!=='object'|| !(NEWS_MORE[key]||K))return list[seed%list.length];
var M=p.lineMem&&typeof p.lineMem==='object'&&p.lineMem.u&&typeof p.lineMem.u==='object'?p.lineMem:(p.lineMem={n:0,u:{}});
var lru=function(L){
var best=null,bs=0,bh=0;
for(var i=0;i<L.length;i++){
var id=lineKey(L[i]),used=M.u[id]|0,hh=hashString(seed+':'+id);
if(best===null||used<bs||(used===bs&&hh<bh)){best=i;bs=used;bh=hh;}
}
return{i:best,used:bs};
};

if(!Array.isArray(M.hs))M.hs=[];
if(p.season!==undefined&&M.s!==p.season){M.s=p.season;M.hs.push(M.n);if(M.hs.length>NEWS_RECENT)M.hs.splice(0,M.hs.length-NEWS_RECENT);}
var pick=null;
if(st&&K[st]&&K[st].length){var s0=lru(K[st]);if(!s0.used)pick=K[st][s0.i];}
if(pick===null){
var best=lru(pool);
pick=pool[best.i];

if(best.used&&M.hs.length&&best.used>M.hs[0]&&NEWS_PLAIN[key])pick=NEWS_PLAIN[key][lru(NEWS_PLAIN[key]).i];
}
M.u[lineKey(pick)]= ++M.n;
var ks=Object.keys(M.u);
if(ks.length>LINE_MEM){ks.sort(function(a,b){return M.u[a]-M.u[b];});for(var d=0;d<ks.length-LINE_MEM;d++)delete M.u[ks[d]];}
return pick;
}









var FRESH_GAP=5,FRESH_KEEP=240;
var FRESH_LINES={

press_skip:[
'{name} sent the media officer. The media officer read a statement about "taking the positives".',
'No questions answered: {name} had "a prior engagement". It was the ice bath.',
'{name} skipped the press conference. The team sheet was pinned to the door instead.',
'The press conference went ahead without {name}. The media officer answered six questions with the word "process".',
'{name} did not come out to the press. The reporters wrote about the weather instead.',
'An empty chair at the press conference. The photographers took pictures of it from three angles.',
'No press conference from {name} today. The coach did it instead and talked about the bowling plan for twenty minutes.',
'{name} left by the back gate. The press were waiting at the front.',
'The media officer read out a statement from {name}. It said the team would "regroup", which is what teams always say.',
'{name} gave the press conference a miss. The reporters were handed a team sheet and a sandwich each.',
'No interview from {name}. The papers used an old quote again, with a new photo.',
'You were "unavailable for comment", in the physio room with a bag of ice on one knee.'
],

agent_signed:[
'Your agent signed the {team} offer for you. He was in a hurry.',
'You did not pick an offer, so your agent signed the {team} one. It was the best on the table.',
'Your agent chose for you: {team}. The contract went back the same afternoon.',
'The {team} offer is signed. Your agent did it while you were away and sent you a copy.',
'Your agent picked the {team} offer. The other clubs had stopped answering the phone.',
'Signed: {team}. Your agent took the offer with the longest list of perks.',
'Your agent signed for {team} on your behalf, and wants a photo of you in the new shirt.',
'No reply from you, so your agent said yes to {team}. The small print was read twice first.'
],

night_tail:[
'The trophy is on the back seat of your car, with a seatbelt on.',
'The trophy is on the kitchen table until a shelf is found for it.',
'You carried the trophy home on your lap in the taxi.',
'The trophy has gone to the club, for the cabinet in the pavilion.',
'Your family asked for a photo of you holding it, and got four.',
'The trophy was heavier than it looked. You held it with both hands for the photo.',
'The trophy went home wrapped in a towel in your kit bag.',
'The engraver spelled your name right first time, which is rarer than the award.'
],

heir_nets:[
'You did not get to the nets with Alfie this season. He found his own way instead.',
'No nets with Alfie this season. He watched videos of you instead, and copied the run-up.',
'Alfie\'s nets went unbooked this season. He practised against the bowling machine on his own.',
'You missed Alfie\'s nets this season. His club coach did the session, and sent you the notes.'
],

years_tail:[
'Points cannot buy those back: age has set a new ceiling.',
'The ceiling comes down with age. Skill points cannot lift it.',
'Age lowers the ceiling a little each season from here.'
]
};

var AGE_LINES=[
[29,31,'Age {n}. The physio has started saying "at your age" in a kind voice.'],
[30,33,'Age {n}. The warm-up takes longer than it used to. You have started arriving earlier for it.'],
[31,34,'Age {n}. The new kid in the squad asked what the game was like "back then".'],
[32,35,'Age {n}. You now stretch before you stretch.'],
[33,36,'Age {n}. The fitness test came back fine. The physio wrote "for your age" under it.'],
[34,37,'Age {n}. Half the dressing room was at school when you made your debut.'],
[35,38,'Age {n}. The coach asks how the body is before asking about the nets.'],
[36,40,'Age {n}. The other side\'s new bowler asked for your autograph after the match.'],
[37,41,'Age {n}. The kit man has stopped asking if you want the new boots. You like the old ones.'],
[38,45,'Age {n}. You remember when the scoreboard was turned by hand. Most of the team do not.']
];


var FRESH_MORE={
signed:[
'{name} signs for {team}. The photographer asked for the pen to be held higher.',
'Contract signed with {team}. Your locker already has your name on it, in marker pen.',
'{name} has signed with {team}. The welcome pack is a cap, a water bottle and a map of the ground.',
'Signed with {team}. The chief executive shook your hand for a long time.',
'You sign for {team}. The kit man has already asked for your shirt size.'
],
offer:[
'{team} want you: {salary} a season. The letter mentions {perk} in the first paragraph.',
'Your agent rang about {team}: {salary} a season. It includes {perk}. The meeting is already booked.',
'An offer from {team} came in the post: {salary} a season, and {perk}.'
],
event_squad:[
'{name} is in the {nation} squad for the {comp}. The squad photo is on Tuesday. Wear the blazer.',
'The {comp} squad: {name} is in. The team manager has sent a packing list with forty items on it.',
'{nation} pick {name} for the {comp}. The new tracksuit has arrived in the wrong size, as usual.'
],
award_year:[
'{name} is the {nation} Cricketer of the Year. The trophy goes on the mantelpiece, next to the clock.',
'{nation} Cricketer of the Year: {name}. The dinner was long and the speeches were longer.',
'You win {nation} Cricketer of the Year. Your phone had forty messages by breakfast.'
]
};
for(var fk in FRESH_MORE)if(PRESS_LINES[fk])PRESS_LINES[fk]=PRESS_LINES[fk].concat(FRESH_MORE[fk]);

var FRESH={
press_skip:{plain:['{name} did not take questions after the match.','No press conference from {name} after this one.']},
agent_signed:{plain:['Your agent signed the {team} offer for you.']},
night_tail:{plain:['']},
heir_nets:{plain:['No nets with Alfie this season. He found his own way.']},
years_tail:{plain:['']},
signed:{plain:['{name} signs for {team}.','Contract signed with {team}.']},
offer:{plain:['{team} have made an offer: {salary} a season. It includes {perk}.']},
event_squad:{plain:['{name} is named in the {nation} squad for the {comp}.']},
award_year:{plain:['{name} is the {nation} Cricketer of the Year.']},
selected:{plain:['{name} is named in the {nation} squad for the {comp} against {opp}.']},
recall:{plain:['{name} is back in the {nation} squad.']}
};








var LG_GAP=3;
var LG_NEWS={

lg_sold:[
'SOLD. The {team} bought you at the {league} auction for {price}.',
'The {league} auction: the {team} paid {price} for you. Your phone has not stopped since.',
'Your name came up at the {league} auction and the {team} won you for {price}. The auctioneer called you "a useful cricketer". You will take it.',
'The {team} raised their paddle, no other side went higher, and you are theirs for {price}.',
'Sold to the {team} for {price}. Your agent rang before the hammer had finished coming down.',
'{price} from the {team} at the {league} auction. Your family asked if that is a lot. It is.',
'The {team} have bought you at the {league} auction ({price}). Their coach says you were "on the list from the start". It was a long list.',
'You watched the {league} auction on your phone and saw your own face come up. The {team} bought you for {price}.',
'The {team}, {price}, and a team group chat with forty unread messages by midnight.',
'Sold: the {team}, {price}. The bidding took under a minute. Your agent says that is a good sign.'
],

lg_bargain:[
'The {team} bought you at your base price, {price}. No other side bid. One bid is all it takes.',
'One paddle went up at the {league} auction, and it belonged to the {team}. You are theirs for {price}.',
'Sold for your base price ({price}) to the {team}. The auctioneer said "a bargain". Your agent did not laugh.',
'The {team} got you for {price}, the least they could pay. Their analyst has already told everyone.',
'{price} to the {team}, at your base price. A quiet sale. The quiet ones are often the best value.',
'No bidding war for you at the {league} auction: the {team} put their hand up once, at {price}, and that was that.',
'The {team} paid your base price, {price}. The cricket will decide what you were worth.',
'Bought at your base price by the {team}: {price}. A few people at the {league} auction will be checking their notes tonight.'
],

lg_war:[
'A bidding war at the {league} auction: {bidders} sides wanted you. The {team} won at {price}.',
'Your base price was {base}. The {team} paid {price}. The paddles kept going up long after the room went quiet.',
'You started at {base} and the {team} finished it at {price}. The auctioneer needed a glass of water halfway through your lot.',
'{price}. The {team} would not let you go to anyone else. Your base price was {base}.',
'The {league} auction stopped for a while on your name. {bidders} sides bid. The {team} won, at {price}.',
'From {base} to {price} in under three minutes. The {team} have bought you, and their owner stood up to clap.',
'The {team} paid {price} for you after a bidding war. Your agent asked the people nearby to be quiet so the last bid could be heard.',
'{bidders} sides, one player, one winner: the {team}, at {price}. Your base price was {base}, which feels like a long time ago.'
],

lg_abroad:[
'You are off to {country}: the {team} have you for the {league}. Pack for the weather there, not here.',
'You will be an overseas player for the {team} in the {league}. Your passport has been found, in the kitchen drawer.',
'The {team} have signed you for the {league}. You have checked how far {city} is. It is a long flight.',
'The {league} wants overseas players who win matches. The {team} think you are one.',
'A season in {country} with the {team}. The club has sent a welcome pack and a list of useful local words.',
'Overseas player for the {team} in the {league}. Only {overseas} can play in an XI, so you will have to earn the place.',
'The {team} of {city} are your new side for the {league}. Your phone shows two time zones now.',
'The {team} have signed you as an overseas player for the {league}. The local paper there has asked for a photo and a short biography.'
],
lg_unsold:[
'Unsold at the {league} auction. Most players are, most years.',
'No bids for you at the {league} auction this time. There is always next year.',
'Your lot came round at the {league} auction. The room went quiet and the auctioneer moved on.',
'Unsold at the {league} auction. Your agent says the sides wanted a different kind of player this year.',
'The sides at the {league} auction did not bid for you. Runs and wickets in senior cricket change their minds.',
'No paddle went up for you at the {league} auction. You watched the rest of it anyway.',
'The {league} auction ended without your name on a team sheet. Your phone was quiet all evening.',
'Unsold this year at the {league} auction. You were at the nets at eight the next morning.'
],

lg_young:[
'Unsold at {age}. Most are. The sides at the {league} auction want a few seasons of senior cricket first.',
'No bids at {age}. You will be older next year, and so will your record.',
'Unsold at the {league} auction, aged {age}. The sides buy teenagers rarely, and only the ones already winning senior matches.',
'You went unsold at {age}. Your coach says this is the normal way round: senior runs first, the auction after.',
'Too young for the {league} sides this time: unsold at {age}. Your school friends think you were robbed. Your coach does not.'
],

lg_picked:[
'PICKED. The {team} took you in the {band} round of the {league} draft.',
'The {league} draft: the {team} picked you in the {band} round.',
'The {team} used pick {pick} of the {band} round on you. The commissioner read your name out clearly.',
'You are a {team} player: the {band} round of the {league} draft, pick {pick}.',
'The {team} were on the clock and chose you. {band} round, pick {pick}.',
'Drafted by the {team} in the {band} round. The pay is fixed by the round: {price} for the season.',
'The {league} draft: your name was called in the {band} round, by the {team}. You heard it on the radio in the car.',
'Pick {pick} in the {band} round of the {league} draft: the {team}. A higher round pays more, and next year is a new draft.'
],

lg_picked_top:[
'Gold round, pick {pick}: the {team} took you early in the {league} draft. The early picks are the ones the sides really want.',
'The {team} picked you in the Gold round of the {league} draft. That is the top band, and the top pay: {price}.',
'First round of the {league} draft, and the {team} went straight for you.',
'The {league} draft opened with the Gold round, and your name was in it. The {team} have you.',
'A Gold-round pick for the {team}. Vera Lectern read your name out before most people had sat down.',
'The {team} had one Gold pick and used it on you.'
],

lg_first:[
'THE FIRST PICK. The {team} made you the first name called in the {league} draft.',
'First pick of the {league} draft: you, to the {team}. Vera Lectern said it twice, for the cameras.',
'The {team} had the first pick of the {league} draft and did not need their sixty seconds.',
'Number one in the {league} draft. The {team} had made up their minds before the night began.',
'The {league} draft started with your name. The {team} are paying the Gold round\'s top rate: {price}.'
],

lg_picked_late:[
'The {team} took you in the Tin round, the last of the {league} draft. You are in.',
'Last round of the {league} draft, and your name was called: the {team}. A late pick plays the same matches as an early one.',
'Tin round, pick {pick}, the {team}. Your agent says the round only decides the pay.',
'The {league} draft was nearly over when the {team} picked you. Nearly over is not over.',
'Picked in the Tin round by the {team}. The pay is the smallest of the four rounds. The shirt is the same as everyone\'s.'
],
lg_undrafted:[
'Not picked in the {league} draft this time. Most players are not.',
'The {league} draft went by without your name. There is always next year.',
'Four rounds, every side, and the {league} draft never called your name.',
'Undrafted in the {league}. The sides picked players with more senior cricket behind them.',
'The {league} draft ended. The commissioner said "that concludes the draft", and your name was still on the board.',
'No call in the {league} draft. You watched until the last pick, then went to bed.',
'The {league} has fewer places than players, and this year you were not given one. Your numbers can change that.',
'Undrafted. Your agent has sent your numbers to every {league} side for next year.'
],

lg_retained:[
'The {team} have kept you for next season\'s {league}. No night needed.',
'Retained by the {team} for next season\'s {league}. You skip the {night} and keep your shirt number.',
'The {team} want you back for the {league}: {price}. Your name will not go in the {night} this year.',
'The {team} have kept you on. Their coach called it "an easy decision". It took them a week.',
'A retention from the {team}. The {league} sides keep only a few players each. You are one.',
'Kept by the {team} for the {league}. Last season was enough for them.',
'The {team} retained you for {price}. You will see the same faces in the dressing room next season.',
'Retained. The {team} did not want to risk losing you at the {night}.'
],

lg_released:[
'The {team} have not kept you for next season\'s {league}. Your name goes back into the {night}.',
'Released by the {team}. A league side only keeps the players it is sure of. Next season, make them sure.',
'The {team} let you go after the {league}. They thanked you for the season in a short email.',
'No retention from the {team}. You will be in the {league} {night} again next season, if you enter.',
'The {team} have released you. Their coach said you "did nothing wrong". Your numbers in the {league} did not stand out either.',
'Your {league} season with the {team} is over, and so is the deal. The sides keep only the players who were among their best.',
'The {team} kept other players this time. You will meet some of them at the {night}.',
'Released by the {team} at the end of the {league}. You kept the training top. They did not ask for it back.'
],

lg_final_lost:[
'The {team} lose the {league} final. You get a runners-up medal and a long night to think about it.',
'Beaten in the {league} final. The {team} stood and clapped the winners up the steps.',
'The {league} final goes the other way. The {team} finish second, and second still pays a little more.',
'So close: the {team} lose the {league} final. The bus back to the hotel was very quiet.',
'The {team} reached the {league} final and lost it. You stayed on the field for the presentation, as the losing side does.',
'Second in the {league}. The runners-up are soon forgotten, said a man on the radio. Your family will not forget.',
'The {league} final is lost. The {team} were the second-best side in the league, which is better than most of it.',
'Runners-up in the {league}. The winners\' music played for an hour. You heard all of it from the dressing room.'
],

lg_title:[
'The {team} win the {league}. You are in the photo with the trophy, at the end of the front row.',
'Champions of the {league}: the {team}. The owners came down from their box onto the field for the first time all season.',
'The {team} win the {league}. The players sprayed the trophy with their water bottles. It was all they had.',
'{league} champions: the {team}. Your winner\'s medal is still round your neck at breakfast.',
'The {team} win the {league}. The owner hugged every player, twice.',
'Title for the {team} in the {league}. The city had a parade the next day. You waved from the top of the bus.',
'The {team} are {league} champions. The trophy went round the dressing room and came back covered in fingerprints.',
'The {league} goes to the {team}. A league season is short, and this one ended the right way.'
],
lg_clash:[
'Your {league} entry came off: you already have a deal in those weeks.',
'Your name came out of the {league} {night}: you are already signed for those weeks elsewhere.',
'The {league} {night} went ahead without you. You have a deal in the same weeks.'
],
lg_missed:[
'The board wants you for national duty. The {team} have been told: no {league} for you this season.',
'National duty first: the {team} play the {league} without you this season, and the deal is not paid.',
'Your country needs you in the {league}\'s weeks. The {team} have wished you well and signed a replacement.'
]
};

var LG_PLAIN={
lg_sold:['The {team} bought you at the {league} auction for {price}.'],lg_bargain:['The {team} bought you at your base price, {price}.'],
lg_war:['The {team} bought you at the {league} auction for {price}, after a bidding war.'],
lg_abroad:['You will play for the {team} in the {league}.'],lg_unsold:['Unsold at the {league} auction.'],
lg_young:['Unsold at the {league} auction, aged {age}.'],lg_picked:['The {team} picked you in the {band} round of the {league} draft.'],
lg_picked_top:['The {team} picked you in the Gold round of the {league} draft.'],lg_first:['The {team} took you with the first pick of the {league} draft.'],
lg_picked_late:['The {team} picked you in the Tin round of the {league} draft.'],lg_undrafted:['Not picked in the {league} draft.'],
lg_retained:['The {team} have retained you for the {league}.'],lg_released:['The {team} have released you after the {league}.'],
lg_final_lost:['The {team} lose the {league} final.'],lg_title:['The {team} win the {league}.'],lg_clash:['Your {league} entry came off.'],
lg_missed:['No {league} this season: national duty.']
};


var LG_FLAVOUR={
tpl:{join:['The Premier T20 League is the richest league in the world, and the {team} have put you in it.'],
title:['The {team} win the Premier T20 League. Ten sides started, and yours has the trophy.',
'TPL champions: the {team}. Of all the league trophies, this is the one every player wants.']},
bbf:{join:['"Biff" is Australian for a big hit. The {team} have picked you for the Big Biff League to do some of that.'],
title:['The {team} win the Big Biff League, and the shield. It has been used as a barbecue plate before, and it will be again.',
'Big Biff League champions: the {team}. Australia\'s summer ended with your side on top.']},
dlt:{join:['The {team} have you for the Delta League. Bangladesh\'s pitches turn, so pack your patience.'],
title:['The {team} win the Delta League. The cup is shaped like a boat, and the team carried it round the ground like one.',
'The {team} are Delta League champions. The boat-shaped cup sat in the front row of the team photo.']},
sat:{join:['The {team} have you for the Braai League. The league is named after the national barbecue. The cricket is the serious part.'],
title:['The {team} win the Braai League. The gold-plated tongs are yours, and they will never touch a fire.',
'Braai League champions: the {team}. The squad had a barbecue the next day, with ordinary tongs.']},
nzs:{join:['The Super Splash: the {team} have you for New Zealand\'s summer. Pack a raincoat.'],
title:['The {team} win the Super Splash. The shield comes with a towel, which tells you about the weather.',
'The {team} are Super Splash champions. The parade was short and everyone brought a raincoat.']},
sup:{join:['The {team} have you for the Superior League. The crowds in Pakistan are loud from the first ball.'],
title:['The {team} win the Superior League. The trophy says SUPERIOR on it, and this season there is no argument.',
'Superior League champions: the {team}. Your name goes on Pakistan\'s winners\' board.']},
hat:{join:['The Hundred: the {team} have you. 100 legal balls an innings, 5-ball sets, and no room to breathe.'],
title:['The {team} win The Hundred. One hundred legal balls an innings, and your side owned every set.',
'The Hundred champions: the {team}. Five-ball sets, big crowds, and the trophy heads back home.']},
spi:{join:['Five sides, one island, a lot of spin: the {team} have you for the Spice Island League.'],
title:['The {team} win the Spice Island League. The bowl smells of cinnamon, and now so does the dressing room.',
'Spice Island League champions: the {team}. Five sides on one island, and yours came out on top.']},
crn:{join:['The {team} have you for the Caribbean Carnival League. The music starts before the first ball and stops after the last.'],
title:['The {team} win the Caribbean Carnival League. The cup came with a steel band, and the band played until the groundstaff turned the lights off.',
'Carnival League champions: the {team}. Seven sides, one long party, and your side stayed to the end.']},
wpl:{join:['The Weather Permitting League: the {team} have you. Most of its games finish.'],
title:['The {team} win the Weather Permitting League. The trophy came out from under its cover for the presentation, then went straight back under it.',
'Weather Permitting League champions: the {team}. The final was played in full, which is news in itself here.']},
mjl:{join:['The Major-ish League: the {team} have you. It is fairly major, and the pay is real.'],
title:['The {team} win the Major-ish League. The cup is quite large, and so is the celebration.',
'Major-ish League champions: the {team}. It is fairly major, and you won it.']},

acl:{join:['The {team} have you for the Air-Con League. Six sides, players from all over the world, and cooler evenings in December.'],
title:['The {team} win the Air-Con League. The cup goes back to its cool room with your side\'s name on it.',
'Air-Con League champions: the {team}. Six sides started and yours finished on top.']},
mom:{join:['The {team} have you for the Momo League. Eight sides and full grounds every night.'],
title:['The {team} win the Momo League. The cup with the steamer lid is yours for a year.',
'Momo League champions: the {team}. Eight sides started and yours has the cup.']},
gtl:{join:['The {team} have picked you for the Green Tea League. Five sides, one summer, and tea at every break.'],
title:['The {team} win the Green Tea League. The teapot-shaped cup is yours for a year.',
'Green Tea League champions: the {team}. Five sides, one summer, and the cup is yours.']}
};
for(var lk in LG_NEWS){PRESS_LINES[lk]=LG_NEWS[lk];FRESH[lk]={plain:LG_PLAIN[lk]||['']};}

if(PRESS_LINES.callup_franchise)PRESS_LINES.callup_franchise=PRESS_LINES.callup_franchise.concat([
'The {team} need an injury replacement for the {comp}, and they have rung you. You were on the replacement list.',
'A phone call from the {team}: one of their players is injured, and you are the replacement for the rest of the {comp}.',
'Unsold at the auction, signed in the season: the {team} have taken you as an injury replacement in the {comp}.',
'The {team} have signed you as a replacement. The player you replace sent a good-luck message from the physio\'s table.',
'Injury replacement for the {team}. Your shirt has the right number on it and somebody else\'s name taped over.',
'You are in the {comp} after all: the {team} need a replacement and picked you from the list.'
]);
FRESH.callup_franchise={plain:['The {team} have signed {name} as an injury replacement for the {comp}.']};


function leagueByName(name){
var n=String(name||'').replace(/^the /i,'').toLowerCase();
if(!n)return null;
for(var i=0;i<LEAGUES.length;i++){
var L=LEAGUES[i],c=COMPETITIONS[L.id];
if(String(L.name).replace(/^the /i,'').toLowerCase()===n||(c&&String(c.name||'').replace(/^the /i,'').toLowerCase()===n))return L;
}
return null;
}

function lgLines(key,lgId,part){
var list=PRESS_LINES[key]||[],F=lgId&&LG_FLAVOUR[lgId];
return F&&part&&F[part]?list.concat(F[part]):list;
}
function freshMem(p){
var M=p.lineMem&&typeof p.lineMem==='object'?p.lineMem:(p.lineMem={n:0,u:{}});
if(!M.u||typeof M.u!=='object')M.u={};
if(!M.y||typeof M.y!=='object'||Array.isArray(M.y))M.y={};
if(!M.o||typeof M.o!=='object'||Array.isArray(M.o))M.o={};
return M;
}




function freshLine(p,key,list,seed,o){
list=list||FRESH_LINES[key]||[];
o=o||{};
var F=FRESH[key]||{},plain=o.plain||F.plain||null;
seed=Math.abs(Math.floor(Number(seed)||0));
if(!list.length)return plain?plain[seed%plain.length]:'';
if(!p||typeof p!=='object')return list[seed%list.length];
var M=freshMem(p),now=Math.floor(Number(p.season)||0),gap=o.gap||FRESH_GAP,best= -1,bs=0,bh=0;
for(var i=0;i<list.length;i++){
var id=lineKey(list[i]),last=M.y[id],seen=typeof last==='number'?last: -1e9;
if(now-seen<gap)continue;
var hh=hashString(seed+':'+id);
if(best<0||seen<bs||(seen===bs&&hh<bh)){best=i;bs=seen;bh=hh;}
}
var pick=best>=0?list[best]:(plain?plain[seed%plain.length]:list[seed%list.length]);
if(best>=0)M.y[lineKey(pick)]=now;
var ks=Object.keys(M.y);
if(ks.length>FRESH_KEEP){ks.sort(function(a,b){return M.y[a]-M.y[b];});for(var d=0;d<ks.length-FRESH_KEEP;d++)delete M.y[ks[d]];}
return pick;
}


function ageLine(p){
if(!p||typeof p!=='object')return'';
var M=freshMem(p),age=Math.floor(Number(p.age)||0);
for(var i=0;i<AGE_LINES.length;i++){
var A=AGE_LINES[i],id=lineKey(A[2]);
if(age<A[0]||age>A[1]||M.o[id])continue;
M.o[id]=1;
return A[2].replace('{n}',String(age));
}
return'';
}



var FORMAT_LINES={
quote:{
TEST:['"Five days is a long time. I\'ve got a dog now, and young kids."',
'"I gave Test cricket everything. It gave me a tan in the shape of a cap. We\'re even."',
'"The whites are going in the loft."'],
ODI:['"Fifty overs. About thirty of them always felt like they were for the bowlers. They can have all fifty now."',
'"I\'ve had a good run in fifty-over cricket. Time to step back."'],
T20I:['"I\'ve hit enough sixes for my country. The roof of the members\' stand can have a rest."',
'"Twenty overs, all of them in a hurry. I\'d like to be in less of one."'],
INTL:['"Every anthem, every cap, every early flight. Thank you. I\'m going to sleep in now."',
'"I\'ve played for my country in every colour it makes. From now on it\'s my province, and whoever has a franchise."'],
TPL:['"The Premier T20 League has been very good to me. I\'ll miss the crowds."',
'"No more novelty cheques. I never had a wallet big enough for them anyway."']
},
back:{
TEST:['"I missed the whites. I missed lunch at one o\'clock. I missed tea most of all."',
'"Five days is a long time. A week on the sofa, it turns out, is longer."'],
ODI:['"I missed the middle overs. Not many people say that."','"Fifty overs. I\'ve missed every one of them."'],
T20I:['"I want one more go at twenty overs. I\'ve still got a few sixes left."','"Twenty overs is plenty. I\'ve missed it."'],
TPL:['"I missed the crowds and the noise."','"I\'ve bought a bigger wallet, for the novelty cheques."']
}
};














var HOME_GROUNDS={
IND:{intl:['megabowl'],test:'megabowl',dom:'megabowl',club:['banyan-maidan','clockmaidan','manymaidan']},
RSA:{intl:['koppie'],test:'koppie',dom:'koppie',club:['whitedecks']},

NAM:{intl:['rugbyside'],test:'rugbyside',dom:'camelthorn',club:['homebodies','tallmast','reasonable','camelthorn-cc','homebodies'],school:'camelthorn-high'},
ZIM:{intl:['threegables','bigtree'],test:'threegables',dom:'koppie',club:'camelthorn-cc',school:'camelthorn-high'},
AUS:{intl:['sixtowers','beach'],test:'sixtowers',dom:'beach',club:['saltspray-cc','beach','countryhouse','saltspray-cc','saucer'],school:'saltspray-high'},
NZL:{intl:['snowline'],test:'snowline',dom:'snowline',club:['snowline','staircase','olivehill']},
WIN:{intl:['cay'],test:'cay',dom:'cay',club:['cay','warehouse','searoad']},
ENG:{intl:['village','oldslope'],test:'oldslope',dom:'village',club:['village','flathill','sandcastle']},
PAK:{intl:['patang','grand'],test:'patang',dom:'patang',club:['canal-maidan','gardengym','runningtrack']},
SRI:{intl:['fort','westville'],test:'fort',dom:'fort',club:['yellowseats','poolside','yellowseats']},


BAN:{intl:['westville'],test:'westville',dom:null,club:['greenarch','sportsschool','greenarch']},
AFG:{intl:['westville'],test:'westville',dom:null,club:null},
IRE:{intl:['coverspark','castlecrag'],test:'castlecrag',dom:null,club:'castlecrag-cc',school:'castlecrag-high'},
SCO:{intl:['castlecrag'],test:'castlecrag',dom:null,club:'castlecrag-cc',school:'castlecrag-high'},
NED:{intl:['harbourcrane'],test:'harbourcrane',dom:null,club:null},
USA:{intl:['redroofs','trinityriver'],test:'trinityriver',dom:'highrise',club:'highrise-cc',school:'highrise-high'},


NEP:{intl:['westville'],test:'westville',dom:null,club:null},
CAN:{intl:['highrise','whitebarn'],test:'whitebarn',dom:'highrise',club:'glasstowers',school:'highrise-high'},
UAE:{intl:['mirage','westville'],test:'westville',dom:null,club:null},
OMA:{intl:['twogreens','gravelring'],test:'twogreens',dom:null,club:null},


ITA:{intl:['pineflats','tentfield'],test:'tentfield',dom:null,club:null},
PNG:{intl:['raintree','twincrown'],test:'raintree',dom:null,club:null},

neutralFinal:['grand','megabowl','mirage'],
nightOnly:['mirage'],
names:{westville:'Westville Oval',docks:'Docks Park',grand:'The Grand',village:'Lower Dozing Green',beach:'Bluebottle Bay Oval',
megabowl:'The Megabowl',koppie:'Koppie Park',snowline:'Snowline Oval',cay:'Driftwood Cay',fort:'Old Fort Esplanade',
mirage:'The Mirage Arena',patang:'Patang Park',

saltspray:'Saltspray Stadium','saltspray-cc':'Saltspray C.C.','saltspray-high':'Saltspray High',camelthorn:'Camelthorn Stadium',
'camelthorn-cc':'Camelthorn C.C.','camelthorn-high':'Camelthorn High',castlecrag:'Castle Crag Stadium','castlecrag-cc':'Castle Crag C.C.',
'castlecrag-high':'Castle Crag High',highrise:'Highrise Stadium','highrise-cc':'Highrise C.C.','highrise-high':'Highrise High',

'banyan-maidan':'Banyan Maidan','canal-maidan':'Old Canal Ground',

saucer:'The Flying Saucer Oval',
countryhouse:'The Country House Ground',
searoad:'The Sea Road Ground',
warehouse:'The Warehouse Ground',
olivehill:'The Olive Hill Ground',
staircase:'The Staircase Ground',
sandcastle:'The Sandcastle Ground',
flathill:'The Flat Hill Ground',
whitedecks:'The White Decks Ground',
homebodies:'The Homebodies Club',
poolside:'The Poolside Oval',
yellowseats:'The Yellow Seat Ground',
runningtrack:'The Running Track Ground',
gardengym:'The Garden Gymkhana',
sportsschool:'The Sports School Ground',
greenarch:'The Green Arch Ground',
manymaidan:'The Twenty Match Maidan',
clockmaidan:'The Clock Tower Maidan',
gravelring:'The Gravel Ground',
twincrown:'The Two Tree Ground',
pineflats:'The Umbrella Pine Ground',
corniche:'The Corniche Ground',
glasstowers:'The Glass Tower Park',
redroofs:'The Red Roof Ground',
harbourcrane:'The Harbour Crane Ground',
bigtree:'The Big Tree Ground',
riversideground:'The Riverside Ground',
repellent:'Repellent Park',
sugartrain:'The Old Railway Ground',
harbourbasin:'The Harbour Basin',
harbourbbq:'The Harbour Barbecue Ground',
gyratory:'The Gyratory Ground',
tentfield:'The Field of Tents',
skylinebowl:'The Skyline Stadium',
whitebarn:'The White Barn Ground',
trinityriver:'Trinity River Oval',
canalground:'The Canal Ground',
coverspark:'Covers Park',
twogreens:'The Two Green Ovals',
raintree:'The Rain Tree Ground',
threegables:'The Three Gables Ground',
royalmile:'The Royal Mile Ground',

seawall:'The Sea Wall Stadium',riverside:'The Riverside Gardens',
rugbyside:'The Ground Next to the Rugby',
reasonable:'The Reasonable Performance Oval',
tallmast:'The Tall Mast Ground',
ringroad:'The Ring Road Bowl',
marina:'The Marina Bowl',
durbar:'The Durbar Square Ground',
closepark:'Close Park',
mountainview:'The Mountain View Ground',
gardenoval:'The Garden Oval',
gasholder:'The Gasholder Ground',
bayground:'The Bay Ground',
avonlanding:'Avon Landing',
rushhour:'The Ring Road Ground',
threewheeler:'The Three-Wheeler Oval',
gardenhill:'The Garden Hill Ground',
hillstation:'The Hill Station Ground',
openbook:'The Ring Road Stadium',
crater:'The Riverfront Stadium',
lakeside:'The Lakeside Ground',
valleyround:'The Valley Ground',
seaview:'The Seaview Stadium',
viaductground:'The Viaduct Ground',
teagarden:'The Tea Garden Ground',
orchard:'The Orchard Stadium',
lakeround:'The Lake Round',
marketground:'The Market Ground',
millground:'The Mill Ground',
gardencity:'The Garden City Ground',
oldbazaar:'The Old Bazaar Ground',
forestground:'The Forest Ground',
starring:'The Margalla Ground',
lagoon:'The Lagoon Ground',
mustard:'The Mustard Fields Ground',
pierground:'The Pier Ground',
unionlawns:'The Union Lawns',bluemountain:'The Blue Mountain Ground',
swanbank:'The Swan Bank Ground',dairyground:'The Dairy Ground',unitseven:'Unit 7 Arena'}
};





var CELEBRATIONS=[
{id:'celebrate_shrug',name:'THE SHRUG',line:'Bat up to all four sides, then a shrug. As if it was nothing. It was something.',
how:'Yours from day one.',need:null},
{id:'celebrate_check_watch',name:'CHECK THE WATCH',line:'A long look at the wrist. {own.He} has somewhere to be.',
how:'Your first fifty or your first wicket.',need:'first'},
{id:'celebrate_point_sky',name:'POINT TO THE SKY',line:'Both arms up, one finger each. For someone at home.',
how:'Your first hundred or your first five-for.',need:'big'},
{id:'celebrate_salute',name:'THE SALUTE',line:'A crisp salute to the dressing room. They salute back, a bit late.',
how:'Win an international cap.',need:'cap'},
{id:'celebrate_finger_guns',name:'FINGER GUNS',line:'Two finger guns at the press box. The press box does not return fire.',
how:'Five Player of the Match awards.',need:'potm5'},
{id:'celebrate_lie_down',name:'THE LIE-DOWN',line:'Flat on the turf, arms out. The physio jogs over anyway.',
how:'Win a trophy: any final, any league, any cup.',need:'trophy'}
];


var byCode={},byClub={},byFranchise={},byProvince={};








var WOMEN={

strength:{NAM:0.4,RSA:0.84,ENG:0.9,IND:0.9,AUS:0.96,NZL:0.8,PAK:0.6,SRI:0.66,WIN:0.7,BAN:0.58,
AFG:0.25,IRE:0.52,ZIM:0.42,NED:0.38,SCO:0.46,USA:0.36,NEP:0.24,CAN:0.22,UAE:0.23,OMA:0.21,ITA:0.18,PNG:0.2},

caps:{NAM:[46,0,0],RSA:[90,100,70],ENG:[95,140,165],IND:[85,140,95],AUS:[75,150,180],NZL:[80,145,140],
PAK:[70,90,30],SRI:[70,90,15],WIN:[75,100,75],BAN:[50,45,0],AFG:[0,0,0],IRE:[60,90,15],
ZIM:[50,30,0],NED:[45,80,11],SCO:[50,20,0],USA:[40,15,0],NEP:[55,0,0],CAN:[40,0,0],
UAE:[55,0,0],OMA:[45,0,0],ITA:[40,0,0],PNG:[60,0,0]},

franchises:{
hbb:['Sydney Sixpences','Sixpences','SXP','Small change, big hitting.'],
rrr:['Rocking Chairs Bengaluru','Rockers','RKB','Up and down all innings, and usually home with the points.'],
cdk:['Lahore Lamplights','Lamplights','LLT','At their best in a late finish under lights.'],
rpr:['Port of Spain Steel Pans','Steel Pans','PSP','A side that plays with rhythm. The tail can bat too.'],
bpb:['Birmingham Peacocks','Peacocks','BPK','Spread the field and squeeze. Big on celebrations.'],
rdr:['Joburg Sunbirds','Sunbirds','JSB','Up before dawn and quick between the wickets.'],
gcg:['Christchurch Trams','Trams','CHT','Same plan every innings, and always on time.'],
app:['Texas Tumbleweeds','Tumbleweeds','TXT','They come from nowhere and gather speed late in an innings.']
},
competitions:{tpl:"Women's Premier T20 League",t20wc:"Women's T20 World Cup",odiwc:"Women's World Cup"}
};


Object.keys(WOMEN_SIDES).forEach(function(id){
if(WOMEN.franchises[id])return;
var s=bySide[id],w=WOMEN_SIDES[id],L=null;
LEAGUES.forEach(function(l){if(l.id===s.league)L=l;});
WOMEN.franchises[id]=[w[0],w[1],w[2],'The '+s.city+' side in the '+(L&&L.id==='tpl'?'TPL':L?L.name.replace(/^The /,''):'league')+'.'];
});
LEAGUES.forEach(function(l){if(l.women&&l.id!=='tpl')WOMEN.competitions[l.id]="Women's "+l.name.replace(/^The /,'');});
var GW='m',MEN_SNAP=null;


function womensName(s){
return typeof s!=='string'?s:s.replace(/\bBoys'/g,'Girls\'').replace(/\bOld Boys\b/g,'Old Girls').replace(/\bGentlemen\b/g,'Ladies').replace(/^Old boys\b/,'Old girls');
}
function snapMen(){
var s={nat:{},tc:{},fr:{},comp:{},club:{},sch:{}};
CLUBS.forEach(function(c){s.club[c.id]=[c.name,c.short,c.blurb];});
Object.keys(bySchool).forEach(function(id){s.sch[id]=bySchool[id].name;});
NATIONS.forEach(function(n){s.nat[n.code]={strength:n.strength,caps:[n.capsBase.T20I,n.capsBase.ODI,n.capsBase.Test],tn:n.testNation};});
Object.keys(TEST_CAPS).forEach(function(c){s.tc[c]=TEST_CAPS[c];});
ALL_SIDES.forEach(function(f){s.fr[f.id]=[f.name,f.short,f.code,f.blurb];});
Object.keys(WOMEN.competitions).forEach(function(id){s.comp[id]=COMPETITIONS[id].name;});
return s;
}
function useWorld(g){
g=g==='f'?'f':'m';
if(g!==GW){
if(!MEN_SNAP)MEN_SNAP=snapMen();
var M=MEN_SNAP;
NATIONS.forEach(function(n){
var c=g==='f'?WOMEN.caps[n.code]||[0,0,0]:M.nat[n.code].caps;
n.strength=g==='f'?WOMEN.strength[n.code]:M.nat[n.code].strength;
n.capsBase.T20I=c[0];n.capsBase.ODI=c[1];n.capsBase.Test=c[2];
n.testNation=g==='f'?c[2]>0:M.nat[n.code].tn;
TEST_CAPS[n.code]=g==='f'?c[2]:M.tc[n.code];
});
ALL_SIDES.forEach(function(f){
var a=g==='f'?WOMEN.franchises[f.id]:M.fr[f.id];
if(a){f.name=a[0];f.short=a[1];f.code=a[2];f.blurb=a[3];}
});
Object.keys(WOMEN.competitions).forEach(function(id){COMPETITIONS[id].name=g==='f'?WOMEN.competitions[id]:M.comp[id];});

Object.keys(M.sch).forEach(function(id){if(bySchool[id])bySchool[id].name=g==='f'?womensName(M.sch[id]):M.sch[id];});
GW=g;
applyLocal();
applyLeague();
}
var T=root.TC&&root.TC.Tourney;
if(T&&typeof T.useWorld==='function')T.useWorld(g);

var NPk=root.TC&&root.TC.NamePack;
if(NPk&&typeof NPk.apply==='function'){try{NPk.apply();}catch(e){}}
return GW;
}

NATIONS.forEach(function(n){byCode[n.code]=n;n.provinces.forEach(function(p){byProvince[p.id]=p;});});
NATIONS.forEach(function(n){(n.second||[]).forEach(function(p){if(!byProvince[p.id])byProvince[p.id]=p;});});
CLUBS.forEach(function(c){byClub[c.id]=c;});

TPL_FIRST.forEach(function(f){byFranchise[f.id]=f;});
Object.keys(bySide).forEach(function(id){byFranchise[id]=bySide[id];});
var byOverseas={};
OVERSEAS.forEach(function(f){byOverseas[f.id]=f;});


MEN_SNAP=snapMen();








var LC=null,CLUB_SHIP={},PROV_SHIP={};
CLUBS.forEach(function(c,i){c.slot=i;CLUB_SHIP[c.id]={name:c.name,short:c.short,code:c.code,ground:c.ground,blurb:c.blurb};});
NATIONS.forEach(function(n){n.provinces.forEach(function(pv){PROV_SHIP[pv.id]=pv.name;});});



function clubBase(id,code,g){
var c=byClub[id],set=LOCAL_CLUBS[code===undefined?LC:code],row=c&&set?set[c.slot]:null,s=CLUB_SHIP[id];
if(!s)return null;
var b=row?{name:row[0],short:row[1],code:row[2],ground:row[3],blurb:row[4]}:{name:s.name,short:s.short,code:s.code,ground:s.ground,blurb:s.blurb};
if((g===undefined?GW:g)==='f'){b.name=womensName(b.name);b.short=womensName(b.short);b.blurb=womensName(b.blurb);}
return b;
}

function provBase(id,code){
var pv=byProvince[id],lc=code===undefined?LC:code;
if(!pv||PROV_SHIP[id]===undefined)return null;
return lc&&LOCAL_NICKS[id]?pv.region+' '+LOCAL_NICKS[id]:PROV_SHIP[id];
}
function applyLocal(){
CLUBS.forEach(function(c){
var b=clubBase(c.id);
if(!b)return;
c.name=b.name;c.short=b.short;c.code=b.code;c.ground=b.ground;c.blurb=b.blurb;
});
Object.keys(PROV_SHIP).forEach(function(id){var nm=provBase(id);if(nm)byProvince[id].name=nm;});
}

function useClubs(code){
code=typeof code==='string'&&LOCAL_CLUBS[code]?code:null;
if(code===LC)return LC;
LC=code;
applyLocal();
var NPk=root.TC&&root.TC.NamePack;
if(NPk&&typeof NPk.apply==='function'){try{NPk.apply();}catch(e){}}
var Cr=root.TC&&root.TC.Crests;
if(Cr&&typeof Cr.clearCache==='function'){try{Cr.clearCache();}catch(e2){}}
return LC;
}


function liveBase(key){
if(!LC)return null;
var m= /^(club|dom):(.+)$/.exec(String(key||''));
if(!m)return null;
if(m[1]==='club'){var b=clubBase(m[2]);return b?{name:b.name,short:b.short,code:b.code}:null;}
if(!LOCAL_NICKS[m[2]]|| !byProvince[m[2]])return null;
var pv=byProvince[m[2]];
return{name:provBase(m[2]),short:pv.short,code:pv.code};
}





var LN=null,LEAGUE_SHIP={spl:{name:COMPETITIONS.spl.name,short:COMPETITIONS.spl.short,trophy:COMPETITIONS.spl.trophy},
ccup:{name:COMPETITIONS.ccup.name,short:COMPETITIONS.ccup.short,trophy:COMPETITIONS.ccup.trophy}};


function leagueNames(code,g){
var row=typeof code==='string'?LEAGUE_NAMES[code]:null,w=g==='f'&&row?'Women\'s ':'';
if(!row)return{league:LEAGUE_SHIP.spl.name,short:LEAGUE_SHIP.spl.short,cup:LEAGUE_SHIP.ccup.name,trophy:LEAGUE_SHIP.spl.trophy,cupTrophy:LEAGUE_SHIP.ccup.trophy};
return{league:w+row[0],short:row[1],cup:w+row[2],trophy:'the '+row[0]+' shield (a biscuit tin lid, mounted)',
cupTrophy:'the '+row[2]+' (a silver jug; the handle is original)'};
}
function applyLeague(){
if(!LEAGUE_SHIP)return;
var L=leagueNames(LN,GW),s=COMPETITIONS.spl,c=COMPETITIONS.ccup;
s.name=L.league;s.short=L.short;s.trophy=L.trophy;
c.name=L.cup;c.trophy=L.cupTrophy;
}

function useLeague(code){
LN=typeof code==='string'&&LEAGUE_NAMES[code]?code:null;
applyLeague();
return LN;
}


function leagueText(s,code,g){
if(typeof s!=='string'||s.indexOf('uburban')<0&&s.indexOf('UBURBAN')<0&&s.indexOf('SPL shield')<0)return s;
var L=leagueNames(code,g);
if(!LEAGUE_NAMES[code])return s;
return s.replace(/Suburban Premier League/g,L.league).replace(/SUBURBAN PREMIER LEAGUE/g,L.league.toUpperCase())
.replace(/Suburban T20 Cup/g,L.cup).replace(/SUBURBAN T20 CUP/g,L.cup.toUpperCase())
.replace(/the SPL shield/g,'the '+LEAGUE_NAMES[code][0]+' shield');
}


function renameLeagues(o,code,g){
if(!LEAGUE_NAMES[code])return 0;
var n=0;
(function walk(x,d){
if(!x||typeof x!=='object'||d>40)return;
var keys=Array.isArray(x)?null:Object.keys(x),len=keys?keys.length:x.length;
for(var i=0;i<len;i++){
var k=keys?keys[i]:i,v=x[k];
if(typeof v==='string'){var t=leagueText(v,code,g);if(t!==v){x[k]=t;n++;}}
else if(v&&typeof v==='object')walk(v,d+1);
}
})(o,0);
return n;
}

TC.ProData={
RATINGS:RATINGS,BAT_KEYS:BAT_KEYS,BOWL_KEYS:BOWL_KEYS,
RATING_KEYS:RATINGS.map(function(r){return r.key;}),
ROLES:ROLES,ROLE_IDS:ROLE_IDS,STYLES:STYLES,START:START,
CAREER_ROLE_IDS:CAREER_ROLE_IDS,KEEP_RATING:KEEP_RATING,ratingsFor:ratingsFor,
LEVELS:LEVELS,LEVEL_IDS:LEVEL_IDS,FORMATS:FORMATS,FORMAT_IDS:FORMAT_IDS,
SKIN:SKIN,HAIR:HAIR,KIT_PALETTE:KIT_PALETTE,
NATIONS:NATIONS,NATION_CODES:NATIONS.map(function(n){return n.code;}),
CLUBS:CLUBS,FRANCHISES:FRANCHISES,COMPETITIONS:COMPETITIONS,STAGE_NAMES:STAGE_NAMES,
SCHOOLS:SCHOOLS,SCHOOL_PICK:SCHOOL_PICK,womensName:womensName,
PROMISES:PROMISES,PROMISE_TEXT:PROMISE_TEXT,PERKS:PERKS,
NAMES:NAMES,PRESS_LINES:PRESS_LINES,WORLD_LINES:WORLD_LINES,TEST_CAPS:TEST_CAPS,CELEBRATIONS:CELEBRATIONS,HOME_GROUNDS:HOME_GROUNDS,
NAME_COMMUNITIES:NAME_COMMUNITIES,NAME_MIX:NAME_MIX,firstFor:firstFor,firstIndexFor:firstIndexFor,NAMES_F:NAMES_F,firstForF:firstForF,
COMIC_SURNAMES:COMIC_SURNAMES,isComic:isComic,
NAMES_W:NAMES_W,firstForW:firstForW,
SURNAMES_W:SURNAMES_W,womensPool:womensPool,nearName:nearName,fixFirst:fixFirst,
WOMEN:WOMEN,useWorld:useWorld,world:function(){return GW;},

LOCAL_CLUBS:LOCAL_CLUBS,LOCAL_NICKS:LOCAL_NICKS,useClubs:useClubs,localClubs:function(){return LC;},
clubBase:clubBase,liveBase:liveBase,provBase:provBase,

LEAGUE_NAMES:LEAGUE_NAMES,leagueNames:leagueNames,useLeague:useLeague,league:function(){return LN;},
leagueText:leagueText,renameLeagues:renameLeagues,

FC_NAMES:FC_NAMES,fcNames:fcNames,fcPointsOn:fcPointsOn,FC_FINAL_RULE:FC_FINAL_RULE,
nation:function(code){return byCode[code]||null;},
club:function(id){return byClub[id]||null;},
school:function(id){return bySchool[id]||null;},
schools:function(code){return SCHOOLS[code]||SCHOOLS.NAM;},
schoolPick:function(code){return SCHOOL_PICK[code]||SCHOOL_PICK.NAM;},
franchise:function(id){return byFranchise[id]||null;},

LEAGUES:LEAGUES,TPL_FIRST:TPL_FIRST,TPL_TEN:TPL_TEN,ALL_SIDES:ALL_SIDES,
franchiseLeague:function(id){for(var i=0;i<LEAGUES.length;i++)if(LEAGUES[i].id===id)return LEAGUES[i];return null;},
franchiseLeagues:function(){return LEAGUES;},
leagueSide:function(id){return bySide[id]||byFranchise[id]||null;},

OVERSEAS:OVERSEAS,overseas:function(id){return byOverseas[id]||null;},FORMAT_LINES:FORMAT_LINES,

NEWS_KEYED:NEWS_KEYED,newsState:newsState,pickLine:pickLine,NEWS_PLAIN:NEWS_PLAIN,NEWS_RECENT:NEWS_RECENT,

FRESH:FRESH,FRESH_LINES:FRESH_LINES,FRESH_GAP:FRESH_GAP,AGE_LINES:AGE_LINES,freshLine:freshLine,ageLine:ageLine,

LG_NEWS:LG_NEWS,LG_PLAIN:LG_PLAIN,LG_FLAVOUR:LG_FLAVOUR,LG_GAP:LG_GAP,lgLines:lgLines,leagueByName:leagueByName,
province:function(id){return byProvince[id]||null;},
competition:function(id){return COMPETITIONS[id]||null;},
role:function(id){return ROLES[id]||null;},
style:function(id){return STYLES[id]||null;},
kitFrom:kitFrom
};
})(typeof window!=='undefined'?window:globalThis);
