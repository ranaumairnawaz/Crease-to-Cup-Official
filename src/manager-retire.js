

























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var MR={};
var MATES_MAX=90;
var WHERE={d:'province',f:'TPL',c:'club',n:'country'};
var ROLE_WORD={batter:'batter',pace:'fast bowler',spin:'spinner',allrounder:'all-rounder',keeper:'wicketkeeper'};

function M(){return TC.Manager||null;}
function PD(){return TC.ProData||null;}
function Wd(){return TC.World||null;}
function isObj(x){return!!x&&typeof x==='object'&& !Array.isArray(x);}
function num(v,d){v=Number(v);return isFinite(v)?v:d;}
function arr(a){return Array.isArray(a)?a:[];}
function hash(s){s=String(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul?Math.imul(h,16777619):(h*16777619)|0;}return h>>>0;}
function fmt(n){return String(Math.round(num(n,0))).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function storage(){try{var S=TC.Saves;return S&&typeof S.getItem==='function'?S:(root.localStorage||null);}catch(e){return null;}}
function teamOf(ref){try{return M()&&M().teamInfo(ref)||null;}catch(e){return null;}}


function hofOf(p){
var h=p&&p.stories&&p.stories.retire&&p.stories.retire.hof;
if(isObj(h))return h;
try{return TC.ProStories&&TC.ProStories.hallOfFame?TC.ProStories.hallOfFame(p)||{}:{};}catch(e){return{};}
}

function sides(p,last){
var n={},byName={},P=PD(),nat=P&&P.nation(p&&p.nation);
if(!nat)return[];

var refs=['nat:'+nat.code].concat(arr(nat.provinces).concat(arr(nat.second)).map(function(pv){return'dom:'+pv.id;}),
arr(P.FRANCHISES).map(function(f){return'tpl:'+f.id;}),arr(P.CLUBS).map(function(c){return'club:'+c.id;}));
refs.forEach(function(ref){var t=teamOf(ref);if(t){if(t.short&& !byName[t.short])byName[t.short]=ref;if(t.name&& !byName[t.name])byName[t.name]=ref;}});
(last?arr(p.history).slice(-1):arr(p.history)).forEach(function(h){
var seen={};
arr(h&&h.teams).forEach(function(x){var r=typeof x==='string'?(x.indexOf(':')>0?x:byName[x]):null;if(r&& !seen[r]){seen[r]=1;n[r]=(n[r]||0)+1;}});
});
var cur=p.contracts||{};
['club','domestic','franchise'].forEach(function(k){var c=cur[k];if(c&&typeof c.team==='string'&&c.team.indexOf('sch:')!==0&& !n[c.team])n[c.team]=1;});
return Object.keys(n).map(function(r){return[r,n[r]];}).sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]? -1:1);});
}
function firstOf(list,pre){for(var i=0;i<list.length;i++)if(list[i][0].indexOf(pre)===0)return list[i];return null;}


function jobFor(p,hof){
var n=PD()&&PD().nation(p.nation);
if(!n)return null;

var list=sides(p),lastDom=firstOf(sides(p,true),'dom:'),dom=firstOf(list,'dom:'),club=firstOf(list,'club:');
if(lastDom)list.forEach(function(x){if(x[0]===lastDom[0])dom=x;});
var domOk=function(ref){var t=teamOf(ref);return t&&t.kind==='dom'&&t.nation===n.code?ref:null;};
var prov=(dom&&domOk(dom[0]))||domOk('dom:'+p.home)||(n.provinces[0]?'dom:'+n.provinces[0].id:null);
if(hof.level==='world')return{ref:'nat:'+n.code,kind:'national',why:'legend',old:prov,oldSeasons:dom?dom[1]:0};
if(hof.level==='national'&&prov)return{ref:prov,kind:'domestic',why:'province',old:prov,oldSeasons:dom?dom[1]:0};
if(dom||firstOf(list,'tpl:')||firstOf(list,'nat:')){
var two=arr(n.second).map(function(pv){return'dom:'+pv.id;}).filter(domOk);
if(two.length)return{ref:two[hash(p.id+':coach')%two.length],kind:'domestic',why:'div2',old:prov,oldSeasons:dom?dom[1]:0};
if(prov)return{ref:prov,kind:'domestic',why:'province',old:prov,oldSeasons:dom?dom[1]:0};
}
var cref=club&&teamOf(club[0])&&teamOf(club[0]).kind==='club'?club[0]:null;
if(!cref){var cl=(PD().CLUBS||[]).slice().sort(function(a,b){return a.strength-b.strength||(a.id<b.id? -1:1);});cref=cl[0]?'club:'+cl[0].id:null;}
return cref?{ref:cref,kind:'club',why:'club',old:cref,oldSeasons:club?club[1]:0}:null;
}


