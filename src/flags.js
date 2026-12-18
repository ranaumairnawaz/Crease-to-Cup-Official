






















(function(TC){
'use strict';

var ORDER=['NAM','RSA','ENG','IND','AUS','NZL','PAK','SRI','WIN','BAN','AFG','IRE','ZIM','NED','SCO','USA','NEP','CAN','UAE','OMA','ITA','PNG'];
var SOON=[];
var ALIAS={SA:'RSA',ZAF:'RSA',RSA:'RSA',NZ:'NZL',WI:'WIN',WIS:'WIN',SL:'SRI',LKA:'SRI',IRL:'IRE',NL:'NED',NLD:'NED',
HOL:'NED',US:'USA',BD:'BAN',BGD:'BAN',PK:'PAK',IN:'IND',AU:'AUS',ZW:'ZIM',ZWE:'ZIM',NA:'NAM',NAMIBIA:'NAM',
SCOT:'SCO',EN:'ENG',AF:'AFG',NPL:'NEP',ARE:'UAE',OMN:'OMA',IT:'ITA',ITALY:'ITA',PG:'PNG'};
var uid=0;


function n2(v){return String(Math.round(v*100)/100);}
function rect(x,y,w,h,fill){
return'<rect x="'+n2(x)+'" y="'+n2(y)+'" width="'+n2(w)+'" height="'+n2(h)+'" fill="'+fill+'"/>';
}
function path(d,fill,extra){return'<path d="'+d+'" fill="'+fill+'"'+(extra||'')+'/>';}
function line(d,stroke,width,extra){
return'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+n2(width)+'"'+(extra||'')+'/>';
}
function circle(cx,cy,r,fill,extra){
return'<circle cx="'+n2(cx)+'" cy="'+n2(cy)+'" r="'+n2(r)+'" fill="'+fill+'"'+(extra||'')+'/>';
}

function star(cx,cy,ro,ri,n,rotDeg){
var d='',a0=((rotDeg||0)-90)*Math.PI/180;
for(var i=0;i<n*2;i++){
var r=i%2?ri:ro,a=a0+i*Math.PI/n;
d+=(i?'L':'M')+n2(cx+Math.cos(a)*r)+','+n2(cy+Math.sin(a)*r);
}
return d+'Z';
}

function unionJack(id,w,h){
return'<svg x="0" y="0" width="'+w+'" height="'+h+'" viewBox="0 0 60 30" preserveAspectRatio="none">'+
'<clipPath id="'+id+'uj"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath>'+
rect(0,0,60,30,'#012169')+
line('M0,0L60,30M60,0L0,30','#FFFFFF',6)+
line('M0,0L60,30M60,0L0,30','#C8102E',4,' clip-path="url(#'+id+'uj)"')+
line('M30,0v30M0,15h60','#FFFFFF',10)+
line('M30,0v30M0,15h60','#C8102E',6)+
'</svg>';
}

function leaf(x,y,l,w,rotDeg,fill){
var h=l/2,k=w*0.66;
return path('M0,'+n2(-h)+'C'+n2(k)+','+n2(-h*0.45)+' '+n2(k)+','+n2(h*0.45)+' 0,'+n2(h)+
'C'+n2(-k)+','+n2(h*0.45)+' '+n2(-k)+','+n2(-h*0.45)+' 0,'+n2(-h)+'Z',fill,
' transform="translate('+n2(x)+' '+n2(y)+') rotate('+n2(rotDeg)+')"');
}

var USA_STARS=null;
function usaStars(cw,ch){
if(USA_STARS)return USA_STARS;
var d='',r=ch/10*0.62;
for(var row=0;row<9;row++){
var six=row%2===0,y=(row+1)*ch/10;
for(var c=0;c<(six?6:5);c++)d+=star((six?2*c+1:2*c+2)*cw/12,y,r,r*0.4,5,0);
}
USA_STARS=d;
return d;
}
var CHAKRA=null;
function chakraSpokes(cx,cy,r0,r1){
if(CHAKRA)return CHAKRA;
var d='';
for(var i=0;i<24;i++){
var a=i*Math.PI/12;
d+='M'+n2(cx+Math.cos(a)*r0)+','+n2(cy+Math.sin(a)*r0)+'L'+n2(cx+Math.cos(a)*r1)+','+n2(cy+Math.sin(a)*r1);
}
CHAKRA=d;
return d;
}


var FLAGS={
NAM:{name:'Namibia',colors:['#003580','#D21034','#009543','#FFCE00'],draw:function(){


return rect(0,0,60,40,'#009543')+path('M0,0H60L0,40Z','#003580')+
line('M-3,42L63,-2','#FFFFFF',13.5)+line('M-3,42L63,-2','#D21034',9)+
path(star(12.5,11.5,7.6,4.5,12,0),'#FFCE00')+circle(12.5,11.5,4.3,'#003580')+circle(12.5,11.5,3.5,'#FFCE00');
}},
RSA:{name:'South Africa',colors:['#007749','#FFB612','#E03C31','#001489'],draw:function(id){


var Y='M0,0L30,20L0,40M30,20H60';
return rect(0,0,60,20,'#E03C31')+rect(0,20,60,20,'#001489')+
line(Y,'#FFFFFF',13.33)+
'<clipPath id="'+id+'t"><path d="M0,0L30,20L0,40Z"/></clipPath>'+
'<g clip-path="url(#'+id+'t)">'+rect(0,0,30,40,'#000000')+line('M0,0L30,20L0,40','#FFB612',13.33)+'</g>'+
line(Y,'#007749',8);
}},
ENG:{name:'England',colors:['#FFFFFF','#CE1124'],draw:function(){
return rect(0,0,60,40,'#FFFFFF')+rect(26,0,8,40,'#CE1124')+rect(0,16,60,8,'#CE1124');
}},
IND:{name:'India',colors:['#FF9933','#FFFFFF','#138808','#000080'],draw:function(){
return rect(0,0,60,13.34,'#FF9933')+rect(0,13.33,60,13.34,'#FFFFFF')+rect(0,26.66,60,13.34,'#138808')+
circle(30,20,5,'none',' stroke="#000080" stroke-width="0.9"')+
line(chakraSpokes(30,20,0.8,4.7),'#000080',0.42)+circle(30,20,1.1,'#000080');
}},
AUS:{name:'Australia',colors:['#012169','#FFFFFF','#E4002B'],draw:function(id){
var W='#FFFFFF';
return rect(0,0,60,40,'#012169')+unionJack(id,30,20)+
path(star(15,30,6,2.7,7,0),W)+
path(star(45,33.3,2.86,1.27,7,0),W)+
path(star(37.4,17.6,2.86,1.27,7,0),W)+
path(star(45,6.9,2.86,1.27,7,0),W)+
path(star(52,15.4,2.6,1.16,7,0),W)+
path(star(48.4,21.4,1.6,0.66,5,0),W);
}},
NZL:{name:'New Zealand',colors:['#012169','#CC142B','#FFFFFF'],draw:function(id){
function st(x,y,r){return path(star(x,y,r*1.32,r*1.32*0.4,5,0),'#FFFFFF')+path(star(x,y,r,r*0.4,5,0),'#CC142B');}
return rect(0,0,60,40,'#012169')+unionJack(id,30,20)+
st(45,32.8,2.9)+st(38,18.4,2.55)+st(45,7.6,2.45)+st(51.6,15.8,2.2);
}},
PAK:{name:'Pakistan',colors:['#01411C','#FFFFFF'],draw:function(){
return rect(0,0,60,40,'#01411C')+rect(0,0,15,40,'#FFFFFF')+
circle(38.3,21,11,'#FFFFFF')+circle(41.3,18.2,9.8,'#01411C')+
path(star(44.2,14.8,3.6,1.45,5,42),'#FFFFFF');
}},
SRI:{name:'Sri Lanka',colors:['#8D153A','#FFBE29','#00534E','#EB7400'],draw:function(){
var Y='#FFBE29';


return rect(0,0,60,40,Y)+rect(2,2,6.5,36,'#00534E')+rect(8.5,2,6.5,36,'#EB7400')+rect(17,2,41,36,'#8D153A')+
path('M27.5,17.2C31,14.4 42.5,14.2 47.4,16.6L48.4,26.4C44,28.6 32,28.8 27.6,27Z',Y)+
circle(26.4,15.6,5.2,Y)+
rect(27.2,25,3,8.6,Y)+rect(31.8,25.6,3,8,Y)+rect(40.4,25.6,3,8,Y)+rect(45,25,3,8.6,Y)+
rect(25.6,32.2,4.6,1.8,Y)+rect(43.4,32.2,4.6,1.8,Y)+
line('M47.6,19C52.4,17 51.6,10.8 54.4,8.4',Y,1.7)+circle(54.6,8.2,1.7,Y)+
line('M26,20.4L20.6,14.6',Y,2.6,' stroke-linecap="round"')+
line('M20.4,14.4L23.4,4.6',Y,1.15)+line('M18.6,15.8L22.4,13.2',Y,1.1)+
leaf(20.6,5.6,4.6,3,-45,Y)+leaf(54.4,5.6,4.6,3,45,Y)+leaf(20.6,34.4,4.6,3,-135,Y)+leaf(54.4,34.4,4.6,3,135,Y);
}},
WIN:{name:'West Indies',colors:['#7A1B34','#F2B230'],draw:function(id){

var G='#F2B230',M='#7A1B34';
return rect(0,0,60,40,M)+
'<clipPath id="'+id+'s"><rect x="0" y="0" width="60" height="25.4"/></clipPath>'+
'<g clip-path="url(#'+id+'s)">'+path(star(30,25.4,14.2,9.6,14,0),G)+circle(30,25.4,8,M)+circle(30,25.4,6.6,G)+'</g>'+
rect(9,25.4,42,1.5,G)+
line('M13,30.6q3.5,-2.2 7,0t7,0t7,0t7,0t7,0',G,1.3)+line('M18.5,34.8q2.9,-1.9 5.8,0t5.8,0t5.8,0t5.8,0',G,1.2)+
'<rect x="2.6" y="2.6" width="54.8" height="34.8" rx="1.6" fill="none" stroke="'+G+'" stroke-width="1.3"/>';
}},
BAN:{name:'Bangladesh',colors:['#006A4E','#F42A41'],draw:function(){
return rect(0,0,60,40,'#006A4E')+circle(27,20,12,'#F42A41');
}},
AFG:{name:'Afghanistan',colors:['#000000','#D32011','#007A36','#FFFFFF'],draw:function(){

var W='#FFFFFF',R='#D32011';
return rect(0,0,20,40,'#000000')+rect(20,0,20,40,R)+rect(40,0,20,40,'#007A36')+
line('M25.4,28.4C19.4,25 19.2,15.2 24.4,11.2',W,1.35)+line('M34.6,28.4C40.6,25 40.8,15.2 35.6,11.2',W,1.35)+
leaf(22.2,20,2.6,1.3,20,W)+leaf(37.8,20,2.6,1.3,-20,W)+leaf(22.9,15,2.4,1.2,45,W)+leaf(37.1,15,2.4,1.2,-45,W)+
path('M25.8,25.4V19.6L30,15.6L34.2,19.6V25.4Z',W)+
path('M28.9,25.4V22.3A1.1,1.1 0 0 1 31.1,22.3V25.4Z',R)+
rect(29.6,12.4,0.8,3.4,W)+
line('M24.8,28.6Q30,31.4 35.2,28.6',W,1.2);
}},
IRE:{name:'Ireland',colors:['#0F8A4A','#FFFFFF'],draw:function(){

var W='#FFFFFF',heart='M0,0C-1.2,-1.4 -5.4,-3.2 -5.4,-6.6C-5.4,-9.3 -2.4,-10.3 0,-8C2.4,-10.3 5.4,-9.3 5.4,-6.6C5.4,-3.2 1.2,-1.4 0,0Z';
var s='';
[0,120,240].forEach(function(r){s+=path(heart,W,' transform="translate(30 18.6) rotate('+r+') scale(0.86)"');});
return rect(0,0,60,40,'#0F8A4A')+line('M30.4,19.4C31,24 32.8,27.2 35.6,30.2',W,1.9,' stroke-linecap="round"')+s;
}},
ZIM:{name:'Zimbabwe',colors:['#319208','#FFD200','#D40000','#000000'],draw:function(){
var cols=['#319208','#FFD200','#D40000','#000000','#D40000','#FFD200','#319208'],s='',h=40/7;
for(var i=0;i<7;i++)s+=rect(0,i*h,60,h+0.02,cols[i]);
return s+path('M0,0L24,20L0,40Z','#FFFFFF',' stroke="#000000" stroke-width="1.5" stroke-linejoin="miter"')+
path(star(9.4,20,5.8,2.35,5,0),'#D40000')+
path('M8.1,25.4L8.5,19.2C8.5,17.2 9.5,16.2 10.8,16.4L12.4,16.6L11,17.6L10.6,19.8L11.4,21.8L10.6,25.4Z','#FFD200',' stroke="#000000" stroke-width="0.35"');
}},
NED:{name:'Netherlands',colors:['#AE1C28','#FFFFFF','#21468B'],draw:function(){
return rect(0,0,60,13.34,'#AE1C28')+rect(0,13.33,60,13.34,'#FFFFFF')+rect(0,26.66,60,13.34,'#21468B');
}},
SCO:{name:'Scotland',colors:['#005EB8','#FFFFFF'],draw:function(){
return rect(0,0,60,40,'#005EB8')+line('M0,0L60,40M60,0L0,40','#FFFFFF',8);
}},
USA:{name:'USA',colors:['#B22234','#FFFFFF','#3C3B6E'],draw:function(){
var s='',h=40/13,cw=26,ch=h*7;
for(var i=0;i<13;i++)s+=rect(0,i*h,60,h+0.02,i%2?'#FFFFFF':'#B22234');
return s+rect(0,0,cw,ch,'#3C3B6E')+path(usaStars(cw,ch),'#FFFFFF');
}},

NEP:{name:'Nepal',colors:['#DC143C','#003893','#FFFFFF'],shape:true,draw:function(){



var k=40/87.246,d='M-15,37.57L45,37.57L-15,0V80H45L-15,20Z',W='#FFFFFF';
return'<g transform="translate('+n2(30-18.2035*k)+' '+n2(4.664*k)+') scale('+Math.round(k*10000)/10000+')">'+
path(d,'#003893',' stroke="#003893" stroke-width="5.165"')+path(d,'#DC143C')+

path('M-11.95,23.48A12.84,12.84 0 0 0 11.95,23.48A11.95,11.95 0 0 1 -11.95,23.48Z',W)+
circle(0,29.045,5.561,W)+path(rays(0,29.045,5.561,1.3888,11.25,[11.25,33.75,56.25,78.75,101.25,123.75,-11.25,-33.75,-56.25,-78.75,-101.25,-123.75]),W)+

circle(0,58.787,8.143,W)+path(rays(0,58.787,8.143,1.5767,15,[0,30,60,90,120,150,180,210,240,270,300,330]),W)+
'</g>';
}},
CAN:{name:'Canada',colors:['#D52B1E','#FFFFFF'],draw:function(){


var k=30/4800;
return rect(0,0,60,40,'#D52B1E')+rect(15,0,30,40,'#FFFFFF')+
path('M4890 4430l-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z',
'#D52B1E',' transform="translate('+n2(30-4800*k)+' '+n2(20-2400*k)+') scale('+k+')"');
}},
UAE:{name:'UAE',colors:['#FF0000','#00732F','#FFFFFF','#000000'],draw:function(){

return rect(15,0,45,13.34,'#00732F')+rect(15,13.33,45,13.34,'#FFFFFF')+rect(15,26.66,45,13.34,'#000000')+rect(0,0,15,40,'#FF0000');
}},
OMA:{name:'Oman',colors:['#DF1A23','#FFFFFF','#007E3C'],draw:function(){


var W='#FFFFFF';
return rect(0,0,60,13.34,W)+rect(0,13.33,60,13.34,'#DF1A23')+rect(0,26.66,60,13.34,'#007E3C')+rect(0,0,20,40,'#DF1A23')+
line('M4.2,4.4Q9,8.2 15.6,14.6M15.8,4.4Q11,8.2 4.4,14.6',W,1.15,' stroke-linecap="round"')+
line('M3.4,6.2L5.4,3.6M16.6,6.2L14.6,3.6',W,0.9,' stroke-linecap="round"')+
path('M8.8,6.6H11.2L11.6,11.4Q12,14.2 13.8,15.2Q11.4,15.6 9.6,13.2Q8.6,11.6 8.6,9Z',W)+
rect(9.15,2.9,1.7,3.2,W)+circle(10,2.9,1.2,W)+
line('M6,8.2H14',W,1.2,' stroke-linecap="round"');
}},

ITA:{name:'Italy',colors:['#009246','#F1F2F1','#CE2B37'],draw:function(){

return rect(0,0,20.02,40,'#009246')+rect(20,0,20.02,40,'#F1F2F1')+rect(40,0,20,40,'#CE2B37');
}},
PNG:{name:'PNG',colors:['#CE1126','#000000','#FCD116','#FFFFFF'],draw:function(){


var Y='#FCD116',W='#FFFFFF';
return path('M0,0H60V40Z','#CE1126')+path('M0,0V40H60Z','#000000')+
path(star(13.5,19,2.6,1.05,5,0)+star(13.5,35,2.6,1.05,5,0)+star(7.5,27.5,2.4,0.95,5,0)+
star(19.5,26,2.4,0.95,5,0)+star(17.5,31,1.4,0.56,5,0),W)+
line('M45.6,12.8Q52.5,24.5 57.2,21.6M44.9,13.4Q48.6,26.4 54,26.2',Y,0.55,' stroke-linecap="round"')+
leaf(51.4,13.6,11.5,2.5,112,Y)+leaf(50.2,16.4,11.5,2.5,130,Y)+leaf(48.2,18.2,10,2.3,150,Y)+
leaf(42,9.6,8,3.6,130,Y)+leaf(42.8,6.4,7,2.4,62,Y)+
circle(38.4,6.4,1.5,Y)+path('M37.1,5.9L34.9,6.8L37.2,7.2Z',Y);
}}
};


function rays(cx,cy,r,tip,half,angles){
var d='';
for(var i=0;i<angles.length;i++){
var a=angles[i]*Math.PI/180,b0=a-half*Math.PI/180,b1=a+half*Math.PI/180;
d+='M'+n2(cx+Math.sin(b0)*r)+','+n2(cy-Math.cos(b0)*r)+'L'+n2(cx+Math.sin(a)*r*tip)+','+n2(cy-Math.cos(a)*r*tip)+
'L'+n2(cx+Math.sin(b1)*r)+','+n2(cy-Math.cos(b1)*r)+'Z';
}
return d;
}


function markSvg(mark){
if(mark!=='U19'&&mark!=='A')return'';
var u=mark==='U19',w=u?25:13.5,x=60-w,y=25.4,bg=u?'#14264A':'#C8F03C',fg=u?'#C8F03C':'#14264A';
return'<g class="tc-flag-mark">'+
'<rect x="'+n2(x)+'" y="'+n2(y)+'" width="'+n2(w+3)+'" height="17.6" rx="2.6" fill="'+bg+'" stroke="#F4ECD8" stroke-width="1.3"/>'+
'<text x="'+n2(x+w/2+0.2)+'" y="37.9" text-anchor="middle" font-family="Barlow Condensed, \'Arial Narrow\', Arial, sans-serif" font-weight="800" font-size="12.6"'+
(u?' textLength="18.6" lengthAdjust="spacingAndGlyphs"':'')+' fill="'+fg+'">'+mark+'</text></g>';
}

function norm(code){
var c=String(code||'').toUpperCase().replace(/[^A-Z]/g,'');
if(FLAGS[c])return c;
return ALIAS[c]||null;
}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}


function svg(code,opts){
opts=opts||{};
var c=norm(code),f=c?FLAGS[c]:null;
var w= +opts.w>0? +opts.w:(+opts.h>0? +opts.h*1.5:30),h= +opts.h>0? +opts.h:w/1.5;
var id='tcf'+(++uid)+'_';
var rx=0;
if(opts.rounded===true)rx=4;
else if(typeof opts.rounded==='number'&&opts.rounded>0)rx=Math.min(20,opts.rounded*40/h);

var body=(f?f.draw(id):rect(0,0,60,40,'#8A9099')+rect(0,17,60,6,'#A9AEB6'))+markSvg(opts.mark);
var name=(f?f.name:'Unknown')+(opts.mark==='U19'?' Under-19':opts.mark==='A'?' A':'');
var out='<svg xmlns="http://www.w3.org/2000/svg" class="tc-flag" width="'+n2(w)+'" height="'+n2(h)+'" viewBox="0 0 60 40"'+
' preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+esc(opts.title||name)+'" focusable="false">';
if(opts.title)out+='<title>'+esc(opts.title)+'</title>';
if(rx>0)out+='<clipPath id="'+id+'r"><rect width="60" height="40" rx="'+n2(rx)+'"/></clipPath><g clip-path="url(#'+id+'r)">'+body+'</g>';
else out+=body;
if(opts.border!==false&& !(f&&f.shape)){

var inset=0.5*40/h;
out+='<rect x="'+n2(inset)+'" y="'+n2(inset)+'" width="'+n2(60-2*inset)+'" height="'+n2(40-2*inset)+'" rx="'+n2(Math.max(0,rx-inset))+
'" fill="none" stroke="rgba(0,0,0,0.28)" stroke-width="1" vector-effect="non-scaling-stroke"/>';
}
return out+'</svg>';
}



var TPL={},nTpl=0,seq=0;
function el(code,opts){
opts=opts||{};
var key=[norm(code)||'?',opts.w,opts.h,opts.rounded,opts.border,opts.mark||'',opts.title||''].join('|'),t=TPL[key];
if(!t){
if(nTpl>=400){TPL={};nTpl=0;}
t=document.createElement('div');
t.innerHTML=svg(code,opts);
if(!t.firstChild)return null;
t.ids= !!t.querySelector('[id]');
TPL[key]=t;nTpl++;
}
var out=t.firstChild.cloneNode(true);
if(!t.ids)return out;
var pre='tcfe'+(++seq)+'_',map={},all=out.querySelectorAll('[id]'),i;
for(i=0;i<all.length;i++){map[all[i].id]=pre+all[i].id;all[i].id=map[all[i].id];}

all=out.querySelectorAll('[clip-path]');
for(i=0;i<all.length;i++){
var m= /^url\(#(.+)\)$/.exec(all[i].getAttribute('clip-path')||'');
if(m&&map[m[1]])all[i].setAttribute('clip-path','url(#'+map[m[1]]+')');
}
return out;
}

TC.Flags={
CODES:ORDER.slice(),
SOON:SOON.slice(),
MARKS:['U19','A'],
svg:svg,
el:el,
dataUrl:function(code,opts){return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(code,opts));},
list:function(all){return(all?ORDER.concat(SOON):ORDER).map(function(c){return{code:c,name:FLAGS[c].name,colors:FLAGS[c].colors.slice()};});},
name:function(code){var c=norm(code);return c?FLAGS[c].name:'';},
has:function(code){return!!norm(code);},
norm:norm,
cacheSize:function(){return nTpl;},
clearCache:function(){TPL={};nTpl=0;}
};
})(window.TC=window.TC||{});
