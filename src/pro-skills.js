
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData;}
function Pro(){return TC.Pro||null;}
function Fm(){return TC.ProForm||null;}
function SB(){return TC.ProSetbacks||null;}

var V=1;
var TUNE={


caps:{star:99,strong:95,weak:88,off:75,offW:0.03},
styleAge:17,
retoolAge:23,
profile:[['e',0.25],['s',0.5],['l',0.25]],




forecast:{xp:{school:900,club:1100,u19:1200,domestic:1500,franchise:1900,international:2300},spread:6,narrow:2.5,min:2,
lift:{school:5,club:4.6,u19:3.8,domestic:2.3,franchise:1.7,international:1.4},ramp:2,to:38},



rotation:{n:4,red:0.9,intl:3,max:1,gap:10,chance:0.18,spin:0.3,ask:1.5,dead:0.5},



longYear:{min:42,formats:3,age:21,max:2,gap:4,brk:5,form:6,risk:0.7,morale:6},


remodel:{kinds:['back','backop','sidere'],spare:0.5,yips:0.35,left:[4,8],acc:0.88,mov:0.94,max:2}
};



var STYLES={
batter:[
{id:'anchor',name:'THE ANCHOR',star:['timing','placement','vsSpin','temperament'],weak:['power'],
line:'Bats all day. Runs come in ones and twos, and they keep coming.'},
{id:'dasher',name:'THE DASHER',star:['power','timing','vsPace'],weak:['temperament'],
line:'Hits it miles. Gets out to it too.'},
{id:'technician',name:'THE TECHNICIAN',star:['vsPace','timing','placement'],weak:['power'],
line:'Straight bat, still head, the textbook open at the right page.'}
],
keeper:[
{id:'gloveman',name:'THE GLOVEMAN',star:['keeping','timing','vsSpin'],weak:['power'],
line:'Takes everything, misses nothing, bats where {own.he} is needed.'},
{id:'keeperbat',name:'THE KEEPER-BATTER',star:['timing','power','vsPace'],weak:['temperament'],
line:'Keeps tidily and bats like a top-order player.'}
],
pace:[
{id:'express',name:'THE EXPRESS',star:['pace','stamina','movement'],weak:['variation'],
line:'Bowls fast, then faster. Subtlety can wait.'},
{id:'swing',name:'THE SWING MERCHANT',star:['movement','accuracy','stamina'],weak:['pace'],
line:'Not quick, but the ball goes both ways and so do the batters.'},
{id:'death',name:'THE DEATH SPECIALIST',star:['variation','accuracy'],weak:['movement'],
line:'Yorkers, slower balls and a cool head in the last over.'}
],
spin:[
{id:'turner',name:'THE BIG TURNER',star:['movement','accuracy'],weak:['pace'],
line:'Rips it. The ball turns a yard, sometimes two.'},
{id:'mystery',name:'THE MYSTERY MAN',star:['variation','movement','accuracy'],weak:['temperament'],
line:'Batters cannot read {own.him}. Some days, neither can the keeper.'},
{id:'miser',name:'THE MISER',star:['accuracy','stamina','temperament'],weak:['movement'],
line:'Six dots an over, all day. Batters get out of boredom.'}
],
allrounder_pace:[
{id:'batfirst',name:'BATTING FIRST',star:['timing','power','vsPace'],weak:['variation'],
line:'A batter who bowls his overs. The runs come first.'},
{id:'bowlfirst',name:'BOWLING FIRST',star:['accuracy','pace','movement'],weak:['placement'],
line:'A bowler who can bat. The wickets come first.'},
{id:'finisher',name:'THE FINISHER',star:['power','variation','temperament'],weak:['stamina'],
line:'The last five overs with the bat and the last two with the ball.'}
],
allrounder_spin:[
{id:'batfirst',name:'BATTING FIRST',star:['timing','placement','vsSpin'],weak:['pace'],
line:'A batter who bowls his overs. The runs come first.'},
{id:'bowlfirst',name:'BOWLING FIRST',star:['accuracy','movement','variation'],weak:['power'],
line:'A spinner who can bat. The wickets come first.'},
{id:'utility',name:'THE UTILITY',star:['accuracy','timing','temperament'],weak:['movement'],
line:'Does whatever the side needs, and does it tidily.'}
]
};
var BY_ID={};
for(var r0 in STYLES)STYLES[r0].forEach(function(x){BY_ID[r0+':'+x.id]=x;});
var PROFILE={
e:{id:'e',word:'AN EARLY BLOOMER',short:'EARLY'},
s:{id:'s',word:'A STEADY DEVELOPER',short:'STEADY'},
l:{id:'l',word:'A LATE DEVELOPER',short:'LATE'}
};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function hash(s){return U&&U.hashString?U.hashString(String(s)):7;}
function rngFor(s){return U.makeRng(hash(s));}
function upper(s){return String(s===null||s===undefined?'':s).toUpperCase();}
function own(s,p){return TC.Pron&&typeof s==='string'?TC.Pron.fill(s,null,{own:p||null}):s;}
function roleId(p){var P=Pro();return P&&P.roleId?P.roleId(p):(p&&p.role)||'batter';}
function keysOf(p){var P=Pro();return P&&P.ratingKeysOf?P.ratingKeysOf(p):PD().RATING_KEYS;}
function weightsOf(p){var R=PD().ROLES[roleId(p)]||PD().ROLES.batter;return R.weights;}
function label(k){var P=Pro();return upper(P&&P.ratingLabel?P.ratingLabel(k):k).replace('VSPACE','V PACE').replace('VSSPIN','V SPIN');}
function nice(k){return k==='vsPace'?'V PACE':k==='vsSpin'?'V SPIN':label(k);}
function matchesOf(p){return p&&p.stats?p.stats.matches|0:0;}
function news(p,kind,text,tag){var P=Pro();if(P&&typeof P.addNews==='function'){try{P.addNews(p,kind,text,tag);}catch(e){}}}
function timeline(p,kind,text){if(p&&Array.isArray(p.timeline))p.timeline.push({season:p.season,age:p.age,match:matchesOf(p),kind:kind,text:text});}
function nextFx(p){return p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]||null:null;}
function diff(p){var d=p&&p.difficulty;return d==='rookie'||d==='easy'||d==='hard'?d:'normal';}


