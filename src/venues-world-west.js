




(function(TC){
'use strict';
if(!TC.GroundKit)return;
var G=TC.GroundKit;


G.define({
id:'royalmile',name:'The Royal Mile Ground',short:'Royal Mile',country:'SCO',playsAs:'westville',capacity:5000,ambience:['birds','wind'],
blurb:'A blue timber pavilion with a pointed red tower and benches on its roof. Behind it, four floors of stone flats with a free view.',
ground:{apron:'#6E9244',inner:'#7A9A4C',outer:'#648A40',r:124},
around:[
{kind:'containers',a:0,r:80,n:3,up:2,col:'#1C1F22'},{kind:'containers',a:180,r:80,n:4,up:2,col:'#1C1F22'},
{kind:'towerclub',a:11.5,r:112,w:23,turn: -2},

{kind:'tenement',a: -8,r:152,w:92,h:16,turn:4},{kind:'tenement',a:31,r:160,w:74,h:15,turn: -10,col:'#857866'},{kind:'tenement',a: -42,r:176,w:66,h:15,turn:10,col:'#6F655A'},
{kind:'church',a: -24,r:420,h:74,towers:2,col:'#6A6258'},{kind:'church',a:4,r:460,h:66,towers:1,col:'#6A6258'},
{kind:'cars',a:24,d:104,from: -4,to:34,rows:1},{kind:'tents',a:[19,27],r:92,n:2,w:8.5,y:0,cols:['#F7F7F4']},
{kind:'tents',a:[38,60],r:85,n:6,w:5,y:0,cols:['#F4F4F0']},{kind:'tents',a:[-72,-64],r:85,n:2,w:5,y:0,cols:['#F4F4F0']},
{kind:'hall',a: -112,r:96,w:34,d:12,h:4,roof:'barrel',col:'#F4F4F0',roofCol:'#FFFFFF'},{kind:'hall',a: -92,r:98,w:34,d:12,h:4,roof:'barrel',col:'#F4F4F0',roofCol:'#FFFFFF'},
{kind:'field',a: -104,r:130,w:34,l:70,turn: -14,col:'#5A8A5E',edge:'#7A8A6A'},
{kind:'field',a:62,r:190,w:72,l:110,turn:20,col:'#5F9A42',edge:'#648A40'},{kind:'farStand',a:42,r:222,w:62,h:11,col:'#B9B4A8',roofCol:'#8E959A',seats:'#4E6A9A'},
{kind:'trees',a:[66,168],r:[92,124],n:30,low:0.55,s:[2,2.8],cols:['#3A5C34','#456A3A','#527A40','#2F4F2E']},
{kind:'trees',a:[192,248],r:[94,124],n:20,low:0.55,s:[2,2.8],cols:['#3A5C34','#456A3A','#527A40','#2F4F2E']},
{kind:'trees',a:[-88,-18],r:[112,138],n:16,low:0.5,s:[1.7,2.4],cols:['#3A5C34','#456A3A','#527A40']},
{kind:'trees',a:[60,260],r:[140,260],n:46,low:0.3,s:[2,3],cols:['#3A5C34','#456A3A','#527A40']},
{kind:'houses',a:[-70,60],r:[250,380],step:24,h:[10,15],cols:['#857866','#7A6E60','#92856F','#6F655A']},
{kind:'road',a:0,d:134,w:8,len:420},
{kind:'ridge',a:[-60,70],r0:800,rPeak:960,r1:1120,h:60,n:22,teeth:0.4,cols:['#7E8E78','#8292A0']}
],
stands:[{a:[170.5,189.5],tiers:[[80.8,1.4,88,5.2]],seats:['#FFFFFF'],sec:5,aisle:5,aisleCol:'#B9BCBE',front:'#2F5D46',back:'#8A9296',high:5.6,ends:'#8A9296'}],
signs:[{a:100,r:84,y:1.6,s:0.7,cell:1},{a: -50,r:84,y:1.6,s:0.7,cell:2},{a:140,r:84,y:1.6,s:0.7,cell:0}],
screen:{a:158,r:92,y:3.4,w:9,h:5.4,foot:0},
style:{
seat:'#8A9296',seatDark:'#6E767A',fill:0.8,crowdMax:420,
grass:{light:'#6FA844',dark:'#5F9738',edge:'#5C8E3A'},mow:'bands',mowWidth:4,mowContrast:1,boards:'sparse',exitA:12,
cushion:{cols:['#1F4FA3','#F4F4F0'],len:6},
nameCell:{bg:'#1F4FA3',fg:'#F4F4F0',ac:'#F2C230'},
signCells:[{text:'NO JUMPING FROM THE ROOF',bg:'#F4F4F0',fg:'#1F4FA3',ac:'#C8342A'},{text:'UMBRELLAS FOR SALE AT TEA',bg:'#1F4FA3',fg:'#F4F4F0'}],
fans:{home:['#1F4FA3','#F4F4F0'],away:['#2E8B57','#F2C230'],homeShare:0.5,awayShare:0.14},
sponsors:['COBBLES AND ANKLES CLINIC','ONE O\'CLOCK GUN TIMERS','UMBRELLA MENDERS','STAIRWELL REMOVALS'],
shirts:['#1F4FA3','#F4F4F0','#C8342A','#14264A','#FFFFFF','#2E8B57','#6FA8DC','#F4F1EA','#8E6A4A','#F2C230','#4A5258','#7A5AA0']
}
});

G.define({
id:'threegables',name:'The Three Gables Ground',short:'Three Gables',country:'ZIM',playsAs:'koppie',capacity:10000,ambience:['big-crowd','birds'],
blurb:'A red roof with three curly white gables, red sunshades along the rope and purple trees behind. Lunch is on the veranda at one.',
ground:{apron:'#86A04C',inner:'#8E9A58',outer:'#7C9248',r:130},
stands:[
{a:[-50,-26],tiers:[[81,1,92,6]],seats:['#FFFFFF','#EDEDE8'],sec:6,aisle:6,aisleCol:'#B9BCB8',front:'#2F5D46',back:'#6E7A70',high:6.4,ends:'#6E7A70',roof:{kind:'flat',r0:80.6,r1:93,y0:9.4,y1:10.4,col:'#3F7A5A',under:'#4E5A52',rim:0.6,rimCol:'#2F5D46'}},
{a:[74,101],tiers:[[81,1,88,3.8]],seats:['#FFFFFF','#EDEDE8'],sec:6,aisle:6,aisleCol:'#B9BCB8',front:'#E4E2DA',back:'#B9B6AE',high:4,ends:'#B9B6AE'},
{a:[-118,-86],tiers:[[81,1,91,5.4]],seats:['#FFFFFF','#EDEDE8'],sec:8,aisle:8,aisleCol:'#B9BCB8',front:'#E4E2DA',back:'#B9B6AE',high:6,ends:'#B9B6AE',roof:{kind:'flat',r0:81,r1:93,y0:9,y1:10,col:'#E9E9E4',under:'#B9BCBA',rim:0.6,rimCol:'#E4E2DA'}},
{a:[127,171],tiers:[[81,1,87,3.4]],seats:['#FFFFFF','#EDEDE8'],sec:8,aisle:8,aisleCol:'#B9BCB8',front:'#E4E2DA',back:'#B9B6AE',high:3.6,ends:'#B9B6AE'}
],
banks:[{a:[103,126],prof:[[79.6,0.1],[86,1],[93,2],[98,2.2],[104,0]],cols:['#86A04C','#7C9846','#8AA452'],fill:0.5}],
around:[
{kind:'gableclub',a:25,r:92,w:50},
{kind:'pressbox',a: -15,r:90,w:13,floors:2,roofCol:'#3F7A5A'},{kind:'pressbox',a:180,r:92,w:18,floors:2,roofCol:'#3F7A5A'},
{kind:'containers',a:0,r:80,n:4,up:2,col:'#1C1F22'},
{kind:'tents',a:[44,72],r:83.5,n:10,w:3.6,y:0,cols:['#D9512C','#D9512C','#C8342A']},{kind:'tents',a:[-84,-54],r:83.5,n:10,w:3.6,y:0,cols:['#D9512C','#C8342A']},
{kind:'tents',a:[-146,-120],r:84,n:5,w:5.4,y:0,cols:['#3F7A5A']},

{kind:'trees',tree:'round',a:[132,232],r:[106,128],n:40,low:0.6,s:[1.9,2.5],cols:['#8A74C0','#9A86CC','#7C66B2','#A08CD0']},
{kind:'trees',tree:'round',a:[-70,-16],r:[112,130],n:12,low:0.6,s:[1.8,2.3],cols:['#8A74C0','#9A86CC']},
{kind:'trees',tree:'pine',a:[34,126],r:[108,122],n:40,low:0.6,s:[2.2,3],cols:['#26382A','#2C4030','#203226']},
{kind:'trees',a:[-4,42],r:[110,136],n:14,low:0.6,s:[2,2.7],cols:['#4E7A3A','#5A8640','#446C34']},
{kind:'trees',a:[236,350],r:[114,190],n:36,low:0.4,s:[1.8,2.6],cols:['#4E7A3A','#5A8640','#446C34']},
{kind:'trees',a:[0,360],r:[220,400],n:70,low:0.3,s:[1.8,2.8],cols:['#4E7A3A','#5A8640','#446C34','#8A74C0']},
{kind:'hall',a:166,r:232,w:34,d:20,h:40,roof:'flat',col:'#A89E90',roofCol:'#C9C2B2'},{kind:'hall',a:193,r:250,w:38,d:20,h:38,roof:'flat',col:'#9A9488',roofCol:'#C9C2B2'},{kind:'hall',a:178,r:290,w:22,d:20,h:32,roof:'flat',col:'#A4604C',roofCol:'#C9C2B2'},
{kind:'cars',a: -6,d:108,from: -40,to:10,rows:2},{kind:'field',a:92,r:190,w:80,l:110,turn:8,col:'#7FA046',edge:'#86A04C'},
{kind:'road',a: -90,d:136,w:10,len:520},{kind:'city',n:16,a:[150,220],r:[420,560],h:[26,70]}
],
screen:{a:112,r:106,y:5.4,w:15,h:8.4,foot:0},
signs:[{a: -38,r:80.4,y:8.4,s:0.7,cell:1},{a:64,r:92,y:2,s:0.7,cell:2},{a:205,r:84,y:1.6,s:0.8,cell:0}],
style:{
seat:'#5E86B4',seatDark:'#46688E',fill:0.82,crowdMax:1000,
grass:{light:'#6DAA3E',dark:'#5C9833',edge:'#5F8E38'},mow:'bands',mowWidth:7,mowContrast:0.8,exitA:25,
cushion:{cols:['#C8342A','#F2C230','#2E8B57'],len:6},
nameCell:{bg:'#8E2F28',fg:'#F4F1EA',ac:'#F2C230'},
signCells:[{text:'LUNCH ON THE VERANDA AT ONE',bg:'#F4F1EA',fg:'#8E2F28',ac:'#2E8B57'},{text:'SHADE IS FIRST COME, FIRST SERVED',bg:'#8E2F28',fg:'#F4F1EA'}],
fans:{home:['#C8342A','#F2C230'],away:['#2E8B57','#F4F4F0'],homeShare:0.45,awayShare:0.14},
sponsors:['PURPLE TREE GARDENS','VERANDA PAINT CO.','GOOD SHADE UMBRELLAS','SADZA BY THE POT'],
shirts:['#C8342A','#F2C230','#2E8B57','#F4F4F0','#FFFFFF','#14264A','#3F82D9','#F4F1EA','#FB8C00','#8BC34A','#E86A5B','#222222']
}
});

G.define({
id:'raintree',name:'The Rain Tree Ground',short:'Rain Trees',country:'PNG',playsAs:'cay',capacity:2500,ambience:['club-crowd','birds'],
blurb:'One tin roof over some old red benches, and trees as wide as the stand is long. If it rains, the trees fill up first.',
ground:{apron:'#8AA04A',inner:'#B4AC7C',outer:'#CDB893',r:112},
stands:[
{a:[-118,-94],tiers:[[82,1,89.6,6.4]],seats:['#FFFFFF','#EADFD8'],sec:6,aisle:6,aisleCol:'#8E6E5A',front:'#7E5A46',back:'#6E7478',high:6.6,ends:'#7E5A46',roof:{kind:'flat',r0:80.6,r1:92,y0:10.4,y1:9.6,col:'#BE3A2E',under:'#6E5A48',edge:'#B5382C',steel:'#3A3E40',colR:81.4,colY:0}}
],
blocks:[{a: -83,r:88,w:22,d:9,floors:2,fh:3.4,wall:'#55595C',rail:'#2F7A3F'}],
banks:[{a:[120,160],prof:[[79.6,0.1],[86,0.9],[92,1.5],[100,0]],cols:['#8AA04A','#9AA85A','#7E9444'],fill:0.35}],
signs:[{a: -106,r:80.2,y:8.6,s:0.8,cell:0},{a:100,r:84,y:1.6,s:0.8,cell:1},{a:40,r:84,y:1.6,s:0.8,cell:2}],
screen:{a:66,r:92,y:4,w:11,h:6.4,foot:0},
around:[
{kind:'containers',a:0,r:81,n:5,up:2,col:'#1C2422'},{kind:'containers',a:180,r:81,n:4,up:2,col:'#1C2422'},
{kind:'steps',a:[10,170],r:83,n:1,rise:1.1,run:0.15,col:'#2F7A3F'},{kind:'steps',a:[190,238],r:83,n:1,rise:1.1,run:0.15,col:'#2F7A3F'},{kind:'steps',a:[-74,-10],r:83,n:1,rise:1.1,run:0.15,col:'#2F7A3F'},
{kind:'tents',a:[-70,-50],r:88,n:4,w:5.4,y:0,cols:['#F4F4F0','#1F57C4']},
{kind:'sheets',a:[108],r:90,w:12,d:8,h:4.6,col:'#D9C49C'},


{kind:'trees',tree:'rain',a:[15.5,15.6],r:[97,97.2],n:1,low:1,s:[3.5,3.6],cols:['#3C5632']},{kind:'steps',a:[9,24],r:85,n:4,rise:0.55,run:1,col:'#A34A3C'},{kind:'steps',a:[-24,-9],r:85,n:4,rise:0.55,run:1,col:'#A34A3C'},
{kind:'trees',tree:'rain',a:[-136,-74],r:[101,122],n:13,low:1,s:[2.3,3],cols:['#33492C','#3C5632','#44603A']},
{kind:'trees',tree:'rain',a:[-62,-16],r:[100,128],n:6,low:1,s:[2,2.8],cols:['#33492C','#3C5632','#44603A']},
{kind:'trees',tree:'rain',a:[84,232],r:[102,136],n:18,low:0.8,s:[2,2.9],cols:['#33492C','#3C5632','#44603A','#4E6A3C']},
{kind:'trees',tree:'rain',a:[16,78],r:[150,190],n:8,low:0.8,s:[1.9,2.6],cols:['#3C5632','#44603A']},
{kind:'trees',tree:'palm',a:[0,360],r:[128,210],n:34,low:0.5,s:[1.2,1.8],cols:['#4E7E3A','#5C8C44']},
{kind:'field',a:36,r:196,w:130,l:110,round:true,col:'#8CA44C',edge:'#8AA04A'},{kind:'posts',a:62,r:230,l:96,turn:20},
{kind:'hall',a:22,r:152,w:34,d:12,h:4.6,roof:'gable',col:'#B9B4A4',roofCol:'#8F3B2E'},{kind:'hall',a: -14,r:140,w:28,d:12,h:4.6,roof:'gable',col:'#C9C2B0',roofCol:'#7E8488'},
{kind:'houses',a:[150,212],r:[150,260],step:17,h:[4,7],cols:['#B4584A','#C9BFA8','#A84A3C','#D8CCB4']},
{kind:'trees',a:[0,360],r:[230,400],n:60,low:0.35,s:[1.8,2.8],cols:['#44603A','#4E6A3C','#5A7844']},

{kind:'ridge',a:[-34,104],r0:380,rPeak:620,r1:860,h:92,n:34,teeth:0.3,cols:['#5E7A4C','#54704C'],rock:'#7E8A5C'},
{kind:'ridge',a:[10,58],r0:420,rPeak:600,r1:800,h:122,n:18,teeth:0.08,cols:['#587448','#4E6A46'],rock:'#74845A'},
{kind:'hills',r0:700,rPeak:900,r1:1080,h:60,cols:['#7C9474','#748C78']}
],
style:{
seat:'#A34A3C',seatDark:'#7E3A30',fill:0.8,crowdMax:420,
grass:{light:'#8EAA4C',dark:'#80A044',edge:'#869E4A'},mow:'bands',mowWidth:7,mowContrast:0.45,exitA: -84,
cushion:{cols:['#C8342A','#222222','#F2C230'],len:6},
nameCell:{bg:'#222222',fg:'#F2C230',ac:'#C8342A'},
signCells:[{text:'PLEASE SHARE THE SHADE',bg:'#2F7A3F',fg:'#FFFFFF',ac:'#F2C230'},{text:'BUAI STAYS OUTSIDE THE FENCE',bg:'#F2C230',fg:'#222222'}],
fans:{home:['#222222','#C8342A'],away:['#1F57C4','#F4F4F0'],homeShare:0.45,awayShare:0.12},
sponsors:['COCONUT BUN BAKERY','TIN ROOF SUPPLIES','MARKET DAY BILUMS','HARBOUR ICE WORKS'],
shirts:['#C8342A','#222222','#F2C230','#F4F4F0','#FFFFFF','#2E8B57','#1F57C4','#FB8C00','#E86A5B','#F4F1EA','#8BC34A','#6FA8DC']
}
});

G.define({
id:'twogreens',name:'The Two Green Ovals',short:'Two Greens',country:'OMA',playsAs:'westville',lit:true,capacity:4000,ambience:['club-crowd','birds'],
blurb:'Two bright green ovals in a lot of brown rock. The pavilion has a row of white sails for a roof.',
ground:{apron:'#6E9C44',inner:'#BFA27D',outer:'#C4A884',r:108},
longs:[{a:[-59,-19],r:84,d:13,floors:2,fh:4,step:3.4,wall:'#F1F0EC',glass:['#4A6474','#54707E'],frame:'#FAFAF6',seats:'#E4E4DE'}],
stands:[
{a:[-4,16],tiers:[[81,1,87,3.6]],seats:['#FFFFFF'],sec:8,aisle:8,aisleCol:'#C9CCCC',front:'#F1F0EC',back:'#E4E2DA',high:3.8,ends:'#E4E2DA'},
{a:[145,230],tiers:[[81,1,87,3.6]],seats:['#FFFFFF'],sec:8,aisle:8,aisleCol:'#C9CCCC',front:'#F1F0EC',back:'#E4E2DA',high:3.8,ends:'#E4E2DA'}
],
lights:[{kind:'mast',a:[-70,-9.5,55,112,150,-128],r:106,h:50,hw:8,hh:8}],
screen:{a:30,r:96,y:4.6,w:14,h:8,foot:0},
signs:[{a:97,r:88,y:1.4,s:0.8,cell:1},{a:200,r:88,y:5,s:0.8,cell:0},{a:66,r:88,y:1.4,s:0.8,cell:2}],
around:[

{kind:'tents',a:[-53,-25],r:85.6,n:11,w:2.9,y:4.2,cols:['#FAFAF6']},
{kind:'sheets',a:[-67,-62.5,-15,-10.8],r:86,w:8.6,d:7,h:7.2,col:'#D9C08F'},
{kind:'flags',a:[-41,-39,-37],r:92,y:8,h:8,cols:['#C8342A','#F4F4F0','#2E8B57']},
{kind:'containers',a:0,r:88.6,n:4,up:2,col:'#15181C'},
{kind:'steps',a:[74,122],r:88,n:1,rise:2.2,run:0.4,col:'#E9E6DC'},

{kind:'field',a: -82,r:212,w:150,l:136,round:true,col:'#5FAE36',edge:'#6E9C44'},
{kind:'cars',a:4,d:112,from: -50,to:60,rows:3},
{kind:'trees',tree:'round',a:[-120,-46],r:[300,330],n:26,low:0.6,s:[1.6,2.4],cols:['#3F6E38','#4A7C40']},{kind:'trees',tree:'round',a:[60,140],r:[100,112],n:12,low:0.6,s:[1.1,1.6],cols:['#3F6E38','#4A7C40']},{kind:'trees',tree:'palm',a:[-68,-8],r:[104,112],n:10,s:[1.1,1.5],cols:['#4E7E3A','#5C8C44']},
{kind:'houses',a:[-130,-20],r:[320,370],step:18,h:[5,10],cols:['#F1F0EC','#EAE4D6','#E4DCC8']},{kind:'houses',a:[40,150],r:[230,300],step:18,h:[5,10],cols:['#F1F0EC','#EAE4D6','#E4DCC8']},

{kind:'ridge',a:[-150,-14],r0:400,rPeak:480,r1:560,h:62,n:34,teeth:0.85,cols:['#5A5048','#6A5E54'],rock:'#4A423C'},
{kind:'ridge',a:[-170,24],r0:620,rPeak:840,r1:1040,h:190,n:44,teeth:0.8,cols:['#B79F86','#AE977F'],rock:'#9A846E'},
{kind:'ridge',a:[36,170],r0:620,rPeak:820,r1:1020,h:120,n:34,teeth:0.8,cols:['#B79F86','#AE977F'],rock:'#9A846E'}
],
style:{
seat:'#E4E6E6',seatDark:'#C4C8CA',fill:0.6,crowdMax:420,
grass:{light:'#5DB238',dark:'#4CA02E',edge:'#58A038'},mow:'bands',mowWidth:7,mowContrast:0.7,exitA: -38,
cushion:{cols:['#C8342A','#F4F4F0','#2E8B57'],len:6},
nameCell:{bg:'#F4F4F0',fg:'#A8282A',ac:'#2E8B57'},
signCells:[{text:'THE OTHER OVAL IS ALSO NICE',bg:'#2E8B57',fg:'#FFFFFF',ac:'#C8342A'},{text:'WATER BREAK EVERY TEN OVERS',bg:'#F4F4F0',fg:'#A8282A'}],
fans:{home:['#C8342A','#F4F4F0'],away:['#2E8B57','#F2C230'],homeShare:0.4,awayShare:0.16},
sponsors:['DATES BY THE BOX','GRAVEL AND SONS','SAILS FOR SHADE','COLD WATER DELIVERIES'],
shirts:['#F4F4F0','#FFFFFF','#C8342A','#2E8B57','#F4F1EA','#E4DCC8','#1F57C4','#F2C230','#222222','#FB8C00','#6FA8DC','#FFFFFF']
}
});

G.define({
id:'coverspark',name:'Covers Park',short:'Covers Park',country:'IRE',playsAs:'docks',capacity:8000,ambience:['big-crowd','birds'],
blurb:'A park with oak trees round it. The stands are scaffolding, put up for the match and gone by Tuesday. The covers stay.',
ground:{apron:'#5E9638',inner:'#6A9A40',outer:'#5C8C3A',r:128},
stands:[
{a:[9,19],tiers:[[81,1.8,89,7.6]],seats:['#FFFFFF'],sec:5,aisle:5,aisleCol:'#C9CED0',front:'#2F5D46',back:'#8A9296',high:8.4,ends:'#8A9296'},
{a:[22.5,33],tiers:[[81,1.8,89,7.6]],seats:['#FFFFFF'],sec:5,aisle:5,aisleCol:'#C9CED0',front:'#2F5D46',back:'#8A9296',high:8.4,ends:'#8A9296'},
{a:[108,126],tiers:[[81,1.8,90,8.4]],seats:['#FFFFFF'],sec:6,aisle:6,aisleCol:'#C9CED0',front:'#2F5D46',back:'#8A9296',high:9.2,ends:'#8A9296'},
{a:[129.5,148],tiers:[[81,1.8,90,8.4]],seats:['#FFFFFF'],sec:6,aisle:6,aisleCol:'#C9CED0',front:'#2F5D46',back:'#8A9296',high:9.2,ends:'#8A9296'},
{a:[151.5,170],tiers:[[81,1.8,90,8.4]],seats:['#FFFFFF'],sec:6,aisle:6,aisleCol:'#C9CED0',front:'#2F5D46',back:'#8A9296',high:9.2,ends:'#8A9296'},
{a:[190,213],tiers:[[81,1.8,90,8.4]],seats:['#FFFFFF'],sec:6,aisle:6,aisleCol:'#C9CED0',front:'#2F5D46',back:'#8A9296',high:9.2,ends:'#8A9296'}
],
around:[
{kind:'containers',a:0,r:81,n:3,up:2,col:'#1C1F22'},{kind:'containers',a:180,r:81,n:4,up:2,col:'#1C1F22'},

{kind:'farmclub',a: -15.5,r:94,w:20,d:9,roof:'#6A6E72',col:'#ECE9E0'},
{kind:'marquee',a: -32,r:91,w:25,d:11,h:3.4,n:1},{kind:'marquee',a: -49,r:91,w:25,d:11,h:3.4,n:1},{kind:'marquee',a: -66,r:91,w:25,d:11,h:3.4,n:1},
{kind:'field',a: -48,r:118,w:60,l:24,turn: -48,col:'#8E3F36',edge:'#7A3630'},

{kind:'trees',a:[-64,64],r:[112,138],n:46,low:0.6,s:[2.3,3.2],cols:['#2C4A24','#34552A','#3C6030','#274220']},
{kind:'trees',a:[64,218],r:[108,134],n:46,low:0.6,s:[2.3,3.2],cols:['#2C4A24','#34552A','#3C6030','#274220']},
{kind:'trees',a:[218,296],r:[150,196],n:22,low:0.6,s:[2.2,3],cols:['#2C4A24','#34552A','#3C6030']},
{kind:'trees',a:[96,98],r:[84,85],n:1,low:1,s:[3.2,3.3],cols:['#34552A']},{kind:'trees',a:[-83,-82],r:[86,87],n:1,low:1,s:[3,3.1],cols:['#2C4A24']},
{kind:'picket',a:[-150,-76],r:80.6,h:1.1,col:'#F4F4F0'},
{kind:'road',a:0,d:150,w:8,len:420},
{kind:'houses',a:[-52,70],r:[168,250],step:22,h:[7,11],cols:['#D8D2C4','#B9A48C','#C9C4BA','#A8806A']},

{kind:'water',a:62,d:330,far:1300,len:620,cols:['#6E8EA0','#5E8096','#54768C']},{kind:'ridge',a:[70,112],r0:760,rPeak:860,r1:980,h:52,n:18,teeth:0.2,cols:['#6E8A62','#788E78']}
],
signs:[{a: -94,r:84,y:1.6,s:0.7,cell:1},{a:78,r:84,y:1.6,s:0.7,cell:2},{a: -120,r:84,y:1.6,s:0.8,cell:0}],
screen:{a:60,r:90,y:4,w:12,h:7,foot:0},
style:{
seat:'#9AA6AA',seatDark:'#7A868A',fill:0.86,crowdMax:820,
grass:{light:'#6DA33C',dark:'#4F8A30',edge:'#5C943A'},mow:'bands',mowWidth:7,mowContrast:1,boards:'sparse',exitA: -15.5,
cushion:{cols:['#169B62','#F4F4F0','#FF8A3A'],len:6},
nameCell:{bg:'#169B62',fg:'#FFFFFF',ac:'#FFD700'},
signCells:[{text:'THE COVERS STAY ON UNTIL TEA',bg:'#0F2747',fg:'#FFFFFF',ac:'#FFD700'},{text:'SUN CREAM, NEVER OPENED',bg:'#F4F4F0',fg:'#169B62'}],
fans:{home:['#169B62','#0F2747'],away:['#1F57C4','#F2C230'],homeShare:0.5,awayShare:0.14},
sponsors:['GRAND STRETCH EVENINGS','SCAFFOLDING BY FRIDAY','THE GOOD RAINCOAT SHOP','TEA AND TWO BISCUITS'],
shirts:['#169B62','#0F2747','#F4F4F0','#FFFFFF','#FF8A3A','#2E8B57','#6FA8DC','#F4F1EA','#8E6A4A','#C8342A','#4A5258','#F2C230']
}
});

G.define({
id:'canalground',name:'The Canal Ground',short:'Canal Ground',country:'NED',playsAs:'westville',capacity:4500,ambience:['club-crowd','birds'],
blurb:'A flat field in a wood, with water ditches round it and a footbridge where you need one. Fielders have learned where you need one.',
ground:{apron:'#78A646',inner:'#7FAE4A',outer:'#6C9840',r:130},
stands:[{a:[-104,-68],tiers:[[81,1,86.4,3.6]],seats:['#FFFFFF'],sec:6,aisle:6,aisleCol:'#C9CED0',front:'#8A9296',back:'#8A9296',high:4.2,ends:'#8A9296'}],
around:[
{kind:'containers',a:0,r:81,n:3,up:2,col:'#1C1F22'},{kind:'containers',a:180,r:81,n:4,up:2,col:'#1C1F22'},
{kind:'tiltclub',a:103,r:95,w:46,d:12,turn:0},
{kind:'flags',a:[82,85,88],r:92,y:0,h:10,cols:['#E0582A','#F4F4F0','#2E5FA8']},

{kind:'ditch',a:[-180,180],r:104,w:6,bridges:[12,-14,62,128,-58,-118],col:'#5A7A88'},

{kind:'field',a:15,r:152,w:54,l:40,turn:8,col:'#2E9C9A',edge:'#2E7F4A'},{kind:'field',a: -22,r:158,w:54,l:40,turn: -14,col:'#2F8FC0',edge:'#2E7F4A'},

{kind:'trees',a:[46.5,47],r:[85,86],n:1,low:1,s:[3.1,3.2],cols:['#4E7E34']},
{kind:'grove',tree:'poplar',a:[-60,60],r:[184,200],n:60,low:0.6,row:true,s:[2.1,2.9],cols:['#5C8A3C','#6A9846','#52803A']},
{kind:'grove',tree:'poplar',a:[60,300],r:[116,146],n:70,low:0.5,s:[1.9,2.7],cols:['#5C8A3C','#6A9846','#52803A']},
{kind:'trees',tree:'round',a:[60,300],r:[114,170],n:54,low:0.5,s:[2,3],cols:['#5C8A3C','#4E7C34','#6A9846','#467030']},
{kind:'trees',tree:'round',a:[-62,62],r:[196,236],n:46,low:0.5,s:[2.6,3.8],cols:['#4E7C34','#467030','#5C8A3C']},
{kind:'trees',tree:'round',a:[24,60],r:[113,130],n:9,low:0.6,s:[1.6,2.3],cols:['#5C8A3C','#6A9846']},{kind:'trees',tree:'round',a:[-64,-34],r:[113,130],n:9,low:0.6,s:[1.6,2.3],cols:['#5C8A3C','#6A9846']},
{kind:'tents',a:[64,78],r:85,n:3,w:5,y:0,cols:['#F4F4F0','#E0582A']},
{kind:'trees',a:[0,360],r:[240,360],n:60,low:0.3,s:[2.4,3.4],cols:['#4E7C34','#467030']}
],
signs:[{a:72,r:92,y:1.6,s:0.8,cell:0},{a: -50,r:84,y:1.4,s:0.7,cell:1},{a:140,r:84,y:1.4,s:0.7,cell:2}],
screen:{a:34,r:92,y:3.6,w:10,h:6,foot:0},
style:{
seat:'#D8DCDC',seatDark:'#B4BABC',fill:0.78,crowdMax:420,
grass:{light:'#86B24E',dark:'#78A646',edge:'#78A646'},mow:'bands',mowWidth:7,mowContrast:0.5,boards:'sparse',exitA:103,
cushion:{cols:['#E0582A','#F4F4F0','#2E5FA8'],len:6},
nameCell:{bg:'#E0582A',fg:'#FFFFFF',ac:'#2E5FA8'},
signCells:[{text:'BRING A NET FOR THE DITCH',bg:'#2E5FA8',fg:'#FFFFFF',ac:'#E0582A'},{text:'BICYCLES BEHIND THE SCREEN, PLEASE',bg:'#F4F4F0',fg:'#E0582A'}],
fans:{home:['#E0582A','#F4F4F0'],away:['#2E8B57','#F2C230'],homeShare:0.5,awayShare:0.12},
sponsors:['FLAT LAND CYCLES','DITCH NETS AND POLES','CHEESE BY WEIGHT','WINDMILL PAINTERS'],
shirts:['#E0582A','#FF8A3A','#F4F4F0','#FFFFFF','#2E5FA8','#6FA8DC','#F4F1EA','#4A5258','#C8342A','#8E6A4A','#F2C230','#222222']
}
});

G.define({
id:'trinityriver',name:'Trinity River Oval',short:'Trinity River',country:'USA',playsAs:'grand',capacity:7500,ambience:['big-crowd','pa'],
blurb:'It was built for baseball, and one big curved roof is left from then. The car park is larger than the ground and fills up first.',
ground:{apron:'#B4AC9C',inner:'#C0B8A6',outer:'#A3925F',r:112},
stands:[
{a:[33,83],tiers:[[81,1.2,93,6.4],[94.4,7.2,107,14.6]],seats:['#FFFFFF','#E8EEF6'],sec:5,aisle:5,aisleCol:'#B9BCBE',front:'#C9C2B4',band:{kind:'wall',col:'#C9C2B4'},inner:'#8E959A',back:'#C9C2B4',high:17,ends:'#B9B2A4',floors:2,
roof:{kind:'bow',r0:91,r1:110,y0:17,bow:6.5,tip:2.6,col:'#8C949B',under:'#5E666C',edge:'#DDE2E4',steel:'#70787E',colR:108,colY:14}},
{a:[86,120],tiers:[[81,1.2,92,6]],seats:['#FFFFFF','#E8EEF6'],sec:6,aisle:6,aisleCol:'#B9BCBE',front:'#C9C2B4',back:'#B9B2A4',high:6.6,ends:'#B9B2A4'},
{a:[-165,-64],tiers:[[81,1,87,3.8]],seats:['#FFFFFF','#E8EEF6'],sec:7,aisle:7,aisleCol:'#B9BCBE',front:'#C9C2B4',back:'#B9B2A4',high:4.4,ends:'#B9B2A4'},
{a:[-50,30],tiers:[[81,0.9,83.4,2]],seats:['#FFFFFF','#E8EEF6'],sec:8,aisle:8,aisleCol:'#B9BCBE',front:'#C9C2B4',back:'#B9B2A4',high:2.6,ends:'#B9B2A4'}
],
lights:[{kind:'mast',a:[20,64,112,152,-142,-38],r:116,h:50,hw:13,hh:6}],
ribbon:{n:26,r:80.6,y:0.5,s:0.9,skip:[[120,196]]},
screen:{a: -56,r:94,y:6,w:22,h:12,foot:0},
signs:[{a:103,r:93.5,y:8,s:1,cell:0},{a: -112,r:89,y:5.4,s:0.9,cell:1},{a:40,r:80.2,y:0.9,s:0.5,cell:2}],
around:[
{kind:'containers',a:0,r:85,n:4,up:2,col:'#15181C'},{kind:'containers',a:180,r:82,n:5,up:2,col:'#15181C'},
{kind:'hall',a:128,r:96,w:26,d:12,h:6,roof:'gable',col:'#B4B8B8',roofCol:'#6E767C'},{kind:'hall',a:160,r:98,w:30,d:12,h:6,roof:'gable',col:'#B4B8B8',roofCol:'#6E767C'},
{kind:'hall',a: -60,r:100,w:9,d:6,h:4,roof:'flat',col:'#C9C2B4',roofCol:'#8C949B'},

{kind:'road',a:0,d:104,w:9,len:460},
{kind:'cars',a:0,d:122,from: -150,to:150,rows:6},{kind:'cars',a: -70,d:122,from: -90,to:90,rows:4},
{kind:'field',a:0,r:152,w:330,l:84,col:'#6E6E6C',edge:'#A3925F'},{kind:'field',a:290,r:146,w:60,l:220,turn:20,col:'#6E6E6C',edge:'#A3925F'},

{kind:'trees',tree:'round',a:[7,13],r:[124,142],n:5,low:1,s:[1.3,1.7],cols:['#5E7A3E','#6A8446']},{kind:'trees',tree:'round',a:[-13,-7],r:[124,142],n:5,low:1,s:[1.3,1.7],cols:['#5E7A3E','#6A8446']},
{kind:'trees',tree:'round',a:[-70,34],r:[215,300],n:30,low:0.5,s:[1.3,1.9],cols:['#5E7A3E','#6A8446']},{kind:'trees',tree:'round',a:[86,280],r:[124,260],n:34,low:0.5,s:[1.4,2],cols:['#5E7A3E','#6A8446']},
{kind:'water',a:150,d:210,far:250,len:500,cols:['#8C8462','#7E7858']},
{kind:'houses',a:[70,200],r:[300,380],step:34,h:[5,8],cols:['#C9BFA8','#B9AE98','#D8CFBC']}
],
style:{
seat:'#274C86',seatDark:'#1C3A68',fill:0.84,crowdMax:1300,
grass:{light:'#6FB23E',dark:'#5C9E34',edge:'#62A438'},mow:'checks',mowWidth:7,mowContrast:0.8,exitA:58,
cushion:{cols:['#1F3F8A','#F4F4F0','#C8342A'],len:6},
nameCell:{bg:'#1F3F8A',fg:'#FFFFFF',ac:'#C8342A'},
signCells:[{text:'REMEMBER WHERE YOU PARKED',bg:'#C8342A',fg:'#FFFFFF',ac:'#FFFFFF'},{text:'A SIX IS NOT A HOME RUN',bg:'#F4F4F0',fg:'#1F3F8A'}],
fans:{home:['#1F3F8A','#C8342A'],away:['#FB8C00','#F2C230'],homeShare:0.45,awayShare:0.16},
sponsors:['BRISKET BY THE METRE','BIG SKY TYRES','LOT Q PARKING','ICED TEA, LARGE ONLY'],
shirts:['#1F3F8A','#C8342A','#F4F4F0','#FFFFFF','#FB8C00','#3F82D9','#222222','#F2C230','#8E6A4A','#6FA8DC','#2E8B57','#F4F1EA']
}
});

G.define({
id:'whitebarn',name:'The White Barn Ground',short:'White Barn',country:'CAN',playsAs:'docks',capacity:7000,ambience:['big-crowd','birds'],
blurb:'Silver benches, a flag for everybody and a club house that looks like a barn. Bring a cushion. The benches are metal.',
ground:{apron:'#7C9B4A',inner:'#86A050',outer:'#93A45A',r:122},
stands:[
{a:[-36,-9],tiers:[[81,1,90.6,7]],seats:['#FFFFFF','#F0F3F4'],sec:9,aisle:9,aisleCol:'#9AA0A4',front:'#A9AFB2',inner:'#C3C8CA',back:'#A9AFB2',high:7.6,ends:'#A9AFB2'},
{a:[9,34],tiers:[[81,1,90.6,7]],seats:['#FFFFFF','#F0F3F4'],sec:9,aisle:9,aisleCol:'#9AA0A4',front:'#A9AFB2',inner:'#C3C8CA',back:'#A9AFB2',high:7.6,ends:'#A9AFB2'},
{a:[38,66],tiers:[[81,1,90.6,7]],seats:['#FFFFFF','#F0F3F4'],sec:9,aisle:9,aisleCol:'#9AA0A4',front:'#A9AFB2',inner:'#C3C8CA',back:'#A9AFB2',high:7.6,ends:'#A9AFB2'}
],
around:[
{kind:'containers',a:0,r:81,n:3,up:2,col:'#1C1F22'},{kind:'containers',a:180,r:81,n:4,up:2,col:'#1C1F22'},

{kind:'flags',a:[-34,-31,-28,-25,-22,-19,-16,-13,-10,10,13,16,19,22,25,28,31,40,43,46,49,52,55,58,61,64],r:91.4,y:7,h:4.6,cols:['#C8342A','#1F57C4','#F2C230','#2E8B57','#FB8C00','#F4F4F0','#14264A','#D7263D','#6FA8DC']},
{kind:'farmclub',a: -48,r:91,w:34,d:10},
{kind:'grove',tree:'spruce',a:[-61,-59.5],r:[93,96],n:2,low:1,s:[2,2.5],cols:['#22382C','#2A4234']},
{kind:'picket',a:[-74,-37],r:80.5,h:1.1},{kind:'picket',a:[68,172],r:80.5,h:1.1},{kind:'picket',a:[188,284],r:80.5,h:1.1},

{kind:'marquee',a:150,r:92,w:24,d:9,h:3.2,rise:0.5},{kind:'marquee',a:168,r:92,w:22,d:9,h:3.2,rise:0.5},{kind:'marquee',a:193,r:92,w:24,d:9,h:3.2,rise:0.5},
{kind:'marquee',a:214,r:90,n:5,gap:1.2,w:5,d:5,h:2.4,rise:1.6,ends:true},
{kind:'trees',tree:'round',a:[130,232],r:[104,114],n:52,low:0.6,s:[2,2.6],cols:['#4A6A34','#547640','#42602E']},
{kind:'trees',tree:'round',a:[66,112],r:[106,120],n:12,low:0.6,s:[1,1.5],cols:['#6A8C44','#5E8040']},
{kind:'cars',a:0,d:110,from: -80,to:90,rows:3},{kind:'cars',a: -90,d:100,from: -40,to:50,rows:2},
{kind:'field',a: -112,r:200,w:130,l:120,round:true,col:'#8CA850',edge:'#93A45A'},
{kind:'field',a:8,r:260,w:260,l:110,col:'#C9B45E',edge:'#8CA04E'},{kind:'field',a: -42,r:300,w:200,l:140,turn: -42,col:'#7E9E48',edge:'#8CA04E'},
{kind:'road',a:90,d:126,w:9,len:620},
{kind:'hall',a: -12,r:330,w:30,d:14,h:9,roof:'gable',col:'#9C3B32',roofCol:'#6E767C'},{kind:'hall',a:20,r:360,w:22,d:12,h:8,roof:'gable',col:'#E9E6DC',roofCol:'#7A5A48'},
{kind:'trees',tree:'round',a:[-70,70],r:[330,420],n:60,low:0.5,s:[2,3],cols:['#4A6A34','#547640']},{kind:'trees',tree:'round',a:[70,290],r:[220,380],n:60,low:0.4,s:[1.8,2.8],cols:['#4A6A34','#547640']},
{kind:'flags',a:[-40],r:86,y:0,h:11,cols:['#C8342A']}
],
signs:[{a: -70,r:84,y:1.6,s:0.8,cell:0},{a:88,r:84,y:1.5,s:0.7,cell:1},{a: -100,r:84,y:1.5,s:0.7,cell:2}],
screen:{a:76,r:92,y:4.4,w:13,h:7.4,foot:0},
style:{
seat:'#C3C8CA',seatDark:'#9AA2A6',fill:0.88,crowdMax:900,
grass:{light:'#84A44C',dark:'#769642',edge:'#7C9B4A'},mow:'bands',mowWidth:7,mowContrast:0.6,boards:'sparse',exitA: -48,
cushion:{cols:['#C8342A','#F4F4F0'],len:6},
nameCell:{bg:'#C8342A',fg:'#FFFFFF',ac:'#F4F4F0'},
signCells:[{text:'SORRY ABOUT THE BENCHES',bg:'#F4F4F0',fg:'#C8342A',ac:'#C8342A'},{text:'PARK ON THE GRASS, NOT THAT GRASS',bg:'#C8342A',fg:'#FFFFFF'}],
fans:{home:['#C8342A','#F4F4F0'],away:['#1F57C4','#F2C230'],homeShare:0.35,awayShare:0.2},
sponsors:['SNOW TYRES, HALF PRICE','MAPLE ON EVERYTHING','BENCH CUSHION HIRE','LAKE SHORE CANOES'],
shirts:['#C8342A','#F4F4F0','#FFFFFF','#1F57C4','#F2C230','#2E8B57','#FB8C00','#14264A','#6FA8DC','#F4F1EA','#E86A5B','#222222']
}
});

G.define({
id:'skylinebowl',name:'The Skyline Stadium',short:'Skyline',country:'UAE',playsAs:'grand',capacity:25000,ambience:['big-crowd','pa'],
blurb:'A crown of white roof with one long string of lamps round the inside. You cannot see the skyline from here, but it is on the ticket.',
ground:{apron:'#8E8A84',inner:'#9A9690',outer:'#CDB893',r:190},deckShade:[22,30,0.6],
stands:[
{a:[-180,180],tiers:[[81,1.2,97,8.2],[99.5,12,119,27]],seats:['#FFFFFF','#E6EEF8','#CFE0F2'],sec:11.25,aisle:11.25,aisleCol:'#AEB6BC',front:'#1C2A44',lip:'#3FA0E0',bands:[{kind:'led',col:'#3FA0E0'}],inner:'#15181E',back:'#2A2F33',backR:122,high:28,floors:5,floorCol:'#8FB0C4'}
],
roofs:[{a:[-180,180],kind:'crown',r0:92,r1:124,y0:33,y1:32,n:16,up:8,lamps:120,foot:12,glow:'#CFCBC0'}],
screen:{a:15,r:100,y:22.6,w:13,h:7,foot:20},
signs:[{a:90,r:98.4,y:10.4,s:1.5,cell:0},{a: -90,r:98.4,y:10.4,s:1.4,cell:1},{a:180,r:98.4,y:10.6,s:1.3,cell:2}],
around:[
{kind:'road',a: -45,d:260,w:34,len:900},{kind:'field',a:90,r:240,w:110,l:160,col:'#B4A684',edge:'#CDB893'},
{kind:'cars',a:40,d:170,from: -64,to:64,rows:2},{kind:'cars',a:130,d:170,from: -64,to:64,rows:2},{kind:'cars',a:220,d:170,from: -64,to:64,rows:2},
{kind:'grove',tree:'date',a:[0,360],r:[142,150],n:32,low:0.4,row:true,s:[1.7,2.1],cols:['#5E7E3E','#6A8A48']},
{kind:'flats',a:180,d:420,from: -190,to:160,w:26,gap:22,h:[30,46],cols:['#D8CBB0','#CDBFA5']}
],
style:{
seat:'#2D5F9E',seatDark:'#21477A',fill:0.9,crowdMax:1500,
grass:{light:'#58A444',dark:'#4A9238',edge:'#4E9A3C'},mow:'checks',mowWidth:7,mowContrast:1,exitA:100,
cushion:{cols:['#2D5F9E','#F4F4F0'],len:6},
nameCell:{bg:'#14264A',fg:'#FFFFFF',ac:'#3FA0E0'},
signCells:[{text:'THE LIGHTS ARE ON THE ROOF',bg:'#2D5F9E',fg:'#FFFFFF',ac:'#F2C230'},{text:'BRING A JUMPER FOR THE AIR CON',bg:'#F4F4F0',fg:'#14264A'}],
fans:{home:['#3FA0E0','#F4F4F0'],away:['#2E8B57','#F2C230'],homeShare:0.4,awayShare:0.2},
sponsors:['LIFT TO FLOOR 90','INDOOR SNOW SUPPLIES','SECOND LARGEST MALL','SAND REMOVED DAILY'],
shirts:['#F4F4F0','#FFFFFF','#3FA0E0','#1F57C4','#2E8B57','#F2C230','#C8342A','#14264A','#FB8C00','#F4F1EA','#6FA8DC','#222222']
}
});

G.define({
id:'tentfield',name:'The Field of Tents',short:'Field of Tents',country:'ITA',playsAs:'docks',capacity:2000,ambience:['club-crowd','birds'],
blurb:'A field, some farm, a row of tall trees and a lot of tents. Everything here is held up by rope, and lunch is two hours.',
ground:{apron:'#79A53A',inner:'#86A844',outer:'#C8AE72',r:116},
stands:[{a:[-118,-92],tiers:[[81,0.8,85.4,3]],seats:['#FFFFFF'],sec:7,aisle:7,aisleCol:'#C9CED0',front:'#8A9296',back:'#8A9296',high:3.6,ends:'#8A9296'}],
around:[
{kind:'containers',a:0,r:80,n:3,up:2,col:'#17191C'},{kind:'containers',a:180,r:80,n:4,up:2,col:'#17191C'},

{kind:'feathers',a:[8.6,60],r:81.4,n:14,h:4.8,cols:['#F8F8F5','#F8F8F5','#F1F2EF']},{kind:'feathers',a:[-60,-8.6],r:81.4,n:14,h:4.8,cols:['#F8F8F5','#F8F8F5','#F1F2EF']},
{kind:'picket',a:[-88,58],r:83.4,h:1.15,col:'#2E4F9A',every:0.5,w:0.07},{kind:'picket',a:[128,236],r:83.4,h:1.15,col:'#2E4F9A',every:0.5,w:0.07},
{kind:'tents',a:[13,34],r:88,n:5,w:5,y:0,cols:['#F8F8F5']},{kind:'tents',a:[-32,-13],r:88,n:4,w:5,y:0,cols:['#F8F8F5']},{kind:'tents',a:[-84,-62],r:88,n:5,w:5,y:0,cols:['#F8F8F5']},

{kind:'marquee',a:203,r:94,n:5,gap:1.4,w:11,d:20,h:4.2,rise:3.6,ends:true,col:'#E6E7E6'},{kind:'camtower',a:178,r:92,w:5,h:10.5,levels:4,cap:'#E6E7E6'},

{kind:'grove',tree:'gum',a:[56,122],r:[102,108],n:30,low:0.7,row:true,s:[2.2,3],cols:['#6E7F55','#7A8A60','#63744C']},{kind:'grove',tree:'gum',a:[58,120],r:[112,120],n:20,low:0.4,s:[2.2,3],cols:['#63744C','#6E7F55']},
{kind:'road',a:90,d:126,w:7,len:700},

{kind:'hall',a:136,r:142,w:30,d:11,h:5,roof:'gable',col:'#D9C2A0',roofCol:'#A5543B'},{kind:'hall',a:148,r:158,w:20,d:10,h:6,roof:'gable',col:'#CDB08A',roofCol:'#A5543B'},{kind:'cars',a:140,d:112,from: -24,to:20,rows:2},
{kind:'field',a:4,r:176,w:150,l:70,col:'#8CB24A',edge:'#B4805A'},{kind:'field',a:2,r:262,w:260,l:74,col:'#D2B55E',edge:'#B4805A'},{kind:'field',a: -46,r:210,w:130,l:110,turn: -40,col:'#B4805A',edge:'#C8AE72'},{kind:'field',a: -96,r:190,w:110,l:150,turn:4,col:'#D2B55E',edge:'#8CA04E'},
{kind:'trees',tree:'round',a:[-80,50],r:[340,380],n:70,low:0.6,s:[2.2,3.4],cols:['#3E5B33','#4A673C','#36502C']},{kind:'trees',tree:'round',a:[122,280],r:[230,330],n:40,low:0.5,s:[1.8,2.8],cols:['#3E5B33','#4A673C']},
{kind:'houses',a:[-40,30],r:[420,470],step:40,h:[8,14],cols:['#D9C2A0','#C9A272','#CDB08A']},
{kind:'hills',r0:760,rPeak:920,r1:1080,h:46,cols:['#8C9C86','#93A29C']}
],
signs:[{a: -72,r:82.6,y:1.4,s:0.7,cell:0},{a:66,r:84,y:1.5,s:0.7,cell:1},{a:154,r:84,y:1.5,s:0.7,cell:2}],
screen:{a:48,r:92,y:3.6,w:10,h:6,foot:0},
style:{
seat:'#C9CED0',seatDark:'#A4ABAE',fill:0.7,crowdMax:320,
grass:{light:'#82AE40',dark:'#739F36',edge:'#79A53A'},mow:'bands',mowWidth:7,mowContrast:0.45,boards:'sparse',exitA: -150,
cushion:{cols:['#2E8B57','#F4F4F0','#C8342A'],len:6},
nameCell:{bg:'#1F57C4',fg:'#FFFFFF',ac:'#F4F4F0'},
signCells:[{text:'LUNCH IS TWO HOURS',bg:'#2E8B57',fg:'#FFFFFF',ac:'#C8342A'},{text:'MIND THE TENT ROPES',bg:'#F4F4F0',fg:'#1F57C4'}],
fans:{home:['#1F57C4','#F4F4F0'],away:['#E0582A','#F2C230'],homeShare:0.45,awayShare:0.14},
sponsors:['COFFEE, STANDING UP','TENT PEGS AND MALLETS','FRESH PASTA DAILY','SCOOTER REPAIRS'],
shirts:['#1F57C4','#F4F4F0','#FFFFFF','#2E8B57','#C8342A','#6FA8DC','#F4F1EA','#14264A','#F2C230','#E86A5B','#8E6A4A','#222222']
}
});

G.define({
id:'gyratory',name:'The Gyratory Ground',short:'Gyratory',country:'RSA',playsAs:'grand',capacity:28000,ambience:['big-crowd','pa'],
blurb:'Four thin decks of people, one on top of the other, and a row of small gables on the roof. The city is high up, so the ball goes further.',
ground:{apron:'#6E8A4C',inner:'#8A8678',outer:'#7E8A52',r:138},deckShade:[9,25,0.5],
stands:[
{a:[-72,40],tiers:[[81,1.2,91,6.2],[87.4,10,95,13.2],[89.4,16,97,19.2],[91.4,22,99,25.2]],hang:1,seats:['#FFFFFF','#E8E4DC'],sec:7,aisle:7,aisleCol:'#7E8286',front:'#3A3F44',band:{kind:'wall',wall:'#C9C6BC'},inner:'#1E2124',back:'#8E4B3A',backR:106,high:29.4,ends:'#8E4B3A',floors:4,
roof:{kind:'flat',r0:89,r1:107,y0:30.4,y1:31.4,col:'#4A4F54',under:'#22262A',edge:'#3A3F44',steel:'#3A3F44'}},
{a:[166,238],tiers:[[81,1.2,92,6.8],[89,11,100,16.4]],seats:['#FFFFFF','#E8E4DC'],sec:8,aisle:8,aisleCol:'#7E8286',front:'#3A3F44',band:{kind:'wall',wall:'#8E4B3A'},inner:'#2A2D30',back:'#8E4B3A',high:19,ends:'#8E4B3A',floors:3,
roof:{kind:'flat',r0:91,r1:104,y0:21,y1:21.6,col:'#C9CCC8',under:'#4A4F54',edge:'#E4E4DE',steel:'#5A6066'}},
{a:[44,92],tiers:[[81,1,95,6.6]],plain:['#E0B93A','#E8C650'],sec:8,aisle:8,aisleCol:'#8E8A7E',front:'#8E4B3A',back:'#8A8678',high:7,ends:'#8A8678'},
{a:[108,162],tiers:[[81,1,95,6.6]],plain:['#E0B93A','#E8C650'],sec:8,aisle:8,aisleCol:'#8E8A7E',front:'#8E4B3A',back:'#8A8678',high:7,ends:'#8A8678'}
],
banks:[{a:[239,286],prof:[[79.8,0.2],[88,2.2],[98,4.6],[108,0]],cols:['#6E8A4C','#7A9654','#64804A'],fill:0.7}],
lights:[{kind:'mast',a:[42,104,164,240,-74],r:112,h:58,hw:10,hh:10}],
ribbon:{n:28,r:80.7,y:0.6,s:0.95,skip:[[238,288]]},
screen:{a:100,r:101,y:5,w:20,h:11,foot:0},
signs:[{a:24,r:86.6,y:8.6,s:0.9,cell:0},{a: -44,r:86.6,y:8.6,s:0.9,cell:1},{a:202,r:88.2,y:9.6,s:0.9,cell:2}],
around:[
{kind:'backwall',a:[-72,-8],r:95.4,y0:5,y1:22,col:'#1E2124'},{kind:'backwall',a:[-8,8],r:95.4,y0:10,y1:22,col:'#1E2124'},{kind:'backwall',a:[8,40],r:95.4,y0:5,y1:22,col:'#1E2124'},
{kind:'gablerow',a:[-70,38],r:91,y:31.2,n:15,w:4.4,h:2.8,d:8,face:'#3A3F44',roof:'#5A6066',mid:{w:8.5,h:5,face:'#E6DFCE',roof:'#6E747A'}},

{kind:'grove',tree:'gum',a:[46,158],r:[104,112],n:44,low:0.6,row:true,s:[3.6,4.9],cols:['#3C4B33','#48583C','#33422C'],trunk:'#CFC6B2'},
{kind:'flats',a:96,d:168,from: -120,to:120,w:34,gap:2,h:[22,25],cols:['#E9E7E0','#DEDCD4']},
{kind:'trees',a:[160,300],r:[114,160],n:34,low:0.5,s:[2,3],cols:['#48683A','#557842','#3C5A32']},
{kind:'trees',a:[-60,60],r:[118,190],n:26,low:0.4,s:[2,3],cols:['#48683A','#557842','#3C5A32']},
{kind:'houses',a:[-80,60],r:[190,280],step:26,h:[6,12],cols:['#C9BFA8','#B98A6A','#D8CFBC']},
{kind:'city',n:14,a:[200,250],r:[600,800],h:[60,190]},{kind:'city',n:16,a:[10,60],r:[520,700],h:[40,120]}
],
style:{
seat:'#8A8E92',seatDark:'#5E6266',fill:0.92,crowdMax:1500,
grass:{light:'#6AA844',dark:'#58953A',edge:'#5E9A3C'},mow:'bands',mowWidth:7,mowContrast:0.8,exitA:196,
cushion:{cols:['#C8342A','#F2C230','#2E8B57'],len:6},
nameCell:{bg:'#22262A',fg:'#F2C230',ac:'#C8342A'},
signCells:[{text:'WHICH LANE? ANY LANE',bg:'#F2C230',fg:'#22262A',ac:'#C8342A'},{text:'TAKE A JERSEY TO DECK FOUR',bg:'#22262A',fg:'#F4F4F0'}],
fans:{home:['#F2C230','#2E8B57'],away:['#1F57C4','#F4F4F0'],homeShare:0.45,awayShare:0.14},
sponsors:['THREE HOUR LUNCHES','TRAFFIC UPDATE LATER','JACKET AT SIX','BOEREWORS BY THE METRE'],
shirts:['#F2C230','#2E8B57','#F4F4F0','#FFFFFF','#C8342A','#14264A','#FB8C00','#3F82D9','#222222','#F4F1EA','#8BC34A','#E86A5B']
}
});

G.define({
id:'harbourbbq',name:'The Harbour Barbecue Ground',short:'Harbour Barbecue',country:'AUS',playsAs:'docks',capacity:46000,ambience:['big-crowd','gulls'],
blurb:'Two old green-roofed pavilions that must never be changed, and three sides of new seats round them. The barbecue is behind the far one.',
ground:{apron:'#8E8A80',inner:'#9A968C',outer:'#6E8A50',r:142},deckShade:[16,26,0.6],
stands:[
{a:[-40,58],tiers:[[81,1.2,94,7.4],[95.6,11,112,21.4]],seats:['#FFFFFF','#EAF4F2','#DCEDEA'],sec:7,aisle:7,aisleCol:'#C4CCCA',front:'#E4E6E3',band:{kind:'led',wall:'#E4E6E3',col:'#C8342A'},inner:'#5A6468',back:'#E4E6E3',high:24,ends:'#E4E6E3',floors:4},
{a:[62,146],tiers:[[81,1.2,94,7.4],[95.6,10.4,109,18.4]],seats:['#FFFFFF','#EAF4F2','#DCEDEA'],sec:7,aisle:7,aisleCol:'#C4CCCA',front:'#E4E6E3',band:{kind:'wall',wall:'#D4D8D4'},inner:'#5A6468',back:'#E4E6E3',high:21,ends:'#E4E6E3',floors:3,
roof:{kind:'flat',r0:93,r1:113,y0:25,y1:24,col:'#F2F3F0',under:'#9AA2A4',edge:'#F8F8F5',steel:'#C9CDCE',colR:108,colY:18}},
{a:[150,232],tiers:[[81,1.2,94,7.4],[95.6,10.4,109,18.4]],seats:['#FFFFFF','#EAF4F2','#DCEDEA'],sec:7,aisle:7,aisleCol:'#C4CCCA',front:'#E4E6E3',band:{kind:'wall',wall:'#D4D8D4'},inner:'#5A6468',back:'#E4E6E3',high:21,ends:'#E4E6E3',floors:3,
roof:{kind:'flat',r0:93,r1:113,y0:25,y1:24,col:'#F2F3F0',under:'#9AA2A4',edge:'#F8F8F5',steel:'#C9CDCE',colR:108,colY:18}},
{a:[236,268],tiers:[[81,1.2,92,6.6]],seats:['#FFFFFF','#EAF4F2','#DCEDEA'],sec:8,aisle:8,aisleCol:'#C4CCCA',front:'#E4E6E3',back:'#E4E6E3',high:8,ends:'#E4E6E3'}
],
roofs:[{a:[-44,62],kind:'flat',r0:90,r1:120,y0:29.4,y1:29.4,n:40,col:'#FAFAF8',under:'#B4BCBE',edge:'#FFFFFF',steel:'#D4D8DA',colR:113,colY:22}],
lights:[{kind:'mast',a:[60,148,234,-43],r:122,h:62,hw:8,hh:12}],
ribbon:{n:34,r:80.7,y:0.6,s:0.95,skip:[[268,320]]},
screen:{a:46,r:95,y:12.4,w:19,h:9,foot:8},
signs:[{a:20,r:94.4,y:9.4,s:1,cell:0},{a:104,r:94.4,y:9,s:1,cell:1},{a:192,r:94.4,y:9,s:1,cell:2}],
around:[

{kind:'lacepavilion',a: -55,r:90,w:30,d:15,gables:2},{kind:'lacepavilion',a: -78,r:90,w:36,d:16,gables:3,clock:true,rise:5.6},
{kind:'drum',a: -67,r:126,w:30,h:17,col:'#9C4B3A',dome:'#8FB08A'},
{kind:'trees',a:[-100,-44],r:[140,176],n:22,low:0.6,s:[2.2,3.2],cols:['#4A6A3A','#3E5C32','#587A44']},{kind:'trees',a:[40,250],r:[150,220],n:34,low:0.4,s:[2.2,3.2],cols:['#4A6A3A','#3E5C32','#587A44']},

{kind:'city',n:34,a:[-112,-24],r:[560,760],h:[50,140]},{kind:'needle',a: -62,r:540,h:185,w:9},
{kind:'field',a:180,r:230,w:150,l:90,col:'#6EA046',edge:'#6E8A50'}
],
style:{
seat:'#7FC4BC',seatDark:'#5E9E98',fill:0.9,crowdMax:1500,
grass:{light:'#6FB046',dark:'#5C9C3A',edge:'#62A03E'},mow:'checks',mowWidth:7,mowContrast:1,exitA: -78,
cushion:{cols:['#1F57C4','#F4F4F0','#C8342A'],len:6},
nameCell:{bg:'#2F4F3C',fg:'#F4F1EA',ac:'#9DBF94'},
signCells:[{text:'SAUSAGE QUEUE STARTS HERE',bg:'#C8342A',fg:'#FFFFFF',ac:'#F2C230'},{text:'DO NOT PAINT THE PAVILION',bg:'#F4F4F0',fg:'#2F4F3C'}],
fans:{home:['#F2C230','#2E8B57'],away:['#1F57C4','#F4F4F0'],homeShare:0.4,awayShare:0.16},
sponsors:['ONIONS ON THE BOTTOM','FERRY TIMES, MOSTLY','TONGS AND APRONS','SHARK SIREN REPAIRS'],
shirts:['#F2C230','#2E8B57','#F4F4F0','#FFFFFF','#1F57C4','#6FA8DC','#C8342A','#E8A0B8','#14264A','#FB8C00','#F4F1EA','#222222']
}
});

G.define({
id:'harbourbasin',name:'The Harbour Basin',short:'Harbour Basin',country:'NZL',playsAs:'docks',capacity:11500,ambience:['big-crowd','wind'],
blurb:'A cricket ground in the middle of a roundabout, with a white picket fence and a small stone temple. Cars go round it all day. Some are lost.',
ground:{apron:'#A2503E',inner:'#6E9A46',outer:'#7E8478',r:112},
banks:[
{a:[14,62],prof:[[82,0.4],[88,3],[95,6],[101,8],[108,0]],cols:['#6AA044','#74AA4C','#5E943E'],fill:0.75},
{a:[-122,-14],prof:[[82,0.4],[88,3],[95,6],[101,8],[108,0]],cols:['#6AA044','#74AA4C','#5E943E'],fill:0.75},
{a:[194,236],prof:[[82,0.4],[88,2.4],[95,4.6],[104,0]],cols:['#6AA044','#74AA4C','#5E943E'],fill:0.5}
],
stands:[{a:[128,168],tiers:[[81.6,1,93,7]],seats:['#FFFFFF','#F4ECE0'],sec:8,aisle:8,aisleCol:'#C9C4B4',front:'#E9E2CC',back:'#E9E2CC',high:8.6,ends:'#E9E2CC',roof:{kind:'peaks',r0:83,r1:95,y:12,yb:11.4,peak:4,bay:8,legY:7.6}}],
lights:[{kind:'mast',a:[66,124,-128,-27],r:110,h:46,hw:9,hh:7}],
around:[
{kind:'containers',a:0,r:82,n:4,up:2,col:'#15181C'},{kind:'containers',a:180,r:82,n:5,up:2,col:'#15181C'},
{kind:'picket',a:[-180,180],r:79.9,h:1.15,every:0.62,w:0.2},
{kind:'temple',a:12,r:86.4,w:7.4,h:4.2,y:0.4},
{kind:'oldstand',a:96,r:85,w:48,d:17},

{kind:'oldboard',a: -58,r:110,w:16,y:8,h:8,trim:'#E9E2CC'},
{kind:'trees',tree:'round',a:[13,64],r:[100,108],n:17,low:0.7,s:[1.9,2.8],cols:['#2F4A2A','#385632','#283F24']},{kind:'trees',tree:'round',a:[-34,-13],r:[100,108],n:8,low:0.7,s:[1.9,2.8],cols:['#2F4A2A','#385632','#283F24']},{kind:'trees',tree:'round',a:[-122,-70],r:[100,108],n:18,low:0.7,s:[1.9,2.8],cols:['#2F4A2A','#385632','#283F24']},{kind:'trees',tree:'round',a:[190,238],r:[100,108],n:14,low:0.7,s:[1.9,2.8],cols:['#2F4A2A','#385632','#283F24']},

{kind:'road',a:0,d:122,w:11,len:250},{kind:'road',a:90,d:122,w:11,len:250},{kind:'road',a:180,d:122,w:11,len:250},{kind:'road',a:270,d:122,w:11,len:250},
{kind:'cars',a:90,d:121,from: -50,to:50,rows:1},{kind:'cars',a:270,d:121,from: -50,to:50,rows:1},
{kind:'houses',a:[0,360],r:[142,190],step:24,h:[6,12],cols:['#E9E6DC','#C9B49C','#A8584A','#D4D8D4','#8FA3AE']},
{kind:'househill',a:4,d:230,w:620,l:260,h:92,n:26,rows:6,upto:0.8,col:'#45653A',cols:['#F1EEE4','#E4D8C4','#C9D4D8','#D9A890','#F4F4F0']},
{kind:'househill',a:102,d:260,w:560,l:260,h:78,n:20,rows:5,upto:0.7,col:'#45653A',cols:['#F1EEE4','#E4D8C4','#C9D4D8','#D9A890']},
{kind:'househill',a: -84,d:270,w:520,l:260,h:84,n:18,rows:5,upto:0.7,col:'#3E5E36',cols:['#F1EEE4','#E4D8C4','#C9D4D8','#D9A890']},
{kind:'city',n:14,a:[160,215],r:[420,560],h:[40,110]}
],
screen:{a: -45.5,r:108,y:9.4,w:13,h:7.4,foot:4},
signs:[{a:112,r:82,y:1.9,s:0.7,cell:0},{a:66,r:84,y:1.8,s:0.7,cell:1},{a: -128,r:84,y:1.8,s:0.7,cell:2}],
style:{
seat:'#B4523F',seatDark:'#8E3F33',fill:0.86,crowdMax:900,
grass:{light:'#6CB246',dark:'#58A038',edge:'#5FA53C'},mow:'bands',mowWidth:7,mowContrast:0.9,exitA:96,
cushion:{cols:['#222222','#F4F4F0','#F2C230'],len:6},
nameCell:{bg:'#222222',fg:'#F2C230',ac:'#F4F4F0'},
signCells:[{text:'HOLD ON TO YOUR HAT',bg:'#F2C230',fg:'#222222',ac:'#222222'},{text:'THIRD EXIT FOR THE AIRPORT',bg:'#F4F4F0',fg:'#222222'}],
fans:{home:['#222222','#F2C230'],away:['#1F57C4','#F4F4F0'],homeShare:0.45,awayShare:0.14},
sponsors:['HAT RETRIEVAL LTD','ROUNDABOUT DRIVING SCHOOL','FLAT WHITES, STRONG','WINDOW PUTTY BY THE TUB'],
shirts:['#222222','#F2C230','#F4F4F0','#FFFFFF','#6FA8DC','#1F57C4','#C8342A','#4A5258','#2E8B57','#F4F1EA','#8E6A4A','#7A5AA0']
}
});

G.define({
id:'sugartrain',name:'The Old Railway Ground',short:'Old Railway',country:'WIN',playsAs:'westville',lit:true,capacity:8000,ambience:['club-crowd','birds'],
blurb:'Mint green houses, two dark mountains and a cloud that lives on one of them. The sugar train still goes past, and the driver slows down to look.',
ground:{apron:'#8A9A4C',inner:'#93A052',outer:'#6E8A48',r:126},
stands:[
{a:[-34,-14.5],tiers:[[81,1,88.6,5.4]],seats:['#FFFFFF','#E4E8F6'],sec:6,aisle:6,aisleCol:'#B9BFC6',front:'#A9D6A6',back:'#A9D6A6',high:6.4,ends:'#A9D6A6'},
{a:[16.5,36],tiers:[[81,1,88.6,5.4]],seats:['#FFFFFF','#E4E8F6'],sec:6,aisle:6,aisleCol:'#B9BFC6',front:'#A9D6A6',back:'#A9D6A6',high:6.4,ends:'#A9D6A6'},
{a:[-116,-72],tiers:[[81,1,89,5.6]],seats:['#FFFFFF','#E4E8F6'],sec:8,aisle:8,aisleCol:'#B9BFC6',front:'#A9D6A6',back:'#A9D6A6',high:6.6,ends:'#A9D6A6',roof:{kind:'flat',r0:81.6,r1:91,y0:9.8,y1:9.2,col:'#6FA98B',under:'#5A7A68',edge:'#F4F4F0',steel:'#F4F4F0',colR:82.4,colY:1}},
{a:[146,214],tiers:[[81,1,88.6,5.4]],seats:['#FFFFFF','#E4E8F6'],sec:8,aisle:8,aisleCol:'#B9BFC6',front:'#A9D6A6',back:'#A9D6A6',high:6.4,ends:'#A9D6A6'}
],
lights:[{kind:'twin',a:[44,136,224,-44],r:104,h:42,hw:9,hh:7}],
around:[
{kind:'containers',a:0,r:85,n:3,up:2,col:'#15181C'},

{kind:'gablehouse',a: -11.8,r:93,w:11,d:12,h:7.4,rise:3.4,verandah:true},{kind:'gablehouse',a:12.2,r:93,w:12,d:12,h:7.4,rise:3.8,verandah:true},{kind:'gablehouse',a:0,r:114,w:25,d:12,h:10.4,rise:6.8},
{kind:'gablehouse',a:52,r:91,w:15,d:9,h:8,rise:4.4,board:true,stripe:['#F2C230','#2E8B57','#222222','#C8342A']},
{kind:'gablehouse',a: -52,r:92,w:13,d:10,h:6,verandah:true},{kind:'gablehouse',a: -62,r:93,w:13,d:10,h:6,verandah:true},
{kind:'picket',a:[60,144],r:80.6,h:1.1},

{kind:'cone',a:30,r:900,w:980,h:330,cols:['#3E5A3C','#3D4A52'],cloud:'#E9EDEF',top:0.14},{kind:'cone',a:74,r:840,w:760,h:230,cols:['#46643F','#3F5048'],cloud:'#E4E9EC',top:0.16},
{kind:'ridge',a:[-40,120],r0:420,rPeak:560,r1:700,h:56,n:26,teeth:0.3,cols:['#5C7E44','#54743E']},
{kind:'railway',a:100,d:150,from: -60,cars:4,cols:['#F4F4F0','#2F6FB5']},
{kind:'trees',tree:'palm',a:[38,150],r:[98,124],n:18,low:0.6,s:[1.5,2.2],cols:['#4E7E3A','#5C8C44']},{kind:'trees',tree:'round',a:[56,144],r:[100,130],n:22,low:0.6,s:[1.6,2.4],cols:['#3E6A34','#4A783C','#567E42']},{kind:'trees',tree:'palm',a:[200,330],r:[100,160],n:22,low:0.5,s:[1.4,2],cols:['#4E7E3A','#5C8C44']},
{kind:'field',a: -95,r:190,w:120,l:110,round:true,col:'#8A9E50',edge:'#6E8A48'},
{kind:'houses',a:[120,300],r:[150,260],step:20,h:[4,8],cols:['#E8D9B8','#D98E6A','#9CC3C9','#E9A0A0','#F1EEE4','#B5D3A8']},{kind:'houses',a:[-60,110],r:[170,260],step:24,h:[4,8],cols:['#E8D9B8','#D98E6A','#9CC3C9','#F1EEE4','#B5D3A8']},
{kind:'trees',a:[0,360],r:[240,360],n:50,low:0.35,s:[1.8,2.8],cols:['#4A783C','#567E42']}
],
screen:{a:126,r:92,y:4.4,w:12,h:6.8,foot:0},
signs:[{a: -94,r:80.3,y:8.2,s:0.8,cell:0},{a:66,r:84,y:1.7,s:0.7,cell:1},{a:224,r:84,y:1.7,s:0.7,cell:2}],
style:{
seat:'#1F3FA8',seatDark:'#172E7C',fill:0.82,crowdMax:760,
grass:{light:'#8CA84A',dark:'#7E9A3E',edge:'#7E9A3A'},mow:'bands',mowWidth:7,mowContrast:0.6,exitA:11.4,
cushion:{cols:['#2E8B57','#F2C230','#7A1F3A'],len:6},
nameCell:{bg:'#2E6B4A',fg:'#F4F4F0',ac:'#F2C230'},
signCells:[{text:'TRAIN HAS RIGHT OF WAY',bg:'#F2C230',fg:'#222222',ac:'#C8342A'},{text:'THE CLOUD IS NORMAL',bg:'#A9D6A6',fg:'#22402E'}],
fans:{home:['#7A1F3A','#F2C230'],away:['#1F57C4','#F4F4F0'],homeShare:0.45,awayShare:0.12},
sponsors:['SUGAR BY THE TRUCK','MINT GREEN PAINT ONLY','GOAT WATER AT LUNCH','ISLAND ICE BLOCKS'],
shirts:['#7A1F3A','#F2C230','#F4F4F0','#FFFFFF','#2E8B57','#FB8C00','#6FA8DC','#C8342A','#E86A5B','#1F57C4','#F4F1EA','#222222']
}
});

G.define({
id:'repellent',name:'Repellent Park',short:'Repellent Park',country:'SCO',playsAs:'docks',capacity:4000,ambience:['club-crowd','birds'],
blurb:'Red sandstone flats on both sides and a long white club house in the corner. The midges come out at six, which is also when the bar does.',
ground:{apron:'#7A9A44',inner:'#86A24A',outer:'#6E8C42',r:126},
stands:[{a:[-112,-84],tiers:[[81,0.8,85.6,3]],seats:['#FFFFFF'],sec:7,aisle:7,aisleCol:'#C9CED0',front:'#8A9296',back:'#8A9296',high:3.4,ends:'#8A9296'}],
around:[
{kind:'containers',a:0,r:80,n:3,up:2,col:'#1C1F22'},{kind:'containers',a:180,r:80,n:4,up:2,col:'#1C1F22'},
{kind:'lowclub',a:42,r:93,w:52,d:11,parts:5,tower:5.4,steps:true,col:'#EDECE8',roof:'#4B4A50',turn:6},
{kind:'marquee',a:18,r:88,w:10,d:8,h:2.8},{kind:'tents',a:[24,30],r:86,n:2,w:5,y:0,cols:['#F4F4F0']},

{kind:'tenement',a: -14,r:142,w:96,h:18,turn:4,col:'#8A4F41'},{kind:'tenement',a:27,r:154,w:78,h:18,turn: -8,col:'#9A5A48'},{kind:'tenement',a: -52,r:168,w:70,h:17,turn:12,col:'#7E4638'},
{kind:'tenement',a:166,r:146,w:92,h:18,turn:4,col:'#9A5A48'},{kind:'tenement',a:207,r:156,w:86,h:18,turn: -6,col:'#8A4F41'},
{kind:'field',a: -96,r:148,w:60,l:100,turn: -6,col:'#2F8A54',edge:'#6E8C42'},{kind:'field',a:92,r:160,w:50,l:120,turn:0,col:'#A8503C',edge:'#8A4A3A'},
{kind:'picket',a:[-82,120],r:81.2,h:1,col:'#F4F4F0',every:2.4},
{kind:'trees',tree:'round',a:[-76,-12],r:[102,122],n:18,low:0.6,s:[1.5,2],cols:['#4E7E3A','#5C8E42','#447034']},{kind:'trees',tree:'round',a:[60,160],r:[100,126],n:34,low:0.6,s:[1.9,2.8],cols:['#4E7E3A','#5C8E42','#447034']},{kind:'trees',tree:'round',a:[162,256],r:[100,126],n:26,low:0.6,s:[1.6,2.3],cols:['#4E7E3A','#5C8E42','#447034']},
{kind:'houses',a:[-70,60],r:[210,300],step:26,h:[13,18],cols:['#8A4F41','#9A5A48','#7E4638','#A8806A']},{kind:'church',a:12,r:330,h:66,towers:1,col:'#6E5A50'},
{kind:'trees',a:[0,360],r:[220,340],n:50,low:0.3,s:[2,3],cols:['#4E7E3A','#447034']},
{kind:'hills',r0:800,rPeak:960,r1:1120,h:62,cols:['#7C8E78','#84929C']}
],
signs:[{a:62,r:84,y:1.6,s:0.8,cell:0},{a: -60,r:84,y:1.5,s:0.7,cell:1},{a:140,r:84,y:1.5,s:0.7,cell:2}],
screen:{a:76,r:92,y:3.6,w:10,h:6,foot:0},
style:{
seat:'#C9CED0',seatDark:'#A4ABAE',fill:0.74,crowdMax:360,
grass:{light:'#8EAC50',dark:'#7E9C44',edge:'#7A9A44'},mow:'bands',mowWidth:5,mowContrast:0.8,boards:'sparse',exitA:42,
cushion:{cols:['#3C2A79','#F4F4F0','#7FD1F2'],len:6},
nameCell:{bg:'#3C2A79',fg:'#FFFFFF',ac:'#7FD1F2'},
signCells:[{text:'MIDGE NETS AT THE BAR',bg:'#3C2A79',fg:'#FFFFFF',ac:'#7FD1F2'},{text:'PLEASE DO NOT CLAP THE MIDGES',bg:'#F4F4F0',fg:'#3C2A79'}],
fans:{home:['#3C2A79','#7FD1F2'],away:['#2E8B57','#F2C230'],homeShare:0.5,awayShare:0.12},
sponsors:['THE BIG UMBRELLA SHOP','CHIMNEYS SWEPT','SQUARE SAUSAGE ROLLS','ITCHY ANKLE CREAM'],
shirts:['#3C2A79','#7FD1F2','#F4F4F0','#FFFFFF','#14264A','#2E8B57','#C8342A','#4A5258','#F4F1EA','#8E6A4A','#F2C230','#7A5AA0']
}
});

G.define({
id:'riversideground',name:'The Riverside Ground',short:'Riverside',country:'IRE',playsAs:'docks',capacity:6000,ambience:['club-crowd','birds'],
blurb:'A striped lawn with a dark wood round it and a low brick club house. Puddles are drawn on the ground map, with their names.',
ground:{apron:'#6F9A42',inner:'#78A248',outer:'#54783A',r:130},
stands:[
{a:[74,90],tiers:[[81,1.8,89.6,8]],seats:['#FFFFFF'],sec:8,aisle:8,aisleCol:'#C9CED0',front:'#4A5258',back:'#8A9296',high:9,ends:'#8A9296'},
{a:[95,111],tiers:[[81,1.8,89.6,8]],seats:['#FFFFFF'],sec:8,aisle:8,aisleCol:'#C9CED0',front:'#4A5258',back:'#8A9296',high:9,ends:'#8A9296'},
{a:[116,132],tiers:[[81,1.8,89.6,8]],seats:['#FFFFFF'],sec:8,aisle:8,aisleCol:'#C9CED0',front:'#4A5258',back:'#8A9296',high:9,ends:'#8A9296'}
],
around:[
{kind:'containers',a:0,r:80,n:3,up:2,col:'#1C1F22'},{kind:'containers',a:180,r:80,n:4,up:2,col:'#1C1F22'},

{kind:'lowclub',a: -3,r:96,w:58,d:13,h:4,parts:3,rise:3.6,col:'#7A4036',roof:'#2F2F33',trim:'#A8A298'},
{kind:'tents',a:[-13.5,-8.8],r:85.6,n:2,w:3.4,y:0,cols:['#F4F4F2']},
{kind:'marquee',a:28.5,r:92,w:14,d:9,h:3,rise:3},{kind:'marquee',a:39,r:92,w:14,d:9,h:3,rise:3},{kind:'marquee',a:49.5,r:92,w:14,d:9,h:3,rise:3},
{kind:'cars',a:58,d:112,from: -30,to:30,rows:2},

{kind:'trees',tree:'round',a:[-120,66],r:[124,148],n:74,low:0.6,s:[2.5,3.5],cols:['#3F5A38','#37502F','#486640','#304828']},{kind:'trees',tree:'round',a:[66,240],r:[104,136],n:60,low:0.6,s:[2.3,3.3],cols:['#3F5A38','#37502F','#486640','#304828']},
{kind:'grove',tree:'spruce',a:[9.5,10],r:[122,123],n:1,low:1,s:[3.6,3.7],cols:['#2A4230']},{kind:'grove',tree:'spruce',a:[-70,20],r:[140,156],n:12,low:0.6,s:[2.2,2.9],cols:['#2A4230','#334E38']},
{kind:'ridge',a:[-64,74],r0:380,rPeak:640,r1:900,h:84,n:26,teeth:0.15,cols:['#5E7E4E','#648454']},
{kind:'field',a: -90,r:196,w:90,l:120,col:'#83AC50',edge:'#54783A'},{kind:'field',a:90,r:190,w:90,l:120,col:'#83AC50',edge:'#54783A'},{kind:'posts',a:92,r:196,l:96,turn:4},
{kind:'water',a: -90,d:270,far:300,len:700,cols:['#6E8894','#5E7C8A']},
{kind:'road',a:180,d:146,w:10,len:600},{kind:'houses',a:[150,212],r:[168,250],step:18,h:[7,10],cols:['#8A4F41','#9A5B4A','#7A4036','#B08A76']}
],
signs:[{a:64,r:84,y:1.6,s:0.8,cell:0},{a: -46,r:84,y:1.5,s:0.7,cell:1},{a: -110,r:84,y:1.5,s:0.7,cell:2}],
screen:{a: -34,r:92,y:4,w:11,h:6.4,foot:0},
style:{
seat:'#9AA6AA',seatDark:'#7A868A',fill:0.9,crowdMax:520,
grass:{light:'#83AC50',dark:'#6F9A42',edge:'#6F9A42'},mow:'bands',mowWidth:6,mowContrast:1,boards:'sparse',exitA: -3,
cushion:{cols:['#2E6FB5','#F4F4F0','#169B62'],len:6},
nameCell:{bg:'#2E6FB5',fg:'#FFFFFF',ac:'#F2C230'},
signCells:[{text:'WELLIES AT DEEP POINT',bg:'#2E6FB5',fg:'#FFFFFF',ac:'#F2C230'},{text:'START DELAYED BY RAIN AGAIN',bg:'#F4F4F0',fg:'#2E6FB5'}],
fans:{home:['#2E6FB5','#F4F4F0'],away:['#169B62','#F2C230'],homeShare:0.5,awayShare:0.12},
sponsors:['MOPS AND BUCKETS','WET PITCH INSPECTIONS','SODA BREAD, WARM','SUPER SOPPER SERVICING'],
shirts:['#2E6FB5','#F4F4F0','#FFFFFF','#169B62','#14264A','#6FA8DC','#C8342A','#4A5258','#F4F1EA','#F2C230','#8E6A4A','#FB8C00']
}
});

G.define({
id:'bigtree',name:'The Big Tree Ground',short:'Big Tree',country:'ZIM',playsAs:'koppie',capacity:9000,ambience:['big-crowd','birds'],
blurb:'One side of this ground is trees and nothing else. The old stand has a wavy edge to its roof, and the best seats are under the trees, free.',
ground:{apron:'#A9AC58',inner:'#B4B05A',outer:'#A09A5C',r:126},
stands:[
{a:[166,226],tiers:[[81,1.4,96,9.4]],seats:['#FFFFFF','#EDEDEA'],sec:7,aisle:7,aisleCol:'#8E9296',front:'#E4E2D6',back:'#C9C6B8',high:12.6,ends:'#C9C6B8',floors:1,
roof:{kind:'scallop',r0:84,r1:99,y0:14.6,y1:13.2,n:14,drop:2,col:'#C9CCC4',under:'#A4A69C',edge:'#E9E7DC',steel:'#26282B',colR:94,colY:8}},
{a:[228,262],tiers:[[81,1,90,5.4]],plain:['#A8654A','#B4705A'],seats:['#FFFFFF'],sec:8,aisle:8,aisleCol:'#8A5440',front:'#A8654A',back:'#A8654A',high:5.8,ends:'#A8654A'},
{a:[265,290],tiers:[[81,1.6,89,7]],seats:['#7FCB8A','#6FBF7C'],sec:8,aisle:8,aisleCol:'#C9CED0',front:'#2E7A4A',back:'#8A9296',high:7.8,ends:'#8A9296'}
],
blocks:[{a:18,r:95,w:24,d:11,floors:3,fh:3.6,wall:'#B58070',rail:'#E9DFD2',roofCol:'#8E5E50',open:2}],
banks:[{a:[36,160],prof:[[80,0.1],[86,0.9],[92,1.6],[98,1.8],[104,0]],cols:['#A9AC58','#9EA250','#B4B662'],fill:0.45}],
lights:[{kind:'mast',a:[34,164,230,-32],r:108,h:46,hw:10,hh:7}],
around:[
{kind:'containers',a:0,r:80,n:4,up:2,col:'#15181C'},{kind:'containers',a:180,r:80,n:4,up:1,col:'#15181C'},

{kind:'trees',tree:'round',a:[30,162],r:[98,112],n:74,low:0.7,s:[2.9,3.6],cols:['#4F6B35','#587640','#465F2E']},{kind:'trees',tree:'rain',a:[70,72],r:[99,100],n:1,low:1,s:[4.4,4.5],cols:['#4F6B35']},
{kind:'lowclub',a: -24,r:92,w:26,d:9,col:'#E4DCCB',roof:'#8E4B3A',rise:2.8},{kind:'lowclub',a: -43,r:93,w:18,d:9,col:'#D8CFBC',roof:'#6E8A70',rise:2.4},
{kind:'tents',a:[-15,-10],r:85,n:2,w:4.4,y:0,cols:['#2E7A4A','#F2C230']},
{kind:'trees',tree:'thorn',a:[-60,28],r:[108,150],n:24,low:0.6,s:[1.8,2.6],cols:['#5E7638','#6A8240','#546C32']},{kind:'trees',tree:'round',a:[-58,30],r:[112,160],n:20,low:0.5,s:[1.9,2.8],cols:['#4F6B35','#587640']},
{kind:'trees',tree:'thorn',a:[160,300],r:[112,200],n:30,low:0.5,s:[1.7,2.5],cols:['#5E7638','#6A8240']},
{kind:'road',a:90,d:124,w:10,len:620},{kind:'road',a:180,d:124,w:10,len:620},
{kind:'houses',a:[0,360],r:[180,300],step:34,h:[4,7],cols:['#E4DCCB','#C9A98A','#B98A6A','#D8CFBC']},{kind:'flats',a:200,d:260,from: -90,to:60,w:20,gap:30,h:[26,44],cols:['#C9BFA8','#D8CFBC']},
{kind:'trees',tree:'thorn',a:[0,360],r:[200,360],n:60,low:0.3,s:[1.8,2.8],cols:['#5E7638','#6A8240','#546C32']}
],
screen:{a: -62,r:94,y:5,w:15,h:8.4,foot:0},
signs:[{a:206,r:80.2,y:0.8,s:0.6,cell:0},{a: -36,r:84,y:1.6,s:0.7,cell:1},{a:98,r:84,y:1.8,s:0.8,cell:2}],
style:{
seat:'#9A9EA2',seatDark:'#7A7E82',fill:0.86,crowdMax:900,
grass:{light:'#A4B456',dark:'#94A64A',edge:'#A2AE54'},mow:'bands',mowWidth:7,mowContrast:0.5,exitA:18,
cushion:{cols:['#D22630','#FCD116','#2E8B57'],len:6},
nameCell:{bg:'#2E6B3A',fg:'#FCD116',ac:'#D22630'},
signCells:[{text:'THE TREE IS NOT OUT',bg:'#FCD116',fg:'#1A1A1A',ac:'#D22630'},{text:'BRING YOUR OWN CHAIR',bg:'#2E6B3A',fg:'#FFFFFF'}],
fans:{home:['#D22630','#FCD116'],away:['#1F57C4','#F4F4F0'],homeShare:0.5,awayShare:0.1},
sponsors:['SHADE BY THE HOUR','WIDE STREET TAXIS','DRUMS TUNED HERE','PEANUTS IN A CONE'],
shirts:['#D22630','#FCD116','#2E8B57','#F4F4F0','#FFFFFF','#1A1A1A','#3F82D9','#FB8C00','#F4F1EA','#8BC34A','#E86A5B','#14264A']
}
});

G.define({
id:'harbourcrane',name:'The Harbour Crane Ground',short:'Harbour Crane',country:'NED',playsAs:'docks',capacity:3500,ambience:['club-crowd','wind'],
blurb:'Flat as a table, with an airport over the fence. The cranes it is named after are on the skyline. The planes are a good deal nearer.',
ground:{apron:'#5C8433',inner:'#648C3A',outer:'#5A7E36',r:130},
stands:[{a:[-58,-40],tiers:[[81,1,86.6,4]],seats:['#FFFFFF'],sec:6,aisle:6,aisleCol:'#C9CED0',front:'#8A9296',back:'#8A9296',high:4.6,ends:'#8A9296'}],
around:[
{kind:'containers',a:0,r:80,n:3,up:2,col:'#20242A'},{kind:'containers',a: -14,r:82,n:3,up:1,col:'#20242A'},{kind:'containers',a:180,r:80,n:5,up:2,col:'#20242A'},
{kind:'lowclub',a:33,r:94,w:44,d:13,parts:3,rise:4,col:'#C9B8A0',roof:'#7C2A2C'},
{kind:'camtower',a:17.5,r:87,w:4.6,h:9.4,levels:2,cloth:'#15181C',clothTo:3.2},
{kind:'tents',a:[50,76],r:85,n:7,w:4.2,y:0,cols:['#F8F8F5']},
{kind:'ditch',a:[66,340],r:101,w:5,bridges:[96,150,220,288],col:'#54707E'},

{kind:'picket',a:[-38,30],r:118,h:2.4,col:'#8A9296',every:2.6,rails:3},
{kind:'field',a: -4,r:196,w:320,l:110,col:'#8E9290',edge:'#9AA07E'},
{kind:'airliner',a: -11,r:168,s:1,tail:'#2E8B57',turn:8},{kind:'airliner',a:10,r:174,s:1,tail:'#E0582A',turn: -172},{kind:'airliner',a: -30,r:186,s:1.05,tail:'#1F57C4',turn:14},{kind:'airliner',a:27,r:196,s:1.05,tail:'#C8342A',turn:4},
{kind:'ctower',a: -20,r:236,h:34},{kind:'hall',a:4,r:262,w:120,d:24,h:11,roof:'flat',col:'#B9C0C4',roofCol:'#D4D8DA'},
{kind:'cranes',a:[-52,-46,-39,44],r:640,h:84,col:'#2E6FB5'},
{kind:'trees',tree:'round',a:[60,330],r:[110,128],n:48,low:0.6,s:[1.5,2.2],cols:['#3B5636','#486640','#54744A']},{kind:'grove',tree:'poplar',a:[70,320],r:[128,140],n:34,low:0.5,row:true,s:[1.7,2.3],cols:['#486640','#54744A']},
{kind:'road',a:180,d:160,w:26,len:900},
{kind:'houses',a:[200,300],r:[150,210],step:14,h:[2.6,3.6],cols:['#8A6E54','#7E8A6A','#A8806A','#6E7E86']},
{kind:'flats',a:150,d:330,from: -120,to:60,w:26,gap:40,h:[34,56],cols:['#C9C6BC','#B9B2A4']}
],
signs:[{a:46,r:84,y:1.6,s:0.8,cell:0},{a: -24,r:84,y:1.5,s:0.7,cell:1},{a:96,r:84,y:1.5,s:0.7,cell:2}],
screen:{a: -72,r:92,y:3.6,w:10,h:6,foot:0},
style:{
seat:'#A9C4D4',seatDark:'#88A6B8',fill:0.78,crowdMax:340,
grass:{light:'#66903A',dark:'#588030',edge:'#5C8433'},mow:'bands',mowWidth:7,mowContrast:0.7,boards:'sparse',exitA:33,
cushion:{cols:['#133A32','#FF6600','#F4F4F0'],len:6},
nameCell:{bg:'#133A32',fg:'#FFFFFF',ac:'#FF6600'},
signCells:[{text:'PLANES DO NOT COUNT AS SIXES',bg:'#FF6600',fg:'#FFFFFF',ac:'#133A32'},{text:'PLAY STOPS FOR THE 14:20',bg:'#F4F4F0',fg:'#133A32'}],
fans:{home:['#FF6600','#133A32'],away:['#1F57C4','#F4F4F0'],homeShare:0.5,awayShare:0.12},
sponsors:['EAR PLUGS BY THE PAIR','CLOGS RESOLED','CRANE HIRE, LARGE','RAW HERRING, ONIONS FREE'],
shirts:['#FF6600','#F4F4F0','#FFFFFF','#133A32','#2E5FA8','#6FA8DC','#F4F1EA','#4A5258','#C8342A','#8E6A4A','#F2C230','#222222']
}
});

G.define({
id:'redroofs',name:'The Red Roof Ground',short:'Red Roof',country:'USA',playsAs:'highrise',capacity:20000,ambience:['big-crowd','birds'],
blurb:'Four flat red roofs in a half ring, and no shade at all on the other side. It rains at four every afternoon. You could set the tea interval by it.',
ground:{apron:'#6F9A4C',inner:'#C9C4B4',outer:'#6E9650',r:124},deckShade:[10,17,0.35],
stands:[
{a:[-74,-24],tiers:[[81,1.2,94,8]],seats:['#FFFFFF','#E4E9F6'],sec:7,aisle:7,aisleCol:'#E8E4D8',front:'#EFE6CF',back:'#E6CFA0',high:9,ends:'#E6CFA0',floors:2,
roof:{kind:'flat',r0:83,r1:100,y0:14.6,y1:13.4,col:'#E2392B',under:'#5A3A36',edge:'#E2392B',steel:'#8E2F27',colR:92,colY:7}},
{a:[24,74],tiers:[[81,1.2,94,8]],seats:['#FFFFFF','#E4E9F6'],sec:7,aisle:7,aisleCol:'#E8E4D8',front:'#EFE6CF',back:'#E6CFA0',high:9,ends:'#E6CFA0',floors:2,
roof:{kind:'flat',r0:83,r1:100,y0:14.6,y1:13.4,col:'#E2392B',under:'#5A3A36',edge:'#E2392B',steel:'#8E2F27',colR:92,colY:7}},
{a:[78,108],tiers:[[81,1.2,92,6.8]],seats:['#FFFFFF','#E4E9F6'],sec:7,aisle:7,aisleCol:'#E8E4D8',front:'#EFE6CF',back:'#E6CFA0',high:8,ends:'#E6CFA0',
roof:{kind:'flat',r0:84,r1:98,y0:12.8,y1:11.8,col:'#E2392B',under:'#5A3A36',edge:'#E2392B',steel:'#8E2F27',colR:91,colY:6}},
{a:[-108,-78],tiers:[[81,1.2,92,6.8]],seats:['#FFFFFF','#E4E9F6'],sec:7,aisle:7,aisleCol:'#E8E4D8',front:'#EFE6CF',back:'#E6CFA0',high:8,ends:'#E6CFA0',
roof:{kind:'flat',r0:84,r1:98,y0:12.8,y1:11.8,col:'#E2392B',under:'#5A3A36',edge:'#E2392B',steel:'#8E2F27',colR:91,colY:6}},
{a:[140,168],tiers:[[81,1,91,6.2]],seats:['#FFFFFF','#E4E9F6'],sec:7,aisle:7,aisleCol:'#FFFFFF',front:'#F4F4F0',back:'#F4F4F0',high:7,ends:'#F4F4F0'},
{a:[194,222],tiers:[[81,1,91,6.2]],seats:['#FFFFFF','#E4E9F6'],sec:7,aisle:7,aisleCol:'#FFFFFF',front:'#F4F4F0',back:'#F4F4F0',high:7,ends:'#F4F4F0'}
],
lights:[{kind:'mast',a:[50,122,180,238,-50,14.5],r:112,h:46,hw:9,hh:7}],
around:[
{kind:'containers',a:0,r:81,n:4,up:2,col:'#15181C'},{kind:'containers',a:180,r:81,n:4,up:2,col:'#15181C'},

{kind:'lowclub',a:0,r:114,w:66,d:14,h:8,rise:6.4,parts:3,col:'#E6CFA0',roof:'#E2392B',trim:'#EFE6CF'},{kind:'gablehouse',a: -13,r:90,w:8,d:9,h:6.6,rise:3,col:'#EAD8AE',roof:'#E2392B'},{kind:'gablehouse',a:13,r:90,w:8,d:9,h:6.6,rise:3,col:'#EAD8AE',roof:'#E2392B'},
{kind:'grove',tree:'date',a:[-112,112],r:[106,112],n:24,low:0.5,row:true,s:[0.9,1.15],cols:['#5E7A3C','#6C8846']},{kind:'trees',tree:'palm',a:[112,250],r:[100,116],n:22,low:0.5,s:[1.4,2],cols:['#4E7E3A','#5C8C44']},
{kind:'trees',tree:'round',a:[0,360],r:[128,190],n:60,low:0.45,s:[1.7,2.6],cols:['#4C7A3A','#588644','#416C32']},
{kind:'water',a:0,d:150,far:176,len:700,cols:['#4F8AA0','#5E9AAE']},{kind:'cars',a: -90,d:124,from: -60,to:60,rows:3},
{kind:'field',a:90,r:178,w:110,l:120,round:true,col:'#7FAE54',edge:'#6E9650'},{kind:'field',a:200,r:190,w:90,l:120,col:'#7FAE54',edge:'#6E9650'},
{kind:'houses',a:[0,360],r:[230,360],step:34,h:[4,7],cols:['#F1EEE4','#E8D9B8','#E6CFA0','#D9A890']},
{kind:'trees',tree:'round',a:[0,360],r:[240,400],n:60,low:0.3,s:[1.9,3],cols:['#4C7A3A','#588644']}
],
ribbon:{n:16,r:80.7,y:0.6,s:0.95,skip:[[-20,20],[109,222],[223,251]]},
screen:{a:124,r:92,y:5,w:15,h:8.4,foot:0},
signs:[{a: -49,r:80.2,y:0.8,s:0.7,cell:0},{a:154,r:80.2,y:0.8,s:0.6,cell:1},{a:208,r:80.2,y:0.8,s:0.6,cell:2}],
style:{
seat:'#23458F',seatDark:'#1A346E',fill:0.86,crowdMax:1200,
grass:{light:'#6BA253',dark:'#5F9147',edge:'#5F9147'},mow:'bands',mowWidth:7,mowContrast:0.7,exitA:12.6,
cushion:{cols:['#C8342A','#F4F4F0','#1F3F8F'],len:6},
nameCell:{bg:'#E2392B',fg:'#FFFFFF',ac:'#E6CFA0'},
signCells:[{text:'RAIN AT FOUR, AS USUAL',bg:'#1F3F8F',fg:'#FFFFFF',ac:'#E2392B'},{text:'DO NOT FEED THE ALLIGATOR',bg:'#E6CFA0',fg:'#8E2F27'}],
fans:{home:['#1F3F8F','#C8342A'],away:['#2E8B57','#F2C230'],homeShare:0.4,awayShare:0.2},
sponsors:['ICED TEA, NO ICE LEFT','SUN HATS TO LET','GOLF CART PARTS','AIR CON REPAIRS, 24 HOURS'],
shirts:['#1F3F8F','#C8342A','#F4F4F0','#FFFFFF','#2E8B57','#F2C230','#7A1F3A','#FB8C00','#6FA8DC','#222222','#F4F1EA','#E86A5B']
}
});

G.define({
id:'glasstowers',name:'The Glass Tower Park',short:'Glass Tower',country:'CAN',playsAs:'highrise-cc',capacity:800,ambience:['birds','suburb','city'],
blurb:'A park with a red shed and two glass towers cut off at an angle. The leaves come down in October, and so does the first snow.',
ground:{apron:'#78A246',inner:'#7EA64A',outer:'#6C9240',r:132},
around:[
{kind:'containers',a:0,r:80,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:80,n:3,up:1,col:'#1C1F22'},

{kind:'lowclub',a:12.5,r:90,w:30,d:8,h:3.4,col:'#7A2E25',roof:'#5A2420',rise:1.8,trim:'#C9BFA8'},{kind:'field',a: -12,r:86,w:18,l:4,col:'#D9466A',edge:'#F2C230'},{kind:'field',a: -26,r:87,w:14,l:4,col:'#F2C230',edge:'#D9466A'},

{kind:'trees',tree:'round',a:[-100,64],r:[111,126],n:46,low:0.6,s:[1.9,2.8],cols:['#D99A2B','#E0AC3C','#C98A26','#B9A03A']},{kind:'grove',tree:'spruce',a:[-96,62],r:[111,132],n:24,low:0.6,s:[1.7,2.6],cols:['#2F4636','#385240','#28402F']},
{kind:'trees',tree:'round',a:[64,260],r:[96,124],n:38,low:0.6,s:[1.8,2.7],cols:['#D99A2B','#8E9A3C','#6E8C3A','#C98A26']},{kind:'grove',tree:'spruce',a:[70,256],r:[100,130],n:18,low:0.5,s:[1.6,2.4],cols:['#2F4636','#385240']},

{kind:'glasstowers',a:[-19,-13.5,9.5,15,-26,22,29,-34,37],r:400,w:34,h:[96,124,132,84,62,74,54,48,42],slant:[1,-1,1,0,0,-1,0,0,0],cols:['#5F8FB8','#6E9CC2','#5480AA','#8FA8B8','#7A8E9C']},
{kind:'railway',a:90,d:146,from: -50,cars:3,cols:['#F4F4F0','#C8342A']},{kind:'road',a:90,d:160,w:10,len:620},
{kind:'picket',a:[100,260],r:81.6,h:0.9,every:2.6,col:'#E9E6DC',rails:1},{kind:'cars',a:90,d:126,from: -50,to:50,rows:1},
{kind:'flats',a:8,d:190,from: -110,to:110,w:24,gap:18,h:[12,20],cols:['#B98A6A','#C9C4B4','#A5674A']},
{kind:'houses',a:[40,330],r:[180,260],step:22,h:[5,8],cols:['#E4DCCB','#8FA3AE','#C9A98A','#B9C0C4']},
{kind:'hills',r0:420,rPeak:560,r1:720,h:34,cols:['#A89A62','#B2A46C']}
],
screen:{a:60,r:90,y:3.2,w:9,h:5.4,foot:0},
signs:[{a: -50,r:84,y:1.5,s:0.7,cell:0},{a:34,r:84,y:1.5,s:0.7,cell:1},{a:140,r:84,y:1.5,s:0.7,cell:2}],
style:{
seat:'#7A2E25',seatDark:'#5A2420',fill:0.6,crowdMax:200,
grass:{light:'#7AA846',dark:'#6F9C3C',edge:'#6F9C3C'},mow:'bands',mowWidth:7,mowContrast:0.4,boards:'sparse',exitA:12.5,
cushion:{cols:['#C8342A','#F4F4F0'],len:6},
nameCell:{bg:'#7A2E25',fg:'#FFFFFF',ac:'#D99A2B'},
signCells:[{text:'LEAVES COUNT AS FOUR',bg:'#D99A2B',fg:'#3A2420',ac:'#7A2E25'},{text:'SNOW STOPS PLAY',bg:'#F4F4F0',fg:'#2F5FA0'}],
fans:{home:['#C8342A','#F4F4F0'],away:['#1F57C4','#F2C230'],homeShare:0.4,awayShare:0.14},
sponsors:['RAKES AND BARROWS','DOUBLE COFFEE, DOUBLE CREAM','WOOL SOCKS','PANCAKES UNTIL NOON'],
shirts:['#C8342A','#F4F4F0','#FFFFFF','#1F57C4','#2E8B57','#F2C230','#222222','#8E6A4A','#4A5258','#6FA8DC','#F4F1EA','#FB8C00']
}
});

G.define({
id:'corniche',name:'The Corniche Ground',short:'Corniche',country:'UAE',playsAs:'grand',capacity:20000,ambience:['big-crowd','wind'],
blurb:'One enormous shell of a roof, like half a clam, and low blue seats everywhere else. Past the last row it is sand until the next country.',
ground:{apron:'#8E8A80',inner:'#C9B08A',outer:'#CDB48E',r:140},deckShade:[16,30,0.6],
stands:[
{a:[-54,54],tiers:[[81,1.2,95,8],[98,11,112,20]],seats:['#FFFFFF','#DDE2F2'],sec:7,aisle:7,aisleCol:'#B9B4A6',front:'#E4DFD0',band:{kind:'wall',wall:'#E4DFD0'},inner:'#3A3F48',back:'#DAD7CF',high:22,ends:'#DAD7CF',floors:3,
roof:{kind:'clam',r0:88,r1:122,y0:34,top:44,foot:14,col:'#DAD7CF',under:'#B9B4A8',legs:8,legR:114,legY:14}},
{a:[60,108],tiers:[[81,1,91,6]],seats:['#FFFFFF','#DDE2F2'],sec:7,aisle:7,aisleCol:'#C9C2B0',front:'#E4DFD0',back:'#E4DFD0',high:6.6,ends:'#E4DFD0'},
{a:[110,144],tiers:[[81,1,91,6]],plain:['#E0A528','#E8B23C'],sec:7,aisle:7,aisleCol:'#C9C2B0',front:'#E4DFD0',back:'#E4DFD0',high:6.6,ends:'#E4DFD0'},
{a:[148,212],tiers:[[81,1,92,6.6]],seats:['#FFFFFF','#DDE2F2'],sec:7,aisle:7,aisleCol:'#C9C2B0',front:'#E4DFD0',back:'#E4DFD0',high:7.2,ends:'#E4DFD0',roof:{kind:'flat',r0:84,r1:97,y0:12,y1:11,col:'#E4E1D8',under:'#8E8A80',edge:'#F2F1EC',steel:'#D9D7D0',colR:92,colY:6}},
{a:[216,250],tiers:[[81,1,91,6]],plain:['#E0A528','#E8B23C'],sec:7,aisle:7,aisleCol:'#C9C2B0',front:'#E4DFD0',back:'#E4DFD0',high:6.6,ends:'#E4DFD0'},
{a:[252,300],tiers:[[81,1,91,6]],seats:['#FFFFFF','#DDE2F2'],sec:7,aisle:7,aisleCol:'#C9C2B0',front:'#E4DFD0',back:'#E4DFD0',high:6.6,ends:'#E4DFD0'}
],
lights:[{kind:'mast',a:[62,112,146,214,248,298],r:112,h:50,hw:9,hh:8}],
around:[

{kind:'flats',a:180,d:420,from: -320,to:320,w:46,gap:4,h:[30,38],cols:['#CDBFA5','#D8CBB2']},{kind:'flats',a:96,d:520,from: -120,to:260,w:40,gap:10,h:[26,36],cols:['#CDBFA5','#C4B69C']},
{kind:'field',a: -90,r:206,w:120,l:120,round:true,col:'#5E9A44',edge:'#C9B08A'},{kind:'field',a: -122,r:250,w:120,l:120,round:true,col:'#5E9A44',edge:'#C9B08A'},
{kind:'grove',tree:'date',a:[56,304],r:[104,110],n:34,low:0.5,row:true,s:[0.85,1.05],cols:['#5E7A3C','#6C8846']},
{kind:'cars',a:90,d:150,from: -70,to:70,rows:4},{kind:'road',a:180,d:190,w:18,len:900},
{kind:'trees',tree:'thorn',a:[40,320],r:[170,360],n:34,low:0.3,s:[1,1.5],cols:['#7E8A54','#6E7A48']}
],
ribbon:{n:34,r:80.7,y:0.6,s:0.95},
screen:{a:126,r:97,y:8.6,w:20,h:10,foot:7},
signs:[{a:30,r:96.6,y:9.2,s:1,cell:0},{a: -30,r:96.6,y:9.2,s:1,cell:1},{a:196,r:80.2,y:0.8,s:0.6,cell:2}],
style:{
seat:'#23346B',seatDark:'#1A2850',fill:0.82,crowdMax:1300,
grass:{light:'#5C9048',dark:'#4F7F3C',edge:'#5A8A44'},mow:'bands',mowWidth:7,mowContrast:0.8,exitA:24,
cushion:{cols:['#23346B','#E0A528','#F4F4F0'],len:6},
nameCell:{bg:'#23346B',fg:'#F2F1EC',ac:'#E0A528'},
signCells:[{text:'SHADE THIS SIDE ONLY',bg:'#E0A528',fg:'#23346B',ac:'#F4F4F0'},{text:'PLEASE SHAKE YOUR SHOES OUT',bg:'#F4F4F0',fg:'#23346B'}],
fans:{home:['#23346B','#E0A528'],away:['#2E8B57','#F4F4F0'],homeShare:0.4,awayShare:0.18},
sponsors:['SAND SWEPT DAILY','KARAK TEA TO GO','WINDSCREEN WASHERS','FALCON HOTEL'],
shirts:['#23346B','#E0A528','#F4F4F0','#FFFFFF','#2E8B57','#3F82D9','#C8342A','#FB8C00','#222222','#F4F1EA','#6FA8DC','#8BC34A']
}
});

G.define({
id:'pineflats',name:'The Umbrella Pine Ground',short:'Umbrella Pine',country:'ITA',playsAs:'village',capacity:600,ambience:['birds','suburb'],
blurb:'Flat-topped pines, washing on the balconies and a racecourse next door. A ball over the white rail belongs to whichever horse finds it.',
ground:{apron:'#8E9A55',inner:'#96A05A',outer:'#A2A062',r:124},
around:[
{kind:'containers',a:0,r:80,n:3,up:1,col:'#1C1F22'},

{kind:'grove',tree:'umbrella',a:[-62,60],r:[96,100],n:17,low:0.7,row:true,s:[2.3,2.9],cols:['#3E5B33','#4A673C','#36502C'],trunk:'#6B4C3A'},{kind:'grove',tree:'umbrella',a:[-60,62],r:[114,122],n:14,low:0.5,row:true,s:[2.4,3],cols:['#3E5B33','#36502C'],trunk:'#6B4C3A'},
{kind:'flats',a:0,d:150,from: -150,to:150,w:44,gap:7,h:[15,18],cols:['#C9A272','#A5674A','#D4B080']},{kind:'flats',a:2,d:190,from: -160,to:170,w:36,gap:12,h:[18,24],cols:['#A5674A','#D4B080','#C9A272']},

{kind:'rail',a:90,d:104,len:420},{kind:'rail',a:90,d:134,len:420},{kind:'field',a:90,r:119,w:28,l:420,col:'#7FA650',edge:'#8E9A55'},{kind:'field',a:90,r:152,w:24,l:420,col:'#B08C66',edge:'#A2A062'},
{kind:'grove',tree:'umbrella',a:[66,122],r:[172,180],n:12,low:0.6,row:true,s:[2.4,3.1],cols:['#3E5B33','#4A673C'],trunk:'#6B4C3A'},
{kind:'grove',tree:'umbrella',a:[140,290],r:[98,120],n:20,low:0.6,s:[2.2,2.9],cols:['#3E5B33','#4A673C'],trunk:'#6B4C3A'},{kind:'trees',tree:'round',a:[130,300],r:[110,150],n:24,low:0.5,s:[1.5,2.3],cols:['#5E7638','#4E6A34']},
{kind:'lowclub',a: -32,r:90,w:20,d:7,h:3.2,col:'#E9D9BC',roof:'#A5543B',rise:1.8},{kind:'tents',a:[-22,-14],r:85,n:3,w:4,y:0,cols:['#F8F8F5']},{kind:'cars',a: -70,d:104,from: -24,to:24,rows:1},
{kind:'houses',a:[120,300],r:[190,300],step:34,h:[6,12],cols:['#D9C2A0','#C9A272','#E4D4B4']},
{kind:'ridge',a:[40,150],r0:700,rPeak:900,r1:1080,h:120,n:20,teeth:0.2,cols:['#7E93A8','#889DB0']}
],
screen:{a: -50,r:88,y:3,w:8,h:5,foot:0},
signs:[{a:22,r:84,y:1.5,s:0.7,cell:0},{a:52,r:84,y:1.5,s:0.7,cell:1},{a:140,r:84,y:1.5,s:0.7,cell:2}],
style:{
seat:'#C9A272',seatDark:'#A5674A',fill:0.5,crowdMax:160,
grass:{light:'#8EA052',dark:'#82964A',edge:'#8E9A55'},mow:'bands',mowWidth:7,mowContrast:0.35,boards:'sparse',exitA: -32,
cushion:{cols:['#2E8B57','#F4F4F0','#C8342A'],len:6},
nameCell:{bg:'#3E5B33',fg:'#F4F1EA',ac:'#C9A272'},
signCells:[{text:'HORSES HAVE RIGHT OF WAY',bg:'#F4F4F0',fg:'#3E5B33',ac:'#C8342A'},{text:'PINE NUTS ARE NOT FREE',bg:'#3E5B33',fg:'#F4F1EA'}],
fans:{home:['#1F57C4','#F4F4F0'],away:['#E0582A','#F2C230'],homeShare:0.45,awayShare:0.1},
sponsors:['HORSESHOES FITTED','ICE CREAM, TWO SCOOPS','BALCONY PLANTS','ESPRESSO MACHINES FIXED'],
shirts:['#1F57C4','#F4F4F0','#FFFFFF','#2E8B57','#C8342A','#6FA8DC','#F4F1EA','#14264A','#F2C230','#E86A5B','#8E6A4A','#222222']
}
});

G.define({
id:'twincrown',name:'The Two Tree Ground',short:'Two Tree',country:'PNG',playsAs:'cay',capacity:1500,ambience:['club-crowd','birds'],
blurb:'Two trees so old that they have grown into one. The whole crowd fits under them, with the umbrellas, the food stalls and somebody\'s dog.',
ground:{apron:'#7E9450',inner:'#86A054',outer:'#6E8A48',r:124},
around:[
{kind:'containers',a:0,r:80,n:3,up:1,col:'#1A1D1F'},{kind:'containers',a:180,r:80,n:3,up:1,col:'#1A1D1F'},

{kind:'trees',tree:'rain',a:[15,15.2],r:[100,100.5],n:1,low:1,s:[5.4,5.5],cols:['#33432F']},{kind:'trees',tree:'rain',a:[31,31.2],r:[102,102.5],n:1,low:1,s:[5.6,5.7],cols:['#3A4C35']},

{kind:'tents',a:[10,54],r:86,n:13,w:3.6,y:0,cols:['#C8342A','#2E8B57','#F2C230','#FB8C00']},{kind:'tents',a:[-44,-11],r:87,n:8,w:3.6,y:0,cols:['#F2C230','#C8342A','#3F82D9','#2E8B57']},{kind:'tents',a:[16,44],r:93,n:7,w:3.6,y:0,cols:['#FB8C00','#C8342A','#F2C230']},

{kind:'picket',a:[-120,-10],r:98,h:1.5,col:'#3E7F57',every:0.7,w:0.22},{kind:'field',a: -30,r:95,w:40,l:2.6,col:'#E8D27A',edge:'#7E9450'},{kind:'field',a: -62,r:95,w:46,l:2.6,col:'#E8D27A',edge:'#7E9450'},
{kind:'road',a: -52,d:112,w:10,len:420},{kind:'cars',a: -52,d:111,from: -70,to:80,rows:1},
{kind:'trees',tree:'rain',a:[60,300],r:[112,170],n:14,low:0.6,s:[2.6,3.6],cols:['#3A4C35','#445A3C']},{kind:'trees',tree:'palm',a:[0,360],r:[116,200],n:46,low:0.5,s:[1.5,2.3],cols:['#4E7E3A','#5C8C44','#416C32']},{kind:'trees',tree:'round',a:[-120,80],r:[128,190],n:34,low:0.5,s:[2,3],cols:['#3E6234','#4A703C']},
{kind:'hall',a:62,r:98,w:22,d:9,h:4,roof:'gable',col:'#E4DCCB',roofCol:'#3E7F57'},{kind:'houses',a:[0,360],r:[180,280],step:34,h:[4,7],cols:['#E4DCCB','#9CC3C9','#C9A98A','#B5D3A8']},
{kind:'field',a: -96,r:190,w:130,l:100,round:true,col:'#8CB060',edge:'#6E8A48'},
{kind:'ridge',a:[-70,110],r0:480,rPeak:700,r1:900,h:150,n:26,teeth:0.35,cols:['#4A6A52','#54745A']}
],
screen:{a:78,r:92,y:3.6,w:9,h:5.4,foot:0},
signs:[{a: -56,r:84,y:1.5,s:0.7,cell:0},{a:60,r:84,y:1.5,s:0.7,cell:1},{a:136,r:84,y:1.5,s:0.7,cell:2}],
style:{
seat:'#3E7F57',seatDark:'#2E6444',fill:0.7,crowdMax:300,
grass:{light:'#84A052',dark:'#7A9449',edge:'#7E9450'},mow:'bands',mowWidth:7,mowContrast:0.25,boards:'sparse',exitA:62,
cushion:{cols:['#C8342A','#F2C230','#222222'],len:6},
nameCell:{bg:'#2E6444',fg:'#E8D27A',ac:'#C8342A'},
signCells:[{text:'ONE TREE, TWO TRUNKS',bg:'#E8D27A',fg:'#2E4A34',ac:'#C8342A'},{text:'MIND THE FLOWERS',bg:'#2E6444',fg:'#FFFFFF'}],
fans:{home:['#C8342A','#222222'],away:['#2E8B57','#F2C230'],homeShare:0.45,awayShare:0.1},
sponsors:['UMBRELLAS, ALL COLOURS','COCONUTS OPENED HERE','ROAD CLOSED, GO ROUND','LAWN MOWERS, HEAVY'],
shirts:['#C8342A','#222222','#F2C230','#F4F4F0','#FFFFFF','#2E8B57','#FB8C00','#3F82D9','#E86A5B','#8BC34A','#F4F1EA','#7A5AA0']
}
});

G.define({
id:'gravelring',name:'The Gravel Ground',short:'Gravel',country:'OMA',playsAs:'westville',capacity:900,ambience:['club-crowd','wind'],
blurb:'There is no grass here, only gravel, a white wall and a lot of mountain. Fielders do not dive twice.',
ground:{apron:'#A58873',inner:'#B08E74',outer:'#B5764F',r:112},
around:[
{kind:'containers',a:0,r:80,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:80,n:3,up:1,col:'#1C1F22'},

{kind:'boundwall',a:[-150,122],r:99,h:2.6,col:'#E9E4DA'},

{kind:'hall',a:13.5,r:87,w:9,d:5,h:3.4,roof:'flat',col:'#F4F4F0',roofCol:'#E4E4DE'},{kind:'tents',a:[-24,-11],r:85,n:3,w:5,y:0,cols:['#E9E4DA','#C9B08A']},

{kind:'ridge',a:[-86,92],r0:150,rPeak:300,r1:460,h:112,n:34,teeth:0.6,cols:['#8C7B70','#9A7E6A'],rock:'#75675F'},{kind:'ridge',a:[-120,130],r0:420,rPeak:640,r1:860,h:210,n:36,teeth:0.5,cols:['#C9743F','#B86E44'],rock:'#9A6A50'},

{kind:'hall',a:160,r:124,w:46,d:16,h:8,roof:'gable',col:'#F1EDE4',roofCol:'#E9E9E6'},{kind:'hall',a:186,r:128,w:40,d:16,h:9,roof:'gable',col:'#F4F1EA',roofCol:'#E4E4E0'},{kind:'hall',a:212,r:126,w:42,d:16,h:8,roof:'gable',col:'#F1EDE4',roofCol:'#E9E9E6'},
{kind:'field',a:146,r:168,w:60,l:44,col:'#5E9A44',edge:'#B5764F'},{kind:'grove',tree:'date',a:[140,236],r:[106,112],n:14,low:0.6,row:true,s:[0.8,1],cols:['#5E7A3C','#6C8846']},
{kind:'cars',a:226,d:112,from: -30,to:30,rows:2},{kind:'trees',tree:'thorn',a:[0,360],r:[116,150],n:24,low:0.5,s:[0.9,1.4],cols:['#7E8A54','#6E7A48']},
{kind:'houses',a:[126,236],r:[190,280],step:24,h:[5,9],cols:['#E9E4DA','#D8CBB2','#E4D4B4']}
],
screen:{a:46,r:92,y:3.4,w:9,h:5.4,foot:0},
signs:[{a: -40,r:84,y:1.5,s:0.7,cell:0},{a:64,r:84,y:1.5,s:0.7,cell:1},{a:140,r:84,y:1.5,s:0.7,cell:2}],
style:{
seat:'#E9E4DA',seatDark:'#C9C2B0',fill:0.6,crowdMax:200,
grass:{light:'#AE917B',dark:'#A58873',edge:'#A58873'},mow:'bands',mowWidth:7,mowContrast:0.15,boards:'sparse',exitA:160,
cushion:{cols:['#F4F4F0','#E9E4DA'],len:6},
nameCell:{bg:'#7A3A2A',fg:'#F4F1EA',ac:'#C9743F'},
signCells:[{text:'KNEE PADS FOR HIRE',bg:'#F4F4F0',fg:'#7A3A2A',ac:'#C9743F'},{text:'KEEP OFF THE GRASS, IF ANY',bg:'#7A3A2A',fg:'#FFFFFF'}],
fans:{home:['#C8342A','#F4F4F0'],away:['#2E8B57','#F2C230'],homeShare:0.45,awayShare:0.1},
sponsors:['PLASTERS BY THE ROLL','GRAVEL, WASHED','DATES AND COFFEE','TROUSERS MENDED'],
shirts:['#C8342A','#F4F4F0','#FFFFFF','#2E8B57','#6FA8DC','#F4F1EA','#E4D4B4','#14264A','#F2C230','#8E6A4A','#222222','#3F82D9']
}
});

G.define({
id:'clockmaidan',name:'The Clock Tower Maidan',short:'Clock Tower',country:'IND',playsAs:'banyan-maidan',capacity:1200,ambience:['birds','horns','city'],
blurb:'A long strip of red earth in the middle of the city, with palms, a court house and a clock tower. Nine matches at once, one clock for all of them.',
ground:{apron:'#B5774F',inner:'#B98058',outer:'#A88A62',r:128},
banks:[{a:[28,80],prof:[[79,0.02],[84,0.05]],cols:['#B5774F'],fill:0.4},{a:[102,168],prof:[[79,0.02],[84,0.05]],cols:['#B5774F'],fill:0.35},{a:[194,320],prof:[[79,0.02],[82,0.05]],cols:['#B5774F'],fill:0.3}],
around:[
{kind:'containers',a:0,r:80,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:80,n:3,up:1,col:'#1C1F22'},

{kind:'games',at:[[-13,104,0],[14,112,0],[3,150,0],[-26,142,0],[29,152,0],[166,108,0],[196,112,0],[180,152,0]],strip:'#CFA277',sides:[['#F4F1EA','#1E88E5'],['#D8342C','#F4F1EA'],['#F2C230','#2E8A4A'],['#F4F1EA','#F4F1EA'],['#8E3A9A','#FB8C00']]},

{kind:'field',a:14,r:128,w:150,l:3,col:'#D8C2A0',edge:'#C08A62',turn:0},
{kind:'trees',tree:'rain',a:[-34,-9],r:[196,216],n:8,low:0.8,s:[2.6,3.4],cols:['#40552F','#4A6038']},{kind:'trees',tree:'rain',a:[8,34],r:[196,216],n:8,low:0.8,s:[2.6,3.4],cols:['#40552F','#4A6038']},
{kind:'trees',tree:'palm',a:[8,30],r:[174,184],n:9,low:1,s:[3,3.7],cols:['#40552F','#4E6638']},{kind:'trees',tree:'palm',a:[-30,-8],r:[174,184],n:8,low:1,s:[2.8,3.5],cols:['#40552F','#4E6638']},
{kind:'trees',tree:'rain',a:[-140,-42],r:[100,112],n:12,low:0.7,s:[2.2,3],cols:['#40552F','#4A6038','#567040']},

{kind:'trees',tree:'palm',a:[46,136],r:[104,110],n:24,low:1,s:[2.4,3],cols:['#40552F','#4E6638','#5A7240']},{kind:'trees',tree:'round',a:[40,140],r:[124,132],n:18,low:0.6,s:[1.6,2.2],cols:['#40552F','#4A6038']},
{kind:'tents',a:[96,108],r:88,n:3,w:4.4,y:0,cols:['#FAFAF6']},
{kind:'clockspire',a:94,r:176,h:76,w:11,col:'#C9B79A',dark:'#6A5E4E'},{kind:'hall',a:108,r:172,w:42,d:16,h:15,roof:'gable',col:'#C9B79A',roofCol:'#A4523A'},
{kind:'courthouse',a:66,r:178,w:78,d:18,h:19,top:52,col:'#B9A183',roof:'#A4523A'},

{kind:'flats',a: -90,d:138,from: -210,to:190,w:26,gap:4,h:[17,21],cols:['#EAD9B4','#E4C7B0','#D9DDC8','#F0E6D0','#E8D08E']},
{kind:'flats',a:4,d:236,from: -150,to:150,w:30,gap:8,h:[18,34],cols:['#D8D3C8','#CFC3AE','#E0D6C2']},{kind:'city',n:26,a:[-70,22],r:[360,560],h:[30,92],cols:['#CFCBC2','#D8D3C8','#C2C0BA']},
{kind:'road',a: -90,d:122,w:10,len:420,col:'#6A6864'},{kind:'cars',a: -90,d:120,from: -80,to:80,rows:1}
],
screen:{a:40,r:88,y:3,w:8,h:5,foot:0},
signs:[{a:22,r:85,y:1.5,s:0.7,cell:0},{a: -24,r:85,y:1.5,s:0.7,cell:1},{a:150,r:85,y:1.5,s:0.7,cell:2}],
style:{
seat:'#C9B79A',seatDark:'#A89878',fill:0.5,crowdMax:220,led:false,zing:false,rope:'rope',screens:'standard',deckGround:'grass',
grass:{light:'#A99A5C',dark:'#9C8C52',edge:'#B5774F'},mow:'rough',boards:'sparse',exitA:120,
nameCell:{bg:'#5E3A26',fg:'#F6EBD6',ac:'#F2C230'},
signCells:[{text:'LAST BALL WHEN THE CLOCK SAYS SIX',bg:'#F4F2EC',fg:'#5E3A26',ac:'#D8342C'},{text:'RED EARTH DOES NOT WASH OUT',bg:'#B5523A',fg:'#FFFFFF'}],
fans:{home:['#1E88E5','#FB8C00'],away:['#F4F1EA','#2E8A4A'],homeShare:0.35,awayShare:0.15},
sponsors:['COURT ROAD STATIONERS','PALM VIEW LASSI','TOWER WATCH REPAIRS','LAWYERS LUNCH HOME','GOOD MORNING BAKERY','LONG QUEUE PHOTO STUDIO',
'WHITE FLANNEL LAUNDRY','OLD BOOKS BOUGHT','SEA BREEZE ICE CREAM','TWO MINUTE COBBLER','RAINCOATS FROM JUNE','SUNDAY BAT DOCTOR'],
shirts:['#F4F1EA','#FFFFFF','#1E88E5','#D8342C','#F2C230','#2E8A4A','#F28C28','#8E3A9A','#14264A','#E2789E','#3FAEB8','#F4F1EA']
}
});

G.define({
id:'manymaidan',name:'The Twenty Match Maidan',short:'Twenty Match',country:'IND',playsAs:'banyan-maidan',capacity:1500,ambience:['birds','horns','city'],
blurb:'One brown field and twenty matches a day on it, all in white. Check that the scorer under the blue sheet is scoring yours.',
ground:{apron:'#AD8A60',inner:'#A98560',outer:'#A48462',r:130},
banks:[{a:[24,84],prof:[[79,0.02],[84,0.05]],cols:['#AD8A60'],fill:0.35},{a:[98,166],prof:[[79,0.02],[84,0.05]],cols:['#AD8A60'],fill:0.4},{a:[194,330],prof:[[79,0.02],[82,0.05]],cols:['#AD8A60'],fill:0.35}],
around:[
{kind:'containers',a:0,r:80,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:80,n:3,up:1,col:'#1C1F22'},

{kind:'games',at:[[-11.5,100,4],[13,104,4],[34,108,4],[56,104,4],[80,108,4],[104,104,4],[126,108,4],[150,106,4],[200,108,4],[48,152,4],[74,156,4],[100,150,4],[22,146,4]],
strip:'#C9A67A',bunches:[[26,100,5,4],[66,128,6,4],[92,130,5,4],[118,132,5,4],[-24,106,4,4],[210,130,5,4],[160,128,4,4]],sides:[['#F4F1EA','#F1EEE4'],['#F4F1EA','#1E88E5'],['#F1EEE4','#F4F1EA'],['#F2C230','#F4F1EA']]},

{kind:'hall',a: -14,r:134,w:24,d:8,h:4.2,roof:'gable',col:'#D9CDB6',roofCol:'#8C8478'},{kind:'hall',a: -26,r:130,w:26,d:8,h:4.6,roof:'flat',col:'#E4DCCB',roofCol:'#A79C8A'},{kind:'hall',a: -38,r:128,w:22,d:8,h:4,roof:'gable',col:'#CFC6B2',roofCol:'#7C6A5A'},
{kind:'sheets',a:[-9.6,-19,-30,9.8,44,128,222],r:90,w:9,d:5,h:3.4,col:'#2F6FB0'},
{kind:'lamppole',a:9.2,r:124,h:34},

{kind:'trees',tree:'rain',a:[-126,-52],r:[98,116],n:18,low:0.7,s:[2.4,3.2],cols:['#3B5230','#466038','#334A2A']},
{kind:'trees',tree:'round',a:[-48,-8],r:[146,162],n:15,low:0.7,s:[2.4,3.2],cols:['#3B5230','#466038']},{kind:'trees',tree:'round',a:[8,96],r:[182,204],n:24,low:0.7,s:[2.6,3.6],cols:['#3B5230','#466038','#334A2A']},
{kind:'trees',tree:'palm',a:[8,70],r:[168,180],n:11,low:1,s:[2.5,3.2],cols:['#40552F','#4E6638']},{kind:'trees',tree:'palm',a:[-46,-8],r:[138,150],n:8,low:1,s:[2.2,2.8],cols:['#40552F','#4E6638']},
{kind:'field',a:176,r:160,w:120,l:104,round:true,col:'#6E9A48',edge:'#A98560'},{kind:'lowclub',a:180,r:222,w:46,d:12,h:6,col:'#D9C6A4',roof:'#A5543B',rise:4},{kind:'trees',tree:'round',a:[138,222],r:[226,250],n:18,low:0.6,s:[2.4,3.2],cols:['#3B5230','#466038']},

{kind:'flats',a:40,d:220,from: -130,to:120,w:34,gap:8,h:[14,22],cols:['#C2AE90','#B7A78E','#D2C4AA']},{kind:'flats',a: -90,d:150,from: -180,to:180,w:28,gap:8,h:[18,26],cols:['#E0D6C2','#CFC3AE','#D9DDC8']},
{kind:'city',n:54,r:[340,560],h:[40,120],cols:['#BFC3C6','#CDD0D0','#B2B8BC']}
],
screen:{a:62,r:88,y:3,w:8,h:5,foot:0},
signs:[{a:20,r:85,y:1.5,s:0.7,cell:0},{a: -40,r:85,y:1.5,s:0.7,cell:1},{a:142,r:85,y:1.5,s:0.7,cell:2}],
style:{
seat:'#B9A584',seatDark:'#9C8868',fill:0.5,crowdMax:230,led:false,zing:false,rope:'rope',screens:'standard',deckGround:'grass',
grass:{light:'#AE9664',dark:'#A48A5A',edge:'#AD8A60'},mow:'rough',boards:'sparse',exitA: -30,
nameCell:{bg:'#2F6FB0',fg:'#F6F2E6',ac:'#F2C230'},
signCells:[{text:'IS THIS YOUR BALL? ASK FIRST',bg:'#F4F2EC',fg:'#2F6FB0',ac:'#D8342C'},{text:'TEA UNDER THE BLUE SHEET',bg:'#2F6FB0',fg:'#FFFFFF'}],
fans:{home:['#1E88E5','#FB8C00'],away:['#F4F1EA','#2E8A4A'],homeShare:0.3,awayShare:0.15},
sponsors:['CUTTING CHAI CENTRE','WHITE SHOE POLISH','PADS ON RENT','LOCAL TRAIN SNACKS','VADA PAV CORNER','SCOREBOOKS AND PENS',
'BLUE SHEET HOUSE','SUGARCANE JUICE','OFFICE LEAGUE TROPHIES','BAT GRIPS FITTED','COOL TOWEL SELLER','LOST BALL BUREAU'],
shirts:['#F4F1EA','#FFFFFF','#F4F1EA','#FFFFFF','#1E88E5','#D8342C','#F2C230','#2E8A4A','#14264A','#F28C28','#F4F1EA','#3FAEB8']
}
});

G.define({
id:'greenarch',name:'The Green Arch Ground',short:'Green Arch',country:'BAN',playsAs:'westville',capacity:900,ambience:['birds','club-crowd'],
blurb:'In through the green arch, with a school on one side and a park on the other. The radio mast next door is taller than any hit has gone.',
ground:{apron:'#8FA650',inner:'#7F9C46',outer:'#6E8C42',r:122},
banks:[{a:[108,166],prof:[[79,0.02],[84,0.06]],cols:['#86A845'],fill:0.5},{a:[196,262],prof:[[79,0.02],[84,0.06]],cols:['#86A845'],fill:0.45},{a:[-50,-14],prof:[[79,0.02],[82,0.05]],cols:['#86A845'],fill:0.4}],
around:[
{kind:'containers',a:0,r:80,n:3,up:1,col:'#1C2420'},{kind:'containers',a:180,r:80,n:3,up:1,col:'#1C2420'},

{kind:'picket',a:[8,262],r:91,h:1.7,col:'#3A4642',every:0.9,w:0.07},{kind:'picket',a:[276,352],r:91,h:1.7,col:'#3A4642',every:0.9,w:0.07},
{kind:'gatearch',a: -91,r:91,w:12,h:6.4,col:'#2F6B57',brick:'#7A3B32'},

{kind:'balconies',a:22.6,r:114,w:56,d:9,floors:3,fh:3.7,col:'#F2F0EA',open:'#7E8581',rail:'#D9D6CC'},{kind:'field',a:22.6,r:101,w:12,l:58,turn: -67.4,col:'#C6A97C',edge:'#B99A6C'},
{kind:'balconies',a:56,r:116,w:30,d:8,floors:2,fh:3.5,col:'#E6E2D6',open:'#7E8581',rail:'#CFCBBE'},
{kind:'radiomast',a:9.3,r:142,h:70,w:3.2,n:11,cols:['#D8342C','#F4F1EA'],wires:24},

{kind:'trees',tree:'palm',a:[-30,-8.6],r:[98,112],n:8,low:1,s:[2.3,2.9],cols:['#3F6A34','#4B783C']},{kind:'trees',tree:'palm',a:[40,160],r:[100,126],n:13,low:0.8,s:[2.1,2.8],cols:['#3F6A34','#4B783C']},
{kind:'trees',tree:'oak',a:[-56,-10],r:[114,134],n:12,low:0.7,s:[2,2.7],cols:['#2F5230','#385E34']},{kind:'trees',tree:'oak',a:[14,100],r:[132,150],n:14,low:0.6,s:[2,2.7],cols:['#2F5230','#385E34']},
{kind:'trees',tree:'oak',a:[110,258],r:[98,136],n:34,low:0.5,s:[1.9,2.8],cols:['#2F5230','#385E34','#436C3A']},{kind:'trees',tree:'oak',a:[278,304],r:[118,134],n:8,low:0.6,s:[1.8,2.4],cols:['#385E34','#436C3A']},
{kind:'road',a: -90,d:104,w:9,len:420,col:'#6E6C68'},{kind:'cars',a: -90,d:101,from:12,to:44,rows:1},
{kind:'houses',a:[-150,-24],r:[150,230],step:22,h:[5,11],cols:['#E4D4C0','#C98A72','#D9DDC8','#B7C9CE','#E8E0CC']},{kind:'houses',a:[34,104],r:[170,250],step:24,h:[5,12],cols:['#E4D4C0','#C98A72','#D9DDC8','#E8E0CC']}
],
screen:{a: -56,r:87,y:3,w:8,h:5,foot:0},
signs:[{a: -22,r:86,y:1.5,s:0.7,cell:0},{a:20,r:88,y:1.5,s:0.7,cell:1},{a:214,r:88,y:1.5,s:0.7,cell:2}],
style:{
seat:'#ECEAE4',seatDark:'#C9C6BC',fill:0.5,crowdMax:220,led:false,zing:false,rope:'rope',screens:'standard',deckGround:'grass',
grass:{light:'#8FB04C',dark:'#82A444',edge:'#86A845'},mow:'rough',boards:'sparse',exitA:60,
nameCell:{bg:'#2F6B57',fg:'#F4F1E6',ac:'#F2C230'},
signCells:[{text:'QUIET PLEASE, EXAMS TODAY',bg:'#F4F2EC',fg:'#2F6B57',ac:'#D8342C'},{text:'SHUT THE GATE, THE GOATS GET IN',bg:'#2F6B57',fg:'#FFFFFF'}],
fans:{home:['#1B6A3A','#D8342C'],away:['#1E88E5','#F2C230'],homeShare:0.35,awayShare:0.15},
sponsors:['MANGOES BY THE CRATE','SCHOOL BAGS MENDED','RADIO AND FAN REPAIRS','RICKSHAW PAINTERS','HOT SINGARA CORNER','MONSOON UMBRELLAS',
'NORTHERN TEA STALL','EXAM PENS AND PAPER','SWEET CURD SHOP','TIN ROOFS FITTED','LITTLE STAR TAILORS','BICYCLES ON HIRE'],
shirts:['#F4F1EA','#FFFFFF','#1B6A3A','#D8342C','#F2C230','#2E8A4A','#1E88E5','#8E3A9A','#14264A','#E2789E','#3FAEB8','#F28C28']
}
});

G.define({
id:'sportsschool',name:'The Sports School Ground',short:'Sports School',country:'BAN',playsAs:'westville',capacity:700,ambience:['birds','club-crowd'],
blurb:'The pupils sleep in the long white block beside the rope and train before breakfast. There are no seats, so the school watches from its balconies.',
ground:{apron:'#78A84E',inner:'#6FA04A',outer:'#64924A',r:126},
banks:[{a:[100,164],prof:[[81.4,0.02],[85,0.06]],cols:['#6FA548'],fill:0.35}],
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},
{kind:'boundwall',a:[8,172],r:80.4,h:0.4,col:'#E4E0D4'},{kind:'boundwall',a:[188,352],r:80.4,h:0.4,col:'#E4E0D4'},

{kind:'balconies',a: -23.6,r:100,w:50,d:9,floors:2,fh:3.8,col:'#ECEBE6',open:'#23262A',rail:'#DAD8D0',tanks:4},
{kind:'balconies',a: -76,r:100,w:78,d:9,floors:3,fh:3.5,col:'#ECEBE6',open:'#33383C',rail:'#DAD8D0',edge:'#8E4A38'},

{kind:'field',a:2,r:166,w:140,l:138,round:true,col:'#74AC4C',edge:'#D9D4C6'},{kind:'games',at:[[2,166,10]],strip:'#CDB88C',sides:[['#D8342C','#1E88E5']]},
{kind:'hall',a: -12,r:244,w:60,d:26,h:12,roof:'barrel',col:'#DADDDD',roofCol:'#F1F2F0'},{kind:'hall',a:9,r:250,w:54,d:18,h:9,roof:'gable',col:'#E6DCC8',roofCol:'#A5473A'},
{kind:'netcage',a:16,r:93,n:3,l:20,h:3.4,col:'#2E6A4A',mat:'#3E8A58',turn:90},

{kind:'field',a:46,r:138,w:46,l:60,turn:20,col:'#5E8890',edge:'#7E8E5A'},{kind:'field',a:88,r:132,w:34,l:74,col:'#5E8890',edge:'#7E8E5A'},
{kind:'trees',tree:'round',a:[24,80],r:[100,112],n:11,low:0.7,s:[1.7,2.3],cols:['#3E6E34','#4A7C3C','#57883F']},{kind:'trees',tree:'palm',a:[10,100],r:[112,124],n:12,low:0.8,s:[2,2.6],cols:['#3F6A34','#4B783C']},
{kind:'trees',tree:'round',a:[-60,60],r:[250,290],n:34,low:0.6,s:[2.6,3.6],cols:['#3E6E34','#4A7C3C','#346030']},{kind:'trees',tree:'round',a:[96,262],r:[98,130],n:34,low:0.55,s:[1.8,2.7],cols:['#3E6E34','#4A7C3C','#57883F','#346030']},
{kind:'trees',tree:'round',a:[-110,-40],r:[116,140],n:16,low:0.6,s:[2.2,3],cols:['#3E6E34','#346030']}
],
screen:{a:60,r:88,y:3,w:8,h:5,foot:0},
signs:[{a: -11.5,r:85,y:1.5,s:0.7,cell:0},{a:34,r:85,y:1.5,s:0.7,cell:1},{a:218,r:85,y:1.5,s:0.7,cell:2}],
style:{
seat:'#ECEBE6',seatDark:'#C9C6BC',fill:0.5,crowdMax:240,led:false,zing:false,rope:'rope',screens:'standard',deckGround:'grass',
grass:{light:'#78B04E',dark:'#6AA244',edge:'#6FA548'},mow:'bands',mowWidth:6,mowContrast:0.4,boards:'sparse',exitA: -27,
nameCell:{bg:'#14264A',fg:'#F4F1E6',ac:'#F2C230'},
signCells:[{text:'BREAKFAST IS AFTER THE NETS',bg:'#F4F2EC',fg:'#14264A',ac:'#D8342C'},{text:'NO SIXES INTO THE KITCHEN',bg:'#8E4A38',fg:'#FFFFFF'}],
fans:{home:['#1B6A3A','#D8342C'],away:['#1E88E5','#F4F1EA'],homeShare:0.45,awayShare:0.15},
sponsors:['WHISTLES AND CONES','GREEN COCONUT CART','SPIKES SHARPENED','RICE AND LENTILS','ALARM CLOCKS SOLD','BRICKFIELD SUPPLIES',
'SOCKS BY THE DOZEN','NETS AND ROPES','WATER TANKS CLEANED','LIGHTNING BUS SERVICE','SCHOOL KIT STORE','HONEST TYRE SHOP'],
shirts:['#F4F1EA','#FFFFFF','#1E88E5','#1E88E5','#D8342C','#1B6A3A','#F2C230','#14264A','#F4F1EA','#3FAEB8','#E2789E','#FFFFFF']
}
});

