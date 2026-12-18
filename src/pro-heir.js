






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var VERSION=1,KEEP=16;



var TUNE={
from:30,ageMin:14,ageMax:26,offers:3,
start:{base:30,perYear:2,off:13},
ceil:{lo:70,hi:80,max:86},
rate:[[17,0.12],[20,0.17],[24,0.2],[27,0.14],[30,0.06],[33,0]],
q:{lo:0.7,hi:1.3},
decline:1.2,
nets:{teach:2,own:{c:1.5,both:0.6}},
inspire:{q:0.7,c:1,max:4},
feat:{add:0.5,max:2},
lv:{firsts:52,province:61,a:70,country:76}
};

var LEVELS=['school','u19','seconds','firsts','province','a','country'];
var SURNAMES=['Pennock','Thwaite','Brimble','Dunmore','Ellery','Gosling','Hatherley','Kettering','Mabey','Norcott',
'Pellow','Quarrie','Rendle','Sowerby','Tregear','Upcott','Wellbeloved','Yeoland'];

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function r1(v){return Math.round(v*10)/10;}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function Pro(){return TC.Pro||null;}
function PD(){return TC.ProData||null;}
function hash(s){var U=TC.Util;if(U&&U.hashString)return U.hashString(String(s));var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;}
function rngOf(seed){
var U=TC.Util;
if(U&&U.makeRng)return U.makeRng((hash(seed)>>>0)||1);
var a=hash(seed)||1;
return function(){a=(a+0x6D2B79F5)>>>0;var t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
}
function call(o,fn,args,def){try{return o&&typeof o[fn]==='function'?o[fn].apply(o,args||[]):def;}catch(e){return def;}}



function girl(p){return!!(p&&p.g==='f');}


function kidName(p){var F=TC.HomeFolk,n=null;try{n=F&&typeof F.heirName==='function'?F.heirName(p):null;}catch(e){n=null;}return n||(girl(p)?'Millie':'Alfie');}
function renamed(p){return girl(p)||kidName(p)!=='Alfie';}
var HER={he:'she',him:'her',his:'her',himself:'herself',son:'daughter',boy:'girl'};
function herWord(w){
var x=HER[w.toLowerCase()];
return w.length>1&&w===w.toUpperCase()?x.toUpperCase():w.charAt(0)!==w.charAt(0).toLowerCase()?x.charAt(0).toUpperCase()+x.slice(1):x;
}
function her(p,t){
if(typeof t!=='string'|| !renamed(p))return t;
var kn=kidName(p);
t=t.replace(/\bAlfie\b/g,kn).replace(/\bALFIE\b/g,kn.toUpperCase());
return girl(p)?t.replace(/\b(he|him|his|himself|son|boy)\b/gi,herWord):t;
}

function herAll(p,x,k){
if(!renamed(p)||k==='seed'||k==='nation'||k==='id'||k==='st'||k==='bowls'||k==='role')return x;
if(typeof x==='string')return her(p,x);
if(Array.isArray(x))return x.map(function(y){return herAll(p,y);});
if(isObj(x)){var o={};for(var j in x)o[j]=herAll(p,x[j],j);return o;}
return x;
}
function news(p,text,kind){var X=Pro();if(X&&typeof X.addNews==='function')call(X,'addNews',[p,kind||'note',her(p,text),'heir'],null);}
function moment(p,text){var X=Pro();if(X&&X._xr&&typeof X._xr.timelineAdd==='function')call(X._xr,'timelineAdd',[p,'milestone',her(p,text)],null);}
function feed(p,kind,extra){
var F=TC.ProFeed,ev={kind:kind};
if(extra)for(var k in extra)ev[k]=her(p,extra[k]);
if(F&&typeof F.onEvent==='function')call(F,'onEvent',[p,ev],null);
}



function feedAge(p,season){return Math.min(40,8+Math.max(1,num(season!==undefined?season:p.season,1)));}
function alfieAge(p){var h=p&&p.heir;return isObj(h)&&typeof h.a==='number'&&typeof h.s==='number'?h.a+(num(p.season,1)-h.s):feedAge(p);}
function nationName(p){var n=PD()&&PD().nation?call(PD(),'nation',[p.nation],null):null;return n?n.name:'your country';}
function clubName(p){var id=str(p.startClub).split(':')[1],C=id&&PD()&&PD().club?call(PD(),'club',[id],null):null;return C?C.name:'your first club';}
function provinceName(p){
var X=Pro(),t=p.home&&X&&X.teamInfo?call(X,'teamInfo',['dom:'+p.home,p],null):null;
return t&&t.name?t.name:'the province';
}
function proLevel(p){
var c=p.contracts||{};
if(p.intl&&p.intl.status==='squad')return'international';
if(c.franchise&&num(c.franchise.until,99)>=p.season)return'franchise';
if(c.domestic&&num(c.domestic.until,99)>=p.season)return'domestic';
return p.stage==='school'?'school':'club';
}
function inProvince(p){var c=p.contracts||{};return!!(c.domestic&&num(c.domestic.until,99)>=p.season&&str(c.domestic.team)==='dom:'+p.home);}
function surname(p){
var L=p.legacy&&isObj(p.legacy.heir)?str(p.legacy.heir.n).split(' ').slice(-1)[0]:'';
return L||SURNAMES[hash(p.id+':heir:n')%SURNAMES.length];
}

function roleOf(h){return h.b>=h.w+8?'batter':h.w>=h.b+8?h.t:'allrounder';}
var ROLE_WORD={batter:'BATTER',pace:'SEAM BOWLER',spin:'LEG-SPINNER',allrounder:'ALL-ROUNDER'};
function ovrRaw(h){
var r=roleOf(h);
return r==='batter'?h.b:r==='allrounder'?Math.min(Math.max(h.b,h.w),(h.b+h.w)/2+4):h.w;
}
function ovrOf(h){return Math.round(ovrRaw(h));}
function levelFor(age,ovr){
var T=TUNE.lv,lv=ovr>=T.country?6:ovr>=T.a?5:ovr>=T.province?4:ovr>=T.firsts?3:2;
if(age<=19&&age>=16&&lv<=3&&ovr>=46)return 1;
if(age<=17&&lv<=3)return 0;
return lv;
}
function levelWord(p,lv){
return[upper('School XI'),upper(nationName(p))+' UNDER-19S',upper(clubName(p))+' 2NDS',upper(clubName(p))+' FIRST XI',
upper(provinceName(p)),upper(nationName(p))+' A',upper(nationName(p))][lv]||'';
}
function forecast(h){
var c=num(h.c,70);
return c>=80?'COULD PLAY FOR HIS COUNTRY':c>=75?'A PROVINCE PLAYER, MAYBE MORE':'A GOOD PROVINCE PLAYER';
}


function ensure(p){
if(!p||typeof p!=='object')return null;
var h=p.heir;
if(h===undefined||h===null)return null;
if(!isObj(h)||h.v!==VERSION||['o','on','no','x'].indexOf(h.st)<0){delete p.heir;return null;}
if(!Array.isArray(h.h))h.h=[];
if(h.h.length>KEEP)h.h=h.h.slice(-KEEP);
if(typeof h.m!=='string')h.m='';
if(h.k&& !(Array.isArray(h.k)&&h.k.length===2))h.k=null;
if(h.f&& !(Array.isArray(h.f)&&h.f.length===2))h.f=null;
['b','w','c'].forEach(function(k){if(typeof h[k]!=='number'|| !isFinite(h[k]))h[k]=k==='c'?72:40;});
return h;
}

function make(p){
var a=feedAge(p),R=rngOf(p.id+':heir'),S=TUNE.start;
var main=S.base+(a-14)*S.perYear+(R()*4-2),off=main-S.off-R()*6;
var batFirst=R()<0.55,t=R()<0.5?'pace':'spin';
return{v:VERSION,st:'o',os:p.season,oc:1,s:p.season,a:a,n:surname(p),t:t,
b:r1(batFirst?main:off),w:r1(batFirst?off:main),c:Math.round(TUNE.ceil.lo+R()*(TUNE.ceil.hi-TUNE.ceil.lo)),
i:0,k:null,f:null,lv: -1,h:[],m:''};
}
function has(h,ch){return h.m.indexOf(ch)>=0;}
function mark(h,ch){if(!has(h,ch))h.m+=ch;}


function canOffer(p){
if(!p||p.retired|| !p.stats)return false;
var a=feedAge(p);
return num(p.age,0)>=TUNE.from&&a>=TUNE.ageMin&&a<=TUNE.ageMax&&proLevel(p)!=='school';
}

function seasonTurn(p){
if(!p||p.retired)return null;
var h=ensure(p);
if(!h){
if(!canOffer(p))return null;
h=p.heir=make(p);
news(p,offerText(p,h),'note');
return'offer';
}
if(h.st==='no'||h.st==='o'){


if(alfieAge(p)>TUNE.ageMax){h.st='x';return null;}
return null;
}
if(h.st==='on'){h.k=[p.season,''];return'nets';}
return null;
}
function offerText(p,h){
var a=alfieAge(p);

var lane=isObj(p.gi)&&isObj(p.gi.w)&&num(p.gi.w.ak,0)>0?' He kept your score in chalk on the lane wall when he was '+(['seven','eight','nine','ten','eleven'][p.gi.w.ak-7]||p.gi.w.ak)+'.':'';
return a<=17?'Alfie has followed you since he was nine.'+lane+' He is '+a+' now and plays for his school. His coach asked if you would look at him in the nets: one session a season.'
:'Alfie has followed you since he was nine.'+lane+' He is '+a+' now and plays for the '+clubName(p)+' 2nds. His captain asked if you would look at him in the nets: one session a season.';
}


function choose(p,ans){
var h=ensure(p);
if(!h||(h.st!=='o'&& !(h.st==='no'&&ans==='coach')))return{error:'none'};
if(ans==='coach'){
h.st='on';h.s=p.season;h.a=alfieAge(p);h.k=[p.season,''];
h.lv=levelFor(h.a,ovrOf(h));
row(p,h,true);
news(p,'You said yes. Alfie turned up forty minutes early for his first session, in whites he had ironed himself.','milestone');
moment(p,'You started coaching Alfie '+h.n+', '+h.a+'.');
feed(p,'heir_coach',heirVars(p,h));
return{ok:true,st:'on'};
}
if(ans==='later'){h.st='no';news(p,'You said not now. Alfie said that was fine. The offer stands if you change your mind.','note');return{ok:true,st:'no'};}
return{error:'answer'};
}




function netsOpts(p,h){
var R=PD()&&PD().ROLES?PD().ROLES[p.role]:null,proBats= !R||R.bats!=='tail',T=TUNE.nets.teach,o0=ovrRaw(h);
var gain=function(db,dw){return r1(ovrRaw({b:h.b+db,w:h.w+dw,t:h.t})-o0);};
var role=roleOf(h),bowler=role==='pace'||role==='spin';
var bat={id:'bat',label:proBats?'TEACH HIM YOUR COVER DRIVE':'TEACH HIM YOUR FORWARD DEFENCE',sub:'+'+T+' BATTING THIS SEASON',gain:gain(T,0)};
var ball={id:'ball',label:h.t==='spin'?'TEACH HIM TO GIVE IT AIR':'TEACH HIM TO BOWL IN THE CORRIDOR',sub:'+'+T+' BOWLING THIS SEASON',gain:gain(0,T)};
var own={id:'own',label:'LET HIM FIND HIS OWN WAY',sub:'A LITTLE NOW, A HIGHER PEAK LATER',gain:gain(TUNE.nets.own.both,TUNE.nets.own.both)};
var top=bat.gain>ball.gain+0.25?bat:ball.gain>bat.gain+0.25?ball:null;
if(top)top.best=true;
if(bowler&&bat.gain<0.5)bat.why='He bowls: this barely moves his rating.';
if(role==='batter'&&ball.gain<0.5)ball.why='He bats: this barely moves his rating.';
var first=top||(bowler?ball:bat);
return[first,first===bat?ball:bat,own];
}
function nets(p,id){
var h=ensure(p);
if(!h||h.st!=='on')return{error:'none'};
if(['bat','ball','own'].indexOf(id)<0)return{error:'choice'};
if(!h.k||h.k[0]!==p.season)h.k=[p.season,''];
if(h.k[1])return{error:'done'};
h.k[1]=id;
return{ok:true,id:id};
}


function afterMatch(p,fm,ctx){
var h=ensure(p);
if(!h||h.st!=='on')return null;
var rep=(ctx&&ctx.report)||{},bat=rep.yourBatting||{},bowl=rep.yourBowling||{};
var hund=num(bat.runs,0)>=100,five=num(bowl.wkts,0)>=5;
if(!hund&& !five)return null;
if(!h.f||h.f[0]!==p.season)h.f=[p.season,0];
if(h.f[1]>=TUNE.feat.max)return null;
h.f[1]++;
if(hund)h.b=r1(Math.min(h.c+2,h.b+TUNE.feat.add));else h.w=r1(Math.min(h.c+2,h.w+TUNE.feat.add));
var v=heirVars(p,h);
if(hund)v.runs=num(bat.runs,0);else v.wkts=num(bowl.wkts,0);
feed(p,hund?'heir_copy_bat':'heir_copy_bowl',v);
return{copied:hund?'bat':'bowl'};
}


function quality(p){
var St=TC.ProStories,R=St&&typeof St.ratings==='function'?call(St,'ratings',[p],null):null;
var avg=R&&R.season&&typeof R.season.avg==='number'?R.season.avg:null;
return avg===null?0.5:clamp((avg-5.5)/2,0,1);
}
function rateAt(age){var T=TUNE.rate;for(var i=0;i<T.length;i++)if(age<=T[i][0])return T[i][1];return 0;}

function grow(p,h,q){
var age=alfieAge(p),pick=h.k&&h.k[0]===p.season&&h.k[1]?h.k[1]:'own',T=TUNE;
if(q>=T.inspire.q&&h.i<T.inspire.max){h.i+=T.inspire.c;h.c=Math.min(T.ceil.max,h.c+T.inspire.c);}
if(pick==='own'){h.c=Math.min(T.ceil.max,r1(h.c+T.nets.own.c));}
var role=roleOf(h),mainK=role==='batter'||(role==='allrounder'&&h.b>=h.w)?'b':'w',offK=mainK==='b'?'w':'b';
var k=rateAt(age)*(T.q.lo+(T.q.hi-T.q.lo)*q);
if(age>=34){h.b=r1(h.b-T.decline);h.w=r1(h.w-T.decline);}
else{
h[mainK]=r1(h[mainK]+k*Math.max(0,h.c-h[mainK]));
h[offK]=r1(h[offK]+0.5*k*Math.max(0,h.c-12-h[offK]));
}
if(pick==='bat')h.b=r1(Math.min(h.c+2,h.b+T.nets.teach));
else if(pick==='ball')h.w=r1(Math.min(h.c+2,h.w+T.nets.teach));
else{h.b=r1(Math.min(h.c+2,h.b+T.nets.own.both));h.w=r1(Math.min(h.c+2,h.w+T.nets.own.both));}
return pick;
}

function seasonNums(p,h,lv){
var R=rngOf(p.id+':heir:s'+p.season),M=[10,8,12,14,12,6,8][lv]||10,role=roleOf(h);
var bAvg=Math.max(6,(h.b-28)*(0.75+R()*0.5)),wPer=Math.max(0.2,(h.w-30)/22*(0.7+R()*0.6));
var runs=role==='batter'||role==='allrounder'?Math.round(M*bAvg*(0.8+R()*0.3)):Math.round(M*Math.max(3,(h.b-30)*0.4));
var wkts=role==='batter'?Math.round(M*Math.max(0,(h.w-40)/60)):Math.round(M*wPer);
return[runs,wkts];
}
function row(p,h,first){
var lv=Math.max(0,h.lv),o=ovrOf(h),n=first?[0,0]:seasonNums(p,h,lv);
h.h=h.h.filter(function(x){return x[0]!==p.season;});
h.h.push([p.season,lv,o,n[0],n[1]]);
if(h.h.length>KEEP)h.h=h.h.slice(-KEEP);
}
var NETS_LINE={
bat:'Alfie worked on the cover drive all season. He plays it to almost everything now, and it mostly goes for four.',
batD:'Alfie worked on his forward defence all season. Bowlers have stopped enjoying their afternoons against him.',
pace:'Alfie bowled in the corridor all season. Batters left a lot of it, and then they started edging it.',
spin:'Alfie gave the ball air all season. Some of it went for six. More of it came back as catches.',
own:'Alfie found his own way this season. It looks a bit odd, and it works.',
none:'You did not get to the nets with Alfie this season. He found his own way instead.'
};
function afterSeason(p){
var h=ensure(p);
if(!h)return null;
if(h.st==='o'){h.st='no';return null;}
if(h.st!=='on'||h.e===p.season)return null;
h.e=p.season;
var picked= !!(h.k&&h.k[0]===p.season&&h.k[1]),q=quality(p),was=h.lv,i0=h.i;
var pick=grow(p,h,q),age=alfieAge(p),lv=levelFor(age,ovrOf(h));

if(lv<was&&was>=2)lv=was;
if(lv<2&&age>=20)lv=2;
h.lv=lv;
row(p,h,false);
var R=PD()&&PD().ROLES?PD().ROLES[p.role]:null,proBats= !R||R.bats!=='tail';

var noneLine=PD()&&typeof PD().freshLine==='function'?PD().freshLine(p,'heir_nets',null,hash(p.id+':nets:'+p.season)):NETS_LINE.none;
news(p,!picked?noneLine||NETS_LINE.none:pick==='bat'?(proBats?NETS_LINE.bat:NETS_LINE.batD):pick==='ball'?NETS_LINE[h.t]:NETS_LINE.own,'note');
if(h.i>i0)news(p,'Alfie watched every match of your season. He says it gave him something to aim at.','note');
var out={pick:pick,lv:lv,up:lv>was&&lv>=1?lv:0};
if(out.up)stepUp(p,h,lv);
return out;
}

function stepUp(p,h,lv){
var v=heirVars(p,h),a=alfieAge(p),nat=nationName(p),text='';
v.heirTeam=[null,nat+' Under-19s',null,clubName(p)+' first XI',provinceName(p),nat+' A',nat][lv]||null;
if(lv===1)text='Alfie is in the '+nat+' Under-19 squad. He rang you before he rang his mum.';
else if(lv===3)text='Alfie has made the '+clubName(p)+' first XI. They gave him your old peg in the dressing room.';
else if(lv===4)text=provinceName(p)+' have signed Alfie on a one-season deal. He sent you a photo of the contract before he had read it.'+
(inProvince(p)&& !has(h,'p')?' He is in your dressing room now. He asked which seat is yours, so he would not take it.':'');
else if(lv===5)text='Alfie is in the '+nat+' A squad for the tour. He has bought a suitcase with wheels.';
else if(lv===6)text=proLevel(p)==='international'?'Alfie has been picked for '+nat+', in the same squad as you. He asked where you sit on the bus, then sat two rows behind.'
:'Alfie has been picked for '+nat+'. He rang to say sorry it was not you as well. You told him to stop saying sorry and pack.';
if(lv===4&&inProvince(p))mark(h,'p');
if(!text||has(h,String(lv)))return;
mark(h,String(lv));
news(p,text,'milestone');
if(lv>=4)moment(p,'Alfie '+h.n+', who you coached: '+(lv===6?'picked for '+nat:lv===5?nat+' A':'signed by '+provinceName(p))+', at '+a+'.');
feed(p,lv===6?'heir_cap':'heir_up',v);
}
function heirVars(p,h){return{heir:'Alfie '+h.n,heirAge:alfieAge(p)};}






function capSeason(h){for(var i=0;i<h.h.length;i++)if(h.h[i]&&h.h[i][1]>=6)return h.h[i][0];return null;}
function capFresh(p,h){var s=capSeason(h);return has(h,'6')&&s!==null&&num(p.season,0)<=s+1;}
function capCard(p){
var h=ensure(p);
if(!h||h.st!=='on'||p.retired||has(h,'C')|| !capFresh(p,h))return null;
var nat=nationName(p),shared=proLevel(p)==='international';
return herAll(p,{
key:'alfiecap:'+p.id,name:'Alfie '+h.n,first:'Alfie',age:alfieAge(p),nation:p.nation,natName:nat,shared:shared,g:girl(p)?'f':'m',
kicker:'A MESSAGE FROM ALFIE',title:'PICKED FOR '+upper(nat),
text:'I got the call. You first, then Mum.',
after:shared?'You are in the same squad now. He says he will try not to call you Coach in front of the others.'
:'His first match for '+nat+' is this season. He asked if you would watch. You said you would.'
});
}
function capSeen(p){
var h=ensure(p);
if(!h)return;
mark(h,'C');
}


function hubState(p){
var h=ensure(p);
if(!h|| !p||p.retired)return null;
if(h.st==='o')return'offer';
if(h.st==='no')return'standing';
if(h.st!=='on')return null;
return h.k&&h.k[0]===p.season&& !h.k[1]?'nets':'on';
}
function view(p){
var h=ensure(p);
if(!h||h.st==='x')return null;
var age=alfieAge(p),o=ovrOf(h),role=roleOf(h),lv=h.st==='on'?Math.max(0,h.lv):levelFor(age,o);
var open=h.st==='on'&& !!(h.k&&h.k[0]===p.season&& !h.k[1])&& !p.retired;
return herAll(p,{
st:h.st,name:'Alfie '+h.n,first:'Alfie',age:age,role:role,roleWord:ROLE_WORD[role]||'ALL-ROUNDER',bowls:h.t,
bat:Math.round(h.b),bowl:Math.round(h.w),ovr:o,level:lv,levelWord:levelWord(p,lv),forecast:forecast(h),
offer:h.st==='o'||h.st==='no'?{text:offerText(p,h),n:h.oc,standing:h.st==='no'}:null,
nets:h.st==='on'?{open:open,pick:h.k&&h.k[0]===p.season?h.k[1]||'':'',opts:netsOpts(p,h)}:null,
line:h.h.slice().reverse().map(function(x){
return{season:x[0],age:h.a+(x[0]-h.s),level:x[1],levelWord:levelWord(p,x[1]),ovr:x[2],runs:x[3],wkts:x[4],first:x[0]===h.s&& !x[3]&& !x[4]};
}),
seed:p.id+':heir',nation:p.nation,girl:girl(p),kn:kidName(p)
});
}

function legacyOf(p){
var h=ensure(p);
if(!h||h.st!=='on')return null;
return girl(p)?{n:kidName(p)+' '+h.n,lv:Math.max(0,h.lv),g:'f'}:{n:kidName(p)+' '+h.n,lv:Math.max(0,h.lv)};
}

function welcome(p){
var L=p&&p.legacy,H=L&&isObj(L.heir)?L.heir:null;
if(!H|| !H.n)return;
var W=L.g==='f'?{son:'mum',daughter:'mum',nephew:'aunt',niece:'aunt',grandson:'gran',granddaughter:'gran'}
:{son:'dad',daughter:'dad',nephew:'uncle',niece:'uncle',grandson:'grandad',granddaughter:'grandad'};
var parent=W[L.relation]||(L.g==='f'?'mum':'dad'),top=num(H.lv,0);


var hg=H.g==='f'|| /^Millie /.test(H.n),kid=kidName(p),kidG=girl(p);
var lead=H.n+', who your '+parent+' coached in the nets, '+(top>=6?'played for '+nationName(p)+' and ':'')+'runs the juniors at '+clubName(p)+' now. ';
if(!hg&& !kidG&&kid==='Alfie'&& /^Alfie /.test(H.n))news(p,lead+'He says you hold the bat like your '+parent+'. His son is nine, and he is also called Alfie.','note');
else{
var heP=hg?'She':'He',hisP=hg?'Her':'His',same=String(H.n).split(' ')[0]===kid;
var t=lead+heP+' says you hold the bat like your '+parent+'. '+hisP+' '+(kidG?'daughter':'son')+' is nine, and '+(kidG?'she':'he')+' is '+(same?'also ':'')+'called '+kid+'.';
var X=Pro();if(X&&typeof X.addNews==='function')call(X,'addNews',[p,'note',t,'heir'],null);
}
}



function _force(p,o){
o=o||{};
var s0=p.season,n=Math.max(0,num(o.seasons,0)|0),h=make(p),S=TUNE.start;
p.heir=h;
h.a=num(o.age,17)-n;h.s=s0-n;h.os=h.s;
var main=S.base+(h.a-14)*S.perYear;
if(h.b>=h.w){h.b=r1(main);h.w=r1(main-S.off-2);}else{h.w=r1(main);h.b=r1(main-S.off-2);}
if(o.st==='on'||n){
try{
p.season=s0-n;
choose(p,'coach');
for(var i=0;i<n;i++){p.season=s0-n+i;h.k=[p.season,['bat','ball','own'][i%3]];afterSeason(p);}
}finally{p.season=s0;}
h.k=[s0,o.pick||''];
}
return view(p);
}

TC.ProHeir={
VERSION:VERSION,TUNE:TUNE,LEVELS:LEVELS,
ensure:ensure,seasonTurn:seasonTurn,afterMatch:afterMatch,afterSeason:afterSeason,
choose:choose,nets:nets,view:view,hubState:hubState,legacyOf:legacyOf,welcome:welcome,
alfieAge:alfieAge,ovrOf:ovrOf,kidName:kidName,renamed:renamed,her:her,levelFor:levelFor,canOffer:canOffer,_force:_force,
capCard:capCard,capSeen:capSeen
};
})(typeof window!=='undefined'?window:globalThis);
