























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var H=TC.HomeKit={};

function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul?Math.imul(h,16777619):(h*16777619)|0;}return h>>>0;}
function rngOf(seed){
var s=(seed>>>0)||1;
return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
}
function pick(r,a){return a[Math.floor(r()*a.length)%a.length];}

function wpick(r,list){
var tot=0,i;
for(i=0;i<list.length;i++)tot+=Math.max(0,list[i][1]);
var x=r()*tot;
for(i=0;i<list.length;i++){x-=Math.max(0,list[i][1]);if(x<0)return list[i][0];}
return list[list.length-1][0];
}
function shade(hex,k){
var n=parseInt(String(hex).slice(1),16),c=[(n>>16)&255,(n>>8)&255,n&255].map(function(v){return Math.max(0,Math.min(255,Math.round(v*k)));});
return'#'+((1<<24)+(c[0]<<16)+(c[1]<<8)+c[2]).toString(16).slice(1).toUpperCase();
}


var WHITE='#F2F0EA',CREAM='#E9DFC6',OFF='#E2DDD0',SKY='#8EC3E6',LEMON='#EFD98A',MAROON='#7A2434',OLIVE='#6F7A45',
NAVY='#1F2E52',BLACK='#24262B',GREY='#7C8088',KHAKI='#B59F72',DENIM='#3F5778',RED='#C0392B',GREEN='#2F8A4E',
TEAL='#2A8A8A',MUSTARD='#D9A63A',PINK='#E2789E',LILAC='#9C8AC4',ORANGE='#E0782E',BLUE='#3D7DD8',BROWN='#6A4A30',
TAN='#B98A55',CHARCOAL='#3A3D44',ROSE='#C9677F',MINT='#8CCBA8',PEACH='#E9A27A',BOTTLE='#245A3A';
var BRIGHT=[RED,BLUE,GREEN,MUSTARD,TEAL,ORANGE,SKY,NAVY,MAROON,WHITE,LEMON];
var TRACK=[NAVY,BLACK,MAROON,CHARCOAL,BOTTLE,GREY];
var KURTA=[WHITE,CREAM,SKY,LEMON,OFF,MINT,PEACH,MAROON];
var KAMEEZ=[PINK,TEAL,MUSTARD,LILAC,ROSE,MINT,PEACH,SKY];
var LUNGI=[BLUE,GREEN,MAROON,TEAL,CHARCOAL,'#3A5A9A','#8A3A2A'];
var CHAPPAL=[BROWN,BLACK,'#3A4A6A','#8A5A3A'];
var SOUTH_ASIA={IND:1,PAK:1,SRI:1,BAN:1,AFG:1,NEP:1};
H.SOUTH_ASIA=SOUTH_ASIA;


function fit(top,legs,feet,shirt,trousers,x){
var o={top:top,legs:legs,feet:feet,hat:'none',shirt:shirt,trousers:trousers,accent:shade(shirt,0.82),shoe:'#F0EFEA',cap:NAVY};
if(x)for(var k in x)if(has(x,k))o[k]=x[k];
return o;
}
function footwear(r,o,feet,sa){
o.feet=feet;
if(feet==='chappals')o.shoe=pick(r,CHAPPAL);
else if(feet==='school'){o.shoe='#1E1F23';o.sock=o.sock||pick(r,[WHITE,GREY,NAVY]);}
else if(feet==='slippers')o.shoe=pick(r,[NAVY,MAROON,GREY,'#5A6E8A',BROWN]);
else if(feet==='sandals'){o.shoe=BROWN;o.sock=o.sock||pick(r,[WHITE,GREY,NAVY]);o.sockH='calf';}
else if(feet==='socks')o.sock=o.sock||pick(r,[WHITE,GREY,NAVY,BLACK,'#C9C2B4']);
else if(feet==='trainers'){o.shoe=pick(r,sa?['#F0EFEA','#E8E4DA','#2A2C30','#8A9098']:['#F0EFEA','#2A2C30','#E8E4DA']);if(o.legs!=='trousers'&&r()<0.6)o.sock=WHITE;}
return o;
}

