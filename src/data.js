




































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var hashString=(TC.Util&&TC.Util.hashString)||function(str){
var h=2166136261>>>0;
for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
};


var SKIN={
porcelain:'#F3D7C2',fair:'#F1C9A5',tan:'#E0AC80',
olive:'#C68A5E',brown:'#8D5A3B',deep:'#5C3A26'
};
var HAIR={
dark:'#3B2A1E',black:'#1A1A1A',ginger:'#B5532A',
blond:'#D8B26A',grey:'#9C9C9C',mid:'#5A3A22'
};

var BROW_FOR={
'#3B2A1E':'#2A1C12','#1A1A1A':'#121212','#B5532A':'#853A1B',
'#D8B26A':'#9C7A3C','#9C9C9C':'#6E6E6E','#5A3A22':'#3A2414'
};


var LOOK_ENUMS={
build:['thin','average','stocky','tall','heavy'],
headShape:['round','long','square','oval'],
hair:['bald','buzz','bowl','sidepart','long','bob','ponytail','mohawk','afro','mullet','curtains',
'undercut','curly','bun','receding','spiky','long_curly','high_pony','plait','top_bun','pixie',
'low_pony','long_braid','double_buns','crown_braid','box_braids','cornrows','afro_puff','half_up','waves',
'fringe_bob','sleek_bun','curly_pony'],
brows:['thick','thin','angry','worried','arched','thin_arch','soft_straight','rounded','high_arch','feathered','short_soft','tapered'],
facialHair:['none','stubble','goatee','mustache','beard','boxed','long_beard','chinstrap','handlebar'],
glasses:['none','square','round','shades','thick','aviators','sport','monocle'],
headwear:['none','cap','beanie','sunhat','umpire_hat','helmet','traffic_cone','headband'],
mouth:['flat','smirk','frown']
};
var LOOK_RANGES={
height:[0.94,1.08],
'eyes.size':[0.9,1.15],'eyes.lid':[0,1],'eyes.pupil':[0.22,0.35],
'eyes.bloodshot':[0,1],'eyes.bags':[0,1]
};






function look(s){
var hc=s.hc||HAIR.dark;
var out={
skin:s.skin||SKIN.fair,
height:s.h!==undefined?s.h:1.0,
build:s.build||'average',
headShape:s.head||'round',
hair:s.hair||'sidepart',
hairColor:hc,
brows:s.brows||'thick',
browColor:s.bc||BROW_FOR[hc]||'#2A1C12',
eyes:{
size:s.eye!==undefined?s.eye:1.0,
lid:s.lid!==undefined?s.lid:0.46,
pupil:s.pupil!==undefined?s.pupil:0.27,
bloodshot:s.red||0,
bags:s.bags!==undefined?s.bags:0.25
},
facialHair:s.fh||'none',
glasses:s.gl||'none',
mouth:s.mouth||'flat'
};
if(s.hw)out.headwear=s.hw;
if(s.fhw)out.fieldHeadwear=s.fhw;
return out;
}

function surnameOf(name){
var parts=name.split(/\s+/);
return parts[parts.length-1].toUpperCase();
}


function P(name,bowl,spec,extra){
var p={
name:name,
short:(extra&&extra.short)||surnameOf(name),
bowl:bowl||null,
look:look(spec),
seed:hashString(name)
};
if(extra&&extra.captain)p.captain=true;
if(extra&&extra.keeper)p.keeper=true;
if(extra&&extra.g==='f')p.g='f';
return p;
}
var C={captain:true},WK={keeper:true},F={g:'f'},FWK={keeper:true,g:'f'};








var FAN_CAMEO={first:'Rudradeep',last:'Bhattacharjee',handle:'@Rudradeep_Bhattacharjee',display:'Rudradeep Bhattacharjee',
team:'SHS',slot:1};





var FAN_KABIR={id:'kabir',handle:'@kabiryadav0211',display:'kabiryadav0211'};

var FAN_CAMEOS=[FAN_CAMEO,FAN_KABIR];


function fanCameoPlayer(){
var p=P(FAN_CAMEO.first+' '+FAN_CAMEO.last,null,{skin:S.brown,hair:'sidepart',hc:H.black,brows:'thick',lid:0.46,bags:0.3,fh:'stubble',h:1.03,head:'oval',fhw:'cap'});
p.fan=true;
p.ratings={timing:43,power:31,placement:42,vsPace:44,vsSpin:36,temperament:46};
return p;
}

function team(id,name,short,blurb,kit,players){
var t={id:id,name:name,short:short,blurb:blurb,kit:kit,players:players,captain:0,keeper: -1};
for(var i=0;i<players.length;i++){
if(players[i].captain)t.captain=i;
if(players[i].keeper)t.keeper=i;
}
return t;
}

var S=SKIN,H=HAIR;


