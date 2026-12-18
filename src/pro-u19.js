
















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData;}
function DATA(){return TC.ProU19Data||null;}
function H(){return TC.Pro&&TC.Pro._u19h?TC.Pro._u19h:null;}
function Tr(){var T=TC.Tourney;return T&&typeof T.create==='function'&&T.DEFS&&T.DEFS.u19wc?T:null;}

var VERSION=1;
var TUNE={
minAge:15,maxAge:18,






pick:{gap:3,formK:0.12,perfK:0.2,dom:2,young:{15:9,16:4},keep:6,school:0.5},
grow:[4,1.6],
intake:[15,16],
grad:{bar:44,room:21},


edge:{max:1,perfK:0.04,full:5,wc:{W:0.6,F:0.45,SF:0.3,S6:0.15,S8:0.15},pot:0.3,fade:0.5,min: -0.5},
hist:20,grads:60
};

var WEEKS={u19a:[18,20],u19t:[21,23],u19w:[18,23],u19q:[39,41]};
var R_ID=0,R_N=1,R_R=2,R_K=3,R_Y=4,R_B=5,R_A=6,R_G=7,R_W=8,R_C=9,R_M=10,R_RU=11,R_WK=12,R_LEN=13;
var CODE_RE= /^[A-Z]{3}$/;


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function round1(v){return Math.round(v*10)/10;}
function hash(s){return U.hashString(String(s));}
function rngFor(s){return U.makeRng(hash(s)||1);}
function mean(a){if(!a.length)return 0;var s=0;for(var i=0;i<a.length;i++)s+=a[i];return s/a.length;}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function codeOf(ref){var s=String(ref||'');return s.indexOf(':')>=0?s.slice(s.indexOf(':')+1):s;}
function natOf(code){return PD()&&PD().nation?PD().nation(code):null;}
function natName(code){var n=natOf(code);return n?n.name:String(code||'');}
function teamName(code){return natName(code)+' U19';}
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function fill(t,v){return String(t).replace(/\{(\w+)\}/g,function(m,k){return v[k]!==undefined&&v[k]!==null?String(v[k]):m;});}
function ownW(s,p){return TC.Pron&&typeof TC.Pron.fill==='function'?TC.Pron.fill(s,null,{own:p||null}):s;}
function codes(){return PD().NATION_CODES.slice();}
function strengthOf(code){var D=DATA(),n=natOf(code);return D&&typeof D.STRENGTH[code]==='number'?D.STRENGTH[code]:n?n.strength:0.5;}
function level(){var L=PD().LEVELS&&PD().LEVELS.u19;return L||{mean:40,spread:16};}

function levelMean(code){var L=level();return L.mean+L.spread*strengthOf(code);}
function ageOk(age){return typeof age==='number'&&age>=TUNE.minAge&&age<=TUNE.maxAge;}

function eligible(p){return!!p&& !p.retired&&p.g!=='f'&&ageOk(num(p.age,99));}
function on(p){return!!(p&&isObj(p.u19)&&isObj(p.u19.sq));}
function isWcSeason(s){return s%2===0;}


function shortOf(name){var h=H();return h?h.shortName(name):String(name).split(' ').slice(-1)[0].toUpperCase();}

function worthFor(code,age,strength,rng){
return round1(levelMean(code)+(age-17)*2.5+(num(strength,3)-3)*2.5+rng.normal(0,2));
}
function seedSquads(p,only){
var D=DATA(),out={};
codes().forEach(function(c){
if(only&&c!==only)return;
var list=(D&&D.SQUADS&&D.SQUADS[c])||[],rng=rngFor(p.id+':u19seed:'+c);
out[c]=list.map(function(x,i){
var age=clamp(num(x[8],17),TUNE.minAge,TUNE.maxAge);
return[c+'-'+i,x[0],x[1],x[2]?1:0,x[3]||'',x[4]==='L'?'L':'R',x[5]==='L'?'L':'R',age,
worthFor(c,age,x[7],rng),x[6]?1:0,0,0,0];
});
});
return out;
}
function newState(p){
return{v:VERSION,s:0,from:p.season,nid:0,sq:seedSquads(p),out:[],q:null,last:null,hosts:{},hist:[],rb:seedRecords(p),
me:{n:0,perf:0,last:0,caps:0,wc:null,pot:0,first:0,in:0},grads:[]};
}

function namesUsed(st){
var u={};
Object.keys(st.sq).forEach(function(c){st.sq[c].forEach(function(r){u[String(r[R_N]).toLowerCase()]=1;});});
(st.grads||[]).forEach(function(g){u[String(g[2]).toLowerCase()]=1;});
return u;
}



function youthName(code,rng,used,squad){
var n=natOf(code),pool=n?PD().NAMES[n.names]:null,D=DATA();
if(!pool)return'Junior Player';
var pref=D&&D.COMM&&D.COMM[code]&&pool.comm?D.COMM[code]:null,bad={};
(D&&D.NOT_FIRST||[]).forEach(function(f){bad[f]=1;});
var surs={};
(squad||[]).forEach(function(r){surs[shortOf(r[R_N])]=1;});
for(var t=0;t<400;t++){
var last;
if(pref){
var cm=pref[Math.floor(rng()*pref.length)],ls=pool.last.filter(function(l){return pool.comm.byLast[l]===cm;});
last=ls.length?ls[Math.floor(rng()*ls.length)]:pool.last[Math.floor(rng()*pool.last.length)];
}else last=pool.last[Math.floor(rng()*pool.last.length)];
var first=typeof PD().firstFor==='function'?PD().firstFor(pool,last,rng):pool.first[Math.floor(rng()*pool.first.length)];
var full=first+' '+last;
if(bad[first.toLowerCase()]||(TC.Pron&&TC.Pron.female&&TC.Pron.female(first)))continue;
if(used[full.toLowerCase()]||(t<300&&surs[shortOf(full)]))continue;
if(typeof PD().isComic==='function'&&PD().isComic(full)&&t<300)continue;
return full;
}
return pool.first[0]+' '+pool.last[Math.floor(rng()*pool.last.length)];
}

function rollSquads(p,st,s){
var used=namesUsed(st),D=DATA();
codes().forEach(function(c){
var sq=st.sq[c]||(st.sq[c]=[]),rng=rngFor(p.id+':u19roll:'+c+':'+s),size=D&&D.SQUADS&&D.SQUADS[c]?D.SQUADS[c].length||15:15;
var gone=[];
sq.forEach(function(r){
r[R_G]=(r[R_G]|0)+1;
if(r[R_G]<=TUNE.maxAge)r[R_W]=round1(r[R_W]+Math.max(0,rng.normal(TUNE.grow[0],TUNE.grow[1])));
else gone.push(r);
});
st.sq[c]=sq=sq.filter(function(r){return gone.indexOf(r)<0;});
gone.forEach(function(r){st.out.push({code:c,row:r,season:s});});

var templ=gone.slice();
while(sq.length<size){
var t=templ.shift()||sq[Math.floor(rng()*sq.length)]||null;
var age=TUNE.intake[0]+(rng()<0.45?1:0),name=youthName(c,rng,used,sq);
used[name.toLowerCase()]=1;
st.nid=(st.nid|0)+1;
var role=t?t[R_R]:'batter',keeper=t?t[R_K]:0,style=t?t[R_Y]:'medium';
sq.push([c+'-n'+st.nid.toString(36),name,role,keeper,style,t?t[R_B]:'R',t?t[R_A]:'R',age,
worthFor(c,age,3,rng),0,0,0,0]);
}

if(!sq.some(function(r){return r[R_C];})){
var best=null;
sq.forEach(function(r){if(!best||r[R_G]>best[R_G]||(r[R_G]===best[R_G]&&r[R_W]>best[R_W]))best=r;});
if(best)best[R_C]=1;
}
});
}



function ratingsOf(row){
var rng=rngFor('u19r:'+row[R_ID]+':'+row[R_G]),m=row[R_W],role=row[R_R],style=row[R_Y]||'medium';
var talent=rng.normal(0,3),r={},B=PD().BAT_KEYS,W=PD().BOWL_KEYS,k,j,batMean,bowlMean;
if(role==='batter'){batMean=m+talent;bowlMean=m-22;}
else if(role==='pace'||role==='spin'){batMean=m-21+talent*0.5;bowlMean=m+talent;}
else{batMean=m-3+talent;bowlMean=m-3+talent;}
for(j=0;j<B.length;j++){k=B[j];r[k]=batMean+rng.normal(0,3.5)-(k==='temperament'?4:0);}
for(j=0;j<W.length;j++){k=W[j];r[k]=bowlMean+rng.normal(0,3.5);}
if(role==='spin'||role==='allrounder_spin')r.pace=bowlMean-14+rng.normal(0,3);
if(role==='pace'&&style==='fast')r.pace+=4;
r.catching=m-6+rng.normal(0,6)+(row[R_K]?14:0);
for(k in r)r[k]=Math.round(clamp(r[k],10,97));
return r;
}
function batOf(r){return 0.22*r.timing+0.18*r.power+0.18*r.placement+0.16*r.vsPace+0.16*r.vsSpin+0.1*r.temperament;}
function bowlOf(r,style){var spin=style==='offspin'||style==='legspin';return spin?0.3*r.accuracy+0.3*r.movement+0.25*r.variation+0.15*r.stamina:0.3*r.accuracy+0.25*r.pace+0.3*r.movement+0.15*r.stamina;}
function lookOf(row,code){
var h=H(),D=DATA(),n=natOf(code),pool=n?PD().NAMES[n.names]:null,last=String(row[R_N]).split(' ').slice(1).join(' ');
var cm=pool&&pool.comm&&pool.comm.byLast?pool.comm.byLast[last]:null;
var skin=(cm&&D&&D.SKIN&&D.SKIN[cm])||(n?n.skin:{fair:1}),rng=rngFor('u19look:'+row[R_ID]);
var look=h?h.genLook(rng,skin,row[R_G],false):{};

if(row[R_G]<=16||rng()<0.55)look.facialHair='none';
return look;
}
function rowPlayer(row,code){
var role=row[R_R],style=row[R_Y]||(role==='spin'||role==='allrounder_spin'?'offspin':'medium');
var st=PD().STYLES[style]||PD().STYLES.medium,bowls=role!=='batter';
var out={id:'u19-'+row[R_ID],name:row[R_N],short:shortOf(row[R_N]),role:role,style:st.id,bowl:bowls?st.type:null,quota:0,
ratings:ratingsOf(row),age:row[R_G],look:lookOf(row,code),seed:hash(row[R_N]),keeper: !!row[R_K],bat:row[R_B],arm:row[R_A],u19:code};
if(row[R_C])out.realCaptain=true;
return out;
}



