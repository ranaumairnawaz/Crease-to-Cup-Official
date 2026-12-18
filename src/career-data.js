




















































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};


var RARITIES=['common','rare','epic','legendary'];
var RARITY={
common:{label:'Common',color:'#C9CED6',dupeCoins:5,price:150},
rare:{label:'Rare',color:'#3A8FD8',dupeCoins:15,price:400},
epic:{label:'Epic',color:'#A05BD8',dupeCoins:40,price:1000},
legendary:{label:'Legendary',color:'#F2A93B',dupeCoins:120,price:2800}
};










var ECONOMY={


coins:{run:1,four:2,six:4,win:40,winPerTier:15,star:25,starPerTier:10,
callout:{threads_gap:3,sweetly_placed:2,hard_running:3}},

xp:{run:1,four:3,six:6,perfect:2,win:60,star:20,
callout:{threads_gap:3,sweetly_placed:2,hard_running:3}},
quickRate:0.5,
rewardXpPerLevel:0.18,
levelCap:60,
respecCost:250,
attrMaxRank:10,
effectiveRankCap:12,
shopSlots:4
};
var PITY_BAGS=12;





var ASSIST={
after:2,step:0.08,cap:0.24,
catchShare:1.5,
quips:[
'The coach says watch the ball. He says it a lot.',
'The coach has moved his deckchair closer to the nets.',
'The coach has stopped talking and started pointing.'
]
};

var BAGS={
basic:{id:'basic',name:'Basic Kit Bag',price:180,count:3,
odds:{common:0.70,rare:0.25,epic:0.05,legendary:0},pity:false,
blurb:'Smells faintly of grass clippings.'},
pro:{id:'pro',name:'Pro Kit Bag',price:800,count:4,
odds:{common:0.48,rare:0.38,epic:0.12,legendary:0.02},pity:true,
blurb:'Has a zip that mostly works.'},
legend:{id:'legend',name:'Legend Kit Bag',price:1800,count:5,
odds:{common:0.22,rare:0.46,epic:0.26,legendary:0.06},guarantee:'epic',pity:true,
blurb:'At least one epic. Possibly a sandwich.'}
};




var POLISH={
tiers:[
{tier:1,name:'Linseed Oiled',desc:'Rubbed with linseed oil. Smells like a shed.',cost:300,sheen:0.35},
{tier:2,name:'Double Varnished',desc:'Two coats. The second one was unnecessary.',cost:700,sheen:0.7},
{tier:3,name:'Showroom Gleam',desc:'You can see your own tired eyes in it.',cost:1500,sheen:1.0}
],
rarityMul:{common:1,rare:1.25,epic:1.5,legendary:2}
};



var SHOWCASE={
rarity:'legendary',price:3500,
fallbackRarity:'epic',fallbackPrice:1600,
blurb:'Behind glass. The glass is not included.'
};


var ATTRS=[
{id:'timing',name:'Timing',per:'Timing windows +3.5% per rank',icon:'clock'},
{id:'power',name:'Power',per:'Exit speed +1.2% per rank: more carry, more sixes',icon:'fist'},
{id:'placement',name:'Placement',per:'Direction noise \u22125%, catch chance \u22122% per rank',icon:'target'},
{id:'nerve',name:'Nerve',per:'Edge chance \u22125% per rank; no final-over squeeze at 6+',icon:'heart'},
{id:'running',name:'Running',per:'Running between wickets 2.5% faster per rank',icon:'shoe'},
{id:'focus',name:'Focus',per:'Slow-mo charges: 1, +1 at ranks 3, 6 and 9; slow-mo 0.6× easing to 0.45×',icon:'eye'}
];



var FOCUS={charges:1,chargeRanks:[3,6,9],maxCharges:4,scale0:0.6,scaleMax:0.45,maxRank:10};


var CREATOR={
skin:['#F3D7C2','#F1C9A5','#E0AC80','#C68A5E','#8D5A3B','#5C3A26'],
hair:['bald','buzz','bowl','sidepart','long','bob','curtains'],
hairColor:['#3B2A1E','#1A1A1A','#B5532A','#D8B26A','#9C9C9C','#5A3A22'],
brows:['thick','thin','angry','worried'],
facialHair:['none','stubble'],
glasses:['none','square'],
lid:[0.2,0.7],
bags:[0,1],
nameMax:16,
defaultLook:{
skin:'#F1C9A5',height:1.0,build:'average',headShape:'round',hair:'sidepart',hairColor:'#3B2A1E',
brows:'thick',eyes:{size:1.0,lid:0.46,pupil:0.27,bloodshot:0,bags:0.3},
facialHair:'none',glasses:'none',mouth:'flat'
}
};


var CLUB={id:'WST',team:'WST',name:'Westville Wanderers',short:'Westville'};


var NAMES={
first:['Doug','Sharon','Kev','Brenda','Gary','Wendell','Trudy','Barry','Denise','Rod','Lyle','Pam',
'Dale','Terry','Linda','Clive','Gail','Rick','Doreen','Hank','Ron','Stu','Bev','Deano','Wayne',
'Merv','Tina','Gaz','Norm','Dazza','Jodie','Glen','Pauline','Martin','Carol','Neville','Graham',
'Julie','Phil','Maureen','Owen','Stacey','Keith','Brian','Janet','Derek','Colin','Sandra','Nigel',
'Lesley','Trevor','Maxine','Duncan','Shirley','Kelvin','Rhonda','Lionel','Wilf','Mavis','Dennis',
'Beryl','Craig','Leanne','Roy','Yvette','Bernard','Glenda','Ken','Marjorie','Reg','Cheryl','Des'],
last:['Pettigrew','Oakes','Mellish','Voss','Plimsoll','Pike','Mottram','Ottoway','Kettering','Bramble',
'Gripp','Butterworth','Fudge','Grimble','Haddock','Lumley','Nutley','Pocket','Quibble','Rudd',
'Scrope','Tidy','Vetch','Wimble','Yarrow','Dunnage','Budge','Fennel','Gribble','Hobbs','Mould',
'Nettle','Prout','Sprockett','Thimble','Bunce','Clegg','Doughty','Fairbrass','Gammon','Hinge',
'Jowett','Lark','Mapp','Noakes','Rook','Tapp','Wheeler','Crabtree','Dockerill','Earwaker','Frobisher',
'Gumm','Hovis','Inchley','Jellicoe','Kemble','Loosemore','Muncey','Nobbs','Pargeter','Ramsbottom',
'Slocombe','Trundle','Upjohn','Wagstaff','Blandford','Cushion','Dimmock','Fothergill','Grout','Hackett']
};


function bat(id,rarity,name,desc,blade,grip,sticker,bonus,extra){
var b=bonus||{};
var full={timing:b.timing||0,power:b.power||0,placement:b.placement||0,nerve:b.nerve||0,running:b.running||0,
focus:b.focus||0};
var it={id:id,type:'bat',rarity:rarity,name:name,desc:desc,
bat:{blade:blade,grip:grip,sticker:sticker,bonus:full}};
return mix(it,extra);
}
function helmet(id,rarity,name,desc,color,pattern,accent,extra){
return mix({id:id,type:'helmet',rarity:rarity,name:name,desc:desc,
look:{helmetColor:color,helmetPattern:pattern,helmetAccent:accent}},extra);
}
function headwear(id,rarity,name,desc,kind,color,extra){
return mix({id:id,type:'headwear',rarity:rarity,name:name,desc:desc,
look:{fieldHeadwear:kind,hatColor:color}},extra);
}
function glasses(id,rarity,name,desc,kind,color,extra){
return mix({id:id,type:'glasses',rarity:rarity,name:name,desc:desc,
look:{glasses:kind,glassesColor:color}},extra);
}
function hair(id,rarity,name,desc,style,color){
var look={hair:style};
if(color)look.hairColor=color;
return{id:id,type:'hair',rarity:rarity,name:name,desc:desc,look:look};
}
function dye(id,rarity,name,desc,color){
return{id:id,type:'hairColor',rarity:rarity,name:name,desc:desc,look:{hairColor:color}};
}
function facial(id,rarity,name,desc,style,color){
var look={facialHair:style};
if(color)look.facialHairColor=color;
return{id:id,type:'facialHair',rarity:rarity,name:name,desc:desc,look:look};
}
function trail(id,rarity,name,desc,color,style,extra){
return mix({id:id,type:'trail',rarity:rarity,name:name,desc:desc,trail:{color:color,style:style}},extra);
}
function celebration(id,rarity,name,desc,clip,extra){
return mix({id:id,type:'celebration',rarity:rarity,name:name,desc:desc,celebration:clip},extra);
}
function mix(a,b){if(b)for(var k in b)if(Object.prototype.hasOwnProperty.call(b,k))a[k]=b[k];return a;}
var EXCL={exclusive:true};

