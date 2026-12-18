




































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var QUOTA={T10:60,T20:120,ODI:300};
var STAGE={
q1:{name:'Qualifier 1',word:'Qualifier 1'},elim:{name:'Eliminator',word:'Eliminator'},q2:{name:'Qualifier 2',word:'Qualifier 2'},
qf:{name:'Quarter-final',word:'quarter-final'},semi:{name:'Semi-final',word:'semi-final'},final:{name:'Final',word:'final'}
};



var RULES={
sch:{playoff:'semis',tier:'club'},spl:{playoff:'semis',tier:'club'},ccup:{playoff:'semis',tier:'club'},
nt20:{playoff:'top3',tier:'domestic'},dcup:{playoff:'final',tier:'domestic'},
fc:{playoff:'final',tier:'domestic',draw:'top'},odc:{playoff:'semis',tier:'domestic',groups:2},
tpl:{playoff:'page',tier:'stage'},ofl:{playoff:'top3',tier:'domestic'}
};
var PLAYOFFS={
page:[{id:'q1',st:'q1',d:0,a:['P',1],b:['P',2]},{id:'el',st:'elim',d:0,a:['P',3],b:['P',4]},
{id:'q2',st:'q2',d:1,a:['L','q1'],b:['W','el']},{id:'f',st:'final',d:2,a:['W','q1'],b:['W','q2']}],
top3:[{id:'el',st:'elim',d:0,a:['P',2],b:['P',3]},{id:'f',st:'final',d:1,a:['P',1],b:['W','el']}],
semis:[{id:'sf1',st:'semi',d:0,a:['P',1],b:['P',4]},{id:'sf2',st:'semi',d:0,a:['P',2],b:['P',3]},
{id:'f',st:'final',d:1,a:['W','sf1'],b:['W','sf2']}],
final:[{id:'f',st:'final',d:0,a:['P',1],b:['P',2]}]
};
var ADV={page:4,top3:3,semis:4,final:2};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function round2(v){return Math.round(v*100)/100;}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}


function playoff(fmt){
var L=PLAYOFFS[fmt];
if(!L)return null;
var days=[],m={};
L.forEach(function(x){(days[x.d]=days[x.d]||[]).push(x.id);m[x.id]=clone(x);});
return{fmt:fmt,days:days,m:m,adv:ADV[fmt]};
}
function srcRef(s,place,res){
if(!s)return null;
if(s[0]==='P')return place?place(s[1])||null:null;
var r=res&&res[s[1]];
if(!r|| !r.w)return null;
return s[0]==='W'?r.w:r.l||null;
}
function sides(fmt,id,place,res){
var x=(PLAYOFFS[fmt]||[]).filter(function(y){return y.id===id;})[0];
return x?[srcRef(x.a,place,res),srcRef(x.b,place,res)]:[null,null];
}

function alive(fmt,place,res,ref,leagueDone){
var L=PLAYOFFS[fmt];
if(!L)return false;
if(!leagueDone)return true;
var fin=res&&res.f&&res.f.w;
if(fin)return false;
for(var i=0;i<L.length;i++){
var x=L[i];
if(res&&res[x.id]&&res[x.id].w)continue;
var s=sides(fmt,x.id,place,res);
if(s[0]===ref||s[1]===ref)return true;
}
return false;
}


function row(){return{p:0,w:0,l:0,t:0,nr:0,d:0,pts:0,rf:0,bf:0,ra:0,bb:0};}
function nrr(r){
if(!r)return 0;
var f=r.bf>0?r.rf*6/r.bf:0,a=r.bb>0?r.ra*6/r.bb:0;
return r.bf>0||r.bb>0?round2(f-a):0;
}