function pickXI(sq){
var left=sq.slice(),xi={bat:[],wk:[],ar:[],bowl:[]};
var byW=function(a,b){return b[R_W]-a[R_W]||(a[R_ID]<b[R_ID]? -1:1);};
var take=function(filter,n,into){
left.filter(filter).sort(byW).slice(0,n).forEach(function(r){into.push(r);left.splice(left.indexOf(r),1);});
};
take(function(r){return r[R_K];},1,xi.wk);
take(function(r){return r[R_R]==='batter'&& !r[R_K];},4,xi.bat);
take(function(r){return r[R_R]==='allrounder_pace'||r[R_R]==='allrounder_spin';},2,xi.ar);
var spinIn=xi.ar.some(function(r){return r[R_R]==='allrounder_spin';});
if(!spinIn)take(function(r){return r[R_R]==='spin';},1,xi.bowl);
take(function(r){return r[R_R]==='pace'||r[R_R]==='spin';},4-xi.bowl.length,xi.bowl);
var all=xi.bat.concat(xi.wk,xi.ar,xi.bowl);
if(all.length<11)left.filter(function(r){return!r[R_K]|| !xi.wk.length;}).sort(byW).slice(0,11-all.length).forEach(function(r){
(r[R_R]==='batter'?xi.bat:r[R_R]==='pace'||r[R_R]==='spin'?xi.bowl:xi.ar).push(r);
});
return xi.bat.concat(xi.wk,xi.ar,xi.bowl).slice(0,11);
}

function xi(p,info,format,used){
var st=p&&p.u19,code=info.id,sq=st&&st.sq&&st.sq[code];
if(!sq||sq.length<11)return null;
var out=pickXI(sq).map(function(r){return rowPlayer(r,code);});
var keeper= -1;
out.forEach(function(pl,i){
if(used[pl.short]){var alt=(pl.name.charAt(0)+' '+pl.short).toUpperCase();pl.short=used[alt]?alt+' '+(i+1):alt;}
used[pl.short]=true;
if(pl.keeper){if(keeper<0)keeper=i;else pl.keeper=false;}
});
if(keeper<0)out[Math.min(4,out.length-1)].keeper=true;
if(!out.some(function(pl){return pl.realCaptain;}))out[0].realCaptain=true;
return out;
}

function teamInfo(code){
var n=natOf(code);
if(!n)return null;
return{ref:'u19:'+n.code,kind:'u19',id:n.code,name:n.name+' U19',short:(n.short||n.name)+' U19',code:n.code,kit:n.kit,
strength:strengthOf(n.code),level:'u19',nation:n.code,ground:n.cities[0]+' Oval',city:n.cities[0],stadium:'docks',youth:true};
}







var POS=[0.95,0.95,0.95,0.9,0.85,0.8,0.7,0.5,0.35,0.25,0.2];
var SIM={ODI:{avg:31,sr:90,balls:300,maxO:10,extras:[6,16],cap:90},TEST:{avg:34,sr:46,balls:1080,maxO:0,extras:[8,22],cap:110},k:0.03,rain:[0.25,180,540],soft:0.55};
function xiOf(st,code){var sq=st.sq[code];return sq&&sq.length>=11?pickXI(sq).map(function(r){return{r:r,rt:ratingsOf(r)};}):null;}
function innings(bat,bowl,rng,F,target,ballsCap){
var bw=bowl.filter(function(x){return x.r[R_R]!=='batter';}).sort(function(a,b){return bowlOf(b.rt,b.r[R_Y])-bowlOf(a.rt,a.r[R_Y]);}).slice(0,6);
if(bw.length<5)bowl.filter(function(x){return bw.indexOf(x)<0&& !x.r[R_K];}).slice(0,5-bw.length).forEach(function(x){bw.push(x);});
var bs=mean(bw.slice(0,5).map(function(x){return bowlOf(x.rt,x.r[R_Y]);}));

var extras=Math.round(F.extras[0]+rng()*(F.extras[1]-F.extras[0]));
var Q=Math.min(ballsCap||F.balls,F.balls),runs=extras,wk=0,balls=0,bats=[],tally=bw.map(function(){return[0,0,0];});
var weights=bw.map(function(x){return Math.pow(Math.max(5,bowlOf(x.rt,x.r[R_Y])-20),2);});
var pickBowler=function(){var tot=0,i;for(i=0;i<weights.length;i++)tot+=weights[i];var r=rng()*tot;for(i=0;i<weights.length;i++){r-=weights[i];if(r<=0)return i;}return 0;};
var i=0;
for(;i<11&&wk<10&&balls<Q&& !(target&&runs>=target);i++){
var b=bat[i],d=batOf(b.rt)-bs;
var mu=F.avg*Math.exp(d*SIM.k)*POS[i];
var r= -mu*Math.log(1-rng()*0.995);
r=Math.round(r>F.cap?F.cap+(r-F.cap)*SIM.soft:r);
var sr=clamp(F.sr*Math.exp(d*0.008)*(0.75+rng()*0.5)*(i>=7?0.85:1),30,170);
var bf=Math.max(1,Math.round(r*100/sr)),out=true;
if(balls+bf>=Q){bf=Math.max(0,Q-balls);r=Math.round(bf*sr/100);out=false;}
if(target&&runs+r>=target){r=target-runs;bf=Math.max(1,Math.round(r*100/sr));out=false;}
runs+=r;balls+=bf;
bats.push({x:b,runs:r,balls:bf,out:out,fours:Math.round(r*0.1*(0.6+rng()*0.8)),sixes:Math.round(r*0.02*(rng()*2))});
if(out){wk++;tally[pickBowler()][0]++;}
}

if(wk<10&&i<11&&bats.length&& !bats[bats.length-1].out&&bats.length<11){
var last=bats[bats.length-1],part=Math.round(last.runs*(0.2+rng()*0.3)),pb=Math.round(last.balls*0.4);
last.runs-=part;last.balls=Math.max(1,last.balls-pb);
bats.push({x:bat[i],runs:part,balls:Math.max(1,pb),out:false,fours:Math.round(part*0.08),sixes:0});
}

var maxB=F.maxO?F.maxO*6:Infinity,left=balls,share=bw.map(function(x,j){return j<5?1:0.4;});
var tot=share.reduce(function(a,v){return a+v;},0);
bw.forEach(function(x,j){var q=Math.min(maxB,Math.round(balls*share[j]/tot));tally[j][1]=q;left-=q;});
for(var j2=0;left>0&&j2<40;j2++){var k=j2%bw.length;if(tally[k][1]<maxB){var add=Math.min(left,maxB-tally[k][1]);tally[k][1]+=add;left-=add;}}
var rest=runs;
bw.forEach(function(x,j){
var f=tally[j][1]/Math.max(1,balls)*(1.15-(bowlOf(x.rt,x.r[R_Y])-bs)*0.01);
tally[j][2]=j===bw.length-1?0:Math.max(0,Math.round(runs*f));
rest-=tally[j][2];
});
tally[bw.length-1][2]=Math.max(0,rest);
return{runs:runs,wk:wk,balls:balls,bats:bats,bowls:bw.map(function(x,j){return{x:x,wkts:tally[j][0],balls:tally[j][1],runs:tally[j][2]};})};
}


