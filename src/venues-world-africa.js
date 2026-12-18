




(function(TC){
'use strict';
if(!TC.GroundKit)return;
var G=TC.GroundKit;

G.define({
id:'rugbyside',name:'The Ground Next to the Rugby',short:'Next to the Rugby',country:'NAM',playsAs:'camelthorn',capacity:7000,ambience:['birds','wind'],
blurb:'One long white building bent round the rope, and grass banks the rest of the way. The rugby stand is over the road. People do get the wrong gate.',
ground:{apron:'#8FA050',inner:'#9A8A5C',outer:'#B39A6C',r:128},
longs:[
{a:[-80,-29],r:79.5,d:13,floors:3,fh:4,step:1.7,wall:'#F1ECE2',frame:'#1E1E1E',glass:['#2E7D6B','#46525C'],drums:8.4,seats:true,
roof:{col:'#23262A',top:'#E9E8E2',out:5.5,tip:1.5,lamps:8,solar:3}},
{a:[-116,-100],r:84,d:9,floors:1,fh:4.2,step:0,wall:'#F4F1EA',frame:'#1B1D20',glass:['#3E4C56','#3E4C56']}
],
banks:[
{a:[15,165],prof:[[79.5,0.1],[86,1.3],[94,2.7],[99,3.1],[106,0]],cols:['#86A04C','#7C9846','#8AA452','#8E9A58'],fill:0.5,rail:'#1E2124'},
{a:[188,236],prof:[[79.5,0.1],[86,1.1],[94,2.2],[98,2.5],[104,0]],cols:['#86A04C','#7C9846','#8AA452','#8E9A58'],fill:0.36,rail:'#1E2124'}
],
screen:{a: -163,r:98,y:6,w:13.5,h:8,foot:0},
signs:[{a:62,r:103,y:4.6,s:0.8,cell:1},{a:205,r:101,y:4.2,s:0.8,cell:2},{a:90,r:103,y:4.8,s:1,cell:0}],
around:[
{kind:'containers',a: -6.5,r:80,n:6,up:2,col:'#2C3036'},{kind:'containers',a:180,r:80,n:4,up:2,col:'#2C3036'},

{kind:'househill',a:14,d:236,w:470,l:330,h:27,rows:6,n:19,upto:0.95,col:'#57693A',cols:['#F4F0E8','#E9E2D2','#FFFFFF','#DCCBB0','#C9A083']},
{kind:'hall',a:41,r:92,w:20,d:9,h:4.6,roof:'flat',col:'#E9E4D8',roofCol:'#23272C'},
{kind:'hall',a: -15.5,r:92,w:22,d:9,h:6.4,roof:'flat',col:'#23272C',roofCol:'#3A4048'},
{kind:'tents',a:[127,150],r:98.5,n:10,w:4.6,y:2.9,cols:['#3FB6C6','#3FB6C6','#52C2D0']},
{kind:'tents',a:[30,52],r:98.5,n:7,w:4.4,y:2.9,cols:['#C8322E','#8CC6E8','#F4F2EC']},
{kind:'trees',tree:'thorn',a:[12.5,30],r:[98,120],n:8,low:1,s:[1.6,2.2],cols:['#6E8A3E','#5E7A3A','#7A944A']},
{kind:'trees',tree:'round',a:[66,124],r:[108,114],n:20,s:[1.5,1.9],cols:['#4C6A30','#567436','#44602C']},
{kind:'trees',tree:'thorn',a:[-140,-18],r:[118,190],n:34,low:0.4,s:[1.3,2],cols:['#6E8A3E','#5E7A3A','#7A944A','#647E3C']},
{kind:'trees',tree:'round',a:[168,182],r:[98,104],n:5,s:[1.4,1.8],cols:['#4C6A30','#567436']},
{kind:'trees',tree:'thorn',a:[0,360],r:[230,420],n:70,low:0.4,s:[1.6,2.4],cols:['#7A8A4A','#6E8044']},

{kind:'field',a:92,r:196,w:128,l:138,round:true,col:'#8FA04A',edge:'#A08E5E'},
{kind:'field',a:152,r:250,w:74,l:118,turn:62,col:'#4E8A44',edge:'#8A9A58'},
{kind:'farStand',a:162,r:292,w:96,h:17,col:'#C9C3B6',roofCol:'#DADDDD',seats:'#3E5E9A'},
{kind:'field',a:124,r:330,w:96,l:150,turn:20,round:true,col:'#5A8A48',edge:'#A8503A'},
{kind:'road',a:180,d:124,w:10,len:560},
{kind:'cars',a:180,d:138,from: -70,to:60,rows:3},{kind:'cars',a:0,d:118,from: -46,to:34,rows:3},
{kind:'hall',a:22,r:168,w:34,d:20,h:5,roof:'gable',col:'#E4DED0',roofCol:'#5E646A'},
{kind:'hall',a:40,r:210,w:40,d:18,h:6,roof:'flat',col:'#E9E4D8',roofCol:'#C9CED2'},
{kind:'hall',a: -8,r:190,w:30,d:16,h:5,roof:'flat',col:'#DCD4C4',roofCol:'#4A4E54'},
{kind:'houses',a:[48,80],r:[330,400],step:26,h:[3,6],cols:['#E9E2D2','#DCD0B8','#F1ECE2']},
{kind:'ridge',a:[-34,34],r0:700,rPeak:860,r1:1000,h:41,n:18,teeth:0.35,cols:['#8C9AA6','#7F90A4']},
{kind:'ridge',a:[29,57],r0:600,rPeak:740,r1:900,h:45,n:9,teeth:0.2,cols:['#94876C','#8A8070']},
{kind:'ridge',a:[12,165],r0:580,rPeak:720,r1:900,h:33,n:30,teeth:0.4,cols:['#8C8E72','#7F8A86']},
{kind:'ridge',a:[62,178],r0:800,rPeak:980,r1:1150,h:85,n:24,teeth:0.35,cols:['#8094AE','#7288A6']},
{kind:'ridge',a:[-106,-82],r0:640,rPeak:740,r1:840,h:28,n:10,teeth:0.2,cols:['#8C8E72','#86886E']}
],
style:{
seat:'#7F93B5',seatDark:'#66799A',fill:0.85,crowdMax:900,
grass:{light:'#7FA648',dark:'#6E963C',edge:'#8C9A50'},mow:'bands',mowWidth:8,mowContrast:0.7,exitA: -54,
cushion:{cols:['#12305E','#F4F2EC'],len:6},
nameCell:{bg:'#12305E',fg:'#F4F2EC',ac:'#F2C230'},
signCells:[{text:'RUGBY IS THE NEXT GATE',bg:'#F4F2EC',fg:'#12305E',ac:'#C8322E'},{text:'PLEASE SIT ON THE GRASS',bg:'#12305E',fg:'#F4F2EC'}],
fans:{home:['#12305E','#C8322E'],away:['#F2C230','#2E8B57'],homeShare:0.5,awayShare:0.15},
sponsors:['KAPANA CORNER','WINDPUMP WATER CO.','RED SAND TYRES','SHADE NET WAREHOUSE'],
shirts:['#12305E','#C8322E','#3F82D9','#FFFFFF','#F2C230','#2E8B57','#F4F1EA','#FF7A1A','#14264A','#8BC34A','#E86A5B','#6FA8DC']
}
});
G.define({
id:'reasonable',name:'The Reasonable Performance Oval',short:'Reasonable Oval',country:'NAM',playsAs:'camelthorn-cc',capacity:1200,ambience:['birds','wind'],
blurb:'The second oval, over the trees from the big one. No stand, one long low white building and the hills. The performances are fine.',
ground:{apron:'#98A24E',inner:'#A3975E',outer:'#B39A6C',r:120},
longs:[{a:[-52,-12],r:80,d:9,floors:1,fh:4,step:0,wall:'#EDE9E0',frame:'#C9C4B8',glass:['#1F6B54','#1F6B54'],drums:4}],
around:[
{kind:'containers',a:0,r:80,n:3,up:2,col:'#191B1E'},{kind:'containers',a:180,r:80,n:3,up:2,col:'#191B1E'},
{kind:'hall',a:14,r:92,w:18,d:8,h:3.6,roof:'flat',col:'#EDE9E0',roofCol:'#B9BEC2'},
{kind:'trees',tree:'round',a:[-124,-60],r:[84,90],n:20,s:[1.5,1.9],cols:['#4C6A30','#567436','#44602C']},
{kind:'trees',tree:'thorn',a:[18,168],r:[96,170],n:34,low:0.5,s:[1.3,2],cols:['#6E8A3E','#5E7A3A','#7A944A']},
{kind:'trees',tree:'thorn',a:[0,360],r:[230,420],n:60,low:0.4,s:[1.6,2.4],cols:['#7A8A4A','#6E8044']},

{kind:'field',a: -92,r:196,w:138,l:138,round:true,col:'#7FA648',edge:'#A08E5E'},
{kind:'hall',a: -72,r:292,w:92,d:14,h:12,roof:'flat',col:'#F1ECE2',roofCol:'#23262A'},
{kind:'tents',a:[60,72],r:88,n:4,w:4.4,y:0,cols:['#12305E','#F4F2EC']},
{kind:'cars',a:90,d:104,from: -40,to:40,rows:1},{kind:'road',a:90,d:122,w:8,len:480},
{kind:'houses',a:[20,110],r:[320,400],step:26,h:[3,6],cols:['#E9E2D2','#DCD0B8','#F1ECE2']},
{kind:'farStand',a: -148,r:320,w:96,h:17,col:'#C9C3B6',roofCol:'#DADDDD',seats:'#3E5E9A'},
{kind:'househill',a:6,d:240,w:430,l:330,h:27,rows:6,n:17,upto:0.95,col:'#57693A',cols:['#F4F0E8','#E9E2D2','#FFFFFF','#DCCBB0','#C9A083']},
{kind:'ridge',a:[-44,26],r0:700,rPeak:860,r1:1000,h:41,n:18,teeth:0.35,cols:['#8C9AA6','#7F90A4']},
{kind:'ridge',a:[21,49],r0:600,rPeak:740,r1:900,h:45,n:9,teeth:0.2,cols:['#94876C','#8A8070']},
{kind:'ridge',a:[12,165],r0:580,rPeak:720,r1:900,h:33,n:28,teeth:0.4,cols:['#8C8E72','#7F8A86']},
{kind:'ridge',a:[40,178],r0:760,rPeak:940,r1:1100,h:85,n:24,teeth:0.35,cols:['#8094AE','#7288A6']}
],
signs:[{a: -32,r:78.6,y:4.4,s:0.7,cell:0},{a:50,r:84,y:1.6,s:0.7,cell:1},{a:150,r:84,y:1.6,s:0.7,cell:2}],
screen:{a:28,r:92,y:2.2,w:7,h:4.2,foot:0},
style:{
seat:'#EDE9E0',seatDark:'#C9C4B8',fill:0.5,crowdMax:160,
grass:{light:'#8FA04A',dark:'#82953F',edge:'#A89A58'},mow:'bands',mowWidth:9,mowContrast:0.5,boards:'sparse',exitA: -32,
cushion:{cols:['#F4F2EC','#12305E'],len:8},
nameCell:{bg:'#1F6B54',fg:'#F4F2EC',ac:'#F2C230'},
signCells:[{text:'THE BIG ONE IS THROUGH THE TREES',bg:'#F4F2EC',fg:'#1F6B54',ac:'#C8322E'},{text:'NETS ARE BOOKED UNTIL FOUR',bg:'#1F6B54',fg:'#F4F2EC'}],
fans:{home:['#12305E','#C8322E'],away:['#F2C230','#2E8B57'],homeShare:0.4,awayShare:0.1},
sponsors:['KAPANA CORNER','WINDPUMP WATER CO.','RED SAND TYRES','SHADE NET WAREHOUSE'],
shirts:['#12305E','#C8322E','#3F82D9','#FFFFFF','#F2C230','#2E8B57','#F4F1EA','#FF7A1A','#14264A','#8BC34A','#E86A5B','#6FA8DC']
}
});
G.define({
id:'tallmast',name:'The Tall Mast Ground',short:'Tall Mast',country:'NAM',playsAs:'camelthorn-cc',capacity:1500,ambience:['birds','wind'],
blurb:'Four very tall steel towers, a ridge of orange rock behind the bowler and five brick steps to sit on. Bring your own chair.',
ground:{apron:'#B09A62',inner:'#A9714B',outer:'#B08A5E',r:118},
lights:[{kind:'derrick',a:[72,114,-114,-79],rs:[84,88,92,92],r:88,h:37,foot:4.6}],
around:[
{kind:'containers',a:0,r:80,n:5,up:2,col:'#1E2124'},{kind:'containers',a:180,r:80,n:4,up:2,col:'#1E2124'},
{kind:'steps',a:[-110,-84],r:80,n:5,col:'#8C4A38'},

{kind:'hall',a: -139,r:98,w:34,d:15,h:4.2,roof:'gable',col:'#E9E4D8',roofCol:'#F4F4F0'},
{kind:'hall',a: -124,r:96,w:18,d:11,h:3.6,roof:'gable',col:'#DCD2C0',roofCol:'#EDEDE8'},
{kind:'sheets',a:[-157,-148],r:89,w:13,d:8,col:'#D9C49C'},
{kind:'tents',a:[-171,-163],r:88,n:3,w:4.2,y:0,cols:['#C8322E']},{kind:'tents',a:[-81,-74],r:85,n:2,w:4.2,y:0,cols:['#C8322E','#F4F2EC']},
{kind:'field',a: -46,r:112,w:18,l:34,turn: -46,col:'#4E7A5A',edge:'#8A5A48'},
{kind:'hall',a:92,r:90,w:8,d:5,h:3,roof:'flat',col:'#B9B6AE',roofCol:'#8E959C'},{kind:'hall',a:101,r:92,w:6,d:5,h:2.8,roof:'gable',col:'#F1ECE2',roofCol:'#C9CED2'},
{kind:'hall',a:135,r:88,w:6,d:4,h:3,roof:'flat',col:'#F4F1EA',roofCol:'#6E7880'},
{kind:'posts',a: -25,r:150,l:70,turn:60},{kind:'field',a: -25,r:150,w:56,l:84,turn:60,col:'#8C9A50',edge:'#A89A62'},

{kind:'houses',a:[-62,60],r:[196,262],step:22,h:[3.4,5.4],cols:['#F4F1EA','#E9E2D2','#C98A62','#F1ECE2']},
{kind:'trees',tree:'round',a:[9,62],r:[98,150],n:20,low:0.5,s:[1.4,2],cols:['#4F7236','#5C8040','#48682F']},
{kind:'trees',tree:'round',a:[-60,-9],r:[128,186],n:18,low:0.5,s:[1.4,2.1],cols:['#4F7236','#5C8040','#48682F']},
{kind:'trees',tree:'palm',a:[12,40],r:[112,160],n:4,s:[1.1,1.5]},{kind:'trees',tree:'palm',a:[-150,-118],r:[112,124],n:4,s:[1.1,1.4]},
{kind:'trees',tree:'thorn',a:[64,178],r:[112,220],n:40,low:0.5,s:[1.3,2],cols:['#7A8A4A','#6E8044','#84904E']},
{kind:'trees',tree:'round',a:[-176,-70],r:[112,190],n:26,low:0.4,s:[1.3,1.9],cols:['#5C7A3C','#506C34']},
{kind:'road',a:90,d:124,w:8,len:520},{kind:'cars',a: -139,d:116,from: -20,to:26,rows:1},

{kind:'ridge',a:[-46,57],r0:270,rPeak:400,r1:520,h:64,n:46,cols:['#75704E','#847A58'],rock:'#BC7A4C',
round:[[0.1,0.1,0.82],[0.34,0.09,0.94],[0.5,0.06,0.78],[0.68,0.08,1],[0.9,0.1,0.8]]},
{kind:'ridge',a:[-70,4],r0:340,rPeak:480,r1:600,h:84,n:30,cols:['#726D50','#7F7659'],rock:'#B2764C',
round:[[0.2,0.14,0.9],[0.5,0.13,1],[0.8,0.12,0.86]]},
{kind:'ridge',a:[66,290],r0:760,rPeak:900,r1:1050,h:44,n:40,teeth:0.4,cols:['#8A97A4','#8296AE']}
],
signs:[{a: -97,r:85.6,y:3.0,s:0.8,cell:0},{a:40,r:84,y:1.6,s:0.7,cell:1},{a:150,r:84,y:1.6,s:0.7,cell:2}],
screen:{a:24,r:88,y:2,w:6.4,h:3.8,foot:0},
style:{
seat:'#F4F1EA',seatDark:'#1E2124',fill:0.5,crowdMax:160,
grass:{light:'#7FA046',dark:'#70923C',edge:'#C2A66E'},mow:'bands',mowWidth:9,mowContrast:0.45,boards:'sparse',exitA: -124,
cushion:{cols:['#F4F2EC','#8C4A38'],len:8},
nameCell:{bg:'#1E2124',fg:'#F4F2EC',ac:'#E8A13C'},
signCells:[{text:'CHAIRS ARE NOT PROVIDED',bg:'#F4F2EC',fg:'#1E2124',ac:'#C8322E'},{text:'DO NOT CLIMB THE TOWERS',bg:'#1E2124',fg:'#F4F2EC'}],
fans:{home:['#1E2124','#E8A13C'],away:['#12305E','#F4F2EC'],homeShare:0.4,awayShare:0.1},
sponsors:['KAPANA CORNER','WINDPUMP WATER CO.','RED SAND TYRES','SHADE NET WAREHOUSE'],
shirts:['#1E2124','#E8A13C','#12305E','#FFFFFF','#C8322E','#2E8B57','#F4F1EA','#FF7A1A','#3F82D9','#8BC34A','#E86A5B','#6FA8DC']
}
});

G.define({
id:'mountainview',name:'The Mountain View Ground',short:'Mountain View',country:'RSA',playsAs:'grand',capacity:25000,ambience:['big-crowd','wind'],
blurb:'A mountain with a flat top fills one side, with a brewery at its foot. The other side has big old oaks and a grass bank to look at it from.',
ground:{apron:'#7E8A5C',inner:'#8E927C',outer:'#6E8050',r:132},
stands:[
{a:[8,33],tiers:[[80.8,1.8,98,10.4]],seats:['#FFFFFF','#F2F2EE'],sec:9,aisle:9,aisleCol:'#B9BCB8',front:'#E4E2DA',back:'#D9D6CC',high:12,inner:'#9AA09C',ends:'#D9D6CC',roof:{kind:'hip',r0:82,r1:102,y0:16.4,y1:23,turrets:3,trim:'#D9762E',foot:2}},
{a:[75,108],tiers:[[80.8,1.6,97,9]],seats:['#FFFFFF','#EFEFEA'],sec:8,aisle:8,aisleCol:'#B9BCB8',front:'#E4E2DA',back:'#D9D6CC',high:9.6,ends:'#D9D6CC'},
{a:[186,216],tiers:[[80.8,1.8,94,8.4],[95,12,106,18.6]],seats:['#FFFFFF','#F2F2EE'],sec:8,aisle:8,aisleCol:'#B9BCB8',front:'#E4E2DA',band:{kind:'wall',wall:'#DCD9CE'},back:'#D9D6CC',high:20,inner:'#9AA09C',ends:'#D9D6CC',roof:{kind:'hip',r0:90,r1:110,y0:25,y1:31.5,turrets:3,trim:'#3F8A5A',foot:12}},
{a:[-85,-26],tiers:[[80.8,1.4,94,6.6]],seats:['#FFFFFF','#F4F4F0','#EDEDE8'],sec:7.4,aisle:7.4,aisleCol:'#B9BCB8',front:'#E4E2DA',back:'#D9D6CC',high:7,ends:'#D9D6CC'},
{a:[33.5,46],tiers:[[80.8,1.8,92,6.8]],seats:['#FFFFFF'],sec:6,aisle:6,aisleCol:'#B9BCB8',front:'#E4E2DA',back:'#D9D6CC',high:7.2,ends:'#D9D6CC'}
],
banks:[{a:[125,171],prof:[[79.6,0.1],[86,1.6],[94,3.2],[99,3.6],[107,0]],cols:['#6FA23E','#669838','#75A844','#7C9A4E'],fill:0.6,rail:'#E4E2DA'}],
longs:[
{a:[-139,-91],r:80.5,d:18,floors:4,fh:4.6,step:2.2,wall:'#F1F0EA',frame:'#C9CDC9',glass:['#8E979C','#5C676E'],seats:true,roof:{col:'#E2E3E0',top:'#ECEDEA',out:3,tip:0.9,ribs:'#C9CDC9'}},
{a:[47,63],r:84,d:13,floors:4,fh:4.2,step:0.6,wall:'#59646A',frame:'#39434A',glass:['#6B7B84','#5E6E78']}
],
blocks:[{a:0,r:86,w:22,d:9,y0:1,floors:3,fh:3.4,wall:'#F1F0EA',rail:'#E4E2DA',top:'flat',roofCol:'#182E24',dressing:true},
{a: -12.2,r:86,w:14,d:9,y0:1,floors:3,fh:3.4,wall:'#F1F0EA',rail:'#E4E2DA',top:'flat',roofCol:'#182E24'}],
lights:[{kind:'mast',a:[38,-62,-22,118],r:118,h:72,hw:10,hh:13}],
screen:{a: -62,r:97,y:8.6,w:17,h:8.4,foot:3},
signs:[{a:201,r:94.6,y:10.4,s:1,cell:0},{a:91,r:97.4,y:10.6,s:0.7,cell:1},{a:148,r:100,y:5,s:0.8,cell:2}],
around:[

{kind:'hall',a: -4,r:95,w:37,d:13,h:11.4,blind:true,roof:'gable',col:'#F1F0EA',roofCol:'#2F5F48'},
{kind:'hall',a:10,r:142,w:40,d:18,h:25,roof:'flat',col:'#6B7478',roofCol:'#8E979C'},
{kind:'trees',a:[122,174],r:[97,116],n:22,low:0.7,s:[2.1,2.9],cols:['#3F6A2E','#4A7636','#375E28']},
{kind:'railway',a: -62,d:122,from: -190,to:190,tracks:2,bridges:[-70],platforms:[[40,150]]},
{kind:'works',a: -67,r:176,tanks:6,h:13},
{kind:'trees',a:[-100,-14],r:[200,300],n:40,low:0.5,s:[1.8,2.6],cols:['#4A6E3A','#557A42','#3F6232']},
{kind:'trees',a:[50,250],r:[134,220],n:46,low:0.4,s:[1.6,2.4],cols:['#4A7636','#5A8640','#3F6A2E']},
{kind:'houses',a:[-120,20],r:[250,372],step:22,h:[4,9],cols:['#F4F1EA','#E9E2D2','#DCD0BE','#C98A6A']},
{kind:'city',n:22,a:[40,170],r:[260,460],h:[10,26]},
{kind:'road',a:62,d:150,w:12,len:560},

{kind:'mesa',a:[-84,-37],r0:400,r:640,h:152,skirt:0.5,drop:[0.35,0.25],rock:'#6C7178',green:'#465C40'},
{kind:'ridge',a:[-41,-5],r0:400,rPeak:650,r1:860,h:146,n:14,teeth:0.1,cols:['#48643F','#5F6C66'],rock:'#747B85'},
{kind:'ridge',a:[-130,-80],r0:420,rPeak:680,r1:860,h:104,n:14,teeth:0.3,cols:['#48643F','#5C6E5C'],rock:'#747B85'},
{kind:'ridge',a:[60,170],r0:760,rPeak:900,r1:1060,h:60,n:22,teeth:0.4,cols:['#7E9AA8','#8AA4B4']}
],
style:{
seat:'#E7E7E3',seatDark:'#C4C6C2',fill:0.86,crowdMax:1450,fog:['#DCE8F0',420,1700],
grass:{light:'#6FB03B',dark:'#5D9C30',edge:'#548A2C'},mow:'bands',mowWidth:6.4,mowContrast:1.1,exitA:201,
cushion:{cols:['#1E6FB8','#F4F4F0'],len:6},
nameCell:{bg:'#1C3E34',fg:'#F4F4F0',ac:'#D9762E'},
signCells:[{text:'THE MOUNTAIN IS BEHIND YOU',bg:'#F4F4F0',fg:'#1C3E34',ac:'#D9762E'},{text:'MIND THE ACORNS',bg:'#1C3E34',fg:'#F4F4F0'}],
fans:{home:['#1E6FB8','#F4F4F0'],away:['#F2C230','#2E8B57'],homeShare:0.5,awayShare:0.12},
sponsors:['SOUTHEASTER HAIRSPRAY','CABLE CAR QUEUES','OAK BANK PICNICS','THE TRAIN TO THE BEACH'],
shirts:['#1E6FB8','#F4F4F0','#2E8B57','#F2C230','#FFFFFF','#E53935','#3F82D9','#14264A','#FB8C00','#F4F1EA','#8BC34A','#6FA8DC']
}
});

G.define({
id:'unionlawns',name:'The Union Lawns',short:'Union Lawns',country:'RSA',playsAs:'grand',capacity:22000,ambience:['big-crowd','birds'],
blurb:'One deep stand with a roof at one end, and grass for everyone else. Bring a blanket and a hat.',
ground:{apron:'#8E9A58',inner:'#A39468',outer:'#B7A47A',r:134},
deckShade:[12,24,0.66],
stands:[
{a:[-64,64],tiers:[[80.8,1.4,100,12.4],[101.5,16,106,19.4],[107.5,22.8,112.5,26.8]],seatsBy:[['#A9CDE8','#9CC4E4','#B4D4EC'],['#8FB9D8','#84AECE'],['#8FB9D8','#84AECE']],seats:['#8FB9D8'],sec:8,aisle:8,aisleCol:'#C9CCC8',front:'#E9E6DE',band:{kind:'wall',wall:'#D9D4C6'},back:'#6A6E72',high:28,inner:'#3A3D42',ends:'#6A6E72',
roof:{kind:'flat',r0:92,r1:116,y0:36,y1:30.6,n:48,col:'#54565A',under:'#6A6E74',edge:'#F1EEE6',steel:'#43474D',colR:113,colY:27}},
{a:[66,76],tiers:[[80.8,1.4,92,7]],seats:['#9CC4E4','#8FB9D8'],sec:10,aisle:10,aisleCol:'#C9CCC8',front:'#E9E6DE',back:'#8A8E92',high:7.2,ends:'#8A8E92'},
{a:[-76,-66],tiers:[[80.8,1.4,92,7]],seats:['#9CC4E4','#8FB9D8'],sec:10,aisle:10,aisleCol:'#C9CCC8',front:'#E9E6DE',back:'#8A8E92',high:7.2,ends:'#8A8E92'}
],
banks:[{a:[78,171],prof:[[79.5,0.1],[87,1.9],[95,3.9],[100,4.3],[108,0]],cols:['#6E9A45','#7AA44C','#668F40','#8A9452'],fill:0.72,rail:'#E9E6DE'},
{a:[189,282],prof:[[79.5,0.1],[87,1.9],[95,3.9],[100,4.3],[108,0]],cols:['#6E9A45','#7AA44C','#668F40','#8A9452'],fill:0.66,rail:'#E9E6DE'}],
lights:[{kind:'mast',a:[74,-74,128,-128],r:120,h:62,hw:9,hh:11}],
screen:{a:143,r:103,y:8.4,w:20,h:9.6,foot:3.6},
signs:[{a:34,r:101,y:14.2,s:1,cell:0},{a:112,r:101,y:5.6,s:0.8,cell:1},{a: -104,r:101,y:5.4,s:0.8,cell:2}],
around:[
{kind:'containers',a:180,r:80,n:4,up:2,col:'#1C2024'},

{kind:'hall',a:143,r:105.4,w:31,d:3,h:20.6,blind:true,roof:'flat',col:'#15171A',roofCol:'#15171A'},
{kind:'modelplane',a:119,r:99,y:4.2,h:8.5,turn:25},

{kind:'hall',a: -84,r:108,w:10.5,d:7,h:7.6,roof:'gable',col:'#E9E2D2',roofCol:'#6E7A86'},{kind:'hall',a: -91.5,r:108,w:10.5,d:7,h:7.6,roof:'gable',col:'#DCD2BC',roofCol:'#5C6670'},{kind:'hall',a: -99,r:108,w:10.5,d:7,h:7.6,roof:'gable',col:'#E9E2D2',roofCol:'#6E7A86'},{kind:'hall',a: -106.5,r:108,w:10.5,d:7,h:7.6,roof:'gable',col:'#DCD2BC',roofCol:'#5C6670'},
{kind:'hall',a: -114,r:108,w:10.5,d:7,h:7.6,roof:'gable',col:'#E9E2D2',roofCol:'#6E7A86'},{kind:'hall',a: -121.5,r:108,w:10.5,d:7,h:7.6,roof:'gable',col:'#DCD2BC',roofCol:'#5C6670'},{kind:'hall',a: -129,r:108,w:10.5,d:7,h:7.6,roof:'gable',col:'#E9E2D2',roofCol:'#6E7A86'},{kind:'hall',a: -136.5,r:108,w:10.5,d:7,h:7.6,roof:'gable',col:'#DCD2BC',roofCol:'#5C6670'},
{kind:'hall',a:86,r:113,w:22,d:9,h:7.4,roof:'gable',col:'#C9BFA8',roofCol:'#43474D'},{kind:'hall',a:99,r:113,w:22,d:9,h:7.4,roof:'gable',col:'#C9BFA8',roofCol:'#43474D'},{kind:'hall',a:112,r:113,w:22,d:9,h:7.4,roof:'gable',col:'#C9BFA8',roofCol:'#43474D'},

{kind:'cars',a: -146,d:138,from: -70,to:70,rows:4,gap:11},
{kind:'trees',a:[70,290],r:[122,190],n:52,low:0.45,s:[1.6,2.6],cols:['#3F5A2E','#4A6636','#36502A','#566E3C']},{kind:'trees',a:[-70,70],r:[134,210],n:18,low:0.4,s:[1.8,2.6],cols:['#3F5A2E','#4A6636','#36502A']},
{kind:'houses',a:[-180,180],r:[220,340],step:26,h:[4,7],cols:['#D9CDB4','#C9A98A','#E9E2D2','#B98A6A']},
{kind:'road',a:140,d:206,w:14,len:620},
{kind:'hills',r0:640,rPeak:860,r1:1040,h:34,cols:['#8A9470','#9AA48C']}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.7,crowdMax:1500,
grass:{light:'#86A844',dark:'#76983A',edge:'#7A8F42'},mow:'bands',mowWidth:7,mowContrast:1,exitA:12,
cushion:{cols:['#A07CD6','#F4F4F0'],len:6},
nameCell:{bg:'#1E1033',fg:'#F4F4F0',ac:'#A07CD6'},
signCells:[{text:'BLANKETS ON THE GRASS PLEASE',bg:'#A07CD6',fg:'#1E1033',ac:'#F4F4F0'},{text:'THE STORM USUALLY COMES AT FOUR',bg:'#1E1033',fg:'#F4F4F0'}],
fans:{home:['#A07CD6','#1E1033'],away:['#F2C230','#2E8B57'],homeShare:0.16,awayShare:0.06},
sponsors:['COOL BOX HIRE','PICNIC BLANKETS','FARM STALL BISCUITS','HAIL NETS FOR CARS'],
shirts:['#A07CD6','#F4F4F0','#3E8E41','#F2C230','#FFFFFF','#E53935','#3F82D9','#1E1033','#FB8C00','#F4F1EA','#8BC34A','#6FA8DC']
}
});
})(window.TC=window.TC||{});