var ITEMS=[

bat('bat_garage_plank','common','Garage Plank','Found behind the lawnmower. Mostly splinter-free.',
'#D9B98A','#3A3A3A','PLANK',{},{exclusive:true,starter:true}),
bat('bat_rolling_pin','common',"Nan's Rolling Pin",'Heavy, round, and better off the back foot than you\'d think.',
'#E6CFA0','#B5532A','BAKED',{placement:1}),
bat('bat_clubhouse_spare','common','Clubhouse Spare','Property of Westville Wanderers. Please return.',
'#D6B785','#1C3F94','PROPERTY OF WWCC',{running:1}),
bat('bat_fence_paling','common','Fence Paling','The neighbours have noticed the gap.',
'#B79C74','#5A3A22','NO BALL GAMES',{power:1}),
bat('bat_hardware_special','common','Hardware Store Special','Came with a free tape measure.',
'#DDBD8C','#F26B1D','WESTVILLE HARDWARE',{nerve:1}),
bat('bat_beige_standard','rare','The Beige Standard','Unremarkable in every way. Hits it quite far.',
'#E2C28A','#BFAE8E','BEIGE BUILDING SOCIETY',{timing:1}),
bat('bat_discount_blade','rare',"Dave's Discount Blade",'Everything must go. Including the ball.',
'#D9B37A','#B81E2A',"DAVE'S DISCOUNT CARPETS",{power:1,running:1}),
bat('bat_lukewarm_willow','rare','Lukewarm Tea Willow','Steady. Calm. Slightly disappointing.',
'#E7CC98','#6F7F3A','LUKEWARM TEA ROOMS',{nerve:1,placement:1}),
bat('bat_cul_de_sac_cruiser','rare','Cul-de-sac Cruiser','Finds every gap, like a delivery van that knows the shortcuts.',
'#DCC08E','#14264A','CUL-DE-SAC INSURANCE',{placement:1,timing:1}),
bat('bat_nap_o_matic','epic','Nap-O-Matic Dreamer','Plays best when you are barely awake.',
'#EAD3A6','#8FB7E8','NAP-O-MATIC',{timing:1,nerve:1}),
bat('bat_heavyweight','epic','Big Bat Bank Heavyweight','Very heavy. Comes with a monthly repayment plan.',
'#C9A66B','#0E1210','BIG BAT BANK',{power:2}),
bat('bat_pizza_paddle','epic','OK-ish Pizza Paddle','Slightly greasy. Very well balanced.',
'#E0B878','#E8B83A','OK-ISH PIZZA',{placement:1,running:1,timing:1}),
bat('bat_tonkmaster','legendary','The Capmaster 3000','Makes the noise. You know the noise.',
'#EFD9A8','#C8F03C','CAPMASTER 3000',{power:1,timing:1}),
bat('bat_golden_bent','legendary','The Slightly Bent Golden Bat','World Cap League champion. Do not sit on it.',
'#E6C04A','#7A1018','WORLD CAP LEAGUE',{power:1,timing:1,nerve:1},EXCL),


helmet('helmet_club','common','Club Helmet','Navy. Dented. Loved by nobody.','#1C3F94','plain','#F4ECD8',
{exclusive:true,starter:true}),
helmet('helmet_postbox','common','Postbox Red','Bright enough to post letters into.','#B81E2A','plain','#F4ECD8'),
helmet('helmet_hedge','common','Hedge Green','Blends into most hedges. Useful.','#2F7A35','plain','#F4ECD8'),
helmet('helmet_racing_stripe','rare','Racing Stripe','Adds zero miles per hour.','#F4ECD8','stripe','#B81E2A'),
helmet('helmet_beige_check','rare','Beige Check','Like a nice armchair for your head.','#BFAE8E','check','#5C5448'),
helmet('helmet_lime_stripe','rare','Lime Stripe','Visible from space. From Northtown, at least.','#0E1210','stripe','#C8F03C'),
helmet('helmet_regulation_check','epic','Regulation Check',"Confiscated from Constable Brisket. He wants it back.",
'#14264A','check','#F4ECD8',EXCL),
helmet('helmet_hot_rod','epic','Hot Rod','Flames down the sides. You run no faster.','#0E1210','flames','#F26B1D'),
helmet('helmet_bathroom_chrome','epic','Bathroom Chrome','You can check your hair in it.','#C9CED6','stripe','#8A9099'),
helmet('helmet_golden_flames','legendary','Golden Flames','Gold. On fire. Deeply unbothered.','#E6C04A','flames','#B81E2A'),


headwear('hw_club_cap','common','Club Cap','Navy cap. Peak slightly bent from the car door.','cap','#1C3F94'),
headwear('hw_grey_beanie','common','Grey Beanie','For early starts and late regrets.','beanie','#6E6E6E'),
headwear('hw_garden_sunhat','common','Garden Sunhat','Borrowed from the washing line.','sunhat','#E8DDBF'),
headwear('hw_hardware_cap','common','Hardware Store Cap','Free with any purchase over $40.','cap','#F26B1D'),
headwear('hw_lime_beanie','rare','Lime Beanie','Lime. On purpose.','beanie','#C8F03C'),
headwear('hw_bowls_cap','rare','Bowls Club Cap','Won in a lucky draw. The draw was rigged.','cap','#2F7A35'),
headwear('hw_floral_sunhat','rare',"Nan's Floral Sunhat","Nan Pettigrew's. She has eleven more.",'sunhat','#E98FA3',EXCL),
headwear('hw_red_beanie','epic','Winter Beanie','Postbox red, with a very serious pom-pom.','beanie','#B81E2A'),
headwear('hw_golden_cap','epic','Golden Cap','Shiny. Deadpan. Expensive-looking.','cap','#E6C04A'),
headwear('hw_traffic_cone','legendary','Traffic Cone','Found on the ring road. Kept forever.','traffic_cone','#F26B1D'),


glasses('gl_readers','common',"Nan's Readers",'For reading the scoreboard. Up close.','round','#6B4A2E'),
glasses('gl_office_frames','common','Office Frames','Worn to every meeting that could have been an email.','square','#1A1A1A'),
glasses('gl_watch_shades','rare','Neighbourhood Watch Shades','Seeing everything. Saying nothing.','shades','#1A1A1A'),
glasses('gl_safety_specs','rare','Safety Specs','Rated for flying balls and angry wasps.','square','#F2C230'),
glasses('gl_gold_rims','epic',"Landlord's Gold Rims",'Taken from The Landlord. Rent is still due.','square','#E6C04A',EXCL),
glasses('gl_mirror_shades','epic','Mirror Shades','The bowler sees himself. He looks tired.','shades','#C9CED6'),


hair('hair_ponytail','common','Practical Ponytail','Keeps the hair out of your eyes.','ponytail'),
hair('hair_mullet','rare','The Cul-de-sac Mullet','Business at the front. Barbecue at the back.','mullet'),
hair('hair_afro','rare','Big Weekend Afro','Takes up two seats on the bus.','afro'),
hair('hair_mohawk','epic','Lawn Mohawk','Mown in a single straight line.','mohawk'),


dye('dye_bleach','common','Bathroom Bleach','Done in the sink. Regretted in the mirror.','#E8DDBF'),
dye('dye_ash','common','Ash Grey','Distinguished. Or tired. Hard to say.','#C9CED6'),
dye('dye_rust','common','Rust Bucket','The colour of the car in the driveway.','#8E3B1F'),
dye('dye_pink','rare','Flamingo Pink','The lawn flamingo approves.','#E98FA3'),
dye('dye_blue','rare','Pool Blue','Smells faintly of chlorine.','#3A6FD8'),
dye('dye_purple','epic','Grape Soda','Fizzy. Purple. Committed.','#6B3FA0'),
dye('dye_hedge','epic','Topiary Green','Trimmed into shape by a professional.','#2F7A35'),
dye('dye_lime','legendary','Lime Dream','The exact colour of a clean strike.','#C8F03C'),


facial('fh_mustache','common','Regulation Moustache','Standard issue at the police station.','mustache'),
facial('fh_goatee','common','Weekend Goatee','Grown on a Saturday. Kept by accident.','goatee'),
facial('fh_shed_beard','rare','Shed Beard','Has spent a lot of time in the shed.','beard'),
facial('fh_grey_beard','epic','Distinguished Grey','Every hair earned the hard way.','beard','#9C9C9C'),


trail('trail_standard','common','Standard Issue','A faint streak. Like a vapour trail over the tip.','#F4ECD8','plain',
{exclusive:true,starter:true}),
trail('trail_postbox','common','Postbox Streak','Red. Fast. Delivered.','#B81E2A','plain'),
trail('trail_lime','common','Lime Streak','Leaves a lime-coloured afterthought.','#C8F03C','plain'),
trail('trail_morse','rare','Morse Code','Dots and dashes. In Morse code, they spell SIX.','#F4ECD8','dotted'),
trail('trail_sprinkler','rare','Sprinkler Mist','A fine mist, like a lawn at 6am.','#9FD8F0','mist'),
trail('trail_hose_rainbow','epic','Garden Hose Rainbow',"Mr Doyle's hose, pointed at the sun.",'#E98FA3','rainbow',EXCL),
trail('trail_flame','legendary','Flame','The ball is on fire. Legally.','#F26B1D','flame'),
trail('trail_lightning','legendary','Lime Lightning','Strikes twice. Usually over the fence.','#C8F03C','lightning'),


celebration('cel_shrug','common','The Shrug','It went for six. So what.','shrug'),
celebration('cel_check_watch','common','Checks Watch','Is it tea yet?','check_watch'),
celebration('cel_finger_guns','rare','Finger Guns','Pew. Pew. Deadpan.','finger_guns'),
celebration('cel_slow_salute','rare','Slow Salute',"The crossing lady's salute. Stops traffic.",'salute',EXCL),
celebration('cel_point_sky','epic','Point at the Sky','Thanks the sky. The sky says nothing.','point_sky'),
celebration('cel_lie_down','legendary','A Little Lie Down','Hits a six. Has a little lie down.','lie_down')
];








