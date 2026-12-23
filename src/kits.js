


































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var DESIGNS=['panels','sides','hoop','sash','yoke','chevron','fade','stripes','classic','halves'];


var CRICKET=['panels','sides','yoke','fade','classic','chevron','hoop'];
var ALL=DESIGNS.concat(['whites']);
var CLASH=15;
var SHIRT_NEAR=10,SHIRT_CLASH=26;
var NEAR=12;
var CREAM='#F3F0E6',CREAM_TR='#ECE8DC';
var PINK='#F06FA6',PINK_CAP='#F58BB8';


function isHex(v){return typeof v==='string'&& /^#[0-9a-fA-F]{6}$/.test(v);}
function rgb(hex){var n=parseInt(hex.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}
function hexOf(c){
var s='#';
for(var i=0;i<3;i++){var v=Math.max(0,Math.min(255,Math.round(c[i])));s+=(v<16?'0':'')+v.toString(16);}
return s.toUpperCase();
}
function mix(a,b,t){var x=rgb(a),y=rgb(b);return hexOf([x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t]);}
function shade(a,k){var x=rgb(a);return hexOf([x[0]*k,x[1]*k,x[2]*k]);}
var LAB={};
function lab(hex){
var k=String(hex).toUpperCase(),c=LAB[k];
if(c)return c;
var v=rgb(k).map(function(u){u/=255;return u<=0.04045?u/12.92:Math.pow((u+0.055)/1.055,2.4);});
var X=(0.4124*v[0]+0.3576*v[1]+0.1805*v[2])/0.95047,Y=0.2126*v[0]+0.7152*v[1]+0.0722*v[2];
var Z=(0.0193*v[0]+0.1192*v[1]+0.9505*v[2])/1.08883;
var f=function(t){return t>0.008856?Math.pow(t,1/3):7.787*t+16/116;};
var fx=f(X),fy=f(Y),fz=f(Z);
c=LAB[k]=[116*fy-16,500*(fx-fy),200*(fy-fz)];
return c;
}
function chroma(L){return Math.sqrt(L[1]*L[1]+L[2]*L[2]);}
function hue(L){var h=Math.atan2(L[2],L[1])*180/Math.PI;return h<0?h+360:h;}
var RAD=Math.PI/180;

function dE00(p,q){
var L1=p[0],a1=p[1],b1=p[2],L2=q[0],a2=q[1],b2=q[2];
var Cb=(Math.sqrt(a1*a1+b1*b1)+Math.sqrt(a2*a2+b2*b2))/2,C7=Math.pow(Cb,7),P25=6103515625;
var G=0.5*(1-Math.sqrt(C7/(C7+P25)));
var a1p=(1+G)*a1,a2p=(1+G)*a2;
var C1p=Math.sqrt(a1p*a1p+b1*b1),C2p=Math.sqrt(a2p*a2p+b2*b2);
var hp=function(b,a){if(a===0&&b===0)return 0;var h=Math.atan2(b,a)/RAD;return h<0?h+360:h;};
var h1p=hp(b1,a1p),h2p=hp(b2,a2p);
var dLp=L2-L1,dCp=C2p-C1p,dhp=0;
if(C1p*C2p!==0){dhp=h2p-h1p;if(dhp>180)dhp-=360;else if(dhp< -180)dhp+=360;}
var dHp=2*Math.sqrt(C1p*C2p)*Math.sin(dhp/2*RAD);
var Lbp=(L1+L2)/2,Cbp=(C1p+C2p)/2,hbp;
if(C1p*C2p===0)hbp=h1p+h2p;
else if(Math.abs(h1p-h2p)<=180)hbp=(h1p+h2p)/2;
else hbp=h1p+h2p<360?(h1p+h2p+360)/2:(h1p+h2p-360)/2;
var T=1-0.17*Math.cos((hbp-30)*RAD)+0.24*Math.cos(2*hbp*RAD)+0.32*Math.cos((3*hbp+6)*RAD)-0.2*Math.cos((4*hbp-63)*RAD);
var dTh=30*Math.exp(-Math.pow((hbp-275)/25,2)),Cb7=Math.pow(Cbp,7);
var Rc=2*Math.sqrt(Cb7/(Cb7+P25)),l50=(Lbp-50)*(Lbp-50);
var Sl=1+0.015*l50/Math.sqrt(20+l50),Sc=1+0.045*Cbp,Sh=1+0.015*Cbp*T,Rt= -Math.sin(2*dTh*RAD)*Rc;
var x=dLp/Sl,y=dCp/Sc,z=dHp/Sh;
return Math.sqrt(Math.max(0,x*x+y*y+z*z+Rt*y*z));
}


var DE={};
function dE(a,b){
var key=a+'|'+b,v=DE[key];
if(v===undefined)v=DE[key]=dE00(lab(a),lab(b));
return v;
}
function hash(s){
s=String(s);
var h=2166136261;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;
return h>>>0;
}

function permute(list,h){
var out=list.slice(),x=h>>>0;
for(var i=out.length-1;i>0;i--){
x=(Math.imul(x^(x>>>15),2246822519)+0x9E3779B9)>>>0;
var j=x%(i+1),t=out[i];out[i]=out[j];out[j]=t;
}
return out;
}






var REGION_W=[0.26,0.18,0.1,0.14,0.17,0.15];
var COVER={
panels:[[['S',0.85],['A',0.15]],[['S',1]],[['A',0.7],['S',0.3]],[['A',0.55],['S',0.45]],[['R',1]],[['C',1]]],
sides:[[['S',0.9],['A',0.1]],[['S',1]],[['A',0.7],['S',0.3]],[['S',0.85],['A',0.15]],[['R',0.85],['A',0.15]],[['C',1]]],
hoop:[[['A',0.5],['S',0.38],['T',0.12]],[['S',1]],[['S',0.6],['A',0.4]],[['S',0.8],['T',0.2]],[['R',1]],[['C',1]]],
sash:[[['S',0.55],['A',0.35],['T',0.1]],[['S',0.62],['A',0.3],['T',0.08]],[['S',0.8],['A',0.2]],[['S',0.75],['A',0.25]],[['R',1]],[['C',1]]],
yoke:[[['S',0.5],['A',0.4],['T',0.1]],[['S',1]],[['S',0.7],['A',0.3]],[['A',0.9],['T',0.1]],[['R',0.85],['A',0.15]],[['C',1]]],
chevron:[[['S',0.6],['A',0.3],['T',0.1]],[['S',1]],[['S',0.7],['A',0.3]],[['S',0.85],['A',0.15]],[['R',0.85],['A',0.15]],[['C',1]]],
fade:[[['S',0.85],['A',0.15]],[['A',0.55],['S',0.45]],[['S',0.6],['A',0.4]],[['S',0.85],['A',0.15]],[['R',1]],[['C',1]]],
stripes:[[['S',0.55],['A',0.45]],[['S',0.55],['A',0.45]],[['S',0.9],['A',0.1]],[['S',0.6],['A',0.4]],[['R',1]],[['C',1]]],
classic:[[['S',0.9],['T',0.1]],[['S',1]],[['S',1]],[['S',0.85],['T',0.15]],[['R',0.85],['T',0.15]],[['C',1]]],
halves:[[['S',0.5],['A',0.5]],[['S',0.5],['A',0.5]],[['S',0.5],['A',0.5]],[['S',0.65],['A',0.35]],[['R',1]],[['C',1]]],
whites:[[['S',0.85],['A',0.1],['T',0.05]],[['S',1]],[['S',1]],[['S',0.85],['A',0.15]],[['R',1]],[['C',1]]]
};
function validDesign(d){return typeof d==='string'&&ALL.indexOf(d)>=0;}

function suits(d,k){
var c=dE(k.shirt,k.accent);
if(d==='panels'||d==='sides'||d==='classic')return true;
if(c<14)return false;
if(d==='fade'){
var s=lab(k.shirt),a=lab(k.accent),dh=Math.abs(hue(s)-hue(a));
if(dh>180)dh=360-dh;
return!(chroma(s)>25&&chroma(a)>25&&dh>95);
}
return true;
}

function trimFor(k,h){
var cand=['#F7F5EF','#EFE6D2','#16181D','#E8B83A','#C9CED6',k.trousers,shade(k.shirt,0.5),mix(k.accent,'#FFFFFF',0.45),mix(k.shirt,'#FFFFFF',0.6)];
var scored=[];
cand.forEach(function(c){
if(!isHex(c))return;
var s=Math.min(dE(c,k.shirt),dE(c,k.accent));
if(!scored.some(function(x){return dE(x[0],c)<6;}))scored.push([c.toUpperCase(),s]);
});
scored.sort(function(x,y){return y[1]-x[1];});
var top=scored.filter(function(x){return x[1]>=Math.min(22,scored[0][1]*0.8);}).slice(0,3);
return top[(h>>>7)%top.length][0];
}
function lum(hex){return lab(hex)[0];}








var EMERGENCY=['#F4ECD8','#14264A','#1A1A1A','#C8F03C'];
function change(k,h,forced){
var o={},x;
for(x in k)if(Object.prototype.hasOwnProperty.call(k,x))o[x]=k[x];
var S=k.shirt,A=k.accent,light=lum(S)>=62;
if(!forced&&isHex(k.altShirt)){o.shirt=k.altShirt;o.accent=isHex(k.altAccent)?k.altAccent:S;}
else if(forced){o.shirt=forced;o.accent=dE(S,forced)>=20?S:dE(A,forced)>=20?A:(lum(forced)>60?'#14264A':'#F4ECD8');}
else if(!light){
if(lum(A)>=68&&dE(A,S)>=25){o.shirt=A;o.accent=S;}
else{o.shirt=mix(S,'#F6F2E8',0.86);o.accent=S;}
}else if(lum(A)<=48&&dE(A,S)>=25){o.shirt=A;o.accent=S;}
else{o.shirt=mix(S,'#12161C',0.8);o.accent=S;}
o.shirt=o.shirt.toUpperCase();
if(!isHex(o.trousers)||dE(o.shirt,o.trousers)<14)o.trousers=lum(o.shirt)<55?'#EFE6D2':'#14264A';


o.trim= !forced&&isHex(k.altShirt)&&isHex(k.altTrim)?k.altTrim:trimFor({shirt:o.shirt,accent:o.accent,trousers:o.trousers},h);
var Ls=lum(o.shirt),Cs=chroma(lab(o.shirt));
o.cap=o.shirt;
o.helmet=Ls>=28&&Ls<=82&&Cs>22?shade(o.shirt,0.72):isHex(k.helmet)?k.helmet:shade(o.shirt,0.62);
o.design=validDesign(k.altDesign)&&k.altDesign!=='whites'?k.altDesign:altDesignFor(k,h);
delete o.altDesign;delete o.altShirt;delete o.altAccent;delete o.altTrim;
o.change=true;
return o;
}
function altDesignFor(k,h,pool){
var order=permute(pool||DESIGNS,(h^0xA17C0DE)>>>0);
var probe={shirt:k.shirt,accent:k.accent};
for(var i=0;i<order.length;i++)if(order[i]!==k.design&&suits(order[i],probe))return order[i];
return k.design==='hoop'?'classic':'hoop';
}


function partHex(k,p){
return p==='S'?k.shirt:p==='A'?(k.accent||k.shirt):p==='T'?(k.trim||k.accent||k.shirt):p==='R'?(k.trousers||'#EFEDE4'):null;
}


var REG={};
function regions(k){

var sig=[k.design,k.shirt,k.accent,k.trim,k.trousers,k.cap,k.helmet,k.vest].join('|'),hit=REG[sig];
return hit||(REG[sig]=regionsOf(k));
}
function regionsOf(k){
var cov=COVER[validDesign(k.design)?k.design:'panels'],out=[];
for(var r=0;r<cov.length;r++){
var L=0,a=0,b=0,w=0,main=null,ms= -1;
for(var i=0;i<cov[r].length;i++){
var p=cov[r][i][0],s=cov[r][i][1],cols=p==='C'?[k.cap||k.shirt,k.helmet||k.cap||k.shirt]:[r<3&&isHex(k.vest)&&p!=='R'?k.vest:partHex(k,p)];
for(var j=0;j<cols.length;j++){
var c=lab(isHex(cols[j])?cols[j]:'#808080'),ww=s/cols.length;
L+=c[0]*ww;a+=c[1]*ww;b+=c[2]*ww;w+=ww;
}
if(s>ms){ms=s;main=p==='C'?lab(mix(isHex(cols[0])?cols[0]:'#808080',isHex(cols[1])?cols[1]:'#808080',0.5)):lab(isHex(cols[0])?cols[0]:'#808080');}
}
out.push({avg:[L/w,a/w,b/w],main:main});
}
return out;
}


function distance(x,y){
if(!x|| !y|| !isHex(x.shirt)|| !isHex(y.shirt))return 100;
if(x.design==='whites'&&y.design==='whites'){
var hx=lab(mix(x.cap||x.accent,x.helmet||x.cap||x.accent,0.5)),hy=lab(mix(y.cap||y.accent,y.helmet||y.cap||y.accent,0.5));
return 0.55*dE00(hx,hy)+0.45*dE(x.accent||x.shirt,y.accent||y.shirt);
}
var rx=regions(x),ry=regions(y),d=0;
for(var i=0;i<rx.length;i++)d+=REGION_W[i]*(0.5*dE00(rx[i].avg,ry[i].avg)+0.5*dE00(rx[i].main,ry[i].main));
return 0.4*dE(x.shirt,y.shirt)+0.6*d;
}


var CANON={},LEAGUES=[];


function deal(id,entries,avoid){
var done=(avoid||[]).slice(),usage={},sides=[];
entries.forEach(function(e){
var k=e.kit;
if(!k||typeof k!=='object'|| !isHex(k.shirt))return;
if(!isHex(k.accent))k.accent=k.shirt;
var h=hash('kit|'+e.key+'|'+k.shirt+'|'+k.accent);
if(!validDesign(k.design)){
var order=permute(e.pool||DESIGNS,h),best=null,bestCost=Infinity;

var trimH=trimFor({shirt:k.shirt,accent:k.accent,trousers:k.trousers},h);
if(e.prefer&&(e.pool||DESIGNS).indexOf(e.prefer)>=0)order=[e.prefer].concat(order.filter(function(x){return x!==e.prefer;}));
order.forEach(function(d,i){
var cand={shirt:k.shirt,accent:k.accent,trousers:k.trousers,cap:k.cap,helmet:k.helmet,design:d};
cand.trim=trimH;
var cost=i*0.02+(usage[d]||0)*0.12+(suits(d,k)?0:50)-(d===e.prefer?1:0);
done.forEach(function(o){
if(o.design!==d)return;

if(isHex(o.shirt)&&0.4*dE(cand.shirt,o.shirt)>=30)return;
var dist=distance(cand,o);
if(dist<NEAR)cost+=100;else if(dist<30)cost+=0.6*(30-dist)/30;
});
if(cost<bestCost){bestCost=cost;best=cand;}
});
k.design=best.design;
k.trim=best.design===e.prefer&&isHex(e.trim)?e.trim:best.trim;
}else if(!isHex(k.trim))k.trim=trimFor(k,h);
if(e.alt&& !isHex(k.altShirt)){k.altShirt=e.alt[0];k.altAccent=e.alt[1];k.altDesign=e.alt[2];if(isHex(e.alt[3]))k.altTrim=e.alt[3];}
if(!validDesign(k.altDesign)||(k.altDesign===k.design&& !isHex(k.altShirt)))k.altDesign=altDesignFor(k,h,e.pool);
usage[k.design]=(usage[k.design]||0)+1;
done.push(k);
if(!CANON[e.key])CANON[e.key]=k;
sides.push({key:e.key,name:e.name,kit:k});
});
LEAGUES.push({id:id,sides:sides});
return sides.map(function(s){return s.kit;});
}





var NATION_STYLE={
NAM:{design:'sash',trim:'#F5F5F2',alt:['#E02836','#162E70','chevron','#F5F5F2']},
RSA:{design:'chevron',trim:'#16181D',alt:['#F5C11E','#0A6A3A','sides','#16181D']},
ENG:{design:'yoke',trim:'#7CC4FA',alt:['#DA2432','#112C68','yoke','#F7F5EF']},
IND:{design:'yoke',trim:'#F7F5EF',alt:['#FF7A18','#0B2259','sides','#F7F5EF']},
AUS:{design:'sides',trim:'#0C5E35',alt:['#0C5E35','#F8C91C','yoke','#F7F5EF']},
NZL:{design:'sash',trim:'#B8C1CC',alt:['#38414E','#12151A','chevron','#F5F5F2']},
PAK:{design:'fade',trim:'#F3D36B',alt:['#C7F0CF','#0D6E35','fade','#F3D36B']},
SRI:{design:'hoop',trim:'#F8C118',alt:['#F8C118','#0F317D','yoke','#F7F5EF']},
WIN:{design:'chevron',trim:'#F4BC12',alt:['#F4BC12','#7A152B','yoke','#F7F5EF']},
BAN:{design:'chevron',trim:'#F2C230',alt:['#DC2035','#0B5D38','chevron','#F2C230']},
AFG:{design:'sash',trim:'#2BA84A',alt:['#D41D2F','#1456BA','yoke','#F7F5EF']},
IRE:{design:'sides',trim:'#F7F5EF',alt:['#162958','#12945B','classic','#F7F5EF']},
ZIM:{design:'yoke',trim:'#FCD116',alt:['#FCD116','#CC1E2C','yoke','#16181D']},
NED:{design:'hoop',trim:'#F7F5EF',alt:['#16254D','#F26316','hoop','#F7F5EF']},
SCO:{design:'chevron',trim:'#F7F5EF',alt:['#E04A92','#332070','panels','#F7F5EF']},
USA:{design:'yoke',trim:'#F7F5EF',alt:['#F2F2EE','#D41D2F','yoke','#142B5E']},
NEP:{design:'chevron',trim:'#F7F5EF',alt:['#DC2035','#1848A6','chevron','#F7F5EF']},
CAN:{design:'classic',trim:'#F5F5F2',alt:['#14161A','#D62328','classic','#F5F5F2']},
UAE:{design:'panels',trim:'#1E9A4A',alt:['#D41D2F','#2F3742','sides','#F7F5EF']},
OMA:{design:'chevron',trim:'#F7F5EF',alt:['#F2F2EE','#B8162A','chevron','#178040']},
ITA:{design:'classic',trim:'#12945B',alt:['#F5F5F2','#1758C2','sides','#12945B']},
PNG:{design:'sash',trim:'#F5C11E',alt:['#14161A','#CC1424','panels','#F5C11E']}
};

var CLUB_DESIGN={wcc:'classic',dock:'hoop',cons:'panels',uptn:'classic'};
var PLAY_ALIAS={WST:'wcc',DOC:'dock',SCX:'cons'};
function same(a,b){return a&&b&&a.shirt===b.shirt&&a.accent===b.accent&&a.trousers===b.trousers;}
function dressAll(){
var PD=TC.ProData,D=TC.Data,CD=TC.CareerData,nats=[],clubs=[];
if(PD&&PD.NATIONS){
nats=deal('nations',PD.NATIONS.map(function(n){var st=NATION_STYLE[n.code]||{};return{key:'nat:'+n.code,name:n.name,kit:n.kit,prefer:st.design,trim:st.trim,alt:st.alt,pool:CRICKET};}));
clubs=deal('clubs',(PD.CLUBS||[]).map(function(c){return{key:'club:'+c.id,name:c.name,kit:c.kit,prefer:CLUB_DESIGN[c.id]};}),nats);
deal('franchises',(PD.FRANCHISES||[]).map(function(c){return{key:'tpl:'+c.id,name:c.name,kit:c.kit};}));
PD.NATIONS.forEach(function(n){
deal('dom:'+n.code,(n.provinces||[]).concat(n.second||[]).map(function(p){return{key:'dom:'+p.id,name:p.name,kit:p.kit};}));
});

if(PD.SCHOOLS)PD.NATIONS.forEach(function(n){
var list=(PD.SCHOOLS[n.code]||[]).slice();
((PD.SCHOOL_PICK&&PD.SCHOOL_PICK[n.code])||[]).forEach(function(x){if(list.indexOf(x)<0)list.push(x);});
if(list.length)deal('school:'+n.code,list.map(function(x){return{key:'sch:'+x.id,name:x.name,kit:x.kit};}));
});
}
var play=[];
if(D&&D.TEAMS){

D.TEAMS.forEach(function(t){
var c=PLAY_ALIAS[t.id]&&CANON['club:'+PLAY_ALIAS[t.id]];
if(c&&t.kit&& !validDesign(t.kit.design)&&same(c,t.kit)){t.kit.design=c.design;t.kit.trim=c.trim;t.kit.altDesign=c.altDesign;}
});
play=deal('playnow',D.TEAMS.map(function(t){return{key:'team:'+t.id,name:t.name,kit:t.kit};}),nats);
}
if(CD&&CD.LEAGUES){
var mine=D&&D.TEAMS?D.TEAMS.filter(function(t){return CD.CLUB&&t.id===CD.CLUB.team;}).map(function(t){return t.kit;}):[];
CD.LEAGUES.forEach(function(L,i){
deal('career:'+(L.id||i),(L.clubs||[]).map(function(c){return{key:'career:'+c.id,name:c.name,kit:c.kit};}),mine);
});
}
return play;
}


function keyOf(t){
if(!t||typeof t!=='object')return'';
if(typeof t.ref==='string'&&t.ref)return t.ref.replace(/^natA:/,'nat:');
if(t.national&&typeof t.nation==='string')return'nat:'+t.nation;
if(typeof t.id==='string'&&t.id)return'team:'+t.id;
return'name:'+String(t.name||t.short||'');
}
function kitOf(t){
if(!t||typeof t!=='object')return null;
if(isHex(t.shirt))return t;
return t.kit&&isHex(t.kit.shirt)?t.kit:null;
}
function copy(k){var o={};for(var x in k)if(Object.prototype.hasOwnProperty.call(k,x)&&k[x]!==undefined)o[x]=k[x];return o;}

function home(t){
var k=kitOf(t);
if(!k)return null;
var o=copy(k),key=t===k?'':keyOf(t);
if(!isHex(o.accent))o.accent=o.shirt;
if(!isHex(o.trousers))o.trousers='#EFEDE4';
if(!isHex(o.cap))o.cap=o.shirt;
if(!isHex(o.helmet))o.helmet=shade(o.shirt,0.62);
if(!validDesign(o.design)||o.design==='whites'|| !isHex(o.trim)|| !validDesign(o.altDesign)){
var c=key&&CANON[key];
if(c&&c!==k&&c.shirt===o.shirt&&validDesign(c.design)){o.design=c.design;o.trim=c.trim;o.altDesign=c.altDesign;['altShirt','altAccent','altTrim'].forEach(function(x){if(isHex(c[x]))o[x]=c[x];});}
else{
var h=hash('kit|'+key+'|'+o.shirt+'|'+o.accent),order=permute(DESIGNS,h);
if(!validDesign(o.design)||o.design==='whites'){o.design='panels';for(var i=0;i<order.length;i++)if(suits(order[i],o)){o.design=order[i];break;}}
if(!isHex(o.trim))o.trim=trimFor(o,h);
if(!validDesign(o.altDesign)||o.altDesign===o.design)o.altDesign=altDesignFor(o,h);
}
}
if(TC.QPStudio&&typeof TC.QPStudio.override==='function'){
var ov=TC.QPStudio.override(key,o);
if(ov)return ov;
}
return o;
}
function alt(t){
var k=home(t);
if(!k)return null;
if(k.change)return k;
return change(k,hash('alt|'+keyOf(t)+'|'+k.shirt));
}


function changes(t,red){
if(red){
var w=whites(t,true),out=[w];
['#16181D','#B81E2A','#1C5FB8'].forEach(function(c){
if(dE(c,w.accent)<12)return;
var x=copy(w);x.accent=c;x.cap=c;x.helmet=lum(c)>=28&&chroma(lab(c))>22?shade(c,0.8):'#16181D';out.push(x);
});
return out;
}
var k=home(t);
if(!k)return[];
var list=[alt(t)],h=hash('alt|'+keyOf(t)+'|'+k.shirt);
EMERGENCY.forEach(function(c){if(dE(c,k.shirt)>=20&&dE(c,list[0].shirt)>=12)list.push(change(k,h,c));});
return list;
}


function onCream(c){return isHex(c)&&lum(c)<84&&dE(c,CREAM)>18;}
function whites(t,chg){
var k=home(t);
if(!k)return null;
var main=onCream(k.shirt)?k.shirt:onCream(k.accent)?k.accent:onCream(k.trim)?k.trim:'#1C2A4A';
var cap=k.cap,helmet=k.helmet;
if(chg){


var a=alt(t),best=null,bd= -1;
[k.accent,k.trim,a.shirt,a.trim,'#16181D'].forEach(function(c){if(onCream(c)&&dE(c,main)>bd){bd=dE(c,main);best=c;}});
main=best||'#16181D';
cap=main;
helmet=lum(main)>=28&&chroma(lab(main))>22?shade(main,0.8):k.helmet;
}
var second=null,sd= -1;
[k.accent,k.trim,k.shirt].forEach(function(c){if(onCream(c)&&dE(c,main)>12&&dE(c,main)>sd){sd=dE(c,main);second=c;}});
var o={shirt:CREAM,trousers:CREAM_TR,accent:main.toUpperCase(),trim:(second||shade(main,0.6)).toUpperCase(),design:'whites',cap:cap,helmet:helmet};
if(isHex(k.shoe))o.shoe=k.shoe;
if(k.vest)o.vest=k.vest;
if(k.bat)o.bat=k.bat;
if(chg)o.change=true;
return o;
}
function isHost(t,sp){
if(!sp|| !sp.kits|| !sp.host|| !t)return false;
var h=String(sp.host);
return t.ref==='nat:'+h||t.code===h||(t.national&&t.nation===h)||t.id===h;
}
function pinkOf(k){
var o=copy(k);
if(o.design==='whites'){o.accent=PINK;o.cap=PINK_CAP;}
else{o.shirt=PINK;o.cap=PINK_CAP;if(dE(o.accent,PINK)<14)o.accent='#F7F5EF';}
o.pink=true;
return o;
}

function clashes(x,y,d){
if(d===undefined)d=distance(x,y);
if(d<CLASH)return true;
if(x.design==='whites'&&y.design==='whites')return false;
if(dE(x.shirt,y.shirt)<SHIRT_NEAR&&d<SHIRT_CLASH)return true;

return!!(BASE.clash&&BASE.clash(x,y));
}

function bestApart(k,cands,pink){
var best=null,bd= -1;
for(var i=0;i<cands.length;i++){
var c=pink?pinkOf(cands[i]):cands[i],dd=distance(k,c);
if(!clashes(k,c,dd))return{kit:c,d:dd};
if(dd>bd){bd=dd;best=c;}
}
return{kit:best,d:bd};
}

function forMatch(a,b,o){
o=o||{};
var sp=o.special&&o.special.kits&&o.special.host?o.special:null,red= !!o.red;
var hostA=isHost(a,sp),hostB= !hostA&&isHost(b,sp);
var homeSide=hostB?'B':hostA?'A':o.home==='B'?'B':'A';
var kit=function(t,chg){var k=red?whites(t,chg):chg?alt(t):home(t);return k&&((t===a&&hostA)||(t===b&&hostB))?pinkOf(k):k;};
var A=kit(a,false),B=kit(b,false),changed=null;
var d0=A&&B?distance(A,B):100,d=d0;
if(A&&B&&clashes(A,B,d0)){


var awayT=homeSide==='A'?b:a,homeK=homeSide==='A'?A:B,homeT=homeSide==='A'?a:b;
var pick=bestApart(homeK,changes(awayT,red),awayT===a&&hostA||awayT===b&&hostB);
var awayK=pick.kit,d1=pick.d;
if(!clashes(homeK,awayK,d1)){if(homeSide==='A')B=awayK;else A=awayK;changed=homeSide==='A'?'B':'A';d=d1;}
else{
var homeAlt=kit(homeT,true),d2=distance(homeAlt,awayK);
if(d2>d1&& !clashes(homeAlt,awayK,d2)){A=homeSide==='A'?homeAlt:awayK;B=homeSide==='A'?awayK:homeAlt;changed='both';d=d2;}
else{if(homeSide==='A')B=awayK;else A=awayK;changed=homeSide==='A'?'B':'A';d=d1;}
}
}
return{A:A,B:B,a:a||null,b:b||null,ka:keyOf(a),kb:keyOf(b),changed:changed,dist:d,homeDist:d0,whites:red,home:homeSide};
}


var SVG_N=0;
function esc(c){return isHex(c)?c:'#808080';}


function artOf(k,id){
var S=esc(k.shirt),A=esc(k.accent),T=esc(k.trim||k.accent),d=k.design;
if(d==='hoop')return'<rect x="0" y="9" width="24" height="1" fill="'+T+'"/><rect x="0" y="10" width="24" height="4" fill="'+A+'"/><rect x="0" y="14" width="24" height="1" fill="'+T+'"/>';
if(d==='sash')return'<path d="M4 2 L9 2 L21 22 L16 22 Z" fill="'+T+'"/><path d="M5.2 2 L7.8 2 L19.8 22 L17.2 22 Z" fill="'+A+'"/>';
if(d==='yoke')return'<rect x="0" y="0" width="24" height="7.4" fill="'+A+'"/><rect x="0" y="7.4" width="24" height="0.9" fill="'+T+'"/>';
if(d==='chevron')return'<path d="M3 6 L12 13.5 L21 6 L21 9 L12 16.5 L3 9 Z" fill="'+A+'"/><path d="M3 9 L12 16.5 L21 9 L21 10 L12 17.5 L3 10 Z" fill="'+T+'"/>';
if(d==='fade')return'<defs><linearGradient id="'+id+'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" stop-color="'+S+'"/><stop offset="1" stop-color="'+A+'"/></linearGradient></defs><rect x="0" y="0" width="24" height="24" fill="url(#'+id+'g)"/>';
if(d==='stripes')return'<rect x="2.8" y="0" width="2.2" height="24" fill="'+A+'"/><rect x="8.2" y="0" width="2.2" height="24" fill="'+A+'"/><rect x="13.6" y="0" width="2.2" height="24" fill="'+A+'"/><rect x="19" y="0" width="2.2" height="24" fill="'+A+'"/>';
if(d==='halves')return'<rect x="12" y="0" width="12" height="24" fill="'+A+'"/>';
if(d==='sides')return'<rect x="0" y="8.5" width="8" height="16" fill="'+A+'"/><rect x="16" y="8.5" width="8" height="16" fill="'+A+'"/><rect x="8" y="8.5" width="8" height="16" fill="'+S+'"/>';
if(d==='whites')return'<path d="M8.4 2.6 L12 9 L15.6 2.6 L14.4 2.6 L12 7.2 L9.6 2.6 Z" fill="'+A+'"/>';
return'';
}


function shirtArt(kit,d,scale,stroke){
if(!kit|| !validDesign(kit.design)|| !isHex(kit.shirt))return'';
var id='tck'+(++SVG_N),art=artOf(kit,id),T=esc(kit.trim||kit.accent);

if(kit.design==='classic')art='<rect x="0" y="18.6" width="24" height="1.6" fill="'+T+'"/><path d="M3 5.25 L4.75 10.25 M21 5.25 L19.25 10.25" stroke="'+T+'" stroke-width="2.4"/>';
if(!art)return'';
return'<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath></defs><g clip-path="url(#'+id+')"><g transform="scale('+(scale||1)+')">'+art+'</g></g>'+
'<path d="'+d+'" fill="none" stroke="'+(stroke||'rgba(0,0,0,.45)')+'" stroke-width="'+(scale?2:0.7)+'" stroke-linejoin="round"/>';
}

function shirtSvg(kit,px){
var k=kit&&kit.design==='whites'?kit:home(kit)||{shirt:'#808080',accent:'#C0C0C0',trim:'#FFFFFF',design:'panels'};
var id='tck'+(++SVG_N),S=esc(k.shirt),A=esc(k.accent),T=esc(k.trim||k.accent),d=k.design,p=px||24;
var body='M8 2.5 L5 3.6 L1.5 7.2 L4 10.2 L6 8.8 L6 21.5 L18 21.5 L18 8.8 L20 10.2 L22.5 7.2 L19 3.6 L16 2.5 Q12 5.2 8 2.5 Z';
var art=d==='panels'?'<path d="M5 3.6 L8 2.5 Q12 5.2 16 2.5 L19 3.6 L18 7 L6 7 Z" fill="'+A+'"/><rect x="6" y="9" width="1.6" height="12.5" fill="'+A+'"/><rect x="16.4" y="9" width="1.6" height="12.5" fill="'+A+'"/>':artOf(k,id);
var collar=d==='classic'||d==='hoop'||d==='yoke'||d==='halves'||d==='fade'?T:d==='whites'||d==='chevron'||d==='stripes'||d==='sides'?A:shade(S,0.8);
var cuffs=d==='classic'?'<path d="M1.5 7.2 L4 10.2 L4.8 9.6 L2.3 6.5 Z M22.5 7.2 L20 10.2 L19.2 9.6 L21.7 6.5 Z" fill="'+T+'"/>':'';
return'<svg class="tc-kit-shirt" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="'+p+'" height="'+p+'" aria-hidden="true">'+
'<defs><clipPath id="'+id+'"><path d="'+body+'"/></clipPath></defs>'+
'<g clip-path="url(#'+id+')"><path d="'+body+'" fill="'+S+'"/>'+art+cuffs+'</g>'+
'<path d="M8 2.5 Q12 5.2 16 2.5" fill="none" stroke="'+collar+'" stroke-width="1.3"/>'+
'<path d="'+body+'" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="0.7" stroke-linejoin="round"/></svg>';
}



var API={
DESIGNS:DESIGNS.slice(),CLASH:CLASH,NEAR:NEAR,CREAM:CREAM,
home:home,alt:alt,whites:whites,distance:distance,clashes:clashes,forMatch:forMatch,keyOf:keyOf,shirtSvg:shirtSvg,shirtArt:shirtArt,
isDesign:validDesign,

leagues:function(){return LEAGUES.map(function(L){return{id:L.id,sides:L.sides.slice()};});},

dressAll:function(){LEAGUES=[];return dressAll();},

dE00:dE,


pair:function(homeKit,other){
if(!other|| !isHex(other.shirt)|| !homeKit|| !isHex(homeKit.shirt))return other;
var hk=home(homeKit),ok=home(other);
if(!clashes(hk,ok))return other;
var o=bestApart(hk,changes(other,false),false).kit;
o.away=true;
return o;
},

away:function(kit,against){
if(!kit|| !isHex(kit.shirt))return kit;
var o=against&&isHex(against.shirt)?bestApart(home(against),changes(kit,false),false).kit:alt(kit);
o.away=true;
return o;
},





dayKit:function(kit,theme){
if(!kit||(theme!=='pink'&&theme!=='red'))return kit;
var o=copy(kit),col=theme==='red'?'#E8323C':PINK,cap=theme==='red'?'#D23446':PINK_CAP;
if(!(isHex(o.shirt)&&dE(o.shirt,col)<14)){o.trim=col;if(o.design!=='whites')o.accent=col;}
o.cap=cap;
o.day=theme;
return o;
}
};
var BASE={};
for(var b0 in TC.Kits||{})if(Object.prototype.hasOwnProperty.call(TC.Kits,b0))BASE[b0]=TC.Kits[b0];
TC.Kits=TC.Kits||{};
for(var a0 in API)if(Object.prototype.hasOwnProperty.call(API,a0))TC.Kits[a0]=API[a0];
try{dressAll();}catch(e){if(root.console)root.console.warn('[TC.Kits] dress',e);}
})(typeof window!=='undefined'?window:globalThis);
