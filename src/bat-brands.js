


































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var INK='#0E1210',CREAM='#F4ECD8',NAVY='#14264A',GOLD='#F2C230',RED='#B81E2A',LIME='#C8F03C',CYAN='#3FD0E8';
var FONTS={
L:{css:'"Lilita One", "Arial Black", Impact, sans-serif',svg:"'Lilita One', 'Arial Black', Impact, sans-serif",w:'400',it:false},
C:{css:'"Barlow Condensed", "Arial Narrow", Arial, sans-serif',svg:"'Barlow Condensed', 'Arial Narrow', Arial, sans-serif",w:'800',it:false},
CI:{css:'"Barlow Condensed", "Arial Narrow", Arial, sans-serif',svg:"'Barlow Condensed', 'Arial Narrow', Arial, sans-serif",w:'800',it:true},
S:{css:'Georgia, "Times New Roman", serif',svg:"Georgia, 'Times New Roman', serif",w:'700',it:false}
};




var D={
shed:{tier:1,fam:'oval',mark:'shed',w1:'GRAN\u2019S SHED',sub:'WILLOW · HAND-MADE',bg:CREAM,fg:'#2E5E3A',ac:RED,ft:'C'},
linseed:{tier:1,fam:'oval',mark:'drop',w1:'LINSEED',w2:'& SONS',sub:'EST. 1931',bg:'#E8B04A',fg:'#2A1C12',ac:CREAM,ft:'S'},
dozing:{tier:1,fam:'stamp',mark:'moon',w1:'DOZING GREEN',sub:'VILLAGE BAT MAKERS',bg:'#2E5E3A',fg:CREAM,ac:GOLD,ft:'C'},
backyard:{tier:1,fam:'stamp',mark:'fence',w1:'BACKYARD',w2:'BLADE CO.',bg:LIME,fg:NAVY,ac:CREAM,ft:'C'},
cornershop:{tier:1,fam:'stamp',mark:'awning',w1:'CORNER SHOP',sub:'BATS · OPEN TILL LATE',bg:CREAM,fg:RED,ac:NAVY,ft:'C'},
tuckshop:{tier:1,fam:'oval',mark:'sweet',w1:'TUCK SHOP',sub:'WILLOW',bg:'#FF4FA3',fg:NAVY,ac:CREAM,ft:'L'},
thwack:{tier:2,fam:'band',mark:'burst',w1:'THWACKFORD',bg:RED,fg:CREAM,ac:GOLD,ft:'L'},
cleft:{tier:2,fam:'stack',mark:'grain',w1:'CLEFT',w2:'& GRAIN',bg:'#1E3563',fg:GOLD,ac:CREAM,ft:'L'},
sweetspot:{tier:2,fam:'band',mark:'target',w1:'SWEETSPOT',bg:CREAM,fg:'#6A3F9E',ac:RED,ft:'L'},
middlestump:{tier:2,fam:'stack',mark:'stumps',w1:'MIDDLE',w2:'STUMP',bg:NAVY,fg:CREAM,ac:RED,s2:CREAM,ft:'L'},
knockin:{tier:2,fam:'band',mark:'mallet',w1:'KNOCK-IN',w2:'LABS',bg:CREAM,fg:'#1E3563',ac:CYAN,ft:'L'},
sixfold:{tier:2,fam:'slant',mark:'six',w1:'SIXFOLD',bg:'#6A3F9E',fg:GOLD,ac:CREAM,ft:'CI'},
megatonk:{tier:3,fam:'slab',mark:'hailer',w1:'MEGACAP',bg:INK,fg:LIME,ac:LIME,ft:'L'},
goliath:{tier:3,fam:'slab',mark:'g',w1:'GOLIATH',sub:'WILLOW',bg:GOLD,fg:INK,ac:INK,ft:'L'},
wardrobe:{tier:3,fam:'slab',mark:'hanger',w1:'THE WARDROBE',sub:'CO.',bg:INK,fg:CYAN,ac:CREAM,ft:'L'},
thunderwood:{tier:3,fam:'slant',mark:'bolt',w1:'THUNDERWOOD',bg:NAVY,fg:CYAN,ac:GOLD,ft:'CI'},
ropefinder:{tier:3,fam:'slant',mark:'rope',w1:'ROPE FINDER',bg:RED,fg:LIME,ac:CREAM,ft:'CI'},
kingpin:{tier:3,fam:'slab',mark:'crown',w1:'KINGPIN',sub:'WILLOW',bg:INK,fg:GOLD,ac:GOLD,ft:'L'}
};
var IDS=Object.keys(D);


