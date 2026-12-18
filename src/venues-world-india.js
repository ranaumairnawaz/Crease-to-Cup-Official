








(function(TC){
'use strict';
if(!TC.GroundKit)return;
var G=TC.GroundKit;


G.define({
id:'seawall',name:'The Sea Wall Stadium',short:'Sea Wall',country:'IND',playsAs:'docks',capacity:33000,ambience:['big-crowd','horns'],
blurb:'Blue seats all the way round under a ring of cream sails. The sea is over one wall and the trains are over the other.',
ground:{apron:'#8A4A38',inner:'#8C8880',outer:'#66705C',r:138},
deckShade:[20,29.4,0.8],
stands:[{
a:[-180,180],tiers:[[80.8,2.4,97,11.4],[98.6,15.6,120,29.4]],seats:['#FFFFFF','#E9EEFA','#F6F8FF','#DDE6F8'],sec:12,aisle:9,aisleCol:'#9AA6BC',
front:'#1B3F9A',lip:'#2E7BFF',band:{kind:'led',col:'#2F7DFF',wall:'#8F9299',h:1.3},back:'#B9B2A4',high:31.6,inner:'#3A4256',floors:3,floorCol:'#6E7580',skip:[[133,167]]
}],
roofs:[{a:[-180,180],kind:'panels',r0:99,r1:127,y0:37.4,y1:33.6,n:40,steel:'#7E96B4',deep:2.6}],
blocks:[{a:150,r:96.8,w:44,d:9,y0:12,floors:3,fh:3.9,wall:'#D8D4CA',rail:'#1F4FA8',top:'flat',board:true,dressing:true}],
lights:[{kind:'mast',a:[47,-47,133,-133],r:134,h:62,hw:13,hh:8}],
screen:{a:36,r:103.5,y:20.2,w:18.6,h:9.4,foot:16},
signs:[{a:180,r:97.9,y:14,s:1.1,cell:0},{a:62,r:97.9,y:13.2,s:0.7,cell:1},{a: -62,r:97.9,y:13.2,s:0.7,cell:2}],
around:[

{kind:'flats',a: -90,d:190,from: -250,to:250,w:27,gap:8,h:[21,25],cols:['#EADFC4','#E4D6B8','#F0E8D2','#E8DCC8','#DCCFB4'],rows:2},
{kind:'road',a: -90,d:246,w:20,len:900},
{kind:'water',a: -90,d:292,shore:'#A39C8E',shoreW:24,foam:true},
{kind:'trees',tree:'palm',a:[-122,-58],r:[262,300],n:16,s:[1.2,1.6]},

{kind:'railway',a:90,d:148,tracks:5,len:420,train:{s: -70,cars:7,cols:['#DCD6C4','#7A2E6E']},platforms:[[-150,20]],bridges:[-170,60]},

{kind:'field',a: -4,r:196,w:92,l:56,col:'#2F6FA8',edge:'#A8553A'},
{kind:'field',a:176,r:172,w:50,l:30,col:'#3E9A4A',edge:'#5C8A50'},
{kind:'hall',a: -156,r:178,w:46,d:22,h:11,roof:'flat',col:'#D9CDB4',roofCol:'#A8664C'},
{kind:'city',n:30,a:[122,176],r:[230,420],h:[18,46]},
{kind:'city',n:40,a:[12,58],r:[235,440],h:[20,62]},
{kind:'city',n:24,a:[-50,-12],r:[250,420],h:[18,48]},
{kind:'trees',a:[-170,170],r:[139,150],n:34,s:[1.2,1.7]}
],
style:{
seat:'#2458C8',seatDark:'#173A8E',fill:0.86,crowdMax:1620,
grass:{light:'#5CAE4A',dark:'#4A983C',edge:'#3F8834'},mow:'bands',mowWidth:6,mowContrast:1.15,exitA:150,
cushion:{cols:['#1B3F9A','#F4F2EC'],len:6},
nameCell:{bg:'#0B2A5A',fg:'#F4F2EC',ac:'#F7D21E'},
signCells:[{text:'TRAINS EVERY 4 MINUTES',bg:'#F4F2EC',fg:'#0B2A5A',ac:'#7A2E6E'},{text:'SEA THIS WAY',bg:'#1B3F9A',fg:'#F7D21E'}],
fans:{home:['#1E6FD9','#0B4F8A'],away:['#F4F1EA','#F7D21E'],homeShare:0.62,awayShare:0.1},
sponsors:['LAST LOCAL TRAIN TEA','SEA ROAD ICE CREAM','NIGHT SHIFT MATTRESSES','MONSOON UMBRELLAS'],
shirts:['#1E6FD9','#0B4F8A','#1E6FD9','#1E88E5','#0B4F8A','#1E6FD9','#1565C0','#FFFFFF','#1E88E5','#0B4F8A','#F7D21E','#1565C0','#F4F1EA','#FB8C00']
}
});


G.define({
id:'riverside',name:'The Riverside Gardens',short:'Riverside',country:'IND',playsAs:'grand',capacity:68000,ambience:['big-crowd','horns'],
blurb:'A huge bowl in a park, half of it open to the sky. Four striped towers stand over the trees and the river is a short walk away.',
ground:{apron:'#5E7A48',inner:'#7A7F66',outer:'#5C7A44',r:142},
stands:[

{a:[23,87],tiers:[[80.8,2.4,100,12.4],[101.4,16.6,129,33.2]],seats:['#FFFFFF','#E8F6F4','#F4FFFD','#DCEEEC'],sec:15,aisle:9,aisleCol:'#C9CCC4',front:'#3A6A5E',band:{kind:'wall',wall:'#A9ADA8'},back:'#B6B2A8',high:35.4,inner:'#6C7470',ends:'#C4C0B4',floors:4,floorCol:'#6E746E'},
{a:[90,213],tiers:[[80.8,2.4,100,12.4],[101.4,16.6,129,33.2]],seats:['#FFFFFF','#E8F6F4','#F4FFFD','#DCEEEC'],sec:15,aisle:9,aisleCol:'#C9CCC4',front:'#3A6A5E',band:{kind:'wall',wall:'#A9ADA8'},back:'#B6B2A8',high:35.4,inner:'#6C7470',ends:'#C4C0B4',floors:4,floorCol:'#6E746E',poles:7},
{a:[217,270],tiers:[[80.8,2.4,100,12.4],[101.4,16.6,129,33.2]],seats:['#FFFFFF','#E8F6F4','#F4FFFD','#DCEEEC'],sec:15,aisle:9,aisleCol:'#C9CCC4',front:'#3A6A5E',band:{kind:'wall',wall:'#A9ADA8'},back:'#B6B2A8',high:35.4,inner:'#6C7470',ends:'#C4C0B4',floors:4,floorCol:'#6E746E',poles:7},
{a:[-14.4,14.4],tiers:[[80.8,3.6,91.2,10.6]],plain:['#2F62B8','#F0A62C','#F0A62C','#2F62B8','#F0A62C','#F0A62C','#2F62B8'],aisle:9.6,aisleCol:'#CFCBC2',front:'#E4DED0',back:'#B6B2A8',high:10.9,inner:'#CFC6B2',ends:'#CFC6B2'},
{a:[273,339],tiers:[[80.8,2.4,100,12.4],[101.4,16.6,129,33.2]],seats:['#FFFFFF','#E8F6F4','#F4FFFD','#DCEEEC'],sec:15,aisle:9,aisleCol:'#C9CCC4',front:'#3A6A5E',band:{kind:'wall',wall:'#A9ADA8'},back:'#B6B2A8',high:35.4,inner:'#6C7470',ends:'#C4C0B4',floors:4,floorCol:'#6E746E'}
],
roofs:[{a:[23.5,86.5],kind:'wave',r0:99,r1:136,y0:45,y1:35,col:'#A6AAB0',under:'#E2E2E6',glow:['#A070F0','#7448C4']},
{a:[-86.5,-21.5],kind:'wave',r0:99,r1:136,y0:45,y1:35,col:'#A6AAB0',under:'#E2E2E6',glow:['#A070F0','#7448C4']}],

blocks:[{a:0,r:92,w:42,d:13,y0:10.6,floors:3,open:2,fh:4.3,wall:'#CFC6B2',rail:'#E9E3D4',top:'points',points:6,peakCol:['#E8E8E4','#6E7A8C'],peakH:5,roofCol:'#DDDBD4',dressing:true}],
lights:[{kind:'banded',a:[50,-50,132,-132],r:148,h:78,hw:18,hh:10,bands:['#C8342A','#EFEBE2']}],
screen:{a: -154,r:127,y:40.5,w:17,h:9,foot:30,tower:{col:'#CFC8B8',roof:'#B23A2E'}},
signs:[{a:180,r:100.2,y:14.6,s:1.2,cell:0},{a:52,r:100.2,y:14.6,s:0.8,cell:1},{a: -52,r:100.2,y:14.6,s:0.8,cell:2}],
around:[
{kind:'trees',a:[15,345],r:[146,200],n:120,low:0.3,s:[1.7,2.6]},
{kind:'trees',a:[17,21.5],r:[92,126],n:7,s:[1.3,1.8]},{kind:'trees',a:[-20,-16.5],r:[92,126],n:7,s:[1.3,1.8]},
{kind:'trees',a:[-60,60],r:[230,420],n:40,low:0.2,s:[1.8,2.6]},
{kind:'hall',a:159,r:215,w:104,d:52,h:11,roof:'barrel',col:'#D6D0C2',roofCol:'#8E979E'},
{kind:'road',a:132,d:300,w:14,len:800},
{kind:'water',a:132,d:350,far:760,shore:'#8A8468',shoreW:26,cols:['#8C8E74','#7C826E','#747C6C'],night:['#26303C','#202A38','#1C2634']},
{kind:'staybridge',a:88,d:620,from: -300,to:300,h:120},
{kind:'city',n:38,a:[186,292],r:[250,460],h:[16,58]},{kind:'city',n:12,a:[60,110],r:[300,480],h:[14,44]}
],
style:{
seat:'#A6DCD2',seatDark:'#78B4AC',fill:0.9,crowdMax:1580,
grass:{light:'#58AC46',dark:'#479638',edge:'#3C8630'},mow:'bands',mowWidth:7,mowContrast:1.15,exitA:14,
cushion:{cols:['#0E5C63','#F4F4F4'],len:6},
nameCell:{bg:'#0A2A2E',fg:'#F4F4F4',ac:'#E8B84A'},
signCells:[{text:'GARDENS OPEN AT SIX',bg:'#F4F4F4',fg:'#0E5C63',ac:'#C8342A'},{text:'FERRY BEHIND THE STAND',bg:'#0E5C63',fg:'#F4F4F4'}],
fans:{home:['#0E5C63','#E8B84A'],away:['#F4F1EA','#E53935'],homeShare:0.5,awayShare:0.12},
sponsors:['NIGHT OWL COFFEE','SWEETS BY THE BOX','FERRY TIMETABLES LTD','GARDEN BENCH COMPANY'],
shirts:['#0E5C63','#E8B84A','#FFFFFF','#6A3FA0','#F4F1EA','#1E88E5','#E53935','#0E5C63','#FB8C00','#FFFFFF','#FDD835','#43A047','#8E24AA','#F4F1EA']
}
});


G.define({
id:'ringroad',name:'The Ring Road Bowl',short:'Ring Road',country:'IND',playsAs:'grand',capacity:40000,ambience:['big-crowd','horns'],
blurb:'Yellow seats, red steel and a flat roof that makes its own electricity. The park is on one side and the traffic is on the other.',
ground:{apron:'#8A4A38',inner:'#8C8880',outer:'#5E7848',r:138},
deckShade:[17,27,0.72],
stands:[{
a:[-180,180],tiers:[[80.8,2.4,119,26.2]],seats:['#FFFFFF','#FFDDA8','#FFF3D0','#FFC890'],sec:10,aisle:8,aisleCol:'#B8683A',
front:'#B3261E',lip:'#FFC83A',back:'#C9BFAE',backR:125,high:27.4,inner:'#7A1C18',floors:3,floorCol:'#9A3A2E'
}],
roofs:[{a:[-180,180],kind:'flat',r0:97,r1:129,y0:35.2,y1:33.4,n:72,solar:[[-12,178]],col:'#E6E5E0',under:'#3A2C2E',edge:'#F1EFE8',steel:'#B3261E',colR:119.6,colY:27,lamps:true}],
lights:[{kind:'lattice',a:[45,-45,135,-135],r:144,h:66,hw:14,hh:9}],
screen:{a:38,r:116,y:25.2,w:15.4,h:6.6,foot:23},
signs:[{a:180,r:118.8,y:29.4,s:1.3,cell:0},{a:64,r:118.8,y:29.4,s:0.9,cell:1},{a: -64,r:118.8,y:29.4,s:0.9,cell:2}],
around:[
{kind:'trees',a:[168,372],r:[150,270],n:66,low:0.5,s:[1.8,2.8]},
{kind:'trees',a:[14,166],r:[141,156],n:26,s:[1.3,1.9]},
{kind:'road',a:90,d:160,w:16,len:700},{kind:'road',a:0,d:186,w:14,len:700},
{kind:'field',a:128,r:190,w:34,l:18,col:'#3E7FB8',edge:'#3E8A5A'},{kind:'field',a:114,r:196,w:34,l:18,col:'#3E7FB8',edge:'#3E8A5A'},
{kind:'city',n:28,a:[12,108],r:[215,440],h:[26,96]},
{kind:'city',n:16,a:[112,176],r:[260,440],h:[16,48]}
],
style:{
seat:'#F4AE22',seatDark:'#C8801A',fill:0.7,
grass:{light:'#5CB048',dark:'#4A9A3A',edge:'#3E8A32'},mow:'bands',mowWidth:6.5,mowContrast:1.15,exitA:166,
cushion:{cols:['#6A2C91','#E8B83A'],len:6},
nameCell:{bg:'#1F1530',fg:'#E8B83A',ac:'#F4F1EA'},
signCells:[{text:'THE ROOF RUNS THE LIGHTS',bg:'#24407E',fg:'#F4F1EA',ac:'#E8B83A'},{text:'LEFT LANE FOR SIXES',bg:'#E8B83A',fg:'#1F1530'}],
fans:{home:['#6A2C91','#E8B83A'],away:['#D9362F','#F4F1EA'],homeShare:0.5,awayShare:0.12},
sponsors:['STILL IN TRAFFIC RADIO','SUNNY SIDE SOLAR','SECOND FILTER COFFEE','WORK FROM HOME CHAIRS'],
shirts:['#6A2C91','#E8B83A','#E53935','#FFFFFF','#6A2C91','#F4F1EA','#1E88E5','#C62828','#FB8C00','#FFFFFF','#FDD835','#43A047','#1F1530','#F4F1EA']
}
});


G.define((function(){
var stands=[],i,blue={3:1,8:1};
for(i=0;i<12;i++)stands.push({
a:[i*30-10.6,i*30+10.6],flare:2.9,tiers:[[80.8,2.4,94,9.8],[95.6,14.2,117,28.6]],sec:8,
seats:blue[i]?['#5C86E8','#6C94F0']:['#FFFFFF','#FFF6DC'],front:'#E8C21E',band:{kind:'glass',wall:'#C9CBCC'},back:'#D4CFC2',ends:'#D8D4C8',inner:'#8A8E92',
floors:2,floorCol:'#7C8288',
roof:{kind:'peaks',r0:93.5,r1:122,y:36.4,yb:34.6,peak:5.2,bay:5.4,legY:29}
});
return{
id:'marina',name:'The Marina Bowl',short:'Marina',country:'IND',playsAs:'grand',capacity:38000,ambience:['big-crowd','horns'],
blurb:'Twelve stands with a gap between each one, so the sea breeze gets in. Every stand has its own row of white tents for a roof.',
ground:{apron:'#8C8676',inner:'#A09884',outer:'#8A8A6C',r:134},
stands:stands,
lights:[{kind:'mast',a:[45,-45,135,-135],r:130,h:64,hw:13,hh:8}],
screen:{a:75,r:112,y:15,w:17,h:9,foot:0},
signs:[{a:180,r:94.6,y:12.2,s:0.9,cell:0},{a:60,r:94.6,y:12.2,s:0.7,cell:1},{a: -60,r:94.6,y:12.2,s:0.7,cell:2}],
around:[
{kind:'viaduct',a:90,d:146,len:400,h:9,station:[-70,60],train:{s:90,cars:5,cols:['#E6E2D6','#2F7D4A']}},
{kind:'trees',a:[48,132],r:[172,250],n:38,s:[1.4,2.1]},{kind:'trees',tree:'palm',a:[55,125],r:[250,300],n:24,s:[1.1,1.5]},
{kind:'water',a:90,d:440,shore:'#E4D3A4',shoreW:120,foam:true,cols:['#5E9CA8','#3F7E96','#2F6A86']},
{kind:'houses',a:[188,338],r:[146,270],step:13,h:[5,13],cols:['#E8B8A0','#F0E0B0','#A8CCD8','#D8D4CC','#E89A7A','#C4D8A8','#F2EDE2','#D8A8B8']},
{kind:'trees',a:[-176,176],r:[134,142],n:24,s:[1.1,1.6]},
{kind:'city',n:26,a:[-50,40],r:[290,460],h:[14,44]},{kind:'city',n:22,a:[140,220],r:[290,460],h:[14,40]}
],
style:{
seat:'#F6CF22',seatDark:'#CFA416',fill:0.88,
grass:{light:'#62AE4A',dark:'#50983C',edge:'#448834'},mow:'bands',mowWidth:6,mowContrast:1.15,exitA:165,
cushion:{cols:['#F9CD05','#1B2A55'],len:6},
nameCell:{bg:'#1B2A55',fg:'#F9CD05',ac:'#F4F1EA'},
signCells:[{text:'SEA BREEZE AFTER FOUR',bg:'#F4F1EA',fg:'#1B2A55',ac:'#F9CD05'},{text:'COFFEE BEHIND EVERY STAND',bg:'#F9CD05',fg:'#1B2A55'}],
fans:{home:['#F9CD05','#1B2A55'],away:['#F4F1EA','#E53935'],homeShare:0.62,awayShare:0.08},
sponsors:['STEEL TUMBLER COFFEE','BEACH ROAD BHAJI','TEN PAST TEN TIFFIN','WHISTLE WHOLESALERS'],
shirts:['#F9CD05','#FDD835','#F9CD05','#FFFFFF','#1B2A55','#F9CD05','#F4F1EA','#FB8C00','#1E88E5','#FDD835','#E53935','#FFFFFF','#43A047','#F9CD05']
}
};
})());


G.define({
id:'hillstation',name:'The Hill Station Ground',short:'Hill Station',country:'IND',playsAs:'docks',capacity:21000,ambience:['big-crowd','birds'],
blurb:'A red roof with three points, seats in five colours, and the biggest mountains in the country behind the bowler. Bring a jumper.',
ground:{apron:'#7A8A52',inner:'#9A9484',outer:'#5E7A48',r:132},
stands:[
{a:[13,62],tiers:[[80.8,1.6,98,8.6]],seats:['#E6B92E','#3C66B8','#5B3C8C','#D0479A','#3BA79C'],sec:9.8,aisle:9.8,aisleCol:'#D4D0C6',front:'#F1EFE8',back:'#B8B0A0',high:9.6,inner:'#8E8A80',ends:'#D8582F'},
{a:[68,128],tiers:[[80.8,1.6,98,8.6]],seats:['#3C66B8','#3BA79C','#E6B92E','#D0479A','#5B3C8C','#3C66B8'],sec:10,aisle:10,aisleCol:'#D4D0C6',front:'#F1EFE8',back:'#B8B0A0',high:9.6,inner:'#8E8A80',ends:'#D8582F'},
{a:[-62,-13],tiers:[[80.8,1.6,98,8.6]],seats:['#3BA79C','#D0479A','#E6B92E','#5B3C8C','#3C66B8'],sec:9.8,aisle:9.8,aisleCol:'#D4D0C6',front:'#F1EFE8',back:'#B8B0A0',high:9.6,inner:'#8E8A80',ends:'#D8582F'},
{a:[-128,-68],tiers:[[80.8,1.6,98,8.6]],seats:['#5B3C8C','#E6B92E','#3C66B8','#3BA79C','#D0479A','#E6B92E'],sec:10,aisle:10,aisleCol:'#D4D0C6',front:'#F1EFE8',back:'#B8B0A0',high:9.6,inner:'#8E8A80',ends:'#D8582F'},

{a:[136,224],tiers:[[80.8,1.6,94,8],[95,12.4,108,19.4]],seats:['#E6B92E','#3C66B8','#D0479A'],sec:14.6,aisle:7.3,aisleCol:'#D4D0C6',front:'#F1EFE8',band:{kind:'glass',wall:'#C23A3F'},back:'#C23A3F',high:20.4,inner:'#7A3A2C',ends:'#C23A3F',
roof:{kind:'pagoda',r0:91,r1:112,y0:26,y1:30.5,points:5,peak:8,col:'#C23A3F',under:'#8A4632',beam:'#D8582F',flags:['#E6B92E','#3C66B8','#F4F4F0','#3BA79C'],foot:12.4}}
],
roofs:[{a:[-11.4,11.4],kind:'pagoda',r0:82,r1:97,y0:13.4,y1:16.6,points:3,peak:7,col:'#C23A3F',under:'#8A4632',beam:'#D8582F',flags:['#E6B92E','#3C66B8','#F4F4F0','#3BA79C']}],
blocks:[{a:0,r:87,w:29,d:8,y0:1,floors:3,fh:3.9,wall:'#C9503C',rail:'#F1EFE8',top:'flat',roofCol:'#8A4632'}],
lights:[{kind:'mast',a:[41,-41,131,-131],r:118,h:56,hw:10,hh:8}],
screen:{a:66,r:103,y:11,w:15,h:8,foot:0},
signs:[{a:180,r:94.6,y:10.2,s:1,cell:0},{a:98,r:99.4,y:10.6,s:0.8,cell:1},{a: -98,r:99.4,y:10.6,s:0.8,cell:2}],
around:[

{kind:'ridge',a:[-74,74],r0:620,rPeak:900,r1:1100,h:260,n:38,teeth:0.62,cols:['#3A5040','#6E7B88'],rock:'#7E8A96',snow:'#F2F5F8',snowAt:0.62},
{kind:'ridge',a:[-100,96],r0:420,rPeak:560,r1:700,h:84,n:30,teeth:0.5,cols:['#2F4A36','#3E5E42']},
{kind:'hills',r0:640,rPeak:800,r1:1000,h:64,cols:['#4E7048','#5F8258']},
{kind:'trees',tree:'pine',a:[-70,70],r:[124,210],n:60,low:0.55,s:[1.5,2.6],cols:['#2F4A36','#3A5A40','#2A4230']},
{kind:'trees',a:[70,290],r:[122,190],n:40,low:0.5,s:[1.4,2.2],cols:['#4A7040','#3E6438','#567C48']},
{kind:'houses',a:[-120,120],r:[215,400],step:24,h:[6,12],cols:['#E4DCCB','#C9D4DA','#E2C8A8','#B8D0C0','#D8B8A8']},
{kind:'road',a:180,d:140,w:10,len:500}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.5,
grass:{light:'#64AC44',dark:'#549A38',edge:'#4A8A32'},mow:'bands',mowWidth:6,mowContrast:1.1,exitA:0,
cushion:{cols:['#C23A3F','#F4F4F0','#E6B92E'],len:6},
nameCell:{bg:'#8A2A30',fg:'#F4F4F0',ac:'#E6B92E'},
signCells:[{text:'JUMPERS FOR HIRE',bg:'#F4F4F0',fg:'#8A2A30',ac:'#3C66B8'},{text:'HOT SOUP AT EVERY GATE',bg:'#3C66B8',fg:'#F4F4F0'}],
fans:{home:['#3F82D9','#F08A2C'],away:['#F4F1EA','#C23A3F'],homeShare:0.3,awayShare:0.1},
sponsors:['HOT NOODLES, SECOND BEND','WOOL SOCKS BY THE PAIR','SLOW BUS TO THE TOP','APPLES BY THE CRATE'],
shirts:['#3F82D9','#F08A2C','#F4F4F0','#C23A3F','#E6B92E','#FFFFFF','#5B3C8C','#3BA79C','#14264A','#E53935','#F4F1EA','#43A047']
}
});


G.define({
id:'openbook',name:'The Ring Road Stadium',short:'Ring Road Stadium',country:'IND',playsAs:'grand',capacity:35000,ambience:['big-crowd','horns'],
blurb:'Four thin decks behind the bowler, folded in the middle like an open book. Nothing has a roof, and on some evenings you can even see the far end.',
ground:{apron:'#8A6A4C',inner:'#A09A8C',outer:'#7A8460',r:138},
stands:[
{a:[-42,42],book:15,towers:{w:9,h:[33,41],col:'#D8D2C6',pane:'#5A6A78'},tiers:[[84,1.6,95,6.6],[96,11,102.5,15],[103.5,18.8,110,23],[111,26.8,119,32]],seatsBy:[['#2E56B8','#2A4EA8'],['#2E56B8'],['#8E2F45','#9A3850'],['#3FA046','#48AC50']],seats:['#2E56B8'],sec:10.5,aisle:7,aisleCol:'#C9C4B8',
front:'#D8D2C6',bands:[{kind:'glass',wall:'#3A4650'},{kind:'wall',wall:'#B5562C'},{kind:'wall',wall:'#B5562C'}],back:'#B4AC9C',backR:122,high:33,inner:'#6E5E54',ends:'#D8D2C6',poles:6,skip:[[-4,4]]},
{a:[52,104],tiers:[[80.8,1.6,97,9],[98,12.6,110,19.4]],seatsBy:[['#3FA046','#E8B83A','#3FA046'],['#3FA046','#48AC50']],sec:9,aisle:8,aisleCol:'#C9C4B8',front:'#D8D2C6',band:{kind:'wall',wall:'#B5562C'},back:'#B4AC9C',high:20.4,inner:'#6E5E54',ends:'#D8D2C6'},
{a:[-104,-52],tiers:[[80.8,1.6,97,9],[98,12.6,110,19.4]],seatsBy:[['#3FA046','#E8B83A','#3FA046'],['#3FA046','#48AC50']],sec:9,aisle:8,aisleCol:'#C9C4B8',front:'#D8D2C6',band:{kind:'wall',wall:'#B5562C'},back:'#B4AC9C',high:20.4,inner:'#6E5E54',ends:'#D8D2C6'},
{a:[110,164],tiers:[[80.8,1.6,94,7.6]],seats:['#2E56B8','#3FA046','#E8B83A'],sec:9,aisle:9,aisleCol:'#C9C4B8',front:'#D8D2C6',back:'#A89C8E',high:8.4,ends:'#B4AC9C'},
{a:[-164,-110],tiers:[[80.8,1.6,94,7.6]],seats:['#2E56B8','#3FA046','#E8B83A'],sec:9,aisle:9,aisleCol:'#C9C4B8',front:'#D8D2C6',back:'#A89C8E',high:8.4,ends:'#B4AC9C'}
],
blocks:[{a:180,r:86,w:40,d:10,y0:1,floors:3,fh:4.1,wall:'#E4E0D4',rail:'#2E56B8',top:'flat',roofCol:'#D8D2C6',dressing:true}],
lights:[{kind:'mast',a:[47,-47,134,-134],r:124,h:68,hw:9,hh:14}],
screen:{a:107,r:104,y:11,w:15,h:8,foot:0},
signs:[{a:180,r:83.8,y:14.8,s:1,cell:0},{a:78,r:97.2,y:10.8,s:0.8,cell:1},{a: -78,r:97.2,y:10.8,s:0.8,cell:2}],
around:[
{kind:'tents',a:[140,168],r:101,n:4,w:8,y:0,cols:['#F4F4F0']},{kind:'tents',a:[192,220],r:101,n:4,w:8,y:0,cols:['#F4F4F0']},
{kind:'trees',a:[-180,180],r:[128,190],n:84,low:0.5,s:[1.7,2.6],cols:['#5A7048','#667C50','#4E6440']},
{kind:'field',a:8,r:250,w:90,l:120,col:'#76A046',edge:'#8A8A62'},

{kind:'hall',a:66,r:176,w:74,d:12,h:13,roof:'flat',col:'#A8705A',roofCol:'#94604C',turn:10},
{kind:'hall',a:96,r:182,w:66,d:12,h:11,roof:'flat',col:'#A8705A',roofCol:'#94604C',turn: -8},
{kind:'road',a: -90,d:168,w:22,len:760},
{kind:'city',n:34,a:[-180,180],r:[290,480],h:[18,62],cols:['#C2BEB2','#B4B2AA','#CCC6B8','#A8A8A4']}
],
style:{
seat:'#F2F2EC',seatDark:'#CACAC4',fill:0.56,fog:['#C9CBC4',260,1100],
grass:{light:'#7CAA4A',dark:'#6C9A3E',edge:'#5E8A36'},mow:'bands',mowWidth:6,mowContrast:1.1,exitA:180,
cushion:{cols:['#17479E','#EF1B23'],len:6},
nameCell:{bg:'#17479E',fg:'#F4F4F0',ac:'#EF1B23'},
signCells:[{text:'LAST EXIT BEFORE THE ROPE',bg:'#F4F4F0',fg:'#17479E',ac:'#EF1B23'},{text:'GO SLOW, BATTERS CROSSING',bg:'#E8B83A',fg:'#2A0A0F'}],
fans:{home:['#17479E','#EF1B23'],away:['#F08A2C','#F4F1EA'],homeShare:0.42,awayShare:0.1},
sponsors:['STUFFED BREAD, ALL HOURS','THE THIRD FLYOVER CO.','AIR FILTERS AND FANS','WEDDING TENTS BY THE ACRE'],
shirts:['#17479E','#EF1B23','#F4F4F0','#E8B83A','#FFFFFF','#3F82D9','#2A0A0F','#E53935','#F4F1EA','#FB8C00','#43A047','#8E24AA']
}
});


G.define({
id:'crater',name:'The Riverfront Stadium',short:'Riverfront',country:'IND',playsAs:'grand',capacity:100000,ambience:['big-crowd','horns'],
blurb:'A hundred thousand seats in one perfect circle and not a single light tower. The lamps are round the edge of the roof and the sky is a small round hole.',
ground:{apron:'#8A6A4C',inner:'#A49C8E',outer:'#8A8E6E',r:146},
deckShade:[26,40,0.72],
stands:[
{a:[-180,180],tiers:[[80.8,1.8,103,13.4]],seats:['#E8662E','#E05C26','#E8662E','#D4502A'],sec:10,aisle:10,aisleCol:'#C9C2B4',front:'#C23A2C',back:'#B4AC9C',backR:104,high:14,inner:'#2A343C'},
{a:[-180,180],tiers:[[105,19.6,127,37]],vee:'#F08A2C',seats:['#4A5FA8','#44589C'],sec:12,aisle:12,aisleCol:'#8A92B4',front:'#2A343C',back:'#D8D2C4',backR:130,high:38.4,inner:'#3A3A44',floors:3,floorCol:'#8A8478'}
],
roofs:[{a:[-180,180],kind:'flat',r0:100,r1:134,y0:47,y1:44.6,n:60,col:'#ECE9E2',under:'#D2CEC6',edge:'#F7F5EF',steel:'#B8B4AC',colR:129,colY:38,lamps:true}],
lights:[{kind:'rooflamps',a:[64,-64,124,-124],r:99.6,h:45.2,hw:12}],
screen:{a:42,r:112,y:34.4,w:17,h:7,foot:30},
signs:[{a:180,r:103.2,y:16.4,s:1.4,cell:0},{a:90,r:103.2,y:16.4,s:1,cell:1},{a: -90,r:103.2,y:16.4,s:1,cell:2}],
around:[
{kind:'road',a:90,d:176,w:18,len:700},{kind:'water',a: -90,d:420,far:620,len:1200,cols:['#7E9A9C','#6E8C90','#648086']},
{kind:'field',a:180,r:230,w:90,l:90,col:'#6C9A46',edge:'#B4A48A'},
{kind:'trees',a:[-180,180],r:[150,230],n:40,low:0.5,s:[1.5,2.2]},
{kind:'city',n:16,a:[-60,130],r:[360,520],h:[26,70],cols:['#D8D0C0','#C9C2B4','#E2DACA']}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.5,
grass:{light:'#5EB048',dark:'#4E9E3C',edge:'#448C34'},mow:'checker',mowWidth:8,mowContrast:1.1,exitA:166,
cushion:{cols:['#1B2133','#DBA514'],len:6},
nameCell:{bg:'#1B2133',fg:'#DBA514',ac:'#F4F4F0'},
signCells:[{text:'YOUR SEAT IS A LONG WAY UP',bg:'#DBA514',fg:'#1B2133',ac:'#F4F4F0'},{text:'REMEMBER YOUR GATE NUMBER',bg:'#4A5FA8',fg:'#F4F4F0'}],
fans:{home:['#1B2133','#DBA514'],away:['#4A5FA8','#E8662E'],homeShare:0.22,awayShare:0.3},
sponsors:['STEAMED SNACKS BY THE TRAY','KITES AND STRING, OLD CITY','RIVER WALK ICE CREAM','COTTON SHIRTS DIRECT'],
shirts:['#3F82D9','#E8662E','#F4F4F0','#1B2133','#DBA514','#FFFFFF','#FB8C00','#14264A','#E53935','#F4F1EA','#43A047','#3F82D9']
}
});


G.define({
id:'lakeside',name:'The Lakeside Ground',short:'Lakeside',country:'IND',playsAs:'docks',capacity:39000,ambience:['big-crowd','horns'],
blurb:'A silver roof that goes round in fifty humps, and higher at both ends. Every seat is orange. So are most of the people in them.',
ground:{apron:'#A0724C',inner:'#A89C8A',outer:'#A89878',r:138},
deckShade:[13,26,0.76],
stands:[
{a:[-21,21],tiers:[[80.8,1.6,94,8.4],[95,12.8,106,20],[107,24,115,30]],seats:['#E24A2B','#EC5A34','#E24A2B'],sec:10.5,aisle:7,aisleCol:'#D8C8B4',front:'#E24A2B',bands:[{kind:'glass',wall:'#3A4650'},{kind:'wall',wall:'#E9E4D8'}],back:'#D8CDB8',backR:119,high:31,inner:'#7A4030',ends:'#F1EEE6'},
{a:[159,201],tiers:[[80.8,1.6,94,8.4],[95,12.8,106,20],[107,24,115,30]],seats:['#E24A2B','#EC5A34','#E24A2B'],sec:10.5,aisle:7,aisleCol:'#D8C8B4',front:'#E24A2B',bands:[{kind:'glass',wall:'#3A4650'},{kind:'glass',wall:'#E9E4D8'}],back:'#D8CDB8',backR:119,high:31,inner:'#7A4030',ends:'#F1EEE6'},
{a:[26,88],tiers:[[80.8,1.6,97,9.4],[98,12.8,112,20.6]],seats:['#E24A2B','#EC5A34','#D8432A','#E24A2B'],sec:10.4,aisle:7.75,aisleCol:'#D8C8B4',front:'#E24A2B',band:{kind:'wall',wall:'#E9E4D8'},back:'#D8CDB8',backR:116,high:21.4,inner:'#7A4030',ends:'#D8CDB8'},
{a:[93,154],tiers:[[80.8,1.6,97,9.4],[98,12.8,112,20.6]],seats:['#E24A2B','#EC5A34','#D8432A','#E24A2B'],sec:10.2,aisle:7.6,aisleCol:'#D8C8B4',front:'#E24A2B',band:{kind:'wall',wall:'#E9E4D8'},back:'#D8CDB8',backR:116,high:21.4,inner:'#7A4030',ends:'#D8CDB8'},
{a:[-88,-26],tiers:[[80.8,1.6,97,9.4],[98,12.8,112,20.6]],seats:['#E24A2B','#EC5A34','#D8432A','#E24A2B'],sec:10.4,aisle:7.75,aisleCol:'#D8C8B4',front:'#E24A2B',band:{kind:'wall',wall:'#E9E4D8'},back:'#D8CDB8',backR:116,high:21.4,inner:'#7A4030',ends:'#D8CDB8'},
{a:[-154,-93],tiers:[[80.8,1.6,97,9.4],[98,12.8,112,20.6]],seats:['#E24A2B','#EC5A34','#D8432A','#E24A2B'],sec:10.2,aisle:7.6,aisleCol:'#D8C8B4',front:'#E24A2B',band:{kind:'wall',wall:'#E9E4D8'},back:'#D8CDB8',backR:116,high:21.4,inner:'#7A4030',ends:'#D8CDB8'}
],

roofs:[
{a:[-22,22],kind:'humps',r0:90,r1:123,y:36.4,yb:34,n:7,rise:2,col:'#E4E6E4',under:'#E3D3B4',foot:30,steel:'#F1EEE6'},
{a:[158,202],kind:'humps',r0:90,r1:123,y:36.4,yb:34,n:7,rise:2,col:'#E4E6E4',under:'#E3D3B4',foot:30,steel:'#F1EEE6'},
{a:[25,89],kind:'humps',r0:90,r1:120,y:26,yb:24,n:9,rise:1.9,col:'#DDE0DE',under:'#E3D3B4',foot:20.6,steel:'#C23A2C'},
{a:[92,155],kind:'humps',r0:90,r1:120,y:26,yb:24,n:9,rise:1.9,col:'#DDE0DE',under:'#E3D3B4',foot:20.6,steel:'#C23A2C'},
{a:[-89,-25],kind:'humps',r0:90,r1:120,y:26,yb:24,n:9,rise:1.9,col:'#DDE0DE',under:'#E3D3B4',foot:20.6,steel:'#C23A2C'},
{a:[-155,-92],kind:'humps',r0:90,r1:120,y:26,yb:24,n:9,rise:1.9,col:'#DDE0DE',under:'#E3D3B4',foot:20.6,steel:'#C23A2C'}
],
lights:[{kind:'mast',a:[30,-30,90.5,-90.5,150,-150],r:130,h:62,hw:11,hh:8}],
screen:{a:34,r:97.4,y:15.4,w:14,h:6,foot:12.8},
signs:[{a:180,r:94.4,y:10.6,s:1,cell:0},{a:66,r:97.4,y:11,s:0.8,cell:1},{a: -66,r:97.4,y:11,s:0.8,cell:2}],
around:[

{kind:'ridge',a:[40,130],r0:300,rPeak:380,r1:470,h:34,n:20,teeth:0.6,cols:['#A08E72','#B4A286'],rock:'#8E7E68'},
{kind:'frame',a: -38,r:250,w:30,d:18,floors:14},{kind:'frame',a: -56,r:270,w:26,d:18,floors:11},{kind:'frame',a:24,r:280,w:30,d:18,floors:13},
{kind:'water',a:150,d:330,far:640,len:420,cols:['#6E98A0','#5E8892','#547C86']},
{kind:'trees',a:[-180,180],r:[140,230],n:36,low:0.5,s:[1.3,2],cols:['#6A7E48','#788A52','#5C7040']},
{kind:'road',a:180,d:150,w:16,len:620},
{kind:'city',n:20,a:[-150,60],r:[320,480],h:[30,92],cols:['#CFC8BA','#BDB6A8','#D8D2C6']}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.54,
grass:{light:'#86AC46',dark:'#769C3C',edge:'#688C36'},mow:'bands',mowWidth:6.4,mowContrast:1.05,exitA:180,
cushion:{cols:['#E24A2B','#F4F4F0','#14264A'],len:6},
nameCell:{bg:'#14264A',fg:'#F4F4F0',ac:'#3FA9F5'},
signCells:[{text:'SHADE FROM GATES 1 TO 40',bg:'#F4F4F0',fg:'#14264A',ac:'#E24A2B'},{text:'THE LAKE IS BEHIND YOU',bg:'#3FA9F5',fg:'#14264A'}],
fans:{home:['#E24A2B','#14264A'],away:['#3FA9F5','#F4F4F0'],homeShare:0.5,awayShare:0.1},
sponsors:['SLOW RICE, SEALED POT','PEARLS AND BANGLES LANE','SUN CREAM BY THE BUCKET','SALTY BISCUITS AND TEA'],
shirts:['#E24A2B','#FB8C00','#14264A','#F4F4F0','#E24A2B','#FFFFFF','#3FA9F5','#E53935','#F4F1EA','#E8B83A','#FB8C00','#222222']
}
});


G.define({
id:'gardencity',name:'The Garden City Ground',short:'Garden City',country:'IND',playsAs:'grand',capacity:48000,ambience:['big-crowd','horns'],
blurb:'White and turquoise petals all the way round, like a flower as big as a village. It opens three hours before the toss.',
ground:{apron:'#8E8A6A',inner:'#B8AE9A',outer:'#9A9A74',r:142},
deckShade:[14,22,0.8],
stands:[
{a:[18,82],tiers:[[80.8,1.6,96,9],[97,12.4,112,22]],seats:['#C8404A','#57B8AE','#3E78C0','#57B8AE','#C8404A','#3E78C0'],sec:8,aisle:8,aisleCol:'#D8D2C4',front:'#E3D9C4',band:{kind:'wall',wall:'#E3D9C4'},back:'#E3D9C4',backR:116,high:23,inner:'#8A8478',ends:'#E3D9C4'},
{a:[86,158],tiers:[[80.8,1.6,96,9],[97,12.4,112,22]],seats:['#3E78C0','#C8404A','#57B8AE','#3E78C0','#57B8AE','#C8404A'],sec:8,aisle:8,aisleCol:'#D8D2C4',front:'#E3D9C4',band:{kind:'wall',wall:'#E3D9C4'},back:'#E3D9C4',backR:116,high:23,inner:'#8A8478',ends:'#E3D9C4'},
{a:[-82,-18],tiers:[[80.8,1.6,96,9],[97,12.4,112,22]],seats:['#57B8AE','#3E78C0','#C8404A','#57B8AE','#3E78C0','#C8404A'],sec:8,aisle:8,aisleCol:'#D8D2C4',front:'#E3D9C4',band:{kind:'wall',wall:'#E3D9C4'},back:'#E3D9C4',backR:116,high:23,inner:'#8A8478',ends:'#E3D9C4'},
{a:[-158,-86],tiers:[[80.8,1.6,96,9],[97,12.4,112,22]],seats:['#C8404A','#57B8AE','#3E78C0','#C8404A','#3E78C0','#57B8AE'],sec:8,aisle:8,aisleCol:'#D8D2C4',front:'#E3D9C4',band:{kind:'wall',wall:'#E3D9C4'},back:'#E3D9C4',backR:116,high:23,inner:'#8A8478',ends:'#E3D9C4'}
],
roofs:[
{a:[17,83],kind:'petals',r0:90,r1:117,y0:33,y1:25,n:9,foot:22,cols:['#F2F4F2','#3FB7B0']},{a:[85,159],kind:'petals',r0:90,r1:117,y0:33,y1:25,n:10,foot:22,cols:['#3FB7B0','#F2F4F2']},
{a:[-83,-17],kind:'petals',r0:90,r1:117,y0:33,y1:25,n:9,foot:22,cols:['#F2F4F2','#3FB7B0']},{a:[-159,-85],kind:'petals',r0:90,r1:117,y0:33,y1:25,n:10,foot:22,cols:['#3FB7B0','#F2F4F2']}
],
blocks:[{a:0,r:88,w:46,d:14,y0:1,floors:5,fh:4.3,wall:'#4A525A',rail:'#E3D9C4',top:'flat',roofCol:'#E3D9C4'},{a:180,r:88,w:58,d:14,y0:1,floors:4,fh:4.4,wall:'#E3D9C4',rail:'#3FB7B0',top:'flat',roofCol:'#E9E1D0',dressing:true}],
lights:[{kind:'mast',a:[38,-38,142,-142],r:134,h:62,hw:12,hh:9}],
screen:{a:84,r:99,y:15.6,w:15,h:7.6,foot:9},
signs:[{a:180,r:85.8,y:19.2,s:1.1,cell:0},{a:56,r:96.4,y:10.6,s:0.8,cell:1},{a: -56,r:96.4,y:10.6,s:0.8,cell:2}],
around:[
{kind:'frame',a:12,r:420,w:26,d:26,floors:18,fh:4.2,col:'#B8B0A4'},{kind:'frame',a: -16,r:480,w:30,d:26,floors:22,fh:4.2,col:'#ADA598'},{kind:'frame',a: -24,r:440,w:24,d:24,floors:15,fh:4.2,col:'#B8B0A4'},
{kind:'field',a:90,r:210,w:90,l:120,col:'#8E9A58',edge:'#9A9A74'},{kind:'field',a: -90,r:210,w:90,l:120,col:'#A09A64',edge:'#9A9A74'},
{kind:'trees',a:[0,360],r:[142,230],n:34,low:0.5,s:[1,1.6],cols:['#5E7A44','#6A864C']},
{kind:'road',a:180,d:156,w:22,len:760}
],
style:{
seat:'#F2F2EC',seatDark:'#C9CAC4',fill:0.5,
grass:{light:'#86A846',dark:'#76983C',edge:'#6C8A3A'},mow:'bands',mowWidth:7,mowContrast:1,exitA:180,
cushion:{cols:['#3FB7B0','#F4F4F0','#C8404A'],len:6},
nameCell:{bg:'#14505A',fg:'#F4F4F0',ac:'#3FB7B0'},
signCells:[{text:'PLEASE DO NOT WATER THE ROOF',bg:'#F4F4F0',fg:'#14505A',ac:'#C8404A'},{text:'KEBABS AT THE SOUTH GATE',bg:'#C8404A',fg:'#F4F4F0'}],
fans:{home:['#3FB7B0','#C8404A'],away:['#F2A93B','#F4F1EA'],homeShare:0.4,awayShare:0.1},
sponsors:['FINE WHITE STITCHING','ROSE WATER BY THE LITRE','SLOW COOKED RICE','TENT POLES AND CLOTH'],
shirts:['#3FB7B0','#C8404A','#F4F4F0','#FFFFFF','#3E78C0','#F2A93B','#14264A','#F4F1EA','#E8B83A','#43A047','#D8D2C6','#FB8C00']
}
});


G.define({
id:'mustard',name:'The Mustard Fields Ground',short:'Mustard Fields',country:'IND',playsAs:'westville',lit:true,capacity:38000,ambience:['big-crowd','horns'],
blurb:'Small white points all the way round, a red band under them and wheat up to the back wall. A very big six is a farming matter.',
ground:{apron:'#7E8E50',inner:'#C4BAA8',outer:'#8E9A58',r:138},
deckShade:[12,20,0.8],
stands:[
{a:[-78,78],tiers:[[80.8,1.6,96,9.4],[97,12.6,110,21]],seats:['#A8543F','#B8604A','#A8543F','#C9BDA8'],sec:7.8,aisle:7.8,aisleCol:'#D8CFC0',front:'#DAD2C4',band:{kind:'wall',wall:'#CFC6B6'},back:'#CFC6B6',backR:114,high:22,inner:'#8A7E70',ends:'#CFC6B6'},
{a:[84,162],tiers:[[80.8,1.6,96,9.4],[97,12.6,110,21]],seats:['#A8543F','#B8604A','#A8543F','#C9BDA8'],sec:7.8,aisle:7.8,aisleCol:'#D8CFC0',front:'#DAD2C4',band:{kind:'wall',wall:'#CFC6B6'},back:'#CFC6B6',backR:114,high:22,inner:'#8A7E70',ends:'#CFC6B6'},
{a:[-162,-84],tiers:[[80.8,1.6,96,9.4],[97,12.6,110,21]],seats:['#A8543F','#B8604A','#A8543F','#C9BDA8'],sec:7.8,aisle:7.8,aisleCol:'#D8CFC0',front:'#DAD2C4',band:{kind:'wall',wall:'#CFC6B6'},back:'#CFC6B6',backR:114,high:22,inner:'#8A7E70',ends:'#CFC6B6'}
],
roofs:[
{a:[-80,80],kind:'peaks',r0:92,r1:115,y:28.6,yb:27.4,peak:4.4,bay:7,legY:21.4},{a:[82,164],kind:'peaks',r0:92,r1:115,y:28.6,yb:27.4,peak:4.4,bay:7,legY:21.4},{a:[-164,-82],kind:'peaks',r0:92,r1:115,y:28.6,yb:27.4,peak:4.4,bay:7,legY:21.4}
],
blocks:[{a:180,r:87,w:50,d:14,y0:1,floors:5,fh:4.4,wall:'#DAD2C4',rail:'#D0322E',top:'flat',roofCol:'#E9E6E0',dressing:true}],
lights:[{kind:'mast',a:[20,52,84,-66,-128,140],r:124,h:64,hw:10,hh:10}],
screen:{a: -81,r:98,y:15.4,w:14,h:7.6,foot:0},
signs:[{a:180,r:84.8,y:23.2,s:1.1,cell:0},{a:62,r:96.4,y:11,s:0.8,cell:1},{a: -62,r:96.4,y:11,s:0.8,cell:2}],
around:[
{kind:'steps',a:[-80,80],r:114.4,n:1,rise:26,run:0.6,col:'#D0322E'},
{kind:'field',a:60,r:220,w:120,l:130,col:'#8FAE4A',edge:'#7E8E50'},{kind:'field',a:0,r:220,w:120,l:120,col:'#D8B83A',edge:'#7E8E50'},{kind:'field',a: -60,r:220,w:120,l:130,col:'#6E8F45',edge:'#7E8E50'},{kind:'field',a:130,r:220,w:110,l:120,col:'#6E8F45',edge:'#7E8E50'},
{kind:'road',a: -90,d:138,w:24,len:760},
{kind:'trees',tree:'tall',a:[0,360],r:[142,300],n:40,low:0.5,s:[1.2,1.8],cols:['#5E7A44','#6A864C']},
{kind:'houses',a:[100,260],r:[300,420],step:34,h:[5,10],cols:['#E4DCC8','#C9B898','#D8CFC0']}
],
style:{
seat:'#F2F2EC',seatDark:'#C9CAC4',fill:0.56,
grass:{light:'#7EB248',dark:'#6CA03C',edge:'#648E38'},mow:'bands',mowWidth:7,mowContrast:1,exitA:180,
cushion:{cols:['#F4F4F0','#D0322E'],len:6},
nameCell:{bg:'#B0201E',fg:'#F4F4F0',ac:'#E8B83A'},
signCells:[{text:'ASK THE FARMER FOR LOST BALLS',bg:'#E8B83A',fg:'#4A2A1A',ac:'#B0201E'},{text:'BUTTERMILK BY THE GLASS',bg:'#F4F4F0',fg:'#B0201E'}],
fans:{home:['#D0322E','#E8B83A'],away:['#2F58B0','#F4F1EA'],homeShare:0.5,awayShare:0.08},
sponsors:['TRACTOR TYRES','MUSTARD OIL IN TINS','WEDDING DRUMMERS','THICK LASSI COMPANY'],
shirts:['#D0322E','#E8B83A','#F4F4F0','#FFFFFF','#B0201E','#FB8C00','#14264A','#F4F1EA','#2F58B0','#43A047','#D8D2C6','#C8102E']
}
});
})(window.TC=window.TC||{});