var LOOKS={

kurta:function(r,w){
var f=w.g==='f';
return fit('kurta','trousers','chappals',f?pick(r,KAMEEZ):pick(r,KURTA),f?pick(r,[WHITE,CREAM,BLACK,NAVY]):pick(r,[WHITE,CREAM,OFF]));
},
vestTrack:function(r){return fit('vest','trousers','chappals',pick(r,[WHITE,WHITE,OFF,CREAM]),pick(r,TRACK),{stripe:pick(r,[WHITE,RED,SKY,LEMON])});},
vestPyjama:function(r){return fit('vest','trousers','bare',pick(r,[WHITE,OFF]),pick(r,[CREAM,'#C9D3DE','#D8CFC0',WHITE]));},
teeTrack:function(r){return fit('tee','trousers','chappals',pick(r,BRIGHT),pick(r,TRACK),{stripe:pick(r,[WHITE,RED,SKY,LEMON])});},
teeShorts:function(r){return fit('tee','shorts','chappals',pick(r,BRIGHT),pick(r,[NAVY,KHAKI,BLACK,GREY,DENIM,OLIVE]));},
halfShirt:function(r){return fit('polo','trousers','trainers',pick(r,[SKY,WHITE,LEMON,'#C9D3DE',MINT,MAROON]),pick(r,[DENIM,KHAKI,BLACK,NAVY,GREY]));},
school:function(r,w){
var o=fit('school',w.age==='kid'&&w.g!=='f'&&r()<0.5?'shorts':'trousers','school',pick(r,[WHITE,WHITE,SKY,'#F0E9C8']),pick(r,[NAVY,GREY,KHAKI,BOTTLE]));
o.tie=pick(r,[MAROON,NAVY,RED,BOTTLE,'#4A3A7A']);
if(o.legs==='shorts')o.sock=pick(r,[WHITE,GREY,NAVY]),o.sockH='calf';
return o;
},
lungi:function(r){return fit(pick(r,['vest','vest','tee','polo']),'lungi',pick(r,['chappals','bare']),pick(r,[WHITE,OFF,SKY,CREAM]),pick(r,LUNGI));},
nightSuit:function(r,w){
var c=pick(r,w.g==='f'?[PINK,LILAC,MINT,SKY,PEACH]:[SKY,'#9AB0C8',MINT,GREY,NAVY]);
return fit('longtee','trousers','bare',c,shade(c,0.9),{print:r()<0.5?'stripes':'plain',accent:shade(c,1.18)});
},

elder:function(r,w,c){
var f=w.g==='f',o;
if(c.sa)o=fit('cardigan','trousers','chappals',f?pick(r,KAMEEZ):WHITE,f?pick(r,[WHITE,CREAM]):WHITE,{layer:pick(r,[MAROON,CHARCOAL,BROWN,'#5A3A4A',NAVY]),inner:f?pick(r,KAMEEZ):pick(r,[WHITE,CREAM])});
else o=fit('cardigan','trousers','slippers',WHITE,f?pick(r,[GREY,NAVY,'#6A5A4A']):pick(r,[GREY,BROWN,KHAKI]),{layer:pick(r,[OLIVE,BROWN,'#8A6A4A',MAROON,'#5A6E8A',ROSE]),inner:pick(r,[WHITE,'#C9D3DE',CREAM])});
if(!f&&c.sa&&r()<0.6){o.towel=pick(r,[RED,GREEN,'#3A6AB0',MAROON]);o.towel2=WHITE;}
return o;
},

teeShortsW:function(r){return fit('tee','shorts',pick(r,['trainers','trainers','bare','chappals']),pick(r,BRIGHT),pick(r,[NAVY,KHAKI,DENIM,GREY,OLIVE]));},
singlet:function(r){return fit('vest','shorts','chappals',pick(r,[WHITE,NAVY,GREY,BLUE,RED]),pick(r,[NAVY,KHAKI,DENIM,BLACK]));},
dadPolo:function(r){return fit('polo','knee','sandals',pick(r,[WHITE,SKY,'#C9D3DE',LEMON,NAVY,MINT]),pick(r,[KHAKI,NAVY,OLIVE,GREY]),{hat:pick(r,['sunhat','cap','none'])});},
pool:function(r){
var b=pick(r,[ORANGE,TEAL,BLUE,RED,'#E5487A',LEMON]);
return fit(r()<0.55?'rash':'tee','knee','bare',pick(r,[NAVY,WHITE,SKY,BLUE,TEAL,BLACK]),b,{stripe:pick(r,[WHITE,NAVY,LEMON]),accent:b,hat:pick(r,['sunhat','sunhat','cap','none'])});
},
trackies:function(r){return fit('tee','trousers','trainers',pick(r,BRIGHT),pick(r,[GREY,NAVY,BLACK]),{stripe:r()<0.5?WHITE:undefined});},
jumperJeans:function(r){return fit('jumper','trousers','trainers',pick(r,[NAVY,BOTTLE,MAROON,GREY,MUSTARD,'#5A6E8A']),pick(r,[DENIM,'#2E3E5A',BLACK]));},
hoodie:function(r){return fit('hoodie','trousers','socks',pick(r,[GREY,NAVY,BOTTLE,MAROON,BLACK,'#5A6E8A',MUSTARD]),pick(r,[GREY,BLACK,NAVY]));},
pyjamas:function(r,w){
var c=pick(r,w.g==='f'?[PINK,LILAC,MINT,SKY]:[SKY,'#9AB0C8',NAVY,GREY,BOTTLE]);
return fit('longtee','trousers','slippers',c,shade(c,0.88),{print:r()<0.6?'stripes':'plain',accent:shade(c,1.2)});
},
gown:function(r){var g=pick(r,[NAVY,MAROON,GREY,BOTTLE,'#5A6E8A']);return fit('gown','trousers','slippers',g,pick(r,[SKY,GREY,'#9AB0C8']),{layer:g,inner:pick(r,[WHITE,GREY,SKY])});},
gym:function(r){return fit('vest','shorts','trainers',pick(r,[BLACK,GREY,TEAL,RED,BLUE]),pick(r,[BLACK,NAVY,GREY]),{hat:r()<0.6?'headband':'none',cap:WHITE,stripe:r()<0.5?WHITE:undefined});}
};
H.LOOKS=Object.keys(LOOKS);


