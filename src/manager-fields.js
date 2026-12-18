


































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var MAX=8,NAME_MAX=16;



var SNAP={close:1.0,ring:2.5,deep:3.0};
var KEEP={rope:1.5,strip:2.0,runUp: -24,keeperZ:10.6,striker:2.4,keeper:0.8,apart:1.0};



var DEF=[
['slip','Slip','SLIP','P'],['slip2','Second Slip','2ND SLIP','P'],['slip3','Third Slip','3RD SLIP','a',134,5.25],
['gully','Gully','GULLY','P'],['legSlip','Leg Slip','LEG SLIP','a',-160,5.2],['legGully','Leg Gully','LEG GULLY','a',-128,9],
['shortLeg','Short Leg','SHORT LEG','P'],['sillyPoint','Silly Point','SILLY POINT','a',80,4.2],
['sillyMidOff','Silly Mid-off','SILLY MID-OFF','a',30,6.5],['sillyMidOn','Silly Mid-on','SILLY MID-ON','a',-30,6.5],
['point','Point','POINT','P'],['backwardPoint','Backward Point','BWD POINT','a',116,21],['coverPoint','Cover Point','COVER POINT','a',80,24.5],
['cover','Cover','COVER','P'],['extraCover','Extra Cover','EXTRA COVER','a',42,25],['midOff','Mid-off','MID-OFF','P'],
['midOn','Mid-on','MID-ON','P'],['midwicket','Midwicket','MIDWICKET','P'],['squareLeg','Square Leg','SQUARE LEG','P'],
['backwardSquare','Backward Square Leg','BWD SQUARE','a',-118,20],['shortFineLeg','Short Fine Leg','SHORT FINE','a',-152,15],
['shortThirdMan','Short Third Man','SHORT THIRD','a',140,16],
['flySlip','Fly Slip','FLY SLIP','a',158,24],['thirdMan','Third Man','THIRD MAN','P'],['deepBackwardPoint','Deep Backward Point','DEEP BWD PT','d',120,3.5],
['deepPoint','Deep Point','DEEP POINT','P'],['deepCoverPoint','Deep Cover Point','DEEP COV PT','d',72,3],['deepCover','Deep Cover','DEEP COVER','P'],
['deepExtraCover','Deep Extra Cover','DEEP EXTRA','d',27,3],['longOff','Long-off','LONG-OFF','P'],['straightHit','Straight Hit','STRAIGHT','d',0,3.5],
['longOn','Long-on','LONG-ON','P'],['cowCorner','Cow Corner','COW CORNER','d',-27,3],['deepMidwicket','Deep Midwicket','DEEP MID','P'],
['deepSquareLeg','Deep Square Leg','DEEP SQUARE','P'],['deepBackwardSquare','Deep Backward Square Leg','DEEP BWD SQ','d',-112,3],
['fineLeg','Fine Leg','FINE LEG','P'],['deepFineLeg','Deep Fine Leg','DEEP FINE','d',-168,3],['longStop','Long Stop','LONG STOP','d',180,4]
];


var CLASSIC=[
{id:'cordon',label:'SLIP CORDON',made:true,line:'Three slips and a gully. The new ball will find the edge.',
ids:['slip','slip2','slip3','gully','point','cover','midOff','midOn','fineLeg']},
{id:'umbrella',label:'UMBRELLA',line:'Catchers all round the bat. For the new man, before he settles.',
ids:['slip','slip2','slip3','gully','legSlip','shortLeg','sillyPoint','midOff','fineLeg']},
{id:'ring',label:'RING FIELD',line:'Everyone saving the single. Nobody on the rope to stop the four.',
ids:['point','cover','extraCover','midOff','midOn','midwicket','squareLeg','shortFineLeg','shortThirdMan']},
{id:'death',label:'DEATH OVERS',made:true,line:'Five on the rope. The yorkers had better land.',
ids:['point','extraCover','midwicket','shortFineLeg','deepPoint','longOff','longOn','deepMidwicket','deepSquareLeg']},
{id:'spin',label:'SPIN ATTACK',line:'A slip, a short leg and a silly point. Two out for the big shot.',
ids:['slip','shortLeg','sillyPoint','cover','midOff','midOn','midwicket','longOn','deepSquareLeg']}
];


