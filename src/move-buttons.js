








































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var MB=TC.MoveButtons={};
var KEY=MB.KEY='tonk.buttons.v1',V=1;
var EDGE=MB.EDGE=20,TOUCH=MB.TOUCH=48,GAP=4;
var TOP=MB.TOP={up:0.43,side:0.45};
var K=MB.K={min:0.7,max:1.5,step:0.1},O=MB.O={min:0.3,max:1,step:0.1};
var FAR=2000,LOST=0.3;




var FOCUS={id:'focus',sel:'.tc-mid > .tc-focus',home:['r','r'],pin:true},INFO={id:'info',sel:'.tc-mid > .tc-fieldbtn',home:['r','r'],pin:true};
var CTLS=MB.CTLS={
tap:[
{id:'leg',sel:'.tc-controls > .ctl--leg',vis:'.ctl-plate',home:['l','l'],pair:'off'},
{id:'off',sel:'.tc-controls > .ctl--off',vis:'.ctl-plate',home:['r','r'],pair:'leg'},
{id:'block',sel:'.tc-controls > .ctl--block',vis:'.ctl-plate',home:['c','r']},
{id:'loft',sel:'.tc-controls > .ctl-loft:not(.ctl-loft--2)',home:['c','l']},FOCUS,INFO],
swipe:[
{id:'cheeky',sel:'.tc-bsw > .bsw-pill--cheeky',home:['r','r'],free:true},
{id:'loft',sel:'.tc-bsw > .bsw-pill--loft',home:['r','r'],free:true},FOCUS,INFO],
aim:[
{id:'stick',sel:'.tc-adv > .adv-stick',vis:'.adv-base',home:['l','l']},
{id:'play',sel:'.tc-adv > .adv-play',vis:'.adv-plate',home:['r','r']},
{id:'defend',sel:'.tc-adv > .adv-mode--defend',home:['c','r']},
{id:'cheeky',sel:'.tc-adv > .adv-mode--cheeky',home:['c','r']},
{id:'loft',sel:'.tc-adv > .adv-mode--loft',home:['r','r']},FOCUS,INFO],


bowl:[
{id:'go',sel:'.tb-ctl > .tb-go',home:['c','r']},
{id:'side',sel:'.tb-tools-r > .tb-tool--side',home:['c','r']},
{id:'map',sel:'.tb-tools-r > .tb-tool--map',home:['c','r']},
{id:'set',sel:'.tb-ctl > .tb-seg',vis:'.setfb',home:['c','r']}],
field:[{id:'field',home:['r','r']}]



};
CTLS.bowlswipe=CTLS.bowl;
var WAYS=MB.WAYS=['tap','swipe','aim','bowl','bowlswipe','field'];
var NOHIDE=MB.NOHIDE={go:true};