function gateOf(){
var S=TC.Store,g=null;
if(S&&typeof S.managerGate==='function'){try{g=S.managerGate(null);}catch(e){g=null;}}
if(!g){var own=false;try{own= !!(M()&&M().isUnlocked());}catch(e){own=false;}g={owned:own,done: !own,career:null};}
var free= !g.owned&& !g.done&& !g.career,price='';
if(!g.owned&&S&&typeof S.products==='function'){
try{arr(S.products()).forEach(function(x){if(x&&x.kind==='manager'&&x.price&& !price)price=String(x.price);});}catch(e){price='';}
}

var ads=S&&S.MGR_ADS>0?S.MGR_ADS:3;
var unlock='the one-time Manager Career unlock'+(price?' ('+price+')':'');
var text=g.owned?'You own the Manager Career: every season is yours.'
:free?'The first season is free. After it, each season opens with '+ads+' adverts, or with '+unlock+'.'
:'Your free Manager season has been used. Each season opens with '+ads+' adverts, or with '+unlock+'.';return{owned: !!g.owned,free:free,text:text};
}

function freeSlot(){
var list=[];
try{list=M().slots();}catch(e){list=[];}
var act=null,any=null;
list.forEach(function(s){if(s.empty){if(s.active&& !act)act=s.n;if(!any)any=s.n;}});
return act||any||null;
}

function words(p,hof,job){
var t=teamOf(job.ref)||{},cc=hof.career||{};
var trade=cc.wkts>=60&&cc.wkts*25>cc.runs?fmt(cc.wkts)+' wickets':fmt(cc.runs)+' runs';
var line=job.why==='legend'?'A Hall of Famer. '+(t.name||'Your country')+' want you as head coach.'
:job.why==='province'?'Your old side, '+(t.name||'your province')+', want you as head coach.'
:job.why==='div2'?(t.name||'A Division 2 side')+', in Division 2, want a coach who has played the game.'
:'Your first club, '+(t.name||'the club')+', want you to run the side.';
return{line:line,trade:trade,team:t.name||'',cc:cc};
}

MR.offer=function(p){
if(!p|| !p.id)return{error:'not_retired'};
if(p.cheat)return{error:'cheat'};
if(!p.retired)return{error:'not_retired'};
if(!M()|| !Wd()||typeof M().create!=='function')return{error:'engine'};
var link=MR.link(p);
if(link)return{error:'started',link:link};
var hof=hofOf(p),job=jobFor(p,hof);
if(!job)return{error:'job'};
var t=teamOf(job.ref);
if(!t)return{error:'job'};
var w=words(p,hof,job),slot=freeSlot();
return{ok:true,ref:job.ref,kind:job.kind,why:job.why,team:t.name,short:t.short,kit:t.kit||null,line:w.line,gate:gateOf(),slot:slot,full: !slot};
};


function proWorld(p){
var W=Wd();
try{
var cur=W&&typeof W.current==='function'?W.current():null;
if(cur&&cur.career===p.id&&typeof W._serialize==='function')return JSON.parse(JSON.stringify(W._serialize(cur)));
}catch(e){}
var n=1;
try{n=TC.Pro&&typeof TC.Pro.slot==='function'?TC.Pro.slot():1;}catch(e){n=1;}
var key='tonk.world.v1'+(n===2||n===3?'.s'+n:''),raw=null,s=storage();
try{raw=s?s.getItem(key):null;}catch(e){raw=null;}
var o=null;
try{o=raw?JSON.parse(raw):null;}catch(e){o=null;}
return isObj(o)&&o.career===p.id&&isObj(o.P)?o:null;
}


function matesFrom(o,p,job){
var out={},n=0,add=function(id,k){if(n>=MATES_MAX||id===p.id||out[id]||typeof id!=='string')return;out[id]=k;n++;};
var list=sides(p,true),teams=isObj(o.teams)?o.teams:{},natRef='nat:'+p.nation;
var nat=list.some(function(y){return y[0]===natRef;})&&isObj(o.nat)&&isObj(o.nat[p.nation])?arr(o.nat[p.nation].pool):[];

list.sort(function(a,b){return(b[0]===job.ref)-(a[0]===job.ref);});
if(job.ref===natRef)nat.forEach(function(id){add(id,'n');});
list.forEach(function(x){
var ref=x[0],k=ref.indexOf('dom:')===0?'d':ref.indexOf('tpl:')===0?'f':ref.indexOf('club:')===0?'c':null;
if(k)arr(teams[ref]).forEach(function(id){add(id,k);});
});
nat.forEach(function(id){add(id,'n');});
return out;
}
function letter(p,hof,job,t,chairman){
var w=words(p,hof,job),cc=w.cc,old=teamOf(job.old)||{},seasons=num(cc.seasons,0),caps=num(cc.caps,0);
var nat=PD().nation(p.nation)||{};
var body=job.why==='legend'
?'The board of '+(nat.name||t.name)+' would like the player with '+w.trade+', '+seasons+' seasons and '+caps+' internationals to pick the side. You know the dressing room. Half of it still calls you by your nickname.'
:job.why==='province'
?(old.name||t.name)+' gave you '+(job.oldSeasons>1?job.oldSeasons+' seasons':'your first contract')+'. '+w.trade+' and a Hall of Fame dinner later, the board would like you back as head coach. Your old locker is the kit room now.'
:job.why==='div2'
?'We play in Division 2. The board watched you for '+seasons+' seasons'+(old.name?' at '+old.name:'')+' and thinks you know how it is done up there. The pay is modest and the stand seats four hundred.'
:t.name+' gave you your first game. Now the committee would like you to run the first XI. You still know where the roller key is.';
return body+' \u2014 '+(chairman||'The Chairman');
}

