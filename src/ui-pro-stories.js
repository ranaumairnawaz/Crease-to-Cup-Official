






































(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,append=K.append,icon=K.icon,btn=K.btn,tap=K.tap,label=K.label,esc=K.esc,upper=K.upper,str=K.str;
var num=K.num,isNum=K.isNum,arr=K.arr,clamp=K.clamp,fmtInt=K.fmtInt,plural=K.plural,later=K.later;
var SU={};

function pron(t,who){return TC.Pron?TC.Pron.fill(t,who):t;}


var SK=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
K.ICONS.rival=K.svg('<path d="M4 20L13.5 10.5M13.5 10.5l2-5 3.2-1.8-1.8 3.2-5 2M20 20l-9.5-9.5M10.5 10.5l-2-5L5.3 3.7l1.8 3.2 5 2"'+SK+' stroke-width="2.2"/>');
K.ICONS.cog=K.svg('<circle cx="12" cy="12" r="3.4"'+SK+' stroke-width="2.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M5.5 18.5l1.9-1.9M16.6 7.4l1.9-1.9"'+SK+' stroke-width="2.4"/>');
K.ICONS.flag=K.svg('<path d="M5 21V3.5"'+SK+' stroke-width="2.4"/><path d="M5.5 4h12.5l-2.6 4.2L18 12.5H5.5z"/>');
K.ICONS.share=K.svg('<circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.5" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="M8.3 10.8l7-4M8.3 13.2l7 4"'+SK+' stroke-width="2"/>');
K.ICONS.timeline=K.svg('<path d="M6 3v18"'+SK+' stroke-width="2.4"/><circle cx="6" cy="6.5" r="2.4"/><circle cx="6" cy="17.5" r="2.4"/><path d="M10.5 6.5h9M10.5 12h6M10.5 17.5h8"'+SK+' stroke-width="2.2"/>');
K.ICONS.phone=K.svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.4"'+SK+' stroke-width="2.2"/><path d="M10.5 18.2h3"'+SK+' stroke-width="2.2"/>');


function St(){return TC.ProStories||null;}
function Pro(){return TC.Pro||null;}
function PD(){return TC.ProData||{};}
function S(){return K.state();}
function stories(fn,args,d){
var M=St();
if(!M||typeof M[fn]!=='function')return d;
try{return M[fn].apply(M,args||[]);}catch(e){if(window.console)console.warn('[TC.ProStoriesUI] '+fn,e);return d;}
}
function sfx(name,o){try{if(TC.Audio&&TC.Audio.play&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,o);}catch(e){}}
function sfxAny(list,o){for(var i=0;i<list.length;i++){if(TC.Audio&&TC.Audio.has&&TC.Audio.has(list[i])){sfx(list[i],o);return list[i];}}return null;}

function haptic(ms){try{if(TC.Input&&typeof TC.Input.vibrate==='function')TC.Input.vibrate(ms);}catch(e){}}
function rm(){return K.reducedMotion();}
function nationKit(code){
var n=PD().nation?PD().nation(code):null,k=n&&n.kit?n.kit:{shirt:'#1E3563',trousers:'#F4ECD8',accent:'#3FD0E8'};
return withDesign({shirt:k.shirt,trousers:k.trousers||'#F4ECD8',accent:k.accent,helmet:k.helmet||k.shirt,cap:k.cap||k.helmet||k.shirt},k);
}

function withDesign(o,k){if(k&&k.design){o.design=k.design;if(k.trim)o.trim=k.trim;}return o;}

function testWhites(code){
var nk=nationKit(code),W=TC.Kits;
try{if(W&&W.whites)return W.whites({ref:'nat:'+code,kit:nk});}catch(e){}
return{shirt:'#F4F1E6',trousers:'#F4F1E6',accent:'#E3DCC8',helmet:nk.helmet,cap:nk.cap};
}
function teamKit(ref,p){
var P=Pro(),info=null;
try{info=P&&typeof P.teamInfo==='function'?P.teamInfo(ref,p):null;}catch(e){info=null;}
var k=info&&info.kit?info.kit:null;
return k?withDesign({shirt:k.shirt,trousers:k.trousers||'#F4ECD8',accent:k.accent,helmet:k.helmet||k.shirt,cap:k.cap||k.helmet||k.shirt},k):nationKit(p&&p.nation);
}


function portrait(look,kit,cls,opts){
opts=opts||{};
var C=TC.Characters,G=TC.Game,url='';
if(look&&C&&typeof C.renderPortrait==='function'&&G&&typeof G.world==='function'){
try{
var w=G.world(),R=w&&w.renderer,a=typeof G.characterLook==='function'?G.characterLook(look):look;
if(opts.headwear==='cap'&&a){a=JSON.parse(JSON.stringify(a));delete a.hatColor;}
var dpr=clamp(window.devicePixelRatio||1,1,3);
if(R)url=C.renderPortrait(R,a,{size:Math.min(512,Math.round((opts.size||160)*Math.max(1,dpr/2))),kit:kit,role:'fielder',
headwear:opts.headwear||'none',zoomOut:1.1,headroom:0.03,expression:opts.expression||null})||'';
}catch(e){url='';}
}
if(url)return h('img','pui-portrait '+(cls||''),{alt:'',draggable:'false',src:url});
return K.portraitImg(look,kit,cls,null,true);
}
function worldLook(id){
var W=TC.World;
try{var v=W&&W.isActive&&W.isActive()?W.player(id):null;return v?v.look:null;}catch(e){return null;}
}
function surnameSort(a,b){var x=str(a.name).split(' ').pop(),y=str(b.name).split(' ').pop();return x<y? -1:x>y?1:0;}









var GATE=380,SHIELD=400;
var M={el:null,beats:null,i: -1,t:0,onDone:null,timers:[],real:false,lock:false,hold:false,gate:0};
function layerEl(){
var root=document.getElementById('ui-root')||document.body;
var el=h('div','pst-moment',{role:'dialog','aria-modal':'true','aria-label':'Selection moment'});
root.appendChild(el);
return el;
}
function clearTimers(){M.timers.forEach(function(t){clearTimeout(t);});M.timers=[];}
function after(ms,fn){var t=setTimeout(function(){try{fn();}catch(e){if(window.console)console.error(e);}},rm()&& !M.real?Math.min(ms,120):ms);M.timers.push(t);return t;}
function endMoment(){
clearTimers();
var el=M.el,cb=M.onDone;
M.el=null;M.beats=null;M.i= -1;M.onDone=null;M.real=false;M.lock=false;M.hold=false;
if(el){
if(el.__ax){el.setAttribute('aria-hidden','true');el.__ax.close();}
el.classList.add('is-out','is-shield');
setTimeout(function(){el.classList.remove('is-shield');if(el.parentNode)el.parentNode.removeChild(el);},SHIELD);
}
if(typeof cb==='function'){try{cb();}catch(e){if(window.console)console.error(e);}}
}

function retireBeats(stage){
[].slice.call(stage.children).forEach(function(old){
if(old.classList.contains('is-leaving'))return;
old.classList.add('is-leaving');
old.setAttribute('aria-hidden','true');
setTimeout(function(){if(old.parentNode)old.parentNode.removeChild(old);},rm()?0:280);
});
}

function tapBeat(layer){
if(!M.el||(layer&&M.el!==layer))return;
if(Date.now()-M.gate<GATE)return;
nextBeat();
}
function nextBeat(){
if(!M.el|| !M.beats)return;
M.gate=Date.now();

var cur=M.beats[M.i],curEl=M.el.querySelector('.pst-stage > .pst-beat:not(.is-leaving)');
if(cur&&typeof cur.intercept==='function'&&curEl){var took=false;try{took=cur.intercept(curEl)===true;}catch(e){took=false;}if(took)return;}
clearTimers();
M.i++;
if(M.i>=M.beats.length){endMoment();return;}
var beat=M.beats[M.i],stage=M.el.querySelector('.pst-stage');
retireBeats(stage);
var node=beat.build();
node.classList.add('pst-beat');
stage.appendChild(node);
void node.offsetWidth;
node.classList.add('is-in');
M.el.setAttribute('data-beat',beat.id||String(M.i));
var nxt=M.el.querySelector('.pst-next');
if(nxt)K.setText(nxt.querySelector('span'),beat.next||(M.i===M.beats.length-1?'CONTINUE':'NEXT'));
if(typeof beat.enter==='function')beat.enter(node);
if(beat.auto&& !M.hold)after(beat.auto,nextBeat);
}


var WAIT={t:0,done:null};
function formUp(){try{return!!(TC.ProFormUI&&typeof TC.ProFormUI.isPlaying==='function'&&TC.ProFormUI.isPlaying());}catch(e){return false;}}


function playMoment(cls,beats,onDone,o){
o=o||{};
clearTimeout(WAIT.t);WAIT.t=0;WAIT.done=null;
if(formUp()){WAIT.done=onDone||null;WAIT.t=setTimeout(function(){WAIT.t=0;WAIT.done=null;playMoment(cls,beats,onDone,o);},200);return;}
if(M.el)endMoment();
M.el=layerEl();
M.el.className='pst-moment '+(cls||'');
if(o.label)M.el.setAttribute('aria-label',o.label);
M.beats=beats;M.i= -1;M.onDone=onDone||null;M.real= !!o.real;M.lock= !!o.lock;M.hold=false;

var layer=M.el;
var skip=o.lock?null:btn('btn-secondary btn-sm pst-skip',[h('span',null,{text:'SKIP'}),icon('skip')],function(){if(M.el===layer)endMoment();},{label:'Skip this moment',fid:'moment-skip'});
var next=btn('btn-primary pst-next',[h('span',null,{text:'NEXT'}),icon('next')],function(){tapBeat(layer);},{fid:'moment-next'});
next.setAttribute('data-primary','');
append(M.el,[h('div','pst-bg',{'aria-hidden':'true'})].concat(arr(o.decor),[h('div','pst-stage'),h('div','pst-ctl',null,[skip,next])]));
M.el.addEventListener('click',function(ev){
if(ev.target.closest&&ev.target.closest('button'))return;
tapBeat(layer);
});
void M.el.offsetWidth;
M.el.classList.add('is-in');

if(TC.A11y&&typeof TC.A11y.dialog==='function'){try{M.el.__ax=TC.A11y.dialog(M.el,{focus:next});}catch(eA){}}
nextBeat();
try{if(TC.Input&&TC.Input.enableBackTrap)TC.Input.enableBackTrap(true);}catch(e){}
}

function nightUp(){try{return!!((TC.AuctionNightUI&&TC.AuctionNightUI.isPlaying())||(TC.DraftNightUI&&TC.DraftNightUI.isPlaying()));}catch(e){return false;}}
SU.isPlaying=function(){return!!M.el||nightUp();};

SU.busy=function(){return!!M.el|| !!WAIT.t||nightUp();};
SU.skip=function(force){
if(nightUp()){var NU=TC.DraftNightUI&&TC.DraftNightUI.isPlaying()?TC.DraftNightUI:TC.AuctionNightUI;if(force)NU.stop();else NU.backFirst();return true;}
if(WAIT.t){clearTimeout(WAIT.t);WAIT.t=0;var d=WAIT.done;WAIT.done=null;if(typeof d==='function'){try{d();}catch(e){if(window.console)console.error(e);}}return true;}

if(M.el&&M.lock&& !force){tapBeat();return true;}
if(M.el){endMoment();return true;}
return false;
};


var SELECTORS=['Dennis Plumridge','Marjorie Kettle','Hennie Swanepoel','Ravi Bhatnagar','Gwen Underhill','Barry Fenwick','Sipho Nkwane','Colin Tapp'];
var MSG={

club:['\u201cSchool is done. Saturdays are ours now. Nets on Tuesday and Thursday at six.\u201d',
'\u201cWe watched you at school and think you are ready for senior cricket. Bring your own lunch.\u201d',
'\u201cSenior cricket from Saturday. Same ball, same pitch, a lot more shouting from the boundary.\u201d'],
domestic:['\u201cWe have been watching. Mostly the scoreboard. Bring your own lunch on Saturday.\u201d','\u201cYou are in. The kit is in a bag by the door. It is the bag that says KIT.\u201d',
'\u201cYou are in the province\'s side for Saturday. Meet at the ground at eight. The captain will brief you.\u201d','\u201cThe province wants you. The first match is away, so the bus leaves early. Do not be the one we wait for.\u201d','\u201cYou are picked for the province. Your whites are washed and your cap is in the bag. Welcome.\u201d'],

move:['\u201cNew province, new tracksuit. Hand the old one in. It is not a souvenir.\u201d','\u201cWe watched you score against us. We would rather you did it for us. Sign here.\u201d'],

franchise:['\u201cThe franchise would like you. The franchise would also like you to sign here, here and here.\u201d',
'\u201cWelcome to the side. Pre-season starts on Monday. The fitness test is on Tuesday, so enjoy Monday.\u201d',
'\u201cYour shirt has your name on the back. We checked the spelling twice. Welcome.\u201d',
'\u201cSix weeks, fourteen matches, three cities. Pack light and bring your own pillow.\u201d',
'\u201cWe picked you to win us matches, not to sell shirts. The shirts are a bonus.\u201d'],
national:['\u201cCongratulations. You have been selected. Please do not tell anyone until we tell everyone.\u201d','\u201cThe panel met. The panel agreed. The panel then had a biscuit. Welcome.\u201d',
'\u201cGood news: pack for two weeks. Bad news: we have not booked the hotel yet.\u201d',

'\u201cYou are in the squad. The kit comes on Thursday. Check the name on the back before you wear it.\u201d','\u201cYou have been picked for your country. Your phone will ring a lot today. Most of it will be family.\u201d','\u201cThe panel picked you. Meet at the airport at seven. Bring your passport, not a photo of it.\u201d','\u201cYou made the squad. The training camp starts on Monday. Bring two pairs of boots.\u201d','\u201cWe have picked you for the national side. Enjoy today. Tomorrow we start work.\u201d','\u201cYour name was on every list in the room. Well done. The team bus leaves at eight.\u201d','\u201cCongratulations on your selection. The team manager will call tonight about flights and kit.\u201d'],
test:['\u201cWhites. Bring whites. Proper ones. The panel saw your club whites. We are still talking about it.\u201d','\u201cFive days. Red ball. Your country. Try to enjoy it, and do not lose the cap.\u201d',
'\u201cYou are in the Test squad. The match starts on Thursday. Be at the ground on Tuesday for nets.\u201d','\u201cTest squad. Five days, two innings each. Bring whites, a jumper and something to read in the rain breaks.\u201d','\u201cThe panel wants you in the Test side. The cap is presented on the first morning. Do not be late for it.\u201d'],

recall:['\u201cWe never stopped believing in you. We just stopped picking you. Until now.\u201d',
'\u201cYou did what we asked. You are back in the squad. Keep doing it.\u201d',
'\u201cYour numbers in the domestic game were hard to ignore. We have stopped ignoring them.\u201d',
'\u201cWe left you out to see who else could do the job. Nobody did it better. Welcome back.\u201d',
'\u201cYou are back. Same squad, same tracksuit, same seat on the bus if nobody has taken it.\u201d'],
wc:['\u201cThe World Cup. Fifteen names. Yours is one of them. Practise your walk to the crease.\u201d',
'\u201cWorld Cup squad. You are in it. The whole country will watch, so the whole country will have an opinion.\u201d',
'\u201cFifteen players for the World Cup, and you are one. Pack for six weeks.\u201d',
'\u201cYou are going to the World Cup. Your family will want tickets. Tell them the allocation is small.\u201d',
'\u201cThe World Cup squad is picked and you are in it. Win one match for us and they will remember your name.\u201d'],

fc:['\u201cThe four-day side. Whites, a lunch break and a tea break. Bring a book for the rain.\u201d','\u201cPicked for the long game. Ninety overs a day, one sandwich. Pace yourself.\u201d',
'\u201cA first-class cap. It is a cap. It is also four days of standing at fine leg.\u201d'],

a:['\u201cThe A side. Do well here and the next phone call is the other one.\u201d','\u201cYou are on the A tour. The A stands for \u2018almost\u2019. Nobody here says that out loud.\u201d',
'\u201cPack for four matches. Three one-dayers and a long one. The long one is where we find things out.\u201d'],

aback:['\u201cGo on the A tour, get some runs, come back. It is not a punishment. Runs there are the way back in.\u201d',
'\u201cThe selectors read every A-tour scorecard. Make yours worth reading.\u201d',
'\u201cYou are on the A tour. Think of it as the road back, not a step down.\u201d',
'\u201cFour matches with the A side. Do well and your name comes up at the next selection meeting.\u201d'],
atest:['\u201cThe Test selectors want four-day cricket first. The A tour has a four-day game. We booked you a seat.\u201d',
'\u201cBefore a Test cap, we want to see you in four-day cricket. The A tour gives you that.\u201d',
'\u201cThe Test panel likes your white-ball numbers. They want red-ball numbers too. The A tour has a four-day match.\u201d',
'\u201cLong cricket first. Do well in the A tour\u2019s four-day game and the Test selectors will notice.\u201d'],
fast:['\u201cWe do not usually ring sixteen-year-olds. We rang you twice. Your mother answered the first time.\u201d','\u201cYour club season was hard to ignore. We stopped trying to ignore it.\u201d'],
draft:['\u201cUncapped, and we picked you anyway. Somebody in the room said \u2018bold\u2019. Somebody else said \u2018correct\u2019.\u201d','\u201cWelcome to the draft class. You were not supposed to go this early. Your numbers were too good to wait.\u201d'],

u19:['\u201cYou are in the Under-19 squad. Training is Tuesday at five. Bring a water bottle with your name on it.\u201d',
'\u201cThe youth panel watched your last three matches. Two of us liked the batting. The third liked the hat. Welcome.\u201d',
'\u201cUnder-19s: your country\u2019s colours, a tracksuit that fits nobody, and a coach who calls everyone by their surname. Well done.\u201d'],
u19wc:['\u201cThe Under-19 World Cup squad. Fifteen names, and yours is one of them. Your passport is team property now.\u201d',
'\u201cA World Cup. A small one, with a small trophy, and the whole world watching who plays well in it. Pack sun cream and a spare cap.\u201d']
};
function pick(list,seed){return list[(K.hashStr(String(seed))>>>0)%list.length];}


function pickCall(list,seed,c,p,bank){
var n=c&&Number(c.n);
if(!(n>0)|| !p)return pick(list,seed);
return list[((K.hashStr(String(p.id)+':'+bank)>>>0)+n)%list.length];
}
function squadNames(p,c){
var P=Pro(),out=[],seen={};
var fmt=c.format==='TEST'?'TEST':c.format==='ODI'?'ODI':'T20';
try{
var t=P.squad(p,c.team||('nat:'+p.nation),{withPlayer:true,format:fmt});
(t&&t.players||[]).forEach(function(pl){if(!seen[pl.id]){seen[pl.id]=1;out.push({name:pl.name,you: !!pl.isPlayer,role:pl.role,id:pl.isPlayer?'@':pl.id});}});
}catch(e){}

var W=TC.World;
try{
var Wc=W&&W.isActive&&W.isActive()?W.current():null,pool=Wc&&Wc.nat&&Wc.nat[p.nation]?Wc.nat[p.nation].pool:[];
pool.forEach(function(id){if(out.length<15&& !seen[id]){var v=W.player(id);if(v&&v.status==='active'){seen[id]=1;out.push({name:v.name,you:false,role:v.role,id:id});}}});
}catch(e){}
if(!out.some(function(x){return x.you;}))out.push({name:p.name,you:true,role:p.role,id:'@'});


var fk=fmt==='TEST'?'Test':fmt==='ODI'?'ODI':'T20I',mine=p.intl&&p.intl.caps?p.intl.caps:{};
out.forEach(function(x){
if(x.you){x.newCap= !mine[fk];return;}
var v=null;
try{v=W&&W.player&&x.id?W.player(x.id):null;}catch(eV){v=null;}
x.newCap= !!(v&&v.caps&&typeof v.caps==='object'&& !v.caps[fk]);
});

if(out.every(function(x){return x.newCap;}))out.forEach(function(x){x.newCap=false;});
return out.sort(surnameSort);
}


function squadMoves(p,c,names){
var I=p&&p.intl;
if(!I||typeof I!=='object'|| !names.length||names.some(function(x){return!x.id;}))return null;
var fk=c.format==='TEST'?'TEST':c.format==='ODI'?'ODI':'T20',ids=names.map(function(x){return x.id;});
var L=I.lsq&&typeof I.lsq==='object'?I.lsq:(I.lsq={}),prev=typeof L[fk]==='string'&&L[fk]?L[fk].split(' '):null;
L[fk]=ids.join(' ');
if(!prev)return null;
var W=TC.World,nameOf=function(id){
if(id==='@')return p.name;
var v=null;
try{v=W&&W.player?W.player(id):null;}catch(e){v=null;}
return v&&v.name?v.name:'';
};
var ins=names.filter(function(x){return prev.indexOf(x.id)<0;}).map(function(x){return x.name;});
var outs=prev.filter(function(id){return ids.indexOf(id)<0;}).map(nameOf).filter(Boolean);
return{ins:ins,outs:outs,same: !ins.length&& !outs.length};
}
function movesText(mv){
if(!mv)return'';
if(mv.same)return'UNCHANGED FROM THE LAST SQUAD';
var few=function(l){var n=l.map(function(x){return upper(K.shortName(x));});return n.length>4?n.slice(0,3).join(', ')+' +'+(n.length-3):n.join(', ');};
return[mv.ins.length?'IN: '+few(mv.ins):'',mv.outs.length?'OUT: '+few(mv.outs):''].filter(Boolean).join(' · ');
}


function selectorFor(p,c,national){
var ch='';
try{ch=Pro()&&typeof Pro().chairman==='function'?Pro().chairman(p):'';}catch(e){ch='';}
if(national&&ch)return ch;
var L=SELECTORS.filter(function(n){return n!==ch;});
return pick(L.length?L:SELECTORS,p.id+c.id);
}

function dealLine(p,c,fast){
var PL=TC.ProLeagues,d=null,fr=p&&p.contracts?p.contracts.franchise:null;
var mine=fr&&fr.team===c.team?fr:null;
try{
if(PL&&typeof PL.deals==='function')[num(c.season,0),num(c.season,0)+1,num(p.season,0),num(p.season,0)+1].some(function(s){
if(!s)return false;
d=PL.deals(p,s).filter(function(x){return x&&x.team===c.team;})[0]||null;
return!!d;
});
}catch(e){d=null;}
var sal=d&&d.salary?d.salary:mine?num(mine.salary,0):0;
if(!sal)return'';
var money=function(n){try{return Pro()&&typeof Pro().money==='function'?Pro().money(n):'T$'+K.fmtInt(n);}catch(e){return'T$'+n;}};
var len=mine?Math.max(1,num(mine.length,1)):1,parts=[];
if((fast==='draft'||fast==='lgdraft')&&d&&d.pick)parts.push((d.band?upper(d.band)+' ROUND, ':'')+'PICK '+d.pick);
parts.push(upper(money(sal))+'\u00a0A SEASON');
parts.push(len+(len===1?'\u00a0SEASON':'\u00a0SEASONS'));
if(d&&d.weeksText)parts.push(upper(d.weeksText).replace(/ [\u2013-] /g,'\u00a0TO\u00a0'));
return parts.join(' · ');
}
function capSvg(color,accent){
return'<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M14 58 C14 22 40 6 62 6 C88 6 106 24 106 58 Z" fill="'+color+'" stroke="#0E1210" stroke-width="3"/>'+
'<path d="M8 60 C40 50 82 50 116 60 C112 72 70 74 60 72 C40 74 14 72 8 60 Z" fill="'+color+'" stroke="#0E1210" stroke-width="3"/>'+
'<path d="M30 30 C44 22 76 22 92 30" fill="none" stroke="'+accent+'" stroke-width="3" stroke-opacity=".8"/>'+
'<circle cx="62" cy="8" r="3.5" fill="'+accent+'" stroke="#0E1210" stroke-width="1.5"/>'+
'<path d="M54 36 l8 -8 8 8 -8 8z" fill="'+accent+'" stroke="#0E1210" stroke-width="1.5"/></svg>';
}
function countUp(el,to,ms){
var t0=Date.now(),from=Math.max(1,to-40);
if(rm()){K.setText(el,String(to));return;}
(function step(){
var k=Math.min(1,(Date.now()-t0)/ms),v=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));
K.setText(el,String(v));
if(k<1&&el.isConnected)K.raf(step);
})();
}
function fanfare(big){
if(sfxAny(big?['fanfare_big','fanfare']:['fanfare']))return;
sfx('reveal_legendary');
after(520,function(){sfx(big?'ovation':'crowd_cheer',{intensity:big?1:0.7});});
}


