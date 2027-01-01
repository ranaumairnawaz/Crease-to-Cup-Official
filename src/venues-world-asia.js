




(function(TC){
'use strict';
if(!TC.GroundKit)return;
var G=TC.GroundKit;



G.define({
id:'durbar',name:'Tribhuvan University Ground',short:'TU Ground',country:'NEP',playsAs:'grand',capacity:13000,ambience:['big-crowd','birds'],
blurb:'One long terrace of yellow seats with no roof, red-roofed huts on the other side, and green hills whichever way you look.',
ground:{apron:'#8A7A5C',inner:'#A08C68',outer:'#5E8A48',r:128},
stands:[
{a:[13,130],tiers:[[80.8,1.8,104,12.8]],vee:'#D8402E',seats:['#FFFFFF'],sec:9,aisle:9,aisleCol:'#D8D2C4',front:'#B9B2A2',back:'#B4AC9C',high:13.4,inner:'#9A9484',ends:'#B9B2A2'},
{a:[-75,-40],tiers:[[80.8,1.8,98,10]],vee:'#D8402E',seats:['#FFFFFF'],sec:10.4,aisle:10.4,aisleCol:'#D8D2C4',front:'#B9B2A2',back:'#B4AC9C',high:10.6,inner:'#9A9484',ends:'#B9B2A2'},
{a:[-30,-9],tiers:[[80.8,1.2,90,5.4]],vee:'#D8402E',seats:['#FFFFFF'],sec:7,aisle:7,aisleCol:'#D8D2C4',front:'#B9B2A2',back:'#B4AC9C',high:5.8,ends:'#B9B2A2'}
],
blocks:[{a:180,r:86,w:40,d:9,y0:1,floors:2,fh:4.1,wall:'#E8E0CE',rail:'#C8342A',top:'flat',roofCol:'#B8342A',dressing:true}],
lights:[{kind:'mast',a:[32,-32,92,-92,150,-150],r:122,h:52,hw:11,hh:8}],
screen:{a: -112,r:92,y:6.5,w:16,h:8,foot:0},
signs:[{a:180,r:83.9,y:10.6,s:0.9,cell:0},{a: -84,r:84.5,y:5.2,s:0.6,cell:1},{a: -140,r:84.5,y:5.2,s:0.6,cell:2}],
around:[
{kind:'hall',a: -98,r:90,w:20,d:9,h:4.2,roof:'gable',col:'#E6DCC8',roofCol:'#C23A2C'},{kind:'hall',a: -86,r:91,w:24,d:10,h:4.4,roof:'gable',col:'#E2D6C0',roofCol:'#B8342A'},
{kind:'hall',a: -124,r:92,w:28,d:10,h:4.4,roof:'gable',col:'#E6DCC8',roofCol:'#C23A2C'},{kind:'hall',a: -136,r:91,w:24,d:10,h:4.4,roof:'gable',col:'#E2D6C0',roofCol:'#B8342A'},
{kind:'hall',a: -149,r:91,w:24,d:10,h:4.2,roof:'gable',col:'#E6DCC8',roofCol:'#C23A2C'},{kind:'hall',a: -161,r:92,w:22,d:10,h:4.2,roof:'gable',col:'#E2D6C0',roofCol:'#B8342A'},
{kind:'hall',a: -118,r:138,w:62,d:20,h:7,roof:'barrel',col:'#D8CDB8',roofCol:'#C2483A',turn: -14},
{kind:'hall',a: -107,r:93,w:9,d:7,h:10.5,roof:'gable',col:'#2E6FB0',roofCol:'#C23A2C'},
{kind:'containers',a:0,r:80,n:3,up:3,col:'#15171A'},
{kind:'field',a: -92,r:128,w:22,l:42,col:'#4E9A4A',edge:'#B8503A'},
{kind:'trees',tree:'tall',a:[8,134],r:[111,125],n:64,s:[3.0,4.1],cols:['#3E6A3A','#477442','#365E34']},
{kind:'trees',tree:'tall',a:[-76,6],r:[110,124],n:30,s:[2.6,3.6],cols:['#3E6A3A','#477442','#365E34']},
{kind:'trees',a:[80,262],r:[130,210],n:44,s:[1.5,2.4]},{kind:'trees',a:[-100,80],r:[160,280],n:40,s:[1.6,2.5]},
{kind:'houses',a:[-64,70],r:[330,520],step:21,h:[8,19],cols:['#E2C4AE','#D8D2C8','#E8B8A0','#C8CED4','#EDE4D2','#D49A80']},
{kind:'hills',r0:560,rPeak:700,r1:900,h:92,cols:['#5F8F58','#7FA87A']},
{kind:'hills',r0:860,rPeak:1050,r1:1300,h:210,cols:['#6F8FA4','#93AEC2']}
],
style:{
seat:'#F2C230',seatDark:'#C8981E',fill:0.5,crowdMax:1560,fog:['#E8C4A4',420,1900],
sky:{top:'#3A5CA8',mid:'#A892B8',horizon:'#F6C89A',bottom:'#F6C89A',midH:0.22,sunColor:'#FFE8B8',glowColor:'#FFB878',glow:0.8,disc:0.0012},
grass:{light:'#66AE4A',dark:'#54993C',edge:'#4A8A36'},mow:'bands',mowWidth:5.6,mowContrast:1.15,exitA: -150,
cushion:{cols:['#C8102E','#F4F1EA','#1E2A5A'],len:6},
nameCell:{bg:'#1E2A5A',fg:'#F2C230',ac:'#C8102E'},
signCells:[{text:'DO NOT FEED THE MONKEYS',bg:'#F2C230',fg:'#1E2A5A',ac:'#C8102E'},{text:'TEA AT BOTH ENDS',bg:'#C8102E',fg:'#F4F1EA'}],
fans:{home:['#F2C230','#C8102E'],away:['#E8A61E','#1E3A8A'],homeShare:0.6,awayShare:0.1},
sponsors:['HILL ROAD BUS COMPANY','STEAMED AND FRIED MOMOS','WARM HAT WHOLESALE','BUTTER TEA BY THE FLASK'],
shirts:['#C8102E','#1E3A8A','#FFFFFF','#E53935','#F4F1EA','#1E88E5','#C62828','#FB8C00','#C8102E','#FDD835','#43A047','#1E2A5A','#FFFFFF','#8E24AA']
}
});


G.define({
id:'closepark',name:'Gaddafi Stadium',short:'Gaddafi',country:'PAK',playsAs:'docks',capacity:34000,ambience:['big-crowd','pa'],
blurb:'Low green and white stands with no roof anywhere. The new pavilion curves round one end and the floodlights do the rest.',
ground:{apron:'#8E8A7C',inner:'#A49A88',outer:'#6E7E56',r:132},
stands:[
{a:[24,152],tiers:[[80.8,2,96,8.6],[97.6,10.8,109,16.6]],sec:7.2,seats:['#1F8A4C','#FFFFFF','#24965A','#1F8A4C','#F6F6F2'],aisle:7.2,aisleCol:'#C9C6BC',front:'#E6E2D8',band:{kind:'wall',wall:'#D6D2C6'},back:'#C4BCAC',high:17.6,inner:'#B4AEA0',ends:'#CFC9BC',floors:2,floorCol:'#8A8478'},
{a:[-152,-24],tiers:[[80.8,2,96,8.6],[97.6,10.8,109,16.6]],sec:7.2,seats:['#1F8A4C','#FFFFFF','#24965A','#1F8A4C','#F6F6F2'],aisle:7.2,aisleCol:'#C9C6BC',front:'#E6E2D8',band:{kind:'wall',wall:'#D6D2C6'},back:'#C4BCAC',high:17.6,inner:'#B4AEA0',ends:'#CFC9BC',floors:2,floorCol:'#8A8478'},
{a:[-21,21],tiers:[[80.8,2,92,6.4]],sec:7,seats:['#1F8A4C','#FFFFFF'],aisle:7,aisleCol:'#C9C6BC',front:'#E6E2D8',high:6.6,back:'#C4BCAC',ends:'#CFC9BC'},
{a:[155,205],tiers:[[80.8,2,90,5.6]],sec:8,seats:['#1F8A4C','#FFFFFF'],aisle:8,aisleCol:'#C9C6BC',front:'#E6E2D8',high:6,back:'#C4BCAC',ends:'#CFC9BC'}
],
blocks:[
{a:0,r:97,w:62,d:14,y0:6.6,floors:3,fh:4.4,wall:'#D6D4CE',rail:'#8C9298',top:'arches',points:12,peakCol:'#DCD8CE',roofCol:'#C9CACC'},
{a:180,r:95,w:16,d:8,y0:6,floors:1,fh:4,wall:'#DCD4C4',rail:'#CFC6B4',top:'flat',roofCol:'#E2DCD0',dressing:true}
],
longs:[{a:[157,203],r:93,d:15,floors:5,fh:4.3,step:0,wall:'#E2DACA',frame:'#8A8478',glass:['#3A444C','#3A444C'],drums:18}],
lights:[{kind:'mast',a:[27,-27,90,-90,148,-148],r:121,h:58,hw:8,hh:13}],
screen:{a:75,r:108,y:18.4,w:19,h:9.6,foot:10},
signs:[{a:0,r:94.6,y:24.6,s:1.2,cell:0},{a:50,r:97,y:9.6,s:0.6,cell:1},{a: -50,r:97,y:9.6,s:0.6,cell:2}],
around:[
{kind:'hall',a:150.5,r:96,w:9,d:12,h:21,roof:'flat',col:'#D98B2B',roofCol:'#E2DCD0'},{kind:'hall',a:209.5,r:96,w:9,d:12,h:21,roof:'flat',col:'#D98B2B',roofCol:'#E2DCD0'},
{kind:'trees',a:[0,360],r:[134,200],n:96,s:[1.5,2.4]},
{kind:'road',a:90,d:176,w:16,len:700},{kind:'road',a:180,d:200,w:16,len:700},
{kind:'flats',a: -16,d:250,from: -130,to:90,w:30,gap:14,h:[24,34],cols:['#A8563E','#B4644A','#9C4E3A']},
{kind:'field',a: -118,r:196,w:96,l:58,col:'#4E8E46',edge:'#8A7A5C'},
{kind:'city',n:40,a:[20,170],r:[240,460],h:[10,34]},{kind:'city',n:30,a:[190,320],r:[260,470],h:[10,30]}
],
style:{
seat:'#F2F2EC',seatDark:'#C9C9C0',fill:0.84,
grass:{light:'#5EAE48',dark:'#4C983A',edge:'#428832'},mow:'bands',mowWidth:6,mowContrast:1.15,exitA:170,
cushion:{cols:['#1F7A3A','#F4F2EC'],len:6},
nameCell:{bg:'#14432A',fg:'#F4F2EC',ac:'#9EE620'},
signCells:[{text:'NO ROOF. BRING A HAT',bg:'#F4F2EC',fg:'#14432A',ac:'#B81E2A'},{text:'GATE 6 IS AT GATE 7',bg:'#B81E2A',fg:'#F4F2EC'}],
fans:{home:['#1F8A4C','#FFFFFF'],away:['#F2C230','#1E88E5'],homeShare:0.6,awayShare:0.1},
sponsors:['MALL ROAD KULFI','LANTERN BATTERIES','SECOND BREAKFAST NIHARI','KITE STRING BROTHERS'],
shirts:['#1F8A4C','#FFFFFF','#1F7A3A','#F4F1EA','#43A047','#B81E2A','#FFFFFF','#1F8A4C','#FDD835','#1E88E5','#1F7A3A','#FB8C00','#F4F1EA','#8E24AA']
}
});


G.define({
id:'rushhour',name:'Shere Bangla Stadium',short:'Mirpur',country:'BAN',playsAs:'grand',capacity:25000,ambience:['big-crowd','horns'],
blurb:'Eighteen round cream roofs at one end, open steps everywhere else, and blocks of flats leaning in for a look. Leave home early.',
ground:{apron:'#8A6A4C',inner:'#A49C90',outer:'#8E8A7E',r:136},
deckShade:[13,25,0.8],
stands:[
{a:[-75,75],tiers:[[80.8,1.6,96,9.2],[97,12.2,113,21.4]],seats:['#3F7F3A','#4A8C44','#3F7F3A','#58984E'],sec:10,aisle:7.5,aisleCol:'#C9C6BC',front:'#E6E2D6',band:{kind:'wall',wall:'#D8D0BC'},back:'#8A4B3A',backR:118,high:22.4,inner:'#8E8876',ends:'#CFC8B6',
roof:{kind:'humps',r0:91,r1:119,y:27.2,yb:25.4,n:18,rise:3.6,col:'#EADFC6',under:'#C9BDA2',foot:21,steel:'#D8D2C2'}},
{a:[79,131],tiers:[[80.8,1.6,102,11]],seats:['#B4402F','#A63A2C','#C24A36'],sec:9,aisle:8,aisleCol:'#B9B2A6',front:'#E6E2D6',back:'#8A7A6C',high:12,inner:'#6E5E54',ends:'#A89C8E',
roof:{kind:'flat',r0:89,r1:107,y0:18.4,y1:17,n:24,col:'#6A5E56',under:'#4A3E38',edge:'#8A7C70',steel:'#5A4C44',colR:103,colY:11}},
{a:[135,163],tiers:[[80.8,1.6,97,8.8]],seats:['#3B79B8','#3470AC'],sec:9,aisle:8,aisleCol:'#B9B2A6',front:'#E6E2D6',back:'#A89C8E',high:9.8,inner:'#8E8A86',ends:'#A89C8E'},
{a:[197,218],tiers:[[80.8,1.6,97,8.8]],seats:['#3B79B8','#B4402F'],sec:10.5,aisle:8,aisleCol:'#B9B2A6',front:'#E6E2D6',back:'#A89C8E',high:9.8,inner:'#8E8A86',ends:'#A89C8E'},
{a:[-139,-79],tiers:[[80.8,1.6,108,14.6]],seats:['#8E9AA0','#98A4A8','#8E9AA0','#A4AEB0'],sec:10,aisle:7.5,aisleCol:'#C4C4BE',front:'#E6E2D6',back:'#A89C8E',high:15.6,inner:'#8E8A86',ends:'#B4AEA2'}
],
blocks:[{a:180,r:88,w:44,d:11,y0:1,floors:3,fh:4.3,wall:'#E4E0D4',rail:'#2F6A4A',top:'arches',points:14,peakCol:'#F1EEE6',roofCol:'#D8D4C8',dressing:true}],
lights:[{kind:'mast',a:[34,-34,84,-84,146,-146],r:126,h:58,hw:9,hh:9}],
screen:{a: -110,r:107,y:20.4,w:17,h:8.6,foot:14},
signs:[{a:180,r:85.6,y:15.6,s:1,cell:0},{a:54,r:88,y:10.8,s:0.8,cell:1},{a: -54,r:88,y:10.8,s:0.8,cell:2}],
around:[

{kind:'flats',a:0,d:156,from: -150,to:150,w:25,gap:5,h:[24,44],cols:['#E2C8BC','#E9DFCB','#C9CCCC','#D8B8A8','#EDE6D8']},
{kind:'flats',a: -62,d:166,from: -80,to:100,w:25,gap:5,h:[22,40],cols:['#E9DFCB','#E2C8BC','#D2D4D2','#E6D2B8']},
{kind:'flats',a:62,d:166,from: -100,to:80,w:25,gap:5,h:[22,42],cols:['#D2D4D2','#E9DFCB','#D8B8A8','#E2C8BC']},
{kind:'flats',a:112,d:178,from: -90,to:110,w:26,gap:6,h:[20,38],cols:['#E9DFCB','#C9CCCC','#E2C8BC']},
{kind:'flats',a:180,d:300,from: -160,to:160,w:28,gap:7,h:[22,40],cols:['#E2C8BC','#E9DFCB','#C9CCCC']},
{kind:'hall',a:20,r:168,w:22,d:16,h:52,roof:'flat',col:'#A8A8A2',roofCol:'#3E78B4'},
{kind:'field',a:180,r:200,w:110,l:100,col:'#6C9A46',edge:'#8A6A4C'},
{kind:'field',a: -108,r:172,w:30,l:50,col:'#3FA0C8',edge:'#E4E0D4'},
{kind:'road',a:90,d:152,w:18,len:620},
{kind:'trees',a:[-70,70],r:[124,146],n:26,low:0.5,s:[1.2,1.9],cols:['#4A7A3C','#568646','#3E6C34']},
{kind:'trees',a:[136,262],r:[116,150],n:30,low:0.5,s:[1.2,1.9],cols:['#4A7A3C','#568646','#3E6C34']},
{kind:'city',n:40,a:[-180,180],r:[300,470],h:[20,64],cols:['#E2C8BC','#E9DFCB','#C9CCCC','#D8B8A8']}
],
style:{
seat:'#F2F2EC',seatDark:'#C9CAC4',fill:0.56,
grass:{light:'#72A548',dark:'#62943C',edge:'#567F34'},mow:'bands',mowWidth:6.5,mowContrast:1.05,exitA:180,
cushion:{cols:['#1530C8','#F4F4F0','#C8102E'],len:6},
nameCell:{bg:'#0B1A4A',fg:'#F4F4F0',ac:'#C8102E'},
signCells:[{text:'THE BUS IS NEARLY HERE',bg:'#F4F4F0',fg:'#0B1A4A',ac:'#C8102E'},{text:'NO HORNS DURING THE OVER',bg:'#1E6A44',fg:'#F4F4F0'}],
fans:{home:['#1E7A44','#C8102E'],away:['#1530C8','#F4F1EA'],homeShare:0.4,awayShare:0.1},
sponsors:['RICKSHAW BELLS AND PARTS','SECOND BRIDGE TEA STALL','MANGO PICKLE BY THE JAR','MOSQUITO NET WORLD'],
shirts:['#1E7A44','#C8102E','#F4F4F0','#1530C8','#E8B83A','#FFFFFF','#2E8B57','#E53935','#F4F1EA','#8E24AA','#FB8C00','#3F82D9']
}
});


G.define({
id:'threewheeler',name:'R. Premadasa Stadium',short:'Premadasa',country:'SRI',playsAs:'grand',capacity:35000,ambience:['big-crowd','horns'],
blurb:'Yellow seats, blue seats and one low dark roof over all of them. The glass block behind the bowler has the best view and the worst acoustics.',
ground:{apron:'#7E8A50',inner:'#9A968C',outer:'#7C8460',r:136},
deckShade:[15,25,0.74],
stands:[
{a:[-76,-17],tiers:[[80.8,1.6,95,8.2],[96,11.4,115,21.6]],seats:['#F3B81C','#1F4FA3','#F3B81C','#F3B81C','#1F4FA3'],sec:11.8,aisle:5.9,aisleCol:'#C9C9C2',front:'#2E8B57',band:{kind:'wall',wall:'#7F93A6'},back:'#7F93A6',backR:118,high:22.4,inner:'#5A5048',ends:'#8FA0AE'},
{a:[17,76],tiers:[[80.8,1.6,95,8.2],[96,11.4,115,21.6]],seats:['#1F4FA3','#F3B81C','#F3B81C','#1F4FA3','#F3B81C'],sec:11.8,aisle:5.9,aisleCol:'#C9C9C2',front:'#2E8B57',band:{kind:'wall',wall:'#7F93A6'},back:'#7F93A6',backR:118,high:22.4,inner:'#5A5048',ends:'#8FA0AE'},
{a:[82,152],tiers:[[80.8,1.6,95,8.2],[96,11.4,115,21.6]],seats:['#F3B81C','#1F4FA3'],sec:14,aisle:7,aisleCol:'#C9C9C2',front:'#2E8B57',band:{kind:'glass',wall:'#E6E6E0'},back:'#E6E6E0',backR:118,high:22.4,inner:'#5A5048',ends:'#E6E6E0'},
{a:[158,202],tiers:[[80.8,1.6,95,8.2],[96,11.4,115,21.6]],seats:['#1F4FA3','#F3B81C'],sec:11,aisle:7,aisleCol:'#C9C9C2',front:'#2E8B57',band:{kind:'glass',wall:'#7F93A6'},back:'#7F93A6',backR:118,high:22.4,inner:'#5A5048',ends:'#8FA0AE'},
{a:[-152,-82],tiers:[[80.8,1.6,95,8.2],[96,11.4,115,21.6]],seats:['#F3B81C','#F3B81C','#1F4FA3'],sec:14,aisle:7,aisleCol:'#C9C9C2',front:'#2E8B57',band:{kind:'wall',wall:'#7F93A6'},back:'#7F93A6',backR:118,high:22.4,inner:'#5A5048',ends:'#8FA0AE'}
],

roofs:[
{a:[-77,-16],kind:'flat',r0:88,r1:120,y0:29,y1:25,n:20,col:'#565B66',under:'#6B5647',edge:'#4A4F5A',steel:'#4A3A30',colR:116.6,colY:21.6},
{a:[16,77],kind:'flat',r0:88,r1:120,y0:29,y1:25,n:20,col:'#565B66',under:'#6B5647',edge:'#4A4F5A',steel:'#4A3A30',colR:116.6,colY:21.6},
{a:[81,153],kind:'flat',r0:88,r1:120,y0:29,y1:25,n:24,col:'#565B66',under:'#6B5647',edge:'#4A4F5A',steel:'#4A3A30',colR:116.6,colY:21.6},
{a:[157,203],kind:'flat',r0:88,r1:120,y0:29,y1:25,n:16,col:'#565B66',under:'#6B5647',edge:'#4A4F5A',steel:'#4A3A30',colR:116.6,colY:21.6},
{a:[-153,-81],kind:'flat',r0:88,r1:120,y0:29,y1:25,n:24,col:'#565B66',under:'#6B5647',edge:'#4A4F5A',steel:'#4A3A30',colR:116.6,colY:21.6},

{a:[-12.6,12.6],kind:'flat',r0:84,r1:106,y0:29.6,y1:25.4,n:8,col:'#C9CCCC',under:'#8E8A80',edge:'#F2D21B',steel:'#7F93A6'}
],
blocks:[{a:0,r:91,w:33,d:12,y0:1,floors:5,fh:4.7,wall:'#8FA0AE',rail:'#F2D21B',top:'flat',roofCol:'#C9CCCC'}],
lights:[{kind:'mast',a:[47,-47,79,-79,155,-155],r:126,h:74,hw:13,hh:8}],
screen:{a: -79,r:116,y:18,w:15,h:8,foot:8},
signs:[{a:180,r:95.4,y:9.8,s:1,cell:0},{a:46,r:95.4,y:9.8,s:0.8,cell:1},{a: -46,r:95.4,y:9.8,s:0.8,cell:2}],
around:[

{kind:'houses',a:[-180,180],r:[146,250],step:18,h:[5,11],cols:['#8C8278','#A65A3C','#9A8E80','#B4A898','#7E8A8E','#C9BFA8']},
{kind:'flats',a: -24,d:214,from: -52,to:20,w:34,gap:1,h:[43,45],cols:['#EEEDE6','#E6E5DE']},
{kind:'city',n:24,a:[-74,12],r:[430,620],h:[60,150],cols:['#8FA3B2','#A9B8C2','#7C90A0','#C2CCD2']},
{kind:'city',n:12,a:[20,170],r:[330,480],h:[18,40],cols:['#C9C2B4','#B4A898','#D8D2C6']},
{kind:'water',a: -90,d:900,far:1500,len:1400,cols:['#5F93A6','#4C8298','#42768C']},
{kind:'trees',tree:'palm',a:[-180,180],r:[124,142],n:22,low:0.5,s:[1.5,2.2]},
{kind:'trees',a:[-180,180],r:[136,220],n:30,low:0.5,s:[1.4,2.2],cols:['#3E6E38','#4A7C42','#356030']},
{kind:'road',a:180,d:140,w:12,len:560}
],
style:{
seat:'#F4F4F0',seatDark:'#CACAC4',fill:0.52,
grass:{light:'#68AC48',dark:'#579A3A',edge:'#4C8832'},mow:'bands',mowWidth:6,mowContrast:1.1,exitA:168,
cushion:{cols:['#1F4FA3','#F3B81C'],len:6},
nameCell:{bg:'#14264A',fg:'#F3B81C',ac:'#F4F4F0'},
signCells:[{text:'METER OR NO METER',bg:'#F3B81C',fg:'#14264A',ac:'#C8102E'},{text:'SHORT EATS AT THE GATE',bg:'#1F4FA3',fg:'#F4F4F0'}],
fans:{home:['#1F4FA3','#F3B81C'],away:['#C8102E','#F4F1EA'],homeShare:0.45,awayShare:0.08},
sponsors:['THREE WHEELS GOOD GARAGE','CRAB CURRY CORNER','PLAIN TEA, NO MILK','COCONUT OIL BY THE BOTTLE'],
shirts:['#1F4FA3','#F3B81C','#F4F4F0','#14264A','#E8B83A','#FFFFFF','#3F82D9','#C8102E','#FDD835','#1F4FA3','#43A047','#F4F1EA']
}
});

G.define({
id:'gardenhill',name:'Kabul Cricket Stadium',short:'Kabul Stadium',country:'AFG',playsAs:'grand',capacity:10500,ambience:['big-crowd','birds'],
blurb:'Blue seats, blue roofs, blue walls, and a brown hill covered in houses with the best free view in town. The tower next door opens soon.',
ground:{apron:'#8E9A5C',inner:'#B4A888',outer:'#C4B89C',r:134},
stands:[
{a:[-31,-8.4],tiers:[[81,1.4,97,8.6]],seats:['#FFFFFF','#EAF0FA'],sec:7,aisle:7,aisleCol:'#C4CCD8',front:'#1F57C4',back:'#1F57C4',high:9,ends:'#2B5FD0',roof:{kind:'flat',r0:80.6,r1:100,y0:13.6,y1:15,col:'#2B5FD0',under:'#3A4660',edge:'#1F57C4',steel:'#2B5FD0',colR:98,colY:8}},
{a:[-59,-35],tiers:[[81,1.4,97,8.6]],seats:['#FFFFFF','#EAF0FA'],sec:7,aisle:7,aisleCol:'#C4CCD8',front:'#1F57C4',back:'#1F57C4',high:9,ends:'#2B5FD0',roof:{kind:'flat',r0:80.6,r1:100,y0:13.6,y1:15,col:'#2B5FD0',under:'#3A4660',edge:'#1F57C4',steel:'#2B5FD0',colR:98,colY:8}},
{a:[-95,-71],tiers:[[81,1.4,97,8.6]],seats:['#FFFFFF','#EAF0FA'],sec:7,aisle:7,aisleCol:'#C4CCD8',front:'#1F57C4',back:'#1F57C4',high:9,ends:'#2B5FD0',roof:{kind:'flat',r0:80.6,r1:100,y0:13.6,y1:15,col:'#2B5FD0',under:'#3A4660',edge:'#1F57C4',steel:'#2B5FD0',colR:98,colY:8}},
{a:[-120,-98],tiers:[[81,1.4,97,8.6]],seats:['#FFFFFF','#EAF0FA'],sec:7,aisle:7,aisleCol:'#C4CCD8',front:'#1F57C4',back:'#1F57C4',high:9,ends:'#2B5FD0',roof:{kind:'flat',r0:80.6,r1:100,y0:13.6,y1:15,col:'#2B5FD0',under:'#3A4660',edge:'#1F57C4',steel:'#2B5FD0',colR:98,colY:8}},
{a:[9,50],tiers:[[81,1,88,3.8]],seats:['#FFFFFF','#EAF0FA'],sec:8,aisle:8,aisleCol:'#C4CCD8',front:'#1F57C4',back:'#2B5FD0',high:4.2,ends:'#2B5FD0'}
],
lights:[{kind:'lattice',a:[-30,64,132,-134],r:112,h:46,hw:7,hh:8}],
screen:{a:60,r:98,y:5.6,w:14,h:8,foot:0},
signs:[{a: -45,r:80.2,y:12.2,s:0.8,cell:1},{a: -83,r:80.2,y:12.2,s:0.8,cell:2},{a:168,r:88.6,y:2,s:0.9,cell:0}],
around:[
{kind:'hall',a: -64.5,r:90,w:17,d:10,h:11.6,roof:'flat',col:'#F1F2F0',roofCol:'#E4E6E6'},
{kind:'pressbox',a: -64.5,r:87,w:15,floors:3,col:'#F4F4F2',roofCol:'#2B5FD0'},
{kind:'containers',a:0,r:80,n:3,up:2,col:'#16202E'},

{kind:'steps',a:[52,238],r:89,n:1,rise:3,run:0.5,col:'#1F57C4'},
{kind:'hall',a: -136,r:128,w:56,d:24,h:9,roof:'barrel',col:'#B4B0A4',roofCol:'#A9AEB0'},{kind:'hall',a: -160,r:134,w:50,d:24,h:9,roof:'gable',col:'#BDB6A6',roofCol:'#9AA0A2'},
{kind:'hall',a:82,r:116,w:44,d:12,h:8,roof:'flat',col:'#E4DCC8',roofCol:'#C9BFA8'},
{kind:'frame',a:150,r:128,w:26,d:16,floors:6},{kind:'frame',a:124,r:128,w:60,d:16,floors:2,net:'#3F7A5A'},
{kind:'trees',tree:'pine',a:[64,108],r:[98,104],n:20,low:0.6,s:[0.8,1.2],cols:['#3E5E38','#486A40']},
{kind:'trees',a:[-130,60],r:[112,150],n:34,low:0.5,s:[1.3,2],cols:['#4E6E3C','#5A7A44','#42603A']},
{kind:'houses',a:[-125,118],r:[152,250],step:13,h:[4,10],cols:['#D3C4A8','#C4B292','#DCCBAA','#CFC0A4','#B9AC94']},

{kind:'househill',a:30,d:190,w:250,l:170,h:78,n:22,rows:7},
{kind:'househill',a: -22,d:300,w:220,l:150,h:46,n:14,rows:4},
{kind:'ridge',a:[-110,100],r0:560,rPeak:800,r1:980,h:190,n:34,teeth:0.6,cols:['#A8957A','#A79C90'],rock:'#8E8478'},
{kind:'hills',r0:700,rPeak:900,r1:1080,h:70,cols:['#B4A58C','#AFA596']},
{kind:'field',a:180,r:300,w:260,l:150,col:'#CFC4B4',edge:'#C4B89C'}
],
style:{
seat:'#2460CE',seatDark:'#1A469C',fill:0.86,crowdMax:1300,
grass:{light:'#7BAE46',dark:'#6A9C38',edge:'#6E9440'},mow:'bands',mowWidth:8,mowContrast:0.6,exitA: -64,
cushion:{cols:['#1F57C4','#F4F4F0'],len:6},
nameCell:{bg:'#1F57C4',fg:'#FFFFFF',ac:'#C8342A'},
signCells:[{text:'THE HILL IS FREE',bg:'#FFFFFF',fg:'#1F57C4',ac:'#C8342A'},{text:'TEA BEFORE THE TOSS',bg:'#1F57C4',fg:'#FFFFFF'}],
fans:{home:['#1F57C4','#C8342A'],away:['#F4F4F0','#2E8B57'],homeShare:0.5,awayShare:0.12},
sponsors:['POMEGRANATE JUICE CO.','KITE STRING BY THE MILE','HILLTOP RADIO REPAIRS','GREEN TEA, BIG POT'],
shirts:['#1F57C4','#C8342A','#2E8B57','#F4F4F0','#FFFFFF','#D8D2C6','#222222','#F4F1EA','#8E7A5A','#6FA8DC','#B9AC94','#3F82D9']
}
});


G.define({
id:'valleyround',name:'Bugti Stadium',short:'Bugti Stadium',country:'PAK',playsAs:'westville',capacity:12000,ambience:['big-crowd','birds'],
blurb:'Bare steps, bare mountains and one water tower. Bring a cushion to sit on and a hat for the rest.',
ground:{apron:'#A08C62',inner:'#C0AC88',outer:'#B4A07E',r:128},
stands:[],
blocks:[{a:0,r:84,w:27,d:9,y0:1.2,floors:2,fh:4.6,wall:'#E6E1D5',rail:'#F4F1E8',top:'flat',roofCol:'#F1EDE2',dressing:true}],
lights:[],
screen:{a: -54,r:99,y:7,w:14,h:8,foot:0},
signs:[{a:180,r:80.2,y:3.4,s:0.9,cell:0},{a:62,r:80.2,y:3.2,s:0.7,cell:1},{a: -90,r:80.2,y:3.2,s:0.7,cell:2}],
banks:[],
around:[

{kind:'hall',a:12.4,r:86,w:6,d:8,h:5.6,roof:'flat',col:'#DDD6C6',roofCol:'#CFC6B2'},{kind:'hall',a: -12.4,r:86,w:6,d:8,h:5.6,roof:'flat',col:'#DDD6C6',roofCol:'#CFC6B2'},
{kind:'steps',a:[17,43],r:81.5,n:9,rise:0.82,run:1.5,col:'#C9B79C',fill:0.42},{kind:'steps',a:[45,72],r:81.5,n:9,rise:0.82,run:1.5,col:'#CDBBA0',fill:0.42},
{kind:'steps',a:[74,101],r:81.5,n:9,rise:0.82,run:1.5,col:'#C9B79C',fill:0.42},{kind:'steps',a:[103,130],r:81.5,n:9,rise:0.82,run:1.5,col:'#CDBBA0',fill:0.42},
{kind:'steps',a:[132,160],r:81.5,n:9,rise:0.82,run:1.5,col:'#C9B79C',fill:0.42},{kind:'steps',a:[-160,-132],r:81.5,n:9,rise:0.82,run:1.5,col:'#CDBBA0',fill:0.42},
{kind:'steps',a:[-130,-103],r:81.5,n:9,rise:0.82,run:1.5,col:'#C9B79C',fill:0.42},{kind:'steps',a:[-101,-74],r:81.5,n:9,rise:0.82,run:1.5,col:'#CDBBA0',fill:0.42},
{kind:'steps',a:[-72,-45],r:81.5,n:9,rise:0.82,run:1.5,col:'#C9B79C',fill:0.42},{kind:'steps',a:[-43,-17],r:81.5,n:9,rise:0.82,run:1.5,col:'#CDBBA0',fill:0.42},
{kind:'watertower',a:17.5,r:122,h:17,R:7,th:7.5,col:'#B4A998',bands:['#1F6B45','#F4F4F0','#1F6B45']},
{kind:'ridge',a:[-120,118],r0:480,rPeak:640,r1:860,h:138,n:44,teeth:0.72,cols:['#7E5E40','#6C5444'],rock:'#58483E'},
{kind:'hills',r0:620,rPeak:820,r1:1000,h:56,cols:['#8A6E50','#7C6652']},
{kind:'field',a: -42,r:178,w:56,l:92,col:'#2F8C86',edge:'#2C5FA0'},
{kind:'houses',a:[-100,200],r:[140,290],step:18,h:[4,9],cols:['#D8C8A8','#C9B898','#E4DCC8','#BDAA8A','#E6E1D5']},
{kind:'trees',tree:'pine',a:[-170,170],r:[112,150],n:26,low:0.6,s:[0.8,1.4],cols:['#4E6240','#5A6E48']},
{kind:'road',a:180,d:134,w:10,len:480}
],
style:{
seat:'#C9B79C',seatDark:'#AC9A80',fill:0.6,crowdMax:1350,
grass:{light:'#94A24E',dark:'#869644',edge:'#A0904E'},mow:'bands',mowWidth:8,mowContrast:0.5,exitA:0,
cushion:{cols:['#2E7D32','#F4F4F0'],len:6},
nameCell:{bg:'#2E7D32',fg:'#F4F4F0',ac:'#D63384'},
signCells:[{text:'CUSHIONS AT THE GATE',bg:'#F4F4F0',fg:'#2E7D32',ac:'#D63384'},{text:'WATER TAPS BY THE TOWER',bg:'#1F6B45',fg:'#F4F4F0'}],
fans:{home:['#D63384','#2E7D32'],away:['#F4F4F0','#2C5FA0'],homeShare:0.4,awayShare:0.12},
sponsors:['DRY FRUIT BY THE SACK','MOUNTAIN VIEW TYRES','THICK BLANKETS LTD','GREEN TEA AND BREAD'],
shirts:['#F4F4F0','#D63384','#2E7D32','#D8D2C6','#FFFFFF','#8E7A5A','#3F6FA8','#F4F1EA','#B9AC94','#222222','#C9B898','#6FA8DC']
}
});


G.define({
id:'seaview',name:'National Bank Stadium',short:'Karachi',country:'PAK',playsAs:'docks',capacity:34000,ambience:['big-crowd','horns'],
blurb:'White cloth roofs like a row of pillows, and under them a seat in every colour the shop had. The sea is a long bus ride away.',
ground:{apron:'#9A8465',inner:'#B4A084',outer:'#A48E6E',r:138},
deckShade:[8,15,0.82],
stands:[
{a:[10,28],tiers:[[80.8,1.6,106,13.4]],seats:['#4A3A8C','#2E5FB0'],sec:9,aisle:9,aisleCol:'#CFC4B0',front:'#E4DCCB',back:'#D8CDB8',backR:110,high:14.4,inner:'#8A7C6C',ends:'#D8CDB8'},
{a:[36,84],tiers:[[80.8,1.6,106,13.4]],seats:['#E8A02C','#5FA8D0','#2E9C84','#C23A34','#E8A02C','#2E5FB0'],sec:8,aisle:8,aisleCol:'#CFC4B0',front:'#E4DCCB',back:'#D8CDB8',backR:110,high:14.4,inner:'#8A7C6C',ends:'#D8CDB8'},
{a:[88,158],tiers:[[80.8,1.6,106,13.4]],seats:['#5FA8D0','#4A3A8C','#2E9C84','#E8A02C','#C23A34','#2E5FB0','#5FA8D0'],sec:10,aisle:10,aisleCol:'#CFC4B0',front:'#E4DCCB',back:'#D8CDB8',backR:110,high:14.4,inner:'#8A7C6C',ends:'#D8CDB8'},
{a:[-84,-10],tiers:[[80.8,1.6,106,13.4]],seats:['#5FA8D0','#2E9C84','#C23A34','#E8A02C','#E8A02C','#5FA8D0','#2E5FB0','#4A3A8C','#4A3A8C'],sec:8.222,aisle:8.222,aisleCol:'#CFC4B0',front:'#E4DCCB',back:'#D8CDB8',backR:110,high:14.4,inner:'#8A7C6C',ends:'#D8CDB8'},
{a:[-158,-88],tiers:[[80.8,1.6,106,13.4]],seats:['#2E5FB0','#E8A02C','#C23A34','#2E9C84','#5FA8D0','#4A3A8C','#2E5FB0'],sec:10,aisle:10,aisleCol:'#CFC4B0',front:'#E4DCCB',back:'#D8CDB8',backR:110,high:14.4,inner:'#8A7C6C',ends:'#D8CDB8'}
],
roofs:[
{a:[12,84],kind:'pillows',r0:86,r1:111,y0:21.4,y1:19.6,n:11,rows:2,puff:3.1,colR:107,foot:13.6},
{a:[88,158],kind:'pillows',r0:86,r1:111,y0:21.4,y1:19.6,n:10,rows:2,puff:3.1,colR:107,foot:13.6},
{a:[-84,-12],kind:'pillows',r0:86,r1:111,y0:21.4,y1:19.6,n:11,rows:2,puff:3.1,colR:107,foot:13.6},
{a:[-158,-88],kind:'pillows',r0:86,r1:111,y0:21.4,y1:19.6,n:10,rows:2,puff:3.1,colR:107,foot:13.6}
],
blocks:[{a:180,r:86,w:56,d:14,y0:1,floors:4,fh:4.5,wall:'#F1EEE6',rail:'#1E6A44',top:'flat',roofCol:'#E4E0D4',poles:9,dressing:true}],
lights:[{kind:'mast',a:[24,-24,107,-107,157,-157],r:124,h:64,hw:17,hh:7}],
screen:{a:32,r:96,y:9.4,w:12.6,h:6.8,foot:0},
signs:[{a:180,r:83.8,y:19.8,s:1.1,cell:0},{a:75,r:84.2,y:17.6,s:0.7,cell:1},{a: -75,r:84.2,y:17.6,s:0.7,cell:2}],
around:[
{kind:'containers',a:0,r:88,n:3,up:4,col:'#15171A'},
{kind:'city',n:22,a:[-50,60],r:[320,480],h:[18,54],cols:['#D8CDB8','#C9BDA6','#E4DCCB','#B9B0A0']},
{kind:'city',n:14,a:[70,290],r:[330,480],h:[14,34],cols:['#D8CDB8','#C9BDA6','#E4DCCB']},
{kind:'houses',a:[-130,-50],r:[190,320],step:22,h:[6,12],cols:['#E4DCCB','#D2C4A8','#C9BDA6']},
{kind:'road',a:130,d:158,w:24,len:760},
{kind:'field',a: -20,r:190,w:70,l:60,col:'#8FA85A',edge:'#A48E6E'},
{kind:'trees',a:[-180,180],r:[130,190],n:30,low:0.5,s:[1.1,1.8],cols:['#5E7A44','#6A864C','#54703C']},
{kind:'trees',tree:'palm',a:[130,230],r:[128,150],n:12,low:0.5,s:[1.3,1.8]}
],
style:{
seat:'#F2F2EC',seatDark:'#C9CAC4',fill:0.55,
grass:{light:'#84B04A',dark:'#74A03E',edge:'#6C8E3C'},mow:'bands',mowWidth:7,mowContrast:0.95,exitA:180,
cushion:{cols:['#1E3A8A','#F4F4F0'],len:6},
nameCell:{bg:'#14264A',fg:'#F4F4F0',ac:'#E8B83A'},
signCells:[{text:'SEA VIEW FROM THE ROOF ONLY',bg:'#F4F4F0',fg:'#14264A',ac:'#E8B83A'},{text:'TRAFFIC JAM IN BOTH CAR PARKS',bg:'#1E6A44',fg:'#F4F4F0'}],
fans:{home:['#1E3A8A','#E8B83A'],away:['#1E6A44','#F4F1EA'],homeShare:0.4,awayShare:0.14},
sponsors:['RICE IN A BIG POT','SECOND HAND BUS PARTS','SEA BREEZE FANS','MILKY TEA, TWO CUPS'],
shirts:['#1E3A8A','#E8B83A','#1E6A44','#F4F4F0','#FFFFFF','#3F82D9','#C8102E','#F4F1EA','#14264A','#D8D2C6','#43A047','#222222']
}
});


G.define({
id:'teagarden',name:'Sylhet International Stadium',short:'Sylhet',country:'BAN',playsAs:'westville',lit:true,capacity:18500,ambience:['big-crowd','birds'],
blurb:'Red gables in a row, tea hills behind them and a grass bank to lie on. The umbrellas at the rope are for the sun. The ones in the bags are for later.',
ground:{apron:'#6E8A50',inner:'#8E9A6E',outer:'#5E7E48',r:130},
deckShade:[6,12,0.82],
stands:[

{a:[22,140],tiers:[[80.8,1.6,102,11.6]],seats:['#3F8A5C','#D5D3CC','#4C9668','#D5D3CC'],sec:9.8,aisle:9.8,aisleCol:'#C9C6BC',front:'#E9E3D0',back:'#D8D2C0',high:12.6,inner:'#8A8A7C',ends:'#E9E3D0',
roof:{kind:'flat',r0:88,r1:108,y0:19.6,y1:18,n:36,col:'#E9E3D0',under:'#C9C0A8',edge:'#F4F0E2',steel:'#E9E3D0',colR:101,colY:11}},
{a:[152,208],tiers:[[80.8,1.6,93,7.4]],seats:['#D5D3CC','#3F8A5C'],sec:9.3,aisle:9.3,aisleCol:'#C9C6BC',front:'#E9E3D0',back:'#D8D2C0',high:8.2,ends:'#E9E3D0'}
],
banks:[{a:[-138,-24],prof:[[81,1],[100,7.4],[108,7.8],[118,0]],cols:['#7CA84A','#6E9C42'],fill:0.5}],
lights:[{kind:'lattice',a:[44,-40,132,-134],r:124,h:52,hw:9,hh:8}],
screen:{a: -52,r:112,y:11,w:15,h:8,foot:6},
signs:[{a:180,r:80.2,y:5,s:0.9,cell:0},{a:82,r:87.2,y:17.4,s:0.8,cell:1},{a: -80,r:98,y:9.6,s:0.8,cell:2}],
around:[

{kind:'gables',a:13.8,r:86,w:19,d:11,floors:2,fh:4.4,n:3,col:'#F1ECE0',roofCol:'#B5323F',trim:'#FFFFFF'},
{kind:'gables',a: -13.8,r:86,w:19,d:11,floors:2,fh:4.4,n:3,col:'#F1ECE0',roofCol:'#B5323F',trim:'#FFFFFF'},
{kind:'gables',a:0,r:108,w:46,d:12,floors:3,fh:4.4,n:6,col:'#F1ECE0',roofCol:'#B5323F',trim:'#FFFFFF'},
{kind:'containers',a:0,r:80,n:3,up:3,col:'#15171A'},

{kind:'trees',a:[-70,74],r:[126,176],n:92,low:0.5,s:[2,3.2],cols:['#3F5F35','#4A6C3E','#36542E']},
{kind:'trees',tree:'tall',a:[-60,60],r:[124,160],n:26,low:0.5,s:[2,2.8],cols:['#446A3A','#3A5C32']},
{kind:'ridge',a:[-84,80],r0:210,rPeak:300,r1:400,h:42,n:30,teeth:0.3,cols:['#4E7A40','#5C8A4A'],round:[[0.16,0.12,0.8],[0.4,0.13,1],[0.64,0.12,0.86],[0.86,0.1,0.7]]},
{kind:'trees',a:[80,280],r:[124,210],n:34,low:0.5,s:[1.5,2.4],cols:['#4A7040','#567C48']},
{kind:'field',a:180,r:190,w:120,l:100,col:'#6C9E46',edge:'#5E7E48'},
{kind:'tents',a:[-128,-34],r:79.6,n:13,w:3.2,y:0.4,cols:['#E24A2B','#F2C42E','#3F82D9','#F4F4F0']},
{kind:'road',a:180,d:140,w:9,len:420}
],
style:{
seat:'#F2F2EC',seatDark:'#C9CAC4',fill:0.52,crowdMax:1500,
grass:{light:'#7CAE4C',dark:'#6A9C3E',edge:'#5E8E38'},mow:'bands',mowWidth:6,mowContrast:1.1,exitA:13,
cushion:{cols:['#14264A','#8EE000'],len:6},
nameCell:{bg:'#14264A',fg:'#8EE000',ac:'#F4F4F0'},
signCells:[{text:'TEA AT ELEVEN, TEA AT FOUR',bg:'#F4F4F0',fg:'#14264A',ac:'#B5323F'},{text:'CAREFUL, THE GRASS IS WET',bg:'#3F8A5C',fg:'#F4F4F0'}],
fans:{home:['#1E7A44','#C8102E'],away:['#8EE000','#14264A'],homeShare:0.4,awayShare:0.14},
sponsors:['LEAF AND KETTLE TEA','GUMBOOTS BY THE PAIR','ORANGE ORCHARD JUICE','DRY SOCKS DIRECT'],
shirts:['#1E7A44','#C8102E','#F4F4F0','#8EE000','#14264A','#FFFFFF','#2E8B57','#E53935','#F4F1EA','#E8B83A','#3F82D9','#8E24AA']
}
});


G.define({
id:'orchard',name:'Multan Cricket Stadium',short:'Multan',country:'PAK',playsAs:'grand',capacity:30000,ambience:['big-crowd','horns'],
blurb:'A round brick fort with two white domes over the gate. There is no need to storm it. Tickets are sold at the front.',
ground:{apron:'#A08A5C',inner:'#B4A284',outer:'#A89A82',r:138},
deckShade:[10,18,0.8],
stands:[
{a:[18,62],tiers:[[80.8,1.6,105,13.6]],seats:['#3F8A5C','#E4DCC8','#C98F4A'],sec:8.8,aisle:8.8,aisleCol:'#CFC4B0',front:'#E4DCCB',back:'#B5897A',backR:110,high:15,inner:'#8E6A5C',ends:'#B5897A',roof:{kind:'wave',r0:88,r1:112,y0:23,y1:20,n:22,amp:0.9,col:'#6F8583',under:'#4E5E5C',foot:14}},
{a:[98,150],tiers:[[80.8,1.6,105,13.6]],seats:['#E4DCC8','#3F8A5C','#C98F4A'],sec:8.7,aisle:8.7,aisleCol:'#CFC4B0',front:'#E4DCCB',back:'#B5897A',backR:110,high:15,inner:'#8E6A5C',ends:'#B5897A',roof:{kind:'wave',r0:88,r1:112,y0:23,y1:20,n:26,amp:0.9,col:'#6F8583',under:'#4E5E5C',foot:14}},
{a:[-62,-18],tiers:[[80.8,1.6,105,13.6]],seats:['#C98F4A','#3F8A5C','#E4DCC8'],sec:8.8,aisle:8.8,aisleCol:'#CFC4B0',front:'#E4DCCB',back:'#B5897A',backR:110,high:15,inner:'#8E6A5C',ends:'#B5897A',roof:{kind:'wave',r0:88,r1:112,y0:23,y1:20,n:22,amp:0.9,col:'#6F8583',under:'#4E5E5C',foot:14}},
{a:[-150,-98],tiers:[[80.8,1.6,105,13.6]],seats:['#3F8A5C','#E4DCC8','#C98F4A'],sec:8.7,aisle:8.7,aisleCol:'#CFC4B0',front:'#E4DCCB',back:'#B5897A',backR:110,high:15,inner:'#8E6A5C',ends:'#B5897A',roof:{kind:'wave',r0:88,r1:112,y0:23,y1:20,n:26,amp:0.9,col:'#6F8583',under:'#4E5E5C',foot:14}},

{a:[64,96],tiers:[[80.8,1.6,103,10.6]],seats:['#D8CDB8','#CFC4B0'],sec:8,aisle:8,aisleCol:'#BDB09A',front:'#E4DCCB',back:'#B5897A',backR:110,high:15,inner:'#B5897A',ends:'#B5897A'},
{a:[-96,-64],tiers:[[80.8,1.6,103,10.6]],seats:['#D8CDB8','#CFC4B0'],sec:8,aisle:8,aisleCol:'#BDB09A',front:'#E4DCCB',back:'#B5897A',backR:110,high:15,inner:'#B5897A',ends:'#B5897A'},
{a:[156,204],tiers:[[80.8,1.6,103,10.6]],seats:['#D8CDB8','#CFC4B0'],sec:8,aisle:8,aisleCol:'#BDB09A',front:'#E4DCCB',back:'#B5897A',backR:110,high:15,inner:'#B5897A',ends:'#B5897A'}
],
blocks:[{a:0,r:86,w:34,d:12,y0:1,floors:4,fh:4.4,wall:'#D8CDB8',rail:'#B5897A',top:'flat',roofCol:'#8E6A5C',dressing:true}],
lights:[{kind:'mast',a:[16,-16,80,-80,152,-152],r:126,h:78,hw:10,hh:10}],
screen:{a:154,r:96,y:14,w:14,h:7.4,foot:0},
signs:[{a:180,r:102.6,y:12.8,s:1,cell:0},{a:124,r:87.2,y:20.4,s:0.8,cell:1},{a: -124,r:87.2,y:20.4,s:0.8,cell:2}],
around:[

{kind:'fortgate',a:80,r:110,y:0,w:24,h:24,d:8,R:4,col:'#B5897A',dome:'#EFE9DF'},
{kind:'fortgate',a: -80,r:110,y:0,w:24,h:24,d:8,R:4,col:'#B5897A',dome:'#EFE9DF'},
{kind:'field',a:180,r:200,w:60,l:60,col:'#8FA850',edge:'#A89A82'},{kind:'field',a:158,r:220,w:54,l:60,col:'#A0964E',edge:'#A89A82'},{kind:'field',a: -158,r:220,w:54,l:60,col:'#7E9E4A',edge:'#A89A82'},
{kind:'trees',a:[100,260],r:[150,260],n:46,low:0.5,s:[1.2,1.7],cols:['#4E7A3A','#5C8844','#436C32']},
{kind:'trees',a:[-80,80],r:[132,200],n:24,low:0.5,s:[1.2,1.8],cols:['#5E7A44','#6A864C']},
{kind:'houses',a:[-120,120],r:[165,420],step:24,h:[4,8],cols:['#B5897A','#C4A084','#A87C6A','#D2B89A']},
{kind:'road',a:90,d:150,w:14,len:620}
],
style:{
seat:'#F2F2EC',seatDark:'#C9CAC4',fill:0.55,
grass:{light:'#7CAE48',dark:'#6C9E3C',edge:'#648E3A'},mow:'bands',mowWidth:6.5,mowContrast:1,exitA:0,
cushion:{cols:['#2E7D32','#F2A93B'],len:6},
nameCell:{bg:'#7A4A3C',fg:'#F4F1E6',ac:'#F2A93B'},
signCells:[{text:'MANGOES BY THE CRATE, GATE 2',bg:'#F2A93B',fg:'#4A2A1A',ac:'#2E7D32'},{text:'SUN CREAM IN AISLE 4',bg:'#2E7D32',fg:'#F4F4F0'}],
fans:{home:['#F2A93B','#2E7D32'],away:['#3F82D9','#F4F1EA'],homeShare:0.42,awayShare:0.1},
sponsors:['BLUE TILES AND POTS','COTTON BY THE BALE','COLD MANGO SHAKE','DUST SHEETS DIRECT'],
shirts:['#F2A93B','#2E7D32','#F4F4F0','#FFFFFF','#3F82D9','#D8D2C6','#C8102E','#F4F1EA','#14264A','#E8B83A','#43A047','#8E7A5A']
}
});


G.define({
id:'lakeround',name:'Pallekele Stadium',short:'Pallekele',country:'SRI',playsAs:'westville',lit:true,capacity:22000,ambience:['big-crowd','birds'],
blurb:'Hills on every side, grass to sit on and a scoreboard the size of a house. The house on top of it is for the clock.',
ground:{apron:'#7A9450',inner:'#8E9A6A',outer:'#5E7E48',r:130},
deckShade:[13,21,0.78],
stands:[{
a:[-44,44],tiers:[[80.8,1.6,92,6.8],[93,11.4,104,17.6]],seatsBy:[['#2F62B0','#E0B93A','#D77A34','#2F62B0'],['#2F62B0','#E0B93A','#2F62B0','#D77A34']],seats:['#2F62B0'],sec:8.8,aisle:8.8,aisleCol:'#C9C9C2',front:'#F1EFE8',band:{kind:'glass',wall:'#E9E6DC'},back:'#E4E0D4',high:18.6,inner:'#6E7470',ends:'#E9E6DC',floors:3,
roof:{kind:'flat',r0:88,r1:110,y0:25.4,y1:23.4,n:28,col:'#2A2C2E',under:'#3E4244',edge:'#1E1F22',steel:'#F1EFE8',colR:103,colY:18}
}],
blocks:[{a:180,r:86,w:34,d:10,y0:1,floors:3,fh:4.2,wall:'#F1EFE8',rail:'#2F62B0',top:'flat',roofCol:'#A8482E',dressing:true}],
banks:[{a:[50,160],prof:[[81,0.8],[103,8.4],[112,8.8],[124,0]],cols:['#86AE43','#78A03C'],fill:0.42},{a:[-160,-50],prof:[[81,0.8],[103,8.4],[112,8.8],[124,0]],cols:['#86AE43','#78A03C'],fill:0.42}],
lights:[{kind:'mast',a:[48,-48,136,-136],r:122,h:60,hw:10,hh:10}],
screen:{a: -62,r:110,y:11,w:15,h:8,foot:7},
signs:[{a:180,r:83.8,y:14.8,s:1,cell:0},{a:90,r:106,y:10.4,s:0.8,cell:1},{a: -96,r:106,y:10.4,s:0.8,cell:2}],
around:[
{kind:'clockboard',a:60,r:109,y:8.4,w:27,h:14,frame:'#C9405A',board:'#1E1F22'},

{kind:'ridge',a:[-180,180],r0:300,rPeak:430,r1:560,h:74,n:46,teeth:0.4,cols:['#466A4C','#55745E']},
{kind:'ridge',a:[-150,150],r0:560,rPeak:720,r1:860,h:170,n:40,teeth:0.5,cols:['#5E7E72','#6A877E']},
{kind:'ridge',a:[-100,110],r0:860,rPeak:1040,r1:1240,h:300,n:34,teeth:0.55,cols:['#7A929A','#8096A8']},
{kind:'trees',a:[48,312],r:[112,190],n:70,low:0.55,s:[1.7,2.8],cols:['#3E6A3A','#4A7844','#356030']},
{kind:'trees',tree:'palm',a:[40,320],r:[114,150],n:24,low:0.5,s:[1.6,2.3]},
{kind:'trees',a:[-48,48],r:[124,210],n:34,low:0.5,s:[1.7,2.6],cols:['#3E6A3A','#4A7844']},
{kind:'field',a:8,r:190,w:26,l:46,col:'#3FA0C8',edge:'#D8D2C0'},
{kind:'houses',a:[100,250],r:[210,320],step:34,h:[5,8],cols:['#E4DCCB','#D2C4A8','#C9BDA6']}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.5,crowdMax:1500,
grass:{light:'#86B44C',dark:'#76A440',edge:'#6A963C'},mow:'bands',mowWidth:6,mowContrast:1.05,exitA:180,
cushion:{cols:['#D0479A','#F4F4F0'],len:6},
nameCell:{bg:'#2F62B0',fg:'#F4F4F0',ac:'#E0B93A'},
signCells:[{text:'PICNIC MATS ON THE BANK ONLY',bg:'#F4F4F0',fg:'#2F62B0',ac:'#D0479A'},{text:'CLOCK WOUND BY HAND DAILY',bg:'#C9405A',fg:'#F4F4F0'}],
fans:{home:['#D0479A','#E0B93A'],away:['#2F62B0','#F4F1EA'],homeShare:0.36,awayShare:0.12},
sponsors:['HILL STATION TEA','HANDMADE DRUMS','SWEET PINK SUGAR CO.','ROAD MAPS AND MOTION TABLETS'],
shirts:['#D0479A','#E0B93A','#2F62B0','#F4F4F0','#FFFFFF','#14264A','#3F82D9','#C8102E','#F4F1EA','#43A047','#FB8C00','#E8B83A']
}
});


G.define({
id:'marketground',name:'Rangiri Dambulla Stadium',short:'Dambulla',country:'SRI',playsAs:'grand',capacity:16800,ambience:['big-crowd','birds'],
blurb:'One enormous white stand under a roof like a bow, and forest all the way round the rest. The monkeys get in without a ticket.',
ground:{apron:'#A9683F',inner:'#A9683F',outer:'#6A7E48',r:136},
deckShade:[17,27,0.8],
stands:[
{a:[-38,38],tiers:[[80.8,1.6,89,5.6],[90,9.4,96.5,13],[97.5,16.8,104,20.8],[105,24.4,111,28]],seatsBy:[['#D77A34','#E6B92E'],['#2F62B0','#3F72C0'],['#2F62B0','#3F72C0'],['#D77A34','#E6B92E']],seats:['#2F62B0'],sec:9.5,aisle:9.5,aisleCol:'#E6E6E2',front:'#F2F2EF',band:{kind:'wall',wall:'#EDEDE9'},back:'#E6E6E2',high:28.8,inner:'#7A7E80',ends:'#F2F2EF',floors:5,floorCol:'#8E9294'},

{a:[48,104],tiers:[[80.8,1.4,90,5]],seats:['#D77A34','#B9A98A','#E6B92E','#B9A98A'],sec:7,aisle:7,aisleCol:'#C9BDA2',front:'#D8CDB4',back:'#B9A98A',high:5.4,ends:'#B9A98A'},
{a:[110,162],tiers:[[80.8,1.4,90,5]],seats:['#B9A98A','#2F62B0','#B9A98A','#D77A34'],sec:6.5,aisle:6.5,aisleCol:'#C9BDA2',front:'#D8CDB4',back:'#B9A98A',high:5.4,ends:'#B9A98A'},
{a:[-104,-48],tiers:[[80.8,1.4,90,5]],seats:['#E6B92E','#B9A98A','#D77A34','#B9A98A'],sec:7,aisle:7,aisleCol:'#C9BDA2',front:'#D8CDB4',back:'#B9A98A',high:5.4,ends:'#B9A98A'},
{a:[-162,-110],tiers:[[80.8,1.4,90,5]],seats:['#B9A98A','#E6B92E','#B9A98A','#2F62B0'],sec:6.5,aisle:6.5,aisleCol:'#C9BDA2',front:'#D8CDB4',back:'#B9A98A',high:5.4,ends:'#B9A98A'}
],
roofs:[{a:[-41,41],kind:'bowed',r0:83,r1:115,y0:32.6,yb:30.8,rise:9,col:'#F2F2EF',under:'#D8DAD8',edge:'#FFFFFF',colR:108.6,foot:28,steel:'#F4F4F1'}],
blocks:[{a:180,r:85,w:26,d:9,y0:1,floors:2,fh:4.2,wall:'#F2F2EF',rail:'#D77A34',top:'flat',roofCol:'#A8482E',dressing:true}],
lights:[{kind:'mast',a:[45,-45,107,-107,165,-165],r:120,h:62,hw:9,hh:10}],
screen:{a:106.5,r:96,y:8,w:15,h:8,foot:0},
signs:[{a:180,r:82.8,y:10.8,s:0.9,cell:0},{a:76,r:91,y:7.2,s:0.8,cell:1},{a: -76,r:91,y:7.2,s:0.8,cell:2}],
around:[
{kind:'trees',a:[-180,180],r:[112,180],n:150,low:0.5,s:[1.7,2.8],cols:['#2F4A30','#3A5A38','#284228']},
{kind:'trees',tree:'rain',a:[44,316],r:[106,126],n:18,low:0.6,s:[1.7,2.4],cols:['#3E6236','#4A7040']},
{kind:'water',a:138,d:420,far:760,len:500,cols:['#6E98A0','#5E8892','#547C86']},
{kind:'field',a: -84,r:150,w:24,l:44,col:'#3FA0C8',edge:'#E6E6E2'},
{kind:'hills',r0:620,rPeak:820,r1:1000,h:42,cols:['#5E7E62','#6E8C78']},
{kind:'road',a:0,d:150,w:10,len:480}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.52,
grass:{light:'#8CA84C',dark:'#7C9840',edge:'#A9683F'},mow:'bands',mowWidth:6.5,mowContrast:1,exitA:180,
cushion:{cols:['#D77A34','#F4F4F0','#2F62B0'],len:6},
nameCell:{bg:'#8A3F1E',fg:'#F4F4F0',ac:'#E6B92E'},
signCells:[{text:'ONIONS BY THE TONNE',bg:'#E6B92E',fg:'#4A2A1A',ac:'#8A3F1E'},{text:'KEEP SNACKS AWAY FROM MONKEYS',bg:'#2F4A30',fg:'#F4F4F0'}],
fans:{home:['#D77A34','#14264A'],away:['#2F62B0','#F4F1EA'],homeShare:0.4,awayShare:0.12},
sponsors:['FORTY LORRIES A NIGHT','PUMPKINS IN BULK','STRONG ROPE AND SACKS','COLD KING COCONUT'],
shirts:['#D77A34','#14264A','#2F62B0','#F4F4F0','#E6B92E','#FFFFFF','#3F82D9','#C8102E','#F4F1EA','#43A047','#D8D2C6','#FB8C00']
}
});


G.define({
id:'oldbazaar',name:'Arbab Niaz Stadium',short:'Arbab Niaz',country:'PAK',playsAs:'grand',capacity:35000,ambience:['big-crowd','horns'],
blurb:'A silver tube for a roof and seats laid out in big coloured squares. If your ticket says yellow in the blue, ask someone.',
ground:{apron:'#9A907C',inner:'#B9B7B0',outer:'#A89E8A',r:136},
deckShade:[14,24,0.8],
stands:[
{a:[-72,72],tiers:[[80.8,1.6,94,8.6],[95,12,109,22.4]],seatsBy:[['#E3CF3F','#2F58B0','#C8364A','#6CC24A'],['#2F58B0','#C8364A','#6CC24A','#E3CF3F']],seats:['#2F58B0'],sec:16,aisle:16,aisleCol:'#D8D4CA',front:'#DAD6CC',band:{kind:'wall',wall:'#B9B7B0'},back:'#B9B7B0',backR:113,high:23.4,inner:'#7C7A74',ends:'#B9B7B0'},
{a:[86,164],tiers:[[80.8,1.6,94,8.6],[95,12,109,22.4]],seatsBy:[['#6CC24A','#E3CF3F','#2F58B0','#C8364A'],['#E3CF3F','#2F58B0','#C8364A','#6CC24A']],seats:['#2F58B0'],sec:15.6,aisle:15.6,aisleCol:'#D8D4CA',front:'#DAD6CC',band:{kind:'wall',wall:'#B9B7B0'},back:'#B9B7B0',backR:113,high:23.4,inner:'#7C7A74',ends:'#B9B7B0'},
{a:[-164,-86],tiers:[[80.8,1.6,94,8.6],[95,12,109,22.4]],seatsBy:[['#C8364A','#6CC24A','#E3CF3F','#2F58B0'],['#6CC24A','#E3CF3F','#2F58B0','#C8364A']],seats:['#2F58B0'],sec:15.6,aisle:15.6,aisleCol:'#D8D4CA',front:'#DAD6CC',band:{kind:'wall',wall:'#B9B7B0'},back:'#B9B7B0',backR:113,high:23.4,inner:'#7C7A74',ends:'#B9B7B0'}
],
roofs:[
{a:[-74,74],kind:'tube',r0:91,r1:114,y:29.6,h:7.4,col:'#C9C6BE',under:'#8E8C86',colR:110,foot:22.4,steel:'#B9B7B0'},
{a:[84,166],kind:'tube',r0:91,r1:114,y:29.6,h:7.4,col:'#C9C6BE',under:'#8E8C86',colR:110,foot:22.4,steel:'#B9B7B0'},
{a:[-166,-84],kind:'tube',r0:91,r1:114,y:29.6,h:7.4,col:'#C9C6BE',under:'#8E8C86',colR:110,foot:22.4,steel:'#B9B7B0'}
],
blocks:[{a:180,r:87,w:46,d:14,y0:1,floors:6,fh:4.3,wall:'#F1EFE8',rail:'#2F58B0',top:'flat',roofCol:'#DAD6CC',dressing:true}],
lights:[{kind:'mast',a:[79,-79,166,-166],r:122,h:60,hw:11,hh:9}],
screen:{a:79,r:98,y:14,w:14,h:7.6,foot:0},
signs:[{a:180,r:84.8,y:23.4,s:1.1,cell:0},{a:48,r:94.4,y:10.3,s:0.8,cell:1},{a: -48,r:94.4,y:10.3,s:0.8,cell:2}],
around:[
{kind:'paint',shape:'square',a:[24,40,56,-24,-40,-56,98,116,132,148,-98,-116,-132,-148],r0:81,y0:1.8,r1:94,y1:8.8,size:7,cols:['#2F58B0','#E3CF3F','#E3CF3F','#E3CF3F','#2F58B0']},
{kind:'paint',shape:'square',a:[0,16,32,48,64,-16,-32,-48,-64,94,110,126,141,157,-94,-110,-126,-141,-157],r0:95,y0:12.2,r1:109,y1:22.6,size:8,cols:['#E3CF3F','#2F58B0','#E3CF3F','#2F58B0','#E3CF3F']},
{kind:'houses',a:[60,300],r:[150,360],step:17,h:[5,11],cols:['#C9B898','#D8C8A8','#BDAA8A','#E4DCC8','#B89A7A']},
{kind:'field',a:30,r:190,w:70,l:90,col:'#6E8E44',edge:'#A89E8A'},
{kind:'trees',tree:'tall',a:[60,300],r:[124,150],n:24,low:0.5,s:[1.1,1.6],cols:['#8A7A64','#7C6E5A']},
{kind:'road',a:90,d:132,w:12,len:460}
],
style:{
seat:'#F2F2EC',seatDark:'#C9CAC4',fill:0.34,
grass:{light:'#62A23C',dark:'#4F8E2E',edge:'#5C7E34'},mow:'bands',mowWidth:7,mowContrast:1,exitA:180,
cushion:{cols:['#E3CF3F','#2F58B0'],len:6},
nameCell:{bg:'#14264A',fg:'#F4F4F0',ac:'#E3CF3F'},
signCells:[{text:'GREEN TEA IS FREE AT LUNCH',bg:'#E3CF3F',fg:'#14264A',ac:'#C8364A'},{text:'YELLOW SQUARE, BLUE BLOCK, ROW 9',bg:'#2F58B0',fg:'#F4F4F0'}],
fans:{home:['#E3CF3F','#14264A'],away:['#C8364A','#F4F1EA'],homeShare:0.4,awayShare:0.1},
sponsors:['COPPER POTS AND TRAYS','LEATHER SANDALS','GRILLED MEAT BY THE KILO','DRIED APRICOTS'],
shirts:['#E3CF3F','#14264A','#F4F4F0','#D8D2C6','#FFFFFF','#B9AC94','#C8364A','#2F58B0','#8E7A5A','#F4F1EA','#6CC24A','#9AA0A6']
}
});


G.define({
id:'starring',name:'Rawalpindi Cricket Stadium',short:'Rawalpindi',country:'PAK',playsAs:'grand',capacity:25000,ambience:['big-crowd','horns'],
blurb:'One long pale ring of steps with a few blue blocks in it, and no roof to speak of. The bus goes past up in the air every four minutes.',
ground:{apron:'#7E8A5C',inner:'#B4B0A6',outer:'#A09A8C',r:134},
stands:[
{a:[12,36],tiers:[[80.8,1.6,108,14.6]],seats:['#2F66B0','#F4F4F0','#2F66B0','#B5474A','#2F66B0','#2F66B0'],sec:4,aisle:4,aisleCol:'#E9EBEA',front:'#E9EBEA',back:'#E9EBEA',backR:111,high:16.4,inner:'#8E9294',ends:'#E9EBEA'},
{a:[36,112],tiers:[[80.8,1.6,108,14.6]],seats:['#CFD0CE','#BEC0C0'],sec:9.5,aisle:9.5,aisleCol:'#E9EBEA',front:'#E9EBEA',back:'#E9EBEA',backR:111,high:16.4,inner:'#8E9294',ends:'#E9EBEA'},
{a:[116,160],tiers:[[80.8,1.6,108,14.6]],seats:['#2F66B0','#B5474A','#2F66B0','#F4F4F0','#CFD0CE','#BEC0C0','#CFD0CE','#BEC0C0'],sec:5.5,aisle:5.5,aisleCol:'#E9EBEA',front:'#E9EBEA',back:'#E9EBEA',backR:111,high:16.4,inner:'#8E9294',ends:'#E9EBEA'},
{a:[-36,-12],tiers:[[80.8,1.6,108,14.6]],seats:['#2F66B0','#2F66B0','#F4F4F0','#2F66B0','#B5474A','#2F66B0'],sec:4,aisle:4,aisleCol:'#E9EBEA',front:'#E9EBEA',back:'#E9EBEA',backR:111,high:16.4,inner:'#8E9294',ends:'#E9EBEA'},
{a:[-112,-36],tiers:[[80.8,1.6,108,14.6]],seats:['#CFD0CE','#BEC0C0'],sec:9.5,aisle:9.5,aisleCol:'#E9EBEA',front:'#E9EBEA',back:'#E9EBEA',backR:111,high:16.4,inner:'#8E9294',ends:'#E9EBEA'},
{a:[-160,-116],tiers:[[80.8,1.6,108,14.6]],seats:['#CFD0CE','#BEC0C0','#CFD0CE','#2F66B0','#F4F4F0','#2F66B0','#B5474A','#2F66B0'],sec:5.5,aisle:5.5,aisleCol:'#E9EBEA',front:'#E9EBEA',back:'#E9EBEA',backR:111,high:16.4,inner:'#8E9294',ends:'#E9EBEA'}
],
blocks:[{a:0,r:87,w:34,d:12,y0:1,floors:4,fh:4.2,wall:'#F1F2F0',rail:'#24364F',top:'flat',roofCol:'#E4E6E4'},{a:180,r:87,w:54,d:14,y0:1,floors:4,fh:4.4,wall:'#E9EBEA',rail:'#24364F',top:'flat',roofCol:'#2F5A48',dressing:true}],
lights:[{kind:'mast',a:[16.5,-16.5,98,-98,152,-152],r:121,h:60,hw:11,hh:9}],
screen:{a:80,r:104,y:14,w:15,h:7.8,foot:0},
signs:[{a:180,r:84.8,y:18.8,s:1.1,cell:0},{a:60,r:80.2,y:3,s:0.7,cell:1},{a: -60,r:80.2,y:3,s:0.7,cell:2}],
around:[
{kind:'viaduct',a:0,d:126,len:420,h:17,station:[-62,62],train:{s:100,cars:2,cols:['#C8322E','#F4F4F0']}},
{kind:'road',a:0,d:124,w:26,len:760},{kind:'road',a:90,d:138,w:14,len:480},
{kind:'city',n:26,a:[-80,80],r:[240,420],h:[10,30],cols:['#D8D2C6','#C9BDA6','#E4DCCB','#B9B0A0']},
{kind:'houses',a:[60,300],r:[160,330],step:20,h:[6,12],cols:['#D8CDB8','#C9BDA6','#E4DCCB','#B89A7A']},
{kind:'trees',a:[40,320],r:[122,170],n:40,low:0.5,s:[1.2,1.9],cols:['#4E7040','#5A7C48','#456638']}
],
style:{
seat:'#F2F2EC',seatDark:'#C9CAC4',fill:0.42,
grass:{light:'#70AE48',dark:'#5F9A3C',edge:'#5C8238'},mow:'bands',mowWidth:7,mowContrast:1,exitA:180,
cushion:{cols:['#C8322E','#F4F4F0'],len:6},
nameCell:{bg:'#24364F',fg:'#F4F4F0',ac:'#C8322E'},
signCells:[{text:'NEXT BUS IN FOUR MINUTES',bg:'#C8322E',fg:'#F4F4F0'},{text:'MEET ME AT THE BLUE BLOCK',bg:'#2F5A48',fg:'#F4F4F0'}],
fans:{home:['#C8322E','#F4F4F0'],away:['#24364F','#E8B83A'],homeShare:0.4,awayShare:0.1},
sponsors:['ENVELOPES AND STAMPS','DRIVING SCHOOL NO 2','SPARE KEYS CUT HERE','FRIED FISH STREET'],
shirts:['#C8322E','#F4F4F0','#24364F','#FFFFFF','#D8D2C6','#3A6FA8','#F4F1EA','#E8B83A','#B9AC94','#43A047','#9AA0A6','#FB8C00']
}
});


G.define({
id:'lagoon',name:'Jaffna Central Ground',short:'Jaffna',country:'SRI',playsAs:'westville',capacity:6000,ambience:['birds','crickets'],
blurb:'No stands, one white wall, a clock tower and a library with three domes. Appeals are made in a loud whisper.',
ground:{apron:'#A89A58',inner:'#C08A52',outer:'#A8925E',r:118},
stands:[{a:[146,214],tiers:[[81,1,89,4.8]],seats:['#E4DCC8','#C9BDA2'],sec:8.5,aisle:8.5,aisleCol:'#B9AC94',front:'#F3F3EF',back:'#E4E2DA',high:5.2,ends:'#E4E2DA'}],
blocks:[{a:0,r:88,w:24,d:9,y0:0.6,floors:2,fh:4.1,wall:'#F3F3EF',rail:'#B5562F',top:'flat',roofCol:'#B5562F',dressing:true}],
lights:[],
screen:{a: -62,r:92,y:5.6,w:12,h:6.4,foot:0},
signs:[{a:180,r:80.4,y:2.2,s:0.8,cell:0},{a:58,r:92,y:1.6,s:0.7,cell:1},{a: -90,r:92,y:1.6,s:0.7,cell:2}],
around:[
{kind:'steps',a:[17,140],r:94,n:1,rise:2.4,run:0.5,col:'#F3F3EF'},{kind:'steps',a:[-140,-17],r:94,n:1,rise:2.4,run:0.5,col:'#F3F3EF'},
{kind:'clocktower',a:12.6,r:104,w:5.6,h:33,col:'#F3F3EF',dome:'#DADCDA'},
{kind:'domehall',a:38,r:136,w:58,d:22,h:13,R:7.4,col:'#F5F6F8'},
{kind:'trees',tree:'rain',a:[18,140],r:[102,134],n:15,low:0.6,s:[1.5,2.2],cols:['#4B6B35','#56783E','#42602E']},{kind:'trees',tree:'rain',a:[-140,-12],r:[102,134],n:15,low:0.6,s:[1.5,2.2],cols:['#4B6B35','#56783E','#42602E']},
{kind:'trees',tree:'palm',a:[17,150],r:[104,170],n:17,low:0.5,s:[1.5,2.2]},{kind:'trees',tree:'palm',a:[-150,-11],r:[104,170],n:17,low:0.5,s:[1.5,2.2]},
{kind:'houses',a:[-180,180],r:[142,250],step:17,h:[5,8],cols:['#E9E4D6','#D8CDB8','#B5562F','#C9BDA2']},
{kind:'hall',a:84,r:108,w:44,d:10,h:5.4,roof:'gable',col:'#E9E4D6',roofCol:'#B5562F'},{kind:'hall',a: -34,r:110,w:36,d:10,h:5.4,roof:'gable',col:'#E9E4D6',roofCol:'#B5562F'},
{kind:'water',a: -20,d:290,far:700,len:900,cols:['#8FB4BC','#7EA6B2','#7098A6']},
{kind:'road',a:90,d:122,w:9,len:380},{kind:'road',a:0,d:120,w:9,len:380}
],
style:{
seat:'#E4DCC8',seatDark:'#C9BDA2',fill:0.6,crowdMax:700,
grass:{light:'#A0B054',dark:'#93A848',edge:'#C08A52'},mow:'bands',mowWidth:9,mowContrast:0.45,exitA:0,
cushion:{cols:['#F4F4F0','#B5562F'],len:7},
nameCell:{bg:'#F4F4F0',fg:'#14505A',ac:'#B5562F'},
signCells:[{text:'QUIET PLEASE, PEOPLE READING',bg:'#F4F4F0',fg:'#14505A',ac:'#B5562F'},{text:'TEA AT TEN TO FOUR BY THE CLOCK',bg:'#14505A',fg:'#F4F4F0'}],
fans:{home:['#1E8A94','#F2A93B'],away:['#C8102E','#F4F1EA'],homeShare:0.34,awayShare:0.1},
sponsors:['DRIED PRAWNS AND CHILLI','SECOND HAND BOOKS','PALM LEAF HATS','MANGO PICKLE CO.'],
shirts:['#F4F4F0','#1E8A94','#F2A93B','#FFFFFF','#3F82D9','#C8102E','#F4F1EA','#D8D2C6','#14505A','#43A047','#E8B83A','#B5562F']
}
});
})(window.TC=window.TC||{});
