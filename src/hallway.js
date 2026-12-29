



































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var H=TC.Hallway={};
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function HG(){return TC.HallwayGround||null;}
function homeOf(id){var g=HG();return g?g.home(id)||g.home('family'):null;}

var TUNE={balls:12,strikes:3,carryH:0.5,carryV:0.55,headroom:0.35,catchR:1.6,catchY:[0.3,2.3],diff:'easy',turn:0.35};
H.TUNE=TUNE;
H.homes=function(){
var g=HG();
if(!g)return[];
return g.ORDER.map(function(id){var h=g.home(id);return{id:id,name:h.name,short:h.short,who:h.who,bowler:h.bowler,when:h.when};});
};



function imul(a,b){if(Math.imul)return Math.imul(a,b);var ah=(a>>>16)&0xffff,al=a&0xffff,bh=(b>>>16)&0xffff,bl=b&0xffff;return((al*bl)+(((ah*bl+al*bh)<<16)>>>0)|0);}
function mix(a,b){var h=(a^imul(b+0x9E3779B9|0,0x85EBCA6B))>>>0;h=imul(h^(h>>>15),0x2C1B3C6D)>>>0;h=imul(h^(h>>>12),0x297A2D39)>>>0;return(h^(h>>>15))>>>0;}
H.delivery=function(d){
var n=(d.dn=(d.dn|0)+1),r=mix(d.seed>>>0,n);
var a=(r%1000)/1000,b=((r>>>10)%1000)/1000;
return{type:'spin',opts:{length:a<0.45?'full':'good',lineX: -0.15+b*0.4,moveMul:TUNE.turn,wideRate:0,noBallRate:0,allowExtras:false}};
};


function inFoot(f,x,z,pad){return x>=f.x0-pad&&x<=f.x1+pad&&z>=f.z0-pad&&z<=f.z1+pad;}

function floorAfter(s,t0){
if(!s)return Infinity;
for(var i=4;i+4<s.length;i+=4){
if(s[i]<=t0)continue;
if(s[i+2]<=0.06&&s[i+2]<=s[i-2]&&s[i+2]<=s[i+6])return s[i];
}
return Infinity;
}

function at(s,t){
if(!s||s.length<8)return null;
for(var i=4;i<s.length;i+=4){
if(s[i]>=t){var f=(t-s[i-4])/Math.max(1e-6,s[i]-s[i-4]);return{x:s[i-3]+(s[i+1]-s[i-3])*f,y:s[i-2]+(s[i+2]-s[i-2])*f,z:s[i-1]+(s[i+3]-s[i-1])*f};}
}
return null;
}
H.at=at;


function fanHit(s,fans,ceil){
if(!s||s.length<8|| !fans|| !fans.length)return null;
var B=0.035;
for(var i=4;i<s.length;i+=4){
var t0=s[i-4],x0=s[i-3],y0=s[i-2],z0=s[i-1],t1=s[i],x1=s[i+1],y1=s[i+2],z1=s[i+3];
for(var k=0;k<fans.length;k++){
var f=fans[k],R=f.r+B,dx,dz;
if((y0-f.y)*(y1-f.y)<=0&&y0!==y1){
var a=(f.y-y0)/(y1-y0),xa=x0+(x1-x0)*a,za=z0+(z1-z0)*a;
dx=xa-f.x;dz=za-f.z;
if(dx*dx+dz*dz<=R*R)return{t:t0+(t1-t0)*a,x:xa,y:f.y,z:za};
}
dx=x1-f.x;dz=z1-f.z;
var d2=dx*dx+dz*dz;
if(Math.abs(y1-f.y)<=0.06+B&&d2<=R*R)return{t:t1,x:x1,y:y1,z:z1};
if(y1>=f.y&&y1<=(ceil||f.y+0.6)&&d2<=(0.14+B)*(0.14+B))return{t:t1,x:x1,y:y1,z:z1};
}
}
return null;
}
H.fanHit=fanHit;

var CATCHERS=[{index: -1,id:'keeper',label:'Keeper',x:0.28,z:10.95},{index: -2,id:'bowler',label:'Bowler',x:0.6,z: -6.4}];
H.CATCHERS=CATCHERS;