G.define({
id:'gardengym',name:'The Garden Gymkhana',short:'Garden Gymkhana',country:'PAK',playsAs:'canal-maidan',capacity:800,ambience:['birds','club-crowd'],
blurb:'A round green in the middle of an old garden, with trees older than the club. Tea is on the veranda. A lost ball is usually up a tree.',
ground:{apron:'#6A9C46',inner:'#587F3A',outer:'#486E32',r:124},
banks:[{a:[104,160],prof:[[81.4,0.02],[85,0.06]],cols:['#62903F'],fill:0.3}],
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},
{kind:'picket',a:[8,50],r:80.8,h:1.15,col:'#2C6A4A',every:0.9},{kind:'picket',a:[88,172],r:80.8,h:1.15,col:'#2C6A4A',every:0.9},{kind:'picket',a:[188,352],r:80.8,h:1.15,col:'#2C6A4A',every:0.9},

{kind:'verandaclub',a:63,r:93,w:44,d:11,h:3.8,rise:3.8,col:'#E8D9BE',roof:'#A5432F',timber:'#3A2A20',gables:[-0.62,0,0.62]},
{kind:'bandhouse',a:84,r:97,w:17,d:12,floors:2,col:'#A5523D',roof:'#9E4433',trim:'#3E7A52',point:4.2},
{kind:'flagpole',a:46,r:86,h:13,flag:['#F4F1EA','#2C6A4A']},
{kind:'field',a:20,r:100,w:34,l:12,turn: -20,col:'#B8976C',edge:'#8E8A54'},{kind:'netcage',a:17,r:92,n:3,l:18,h:3.4,col:'#2C6A4A',mat:'#B8976C',turn:90},
{kind:'lamppole',a: -11,r:92,h:15,col:'#2C4A3A'},

{kind:'path',a:[0,360],r0:116,r1:119,col:'#C9A98A'},{kind:'field',a:52,r:168,w:34,l:84,turn:40,col:'#5E9440',edge:'#C9A98A'},{kind:'field',a:66,r:182,w:34,l:84,turn:40,col:'#5E9440',edge:'#C9A98A'},

{kind:'trees',tree:'rain',a:[-176,-14],r:[94,106],n:17,low:0.75,s:[2.7,3.5],cols:['#2E4A27','#38582E','#446636']},{kind:'trees',tree:'round',a:[-172,-10],r:[100,112],n:24,low:0.7,s:[3.3,4.4],cols:['#2E4A27','#38582E','#416234']},
{kind:'trees',tree:'rain',a:[7,17],r:[106,112],n:4,low:1,s:[2.9,3.4],cols:['#2E4A27','#38582E']},{kind:'trees',tree:'rain',a:[-17,-8],r:[106,112],n:4,low:1,s:[2.9,3.4],cols:['#2E4A27','#416234']},
{kind:'trees',tree:'round',a:[18,176],r:[108,116],n:24,low:0.7,s:[3.3,4.3],cols:['#2E4A27','#38582E','#446636']},{kind:'trees',tree:'rain',a:[98,176],r:[96,106],n:8,low:0.75,s:[2.6,3.4],cols:['#2E4A27','#38582E']},
{kind:'trees',tree:'round',a:[0,360],r:[126,170],n:64,low:0.55,s:[3.8,5.2],cols:['#2E4A27','#38582E','#2A4424','#446636']},{kind:'trees',tree:'tall',a:[0,360],r:[130,170],n:14,low:0.5,s:[1.5,2],cols:['#38582E','#446636']}
],
screen:{a: -38,r:88,y:3,w:8,h:5,foot:0},
signs:[{a:36,r:85,y:1.6,s:0.7,cell:0},{a: -24,r:85,y:1.6,s:0.7,cell:1},{a:212,r:85,y:1.6,s:0.7,cell:2}],
style:{
seat:'#E8D9BE',seatDark:'#C9B89A',fill:0.5,crowdMax:220,led:false,zing:false,rope:'rope',screens:'standard',deckGround:'grass',
grass:{light:'#6DA044',dark:'#5F923C',edge:'#62903F'},mow:'rings',mowWidth:7,mowContrast:0.5,boards:'sparse',exitA:63,
nameCell:{bg:'#2C6A4A',fg:'#F4F1E6',ac:'#E8C13C'},
signCells:[{text:'PLEASE DO NOT CLIMB FOR THE BALL',bg:'#F4F2EC',fg:'#2C6A4A',ac:'#A5432F'},{text:'SAMOSAS UNTIL THE TEA INTERVAL',bg:'#A5432F',fg:'#FFFFFF'}],
fans:{home:['#1B6A3A','#F4F1EA'],away:['#A5432F','#1E88E5'],homeShare:0.45,awayShare:0.15},
sponsors:['GARDEN PATH SHOES','MANGO CRATES','OLD CITY TAILORS','KETTLE AND CUP','CARVED DOORS MADE','TREE SURGEONS',
'CANE CHAIRS MENDED','ROSE SYRUP','PIGEON FEED','BRASS POLISH','LAWN SEED','HONEST SCALES'],
shirts:['#F4F1EA','#FFFFFF','#E8D9BE','#1B6A3A','#1E88E5','#A5432F','#F2C230','#14264A','#F4F1EA','#3FAEB8','#8E3A9A','#FFFFFF']
}
});