function profileFor(id){
var x=(hash(String(id)+':profile')%1000)/1000,acc=0;
for(var i=0;i<TUNE.profile.length;i++){acc+=TUNE.profile[i][1];if(x<acc)return TUNE.profile[i][0];}
return's';
}
function devOf(p){
if(!p)return null;
if(!isObj(p.dev))p.dev={v:V,g:'s',a:null,rt:0,xs:0,xl:0};
return p.dev;
}
function sbOf(p){
if(!p)return null;
if(!isObj(p.sb))p.sb={v:V};
return p.sb;
}

function init(p){
if(!p)return;
p.dev={v:V,g:profileFor(p.id),a:null,rt:0,xs:0,xl:0};
}

function ensure(p){
if(!p|| !isObj(p.ratings))return;
var fresh= !isObj(p.dev);
var D=devOf(p);
if(!PROFILE[D.g])D.g='s';
if(D.a!==null&& !styleById(p,D.a))D.a=null;
D.rt=clamp(num(D.rt,0)|0,0,1);
D.xs=Math.max(0,num(D.xs,0)|0);D.xl=Math.max(0,num(D.xl,0)|0);
if(D.rs!==undefined&& !(isObj(D.rs)&&typeof D.rs.n==='number'))delete D.rs;
if(fresh||num(D.v,0)<V){D.v=V;rescale(p);}
if(p.sb!==undefined){
if(!isObj(p.sb))delete p.sb;
else{
var S=p.sb;
['rest','rot','ap','ly','rm','yips','su','pf','dr','fl','tr','trS','co','ct','cv','qy','pv','lf','lq','lu','cs'].forEach(
function(k){if(S[k]!==undefined&&S[k]!==null&& !isObj(S[k]))delete S[k];});
if(S.yips)S.yips.left=clamp(num(S.yips.left,0)|0,0,12);
}
}
}



function refundOf(from,to){
var P=Pro(),n=0;
for(var v=to;v<from;v++)n+=P&&P.costFor?P.costFor(v):1;
return n;
}

function trim(p){
var P=Pro(),out={n:0,t:[]};
if(!P||p.custom)return out;
keysOf(p).forEach(function(k){
var v=p.ratings[k],c=P.capOf(p,k);
if(typeof v!=='number'||v<=c)return;
var back=refundOf(v,c);
out.n+=back;
out.t.push([k,v,c]);
p.ratings[k]=c;
});
if(out.n){p.points=(p.points|0)+out.n;p.pointsSpent=Math.max(0,(p.pointsSpent|0)-out.n);}
return out;
}


function rescale(p){
var P=Pro();
if(!P||p.custom||typeof P.declineStep!=='function')return;
var C={},any=false;
keysOf(p).forEach(function(k){
var c=99;
for(var a=15;a<=num(p.age,18);a++)c-=P.declineStep(p,k,a);
if(c<99){C[k]=Math.round(Math.max(40,c)*10)/10;any=true;}
});
if(any)p.ageCap=C;else delete p.ageCap;
var t=trim(p);
if(t.t.length){
p.dev.rs={n:t.n,t:t.t.slice(0,6),s:p.season};
news(p,'note','THE NEW SKILLS: the coaches re-rated everyone. '+t.t.map(function(x){return nice(x[0])+' '+x[1]+' \u2192 '+x[2];}).join(', ')+
'. '+t.n+' skill points back to spend.','skills');
}
}


function stylesFor(p){return STYLES[roleId(p)]||STYLES.batter;}
function styleById(p,id){var L=stylesFor(p);for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null;}

