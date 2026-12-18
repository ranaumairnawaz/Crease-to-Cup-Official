



















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var INK='#0E1210',CREAM='#F4ECD8',NAVY='#14264A',GOLD='#F2C230',BALL='#B81E2A',FONT="Barlow Condensed, 'Arial Narrow', sans-serif";


function str(v){return v===undefined||v===null?'':String(v);}
function hash(s){
s=str(s);
var h=2166136261>>>0;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
}

function mix(h,k){
var x=(h^Math.imul(k+1,0x9E3779B1))>>>0;
x=Math.imul(x^(x>>>16),0x85EBCA6B)>>>0;
x=Math.imul(x^(x>>>13),0xC2B2AE35)>>>0;
return(x^(x>>>16))>>>0;
}
function n2(v){return String(Math.round(v*100)/100);}
function n1(v){return String(Math.round(v*10)/10);}
function esc(s){return str(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function hex6(c,fb){
c=str(c);
if(!/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c))return fb||null;
c=c.toUpperCase();
return c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c;
}
function rgb(c){var n=parseInt(c.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}
function toHex(r,g,b){
var f=function(v){v=Math.max(0,Math.min(255,Math.round(v)));return(v<16?'0':'')+v.toString(16);};
return('#'+f(r)+f(g)+f(b)).toUpperCase();
}
var LUM={};
function lum(c){
if(LUM[c]!==undefined)return LUM[c];
var p=rgb(c),f=function(x){x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);};
return(LUM[c]=0.2126*f(p[0])+0.7152*f(p[1])+0.0722*f(p[2]));
}
function contrast(a,b){var x=lum(a),y=lum(b);return(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
function mixC(a,b,t){var p=rgb(a),q=rgb(b);return toHex(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t);}
function shade(c,f){var p=rgb(c);return toHex(p[0]*f,p[1]*f,p[2]*f);}
function inkOn(c){return contrast(c,INK)>=contrast(c,CREAM)?INK:CREAM;}
function minC(c,list){var m=99;for(var i=0;i<list.length;i++)m=Math.min(m,contrast(c,list[i]));return m;}







var SHAPES={
heater:{d:'M20 2.2L37.2 7V21.6C37.2 32.6 29.6 39.8 20 43.8C10.4 39.8 2.8 32.6 2.8 21.6V7Z',cy:21},
flat:{d:'M5.6 3.2H34.4L37.2 6V24.4C37.2 34.4 29.6 40.6 20 43.8C10.4 40.6 2.8 34.4 2.8 24.4V6Z',cy:21.6},
seal:{d:'M2.4 23A17.6 17.6 0 1 1 37.6 23A17.6 17.6 0 1 1 2.4 23Z',ring:true,cy:23},
octagon:{d:'M13 4.4H27L36.8 14.6V31.4L27 41.6H13L3.2 31.4V14.6Z',cy:23}
};
var SHAPE_IDS=['heater','flat','seal','octagon'];



SHAPES.hexagon={d:'M20 2.4L37.6 12.6V33.4L20 43.6L2.4 33.4V12.6Z',cy:23};
SHAPES.diamond={d:'M20 1.8L38.6 23L20 44.2L1.4 23Z',cy:23,k:0.84};
SHAPES.star={d:starD(20,24.6,20.4,12.8,5),cy:25,k:0.78,tx:[11.4,28.6]};
var LEAGUE_SHAPE_IDS=['hexagon','diamond','star'];


var DIVISION_IDS=['chief','plain'];
function rect(x0,y0,x1,y1){return[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];}
var PIECES={
pale:[rect(20,-1,41,47)],
bend:[[[-1,-1],[41,-1],[41,47]]],
shine:[[[-1,-1],[41,-1],[41,8.6],[-1,20.6]]]
};

function polysOf(id){
var sh=SHAPES[id];
if(sh.poly)return sh.poly;
var pts=[],i,k;
if(sh.ring){
for(i=0;i<28;i++)pts.push([20+17.6*Math.cos(i*Math.PI/14),23+17.6*Math.sin(i*Math.PI/14)]);
return(sh.poly=[pts]);
}
var tok=sh.d.match(/[MLHVCZ]|-?\d*\.?\d+/g),cmd='M',x=0,y=0;
i=0;
while(i<tok.length){
if(/[MLHVCZ]/.test(tok[i])){cmd=tok[i++];if(cmd==='Z')continue;}
if(cmd==='M'||cmd==='L'){x= +tok[i++];y= +tok[i++];pts.push([x,y]);}
else if(cmd==='H'){x= +tok[i++];pts.push([x,y]);}
else if(cmd==='V'){y= +tok[i++];pts.push([x,y]);}
else if(cmd==='C'){
var x1= +tok[i++],y1= +tok[i++],x2= +tok[i++],y2= +tok[i++],x3= +tok[i++],y3= +tok[i++];
for(k=1;k<=6;k++){
var u=k/6,v=1-u;
pts.push([v*v*v*x+3*v*v*u*x1+3*v*u*u*x2+u*u*u*x3,v*v*v*y+3*v*v*u*y1+3*v*u*u*y2+u*u*u*y3]);
}
x=x3;y=y3;
}else i++;
}
return(sh.poly=[pts]);
}

function clipPoly(subject,clip){
var out=subject,n=clip.length,area=0,e,j;
for(e=0;e<n;e++)area+=clip[e][0]*clip[(e+1)%n][1]-clip[(e+1)%n][0]*clip[e][1];
var sg=area>0?1: -1;
for(e=0;e<n&&out.length;e++){
var A=clip[e],B=clip[(e+1)%n],inp=out;
out=[];
var ins=function(p){return sg*((B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]))>=0;};
var cut=function(p,q){
var den=(p[0]-q[0])*(A[1]-B[1])-(p[1]-q[1])*(A[0]-B[0]);
var t=((p[0]-A[0])*(A[1]-B[1])-(p[1]-A[1])*(A[0]-B[0]))/den;
return[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
};
for(j=0;j<inp.length;j++){
var P=inp[j],Q=inp[(j+inp.length-1)%inp.length];
if(ins(P)){if(!ins(Q))out.push(cut(Q,P));out.push(P);}
else if(ins(Q))out.push(cut(Q,P));
}
}
return out;
}
var CUT={};

function cutD(shape,name,band){
var key=shape+'|'+name+(band?band.join(','):''),d=CUT[key];
if(d!==undefined)return d;
d='';
var pieces=band?[rect(-1,band[0],41,band[1])]:PIECES[name];
polysOf(shape).forEach(function(sp){
pieces.forEach(function(pc){
var q=clipPoly(sp,pc);
if(q.length<3)return;
d+='M'+q.map(function(p){return n1(p[0])+' '+n1(p[1]);}).join('L')+'Z';
});
});
return(CUT[key]=d);
}



function dbl(d,f,w){
return'<path d="'+d+'" fill="none" stroke="'+INK+'" stroke-width="'+n2(w+2.4)+'" stroke-linecap="round" stroke-linejoin="round"/>'+
'<path d="'+d+'" fill="none" stroke="'+f+'" stroke-width="'+n2(w)+'" stroke-linecap="round" stroke-linejoin="round"/>';
}
var EMBLEMS={
bats:function(f,d){
var bat='<path d="M-0.95 -10.2H0.95V-3.4H2.4V7C2.4 9.4 1.4 10.2 0 10.2C-1.4 10.2 -2.4 9.4 -2.4 7V-3.4H-0.95Z" fill="'+f+'"/>'+
'<path d="M-0.95 -9.4H0.95" stroke="'+d+'" stroke-width="1.1"/>';
return'<g transform="rotate(38)">'+bat+'</g><g transform="rotate(-38)">'+bat+'</g>'+
'<circle cx="0" cy="-6.6" r="2.5" fill="'+BALL+'"/>';
},
ball:function(f,d,bg){
var c=contrast(BALL,bg)<1.6?CREAM:BALL,s=c===BALL?CREAM:BALL;
return'<circle r="8.2" fill="'+c+'"/>'+
'<path d="M-2.6 -7.6Q1.6 0 -2.6 7.6M0.6 -8Q4.8 0 0.6 8" fill="none" stroke="'+s+'" stroke-width="1.2"/>'+
'<path d="M-1 -7.2Q3.2 0 -1 7.2" fill="none" stroke="'+s+'" stroke-width="1.6" stroke-dasharray="0.9 1.3"/>';
},
stumps:function(f,d){
return'<path d="M-6.4 -6.2H-3.6V9.6H-6.4ZM-1.4 -6.2H1.4V9.6H-1.4ZM3.6 -6.2H6.4V9.6H3.6Z" fill="'+f+'"/>'+
'<path d="M-6.8 -9.4H-0.4V-7.6H-6.8ZM0.4 -9.4H6.8V-7.6H0.4Z" fill="'+f+'"/>';
},
crown:function(f,d){
return'<path d="M-9 -4.6L-4.4 0.4L0 -7.6L4.4 0.4L9 -4.6L7.4 5.4H-7.4Z" fill="'+f+'"/>'+
'<path d="M-7.6 5.4H7.6V8.8H-7.6Z" fill="'+f+'"/>'+
'<circle cx="-9" cy="-5" r="1.5" fill="'+f+'"/><circle cx="0" cy="-8.2" r="1.5" fill="'+f+'"/><circle cx="9" cy="-5" r="1.5" fill="'+f+'"/>'+
'<circle cx="0" cy="7.1" r="1" fill="'+d+'" stroke="none"/>';
},
star:function(f){return'<path d="'+starD(0,0.6,10,4.2,5)+'" fill="'+f+'"/>';},
sun:function(f){
var p='';
for(var i=0;i<8;i++){
var a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a),w=0.34;
p+='M'+n2(6.3*Math.cos(a-w))+' '+n2(6.3*Math.sin(a-w))+'L'+n2(10.2*c)+' '+n2(10.2*s)+'L'+n2(6.3*Math.cos(a+w))+' '+n2(6.3*Math.sin(a+w))+'Z';
}
return'<path d="'+p+'" fill="'+f+'"/><circle r="5.2" fill="'+f+'"/>';
},
wave:function(f){
return dbl('M-9.4 -3.2Q-7 -6.6 -4.7 -3.2T0 -3.2T4.7 -3.2T9.4 -3.2',f,2.6)+dbl('M-9.4 3.6Q-7 0.2 -4.7 3.6T0 3.6T4.7 3.6T9.4 3.6',f,2.6);
},
hill:function(f,d){
return'<path d="M-10 8L-3.4 -3.8L0 1.2L4 -7.6L10 8Z" fill="'+f+'"/>'+
'<path d="M4 -7.6L6.1 -3L4.6 -3.8L3.3 -2.4L2.1 -3.4Z" fill="'+d+'" stroke="none"/>';
},
leaf:function(f,d){
return'<path d="M-7.6 7.6C-8.6 -2.6 -1.6 -9.2 8.4 -8.4C8.6 1.4 2 8.6 -7.6 7.6Z" fill="'+f+'"/>'+
'<path d="M-7.6 7.6L3.6 -3.6M-3.4 3.4L-3.2 -2.2M0 0.2L4.6 0.4" fill="none" stroke="'+INK+'" stroke-width="1.1" stroke-linecap="round"/>';
},
tree:function(f,d){
return'<path d="M-1.5 3H1.5V9.6H-1.5Z" fill="'+d+'"/>'+
'<path d="M0 -9.6C4.6 -9.6 7.6 -6.4 7.4 -2.6C7.2 1.4 4.2 3.8 0 3.8C-4.2 3.8 -7.2 1.4 -7.4 -2.6C-7.6 -6.4 -4.6 -9.6 0 -9.6Z" fill="'+f+'"/>';
},
tower:function(f,d){
return'<path d="M-5.8 9.6V-4.6H-7.2V-9.6H-4.3V-7.4H-1.45V-9.6H1.45V-7.4H4.3V-9.6H7.2V-4.6H5.8V9.6Z" fill="'+f+'"/>'+
'<path d="M-2.2 9.6V4.6A2.2 2.2 0 0 1 2.2 4.6V9.6Z" fill="'+d+'" stroke="none"/>'+
'<path d="M-0.7 -3H0.7V0.6H-0.7Z" fill="'+d+'" stroke="none"/>';
},
anchor:function(f){
return'<circle cx="0" cy="-7.4" r="2.2" fill="none" stroke="'+INK+'" stroke-width="3.6"/><circle cx="0" cy="-7.4" r="2.2" fill="none" stroke="'+f+'" stroke-width="1.4"/>'+
'<path d="M-1.2 -5.2H1.2V7.2H-1.2ZM-5.4 -3.6H5.4V-1.4H-5.4Z" fill="'+f+'"/>'+
'<path d="M-8.6 1.2L-6.2 3.2Q-5.2 7 0 7.4Q5.2 7 6.2 3.2L8.6 1.2Q8 9.8 0 10Q-8 9.8 -8.6 1.2Z" fill="'+f+'"/>';
},
bird:function(f,d){
return'<path d="M-9.8 -0.6Q-5.8 -6.6 -0.6 -1.6Q1.6 -6.8 6.4 -6.6Q4.6 -4.6 4 -1.2Q8 -1.4 10 0.6Q6.6 1 4.4 3.4Q1.2 7.6 -4 6.6Q-7.6 5.6 -9.8 -0.6Z" fill="'+f+'"/>'+
'<circle cx="5.6" cy="-0.2" r="0.9" fill="'+INK+'" stroke="none"/>';
},
lighthouse:function(f,d){
return'<path d="M3 -6.2L10 -8.8V-3.2ZM-3 -6.2L-10 -8.8V-3.2Z" fill="'+GOLD+'" stroke="none" opacity=".9"/>'+
'<path d="M-3.6 9.6L-2.4 -3.4H2.4L3.6 9.6Z" fill="'+f+'"/>'+
'<path d="M-3.05 3.4H3.05L3.3 6.2H-3.3ZM-2.55 -1.2H2.55L2.75 1.4H-2.75Z" fill="'+d+'" stroke="none"/>'+
'<path d="M-2.8 -3.4V-7.4H2.8V-3.4Z" fill="'+GOLD+'"/><path d="M-3.6 -7.4L0 -10.4L3.6 -7.4Z" fill="'+f+'"/>';
},
bell:function(f,d){
return'<circle cx="0" cy="-8.6" r="1.6" fill="'+f+'"/>'+
'<path d="M-6.8 5.2C-6.8 -1.4 -5.6 -7.4 0 -7.4C5.6 -7.4 6.8 -1.4 6.8 5.2L8.4 7.4H-8.4Z" fill="'+f+'"/>'+
'<circle cx="0" cy="8.8" r="1.8" fill="'+f+'"/>'+
'<path d="M-4 -2.2C-3.6 -4.6 -2.6 -5.4 -1.4 -5.6" fill="none" stroke="'+d+'" stroke-width="1.1" stroke-linecap="round"/>';
},
teacup:function(f,d){
return dbl('M-4.6 -4.4Q-6 -6.4 -4.6 -8.2M-0.6 -4.4Q-2 -6.4 -0.6 -8.2',f,1.2)+
'<path d="M5 0C9.6 -0.6 9.6 5.6 4.4 5.4" fill="none" stroke="'+INK+'" stroke-width="3.8" stroke-linecap="round"/><path d="M5 0C9.6 -0.6 9.6 5.6 4.4 5.4" fill="none" stroke="'+f+'" stroke-width="1.4" stroke-linecap="round"/>'+
'<path d="M-8 -1.8H5.4V1.6C5.4 5.8 2.6 7.8 -1.3 7.8C-5.2 7.8 -8 5.8 -8 1.6Z" fill="'+f+'"/>'+
'<path d="M-10 8.2H7.4Q6.6 10 4.4 10H-7Q-9.2 10 -10 8.2Z" fill="'+f+'"/>'+
'<path d="M-6.2 0.2H3.6" stroke="'+d+'" stroke-width="1.1" stroke-linecap="round"/>';
},
key:function(f,d){
return'<path d="M-1.6 -1.3H9.6V1.3H8.6V4.6H6.4V1.3H5.2V3.6H3.2V1.3H-1.6Z" fill="'+f+'"/>'+
'<circle cx="-5" cy="0" r="4.4" fill="'+f+'"/><circle cx="-5" cy="0" r="1.6" fill="'+d+'" stroke="none"/>';
},
kite:function(f,d){
return dbl('M0 6.6Q-2.4 8 -0.6 9.2T-1.6 11',f,0.9)+
'<path d="M0 -10L6.8 -2.2L0 6.6L-6.8 -2.2Z" fill="'+f+'"/>'+
'<path d="M0 -10L6.8 -2.2L0 6.6Z" fill="'+d+'" fill-opacity=".38" stroke="none"/>';
},
lantern:function(f,d){
return'<circle cx="0" cy="-9" r="1.4" fill="none" stroke="'+INK+'" stroke-width="2.6"/><circle cx="0" cy="-9" r="1.4" fill="none" stroke="'+f+'" stroke-width="0.9"/>'+
'<path d="M-4.4 -4.6H4.4L5.4 5.2H-5.4Z" fill="'+GOLD+'"/>'+
'<path d="M-1.6 -4.2V4.8M1.6 -4.2V4.8" stroke="'+INK+'" stroke-width="0.9"/>'+
'<path d="M-5.2 -4.6L-3 -7.8H3L5.2 -4.6Z" fill="'+f+'"/><path d="M-6.2 5.2H6.2V7.8H-6.2Z" fill="'+f+'"/>';
},
umbrella:function(f,d){
return dbl('M0 1V7.2Q0 9.6 -2.4 9.6Q-4 9.6 -4 8',f,1.3)+
'<path d="M-9.6 1.2C-9.6 -5.2 -5 -8.8 0 -8.8C5 -8.8 9.6 -5.2 9.6 1.2C8 0 6.4 0 4.8 1.2C3.2 0 1.6 0 0 1.2C-1.6 0 -3.2 0 -4.8 1.2C-6.4 0 -8 0 -9.6 1.2Z" fill="'+f+'"/>'+
'<path d="M0 -8.6C-2 -6 -2.6 -2.6 -2.4 0.6M0 -8.6C2 -6 2.6 -2.6 2.4 0.6" fill="none" stroke="'+INK+'" stroke-width="0.9"/>';
},
cone:function(f,d){
return'<path d="M-2.6 -9H2.6L6.6 6.6H-6.6Z" fill="'+f+'"/>'+
'<path d="M-4.25 -2.2H4.25L5.1 1.6H-5.1Z" fill="'+d+'" stroke="none"/>'+
'<path d="M-9.4 6.6H9.4V9.6H-9.4Z" fill="'+f+'"/>';
},
stick:function(f){
return'<g transform="rotate(14)">'+dbl('M-1.2 9.2V-4.6C-1.2 -10 7.6 -10 7.6 -4.8V-3',f,2.8)+
'<path d="M-2.8 7.6H0.4V10.2H-2.8Z" fill="'+INK+'" stroke="none"/></g>';
},
book:function(f,d){
return'<path d="M0 -5.4C-3 -7.4 -7 -7.4 -9.8 -5.8V7.4C-7 6 -3 6 0 8C3 6 7 6 9.8 7.4V-5.8C7 -7.4 3 -7.4 0 -5.4Z" fill="'+f+'"/>'+
'<path d="M0 -5.4V8M-7.8 -2.6C-5.8 -3.4 -3.8 -3.4 -2 -2.4M-7.8 0.8C-5.8 0 -3.8 0 -2 1M2 -2.4C3.8 -3.4 5.8 -3.4 7.8 -2.6M2 1C3.8 0 5.8 0 7.8 0.8" fill="none" stroke="'+INK+'" stroke-width="1" stroke-linecap="round"/>';
},
scroll:function(f,d){
return'<g transform="rotate(-28)"><path d="M-8.4 -3H8.4A3 3 0 0 1 8.4 3H-8.4A3 3 0 0 1 -8.4 -3Z" fill="'+f+'"/>'+
'<path d="M-8.4 -3A3 3 0 0 1 -8.4 3" fill="none" stroke="'+INK+'" stroke-width="1"/>'+
'<path d="M-1.6 -3.4H1.6V3.4H-1.6Z" fill="'+BALL+'"/><path d="M-1 3.4L-2.6 8.2L-0.2 7.2ZM1 3.4L2.8 8L0.4 7.2Z" fill="'+BALL+'"/></g>';
}
};


function blob(cs,f,w){
var o='',i,c;
for(i=0;i<cs.length;i++){c=cs[i];o+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+n2(c[2]+(w||1.2)/2)+'" fill="'+INK+'" stroke="none"/>';}
for(i=0;i<cs.length;i++){c=cs[i];o+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="'+f+'" stroke="none"/>';}
return o;
}
var LOCAL_EMBLEMS={
palm:function(f,d){
return'<path d="M-1.2 9.8C-0.6 5 0 0 1.2 -3.8L3 -3.4C2 0.4 1.6 5 1.6 9.8Z" fill="'+d+'"/>'+
'<path d="M2.2 -4.2C-1 -8.4 -6 -8.6 -9.4 -5.6C-5.6 -6.4 -2.4 -5.6 2.2 -4.2ZM2.2 -4.2C-2.2 -4.6 -6.8 -2.2 -8.4 1.6C-5.2 -1.6 -1.4 -3.2 2.2 -4.2Z'+
'M2.2 -4.2C4.4 -8.8 8.4 -9.8 10 -7.4C7 -7.6 4.6 -6.4 2.2 -4.2ZM2.2 -4.2C6.4 -5.6 9.6 -3.4 9.8 0.4C7.8 -2.4 5.2 -3.6 2.2 -4.2Z'+
'M2.2 -4.2C1.4 -7.8 -0.4 -9.8 -3 -10.2C-1 -8.4 0.6 -6.4 2.2 -4.2Z" fill="'+f+'"/>'+
'<circle cx="0.9" cy="-2.6" r="1.2" fill="'+d+'"/><circle cx="3" cy="-2.4" r="1.1" fill="'+d+'"/>';
},
elephant:function(f,d){
return dbl('M-7.6 -2.4C-9.4 0.6 -9.8 4.4 -8.4 7.6',f,2.4)+
'<path d="M8.6 -2.6Q10.4 -0.6 9.8 2.6" fill="none" stroke="'+INK+'" stroke-width="1"/>'+
'<path d="M-5.6 -3.6C-5.6 -7 -3 -8.4 0.4 -8.4C5.6 -8.4 8.8 -6 8.8 -1.2V8.6H6V3.8H-2V8.6H-4.8V2.6C-5.4 1.6 -5.6 0 -5.6 -3.6Z" fill="'+f+'"/>'+
'<circle cx="-5.4" cy="-3.4" r="3.4" fill="'+f+'"/>'+
'<path d="M-3.4 -5.8C-0.4 -6.6 1.4 -3.8 0.4 -0.8C-0.8 0.8 -2.8 0.4 -3.6 -1Z" fill="'+d+'"/>'+
'<circle cx="-6.4" cy="-4.2" r="0.75" fill="'+INK+'" stroke="none"/>';
},
kiwi:function(f,d){
return'<path d="M0.6 6.6V9.6M4 6.6V9.6M-0.8 9.6H2M2.6 9.6H5.4" fill="none" stroke="'+INK+'" stroke-width="1.3" stroke-linecap="round"/>'+
dbl('M-7.6 -1.2C-8.8 1.4 -9.4 4.4 -9.8 7.6',d,1.5)+
'<circle cx="-5.2" cy="-1.8" r="2.7" fill="'+f+'"/>'+
'<path d="M8.6 0.8C8.6 5 5.2 7 0.8 7C-3.6 7 -5.6 4.4 -5.6 1.2C-5.6 -2.8 -2.8 -5.6 1.4 -5.6C5.6 -5.6 8.6 -3.2 8.6 0.8Z" fill="'+f+'"/>'+
'<circle cx="-5.8" cy="-2.4" r="0.7" fill="'+INK+'" stroke="none"/>';
},
sheep:function(f,d){
return'<path d="M-3.4 4V9.4M-0.6 4V9.4M3.6 4V9.4M6.2 4V9.4" fill="none" stroke="'+INK+'" stroke-width="1.6" stroke-linecap="round"/>'+
blob([[-3.2,-1.4,3.6],[0.8,-2.8,3.8],[4.8,-1,3.4],[2.4,1.8,3.6],[-1.6,2,3.4],[6.4,2,2.6]],f,2.4)+
'<ellipse cx="-7" cy="-1.2" rx="2.6" ry="3.2" fill="'+d+'"/><circle cx="-7.6" cy="-2" r="0.6" fill="'+INK+'" stroke="none"/>';
},
windmill:function(f,d){
var sail='<path d="M-1.5 -1.2H1.5V-7.6H-1.5Z" fill="'+f+'"/><path d="M0 -1.6V-7.2M-1.5 -4.4H1.5" stroke="'+d+'" stroke-width=".8"/>';
return'<path d="M-3.6 9.6L-2.4 -2.6H2.4L3.6 9.6Z" fill="'+f+'"/>'+
'<path d="M-1.1 9.6V6.6A1.1 1.1 0 0 1 1.1 6.6V9.6Z" fill="'+d+'" stroke="none"/>'+
'<path d="M-3 -2.6L0 -5.6L3 -2.6Z" fill="'+d+'"/>'+
'<g transform="translate(0 -3.6) rotate(45)">'+sail+'<g transform="rotate(90)">'+sail+'</g><g transform="rotate(180)">'+sail+'</g><g transform="rotate(270)">'+sail+'</g></g>'+
'<circle cx="0" cy="-3.6" r="1.2" fill="'+d+'"/>';
},
tulip:function(f,d){
return dbl('M0 1.4V9.6',d,1.3)+
'<path d="M0 8.6C-1 4.6 -4 3 -7.2 3.4C-6 6.8 -3.4 8.6 0 8.6Z" fill="'+d+'"/>'+
'<path d="M-5 -7.4L-2.4 -4.8L0 -9L2.4 -4.8L5 -7.4C5.6 -2 4 1.6 0 1.6C-4 1.6 -5.6 -2 -5 -7.4Z" fill="'+f+'"/>'+
'<path d="M0 -8.6V0.8" stroke="'+d+'" stroke-width=".8" stroke-opacity=".7"/>';
},
clover:function(f,d){
return dbl('M0.4 1Q1 5.6 3.4 9.4',f,1.7)+
blob([[0,-5.2,3.7],[-4.4,0.4,3.7],[4.4,0.4,3.7]],f,2.4)+
'<path d="M0 -1.4V-6.6M-1.2 -0.4L-5.6 1.4M1.2 -0.4L5.6 1.4" stroke="'+d+'" stroke-width=".9" stroke-linecap="round"/>';
},


baobab:function(f,d){
return'<path d="M-4.4 9.6C-5 6 -4.6 2 -3.2 -0.8L-7 -3L-10 -3L-10 -4.8L-7.4 -4.8L-8.6 -7.6L-6.8 -8.2L-4.8 -5.6L-3.4 -9L-1.6 -9L-1.4 -5.6'+
'L0 -9.6L1.8 -9.4L1.6 -5.6L4 -8.6L5.8 -8L4.8 -5.2L7.6 -6.8L9.2 -5.8L7.2 -4.2L10 -3.6L10 -2L6.6 -2L3.2 -0.8C4.6 2 5 6 4.4 9.6Z" fill="'+f+'"/>'+
'<path d="M-1.8 8.6C-2.4 5.8 -2.2 3.2 -1.2 1.2" fill="none" stroke="'+d+'" stroke-width="1.1" stroke-linecap="round"/>';
},

quiver:function(f,d){
var t='';
[[-6,-5.4],[0,-7.4],[6,-5.4]].forEach(function(p){t+='<path d="'+starD(p[0],p[1],3.9,2,7)+'" fill="'+f+'"/>';});
return dbl('M0 1.2L-4 -2.4L-6 -5.4M0 1.2V-7.4M0 1.2L4 -2.4L6 -5.4',d,2)+t+
'<path d="M-2.8 9.6C-2 6 -1.8 3 -2.2 0.4H2.2C1.8 3 2 6 2.8 9.6Z" fill="'+d+'"/>';
},
windpump:function(f,d){
var sp='';
for(var i=0;i<8;i++){var a=i*Math.PI/4;sp+='M'+n2(1.3*Math.cos(a))+' '+n2(-5.4+1.3*Math.sin(a))+'L'+n2(4.6*Math.cos(a))+' '+n2(-5.4+4.6*Math.sin(a));}
return dbl('M-4 9.6L-0.8 -1.6M4 9.6L0.8 -1.6M-2.8 5.4H2.8M-1.8 1.8H1.8',f,1.1)+
'<path d="M1 -6.2H6.6V-8.6L9.8 -8.6V-2.6L6.6 -2.6V-4.6H1Z" fill="'+f+'"/>'+
'<circle cx="0" cy="-5.4" r="4.8" fill="'+f+'"/><path d="'+sp+'" stroke="'+d+'" stroke-width="1"/>'+
'<circle cx="0" cy="-5.4" r="1.3" fill="'+d+'"/>';
},


mesa:function(f,d){
return'<path d="M-10 7.6L-7.4 -1.2L-6.4 -3.4H6.6L7.6 -1.4L10 7.6Z" fill="'+f+'"/>'+
'<path d="M-8.4 2.6H8.6" stroke="'+d+'" stroke-width="1.1" stroke-linecap="round"/>'+
'<path d="M-6.8 -3.2L-6.2 -5.2H6.4L7 -3.2C6 -2.2 5.2 -3.4 4.2 -2.4C3.2 -3.4 2 -2.2 1 -3C0 -2.2 -1.2 -3.4 -2.2 -2.4C-3.2 -3.4 -4.2 -2.2 -5.2 -3C-5.8 -2.4 -6.4 -2.6 -6.8 -3.2Z" fill="'+CREAM+'"/>';
},
acorn:function(f,d){
return dbl('M0 -6.4Q0.4 -8.8 2.4 -9.8',d,1.2)+
'<path d="M-4.6 -0.8C-4.6 5 -2.4 9 0 9.8C2.4 9 4.6 5 4.6 -0.8Z" fill="'+f+'"/>'+
'<path d="M-6.2 -0.4C-6.4 -4.4 -3.6 -6.6 0 -6.6C3.6 -6.6 6.4 -4.4 6.2 -0.4Z" fill="'+d+'"/>'+
'<path d="M-3.8 -4.6L-1.4 -1M0.2 -5.8L2.8 -1.2M3.4 -4.8L4.8 -2.6M-5.2 -2.2L-4.4 -0.8" stroke="'+INK+'" stroke-width=".7" stroke-opacity=".5"/>'+
'<path d="M-2.6 2C-2.4 4.4 -1.6 6 -0.6 7" fill="none" stroke="'+CREAM+'" stroke-width=".9" stroke-opacity=".6" stroke-linecap="round"/>';
},
mango:function(f,d){
return'<path d="M1.4 -7C2.6 -9.6 6 -10.4 8.6 -9C7 -6.8 4.2 -6.2 1.4 -7Z" fill="'+d+'"/>'+
'<path d="M-6.4 2C-7.4 -3.6 -3.4 -7.4 1.4 -7C6.4 -6.6 8.4 -1.8 7.4 2.8C6.4 7.6 1.4 9.8 -2.2 8C-4.8 6.8 -5.2 4.4 -6.4 2Z" fill="'+f+'"/>'+
'<path d="M-3.8 -1.6C-3.2 -3.8 -1.4 -4.8 0.6 -4.8" fill="none" stroke="'+CREAM+'" stroke-width="1" stroke-opacity=".7" stroke-linecap="round"/>';
},
feather:function(f,d){
return dbl('M-7 9.8C-3.4 3.4 -0.4 -1.8 4.4 -6',d,0.9)+
'<path d="M4.6 -9.8C9.8 -8.2 9.6 -1.6 5 1.2C2.4 2.8 -0.6 4 -2.8 6C-1.8 1.8 -0.6 -1.6 1 -4.4C1.8 -6.6 2.8 -8.6 4.6 -9.8Z" fill="'+f+'"/>'+
'<ellipse cx="5" cy="-4.2" rx="2.7" ry="2" transform="rotate(-40 5 -4.2)" fill="'+d+'"/>'+
'<circle cx="5" cy="-4.2" r="1.1" fill="'+GOLD+'" stroke="none"/><circle cx="5" cy="-4.2" r="0.5" fill="'+NAVY+'" stroke="none"/>';
},
surfboard:function(f,d){
return'<g transform="rotate(32)"><path d="M0 -10.6C3.4 -6.8 3.8 3 2.2 8.6C1.4 10.2 -1.4 10.2 -2.2 8.6C-3.8 3 -3.4 -6.8 0 -10.6Z" fill="'+f+'"/>'+
'<path d="M0 -9V8.8" stroke="'+d+'" stroke-width="1.2"/><path d="M-0.9 6.4L0 9.4L0.9 6.4Z" fill="'+d+'" stroke="none"/></g>';
},
southern:function(f){

return'<path d="'+starD(0,-6,4.2,1.8,5)+starD(0.6,6,4.6,2,5)+starD(-6.4,0,3.8,1.6,5)+starD(6.4,-1,3.5,1.5,5)+'" fill="'+f+'"/>';
},
steelpan:function(f,d){
return dbl('M-7.4 -10L-2.4 -6.4M7.4 -10L2.4 -6.4',d,0.9)+
'<path d="M-8.6 -2.4V5.6C-8.6 8 -4.8 9.6 0 9.6C4.8 9.6 8.6 8 8.6 5.6V-2.4Z" fill="'+d+'"/>'+
'<path d="M-8.6 2.8C-4 5 4 5 8.6 2.8" fill="none" stroke="'+INK+'" stroke-width=".8"/>'+
'<ellipse cx="0" cy="-2.4" rx="8.6" ry="3.8" fill="'+f+'"/>'+
'<path d="M-6 -2.6a2 1 0 1 0 4 0a2 1 0 1 0 -4 0M-2 -4.4a2 .9 0 1 0 4 0a2 .9 0 1 0 -4 0M2 -2.6a2 1 0 1 0 4 0a2 1 0 1 0 -4 0M-2.2 -0.6a2.2 1 0 1 0 4.4 0a2.2 1 0 1 0 -4.4 0" fill="'+d+'" fill-opacity=".55" stroke="none"/>'+
'<circle cx="-2.4" cy="-6.4" r="1.1" fill="'+f+'"/><circle cx="2.4" cy="-6.4" r="1.1" fill="'+f+'"/>';
},
boat:function(f,d){
return dbl('M0 2.4V-9.8',d,1)+
'<path d="M0.8 -9.2C5.6 -7.2 7.8 -3 7.6 1H0.8Z" fill="'+f+'"/>'+
'<path d="M-0.8 -7.8C-3.8 -5.6 -5.2 -2.2 -5 1H-0.8Z" fill="'+f+'"/>'+
'<path d="M-10.2 1.4C-8.8 1.8 -7.4 2.2 -6 2.2H6C7.4 2.2 8.8 1.8 10.2 1.4C9 6.4 5.4 8.4 0 8.4C-5.4 8.4 -9 6.4 -10.2 1.4Z" fill="'+d+'"/>'+
'<path d="M-6.4 5.2H6.4" stroke="'+f+'" stroke-width="1"/>';
},
pomegranate:function(f,d){
return'<path d="M3 -6C5 -8.6 8 -8.8 9.6 -7.2C7.6 -5.4 5.2 -5.2 3 -6Z" fill="'+d+'"/>'+
'<path d="M-2.8 -5L-3.6 -8.8L-1.4 -7.2L0 -9.8L1.4 -7.2L3.6 -8.8L2.8 -5Z" fill="'+f+'"/>'+
'<circle cx="0" cy="1.8" r="7.6" fill="'+f+'"/>'+
'<path d="M-4.4 -1.6C-3.6 -3.6 -1.8 -4.6 0 -4.8" fill="none" stroke="'+CREAM+'" stroke-width="1" stroke-opacity=".65" stroke-linecap="round"/>'+
'<path d="M0 -4.8V-3.4" stroke="'+d+'" stroke-width="1"/>';
},
rocks:function(f,d){
return'<path d="M-9 9.6C-9.6 5.4 -6 3 -1 3.2C4.2 3.4 8.8 5.2 8.4 9.6Z" fill="'+f+'"/>'+
'<path d="M-4.6 2.8C-5.6 0.4 -4.4 -3.4 0.6 -3.6C5.4 -3.8 6.6 -0.6 5.6 1.8C4.8 3.6 -3.4 4.6 -4.6 2.8Z" fill="'+d+'"/>'+
'<path d="M-3.6 -4.2C-4.6 -6.8 -2.6 -9.6 0.2 -9.6C3 -9.6 4.2 -7.2 3.2 -4.8C2.4 -3.2 -2.8 -2.8 -3.6 -4.2Z" fill="'+f+'"/>';
},
antlers:function(f,d){
return dbl('M-2 -2.6C-4.6 -4.2 -6.4 -6.8 -6.8 -9.8M-5.6 -5.8L-9.2 -7M-6.4 -8L-4.6 -10.2M2 -2.6C4.6 -4.2 6.4 -6.8 6.8 -9.8M5.6 -5.8L9.2 -7M6.4 -8L4.6 -10.2',d,1.5)+
'<path d="M-3.2 -2.4L-7.4 -1L-3 0.6ZM3.2 -2.4L7.4 -1L3 0.6Z" fill="'+f+'"/>'+
'<path d="M-3.4 -3.6C-2.4 -4.6 2.4 -4.6 3.4 -3.6L2.4 4.6C1.8 7.8 1 9.6 0 9.6C-1 9.6 -1.8 7.8 -2.4 4.6Z" fill="'+f+'"/>'+
'<circle cx="0" cy="8.2" r="1.1" fill="'+INK+'" stroke="none"/><circle cx="-1.6" cy="-0.6" r="0.6" fill="'+INK+'" stroke="none"/><circle cx="1.6" cy="-0.6" r="0.6" fill="'+INK+'" stroke="none"/>';
},
cactus:function(f,d){
return'<path d="M-1.9 0.6H-4.6C-6.6 0.6 -7.4 -0.6 -7.4 -2.4V-5.4C-7.4 -7 -4.8 -7 -4.8 -5.4V-2H-1.9Z" fill="'+f+'"/>'+
'<path d="M1.9 3.4H4.6C6.6 3.4 7.4 2.2 7.4 0.4V-3C7.4 -4.6 4.8 -4.6 4.8 -3V0.8H1.9Z" fill="'+f+'"/>'+
'<path d="M-2.1 9.6V-7.6C-2.1 -10.4 2.1 -10.4 2.1 -7.6V9.6Z" fill="'+f+'"/>'+
'<path d="M0 -8.4V8.6" stroke="'+d+'" stroke-width=".9"/><path d="M-6.8 9.6H6.8" stroke="'+INK+'" stroke-width="1.4" stroke-linecap="round"/>';
}
};
Object.keys(LOCAL_EMBLEMS).forEach(function(k){EMBLEMS[k]=LOCAL_EMBLEMS[k];});






function ringD(cx,cy,r){return'M'+n2(cx-r)+' '+n2(cy)+'a'+n2(r)+' '+n2(r)+' 0 1 0 '+n2(2*r)+' 0a'+n2(r)+' '+n2(r)+' 0 1 0 '+n2(-2*r)+' 0Z';}
function wheel(cx,cy,r,f,d){return dbl(ringD(cx,cy,r),f,1.5)+'<circle cx="'+n2(cx)+'" cy="'+n2(cy)+'" r="'+n2(Math.max(0.9,r*0.28))+'" fill="'+d+'"/>';}
function cloud(f,dy){return blob([[-5.8,-1+dy,3.2],[-1.6,-4+dy,4.4],[3.6,-3.2+dy,3.8],[6.6,-0.4+dy,2.8],[0.6,-0.2+dy,3.8],[-3,0+dy,3.2]],f,2.4);}

function sector(a0,a1,R,r){
var p=function(a,rr){a=a*Math.PI/180;return n2(rr*Math.cos(a))+' '+n2(rr*Math.sin(a));};
return'M'+p(a0,R)+'A'+R+' '+R+' 0 0 1 '+p(a1,R)+'L'+p(a1,r)+'A'+r+' '+r+' 0 0 0 '+p(a0,r)+'Z';
}
function solid(f,d){return f===d;}

function lightOf(f,d){return solid(f,d)?f:lum(f)>0.5?d:CREAM;}
var LEAGUE_EMBLEMS={
dice:function(f){
var pips=function(x,y,s,pts){
var o='';
pts.forEach(function(p){o+='<circle cx="'+n2(x+p[0]*s)+'" cy="'+n2(y+p[1]*s)+'" r="'+n2(s*0.48)+'" fill="'+INK+'" stroke="none"/>';});
return o;
};
return'<g transform="rotate(16 4.4 -4.4)"><rect x="0" y="-8.8" width="8.8" height="8.8" rx="1.8" fill="'+f+'"/>'+pips(4.4,-4.4,2.3,[[-1,-1],[0,0],[1,1]])+'</g>'+
'<g transform="rotate(-12 -3 3.4)"><rect x="-8.4" y="-2" width="10.8" height="10.8" rx="2" fill="'+f+'"/>'+pips(-3,3.4,2.7,[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]])+'</g>';
},
alarm:function(f,d){
return'<circle cx="-5.4" cy="-6" r="3" fill="'+f+'"/><circle cx="5.4" cy="-6" r="3" fill="'+f+'"/>'+
dbl('M-4.2 6.8L-6.2 9.6M4.2 6.8L6.2 9.6',f,1.6)+
'<circle cx="0" cy="1.4" r="7.4" fill="'+f+'"/><circle cx="0" cy="1.4" r="5.3" fill="'+lightOf(f,d)+'" stroke="none"/>'+
'<path d="M0 1.4V-2.6M0 1.4L3 3.2" fill="none" stroke="'+INK+'" stroke-width="1.4" stroke-linecap="round"/>'+
'<circle cx="0" cy="-7.4" r="1.3" fill="'+f+'"/>';
},
tumbler:function(f,d){
return dbl('M-1.8 -6.6Q-3.4 -8.2 -1.8 -9.8M1.8 -6.6Q0.2 -8.2 1.8 -9.8',f,1.1)+
'<path d="M-4.8 -5.4H4.8L3.8 5H-3.8Z" fill="'+f+'"/>'+
'<path d="M-4.55 -3.2H4.55" stroke="'+d+'" stroke-width="1.2"/>'+
'<path d="M-9.6 2.6H9.6L7.8 8.2Q7.4 9.6 5.8 9.6H-5.8Q-7.4 9.6 -7.8 8.2Z" fill="'+f+'"/>'+
'<path d="M-8.6 5H8.6" stroke="'+d+'" stroke-width="1"/>';
},
owl:function(f,d){
return'<path d="M-6.8 -3.4L-7.8 -9.8L-3.2 -6.4ZM6.8 -3.4L7.8 -9.8L3.2 -6.4Z" fill="'+f+'"/>'+
'<path d="M0 -7.2C6 -7.2 7.8 -2.2 7.6 2.6C7.4 7.4 4 9.8 0 9.8C-4 9.8 -7.4 7.4 -7.6 2.6C-7.8 -2.2 -6 -7.2 0 -7.2Z" fill="'+f+'"/>'+
'<path d="M-3.4 4.6l1.2 1.2 1.2-1.2M1 4.6l1.2 1.2 1.2-1.2M-1.2 7.2l1.2 1.2 1.2-1.2" fill="none" stroke="'+d+'" stroke-width=".9" stroke-linecap="round"/>'+
'<circle cx="-3.1" cy="-1.6" r="3" fill="'+GOLD+'" stroke="'+INK+'" stroke-width="1.1"/><circle cx="3.1" cy="-1.6" r="3" fill="'+GOLD+'" stroke="'+INK+'" stroke-width="1.1"/>'+
'<circle cx="-3.1" cy="-1.6" r="1.4" fill="'+INK+'" stroke="none"/><circle cx="3.1" cy="-1.6" r="1.4" fill="'+INK+'" stroke="none"/>'+
'<path d="M-1.1 1.4H1.1L0 3.6Z" fill="'+GOLD+'" stroke="'+INK+'" stroke-width=".7"/>';
},
shades:function(f){
var lens='M-9.8 -3.6H-1.2L-1.6 1.4Q-2.2 5.2 -5.6 5.2Q-9.2 5.2 -9.6 1.2ZM9.8 -3.6H1.2L1.6 1.4Q2.2 5.2 5.6 5.2Q9.2 5.2 9.6 1.2Z';
var glass='M-8.4 -2.3H-2.6L-2.9 1.2Q-3.4 3.8 -5.6 3.8Q-8 3.8 -8.3 1ZM8.4 -2.3H2.6L2.9 1.2Q3.4 3.8 5.6 3.8Q8 3.8 8.3 1Z';
return dbl('M-1.6 -2.4Q0 -4 1.6 -2.4',f,1.8)+'<path d="'+lens+'" fill="'+f+'"/>'+
'<path d="'+glass+'" fill="'+INK+'" stroke="none"/>'+
'<path d="M-7.2 -1.2L-5.6 -1.4M6 -1.4L7.4 -1.2" stroke="'+CREAM+'" stroke-width="1" stroke-opacity=".75" stroke-linecap="round"/>';
},
cooler:function(f,d){
return dbl('M5 -6.4Q7.4 -7.6 9.8 -6.4M5 -2.4Q7.4 -3.6 9.8 -2.4M5 1.6Q7.4 0.4 9.8 1.6',f,1.1)+
'<path d="M-8.8 7.6V9.6M2.2 7.6V9.6" stroke="'+INK+'" stroke-width="2.2"/>'+
'<rect x="-9.6" y="-9.4" width="13.6" height="17" rx="1.6" fill="'+f+'"/>'+
'<path d="M-7.6 -6.8H2M-7.6 -4.4H2M-7.6 -2H2" stroke="'+INK+'" stroke-width="1.1"/>'+
'<circle cx="-2.8" cy="3.4" r="2.8" fill="'+d+'" stroke="'+INK+'" stroke-width=".8"/><path d="M-2.8 1V5.8M-5.2 3.4H-0.4" stroke="'+INK+'" stroke-width=".7"/>';
},
tophat:function(f,d){
return'<g transform="rotate(-10)"><path d="M-9.6 4.6Q-9.6 2.6 -6.4 2.8Q0 3.4 6.4 2.8Q9.6 2.6 9.6 4.6Q9.6 7.4 0 7.6Q-9.6 7.4 -9.6 4.6Z" fill="'+f+'"/>'+
'<path d="M-5.6 -8.6Q0 -9.6 5.6 -8.6L5 4Q0 5 -5 4Z" fill="'+f+'"/>'+
'<path d="M-5.25 0.2Q0 1 5.25 0.2L5.12 2.8Q0 3.6 -5.12 2.8Z" fill="'+d+'" stroke="none"/></g>';
},
flyover:function(f,d){
return'<path d="M-5.8 -1.6H-3.6V9.4H-5.8ZM3.6 -1.6H5.8V9.4H3.6Z" fill="'+f+'"/>'+
'<path d="M-10 0.6Q0 -9.4 10 0.6V3.6Q0 -5.8 -10 3.6Z" fill="'+f+'"/>'+
'<path d="M-7.6 -0.4Q0 -6.6 7.6 -0.4" fill="none" stroke="'+d+'" stroke-width=".9" stroke-dasharray="1.4 1.2"/>'+
'<path d="M-10 8H10V9.8H-10Z" fill="'+f+'"/>';
},
grill:function(f,d){
return dbl('M-4.8 3.6L-7.2 9.6M4.8 3.6L7.2 9.6M0 4.8V9.6',f,1.4)+
'<path d="M-8.4 -1.2H8.4Q8.4 5.8 0 5.8Q-8.4 5.8 -8.4 -1.2Z" fill="'+f+'"/>'+
'<path d="M-8 -2.2Q-8 -6.6 0 -6.6Q8 -6.6 8 -2.2Z" fill="'+f+'"/>'+
'<path d="M-1.6 -6.6V-7.8H1.6V-6.6" fill="none" stroke="'+INK+'" stroke-width="1.1"/>'+
'<path d="M-8.2 -1.7H8.2" stroke="'+d+'" stroke-width="1"/>'+
dbl('M-4.4 -7.4Q-5.6 -8.6 -4.4 -10M4.4 -7.4Q3.2 -8.6 4.4 -10',f,1);
},
drum:function(f,d){
return'<path d="M-8.4 -2.6V5.6C-8.4 8.6 8.4 8.6 8.4 5.6V-2.6Z" fill="'+f+'"/>'+
'<path d="M-8.4 0.6L-5.6 6.4L-2.8 0.8L0 7L2.8 0.8L5.6 6.4L8.4 0.6" fill="none" stroke="'+INK+'" stroke-width=".9"/>'+
'<ellipse cx="0" cy="-2.6" rx="8.4" ry="3.2" fill="'+lightOf(f,d)+'"/>'+
dbl('M-8.6 -9.8L-1.8 -3.4M8.6 -9.8L1.8 -3.4',solid(f,d)?f:d,1.2);
},
thermo:function(f){
return dbl('M-6.8 -8.4V-1.6M-8.8 -3.8L-6.8 -1.4L-4.8 -3.8',f,1.5)+
'<path d="M-0.4 1.4V-8.2A2.4 2.4 0 0 1 4.4 -8.2V1.4A4.2 4.2 0 1 1 -0.4 1.4Z" fill="'+f+'"/>'+
'<path d="M1 -1.8H3V4H1Z" fill="'+BALL+'" stroke="none"/><circle cx="2" cy="4.85" r="2.6" fill="'+BALL+'" stroke="none"/>'+
'<path d="M5.6 -7.2H7.8M5.6 -4.6H7.2M5.6 -2H7.8" stroke="'+INK+'" stroke-width="1" stroke-linecap="round"/>';
},
hourglass:function(f,d){
var s=solid(f,d),g=s?f:CREAM,sand=s?f:GOLD;
return'<path d="M-5.6 -7.8H5.6Q5.6 -2.6 1.2 0Q5.6 2.6 5.6 7.8H-5.6Q-5.6 2.6 -1.2 0Q-5.6 -2.6 -5.6 -7.8Z" fill="'+g+'"/>'+
(s?'':'<path d="M-3.6 -4.4H3.6Q2.4 -1.6 0 -0.6Q-2.4 -1.6 -3.6 -4.4ZM-4.6 7.8Q-2 3.2 0 2.8Q2 3.2 4.6 7.8Z" fill="'+sand+'" stroke="none"/><path d="M0 -0.6V3" stroke="'+sand+'" stroke-width=".7"/>')+
'<rect x="-7.8" y="-10" width="15.6" height="2.6" rx="1" fill="'+f+'"/><rect x="-7.8" y="7.4" width="15.6" height="2.6" rx="1" fill="'+f+'"/>';
},
drop:function(f){
return'<path d="M-1.6 -9.6C1 -5.6 5.6 -1.6 5.6 3C5.6 7 2.6 9.8 -1.6 9.8C-5.8 9.8 -8.8 7 -8.8 3C-8.8 -1.6 -4.2 -5.6 -1.6 -9.6Z" fill="'+f+'"/>'+
'<path d="M7 -8.6C8.2 -6.8 9.8 -5.4 9.8 -3.6C9.8 -2 8.6 -1 7 -1C5.4 -1 4.2 -2 4.2 -3.6C4.2 -5.4 5.8 -6.8 7 -8.6Z" fill="'+f+'"/>'+
'<path d="M-5.6 3.4C-5.6 0.8 -4.4 -1 -3.4 -2" fill="none" stroke="'+CREAM+'" stroke-width="1.2" stroke-opacity=".7" stroke-linecap="round"/>';
},
wateringcan:function(f,d){
return dbl('M-6.4 -2.2Q-6.8 -8.6 -1.4 -8.6Q3.4 -8.6 3.4 -2.2',f,1.8)+
'<path d="M3 2.4L8.4 -5.4L9.8 -4.4L4.4 6Z" fill="'+f+'"/>'+
'<path d="M7.4 -7.8L10.2 -5.4L8.2 -3Z" fill="'+d+'"/>'+
'<path d="M-8.4 -2.6H4.6V7.8Q4.6 9.6 2.8 9.6H-6.6Q-8.4 9.6 -8.4 7.8Z" fill="'+f+'"/>'+
'<path d="M-8.4 1.6H4.6" stroke="'+d+'" stroke-width="1"/>';
},
haze:function(f){
return dbl('M-5.6 5.6Q-8 3 -5.6 0.4T-5.6 -4.8T-5.6 -9.6',f,2.4)+dbl('M0 5.6Q-2.4 3 0 0.4T0 -4.8T0 -9.6',f,2.4)+dbl('M5.6 5.6Q3.2 3 5.6 0.4T5.6 -4.8T5.6 -9.6',f,2.4)+
'<path d="M-9.6 7.2H9.6V9.8H-9.6Z" fill="'+f+'"/>';
},
hail:function(f,d){
var ice=lightOf(f,d);
return cloud(f,-2.6)+'<circle cx="-4.6" cy="5" r="2.1" fill="'+ice+'"/><circle cx="0.8" cy="7.8" r="2.1" fill="'+ice+'"/><circle cx="5.6" cy="4.6" r="1.9" fill="'+ice+'"/>';
},
raincloud:function(f){
return dbl('M-4.6 4L-6.2 8.6M0.4 4L-1.2 8.6M5.4 4L3.8 8.6',f,1.5)+cloud(f,-2.6);
},
trafficlight:function(f,d){
var s=solid(f,d),c=s?[f,f,f]:[BALL,GOLD,'#2E9E4A'],o='';
[-5.6,-1.2,3.2].forEach(function(y,i){o+='<circle cx="0" cy="'+y+'" r="2.3" fill="'+c[i]+'" stroke="'+INK+'" stroke-width=".9"/>';});
return'<path d="M-1.3 6.6H1.3V10H-1.3Z" fill="'+f+'"/>'+'<rect x="-5" y="-9.8" width="10" height="17" rx="2.4" fill="'+f+'"/>'+o;
},
caterpillar:function(f,d){
var o='<path d="M-8.4 4.4V7.4M-4.6 3V6.2M-0.8 3.8V7M3 2.4V5.6" stroke="'+INK+'" stroke-width="1.3" stroke-linecap="round"/>'+dbl('M5.6 -4.8L4.4 -8.6M8 -4.2L9.6 -7.8',f,0.9);
[[-7.8,2.6,2.6],[-4.4,1,2.9],[-0.8,1.8,2.9],[2.8,0.2,3],[6.6,-1.8,3.3]].forEach(function(c){o+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="'+f+'"/>';});
return o+'<circle cx="7.6" cy="-2.6" r=".9" fill="'+INK+'" stroke="none"/>';
},
shrimp:function(f,d){
var P=[],Q=[],seg='',A=200,B=460,N=13,i;
for(i=0;i<=N;i++){
var t=i/N,a=(A+(B-A)*t)*Math.PI/180,ri=3+3.4*t,ro=8.6-0.6*t;
P.push([1+ro*Math.cos(a),0.6+ro*Math.sin(a)]);Q.push([1+ri*Math.cos(a),0.6+ri*Math.sin(a)]);
if(i>1&&i<N&&i%2===1)seg+='M'+n2(Q[i][0])+' '+n2(Q[i][1])+'L'+n2(P[i][0])+' '+n2(P[i][1]);
}
var pt=function(p){return n2(p[0])+' '+n2(p[1]);};
var body='M'+P.map(pt).join('L')+'L'+Q.slice().reverse().map(pt).join('L')+'Z';
return dbl('M-6.4 -2.8Q-8.4 -8 -2.6 -9.8M-5.6 -1.6Q-9.8 -4.4 -9.8 -9',d===f?f:d,0.8)+
'<path d="M'+pt(P[N])+'L-5 9.8L-4.6 6L'+pt(Q[N])+'Z" fill="'+f+'"/>'+
'<path d="'+body+'" fill="'+f+'"/>'+
'<path d="'+seg+'" stroke="'+INK+'" stroke-width=".8" stroke-opacity=".7"/>'+
'<circle cx="-5" cy="-1" r=".9" fill="'+INK+'" stroke="none"/>';
},
rickshaw:function(f,d){
return wheel(3.4,4.8,4.6,f,d)+wheel(-7.2,6.8,2.6,f,d)+
dbl('M-7.2 6.8L-5.2 -1.4H-2M-5.2 -1.4L-4.2 -4.4H-6.4',f,1.4)+
'<path d="M-2.4 -0.4H9.6V1.8H-2.4Z" fill="'+f+'"/>'+
'<path d="M-1.6 -0.4C-1.6 -6.4 2.4 -9.8 9.6 -9.8V-0.4Z" fill="'+f+'"/>'+
'<path d="M1.6 -1.2V-6.6M5 -1.2V-8.8" stroke="'+d+'" stroke-width="1" fill="none"/>';
},
top:function(f,d){
return'<path d="M-9.8 5.4H-7M7 5.4H9.8M-9.2 8H-7.6M7.6 8H9.2" stroke="'+INK+'" stroke-width="1.1" stroke-linecap="round"/>'+
'<path d="M-1.4 -10H1.4V-5H-1.4Z" fill="'+f+'"/>'+
'<path d="M0 9.8L-8.4 -0.6Q-8.4 -5.6 0 -5.6Q8.4 -5.6 8.4 -0.6Z" fill="'+f+'"/>'+
'<path d="M-7.6 -2.6Q0 0.6 7.6 -2.6L6.2 0Q0 3 -6.2 0Z" fill="'+d+'" stroke="none"/>';
},
lifebuoy:function(f,d){
var s=solid(f,d),o='<path d="'+ringD(0,0,9)+ringD(0,0,4.6)+'" fill="'+(s?f:CREAM)+'" fill-rule="evenodd"/>';
if(!s)[0,90,180,270].forEach(function(a){o+='<path d="'+sector(a+25,a+65,9,4.6)+'" fill="'+BALL+'" stroke="none"/>';});
return o+'<circle r="9" fill="none" stroke="'+INK+'" stroke-width=".8"/><circle r="4.6" fill="none" stroke="'+INK+'" stroke-width=".8"/>';
},
jacaranda:function(f,d){
var s=solid(f,d),o='';
[[-6.4,-6.4],[-2.4,-8],[1.6,-7.6],[5.6,-6.6],[-0.4,-5.6],[3.6,-5.2]].forEach(function(p){o+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r=".8" fill="'+d+'" stroke="none"/>';});
return'<path d="M-1.3 9.6L-1.1 2.6L-7.2 -3.2L-6.2 -4L-0.5 0.6L0 -3.6L1.2 -3.4L0.9 0.9L6.6 -3.6L7.4 -2.8L1.5 2.6L1.7 9.6Z" fill="'+(s?f:'#5A3A22')+'"/>'+
blob([[-7.8,-5.4,2.4],[-4.8,-7,2.8],[-1.2,-7.6,2.6],[2.4,-7.4,2.8],[5.8,-6.6,2.6],[8.2,-5,2.2],[-3,-5.4,2.4],[1,-5.6,2.4],[4.6,-5.2,2.4]],f,2.4)+
(s?'':o);
},
oyster:function(f){
var rib='',i;
for(i= -2;i<=2;i++)rib+='M0 8.8L'+n2(i*3.3)+' '+n2(1.8+Math.abs(i)*0.7);
return'<path d="M-1.6 9.6L-9.6 2.8Q-9.4 -0.2 -6.6 0.8Q-5 -1 -3.2 0.4Q-1.6 -1.2 0 0.2Q1.6 -1.2 3.2 0.4Q5 -1 6.6 0.8Q9.4 -0.2 9.6 2.8L1.6 9.6Z" fill="'+f+'"/>'+
'<path d="'+rib+'" stroke="'+INK+'" stroke-width=".8" stroke-opacity=".6"/>'+
'<circle cx="0" cy="-4.6" r="5" fill="'+CREAM+'"/><circle cx="-1.6" cy="-6.2" r="1.4" fill="#FFFFFF" stroke="none"/>';
},
pineapple:function(f,d){
var s=solid(f,d),body=s?f:GOLD,leaf=s?f:'#3E9E3A';
return'<path d="M-1.2 -3.4L-5.8 -9.4L-2 -6.6L0 -10.2L2 -6.6L5.8 -9.4L1.2 -3.4Z" fill="'+leaf+'"/>'+
'<ellipse cx="0" cy="3.2" rx="5.6" ry="6.6" fill="'+body+'"/>'+
'<path d="M-4.2 -0.6L2.6 8.8M-1.4 -3L5.2 5.8M-5.4 3.8L-0.6 9.6M4.2 -0.6L-2.6 8.8M1.4 -3L-5.2 5.8M5.4 3.8L0.6 9.6" stroke="'+INK+'" stroke-width=".8" stroke-opacity=".55"/>';
},
punt:function(f,d){
return dbl('M-1.6 -10L3 7.6',solid(f,d)?f:d,1.3)+
'<path d="M-10 2.6H10L8.6 6.4Q8.2 7.4 7 7.4H-7Q-8.2 7.4 -8.6 6.4Z" fill="'+f+'"/>'+
'<path d="M-8.2 4.4H8.2" stroke="'+d+'" stroke-width=".9"/>'+
dbl('M-9.6 9.6Q-7.2 8.4 -4.8 9.6T0 9.6T4.8 9.6T9.6 9.6',f,0.8);
},
windsock:function(f,d){
return dbl('M-8.6 9.8V-9.6',f,1.4)+
'<path d="M-8 -9L8.6 -6V-2.6L-8 0Z" fill="'+f+'"/>'+
'<path d="M-2.4 -7.99L1.6 -7.27V-1.5L-2.4 -0.88ZM5 -6.65L8.6 -6V-2.6L5 -2.04Z" fill="'+lightOf(f,d)+'" stroke="none"/>';
},
hillstart:function(f,d){
return'<path d="M-10 9.8L10 -5.4V9.8Z" fill="'+d+'"/>'+
'<g transform="translate(-2.8 -1.5) rotate(-37)"><path d="M-6.4 0.4L-5.4 -2.8Q-5 -3.8 -4 -3.8H1.6L4 -0.6H6.6V2.6H-6.4Z" fill="'+f+'"/>'+
'<circle cx="-3.8" cy="2.8" r="1.8" fill="'+INK+'" stroke="none"/><circle cx="3.8" cy="2.8" r="1.8" fill="'+INK+'" stroke="none"/>'+
'<path d="M-3.8 -3H-0.4V-0.8H-4.4Z" fill="'+CREAM+'" stroke="none" fill-opacity=".8"/></g>';
},
churn:function(f,d){
return dbl('M-6.2 -1.4Q-8.8 -1.4 -8.8 1.2M6.2 -1.4Q8.8 -1.4 8.8 1.2',f,1.4)+
'<path d="M-3 -8H3L5.8 -2.8V7.8Q5.8 9.6 4 9.6H-4Q-5.8 9.6 -5.8 7.8V-2.8Z" fill="'+f+'"/>'+
'<path d="M-3.8 -10H3.8V-7.6H-3.8Z" fill="'+f+'"/>'+
'<path d="M-5.8 1.6H5.8M-5.8 6H5.8" stroke="'+d+'" stroke-width="1.1"/>';
},
deco:function(f,d){
var o='',i,rx=9.8,ry=16.6,cy=8,n=7,rays='';
var at=function(a){return n2(rx*Math.cos(a))+' '+n2(cy+ry*Math.sin(a));};
for(i=0;i<n;i++){
var a0=Math.PI+i*Math.PI/n,a1=a0+Math.PI/n;
if(i%2===1&& !solid(f,d))o+='<path d="M0 '+cy+'L'+at(a0)+'A'+rx+' '+ry+' 0 0 1 '+at(a1)+'Z" fill="'+d+'" stroke="none"/>';
if(i)rays+='M0 '+cy+'L'+at(a0);
}
return'<path d="M-9.8 8A9.8 16.6 0 0 1 9.8 8Z" fill="'+f+'"/>'+o+
'<path d="'+rays+'" stroke="'+INK+'" stroke-width=".8"/>'+
'<path d="M-3.2 8A3.2 3.2 0 0 1 3.2 8Z" fill="'+(solid(f,d)?f:GOLD)+'" stroke="'+INK+'" stroke-width=".8"/>'+
'<path d="M-9.8 8H9.8V9.8H-9.8Z" fill="'+f+'"/>';
},
binoculars:function(f,d){
var glass=solid(f,d)?INK:'#22324A';
return'<path d="M-7.6 -9.6H-3V-6.4H-7.6ZM3 -9.6H7.6V-6.4H3Z" fill="'+f+'"/>'+
'<path d="M-1.8 -3.4H1.8V1.6H-1.8Z" fill="'+f+'"/>'+
'<rect x="-9.6" y="-6.6" width="8" height="16.2" rx="2.4" fill="'+f+'"/><rect x="1.6" y="-6.6" width="8" height="16.2" rx="2.4" fill="'+f+'"/>'+
'<circle cx="-5.6" cy="5.2" r="2.6" fill="'+glass+'" stroke="none"/><circle cx="5.6" cy="5.2" r="2.6" fill="'+glass+'" stroke="none"/>'+
'<circle cx="-6.4" cy="4.4" r=".8" fill="'+CREAM+'" stroke="none"/><circle cx="4.8" cy="4.4" r=".8" fill="'+CREAM+'" stroke="none"/>';
},
deckchair:function(f,d){
return dbl('M-7.2 9.6L2.8 3.6M7.4 9.6L-5.4 3.6',f,1.4)+
'<path d="M-3.4 -9.4H6.2L3.4 4.2H-6.2Z" fill="'+f+'"/>'+
'<path d="M-0.2 -9.4H2.8L0 4.2H-3Z" fill="'+d+'" stroke="none"/>'+
dbl('M-4.6 -9.6H7.4',f,1.4);
},
gladiolus:function(f,d){
var leaf=solid(f,d)?f:'#3E9E3A';
return'<path d="M0.6 9.8Q-6 4.6 -6.6 -3.4Q-3 2.6 1.8 9.8Z" fill="'+leaf+'"/>'+dbl('M1.2 9.8Q0.2 1 1.4 -9.4',leaf,1.2)+
blob([[0.6,-7.8,2.4],[3.8,-5,2.8],[-1.4,-3.4,3],[4,0.2,3.2],[-1.2,2.8,3.2]],f,2.4)+
'<circle cx="3.8" cy="-5" r=".9" fill="'+d+'" stroke="none"/><circle cx="-1.4" cy="-3.4" r="1" fill="'+d+'" stroke="none"/><circle cx="4" cy="0.2" r="1" fill="'+d+'" stroke="none"/><circle cx="-1.2" cy="2.8" r="1" fill="'+d+'" stroke="none"/>';
},
cart:function(f,d){
var s=solid(f,d),g=s?[f,f,f]:[GOLD,BALL,'#3E9E3A'];
return dbl('M-1.8 -1.4V-7.4',f,1)+'<path d="M-9.4 -6.4Q-1.8 -11.6 5.8 -6.4Z" fill="'+(s?f:d)+'"/>'+
'<circle cx="-6.4" cy="-1.8" r="1.8" fill="'+g[0]+'"/><circle cx="-2.8" cy="-2.2" r="1.8" fill="'+g[1]+'"/><circle cx="0.8" cy="-1.8" r="1.8" fill="'+g[2]+'"/>'+
dbl('M4.8 0.6L9.8 -2.6M3.4 5L4.4 9.4',f,1.3)+
'<path d="M-9.6 -0.6H5V5H-9.6Z" fill="'+f+'"/>'+wheel(-3,6.6,3,f,d);
},
gasholder:function(f,d){
return'<path d="M-7.2 -4.2Q0 -6.4 7.2 -4.2V9.4H-7.2Z" fill="'+d+'"/>'+
'<path d="M-8.8 -8.4L-3 0L3 -8.4L8.8 0" fill="none" stroke="'+INK+'" stroke-width=".7" stroke-opacity=".8"/>'+
dbl('M-8.8 9.6V-8.4M-3 9.6V-9.6M3 9.6V-9.6M8.8 9.6V-8.4',f,1.4)+
dbl('M-8.8 -8.4Q0 -10.8 8.8 -8.4M-8.8 0.4Q0 -1.4 8.8 0.4',f,1.2);
},
queue:function(f){
var o='';
[[6.4,0.8],[0,0],[-6.4,1.2]].forEach(function(p){
var x=p[0],h=p[1];
o+='<path d="M'+n2(x-3.1)+' 9.8V'+n2(1.6+h)+'Q'+n2(x-3.1)+' '+n2(-1.6+h)+' '+n2(x)+' '+n2(-1.6+h)+'Q'+n2(x+3.1)+' '+n2(-1.6+h)+' '+n2(x+3.1)+' '+n2(1.6+h)+'V9.8Z" fill="'+f+'"/>'+
'<circle cx="'+n2(x)+'" cy="'+n2(-5+h)+'" r="2.5" fill="'+f+'"/>';
});
return o;
},
copies:function(f,d){
var sh='<path d="M-2.4 -7.4Q0 -5.6 2.4 -7.4L7 -5L5.6 -1.4L4 -2.2V7.4H-4V-2.2L-5.6 -1.4L-7 -5Z" fill="'+f+'"/><path d="M-4 1.4H4" stroke="'+d+'" stroke-width="1.4"/>';
return'<g transform="matrix(.84 0 0 .84 -3.4 -1.8)">'+sh+'</g><g transform="matrix(.84 0 0 .84 3.4 2)">'+sh+'</g>';
},
plug:function(f,d){
var pin=solid(f,d)?f:'#C9CED6';
return'<path d="M-3 -10H-1.2V-3.6H-3ZM1.2 -10H3V-3.6H1.2Z" fill="'+pin+'"/>'+
dbl('M0 6.4Q0 9.6 3.4 9.6Q7.6 9.6 8.4 5.6Q9 2.6 7.6 0.8',f,1.6)+
'<path d="M-5.4 -4.4H5.4V2.6Q5.4 6.8 0 6.8Q-5.4 6.8 -5.4 2.6Z" fill="'+f+'"/>'+
'<path d="M-3.4 -1.6H3.4M-3.4 0.8H3.4" stroke="'+d+'" stroke-width=".9"/>';
},
sunhat:function(f,d){
return'<ellipse cx="0" cy="2.6" rx="9.8" ry="3.6" fill="'+f+'"/>'+
'<path d="M-5.4 2.4Q-5.6 -6.4 0 -6.6Q5.6 -6.4 5.4 2.4Q0 4 -5.4 2.4Z" fill="'+f+'"/>'+
'<path d="M-5.3 -0.6Q0 0.8 5.3 -0.6L5.35 1.6Q0 3 -5.35 1.6Z" fill="'+d+'" stroke="none"/>';
},
leek:function(f,d){
var s=solid(f,d),stem=s?f:CREAM,leaf=s?f:'#3E9E3A';
return'<path d="M-2 -1Q-7 -5 -8.6 -10Q-4 -7 -0.6 -1.6ZM-1 -1Q-0.6 -6 0 -10.2Q1 -6 1.2 -1ZM2 -1Q7 -5 8.6 -9.4Q4.4 -7 0.6 -1.6Z" fill="'+leaf+'"/>'+
'<path d="M-2.4 9.2Q-2.8 3 -2.2 -1.4H2.2Q2.8 3 2.4 9.2Z" fill="'+stem+'"/>'+
'<path d="M-1.6 9.4L-2.6 10.2M0 9.4V10.4M1.6 9.4L2.6 10.2" stroke="'+INK+'" stroke-width=".8" stroke-linecap="round"/>';
},
pheasant:function(f,d){
var s=solid(f,d);
return'<path d="M-2.4 4.4L-3.4 9.6M0.8 4.4L1.4 9.6" stroke="'+INK+'" stroke-width="1.1" stroke-linecap="round"/>'+
'<path d="M1 -3.2L9.8 -9.6L10 -7.8L3.6 -0.6Z" fill="'+f+'"/>'+
'<path d="M-6.2 -2.2C-4.6 -5.4 -0.4 -4.8 2.4 -3C5 -1.2 5 3 1.4 4.6C-1.8 5.8 -6 4.6 -6.6 1.4Z" fill="'+f+'"/>'+
'<path d="M-7.8 -4.6L-5.8 -0.6L-4.2 -2.2L-5.6 -5.6Z" fill="'+f+'"/><circle cx="-7.2" cy="-5.8" r="2.2" fill="'+(s?f:d)+'"/>'+
'<path d="M-9.2 -6.2L-10.2 -5.2L-9 -5Z" fill="'+GOLD+'" stroke="none"/>'+
(s?'':'<circle cx="-7.4" cy="-5.6" r="1" fill="'+BALL+'" stroke="none"/><path d="M-7.6 -3.6L-5.2 -4.4" stroke="'+CREAM+'" stroke-width=".8"/>')+
'<circle cx="-7.6" cy="-6.4" r=".6" fill="'+INK+'" stroke="none"/>';
},
target:function(f,d){
var s=solid(f,d);
return'<circle cx="-1" cy="1" r="8.6" fill="'+f+'"/><circle cx="-1" cy="1" r="5.8" fill="'+(s?f:CREAM)+'" stroke="none"/><circle cx="-1" cy="1" r="3" fill="'+(s?f:BALL)+'" stroke="none"/>'+
'<circle cx="-1" cy="1" r="5.8" fill="none" stroke="'+INK+'" stroke-width=".8"/><circle cx="-1" cy="1" r="3" fill="none" stroke="'+INK+'" stroke-width=".8"/>'+
dbl('M-1 1L8.4 -8.4',s?f:GOLD,1.2)+'<path d="M6.4 -9.8L8 -8.2L9.8 -9.8L9.8 -6.4L8.2 -8L6.6 -6.4Z" fill="'+(s?f:d)+'"/>';
},
tuktuk:function(f,d){
var s=solid(f,d);
return'<path d="M-9.2 5.6V-0.4Q-9.2 -7.6 -2.4 -8.4H7.6Q9.2 -8.4 9.2 -6.8V5.6Z" fill="'+f+'"/>'+
'<path d="M-2.4 -8.4H7.6Q9.2 -8.4 9.2 -6.8V-5.6H-5.4Q-4.4 -8 -2.4 -8.4Z" fill="'+d+'" stroke="none"/>'+
'<path d="M-7.8 -0.8Q-7.6 -4.4 -4 -4.6V-0.8Z" fill="'+(s?INK:CREAM)+'" stroke="none" fill-opacity=".8"/>'+
'<path d="M-1.6 -4.4H6.8V1.6H-1.6Z" fill="'+INK+'" fill-opacity=".45" stroke="none"/>'+
'<circle cx="-5.6" cy="6.6" r="2.6" fill="'+INK+'"/><circle cx="5.6" cy="6.6" r="2.6" fill="'+INK+'"/>'+
'<circle cx="-5.6" cy="6.6" r=".9" fill="'+d+'" stroke="none"/><circle cx="5.6" cy="6.6" r=".9" fill="'+d+'" stroke="none"/>';
},
floss:function(f,d){
return'<path d="M-1.4 2L1.4 2L0.5 9.8H-0.5Z" fill="'+(solid(f,d)?f:CREAM)+'"/>'+
blob([[-3.6,-3.6,4],[1.4,-5.8,4.4],[4.8,-2,3.6],[-0.4,-0.8,4],[-4.8,0.2,2.8]],f,2.4)+
'<path d="M-4.6 -4.2Q-3 -6.2 -0.6 -5.6M1.4 -2.4Q3.4 -3.4 4.6 -1.4" fill="none" stroke="'+d+'" stroke-width=".9" stroke-linecap="round"/>';
},
gust:function(f){
return dbl('M-9.6 -3.8H3.6Q7.6 -3.8 7.6 -7Q7.6 -9.8 4.8 -9.8Q2.6 -9.8 2.6 -7.6',f,2)+
dbl('M-9.6 1.2H6.4Q9.8 1.2 9.8 4.4Q9.8 7.4 7 7.4Q4.8 7.4 4.8 5.4',f,2)+
dbl('M-7.4 6.2H1.2',f,2);
},
crab:function(f){
return dbl('M-5 2.2L-8.6 4.2L-9.4 7.6M-4 3.6L-6.6 6.6L-6.4 9.6M5 2.2L8.6 4.2L9.4 7.6M4 3.6L6.6 6.6L6.4 9.6',f,1.2)+
dbl('M-4.4 -1.6L-6.4 -5M4.4 -1.6L6.4 -5M-1.6 -3.6V-5.6M1.6 -3.6V-5.6',f,1.4)+
'<path d="M-6.4 -4.4C-10 -4.8 -10.4 -9.4 -7 -9.8L-7.4 -7.2L-5 -8.4C-4.2 -6.4 -4.8 -4.6 -6.4 -4.4ZM6.4 -4.4C10 -4.8 10.4 -9.4 7 -9.8L7.4 -7.2L5 -8.4C4.2 -6.4 4.8 -4.6 6.4 -4.4Z" fill="'+f+'"/>'+
'<path d="M-6.4 0.4C-6.4 -3.6 -3.4 -4.6 0 -4.6C3.4 -4.6 6.4 -3.6 6.4 0.4C6.4 3.4 3.6 4.6 0 4.6C-3.6 4.6 -6.4 3.4 -6.4 0.4Z" fill="'+f+'"/>'+
'<circle cx="-1.6" cy="-6" r="1" fill="'+INK+'" stroke="none"/><circle cx="1.6" cy="-6" r="1" fill="'+INK+'" stroke="none"/>';
},
crate:function(f,d){
var s=solid(f,d),g=s?[f,f,f]:[BALL,GOLD,'#3E9E3A'],o='';
[[-2.8,-6.2,2.4,2],[2.4,-6.4,2.4,0],[-5.4,-2.4,2.8,0],[-0.2,-3.2,3,1],[4.8,-2.4,2.8,2]].forEach(function(c){o+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="'+g[c[3]]+'"/>';});
return o+'<path d="M-9 -0.4H9V9.6H-9Z" fill="'+f+'"/>'+
'<path d="M-9 3H9M-9 6.4H9" stroke="'+INK+'" stroke-width=".9"/>'+
'<path d="M-6.6 -0.4V9.6M6.6 -0.4V9.6" stroke="'+d+'" stroke-width="1.2"/>';
},
flyer:function(f,d){
return'<path d="M0.6 -0.4Q-3.4 -9.2 -9.6 -9.6Q-6.6 -5 -2.8 0.6Z" fill="'+f+'"/>'+
'<path d="M-1.4 -1.4Q-3.6 -5.4 -7.4 -7.8M0 -0.8Q-1.4 -4.4 -4 -6.6" fill="none" stroke="'+d+'" stroke-width=".8"/>'+
'<path d="M-5.8 1.4L-10 -2.4L-9 1.6L-10 5.6Z" fill="'+f+'"/>'+
'<path d="M-6.4 1.6Q-1 -3 5 -1.6Q8.4 -0.8 10 1.4Q8.2 3.6 4.6 3.8Q-1 5 -6.4 1.6Z" fill="'+f+'"/>'+
'<path d="M-4 2.4Q1.6 3.8 7.6 2.4" fill="none" stroke="'+d+'" stroke-width=".9"/>'+
'<circle cx="6.8" cy="0.6" r=".8" fill="'+INK+'" stroke="none"/>';
},
steamer:function(f,d){
return'<path d="M1.4 -9.6H4.6V-2.4H1.4Z" fill="'+f+'"/><path d="M1.4 -7.8H4.6" stroke="'+d+'" stroke-width="1.3"/>'+
'<path d="M-6.8 -2.8H6.4V2.8H-6.8Z" fill="'+(solid(f,d)?f:lightOf(f,d))+'"/>'+
'<path d="M-4.6 -1.4H-2.8V0.8H-4.6ZM-0.8 -1.4H1V0.8H-0.8ZM3 -1.4H4.8V0.8H3Z" fill="'+INK+'" stroke="none" fill-opacity=".7"/>'+
'<path d="M-10 2.8A4 4 0 0 1 -2 2.8Z" fill="'+f+'"/><path d="M-6 2.8V-1.2M-6 2.8L-8.8 0M-6 2.8L-3.2 0" stroke="'+INK+'" stroke-width=".8"/>'+
'<path d="M-10 2.8H10L8.2 7.8H-8.2Z" fill="'+f+'"/>'+
dbl('M-9.6 9.6Q-7.2 8.6 -4.8 9.6T0 9.6T4.8 9.6T9.6 9.6',f,0.8);
},
ladder:function(f){
return dbl('M-4.4 -6.6H4.4M-4.8 -2.2H4.8M-5.2 2.2H5.2M-5.6 6.6H5.6',f,1.4)+dbl('M-4 -9.8L-6 9.8M4 -9.8L6 9.8',f,2);
},
cocoapod:function(f,d){
var leaf=solid(f,d)?f:'#3E9E3A';
return'<path d="M2.6 -8.8Q7.8 -10.4 9.8 -6.4Q6 -5 2.6 -8.8Z" fill="'+leaf+'"/>'+
'<g transform="rotate(-20)">'+dbl('M0 -8.6V-10',d,1.4)+
'<path d="M0 -8.8C5 -8.4 6.6 -3 6.2 2C5.8 7 3.2 9.6 0 9.6C-3.2 9.6 -5.8 7 -6.2 2C-6.6 -3 -5 -8.4 0 -8.8Z" fill="'+f+'"/>'+
'<path d="M0 -7.6V8.8M-3.4 -6Q-5 1 -2.8 8.2M3.4 -6Q5 1 2.8 8.2" fill="none" stroke="'+INK+'" stroke-width=".8" stroke-opacity=".6"/></g>';
},
train:function(f,d){
return'<path d="M-6.8 -2.6V-6.6H-7.8V-8.6H-3.6V-6.6H-4.6V-2.6Z" fill="'+f+'"/>'+
'<path d="M-9 -2.8H2.6V3.4H-9Z" fill="'+f+'"/>'+
'<path d="M1.6 -8.6H9.8V-7H1.6Z" fill="'+d+'"/>'+
'<path d="M2.4 -7H9V3.4H2.4Z" fill="'+f+'"/>'+
'<path d="M4 -5.4H7.4V-2.2H4Z" fill="'+(solid(f,d)?INK:CREAM)+'" stroke="none" fill-opacity=".85"/>'+
'<path d="M-9 3.4L-10 6.8H-7.6Z" fill="'+f+'"/>'+
'<circle cx="-5.6" cy="6.4" r="2.6" fill="'+INK+'"/><circle cx="-0.6" cy="6.4" r="2.6" fill="'+INK+'"/><circle cx="5.6" cy="6.8" r="2.2" fill="'+INK+'"/>'+
'<circle cx="-5.6" cy="6.4" r=".9" fill="'+d+'" stroke="none"/><circle cx="-0.6" cy="6.4" r=".9" fill="'+d+'" stroke="none"/><circle cx="5.6" cy="6.8" r=".8" fill="'+d+'" stroke="none"/>';
},
sandpiper:function(f,d){
return'<path d="M-0.4 3.4L-1.6 9.6M2.4 3.4L3.4 9.6M-3 9.6H0M2 9.6H5" stroke="'+INK+'" stroke-width="1" stroke-linecap="round" fill="none"/>'+
'<path d="M-6.8 -4.6L-10.4 0.2L-6.4 -3.2Z" fill="'+f+'"/>'+
'<path d="M-4.6 -2C-2.4 -4.2 3.2 -4.4 6.6 -1.6L10 -0.4L6.6 0.8C4 4.4 -2.8 4.6 -4.6 -2Z" fill="'+f+'"/>'+
'<circle cx="-5" cy="-4.4" r="2.6" fill="'+f+'"/>'+
'<path d="M-1.6 -1.6Q2.4 -2.6 5.4 -0.6" fill="none" stroke="'+d+'" stroke-width="1"/>'+
'<circle cx="-5.6" cy="-5" r=".7" fill="'+INK+'" stroke="none"/>';
},
welly:function(f,d){
return'<ellipse cx="0.6" cy="8.6" rx="9.6" ry="1.6" fill="'+d+'"/>'+
'<path d="M-5.6 -9.4H2V2.6L7.4 4.2Q9.4 4.8 9.4 7V8.2H-5.6Z" fill="'+f+'"/>'+
'<path d="M-6 -9.8H2.4V-7.2H-6Z" fill="'+d+'"/>'+
'<path d="M-5.6 6.8H9.4" stroke="'+INK+'" stroke-width="1.2"/>';
},
midge:function(f,d){
var w=lightOf(f,d);
return'<path d="M-2.2 0L-7.4 -1M-2.2 2L-7 4.6M-1.8 4L-5 8.4M2.2 0L7.4 -1M2.2 2L7 4.6M1.8 4L5 8.4" stroke="'+INK+'" stroke-width="1" stroke-linecap="round" fill="none"/>'+
'<ellipse cx="-4.6" cy="-4.2" rx="5.2" ry="2.6" transform="rotate(28 -4.6 -4.2)" fill="'+w+'"/>'+
'<ellipse cx="4.6" cy="-4.2" rx="5.2" ry="2.6" transform="rotate(-28 4.6 -4.2)" fill="'+w+'"/>'+
'<ellipse cx="0" cy="2.4" rx="2.3" ry="5.6" fill="'+f+'"/><circle cx="0" cy="-4.2" r="2.4" fill="'+f+'"/>'+
dbl('M-0.8 -6.2L-2.4 -9.4M0.8 -6.2L2.4 -9.4',f,0.8);
},
clog:function(f,d){
return'<path d="M-10 1.6Q-10 -1.4 -6.8 -1.6L-1.4 -2.2Q2.4 -6 6.8 -5.8Q9.8 -5.6 9.8 -2V4.4Q9.8 7.4 6.6 7.4H-5.2Q-9.8 7.2 -10 1.6Z" fill="'+f+'"/>'+
'<ellipse cx="5.8" cy="-3.4" rx="3" ry="1.4" fill="'+INK+'" stroke="none" fill-opacity=".85"/>'+
'<path d="M-8.4 4.4Q0 6 8.6 4.4" fill="none" stroke="'+d+'" stroke-width="1"/>';
},
bicycle:function(f,d){
return wheel(-5.6,4.4,4.2,f,d)+wheel(5.6,4.4,4.2,f,d)+
dbl('M-5.6 4.4L-1.6 -3H4.6L5.6 4.4M-1.6 -3L0.2 4.4H-5.6M0.2 4.4L4.6 -3L3.8 -6.6H6.6M-1.6 -3V-5.4M-3.4 -5.4H0.4',f,1.3);
},
kayak:function(f,d){
var p=solid(f,d)?f:d;
return'<path d="M-10 2.4Q0 -2.4 10 2.4Q0 7 -10 2.4Z" fill="'+f+'"/>'+
'<ellipse cx="0" cy="2.2" rx="2.6" ry="1.1" fill="'+INK+'" stroke="none"/>'+
dbl('M-6.4 -6.4L6.4 7.6',p,1.2)+
'<ellipse cx="-7.4" cy="-7.6" rx="1.6" ry="3.2" transform="rotate(-42 -7.4 -7.6)" fill="'+p+'"/>'+
'<ellipse cx="7.4" cy="8.6" rx="1.6" ry="3.2" transform="rotate(-42 7.4 8.6)" fill="'+p+'"/>';
},
stopwatch:function(f,d){
return'<path d="M-1.6 -10H1.6V-6.6H-1.6Z" fill="'+f+'"/><path d="M5.2 -6.6L7 -8.6L8.6 -7.2L6.8 -5.2Z" fill="'+f+'"/>'+
'<circle cx="0" cy="1.6" r="8" fill="'+f+'"/><circle cx="0" cy="1.6" r="5.8" fill="'+lightOf(f,d)+'" stroke="none"/>'+
'<path d="M0 -3.6V-2.4M5.2 1.6H4M0 6.8V5.6M-5.2 1.6H-4" stroke="'+INK+'" stroke-width="1"/>'+
'<path d="M0 1.6L2.8 -2" stroke="'+INK+'" stroke-width="1.3" stroke-linecap="round"/><circle cx="0" cy="1.6" r=".9" fill="'+INK+'" stroke="none"/>';
},
salmon:function(f,d){
return dbl('M-9.6 9Q-7.2 7.6 -4.8 9T0 9',f,0.9)+'<g transform="rotate(-30)">'+
'<path d="M-5.4 0.4L-9.8 -3.6L-8.6 0.4L-9.8 4.4Z" fill="'+f+'"/>'+
'<path d="M-0.6 -3L1.6 -5.8L3 -2.6Z" fill="'+f+'"/>'+
'<path d="M-6.4 0.4Q-1 -4.6 5 -2.4Q8.4 -1.2 9.8 0.6Q8.2 2.6 4.8 3Q-1 4.6 -6.4 0.4Z" fill="'+f+'"/>'+
'<path d="M-4 1.4Q1 3.2 7.6 1.6" fill="none" stroke="'+d+'" stroke-width="1"/>'+
'<circle cx="6.4" cy="-0.2" r=".8" fill="'+INK+'" stroke="none"/></g>';
},
bulb:function(f,d){
return'<path d="M0 -9.8C4.8 -9.8 7.2 -6.6 7.2 -3.4C7.2 -0.4 5.2 1.4 3.6 3.6V5H-3.6V3.6C-5.2 1.4 -7.2 -0.4 -7.2 -3.4C-7.2 -6.6 -4.8 -9.8 0 -9.8Z" fill="'+f+'"/>'+
'<path d="M-3.4 5H3.4V8.4H-3.4Z" fill="'+d+'"/><path d="M-3.4 6.2H3.4M-3.4 7.4H3.4" stroke="'+INK+'" stroke-width=".6"/>'+
'<path d="M-1.4 8.4H1.4L0.6 9.8H-0.6Z" fill="'+INK+'" stroke="none"/>'+
'<path d="M-2 3.4V-1.4L-1 -3L0 -1.4L1 -3L2 -1.4V3.4" fill="none" stroke="'+INK+'" stroke-width=".8" stroke-opacity=".7"/>'+
'<path d="M-4.6 -4.4Q-4.4 -7 -2 -7.8" fill="none" stroke="'+CREAM+'" stroke-width="1" stroke-opacity=".7" stroke-linecap="round"/>';
},
petals:function(f,d){
var pts=[],lines='',i,a;
for(i=0;i<5;i++){
a= -Math.PI/2+i*2*Math.PI/5;
pts.push([+n2(4.8*Math.cos(a)),+n2(0.4+4.8*Math.sin(a)),4]);
lines+='M'+n2(2.4*Math.cos(a+Math.PI/5))+' '+n2(0.4+2.4*Math.sin(a+Math.PI/5))+'L'+n2(6.4*Math.cos(a+Math.PI/5))+' '+n2(0.4+6.4*Math.sin(a+Math.PI/5));
}
return blob(pts,f,2.4)+'<path d="'+lines+'" stroke="'+INK+'" stroke-width=".8"/>'+
'<circle cx="0" cy="0.4" r="2.4" fill="'+(solid(f,d)?f:GOLD)+'" stroke="'+INK+'" stroke-width=".8"/>';
},
paratha:function(f,d){
var ln=solid(f,d)?INK:d;
return'<ellipse cx="0" cy="5.2" rx="9.6" ry="4.4" fill="'+f+'"/>'+
'<ellipse cx="0" cy="0.4" rx="9.6" ry="5.4" fill="'+f+'"/>'+
'<path d="M-6.6 0.4Q-6.2 -3.2 0 -3.4Q6 -3.2 6.6 0.4Q6.2 3.6 0 3.8Q-4.4 3.6 -4.6 0.6Q-4.2 -1.4 0 -1.6Q3.4 -1.4 3.6 0.6" fill="none" stroke="'+ln+'" stroke-width=".9" stroke-linecap="round"/>'+
'<path d="M-2.6 -4.6H2.6Q3.4 -4.6 3.4 -3.8V-0.8Q3.4 0 2.6 0H-2.6Q-3.4 0 -3.4 -0.8V-3.8Q-3.4 -4.6 -2.6 -4.6Z" fill="'+GOLD+'" stroke="'+INK+'" stroke-width=".9" transform="rotate(-8 0 -2.3)"/>';
},
swing:function(f){
return'<path d="M-9 -9H9V-6.4H-9Z" fill="'+f+'"/>'+
dbl('M-5.2 -6.4V3M5.2 -6.4V3',f,1)+
'<path d="M-7.6 2.6H7.6V5.8H-7.6Z" fill="'+f+'"/>'+
dbl('M-9.8 2.4Q-10.8 5.6 -8.4 8.4M9.8 2.4Q10.8 5.6 8.4 8.4',f,0.8);
},
clapper:function(f,d){
var st='',i;
for(i=0;i<4;i++)st+='M'+n2(-7.4+i*4.4)+' -4.6H'+n2(-5.2+i*4.4)+'L'+n2(-6.4+i*4.4)+' -1.4H'+n2(-8.6+i*4.4)+'Z';
return'<path d="M-9 -1H9V9.4H-9Z" fill="'+f+'"/>'+
'<path d="M-6.6 4.4H6.6M-6.6 7H2" stroke="'+INK+'" stroke-width=".8" stroke-opacity=".6"/>'+
'<g transform="rotate(-18 -9 -1.2)"><path d="M-9 -4.6H9V-1.4H-9Z" fill="'+f+'"/><path d="'+st+'" fill="'+INK+'" stroke="none"/></g>';
},

monkey:function(f,d){
return dbl('M5 7.4Q10 6.6 9.4 1.4Q8.8 -2.4 6.2 -1.8',f,1)+
'<path d="M-5.4 9.4Q-6.6 2.6 -3.6 -1.4Q0 -3.6 3.6 -1.4Q6.6 2.6 5.4 9.4Z" fill="'+f+'"/>'+
'<circle cx="0" cy="-5.6" r="4.4" fill="'+f+'"/><circle cx="-4.4" cy="-6.2" r="1.8" fill="'+f+'"/><circle cx="4.4" cy="-6.2" r="1.8" fill="'+f+'"/>'+
'<ellipse cx="0" cy="-4.8" rx="2.6" ry="2.2" fill="'+lightOf(f,d)+'" stroke="none"/>'+
'<circle cx="-1" cy="-5.6" r=".6" fill="'+INK+'" stroke="none"/><circle cx="1" cy="-5.6" r=".6" fill="'+INK+'" stroke="none"/>';
},
peacock:function(f,d){
var eyes='',i,a;
for(i=0;i<5;i++){a=Math.PI+(i+0.5)*Math.PI/5;eyes+='<circle cx="'+n2(6.6*Math.cos(a))+'" cy="'+n2(3+6.6*Math.sin(a))+'" r="1.4" fill="'+(solid(f,d)?INK:d)+'" stroke="none"/>';}
return'<path d="M-9.6 3A9.6 9.6 0 0 1 9.6 3Z" fill="'+f+'"/>'+eyes+
'<path d="M-1.8 9.6Q-2.6 3.4 -1 -1.2Q0 -3 1 -1.2Q2.6 3.4 1.8 9.6Z" fill="'+f+'" stroke="'+INK+'" stroke-width=".8"/>'+
'<circle cx="0" cy="-2.4" r="1.6" fill="'+f+'" stroke="'+INK+'" stroke-width=".8"/>';
},
cat:function(f,d){
return'<path d="M-5.6 9.4Q-7 2.4 -3.4 -1.6H3.4Q7 2.4 5.6 9.4Z" fill="'+f+'"/>'+
dbl('M5.4 9Q9.8 8.6 9 4.4',f,1)+
'<path d="M-4.4 -6.4L-4.6 -10.2L-1.6 -7.6ZM4.4 -6.4L4.6 -10.2L1.6 -7.6Z" fill="'+f+'"/>'+
'<circle cx="0" cy="-4.4" r="4.6" fill="'+f+'"/>'+
'<path d="M-2.4 -5.2L-1 -4.6M2.4 -5.2L1 -4.6" stroke="'+INK+'" stroke-width="1" stroke-linecap="round"/>';
},
apple:function(f,d){
return'<path d="M0 -3.6Q-3 -6.4 -6.4 -4.6Q-9.6 -2.4 -8.8 2.6Q-7.8 8 -3.6 9.4Q-1.6 10 0 9Q1.6 10 3.6 9.4Q7.8 8 8.8 2.6Q9.6 -2.4 6.4 -4.6Q3 -6.4 0 -3.6Z" fill="'+f+'"/>'+
dbl('M0 -3.6Q0.2 -7 1.6 -9.4',f,0.7)+
'<path d="M1.6 -7.6Q5.6 -10.4 9 -7.4Q5.4 -4.8 1.6 -7.6Z" fill="'+lightOf(f,d)+'" stroke="'+INK+'" stroke-width=".8"/>'+
'<path d="M-5.4 -0.6Q-5 -2.8 -3 -3.4" fill="none" stroke="'+CREAM+'" stroke-width="1" stroke-opacity=".7" stroke-linecap="round"/>';
},
crane:function(f,d){
return dbl('M-1.4 3V9.8M1.4 3L2.6 9.8',f,0.8)+
'<path d="M-7 1.4Q-4 -3.4 2 -2.4Q4.4 -1.6 3.6 1.4Q2 4 -3 3.4Z" fill="'+f+'"/>'+
dbl('M2.6 -1.8Q4.2 -6.4 3 -8.6',f,0.9)+
'<circle cx="3.2" cy="-8.6" r="1.7" fill="'+BALL+'" stroke="'+INK+'" stroke-width=".8"/>'+
'<path d="M4.6 -8.8L9 -7.6L4.6 -7.8Z" fill="'+INK+'" stroke="none"/>';
},
swanboat:function(f,d){
return'<path d="M-9.6 2.4H6Q5 7.4 -1.6 7.4H-6.6Q-9.4 6.2 -9.6 2.4Z" fill="'+f+'"/>'+
dbl('M4.4 2.4Q7.6 -1.6 5.6 -5.6Q4.6 -8 6.8 -8.6',f,1.1)+
'<path d="M6.8 -9.2L9.6 -8.2L7 -7.6Z" fill="'+GOLD+'" stroke="'+INK+'" stroke-width=".6"/>'+
'<path d="M-7.4 2.4Q-6 -2.6 -1.4 -2.6Q2.6 -2.4 2.6 2.4" fill="'+f+'" stroke="'+INK+'" stroke-width=".8"/>'+
'<path d="M-10 9.6Q-7.6 8.2 -5 9.6T0 9.6T5 9.6T10 9.6" fill="none" stroke="'+f+'" stroke-width="1.2"/>';
},
shopbag:function(f,d){
return dbl('M-4 -3.4V-6Q-4 -9.4 -1 -9.4Q2 -9.4 2 -6V-3.4M0 -3.4V-6Q0 -9 3.6 -9Q6.6 -9 6.6 -6V-3.4',f,0.9)+
'<path d="M-7.6 -3.4H7.6L8.8 9.6H-8.8Z" fill="'+f+'"/>'+
'<path d="M-5 0.4H5" stroke="'+lightOf(f,d)+'" stroke-width="1.2"/>';
},
abra:function(f,d){
return'<path d="M-8.4 -5.6H8.4V-3.4H-8.4Z" fill="'+f+'"/>'+
dbl('M-6.6 -3.4V2M0 -3.4V2M6.6 -3.4V2',f,0.8)+
'<path d="M-10 2H10L7.6 6.4H-7.6Z" fill="'+f+'"/>'+
'<path d="M-10 9.6Q-7.6 8.2 -5 9.6T0 9.6T5 9.6T10 9.6" fill="none" stroke="'+f+'" stroke-width="1.2"/>';
},
zipline:function(f,d){
return'<path d="M-10 9.8L-3.6 -0.4L0 4L4.4 -2.6L10 9.8Z" fill="'+f+'"/>'+
'<path d="M-9.6 -9L9.6 -1.4" stroke="'+INK+'" stroke-width="1.1"/>'+
'<path d="M1.6 -4.8L1.2 -1.6M1.2 -1.6L-0.6 2.4M1.2 -1.6L3 2" stroke="'+INK+'" stroke-width="1.1" stroke-linecap="round"/>'+
'<circle cx="1" cy="-2.8" r="1.4" fill="'+INK+'" stroke="none"/>';
},
camel:function(f,d){
return'<path d="M-7.6 1.6Q-7.6 -2.8 -3.6 -3.4Q-1.6 -8.2 1.6 -3.4Q4.4 -3 5.2 0L5.2 2.6H-7.6Z" fill="'+f+'"/>'+
dbl('M-6.4 2V9.6M-3.6 2V9.6M2 2V9.6M4.4 2V9.6',f,0.85)+
dbl('M4.6 0.4Q6.4 -2 6.8 -6.2',f,1.1)+
'<path d="M5.6 -6.4Q6.6 -8.6 8.8 -7.6L9.8 -5.4H6.6Z" fill="'+f+'"/>'+
dbl('M-7.6 0Q-9.6 1.6 -9 5',f,0.6);
},
naan:function(f,d){
var ln=solid(f,d)?INK:d,dots='',r,c;
for(r= -1;r<=1;r++)for(c= -2;c<=2;c++)dots+='<circle cx="'+n2(c*2.8+(r===0?1.4:0))+'" cy="'+n2(r*2.8)+'" r=".7" fill="'+ln+'" stroke="none"/>';
return'<g transform="rotate(-24)"><path d="M-9.4 0Q-9.4 -5.6 -1 -5.8Q9 -5.4 9.8 0Q9 5.4 -1 5.8Q-9.4 5.6 -9.4 0Z" fill="'+f+'"/>'+dots+'</g>';
},
pinecone:function(f,d){
var ln=solid(f,d)?INK:d;
return dbl('M0 -7.4V-9.8',f,0.7)+
'<path d="M0 -7.6Q6.4 -6.4 6.6 0.6Q6.4 6.6 0 9.8Q-6.4 6.6 -6.6 0.6Q-6.4 -6.4 0 -7.6Z" fill="'+f+'"/>'+
'<path d="M-5.6 -3L0 0.2L5.6 -3M-6.4 1.4L0 4.8L6.4 1.4M-4.6 5.8L0 8.2L4.6 5.8M-2.8 -6L0 -4.4L2.8 -6" fill="none" stroke="'+ln+'" stroke-width=".9" stroke-linejoin="round"/>';
},
fig:function(f,d){
var ln=solid(f,d)?INK:d,seeds='',i,a;
for(i=0;i<7;i++){a=i*2*Math.PI/7;seeds+='<circle cx="'+n2(2.6*Math.cos(a))+'" cy="'+n2(3.4+2.6*Math.sin(a))+'" r=".6" fill="'+ln+'" stroke="none"/>';}
return'<path d="M0 -8.2Q2.6 -5.2 5.6 -1Q8.4 3 7 6.6Q5.2 10 0 10Q-5.2 10 -7 6.6Q-8.4 3 -5.6 -1Q-2.6 -5.2 0 -8.2Z" fill="'+f+'"/>'+
'<ellipse cx="0" cy="3.4" rx="4.4" ry="4.4" fill="'+lightOf(f,d)+'" stroke="none"/>'+seeds+
dbl('M0 -8.2Q0.6 -9.6 2 -10',f,0.6)+
'<path d="M1.2 -8.8Q5.4 -11 8.6 -7.8Q5 -5.8 1.2 -8.8Z" fill="'+f+'" stroke="'+INK+'" stroke-width=".8"/>';
}
};
Object.keys(LEAGUE_EMBLEMS).forEach(function(k){EMBLEMS[k]=LEAGUE_EMBLEMS[k];});




var NAME_EMBLEMS={
helmet:function(f,d){
return'<circle cx="0" cy="-9" r="1.5" fill="'+f+'"/>'+
'<path d="M-6.6 4.6C-7.2 -2.4 -4.8 -8.2 0 -8.8C4.8 -8.2 7.2 -2.4 6.6 4.6Z" fill="'+f+'"/>'+
'<path d="M-9.8 4.4H9.8Q9.4 8.4 5.6 8.4H-5.6Q-9.4 8.4 -9.8 4.4Z" fill="'+f+'"/>'+
'<path d="'+starD(0,-1.2,3.6,1.5,5)+'" fill="'+d+'" stroke="none"/>'+
'<path d="M-6.4 2.6H6.4" stroke="'+d+'" stroke-width="1.1"/>';
},
whistle:function(f,d){
return dbl(ringD(7.2,-4.6,1.9),f,1.2)+
'<path d="M-9.8 -4.4H3.4V0.4H-9.8Z" fill="'+f+'"/><circle cx="3" cy="2.4" r="6" fill="'+f+'"/>'+
'<path d="M-1.6 -4.2H1.4V-1.6H-1.6Z" fill="'+d+'" stroke="none"/><circle cx="3" cy="3" r="2" fill="'+d+'" stroke="none"/>';
},
pick:function(f,d){
return'<g transform="rotate(-38)"><path d="M-0.9 -6.4H0.9V10.4H-0.9Z" fill="'+f+'"/>'+
'<path d="M-9.4 -6.8Q0 -11.6 9.4 -6.8L8.6 -5Q0 -8.4 -8.6 -5Z" fill="'+f+'"/></g>'+
'<g transform="rotate(38)"><path d="M-0.9 -7.6H0.9V2.4H-0.9ZM-2.8 -10.2H2.8V-8H-2.8Z" fill="'+f+'"/>'+
'<path d="M-3.6 2H3.6V6.8Q3.6 9.6 0 10.4Q-3.6 9.6 -3.6 6.8Z" fill="'+f+'"/></g>';
},
wheat:function(f,d){
var ear='M0 -10.2C2.2 -8.2 2.2 -3.6 0 -1.4C-2.2 -3.6 -2.2 -8.2 0 -10.2Z',o=dbl('M0 -1.4V9.8M-5.4 -0.4Q-2 4 -1.8 9.8M5.4 -0.4Q2 4 1.8 9.8',f,1.2);
o+='<path d="'+ear+'" fill="'+f+'"/>';
o+='<g transform="rotate(-24 0 2)"><path d="'+ear+'" fill="'+f+'"/></g><g transform="rotate(24 0 2)"><path d="'+ear+'" fill="'+f+'"/></g>';
return o+'<path d="M-4.2 3.2H4.2V5.4H-4.2Z" fill="'+f+'"/><path d="M-3.4 4.3H3.4" stroke="'+d+'" stroke-width=".8"/>'+
'<path d="M0 -8.6V-3M-0.9 -6.4L0 -5.6L0.9 -6.4" fill="none" stroke="'+d+'" stroke-width=".6"/>';
},
bolt:function(f){
return'<path d="M3.2 -10.4L-7 1.6H-0.8L-3.6 10.4L7 -2.6H0.6Z" fill="'+f+'"/>';
},
envelope:function(f,d){
return'<path d="M-9.8 -6.6H9.8V6.6H-9.8Z" fill="'+f+'"/>'+
'<path d="M-9.4 -6.2L0 1.6L9.4 -6.2M-9.4 6.2L-3 0.4M9.4 6.2L3 0.4" fill="none" stroke="'+d+'" stroke-width="1.1" stroke-linejoin="round"/>';
},
frog:function(f,d){
return'<path d="M-6.8 6.4L-10 9.4H-3.6ZM6.8 6.4L10 9.4H3.6Z" fill="'+f+'"/>'+
'<path d="M-7.2 6.6C-9 2.4 -7.4 -2.4 -4.2 -3.6C-4.8 -5.2 -4 -7.6 -2 -7.6C-0.8 -7.6 0 -6.6 0 -5.6C0 -6.6 0.8 -7.6 2 -7.6C4 -7.6 4.8 -5.2 4.2 -3.6C7.4 -2.4 9 2.4 7.2 6.6Z" fill="'+f+'"/>'+
'<circle cx="-2.1" cy="-5.4" r="1.1" fill="'+d+'" stroke="none"/><circle cx="2.1" cy="-5.4" r="1.1" fill="'+d+'" stroke="none"/>'+
'<path d="M-3.8 -1.4Q0 1 3.8 -1.4M-3 3.4V6.2M3 3.4V6.2" fill="none" stroke="'+d+'" stroke-width="1" stroke-linecap="round"/>';
},
gear:function(f,d){
var p='',i,a,r;
for(i=0;i<40;i++){a=(i*9-4.5)*Math.PI/180;r=[7,9.8,9.8,7,7][i%5];p+=(i?'L':'M')+n2(r*Math.cos(a))+' '+n2(r*Math.sin(a));}
return'<path d="'+p+'Z" fill="'+f+'"/><circle r="3" fill="'+d+'" stroke="none"/>';
},
pot:function(f,d){
return'<circle cx="0" cy="-8.2" r="1.5" fill="'+f+'"/>'+
'<path d="M-7.6 -0.8H-10.2V1.8H-7.6ZM7.6 -0.8H10.2V1.8H7.6Z" fill="'+f+'"/>'+
'<path d="M-7.6 -2.4H7.6V4.8C7.6 7.8 5 9.4 0 9.4C-5 9.4 -7.6 7.8 -7.6 4.8Z" fill="'+f+'"/>'+
'<path d="M-8.8 -2.6C-8.8 -5.4 -4.8 -7.2 0 -7.2C4.8 -7.2 8.8 -5.4 8.8 -2.6Z" fill="'+f+'"/>'+
'<path d="M-6.4 1.6H6.4" stroke="'+d+'" stroke-width="1.1"/>';
},
shirt:function(f,d){
return'<path d="M-3.4 -9.2L-9.8 -6.2L-8 -0.2L-5.6 -1V9.6H5.6V-1L8 -0.2L9.8 -6.2L3.4 -9.2Q0 -7 -3.4 -9.2Z" fill="'+f+'"/>'+
'<path d="M-3.2 -8.8L0 -3.4L3.2 -8.8M-5.6 7H5.6" fill="none" stroke="'+d+'" stroke-width="1.2" stroke-linejoin="round"/>';
},
wheel:function(f,d){
var sp='',i,a;
for(i=0;i<8;i++){a=i*Math.PI/4;sp+='M'+n2(2.2*Math.cos(a))+' '+n2(2.2*Math.sin(a))+'L'+n2(7.6*Math.cos(a))+' '+n2(7.6*Math.sin(a));}
return'<path d="'+sp+'" stroke="'+f+'" stroke-width="1.5"/>'+
'<path d="'+ringD(0,0,9.6)+ringD(0,0,7.2)+'" fill="'+f+'" fill-rule="evenodd"/>'+
'<circle r="2.8" fill="'+f+'"/><circle r="1" fill="'+d+'" stroke="none"/>';
},
spade:function(f){
return'<path d="M-3.4 -10.2H3.4V-7.8H1V1.4H-1V-7.8H-3.4Z" fill="'+f+'"/>'+
'<path d="M-4.6 1.2H4.6V6.4Q4.6 9.6 0 10.6Q-4.6 9.6 -4.6 6.4Z" fill="'+f+'"/>';
},
house:function(f,d){
return'<path d="M3.8 -9.6H6.4V-4.4L3.8 -6.6Z" fill="'+f+'"/>'+
'<path d="M-9.2 -0.8L0 -9.6L9.2 -0.8H7V9.6H-7V-0.8Z" fill="'+f+'"/>'+
'<path d="M-1.9 9.6V4.4H1.9V9.6ZM-5.2 0.2H-2.4V2.8H-5.2ZM2.4 0.2H5.2V2.8H2.4Z" fill="'+d+'" stroke="none"/>';
},
horseshoe:function(f,d){
return'<path d="M-8 -8.8H-3.8V0.2A3.8 3.8 0 0 0 3.8 0.2V-8.8H8V0.2A8 8 0 0 1 -8 0.2Z" fill="'+f+'"/>'+
'<path d="M-5.9 -6.4V-5M-5.9 -2.4V-1M5.9 -6.4V-5M5.9 -2.4V-1M-3.6 4.6L-2.8 5.4M3.6 4.6L2.8 5.4" stroke="'+d+'" stroke-width="1.1" stroke-linecap="round"/>';
},
cap:function(f,d){
return'<path d="M0.6 1.4H-6.4C-8.6 1.6 -10.2 2.8 -10.2 4C-6.8 5.2 -2.6 4.6 0.6 3.4Z" fill="'+f+'"/>'+
'<path d="M-6.4 2.4C-6.8 -4.8 -2.6 -8.4 1.6 -8.4C6.4 -8.4 9 -4.6 8.6 2.4Z" fill="'+f+'"/>'+
'<circle cx="1.6" cy="-8.8" r="1.1" fill="'+f+'"/>'+
'<path d="M1.6 -8Q-1.4 -3 -1.6 2.2M1.6 -8Q5.2 -3 5.4 2.2" fill="none" stroke="'+d+'" stroke-width=".9"/>';
},
phone:function(f,d){
return'<path d="M-8.6 9.2L-6.4 0.6H6.4L8.6 9.2Z" fill="'+f+'"/>'+
'<path d="M-9.8 -3.2C-9.8 -6.6 -6 -8.6 0 -8.6C6 -8.6 9.8 -6.6 9.8 -3.2V-1.4H5.6L5 -4C3 -4.8 -3 -4.8 -5 -4L-5.6 -1.4H-9.8Z" fill="'+f+'"/>'+
'<circle cx="0" cy="5" r="2.6" fill="'+d+'" stroke="none"/><circle cx="0" cy="5" r="1" fill="'+f+'" stroke="none"/>';
},
wall:function(f,d){
return'<path d="M-9.8 -7.4H9.8V8.6H-9.8Z" fill="'+f+'"/>'+
'<path d="M-9.8 -2H9.8M-9.8 3.4H9.8M-3.2 -7.4V-2M3.6 -7.4V-2M-6.6 -2V3.4M0.2 -2V3.4M6.8 -2V3.4M-3.2 3.4V8.6M3.6 3.4V8.6" fill="none" stroke="'+d+'" stroke-width="1.1"/>';
}
};
Object.keys(NAME_EMBLEMS).forEach(function(k){EMBLEMS[k]=NAME_EMBLEMS[k];});






function pts(a){return a.map(function(p,i){return(i?'L':'M')+n2(p[0])+' '+n2(p[1]);}).join('')+'Z';}
function heart(cx,cy,s){
return'M'+n2(cx)+' '+n2(cy+2.4*s)+'C'+n2(cx-1.4*s)+' '+n2(cy+1.2*s)+' '+n2(cx-2.8*s)+' '+n2(cy+0.4*s)+' '+n2(cx-2.2*s)+' '+n2(cy-0.4*s)+
'C'+n2(cx-1.6*s)+' '+n2(cy-1.2*s)+' '+n2(cx-0.4*s)+' '+n2(cy-0.8*s)+' '+n2(cx)+' '+n2(cy)+
'C'+n2(cx+0.4*s)+' '+n2(cy-0.8*s)+' '+n2(cx+1.6*s)+' '+n2(cy-1.2*s)+' '+n2(cx+2.2*s)+' '+n2(cy-0.4*s)+
'C'+n2(cx+2.8*s)+' '+n2(cy+0.4*s)+' '+n2(cx+1.4*s)+' '+n2(cy+1.2*s)+' '+n2(cx)+' '+n2(cy+2.4*s)+'Z';
}
function P(d,f){return'<path d="'+d+'" fill="'+f+'"/>';}
function cut(d,c){return'<path d="'+d+'" fill="'+c+'" stroke="none"/>';}
function line(d,c,w){return'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+(w||1.1)+'" stroke-linecap="round" stroke-linejoin="round"/>';}
function dot(x,y,r,c,ink){return'<circle cx="'+n2(x)+'" cy="'+n2(y)+'" r="'+n2(r)+'" fill="'+c+'"'+(ink?'':' stroke="none"')+'/>';}
var MASCOTS={
speedbump:function(f,d){
return P('M-10 9C-6 9 -5.4 1.4 0 1.4C5.4 1.4 6 9 10 9Z',f)+line('M-4.4 8L-2.6 3.2M0 8V2.6M4.4 8L2.6 3.2',d,1.2)+
P('M0 -10.4L5 -2.4H-5Z',f)+line('M-2.6 -3.9Q0 -7.4 2.6 -3.9',d,1);
},
rug:function(f,d){
return'<g transform="rotate(-28)">'+P('M-9 -3.6H7V3.6H-9Z',f)+line('M-6.4 -3.6L-3.4 3.6M-2.4 -3.6L0.6 3.6M1.6 -3.6L4.6 3.6',d,0.9)+
line('M-9 -2.4H-10.8M-9 0H-10.8M-9 2.4H-10.8',f,0.9)+'<ellipse cx="7" rx="2.6" ry="3.6" fill="'+f+'"/>'+
line('M7 0m-0.8 0a0.8 1.1 0 1 1 1.6 0a1.6 2.2 0 1 1 -3.2 0',d,0.7)+'</g>'+P('M-6 6.6H9.6L8.2 9.8H-7.4Z',f)+line('M-3.4 8.2H6.6',d,0.8);
},
flatwhite:function(f,d){
return dbl(ringD(7.4,0,2.4),f,1.4)+P('M-7.2 -4H7.2L5.8 5Q5.2 7 3 7H-3Q-5.2 7 -5.8 5Z',f)+
P('M-9.8 7.2H9.8Q9.2 9.8 6 9.8H-6Q-9.2 9.8 -9.8 7.2Z',f)+cut('M-6.6 -4A6.6 1.8 0 1 0 6.6 -4A6.6 1.8 0 1 0 -6.6 -4Z',d)+
'<path d="'+heart(0,-5.2,0.8)+'" fill="'+f+'" stroke="none"/>'+line('M-2 -7.2Q-3 -8.8 -2 -10.4M2 -7.2Q1 -8.8 2 -10.4',f,1);
},
gnome:function(f,d){
return P('M-6.8 4L-7.8 10H7.8L6.8 4Z',f)+P('M0 -10.8L5.8 -1.6H-5.8Z',f)+
P('M-5.4 -1.2Q-5.8 6.2 0 8.4Q5.8 6.2 5.4 -1.2Q2.6 1.4 0 1.4Q-2.6 1.4 -5.4 -1.2Z',f)+
cut('M-3.8 -1A3.8 2.2 0 1 0 3.8 -1A3.8 2.2 0 1 0 -3.8 -1Z',d)+dot(0,-0.6,1.2,f)+line('M-5.6 -1.6H5.6',d,0.9)+line('M-2.2 3.6Q0 5 2.2 3.6',d,0.8);
},
hedgehog:function(f,d){
var p=[[-9.4,6.4]],i,a,r;
for(i=0;i<=14;i++){a=Math.PI*(1-i/14*0.8);r=i%2?6.2:9.2;p.push([-1.4+r*Math.cos(a),5.8-r*Math.sin(a)*0.95]);}
p.push([5.6,0.6],[10.4,4.4],[9.4,6.4]);
return P(pts(p),f)+line('M-6.4 6.4V8.6M4 6.4V8.6',f,1.4)+dot(5.8,2.4,0.9,d)+dot(10.2,4.6,1,INK)+line('M3 1.2Q4 4.4 2.4 6',d,0.8);
},
wrench:function(f,d){
return'<g transform="rotate(40)">'+P('M-1.8 -3.6V9.2Q-1.8 10.6 0 10.6Q1.8 10.6 1.8 9.2V-3.6Z',f)+dot(0,-6.2,4.6,f,1)+cut('M-1.7 -11.4H1.7V-6H-1.7Z',d)+line('M0 2V8',d,0.8)+'</g>';
},
car:function(f,d){
return P('M-10 4.8V0.8Q-10 -0.4 -8.6 -0.6L-6 -1L-3.4 -5.6Q-2.8 -6.4 -1.8 -6.4H5.6Q6.8 -6.4 7.4 -5.2L9.4 -1Q10 -0.2 10 1V4.8Z',f)+
cut('M-2.4 -1.4L-0.6 -5H2.2V-1.4ZM3.4 -1.4V-5H5.2L6.8 -1.4Z',d)+dot(-5.6,5.2,2.8,f,1)+dot(5.6,5.2,2.8,f,1)+dot(-5.6,5.2,1,d)+dot(5.6,5.2,1,d)+line('M8.6 1.4H9.4',d,1);
},
toaster:function(f,d){
return P('M-5.6 -4V-9.2Q-5.6 -10.6 -3.4 -10.6Q-1.2 -10.6 -1.2 -9.2V-4Z',f)+P('M1.2 -4V-9.2Q1.2 -10.6 3.4 -10.6Q5.6 -10.6 5.6 -9.2V-4Z',f)+
P('M-8.8 -2Q-8.8 -5.8 -5.6 -5.8H5.6Q8.8 -5.8 8.8 -2V7.6H-8.8Z',f)+line('M8.8 0.4H10.4',f,1.4)+line('M-6.4 7.6V9.6M6.4 7.6V9.6',f,1.4)+line('M-8.8 3.4H8.8',d,1);
},
chilli:function(f,d){
return line('M-9.4 -4Q-11 -6.6 -9.2 -9.2',f,1.4)+
P('M-7.4 -6.4C-2 -7.4 5.4 -4 8.2 3.6C8.8 5.6 9 8 8.4 9.6C6.4 7 3.4 3 -0.6 0.4C-3.6 -1.4 -6.6 -1.6 -8.2 -1.8C-10 -2.2 -9.8 -5.8 -7.4 -6.4Z',f)+
P('M-8.8 -6.4Q-10.8 -4 -8.8 -1.6L-6.4 -2.4Q-7.6 -4 -6.4 -5.8Z',f)+line('M-4 -4.6C0.6 -4.4 4.4 -1.6 6.4 3.2',d,0.9);
},
lunchbox:function(f,d){
return dbl('M-4 -5.6V-7.6Q-4 -9.4 -2.2 -9.4H2.2Q4 -9.4 4 -7.6V-5.6',f,1.4)+P('M-9.6 -5.8H9.6V8.6H-9.6Z',f)+line('M-9.6 -1.4H9.6',d,1)+cut('M-1.8 -2.6H1.8V1.6H-1.8Z',d);
},
sock:function(f,d){
return P('M-2.6 -10.2H5.6V2.6L-0.4 9.2Q-2.8 11.2 -5.4 9.2L-8.4 6.4Q-10 4.2 -8.2 2.4L-2.6 -2.4Z',f)+line('M-2.6 -7.6H5.6M-2.6 -5.2H5.6',d,1.1)+line('M-6.6 5.4L-3.6 8.2',d,0.9);
},
tapemeasure:function(f,d){
return P('M-1.8 3H10V6.6H-1.8Z',f)+line('M10 2.4V7.4',f,1.2)+line('M1.4 3V4.6M3.6 3V5.2M5.8 3V4.6M8 3V5.2',d,0.7)+
P('M-9.6 -6.4Q-9.6 -9.4 -6.6 -9.4H3.6Q6.6 -9.4 6.6 -6.4V4.4H-9.6Z',f)+dot(-1.5,-2.5,4,d)+dot(-1.5,-2.5,1.6,f);
},
web:function(f,d){
var sp='',rg='',i,a,R;
for(i=0;i<8;i++){a=i*Math.PI/4+0.2;sp+='M0 -1L'+n2(10*Math.cos(a))+' '+n2(-1+10*Math.sin(a));}
[3.4,6.4,9].forEach(function(r){
for(i=0;i<=8;i++){
a=i*Math.PI/4+0.2;R=r;
var x=R*Math.cos(a),y= -1+R*Math.sin(a);
if(!i)rg+='M'+n2(x)+' '+n2(y);
else{var m=a-Math.PI/8;rg+='Q'+n2(R*0.78*Math.cos(m))+' '+n2(-1+R*0.78*Math.sin(m))+' '+n2(x)+' '+n2(y);}
}
});
return dbl(sp+rg,f,0.8)+dot(3.4,5.4,2.2,f,1)+dot(3.4,2.8,1.3,f,1)+line('M1.4 4.4L-0.2 3.4M1.4 6.4L-0.2 7.4M5.4 4.4L7 3.4M5.4 6.4L7 7.4',f,0.8);
},
dollop:function(f,d){
return line('M0.4 -8.6Q1.4 -10.4 3.4 -10.8',f,0.9)+dot(0,-2.2,6.2,f,1)+dot(-0.4,-8.4,1.8,f,1)+line('M-4.2 -2.4Q-3.8 -5.6 -0.6 -6.4',d,0.9)+
P('M-9.8 1.2H9.8Q9.2 7.2 3.4 8.2V9.4H6V10.6H-6V9.4H-3.4V8.2Q-9.2 7.2 -9.8 1.2Z',f)+line('M-8.6 3.2H8.6',d,0.9);
},
warthog:function(f,d){
return P('M-7.4 -6.6L-9.8 -9.8L-4.2 -8.4Q0 -10 4.2 -8.4L9.8 -9.8L7.4 -6.6Q8.8 -1 6 3.6Q4.6 9.8 0 9.8Q-4.6 9.8 -6 3.6Q-8.8 -1 -7.4 -6.6Z',f)+
dot(-3.4,-3.4,1.1,d)+dot(3.4,-3.4,1.1,d)+cut('M-3.6 5.6A3.6 2.6 0 1 0 3.6 5.6A3.6 2.6 0 1 0 -3.6 5.6Z',d)+dot(-1.3,5.6,0.8,f)+dot(1.3,5.6,0.8,f)+
P('M-3.6 4Q-8 3 -7.6 -1Q-6 2.4 -3.2 2.4Z',f)+P('M3.6 4Q8 3 7.6 -1Q6 2.4 3.2 2.4Z',f);
},
bulldozer:function(f,d){
return P('M-6.2 3.4H7.4Q10 3.4 10 6.2Q10 9 7.4 9H-6.2Q-8.8 9 -8.8 6.2Q-8.8 3.4 -6.2 3.4Z',f)+dot(-5.6,6.2,1.2,d)+dot(-1.6,6.2,1.2,d)+dot(2.6,6.2,1.2,d)+dot(6.8,6.2,1.2,d)+
P('M-6 3.4V-1.6H7V3.4Z',f)+P('M-3.8 -1.6V-8.4H3.6V-1.6Z',f)+cut('M-2.4 -7H2.2V-3.4H-2.4Z',d)+line('M5.4 -1.6V-5.6',f,1.3)+
line('M-8.6 1H-6',f,1.6)+P('M-10.6 -1.6Q-8.4 3 -10.6 9.6H-8.2V-1.6Z',f);
},
pin:function(f,d){
return P('M0 10.4C-3.6 4.6 -7 1.4 -7 -3.4A7 7 0 0 1 7 -3.4C7 1.4 3.6 4.6 0 10.4Z',f)+dot(0,-3.4,2.8,d)+line('M-9.6 9.6H-3M3 9.6H9.6',f,1.2);
},
gem:function(f,d){
return P('M-9.4 -2.6L-5 -8H5L9.4 -2.6L0 9.6Z',f)+line('M-9.4 -2.6H9.4M-5 -8L-2.4 -2.6L0 -8L2.4 -2.6L5 -8M-2.4 -2.6L0 9.6L2.4 -2.6',d,0.8)+
'<path d="'+starD(8.4,-8.6,2.6,0.8,4)+'" fill="'+f+'"/>';
},
vikinghelmet:function(f,d){
return P('M-6.6 -2.4Q-10.8 -4 -10 -10.4Q-8.4 -6.4 -5.2 -5.4Z',f)+P('M6.6 -2.4Q10.8 -4 10 -10.4Q8.4 -6.4 5.2 -5.4Z',f)+
P('M-7.4 2.6Q-7.4 -7.2 0 -7.2Q7.4 -7.2 7.4 2.6Z',f)+P('M-8.6 2.2H8.6V5.4H-8.6Z',f)+P('M-1.3 5.4H1.3V9.6L0 10.6L-1.3 9.6Z',f)+
dot(-5.6,3.8,0.7,d)+dot(-1.9,3.8,0.7,d)+dot(1.9,3.8,0.7,d)+dot(5.6,3.8,0.7,d)+line('M0 -7V2.2',d,0.9);
},
boxglove:function(f,d){
return P('M-6.6 -1.2C-8.8 -4.6 -6.8 -9.8 -1.6 -9.8H3.4C7.6 -9.8 9.2 -6 8.6 -1.6C8.2 1.6 6.6 3.4 5.8 4.2H-4.4C-5.6 2.8 -6 1.2 -6.6 -1.2Z',f)+
line('M-6.4 -1.6Q-3 -0.8 -1.8 -4.4',d,1)+P('M-4.8 4.2H6.2V9.8H-4.8Z',f)+line('M-4.8 7H6.2',d,1);
},
tile:function(f,d){
return P('M-10 3.4L-1 -7.6H1L10 3.4Z',f)+line('M-6.8 -0.4H6.8M-3.6 -4.2H3.6M-3.2 3.4V-0.4M3.2 3.4V-0.4M0 -0.4V-4.2',d,0.9)+cut('M4.4 -0.2H7.4L8.6 1.4H5.4Z',d)+
'<g transform="rotate(28 6.4 7.4)">'+P('M3.8 5.8H9V9H3.8Z',f)+'</g>'+line('M1 6.6L2.4 7.6M0.8 9L2.2 9.6',f,0.8);
},
bagel:function(f,d){
var o='<path d="'+ringD(0,0,9.4)+ringD(0,0,3.2)+'" fill="'+f+'" fill-rule="evenodd"/>';
[[-6,-4],[-2,-7.2],[3.4,-6.6],[6.8,-2.2],[6,3.8],[1.6,7],[-4,6.4],[-7.2,1.4]].forEach(function(p,i){
o+='<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx=".55" ry="1.1" transform="rotate('+(i*47)+' '+p[0]+' '+p[1]+')" fill="'+d+'" stroke="none"/>';
});
return o+line('M-6.4 -1Q-5 -5 -1 -6',d,0.7);
},
fax:function(f,d){
return P('M-5.4 -1.4V-10H5.4V-1.4Z',f)+line('M-3.4 -7.6H3.4M-3.4 -5.4H3.4M-3.4 -3.2H1',d,0.8)+
P('M-9.8 -1.6H9.8V7.8H-9.8Z',f)+line('M-7.2 1.4H3',d,1.2)+dot(5.4,1.4,0.8,d)+dot(7.6,1.4,0.8,d)+dot(5.4,4,0.8,d)+dot(7.6,4,0.8,d)+line('M-7.2 4.6H2',d,0.8);
},
eyemask:function(f,d){
return line('M3.6 -10.4H7.4L3.6 -6.8H7.4',f,1.3)+
P('M-9.8 -0.6C-9.8 -4.4 -5 -4.4 0 -2.4C5 -4.4 9.8 -4.4 9.8 -0.6C9.8 4.4 5.6 5.6 0 3C-5.6 5.6 -9.8 4.4 -9.8 -0.6Z',f)+
line('M-6.6 0Q-4.4 2 -2.2 0M2.2 0Q4.4 2 6.6 0',d,1.1)+line('M-9.6 -1.6Q-10.6 -6 -7.6 -8.6',f,1);
},
falafel:function(f,d){
return dot(-4.4,-3.4,3.2,f,1)+dot(4.4,-3.4,3.2,f,1)+dot(0,-5.6,3.2,f,1)+dot(-4.4,-3.4,0.8,d)+dot(4.4,-3.4,0.8,d)+dot(0,-5.6,0.8,d)+
P('M-9.6 -2.4Q0 0.6 9.6 -2.4Q9.6 8.8 0 9.6Q-9.6 8.8 -9.6 -2.4Z',f)+line('M-7.6 1.6Q0 3.8 7.6 1.6',d,0.9);
},
fox:function(f,d){
return P('M-9.6 -9.6L-3.6 -4.6Q0 -5.6 3.6 -4.6L9.6 -9.6L8.6 -1Q8.2 3.4 0 10Q-8.2 3.4 -8.6 -1Z',f)+
cut('M-7.4 -7.2L-4.2 -4.8L-6.8 -3.6ZM7.4 -7.2L4.2 -4.8L6.8 -3.6Z',d)+
cut('M-8.2 0Q-3.6 0 0 4.4Q3.6 0 8.2 0Q5.6 5.4 0 9.4Q-5.6 5.4 -8.2 0Z',d)+dot(0,8.2,1.2,INK)+line('M-4.8 -2.2L-2.4 -1.4M4.8 -2.2L2.4 -1.4',d,1.2);
},
slingshot:function(f,d){
return P('M-1.4 10.2V1.6L-6.6 -4.6V-9.8H-4.2V-5.4L0 -0.8L4.2 -5.4V-9.8H6.6V-4.6L1.4 1.6V10.2Z',f)+line('M-5.4 -8.6Q0 -2.4 5.4 -8.6',f,0.9)+dot(0,-4.6,1.7,f,1)+
line('M-1.4 4.4H1.4M-1.4 6.6H1.4M-1.4 8.8H1.4',d,0.7);
},
lanyard:function(f,d){
return dbl('M-6.4 -10.4L-1.6 0M6.4 -10.4L1.6 0',f,1.6)+P('M-1.8 -0.4H1.8V1.8H-1.8Z',f)+P('M-6.2 1.6H6.2V10.4H-6.2Z',f)+
cut('M-4.6 3.2H-0.8V7H-4.6Z',d)+line('M0.8 4H4.6M0.8 6.2H4.6M-4.6 8.8H4.6',d,0.8);
},
gazebo:function(f,d){
return dbl('M-8 0V9.4M8 0V9.4M-2.8 0V9.4M2.8 0V9.4',f,1.3)+P('M-10.4 9H10.4V10.6H-10.4Z',f)+
P('M-10.4 -1.4L0 -9.8L10.4 -1.4Z',f)+dot(0,-10.2,1.1,f)+P('M-9.6 -1.4H9.6V0.4Q8 2.4 6.4 0.4Q4.8 2.4 3.2 0.4Q1.6 2.4 0 0.4Q-1.6 2.4 -3.2 0.4Q-4.8 2.4 -6.4 0.4Q-8 2.4 -9.6 0.4Z',f)+
line('M0 -9.4L-3.6 -1.4M0 -9.4L3.6 -1.4',d,0.8);
},
stapler:function(f,d){
return P('M-10 4.6H10V8H-10Z',f)+P('M-10 3.6Q-10 -0.6 -6.6 -1.6L8.4 -4.2Q10 -4.4 10 -2.8V3.6Z',f)+dot(-7.6,2.4,1.1,d)+line('M-4.6 1.8L8 -0.6',d,0.9);
},
blouse:function(f,d){
return P('M-4.2 -8.6L-9.6 -4.6Q-10.6 -0.8 -7.6 0.8L-5.4 -0.4V9.8H5.4V-0.4L7.6 0.8Q10.6 -0.8 9.6 -4.6L4.2 -8.6Z',f)+
line('M-4.2 -8.6Q-3.4 -6.2 -1.8 -7Q-0.8 -4.8 0 -6.4Q0.8 -4.8 1.8 -7Q3.4 -6.2 4.2 -8.6',d,1)+dot(0,-2.4,0.8,d)+dot(0,1.2,0.8,d)+dot(0,4.8,0.8,d)+
line('M-8.6 -2.4Q-7.4 -1.4 -6.4 -3M8.6 -2.4Q7.4 -1.4 6.4 -3',d,0.8);
},
bushhat:function(f,d){
return P('M-6 0.6L-9.4 -6.4L-5 -3.2Z',f)+P('M-5.6 0.4Q-6 -7.4 0 -7.8Q6 -7.4 5.6 0.4Z',f)+P('M-10.4 1.6Q0 -2 10.4 1.6Q9.6 4.6 0 3.8Q-9.6 4.6 -10.4 1.6Z',f)+
line('M-5.6 -1.4H5.6',d,1.2)+line('M0 -7.6V-5',d,0.8);
},
worried:function(f,d){
return dot(-0.6,1,9,f,1)+line('M-6.4 -3.8L-2.8 -5.6M5.2 -3.8L1.6 -5.6',d,1.2)+dot(-4,-1,1.2,d)+dot(2.8,-1,1.2,d)+
line('M-5 5.6Q-3.8 4 -2.2 5.4Q-0.6 6.8 1 5.4Q2.6 4 3.8 5.6',d,1.1)+P('M8.4 -10.6Q10.8 -7.2 10.4 -6.2A2 2 0 0 1 6.6 -6.2Q6.4 -7.2 8.4 -10.6Z',f);
},
backpack:function(f,d){
return dbl('M-2.2 -8.4Q0 -10.8 2.2 -8.4',f,1.2)+P('M-7.2 -3.6Q-7.2 -8.8 0 -8.8Q7.2 -8.8 7.2 -3.6V8.4Q7.2 10.2 5.4 10.2H-5.4Q-7.2 10.2 -7.2 8.4Z',f)+
line('M-7.2 -2.4Q0 0.6 7.2 -2.4',d,1)+line('M-4.6 2.4H4.6V7.6H-4.6Z',d,0.9)+line('M-1.6 3.8H1.6',d,0.9);
},
mic:function(f,d){
return dbl('M-6 -4Q-6 2.6 0 2.6Q6 2.6 6 -4M0 2.6V8.4',f,1.2)+P('M-6.2 8.2H6.2V10.4H-6.2Z',f)+
P('M-4.4 -4.4C-4.4 -8.4 -2.4 -10.2 0 -10.2C2.4 -10.2 4.4 -8.4 4.4 -4.4C4.4 -1.4 2.4 0.4 0 0.4C-2.4 0.4 -4.4 -1.4 -4.4 -4.4Z',f)+
line('M-4 -6.4H4M-4.2 -4H4.2M-3.4 -1.6H3.4M0 -10V0',d,0.7);
},
roller:function(f,d){
return P('M-9.8 1H-7V10.2H-9.8ZM-5.4 1H-3V10.2H-5.4Z',f)+dbl('M6.6 -6.2H8.8V-0.4H0V3.2',f,1.2)+P('M-1.4 3H1.4V10.4H-1.4Z',f)+
P('M-8.4 -9.8H5.4Q6.8 -9.8 6.8 -8.4V-4Q6.8 -2.6 5.4 -2.6H-8.4Q-9.8 -2.6 -9.8 -4V-8.4Q-9.8 -9.8 -8.4 -9.8Z',f)+line('M-6.6 -9.4V-3M-3 -9.4V-3M0.6 -9.4V-3M4.2 -9.4V-3',d,0.8);
},
basket:function(f,d){
return dbl('M-6.4 -2Q-6.4 -10.2 0 -10.2Q6.4 -10.2 6.4 -2',f,1.4)+P('M-9 -1.6H9L7.2 9.6H-7.2Z',f)+line('M-8 2.4H8M-7.6 5.8H7.6M-4 -1.6L-3.6 9.6M0 -1.6V9.6M4 -1.6L3.6 9.6',d,0.8)+
P('M-10 -3.6H10V-0.6H-10Z',f)+cut('M-8.4 -3.6H-5.6V-0.6H-8.4ZM-2.8 -3.6H0V-0.6H-2.8ZM2.8 -3.6H5.6V-0.6H2.8Z',d);
},
braces:function(f,d){
return dbl('M-5.6 -10.4L-4.6 4M5.6 -10.4L4.6 4',f,2)+P('M-8.6 3.6H8.6V10.4H1.4L0 7.4L-1.4 10.4H-8.6Z',f)+
P('M-6 2H-3.2V5H-6ZM3.2 2H6V5H3.2Z',f)+line('M-8.6 6H-1.6M1.6 6H8.6',d,0.8);
},
spotlight:function(f,d){
return P('M-10.2 -6.4H-4.4Q-6.2 0 -3 6.4Q-2.6 8.4 -4.4 9.6H-10.2Z',f)+P('M10.2 -6.4H4.4Q6.2 0 3 6.4Q2.6 8.4 4.4 9.6H10.2Z',f)+
line('M-7.6 -6V9.4M-5.6 -6Q-6.6 1 -5 6M7.6 -6V9.4M5.6 -6Q6.6 1 5 6',d,0.8)+
P('M-10.4 -10.4H10.4V-6.2Q7.8 -4.2 5.2 -6.2Q2.6 -4.2 0 -6.2Q-2.6 -4.2 -5.2 -6.2Q-7.8 -4.2 -10.4 -6.2Z',f)+P('M-10.4 9.2H10.4V10.8H-10.4Z',f);
},
pie:function(f,d){
return line('M-2.4 -6.8Q-3.4 -8.4 -2.4 -10.2M2.4 -6.8Q1.4 -8.4 2.4 -10.2',f,1)+P('M-10 1.2H10L7.6 8.2H-7.6Z',f)+
P('M-9.6 1.4Q-9.6 -5.6 0 -5.6Q9.6 -5.6 9.6 1.4Z',f)+line('M-3.4 -2.8L-1.6 -1.6M1.6 -1.6L3.4 -2.8',d,1)+line('M-9 3.6H9',d,0.9);
},
eggcup:function(f,d){
return P('M0 -10.2C3.8 -10.2 5.6 -4.2 5.6 -1.4C5.6 1.6 3.2 2.6 0 2.6C-3.2 2.6 -5.6 1.6 -5.6 -1.4C-5.6 -4.2 -3.8 -10.2 0 -10.2Z',f)+
line('M-5 -5L-3.2 -3.6L-1.4 -5L0.4 -3.6L2.2 -5L4.2 -3.8',d,0.9)+
P('M-6.6 -1.6H6.6Q6.6 4.4 1.8 5.4V7.6H5.6V9.8H-5.6V7.6H-1.8V5.4Q-6.6 4.4 -6.6 -1.6Z',f);
},
lolly:function(f,d){
return P('M-1.4 4H1.4V9.8Q1.4 10.6 0 10.6Q-1.4 10.6 -1.4 9.8Z',f)+P('M-5.6 -6.4Q-5.6 -10.4 0 -10.4Q5.6 -10.4 5.6 -6.4V4.6H-5.6Z',f)+
line('M-5.6 -3.6L5.6 -6.6M-5.6 0.8L5.6 -2.2',d,1.1)+line('M5.6 2.6Q6.6 4.6 5.6 5.6',f,0.9);
},
sweets:function(f,d){
return P('M-4.4 0L-10.2 -4.6V4.6Z',f)+P('M4.4 0L10.2 -4.6V4.6Z',f)+'<ellipse rx="5.8" ry="4.8" fill="'+f+'"/>'+
line('M-2.6 -4.4L-0.6 4.6M1.4 -4.6L3.2 4',d,1)+line('M-8.6 -2L-5.6 -0.6M-8.6 2L-5.6 0.6M8.6 -2L5.6 -0.6M8.6 2L5.6 0.6',d,0.7);
},
marker:function(f,d){
return'<g transform="rotate(38)">'+P('M-2.2 -6.2L-1 -10.2H1L2.2 -6.2Z',f)+P('M-2.8 -6.4H2.8V10H-2.8Z',f)+P('M-3.2 4.4H3.2V10.6H-3.2Z',f)+line('M-1.4 -3.4V2',d,1)+'</g>';
},
swivel:function(f,d){
return P('M-5 -10.2H5Q6 -10.2 6 -9.2V-1.2H-6V-9.2Q-6 -10.2 -5 -10.2Z',f)+line('M-3.6 -7.4H3.6',d,0.9)+dbl('M-7.6 -3V0.4M7.6 -3V0.4M0 3V6.6M0 6.6L-6.8 8.8M0 6.6L6.8 8.8M0 6.6V9.4',f,1.3)+
P('M-7 0.2H7V3H-7Z',f)+dot(-7,9.4,1.1,f,1)+dot(7,9.4,1.1,f,1)+dot(0,10,1.1,f,1);
},
remote:function(f,d){
return line('M6.2 -9.4Q8.6 -7.4 8.2 -4.4M8.4 -11Q11.4 -8 10.6 -3.8',f,1)+
'<g transform="rotate(-24)">'+P('M-3.8 -9.6Q-3.8 -10.6 -2.8 -10.6H2.8Q3.8 -10.6 3.8 -9.6V9.6Q3.8 10.6 2.8 10.6H-2.8Q-3.8 10.6 -3.8 9.6Z',f)+dot(0,-6.6,1.6,d)+
[-1.6,1.6].map(function(x){return[-2,1,4,7].map(function(y){return dot(x,y,0.8,d);}).join('');}).join('')+'</g>';
},
bucket:function(f,d){
return dbl('M2.6 -10.6L-1 -3',f,1.2)+dbl('M-6.4 -3Q0 -8.4 6.4 -3',f,0.8)+P('M-7.6 -2.4H7.6L6 9.8H-6Z',f)+P('M-8.6 -3.8H8.6V-1.6H-8.6Z',f)+
line('M-6.6 2H6.6',d,1)+line('M-4 -1.6Q-4.6 1 -3 1.6M-1.6 -1.6Q-1 0.8 0.4 1.2',d,0.8);
},
beanbag:function(f,d){
return P('M-9.6 6.6C-10.6 1.6 -7.6 -6.4 -1.2 -8.4C3.4 -9.8 4.4 -6 6.2 -2.8C8.4 0.6 10.6 3.6 9.6 7C8.6 9.8 -8.4 10.2 -9.6 6.6Z',f)+
line('M-6.6 2.4Q-1 0.4 4.4 3.4M-1.6 -7.6Q-3 -2.4 -1.2 0.8',d,0.9);
},
hanger:function(f,d){
return dbl('M0 -6.4V-7.8Q0 -10.2 2.2 -10.2Q4.2 -10.2 4.2 -8.4',f,1.3)+
'<path d="M0 -6.6L10.2 4.4Q10.6 5.8 9.2 5.8H-9.2Q-10.6 5.8 -10.2 4.4ZM0 -3.4L-6.8 3.4H6.8Z" fill="'+f+'" fill-rule="evenodd"/>';
},
duck:function(f,d){
return P('M-9.4 2.6Q-9.4 9.6 -1 9.6H5Q9.8 9.6 9.8 3.4L10.6 -2.2Q7.6 0 4.6 0.6H-6Q-9.4 0.6 -9.4 2.6Z',f)+dot(-2.6,-4.6,4.8,f,1)+
P('M-7 -5.6L-10.8 -3.6L-7 -2.2Z',f)+dot(-3.6,-5.8,1.1,d)+line('M0 4.4Q3.6 2.4 6.6 4.4',d,1.1);
},
trampoline:function(f,d){
return dbl('M-8.6 0V8.4M8.6 0V8.4M-3.4 1.8V9.6M3.4 1.8V9.6',f,1.3)+'<ellipse cy="-0.4" rx="10.2" ry="3.4" fill="'+f+'"/>'+'<ellipse cy="-0.4" rx="7.6" ry="2.2" fill="'+d+'" stroke="none"/>'+
dot(0,-9.4,1.7,f,1)+dbl('M0 -7.6V-4.6M-2.6 -7L0 -6.2L2.6 -7M-1.8 -2.8L0 -4.6L1.8 -2.8',f,0.8);
},
steak:function(f,d){
return'<g transform="rotate(-35)">'+dot(-9.4,-1.6,1.8,f,1)+dot(-9.4,1.6,1.8,f,1)+dot(9.4,-1.6,1.8,f,1)+dot(9.4,1.6,1.8,f,1)+
P('M-9.6 -1.3H9.6V1.3H-9.6Z',f)+'<ellipse rx="6.6" ry="5.4" fill="'+f+'"/>'+line('M-3.6 -2.8Q0 -4.2 3.6 -2.6M-2.4 1.6Q0.6 3 3.4 1.4',d,0.9)+'</g>';
},
fork:function(f){
return'<g transform="rotate(16)">'+P('M-1.2 -1.4V9.4Q-1.2 10.6 0 10.6Q1.2 10.6 1.2 9.4V-1.4Q4.6 -2.4 4.6 -6V-10.4H3.4V-5.4H1.8V-10.4H0.6V-5.4H-0.6V-10.4H-1.8V-5.4H-3.4V-10.4H-4.6V-6Q-4.6 -2.4 -1.2 -1.4Z',f)+'</g>';
},
spicerack:function(f,d){
var o=P('M-10.2 6.4H10.2V8.6H-10.2Z',f)+line('M-8.6 8.6V10.4M8.6 8.6V10.4',f,1.2);
[[-9.4,-2.4],[-3.2,-5.2],[3,-1.8]].forEach(function(j){
var x=j[0],y=j[1];
o+=P('M'+n2(x)+' '+n2(y+2)+'H'+n2(x+5.6)+'V6.4H'+n2(x)+'Z',f)+P('M'+n2(x-0.3)+' '+n2(y)+'H'+n2(x+5.9)+'V'+n2(y+2)+'H'+n2(x-0.3)+'Z',f)+
cut('M'+n2(x+1)+' '+n2(y+4)+'H'+n2(x+4.6)+'V'+n2(y+6.4)+'H'+n2(x+1)+'Z',d);
});
return o;
},
sink:function(f,d){
return dbl('M2.6 0V-7.4Q2.6 -9.6 0 -9.6Q-2.6 -9.6 -2.6 -7',f,1.6)+dbl('M1 -4.4H4.4',f,1.2)+line('M-2.6 -4.6V-3',f,1)+
P('M-10.2 -0.4H10.2L8 8.6H-8Z',f)+line('M-9.4 1.4H9.4',d,1)+dot(0,4.8,1.2,d);
},
washer:function(f,d){
return P('M-8.4 -10H8.4V10H-8.4Z',f)+line('M-8.4 -6H8.4',d,1)+dot(-5.6,-8.1,0.9,d)+dot(-2.8,-8.1,0.9,d)+cut('M3 -8.8H6.4V-7.4H3Z',d)+
dot(0,2.2,5.6,d)+dot(0,2.2,3.8,f)+line('M-2 3.4Q0 0 2.2 1.6',d,0.9);
},
fan:function(f,d){
return line('M0 -10.6V-5.6',f,1.4)+P('M-1.8 -4Q-6 -6.6 -10.4 -4.8Q-6 -1.4 -1.8 -2.8Z',f)+P('M1.8 -4Q6 -6.6 10.4 -4.8Q6 -1.4 1.8 -2.8Z',f)+
P('M-1.4 -2.2Q-2.8 3.6 0 8.4Q2.8 3.6 1.4 -2.2Z',f)+dot(0,-3.6,2.6,f,1)+dot(0,-3.6,0.9,d)+line('M-7.6 -4.6L-3 -3.6M7.6 -4.6L3 -3.6M0 0V6',d,0.7);
},
ovenglove:function(f,d){
return dbl(ringD(0.4,-11.2,1.4),f,0.9)+P('M-5.4 0C-8.8 -2.2 -10.6 0 -9.4 2.4L-5.4 6.2Z',f)+
P('M-5.6 9.6V-1.8C-5.6 -7.6 -3.4 -10.2 0.4 -10.2C4.2 -10.2 6 -7.4 6 -3.4V9.6Z',f)+line('M-4.4 -4L3 -9.4M-4.6 1.6L5.6 -6M-3.2 5.6L5.8 -1.2',d,0.8)+P('M-6.6 6.4H7V10.4H-6.6Z',f);
},
paperclip:function(f){
return'<g transform="rotate(30)">'+dbl('M-1.4 -5.6V6Q-1.4 8 0.4 8Q2.2 8 2.2 6V-7Q2.2 -10 -0.8 -10Q-4 -10 -4 -7V7.6Q-4 10.6 -0.4 10.6Q4.4 10.6 4.4 7.6V-4',f,1.4)+'</g>';
},
table:function(f,d){
return dbl('M-7.4 0.4L-8.6 9.6M7.4 0.4L8.6 9.6M-3.8 0.4L-4.4 6.4M3.8 0.4L4.4 6.4',f,1.3)+P('M-10.2 -2.6H10.2V0.6H-10.2Z',f)+
dbl(ringD(3.4,-6.2,1.6),f,1)+P('M-2.8 -9.4H2.6V-2.6H-2.8Z',f)+line('M-1.2 -11.2Q-2 -12.4 -1.2 -13.4',f,0.8);
},
jigsaw:function(f){
return P('M-7.6 -7.6H-2.6A2.6 2.6 0 1 1 2.6 -7.6H7.6V-2.6A2.6 2.6 0 1 1 7.6 2.6V7.6H2.6A2.6 2.6 0 1 0 -2.6 7.6H-7.6V2.6A2.6 2.6 0 1 0 -7.6 -2.6Z',f);
},
peg:function(f,d){
return dbl('M-10.6 -5.6H10.6',f,0.8)+
'<g transform="rotate(-12)">'+P('M-2.8 -9.4H-0.2V10.4H-1.4Q-2.8 10.4 -2.8 9Z',f)+P('M0.2 -9.4H2.8V9Q2.8 10.4 1.4 10.4H0.2Z',f)+line('M-2.8 0.6H2.8M-2.8 2H2.8',d,0.8)+'</g>';
},
leafblower:function(f,d){
var leaf=function(x,y,a){return'<path d="M0 -2.6Q2.4 0 0 2.6Q-2.4 0 0 -2.6Z" transform="translate('+x+' '+y+') rotate('+a+')" fill="'+f+'"/>';};
return P('M3 -3.6L10.4 3.6L8.6 5.4L1.2 -0.2Z',f)+P('M-9.2 -3.6Q-9.2 -7.6 -5.2 -7.6H0Q2.8 -7.6 2.8 -4.8V2.4H-9.2Z',f)+cut('M-6.6 -6.2H-0.6V-4.4H-6.6Z',d)+
leaf(6.4,8.4,40)+leaf(9.4,-2.6,-30)+leaf(3.4,8.8,110);
},
bus:function(f,d){
var o=P('M-10 -8.6Q-10 -9.8 -8.8 -9.8H8.8Q10 -9.8 10 -8.6V6.6H-10Z',f);
[-8.4,-4,0.4,4.8].forEach(function(x){o+=cut('M'+x+' -8H'+n2(x+3.4)+'V-4.8H'+x+'Z',d);});
[-8.4,-4,0.4].forEach(function(x){o+=cut('M'+x+' -2.4H'+n2(x+3.4)+'V0.8H'+x+'Z',d);});
return o+cut('M5.2 -2.4H8.2V5.2H5.2Z',d)+dot(-5.6,6.8,2.6,f,1)+dot(4.8,6.8,2.6,f,1)+dot(-5.6,6.8,0.9,d)+dot(4.8,6.8,0.9,d);
},
butterdish:function(f,d){
return P('M-10.2 5.2H10.2L8.6 8.4H-8.6Z',f)+P('M-8 5.2V-1.6Q-8 -4.4 -5.2 -4.4H5.2Q8 -4.4 8 -1.6V5.2Z',f)+P('M-1.6 -4.4V-6.6H1.6V-4.4Z',f)+line('M-5.4 -1.6Q-5.4 -2.6 -4.4 -2.6H-1.6',d,0.8);
},
waffle:function(f,d){
return'<g transform="rotate(10)">'+P('M-7.4 -8.6H7.4Q8.6 -8.6 8.6 -7.4V7.4Q8.6 8.6 7.4 8.6H-7.4Q-8.6 8.6 -8.6 7.4V-7.4Q-8.6 -8.6 -7.4 -8.6Z',f)+
line('M-4.3 -8.6V8.6M0 -8.6V8.6M4.3 -8.6V8.6M-8.6 -4.3H8.6M-8.6 0H8.6M-8.6 4.3H8.6',d,0.9)+'</g>';
},
sausagedog:function(f,d){
return line('M-9.6 0.4Q-11.2 -2.6 -9.8 -4.6',f,1.2)+line('M-6.6 4.4V7.4M-3 4.4V7.4M3 4.4V7.4M6.4 4.4V7.4',f,1.4)+
P('M-8 -1.4H6Q8.6 -1.4 8.6 1.2V4.8H-8Q-10 4.8 -10 1.8Q-10 -1.4 -8 -1.4Z',f)+dot(7.4,-3.4,3.2,f,1)+P('M9.6 -4.4L11.4 -2.6L9.4 -1.4Z',f)+
P('M5.8 -5.4Q4.2 -1.6 6.2 0.2Q7 -2.6 6.6 -5.2Z',f)+dot(8.4,-4.2,0.7,d)+line('M-6 1.6H5',d,0.8);
},
easel:function(f,d){
return dbl('M0 -10.6L-7.6 10.4M0 -10.6L7.6 10.4M0 -6V10.4',f,1.3)+P('M-7.2 -7.8H7.2V3.4H-7.2Z',f)+
cut('M-5.6 2L-2 -2.6L0.6 0.4L2.6 -1.6L5.6 2Z',d)+dot(3.4,-4.8,1.3,d)+P('M-8.8 3.2H8.8V5H-8.8Z',f);
},
bin:function(f,d){
return P('M-6.8 -5.6H6.8L5.6 8H-5.6Z',f)+line('M-2.6 -3V5.4M1.8 -3V5.4',d,0.9)+P('M-8 -8.4H8.8V-5.6H-8Z',f)+dbl('M8.8 -7V-10',f,1.2)+dot(4.6,8.2,2.2,f,1)+dot(4.6,8.2,0.8,d);
},
hairbrush:function(f,d){
var o='<g transform="rotate(-35)">'+P('M-1.6 0H1.6V10.4Q1.6 11.2 0 11.2Q-1.6 11.2 -1.6 10.4Z',f)+P('M-5 -5A5 6.4 0 1 0 5 -5A5 6.4 0 1 0 -5 -5Z',f);
[-2.8,0,2.8].forEach(function(x){[-8.4,-5,-1.6].forEach(function(y){if(!(Math.abs(x)>2&&y=== -8.4))o+=dot(x,y,0.75,d);});});
return o+'</g>';
},
roundabout:function(f,d){
var o=dot(0,0,9.6,f,1),i;
for(i=0;i<3;i++)o+='<g transform="rotate('+(i*120)+')">'+line('M-3.6 -4.6Q0 -7 3.6 -4.6',d,1.6)+cut('M3 -7.2L6.2 -3.4L1.6 -3.2Z',d)+'</g>';
return o;
},
stickynote:function(f,d){
return P('M-8.6 -8.6H8.6V3.6L3.6 8.6H-8.6Z',f)+P('M3.6 8.6L4.6 4.6L8.6 3.6Z',f)+line('M-6 -5.2H5.6M-6 -2H4M-6 1.2H2',d,1);
},
iron:function(f,d){
return dbl('M-3 -2.6Q-3 -8.4 2.6 -8.4H7.6Q8.8 -8.4 8.8 -6.2V-2.6',f,1.6)+P('M-10.2 6.4Q-9.2 -2.6 2 -2.6H8.8Q10.4 -2.6 10.4 -0.6V6.4Z',f)+
line('M-9.4 4.4H10.4',d,0.9)+dot(4,1,1,d);
},
pogo:function(f,d){
return'<g transform="rotate(12)">'+dbl('M0 -10.4V10.4M-4.6 -8.6H4.6',f,1.4)+dbl('M0 1.6L-2.4 2.8L2.4 4.2L-2.4 5.6L2.4 7L0 8.2',f,0.9)+P('M-4.8 -0.2H4.8V1.4H-4.8Z',f)+'</g>'+
line('M-8.4 8Q-6.6 10.2 -4.8 8M5 8.6Q6.6 10.4 8.4 8.6',f,0.8);
},
cow:function(f,d){
return line('M-4.6 -6.6Q-9.4 -7.2 -9.8 -10.6M4.6 -6.6Q9.4 -7.2 9.8 -10.6',f,1.4)+
P('M-9.8 -4.6L-5.4 -6.8L-5.6 -3.4ZM9.8 -4.6L5.4 -6.8L5.6 -3.4Z',f)+P('M-5.6 -5.2Q-5.6 -8.4 0 -8.4Q5.6 -8.4 5.6 -5.2V3H-5.6Z',f)+
P('M-6.2 2.6Q-6.2 -0.4 0 -0.4Q6.2 -0.4 6.2 2.6V6.4Q6.2 9.8 0 9.8Q-6.2 9.8 -6.2 6.4Z',f)+dot(-2.8,-3.8,1.1,d)+dot(2.8,-3.8,1.1,d)+dot(-2.4,5,1,d)+dot(2.4,5,1,d)+
cut('M-1.4 -8.2Q0 -6 1.4 -8.2Z',d);
},
beacon:function(f,d){
var o='';
[-10.2,-5.8,-1.4].forEach(function(x){o+=P('M'+x+' 5.6H'+n2(x+2.8)+'L'+n2(x+2.2)+' 10.2H'+n2(x-0.6)+'Z',f);});
return o+dbl('M6 -3.4V10.4',f,1.5)+line('M6 -0.6V0.6M6 3V4.2M6 6.6V7.8',d,1.1)+dot(6,-6.6,3.6,f,1)+line('M4.4 -8.2Q5 -9 6 -9.2',d,0.8);
},
imp:function(f,d){
return P('M-6.4 -1.6L-10.6 -7.2L-4.6 -4.6Z',f)+P('M6.4 -1.6L10.6 -7.2L4.6 -4.6Z',f)+dot(0,1.4,7.4,f,1)+P('M-1.8 -5.4Q0 -10.8 2.2 -5.6Z',f)+
cut('M-5 -1.4L-1.6 -0.2L-4.2 0.8ZM5 -1.4L1.6 -0.2L4.2 0.8Z',d)+cut('M-4.4 3Q0 7.8 4.4 3Q0 4.6 -4.4 3Z',d);
},
roast:function(f,d){
return dbl('M-9.4 0H10.6M-9.4 0V4.4H-7.2',f,1.2)+
P('M-6.6 -4.4Q0 -7.4 5.8 -3Q8 0 5.8 3Q0 7.4 -6.6 4.4Q-8.8 0 -6.6 -4.4Z',f)+dot(7.4,-2.6,1.6,f,1)+
line('M-3.8 -3.6Q-2.2 0 -3.8 3.6M0 -4.6Q1.6 0 0 4.6M3.6 -3.6Q5 0 3.6 3.4',d,0.9)+line('M-4.6 -8.4Q-5.6 -9.6 -4.6 -10.8M0 -8.4Q-1 -9.6 0 -10.8M4.6 -8.4Q3.6 -9.6 4.6 -10.8',f,0.9);
},
watermelon:function(f,d){
return P('M-10.4 -2.6A10.4 10.4 0 0 0 10.4 -2.6Z',f)+line('M-8.6 -0.6A8.6 8.6 0 0 0 8.6 -0.6',d,0.9)+
dot(-4.4,1.6,0.8,d)+dot(0,3.4,0.8,d)+dot(4.4,1.6,0.8,d)+dot(-2.2,-0.4,0.8,d)+dot(2.2,-0.4,0.8,d);
},
jar:function(f,d){
return P('M-6.6 -5.4H6.6Q7.6 -5.4 7.6 -4.2V8.6Q7.6 10 6.2 10H-6.2Q-7.6 10 -7.6 8.6V-4.2Q-7.6 -5.4 -6.6 -5.4Z',f)+P('M-7.4 -9.6H7.4V-5.4H-7.4Z',f)+
line('M-5.6 -8.2V-6.8M-2 -8.2V-6.8M2 -8.2V-6.8M5.6 -8.2V-6.8',d,0.8)+cut('M-5 -1.6H5V5.6H-5Z',d)+dot(0,2,1.9,f);
},
smoothie:function(f,d){
return dbl('M1.6 -6L4.4 -10.6H7.4',f,1.1)+P('M-5.6 -6.4H5.6L4 10.2H-4Z',f)+line('M-5.2 -2.6H5.2',d,1)+dot(-5.6,-7.2,2.6,f,1)+line('M-5.6 -7.2L-3.6 -9',d,0.7);
},
flipflop:function(f,d){
return'<g transform="rotate(-22)">'+P('M0 -10.4C4.4 -10.4 5.6 -6.4 5 -1.6C4.6 2 4.4 5.6 4.6 7.4C4.8 9.6 2.6 10.8 0 10.8C-2.6 10.8 -4.8 9.6 -4.6 7.4C-4.4 5.6 -4.6 2 -5 -1.6C-5.6 -6.4 -4.4 -10.4 0 -10.4Z',f)+
line('M0 -6.6L-4.4 -0.6M0 -6.6L4.4 -0.6',d,1.3)+dot(0,-6.6,1,d)+'</g>';
}
};
Object.keys(MASCOTS).forEach(function(k){EMBLEMS[k]=MASCOTS[k];});



var MOTIFS={
NAM:['quiver','windpump','sun','hill'],RSA:['mesa','baobab','windpump','sun'],ENG:['acorn','tree','teacup','umbrella','crown'],
IND:['palm','elephant','mango','feather','kite'],AUS:['southern','surfboard','windpump','sun','leaf'],NZL:['kiwi','sheep','hill','wave'],
PAK:['kite','mango','lantern','hill'],SRI:['elephant','palm','teacup','leaf'],WIN:['palm','steelpan','sun','wave'],
BAN:['boat','wave','teacup','mango'],AFG:['pomegranate','kite','hill','lantern'],IRE:['clover','tower','umbrella','sheep'],
ZIM:['baobab','rocks','sun','bird'],NED:['windmill','tulip','wave','bell'],SCO:['antlers','tower','umbrella','hill'],
USA:['cactus','star','tower','bird'],
NEP:['hill','kite','sun','bird'],CAN:['tree','hill','wave','lighthouse'],UAE:['palm','tower','boat','sun'],
OMA:['boat','palm','lantern','wave'],
ITA:['tower','bell','leaf','sun'],PNG:['bird','palm','wave','hill']
};
function starD(cx,cy,ro,ri,n){
var d='';
for(var i=0;i<n*2;i++){
var r=i%2?ri:ro,a= -Math.PI/2+i*Math.PI/n;
d+=(i?'L':'M')+n2(cx+r*Math.cos(a))+' '+n2(cy+r*Math.sin(a));
}
return d+'Z';
}
var EMBLEM_IDS=Object.keys(EMBLEMS);

var POOL=['bats','ball','stumps','cap','crown','star','sun','wave','hill','leaf','tree','tower','anchor','bird','lighthouse','bell','teacup','key','kite','lantern'];









var LEAGUE_ROWS=[

'Rowdy Chancers Bengaluru|diamond|plain|dice|#6A2C91|#E8B83A','Mumbai Insomniacs|seal|plain|alarm|#0B4F8A|#F7D21E',
'Chennai Filter Coffees|seal|plain|tumbler|#F9CD05|#1B3E8A','Kolkata Night Owls|heater|chief|owl|#0E5C63|#F4F4F4',
'Sunblockers Hyderabad|seal|plain|shades|#F4F4F4|#3FA9F5','Jaipur Desert Coolers|flat|pale|cooler|#EA1A85|#254AA5',
'Lucknow Good Manners|hexagon|chief|tophat|#00AEEF|#1C2C5B','Delhi Flyovers|heater|chief|flyover|#17479E|#EF1B23',
'Punjab Parathas|heater|pale|paratha|#A6192E|#C8C9CC','Gujarat Swings|octagon|plain|swing|#0B1020|#DBA514',

'Sydney Sizzlers|hexagon|pale|grill|#1E6FD9|#FFE14D','Sydney Rumbles|diamond|plain|drum|#97D700|#141414',
'Melbourne Cool Changes|star|plain|thermo|#00B13F|#98FF98','Melbourne Latecomers|heater|pale|hourglass|#B81E2A|#1A1A1A',
'Brisbane Humidity|seal|plain|drop|#00B3C4|#0A2A31','Adelaide Dry Spells|octagon|chief|wateringcan|#009FDF|#E8DCC0',
'Perth Heatwaves|flat|bend|haze|#FF8000|#1A1A1A','Hobart Hailstones|hexagon|chief|hail|#69359C|#A9D6F5',

'Dhaka Rush Hour|heater|chief|trafficlight|#1530C8|#C8102E','Chattogram Ferrymen|octagon|pale|boat|#0E6B47|#F2C230',
'Sylhet Downpours|seal|plain|raincloud|#8EE000|#14264A','Rajshahi Silkworms|hexagon|bend|caterpillar|#F7D21E|#E73501',
'Noakhali Shrimp Farmers|diamond|plain|shrimp|#FF6A13|#14264A','Rangpur Rickshaws|flat|chief|rickshaw|#1E9BF0|#F2C230',

'Cape Town Southeasters|seal|plain|mesa|#0044AA|#D1AB3E','Joburg Super Kids|flat|pale|top|#E8B83A|#22262B',
'Durban Lifeguards|hexagon|chief|lifebuoy|#00A3E0|#14264A','Pretoria Jacarandas|heater|chief|jacaranda|#A07CD6|#1E1033',
'Paarl Pearls|flat|pale|oyster|#EA0774|#254AA5','Eastern Cape Pineapples|seal|plain|pineapple|#FF6600|#141414',

'Christchurch Punters|heater|pale|punt|#C8102E|#141414','Auckland Roadworks|seal|plain|cone|#5BC2E7|#14264A',
'Wellington Windsocks|flat|chief|windsock|#1A1A1A|#E8C547','Dunedin Hill Starts|octagon|bend|hillstart|#7A1F3D|#F4F4F4',
'Hamilton Milk Tankers|hexagon|chief|churn|#F4F4F4|#2F6DB5','Napier Art Decos|diamond|plain|deco|#00843D|#FFB81C',

'Lahore Lanterns|seal|plain|lantern|#B81E2A|#9EE620','Karachi Sea Views|heater|chief|binoculars|#1530C8|#C8102E',
'Islamabad Unbothered|octagon|pale|deckchair|#002051|#F21F23','Peshawar Storytellers|flat|chief|book|#F7D21E|#141414',
'Quetta Gladioli|hexagon|bend|gladiolus|#D63384|#2E7D32','Multan Mangoes|diamond|plain|mango|#F28C28|#2E7D32',
'Sialkot Stitchers|seal|plain|ball|#F4F4F4|#14264A','Hyderabad Hawkers|heater|pale|cart|#1A1A1A|#800010',

'MI London|seal|plain|crown|#004BA0|#D1AB3E','London Spirit|heater|chief|star|#062C8F|#C8102E',
'Manchester Super Giants|flat|pale|bolt|#0052A5|#E8B83A','SunRisers Leeds|hexagon|bend|sun|#F26522|#22262B',
'Southern Brave|flat|chief|shield|#00A859|#14264A','Welsh Fire|heater|pale|flame|#D7141A|#2E7D32',
'Birmingham Phoenix|seal|plain|wing|#3E4C59|#FF6B00','Trent Rockets|octagon|chief|arrow|#FEE600|#C8102E',

'Colombo Tuk-Tuks|seal|plain|tuktuk|#F7D21E|#D7263D','Kandy Floss|heater|chief|floss|#4B1A7A|#F48FB1',
'Galle Force Winds|octagon|pale|gust|#006D5B|#141414','Jaffna Crabs|flat|chief|crab|#1A2FA8|#E8C547',
'Dambulla Wholesalers|hexagon|bend|crate|#E07A1F|#F4F4F4',

'Port of Spain Kite Riders|seal|plain|kite|#F26B1D|#2A2E33','Barbados Flying Fish|octagon|chief|flyer|#1E5AA8|#F7D21E',
'Guyana Riverboats|heater|chief|steamer|#BE1E2D|#FFC20E','Jamaica Tall Orders|flat|pale|ladder|#141414|#F4F4F4',
'St Lucia Cocoa Pods|diamond|plain|cocoapod|#66CCFF|#FCD116','St Kitts Sugar Trains|hexagon|chief|train|#F4ECD8|#C8102E',
'Antigua Sandpipers|seal|plain|sandpiper|#FCD116|#CE1126',

'Dublin Drizzle|heater|chief|umbrella|#169B62|#FFD700','Belfast Puddles|flat|pale|welly|#6CB4E4|#14264A',
'Glasgow Midges|seal|plain|midge|#3C2A79|#7FD1F2','Edinburgh Sea Fog|heater|pale|lighthouse|#9AA4AE|#FFD700',
'Rotterdam Clogs|octagon|chief|clog|#133A32|#FF6600','Amsterdam Bicycles|hexagon|bend|bicycle|#FF6600|#141414',

'Texas Super Kayaks|flat|chief|kayak|#D94F8A|#FFFFFF','New York Minutes|seal|plain|stopwatch|#1F2BAE|#D8A733',
'Seattle Salmon|hexagon|bend|salmon|#141414|#94C83C','San Francisco Start-Ups|octagon|chief|bulb|#F47A20|#1E2952',
'Washington Blossoms|heater|pale|petals|#D61F2C|#05163E','Los Angeles Stunt Doubles|star|plain|clapper|#7A2E9A|#141414',

'Dubai Mall Walkers|seal|plain|shopbag|#1530C8|#D1AB3E','Dubai Abras|heater|chief|abra|#8B5A2B|#3FA9F5',
'Abu Dhabi Date Palms|octagon|plain|palm|#4B1A7A|#E8B83A','Sharjah Bookworms|flat|chief|book|#F7D21E|#14264A',
'Ras Al Khaimah Zip Lines|hexagon|bend|zipline|#E73501|#F4F4F4','Al Ain Camel Traders|diamond|plain|camel|#2E8B57|#E8DCC0',

'Kathmandu Temple Monkeys|seal|plain|monkey|#C8102E|#F2C230','Chitwan Bathing Elephants|heater|chief|elephant|#2E7D32|#A9D6F5',
'Janakpur Painted Peacocks|star|plain|peacock|#1C7C9C|#E8B83A','Biratnagar Mill Cats|octagon|pale|cat|#4A4E57|#F28C28',
'Karnali Apples|flat|chief|apple|#7A4A2A|#E8DCC0','Lumbini Sarus Cranes|hexagon|chief|crane|#F4F4F4|#C8102E',
'Sudurpaschim Swamp Deer|heater|pale|antlers|#6B3FA0|#E8C547','Pokhara Swan Boats|diamond|plain|swanboat|#3FA9F5|#F4F4F4',

'Kabul Naan Bakers|seal|plain|naan|#1E5AA8|#F4ECD8','Kandahar Figs|heater|chief|fig|#B0182A|#2E7D32',
'Herat Carpet Weavers|octagon|plain|rug|#0E6B47|#C8102E','Mazar White Pigeons|hexagon|chief|bird|#F4F4F4|#2F6DB5',
'Khost Pine Nuts|flat|pale|pinecone|#C9A15A|#2E7D32'
];
var LEAGUE={};
LEAGUE_ROWS.forEach(function(r){
var p=r.split('|');
LEAGUE[str(p[0]).toLowerCase().replace(/[^a-z0-9]+/g,'')]={name:p[0],shape:p[1],division:p[2],emblem:p[3],a:p[4],b:p[5]};
});
var SCHOOL_EMBLEMS=['book','bell','tower','scroll'];



var WORDS={
wave:'river riverside rivers sea seas seashore beach bay wave waves kayak kayaks surf surfers shanties paddling pools whale lake lakes tide tides buoyant swimmers sprinklers watering',
hill:'hill hills hillcrest mount mountain mountains valley peak peaks dune dunes highlands ridge heights',
teacup:'tea teapots teapot urns kettles kettle cups mugs flasks tuck biscuits egg',
stick:'retirees pensioners veterans',
leaf:'hedgers hedge hedges hedgehogs leaf leaves allotments radishes rhubarbs garden gardens gardeners orangery pomegranate plum maple cranberry',
tree:'wood woods woodshed forest acorns oak oaks orchard pines trees',
anchor:'dock docks dockers dockside harbour marina sailors anchors',
crown:'king kings queen queens prince princes crown kingpin kingpins kingsize kingswing kingstorm guvnor gentlemen lords majesty regal imperial',
star:'star stars sheriffs allstars comets rhinestones glamour',
sun:'sun suns sunshine sunny sizzlers balmy summer heat heaters warmers campfire toasters scorchers',
bird:'pigeons nightingales pheasants kingfishers magpie magpies eagles birds bird swallows gulls ducks feather falcons hawks owls robins',
lighthouse:'lighthouse lighthouses beacon beacons fog coastguard',
bell:'bell bells alarm clocks drills dial bike chimes',
key:'key keys locksmiths latches vaults locks',
tower:'tower towers castle castles fort forts grandstand turret citadel',
bats:'willow bats batters hitters sloggers chancers',
ball:'ball balls bowl bowlers seamers spinners quicks yorkers bouncers dodgeball tape cherry',
stumps:'stumps wickets bails slip slips crease nets innings keepers',
kite:'kite kites kitefliers',
lantern:'lantern lanterns lamps lamp lamplighters bulbs lightbulbs',
umbrella:'umbrella umbrellas drizzle rain raincoats anoraks wellies mildew gale puddles storm monsoon showers',
cone:'cones traffic roundabouts roundabout bumps zebra satnavs hatchbacks buses',
book:'book books bookends scorecards scholastic pencil pens staplers clips photocopiers',
scroll:'scroll scrolls diploma charter fountain'
};

var WORDS_4={
helmet:'constabulary police constables coppers bobbies',
whistle:'whistle whistles referees umpires',
pick:'mine mines miners copper quarry quarrymen coal reef granite',
wheat:'grain paddy harvest harvesters farmers farmhouse hay bales wheat maize',
salmon:'fish fishermen prawns mussel mussels trout herring sardines',
bolt:'electricity hydro power sparks volts electric lightning',
envelope:'postal mail mailboxes post letters postmen',
frog:'bullfrogs frogs frog puddock toads',
gear:'mills mill factory works riveters bearings engineers mechanics textile industrial',
pot:'cookers pantries pantry kitchen ovens oven pots stew roasts mixers',
shirt:'knitwear tweed jackets hangers clothes washing laundry jumpers socks ironing dryers',
wheel:'carts cart wheelbarrows wheels wheel cheese camel tractors cabs kombi',
spade:'shovels shovel spades spade potting turf',
house:'house customs houses porch greenhouses tenements cottage cottages chimney',
horseshoe:'horse horses racecourse cavalcades stables jockeys',
cap:'caps cap capped',
phone:'telephone telephones phones remote',
wall:'walls wall stone cobbles bricks ramparts',
train:'trains train freight railway locomotive steam commuters',
lifebuoy:'life lifeguards lifebuoys',
drop:'water waterschap',
pomegranate:'pomegranate pomegranates',
mango:'mango mangoes',
tumbler:'tumblers coffee',
boat:'ships ship container ferry ferrymen launch boats',
anchor:'dock docks dockers dockside harbour marina sailors anchors shipyard port wharfies havenploeg',
sheep:'woolshed wool merino sheep lambs',
ladder:'stepladders ladders ladder window',
deckchair:'loungers hammocks swings deckchairs',
plug:'extension plugs',
sunhat:'hats hat',
bicycle:'bike bikes bicycles cyclists fietsers',
alarm:'alarm clocks',
midge:'mosquito midges dragonflies',
rocks:'rock rocks climbers',
palm:'palmyras palms coconut coconuts island islands',
tree:'wood woods woodshed forest acorns oak oaks orchard orchards pines pine trees groves mangroves hickory kameeldoorn',
bell:'bell bells drills dial chimes fire brigade emergency cattle',
wave:'river riverside rivers sea seas seashore beach bay wave waves kayak kayaks surf surfers shanties paddling pools whale lake lakes lakeside tide tides buoyant swimmers sprinklers watering canal lagoon creek slootspringers',
lantern:'lantern lanterns lamps lamp lamplighters bulbs lightbulbs glassblowers',
tulip:'tulpenveld lilies tulips',
key:'key keys locksmiths latches vaults locks bank savings',
book:'book books bookends scorecards scholastic pencil pens staplers clips photocopiers university office storytellers notes',
cone:'cones traffic roundabouts roundabout bumps zebra satnavs hatchbacks buses turnpikes interstate',
ball:'ball balls bowl bowlers seamers spinners quicks yorkers bouncers dodgeball tape cherry windball',
leaf:'hedgers hedge hedges hedgehogs leaf leaves allotments radishes rhubarbs garden gardens gardeners orangery plum maple cranberry sprouting'
};
var GENERIC={super:'star',royal:'crown',old:'teacup',light:'lantern',speed:'cone'};


var WORDS_5={
speedbump:'bumps',rug:'carpet carpets rugs weavers',flatwhite:'whites lattes',gnome:'gnomes',hedgehog:'hedgehogs',
wrench:'plumbers spanners',car:'hatchbacks cars',toaster:'toasters',chilli:'salsas chillies',lunchbox:'lunchboxes',
sock:'socks',tapemeasure:'measures',web:'cobwebs webs spiders',dollop:'dollops',warthog:'warthogs',bulldozer:'bulldozers',
pin:'satnavs',gem:'rhinestones gems',vikinghelmet:'tykings vikings',boxglove:'lightweights boxers',tile:'tiles',
bagel:'bagels',fax:'fax photocopiers',eyemask:'jetlags',falafel:'falafels',fox:'foxtrots foxes',slingshot:'rapscallions',
lanyard:'lanyards',gazebo:'gazebos',stapler:'staplers',blouse:'blouses',bushhat:'bushwhackers',worried:'worriers',
backpack:'backpacks',mic:'comedians',roller:'stripers',basket:'picnic',braces:'braces',spotlight:'stagehands',
pie:'pies vents rolls',eggcup:'egg',lolly:'lollies',sweets:'mixtures',marker:'marker',swivel:'swivel',remote:'remote',
bucket:'mop',beanbag:'bean',hanger:'hangers',duck:'ducks',trampoline:'trampolines',steak:'ribs',fork:'forks',
spicerack:'spice',sink:'sinks',washer:'dryers dishwashers',fan:'fans',ovenglove:'gloves',paperclip:'clips',
table:'tables',jigsaw:'jigsaws',peg:'pegs washing',leafblower:'blowers',bus:'buses',butterdish:'butter',
waffle:'wafflers waffles',sausagedog:'excluders',easel:'easels',tophat:'mountebanks',bin:'bins',hairbrush:'hairbrushes',
roundabout:'roundabouts',stickynote:'sticky',iron:'ironing',pogo:'pogo',cow:'cattle',beacon:'zebra',imp:'imps',
roast:'roasts',watermelon:'watermelons',jar:'marmalades',smoothie:'smoothies',flipflop:'flops',

acorn:'acorns',bulb:'bulbs lightbulbs',shrimp:'prawns',wateringcan:'watering',
deckchair:'loungers',feather:'dusters',bicycle:'bike',phone:'dial',tuktuk:'auto',caterpillar:'silk',

welly:'wellies puddling',lantern:'hurricane corner',petals:'frangipani',crate:'fruit',leaf:'bracken',tree:'msasa',windmill:'windvang',bird:'hornbills'
};

var SCHOOL_WORDS={
tower:'tower towers castle fort grandstand turret king kings kingpins kingsize kingswing kingstorm prince royal guvnor',
bell:'bell bells cadence ringroad clamour jamboree alarm thrill',
book:'scholastic grammar science gifted scorecards fantastica idle',
scroll:'charter fountain pen diploma newcomers'
};
function wordMap(src){var m={};Object.keys(src).forEach(function(k){src[k].split(' ').forEach(function(w){m[w]=k;});});return m;}
var KW=wordMap(WORDS),SKW=wordMap(SCHOOL_WORDS),KW4=wordMap(WORDS_4);
Object.keys(KW4).forEach(function(w){KW[w]=KW4[w];});
function wordsOf(name){return str(name).toLowerCase().replace(/['\u2019]/g,'').split(/[^a-z0-9]+/).filter(Boolean);}
var KW5=null;
function emblemFor(name,school){
var w=wordsOf(name),i,gen=null;
if(!KW5)KW5=wordMap(WORDS_5);
if(!school)for(i=0;i<w.length;i++)if(KW5[w[i]])return KW5[w[i]];
for(i=0;i<w.length;i++){
if(school){if(SKW[w[i]])return SKW[w[i]];continue;}
if(KW[w[i]])return KW[w[i]];
if(!gen&&GENERIC[w[i]])gen=GENERIC[w[i]];
}
return gen;
}


var MOTTOS=['TEA AT FOUR','HEAD DOWN','ELBOW UP','LEAVE IT','WE ALSO BOWL','CALL LOUDLY','RUN IT','STAY IN','ON THE UP',
'BAT STRAIGHT','CATCH IT','SHOES ON','NETS AT SIX','MATHS LATER','SPIN TO WIN','NO DUCKS','HIT THE GAPS',
'PITCH IT UP','WE TRIED','LAUNCH IT','BAT TILL TEA','ALWAYS A RUN','WATCH IT','NEVER DIVE'];


function norm(n){return str(n).toLowerCase().replace(/[^a-z0-9]+/g,'');}
var INDEX=null;
function index(){
if(INDEX)return INDEX;
var ix={},PD=TC.ProData,D=TC.Data,add=function(t,kind,extra){
if(!t|| !t.name)return;
var k=norm(t.name);
if(!ix[k]){ix[k]={name:t.name,code:t.code||t.id||'',kit:t.kit||null,kind:kind};if(extra)for(var e in extra)ix[k][e]=extra[e];}
};
try{
if(PD){

var lc=typeof PD.localClubs==='function'?PD.localClubs():null;
(PD.CLUBS||[]).forEach(function(t){add(t,'club',lc?{nation:lc}:null);});
(PD.FRANCHISES||[]).forEach(function(t){add(t,'franchise',{nation:t.nation||null,city:t.city||null,short:t.short||null});});
(PD.OVERSEAS||[]).forEach(function(t){add(t,'franchise',{nation:t.nation||null,city:t.city||null,short:t.short||null});});
(PD.ALL_SIDES||[]).forEach(function(t){add(t,'franchise',{nation:t.nation||null,city:t.city||null,short:t.short||null});});
(PD.NATIONS||[]).forEach(function(n){(n.provinces||[]).concat(n.second||[]).forEach(function(t){add(t,'domestic',{nation:n.code,region:t.region||null});});});
var S=PD.SCHOOLS||{},P=PD.SCHOOL_PICK||{};
Object.keys(S).forEach(function(c){(S[c]||[]).forEach(function(t,i){add(t,'school',{nation:c,slot:i});});});
Object.keys(P).forEach(function(c){(P[c]||[]).forEach(function(t){add(t,'school',{nation:c,slot:8});});});
}
if(D)(D.TEAMS||[]).forEach(function(t){add(t,'club');});
}catch(e){}

if(PD)INDEX=ix;
return ix;
}
function isSchool(t){
return!!t&&typeof t==='object'&&(t.kind==='sch'||t.kind==='school'||t.level==='school'|| /^sch:/.test(str(t.ref))||t.school===true);
}

function resolve(team){
var t=team&&typeof team==='object'?team:{name:str(team)};

var name=str(t.name||t.shortName||t.short||t.id),hit=t.edited?null:index()[norm(name)]||null;
var code=str(hit&&hit.code?hit.code:(t.code||t.short||t.id||'')).toUpperCase();
if(!/^[A-Z0-9]{2,4}$/.test(code))code=initials(name);
return{name:hit?hit.name:name,code:code.slice(0,4),kit:(hit&&hit.kit)||t.kit||null,school:hit?hit.kind==='school':isSchool(t),
kind:hit?hit.kind:KIND[str(t.level||t.kind)]||'club',nation:hit&&hit.nation?hit.nation:(/^[A-Z]{3}$/.test(str(t.nation))?t.nation:null),
slot:hit?hit.slot: -1,league:hit&&hit.kind==='franchise'?LEAGUE[norm(hit.name)]||null:null,
place:hit?hit.region||hit.city||null:null};
}



function nickOf(R){
var n=str(R.name).replace(/\s+(XI|CC|FC|C\.C\.)$/i,'').replace(/['\u2019]\d+$/,'').trim(),p=str(R.place);
if(p&&n.length>p.length+1){
if(n.indexOf(p+' ')===0)n=n.slice(p.length+1);
else if(n.slice(-p.length-1)===' '+p)n=n.slice(0,-p.length-1);
}
var w=n.split(/\s+/).filter(Boolean);
while(w.length>1&&w.join(' ').length>18)w.shift();
return upper(w.join(' ')||R.code);
}
var KIND={club:'club',domestic:'domestic',dom:'domestic',franchise:'franchise',tpl:'franchise',school:'school',sch:'school'};
function initials(name){
var p=str(name).replace(/\b(CC|XI|FC|THE)\b/gi,'').trim().split(/\s+/).filter(Boolean);
if(p.length>=2)return(p[0][0]+p[1][0]+(p[2]?p[2][0]:p[1][1]||'')).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'XI';
return(p[0]||'XI').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'XI';
}


function colorsOf(kit,seed,keep){
kit=kit||{};
var a=hex6(kit.shirt,null),b=hex6(kit.accent||kit.helmet,null);
if(!a){var hu=seed%360;a=hsl(hu,0.52,0.36);b=b||hsl((hu+150)%360,0.7,0.58);}
if(!b)b=lum(a)>0.3?NAVY:CREAM;


if(!keep&&contrast(a,b)<1.5)b=lum(a)>0.18?shade(b,0.52):mixC(b,'#FFFFFF',0.55);
if(contrast(a,b)<(keep?1.08:1.5))b=lum(a)>0.18?NAVY:CREAM;

var c=hex6(kit.trim,null);
if(!c){
var tr=hex6(kit.trousers,null),he=hex6(kit.helmet,null);
c=tr&&minC(tr,[a,b])>=1.35?tr:he&&minC(he,[a,b])>=1.35?he:lum(a)>0.3?shade(a,0.36):mixC(a,'#FFFFFF',0.62);
}

var cand=[c,b,CREAM,GOLD],e=null,best=0;
cand.forEach(function(x){var m=minC(x,[a,b]);if(m>best+0.15){best=m;e=x;}});
if(best<1.3)e=lum(a)>0.3?NAVY:CREAM;

var rs=(seed>>>7)%10,order=rs<6?[CREAM,c,b]:rs<8?[c,CREAM,b]:[b,CREAM,c],r=CREAM;
for(var i=0;i<order.length;i++){var o=order[i];if(contrast(o,inkOn(o))>=4.5&&contrast(o,a)>=1.4&&contrast(o,b)>=1.2){r=o;break;}}
return{a:a,b:b,c:c,e:e,r:r,ink:inkOn(r)};
}
function hsl(hh,s,l){
var cc=(1-Math.abs(2*l-1))*s,x=cc*(1-Math.abs((hh/60)%2-1)),m=l-cc/2,r=0,g=0,b=0;
if(hh<60){r=cc;g=x;}else if(hh<120){r=x;g=cc;}else if(hh<180){g=cc;b=x;}else if(hh<240){g=x;b=cc;}else if(hh<300){r=x;b=cc;}else{r=cc;b=x;}
return toHex((r+m)*255,(g+m)*255,(b+m)*255);
}
var DESIGNS={};




var FAMILY={ENG:'county',SCO:'county',IRE:'county',NED:'county',RSA:'oldboys',ZIM:'oldboys',NAM:'oldboys',NZL:'oldboys',AUS:'oldboys',
IND:'gym',PAK:'gym',BAN:'gym',SRI:'gym',AFG:'gym',WIN:'gym',USA:'usa',NEP:'gym',UAE:'gym',OMA:'gym',CAN:'county',
ITA:'county',PNG:'oldboys'};
var FORMS={county:{club:'heater',domestic:'heater',school:'flat'},oldboys:{club:'flat',domestic:'flat',school:'heater'},
gym:{club:'seal',domestic:'seal',school:'heater'},usa:{club:'octagon',domestic:'octagon',school:'flat'}};
function shapeOf(R,seed){
var F=FORMS[FAMILY[R.nation]]||null,nat=F?F.club:['heater','flat','seal'][mix(seed,11)%3];
if(R.school)return F?F.school:mix(seed,12)%2?'flat':'heater';
if(R.kind==='franchise')return nat==='seal'?'octagon':'seal';
return F?F[R.kind==='domestic'?'domestic':'club']:nat;
}



var MONO_STOP= /^(XI|CC|FC|THE|OF|AND|ON|CLUB|SPORTS|CRICKET|SCHOOL|COLLEGE|IX|II|III|IV)$/;
var MONO_BAD= /^(SS|SSS|KKK|FU|ASS|FAG|WTF|SEX|CUM|TIT|NIG|FUK|GAY|POO|PIS|WC|SA|NSD)$/;
function monogram(R,league){
var code= /^[A-Z]{2,4}$/.test(R.code)?R.code.slice(0,3):'';
if((league||R.kind==='franchise')&&code)return code.replace('SS','S');
var w=str(R.name).replace(/['\u2019]\d+/g,'').split(/[^A-Za-z0-9]+/).filter(function(x){return x&& !/^\d+$/.test(x)&& !MONO_STOP.test(x.toUpperCase());});
var m=w.map(function(x){return x[0];}).join('').toUpperCase().slice(0,3)||code||'XI';
if(MONO_BAD.test(m)|| /SS|KKK/.test(m))m=m[0];
return m;
}


function metalOf(c,league){
var m=onBg(c.a,league?[c.b,CREAM,GOLD,NAVY]:[c.b,c.c,GOLD,CREAM,NAVY],league?2:2.6);

if(Math.max(contrast(c.a,NAVY),contrast(m,NAVY))<2)m=onBg(c.a,[GOLD,CREAM],2);
return m;
}
function design(team){
var R=resolve(team),k=R.kit||{};
var key=norm(R.name)+'|'+R.code+'|'+[k.shirt,k.accent,k.trim,k.trousers,k.helmet].join(',')+'|'+(R.school?'s':'')+(R.nation||'')+'|'+R.kind;
if(DESIGNS[key])return DESIGNS[key];
var seed=hash('crest:'+norm(R.name||R.code)),col=colorsOf(R.kit,seed);
var shape=shapeOf(R,seed),division=shape==='seal'||mix(seed,13)%3?'plain':'chief';


var mo= !R.school&&MOTIFS[R.nation]?MOTIFS[R.nation]:null;
var emblem=emblemFor(R.name,R.school)||(R.school?SCHOOL_EMBLEMS[mix(seed,4)%SCHOOL_EMBLEMS.length]:
mo&&mix(seed,7)%10<8?mo[mix(seed,8)%mo.length]:POOL[mix(seed,4)%POOL.length]);

var L=R.league;
if(L){
col=colorsOf({shirt:L.a,accent:L.b,trousers:k.trousers},seed,true);
shape=L.shape;division=L.shape!=='seal'&&L.division==='chief'?'chief':'plain';emblem=L.emblem;
}
col.m=metalOf(col,!!L);
var y=mix(seed,5);
var est=R.kind==='franchise'?2008+y%12:R.school?(R.slot===8?1948+y%46:1858+y%110):R.kind==='domestic'?1859+y%100:1862+y%118;
var motto=null;
if(R.school)motto=MOTTOS[(R.slot>=0?hash('motto:'+(R.nation||''))+R.slot*7:mix(seed,6))%MOTTOS.length];
var d={name:R.name,code:R.code,seed:seed,school:R.school,kind:R.kind,nation:R.nation||null,shape:shape,division:division,emblem:emblem,
colors:col,est:est,motto:motto,mono:monogram(R,!!L),key:key,league: !!L,nick:nickOf(R)};
DESIGNS[key]=d;
return d;
}

function dist(x,y){var p=rgb(x),q=rgb(y);return Math.sqrt((p[0]-q[0])*(p[0]-q[0])+(p[1]-q[1])*(p[1]-q[1])+(p[2]-q[2])*(p[2]-q[2]));}
function alike(D1,D2){return!!D1&& !!D2&&D1.key!==D2.key&&dist(D1.colors.a,D2.colors.a)<80;}

function awayOf(D){
var A={},c={},k;
for(k in D)if(Object.prototype.hasOwnProperty.call(D,k))A[k]=D[k];
for(k in D.colors)if(Object.prototype.hasOwnProperty.call(D.colors,k))c[k]=D.colors[k];
c.a=D.colors.m;c.m=D.colors.a;A.colors=c;A.key=D.key+'|away';A.away=true;
return A;
}









function upper(s){return str(s).toUpperCase();}
function scaleAt(k,cy){return'matrix('+k+' 0 0 '+k+' '+n2(20*(1-k))+' '+n2((cy===undefined?23:cy)*(1-k))+')';}

function onBg(bg,prefs,min){
var i;
for(i=0;i<prefs.length;i++)if(prefs[i]&&contrast(prefs[i],bg)>=(min||2.2))return prefs[i];
var all=prefs.concat([CREAM,INK]),best=CREAM,bc=0;
for(i=0;i<all.length;i++)if(all[i]&&contrast(all[i],bg)>bc){bc=contrast(all[i],bg);best=all[i];}
return best;
}
var SENT_F='#010203',SENT_D='#030201',BORD=0.84;



function chargeAt(D,cx,cy,box,f,bg,w){
var s=box/20,g;
if(D.emblem==='ball')g='<circle r="8.2" fill="'+f+'"/><path d="M-2.6 -7.6Q1.6 0 -2.6 7.6M0.6 -8Q4.8 0 0.6 8" fill="none" stroke="'+bg+'" stroke-width="1.2"/>';
else{
g=EMBLEMS[D.emblem]?EMBLEMS[D.emblem](SENT_F,SENT_D,bg):'';
g=g.replace(/#[0-9A-Fa-f]{6}\b/g,function(x){x=x.toUpperCase();return x===SENT_F?f:x===INK?INK:bg;});
}
return'<g transform="translate('+n2(cx)+' '+n2(cy)+') scale('+n2(s)+')" stroke="'+INK+'" stroke-width="'+n2(w*1.7/s)+'" stroke-linejoin="round" paint-order="stroke">'+g+'</g>';
}

function monoText(txt,cx,cy,fill,maxW,k){
txt=str(txt);
var n=txt.length,fs=(n<=1?24:n===2?19.5:15.5)*(k||1),est=0,i;
for(i=0;i<n;i++)est+=(/[IJ1]/.test(txt[i])?0.28: /[MW]/.test(txt[i])?0.74:0.52)*fs;
var fit=est>maxW?' textLength="'+n2(maxW)+'" lengthAdjust="spacingAndGlyphs"':'';
return'<text x="'+n2(cx)+'" y="'+n2(cy+fs*0.35)+'" text-anchor="middle" font-family="'+FONT+'" font-weight="800" font-size="'+n2(fs)+'"'+fit+
' fill="'+fill+'"'+(lum(fill)<0.16?'':' stroke="'+INK+'" stroke-width="1.3" stroke-linejoin="round" paint-order="stroke"')+'>'+esc(txt)+'</text>';
}

function ringText(txt,r,fs,fill,top,maxDeg){
var cw=function(ch){return/[IJ1 .'\u2019]/.test(ch)?0.3: /[MW]/.test(ch)?0.72:0.5;};
var tot=0,i,out='';
for(i=0;i<txt.length;i++)tot+=cw(txt[i])*fs+0.25;
var maxL=(maxDeg||250)*Math.PI/180*r;
if(tot>maxL){var k=maxL/tot;fs*=k;tot=maxL;}
var a=(top? -Math.PI/2:Math.PI/2)+(top? -1:1)*tot/r/2;
for(i=0;i<txt.length;i++){
var w=cw(txt[i])*fs+0.25,mid=a+(top?1: -1)*(w/2)/r;
var x=20+r*Math.cos(mid),y=23+r*Math.sin(mid),rot=mid*180/Math.PI+(top?90: -90);
if(txt[i]!==' ')out+='<text x="'+n2(x)+'" y="'+n2(y)+'" transform="rotate('+n1(rot)+' '+n2(x)+' '+n2(y)+')" text-anchor="middle" font-size="'+n2(fs)+'">'+esc(txt[i])+'</text>';
a+=(top?1: -1)*w/r;
}
return'<g font-family="'+FONT+'" font-weight="800" fill="'+fill+'">'+out+'</g>';
}
function ringDots(fill){
var o='';
for(var i=0;i<12;i++){var an=i*Math.PI/6;o+='<circle cx="'+n2(20+15*Math.cos(an))+'" cy="'+n2(23+15*Math.sin(an))+'" r=".75" fill="'+fill+'"/>';}
return o;
}


function sealMarkup(D,size){
var c=D.colors,sm=size==='sm',lg=size==='lg',sh=SHAPES.seal,rIn=sm?12.8:12.2,out='';
out+='<path d="'+sh.d+'" fill="'+c.m+'"/>';
out+='<circle cx="20" cy="23" r="'+rIn+'" fill="'+c.a+'" stroke="'+INK+'" stroke-width="'+(sm?1.4:1.1)+'"/>';
if(sm)out+=monoText(D.mono,20,23,c.m,20.5,0.86);
else out+=chargeAt(D,20,23,lg?19:17,c.m,c.a,lg?0.6:0.75);
if(lg){
var dx=15.1*Math.cos(0.62),dy=23+15.1*Math.sin(0.62);
out+='<g class="tc-crest-est tc-crest-ring">'+ringText(upper(D.name).replace(/['\u2019]/g,''),13.7,4.3,c.a,true,236)+ringText(String(D.est),16.3,3.9,c.a,false,60)+
'<circle cx="'+n2(20-dx)+'" cy="'+n2(dy)+'" r=".9" fill="'+c.a+'"/><circle cx="'+n2(20+dx)+'" cy="'+n2(dy)+'" r=".9" fill="'+c.a+'"/></g>';
}else if(!sm)out+=ringDots(c.a);
out+='<path d="'+sh.d+'" fill="none" stroke="'+INK+'" stroke-width="'+(sm?3.2:2.6)+'"/>';
return out;
}


function shieldMarkup(D,size){
if(D.shape==='seal')return sealMarkup(D,size);
var c=D.colors,sm=size==='sm',lg=size==='lg',shape=SHAPES[D.shape]?D.shape:'heater',shp=SHAPES[shape],cy=shp.cy,k=shp.k||1,out='';
var inner=scaleAt(BORD,cy);
out+='<path d="'+shp.d+'" fill="'+c.m+'"/>';
out+='<path d="'+shp.d+'" transform="'+inner+'" fill="'+c.a+'" stroke="'+INK+'" stroke-width="'+n2((sm?1.3:1)/BORD)+'"/>';

if(lg)out+='<path d="'+shp.d+'" transform="'+scaleAt(0.75,cy)+'" fill="none" stroke="'+c.m+'" stroke-width="'+n2(0.6/0.75)+'"/>';
if(sm){
out+=monoText(D.mono,20,cy+(shape==='heater'||shape==='flat'?0.4:0),c.m,27*k,k);
}else{
var cyC=cy,box=(lg?20.5:17)*k;
if(D.division==='chief'){
var chiefY=shape==='octagon'?15.4:14.6,cb=cy+(chiefY-cy)*BORD,top=cy+((shape==='heater'?4.6:3.4)-cy)*BORD;
out+='<path d="'+cutD(shape,'chief',[-1,chiefY])+'" transform="'+inner+'" fill="'+c.m+'" stroke="'+INK+'" stroke-width="'+n2(1/BORD)+'"/>';
var ry=(top+cb)/2+0.6;

(lg?[20]:[13.2,20,26.8]).forEach(function(x){out+='<circle cx="'+x+'" cy="'+n2(ry)+'" r="2" fill="'+c.a+'" stroke="'+INK+'" stroke-width=".7"/>';});
if(lg){
var yy=String(D.est);
out+='<g class="tc-crest-est" font-family="'+FONT+'" font-weight="800" font-size="5" text-anchor="middle" fill="'+c.a+'"><text x="13.4" y="'+n2(ry+1.8)+'">'+yy.slice(0,2)+'</text><text x="26.6" y="'+n2(ry+1.8)+'">'+yy.slice(2)+'</text></g>';
}
cyC=cb+(cy+19*BORD-cb)/2-0.4;box=(lg?16.5:14)*k;
}
if(lg)cyC-=shape==='heater'||shape==='flat'?1.2:0.4;
out+=chargeAt(D,20,cyC,box,c.m,c.a,lg?0.6:0.75);
}
out+='<path d="'+shp.d+'" fill="none" stroke="'+INK+'" stroke-width="'+(sm?3.2:2.8)+'" stroke-linejoin="round"/>';
return out;
}





function fitText(txt,x,y,fs,maxW,fill,extra){
var est=0,i;
for(i=0;i<txt.length;i++)est+=(/[IJ1 .'\u2019-]/.test(txt[i])?0.3: /[MW]/.test(txt[i])?0.74:0.52)*fs;
if(est>maxW*1.25){fs*=maxW*1.25/est;est=maxW*1.25;}
return'<text x="'+n2(x)+'" y="'+n2(y)+'" text-anchor="middle" font-family="'+FONT+'" font-weight="800" font-size="'+n2(fs)+'"'+
(est>maxW?' textLength="'+n2(maxW)+'" lengthAdjust="spacingAndGlyphs"':'')+' fill="'+fill+'"'+(extra||'')+'>'+esc(txt)+'</text>';
}

function scrollMarkup(c,txt,dy){
dy=dy||0;
var y=function(v){return n2(v+dy);};
return'<path d="M4.2 '+y(34.4)+'L-0.2 '+y(35.6)+'L2.2 '+y(39.6)+'L-0.2 '+y(44.8)+'H5.6Z M35.8 '+y(34.4)+'L40.2 '+y(35.6)+'L37.8 '+y(39.6)+'L40.2 '+y(44.8)+'H34.4Z" fill="'+c.a+'" stroke="'+INK+'" stroke-width="1.3" stroke-linejoin="round"/>'+
'<path d="M3.4 '+y(33.2)+'Q20 '+y(30.6)+' 36.6 '+y(33.2)+'V'+y(43.4)+'Q20 '+y(40.8)+' 3.4 '+y(43.4)+'Z" fill="'+c.m+'" stroke="'+INK+'" stroke-width="1.5" stroke-linejoin="round"/>'+
fitText(txt,20,40.4+dy,6.4,28,c.a,' letter-spacing=".2"');
}


function heritageLg(D){
if(D.shape==='seal')return sealMarkup(D,'lg');
var k=0.86;
return'<g transform="matrix('+k+' 0 0 '+k+' '+n2(20*(1-k))+' -0.2)">'+shieldMarkup(D,'lg')+'</g>'+scrollMarkup(D.colors,D.nick,0.6);
}


function franchiseLg(D){
var c=D.colors,P={},kk;
for(kk in D)if(Object.prototype.hasOwnProperty.call(D,kk))P[kk]=D[kk];
P.emblem='';P.division='plain';
var k=0.9,plate=D.shape==='seal'?sealMarkup(P,'md'):shieldMarkup(P,'md');
plate=plate.replace(/<g transform="translate[^>]*><\/g>/,'');
var cy=17.6,box=23.5;


var txt=contrast(c.m,INK)>=contrast(c.a,INK)?c.m:c.a,bar=INK;
if(contrast(txt,INK)<4)txt=CREAM;
return'<g transform="matrix('+k+' 0 0 '+k+' '+n2(20*(1-k))+' 0.2)">'+plate+'</g>'+
'<g opacity=".45">'+chargeAt(D,20.9,cy+1.2,box,INK,INK,0.6)+'</g>'+
chargeAt(D,20,cy,box,c.m,c.a,0.6)+
'<path d="M3.4 31.8H39.2L36.6 42.2H0.8Z" fill="'+bar+'" stroke="'+(txt===CREAM?(contrast(c.m,INK)>=contrast(c.a,INK)?c.m:c.a):txt)+'" stroke-width=".9" stroke-linejoin="round"/>'+
fitText(D.nick,20,39.6,7,31,txt,' font-style="italic" letter-spacing=".3"');
}


function markup(team,size,vs,opt){
size=size==='sm'||size==='lg'?size:'md';
if(opt&&opt.pack){var pk=packImg(team,size);if(pk)return pk;}
var D=team&&team.colors&&team.shape?team:design(team);
if(vs&& !D.away){var V=vs.colors&&vs.shape?vs:design(vs);if(alike(V,D))D=awayOf(D);}
var body;
if(size==='lg'&&D.school&&D.motto){

var k=0.74,mt=D.motto,c=D.colors;
body='<g transform="matrix('+k+' 0 0 '+k+' '+n2(20*(1-k))+' -0.4)">'+shieldMarkup(D,'md')+'</g>'+
'<path d="M4.2 34.4L-0.2 35.6L2.2 39.6L-0.2 44.8H5.6Z M35.8 34.4L40.2 35.6L37.8 39.6L40.2 44.8H34.4Z" fill="'+c.a+'" stroke="'+INK+'" stroke-width="1.3" stroke-linejoin="round"/>'+
'<path d="M3.4 33.2Q20 30.6 36.6 33.2V43.4Q20 40.8 3.4 43.4Z" fill="'+c.m+'" stroke="'+INK+'" stroke-width="1.5" stroke-linejoin="round"/>'+
'<text x="20" y="40.6" text-anchor="middle" font-family="'+FONT+'" font-weight="800" font-size="6.6" letter-spacing=".2"'+
(mt.length>7?' textLength="'+n2(Math.min(31,mt.length*3))+'" lengthAdjust="spacingAndGlyphs"':'')+' fill="'+c.a+'">'+esc(mt)+'</text>';
}else if(size==='lg')body=D.kind==='franchise'||D.league?franchiseLg(D):heritageLg(D);
else body=shieldMarkup(D,size);
return'<svg viewBox="0 0 40 46" class="tc-crest tc-crest--'+size+'" aria-hidden="true" focusable="false">'+body+'</svg>';
}





function flagInner(code){
var F=TC.Flags,s=F&&typeof F.svg==='function'?F.svg(code,{w:60,h:40,border:false}):'';
var m= /^<svg[^>]*>([\s\S]*)<\/svg>\s*$/.exec(str(s));
return m?m[1]:'<rect width="60" height="40" fill="'+NAVY+'"/>';
}
function nationMarkup(code,size,opt){
code=upper(code).slice(0,3);
size=size==='sm'||size==='lg'?size:'md';
if(opt&&opt.pack){var pk=packImg(null,size,code);if(pk)return pk;}
var PD=TC.ProData,n=PD&&typeof PD.nation==='function'?PD.nation(code):null,name=n?upper(n.name):code;
var body='<svg x="7.8" y="10.8" width="24.4" height="24.4" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" overflow="hidden" style="overflow:hidden">'+flagInner(code)+'</svg>'+
'<path d="M2.4 23A17.6 17.6 0 1 1 37.6 23A17.6 17.6 0 1 1 2.4 23ZM7.8 23A12.2 12.2 0 1 0 32.2 23A12.2 12.2 0 1 0 7.8 23Z" fill="'+NAVY+'" fill-rule="evenodd"/>'+
'<circle cx="20" cy="23" r="12.2" fill="none" stroke="'+INK+'" stroke-width="1.3"/>';
if(size==='lg')body+='<g class="tc-crest-est tc-crest-ring">'+ringText(name,13.7,4.3,CREAM,true,220)+ringText('CRICKET',16.3,3.6,GOLD,false,90)+'</g>';
else if(size==='md')body+=ringDots(GOLD);
body+='<path d="'+SHAPES.seal.d+'" fill="none" stroke="'+INK+'" stroke-width="'+(size==='sm'?3.4:2.8)+'"/>';
return'<svg viewBox="0 0 40 46" class="tc-crest tc-crest--'+size+' tc-crest--nation" aria-hidden="true" focusable="false">'+body+'</svg>';
}


var SM= /(^|\s)(pw-crest|pw-flag--sm|mg-tt-badge|mg-divmove-badge|mg-fx-badge|pui-fx-badge|pui-team-badge|pui-sheet-badge|pui-ibl-badge|pui-sim-badge|md-badge|tc-crest-sm)(\s|$)/;
var LG= /(^|\s)(pst-crest|mg-moment-badge|pui-vs-badge--big|pui-school-crest|tc-crest-lg)(\s|$)/;
function sizeOf(cls){cls=str(cls);return SM.test(cls)?'sm':LG.test(cls)?'lg':'md';}

var TPL={},FAST={},nTpl=0,MAX_TPL=900,IDSEQ=0;
function rawKey(t){
if(!t||typeof t!=='object')return's:'+str(t);
var k=t.kit||{};
return str(t.name||t.shortName||t.short||t.id)+'|'+str(t.code||t.short||t.id)+'|'+str(k.shirt)+str(k.accent)+str(k.trim)+str(k.trousers)+str(k.helmet)+
'|'+str(t.kind||t.level)+str(t.ref)+(t.school?'s':'')+str(t.nation);
}
function template(key,mk){
var t=TPL[key];
if(!t){
if(nTpl>=MAX_TPL){TPL={};FAST={};nTpl=0;}
t=document.createElement('span');
t.innerHTML=mk();
t.ids= !!(t.querySelector&&t.querySelector('[id]'));
TPL[key]=t;nTpl++;
}
return t;
}


function copy(t){
var el=t.firstChild?t.firstChild.cloneNode(true):null;
if(!el|| !t.ids)return el;
var pre='tccr'+(++IDSEQ)+'_',map={},all=el.querySelectorAll('[id]'),i,j;
for(i=0;i<all.length;i++){map[all[i].id]=pre+all[i].id;all[i].id=map[all[i].id];}
all=el.querySelectorAll('*');
for(i=0;i<all.length;i++){
for(j=0;j<all[i].attributes.length;j++){
var at=all[i].attributes[j];
if(at.value.indexOf('url(#')<0&& !(at.name==='href'||at.name==='xlink:href'))continue;
var nv=at.value.replace(/url\(#([^)]+)\)/g,function(m,id){return map[id]?'url(#'+map[id]+')':m;}).replace(/^#(.+)$/,function(m,id){return map[id]?'#'+map[id]:m;});
if(nv!==at.value)at.value=nv;
}
}
return el;
}




function packImg(team,size,nat){var L=TC.LogoPack;try{return L&&L.on()?L.markupFor(team,size,nat):'';}catch(e){return'';}}
function packNode(team,size,nat){var L=TC.LogoPack;try{return L&&L.on()?L.nodeFor(team,size,nat):null;}catch(e){return null;}}
function node(team,size,vs){
size=size==='sm'||size==='lg'?size:'md';
var pn=packNode(team,size);
if(pn)return pn;
var fk=rawKey(team)+'|'+size+(vs?'|v'+rawKey(vs):''),t=FAST[fk];
if(!t){
var D=design(team);
if(vs&&alike(design(vs),D))D=awayOf(D);
t=template(D.key+'|'+size,function(){return markup(D,size);});
FAST[fk]=t;
}
return copy(t);
}

function nationNode(code,size){
size=size==='sm'||size==='lg'?size:'md';
code=upper(code).slice(0,3);
var pn=packNode(null,size,code);
if(pn)return pn;
return copy(template('nat:'+code+'|'+size,function(){return nationMarkup(code,size);}));
}





var WARM=null;
function warm(dl){
var left=function(){return!dl||typeof dl.timeRemaining!=='function'||dl.timeRemaining()>4;};
try{
if(!WARM){
if(!TC.ProData)return;
var ix=index(),order={club:0,franchise:1,domestic:2,school:3};
SHAPE_IDS.concat(LEAGUE_SHAPE_IDS).forEach(function(s){
if(SHAPES[s].ring)return;
cutD(s,'chief',[-1,s==='octagon'?15.4:14.6]);
});
WARM=Object.keys(ix).map(function(k){return ix[k];}).sort(function(a,b){return(order[a.kind]||0)-(order[b.kind]||0);});
}
while(WARM.length&&left()){
var t=WARM.shift();
node({name:t.name,code:t.code,kit:t.kit,kind:t.kind==='school'?'sch':t.kind},'sm');
}
}catch(e){WARM=[];}
if(WARM&&WARM.length)root.requestIdleCallback(warm);
}
if(typeof document!=='undefined'&&typeof root.requestIdleCallback==='function')root.requestIdleCallback(warm);

TC.Crests={
SHAPES:SHAPE_IDS.slice(),DIVISIONS:DIVISION_IDS.slice(),EMBLEMS:EMBLEM_IDS.slice(),POOL:POOL.slice(),
SCHOOL_EMBLEMS:SCHOOL_EMBLEMS.slice(),MOTTOS:MOTTOS.slice(),MOTIFS:MOTIFS,LOCAL_EMBLEMS:Object.keys(LOCAL_EMBLEMS),
LEAGUE_SHAPES:LEAGUE_SHAPE_IDS.slice(),LEAGUE_EMBLEMS:Object.keys(LEAGUE_EMBLEMS),LEAGUE:LEAGUE,
design:design,markup:markup,node:node,sizeOf:sizeOf,emblemFor:emblemFor,resolve:resolve,monogram:function(t){return design(t).mono;},
alike:function(x,y){return alike(design(x),design(y));},NAME_EMBLEMS:Object.keys(NAME_EMBLEMS),MASCOTS:Object.keys(MASCOTS),FAMILY:FAMILY,FORMS:FORMS,
nationMarkup:nationMarkup,nationNode:nationNode,
contrast:contrast,
cacheSize:function(){return nTpl;},
warmLeft:function(){return WARM?WARM.length: -1;},
clearCache:function(){TPL={};FAST={};nTpl=0;DESIGNS={};INDEX=null;}
};
})(typeof window!=='undefined'?window:globalThis);
