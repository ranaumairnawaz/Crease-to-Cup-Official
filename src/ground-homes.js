






















(function(TC){
'use strict';

var CITY={
seawall:'Mumbai',riverside:'Kolkata',ringroad:'Bengaluru',marina:'Chennai',hillstation:'Dharamsala',openbook:'Delhi',
crater:'Ahmedabad',lakeside:'Hyderabad',gardencity:'Lucknow',mustard:'Mohali',
closepark:'Lahore',seaview:'Karachi',valleyround:'Quetta',orchard:'Multan',starring:'Islamabad',oldbazaar:'Peshawar',
durbar:'Kathmandu',rushhour:'Dhaka',teagarden:'Sylhet',
threewheeler:'Colombo',fort:'Galle',lakeround:'Kandy',marketground:'Dambulla',lagoon:'Jaffna',gardenhill:'Kabul',
oldslope:'London',gasholder:'London',viaductground:'Leeds',millground:'Manchester',forestground:'Nottingham',pierground:'Southampton',
coverspark:'Dublin',riversideground:'Belfast',
royalmile:'Edinburgh',repellent:'Glasgow',harbourcrane:'Rotterdam',canalground:'Amsterdam',tentfield:'Rome',
rugbyside:'Windhoek',reasonable:'Windhoek',tallmast:'Windhoek',mountainview:'Cape Town',gyratory:'Johannesburg',unionlawns:'Pretoria',swanbank:'Perth',dairyground:'Hamilton',threegables:'Harare',bigtree:'Bulawayo',
sixtowers:'Melbourne',harbourbbq:'Sydney',gardenoval:'Adelaide',avonlanding:'Christchurch',harbourbasin:'Wellington',
raintree:'Port Moresby',bayground:'Bridgetown',sugartrain:'Basseterre',bluemountain:'Kingston',unitseven:'Port of Spain',trinityriver:'Dallas',whitebarn:'Toronto',
skylinebowl:'Dubai',twogreens:'Muscat',

redroofs:'Lauderhill',glasstowers:'Calgary',corniche:'Abu Dhabi',pineflats:'Rome',twincrown:'Lae',gravelring:'Nizwa',
clockmaidan:'Mumbai',manymaidan:'Mumbai',greenarch:'Rangpur',sportsschool:'Savar',
gardengym:'Lahore',
runningtrack:'Karachi',
yellowseats:'Colombo',
poolside:'Colombo',
homebodies:'Windhoek',
whitedecks:'Cape Town',
flathill:'Calder Valley',
sandcastle:'Northumberland',
staircase:'New Plymouth',
olivehill:'Auckland',
warehouse:'Bridgetown',
searoad:'Georgetown',
countryhouse:'Southern Highlands',
saucer:'Sydney'
};






var NAT={
IND:{test:['marina','crater','openbook','riverside'],intl:['seawall','riverside','ringroad','crater','lakeside','openbook','hillstation','gardencity','mustard'],final:'crater',pitch:'megabowl'},
PAK:{test:['closepark','starring'],intl:['closepark','closepark','starring','starring','seaview'],final:'closepark',pitch:{closepark:'patang',starring:'patang',seaview:'grand'}},
SRI:{test:['fort'],intl:['threewheeler','lakeround','marketground'],final:'threewheeler',pitch:{threewheeler:'westville',lakeround:'westville',marketground:'westville'}},
BAN:{test:['rushhour','teagarden'],intl:['rushhour','rushhour','teagarden'],final:'rushhour',pitch:'westville'},
NEP:{test:['durbar'],intl:['durbar'],final:'durbar',pitch:'westville'},

AFG:{test:['corniche'],intl:['skylinebowl','corniche','openbook'],final:'skylinebowl',pitch:'westville'},
ENG:{test:['oldslope','oldslope','gasholder','viaductground','forestground'],intl:['oldslope','gasholder','viaductground','millground','forestground','pierground'],final:'oldslope',
pitch:{viaductground:{intl:'village'},forestground:'oldslope',pierground:'village'}},
IRE:{test:['riversideground'],intl:['riversideground','riversideground','coverspark'],final:'riversideground',pitch:{riversideground:'castlecrag'}},
SCO:{test:['royalmile'],intl:['royalmile','repellent'],final:'royalmile',pitch:'castlecrag'},
NED:{test:['canalground'],intl:['canalground'],final:'canalground',pitch:'harbourcrane'},
ITA:{test:['tentfield'],intl:['tentfield'],final:'tentfield'},
RSA:{test:['mountainview','gyratory','unionlawns'],intl:['mountainview','gyratory','unionlawns'],final:'gyratory',pitch:'koppie'},
AUS:{test:['sixtowers','sixtowers','gardenoval','harbourbbq','swanbank'],intl:['sixtowers','harbourbbq','gardenoval','swanbank'],final:'sixtowers',pitch:{gardenoval:'sixtowers',swanbank:'sixtowers',harbourbbq:{test:'sixtowers',intl:'beach'}}},
NZL:{test:['harbourbasin','avonlanding','dairyground'],intl:['avonlanding','avonlanding','avonlanding','harbourbasin','dairyground','dairyground'],final:'avonlanding',pitch:'snowline'},
WIN:{test:['bayground','bluemountain','unitseven'],intl:['bayground','sugartrain','bluemountain'],final:'bayground',pitch:'cay'},
USA:{test:['trinityriver'],intl:['trinityriver','redroofs'],final:'trinityriver',pitch:{redroofs:'grand'}},
CAN:{test:['whitebarn'],intl:['whitebarn'],final:'whitebarn'},
UAE:{test:['skylinebowl'],intl:['skylinebowl','corniche'],final:'skylinebowl',pitch:{skylinebowl:{test:'westville',intl:'mirage'},corniche:'mirage'}}
};



var BAN_TWO=['teagarden','teagarden','rushhour'];
var EURO_TWO=['coverspark','harbourcrane'];
var SIDE={
ppr:['mustard','mustard','mustard','mustard','hillstation','hillstation','hillstation'],
pzp:['oldbazaar','starring','starring','starring','starring'],
qgl:'closepark',fct:['closepark','closepark','seaview'],
cfm:BAN_TWO,rsw:BAN_TWO,kmg:BAN_TWO,rrk:BAN_TWO,
gfw:'threewheeler',jpm:'threewheeler',
cbe:'durbar',jpk:'durbar',bmc:'durbar',kap:'durbar',lsc:'durbar',ssd:'durbar',psb:'durbar',
knb:'skylinebowl',kfg:'skylinebowl',hcw:'skylinebowl',mwp:'skylinebowl',kpn:'skylinebowl',
abr:'skylinebowl',rzl:'skylinebowl',act:'skylinebowl',
bsb:'coverspark',gmd:EURO_TWO,edc:EURO_TWO,
lgh:'oldslope',oin:'gasholder',mdp:'millground',npc:'viaductground',sse:'pierground',wfl:'grand',bpb:'docks',nar:'forestground',
mst:'sixtowers',mlc:'sixtowers',bhb:'bigtree',
nyc:'trinityriver',ssl:'trinityriver',wcm:'trinityriver'
};




var PROV={
'IND-mumbai':'seawall','IND-bengal':'riverside','IND-tamilnadu':'marina','IND-punjab':{TEST:'mustard'},'PAK-islamabad':{TEST:'starring'},
'SRI-colombo':'threewheeler','SRI-dambulla':{TEST:'marketground'},
'ENG-surrey':'gasholder','ENG-yorkshire':'viaductground','ENG-lancashire':'millground',
'IRE-ulster':'riversideground','SCO-edinburgh':'royalmile','SCO-glasgow':'repellent',
'NED-northholland':'canalground','NED-southholland':'harbourcrane','ITA-lazio':'tentfield',
'NAM-khomas':'rugbyside','RSA-westerncape':'mountainview','RSA-gauteng':'gyratory',
'ZIM-harare':'threegables','ZIM-mashonaland':'threegables','ZIM-bulawayo':'bigtree','ZIM-matabeleland':'bigtree',

'AUS-newsouthwales':{TEST:'harbourbbq'},'AUS-victoria':{TEST:'sixtowers'},'AUS-southaustralia':{TEST:'gardenoval'},
'NZL-canterbury':'avonlanding','NZL-wellington':'harbourbasin','NZL-northerndistricts':{TEST:'dairyground'},'PNG-central':'raintree',
'USA-texas':'trinityriver','CAN-ontario':'whitebarn','UAE-dubai':'skylinebowl','OMA-muscat':'twogreens'
};

function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function venue(id){
var V=TC.Stadium&&TC.Stadium.VENUES;
if(!Array.isArray(V))return{id:id};
for(var i=0;i<V.length;i++)if(V[i].id===id)return V[i];
return null;
}
function hash(s){var U=TC.Util;return U&&U.hashString?U.hashString(String(s))>>>0:0;}
function city(id){return id&&has(CITY,id)?CITY[id]:null;}
function spot(id){return city(id)&&venue(id)?{id:id,city:CITY[id]}:null;}
function franchise(side){return side.kind==='tpl'||side.kind==='ofl'||side.kind==='lg';}
function at(side,key,format){
if(!side)return null;
if(side.kind==='dom'){
var d=has(PROV,side.id)?PROV[side.id]:null;
return spot(d&&typeof d==='object'?d[format]:d);
}
if(!franchise(side))return null;
var s=has(SIDE,side.id)?SIDE[side.id]:side.stadium;
return spot(Array.isArray(s)?s[hash(key+':home')%s.length]:s);
}


function fourDay(side,format,big){return side&&side.kind==='dom'&&format==='TEST'?big||side.laid||side.stadium||null:null;}
function nation(code){return code&&has(NAT,code)?NAT[code]:null;}
function pitch(code,id,format){
var N=nation(code),p=N&&N.pitch;
if(!p|| !id||N.test.concat(N.intl,N.final).indexOf(id)<0)return null;
if(typeof p==='object')p=has(p,id)?p[id]:null;
if(p&&typeof p==='object')p=p[format==='TEST'?'test':'intl'];
return p&&p!==id?p:null;
}



function tour(list,salt,i){
var n={},ids=[],all=0,out=[],at=0,k,j;
for(k=0;k<list.length;k++){if(!has(n,list[k])){n[list[k]]=0;ids.push(list[k]);}n[list[k]]++;all++;}
if(ids.length<2)return ids[0]||null;
var rank={};ids.forEach(function(id){rank[id]=hash(salt+':'+id);});
ids.sort(function(a,b){return n[b]-n[a]||rank[a]-rank[b]||(a<b? -1:1);});
if(n[ids[0]]*2>all){var rest=all-n[ids[0]];all=rest*2;n[ids[0]]=rest;}

for(k=0;k<ids.length;k++)for(j=0;j<n[ids[k]];j++){out[at]=ids[k];at+=2;if(at>=all)at=1;}
return out[(hash(salt+':first')%all+i)%all];
}

function country(id,home){var v=city(id)?venue(id):null;return v&&home&&v.country&&v.country!==home?v.country:null;}


function mainOf(list){
var n={},best=null,i;
for(i=0;i<list.length;i++)n[list[i]]=(n[list[i]]||0)+1;
for(i=0;i<list.length;i++)if(best===null||n[list[i]]>n[best])best=list[i];
return best||null;
}


function dress(side){
var d=side&&side.kind==='dom'?(has(PROV,side.id)?PROV[side.id]:null):side&&franchise(side)&&has(SIDE,side.id)?SIDE[side.id]:null;
var g=Array.isArray(d)?spot(mainOf(d)):typeof d==='string'?spot(d):null,v=g&&venue(g.id);
var H=TC.ProData&&TC.ProData.HOME_GROUNDS,name=g&&((H&&H.names&&H.names[g.id])||v.name);
if(!g)return side;
side.laid=side.stadium;side.stadium=g.id;
if(name)side.ground=name+(franchise(side)&&side.city&&side.city!==g.city?', '+g.city:'');
return side;
}

TC.GroundHomes={at:at,nation:nation,pitch:pitch,tour:tour,fourDay:fourDay,city:city,country:country,dress:dress,CITY:CITY,PROV:PROV,SIDE:SIDE,NAT:NAT};
})(window.TC=window.TC||{});
