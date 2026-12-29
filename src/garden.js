


































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var G=TC.Garden={};
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function GG(){return TC.GardenGround||null;}
function L(){var g=GG();return g&&g.L?g.L:{halfW:14,house:17,far: -36,top:1.8};}




var POOL=[
{kind:'pool',name:'PADDLING POOL',the:'the paddling pool',r:1.5,h:0.28,base:10,tier:0},
{kind:'veg',name:'VEGETABLE PATCH',the:'the vegetable patch',w:3.6,d:1.8,h:0.18,base:10,tier:0},
{kind:'tramp',name:'TRAMPOLINE',the:'the trampoline',r:1.8,h:0.62,base:15,tier:0},
{kind:'shed',name:'SHED ROOF',the:'the shed roof',w:3.0,d:2.2,h:2.15,solid:true,base:20,tier:1},
{kind:'barrow',name:'WHEELBARROW',the:'the wheelbarrow',w:0.75,d:1.1,h:0.6,base:25,tier:1},
{kind:'kennel',name:"DOG'S KENNEL",the:"the dog's kennel",w:1.0,d:1.2,h:1.0,solid:true,base:30,tier:1},
{kind:'compost',name:'COMPOST BIN',the:'the compost bin',r:0.45,h:0.95,solid:true,base:35,tier:1},
{kind:'basket',name:'WASHING BASKET',the:'the washing basket',w:0.62,d:0.46,h:0.42,base:45,tier:2},
{kind:'bbq',name:'BARBECUE',the:'the barbecue',r:0.34,h:0.85,base:50,tier:2},
{kind:'birdbath',name:'BIRD BATH',the:'the bird bath',r:0.34,h:0.8,base:55,tier:2},
{kind:'gnome',name:'GARDEN GNOME',the:'the gnome',r:0.22,h:0.45,solid:true,base:70,tier:2}
];
var TUNE={balls:12,lives:3,targets:6,carry:0.55,full:50,near:2.5,close:2.0,grace:0.04,diff:'easy'};
G.POOL=POOL;
G.TUNE=TUNE;







var ROOF_POOL=[
{kind:'chillies',name:'DRYING CHILLIES',the:'the chillies',w:3.4,d:2.0,h:0.12,base:10,tier:0},
{kind:'mattress',name:'MATTRESSES',the:'the mattresses',w:3.6,d:1.8,h:0.2,base:10,tier:0},
{kind:'line',name:'CLOTHES LINE',the:'the washing',w:4.6,d:1.2,h:1.5,base:15,tier:0},
{kind:'stair',name:'STAIRWELL ROOF',the:'the stairwell roof',w:3.2,d:2.8,h:2.7,solid:true,base:20,tier:1,fixed:true},
{kind:'charpai',name:'CHARPAI',the:'the charpai',w:2.0,d:1.0,h:0.5,base:25,tier:1},
{kind:'tank',name:'WATER TANK',the:'the water tank',r:0.75,h:1.7,solid:true,base:30,tier:1},
{kind:'coop',name:'PIGEON COOP',the:'the pigeon coop',w:1.2,d:0.9,h:1.4,solid:true,base:35,tier:1},
{kind:'chairs',name:'PLASTIC CHAIRS',the:'the plastic chairs',w:0.55,d:0.55,h:1.0,solid:true,base:45,tier:2},
{kind:'dish',name:'DISH AERIAL',the:'the dish aerial',r:0.38,h:1.2,solid:true,base:50,tier:2},
{kind:'kite',name:'KITE',the:'the kite',w:0.6,d:0.6,h:0.12,base:55,tier:2},
{kind:'bucket',name:'BUCKET',the:'the bucket',r:0.22,h:0.34,base:60,tier:2}
];
G.ROOF_POOL=ROOF_POOL;
function TGr(){return TC.TerraceGround||null;}
function LR(){var g=TGr();return g&&g.L?g.L:{halfW:14,house:17,far: -36,top:1.2};}
function STAIR(){var g=TGr();return g&&g.STAIR?g.STAIR:{x: -12.3,z: -16,w:3.2,d:2.8,h:2.7};}

function Lof(layout){return layout&&layout.place==='roof'?LR():L();}
G.Lof=Lof;


var DAY=86400000,EPOCH=Math.floor(Date.UTC(2026,0,1)/DAY),KEPT=30;
var WD=['MON','TUE','WED','THU','FRI','SAT','SUN'],MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
var CLUBS=['WST','SCX','DOC','NTN','UPT'];
function imul(a,b){if(Math.imul)return Math.imul(a,b);var ah=(a>>>16)&0xffff,al=a&0xffff,bh=(b>>>16)&0xffff,bl=b&0xffff;return((al*bl)+(((ah*bl+al*bh)<<16)>>>0)|0);}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=imul(h,16777619);}return h>>>0;}
function rngOf(seed){var s=(seed>>>0)||1;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=imul(t^(t>>>15),t|1);t^=t+imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function now(date){var d=date instanceof Date?date:(date!==undefined&&date!==null?new Date(date):new Date());return isNaN(d.getTime())?new Date():d;}

G.day=function(date){var d=now(date);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY);};

function dateOfDay(dn){var x=new Date(Math.floor(dn)*DAY);return new Date(x.getUTCFullYear(),x.getUTCMonth(),x.getUTCDate(),12);}
G.dateOf=dateOfDay;
G.label=function(dn){var d=new Date(dn*DAY);return WD[((dn+3)%7+7)%7]+' '+d.getUTCDate()+' '+MON[d.getUTCMonth()];};
function short(dn){var d=new Date(dn*DAY);return d.getUTCDate()+' '+MON[d.getUTCMonth()];}

G.number=function(dn){return Math.max(1,Math.floor(dn)-G.OPENED+1);};
G.OPENED=Math.floor(Date.UTC(2026,10,24)/DAY);
G.seed=function(dn){return hash('tonk.garden:'+Math.floor(dn))||1;};
G.EPOCH=EPOCH;



G.ROOF_FROM=Math.floor(Date.UTC(2026,10,29)/DAY);
G.qaPlace=null;
G.place=function(dn){
if((G.qaPlace==='roof'||G.qaPlace==='garden')&& !root.TC_RELEASE)return G.qaPlace;
return G.dayPlace(dn);
};


G.dayPlace=function(dn){
dn=Math.floor(dn);
return dn>=G.ROOF_FROM&&(dn-G.ROOF_FROM)%2===0?'roof':'garden';
};