function simMatch(st,a,b,format,seed){
var A=xiOf(st,a),B=xiOf(st,b);
if(!A|| !B)return null;
var rng=rngFor('u19sim:'+seed),F=SIM[format==='TEST'?'TEST':'ODI'],first=rng()<0.5?'A':'B',inns=[];
var side=function(s){return s==='A'?A:B;},other=function(s){return s==='A'?'B':'A';};
var res={winner:null,drawn:false};
if(format!=='TEST'){
var i1=innings(side(first),side(other(first)),rng,F,null);
var i2=innings(side(other(first)),side(first),rng,F,i1.runs+1);
i1.side=first;i2.side=other(first);inns=[i1,i2];
res.winner=i2.runs>i1.runs?other(first):i2.runs<i1.runs?first:null;
}else{

var budget=4*90*6-(rng()<SIM.rain[0]?Math.round(SIM.rain[1]+rng()*(SIM.rain[2]-SIM.rain[1])):0);
var j1=innings(side(first),side(other(first)),rng,F,null,budget);budget-=j1.balls;
var j2=innings(side(other(first)),side(first),rng,F,null,budget);budget-=j2.balls;
j1.side=first;j2.side=other(first);inns=[j1,j2];
var j3=budget>60?innings(side(first),side(other(first)),rng,F,null,budget):null;
if(j3){budget-=j3.balls;j3.side=first;inns.push(j3);}
var lead=j1.runs+(j3?j3.runs:0)-j2.runs;
var j4=j3&&j3.wk>=10&&budget>30?innings(side(other(first)),side(first),rng,F,Math.max(1,lead+1),budget):null;
if(j4){j4.side=other(first);inns.push(j4);}
if(j3&&j3.wk>=10&&lead<0)res.winner=other(first);
else if(j4&&j4.runs>lead)res.winner=other(first);
else if(j4&&j4.wk>=10)res.winner=first;
else if(!j3&&j2.wk>=10&&j2.runs<j1.runs-200)res.winner=first;
else res.drawn=true;
}
var ref=function(s){return'u19:'+(s==='A'?a:b);};
var lines=[],scores=[];
inns.forEach(function(I){
var bc=I.side==='A'?a:b,fc=I.side==='A'?b:a;
scores.push({side:ref(I.side),runs:I.runs,wk:I.wk,balls:I.balls});
I.bats.forEach(function(x){lines.push(['u19-'+x.x.r[R_ID],x.x.r[R_N],bc,x.runs,x.balls,x.out?1:0,x.fours,x.sixes,0,0,0,0,1]);});
I.bowls.forEach(function(x){if(x.balls>0)lines.push(['u19-'+x.x.r[R_ID],x.x.r[R_N],fc,0,0,0,0,0,x.wkts,x.balls,x.runs,0,0]);});
});
var wn=res.winner?(res.winner==='A'?a:b):null,lastI=inns[inns.length-1];
var text= !wn?(res.drawn?'Match drawn':'Match tied')
:format!=='TEST'?teamName(wn)+' won by '+(lastI.side===res.winner?(10-lastI.wk)+' wicket'+(10-lastI.wk===1?'':'s'):(inns[0].runs-inns[1].runs)+' runs')
:teamName(wn)+' won';
return{winner:wn?'u19:'+wn:null,drawn:res.drawn,tied: !wn&& !res.drawn,scores:scores,lines:lines,text:text,inns:inns,a:a,b:b};
}










var RB_REV=3;
var YOUTH_SEED={hs:[204,1],bb:[8,24],ths:[290,0],tt:[436,6]};
var EV_IDS=['u19wc','u19q'];
function seedRecords(p){
var rng=rngFor(p.id+':u19book'),cs=codes(),used={};
var who=function(){var c=cs[Math.floor(rng()*cs.length)];return[youthName(c,rng,used,[]),c];};
var vs=function(c){var o=cs.filter(function(x){return x!==c;});return o[Math.floor(rng()*o.length)];};
var when=function(){return-2*Math.floor(rng()*6);};
var a=who(),b=who(),c=who(),tc=cs[Math.floor(rng()*cs.length)],Y0=YOUTH_SEED;
var rb={hs:[Y0.hs[0],Y0.hs[1],a[0],a[1],vs(a[1]),when()],bb:[Y0.bb[0],Y0.bb[1],b[0],b[1],vs(b[1]),when()],ths:[Y0.ths[0],Y0.ths[1],c[0],c[1],vs(c[1]),when()],
tt:[Y0.tt[0],Y0.tt[1],tc,vs(tc),when()],ev:seedEvents(p,used),rv:RB_REV};

var d=who(),e=who();
rb.wr=[506,d[0],d[1],0];rb.ww=[22,e[0],e[1],0];
syncWc(rb);
return rb;
}
function ER(){var E=TC.EventRecords;return E&&typeof E.seed==='function'?E:null;}
function seedEvents(p,used){
var E=ER(),R=Tr(),out={};
if(!E)return out;
used=used||{};
EV_IDS.forEach(function(id){
var d=R?R.DEFS[id]:null;
out[id]=E.seed(id,{name:d?d.name:id,short:d?d.short:null,format:'ODI',youth:true,every:2,codes:codes(),seed:p.id,y0:p.y0,
nameFn:function(c,salt){return youthName(c,rngFor(p.id+':u19ev:'+salt),used,[]);}});
});
return out;
}

function syncWc(rb){
var E=ER(),B=rb&&rb.ev?rb.ev.u19wc:null;
if(!E|| !E.valid(B))return;
var a=B.r.er,b=B.r.ew;
rb.wr=[a.v,a.n||'',a.c||'',a.s>0?a.s:0];
rb.ww=[b.v,b.n||'',b.c||'',b.s>0?b.s:0];
}



function evBookMatch(p,st,comp,lines,scores,mine){
var E=ER(),T=comp&&comp.t,B=st&&st.rb&&st.rb.ev&&T?st.rb.ev[comp.compId]:null;
if(!E|| !E.valid(B))return[];
var tally=[];
Object.keys(T.ps||{}).forEach(function(id){var x=T.ps[id];if(Array.isArray(x))tally.push({id:id,n:x[1],c:x[0],r:x[5]|0,w:x[13]|0,x6:x[10]|0,ct:x[18]|0});});
var falls=E.match(B,{s:p.season,ek:p.season,tally:tally,you:function(id){return id===p.id;},natName:teamName,dif:mine&&mine.dif?mine.dif:null},
{lines:lines,scores:scores});
if(comp.compId==='u19wc')syncWc(st.rb);

var inIt=T.teams.indexOf('u19:'+p.nation)>=0;
falls.forEach(function(f){if(!f.y&&(eligible(p)||inIt))news(p,'world',f.text,'record');});
return falls;
}

function eventBook(p,id){
if(!on(p))return null;
var st=p.u19,E=ER();
if(!E|| !st.rb)return null;
if(!isObj(st.rb.ev))st.rb.ev={};
if(!E.valid(st.rb.ev[id])&&EV_IDS.indexOf(id)>=0){var fresh=seedEvents(p,{});st.rb.ev[id]=fresh[id];}
return E.valid(st.rb.ev[id])?st.rb.ev[id]:null;
}

function eventBooks(p){
var E=ER();
if(!E|| !on(p))return[];
return EV_IDS.map(function(id){var B=eventBook(p,id);return B?E.view(B,{season:p.season,y0:p.y0,you:function(x){return x===p.id;},natName:teamName}):null;}).filter(Boolean);
}



function migrateBook(p,st){
var rb=st.rb,E=ER();
if(!isObj(rb)||rb.rv===RB_REV)return;
var fresh=seedRecords(p);
['hs','bb','ths','tt'].forEach(function(k){
var cur=rb[k],sIdx=k==='tt'?4:5;
if(!Array.isArray(cur)|| !(num(cur[sIdx],0)>0))rb[k]=fresh[k];
});
if(!isObj(rb.ev)|| !E|| !EV_IDS.every(function(id){return E.valid(rb.ev[id]);}))rb.ev=fresh.ev;
else EV_IDS.forEach(function(id){if(fresh.ev[id])E.reseed(rb.ev[id],fresh.ev[id]);});
if(E){
var B=rb.ev.u19wc,mine=function(nm){return!!nm&&String(nm)===String(p.name);};
[['wr','er',13],['ww','ew',13]].forEach(function(x){
var o=rb[x[0]];

if(Array.isArray(o)&&num(o[3],0)>0&&E.valid(B))B.r[x[1]]={v:o[0]|0,x:0,id:mine(o[1])?p.id:null,n:o[1],c:o[2],vs:null,s:o[3],ek:o[3],y:mine(o[1])?1:0};
});
backfill(p,rb);
}
rb.rv=RB_REV;
syncWc(rb);
}

function backfill(p,rb){
var E=ER(),CS=p.stats&&isObj(p.stats.cs)?p.stats.cs:null;
if(!E|| !CS)return;
Object.keys(CS).forEach(function(s){
var L=CS[s];
if(!isObj(L))return;
EV_IDS.forEach(function(id){
var B=rb.ev[id],line=L[id+'|ODI|u19'],sea= +s;
if(!E.valid(B)|| !isObj(line)|| !isObj(line.bat)|| !isObj(line.bowl))return;
var me={id:p.id,n:p.name,c:p.nation,vs:null,s:sea,ek:sea,y:1};
var put=function(k,v,x){var e=clone(me);e.v=v;e.x=x;E.adopt(B,k,e);};
if(line.bat.inns>0&&line.bat.hs>0)put('hs',line.bat.hs|0,line.bat.hsNo?1:0);
if(line.bat.runs>0)put('er',line.bat.runs|0,0);
if(line.bat.sixes>0)put('e6',line.bat.sixes|0,0);
if(line.bowl.wkts>0)put('ew',line.bowl.wkts|0,0);
if(line.bowl.bbW>0&&line.bowl.bbR!==null)put('bb',line.bowl.bbW|0,line.bowl.bbR|0);
});
});
}

