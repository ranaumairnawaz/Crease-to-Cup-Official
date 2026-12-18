




(function(TC){
'use strict';
if(!TC.GroundKit)return;
var G=TC.GroundKit;


G.define({
id:'gardenoval',name:'The Garden Oval',short:'Garden Oval',country:'AUS',playsAs:'westville',lit:true,capacity:48000,ambience:['big-crowd','birds'],
blurb:'An old black scoreboard on a grass hill, worked by hand, with fig trees and two church spires behind it. White shells over everybody else.',
ground:{apron:'#7E8A5C',inner:'#8E927C',outer:'#6C8250',r:136},
stands:[
{a:[36,126],tiers:[[80.8,1.8,98,9.8],[99.4,14,121,27.4]],seats:['#FFFFFF','#E8EAEC','#F6F0EE'],sec:12,aisle:9,aisleCol:'#C4C6C4',front:'#8E2E2E',band:{kind:'glass'},back:'#D4D0C6',high:29.4,inner:'#5E6468',ends:'#D4D0C6',floors:3,floorCol:'#8E959A'},
{a:[134,197],tiers:[[80.8,1.8,98,9.8],[99.4,14,121,27.4]],seats:['#FFFFFF','#E8EAEC','#F6F0EE'],sec:12,aisle:9,aisleCol:'#C4C6C4',front:'#8E2E2E',band:{kind:'glass'},back:'#D4D0C6',high:29.4,inner:'#5E6468',ends:'#D4D0C6',floors:3,floorCol:'#8E959A'},
{a:[-151,-41],tiers:[[80.8,1.8,98,9.8],[99.4,14,119,25.6]],seats:['#FFFFFF','#E8EAEC','#F6F0EE'],sec:12,aisle:9,aisleCol:'#C4C6C4',front:'#8E2E2E',band:{kind:'wall',wall:'#D9D2C4'},back:'#B8684A',high:27.4,inner:'#5E6468',ends:'#D4D0C6',floors:2,floorCol:'#E4DCCA'},
{a:[-36,31],tiers:[[80.8,1,86.6,3]],seats:['#FFFFFF'],sec:8,aisle:8,aisleCol:'#C4C6C4',front:'#8E2E2E',back:'#D4D0C6',high:3.2,ends:'#D4D0C6'}
],
roofs:[
{a:[36,126],kind:'shells',n:5,r0:92,r1:128,y0:37,y1:36,bulge:5,foot:27},
{a:[133,198],kind:'shells',n:1,r0:89,r1:130,y0:38,y1:35,bulge:10,foot:27},
{a:[-151,-41],kind:'shells',n:6,r0:93,r1:126,y0:35,y1:34,bulge:4.6,foot:25}
],
banks:[{a:[-36,31],prof:[[86.8,3],[94,4.2],[104,6.4],[110,6.8],[120,0]],cols:['#7E9A48','#8AA452','#8EA458','#7C9450'],fill:0.7}],
lights:[{kind:'mast',a:[39,-44,129,-153],r:127,h:64,hw:11,hh:10}],
screen:{a: -25.5,r:106,y:9.4,w:17,h:9.4,foot:5.6},
signs:[{a:165,r:98.8,y:12,s:1.2,cell:0},{a:80,r:98.8,y:12,s:0.8,cell:1},{a: -96,r:98.8,y:12,s:0.8,cell:2}],
around:[
{kind:'oldboard',a: -12.5,r:107,y:6.2,w:24,h:10},

{kind:'trees',a:[-40,36],r:[119,132],n:24,low:0.75,s:[2.5,3.1],cols:['#26452A','#2F5232','#213D25']},
{kind:'trees',a:[-38,34],r:[136,160],n:18,low:0.5,s:[2.8,3.4],cols:['#26452A','#2F5232','#213D25']},
{kind:'church',a:14,r:212,h:62,towers:2,col:'#A88E6E'},{kind:'church',a: -2.5,r:220,h:44,towers:1,col:'#9A8468'},
{kind:'trees',a:[40,320],r:[138,250],n:60,low:0.4,s:[1.7,2.6],cols:['#4A7636','#5A8640','#3F6A2E']},
{kind:'field',a: -112,r:172,w:44,l:74,turn:20,col:'#3F7E5A',edge:'#4E8A44'},{kind:'field',a: -82,r:176,w:42,l:44,col:'#6FAE4A',edge:'#4E7E3C'},
{kind:'water',a:172,d:222,far:290,shore:'#7E8A5C',shoreW:16,cols:['#5E7E86','#56767E','#6A8A90'],night:['#1C2A36','#182532','#20303C']},
{kind:'city',n:40,a:[134,212],r:[320,520],h:[26,92]},
{kind:'houses',a:[-30,60],r:[280,360],step:24,h:[4,8],cols:['#E9E2D2','#DCD0BE','#C98A6A','#F1ECE2']},
{kind:'road',a:60,d:168,w:14,len:640},
{kind:'ridge',a:[60,170],r0:820,rPeak:960,r1:1120,h:74,n:22,teeth:0.3,cols:['#7E94A0','#8AA0AE']}
],
style:{
seat:'#A84444',seatDark:'#7C3434',fill:0.88,crowdMax:1500,
grass:{light:'#58A046',dark:'#478C38',edge:'#4B8F3C'},mow:'bands',mowWidth:3.6,mowContrast:0.8,exitA: -96,
cushion:{cols:['#1E5AA8','#F4F4F0','#F2C230'],len:6},
nameCell:{bg:'#23383E',fg:'#F4F4F0',ac:'#F2C230'},
signCells:[{text:'THE CLOCK IS RIGHT',bg:'#F4F4F0',fg:'#23383E',ac:'#C8342A'},{text:'NO SITTING UNDER THE FIGS',bg:'#23383E',fg:'#F4F4F0'}],
fans:{home:['#1E5AA8','#F2C230'],away:['#C8342A','#F4F4F0'],homeShare:0.45,awayShare:0.14},
sponsors:['DRY SPELL GARDEN HOSES','TWENTY MINUTE CITY','PIE FLOATER WAGON','FIG TREE SHADE CO.'],
shirts:['#1E5AA8','#F2C230','#F4F4F0','#C8342A','#FFFFFF','#2E8B57','#3F82D9','#14264A','#FB8C00','#F4F1EA','#8BC34A','#6FA8DC']
}
});

G.define({
id:'avonlanding',name:'Avon Landing',short:'Avon Landing',country:'NZL',playsAs:'docks',capacity:18000,ambience:['big-crowd','birds'],
blurb:'No stands, only one long grass bank in the middle of a park, and five white tents over the players. Six thin masts do the nights.',
ground:{apron:'#7FA046',inner:'#86A44C',outer:'#6E9244',r:138},
banks:[
{a:[-22,172],prof:[[79.6,0.1],[87,1.9],[96,4.2],[102,5],[113,0]],cols:['#7FA046','#76983F','#86A84C','#7A9C44'],fill:0.72,rail:'#23402E'},
{a:[188,290],prof:[[79.6,0.1],[87,1.9],[96,4.2],[102,5],[113,0]],cols:['#7FA046','#76983F','#86A84C','#7A9C44'],fill:0.66,rail:'#23402E'}
],
lights:[{kind:'mast',a:[-40,8.5,45,118,190,-118],r:118,h:58,hw:8,hh:8}],
screen:{a:152,r:106,y:7,w:15,h:8.6,foot:3},
signs:[{a:62,r:101,y:6.6,s:0.8,cell:1},{a:110,r:101,y:6.6,s:0.8,cell:2},{a:205,r:101,y:6.6,s:1,cell:0}],
around:[
{kind:'tentclub',a:[-66,-25],r:81,n:5,h:13.4},
{kind:'containers',a:0,r:80,n:4,up:2,col:'#191C1E'},{kind:'containers',a:180,r:80,n:4,up:2,col:'#191C1E'},
{kind:'hall',a: -17,r:92,w:10,d:6,h:4,roof:'flat',col:'#5A6064',roofCol:'#7A8084'},{kind:'hall',a:13,r:118,w:18,d:9,h:5,roof:'gable',col:'#F1F0EA',roofCol:'#E4E6E4'},
{kind:'hall',a: -82,r:92,w:24,d:14,h:5,roof:'gable',col:'#F4F4F0',roofCol:'#EDEEEC'},
{kind:'tents',a:[66,96],r:99.5,n:10,w:5,y:4.6,cols:['#F7F7F4']},

{kind:'trees',tree:'pine',a:[-78,-14],r:[118,126],n:40,low:0.5,s:[1.9,2.4],cols:['#5F7F3E','#557438','#6A8A44']},
{kind:'trees',a:[10,170],r:[120,170],n:44,low:0.45,s:[2.1,3],cols:['#2F4F2E','#3A5C34','#456A3A','#5C7A3C']},
{kind:'trees',a:[186,292],r:[120,170],n:30,low:0.45,s:[2.1,3],cols:['#2F4F2E','#3A5C34','#456A3A','#7A7A3A']},
{kind:'trees',tree:'pine',a:[16,60],r:[118,136],n:7,s:[1.7,2.3],cols:['#24402C','#2C4A30']},
{kind:'trees',a:[0,360],r:[230,400],n:70,low:0.35,s:[2,3],cols:['#3A5C34','#456A3A','#5C7A3C']},
{kind:'field',a:8,r:224,w:150,l:90,round:true,col:'#6FA03E',edge:'#7FA046'},{kind:'field',a:96,r:240,w:120,l:120,round:true,col:'#74A543',edge:'#7FA046'},
{kind:'road',a:180,d:190,w:10,len:560},{kind:'water',a: -110,d:232,far:250,shore:'#6E9244',shoreW:10,cols:['#5E8086','#567880','#6A8C92'],night:['#1C2A36','#182532','#20303C']},

{kind:'ridge',a:[-74,62],r0:700,rPeak:860,r1:1040,h:66,n:30,teeth:0.45,cols:['#8C9A7C','#7E90A0']}
],
style:{
seat:'#4A5258',seatDark:'#3A4248',fill:0.8,crowdMax:1300,
grass:{light:'#5C9A4B',dark:'#4A8740',edge:'#4F8A42'},mow:'diamond',mowWidth:7,mowContrast:0.9,exitA: -46,
cushion:{cols:['#C8342A','#F4F4F0'],len:6},
nameCell:{bg:'#23402E',fg:'#F7F7F4',ac:'#C8342A'},
signCells:[{text:'RUGS BEHIND THE ROPE PLEASE',bg:'#F7F7F4',fg:'#23402E',ac:'#C8342A'},{text:'DUCKS HAVE RIGHT OF WAY',bg:'#23402E',fg:'#F7F7F4'}],
fans:{home:['#C8342A','#14264A'],away:['#F2C230','#FFFFFF'],homeShare:0.4,awayShare:0.14},
sponsors:['GNOME REPAIRS LTD','FOLDING CHAIR HIRE','RIVER PUNT LESSONS','SUNSCREEN BY THE LITRE'],
shirts:['#C8342A','#14264A','#F4F4F0','#F2C230','#FFFFFF','#2E8B57','#3F82D9','#F4F1EA','#FB8C00','#8BC34A','#E86A5B','#6FA8DC']
}
});

G.define({
id:'swanbank',name:'The Swan Bank Ground',short:'Swan Bank',country:'AUS',playsAs:'docks',capacity:60000,ambience:['big-crowd','birds'],
blurb:'Three pale tiers all the way round under a white roof, and bronze on the outside. The river is next door, and so is the sun.',
ground:{apron:'#8F8A7E',inner:'#A59C88',outer:'#8E9468',r:142},
deckShade:[13,31,0.7],
stands:[{
a:[-180,180],tiers:[[80.8,1.6,95,9.4],[96.6,13.2,104,18.2],[105.6,22.4,118,31.6]],seatsBy:[['#B4AEA4','#A8A197','#BEB8AE'],['#A39C92','#98918A'],['#8F8980','#857F78','#999288']],seats:['#A8A197'],sec:9,aisle:9,aisleCol:'#D8D4CA',
front:'#E4DFD4',band:{kind:'led',col:'#FF8A1E',wall:'#4A4642',h:1.1},back:'#6E4A34',high:33,inner:'#35322F'
}],
roofs:[{a:[-180,180],kind:'flat',r0:97,r1:127,y0:39.6,y1:41.4,n:60,col:'#F1F2F1',under:'#B9B6AE',edge:'#F6F7F6',steel:'#DDE0E1',lamps:true}],
lights:[{kind:'rooflamps',a:[58,-58,122,-122],r:96.6,h:40.4,hw:12}],
screen:{a:148,r:103,y:22,w:20,h:9.6,foot:18},
signs:[{a:180,r:96,y:11.4,s:1,cell:0},{a:64,r:96,y:11.2,s:0.8,cell:1},{a: -64,r:96,y:11.2,s:0.8,cell:2}],
around:[
{kind:'redbox',a: -32,r:103,w:20,d:2,y:22,h:9.6,col:'#2A2C30',glass:'#10131A'},
{kind:'bronzewall',r:124.5,y0:1,y1:31,glassY:37,n:120,cols:['#7A5136','#B98A4E','#5E3E2C','#9A6A3E','#C79A58']},

{kind:'water',a: -90,d:164,far:320,y:0.6,len:1500,foam:false,shore:'#9AA070',shoreW:14,cols:['#3A6E96','#2E5F86','#2E5F86']},
{kind:'wishbone',a: -125,s:0,from:196,to:396,h:54},
{kind:'city',n:46,a:[-106,-62],r:[560,760],h:[60,170]},{kind:'city',n:20,a:[-140,-106],r:[560,760],h:[30,70]},
{kind:'field',a: -6,r:196,w:108,l:84,col:'#8FA45A',edge:'#A8A878'},{kind:'trees',a:[-118,-50],r:[145,158],n:22,low:0.5,s:[1.4,2],cols:['#55703A','#627C42','#486232']},{kind:'trees',a:[0,190],r:[146,240],n:44,low:0.4,s:[1.4,2.1],cols:['#55703A','#627C42','#486232','#6E8448']},
{kind:'railway',a:90,d:168,tracks:4,len:420,train:{s:20,cars:6,cols:['#E4E6E8','#3F7A5A']},platforms:[[-60,90]],bridges:[40]},
{kind:'cars',a:30,d:170,from: -60,to:60,rows:4,gap:11},
{kind:'houses',a:[20,170],r:[250,400],step:24,h:[4,7],cols:['#E4D8C4','#C9A98A','#F0E9DA','#B98A6A']}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.66,crowdMax:1620,
grass:{light:'#79B24A',dark:'#659F3C',edge:'#5F9638'},mow:'bands',mowWidth:10,mowContrast:1.05,exitA: -40,
cushion:{cols:['#FF8000','#1A1A1A'],len:6},
nameCell:{bg:'#1A1A1A',fg:'#FF8000',ac:'#F4F4F0'},
signCells:[{text:'HATS ARE NOT OPTIONAL',bg:'#FF8000',fg:'#1A1A1A',ac:'#F4F4F0'},{text:'PLEASE DO NOT FEED THE SWANS',bg:'#F4F4F0',fg:'#1A1A1A'}],
fans:{home:['#FF8000','#1A1A1A'],away:['#1FB5A8','#F2C230'],homeShare:0.07,awayShare:0.04},
sponsors:['FACTOR FIFTY','ICE BY THE BAG','WEST COAST BUCKETS','SHADE CLOTH SHOP'],
shirts:['#FF8000','#1A1A1A','#FFFFFF','#F4F4F0','#3F82D9','#E53935','#FBC02D','#8BC34A','#6FA8DC','#F4F1EA','#E86A5B','#3F9A62']
}
});

G.define({
id:'dairyground',name:'The Dairy Ground',short:'Dairy Ground',country:'NZL',playsAs:'westville',lit:true,capacity:10000,ambience:['big-crowd','birds'],
blurb:'A perfect circle with a low bank all the way round. Everyone in the offices over the trees has asked for a desk by the window.',
ground:{apron:'#7FA650',inner:'#8AA45A',outer:'#76994A',r:130},
stands:[
{a:[-35,-12],tiers:[[81,1.4,93,8.2]],seats:['#5468A8','#6074B4','#4A5E9C'],sec:7.6,aisle:7.6,aisleCol:'#D4D6D4',front:'#E6E7E3',back:'#43474B',high:9,ends:'#43474B',inner:'#2A2D31',roof:{kind:'flat',r0:86,r1:98,y0:15.6,y1:13.8,n:8,col:'#E9EBEA',under:'#6E7478',edge:'#F4F5F3',steel:'#9AA0A4',colR:95.5,colY:8}},
{a:[27,88],tiers:[[81,1.2,92,6.4]],seats:['#E6E8EA','#C9CED4','#3E4F86'],sec:7.6,aisle:7.6,aisleCol:'#D4D6D4',front:'#E6E7E3',back:'#6E7478',high:7,ends:'#6E7478'}
],
banks:[{a:[-11,26],prof:[[79.6,0.1],[86,1.5],[93,3.1],[98,3.6],[107,0]],cols:['#74A24A','#6C9A44','#7EAC52','#709E48'],fill:0.7,rail:'#23402F'},{a:[90,172],prof:[[79.6,0.1],[86,1.5],[93,3.1],[98,3.6],[107,0]],cols:['#74A24A','#6C9A44','#7EAC52','#709E48'],fill:0.78,rail:'#23402F'},
{a:[188,246],prof:[[79.6,0.1],[86,1.5],[93,3.1],[98,3.6],[107,0]],cols:['#74A24A','#6C9A44','#7EAC52','#709E48'],fill:0.7,rail:'#23402F'}],

blocks:[{a: -92,r:85,w:46,d:11,y0:0.4,floors:2,fh:4.1,open:2,wall:'#3A3D40',rail:'#23262A',top:'flat',roofCol:'#2C2F33'}],
lights:[{kind:'mast',a:[24,-60,142,-126],r:112,h:52,hw:8,hh:8}],
screen:{a:108,r:103,y:6.6,w:15,h:8.4,foot:2.6},
signs:[{a: -23.5,r:92.4,y:10.4,s:0.7,cell:0},{a:128,r:99,y:5,s:0.8,cell:1},{a: -110,r:99,y:5,s:0.8,cell:2}],
around:[
{kind:'containers',a:180,r:80,n:3,up:2,col:'#191C1E'},

{kind:'tents',a:[146,170],r:96,n:9,w:3.4,y:3.3,cols:['#1C1E20']},{kind:'tents',a:[192,214],r:96,n:8,w:3.4,y:3.3,cols:['#1C1E20']},
{kind:'tents',a:[-70,-40],r:88,n:6,w:6,y:0,cols:['#F7F7F4']},

{kind:'trees',a:[-180,180],r:[112,124],n:64,low:0.5,s:[1.7,2.4],cols:['#2F4A2C','#385632','#2A4228','#436238']},
{kind:'trees',tree:'pine',a:[26,30],r:[122,126],n:1,low:1,s:[4,4.2],cols:['#2A4632']},
{kind:'flats',a:40,d:176,from: -120,to:110,w:26,gap:20,h:[22,38],cols:['#D9DBD8','#B9C0C4','#E6E2D6','#9AA6AE'],rows:1},
{kind:'flats',a:112,d:176,from: -80,to:90,w:26,gap:26,h:[16,30],cols:['#C9CDCB','#E6E2D6','#A9B4BA'],rows:1},
{kind:'houses',a:[150,340],r:[140,290],step:18,h:[4,6],cols:['#F0EDE4','#D9D2C2','#C9D2D4','#E4D2BC']},
{kind:'trees',a:[80,330],r:[130,270],n:34,low:0.4,s:[1.5,2.2],cols:['#4A6E3A','#567C44','#3E6034']},
{kind:'hills',r0:620,rPeak:860,r1:1040,h:46,cols:['#6E9456','#86A070']}
],
style:{
seat:'#F4F4F0',seatDark:'#CCCCC6',fill:0.84,crowdMax:1500,
grass:{light:'#7CB550',dark:'#69A343',edge:'#5F983C'},mow:'bands',mowWidth:8,mowContrast:1.15,exitA: -30,
cushion:{cols:['#F4F4F4','#2F6DB5'],len:6},
nameCell:{bg:'#2F6DB5',fg:'#FFFFFF',ac:'#F4F4F4'},
signCells:[{text:'FULL CREAM AT THE TEA TENT',bg:'#F4F4F4',fg:'#2F6DB5',ac:'#1C1E20'},{text:'MILKING IS AT FIVE SO BAT QUICKLY',bg:'#1C1E20',fg:'#F4F4F4'}],
fans:{home:['#F4F4F4','#2F6DB5'],away:['#1FB5A8','#E53935'],homeShare:0.44,awayShare:0.12},
sponsors:['GOLD TOP MILK','GUMBOOTS DIRECT','PADDOCK FENCING','CHEESE ON TOAST WEEKLY'],
shirts:['#F4F4F4','#2F6DB5','#FFFFFF','#1C1E20','#E53935','#FBC02D','#3E8E41','#6FA8DC','#F4F1EA','#FB8C00','#8BC34A','#6A4C93']
}
});
})(window.TC=window.TC||{});