var ITEM_LEAGUE=[

['bat_rolling_pin','bat_clubhouse_spare','bat_fence_paling','helmet_postbox','helmet_hedge','hw_club_cap',
'hw_grey_beanie','hw_garden_sunhat','gl_readers','gl_office_frames','hair_ponytail','dye_bleach',
'fh_mustache','trail_postbox','cel_shrug','fh_shed_beard','fh_grey_beard','trail_flame'],

['bat_hardware_special','hw_hardware_cap','dye_rust','dye_ash','fh_goatee','trail_lime','cel_check_watch',
'hw_lime_beanie','dye_purple'],

['bat_beige_standard','bat_discount_blade','dye_pink','helmet_racing_stripe',
'bat_nap_o_matic','cel_lie_down'],

['gl_watch_shades','dye_blue','bat_tonkmaster'],

['gl_safety_specs','hw_bowls_cap','cel_finger_guns','bat_cul_de_sac_cruiser','hair_afro','helmet_lime_stripe',
'hair_mullet','bat_lukewarm_willow','dye_hedge','trail_morse','helmet_beige_check','hw_red_beanie','gl_mirror_shades',
'trail_sprinkler','cel_point_sky','bat_pizza_paddle','helmet_bathroom_chrome','bat_heavyweight','helmet_hot_rod',
'hw_golden_cap','hair_mohawk','helmet_golden_flames','hw_traffic_cone','dye_lime','trail_lightning']
];


var NEW_STOCK_WEIGHT=3;
ITEM_LEAGUE.forEach(function(ids,lg){
ids.forEach(function(id){ITEMS.forEach(function(it){if(it.id===id)it.league=lg;});});
});

var STARTER={bat:'bat_garage_plank',helmet:'helmet_club',trail:'trail_standard'};
var SLOTS={bat:'bat',helmet:'helmet',headwear:'headwear',glasses:'glasses',trail:'trail',
celebration:'celebration',hair:'hair',hairColor:'hairColor',facialHair:'facialHair'};


function win(){return{type:'win',label:'Win the match'};}
function spare(n){return{type:'balls_spare',n:n,label:'Win with '+n+'+ ball'+(n===1?'':'s')+' to spare'};}
function sixes(n){return{type:'sixes',n:n,label:'Hit '+n+'+ six'+(n===1?'':'es')};}
function maxW(n){return{type:'max_wickets',n:n,label:n===0?'Lose no wickets':'Lose '+n+' wicket'+(n===1?'':'s')+' or fewer'};}
function perfects(n){return{type:'perfects',n:n,label:n+'+ perfect timings'};}
function noDots(){return{type:'no_dots_last_over',label:'No dot balls in the final over'};}
function bRuns(n){return{type:'boundary_runs',n:n,label:'Score '+n+'+ in boundaries'};}
function noLoft(){return{type:'no_loft',label:'Never loft (ground shots only)'};}
function groundRuns(n){return{type:'ground_runs',n:n,label:n+'+ runs in 1s, 2s and 3s'};}
function groundFours(n){return{type:'ground_fours',n:n,label:n===1?'Thread a four along the ground':'Thread '+n+'+ fours along the ground'};}
function rotate(n){return{type:'rotate_streak',n:n,label:'Rotate the strike '+n+' balls in a row'};}
function zone(n){
n=n||1;
return{type:'in_the_zone',n:n,label:'Get IN THE ZONE'+(n===1?'':n===2?' twice':' '+n+' times')};
}
function score(n){return{type:'score',n:n,label:'Score '+n+'+'};}



var ONES=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen',
'fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
var TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];

function words(n){
n=Math.round(n);
if(n<20)return ONES[n]||'zero';
if(n<100)return TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
var h=Math.floor(n/100),r=n%100;
return(h===1?'a hundred':ONES[h]+' hundred')+(r?' and '+words(r):'');
}
function sayNumber(text,upper,lower,n){
var w=words(n);
return text.replace(upper,w.charAt(0).toUpperCase()+w.slice(1)).replace(lower,w);
}
function fx(id,kind,title,blurb,opponent,overs,wickets,target,stars,extra){
if(typeof target==='number')blurb=sayNumber(blurb,'{T}','{t}',target);
if(extra&&typeof extra.sixesTarget==='number')blurb=sayNumber(blurb,'{X}','{x}',extra.sixesTarget);
var f={id:id,kind:kind,title:title,blurb:blurb,opponent:opponent,overs:overs,wickets:wickets,
target:target,stars:stars};
if(kind==='survive')f.surviveTarget=target;
return mix(f,extra);
}