function book(p,st,lines,scores,format,wc){
var rb=st.rb,out=[],s=p.season,odi=format!=='TEST',E0=ER(),cd=null;
try{cd=E0&&typeof E0.cardFrom==='function'?E0.cardFrom(scores,lines,teamName):null;}catch(eC){cd=null;}
(lines||[]).forEach(function(x){
var code=x[2],vs=null;
(scores||[]).forEach(function(sc){if(codeOf(sc.side)!==code)vs=codeOf(sc.side);});
if(x[12]){
var k=odi?'hs':'ths',cur=rb[k];
if(x[3]>cur[0]){rb[k]=[x[3],x[5]?0:1,x[1],code,vs,s,cd];out.push({k:k,id:x[0],text:(odi?'the highest score in a Youth ODI: ':'the highest score in a Youth Test: ')+x[3]+(x[5]?'':'*')});}
}else if(odi&&(x[9]|0)>0&&(x[8]>rb.bb[0]||(x[8]===rb.bb[0]&&x[10]<rb.bb[1]))){
rb.bb=[x[8],x[10],x[1],code,vs,s,cd];
out.push({k:'bb',id:x[0],text:'the best bowling in a Youth ODI: '+x[8]+'/'+x[10]});
}
});
if(odi)(scores||[]).forEach(function(sc){
if(sc.runs>rb.tt[0]){var o=(scores||[]).filter(function(y){return y!==sc;})[0];rb.tt=[sc.runs,sc.wk,codeOf(sc.side),o?codeOf(o.side):null,s,cd];out.push({k:'tt',id:null,text:'the highest Youth ODI total: '+sc.runs+'/'+sc.wk});}
});
return out;
}


function hostFor(p,st,s){
if(st.hosts[s]&&natOf(st.hosts[s]))return st.hosts[s];


var prev=st.hosts[s-2]||null,cs=ranking(st).slice(0,12).filter(function(c){return c!==prev;});
if(!cs.length)cs=codes().filter(function(c){return c!==prev;});
var h=cs[hash(p.id+':u19host:'+s)%cs.length];
st.hosts[s]=h;
return h;
}

function ranking(st){
var D=DATA(),base=Array.isArray(st.last)&&st.last.length?st.last.slice():(D?D.FINISH.slice():[]);
codes().slice().sort(function(a,b){return strengthOf(b)-strengthOf(a)||(a<b? -1:1);}).forEach(function(c){if(base.indexOf(c)<0)base.push(c);});
return base.filter(function(c,i,a){return natOf(c)&&a.indexOf(c)===i;});
}



var DIRECT=12,WC_TEAMS=16;
function directFor(p,st,s){
var host=hostFor(p,st,s),rk=ranking(st),direct=[host];
rk.forEach(function(c){if(direct.length<DIRECT&&direct.indexOf(c)<0)direct.push(c);});
return{host:host,direct:direct,rank:rk};
}


function regionalGroups(field,rk){
var D=DATA(),order=['africa','europe','americas','asia','eap'];
var sorted=field.slice().sort(function(a,b){
var ra=order.indexOf((D&&D.REGION[a])||'asia'),rb=order.indexOf((D&&D.REGION[b])||'asia');
return ra-rb||rk.indexOf(a)-rk.indexOf(b);
});
var half=Math.ceil(sorted.length/2),g=[sorted.slice(0,half),sorted.slice(half)];
return g.map(function(x){return x.sort(function(a,b){return rk.indexOf(a)-rk.indexOf(b);}).map(function(c){return'u19:'+c;});});
}
function regionWords(group){
var D=DATA(),seen=[];
group.forEach(function(ref){var r=D&&D.REGION[codeOf(ref)];if(r&&seen.indexOf(r)<0)seen.push(r);});
return seen.map(function(r){return D.REGION_NAME[r];});
}
function weeksOf(p,id){
var C=TC.ProCal,r=C&&typeof C.weekRange==='function'?C.weekRange(id,p.cur&&p.cur.order===2?2:1):null;
return r||WEEKS[id]||[99,99];
}

function insertWindow(p,win){
var list=p.cur.windows,end=(WEEKS[win.id]||[99,99])[1],at=list.length;
for(var i=0;i<list.length;i++){var r=weeksOf(p,list[i].id);if(r[0]>end){at=i;break;}}
list.splice(at,0,win);
}
function seriesOpp(p,st,s,avoid){
var mine=p.nation,cs=codes().filter(function(c){return c!==mine&&(!avoid||avoid.indexOf(c)<0);});
if(!cs.length)cs=codes().filter(function(c){return c!==mine;});
var me=strengthOf(mine);
cs.sort(function(a,b){return Math.abs(strengthOf(a)-me)-Math.abs(strengthOf(b)-me)||(a<b? -1:1);});
var near=cs.slice(0,Math.min(8,cs.length));
return near[hash(p.id+':u19opp:'+s)%near.length];
}


function keptDraw(st,s){
var wd=st&&isObj(st.wd)?st.wd:null;
if(!wd||wd.s!==s||typeof wd.host!=='string'|| !Array.isArray(wd.teams)||wd.teams.length!==WC_TEAMS)return null;
return wd.teams.every(function(c){return typeof c==='string'&& !!natOf(c);})?wd:null;
}
function closedIn(st,s){return!!st&&Array.isArray(st.hist)&&st.hist.some(function(h){return isObj(h)&&h.s===s;});}
function namedFor(p,id){
return Array.isArray(p.callups)&&p.callups.some(function(c){return isObj(c)&&c.level==='u19'&&c.season===p.season&&isObj(c.event)&&c.event.id===id;});
}






function replayFix(p){
if(!on(p)|| !p.cur||p.cur.season!==p.season|| !isWcSeason(p.season)|| !closedIn(p.u19,p.season))return false;
var comp=p.cur.comps&&p.cur.comps.yw,w=null;
if(!isObj(comp)||comp.done|| !Array.isArray(p.cur.windows)|| !Array.isArray(p.cur.queue))return false;
p.cur.windows.forEach(function(x){if(isObj(x)&&x.comp==='yw')w=x;});

if(!w||w.status!=='active'||(w.left&& !p.cur.queue.some(function(f){return isObj(f)&&f.comp==='yw';})))return false;
p.cur.queue=p.cur.queue.filter(function(f){return!(isObj(f)&&f.comp==='yw');});
if(w.involved)w.left=true;
return true;
}

function season(p){
if(!p|| !p.cur|| !PD()|| !DATA())return;
if(p.g==='f')return;
if(!on(p)){
if(!eligible(p))return;
p.u19=newState(p);
p.u19.s=p.season;
}else{
var st0=p.u19;
if(!Array.isArray(st0.out))st0.out=[];
for(var guard=0;st0.s<p.season&&guard<6;guard++){st0.s++;rollSquads(p,st0,st0.s);}
st0.s=p.season;
}
var st=p.u19,s=p.season,R=Tr(),cs=p.cur.comps,me=eligible(p),mine=p.nation;
if(isWcSeason(s)){
var Q=st.q&&st.q.s===s&&Array.isArray(st.q.qualified)&&st.q.qualified.length?st.q:null,dq=directFor(p,st,s);
var direct=Q?Q.direct.slice():dq.direct,host=Q?Q.host:dq.host,rk=dq.rank;
var teams=direct.slice();


(Q?Q.qualified.concat(rk):rk).forEach(function(c){if(teams.length<WC_TEAMS&&teams.indexOf(c)<0)teams.push(c);});
teams.sort(function(a,b){return rk.indexOf(a)-rk.indexOf(b);});



var wd=keptDraw(st,s);
if(wd){host=wd.host;teams=wd.teams.slice();}
var T=R?R.create('u19wc',{season:s,teams:teams.map(function(c){return'u19:'+c;}),host:host,seed:hash(p.id+':u19wc:'+s),weeks:WEEKS.u19w}):null;
if(T){
st.wd={s:s,host:host,teams:teams.slice()};
cs.yw={key:'yw',type:'event',u19:true,compId:'u19wc',t:T,champion:null,done:false};
insertWindow(p,{id:'u19w',comp:'yw',y:true,status:'pending',involved:null,mode:null,games:0});
}
if(me&&(!T||T.teams.indexOf('u19:'+mine)<0)){
cs.ya={key:'ya',type:'series',u19:true,compId:'u19odi',opp:seriesOpp(p,st,s,T?T.teams.map(codeOf):null),home:s%4===0,games:3,results:[],mode:null,done:false};
insertWindow(p,{id:'u19a',comp:'ya',y:true,status:'pending',involved:null,mode:null,games:0});
}
}else{
if(me){
var opp=seriesOpp(p,st,s,null),home=s%4===1;
cs.ya={key:'ya',type:'series',u19:true,compId:'u19odi',opp:opp,home:home,games:3,results:[],mode:null,done:false};
cs.yt={key:'yt',type:'series',u19:true,compId:'u19test',opp:opp,home:home,games:2,results:[],mode:null,done:false};
insertWindow(p,{id:'u19a',comp:'ya',y:true,status:'pending',involved:null,mode:null,games:0});
insertWindow(p,{id:'u19t',comp:'yt',y:true,status:'pending',involved:null,mode:null,games:0});
}
if(R){


var nQ=R.DEFS&&R.DEFS.u19q?R.DEFS.u19q.teams:10;
var nx=directFor(p,st,s+1),field=nx.rank.filter(function(c){return nx.direct.indexOf(c)<0;}).slice(0,nQ);
if(field.length===nQ){
var groups=regionalGroups(field,nx.rank),qhost=codeOf(groups[0][0]);
var TQ=R.create('u19q',{season:s,teams:groups[0].concat(groups[1]),host:qhost,seed:hash(p.id+':u19q:'+s),weeks:WEEKS.u19q,groups:groups});
if(TQ){
cs.yq={key:'yq',type:'event',u19:true,compId:'u19q',t:TQ,champion:null,done:false};
insertWindow(p,{id:'u19q',comp:'yq',y:true,status:'pending',involved:null,mode:null,games:0});
st.q={s:s+1,host:nx.host,direct:nx.direct.slice(),field:field.slice(),groups:groups.map(function(g){return g.map(codeOf);}),qualified:null};
}
}
}
}
}


