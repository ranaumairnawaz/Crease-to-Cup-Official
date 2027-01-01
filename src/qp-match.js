













































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config||{},U=TC.Util||{};
var QM=TC.QPMatch={};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function arr(v){return Array.isArray(v)?v:[];}
function plural(n,w){return n+' '+w+(n===1?'':'S');}
function other(s){return s==='A'?'B':'A';}
function diffOk(id){return C.DIFFICULTY&&C.DIFFICULTY[id]?id:'normal';}
function PD(){return TC.ProData||null;}
function FM(){return TC.FullMatch||null;}
function Pro(){return TC.Pro||null;}
function rng(seed){return U.makeRng?U.makeRng((seed>>>0)||1):Math.random;}

function both(fm){return!!(fm&&fm.qpm&&fm.qpm.setup&&fm.qpm.setup.who==='both');}
QM.both=both;

function humanOf(all){return all?{side:'A',bat:true,bowl:false,mode:'bat',all:true}:{side:'A',bat:true,bowl:true,mode:'both'};}

function sideNow(fm,all){var inn=all&&FM()?FM().currentInnings(fm):null;return inn?inn.battingSide:'A';}
function overs(b){b=b|0;return Math.floor(b/6)+(b%6?'.'+(b%6):'');}


var FORMATS=[
{id:'T10',label:'T10',line:'10 OVERS · 2-OV PP · MAX 2 OV/BOWLER'},
{id:'HUNDRED',label:'THE HUNDRED',line:'100 BALLS · 5-BALL SETS · 25-BALL PP'},
{id:'T20',label:'T20',line:'20 OVERS · 6-OV PP · MAX 4 OV/BOWLER'},
{id:'ODI',label:'ODI',line:'50 OVERS · 10-OV PP · MAX 10 OV/BOWLER'},
{id:'TEST',label:'TEST',line:'TWO INNINGS EACH · UP TO FIVE DAYS'}
];
function format(id){for(var i=0;i<FORMATS.length;i++)if(FORMATS[i].id===id)return FORMATS[i];return FORMATS[1];}
QM.FORMATS=FORMATS;
QM.format=format;
var LIVES=3;
QM.LIVES=LIVES;
var KEY='tonk.modes.qpm.v1',HELD_KEY='tonk.modes.qpmx.v1',RECENT_KEY='tonk.modes.qpmr.v1';
QM.KEY=KEY;QM.HELD_KEY=HELD_KEY;QM.RECENT_KEY=RECENT_KEY;


var IO=null;
function io(){
if(IO)return IO;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{if(root.localStorage)return root.localStorage;}catch(e2){}
return null;
}
function readJ(k){var s=io(),raw=null;try{raw=s?s.getItem(k):null;}catch(e){raw=null;}if(!raw)return null;try{return JSON.parse(raw);}catch(e2){return null;}}
function writeJ(k,v){var s=io();try{if(s){s.setItem(k,JSON.stringify(v));return true;}}catch(e){}return false;}
QM.useStorage=function(a){IO=a||null;CAT={};};




var GROUPS=[{id:'intl',m:'INTERNATIONAL MEN',f:'INTERNATIONAL WOMEN'},{id:'rep',m:'ALL-STARS',f:'ALL-STARS'},{id:'fr',m:'FRANCHISE',f:'FRANCHISE'},
{id:'dom',m:'DOMESTIC',f:'DOMESTIC'},{id:'club',m:'CLUB',f:'CLUB'},{id:'sch',m:'SCHOOL',f:'SCHOOL'}];
QM.GROUPS=GROUPS;
function gOf(ref){return String(ref||'').indexOf('w:')===0?'f':'m';}
function baseRef(ref){var r=String(ref||'');return r.indexOf('w:')===0?r.slice(2):r;}
QM.gOf=gOf;
QM.baseRef=baseRef;

function inWorld(g,fn){
var P=PD(),was=P&&typeof P.world==='function'?P.world():'m',sw= !!(P&&typeof P.useWorld==='function'&&was!==g);
if(sw){try{P.useWorld(g);}catch(e){sw=false;}}
try{return fn();}finally{if(sw){try{P.useWorld(was);}catch(e2){}}}
}
function womenNation(code){
var R=TC.RealData,W=null;
try{W=R&&typeof R.women==='function'?R.women():null;}catch(e){W=null;}
return!W|| !W.nations?true: !!W.nations[code];
}
var CAT={};
function build(g){
var P=PD();
if(!P|| !Array.isArray(P.NATIONS))return[];
return inWorld(g,function(){
var out=[],pre=g==='f'?'w:':'';
var add=function(ref,t,group,sub,nation,level){
if(!t)return;
out.push({ref:pre+ref,g:g,name:String(t.name||''),short:String(t.short||t.name||''),code:String(t.code||''),kit:clone(t.kit||{}),
group:group,sub:sub||'',nation:nation||null,level:level});
};
P.NATIONS.forEach(function(n){if(g!=='f'||womenNation(n.code))add('nat:'+n.code,n,'intl','',n.code,'international');});
arr(P.LEAGUES).forEach(function(L){
if(g==='f'&& !L.women)return;
arr(L.sides).forEach(function(s){add(s.ref||((L.id==='tpl'?'tpl:':'lg:')+s.id),s,'fr',L.name,s.nation||null,'franchise');});
});
P.NATIONS.forEach(function(n){arr(n.provinces).forEach(function(pv){add('dom:'+pv.id,pv,'dom',n.name,n.code,'domestic');});});
arr(P.CLUBS).forEach(function(c){add('club:'+c.id,c,'club','',null,'club');});
P.NATIONS.forEach(function(n){
var list=typeof P.schools==='function'?P.schools(n.code):(P.SCHOOLS&&P.SCHOOLS[n.code])||[];
arr(list).forEach(function(s){add('sch:'+s.id,s,'sch',n.name,n.code,'school');});
});
// Include The Hundred 2026 and all 2026 franchise leagues backed by TC.PlaySides
try{
var PS=TC.PlaySides;
if(PS&&typeof PS.hundredTeams==='function'){
PS.hundredTeams().forEach(function(ht){
var hid=(g==='f'?'H100W-':'H100-')+ht.code;
out.push({ref:pre+'ps:'+hid,g:g,name:ht.name+(g==='f'?' Women':''),short:ht.short+(g==='f'?' W':''),
code:ht.code,kit:clone(ht.kit||{}),group:'fr',sub:'The Hundred (2026)',nation:'ENG',level:'franchise',stadium:ht.stadium,ground:ht.ground});
});
}
if(g==='m'&&PS&&typeof PS.leagueList==='function'&&typeof PS.leagueTeams==='function'){
PS.leagueList().forEach(function(lg){
if(lg.id==='HUNDRED')return;
PS.leagueTeams(lg.id,false).forEach(function(tm){
out.push({ref:pre+'ps:'+tm.id,g:g,name:tm.name,short:tm.short,code:tm.code||tm.abbr,
kit:clone(tm.kit||{}),group:'fr',sub:lg.short+' ('+lg.name+')',nation:lg.nation||tm.nation,
level:'franchise',stadium:tm.stadium,ground:tm.ground});
});
});
}
if(TC.RepTeams&&typeof TC.RepTeams.all==='function'){
TC.RepTeams.all().forEach(function(rt){
out.push({ref:pre+'ps:'+rt.id,g:g,name:rt.name,short:rt.short,code:rt.code,
kit:clone(rt.kit||{}),group:'rep',sub:'Representative XI',nation:null,
level:'international',isRep:true,region:rt.region,stadium:rt.stadium,ground:rt.ground});
});
}
}catch(eH){}
return out;
});
}