G.tomorrowLine=function(dn,rf,short){
var next=G.dayPlace(Math.floor(dn)+1),t=next==='roof'?'The roof tomorrow.':rf?'The back garden tomorrow.':'A new garden tomorrow.';
return short?t:t+' The same one for everyone.';
};
G.roofSeed=function(dn){return hash('tonk.roof:'+Math.floor(dn))||1;};


function fromStriker(x,z){var dz=10.06-z;return{d:Math.sqrt(x*x+dz*dz),a:Math.abs(Math.atan2(x,dz))*180/Math.PI};}
function round5(v){return Math.max(5,Math.round(v/5)*5);}

G.points=function(t,x,z){var f=fromStriker(x,z);return round5(t.base+Math.max(0,f.d-14)*0.5+(f.a>35?10:0));};
function half(t){return t.r?t.r:Math.max(t.w,t.d)/2;}

G.closePts=function(t){return round5(t.pts/2);};


var EYE={x:0,y:2.6,z:17.5},BOARD_GAP={a:6,e:4};
function boardY(t){return(t.solid?t.h:Math.max(t.h,0.4))+1.1;}
function boardView(t,x,z){var dz=EYE.z-z,d=Math.sqrt(x*x+dz*dz);return{a:Math.atan2(x,dz)*180/Math.PI,e:Math.atan2(EYE.y-boardY(t),d)*180/Math.PI};}
function boardsClash(t,x,z,o){
var p=boardView(t,x,z),q=boardView(o,o.x,o.z);
return Math.abs(p.a-q.a)<BOARD_GAP.a+0.25&&Math.abs(p.e-q.e)<BOARD_GAP.e+0.25;
}
G.boardView=boardView;
G.BOARD_GAP=BOARD_GAP;


G.layout=function(dn){return build(dn,'garden');};

G.roofLayout=function(dn){return build(dn,'roof');};

G.dayLayout=function(dn){return G.place(dn)==='roof'?G.roofLayout(dn):G.layout(dn);};
function build(dn,where){
dn=Math.floor(dn);
var roof=where==='roof',seed=roof?G.roofSeed(dn):G.seed(dn),rng=rngOf(seed),lw=roof?LR():L(),placed=[],i;
var tiers=[[],[],[]],st=roof?STAIR():null;
(roof?ROOF_POOL:POOL).forEach(function(p){tiers[p.tier].push(p);});
function take(list){return list.splice(Math.floor(rng()*list.length),1)[0];}
var pick=[take(tiers[0]),take(tiers[1]),take(tiers[2])],rest=tiers[0].concat(tiers[1],tiers[2]);
while(pick.length<TUNE.targets)pick.push(take(rest));

var fixedIn=false;
for(i=0;roof&&i<pick.length;i++)if(pick[i].fixed){pick.unshift(pick.splice(i,1)[0]);fixedIn=true;break;}
var block=roof&& !fixedIn?{x:st.x,z:st.z,w:st.w,d:st.d}:null;


function ok(t,x,z){
var h=half(t),f=fromStriker(x,z);
if(Math.abs(x)+h>lw.halfW-1.4||z-h<lw.far+1.6||z+h> -1)return false;
if(Math.abs(x)-h<2.4&&z+h> -31)return false;
if(Math.abs(x)-h<2.4&&z-h<lw.far+4)return false;
if(f.d<12)return false;
if(block){var bx=block.x-x,bz=block.z-z;if(Math.sqrt(bx*bx+bz*bz)<half(block)+h+2.6)return false;}
for(var k=0;k<placed.length;k++){
var o=placed[k],dx=o.x-x,dz=o.z-z;
if(Math.sqrt(dx*dx+dz*dz)<half(o)+h+2.6)return false;
if(boardsClash(t,x,z,o))return false;
}
return true;
}
pick.forEach(function(t,n){
if(t.fixed){
var fo={id:t.kind,kind:t.kind,name:t.name,the:t.the,h:t.h,solid: !!t.solid,base:t.base,tier:t.tier,x:st.x,z:st.z,yaw:0,n:n,w:st.w,d:st.d,fixed:true};
fo.pts=G.points(t,fo.x,fo.z);
placed.push(fo);
return;
}
var x=0,z=0,tries=0,fine=false;
while(!fine&&tries<1500){
tries++;
x=(rng()*2-1)*(lw.halfW-1.4-half(t));
z=lw.far+1.6+half(t)+rng()*(-1-half(t)-(lw.far+1.6+half(t)));
fine=ok(t,x,z);
}

while(!fine&&rest.length){
t=take(rest);tries=0;
if(t.fixed)continue;
while(!fine&&tries<600){tries++;x=(rng()*2-1)*(lw.halfW-1.4-half(t));z=lw.far+1.6+half(t)+rng()*(-1-half(t)-(lw.far+1.6+half(t)));fine=ok(t,x,z);}
}
if(!fine)return;
var o={id:t.kind,kind:t.kind,name:t.name,the:t.the,h:t.h,solid: !!t.solid,base:t.base,tier:t.tier,
x:Math.round(x*100)/100,z:Math.round(z*100)/100,yaw:t.r?0:(rng()<0.5?0:Math.PI/2),n:n};
if(t.r)o.r=t.r;else if(o.yaw){o.w=t.d;o.d=t.w;}else{o.w=t.w;o.d=t.d;}
o.pts=G.points(t,o.x,o.z);
placed.push(o);
});
for(i=0;i<placed.length;i++)placed[i].yaw=placed[i].r?0:0;
var h2=hash('tonk.garden.sides:'+dn),t0=h2%CLUBS.length,o0=(t0+1+(Math.floor(h2/7)%(CLUBS.length-1)))%CLUBS.length;
var out={day:dn,seed:seed,targets:placed,field:G.fieldFor(block?placed.concat([block]):placed),team:CLUBS[t0],opponent:CLUBS[o0]};
if(roof)out.place='roof';
return out;
}


var SPOTS=[['longOff','Long-off',7.2,-14],['longOn','Long-on',-7.2,-16],['deepMidwicket','Deep midwicket',-8.6,-3],['deepCover','Deep cover',8.6,-4],
['longOff','Long-off',5,-27],['longOn','Long-on',-5,-27],['deepCover','Deep cover',10.5,-19],['deepMidwicket','Deep midwicket',-10.5,-21]];
G.fieldFor=function(targets){
var sc=SPOTS.map(function(s,i){
var m=1e9;
(targets||[]).forEach(function(t){var dx=t.x-s[2],dz=t.z-s[3];m=Math.min(m,Math.sqrt(dx*dx+dz*dz)-half(t));});
return{i:i,m:m};
}).sort(function(a,b){return b.m-a.m||a.i-b.i;});
var out=[],used={};
for(var k=0;k<sc.length&&out.length<2;k++){
var s=SPOTS[sc[k].i];
if(used[s[0]])continue;
used[s[0]]=1;
out.push({id:s[0],label:s[1],x:s[2],z:s[3]});
}
return out;
};