function capIn(p,st,k){
var C=TUNE.caps;
if(st.star.indexOf(k)>=0)return C.star;
if(st.weak.indexOf(k)>=0)return C.weak;
return num(weightsOf(p)[k],0)<=C.offW?C.off:C.strong;
}

function styleCap(p,k){
var D=p&&p.dev,st=D&&D.a?styleById(p,D.a):null;
return st?capIn(p,st,k):99;
}

function maxOvr(p,st){
var P=Pro(),r={};
keysOf(p).forEach(function(k){r[k]=capIn(p,st,k);});
return P?P.ovrOf(r,roleId(p)):0;
}

function suggest(p){
var L=stylesFor(p),best=L[0],bv= -1e9;
L.forEach(function(st){
var v=0;
st.star.forEach(function(k){v+=num(p.ratings[k],30)*num(weightsOf(p)[k],0.05)*10;});
st.weak.forEach(function(k){v-=num(p.ratings[k],30)*num(weightsOf(p)[k],0.05)*6;});
if(v>bv){bv=v;best=st;}
});
return best.id;
}

function styles(p){
var cur=p&&p.dev?p.dev.a:null;
return stylesFor(p).map(function(st){
return{id:st.id,name:st.name,line:own(st.line,p),star:st.star.map(nice),weak:st.weak.map(nice),max:maxOvr(p,st),on:st.id===cur};
});
}
function styleNow(p){
var D=p&&p.dev,st=D&&D.a?styleById(p,D.a):null;
if(!st)return null;
return{id:st.id,name:st.name,line:own(st.line,p),star:st.star.map(nice),weak:st.weak.map(nice),max:maxOvr(p,st),retool:canRetool(p)};
}

function stylePending(p){
var D=p&&p.dev;
if(!p||p.retired|| !D||D.a||num(p.age,0)<TUNE.styleAge)return null;
return{suggest:suggest(p),list:styles(p),rescale:D.rs||null};
}
function canRetool(p){var D=p&&p.dev;return!!(D&&D.a&& !p.retired&&(D.rt|0)<1&&num(p.age,0)>=TUNE.retoolAge);}
function applyStyle(p,id){
var st=styleById(p,id);
if(!st)return{error:'style'};
var D=devOf(p),was=D.a;
D.a=st.id;
var t=trim(p);
var P=Pro();
var LS=P&&P._xr&&P._xr.legendSync;
if(typeof LS==='function'){try{LS(p);}catch(e){}}
return{ok:true,id:st.id,name:st.name,was:was,refund:t.n,trims:t.t};
}

function pickStyle(p,id){
if(!stylePending(p))return{error:'none'};
var r=applyStyle(p,id);
if(!r.ok)return r;
delete p.dev.rs;
timeline(p,'milestone','Became '+titleCase(r.name));
news(p,'note','Your style: '+r.name+'. '+styleById(p,id).star.map(nice).join(', ')+' can reach 99.','skills');
return r;
}

function retool(p,id){
if(!canRetool(p))return{error:'none'};
if(id===p.dev.a)return{error:'same'};
var r=applyStyle(p,id);
if(!r.ok)return r;
p.dev.rt=1;
timeline(p,'milestone','Re-tooled as '+titleCase(r.name));
news(p,'note','RE-TOOLED: '+r.name+'. '+styleById(p,id).star.map(nice).join(', ')+' can reach 99 now.'+(r.refund?' '+r.refund+' skill points back.':''),'skills');
return r;
}
function titleCase(s){return String(s).toLowerCase().replace(/(^|\s|-)([a-z])/g,function(m,a,b){return a+b.toUpperCase();});}



function topLevel(p,last){
var ord=['school','club','u19','domestic','franchise','international'],best='club',S=p.stats&&p.stats.seasons&&p.stats.seasons[p.season-(last?1:0)];
if(p.stage==='school'||(last&&p.season<=1))best='school';
if(isObj(S))for(var k in S){var lv=k.split('|')[1];if(ord.indexOf(lv)>ord.indexOf(best))best=lv;}
if(p.intl&&p.intl.status==='squad')best='international';
return best;
}

function pointsFrom(p,st,xp){
var P=Pro(),pts=0,per= /allrounder/.test(p.role)?P.TUNE.allrounderPoints:P.TUNE.pointsPerLevel;
st.xp+=xp;
for(var guard=0;guard<400&&st.level<P.TUNE.level.cap;guard++){
var need=P.xpToNext(st.level);
if(!(need>0)||st.xp<need)break;
st.xp-=need;st.level++;pts+=per;
}
return pts;
}