function catalogue(g,refresh){
g=g==='f'?'f':'m';
if(!CAT[g]||refresh)CAT[g]=build(g);
return CAT[g];
}
QM.catalogue=catalogue;
QM.refresh=function(){CAT={};};
function side(ref){
var l=catalogue(gOf(ref));
for(var i=0;i<l.length;i++)if(l[i].ref===ref)return l[i];
return null;
}
QM.side=side;

var CAT_DEFS=[
{id:'intl-m',g:'m',group:'intl',label:'INTERNATIONAL'},
{id:'intl-f',g:'f',group:'intl',label:"WOMEN'S"},
{id:'rep',g:'m',group:'rep',label:'ALL-STARS'},
{id:'fr-m',g:'m',group:'fr',label:'FRANCHISE'},
{id:'fr-f',g:'f',group:'fr',label:"WOMEN'S FRANCHISE"},
{id:'dom-m',g:'m',group:'dom',label:'DOMESTIC'},
{id:'club-m',g:'m',group:'club',label:'CLUB'},
{id:'sch-m',g:'m',group:'sch',label:'SCHOOL'}
];
function catIdOf(s){
if(!s)return'intl-m';
if(s.group==='rep')return'rep';
if(s.group==='intl')return s.g==='f'?'intl-f':'intl-m';
if(s.group==='fr')return s.g==='f'?'fr-f':'fr-m';
return s.group+'-m';
}
QM.sidesInCategory=function(catId){
var def=null;
for(var i=0;i<CAT_DEFS.length;i++)if(CAT_DEFS[i].id===catId){def=CAT_DEFS[i];break;}
if(!def)return[];
return catalogue(def.g).filter(function(s){return s.group===def.group;});
};
QM.categories=function(){
var out=[];
CAT_DEFS.forEach(function(def){
var sides=catalogue(def.g).filter(function(s){return s.group===def.group;});
if(!sides.length)return;
var subs=[],at={};
sides.forEach(function(s){
if(!at.hasOwnProperty(s.sub)){at[s.sub]=subs.length;subs.push({label:s.sub,sides:[]});}
subs[at[s.sub]].sides.push(s);
});
out.push({id:def.id,g:def.g,group:def.group,label:def.label,subs:subs,sides:sides,n:sides.length});
});
return out;
};
QM.categoryOf=function(ref){
var s=side(ref);
return s?catIdOf(s):'intl-m';
};

QM.groups=function(g){
var list=catalogue(g);
return GROUPS.map(function(G0){
var subs=[],at={};
list.forEach(function(s){
if(s.group!==G0.id)return;
if(!at.hasOwnProperty(s.sub)){at[s.sub]=subs.length;subs.push({label:s.sub,sides:[]});}
subs[at[s.sub]].sides.push(s);
});
return{id:G0.id,label:g==='f'?G0.f:G0.m,subs:subs,n:subs.reduce(function(a,x){return a+x.sides.length;},0)};
}).filter(function(x){return x.n>0;});
};
function fold(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}

QM.search=function(q,g){
var words=fold(q).split(' ').filter(Boolean);
if(!words.length)return[];
var pool;
if(g==='all'|| !g){
var seen={};
pool=[];
catalogue('m').concat(catalogue('f')).forEach(function(s){
// Skip duplicate women-prefixed All-Stars entries when searching across all categories
if(s.group==='rep'&&s.g==='f')return;
if(seen[s.ref])return;
seen[s.ref]=1;
pool.push(s);
});
}else{
pool=catalogue(g);
}
return pool.filter(function(s){
var hay=' '+fold(s.name+' '+s.short+' '+s.code+' '+s.sub+' '+(s.nation||'')+(s.g==='f'?' women womens':''))+' ';
return words.every(function(w){return hay.indexOf(' '+w)>=0;});
});
};
QM.recent=function(){var r=readJ(RECENT_KEY);return arr(r&&r.l).filter(function(x){return typeof x==='string';}).slice(0,6);};
QM.addRecent=function(ref){
if(typeof ref!=='string'|| !ref)return;
var l=QM.recent().filter(function(x){return x!==ref;});
l.unshift(ref);
writeJ(RECENT_KEY,{v:1,l:l.slice(0,6)});
};



function rawTeam(ref,fmt){
var P=Pro(),g=gOf(ref),b=baseRef(ref);
if(b.indexOf('ps:')===0){
var pid=b.slice(3),pt=null,PS=TC.PlaySides;
if(TC.RepTeams&&typeof TC.RepTeams.isRep==='function'&&TC.RepTeams.isRep(pid))pt=TC.RepTeams.buildTeam(pid);
else if(PS){
try{
if(typeof PS.isGreat==='function'&&PS.isGreat(pid)&&typeof PS.greatsTeam==='function')pt=PS.greatsTeam(pid);
else if(typeof PS.isHundred==='function'&&PS.isHundred(pid)&&typeof PS.hundredTeam==='function')pt=PS.hundredTeam(pid);
else if(typeof PS.isLeagueTeam==='function'&&PS.isLeagueTeam(pid)&&typeof PS.leagueTeam==='function')pt=PS.leagueTeam(pid);
}catch(e){}
}
if(!pt&&TC.Data&&typeof TC.Data.getTeam==='function'){
var dt=TC.Data.getTeam(pid);
if(dt&&String(dt.id||'').toUpperCase()===pid.toUpperCase())pt=dt;
}
if(pt&&Array.isArray(pt.players)&&pt.players.length>=11){
var pc=clone(pt);
pc.ref=ref;
pc.level='franchise';
return pc;
}
}
if(!P||typeof P.squad!=='function'|| !b)return null;
return inWorld(g,function(){
var me=g==='f'?{g:'f',season:1,id:'qpm-women'}:null,t=null;
try{t=P.squad(me,b,{format:FORMAT_SQ[fmt]||'T20',withPlayer:false,season:1});}catch(e){t=null;}
if(!t|| !Array.isArray(t.players)||t.players.length<11)return null;
t.ref=ref;
return t;
});
}
function team(ref,fmt){
var t=rawTeam(ref,fmt);
if(!t)return null;
if(TC.SquadXI&&typeof TC.SquadXI.applyTeam==='function'){
try{
var applied=TC.SquadXI.applyTeam(ref,t);
if(applied&&Array.isArray(applied.players)&&applied.players.length>=11){
applied.ref=ref;
return applied;
}
}catch(e){}
}
return t;
}
var FORMAT_SQ={T10:'T10',HUNDRED:'T20',T20:'T20',ODI:'ODI',TEST:'TEST'};
QM._rawTeam=rawTeam;
QM.team=team;


