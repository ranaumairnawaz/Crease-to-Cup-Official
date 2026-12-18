

























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var KEY='tonk.bowl.field.v1';





var CAP={testOut:6,close:4,backTo:20};
var CLOSE_KEEP=['slip','shortLeg','slip2','gully','sillyPoint','legSlip','slip3','legGully','sillyMidOff','sillyMidOn','flySlip'];


var SHAPES={
pace:[
{id:'stdpace',label:'STANDARD PACE',short:'PACE',white:true,line:'Third man, deep cover, long-on, deep midwicket and deep square leg back. Four save the single.',
ids:['backwardPoint','cover','midOff','midwicket','thirdMan','deepCover','longOn','deepMidwicket','deepSquareLeg']},
{id:'cordon',label:'SLIP CORDON',short:'CORDON',test:true,line:'Three slips and a gully. Bowl outside off and make him play.',
ids:['slip','slip2','slip3','gully','cover','midOff','midOn','midwicket','fineLeg']},
{id:'oldball',label:'OLD BALL',short:'OLD',test:true,line:'One slip and a gully stay in. Fine leg and deep point go back.',
ids:['slip','gully','point','cover','midOff','midOn','midwicket','fineLeg','deepPoint']},
{id:'newball',label:'NEW BALL',short:'SLIPS',line:'Two slips and a gully for the new ball. The edge has somewhere to go.',
ids:['slip','slip2','gully','cover','midOff','midOn','midwicket','fineLeg','deepCover']},
{id:'powerplay',label:'POWERPLAY',short:'PP',white:true,line:'One slip in, the ring up, deep cover and deep square leg back. Two out is all the law allows.',
ids:['slip','point','cover','midOff','midOn','midwicket','shortFineLeg','deepCover','deepSquareLeg']},
{id:'yorker',label:'YORKERS',short:'YORK',line:'No slips. Long-off, long-on and fine leg for the full ball that is squeezed away.',
ids:['shortThirdMan','point','extraCover','midOff','midOn','midwicket','fineLeg','longOff','longOn']},
{id:'wideyorker',label:'WIDE YORKERS',short:'WIDE',white:true,line:'Third man, deep point, deep cover and long-off. Bowl it full and wide of off.',
ids:['point','extraCover','midOn','shortFineLeg','thirdMan','deepPoint','deepCover','longOff','deepMidwicket']},
{id:'bouncer',label:'BOUNCER TRAP',short:'TRAP',line:'Deep square and deep backward square for the hook, a short leg for the fend.',
ids:['slip','point','cover','midOff','midOn','shortLeg','deepSquareLeg','deepBackwardSquare','thirdMan']},
{id:'death',label:'DEATH OVERS',short:'DEATH',line:'Five on the rope. The ones are free. The fours are not.',
ids:['shortThirdMan','cover','midOff','midOn','deepCover','longOff','longOn','deepMidwicket','deepSquareLeg']},
{id:'legtrap',label:'LEG TRAP',short:'LEG',line:'Short leg and leg gully close, two out on the leg side. Bowl at his body.',
ids:['slip','shortLeg','legGully','cover','midOff','midOn','midwicket','deepSquareLeg','deepBackwardSquare']}
],
spin:[
{id:'stdspin',label:'STANDARD SPIN',short:'SPIN',white:true,line:'Deep cover, long-off, long-on, deep midwicket and deep backward square back. Four save the single.',
ids:['backwardPoint','cover','midOff','midwicket','deepCover','longOff','longOn','deepMidwicket','deepBackwardSquare'],
turn:['midwicket','cover','midOff','midOn','deepCover','longOff','longOn','deepMidwicket','deepBackwardSquare']},
{id:'testspin',label:'STANDARD SPIN',short:'SPIN',test:true,line:'A slip and a short leg, the ring, fine leg and deep point back.',
ids:['slip','shortLeg','point','cover','midOff','midOn','midwicket','fineLeg','deepPoint']},
{id:'spinring',label:'ATTACKING RING',short:'RING',line:'A slip, a short leg and a silly point. Everyone else saves the single.',
ids:['slip','shortLeg','sillyPoint','point','cover','midOff','midOn','midwicket','squareLeg']},
{id:'sweeper',label:'SWEEPER',short:'SWEEP',line:'Four out: deep cover, long-off, long-on, deep midwicket. He has to work the ones.',
ids:['point','cover','midOff','midOn','squareLeg','deepCover','longOff','longOn','deepMidwicket']},
{id:'batpad',label:'LEG SLIP AND SHORT LEG',short:'BAT-PAD',line:'A slip, a leg slip and a short leg for the ball that turns into him.',
ids:['slip','legSlip','shortLeg','point','cover','midOff','midOn','midwicket','deepSquareLeg']}
]
};