function forecast(p){
var P=Pro(),F=TUNE.forecast;
if(!p|| !P|| !p.ratings)return null;
var D=devOf(p),prof=PROFILE[D.g]||PROFILE.s;
var base={ready:false,profile:prof.short,word:prof.word,text:'SCOUTS: TOO EARLY TO SAY. ASK AGAIN AFTER A SEASON.'};
if(p.retired)return null;
var lr=function(age){var q={age:age,dev:D,stats:{log:[]}};return P.devAgeMul(q);};
var raw=D.xl>0?D.xl/Math.max(0.05,lr(Math.max(15,p.age-1))):0;
if(!raw&&num(p.season,1)<=1&&p.age<=15)return base;
if(!raw)raw=num(F.xp[topLevel(p)],1500)/Math.max(0.05,lr(p.age));
var lift=num(F.lift[D.xl>0?topLevel(p,true):topLevel(p)],1);

var r={},keys=keysOf(p),k;
keys.forEach(function(x){r[x]=num(p.ratings[x],30);});
var sim={age:p.age,role:p.role,style:p.style,keeper:p.keeper,custom:p.custom,dev:D,ratings:r,ageCap:{}};
for(k in(p.ageCap||{}))sim.ageCap[k]=p.ageCap[k];
var st={xp:num(p.xp,0),level:num(p.level,1)},pts=num(p.points,0);
var w=weightsOf(p),best=P.ovr(sim),bestAge=p.age,rid=roleId(p);
var spend=function(){
for(var guard=0;guard<600;guard++){
var bk=null,bv= -1;
for(var kk in w){
if(r[kk]===undefined||r[kk]>=P.capOf(sim,kk))continue;
var c=P.costFor(r[kk]);
if(c>pts)continue;
var v=w[kk]/c;
if(v>bv){bv=v;bk=kk;}
}
if(!bk)return;
pts-=P.costFor(r[bk]);r[bk]++;
}
};
spend();
var cur=P.ovrOf(r,rid);
if(cur>best){best=cur;bestAge=p.age;}
for(var age=p.age+1;age<=F.to;age++){
sim.age=age;
keys.forEach(function(x){
var s=P.declineStep(sim,x,age);
if(s>0){
sim.ageCap[x]=Math.max(40,(typeof sim.ageCap[x]==='number'?sim.ageCap[x]:99)-s);
r[x]=Math.min(Math.round(Math.max(40,sim.ageCap[x])),r[x]-Math.round(s/2));
}
});
var young=1+(lift-1)*Math.min(1,(age-p.age)/F.ramp);
pts+=pointsFrom(p,st,raw*lr(age)*young);
spend();
var o=P.ovrOf(r,rid);
if(o>best){best=o;bestAge=age;}
}
var spread=Math.max(F.min,Math.round(F.spread-(p.age-17)/F.narrow));
if(bestAge<=p.age)spread=F.min;
var lo=clamp(best-spread,1,99),hi=clamp(best+spread,1,99);
var aHi=Math.min(F.to,Math.max(p.age+1,bestAge+2)),aLo=Math.min(aHi-1,Math.max(p.age,bestAge-1));
var peaked=bestAge<=p.age&&p.age>=27;
var text=peaked?'SCOUTS: AT {own.HIS} PEAK NOW, ABOUT '+best+'. '+prof.word+'.'
:'SCOUTS: PEAK AROUND '+aLo+'-'+aHi+', A '+lo+'-'+hi+' PLAYER. '+prof.word+'.';
return{ready:true,lo:lo,hi:hi,mid:best,ageLo:aLo,ageHi:aHi,peaked:peaked,profile:prof.short,word:prof.word,text:own(text,p)};
}


function loadOf(e){
if(!e|| !e.bowl|| !e.bowl.balls)return 0;
var F=PD().FORMATS[e.format],q=Math.max(1,num(F&&F.maxOversPerBowler,4))*6;
return e.bowl.balls/q;
}

function workload(p){
var R=PD().ROLES[p&&p.role];
if(!R|| !R.bowls)return null;
var log=p.stats&&Array.isArray(p.stats.log)?p.stats.log.slice(-TUNE.rotation.n):[];
if(log.length<2)return{level:'green',load:0};
var s=0;
log.forEach(function(e){s+=loadOf(e);});
var L=s/log.length;
return{level:L>=TUNE.rotation.red?'red':L>=TUNE.rotation.red*0.75?'amber':'green',load:Math.round(L*100)/100};
}



function rested(p,fx){
var S=p&&p.sb;
if(!S|| !fx)return null;
if(S.rest&&S.rest.key===fx.key){
var said=S.rest.why!=='rotation'&&S.rest.why!=='niggle'&&SB()?SB().restText(p,S.rest.why):null;
return{reason:'rested',left:null,repl:null,why:S.rest.why,
text:said||(S.rest.why==='rotation'?own('Rested by the selectors: a heavy run of overs, and {own.he} said yes. Nothing lost.',p)
:own('Rested: the physio\'s orders, and {own.his} own. One match off to settle the niggle.',p))};
}
var L=S.ly;
if(L&&L.c==='away'&&L.brk===p.season&&breakFixture(p,fx)){
return{reason:'rested',left:null,repl:null,why:'break',text:own('Time away, as {own.he} chose: the long year is over, and {own.he} is resting. Back fresher.',p)};
}
return null;
}
function breakFixture(p,fx){
var L=p.sb.ly;
if(L.fr)return fx.level==='franchise';
return(L.n|0)<TUNE.longYear.brk;
}