var LEAGUES=[
{
id:'backyard',name:'Backyard Bash',short:'Backyard',tier:1,venue:'westville',overs:1,speedScale:0.84,
difficultyId:'normal',unlockStarPct:0.6,
blurb:'Garden cricket. One over, tip-and-run energy, a greenhouse at deep midwicket.',
rewards:{bag:'pro',trophy:'Participation Plate',coins:100},
rival:{
name:'Nan Pettigrew',short:'PETTIGREW',team:'hedge',type:'spin',tag:'SPIN, loves a yorker',
look:{skin:'#F1C9A5',hair:'bob',hairColor:'#9C9C9C',brows:'worried',build:'thin',height:0.94,
headShape:'round',eyes:{size:1.02,lid:0.62,pupil:0.24,bloodshot:0,bags:0.7},
facialHair:'none',glasses:'round',mouth:'flat',fieldHeadwear:'sunhat'},
deliveryBias:{length:{yorker:0.4},speedMul:0.92},
item:'hw_floral_sunhat',
taunts:[
'I bowled to your father. He cried too.',
"Forty percent yorkers, dear. The other sixty are also yorkers.",
'Mind the begonias.',
"I've knitted scarves faster than you run.",
'Lovely stance. Shame about the rest.',
"Doug's still in the car. He's scared of me.",
"Eyes on the ball, pet. No, the other ball."
]
},
clubs:[
{id:'oakes',name:"Mrs Oakes' Garden XI",short:'Oakes Garden',kit:{shirt:'#6F7F3A',trousers:'#EFE6D2',accent:'#E8B83A',helmet:'#3F4A1F',cap:'#6F7F3A'}},
{id:'hedge',name:'Pettigrew Hedge Committee',short:'Hedge Committee',kit:{shirt:'#E98FA3',trousers:'#EFE6D2',accent:'#2F7A35',helmet:'#7A3346',cap:'#E98FA3'}},
{id:'bins',name:'Bin Night Rovers',short:'Bin Night',kit:{shirt:'#3D4A57',trousers:'#1E252C',accent:'#C8F03C',helmet:'#1E252C',cap:'#3D4A57'}},
{id:'shed',name:'The Shed Collective',short:'Shed',kit:{shirt:'#8E5A2E',trousers:'#E4D6BC',accent:'#1A1A1A',helmet:'#4F3219',cap:'#8E5A2E'}},
{id:'gnomes',name:'Gnome Defence League',short:'Gnomes',kit:{shirt:'#B81E2A',trousers:'#2F7A35',accent:'#F4ECD8',helmet:'#7A1018',cap:'#B81E2A'}}
],
fixtures:[
fx('backyard-1','chase','Garden Party','Mrs Oakes wants her garden back by 4.','oakes',1,2,16,
[win(),sixes(2),perfects(5)]),
fx('backyard-2','survive','One Hand, One Bounce','House rules. One wicket. The greenhouse is out of bounds.','bins',1,1,10,
[win(),noLoft(),spare(2)]),
fx('backyard-3','sixes','Over the Fence','{X} over the fence and the shed is yours. Nobody wants the shed.','shed',2,1,null,
[win(),score(34),spare(2)],{sixesTarget:5}),
fx('backyard-4','rival','Nan Pettigrew',"Doug's grandma. Forty percent yorkers. A hundred percent eye contact.",'hedge',1,2,14,
[win(),perfects(4),bRuns(12)]),
fx('backyard-5','thriller','Last Over Before Tea','{T} off six. The kettle is already on.','gnomes',1,2,21,
[win(),bRuns(20),noDots()]),
fx('backyard-final','final','The Backyard Final','For the Participation Plate. Everyone gets one. Except the losers.','oakes',2,2,42,
[win(),perfects(9),spare(2)])
]
},
{
id:'sunday',name:'Sunday Social League',short:'Sunday Social',tier:2,venue:'westville',overs:2,speedScale:0.92,
difficultyId:'normal',unlockStarPct:0.6,
blurb:'Two overs, a tea urn and a vicar who keeps score in pencil.',
rewards:{bag:'pro',trophy:'Sunday Social Shield (Laminated)',coins:200},
rival:{
name:'Mr Doyle from Number 9',short:'DOYLE',team:'number9',type:'medium',arm:'L',tag:'LEFT-ARM MEDIUM, fourth stump forever',
look:{skin:'#E0AC80',hair:'sidepart',hairColor:'#9C9C9C',brows:'thick',build:'stocky',height:0.98,
headShape:'square',eyes:{size:0.96,lid:0.55,pupil:0.26,bloodshot:0.2,bags:0.55},
facialHair:'mustache',glasses:'square',mouth:'frown',fieldHeadwear:'cap'},
deliveryBias:{line:{off:0.62},length:{good:0.5}},
item:'trail_hose_rainbow',
taunts:[
"Your ball's in my garden again. I'm keeping it.",
'Fourth stump. Every ball. Until one of us dies.',
'I water my lawn at this exact time. Hurry up.',
"I've complained to the council about your stance.",
'That was a leave. I saw you think about it.',
'Nice shot. I have added it to my complaint.',
'The hose is on a timer. So are you.'
]
},
clubs:[
{id:'NTN',team:'NTN',name:'Northtown Nobodies',short:'Northtown'},
{id:'barnabas',name:'St Barnabas Bell-Ringers',short:'Bell-Ringers',kit:{shirt:'#F4ECD8',trousers:'#2A2D35',accent:'#6B3FA0',helmet:'#2A2D35',cap:'#6B3FA0'}},
{id:'bbq',name:'Barbecue Dads CC',short:'BBQ Dads',kit:{shirt:'#D9492E',trousers:'#3A3F47',accent:'#F2C230',helmet:'#3A3F47',cap:'#D9492E'}},
{id:'bowls',name:'Lawn Bowls (Cricket Section)',short:'Lawn Bowls',kit:{shirt:'#FFFFFF',trousers:'#EFE6D2',accent:'#2F7A35',helmet:'#2F7A35',cap:'#2F7A35'}},
{id:'number9',name:'Number 9 Irregulars',short:'Number 9',kit:{shirt:'#5A3A22',trousers:'#E4D6BC',accent:'#9FD8F0',helmet:'#3A2414',cap:'#5A3A22'}}
],
fixtures:[
fx('sunday-1','chase','Sunday Roast','{T} to win before the potatoes go soft.','bbq',2,2,46,
[win(),sixes(7),perfects(11)]),
fx('sunday-2','sixes','Tennis Ball Rules','The vicar says {x} sixes and we can all go home.','barnabas',3,2,null,
[win(),spare(3),perfects(14)],{sixesTarget:10}),
fx('sunday-3','survive',"Vicar's Orders",'{T}, one wicket. The lawn bowls section is judging.','bowls',2,1,47,
[win(),perfects(10),spare(2)]),
fx('sunday-4','rival','Mr Doyle from Number 9','Bowls fourth stump until you cry or retire. Also owns your ball.','number9',2,2,48,
[win(),bRuns(40),perfects(11)]),
fx('sunday-5','chase','Bring a Plate',"{T}. Northtown brought a quiche. It's shop-bought.",'NTN',2,2,48,
[win(),sixes(7),spare(2)]),
fx('sunday-6','thriller','The Sprinkler Finish','{T} off the last. The sprinklers come on at six.','bbq',1,1,22,
[win(),bRuns(21),noDots()]),
fx('sunday-final','final','Sunday Social Final','A laminated shield on the line. The lamination is the prize.','NTN',3,3,74,
[win(),sixes(11),spare(2)])
]
},
{
id:'district',name:'District Shield',short:'District',tier:3,venue:'docks',overs:3,speedScale:1.0,
difficultyId:'normal',unlockStarPct:0.6,
blurb:'Night cricket at Docks Park. Floodlights, forklifts and a lot of hi-vis.',
rewards:{bag:'legend',trophy:'The District Shield',coins:300},
rival:{
name:'Constable Brisket',short:'BRISKET',team:'SCX',type:'fast',tag:'FAST, bouncer-happy',
look:{skin:'#E0AC80',hair:'buzz',hairColor:'#5A3A22',brows:'angry',build:'stocky',height:1.04,
headShape:'square',eyes:{size:1.0,lid:0.5,pupil:0.24,bloodshot:0.45,bags:0.6},
facialHair:'mustache',glasses:'none',mouth:'frown',fieldHeadwear:'cap'},
deliveryBias:{length:{bouncer:0.7}},
item:'helmet_regulation_check',
taunts:[
'Seventy percent bouncers. I call it community policing.',
"I'm going to need you to duck, {own.sir|madam}.",
'Do you know how fast you were batting? Slowly.',
'Anything you hit can be used against you.',
'Step away from the crease.',
"That's a caution. Next one's a bouncer. So was that.",
'Move along. Nothing to see. Especially that ball.'
]
},
clubs:[
{id:'DOC',team:'DOC',name:'Docks Dockers',short:'Docks'},
{id:'SCX',team:'SCX',name:'Suburbia Constabulary XI',short:'Constabulary'},
{id:'containers',name:'Container Yard XI',short:'Container Yard',kit:{shirt:'#2E6FD8',trousers:'#33373C',accent:'#F2C230',helmet:'#1C3F94',cap:'#2E6FD8'}},
{id:'nightshift',name:'Night Shift Social',short:'Night Shift',kit:{shirt:'#2A2D35',trousers:'#15171C',accent:'#C8F03C',helmet:'#15171C',cap:'#2A2D35'}},
{id:'forklift',name:'Forklift Certified CC',short:'Forklift',kit:{shirt:'#F2C230',trousers:'#33373C',accent:'#0E1210',helmet:'#33373C',cap:'#F2C230'}}
],
fixtures:[
fx('district-1','chase','Clocking On','{T} off three overs. Hi-vis optional. Recommended.','containers',3,3,74,
[win(),zone(2),sixes(11)]),
fx('district-2','survive','Health and Safety','{T}, one wicket. Forklift Certified have filled in a form.','forklift',3,1,74,
[win(),perfects(16),spare(2)]),
fx('district-3','sixes','Over the Containers','{X} sixes. The containers have seen worse.','DOC',3,4,null,
[win(),score(74),spare(3)],{sixesTarget:11}),
fx('district-4','rival','Constable Brisket','Seventy percent bouncers. Back foot to duck, leg side to hook.','SCX',3,3,56,
[win(),bRuns(52),perfects(15)]),
fx('district-5','chase','Overtime','{T}. Night Shift are awake, technically.','nightshift',3,3,76,
[win(),sixes(11),spare(2)]),
fx('district-6','thriller','The Last Bus','{T} off the last over. The last bus goes at eleven.','DOC',1,1,23,
[win(),bRuns(22),noDots()]),
fx('district-7','chase','Floodlight Failure','{T} to win before the generator runs out of diesel.','containers',3,3,77,
[win(),groundRuns(8),spare(2)]),
fx('district-final','final','The District Shield',"The District Shield. A real one, in silver.",'SCX',4,3,104,
[win(),sixes(15),spare(2)])
]
},
{
id:'national',name:'National T20 Cup',short:'National',tier:4,venue:'grand',overs:5,speedScale:1.05,
difficultyId:'normal',unlockStarPct:0.6,
blurb:'The Grand at dusk. Big screen, big crowd, the same small facial expressions.',
rewards:{bag:'legend',trophy:'National T20 Cup (Plastic)',coins:400},
rival:{
name:'Yvonne Crumb',short:'CRUMB',team:'schoolrun',type:'medium',tag:'MEDIUM, yorkers and slower balls',
look:{skin:'#C68A5E',hair:'ponytail',hairColor:'#1A1A1A',brows:'thick',build:'average',height:1.0,
headShape:'long',eyes:{size:1.05,lid:0.44,pupil:0.23,bloodshot:0,bags:0.35},
facialHair:'none',glasses:'shades',mouth:'flat',fieldHeadwear:'cap'},
deliveryBias:{length:{yorker:0.35},slower:0.35},
item:'cel_slow_salute',
taunts:[
'Stop. Look. Listen. Then miss it.',
"I've stopped buses. You're not a bus.",
'Wait for the green man, love.',
'Thirty years at the crossing. Nobody gets past.',
'Slower ball coming. Or is it.',
'Walk, do not run. Especially not two.',
"Hold the line. That's my job, not yours."
]
},
clubs:[
{id:'UPT',team:'UPT',name:'Uptown Yuppies',short:'Uptown'},
{id:'schoolrun',name:'School Run Collective',short:'School Run',kit:{shirt:'#F2C230',trousers:'#1E2B4F',accent:'#B81E2A',helmet:'#1E2B4F',cap:'#F2C230'}},
{id:'ringroad',name:'Ring Road Rovers',short:'Ring Road',kit:{shirt:'#6E6E6E',trousers:'#2A2D35',accent:'#F26B1D',helmet:'#2A2D35',cap:'#6E6E6E'}},
{id:'retail',name:'Retail Park Rangers',short:'Retail Park',kit:{shirt:'#3A8FD8',trousers:'#F3F0E8',accent:'#E8B83A',helmet:'#1C3F94',cap:'#3A8FD8'}},
{id:'commuters',name:'Metro Commuters',short:'Commuters',kit:{shirt:'#14264A',trousers:'#2A2D35',accent:'#C9CED6',helmet:'#0B1733',cap:'#14264A'}}
],
fixtures:[
fx('national-1','chase','The Big Stage',"{T} off five. There are cameras. Don't wave.",'commuters',5,3,130,
[win(),sixes(20),perfects(27)]),
fx('national-2','sixes','Scoreboard Pressure','{X} sixes and {t} runs. The big screen needs content.','retail',5,3,92,
[win(),perfects(25),spare(3)],{sixesTarget:18}),
fx('national-3','survive','One Life, Live Television','{T}, one wicket, one nation mildly watching.','ringroad',4,1,104,
[win(),perfects(22),spare(3)]),
fx('national-4','rival','Yvonne Crumb','The crossing lady. Stops traffic. Stops batters. Watch the slower one.','schoolrun',5,3,96,
[win(),bRuns(84),perfects(28)]),
fx('national-5','chase','Dusk Patrol','{T}. Uptown brought an espresso machine.','UPT',5,3,135,
[win(),sixes(20),spare(2)]),
fx('national-6','thriller','The Final Over','{T} off the last. The last train home will not wait.','commuters',1,1,25,
[win(),bRuns(24),noDots()]),
fx('national-7','chase','Semi-Professional',"{T}. A man in the crowd has a sign. It says 'fine'.",'retail',5,3,131,
[win(),groundFours(1),spare(3)]),
fx('national-final','final','National T20 Cup Final','The Cup. Plastic, but a nice plastic.','UPT',6,4,160,
[win(),sixes(22),spare(2)])
]
},
{
id:'world',name:'World Cap League',short:'World Cap',tier:5,venue:'grand',overs:5,speedScale:1.1,
difficultyId:'normal',unlockStarPct:0.6,
blurb:'The best in the world. Or at least the best who replied to the email.',
rewards:{item:'bat_golden_bent',trophy:'The Slightly Bent Golden Trophy',coins:600},
rival:{
name:'The Landlord',short:'LANDLORD',team:'landlords',type:'fast',tag:'FAST, yorkers and bouncers',
look:{skin:'#F3D7C2',hair:'bald',hairColor:'#3B2A1E',brows:'angry',build:'stocky',height:1.06,
headShape:'square',eyes:{size:0.94,lid:0.58,pupil:0.22,bloodshot:0.3,bags:0.8},
facialHair:'beard',glasses:'square',mouth:'smirk'},
deliveryBias:{length:{yorker:0.25,bouncer:0.25},speedMul:1.02},
item:'gl_gold_rims',
taunts:[
"Rent's due. So is this yorker.",
"I'm keeping your deposit for that shot.",
'Six weeks\' notice. Six balls, actually.',
"No sixes on the property. It's in the lease.",
'I own the crease. You are renting it.',
'The boiler is broken. So is your technique.',
"I'll send someone round about that edge."
]
},
clubs:[
{id:'landlords',name:"The Landlords' Association",short:'Landlords',kit:{shirt:'#0E1210',trousers:'#2A2D35',accent:'#E6C04A',helmet:'#0E1210',cap:'#E6C04A'}},
{id:'portside',name:'Portside Mega-Wanderers',short:'Portside',kit:{shirt:'#1D6E6E',trousers:'#E4D6BC',accent:'#F26B1D',helmet:'#0F3D3D',cap:'#1D6E6E'}},
{id:'suburbia',name:'Greater Suburbia United',short:'Suburbia Utd',kit:{shirt:'#8E2331',trousers:'#F3F0E8',accent:'#14264A',helmet:'#5E1622',cap:'#8E2331'}},
{id:'galaxy',name:'Cul-de-sac Galaxy',short:'Galaxy',kit:{shirt:'#6B3FA0',trousers:'#15171C',accent:'#C8F03C',helmet:'#3B1F63',cap:'#6B3FA0'}},
{id:'beige',name:'Beige Building Society XI',short:'Beige BS',kit:{shirt:'#BFAE8E',trousers:'#8C7F66',accent:'#F4ECD8',helmet:'#6E6452',cap:'#BFAE8E'}}
],
fixtures:[
fx('world-1','chase','Opening Ceremony','{T}. There was a marching band. It was one man.','suburbia',5,3,132,
[win(),sixes(18),perfects(28)]),
fx('world-2','sixes','Global Cap Summit','{X} sixes and {t} runs, under the cranes.','portside',5,3,104,
[win(),spare(5),perfects(25)],{sixesTarget:19,venue:'docks'}),
fx('world-3','survive','Deposit Withheld','{T}, one wicket. The Beige Building Society is not smiling.','beige',4,1,104,
[win(),perfects(22),spare(3)]),
fx('world-4','thriller','Stoppage Time','{T} off the last. Nobody knows why cricket has stoppage time.','galaxy',1,1,25,
[win(),bRuns(24),noDots()],{venue:'docks'}),
fx('world-5','rival','The Landlord','Yorkers and bouncers, alternately, like rent reminders.','landlords',5,3,88,
[win(),bRuns(76),noDots()]),
fx('world-6','chase','Container Ship','{T}. The ship leaves at nine. So might the ball.','portside',5,3,132,
[win(),sixes(19),spare(2)],{venue:'docks'}),
fx('world-7','chase','Rent Is Due','{T}. The Landlords have brought a clipboard.','landlords',5,3,132,
[win(),perfects(28),spare(3)]),
fx('world-8','thriller','Neighbourhood Watch','{T} off the last. The whole street is at the window.','suburbia',1,2,27,
[win(),bRuns(26),noDots()],{venue:'docks'}),
fx('world-final','final','World Cap League Final','The whole world is watching. Mostly Westville.','galaxy',6,4,160,
[win(),sixes(22),spare(2)])
]
}
];