G.define({
id:'runningtrack',name:'The Running Track Ground',short:'Running Track',country:'PAK',playsAs:'canal-maidan',capacity:900,ambience:['birds','horns','city'],
blurb:'A red running track goes right round the boundary and two big hotels look over the trees. The joggers do not stop for the cricket.',
ground:{apron:'#8E8A58',inner:'#B09A74',outer:'#A8977A',r:130},
around:[
{kind:'containers',a:0,r:88.5,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:88.5,n:3,up:1,col:'#1C1F22'},
{kind:'path',a:[0,360],r0:81.4,r1:86.6,col:'#A5523D',line:'#E6DCCB'},{kind:'joggers',at:[-62,-31,-13,16,41,88,132,205,251],r:84,cols:['#F2C230','#1E88E5','#F4F1EA','#2E8A4A','#D8342C']},
{kind:'boundwall',a:[8,172],r:89.4,h:1.5,col:'#ECE8DC'},{kind:'boundwall',a:[188,352],r:89.4,h:1.5,col:'#ECE8DC'},

{kind:'bandhouse',a: -104,r:106,w:48,d:16,floors:3,col:'#E3D6B8',roof:'#4A4642',rise:5.4,bands:true},{kind:'hall',a: -132,r:112,w:40,d:22,h:8,roof:'flat',col:'#DCCFB2',roofCol:'#3A4660'},
{kind:'lowclub',a: -72,r:101,w:24,d:10,h:3.6,rise:3,col:'#EFE9DA',roof:'#A5563E'},{kind:'gablehouse',a: -56,r:102,w:9,d:10,h:6,rise:5,col:'#F1EEE4',roof:'#8C4A38'},
{kind:'hall',a: -44,r:108,w:18,d:12,h:5,roof:'flat',col:'#DCCFB2',roofCol:'#C9C2B2'},

{kind:'field',a:34,r:112,w:34,l:24,turn: -34,col:'#565C96',edge:'#4A5078'},{kind:'field',a:14,r:108,w:26,l:14,turn: -14,col:'#3E8A4A',edge:'#D9D2C2'},
{kind:'road',a: -8,d:112,w:14,len:420},{kind:'cars',a: -8,d:120,from: -120,to:110,rows:1},{kind:'paintbus',a: -8,d:115,at:[-74,-9,4.5,33,62],cols:['#D8342C','#F2C230','#1E88E5','#2E8A4A','#E86FA0','#F28C28']},

{kind:'hotel',a:74,d:168,w:92,h:40,col:'#EAE2CE',glass:'#6A7474',arches:13,turn: -8},{kind:'hotel',a:33,d:214,w:50,h:66,glass:'#2C3440',gold:'#B8934A',turn:6},{kind:'hotel',a:22,d:246,w:26,h:50,col:'#D9CFB8',glass:'#2C3440'},

{kind:'trees',tree:'round',a:[18,64],r:[118,128],n:13,low:0.7,s:[1.7,2.5],cols:['#4A5E34','#56693A','#627544']},{kind:'trees',tree:'round',a:[-50,18],r:[132,142],n:17,low:0.7,s:[1.9,2.7],cols:['#4A5E34','#56693A','#627544']},{kind:'trees',tree:'palm',a:[-30,60],r:[98,112],n:8,low:0.8,s:[1.6,2.2],cols:['#56693A','#4A5E34']},
{kind:'trees',tree:'round',a:[86,182],r:[98,124],n:22,low:0.6,s:[1.6,2.4],cols:['#4A5E34','#56693A','#6B7A48']},{kind:'trees',tree:'palm',a:[-120,-60],r:[114,124],n:7,low:0.7,s:[1.9,2.5],cols:['#56693A']},
{kind:'flats',a: -10,d:188,from: -150,to:50,w:30,gap:12,h:[12,26],cols:['#D8CCB4','#C9BCA2','#E2D8C4','#BFB29A']},{kind:'flats',a:170,d:190,from: -170,to:170,w:34,gap:14,h:[14,30],cols:['#D8CCB4','#C9BCA2','#E2D8C4']},
{kind:'houses',a:[-100,-20],r:[160,230],step:22,h:[5,9],cols:['#D8CCB4','#E2D8C4','#C9BCA2']},{kind:'city',n:26,r:[420,620],h:[40,90],cols:['#CFC8BA','#BDB7AC','#D8D2C6']}
],
screen:{a: -26,r:94,y:3,w:8,h:5,foot:0},
signs:[{a:26,r:91,y:2.4,s:0.7,cell:0},{a: -36,r:91,y:2.4,s:0.7,cell:1},{a:214,r:91,y:2.4,s:0.7,cell:2}],
style:{
seat:'#E3D6B8',seatDark:'#C4B596',fill:0.5,crowdMax:220,led:false,zing:false,rope:'rope',screens:'standard',deckGround:'grass',
grass:{light:'#9AA060',dark:'#8B9254',edge:'#A89A66'},mow:'none',mowWidth:8,mowContrast:0.2,boards:'sparse',exitA: -72,
nameCell:{bg:'#8E3F2E',fg:'#F4F1E6',ac:'#F2C230'},
signCells:[{text:'JOGGERS KEEP LEFT, FIELDERS KEEP LOOKING',bg:'#F4F2EC',fg:'#8E3F2E',ac:'#1E88E5'},{text:'THE HOTEL WANTS ITS WINDOWS BACK',bg:'#14264A',fg:'#FFFFFF'}],
fans:{home:['#1B6A3A','#F4F1EA'],away:['#1E88E5','#F2C230'],homeShare:0.45,awayShare:0.15},
sponsors:['SEA BREEZE FANS','RUNNING SHOES RESOLED','PRAWN MASALA','HARBOUR ROPE CO.','COLD SUGARCANE','WINDOW GLASS CUT',
'TRUCK ART PAINTERS','BISCUITS BY WEIGHT','LIFT REPAIRS','PEARL BUTTONS','ICE BY THE BLOCK','SALT AND LIME'],
shirts:['#F4F1EA','#FFFFFF','#E3D6B8','#1B6A3A','#1E88E5','#D8342C','#F2C230','#14264A','#F4F1EA','#3FAEB8','#8E3A9A','#FFFFFF']
}
});