function off(t,x,z){
var g=TUNE.grace;
if(t.r){var dx=x-t.x,dz=z-t.z;return Math.sqrt(dx*dx+dz*dz)-t.r-g;}
var ox=Math.abs(x-t.x)-t.w/2,oz=Math.abs(z-t.z)-t.d/2;
if(ox<=0&&oz<=0)return Math.max(ox,oz)-g;
return Math.sqrt(Math.max(0,ox)*Math.max(0,ox)+Math.max(0,oz)*Math.max(0,oz))-g;
}
G.off=off;


function downAt(s,y,until){
if(!s||s.length<8)return null;
for(var i=4;i<s.length;i+=4){
if(until!==undefined&&s[i]>until+1e-6)return null;
var y0=s[i-2],y1=s[i+2];
if(y0>=y&&y1<y){
var f=(y0-y)/(y0-y1);
return{t:s[i-4]+(s[i]-s[i-4])*f,x:s[i-3]+(s[i+1]-s[i-3])*f,z:s[i-1]+(s[i+3]-s[i-1])*f};
}
}
return null;
}



G.judge=function(hit,layout,got){
var out={land:null,over:null,hit:null,again:false,near:null};
if(!hit)return out;
var lw=Lof(layout),b=hit.boundary,fb=hit.firstBounce;


if(b&&b.over&&b.onFull)out.over=b.wall==='back'?'house':'side';
else if(b&&b.gate&&b.onFull)out.over='back';
else if(fb&& !fb.wall&&fb.z<lw.far)out.over='back';
if(out.over)return out;
var until=fb?fb.t:(b?b.t:undefined);
var ts=layout&&layout.targets?layout.targets:[];
var s=hit.samples||null,best=null,j;


if(b&&b.wall==='tree'&&b.onFull){
for(j=0;j<ts.length;j++){
if(!ts[j].solid||off(ts[j],b.x,b.z)>0.15)continue;
if(b.y>=ts[j].h-0.25){out.hit=ts[j];out.land={x:b.x,z:b.z,t:b.t};out.again= !!(got&&got[ts[j].id]);return out;}
out.land={x:b.x,z:b.z,t:b.t};out.near={t:ts[j],m:0,side:true};
return out;
}
}
for(var i=0;i<ts.length;i++){
var t=ts[i],p=s?downAt(s,t.h,until):(fb&& !fb.wall?{x:fb.x,z:fb.z,t:fb.t}:null);
if(!p)continue;
var m=off(t,p.x,p.z);
if(m<=0&&(!out.hit||t.pts>out.hit.pts)){out.hit=t;out.land=p;}
else if(m>0&&(!best||m<best.m))best={t:t,m:m,p:p};
}
if(out.hit){out.again= !!(got&&got[out.hit.id]);return out;}
if(fb&& !fb.wall)out.land={x:fb.x,z:fb.z,t:fb.t};
if(best&&best.m<=TUNE.near&&out.land)out.near={t:best.t,m:Math.round(best.m*10)/10};
return out;
};


var LINES={
hit:['On the full, {the}. {pts} points.','Straight into {the}. {pts}.','{The}, first bounce. {pts} points.'],
again:['{The} again. It only scores once.','Back in {the}. No more points from that one.'],
near:['{m} m from {the}.','Just off {the}: {m} m.'],
close:['{m} m from {the}. Close ones count: {pts}.','Just short of {the}, {m} m. Half its points: {pts}.'],
side0:['Off the side of {the}. Only the top scores.'],
side:['Over the fence. Next door keep any ball that comes over.','Into next door\'s garden. That ball is theirs now.'],
back:['Over the back fence. The garden behind keeps it.','Clean over the back fence. That ball is gone.'],
house:['Over the house and into the street. That one is gone.'],
full:['All six. That is the whole garden.']
};
G.LINES=LINES;

var ROOF_LINES={
side:['Over the parapet. That is out, and you go down and fetch it.','Over the parapet and into the street. Out. Your turn to fetch it.'],
back:['Over the far parapet. Out, and down the stairs you go to fetch it.'],
house:['Over the parapet behind you. Out, and you fetch it.'],
full:['All six. That is the whole roof.']
};
G.ROOF_LINES=ROOF_LINES;
function isRoof(R){return!!(R&&R.layout&&R.layout.place==='roof');}

function overPop(over,roof,sub){
if(roof)return{text:'OVER THE PARAPET',sub:sub,tone:'amber'};
return{text:over==='back'?'OVER THE BACK FENCE':over==='house'?'OVER THE HOUSE':'OVER THE FENCE',sub:sub,tone:'amber'};
}
G.overPop=overPop;
function fill(s,t,pts,m){
var the=t?t.the:'',The=the?the.charAt(0).toUpperCase()+the.slice(1):'';
return String(s).replace('{the}',the).replace('{The}',The).replace('{pts}',String(pts)).replace('{m}',String(m));
}
function pick(list,n){return list[(n>>>0)%list.length];}
G.begin=function(layout){
return{day:layout?layout.day:0,layout:layout,score:0,balls:0,lost:0,got:{},hits:0,log:[],over:false,full:false,lastHit:null};
};