function venues(){try{return TC.Stadium&&TC.Stadium.VENUES?TC.Stadium.VENUES:null;}catch(e){return null;}}
function locked(id){var Gr=TC.Grounds;try{return!!(Gr&&typeof Gr.isPremium==='function'&&Gr.isPremium(id)&& !Gr.unlocked());}catch(e){return false;}}
function venueOk(id){
if(!id||typeof id!=='string')return false;
var V=venues();
if(!V)return true;
for(var i=0;i<V.length;i++)if(V[i].id===id)return!locked(id);
return false;
}
function venueOf(id){var V=venues()||[];for(var i=0;i<V.length;i++)if(V[i].id===id)return V[i];return null;}


function homeVenue(ref,fmt){
var b=baseRef(ref),k=b.split(':')[0],id=b.slice(k.length+1),P=PD(),HG=P&&P.HOME_GROUNDS?P.HOME_GROUNDS:{},cand=[],info=null;
if(k==='ps'){
var ps=side(ref);
if(ps&&ps.stadium&&venueOk(ps.stadium))return ps.stadium;
}
try{info=Pro()&&Pro().teamInfo?Pro().teamInfo(b,null):null;}catch(e){info=null;}
var GH=TC.GroundHomes,own=GH&&k!=='nat'?GH.at(info,'qp',fmt):null;
if(own)cand.push(own.id);
if(k==='nat'){var hg=(GH&&GH.nation(id))||HG[id]||{};if(fmt==='TEST')cand=cand.concat(hg.test||[]);cand=cand.concat(arr(hg.intl));}
else if(k==='dom'){var hd=info&&HG[info.nation]?HG[info.nation]:{};if(hd.dom)cand.push(hd.dom);}
if(info&&info.stadium)cand.push(info.stadium);
cand.push('grand','westville');
for(var i=0;i<cand.length;i++)if(venueOk(cand[i]))return cand[i];
return'grand';
}
QM.homeVenue=homeVenue;


var PLAIN={grand:1,docks:1,westville:1};
function groundName(s,vid){
var info=null,v=venueOf(vid);
try{info=Pro()&&Pro().teamInfo?Pro().teamInfo(baseRef(s.team),null):null;}catch(e){info=null;}
if(info&&info.ground&&(PLAIN[vid]|| !v)&&vid===homeVenue(s.team,s.format))return String(info.ground);
return v?String(v.name||''):'';
}


function defNation(q){
var P=PD(),t=q&&typeof q.team==='string'?q.team.slice(0,3):'';
if(P&&P.nation&& /^[A-Z]{3}$/.test(t)&&P.nation(t))return t;
try{var R=TC.Region&&typeof TC.Region.nation==='function'?TC.Region.nation():null;if(R&&P&&P.nation&&P.nation(R))return R;}catch(e){}
return'IND';
}
var RIVAL={IND:'PAK',PAK:'IND',ENG:'AUS',AUS:'ENG',RSA:'AUS',NZL:'AUS',SRI:'IND',BAN:'IND',WIN:'ENG',AFG:'PAK'};

function defaults(q){
var a=defNation(q),b=RIVAL[a]||(a==='IND'?'AUS':'IND');
return{format:'T20',g:'m',team:'nat:'+a,opponent:'nat:'+b,venue:'',pitch:'venue',time:'day',toss:'bat',difficultyId:diffOk(q&&q.difficultyId)};
}
QM.defaults=defaults;

function norm(s){
s=isObj(s)?clone(s):{};
var d=defaults(null);
if(!/^(T10|HUNDRED|T20|ODI|TEST)$/.test(s.format))s.format=d.format;
s.g=s.g==='f'?'f':'m';
var pre=s.g==='f'?'w:':'';
var known=function(r){return typeof r==='string'&&(!PD()|| !!side(r));};
if(!known(s.team))s.team=pre+d.team;
if(!known(s.opponent)||s.opponent===s.team){
var oppDef=pre+(baseRef(s.team)===d.opponent?d.team:d.opponent);
if(!known(oppDef)||oppDef===s.team)oppDef=baseRef(s.team)===d.opponent?d.team:d.opponent;
s.opponent=oppDef;
}
s.g=gOf(s.team);
if(!venueOk(s.venue))s.venue='';
s.pitch=PITCH_FEEL[s.pitch]?s.pitch:'venue';
s.time=s.time==='night'?'night':'day';
s.toss=s.toss==='bowl'?'bowl':'bat';
s.difficultyId=diffOk(s.difficultyId);
if(s.who!=='both')delete s.who;
return s;
}
QM.norm=norm;
QM.venueFor=function(s){s=norm(s);return s.venue||homeVenue(s.team,s.format);};
var PITCH_FEEL={green:{pace:0.75,spin:0.25,bounce:0.6},flat:{pace:0.5,spin:0.4,bounce:0.55},dry:{pace:0.4,spin:0.75,bounce:0.45},
cracked:{pace:0.55,spin:0.85,bounce:0.7}};
var PITCH_PREP={green:'green',flat:'flat',dry:'dry',cracked:'turner'};
function conditions(s,vid,seed){
var v=venueOf(vid)||{id:vid,pitch:null},p=PITCH_FEEL[s.pitch]?s.pitch:null,ve={};
for(var k in v)if(Object.prototype.hasOwnProperty.call(v,k))ve[k]=v[k];
if(p){ve.pitch=clone(PITCH_FEEL[p]);ve.pitch.kind=p;}
var nat=baseRef(s.team).split(':'),laid= !p&&nat[0]==='nat'&&TC.GroundHomes?TC.GroundHomes.pitch(nat[1],vid,s.format):null;
if(!p&&nat[0]==='dom'&&s.format==='TEST'&&TC.GroundHomes){
var inf=Pro()&&Pro().teamInfo?Pro().teamInfo(baseRef(s.team),null):null,at=TC.GroundHomes.at(inf,'qp',s.format),HD=PD().HOME_GROUNDS||{};
if(at&&at.id===vid)laid=TC.GroundHomes.fourDay(inf,s.format,HD[inf.nation]&&HD[inf.nation].dom);
}
try{
if(TC.Conditions&&typeof TC.Conditions.make==='function'){
return TC.Conditions.make({seed:seed,venue:ve,pitchOf:laid,time:s.time==='night'?'night':'day',format:s.format,prep:p?PITCH_PREP[p]:null,prepBy:p?'home':null});
}
}catch(e){}
return null;
}
var LV={school:0,club:1,domestic:2,franchise:3,international:4};
function levelOf(a,b){var la=a&&a.level||'club',lb=b&&b.level||'club';return(LV[la]|0)>=(LV[lb]|0)?la:lb;}