var BOOK=[
{id:'attacking',label:'SLIPS IN',short:'SLIPS',line:'A slip and a gully in. Edges carry to hands.'},
{id:'standard',label:'STANDARD',short:'STD',line:'A slip, the ring, three sweepers.'},
{id:'defensive',label:'ON THE ROPE',short:'ROPE',line:'Men on the rope. Fours become ones.'}
];
var BY={};
SHAPES.pace.concat(SHAPES.spin).forEach(function(s){BY[s.id]=s;});

function MF(){return TC.ManagerFields||null;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function r2(v){return Math.round(v*100)/100;}
function kindOf(type){return type==='spin'||type==='offspin'||type==='legspin'?'spin':'pace';}



function ruleFor(fm){
var M=MF(),Fi=TC.Fielding,inn=fm&&fm.innings?fm.innings[fm.current]:null;
var f=String(fm&&fm.format||'T20').toUpperCase(),pp=null;
if(inn&&Fi&&typeof Fi.powerplay==='function'&&f!=='TEST'&&isFinite(inn.oversLimit))pp=Fi.powerplay(f,num(inn.balls,0),inn.oversLimit);
var R=M?M.rule({format:f,pp:pp}):{maxOut:5,legBehind:2,label:null,phase:'middle'};
return capped(R);
}

function capped(R){
if(!R||R.maxOut!==null&&R.maxOut!==undefined)return R;
var o={};
for(var k in R)if(Object.prototype.hasOwnProperty.call(R,k))o[k]=R[k];
o.maxOut=CAP.testOut;o.label='TEST';o.cap=true;
return o;
}


function check(field,R){
var M=MF();
if(!M)return{ok:true,errors:[],chips:[],outIdx:[],legIdx:[],badIdx:[]};
var ck=M.check(field,capped(R)||M.rule({})),close=[];
(field||[]).forEach(function(f,i){if(f&&M.zoneOf(f.x,f.z)==='close')close.push(i);});
ck.close=close.length;
ck.chips.push({k:'close',text:'ROUND THE BAT '+close.length+' OF '+CAP.close,bad:close.length>CAP.close,short:close.length+'/'+CAP.close+' round the bat'});
if(close.length>CAP.close){
var W=['none','one','two','three','four','five','six','seven','eight','nine'];
ck.errors.push({code:'close',text:'Only '+W[CAP.close]+' may stand round the bat. You have '+(W[close.length]||close.length)+'.'});
ck.badIdx=ck.badIdx.concat(close);
ck.ok=false;
}
return ck;
}
function striker(){var C=TC.Config;return C&&C.POS?C.POS.STRIKER:{x: -0.42,z:9.45};}



function capClose(list,type){
var M=MF();
if(!M|| !list)return{list:list,back:0};
var idx=[];
list.forEach(function(f,i){if(M.zoneOf(f.x,f.z)==='close')idx.push(i);});
var extra=idx.length-CAP.close;
if(extra<=0)return{list:list,back:0};
var rank=function(i){var n=M.nearest(list[i].x,list[i].z,kindOf(type)),k=n?CLOSE_KEEP.indexOf(n.id): -1;return k<0?99:k;};
idx.sort(function(a,b){return rank(b)-rank(a)||b-a;});
var out=list.map(function(f){return{id:f.id,label:f.label,x:f.x,z:f.z};}),S=striker();
for(var k=0;k<extra;k++){
var i=idx[k],a=M.angle(out[i].x,out[i].z)*Math.PI/180;
var p=M.place(out,i,S.x+Math.sin(a)*CAP.backTo,S.z-Math.cos(a)*CAP.backTo,kindOf(type));
out[i]={id:p.id,label:p.label,x:p.x,z:p.z};
}
return{list:out,back:extra};
}


function named(points,type){
var M=MF();
return M?M.named(points,kindOf(type)):(points||[]).map(function(q){return{id:'fielder',label:'Fielder',short:'FIELDER',x:num(q[0],q.x),z:num(q[1],q.z)};});
}
function pts(field){return(field||[]).map(function(f){return Array.isArray(f)?[r2(num(f[0],0)),r2(num(f[1],0))]:[r2(num(f&&f.x,0)),r2(num(f&&f.z,0))];});}

function fit(points,R,type){
var list=named(pts(points),type),Fi=TC.Fielding;
if(!Fi||typeof Fi.restrict!=='function'||list.length!==9)return{field:list,up:0,moved:0};
R=capped(R)||{maxOut:5};
var max=R.maxOut===null||R.maxOut===undefined?9:R.maxOut;
var arr=list.map(function(f){return{id:f.id,label:f.label,x:f.x,z:f.z};});
var out=Fi.restrict(arr,max,kindOf(type)==='spin'?'spin':'medium');
var up=0,moved=0;
out.forEach(function(f){if(f.up)up++;if(f.moved==='leg_rule')moved++;});
var cc=capClose(named(pts(out),type),type);
return{field:named(pts(cc.list),type),up:up,moved:moved,back:cc.back};
}

function fitLaws(points,R,type){
var list=named(pts(points),type),Fi=TC.Fielding;
if(!Fi||typeof Fi.restrict!=='function'||list.length!==9)return{field:list,up:0,moved:0,back:0};
var max= !R||R.maxOut===null||R.maxOut===undefined?9:R.maxOut;
var out=Fi.restrict(list.map(function(f){return{id:f.id,label:f.label,x:f.x,z:f.z};}),max,kindOf(type)==='spin'?'spin':'medium');
var up=0,moved=0;
out.forEach(function(f){if(f.up)up++;if(f.moved==='leg_rule')moved++;});
return{field:named(pts(out),type),up:up,moved:moved,back:0};
}
function shape(id,type,turn){
var s=BY[id],M=MF();
if(!s|| !M)return null;
var f=M.fromIds(turn==='in'&&s.turn?s.turn:s.ids,kindOf(type));
return f.length===9?f:null;
}


function presets(o){
o=o||{};
var kind=kindOf(o.type),R=capped(o.rule)||null,out=[];
SHAPES[kind].forEach(function(s){
if(o.test?s.white:s.test)return;
var f=shape(s.id,o.type,o.turn);
if(!f)return;
var ft=R?fit(f,R,o.type):{field:f,up:0};
out.push({id:s.id,label:s.label,short:s.short,line:s.line,kind:'shape',field:ft.field,up:ft.up});
});
return out;
}


function okP(p){
var M=MF();
if(!Array.isArray(p)||p.length!==9)return false;
for(var i=0;i<9;i++){
if(!Array.isArray(p[i])|| !isFinite(p[i][0])|| !isFinite(p[i][1]))return false;
if(M&& !M.isLegal(p[i][0],p[i][1]))return false;
}
return true;
}

function clean(spec){
if(!spec||typeof spec!=='object')return null;
var p=Array.isArray(spec.p)?pts(spec.p):Array.isArray(spec.field)?pts(spec.field):null;
if(!okP(p))return null;
var id=typeof spec.id==='string'&&(BY[spec.id]||spec.id==='custom')?spec.id:'custom';
var s=BY[id];

var nm= !s&&typeof spec.name==='string'&&spec.name!=='YOUR FIELD'&&spec.name!=='YOUR OWN'?nameOf(spec.name):'';
return{id:id,name:s?s.label:nm||'YOUR OWN',short:s?s.short:'MINE',p:p};
}
function nameOf(v){var M=MF();return M&&typeof M.cleanName==='function'?M.cleanName(v):String(v||'').toUpperCase().replace(/[^A-Z0-9 '\-]/g,'').replace(/\s+/g,' ').trim().slice(0,16).trim();}
function fielders(spec,type){
var c=clean(spec);
if(!c)return null;
return named(c.p,type).map(function(f){return{id:f.id,label:f.label,x:f.x,z:f.z};});
}
function label(spec){var c=spec&&spec.p?clean(spec):null;if(c)return c.name;var b=bookOf(spec);return b?b.label:'THE CAPTAIN\u2019S FIELD';}
function shortOf(spec){var c=spec&&spec.p?clean(spec):null;if(c)return c.short;var b=bookOf(spec);return b?b.short:'CAPT';}
function bookOf(id){for(var i=0;i<BOOK.length;i++)if(BOOK[i].id===id)return BOOK[i];return null;}
function same(a,b){
if(!a|| !b)return a===b;
if(typeof a==='string'||typeof b==='string')return a===b;
var pa=pts(a.p),pb=pts(b.p);
if(pa.length!==pb.length)return false;

var used={};
for(var i=0;i<pa.length;i++){
var hit= -1;
for(var j=0;j<pb.length&&hit<0;j++)if(!used[j]&&Math.abs(pa[i][0]-pb[j][0])<0.05&&Math.abs(pa[i][1]-pb[j][1])<0.05)hit=j;
if(hit<0)return false;
used[hit]=true;
}
return true;
}



function readLast(stored,kind){
var e=stored&&typeof stored==='object'&&stored.v===1?stored[kindOf(kind)]:null;
if(!e)return null;
if(typeof e==='string')return bookOf(e)?e:null;
return clean(e);
}
function writeLast(stored,kind,spec){
var o=stored&&typeof stored==='object'&&stored.v===1?stored:{v:1};
var c=typeof spec==='string'?(bookOf(spec)?spec:null):clean(spec);
if(c)o[kindOf(kind)]=typeof c==='string'?c:{id:c.id,p:c.p};
return o;
}


var MY_KEY='tonk.fields.my.v1',MY_MAX=6;
var NUM_W=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];

function myList(stored){
var src=stored&&typeof stored==='object'&&stored.v===1&&Array.isArray(stored.list)?stored.list:[],out=[],ids={},names={};
src.forEach(function(x){
if(out.length>=MY_MAX|| !x||typeof x!=='object')return;
var p=Array.isArray(x.p)?pts(x.p):null,id=typeof x.id==='string'&& /^[a-z0-9]{1,12}$/.test(x.id)?x.id:'',nm=nameOf(x.name);
if(!okP(p)|| !id|| !nm||ids[id]||names[nm])return;
ids[id]=true;names[nm]=true;
out.push({id:id,name:nm,p:p});
});
return out;
}

function myName(list,label){
var names=(list||[]).map(function(x){return x.name;});
var w=String(label||'').replace(/ (FIELD|OVERS)$/,'').replace(/^MY /,'').trim();
var base=w?nameOf('MY '+w):'';
if(base&&names.indexOf(base)<0)return base;
for(var n=1;n<=MY_MAX+1;n++){var nm='MY FIELD '+n;if(names.indexOf(nm)<0)return nm;}
return'MY FIELD';
}
function myPack(stored,list){
var n=stored&&typeof stored==='object'&&stored.v===1&&isFinite(stored.n)?Math.max(1,Math.floor(stored.n)):1;
return{v:1,n:n,list:list.map(function(x){return{id:x.id,name:x.name,p:x.p};})};
}
function myAdd(stored,o){
o=o||{};
var list=myList(stored),p=Array.isArray(o.p)?pts(o.p):Array.isArray(o.field)?pts(o.field):null;
if(!okP(p))return{error:'bad',text:'That is not a field: nine men, each where a fielder may stand.'};
var nm=o.name?nameOf(o.name):'',at= -1,k;
if(nm){for(k=0;k<list.length;k++)if(list[k].name===nm)at=k;}
else{for(k=0;k<list.length;k++)if(same({p:list[k].p},{p:p}))return{ok:true,stored:myPack(stored,list),id:list[k].id,name:list[k].name,same:true};}
if(at>=0){list[at]={id:list[at].id,name:nm,p:p};return{ok:true,stored:myPack(stored,list),id:list[at].id,name:nm,replaced:true};}
if(list.length>=MY_MAX)return{error:'full',text:NUM_W[MY_MAX]+' fields kept. Delete one to keep another.'};
if(!nm)nm=myName(list,o.label);
var out=myPack(stored,list),id='m'+out.n;
while(list.some(function(x){return x.id===id;})){out.n++;id='m'+out.n;}
out.n++;
out.list.push({id:id,name:nm,p:p});
return{ok:true,stored:out,id:id,name:nm};
}
function myRemove(stored,id){
var list=myList(stored),left=list.filter(function(x){return x.id!==id;});
if(left.length===list.length)return{error:'none'};
return{ok:true,stored:myPack(stored,left)};
}

function fitLine(ft){
var out=[];

if(ft.up)out.push(ft.up===1?'One man comes up for the powerplay.':ft.up+' men come up for the powerplay.');
if(ft.moved)out.push(ft.moved===1?'One man goes square: two behind square on the leg side at most.':ft.moved+' men go square: two behind square on the leg side at most.');
if(ft.back)out.push(ft.back===1?'One man goes back: four round the bat at most.':ft.back+' men go back: four round the bat at most.');
return out.join(' ');
}

function myFor(stored,o){
o=o||{};
return myList(stored).map(function(x){
var ft=o.rule?(o.close===false?fitLaws(x.p,o.rule,o.type):fit(x.p,o.rule,o.type)):{field:named(x.p,o.type),up:0,moved:0,back:0};
var said=fitLine(ft);
return{id:x.id,name:x.name,p:pts(ft.field),raw:x.p,up:ft.up,moved:ft.moved,back:ft.back||0,changed: !!said,
line:'Your field, kept on this phone.'+(said?' '+said:'')};
});
}

function my(){
var st=TC.Util&&TC.Util.store?TC.Util.store:null;
function get(){try{return st?st.get(MY_KEY,null):null;}catch(e){return null;}}
function put(v){try{if(st)st.set(MY_KEY,v);return!!st;}catch(e){return false;}}
return{
list:function(){return myList(get());},
sheet:function(o){return myFor(get(),o);},
keep:function(o){var r=myAdd(get(),o);if(r&&r.ok&& !r.same&& !put(r.stored))return{error:'store',text:'That did not save. The phone\u2019s storage is full.'};return r;},
remove:function(id){var r=myRemove(get(),id);if(r&&r.ok)put(r.stored);return r;},


drop:function(o){
var st0=get(),nm=o?nameOf(o.name):'',n=0;
myList(st0).forEach(function(x){
if(!(nm&&x.name===nm)&& !(o&&Array.isArray(o.p)&&same({p:o.p},{p:x.p})))return;
var r=myRemove(st0,x.id);if(r&&r.ok){st0=r.stored;n++;}
});
if(n)put(st0);
return n;
}
};
}

TC.FieldControl={
KEY:KEY,CAP:CAP,SHAPES:SHAPES,BOOK:BOOK,
kindOf:kindOf,ruleFor:ruleFor,capped:capped,check:check,fit:fit,capClose:capClose,shape:shape,presets:presets,
clean:clean,fielders:fielders,label:label,shortOf:shortOf,same:same,readLast:readLast,writeLast:writeLast,

MY_KEY:MY_KEY,MY_MAX:MY_MAX,myList:myList,myName:myName,myAdd:myAdd,myRemove:myRemove,myFor:myFor,fitLine:fitLine,my:my
};
})(typeof window!=='undefined'?window:globalThis);