H.judge=function(hit,homeId,contact){
var g=HG(),h=homeOf(homeId),out={out:null,what:null,n:0,place:null,end:false,offWall:null,block:false};
if(!hit|| !g|| !h)return out;
var lane=g.lane(h.id),its=g.items(h.id),cs=hit.contacts||[],i,k;
var byId={},perfect= !!(contact&&(contact.safe||(contact.timing&&contact.timing.grade==='perfect')));
its.forEach(function(it){byId[it.id]=it;});


if(hit.ceiling){out.out='ceiling';out.t=hit.ceiling.t;out.what={name:'THE CEILING',the:'the ceiling'};}

var fh=h.fans?fanHit(hit.samples,h.fans,h.ceil):null;
if(fh&&(!out.out||fh.t<out.t)){out.out='fan';out.t=fh.t;out.what={name:'THE FAN',the:'the fan'};}
for(i=0;i<cs.length&& !out.out;i++){
var c=cs[i];
if(c.k==='door'){
var gp=(h.gaps||[])[c.i]||(h.gaps||[])[0];
out.out='door';out.t=c.t;out.what={name:gp?gp.name:'THE ROOM',the:gp?gp.the:'the room'};
}else if(c.k==='side'&&c.y>0.3&&h.frames){
var sg=c.x<0? -1:1;
for(k=0;k<h.frames.list.length;k++){
var fr=h.frames.list[k];
if(fr[0]===sg&&c.z>=fr[1]-0.05&&c.z<=fr[2]+0.05&&c.y>=fr[3]-0.04&&c.y<=fr[4]+0.04){out.out='breakable';out.t=c.t;out.what={name:h.frames.name,the:h.frames.the};break;}
}
}else if(c.k==='tree'){
var ow=lane.owner[c.i],it2=byId[ow];
if(it2&&it2.out){out.out='breakable';out.t=c.t;out.what={name:it2.name,the:it2.the};}
}
}
if(out.out&&perfect){out.saved=out.out;out.out=null;out.what=null;}
if(out.out)return out;

out.block= !!(contact&&(contact.shot==='block'||contact.defence));

var c0=cs[0],s=hit.samples||null;
if(c0&&c0.k!=='ceil'&& !perfect&& !out.block&&(!hit.firstBounce||hit.firstBounce.t>c0.t)){
var tF=floorAfter(s,c0.t);
for(var q=0;q<CATCHERS.length&& !out.offWall;q++){
var C0=CATCHERS[q];
for(var j=0;s&&j<s.length;j+=4){
var tt=s[j];
if(tt<=c0.t+0.05||tt>=tF)continue;
var dx=s[j+1]-C0.x,dz=s[j+3]-C0.z,y=s[j+2];
if(y>=TUNE.catchY[0]&&y<=TUNE.catchY[1]&&dx*dx+dz*dz<=TUNE.catchR*TUNE.catchR){out.offWall={t:c0.t,tFloor:tF,catcher:C0,ct:tt,x:s[j+1],y:y,z:s[j+3]};break;}
}
}
}
if(out.block){out.place={name:'BLOCKED',the:'a dead bat'};out.n=0;return out;}


var rest=hit.rest||hit.stop||null,M=g.M;
var reached=rest&&rest.z<M.end;
for(i=0;i<cs.length&& !reached;i++)if(cs[i].k==='far'||(cs[i].k==='tree'&&lane.owner[cs[i].i]==='end'))reached=true;
if(reached){out.end=true;out.n=h.endZone.n;out.place={name:h.endZone.name,the:h.endZone.the};return out;}
if(rest){
for(i=0;i<its.length;i++){
var f=its[i].foot;
if(!its[i].out&&inFoot(f,rest.x,rest.z,its[i].mat?0.02:0.4)){out.n=its[i].n;out.place={name:its[i].name,the:its[i].the,id:its[i].id};return out;}
}
}
for(i=cs.length-1;i>=0;i--){
var e=cs[i];
if(e.k==='side'){var wl=e.x<0?h.walls.leg:h.walls.off;out.n=wl.n;out.place={name:wl.name,the:wl.name.toLowerCase(),side:e.x<0?'leg':'off'};return out;}
if(e.k==='back'){out.n=h.back.n;out.place={name:h.back.name,the:'the front door'};return out;}
if(e.k==='tree'){var it3=byId[lane.owner[e.i]];if(it3){out.n=it3.n;out.place={name:it3.name,the:it3.the,id:it3.id};return out;}}
}
out.n=0;out.place={name:'THE HALL',the:'the hall'};
return out;
};


function copy(o){var r={};for(var k in o)if(has(o,k))r[k]=o[k];return r;}

H.carry=function(ct,homeId){
if(!ct|| !ct.connected|| !ct.launch|| !ct.launch.vel||ct.hallCarry)return null;
var h=homeOf(homeId),v=ct.launch.vel,p=ct.launch.pos||{y:0.9},G0=9.81;
var vy=v.y*TUNE.carryV;
if(ct.timing&&ct.timing.grade==='perfect'&&vy>0&&h){
var room=Math.max(0.2,h.ceil-TUNE.headroom-num(p.y,0.9));
vy=Math.min(vy,Math.sqrt(2*G0*room));
}
var c2=copy(ct),l2=copy(ct.launch);
l2.vel={x:v.x*TUNE.carryH,y:vy,z:v.z*TUNE.carryH};
c2.launch=l2;c2.hallCarry=true;
return c2;
};




H.rule=function(kind,x,info,d){
if(!d|| !d.g)return null;
if(kind==='contact'){
if(x&& !x.connected&&x.missOutcome==='lbw'){var nl=copy(x);nl.missOutcome='pad_not_out';nl.hallNoLbw=true;return nl;}
var c2=H.carry(x,d.home);
if(!c2)return null;
if(typeof d.qa==='function')c2=d.qa(c2)||c2;
try{
var sim=TC.Physics&&TC.Physics.simulateHit?TC.Physics.simulateHit(c2.launch):null;
d.pend=sim?H.judge(sim,d.home,c2):null;d.rest=sim?sim.rest:null;d.pendShown=false;
}catch(e){d.pend=null;}
return c2;
}
if(kind==='boundary')return{quiet:true,runs:0};
if(kind==='play'){
var p=x,hit=info&&info.hit,v=hit?H.judge(hit,d.home,info.contact):d.pend;
if(!p||p.result==='caught')return null;
var q=copy(p);
q.runs=0;q.runTimes=[];q.throw=null;

if(v&& !v.out&&v.offWall){
var w=v.offWall,cb=w.catcher;
q.result='caught';q.how=cb.index=== -1?'caught_behind':'caught';q.oneHand=true;
q.catchT=w.ct;q.ballEndT=w.ct;q.endT=w.ct+1.6;q.boundaryCatch=false;
q.catchBy={index:cb.index,id:cb.id,label:cb.label};
q.chaser={index:cb.index,from:{x:cb.x,z:cb.z},to:{x:w.x,z:w.z},startT:0.25,arriveT:Math.max(0.3,w.ct-0.05),action:'catch'};
q.fielderLabel=cb.label;
return q;
}


var tEnd=hit&&hit.rest?Math.min(7,hit.rest.t):num(p.ballEndT,2);
if(v&&v.out)tEnd=Math.min(tEnd,num(v.t,0)+0.9);
q.ballEndT=Math.max(num(p.ballEndT,0),tEnd);q.endT=Math.max(num(p.endT,0),q.ballEndT+0.8);
return q;
}
if(kind==='ball'){
var br=x;
if(!br)return null;
var vv=info&&info.hit?H.judge(info.hit,d.home,info.contact):null;
if(info&&info.play&&info.play.oneHand)vv={out:'onehand',what:{name:'ONE HAND OFF THE WALL',the:'one hand off the wall'}};
var r=H.ball(d.g,vv,br);
d.last=r;
var o=copy(br);
o.runs=0;o.boundary=null;delete o.sixM;
if(r.strike&&r.house&& !br.dismissal){o.dismissal={how:r.house.how,fielder:null};o.house={rule:'hallway',line:r.line,plate:r.house.plate};}
else if(r.strike&&br.dismissal&&r.house){o.house={rule:'hallway',line:r.line,plate:r.house.plate};}
else if(r.line)o.house={rule:'hallway',line:r.line};
d.pend=null;
return o;
}
return null;
};