function Cfg(){return TC.Config;}
function striker(){var C=Cfg();return C&&C.POS?C.POS.STRIKER:{x: -0.42,z:9.45};}
function rope(){var C=Cfg();return C&&C.BOUNDARY_RADIUS?C.BOUNDARY_RADIUS:62;}
function ring(){var C=Cfg();return C&&C.RING_RADIUS?C.RING_RADIUS:27.4;}
function r2(v){return Math.round(v*100)/100;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function d2(ax,az,bx,bz){var dx=ax-bx,dz=az-bz;return Math.sqrt(dx*dx+dz*dz);}

function angle(x,z){var S=striker();return Math.atan2(x-S.x,-(z-S.z))*180/Math.PI;}
function atAngle(th,r){var S=striker(),a=th*Math.PI/180;return{x:S.x+Math.sin(a)*r,z:S.z-Math.cos(a)*r};}
function deep(th,margin){
var S=striker(),a=th*Math.PI/180,dx=Math.sin(a),dz= -Math.cos(a),rr=rope()-margin;
var b=S.x*dx+S.z*dz,cc=S.x*S.x+S.z*S.z-rr*rr,r= -b+Math.sqrt(Math.max(0,b*b-cc));
return{x:S.x+dx*r,z:S.z+dz*r};
}
function keepers(){
var C=Cfg(),P=C&&C.POS?C.POS:null;
return[P&&P.KEEPER_BACK?P.KEEPER_BACK:{x:0.35,z:13.4},P&&P.KEEPER_UP?P.KEEPER_UP:{x:0.28,z:10.95}];
}

function isOut(x,z){return TC.Util&&TC.Util.ringDist?TC.Util.ringDist(x,z)>ring():Math.sqrt(x*x+z*z)>ring();}
function isLegBehind(x,z){var S=striker(),th=angle(x,z);return th< -90&&th> -181&&d2(x,z,S.x,S.z)>3;}
function zoneOf(x,z){var S=striker();return d2(x,z,S.x,S.z)<12?'close':isOut(x,z)?'deep':'ring';}



var SPIN_SLIPS={slip:[0.95,11.6],slip2:[1.95,11.25],slip3:[2.95,10.95]};
var SP={},BY={};
function kindOf(type){return type==='spin'?'spin':'pace';}

function spots(type){
var k=kindOf(type);
if(SP[k])return SP[k];
var P=TC.Fielding&&TC.Fielding.POSITIONS?TC.Fielding.POSITIONS:{};
var list=[],by={};
DEF.forEach(function(d){
var p=d[3]==='P'&&P[d[0]]?P[d[0]]():d[3]==='d'?deep(d[4],d[5]):d[3]==='a'?atAngle(d[4],d[5]):null;
if(k==='spin'&&SPIN_SLIPS[d[0]])p={x:SPIN_SLIPS[d[0]][0],z:SPIN_SLIPS[d[0]][1]};
if(!p)return;
var s={id:d[0],label:d[1],short:d[2],x:r2(p.x),z:r2(p.z)};
s.zone=zoneOf(s.x,s.z);
list.push(s);by[s.id]=s;
});
if(!TC.Fielding|| !TC.Config)return list;
SP[k]=list;BY[k]=by;
return list;
}
function spot(id,type){spots(type);var B=BY[kindOf(type)];return B&&B[id]?B[id]:null;}
function nearest(x,z,type){
var L=spots(type),best=null,bd=Infinity;
for(var i=0;i<L.length;i++){var d=d2(x,z,L[i].x,L[i].z);if(d<bd){bd=d;best=L[i];}}
return best;
}


function isLegal(x,z){
if(!isFinite(x)|| !isFinite(z))return false;
var S=striker(),K=keepers();
if(Math.sqrt(x*x+z*z)>rope()-KEEP.rope+0.01)return false;
if(Math.abs(x)<KEEP.strip-0.01&&z>KEEP.runUp&&z<KEEP.keeperZ)return false;
if(d2(x,z,S.x,S.z)<KEEP.striker-0.01)return false;
for(var k=0;k<K.length;k++)if(d2(x,z,K[k].x,K[k].z)<KEEP.keeper-0.01)return false;
return true;
}

function legal(x,z){
x=num(x,0);z=num(z,0);
var S=striker(),K=keepers(),R=rope()-KEEP.rope;
for(var it=0;it<3;it++){
var rm=Math.sqrt(x*x+z*z);
if(rm>R){x=x*R/rm;z=z*R/rm;}
if(Math.abs(x)<KEEP.strip&&z>KEEP.runUp&&z<KEEP.keeperZ)x=x>=0?KEEP.strip: -KEEP.strip;
var ds=d2(x,z,S.x,S.z);
if(ds<KEEP.striker){var ux=ds>1e-6?(x-S.x)/ds:1,uz=ds>1e-6?(z-S.z)/ds:0;x=S.x+ux*KEEP.striker;z=S.z+uz*KEEP.striker;}
for(var k=0;k<K.length;k++){
var dk=d2(x,z,K[k].x,K[k].z);
if(dk<KEEP.keeper){var vx=dk>1e-6?(x-K[k].x)/dk:1,vz=dk>1e-6?(z-K[k].z)/dk:0;x=K[k].x+vx*KEEP.keeper;z=K[k].z+vz*KEEP.keeper;}
}
if(isLegal(x,z))break;
}
return{x:r2(x),z:r2(z)};
}
function nameFor(x,z,type){
var s=nearest(x,z,type);
return s?{id:s.id,label:s.label,short:s.short,on:d2(x,z,s.x,s.z)<0.05}:{id:'fielder',label:'Fielder',short:'FIELDER',on:false};
}


function place(field,i,x,z,type){
var taken={},L=spots(type),j;
for(j=0;field&&j<field.length;j++){
if(j===i|| !field[j])continue;
var nj=nearest(field[j].x,field[j].z,type);
if(nj&&d2(field[j].x,field[j].z,nj.x,nj.z)<0.5)taken[nj.id]=true;
}
var best=null,bd=Infinity;
for(j=0;j<L.length;j++){
var s=L[j],d=d2(x,z,s.x,s.z);
if(d<=SNAP[s.zone]&&d<bd&& !taken[s.id]){bd=d;best=s;}
}
if(best)return{x:best.x,z:best.z,id:best.id,label:best.label,short:best.short,snapped:true};
var p=legal(x,z),why=whyNot(x,z);

for(var it=0;it<4;it++){
var moved=false;
for(j=0;field&&j<field.length;j++){
if(j===i|| !field[j])continue;
var d0=d2(p.x,p.z,field[j].x,field[j].z);
if(d0<KEEP.apart){
var ux=d0>1e-6?(p.x-field[j].x)/d0:1,uz=d0>1e-6?(p.z-field[j].z)/d0:0;
p=legal(field[j].x+ux*(KEEP.apart+0.05),field[j].z+uz*(KEEP.apart+0.05));
moved=true;
}
}
if(!moved)break;
}
var n=nameFor(p.x,p.z,type);
return{x:p.x,z:p.z,id:n.id,label:n.label,short:n.short,snapped:n.on,why:why};
}


function whyNot(x,z){
if(!isFinite(x)|| !isFinite(z)||isLegal(x,z))return null;
var S=striker(),K=keepers();
if(Math.sqrt(x*x+z*z)>rope()-KEEP.rope+0.01)return'rope';
if(Math.abs(x)<KEEP.strip-0.01&&z>KEEP.runUp&&z<KEEP.keeperZ)return'pitch';
return'bat';
}



function named(points,type){
var L=spots(type),pts=(points||[]).map(function(q){
return{x:Array.isArray(q)?num(q[0],0):num(q&&q.x,0),z:Array.isArray(q)?num(q[1],0):num(q&&q.z,0)};
});
var pairs=[],i,j,got=[],used={};
for(i=0;i<pts.length;i++)for(j=0;j<L.length;j++)pairs.push([d2(pts[i].x,pts[i].z,L[j].x,L[j].z),i,j]);
pairs.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||a[2]-b[2];});
for(var k=0,left=pts.length;k<pairs.length&&left>0;k++){
var p=pairs[k];
if(got[p[1]]||used[p[2]])continue;
got[p[1]]=L[p[2]];used[p[2]]=true;left--;
}
return pts.map(function(q,n){
var s=got[n],f=s?{id:s.id,label:s.label,short:s.short}:nameFor(q.x,q.z,type);
return{id:f.id,label:f.label,short:f.short,x:r2(q.x),z:r2(q.z)};
});
}
function mirror(field){return(field||[]).map(function(f){return{id:f.id,label:f.label,short:f.short,x: -f.x,z:f.z};});}