G.ball=function(R,v,br){
var res={pts:0,pop:null,line:null,over:false};
if(!R||R.over){res.over=true;return res;}
if(br&&br.legal===false)return res;
R.balls++;
var n=R.balls,mark='\u2022';
if(v&&v.over){
R.lost++;
var left=TUNE.lives-R.lost,rf=isRoof(R);
res.line=pick((rf?ROOF_LINES:LINES)[v.over],n);

res.pop=overPop(v.over,rf,left>0?(rf?'OUT '+R.lost+' OF '+TUNE.lives:left===1?'1 BALL LEFT':left+' BALLS LEFT'):'ROUND OVER');
mark='x';
}else if(v&&v.hit&& !(br&&br.dismissal)){
if(v.again){
res.line=fill(pick(LINES.again,n),v.hit);
res.pop={text:'0',sub:v.hit.name+': SCORED ALREADY',tone:'cream'};
}else{
R.got[v.hit.id]=1;R.hits++;
res.pts=v.hit.pts;
res.line=fill(pick(LINES.hit,n),v.hit,v.hit.pts);
res.pop={text:'+'+v.hit.pts,sub:v.hit.name,tone:'lime'};
R.lastHit={id:v.hit.id,pts:v.hit.pts,ball:n};
mark='+';
var all=R.layout&&R.layout.targets?R.layout.targets.length:TUNE.targets;
if(R.hits>=all&& !R.full){R.full=true;res.pts+=TUNE.full;res.pop.sub=v.hit.name+' · ALL '+all+': +'+TUNE.full;res.line=(isRoof(R)?ROOF_LINES:LINES).full[0]+' '+res.line;}
}
}else if(v&&v.near&& !(br&&br.dismissal)){

var hp= !v.near.side&&v.near.m<=TUNE.close&& !R.got[v.near.t.id]?G.closePts(v.near.t):0;
res.pts=hp;
res.line=v.near.side?fill(LINES.side0[0],v.near.t):hp?fill(pick(LINES.close,n),v.near.t,hp,v.near.m):fill(pick(LINES.near,n),v.near.t,0,v.near.m);
res.pop={text:hp?"+"+hp:"CLOSE",sub:v.near.side?'OFF THE SIDE OF THE '+v.near.t.name:v.near.m+' M FROM THE '+v.near.t.name,tone:hp?"lime":"cream"};
if(hp)mark="o";
}
R.score+=res.pts;
R.log.push(mark);
if(R.lost>=TUNE.lives||R.balls>=TUNE.balls){R.over=true;res.over=true;}
return res;
};

G.finish=function(R){
var ts=R&&R.layout?R.layout.targets:[];
return{day:R?R.day:0,score:R?R.score:0,hits:R?R.hits:0,of:ts.length,lost:R?R.lost:0,balls:R?R.balls:0,full: !!(R&&R.full),
got:ts.map(function(t){return{id:t.id,name:t.name,pts:t.pts,hit: !!(R&&R.got[t.id])};}),log:R?R.log.join(''):'',ended: !!(R&&R.lost>=TUNE.lives),
place:isRoof(R)?'roof':'garden'};
};

G.ballLine=function(log){var s=String(log||''),out='';for(var i=0;i<s.length;i++){if(i&&i%6===0)out+=' ';out+=s.charAt(i);}return out;};


var KEY='tonk.garden.v1',IO=null,ST=null;
function io(){
if(IO)return IO;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{if(root.localStorage)return root.localStorage;}catch(e2){}
return null;
}
function blank(){return{v:1,days:{},top:0,topDay: -1,played:0,practice:0};}
function store(){
if(ST)return ST;
var s=io(),raw=null,o=blank();
try{raw=s?s.getItem(KEY):null;}catch(e){raw=null;}
if(raw){try{var x=JSON.parse(raw);if(x&&x.v===1)for(var k in o)if(has(x,k)&&typeof x[k]===typeof o[k])o[k]=x[k];}catch(e2){}}
if(!o.days||typeof o.days!=='object'||Array.isArray(o.days))o.days={};
ST=o;
return ST;
}
function save(){var s=io();if(!s|| !ST)return false;try{s.setItem(KEY,JSON.stringify(ST));if(TC.Saves&&TC.Saves.flush)TC.Saves.flush();return true;}catch(e){return false;}}
function prune(d){var ks=Object.keys(d.days).sort(function(a,b){return+a- +b;});while(ks.length>KEPT)delete d.days[ks.shift()];}
G.useStorage=function(a){IO=a||null;ST=null;};
G.view=function(){return clone(store());};
G.entry=function(dn){var e=store().days[String(Math.floor(dn))];return e?clone(e):null;};

G.take=function(dn){
dn=Math.floor(dn);
var S=store(),k=String(dn);
if(!(dn>=EPOCH)||S.days[k])return false;
S.days[k]={s:0,h:0,o:0,l:0,b:'',d:0};
prune(S);
save();
return true;
};

G.record=function(dn,card){
dn=Math.floor(dn);
var S=store(),e=S.days[String(dn)];
if(!e||e.d|| !card)return null;
e.s=Math.max(0,num(card.score,0))|0;e.h=card.hits|0;e.o=card.of|0;e.l=card.lost|0;e.b=String(card.log||'').slice(0,24);e.d=1;
S.played++;
var prevTop=S.top,newTop=e.s>S.top;
if(newTop){S.top=e.s;S.topDay=dn;}
save();
return{day:dn,score:e.s,newTop:newTop&&prevTop>0,prevTop:prevTop};
};
G.practised=function(){var S=store();S.practice++;save();};

G.history=function(date,n){
var t=G.day(date),S=store(),out=[];
for(var k=(n||7)-1;k>=0;k--){
var dn=t-k,x=new Date(dn*DAY);
out.push({day:dn,wd:WD[((dn+3)%7+7)%7],d:x.getUTCDate(),e:S.days[String(dn)]?clone(S.days[String(dn)]):null,today:dn===t});
}
return out;
};
G.today=function(date){
var dn=G.day(date),S=store(),e=S.days[String(dn)]||null;
return{day:dn,label:G.label(dn),entry:e?clone(e):null,taken: !!e,done: !!(e&&e.d),score:e?e.s|0:0,
best:S.top>0&&S.topDay>=EPOCH?{s:S.top,day:S.topDay,label:short(S.topDay)}:null};
};


G.shareText=function(dn,date){
dn=Math.floor(dn);
var S=store(),e=S.days[String(dn)];
if(!e|| !e.d)return'';
var rf=G.place(dn)==='roof';
var lines=['Matchday Cricket: '+(rf?'The Rooftop':'The Back Garden')+' No. '+G.number(dn)+', '+G.label(dn)];
lines.push(e.s+' pts · '+e.h+' of '+(e.o||TUNE.targets)+' targets'+(e.l?' · '+e.l+(rf?(e.l===1?' out':' outs')+' over the parapet':(e.l===1?' ball':' balls')+' over the fence'):''));
if(e.b)lines.push(G.ballLine(e.b));
var hist=G.history(date||dateOfDay(dn),7),row=[],any=0;
hist.forEach(function(x){row.push(x.e&&x.e.d?String(x.e.s):'-');if(x.e&&x.e.d&&x.day!==dn)any++;});
if(any)lines.push('Last 7 days: '+row.join(' '));
lines.push(rf?'Same roof and same 12 balls for everyone today.':'Same garden and same 12 balls for everyone today.');
var text=lines.join('\n');
try{if(TC.Share&&typeof TC.Share.withLink==='function')text=TC.Share.withLink(text,'garden');}catch(e2){}
return text;
};