var LINES={
runs:['{The}: {n}.','Off {the}. {n}.','It ends up at {the}. {n}.'],
end:['All the way to {the}. 4.','Down the hall and into {the}. 4.'],
none:['It stops in the hall. Nothing.','Dead in the middle of the hall.'],
rug:['Onto the rug. It stops dead.'],dogbed:['Into the dog\'s bed. 3.'],
block:['Blocked. Still in.','A dead bat. Still in.'],
ceiling:['Off the ceiling. Out.','Into the ceiling. That is out in this house.'],
breakable:['Into {the}. Out.','{The}. Out. Someone will hear about that.'],
door:['Into {the}. Out. Someone else lives there.'],
onehand:['Off the wall and taken one-handed. Out.'],
fan:['Into the fan. Out.','Off the fan blades. Out. It is still going round.'],
caught:['Caught. Out.'],bowled:['Bowled. Out.'],stumped:['Stumped. Out.'],other:['Out.'],
last:['Three strikes. That is the round.']
};
H.LINES=LINES;
function fill(s,w,n){
var the=w?w.the:'',The=the?the.charAt(0).toUpperCase()+the.slice(1):'';
return String(s).replace('{the}',the).replace('{The}',The).replace('{n}',String(n));
}
function pick(list,n){return list[(n>>>0)%list.length];}
var PLATE_WHY={ceiling:'The ceiling is out in this house.',breakable:'Breakables are out.',door:'That room is someone else\'s.',onehand:'One hand off the wall is out.',fan:'The fan is out in this house.'};
H.begin=function(homeId){
var h=homeOf(homeId);
return{home:h?h.id:'family',score:0,balls:0,strikes:0,log:[],over:false,best:0,outs:[],fours:0};
};


H.ball=function(R,v,br){
var res={pts:0,pop:null,line:null,over:false,strike:false,house:null};
if(!R||R.over){res.over=true;return res;}
if(br&&br.legal===false)return res;
R.balls++;
var n=R.balls,mark='\u2022',why=null,what=null;
if(br&&br.dismissal){why=br.dismissal.how||'other';what={name:String(why).replace(/_/g,' ').toUpperCase(),the:why};}
if(v&&v.out){why=v.out;what=v.what;}
if(why){
R.strikes++;res.strike=true;mark='x';
var key=LINES[why]?why:why==='caught_behind'?'caught':'other';
res.line=fill(pick(LINES[key],n),what,0);
var left=TUNE.strikes-R.strikes;
res.pop={text:'STRIKE '+R.strikes,sub:(what&& /^(ceiling|breakable|door|onehand|fan)$/.test(why)?what.name:String(why).replace(/_/g,' ').toUpperCase())+(left>0?' · '+left+' LEFT':' · ROUND OVER'),tone:'amber'};
if(/^(ceiling|breakable|door|onehand|fan)$/.test(why))res.house={how:why==='onehand'?'caught':why==='door'?'in the bedroom':why==='ceiling'?'the ceiling':why==='fan'?'the fan':'breakable',
plate:{text:'STRIKE '+R.strikes,line:what?what.name:'',why:PLATE_WHY[why]||''}};
else res.house={how:why,plate:{text:'STRIKE '+R.strikes,line:String(why).replace(/_/g,' ').toUpperCase(),why:left>0?left+(left===1?' strike left.':' strikes left.'):'Three strikes. That is the round.'}};
if(!left)res.line+=' '+LINES.last[0];
R.outs.push(why);
}else if(v&&v.place){
res.pts=Math.max(0,v.n|0);
if(v.block){res.line=pick(LINES.block,n);res.pop={text:'0',sub:'BLOCKED · STILL IN',tone:'cream'};}
else if(v.end){res.line=fill(pick(LINES.end,n),v.place,res.pts);res.pop={text:'+'+res.pts,sub:v.place.name,tone:'lime'};R.fours++;}
else if(v.place.id==='rug'){res.line=LINES.rug[0];res.pop={text:'0',sub:'THE RUG · DEAD',tone:'cream'};}
else if(res.pts>0){res.line=v.place.id==='dogbed'?LINES.dogbed[0]:fill(pick(LINES.runs,n),v.place,res.pts);res.pop={text:'+'+res.pts,sub:v.place.name,tone:'lime'};}
else{res.line=pick(LINES.none,n);res.pop={text:'0',sub:v.place.name,tone:'cream'};}
if(res.pts>0)mark=String(res.pts);
}
R.score+=res.pts;
R.log.push(mark);
if(R.strikes>=TUNE.strikes||R.balls>=TUNE.balls){R.over=true;res.over=true;}
return res;
};

H.finish=function(R){
var h=homeOf(R?R.home:'family');
return{home:h?h.id:'family',name:h?h.name:'',score:R?R.score:0,balls:R?R.balls:0,strikes:R?R.strikes:0,fours:R?R.fours:0,
log:R?R.log.join(''):'',ended: !!(R&&R.strikes>=TUNE.strikes),outs:R?R.outs.slice():[]};
};

H.ballLine=function(log){var s=String(log||''),out='';for(var i=0;i<s.length;i++){if(i&&i%6===0)out+=' ';out+=s.charAt(i);}return out;};


var KEY='tonk.hallway.v1',IO=null,ST=null;
function io(){
if(IO)return IO;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{if(root.localStorage)return root.localStorage;}catch(e2){}
return null;
}
function blank(){return{v:1,homes:{},played:0};}
function store(){
if(ST)return ST;
var s=io(),raw=null,o=blank();
try{raw=s?s.getItem(KEY):null;}catch(e){raw=null;}
if(raw){try{var x=JSON.parse(raw);if(x&&x.v===1)for(var k in o)if(has(x,k)&&typeof x[k]===typeof o[k])o[k]=x[k];}catch(e2){}}
if(!o.homes||typeof o.homes!=='object'||Array.isArray(o.homes))o.homes={};
ST=o;
return ST;
}
function save(){var s=io();if(!s|| !ST)return false;try{s.setItem(KEY,JSON.stringify(ST));if(TC.Saves&&TC.Saves.flush)TC.Saves.flush();return true;}catch(e){return false;}}
H.useStorage=function(a){IO=a||null;ST=null;};
H.view=function(){return clone(store());};
H.best=function(homeId){var e=store().homes[homeId];return e?e.best|0:0;};

