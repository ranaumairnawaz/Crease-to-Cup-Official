
























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.shotbook.v1';



var SHOTS=[
{id:'block',group:'basics',name:'THE BLOCK',clip:'defend',dir:0,air:false,
how:{normal:'Tap the BLOCK button as it arrives.',swipe:'Tap the screen as it arrives.',advanced:'Turn the DEFEND button on, then tap the PLAY button.'},
when:'A good ball on the stumps that you can\'t score off.',risk:'Very low. It rarely gets you out, and it rarely gets you runs.',
nets:{bowler:'mixed',line:'middle',length:'good',shot:'block'},names:['Forward Defence','Block','Back-foot Defence']},
{id:'leave',group:'basics',name:'THE LEAVE',clip:'leave',dir:null,air:false,
how:{normal:'Touch nothing.',swipe:'Don\'t touch the screen.',advanced:'Don\'t tap the PLAY button.'},
when:'A ball outside off stump that would miss the stumps.',risk:'Leave one that would hit the stumps and you are bowled or lbw.',
nets:{bowler:'fast',line:'wide_off',length:'good'},names:['Leave']},
{id:'straight_drive',group:'basics',name:'THE STRAIGHT DRIVE',clip:'drive_straight',dir:0,air:false,
how:{normal:'Tap the LEG or OFF button at a full ball on the stumps. Dead on time sends it straight back.',swipe:'Swipe straight up.',advanced:'Push the stick straight up, then tap the PLAY button. The stick left in the middle plays it straight too.'},
when:'A full ball on the stumps.',risk:'Low. A touch late and it goes square, or finds the edge.',
nets:{bowler:'medium',line:'middle',length:'full'},names:['Straight Drive','Back-foot Drive']},
{id:'cover_drive',group:'basics',name:'THE COVER DRIVE',clip:'drive_off',dir:40,air:false,
how:{normal:'Tap the OFF button at a full ball outside off stump.',swipe:'Swipe up and to the right.',advanced:'Push the stick to cover, then tap the PLAY button.'},
when:'A full ball outside off stump.',risk:'Low. At a short ball, or one on the pads, it finds the edge.',
nets:{bowler:'medium',line:'off',length:'full',shot:'off'},names:['Cover Drive','Off Drive','Square Drive']},
{id:'flick',group:'basics',name:'THE FLICK',clip:'drive_leg',dir: -40,air:false,
how:{normal:'Tap the LEG button at a full ball on your pads.',swipe:'Swipe up and to the left.',advanced:'Push the stick to midwicket, then tap the PLAY button.'},
when:'A full ball on your pads.',risk:'At a ball outside off you play across the line: bowled or lbw.',
nets:{bowler:'medium',line:'leg',length:'full',shot:'leg'},names:['Flick','Clip','On Drive']},
{id:'cut',group:'basics',name:'THE CUT',clip:'cut',dir:86,air:false,
how:{normal:'Tap the OFF button at a short ball outside off stump.',swipe:'Swipe right.',advanced:'Push the stick to point, then tap the PLAY button.'},
when:'A short ball wide of off stump.',risk:'Too close to your body and it takes the edge.',
nets:{bowler:'fast',line:'wide_off',length:'short',shot:'off'},names:['Cut','Late Cut']},
{id:'pull',group:'basics',name:'THE PULL',clip:'pull',dir: -84,air:false,
how:{normal:'Tap the LEG button at a short ball.',swipe:'Swipe left.',advanced:'Push the stick to square leg, then tap the PLAY button.'},
when:'A short ball at your hip or your body.',risk:'Mistime it and it goes up in the air.',
nets:{bowler:'fast',line:'middle',length:'short',shot:'leg'},names:['Pull']},
{id:'punch',group:'basics',name:'THE BACK-FOOT PUNCH',clip:'punch',dir:24,air:false,
how:{normal:'Tap the OFF button at a short ball on the stumps.',swipe:'Swipe up and to the right at a short ball.',advanced:'Push the stick to cover, then tap the PLAY button at a short ball.'},
when:'A short ball on the stumps or just outside off.',risk:'Low. It stays on the ground, through the covers.',
nets:{bowler:'medium',line:'middle',length:'short',shot:'off'},names:['Back-foot Punch','Lofted Punch','Flat Bat']},
{id:'dig_out',group:'basics',name:'DIGGING OUT A YORKER',clip:'drive_straight',dir:0,air:false,
how:{normal:'Tap the BLOCK button at a yorker. The LEG or OFF button squeezes it away.',swipe:'Tap the screen at a yorker to block it. A swipe straight up digs it out.',advanced:'Turn the DEFEND button on, then tap the PLAY button. Pushing the stick straight up and tapping PLAY works too.'},
when:'A yorker, right at your toes.',risk:'A touch late and it hits the stumps or your pad.',
nets:{bowler:'fast',line:'middle',length:'yorker',shot:'block'},names:['Dig Out','Squeeze']},
{id:'lofted_drive',group:'air',name:'THE LOFTED DRIVE',clip:'loft_straight',dir:0,air:true,
how:{normal:'Turn the LOFT button on, then tap the LEG or OFF button at a full ball.',swipe:'Turn the LOFT button on, then swipe straight up.',advanced:'Turn the LOFT button on, push the stick straight up, then tap the PLAY button.'},
when:'A full ball in your hitting area. Sixes live up there.',risk:'Mistime it and it carries to a fielder in the deep.',
nets:{bowler:'medium',line:'middle',length:'full'},names:['Lofted Drive','Lofted On Drive','Lofted Off Drive']},
{id:'lofted_cover',group:'air',name:'OVER COVER',clip:'loft_off',dir:44,air:true,
how:{normal:'Turn the LOFT button on, then tap the OFF button at a full ball outside off.',swipe:'Turn the LOFT button on, then swipe up and to the right.',advanced:'Turn the LOFT button on, push the stick to cover, then tap the PLAY button.'},
when:'A full ball outside off stump.',risk:'Mistimed, it goes up to cover or deep point.',
nets:{bowler:'medium',line:'off',length:'full',shot:'off'},names:['Lofted Cover Drive','Lofted Square Drive']},
{id:'slog',group:'air',name:'THE SLOG',clip:'loft_leg',dir: -55,air:true,
how:{normal:'Turn the LOFT button on, then tap the LEG button.',swipe:'Turn the LOFT button on, then swipe left, or up and to the left.',advanced:'Turn the LOFT button on, push the stick to midwicket or square leg, then tap the PLAY button.'},
when:'A good-length ball, hit over midwicket. A spinner\'s full one suits it too.',risk:'It goes across the line: miss a straight one and you are bowled.',
nets:{bowler:'medium',line:'middle',length:'good',shot:'leg'},names:['Slog','Lofted Flick','Slog Sweep']},
{id:'hook',group:'air',name:'THE HOOK',clip:'hook',dir: -122,air:true,
how:{normal:'Tap the LEG button at a bouncer.',swipe:'Swipe down and to the left at a bouncer.',advanced:'Push the stick to fine leg, then tap the PLAY button at a bouncer.'},
when:'A bouncer at your head.',risk:'High. It goes in the air, and a man on the rope can catch it.',
nets:{bowler:'fast',line:'middle',length:'bouncer',shot:'leg'},names:['Hook']},
{id:'upper_cut',group:'air',name:'THE UPPER CUT',clip:'upper_cut',dir:118,air:true,
how:{normal:'Tap the OFF button at a bouncer. Or turn the LOFT button on, then tap the OFF button at a short ball outside off.',swipe:'Turn the LOFT button on, then swipe down and to the right at a short ball. Swipe right when it climbs to your chest.',advanced:'Turn the LOFT button on, push the stick down and to the right (third man), then tap the PLAY button at a short ball. Push the stick to point when it climbs to your chest.'},
when:'A short ball outside off that climbs at you: up over point and the slips.',risk:'Close to your body, it takes the edge to the keeper.',
nets:{bowler:'fast',line:'off',length:'short',shot:'off'},names:['Upper Cut']},
{id:'dab',group:'fine',name:'THE LATE DAB',clip:'dab',dir:130,air:false,
how:{normal:null,swipe:'Swipe down and to the right.',advanced:'Push the stick to third man, then tap the PLAY button.'},
when:'A full or good-length ball outside off: run it down to third man.',risk:'Low. At a straight ball it is an edge to the keeper.',
nets:{bowler:'medium',line:'off',length:'good'},names:['Steer','Late Dab']},
{id:'glance',group:'fine',name:'THE LEG GLANCE',clip:'glance',dir: -140,air:false,
how:{normal:null,swipe:'Swipe down and to the left.',advanced:'Push the stick to fine leg, then tap the PLAY button.'},
when:'A full ball on your pads: help it on its way, fine.',risk:'Low. Miss a straight one and it is lbw.',
nets:{bowler:'medium',line:'leg',length:'full'},names:['Leg Glance']},
{id:'sweep',group:'cheeky',name:'THE SWEEP',clip:'sweep',dir: -105,air:false,cheeky:true,
how:{normal:null,swipe:'Turn the CHEEKY button on, then swipe left.',advanced:'Turn the CHEEKY button on, push the stick to square leg, then tap the PLAY button.'},
when:'A spinner\'s full ball. A seamer\'s full one on the stumps suits it too.',risk:'Missed, it is often lbw. At a short ball or a bouncer it goes wrong.',
nets:{bowler:'spin',line:'middle',length:'full'},names:['Sweep']},
{id:'reverse_sweep',group:'cheeky',name:'THE REVERSE SWEEP',clip:'reverse_sweep',dir:110,air:false,cheeky:true,
how:{normal:null,swipe:'Turn the CHEEKY button on, then swipe right at a spinner.',advanced:'Turn the CHEEKY button on, push the stick to point, then tap the PLAY button at a spinner.'},
when:'A spinner\'s full or good-length ball, best with third man up.',risk:'High. Against a seamer it rarely works.',
nets:{bowler:'spin',line:'off',length:'full'},names:['Reverse Sweep']},
{id:'ramp',group:'cheeky',name:'THE RAMP',clip:'ramp',dir:148,air:true,cheeky:true,
how:{normal:null,swipe:'Turn the CHEEKY button on, then swipe right at a seamer.',advanced:'Turn the CHEEKY button on, push the stick to third man, then tap the PLAY button at a seamer.'},
when:'A seamer\'s ball just short of a length: up over the slips.',risk:'High. Against a spinner it rarely works.',
nets:{bowler:'fast',line:'middle',length:'short'},names:['Ramp']},
{id:'scoop',group:'cheeky',name:'THE SCOOP',clip:'scoop',dir:180,air:true,cheeky:true,
how:{normal:null,swipe:'Turn the CHEEKY button on, then swipe straight down.',advanced:'Turn the CHEEKY button on, pull the stick straight down, then tap the PLAY button.'},
when:'A full ball with pace on it: over the keeper\'s head.',risk:'High. At a short ball or a bouncer it goes very wrong.',
nets:{bowler:'fast',line:'middle',length:'full'},names:['Scoop']},
{id:'charge',group:'cheeky',name:'THE CHARGE',clip:'charge',dir:0,air:true,cheeky:true,
how:{normal:null,swipe:'Turn the CHEEKY button on, then swipe straight up.',advanced:'Turn the CHEEKY button on, push the stick straight up, then tap the PLAY button.'},
when:'A spinner\'s full ball: down the pitch and over the bowler\'s head.',risk:'High. Miss a spinner and you are stumped. Against real pace it rarely works.',
nets:{bowler:'spin',line:'middle',length:'full'},names:['The Charge']}
];