function aMoment(c,p,o,nat,selector,seed){
var A=c.a||{},oppN=c.opp&&PD().nation?PD().nation(c.opp):null,ak=nationKit(p.nation),beats=[];
var fmts=arr(A.formats).length?arr(A.formats):['TEST','ODI','ODI','ODI'];
var sub=A.why==='back'?'BACK TO THE A SIDE':A.why==='test'?'FOUR-DAY CRICKET FIRST':'AN A-SIDE CALL-UP';
var aName=upper(c.teamName||nat.name+' A'),oName=oppN?upper(oppN.name)+' A':'THEIR A SIDE';
beats.push({id:'a-msg',build:function(){
return h('div','pst-msg',null,[
h('div','pst-kicker',null,[icon('phone'),h('span',null,{text:aName+' · THE SELECTORS'})]),
h('div','pst-phone',null,[h('div','pst-phone-from',null,[h('b',null,{text:upper(selector)}),h('small',null,{text:aName})]),
h('p','pst-phone-text',{text:pick(A.why==='back'?MSG.aback:A.why==='test'?MSG.atest:MSG.a,seed)})]),
h('p','pst-sub',{text:sub})
]);
},enter:function(node){sfx('pa_chime');var t=node.querySelector('.pst-phone-text');if(t&& !rm())t.classList.add('is-typing');}});
beats.push({id:'a-tour',build:function(){
var list=h('ol','pst-squad-list pst-a-list'),n={};
fmts.forEach(function(f,i){
n[f]=(n[f]||0)+1;
var t=f==='TEST'?'FOUR-DAY GAME':f==='T20'?'T20':['1ST','2ND','3RD','4TH'][n[f]-1]+' ONE-DAYER';
list.appendChild(h('li','pst-squad-n',{style:{'--i':String(i)}},[h('span',null,{text:t})]));
});
return h('div','pst-squad pst-a-tour',null,[
h('div','pst-kicker',null,[K.flag(p.nation,'pst-kflag'),h('span',null,{text:aName+' v '+oName})]),
h('p','pst-squad-h',{text:A.home===false&&oppN?'ON TOUR IN '+upper(oppN.name):'AT HOME'}),list
]);
},enter:function(){sfx('card_sweep');}});
beats.push({id:'kit',build:function(){
var face=portrait(K.lookOf(p),ak,'pst-face-img',{size:200,expression:'smug'});
return h('div','pst-reveal pst-reveal--national pst-reveal--a',{style:{'--kit':ak.shirt,'--kit2':ak.accent}},[
h('div','pst-flagbig',null,K.flag(p.nation,'pst-flag')),
h('div','pst-face',null,[face]),
h('div','pst-title',null,[h('small',null,{text:'THE A SIDE'}),h('b','tc-fit',null,K.nameEl('span',null,upper(p.name))),
h('span',null,{text:aName+' · v '+oName})])
]);
},enter:function(){sfx('level_up');haptic(30);}});
if(o.short&&beats.length>1)beats=beats.slice(-1);
playMoment('pst-moment--national pst-moment--a',beats,o.onDone);
}


SU.callup=function(c,p,o){
o=o||{};
if(!c|| !p){if(o.onDone)o.onDone();return;}
if(c.firstTest){firstTestMoment(c,p,o);return;}





if(c.level==='franchise'&&(c.fast==='draft'||c.fast==='auction')&&o.night!==false&&TC.AuctionNight&&TC.AuctionNightUI){
var night=null,PLm=TC.ProLeagues,nid=null;
try{
if(c.fast==='auction'&&PLm&&typeof PLm.nights==='function'){
PLm.nights(p).forEach(function(n){if(!nid&&n.sold&&n.team===c.team&&(!c.lg||n.lg===c.lg))nid=n.id;});
if(nid){night=PLm.show(p,nid);PLm.seenNight(p,nid);}
}
if(!night)night=TC.AuctionNight.fromPro(p,c);
}catch(eN){night=null;}
if(night&&TC.AuctionNightUI.play(night,{player:p,onDone:function(){SU.callup(c,p,{short:true,night:false,onDone:o.onDone});}}))return;
}



var lvl=c.level,test=c.format==='TEST',wc= /world cup/i.test(str(c.squad))&& !/qualifier/i.test(str(c.squad)),recall=lvl==='national'&&c.recall===true;
var fc=c.format==='FC';
var nat=K.nationOf(p.nation),kit=lvl==='national'?(test?testWhites(p.nation):nationKit(p.nation)):teamKit(c.team,p);
var selector=selectorFor(p,c,lvl==='national'),seed=p.id+':'+c.id;
var host=c.host&&PD().nation?PD().nation(c.host):null;
var beats=[];


if(lvl==='A'){aMoment(c,p,o,nat,selector,seed);return;}

if(lvl==='u19'){u19Card(c,p,o,seed);return;}

if(lvl==='club'){clubCard(c,p,o,kit,seed);return;}
var scale=lvl==='domestic'?'small':lvl==='franchise'?'signed':test?'test':'national';
var fast=c.fast==='prodigy'||c.fast==='draft'||c.fast==='auction'||c.fast==='lgdraft'?c.fast:null;

var message=function(){
var bank=test?'test':wc?'wc':recall?'recall':lvl==='national'?'national':lvl==='franchise'?'franchise':'domestic';
var text=pickCall(MSG[bank],seed,c,p,bank);
var node=h('div','pst-msg',null,[
h('div','pst-kicker',null,[icon('phone'),h('span',null,{text:lvl==='national'?'CHAIRMAN OF SELECTORS':lvl==='franchise'?'THE FRANCHISE':'THE PROVINCE'})]),
h('div','pst-phone',null,[h('div','pst-phone-from',null,[h('b',null,{text:upper(selector)}),h('small',null,{text:upper(c.teamName||'')})]),
h('p','pst-phone-text',{text:text})]),
h('p','pst-sub',{text:recall?'RECALLED':test?'A TEST CALL-UP':wc?'A WORLD CUP CALL-UP':'A NATIONAL CALL-UP'})
]);
return node;
};


var sqNames=lvl==='national'?squadNames(p,c):[],sqMoves=null;
try{sqMoves=lvl==='national'?squadMoves(p,c,sqNames):null;}catch(eM){sqMoves=null;}
var squad=function(){
var names=sqNames,list=h('ol','pst-squad-list'),anyNew=false;
names.forEach(function(x,i){
if(x.newCap)anyNew=true;
list.appendChild(h('li','pst-squad-n'+(x.you?' is-you':'')+(x.newCap?' is-new':''),{style:{'--i':String(i)}},[K.fitName(null,upper(K.shortName(x.name))+(x.newCap?'*':''))]));
});
var mt=movesText(sqMoves);
return h('div','pst-squad',null,[
h('div','pst-kicker',null,[K.flag(p.nation,'pst-kflag'),h('span',null,{text:upper(c.squad||(nat.name+' squad'))})]),
h('p','pst-squad-h',{text:test?'THE TEST SQUAD':wc?'THE WORLD CUP SQUAD':'THE SQUAD'}),list,
anyNew||mt?h('p','pst-squad-foot num',null,[anyNew?h('span','pst-squad-key',{text:'* UNCAPPED'}):null,mt?h('span','pst-squad-io',{text:mt}):null]):null
]);
};
var reveal=function(){
var face=portrait(K.lookOf(p),kit,'pst-face-img',{headwear:test?'cap':'none',size:200,expression:'smug'});
return h('div','pst-reveal pst-reveal--'+scale,{style:{'--kit':kit.shirt,'--kit2':kit.accent}},[
h('div','pst-flagbig',null,lvl==='franchise'&&host?K.flag(host.code,'pst-flag'):lvl==='national'?K.flag(p.nation,'pst-flag'):K.crest({name:c.teamName,short:c.teamName?c.teamName.split(' ').map(function(w){return w.charAt(0);}).join('').slice(0,3):'',kit:kit},'pst-crest')),
h('div','pst-face',null,[face]),
h('div','pst-title',null,[
h('small',null,{text:lvl==='franchise'?(fast==='draft'?'DRAFTED, UNCAPPED':fast==='auction'?'SOLD AT AUCTION':fast==='lgdraft'?'PICKED IN THE DRAFT':'SIGNED'):lvl==='domestic'?'CALLED UP':recall?'BACK IN THE SQUAD':test?'TEST CRICKETER':'INTERNATIONAL'}),
h('b','tc-fit',null,K.nameEl('span',null,upper(p.name))),
h('span',null,{text:upper(c.teamName||'')+(lvl==='franchise'&&host?' · '+upper(host.name):'')})
])
]);
};
if(scale==='small'){
beats.push({id:'card',build:function(){
var face=portrait(K.lookOf(p),kit,'pst-face-img',{size:160});
return h('div','pst-card pst-card--small',{style:{'--kit':kit.shirt,'--kit2':kit.accent}},[
h('div','pst-kicker',null,[icon(c.move?'contract':'up'),h('span',null,{text:fc?'FIRST-CLASS CAP':c.move?'SIGNED':fast?'FAST-TRACKED · AGE '+num(p.age,16):'CALLED UP'})]),
h('div','pst-card-row',null,[h('div','pst-face pst-face--sm',null,face),h('div','pst-card-txt',null,[h('b',null,{text:upper(c.teamName||'')}),
h('span',null,{text:fast?'Straight from club cricket':(fc?(TC.ProData&&typeof TC.ProData.fcNames==='function'?TC.ProData.fcNames(p.nation,p.g==='f'?'f':'m').name:(nat.name||'')+' First-Class Championship')+(c.capNumber?' · CAP #'+c.capNumber:''):(nat.name||'')+' T20 Championship')}),
h('p',null,{text:pick(fc?MSG.fc:c.move?MSG.move:fast?MSG.fast:MSG.domestic,seed)})])])
]);
},enter:function(){sfx('pa_chime');after(420,function(){sfx('level_up');haptic(30);});}});
}else if(scale==='signed'){
beats.push({id:'signed',build:function(){
var sid=String(c.team).split(':')[1],fr=PD().leagueSide?PD().leagueSide(sid):null;
if(!fr&&PD().franchise)fr=PD().franchise(sid);

var lgOf=function(id){var L=null;try{L=PD().franchiseLeague?PD().franchiseLeague(id):null;}catch(eL){L=null;}return L&&L.sides?L:null;};
var lgN=c.lgName||(c.lg&&lgOf(c.lg)?lgOf(c.lg).name:'')||(lgOf('tpl')?lgOf('tpl').name:'The Premier T20 League');
var dl='';
try{dl=dealLine(p,c,fast);}catch(eD){dl='';}
var kick=fast==='draft'?'THE TPL DRAFT · AN UNCAPPED PICK':fast==='auction'?upper(lgN)+' · SOLD AT AUCTION':fast==='lgdraft'?upper(lgN)+' · PICKED IN THE DRAFT':upper(lgN);
return h('div','pst-signed',{style:{'--kit':kit.shirt,'--kit2':kit.accent}},[
h('div','pst-kicker',null,[icon('contract'),h('span',null,{text:kick})]),
h('div','pst-contract',null,[K.crest({name:c.teamName,short:fr?fr.short:'',kit:kit,ref:c.team},'pst-crest'),
h('b','pst-contract-team',{text:upper(c.teamName||'')}),
host?h('div','pst-host',null,[K.flag(host.code,'pst-host-flag'),h('span',null,{text:'PLAYS IN '+upper(host.name)+(fr&&fr.city?' · '+upper(fr.city):'')})]):null,
dl?h('p','pst-contract-deal num',{text:dl}):null,
h('p','pst-contract-l',{text:pick(fast==='draft'?MSG.draft:MSG.franchise,seed)}),
h('div','pst-stamp',{'aria-hidden':'true'},h('span',null,{text:fast==='draft'?'DRAFTED':fast==='auction'?'SOLD':fast==='lgdraft'?'PICKED':'SIGNED'}))])
]);
},enter:function(node){sfx('card_sweep');after(650,function(){node.classList.add('is-stamped');sfx('stumps');haptic(40);});}});
beats.push({id:'kit',build:reveal,enter:function(){fanfare(false);haptic(30);}});
}else{
beats.push({id:'msg',build:message,enter:function(node){sfx('pa_chime');var t=node.querySelector('.pst-phone-text');if(t&& !rm()){t.classList.add('is-typing');}}});
beats.push({id:'squad',build:squad,enter:function(node){
sfx('card_sweep');
var you=node.querySelector('.pst-squad-n.is-you');
after(900+60*node.querySelectorAll('.pst-squad-n').length,function(){if(you){you.classList.add('is-lit');sfx('reveal_epic');haptic(35);}});
}});
if(test){
beats.push({id:'cap',build:function(){
var nk=nationKit(p.nation),n=c.capNumber||'';
return h('div','pst-cap',null,[
h('div','pst-kicker',null,[K.flag(p.nation,'pst-kflag'),h('span',null,{text:upper(nat.name)+' · TEST CRICKET'})]),
h('div','pst-capsvg',{html:capSvg(nk.cap||nk.shirt,nk.accent)}),
h('div','pst-capno',null,[h('small',null,{text:'TEST CAP'}),h('b','num',null,['#',h('span','pst-capn',{text:String(n)})])]),
h('p','pst-sub',{text:'If you play. The cap is presented on the morning of the match. It will be slightly too big.'})
]);
},enter:function(node){sfx('reveal_legendary');haptic(45);var e=node.querySelector('.pst-capn');if(e&&c.capNumber)countUp(e,c.capNumber,1100);}});
}
beats.push({id:'kit',build:reveal,enter:function(){fanfare(test||c.firstEver);haptic([30,60,40]);}});
}



if(c.rp&& !o.short&&lvl==='national')beats=beats.filter(function(b){return b.id==='squad';});
if(o.short&&beats.length>1)beats=beats.slice(-1);

var xb=null;
try{xb=TC.ProXroadsUI&&typeof TC.ProXroadsUI.callupBeat==='function'?TC.ProXroadsUI.callupBeat(c,p):null;}catch(eX){xb=null;}
if(xb)beats.unshift(xb);
playMoment('pst-moment--'+scale,beats,o.onDone);
};





function schoolLine(p){
var L=p&&p.stats&&p.stats.lines,m=0,runs=0,wk=0;
if(!L||typeof L!=='object')return'';
Object.keys(L).forEach(function(k){
if(k.split('|')[1]!=='school')return;
var x=L[k]||{};
m+=num(x.m,0);runs+=num(x.bat&&x.bat.runs,0);wk+=num(x.bowl&&x.bowl.wkts,0);
});
if(!m)return'';
return'AT SCHOOL: '+m+(m===1?' MATCH':' MATCHES')+' · '+K.fmtInt(runs)+(runs===1?' RUN':' RUNS')+' · '+wk+(wk===1?' WICKET':' WICKETS');
}
function clubCard(c,p,o,kit,seed){
var town='';
try{var ti=Pro().teamInfo(c.team,p);town=ti&&(ti.city||ti.town)?ti.city||ti.town:'';}catch(e){town='';}
var rec=schoolLine(p);
playMoment('pst-moment--small pst-moment--club',[{id:'club',build:function(){
var face=portrait(K.lookOf(p),kit,'pst-face-img',{size:160,expression:'smug'});
return h('div','pst-card pst-card--small pst-card--club',{style:{'--kit':kit.shirt,'--kit2':kit.accent}},[
h('div','pst-kicker',null,[icon('up'),h('span',null,{text:'SCHOOL\u2019S OUT · YOUR FIRST CLUB'})]),
h('div','pst-card-row',null,[h('div','pst-face pst-face--sm',null,face),h('div','pst-card-txt',null,[
h('b',null,{text:upper(c.teamName||'')}),
h('span',null,{text:'Club cricket'+(town?' · '+town:'')}),
rec?h('small','pst-card-rec num',{text:rec}):null,
h('p',null,{text:pick(MSG.club,seed)})])])
]);
},enter:function(){sfx('pa_chime');after(420,function(){sfx('level_up');haptic(30);});}}],o.onDone,{label:'Your first club'});
}