H.record=function(card){
if(!card|| !HG()|| !HG().home(card.home))return null;
var S=store(),e=S.homes[card.home]||(S.homes[card.home]={best:0,played:0,last:''});
var prev=e.best|0,sc=Math.max(0,num(card.score,0))|0;
e.played=(e.played|0)+1;S.played=(S.played|0)+1;
e.last=String(card.log||'').slice(0,24);
if(sc>prev)e.best=sc;
save();
return{home:card.home,score:sc,newBest:sc>prev&&prev>0,prevBest:prev,played:e.played,first:S.played===1};
};



H.nextLine=function(homeId,career){
if(homeId==='own')return'Alfie wants another go.';
if(career)return'The other homes are in THE HALLWAY.';
var S=store(),left=0;
H.homes().forEach(function(x){var e=S.homes[x.id];if(x.id!==homeId&& !(e&&e.played>0))left++;});
if(!left)return'You have played in every home. Beat your best in this one.';
return(left===1?'1 more home to try.':left+' more homes to try.')+' The back arrow lists them.';
};

H.shareText=function(card){
if(!card)return'';
var h=homeOf(card.home),lines=['Matchday Cricket: The Hallway, '+(h?h.the:'the hall')];
lines.push(card.score+(card.score===1?' run':' runs')+' in '+card.balls+(card.balls===1?' ball':' balls')+' · '+card.strikes+(card.strikes===1?' strike':' strikes'));
if(card.log)lines.push(H.ballLine(card.log));
var b=H.best(card.home);
if(b>0)lines.push('My best here: '+b);
var text=lines.join('\n');
try{if(TC.Share&&typeof TC.Share.withLink==='function')text=TC.Share.withLink(text,'hallway');}catch(e2){}
return text;
};

H.intro=function(homeId,o){
var h=homeOf(homeId),g=HG();
if(!h|| !g)return null;
var its=g.items(h.id).filter(function(it){return!it.out;}),b=H.best(h.id);
var scores=its.map(function(it){return it.the+' '+(it.n?it.n:'0 (it stops dead)');}).concat([h.endZone.the+' '+h.endZone.n]);
var wallN=h.walls.leg.n===h.walls.off.n?'Each wall '+h.walls.leg.n:'The leg-side wall '+h.walls.leg.n+' · '+h.walls.off.name.toLowerCase()+' (off side) '+h.walls.off.n;
var outs=(h.fans?['the fan']:[]).concat(['the ceiling'],h.frames?[h.frames.the]:[],g.items(h.id).filter(function(it){return it.out;}).map(function(it){return it.the;}),
(h.gaps||[]).map(function(gp){return gp.the;}),['one hand off a wall']);
var outLine='Out: '+outs.slice(0,-1).join(', ')+' and '+outs[outs.length-1]+'. Three strikes and the round is over.';
return{eyebrow:'THE HALLWAY · '+h.short,title:h.name,big:TUNE.balls+' BALLS',
lines:[h.who+' bowls. You score from where the ball ends up, with no running.',
wallN+'\u00a0· '+scores.join('\u00a0· ')+'. LOFT goes over things. BLOCK is 0 and safe.',
outLine],
bestLine:b>0?'YOUR BEST HERE: '+b:'',cta:o&&o.cta||'PLAY'};
};

H.sample=function(){
var R=H.begin('family');
R.score=11;R.balls=12;R.strikes=2;R.fours=1;R.log='1\u20222x\u2022\u202241\u2022x1\u2022'.split('');R.outs=['ceiling','bowled'];
var card=H.finish(R);
return{card:card,best:14,rec:{tags:[{t:'FIRST ROUND IN THE HALL',k:'lime'}],hook:'Try another home.',mission:'',share:{text:'Matchday Cricket: The Hallway',title:'Matchday Cricket'}},
homes:H.homes().map(function(x){return{id:x.id,short:x.short,best:x.id==='family'?14:0};})};
};


if(typeof root.document==='undefined'|| !root.document)return;

var GLUE=null,END_CB=null;
H.qaLoft=false;
H.qaHit=false;
H.qaVel=null;
function MDs(){return TC.Modes||null;}
function rep(e,w){try{if(GLUE)GLUE.report(e,'hallway.'+w);else if(root.console)root.console.warn('[TC.Hallway] '+w,e);}catch(x){}}
function teamOf(id){try{return TC.Data&&TC.Data.getTeam?TC.Data.getTeam(id):null;}catch(e){return null;}}

var PEOPLE={
family:{bowler:{name:'His sister',short:'SISTER',from:['WST',3],look:{h:0.94,hair:'ponytail',fh:'none',build:'thin'},g:'f',shirt:'#E2789E'},
keeper:{name:'Dad',short:'DAD',from:['WST',4],look:{hair:'receding'},shirt:'#3A6A4A'},me:'#3D8BD9'},
flat:{bowler:{name:'His flatmate',short:'FLATMATE',from:['WST',2],look:{hair:'undercut',fh:'stubble'},shirt:'#3FAE7A'},
keeper:{name:'The other flatmate',short:'FLATMATE',from:['WST',6],look:{hair:'bob'},g:'f',shirt:'#F6C445'},me:'#5A5E66'},
gran:{bowler:{name:'Grandad',short:'GRANDAD',from:['WST',4],look:{hair:'receding',hc:'#C8C6C0',gl:'round',fh:'mustache',h:0.95},shirt:'#8A6A4A'},
keeper:{name:'Gran',short:'GRAN',from:['WST',8],look:{hair:'bob',hc:'#D8D6D0',gl:'round',h:0.94},g:'f',shirt:'#9A5A7A'},me:'#2E3E5A'},
own:{bowler:{name:'Alfie',short:'ALFIE',from:['WST',5],look:{hair:'curtains',h:0.94,fh:'none',build:'thin'},shirt:'#F4F2EC'},
keeper:{name:'Next door',short:'NEXT DOOR',from:['WST',7],look:{hair:'buzz'},shirt:'#C0392B'},me:'#1E3A6A'},

colony:{bowler:{name:'Your cousin',short:'COUSIN',from:['WST',2],look:{hair:'buzz',h:0.96,fh:'none',build:'thin'},shirt:'#E8A33C'},
keeper:{name:'Your uncle',short:'UNCLE',from:['WST',4],look:{hair:'receding',fh:'mustache',gl:'square'},shirt:'#F4F2EC'},me:'#2E7DB8'}
};


