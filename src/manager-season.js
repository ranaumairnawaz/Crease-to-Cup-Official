




























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
function M(){return TC.Manager||null;}
function X(){var m=M();return m&&m._x?m._x:null;}
function Wd(){var W=TC.World;return W&&typeof W.stats==='function'?W:null;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function arr(v){return Array.isArray(v)?v:[];}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function fill(t,v){return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined&&v[k]!==null?String(v[k]):m;});}
function fmtInt(n){var s=String(Math.round(num(n,0)));return s.replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
var ASSIST='Pat Clipboard';


var WORDS={
pundits:'The pundits have {team} {pos} of {of} in the {comp}.',
note:'Pat Clipboard keeps this list. A target met goes in the inbox.',
target:{
winsBest:'One more than the club\'s best season under you ({best}).',
winsHalf:'More than half of your {m} matches.',
runs:'{player} needs {need} for {ms} {fmt} runs.',
wkts:'{player} needs {need} for {ms} {fmt} wickets.',
runs1:'One batter to {n} runs this season.',
wkts1:'One bowler to {n} wickets this season.'
},
met:{
winsBest:'A season target met: {n} wins, the best season {team} have had under you.',
winsHalf:'A season target met: {n} wins, more than half of the matches.',
runs:'{player} reaches {ms} {fmt} runs. A season target met.',
wkts:'{player} reaches {ms} {fmt} wickets. A season target met.',
runs1:'{player} reaches {n} runs this season. A season target met.',
wkts1:'{player} reaches {n} wickets this season. A season target met.'
},
rec:{
stamp:{c:'CLUB RECORD',n:'TEAM RECORD',p:'COMPETITION RECORD'},
scope:{c:'a club record',n:'a team record',p:'a competition record'},
club:{hs:'The highest {fmt} score for {team} in your time.',bb:'The best {fmt} bowling for {team} in your time.',tt:'The highest {fmt} total by {team} in your time.'},
comp:{hs:'The highest score in the {comp} since season {s0}.',bb:'The best bowling in the {comp} since season {s0}.',tt:'The highest total in the {comp} since season {s0}.'},
was:'THE OLD ONE: {fig} · {name} · SEASON {s}',
news:'{who} {fig} is {scope}: {what} It goes on the honours board.',
and:'{a} and {b}'
},
summer:{
leave:{n:'WHO LEAVES: Pat Clipboard read the list. {n} {contracts} run out this season; left alone, they renew at what the players ask.',
none:'WHO LEAVES: Pat Clipboard read the list. No contract runs out this season.'},
intake:{n:'INTAKE DAY: {n} {prospects} signed. Pat Clipboard kept the scouts\' notes on the rest.',
none:'INTAKE DAY: Pat Clipboard watched the trial and signed no one. The prospects wait in THE ACADEMY all season.'},
sign:{n:'SIGNINGS: {n} signed this summer. Pat Clipboard left the window there.',
none:'SIGNINGS: Pat Clipboard kept the squad as it was. The bank stays at {bank}.'},
xi:'THE XI: Pat Clipboard picked it: the best eleven fit to play, in every format.',
ahead:{pun:'NEXT SEASON: Pat Clipboard pinned THE SEASON AHEAD to the board. The pundits have {team} {pos}.',
none:'NEXT SEASON: Pat Clipboard pinned THE SEASON AHEAD to the board: three targets for the season.'}
}
};
var STEP_LABEL={leave:'WHO LEAVES',intake:'INTAKE DAY',sign:'SIGNINGS',xi:'THE XI',ahead:'NEXT SEASON'};
var STEP_OF={club_plan:'leave',academy:'intake',signings:'sign',selection:'xi',ahead:'ahead'};
var RUNS=[500,1000,1500,2000,2500,3000,4000,5000,6000,7000,8000,9000,10000,12000,15000];
var WKTS=[25,50,75,100,150,200,250,300,400,500,600];
var PAR={T10:[200,10],T20:[400,18],T20I:[300,12],FC:[600,30]};
var FMTW={T10:'T10',T20:'T20',T20I:'T20I',FC:'four-day',ODI:'one-day',TEST:'Test'};
var KIND_RANK={domestic:0,club:1,franchise:2,national:3};


function postsOf(mgr){return arr(mgr&&mgr.posts);}

function homePost(mgr){
var p=null;
postsOf(mgr).forEach(function(x){if(x&&(!p||num(KIND_RANK[x.kind],9)<num(KIND_RANK[p.kind],9)))p=x;});
return p;
}
function dynPost(mgr){var p=null;postsOf(mgr).forEach(function(x){if(!p&&x&&(x.kind==='domestic'||x.kind==='club'))p=x;});return p;}
function teamName(ref){var x=X();var t=x?x.teamInfo(ref):null;return t?t.name:String(ref||'');}

function mainComp(mgr,p){
var x=X(),cur=mgr.cur;
if(!x|| !cur|| !isObj(cur.comps)|| !p)return null;
var key=p.kind==='club'?'spl':p.kind==='franchise'?'tpl':null;
if(p.kind==='domestic'){try{key=x.domComps(mgr,p.ref).t20;}catch(e){key=null;}}
var c=key?cur.comps[key]:null;
return c&&arr(c.teams).indexOf(p.ref)>=0?{key:key,c:c}:null;
}
function statFk(p){return p.kind==='club'?'T10':p.kind==='national'?'T20I':'T20';}
function fxFormat(fk){return fk==='T10'?'T10':'T20';}

function seasonFx(mgr,p,fmt){
var Mo=M(),n=0;
if(!Mo)return 0;
arr(Mo.fixtures(mgr,{mine:true})).forEach(function(f){if((f.a===p.ref||f.b===p.ref)&&(!fmt||f.format===fmt))n++;});
return n;
}
function statsOf(id,fk){var W=Wd();try{return W?W.stats(id,fk):null;}catch(e){return null;}}
function nameOf(id){var x=X(),v=x?x.pview(id):null;return v?v.name:String(id);}



function nextOn(L,have){for(var i=0;i<L.length;i++)if(L[i]>have)return[L[i],L[i]-have];return null;}

function milestone(mgr,p,fk,kind,nFx,skip){
var x=X(),best=null;
if(!x||nFx<1)return null;
arr(x.rosterOf(p.ref)).forEach(function(id){
if(skip&&skip[id])return;
var s=statsOf(id,fk);
if(!s||num(s.m,0)<3)return;
var have=kind==='runs'?num(s.runs,0):num(s.wkts,0),per=have/s.m,reach=per*nFx;
if(have<=0||reach<1)return;
var nx=nextOn(kind==='runs'?RUNS:WKTS,have);
if(!nx||nx[1]>reach*1.1)return;
var c={id:id,ms:nx[0],need:nx[1],have:have,r:nx[1]/reach};
if(!best||c.ms>best.ms||(c.ms===best.ms&&(c.r<best.r||(c.r===best.r&&id<best.id))))best=c;
});
return best;
}
function build(mgr){
var x=X(),p=homePost(mgr);
if(!x|| !p|| !mgr.cur)return null;
var sa={v:1,s:mgr.season,ref:p.ref,kind:p.kind,w0:num(p.record&&p.record.w,0),pun:null,t:[]};

var mc=mainComp(mgr,p);
if(mc){
var pos=0;
try{pos=x.rankIn(mc.c.teams,p.ref);}catch(e){pos=0;}
var cn='';
try{cn=x.compName(mgr,mc.c);}catch(e2){cn='';}
if(pos>0)sa.pun={pos:pos,of:mc.c.teams.length,comp:compBare(mgr,cn)};
}

var best=0,seen=0,L=mgr.legacy&&arr(mgr.legacy.seasons);

arr(L).forEach(function(row){var q=row&&isObj(row.sides)?row.sides[p.ref]:null;if(Array.isArray(q)&&num(q[0],0)>0){seen++;best=Math.max(best,num(q[1],0));}});
var mAll=seasonFx(mgr,p,null);
if(seen&&best>0)sa.t.push({k:'winsBest',n:best+1,best:best});
else if(mAll>=2)sa.t.push({k:'winsHalf',n:Math.floor(mAll/2)+1,m:mAll});

var fk=statFk(p),nF=p.kind==='national'?mAll:seasonFx(mgr,p,fxFormat(fk)),par=PAR[fk]||PAR.T20,used={};
var bat=milestone(mgr,p,fk,'runs',nF,used);
if(bat){used[bat.id]=1;sa.t.push({k:'runs',id:bat.id,fk:fk,ms:bat.ms,need:bat.need});}
else sa.t.push({k:'runs1',n:par[0]});
var bowl=milestone(mgr,p,fk,'wkts',nF,used);
if(bowl)sa.t.push({k:'wkts',id:bowl.id,fk:fk,ms:bowl.ms,need:bowl.need});
else sa.t.push({k:'wkts1',n:par[1]});
while(sa.t.length<3)sa.t.push({k:'runs1',n:par[0]});
sa.t=sa.t.slice(0,3);
return sa;
}

function ensure(mgr){
if(!mgr|| !mgr.cur)return null;
if(isObj(mgr.sa)&&mgr.sa.s===mgr.season&&mgr.sa.v===1)return mgr.sa;
var sa=null;
try{sa=build(mgr);}catch(e){sa=null;}
if(sa)mgr.sa=sa;
return sa;
}

function tView(mgr,sa,t){
var T=WORDS.target,out={k:t.k,met: !!t.met,fig:'',text:'',now:null,left:null};
if(t.k==='winsBest'||t.k==='winsHalf'){
var p=null;
postsOf(mgr).forEach(function(q){if(q.ref===sa.ref)p=q;});
var w=p?Math.max(0,num(p.record&&p.record.w,0)-num(sa.w0,0)):0;
out.fig=t.n+' WINS';out.text=fill(T[t.k],{n:t.n,m:t.m,best:t.best});out.now=w;out.left=Math.max(0,t.n-w);
}else if(t.k==='runs'||t.k==='wkts'){
var s=statsOf(t.id,t.fk),have=s?num(t.k==='runs'?s.runs:s.wkts,0):0;
out.id=t.id;out.fig=fmtInt(t.need)+(t.k==='runs'?' RUNS':' WICKETS');
out.text=fill(T[t.k],{player:nameOf(t.id),need:fmtInt(t.need),ms:fmtInt(t.ms),fmt:FMTW[t.fk]||t.fk});
out.now=have;out.left=Math.max(0,t.ms-have);
}else{
out.fig=t.n+(t.k==='runs1'?' RUNS':' WICKETS');out.text=fill(T[t.k],{n:t.n});
var b=seasonBest(mgr,sa.ref,t.k==='runs1'?'bat':'bowl');
out.now=b?b[1]:0;out.left=Math.max(0,t.n-out.now);
if(b)out.id=b[0];
}
return out;
}

function seasonBest(mgr,ref,k){
var Q=mgr.cur&&mgr.cur.stats?mgr.cur.stats[ref]:null,best=null;
if(!Q|| !isObj(Q[k]))return null;
Object.keys(Q[k]).forEach(function(id){var v=num(Q[k][id]&&Q[k][id][0],0);if(v>0&&(!best||v>best[1]))best=[id,v];});
return best;
}
function ahead(mgr){
var sa=ensure(mgr);
if(!sa)return null;
var p=null;
postsOf(mgr).forEach(function(q){if(q.ref===sa.ref)p=q;});
var obj=p?arr(p.board&&p.board.objectives).filter(function(o){return o&&o.status!=='met'&&o.status!=='failed'&&o.text;})
.sort(function(a,b){return num(b.weight,1)-num(a.weight,1);})[0]:null;
var team=teamName(sa.ref);
return{season:sa.s,ref:sa.ref,kind:sa.kind,team:team,pundits:sa.pun?{pos:sa.pun.pos,of:sa.pun.of,comp:sa.pun.comp,place:upper(ordinal(sa.pun.pos))+' OF '+sa.pun.of,
text:fill(WORDS.pundits,{team:team,pos:ordinal(sa.pun.pos),of:sa.pun.of,comp:sa.pun.comp})}:null,
board:obj?obj.text:null,targets:sa.t.map(function(t){return tView(mgr,sa,t);}),met:sa.t.filter(function(t){return t.met;}).length,
played:arr(mgr.cur&&mgr.cur.played).length,note:WORDS.note};
}

function checkTargets(mgr){
var sa=mgr.sa,x=X();
if(!x|| !isObj(sa)||sa.s!==mgr.season)return[];
var out=[],team=teamName(sa.ref);
sa.t.forEach(function(t){
if(t.met)return;
var v=tView(mgr,sa,t);
if(v.left>0)return;
t.met=mgr.cur?Math.max(1,num(mgr.cur.week,1)):1;
var who=v.id?nameOf(v.id):'',txt=fill(WORDS.met[t.k],{n:t.n,team:team,player:who,ms:fmtInt(t.ms),fmt:FMTW[t.fk]||t.fk});
if(/\{\w+\}/.test(txt))return;
x.news(mgr,'target',txt);
out.push(txt);
});
return out;
}


var QA={summer:false};
function summerOn(mgr){
var p=dynPost(mgr),cur=mgr&&mgr.cur;
if(!p|| !cur||cur.ended||cur.done||p.auto)return false;
if(arr(cur.played).length)return false;
return QA.summer||mgr.season>Math.max(1,Math.floor(num(mgr.s0,1)));
}
function stepsFor(p){return['leave','intake',p.kind==='domestic'?'sign':null,'xi','ahead'].filter(Boolean);}
function smOf(mgr){
if(!isObj(mgr.sm)||mgr.sm.s!==mgr.season)mgr.sm={s:mgr.season,v:{}};
if(!isObj(mgr.sm.v))mgr.sm.v={};
return mgr.sm;
}
function summer(mgr){
if(!summerOn(mgr))return null;
var p=dynPost(mgr),V=isObj(mgr.sm)&&mgr.sm.s===mgr.season&&isObj(mgr.sm.v)?mgr.sm.v:{};
var steps=stepsFor(p).map(function(k){return{id:k,label:STEP_LABEL[k],done: !!V[k]};});
return{season:mgr.season,ref:p.ref,steps:steps,done:steps.filter(function(s){return s.done;}).length,n:steps.length};
}

function visit(mgr,step){
if(!mgr|| !STEP_LABEL[step]|| !summerOn(mgr))return false;
var p=dynPost(mgr);
if(stepsFor(p).indexOf(step)<0)return false;
var sm=smOf(mgr);
if(sm.v[step])return false;
sm.v[step]=1;
return true;
}

function summerShut(mgr){
var x=X(),p=dynPost(mgr);
if(!x|| !p)return null;
var sm=smOf(mgr),lines=[],W=WORDS.summer;
if(sm.shut)return null;
sm.shut=1;
stepsFor(p).forEach(function(k){
if(sm.v[k])return;
var t=null;
if(k==='leave'){
var n=0;
if(p.kind==='domestic')arr(x.rosterOf(p.ref)).forEach(function(id){var c=mgr.contracts&&mgr.contracts[id];if(c&& !c.loan&&c.until<=mgr.season)n++;});
t=n?fill(W.leave.n,{n:n,contracts:n===1?'contract':'contracts'}):W.leave.none;
if(n===1)t=t.replace(' run out ',' runs out ');
}else if(k==='intake'){
var y=null,k2=0;
try{y=M().youth(mgr);}catch(e){y=null;}
arr(y&&y.intake).forEach(function(r){if(r&&r.signed)k2++;});
t=k2?fill(W.intake.n,{n:k2,prospects:k2===1?'prospect':'prospects'}):W.intake.none;
}else if(k==='sign'){
var b=p.budget||{},ns=num(b.signings,0);
t=ns?fill(W.sign.n,{n:ns}):fill(W.sign.none,{bank:x.money(num(b.fund,0))});
}else if(k==='xi')t=W.xi;
else if(k==='ahead'){
var sa=ensure(mgr);
t=sa&&sa.pun?fill(W.ahead.pun,{team:teamName(sa.ref),pos:ordinal(sa.pun.pos)}):W.ahead.none;
}
if(t)lines.push(t);
});
if(lines.length)x.news(mgr,'summer',lines.join(' '));
return lines;
}


function poss(name){var n=String(name||'');return/s$/i.test(n)?n+'\x27':n+'\x27s';}
function lowFirst(t){var x=String(t||'');return x.charAt(0).toLowerCase()+x.slice(1);}

function compBare(mgr,cn){
var PD=TC.ProData,n=null;
try{n=PD&&PD.nation?PD.nation(mgr.nation):null;}catch(e){n=null;}
var nm=n&&n.name?n.name+' ':'';
return nm&&String(cn).indexOf(nm)===0?String(cn).slice(nm.length):String(cn||'');
}
function fmtWord(f,nat){return f==='TEST'?(nat?'Test':'four-day'):f==='ODI'?(nat?'ODI':'one-day'):f;}

function cKey(c){return c?String(c.compId||'')+(c.div?':'+c.div:''):'';}
function cxOf(mgr){
if(!isObj(mgr.cx)||mgr.cx.v!==1|| !isObj(mgr.cx.c))mgr.cx={v:1,c:{}};
return mgr.cx;
}
function compOk(c){return!!c&&(c.type==='league'||c.type==='event')&& !!c.compId;}

function bookFor(mgr,c,make){
var k=cKey(c),C=cxOf(mgr).c;
if(!k)return null;
if(!C[k]&&make)C[k]={s0:mgr.season,n:0,hs:null,bb:null,tt:null};
return C[k]||null;
}

function better(k,a,b){
if(!b)return true;
if(k==='bb')return a[0]>b[0]||(a[0]===b[0]&&a[1]<b[1]);
return a[0]>b[0];
}
function figOf(k,e){return k==='hs'?e[0]+(e[1]?'*':''):k==='bb'?e[0]+'/'+e[1]:e[0]+(num(e[1],10)<10?'/'+e[1]:'');}

function bookTake(B,s,rows){
rows.forEach(function(r){
var k=r[0],e=r[1];
if(!better(k,e,B[k]))return;
B[k]=k==='tt'?[e[0],e[1],r[4],s]:[e[0],e[1],r[2],r[2]?'':r[3],s,r[4]];
});
B.n++;
}

function scRows(fm){
var FM=TC.FullMatch,sc=null,out=[];
try{sc=FM.scorecard(fm);}catch(e){sc=null;}
arr(sc&&sc.innings).forEach(function(inn){
if(!inn)return;
var bs=inn.battingSide,br=fm.teams[bs]&&fm.teams[bs].ref,wr=fm.teams[bs==='A'?'B':'A']&&fm.teams[bs==='A'?'B':'A'].ref;
arr(inn.batting).forEach(function(b){if(b.id&&(b.balls||b.runs))out.push(['hs',[b.runs|0,b.notOut?1:0],b.id,nameOf(b.id),br,wr]);});
arr(inn.bowling).forEach(function(w){if(w.id&&w.wickets>0)out.push(['bb',[w.wickets|0,w.runs|0],w.id,nameOf(w.id),wr,br]);});
if(inn.total)out.push(['tt',[inn.total.runs|0,inn.total.wickets|0],'',teamName(br),br,wr]);
});
return out;
}

function bgRows(fx,r){
var out=[],inn=0,sawBowl=false,sc=arr(r&&r.scores);
arr(r&&r.lines).forEach(function(l){
if(!Array.isArray(l)||l.length<13)return;
var bat= !!l[12];
if(bat&&sawBowl){inn++;sawBowl=false;}
if(!bat)sawBowl=true;
var S=sc[inn],br=S?S.side:null,wr=br===fx.a?fx.b:fx.a;
if(!br)return;
if(bat&&(l[3]>0||l[4]>0))out.push(['hs',[l[3]|0,l[5]?0:1],String(l[0]),String(l[1]||''),br,wr]);
if(!bat&&l[8]>0)out.push(['bb',[l[8]|0,l[10]|0],String(l[0]),String(l[1]||''),wr,br]);
});
sc.forEach(function(S){if(S&&S.side)out.push(['tt',[S.runs|0,num(S.wk,10)|0],'',teamName(S.side),S.side,S.side===fx.a?fx.b:fx.a]);});
return out;
}

function clubBase(mgr,ref,f){
var x=X(),B=mgr.book,S=B&&isObj(B.sides)?B.sides[ref]:null,F=S&&isObj(S.f)?S.f[f]:null;
var cnt=S&&isObj(S.c)&&Array.isArray(S.c[f])?num(S.c[f][0],0):0,fresh=x&&x.BK?x.BK.fresh:10;
if(!F||cnt+1<fresh)return null;
var hs=arr(F.hs)[0],bb=arr(F.bb)[0],hi=arr(F.hi)[0];
return{hs:hs?[num(hs[8],0),num(hs[10],0),String(hs[7]||''),num(hs[2],0)]:null,
bb:bb?[num(bb[8],0),num(bb[9],0),String(bb[7]||''),num(bb[2],0)]:null,
tt:hi?[Math.floor(num(hi[0],0)),String(hi[6]||''),num(hi[2],0)]:null};
}

function onStart(mgr,mm,fx,p){
if(!mm|| !mm.fm|| !p)return;
var c=fx&&mgr.cur?mgr.cur.comps[fx.comp]:null,f=mm.fm.format,ref=p.ref;
var cl=clubBase(mgr,ref,f),cp=null;
if(compOk(c)){
var B=bookFor(mgr,c,false),cn='';
try{cn=X().compName(mgr,c);}catch(e){cn=String(c.compId);}
if(B&&B.s0<mgr.season&&B.n>0)cp={name:compBare(mgr,cn),s0:B.s0,hs:B.hs?B.hs.slice():null,bb:B.bb?B.bb.slice():null,tt:B.tt?B.tt.slice():null};
}
mm.rec={v:1,side:mm.side||'A',ref:ref,team:teamName(ref),f:f,nat:p.kind==='national',cl:cl,cp:cp,seen:{}};
}

function recWords(R,k,sc,id,name,fig,base){
var W=WORDS.rec,club=sc!=='p',bf=base?(k==='tt'?(club?[base[0],10]:[base[0],base[1]]):base):null;
var what=fill(club?W.club[k]:W.comp[k],{fmt:fmtWord(R.f,R.nat),team:R.team,comp:R.cp?R.cp.name:'',s0:R.cp?R.cp.s0:''});
var oldName= !base?'':club?(k==='tt'?R.team:base[2]):(k==='tt'?teamName(base[2]):base[3]||nameOf(base[2]));
var oldS= !base?0:club?(k==='tt'?base[2]:base[3]):(k==='tt'?base[3]:base[4]);
var oldFig= !base?'':club&&k==='tt'?(base[1]||String(base[0])):figOf(k,bf);
return{k:k,sc:sc,id:id||null,name:name,fig:fig,stamp:W.stamp[sc],what:what,
was:base?fill(W.was,{fig:oldFig,name:upper(oldName),s:oldS}):''};
}

function live(mm,ev){
var R=mm&&mm.rec,fm=mm&&mm.fm,out=[];
if(!R||R.v!==1|| !fm||fm.result)return out;
var I=fm.innings&&fm.innings[fm.current];
if(!I)return out;
R.seen=isObj(R.seen)?R.seen:{};
var seen=R.seen,ours=I.battingSide===R.side,cl=R.cl,cp=R.cp;
var take=function(k,key,cands){
if(seen[k+':'+key])return;
for(var i=0;i<cands.length;i++){
var c=cands[i];
if(!c)continue;
seen[k+':'+key]=1;
out.push(c);
return;
}
};
arr(I.batters).forEach(function(b){
if(!b|| !b.player)return;
var id=b.player.id,runs=b.runs|0,nm=b.short||b.player.short||b.player.name||'';
take('hs',id,[cp&&cp.hs&&runs>cp.hs[0]?recWords(R,'hs','p',id,nm,runs+(b.out?'':'*'),cp.hs):null,
ours&&cl&&cl.hs&&runs>cl.hs[0]?recWords(R,'hs',R.nat?'n':'c',id,nm,runs+(b.out?'':'*'),cl.hs):null]);
});
var tot=I.runs|0,tfig=tot+(I.wickets<10?'/'+I.wickets:'');
take('tt',I.battingSide,[cp&&cp.tt&&tot>cp.tt[0]?recWords(R,'tt','p',null,teamName(fm.teams[I.battingSide].ref),tfig,cp.tt):null,
ours&&cl&&cl.tt&&tot>cl.tt[0]?recWords(R,'tt',R.nat?'n':'c',null,R.team,tfig,cl.tt):null]);
arr(I.bowlers).forEach(function(w){
if(!w|| !w.player)return;
var id=w.player.id,wk=w.wickets|0,rn=w.runs|0,nm=w.short||w.player.short||w.player.name||'',now= !!(ev&&ev.wicket&&ev.bowlerId===id);
var beats=function(b){return!!b&&(wk>b[0]||(now&&wk===b[0]&&wk>0&&rn<b[1]));};
take('bb',id,[cp&&beats(cp.bb)?recWords(R,'bb','p',id,nm,wk+'/'+rn,cp.bb):null,
!ours&&cl&&beats(cl.bb)?recWords(R,'bb',R.nat?'n':'c',id,nm,wk+'/'+rn,cl.bb):null]);
});
return out;
}


function onMatch(mgr,mm,fm,side,fx,bk,p){
var x=X(),H=TC.ManagerHistory,c=fx&&mgr.cur?mgr.cur.comps[fx.comp]:null,s=mgr.season,f=fm.format,nat= !!(p&&p.kind==='national');
var ref=fm.teams[side].ref,oref=fm.teams[side==='A'?'B':'A'].ref,n=bk&&bk.id?parseInt(String(bk.id).replace(/^m/,''),10)||0:0;
var feats=[],W=WORDS.rec,team=teamName(ref);
var R={f:f,nat:nat,team:team,cp:null};
var addH=function(o){if(H&&typeof H.addRecord==='function')H.addRecord(mgr,o);};
var feat=function(k,id,sideRef,nm,fig,sc,what){
var key=k+':'+(id||sideRef),F0=null;
feats.forEach(function(q){if(q.key===key)F0=q;});
if(!F0){F0={key:key,who:k==='tt'?teamName(sideRef):(id?nameOf(id):nm),fig:fig,sc:[],what:what};feats.push(F0);}
F0.sc.push(sc);
if(sc==='p')F0.what=what;
};

var S=mgr.book&&mgr.book.sides?mgr.book.sides[ref]:null,F=S&&S.f?S.f[f]:null;
arr(bk&&bk.records).forEach(function(r){
var k=r.list==='hi'?'tt':r.list;
if(!F||(k!=='hs'&&k!=='bb'&&k!=='tt'))return;
var e=arr(F[r.list])[0];
if(!e||e[1]!==n)return;
var sc=nat?'n':'c',id=null,nm=team,a,b;
if(k==='hs'){id=e[6];nm=String(e[7]||'');a=num(e[8],0);b=num(e[10],0)?1:0;}
else if(k==='bb'){id=e[6];nm=String(e[7]||'');a=num(e[8],0);b=num(e[9],0);}
else{a=Math.floor(num(e[0],0));b=10-Math.round((num(e[0],0)-a)*100);}
var fig=figOf(k,[a,b]);
addH({s:s,k:k,c:sc,ref:ref,oref:oref,f:f,l:fx?fx.l:null,id:id,nm:id?nameOf(id):'',a:a,b:b,n:n,cn:''});
feat(k,id,ref,nm,fig,sc,recWords(R,k,sc,id,nm,fig,null).what);
});

if(compOk(c)){
var B=bookFor(mgr,c,true),rows=scRows(fm),cn='';
try{cn=x.compName(mgr,c);}catch(e){cn=String(c.compId);}
if(B.s0<mgr.season&&B.n>0){
R.cp={name:compBare(mgr,cn),s0:B.s0};
var best={};
rows.forEach(function(r){if(better(r[0],r[1],B[r[0]])&&(!best[r[0]]||better(r[0],r[1],best[r[0]][1])))best[r[0]]=r;});
['hs','bb','tt'].forEach(function(k){
var r=best[k];
if(!r)return;
var fig=figOf(k,r[1]);
addH({s:s,k:k,c:'p',ref:r[4],oref:r[5],f:f,l:fx?fx.l:null,id:r[2]||null,nm:r[2]?nameOf(r[2]):r[3],a:r[1][0],b:r[1][1],n:n,cn:compBare(mgr,cn)});
feat(k,r[2]||null,r[4],r[3],fig,'p',recWords(R,k,'p',r[2]||null,r[3],fig,null).what);
});
}
bookTake(B,s,rows);
}
var said=feats.map(function(q){
var sc=q.sc.map(function(k){return W.scope[k];}),scope=sc.length>1?fill(W.and,{a:sc[0],b:sc[1]}):sc[0];
return fill(W.news,{who:poss(q.who),fig:q.fig,scope:scope,what:lowFirst(q.what)});
});
if(said.length&&x)x.news(mgr,'record',said.join(' '));
return said;
}
function onBg(mgr,fx,r){
var c=fx&&mgr.cur?mgr.cur.comps[fx.comp]:null;
if(!compOk(c)|| !r)return;
var rows=bgRows(fx,r);
if(!rows.length)return;
bookTake(bookFor(mgr,c,true),mgr.season,rows);
}


function fixSave(m){
if(m.sa!==undefined&& !(isObj(m.sa)&&m.sa.v===1&&Array.isArray(m.sa.t)))delete m.sa;
if(isObj(m.sa))m.sa.t=m.sa.t.filter(function(t){return isObj(t)&&typeof t.k==='string'&&has(WORDS.target,t.k);});
if(m.sm!==undefined&& !(isObj(m.sm)&&typeof m.sm.s==='number'))delete m.sm;
if(isObj(m.sm)&& !isObj(m.sm.v))m.sm.v={};
if(m.cx!==undefined){
if(!(isObj(m.cx)&&m.cx.v===1&&isObj(m.cx.c)))delete m.cx;
else Object.keys(m.cx.c).forEach(function(k){
var B=m.cx.c[k];
if(!isObj(B)||typeof B.s0!=='number'){delete m.cx.c[k];return;}
B.n=Math.max(0,Math.floor(num(B.n,0)));
['hs','bb','tt'].forEach(function(q){if(B[q]!==null&& !(Array.isArray(B[q])&&typeof B[q][0]==='number'))B[q]=null;});
});
}
}

TC.ManagerSeason={
hooks:{
fix:fixSave,
create:function(mgr){ensure(mgr);},
advance:function(mgr){ensure(mgr);},
start:onStart,
match:function(mgr,mm,fm,side,fx,bk,p){
var out={records:[],targets:[],summer:null};
var first= !arr(mgr.cur&&mgr.cur.played).length;
try{out.records=onMatch(mgr,mm,fm,side,fx,bk,p);}catch(e){out.records=[];}
ensure(mgr);
try{out.targets=checkTargets(mgr);}catch(e2){out.targets=[];}
if(first&&summerOn(mgr)){try{out.summer=summerShut(mgr);}catch(e3){out.summer=null;}}
return out;
},
bg:onBg
},
ahead:function(mgr){return mgr?ahead(mgr):null;},
summer:function(mgr){return mgr?summer(mgr):null;},
visit:visit,
STEP_OF:STEP_OF,
live:live,
WORDS:WORDS,
ASSIST:ASSIST,
_qa:QA,
_t:{build:build,ensure:ensure,milestone:milestone,checkTargets:checkTargets,summerOn:summerOn,summerShut:summerShut,clubBase:clubBase,bookFor:bookFor,
bgRows:bgRows,scRows:scRows,homePost:homePost,RUNS:RUNS,WKTS:WKTS}
};
})(typeof window!=='undefined'?window:globalThis);