G.intro=function(dn,where){
dn=Math.floor(dn);
var rf=(where||G.place(dn))==='roof',lay=rf?G.roofLayout(dn):G.layout(dn),S=store(),e=S.days[String(dn)]||null,first= !e;
return{mode:'garden',eyebrow:(rf?'THE ROOFTOP':'THE BACK GARDEN')+' · No. '+G.number(dn)+' · '+G.label(dn),title:first?(rf?'THE ROOFTOP':'THE BACK GARDEN'):'PRACTICE',big:TUNE.balls+' BALLS',
lines:['Land it in or on a target on the full: its points, once each. Within 2 m: half.',
rf?'Over the parapet on the full is out, and you fetch it. Out '+TUNE.lives+' times and the round is over.'
:'Over a fence on the full, next door keep it. '+TUNE.lives+' tennis balls, then the round is over.',
first?(rf?'Today it is the roof, for everyone. Your first try counts.':'One garden for everyone today. Your first try counts.'):e.d?'Today\'s try is in: '+e.s+' points. This one is free practice.':'Today\'s try was left early. This one is free practice.'],
more:{label:'TODAY\'S TARGETS',lines:lay.targets.slice().sort(function(a,b){return a.pts-b.pts;}).map(function(t){return t.name+': '+t.pts;})},
cta:first?'TAKE TODAY\'S TRY':'PRACTISE'};
};

G.sample=function(){
var rf=G.place(G.OPENED)==='roof',lay=rf?G.roofLayout(G.ROOF_FROM):G.layout(G.OPENED),R=G.begin(lay);
R.score=lay.targets[0].pts+lay.targets[2].pts;R.hits=2;R.got[lay.targets[0].id]=1;R.got[lay.targets[2].id]=1;R.balls=12;R.lost=1;R.log='\u2022\u2022+\u2022x\u2022\u2022+\u2022\u2022\u2022\u2022'.split('');
var card=G.finish(R);
return{card:card,counted:true,label:G.label(lay.day),number:G.number(lay.day),place:rf?'roof':'garden',
rec:{tags:[{t:rf?'FIRST DAY ON THE ROOF':'FIRST DAY IN THE GARDEN',k:'lime'}],hook:rf?'The back garden tomorrow.':'A new garden tomorrow.',mission:'',share:{text:'Matchday Cricket: The Back Garden No. 1',title:'Matchday Cricket'}},
history:G.history(dateOfDay(lay.day),7),best:null,entry:null};
};


if(typeof root.document==='undefined'|| !root.document)return;

var GLUE=null;
G.qaAim=false;
G.qaOver=false;

try{var qp= /[?&]gardenPlace=(roof|garden)\b/.exec(root.location&&root.location.search||'');if(qp&& !root.TC_RELEASE)G.qaPlace=qp[1];}catch(eQ){}
function MDs(){return TC.Modes||null;}

function groundOf(where){return where==='roof'?(TC.TerraceGround||null):GG();}
function rep(e,w){try{if(GLUE)GLUE.report(e,'garden.'+w);else if(root.console)root.console.warn('[TC.Garden] '+w,e);}catch(x){}}
function teamOf(id){try{return TC.Data&&TC.Data.getTeam?TC.Data.getTeam(id):null;}catch(e){return null;}}
var KITS={me:{shirt:'#3D8BD9',trousers:'#2A2C30',accent:'#F4F2EC',helmet:'#2A2C30',cap:'#F4F2EC'},
them:{shirt:'#F6C445',trousers:'#3A4A5A',accent:'#2A2C30',helmet:'#3A4A5A',cap:'#2A2C30'}};


function gardenTeam(baseId,name,kit,mine){
var t=teamOf(baseId)||teamOf('WST'),o={};
if(!t)return null;
for(var k in t)if(has(t,k))o[k]=t[k];
o.id=mine?'GDN':'GDX';o.name=name;o.short=name;o.kit=clone(kit);
o.players=(t.players||[]).map(function(p){var q={};for(var j in p)if(has(p,j))q[j]=p[j];if(mine)q.bat='R';return q;});


var F=TC.HomeFolk,r=GLUE&&GLUE.run?GLUE.run():null,ho=r&&r.opts&&r.opts.home,pro=ho&&ho.pro&&ho.pro.look?ho.pro:null;
var ref=pro?{look:pro.look}:F?{nation:(ho&&ho.nation)||F.region()}:null;
if(F&&ref&&(ref.look||ref.nation))o.players=F.paint(o.players,ref,'garden:'+(mine?'me':'them'));
if(mine&&pro&&o.players.length){
var q0={},k0;
for(k0 in o.players[0])if(has(o.players[0],k0))q0[k0]=o.players[0][k0];
q0.name=pro.name||q0.name;q0.short=pro.short||String(q0.name).split(' ').pop().toUpperCase();q0.look=clone(pro.look);q0.bat='R';
if(pro.seed)q0.seed=pro.seed>>>0;
if(pro.g==='f')q0.g='f';else delete q0.g;
o.players[0]=q0;
}
return o;
}

function ballLook(stad,scene,props){
var Gy=TC.Gully,HK=TC.HomeKit,kind=props&&props.ball||'tennis';
if(!Gy|| !Gy._flow)return;


try{if(TC.StumpLook&&TC.StumpLook.SPECS&& !TC.StumpLook.SPECS.gully)TC.StumpLook.SPECS.gully={body:'#D3262E',bands:['#D3262E','#B81E2A'],bail:'#D3262E',bailBand:'#B81E2A',lit:true};}catch(e0){}
try{if(stad&&HK&&props&&props.stumps)HK.stumps(stad,props.stumps);else if(stad&&TC.StumpLook&&TC.StumpLook.apply)TC.StumpLook.apply(stad,'gully');}catch(e1){rep(e1,'stumps');}
var THREE=root.THREE;
if(!THREE|| !scene)return;
if(!BALL.tex[kind]){var cv=HK?HK.ballTex(kind):Gy.ballTex('tennis');BALL.tex[kind]=cv?new THREE.CanvasTexture(cv):null;if(BALL.tex[kind])BALL.tex[kind].encoding=THREE.sRGBEncoding;}
var tex=BALL.tex[kind],bm=HK?HK.ballMat(kind):{em:0x1a1e04,sp:0x202020,sh:8};
if(!tex)return;
scene.traverse(function(o){
if(o.name!=='FX.BallMesh'|| !o.material||o.material.map===tex)return;
var mt=o.material;
BALL.list.push({m:mt,map:mt.map,em:mt.emissive.getHex(),sp:mt.specular.getHex(),sh:mt.shininess});
mt.map=tex;mt.emissive.setHex(bm.em);mt.specular.setHex(bm.sp);mt.shininess=bm.sh;mt.needsUpdate=true;
});
}
var BALL={tex:{},list:[],stad:null};
function ballOff(){
BALL.list.forEach(function(b){try{b.m.map=b.map;b.m.emissive.setHex(b.em);b.m.specular.setHex(b.sp);b.m.shininess=b.sh;b.m.needsUpdate=true;}catch(e){}});
BALL.list=[];
try{if(BALL.stad&&TC.StumpLook&&TC.StumpLook.apply)TC.StumpLook.apply(BALL.stad);}catch(e2){}
BALL.stad=null;
}
function world(){try{return TC.Game&&TC.Game.world?TC.Game.world():null;}catch(e){return null;}}