function rule(o){
o=o||{};
var f=String(o.format||'').toUpperCase(),fl=Array.isArray(o.formats)?o.formats.map(function(x){return String(x).toUpperCase();}):null;
var test=f==='TEST'||f==='FC'||o.phase==='test';
if(test)return{maxOut:null,legBehind:2,label:null,phase:'test',format:'TEST'};
if(o.pp&&typeof o.pp.maxOut==='number'){
var lbl=o.pp.label?String(o.pp.label).toUpperCase():null;
return{maxOut:o.pp.maxOut,legBehind:2,label:lbl||(o.pp.maxOut<5?'OVERS '+(o.pp.overs||''):null),phase:o.pp.powerplay?'pp':'middle',format:f||null,overs:o.pp.overs||null};
}
if(o.phase==='pp')return{maxOut:2,legBehind:2,label:'POWERPLAY',phase:'pp',format:f||null};
if(o.phase==='middle'&&((fl&&fl.indexOf('ODI')>=0)||f==='ODI'))return{maxOut:4,legBehind:2,label:'ODI OVERS 11-40',phase:'middle',format:f||'ODI'};
return{maxOut:5,legBehind:2,label:null,phase:o.phase||'middle',format:f||null};
}
function men(n){var W=['none','one','two','three','four','five','six','seven','eight','nine'];return W[n]||String(n);}


