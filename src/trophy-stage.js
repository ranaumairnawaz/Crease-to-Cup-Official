






























(function(root){
'use strict';
var TC=root.TC=root.TC||{};


var BEAT={CHEER:600,CARD:800,DUR:4200,SHORT:3200,BARE:3000};
var LENS={stage:{up:1.25,distP:19,distL:12,fov:38},table:{up:2.3,distP:17,distL:10.5,fov:38},none:{up:1.0,distP:10,distL:7,fov:38}};








var FRAME={fov:38,P:{y:0.52,top:0.04,x:0.5},L:{y:0.55,top:0.05,x:0.6},near:3.5,far:30};


var STAND_K=1.5;
var HOLD=false;
var M={el:null,phase:'',r:null,t:[],done:null,tier:null,stand:null,card:false,armed:false,t0:0,bind:null};

function G(){return TC.Game||null;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function upper(s){return String(s===undefined||s===null?'':s).toUpperCase();}
function later(ms,fn){var id=setTimeout(fn,ms);M.t.push(id);return id;}
function sfx(name,o){try{if(TC.Audio&&TC.Audio.play&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,o||{});}catch(e){}}
function report(e,where){try{var Gm=G();if(Gm&&typeof Gm.reportError==='function')Gm.reportError(e,'trophyStage.'+where);}catch(e2){}}
function spec(tier){var Cm=TC.Ceremony;try{return Cm&&typeof Cm.spec==='function'?Cm.spec(tier):null;}catch(e){return null;}}
function h(tag,cls,text){var el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined&&text!==null)el.textContent=text;return el;}



function raise(o){
o=o||{};
var Gm=G(),W=null;
try{W=Gm&&Gm.world?Gm.world():null;}catch(e){W=null;}
var S=W&&W.stadium;
if(!S||typeof S.setPresentation!=='function'||typeof root.THREE==='undefined')return null;
var sp=null;
try{
var po={trophy:o.trophy,title:o.title,winner:o.winner,grand: !!o.grand};
if(o.stand)po.stand=o.stand;
if(o.scale)po.scale=o.scale;
sp=S.setPresentation(true,po);
}catch(e1){report(e1,'stage');sp=null;}
if(!sp)return null;
var stand=sp.stand||o.stand||'stage',LZ=LENS[stand]||LENS.stage,blend=num(o.blend,1.4);
try{
var w=root.innerWidth||400,hh=root.innerHeight||800;
if(setFrame(S,sp,w,hh,blend))return{S:S,sp:sp,stand:stand,framed:true};

var L=sp.lift&&typeof sp.lift==='object'?sp.lift:{x:sp.x,y:sp.y,z:sp.z};
var at=new root.THREE.Vector3(num(L.x,0),num(L.y,1)+LZ.up,num(L.z,-45));
if(Gm.framePreview)Gm.framePreview(at,{left:0,top:0,width:w,height:hh*0.55},
{dir:{x:Math.sin(sp.yaw||0),z:Math.cos(sp.yaw||0)},dist:hh>w?LZ.distP:LZ.distL,fov:LZ.fov,blend:blend});
}catch(e2){report(e2,'frame');}
return{S:S,sp:sp,stand:stand};
}

function setFrame(S,sp,w,hh,blend){
var Gm=G(),T=root.THREE,tr=sp.trophy||(S.getTrophy?S.getTrophy():null);
if(!Gm|| !Gm.framePreview|| !tr|| !T.Box3|| !(sp.top>0))return false;
var b=new T.Box3().setFromObject(tr),c=b.getCenter(new T.Vector3());
if(!isFinite(c.x)|| !isFinite(c.y)|| !isFinite(c.z))return false;
var F=hh>w?FRAME.P:FRAME.L,k=2*Math.tan(FRAME.fov*Math.PI/360),yaw=sp.yaw||0,dx=Math.sin(yaw),dz=Math.cos(yaw);

var tilt=Math.atan((F.y-0.5)*k),up=tilt+Math.atan((0.5-F.top)*k),B=sp.backdrop;
var behind=B?Math.max(0,(c.x-B.x)*dx+(c.z-B.z)*dz):0;
var far=(sp.top+0.1-c.y)/Math.tan(up),d=Math.max(FRAME.near,Math.min(FRAME.far,far-behind));
Gm.framePreview(c,{left:w*(F.x-0.5),top:hh*F.y-20,width:w,height:40},{dir:{x:dx,z:dz},dist:d,fov:FRAME.fov,blend:blend});

if(B&&typeof S.fitPresentation==='function'){try{S.fitPresentation((d+behind)*k*(w/hh));}catch(e){report(e,'fit');}}
return true;
}

function cheer(r,o){
if(!r|| !r.S||typeof r.S.trophyLift!=='function')return false;
try{return!!r.S.trophyLift(o||{});}catch(e){report(e,'cheer');return false;}
}
function clearTimers(){M.t.forEach(function(id){clearTimeout(id);});M.t=[];}

function coverChanged(){try{if(TC.Main&&typeof TC.Main.coverChanged==='function')TC.Main.coverChanged();}catch(e){}}
function settings(){try{var Gm=G();return Gm&&Gm.getSettings?Gm.getSettings()||{}:{};}catch(e){return{};}}


function card(o){
var c=h('div','tc-ms tc-l3 tc-l3--cer tc-ms--gold tst-card');
c.setAttribute('role','status');

var kick=h('div','l3-kick');kick.appendChild(h('span',null,o.yours?'CHAMPIONS · YOUR SIDE':'CHAMPIONS'));
var slab=h('div','ms-slab'),body=h('div','ms-body');
body.appendChild(h('div','ms-title',upper(o.winner||'CHAMPIONS')));
var line=h('div','ms-name');
if(o.code&&TC.Flags&&typeof TC.Flags.el==='function'&&(!TC.Flags.has||TC.Flags.has(o.code))){
try{var f=TC.Flags.el(o.code,{w:30,h:20,rounded:3});f.classList.add('ms-flag');line.appendChild(f);}catch(e){}
}
line.appendChild(h('span','ms-name-t',upper(o.title||'')));
body.appendChild(line);
slab.appendChild(body);
c.appendChild(kick);c.appendChild(slab);
var more=[];
if(o.say)more.push(String(o.say));



var oth=[],cnt={},tc=function(t){return String(t).toLowerCase().replace(/(^|[\s(-])([a-z])/g,function(m,a,b){return a+b.toUpperCase();});};
var mine=tc(o.title||'');
(o.others||[]).forEach(function(t){var n=tc(t);if(oth.indexOf(n)<0){oth.push(n);cnt[n]=0;}cnt[n]++;});
oth=oth.map(function(n){
var k=cnt[n];
if(n===mine)return n+(k===1?' (another season)':' ('+k+' other seasons)');
return n+(k===2?' (twice)':k>2?' ('+k+' times)':'');
});
if(oth.length)more.push('Also won: '+oth.join(', ')+'.');
if(more.length)c.appendChild(h('p','tst-more',more.join(' ')));
var hint=h('div','ms-hint '+((TC.SkipTap&&TC.SkipTap.CHIP)||'tc-skipchip')+' tst-hint',(TC.SkipTap&&TC.SkipTap.WORDS)||'TAP TO SKIP');
c.appendChild(hint);
c.setAttribute('aria-label',[o.yours?'Champions, your side':'Champions',o.winner,o.title].concat(more).filter(Boolean).join('. '));
return c;
}
function end(skipped){
if(!M.el&& !M.phase)return;
clearTimers();
var el=M.el,r=M.r,done=M.done;
M.el=null;M.r=null;M.done=null;M.phase='';M.card=false;M.armed=false;
if(M.bind){try{M.bind.off();}catch(e0){}M.bind=null;}
try{document.documentElement.classList.remove('tst-on');}catch(e1){}
coverChanged();
if(el){el.classList.add('is-out');setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},220);}

if(r&&r.S){try{r.S.setPresentation(false);r.S.setCrowdExcitement&&r.S.setCrowdExcitement(0);}catch(e2){report(e2,'down');}}
try{var Gm=G();if(r&&Gm&&Gm.showMenuScene&& !(Gm.inMatch&&Gm.inMatch()))Gm.showMenuScene({lineup:true,blend:0});}catch(e3){report(e3,'menu');}
if(typeof done==='function'){try{done(!!skipped);}catch(e4){report(e4,'done');}}
}

function play(o){
o=o||{};
if(M.el||M.phase)return false;
var tier=o.tier==='club'||o.tier==='domestic'||o.tier==='stage'||o.tier==='big'?o.tier:'domestic';
var sp=spec(tier)||{},stand=sp.stand||(tier==='club'?'none':tier==='domestic'?'table':'stage');
var st=settings(),dur=st.shortCelebrations?BEAT.SHORT:BEAT.DUR;
M.phase='stage';M.tier=tier;M.stand=stand;M.done=typeof o.onDone==='function'?o.onDone:null;M.t0=Date.now();
var r=null;
try{r=raise({trophy:o.trophy||null,title:o.title?upper(o.title)+' CHAMPIONS':'CHAMPIONS',winner:o.winner||'',stand:stand,scale:Math.min(1.5,num(sp.trophyScale,1)*STAND_K),blend:0,grand:tier==='big'});}catch(e){report(e,'raise');r=null;}
M.r=r;
var layer=h('div','tst'+(r?'':' tst--bare'));
layer.setAttribute('data-tst','');
layer.appendChild(h('div','tst-shade'));
M.el=layer;
document.body.appendChild(layer);
try{document.documentElement.classList.add('tst-on');}catch(e0){}
coverChanged();
if(r&&r.S&&typeof r.S.setCrowdExcitement==='function'){try{r.S.setCrowdExcitement(Math.min(0.8,num(sp.crowd,0.6)));}catch(eX){}}
if(sp.chime)sfx('pa_chime',{volume:0.8});
later(BEAT.CHEER,function(){
M.phase='cheer';

cheer(r,{screen:'CHAMPIONS!\n'+upper(o.winner||''),level:num(sp.crowd,0.7),flare:sp.flare!==false,pyro:tier==='big'&&sp.pyro!==false,dur:Math.max(2,(dur-BEAT.CHEER)/1000+1)});
if(num(sp.cheer,0.6)>0)sfx('crowd_cheer',{intensity:num(sp.cheer,0.6)});
if(num(sp.ovation,0)>0)sfx('ovation',{intensity:sp.ovation});
if(sp.claps){try{if(TC.Audio&&typeof TC.Audio.crowdEvent==='function')TC.Audio.crowdEvent('claps');}catch(eC){}}
});
later(BEAT.CARD,function(){
if(M.el!==layer)return;
M.phase='card';M.card=true;
layer.appendChild(card(o));

M.armed=true;
if(TC.SkipTap&&typeof TC.SkipTap.bind==='function')M.bind=TC.SkipTap.bind(layer,function(){end(true);},{guard:TC.SkipTap.GUARD_MAX});
else layer.addEventListener('click',function(){end(true);});
});
if(!HOLD)later(r?dur:BEAT.BARE,function(){end(false);});
return true;
}
function skip(){if(!M.phase)return false;if(!M.armed)return true;end(true);return true;}
function stop(){if(M.phase)end(true);}

TC.TrophyStage={BEAT:BEAT,LENS:LENS,STAND_K:STAND_K,raise:raise,cheer:cheer,play:play,skip:skip,stop:stop,qaHold:function(on){HOLD= !!on;},
busy:function(){return!!M.phase;},
state:function(){return M.phase?{phase:M.phase,tier:M.tier,stand:M.stand,card:M.card,skip:M.armed,bare: !M.r,t:Date.now()-M.t0}:null;}};
})(typeof window!=='undefined'?window:globalThis);