var CENTRAL_SAY=[
'\u201c{n} names this year. Every one of them earned a place on this list.\u201d',
'\u201cFitness first, then runs and wickets. Everyone on this list knows what we want.\u201d',
'\u201cA new name or two this year. They are here on merit, and they stay here on form.\u201d'
];
function centralList(p){
var by={},order=[],fmts=['T20','ODI'];
var nt=null;
try{nt=PD().nation?PD().nation(p.nation):null;}catch(e){nt=null;}
if((p.intl&&p.intl.caps&&p.intl.caps.Test)||(nt&&nt.testNation))fmts.push('TEST');
fmts.forEach(function(f){
var names=[];
try{names=squadNames(p,{format:f,team:'nat:'+p.nation});}catch(e){names=[];}
names.forEach(function(x){
var key=x.you?'@':x.id||x.name;
if(!by[key]){by[key]={name:x.name,you: !!x.you,cap:false};order.push(key);}
if(!x.newCap)by[key].cap=true;
});
});
var rows=order.map(function(k){return by[k];});
var you=rows.filter(function(x){return x.you;})[0];
if(you)you.cap=true;
var main=rows.filter(function(x){return x.cap;}),dev=rows.filter(function(x){return!x.cap;});
var keepYou=function(list,n){var l=list.slice(0,n);if(you&&list.indexOf(you)>=n){l.pop();l.push(you);}return l;};
main=keepYou(main,16).sort(surnameSort);
dev=dev.slice(0,4).sort(surnameSort);
return{main:main,dev:dev,n:main.length+dev.length};
}
SU.centralList=centralList;

SU.central=function(p,o){
o=o||{};
if(!p)return false;
var L=centralList(p),nat=K.nationOf(p.nation),seed=p.id+':central:'+p.season;
var chair='';
try{chair=Pro()&&typeof Pro().chairman==='function'?Pro().chairman(p):'';}catch(e){chair='';}
var money=function(n){try{return Pro()&&typeof Pro().money==='function'?Pro().money(n):'T$'+K.fmtInt(n);}catch(e){return'T$'+n;}};
var of=o.offer||null;
var grp=function(title,list){
if(!list.length)return null;
var ol=h('ol','pst-squad-list pst-central-list');
list.forEach(function(x,i){
ol.appendChild(h('li','pst-squad-n'+(x.you?' is-you is-new':''),{style:{'--i':String(i)}},[K.fitName(null,upper(K.shortName(x.name))+(x.you?'*':''))]));
});
return h('div','pst-central-grp',null,[h('p','pst-squad-h pst-central-h',{text:title}),ol]);
};
playMoment('pst-moment--central',[{id:'central',build:function(){
return h('div','pst-squad pst-central',null,[
h('div','pst-kicker',null,[K.flag(p.nation,'pst-kflag'),h('span',null,{text:upper(nat.name||'')+' · THE CENTRAL CONTRACTS'})]),
grp('THE BOARD\u2019S LIST · SEASON '+(num(p.season,0)+1),L.main),grp('DEVELOPMENT CONTRACTS',L.dev),
h('p','pst-squad-foot num',null,[h('span','pst-squad-key',{text:'* YOUR FIRST CENTRAL CONTRACT'}),
of&&of.salary?h('span','pst-squad-io',{text:'ON CONTRACTS: '+upper(money(of.salary))+' · ONE SEASON'}):null]),
h('div','pst-central-say',null,[h('p',null,{text:pick(CENTRAL_SAY,seed).replace('{n}',String(L.n))}),
h('small',null,{text:chair?upper(chair)+', CHAIRMAN OF SELECTORS':'THE CHAIRMAN OF SELECTORS'})])
]);
},enter:function(node){
sfx('card_sweep');
var you=node.querySelector('.pst-squad-n.is-you');
after(900,function(){if(you){you.classList.add('is-lit');sfx('reveal_epic');haptic(35);}});
}}],o.onDone,{label:'The central contracts'});
return true;
};

function u19Card(c,p,o,seed){
var kit=nationKit(p.nation),nat=K.nationOf(p.nation),ev=c.event||null,host=c.host&&PD().nation?PD().nation(c.host):null;
var opp=c.opp&&PD().nation?PD().nation(c.opp):null,wc=ev&&ev.id==='u19wc',q=ev&&ev.id==='u19q';
var what=wc?'UNDER-19 WORLD CUP'+(host?' · '+upper(host.name):''):q?'UNDER-19 WORLD CUP QUALIFIER'
:(c.format==='TEST'?'YOUTH TESTS':'YOUTH ODIs')+(opp?' v '+upper(opp.name):'');
playMoment('pst-moment--small pst-moment--u19',[{id:'u19',build:function(){
var face=portrait(K.lookOf(p),kit,'pst-face-img',{size:160,expression:'smug'});
return h('div','pst-card pst-card--small pst-card--u19',{style:{'--kit':kit.shirt,'--kit2':kit.accent}},[
h('div','pst-kicker',null,[K.flag(p.nation,'pst-kflag'),h('span',null,{text:c.firstEver?'UNDER-19 CALL-UP':wc?'WORLD CUP SQUAD':'UNDER-19 SQUAD'})]),
h('div','pst-card-row',null,[h('div','pst-face pst-face--sm',null,face),h('div','pst-card-txt',null,[
h('b',null,{text:upper(c.teamName||((nat&&nat.name)||'')+' U19')}),
h('span',null,{text:what}),
h('p',null,{text:pick(wc?MSG.u19wc:MSG.u19,seed)})])])
]);
},enter:function(){sfx('pa_chime');after(420,function(){sfx('level_up');haptic(30);});}}],o.onDone,{label:'Under-19 call-up'});
}







function ftOrdinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function ftCaps(c,p){
var P=Pro(),out=[],seen={},mineCap=c.notPicked?0:num(c.capNumber||(c.firstTest&&c.firstTest.cap),0);
try{
var t=P.squad(p,'nat:'+p.nation,{withPlayer: !c.notPicked,format:'TEST'});
(t&&t.players||[]).forEach(function(pl){if(!seen[pl.id]&&out.length<11&& !(c.notPicked&&pl.isPlayer)){seen[pl.id]=1;out.push({name:pl.name,you: !!pl.isPlayer});}});
}catch(e){}
if(!c.notPicked&& !out.some(function(x){return x.you;})){if(out.length>=11)out.pop();out.push({name:p.name,you:true});}
var me=out.filter(function(x){return x.you;})[0],rest=out.filter(function(x){return!x.you;}).sort(surnameSort),caps=[];
for(var n=1;n<=out.length;n++)caps.push(me&&n===clamp(mineCap||1,1,out.length)?me:rest.shift());
return caps.filter(Boolean);
}
function firstTestMoment(c,p,o){
var ft=c.firstTest||{},nat=K.nationOf(p.nation),nk=nationKit(p.nation),opp=ft.opp&&PD().nation?PD().nation(ft.opp):null;
var whites={shirt:'#F4F1E6',trousers:'#F4F1E6',accent:'#E3DCC8',helmet:nk.helmet,cap:nk.cap};
var nth=num(ft.n,0),watch= !!c.notPicked,capNo=watch?0:num(c.capNumber||ft.cap,0);
var beats=[];
beats.push({id:'ft-morning',auto:3400,build:function(){
return h('div','pst-ft',null,[
h('div','pst-kicker',null,[K.flag(p.nation,'pst-kflag'),h('span',null,{text:upper(nat.name)+' · TEST MATCH NO. 1'})]),
h('b','pst-ft-title',{'aria-label':'The first-ever Test'},[h('span',null,{text:'THE FIRST-EVER'}),h('span',null,{text:'TEST'})]),
h('div','pst-ft-vs',null,[K.flag(p.nation,'pst-ft-flag'),h('b',null,{text:upper(nat.short||nat.name)}),h('i',null,{text:'v'}),
h('b',null,{text:opp?upper(opp.short||opp.name):'TBC'}),opp?K.flag(opp.code,'pst-ft-flag'):null]),
h('p','pst-sub pst-ft-sub',{text:nth>1?(nth-1)+' NATIONS HAVE DONE THIS. TODAY, A '+upper(ftOrdinal(nth))+'.':'HISTORY STARTS AT HALF PAST TEN.'})
]);
},enter:function(){sfx('pa_chime');after(600,function(){sfx('crowd_cheer',{intensity:0.55});});haptic(25);}});
beats.push({id:'ft-caps',auto:4200,build:function(){
var caps=ftCaps(c,p),list=h('ol','pst-squad-list pst-ft-caps');
caps.forEach(function(x,i){
list.appendChild(h('li','pst-squad-n'+(x.you?' is-you':''),{style:{'--i':String(i)}},[h('span','pst-ft-no num',{text:'#'+(i+1)}),K.fitName(null,upper(K.shortName(x.name)))]));
});
return h('div','pst-squad pst-ft-capsbeat',null,[
h('div','pst-kicker',null,[K.flag(p.nation,'pst-kflag'),h('span',null,{text:'TEST CAPS 1 TO '+caps.length})]),
h('p','pst-squad-h',{text:watch?'THE FIRST ELEVEN':'CAPS ONE TO ELEVEN'}),list
]);
},enter:function(node){
sfx('card_sweep');
var you=node.querySelector('.pst-squad-n.is-you');
after(1100+60*node.querySelectorAll('.pst-squad-n').length,function(){if(you){you.classList.add('is-lit');sfx('reveal_epic');haptic(35);}});
}});
beats.push({id:'ft-walk',build:function(){
var face=portrait(K.lookOf(p),watch?nk:whites,'pst-face-img',{headwear:watch?'none':'cap',size:200,expression:'smug'});
return h('div','pst-reveal pst-reveal--test',{style:{'--kit':watch?nk.shirt:whites.shirt,'--kit2':nk.accent}},[
h('div','pst-flagbig',null,K.flag(p.nation,'pst-flag')),
h('div','pst-face',null,[face]),
h('div','pst-title',null,[
h('small',null,{text:watch?'IN THE STANDS':'TEST CRICKETER · CAP #'+capNo}),
h('b','tc-fit',null,K.nameEl('span',null,upper(p.name))),
h('span',null,{text:watch?'A FLAG, A SEAT, A FIRST TEST. NEXT TIME, THE MIDDLE.':'THE ANTHEM. THE HANDSHAKES. THE TOSS. THEN FIVE DAYS.'})
])
]);
},enter:function(){fanfare(true);haptic([30,60,40]);}});
playMoment('pst-moment--test pst-moment--first',beats,o.onDone,{lock:true,real:true,label:'The first-ever Test'});
}


var RI={el:null,t:0};


SU.rivalIntro=function(r){
if(!r)return;
var root=document.getElementById('ui-root')||document.body;
if(RI.el&&RI.el.parentNode)RI.el.parentNode.removeChild(RI.el);
clearTimeout(RI.t);
var look=r.look||worldLook(r.id);
var el=h('div','pst-rivalbar',{role:'status','aria-live':'polite'},[
h('div','pst-rivalbar-face',null,portrait(look,nationKit(r.nation||'NAM'),'pst-rivalbar-img',{size:96,expression:'smug'})),
h('div','pst-rivalbar-txt',null,[h('small',null,[icon('rival'),h('span',null,{text:(r.intro&&r.intro.title)||'THE RIVAL'})]),
h('b','tc-fit',null,K.nameEl('span',null,upper(r.name))),h('span',null,{text:r.intro?r.intro.line:''})])
]);
root.appendChild(el);
RI.el=el;
void el.offsetWidth;
el.classList.add('is-in');
sfx('callout');
RI.t=setTimeout(function(){el.classList.remove('is-in');el.classList.add('is-out');setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},400);},4200);
};


var TONE_LABEL={humble:'HUMBLE',confident:'CONFIDENT',deadpan:'DEADPAN',provocative:'PROVOCATIVE',silent:'NO COMMENT'};
var FX_LABEL={morale:'MORALE',fans:'FANS',team:'TEAM-MATES',selectors:'SELECTORS',lead:'CAPTAINCY',form:'FORM',heat:'RIVALRY'};
function fxChips(fx,mood){
var out=[];
['form','morale','fans','team','selectors','lead','heat'].forEach(function(k){
var v=Math.round(num(fx&&fx[k],0));
if(!v)return;
out.push(h('span','pst-fx '+(v>0?'is-up':'is-down')+(k==='heat'?' is-heat':''),{text:FX_LABEL[k]+' '+(v>0?'+':'\u2212')+Math.abs(v)}));
});

var mk=mood||(fx&&fx.mood)||null;
if(mk==='harder'||mk==='cooler')out.push(h('span','pst-fx is-heat '+(mk==='harder'?'is-up':'is-down'),{text:mk==='harder'?'YOUR RIVAL COMES HARDER':'YOUR RIVAL COOLS'}));
return out.length?h('div','pst-fxs',null,out):h('div','pst-fxs',null,h('span','pst-fx',{text:'NOTHING MUCH CHANGED'}));
}
function relMeters(p){
var s=p.stories||{},r=s.rel||{};
return h('div','pst-rel',null,['fans','team','selectors','morale','lead'].map(function(k){
var v=Math.round(num(r[k],50));
return h('div','pst-rel-row',null,[h('small',null,{text:FX_LABEL[k]}),K.meter(v/100,'pst-rel-m',FX_LABEL[k]),h('b','num',{text:String(v)})]);
}));
}







var STORY_HEAD={open:'A NEW STORY',on:'THE STORY SO FAR',end:'STORY OVER',fade:'STORY OVER'};
var PRESS_TITLE={room:'PRESS CONFERENCE',boundary:'ON THE BOUNDARY',doorstep:'A QUICK WORD',prefinal:'EVE OF THE FINAL'};
var PRESS_BOARDS=['CREASE','PIES','WILLOW & SONS','LEMONADE','GLASS','SIX & OUT'];
var MIC='<svg viewBox="0 0 20 40" aria-hidden="true"><rect x="5" y="2" width="10" height="15" rx="5" fill="#3A3F48" stroke="#0E1210" stroke-width="2"/><path d="M10 17v19M5 38h10" stroke="#0E1210" stroke-width="3" stroke-linecap="round"/><rect x="4" y="16" width="12" height="4" rx="1" fill="#E8323C"/></svg>';

