






















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var FF=TC.FirstFive={};




var SAFE_BALLS=6,MAX_WORDS=12,LOFT_MUL=1.2;
var CONTROLS=['LEG','OFF','BLOCK','LOFT'];




var FADE=['hold','hold','ring','dim','words','none'];
var STEPS=[
{id:'tap',say:'TAP A BUTTON WHEN IT ARRIVES.',keys:'PRESS AN ARROW WHEN IT ARRIVES.',glow:['leg','block','off'],
line:'middle',length:'full',speedScale:0.62,now:true,hold:true,help:'hold'},
{id:'loft',say:'TAP LOFT FIRST FOR A SIX.',keys:'HOLD SHIFT FOR A SIX, THEN AN ARROW.',glow:['loft'],loft:true,
line:'middle',length:'full',speedScale:0.7,loftMul:1.2,now:true,hold:true,help:'hold'},
{id:'block',say:'A GOOD LENGTH. TAP BLOCK TO DEFEND IT.',keys:'A GOOD LENGTH. PRESS \u2193 TO DEFEND IT.',glow:['block'],
line:'middle',length:'good',speedScale:0.78,now:true,help:'ring'},
{id:'leg',say:'AT YOUR PADS. TAP LEG.',keys:'AT YOUR PADS. PRESS \u2190.',glow:['leg'],
line:'leg',length:'full',speedScale:0.8,now:true,dim:true,help:'dim'},
{id:'off',say:'OUTSIDE OFF STUMP. TAP OFF.',keys:'OUTSIDE OFF STUMP. PRESS \u2192.',glow:null,
line:'off',length:'full',speedScale:0.8,help:'words'},
{id:'free',say:'',keys:'',glow:null,
line:'middle',length:'full',speedScale:0.82,help:'none'}
];


var SWIPE=[
{id:'sw-off',say:'SWIPE TOWARDS THE OFF SIDE AS IT ARRIVES.',glow:null,aim:'off',
line:'off',length:'full',speedScale:0.62,now:true,hold:true,help:'hold'},
{id:'sw-leg',say:'AT YOUR PADS. SWIPE TO THE LEG SIDE.',glow:null,aim:'leg',
line:'leg',length:'full',speedScale:0.7,now:true,hold:true,help:'hold'},
{id:'sw-block',say:'A GOOD LENGTH. JUST TAP TO BLOCK.',glow:null,
line:'middle',length:'good',speedScale:0.78,now:true,help:'ring'},
{id:'sw-loft',say:'LOFT ON, THEN SWIPE AT A GAP.',glow:['loft'],
line:'middle',length:'full',speedScale:0.8,now:true,dim:true,help:'dim'},
{id:'sw-words',say:'SWIPE AS IT REACHES YOU.',glow:null,
line:'off',length:'full',speedScale:0.8,help:'words'},
{id:'sw-free',say:'',glow:null,line:'middle',length:'full',speedScale:0.82,help:'none'}
];


var AIM=[

{id:'aim-off',say:'PUSH THE STICK, THEN TAP PLAY.',glow:['stick','play'],aim:'off',
line:'off',length:'full',speedScale:0.62,now:true,hold:true,help:'hold'},
{id:'aim-leg',say:'AT YOUR PADS. STICK TO THE LEG SIDE, THEN PLAY.',glow:['stick','play'],aim:'leg',
line:'leg',length:'full',speedScale:0.7,now:true,hold:true,help:'hold'},
{id:'aim-defend',say:'A GOOD LENGTH. DEFEND ON, THEN PLAY.',glow:['defend','play'],
line:'middle',length:'good',speedScale:0.78,now:true,help:'ring'},
{id:'aim-loft',say:'LOFT ON, STICK AT A GAP, THEN PLAY.',glow:['loft','stick'],
line:'middle',length:'full',speedScale:0.8,now:true,dim:true,help:'dim'},
{id:'aim-words',say:'STICK WHERE YOU WANT IT. PLAY AS IT ARRIVES.',glow:null,
line:'off',length:'full',speedScale:0.8,help:'words'},
{id:'aim-free',say:'',glow:null,line:'middle',length:'full',speedScale:0.82,help:'none'}
];
var BLOCKS={tap:STEPS,swipe:SWIPE,aim:AIM};