var TEAMS=[
team('WST','Westville Wanderers','Westville',
'Neat lawns, average cricket. Tea at 3:40 sharp.',
{shirt:'#8E2331',trousers:'#EFE6D2',accent:'#E8B83A',helmet:'#5E1622',cap:'#8E2331'},
[
P('Doug Pettigrew',null,{skin:S.fair,hair:'sidepart',hc:H.mid,brows:'thick',lid:0.5,bags:0.45,fh:'mustache',build:'stocky',h:0.97,head:'square',pupil:0.26},C),
P('Sharon Oakes',null,{skin:S.porcelain,hair:'bob',hc:H.dark,brows:'worried',lid:0.42,bags:0.3,gl:'square',build:'thin',h:1.0,eye:1.08,pupil:0.25},F),
P('Kev Mulder',null,{skin:S.tan,hair:'mullet',hc:H.blond,brows:'angry',lid:0.58,bags:0.6,red:0.55,fh:'stubble',h:1.02,head:'long',mouth:'smirk',fhw:'cap'}),
P('Brenda Voss','spin',{skin:S.olive,hair:'ponytail',hc:H.black,brows:'thick',lid:0.45,bags:0.25,h:0.98,eye:1.04,pupil:0.28},F),
P('Gary Plimsoll',null,{skin:S.fair,hair:'bald',hc:H.grey,brows:'thick',lid:0.52,bags:0.5,fh:'goatee',build:'stocky',h:0.96,mouth:'frown',fhw:'sunhat'}),
P('Wendell Pike',null,{skin:S.porcelain,hair:'curtains',hc:H.ginger,brows:'thin',lid:0.4,bags:0.2,build:'thin',h:1.05,head:'long',eye:1.1,pupil:0.24},WK),
P('Trudy Mottram','medium',{skin:S.fair,hair:'long',hc:H.ginger,brows:'worried',lid:0.47,bags:0.35,build:'thin',h:1.0,head:'long'},F),
P('Barry Ottoway','medium',{skin:S.brown,hair:'buzz',hc:H.black,brows:'thick',lid:0.5,bags:0.4,fh:'beard',build:'stocky',h:1.04,head:'square',pupil:0.29}),
P('Denise Kettering','spin',{skin:S.tan,hair:'bob',hc:H.grey,brows:'thin',lid:0.55,bags:0.55,gl:'round',h:0.95,mouth:'frown',eye:0.96},F),
P('Rod Bramble','fast',{skin:S.fair,hair:'mohawk',hc:H.dark,brows:'angry',lid:0.38,bags:0.3,red:0.3,fh:'stubble',build:'thin',h:1.07,head:'long',mouth:'smirk',pupil:0.23}),
P('Lyle Gripp','fast',{skin:S.deep,hair:'afro',hc:H.black,brows:'thick',lid:0.44,bags:0.35,fh:'mustache',h:1.06,eye:1.06})
]),

team('SCX','Suburbia Constabulary XI','Constabulary',
'Off-duty police officers. Tidy in the field, slow between the wickets.',
{shirt:'#1D2F5E',trousers:'#161E33',accent:'#E8E8E8',helmet:'#0F1626',cap:'#1D2F5E',vest:'#111418'},
[
P('Sergeant Pam Hollis',null,{skin:S.fair,hair:'ponytail',hc:H.dark,brows:'angry',lid:0.48,bags:0.45,h:1.0,head:'square',mouth:'frown',fhw:'cap'},F),
P('Officer Dale Brisket',null,{skin:S.tan,hair:'buzz',hc:H.mid,brows:'thick',lid:0.55,bags:0.6,red:0.4,fh:'mustache',build:'stocky',h:1.03,head:'square',pupil:0.25,fhw:'cap'}),
P('Constable Terry Wadge',null,{skin:S.porcelain,hair:'sidepart',hc:H.blond,brows:'thin',lid:0.4,bags:0.2,build:'thin',h:1.06,head:'long',mouth:'smirk',eye:1.1}),
P('Officer Linda Pruitt','spin',{skin:S.brown,hair:'bob',hc:H.black,brows:'worried',lid:0.45,bags:0.3,gl:'square',h:0.97},F),
P('Inspector Clive Munt',null,{skin:S.fair,hair:'bald',hc:H.grey,brows:'angry',lid:0.56,bags:0.65,fh:'mustache',build:'stocky',h:0.99,mouth:'frown',pupil:0.24,fhw:'sunhat'},C),
P('Officer Gail Stroud',null,{skin:S.olive,hair:'curtains',hc:H.dark,brows:'thick',lid:0.42,bags:0.25,h:1.0,head:'long',eye:1.04},FWK),
P('Officer Rick Dunmore','medium',{skin:S.fair,hair:'mullet',hc:H.ginger,brows:'thick',lid:0.5,bags:0.4,red:0.25,fh:'goatee',build:'stocky',h:1.02,head:'square'}),
P('Cadet Brandon Speers','medium',{skin:S.deep,hair:'buzz',hc:H.black,brows:'worried',lid:0.35,bags:0.15,build:'thin',h:1.08,head:'long',eye:1.12,pupil:0.24}),
P('Officer Doreen Pask','spin',{skin:S.porcelain,hair:'long',hc:H.grey,brows:'thin',lid:0.52,bags:0.5,gl:'round',build:'thin',h:0.95,head:'long',mouth:'frown'},F),
P('Officer Hank Tully','fast',{skin:S.tan,hair:'sidepart',hc:H.black,brows:'angry',lid:0.45,bags:0.3,gl:'shades',build:'stocky',h:1.05,head:'square',mouth:'smirk'}),
P('Desk Sergeant Ron Figg','fast',{skin:S.fair,hair:'buzz',hc:H.grey,brows:'thick',lid:0.6,bags:0.7,red:0.5,fh:'stubble',build:'stocky',h:0.96,pupil:0.3})
]),

team('DOC','Docks Dockers','Docks',
'From the container docks. Big hitters and two quick bowlers.',
{shirt:'#F26B1D',trousers:'#33373C',accent:'#D7DCE0',helmet:'#2A2E33',cap:'#F26B1D'},
[
P('Stu Pratley',null,{skin:S.fair,hair:'buzz',hc:H.dark,brows:'thick',lid:0.55,bags:0.55,red:0.45,fh:'stubble',build:'stocky',h:1.0,head:'square',fhw:'beanie'}),
P('Bev Crumley',null,{skin:S.tan,hair:'ponytail',hc:H.blond,brows:'thick',lid:0.5,bags:0.45,build:'stocky',h:0.97,mouth:'smirk',fhw:'beanie'},F),
P('Deano Fairweather',null,{skin:S.olive,hair:'mullet',hc:H.black,brows:'angry',lid:0.48,bags:0.35,fh:'mustache',h:1.03,head:'long',mouth:'smirk',pupil:0.25}),
P('Lorraine Buckett','spin',{skin:S.porcelain,hair:'long',hc:H.ginger,brows:'worried',lid:0.5,bags:0.4,build:'thin',h:0.98,head:'long',eye:1.06},F),
P('Wayne Shunt',null,{skin:S.brown,hair:'bald',hc:H.black,brows:'angry',lid:0.5,bags:0.5,fh:'beard',build:'stocky',h:1.04,head:'square',mouth:'frown'},C),
P('Big Merv Hebden',null,{skin:S.fair,hair:'bowl',hc:H.mid,brows:'thick',lid:0.55,bags:0.5,fh:'beard',build:'stocky',h:1.08,eye:0.95,pupil:0.3},WK),
P('Tina Rusk','medium',{skin:S.deep,hair:'afro',hc:H.black,brows:'thick',lid:0.44,bags:0.3,h:1.01,eye:1.05},F),
P('Gaz Pollitt','medium',{skin:S.fair,hair:'mohawk',hc:H.ginger,brows:'thin',lid:0.58,bags:0.6,red:0.6,fh:'goatee',build:'thin',h:1.0,head:'long',mouth:'smirk'}),
P('Norm Cable','spin',{skin:S.tan,hair:'sidepart',hc:H.grey,brows:'thick',lid:0.52,bags:0.65,fh:'mustache',gl:'square',h:0.95,head:'square',mouth:'frown',fhw:'cap'}),
P('Dazza Kilbride','fast',{skin:S.porcelain,hair:'buzz',hc:H.blond,brows:'angry',lid:0.4,bags:0.35,fh:'stubble',build:'thin',h:1.07,head:'long',pupil:0.23}),
P('Jodie Strapp','fast',{skin:S.tan,hair:'bob',hc:H.dark,brows:'angry',lid:0.42,bags:0.3,h:1.03,head:'square',mouth:'frown'},F)
]),

team('NTN','Northtown Nobodies','Northtown',
'Part-timers from the north side. Hard to bowl out, slow to score.',
{shirt:'#BFAE8E',trousers:'#5C5448',accent:'#6F7F3A',helmet:'#4A4238',cap:'#BFAE8E'},
[
P('Glen Humble',null,{skin:S.fair,hair:'sidepart',hc:H.mid,brows:'worried',lid:0.5,bags:0.4,gl:'square',build:'thin',h:1.0,head:'long'}),
P('Pauline Beige',null,{skin:S.porcelain,hair:'bob',hc:H.blond,brows:'thin',lid:0.52,bags:0.45,h:0.96,eye:1.02,fhw:'sunhat'},F),
P('Martin Fennimore',null,{skin:S.tan,hair:'curtains',hc:H.dark,brows:'thick',lid:0.55,bags:0.5,red:0.3,fh:'stubble',build:'thin',h:1.04,head:'long'}),
P('Carol Hush','spin',{skin:S.brown,hair:'long',hc:H.black,brows:'worried',lid:0.47,bags:0.35,build:'thin',h:0.99,head:'long',pupil:0.25},F),
P('Neville Blank',null,{skin:S.fair,hair:'bald',hc:H.dark,brows:'thin',lid:0.5,bags:0.3,h:1.0,eye:1.0,pupil:0.27},C),
P('Graham Tepid',null,{skin:S.olive,hair:'bowl',hc:H.mid,brows:'worried',lid:0.45,bags:0.5,gl:'square',h:0.98},WK),
P('Julie Nobbs','medium',{skin:S.fair,hair:'ponytail',hc:H.ginger,brows:'thick',lid:0.5,bags:0.4,h:0.97,head:'square',mouth:'frown'},F),
P('Phil Pewter','medium',{skin:S.porcelain,hair:'sidepart',hc:H.grey,brows:'thick',lid:0.58,bags:0.7,fh:'beard',build:'stocky',h:0.95,head:'square',fhw:'cap'}),
P('Maureen Stills','spin',{skin:S.tan,hair:'long',hc:H.grey,brows:'thin',lid:0.6,bags:0.55,gl:'round',build:'thin',h:0.94,head:'long',mouth:'frown',eye:0.94},F),
P('Owen Lull','fast',{skin:S.deep,hair:'buzz',hc:H.black,brows:'thick',lid:0.5,bags:0.45,red:0.35,fh:'goatee',h:1.06}),
P('Stacey Tapper','fast',{skin:S.fair,hair:'curtains',hc:H.dark,brows:'angry',lid:0.4,bags:0.25,build:'thin',h:1.02,head:'long',mouth:'smirk',pupil:0.24},F)
]),

team('UPT','Uptown Yuppies','Uptown',
'City professionals with the best kit in the league.',
{shirt:'#E98FA3',trousers:'#F3F0E8',accent:'#1E2B4F',helmet:'#1E2B4F',cap:'#1E2B4F'},
[
P('Hugo Ashcombe',null,{skin:S.porcelain,hair:'sidepart',hc:H.blond,brows:'thin',lid:0.38,bags:0.15,build:'thin',h:1.05,head:'long',mouth:'smirk',fhw:'cap'},C),
P('Tabitha Hartwell',null,{skin:S.fair,hair:'long',hc:H.blond,brows:'thin',lid:0.4,bags:0.1,build:'thin',h:1.02,head:'long',mouth:'smirk',eye:1.06},F),
P('Rupert Kensington',null,{skin:S.fair,hair:'curtains',hc:H.mid,brows:'thick',lid:0.45,bags:0.2,gl:'square',h:1.0,head:'square',mouth:'smirk'}),
P('Saffron Ellery','spin',{skin:S.olive,hair:'ponytail',hc:H.dark,brows:'thin',lid:0.42,bags:0.2,build:'thin',h:0.99},F),
P('Chad Brentwood',null,{skin:S.tan,hair:'buzz',hc:H.blond,brows:'angry',lid:0.45,bags:0.25,fh:'stubble',build:'stocky',h:1.06,head:'square',mouth:'smirk',pupil:0.24}),
P('Jasper Quill',null,{skin:S.porcelain,hair:'bowl',hc:H.ginger,brows:'worried',lid:0.5,bags:0.3,gl:'round',build:'thin',h:0.97,eye:1.08},WK),
P('Imogen Farthing','medium',{skin:S.brown,hair:'afro',hc:H.black,brows:'thick',lid:0.44,bags:0.2,h:1.0,mouth:'smirk'},F),
P('Brock Harrington','medium',{skin:S.fair,hair:'sidepart',hc:H.dark,brows:'thick',lid:0.48,bags:0.3,fh:'goatee',build:'stocky',h:1.04,head:'square'}),
P('Pippa Waverley','spin',{skin:S.porcelain,hair:'bob',hc:H.ginger,brows:'worried',lid:0.5,bags:0.3,build:'thin',h:0.96,pupil:0.26},F),
P('Tristan Fairfax','fast',{skin:S.tan,hair:'long',hc:H.blond,brows:'thin',lid:0.52,bags:0.4,red:0.3,fh:'stubble',build:'thin',h:1.07,head:'long',mouth:'smirk',fhw:'sunhat'}),
P('Chase Montgomery','fast',{skin:S.deep,hair:'bald',hc:H.black,brows:'angry',lid:0.46,bags:0.3,fh:'beard',build:'stocky',h:1.05,head:'square',pupil:0.28})
]),





team('SHS','Sunshine Heights Society XI','Sunshine Heights',
'One building in the suburbs. The society secretary keeps the scorebook.',
{shirt:'#4FA3D9',trousers:'#F3F0E8',accent:'#F2A93B',helmet:'#1E3F66',cap:'#4FA3D9'},
[
P('Mukesh Vartak',null,{skin:S.olive,hair:'receding',hc:H.grey,brows:'thick',lid:0.52,bags:0.55,fh:'mustache',gl:'square',build:'stocky',h:0.97,head:'round',mouth:'frown',fhw:'sunhat'},C),
fanCameoPlayer(),
P('Priya Deshmane',null,{skin:S.brown,hair:'low_pony',hc:H.black,brows:'arched',lid:0.44,bags:0.25,build:'thin',h:0.99,head:'oval',eye:1.06,pupil:0.27},F),
P('Kavita Rairkar','spin',{skin:S.olive,hair:'long_braid',hc:H.black,brows:'thin_arch',lid:0.48,bags:0.3,gl:'round',h:0.97,head:'oval'},F),
P('Ajit Pendharkar',null,{skin:S.brown,hair:'bald',hc:H.grey,brows:'worried',lid:0.56,bags:0.6,fh:'stubble',build:'stocky',h:0.96,mouth:'frown',fhw:'cap'}),
P('Rohan Gadgil',null,{skin:S.olive,hair:'undercut',hc:H.black,brows:'angry',lid:0.42,bags:0.2,build:'thin',h:1.05,head:'long',eye:1.08,pupil:0.25},WK),
P('Meera Hingne','medium',{skin:S.tan,hair:'sleek_bun',hc:H.dark,brows:'rounded',lid:0.46,bags:0.3,h:1.0,head:'oval',mouth:'smirk'},F),
P('Deepak Sathaye','medium',{skin:S.brown,hair:'curly',hc:H.black,brows:'thick',lid:0.5,bags:0.45,fh:'boxed',build:'stocky',h:1.03,head:'square'}),
P('Asha Bhide','spin',{skin:S.olive,hair:'bun',hc:H.grey,brows:'soft_straight',lid:0.55,bags:0.5,gl:'square',build:'thin',h:0.95,head:'oval',mouth:'frown'},F),
P('Nitin Ambavane','fast',{skin:S.deep,hair:'buzz',hc:H.black,brows:'thick',lid:0.44,bags:0.35,fh:'mustache',build:'thin',h:1.07,head:'long',pupil:0.24}),
P('Sameer Joglekar','fast',{skin:S.brown,hair:'spiky',hc:H.black,brows:'angry',lid:0.4,bags:0.25,fh:'stubble',h:1.05,head:'square',mouth:'smirk'})
]),


team('LSR','Loco Shed Railway XI','Loco Shed',
'Railway staff on their day off. They start exactly on time.',
{shirt:'#2F5D50',trousers:'#EDE6D3',accent:'#F2C230',helmet:'#1C3A32',cap:'#2F5D50'},
[
P('Station Master Vinod Rajadhyaksha',null,{skin:S.olive,hair:'sidepart',hc:H.grey,brows:'thick',lid:0.55,bags:0.6,fh:'mustache',gl:'square',build:'stocky',h:0.98,head:'square',mouth:'frown',fhw:'cap'},C),
P('Guard Sunita Bhosekar',null,{skin:S.brown,hair:'plait',hc:H.black,brows:'thick',lid:0.48,bags:0.35,h:0.99,head:'oval',mouth:'frown'},F),
P('Loco Pilot Harish Nambeesan',null,{skin:S.deep,hair:'receding',hc:H.black,brows:'angry',lid:0.5,bags:0.45,fh:'mustache',h:1.03,head:'long',pupil:0.26,fhw:'cap'}),
P('Ticket Checker Rekha Dhamne','spin',{skin:S.olive,hair:'sleek_bun',hc:H.black,brows:'high_arch',lid:0.45,bags:0.3,gl:'round',h:0.98,head:'oval',mouth:'smirk'},F),
P('Signalman Prakash Tiwde',null,{skin:S.brown,hair:'buzz',hc:H.grey,brows:'worried',lid:0.58,bags:0.65,fh:'stubble',build:'thin',h:1.0,head:'long',mouth:'frown',fhw:'sunhat'}),
P('Booking Clerk Anand Shirsat',null,{skin:S.tan,hair:'sidepart',hc:H.black,brows:'thin',lid:0.46,bags:0.4,gl:'square',build:'thin',h:1.01,head:'long',eye:1.04},WK),
P('Pointsman Gopal Varekar','medium',{skin:S.brown,hair:'curly',hc:H.black,brows:'thick',lid:0.5,bags:0.45,fh:'mustache',build:'stocky',h:1.02,head:'square'}),
P('Trackman Raju Kadlag','medium',{skin:S.deep,hair:'buzz',hc:H.black,brows:'thick',lid:0.44,bags:0.3,build:'stocky',h:1.04,mouth:'smirk',fhw:'headband'}),
P('Head Clerk Shobha Mhatre','spin',{skin:S.olive,hair:'bun',hc:H.grey,brows:'thin_arch',lid:0.56,bags:0.55,gl:'square',h:0.95,head:'round',mouth:'frown'},F),
P('Junior Engineer Kiran Thool','fast',{skin:S.tan,hair:'undercut',hc:H.black,brows:'angry',lid:0.4,bags:0.2,build:'thin',h:1.07,head:'long',pupil:0.24}),
P('Canteen Manager Dinesh Pokale','fast',{skin:S.brown,hair:'sidepart',hc:H.dark,brows:'thick',lid:0.52,bags:0.5,fh:'mustache',build:'heavy',h:1.0,head:'round'})
]),


team('GCM','Gulshan Chowk Mohalla XI','Gulshan Chowk',
'One street in Karachi. They learned with a taped tennis ball under the street lights.',
{shirt:'#F2EFE4',trousers:'#2B4A3A',accent:'#1F8A4C',helmet:'#1F3A2C',cap:'#1F8A4C'},
[
P('Naveed Paracha',null,{skin:S.olive,hair:'sidepart',hc:H.black,brows:'thick',lid:0.48,bags:0.4,fh:'beard',build:'stocky',h:1.02,head:'square',mouth:'smirk'},C),
P('Bilal Lakhani',null,{skin:S.tan,hair:'spiky',hc:H.black,brows:'angry',lid:0.42,bags:0.25,fh:'stubble',build:'thin',h:1.05,head:'long',pupil:0.25,fhw:'cap'}),
P('Mehwish Chandio',null,{skin:S.olive,hair:'long_braid',hc:H.black,brows:'arched',lid:0.44,bags:0.25,build:'thin',h:0.98,head:'oval',eye:1.05},F),
P('Usman Gadit','spin',{skin:S.brown,hair:'sidepart',hc:H.black,brows:'thick',lid:0.5,bags:0.45,fh:'boxed',h:1.0,head:'round'}),
P('Zeeshan Memon',null,{skin:S.olive,hair:'curly',hc:H.dark,brows:'worried',lid:0.5,bags:0.35,gl:'square',build:'thin',h:1.03,head:'long',mouth:'frown'}),
P('Tariq Jatoi',null,{skin:S.brown,hair:'receding',hc:H.grey,brows:'thick',lid:0.56,bags:0.6,fh:'mustache',build:'stocky',h:0.97,head:'square',mouth:'frown',fhw:'sunhat'},WK),
P('Asad Pirzada','medium',{skin:S.tan,hair:'undercut',hc:H.black,brows:'thick',lid:0.45,bags:0.3,fh:'beard',h:1.04,head:'square',mouth:'smirk'}),
P('Rabia Khokhar','medium',{skin:S.brown,hair:'low_pony',hc:H.black,brows:'rounded',lid:0.46,bags:0.3,h:1.0,head:'oval'},F),
P('Danish Rangoonwala','spin',{skin:S.olive,hair:'sidepart',hc:H.dark,brows:'thin',lid:0.52,bags:0.5,gl:'round',build:'thin',h:0.96,head:'long'}),
P('Wasif Soomro','fast',{skin:S.deep,hair:'buzz',hc:H.black,brows:'angry',lid:0.4,bags:0.25,fh:'stubble',build:'thin',h:1.08,head:'long',pupil:0.23}),
P('Irfan Lalani','fast',{skin:S.brown,hair:'bald',hc:H.black,brows:'thick',lid:0.48,bags:0.4,fh:'beard',build:'stocky',h:1.06,head:'square',mouth:'frown',fhw:'cap'})
])
];