function qaLaunch(ct,R){
if(root.TC_RELEASE|| !(G.qaAim||G.qaOver)|| !ct|| !ct.connected|| !ct.launch|| !TC.Physics|| !TC.Physics.simulateHit)return ct;
var p=ct.launch.pos,tx,tz,ty=0,over= !G.qaAim;

if(G.qaAim){if(typeof G.qaAim==='number')G.qaAim--;}else if(typeof G.qaOver==='number')G.qaOver--;
if(over){tx=Lof(R.layout).halfW+16;tz= -6;ty=0.1;}
else{
var ts=R.layout.targets.filter(function(t){return!R.got[t.id];}),t=ts[0];
if(!t)return ct;
ts.forEach(function(q){if(q.r?q.r>(t.r||0):false)t=q;});
tx=t.x;tz=t.z;ty=t.h;
}
var dx=tx-p.x,dz=tz-p.z,d=Math.sqrt(dx*dx+dz*dz),lo=5,hi=60,v=null;
for(var i=0;i<26;i++){
var sp=(lo+hi)/2,el=over?0.8:0.62,vh=sp*Math.cos(el);
var cand={pos:p,vel:{x:vh*dx/d,y:sp*Math.sin(el),z:vh*dz/d}};
var h=TC.Physics.simulateHit(cand,{noLane:true}),q=h&&h.samples?downAt(h.samples,ty):null;
var got=q?Math.sqrt((q.x-p.x)*(q.x-p.x)+(q.z-p.z)*(q.z-p.z)):1e9;
if(got>d)hi=sp;else lo=sp;
v=cand.vel;
}
var c2={},l2={};
for(var k in ct)if(has(ct,k))c2[k]=ct[k];
for(var k2 in ct.launch)if(has(ct.launch,k2))l2[k2]=ct.launch[k2];
l2.vel=v;c2.launch=l2;
return c2;
}


