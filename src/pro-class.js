







































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData;}
function Pro(){return TC.Pro;}
function Wd(){var W=TC.World;try{return W&&typeof W.isActive==='function'&&W.isActive()?W:null;}catch(e){return null;}}
function Y(){var M=TC.ProU19;return M&&typeof M.on==='function'?M:null;}

var VERSION=1,LOG_MAX=12,MATCH_MAX=1,SEASON_MAX=2,REUNION_AFTER=5;
var SLOTS=['open','keep','quick','spin','kid'];
var WORD={open:'THE OPENING PARTNER',keep:'THE KEEPER',quick:'THE QUICK',spin:'THE SPINNER',kid:'THE CAPTAIN\u2019S KID BROTHER'};

function wordOf(pe){return pe&&pe.k==='kid'&&pe.g==='f'?'THE CAPTAIN\u2019S KID SISTER':WORD[pe&&pe.k];}
var ROLE={open:'batter',keep:'batter',quick:'pace',spin:'spin',kid:'allrounder_pace'};
var U19_P={open:0.75,keep:0.5,quick:0.65,spin:0.55,kid:0.45};
var FATES=['uni','club','coach'];
var KINDS=['intro','stand','walkout','together','opp','gotyou','firstout','yougot','final','u19','u19out','signed','franchise',
'national','scholar','quit','club','coach','retired','reunion_set','reunion','kid'];
var KI={};
KINDS.forEach(function(k,i){KI[k]=i;});

var MATCH_ORDER=['intro','firstout','walkout','final','gotyou','yougot','stand','together','opp'];
var SEASON_ORDER=['reunion','national','signed','franchise','retired','quit','u19','u19out','scholar','coach','club','kid','reunion_set'];
var LEVEL_WORD={domestic:'domestic',franchise:'franchise',international:'international',A:'A side'};
var NUMW=['none','one','two','three','four','five','six'];





var LINES={
intro:['Your class takes the field: {list}. The headmaster has already framed the team photo.',
'Your first XI: {list}. The scorer has learned every name, which is more than the coach has.'],
stand:['You and {name} both passed 30 in the same innings. Just like the school nets, with a scoreboard this time.',
'Thirty-plus each for you and {name}. You have been running each other out since you were fifteen. Not today.'],
walkout:['You and {name} walk out together to open for {nation} Under-19s. The school\u2019s first XI opening pair, in national colours.',
'Opening for {nation} Under-19s: you and {name}, as at school. Same calls between the wickets, better sightscreens.'],
together:['{name} is in the side with you for {team}. Two from your class in one dressing room.',
'Same team again: {name} plays for {team} with you. {He} still sits in the same corner of the dressing room.'],
opp:['{name} played for {team} against you. The last time you were on opposite sides, it was the school nets.',
'{name} lined up for {team}, the other side. You shook hands at the toss like old friends, then stopped being friends until the close.'],
gotyou:['{name} got you out today. {He} has waited since the school nets for that one.',
'{name} took your wicket. The class group chat heard about it before you reached the pavilion.'],
firstout:['Your first {level} innings ended with {name}, who bowled the spell ({fig}). Of all the bowlers in the country, it had to be your old school-mate.',
'{name} ({fig}) ended your first {level} innings. {He} bowled like that at school too, only slower.'],
yougot:['You got {name} out. At school {he} used to hit you into the car park.',
'Your wicket: {name}, your old school-mate. {He} walked off shaking {his} head and smiling.'],
final:['{name} captained {team} against you in the final. At school {he} was in charge of the water bottles.',
'{name} led {team} in the final, the other side. Your class had a captain on each team.'],
final_keep:['{name} kept wicket for {team} against you in the final. {He} talked to you through every ball, as at school.'],
final_play:['{name} played for {team} against you in the final. Somebody from your class was always going to win it.'],
u19:['{name} is in the {nation} Under-19 squad.'],
u19_many:['{list} from your class are in the {nation} Under-19 squad.'],

together_many:['{list} are in the side with you for {team}.'],
u19out:['{name} has finished with the Under-19s and gone back to club cricket. No contract this year.'],
u19out_many:['{list} have finished with the Under-19s and gone back to club cricket. No contracts this year.'],
signed:['{name} has signed for {team}. That makes {made} professional{s} from your class.'],
franchise:['{name} has a franchise contract with {team}. {He} has bought a car with a sunroof.'],
national:['{name} is in the national squad. The selectors call {him} the best young cricketer they have seen.',
'{name} is picked for the national squad. Your class has a national cap to its name.'],
national_with:['{name} joins you in the national squad. Two from the same school first XI.'],
scholar:['{name} has a cricket scholarship to the university. It pays for the course and one new bat. {He} bought the bat first.'],
quit:['{name} has stopped playing cricket, aged 19. {He} is training to be an electrician.',
'{name} has stopped playing cricket, aged 19. {He} has a job at the bank and Saturdays off.',
'{name} has stopped playing cricket, aged 19. {He} is studying accountancy.'],
club:['{name} captains {club} on Saturdays now. {He} still asks after your average.'],
coach:['{name} is the new cricket coach at {school}. The nets have never been tidier.'],
retired:['{name} has retired from cricket, aged {age}. Your class has one fewer still playing.'],
reunion_set:['Your class reunion is at {school}, at the end of this season. It is on the calendar.'],
reunion:['Reunion night at {school}. Of the six in your class, {made} {plays} professional cricket. The headmaster gave the same speech as at your last prize-giving.'],


kid:['{name}, the captain\u2019s kid {brother|sister}, is captain of the {school} first XI now. Same as {his} {brother|sister} was.']
};