[['SHS','IND','Sunshine Heights'],['LSR','IND',null],['GCM','PAK','Gulshan Chowk']].forEach(function(x){
for(var i=0;i<TEAMS.length;i++)if(TEAMS[i].id===x[0]){TEAMS[i].country=x[1];if(x[2])TEAMS[i].sheetName=x[2];}
});

var UMPIRES=[
P('Reg Tolley',null,{skin:S.fair,hair:'bald',hc:H.grey,brows:'thick',lid:0.6,bags:0.7,fh:'mustache',gl:'square',h:0.97,mouth:'frown',hw:'umpire_hat'}),
P('Marjorie Fitch',null,{skin:S.tan,hair:'bob',hc:H.grey,brows:'worried',lid:0.55,bags:0.6,gl:'round',build:'thin',h:0.96,head:'long',hw:'umpire_hat'},F)
];

var SPONSORS=[
'CREASE COLA',
'WESTVILLE HARDWARE',
'DOCKSIDE FISH & CHIPS',
'BIG BAT BANK',
'NAP-O-MATIC BEDS',
'EXTRA COVER PIZZA',
'CUL-DE-SAC INSURANCE',
"PAT'S PIES, GATE C",
'GRASS STAIN LAUNDERETTE',
'TEA AT FOUR CAFE',
'SUBURBIA SELF STORAGE',
"DAVE'S DISCOUNT CARPETS",
'NORTHTOWN MOTOR SPARES',
'NIGHTWATCHMAN SECURITY',
'SHORT RUN TAXIS',
'NO-NONSENSE NOODLES',
'PROBABLY FINE PLUMBING',
'ROUNDABOUT DRIVING SCHOOL',
'SECOND-BEST BAKERY',
'HALF-PRICE HAIRCUTS',
'GRUMPY GOAT YOGHURT',
'COVERS ON ROOFING',
'THIRD MAN REMOVALS',
'BIG HAT SUNSCREEN',
'SIGHTSCREEN OPTICIANS',
'QUIET CARRIAGE TRAINS'
];