var BALLS=[
{id:'seam_up',group:'pace',name:'SEAM UP',short:'SEAM UP',clip:'bowl',move:{swing:0,seam:0,turn:0,len:5.8},unlock:0,
what:'The seam held upright. It can nip either way off the pitch.',when:'Any time. It is the ball everything else is built on.',
risk:'Low. Too short or too full and it gets hit.',spot:'a good length, on or just outside off stump',
nets:{bowler:'medium',line:'off',length:'good'},ids:[['pace','stock']]},
{id:'outswing',group:'pace',name:'OUT-SWING',short:'OUTSWING',clip:'bowl',move:{swing:1,seam:0,turn:0,len:4.6},unlock:30,
what:'Starts straight and swings away from the batter, late.',when:'A new ball, a cloudy day, a batter new to the crease.',
risk:'Pitched short it has no time to swing. Bowl it full.',spot:'full, just outside off stump',
nets:{bowler:'medium',line:'off',length:'full',swing:'away'},ids:[['pace','outswing']]},
{id:'inswing',group:'pace',name:'IN-SWING',short:'INSWING',clip:'bowl',move:{swing: -1,seam:0,turn:0,len:5.0},unlock:40,
what:'Swings back in, towards the pads and the stumps.',when:'At the stumps, to a batter who leaves a lot outside off.',
risk:'Too full on the pads and it is flicked away for four.',spot:'full, on off stump',
nets:{bowler:'medium',line:'middle',length:'full',swing:'in'},ids:[['pace','inswing']]},
{id:'offcutter',group:'pace',name:'OFF-CUTTER',short:'OFF CUT',clip:'bowl',move:{swing:0,seam: -1,turn:0,len:6.2},unlock:50,
what:'The fingers roll over the ball. It grips and comes back in.',when:'A dry, slow pitch.',
risk:'On a flat pitch it does little. It is slower too.',spot:'a good length, on the stumps',
nets:{bowler:'medium',line:'middle',length:'good',seam:'in'},ids:[['pace','offcutter']]},
{id:'legcutter',group:'pace',name:'LEG-CUTTER',short:'LEG CUT',clip:'bowl',move:{swing:0,seam:1,turn:0,len:6.2},unlock:60,
what:'Cut the other way. It moves away to find the edge.',when:'A dry pitch, to beat the outside edge.',
risk:'Like the off-cutter: on a flat pitch it does little.',spot:'a good length, just outside off stump',
nets:{bowler:'medium',line:'off',length:'good',seam:'away'},ids:[['pace','legcutter']]},
{id:'slower',group:'pace',name:'SLOWER BALL',short:'SLOWER',clip:'bowl',move:{swing:0,seam:0,turn:0,len:5.0,slow:true},unlock:45,
what:'The same arm speed, much less pace. He is through his shot too early.',when:'When he is trying to hit you hard: at the death, or after a quick one.',
risk:'Seen coming, it goes a long way. So does a short one.',spot:'a good length or fuller, on the stumps',
nets:{bowler:'medium',line:'middle',length:'good',variation:'slower'},ids:[['pace','slower']]},
{id:'yorker',group:'pace',name:'YORKER',short:'YORKER',clip:'bowl',move:{swing:0,seam:0,turn:0,len:1.0},unlock:25,
what:'Right at the toes. The hardest ball to hit.',when:'At the death. A new batter finds it hard too.',
risk:'A touch too full is a full toss, a touch short a half-volley. Both get hit.',spot:'right at his toes, on the stumps',
nets:{bowler:'fast',line:'middle',length:'yorker'},ids:[['pace','yorker']]},
{id:'wideyorker',group:'pace',name:'WIDE YORKER',short:'WIDE YK',clip:'bowl',move:{swing:0,seam:0,turn:0,len:1.2,wide:true},unlock:62,
what:'Full and wide of off stump, just out of his reach.',when:'At the death, with a man out on the off side.',
risk:'Too wide and it is a wide.',spot:'full, wide of off stump',
nets:{bowler:'fast',line:'wide_off',length:'yorker'},ids:[['pace','wideyorker']]},
{id:'bouncer',group:'pace',name:'BOUNCER',short:'BOUNCER',clip:'bowl',move:{swing:0,seam:0,turn:0,len:9.4},unlock:0,
what:'Short and fast, up at the body or the head.',when:'To push a batter back. It also tempts the hook.',
risk:'Only a set number an over. Too high and it is called wide.',spot:'short, halfway down, at his body',
nets:{bowler:'fast',line:'middle',length:'bouncer'},ids:[['pace','bouncer']]},
{id:'wobble',group:'pace',name:'WOBBLE SEAM',short:'WOBBLE',clip:'bowl',move:{swing:0,seam:2,turn:0,len:5.6},unlock:20,
what:'The seam wobbles in the air. Off the pitch it nips either way.',when:'A green pitch and a new ball.',
risk:'On a flat pitch with an old ball it does very little.',spot:'a good length, on or just outside off stump',
nets:{bowler:'medium',line:'off',length:'good',variation:'wobble'},ids:[['pace','wobble']]},
{id:'knuckle',group:'pace',name:'KNUCKLEBALL',short:'KNUCKLE',clip:'bowl',move:{swing:0,seam:0,turn:0,len:4.6,slow:true,dip:true},unlock:55,
what:'Held on the knuckles. Slow, no spin, and it dips late.',when:'At the death, to a batter waiting to hit.',
risk:'Bowl too many in an over and he reads it.',spot:'a good length or fuller, on the stumps',
nets:{bowler:'medium',line:'middle',length:'good',variation:'knuckle'},ids:[['pace','knuckle']]},
{id:'off_break',group:'finger',name:'OFF-BREAK',short:'OFF-BREAK',clip:'bowl_spin',move:{swing:0,seam:0,turn: -1,len:4.4},unlock:0,
what:'Spun with the fingers. It turns into a right-hander. (A left-arm finger spinner\'s turns away.)',when:'Any time on a turning pitch. Your stock ball.',
risk:'Too short and it is pulled. Too full and it is driven.',spot:'a good length, on or just outside off stump',
nets:{bowler:'spin',line:'off',length:'good',spin:'in'},ids:[['finger','stock']]},
{id:'flighted',group:'finger',name:'FLIGHTED',short:'FLIGHT',clip:'bowl_spin',move:{swing:0,seam:0,turn: -1,len:3.6,slow:true,loop:true},unlock:15,
what:'Tossed up above his eyes. It dips, grips and turns more. Both kinds of spinner have it.',when:'To a batter who stays in his crease.',
risk:'Slower and fuller: a batter who comes down the pitch hits it a long way.',spot:'fuller than your stock ball',
nets:{bowler:'spin',line:'middle',length:'full'},ids:[['finger','flight'],['wrist','flight']]},
{id:'arm_ball',group:'finger',name:'ARM BALL',short:'ARM BALL',clip:'bowl_spin',move:{swing:0,seam:0,turn:0,len:4.6},unlock:35,
what:'It goes on with the arm and does not turn.',when:'To a batter playing for the turn: it goes straight on.',
risk:'Seen early, it is a straight ball to hit.',spot:'a good length, on the stumps',
nets:{bowler:'spin',line:'middle',length:'good',spin:'none'},ids:[['finger','arm']]},
{id:'quicker',group:'finger',name:'QUICKER ONE',short:'QUICKER',clip:'bowl_spin',move:{swing:0,seam:0,turn: -0.5,len:5.0,quick:true},unlock:25,
what:'Darted in flat and fast at the stumps.',when:'To a batter who comes down the pitch, or who sweeps.',
risk:'Little turn: too short and it is cut or pulled.',spot:'a good length, at the stumps',
nets:{bowler:'spin',line:'middle',length:'good',spin:'in'},ids:[['finger','quicker']]},
{id:'carrom',group:'finger',name:'CARROM BALL',short:'CARROM',clip:'bowl_spin',move:{swing:0,seam:0,turn:1,len:4.4},unlock:60,
what:'Flicked out by a finger. It turns the other way from the off-break.',when:'To a batter waiting for your off-break.',
risk:'Hard to land. Too short and it is punished.',spot:'a good length, on the stumps',
nets:{bowler:'spin',line:'middle',length:'good',spin:'away'},ids:[['finger','carrom']]},
{id:'leg_break',group:'wrist',name:'LEG-BREAK',short:'LEG-BREAK',clip:'bowl_spin',move:{swing:0,seam:0,turn:1,len:4.4},unlock:0,
what:'Spun out of the back of the hand. It turns away from a right-hander.',when:'Your stock ball: turn it past the outside edge.',
risk:'Wrist spin is hard to land. The short ones get hit.',spot:'a good length, on leg or middle stump',
nets:{bowler:'spin',line:'middle',length:'good',spin:'away'},ids:[['wrist','stock']]},
{id:'googly',group:'wrist',name:'GOOGLY',short:'GOOGLY',clip:'bowl_spin',move:{swing:0,seam:0,turn: -1,len:4.4},unlock:45,
what:'Looks like the leg-break. It turns the other way.',when:'To a batter playing for the leg-break.',
risk:'Bowl it too often and he reads it.',spot:'a good length, on off stump',
nets:{bowler:'spin',line:'off',length:'good',spin:'in'},ids:[['wrist','googly']]},
{id:'topspin',group:'wrist',name:'TOP-SPINNER',short:'TOPSPIN',clip:'bowl_spin',move:{swing:0,seam:0,turn:0,len:4.4,kick:true},unlock:30,
what:'It dips, kicks up off the pitch and goes straight on.',when:'To a batter on the back foot: the bounce surprises him.',
risk:'No turn: a set batter hits it straight.',spot:'a good length, on the stumps',
nets:{bowler:'spin',line:'middle',length:'good',spin:'none'},ids:[['wrist','topspin']]},
{id:'flipper',group:'wrist',name:'FLIPPER',short:'FLIPPER',clip:'bowl_spin',move:{swing:0,seam:0,turn:0,len:5.6,low:true},unlock:62,
what:'Squeezed out of the fingers. It skids on low and fast.',when:'To a batter going back to cut or pull: it stays low.',
risk:'Hard to bowl. Too full and it is a half-volley.',spot:'just short of a good length, on the stumps',
nets:{bowler:'spin',line:'middle',length:'good',spin:'none'},ids:[['wrist','flipper']]}
];