function create(setup,seed){
var F=FM(),s=norm(setup);
if(!F||typeof F.create!=='function')return null;
seed=(seed>>>0)||1;
var A=team(s.team,s.format),B=team(s.opponent,s.format);
if(!A|| !B)return null;
if(A.id===B.id)B.id=String(B.id)+'2';
var vid=s.venue||homeVenue(s.team,s.format),cond=conditions(s,vid,seed),r=rng((seed^0x51A7)>>>0);
var mine=r()<0.5,wet= !!(cond&&((cond.dew||0)>0.15||cond.sky==='damp'||cond.sky==='overcast'||(cond.pitch&&cond.pitch.kind==='green')));
var theirs=s.format==='TEST'?(wet&&r()<0.5?'bowl':'bat'):wet?'bowl':r()<0.55?'bowl':'bat';
var all=s.who==='both',winner=mine?'A':'B',dec=mine||all?s.toss:theirs,bf=dec==='bat'?winner:other(winner),test=s.format==='TEST';
var fm=F.create({format:s.format,days:test?5:undefined,teamA:A,teamB:B,playerId:null,tossWinner:winner,battingFirst:bf,seed:seed,
venue:vid,venueName:groundName(s,vid),level:levelOf(A,B),competition:'qpmatch',conditions:cond,difficulty:s.difficultyId,
tieSO: !test,soLive:test?null:{bat:true,bowl: !all},cameras:true});
if(!fm)return null;
fm.human=humanOf(all);
fm.exhibition=true;
fm.time=s.time==='night'?'night':'day';
fm.qpm={v:1,setup:s,lives:0,stays:[],toss:{mine:mine,decision:dec}};
return fm;
}
QM.create=create;


function nm(fm,s){var t=fm&&fm.teams&&fm.teams[s];return t?upper(t.short||t.name):'';}
function fullName(fm,s){var t=fm&&fm.teams&&fm.teams[s];return t?String(t.name||t.short||''):'';}
function fmtLine(fm){var f=format(fm.format);return fm.format==='TEST'?'TEST · '+f.line:f.label+' · '+f.line;}

QM.opening=function(fm){
if(!fm|| !fm.teams)return null;
var f=format(fm.format),tw=fm.toss?fm.toss.text:'',all=both(fm);
return{kicker:'PLAY A MATCH',teams:[nm(fm,'A'),nm(fm,'B')],format:f.label,sub:f.line,venue:upper(fm.venueName||''),
stat:all?'YOU BAT FOR BOTH TEAMS':'YOU PLAY EVERY BALL FOR '+nm(fm,'A'),title:'Play a match: '+fullName(fm,'A')+' v '+fullName(fm,'B'),
line:fullName(fm,'A')+' v '+fullName(fm,'B')+', '+f.label+'. '+(tw?tw+'. ':'')+(all?'You bat for both teams.':'You play every ball for '+fullName(fm,'A')+'.')};
};
function innLine(fm,inn,i){
if(!inn)return null;
var test=fm.format==='TEST',dec= !!(inn.declared||inn.decl),allOut=(inn.wickets|0)>=((inn.wicketsLimit|0)||10);
var no=test?(fm.innings.slice(0,i).filter(function(x){return x&&x.battingSide===inn.battingSide;}).length?'2ND INNINGS':'1ST INNINGS'):'';
return{side:inn.battingSide,team:nm(fm,inn.battingSide),mine:inn.battingSide==='A'&& !both(fm),runs:inn.runs|0,wickets:inn.wickets|0,balls:inn.balls|0,
overs:overs(inn.balls),dec:dec,allOut:allOut,live:inn.status==='in_progress'&& !fm.result,no:no,
fo: !!(test&&fm.test&&fm.test.followOn&&i===2),
score:(inn.runs|0)+(allOut?'':'/'+(inn.wickets|0))+(dec?'D':'')};
}
QM.innings=function(fm){return arr(fm&&fm.innings).map(function(inn,i){return innLine(fm,inn,i);}).filter(Boolean);};

QM.state=function(fm){
var F=FM(),inn=F&&fm?F.currentInnings(fm):null,test=fm&&fm.format==='TEST',out={head:'',line:'',bat:inn?inn.battingSide==='A'||both(fm):false,day:''};
if(!fm|| !inn)return out;

if(test){
var sess=fm.test?['','MORNING','AFTERNOON','EVENING'][fm.test.session]||'':'';
out.day=fm.test?'DAY '+fm.test.day+' OF '+fm.test.days+(sess?' · '+sess:''):'DAY 1';
var lead=fm.current>0&&F.leadOf?F.leadOf(fm,inn.battingSide):null;
if(inn.target)out.line=nm(fm,inn.battingSide)+' NEED '+Math.max(0,inn.target-inn.runs)+' TO WIN';
else if(typeof lead==='number')out.line=nm(fm,inn.battingSide)+(lead>=0?' LEAD BY '+lead:' TRAIL BY '+(-lead));
else out.line=nm(fm,inn.battingSide)+' BATTING FIRST';
}else if(inn.target){
var left=(fm.overs|0)*6-(inn.balls|0);
out.line=nm(fm,inn.battingSide)+' NEED '+Math.max(0,inn.target-inn.runs)+' OFF '+plural(Math.max(0,left),'BALL');
}else out.line=nm(fm,inn.battingSide)+' BATTING FIRST · '+overs(inn.balls)+' OF '+(fm.overs|0)+' OVERS';
out.head=both(fm)?nm(fm,inn.battingSide)+' TO BAT':out.bat?'YOU ARE BATTING':'YOU ARE BOWLING';
return out;
};