function Folk(){return TC.HomeFolk||null;}
function meLook(d,look){
var F=Folk(),h=homeOf(d.home),nat=F?F.region()||(h&&h.nation)||null:null;
if(!F||(d.pro&&d.pro.look)|| !nat)return look;
return F.recolor(look,F.fromNation(nat,'hall:me:'+d.home),'hall:me');
}
function folkLook(d,role,look){
var F=Folk(),fk=d.folk||{},given=role==='bowler'?fk.bowlerLook:role==='keeper'?fk.keeperLook:null;
if(given){var lk=clone(given);lk.headwear='none';lk.fieldHeadwear='none';return lk;}
var ref=d.meLook&&d.meLook.skin?d.meLook.skin:null,key='hall:'+d.home+':'+role;
return F&&ref?F.recolor(look,F.near(ref,key),key):look;
}
function lookOf(base,ch){
var lk=clone(base&&base.look||{});
if(ch.h!==undefined)lk.height=ch.h;
if(ch.hair)lk.hair=ch.hair;
if(ch.hc){lk.hairColor=ch.hc;lk.browColor=ch.hc;}
if(ch.fh)lk.facialHair=ch.fh;
if(ch.gl)lk.glasses=ch.gl;
if(ch.build)lk.build=ch.build;
lk.headwear='none';lk.fieldHeadwear='none';
return lk;
}
function person(spec,i,bowl,d){
var t=teamOf(spec.from[0])||teamOf('WST'),base=t&&t.players?t.players[spec.from[1]%t.players.length]:null;
var p={name:spec.name,short:spec.short,bowl:bowl||null,look:lookOf(base,spec.look||{}),seed:((base&&base.seed)>>>0)+i*7||7+i};
if(d)p.look=folkLook(d,bowl?'bowler':'keeper',p.look);
if(spec.g==='f')p.g='f';
return p;
}

function meTeam(d){
var t=teamOf('WST'),base=d.pro&&d.pro.look?{name:d.pro.name,short:d.pro.short||String(d.pro.name).split(' ').pop().toUpperCase(),look:clone(d.pro.look),seed:(d.pro.seed>>>0)||7,g:d.pro.g}
:{name:'You',short:'YOU',look:clone(t&&t.players&&t.players[0]?t.players[0].look:{}),seed:11};
if(!t)return null;
base.look=meLook(d,base.look);d.meLook=base.look;
var o={};
for(var k in t)if(has(t,k))o[k]=t[k];
o.id='HLW';o.name='THE HALLWAY';o.short='HALLWAY';
o.kit={shirt:PEOPLE[d.home].me,trousers:'#2A2C30',accent:'#F4F2EC',helmet:'#2A2C30',cap:'#F4F2EC'};
o.players=[];
for(var i=0;i<11;i++){var q={name:base.name,short:base.short,bowl:null,look:clone(base.look),seed:base.seed,bat:'R'};if(base.g==='f')q.g='f';o.players.push(q);}
o.captain=0;o.keeper=10;
return o;
}

function themTeam(d){
var t=teamOf('SCX')||teamOf('WST'),P0=PEOPLE[d.home];
if(!t)return null;
var o={};
for(var k in t)if(has(t,k))o[k]=t[k];

var bw=d.bowlerName?{name:d.bowlerName,short:String(d.bowlerName).toUpperCase(),from:P0.bowler.from,look:d.bowlerG==='m'?{h:0.95,hair:'spiky',fh:'none',build:'thin'}:P0.bowler.look,g:d.bowlerG==='m'?null:d.bowlerG==='f'?'f':P0.bowler.g,shirt:P0.bowler.shirt}:P0.bowler;
var fk=d.folk||{},kp=P0.keeper;
if(fk.keeper)kp={name:String(fk.keeper),short:String(fk.keeper).toUpperCase(),from:P0.keeper.from,look:P0.keeper.look,g:fk.keeperG==='f'?'f':fk.keeperG==='m'?null:P0.keeper.g,shirt:P0.keeper.shirt};
o.id='HLX';o.name=bw.name.toUpperCase();o.short=bw.short;
o.kit={shirt:P0.bowler.shirt,trousers:'#3A4A5A',accent:'#2A2C30',helmet:'#3A4A5A',cap:'#2A2C30'};
o.players=[person(bw,0,'spin',d),person(bw,1,'spin',d)];
for(var i=2;i<11;i++)o.players.push(person(kp,i,null,d));
o.captain=0;o.keeper=2;
return o;
}

var HOME_WHO={colony:[{age:'kid',g:'m'},{age:'adult',g:'m'}],family:[{age:'kid'},{age:'adult',g:'m'}],flat:[{age:'adult',kind:'gym'},{age:'adult',g:'f'}],
gran:[{age:'old',g:'m'},{age:'old',g:'f'}],own:[{age:'kid',g:'m'},{age:'adult',g:'m'}]};
function homeWho(d,i){
var P0=PEOPLE[d.home]||PEOPLE.family,bowl=i<2,base=(HOME_WHO[d.home]||HOME_WHO.family)[bowl?0:1],w={key:bowl?'bowler':'keeper',role:bowl?'bowler':'keeper'};
for(var k in base)if(has(base,k))w[k]=base[k];
if(bowl&& !w.g)w.g=d.bowlerG==='m'?'m':d.bowlerG==='f'||P0.bowler.g==='f'?'f':'m';
if(!bowl&&d.folk&&(d.folk.keeperG==='f'||d.folk.keeperG==='m'))w.g=d.folk.keeperG;
return w;
}
var delivery=H.delivery;