function afterRest(p,fx){
var S=p&&p.sb;
if(!S)return;
if(S.rest&&fx&&S.rest.key===fx.key){
if(S.rest.why==='niggle'&&Fm()&&Fm().niggleRested)Fm().niggleRested(p);
S.rest=null;
return;
}
if(S.ly&&S.ly.c==='away'&&S.ly.brk===p.season&& !S.ly.fr)S.ly.n=(S.ly.n|0)+1;
}


function afterMatch(p,ctx){
var S=p&&p.sb,fx=ctx&&ctx.fx,fig=(ctx&&ctx.fig)||{};
if(S){
if(S.rest&&fx&&S.rest.key===fx.key)S.rest=null;
if(S.ap&&fx&&S.ap.key===fx.key)S.ap=null;
if(S.rot&&fx&&S.rot.key===fx.key)S.rot=null;
if(S.yips&&S.yips.left>0&&fig.bowl&&fig.bowl.balls>0){
S.yips.left--;
if(S.yips.left<=0){S.yips=null;news(p,'press',own('The yips are gone. The new action is {own.his} action now.',p),'comeback');timeline(p,'comeback','Over the yips');}
}
if(S.ly&&S.ly.brk!==p.season&& !S.ly.c)S.ly.c='on';
}
rotationCheck(p,fx);
if(SB())SB().afterMatch(p,ctx);
}

function rotationCheck(p,fx){
var q=p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue:[];
var T=TUNE.rotation,nx=q[0]&&fx&&q[0].key===fx.key?q[1]:q[0],wl=workload(p);
if(!nx|| !wl||nx.ko||p.retired)return;


var dead=false,Rc=TC.ProRace;
if(wl.level!=='green'&&nx.level!=='school'&&nx.level!=='u19'){try{dead= !!(Rc&&typeof Rc.dead==='function'&&Rc.dead(p,nx));}catch(eD){dead=false;}}
if(!dead&&(wl.level!=='red'||nx.level!=='international'))return;
var log=p.stats.log.slice(-T.n);
if(!dead&&log.filter(function(e){return e.level==='international';}).length<T.intl)return;
var S=sbOf(p);
if(S.rest||S.rot)return;
var n=isObj(S.rotN)&&S.rotN.s===p.season?S.rotN.n|0:0;
if(n>=T.max||matchesOf(p)-num(S.rotLast,-99)<T.gap)return;
if(SB()&&SB().recent&&SB().recent(p,'rotation'))return;
var F=Fm();
if(F&&p.formState&&(p.formState.inj||p.formState.ng))return;
var rng=rngFor(p.id+':rot:'+nx.key);
if(rng()>=(dead?T.dead:T.chance)*(p.role==='spin'||p.role==='allrounder_spin'?T.spin:1))return;
S.rot={key:nx.key,s:p.season,m:matchesOf(p),load:wl.load};
if(dead)S.rot.dead=1;
}


function seasonTurn(p){
var D=devOf(p);
D.xl=D.xs|0;
D.xs=0;
var S=p.sb;
if(S){
S.rest=null;S.rot=null;S.ap=null;
if(S.ly&&S.ly.c==='away'&&S.ly.brk===p.season-1){}
}
longYearCheck(p);
if(SB())SB().seasonTurn(p);
}

function lastSeason(p){
var S=p.stats&&p.stats.seasons?p.stats.seasons[p.season-1]:null,m=0,fm={},lv={};
if(isObj(S))for(var k in S){var L=S[k],parts=k.split('|');if(!L|| !(L.m>0))continue;m+=L.m;fm[parts[0]]=1;lv[parts[1]]=1;}
return{m:m,formats:Object.keys(fm).length,intl: !!lv.international,fr: !!lv.franchise};
}
function longYearCheck(p){
var T=TUNE.longYear,S=sbOf(p);
if(p.retired||num(p.age,0)<T.age||(S.lyN|0)>=T.max)return;
if(S.ly&&p.season-num(S.ly.s,-99)<T.gap)return;
var ls=lastSeason(p);
if(ls.m<T.min||ls.formats<T.formats|| !ls.intl|| !ls.fr)return;
S.ly={s:p.season,m:ls.m,f:ls.formats,fr: !!(p.contracts&&p.contracts.franchise)};
S.lyN=(S.lyN|0)+1;
}



function hazardMul(p,fx){
var S=p&&p.sb,m=1;
if(!S)return 1;
if(S.ly&&S.ly.c==='away'&&S.ly.brk===p.season)m*=TUNE.longYear.risk;
if(S.ap&&fx&&S.ap.key===fx.key)m*=TUNE.rotation.ask;
return m;
}

