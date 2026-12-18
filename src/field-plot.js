
























(function(TC){
'use strict';
var FP={};
var hasOwn=Object.prototype.hasOwnProperty;


var G={
S:1.5,
ASPECT:1.12,
BUBBLE:1.05,
SIGMA:6.5,
PITCH_W:8,
PITCH_PAST:1.6,
DOT:4.8,DOT_C:7,
MARK:4.4,
GAP:1.6,
ROPE_IN:2.4,
FONT:8.8,
FONT_PX:11,
FONT_MAX:11.5,
PAD:0.9,
MARGIN:3,
CLOSE:21
};
FP.G=G;

function cfg(){return TC.Config||{};}
function rope(){var C=cfg();return C.BOUNDARY_RADIUS>0?C.BOUNDARY_RADIUS:62;}
function pitchC(){return cfg().PITCH||{STRIKER_STUMPS_Z:10.06,BOWLER_STUMPS_Z: -10.06,STRIKER_CREASE_Z:8.84,BOWLER_CREASE_Z: -8.84,RETURN_CREASE_X:1.32};}
function isNum(v){return typeof v==='number'&&isFinite(v);}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function r1(v){return Math.round(v*10)/10;}


function ringAt(dx,dz){
var U=TC.Util;
if(U&&typeof U.ringRay==='function')return U.ringRay(0,0,dx,dz);
return 27.43;
}

function mapper(m){
var H=m&&m.bat==='L'? -1:1,Rw=rope(),P=pitchC(),ez=isNum(P.STRIKER_STUMPS_Z)?P.STRIKER_STUMPS_Z:10.06;
var a=Rw,b=Rw*G.ASPECT;
return function(x,z){

var px=x,pz=z;
for(var k= -1;k<=1;k+=2){
var cz=k*ez,dx=x-0,dz=z-cz,d2=dx*dx+dz*dz,f=G.BUBBLE*Math.exp(-d2/(G.SIGMA*G.SIGMA));
px+=dx*f;pz+=dz*f;
}

var d=Math.sqrt(px*px+pz*pz);
if(d>1e-6){
var ux=px/d,uz=pz/d,rho=ringAt(ux,uz);
if(d>rho){
var Ro=1/Math.sqrt((ux/a)*(ux/a)+(uz/b)*(uz/b));
var d1=rho+(d-rho)*(Ro-rho)/Math.max(1e-6,Rw-rho);
px=ux*d1;pz=uz*d1;
}
}
return{x: -H*px*G.S,y: -pz*G.S};
};
}
FP.mapper=mapper;


var SHORT={
slip:'SLIP',slip2:'2ND SLIP',slip3:'3RD SLIP',gully:'GULLY',flySlip:'FLY SLIP',legSlip:'LEG SLIP',legGully:'LEG GULLY',
shortLeg:'SHORT LEG',sillyPoint:'SILLY POINT',sillyMidOff:'SILLY MID-OFF',sillyMidOn:'SILLY MID-ON',
point:'POINT',backwardPoint:'BWD POINT',coverPoint:'COVER POINT',cover:'COVER',extraCover:'EXTRA COVER',
midOff:'MID-OFF',midOn:'MID-ON',midwicket:'MID-WKT',squareLeg:'SQUARE LEG',backwardSquare:'BWD SQ LEG',
shortFineLeg:'SHORT FINE',shortThirdMan:'SHORT 3RD MAN',thirdMan:'THIRD MAN',fineLeg:'FINE LEG',
deepBackwardPoint:'DEEP BWD PT',deepPoint:'DEEP POINT',deepCoverPoint:'DEEP COV PT',deepCover:'DEEP COVER',
deepExtraCover:'DEEP EXTRA',longOff:'LONG-OFF',straightHit:'STRAIGHT',longOn:'LONG-ON',cowCorner:'COW CORNER',
deepMidwicket:'DEEP MID-WKT',deepSquareLeg:'DEEP SQ LEG',deepBackwardSquare:'DEEP BWD SQ',deepFineLeg:'DEEP FINE',
longStop:'LONG STOP',keeper:'KEEPER',bowler:'BOWLER',

thirdManUp:'SHORT 3RD MAN',fineLegUp:'SHORT FINE',deepPointUp:'POINT',deepCoverUp:'COVER',longOffUp:'MID-OFF',
longOnUp:'MID-ON',deepMidwicketUp:'MID-WKT',deepSquareLegUp:'SQUARE LEG'
};
var WORDS=[[/\bDEEP MIDWICKET\b/g,'DEEP MID-WKT'],[/\bMIDWICKET\b/g,'MID-WKT'],[/\bDEEP SQUARE LEG\b/g,'DEEP SQ LEG'],
[/\bBACKWARD\b/g,'BWD'],[/\bSECOND\b/g,'2ND'],[/\bTHIRD SLIP\b/g,'3RD SLIP'],[/\s*\(UP\)$/,'']];


FP.short=function(f){
if(!f)return'';
if(typeof f.id==='string'&&hasOwn.call(SHORT,f.id))return SHORT[f.id];
if(typeof f.short==='string'&&f.short)return upper(f.short);
var t=upper(f.label||String(f.id||'').replace(/Up$/,'').replace(/([A-Z])/g,' $1'));
for(var i=0;i<WORDS.length;i++)t=t.replace(WORDS[i][0],WORDS[i][1]);
return t.replace(/\s+/g,' ').trim();
};



var ADV={A:51,B:48,C:47,D:48,E:44,F:43,G:47,H:48,I:24,J:46,K:51,L:44,M:56,N:52,O:48,P:47,Q:47,
R:48,S:45,T:49,U:48,V:51,W:71,X:49,Y:49,Z:42,'0':46,'1':29,'2':45,'3':45,'4':51,'5':45,
'6':45,'7':42,'8':45,'9':45,'-':34,' ':20,'.':24,'(':34,')':34,'\'':20};
var TRACK=0.04;
function textW(t,font){
var w=0;
for(var i=0;i<t.length;i++)w+=(hasOwn.call(ADV,t[i])?ADV[t[i]]:52)/100+TRACK;
return w*font;
}
FP.textW=textW;


function boxHit(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;}
function boxCircle(bx,c,r){
var nx=Math.max(bx.x,Math.min(c.x,bx.x+bx.w)),ny=Math.max(bx.y,Math.min(c.y,bx.y+bx.h));
return(nx-c.x)*(nx-c.x)+(ny-c.y)*(ny-c.y)<r*r;
}

function boxInGround(bx,rx,ry,inset){
var ax=rx-inset,ay=ry-inset,xs=[bx.x,bx.x+bx.w/2,bx.x+bx.w],ys=[bx.y,bx.y+bx.h/2,bx.y+bx.h];
for(var i=0;i<3;i++)for(var j=0;j<3;j++){
if(i===1&&j===1)continue;
var u=xs[i]/ax,v=ys[j]/ay;
if(u*u+v*v>1)return false;
}
return true;
}

function edgeAt(x,y,rx,ry){
var d=Math.sqrt(x*x+y*y);
if(d<1e-6)return Math.min(rx,ry);
var ux=x/d,uy=y/d;
return 1/Math.sqrt((ux/rx)*(ux/rx)+(uy/ry)*(uy/ry));
}


FP.layout=function(m,opts){
opts=opts||{};
var map=mapper(m),P=pitchC(),H=m&&m.bat==='L'? -1:1,Rw=rope();
var rx=Rw*G.S,ry=Rw*G.ASPECT*G.S,M=G.MARGIN;
var L={vb:{x: -(rx+M),y: -(ry+M),w:2*(rx+M),h:2*(ry+M)},ground:{rx:rx,ry:ry},map:map,men:[],spots:[],marks:[],sides:[]};
var compact= !!opts.compact,words=opts.labels!==false&& !compact;
var fk=isNum(opts.fontK)&&opts.fontK>0?opts.fontK:1,font=G.FONT*fk;
if(isNum(opts.px)&&opts.px>40)font=Math.min(G.FONT_MAX*fk,Math.max(G.FONT*fk,G.FONT_PX*fk*L.vb.w/opts.px));
L.font=r1(font);

var U=TC.Util,ring=U&&typeof U.ringPath==='function'?U.ringPath(120):[];
L.ring=ring.map(function(p){return map(p.x,p.z);});

var zs=isNum(P.STRIKER_STUMPS_Z)?P.STRIKER_STUMPS_Z:10.06,zc=isNum(P.STRIKER_CREASE_Z)?P.STRIKER_CREASE_Z:8.84;
var topY=map(0,zs).y-G.PITCH_PAST*G.S,botY=map(0,-zs).y+G.PITCH_PAST*G.S,pw=G.PITCH_W;
L.pitch={x: -pw/2,y:topY,w:pw,h:botY-topY};
L.creases=[];
L.stumps=[];
[1,-1].forEach(function(e){
var yc=map(0,e*zc).y,yb=map(0,e*zs).y,rcx=(isNum(P.RETURN_CREASE_X)?P.RETURN_CREASE_X:1.32)*G.S*1.7;
L.creases.push([-pw/2-1.2,r1(yc),pw/2+1.2,r1(yc)]);
L.creases.push([-rcx,r1(yb),rcx,r1(yb)]);
L.stumps.push({x:0,y:r1(yb),end:e>0?'bat':'bowl'});
});

var C=cfg(),POS=C.POS||{},st=m&&m.striker&&isNum(m.striker.x)?m.striker:(POS.STRIKER||{x: -0.42,z:9.45});
var ns=POS.NON_STRIKER||{x: -1.05,z: -9.55},kp=(m&&m.type==='spin'?POS.KEEPER_UP:POS.KEEPER_BACK)||{x:0.2,z:m&&m.type==='spin'?11.6:14.4};
var bw=map(0.3,-zs-1.4),stp=map(st.x,st.z),nsp=map(ns.x,ns.z),kpp=map(kp.x,kp.z);
var R=compact?G.MARK+1.2:G.MARK;
L.marks.push({kind:'bat',x:stp.x,y:stp.y,r:R*0.9,fixed:true,label:null});
L.marks.push({kind:'ns',x:nsp.x,y:nsp.y,r:R*0.72,fixed:false,label:null});
L.marks.push({kind:'bowl',x:bw.x,y:bw.y,r:R,fixed:true,label:words?{text:'BOWLER'}:null});
L.marks.push({kind:'keep',x:kpp.x,y:kpp.y,r:R,fixed:false,label:words?{text:'KEEPER'}:null});

var dotR=compact?G.DOT_C:G.DOT,sel=opts.sel||null;
(m&&m.fielders||[]).forEach(function(f){
var p=map(f.x,f.z),g=f.moved&&isNum(f.fx)&&isNum(f.fz)?map(f.fx,f.fz):null;
var on=sel===f.id,show=words&&(!sel||on);
L.men.push({f:f,x:p.x,y:p.y,r:on?dotR+1.2:dotR,ghost:g,label:show?{text:FP.short(f)}:null});
});
(opts.spots||[]).forEach(function(s){
var p=map(s.x,s.z);
L.spots.push({s:s,x:p.x,y:p.y,r:dotR+1.6,label:words?{text:FP.short(s)}:null});
});
spread(L,rx,ry);

if(words){
var sx=rx*0.9,sy= -ry+font*0.2;
L.sides.push({text:'OFF',side:'off',x:r1(-H*sx),y:r1(sy),anchor:H>0?'start':'end'});
L.sides.push({text:'LEG',side:'leg',x:r1(H*sx),y:r1(sy),anchor:H>0?'end':'start'});
}
if(words)placeLabels(L,font,rx,ry);
return L;
};



function spread(L,rx,ry){
var all=[];
L.marks.forEach(function(k){all.push(k);});
L.men.forEach(function(k){all.push(k);});
var spots=L.spots;
var pit=L.pitch;
arc(L);
for(var pass=0;pass<12;pass++){
for(var i=0;i<all.length;i++)for(var j=i+1;j<all.length;j++){
var a=all[i],b=all[j];
if(a.fixed&&b.fixed)continue;
var dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy),need=a.r+b.r+G.GAP;
if(d>=need)continue;
if(d<1e-6){dx=1;dy=0.3;d=Math.sqrt(1.09);}
var push=need-d,nx=dx/d,ny=dy/d;
if(a.fixed){b.x+=nx*push;b.y+=ny*push;}
else if(b.fixed){a.x-=nx*push;a.y-=ny*push;}
else{a.x-=nx*push/2;a.y-=ny*push/2;b.x+=nx*push/2;b.y+=ny*push/2;}
}

all.concat(spots).forEach(function(k){
if(k.fixed||k.kind==='keep')return;
var px=Math.abs(k.x),half=pit.w/2+k.r+0.8;
if(px<half&&k.y>pit.y-k.r&&k.y<pit.y+pit.h+k.r)k.x=(k.x<0? -1:1)*half;
});
all.concat(spots).forEach(function(k){insideRope(k,rx,ry);});
}
all.concat(spots).forEach(function(k){k.x=r1(k.x);k.y=r1(k.y);});
}




function arc(L){
var bat=L.marks.filter(function(k){return k.kind==='bat';})[0];
if(!bat)return;
var minR=bat.r+G.DOT+G.GAP+0.6,list=[];
L.marks.concat(L.men).forEach(function(k){
if(k.fixed)return;
var dx=k.x-bat.x,dy=k.y-bat.y,d=Math.sqrt(dx*dx+dy*dy);
if(d>G.CLOSE)return;
if(d<minR){
if(d<1e-3){dx=0;dy= -1;d=1;}
k.x=bat.x+dx/d*minR;k.y=bat.y+dy/d*minR;
}
if(k.y<bat.y)list.push(k);
});
if(list.length<2)return;
var keep=list.filter(function(k){return k.kind==='keep';})[0],x0=keep?keep.x:bat.x;
list.sort(function(p,q){return p.x-q.x;});
for(var it=0;it<60;it++){
var moved=false;
for(var i=0;i<list.length;i++)for(var j=i+1;j<list.length;j++){
var p=list[i],q=list[j],need=p.r+q.r+G.GAP,dy=Math.abs(p.y-q.y);
if(dy>=need)continue;
var nx=Math.sqrt(need*need-dy*dy),gap=q.x-p.x;
if(gap>=nx-1e-3)continue;

var d2=nx-gap,pIn=Math.abs(p.x-x0)<=Math.abs(q.x-x0);
if(p===keep||(q!==keep&&pIn&&q.x>=x0))q.x+=d2;
else if(q===keep||(!pIn&&p.x<=x0))p.x-=d2;
else{p.x-=d2/2;q.x+=d2/2;}
moved=true;
}
if(!moved)break;
}
}
function insideRope(k,rx,ry){
var e=edgeAt(k.x,k.y,rx,ry),d=Math.sqrt(k.x*k.x+k.y*k.y),most=e-k.r-G.ROPE_IN;
if(d>most&&d>1e-6){k.x*=most/d;k.y*=most/d;}
}


var DIRS=[],RINGS=[0,4,8,13,19,26,34,43];
(function(){for(var a=0;a<16;a++){var t=a*Math.PI/8;DIRS.push([Math.round(Math.cos(t)*1000)/1000,Math.round(Math.sin(t)*1000)/1000]);}})();


function placeLabels(L,font,rx,ry){
var items=[];
L.men.forEach(function(k){if(k.label)items.push(k);});
L.spots.forEach(function(k){if(k.label)items.push(k);});
L.marks.forEach(function(k){if(k.label)items.push(k);});
var dots=L.men.concat(L.marks).concat(L.spots);
var capH=font*0.74,padB=G.PAD;
var pitchBox={x:L.pitch.x-1,y:L.pitch.y-1,w:L.pitch.w+2,h:L.pitch.h+2};
var sideBoxes=L.sides.map(function(s){
var w=textW(s.text,font*0.95);
return{x:s.anchor==='start'?s.x:s.anchor==='end'?s.x-w:s.x-w/2,y:s.y-capH,w:w,h:capH};
});

items.forEach(function(k){
var n=0;
dots.forEach(function(o){if(o!==k&&Math.abs(o.x-k.x)<30&&Math.abs(o.y-k.y)<30)n++;});
k._crowd=n+(k.kind?0.5:0);
});
items.sort(function(a,b){return b._crowd-a._crowd||a.y-b.y;});
var placed=[];
items.forEach(function(k){
var lb=k.label,w=textW(lb.text,font),best=null,bestScore=Infinity;
var d=Math.sqrt(k.x*k.x+k.y*k.y),ox=d>1e-6?k.x/d:0,oy=d>1e-6?k.y/d: -1;
var deep=d>0.62*Math.min(rx,ry);

for(var ri=0;ri<RINGS.length;ri++){
for(var di=0;di<DIRS.length;di++){
var ux=DIRS[di][0],uy=DIRS[di][1];
var gap=k.r+1.6+RINGS[ri];
var cx=k.x+ux*gap+ux*w/2,cy=k.y+uy*gap+uy*capH/2;
var bx={x:cx-w/2,y:cy-capH/2,w:w,h:capH};
var pb={x:bx.x-padB,y:bx.y-padB,w:bx.w+2*padB,h:bx.h+2*padB};
if(!boxInGround(pb,rx,ry,1.2))continue;
if(boxHit(pb,pitchBox))continue;
var hit=false,q;
for(q=0;q<placed.length&& !hit;q++)if(boxHit(pb,placed[q]))hit=true;
for(q=0;q<dots.length&& !hit;q++)if(boxCircle(pb,dots[q],dots[q].r+(dots[q]===k?0.2:0.8)))hit=true;
for(q=0;q<sideBoxes.length&& !hit;q++)if(boxHit(pb,sideBoxes[q]))hit=true;
if(hit)continue;


var mx=bx.x+bx.w/2-k.x,my=bx.y+bx.h/2-k.y,md=Math.sqrt(mx*mx+my*my)||1;
var radial=(mx*ox+my*oy)/md;
var score=RINGS[ri]*3+(1-Math.abs(ux))*3+(deep?radial*4: -radial*2);
if(score<bestScore){bestScore=score;best={box:bx,pad:pb,ring:RINGS[ri]};}
}
if(best&&(ri+1>=RINGS.length||best.ring<RINGS[ri+1]))break;
}
if(!best){

var bx2={x:k.x>0?k.x-k.r-1.6-w:k.x+k.r+1.6,y:k.y-capH/2,w:w,h:capH};
best={box:bx2,pad:{x:bx2.x-padB,y:bx2.y-padB,w:bx2.w+2*padB,h:bx2.h+2*padB},ring:0,forced:true};
}
placed.push(best.pad);
lb.box={x:r1(best.box.x),y:r1(best.box.y),w:r1(best.box.w),h:r1(best.box.h)};
lb.x=r1(best.box.x+best.box.w/2);
lb.y=r1(best.box.y+capH);
lb.forced= !!best.forced;

lb.lead=null;
if(best.ring>0){
var bxx=best.box,tx=Math.max(bxx.x,Math.min(k.x,bxx.x+bxx.w)),ty=Math.max(bxx.y,Math.min(k.y,bxx.y+bxx.h));
var lx=tx-k.x,ly=ty-k.y,ll=Math.sqrt(lx*lx+ly*ly);
if(ll>k.r+2)lb.lead=[r1(k.x+lx/ll*(k.r+0.6)),r1(k.y+ly/ll*(k.r+0.6)),r1(tx-lx/ll*0.8),r1(ty-ly/ll*0.8)];
}
});
}


FP.overlaps=function(L){
var out=[],items=[];
L.men.concat(L.spots).concat(L.marks).forEach(function(k){if(k.label&&k.label.box)items.push(k);});
var dots=L.men.concat(L.marks).concat(L.spots),rx=L.ground.rx,ry=L.ground.ry;
var pitchBox={x:L.pitch.x,y:L.pitch.y,w:L.pitch.w,h:L.pitch.h};
items.forEach(function(a,i){
var A=a.label.box;
for(var j=i+1;j<items.length;j++)if(boxHit(A,items[j].label.box))out.push([a.label.text,items[j].label.text]);
dots.forEach(function(o){if(o!==a&&boxCircle(A,o,o.r))out.push([a.label.text,o.label?'dot:'+o.label.text:'dot:'+(o.kind||(o.f&&o.f.id)||'?')]);});
if(boxHit(A,pitchBox))out.push([a.label.text,'pitch']);
if(!boxInGround(A,rx,ry,0))out.push([a.label.text,'rope']);
});

for(var i=0;i<dots.length;i++){
var e=edgeAt(dots[i].x,dots[i].y,rx,ry);
if(Math.sqrt(dots[i].x*dots[i].x+dots[i].y*dots[i].y)+dots[i].r>e-0.5)out.push(['dot:'+(dots[i].kind||(dots[i].f&&dots[i].f.id)||'spot'),'rope']);
}
return out;
};


var NS='http://www.w3.org/2000/svg',uid=0;
function el(tag,attrs,text){
var e=document.createElementNS(NS,tag);
for(var k in attrs)if(hasOwn.call(attrs,k)&&attrs[k]!==null&&attrs[k]!==undefined)e.setAttribute(k,String(attrs[k]));
if(text!==undefined)e.textContent=text;
return e;
}
function labelEls(g,lb,cls){
if(!lb|| !lb.box)return;
if(lb.lead)g.appendChild(el('line',{x1:lb.lead[0],y1:lb.lead[1],x2:lb.lead[2],y2:lb.lead[3],class:'fp-lead'}));
g.appendChild(el('text',{x:lb.x,y:lb.y,'text-anchor':'middle',class:cls||'fp-t'},lb.text));
}
FP.svg=function(m,opts){
opts=opts||{};
if(opts.fontK===undefined){try{if(document.documentElement.classList.contains('tc-lt'))opts.fontK=1.15;}catch(e){}}
var L=FP.layout(m,opts),id='fp'+(++uid),rx=L.ground.rx,ry=L.ground.ry;
var svg=el('svg',{viewBox:[r1(L.vb.x),r1(L.vb.y),r1(L.vb.w),r1(L.vb.h)].join(' '),class:'fp-svg'+(opts.compact?' is-compact':'')+(opts.cls?' '+opts.cls:''),
role:'img','aria-label':opts.aria||'The field from above',style:'--fp-font:'+L.font+'px'});
svg._fp=L;

var defs=el('defs',{}),pat=el('pattern',{id:id+'s',width:24,height:24,patternUnits:'userSpaceOnUse'});
pat.appendChild(el('rect',{x:0,y:0,width:12,height:24,class:'fp-mow'}));
defs.appendChild(pat);
svg.appendChild(defs);
svg.appendChild(el('ellipse',{cx:0,cy:0,rx:rx,ry:ry,class:'fp-grass'}));
svg.appendChild(el('ellipse',{cx:0,cy:0,rx:rx,ry:ry,fill:'url(#'+id+'s)',class:'fp-stripes'}));
svg.appendChild(el('ellipse',{cx:0,cy:0,rx:rx,ry:ry,class:'fp-rope'}));

if(L.ring.length)svg.appendChild(el('path',{d:'M'+L.ring.map(function(p){return r1(p.x)+' '+r1(p.y);}).join('L')+'Z',class:'fp-ring'}));

var pt=L.pitch;
svg.appendChild(el('rect',{x:r1(pt.x),y:r1(pt.y),width:r1(pt.w),height:r1(pt.h),rx:1.2,class:'fp-pitch'}));
L.creases.forEach(function(c){svg.appendChild(el('line',{x1:c[0],y1:c[1],x2:c[2],y2:c[3],class:'fp-crease'}));});
L.stumps.forEach(function(s){svg.appendChild(el('rect',{x: -1.9,y:s.y-0.9,width:3.8,height:1.8,rx:0.4,class:'fp-stumps'+(s.end==='bat'?' is-bat':'')}));});

L.sides.forEach(function(s){svg.appendChild(el('text',{x:s.x,y:s.y,'text-anchor':s.anchor,class:'fp-side'},s.text));});

L.men.forEach(function(k){
if(!k.ghost)return;
svg.appendChild(el('line',{x1:r1(k.ghost.x),y1:r1(k.ghost.y),x2:k.x,y2:k.y,class:'fp-trail'}));
svg.appendChild(el('circle',{cx:r1(k.ghost.x),cy:r1(k.ghost.y),r:opts.compact?r1(G.DOT_C*0.7):G.DOT*0.62,class:'fp-ghost'}));
});

var words=el('g',{class:'fp-words'});
L.marks.forEach(function(k){
var g=el('g',{class:'fp-mark is-'+k.kind,transform:'translate('+k.x+' '+k.y+')'});
if(k.kind==='bat'||k.kind==='ns')g.appendChild(el('circle',{r:k.r,class:'fp-bat'}));
else if(k.kind==='keep')g.appendChild(el('rect',{x: -k.r,y: -k.r,width:2*k.r,height:2*k.r,rx:1.4,class:'fp-keep'}));
else g.appendChild(el('path',{d:'M0 '+r1(-k.r*1.15)+'L'+r1(k.r*1.05)+' '+r1(k.r*0.8)+'L'+r1(-k.r*1.05)+' '+r1(k.r*0.8)+'Z',class:'fp-bowl'}));
svg.appendChild(g);
labelEls(words,k.label,'fp-t is-mark');
});

var sel=opts.sel||null;
L.men.forEach(function(k){
var f=k.f,g=el('g',{class:'fp-man'+(f.out?' is-out':'')+(f.moved?' is-moved':'')+(sel&&sel===f.id?' is-sel':'')+(opts.manCls?' '+opts.manCls(f):''),
transform:'translate('+k.x+' '+k.y+')','data-id':f.id});

if(opts.halo&&f.moved)g.appendChild(el('circle',{r:r1(k.r*2),class:'fp-halo'}));
g.appendChild(el('circle',{r:k.r,class:'fp-dot'}));
svg.appendChild(g);
f._sx=k.x;f._sy=k.y;
labelEls(words,k.label,'fp-t'+(f.out?' is-out':'')+(f.moved?' is-moved':'')+(sel&&sel===f.id?' is-sel':''));
});

L.spots.forEach(function(k){
var s=k.s,g=el('g',{class:'fp-spot'+(s.ok?'':' is-no'),transform:'translate('+k.x+' '+k.y+')','data-spot':s.id});
g.appendChild(el('circle',{r:k.r,class:'fp-spot-ring'}));
svg.appendChild(g);
s._sx=k.x;s._sy=k.y;
labelEls(words,k.label,'fp-t is-spot'+(s.ok?'':' is-no'));
});
svg.appendChild(words);
return svg;
};

TC.FieldPlot=FP;
})(typeof window!=='undefined'?(window.TC=window.TC||{}):(globalThis.TC=globalThis.TC||{}));