function num(v){return typeof v==='number'&&isFinite(v);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function ctl(way,id){var L=CTLS[way]||[],i;for(i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null;}
MB.orient=function(w,h){return w>h?'side':'up';};



function cleanEntry(e,id){
if(!e||typeof e!=='object')return null;
var o={};
if(num(e.x)&&Math.round(e.x))o.x=clamp(Math.round(e.x),-FAR,FAR);
if(num(e.y)&&Math.round(e.y))o.y=clamp(Math.round(e.y),-FAR,FAR);
if(num(e.k)){var k=Math.round(clamp(e.k,K.min,K.max)*100)/100;if(k!==1)o.k=k;}
if(num(e.o)){var op=Math.round(clamp(e.o,O.min,O.max)*100)/100;if(op!==1)o.o=op;}
if(e.h===true&& !NOHIDE[id])o.h=true;
for(var q in o)if(has(o,q))return o;
return null;
}
MB.clean=function(raw){
var out={v:V,l:{}},w,ori,i;
if(!raw||typeof raw!=='object'||raw.v!==V|| !raw.l||typeof raw.l!=='object')return out;
for(w=0;w<WAYS.length;w++)for(ori=0;ori<2;ori++){
var key=WAYS[w]+(ori?'.side':'.up'),src=has(raw.l,key)?raw.l[key]:null,L=CTLS[WAYS[w]],dst={},n=0;
if(!src||typeof src!=='object')continue;
for(i=0;i<L.length;i++){
var e=has(src,L[i].id)?cleanEntry(src[L[i].id],L[i].id):null;
if(e){dst[L[i].id]=e;n++;}
}
if(n)out.l[key]=dst;
}
return out;
};
var R=null,rev=0;
function store(){return TC.Util&&TC.Util.store?TC.Util.store:null;}
function rec(){
if(R)return R;
var raw=null;
try{raw=store()?store().get(KEY,null):null;}catch(e){raw=null;}
R=MB.clean(raw);
return R;
}
function save(){
rev++;
var st=store();
try{if(st)st.set(KEY,R);}catch(e){}
}
function copy(o){return JSON.parse(JSON.stringify(o));}
MB.rec=function(){return copy(rec());};

MB.load=function(raw){R=MB.clean(raw);save();MB.sync(true);return MB.rec();};
MB.any=function(){var l=rec().l,k;for(k in l)if(has(l,k))return true;return false;};
MB.entries=function(way,orient){var l=rec().l[way+'.'+orient];return l?copy(l):{};};
MB.set=function(way,orient,id,e){
if(!ctl(way,id))return false;
var key=way+'.'+orient,l=rec().l,c=cleanEntry(e,id),n=0,q;
if(c){if(!l[key])l[key]={};l[key][id]=c;}
else if(l[key]){delete l[key][id];for(q in l[key])if(has(l[key],q))n++;if(!n)delete l[key];}
save();
return true;
};

MB.reset=function(way,orient){
if(!way)R={v:V,l:{}};else delete rec().l[way+'.'+orient];
save();
MB.sync(true);
};


function grown(b){
var gx=Math.max(0,(TOUCH-(b.r-b.l))/2),gy=Math.max(0,(TOUCH-(b.b-b.t))/2);
return{l:b.l-gx,t:b.t-gy,r:b.r+gx,b:b.b+gy};
}
function meet(a,b,g){return a.l<b.r+g&&a.r>b.l-g&&a.t<b.b+g&&a.b>b.t-g;}

function hitsPoly(bx,p){
var c=[[bx.l,bx.t],[bx.r,bx.t],[bx.r,bx.b],[bx.l,bx.b]],ax=[[1,0],[0,1]],i,j;
if(!p||p.length<3)return false;
for(i=0;i<p.length;i++){var q=p[(i+1)%p.length];ax.push([p[i][1]-q[1],q[0]-p[i][0]]);}
for(i=0;i<ax.length;i++){
var a0=Infinity,a1= -Infinity,b0=Infinity,b1= -Infinity,v;
if(!ax[i][0]&& !ax[i][1])continue;
for(j=0;j<4;j++){v=c[j][0]*ax[i][0]+c[j][1]*ax[i][1];a0=Math.min(a0,v);a1=Math.max(a1,v);}
for(j=0;j<p.length;j++){v=p[j][0]*ax[i][0]+p[j][1]*ax[i][1];b0=Math.min(b0,v);b1=Math.max(b1,v);}
if(a1<=b0||b1<=a0)return false;
}
return true;
}
MB._hitsPoly=hitsPoly;
MB._meet=meet;
MB._grown=grown;
function boxAt(cx,cy,w,h){return{l:cx-w/2,t:cy-h/2,r:cx+w/2,b:cy+h/2};}
function sideOf(box,W){return(box.l+box.r)/2<W/2?'l':'r';}

function signOf(it,W,lh){return it.home==='c'?(lh? -1:1):sideOf(it.box,W)==='l'?1: -1;}

function edgeOf(it,o){return Math.max(0,Math.min(EDGE,it.box.l-o.safe.l,o.W-o.safe.r-it.box.r));}
function bounds(it,o,w,h){
var e=edgeOf(it,o),low=Math.max(0,Math.min(8,o.H-o.safe.b-it.box.b)),gx=Math.max(0,(TOUCH-w)/2),gy=Math.max(0,(TOUCH-h)/2);
var t=Math.min(it.box.t,o.top!==undefined?o.top:(TOP[MB.orient(o.W,o.H)])*o.H);
var bt=Math.max(gy,low);
return{l:o.safe.l+Math.max(e,gx),r:o.W-o.safe.r-Math.max(e,gx),t:Math.max(o.safe.t,t),b:o.H-o.safe.b-bt};
}
function clampBox(b,B){
var w=b.r-b.l,h=b.b-b.t,l=clamp(b.l,B.l,Math.max(B.l,B.r-w)),t=clamp(b.t,B.t,Math.max(B.t,B.b-h));
return{l:l,t:t,r:l+w,b:t+h};
}



var NARROW=0.58;
MB.slot=function(o,moved,all){
var L=o.line,i,d,f,full={dy:0,l:0,r:o.W};
if(!L)return full;
function clear(list,t){for(i=0;i<list.length;i++)if(list[i].t<t+L.h&&list[i].b>t)return false;return true;}
function beside(t){
var xs=[],at=o.safe.l,best=null;
for(i=0;i<all.length;i++)if(all[i].t<t+L.h&&all[i].b>t-8)xs.push([all[i].l-6,all[i].r+6]);
xs.sort(function(a,b){return a[0]-b[0];});
xs.push([o.W-o.safe.r,o.W]);
for(i=0;i<xs.length;i++){if(xs[i][0]-at>=NARROW*o.W&&(!best||xs[i][0]-at>best.r-best.l))best={dy:t-L.top,l:at,r:xs[i][0]};at=Math.max(at,xs[i][1]);}
return best;
}
if(clear(moved,L.top))return full;
if((f=beside(L.top)))return f;
for(d=2;L.top+d+L.h<=o.H-o.safe.b-6;d+=2){
if(clear(all,L.top+d-2))return{dy:d,l:0,r:o.W};
if((f=beside(L.top+d)))return f;
}
return null;
};


function leaveOf(it,o){
if(it.kp===o.keep)return it.kn;
var n,i,b,hit=false;
for(n=0;n<=24;n+=4){
b=sideOf(it.box,o.W)==='l'?{l:it.box.l,t:it.box.t,r:it.box.r-n,b:it.box.b}:{l:it.box.l+n,t:it.box.t,r:it.box.r,b:it.box.b};
for(hit=false,i=0;i<o.keep.length&& !hit;i++)hit=hitsPoly(b,o.keep[i]);
if(!hit)break;
}
it.kp=o.keep;it.kn=hit?0:n;
return it.kn;
}

function why(it,box,o,others,slack){
var B=bounds(it,o,box.r-box.l,box.b-box.t),z=slack||0,g=grown(box),i;
if(box.l<B.l-0.5-z||box.r>B.r+0.5+z||box.t<B.t-0.5-z||box.b>B.b+0.5+z)return'edge';
if(z){box={l:box.l+z,t:box.t+z,r:box.r-z,b:box.b-z};g={l:g.l+z,t:g.t+z,r:g.r-z,b:g.b-z};}
var n=leaveOf(it,o),vb=n?(sideOf(it.box,o.W)==='l'?{l:box.l,t:box.t,r:box.r-n,b:box.b}:{l:box.l+n,t:box.t,r:box.r,b:box.b}):box;
for(i=0;i<o.keep.length;i++)if(hitsPoly(vb,o.keep[i]))return'view';
for(i=0;i<o.blocks.length;i++)if(meet(g,o.blocks[i],0))return'view';
for(i=0;i<others.length;i++)if(meet(g,grown(others[i].box),0)||meet(box,others[i].box,GAP))return'button';
if(o.line){
var mv=[box],all=[box];
for(i=0;i<others.length;i++){all.push(others[i].box);if(others[i].moved)mv.push(others[i].box);}
if(MB.slot(o,mv,all)===null)return'line';
}
return null;
}
MB.why=function(it,box,o,others){return why(it,box,opts(o),others);};
function opts(o){
return{W:o.W,H:o.H,safe:o.safe||{l:0,t:0,r:0,b:0},keep:o.keep||[],blocks:o.blocks||[],line:o.line||null,top:o.top,lh: !!o.lh};
}

function nearest(it,box,o,others){
var w=box.r-box.l,h=box.b-box.t,B=bounds(it,o,w,h),b0=clampBox(box,B),cx=(b0.l+b0.r)/2,cy=(b0.t+b0.b)/2,r,a,n;
if(w>B.r-B.l||h>B.b-B.t)return null;
if(!why(it,b0,o,others))return b0;
var far=Math.sqrt(o.W*o.W+o.H*o.H);
for(r=4;r<far;r+=r<80?4:8){
n=Math.max(12,Math.min(48,Math.round(r/3)));
for(a=0;a<n;a++){
var q=a/n*Math.PI*2,x=cx+(o.lh? -1:1)*Math.cos(q)*r,y=cy+Math.sin(q)*r,b=boxAt(x,y,w,h);
if(b.l<B.l||b.r>B.r||b.t<B.t||b.b>B.b)continue;
if(!why(it,b,o,others))return b;
}
}
return null;
}
MB.nearest=function(it,box,o,others){return nearest(it,box,opts(o),others);};


MB.trade=function(a,b,o0,others){
var o=opts(o0),A=a.box,B=b.box,flat=Math.abs(A.l+A.r-B.l-B.r)>=Math.abs(A.t+A.b-B.t-B.b),ways,i;
var aw=A.r-A.l,ah=A.b-A.t,bw=B.r-B.l,bh=B.b-B.t,ax=(A.l+A.r)/2,ay=(A.t+A.b)/2,bx=(B.l+B.r)/2,by=(B.t+B.b)/2,t;
if(flat&&Math.abs(ay-by)<=4){t=ay;ay=by;by=t;}
if(flat)ways=A.l<B.l?[[B.r-aw/2,by,A.l+bw/2,ay]]:[[B.l+aw/2,by,A.r-bw/2,ay]];
else ways=A.t<B.t?[[bx,B.b-ah/2,ax,A.t+bh/2]]:[[bx,B.t+ah/2,ax,A.b-bh/2]];
ways.push([bx,by,ax,ay]);
for(i=0;i<ways.length;i++){
var w=ways[i],na={box:boxAt(w[0],w[1],aw,ah),moved:true},nb={box:boxAt(w[2],w[3],bw,bh),moved:true};
if(!why(a.it,na.box,o,others.concat([nb]))&& !why(b.it,nb.box,o,others.concat([na])))return[na.box,nb.box];
}
return null;
};

function placeId(it,W,lh){
if(!it.pair)return it.id;
var left=(sideOf(it.box,W)==='l')!== !!lh;
return left?'leg':'off';
}
MB.placeId=placeId;


MB.solve=function(o0){
var o=opts(o0),items=o0.items||[],en=o0.entries||{},out={},placed=[],todo=[],i,fell=false;
function plain(it){return{id:it.id,box:it.box,k:1,dx:0,dy:0,o:1,hidden:false,moved:false};}
for(i=0;i<items.length;i++){
var it=items[i],own=en[it.id]||null,e=en[placeId(it,o.W,o.lh)]||null,r=plain(it);
r.hidden= !!(own&&own.h)&& !NOHIDE[it.id]&& !o0.showAll;
r.o=e&&num(e.o)?e.o:1;
out[it.id]=r;
if(e&&(e.x||e.y||(num(e.k)&&e.k!==1)))todo.push({it:it,e:e,r:r});else placed.push(r);
}
for(i=0;i<todo.length&& !fell;i++){
var t=todo[i],b=t.it.box,k=num(t.e.k)?clamp(t.e.k,K.min,K.max):1,s=signOf(t.it,o.W,o.lh),w=b.r-b.l,h=b.b-b.t;
var b0=t.e.x||t.e.y?t.it.at||b:b,cx=(b0.l+b0.r)/2+s*(t.e.x||0),cy=(b0.t+b0.b)/2-(t.e.y||0),got=null;

var want=boxAt(cx,cy,w*k,h*k);
if(!why(t.it,want,o,placed,1))got=want;
while(!got){
got=nearest(t.it,boxAt(cx,cy,w*k,h*k),o,placed);
if(!got){if(k<=K.min)break;k=Math.max(K.min,k-0.1);}
}

if(got){var w0=clampBox(boxAt(cx,cy,w*k,h*k),bounds(t.it,o,w*k,h*k)),ex=(got.l+got.r-w0.l-w0.r)/2,ey=(got.t+got.b-w0.t-w0.b)/2;if(Math.sqrt(ex*ex+ey*ey)>LOST*Math.max(o.W,o.H))got=null;}
if(!got){fell=true;break;}
t.r.box=got;t.r.k=k;t.r.moved=true;
t.r.dx=(got.l+got.r)/2-(b.l+b.r)/2;t.r.dy=(got.t+got.b)/2-(b.t+b.b)/2;
placed.push(t.r);
}
if(fell)for(i=0;i<items.length;i++){var hid=out[items[i].id].hidden,op=out[items[i].id].o;out[items[i].id]=plain(items[i]);out[items[i].id].hidden=hid;out[items[i].id].o=op;}
var mv=[],all=[],q;
for(q in out)if(has(out,q)){all.push(out[q].box);if(out[q].moved)mv.push(out[q].box);}
return{items:out,line:mv.length?MB.slot(o,mv,all):null,fell:fell};
};

MB.entryFor=function(it,box,k,W,lh){
var s=signOf(it,W,lh),x=(box.l+box.r)/2,y=(box.t+box.b)/2,b=it.at||it.box,h=it.box;
if(Math.abs(x-(h.l+h.r)/2)<0.5&&Math.abs(y-(h.t+h.b)/2)<0.5)return{x:0,y:0,k:k};
return{x:s*(x-(b.l+b.r)/2),y:(b.t+b.b)/2-y,k:k};
};




var REACH=MB.REACH={up:{top:0.32,'in':0.4},side:{top:0.47,'in':0.42}};
var ROW=MB.ROW={low:20,high:124};
MB.fieldPlace=function(d,e,W,H){

var k=e&&e.k>0?clamp(e.k,K.min,K.max):1,size=d.size,s,x,y,corner='right';
k=Math.max(k,Math.min(1,TOUCH/Math.max(1,size)));
s=Math.min(size*k,d.max);
var d0=Math.min(size,d.max),cx=d.x+d0/2+(e&&e.x?e.x:0),cy=d.y+d0/2+(e&&e.y?e.y:0);
var side=MB.orient(W,H)==='side',lim=REACH[side?'side':'up'];
var top=side?Math.min(lim.top*H,H-164):lim.top*H,inn=side?Math.min(lim['in']*W,(W-Math.min(0.52*W,360))/2-6):lim['in']*W;
if(cx>W/2){corner='left';cx=W-cx;}
cx=clamp(cx,d.x+s/2,Math.max(d.x+s,inn)-s/2);
cy=clamp(cy,d.y+s/2,Math.max(d.y+s,top)-s/2);
x=cx-s/2;y=cy-s/2;


var high=false;
if(!side&&y>d.y+ROW.low){
high=ROW.high+s<=top&&y>(d.y+ROW.low+ROW.high)/2;
y=high?Math.max(ROW.high,y):d.y+ROW.low;
}
return{corner:corner,high:high,x:Math.round(x),y:Math.round(y),k:Math.round(k*100)/100,hidden: !!(e&&e.h)};
};


var doc=root.document||null;
var S={key:null,on:[],way:null,sol:null,view:{}};

MB.supported=function(){try{return!!(root.CSS&&root.CSS.supports&&root.CSS.supports('translate','1px 1px')&&root.CSS.supports('scale','1.1'));}catch(e){return false;}};
function setting(){try{return TC.Game&&TC.Game.getSettings?TC.Game.getSettings():{};}catch(e){return{};}}
function cls(el,c){return!!(el&&el.classList&&el.classList.contains(c));}
function lefty(){return cls(doc&&doc.documentElement,'tc-lh');}

MB.way=function(play){return cls(play,'tc-batswipe')?'swipe':cls(play,'tc-batadv')?'aim':'tap';};
function insets(play){
var c=root.getComputedStyle(play),f=function(p){return Math.max(0,parseFloat(c[p])||0);};


return{l:Math.max(0,f('paddingLeft')-8),t:Math.max(0,f('paddingTop')-6),r:Math.max(0,f('paddingRight')-8),b:Math.max(0,f('paddingBottom')-10)};
}

function layBox(el,base){
var x=0,y=0,n=el,w=el.offsetWidth,h=el.offsetHeight;
while(n&&n!==base){x+=n.offsetLeft+(n===el?0:n.clientLeft||0);y+=n.offsetTop+(n===el?0:n.clientTop||0);n=n.offsetParent;}
return{l:x,t:y,r:x+w,b:y+h};
}
function shiftOf(el){
var m= /matrix\(([^)]+)\)/.exec(root.getComputedStyle(el).transform||''),p=m?m[1].split(','):null;
return p?[parseFloat(p[4])||0,parseFloat(p[5])||0]:[0,0];
}

MB.measure=function(play,way){
function boxNow(el,vis){
var t=shiftOf(el),tv=vis===el?[0,0]:shiftOf(vis),v=layBox(vis,play),x=t[0]+tv[0],y=t[1]+tv[1];
return{l:v.l+x,t:v.t+y,r:v.r+x,b:v.b+y};
}
var base=play,r=[],L=CTLS[way]||[],ori=MB.orient(play.offsetWidth,play.offsetHeight)==='side'?1:0,i;


var shut=[],gun=play.querySelector('.tc-mid > .tc-ticker.has-gun');
if(gun)gun.classList.remove('has-gun');
for(i=0;i<L.length;i++)if(L[i].pin){var ph=play.querySelector(L[i].sel);if(ph&&ph.hidden){ph.hidden=false;shut.push(ph);}}
for(i=0;i<L.length;i++){
var d=L[i],el=d.sel?play.querySelector(d.sel):null,vis=el&&d.vis?el.querySelector(d.vis):el;
if(!el|| !vis|| !el.offsetWidth|| !vis.offsetWidth)continue;
if(d.pin)el.style.bottom='';
var eb=layBox(el,base);
r.push({id:d.id,home:d.home[ori],pair:d.pair||null,el:el,vis:vis,pin: !!d.pin,free: !!d.free,
box:boxNow(el,vis),c0:[(eb.l+eb.r)/2,(eb.t+eb.b)/2],bottom:d.pin?root.getComputedStyle(el).bottom:null});
}
for(i=0;i<shut.length;i++)shut[i].hidden=true;
if(gun)gun.classList.add('has-gun');


var pan=play.querySelector('.tb-panel.has-focus'),foc=pan&&pan.querySelector('.tb-focus'),two=cls(pan,'is-foc-stack');
if(foc&& !foc.hidden){
pan.classList.remove('has-focus','is-foc-stack');foc.hidden=true;
for(i=0;i<r.length;i++)r[i].at=boxNow(r[i].el,r[i].vis);
pan.classList.add('has-focus');if(two)pan.classList.add('is-foc-stack');foc.hidden=false;
}
return r;
};

function lineOf(play){
if(play.offsetWidth>play.offsetHeight)return null;
var mid=play.querySelector('.tc-mid');
if(!mid)return null;
var b=layBox(mid,play).b-6,h=cls(doc.documentElement,'tc-lt')?60:52;
return{top:b-h,h:h};
}

MB.input=function(play,way,items){
var W=play.offsetWidth,H=play.offsetHeight,bowl=way==='bowl'||way==='bowlswipe',safe=insets(bowl?doc.querySelector('#ui-root > .tc-play')||play:play);
items=items||MB.measure(play,way);
var keep=MB.view(bowl?'bowl':'bat',W,H,bowl?{top:0.15,bottom:0.3}:safeOf(play,items,W,H)),blocks=bowl?bowlBlocks(play):[],y=H;
if(bowl&&H>=W){

items.forEach(function(it){y=Math.min(y,it.box.t-4);});
blocks.forEach(function(b){y=Math.min(y,b.t);});
keep=keep.map(function(p){return above(p,y);}).filter(function(p){return p.length>2;});
}
return{W:W,H:H,safe:safe,items:items,entries:MB.entries(way,MB.orient(W,H)),lh:lefty(),line:bowl?null:lineOf(play),keep:keep,blocks:blocks};
};

function above(p,y){
var out=[],i,a,b;
for(i=0;i<p.length;i++){
a=p[i];b=p[(i+1)%p.length];
if(a[1]<=y)out.push(a);
if((a[1]<=y)!==(b[1]<=y))out.push([a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y]);
}
return out;
}
MB._above=above;

MB.safeOf=safeOf;
function safeOf(play,items,W,H){
var up=H>=W,L=lineOf(play),hud=play.querySelector('.tc-hud'),t=hud?layBox(hud,play).b:H*0.13;
if(up)t=Math.max(t,W>=700?137:110);
if(!up)return{top:Math.min(0.24,Math.max(0.12,t/H)),bottom:0};


var all=[];
function low1(xr,focus){
var m=L?(focus?L.top+L.h-28:L.top):H,i,b;
for(i=0;i<items.length;i++){
b=items[i].box;
if(b.t<H*0.45||b.l>(xr[1]+0.035)*W||b.r<(xr[0]-0.035)*W||items[i].free||items[i].id==='info'||(items[i].id==='focus'&& !focus))continue;
m=Math.min(m,b.t);
}
return clamp((H-m)/H,0,0.5);
}
function settle(focus){
var b=0.1,n,xr;
for(n=0;n<2;n++){
try{xr=director(W,H,{top:t/H,bottom:b},1).battingScreenX();}catch(e){xr=[0.24,0.72];}
b=low1(xr,focus);
if(all.indexOf(b)<0)all.push(b);
}
return b;
}
return{top:clamp(t/H,0.08,0.3),bottom:settle(true),all:(settle(false),all)};
}
function bowlBlocks(panel){
var r=[],list=panel.querySelectorAll(['.tb-plans','.tb-aim','.tb-wheel','.tb-focus'].join()),i;
for(i=0;i<list.length;i++)if(list[i].offsetWidth>4&&list[i].offsetHeight>4)r.push(layBox(list[i],panel));
return r;
}



var SLICES=[[-22,-1.05,1.35,2.5],[-9,-1.0,1.3,2.5],[-4,-0.95,1.05,2.2],[2,-0.9,0.9,1.9],[7,-0.75,0.75,1.6],[9.0,-0.62,0.62,1.45],
[9.45,-0.8,0.3,1.9,-0.5,0.2],[10.12,-0.2,0.2,0.75]];
function hull(pts){
var p=pts.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];}),lo=[],up=[],i;
function cr(o,a,b){return(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);}
for(i=0;i<p.length;i++){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop();lo.push(p[i]);}
for(i=p.length-1;i>=0;i--){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p[i])<=0)up.pop();up.push(p[i]);}
lo.pop();up.pop();
return lo.concat(up);
}