var HAND_MIC='<svg viewBox="0 0 70 60" aria-hidden="true"><path d="M70 50 L40 34" stroke="#2A2E35" stroke-width="7" stroke-linecap="round"/><path d="M70 56 C58 56 52 50 50 44 L58 40 C62 44 66 46 70 46 Z" fill="#C98E6A" stroke="#0E1210" stroke-width="2"/>'+
'<rect x="30" y="22" width="16" height="14" rx="2" transform="rotate(28 38 29)" fill="#E8323C" stroke="#0E1210" stroke-width="2"/><circle cx="24" cy="20" r="11" fill="#3A3F48" stroke="#0E1210" stroke-width="2"/><circle cx="21" cy="17" r="3" fill="#5A606B"/></svg>';
function pressCam(p,conf){
var fmt=conf.format||'room',kit=K.kitOf(K.nationOf(p.nation)),seed=K.hashStr(String(conf.id));
var img=portrait(K.lookOf(p),kit,'',{size:220}),src=img.getAttribute('src')||'';
var him=h('div','pst-cam-him',{style:{'background-image':'url("'+src.replace(/"/g,'%22')+'")'}});
var boards=[];
for(var i=0;i<3;i++)boards.push(h('span','pst-cam-board',{text:PRESS_BOARDS[(seed+i)%PRESS_BOARDS.length]}));
var mic=function(cls){return h('span','pst-cam-mic '+(cls||''),{html:MIC});};
var front=fmt==='room'?h('div','pst-cam-desk',null,[mic(),mic(),mic(),mic()])
:fmt==='prefinal'?h('div','pst-cam-desk',null,[mic(),h('span','pst-cam-cup',{html:trophySvg('cup','gold','pc'+seed)}),mic()])
:h('span','pst-cam-hand',{html:HAND_MIC});
return h('div','pst-cam pst-cam--'+fmt+' pst-cam--'+(conf.level||'club'),{'aria-hidden':'true'},[
h('div','pst-cam-boards',null,fmt==='doorstep'?[]:boards),him,front,
h('span','pst-cam-bug',null,[h('i'),h('b',null,{text:fmt==='boundary'?'LIVE':fmt==='doorstep'?'REC':'LIVE'})])
]);
}

function pressL3(kick,words,cls,extra){
return h('div','pst-l3 bc-l3 '+(cls||''),null,[h('div','l3b-kick',null,h('span',null,{text:kick})),
h('div','l3b-slab',null,h('div','l3b-body',null,[extra||null,h('p','pst-l3-t',{text:words})]))]);
}



var NAV={t:0},NAV_GAP=450;
function navOk(){var n=Date.now();if(n-NAV.t<NAV_GAP)return false;NAV.t=n;return true;}
PUI.define('press',function(d){
var p=K.player(d),conf=stories('pendingPress',[p],null),ui=S().ui.press||(S().ui.press={});
if(!conf){

var sum=ui.summary||null,per=stories('persona',[p],null);



var colA=[],colB=[];
if(sum){
colA.push(h('div','pst-backpage',null,[h('small',null,{text:'THE BACK PAGE'}),h('b',null,{text:sum.headline})]));

if(sum.story)colA.push(h('div','pst-story pst-story--'+sum.story.h,null,[h('small',null,{text:STORY_HEAD[sum.story.h]||'THE STORY SO FAR'}),h('b',null,{text:sum.story.label}),h('p',null,{text:sum.story.line})]));
colB.push(label('WHAT IT DID'));
colB.push(fxChips(sum.fx,sum.mood));
}


if(per&&sum&&sum.personaNew)colA.push(h('div','pst-persona',null,[h('small',null,{text:'THE PRESS HAVE A NEW NAME FOR YOU'}),h('b',null,{text:per.label}),h('p',null,{text:per.line})]));
colB.push(label('WHERE YOU STAND'));
colB.push(relMeters(p));
var body=colA.length?[h('div','pls-col pls-col--a',null,colA),h('div','pls-col pls-col--b',null,colB)]:colB;
var go=btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){if(!navOk())return;ui.summary=null;K.act('onPressDone',[sum],function(){K.open('hub',{});});},{fid:'press-done'});
go.setAttribute('data-primary','');
return K.panelScreen({title:'PRESS',noBack:true,cls:'pui-panel--press',scrollKey:'press-end',body:body,foot:[go]});
}
var qi=0;
conf.questions.forEach(function(q,i){if(q.picked&&qi===i)qi=i+1;});
var nQ=conf.questions.length,fmt=conf.format||'room';


var next=function(){K.open('press',{});};
var finish=function(){
var res=stories('finishPress',[p,{seen:true}],null);
ui.summary=res;ui.react=null;
K.act('onPressSave',[],function(){});
next();
};
var skip=btn('btn-secondary btn-sm pst-press-skip',[h('span',null,{text:'SKIP'}),icon('skip')],function(){
if(!navOk())return;
var res=stories('autoPress',[p],null);
ui.summary=res;ui.react=null;
K.act('onPressSave',[],function(){});
next();
},{label:'Skip the press conference (the media officer reads a statement)',fid:'press-skip'});
var title=PRESS_TITLE[fmt]||(conf.title.length>14?'PRESS CONFERENCE':conf.title);
var cls='pui-panel--press pui-panel--press-'+fmt;
var rx=ui.react&&ui.react.conf===conf.id?ui.react:null,body;
if(rx){

var lastQ=rx.qi+1>=nQ;
var on=btn('btn-primary btn-block',[h('span',null,{text:lastQ?'THE BACK PAGE':'NEXT QUESTION'}),icon('next')],function(){
if(!navOk())return;
ui.react=null;
if(lastQ)finish();else next();
},{fid:'press-next'});
on.setAttribute('data-primary','');
body=[pressCam(p,conf),
pressL3(upper(K.playerName(p))+' · '+TONE_LABEL[rx.tone],'\u201c'+rx.text+'\u201d','tone--gold pst-l3--you'),
h('div','pst-react tx-item',null,[h('p','pst-react-nod',{text:rx.react.nod}),rx.react.crowd?h('p','pst-react-crowd',{text:rx.react.crowd}):null,

rx.react.filed?h('p','pst-react-filed',null,[h('b',null,{text:'ON THE RECORD'}),h('span',null,{text:' The press will bring this one up again.'})]):null]),
h('div','pst-teaser tx-item',null,[h('small',null,{text:'TOMORROW\'S PAPER'}),h('b',null,{text:rx.react.headline})]),
fxChips(rx.fx,rx.mood)];
body=[h('div','pls-col pls-col--a',null,body.slice(0,2)),h('div','pls-col pls-col--b',null,body.slice(2))];
return K.panelScreen({title:title,noBack:true,cls:cls,scrollKey:'press-r'+rx.qi,body:body,right:skip,foot:[on]});
}
var q=conf.questions[Math.min(qi,nQ-1)];
var answer=function(tone){
if(!navOk())return;
var res=stories('answerPress',[p,qi,tone],null);
if(!res||res.error){K.refresh();return;}
var said='';
q.answers.forEach(function(a){if(a.tone===tone)said=a.text;});
ui.react={conf:conf.id,qi:qi,tone:tone,text:tone==='silent'?said||'No comment.':said,fx:res.fx,mood:res.fx&&res.fx.mood,react:res.react||{nod:'',crowd:'',headline:''}};
K.sfx(tone==='provocative'?'crowd_ooh':tone==='silent'?'ui_back':fmt==='boundary'&&tone==='confident'?'crowd_cheer':'ui_tap',{intensity:0.5});
next();
};
var offer=arr(q.offer).length?q.offer:['humble','confident','deadpan','silent'];
var shown=q.answers.filter(function(a){return offer.indexOf(a.tone)>=0;});
shown.sort(function(a,b){return offer.indexOf(a.tone)-offer.indexOf(b.tone);});
body=[
pressCam(p,conf),
pressL3(upper(q.who||q.by)+(q.outlet?' · '+upper(q.outlet):''),q.text,fmt==='boundary'?'tone--gold':'tone--navy',
q.tag?h('small','pst-q-follow pst-q-tag',{text:q.tag}):q.follow?h('small','pst-q-follow',{text:'FOLLOW-UP'}):null),
h('div','pst-qmeta',null,[h('span','pst-qcount num',{text:nQ===1?'ONE QUESTION':'QUESTION '+(qi+1)+' OF '+nQ}),h('span','pst-qroom',{text:conf.room})]),
h('div','pst-answers',null,shown.map(function(a,i){
var silent=a.tone==='silent';
var b=tap('pst-ans pst-ans--'+a.tone+(silent?' pst-ans--nc':'')+' tx-item',{'data-fid':'ans-'+a.tone,style:{'--i':String(i+1)},'aria-label':TONE_LABEL[a.tone]+(silent?'':': '+a.text)},
silent?[h('small',null,{text:'NO COMMENT'})]:[h('small',null,{text:TONE_LABEL[a.tone]}),h('span',null,{text:a.text})],function(){answer(a.tone);});
if(i===0)b.setAttribute('data-primary','');
return b;
}))
];


body=[h('div','pls-col pls-col--a',null,body.slice(0,3)),h('div','pls-col pls-col--b',null,body.slice(3))];
return K.panelScreen({title:title,noBack:true,cls:cls,scrollKey:'press-'+qi,body:body,right:skip});
},'Press conference',true);


function ratingBadge(r,cls){
var v=num(r,6),tier=v>=8.5?'gold':v>=7.5?'lime':v>=6.5?'cyan':v>=5.5?'base':'low';
return h('span','pst-rate pst-rate--'+tier+' '+(cls||''),null,h('b','num',{text:v.toFixed(1)}));
}
function whyList(why){
return h('ul','pst-why',null,arr(why).map(function(w){
return h('li',null,[h('span',null,{text:w.t}),h('b','num '+(w.v>0?'is-up':w.v<0?'is-down':''),{text:(w.v>0?'+':w.v<0?'\u2212':'')+Math.abs(w.v).toFixed(1)})]);
}));
}



SU.ratingsBlock=function(d,o){
o=o||{};
var p=K.player(d),rep=d.report||{},rs=rep.stories&&rep.stories.ratings?rep.stories.ratings:null;
var set=stories('settings',[p],null);
if(!rs|| !rs.you||(set&&set.ratings==='off'))return null;
if(set&&set.ratings==='big'&& !(rep.event&&(rep.event.level==='international'||rep.event.knockout))&&rs.you.rating<8)return null;
var you=rs.you,sides={A:[],B:[]};
rs.players.forEach(function(x){(sides[x.side]||(sides[x.side]=[])).push(x);});
var mySide=you.side,best=function(side){return(sides[side]||[]).filter(function(x){return!x.you;}).slice(0,2);};
var trend=stories('ratings',[p],null);
var row=function(x){
return K.tap('pst-rrow'+(x.you?' is-you':''),{'data-fid':'rate-'+x.id},[ratingBadge(x.rating,'pst-rate--sm'),K.fitName('pst-rrow-n',upper(x.you?K.playerName(p):x.name)),
h('small',null,{text:upper(x.team||'')})],function(){SU.ratingsCard(x,p);});
};

var youEl=h('div','pst-you',null,[ratingBadge(you.rating,'pst-rate--big'),h('div','pst-you-txt',null,[h('b',null,{text:'YOUR RATING'}),whyList(you.why.slice(0,4)),

trend&&trend.season?h('small','num',{'data-fid':'rate-season',text:'SEASON AVERAGE '+trend.season.avg.toFixed(1)+(trend.say?' · '+trend.say:'')}):null])]);
if(o.part==='you')return h('section','pst-ratings pst-ratings--you',{'aria-label':'Your rating'},[youEl]);
var rest=[h('div','pst-rbest',null,[h('small',null,{text:'THE BEST OF THE REST'}),best(mySide).concat(best(mySide==='A'?'B':'A')).map(row)]),
K.btn('btn-secondary btn-block btn-sm',[icon('stats'),h('span',null,{text:'ALL 22 RATINGS'})],function(){K.open('ratings',{ratings:rs});},{fid:'all-ratings'})];
return h('section','pst-ratings',{'aria-label':'Player ratings'},[label('PLAYER RATINGS',h('span','pui-label-note',{text:'OUT OF 10'}))].concat(o.part==='rest'?[]:[youEl],rest));
};
SU.ratingsCard=function(x,p){
K.openModal(h('div','pst-rcard',null,[h('div','pst-rcard-top',null,[ratingBadge(x.rating,'pst-rate--big'),h('div','pst-rcard-id',null,[h('b','tc-fit',null,K.nameEl('span',null,upper(x.you?K.playerName(p):x.name))),
h('small',null,{text:upper(x.team||'')+(x.potm?' · PLAYER OF THE MATCH':'')})])]),label('WHY'),whyList(x.why)]),{label:'Rating: '+x.name});
};
PUI.define('ratings',function(d){
var p=K.player(d),rs=d.ratings||null;
if(!rs){var last=stories('ratings',[p],null);rs=last&&last.last?{players:last.last.players}:{players:[]};}
var sides={};
arr(rs.players).forEach(function(x){(sides[x.side]=sides[x.side]||[]).push(x);});
var body=[];
Object.keys(sides).sort().forEach(function(k){
var list=sides[k].slice().sort(function(a,b){return b.rating-a.rating;});
body.push(label(upper(list[0]?list[0].team:k)));
body.push(h('div','pst-rlist',null,list.map(function(x){
return K.tap('pst-rrow'+(x.you?' is-you':''),{'data-fid':'rate-'+x.id},[ratingBadge(x.rating,'pst-rate--sm'),K.fitName('pst-rrow-n',upper(x.you?K.playerName(p):x.name)),
h('small',null,{text:x.why&&x.why[0]?x.why[0].t:''})],function(){SU.ratingsCard(x,p);});
})));
});
if(!body.length)body.push(K.empty('No ratings yet. Play a match.','stats'));
return K.panelScreen({title:'RATINGS',cls:'pui-panel--ratings',scrollKey:'ratings',body:body});
},'Player ratings');











var SPEECH_LABEL={humble:'THANK EVERYONE',confident:'BACK YOURSELF',deadpan:'KEEP IT SHORT',provocative:'STIR IT UP'};



var SPEECH_FX={humble:'TEAM-MATES + · SELECTORS +',confident:'MORALE + · FANS +',deadpan:'FANS +',provocative:'FANS + · SELECTORS \u2212'};
function speechBtnKids(t){return[h('span',null,{text:SPEECH_LABEL[t]}),h('small','aw-speech-fx',{text:SPEECH_FX[t]})];}
var AW={
bug:{hall:'ON THE CLUB\'S PHONE',ballroom:'ON THE RADIO',tv:'CREASE SPORTS 1'},
hush:{hall:'THE CHATTER STOPS. A HUSH.',ballroom:'THE CHANDELIERS DIM. A HUSH.',tv:'THE DRUMS. A HUSH.'},
win:{hall:['THAT IS YOU. STAND UP. NOT LIKE THAT.','THE TEAM TABLE BANGS THE CUTLERY, LIKE A DRESSING ROOM BALCONY.','THE SCORER RINGS THE BELL. NOBODY KNEW THERE WAS A BELL.'],
ballroom:['THAT IS YOU. STAND UP. NOT LIKE THAT.','YOUR TABLE STANDS AND RAISES ITS NAPKINS, LIKE BATS FOR A HUNDRED.','A GUARD OF HONOUR TO THE STAGE. WITH DESSERT SPOONS.'],
tv:['THE CAMERA FINDS YOU. YOU ARE MID-SANDWICH.','THE DRESSING ROOM STANDS AND RAISES ITS NAPKINS, LIKE BATS FOR A HUNDRED.','YOUR TEAM-MATES FORM A GUARD OF HONOUR TO THE STAGE.']},
lose:['YOU CLAP. IT LOOKS ALMOST NATURAL.','THE CAMERA CUTS TO YOU. YOU ARE CLAPPING. WELL DONE.','A GRACIOUS NOD FROM YOU. YOU PRACTISED IT IN THE CAR.',
'YOU APPLAUD WARMLY. THE SPEECH IN YOUR POCKET STAYS THERE.'],
other:{hall:['POLITE APPLAUSE. SOMEBODY AT THE BACK IS STILL EATING.','THE TEA LADIES APPLAUD. THEY WERE GOING TO ANYWAY.'],
ballroom:['WARM APPLAUSE, AND ONE DROPPED FORK.','{HIS} OWN TABLE STANDS. THE REST OF THE ROOM STAYS SEATED.'],
tv:['THE ROOM APPLAUDS. THE DIRECTOR CUTS TO {HIS} MUM.','APPLAUSE, LIGHTS, AND A VERY LONG WALK TO THE STAGE.']},
rivalOut:'YOUR RIVAL IS NOT CLAPPING.',
rivalWin:'YOUR RIVAL THANKS EVERYONE EXCEPT ONE PERSON.',
duck:'A SMALL CERAMIC DUCK. IT WILL LIVE ON YOUR DASHBOARD.',
reply:'LAST YEAR THE VOTE WENT THE OTHER WAY. NOT TONIGHT.',

meter:'THE ROOM',


roomWord:[null,'QUIET','COOL','WARM','LOUD','ON ITS FEET'],
roomTone:{deadpan:'LAUGHING',provocative:'STUNNED'},
bye:{hall:'That is all from the clubhouse. The lucky draw is by the tea table. Mind the step on the way out.',
ballroom:'That is all from the ballroom. Taxis are outside. Please leave the centrepieces.',
tv:'That is all from us, live. Goodnight, and mind the cables.'}
};
var SPONSORS=['WILLOW & SONS','BIG LUNCH PIES','CREASE','NORTHERN GLASS','DUNNO INSURANCE','SIX & OUT','GREASY SPOON','LONG LEG LEMONADE'];
function roomOf(nt){return nt.room==='tv'||nt.room==='ballroom'||nt.room==='hall'?nt.room:nt.scope==='world'?'tv':'hall';}

function nightAll(nt){return arr(nt.categories).concat(arr(nt.specials));}
function mine(c){return arr(c.nominees).some(function(n){return n&&n.you;});}



var STAGED_SPECIALS=3;
function nightStaged(nt){
var big=arr(nt.categories).filter(function(c,i){return i===0||mine(c);});
var sp=arr(nt.specials).filter(mine).map(function(c,i){var w=c.nominees[c.winner]||{};return{c:c,k:(w.you?0:10)+i};});
sp.sort(function(a,b){return a.k-b.k;});
var keep=sp.slice(0,STAGED_SPECIALS).map(function(x){return x.c;});

return big.concat(arr(nt.specials).filter(function(c){return keep.indexOf(c)>=0;}));
}


function nightRoom(room){
var kids=[];
if(room==='hall')kids=[h('i','aw-light aw-light--a'),h('i','aw-light aw-light--b'),h('div','aw-board',null,[h('i'),h('i'),h('i'),h('i'),h('i')])];
else if(room==='ballroom')kids=[h('i','aw-chand aw-chand--a'),h('i','aw-chand aw-chand--b'),h('i','aw-chand aw-chand--c'),h('div','aw-tables')];
else kids=[h('i','aw-beam aw-beam--a'),h('i','aw-beam aw-beam--b'),h('div','aw-wall'),h('div','aw-rig')];


kids.push(h('i','aw-spot'),h('div','sc-flashes aw-flashes',null,[h('i'),h('i'),h('i'),h('i'),h('i'),h('i'),h('i'),h('i')]));
return h('div','aw-room aw-room--'+room,{'aria-hidden':'true'},kids);
}


function litWinner(node,off){
var el=M.el;
if(!el)return;
el.classList.remove('is-lit');
if(off|| !node)return;

var face=node.querySelector('.aw-face.is-winner .aw-face-img'),x=0,y=0,e=face;
while(e&&e!==el){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent;}
if(face&&e===el){
el.style.setProperty('--aw-x',Math.round(x+face.offsetWidth/2)+'px');
el.style.setProperty('--aw-y',Math.round(y+face.offsetHeight/2)+'px');
}
void el.offsetWidth;
el.classList.add('is-lit');
}
function nightBug(room,nt){
return h('div','aw-bug',{'aria-hidden':'true'},[h('span','aw-bug-live',null,[h('i'),h('b',null,{text:'LIVE'})]),h('span','aw-bug-ch',{text:AW.bug[room]||AW.bug.tv})]);
}
function nomFace(n,p,cls){
var mine=n.you&& !n.pair,kit=mine?K.kitOf(K.nationOf(p.nation)):K.kitOf(K.nationOf(n.nation));
if(mine)return K.portraitImg(K.lookOf(p),kit,cls);
var look=n.id!==null&&n.id!==undefined?worldLook(n.id):null;
return look?K.lazyPortrait(look,kit,cls):K.portraitImg(null,kit,cls);
}


function nomName(n,p,cls,short){
if(n.pair){
var a=n.pair[0]===p.name?K.playerName(p):n.pair[0],b=n.pair[1];
if(short){a=K.surname(a);b=K.surname(b);}
return h('span','aw-pair '+(cls||''),null,[K.fitName('aw-pair-n',upper(a)),h('i','aw-pair-v',{text:'v'}),K.fitName('aw-pair-n',upper(b))]);
}
return K.fitName(cls,upper(n.you?K.playerName(p):n.name)+(n.you?' (YOU)':''));
}

function glue(s){return String(s||'').replace(/ · /g,' · ');}
function capFor(c,nt,p){
var w=c.nominees[c.winner]||{},room=roomOf(nt),seed=p.id+':'+nt.season+':'+c.id;
var rivalIn=nt.rivalId&&c.nominees.some(function(n){return n&& !n.you&&String(n.id)===nt.rivalId;});
if(w.you&&c.id==='duck')return AW.duck;
if(w.you&&nt.proveIt&&nt.proveIt===c.id)return AW.reply;
if(w.you&&rivalIn)return AW.rivalOut;
if(w.you)return pick(AW.win[room]||AW.win.hall,seed);
if(rivalIn&&String(w.id)===nt.rivalId&&c.nominees.some(function(n){return n&&n.you;}))return AW.rivalWin;
if(rivalIn)return AW.rivalOut;
if(c.nominees.some(function(n){return n&&n.you;}))return pick(AW.lose,seed);
return pron(pick(AW.other[room]||AW.other.hall,seed),w);
}


function nightBeats(p,nt,ui){
var room=roomOf(nt),staged=nightStaged(nt);
var beats=[],spoke= !!nt.speech,hostName=upper(nt.host||'');

beats.push({id:'open',auto:5200,build:function(){
return h('div','aw-open',null,[
h('div','aw-kick',null,h('span',null,{text:'SEASON '+nt.season+' · LIVE FROM'})),
h('p','aw-venue',{text:upper(nt.venue)}),
h('b','aw-title',{text:nt.title}),
h('div','aw-host bc-l3 tone--gold',null,[h('div','l3b-kick',null,h('span',null,{text:'YOUR HOST'})),
h('div','l3b-slab',null,h('div','l3b-body',null,[h('div','l3b-name',null,h('span',null,{text:hostName})),h('p','aw-host-line',{text:'\u201c'+(nt.hostLine||'Good evening, and welcome.')+'\u201d'})]))])
]);
},enter:function(){sfx('pa_chime');after(500,function(){sfx('crowd_cheer',{intensity:0.35});});}});
staged.forEach(function(c,si){
var w=c.nominees[c.winner]||{},won= !!w.you,nN=c.nominees.length;

beats.push({id:'noms-'+c.id,auto:1700+nN*900,build:function(){
return h('div','aw-noms',null,[
h('div','aw-kick',null,h('span',null,{text:(c.special?'SPECIAL AWARD · ':'')+'AWARD '+(si+1)+' OF '+staged.length})),
h('b','aw-cat',{text:c.title}),
c.blurb?h('p','aw-blurb',{text:c.blurb}):h('p','aw-blurb',{text:'THE NOMINEES ARE\u2026'}),
h('ul','aw-list',null,c.nominees.map(function(n,i){
return h('li','aw-nom bc-l3'+(n.you?' tone--gold is-you':' tone--navy'),{style:{'--i':String(i)}},
h('div','l3b-slab',null,[h('span','aw-nom-face',null,nomFace(n,p,'aw-nom-img')),
h('div','l3b-body',null,[h('div','l3b-name',null,nomName(n,p,'l3b-name-fit',true)),
h('p','aw-nom-stat',null,[n.nation&& !n.pair?K.flag(n.nation,'bc-flag'):null,glue(n.stat||'')])])]));
}))
]);
},enter:function(node){sfx('card_sweep');[].slice.call(node.querySelectorAll('.aw-nom')).forEach(function(el,i){after(260+i*900,function(){sfx('ui_tap');});});}});

var reveal=function(node){
if(!node||node.classList.contains('is-revealed'))return false;
node.classList.add('is-revealed');
litWinner(node);
if(won){sfx('reveal_legendary');after(420,function(){sfx('ovation');haptic([30,50,40]);});}
else sfx('crowd_cheer',{intensity:0.5});
return true;
};
beats.push({id:'reveal-'+c.id,auto:won?7600:6400,build:function(){
return h('div','aw-reveal'+(won?' is-won':''),null,[
h('div','aw-kick',null,h('span',null,{text:c.title})),
h('p','aw-hush',{text:AW.hush[room]||AW.hush.tv}),
h('ul','aw-faces n'+nN,null,c.nominees.map(function(n,i){
return h('li','aw-face'+(i===c.winner?' is-winner':'')+(n.you?' is-you':''),null,[h('span','aw-face-img',null,nomFace(n,p,'aw-face-pic')),
n.pair?h('span','aw-face-n aw-face-n--pair',null,[K.fitName(null,upper(K.surname(n.pair[0]===p.name?K.playerName(p):n.pair[0]))),h('i','aw-pair-v',{text:'v'}),K.fitName(null,upper(K.surname(n.pair[1])))])
:K.fitName('aw-face-n',n.you?'YOU':upper(K.shortName(n.name)))]);
})),
h('p','aw-envelope',{text:'AND THE WINNER IS\u2026'}),
h('div','aw-winner',null,[h('small',null,{text:'THE WINNER'}),nomName(w,p,'aw-winner-n'),h('span','aw-winner-stat',{text:glue((w.stat||'')+(c.votes&&c.votes[c.winner]?' · '+c.votes[c.winner]+'% OF THE VOTE':''))}),
h('p','aw-cap',{text:capFor(c,nt,p)})])
]);
},enter:function(node){litWinner(node,true);sfx('bat_tap',{volume:0.2});if(!M.hold)after(1900,function(){reveal(node);});},intercept:reveal,reveal:reveal});

if(won&& !spoke){
spoke=true;
beats.push({id:'speech',next:'SKIP SPEECH',build:function(){
var box=h('div','aw-speech',null,[h('div','aw-mic',null,[h('span','aw-face-img aw-mic-face',null,K.portraitImg(K.lookOf(p),K.kitOf(K.nationOf(p.nation)),'aw-face-pic')),h('span','aw-mic-stand',{html:MIC})]),
h('div','aw-kick',null,h('span',null,{text:'YOUR ACCEPTANCE SPEECH'})),
h('p','aw-blurb',{text:'PICK YOUR SPEECH.'}),
h('div','aw-speech-opts',null,['humble','confident','deadpan','provocative'].map(function(t){
return K.btn('btn-secondary aw-speech-b',speechBtnKids(t),function(){

if(box.classList.contains('is-said')||box.classList.contains('is-leaving')|| !M.el|| !box.parentNode)return;
var r=stories('acceptSpeech',[p,t],null);
if(!r|| !r.text)return;
ui.said=r.text;
K.act('onPressSave',[],function(){});
box.classList.add('is-said');

var nxs=M.el.querySelector('.pst-next span');
if(nxs)K.setText(nxs,'NEXT');


var lvl=clamp(num(r.level,3),1,5),rw=AW.roomTone[t]||AW.roomWord[lvl];
append(box,[h('blockquote','aw-quote',null,[h('p',null,{text:'\u201c'+r.text+'\u201d'}),h('cite',null,K.nameEl('span',null,upper(K.playerName(p))))]),
h('div','aw-roomr',null,[h('div','aw-meter lv'+lvl,{role:'img','aria-label':'The room: '+lvl+' of 5, '+rw.toLowerCase()},[h('small',null,{text:AW.meter}),
h('span','aw-meter-row',null,[h('span','aw-meter-bars',{'aria-hidden':'true'},[h('i'),h('i'),h('i'),h('i'),h('i')]),h('b','aw-meter-w',{text:rw})])]),
h('p','aw-react',{text:r.room||''})]),
r.host?h('p','aw-host-after',null,[K.nameEl('b','aw-host-after-n',hostName),h('span',null,{text:'\u201c'+r.host+'\u201d'})]):null]);
sfx(t==='provocative'?'crowd_ooh':t==='deadpan'?'crowd_cheer':'ovation',{intensity:0.25+lvl*0.13});
if(!M.hold)after(6400,nextBeat);
},{fid:'speech-'+t});
}))]);
return box;
}});
}
});

beats.push({id:'close',auto:3600,build:function(){
return h('div','aw-close',null,[h('div','aw-kick',null,h('span',null,{text:'GOODNIGHT FROM '+hostName})),h('p','aw-bye',{text:'\u201c'+(AW.bye[room]||AW.bye.tv)+'\u201d'}),
h('b','aw-title aw-title--sm',{text:nt.title})]);
},enter:function(){sfx('crowd_cheer',{intensity:0.3});}});
return beats;
}
function startNight(p,nt,ui){

var room=roomOf(nt),lock= !!(nt.firstPots&& !nt.seen&& !ui.watched);
playMoment('pst-moment--aw pst-moment--aw-'+room,nightBeats(p,nt,ui),function(){
ui.played=true;ui.showing=false;ui.watched=true;
try{if(PUI.current()==='awards_night')K.refresh();}catch(e){}
},{decor:[nightRoom(room),nightBug(room,nt)],real:true,lock:lock,label:'Awards night'});
}

SU._beatIds=function(){return M.el&&M.beats?M.beats.map(function(b){return String(b.id);}):[];};


SU.nightAt=function(id,o){
o=o||{};
if(!M.el|| !M.beats)return null;
var idx= -1;
M.beats.forEach(function(b,i){if(idx<0&&String(b.id).indexOf(id)===0)idx=i;});
if(idx<0)return null;
clearTimers();
M.hold=true;
M.i=idx-1;

var keep=M.i>=0?M.beats[M.i]:null,ki=keep?keep.intercept:null;
if(keep)keep.intercept=null;
nextBeat();
if(keep)keep.intercept=ki;
var cur=M.beats[M.i];
if(o.revealed&&cur&&cur.reveal){var el=M.el.querySelector('.pst-stage > .pst-beat:not(.is-leaving)');cur.reveal(el);}
return cur?cur.id:null;
};



SU._qaNight=function(o){
o=o||{};
var p=K.player({}),W=TC.World,ids=[];
try{(W.records('T20I','runs',12)||[]).forEach(function(r){if(!r.you)ids.push(r);});}catch(e){ids=[];}
var who=function(i,nm){var r=ids[i%Math.max(1,ids.length)]||{};return{id:r.id||null,name:nm||r.name||'Pat Cucumber',short:'',nation:r.nation||p.nation,stat:'',you:false,score:50-i};};
var me=function(stat){return{id:p.id,name:p.name,short:p.short,nation:p.nation,stat:stat,you:true,score:60};};
var L1=o.long?'Bonaventura Mushelenga':null,L2=o.long?'Mburumba Murangi':null;
var cat=function(id,title,noms,win,extra){var c={id:id,title:title,shape:'cup',tier:'gold',nominees:noms,winner:win,votes:noms.map(function(n,i){return i===win?61:Math.round(39/(noms.length-1));})};for(var k in extra||{})c[k]=extra[k];return c;};
var a=who(0,L1),b=who(1,L2),c3=who(2),d4=who(3);
a.stat='24 matches · 1,108 runs at 52.76 · 31 wkts at 21.40';b.stat='22 matches · 964 runs at 48.20';c3.stat='41 wkts at 17.85';d4.stat='3 ducks · 2 golden';
var lose= !!o.lose,cats=[
cat('pots','PLAYER OF THE SEASON',[a,me('20 matches · 902 runs at 50.11 · 12 wkts at 30.10'),b],lose?0:1),
cat('bat','BEST BATTER',[me('902 runs at 50.11 · 3 hundreds'),b,c3],lose?1:0)
],sps=[
cat('rivalry','RIVALRY OF THE SEASON',[{id:a.id,name:p.name+' v '+a.name,pair:[p.name,a.name],nation:a.nation,stat:'4 meetings · 88 balls · 3 wickets · 121 runs',you:true,score:40},
{id:c3.id,name:b.name+' v '+c3.name,pair:[b.name,c3.name],nation:b.nation,stat:'3 meetings · 61 balls · 2 wickets · 70 runs',you:false,score:30}],0,{special:true,name:'Rivalry of the Season',blurb:'For two players who still do not say hello.'}),
cat('duck','THE DUCK AWARD',[me('4 ducks · 2 golden'),d4],lose?1:0,{special:true,name:'The Duck Award',blurb:'For services to nought.'})
];
var won=lose?[]:['pots','bat','rivalry','duck'];

if(o.more){
sps.push(cat('nines','NERVOUS NINETIES',[me('Out on 99, 94'),(function(){var x=who(4,L2);x.stat='Out on 91';return x;})()],lose?1:0,{special:true,name:'Nervous Nineties',blurb:'For the hundreds that got away.'}));
sps.push(cat('umpires','THE UMPIRES\' AWARD',[me('Walked for an edge the umpire missed')],0,{special:true,name:'The Umpires\' Award',blurb:'For walking when the umpire said not out.',votes:[100]}));
if(!lose)won.push('nines','umpires');
}
var room=o.room||'tv';
p.stories.night={season:p.season,scope:room==='tv'?'world':'nation',title:room==='tv'?'THE WORLD CRICKET AWARDS':'THE NAMIBIA CRICKET AWARDS',
venue:room==='tv'?'the Opera House, Cape Town: four hundred guests and one microphone':room==='ballroom'?'the Grand Ballroom of the Windhoek Regent: chandeliers, and no air':'the clubhouse at Swakopmund, the chairs stacked against the honours board',
host:'Marjorie Kettle',hostLine:'Last year the voters left Botha out. In interviews he has been very gracious about it. At home, less so.',room:room,level:room==='tv'?'international':room==='hall'?'club':'domestic',
rivalId:a.id?String(a.id):null,rival:a.name,categories:cats,specials:sps,none:['DRS Call of the Year','Death Overs Specialist'],won:won,speech:null,seen:false,firstPots: !!o.first&& !lose,
proveIt:o.reply?'bat':null};
S().ui.night=null;
try{SU.skip(true);}catch(e){}
PUI.show('awards_night',{player:p});
return room;
};
PUI.define('awards_night',function(d){
var p=K.player(d),nt=stories('night',[p],null),ui=S().ui.night||(S().ui.night={season:null});
var set=stories('settings',[p],null);

try{if(TC.ProNow&&typeof TC.ProNow.sync==='function')TC.ProNow.sync(p);}catch(eY){}
if(!nt)return K.panelScreen({title:'AWARDS NIGHT',cls:'pui-panel--night',body:[K.empty('No awards night this season.','trophy')]});
if(ui.season!==nt.season){ui.season=nt.season;ui.played= !!(set&&set.awards==='results')&& !(nt.firstPots&& !nt.seen);ui.showing=false;ui.said=null;ui.watched=false;}
var finish=function(){if(!navOk())return;stories('nightSeen',[p]);K.act('onNightDone',[],function(){K.open('hub',{});});};
var head=h('div','pst-stagehead',null,[h('small',null,{text:'SEASON '+nt.season+' · '+upper(nt.venue)}),h('b',null,{text:nt.title}),h('span',null,{text:'HOSTED BY '+upper(nt.host)})]);

if(!ui.played){
if(!ui.showing){ui.showing=true;later(function(){if(!ui.played&& !SU.isPlaying())startNight(p,stories('night',[p],nt),ui);},40);}
return K.panelScreen({title:'AWARDS NIGHT',noBack:true,cls:'pui-panel--night',scrollKey:'night-show',body:[head]});
}

var said=nt.speechText||ui.said;
var speechBox=function(){
if(!nt.won.length)return null;
if(nt.speech)return said?h('section','pst-speech is-said',null,[h('small',null,{text:'AT THE MICROPHONE'}),h('p',null,{text:'\u201c'+said+'\u201d'}),nt.speechRoom?h('span','pst-speech-room',{text:nt.speechRoom}):null]):null;
return h('section','pst-speech',null,[h('small',null,{text:'YOUR ACCEPTANCE SPEECH'}),h('div','pst-speech-opts',null,['humble','confident','deadpan','provocative'].map(function(t){
return K.btn('btn-secondary pst-speech-b',speechBtnKids(t),function(){
var r=stories('acceptSpeech',[p,t],null);
if(r&&r.text){ui.said=r.text;sfx('crowd_cheer',{intensity:0.6});K.act('onPressSave',[],function(){});}
K.refresh();
},{fid:'speech-'+t});
}))]);
};
var body=[head];


var BU=TC.ProBookUI,close=BU&&typeof BU.seasonClose==='function'?BU.seasonClose(p,{night:true,season:nt.season}):null;
if(close&&close.top)body.push(close.top);
var result=function(c){
var w=c.nominees[c.winner];
return h('li','pst-result'+(w.you?' is-you':''),null,[icon(w.you?'trophy':'medal'),h('div','pst-result-t',null,[h('small',null,{text:c.title}),
w.pair?h('b','pst-result-n pst-result-n--pair',null,[K.fitName(null,upper(w.pair[0]===p.name?K.playerName(p):w.pair[0])),h('i',null,{text:'v'}),K.fitName(null,upper(w.pair[1]))])
:h('b','tc-fit pst-result-n',null,K.nameEl('span',null,upper(w.name)+(w.you?' (YOU)':''))),h('span',null,{text:glue(w.stat||'')})])]);
};
body.push(label('THE WINNERS'));
body.push(h('ul','pst-results',null,arr(nt.categories).map(result)));
if(arr(nt.specials).length){
body.push(label('THE SPECIAL AWARDS'));
body.push(h('ul','pst-results',null,arr(nt.specials).map(result)));
}
if(arr(nt.none).length)body.push(h('p','pst-none',{text:'Not awarded this year: '+arr(nt.none).join(', ')+'. The panel reviewed it. Umpire\'s call.'}));
if(nt.won.length)body.push(speechBox());
if(close)body=body.concat(close.rest);
var watch=K.btn('btn-secondary',[icon('play'),h('span',null,{text:'WATCH'})],function(){if(!navOk())return;ui.played=false;ui.showing=false;K.refresh();},{fid:'night-watch',label:'Watch the night again'});
var cab=K.btn('btn-secondary',[icon('trophy'),h('span',null,{text:'CABINET'})],function(){if(!navOk())return;K.open('cabinet',{});},{fid:'night-cabinet',label:'Trophy cabinet'});
var cont=K.btn('btn-primary',[h('span',null,{text:'CONTINUE'}),icon('next')],finish,{fid:'night-done'});
cont.setAttribute('data-primary','');
return K.panelScreen({title:'AWARDS NIGHT',noBack:true,cls:'pui-panel--night',scrollKey:'night-end',body:body,footCls:'panel-foot--row',foot:[watch,cab,cont]});
},'Awards night',true);


var RACE_WORD={pots:'AWARDS RACE',bat:'BATTING RACE',bowl:'BOWLING RACE',young:'YOUNG PLAYER RACE'};

SU.raceTag=function(p){
var r=stories('race',[p],null);
if(!r|| !r.rank)return null;
var word=RACE_WORD[r.cat]||'AWARDS RACE',place=r.rank===1?'LEADING':K.ordinal(r.rank).toUpperCase();

var rv=r.rival&&r.rival.rank?'RIVAL '+K.ordinal(r.rival.rank).toUpperCase():null;
return tap('pst-awrace',{'aria-label':r.title+' race: '+(r.rank===1?'leading':K.ordinal(r.rank))+(rv?', your rival '+K.ordinal(r.rival.rank):'')+'. Tap for the top three.','data-fid':'hub-race'},
[icon('trophy'),h('span',null,{text:word+' · '+place+(rv?' ·':'')}),rv?h('span','pst-awrace-rv',{text:rv}):null],function(){
K.toast({title:r.title,text:r.top.map(function(x,i){return(i+1)+'. '+(x.you?'You':x.name+(x.rival?' (your rival)':''));}).join(' · ')+
(r.reply?'. Last year the vote went the other way.':'')+'. The night is at the end of the season.',icon:'trophy'});
});
};


var TIER_FILL={gold:['#FFE9A0','#F2C230','#C98E14'],silver:['#F4F6F8','#C9CED6','#8E96A3'],bronze:['#F2C29A','#C9814A','#8A5226']};
function trophySvg(shape,tier,id){
var f=TIER_FILL[tier]||TIER_FILL.silver,g='pstg'+id,grad='<defs><linearGradient id="'+g+'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="'+f[0]+'"/><stop offset=".55" stop-color="'+f[1]+'"/><stop offset="1" stop-color="'+f[2]+'"/></linearGradient></defs>';
var F='fill="url(#'+g+')" stroke="#0E1210" stroke-width="2.4" stroke-linejoin="round"',base='<rect x="18" y="58" width="28" height="8" rx="1.5" fill="#3A2A1E" stroke="#0E1210" stroke-width="2"/>';
var body={
cup:'<path d="M18 8h28v12a14 14 0 0 1-28 0z" '+F+'/><path d="M18 12h-7v4a8 8 0 0 0 8 8M46 12h7v4a8 8 0 0 1-8 8" fill="none" stroke="#0E1210" stroke-width="2.4"/><path d="M29 34h6v12h-6z" '+F+'/><path d="M22 46h20v12H22z" '+F+'/>',
plaque:'<path d="M14 10h36v48H14z" '+F+'/><rect x="20" y="18" width="24" height="20" rx="2" fill="#0E1210" fill-opacity=".25"/><path d="M20 44h24M20 50h16" stroke="#0E1210" stroke-width="2"/>',
ball:'<circle cx="32" cy="30" r="16" fill="#B3262C" stroke="#0E1210" stroke-width="2.4"/><path d="M22 18c5 7 5 17 0 24M42 18c-5 7-5 17 0 24" fill="none" stroke="#F4ECD8" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M24 46h16l3 12H21z" '+F+'/>',
mug:'<path d="M18 16h24v34a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" '+F+'/><path d="M42 22h5a6 6 0 0 1 0 12h-5" fill="none" stroke="#0E1210" stroke-width="2.6"/><text x="30" y="40" text-anchor="middle" font-size="9" font-weight="800" font-family="Barlow Condensed, sans-serif" fill="#0E1210">MUG</text>',
bat:'<g transform="rotate(-28 32 34)"><rect x="27" y="6" width="10" height="40" rx="3" '+F+'/><rect x="30" y="44" width="4" height="12" rx="1.5" fill="#3A2A1E" stroke="#0E1210" stroke-width="1.6"/></g><rect x="20" y="52" width="24" height="6" rx="1.5" '+F+'/>',
star:'<path d="M32 6l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 23l16-2z" '+F+'/><path d="M28 50h8v8h-8z" '+F+'/>',
cap:'<path d="M12 40C12 20 22 12 32 12s20 8 20 28z" '+F+'/><path d="M8 42c14-6 34-6 48 0-4 6-40 6-48 0z" '+F+'/>',
shield:'<path d="M32 6l22 7v15c0 14-10 24-22 30C20 52 10 42 10 28V13z" '+F+'/><path d="M32 16l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#0E1210" fill-opacity=".35"/>',


urn:'<path d="M26 14h12l-1 5c7 3 11 9 11 17 0 8-5 13-11 15v7H27v-7c-6-2-11-7-11-15 0-8 4-14 11-17z" '+F+'/><path d="M16 27c-6 0-6 11 1 11M48 27c6 0 6 11-1 11" fill="none" stroke="#0E1210" stroke-width="2.6"/><path d="M24 19h16" stroke="#0E1210" stroke-width="1.8"/><circle cx="32" cy="9" r="4.6" fill="#B81E2A" stroke="#0E1210" stroke-width="2"/>',
bats:'<g transform="rotate(-20 32 56)"><rect x="29" y="22" width="6" height="26" rx="2" '+F+'/><rect x="31" y="46" width="2" height="9" fill="#3A2A1E"/></g><rect x="29" y="20" width="6" height="28" rx="2" '+F+'/><rect x="31" y="46" width="2" height="9" fill="#3A2A1E"/><g transform="rotate(20 32 56)"><rect x="29" y="22" width="6" height="26" rx="2" '+F+'/><rect x="31" y="46" width="2" height="9" fill="#3A2A1E"/></g><circle cx="32" cy="13" r="7" fill="#E6EAEE" stroke="#0E1210" stroke-width="2.2"/>',
bowl:'<path d="M7 20h50c-2 13-12 19-25 19S9 33 7 20z" '+F+'/><ellipse cx="32" cy="20" rx="25" ry="3.4" fill="#0E1210" fill-opacity=".22" stroke="#0E1210" stroke-width="2"/><path d="M29 39h6v11h-6z" '+F+'/><path d="M22 50h20v8H22z" '+F+'/>',
plate:'<circle cx="32" cy="27" r="19" '+F+'/><circle cx="32" cy="27" r="14" fill="none" stroke="#0E1210" stroke-opacity=".45" stroke-width="1.6"/><circle cx="32" cy="27" r="4.6" fill="#B81E2A" stroke="#0E1210" stroke-width="1.8"/><path d="M29 45h6v13h-6z" '+F+'/>',

stump:'<rect x="28.5" y="10" width="7" height="46" rx="2.5" fill="#E9D7B0" stroke="#0E1210" stroke-width="2.4"/><path d="M28.5 48h7" stroke="#0E1210" stroke-width="1.6" stroke-opacity=".4"/><rect x="22" y="6" width="20" height="5" rx="2.5" '+F+'/>',
signed:'<g transform="rotate(-6 32 32)"><rect x="15" y="8" width="34" height="46" rx="3" fill="#F4ECD8" stroke="#0E1210" stroke-width="2.4"/><path d="M20 16h24M20 22h16" stroke="#0E1210" stroke-width="2" stroke-opacity=".5"/><path d="M19 42c4-9 7 5 10-3s5 7 8-1 4 3 8-2" fill="none" stroke="#1B3A8C" stroke-width="2.4" stroke-linecap="round"/></g>'
}[shape]||'';
return'<svg viewBox="0 0 64 70" aria-hidden="true">'+grad+body+(shape==='cup'||shape==='plaque'||shape==='star'?'':'')+base+'</svg>';
}




function bookCard(p,id){
var B=TC.ProBook;
if(!id|| !p|| !B||typeof B.hasCard!=='function')return false;
var v=B.hasCard(p,id);
if(v===null&&typeof B.warm==='function'&&RV.warming!==p.id){
RV.warming=p.id;
B.warm(p).then(function(){try{K.refresh();}catch(e){}},function(){});
}
return v;
}
function cardBtn(p,id,fid,cls){
if(bookCard(p,id)!==true)return null;
return K.btn('btn-secondary btn-sm '+(cls||'btn-block'),[icon('stats'),h('span',null,{text:'SCORECARD'})],
function(){K.closeModal(true);openScorecard(p,id);},{fid:fid||'card-scorecard',label:'Open the scorecard'});
}
SU.cardBtn=cardBtn;
SU.openCard=function(p,id){openScorecard(p,id);};
SU.hasCard=function(p,id){return bookCard(p,id);};
function cabTile(t,key,i,onTap){
return K.tap('pst-trophy pst-trophy--'+t.tier+' tx-item'+(t.photo?' has-photo':''),{'data-fid':'trophy-'+t.id,style:{'--i':String(i)},'aria-label':t.name+(t.photo?', with the team photo':'')},[
h('span','pst-trophy-svg',{html:trophySvg(t.shape,t.tier,key)}),t.count>1?h('i','pst-trophy-n num',{text:'×'+t.count}):null,
h('small',null,{text:upper(String(t.name).split(' · ')[0]).slice(0,40)})
],onTap);
}
function cabShelves(list,perShelf,keyOf,tile){
var shelves=[];
for(var i=0;i<list.length;i+=perShelf)shelves.push(list.slice(i,i+perShelf));
return h('div','pst-cab',null,shelves.map(function(row,ri){
return h('div','pst-shelf',null,row.map(function(t,j){return tile(t,keyOf(ri,j),ri*perShelf+j);}));
}));
}


function photoOf(p,id){var TK=TC.TitleKeeps;try{return TK&&TC.TeamPhoto?TK.photo(p,id):null;}catch(e){return null;}}
function photoPrint(info){
var TP=TC.TeamPhoto,pr=TP.print(info,TP.cached(info));
if(!TP.cached(info))TP.render(info,function(url){TP.develop(pr,url);});
return pr.el;
}
PUI.define('cabinet',function(d){
var p=K.player(d),list=stories('cabinet',[p],[])||[];
list.forEach(function(t){if(t&&t.kind==='team')t.photo=photoOf(p,t.id);});
var keeps=TC.ProCare&&typeof TC.ProCare.keepsakes==='function'?(function(){try{return TC.ProCare.keepsakes(p)||[];}catch(e){return[];}})():[];


var body=list.length||keeps.length?[]
:[h('div','pst-cab pst-cab--empty',{'aria-hidden':'true'},h('div','pst-shelf',null,h('span','pst-slot',{html:trophySvg('cup','silver','e')}))),
K.empty('Nothing won yet.','trophy')];
var perShelf=4;
if(list.length)body.push(cabShelves(list,perShelf,function(ri,j){return ri+'_'+j;},function(t,key,i){
return cabTile(t,key,i,function(){
var nm=upper(String(t.name).split(' · ')[0]),ph=t.photo?photoOf(p,t.id):null;
K.openModal(h('div','pst-tcard'+(ph?' pst-tcard--photo':''),null,[ph?h('div','pst-tcard-kick',{text:'THE TEAM PHOTO'}):null,ph?photoPrint(ph):null,h('span','pst-trophy-svg pst-trophy-svg--big',{html:trophySvg(t.shape,t.tier,'m')}),h('b',null,{text:nm}),
String(t.name).indexOf(' · ')>0?h('span','pst-tcard-comp',{text:upper(String(t.name).split(' · ').slice(1).join(' · '))}):null,
h('small','num',{text:'SEASON '+t.season+(t.count>1?' · '+t.count+' OF THEM':'')}),t.text?h('p',null,{text:t.text}):null,
t.m?cardBtn(p,'m'+t.m,'trophy-card'):null]),{label:t.name});
});
}));


if(keeps.length){
body.push(label('KEEPSAKES',h('span','pui-label-note',{text:'TAP FOR THE DAY'})));
body.push(cabShelves(keeps.map(function(k){return{id:'keep-'+k.id,shape:k.shape,tier:'silver',name:k.name+(k.sub?' · '+k.sub:''),count:1,k:k};}),
perShelf,function(ri,j){return'k'+ri+'_'+j;},function(t,key,i){
return cabTile(t,key,i,function(){
var k=t.k;
K.openModal(h('div','pst-tcard pst-tcard--keep',null,[h('span','pst-trophy-svg pst-trophy-svg--big',{html:trophySvg(k.shape,'silver','mk')}),h('b',null,{text:upper(k.name)}),
k.sub?h('span','pst-tcard-comp',{text:upper(k.sub)}):null,
h('small','num',{text:dotGlue(['SEASON '+k.season,k.date?upper(k.date):''].filter(Boolean).join(' · '))}),
k.ground&&k.kind!=='signed'?h('span','pst-tcard-where',{text:upper(k.ground)}):null,
k.text?h('p',null,{text:k.text}):null,
cardBtn(p,k.card,'keep-card')]),{label:k.name});
});
}));
}
body.push(K.btn('btn-secondary btn-block',[icon('rank'),h('span',null,{text:'AWARDS LIST AND RANKINGS'})],function(){K.open('awards',{});},{fid:'cab-list'}));


var Ach=TC.Achievements,PGa=TC.PlayGames,aSum=null;
try{aSum=Ach&&typeof Ach.summary==='function'&&PGa&&typeof PGa.showAchievements==='function'?Ach.summary():null;}catch(eA){aSum=null;}


var aAll=aSum&&aSum.all&&typeof aSum.all.total==='number'?aSum.all:aSum;
if(aSum)body.push(K.btn('btn-secondary btn-block pst-cab-ach',[icon('medal'),h('span',null,{text:'ACHIEVEMENTS · '+aAll.unlocked+' OF '+aAll.total})],function(){
try{PGa.showAchievements();}catch(e){K.toast({text:'The achievements did not open. Try again in a moment.'});}
},{fid:'cab-ach',label:'Achievements: '+aAll.unlocked+' of '+aAll.total}));
return K.panelScreen({title:'TROPHY CABINET',cls:'pui-panel--cabinet',scrollKey:'cabinet',body:body,
right:K.pill([h('b','num',{text:String(list.length+keeps.length)}),h('small','pst-shelf-w',{text:' ON THE SHELF'})],'pui-pts pst-shelfpill')});
},'Trophy cabinet');


var TL_FMTS=[{id:'all',label:'ALL'},{id:'T10',label:'T10'},{id:'T20',label:'T20'},{id:'ODI',label:'ODI'},{id:'TEST',label:'TEST'}];
function share(text){
if(TC.Share&&typeof TC.Share.withLink==='function')text=TC.Share.withLink(text,'story');
if(K.hasHandler('onShare')){K.call('onShare',text);return;}
try{
if(navigator.share){navigator.share({title:'Matchday Cricket',text:text}).catch(function(){});return;}
}catch(e){}
try{
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){K.toast({title:'COPIED',text:'Paste it anywhere.',icon:'share'});});return;}
}catch(e){}
K.toast({text:text.slice(0,140)});
}
function cardModal(p,id,entry){
var c=stories('card',[p,id],null);
if(!c)return;
var box=h('div','pst-mcard',null,[
h('div','pst-mcard-top',null,[h('small',null,{text:'SEASON '+c.season+' · AGE '+c.age+' · '+upper(c.format)+(c.level?' · '+upper(c.level):'')}),
h('b',null,{text:upper(c.title)}),c.stage?h('span',null,{text:upper(c.stage)}):null,h('p','pst-mcard-res',{text:c.result})]),
h('div','pst-mcard-you',null,[c.you.rating?ratingBadge(c.you.rating,'pst-rate--big'):null,h('div',null,[h('small',null,{text:'YOU'}),
h('b','num',{text:[c.you.bat,c.you.bowl].filter(Boolean).join(' · ')||'DID NOT BAT OR BOWL'}),c.you.potm?h('span',null,{text:'PLAYER OF THE MATCH'}):null])])
]);
c.inns.forEach(function(inn){
append(box,[h('div','pst-minn',null,[h('div','pst-minn-h num',null,[h('b',null,{text:upper(inn.team)}),h('span',null,{text:inn.total+' ('+inn.overs+' OV)'})]),
h('ul','pst-minn-bat num',null,inn.bat.map(function(b){return h('li',b[4]?'is-you':'',null,[h('span',null,{text:b[0]}),h('b',null,{text:b[1]+(b[3]==='not out'?'*':'')+' ('+b[2]+')'})]);})),
h('ul','pst-minn-bowl num',null,inn.bowl.map(function(w){return h('li',w[4]?'is-you':'',null,[h('span',null,{text:w[0]}),h('b',null,{text:w[3]+'/'+w[2]+' ('+w[1]+')'})]);}))])]);
});
append(box,[h('div','pst-mcard-car num',{text:'YOUR CAREER THEN: '+c.career.m+' MATCHES · '+fmtInt(c.career.runs)+' RUNS · '+c.career.wkts+' WICKETS'}),
cardBtn(p,'m'+c.match,'card-full'),
K.btn('btn-secondary btn-block btn-sm',[icon('share'),h('span',null,{text:'SHARE'})],function(){share(stories('shareText',[p,entry?entry.id:null],'')||'');},{fid:'card-share'})]);
K.openModal(box,{cls:'pui-modal-card--mcard',label:'Match card'});
}
PUI.define('timeline',function(d){
var p=K.player(d),ui=S().ui.timeline||(S().ui.timeline={fmt:'all'});
var list=stories('timeline',[p,ui.fmt==='all'?{}:{format:ui.fmt}],[])||[];
var body=[],lastSeason=null,ol=null;
if(!list.length)body.push(K.empty('Nothing in this format yet.','timeline'));

var MATCH_KINDS={debut:1,cap:1,first:1,career:1,record:1,rival:1,final:1,great:1,farewell:1};
list.forEach(function(e,i){
var full= !e.card&&MATCH_KINDS[e.kind]&&e.match>0&&bookCard(p,'m'+e.match)===true?'m'+e.match:null;
if(e.season!==lastSeason){
lastSeason=e.season;
body.push(h('div','pst-tl-season',null,[h('b',null,{text:'SEASON '+e.season}),isNum(e.age)?h('small',null,{text:'AGE '+e.age}):null]));
ol=h('ol','pst-tl');
body.push(ol);
}
var row=K.tap('pst-tle pst-tle--'+e.kind+(e.card||full?' has-card':'')+' tx-item',{'data-fid':'tl-'+e.id,style:{'--i':String(Math.min(10,i))}},[
h('span','pst-tle-ic',null,icon(K.ICONS[e.icon]?e.icon:'medal')),
h('span','pst-tle-txt',null,[h('small',null,{text:e.title+(e.format?' · '+e.format:'')}),h('b',null,{text:e.text})]),
e.card||full?icon('next','pst-tle-go'):null
],function(){if(e.card)cardModal(p,e.card,e);else if(full)openScorecard(p,full);else K.toast({text:e.text});});
ol.appendChild(h('li',null,row));
});
var shareB=K.iconBtn('share','Share your career',function(){share(stories('shareText',[p],'')||'');},'pst-share');
return K.panelScreen({title:'TIMELINE',cls:'pui-panel--timeline',scrollKey:'tl-'+ui.fmt,body:body,right:shareB,
sub:K.chipRow(TL_FMTS,ui.fmt,function(id){ui.fmt=id;K.refresh();},'Format')});
},'Career timeline');