function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function hash(s){return U.hashString(String(s));}
function rngFor(s){return U.makeRng(hash(s)||1);}
function pick(list,seed){return list[hash(seed)%list.length];}
function fill(t,v){
var out=String(t).replace(/\{(\w+)\}/g,function(m,k){return v[k]!==undefined&&v[k]!==null&& !/^(he|him|his|hers|himself)$/i.test(k)?String(v[k]):m;});
return TC.Pron&&typeof TC.Pron.fill==='function'?TC.Pron.fill(out,v.$who||'m'):out.replace(/\{He\}/g,'He').replace(/\{he\}/g,'he').replace(/\{his\}/g,'his').replace(/\{him\}/g,'him')
.replace(/\{([A-Za-z][A-Za-z' -]*)\|[A-Za-z][A-Za-z' -]*\}/g,'$1');
}
function shortOf(name){var h=Pro()&&Pro()._u19h;return h?h.shortName(name):String(name).split(' ').slice(-1)[0].toUpperCase();}
function womenOf(p){var W=TC.World;try{return W&&typeof W.womens==='function'? !!W.womens(p): !!(p&&p.g==='f');}catch(e){return!!(p&&p.g==='f');}}
function nationOf(p){return PD()&&PD().nation?PD().nation(p.nation):null;}
function nationName(p){var n=nationOf(p);return n?n.name:String(p.nation||'');}
function teamName(ref,p){try{var i=Pro().teamInfo(ref,p);return i?i.name:'';}catch(e){return'';}}
function clubName(id){var L=PD()&&PD().CLUBS||[];for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i].name;return'the club';}
function worldP(id){var W=TC.World;try{return id&&W&&typeof W.player==='function'?W.player(id):null;}catch(e){return null;}}
function peerAge(p,C,pe){return num(p.age,18)+(pe.k==='kid'? -1:0);}
function sclass(C){return'S'+C.s;}
var CLASS_TITLE='YOUR SCHOOL YEAR';
function bit(pe,k){return((pe.b|0)>>>KI[k])&1;}
function setBit(pe,k){pe.b=(pe.b|0)|(1<<KI[k]);}
var OUT=[];


function printFree(code,pool,initial,last){
var W=TC.World;
for(var i=0;i<pool.first.length;i++)if(pool.first[i].charAt(0)===initial&&W.youthNameOk(code,pool.first[i],last)===true)return true;
return false;
}


function genName(p,rng,used,last){
var n=nationOf(p),N=PD().NAMES,pool=(n&&N[n.names])||N.suburban,fem=womenOf(p),W=TC.World;

if(fem&&typeof PD().womensPool==='function')pool=PD().womensPool(pool);
for(var t=0;t<120;t++){
var l=last||pool.last[Math.floor(rng()*pool.last.length)];
if(!last&&used[shortOf(l)])continue;
var f=fem&&typeof PD().firstForW==='function'?PD().firstForW(pool,l,rng)
:typeof PD().firstFor==='function'?PD().firstFor(pool,l,rng):pool.first[Math.floor(rng()*pool.first.length)];
if(!f)continue;
if(!fem&&TC.Pron&&typeof TC.Pron.ofFirst==='function'&&TC.Pron.ofFirst(f)==='f')continue;
var full=f+' '+l;
if(typeof PD().isComic==='function'&&PD().isComic(full)&&t<100)continue;
if(!fem&&W&&typeof W.youthNameOk==='function'&&W.youthNameOk(p.nation,f,l)===false)continue;



if(fem&& !pool.isW&&W&&typeof W.youthNameOk==='function'&& !printFree(p.nation,pool,f.charAt(0),l))continue;
if(used['#'+full.toLowerCase()])continue;
used[shortOf(l)]=1;
used['#'+full.toLowerCase()]=1;
return full;
}
return null;
}