MB.camOf=function(g,aspect){
var T=root.THREE,cam=new T.PerspectiveCamera(g.fov,aspect,0.1,400),cp=Math.cos(g.pitch);
cam.position.set(g.pos[0],g.pos[1],g.pos[2]);
cam.lookAt(new T.Vector3(g.pos[0]+Math.sin(g.yaw)*cp,g.pos[1]+Math.sin(g.pitch),g.pos[2]+Math.cos(g.yaw)*cp));
cam.updateProjectionMatrix();
cam.updateMatrixWorld(true);
return cam;
};

MB.pose=function(kind,w,h,safe,hand,arm){
if(kind!=='bowl')return director(w,h,safe,hand,arm).battingPose();

var F=TC.CameraDirector.framingFor('bowling',w/h),s=hand<0? -1:1,p=F.aimPos,t=F.aimTarget,dx=s*(t[0]-p[0]),dy=t[1]-p[1],dz=t[2]-p[2];
return{pos:[s*p[0],p[1],p[2]],yaw:Math.atan2(dx,dz),pitch:Math.atan2(dy,Math.sqrt(dx*dx+dz*dz)),fov:F.aimFov};
};
function director(w,h,safe,hand,arm){
var T=root.THREE,D=TC.CameraDirector.create(new T.PerspectiveCamera(40,w/h,0.1,400));
D.setAspect(w/h);
try{if(D.setStyle)D.setStyle(setting().camera==='tv'?'tv':'classic');}catch(e){}
D.setSides({hand:hand<0? -1:1,release:arm<0? -1:1});
D.setSafeArea(safe.top,safe.bottom);
return D;
}