var SCHEME={tap:'normal',swipe:'swipe',aim:'advanced'},BLOCK_OF={normal:'tap',swipe:'swipe',advanced:'aim'};

var CHASE_FIRST='aim';


var LESSON_TARGET=15,LESSON_WICKETS=3;

var OVER2=[
{line:'middle',length:'full'},{line:'off',length:'full'},{line:'leg',length:'full'},
{line:'middle',length:'good'},{line:'off',length:'full'},{line:'middle',length:'full'}
];





var SKIP_NOTE='You can do the tutorial later: tap TUTORIAL.';
var ADV_NOTE='Two more ways to bat: SETTINGS \u203a CONTROLS.';

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function step(balls){var i=num(balls,0)|0;return i>=0&&i<STEPS.length?STEPS[i]:null;}
function over2(balls){var i=(num(balls,0)|0)-STEPS.length;return OVER2[((i%OVER2.length)+OVER2.length)%OVER2.length];}


function safe(balls,o){
var i=num(balls,0)|0;
if(i<SAFE_BALLS)return true;
return!!(o&&o.swipe)&&i<SAFE_BALLS+6&&helpSafe(FADE[i-SAFE_BALLS]);
}

function helpSafe(help){return help==='hold'||help==='ring';}
function lessonSafe(i){i=num(i,0)|0;return i>=0&&i<FADE.length&&helpSafe(FADE[i]);}

function blockStep(block,i){
var L=BLOCKS[block],k=num(i,-1)|0;
return L&&k>=0&&k<L.length?L[k]:null;
}



function chaseStep(balls,o){
var n=num(balls,0)|0,first=o&&BLOCKS[o.first]?o.first:CHASE_FIRST,L=BLOCKS[first];
if(n>=0&&n<L.length)return{block:first,i:n,step:L[n]};
if((o&&o.swipe===false)||first==='swipe')return null;
var k=n-L.length;
return k>=0&&k<SWIPE.length?{block:'swipe',i:k,step:SWIPE[k]}:null;
}


var WAY_ORDER=['swipe','aim','tap'];
function nextWay(ways,skip,off){
var W=isObj(ways)?ways:{},K=isObj(skip)?skip:{},X=isObj(off)?off:{};
for(var i=0;i<WAY_ORDER.length;i++){var b=WAY_ORDER[i];if(!(W[b]&&W[b].balls>0)&& !K[b]&& !X[b])return b;}
return null;
}


var PARTS=3;
function partOf(ways,skip){
var W=isObj(ways)?ways:{},K=isObj(skip)?skip:{},n=0;
for(var b in BLOCKS)if(Object.prototype.hasOwnProperty.call(BLOCKS,b)&&((W[b]&&W[b].balls>0)||K[b]===true))n++;
return Math.min(PARTS,n+1);
}
function say(s,touch){return s?(touch===false&&s.keys?s.keys:s.say||''):'';}

function missWords(side,scheme){
var v=scheme==='swipe'?'SWIPE':scheme==='advanced'?'PLAY':'TAP';
return side==='late'?'LATE. '+v+' EARLIER':side==='early'?'EARLY. '+v+' LATER':null;
}
function words(s){return String(s||'').split(/\s+/).filter(function(w){return/[A-Za-z0-9\u2190\u2192\u2193]/.test(w);}).length;}
function controls(s){
var t=' '+String(s||'').toUpperCase().replace(/[^A-Z]+/g,' ')+' ';
return CONTROLS.filter(function(c){return t.indexOf(' '+c+' ')>=0;});
}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}