var BALL={tex:{},list:[],stad:null};
function sockTex(){
var cv=root.document.createElement('canvas');cv.width=128;cv.height=64;
var g=cv.getContext('2d'),i;
g.fillStyle='#9AA6B4';g.fillRect(0,0,128,64);
for(i=0;i<64;i+=8){g.fillStyle=i%16?'#7E8A9A':'#B8C2CE';g.fillRect(0,i,128,4);}
for(i=0;i<600;i++){g.fillStyle='rgba(255,255,255,0.12)';g.fillRect(Math.random()*128,Math.random()*64,1,1);}
g.fillStyle='#C0392B';g.fillRect(0,28,128,6);
return cv;
}
function ballLook(stad,scene,kind,stumps){
var HK=TC.HomeKit;
try{if(TC.StumpLook&&TC.StumpLook.SPECS&& !TC.StumpLook.SPECS.gully)TC.StumpLook.SPECS.gully={body:'#D3262E',bands:['#D3262E','#B81E2A'],bail:'#D3262E',bailBand:'#B81E2A',lit:true};}catch(e0){}

try{if(stad&&HK&&stumps)HK.stumps(stad,stumps);else if(stad&&TC.StumpLook&&TC.StumpLook.apply)TC.StumpLook.apply(stad,'gully');}catch(e1){rep(e1,'stumps');}
var THREE=root.THREE;
if(!THREE|| !scene)return;
if(!BALL.tex[kind]){

var cv=kind==='sock'?sockTex():HK&&kind!=='tennis'&&HK.ballTex(kind)?HK.ballTex(kind):TC.Gully&&TC.Gully.ballTex?TC.Gully.ballTex('tennis'):null;
BALL.tex[kind]=cv?new THREE.CanvasTexture(cv):null;
if(BALL.tex[kind])BALL.tex[kind].encoding=THREE.sRGBEncoding;
}
var tex=BALL.tex[kind];
if(!tex)return;
scene.traverse(function(o){
if(o.name!=='FX.BallMesh'|| !o.material||o.material.map===tex)return;
var mt=o.material;
BALL.list.push({m:mt,map:mt.map,em:mt.emissive.getHex(),sp:mt.specular.getHex(),sh:mt.shininess});
var bm=HK?HK.ballMat(kind):{em:kind==='sock'?0x101418:0x1a1e04,sp:0x202020,sh:kind==='sock'?2:8};
mt.map=tex;mt.emissive.setHex(bm.em);mt.specular.setHex(bm.sp);mt.shininess=bm.sh;mt.needsUpdate=true;
});
}
function ballOff(){
BALL.list.forEach(function(b){try{b.m.map=b.map;b.m.emissive.setHex(b.em);b.m.specular.setHex(b.sp);b.m.shininess=b.sh;b.m.needsUpdate=true;}catch(e){}});
BALL.list=[];
try{if(BALL.stad&&TC.StumpLook&&TC.StumpLook.apply)TC.StumpLook.apply(BALL.stad);}catch(e2){}
BALL.stad=null;
}
function world(){try{return TC.Game&&TC.Game.world?TC.Game.world():null;}catch(e){return null;}}


function qaLaunch(ct){
if(root.TC_RELEASE|| !(H.qaLoft||H.qaHit||H.qaVel)|| !ct|| !ct.connected|| !ct.launch)return ct;
var p=ct.launch.pos,l2=copy(ct.launch),c2=copy(ct);
if(H.qaVel){
var fo=H.qaVel==='fan'?(homeOf(GLUE&&GLUE.run()&&GLUE.run().data?GLUE.run().data.home:'colony')||{}).fans:null,qv=H.qaVel;
if(fo&&fo[0]){var F0=fo[0],vy0=6.5,dy=F0.y-num(p.y,0.9),tt=(vy0-Math.sqrt(Math.max(0,vy0*vy0-2*9.81*dy)))/9.81||0.3;qv={x:(F0.x-p.x)/tt,y:vy0,z:(F0.z-p.z)/tt};}
l2.vel={x:qv.x,y:qv.y,z:qv.z};c2.safe=false;c2.timing={grade:'good'};H.qaVel=null;
}
else if(H.qaLoft){if(typeof H.qaLoft==='number')H.qaLoft--;l2.vel={x:0.6,y:9.5,z: -9};c2.safe=false;c2.timing={grade:'good'};}
else{
var to=H.qaHit===true||typeof H.qaHit==='number'?{x:0.25,z: -20}:H.qaHit;
if(typeof H.qaHit==='number')H.qaHit--;
var dx=to.x-p.x,dz=to.z-p.z,dd=Math.sqrt(dx*dx+dz*dz)||1,sp=Math.min(16,3+dd*0.55);
l2.vel={x:sp*dx/dd,y:0.6,z:sp*dz/dd};
}
c2.launch=l2;c2.hallCarry=true;
return c2;
}


