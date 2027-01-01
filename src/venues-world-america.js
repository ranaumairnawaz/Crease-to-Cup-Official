




(function(TC){
'use strict';
if(!TC.GroundKit)return;
var G=TC.GroundKit;


G.define({
id:'bayground',name:'Kensington Oval',short:'Kensington Oval',country:'WIN',playsAs:'docks',capacity:28000,ambience:['big-crowd','horns'],
blurb:'One big stand under a curled white roof, and seats in three colours all over the place. The party deck has a pool. Fielders may not use it.',
ground:{apron:'#C9BFA4',inner:'#B9B094',outer:'#98A06C',r:136},
stands:[
{a:[-24,22],tiers:[[81,1.4,89,5.4],[90.5,9.4,95.5,12.6],[96,16.2,101,19.6],[101.5,22.4,105.5,24.8]],seatsBy:[['#FFFFFF','#E6EEF6','#F6F0DC'],['#FFFFFF','#E6EEF6'],['#FFFFFF','#F6F0DC'],['#FFFFFF']],sec:6,aisle:8,aisleCol:'#C9CCC8',front:'#F1EFE8',band:{kind:'glass',wall:'#8E9496'},back:'#E9E6DC',high:25,ends:'#E9E6DC',inner:'#6E7476',
roof:{kind:'curl',r0:79,r1:112,y:34,top:37.5,foot:8,over:[4,9]}},
{a:[74,101],tiers:[[81,1.4,92,6.8],[92.6,10.6,100,15]],seats:['#FFFFFF','#E6EEF6','#F6F0DC'],sec:7,aisle:9,aisleCol:'#C9CCC8',front:'#F1EFE8',band:{kind:'glass',wall:'#54585C'},back:'#E4E2DA',high:16,ends:'#3A3E42',floors:2,floorCol:'#9A9E9E',roof:{kind:'flat',r0:88,r1:103,y0:20,y1:19.4,col:'#F1F1EC',under:'#54585C',edge:'#F4F2EA',steel:'#D8DADA',colR:101,colY:15,lamps:true}},
{a:[106,150],tiers:[[81,1.4,93,7]],seats:['#FFFFFF','#E6EEF6','#F6F0DC'],sec:8,aisle:8,aisleCol:'#C9CCC8',front:'#F1EFE8',back:'#E4E2DA',high:7.4,ends:'#E4E2DA'},
{a:[158,178],tiers:[[81,1.4,93,7.4],[93.6,11,101,15.4]],seats:['#FFFFFF','#E6EEF6','#F6F0DC'],sec:7,aisle:9,aisleCol:'#C9CCC8',front:'#F1EFE8',band:{kind:'glass'},back:'#E4E2DA',high:16,ends:'#E4E2DA',roof:{kind:'flat',r0:87,r1:104,y0:21.4,y1:20,col:'#F1F1EC',under:'#A9ACAA',edge:'#F4F2EA',steel:'#D8DADA',colR:102,colY:15}},
{a:[184,206],tiers:[[81,1.4,93,7.4],[93.6,11,101,15.4]],seats:['#FFFFFF','#E6EEF6','#F6F0DC'],sec:7,aisle:9,aisleCol:'#C9CCC8',front:'#F1EFE8',band:{kind:'glass'},back:'#E4E2DA',high:16,ends:'#E4E2DA',roof:{kind:'flat',r0:87,r1:104,y0:21.4,y1:20,col:'#F1F1EC',under:'#A9ACAA',edge:'#F4F2EA',steel:'#D8DADA',colR:102,colY:15}},
{a:[-137,-50],tiers:[[81,1.4,95,8],[95.6,11.6,105,17.4]],seats:['#FFFFFF','#E6EEF6','#F6F0DC'],sec:8,aisle:9,aisleCol:'#C9CCC8',front:'#F1EFE8',band:{kind:'glass'},back:'#E4E2DA',high:18,ends:'#E4E2DA',floors:2,floorCol:'#B9BCBA',roof:{kind:'wave',r0:88,r1:112,y0:24.4,y1:21,col:'#F1F1EC',under:'#C9C6BC',lip:'#FBFAF4',glow:['#E8C890','#D8B478']}}
],
lights:[{kind:'mast',a:[-43,34,128,-154],r:116,h:56,hw:6,hh:12}],
screen:{a:52,r:110,y:12,w:16,h:9,foot:3},
signs:[{a:168,r:93,y:9.2,s:0.9,cell:0},{a: -94,r:95,y:9.8,s:0.8,cell:1},{a:87,r:92,y:8.7,s:0.7,cell:2}],
around:[

{kind:'steps',a:[31,66],r:81,n:5,rise:0.5,run:1.6,col:'#E4DCC8'},
{kind:'tents',a:[31,66],r:92,n:9,w:6,y:2.5,cols:['#1F6FC4','#F2C42E']},{kind:'tents',a:[33,64],r:100,n:7,w:7,y:6.4,cols:['#F2C42E','#1F6FC4']},
{kind:'hall',a:41,r:101,w:26,d:9,h:6.3,roof:'flat',col:'#B2453A',roofCol:'#E4DCC8'},{kind:'hall',a:58,r:101,w:26,d:9,h:6.3,roof:'flat',col:'#F1EFE8',roofCol:'#E4DCC8'},
{kind:'tanks',a: -40,d:92,from:0,gap:0,n:1,R:7,h:15,col:'#F4F2EA'},
{kind:'tanks',a:8,d:250,from:20,gap:30,n:5,R:12,h:13},
{kind:'trees',tree:'palm',a:[24,72],r:[108,122],n:14,s:[1.5,2.1],cols:['#4E8A3A','#5C9844']},{kind:'trees',tree:'palm',a:[102,156],r:[98,114],n:16,s:[1.4,2],cols:['#4E8A3A','#5C9844']},{kind:'trees',tree:'palm',a:[-48,-26],r:[108,120],n:7,s:[1.5,2.1],cols:['#4E8A3A','#5C9844']},
{kind:'houses',a:[20,160],r:[150,270],step:14,h:[4,7],cols:['#E8D8C0','#C9D8DC','#E4C4B4','#D8DCC4','#F0E8D4','#B9CCD4','#E8D0A0']},
{kind:'trees',a:[10,170],r:[140,300],n:40,low:0.4,s:[1.5,2.3],cols:['#4E8040','#5C8E48','#42703A']},
{kind:'hall',a:196,r:170,w:60,d:26,h:8,roof:'gable',col:'#D9D4C6',roofCol:'#8E9AA4'},{kind:'hall',a:168,r:172,w:54,d:26,h:8,roof:'gable',col:'#D9D4C6',roofCol:'#B4BCC0'},{kind:'hall',a: -64,r:176,w:60,d:30,h:9,roof:'gable',col:'#E4E2DA',roofCol:'#F1F1EC'},
{kind:'water',a: -72,d:330,foam:false,shore:'#D8CCA8',shoreW:26,cols:['#3F9FB4','#2F86A4','#24708E']}
],
style:{
seat:'#F2C42E',seatDark:'#2C74B8',fill:0.84,crowdMax:1500,
grass:{light:'#74B548',dark:'#5F9F38',edge:'#58943A'},mow:'bands',mowWidth:9,mowContrast:1.1,exitA: -40,
cushion:{cols:['#1F6FC4','#F2C42E','#3F9A62'],len:6},
nameCell:{bg:'#14264A',fg:'#F2C42E',ac:'#F4F4F0'},
signCells:[{text:'NO RUNNING BY THE POOL',bg:'#F2C42E',fg:'#14264A',ac:'#1F6FC4'},{text:'FISH AND CUTTERS AT TEA',bg:'#1F6FC4',fg:'#FFFFFF'}],
fans:{home:['#F2C42E','#1F6FC4'],away:['#F4F4F0','#C8342A'],homeShare:0.5,awayShare:0.12},
sponsors:['TRADE WIND FANS','SEA GRAPE JAM','SECOND HELPINGS CAFE','BAY STREET BUSES'],
shirts:['#F2C42E','#1F6FC4','#3F9A62','#FFFFFF','#F4F4F0','#C8342A','#FB8C00','#14264A','#E86A5B','#8BC34A','#6FA8DC','#F4F1EA']
}
});

G.define({
id:'bluemountain',name:'Sabina Park',short:'Sabina Park',country:'WIN',playsAs:'grand',capacity:15600,ambience:['big-crowd','horns'],
blurb:'Five floors of white balconies behind the bowler, and a blue ridge over the wall. The coffee at tea comes from up there.',
ground:{apron:'#B9B094',inner:'#A9A48C',outer:'#8F9A66',r:132},
deckShade:[12,25,0.74],
stands:[
{a:[-66,55],tiers:[[80.8,1.6,94,9.4],[95.6,13,101,16.8],[102.4,20.6,108,25]],seatsBy:[['#D9622B','#E07238','#C95824'],['#DDAA3C','#CFA038'],['#8E9496','#7E8488']],seats:['#D9622B'],sec:7.5,aisle:7.5,aisleCol:'#D8D9D4',front:'#E9E7E0',band:{kind:'wall',wall:'#F1EFE8'},back:'#C9C8C2',high:26,inner:'#5E6062',ends:'#D8D7D0',skip:[[-12.5,12.5]],
roof:{kind:'flat',r0:89,r1:113,y0:33.6,y1:30,n:40,col:'#DCDCD8',under:'#B4B1A8',edge:'#EDECE6',steel:'#F1F1EE',colR:110,colY:25}},

{a:[127,154],tiers:[[80.8,1.6,97,9.6]],seats:['#2F5DA6','#3A69B4'],sec:7,aisle:7,aisleCol:'#D8D9D4',front:'#E9E7E0',back:'#E4E3DE',high:10.4,ends:'#E4E3DE',roof:{kind:'flat',r0:88,r1:107,y0:19,y1:15.4,n:12,col:'#EDEEEC',under:'#B4B6B4',edge:'#F6F6F2',steel:'#E4E4E0',colR:104,colY:9}},
{a:[158,221],tiers:[[80.8,1.6,97,9.6]],seats:['#2F5DA6','#3A69B4'],sec:7,aisle:7,aisleCol:'#D8D9D4',front:'#E9E7E0',back:'#E4E3DE',high:10.4,ends:'#E4E3DE',roof:{kind:'flat',r0:88,r1:107,y0:19,y1:15.4,n:26,col:'#EDEEEC',under:'#B4B6B4',edge:'#F6F6F2',steel:'#E4E4E0',colR:104,colY:9}},
{a:[-98,-73],tiers:[[80.8,1.6,93,7.6]],seats:['#2F5DA6','#3A69B4'],sec:6.25,aisle:6.25,aisleCol:'#D8D9D4',front:'#E9E7E0',back:'#E4E3DE',high:8.2,ends:'#E4E3DE',roof:{kind:'flat',r0:86,r1:98,y0:14,y1:12.6,n:9,col:'#EDEEEC',under:'#B4B6B4',edge:'#F6F6F2',steel:'#E4E4E0',colR:95.5,colY:8}}
],

blocks:[{a:0,r:87,w:35,d:12,y0:1,floors:5,fh:5.1,wall:'#9A9B96',rail:'#E9E7E0',top:'flat',roofCol:'#C9C8C2',dressing:true}],
lights:[{kind:'mast',a:[62,-70,121,-128],r:116,h:60,hw:11,hh:11}],
screen:{a:84,r:97,y:6.4,w:14,h:8.6,foot:0},
signs:[{a:40,r:94.4,y:10.6,s:0.9,cell:0},{a: -40,r:94.4,y:10.6,s:0.9,cell:1},{a:200,r:87,y:13,s:0.8,cell:2}],
around:[
{kind:'hall',a: -13.2,r:90,w:4.6,d:7,h:29,blind:true,roof:'flat',col:'#AEAFAA',roofCol:'#C9C8C2'},{kind:'hall',a:13.2,r:90,w:4.6,d:7,h:29,blind:true,roof:'flat',col:'#AEAFAA',roofCol:'#C9C8C2'},
{kind:'containers',a:180,r:80,n:3,up:2,col:'#15171A'},

{kind:'redbox',a:93.6,r:97,w:14,d:2,y:6.4,h:8.6,col:'#1A1C20',glass:'#0E1014'},
{kind:'hall',a:88,r:103,w:70,d:0.8,h:3.2,blind:true,roof:'flat',col:'#E4E0D2',roofCol:'#E4E0D2'},
{kind:'road',a:90,d:112,w:12,len:520},

{kind:'field',a: -82,r:178,w:110,l:96,col:'#A89A62',edge:'#8F9A66'},{kind:'field',a: -112,r:160,w:46,l:36,col:'#3F6FA0',edge:'#C0563E'},
{kind:'trees',tree:'palm',a:[64,146],r:[106,136],n:18,low:0.6,s:[1.7,2.4],cols:['#4E8A3A','#5C9844','#447A34']},{kind:'trees',tree:'palm',a:[-138,-102],r:[100,118],n:8,low:0.6,s:[1.6,2.2],cols:['#4E8A3A','#5C9844']},
{kind:'trees',tree:'rain',a:[100,260],r:[134,230],n:26,low:0.4,s:[1.6,2.4],cols:['#3F6A34','#4C783E','#365C2E']},
{kind:'houses',a:[-180,180],r:[140,290],step:17,h:[4,9],cols:['#E9E2D2','#D8C4A8','#C9D4D0','#E4C9B4','#B9C4C8']},
{kind:'city',n:12,a:[196,250],r:[300,470],h:[14,34]},

{kind:'ridge',a:[22,128],r0:460,rPeak:760,r1:960,h:128,n:26,teeth:0.35,cols:['#4C6E5C','#5F7F8A']},
{kind:'ridge',a:[-58,26],r0:520,rPeak:800,r1:980,h:84,n:22,teeth:0.4,cols:['#54785F','#7393A0']},
{kind:'water',a:180,d:640,far:1400,len:1500,foam:false,cols:['#5F9DB0','#4C8AA2','#3F7A94']}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.72,crowdMax:1500,
grass:{light:'#8FA84B',dark:'#7F993F',edge:'#8A9A4A'},mow:'bands',mowWidth:8,mowContrast:0.9,exitA: -24,
cushion:{cols:['#F2C230','#14803C','#141414'],len:6},
nameCell:{bg:'#141414',fg:'#F2C230',ac:'#14803C'},
signCells:[{text:'COFFEE FROM THAT RIDGE, SOLD HERE',bg:'#14803C',fg:'#F4F4F0',ac:'#F2C230'},{text:'HORNS ARE WELCOME UNTIL MIDNIGHT',bg:'#F2C230',fg:'#141414'}],
fans:{home:['#F2C230','#14803C'],away:['#F4F4F0','#C8342A'],homeShare:0.52,awayShare:0.1},
sponsors:['RIDGE TOP COFFEE','EXTRA LONG TROUSERS','PATTY AND A COLD DRINK','HARBOUR ICE WORKS'],
shirts:['#F2C230','#14803C','#141414','#FFFFFF','#F4F4F0','#C8342A','#FB8C00','#2F5DA6','#D9622B','#8BC34A','#6FA8DC','#F4F1EA']
}
});

G.define({
id:'unitseven',name:'Queen\'s Park Oval',short:'Queen\'s Park',country:'WIN',playsAs:'grand',capacity:20000,ambience:['big-crowd','horns'],
blurb:'Old stands with cream roofs and blue posts, and green hills right behind the town. The drums are in the yellow seats.',
ground:{apron:'#B4AE92',inner:'#A9A48C',outer:'#7F9456',r:130},
deckShade:[9,20,0.72],
stands:[
{a:[-31,15],tiers:[[80.8,1.4,90,6.2],[91,9.6,100,15.2]],seatsBy:[['#3A66B0','#4672BC','#325A9E'],['#E9E9E6','#DDDEDC']],seats:['#3A66B0'],sec:7.6,aisle:7.6,aisleCol:'#C9CCC8',front:'#EDE6D2',band:{kind:'wall',wall:'#E2CFA0'},back:'#C9BE9E',high:16,ends:'#D8CCAA',roof:{kind:'flat',r0:86,r1:103,y0:20.4,y1:19.4,n:18,col:'#D9CBA6',under:'#8A8268',edge:'#E2CFA0',steel:'#3C6CA8',colR:90.6,colY:9}},
{a:[21,72],tiers:[[80.8,1.4,90,6.2],[91,9.6,100,15.2]],seatsBy:[['#C8342A','#D4463A','#B82C24'],['#E3A93A','#EDB84C']],seats:['#E3A93A'],sec:7.3,aisle:7.3,aisleCol:'#C9CCC8',front:'#EDE6D2',band:{kind:'wall',wall:'#E2CFA0'},back:'#C9BE9E',high:16,ends:'#D8CCAA',roof:{kind:'flat',r0:86,r1:103,y0:20.4,y1:19.4,n:14,col:'#D9CBA6',under:'#8A8268',edge:'#E2CFA0',steel:'#3C6CA8',colR:90.6,colY:9}},
{a:[82,120],tiers:[[80.8,1.4,90,6.2],[91,9.6,100,15.2]],seatsBy:[['#3A66B0','#4672BC'],['#E9E9E6','#DDDEDC']],seats:['#3A66B0'],sec:7.6,aisle:7.6,aisleCol:'#C9CCC8',front:'#EDE6D2',band:{kind:'wall',wall:'#E2CFA0'},back:'#C9BE9E',high:16,ends:'#D8CCAA',roof:{kind:'flat',r0:86,r1:103,y0:20.4,y1:19.4,n:14,col:'#D9CBA6',under:'#8A8268',edge:'#E2CFA0',steel:'#3C6CA8',colR:90.6,colY:9}},

{a:[127,176],tiers:[[80.8,1.4,94,8.4],[95,12.6,108,22]],seats:['#2F7A54','#2A6E4C','#38875E'],sec:7,aisle:7,aisleCol:'#C9CCC8',front:'#E9E7E0',band:{kind:'glass'},back:'#D9DAD6',high:23,ends:'#D9DAD6',floors:2,floorCol:'#9AA0A2',roof:{kind:'flat',r0:84,r1:113,y0:32,y1:26,n:20,col:'#8FAAB8',under:'#6E7C84',edge:'#E9E7E0',steel:'#D8DADA',colR:110,colY:22}},
{a:[184,231],tiers:[[80.8,1.4,92,7.4]],seats:['#E9E9E6','#3A66B0','#DDDEDC'],sec:7.8,aisle:7.8,aisleCol:'#C9CCC8',front:'#EDE6D2',back:'#C9BE9E',high:8.2,ends:'#C9BE9E',roof:{kind:'flat',r0:84,r1:96,y0:13.4,y1:12.6,n:22,col:'#D9CBA6',under:'#8A8268',edge:'#E2CFA0',steel:'#3C6CA8',colR:88,colY:5}}
],

blocks:[{a: -47,r:85,w:36,d:12,y0:0.6,floors:4,fh:4.4,wall:'#F1EFE8',rail:'#3C6CA8',top:'flat',roofCol:'#E2CFA0',board:true}],
lights:[{kind:'mast',a:[18,-66,123,-124],r:112,h:54,hw:8,hh:9}],
screen:{a: -78,r:97,y:5.4,w:15,h:8.6,foot:2},
signs:[{a:46,r:90.4,y:7.9,s:0.7,cell:0},{a:101,r:90.4,y:7.9,s:0.7,cell:1},{a:151,r:94.4,y:10.4,s:0.9,cell:2}],
around:[
{kind:'oldboard',a:77,r:104,y:2,w:20,h:17,trim:'#2F7A54'},
{kind:'containers',a:180,r:80,n:3,up:2,col:'#15171A'},

{kind:'field',a: -18,r:196,w:130,l:76,col:'#7A9450',edge:'#7F9456'},{kind:'cars',a: -96,d:100,from: -44,to:30,rows:2,gap:9},
{kind:'trees',tree:'rain',a:[-62,34],r:[128,142],n:16,low:0.6,s:[1.7,2.4],cols:['#3F6E34','#4A7C3C','#356030']},{kind:'trees',tree:'palm',a:[28.5,30.5],r:[106,108],n:1,low:1,s:[3,3.1],cols:['#4E8A3A']},
{kind:'road',a:90,d:128,w:12,len:560},{kind:'road',a:0,d:118,w:12,len:560},{kind:'road',a: -90,d:134,w:12,len:560},
{kind:'houses',a:[40,310],r:[148,300],step:14,h:[4,10],cols:['#E9E2D2','#D8C4A8','#C9D4D0','#E4C9B4','#B9CCD4','#E8D0A0','#C86A54']},
{kind:'city',n:16,a:[120,190],r:[320,460],h:[20,56]},
{kind:'ridge',a:[-84,84],r0:330,rPeak:560,r1:800,h:96,n:44,cols:['#4C6E48','#3F6240'],round:[[0.16,0.1,0.8],[0.38,0.09,1],[0.6,0.1,0.86],[0.82,0.1,0.94]]},
{kind:'water',a:180,d:560,far:1400,len:1500,foam:false,cols:['#6FA6AE','#4C8AA2','#3F7A94']}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.78,crowdMax:1500,
grass:{light:'#7FA646',dark:'#6E963A',edge:'#6A8F3C'},mow:'bands',mowWidth:8,mowContrast:0.95,exitA: -14,
cushion:{cols:['#F26B1D','#2A2E33'],len:6},
fans:{home:['#F26B1D','#2A2E33'],away:['#3A66B0','#F4F4F0'],homeShare:0.52,awayShare:0.1},
nameCell:{bg:'#2A2E33',fg:'#F26B1D',ac:'#F4F4F0'},
signCells:[{text:'DRUMS SIT IN THE YELLOW SEATS',bg:'#F2C230',fg:'#2A2E33',ac:'#F26B1D'},{text:'KITES DOWN WHILE BOWLING',bg:'#F26B1D',fg:'#2A2E33'}],
sponsors:['STEEL PAN REPAIRS','KITE STRING BY THE MILE','DOUBLES AT THE GATE','HILL ROAD TAXIS'],
shirts:['#F26B1D','#F2C230','#2A2E33','#FFFFFF','#F4F4F0','#FB8C00','#3A66B0','#3F9A62','#E86A5B','#8BC34A','#6FA8DC','#F4F1EA']
}
});
})(window.TC=window.TC||{});