function count(rec,name,pending){
var r={},k;
if(isObj(rec))for(k in rec)if(Object.prototype.hasOwnProperty.call(rec,k))r[k]=rec[k];
var s={};
if(isObj(r.steps))for(k in r.steps)if(Object.prototype.hasOwnProperty.call(r.steps,k))s[k]=num(r.steps[k],0);
if(isObj(pending))for(k in pending)if(Object.prototype.hasOwnProperty.call(pending,k))s[k]=num(s[k],0)+num(pending[k],0);
if(name){s[name]=num(s[name],0)+1;r.last=name;}
r.steps=s;
return r;
}

function answered(rec){return isObj(rec)&& !!(rec.done||rec.skipped||rec.declined||rec.returning);}




var HOLD={LEAD_MS:80,SNAP_MS:0.5,PULSE_MS:3000,MAX_WORDS:6};



function holdRate(rem,lead,gapMs){
rem=num(rem,0);
if(!(rem>HOLD.SNAP_MS))return 0;
var L=num(lead,0)>0?lead:HOLD.LEAD_MS,r=Math.min(1,rem/L);
if(num(gapMs,0)>0)r=Math.min(r,0.8*rem/gapMs);
return Math.max(0,r);
}
var ARROW={leg:'\u2190',off:'\u2192',block:'\u2193'},LABEL={leg:'LEG',off:'OFF',block:'BLOCK'};

function holdShot(best){return best==='leg'||best==='off'?best:'off';}




var AIM_FIELD={off:38,leg: -38};
function holdPoint(s,o){
o=o||{};
if(!s|| !s.hold)return null;

if(o.block==='swipe')return{target:'pad',shot:s.aim==='leg'?'leg':'off',field:AIM_FIELD[s.aim==='leg'?'leg':'off'],caption:'SWIPE NOW'};
if(o.block==='aim')return o.aimed?{target:'play',shot:'play',caption:'NOW TAP PLAY'}
:{target:'stick',shot:s.aim==='leg'?'leg':'off',field:AIM_FIELD[s.aim==='leg'?'leg':'off'],caption:'AIM THE STICK'};
var shot=holdShot(o.best),touch=o.touch!==false;
if(s.loft&& !o.lofted)return{target:'loft',shot:shot,caption:touch?'TAP LOFT FIRST':'HOLD SHIFT, THEN PRESS '+ARROW[shot]};
if(s.loft||s.name)return{target:shot,shot:shot,caption:touch?'NOW TAP '+LABEL[shot]:'NOW PRESS '+ARROW[shot]};
return{target:shot,shot:shot,caption:touch?'TAP NOW':'PRESS '+ARROW[shot]+' NOW'};
}