var FLOW={
start:function(run,opts){
var s=run.setup||{},h=homeOf(s.home),seed=(Math.floor(Math.random()*4294967295)>>>0)||1;
run.data={home:h.id,seed:seed,g:H.begin(h.id),pro:opts&&opts.pro||s.pro||null,qa:qaLaunch,bowlerName:s.bowlerName||null,bowlerG:s.bowlerG||null,nation:s.nation||null};
run.data.folk={bowlerLook:s.bowlerLook||null,keeper:s.keeper||null,keeperG:s.keeperG||null,keeperLook:s.keeperLook||null};
var card=H.intro(h.id),cc=s.card;

if(cc){
if(cc.eyebrow)card.eyebrow=cc.eyebrow;
if(cc.title)card.title=cc.title;
if(cc.sub)card.sub=cc.sub;
if(s.bowlerName)card.lines[0]=cc.sub?card.lines[0].replace(h.who+' bowls. ',''):card.lines[0].replace(h.who,s.bowlerName);
if(cc.line)card.lines.push(cc.line);
}
GLUE.intro(card,function(){FLOW.play(run);});
},
play:function(run){
var d=run.data,gg=HG(),C=TC.Config||{},h=homeOf(d.home);
var venue=gg?gg.venueOf(d.home):null;
if(gg&&venue)gg.on(venue);
d.g=H.begin(d.home);d.pend=null;d.dn=0;
var D=C.DIFFICULTY&&C.DIFFICULTY[TUNE.diff]||{};
var me=meTeam(d),them=themTeam(d);

var HK=TC.HomeKit;
d.season=TC.SeasonDress?TC.SeasonDress.now():null;
d.kit=HK?HK.round('hallway',d.seed,{nation:d.nation||(h&&h.nation)||null,home:d.home,season:d.season}):null;
if(d.kit){
if(me)me.players=HK.dress(me.players,d.kit,function(){return{key:'me',role:'me',age:'adult',g:me.players[0]&&me.players[0].g==='f'?'f':'m'};});
if(them)them.players=HK.dress(them.players,d.kit,function(p,i){return homeWho(d,i);});
}

var match={overs:2,wickets:10,setTotal:true,onFireEnabled:false,drs:false};
if(me)match.battingTeam=me;
if(them)match.bowlingTeam=them;
var lane=gg?gg.lane(d.home):null;
GLUE.launch({mode:'chase',team:'WST',opponent:'SCX',venue:venue||'westville',difficulty:TUNE.diff,seed:d.seed,
match:match,marker: !!D.pitchMarker,sim:false,restartLabel:'START AGAIN',time:'day',sixesOnly:true,bare:true,
lane:lane,field:function(){return h.field.map(function(f){return{id:f.id,label:f.label,x:f.x,z:f.z};});},
ceremony:false,ball:function(){var r=GLUE.run();return r&&r.id==='hallway'?delivery(r.data):null;},
rule:function(kind,x,info){var r=GLUE.run();return r&&r.id==='hallway'?FLOW.rule(r,kind,x,info):null;}});
},
rule:function(run,kind,x,info){
var d=run.data,out=H.rule(kind,x,info,d);
if(kind==='ball'){
var r=d.last;
if(r&&r.pop&& !d.pendShown)d.popNow=r.pop;
}
return out;
},
onStart:function(){
var r=GLUE.run(),W=world();
if(!r|| !r.data)return;
var h=homeOf(r.data.home);
try{if(GLUE.tickStart)GLUE.tickStart();}catch(eT){}
try{root.document.documentElement.classList.add('tc-garden');root.document.documentElement.classList.add('tc-hallway');}catch(eC){}
var stad=(W&&W.stadium)||(TC.Stadium&&TC.Stadium.live?TC.Stadium.live():null);
BALL.stad=stad;
try{if(stad&&stad.setBall)stad.setBall('red');}catch(e1){}
var kp=r.data.kit&&r.data.kit.props;
ballLook(stad,W&&W.scene,kp&&kp.ball||h.ball,kp?kp.stumps:null);
try{if(TC.SeasonDress&&W&&W.scene)TC.SeasonDress.dress(W.scene,{season:r.data.season||null,place:'hall',home:h});}catch(eS){rep(eS,'season');}
if(!r.data.said){
r.data.said=true;
try{TC.UI.callout('smash',{text:h.name,sub:h.who+' bowls.',tone:'lime',duration:1600});}catch(e4){}
}
},

tick:function(dt,state,paused){
var r=GLUE.run(),d=r&&r.data;
if(!d|| !d.pend||d.pendShown||paused||state!=='IN_PLAY')return;
var W=world(),b=W&&W.ball&&W.ball.position?W.ball.position:null,v=d.pend;
if(!b||v.out||v.offWall|| !v.place|| !d.rest)return;
var dx=b.x-d.rest.x,dz=b.z-d.rest.z;
if(dx*dx+dz*dz>0.36&& !(v.end&&b.z<HG().M.end))return;
d.pendShown=true;
var pop=v.block?{text:'0',sub:'BLOCKED · STILL IN',tone:'cream',ms:1400}:v.n>0?{text:'+'+v.n,sub:v.place.name,tone:'lime',ms:1600}
:{text:'0',sub:v.place.id==='rug'?'THE RUG · DEAD':v.place.name,tone:'cream',ms:1300};
try{GLUE.ui('pop',pop);}catch(e){rep(e,'pop');}
},
onBall:function(e){
var r=GLUE.run(),d=r&&r.data;
if(!d)return;
var res=d.last||{};
d.last=null;
if(res.pop&& !res.strike&& !d.pendShown){var p={text:res.pop.text,sub:res.pop.sub,tone:res.pop.tone,ms:1500};GLUE.later(120,function(){if(GLUE.run()===r)GLUE.ui('pop',p);});}
d.pend=null;d.pendShown=false;
d.popNow=null;
try{if(GLUE.hud)GLUE.hud();}catch(eH){}
if(res.over||d.g.over){
try{if(e.match&&e.match.status==='in_progress')TC.Match.finish(e.match);}catch(er3){rep(er3,'finish');}
}
},
hud:function(){
var r=GLUE.run(),g=r&&r.data?r.data.g:null;
if(!g)return null;
var left=TUNE.strikes-g.strikes;
return{title:homeOf(r.data.home).short,titleOpt:true,
items:[{k:'RUNS',v:String(g.score),big:true},{k:'BALL',v:Math.min(TUNE.balls,g.balls+1)+'/'+TUNE.balls},{k:'STRIKES',v:g.strikes+'/'+TUNE.strikes,warn:left<=1}]};
},
onResult:function(){
var run=GLUE.run(),d=run.data,card=H.finish(d.g),rec=H.record(card);
var mission=GLUE.daily({kind:'quick',hallway:true,runs:card.score},true);
var tags=[];
if(rec&&rec.first)tags.push({t:'FIRST ROUND IN THE HALL',k:'lime'});
else if(rec&&rec.newBest)tags.push({t:'YOUR BEST HERE',k:'lime'});
if(card.ended)tags.push({t:'THREE STRIKES',k:''});
else if(!card.strikes)tags.push({t:'NO STRIKES',k:'lime'});
var share=H.shareText(card);
var homes=H.homes().map(function(x){return{id:x.id,short:x.short,best:H.best(x.id)};});
var data={card:card,best:H.best(card.home),homes:homes,career: !!(run.opts&&run.opts.from==='pro'),
rec:{tags:tags,hook:H.nextLine(d.home,!!(run.opts&&run.opts.from==='pro')),mission:mission||'',share:share?{text:share,title:'Matchday Cricket'}:null}};
var cb=END_CB;END_CB=null;
if(typeof cb==='function'){try{cb(clone(card));}catch(eCb){rep(eCb,'onEnd');}}
GLUE.ui('show','hallway_result',data);
return true;
},
leave:function(){
try{root.document.documentElement.classList.remove('tc-garden');root.document.documentElement.classList.remove('tc-hallway');}catch(eC){}
ballOff();
try{if(TC.SeasonDress)TC.SeasonDress.undress();}catch(eS){}
try{if(HG())HG().off();}catch(e){}
},
restart:function(){var r=GLUE.run();GLUE.start('hallway',r.setup,{skipIntro:true,from:r.opts&&r.opts.from||undefined});}
};
H._flow=FLOW;