function check(field,R){
R=R||rule({});
var out=0,leg=0,outIdx=[],legIdx=[],badIdx=[],errors=[],n=field?field.length:0;
for(var i=0;i<n;i++){
var f=field[i];
if(!f|| !isLegal(num(f.x,NaN),num(f.z,NaN))){badIdx.push(i);continue;}
if(isOut(f.x,f.z)){out++;outIdx.push(i);}
if(isLegBehind(f.x,f.z)){leg++;legIdx.push(i);}
}
if(n!==9)errors.push({code:'count',text:'A field is nine men. This one has '+n+'.'});
if(badIdx.length)errors.push({code:'spot',text:(badIdx.length===1?'A fielder stands':badIdx.length+' fielders stand')+' where the umpires will not allow it.'});
var maxOut=R.maxOut===null||R.maxOut===undefined?null:R.maxOut;
if(maxOut!==null&&out>maxOut){
var who=R.label?R.label.charAt(0)+R.label.slice(1).toLowerCase().replace(/odi/,'ODI')+': only ':'Only ';
errors.push({code:'out',text:who+men(maxOut)+' may field outside the ring. You have '+men(out)+'.'});
}
if(leg>R.legBehind)errors.push({code:'leg',text:'Only '+men(R.legBehind)+' may stand behind square on the leg side. You have '+men(leg)+'.'});
var chips=[

{k:'out',text:'OUTSIDE THE RING '+out+(maxOut!==null?' OF '+maxOut:'')+(maxOut===null?' · NO LIMIT':R.label?' · '+R.label:''),bad:maxOut!==null&&out>maxOut,
short:maxOut===null?out+' outside, no limit':(R.label?R.label+': ':'')+out+'/'+maxOut+' outside'},
{k:'leg',text:'BEHIND SQUARE, LEG SIDE '+leg+' OF '+R.legBehind,bad:leg>R.legBehind,short:leg+'/'+R.legBehind+' behind square'}
];
return{ok: !errors.length,n:n,out:out,legBehind:leg,maxOut:maxOut,outIdx:outIdx,legIdx:legIdx,badIdx:badIdx,errors:errors,chips:chips,rule:R};
}


function fromIds(ids,type){
return ids.map(function(id){var s=spot(id,type);return s?{id:s.id,label:s.label,short:s.short,x:s.x,z:s.z}:null;}).filter(Boolean);
}


function bookField(key,type,maxOut){
var Fi=TC.Fielding,t=type==='spin'?'spin':type||'medium';
if(!Fi|| !Fi.PRESETS|| !Fi.PRESETS[key]||typeof Fi.fieldFor!=='function')return null;
var f=Fi.fieldFor(t,{preset:key});
if(typeof maxOut==='number'&&typeof Fi.restrict==='function')f=Fi.restrict(f,maxOut,t);
return named(f.map(function(q){return[q.x,q.z];}),t);
}