var PT=null;
var HAND_SVG='<svg viewBox="0 0 60 76" width="46" height="58" aria-hidden="true">'+
'<g stroke="#0E1210" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+
'<rect x="13" y="2" width="38" height="9" rx="3" fill="#C8F03C"/>'+
'<path d="M14 12 h36 c3 0 5 3 5 6 v14 c0 8-5 13-12 13 h-12 c-9 0-17-6-17-15 v-12 c0-3 0-6 0-6z" fill="#FFF3D6"/>'+
'<path d="M50 20 h-8 M51 28 h-9 M48 36 h-7" fill="none"/>'+
'<rect x="15" y="30" width="15" height="43" rx="7.5" fill="#FFF3D6"/>'+
'<path d="M12 22 c-6 2-8 8-4 12 l6 4" fill="#FFF3D6"/>'+
'</g></svg>';
var TIP=[22.5,73*58/76];
var CSS='.ff-point{position:absolute;left:0;top:0;width:0;height:0;z-index:40;pointer-events:none}'+
'.ff-rot{position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0}'+
'.ff-tap{position:absolute;left:0;top:0;width:0;height:0;animation:ff-tap .9s ease-in-out infinite}'+
'.ff-hand{position:absolute;left:-'+TIP[0]+'px;top:-'+(TIP[1]+3)+'px;width:46px;height:58px;filter:drop-shadow(0 3px 0 rgba(14,18,16,.45));'+
'animation:ff-in .2s cubic-bezier(.2,.8,.3,1.3) both;transform-origin:'+TIP[0]+'px '+TIP[1]+'px}'+
'.ff-point.is-pulse .ff-hand{animation:ff-pop .5s cubic-bezier(.2,.8,.3,1.3) both}'+
'.ff-ring{position:absolute;z-index:39;pointer-events:none;box-sizing:border-box;border:3px solid #C8F03C;border-radius:14px;box-shadow:0 0 0 2px rgba(14,18,16,.5);opacity:0}'+
'.ff-ring.is-pulse{animation:ff-ring 1s ease-out both}'+
'@keyframes ff-tap{0%,100%{transform:translateY(-7px)}50%{transform:translateY(0)}}'+
'@keyframes ff-in{0%{opacity:0;transform:scale(.6)}100%{opacity:1;transform:scale(1)}}'+
'@keyframes ff-pop{0%{transform:scale(1)}35%{transform:scale(1.25)}100%{transform:scale(1)}}'+
'@keyframes ff-ring{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.22)}}'+
'html[class~=tc-rm] .ff-tap,html[class~=tc-rm] .ff-hand{animation:none!important}'+
'html[class~=tc-rm] .ff-ring.is-pulse{animation:none;opacity:1}';
function ptBuild(){
if(PT)return PT;
var d=root.document;
if(!d|| !d.createElement)return null;
if(!d.getElementById('ff-point-css')){
var st=d.createElement('style');
st.id='ff-point-css';
st.textContent=CSS;
(d.head||d.body).appendChild(st);
}
var host=d.getElementById('ui-root')||d.body;
var el=d.createElement('div'),rot=d.createElement('div'),tap=d.createElement('div'),hand=d.createElement('div'),ring=d.createElement('div');
el.className='ff-point';rot.className='ff-rot';tap.className='ff-tap';hand.className='ff-hand';ring.className='ff-ring';
el.setAttribute('aria-hidden','true');ring.setAttribute('aria-hidden','true');
hand.innerHTML=HAND_SVG;
tap.appendChild(hand);rot.appendChild(tap);el.appendChild(rot);
host.appendChild(ring);host.appendChild(el);
PT={el:el,rot:rot,ring:ring,host:host,pulse:null,key:''};
return PT;
}
function restart(node,cls){
node.classList.remove(cls);
void node.offsetWidth;
node.classList.add(cls);
}



function point(el,o){
o=o||{};
if(!el||typeof el.getBoundingClientRect!=='function')return false;
if(TC.MoveButtons&&TC.MoveButtons.isHidden(el)){unpoint();return false;}
var P=ptBuild();
if(!P)return false;
var r=el.getBoundingClientRect(),h=P.host.getBoundingClientRect?P.host.getBoundingClientRect():{left:0,top:0};
if(!(r.width>0&&r.height>0))return false;
var side=o.side==='left'||o.side==='right'||o.side==='below'?o.side:'above',x,y,deg;
var gap=2;
if(side==='right'){x=r.right+gap;y=r.top+r.height/2;deg=90;}
else if(side==='left'){x=r.left-gap;y=r.top+r.height/2;deg= -90;}
else if(side==='below'){x=r.left+r.width/2;y=r.bottom+gap;deg=180;}
else{x=r.left+r.width*(o.at>0&&o.at<1?o.at:0.5);y=r.top-gap;deg=0;}
P.el.style.transform='translate('+Math.round(x-h.left)+'px,'+Math.round(y-h.top)+'px)';
P.rot.style.transform='rotate('+deg+'deg)';
var rs=P.ring.style;
rs.left=Math.round(r.left-h.left-5)+'px';rs.top=Math.round(r.top-h.top-5)+'px';
rs.width=Math.round(r.width+10)+'px';rs.height=Math.round(r.height+10)+'px';
rs.borderRadius=o.round?Math.round(r.height/2+5)+'px':'';
var key=String(o.pulse===undefined?'':o.pulse);
if(key!==P.key){
var first=P.key==='';
P.key=key;
restart(P.ring,'is-pulse');
if(!first)restart(P.el,'is-pulse');
}
return true;
}