G.define({
id:'yellowseats',name:'The Yellow Seat Ground',short:'Yellow Seat',country:'SRI',playsAs:'westville',capacity:4000,ambience:['club-crowd','birds','city'],
blurb:'An old city club with long covered stands and bright yellow seats upstairs. The fish in the garden pond have seen more cricket than most people.',
ground:{apron:'#63964A',inner:'#B7A27E',outer:'#8E9A6A',r:118},
stands:[

{a:[-26,23],skip:[[-26,-20],[-14.5,-11],[11.5,15],[19,23]],tiers:[[81.5,0.8,87,3.6],[87.6,5.4,93,8.6]],seatsBy:[['#8C7A62','#7E6E58'],['#F2CC3E','#E8C033']],sec:9,aisle:12,aisleCol:'#B9B2A2',front:'#E6E0D0',band:{kind:'wall',wall:'#E6E0D0'},back:'#CFC8B8',high:9.6,ends:'#D8D1C0',
roof:{kind:'flat',r0:83,r1:95,y0:12.6,y1:11.6,col:'#5A5F62',under:'#3F4347',edge:'#3F4347',steel:'#D9D4C6',colR:87.4,colY:4}},

{a:[84,108],skip:[[84,90],[95,99],[104,108]],tiers:[[81.5,0.8,87,3.6],[87.6,5.4,93,8.6]],seatsBy:[['#8C7A62','#7E6E58'],['#F2CC3E','#E8C033']],sec:9,aisle:12,aisleCol:'#B9B2A2',front:'#E6E0D0',band:{kind:'wall',wall:'#E6E0D0'},back:'#CFC8B8',high:9.6,ends:'#D8D1C0',
roof:{kind:'flat',r0:83,r1:96,y0:12.8,y1:11.8,col:'#C4AE8C',under:'#4A4642',edge:'#8E7A5E',steel:'#D9D4C6',colR:87.4,colY:4}},

{a:[-128,-72],tiers:[[81.5,0.6,86,3]],plain:['#CFC8B8','#C4BDAC'],aisle:14,aisleCol:'#B4AD9C',front:'#DED8C8',back:'#CFC8B8',high:3.8,ends:'#D8D1C0'},
{a:[164,196],tiers:[[81.5,0.8,88,4.2]],seats:['#8C7A62','#7E6E58'],sec:9,aisle:12,aisleCol:'#B9B2A2',front:'#E6E0D0',back:'#E9E5DA',high:5.6,ends:'#E9E5DA',roof:{kind:'flat',r0:82.6,r1:91,y0:8.4,y1:7.8,col:'#EDEBE4',under:'#A9A69C',edge:'#F4F3EE',steel:'#D9D4C6',colR:88,colY:4}}
],
lights:[{kind:'mast',a:[-52],r:100,h:34,hw:6,hh:5}],
around:[
{kind:'containers',a:180,r:81.2,n:3,up:1,col:'#1C1F22'},

{kind:'marquee',a:37,r:91,n:2,w:17,d:11,h:4,rise:1.6,col:'#F1F0EA'},{kind:'marquee',a: -36,r:92,n:1,w:18,d:11,h:4,rise:1.6,col:'#F1F0EA'},{kind:'marquee',a: -47.5,r:94,n:1,w:13,d:10,h:3.6,rise:1.4,col:'#E4E3DC'},
{kind:'hall',a:64,r:93,w:34,d:16,h:7,roof:'gable',col:'#E6DCC6',roofCol:'#A5483A'},{kind:'marquee',a: -66,r:92,n:1,w:24,d:9,h:3.6,rise:1.4,col:'#F4F3EE'},

{kind:'bandhouse',a:138,r:108,w:46,d:20,floors:2,fh:4,col:'#E9E3D2',roof:'#3A4660',rise:5,bands:true},{kind:'verandaclub',a:116,r:93,w:20,d:9,h:3.2,rise:2.2,col:'#D9CDB4',roof:'#4A4642',timber:'#6A4A33'},{kind:'pool',a:152,r:93,w:22,l:6,col:'#4E8A78',deck:'#B9AE94',rocks:14},
{kind:'pool',a:127,r:158,w:36,l:16,lanes:6,shades:['#F4F1EA','#2E6FB5','#F4F1EA']},

{kind:'field',a:41,r:218,w:130,l:170,turn:20,round:true,col:'#9A9A5E',edge:'#B08A62'},{kind:'road',a:52,d:128,w:10,len:300},
{kind:'tower2',a:[21.5,28],d:[430,452],h:[128,112],w:34},
{kind:'trees',tree:'rain',a:[26,78],r:[118,130],n:12,low:0.75,s:[2.3,3],cols:['#3C5E30','#486C38','#567A42']},{kind:'trees',tree:'round',a:[-64,24],r:[112,132],n:26,low:0.6,s:[2,3],cols:['#3C5E30','#486C38','#567A42']},
{kind:'trees',tree:'palm',a:[-60,60],r:[112,122],n:12,low:0.75,s:[2,2.7],cols:['#486C38','#567A42']},{kind:'trees',tree:'round',a:[-180,-66],r:[100,130],n:26,low:0.55,s:[1.8,2.7],cols:['#3C5E30','#486C38','#567A42']},{kind:'trees',tree:'palm',a:[100,180],r:[112,126],n:8,low:0.7,s:[1.9,2.5],cols:['#486C38']},
{kind:'houses',a:[-170,20],r:[146,230],step:24,h:[6,11],cols:['#D9CDB4','#E6DCC6','#C9BCA2','#B98A6A']},{kind:'trees',tree:'round',a:[0,360],r:[150,240],n:44,low:0.5,s:[2.4,3.4],cols:['#3C5E30','#486C38']}
],
screen:{a: -58,r:96,y:5,w:11,h:6.4,foot:2},
signs:[{a:28,r:86.5,y:4.6,s:0.7,cell:0},{a: -30.5,r:86.5,y:4.4,s:0.7,cell:1},{a:206,r:85,y:1.6,s:0.7,cell:2}],
style:{
seat:'#F2CC3E',seatDark:'#8C7A62',fill:0.45,crowdMax:420,led:false,zing:false,rope:'rope',screens:'standard',deckGround:'grass',
grass:{light:'#5E9A40',dark:'#528C38',edge:'#6A9048'},mow:'bands',mowWidth:8,mowContrast:0.5,boards:'sparse',exitA:100,
nameCell:{bg:'#3F4347',fg:'#F2CC3E',ac:'#F4F1E6'},
signCells:[{text:'YELLOW SEATS ARE FOR EARLY PEOPLE',bg:'#F2CC3E',fg:'#22262A',ac:'#A5483A'},{text:'DO NOT FEED THE FISH TEA BISCUITS',bg:'#2E5B3C',fg:'#FFFFFF'}],
fans:{home:['#14264A','#F2CC3E'],away:['#A5483A','#F4F1EA'],homeShare:0.45,awayShare:0.15},
sponsors:['MONSOON UMBRELLAS','KING COCONUT STALL','CINNAMON BUNS','TUK TUK TYRES','FISH FOOD BY THE KILO','TEA CHEST MOVERS',
'ROOF PAINTERS','BATIK BY THE METRE','CRAB CURRY NIGHT','OLD BOOKS BOUGHT','LAMP OIL','STRING HOPPERS'],
shirts:['#F4F1EA','#FFFFFF','#14264A','#F2CC3E','#1E88E5','#A5483A','#2E8A4A','#F4F1EA','#3FAEB8','#E2789E','#8E3A9A','#FFFFFF']
}
});

