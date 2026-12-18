




(function(TC){
'use strict';
if(!TC.GroundKit)return;
var G=TC.GroundKit;



G.define({
id:'gasholder',name:'The Gasholder Ground',short:'Gasholder',country:'ENG',playsAs:'grand',capacity:27000,ambience:['big-crowd','pa'],
blurb:'One white arch over the long stand, a brick pavilion at the other end, and an old gasholder next door with flats built inside it.',
ground:{apron:'#6E8A50',inner:'#8C9088',outer:'#6A7A58',r:134},
deckShade:[19,30,0.82],
stands:[
{a:[-72,29],tiers:[[80.8,1.6,97,9],[98,12,108,17.6],[108.6,20.4,117,26]],seats:['#FFFFFF','#EEF3F5','#F7FAFA'],sec:9,aisle:8,aisleCol:'#D4DADA',front:'#F0EFEA',bands:[{kind:'glass',wall:'#3A434A'},{kind:'wall',wall:'#E4E6E4'}],back:'#C9CCC8',backR:121,high:27,inner:'#7C868A',ends:'#DDDFDB',
roof:{kind:'arch',r0:99,r1:122,y:15,rise:20.5,yb:28.6,foot:20,bay:8.4,w:1.7,col:'#ECEDEA',under:'#CBD0D0',steel:'#F6F6F2',glow:'#F2F4FF'}},
{a:[31,76],tiers:[[80.8,1.6,105,11.4]],seats:['#FFFFFF','#F2F6F7'],sec:11,aisle:7.5,aisleCol:'#DDE3E2',front:'#F0EFEA',back:'#B9BCB6',high:12.4,inner:'#AEB6B6',ends:'#D4D6D0'},
{a:[79,106],tiers:[[80.8,1.6,98,9],[99,12,109,17.4]],seats:['#FFFFFF','#EEF3F5'],sec:9,aisle:8,aisleCol:'#D4DADA',front:'#F0EFEA',band:{kind:'glass',wall:'#D9DBD6'},back:'#C9C2B4',high:19,inner:'#8A9294',ends:'#DDDFDB'},
{a:[109,136],tiers:[[80.8,1.6,98,9],[99,12,109,17.4]],seats:['#FFFFFF','#EEF3F5'],sec:9,aisle:8,aisleCol:'#D4DADA',front:'#F0EFEA',band:{kind:'glass',wall:'#D9DBD6'},back:'#C9C2B4',high:19,inner:'#8A9294',ends:'#DDDFDB'},
{a:[139,160],tiers:[[80.8,1.6,93,7.6]],seats:['#FFFFFF'],sec:8,aisle:8,aisleCol:'#D4DADA',front:'#F0EFEA',back:'#9C5240',high:8.6,ends:'#B05A44'},
{a:[200,214],tiers:[[80.8,1.6,93,7.6]],seats:['#FFFFFF'],sec:8,aisle:8,aisleCol:'#D4DADA',front:'#F0EFEA',back:'#9C5240',high:8.6,ends:'#B05A44'},
{a:[-143,-75],tiers:[[80.8,1.6,105,11.4]],seats:['#FFFFFF','#F2F6F7'],sec:11,aisle:7.5,aisleCol:'#DDE3E2',front:'#F0EFEA',back:'#B9BCB6',high:12.4,inner:'#AEB6B6',ends:'#D4D6D0'}
],
blocks:[
{a:180,r:90,w:46,d:12,y0:1,floors:4,fh:4.3,wall:'#A4523C',rail:'#EFE6D2',top:'flat',roofCol:'#7C4434',dressing:true},
{a:162.6,r:92,w:9,d:11,y0:1,floors:5,fh:4.4,wall:'#9A4A36',rail:'#E8DCC0',top:'points',points:1,peakCol:'#8A4032',roofCol:'#7C4434'},
{a:197.4,r:92,w:9,d:11,y0:1,floors:5,fh:4.4,wall:'#9A4A36',rail:'#E8DCC0',top:'points',points:1,peakCol:'#8A4032',roofCol:'#7C4434'}
],
lights:[{kind:'mast',a:[42,-78,122,-140],r:120,h:60,hw:11,hh:8}],
screen:{a:70,r:107,y:17,w:15,h:8,foot:8},
signs:[{a:180,r:83.6,y:19.4,s:1.1,cell:0},{a:108,r:100,y:19.6,s:0.8,cell:1},{a: -110,r:105,y:13.4,s:0.8,cell:2}],
around:[

{kind:'gasholder',a:51,r:158,R:25,h:41,n:22,rings:4,col:'#6F9284',flats:{R:8.4,h:[35,28,32],cols:['#C9B79A','#BDA888','#D2C4AA']}},
{kind:'city',n:12,a:[-74,-34],r:[300,420],h:[72,128],cols:['#8FA6B4','#7E96A6','#A9BAC2','#6E8798']},
{kind:'city',n:5,a:[-22,4],r:[320,430],h:[54,86],cols:['#8FA6B4','#9FB0BA','#B8A690']},
{kind:'trees',a:[32,140],r:[124,150],n:34,low:0.6,s:[1.8,2.5],cols:['#4E7A3A','#5C8844','#436C32']},
{kind:'trees',a:[142,286],r:[126,168],n:40,low:0.5,s:[1.8,2.5],cols:['#4E7A3A','#5C8844','#436C32']},
{kind:'flats',a:82,d:192,from: -60,to:150,w:34,gap:8,h:[17,22],cols:['#8C5442','#9A6048','#7E4C3C']},
{kind:'flats',a:128,d:190,from: -120,to:120,w:34,gap:8,h:[16,21],cols:['#8C5442','#9A6048','#7E4C3C']},
{kind:'flats',a: -100,d:190,from: -130,to:130,w:34,gap:8,h:[17,24],cols:['#8C5442','#9A6048','#A88A6A']},
{kind:'houses',a:[150,230],r:[190,320],step:21,h:[8,12],cols:['#A67C60','#8C5442','#C9B79A']},
{kind:'road',a:176,d:150,w:14,len:620},
{kind:'city',n:26,a:[60,250],r:[330,520],h:[16,60]}
],
style:{
seat:'#9FC0C8',seatDark:'#7C9DA8',fill:0.62,
grass:{light:'#66A844',dark:'#549238',edge:'#4A8632'},mow:'diamond',mowWidth:6,mowContrast:1.15,exitA:180,
cushion:{cols:['#0151DE','#F4F4F0'],len:6},
nameCell:{bg:'#0A1428',fg:'#F4F4F0',ac:'#D1AB3E'},
signCells:[{text:'THERE IS NO GAS IN IT NOW',bg:'#F4F4F0',fg:'#0A1428',ac:'#0151DE'},{text:'PLEASE RETURN YOUR CUP',bg:'#0151DE',fg:'#F4F4F0'}],
fans:{home:['#0151DE','#D1AB3E'],away:['#C8102E','#F4F1EA'],homeShare:0.34,awayShare:0.1},
sponsors:['SOUTH BANK SANDWICHES','FLATS WITH A FRAME','THE NUMBER 36 BUS','PIE AND A PINT GLASS'],
shirts:['#0151DE','#F4F4F0','#14264A','#C8102E','#8FA6B4','#D1AB3E','#F4F1EA','#3F82D9','#E53935','#6A7A8A','#43A047','#FFFFFF']
}
});


G.define({
id:'viaductground',name:'The Viaduct Ground',short:'Viaduct Ground',country:'ENG',playsAs:'docks',capacity:18000,ambience:['big-crowd','pa'],
blurb:'A green glass building cut like a gemstone, with four streets of brick houses looking over the wall. The neighbours have seen every Test for free.',
ground:{apron:'#6E8A50',inner:'#8C9088',outer:'#6A7A58',r:130},
stands:[
{a:[14,64],tiers:[[80.8,1.6,96,8.2]],seats:['#FFFFFF','#EAF1F8'],sec:8.3,aisle:8.3,aisleCol:'#C9CED2',front:'#E4E6E6',back:'#9A9E9E',high:9,inner:'#5A646C',ends:'#B9BEC0'},
{a:[70,122],tiers:[[80.8,1.6,93,7],[94,10,101,13.8]],seats:['#FFFFFF','#EAF1F8'],sec:8.7,aisle:8.7,aisleCol:'#C9CED2',front:'#E4E6E6',band:{kind:'glass',wall:'#D8DCDC'},back:'#9A9E9E',high:14.6,inner:'#5A646C',ends:'#B9BEC0'},
{a:[-122,-52],tiers:[[80.8,1.6,96,8.2]],seats:['#FFFFFF','#EAF1F8'],sec:8.75,aisle:8.75,aisleCol:'#C9CED2',front:'#E4E6E6',back:'#9A9E9E',high:9,inner:'#5A646C',ends:'#B9BEC0'},

{a:[134,226],tiers:[[80.8,1.6,95,8],[96,12,108,19]],seats:['#FFFFFF','#EAF1F8'],sec:9.2,aisle:9.2,aisleCol:'#C9CED2',front:'#E4E6E6',band:{kind:'glass',wall:'#D8DCDC'},back:'#B9BEC0',high:20,inner:'#5A646C',ends:'#D8DCDC',
roof:{kind:'flat',r0:88,r1:113,y0:27,y1:24.6,n:24,col:'#F1F2F0',under:'#8E969A',edge:'#FFFFFF',steel:'#C9CED2',colR:109,colY:19.6}}
],
lights:[{kind:'mast',a:[34,-48,128,-128],r:116,h:54,hw:9,hh:9}],
screen:{a:67,r:96,y:10,w:14,h:7.6,foot:0},
signs:[{a:180,r:95.4,y:10,s:1,cell:0},{a:96,r:93.4,y:8.6,s:0.7,cell:1},{a: -86,r:97.4,y:10,s:0.8,cell:2}],
around:[
{kind:'gem',a: -24.5,r:85,w:44,d:15,h:21,floors:5,n:9,cols:['#3F6F62','#9CC3B4','#5C8F80']},
{kind:'containers',a:0,r:80,n:3,up:3,col:'#15171A'},

{kind:'tenement',a:15,r:122,w:74,d:10,h:8.4,floors:3,turn:8,col:'#96523C',roofCol:'#5C5F66'},{kind:'tenement',a:52,r:126,w:82,d:10,h:8.4,floors:3,turn: -6,col:'#8C4A36',roofCol:'#54575E'},
{kind:'tenement',a:25,r:152,w:88,d:10,h:8.4,floors:3,turn:8,col:'#A05A42',roofCol:'#5C5F66'},{kind:'tenement',a:88,r:128,w:78,d:10,h:8.4,floors:3,turn:4,col:'#96523C',roofCol:'#5C5F66'},
{kind:'tenement',a: -66,r:126,w:84,d:10,h:8.4,floors:3,turn:6,col:'#8C4A36',roofCol:'#54575E'},{kind:'tenement',a: -102,r:126,w:80,d:10,h:8.4,floors:3,turn: -4,col:'#96523C',roofCol:'#5C5F66'},
{kind:'tenement',a: -10,r:148,w:80,d:10,h:8.4,floors:3,turn: -4,col:'#A05A42',roofCol:'#5C5F66'},
{kind:'field',a:180,r:178,w:62,l:100,col:'#5E9A3E',edge:'#8C9088'},{kind:'posts',a:180,r:178,l:92,turn:0},
{kind:'houses',a:[-130,130],r:[170,330],step:19,h:[7,11],cols:['#96523C','#A05A42','#8C4A36','#B0705A']},
{kind:'trees',a:[-130,130],r:[132,240],n:34,low:0.5,s:[1.3,2.1],cols:['#4E7A3A','#5C8844','#436C32']},
{kind:'hills',r0:520,rPeak:720,r1:900,h:44,cols:['#6E8A5C','#7C9868']}
],
style:{
seat:'#2E6FB0',seatDark:'#22588E',fill:0.56,
grass:{light:'#78A648',dark:'#66943C',edge:'#5A8634'},mow:'bands',mowWidth:6,mowContrast:1.15,exitA: -24,
cushion:{cols:['#141414','#C8F03C'],len:6},
nameCell:{bg:'#141414',fg:'#C8F03C',ac:'#F4F4F0'},
signCells:[{text:'PLUG SOCKETS UNDER ROW C',bg:'#F4F4F0',fg:'#141414',ac:'#2E6FB0'},{text:'TEA TENT BEHIND ROW A',bg:'#2E6FB0',fg:'#F4F4F0'}],
fans:{home:['#6E45B8','#C8F03C'],away:['#F4F1EA','#C8102E'],homeShare:0.3,awayShare:0.1},
sponsors:['PUDDINGS WITH GRAVY','SLATES AND GUTTERS','STRONG TEA CO.','FLAT CAPS, ALL SIZES'],
shirts:['#F4F4F0','#2E6FB0','#14264A','#C8F03C','#8E969A','#F4F1EA','#6A7A8A','#C8102E','#FFFFFF','#141414','#3F82D9','#D8D2C6']
}
});


G.define({
id:'millground',name:'The Mill Ground',short:'Mill Ground',country:'ENG',playsAs:'docks',capacity:26000,ambience:['big-crowd','pa'],
blurb:'An old brick pavilion between a long red box on legs and a hotel with a view of both ends. Some guests came for one night in spring and are still here.',
ground:{apron:'#6E8A50',inner:'#8C9088',outer:'#7A8278',r:132},
stands:[
{a:[-46,-11],tiers:[[80.8,1.6,93,7.6]],seats:['#D8D8D4','#E6E6E2'],sec:9,aisle:9,aisleCol:'#B4B8B8',front:'#F1F2F0',back:'#9A9E9E',high:8.4,inner:'#5A6064',ends:'#C9CCCA'},
{a:[11,44],tiers:[[80.8,1.6,92,7]],seats:['#D8D8D4','#E6E6E2'],sec:8.25,aisle:8.25,aisleCol:'#B4B8B8',front:'#F1F2F0',back:'#9A9E9E',high:7.8,inner:'#5A6064',ends:'#C9CCCA'},
{a:[52,112],tiers:[[80.8,1.6,94,8],[95,11.4,106,18]],seats:['#D8D8D4','#C2322E','#E6E6E2','#D8D8D4'],sec:8.57,aisle:8.57,aisleCol:'#B4B8B8',front:'#F1F2F0',band:{kind:'glass',wall:'#F1F2F0'},back:'#9A9E9E',high:19,inner:'#5A6064',ends:'#C9CCCA'},

{a:[-112,-56],tiers:[[82,2,112,25]],seats:['#3A6FA8','#4478B0'],sec:7.2,aisle:7.2,aisleCol:'#C9CCCC',front:'#5A6064',back:'#8E9496',high:26,inner:'#8E9496',ends:'#8E9496'},
{a:[120,152],tiers:[[80.8,1.6,94,8]],seats:['#D8D8D4','#E6E6E2'],sec:8,aisle:8,aisleCol:'#B4B8B8',front:'#F1F2F0',back:'#9A9E9E',high:8.8,inner:'#5A6064',ends:'#C9CCCA'},
{a:[-152,-120],tiers:[[80.8,1.6,94,8]],seats:['#D8D8D4','#E6E6E2'],sec:8,aisle:8,aisleCol:'#B4B8B8',front:'#F1F2F0',back:'#9A9E9E',high:8.8,inner:'#5A6064',ends:'#C9CCCA'}
],
blocks:[

{a:0,r:87,w:31,d:12,y0:1,floors:4,fh:4.1,wall:'#9A4A38',rail:'#F1F2F0',top:'flat',roofCol:'#C9CCCA',dressing:true},

{a:24.5,r:99,w:36,d:14,y0:1,floors:5,fh:4.1,wall:'#DDE0E0',rail:'#C2322E',top:'flat',roofCol:'#C2322E'},
{a:180,r:88,w:44,d:12,y0:1,floors:2,fh:4.3,wall:'#D9DCDC',rail:'#1E2226',top:'flat',roofCol:'#C2322E'}
],
lights:[{kind:'mast',a:[28,-32,116,-117,156,-156],r:118,h:56,hw:10,hh:8}],
screen:{a: -116,r:98,y:12,w:15,h:8,foot:0},
signs:[{a:180,r:85.8,y:10.6,s:1,cell:0},{a:86,r:94.4,y:9.6,s:0.8,cell:1},{a: -134,r:95.8,y:10,s:0.8,cell:2}],
around:[
{kind:'cupolas',a:0,r:87.2,x:[-12.4,12.4],y:12.4,h:8.4,w:4.4,col:'#9A4A38',dome:'#E9E6DC'},
{kind:'redbox',a: -23.5,r:96.5,w:42,d:14,y:8.4,h:12,rows:2,col:'#C2322E',glass:'#1E2226'},
{kind:'railway',a: -90,d:150,tracks:2,len:420,train:{s: -60,cars:3,cols:['#F2C42E','#6A7A8A']},platforms:[[-20,40]]},
{kind:'cars',a:130,d:146,from: -34,to:34,rows:3},{kind:'cars',a:62,d:144,from: -26,to:30,rows:3},
{kind:'trees',a:[-180,180],r:[124,200],n:42,low:0.5,s:[1.3,2],cols:['#4E7A3A','#5C8844','#436C32']},
{kind:'houses',a:[100,260],r:[190,340],step:20,h:[7,11],cols:['#A4523C','#96523C','#B0705A']},
{kind:'hall',a:52,r:250,w:80,d:30,h:26,roof:'flat',col:'#A4523C',roofCol:'#7A4030'},
{kind:'city',n:18,a:[-70,40],r:[420,620],h:[40,150],cols:['#8FA3B2','#A9B8C2','#7C90A0','#A4523C']}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.52,
grass:{light:'#78AC40',dark:'#689C36',edge:'#5C8C32'},mow:'bands',mowWidth:6,mowContrast:1.15,exitA:180,
cushion:{cols:['#141414','#C2322E'],len:6},
nameCell:{bg:'#C2322E',fg:'#F4F4F0',ac:'#1E2226'},
signCells:[{text:'NO WASHING ON HOTEL BALCONIES',bg:'#F4F4F0',fg:'#1E2226',ac:'#C2322E'},{text:'LAST TRAM AT HALF PAST ELEVEN',bg:'#F2C42E',fg:'#1E2226'}],
fans:{home:['#C2322E','#1E2226'],away:['#3F82D9','#F4F1EA'],homeShare:0.34,awayShare:0.1},
sponsors:['COTTON MILL FLATS','CHIPS AND CURRY SAUCE','WATERPROOFS LTD','TWO FOR ONE PRINTERS'],
shirts:['#C2322E','#F4F4F0','#1E2226','#14264A','#8E969A','#F4F1EA','#3F82D9','#6A7A8A','#FFFFFF','#E8B83A','#D8D2C6','#43A047']
}
});


G.define({
id:'forestground',name:'The Forest Ground',short:'Forest Ground',country:'ENG',playsAs:'westville',lit:true,capacity:17500,ambience:['big-crowd','pa'],
blurb:'A stand folded like a paper fan, a tower block with a ship\'s bridge on top and a brown pavilion older than both. The forest in the name is now mostly car parks.',
ground:{apron:'#6E8A50',inner:'#9A9E98',outer:'#7A8278',r:130},
stands:[
{a:[13,50],tiers:[[80.8,1.6,98,10.4]],seats:['#FFFFFF','#E4ECF4'],sec:7.4,aisle:7.4,aisleCol:'#C9CED2',front:'#F1F1EE',back:'#C9CFC8',high:11,inner:'#6A7470',ends:'#C9CFC8'},
{a:[64,112],tiers:[[80.8,1.6,94,8],[95,11,104,16.4]],seats:['#FFFFFF','#E4ECF4'],sec:8,aisle:8,aisleCol:'#C9CED2',front:'#F1F1EE',band:{kind:'glass',wall:'#F1F1EE'},back:'#B9BEBA',high:17.4,inner:'#6A7470',ends:'#D8DCDA',roof:{kind:'flat',r0:89,r1:107,y0:23,y1:21.4,n:18,col:'#E4E8E8',under:'#9AA2A4',edge:'#FFFFFF',steel:'#D8DCDA',colR:103,colY:16.8}},
{a:[-58,-13],tiers:[[80.8,1.6,95,8.6]],seats:['#FFFFFF','#E4ECF4'],sec:7.5,aisle:7.5,aisleCol:'#C9CED2',front:'#F1F1EE',back:'#B9BEBA',high:9.4,inner:'#6A7470',ends:'#D8DCDA'},
{a:[-118,-76],tiers:[[80.8,1.6,95,8.6]],seats:['#FFFFFF','#E4ECF4'],sec:7,aisle:7,aisleCol:'#C9CED2',front:'#F1F1EE',back:'#B9BEBA',high:9.4,inner:'#6A7470',ends:'#D8DCDA'}
],
blocks:[

{a:180,r:86,w:44,d:12,y0:1,floors:3,fh:4.2,wall:'#8A5A3C',rail:'#F1F1EE',top:'points',points:2,peakCol:'#9C4A38',roofCol:'#9C4A38',dressing:true}
],
lights:[{kind:'mast',a:[56,-66,124,-128],r:116,h:52,hw:10,hh:8}],
screen:{a: -67,r:95,y:10,w:17,h:9,foot:0},
signs:[{a:180,r:83.8,y:14.2,s:1,cell:0},{a:88,r:94.4,y:9.4,s:0.8,cell:1},{a: -97,r:80.2,y:3,s:0.7,cell:2}],
around:[
{kind:'containers',a:0,r:80,n:3,up:3,col:'#15171A'},
{kind:'finwall',a:32,r:103,w:62,y:10.4,h:[7,14],n:14,col:'#C9CFC8',tower:'#23272B'},

{kind:'hall',a:142,r:96,w:24,d:14,h:24,roof:'barrel',col:'#F1F1EE',roofCol:'#D8DCDA'},
{kind:'tenement',a: -24,r:124,w:80,d:10,h:8.4,floors:3,turn:4,col:'#B0705A',roofCol:'#9C4A38'},{kind:'tenement',a: -62,r:130,w:70,d:10,h:8.4,floors:3,turn: -4,col:'#A4604A',roofCol:'#9C4A38'},
{kind:'houses',a:[-180,180],r:[150,330],step:18,h:[7,11],cols:['#A4604A','#96523C','#B0705A','#C9B8A0']},
{kind:'trees',a:[-180,180],r:[124,210],n:44,low:0.5,s:[1.3,2.1],cols:['#4E7A3A','#5C8844','#436C32']},
{kind:'water',a:90,d:330,far:400,len:700,cols:['#6E8A98','#5E7C8C','#54707E']},
{kind:'road',a: -90,d:128,w:12,len:480}
],
style:{
seat:'#C9D2DA',seatDark:'#A4AEB8',fill:0.56,
grass:{light:'#86B24C',dark:'#76A040',edge:'#668E38'},mow:'bands',mowWidth:6,mowContrast:1.1,exitA:180,
cushion:{cols:['#1E6A44','#F4F4F0'],len:6},
nameCell:{bg:'#1E4A34',fg:'#F4F4F0',ac:'#E8B83A'},
signCells:[{text:'SWING BOWLERS ENTER HERE',bg:'#F4F4F0',fg:'#1E4A34',ac:'#9C4A38'},{text:'TREES WANTED. ASK AT THE GATE',bg:'#1E4A34',fg:'#F4F4F0'}],
fans:{home:['#1E6A44','#E8B83A'],away:['#3F82D9','#F4F1EA'],homeShare:0.32,awayShare:0.1},
sponsors:['LACE AND BOBBINS','CANAL BOAT CAFE','BICYCLE BELLS LTD','MUSHY PEAS AND MINT'],
shirts:['#1E6A44','#F4F4F0','#E8B83A','#14264A','#8E969A','#F4F1EA','#3F82D9','#6A7A8A','#FFFFFF','#C8102E','#D8D2C6','#222222']
}
});


G.define({
id:'pierground',name:'The Pier Ground',short:'Pier Ground',country:'ENG',playsAs:'westville',lit:true,capacity:20000,ambience:['big-crowd','birds'],
blurb:'White tent points, two matching stands and woods on every side. The pier is eight miles away, so allow time for the walk.',
ground:{apron:'#6E8A50',inner:'#9A9E98',outer:'#5E7E48',r:130},
stands:[
{a:[17,62],tiers:[[80.8,1.6,93,7.6],[94,10.6,103,15.6]],seats:['#E4ECF4','#FFFFFF'],sec:7.5,aisle:7.5,aisleCol:'#C9CED2',front:'#F1F2F0',band:{kind:'glass',wall:'#F1F2F0'},back:'#C9CDD0',high:16.6,inner:'#6A7470',ends:'#D8DCDA',roof:{kind:'flat',r0:87,r1:107,y0:23,y1:20.8,n:18,col:'#F7F7F5',under:'#A9B0B2',edge:'#FFFFFF',steel:'#D8DCDA',colR:102,colY:16}},
{a:[-62,-17],tiers:[[80.8,1.6,93,7.6],[94,10.6,103,15.6]],seats:['#E4ECF4','#FFFFFF'],sec:7.5,aisle:7.5,aisleCol:'#C9CED2',front:'#F1F2F0',band:{kind:'glass',wall:'#F1F2F0'},back:'#C9CDD0',high:16.6,inner:'#6A7470',ends:'#D8DCDA',roof:{kind:'flat',r0:87,r1:107,y0:23,y1:20.8,n:18,col:'#F7F7F5',under:'#A9B0B2',edge:'#FFFFFF',steel:'#D8DCDA',colR:102,colY:16}},
{a:[70,148],tiers:[[80.8,1.6,90,5.6]],seats:['#E4ECF4'],sec:7.8,aisle:7.8,aisleCol:'#C9CED2',front:'#F1F2F0',back:'#C9CDD0',high:6.2,ends:'#D8DCDA'},
{a:[-148,-70],tiers:[[80.8,1.6,90,5.6]],seats:['#E4ECF4'],sec:7.8,aisle:7.8,aisleCol:'#C9CED2',front:'#F1F2F0',back:'#C9CDD0',high:6.2,ends:'#D8DCDA'}
],
roofs:[{a:[-15.4,15.4],kind:'peaks',r0:83,r1:101,y:13.6,yb:12.8,peak:7.4,bay:5.2,legY:0}],
blocks:[{a:0,r:88,w:46,d:12,y0:1,floors:3,fh:3.9,wall:'#E9ECEA',rail:'#F7F7F5',top:'flat',roofCol:'#D8DCDA',dressing:true},

{a:180,r:89,w:44,d:14,y0:1,floors:4,fh:3.9,wall:'#C9BDA8',rail:'#E9ECEA',top:'flat',roofCol:'#3A4046'},{a:154,r:89,w:36,d:14,y0:1,floors:4,fh:3.9,wall:'#C9BDA8',rail:'#E9ECEA',top:'flat',roofCol:'#3A4046'},{a: -154,r:89,w:36,d:14,y0:1,floors:4,fh:3.9,wall:'#C9BDA8',rail:'#E9ECEA',top:'flat',roofCol:'#3A4046'}],
lights:[{kind:'mast',a:[66,-66,132,-132],r:116,h:50,hw:10,hh:7}],
screen:{a:68,r:104,y:9,w:15,h:8,foot:0},
signs:[{a:180,r:86.8,y:17.6,s:1,cell:0},{a:40,r:93.4,y:9.1,s:0.8,cell:1},{a: -40,r:93.4,y:9.1,s:0.8,cell:2}],
around:[
{kind:'trees',a:[-150,150],r:[118,190],n:170,low:0.5,s:[1.8,2.9],cols:['#3C5C2F','#466A38','#345228','#527A42']},
{kind:'ridge',a:[-160,160],r0:190,rPeak:290,r1:400,h:40,n:44,teeth:0.24,cols:['#466A38','#527A42']},
{kind:'water',a:128,d:210,far:250,len:70,cols:['#6E98A8','#5E889C','#547C90']},
{kind:'field',a:180,r:190,w:100,l:120,col:'#7CB04A',edge:'#5E7E48'},{kind:'cars',a: -90,d:124,from: -40,to:40,rows:3}
],
style:{
seat:'#B9C6D4',seatDark:'#94A2B2',fill:0.56,
grass:{light:'#7EB444',dark:'#6FA535',edge:'#629232'},mow:'bands',mowWidth:6,mowContrast:1.1,exitA:0,
cushion:{cols:['#8EE000','#14264A'],len:6},
nameCell:{bg:'#14264A',fg:'#F4F4F0',ac:'#8EE000'},
signCells:[{text:'BREAKFAST ENDS AT TEN SHARP',bg:'#F4F4F0',fg:'#14264A',ac:'#C8102E'},{text:'THE PIER IS EIGHT MILES SOUTH',bg:'#8EE000',fg:'#14264A'}],
fans:{home:['#8EE000','#14264A'],away:['#C8102E','#F4F1EA'],homeShare:0.32,awayShare:0.1},
sponsors:['ROPE AND ANCHOR INN','GOLF BALLS FOUND AND SOLD','ICE CREAM ON STICKS','FERRY TICKETS'],
shirts:['#8EE000','#14264A','#F4F4F0','#FFFFFF','#8E969A','#F4F1EA','#3F82D9','#C8102E','#6A7A8A','#E8B83A','#D8D2C6','#43A047']
}
});
})(window.TC=window.TC||{});