var GROUPS={
shots:[
{id:'basics',label:'THE BASICS'},
{id:'air',label:'IN THE AIR'},
{id:'fine',label:'FINE TOUCHES'},
{id:'cheeky',label:'CHEEKY'}
],
balls:[
{id:'pace',label:'PACE'},
{id:'finger',label:'FINGER SPIN'},
{id:'wrist',label:'WRIST SPIN'}
]
};
(function fill(){
function ids(list,g){var o=[];for(var i=0;i<list.length;i++)if(list[i].group===g)o.push(list[i].id);return o;}
var i;
for(i=0;i<SHOTS.length;i++)SHOTS[i].kind='shot';
for(i=0;i<BALLS.length;i++)BALLS[i].kind='ball';
for(i=0;i<GROUPS.shots.length;i++)GROUPS.shots[i].ids=ids(SHOTS,GROUPS.shots[i].id);
for(i=0;i<GROUPS.balls.length;i++)GROUPS.balls[i].ids=ids(BALLS,GROUPS.balls[i].id);
})();

var BY={},NAME_TO={},BALL_TO={};
(function index(){
var i,j;
for(i=0;i<SHOTS.length;i++){
BY[SHOTS[i].id]=SHOTS[i];
for(j=0;j<SHOTS[i].names.length;j++)NAME_TO[SHOTS[i].names[j].toLowerCase()]=SHOTS[i].id;
}
for(i=0;i<BALLS.length;i++){
BY[BALLS[i].id]=BALLS[i];
for(j=0;j<BALLS[i].ids.length;j++)BALL_TO[BALLS[i].ids[j][0]+':'+BALLS[i].ids[j][1]]=BALLS[i].id;
}
})();
function get(id){return typeof id==='string'&&Object.prototype.hasOwnProperty.call(BY,id)?BY[id]:null;}