function unpoint(){
if(!PT)return;
var P=PT;
PT=null;
if(P.el.parentNode)P.el.parentNode.removeChild(P.el);
if(P.ring.parentNode)P.ring.parentNode.removeChild(P.ring);
}
function pointOn(){return!!PT;}




var GH=null;
var GCSS='.ff-ghost{position:absolute;left:0;top:0;width:0;height:0;z-index:40;pointer-events:none}'+
'.ff-ghost-rot{position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0}'+
'.ff-ghost-track{position:absolute;left:-5px;bottom:0;width:10px;border-radius:5px;background:rgba(200,240,60,.85);box-shadow:0 0 0 2px rgba(14,18,16,.55)}'+
'.ff-ghost-head{position:absolute;left:-13px;width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-bottom:18px solid #C8F03C;filter:drop-shadow(0 -2px 0 rgba(14,18,16,.55))}'+
'.ff-ghost-run{position:absolute;left:0;top:0;width:0;height:0;animation:ff-run 1.1s cubic-bezier(.45,0,.3,1) infinite}'+
'.ff-ghost-turn{position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0}.ff-ghost.is-under .ff-ghost-turn{transform:rotate(180deg)}'+
'.ff-ghost .ff-hand{animation:ff-in .2s ease-out both}'+
'@keyframes ff-run{0%{transform:translateY(0);opacity:0}12%{opacity:1}70%{transform:translateY(var(--ff-len));opacity:1}100%{transform:translateY(var(--ff-len));opacity:0}}'+
'html[class~=tc-rm] .ff-ghost-run{animation:none;transform:translateY(var(--ff-len))}';



function ghost(o){
o=o||{};
var d=root.document;
if(!d|| !d.createElement)return false;
if(!d.getElementById('ff-ghost-css')){
ptBuild();
var st=d.createElement('style');
st.id='ff-ghost-css';
st.textContent=GCSS;
(d.head||d.body).appendChild(st);
}
var host=d.getElementById('ui-root')||d.body;
if(!GH){
var el=d.createElement('div'),rot=d.createElement('div'),track=d.createElement('div'),head=d.createElement('div');
var run=d.createElement('div'),turn=d.createElement('div'),hand=d.createElement('div');
turn.className='ff-ghost-turn';
el.className='ff-ghost';rot.className='ff-ghost-rot';track.className='ff-ghost-track';head.className='ff-ghost-head';
run.className='ff-ghost-run';hand.className='ff-hand';
el.setAttribute('aria-hidden','true');
hand.innerHTML=HAND_SVG;
turn.appendChild(hand);run.appendChild(turn);rot.appendChild(track);rot.appendChild(head);rot.appendChild(run);el.appendChild(rot);
host.appendChild(el);
GH={el:el,rot:rot,track:track,head:head,run:run,key:''};
}
var len=Math.max(40,Math.round(num(o.len,120))),phi=num(o.phi,0);
GH.el.style.transform='translate('+Math.round(num(o.x,0))+'px,'+Math.round(num(o.y,0))+'px)';
GH.rot.style.transform='rotate('+Math.round(phi)+'deg)';
GH.track.style.height=len+'px';
GH.head.style.top= -(len+14)+'px';
GH.run.style.setProperty('--ff-len',-len+'px');
GH.el.classList.toggle('is-under',!!o.under);
return true;
}
function unghost(){
if(!GH)return;
var g=GH;
GH=null;
if(g.el.parentNode)g.el.parentNode.removeChild(g.el);
}
function ghostOn(){return!!GH;}