var PERSONA_LINE={sledger:'THE SLEDGER: says it to your face, then says it again',silent:'THE SILENT TYPE: lets the stare do it',
showman:'THE SHOWMAN: celebrates, posts, celebrates the post',veteran:'THE VETERAN: seen it all, mostly from you'};
var STAGE_WORD={emerging:'A RIVALRY IS BORN',heated:'HEATING UP',bitter:'BAD BLOOD',settled:'SETTLED IN A SHOWDOWN',showdown:'THE SHOWDOWN',respect:'RESPECT',faded:'FADED',
won:'YOU WON IT'};





var MOMENT_IC={born:'rival',first_blood:'star',revenge:'up',hundred:'medal',dropped_him:'down',showdown:'trophy',showdown_set:'calendar',
duel_won:'up',duel_lost:'down',farewell_set:'flag',end:'flag'};
var ROLE_WORD={batter:'BATTER',pace:'FAST BOWLER',spin:'SPINNER',allrounder_pace:'ALL-ROUNDER',allrounder_spin:'ALL-ROUNDER'};
function ordinalW(n){var s=['TH','ST','ND','RD'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function cardCtx(m){
if(!m)return'';
var bits=['SEASON '+m.season];
if(m.comp)bits.push(upper(m.comp)+(m.stage?' · '+upper(m.stage):''));
if(m.ground)bits.push(upper(m.ground));
return bits.map(function(x,i){return i<2?x.replace(/ /g,'\u00a0'):x;}).join('\u00a0· ');
}
var RV={busy:false,warming:null};

function openScorecard(p,id){
var B=TC.ProBook;
if(!B||typeof B.card!=='function'||RV.busy|| !id)return;
RV.busy=true;
B.card(p,id).then(function(c){
RV.busy=false;
var x=c&&typeof B.expand==='function'?B.expand(c):null;
if(!x){K.toast({text:'No record of that match.'});return;}
K.open('scorecard',{scorecard:x.scorecard,teams:x.teams,result:x.result,level:x.level,context:cardCtx(x.meta),innings:0});
},function(){RV.busy=false;});
}

function storyRow(p,e,i){
var B=TC.ProBook,has=e.card&&B&&typeof B.hasCard==='function'?B.hasCard(p,e.card):false;
if(has===null&&B&&typeof B.warm==='function'&&RV.warming!==p.id){
RV.warming=p.id;
B.warm(p).then(function(){if(S().screen==='rival')K.refresh();});
}
var kids=[h('small','num',{text:'S'+e.s}),h('span','pst-rmo-ic',null,icon(MOMENT_IC[e.kind]||'rival')),h('span','pst-rmo-t',{text:e.text})];
if(has===true)return tap('pst-rmo is-card',{'data-fid':'rv-card-'+i,'aria-label':e.text+' Open the scorecard'},kids.concat([icon('next','pst-rmo-go')]),function(){openScorecard(p,e.card);});
return h('div','pst-rmo',null,kids);
}
function rlog(list){
return h('ul','pst-rlog',null,list.map(function(e){return h('li',null,[h('small','num',{text:'S'+(e.season||e.s||'')}),h('span',null,{text:e.text||e.t||''})]);}));
}


var PK={open:false,ask:null};
function tallyLine(x){
if(!x.m)return'NOT MET YET';
var n=function(k,one,many){return k+'\u00a0'+(k===1?one:many);};
return[n(x.m,'MEETING','MEETINGS'),pron(x.kind==='bowler'?'{HE} GOT YOU ':'YOU GOT {HIM} ',x)+(x.outs===1?'ONCE':x.outs+' TIMES'),
n(x.runs,'RUN','RUNS')+' OFF '+n(x.balls,'BALL','BALLS')].join('\u00a0· ');
}
SU.rivalPicker=function(p,opts){
var C=stories('rivalChoice',[p],null),out=[];
if(!C)return out;
var at=S().screen+':'+p.id;
if(PK.at!==at)PK={open:false,ask:null,at:at};
if(C.left&&C.now)out.push(h('p','pst-rv-flag',{'data-fid':'rv-left'},[icon('info'),h('span',null,{text:'You no longer meet '+C.now.name+' in matches. Pick a new rival.'})]));
if(!C.can){out.push(h('p','sec-note',{'data-fid':'rv-why',text:C.why||''}));return out;}
if(opts&&opts.fold&& !PK.open){
out.push(btn('btn-secondary btn-block',[icon('rival'),h('span',null,{text:C.now?'PICK A NEW RIVAL':'PICK A RIVAL'})],function(){PK.open=true;PK.ask=null;K.refresh();},{fid:'rv-change'}));
return out;
}
out.push(h('p','sec-note',{text:C.now&& !C.left?'You can do this once a season. The rivalry with '+C.now.name+' ends when you pick.':'The rival you pick gets a story of his own in your matches, the press and the Feed.'}));
out.push(h('ul','pfm-sides',{'data-fid':'rv-picks'},arr(C.picks).map(function(x,i){
var ask=PK.ask===x.key,nm=h('b','tc-fit',null,K.nameEl('span',null,upper(x.name)));

if(TC.NameCard)nm=TC.NameCard.btn({id:x.id,name:x.name,short:x.short,team:x.team,nation:x.nation,world:true},nm,'tc-nbtn--block',{kind:'pro'});
return h('li','pfm-side',null,[
h('div','pfm-side-top',null,[h('span','pst-pick-face',null,portrait(x.look||worldLook(x.id),nationKit(x.nation||p.nation),'pst-pick-img',{size:96})),
h('div','pfm-side-t',null,[nm,h('small',null,{text:dotGlue([ROLE_WORD[x.role]||'',upper(x.team||'')].filter(Boolean).join(' · '))}),
h('small','num'+(x.m?' is-yes':''),{text:tallyLine(x)})]),
ask?null:btn('btn-secondary btn-sm pfm-side-ask',[h('span',null,{text:'PICK'})],function(){PK.ask=x.key;K.refresh();},{fid:'rv-pick-'+i,label:'Pick '+x.name})]),
ask?h('div','pfm-confirm',{role:'group','aria-label':'Confirm: '+x.name},[
h('p','pfm-confirm-q',{text:'Make '+x.name+' your rival?'}),
h('div','pfm-confirm-btns',null,[
btn('btn-secondary pfm-keep',[h('span',null,{text:'NOT NOW'})],function(){PK.ask=null;K.refresh();},{fid:'rv-pick-no'}),
btn('btn-primary pfm-go',[h('span',null,{text:'YES'})],function(){
PK.ask=null;PK.open=false;
K.act('onPickRival',[x.key],function(res){if(!res)stories('pickRival',[p,x.key],null);K.refresh();});
},{fid:'rv-pick-yes',label:'Yes, '+x.name})])]):null]);
})));
return out;
};
function nemesisBody(p,R,ui,body){
var look=R.look||worldLook(R.id),h2=R.h2h||{},plan=R.plan,dr=R.duelRec||{won:0,lost:0};

body.push(h('div','pst-rival',{style:{'--heat':String(clamp(num(R.heat,0),0,100)/100)}},[
h('div','pst-rival-head',null,[h('small',null,{text:STAGE_WORD[R.stage]||'RIVALRY'}),h('b','tc-fit',null,K.nameEl('span',null,upper(R.name)))]),
h('div','pst-rival-face',null,[portrait(look,nationKit(R.nation||'NAM'),'pst-rival-img',{size:160,expression:'smug'}),R.nation?K.flag(R.nation,'pst-rival-flag'):null]),
h('div','pst-rival-id',null,[h('span',null,{text:upper(R.team||'')}),h('p',null,{text:PERSONA_LINE[R.persona]||''})]),
h('div','pst-heat',null,[h('small',null,{text:'HEAT'}),K.meter(clamp(num(R.heat,0),0,100)/100,'pst-heat-m','Rivalry heat'),h('b','num',{text:String(Math.round(num(R.heat,0)))})])
]));
body.push(h('div','pui-stats pui-stats--4',null,[K.statTile(String(h2.m||0),'MEETINGS'),K.statTile(String(h2.outs||0),pron(R.kind==='bowler'?'{HE} GOT YOU':'YOU GOT {HIM}',R)),
K.statTile(fmtInt(h2.runs||0),R.kind==='bowler'?'YOUR RUNS':pron('{HIS} RUNS',R)),K.statTile(dr.won+'\u2013'+dr.lost,'DUELS')]));

var CH=stories('rivalChoice',[p],null),gone= !!(CH&&CH.left);
if(gone)body.push(label('PICK A NEW RIVAL'));
if(gone)SU.rivalPicker(p).forEach(function(x){body.push(x);});

if(R.next)body.push(h('div','pst-rv-next',null,[icon('trophy'),h('span',null,[h('b',null,{text:'THE SHOWDOWN'}),h('span',null,{text:dotGlue(upper(R.next.stage+(R.next.opp?' · v '+R.next.opp:'')))})])]));
var mk=R.mood&&R.mood.k?R.mood.k:null;
if(mk)body.push(h('p','pst-rv-flag'+(mk==='harder'?' is-hot':''),null,[icon(mk==='harder'?'flame':'snow'),h('span',null,{text:pron(mk==='harder'?'{HE} HAS READ WHAT YOU SAID. {HE} IS COMING HARDER.':'YOUR KIND WORDS HAVE COOLED {HIM}. FOR NOW.',R)})]));
if(R.retiring===p.season)body.push(h('p','pst-rv-flag',null,[icon('flag'),h('span',null,{text:pron('{HIS} LAST SEASON. {HE} HAS ASKED FOR ONE MORE GO AT YOU.',R)})]));
if(R.quote)body.push(h('blockquote','pst-quote',{text:R.quote}));
if(plan){
body.push(label(pron('{HIS} PLAN FOR YOU',R)));
body.push(h('div','pst-plan',null,[h('b','pst-plan-k',{text:plan.tactic?plan.tactic.label:pron('{HIS} PLAN',R)}),h('p',null,{text:plan.tactic?plan.tactic.note:plan.note}),
plan.adapt?h('div','pst-plan-ad',null,[h('b',null,{text:plan.adapt.label}),h('span',null,{text:plan.adapt.note})]):null,
plan.field&&plan.field.length?h('ul','pst-plan-field',null,plan.field.map(function(f){return h('li',null,[icon('pin'),h('b',null,{text:f.label}),h('span',null,{text:f.why})]);})):null,
h('small',null,{text:pron(R.kind==='bowler'?'In your matches {he} bowls it and {his} captain sets the field. {He} learns from every ball {he} bowls you.':'In your matches {he} bats against you this way. {He} learns from every ball you bowl {him}.',R)})]));
}
var mom=arr(R.moments).slice().reverse();
body.push(label('THE STORY SO FAR',mom.some(function(e){return e.card;})?h('span','pui-label-note',{text:'TAP FOR THE SCORECARD'}):null));
body.push(mom.length?h('div','pst-rmos',null,mom.map(function(e,i){return storyRow(p,e,i);})):rlog(arr(R.events).slice().reverse()));
var words=arr(R.words).slice().reverse();
if(words.length){
body.push(label('THE WORDS',h('span','pui-label-note',{text:pron('{HERS} AND YOURS',R)})));
body.push(h('ul','pst-words',null,words.slice(0,ui.words).map(function(w){
return h('li','pst-word pst-word--'+(w.by==='you'?'you':'him'),null,[h('small',null,{text:w.by==='you'?'YOU':pron('{HIM}',R)}),h('span',null,{text:w.t})]);
})));
if(words.length>ui.words)body.push(btn('btn-secondary btn-sm btn-block',[h('span',null,{text:'MORE WORDS'})],function(){ui.words+=12;K.refresh();},{fid:'rv-words-more'}));
}
if(!gone&&CH){body.push(label('A NEW RIVAL'));SU.rivalPicker(p,{fold:true}).forEach(function(x){body.push(x);});}
}
function selBody(p,X,body){
var look=X.look||worldLook(X.id),lead=clamp(num(X.lead,0),-1,1),nat=X.nation||p.nation;
body.push(h('div','pst-rival pst-rival--sel',null,[
h('div','pst-rival-head',null,[h('small',null,{text:'THE SELECTION RIVAL'}),h('b','tc-fit',null,K.nameEl('span',null,upper(X.name)))]),
h('div','pst-rival-face',null,[portrait(look,nationKit(nat),'pst-rival-img',{size:160}),K.flag(nat,'pst-rival-flag')]),
h('div','pst-rival-id',null,[h('span',null,{text:dotGlue((ROLE_WORD[X.role]||'TEAM-MATE')+(X.team?' · '+upper(X.team):''))}),
h('p',null,{text:'A team-mate after your place. The selectors compare the two of you every match, out loud.'})])
]));
body.push(label('THE RACE FOR THE PLACE'));
body.push(h('div','pst-race',{style:{'--lead':String((lead+1)/2)}},[
h('div','pst-race-bar',{role:'img','aria-label':lead>0.1?'You are ahead':lead< -0.1?pron('{He} is ahead',X):'Neck and neck'},[h('i','pst-race-fill'),h('i','pst-race-mid')]),
h('div','pst-race-rows',null,[h('div','pst-race-you',null,[h('small',null,{text:'YOU'}),h('b',null,{text:X.you||'\u2014'})]),
h('div','pst-race-him',null,[h('small',null,{text:upper(K.shortName?K.shortName(X.name):X.short||X.name)}),h('b',null,{text:X.him||'\u2014'})])]),
h('p','pst-race-say',{text:lead>0.1?'The selectors lean your way.':lead< -0.1?pron('The selectors lean {his} way. Runs and wickets change their minds.',X):'Neck and neck. The selectors have ordered more tea.'})
]));
if(arr(X.events).length){body.push(label('THE SELECTORS\u2019 NOTEBOOK'));body.push(rlog(X.events));}
}
function capBody(p,C,body){
var look=C.look||worldLook(C.id),plan=C.plan;
body.push(h('div','pst-rival pst-rival--cap',{style:{'--heat':String(clamp(num(C.heat,0),0,100)/100)}},[
h('div','pst-rival-head',null,[h('small',null,{text:'THE RIVAL CAPTAIN'}),h('b','tc-fit',null,K.nameEl('span',null,upper(C.name)))]),
h('div','pst-rival-face',null,[portrait(look,nationKit(C.nation||p.nation),'pst-rival-img',{size:160,expression:'smug'}),C.nation?K.flag(C.nation,'pst-rival-flag'):null]),
h('div','pst-rival-id',null,[h('span',null,{text:upper(C.team||'')}),h('p',null,{text:PERSONA_LINE[C.persona]||''})]),
h('div','pst-heat',null,[h('small',null,{text:'HEAT'}),K.meter(clamp(num(C.heat,0),0,100)/100,'pst-heat-m','Rivalry heat'),h('b','num',{text:String(Math.round(num(C.heat,0)))})])
]));
body.push(h('div','pui-stats pui-stats--3',null,[K.statTile(String(C.met||0),'MET'),K.statTile(String(C.w||0),'YOUR SIDE WON'),K.statTile(String(C.l||0),pron('{HIS} SIDE WON',C))]));
if(plan){
body.push(label(pron('{HIS} TRAP FOR YOU',C)));
body.push(h('div','pst-plan',null,[h('b','pst-plan-k',{text:plan.tactic?plan.tactic.label:pron('{HIS} PLAN',C)}),h('p',null,{text:plan.tactic?plan.tactic.note:plan.note}),
plan.field&&plan.field.length?h('ul','pst-plan-field',null,plan.field.map(function(f){return h('li',null,[icon('pin'),h('b',null,{text:f.label}),h('span',null,{text:f.why})]);})):null,
h('small',null,{text:pron('Against {his} side, every bowler {he} has bowls to it while you are in.',C)})]));
}
if(arr(C.events).length){body.push(label('THE STORY SO FAR'));body.push(rlog(C.events));}
}


var RV3_HEAD={contender:'THE CONTENDER',throne:'THE THRONE'};
var RV3_LINE={contender:'Close behind you in the world rankings, and after your place in them.',throne:'The No. 1. You have to take it from {him}.'};
function rkCell(n){return n?ordinalW(n):'OUT OF 30';}
function rv3Body(p,Y,body){
var look=Y.look||worldLook(Y.id),nat=Y.nation||p.nation,FW=upper(Y.fmt||''),kindW=Y.rk==='bowl'?'BOWLERS':Y.rk==='allround'?'ALL-ROUNDERS':'BATTERS';
body.push(h('div','pst-rival pst-rival--'+Y.kind,null,[
h('div','pst-rival-head',null,[h('small',null,{text:RV3_HEAD[Y.kind]||'THE RIVAL'}),h('b','tc-fit',null,K.nameEl('span',null,upper(Y.name)))]),
h('div','pst-rival-face',null,[portrait(look,nationKit(nat),'pst-rival-img',{size:160,expression:Y.kind==='contender'?'smug':null}),nat?K.flag(nat,'pst-rival-flag'):null]),
h('div','pst-rival-id',null,[h('span',null,{text:dotGlue(FW+' '+kindW+(Y.age?' · AGE '+Y.age:''))}),h('p',null,{text:pron(RV3_LINE[Y.kind]||'',Y)})])
]));
var you=Y.mine|0,him=Y.his|0,lead=you&&him?clamp((him-you)/6,-1,1):you?1:him? -1:0;
body.push(label('THE RACE · '+FW+' '+kindW));
body.push(h('div','pst-race',{style:{'--lead':String((lead+1)/2)}},[
h('div','pst-race-bar',{role:'img','aria-label':lead>0?'You are ranked above':lead<0?pron('{He} is ranked above',Y):'Level'},[h('i','pst-race-fill'),h('i','pst-race-mid')]),
h('div','pst-race-rows',null,[h('div','pst-race-you',null,[h('small',null,{text:'YOU'}),h('b','num',{text:rkCell(you)})]),
h('div','pst-race-him',null,[h('small',null,{text:upper(K.shortName?K.shortName(Y.name):Y.short||Y.name)}),h('b','num',{text:rkCell(him)})])]),
h('p','pst-race-say',{text:Y.kind==='throne'?(you===1?'The throne is yours.':pron('Take No. 1 and the throne is yours. If {he} retires still above you, it stays {his}.',Y))
:lead>0?pron('You are ahead. If {he} holds No. 1 above you at two season ends, the race is {hers}.',Y):pron('{He} is ahead of you. Two season ends at No. 1 and the race is {hers}.',Y)})
]));
var hist=arr(Y.hist);
if(hist.length){
body.push(label('SEASON BY SEASON'));
body.push(h('ul','pst-rlog',null,hist.slice().reverse().map(function(x){
return h('li',null,[h('small','num',{text:'S'+x[0]}),h('span','num',{text:dotGlue('YOU '+rkCell(x[1])+' · '+upper(K.shortName?K.shortName(Y.name):Y.short||Y.name)+' '+rkCell(x[2]))})]);
})));
}
if(arr(Y.events).length){body.push(label('THE STORY SO FAR'));body.push(rlog(Y.events));}
body.push(h('p','pst-rv-foot',{text:'From the world rankings, checked every few matches and at the end of each season.'}));
}
function bogeyBody(p,V,body){
var B=arr(V.bogey),X=arr(V.broken);
if(B.length){
body.push(label('THE BOGEY TEAMS',h('span','pui-label-note',{text:'NEVER BEATEN'})));
body.push(h('ul','pst-bogeys',null,B.map(function(b){

return h('li','pst-bogey',null,[icon('down'),h('b',null,{text:upper(b.name)}),h('span','num',{text:dotGlue(b.n+' PLAYED, NONE WON'+(b.d?' · '+b.d+' DRAWN':''))})]);
})));
}else body.push(K.empty('No bogey team. Every side you have played four times, you have beaten at least once.','rival'));
if(X.length){
body.push(label('BOGEYS BROKEN'));
body.push(h('ul','pst-bogeys',null,X.map(function(b){
return h('li','pst-bogey is-broken',null,[icon('check'),h('b',null,{text:upper(b.name)}),h('span','num',{text:'AT THE '+ordinalW(b.n|0)+' ATTEMPT · S'+b.s})]);
})));
}
body.push(h('p','pst-rv-foot',{text:'A bogey team: a side you have played four times or more and never beaten.'}));
}
var GREAT_KIND={nemesis:'THE RIVAL',selection:'THE SELECTION RIVAL',captain:'THE RIVAL CAPTAIN'};

function dotGlue(s){return String(s||'').replace(/ \u00b7 /g,'\u00a0\u00b7 ');}
function pastBody(p,V,body){
var G=arr(V.greatest),P=arr(V.past);
if(G.length){
body.push(label('YOUR GREATEST RIVALRIES',h('span','pui-label-note',{text:'THE LEGACY'})));
body.push(h('ol','pst-rgreats',null,G.map(function(g,i){
var look=g.look||worldLook(g.id);
return h('li','pst-rgreat',null,[h('span','pst-rgreat-n num',{text:String(i+1)}),h('span','pst-rgreat-face',null,portrait(look,nationKit(g.nation||p.nation),'pst-rgreat-img',{size:96})),
h('div','pst-rgreat-t',null,[(TC.NameCard?TC.NameCard.btn({id:g.id,name:g.name,world:true},h('b','tc-fit',null,K.nameEl('span',null,upper(g.name))),'tc-nbtn--block',{kind:'pro'}):h('b','tc-fit',null,K.nameEl('span',null,upper(g.name)))),
h('small',null,{text:dotGlue((GREAT_KIND[g.kind]||'THE RIVAL')+' · S'+g.since+(g.until?'\u2013'+g.until:'')+(g.why?' · '+g.why:''))}),
g.line?h('span','num',{text:dotGlue(g.line)}):null])]);
})));
}
if(P.length){
body.push(label('OLD RIVALS'));
body.push(h('ul','pst-rlog',null,P.map(function(x){

var et=x.ended?String(x.ended.text||''):'';
return h('li',null,[h('small','num',{text:'S'+x.since+'\u2013'+(x.ended?x.ended.season:'')}),
et&&et.indexOf(x.name)>=0?h('span',null,{text:et}):h('span',null,[K.nameEl('span',null,x.name),et?': '+et:''])]);
})));
}
}
PUI.define('rival',function(d){
var p=K.player(d),V=stories('rivals',[p],null)||{},R=V.nemesis||null;
var ui=S().ui.rival||(S().ui.rival={tab:null,words:6});
if(d&&d.tab){ui.tab=d.tab;d.tab=null;}
var tabs=[];
var BD=V.board||{};
if(R)tabs.push({id:'nemesis',label:'THE RIVAL'});
if(BD.c)tabs.push({id:'contender',label:'CONTENDER'});
if(BD.t)tabs.push({id:'throne',label:'THRONE'});
if(V.sel)tabs.push({id:'sel',label:'SELECTION'});
if(V.cap)tabs.push({id:'cap',label:'CAPTAIN'});
if(arr(V.bogey).length||arr(V.broken).length)tabs.push({id:'bogey',label:'BOGEY'});
if(arr(V.past).length||arr(V.greatest).length>(R?1:0))tabs.push({id:'past',label:'THE GREATEST'});

var CV=null,CU=TC.ProClassUI;
try{CV=CU&&TC.ProClass?TC.ProClass.view(p):null;}catch(eC){CV=null;}
var none= !tabs.length;
if(CV){if(none)tabs.push({id:'nemesis',label:'THE RIVAL'});tabs.push({id:'class',label:'THE CLASS'});}
var ids=tabs.map(function(t){return t.id;}),tab=ids.indexOf(ui.tab)>=0?ui.tab:CV&&none?'class':ids[0]||'nemesis',body=[];
if(tab==='class'&&CV)CU.body(p,CV,body);
else if(!tabs.length||(tab==='nemesis'&& !R)){body.push(K.empty('No rival yet.','rival'));SU.rivalPicker(p).forEach(function(x){body.push(x);});}
else if(tab==='nemesis')nemesisBody(p,R,ui,body);
else if(tab==='contender'&&BD.c)rv3Body(p,BD.c,body);
else if(tab==='throne'&&BD.t)rv3Body(p,BD.t,body);
else if(tab==='sel')selBody(p,V.sel,body);
else if(tab==='cap')capBody(p,V.cap,body);
else if(tab==='bogey')bogeyBody(p,V,body);
else pastBody(p,V,body);
return K.panelScreen({title:tabs.length>1?'RIVALS':'THE RIVAL',cls:'pui-panel--rival',scrollKey:'rival-'+tab,body:body,
sub:tabs.length>1?K.chipRow(tabs,tab,function(id){ui.tab=id;K.refresh();},'Rivals'):null});
},'Rivals');


var RM_KICK={born:'A RIVALRY IS BORN',showdown:'THE SHOWDOWN',respect:'RESPECT',tribute:'A TRIBUTE',won:'YOU WON THE RIVALRY',left:'THE RIVALRY ENDS',sel:'THE SELECTION RIVAL',
cap:'THE RIVAL CAPTAIN',bogey:'THE BOGEY IS BROKEN',

contender:'THE CONTENDER',throne:'THE THRONE',crown:'THE THRONE IS YOURS',lost:'THE RIVALRY IS LOST'};
var RM_IC={born:'rival',showdown:'trophy',respect:'medal',tribute:'flag',won:'trophy',left:'flag',sel:'rival',cap:'rival',bogey:'check',
contender:'up',throne:'trophy',crown:'trophy',lost:'down'};


SU.selBody=selBody;
SU.rivalMoment=function(m,p,o){
o=o||{};
if(!m|| !p){if(o.onDone)o.onDone();return;}
var kit=nationKit(m.nation||p.nation),look=m.look||worldLook(m.id),beats=[];
var kick=m.kind==='won'&&m.who==='selection'?'THE PLACE IS YOURS':RM_KICK[m.kind]||'THE RIVAL';
var extra=function(){
var x=m.h2h;
if(m.kind==='born'&&x)return h('div','pst-rv-chips num',null,[h('span',null,{text:(x.m|0)+' MEETINGS'}),
h('span',null,{text:pron(m.rk==='bowler'?'{HE} GOT YOU ':'YOU GOT {HIM} ',m)+(x.outs|0)}),h('span',null,{text:(x.runs|0)+' OFF '+(x.balls|0)})]);
if(m.kind==='showdown'&&m.quote)return h('blockquote','pst-rv-quote',{text:m.quote});
if(m.kind==='tribute'&&m.tally)return h('div','pst-rv-tally',null,[h('small',null,{text:'THE FINAL TALLY'}),h('b','num',{text:upper(m.tally)})]);
if(m.kind==='sel'&&(m.you||m.him))return h('div','pst-rv-chips num',null,[h('span',null,{text:'YOU · '+(m.you||'\u2014')}),h('span',null,{text:pron('{HIM} · ',m)+(m.him||'\u2014')})]);
return null;
};
beats.push({id:'card',build:function(){
var who;
if(m.kind==='respect'){
var yk=nationKit(p.nation);
who=h('div','pst-rv-pair',null,[h('div','pst-face pst-face--sm',{style:{'--kit':yk.shirt,'--kit2':yk.accent}},portrait(K.lookOf(p),yk,'pst-face-img',{size:160})),
h('span','pst-rv-hand',{'aria-hidden':'true'}),
h('div','pst-face pst-face--sm',{style:{'--kit':kit.shirt,'--kit2':kit.accent}},portrait(look,kit,'pst-face-img',{size:160}))]);
}else if(m.kind==='bogey'){
who=h('div','pst-rv-crest',null,K.crest({name:m.name,short:m.short||String(m.name||'').split(' ').map(function(w){return w.charAt(0);}).join('').slice(0,3),kit:{shirt:'#14264A',accent:'#C8F03C'}},'pst-crest'));
}else{
who=h('div','pst-face',{style:{'--kit':kit.shirt,'--kit2':kit.accent}},portrait(look,kit,'pst-face-img',{size:200,expression:m.kind==='tribute'||m.kind==='won'?null:'smug'}));
}
var sub=m.kind==='showdown'?upper((m.stage||'the final')+(m.opp?' · v '+m.opp:'')):m.kind==='bogey'?(m.n?'AT THE '+ordinalW(m.n|0)+' ATTEMPT':'')
:upper([m.team||'',m.kind==='sel'?'AFTER YOUR PLACE':''].filter(Boolean).join(' · '));
return h('div','pst-rv pst-rv--'+m.kind,null,[
h('div','pst-kicker',null,[icon(RM_IC[m.kind]||'rival'),h('span',null,{text:kick})]),
who,

h('div','pst-title',null,[m.kind==='bogey'?h('b','pst-rv-side',{text:upper(m.name||'')}):h('b','tc-fit',null,K.nameEl('span',null,upper(m.name||''))),
sub?h('span',null,{text:dotGlue(sub)}):null]),
extra(),
m.line?h('p','pst-rv-line',{text:m.line}):null
]);
},enter:function(){
var snd={born:['crowd_ooh','callout'],showdown:['reveal_epic','pa_chime'],respect:['crowd_claps','crowd_cheer'],tribute:['crowd_claps','crowd_cheer'],
won:['level_up','reveal_epic'],sel:['callout','pa_chime'],cap:['crowd_ooh','callout'],bogey:['crowd_cheer','level_up']}[m.kind]||['callout'];
sfxAny(snd,{intensity:0.6});
haptic(30);
}});
if(m.kind==='respect'&&m.sub)beats.push({id:'press',build:function(){
return h('div','pst-rv pst-rv--press',null,[h('div','pst-kicker',null,[icon('news'),h('span',null,{text:'THE BACK PAGE'})]),
h('blockquote','pst-rv-quote is-big',{text:m.sub}),h('p','pst-sub',{text:pron('FROM AN OLD RIVAL, IN THE PAPER.',m)})]);
},enter:function(){sfx('card_sweep');}});
playMoment('pst-moment--rival pst-moment--rv-'+m.kind,beats,o.onDone);
};









SU.tale=function(t,p,o){
o=o||{};
if(!t|| !t.choices|| !t.choices.length){if(o.onDone)o.onDone();return null;}
var st={picked:false,res:null},box=h('div','pst-tale');
var paint=function(){
box.innerHTML='';
var r=st.res,head=[h('div','pst-kicker pst-tale-kick',null,[icon(t.icon||'star'),h('span',null,{text:t.kicker||'OFF THE FIELD'})]),
h('b','pst-tale-t',{text:upper(t.title)})];
if(!r){
append(box,head.concat([h('p','pst-tale-x',{text:t.text}),
h('div','pst-tale-ch',{role:'group','aria-label':'Your choice'},t.choices.map(function(c,i){
var b=btn('btn-secondary btn-block pst-tale-opt',[h('span','pst-tale-opt-t',null,[h('b',null,{text:c.label}),c.sub?h('small',null,{text:c.sub}):null]),icon('next')],function(){
if(st.picked)return;
st.picked=true;
var res=null;
try{res=o.onPick?o.onPick(c.id):null;}catch(e){if(window.console)console.warn('[TC.ProStoriesUI] tale',e);}
st.res=res&&res.ok?res:{ok:true,label:c.label,text:'',chips:[]};
sfx('ui_confirm',{volume:0.6});
paint();
},{fid:'tale-'+c.id});
if(i===0)b.setAttribute('data-primary','');
return b;
}))].concat(o.later===false?[]:[


h('div','pst-tale-foot pst-tale-later',null,btn('btn-ghost btn-block pst-tale-later-b',[h('span',null,{text:'DECIDE LATER'})],function(){K.closeModal(true);},{fid:'tale-later',back:true}))])));
}else{


var go=btn('btn-primary btn-block',[h('span',null,{text:o.doneText||'CONTINUE'}),icon('next')],function(){K.closeModal(true);},{fid:'tale-ok'});
go.setAttribute('data-primary','');
append(box,head.concat([h('span','pst-tale-pick',{text:upper(r.label)}),h('p','pst-tale-x',{text:r.text}),
r.chips&&r.chips.length?h('div','pst-fxs pst-tale-fx',null,r.chips.map(function(c){
return h('span','pst-fx '+(c.up?'is-up':'is-down')+(c.k==='heat'?' is-heat':''),{text:c.text});
})):h('div','pst-fxs pst-tale-fx',null,h('span','pst-fx',{text:'NOTHING MUCH CHANGED'})),
h('div','pst-tale-foot is-stuck',null,go)]));
}
};
paint();



var el=K.openModal(box,{cls:'pui-modal-card--tale',label:t.title,arm:K.ARM_MS||600,onClose:function(){
if(!st.picked){
st.picked=true;
try{if(o.onLater)o.onLater();}catch(e){if(window.console)console.warn('[TC.ProStoriesUI] tale later',e);}
}
if(o.onDone)o.onDone();
}});

if(el)el.addEventListener('click',function(ev){if(ev.target===el){ev.stopImmediatePropagation();ev.preventDefault();}},true);
sfxAny(['card_sweep','callout'],{intensity:0.5});
return el;
};

SU._qaTale=function(p,id,pick){
var Tl=TC.ProTales;
if(!Tl|| !p)return null;

var R=p.stories&&p.stories.rival,facts=id==='praise'&& !R?{rival:{id:'qa-rival',name:'Brendon Kettleworth',short:'KETTLEWORTH',kind:'bowler',heat:44,stage:'heated'}}:null;
var v=Tl._force(p,id,facts);
if(!v)return null;

var el=SU.tale(v,p,{onPick:function(c){return Tl.choose(p,c);},onAuto:function(){return null;}});


if(pick){if(el)el.__armUntil=0;var b=el&&el.querySelector('[data-fid="tale-'+pick+'"]');if(b)b.click();}
return el;
};





SU.bodyCall=function(c,p,o){
o=o||{};
if(!c){if(o.onDone)o.onDone();return null;}
var box=h('div','pst-tale pst-body',{'data-fid':'body-'+c.kind});
var go=btn('btn-primary btn-block',[h('span',null,{text:c.go||'CONTINUE'}),icon('next')],function(){K.closeModal(true);},{fid:'body-go'});
go.setAttribute('data-primary','');
append(box,[h('div','pst-kicker pst-tale-kick',null,[icon('calendar'),h('span',null,{text:c.kicker})]),h('b','pst-tale-t',{text:upper(c.title)}),
h('p','pst-tale-x',{text:c.text})].concat((c.lines||[]).map(function(l){return h('p','pst-tale-x',{text:l});}))
.concat(c.cheat?[h('p','pst-tale-x',{text:c.cheat})]:[]).concat([h('div','pst-tale-foot is-stuck',null,go)]));
var el=K.openModal(box,{cls:'pui-modal-card--tale',label:c.title,onClose:function(){if(o.onDone)o.onDone();}});
sfxAny(['card_sweep','callout'],{intensity:0.5});
return el;
};


var SET_ROWS=[
{key:'press',t:'PRESS CONFERENCES',items:[['off','OFF'],['big','BIG MOMENTS'],['often','OFTEN'],['every','EVERY MATCH']]},
{key:'ratings',t:'PLAYER RATINGS',items:[['off','OFF'],['big','BIG MATCHES'],['every','EVERY MATCH']]},
{key:'rival',t:'THE RIVAL',items:[['off','OFF'],['on','ON']]},
{key:'awards',t:'AWARDS NIGHT',items:[['results','RESULTS ONLY'],['ceremony','THE CEREMONY']]},
{key:'callups',t:'CALL-UP MOMENTS',items:[['short','SHORT'],['full','FULL']]}
];
SU.storySettings=function(p){
var box=h('div','pst-settings');
var paint=function(){
box.innerHTML='';
var set=stories('settings',[p],{})||{};

if(K.DIFF_ITEMS&&K.hasHandler('onDifficulty')){
var dv=p&&(p.difficulty==='rookie'||p.difficulty==='easy'||p.difficulty==='hard')?p.difficulty:'normal';

append(box,[h('h3','pui-celebs-t',{text:'DIFFICULTY'}),
TC.Diff.picker({value:dv,label:'Difficulty',onPick:function(v){K.call('onDifficulty',v);paint();}})||
K.segmented(K.DIFF_ITEMS,dv,function(v){K.call('onDifficulty',v);paint();},'Difficulty','pst-set-seg'),

TC.Diff.bowl?h('p','sec-note pdiff-bowl',null,[h('b',null,{text:'BOWLING'}),h('span',null,{text:TC.Diff.bowl(dv)})]):null,
h('p','sec-note',{text:'Your own balls only.'})]);
}


if(K.hasHandler('onKeepLook')&&TC.UI&&typeof TC.UI.switchBtn==='function'){
var kept= !!(p&&p.appearance&&p.appearance.keepLook===true);
append(box,[h('h3','pui-celebs-t',{text:'LOOKS'}),h('div','pst-set-row',null,[
h('span','pst-set-txt',null,[h('b',null,{text:'KEEP MY LOOK'}),h('small',null,{text:'Your face stays as you made it. Off: it ages with the seasons.'})]),
TC.UI.switchBtn(kept,'Keep my look',function(v){K.call('onKeepLook',v);K.refresh();})])]);
}
append(box,[h('h3','pui-celebs-t',{text:'CAREER STORIES'}),h('p','sec-note',{text:'A scene switched off still happens, quietly.'})]);
SET_ROWS.forEach(function(r){
append(box,[h('small','pst-set-l',{text:r.t}),K.segmented(r.items.map(function(x){return{id:x[0],label:x[1]};}),set[r.key],function(v){
stories('setSetting',[p,r.key,v]);
K.call('onStoriesSetting',r.key,v);
paint();
},'Stories '+r.key,'pst-set-seg')]);
});
};
paint();
K.openModal(box,{cls:'pui-modal-card--settings',label:'Career stories settings'});
};


PUI.define('retire_prompt',function(d){
var p=K.player(d),pr=d.prompt||stories('retirePrompt',[p],null)||{why:'You can call it a day whenever you like.',options:['now','season','later']};


var over= !!(p&&p.cur&&(p.cur.ended|| !(p.cur.queue&&p.cur.queue.length)));
var opt={
now:over?['RETIRE NOW','This season was your last. Its last match was your farewell.']:['RETIRE AT THE END OF THIS SEASON','The last match of the season is your farewell.'],
season:['ONE LAST SEASON','A farewell tour: every ground says goodbye. The last match of next season is the end.'],
series:['A FAREWELL SERIES','The next international series is your last. The final game, the guard of honour.'],
later:['NOT YET','There\'s cricket in these legs yet.']
};
var body=[h('div','pst-retq',null,[K.portraitImg(K.lookOf(p),K.kitOf(K.nationOf(p.nation)),'pst-retq-img',null,true),h('div',null,[h('small',null,{text:'AGE '+p.age+' · SEASON '+p.season}),
h('b',null,{text:'IS IT TIME?'}),h('p',null,{text:pr.why})])])];
body.push(h('div','pst-retopts',null,arr(pr.options).map(function(k){
return K.tap('pst-retopt'+(k==='later'?' is-later':''),{'data-fid':'retire-'+k},[h('b',null,{text:opt[k][0]}),h('span',null,{text:opt[k][1]})],function(){
K.act('onRetirePlan',[k],function(){K.open('hub',{});});
});
})));
return K.panelScreen({title:'THE BIG DECISION',noBack:true,cls:'pui-panel--retire',scrollKey:'retire',body:body});
},'Retirement',true);

function parentWord(p){try{var K=TC.ProFamily&&TC.ProFamily.cast?TC.ProFamily.cast(p):null;return K&&K.par&&K.par.word==='dad'?'dad':'mum';}catch(e){return'mum';}}
PUI.define('farewell',function(d){
var p=K.player(d),R=stories('retirement',[p],null)||{options:[]},ui=S().ui.farewell||(S().ui.farewell={});


var L=R.last||null,guard= !L||L.guard;
var body=[h('div','pst-guard'+(guard?'':' is-quiet'),null,[guard?h('div','pst-guard-line',{'aria-hidden':'true'},[0,1,2,3,4,5].map(function(i){return h('i',null,{style:{'--i':String(i)}});})):null,
h('small',null,{text:'THE LAST MATCH'+(L&&L.opp?' · V '+upper(L.opp):'')}),h('b',null,{text:guard?'THE GUARD OF HONOUR':'THE ANNOUNCEMENT'}),
h('p',null,{text:guard?'Both sides lined up at the boundary edge, bats raised. The crowd stood. Somebody in the members\' stand cried into a handkerchief.'
:'You told the dressing room first, after the last match of the season. Then the press, then your '+parentWord(p)+', who already knew.'}),
L&&L.figs?h('span','pst-guard-figs num',{text:'YOUR LAST DAY: '+upper(L.figs)+(L.won?' · A WIN':'')}):null])];
if(R.rivalTribute)body.push(h('blockquote','pst-quote',{text:R.rivalTribute}));

if(R.home&&R.home.length){
body.push(label('FROM HOME'));
body.push(h('ul','pst-home',{'data-fid':'farewell-home'},R.home.map(function(x){return h('li',null,[h('small',null,{text:x.name||''}),h('span',null,{text:x.text})]);})));
}
body.push(label('YOUR FAREWELL SPEECH'));
body.push(h('div','pst-speech-list',null,R.options.map(function(o){
return K.tap('pst-ans pst-ans--'+o.tone+(ui.tone===o.tone?' is-on':''),{'data-fid':'farewell-'+o.tone},[h('small',null,{text:TONE_LABEL[o.tone]}),h('span',null,{text:o.text})],function(){
ui.tone=o.tone;
stories('farewellSpeech',[p,o.tone]);
K.act('onFarewellSpeech',[o.tone],function(){K.open('documentary',{});});
});
})));
return K.panelScreen({title:'FAREWELL',noBack:true,cls:'pui-panel--retire',scrollKey:'farewell',body:body});
},'Farewell',true);
PUI.define('documentary',function(d){
var p=K.player(d),chapters=stories('documentary',[p],[])||[],ui=S().ui.doc||(S().ui.doc={i:0,id:null});
if(ui.id!==p.id){ui.id=p.id;ui.i=0;}
var i=clamp(ui.i,0,Math.max(0,chapters.length-1)),c=chapters[i]||{title:'THE END',text:''};
var body=[h('div','pst-doc tx-item',null,[
i===0?h('div','pst-doc-face',null,portrait(K.lookOf(p),K.kitOf(K.nationOf(p.nation)),'pst-doc-img',{size:200})):null,
h('small','num',{text:'CHAPTER '+(i+1)+' OF '+chapters.length+(c.kicker?' · '+c.kicker:'')}),
h('b','pst-doc-t',{text:c.title}),
c.text?h('p',null,{text:c.text}):null,
c.lines?h('ul','pst-doc-lines',null,c.lines.map(function(l){return h('li',null,{text:l});})):null,
c.table?K.table([{t:'FORMAT',k:'label'},{t:'M',k:'m'},{t:'RUNS',k:'runs'},{t:'AVG',k:'avg'},{t:'HS',k:'hs'},{t:'100s',k:'h100'},{t:'WKTS',k:'wkts'},{t:'BEST',k:'bbi'}],c.table,{key:'doc',compact:true}):null
])];
var last=i>=chapters.length-1;
var go=K.btn('btn-primary btn-block',[h('span',null,{text:last?'THE HALL OF FAME':'NEXT CHAPTER'}),icon('next')],function(){
if(last){K.act('onDocumentaryDone',[],function(){K.open('hof',{});});return;}
ui.i=i+1;K.refresh();
},{fid:'doc-next'});
go.setAttribute('data-primary','');
var skip=K.btn('btn-secondary btn-sm',[h('span',null,{text:'SKIP'}),icon('skip')],function(){K.act('onDocumentaryDone',[],function(){K.open('hof',{});});},{fid:'doc-skip'});
return K.panelScreen({title:'THE DOCUMENTARY',noBack:true,cls:'pui-panel--doc',scrollKey:'doc-'+i,body:body,right:skip,foot:[go]});
},'Career documentary',true);
PUI.define('hof',function(d){
var p=K.player(d),hof=(p.stories&&p.stories.retire&&p.stories.retire.hof)||stories('hallOfFame',[p],null)||{};
var hall=stories('hall',[],[])||[];





var eyebrow=hof.level==='world'?'THE HALL OF FAME':hof.level==='national'?upper(K.nationOf(p.nation).name)+' HALL OF FAME':'THE CLUB HALL OF FAME';
var tierTxt=hof.tier&&upper(hof.tier)!==eyebrow?hof.tier:'';
var lineTxt=String(hof.line||'').replace(/^The [^.]{1,40} Hall of Fame\. /,'');
var listNote=hof.verdict&&hof.level!=='club'?hof.verdict.replace(/^Not the world Hall of Fame: it takes/,'The world Hall of Fame takes'):'';
var hasLists= !!((hof.marks&&hof.marks.length)||(hof.greats&&hof.greats.length));
var body=[h('div','pst-hof pst-hof--'+(hof.level||'club'),null,[
h('div','pst-hof-face',null,portrait(K.lookOf(p),K.kitOf(K.nationOf(p.nation)),'pst-hof-img',{size:200})),
h('small',null,{text:eyebrow}),
h('b','pst-hof-name tc-fit',null,K.nameEl('span',null,upper(p.name))),tierTxt?h('span','pst-hof-tier',{text:tierTxt}):null,
h('p',null,{text:lineTxt}),
hof.verdict&&(!listNote|| !hasLists)?h('p','pst-hof-verdict',{text:listNote||hof.verdict}):null,

(function(){var Fm=TC.ProFamily,t=null;try{t=Fm&&typeof Fm.hofLine==='function'?Fm.hofLine(p,hof):null;}catch(eF){t=null;}return t?h('p','pst-hof-home',{text:t}):null;})(),
hof.honour?h('div','pst-hof-shirt',null,[h('b','num',{text:'#'+(p.shirt||hof.honour.shirt||'')}),h('span',null,{text:hof.honour.text})]):null
])];

var cc=hof.career;
if(cc){
body.push(label('THE CAREER',h('span','pui-label-note num',{text:'AGE '+cc.from+'\u2013'+cc.to})));
body.push(h('div','pst-hof-card',null,[[cc.seasons,'SEASONS'],[cc.matches,'MATCHES'],[cc.runs,'RUNS'],cc.wkts>=10|| !cc.catches?[cc.wkts,'WICKETS']:[cc.catches,'CATCHES'],[cc.caps,'CAPS'],[cc.awards,'HONOURS']]
.map(function(x){return h('div',null,[h('b','num',{text:fmtInt(x[0])}),h('small',null,{text:x[1]})]);})));
}

var CSU=TC.CareerScoreUI;
if(CSU)body=body.concat(CSU.hofBlock(p,hof));

if(TC.ManagerRetireUI)body=body.concat(TC.ManagerRetireUI.hofBlock(p));
if(hof.marks&&hof.marks.length){
body.push(label('THE ALL-TIME LISTS'));
body.push(h('ul','pst-greats pst-marks',null,hof.marks.slice(0,4).map(function(m){
return h('li',m.rank&&m.rank<=25?'is-you':'',null,[h('b','tc-fit pst-great-n',null,[h('span',null,{text:m.format.toUpperCase()+' '+m.list+' · '+(m.rank?'#'+m.rank:'OUTSIDE THE TOP 200')})]),
h('span','num',{text:fmtInt(m.value)+(m.top?' · RECORD '+fmtInt(m.top.value):' · THE RECORD')})]);
})));
}



var greats=hofGreats(hof);
if(greats.length){
body.push(label('AMONG THE GREATS',hof.best?h('span','pui-label-note',{text:upper(hof.best.format)+' '+(hof.best.kind==='runs'?'RUN-SCORERS':'WICKET-TAKERS')}):null));

body.push(h('ul','pst-greats',null,greats.slice(0,5).map(function(g){return h('li',null,[K.nameBtn({id:g.id,name:g.name,world:true},d,h('b','tc-fit pst-great-n',null,K.nameEl('span',null,upper(g.name))),'pui-namebtn--tall pst-great-btn'),h('span','num',{text:fmtInt(g.value)+' '+g.format+' '+(g.kind==='runs'?'RUNS':'WICKETS')})]);})
.concat(hof.best?[h('li','is-you',null,[K.nameBtn({id:p.id,name:p.name,you:true},d,h('b','tc-fit pst-great-n',null,K.nameEl('span',null,upper(p.name)+' (YOU)')),'pui-namebtn--tall pst-great-btn'),h('span','num',{text:'#'+hof.best.rank+' ALL-TIME '+hof.best.format+' '+(hof.best.kind==='runs'?'RUN-SCORERS':'WICKET-TAKERS')})])]:[])));
}
if(listNote&&hasLists)body.push(h('p','pui-fine pst-hof-rule',{text:listNote}));

var past=CSU?CSU.pastList(p):null;
if(past)body=body.concat(past);
else if(hall.length>1){
body.push(label('YOUR HALL OF FAME',h('span','pui-label-note num',{text:hall.length+' CAREERS'})));
body.push(h('ul','pst-greats',null,hall.slice(0,6).map(function(x){return h('li',x.id===p.id?'is-you':'',null,[hallName(x,h('b','tc-fit pst-great-n',null,K.nameEl('span',null,upper(x.name)))),h('span','num',{text:x.tier+' · '+fmtInt(x.runs)+' R · '+x.wkts+' W'})]);})));
}

body=[h('div','pls-col pls-col--a',null,body.slice(0,1)),h('div','pls-col pls-col--b',null,body.slice(1))];
var next=K.btn('btn-primary',[h('span',null,{text:'NEXT GENERATION'}),icon('next')],function(){K.act('onHallDone',[true],function(){});},{fid:'hof-next',label:'The next generation: a new career from your hometown club'});
next.setAttribute('data-primary','');
var home=K.btn('btn-secondary is-iconic',[icon('home')],function(){K.act('onHallDone',[false],function(){});},{fid:'hof-home',label:'Back to the title'});
return K.panelScreen({title:'HALL OF FAME',noBack:true,cls:'pui-panel--hof',scrollKey:'hof',body:body,footCls:'panel-foot--row',foot:[home,next]});
},'Hall of Fame',true);



function hofGreats(hof){
var all=Array.isArray(hof&&hof.greats)?hof.greats:[],b=hof&&hof.best;
if(!b)return all;
var same=all.filter(function(g){return g&&g.kind===b.kind&&g.format===b.format;});
if(same.length>=3)return same;
var W=TC.World,list=[];
try{list=W&&typeof W.records==='function'?W.records(b.format,b.kind,8)||[]:[];}catch(e){list=[];}
list=list.filter(function(r){return r&& !r.you;}).slice(0,5).map(function(r){return{id:r.id,name:r.name,format:b.format,value:r.value,kind:b.kind};});
return list.length?list:same;
}
SU._hofGreats=hofGreats;

function hallName(x,el){
if(!TC.NameCard)return el;
return TC.NameCard.btn({name:x.name,plain:true,linesTitle:'THE HALL OF FAME',note:'One of your careers. The Hall keeps these numbers.',
lines:[['TIER',x.tier],['RUNS',fmtInt(x.runs)],['WICKETS',String(x.wkts)]]},el,'tc-nbtn--block pui-namebtn--tall pst-great-btn');
}


SU.share=function(text){if(text)share(String(text));};
TC.ProStoriesUI=SU;
})(window.TC=window.TC||{});