function wardrobe(c,w){
var kid=w.age==='kid',old=w.age==='old',f=w.g==='f',m= !f;
if(old)return[['elder',1]];
if(w.kind==='gym')return[['gym',1]];
var inside=c.mode==='hallway';
if(c.sa){
if(inside)return[['kurta',kid?0.8:2],['vestPyjama',m?2:0],['teeTrack',3],['teeShorts',kid?2:1],['school',kid?2:0],['lungi',m&& !kid?1.5:0],['nightSuit',f||kid?2:0.6]];
var lane=c.mode==='gully';
return[['kurta',lane?1.2:2],['vestTrack',m?2:0],['teeTrack',3],['teeShorts',kid?2.5:1.5],['school',lane?1.6:kid?2:0.3],['halfShirt',kid?0.5:2],
['lungi',m&& !kid&& !lane?1:m&& !kid?0.5:0],['pool',c.pool?1.5:0]];
}
if(inside)return[['hoodie',2.5],['pyjamas',kid?3:1.5],['teeShortsW',1.2],['jumperJeans',kid?0.5:1.2],['gown',w.role==='me'&&c.home==='own'?1:0],['school',kid?1:0]];
return[['teeShortsW',3],['singlet',m?1.5:0.3],['dadPolo',kid?0:1.5],['trackies',1.5],['jumperJeans',0.6],['school',kid?1.2:c.mode==='gully'?0.6:0],['pool',c.pool?3:0]];
}