function wellGrade(g){return g==='perfect'||g==='good';}
function tally(rec,block,grade){
var r=isObj(rec)?rec:{},b=isObj(r[block])?r[block]:{balls:0,well:0,perfect:0};
r[block]={balls:(num(b.balls,0)|0)+1,well:(num(b.well,0)|0)+(wellGrade(grade)?1:0),perfect:(num(b.perfect,0)|0)+(grade==='perfect'?1:0)};
return r;
}
function pickLine(b){
if(!isObj(b)|| !(b.balls>0))return'Not tried yet.';
return b.well+' of '+b.balls+' hit well.';
}
function best(rec,current){
var r=isObj(rec)?rec:{},cur=BLOCK_OF[current]||'tap',order=['aim','swipe','tap'],top=null,topS= -1;
var share=function(k){var b=r[k];return isObj(b)&&b.balls>=2?b.well/b.balls: -1;};
order.forEach(function(k){var v=share(k);if(v>topS+1e-9||(Math.abs(v-topS)<1e-9&&v>=0&&k===cur)){top=k;topS=v;}});
return SCHEME[top&&topS>=0?top:cur];
}









var BACK_WORDS={start:'AGAIN FROM THE START',startAgain:'TAP AGAIN TO GO BACK',part:'REPEAT THIS PART',partAgain:'TAP AGAIN TO REPEAT IT',pick:'TRY THEM AGAIN'};
var BACK_BALL=['pressed','idle','fhNext','fhSaid','leftSaid','leftBall','swipeUp'];
function back(F,to){
var f=isObj(F)?F:{},blk=BLOCKS[to]?to:'start',n={},k;
var keep=function(o,not){var r={};if(isObj(o))for(var x in o)if(Object.prototype.hasOwnProperty.call(o,x)&&x!==not)r[x]=o[x];return r;};
if(blk==='start'){
n={phase:'play',six:false,ways:{},skip:{},tour:true};
}else{
for(k in f)if(Object.prototype.hasOwnProperty.call(f,k))n[k]=f[k];
BACK_BALL.forEach(function(x){delete n[x];});
n.phase='play';n.lesson=blk;n.left=0;
n.ways=keep(f.ways,blk);n.skip=keep(f.skip,blk);
}
n.from=f.from||'chase';
n.wayNotes=isObj(f.wayNotes)?f.wayNotes:{};
n.wayT=isObj(f.wayT)?f.wayT:{};
n.backs=(num(f.backs,0)|0)+1;
if(f.doneNoted)n.doneNoted=true;
if(f.tour)n.tour=true;
return n;
}

FF.BACK_WORDS=BACK_WORDS;FF.back=back;
FF.HOLD=HOLD;FF.holdRate=holdRate;FF.holdShot=holdShot;FF.holdPoint=holdPoint;
FF.point=point;FF.unpoint=unpoint;FF.pointOn=pointOn;
FF.ghost=ghost;FF.unghost=unghost;FF.ghostOn=ghostOn;FF.AIM_FIELD=AIM_FIELD;
FF.CHASE_FIRST=CHASE_FIRST;FF.FADE=FADE;FF.SWIPE=SWIPE;FF.AIM=AIM;FF.BLOCKS=BLOCKS;FF.SCHEME=SCHEME;FF.BLOCK_OF=BLOCK_OF;
FF.LESSON_TARGET=LESSON_TARGET;FF.LESSON_WICKETS=LESSON_WICKETS;
FF.blockStep=blockStep;FF.chaseStep=chaseStep;FF.lessonSafe=lessonSafe;FF.WAY_ORDER=WAY_ORDER;FF.nextWay=nextWay;
FF.wellGrade=wellGrade;FF.tally=tally;FF.pickLine=pickLine;FF.best=best;
FF.STEPS=STEPS;FF.OVER2=OVER2;FF.SAFE_BALLS=SAFE_BALLS;FF.LOFT_MUL=LOFT_MUL;FF.MAX_WORDS=MAX_WORDS;FF.CONTROLS=CONTROLS;
FF.SKIP_NOTE=SKIP_NOTE;FF.ADV_NOTE=ADV_NOTE;FF.PARTS=PARTS;FF.partOf=partOf;
FF.step=step;FF.over2=over2;FF.safe=safe;FF.say=say;FF.missWords=missWords;FF.words=words;FF.controls=controls;
FF.count=count;FF.answered=answered;
})(typeof window!=='undefined'?window:globalThis);