function schoolNow(p){return!!(p&&p.stage==='school'&&p.school&&p.contracts&&p.contracts.club);}
function make(p){
if(!p|| !p.id|| !p.stats|| !PD()|| !Pro())return null;
var rng=rngFor(p.id+':class'),used={},school=schoolNow(p),W=Wd();
var quit=Math.floor(rng()*4);
if(rng()<0.2)quit=4;


var C={v:VERSION,s:school?p.season:1,sch:'',src:school?'school':W?'world':'club',rs:0,fl:0,m:[],l:[]};
var sc=p.school&&p.school.name?p.school.name:'';
C.sch=sc||teamName(p.startClub||(p.contracts&&p.contracts.club&&p.contracts.club.team)||'club:wcc',p)||'the club';
C.rs=Math.max(C.s+REUNION_AFTER,school?0:p.season+2);
var clubs=(PD().CLUBS||[]).map(function(c){return c.id;});
SLOTS.forEach(function(k,i){
var f=i===quit?'quit':rng()<U19_P[k]?'pro':FATES[Math.floor(rng()*FATES.length)];
var pe={k:k,n:'',f:f,b:0};
if(clubs.length)pe.c=clubs[Math.floor(rng()*clubs.length)];
C.m.push(pe);
});

if(!school&&W&&typeof W.list==='function'){
var taken={};
C.m.forEach(function(pe){
if(pe.f!=='pro'||pe.k==='kid')return;
var role=pe.k==='keep'?'keeper':pe.k==='open'?'batter':pe.k==='quick'?'pace':'spin',rows=[];
try{rows=W.list({nation:p.nation,role:role,ageMin:p.age-1,ageMax:p.age+1,status:'active',sort:'potential',limit:12}).rows||[];}catch(e){rows=[];}
rows=rows.filter(function(r){return!r.you&& !taken[r.id]&& !used[shortOf(r.name)]&&(role!=='batter'|| !r.keeper);});
if(!rows.length)return;
var r=rows[Math.floor(rng()*Math.min(rows.length,6))];
taken[r.id]=1;used[shortOf(r.name)]=1;
pe.w=r.id;pe.n=r.name;
if(r.g==='f'||womenOf(p))pe.g='f';
});
}
C.m.forEach(function(pe){
if(pe.n||pe.k==='kid')return;
pe.n=genName(p,rng,used)||'Sam Smith';
if(pe.f==='pro'&& !school&& !pe.w)pe.f='club';
if(womenOf(p))pe.g='f';
});

var capLast=null;
if(school){
var team=null;
try{team=Pro().squad(p,p.contracts.club.team,{withPlayer:true,format:'T20'});}catch(e){team=null;}
var rows=team&&Array.isArray(team.players)?team.players:[],got={};
var take=function(pe,test){
for(var j=0;j<rows.length;j++){var x=rows[j];if(!x.isPlayer&& !got[j]&&test(x,j)){got[j]=1;pe.r=x.id;return j;}}
return-1;
};
var by={};
C.m.forEach(function(pe){by[pe.k]=pe;});
take(by.open,function(x,j){return j<=1&&x.role==='batter'&& !x.keeper;});
if(!by.open.r)take(by.open,function(x,j){return j<=3&&x.role==='batter'&& !x.keeper;});
take(by.keep,function(x){return!!x.keeper;});
take(by.quick,function(x){return x.role==='pace'||x.role==='allrounder_pace';});
take(by.spin,function(x){return x.role==='spin'||x.role==='allrounder_spin';});
var cap=rows[team?team.captain: -1];
if(cap&& !cap.isPlayer){
var dressed=null;
C.m.forEach(function(pe){if(pe.r&&pe.r===cap.id)dressed=pe;});
capLast=String(dressed?dressed.n:cap.name).split(' ').slice(1).join(' ');
}
}
var kid=C.m[4];
kid.n=(capLast&&genName(p,rng,used,capLast))||genName(p,rng,used)||'Alex Smith';
if(womenOf(p))kid.g='f';
if(kid.f==='pro'&& !school)kid.f='club';


if(!school)C.m.forEach(function(pe){
var age=peerAge(p,C,pe);
if(pe.f==='quit'&&age>=19)setBit(pe,'quit');
if(pe.f==='uni'&&age>=18)setBit(pe,'scholar');
if(pe.f==='club'&&age>=20)setBit(pe,'club');
if(pe.f==='coach'&&age>=23)setBit(pe,'coach');
if(pe.k==='kid'&&age>17)setBit(pe,'kid');
if(pe.w){var v=worldP(pe.w);if(v&&v.status==='active'){if(String(v.team||'').indexOf('dom:')===0)setBit(pe,'signed');if(v.franchise)setBit(pe,'franchise');if(v.squad)setBit(pe,'national');}}
});
return C;
}
function valid(C){
return isObj(C)&&C.v===VERSION&&typeof C.s==='number'&&Array.isArray(C.m)&&C.m.length===5&&Array.isArray(C.l)&&
C.m.every(function(pe,i){return isObj(pe)&&pe.k===SLOTS[i]&&typeof pe.n==='string'&&pe.n&&typeof pe.f==='string';});
}