function ach(id,name,desc,stat,goal,coins,xp,icon){
return{id:id,name:name,desc:desc,stat:stat,goal:goal,coins:coins,xp:xp,icon:icon};
}
var BAT_COUNT=ITEMS.filter(function(it){return it.type==='bat';}).length;
var ACHIEVEMENTS=[
ach('first_six','First Six','Hit your first six.','sixes',1,25,15,'six'),
ach('sixes_10','Over the Fence','Hit 10 sixes.','sixes',10,50,30,'six'),
ach('sixes_100','Window Insurance','Hit 100 sixes.','sixes',100,250,2500,'six'),
ach('sixes_1000','Council Complaint','Hit 1,000 sixes.','sixes',1000,1000,6000,'six'),
ach('fours_100','Along the Carpet','Hit 100 fours.','fours',100,200,2000,'four'),
ach('hat_trick_sixes','Hat-trick of Sixes','Hit three sixes in a row.','hatTrickSixes',1,100,30,'flame'),
ach('six_sixes','Six Sixes','Hit six sixes in one over.','sixSixes',1,800,4000,'crown'),
ach('fifty','Half-Century','Score 50 in an innings.','bestScore',50,150,1500,'bat'),
ach('hundred','Century (Unbothered)','Score 100 in an innings.','bestScore',100,400,4000,'bat'),
ach('perfect_over','Perfect Over','Six perfect timings in one over.','perfectOvers',1,150,30,'clock'),
ach('perfects_100','Sweet Spot','Get 100 perfect timings.','perfects',100,100,30,'clock'),
ach('perfects_1000','CAP Connoisseur','Get 1,000 perfect timings.','perfects',1000,500,5000,'clock'),
ach('on_fire_1','Heating Up','Go ON FIRE for the first time.','onFireCount',1,25,15,'flame'),
ach('on_fire_10','Kitchen Fire','Go ON FIRE 10 times.','onFireCount',10,100,800,'flame'),
ach('on_fire_50','Controlled Burn','Go ON FIRE 50 times.','onFireCount',50,400,4000,'flame'),
ach('six_off_bouncer','Hooked','Hit a six off a bouncer.','sixOffBouncer',1,50,30,'hook'),
ach('eye_contact','Under the Bat','Get bowled by a yorker.','bowledByYorker',1,25,15,'eyes'),
ach('tea_break','Tea Break','Score 0 off 6 balls in the nets. Time for a cup of tea.','teaBreak',1,25,15,'cup'),
ach('win_backyard','Participation Plate','Win the Backyard Bash.','won_backyard',1,100,30,'trophy'),
ach('win_sunday','Laminated','Win the Sunday Social League.','won_sunday',1,200,1500,'trophy'),
ach('win_district','Shield Bearer','Win the District Shield.','won_district',1,300,4000,'trophy'),
ach('win_national','Nice Plastic','Win the National T20 Cup.','won_national',1,400,5000,'trophy'),
ach('win_world','Slightly Bent','Win the World Cap League.','won_world',1,600,6000,'trophy'),
ach('three_star_league','Gold Star Neighbour','3-star every fixture in a league.','leaguesThreeStar',1,300,2000,'star'),
ach('three_star_all','Unreasonably Thorough','3-star every fixture in every league.','leaguesThreeStar',5,1500,10000,'star'),
ach('stars_50','Fifty Stars','Earn 50 career stars.','starsEarned',50,300,3000,'star'),
ach('rivals_5','Neighbourhood Dispute','Beat all five rivals.','rivalsBeaten',5,400,5000,'fist'),
ach('bags_10','Rummager','Open 10 Kit Bags.','bagsOpened',10,100,15,'bag'),
ach('bags_50','Professional Rummager','Open 50 Kit Bags.','bagsOpened',50,300,2000,'bag'),
ach('collect_bats','Shed Full of Bats','Collect every bat.','batsOwned',BAT_COUNT,800,3000,'bat'),
ach('collect_35','Hoarder','Own 35 items.','itemsOwned',35,400,2500,'bag'),
ach('level_10','Level 10','Reach level 10.','level',10,150,0,'up'),
ach('level_30','Level 30','Reach level 30.','level',30,400,0,'up'),
ach('level_60','Level 60','Reach the level cap. Go outside.','level',60,1500,0,'up'),
ach('matches_10','Regular','Play 10 matches.','matches',10,50,15,'calendar'),
ach('matches_100','Furniture','Play 100 matches.','matches',100,400,4000,'calendar'),
ach('wins_25','Winning Habit','Win 25 matches.','wins',25,200,1500,'trophy'),
ach('runs_1000','Four Figures','Score 1,000 runs.','runs',1000,150,1000,'bat'),
ach('super_over','Super Unbothered','Win a Super Over.','superOverWins',1,100,300,'bolt'),
ach('grounded','Grounded','Win a career fixture without lofting.','groundedWins',1,100,60,'grass'),
ach('showroom','Showroom Condition','Polish a bat to a Showroom Gleam.','showroomBats',1,150,300,'bat'),
ach('trial_streak_7','Daily Grind','Complete the Daily Trial 7 days in a row.','trialStreakBest',7,400,3000,'flame'),
ach('login_week','Creature of Habit','Claim all 7 days of the login calendar.','loginWeeks',1,150,500,'calendar')
];