MB.view=function(kind,w,h,safe){
var key=[kind,w,h,safe.top.toFixed(3),safe.bottom.toFixed(3),(safe.all||[]).join(),setting().camera].join('|'),out=[],hand,i,j,n,frames=[safe],seen={};
if(S.view.key===key)return S.view.polys;
for(i=0;safe.all&&i<safe.all.length;i++)if(safe.all[i]!==safe.bottom)frames.push({top:safe.top,bottom:safe.all[i]});

for(i=0,n=safe.all?frames.length:0;i<n;i++)frames.push({top:Math.max(0.08,frames[i].top-0.03),bottom:frames[i].bottom},{top:frames[i].top+0.04,bottom:frames[i].bottom});
try{
for(n=0;n<frames.length*2;n++)for(hand=1;hand>= -1;hand-=2){
var ps=MB.pose(kind,w,h,frames[n>>1],hand,n&1? -1:1),id=hand+' '+ps.pitch.toFixed(3)+' '+ps.fov.toFixed(1);
if(seen[id])continue;
seen[id]=true;
var cam=MB.camOf(ps,w/h),v=new root.THREE.Vector3(),sl=[];
for(i=0;i<SLICES.length;i++){
var s=SLICES[i],pts=[];
for(j=0;j<4;j++){
var top=j>1;
v.set(hand*(j&1?(top&&s.length>5?s[5]:s[2]):(top&&s.length>4?s[4]:s[1])),top?s[3]:0,s[0]).project(cam);
if(v.z> -1&&v.z<1)pts.push([(v.x+1)/2*w,(1-v.y)/2*h]);
}
if(pts.length===4)sl.push(pts);
}
for(i=0;i+1<sl.length;i++)out.push(hull(sl[i].concat(sl[i+1])));
}
}catch(e){out=[[[w*0.3,0],[w*0.7,0],[w*0.7,h*0.7],[w*0.3,h*0.7]]];}
S.view={key:key,polys:out};
return out;
};