var LABELS={normal:'TAP',swipe:'SWIPE',advanced:'AIM'};
function scheme(v){return v==='swipe'||v==='advanced'?v:'normal';}

function howTo(e,sch){
var s=scheme(sch),label=LABELS[s];
if(!e)return{scheme:s,label:label,text:'',none:true,note:''};
if(e.kind==='ball'){
var pick='Tap the '+e.short+' button. Drag the target to '+e.spot+'. ';
var go=s==='swipe'?'Put your thumb on the BOWL button, slide up and let go, then flick when the needle reaches the lime.'
:'Tap the RUN IN button, then tap when the needle reaches the lime.';
return{scheme:s,label:label,text:pick+go,none:false,note:''};
}
var t=e.how&&e.how[s];
if(!t){
var nm=e.name.replace(/^THE /,'');
return{scheme:s,label:label,none:true,note:'',
text:label+' has no '+nm+'. SWIPE and AIM do: Settings, Controls, HOW YOU BAT.'};
}
return{scheme:s,label:label,text:t,none:false,
note:s==='swipe'&& /left|right/.test(t)?'For a right-hander. Left-handed: left and right swap.':''};
}


var CHEEKY={sweep:'sweep',reverse_sweep:'reverse_sweep',scoop:'scoop',ramp:'ramp',charge:'charge'};
function shotOf(c){
if(!c||typeof c!=='object')return null;
if(c.cheeky&&CHEEKY[c.cheeky])return CHEEKY[c.cheeky];
var n=typeof c.shotName==='string'?c.shotName.toLowerCase():'';
if(n&&Object.prototype.hasOwnProperty.call(NAME_TO,n))return NAME_TO[n];
if(c.anim==='leave'||(c.timing&&c.timing.grade==='leave'))return'leave';
return null;
}
function ballOf(kind,variation){
var k=kind==='finger'||kind==='wrist'?kind:'pace',v=String(variation||'stock');
var key=k+':'+v;
return Object.prototype.hasOwnProperty.call(BALL_TO,key)?BALL_TO[key]:null;
}