var SPONSORS_NEUTRAL=['CREASE COLA','BIG BAT BANK','NAP-O-MATIC BEDS','NIGHTWATCHMAN SECURITY','SHORT RUN TAXIS',
'PROBABLY FINE PLUMBING','HALF-PRICE HAIRCUTS','THIRD MAN REMOVALS','BIG HAT SUNSCREEN','SIGHTSCREEN OPTICIANS'];
var SPONSORS_BY={
IND:['SWEET SPOT MITHAI','PERFECT LENGTH TAILORS','SECOND INNINGS CYCLES','FULL MARKS COACHING','CUTTING CHAI STALL',
'TAILENDER TIFFINS','GOOD LENGTH KIRANA STORE','SILLY POINT STATIONERY','SQUARE CUT BARBERS'],
PAK:['LAST OVER SWEETS','NEW GUARD TAILORS','SECOND WIND CYCLE WORKS','TOP ORDER TUITION','DHABA CHAI CORNER',
'TAPE BALL SPORTS','HIGH CATCH KITE HOUSE','NIGHT MATCH LIGHTS','SQUARE CUT BARBERS'],
SRI:['SWEET SPOT BAKERY','PERFECT LENGTH TAILORS','SECOND INNINGS CYCLES','TOP ORDER TUITION','HOT PLATE TEA KADE',
'SQUARE CUT BARBERS','SILLY POINT STATIONERY'],
BAN:['GOOD LENGTH MISHTI','NEW GUARD TAILORS','SECOND INNINGS CYCLES','FULL MARKS COACHING','CORNER CHA STALL',
'SQUARE CUT BARBERS','SILLY POINT STATIONERY']
};