function repair(p){
if(!p||p.cls===undefined)return;
if(!valid(p.cls)){delete p.cls;return;}
var C=p.cls;
C.l=C.l.filter(function(e){return Array.isArray(e)&&typeof e[0]==='number'&&typeof e[1]==='number'&&KINDS[e[1]]&&typeof e[2]==='number'&&C.m[e[2]];}).slice(-LOG_MAX);
C.fl=C.fl|0;C.rs=num(C.rs,C.s+REUNION_AFTER);
C.m.forEach(function(pe){pe.b=pe.b|0;});
}
function ensure(p){
if(!p||typeof p!=='object'||p.retired&& !p.cls)return null;
if(valid(p.cls))return p.cls;
var C=null;
try{C=make(p);}catch(e){C=null;}
if(!C)return null;
p.cls=C;
return C;
}
function has(p){return!!(p&&valid(p.cls));}




function dress(p,team){
var C=p&&p.cls;
if(!valid(C)|| !team|| !Array.isArray(team.players))return;
var h=Pro()&&Pro()._u19h,n=nationOf(p),shorts={};
team.players.forEach(function(x){shorts[String(x.short||'').toUpperCase()]=(shorts[String(x.short||'').toUpperCase()]||0)+1;});
C.m.forEach(function(pe,i){
if(!pe.r)return;
team.players.forEach(function(x){
if(x.id!==pe.r||x.isPlayer)return;
var old=String(x.short||'').toUpperCase(),sh=shortOf(pe.n);
shorts[old]--;
if(shorts[sh])sh=pe.n.charAt(0).toUpperCase()+' '+sh;
shorts[sh]=(shorts[sh]||0)+1;
x.name=pe.n;x.short=sh;x.cls=i;
if(pe.g==='f')x.g='f';else delete x.g;
var lk=lookOf(p,pe);
if(lk)x.look=lk;
});
});
}

function lookOf(p,pe){
var v=pe.w?worldP(pe.w):null;
if(v&&v.look)return v.look;
var h=Pro()&&Pro()._u19h,n=nationOf(p);
if(!h||typeof h.genLook!=='function')return null;
try{
var lk=h.genLook(rngFor('cls-look:'+p.id+':'+pe.n),n?n.skin:{fair:1},15,pe.g==='f');
lk.facialHair='none';
return lk;
}catch(e){return null;}
}


var R_ID=0,R_N=1,R_R=2,R_K=3,R_G=7,R_M=10;
function roleFits(k,row){
var r=row[R_R],kp= !!row[R_K];
if(k==='open')return r==='batter'&& !kp;
if(k==='keep')return kp;
if(k==='quick')return r==='pace'||r==='allrounder_pace';
if(k==='spin')return r==='spin'||r==='allrounder_spin';
return r==='allrounder_pace'||r==='allrounder_spin'||r==='pace'||r==='batter'&& !kp;
}