var FLOW={
start:function(run){

var dn=G.day(),home=homeOf(run),where=home?'garden':G.place(dn),lay=where==='roof'?G.roofLayout(dn):G.layout(dn);
run.data={dn:dn,layout:lay,g:G.begin(lay),counted:false,seed:lay.seed,home:home,place:where};
GLUE.intro(homeIntro(G.intro(dn,where),run.data.home),function(){FLOW.play(run);});
},
play:function(run){
var d=run.data,s=run.setup,gg=groundOf(d.place),C=TC.Config||{};
if(gg)gg.on(gg.ID);

d.counted=d.home?false:G.take(d.dn);
if(!d.counted&& !d.home)G.practised();
d.g=G.begin(d.layout);
var D=C.DIFFICULTY&&C.DIFFICULTY[TUNE.diff]||{};
var me=gardenTeam(d.layout.team,'NUMBER 9',KITS.me,true),them=gardenTeam(d.layout.opponent,'THE FAMILY',KITS.them,false);


var HK=TC.HomeKit,ho=run.opts&&run.opts.home;
d.season=TC.SeasonDress?TC.SeasonDress.now():null;
d.kit=HK?HK.round('garden',d.seed,{nation:ho&&ho.nation,season:d.season,pool:(d.layout.targets||[]).some(function(t){return t&&(t.kind==='pool'||t.id==='pool');})}):null;
if(d.kit){
if(me)me.players=HK.dress(me.players,d.kit,function(){return{role:'me'};});
if(them)them.players=HK.dress(them.players,d.kit,function(p,i){return{role:'field',age:typeof p.age==='number'&&p.age>58?'old':i%4===1?'kid':'adult'};});
}

var match={overs:2,wickets:10,setTotal:true,onFireEnabled:false,drs:false};
if(me)match.battingTeam=me;
if(them)match.bowlingTeam=them;
GLUE.launch({mode:'chase',team:d.layout.team,opponent:d.layout.opponent,venue:gg?gg.ID:s.venue,difficulty:TUNE.diff,seed:d.seed,
match:match,marker: !!D.pitchMarker,sim:false,restartLabel:d.counted?false:'START AGAIN',time:'day',sixesOnly:true,bare:true,
lane:gg?gg.lane(d.layout.targets):null,field:function(){return d.layout.field.map(function(f){return{id:f.id,label:f.label,x:f.x,z:f.z};});},
ceremony:false,
rule:function(kind,x,info){var r=GLUE.run();return r&&r.id==='garden'?FLOW.rule(r,kind,x,info):null;}});
},

rule:function(run,kind,x,info){
var d=run.data,g=d.g;
if(kind==='contact'){

if(!x|| !x.connected|| !x.launch|| !x.launch.vel||x.gardenCarry)return null;
var c2={},l2={};
for(var k in x)if(has(x,k))c2[k]=x[k];
for(var k2 in x.launch)if(has(x.launch,k2))l2[k2]=x.launch[k2];
var v=x.launch.vel;
l2.vel={x:v.x*TUNE.carry,y:v.y*TUNE.carry,z:v.z*TUNE.carry};
c2.launch=l2;c2.gardenCarry=true;
c2=qaLaunch(c2,g);

try{d.pend=G.judge(TC.Physics.simulateHit(c2.launch),d.layout,g.got);d.pendShown=false;}catch(e){rep(e,'judge');d.pend=null;}
return c2;
}
if(kind==='boundary')return{quiet:true,runs:0};
if(kind==='play'){

if(!x||x.result!=='runs'||(!(x.runs>0)&& !(x.runTimes&&x.runTimes.length)))return null;
var q={};
for(var kp in x)if(has(x,kp))q[kp]=x[kp];
q.runs=0;q.runTimes=[];q.throw=null;
if(isFinite(x.ballEndT)&&isFinite(x.endT))q.endT=Math.min(x.endT,x.ballEndT+1.4);
return q;
}
if(kind==='ball'){
var br=x;
if(!br)return null;
var v2=info&&info.hit?G.judge(info.hit,d.layout,g.got):null;
if(info&&info.play&&info.play.result==='caught')v2=null;
var r=G.ball(g,v2,br);
d.last=r;
var o={};
for(var kk in br)if(has(br,kk))o[kk]=br[kk];
o.runs=0;o.boundary=null;delete o.sixM;
if(r.line)o.house={rule:'garden',line:r.line};
d.early=0;
if(r.pop&& !d.pendShown){d.popNow=r.pop;}
d.pend=null;
return o;
}
return null;
},
onStart:function(){
var r=GLUE.run(),W=world();
if(!r|| !r.data)return;
try{if(GLUE.tickStart)GLUE.tickStart();}catch(eT){}
try{root.document.documentElement.classList.add('tc-garden');}catch(eC){}
var stad=(W&&W.stadium)||(TC.Stadium&&TC.Stadium.live?TC.Stadium.live():null);
BALL.stad=stad;
try{if(stad&&stad.setBall)stad.setBall('red');}catch(e1){}
ballLook(stad,W&&W.scene,r.data.kit&&r.data.kit.props);
var gd=groundOf(r.data.place);
try{if(gd&&gd.targets&&W&&W.scene&& !gd.targetsNow())gd.targets(W.scene,r.data.layout.targets);}catch(e2){rep(e2,'targets');}
Object.keys(r.data.g.got).forEach(function(id){try{gd.mark(id);}catch(e3){}});
try{if(TC.SeasonDress&&W&&W.scene)TC.SeasonDress.dress(W.scene,{season:r.data.season||null,place:r.data.place==='roof'?'roof':'garden',targets:r.data.layout.targets});}catch(eS){rep(eS,'season');}
if(!r.data.said){
r.data.said=true;
var hm=r.data.home;
try{TC.UI.callout('smash',{text:hm?hm.title:r.data.counted?(r.data.place==='roof'?'THE ROOFTOP':'THE BACK GARDEN'):'PRACTICE',sub:hm?hm.sub:r.data.counted?'Today\'s try. This one counts.':'Free. Not counted.',tone:'lime',duration:1600});}catch(e4){}
}
},

tick:function(dt,state,paused){
var r=GLUE.run(),d=r&&r.data;
if(!d|| !d.pend||d.pendShown||paused||state!=='IN_PLAY')return;
var W=world(),b=W&&W.ball&&W.ball.position?W.ball.position:null,v=d.pend,lw=Lof(d.layout),rf=d.place==='roof';
if(!b)return;
var fire=false;
if(v.over)fire=Math.abs(b.x)>lw.halfW+0.3||b.z<lw.far-0.3||b.z>lw.house+0.3;
else if(v.land&&(v.hit||v.near)){var dx=b.x-v.land.x,dz=b.z-v.land.z;fire=dx*dx+dz*dz<2.2&&b.y<(v.hit?v.hit.h:0.3)+0.5;}
if(!fire)return;
d.pendShown=true;
var pop=v.over?(rf?{text:'OVER THE PARAPET',sub:'OUT. YOU FETCH IT',tone:'amber',ms:1600}
:{text:v.over==='back'?'OVER THE BACK FENCE':v.over==='house'?'OVER THE HOUSE':'OVER THE FENCE',sub:v.over==='back'?'THE GARDEN BEHIND KEEPS IT':v.over==='house'?'IT IS IN THE STREET':'NEXT DOOR KEEP IT',tone:'amber',ms:1600})
:v.hit?(v.again?{text:'0',sub:v.hit.name+': SCORED ALREADY',tone:'cream',ms:1500}:{text:'+'+v.hit.pts,sub:v.hit.name,tone:'lime',ms:1900})
:(function(){var hp= !v.near.side&&v.near.m<=TUNE.close&& !d.g.got[v.near.t.id]?G.closePts(v.near.t):0;
return{text:hp?'+'+hp:'CLOSE',sub:v.near.side?'OFF THE SIDE OF THE '+v.near.t.name:v.near.m+' M FROM THE '+v.near.t.name,tone:hp?'lime':'cream',ms:1500};})();


d.early=v.hit&& !v.again?v.hit.pts: /^\+/.test(pop.text)?parseInt(pop.text.slice(1),10)||0:0;
try{if(d.early&&GLUE.hud)GLUE.hud();}catch(eH){}
try{GLUE.ui('pop',pop);}catch(e){rep(e,'pop');}
if(v.hit&& !v.again){try{var gd=groundOf(d.place);if(gd)gd.mark(v.hit.id);}catch(e2){}}
},
onBall:function(e){
var r=GLUE.run(),d=r&&r.data;
if(!d)return;
var res=d.last||{};
d.last=null;

if(d.popNow&&res.pop){var p=d.popNow;GLUE.later(160,function(){if(GLUE.run()===r)GLUE.ui('pop',p);});}
else if(res.pop&& /FENCE|HOUSE|PARAPET/.test(res.pop.text)){var p2={text:res.pop.text,sub:res.pop.sub,tone:'amber',ms:1800};GLUE.later(160,function(){if(GLUE.run()===r)GLUE.ui('pop',p2);});}
d.popNow=null;
if(d.g.lastHit){try{var gd=groundOf(d.place);if(gd)gd.mark(d.g.lastHit.id);}catch(e2){}}
if(res.over||d.g.over){
try{if(e.match&&e.match.status==='in_progress')TC.Match.finish(e.match);}catch(er3){rep(er3,'finish');}
}
},
hud:function(){
var r=GLUE.run(),g=r&&r.data?r.data.g:null;
if(!g)return null;
var left=TUNE.lives-g.lost,rf=r.data.place==='roof';
return{title:r.data.counted||r.data.home?(rf?'ROOFTOP':'BACK GARDEN'):'PRACTICE',titleOpt:true,
items:[{k:'SCORE',v:String(g.score+(r.data.early|0)),big:true},{k:'BALL',v:Math.min(TUNE.balls,g.balls+1)+'/'+TUNE.balls},
rf?{k:'OUTS',v:g.lost+'/'+TUNE.lives,warn:left<=1}:{k:'TENNIS BALLS',v:String(left),warn:left<=1}]};
},
onResult:function(){
var run=GLUE.run(),d=run.data,card=G.finish(d.g),rec=null;
if(d.counted)rec=G.record(d.dn,card);
var T=G.today(),mission=d.counted?GLUE.daily({kind:'quick',garden:true,runs:card.score},true):'';
var tags=[];
if(card.full)tags.push({t:'ALL '+card.of+' TARGETS',k:'lime'});
if(rec&&rec.newTop)tags.push({t:'YOUR BEST DAY',k:'lime'});
var rf=d.place==='roof';
if(d.counted&&G.view().played===1)tags.push({t:rf?'FIRST DAY ON THE ROOF':'FIRST DAY IN THE GARDEN',k:'lime'});
if(card.ended)tags.push({t:rf?'OUT THREE TIMES':'NO TENNIS BALLS LEFT',k:''});

var hook=G.tomorrowLine(d.dn,rf);
var share=d.counted?G.shareText(d.dn):'';
GLUE.ui('show','garden_result',{card:card,counted: !!d.counted,label:G.label(d.dn),number:G.number(d.dn),entry:G.entry(d.dn),best:T.best,place:d.place,
history:G.history(dateOfDay(d.dn),7),
home:d.home?{title:d.home.title,line:d.home.line||''}:null,
rec:{tags:tags,hook:d.home?(d.home.line||'Back to the career next.'):hook,mission:mission||'',share:share?{text:share,title:'Matchday Cricket'}:null}});
return true;
},
leave:function(){
try{root.document.documentElement.classList.remove('tc-garden');}catch(eC){}
ballOff();
[TC.GardenGround,TC.TerraceGround].forEach(function(gd){try{if(gd&&gd.targetsOff){gd.targetsOff();gd.off();}}catch(e){}});
try{if(TC.SeasonDress)TC.SeasonDress.undress();}catch(eS){}
},
restart:function(){var r=GLUE.run();GLUE.start('garden',r.setup,{skipIntro:true,from:r.opts&&r.opts.from,home:r.opts&&r.opts.home});}
};



