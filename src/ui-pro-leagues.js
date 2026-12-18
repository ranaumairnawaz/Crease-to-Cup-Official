


















(function(TC){
'use strict';
var U={};
U.TITLE='FRANCHISE LEAGUES';
function K(){return TC.ProUI&&TC.ProUI.kit;}
function PL(){return TC.ProLeagues;}
function h(a,b,c,d){return K().h(a,b,c,d);}
function upper(s){return String(s===null||s===undefined?'':s).toUpperCase();}
function arr(v){return Array.isArray(v)?v:[];}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function call(name,args){
var M=PL();
if(!M||typeof M[name]!=='function')return null;
try{return M[name].apply(M,args);}catch(e){if(window.console)console.error('[TC.ProLeaguesUI] '+name,e);return null;}
}
function save(p){try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(e){}}
function crestOf(t,cls){
try{return K().crest({ref:t.ref,name:t.name,short:t.code||t.short,kit:t.kit||{}},cls);}
catch(e){return h('span',cls,{text:t.code||''});}
}

function after(p,res,okText){
if(res&&res.ok===false)K().toast({text:res.line||'Not this time.',kind:'info'});
else if(okText)K().toast({title:okText,icon:'contract',text:res&&res.line?res.line:''});
save(p);
K().refresh();
}


var NB='\u00a0· ';
var STATE_CLS={open:'open',entered:'entered',sold:'sold',retained:'sold',contract:'sold',unsold:'unsold',closed:'closed',locked:'locked',banned:'banned'};
var READ_CLS={likely:'likely',toss:'toss',unlikely:'unlikely'};

function stateParts(row){
var t=upper(row.stateText||row.state),i=t.indexOf(' · ');
return i>0?{pill:t.slice(0,i),rest:t.slice(i+3)}:{pill:t,rest:''};
}
function chip(row){
var c=STATE_CLS[row.state]||'open';
if(row.state==='open'||row.state==='locked')return null;
return h('span','lgx-chip lgx-chip--'+c,{text:stateParts(row).pill,title:upper(row.stateText||row.state)});
}
function priceBtns(p,row){
var bases=arr(row.bases);
if(!bases.length)return null;
var cur=row.base||'fair',curLine='';
var btns=bases.map(function(b){
var on=b.id===cur;
if(on)curLine=str(b.line);
var el=K().btn('btn-secondary btn-sm lgx-price'+(on?' is-on':''),upper(b.label),function(){
if(on)return;
after(p,call('setBase',[p,row.id,b.id]),null);
},{fid:'lg-base-'+row.id+'-'+b.id,label:str(b.label)+': '+str(b.line),disabled: !row.canPrice});
el.setAttribute('aria-pressed',on?'true':'false');
return el;
});
return h('div','lgx-prices',null,[h('small','lgx-k',{text:'YOUR BASE PRICE'}),h('div','lgx-price-row',{role:'group','aria-label':'Your base price'},btns),
curLine?h('p','lgx-price-l',{text:curLine}):null]);
}
function needRows(next){
var rows=arr(next).filter(function(n){return n&&n.label;}).slice(0,4);
if(!rows.length)return null;
return h('div','lgx-next',null,[h('small','lgx-k',{text:'WHAT GETS YOU PICKED'}),h('ul','lgx-next-l',null,rows.map(function(n){
return h('li',n.met?'is-met':null,null,[K().icon(n.met?'check':'info'),h('span',null,{text:str(n.label)+(n.have?' ('+n.have+')':'')})]);
}))]);
}



function rowEl(p,row,quiet){
var c=STATE_CLS[row.state]||'open',locked=row.state==='locked';
var where=h('span','lgx-where',null,h('span',null,{text:[upper(row.hostName||''),upper(row.joinWord||row.join||''),upper(row.weeksText||'').replace(/ \u2013 /g,' \u2013\u2060 ')].filter(Boolean).join(NB)}));

var head=h('div','lgx-head',null,[row.host?h('span','lgx-mark',{'aria-hidden':'true'},K().flag(row.host,'lgx-flag')):null,
h('div','lgx-id',null,[h('b','lgx-name',{text:upper(row.name)}),where]),chip(row)]);
var kids=[head];
if(locked&&quiet)return h('li','lgx-row lgx-row--locked',{'data-lg':row.id},kids);
if(locked){kids.push(h('p','lgx-lock',{text:str(row.lock||'')}));return h('li','lgx-row lgx-row--locked lgx-row--why',{'data-lg':row.id},kids);}
var rest=stateParts(row).rest;
if(rest&&(row.state==='closed'||row.state==='unsold'||row.state==='banned'))kids.push(h('p','lgx-state-l',{text:rest.charAt(0)+rest.slice(1).toLowerCase()+'.'}));
if(row.state!=='closed'&&row.state!=='banned')kids.push(h('ul','lgx-crests',{'aria-hidden':'true'},arr(row.teams).slice(0,8).map(function(t){return h('li',null,crestOf(t,'lgx-crest tc-crest-sm'));})));
if(row.read&&row.state!=='sold'&&row.state!=='retained'&&row.state!=='contract'&&row.state!=='closed'&&row.state!=='banned'){
var rt=upper(row.read.text||'').replace(/^YOUR AGENT:\s*/,''),why=str(row.read.why);
kids.push(h('p','lgx-read lgx-read--'+(READ_CLS[row.read.band]||'toss'),null,[h('small','lgx-read-k',{text:'YOUR AGENT'}),h('b','lgx-read-chip',{text:rt}),
why?h('span','lgx-read-why',{text:why.charAt(0).toUpperCase()+why.slice(1)+'.'}):null]));
}
var facts=[['NIGHT',row.nightText],['SIDES',row.sides],['PAYS',row.paysText]].filter(function(f){return f[1];});
if(facts.length)kids.push(h('dl','lgx-facts num',null,facts.map(function(f){return h('div','lgx-fact',null,[h('dt',null,{text:f[0]}),h('dd',null,{text:upper(f[1])})]);})));
if(row.deal&&(row.state==='sold'||row.state==='retained'||row.state==='contract')){
var dt=null;
arr(row.teams).forEach(function(t){if(!dt&&t&&t.name&&upper(t.name)===upper(row.deal.teamName))dt=t;});
kids.push(h('p','lgx-deal num',null,[dt?crestOf(dt,'lgx-deal-crest'):null,h('span','lgx-deal-t',null,[h('b',null,{text:upper(row.deal.teamName||'')}),h('span',null,{text:[row.deal.salaryText?row.deal.salaryText+' A SEASON':'',upper(row.deal.weeksText||'')].filter(Boolean).join(NB)})])]));
}

if(row.band&&row.join==='draft'&&(row.state==='entered'||row.state==='open'))kids.push(h('p','lgx-band',{text:'YOUR DRAFT ROUND: '+upper(row.band)+(row.state==='open'?' (if you enter)':'')}));
arr(row.clashes).slice(0,3).forEach(function(cl){kids.push(h('p','lgx-clash',null,[h('b',null,{text:'CLASHES: '}),h('span',null,{text:str(cl)})]));});
if(row.lock)kids.push(h('p','lgx-lock',{text:str(row.lock)}));
if(row.state==='unsold')kids.push(needRows(row.next));
if(row.state==='entered'&&row.join==='auction')kids.push(priceBtns(p,row));
var acts=[];
if(row.canEnter){

var go=K().btn((row.read&&row.read.band==='unlikely'?'btn-secondary':'btn-primary')+' btn-sm lgx-enter',[K().icon('contract'),h('span',null,{text:row.season>num(p.season,1)?'ENTER FOR NEXT SEASON':'ENTER YOUR NAME'})],function(){
after(p,call('register',[p,row.id,'fair']),'ENTERED');
},{fid:'lg-enter-'+row.id,label:'Enter your name: '+row.name});
acts.push(go);
}
if(row.canWithdraw){
acts.push(K().confirmBtn('btn-secondary btn-sm lgx-out','WITHDRAW','WITHDRAW?',function(){after(p,call('withdraw',[p,row.id]),null);},{fid:'lg-out-'+row.id}));
}
if(acts.length)kids.push(h('div','lgx-acts',null,acts));
if(row.by==='agent'&&row.state==='entered')kids.push(h('p','lgx-agent',{text:'Your agent entered you. Change it here.'}));
return h('li','lgx-row lgx-row--'+c,{'data-lg':row.id},kids);
}
U.section=function(p){
var R=call('rows',[p]);
if(!p|| !R|| !R.open|| !K())return[];
var rows=arr(R.rows),out=[],allLocked=rows.length>0&&rows.every(function(r){return r.state==='locked';});
var capN=R.cap&& !allLocked?h('span','pui-label-note num',{text:(R.cap.used||0)+' OF '+(R.cap.max||3)+' THIS SEASON'+(R.cap.next?' · '+R.cap.next+' OF '+(R.cap.max||3)+' NEXT':'')}):null;


out.push(K().label(U.TITLE,capN,'lgx-label'));
var body=[];
if(allLocked){
var why=rows[0].lock||'One senior match for your province opens the leagues.';
body.push(h('p','lgx-locked-l',null,[K().icon('lock'),h('span',null,{text: /opens/i.test(why)?why:str(why).replace(/\.$/,'')+' opens the leagues.'})]));
}else if(R.note)body.push(h('p','sec-note lgx-note',{text:str(R.note)}));
if(R.board&& !allLocked)body.push(h('p','lgx-boardl',null,[h('b',null,{text:'YOUR BOARD: '}),h('span',null,{text:str(R.board)})]));


var top=rows,more=[];
if(!allLocked){
more=rows.filter(isMore);
if(more.length>=2)top=rows.filter(function(r){return!isMore(r);});
else more=[];
}else{top=[];more=rows;}
if(top.length)body.push(h('ol','lgx-rows'+(allLocked?' is-locked':''),{'aria-label':'The leagues'},top.map(function(r){return rowEl(p,r,allLocked);})));
else if(!allLocked)body.push(h('p','lgx-none',{text:'Your agent rates every league unlikely for now. They are all under MORE LEAGUES, and you can still enter any of them.'}));
if(more.length){
var open=moreOpen(p);
var tg=K().btn('btn-secondary btn-block lgx-more'+(open?' is-open':''),[h('span',null,{text:(allLocked?'THE LEAGUES · ':'MORE LEAGUES · ')+more.length}),K().icon('next')],function(){
moreOpen(p,!open);
K().refresh();
},{fid:'lg-more',label:(allLocked?'The leagues, ':'More leagues, ')+more.length});
tg.setAttribute('aria-expanded',open?'true':'false');
body.push(tg);
if(open)body.push(h('ol','lgx-rows lgx-rows--more'+(allLocked?' is-locked':''),{'aria-label':allLocked?'The leagues':'More leagues','data-fid':'lg-more-list'},more.map(function(r){return rowEl(p,r,allLocked);})));
}


var LT=TC.LeagueTablesUI,wl= !allLocked&&LT&&typeof LT.button==='function'?LT.button(p,'lgx-world'):null;
if(wl)body.push(wl);
out.push(h('section','lgx',{'data-fid':'lg-section'},body));
return out;
};


function isMore(r){
if(r.state==='closed'||r.state==='banned'||r.state==='locked')return true;
return r.state==='open'&& !!r.read&&r.read.band==='unlikely';
}

function moreOpen(p,set){
var k='tonk.leagues.more.'+str(p&&p.id);
try{
if(set===undefined)return window.localStorage.getItem(k)==='1';
window.localStorage.setItem(k,set?'1':'0');
}catch(e){}
return!!set;
}
U._isMore=isMore;

U.deals=function(p){
var D=arr(call('deals',[p])).filter(function(d){return d&&d.lg!=='tpl'&&d.how!=='contract';});
if(!D.length|| !K())return[];


return[h('ul','lgx-deals',{'aria-label':'Your league sides this season'},D.map(function(d){
return h('li',null,[K().levelChip?K().levelChip('franchise','lgx-deal-lvl'):null,h('b',null,{text:upper(d.teamName||'')}),
h('span','num',{text:[upper(d.leagueName||''),upper(d.weeksText||''),d.salaryText||''].filter(Boolean).join(NB)})]);
}))];
};


U.card=function(p,onDone){
var c=call('card',[p]);
if(!c|| !K())return false;
var go=K().btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),K().icon('next')],function(){K().closeModal(true);},{fid:'lg-card-ok'});
go.setAttribute('data-primary','');
var see=K().btn('btn-secondary btn-sm',[K().icon('contract'),h('span',null,{text:'SEE CONTRACTS'})],function(){K().closeModal(true);K().open('offers',{});},{fid:'lg-card-see'});
var ent=arr(c.entered),said=arr(c.lines).some(function(l){return/entered you/i.test(str(l));});
var kick=c.title&& !/^(THE|FRANCHISE) LEAGUES$/i.test(str(c.title))?upper(c.title):'YOUR NAME CAN GO IN NOW';
var box=h('div','lgx-card',null,[
h('span','lgx-card-ic',null,K().icon('globe')),
h('small',null,{text:kick}),
h('b',null,{text:U.TITLE}),
h('div','lgx-card-l',null,arr(c.lines).map(function(l){return h('p',null,{text:str(l)});})),
ent.length&& !said?h('p','lgx-card-ent',null,[h('b',null,{text:'YOUR AGENT ENTERED YOU: '}),h('span',null,{text:ent.join(', ')+'.'})]):null,
h('div','lgx-card-foot',null,[go,see])
]);
call('cardSeen',[p]);
save(p);
K().openModal(box,{cls:'pui-modal-card--lgx',label:'Franchise leagues',onClose:function(){if(onDone)onDone();}});
return true;
};