MR.start=function(p,o){
o=o||{};
var off=MR.offer(p);
if(!off.ok)return off;
var slot=o.slot>=1&&o.slot<=3?Math.floor(o.slot):off.slot;
if(!slot)return{error:'slots'};
var hof=hofOf(p),job=jobFor(p,hof),world=isObj(o.world)?o.world:proWorld(p);
if(!world)return{error:'world'};

var me=isObj(world.P)?world.P[p.id]:null;
if(Array.isArray(me)&&me.length>12&& !me[10])me[10]=Math.max(1,Math.floor(num(world.season,1)));
else if(isObj(me)&& !me.x){me.x=1;me.xs=Math.max(1,Math.floor(num(world.season,1)));}
var mates=matesFrom(world,p,job);
var mgr=null,Mo=M();
try{
Mo.useSlot(slot);
mgr=Mo.create({name:p.name,g:p.g==='f'?'f':'m',nation:p.nation,team:job.ref,start:'any',slot:slot,seed:o.seed,world:world});
}catch(e){return{error:(e&&e.code)||'create'};}
if(!mgr)return{error:'create'};
var t=teamOf(job.ref)||{name:off.team},post=mgr.posts[0]||{},cc=hofOf(p).career||{};
mgr.retire={v:1,pro:String(p.id).slice(0,60),why:job.why,old:job.old||null,tier:String(hof.tier||'').slice(0,60),level:hof.level||'club',
runs:num(cc.runs,0),wkts:num(cc.wkts,0),caps:num(cc.caps,0),seasons:num(cc.seasons,0),from:num(cc.from,0),to:num(cc.to,num(p.age,0)),
mates:mates};

var text=letter(p,hof,job,t,post.chairman);
arr(mgr.news).forEach(function(n){if(n&&n.k==='welcome')n.t=text;});

var nat=PD().nation(p.nation)||{},role=ROLE_WORD[p.keeper?'keeper':String(p.role).replace(/_.*$/,'')]||'cricketer';
var mnum=Object.keys(mates).length;
mgr.seq=(mgr.seq|0)+1;
mgr.news.unshift({id:'n'+mgr.seq,s:mgr.season,w:0,k:'world',read:false,
t:'Former '+(nat.name||'')+' '+role+' '+p.name+', '+words(p,hof,job).trade+' in '+num(cc.seasons,0)+' seasons, is the new head coach of '+t.name+'.'+
(mnum?' '+mnum+(mnum===1?' player':' players')+' who shared a dressing room with '+p.name+' in that last season '+(mnum===1?'is':'are')+' still playing.':'')});
return{ok:true,mgr:mgr,slot:slot};
};



MR.link=function(p){
if(!p|| !p.id|| !M())return null;
var list=[];
try{list=M().slots();}catch(e){list=[];}
for(var i=0;i<list.length;i++){var c=list[i].card;if(c&&c.pro===String(p.id).slice(0,60))return{slot:list[i].n,team:c.team||'',season:c.season,name:c.name};}
return null;
};
MR.story=function(mgr){return mgr&&isObj(mgr.retire)?mgr.retire:null;};
MR.mates=function(mgr){var r=MR.story(mgr);return r&&isObj(r.mates)?r.mates:{};};
MR.mate=function(mgr,id){
var k=MR.mates(mgr)[id];
return k?{text:'PLAYED WITH YOU',where:WHERE[k]||''}:null;
};
MR.rel=function(mgr,season){var s0=mgr&&num(mgr.s0,0)>1?Math.floor(mgr.s0):1;return Math.max(1,Math.floor(num(season,1))-s0+1);};
MR.world=proWorld;
MR._jobFor=jobFor;
TC.ManagerRetire=MR;
})(typeof window!=='undefined'?window:globalThis);