function afterWorld(p){
var st=p&&p.u19;
if(!on(p)|| !Array.isArray(st.out)|| !st.out.length)return;
var Wd=TC.World,h=H(),live= !!(h&&h.worldOn(p)&&Wd&&typeof Wd.youthJoin==='function');
st.out.forEach(function(o){
var r=o.row;
if(!live||r[R_W]<TUNE.grad.bar)return;
var id=null;
try{
id=Wd.youthJoin({key:p.id+':'+r[R_ID],nation:o.code,name:r[R_N],role:r[R_R],keeper: !!r[R_K],style:r[R_Y]||null,
hands:(r[R_B]||'R')+(r[R_A]||'R'),age:r[R_G],worth:r[R_W],potential:r[R_W]+TUNE.grad.room+(r[R_M]>6?1:0),season:o.season,
look:lookOf(r,o.code)});
}catch(e){id=null;}
if(id)st.grads.push([r[R_ID],id,r[R_N],o.code,o.season]);
});


if(st.grads.length>TUNE.grads){
var over=st.grads.length-TUNE.grads,kept=[];
st.grads.forEach(function(g){if(over>0&&g[3]!==p.nation){over--;return;}kept.push(g);});
if(over>0)kept.splice(0,over);
st.grads=kept;
}
st.out=[];
}



function caseOf(p){
var h=H(),T=TUNE.pick,o=h?h.selOvr(p):40,form=num(p.form,50);
var log=(p.stats&&Array.isArray(p.stats.log)?p.stats.log:[]).filter(function(e){return e.level!=='u19'&&e.level!=='international';}).slice(-6);
var perf=log.length?mean(log.map(function(e){var v=num(e.perf,50);return e.level==='school'?50+(v-50)*T.school:v;})):50;
var c=o+(form-50)*T.formK+(perf-50)*T.perfK+(h&&h.activeContract(p,'domestic')?T.dom:0)-(T.young[p.age]||0);
var me=p.u19&&p.u19.me,inSq= !!me&& !!me.in&&(me.in===p.season||me.in===p.season-1);
return{score:round1(c),bar:round1(levelMean(p.nation)-T.gap),in:inSq,perf:round1(perf)};
}

function busy(p,w){
var r=WEEKS[w.id]||[0,0],hit=null;
p.cur.windows.forEach(function(x){
if(x===w||x.y|| !x.involved||x.left||x.status==='pending')return;
var xr=weeksOf(p,x.id);
if(xr[0]<=r[1]&&xr[1]>=r[0])hit=x;
});
return hit;
}



function holds(p){
if(!eligible(p)|| !on(p)|| !p.cur|| !isWcSeason(p.season))return false;
var comp=p.cur.comps.yw,w=null;
if(!comp|| !comp.t||comp.done||comp.t.teams.indexOf('u19:'+p.nation)<0)return false;
p.cur.windows.forEach(function(x){if(x.comp==='yw')w=x;});
if(!w||w.status==='done')return false;
if(w.status==='active')return!!w.involved;
var c=caseOf(p);
return c.score>=c.bar||c.in;
}




function quiet(p,fx){
if(!on(p)|| !p.cur)return false;
if(fx&&fx.level==='u19')return true;
var q=Array.isArray(p.cur.queue)?p.cur.queue[0]:null;
if(q&&q.level==='u19')return true;
var P=TC.Pro,calls=[];
try{calls=P&&typeof P.pendingCallups==='function'?P.pendingCallups(p):[];}catch(e){calls=[];}
if(calls.some(function(c){return c&&c.level==='u19';}))return true;
if(!eligible(p)|| !Array.isArray(p.cur.windows))return false;
var pl=Array.isArray(p.cur.played)?p.cur.played:[],L=pl[pl.length-1],wk=L&&L.wk?L.wk:null;
if(!wk)return false;
return p.cur.windows.some(function(w){
var r=w&&w.y?WEEKS[w.id]:null,comp=r?p.cur.comps[w.comp]:null;
if(!r||w.status==='done'||w.involved===false||wk<r[0]-1||wk>r[1])return false;
return!(comp&&comp.type==='event')|| !!(comp.t&&comp.t.teams.indexOf('u19:'+p.nation)>=0);
});
}


function pick(p,w){
var h=H();
if(!eligible(p))return{picked:false,why:'age'};
if(h&&h.formOut(p))return{picked:false,why:'injured'};
var b=busy(p,w);
if(b)return{picked:false,why:b.mode==='atour'?'atour':'senior'};
var c=caseOf(p),cut=c.in?c.bar-TUNE.pick.keep:c.bar;
return{picked:c.score>=cut,why:c.score>=cut?(c.in?'kept':'picked'):'short',score:c.score,bar:c.bar};
}