G.define({
id:'poolside',name:'The Poolside Oval',short:'Poolside Oval',country:'SRI',playsAs:'westville',capacity:3000,ambience:['club-crowd','birds','city'],
blurb:'The club has a swimming pool just behind the rope at long-on. The lifeguard fields better than some of the second team.',
ground:{apron:'#6C9E4A',inner:'#B59E7C',outer:'#9A8E78',r:116},
stands:[

{a:[-66,-43.5],tiers:[[81.5,0.8,88,4.4]],plain:['#C9C2B2','#BEB7A6'],aisle:12,aisleCol:'#A9A292',front:'#2E5B3C',back:'#CFC8B8',high:5.6,ends:'#D8D1C0',roof:{kind:'flat',r0:82.4,r1:91.5,y0:8.6,y1:8,col:'#7FA396',under:'#5A6A64',edge:'#EFEDE6',steel:'#EFEDE6',colR:88.4,colY:4}},
{a:[24,46],tiers:[[81.5,0.8,88,4.4]],plain:['#C9C2B2','#BEB7A6'],aisle:12,aisleCol:'#A9A292',front:'#2E5B3C',back:'#CFC8B8',high:5.6,ends:'#D8D1C0',roof:{kind:'flat',r0:82.4,r1:92,y0:8.8,y1:8.2,col:'#6E7EA4',under:'#4E5668',edge:'#EFEDE6',steel:'#EFEDE6',colR:88.4,colY:4}},
{a:[74,138],tiers:[[81.5,0.6,86.5,3.4]],plain:['#C9C2B2','#BEB7A6'],aisle:14,aisleCol:'#A9A292',front:'#2E5B3C',back:'#BEB7A6',high:4.6,ends:'#D8D1C0',roof:{kind:'flat',r0:83,r1:89,y0:7.4,y1:7,col:'#A9ACA0',under:'#5E625A',edge:'#D9D6CC',steel:'#D9D6CC',colR:87,colY:3.4}},
{a:[160,189],tiers:[[81.5,0.6,86.5,3.4]],plain:['#C9C2B2','#BEB7A6'],aisle:14,aisleCol:'#A9A292',front:'#2E5B3C',back:'#E9E5DA',high:4.6,ends:'#E9E5DA',roof:{kind:'flat',r0:82.6,r1:89.6,y0:7.8,y1:7.2,col:'#EDEBE4',under:'#A9A69C',edge:'#F4F3EE',steel:'#D9D6CC',colR:87,colY:3.4}}
],
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:80.8,n:3,up:1,col:'#1C1F22'},
{kind:'boundwall',a:[8,23],r:81,h:0.9,col:'#2E5B3C'},{kind:'boundwall',a:[-43,-8],r:81,h:0.9,col:'#2E5B3C'},{kind:'boundwall',a:[-160,-62],r:81,h:0.9,col:'#2E5B3C'},

{kind:'bowclub',a: -18.8,r:93,w:30,d:13,col:'#EFEDE6',roof:'#B9BBB8',rise:3.6},{kind:'scorebox',a:12.4,r:90,w:10.5,d:7,h:6.6,col:'#F1EFE8'},{kind:'hall',a:61,r:92,w:24,d:14,h:7,roof:'flat',col:'#E6E2D6',roofCol:'#EDEBE4'},
{kind:'pool',a: -35,r:101,w:25,l:14,lanes:7,col:'#45C4E0',shades:['#F2C230','#F4F1EA','#1E88E5','#F4F1EA'],rise:1.2},{kind:'field',a:117,r:124,w:26,l:60,turn: -117,col:'#B98A5A',edge:'#8E7A5E'},

{kind:'tower2',a:[-66,-54],d:[186,214],h:[104,92],w:36,cols:['#4A505A','#565C66']},{kind:'flats',a:44,d:178,from: -90,to:80,w:42,gap:14,h:[12,15],rows:2,cols:['#B9B09C','#A99F8C','#C9C0AA']},

{kind:'tinrows',a:[72,166],r:[146,262],step:11,h:[3,5.4],cols:['#8C7A6B','#A08C78','#77695E','#9A5E46','#B0A08C']},{kind:'houses',a:[-168,-8],r:[136,210],step:20,h:[4,8],cols:['#D9CDB4','#C9BCA2','#A5563E','#E6DCC6']},
{kind:'trees',tree:'palm',a:[-34,34],r:[109,118],n:13,low:0.8,s:[2,2.7],cols:['#3E6A34','#4A783C']},{kind:'trees',tree:'palm',a:[-130,-62],r:[94,116],n:9,low:0.7,s:[1.9,2.6],cols:['#3E6A34','#4A783C']},
{kind:'trees',tree:'round',a:[8,72],r:[110,136],n:20,low:0.6,s:[2,2.9],cols:['#345A2C','#3E6A34','#4E7C3E']},{kind:'trees',tree:'round',a:[-158,-66],r:[92,128],n:24,low:0.55,s:[1.6,2.6],cols:['#345A2C','#3E6A34','#4E7C3E']},
{kind:'trees',tree:'round',a:[-60,70],r:[150,230],n:34,low:0.5,s:[2.4,3.4],cols:['#345A2C','#3E6A34']}
],
screen:{a:67,r:100,y:5,w:11,h:6.4,foot:2},
signs:[{a:19.5,r:85,y:1.8,s:0.7,cell:0},{a: -30,r:84,y:1.8,s:0.7,cell:1},{a:212,r:85,y:1.6,s:0.7,cell:2}],
style:{
seat:'#C9C2B2',seatDark:'#A9A292',fill:0.4,crowdMax:380,led:false,zing:false,rope:'rope',screens:'standard',deckGround:'grass',
grass:{light:'#69A046',dark:'#5C923E',edge:'#8E9456'},mow:'bands',mowWidth:7,mowContrast:0.35,boards:'sparse',exitA: -17,
nameCell:{bg:'#2E5B3C',fg:'#F4F1E6',ac:'#45C4E0'},
signCells:[{text:'NO DIVING FOR CATCHES IN THE POOL',bg:'#45C4E0',fg:'#14264A',ac:'#F4F1EA'},{text:'WET PADS ON THE LINE PLEASE',bg:'#F4F2EC',fg:'#2E5B3C'}],
fans:{home:['#2E5B3C','#F2C230'],away:['#14264A','#F4F1EA'],homeShare:0.45,awayShare:0.15},
sponsors:['TOWELS AND GOGGLES','KING COCONUT STALL','TIN ROOFS MENDED','EGG HOPPERS','TUK TUK TYRES','CHLORINE BY THE TUB',
'RUBBER SLIPPERS','SPICE AND SALT','BICYCLE BELLS','KITE PAPER','BLUE PAINT SHOP','RAIN DRUMS'],
shirts:['#F4F1EA','#FFFFFF','#2E5B3C','#F2C230','#1E88E5','#A5483A','#14264A','#F4F1EA','#45C4E0','#E2789E','#FF7A1A','#FFFFFF']
}
});