var PROPS=['translate','scale','filter','bottom'];
function strip(list){
for(var i=0;i<list.length;i++){
var el=list[i];
el.__mb=null;
el.classList.remove('mb-at','mb-hide');
for(var p=0;p<PROPS.length;p++)el.style[PROPS[p]]='';
var pad=el.querySelector([':scope > .mb-pad','.ctl-plate > .mb-pad','.adv-plate > .mb-pad','.setfb > .mb-pad'].join());
if(pad)pad.parentNode.removeChild(pad);
}
}
function over(sol,it){
var b={l:it.box.l-8,r:it.box.r+8,t:it.box.t-60,b:it.box.b},q;
for(q in sol.items)if(has(sol.items,q)&&q!==it.id&&sol.items[q].moved&&meet(b,sol.items[q].box,0))return true;
return false;
}

MB.put=function(items,sol,host){
var on=[],i;
for(i=0;i<items.length;i++){
var it=items[i],s=sol.items[it.id],el=it.el;
if(!s|| !el)continue;

if(it.pin&&it.bottom&&(s.moved||over(sol,it))){el.style.bottom=it.bottom;if(on.indexOf(el)<0)on.push(el);}
if(!(s.moved||s.hidden||s.o!==1))continue;
if(on.indexOf(el)<0)on.push(el);
el.classList.add('mb-at');
if(s.hidden)el.classList.add('mb-hide');
if(s.o!==1)el.style.filter='opacity('+s.o+')';
if(!s.moved)continue;

var cx=(it.box.l+it.box.r)/2,cy=(it.box.t+it.box.b)/2,tx=s.dx+(1-s.k)*(cx-it.c0[0]),ty=s.dy+(1-s.k)*(cy-it.c0[1]);
el.style.translate=tx.toFixed(1)+'px '+ty.toFixed(1)+'px';
if(s.k!==1)el.style.scale=String(s.k);
el.__mb={dx:s.dx,cx:cx,k:s.k};
var w=it.box.r-it.box.l,h=it.box.b-it.box.t;
if(w*s.k<TOUCH||h*s.k<TOUCH){
var pad=doc.createElement('span');
pad.className='mb-pad';
pad.setAttribute('aria-hidden','true');
pad.style.width=Math.max(w,TOUCH/s.k).toFixed(1)+'px';pad.style.height=Math.max(h,TOUCH/s.k).toFixed(1)+'px';
it.vis.appendChild(pad);
}
}
if(host)host.classList.toggle('mb-tight',on.length>0);
return on;
};
MB.strip=strip;
function inLesson(){try{return!!(TC.Game&&TC.Game.lessonOn&&TC.Game.lessonOn());}catch(e){return false;}}