var LINES={
callup:['Called up by the {nation} Under-19s for the {what}. The blazer is two sizes too big. The team manager says you will grow into it.',
'The {nation} U19 selectors have rung the house. Your mum answered. She has told the neighbours, the postman and a man fixing the road.',
'{name} is named in the {nation} Under-19 squad for the {what}. The letter came on school paper. Somebody has signed it in fountain pen.'],
callup_wc:['{name} is in the {nation} squad for the Under-19 World Cup in {host}. The kit arrives in a box marked FRAGILE. It is a tracksuit.',
'Picked for the Under-19 World Cup. The coach says to pack sun cream, a jumper and "a sensible attitude". Two out of three.'],
callup_q:['{name} is in the {nation} Under-19 squad for the World Cup Qualifier. Win your group and the World Cup is next season.'],
kept:['Kept in the {nation} Under-19 squad for the {what}. The selector nodded at you in the car park. That is the call-up now.'],
short:['The {nation} Under-19 squad for the {what} is out. Your name is not on it yet. The selector says "runs, and keep the shirt tucked in".'],
senior:['No Under-19s for you this time: the senior side has first call. The youth coach sends a thumbs up by text. Just the thumb.'],
qualified:['{nation} U19 are through to the Under-19 World Cup. The team bus played the same song eleven times on the way home.'],
out_q:['{nation} U19 miss out on the Under-19 World Cup: {why}. The coach says the next one is in two years. It is.'],
champs:['UNDER-19 WORLD CUP CHAMPIONS. {nation} U19 beat {opp} in the final in {host}. The little silver urn has been passed round the bus four times.'],
wc_out:['{nation} U19 go out of the Under-19 World Cup: {why}. The flight home is long. The card games are longer.'],
hundred:['{name} makes {runs} for {nation} U19 against {opp}. The scouts in the stand wrote it down. One of them underlined it.'],
fivefor:['{name} takes {fig} for {nation} U19 against {opp}. Somebody from the province was there. He left at lunch to make a phone call.']
};
function say(p,key,vars,salt){
var list=LINES[key];
if(!list)return'';
var v={name:p.name,short:p.short,nation:natName(p.nation)};
for(var k in vars)v[k]=vars[k];
return ownW(fill(list[hash(p.id+':'+key+':'+p.season+':'+(salt||''))%list.length],v),p);
}
function news(p,kind,text,tag){var h=H();if(h&&text)h.addNews(p,kind,text,tag||'u19');}
function timeline(p,kind,text){var h=H();if(h)h.timelineAdd(p,kind,text);}
function feed(p,ev){if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function'){try{TC.ProFeed.onEvent(p,ev);}catch(e){}}}
function whatOf(comp){
if(comp.type==='event')return comp.compId==='u19q'?'Under-19 World Cup Qualifier':'Under-19 World Cup';
var opp=natName(comp.opp);
return(comp.compId==='u19test'?'Youth Tests':'Youth ODIs')+' '+(comp.home?'against ':'in ')+opp;
}
function open(p,w,comp){
var h=H(),st=p.u19,ref='u19:'+p.nation;
w.status='active';
w.team=ref;
w.mode=null;
var inField=comp.type!=='event'||(comp.t&&comp.t.teams.indexOf(ref)>=0);
comp.qualified=comp.type==='event'?inField:undefined;



if(comp.type==='event'&&comp.compId==='u19wc'&&inField&&closedIn(st,p.season)){
var was=false;
st.hist.forEach(function(x){if(isObj(x)&&x.s===p.season&&x.you)was=true;});
w.sel=was?{picked:true,why:'kept'}:{picked:false,why:eligible(p)?'short':'age'};
w.involved=was;w.mode=was?'u19':null;w.left=was;
return;
}

var prior=null;
p.cur.windows.forEach(function(x){if(x!==w&&x.y&&x.status!=='pending'&&p.cur.comps[x.comp]&&p.cur.comps[x.comp].opp===comp.opp&&comp.type==='series')prior=x;});
var sel= !inField?{picked:false,why:'field'}:prior&&prior.sel&&(prior.sel.picked||prior.sel.why==='senior'||prior.sel.why==='atour')&& !busy(p,w)&&eligible(p)&& !(h&&h.formOut(p))
?{picked: !!prior.sel.picked,why:prior.sel.picked?'kept':prior.sel.why}:pick(p,w);
w.sel={picked: !!sel.picked,why:sel.why};
w.involved= !!sel.picked;
if(w.involved)w.mode='u19';
var what=whatOf(comp),host=comp.type==='event'&&comp.t?comp.t.host:comp.home?p.nation:comp.opp;
if(w.involved){
var me=st.me,newcomer= !me.in||me.in<p.season-1,ev=comp.type==='event';
me.in=p.season;
if(!me.first)me.first=p.season;
var fmt=comp.compId==='u19test'?'TEST':'ODI';

if(ev&&namedFor(p,comp.compId))prior=w;
if(!prior&&(ev||newcomer)){
var tr=ev&&Tr()?Tr().trophy(comp.compId):null;
var o={level:'u19',format:fmt,team:ref,teamName:teamName(p.nation),host:host||p.nation,
squad:teamName(p.nation)+(ev?' squad · '+what:' squad v '+natName(comp.opp)),opp:comp.type==='series'?comp.opp:null};
if(ev)o.event={id:comp.compId,name:comp.t.name,short:comp.t.short,host:comp.t.host||null,format:comp.t.format,trophy:tr?tr.name:null,shape:tr?tr.shape:null,youth:true};
if(h)h.emitCallup(p,o);
news(p,'callup',say(p,comp.compId==='u19wc'?'callup_wc':comp.compId==='u19q'?'callup_q':'callup',{what:what,host:natName(host)}),'u19');
timeline(p,'callup',ev?teamName(p.nation)+': '+what:'Under-19 call-up: '+teamName(p.nation)+' v '+natName(comp.opp));
}else if(!prior)news(p,'callup',say(p,'kept',{what:what}),'u19');
}else if(inField&&eligible(p)&& !prior){
if(sel.why==='senior')news(p,'press',say(p,'senior',{}),'u19');
else if(sel.why==='short'&&p.age>=16)news(p,'dropped',say(p,'short',{what:what}),'u19');
}
if(comp.type==='series'&&w.involved){
for(var g=0;g<comp.games;g++)p.cur.queue.push(fixture(p,w,comp,g));
}
if(comp.type==='event'&&eligible(p)&&inField&&comp.compId==='u19wc')news(p,'world','The Under-19 World Cup starts in '+natName(comp.t.host)+': '+(comp.t.teams.length===16?'sixteen sides, four groups, a Super 8':'twelve sides, three groups, a Super Six')+' and one small silver urn.','event');
}
function fixture(p,w,comp,g){
var test=comp.compId==='u19test';
return{key:p.season+':'+comp.key+':g'+g,window:w.id,comp:comp.key,compId:comp.compId,level:'u19',format:test?'TEST':'ODI',
team:'u19:'+p.nation,opp:'u19:'+comp.opp,home:comp.home,round:g,ko:null,stage:ordinal(g+1)+(test?' Youth Test':' Youth ODI'),gameNo:g};
}

function simSeries(p,w,comp){
var st=p.u19;
while(comp.results.length<comp.games){
var g=comp.results.length,m=simMatch(st,p.nation,comp.opp,comp.compId==='u19test'?'TEST':'ODI',p.id+':'+p.season+':'+comp.key+':'+g);
if(!m){comp.results.push({winner:'draw',you:false});continue;}
comp.results.push({winner:m.winner||(m.drawn?'draw':'tie'),you:false});
tally(st,m);
book(p,st,m.lines,m.scores,comp.compId==='u19test'?'TEST':'ODI',false);
}
comp.done=true;
return false;
}

function tally(st,m){
var seen={};
(m.lines||[]).forEach(function(x){
var id=String(x[0]).replace(/^u19-/,''),c=x[2],sq=st.sq[c],row=null;
if(!sq)return;
for(var i=0;i<sq.length;i++)if(sq[i][R_ID]===id){row=sq[i];break;}
if(!row)return;
if(!seen[id]){row[R_M]++;seen[id]=1;}
row[R_RU]+=x[3]|0;row[R_WK]+=x[8]|0;
});
}
function close(p,w,comp){
var ref='u19:'+p.nation;
w.status='done';
if(comp.type==='series'){
if(!comp.done&&comp.results.length<comp.games)simSeries(p,w,comp);
var us=0,them=0,drawn=0;
comp.results.forEach(function(r){if(r.winner===ref)us++;else if(r.winner==='draw'||r.winner==='tie')drawn++;else them++;});
comp.summary={us:us,them:them,drawn:drawn};
comp.done=true;
if(w.involved&&comp.games>1)news(p,'press',teamName(p.nation)+' '+(us>them?'win':us<them?'lose':'draw')+' the '+(comp.compId==='u19test'?'Youth Test':'Youth ODI')+' series against '+teamName(comp.opp)+' '+Math.max(us,them)+'\u2013'+Math.min(us,them)+(drawn?' ('+drawn+' drawn)':'')+'.','u19');
}
}

function simFixture(p,w,comp,f){
var R=Tr(),T=comp.t,st=p.u19;
var m=simMatch(st,codeOf(f.a),codeOf(f.b),T.format,p.id+':'+p.season+':'+comp.key+':'+f.k);
if(!m){R.record(T,f.k,{winner:f.a,scores:[],lines:[],text:teamName(codeOf(f.a))+' won'});return;}
R.record(T,f.k,{winner:m.winner,tied:m.tied,drawn:m.drawn,scores:m.scores,lines:m.lines,text:m.text});
tally(st,m);
book(p,st,m.lines,m.scores,T.format,comp.compId==='u19wc');
evBookMatch(p,st,comp,m.lines,m.scores,null);
headline(p,comp,f,m);
}


function headline(p,comp,f,m){
if(comp.compId!=='u19wc'|| !eligible(p))return;
var T=comp.t,st=T.stages[f.s]||{},mine=f.a==='u19:'+p.nation||f.b==='u19:'+p.nation;


if(st.id==='final'){comp.fin=bestOf(m,m.winner?codeOf(m.winner):null);return;}
var best=bestOf(m,null),big=best&&(best.x[12]?best.x[3]>=125:best.x[8]>=6);
if(st.id!=='semi'&& !mine&& !(big&&(comp.hl|0)<3))return;
if(big&&st.id!=='semi'&& !mine)comp.hl=(comp.hl|0)+1;
var W=m.winner?codeOf(m.winner):null,L=W?(W===codeOf(f.a)?codeOf(f.b):codeOf(f.a)):null;
var stage=st.id==='semi'?'a semi-final':st.id==='super6'?'the Super Six':st.id==='super8'?'the Super 8':'Group '+String(f.g||'').replace(/^g/,'');
var text;
if(best&&W&&best.x[2]===W)text='UNDER-19 WORLD CUP: '+best.x[1]+'\u2019s '+figOf(best.x)+' sinks '+teamName(L)+' ('+stage+').';
else if(best)text='UNDER-19 WORLD CUP: '+figOf(best.x)+' from '+best.x[1]+' ('+teamName(best.x[2])+') in a losing cause ('+stage+'). '+m.text+'.';
else text='UNDER-19 WORLD CUP ('+stage+'): '+m.text+'.';
news(p,'world',text,'event');
}

function bestOf(m,side){
var best=null;
(m.lines||[]).forEach(function(x){
if(side&&x[2]!==side)return;
var v=x[12]?x[3]:x[8]*25;
if((x[12]&&x[3]>=100)||(!x[12]&&x[8]>=5)){if(!best||v>best.v)best={v:v,x:x};}
});
return best;
}
function figOf(x){return x[12]?x[3]+(x[5]?'':'*'):x[8]+'/'+x[10];}

function eventClose(p,w,comp){
var T=comp.t,st=p.u19,ref='u19:'+p.nation,R=Tr();
if(!T|| !st)return;
if(comp.compId==='u19q'){
var q=st.q&&st.q.s===p.season+1?st.q:null,through=[];
Object.keys(T.groups).forEach(function(k){R.table(T,k).forEach(function(r){if(r.rank<=2)through.push(r.code);});});
if(q)q.qualified=through.slice(0,4);
if(T.teams.indexOf(ref)>=0&&(w.involved||eligible(p))){
if(through.indexOf(p.nation)>=0){
if(!comp.qn){
comp.qn=true;
news(p,w.involved?'milestone':'world',say(p,'qualified',{}),'u19');
if(w.involved)timeline(p,'award','Qualified for the Under-19 World Cup with '+teamName(p.nation));
feed(p,{kind:'u19_qualified',comp:'Under-19 World Cup',team:teamName(p.nation),teamRef:ref,away: !w.involved});
}
}else{
var me=null,gk=null;
Object.keys(T.groups).forEach(function(k){R.table(T,k).forEach(function(r){if(r.ref===ref){me=r;gk=k;}});});
news(p,w.involved?'press':'world',say(p,'out_q',{why:me?ordinal(me.rank)+' in Group '+T.groups[gk].short:'out in the group'}),'u19');
}
}else if(eligible(p)&&through.length===4)news(p,'world',through.map(teamName).join(', ').replace(/, ([^,]*)$/,' and $1')+' come through the Under-19 World Cup Qualifier.','event');
return;
}


if(closedIn(st,p.season))return;
var fin=finishOrder(T),mineFin=finishOf(T,ref);
st.last=fin.concat(ranking(st).filter(function(c){return fin.indexOf(c)<0;}));
var A=T.awards||{},pk=function(a){return a?[a.name,a.code,a.line]:null;};
var finalFx=null;
T.fx.forEach(function(f){if(T.stages[f.s]&&T.stages[f.s].id==='final')finalFx=f;});
st.hist.unshift({s:p.season,h:T.host,c:codeOf(T.champion),r:codeOf(T.runnerUp),f:finalFx&&finalFx.res?finalFx.res.tx:'',
pot:pk(A.pot),bat:pk(A.topBat),bowl:pk(A.topBowl),me:T.teams.indexOf(ref)>=0?mineFin:'DNQ',you:w.involved?1:0});
if(st.hist.length>TUNE.hist)st.hist.length=TUNE.hist;


if(ER())syncWc(st.rb);
else{
var lb=R.leaders(T,'runs',1)[0],lw=R.leaders(T,'wkts',1)[0];
if(lb&&lb.runs>st.rb.wr[0])st.rb.wr=[lb.runs,lb.name,lb.code,p.season];
if(lw&&lw.wkts>st.rb.ww[0])st.rb.ww=[lw.wkts,lw.name,lw.code,p.season];
}
if(w.involved){
var me2=st.me,rank={W:4,F:3,SF:2,S8:1,S6:1,GS:0};
if(!me2.wc||rank[mineFin]>rank[me2.wc])me2.wc=mineFin;
if(A.pot&&A.pot.id===p.id)me2.pot=1;
if(T.champion===ref){

var tro=R.trophy('u19wc');
p.awards.push({id:'champ:u19wc:'+p.season,season:p.season,kind:'team',name:'Under-19 World Cup champions',text:teamName(p.nation)+' won the Under-19 World Cup.',
comp:'u19wc',shape:tro?tro.shape:'urn',tier:'silver',event:'u19wc',trophy:tro?tro.name:null,youth:true});
news(p,'award',say(p,'champs',{opp:teamName(codeOf(T.runnerUp)),host:natName(T.host)}),'champion');
timeline(p,'award','Won the Under-19 World Cup with '+teamName(p.nation));
feed(p,{kind:'u19_champs',comp:'Under-19 World Cup',team:teamName(p.nation),teamRef:ref});
}else news(p,'press',say(p,'wc_out',{why:mineFin==='F'?'beaten in the final':mineFin==='SF'?'beaten in the semi-final':mineFin==='S6'?'not enough points in the Super Six':mineFin==='S8'?'not enough points in the Super 8':'out in the group'}),'u19');
[['pot','Player of the Tournament'],['topBat','Leading run-scorer'],['topBowl','Leading wicket-taker']].forEach(function(x){
var a=A[x[0]];
if(!a||a.id!==p.id)return;
var id='ev:u19wc:'+x[0]+':'+p.season;
if(p.awards.some(function(y){return y.id===id;}))return;
p.awards.push({id:id,season:p.season,kind:'event',name:x[1]+' · Under-19 World Cup',text:a.line,comp:'u19wc',shape:x[0]==='pot'?'star':'plaque',tier:'silver',youth:true});
news(p,'award',x[1]+' at the Under-19 World Cup: '+a.line+'. The scouts have stopped pretending they came for the weather.','event');
timeline(p,'award',x[1]+' at the Under-19 World Cup ('+a.line+')');
});
}
if(eligible(p)||w.involved){
var potT=A.pot?' Player of the Tournament: '+A.pot.name+' ('+teamName(A.pot.code)+', '+A.pot.line+').':'';
var star=comp.fin&&comp.fin.x?' '+comp.fin.x[1]+'\u2019s '+figOf(comp.fin.x)+' did it.':'';
if(T.champion!==ref|| !w.involved)news(p,'world','UNDER-19 WORLD CUP: '+teamName(codeOf(T.champion))+' win it, beating '+teamName(codeOf(T.runnerUp))+' in the final in '+natName(T.host)+'.'+star+potT,'event');
}
delete comp.fin;delete comp.hl;
}


function finishOrder(T){
var R=Tr(),out=[],add=function(ref){var c=codeOf(ref);if(c&&out.indexOf(c)<0)out.push(c);};
add(T.champion);add(T.runnerUp);
var by=function(a,b){return b.pts-a.pts||b.nrr-a.nrr;};
var x6=T.groups.x6?R.table(T,'x6'):[];
x6.forEach(function(r){if(r.ref)add(r.ref);});
if(T.groups.x1&&T.groups.x2){
var x8=R.table(T,'x1').concat(R.table(T,'x2'));
x8.sort(function(a,b){return a.rank-b.rank||by(a,b);}).forEach(function(r){if(r.ref)add(r.ref);});
}
var g3=[],g4=[];
['gA','gB','gC','gD'].forEach(function(k){if(T.groups[k])R.table(T,k).forEach(function(r){if(r.rank===3)g3.push(r);else if(r.rank===4)g4.push(r);});});
g3.sort(by).forEach(function(r){add(r.ref);});
g4.sort(by).forEach(function(r){add(r.ref);});
return out;
}
function finishOf(T,ref){
if(T.teams.indexOf(ref)<0)return'DNQ';
if(T.champion===ref)return'W';
if(T.runnerUp===ref)return'F';
var last=null;
T.fx.forEach(function(f){if(f.res&&(f.a===ref||f.b===ref))last=f;});
var sid=last&&T.stages[last.s]?T.stages[last.s].id:'';
return sid==='semi'?'SF':sid==='super6'?'S6':sid==='super8'?'S8':'GS';
}



function afterMatch(p,fx,fm,rep){
var st=p.u19,h=H();
if(!on(p)|| !fx||fx.level!=='u19')return null;
var me=st.me;
me.n++;me.caps++;me.perf=round1(me.perf+num(rep&&rep.perf,50));me.last=p.season;
var lines=h&&typeof h.tourneyLines==='function'?h.tourneyLines(fm,fx):null,broken=[];
var evc=p.cur&&p.cur.comps?p.cur.comps[fx.comp]:null,evFalls=[];
if(lines){
broken=book(p,st,lines.lines,lines.scores,fx.format,fx.compId==='u19wc');
tally(st,{lines:lines.lines.filter(function(x){return String(x[0]).indexOf('u19-')===0;})});


if(rep&&Array.isArray(rep.evFalls))evFalls=rep.evFalls;
else if(evc&&evc.type==='event'&&evc.t)evFalls=evBookMatch(p,st,evc,lines.lines,lines.scores,{dif:rep&&rep.dif?rep.dif:null});
}
var recs=[];
broken.forEach(function(b){
if(b.id!==p.id)return;
news(p,'milestone','AN UNDER-19 RECORD: '+b.text+', by '+p.name+'. The record book has been opened, dusted and written in.','record');
timeline(p,'record','Under-19 record: '+b.text);
recs.push({fk:'u19',key:b.k,text:'RECORD: '+b.text+', by '+p.name+'.',you:true,id:p.id,season:p.season,scope:'UNDER-19 RECORD'});
});

evFalls.forEach(function(f){
if(!f.y)return;
news(p,'milestone',f.text.replace(/^RECORD: /,'A TOURNAMENT RECORD: '),'record');
timeline(p,'record',f.text.replace(/^RECORD: /,''));
recs.push({fk:'ev',ev:evc.compId,key:f.k,text:f.text,you:true,id:p.id,season:p.season,scope:'TOURNAMENT RECORD'});
});
if(rep)rep.records=recs;

var bat=rep&&rep.yourBatting,bowl=rep&&rep.yourBowling,opp=teamName(codeOf(fx.opp));
if(bat&&bat.runs>=100)news(p,'press',say(p,'hundred',{runs:bat.runs,opp:opp},fx.key),'u19');
else if(bowl&&bowl.wkts>=5)news(p,'press',say(p,'fivefor',{fig:bowl.wkts+'/'+bowl.runs,opp:opp},fx.key),'u19');

var comp=p.cur.comps[fx.comp];

if(comp&&comp.compId==='u19q'&&comp.t&& !comp.qp){
var R=Tr(),T=comp.t,ref='u19:'+p.nation,gk=fx.group;
if(gk&&R.groupDone(T,gk)){
var row=R.table(T,gk).filter(function(r){return r.ref===ref;})[0];
comp.qp=true;
if(row&&row.rank<=2){
if(!comp.qn){
comp.qn=true;
news(p,'milestone',say(p,'qualified',{}),'u19');
timeline(p,'award','Qualified for the Under-19 World Cup with '+teamName(p.nation));
feed(p,{kind:'u19_qualified',comp:'Under-19 World Cup',team:teamName(p.nation),teamRef:ref,away:false});
}
return{kind:'qualified',comp:'Under-19 World Cup Qualifier',to:'Under-19 World Cup',stage:'final',why:null,text:teamName(p.nation)+' have qualified for the Under-19 World Cup.'};
}
if(row)return{kind:'out',comp:'Under-19 World Cup Qualifier',stage:null,why:ordinal(row.rank)+' in Group '+T.groups[gk].short,text:'Out of the Under-19 World Cup Qualifier: '+ordinal(row.rank)+' in Group '+T.groups[gk].short+'.'};
}
}
return null;
}



function edge(p){
if(!on(p))return 0;
var E=TUNE.edge,me=p.u19.me;
if(!me|| !me.n)return 0;
var perf=me.perf/me.n,e=clamp((perf-42)*E.perfK,E.min,E.max)*Math.min(1,me.n/E.full);
e+=(E.wc[me.wc]||0)+(me.pot?E.pot:0);
var since=num(p.season,0)-num(me.last,0)-1;
if(since>0)e*=Math.max(0,1-E.fade*since);
return round1(clamp(e,E.min,E.max));
}


function windowName(p,w,comp){
if(comp.type==='event')return comp.t?comp.t.name:'Under-19 World Cup';
var me=teamName(p.nation),opp=teamName(comp.opp);
return(comp.home?opp+' tour of '+natName(p.nation):me+' tour of '+natName(comp.opp))+' · '+(comp.compId==='u19test'?'Youth Tests':'Youth ODIs');
}
function statusText(p,w){
var comp=p.cur.comps[w.comp],ref='u19:'+p.nation;
if(comp&&comp.type==='event'&&comp.t&&comp.t.teams.indexOf(ref)<0)return comp.compId==='u19q'?teamName(p.nation)+': straight into the Under-19 World Cup':teamName(p.nation)+' did not qualify';
if(w.status==='pending'){
if(!eligible(p))return'Under-19s: '+(num(p.age,0)>TUNE.maxAge?'too old now':'not yet');
var c=caseOf(p);
return c.score>=c.bar||c.in?'Under-19 selection: you are in contention':'Under-19 selection: runs and wickets wanted';
}
if(!w.involved)return w.sel&&w.sel.why==='senior'?'Senior duty: the U19s go without you':w.sel&&w.sel.why==='atour'?'On the A tour':'Not picked';
return w.status==='done'?'Played':'Playing';
}

function likely(p,w){
if(w.status!=='pending')return!!w.involved&& !w.left;
if(!eligible(p))return false;
var comp=p.cur.comps[w.comp];
if(comp&&comp.type==='event'&&comp.t&&comp.t.teams.indexOf('u19:'+p.nation)<0)return false;
var c=caseOf(p);
return c.score>=c.bar||c.in;
}


function next(p){
if(!on(p)|| !p.cur)return null;
var st=p.u19,s0=p.season,mine=p.nation,ref='u19:'+mine;
for(var s=s0;s<=s0+2;s++){
if(!isWcSeason(s))continue;
var ageThen=num(p.age,99)+(s-s0);
if(ageThen>TUNE.maxAge)return null;
var here=s===s0,status=null,comp=p.cur.comps.yw,qc=p.cur.comps.yq;
if(here){
if(!comp|| !comp.t||comp.done||comp.t.done||p.cur.ended)continue;
status=comp.t.teams.indexOf(ref)>=0?'field':'dnq';
}else{
var Q=st.q&&st.q.s===s?st.q:null;
if(Q&&Q.direct.indexOf(mine)>=0)status='field';
else if(Q&&Array.isArray(Q.qualified))status=Q.qualified.indexOf(mine)>=0?'qualified':Q.field.indexOf(mine)>=0?'out':'dnq';
else if(Q&&Q.field.indexOf(mine)>=0)status=qc&&qc.qn?'qualified':qc&&qc.t&&Tr()&& !Tr().alive(qc.t,ref)&&qc.t.done?'out':'qualifier';
else status=directFor(p,st,s).direct.indexOf(mine)>=0?'course':'qualify';
}

var nxQ=s-1===s0+1;
var tail={field:'QUALIFIED',course:'ON TRACK',qualify:nxQ?'QUALIFIER NEXT SEASON':'MUST QUALIFY',qualifier:'QUALIFIER THIS SEASON',qualified:'QUALIFIED',out:'MISSED OUT',dnq:'DID NOT QUALIFY'}[status];
var long=status==='qualify'?(nxQ?'QUALIFIER NEXT SEASON':natName(mine).toUpperCase()+' MUST QUALIFY'):status==='qualifier'?natName(mine).toUpperCase()+' MUST QUALIFY: THE QUALIFIER IS THIS SEASON'
:status==='out'?'MISSED OUT IN THE QUALIFIER':status==='course'?'ON TRACK: QUALIFIED BY LAST TIME\u2019S FINISH':tail;
var tone=status==='field'||status==='qualified'||status==='course'?'ok':status==='qualify'||status==='qualifier'?'warn':'bad';
return{id:'u19wc',name:'Under-19 World Cup',season:s,here:here,status:status,tail:tail,tone:tone,title:'U19 WORLD CUP',short:'U19 WC · S'+s,
text:(here?'UNDER-19 WORLD CUP: THIS SEASON':'NEXT UNDER-19 WORLD CUP: SEASON '+s)+' · '+long};
}
return null;
}

function history(p){
if(!on(p))return null;
var st=p.u19;
return{hist:clone(st.hist),rb:clone(st.rb),grads:st.grads.slice(-30).map(function(g){return{id:g[0],world:g[1],name:g[2],code:g[3],season:g[4]};}).reverse(),
me:clone(st.me),books:eventBooks(p)};
}

function squadView(p,code){
if(!on(p))return[];
return(p.u19.sq[code||p.nation]||[]).slice().sort(function(a,b){return b[R_W]-a[R_W];}).map(function(r){
return{id:'u19-'+r[R_ID],name:r[R_N],short:shortOf(r[R_N]),role:r[R_R],keeper: !!r[R_K],age:r[R_G],captain: !!r[R_C],m:r[R_M],runs:r[R_RU],wkts:r[R_WK],worth:Math.round(r[R_W])};
});
}

function ensure(p){
if(!p||p.u19===undefined)return;
var st=p.u19;
var ok=isObj(st)&&isObj(st.sq)&&typeof st.s==='number'&&isObj(st.me)&&isObj(st.rb)&&Array.isArray(st.hist)&&isObj(st.hosts);


if(ok)codes().forEach(function(c){if(st.sq[c]===undefined)st.sq[c]=seedSquads(p,c)[c];});
if(ok)codes().forEach(function(c){if(!Array.isArray(st.sq[c])|| !st.sq[c].every(function(r){return Array.isArray(r)&&r.length>=R_LEN&&typeof r[R_N]==='string';}))ok=false;});
if(!ok){delete p.u19;return;}
if(!Array.isArray(st.out))st.out=[];
if(!Array.isArray(st.grads))st.grads=[];
if(st.q!==null&&st.q!==undefined&& !(isObj(st.q)&&typeof st.q.s==='number'&&Array.isArray(st.q.direct)&&Array.isArray(st.q.field)))st.q=null;
if(st.last!==null&&st.last!==undefined&& !Array.isArray(st.last))st.last=null;


if(st.wd!==undefined&& !keptDraw(st,isObj(st.wd)?st.wd.s: -1))delete st.wd;
var cw=p.cur&&p.cur.season===p.season&&isObj(p.cur.comps)&&isObj(p.cur.comps.yw)?p.cur.comps.yw.t:null;
if(!st.wd&&isObj(cw)&&cw.season===p.season&&typeof cw.host==='string'&&Array.isArray(cw.teams)){
var wd={s:p.season,host:cw.host,teams:cw.teams.map(codeOf)};
if(keptDraw({wd:wd},p.season))st.wd=wd;
}

var seenS={};
for(var hi=st.hist.length-1;hi>=0;hi--){
var hr=st.hist[hi];
if(isObj(hr)&&typeof hr.s==='number'){if(seenS[hr.s])st.hist.splice(hi,1);else seenS[hr.s]=1;}
}
['hs','bb','ths','tt','wr','ww'].forEach(function(k){if(!Array.isArray(st.rb[k]))st.rb=seedRecords(p);});
migrateBook(p,st);
}

TC.ProU19={
VERSION:VERSION,TUNE:TUNE,WEEKS:WEEKS,
eligible:eligible,ageOk:ageOk,on:on,levelMean:levelMean,strengthOf:strengthOf,
season:season,afterWorld:afterWorld,ensure:ensure,replayFix:replayFix,
teamInfo:teamInfo,xi:xi,
open:open,simSeries:simSeries,close:close,simFixture:simFixture,eventClose:eventClose,
afterMatch:afterMatch,edge:edge,caseOf:caseOf,pick:pick,holds:holds,quiet:quiet,
windowName:windowName,statusText:statusText,likely:likely,next:next,history:history,squadView:squadView,
simMatch:function(p,a,b,format,seed){return on(p)?simMatch(p.u19,a,b,format,seed):null;},
finishOf:finishOf,

eventBook:eventBook,eventBooks:eventBooks,YOUTH_SEED:YOUTH_SEED,

bookEvent:function(p,comp,lines,scores,dif){return on(p)&&comp&&comp.t?evBookMatch(p,p.u19,comp,lines,scores,{dif:dif||null}):[];}
};
})(typeof window!=='undefined'?window:globalThis);