H.outfit=function(c,w){
w=w||{};
var r=rngOf(hash((c&&c.seed>>>0)+'|'+(w.key||'')));
var look=wpick(r,wardrobe(c||{},w)),q=qa();
if(q&&q.looks&&LOOKS[q.looks[w.role||'field']])look=q.looks[w.role||'field'];
var o=LOOKS[look](r,w,c||{});
o.look=look;
var inside=c&&c.mode==='hallway',lane=c&&c.mode==='gully';

if(inside&&o.feet!=='slippers')footwear(r,o,c.sa?(r()<0.55?'bare':'chappals'):(o.feet==='bare'?'bare':r()<0.8?'socks':'bare'),c.sa);
else if(!inside&&o.feet==='chappals'&&r()<(lane?0.2:0.15))footwear(r,o,'bare',c.sa);
else footwear(r,o,o.feet,c&&c.sa);

if(!inside&&o.hat==='none'&&o.top!=='kurta'&&r()<(c&&c.sa?0.22:0.3)){o.hat='cap';o.cap=pick(r,[NAVY,RED,WHITE,BLACK,BLUE,GREEN]);}
if(inside&&o.hat!=='headband')o.hat='none';
if(o.hat==='sunhat')o.cap=pick(r,[KHAKI,'#D8CFB4',NAVY,OLIVE]);

if(c&&c.sa&& !inside&& !o.towel&&w.g!=='f'&&w.age!=='kid'&&(o.top==='vest'||o.top==='kurta')&&r()<0.3){o.towel=pick(r,[RED,GREEN,'#3A6AB0',MAROON]);o.towel2=WHITE;}
if(c&&c.props&&c.props.bat)o.bat=c.props.bat;
if(c&&c.season)seasonWear(o,c,w);
return o;
};





var XMAS_JUMPER=[['#B8222C','#F4F2EC'],['#1F6B3A','#F4F2EC'],['#1F2E52','#F4F2EC'],['#B8222C','#2E7A44']];
var WITCH=['#4E2A78','#2A2430','#5A2E86'];
var JUMPER_OK={tee:1,polo:1,longtee:1,hoodie:1,jumper:1,school:1,rash:1,vest:1};
function seasonWear(o,c,w){
var r=rngOf(hash((c.seed>>>0)+'|'+(w.key||'')+'|season|'+c.season)),x=r(),sa= !!c.sa;
if(c.season==='xmas'){
if(x<(sa?0.2:0.3)){o.hat='beanie';o.hatStyle='santa';o.cap='#C8262E';o.hatCol='#C8262E';return o;}
if(x<(sa?0.32:0.48)&&JUMPER_OK[o.top]&&o.look!=='pool'){
var j=pick(r,XMAS_JUMPER);
o.top='jumper';o.shirt=j[0];o.accent=j[1];o.print='hoop';delete o.stripe;delete o.tie;
}
return o;
}
if(c.season==='halloween'){
if(x<(sa?0.12:0.2)){var wc=pick(r,WITCH);o.hat='sunhat';o.hatStyle='witch';o.cap=wc;o.hatCol=wc;return o;}
if(x<(sa?0.2:0.32)&&JUMPER_OK[o.top]&&o.look!=='pool'){
o.top='jumper';o.shirt='#E8782A';o.accent='#2A2430';o.print='hoop';delete o.stripe;delete o.tie;
}
return o;
}


if(o.look==='pool'||o.look==='gym'||o.look==='elder'||o.top==='gown')return o;
var f=w.g==='f';
if(c.season==='diwali'||c.season==='eid'){
if(x>=(sa?0.45:0.2))return o;
var pal=c.season==='diwali'?(f?FEST_F:FEST_M):(f?EID_F:EID_M);
newKurta(o,pick(r,pal),pick(r,f?[WHITE,CREAM,'#C8A24A',BLACK]:[WHITE,CREAM,OFF]));
if(c.season==='diwali'&& !f&&r()<0.5)o.accent='#D8B24A';
return o;
}
if(c.season==='holi'){
if(x>=(sa?0.55:0.35))return o;
if(sa||o.top==='kurta')newKurta(o,WHITE,WHITE);
else{o.top='tee';o.shirt=WHITE;o.accent=shade(WHITE,0.88);delete o.stripe;delete o.tie;}
o.print='gulal';o.gulal=1+Math.floor(r()*96);
}
return o;
}
var FEST_M=[MAROON,'#D9A63A','#1F4FA0','#2F7A4E','#C8265A','#E07A1E','#6A2A8A'];
var FEST_F=['#C8265A','#E07A1E','#D9A63A','#2A8A8A','#8A1E5A','#E2789E','#6A2A8A'];
var EID_M=[WHITE,CREAM,MINT,SKY,'#C9D3DE','#2F7A4E','#D8CFC0'];
var EID_F=[PINK,TEAL,LILAC,ROSE,MINT,PEACH,'#2F7A4E','#C8265A'];