function links(p,C){
var st=p.u19,on= !!(Y()&&Y().on(p)),sq=on&&st.sq?st.sq[p.nation]:null,names={};
if(sq)Object.keys(st.sq).forEach(function(c){st.sq[c].forEach(function(r){names[String(r[R_N]).toLowerCase()]=1;});});
var linked={};
C.m.forEach(function(pe){if(pe.u)linked[pe.u]=1;});
C.m.forEach(function(pe){
if(pe.f!=='pro'||pe.w)return;
var age=peerAge(p,C,pe);
if(pe.u){
var row=null;
(sq||[]).forEach(function(r){if(r[R_ID]===pe.u)row=r;});
if(row)return;
var g=null;
(st&&Array.isArray(st.grads)?st.grads:[]).forEach(function(x){if(x[0]===pe.u)g=x;});
if(g&&g[1])pe.w=g[1];
else pe.f='gone';
return;
}
if(!sq||schoolNow(p))return;
if(age>16){pe.f='club';return;}

var fresh=function(r){return!linked[r[R_ID]]&&(r[R_M]|0)===0&&(r[R_G]===age||r[R_G]===age-1)&& /-n[0-9a-z]+$/.test(r[R_ID]);};
var c=sq.filter(function(r){return fresh(r)&&roleFits(pe.k,r);});
if(!c.length&&pe.k==='keep')c=sq.filter(function(r){return fresh(r)&&roleFits('open',r);});
if(!c.length||names[pe.n.toLowerCase()]){if(age>=16)pe.f='club';return;}
var r0=c[hash(p.id+':clsrow:'+pe.k)%c.length];
r0[R_N]=pe.n;
pe.u=r0[R_ID];
linked[pe.u]=1;
});
}

function where(p,C,pe){
var age=peerAge(p,C,pe),school=schoolNow(p)&&p.season===C.s,out={lv:'club',team:'',made:false,stopped:false,retired:false,squad:false,text:''};
if(pe.w){
var v=worldP(pe.w);
if(v){
out.team=v.teamName||'';out.teamRef=v.team||null;
out.retired=v.status==='retired';
out.squad= !!v.squad;
var lv=v.levels||{},kind=String(v.team||'').split(':')[0];
out.made= !!(lv.domestic||lv.franchise||lv.national||kind==='dom'||kind==='tpl'||kind==='nat');
out.lv=out.retired?'retired':out.made?'pro':'club';
out.text=out.retired?'RETIRED':out.squad?'NATIONAL SQUAD':out.team?String(out.team).toUpperCase():'CLUB CRICKET';
out.franchise=v.franchise||null;out.franchiseName=v.franchiseName||null;out.age=v.age;
return out;
}
}
if(school){out.lv='school';out.text=pe.k==='kid'?'THE UNDER-15S':'FIRST XI';return out;}
if(pe.u&&Y()&&Y().on(p)){
var inSq=(p.u19.sq[p.nation]||[]).some(function(r){return r[R_ID]===pe.u;});
if(inSq){out.lv='u19';out.text=String(nationName(p)).toUpperCase()+' U19';return out;}
}
if(pe.f==='quit'&&age>=19){out.lv='gone';out.stopped=true;out.text='STOPPED PLAYING AT 19';return out;}
if(pe.f==='uni'&&age>=18&&age<=21){out.lv='uni';out.text='UNIVERSITY CRICKET';return out;}
if(pe.f==='coach'&&age>=23){out.lv='club';out.text='COACH AT '+String(C.sch).toUpperCase();return out;}
if(pe.k==='kid'&&age<=17&&pe.f!=='pro'){out.lv='school';out.text='SCHOOL FIRST XI';return out;}
out.text='CLUB CRICKET'+(pe.c?' · '+String(clubName(pe.c)).toUpperCase():'');
return out;
}
function madeCount(p,C){var n=0;C.m.forEach(function(pe){if(where(p,C,pe).made)n++;});return n;}


function varsOf(p,C,pe,x){
var v={name:pe?pe.n:'',sclass:sclass(C),school:C.sch,nation:nationName(p),club:pe&&pe.c?clubName(pe.c):'the club',$who:pe?(pe.g==='f'?'f':'m'):'m'};
if(x)for(var k in x)v[k]=x[k];
return v;
}
function lineFor(p,C,e){
var k=KINDS[e[1]],pe=C.m[e[2]],x=e[3],v=varsOf(p,C,pe),list=LINES[k];
if(k==='final'&&x&&x.charAt(0)==='~'){list=LINES[x.charAt(1)==='k'?'final_keep':x.charAt(1)==='p'?'final_play':'final'];x=x.slice(3);}
if(k==='national'&&x==='~w'){list=LINES.national_with;x=null;}
if((k==='u19'||k==='u19out')&&x&&x.charAt(0)==='+'){
var names=[pe.n].concat(x.slice(1).split(',').map(function(j){return C.m[+j]?C.m[+j].n:'';}).filter(Boolean));
v.list=names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0];
list=LINES[k+'_many'];x=null;
}
if(k==='intro')v.list=introList(p,C);
if(k==='firstout'&&x){var a=x.split('|');v.fig=a[0];v.level=a[1]||'senior';}
else if(k==='reunion'&&x){var b= +x.split('|')[0]||0;v.made=NUMW[b]||String(b);v.plays=b===1?'plays':'play';}
else if(k==='signed'&&x){var c=x.split('|'),n= +c[1]||1;v.team=teamName(c[0],p)||'a province';v.made=NUMW[n]||String(n);v.s=n===1?'':'s';}
else if(k==='retired'&&x)v.age=x;
else if(x)v.team=teamName(x,p)||x;
if((k==='together'||k==='opp'||k==='final'||k==='franchise')&& !v.team)v.team='their side';
return fill(pick(list,p.id+':'+e[0]+':'+k+':'+e[2]),v);
}
function introList(p,C){
var bits=[],by={};
C.m.forEach(function(pe){by[pe.k]=pe;});
if(by.open.r)bits.push(by.open.n+' opens');
if(by.keep.r)bits.push(by.keep.n+' keeps wicket');
if(by.quick.r)bits.push(by.quick.n+' takes the new ball');
if(by.spin.r)bits.push(by.spin.n+' bowls the spin');
if(!bits.length)return'five of you, the same year';
return bits.length>1?bits.slice(0,-1).join(', ')+' and '+bits[bits.length-1]:bits[0];
}