function pickMul(p,kind){
var S=p&&p.sb;
return S&&S.rm&&S.rm.c==='remodel'&&TUNE.remodel.kinds.indexOf(kind)>=0?TUNE.remodel.spare:1;
}

function matchMods(p){
var S=p&&p.sb,Y=S&&S.yips;
if(!Y|| !(Y.left>0))return null;
return{bowl:{accuracy:TUNE.remodel.acc,movement:TUNE.remodel.mov},yips:{left:Y.left}};
}


function nigglePending(p){
var F=Fm(),n=F&&F.niggle?F.niggle(p):null;
if(!n||n.choice)return null;
var nx=nextFx(p);
return nx?{niggle:n,fx:nx}:null;
}
function niggle(p,c){
var np=nigglePending(p),F=Fm();
if(!np|| !F)return{error:'none'};
if(c!=='rest'&&c!=='play')return{error:'choice'};
F.niggleChoice(p,c);
if(c==='rest')sbOf(p).rest={key:np.fx.key,why:'niggle'};
return{ok:true,choice:c};
}
function rotationPending(p){
var S=p&&p.sb,nx=nextFx(p);
if(!S|| !S.rot|| !nx||S.rot.key!==nx.key)return null;
return{fx:nx,load:S.rot.load,dead: !!S.rot.dead};
}
function rotation(p,c){
var rp=rotationPending(p),S=sbOf(p);
if(!rp)return{error:'none'};
if(c!=='accept'&&c!=='play')return{error:'choice'};
S.rot=null;
S.rotLast=matchesOf(p);
S.rotN={s:p.season,n:(isObj(S.rotN)&&S.rotN.s===p.season?S.rotN.n|0:0)+1};
if(c==='accept')S.rest={key:rp.fx.key,why:'rotation'};
else S.ap={key:rp.fx.key};
return{ok:true,choice:c};
}
function longYearPending(p){
var S=p&&p.sb;
return S&&S.ly&&S.ly.s===p.season&& !S.ly.c&& !p.retired?S.ly:null;
}
function longYear(p,c){
var L=longYearPending(p);
if(!L)return{error:'none'};
if(c!=='away'&&c!=='on')return{error:'choice'};
L.c=c;
var chips=[];
if(c==='away'){
var T=TUNE.longYear;
L.brk=p.season;
p.form=clamp(Math.round(num(p.form,50)+T.form),1,99);
chips.push({text:'FORM +'+T.form,up:true},{text:'INJURY RISK \u2212'+Math.round((1-T.risk)*100)+'% THIS SEASON',up:true});
var rel=p.stories&&p.stories.rel;
if(rel&&isFinite(rel.morale)){rel.morale=clamp(rel.morale+T.morale,0,100);chips.push({text:'MORALE +'+T.morale,up:true});}
var P=Pro(),cap=P?P.capOf(p,'temperament'):99;
if(p.ratings.temperament<cap){p.ratings.temperament++;chips.push({text:'TEMPERAMENT +1',up:true});}
timeline(p,'note',L.fr?'Took the franchise season off: time away after a long year':'Took time away after a long year');
}else chips.push({text:'NO CHANGE',up:true});
return{ok:true,choice:c,chips:chips};
}

function remodelPending(p){
var F=Fm(),S=p&&p.sb,j=p&&p.formState&&p.formState.inj;
if(!F|| !j|| !p||p.retired||TUNE.remodel.kinds.indexOf(j.kind)<0)return null;
if(p.role!=='pace'&&p.role!=='allrounder_pace')return null;
if(S&&S.rm&&(S.rm.c==='remodel'||S.rm.j===j.id||(S.rm.n|0)>=TUNE.remodel.max))return null;
return{inj:j.id,label:j.label};
}
function remodel(p,c){
var rp=remodelPending(p);
if(!rp)return{error:'none'};
if(c!=='remodel'&&c!=='keep')return{error:'choice'};
var S=sbOf(p),n=S.rm?S.rm.n|0:0;
S.rm={j:rp.inj,c:c,s:p.season,n:n+1};
var out={ok:true,choice:c,yips:0,chips:[]};
if(c==='remodel'){
timeline(p,'note','Remodelled the bowling action after the '+String(rp.label).toLowerCase());
out.chips.push({text:'BACK INJURIES ×'+TUNE.remodel.spare+' FOR GOOD',up:true});
var d=diff(p),rng=rngFor(p.id+':yips:'+rp.inj);
if(d!=='rookie'&&d!=='easy'&&rng()<TUNE.remodel.yips){
var n2=rng.int(TUNE.remodel.left[0],TUNE.remodel.left[1]);
S.yips={left:n2,of:n2};
out.yips=n2;
out.chips.push({text:'THE YIPS: '+n2+' MATCHES',up:false});
}
}else out.chips.push({text:'THE ACTION STAYS',up:true});
return out;
}