function newKurta(o,top,legs){
o.top='kurta';o.shirt=top;o.accent=shade(top,0.82);o.trousers=legs;o.print='plain';
if(o.legs!=='lungi')o.legs='trousers';
delete o.stripe;delete o.tie;delete o.layer;delete o.inner;
if(o.hat==='beanie'||o.hat==='sunhat')o.hat='none';
if(o.sockH==='calf'&&o.feet!=='sandals')o.sockH='ankle';
}
H.SEASONS={xmas:1,halloween:1,diwali:1,holi:1,eid:1};


H.dress=function(players,c,whoFn){
return(players||[]).map(function(p,i){
var q={},k;
for(k in p)if(has(p,k))q[k]=p[k];
var w=(whoFn&&whoFn(p,i))||{};
if(!w.key)w.key=(p.name||'')+'|'+(p.seed!==undefined?p.seed:i);
if(!w.g)w.g=p.g==='f'?'f':'m';
if(!w.age)w.age=typeof p.age==='number'?(p.age<18?'kid':p.age>60?'old':'adult'):'adult';
q.outfit=H.outfit(c,w);
return q;
});
};


H.kitFor=function(kit,o){
var out={},k;
if(kit)for(k in kit)if(has(kit,k))out[k]=kit[k];
if(!o)return out;
['shirt','trousers','accent','shoe','cap'].forEach(function(n){if(o[n])out[n]=o[n];});
out.trim=shade(o.shirt,0.7);
delete out.design;delete out.vest;delete out.pink;
out.outfit={top:o.top,legs:o.legs,feet:o.feet,hat:o.hat,print:o.print||'plain',sockH:o.sockH||'ankle'};
if(o.hatStyle){out.outfit.hatStyle=o.hatStyle;out.outfit.hatCol=o.hatCol;}
if(o.print==='gulal'&&o.gulal)out.outfit.gulal=o.gulal;
['layer','inner','sock','tie','stripe','towel','towel2'].forEach(function(n){if(o[n])out.outfit[n]=o[n];});
if(o.bat)out.bat={blade:o.bat.blade,grip:o.bat.grip,kind:o.bat.kind,tape:o.bat.tape};
else delete out.bat;
return out;
};


H.qa=null;
function qa(){return!root.TC_RELEASE&&H.qa&&typeof H.qa==='object'?H.qa:null;}

var STUMPS={garden:true,hallway:true,gully:true};
H.STUMPS=['gully','home_bricks','home_crate','home_crateR','home_box','home_bin','home_bucket'];
H.BALLS=['tennis','tape','tapeB','rubber','pingpong','pingpongO','sock'];
var BATS={
plastic:function(r){var c=pick(r,['#F2C230','#D8343A','#2F6FD0','#3FA34D','#F07A1E']);return{kind:'plastic',blade:c,grip:shade(c,0.8)};},
taped:function(r){return{kind:'taped',blade:pick(r,['#C9A36A','#BFA070','#D2B07A']),grip:'#1E2024',tape:pick(r,['#1E2024','#1E2024','#F2F0EA','#C9232E','#2F5DA8'])};},
plank:function(r){var c=pick(r,['#A98B62','#B89A6E','#9C7E58']);return{kind:'plank',blade:c,grip:shade(c,0.84)};}
};
function props(c,r){
var sa=c.sa,m=c.mode,o={};
if(m==='hallway'){
o.stumps=wpick(r,[['home_box',3],['home_crate',sa?1:0.5],['home_bucket',sa?1.2:0.3],['gully',0.6]]);
o.ball=c.home==='gran'?'sock':wpick(r,[['pingpongO',1.6],['pingpong',1.2],['tennis',1],['rubber',0.5]]);
o.bat=BATS[wpick(r,[['plastic',2],['plank',1],['taped',1]])](r);
}else if(m==='gully'){
o.stumps=wpick(r,[['gully',2],['home_bricks',1.6],['home_crate',0.8],['home_crateR',0.8],['home_bucket',0.6]]);
o.ball=null;
o.bat=BATS[wpick(r,[['taped',3],['plank',0.8],['plastic',1]])](r);
}else{
o.stumps=wpick(r,[['home_bricks',sa?2:0.8],['home_crate',1],['home_crateR',0.6],['home_bin',sa?0.6:1.8],['home_bucket',sa?1:0.3],['gully',1]]);
o.ball=wpick(r,[['tennis',2],['tape',sa?1.5:0.3],['rubber',0.8]]);
o.bat=BATS[wpick(r,[['taped',sa?2:1],['plastic',1.5],['plank',0.5]])](r);
}
return o;
}