function fire(p,C,k,i,x){
var pe=C.m[i];
if(pe)setBit(pe,k);
var e=[p.season,KI[k],i];
if(x!==undefined&&x!==null&&x!=='')e.push(String(x).slice(0,40));
C.l.push(e);

while(C.l.length>LOG_MAX)C.l.splice(C.l[0][1]===KI.intro?1:0,1);
var text=lineFor(p,C,e),n=null;
try{n=Pro().addNews(p,'class',text,'class');}catch(er){n=null;}
if(n)n.title=CLASS_TITLE;
OUT.push({kind:k,season:p.season|0});
if(OUT.length>40)OUT.splice(0,OUT.length-40);
return text;
}
function choose(cands,order,max){
cands.sort(function(a,b){return order.indexOf(a.k)-order.indexOf(b.k)||a.i-b.i;});
return cands.slice(0,max);
}


function rowId(r){return r&&r.player&&r.player.id!==undefined?r.player.id:r?r.id:null;}

function peerIndex(p){
var C=p&&p.cls,out={};
if(!valid(C))return out;
C.m.forEach(function(pe,i){
if(pe.r&&schoolNow(p))out[pe.r]=i;
if(pe.u)out['u19-'+pe.u]=i;
if(pe.w)out[pe.w]=i;
});
return out;
}
function linesAt(p,level){
var L=p.stats&&p.stats.lines||{},n=0;
for(var k in L)if(k.split('|')[1]===level)n+=L[k].m|0;
return n;
}
function afterMatch(p,fm,ctx){
var C=ensure(p);
if(!C|| !fm|| !fm.teams)return[];
ctx=ctx||{};
var fx=ctx.fx||{},pid=fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id,idx=peerIndex(p),cands=[];
var mineS=null;
['A','B'].forEach(function(s){((fm.teams[s]&&fm.teams[s].players)||[]).forEach(function(pl){if(pl&&(pl.id===pid||pl.isPlayer))mineS=s;});});
if(!mineS)return[];
var othS=mineS==='A'?'B':'A',mine=fm.teams[mineS],oth=fm.teams[othS];
var inMine={},inOth={};
(mine.players||[]).forEach(function(pl){if(idx[pl.id]!==undefined)inMine[idx[pl.id]]=pl;});
(oth.players||[]).forEach(function(pl,j){if(idx[pl.id]!==undefined)inOth[idx[pl.id]]={pl:pl,j:j};});
var add=function(k,i,x){var pe=C.m[i];if(pe&& !bit(pe,k))cands.push({k:k,i:i,x:x});};

if(fx.level==='school'&&C.src==='school'&& !(C.fl&1)){C.fl|=1;cands.push({k:'intro',i:0,x:null});}
var log=Array.isArray(fm.log)?fm.log:[],debut=fx.level&&LEVEL_WORD[fx.level]&&linesAt(p,fx.level)===1;
var figOf=function(id){
var f=null;
(fm.innings||[]).forEach(function(inn){((inn&&inn.bowlers)||[]).forEach(function(w){if(String(rowId(w))===String(id))f=(w.wickets|0)+'/'+(w.runs|0);});});
return f;
};
log.forEach(function(e){
if(!e|| !e.w||e.w==='run_out')return;
var bi=idx[e.b],oi=idx[e.out];
if(String(e.out)===String(pid)&&bi!==undefined&&inOth[bi]){
if(debut)add('firstout',bi,(figOf(e.b)||'')+'|'+LEVEL_WORD[fx.level]);
else add('gotyou',bi,fx.team&&fx.opp?fx.opp:null);
}
if(String(e.b)===String(pid)&&oi!==undefined&&inOth[oi])add('yougot',oi,null);
});

if(fx.ko==='final')Object.keys(inOth).forEach(function(i){
var o=inOth[i],how=o.j===oth.captain||o.pl.captain?'c':o.j===oth.keeper||o.pl.keeper?'k':'p';
add('final',+i,'~'+how+'|'+(fx.opp||''));
});

(fm.innings||[]).forEach(function(inn){
if(!inn||inn.battingSide!==mineS)return;
var bs=inn.batters||[],ids=bs.map(function(b){return String(rowId(b));}),me=ids.indexOf(String(pid));
if(me>=0&&me<=1&&fx.level==='u19'){
var mate=ids[1-me],mi=idx[mate];
if(mi!==undefined&&C.m[mi].k==='open')add('walkout',mi,null);
}
if(me>=0&&fx.level!=='school'&&(bs[me].runs|0)>=30)bs.forEach(function(b){var bi2=idx[rowId(b)];if(bi2!==undefined&&(b.runs|0)>=30)add('stand',bi2,null);});
});
if(fx.level!=='school'){
Object.keys(inMine).forEach(function(i){add('together',+i,fx.team||null);});
Object.keys(inOth).forEach(function(i){add('opp',+i,fx.opp||null);});
}
var out=[];
choose(cands,MATCH_ORDER,MATCH_MAX).forEach(function(c){
fire(p,C,c.k,c.i,c.x);

if(c.k==='firstout')setBit(C.m[c.i],'gotyou');
if(c.k==='walkout'||c.k==='stand')setBit(C.m[c.i],'together');
if(c.k==='final')setBit(C.m[c.i],'opp');
if(c.k==='gotyou'||c.k==='yougot')setBit(C.m[c.i],'opp');
out.push(c.k);
});
return out;
}