function presets(o){
o=o||{};
var out=[],FC=TC.FieldControl,Fi=TC.Fielding,t=o.type==='spin'?'spin':'medium';
var made=FC&&FC.presets?FC.presets({type:t,test: !!o.test,turn:o.turn}):[];
made.forEach(function(s){
var f=s.field;
if(typeof o.maxOut==='number'&&Fi&&typeof Fi.restrict==='function'){
f=named(Fi.restrict(f.map(function(q){return{id:q.id,label:q.label,x:q.x,z:q.z};}),o.maxOut,t).map(function(q){return[q.x,q.z];}),t);
}
out.push({id:s.id,label:s.label,line:s.line,kind:'made',field:f});
});
CLASSIC.forEach(function(c){if(c.made&&made.length)return;var f=fromIds(c.ids,o.type);if(f.length===9)out.push({id:c.id,label:c.label,line:c.line,kind:'classic',field:f});});
return out;
}


function pack(field){return(field||[]).map(function(f){return[Math.round(num(f.x,0)*100)/100,Math.round(num(f.z,0)*100)/100];});}
function unpack(p,type){return named(p,type);}
function cleanName(s){
var t=String(s===null||s===undefined?'':s).toUpperCase().replace(/[^A-Z0-9 '&.\-]/g,' ').replace(/\s+/g,' ').trim();
return t.slice(0,NAME_MAX).trim();
}
function okShape(p){
if(!Array.isArray(p)||p.length!==9)return false;
for(var i=0;i<9;i++)if(!Array.isArray(p[i])|| !isLegal(num(p[i][0],NaN),num(p[i][1],NaN)))return false;
return true;
}

function fix(list){
var out=[],ids={},names={};
(Array.isArray(list)?list:[]).forEach(function(x){
if(out.length>=MAX|| !x||typeof x!=='object')return;
var nm=cleanName(x.name),id=typeof x.id==='string'&& /^[a-z0-9]{1,12}$/.test(x.id)?x.id:null;
if(!nm|| !id||ids[id]||names[nm]|| !okShape(x.p))return;
ids[id]=true;names[nm]=true;
out.push({id:id,name:nm,p:pack(x.p.map(function(q){return{x:q[0],z:q[1]};})),t:Math.max(0,Math.floor(num(x.t,0)))});
});
return out;
}
function nextId(list){var n=1,has={};list.forEach(function(x){has[x.id]=true;});while(has['f'+n])n++;return'f'+n;}


function save(list,o){
list=fix(list);
o=o||{};
var nm=cleanName(o.name);
if(!nm)return{error:'name',text:'A field needs a name. Anything will do. Within reason.'};
var p=Array.isArray(o.p)?o.p:pack(o.field);
if(!okShape(p))return{error:'shape',text:'Nine men, each where a fielder may stand.'};

var at= -1;
list.forEach(function(x,i){if(x.name===nm)at=i;});
var t=Math.max(0,Math.floor(num(o.t,Date.now?Date.now():0)));
if(at>=0){
list[at]={id:list[at].id,name:nm,p:pack(p.map(function(q){return{x:q[0],z:q[1]};})),t:t};
return{ok:true,list:list,id:list[at].id,replaced:true};
}
if(list.length>=MAX)return{error:'full',text:'Eight fields kept. Delete one to keep another.'};
var id=nextId(list);
list.push({id:id,name:nm,p:pack(p.map(function(q){return{x:q[0],z:q[1]};})),t:t});
return{ok:true,list:list,id:id,replaced:false};
}
function remove(list,id){return fix(list).filter(function(x){return x.id!==id;});}

function brief(field){
var slips=0,close=0,out=0;
(field||[]).forEach(function(f){
var n={id:f.id||nameFor(f.x,f.z).id};
if(/^slip/.test(n.id))slips++;
else if(zoneOf(f.x,f.z)==='close')close++;
if(isOut(f.x,f.z))out++;
});
var w=[];
if(slips)w.push(slips===1?'a slip':slips+' slips');
if(close)w.push(close===1?'a close catcher':close+' close catchers');
w.push(out?out+' out':'nobody out');
return w.join(' · ');
}

TC.ManagerFields={
MAX:MAX,NAME_MAX:NAME_MAX,SNAP:SNAP,KEEP:KEEP,CLASSIC:CLASSIC,
spots:spots,spot:spot,nearest:nearest,legal:legal,isLegal:isLegal,whyNot:whyNot,place:place,named:named,mirror:mirror,
isOut:isOut,isLegBehind:isLegBehind,zoneOf:zoneOf,angle:angle,
rule:rule,check:check,presets:presets,bookField:bookField,fromIds:fromIds,
pack:pack,unpack:unpack,cleanName:cleanName,fix:fix,save:save,remove:remove,brief:brief
};
})(typeof window!=='undefined'?window:globalThis);