H.round=function(mode,seed,o){
o=o||{};
var s=(seed>>>0)||1,r=rngOf(hash('homekit|'+mode+'|'+s));
var nat=typeof o.nation==='string'?o.nation.toUpperCase():'';
var sa=typeof o.sa==='boolean'?o.sa:nat? !!SOUTH_ASIA[nat]:o.venue==='gully-lane'?true:r()<0.75;
var c={mode:STUMPS[mode]?mode:'garden',seed:s,sa:sa,home:o.home||null,pool: !!o.pool};
if(H.SEASONS[o.season])c.season=o.season;
c.props=props(c,r);
var q=qa();
if(q){
if(q.stumps)c.props.stumps=q.stumps;
if(q.ball)c.props.ball=q.ball;
if(q.bat&&BATS[q.bat])c.props.bat=BATS[q.bat](r);
if(typeof q.sa==='boolean')c.sa=q.sa;
}
return c;
};


H.ballMat=function(kind){
if(kind==='pingpong')return{em:0x2a2a2a,sp:0x606060,sh:40};
if(kind==='pingpongO')return{em:0x2a1404,sp:0x505050,sh:40};
if(kind==='rubber')return{em:0x1a0606,sp:0x303030,sh:20};
if(kind==='sock')return{em:0x101418,sp:0x202020,sh:2};
return{em:0x1a1e04,sp:0x202020,sh:8};
};


H.ballTex=function(kind){
if(kind==='tennis'||kind==='tape'||kind==='tapeB')return TC.Gully&&TC.Gully.ballTex?TC.Gully.ballTex(kind):null;
if(typeof document==='undefined'||(kind!=='pingpong'&&kind!=='pingpongO'&&kind!=='rubber'))return null;
var W=256,Hh=128,cv=document.createElement('canvas'),g;
cv.width=W;cv.height=Hh;g=cv.getContext('2d');
if(kind==='rubber'){
g.fillStyle='#C8343A';g.fillRect(0,0,W,Hh);
g.fillStyle='rgba(255,255,255,0.18)';g.fillRect(0,Hh*0.47,W,Hh*0.06);
return cv;
}
g.fillStyle=kind==='pingpongO'?'#F7892A':'#F7F6F0';g.fillRect(0,0,W,Hh);
g.fillStyle=kind==='pingpongO'?'rgba(160,70,10,0.35)':'rgba(90,96,110,0.28)';g.fillRect(0,Hh*0.485,W,Hh*0.03);
return cv;
};


H.stumps=function(stadium,id,opts){
var SL=TC.StumpLook;
if(!SL||typeof SL.apply!=='function'|| !stadium)return null;
if(SL.SPECS&& !SL.SPECS.gully)SL.SPECS.gully={body:'#D3262E',bands:['#D3262E','#B81E2A'],bail:'#D3262E',bailBand:'#B81E2A',lit:true};
return SL.apply(stadium,SL.SPECS&&SL.SPECS[id]?id:'gully',opts);
};
})(typeof window!=='undefined'?window:globalThis);