function ch(id,tier,text,stat,n,coins,xp,extra){
return mix({id:id,tier:tier,text:text,stat:stat,n:n,coins:coins,xp:xp},extra);
}
var CHALLENGE_TEMPLATES=[

ch('e_sixes','easy','Hit {n} sixes','sixes',[5,7],60,30),
ch('e_fours','easy','Hit {n} fours','fours',[4,6],60,30),
ch('e_runs','easy','Score {n} runs','runs',[60,85],60,30,{step:5}),
ch('e_perfects','easy','Get {n} perfect timings','perfects',[12,16],60,30),
ch('e_matches','easy','Play {n} matches','matches',[2,3],60,30),
ch('e_innings','easy','Score {n} in one innings','innings_runs',[20,26],60,30),
ch('e_boundaries','easy','Hit {n} boundaries','boundaries',[6,8],60,30),
ch('e_win','easy','Win {n} match','wins',[1,1],60,30),
ch('e_ground_runs','easy','Score {n} runs in 1s, 2s and 3s','ground_runs',[25,40],60,30,{step:5,ground:true}),

ch('m_sixes','medium','Hit {n} sixes','sixes',[12,15],120,80),
ch('m_innings','medium','Score {n} in one innings','innings_runs',[40,55],120,80,{step:5}),
ch('m_perfect_row','medium','{n} perfect timings in a row','perfect_streak',[6,8],120,80),
ch('m_wins','medium','Win {n} matches','wins',[3,3],120,80),
ch('m_six_bouncer','medium','Hit a six off a bouncer','six_bouncer',[1,1],120,80),
ch('m_superover','medium','Win a Super Over','superover_wins',[1,1],120,80),
ch('m_on_fire','medium','Go ON FIRE {n} times','on_fire',[2,3],120,80),
ch('m_stars','medium','Earn {n} new career stars','stars',[2,3],120,80),

ch('h_hat_trick','medium','Hit three sixes in a row','hat_trick_sixes',[1,1],120,80),
ch('m_ground_fours','medium','Thread {n} fours along the ground','ground_fours',[6,8],120,80,{ground:true}),
ch('m_rotate_row','medium','Rotate the strike {n} balls in a row','rotate_streak',[4,5],120,80,{ground:true}),
ch('m_zone','medium','Get IN THE ZONE {n} times','zones',[4,6],120,80,{ground:true}),

ch('h_innings','hard','Score {n} in one innings','innings_runs',[65,80],220,150,{step:5}),
ch('h_perfect_row','hard','{n} perfect timings in a row','perfect_streak',[10,12],220,150),
ch('h_sixes','hard','Hit {n} sixes','sixes',[22,26],220,150),
ch('h_boundaries','hard','Hit {n} boundaries','boundaries',[20,24],220,150),
ch('h_three_stars','hard','Win a career fixture with 3 stars','three_star_wins',[1,1],220,150),
ch('h_on_fire','hard','Go ON FIRE {n} times','on_fire',[4,5],220,150),
ch('h_trial','hard','Complete the Daily Trial','trial_complete',[1,1],220,150),
ch('h_grounded','hard','Win a match without lofting','grounded_wins',[1,1],220,150),
ch('h_ground_runs','hard','Score {n} runs in 1s, 2s and 3s','ground_runs',[80,110],220,150,{step:10,ground:true}),

ch('w_sixes','weekly','Hit {n} sixes this week','sixes',[60,75],300,700,{step:5,bag:'pro'}),
ch('w_career_wins','weekly','Win {n} career fixtures this week','career_wins',[8,10],300,700,{bag:'pro'}),
ch('w_stars','weekly','Earn {n} new career stars this week','stars',[10,12],300,700,{bag:'pro'}),
ch('w_runs','weekly','Score {n} runs this week','runs',[550,700],300,700,{step:50,bag:'pro'}),
ch('w_on_fire','weekly','Go ON FIRE {n} times this week','on_fire',[10,12],300,700,{bag:'pro'}),
ch('w_trials','weekly','Complete the Daily Trial on {n} days','trial_complete',[3,4],300,700,{bag:'pro'}),
ch('w_ground_runs','weekly','Score {n} runs in 1s, 2s and 3s this week','ground_runs',[350,450],300,700,{step:50,bag:'pro',ground:true})
];