G.define({
id:'homebodies',name:'The Homebodies Club',short:'Homebodies',country:'NAM',playsAs:'camelthorn-cc',capacity:1800,ambience:['birds','club-crowd','wind'],
blurb:'A club with a balcony, a thatched bar and six sports on the go at once. The members never see why anyone plays away.',
ground:{apron:'#7E9A48',inner:'#B59A6C',outer:'#B8976A',r:116},
banks:[{a:[104,136],prof:[[81.4,0.02],[85,0.06]],cols:['#7E9A48'],fill:0.35}],
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},
{kind:'boundwall',a:[8,40],r:81.2,h:1,col:'#E9E4D8'},{kind:'boundwall',a:[-172,-8],r:81.2,h:1,col:'#E9E4D8'},

{kind:'shed',a: -18.5,r:108,w:32,d:30,h:8,rise:3,col:'#AEB2B4',roof:'#7F878C',door:'#B5532F'},{kind:'shed',a: -35,r:112,w:24,d:26,h:6.4,rise:2.4,col:'#C4B89E',roof:'#9A8E7A',door:'#16305E'},
{kind:'field',a:15.5,r:100,w:17,l:24,col:'#B5532F',edge:'#C98A62'},{kind:'courtfence',a:15.5,r:100,w:20,l:27,h:3.4,col:'#3E6A52'},

{kind:'thatch',a:33,r:99,w:26,d:13,h:3.4,rise:5.6,col:'#E3D8C2',thatch:'#8C7650',porch:2.4},{kind:'thatch',round:true,a:45,r:90,w:11,h:2.7,rise:4.6,thatch:'#97805A'},{kind:'field',a:43,r:94,w:22,l:12,turn: -43,col:'#C4A98E',edge:'#B59A7C'},
{kind:'balconyclub',a:63,r:91,w:36,d:11},{kind:'hall',a:84,r:96,w:18,d:13,h:4.4,roof:'gable',col:'#E6DCC6',roofCol:'#B5533A'},

{kind:'field',a:101,r:196,w:132,l:150,round:true,col:'#6A9A40',edge:'#B59A6C'},{kind:'field',a:47,r:222,w:56,l:94,col:'#3E5BB5',edge:'#5A6CA8'},{kind:'field',a:31,r:204,w:36,l:72,col:'#CDB088',edge:'#B59A6C'},
{kind:'field',a:146,r:190,w:74,l:112,col:'#6A9A40',edge:'#B59A6C'},{kind:'posts',a:146,r:190,l:100},{kind:'field',a: -164,r:150,w:66,l:62,col:'#5E8E3A',edge:'#B59A6C'},
{kind:'netcage',a:142,r:92,n:4,l:20,h:3.6,col:'#2E6A4A',mat:'#3E8A58',turn:142},{kind:'field',a:124,r:104,w:22,l:34,turn: -124,col:'#3E7A52',edge:'#8E7A5E'},
{kind:'lamppole',a:25,r:90,h:27},{kind:'cars',a:52,d:120,from: -30,to:40,rows:2},

{kind:'road',a: -90,d:112,w:8,len:300},{kind:'houses',a:[-152,-28],r:[130,210],step:22,h:[3.4,5.6],cols:['#F1ECE2','#E3D6BE','#C98A62','#D9CDB4']},{kind:'houses',a:[-26,40],r:[160,280],step:20,h:[3.2,5],cols:['#F1ECE2','#E3D6BE','#C98A62','#DCCBB0']},
{kind:'pepper',a:[18,78],r:[104,114],n:7,s:[1.5,2.1]},{kind:'pepper',a:[-10,11],r:[113,118],n:4,s:[1.6,2],skip:[-21,-6]},{kind:'pepper',a:[92,140],r:[98,110],n:6,s:[1.5,2]},
{kind:'trees',tree:'round',a:[-172,-40],r:[92,106],n:18,low:0.6,s:[1.3,2],cols:['#4F7236','#5C8040','#48682F']},{kind:'trees',tree:'round',a:[-96,-58],r:[96,108],n:4,low:1,s:[1.5,1.9],cols:['#8E74B8','#9C82C4']},{kind:'trees',tree:'thorn',a:[0,360],r:[230,400],n:60,low:0.4,s:[1.6,2.4],cols:['#7A8A4A','#6E8044']},
{kind:'trees',tree:'round',a:[60,130],r:[268,300],n:30,low:0.5,s:[2,2.8],cols:['#48682F','#4F7236']},
{kind:'ridge',a:[-60,34],r0:620,rPeak:800,r1:960,h:70,n:26,teeth:0.35,cols:['#8C8E82','#7F90A4']},{kind:'ridge',a:[34,170],r0:640,rPeak:800,r1:960,h:40,n:28,teeth:0.35,cols:['#94907A','#8494A4']}
],
signs:[{a:27.5,r:85,y:1.9,s:0.7,cell:0},{a: -24,r:84,y:1.9,s:0.7,cell:1},{a:206,r:85,y:1.8,s:0.7,cell:2}],
screen:{a: -42,r:90,y:2.4,w:7,h:4.2,foot:0},
style:{
seat:'#E9E4D8',seatDark:'#C9C4B8',fill:0.5,crowdMax:260,
grass:{light:'#6FA23E',dark:'#639438',edge:'#8E9A4E'},mow:'rings',mowWidth:8,mowContrast:0.55,boards:'sparse',exitA:58,
cushion:{cols:['#F4F2EC','#16305E'],len:8},
nameCell:{bg:'#16305E',fg:'#F4F2EC',ac:'#E8A13C'},
signCells:[{text:'AWAY GAMES ARE BY LIFT CLUB',bg:'#F4F2EC',fg:'#16305E',ac:'#C8322E'},{text:'SHOES ON IN THE BAR',bg:'#16305E',fg:'#F4F2EC'}],
fans:{home:['#16305E','#E8A13C'],away:['#1E2124','#C8322E'],homeShare:0.4,awayShare:0.1},
sponsors:['KAPANA CORNER','WINDPUMP WATER CO.','RED SAND TYRES','SHADE NET WAREHOUSE'],
shirts:['#16305E','#E8A13C','#3F82D9','#FFFFFF','#F2C230','#2E8B57','#F4F1EA','#C8322E','#14264A','#8BC34A','#E86A5B','#6FA8DC']
}
});