MB.sync=function(force){
if(!doc)return false;
var play=doc.querySelector('#ui-root > .tc-play')||doc.querySelector('.tc-play:not(.mb-play)');
if(!play)return false;
if(!MB.any()){
if(S.on.length||S.line){strip(S.on);S.on=[];slotOn(play,null);play.classList.remove('mb-tight');}
if(S.field)fieldSync();
if(S.bowl)MB.bowlSync(doc.querySelector('#ui-root > .tb'));
S.key=null;S.sol=null;
return false;
}
fieldSync();
if(force)MB.bowlSync(doc.querySelector('#ui-root > .tb'));
var W=play.offsetWidth,H=play.offsetHeight,way=MB.way(play),foot=play.querySelector('.tc-controls');
if(!(W>0&&H>0)||play.classList.contains('no-controls'))return false;
var key=[rev,way,W,H,doc.documentElement.className,foot?foot.className+foot.getAttribute('data-size')+foot.getAttribute('data-loft'):'',inLesson(),setting().camera].join('|');
if(!force&&key===S.key)return true;
strip(S.on);S.on=[];S.sol=null;S.way=way;
var en=MB.entries(way,MB.orient(W,H)),any=false,q;
for(q in en)if(has(en,q))any=true;
if(!any){slotOn(play,null);play.classList.remove('mb-tight');S.key=key;return true;}
var items=MB.measure(play,way),o=MB.input(play,way,items);
o.showAll=inLesson();
var sol=MB.solve(o);
S.sol=sol;
S.on=MB.put(items,sol,play);
slotOn(play,sol.line);
S.key=key;
return true;
};