function seasonCands(p,C,end){
var cands=[],add=function(k,i,x){var pe=C.m[i];if(pe&& !bit(pe,k))cands.push({k:k,i:i,x:x});};
var made=0;
C.m.forEach(function(pe,i){
var w=where(p,C,pe),age=peerAge(p,C,pe);
if(w.made)made++;
if(pe.w){
var v=worldP(pe.w);
if(!v)return;
if(w.retired){add('retired',i,v.age);return;}
var kind=String(v.team||'').split(':')[0];
if(kind==='dom')add('signed',i,v.team);
if(v.franchise)add('franchise',i,v.franchise);
if(v.squad)add('national',i,p.intl&&p.intl.status==='squad'?'~w':null);
return;
}
if(w.lv==='u19')add('u19',i,null);
if(pe.f==='gone'&&pe.u)add('u19out',i,null);
if(!end)return;
if(pe.f==='quit'&&age>=19)add('quit',i,null);
if(pe.f==='uni'&&age>=18)add('scholar',i,null);
if(pe.f==='club'&&age>=20&&pe.c)add('club',i,null);
if(pe.f==='coach'&&age>=23)add('coach',i,null);
if(pe.k==='kid'&&age===17&&pe.f!=='pro'&&pe.f!=='quit')add('kid',i,null);
});
return{cands:cands,made:made};
}

function proNow(p){
var c=p.contracts||{},live=function(x){return!!x&&(x.until===null||x.until===undefined||x.until>=p.season);};
return!!(p.intl&&p.intl.status==='squad')||live(c.domestic)||live(c.franchise);
}
function seasonFire(p,C,end){
var sc=seasonCands(p,C,end),out=[];

var mine=proNow(p)?1:0;
if(!end&&p.season===C.rs&& !(C.fl&2))sc.cands.push({k:'reunion_set',i:0,x:null,cls:2});
if(end&&p.season===C.rs&& !(C.fl&4))sc.cands.push({k:'reunion',i:0,x:(sc.made+mine)+'|'+(6-sc.made-mine),cls:4});

['u19','u19out'].forEach(function(k){
var same=sc.cands.filter(function(c){return c.k===k;});
if(same.length<2)return;
sc.cands=sc.cands.filter(function(c){return c.k!==k;});
sc.cands.push({k:k,i:same[0].i,x:'+'+same.slice(1).map(function(c){return c.i;}).join(','),also:same.slice(1).map(function(c){return c.i;})});
});
choose(sc.cands,SEASON_ORDER,SEASON_MAX).forEach(function(c){
if(c.cls){C.fl|=c.cls;fire(p,C,c.k,0,c.x);C.m[0].b&= ~(1<<KI[c.k]);out.push(c.k);return;}
var x=c.x;
if(c.k==='signed'){
var n=0;
C.m.forEach(function(pe,j){if(j===c.i||bit(pe,'signed'))n++;});
x=String(x||'')+'|'+(n+mine);
}
(c.also||[]).forEach(function(j){setBit(C.m[j],c.k);});
fire(p,C,c.k,c.i,x);
out.push(c.k);
});
return out;
}