function pending(p){
if(!p||p.retired)return null;
var np=nigglePending(p);
if(np){
var n=np.niggle;
return{id:'niggle',key:'niggle:'+n.id,kicker:'THE PHYSIO',icon:'medic',title:n.word,auto:'rest',
text:own('The physio wants to see you. A tight '+String(n.part).toLowerCase()+(n.tier==='major'||n.tier==='season'?' is how the long injuries start.':' is how a strain starts.')+' Rest the next match and it will probably settle. Play on, and about one match in three it goes.',p),
choices:[{id:'rest',label:'REST ME',sub:'Miss the next match. The risk falls a long way.'},
{id:'play',label:'PLAY ON',sub:'The risk stays high for the next '+n.left+' '+(n.left===1?'match':'matches')+'.'}]};
}

var sbNow=SB()?SB().pending(p,'now'):null;
if(sbNow)return sbNow;
var rp=rotationPending(p);
if(rp){
return{id:'rotation',key:'rotation:'+rp.fx.key,kicker:'THE SELECTORS',icon:'whistle',title:rp.dead?'A DEAD RUBBER':'A REST?',auto:'accept',
text:rp.dead?'Nothing rides on the next match for either side. You have bowled '+Math.round(rp.load*100)+'% of a full quota, match after match, so the selectors want to rest you and give a new face a game. It is not a drop: your place is safe.'
:'Your workload is in the red: '+Math.round(rp.load*100)+'% of a full quota, match after match. The selectors want to rest you for the next one. It is not a drop: your place is safe.',
choices:[{id:'accept',label:'TAKE THE REST',sub:'Miss the next match. Nothing lost.'},
{id:'play',label:'ASK TO PLAY',sub:'Play it. Injury risk ×'+TUNE.rotation.ask+' in that match.'}]};
}
var mp=remodelPending(p);
if(mp){
return{id:'remodel',key:'remodel:'+mp.inj,kicker:'THE BOWLING COACH',icon:'medic',title:'REMODEL THE ACTION?',auto:'keep',
text:'The '+String(mp.label).toLowerCase()+' came from your action, the coach says. A new one would spare the back for the rest of your career. A new action takes time to trust: some bowlers get the yips for a few matches.',
choices:[{id:'remodel',label:'REMODEL IT',sub:'Back injuries half as likely for good. A chance of the yips for a few matches.'},
{id:'keep',label:'KEEP MY ACTION',sub:'Nothing changes.'}]};
}
var sp=stylePending(p);
if(sp){
var rs=sp.rescale,lead=rs&&rs.t&&rs.t.length
?'The coaches have re-rated everyone. '+rs.t.map(function(x){return nice(x[0])+' '+x[1]+' \u2192 '+x[2];}).join(', ')+' (experience and age set new ceilings); '+rs.n+' skill points are back to spend. '
:num(p.season,1)>2?'Two seasons in, and the coaches have seen enough. ':'The coaches have seen enough. ';
var list=sp.list.slice().sort(function(a,b){return(a.id===sp.suggest? -1:0)-(b.id===sp.suggest? -1:0);});
return{id:'style',key:'style:'+p.id,kicker:'YOUR STYLE',icon:'skills',title:'WHAT KIND OF CRICKETER?',auto:sp.suggest,
text:lead+'Pick your style: it decides which skills can reach 99. Every other skill you use tops out at '+TUNE.caps.strong+', the weakness at '+TUNE.caps.weak+'. You can re-tool once, from '+TUNE.retoolAge+'.',
choices:list.map(function(s){
return{id:s.id,label:s.name+(s.id===sp.suggest?' · THE COACH\'S PICK':''),
sub:s.line+' 99: '+s.star.join(', ')+'. Weak: '+s.weak.join(', ')+'.'};
})};
}

var sbLater=SB()?SB().pending(p,'later'):null;
if(sbLater)return sbLater;
var ly=longYearPending(p);
if(ly){
return{id:'longyear',key:'longyear:'+ly.s,kicker:'A QUIET WORD',icon:'calendar',title:'THE LONG YEAR',auto:'on',
text:ly.m+' matches last year, in '+ly.f+' formats, at home and away. The coach has noticed, and so has the physio. '+
(ly.fr?'Take the franchise season off':'Take a few weeks off')+' and come back fresh. The cricket will still be here.',
choices:[{id:'away',label:'TIME AWAY',sub:(ly.fr?'Skip this season\'s franchise games.':'Skip the next '+TUNE.longYear.brk+' matches.')+' Back fresher: form up, injury risk down all season.'},
{id:'on',label:'PLAY ON',sub:'No change. The risk stays where it is.'}]};
}
return null;
}
var RESULT={
niggle:{rest:['REST ME','One match off. The physio has put the ice on and the kettle on.'],play:['PLAY ON','Strapped up, and in the side. The physio has said nothing, loudly.']},
rotation:{accept:['TAKE THE REST','A match with your feet up. The place is kept for you.'],play:['ASK TO PLAY','The selectors said yes. The physio said nothing, loudly.']},
remodel:{remodel:['REMODEL IT','The new action is shorter and straighter. The back likes it.'],keep:['KEEP MY ACTION','The action stays. So does the physio\'s phone number.']},
longyear:{away:['TIME AWAY','Some time at home, then back to it. The cricket will still be there.'],on:['PLAY ON','Straight back in. The offer stands another year.']}
};