QM.resultView=function(fm){
var R=fm&&fm.result;
if(!R)return null;
var all=both(fm),won=R.winner==='A'||(all&& !!R.winner),lost=R.winner==='B'&& !all,drawn= !!R.drawn,tied= !R.winner&& !drawn;
var m=R.margin||{},head;
if(drawn)head='DRAWN';
else if(tied)head='TIED';
else if(m.innings)head=(won?'WON BY AN INNINGS AND ':'LOST BY AN INNINGS AND ')+plural(m.runs|0,'RUN');
else if(m.wickets!==undefined)head=(won?'WON BY ':'LOST BY ')+plural(m.wickets|0,'WICKET');
else if(m.runs!==undefined)head=(won?'WON BY ':'LOST BY ')+plural(m.runs|0,'RUN');
else head=won?'WON':'LOST';
if(R.superOver&&R.winner)head=won?'WON THE SUPER OVER':'LOST THE SUPER OVER';
var p=fm.potm;
var out={won:won&& !all,lost:lost,drawn:drawn,tied:tied,head:head,text:String(R.text||''),format:fm.format,fmt:fmtLine(fm),
team:nm(fm,'A'),opp:nm(fm,'B'),innings:QM.innings(fm),potm:p?{name:upper(p.short||p.name||''),line:String(p.line||'')}:null,
lives:fm.qpm?fm.qpm.lives|0:0,so: !!(R.superOver),soText:R.superOver?String(R.superOver.text||''):''};
if(all&&R.winner)out.winner=nm(fm,R.winner);
return out;
};



function simPred(fm,kind){
var F=FM(),idx=fm.current,inn=F.currentInnings(fm),b0=inn?inn.balls|0:0;
if((kind==='session'||kind==='stumps')&&F.skipPredicate){var p=F.skipPredicate(fm,kind);if(p)return p;}
if(kind==='five')return function(f){var i=F.currentInnings(f);return!!f.result||f.current!==idx|| !i||(i.balls|0)-b0>=30;};
if(kind==='innings')return function(f){return!!f.result||f.current!==idx;};
return function(f){return!!f.result;};
}
QM.simPred=simPred;

QM.sims=function(fm){
var F=FM(),inn=fm&&F?F.currentInnings(fm):null,out=[];
if(!fm||fm.result|| !inn)return out;
var test=fm.format==='TEST',last=test?fm.current>=3:fm.current>=1;
if(test){
out.push({id:'session',label:'SIM TO THE NEXT SESSION'});
if(fm.test&&fm.test.session<3)out.push({id:'stumps',label:'SIM TO STUMPS'});
}else if((fm.overs|0)*6-(inn.balls|0)>30)out.push({id:'five',label:'SIM 5 OVERS'});
if(!last)out.push({id:'innings',label:'SIM TO THE END OF THE INNINGS'});
out.push({id:'end',label:'SIM TO THE RESULT'});
return out;
};


QM.simTo=function(fm,kind){
var S=TC.Sim,ev=[];
if(!fm||fm.result|| !S||typeof S.simUntil!=='function')return ev;
var h=fm.human;
try{delete fm.human;ev=S.simUntil(fm,simPred(fm,kind),null,{commentary:false})||[];}catch(e){ev=[];}
fm.human=h;
if(fm.result&&fm.result.soDue)settleTie(fm);
return ev;
};

function settleTie(fm){
var F=FM();
if(fm&&fm.result&&fm.result.soDue&&F&&typeof F.soSettle==='function'){try{F.soSettle(fm);}catch(e){}}
return fm;
}
QM.settleTie=settleTie;

QM.canDeclare=function(fm){
var F=FM(),inn=fm&&F?F.currentInnings(fm):null;
return!!(fm&& !fm.result&&fm.format==='TEST'&&inn&&inn.status==='in_progress'&&(inn.battingSide==='A'||both(fm))&&fm.current<3&&(inn.balls|0)>0&&typeof F.declare==='function');
};
QM.declare=function(fm){var F=FM();if(!QM.canDeclare(fm))return false;try{F.declare(fm);return true;}catch(e){return false;}};


QM.livesLeft=function(fm){return fm&&fm.qpm&& !fm.so?Math.max(0,LIVES-(fm.qpm.lives|0)):0;};


QM.snapshot=function(fm,pend){
var F=FM(),br=pend&&pend.br;
if(!fm|| !br|| !br.dismissal|| !fm.qpm||fm.so||QM.livesLeft(fm)<1|| !F||F.humanBall(fm)!=='bat')return null;
var inn=F.currentInnings(fm),d=br.dismissal,ns=d.how==='run_out'&&d.nonStriker,b=inn?inn.batters[ns?inn.nonStrikerIdx:inn.strikerIdx]:null;
var pl=b&&b.player?b.player:b;
return{json:JSON.stringify(fm),br:clone(br),inn:fm.current,balls:inn?inn.balls|0:0,log:arr(fm.log).length,
name:pl?upper(pl.short||pl.name||''):'',how:HOW[d.how]||upper(String(d.how||'OUT').replace(/_/g,' ')),
runs:b?(b.runs|0)+(ns?0:br.runs|0):0,faced:b?(b.balls|0)+(ns||br.extrasType==='wide'?0:1):0};
};
var HOW={caught:'CAUGHT',bowled:'BOWLED',lbw:'LBW',run_out:'RUN OUT',stumped:'STUMPED',hit_wicket:'HIT WICKET',played_on:'PLAYED ON',
obstructing:'OBSTRUCTING THE FIELD',handled:'HANDLED THE BALL',timed_out:'TIMED OUT'};


QM.revive=function(fm,snap){
var F=FM();
if(!fm|| !snap|| !snap.json|| !F||QM.livesLeft(fm)<1)return null;
var f2=null;
try{f2=F.restore(snap.json);}catch(e){f2=null;}
if(!f2)return null;
var br=clone(snap.br),d=br.dismissal||{},inn=F.currentInnings(f2);
if(!inn)return null;
var idx=d.how==='run_out'&&d.nonStriker?inn.nonStrikerIdx:inn.strikerIdx,b=inn.batters[idx];
delete br.dismissal;
br.wicket=false;
if(b)b.stayed=(b.stayed|0)+1;
f2.rngState=fm.rngState;
try{F.applyBall(f2,br);}catch(e2){return null;}
f2.human=clone(fm.human);
f2.exhibition=true;
f2.time=fm.time;
f2.qpm=clone(fm.qpm);
f2.qpm.lives=(f2.qpm.lives|0)+1;
f2.qpm.stays.push({inn:snap.inn,ball:snap.balls,name:b&&b.player?upper(b.player.short||b.player.name):''});
return f2;
};