var TRACK_ITEMS={
3:'hw_club_cap',7:'trail_postbox',12:'cel_shrug',17:'helmet_racing_stripe',22:'bat_beige_standard',
27:'gl_watch_shades',32:'dye_blue',37:'hw_golden_cap',42:'cel_point_sky',47:'helmet_hot_rod',
52:'bat_heavyweight',57:'hair_mohawk',59:'trail_lightning'
};

var TRACK_BAGS={5:'basic',10:'pro',15:'basic',20:'basic',25:'pro',30:'basic',35:'pro',40:'legend',
45:'pro',50:'legend',55:'pro',60:'legend'};
var TRACK=[];
for(var lv=2;lv<=60;lv++){
var reward;
if(TRACK_BAGS[lv])reward={bag:TRACK_BAGS[lv]};
else if(TRACK_ITEMS[lv])reward={item:TRACK_ITEMS[lv]};
else reward={coins:30+Math.round(lv*3/10)*10};
TRACK.push({level:lv,reward:reward});
}


var LOGIN_CALENDAR=[
{day:1,coins:50},{day:2,coins:75},{day:3,bag:'basic'},{day:4,coins:125},
{day:5,coins:150},{day:6,coins:200},{day:7,bag:'pro'}
];


var TRIALS=[
{id:'chase2',kind:'chase',overs:2,wickets:[2,3],rate:[2.0,2.5],text:'{target} off {balls}'},
{id:'chase3',kind:'chase',overs:3,wickets:[3,3],rate:[2.2,2.6],text:'{target} off {balls}'},
{id:'sixes2',kind:'sixes',overs:2,wickets:[2,2],sixes:[3,4],text:'{sixes} sixes in {balls} balls'},
{id:'survive2',kind:'survive',overs:2,wickets:[1,1],rate:[1.3,1.6],text:'{target} off {balls}, one life'},
{id:'thriller1',kind:'thriller',overs:1,wickets:[1,2],target:[14,17],text:'{target} off the last over'}
];
var TRIAL_REWARD={coins:150,xp:40,streakCoins:25,streakCap:7};