H.start=function(o){
o=o||{};
var m=MDs();
if(!install()|| !m||typeof m.start!=='function')return false;


var hc=o.home&&typeof o.home==='object'?o.home:null;
var h=homeOf(hc?hc.id||WHO[hc.who]||'family':o.home);
END_CB=typeof o.onEnd==='function'?o.onEnd:null;
var opts={pro:o.pro||null};
if(o.from==='pro'||o.from==='career')opts.from='pro';
if(o.intro===false)opts.skipIntro=true;
var setup={home:h.id,pro:o.pro||null,nation:o.nation||(hc&&hc.nation)||null};
if(hc){setup.card={eyebrow:hc.eyebrow||'',title:hc.title||'',sub:hc.sub||'',line:hc.line||''};if(hc.name)setup.bowlerName=String(hc.name);if(hc.g==='m'||hc.g==='f')setup.bowlerG=hc.g;}

if(hc&&hc.look)setup.bowlerLook=hc.look;
if(hc&&hc.keeper){setup.keeper=String(hc.keeper);setup.keeperG=hc.keeperG==='f'?'f':'m';}
if(hc&&hc.keeperLook)setup.keeperLook=hc.keeperLook;
if(o.nation)setup.nation=String(o.nation);
return m.start('hallway',setup,opts);
};
var WHO={sib:'family',sibling:'family',sister:'family',brother:'family',flatmate:'flat',grandad:'gran',gran:'gran',alfie:'own'};


H.hubRow=function(kit){
var m=MDs();
if(!kit|| !m|| !HG())return null;
var line='Twelve balls in a hallway. Five homes.';
return kit.tap(kit.h('button','md-row md-row--hallway',{type:'button','data-fid':'md-hallway','aria-label':'The Hallway. '+line},[
kit.h('span','md-row-ic',null,kit.svg('door')),
kit.h('span','md-row-txt',null,[kit.h('span','md-row-t',{text:'THE HALLWAY'}),kit.h('span','md-row-l',{text:line})]),
kit.svg('next','md-row-chev')
]),function(){try{TC.ModesUI.show('hallway_pick',{});}catch(e){rep(e,'pick');}});
};


function pickScreen(d,K){
var h=K.h,rows=H.homes().map(function(x){
var b=H.best(x.id);
return K.tap(h('button','md-row md-row--hall-'+x.id,{type:'button','data-fid':'md-hall-'+x.id,'aria-label':x.name+'. '+x.who+' bowls.'+(b?' Your best '+b+'.':'')},[
h('span','md-row-ic',null,K.svg('door')),
h('span','md-row-txt',null,[h('span','md-row-t',{text:x.name}),h('span','md-row-l',{text:x.when+' '+x.who+' bowls.'+(b?' BEST '+b:'')})]),
K.svg('next','md-row-chev')
]),function(){var m=MDs();if(m)m.start('hallway',{home:x.id});});
});
return K.panel('THE HALLWAY',function(){var m=MDs();if(m)m.menu();},[h('p','md-hook',{text:'Twelve balls. Runs from where the ball ends up. Pick a home.'}),h('div','md-rows',null,rows)],null,
{eyebrow:'PLAY NOW',cls:'md-panel--hallway-pick'});
}
H._pickScreen=pickScreen;
function resultScreen(d,K){
var c=d.card,m=MDs(),h=K.h,body=[],hm=homeOf(c.home);
body.push(h('div','md-res-banner md-res-banner--'+(c.score>0?'won':'tie'),null,[h('b',null,{text:c.score+(c.score===1?' RUN':' RUNS')}),
h('span',null,{text:(hm?hm.name.charAt(0)+hm.name.slice(1).toLowerCase():'')+'. '+c.balls+(c.balls===1?' ball, ':' balls, ')+c.strikes+(c.strikes===1?' strike.':' strikes.')})]));
body=body.concat(K.recEls(d.rec));
body.push(K.statGrid([{k:'BALLS',v:String(c.balls)},{k:'STRIKES',v:c.strikes+'/'+TUNE.strikes},{k:'FOURS',v:String(c.fours)},{k:'BEST HERE',v:d.best?String(d.best):'\u2013'}]));
if(c.log)body.push(h('div','md-hall-balls',{role:'group','aria-label':'Ball by ball'},[h('h4','md-board-h',{text:'BALL BY BALL (X: A STRIKE)'}),h('p','md-hook num',{text:H.ballLine(c.log)})]));
body.push(h('div','md-hall-homes',{role:'group','aria-label':'Your best in each home'},[h('h4','md-board-h',{text:'YOUR BEST IN EACH HOME'}),
K.statGrid((d.homes||[]).map(function(x){return{k:x.short,v:x.best?String(x.best):'\u2013',hot:x.id===c.home};}))]));
body.push(K.shareCardEl('THE HALLWAY · '+(hm?hm.short:''),c.score+' RUNS · '+c.strikes+(c.strikes===1?' STRIKE':' STRIKES'),H.ballLine(c.log)));
var foot=[];
if(d.rec&&d.rec.share)foot.push(K.recShareBtn(d.rec));
foot.push(K.hlBtn());

return K.panel('THE HALLWAY',function(){if(d.career)m.menu();else m.menu('hallway_pick');},body,K.resultFoot({label:'PLAY AGAIN',fn:function(){m.again();}},foot),
{eyebrow:'RESULT · '+(hm?hm.short:''),footRow:true,cls:'md-panel--result md-panel--hallway'});
}
H._resultScreen=resultScreen;
var SCREENS_ON=false;
function install(){
var m=MDs(),U2=TC.ModesUI;
if(!SCREENS_ON&&U2&&typeof U2.addScreen==='function'){
var a=U2.addScreen('hallway_result',resultScreen,H.sample);
var b=U2.addScreen('hallway_pick',pickScreen,function(){return{};});
SCREENS_ON= !!(a||b)||SCREENS_ON;
}
if(!m||typeof m.addMode!=='function'||GLUE)return!!GLUE&&SCREENS_ON;
GLUE=m.addMode({id:'hallway',group:'party',name:'THE HALLWAY',short:'HALLWAY',tag:'Twelve balls in a hallway. Five homes.',icon:'door',
line:function(){return'FIVE HOMES';}},
function(q){return{difficultyId:TUNE.diff,team:q.team,opponent:q.opponent,venue:q.venue,home:'family'};},FLOW);
return!!GLUE&&SCREENS_ON;
}
H.install=install;
if(!install()&&root.addEventListener)root.addEventListener('DOMContentLoaded',install);
})(typeof window!=='undefined'?window:globalThis);