function sponsorsFor(country){
var c=typeof country==='string'?country.toUpperCase():'';
if(c==='SL'||c==='LKA')c='SRI';
if(c==='BGD')c='BAN';
var L=SPONSORS_BY[c];
return L?L.concat(SPONSORS_NEUTRAL):SPONSORS.slice();
}





var LEFT_BAT=['Kev Mulder','Wendell Pike','Lyle Gripp','Constable Terry Wadge','Officer Gail Stroud','Officer Hank Tully',
'Deano Fairweather','Big Merv Hebden','Lorraine Buckett','Dazza Kilbride','Martin Fennimore','Maureen Stills',
'Stacey Tapper','Rupert Kensington','Jasper Quill','Saffron Ellery',

'Rohan Gadgil','Kavita Rairkar','Booking Clerk Anand Shirsat','Trackman Raju Kadlag',
'Bilal Lakhani','Danish Rangoonwala','Tariq Jatoi'];
var LEFT_ARM=['Lyle Gripp','Officer Hank Tully','Gaz Pollitt','Tristan Fairfax','Lorraine Buckett','Maureen Stills',
'Saffron Ellery','Kavita Rairkar','Pointsman Gopal Varekar','Danish Rangoonwala','Wasif Soomro'];
TEAMS.forEach(function(t){
t.players.forEach(function(p){
p.bat=LEFT_BAT.indexOf(p.name)>=0?'L':'R';
p.arm=LEFT_ARM.indexOf(p.name)>=0?'L':'R';
});
});