var NEAR_MISS={
runs:[
'{n} short. The neighbours noticed.',
'{n} short. Someone\'s mum saw that.',
'{n} short. The dog looked away.',
'{n} short. Nobody will mention it. Everyone will think it.',
'{n} short. Someone has made you a cup of tea. Out of pity.'
],
sixes:[
'{n} short. The fence remains undefeated.',
'{n} short. The shed is safe. For now.',
'{n} short. A gnome somewhere exhales.'
]
};


var ITEM_BY_ID={},LEAGUE_BY_ID={},FIXTURE_BY_ID={};
ITEMS.forEach(function(it){ITEM_BY_ID[it.id]=it;});
LEAGUES.forEach(function(L,li){
LEAGUE_BY_ID[L.id]=L;
L.fixtures.forEach(function(f,fi){FIXTURE_BY_ID[f.id]={league:L,leagueIdx:li,fixture:f,idx:fi};});
});
function itemById(id){return ITEM_BY_ID[id]||null;}
function leagueById(id){return LEAGUE_BY_ID[id]||null;}
function fixtureById(id){return FIXTURE_BY_ID[id]||null;}

var OBJECTIVE_TYPES=['win','balls_spare','sixes','max_wickets','perfects','no_dots_last_over','boundary_runs','no_loft','score',
'ground_runs','rotate_streak','ground_fours','in_the_zone'];
var FIXTURE_KINDS=['chase','survive','sixes','thriller','rival','final'];
var ITEM_TYPES=['bat','helmet','headwear','glasses','hair','hairColor','facialHair','trail','celebration'];


function validate(){
var errs=[],ids={};
ITEMS.forEach(function(it){
if(ids[it.id])errs.push('duplicate item '+it.id);
ids[it.id]=true;
if(ITEM_TYPES.indexOf(it.type)<0)errs.push(it.id+': type '+it.type);
if(!RARITY[it.rarity])errs.push(it.id+': rarity '+it.rarity);
if(!it.name|| !it.desc)errs.push(it.id+': name/desc');
if(it.type==='bat'&& !(it.bat&&it.bat.blade&&it.bat.grip&&it.bat.sticker&&it.bat.bonus))errs.push(it.id+': bat data');
if(it.type==='trail'&& !(it.trail&&it.trail.color&&it.trail.style))errs.push(it.id+': trail data');
if(it.type==='celebration'&& !it.celebration)errs.push(it.id+': clip');
if(['helmet','headwear','glasses','hair','hairColor','facialHair'].indexOf(it.type)>=0&& !it.look)errs.push(it.id+': look');
});
RARITIES.forEach(function(r){
if(r==='legendary')return;
var n=ITEMS.filter(function(it){return it.rarity===r&& !it.exclusive;}).length;
if(n<4)errs.push('bag pool too small for '+r);
});
ITEMS.forEach(function(it){
if(it.exclusive)return;
if(!(typeof it.league==='number'&&it.league>=0&&it.league<LEAGUES.length))errs.push(it.id+': no stock league');
});

RARITIES.forEach(function(r){
if(!ITEMS.some(function(it){return!it.exclusive&&it.rarity===r&&it.league===0;}))errs.push('league 0 stock has no '+r);
});
var fids={};
LEAGUES.forEach(function(L,li){
if(!L.rival|| !L.rival.name|| !L.rival.look|| !L.rival.deliveryBias|| !(L.rival.taunts&&L.rival.taunts.length>=6))errs.push(L.id+': rival');
if(L.rival&&L.rival.item&& !ITEM_BY_ID[L.rival.item])errs.push(L.id+': rival item '+L.rival.item);
if(!L.clubs||L.clubs.length!==5)errs.push(L.id+': needs 5 clubs');
var clubIds={};
(L.clubs||[]).forEach(function(c){clubIds[c.id]=true;if(!c.name|| !c.short)errs.push(L.id+'/'+c.id+': club name');if(!c.team&& !c.kit)errs.push(L.id+'/'+c.id+': kit');});
if(L.rival&& !clubIds[L.rival.team])errs.push(L.id+': rival team not a club');
var last=L.fixtures[L.fixtures.length-1];
if(!last||last.kind!=='final')errs.push(L.id+': last fixture must be the final');
var kinds={};
L.fixtures.forEach(function(f){
if(fids[f.id])errs.push('duplicate fixture '+f.id);
fids[f.id]=true;
kinds[f.kind]=true;
if(FIXTURE_KINDS.indexOf(f.kind)<0)errs.push(f.id+': kind');
if(!clubIds[f.opponent])errs.push(f.id+': opponent '+f.opponent);
if(!(f.overs>=1)|| !(f.wickets>=1))errs.push(f.id+': overs/wickets');
if(f.kind==='sixes'? !(f.sixesTarget>0): !(f.target>0))errs.push(f.id+': target');
if(!f.title|| !f.blurb)errs.push(f.id+': copy');
if(!f.stars||f.stars.length!==3||f.stars[0].type!=='win')errs.push(f.id+': stars');
(f.stars||[]).forEach(function(o){
if(OBJECTIVE_TYPES.indexOf(o.type)<0)errs.push(f.id+': objective '+o.type);
if(!o.label)errs.push(f.id+': objective label');
});
});
['chase','rival','final'].forEach(function(k){if(!kinds[k])errs.push(L.id+': missing '+k);});
if(Object.keys(kinds).length<5)errs.push(L.id+': fixture kinds not mixed');
if(L.tier!==li+1)errs.push(L.id+': tier');
});
ACHIEVEMENTS.forEach(function(a){if(!a.id|| !a.stat|| !(a.goal>0))errs.push('achievement '+a.id);});
CHALLENGE_TEMPLATES.forEach(function(c){
if(['easy','medium','hard','weekly'].indexOf(c.tier)<0|| !c.stat|| !c.n||c.n[0]>c.n[1])errs.push('challenge '+c.id);
});
TRACK.forEach(function(t){if(t.reward.item&& !ITEM_BY_ID[t.reward.item])errs.push('track item '+t.reward.item);});
if(TRACK.length!==59||TRACK[0].level!==2||TRACK[TRACK.length-1].level!==60)errs.push('track levels 2..60');
Object.keys(STARTER).forEach(function(k){if(!ITEM_BY_ID[STARTER[k]])errs.push('starter '+k);});
return errs;
}

TC.CareerData={
LEAGUES:LEAGUES,
ITEMS:ITEMS,
ACHIEVEMENTS:ACHIEVEMENTS,
CHALLENGE_TEMPLATES:CHALLENGE_TEMPLATES,
TRACK:TRACK,
LOGIN_CALENDAR:LOGIN_CALENDAR,
BAGS:BAGS,
NAMES:NAMES,

RARITIES:RARITIES,
RARITY:RARITY,
ECONOMY:ECONOMY,
PITY_BAGS:PITY_BAGS,
ITEM_LEAGUE:ITEM_LEAGUE,
NEW_STOCK_WEIGHT:NEW_STOCK_WEIGHT,
POLISH:POLISH,
SHOWCASE:SHOWCASE,
ASSIST:ASSIST,
ATTRS:ATTRS,
FOCUS:FOCUS,
CREATOR:CREATOR,
CLUB:CLUB,
STARTER:STARTER,
SLOTS:SLOTS,
TRIALS:TRIALS,
TRIAL_REWARD:TRIAL_REWARD,
NEAR_MISS:NEAR_MISS,
OBJECTIVE_TYPES:OBJECTIVE_TYPES,
itemById:itemById,
leagueById:leagueById,
fixtureById:fixtureById,
validate:validate
};
})(typeof window!=='undefined'?window:globalThis);