G.define({
id:'whitedecks',name:'The White Decks Ground',short:'White Decks',country:'RSA',playsAs:'westville',capacity:2200,ambience:['birds','club-crowd','wind'],
blurb:'New white houses stand shoulder to shoulder round the rope, all with big windows. The club keeps a list of the glass it owes.',
ground:{apron:'#6A9A46',inner:'#7E9A5A',outer:'#7C9560',r:116},
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},
{kind:'boundwall',a:[8,172],r:81.4,h:1.1,col:'#F4F3EE'},{kind:'boundwall',a:[-172,-8],r:81.4,h:1.1,col:'#F4F3EE'},{kind:'walllamps',a:[-168,168],r:81.7,n:46,h:1.9},

{kind:'glassclub',a: -30,r:95,w:40,d:15,floors:2,fh:4.1},
{kind:'houserow',a:[18,66],r:95,n:6,w:10.6,d:12,h:6,rise:5.4,cols:['#F4F3EE','#ECEAE2','#F4F3EE'],roof:'#4B4F55'},{kind:'houserow',a:[-15.6,15.6],r:114,n:5,w:11.4,d:12,h:9,rise:7.6,cols:['#F4F3EE','#E6E3DA','#ECEAE2'],roof:'#43474D'},
{kind:'houserow',a:[-128,-48],r:98,n:9,w:11,d:12,h:6,rise:5.4,cols:['#F1F0EA','#F4F3EE','#E6E3DA'],roof:'#4B4F55'},

{kind:'field',a:100,r:182,w:110,l:130,round:true,col:'#5F9A3E',edge:'#8E9A66'},{kind:'field',a:140,r:112,w:17,l:30,col:'#3E7A5A',edge:'#A8604A'},{kind:'courtfence',a:140,r:112,w:20,l:33,h:3.2,col:'#3E5A48'},
{kind:'houses',a:[148,214],r:[106,190],step:19,h:[4,7],cols:['#E9E2D2','#DCD0BE','#F1ECE2','#C98A6A']},{kind:'houses',a:[-146,74],r:[126,250],step:22,h:[4,7.6],cols:['#F4F1EA','#E9E2D2','#DCD0BE','#F4F1EA','#B98A72']},
{kind:'trees',a:[-140,80],r:[114,250],n:50,low:0.5,s:[1.6,2.5],cols:['#3F6A2E','#4A7636','#57823E']},{kind:'trees',tree:'pine',a:[72,200],r:[104,200],n:22,low:0.5,s:[1.6,2.4],cols:['#35532E','#3F5E34']},

{kind:'mesa',a:[-104,-54],r0:390,r:620,h:168,skirt:0.5,drop:[0.3,0.2],rock:'#6E7C8C',green:'#50684A'},{kind:'ridge',a:[-58,-14],r0:380,rPeak:620,r1:840,h:178,n:13,teeth:0.08,cols:['#50684A','#66766E'],rock:'#76828E'},
{kind:'ridge',a:[-150,-98],r0:420,rPeak:680,r1:860,h:112,n:14,teeth:0.3,cols:['#50684A','#5E7060'],rock:'#76828E'}
],
signs:[{a:71,r:85,y:1.9,s:0.7,cell:0},{a: -133,r:85,y:1.9,s:0.7,cell:1},{a:206,r:85,y:1.8,s:0.7,cell:2}],
screen:{a:82,r:90,y:2.4,w:7,h:4.2,foot:0},
style:{
seat:'#F1F0EC',seatDark:'#C9C9C4',fill:0.5,crowdMax:260,led:false,zing:false,
grass:{light:'#69A544',dark:'#5C9739',edge:'#6E9450'},mow:'bands',mowWidth:6,mowContrast:0.9,boards:'sparse',exitA: -28,
nameCell:{bg:'#2A333B',fg:'#F4F3EE',ac:'#7FC4BE'},
signCells:[{text:'PLEASE HIT IT THE OTHER WAY',bg:'#F4F3EE',fg:'#2A333B',ac:'#C8322E'},{text:'WINDOW FUND, GIVE GENEROUSLY',bg:'#2A333B',fg:'#F4F3EE'}],
fans:{home:['#2A6FB0','#F4F3EE'],away:['#7A1F2B','#F2C230'],homeShare:0.4,awayShare:0.1},
sponsors:['SAME DAY GLAZIERS','GARDEN WALL PAINT','ROOIBOS AND RUSKS','DOUBLE GARAGE DOORS'],
shirts:['#F4F1EA','#2A6FB0','#FFFFFF','#7FC4BE','#14264A','#F2C230','#E86A5B','#F4F1EA','#2E8B57','#C8322E','#6FA8DC','#FFFFFF']
}
});

G.define({
id:'flathill',name:'The Flat Hill Ground',short:'Flat Hill',country:'ENG',playsAs:'village',capacity:900,ambience:['birds','club-crowd','wind'],
blurb:'The hill behind the bowler has a flat top, as if somebody had started to mow it. The old stone school stands right on the rope and has the dents to show it.',
ground:{apron:'#7FA64A',inner:'#7C9A50',outer:'#708C4C',r:116},
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},
{kind:'boundwall',a:[9,92],r:82.4,h:1.3,col:'#8E7B58'},{kind:'picket',a:[-172,-9],r:81.6,h:1,col:'#F4F4F0'},

{kind:'stoneschool',a:160,r:98,w:44,d:12,h:6.2,gables:[-0.72,0,0.72],col:'#A58A5E',roof:'#4C5157'},
{kind:'gablehouse',a: -108,r:93,w:12,d:12,h:5,rise:4.6,col:'#8A6A48',roof:'#A5453A'},{kind:'hall',a: -99,r:94,w:12,d:10,h:4,roof:'flat',col:'#E0B83C',roofCol:'#8A8578'},

{kind:'tenement',a:18,r:118,w:34,d:10,h:7,floors:2,col:'#9C835A',roofCol:'#4C5157'},{kind:'tenement',a:42,r:112,w:46,d:10,h:7,floors:2,col:'#A58A5E',roofCol:'#565B60'},{kind:'tenement',a:70,r:116,w:50,d:10,h:7,floors:2,col:'#94794F',roofCol:'#4C5157'},{kind:'tenement',a: -16,r:124,w:28,d:10,h:6.4,floors:2,col:'#8C4F3E',roofCol:'#565B60'},
{kind:'road',a:60,d:138,w:8,len:220},{kind:'houses',a:[-30,112],r:[146,270],step:17,h:[5,8],cols:['#A58A5E','#94794F','#8C7A5E','#8C4F3E','#B09A70']},
{kind:'graves',a:118,r:118,w:44,l:26,n:36},{kind:'cars',a: -122,d:92,from: -24,to:16,rows:1},

{kind:'flathill',a:3,d:290,w:560,l:190,h:104,flat:0.42,cols:['#7E9A50','#6B7F4B'],woods:34},
{kind:'ridge',a:[-150,-36],r0:120,rPeak:250,r1:380,h:74,n:26,teeth:0.2,cols:['#35502C','#3E5A32']},{kind:'ridge',a:[34,150],r0:320,rPeak:520,r1:700,h:92,n:24,teeth:0.25,cols:['#7E9A50','#6E8A4C']},
{kind:'trees',tree:'round',a:[-158,-40],r:[104,168],n:60,low:0.5,s:[2,3],cols:['#35502C','#3E5A32','#48683A']},{kind:'trees',tree:'round',a:[-88,-30],r:[98,112],n:5,low:1,s:[2.2,2.8],cols:['#4A2A30','#5A343A']},
{kind:'trees',a:[96,140],r:[132,170],n:12,low:0.6,s:[1.8,2.5],cols:['#48683A','#557A42']}
],
signs:[{a:100,r:85,y:1.8,s:0.7,cell:0},{a: -62,r:85,y:1.8,s:0.7,cell:1},{a:214,r:85,y:1.8,s:0.7,cell:2}],
screen:{a: -46,r:90,y:2.2,w:6,h:3.6,foot:0},
style:{
seat:'#F4F4F0',seatDark:'#C9C9C2',fill:0.5,crowdMax:160,led:false,zing:false,
grass:{light:'#8DB044',dark:'#7FA23C',edge:'#7E9A46'},mow:'bands',mowWidth:5,mowContrast:0.7,boards:'sparse',exitA: -104,
nameCell:{bg:'#4A2A30',fg:'#F4F1E6',ac:'#E0B83C'},
signCells:[{text:'BALLS IN THE WOODS STAY THERE',bg:'#F4F1E6',fg:'#4A2A30',ac:'#35502C'},{text:'PIE AND PEAS AT TEA',bg:'#4A2A30',fg:'#F4F1E6'}],
fans:{home:['#4A2A30','#E0B83C'],away:['#2A4B7C','#F4F1E6'],homeShare:0.4,awayShare:0.1},
sponsors:['COAL AND KINDLING','THE CHIP SHOP','SLATE ROOF REPAIRS','WOOL BY THE YARD'],
shirts:['#F4F1EA','#4A2A30','#E0B83C','#2A4B7C','#6E8A4C','#FFFFFF','#8C7A5E','#A5453A','#14264A','#F4F1EA','#7F8A92','#C9BCA2']
}
});

G.define({
id:'sandcastle',name:'The Sandcastle Ground',short:'Sandcastle',country:'ENG',playsAs:'village',capacity:600,ambience:['birds','club-crowd','wind','waves'],
blurb:'A whole castle stands on a rock beside the field, with a beach behind it. These days it is mostly attacked with buckets and spades.',
ground:{apron:'#7FA64C',inner:'#7FA04E',outer:'#86A058',r:116},
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},

{kind:'castlerock',a: -78,d:150,w:170,h:24,col:'#A8705A',rock:'#6F8F4A',stump:[-160,8]},
{kind:'water',a: -78,d:330,far:1600,len:1500,shore:'#E3CFA0',shoreW:90,foam:true,cols:['#5E8EA6','#4A7C98','#3E6E8E']},

{kind:'houserow',a:[14,50],r:98,n:4,w:11,d:11,h:5.4,rise:5.6,cols:['#A99A7C','#9A8A6C','#B5A88C'],roofs:['#6B6E72','#5E6266','#6B6E72']},{kind:'gablehouse',a: -20,r:96,w:11,d:11,h:5.2,rise:5.6,col:'#A99A7C',roof:'#6B6E72'},{kind:'tenement',a:1,r:116,w:48,d:12,h:7.4,floors:2,col:'#A99A7C',roofCol:'#B8483A'},
{kind:'boundwall',a:[8.5,100],r:84,h:1.1,col:'#9A8A6C'},{kind:'boundwall',a:[-40,-8.5],r:84,h:1.1,col:'#9A8A6C'},
{kind:'houses',a:[10,118],r:[124,220],step:20,h:[5,7.4],cols:['#A99A7C','#B5A88C','#E6DCC6','#9A8A6C']},{kind:'road',a:40,d:112,w:7,len:160},

{kind:'farmclub',a:168,r:94,w:20,d:8,col:'#F0EFEA',roof:'#5E6266'},{kind:'cars',a:130,d:92,from: -22,to:22,rows:1},
{kind:'trees',tree:'round',a:[14,70],r:[112,180],n:20,low:0.6,s:[1.7,2.6],cols:['#48683A','#557A42','#3E5E32']},{kind:'trees',tree:'round',a:[100,178],r:[102,190],n:26,low:0.5,s:[1.6,2.5],cols:['#48683A','#557A42','#3E5E32']},
{kind:'ridge',a:[20,150],r0:320,rPeak:520,r1:700,h:38,n:24,teeth:0.2,cols:['#7E9A50','#6E8A4C']}
],
signs:[{a:74,r:85,y:1.8,s:0.7,cell:0},{a: -118,r:85,y:1.8,s:0.7,cell:1},{a:206,r:85,y:1.8,s:0.7,cell:2}],
screen:{a:92,r:90,y:2.2,w:6,h:3.6,foot:0},
style:{
seat:'#F4F4F0',seatDark:'#C9C9C2',fill:0.5,crowdMax:140,led:false,zing:false,
grass:{light:'#7FB04C',dark:'#73A244',edge:'#86A058'},mow:'bands',mowWidth:6,mowContrast:0.6,boards:'sparse',exitA:168,
nameCell:{bg:'#7A2E2A',fg:'#F4F1E6',ac:'#E3CFA0'},
signCells:[{text:'NO SHORT CUTS THROUGH THE CASTLE',bg:'#F4F1E6',fg:'#7A2E2A',ac:'#E3CFA0'},{text:'SHAKE THE SAND OUT OF YOUR PADS',bg:'#7A2E2A',fg:'#F4F1E6'}],
fans:{home:['#7A2E2A','#E3CFA0'],away:['#2A4B7C','#F4F1E6'],homeShare:0.4,awayShare:0.1},
sponsors:['BUCKETS AND SPADES','KIPPERS BY POST','MOAT CLEANING','WINDBREAKS FOR HIRE'],
shirts:['#F4F1EA','#7A2E2A','#E3CFA0','#2A4B7C','#6E8A4C','#FFFFFF','#E8A13C','#A5453A','#14264A','#F4F1EA','#7F8A92','#5E8EA6']
}
});