function choose(p,cid){
var v=pending(p);
if(!v)return{error:'none'};
if(v.src==='sb')return SB().choose(p,cid);
var r=null,chips=[];
if(v.id==='niggle'){r=niggle(p,cid);if(r.ok)chips.push(cid==='rest'?{text:'NEXT MATCH: RESTED',up:true}:{text:'RISK: HIGH FOR '+((Fm().niggle(p)||{}).left||1)+' MORE',up:false});}
else if(v.id==='rotation'){r=rotation(p,cid);if(r.ok)chips.push(cid==='accept'?{text:'NEXT MATCH: RESTED',up:true}:{text:'INJURY RISK ×'+TUNE.rotation.ask+' NEXT MATCH',up:false});}
else if(v.id==='remodel'){r=remodel(p,cid);if(r.ok)chips=r.chips;}
else if(v.id==='longyear'){r=longYear(p,cid);if(r.ok)chips=r.chips;}
else if(v.id==='style'){
r=pickStyle(p,cid);
if(r.ok){
var st=styleById(p,cid);
chips.push({text:'99: '+st.star.map(nice).join(' · '),up:true});
if(r.refund)chips.push({text:'+'+r.refund+' SKILL POINTS',up:true});
r.trims.forEach(function(t){chips.push({text:nice(t[0])+' '+t[1]+' \u2192 '+t[2],up:false});});
return{ok:true,label:r.name,text:own(st.line,p)+' From now on '+st.star.map(nice).join(', ')+' can reach 99, and '+st.weak.map(nice).join(', ')+' tops out at '+TUNE.caps.weak+'.',chips:chips};
}
}
if(!r|| !r.ok)return r||{error:'none'};
if(SB())SB().noteCard(p,v.id);
var R=RESULT[v.id]&&RESULT[v.id][cid];
var text=R?own(R[1],p):'';
if(v.id==='remodel'&&cid==='remodel')text=r.yips?'The new action feels like somebody else\'s arm. The yips: less control and movement for your next '+r.yips+' matches with the ball. It passes.':own(RESULT.remodel.remodel[1],p);
return{ok:true,label:R?R[0]:upper(cid),text:text,chips:chips};
}
function auto(p){var v=pending(p);return v?choose(p,v.auto):null;}


function debug(p,what){
var S=sbOf(p),nx=nextFx(p),F=Fm();
if(what==='niggle'&&F&&F.debugNiggle)return F.debugNiggle(p,p.role==='pace'?'back':'calf');
if(what==='rotation'&&nx){S.rot={key:nx.key,s:p.season,m:matchesOf(p),load:1.04};return S.rot;}
if(what==='longyear'){S.ly={s:p.season,m:44,f:4,fr:true};S.lyN=(S.lyN|0)+1;return S.ly;}
if(what==='style'){devOf(p).a=null;if(p.age<TUNE.styleAge)p.age=TUNE.styleAge;return stylePending(p);}
if(what==='yips'){S.yips={left:6,of:6};return S.yips;}
if(what==='remodel'&&F&&F.debugInjure){F.debugInjure(p,'back',{phase:'back'});return remodelPending(p);}
return null;
}

TC.ProSkills={
VERSION:V,TUNE:TUNE,STYLES:STYLES,PROFILE:PROFILE,
init:init,ensure:ensure,rescale:rescale,trim:trim,refundOf:refundOf,
styles:styles,styleNow:styleNow,styleCap:styleCap,suggest:suggest,stylePending:stylePending,pickStyle:pickStyle,
canRetool:canRetool,retool:retool,maxOvr:function(p,id){var st=styleById(p,id);return st?maxOvr(p,st):null;},
forecast:forecast,workload:workload,
rested:rested,afterRest:afterRest,afterMatch:afterMatch,seasonTurn:seasonTurn,
hazardMul:hazardMul,pickMul:pickMul,matchMods:matchMods,

offers:function(p,list){return SB()?SB().offers(p,list):list;},drillMul:function(p,k){return SB()?SB().drillMul(p,k):1;},
pending:pending,choose:choose,auto:auto,
nigglePending:nigglePending,niggle:niggle,rotationPending:rotationPending,rotation:rotation,
longYearPending:longYearPending,longYear:longYear,remodelPending:remodelPending,remodel:remodel,
debug:debug
};
})(typeof window!=='undefined'?window:globalThis);