MB.aside=function(el){
if(!el|| !S.sol|| !S.on.length){if(el&&el.__mba){el.style.translate='';el.__mba=null;}return 0;}
var play=el.closest?el.closest('.tc-play'):null,key=[S.key,rev,el.className.indexOf('is-on')>=0,el.textContent.length,el.offsetHeight,S.slot].join('|'),q,d,i;
if(!play||el.__mba===key)return 0;
el.__mba=key;
el.style.translate='';
var rc=el.getBoundingClientRect(),p0=play.getBoundingClientRect(),b=layBox(el,play),H=play.offsetHeight,mv=[],all=[],base=S.slot||0;
if(!(rc.width>0&&b.b>b.t))return 0;
for(q in S.sol.items)if(has(S.sol.items,q)&& !S.sol.items[q].hidden){all.push(S.sol.items[q].box);if(S.sol.items[q].moved)mv.push(S.sol.items[q].box);}
function clear(list,y){var bx={l:rc.left-p0.left,r:rc.right-p0.left,t:b.t+y,b:b.b+y};for(i=0;i<list.length;i++)if(meet(bx,list[i],2))return false;return true;}
if(clear(mv,base))return 0;
for(d=4;d<H*0.4;d+=4){
if(b.b+base+d<H-6&&clear(all,base+d))break;
if(b.t+base-d>H*0.2&&clear(all,base-d)){d= -d;break;}
}
if(d>=H*0.4)return 0;
el.style.translate='0 '+(base+d)+'px';
return d;
};
function slotOn(play,L){
var mid=play.querySelector('.tc-mid'),W=play.offsetWidth,on= !!(L&&(L.dy>0||L.l>0||L.r<W)),narrow=on&&(L.l>0||L.r<W);
S.line=on?L:null;
S.slot=on?L.dy:0;
if(!mid)return;
mid.classList.toggle('mb-slot',on);
mid.classList.toggle('mb-narrow',narrow);
var v={'--mb-slot':on?S.slot+'px':'','--mb-slot-x':narrow?((L.l+L.r-W)/2).toFixed(1)+'px':'','--mb-slot-w':narrow?Math.floor(L.r-L.l-10)+'px':''},k;
for(k in v)if(has(v,k)){if(v[k])mid.style.setProperty(k,v[k]);else mid.style.removeProperty(k);}
}