function homeOf(run){
var o=run&&run.opts&&run.opts.home;
return o&&typeof o==='object'?{title:String(o.title||'THE BACK GARDEN'),sub:String(o.sub||'At home. Not counted.'),eyebrow:String(o.eyebrow||'HOME'),line:String(o.line||'')}:null;
}
function homeIntro(it,hm){
if(!hm|| !it)return it;
var lines=it.lines.slice(0,2);
lines.push('At home: not the day\'s counted try.');
return{mode:it.mode,eyebrow:hm.eyebrow,title:hm.title,big:it.big,lines:lines,more:it.more,cta:'TO THE GARDEN'};
}
G._flow=FLOW;


G.hubRow=function(kit){
var m=MDs(),T=G.today();
if(!kit|| !m)return null;
var rf=G.place(T.day)==='roof';
var line=T.done?'TODAY: '+T.score+' · '+G.tomorrowLine(T.day,rf,true)
:rf?'Today: the roof. Twelve balls at its targets. One try counts.':'Twelve balls at today\'s targets. One try counts.';
return kit.tap(kit.h('button','md-row md-row--garden',{type:'button','data-fid':'md-garden','aria-label':'The Back Garden. '+line},[
kit.h('span','md-row-ic',null,kit.svg('fence')),
kit.h('span','md-row-txt',null,[kit.h('span','md-row-t',{text:'THE BACK GARDEN'}),kit.h('span','md-row-l',{text:line})]),
kit.svg('next','md-row-chev')
]),function(){m.start('garden');});
};


function resultScreen(d,K){
var c=d.card,m=MDs(),h=K.h,body=[],rf=(d.place||c.place)==='roof',NAME=rf?'THE ROOFTOP':'THE BACK GARDEN';
body.push(h('div','md-res-banner md-res-banner--'+(c.score>0?'won':'tie'),null,[h('b',null,{text:c.score+(c.score===1?' POINT':' POINTS')}),
h('span',null,{text:(d.home?'At home. Not counted. ':d.counted?'Today\'s try. ':'Practice. Not counted. ')+c.hits+' of '+c.of+' targets.'})]));
body=body.concat(K.recEls(d.rec));
body.push(h('div','md-garden-tg',{role:'group','aria-label':'Today\'s targets'},[h('h4','md-board-h',{text:'TODAY\'S TARGETS'}),
K.statGrid(c.got.map(function(t){return{k:t.name,v:t.hit?'+'+t.pts:'\u2013',hot:t.hit};}))]));
body.push(K.statGrid([{k:'BALLS',v:String(c.balls)},{k:rf?'OVER THE PARAPET':'OVER THE FENCE',v:String(c.lost)},{k:'BEST DAY',v:d.best?String(d.best.s):'\u2013'}]));
var hist=d.history||[];
if(hist.some(function(x){return x.e&&x.e.d&& !x.today;}))body.push(h('div','md-garden-wk',null,[h('h4','md-board-h',{text:'THE LAST 7 DAYS'}),
K.statGrid(hist.map(function(x){return{k:x.wd,v:x.e&&x.e.d?String(x.e.s):'\u2013',hot:x.today};}))]));
body.push(K.shareCardEl(NAME+' No. '+d.number,c.score+' PTS · '+c.hits+'/'+c.of,d.label));
var foot=[];
if(d.rec&&d.rec.share)foot.push(K.recShareBtn(d.rec));
foot.push(K.hlBtn());

var again=d.home?{label:'TO THE CAREER',fn:function(){m.menu();}}:{label:'PRACTISE',fn:function(){m.again();}};
return K.panel(d.home?d.home.title:NAME,function(){m.menu();},body,K.resultFoot(again,foot),
{eyebrow:'RESULT · '+(d.home?'AT HOME':d.label),footRow:true,cls:'md-panel--result md-panel--garden'});
}
G._resultScreen=resultScreen;
var SCREEN_ON=false;
function install(){
var m=MDs(),U2=TC.ModesUI;
if(!SCREEN_ON&&U2&&typeof U2.addScreen==='function')SCREEN_ON=U2.addScreen('garden_result',resultScreen,G.sample)||SCREEN_ON;
if(!m||typeof m.addMode!=='function'||GLUE)return!!GLUE&&SCREEN_ON;
GLUE=m.addMode({id:'garden',group:'party',name:'THE BACK GARDEN',short:'BACK GARDEN',tag:'Twelve balls at today\'s targets. One try counts.',icon:'fence',
line:function(){return G.place(G.day())==='roof'?'TODAY\'S ROOF':'TODAY\'S GARDEN';}},
function(q){return{difficultyId:TUNE.diff,team:q.team,opponent:q.opponent,venue:q.venue};},FLOW);
return!!GLUE&&SCREEN_ON;
}
G.install=install;
if(!install()&&root.addEventListener)root.addEventListener('DOMContentLoaded',install);
})(typeof window!=='undefined'?window:globalThis);