U.nextInfo=function(p,id){
var c=call('unsoldCard',[p,id]);
if(!c)return null;
return{head:c.title||null,lines:arr(c.lines),rows:arr(c.next).map(function(n){return{short:n.label,text:n.have||'',ok: !!n.met};}),foot:c.list||null};
};
function leagueOf(id){var L=null;try{L=TC.ProData&&typeof TC.ProData.franchiseLeague==='function'?TC.ProData.franchiseLeague(id):null;}catch(e){L=null;}return L&&L.sides?L:null;}

function signing(p,night,done){
var SU=TC.ProStoriesUI,L=leagueOf(night.lg);
if(!SU||typeof SU.callup!=='function'|| !night.team){done();return;}
var c={id:'lgn-'+night.id,kind:'callup',level:'franchise',team:night.team,teamName:night.teamName,host:L?L.host:null,squad:night.teamName,
fast:night.kind==='draft'?'lgdraft':'auction',lg:night.lg,lgName:L?L.name:night.name};
try{SU.callup(c,p,{short:true,night:false,onDone:done});}catch(e){done();}
}
U.playNight=function(p,night,o){
o=o||{};
var done=function(){if(typeof o.onDone==='function')o.onDone();};
if(!p|| !night){done();return false;}
var show=call('show',[p,night.id]);
call('seenNight',[p,night.id]);
save(p);
var next=night.sold?null:U.nextInfo(p,night.id);
var then=function(){if(night.sold&&night.lg!=='tpl')signing(p,night,done);else done();};
if(show&&show.kind==='draft'&&TC.DraftNightUI){if(TC.DraftNightUI.play(show,{player:p,next:next,onDone:then}))return true;}
else if(show&&TC.AuctionNightUI){if(!show.next&&next)show.next=next;if(TC.AuctionNightUI.play(show,{player:p,onDone:then}))return true;}
then();
return false;
};
U.isPlaying=function(){
try{return!!((TC.DraftNightUI&&TC.DraftNightUI.isPlaying())||(TC.AuctionNightUI&&TC.AuctionNightUI.isPlaying()));}catch(e){return false;}
};
U.skip=function(force){
var D=TC.DraftNightUI,A=TC.AuctionNightUI;
if(D&&D.isPlaying()){if(force)D.stop();else D.backFirst();return true;}
if(A&&A.isPlaying()){if(force)A.stop();else A.backFirst();return true;}
return false;
};
TC.ProLeaguesUI=U;
})(window.TC=window.TC||{});