function armOf(x){
if(x&&(x.arm==='L'||x.arm==='R'))return x.arm;
return x&& /^(LF|LFM|LMF|LM|SLA|SLC)$/.test(x.bowlType||'')?'L':'R';
}





var NAT={key:null,list:[]};
var BOWL_TYPE={fast:'fast',medium:'medium',offspin:'spin',legspin:'spin',spin:'spin'};
function realData(){
var R=root.TC&&root.TC.RealData;
return R&&R.nations&&typeof R.nations==='object'&&typeof R.squad==='function'?R:null;
}
function rosterStamp(){try{return(root.localStorage&&root.localStorage.getItem('tonk.roster.v1'))||'';}catch(e){return'';}}
function rosterEdits(){try{var v=JSON.parse(rosterStamp()||'null');return v&&v.players&&typeof v.players==='object'?v.players:{};}catch(e){return{};}}
function nationList(){
var PD=root.TC&&root.TC.ProData,R=realData();
if(PD&&Array.isArray(PD.NATIONS)&&PD.NATIONS.length)return PD.NATIONS.filter(function(n){return R.nations[n.code];});
return Object.keys(R.nations).map(function(c){return{code:c,name:c,short:c,kit:null};});
}

function natPlayer(x,edits){
if(x.realId!==undefined){
var q={id:x.id,realId:x.realId,name:x.name,short:x.short,bowl:x.bowl||null,look:x.look,seed:x.seed,
role:x.role,style:x.style,bat:x.bat==='L'?'L':'R',arm:x.arm==='L'?'L':'R',nation:x.nation,star: !!x.star};
if(x.keeper)q.keeper=true;
if(x.partTime)q.partTime=true;
if(x.g==='f')q.g='f';
return q;
}
var e=edits[String(x.id)]||{};
var name=e.name||x.name||'Player';
var out={id: /^rd-/.test(String(x.id))?String(x.id):'rd-'+x.id,realId:String(x.id),name:name,short:e.name?(e.short||surnameOf(name)):(x.short||surnameOf(name)),
bowl:x.role==='bowler'||x.role==='allrounder'?(BOWL_TYPE[x.bowl]||'medium'):null,
seed:hashString('rd:'+x.id),bat:x.bat==='L'?'L':'R',arm:armOf(x)};
if(x.look||e.look)out.look=look({});

if(x.look)for(var k in x.look)out.look[k]=x.look[k]&&typeof x.look[k]==='object'?JSON.parse(JSON.stringify(x.look[k])):x.look[k];
if(e.look)for(var j in e.look)out.look[j]=e.look[j]&&typeof e.look[j]==='object'?JSON.parse(JSON.stringify(e.look[j])):e.look[j];
if(out.look&& !out.look.eyes)out.look.eyes=look({}).eyes;
if(x.role==='keeper')out.keeper=true;
if(x.g==='f')out.g='f';
return out;
}
function nationalTeam(n,edits,g){
var R=realData(),Pro=root.TC&&root.TC.Pro,players=null,cap= -1,W=g==='f';
if(W){R=womenData();if(!R|| !R.nations[n.code])return null;}
if(Pro&&typeof Pro.realSquad==='function'){
var sq=null;
try{sq=W?Pro.realSquad(n.code,'T20','f'):Pro.realSquad(n.code,'T20');}catch(e){sq=null;}
if(sq){players=sq.players.map(function(x){return natPlayer(x,edits);});cap=sq.captain;}
}
if(!players){
var src=null;
try{src=R.squad(n.code,'T20');}catch(e){src=null;}
if(!Array.isArray(src)||src.length<11)return null;
players=src.slice(0,11).map(function(x){return natPlayer(x,edits);});
}
if(W)players.forEach(function(p){p.g='f';});
var k=n.kit||{};
var kit={shirt:k.shirt||'#1E3563',trousers:k.trousers||'#F4ECD8',accent:k.accent||'#C8F03C',helmet:k.helmet||k.shirt||'#14264A',cap:k.cap||k.shirt||'#1E3563'};
if(k.design){kit.design=k.design;kit.trim=k.trim;kit.altDesign=k.altDesign;}
var t=W?team(n.code+'-W',n.name+' Women',n.short||n.name,'The real '+(n.adj||n.name)+' women\'s XI. Names changed to protect the innocent.',kit,players)
:team(n.code,n.name,n.short||n.name,'The real '+(n.adj||n.name)+' XI. Names changed to protect the innocent.',kit,players);
if(t.keeper<0){t.keeper=Math.min(4,players.length-1);players[t.keeper].keeper=true;}
if(!(cap>=0&&players[cap])){
cap=0;
for(var i=0;i<players.length;i++)if(players[i].star&& !players[i].keeper){cap=i;break;}
}
t.captain=cap;
players[cap].captain=true;
t.national=true;
t.nation=n.code;
if(W){t.women=true;t.nationName=n.name;t.abbr=n.code+'-W';}
return t;
}