function book(A,B,a,b,r,quota,P){
P=P||{w:2,l:0,t:1,nr:1,d:1};
if(!A|| !B|| !r)return null;
['rf','bf','ra','bb','nr','d','t'].forEach(function(k){if(typeof A[k]!=='number')A[k]=0;if(typeof B[k]!=='number')B[k]=0;});
A.p++;B.p++;
if(r.nr){A.nr++;B.nr++;A.pts+=num(P.nr,1);B.pts+=num(P.nr,1);return'nr';}
var kind;
if(r.winner===a){A.w++;B.l++;A.pts+=P.w;B.pts+=num(P.l,0);kind='w';}
else if(r.winner===b){B.w++;A.l++;B.pts+=P.w;A.pts+=num(P.l,0);kind='w';}
else if(r.drawn){A.d++;B.d++;A.pts+=num(P.d,1);B.pts+=num(P.d,1);kind='d';}
else{A.t++;B.t++;A.pts+=num(P.t,1);B.pts+=num(P.t,1);kind='t';}
var sc=Array.isArray(r.scores)?r.scores:[],sa=null,sb=null;
sc.forEach(function(s){if(s&&s.side===a&& !sa)sa=s;else if(s&&s.side===b&& !sb)sb=s;});
if(quota>0&&sa&&sb){

var ra=Array.isArray(sa.nrr)?num(sa.nrr[0],0):num(sa.runs,0),rb=Array.isArray(sb.nrr)?num(sb.nrr[0],0):num(sb.runs,0);
var ba=Array.isArray(sa.nrr)?num(sa.nrr[1],0):num(sa.wk,0)>=10?num(sa.q,0)||quota:num(sa.balls,0);
var bb=Array.isArray(sb.nrr)?num(sb.nrr[1],0):num(sb.wk,0)>=10?num(sb.q,0)||quota:num(sb.balls,0);
if(ba>0&&bb>0){
A.rf+=ra;A.bf+=ba;A.ra+=rb;A.bb+=bb;
B.rf+=rb;B.bf+=bb;B.ra+=ra;B.bb+=ba;
}
}
return kind;
}

function order(rows,o){
o=o||{};
var h2h=typeof o.h2h==='function'?o.h2h:null;
rows.sort(function(x,y){
var d=num(y.pts,0)-num(x.pts,0)||num(y.w,0)-num(x.w,0)||num(y.nrr,0)-num(x.nrr,0);
if(d)return d;
if(h2h){var h=0;try{h=h2h(x.ref,y.ref)|0;}catch(e){h=0;}if(h)return-h;}
return num(x.seed,99)-num(y.seed,99)||(x.ref<y.ref? -1:x.ref>y.ref?1:0);
});
return rows;
}

function h2hOf(list){
var won={};
(list||[]).forEach(function(g){if(g&&g.w&&(g.w===g.a||g.w===g.b)){var l=g.w===g.a?g.b:g.a,k=g.w+'>'+l;won[k]=(won[k]|0)+1;}});
return function(x,y){var a=won[x+'>'+y]|0,b=won[y+'>'+x]|0;return a>b?1:a<b? -1:0;};
}