G.define({
id:'staircase',name:'The Staircase Ground',short:'Staircase',country:'NZL',playsAs:'snowline',capacity:3000,ambience:['birds','club-crowd','wind'],
blurb:'The whole hillside is cut into steps from top to bottom. The top row has the best view and the longest walk for an ice cream.',
ground:{apron:'#5E8F3A',inner:'#6B8E4C',outer:'#5C7E46',r:118},
around:[
{kind:'containers',a:0,r:82.4,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82.4,n:3,up:1,col:'#1C1F22'},
{kind:'picket',a:[-172,-8],r:81.6,h:1.1,rails:2,every:2.6,w:0.12,col:'#F6F6F2'},{kind:'picket',a:[8,172],r:81.6,h:1.1,rails:2,every:2.6,w:0.12,col:'#F6F6F2'},

{kind:'terracehill',a:[-112,42],r:107,n:12,rise:1.5,tread:2,col:'#B08A62',edge:'#5E6E3A',woods:46,people:110},

{kind:'lacepavilion',a:98,r:93,w:30,d:10},{kind:'cars',a:96,d:104,from: -30,to:34,rows:2},{kind:'field',a:64,r:178,w:60,l:90,round:true,col:'#5E8794',edge:'#4E6E42'},

{kind:'tinrows',a:[140,218],r:[112,210],step:14,h:[3.4,5.4],cols:['#A5453A','#3E6E5A','#4A6E8C','#8C9296','#B5603E','#E0DCCB']},{kind:'road',a:180,d:103,w:7,len:150},
{kind:'trees',tree:'pine',a:[120,166],r:[100,150],n:12,low:0.7,s:[1.7,2.6],cols:['#24361F','#2C4226']},{kind:'trees',tree:'round',a:[192,238],r:[112,150],n:10,low:0.7,s:[1.8,2.5],cols:['#2F4A28','#3A5630']},
{kind:'trees',tree:'round',a:[48,128],r:[112,220],n:40,low:0.5,s:[2,3],cols:['#24361F','#2F4A28','#3A5630']},{kind:'trees',tree:'round',a:[-146,-114],r:[108,190],n:18,low:0.5,s:[2,3],cols:['#24361F','#2F4A28','#3A5630']}
],
signs:[{a:30,r:85,y:1.9,s:0.7,cell:0},{a: -56,r:85,y:1.9,s:0.7,cell:1},{a:206,r:85,y:1.8,s:0.7,cell:2}],
screen:{a:60,r:90,y:2.4,w:7,h:4.2,foot:0},
style:{
seat:'#B08A62',seatDark:'#8E6E4C',fill:0.5,crowdMax:280,led:false,zing:false,
grass:{light:'#639C3C',dark:'#568B33',edge:'#6B8E4C'},mow:'bands',mowWidth:6,mowContrast:0.8,boards:'sparse',exitA:98,
nameCell:{bg:'#24361F',fg:'#F6F6F2',ac:'#E8C33A'},
signCells:[{text:'ICE CREAM IS AT THE BOTTOM',bg:'#F6F6F2',fg:'#24361F',ac:'#E8C33A'},{text:'COUNT THE STEPS ON THE WAY UP',bg:'#24361F',fg:'#F6F6F2'}],
fans:{home:['#E8C33A','#1E2124'],away:['#2A4B7C','#F4F1E6'],homeShare:0.4,awayShare:0.1},
sponsors:['WALKING BOOTS','REAL FRUIT ICE CREAM','GATE HINGES','RAINCOATS AND HATS'],
shirts:['#F4F1EA','#E8C33A','#1E2124','#2A4B7C','#6E8A4C','#FFFFFF','#E8A13C','#A5453A','#14264A','#F4F1EA','#7F8A92','#4E9AA6']
}
});

G.define({
id:'olivehill',name:'The Olive Hill Ground',short:'Olive Hill',country:'NZL',playsAs:'snowline',capacity:1500,ambience:['birds','club-crowd','wind'],
blurb:'A hill of old olive trees stands behind the bowler, with sheep grazing under it. The sheep get more of the olives than the club does.',
ground:{apron:'#8FA553',inner:'#8A9E54',outer:'#7E9A4E',r:116},
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},

{kind:'flathill',a: -14,d:112,w:520,l:170,h:52,flat:0.12,cols:['#86A050','#7E9A4E'],woods:74,round:true,treecols:['#6D7F62','#7C8C70','#5E7056']},
{kind:'trees',tree:'round',a:[8.8,9.2],r:[109,111],n:1,low:1,s:[1.5,1.6],cols:['#7C8C70']},{kind:'trees',tree:'round',a:[-9.6,-9.2],r:[109,111],n:1,low:1,s:[1.6,1.7],cols:['#6D7F62']},
{kind:'sheep',at:[[10.4,98,0],[-8.9,99,0],[11.6,102,0],[12,106,0],[15,107,0],[19,103,0],[23,108,0],[-14,105,0],[-18,103,0],[-46,100,0],[-51,106,0],[-56,102,0],[-62,107,0],[-48,108,0],[28,102,0]]},

{kind:'gablehouse',a:46,r:95,w:22,d:12,h:6.6,rise:4.2,col:'#F4F3EE',roof:'#7F8A8E',verandah:true},{kind:'tents',a:[58,76],r:92,n:4,w:5,cols:['#F4F3EE','#E9E6DC']},{kind:'field',a:30,r:98,w:2.8,l:21,col:'#3FA04A',edge:'#8FA553'},

{kind:'flats',a:100,d:150,from: -110,to:70,w:44,gap:12,h:[14,26],rows:2,cols:['#D9D6CC','#C9C6BC','#E6E3DA']},{kind:'hall',a:176,r:134,w:70,d:30,h:9,roof:'barrel',col:'#E6E3DA',roofCol:'#C9CCCA'},
{kind:'road',a:180,d:106,w:10,len:260},{kind:'cars',a:84,d:94,from: -22,to:40,rows:1},
{kind:'trees',tree:'round',a:[66,200],r:[100,150],n:34,low:0.6,s:[2.2,3.4],cols:['#4A7636','#57823E','#3F6A2E']},{kind:'trees',tree:'round',a:[-160,-84],r:[98,170],n:30,low:0.6,s:[2.4,3.6],cols:['#4A7636','#57823E','#3F6A2E']}
],
signs:[{a:33,r:85,y:1.9,s:0.7,cell:0},{a: -36,r:85,y:1.9,s:0.7,cell:1},{a:206,r:85,y:1.8,s:0.7,cell:2}],
screen:{a:62,r:100,y:4.4,w:7,h:4.2,foot:0},
style:{
seat:'#F4F3EE',seatDark:'#C9C9C2',fill:0.5,crowdMax:200,led:false,zing:false,
grass:{light:'#8FB053',dark:'#83A34A',edge:'#8A9E54'},mow:'bands',mowWidth:7,mowContrast:0.5,boards:'sparse',exitA:44,
nameCell:{bg:'#3E4E38',fg:'#F4F3EE',ac:'#C9D06A'},
signCells:[{text:'SHUT THE GATE, THE SHEEP WILL NOT',bg:'#F4F3EE',fg:'#3E4E38',ac:'#C9D06A'},{text:'DOGS ON LEADS NEAR THE SHEEP',bg:'#3E4E38',fg:'#F4F3EE'}],
fans:{home:['#2A4B7C','#F4F3EE'],away:['#A5453A','#E8C33A'],homeShare:0.4,awayShare:0.1},
sponsors:['OLIVE OIL BY THE JUG','PICNIC RUGS','GUMBOOT REPAIRS','LAMB AND MINT'],
shirts:['#F4F1EA','#2A4B7C','#1E2124','#C9D06A','#6E8A4C','#FFFFFF','#E8A13C','#A5453A','#14264A','#F4F1EA','#7F8A92','#4E9AA6']
}
});

G.define({
id:'warehouse',name:'The Warehouse Ground',short:'Warehouse',country:'WIN',playsAs:'cay',capacity:1800,ambience:['club-crowd','birds','city'],
blurb:'The warehouse behind the pavilion is bigger than the ground. Half the members work there, so the team sheet goes up next to the clocking-in machine.',
ground:{apron:'#A09A58',inner:'#A89868',outer:'#9A8E6C',r:116},
banks:[{a:[7.4,74],prof:[[81.4,0.02],[85,0.9],[89,1.7],[90,1.7]],cols:['#8E9A50','#98A058'],fill:0.4},{a:[-50,-7.4],prof:[[81.4,0.02],[85,0.9],[89,1.7],[90,1.7]],cols:['#8E9A50','#98A058'],fill:0.25}],
lights:[{kind:'lattice',a:[10.4],r:108,h:30,hw:5,hh:4}],
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},
{kind:'boundwall',a:[7.4,84],r:91,h:4.6,col:'#C2BAA6'},{kind:'boundwall',a:[-62,-7.4],r:91,h:4.6,col:'#C2BAA6'},{kind:'boundwall',a:[112,172],r:88,h:2.2,col:'#B9B2A2'},{kind:'boundwall',a:[-172,-104],r:88,h:2.2,col:'#B9B2A2'},

{kind:'lowclub',a: -84,r:93,w:40,d:11},{kind:'warehouse',a: -90,r:152,w:150,d:56,h:17,col:'#EBE3CC',roof:'#B9C0C2',doors:7,doorcol:'#5E8A86'},{kind:'field',a: -54,r:112,w:17,l:32,col:'#3E7A5A',edge:'#A8604A'},

{kind:'houserow',a:[7.6,50],r:100,n:7,w:7.4,d:9,h:6,rise:3.4,cols:['#E8A86A','#7FC4BE','#E6D27A','#D98A9A','#A9C98A'],roofs:['#8E959C','#A5453A','#8E959C']},{kind:'houserow',a:[-44,-7.6],r:100,n:6,w:7.4,d:9,h:6,rise:3.4,cols:['#A9C98A','#E6D27A','#8FB6D9','#E8A86A'],roofs:['#A5453A','#8E959C']},
{kind:'houses',a:[-70,78],r:[112,250],step:13,h:[3.4,5.6],cols:['#E8D8B4','#D9B48C','#A9C4C0','#E6C9A8','#C9BCA2','#E9E4D8']},{kind:'houses',a:[140,232],r:[98,230],step:13,h:[3.4,5.6],cols:['#E8D8B4','#D9B48C','#A9C4C0','#E6C9A8','#C9BCA2','#E9E4D8']},
{kind:'hall',a:124,r:122,w:60,d:26,h:7.4,roof:'flat',col:'#E9DCC0',roofCol:'#3E4E66'},
{kind:'trees',tree:'rain',a:[84,112],r:[97,106],n:6,low:1,s:[1.7,2.2],cols:['#33502E','#3C5C34']},{kind:'trees',tree:'round',a:[17,30],r:[112,120],n:3,low:1,s:[2.6,3.1],cols:['#33502E']},{kind:'trees',tree:'palm',a:[20,74],r:[112,170],n:8,low:0.7,s:[2,2.7],cols:['#3E6A34','#4A783C']},{kind:'trees',tree:'round',a:[130,250],r:[100,180],n:24,low:0.5,s:[1.8,2.6],cols:['#33502E','#3C5C34']}
],
signs:[{a:72,r:86,y:2.4,s:0.7,cell:0},{a: -112,r:85,y:1.8,s:0.7,cell:1},{a:206,r:85,y:1.8,s:0.7,cell:2}],
screen:{a:79,r:88,y:2.6,w:7,h:4.2,foot:0},
style:{
seat:'#E9E4D8',seatDark:'#C9C4B8',fill:0.55,crowdMax:300,led:false,zing:false,
grass:{light:'#A9A45C',dark:'#9C9850',edge:'#A89868'},mow:'none',mowWidth:8,mowContrast:0.2,boards:'sparse',exitA: -82,
nameCell:{bg:'#14264A',fg:'#F4F1E6',ac:'#F2C230'},
signCells:[{text:'DELIVERIES AT THE OTHER END',bg:'#F2C230',fg:'#14264A',ac:'#C8322E'},{text:'FISH CAKES BY THE WALL',bg:'#14264A',fg:'#F4F1E6'}],
fans:{home:['#14264A','#F2C230'],away:['#2E8B57','#F4F1E6'],homeShare:0.4,awayShare:0.1},
sponsors:['CARDBOARD BOXES','FORKLIFT HIRE','SWEET BREAD BAKERY','PAINT AND NAILS'],
shirts:['#F2C230','#14264A','#F4F1EA','#7FC4BE','#E86A5B','#FFFFFF','#2E8B57','#E8A13C','#F4F1EA','#D98A9A','#1E88E5','#FFFFFF']
}
});

G.define({
id:'searoad',name:'The Sea Road Ground',short:'Sea Road',country:'WIN',playsAs:'cay',capacity:2000,ambience:['club-crowd','birds','waves','wind'],
blurb:'Past the bowler there is a canal full of reeds, then the food stalls, then the sea. A straight six has three chances to get lost.',
ground:{apron:'#7E9A48',inner:'#8E9A58',outer:'#86945A',r:102},
stands:[
{a:[-92,-58],tiers:[[81.5,0.8,88.5,4.6]],plain:['#C9C2B2','#BEB7A6'],aisle:11,aisleCol:'#A9A292',front:'#F4F1EA',back:'#E9E4D8',high:5.6,ends:'#E9E4D8',roof:{kind:'flat',r0:82.4,r1:91,y0:8.6,y1:8,col:'#2F63B0',under:'#24406E',edge:'#F4F1EA',steel:'#F4F1EA',colR:88.6,colY:4.4}}
],
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},

{kind:'reedcanal',a:0,d:104,w:9,len:260},{kind:'road',a:0,d:119,w:9,len:420},{kind:'stalls',a:[-34,34],r:134,n:12,w:8,h:1.35,cols:['#D8402F','#E9E4D8','#C8322E','#F2C230','#D8402F','#2E8B57']},
{kind:'water',a:0,d:168,far:1700,len:1500,shore:'#C9BFA8',shoreW:14,foam:true,cols:['#A08C6A','#8E7C60','#7C7460'],night:['#2A2C34','#24262E','#1E222C']},
{kind:'boundwall',a:[14,62],r:84,h:1.4,col:'#F1EEE4'},

{kind:'gablehouse',a: -24,r:98,w:12,d:11,h:5.4,rise:3,col:'#F1E6CC',roof:'#B5453A'},{kind:'hall',a: -38,r:99,w:22,d:12,h:5,roof:'gable',col:'#F4F1EA',roofCol:'#2F63B0'},
{kind:'balconyclub',a: -126,r:93,w:34,d:11,col:'#F4F3EE',steel:'#F4F3EE',roof:'#3A70BC',board:'#2E6B4A'},{kind:'field',a: -104,r:108,w:17,l:30,col:'#B5483A',edge:'#3E7A5A'},{kind:'hall',a: -152,r:102,w:50,d:13,h:5,roof:'gable',col:'#E9E4D8',roofCol:'#3A70BC'},

{kind:'road',a:90,d:96,w:6,len:130,col:'#B59A72'},{kind:'trees',tree:'palm',a:[40,150],r:[92,124],n:14,low:0.7,s:[2.1,3],cols:['#3E6A34','#4A783C']},{kind:'trees',tree:'palm',a:[8.6,10.2],r:[112,115],n:1,low:1,s:[2.5,2.7],cols:['#3E6A34']},{kind:'trees',tree:'palm',a:[13,44],r:[112,120],n:8,low:0.8,s:[2,2.7],cols:['#3E6A34','#4A783C']},
{kind:'houses',a:[62,214],r:[126,214],step:22,h:[5,8],cols:['#F1E6CC','#E9E4D8','#D9C9A8','#A9C4C0','#E8C9A0']},{kind:'tinrows',a:[100,250],r:[130,214],step:28,h:[5,7],cols:['#B5453A','#8E959C','#2F63B0','#B5603E']},
{kind:'trees',tree:'round',a:[90,260],r:[110,220],n:24,low:0.5,s:[1.9,2.9],cols:['#3A5C32','#466C3A']}
],
signs:[{a:66,r:85,y:2,s:0.7,cell:0},{a: -50,r:85,y:1.9,s:0.7,cell:1},{a:206,r:85,y:1.8,s:0.7,cell:2}],
screen:{a:54,r:89,y:2.6,w:7,h:4.2,foot:0},
style:{
seat:'#C9C2B2',seatDark:'#A9A292',fill:0.5,crowdMax:200,led:false,zing:false,rope:'rope',screens:'standard',deckGround:'grass',
grass:{light:'#7EA048',dark:'#729440',edge:'#8E9A58'},mow:'bands',mowWidth:7,mowContrast:0.35,boards:'sparse',exitA: -122,
nameCell:{bg:'#24406E',fg:'#F4F1E6',ac:'#F2C230'},
signCells:[{text:'LOST BALLS ARE PAST THE REEDS',bg:'#F4F1E6',fg:'#24406E',ac:'#2E8B57'},{text:'EGG BALLS AND SOUR SAUCE',bg:'#F2C230',fg:'#24406E'}],
fans:{home:['#24406E','#F2C230'],away:['#B5453A','#F4F1E6'],homeShare:0.4,awayShare:0.1},
sponsors:['COCONUT WATER CART','CASSAVA BREAD','KITE STRING','PINE TARTS'],
shirts:['#F2C230','#24406E','#F4F1EA','#2E8B57','#E86A5B','#FFFFFF','#B5453A','#E8A13C','#F4F1EA','#7FC4BE','#1E88E5','#FFFFFF']
}
});

G.define({
id:'countryhouse',name:'The Country House Ground',short:'Country House',country:'AUS',playsAs:'saltspray-cc',capacity:2200,ambience:['birds','club-crowd','wind'],
blurb:'The pavilion looks like somebody\'s country house. Visitors wipe their feet, then ask where the changing rooms are.',
ground:{apron:'#78A048',inner:'#86A058',outer:'#7E9458',r:116},
stands:[
{a:[9.6,16.6],tiers:[[81.6,0.5,86,2.6]],seats:['#7FC4BE','#8ACCC6'],sec:4,aisle:8,aisleCol:'#B9C4C0',front:'#F4F3EE',back:'#E6DDC2',high:3,ends:'#E6DDC2'},
{a:[31,38],tiers:[[81.6,0.5,86,2.6]],seats:['#7FC4BE','#8ACCC6'],sec:4,aisle:8,aisleCol:'#B9C4C0',front:'#F4F3EE',back:'#E6DDC2',high:3,ends:'#E6DDC2'}
],
around:[
{kind:'containers',a:0,r:82,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82,n:3,up:1,col:'#1C1F22'},
{kind:'picket',a:[17,72],r:81.6,h:1,col:'#F6F6F2'},{kind:'picket',a:[72,172],r:81.6,h:0.9,rails:1,every:2.6,w:0.14,col:'#F6F6F2'},{kind:'picket',a:[-172,-8],r:81.6,h:0.9,rails:1,every:2.6,w:0.14,col:'#F6F6F2'},

{kind:'countryhouse',a:23.5,r:97,w:34,d:13},{kind:'hall',a:50,r:122,w:40,d:20,h:7,roof:'barrel',col:'#E9E4D8',roofCol:'#F1F0EC'},{kind:'netcage',a: -20,r:100,n:3,l:20,h:3.4,col:'#3A5244',mat:'#4E8A58',turn: -20},

{kind:'trees',tree:'tall',a:[-18,-8.6],r:[111,120],n:3,low:1,s:[3,3.6],cols:['#33452F','#3C5036']},{kind:'trees',tree:'tall',a:[-74,-24],r:[108,124],n:6,low:1,s:[2.8,3.8],cols:['#33452F','#3C5036','#46593C']},{kind:'trees',tree:'tall',a:[60,112],r:[106,130],n:6,low:1,s:[2.6,3.6],cols:['#33452F','#3C5036']},
{kind:'cars',a:94,d:91,from: -40,to:44,rows:1},{kind:'road',a:90,d:104,w:8,len:190},{kind:'road',a:180,d:106,w:8,len:190},
{kind:'houses',a:[74,236],r:[124,230],step:26,h:[4,5.6],cols:['#E6DDC2','#F1ECE2','#B5674A','#D9CDB4','#C9BCA2']},{kind:'tinrows',a:[84,230],r:[132,220],step:32,h:[4.4,6],cols:['#A5453A','#7F8A8E','#4C5157']},
{kind:'trees',a:[-120,260],r:[118,260],n:80,low:0.45,s:[1.8,2.8],cols:['#4A6A38','#567844','#3F5C32','#62854C']},

{kind:'ridge',a:[-70,84],r0:360,rPeak:560,r1:740,h:96,n:30,teeth:0.2,cols:['#4A6444','#56705A']},{kind:'ridge',a:[100,240],r0:480,rPeak:660,r1:820,h:44,n:26,teeth:0.3,cols:['#6E8A5C','#7C9470']}
],
signs:[{a:60,r:85,y:1.9,s:0.7,cell:0},{a: -48,r:85,y:1.9,s:0.7,cell:1},{a:206,r:85,y:1.8,s:0.7,cell:2}],
screen:{a: -36,r:90,y:2.4,w:7,h:4.2,foot:0},
style:{
seat:'#7FC4BE',seatDark:'#5E9E98',fill:0.5,crowdMax:260,led:false,zing:false,
grass:{light:'#74A842',dark:'#679A39',edge:'#86A058'},mow:'rings',mowWidth:7,mowContrast:0.5,boards:'sparse',exitA:23,
nameCell:{bg:'#33452F',fg:'#F4F1E6',ac:'#7FC4BE'},
signCells:[{text:'KINDLY WIPE YOUR SPIKES',bg:'#F4F1E6',fg:'#33452F',ac:'#7FC4BE'},{text:'SCONES UNTIL THEY RUN OUT',bg:'#33452F',fg:'#F4F1E6'}],
fans:{home:['#33452F','#E8C33A'],away:['#7A2E2A','#F4F1E6'],homeShare:0.4,awayShare:0.1},
sponsors:['TULIP BULBS','CHIMNEY SWEEP','TEAPOTS AND TRAYS','GUTTERS CLEARED'],
shirts:['#F4F1EA','#33452F','#E8C33A','#7FC4BE','#14264A','#FFFFFF','#E86A5B','#F4F1EA','#A5453A','#6FA8DC','#C9BCA2','#FFFFFF']
}
});

G.define({
id:'saucer',name:'The Flying Saucer Oval',short:'Flying Saucer',country:'AUS',playsAs:'saltspray-cc',capacity:3500,ambience:['birds','club-crowd','city','wind'],
blurb:'The stand has one huge round roof, tipped up as if it has just landed. The club says the council built it.',
ground:{apron:'#86A050',inner:'#A89C82',outer:'#8E9472',r:116},
banks:[{a:[58,100],prof:[[82.6,0.02],[87,1],[92,2]],cols:['#7E9C4C','#8AA656'],fill:0.36}],
around:[
{kind:'containers',a:0,r:82.4,n:3,up:1,col:'#1C1F22'},{kind:'containers',a:180,r:82.4,n:3,up:1,col:'#1C1F22'},
{kind:'picket',a:[8,172],r:81.6,h:1.1,col:'#F6F6F2'},{kind:'picket',a:[-172,-8],r:81.6,h:1.1,col:'#F6F6F2'},

{kind:'discroof',a:42,r:97,w:48,l:24,y:11.6,tip:2.6,people:0.35},{kind:'hall',a:22,r:97,w:16,d:10,h:4.6,roof:'flat',col:'#B5674A',roofCol:'#D9D6CC'},{kind:'gatearch',a: -24,r:93,w:6.4,h:3.6,col:'#22282C',brick:'#6E665C'},

{kind:'stepflats',a: -82,d:168,w:62,l:22,floors:12,steps:4},{kind:'stepflats',a: -82,d:196,w:44,l:20,floors:8,steps:4,from:72,col:'#E3DCCB'},{kind:'flats',a: -82,d:190,from: -150,to: -50,w:34,gap:14,h:[18,34],cols:['#E9E4D8','#D9CDB4','#C9C6BC']},
{kind:'field',a: -70,r:108,w:34,l:32,turn:70,col:'#3E7A8A',edge:'#3E7A5A'},{kind:'field',a:84,r:122,w:32,l:32,turn: -84,col:'#5E9A48',edge:'#E9E4D8'},{kind:'field',a:104,r:122,w:32,l:32,turn: -84,col:'#5E9A48',edge:'#E9E4D8'},

{kind:'houserow',a:[-20,-8.8],r:101,n:1,w:13,d:12,h:4.8,rise:4.4,col:'#B5674A',roof:'#A8553F'},{kind:'tinrows',a:[-46,70],r:[122,220],step:22,h:[5,8],cols:['#A8553F','#B5603E','#9A4A38','#C9BCA2']},{kind:'houses',a:[100,262],r:[134,240],step:24,h:[5,10],cols:['#E9E4D8','#D9CDB4','#B5674A','#F1ECE2']},{kind:'tinrows',a:[100,250],r:[142,230],step:34,h:[6,8],cols:['#A8553F','#B5603E']},
{kind:'grove',tree:'norfolk',a:[9.2,9.8],r:[108,110],n:1,low:1,s:[1.2,1.3],cols:['#2F4632','#38523A']},{kind:'grove',tree:'norfolk',a:[-9.8,-9.2],r:[108,110],n:1,low:1,s:[1.2,1.3],cols:['#2F4632','#38523A']},{kind:'grove',tree:'norfolk',a:[-46,-28],r:[102,108],n:3,low:1,row:true,s:[2,2.6],cols:['#2F4632','#38523A']},
{kind:'grove',tree:'norfolk',a:[56,80],r:[110,116],n:3,low:1,row:true,s:[2.1,2.7],cols:['#2F4632','#38523A']},{kind:'grove',tree:'norfolk',a:[114,150],r:[102,108],n:4,low:0.7,row:true,s:[2,2.7],cols:['#2F4632','#38523A']},{kind:'grove',tree:'norfolk',a:[-152,-98],r:[102,110],n:5,low:0.7,row:true,s:[2,2.7],cols:['#2F4632','#38523A']},
{kind:'trees',a:[100,262],r:[108,210],n:26,low:0.6,s:[1.7,2.5],cols:['#3F5C32','#4A6A38','#567844']},{kind:'cars',a:180,d:100,from: -34,to:34,rows:1}
],
signs:[{a:66,r:95,y:3.4,s:0.7,cell:0},{a: -50,r:85,y:1.9,s:0.7,cell:1},{a:206,r:85,y:1.8,s:0.7,cell:2}],
screen:{a: -38,r:90,y:2.4,w:7,h:4.2,foot:0},
style:{
seat:'#CFC8B8',seatDark:'#A9A292',fill:0.5,crowdMax:290,led:false,zing:false,
grass:{light:'#86A850',dark:'#7A9C46',edge:'#8E9A58'},mow:'bands',mowWidth:6,mowContrast:0.8,boards:'sparse',exitA:24,
nameCell:{bg:'#22506E',fg:'#F4F1E6',ac:'#F2C230'},
signCells:[{text:'NO PARKING ON THE ROOF',bg:'#F4F1E6',fg:'#22506E',ac:'#C8322E'},{text:'WE COME IN PEACE AND BAT FIRST',bg:'#22506E',fg:'#F4F1E6'}],
fans:{home:['#22506E','#F2C230'],away:['#2E8B57','#F4F1E6'],homeShare:0.4,awayShare:0.1},
sponsors:['SURFBOARD REPAIRS','ZINC FOR NOSES','FERRY TIMETABLES','PEST CONTROL FOR GULLS'],
shirts:['#F4F1EA','#22506E','#F2C230','#4EB0C4','#E86A5B','#FFFFFF','#2E8B57','#F4F1EA','#E8A13C','#6FA8DC','#14264A','#FFFFFF']
}
});
})(window.TC=window.TC||{});