function netsSetup(e,base){
if(!e|| !e.nets)return null;
var s={},k,n=e.nets;
if(base&&typeof base==='object')for(k in base)if(Object.prototype.hasOwnProperty.call(base,k))s[k]=base[k];
s.tab='free';s.drill=null;
s.bowler=n.bowler;s.line=n.line;s.length=n.length;
s.variation=n.variation==='slower'?'slower':'stock';
s.shot=n.shot||null;
s.balls=12;
s.book={id:e.id,name:e.name,kind:e.kind};
if(n.swing)s.book.swing=n.swing;
if(n.seam)s.book.seam=n.seam;
if(n.spin)s.book.spin=n.spin;
if(n.variation)s.book.variation=n.variation;
return s;
}


function storeOf(st){return st||(TC.Util&&TC.Util.store)||null;}
function clean(r){
var o={v:1,s:{},b:{}};
if(!r||typeof r!=='object')return o;
['s','b'].forEach(function(g){
var src=r[g];
if(!src||typeof src!=='object')return;
for(var k in src)if(Object.prototype.hasOwnProperty.call(src,k)&&get(k)&&typeof src[k]==='number'&&src[k]>0)o[g][k]=Math.floor(src[k]);
});
return o;
}
function counts(st){
var s=storeOf(st),r=null;
try{r=s?s.get(KEY,null):null;}catch(e){r=null;}
return clean(r);
}
function count(id,st){
var e=get(id);
if(!e)return 0;
var c=counts(st)[e.kind==='ball'?'b':'s'];
return c[id]||0;
}
function note(g,id,st){
var e=get(id),s=storeOf(st);
if(!e|| !s||(g!=='s'&&g!=='b'))return 0;
var c=counts(s);
c[g][id]=Math.min(999999,(c[g][id]||0)+1);
try{s.set(KEY,c);}catch(er){}
return c[g][id];
}
function played(st){
var c=counts(st);
return{shots:Object.keys(c.s).length,balls:Object.keys(c.b).length,ofShots:SHOTS.length,ofBalls:BALLS.length};
}



function record(e,st){
if(!e||e.bot)return null;
if(e.batting&&e.contact){
var id=shotOf(e.contact);
if(id){note('s',id,st);return's:'+id;}
return null;
}
if(e.bowling&&e.bowled&&e.bowled.variation){
var bid=ballOf(e.bowled.kind,e.bowled.variation);
if(bid){note('b',bid,st);return'b:'+bid;}
}
return null;
}

TC.ShotBook={
KEY:KEY,SHOTS:SHOTS,BALLS:BALLS,GROUPS:GROUPS,LABELS:LABELS,
get:get,howTo:howTo,shotOf:shotOf,ballOf:ballOf,netsSetup:netsSetup,
counts:counts,count:count,note:note,played:played,record:record
};
})(typeof window!=='undefined'?window:globalThis);