function nationalTeams(){
var R=realData();
if(!R)return[];
var stamp=rosterStamp(),key=String(R.version||'')+'|'+String(R.generatedAt||'')+'|'+stamp;
if(NAT.key===key&&NAT.src===R)return NAT.list;
var edits=rosterEdits(),list=[];
nationList().forEach(function(n){var t=nationalTeam(n,edits);if(t)list.push(t);});
NAT={key:key,src:R,list:list};
return list;
}


var WNAT={key:null,list:[]};
function womenData(){
var R=realData(),W=null;
try{W=R&&typeof R.women==='function'?R.women():null;}catch(e){W=null;}
return W&&W.nations&&typeof W.nations==='object'&&typeof W.squad==='function'?W:null;
}
function womenTeams(){
var W=womenData();
if(!W)return[];
var stamp=rosterStamp(),key=String(W.version||'')+'|'+String(W.generatedAt||'')+'|'+stamp;
if(WNAT.key===key&&WNAT.src===W)return WNAT.list;
var edits=rosterEdits(),list=[];
nationList().forEach(function(n){var t=nationalTeam(n,edits,'f');if(t)list.push(t);});
WNAT={key:key,src:W,list:list};
return list;
}
var W_ID= /^([A-Za-z]{3})-[Ww]$/;
function womenById(id){
var m=typeof id==='string'?W_ID.exec(id):null;
if(!m|| !realData())return null;
var list=womenTeams(),c=m[1].toUpperCase()+'-W';
for(var i=0;i<list.length;i++)if(list[i].id===c)return list[i];
return null;
}

function womenId(code){var t=typeof code==='string'?womenById(code.toUpperCase().replace(/-W$/,'')+'-W'):null;return t?t.id:null;}

function menId(id){var m=typeof id==='string'?W_ID.exec(id):null;return m?m[1].toUpperCase():id;}