function n1(v){return String(Math.round(v*10)/10);}

function P(d,o){o=o||{};return{k:'p',d:d,f:o.f||null,s:o.s||null,w:o.w||0,r: !!o.r,a:o.a===undefined?1:o.a,dash:o.dash||null};}


var ADV={L:0.6,C:0.5,CI:0.5,S:0.74};
function natural(s,z,ft){
var n=0,f=ADV[ft]||0.55;
for(var i=0;i<s.length;i++){var ch=s.charAt(i);n+=ch===' '?0.26: /[.,\u2019'·]/.test(ch)?0.3:ch==='&'?0.62:ch==='-'?0.4: /[IJ1]/.test(ch)?f*0.62: /[MW]/.test(ch)?f*1.3:f;}
return n*z;
}


function T(s,x,y,z,ft,f,w,o){
o=o||{};
return{k:'t',s:s,x:x,y:y,z:z,ft:ft,f:f,w:Math.round(Math.min(w,natural(s,z,ft))*10)/10,an:o.an||'middle',s2:o.s||null,sw:o.sw||0};
}

function G(t,ops){return{k:'g',t:t,ops:ops};}
function rect(x,y,w,h){return'M'+n1(x)+' '+n1(y)+'H'+n1(x+w)+'V'+n1(y+h)+'H'+n1(x)+'Z';}
function rrect(x,y,w,h,r){
r=Math.min(r,w/2,h/2);
return'M'+n1(x+r)+' '+n1(y)+'H'+n1(x+w-r)+'A'+n1(r)+' '+n1(r)+' 0 0 1 '+n1(x+w)+' '+n1(y+r)+
'V'+n1(y+h-r)+'A'+n1(r)+' '+n1(r)+' 0 0 1 '+n1(x+w-r)+' '+n1(y+h)+'H'+n1(x+r)+
'A'+n1(r)+' '+n1(r)+' 0 0 1 '+n1(x)+' '+n1(y+h-r)+'V'+n1(y+r)+'A'+n1(r)+' '+n1(r)+' 0 0 1 '+n1(x+r)+' '+n1(y)+'Z';
}
function ell(cx,cy,rx,ry){
return'M'+n1(cx-rx)+' '+n1(cy)+'A'+n1(rx)+' '+n1(ry)+' 0 1 0 '+n1(cx+rx)+' '+n1(cy)+
'A'+n1(rx)+' '+n1(ry)+' 0 1 0 '+n1(cx-rx)+' '+n1(cy)+'Z';
}
function circ(cx,cy,r){return ell(cx,cy,r,r);}
function poly(pts){var s='';for(var i=0;i<pts.length;i+=2)s+=(i?'L':'M')+n1(pts[i])+' '+n1(pts[i+1]);return s+'Z';}

function M(id,c,x,y,z){var f=MARKS[id];return f?G({x:x,y:y,s:z/100},f(c)):null;}


var MARKS={
shed:function(c){
return[P('M62 20H72V38L62 29Z',{f:c.m}),
P('M12 50L50 16L88 50V90H12Z M42 90V64H58V90Z M21 58H33V70H21Z M67 58H79V70H67Z',{f:c.m,r:true})];
},
drop:function(c){
return[P('M50 6C58 26 80 44 80 64A30 30 0 0 1 20 64C20 44 42 26 50 6Z',{f:c.m}),
P('M34 62C34 52 39 44 45 38',{s:c.b,w:6})];
},
moon:function(c){
return[P(circ(44,56,36),{f:c.a||c.m}),P(circ(60,44,30),{f:c.b}),
T('z',74,58,26,'C',c.m,12),T('Z',86,34,34,'C',c.m,17)];
},
fence:function(c){
return[P('M8 50H92V60H8Z M8 74H92V82H8Z',{f:c.m}),
P('M12 38L22 24L32 38V92H12Z M40 32L50 18L60 32V92H40Z M68 38L78 24L88 38V92H68Z',{f:c.m})];
},
awning:function(c){
var o=[],i;
for(i=0;i<5;i++){
var x0=6+17.6*i,t0=16+13.6*i;
o.push(P('M'+n1(x0)+' 34L'+n1(t0)+' 12H'+n1(t0+13.6)+'L'+n1(x0+17.6)+' 34V42A8.8 8.8 0 0 1 '+n1(x0)+' 42Z',{f:i%2?c.b:c.m}));
}
o.push(P('M6 34L16 12H84L94 34V42'+'A8.8 8.8 0 0 1 76.4 42A8.8 8.8 0 0 1 58.8 42A8.8 8.8 0 0 1 41.2 42A8.8 8.8 0 0 1 23.6 42A8.8 8.8 0 0 1 6 42Z',{s:c.m,w:3}));
o.push(P('M12 56H88V92H12Z M54 92V64H70V92Z M20 64H46V82H20Z',{f:c.a||c.m,r:true}));
return o;
},
sweet:function(c){
return[P('M30 50L8 30Q14 50 8 70Z M70 50L92 30Q86 50 92 70Z',{f:c.m}),P(circ(50,50,24),{f:c.m}),
P('M36 42Q50 32 64 42 M36 58Q50 68 64 58',{s:c.b,w:5})];
},
burst:function(c){
var R=[49,30,44,27,50,31,42,28,48,30,45,27],pts=[];
for(var i=0;i<12;i++){var a= -Math.PI/2+i*Math.PI/6+0.12;pts.push(50+Math.cos(a)*R[i],50+Math.sin(a)*R[i]);}
return[P(poly(pts),{f:c.m}),P(circ(50,50,13),{f:c.a||c.b})];
},
grain:function(c){
return[P('M24 8H76V80L50 94L24 80Z',{f:c.m}),
P('M37 14C33 36 41 58 37 82 M50 14C46 38 54 62 50 88 M63 14C59 36 67 58 63 82',{s:c.b,w:4})];
},
target:function(c){
return[P(circ(50,50,46)+circ(50,50,35),{f:c.m,r:true}),P(circ(50,50,25)+circ(50,50,15),{f:c.m,r:true}),
P(circ(50,50,9),{f:c.a||c.m})];
},
stumps:function(c){
return[P('M20 30H32V94H20Z M68 30H80V94H68Z',{f:c.m}),P('M44 30H56V94H44Z',{f:c.a||c.m}),
P('M18 20H49V26H18Z M51 20H82V26H51Z',{f:c.m})];
},
mallet:function(c){
return[G({x:50,y:50,r: -32},[P(rrect(-38,-40,76,34,9),{f:c.m}),P('M-6 -6H6V46H-6Z',{f:c.m}),
P('M-30 -32V-14 M30 -32V-14',{s:c.b,w:3})]),
P('M84 70L94 66 M80 82L92 84 M72 90L76 98',{s:c.a||c.m,w:4})];
},
six:function(c){
return[P('M62 6L28 50L44 56L78 12Z',{f:c.m}),
P('M24 50H76V94H24Z M40 64H60V80H40Z',{f:c.m,r:true}),
P('M28 50L44 56L40 64H24V50Z',{f:c.a||c.b,a:0.55})];
},
hailer:function(c){
return[P('M6 38H22L62 14V86L22 62H6Z',{f:c.m}),P('M24 62L30 80H40L35 62Z',{f:c.m}),
P('M72 36Q80 50 72 64 M83 26Q96 50 83 74',{s:c.m,w:7})];
},
g:function(c){
return[P(rrect(4,4,92,92,8),{f:c.m}),T('G',50,85,92,'L',c.b,64)];
},
hanger:function(c){
return[P('M50 38V30C50 24 60 23 60 15C60 8 52 5 45 10',{s:c.m,w:7}),
P('M50 38L10 72Q6 80 14 80H86Q94 80 90 72Z',{s:c.m,w:8})];
},
bolt:function(c){
return[P('M60 2L18 56H46L34 98L84 38H56L70 2Z',{f:c.m})];
},
rope:function(c){
var o=[P(circ(46,56,34),{s:c.m,w:14})],d='';
for(var i=0;i<16;i++){
var a=i*Math.PI/8,a2=a+0.28;
d+='M'+n1(46+Math.cos(a)*27)+' '+n1(56+Math.sin(a)*27)+'L'+n1(46+Math.cos(a2)*41)+' '+n1(56+Math.sin(a2)*41);
}
o.push(P(d,{s:c.b,w:3}));
o.push(P(circ(84,16,13),{f:c.a||c.m}),P('M76 10Q84 16 92 22',{s:c.b,w:2.5}));
return o;
},
crown:function(c){
return[P('M10 74L15 28L34 50L50 16L66 50L85 28L90 74Z',{f:c.m}),P('M10 80H90V93H10Z',{f:c.m}),
P(circ(15,26,6)+circ(50,14,6)+circ(85,26,6),{f:c.m}),
P(circ(30,86.5,3.2)+circ(50,86.5,3.2)+circ(70,86.5,3.2),{f:c.b})];
}
};


function inkOf(d){return d.ink||INK;}
var FAM={

oval:{
face:function(d){
var o=[P(ell(160,50,156,48),{f:d.bg,s:inkOf(d),w:4}),P(ell(160,50,147,39.5),{s:d.fg,w:2}),
P(circ(62,50,27),{f:d.fg}),M(d.mark,{m:d.bg,b:d.fg,a:d.ac===d.bg?d.fg:d.bg},44,32,36)];
var two=d.w2||d.sub;
o.push(T(d.w1,188,two?58:64,two?33:38,d.ft,d.fg,170));
if(d.w2)o.push(T(d.w2+(d.sub?' · '+d.sub:''),188,79,14,'C',d.fg,104));
else if(d.sub)o.push(T(d.sub,188,79,12,'C',d.fg,d.sub.length>10?110:56));
return o;
},
shape:function(w,h){return rrect(1.5,1.5,w-3,h-3,h/2-1.5);}
},

stamp:{
face:function(d){
var o=[G({x:160,y:50,r: -1.2},[P(rrect(-153,-45,306,90,7),{f:d.bg,s:inkOf(d),w:4}),
P(rrect(-144,-36,288,72,4),{s:d.fg,w:2,dash:[7,5]})]),
M(d.mark,{m:d.fg,b:d.bg,a:d.ac},24,22,56)];
var two=d.w2||d.sub;
o.push(T(d.w1,196,two?58:66,two?36:42,d.ft,d.fg,190));
if(d.w2)o.push(T(d.w2,196,80,17,'C',d.fg,84));
else if(d.sub)o.push(T(d.sub,196,79,12,'C',d.fg,d.sub.length>18?150:120));
return o;
},
shape:function(w,h){return rrect(2,2,w-4,h-4,4);}
},

band:{
face:function(d){
var o=[P('M0 8H294L318 50L294 92H0Z',{f:d.bg,s:inkOf(d),w:4}),P(rect(0,15,286,3.5)+rect(0,82,286,3.5),{f:d.ac}),
P(circ(50,50,30),{f:d.fg,s:inkOf(d),w:3}),M(d.mark,{m:d.bg,b:d.fg,a:d.ac},29,29,42)];
if(d.w2){
o.push(T(d.w1,168,66,42,d.ft,d.fg,150,{s:d.bg===CREAM?null:inkOf(d),sw:5}));
o.push(P(rrect(250,34,40,32,4),{f:d.fg}),T(d.w2,270,57,17,'C',d.bg,32));
}else o.push(T(d.w1,190,66,44,d.ft,d.fg,180,{s:d.bg===CREAM?null:inkOf(d),sw:5}));
return o;
},
shape:function(w,h){return'M2 2H'+n1(w-12)+'L'+n1(w-2)+' '+n1(h/2)+'L'+n1(w-12)+' '+n1(h-2)+'H2Z';}
},

stack:{
face:function(d){
var o=[P('M12 4H308L316 12V88L308 96H12L4 88V12Z',{f:d.bg,s:inkOf(d),w:4}),
P('M16 11H304L309 16V84L304 89H16L11 84V16Z',{s:d.ac,w:2}),
M(d.mark,{m:d.fg,b:d.bg,a:d.ac},22,20,60),P('M96 22V78',{s:d.ac,w:2})];
o.push(T(d.w1,202,47,34,d.ft,d.fg,188));
o.push(T(d.w2,202,81,31,d.ft,d.c2||d.ac,188,{s:d.s2||null,sw:4}));
return o;
},
shape:function(w,h){return'M8 2H'+n1(w-8)+'L'+n1(w-2)+' 8V'+n1(h-8)+'L'+n1(w-8)+' '+n1(h-2)+'H8L2 '+n1(h-8)+'V8Z';}
},

slant:{
face:function(d){
var o=[P('M28 4H318L292 96H2Z',{f:d.bg,s:inkOf(d),w:4}),
P('M270 10H282L260 90H248Z M290 10H300L278 90H268Z',{f:d.ac}),
G({x:50,y:50,k: -14},[M(d.mark,{m:d.fg,b:d.bg,a:d.ac},-30,-30,60)])];
o.push(T(d.w1,164,70,52,d.ft,d.fg,164,{s:inkOf(d),sw:6}));
return o;
},
shape:function(w,h){return'M'+n1(h*0.28)+' 2H'+n1(w-2)+'L'+n1(w-2-h*0.28)+' '+n1(h-2)+'H2Z';}
},

slab:{
face:function(d){
var o=[P('M0 0H298L320 50L298 100H0Z',{f:d.bg,s:inkOf(d),w:3}),P(rect(0,0,86,100),{f:d.fg}),
P('M86 7H294L312 50L294 93H86',{s:d.ac,w:2.5}),P('M86 13H290L305 50L290 87H86',{s:d.ac,w:1,a:0.6}),
M(d.mark,{m:d.bg,b:d.fg,a:d.bg},13,20,60)];
o.push(T(d.w1,192,d.sub?66:72,d.sub?50:56,d.ft,d.fg,184));
if(d.sub)o.push(T(d.sub,192,83,12,'C',d.ac===d.fg?d.fg:d.ac,d.sub.length>3?64:22));
return o;
},
shape:function(w,h){return'M2 2H'+n1(w-12)+'L'+n1(w-2)+' '+n1(h/2)+'L'+n1(w-12)+' '+n1(h-2)+'H2Z';}
}
};

function backArt(d){
var F=FAM[d.fam],o=[P(F.shape(320,96),{f:d.bg,s:inkOf(d),w:3})],word=d.word||(d.w1+(d.w2?' '+d.w2:''));
if(d.fam==='slab')o.push(P(rect(2,2,82,92),{f:d.fg}));
var onDisc=d.fam==='oval'||d.fam==='band',cm=d.fam==='slab'||onDisc?{m:d.bg,b:d.fg,a:d.ac===d.bg?d.fg:d.bg}:{m:d.fg,b:d.bg,a:d.ac};
if(onDisc)o.push(P(circ(46,48,30),{f:d.fg}));
o.push(M(d.mark,cm,onDisc?26:14,onDisc?28:18,onDisc?40:60));
o.push(T(word,202,66,46,d.ft==='S'?'S':d.ft,d.fg,206,{s:d.fam==='slant'?inkOf(d):null,sw:5}));
return o;
}
function logoArt(d){
var F=FAM[d.fam],o=[P(F.shape(160,40),{f:d.bg,s:inkOf(d),w:2.5})],word=d.word||(d.w1+(d.w2?' '+d.w2:''));
var onDisc=d.fam==='oval'||d.fam==='band',slab=d.fam==='slab';
if(slab)o.push(P(rect(2,2,36,36),{f:d.fg}));
if(onDisc)o.push(P(circ(22,20,14),{f:d.fg}));
var cm=slab||onDisc?{m:d.bg,b:d.fg,a:d.ac===d.bg?d.fg:d.bg}:{m:d.fg,b:d.bg,a:d.ac};
o.push(onDisc?M(d.mark,cm,12,10,20):M(d.mark,cm,d.fam==='slant'?12:7,7,26));
var x0=slab?42:onDisc?40:38,x1=d.fam==='band'||slab?146:152;
o.push(T(word,(x0+x1)/2,28,21,d.ft,d.fg,x1-x0));
return o;
}



function edgeArt(d){
var F=FAM[d.fam],o=[P(F.shape(480,40),{f:d.bg,s:inkOf(d),w:2.5})],word=d.word||(d.w1+(d.w2?' '+d.w2:''));
var onDisc=d.fam==='oval'||d.fam==='band',slab=d.fam==='slab',end=d.fam==='band'||slab?436:446;
var cm=slab||onDisc?{m:d.bg,b:d.fg,a:d.ac===d.bg?d.fg:d.bg}:{m:d.fg,b:d.bg,a:d.ac};
if(slab)o.push(P(rect(2,2,36,36),{f:d.fg}));
if(onDisc)o.push(P(circ(24,20,15),{f:d.fg}),P(circ(end+14,20,12),{f:d.fg}));
o.push(onDisc?M(d.mark,cm,13,9,22):M(d.mark,cm,d.fam==='slant'?12:7,7,26));
o.push(onDisc?M(d.mark,cm,end+5,11,18):M(d.mark,slab?{m:d.fg,b:d.bg,a:d.ac}:cm,end,9,22));
o.push(T(word,240,31,30,d.ft,d.fg,360,{s:d.fam==='slant'?inkOf(d):null,sw:4}));
return o;
}
var CACHE={};
function design(id){return Object.prototype.hasOwnProperty.call(D,id)?D[id]:null;}
function art(id,piece){
var d=design(id);
if(!d)return null;
var k=id+'|'+piece;
if(!CACHE[k]){
var dd={},x;
for(x in d)dd[x]=d[x];
dd.id=id;
CACHE[k]=(piece==='face'?FAM[d.fam].face(dd):piece==='back'?backArt(dd):piece==='edge'?edgeArt(dd):logoArt(dd)).filter(Boolean);
}
return CACHE[k];
}
var SIZE={face:[320,100],back:[320,96],edge:[480,40],logo:[160,40]};


function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function tfAttr(t){
var s='';
if(t.x||t.y)s+='translate('+n1(t.x||0)+' '+n1(t.y||0)+')';
if(t.r)s+=' rotate('+n1(t.r)+')';
if(t.k)s+=' skewX('+n1(t.k)+')';
if(t.s||t.sx||t.sy)s+=' scale('+(t.sx||t.s||1)+' '+(t.sy||t.s||1)+')';
return s.trim();
}
function svgOps(ops){
var s='';
ops.forEach(function(o){
if(!o)return;
if(o.k==='g'){s+='<g transform="'+tfAttr(o.t)+'">'+svgOps(o.ops)+'</g>';return;}
if(o.k==='p'){
s+='<path d="'+o.d+'" fill="'+(o.f||'none')+'"'+(o.r?' fill-rule="evenodd"':'')+
(o.s?' stroke="'+o.s+'" stroke-width="'+o.w+'" stroke-linejoin="round" stroke-linecap="round"'+(o.dash?' stroke-dasharray="'+o.dash.join(' ')+'"':''):'')+
(o.a<1?' opacity="'+o.a+'"':'')+'/>';
return;
}
var F=FONTS[o.ft]||FONTS.C;
s+='<text x="'+n1(o.x)+'" y="'+n1(o.y)+'" font-family="'+F.svg+'" font-weight="'+F.w+'"'+(F.it?' font-style="italic"':'')+
' font-size="'+o.z+'" fill="'+o.f+'" text-anchor="'+o.an+'" textLength="'+n1(o.w)+'" lengthAdjust="spacingAndGlyphs"'+
(o.s2?' stroke="'+o.s2+'" stroke-width="'+o.sw+'" stroke-linejoin="round" paint-order="stroke"':'')+'>'+esc(o.s)+'</text>';
});
return s;
}
function svgInner(id,piece){var a=art(id,piece);return a?svgOps(a):'';}
function svg(id,piece,opts){
opts=opts||{};
var a=art(id,piece||'logo'),sz=SIZE[piece||'logo'];
if(!a)return'';
return'<svg viewBox="0 0 '+sz[0]+' '+sz[1]+'" class="'+esc(opts.cls||'tc-batlogo')+'"'+
(opts.label?' role="img" aria-label="'+esc(opts.label)+'"':' aria-hidden="true"')+' focusable="false">'+svgOps(a)+'</svg>';
}


var PATHS={};
function path2d(d){
if(typeof Path2D!=='function')return null;
if(!PATHS[d])PATHS[d]=new Path2D(d);
return PATHS[d];
}
function fontOf(o){var F=FONTS[o.ft]||FONTS.C;return(F.it?'italic ':'')+F.w+' '+o.z+'px '+F.css;}
function paint(g,ops){
ops.forEach(function(o){
if(!o)return;
if(o.k==='g'){
var t=o.t;
g.save();
g.translate(t.x||0,t.y||0);
if(t.r)g.rotate(t.r*Math.PI/180);
if(t.k)g.transform(1,0,Math.tan(t.k*Math.PI/180),1,0,0);
if(t.s||t.sx||t.sy)g.scale(t.sx||t.s||1,t.sy||t.s||1);
paint(g,o.ops);
g.restore();
return;
}
if(o.k==='p'){
var p=path2d(o.d);
if(!p)return;
g.globalAlpha=o.a;
if(o.f){g.fillStyle=o.f;g.fill(p,o.r?'evenodd':'nonzero');}
if(o.s){
g.strokeStyle=o.s;g.lineWidth=o.w;g.lineJoin='round';g.lineCap='round';
if(g.setLineDash)g.setLineDash(o.dash||[]);
g.stroke(p);
if(o.dash&&g.setLineDash)g.setLineDash([]);
}
g.globalAlpha=1;
return;
}
g.font=fontOf(o);
g.textAlign=o.an==='middle'?'center':o.an==='end'?'right':'left';
g.textBaseline='alphabetic';
var tw=g.measureText(o.s).width||1;
g.save();
g.translate(o.x,o.y);
g.scale(o.w/tw,1);
if(o.s2){g.strokeStyle=o.s2;g.lineWidth=o.sw;g.lineJoin='round';g.strokeText(o.s,0,0);}
g.fillStyle=o.f;
g.fillText(o.s,0,0);
g.restore();
});
}



var ATLAS={w:512,h:512,face:[0,0,512,168],back:[0,172,512,160],edge:[16,336,480,56],logo:[176,396,160,48]};

function paintSticker(g,id,k){
if(!design(id))return false;
k=k||1;
g.clearRect(0,0,ATLAS.w*k,ATLAS.h*k);
['face','back','edge','logo'].forEach(function(piece){
var r=ATLAS[piece],sz=SIZE[piece];
g.save();
g.translate(r[0]*k,r[1]*k);
g.scale(r[2]*k/sz[0],r[3]*k/sz[1]);
paint(g,art(id,piece));
g.restore();
});
return true;
}
var FONT_PROBES=['400 40px "Lilita One"','800 40px "Barlow Condensed"','italic 800 40px "Barlow Condensed"'];
function fontsReady(){
var F=root.document&&root.document.fonts;
if(!F||typeof F.check!=='function')return true;
try{return FONT_PROBES.every(function(f){return F.check(f);});}catch(e){return true;}
}
var WAIT=null;
function whenFonts(cb){
var F=root.document&&root.document.fonts;
if(!F||typeof F.load!=='function')return;
if(!WAIT)WAIT=Promise.all(FONT_PROBES.map(function(f){return F.load(f).catch(function(){return null;});}));
WAIT.then(function(){try{cb();}catch(e){}},function(){});
}

TC.BatBrands={
IDS:IDS,ATLAS:ATLAS,SIZE:SIZE,MARKS:Object.keys(MARKS),
has:function(id){return!!design(id);},
design:design,art:art,svg:svg,svgInner:svgInner,paint:paint,paintSticker:paintSticker,
fontsReady:fontsReady,whenFonts:whenFonts
};
})(typeof window!=='undefined'?window:this);