QM.save=function(fm,stay){
if(!fm|| !fm.qpm)return false;
var st=stay&&stay.json&&stay.br?stay:null;
var rec=function(){var o={v:1,at:Date.now(),fm:fm};if(st)o.stay=st;return JSON.stringify(o);},s=io();
try{
if(s&&typeof s.setLazy==='function'){s.setLazy(KEY,rec);return true;}
if(s){s.setItem(KEY,rec());return true;}
}catch(e){}
return false;
};
QM.flush=function(){try{if(TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}};
QM.load=function(){
var o=readJ(KEY),F=FM(),fm=null;
if(!o||o.v!==1|| !o.fm|| !F)return null;
try{fm=F.restore(o.fm);}catch(e){fm=null;}
if(!fm|| !fm.qpm|| !fm.teams|| !fm.teams.A)return null;
fm.human=fm.human||humanOf(both(fm));
fm.exhibition=true;
var st=o.stay&&typeof o.stay.json==='string'&&o.stay.br&&typeof o.stay.br==='object'&& !fm.result&&QM.livesLeft(fm)>0?o.stay:null;
return{fm:fm,at:num(o.at,0),stay:st};
};
QM.clear=function(){var s=io();try{if(s)s.removeItem(KEY);}catch(e){}};

QM.saved=function(){
var r=readJ(KEY),fm=r&&r.fm;

if(!fm|| !fm.qpm|| !fm.teams||(fm.result&& !fm.result.soDue))return null;
var inn=arr(fm.innings).filter(Boolean),cur=inn[inn.length-1],f=format(fm.format);
var day=fm.format==='TEST'&&fm.test?' · DAY '+fm.test.day:fm.result?' · SUPER OVER':'';
return{line:f.label+day+' · '+nm(fm,'A')+' V '+nm(fm,'B')+(cur?' · '+upper(cur.battingTeam&&(cur.battingTeam.short||cur.battingTeam.name)||nm(fm,cur.battingSide))+' '+(cur.runs|0)+'/'+(cur.wickets|0)+' ('+overs(cur.balls|0)+')':''),
at:num(r&&r.at,0),setup:clone(fm.qpm.setup)};
};








var PLACE='qpmatch';
QM.PLACE=PLACE;
QM.held=function(){var o=readJ(HELD_KEY);return{life:o?Math.max(0,Math.min(LIVES,Math.floor(num(o.life,0)))):0};};
function setHeld(h){writeJ(HELD_KEY,{v:1,life:Math.max(0,Math.min(LIVES,h.life|0))});}
function ownsFull(S){try{return!!(S&&typeof S.has==='function'&&S.has('full'));}catch(e){return false;}}
QM.ownsFull=ownsFull;
var REG=null;
QM.register=function(S){
if(!S||REG===S||typeof S.placement!=='function')return!!S&&REG===S;
var ok=false;
try{
ok=S.placement(PLACE,{
ready:function(){return QM.held().life>=1?'held':null;},
grant:function(){var h=QM.held();h.life=Math.min(LIVES,h.life+1);setHeld(h);},
linked:function(){return true;}
});
}catch(e){ok=false;}
if(ok)REG=S;
return ok;
};
QM._unregister=function(){REG=null;};

QM.lifeOffer=function(S){
if(ownsFull(S))return{how:'free',owned:true};
if(QM.held().life>0)return{how:'free',held:true};
if(!S||typeof S.adReady!=='function')return{how:'advert',ok:false,why:'none'};
QM.register(S);
var r=null;
try{r=S.adReady(PLACE+':life');}catch(e){r=null;}
if(!r)return{how:'advert',ok:false,why:'none'};
return r.ok?{how:'advert',ok:true}:{how:'advert',ok:false,why:r.why||'none',ms:r.ms};
};

QM.lifeTake=function(S){
var Pr=root.Promise;
if(ownsFull(S))return Pr.resolve({go:true,how:'owned'});
var h=QM.held();
if(h.life>0){h.life--;setHeld(h);return Pr.resolve({go:true,how:'held'});}
if(!S||typeof S.watchAd!=='function')return Pr.resolve({go:false,why:'none',how:'advert'});
QM.register(S);
var p;
try{p=S.watchAd(PLACE+':life');}catch(e){p=null;}
if(!p||typeof p.then!=='function')return Pr.resolve({go:false,why:'failed',how:'advert'});
return p.then(function(x){
x=x||{};
var h2=QM.held();
if((x.granted||x.rewarded)&&h2.life>0){h2.life--;setHeld(h2);return{go:true,how:'advert'};}
return{go:false,why:x.why||'skipped',how:'advert'};
},function(){return{go:false,why:'failed',how:'advert'};});
};

QM.adWords=function(why){
if(why==='offline')return'Adverts need the internet. The wicket stands.';

if(why==='neterror')return'No advert could load on this connection. The wicket stands.';
if(why==='skipped'||why==='cancelled')return'The advert has to finish to stay in. The wicket stands.';
if(why==='busy')return'';
return'No advert ready yet. Try again in a moment, or walk off.';
};


var INFO={id:'qmatch',group:'match',name:'QUICK MATCH',short:'QUICK MATCH',tag:'T10, The Hundred, T20, ODI or Test. Any two sides.',icon:'batball',
line:function(s){s=norm(s);var a=side(s.team),b=side(s.opponent);return format(s.format).label+' · '+upper(a?a.short:'')+' V '+upper(b?b.short:'');}};
QM.INFO=INFO;
function addMode(flow){var M=TC.Modes;if(M&&typeof M.addMode==='function')M.addMode(INFO,defaults,flow||null);}
QM._addMode=addMode;
if(typeof root.document==='undefined'|| !root.document){addMode(null);return;}


QM.register(TC.Store);
function K(){return TC.Modes&&TC.Modes._kit?TC.Modes._kit:null;}
function RUNNOW(){var k=K();return k?k.run():null;}
function ui(){var k=K();return k?k.ui.apply(null,arguments):undefined;}
function G(){return TC.Game||null;}
function report(e,w){var k=K();try{if(k)k.report(e,'qmatch.'+w);}catch(x){}}
function menu(){try{TC.Modes.menu();}catch(e){report(e,'menu');}}
function live(run){return!!run&&RUNNOW()===run&& !!run.data&& !run.data.done;}
function merge(a,b){var o={},k;for(k in a)if(Object.prototype.hasOwnProperty.call(a,k))o[k]=a[k];for(k in b)if(Object.prototype.hasOwnProperty.call(b,k))o[k]=b[k];return o;}
function later(ms,fn){var k=K();if(k)k.later(ms,fn);else root.setTimeout(fn,ms);}

function soWords(fm,so,n){
var bar=FM().soCard(fm,so).bar,bf=so.battingFirst==='B'?'B':'A';
return{kicker:(n>1?'TIED AGAIN · ':'MATCH TIED · ')+'SUPER OVER',teams:[nm(so,bf),nm(so,other(bf))],sub:'ONE OVER A SIDE · TWO WICKETS',
stat:nm(so,bf)+' BAT FIRST',format:'SUPER OVER',venue:'',title:'Super Over',note:bar||'A tie means another.',
line:'The match is tied. A Super Over decides it: '+fullName(so,bf)+' bat first. One over each, two wickets. A tie means another. No lives in a Super Over.'+(bar?' '+bar:'')};
}
var FLOW={

start:function(run,opts){
opts=opts||{};
var rec=opts.resume?QM.load():null,fm=rec?rec.fm:null,k=K();
if(!fm){
fm=QM.create(run.setup,k?k.newSeed():(Date.now()>>>0)||1);
if(!fm){ui('toast','That match did not start. Try again.');menu();return;}
QM.save(fm);
QM.flush();
}
run.setup=clone(fm.qpm.setup);
run.data={fm:fm,played:0,done:false,snap:null,stay:null,revive:null,so:null,simming:false,stats:{sixes:0,fours:0,runs:0}};
QM.addRecent(run.setup.team);
QM.addRecent(run.setup.opponent);
if(fm.result){run.data.soBack= !!rec;FLOW.finish(run);return;}
if(rec){
FLOW.centre(run);

if(rec.stay){
var dd=run.data;
FLOW.stayCard(run,rec.stay,function(){FLOW.centre(run);},function(){var s2=dd.revive;dd.revive=null;FLOW.revive(run,s2);});
}
return;
}
FLOW.play(run,true);
},

play:function(run,first){
var d=run.data,fm=d.fm,Gm=G();
if(!live(run))return;
if(fm.result){FLOW.finish(run);return;}
if(!Gm||typeof Gm.playManagerMatch!=='function'){ui('toast','That did not start. Try again.');FLOW.centre(run);return;}
d.snap=null;d.stay=null;
ui('hideAll');
var ok=Gm.playManagerMatch({fm:fm,side:sideNow(fm,both(fm)),venue:fm.venue,ads:true,bowlers:true,
labels:{quit:'MATCH CENTRE',restart:'SIM TO END',quitAgain:'TAP AGAIN FOR THE MATCH CENTRE'},
opening:first&& !(fm.balls|0)?function(){return QM.opening(fm);}:null,
writeAhead:function(f,pend){if(run.data.fm===f)run.data.snap=QM.snapshot(f,pend);},
onFlush:function(f){if(f&& !f.result){QM.save(f,d.stay);QM.flush();}},
onBall:function(ev){FLOW.ball(run,ev);},
hold:function(f,go,back){return FLOW.hold(run,go,back);},
onBreak:function(f,go,back){FLOW.brk(run,go,back);},
onEnd:function(){FLOW.ended(run);},
onHandBack:function(f,o){FLOW.back(run,o);}});
if(!ok){ui('toast','That did not start. Try again.');FLOW.centre(run);}
},

ball:function(run,ev){
var d=run.data;
if(d&&ev&&ev.kind==='bowler'&& !d.done){QM.save(d.fm,d.stay);return;}
if(!d|| !ev||ev.kind!=='ball')return;
if(!ev.human){if(!d.done)QM.save(d.fm,d.stay);return;}
d.played++;
var t=ev.ev||{};
if(t.ours==='bat'){d.stats.runs+=t.runs|0;if(t.boundary===6)d.stats.sixes++;else if(t.boundary===4)d.stats.fours++;}
if(t.wicket&&t.ours==='bat'&&d.snap)d.stay=d.snap;
d.snap=null;
QM.save(d.fm,d.stay);
if(d.stay)QM.flush();
},

hold:function(run,go,back){
var d=run.data;
if(!live(run)|| !d.stay)return false;
var st=d.stay;
d.stay=null;
if(QM.livesLeft(d.fm)<1)return false;
FLOW.stayCard(run,st,go,back);
return true;
},

stayCard:function(run,snap,no,yes){
var d=run.data,S=TC.Store,done=false,busy=false;
var walk=function(){if(done)return;done=true;ui('qmStayClose');QM.save(d.fm);QM.flush();no();};
ui('qmStay',{name:snap.name||'',how:(snap.how||'OUT')+' · '+(snap.runs|0)+' ('+(snap.faced|0)+')',left:QM.livesLeft(d.fm),owned:QM.ownsFull(S),
offer:function(){return QM.lifeOffer(S);},
stay:function(said){
busy=true;
return QM.lifeTake(S).then(function(x){
busy=false;
if(done)return x;
if(x&&x.go){done=true;d.revive=snap;ui('qmStayClose');yes();return x;}
if(x&&(x.why==='skipped'||x.why==='cancelled')){if(typeof said==='function')said(QM.adWords(x.why));later(1600,walk);return x;}
if(typeof said==='function')said(QM.adWords(x&&x.why));
return x;
});
},
walk:walk});
var k=K();
if(k&&k.autoplay())later(1500,function(){if(!busy)walk();});
},

brk:function(run,go,back){
var d=run.data;
if(!live(run)){go();return;}
QM.save(d.fm,d.stay&&QM.livesLeft(d.fm)>0?d.stay:null);
QM.flush();
var card=function(){
var k=K();
ui('show','qm_break',{fm:d.fm,innings:QM.innings(d.fm),state:QM.state(d.fm),fmt:format(d.fm.format).label,lives:QM.livesLeft(d.fm),
go:function(){ui('hideAll');go();},centre:back});
if(k&&k.autoplay())later(1600,function(){if(live(run)){ui('hideAll');go();}});
};
if(d.stay&&QM.livesLeft(d.fm)>0){var st=d.stay;d.stay=null;FLOW.stayCard(run,st,card,back);return;}
d.stay=null;
card();
},

ended:function(run){
var d=run.data;
if(!live(run))return;
QM.save(d.fm);
QM.flush();
if(d.stay&&QM.livesLeft(d.fm)>0){
var st=d.stay;
d.stay=null;
FLOW.stayCard(run,st,function(){FLOW.finish(run);},function(){var s2=d.revive;d.revive=null;FLOW.revive(run,s2);});
return;
}
FLOW.finish(run);
},

back:function(run,o){
var d=run.data;
if(!live(run))return;
if(d.revive){var snap=d.revive;d.revive=null;FLOW.revive(run,snap);return;}
ui('qmStayClose');
d.stay=null;
QM.save(d.fm);
QM.flush();
if(o&&o.simToEnd){FLOW.sim(run,'end');return;}
FLOW.centre(run);
},

revive:function(run,snap){
var d=run.data,f2=null;
try{f2=QM.revive(d.fm,snap);}catch(e){report(e,'revive');f2=null;}
if(!f2){report(new Error('STAY IN did not take the wicket back (lives '+QM.livesLeft(d.fm)+', snap '+ !!(snap&&snap.json)+')'),'revive.null');ui('toast','That did not work. The wicket stands.');if(d.fm.result)FLOW.finish(run);else FLOW.play(run,false);return;}
d.fm=f2;
QM.save(f2);
QM.flush();
var n=QM.livesLeft(f2);
ui('toast','STAYED IN. '+(n?n+(n===1?' LIFE':' LIVES')+' LEFT THIS MATCH.':'NO LIVES LEFT THIS MATCH.'));
FLOW.play(run,false);
},

centre:function(run){
var d=run.data;
if(!live(run))return;
if(d.fm.result){FLOW.finish(run);return;}
ui('show','qm_centre',FLOW.view(run,null));
},
view:function(run,busy){
var d=run.data,fm=d.fm;
var now=sideNow(fm,true);
return{fm:fm,fmt:format(fm.format).label,line:format(fm.format).line,both:both(fm),batting:nm(fm,now),next:nm(fm,other(now)),team:nm(fm,'A'),opp:nm(fm,'B'),innings:QM.innings(fm),state:QM.state(fm),
sims:QM.sims(fm),lives:QM.livesLeft(fm),declare:QM.canDeclare(fm),busy:busy||null,venue:upper(fm.venueName||''),
play:function(){FLOW.play(run,false);},sim:function(kind){FLOW.sim(run,kind);},
doDeclare:function(){var who=nm(d.fm,sideNow(d.fm,true));if(QM.declare(d.fm)){QM.save(d.fm);QM.flush();ui('toast',who+' DECLARED.');}FLOW.centre(run);},
card:function(){FLOW.card(d.fm);},leave:function(){QM.save(d.fm);QM.flush();menu();}};
},


sim:function(run,kind){
var d=run.data,fm=d.fm,S=TC.Sim;
if(!live(run)||d.simming||fm.result|| !S)return;
d.simming=true;
ui('show','qm_centre',FLOW.view(run,kind));
var h=fm.human;
delete fm.human;
var fin=function(){
fm.human=h;
d.simming=false;
if(fm.result&&fm.result.soDue)QM.settleTie(fm);
QM.save(fm);
QM.flush();
if(!live(run))return;
if(fm.result)FLOW.finish(run);else FLOW.centre(run);
};
var p=null;
try{
p=typeof S.simUntilAsync==='function'?S.simUntilAsync(fm,QM.simPred(fm,kind),{commentary:false,catches:false,
onProgress:function(){ui('qmProgress',QM.innings(fm),QM.state(fm));}}):null;
}catch(e){report(e,'sim');p=null;}
if(p&&typeof p.then==='function'){p.then(fin,function(e){report(e,'sim.async');fin();});return;}
try{S.simUntil(fm,QM.simPred(fm,kind),null,{commentary:false});}catch(e2){report(e2,'sim.sync');}
fin();
},

card:function(fm){
var BU=TC.BoardUI,B=TC.Board;
if(!fm|| !BU|| !B||typeof BU.open!=='function'||BU.isOpen())return false;
try{return!!BU.open({build:function(){return B.build({fm:fm});},tab:'card',done:true});}catch(e){report(e,'card');return false;}
},

so:function(run){
var d=run.data,fm=d.fm,F=FM(),Gm=G(),S=d.so||(d.so={list:[]}),so=null;
try{so=F.soMatch(fm,0);}catch(e){report(e,'so.make');so=null;}
if(!so|| !Gm||typeof Gm.playManagerMatch!=='function'){QM.settleTie(fm);d.so=null;FLOW.finish(run);return;}
so.human=humanOf(both(fm));
so.exhibition=true;
var n=so.so;
ui('hideAll');
var ok=Gm.playManagerMatch({fm:so,side:sideNow(so,both(fm)),venue:fm.venue,ads:false,
labels:{quit:'LEAVE IT',restart:'SIM TO END',quitAgain:'TAP AGAIN TO SIMULATE IT'},
opening:function(){return soWords(fm,so,n);},
onBreak:function(f,go){go();},
onEnd:function(f){
if(!live(run))return;
S.list.push(f);
if(F.soNote(fm,f)){QM.save(fm);QM.flush();FLOW.so(run);return;}
try{F.soApply(fm,S.list);}catch(e){report(e,'so.apply');QM.settleTie(fm);}
d.so=null;
FLOW.finish(run);
},
onHandBack:function(){if(!live(run))return;QM.settleTie(fm);d.so=null;FLOW.finish(run);}});
if(!ok){QM.settleTie(fm);d.so=null;FLOW.finish(run);}
},

finish:function(run){
var d=run.data,fm=d.fm,k=K();
if(!live(run))return;
if(fm.result&&fm.result.soDue){
if(d.played>0||d.soBack){FLOW.so(run);return;}
QM.settleTie(fm);
}
d.done=true;
QM.clear();
QM.flush();
var R=fm.result||{},won=R.winner==='A'&& !both(fm),qc=null,ms='';
try{var A=TC.PostAd;if(A&&typeof A.matchEnd==='function')A.matchEnd(fm,{won:won,mode:'qmatch'});}catch(eA){report(eA,'postad');}
if(d.played>0){
try{qc=TC.Modes._quickCoins?TC.Modes._quickCoins({kind:'batbowl',balls:d.played,overs:3,won:won}):null;}catch(eC){qc=null;}
try{ms=k?k.dailyMode({kind:'quick',won:won,sixes:d.stats.sixes,fours:d.stats.fours,runs:d.stats.runs},true):'';}catch(eM){ms='';}
}
if(k)k.sfx(won||(both(fm)&&R.winner)?'win':R.winner?'lose':'crowd_ooh');
var setup=clone(run.setup),gate=function(go){
var P0=TC.PostAd,up=false;
try{up= !!(P0&&typeof P0.gate==='function'&&P0.gate(function(){try{go();}catch(e){report(e,'go');}},{mode:'qmatch'}));}catch(e2){up=false;}
if(!up)go();
};
ui('show','qm_result',merge(QM.resultView(fm),{coins:qc,mission:ms,card:function(){FLOW.card(fm);},
again:function(){gate(function(){TC.Modes.start('qmatch',setup,{});});},
setup:function(){gate(function(){ui('show','setup',{id:'qmatch',st:setup});});},
menu:function(){gate(function(){menu();});}}));
},
leave:function(run){if(run&&run.data&&run.data.fm&& !run.data.done){QM.save(run.data.fm);QM.flush();}},
restart:function(){var run=RUNNOW();if(run)FLOW.centre(run);},
quit:function(){var run=RUNNOW();if(run&&run.data&& !run.data.done){FLOW.centre(run);return true;}return false;}
};
QM._flow=FLOW;

QM.resume=function(){var s=QM.saved();if(!s|| !TC.Modes)return false;return TC.Modes.start('qmatch',s.setup,{resume:true,paid:true});};
addMode(FLOW);
})(typeof window!=='undefined'?window:globalThis);
