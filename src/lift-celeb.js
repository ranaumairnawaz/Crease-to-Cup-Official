






























(function(TC){
'use strict';


var R_ARMS={shoulderL:[0,0,7],elbowL:[-10,0,0],handL:[0,0,0],shoulderR:[0,0,-7],elbowR:[-10,0,0],handR:[0,0,0]};
var R_TORSO={hips:[0,0,0],spine:[0,0,0],chest:[0,0,0],neck:[0,0,0],head:[0,0,0]};
var R_LEGS={hipL:[-1,0,2],kneeL:[3,0,0],hipR:[-1,0,-2],kneeR:[3,0,0]};
function mix(){
var o={},i,k;
for(i=0;i<arguments.length;i++)for(k in arguments[i])if(Object.prototype.hasOwnProperty.call(arguments[i],k))o[k]=arguments[i][k].slice();
return o;
}

var BAT_UP={p:[-0.29,1.99,0.11],d:[0.04,1,0.06],f:[0.1,0,1],one:true};
var ARMS_V={shoulderL:[-152,0,14],elbowL:[-22,0,0],handL:[0,0,0],shoulderR:[-152,0,-14],elbowR:[-22,0,0],handR:[0,0,0]};

var CLIPS={

lc_jump:{dur:0.95,keys:[
{t:0,p:mix(R_TORSO,R_ARMS,R_LEGS)},
{t:0.22,ease:'o',p:{spine:[16,0,0],chest:[6,0,0],head:[-6,0,0],hipL:[-36,0,6],kneeL:[62,0,0],hipR:[-36,0,-6],kneeR:[62,0,0],
shoulderL:[26,0,18],elbowL:[-40,0,0],shoulderR:[26,0,-18],elbowR:[-40,0,0]}},
{t:0.42,ease:'o',g:0,root:[0,0.3,0],p:{spine:[-4,0,0],chest:[-10,0,0],neck:[-4,0,0],head:[-16,0,0],
hipL:[-14,0,8],kneeL:[34,0,0],hipR:[-10,0,-8],kneeR:[40,0,0],
shoulderL:[-162,0,12],elbowL:[-12,0,0],shoulderR:[-162,0,-12],elbowR:[-12,0,0]}},
{t:0.64,ease:'i',g:1,root:[0,0,0],p:{spine:[10,0,0],chest:[0,0,0],hipL:[-30,0,6],kneeL:[48,0,0],hipR:[-30,0,-6],kneeR:[48,0,0],
shoulderL:[-152,0,14],elbowL:[-22,0,0],shoulderR:[-152,0,-14],elbowR:[-22,0,0]}},
{t:0.95,ease:'o',p:{spine:[2,0,0],chest:[-6,0,0],head:[-10,0,0],hipL:[-12,0,6],kneeL:[22,0,0],hipR:[-12,0,-6],kneeR:[22,0,0]}}
]},

lc_bounce:{dur:0.64,loop:true,keys:[
{t:0,g:1,root:[0,0,0],p:mix(ARMS_V,{hips:[0,0,0],spine:[2,0,0],chest:[-6,0,0],neck:[-2,0,0],head:[-10,0,0],
hipL:[-12,0,6],kneeL:[22,0,0],hipR:[-12,0,-6],kneeR:[22,0,0]})},
{t:0.32,ease:'o',g:0,root:[0,0.07,0],p:{chest:[-9,0,0],head:[-14,0,0],hipL:[-4,0,6],kneeL:[8,0,0],hipR:[-4,0,-6],kneeR:[8,0,0],
shoulderL:[-160,0,12],elbowL:[-14,0,0],shoulderR:[-160,0,-12],elbowR:[-14,0,0]}}
]},

lc_clap_high:{dur:0.5,loop:true,keys:[
{t:0,p:mix(R_TORSO,R_LEGS,{chest:[-6,0,0],head:[-8,0,0],shoulderL:[-140,-30,8],elbowL:[-44,0,0],handL:[0,0,0],
shoulderR:[-140,30,-8],elbowR:[-44,0,0],handR:[0,0,0]})},
{t:0.2,ease:'i',p:{shoulderL:[-135,-30,-5],elbowL:[-40,0,0],shoulderR:[-135,30,5],elbowR:[-40,0,0]}},
{t:0.26,ease:'o',p:{shoulderL:[-136,-30,-3],elbowL:[-41,0,0],shoulderR:[-136,30,3],elbowR:[-41,0,0]}}
]},

lc_fist_pump:{dur:1.3,loop:true,keys:[
{t:0,p:mix(R_TORSO,{spine:[6,0,0],chest:[-6,0,0],head:[-10,0,0],hipL:[-10,0,9],kneeL:[16,0,0],hipR:[-10,0,-9],kneeR:[16,0,0],
shoulderL:[-30,0,20],elbowL:[-118,0,0],handL:[0,0,0],shoulderR:[-62,0,-20],elbowR:[-118,0,0],handR:[0,0,0]})},
{t:0.2,ease:'o',p:{chest:[-12,6,0],head:[-18,4,0],shoulderR:[-160,0,-12],elbowR:[-16,0,0]}},
{t:0.5,ease:'io',p:{chest:[-6,0,0],head:[-10,0,0],shoulderR:[-62,0,-20],elbowR:[-118,0,0]}},
{t:0.7,ease:'o',p:{chest:[-12,-6,0],head:[-18,-4,0],shoulderL:[-160,0,12],elbowL:[-16,0,0],shoulderR:[-30,0,-20],elbowR:[-118,0,0]}},
{t:1.0,ease:'io',p:{chest:[-6,0,0],head:[-10,0,0],shoulderL:[-62,0,20],elbowL:[-118,0,0]}}
]},

lc_wave:{dur:1.4,loop:true,keys:[
{t:0,p:mix(R_TORSO,R_LEGS,{chest:[-4,-14,0],neck:[0,-6,0],head:[-8,-10,0],
shoulderL:[-6,0,12],elbowL:[-20,0,0],handL:[0,0,0],shoulderR:[-148,0,-18],elbowR:[-34,0,0],handR:[0,0,-20]})},
{t:0.35,ease:'sine',p:{shoulderR:[-154,0,-8],elbowR:[-26,0,0],handR:[0,0,20]}},
{t:0.7,ease:'sine',p:{chest:[-4,-10,0],head:[-8,-6,0],shoulderR:[-148,0,-18],elbowR:[-34,0,0],handR:[0,0,-20]}},
{t:1.05,ease:'sine',p:{shoulderR:[-154,0,-8],elbowR:[-26,0,0],handR:[0,0,20]}}
]},

lc_blow_kiss:{dur:1.5,keys:[
{t:0,p:mix(R_TORSO,R_LEGS,R_ARMS)},
{t:0.35,ease:'io',p:{chest:[-2,-8,0],head:[-4,-6,0],shoulderR:[-50,40,-20],elbowR:[-120,0,0],handR:[0,0,0]}},
{t:0.5,ease:'sine',p:{head:[-2,-6,0]}},
{t:0.78,ease:'o',p:{chest:[-6,-12,0],head:[-10,-10,0],shoulderR:[-118,0,-20],elbowR:[-10,0,0],handR:[0,0,0]}},
{t:1.15,ease:'sine',p:{shoulderR:[-116,0,-18]}},
{t:1.5,ease:'io',p:{chest:[-4,-14,0],neck:[0,-6,0],head:[-8,-10,0],shoulderR:[-148,0,-18],elbowR:[-34,0,0],handR:[0,0,-20],
shoulderL:[-6,0,12],elbowL:[-20,0,0]}}
]},


lc_hug_a:{dur:1.8,loop:true,keys:[
{t:0,p:mix(R_TORSO,R_LEGS,{hips:[0,0,3],chest:[-4,0,3],head:[-6,0,4],
shoulderL:[0,60,88],elbowL:[-15,0,0],handL:[0,0,0],shoulderR:[-150,0,-30],elbowR:[-24,0,0],handR:[0,0,0]})},
{t:0.9,ease:'sine',p:{hips:[0,0,-3],chest:[-4,0,-3],head:[-6,0,-4]}}
]},
lc_hug_b:{dur:1.8,loop:true,keys:[
{t:0,p:mix(R_TORSO,R_LEGS,{hips:[0,0,3],chest:[-4,0,3],head:[-6,0,4],
shoulderR:[10,-75,-35],elbowR:[-70,0,0],handR:[0,0,0],shoulderL:[-150,0,30],elbowL:[-24,0,0],handL:[0,0,0]})},
{t:0.9,ease:'sine',p:{hips:[0,0,-3],chest:[-4,0,-3],head:[-6,0,-4]}}
]},

lc_bat_pump:{dur:1.2,loop:true,keys:[
{t:0,p:mix(R_TORSO,R_LEGS,{chest:[-8,0,0],head:[-12,0,0],shoulderL:[-60,30,40],elbowL:[-126,0,0],handL:[0,0,0]}),
bat:BAT_UP,pole:{R:[-1,0,-0.2]}},
{t:0.24,ease:'o',p:{chest:[-12,0,0],head:[-18,0,0],shoulderL:[-30,0,164],elbowL:[-20,0,0]},bat:BAT_UP},
{t:0.6,ease:'io',p:{chest:[-8,0,0],head:[-12,0,0],shoulderL:[-60,30,40],elbowL:[-126,0,0]},
bat:{p:[-0.27,1.98,0.13],d:[0.12,1,0.06],f:[0.1,0,1],one:true}}
]},

lc_capt_kiss:{dur:3.2,keys:[
{t:0,p:mix(R_TORSO,R_ARMS,R_LEGS)},
{t:0.4,ease:'io',p:{chest:[-2,0,0],head:[-4,0,0],shoulderL:[-56,0,-8],elbowL:[-74,0,0],shoulderR:[-56,0,8],elbowR:[-74,0,0]}},

{t:0.62,ease:'io',p:{chest:[6,0,0],neck:[8,0,0],head:[12,0,0],shoulderL:[-20,0,-8],elbowL:[-70,0,0],shoulderR:[-20,0,8],elbowR:[-70,0,0]}},
{t:0.9,ease:'sine',p:{neck:[9,0,0],head:[14,0,0]}},
{t:1.4,ease:'o',p:{chest:[-10,0,0],neck:[-6,0,0],head:[-16,0,0],shoulderL:[-166,0,6],elbowL:[-16,0,0],shoulderR:[-166,0,-6],elbowR:[-16,0,0]}},
{t:2.1,ease:'sine',p:{chest:[-12,6,0],head:[-18,8,0]}},
{t:3.2,ease:'sine',p:{chest:[-12,-6,0],head:[-18,-8,0]}}
]},



lc_capt_kiss_up:{dur:2.3,keys:[
{t:0,p:mix(R_TORSO,R_LEGS,R_ARMS,{chest:[-2,0,0],head:[-4,0,0],shoulderL:[-56,0,-8],elbowL:[-74,0,0],shoulderR:[-56,0,8],elbowR:[-74,0,0]})},
{t:0.65,ease:'o',p:{chest:[-10,0,0],neck:[-6,0,0],head:[-16,0,0],shoulderL:[-166,0,6],elbowL:[-16,0,0],shoulderR:[-166,0,-6],elbowR:[-16,0,0]}},
{t:1.0,ease:'sine',p:{chest:[-12,6,0],head:[-18,8,0]}},
{t:1.32,ease:'io',p:{chest:[-2,0,0],neck:[0,0,0],head:[-4,0,0],shoulderL:[-56,0,-8],elbowL:[-74,0,0],shoulderR:[-56,0,8],elbowR:[-74,0,0]}},
{t:1.55,ease:'io',p:{chest:[6,0,0],neck:[8,0,0],head:[12,0,0],shoulderL:[-20,0,-8],elbowL:[-70,0,0],shoulderR:[-20,0,8],elbowR:[-70,0,0]}},
{t:1.85,ease:'sine',p:{neck:[9,0,0],head:[14,0,0]}},
{t:2.3,ease:'io',p:{chest:[-2,0,0],neck:[0,0,0],head:[-4,0,0],shoulderL:[-56,0,-8],elbowL:[-74,0,0],shoulderR:[-56,0,8],elbowR:[-74,0,0]}}
]},

lc_capt_pump:{dur:3.2,keys:[
{t:0,p:mix(R_TORSO,R_ARMS,R_LEGS)},
{t:0.4,ease:'io',p:{chest:[-2,0,0],head:[-4,0,0],shoulderL:[-56,0,-8],elbowL:[-74,0,0],shoulderR:[-56,0,8],elbowR:[-74,0,0]}},
{t:1.1,ease:'sine',p:{head:[-6,0,0]}},
{t:1.5,ease:'o',p:{chest:[-10,0,0],neck:[-6,0,0],head:[-16,0,0],shoulderL:[-166,0,6],elbowL:[-16,0,0],shoulderR:[-166,0,-6],elbowR:[-16,0,0]}},
{t:1.8,ease:'io',p:{shoulderL:[-150,0,14],elbowL:[-60,0,0],shoulderR:[-150,0,-14],elbowR:[-60,0,0],hipL:[-10,0,2],kneeL:[16,0,0],hipR:[-10,0,-2],kneeR:[16,0,0]}},
{t:2.05,ease:'o',p:{shoulderL:[-166,0,6],elbowL:[-16,0,0],shoulderR:[-166,0,-6],elbowR:[-16,0,0],hipL:[-1,0,2],kneeL:[3,0,0],hipR:[-1,0,-2],kneeR:[3,0,0]}},
{t:2.3,ease:'io',p:{shoulderL:[-150,0,14],elbowL:[-60,0,0],shoulderR:[-150,0,-14],elbowR:[-60,0,0],hipL:[-10,0,2],kneeL:[16,0,0],hipR:[-10,0,-2],kneeR:[16,0,0]}},
{t:2.55,ease:'o',p:{shoulderL:[-166,0,6],elbowL:[-16,0,0],shoulderR:[-166,0,-6],elbowR:[-16,0,0],hipL:[-1,0,2],kneeL:[3,0,0],hipR:[-1,0,-2],kneeR:[3,0,0]}},
{t:3.2,ease:'sine',p:{chest:[-12,6,0],head:[-18,8,0]}}
]}
};



var HUG_GAP=0.68;



var HUG_CLEAR=0.95;
var defined=[],roles=[];
var CH=TC.Characters;
if(CH&&typeof CH.defineClip==='function'){
for(var name in CLIPS){
if(!Object.prototype.hasOwnProperty.call(CLIPS,name))continue;
try{if(CH.defineClip(name,CLIPS[name]))defined.push(name);else if(window.console)console.warn('[LiftCeleb] '+name+' did not compile');}
catch(e){if(window.console)console.error('[LiftCeleb] '+name,e);}
}
}
var LR=TC.LiftRoles;
if(LR&&typeof LR.extend==='function'&&defined.length===Object.keys(CLIPS).length){


roles=LR.extend({roles:{
jump:{seq:[{clip:'lc_jump'}],loop:'lc_bounce',lead:true,expr:'happy'},
clap:{seq:[],loop:'lc_clap_high',expr:'happy'},
fist:{seq:[],loop:'lc_fist_pump',expr:'shocked'},
wave:{seq:[],loop:'lc_wave',expr:'happy'},
kiss:{seq:[{clip:'lc_blow_kiss'}],loop:'lc_wave',expr:'smug',like:'wave'},
hug:{seq:[],loop:'lc_hug_a',loopB:'lc_hug_b',expr:'happy',pair:true,gap:HUG_GAP,early:true,clear:HUG_CLEAR},
batpump:{seq:[],loop:'lc_bat_pump',expr:'shocked',bat:true}
},capt:['lc_capt_kiss','lc_capt_pump'],

captLift:{lc_capt_kiss:{clip:'lc_capt_kiss_up',top:0.65},lc_capt_pump:{clip:'lc_capt_pump',top:1.5}}});
}

TC.LiftCeleb={CLIPS:CLIPS,defined:defined,roles:roles,HUG_GAP:HUG_GAP,HUG_CLEAR:HUG_CLEAR};
})(window.TC=window.TC||{});