function isWomen(t){if(t&&typeof t==='object')return!!t.women;return typeof t==='string'&&W_ID.test(t);}

function sidesOf(g){return g==='f'?womenTeams():nationalTeams();}

function teamAbbr(t){return t&&typeof t==='object'?String(t.abbr||t.id||''):String(t||'');}
function nationalById(id){
if(typeof id!=='string'|| !/^[A-Za-z]{3}$/.test(id)|| !realData())return null;
var list=nationalTeams(),c=id.toUpperCase();
for(var i=0;i<list.length;i++)if(list[i].id===c)return list[i];
return null;
}


var BY_ID={};
TEAMS.forEach(function(t){BY_ID[t.id]=t;});

var DEFAULT_TEAM='WST',DEFAULT_OPPONENT='SCX';



function getTeam(id){
if(id&&typeof id==='object'&&typeof id.id==='string')id=id.id;
if(id&&BY_ID[id])return BY_ID[id];
if(typeof id==='string'&&BY_ID[id.toUpperCase()])return BY_ID[id.toUpperCase()];
var nt=nationalById(id)||womenById(id);
if(nt)return nt;
var xt=sourced(id);
if(xt)return xt;
return BY_ID[DEFAULT_TEAM];
}
function hasTeam(id){return!!(id&&(BY_ID[id]||nationalById(id)||womenById(id)||sourced(id)));}


var SOURCES=[];
function sourced(id){
if(typeof id!=='string'|| !id)return null;
for(var i=0;i<SOURCES.length;i++){var t=null;try{t=SOURCES[i](id);}catch(e){t=null;}if(t&&t.players)return t;}
return null;
}
function addTeamSource(fn){if(typeof fn==='function'&&SOURCES.indexOf(fn)<0)SOURCES.push(fn);}
function bowlersOf(t){
t=typeof t==='string'?getTeam(t):t;
return t.players.filter(function(p){return!!p.bowl;});
}
function keeperOf(t){
t=typeof t==='string'?getTeam(t):t;
return t.players[t.keeper>=0?t.keeper:t.players.length-1];
}
function captainOf(t){
t=typeof t==='string'?getTeam(t):t;
return t.players[t.captain||0];
}



var SOUTH_ASIA_IDS=['SHS','LSR','GCM'];
var REGION_SIDES={
IN:{team:'SHS',opponent:'LSR',title:['LSR','SHS','SHS','LSR','SHS'],umpire:'Prakash Dalvi',clubs:['SHS','LSR']},
PK:{team:'GCM',opponent:'DOC',title:['GCM','GCM','GCM','GCM','DOC'],umpire:'Javed Mooraj',clubs:['GCM','DOC']}
};

function regionSides(code){
var c=typeof code==='string'?code.toUpperCase():'';
if(c==='IND')c='IN';
if(c==='PAK')c='PK';
var r=REGION_SIDES[c];
return r?{team:r.team,opponent:r.opponent,title:r.title.slice(),umpire:r.umpire,clubs:r.clubs.slice()}:null;
}


function opponentFor(id){
if(id!==DEFAULT_OPPONENT)return DEFAULT_OPPONENT;
return DEFAULT_TEAM;
}


function validateLook(l){
var errs=[];
if(!l||typeof l!=='object')return['look is not an object'];
Object.keys(LOOK_ENUMS).forEach(function(k){
if(l[k]!==undefined&&LOOK_ENUMS[k].indexOf(l[k])<0)errs.push(k+'='+l[k]);
});
if(l.fieldHeadwear!==undefined&&['cap','beanie','sunhat','traffic_cone','headband'].indexOf(l.fieldHeadwear)<0)errs.push('fieldHeadwear='+l.fieldHeadwear);
['skin','hairColor','browColor'].forEach(function(k){
if(l[k]!==undefined&& !/^#[0-9A-Fa-f]{6}$/.test(l[k]))errs.push(k+'='+l[k]);
});
Object.keys(LOOK_RANGES).forEach(function(path){
var parts=path.split('.'),v=l;
for(var i=0;i<parts.length&&v!==undefined;i++)v=v[parts[i]];
if(v===undefined)return;
var r=LOOK_RANGES[path];
if(typeof v!=='number'||v<r[0]||v>r[1])errs.push(path+'='+v);
});
return errs;
}

TC.Data={
TEAMS:TEAMS,
TEAM_IDS:TEAMS.map(function(t){return t.id;}),
SPONSORS:SPONSORS,
sponsorsFor:sponsorsFor,
SOUTH_ASIA_IDS:SOUTH_ASIA_IDS,
FAN_CAMEO:FAN_CAMEO,
FAN_CAMEOS:FAN_CAMEOS,
regionSides:regionSides,
REGION_SIDES:REGION_SIDES,
UMPIRES:UMPIRES,
DEFAULT_TEAM:DEFAULT_TEAM,
DEFAULT_OPPONENT:DEFAULT_OPPONENT,
SKIN_TONES:SKIN,
HAIR_COLORS:HAIR,
LOOK_ENUMS:LOOK_ENUMS,
getTeam:getTeam,
hasTeam:hasTeam,
nationalTeams:nationalTeams,
womenTeams:womenTeams,
womenId:womenId,
menId:menId,
isWomen:isWomen,
sidesOf:sidesOf,
teamAbbr:teamAbbr,
bowlersOf:bowlersOf,
keeperOf:keeperOf,
captainOf:captainOf,
opponentFor:opponentFor,
validateLook:validateLook,


addTeamSource:addTeamSource,
realPlayer:function(x){return natPlayer(x,rosterEdits());},
makeTeam:team
};
})(typeof window!=='undefined'?window:globalThis);