function season(p){
var C=ensure(p);
if(!C)return[];
try{links(p,C);}catch(e){}
return seasonFire(p,C,false);
}

function afterSeason(p){
var C=ensure(p);
if(!C)return[];
return seasonFire(p,C,true);
}




function view(p){
var C=ensure(p);
if(!C)return null;
var peers=C.m.map(function(pe,i){
var w=where(p,C,pe);
return{i:i,slot:pe.k,word:wordOf(pe),name:pe.n,short:shortOf(pe.n),g:pe.g==='f'?'f':'m',status:w.text,lv:w.lv,made:w.made,
stopped:w.stopped,id:pe.w||(pe.u?'u19-'+pe.u:pe.r||'cls-'+i),look:lookOf(p,pe),nation:p.nation};
});
var made=0;
peers.forEach(function(x){if(x.made)made++;});
return{title:CLASS_TITLE,sclass:sclass(C),school:C.sch,peers:peers,made:made,
reunion:{season:C.rs,done:p.season>C.rs|| !!(C.fl&4),now:p.season===C.rs},
story:storyOf(p,C)};
}

function storyOf(p,C){
var out=[],at={};
C.l.slice().reverse().forEach(function(e){
var k=KINDS[e[1]];
if(k==='together'&&C.m[e[2]]){
var key=e[0]+'|'+(e[3]||'');
if(at[key]!==undefined){out[at[key]].with.push(e);return;}
at[key]=out.length;
out.push({s:e[0],kind:k,e:e,with:[]});
return;
}
out.push({s:e[0],kind:k,e:e,with:null});
});
return out.map(function(x){
if(!x.with|| !x.with.length)return{s:x.s,kind:x.kind,text:lineFor(p,C,x.e)};
var all=[x.e].concat(x.with).reverse(),names=all.map(function(e){return String(C.m[e[2]].n||'').split(' ')[0];});
var v=varsOf(p,C,null,{list:names.slice(0,-1).join(', ')+' and '+names[names.length-1],team:(x.e[3]&&teamName(x.e[3],p))||x.e[3]||'their side'});
return{s:x.s,kind:x.kind,text:fill(LINES.together_many[0],v)};
});
}

function reunion(p){
var C=p&&valid(p.cls)?p.cls:null;
if(!C||p.season!==C.rs||(C.fl&4))return null;
var date='END OF SEASON';
try{var K=TC.ProCal;if(K&&typeof K.dateOf==='function'){var d=K.dateOf(47,6);if(d&&d.label)date=d.label;}}catch(e){}
return{name:'YOUR CLASS REUNION',short:'REUNION',date:date,why:'At '+C.sch+', after the season.',tone:'lime'};
}

function friend(p,id){
var x=peerIndex(p)[id],C=p&&p.cls;
return x===undefined|| !C?null:{i:x,name:C.m[x].n,word:wordOf(C.m[x]),g:C.m[x].g==='f'?'f':'m',sclass:sclass(C)};
}
function drain(){return OUT.splice(0,OUT.length);}

function flush(){var E=TC.Events;if(!E||typeof E.emit!=='function')return;drain().forEach(function(o){try{E.emit('pro:class',o);}catch(e){}});}
(function wire(){
var E=TC.Events;
if(!E||typeof E.on!=='function')return;
E.on('pro:match',function(){flush();});
E.on('pro:save',function(){flush();});
})();

TC.ProClass={
VERSION:VERSION,SLOTS:SLOTS,WORD:WORD,KINDS:KINDS,LINES:LINES,LOG_MAX:LOG_MAX,
ensure:ensure,has:has,repair:repair,dress:dress,peerIndex:peerIndex,where:function(p,i){var C=ensure(p);return C&&C.m[i]?where(p,C,C.m[i]):null;},
season:season,afterSeason:afterSeason,afterMatch:afterMatch,view:view,reunion:reunion,friend:friend,drain:drain,
_line:function(p,e){var C=ensure(p);return C?lineFor(p,C,e):'';}
};
})(typeof window!=='undefined'?window:globalThis);