var ORD=['','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
function soText(name,n){return(name?name+' ':'')+'won the '+(n>1?(ORD[n-1]||n+'th')+' ':'')+'Super Over';}

function soOver(rng,bat,bowl,need,len){
var runs=0,wk=0,edge=num(bat,0.5)-num(bowl,0.5);
for(var b=0;b<(len||6)&&wk<2;b++){
var pOut=Math.max(0.05,0.12-0.08*edge),pSix=Math.max(0.06,0.16+0.12*edge),pFour=0.16+0.06*edge;
var x=rng();
if(x<pOut)wk++;
else if(x<pOut+pSix)runs+=6;
else if(x<pOut+pSix+pFour)runs+=4;
else if(x<0.78)runs+=1+(rng()<0.3?1:0);
if(need!==null&&runs>=need)break;
}
return[runs,wk];
}
function superOver(rng,sa,sb,o){
o=o||{};
var first=o.first==='b'?'b':'a',rounds=[],w=null,max=o.max>0?o.max|0:40,len=o.balls>0?o.balls|0:6;
for(var n=0;n<max&& !w;n++){
var f=first==='a'?soOver(rng,sa,sb,null,len):soOver(rng,sb,sa,null,len);
var s=first==='a'?soOver(rng,sb,sa,f[0]+1,len):soOver(rng,sa,sb,f[0]+1,len);
var ra=first==='a'?f:s,rb=first==='a'?s:f;
rounds.push([ra[0],ra[1],rb[0],rb[1]]);
if(ra[0]!==rb[0])w=ra[0]>rb[0]?'a':'b';
first=first==='a'?'b':'a';
}
if(!w&& !(o.max>0))w=num(sa,0.5)>=num(sb,0.5)?'a':'b';
return{w:w,n:rounds.length,rounds:rounds,text:soText('',rounds.length).trim()};
}












var TIES={
bbf:{lg:'once',ko:'until'},
hat:{lg:'none',ko:'five'},
'nt20:ENG':{lg:'none',ko:'wickets'},
'dcup:ENG':{lg:'none',ko:'wickets'}
};
var TIE_RULES={until:1,once:1,none:1,five:1,wickets:1};


function tieRule(o){
o=o||{};
if(o.format==='TEST')return'none';
var id=String(o.comp||''),T=TIES[id+':'+(o.nation||'')]||TIES[id],k=T?T[o.ko?'ko':'lg']:'until';
return k==='wickets'&&o.rain?'until':k;
}





function settle(rng,o){
o=o||{};
var rule=TIE_RULES[o.rule]?o.rule:tieRule(o),x;
if(rule==='none')return{w:null,by:'none',n:0};
if(rule==='five'){
x=superOver(rng,o.sa,o.sb,{first:o.first,max:2,balls:5});
return x.w?{w:x.w,by:'five',n:x.n,rounds:x.rounds}:{w:o.top==='b'?'b':'a',by:'table',n:x.n,rounds:x.rounds};
}
if(rule==='wickets'){
var c=countBack(o);
if(c)return c;
if(!o.oa|| !o.ob){

for(var k=6;k>=1;k--){
var ra=overScore(rng,o.sa,k),rb=overScore(rng,o.sb,k);
if(ra!==rb)return{w:ra>rb?'a':'b',by:'overs',n:0,over:k};
}
}
}
x=superOver(rng,o.sa,o.sb,{first:o.first,max:rule==='once'?1:0});
return{w:x.w,by:x.w?'so':'so1',n:x.n,rounds:x.rounds};
}

function countBack(o){
var kn=function(v){return typeof v==='number'&&isFinite(v);};
if(kn(o.wa)&&kn(o.wb)&&o.wa!==o.wb)return{w:o.wa<o.wb?'a':'b',by:'wickets',n:0};
if(!Array.isArray(o.oa)|| !Array.isArray(o.ob))return null;
for(var k=6;k>=1;k--){
var a=o.oa[k-1],b=o.ob[k-1];
if(kn(a)&&kn(b)&&a!==b)return{w:a>b?'a':'b',by:'overs',n:0,over:k};
}
return null;
}
function overScore(rng,s,k){return Math.round(k*(7+2*num(s,0.5))*(0.65+0.7*rng()));}
var OVW=['','one over','two overs','three overs','four overs','five overs','six overs'];

function howText(s){
if(!s|| !s.w)return'';
if(s.by==='five')return'won the '+(s.n>1?'second ':'')+'Super Five';
if(s.by==='table')return'won as the side higher in the table';
if(s.by==='wickets')return'won by losing fewer wickets';
if(s.by==='overs')return'won on the score after '+(OVW[s.over]||'six overs');
return soText('',s.n).trim();
}

function tieText(s,name){
if(s&&s.w)return'Match tied. '+(name?name+' ':'')+howText(s);
return s&&s.by==='so1'?'Match tied. The Super Over was tied too':'Match tied';
}

function tieLine(rule,name){
var c=name?String(name)+': ':'';
if(rule==='once')return c+'one Super Over. If that is tied too, the points are shared.';
if(rule==='none')return c+'no Super Over in a league game. The points are shared.';
if(rule==='five')return c+'a tied knockout goes to a Super Five, five balls a side. Tied twice, the side higher in the table wins.';
if(rule==='wickets')return c+'a tied knockout goes to the side that lost fewer wickets, then to the higher score after six overs.';
return'A tied Super Over means another, until one side wins.';
}




var WET={IND:[6,7,8,9],PAK:[7,8],SRI:[5,6,10,11],BAN:[6,7,8,9],AFG:[3,4],ENG:[4,5,9,10],IRE:[4,5,6,7,8,9],
SCO:[4,5,6,7,8,9],NED:[4,5,9,10],WIN:[8,9,10,11],USA:[6,7],NZL:[5,6,7],AUS:[1,2],RSA:[11,12,1],
ZIM:[12,1,2],NAM:[1,2],NEP:[6,7,8,9],CAN:[4,5,10],UAE:[1,2],OMA:[7,8],
ITA:[4,5,10,11],PNG:[12,1,2,3]};
var RAIN={base:0.025,wet:0.06};
function monthOfWeek(week){
var day=Math.max(0,(Math.floor(num(week,1))-1)*7),dim=[31,31,30,31,30,31,31,28,31,30,31,30],m=0;
while(m<11&&day>=dim[m]){day-=dim[m];m++;}
return((7+m)%12)+1;
}
function washout(rng,o){
o=o||{};
if(!rng||o.format==='TEST'|| !QUOTA[o.format])return false;
var wet=WET[o.host]||[],m=monthOfWeek(o.week);
var p=wet.indexOf(m)>=0?RAIN.wet:RAIN.base;
return rng()<p;
}






function fcPoints(a,b,r){
r=r||{};
var sc=Array.isArray(r.scores)?r.scores.filter(Boolean):[],w=r.winner===a||r.winner===b?r.winner:null,n=0,last=sc[sc.length-1];
if(r.nr)return[1,1];
if(w){
sc.forEach(function(s){if(s.side===w)n++;});
var big=sc.length===3&&n===1||sc.length===4&&last.side===w&&num(last.wk,0)===0;
return w===a?[big?7:6,0]:[0,big?7:6];
}
if(r.tied)return[3,3];
if(sc.length<2||sc[0].side===sc[1].side)return[1,1];
var f=num(sc[0].runs,0),s2=num(sc[1].runs,0);
if(f===s2||(sc.length===2&&s2<f&&num(sc[1].wk,0)<10))return[1,1];
return(f>s2?sc[0]:sc[1]).side===a?[3,1]:[1,3];
}
var FC_POINTS={max:7,win:6,drawMax:3,drawMin:1};













var RACE={exact:19683};
function rprep(st){
st=st||{};
var rows=Array.isArray(st.rows)?st.rows:[],ix={},P=[],W=[],L=[],left=[];
rows.forEach(function(r,i){ix[r.ref]=i;P.push(num(r.pts,0));W.push(num(r.w,0));L.push(0);});
(Array.isArray(st.left)?st.left:[]).forEach(function(f){
var a=f?ix[f[0]]:undefined,b=f?ix[f[1]]:undefined;
if(a===undefined||b===undefined||a===b)return;
left.push([a,b]);L[a]++;L[b]++;
});
return{rows:rows,ix:ix,n:rows.length,P:P,W:W,L:L,left:left,cut:Math.max(0,num(st.cut,0)|0),top:Math.max(0,num(st.top,0)|0),
pw:st.fc?FC_POINTS.max:num(st.pw,2),ps:num(st.ps,1),noW: !!st.noWins,fc: !!st.fc};
}

function rcls(S,P,W,x,c,done){
if(!c)return 0;
if(done)return x<c?1: -1;
var ahead=0,level=0;
for(var y=0;y<S.n;y++){
if(y===x)continue;
if(P[y]>P[x]||(!S.noW&&P[y]===P[x]&&W[y]>W[x]))ahead++;
else if(P[y]===P[x]&&(S.noW||W[y]===W[x]))level++;
}
return ahead+level<c?1:ahead>=c? -1:0;
}


function relevant(S,x){
var minX=S.P[x],maxX=S.P[x]+S.pw*S.L[x],c=[];
for(var y=0;y<S.n;y++){
var lo=S.P[y],hi=S.P[y]+S.pw*S.L[y];
c[y]=y===x|| !(lo>maxX||hi<minX);
}
var out=[];
S.left.forEach(function(f,i){if(c[f[0]]||c[f[1]])out.push(i);});
return out;
}

function each(S,fx,visit){
var P=S.P.slice(),W=S.W.slice(),oc=[],pw=S.pw,ps=S.ps;
function go(i){
if(i===fx.length){visit(P,W,oc);return;}
var f=S.left[fx[i]],a=f[0],b=f[1];
P[a]+=pw;W[a]++;oc[i]=0;go(i+1);P[a]-=pw;W[a]--;
P[b]+=pw;W[b]++;oc[i]=1;go(i+1);P[b]-=pw;W[b]--;
P[a]+=ps;P[b]+=ps;oc[i]=2;go(i+1);P[a]-=ps;P[b]-=ps;
}
go(0);
}

function rbound(S,x,c,addX,gamesX,addMax){
if(!c)return{q:false,e:false};
var minX=S.P[x]+(addX||0),maxX=S.P[x]+(addMax===undefined?addX||0:addMax)+S.pw*(gamesX===undefined?S.L[x]:gamesX),threat=0,above=0;
for(var y=0;y<S.n;y++){
if(y===x)continue;
var lo=S.P[y],hi=S.P[y]+S.pw*S.L[y];
if(hi>=minX)threat++;
if(lo>maxX)above++;
}
return{q:threat<c,e:above>=c};
}

function markOf(S,x){
var done= !S.left.length,fx=done?[]:relevant(S,x),out={q:false,e:false,tq:false,te:false,exact:true};
if(done){
var c0=rcls(S,S.P,S.W,x,S.cut,true),t0=S.top?rcls(S,S.P,S.W,x,S.top,true):0;
out.q=c0===1;out.e=c0=== -1;out.tq=t0===1;out.te=t0=== -1;
return out;
}
if(S.fc||Math.pow(3,fx.length)>RACE.exact){
var b=rbound(S,x,S.cut),bt=S.top?rbound(S,x,S.top):{q:false,e:false};
out.q=b.q;out.e=b.e;out.tq=bt.q;out.te=bt.e;out.exact=false;
return out;
}
var allIn=true,allOut=true,tIn= !!S.top,tOut= !!S.top;
each(S,fx,function(P,W){
var c=rcls(S,P,W,x,S.cut,false);
if(c!==1)allIn=false;
if(c!== -1)allOut=false;
if(S.top){var t=rcls(S,P,W,x,S.top,false);if(t!==1)tIn=false;if(t!== -1)tOut=false;}
});
out.q=allIn;out.e=allOut;out.tq=tIn;out.te=tOut;
return out;
}

function marks(st){
var S=rprep(st),out={};
if(!S.cut)return out;
S.rows.forEach(function(r,x){out[r.ref]=markOf(S,x);});
return out;
}

var TOPW={2:{win:'WIN AND YOU\'RE IN THE TOP TWO. TWO CHANCES TO REACH THE FINAL',inn:'THROUGH, IN THE TOP TWO. TWO CHANCES TO REACH THE FINAL',now:'THROUGH. NOW FOR A TOP-TWO PLACE'},
1:{win:'WIN AND YOU FINISH TOP. STRAIGHT TO THE FINAL',inn:'THROUGH AS TOP OF THE TABLE. STRAIGHT TO THE FINAL',now:'THROUGH. NOW FOR TOP PLACE'}};
var WORDN=['NONE','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE'];
function nWord(n){return WORDN[n]||String(n);}







function scenarios(st,ref,o){
o=o||{};
var S=rprep(st),x=S.ix[ref];
if(x===undefined|| !S.cut)return null;
var name=typeof o.name==='function'?o.name:function(r){return String(r);};
var nx=Array.isArray(o.next)?o.next:null,f0= -1,side=0;
if(nx)S.left.forEach(function(f,i){if(f0<0&&((S.rows[f[0]].ref===nx[0]&&S.rows[f[1]].ref===nx[1])||(S.rows[f[0]].ref===nx[1]&&S.rows[f[1]].ref===nx[0])))f0=i;});
if(f0<0)S.left.forEach(function(f,i){if(f0<0&&(f[0]===x||f[1]===x))f0=i;});
if(f0>=0)side=S.left[f0][0]===x?0:1;
var m=null,out={status:'race',line:'',q:false,e:false,tq:false,te:false,exact:false,magic:null,of:S.L[x],help:null,behind:null,dead:false};
var R=[0,1,2].map(function(){return{n:0,inn:0,out:0,tin:0,tout:0};});
var fx= !S.left.length?[]:relevant(S,x);
if(f0>=0&&fx.indexOf(f0)<0)fx.unshift(f0);
if(f0>=0){fx.splice(fx.indexOf(f0),1);fx.unshift(f0);}
var exact=f0>=0&& !S.fc&&Math.pow(3,fx.length)<=RACE.exact,help=null;
if(exact){
var mine=fx.map(function(i){var f=S.left[i];return f[0]===x?0:f[1]===x?1: -1;});
var fail=[],hw=fx.map(function(){return[[0,0],[0,0]];});
each(S,fx,function(P,W,oc){
var k=oc[0]===side?0:oc[0]===2?2:1,c=rcls(S,P,W,x,S.cut,false),A=R[k],wins=0;
A.n++;
if(c===1)A.inn++;else if(c=== -1)A.out++;
if(S.top){var t=rcls(S,P,W,x,S.top,false);if(t===1)A.tin++;else if(t=== -1)A.tout++;}
for(var i=0;i<mine.length;i++)if(mine[i]>=0&&oc[i]===mine[i])wins++;
if(c!==1)fail[wins]=true;
if(k===0)for(var j=1;j<fx.length;j++)if(mine[j]<0&&oc[j]<2){hw[j][oc[j]][0]++;if(c===1)hw[j][oc[j]][1]++;}
});
var mg=null;
for(var w=S.L[x];w>=0;w--){if(fail[w])break;mg=w;}
out.magic=mg;
for(var j2=1;j2<fx.length&& !help;j2++){
for(var r=0;r<2&& !help;r++){
var h=hw[j2][r];
if(h[0]>0&&h[1]===h[0]){var f=S.left[fx[j2]];help={a:S.rows[f[0]].ref,b:S.rows[f[1]].ref,w:S.rows[f[r]].ref,l:S.rows[f[1-r]].ref};}
}
}
}else if(f0>=0){


(S.fc?[[FC_POINTS.win,FC_POINTS.max],[0,0],[FC_POINTS.drawMin,FC_POINTS.drawMax]]:[[S.pw],[0],[S.ps]]).forEach(function(z,i){
var b=rbound(S,x,S.cut,z[0],S.L[x]-1,z[1]),bt=S.top?rbound(S,x,S.top,z[0],S.L[x]-1,z[1]):{q:false,e:false};
var k=i===0?0:i===1?1:2;
R[k]={n:1,inn:b.q?1:0,out:b.e?1:0,tin:bt.q?1:0,tout:bt.e?1:0,bound:true};
});
for(var mw=0;mw<=S.L[x]&&out.magic===null;mw++)if(rbound(S,x,S.cut,(S.fc?FC_POINTS.win:S.pw)*mw,0).q)out.magic=mw;
}

if(exact){
var sum=function(f){return R[0][f]+R[1][f]+R[2][f];},tot=R[0].n+R[1].n+R[2].n;
m={q:sum('inn')===tot,e:sum('out')===tot,tq: !!S.top&&sum('tin')===tot,te: !!S.top&&sum('tout')===tot,exact:true};
}else m=markOf(S,x);
out.q=m.q;out.e=m.e;out.tq=m.tq;out.te=m.te;
out.exact=exact|| !S.left.length;

var me=S.rows[x],cutRow=S.rows[S.cut-1];
if(x>=S.cut&&cutRow&&typeof me.nrr==='number'&&typeof cutRow.nrr==='number'&&cutRow.nrr>me.nrr)out.behind=round2(cutRow.nrr-me.nrr);
function all(k,f){return R[k].n>0&&R[k][f]===R[k].n;}
function some(k,f){return R[k][f]>0;}
var T=TOPW[S.top]||null;
if(m.q){
if(T&&m.tq){out.status='topIn';out.line=T.inn;}
else if(T&& !m.te&&f0>=0&&all(0,'tin')){out.status='top';out.line=T.win;}
else{out.status='through';out.line=T&& !m.te?T.now:'ALREADY THROUGH';}
}else if(m.e){out.status='out';out.line='OUT OF THE RACE. PLAYING FOR PRIDE';}
else if(f0<0){out.status='race';out.line='WAITING ON THE OTHER RESULTS';}
else if(all(0,'inn')&&all(2,'inn')){out.status='tieIn';out.line=o.draws?'A DRAW IS ENOUGH TO GO THROUGH':'A TIE IS ENOUGH TO GO THROUGH';}
else if(all(0,'inn')){
if(all(1,'out')){out.status='decider';out.line='WIN AND YOU\'RE THROUGH. LOSE AND YOU\'RE OUT';}
else{out.status='winIn';out.line='WIN AND YOU\'RE THROUGH';}
}else{
var must=all(1,'out')&&all(2,'out'),cleanWin=some(0,'inn');
if(help){
out.help=help;
out.status='winAndHelp';
out.line='WIN, AND NEED '+String(name(help.l)).toUpperCase()+' TO LOSE TO '+String(name(help.w)).toUpperCase();
}else if(!cleanWin&& !R[0].bound&&R[0].n>R[0].out){
out.status='nrr';
out.line='WIN BIG. IT MAY COME DOWN TO NET RUN RATE'+(out.behind?' (YOU\'RE '+out.behind.toFixed(2)+' BEHIND)':'');
}else if(must){out.status='mustWin';out.line='LOSE AND YOU\'RE OUT';}
else if(out.magic!==null&&out.magic>0&&out.magic<=S.L[x]&&(out.exact||out.magic<S.L[x])){
out.line=out.magic===S.L[x]?(S.L[x]===1?'WIN AND YOU\'RE THROUGH':'WIN YOUR LAST '+nWord(S.L[x])+' AND YOU\'RE THROUGH')
:'WIN '+nWord(out.magic)+' OF YOUR LAST '+nWord(S.L[x])+' AND YOU\'RE THROUGH';
}else out.line='STILL IN THE RACE. THE TOP '+nWord(S.cut)+' GO THROUGH';
if(must&&out.status==='winAndHelp')out.must=true;
}

var settled=function(mk){return(mk.q||mk.e)&&(!S.top||mk.tq||mk.te||mk.e);};
if(f0>=0&&settled(m))out.dead=settled(markOf(S,S.left[f0][side===0?1:0]));
return out;
}


function seriesStakes(us,them,left){
us=num(us,0)|0;them=num(them,0)|0;left=Math.max(0,num(left,0)|0);
var out={status:'live',line:'',dead:false,won:false,lost:false};
if(us>them+left||them>us+left){
out.status='decided';out.dead=true;out.won=us>them;out.lost= !out.won;
out.line=(out.won?'SERIES WON':'SERIES LOST')+'. A CHANCE FOR THE NEW FACES';
return out;
}
var winClinch=us+1>them+left-1,loseGone=them+1>us+left-1;
if(left===1&&them===us+1){out.status='level';out.line='WIN TO SQUARE THE SERIES';}
else if(left===1&&us===them+1){out.status='clinch';out.line='AVOID DEFEAT AND THE SERIES IS YOURS';}
else if(winClinch&&loseGone){out.status='decider';out.line='THE DECIDER. WIN AND THE SERIES IS YOURS';}
else if(winClinch){out.status='clinch';out.line='WIN AND THE SERIES IS YOURS';}
else if(loseGone){out.status='save';out.line='LOSE AND THE SERIES IS GONE';}
else if(us||them)out.line=us===them?'THE SERIES IS LEVEL AT '+us+'-'+them:us>them?'YOU LEAD THE SERIES '+us+'-'+them:'YOU TRAIL THE SERIES '+us+'-'+them;
return out;
}

TC.Comp={
VERSION:1,RULES:RULES,PLAYOFFS:PLAYOFFS,ADV:ADV,STAGE:STAGE,QUOTA:QUOTA,WET:WET,RAIN:RAIN,
playoff:playoff,sides:sides,alive:alive,
row:row,book:book,nrr:nrr,order:order,h2hOf:h2hOf,
fcPoints:fcPoints,FC_POINTS:FC_POINTS,
RACE:RACE,marks:marks,scenarios:scenarios,seriesStakes:seriesStakes,
superOver:superOver,soText:soText,TIES:TIES,tieRule:tieRule,settle:settle,countBack:countBack,howText:howText,tieText:tieText,tieLine:tieLine,washout:washout,monthOfWeek:monthOfWeek,
rule:function(id){return RULES[id]?clone(RULES[id]):null;},
stageName:function(st){return STAGE[st]?STAGE[st].name:st?String(st):'';}
};
})(typeof window!=='undefined'?window:globalThis);