MB.bowlOff=function(){if(S.bowl){strip(S.bowl);S.bowl=null;}};
MB.bowlSync=function(panel){
if(!panel|| !doc)return false;
if(!MB.any()&& !S.bowl)return false;
if(S.bowl){strip(S.bowl);S.bowl=null;}
var way=cls(panel,'is-swipe')?'bowlswipe':'bowl',W=panel.offsetWidth,H=panel.offsetHeight,en=MB.entries(way,MB.orient(W,H)),q,any=false;
for(q in en)if(has(en,q))any=true;
if(!any|| !(W>0&&H>0))return false;
var items=MB.measure(panel,way);
if(!items.length)return false;
var o=MB.input(panel,way,items);
o.showAll=panel.hasAttribute('data-coach');
S.bowl=MB.put(items,MB.solve(o),null);
return true;
};

function fieldDefault(w,h){
var FB=TC.FieldButton;
if(!FB|| !FB.DEFAULT)return null;
var z=FB.sizeAt?FB.sizeAt(w,h):{size:100,max:0.4*Math.min(w,h)};
return{x:FB.DEFAULT.x,y:FB.DEFAULT.y,size:z.size,max:z.max};
}
MB.fieldDefault=fieldDefault;
function fieldSync(){
var FB=TC.FieldButton;
if(!FB|| !FB.place|| !doc)return;
var w=root.innerWidth||0,h=root.innerHeight||0,e=MB.entries('field',MB.orient(w,h)).field||null,d=e?fieldDefault(w,h):null;
if(e&&d){var p=MB.fieldPlace(d,e,w,h);p.o=num(e.o)?e.o:1;FB.place('field',p);S.field=true;}
else if(S.field){FB.place('field',FB.DEFAULT);S.field=false;}
}
MB.fieldSync=fieldSync;


MB.isHidden=function(el){try{return!!(el&&el.closest&&el.closest('.mb-hide'));}catch(e){return false;}};

MB.unshift=function(el,r){
var n=el,i,m=null;
for(i=0;n&&i<3&& !m;i++){m=n.__mb||null;n=n.parentNode;}
if(!m)return r;
return{left:m.cx+(r.left-m.cx-m.dx)/m.k,right:m.cx+(r.right-m.cx-m.dx)/m.k};
};
MB.state=function(){return{way:S.way,sol:S.sol,slot:S.slot||0,line:S.line||null,on:S.on.length};};
})(typeof window!=='undefined'?window:globalThis);
