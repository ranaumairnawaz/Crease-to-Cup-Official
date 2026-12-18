








































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
function M(){return TC.Manager||null;}
function X(){var m=M();return m&&m._x?m._x:null;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function arr(v){return Array.isArray(v)?v:[];}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function hash(s){s=String(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

var TERM=3,LOG_MAX=24,FAC=['academy','training','scouting'];

var CHARTERS={
home:{name:'HOME-GROWN',rule:'Seven academy graduates in one XI by your third season.',goal:true,need:7},
spin:{name:'SPIN CLUB',rule:'Two spinners in every XI.'},
locals:{name:'THE LOCALS',rule:'No signings and no loans in. The squad and the academy only.'},
long:{name:'THE LONG GAME',rule:'Never sign a player over 30.',age:30},
under:{name:'UNDERDOGS',rule:'Finish above a side the pundits rated higher, three seasons running.'},
build:{name:'THE BUILDERS',rule:'Raise all three facilities a level by your third season.',goal:true},
family:{name:'THE FAMILY',rule:'Never release or sell a player.'},
door:{name:'OPEN DOOR',rule:'Give an academy graduate a first-team debut every season.'}
};
var IDS=['home','spin','locals','long','under','build','family','door'];



var BOARD={
signed:['The board has read the charter: {name}. The chairman signed as witness and kept the pen.',
'{name} is signed and framed outside the committee room. The board will keep the score.'],
changed:['The board has filed {old} away and put {name} in the same frame. Frames cost money.'],
kept:['The board notes {name} held for another season: {n} in a row.','Another season of {name} kept. The secretary has added a tick to the frame.'],
met:['{name} is met. The signwriter is adding it to the honours board this week.','The board confirms {name} is met. It goes on the honours board, in gold.'],
broken:['The board notes {name} is broken: {why} It goes in the minutes, not on the honours board.','{name} is broken: {why} The board has taken the frame down and kept the nail.'],
left:['You have left {team}. Your charter there, {name}, stays on their wall, unfinished.'],
invite:['The board invites you to sign a club charter. THE CLUB, then CHARTER. Optional.']
};
var FEED={
charter_signed:[['carol','{team} have signed {name}. I do not know what it means for Saturday, but I love a principle.'],
['oldpro','A charter. In my day the club had one rule: be on the bus on time.'],
['goblin','{team} sign up to {name}. I have opened a spreadsheet for it.'],
['hype','{name}?? {team} have an IDENTITY now. Dynasty. Calling it.']],
charter_kept:[['goblin','{name}: {n} seasons kept. The spreadsheet is pleased with itself.'],
['carol','Another season of {name} kept. My grandmother says that is how clubs used to be run.']],
charter_met:[['carol','{name}: done. It is going on the honours board. I am going down to look at it.'],
['hist','On this day, {team} kept {name} to the letter. The Almanack has made a note.'],
['pies','{name} is going on the honours board. Pies at Gate C are half price until the paint dries.']],
charter_broken:[['doom','{name} is broken. I said it would not last. I say that about everything, but this time I was right.'],
['goblin','{name}: broken. Seasons kept: {n}. The spreadsheet is now a memorial.'],
['dev','lol {name} lasted about as long as our openers']]
};
(function(){
var MD=TC.ManagerData,F=MD&&isObj(MD.FEED)?MD.FEED:null;
if(F)for(var k in FEED)if(has(FEED,k)&& !F[k])F[k]=FEED[k];
})();

var WHY={
spin:'one spinner or none in the XI against {opp}.',
locals:'signed {player}.',localsLoan:'took {player} on loan.',
long:'signed {player}, {age}.',
family:'released {player}.',familySold:'sold {player}.',
home:'{n} academy graduates in one XI by the third season, not seven.',
homeKeep:'no XI this season with seven academy graduates.',
build:'the facilities were not all raised by the third season.',
under:'no side the pundits rated higher finished below you.',
door:'no academy debut this season.'
};


function blank(){return{v:1,c:null,t:null,log:[]};}
function fixCur(c){
if(!isObj(c)|| !has(CHARTERS,c.id)||typeof c.ref!=='string')return null;
var o={id:c.id,ref:c.ref,at:Math.max(1,Math.floor(num(c.at,1))),s0:Math.max(1,Math.floor(num(c.s0,num(c.at,1)))),kept:Math.max(0,Math.floor(num(c.kept,0))),
met:Math.max(0,Math.floor(num(c.met,0))),broke:null,last:null};
if(isObj(c.broke))o.broke={s:Math.floor(num(c.broke.s,o.at)),why:String(c.broke.why||'').slice(0,160)};
if(isObj(c.base)){o.base={};FAC.forEach(function(f){o.base[f]=Math.max(1,Math.min(5,Math.floor(num(c.base[f],1))));});}
if(isObj(c.last))o.last={s:Math.floor(num(c.last.s,0)),verdict:String(c.last.verdict||'')};
return o;
}
function fixTally(t){
if(!isObj(t))return null;
var o={s:Math.floor(num(t.s,0)),ref:typeof t.ref==='string'?t.ref:''};
['m','sp','hg','si','old','lo','out'].forEach(function(k){o[k]=Math.max(0,Math.floor(num(t[k],0)));});
if(typeof t.short==='string')o.short=t.short.slice(0,80);
return o;
}
function fixLog(e){
if(!isObj(e)|| !has(CHARTERS,e.id)||typeof e.ref!=='string')return null;
return{id:e.id,ref:e.ref,s0:Math.floor(num(e.s0,1)),s1:Math.floor(num(e.s1,num(e.s0,1))),kept:Math.max(0,Math.floor(num(e.kept,0))),met:Math.max(0,Math.floor(num(e.met,0))),
end:['broken','set','left'].indexOf(e.end)>=0?e.end:'set',why:typeof e.why==='string'?e.why.slice(0,160):''};
}

function fix(x){
if(!isObj(x)||x.v!==1)return blank();
var o=blank();
o.c=fixCur(x.c);
o.t=fixTally(x.t);
o.log=arr(x.log).map(fixLog).filter(Boolean).slice(-LOG_MAX);
return o;
}

function of(mgr){
if(!mgr)return blank();
if(!isObj(mgr.cc)||mgr.cc.v!==1|| !mgr.cc.__ok){
var f=fix(mgr.cc);
Object.defineProperty(f,'__ok',{value:true,enumerable:false,writable:true,configurable:true});
mgr.cc=f;
}
return mgr.cc;
}

function peek(mgr){return mgr&&isObj(mgr.cc)?(mgr.cc.__ok?mgr.cc:fix(mgr.cc)):null;}


function postFor(mgr,ref){var x=X();return x&&ref?x.postFor(mgr,ref):null;}
function isClub(p){return!!p&&(p.kind==='domestic'||p.kind==='club');}

function postOf(mgr,ref){
if(!mgr|| !Array.isArray(mgr.posts))return null;
if(ref){var p=postFor(mgr,ref);return isClub(p)?p:null;}
for(var i=0;i<mgr.posts.length;i++)if(isClub(mgr.posts[i]))return mgr.posts[i];
return null;
}
function teamName(ref){var x=X(),i=x?x.teamInfo(ref):null;return(i&&i.name)||'the club';}
function pv(id){var x=X();try{return x?x.pview(id):null;}catch(e){return null;}}
function played(mgr){return!!(mgr&&mgr.cur&&arr(mgr.cur.played).length);}
function ended(mgr){return!!(mgr&&mgr.cur&&mgr.cur.ended);}

function open(mgr){return!!(mgr&&mgr.cur&&(ended(mgr)|| !played(mgr)));}
function live(cc,ref){var c=cc&&cc.c;return!!(c&& !c.broke&&(!ref||c.ref===ref));}
function say(list,vars,seed){var x=X();return x?x.line(list,vars,seed):null;}
function news(mgr,list,vars,key){var x=X(),t=say(list,vars,mgr.id+':cc:'+key);if(x&&t)x.news(mgr,'charter',t);return t;}
function feed(mgr,ctx,vars){var x=X();if(x){try{x.feedPost(mgr,ctx,vars);}catch(e){}}}
function emit(o){try{var E=TC.Events;if(E&&typeof E.emit==='function')E.emit('mgr:charter',o);}catch(e){}}
function vars(c,extra){var o={name:CHARTERS[c.id].name,team:teamName(c.ref)};for(var k in extra)if(has(extra,k))o[k]=extra[k];return o;}

function tally(mgr,cc,ref){
var t=cc.t;
if(!t||t.s!==mgr.season||t.ref!==ref)t=cc.t={s:mgr.season,ref:ref,m:0,sp:0,hg:0,si:0,old:0,lo:0,out:0};
return t;
}
function facLevels(mgr,ref){
var m=M(),F=null,out={};
try{F=m&&m.dynasty?m.dynasty.facilities(mgr,ref):null;}catch(e){F=null;}
FAC.forEach(function(f){out[f]=1;});
arr(F&&F.list).forEach(function(f){if(has(out,f.id))out[f.id]=Math.max(num(f.level,1),f.building?num(f.building.to,1):0);});
return out;
}
function facRaised(mgr,c){
var now=facLevels(mgr,c.ref),base=c.base||now,n=0;
FAC.forEach(function(f){if(now[f]>=Math.min(5,num(base[f],1)+1))n++;});
return n;
}

function debuts(mgr,ref){
var P=mgr.dyn&&isObj(mgr.dyn.products)?mgr.dyn.products:{},n=0;
for(var id in P)if(has(P,id)){var d=P[id]&&P[id].debut;if(d&&d.season===mgr.season&&(d.team===ref||(!d.team&&P[id].ref===ref)))n++;}
return n;
}

function underdogs(mgr,ref){
var m=M(),cur=mgr.cur,out={n:0,first:null};
if(!m|| !cur|| !isObj(cur.pred)|| !isObj(cur.comps))return out;
for(var k in cur.comps){
if(!has(cur.comps,k))continue;
var c=cur.comps[k],P=cur.pred[k];
if(!c||c.type!=='league'|| !isObj(P)|| !P[ref]||arr(c.teams).indexOf(ref)<0)continue;
var st=[];
try{st=m._standings(c);}catch(e){st=[];}
var pos={};
st.forEach(function(r){pos[r.ref]=r.pos;});
if(c.champion===ref)pos[ref]=0;
st.forEach(function(r){
if(r.ref===ref|| !P[r.ref]||P[r.ref]>=P[ref]|| !(pos[r.ref]>pos[ref]))return;
out.n++;
if(!out.first)out.first=teamName(r.ref);
});
}
return out;
}
function seasonIdx(mgr,c){return mgr.season-c.s0+1;}


function breakIt(mgr,cc,why){
var c=cc.c;
if(!c||c.broke)return null;
c.broke={s:mgr.season,why:why};
var v=vars(c,{why:why.charAt(0).toUpperCase()+why.slice(1),n:c.kept});
news(mgr,BOARD.broken,v,'br:'+c.id+':'+mgr.season);
feed(mgr,'charter_broken',v);
return c.broke;
}
function whyOf(key,o){var t=WHY[key]||'';for(var k in o)if(has(o,k))t=t.split('{'+k+'}').join(String(o[k]));return t;}
function endCur(mgr,cc,end,why){
var c=cc.c;
if(!c)return;
cc.log.push({id:c.id,ref:c.ref,s0:c.s0,s1:Math.max(c.s0,c.broke?c.broke.s:mgr.season),kept:c.kept,met:c.met,end:c.broke?'broken':end,why:c.broke?c.broke.why:(why||'')});
if(cc.log.length>LOG_MAX)cc.log.splice(0,cc.log.length-LOG_MAX);
cc.c=null;
}


function list(mgr){
var cc=peek(mgr),c=cc&&cc.c;
return IDS.map(function(id){return{id:id,name:CHARTERS[id].name,rule:CHARTERS[id].rule,on: !!(c&&c.id===id&& !c.broke)};});
}

function sign(mgr,id,ref){
if(!mgr|| !mgr.cur)return{error:'post'};
if(!has(CHARTERS,id))return{error:'id'};
var p=postOf(mgr,ref);
if(!p)return{error:'post'};
if(!open(mgr))return{error:'window'};
var cc=of(mgr),old=cc.c;
if(old&&old.id===id&&old.ref===p.ref&& !old.broke)return{error:'same'};
var last=cc.log[cc.log.length-1],first= !old&& !cc.log.length,was=old?old.id:null;
var again= !!((old&&old.id===id&&old.ref===p.ref)||(!old&&last&&last.id===id&&last.ref===p.ref&&last.end==='broken'));
if(old)endCur(mgr,cc,postFor(mgr,old.ref)?'set':'left');
var s0=ended(mgr)?mgr.season+1:mgr.season;
var c=cc.c={id:id,ref:p.ref,at:mgr.season,s0:s0,kept:0,met:0,broke:null,last:null};
if(id==='build')c.base=facLevels(mgr,p.ref);
var v=vars(c,{old:was?CHARTERS[was].name:''});
news(mgr,was&&was!==id?BOARD.changed:BOARD.signed,v,'sg:'+id+':'+mgr.season+':'+cc.log.length);
feed(mgr,'charter_signed',v);
emit({kind:'pick',id:id,season:mgr.season,change: !!(was&&was!==id),again:again,first:first});
return{ok:true,s0:s0,was:was};
}

function view(mgr,ref){
var p=postOf(mgr,ref),cc=peek(mgr)||blank(),c=cc.c,out={ref:p?p.ref:null,team:p?p.name||teamName(p.ref):'',can: !!p&&open(mgr),post: !!p,
season:mgr?mgr.season:0,next:mgr&&ended(mgr)?mgr.season+1:mgr?mgr.season:0,term:TERM,cur:null,log:[]};
if(c){
var D=CHARTERS[c.id],gone= !postFor(mgr,c.ref),here= !p||c.ref===p.ref,t=cc.t&&cc.t.s===mgr.season&&cc.t.ref===c.ref?cc.t:{m:0,sp:0,hg:0,si:0,old:0,lo:0,out:0};
var idx=seasonIdx(mgr,c),waits=c.s0>mgr.season,lines=[];
var status=gone?'left':c.broke?'broken':waits?'waits':c.met?'met':'on';
if(c.id==='home')lines.push({k:'MOST GRADUATES IN ONE XI',v:t.hg+'/'+D.need,ok:t.hg>=D.need});
else if(c.id==='spin')lines.push({k:'XIs WITH TWO SPINNERS',v:t.sp+'/'+t.m,ok:t.sp===t.m});
else if(c.id==='locals'){lines.push({k:'SIGNINGS',v:String(t.si),ok: !t.si});lines.push({k:'LOANS IN',v:String(t.lo),ok: !t.lo});}
else if(c.id==='long'){lines.push({k:'SIGNINGS OVER 30',v:String(t.old),ok: !t.old});lines.push({k:'SIGNINGS',v:String(t.si),ok:true});}
else if(c.id==='under'){var u=waits||gone?{n:0}:underdogs(mgr,c.ref);lines.push({k:'BIGGER SIDES BELOW YOU NOW',v:String(u.n),ok:u.n>0});}
else if(c.id==='build'){var r=gone?0:facRaised(mgr,c);lines.push({k:'FACILITIES RAISED',v:r+'/3',ok:r===3});}
else if(c.id==='family')lines.push({k:'RELEASED OR SOLD',v:String(t.out),ok: !t.out});
else if(c.id==='door'){var dn=gone||waits?0:debuts(mgr,c.ref);lines.push({k:'ACADEMY DEBUTS THIS SEASON',v:String(dn),ok:dn>0});}



if(c.broke&&(c.broke.s!==mgr.season|| !(cc.t&&cc.t.s===c.broke.s&&cc.t.ref===c.ref)))lines=[];
if(c.broke)lines.forEach(function(l){if(l.ok)l.ok=null;});
lines.push({k:'SEASONS KEPT',v:c.met||c.broke?String(c.kept):c.kept+'/'+TERM,ok:c.broke?null:true});
out.cur={id:c.id,name:D.name,rule:D.rule,ref:c.ref,team:teamName(c.ref),here:here,status:status,s0:c.s0,at:c.at,kept:c.kept,met:c.met,
season:waits?0:Math.max(1,idx),broke:c.broke?clone(c.broke):null,lines:lines,last:c.last?clone(c.last):null};

if(out.cur.broke)out.cur.broke.after= !!(c.last&&c.last.s>=c.broke.s&&c.last.verdict!=='broken');
}
out.log=cc.log.slice().reverse().map(function(e){return{id:e.id,name:CHARTERS[e.id].name,team:teamName(e.ref),ref:e.ref,s0:e.s0,s1:e.s1,kept:e.kept,met:e.met,end:e.end,why:e.why};});
return out;
}

function banners(mgr,ref){
var cc=peek(mgr),out=[];
if(!cc)return out;

cc.log.forEach(function(e){if(e.ref===ref&&e.met)out.push({id:e.id,name:CHARTERS[e.id].name,from:e.s0,to:Math.max(e.met,e.s0+e.kept-1),met:e.met,kept:e.kept});});
var c=cc.c;
if(c&&c.ref===ref&&c.met)out.push({id:c.id,name:CHARTERS[c.id].name,from:c.s0,to:Math.max(c.met,c.s0+c.kept-1),met:c.met,kept:c.kept,now: !c.broke});
return out;
}

function note(mgr,where){
var cc=peek(mgr),c=cc&&cc.c;
if(!c||c.broke|| !postFor(mgr,c.ref))return null;
if(where==='signings'&&(c.id==='locals'||c.id==='long'))return{id:c.id,name:CHARTERS[c.id].name,rule:CHARTERS[c.id].rule};
return null;
}


var hooks={

create:function(mgr){
if(!postOf(mgr))return null;
return news(mgr,BOARD.invite,{},'inv');
},

signed:function(mgr,id,ref){
var cc=peek(mgr);
if(!live(cc,ref))return null;
cc=of(mgr);
var t=tally(mgr,cc,ref),v=pv(id),age=v?num(v.age,0):0,c=cc.c,who=v?v.name:'a player';
t.si++;
if(age>CHARTERS.long.age)t.old++;
if(c.id==='locals')return breakIt(mgr,cc,whyOf('locals',{player:who}));
if(c.id==='long'&&age>CHARTERS.long.age)return breakIt(mgr,cc,whyOf('long',{player:who,age:age}));
return null;
},

loanIn:function(mgr,id,ref){
var cc=peek(mgr);
if(!live(cc,ref))return null;
cc=of(mgr);
var t=tally(mgr,cc,ref),v=pv(id);
t.lo++;
if(cc.c.id==='locals')return breakIt(mgr,cc,whyOf('localsLoan',{player:v?v.name:'a player'}));
return null;
},

released:function(mgr,id,ref,how){
var cc=peek(mgr);
if(!live(cc,ref))return null;
cc=of(mgr);
var t=tally(mgr,cc,ref),v=pv(id);
t.out++;
if(cc.c.id==='family')return breakIt(mgr,cc,whyOf(how==='sold'?'familySold':'family',{player:v?v.name:'a player'}));
return null;
},
sold:function(mgr,id,ref){return hooks.released(mgr,id,ref,'sold');},

match:function(mgr,fm,side,ref){
var cc=peek(mgr);
if(!live(cc,ref)|| !fm|| !fm.teams|| !fm.teams[side])return null;
cc=of(mgr);
var t=tally(mgr,cc,ref),x=X(),sp=0,hg=0;
arr(fm.teams[side].players).forEach(function(pl){
var v=pv(pl.id),role=(v&&v.role)||pl.role;
if(role==='spin'||role==='allrounder_spin')sp++;
if(x&&x.homegrown(mgr,pl.id,ref))hg++;
});
t.m++;
if(sp>=2)t.sp++;
if(hg>t.hg)t.hg=hg;
if(cc.c.id==='spin'&&sp<2){
var opp=fm.teams[side==='A'?'B':'A'];
if(!t.short)t.short=teamName(opp&&opp.ref);
return breakIt(mgr,cc,whyOf('spin',{opp:teamName(opp&&opp.ref)}));
}
return null;
},

season:function(mgr,out){
var cc0=peek(mgr),c0=cc0&&cc0.c;
if(!c0)return null;
var cc=of(mgr),c=cc.c,D=CHARTERS[c.id];
if(!postFor(mgr,c.ref)){
news(mgr,BOARD.left,vars(c,{}),'left:'+c.id+':'+mgr.season);
var r0={id:c.id,name:D.name,verdict:'left',kept:c.kept,met:c.met};
endCur(mgr,cc,'left');
if(out)out.charter=r0;
return r0;
}
if(c.s0>mgr.season){var rw={id:c.id,name:D.name,verdict:'waits',s0:c.s0};if(out)out.charter=rw;return rw;}
var res={id:c.id,name:D.name,verdict:c.broke?'broken':'kept',kept:c.kept,met:c.met,why:c.broke?c.broke.why:''};
if(c.broke&&c.broke.s<mgr.season)res.verdict='broken';
if(!c.broke){
var t=tally(mgr,cc,c.ref),idx=seasonIdx(mgr,c),ok=true,metNow=false,why='';
if(c.id==='home'){
metNow=t.hg>=D.need;
if(!metNow&&(c.met||idx>=TERM)){ok=false;why=c.met?whyOf('homeKeep',{}):whyOf('home',{n:t.hg});}
}else if(c.id==='build'){
metNow=facRaised(mgr,c)===FAC.length;
if(!metNow&& !c.met&&idx>=TERM){ok=false;why=whyOf('build',{});}
}else if(c.id==='under'){
if(!(underdogs(mgr,c.ref).n>0)){ok=false;why=whyOf('under',{});}
}else if(c.id==='door'){
if(!(debuts(mgr,c.ref)>0)){ok=false;why=whyOf('door',{});}
}
if(!ok){breakIt(mgr,cc,why);res.verdict='broken';res.why=why;}
else{
c.kept++;
if(!c.met&&(metNow||(!D.goal&&c.kept>=TERM))){
c.met=mgr.season;res.verdict='met';
var vm=vars(c,{n:c.kept});
news(mgr,BOARD.met,vm,'met:'+c.id+':'+mgr.season);
feed(mgr,'charter_met',vm);
}else{
var vk=vars(c,{n:c.kept});
news(mgr,BOARD.kept,vk,'kp:'+c.id+':'+mgr.season);
if(c.kept>1)feed(mgr,'charter_kept',vk);
}
res.kept=c.kept;res.met=c.met;
emit({kind:'kept',id:c.id,season:mgr.season,seasons:c.kept,met: !!c.met,met_now:res.verdict==='met'});
}
}
c.last={s:mgr.season,verdict:res.verdict};
if(out)out.charter=res;
return res;
},


advance:function(mgr){
var cc=peek(mgr);
if(!cc||(!cc.c&& !cc.t))return null;
cc=of(mgr);
cc.t=null;

var c=cc.c;
if(c&&c.broke&&c.last&&c.last.verdict==='broken'&&c.last.s<mgr.season)endCur(mgr,cc,'broken');
return null;
}
};

TC.ManagerCharter={CHARTERS:CHARTERS,IDS:IDS,TERM:TERM,BOARD:BOARD,FEED:FEED,of:of,fix:fix,peek:peek,open:open,postOf:postOf,list:list,view:view,
sign:sign,banners:banners,note:note,hooks:hooks,_underdogs:underdogs,_debuts:debuts,_facRaised:facRaised};
})(typeof window!=='undefined'?window:globalThis);
