























(function(TC){
'use strict';
var FR={},EMPTY={no:[],alt:{},move:null};
function num(v,d){var n=Number(v);return isFinite(n)?n:d===undefined?0:d;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function arr(v){return Array.isArray(v)?v:[];}
function PD(){return TC.ProData;}
function Pro(){return TC.Pro||null;}
function X(){var P=Pro();return P&&P._xr?P._xr:null;}
function W(){var P=Pro();return P&&P._pw?P._pw:null;}
function PL(){var L=TC.ProLeagues;return L&&typeof L.openInfo==='function'?L:null;}
function info(p,ref){var P=Pro();return P?P.teamInfo(ref,p):null;}
function nameOf(p,ref){var i=info(p,ref);return i?i.name:'your side';}
function money(n){var P=Pro();return P&&P.money?P.money(n):'T$'+Math.round(n);}
function active(p,slot,s){var x=X();return x?x.activeContract(p,slot,s):null;}
function ended(p){return!!(p&&p.cur&&p.cur.ended);}
function S0(p){return p&&isObj(p.free)&&p.free.v===1?p.free:EMPTY;}
function S(p){if(S0(p)===EMPTY)p.free={v:1,no:[],alt:{},move:null};return p.free;}

function released(p,ref){var T=TC.ProStanding;return!!(T&&T.released(p,ref));}
function refused(p,ref,s){return S0(p).no.some(function(x){return x.ref===ref&&x.s===(s||p.season);});}
function offerOf(p,id){var o=null;arr(p&&p.offers).forEach(function(x){if(x&&x.id===id)o=x;});return o;}
function list(names){return names.length<2?names.join(''):names.slice(0,-1).join(', ')+' and '+names[names.length-1];}
function rngOf(p,salt){var w=W();return w.rngFor(p.id+':free:'+p.season+':'+salt);}



function hereRef(p){var d=active(p,'domestic',p.season+1)||active(p,'domestic');return d?d.team:null;}
FR.sides=function(p){
var w=W(),n=w?w.nationOf(p):null,o,here,rows;
if(!n)return[];
o=w.selOvr(p);here=hereRef(p);
rows=arr(n.provinces).map(function(pv){
var ref='dom:'+pv.id,i=info(p,ref);
return{ref:ref,name:i.name,short:i.short,kit:i.kit,need:Math.round(w.teamMean(i)),here:ref===here,refused:refused(p,ref),released:released(p,ref),will:false};
});

var weak=rows.filter(function(r){return!r.here&& !r.released;}).sort(function(a,b){return a.need-b.need||(a.ref<b.ref? -1:1);}).slice(0,2);
rows.forEach(function(r){r.will= !r.here&& !r.released&&(o>=r.need||weak.indexOf(r)>=0);});
return rows;
};

function others(p,except){
var w=W();
return FR.sides(p).filter(function(r){return r.will&& !r.refused&&r.ref!==except&& !arr(p.offers).some(function(o){return o.team===r.ref;});})
.sort(function(a,b){return w.hash(p.id+p.season+a.ref)-w.hash(p.id+p.season+b.ref);}).slice(0,2);
}
function provOffer(p,ref,salt,blurb,ask){
var x=X(),o=x.makeOffer(p,'domestic',ref,12000+(x.selOvr(p))*450,2,x.naturalPromise(p),rngOf(p,salt+ref),blurb);
if(ask)o.ask=1;
return o;
}


FR.callRef=function(p){
var home='dom:'+p.home,s=p.season-1;
if(!refused(p,home,s)&& !released(p,home))return null;
var r=FR.sides(p).filter(function(x){return x.will&&x.ref!==home;}),w=W();
var fresh=r.filter(function(x){return!refused(p,x.ref,s);});
r=fresh.length?fresh:r;
r.sort(function(a,b){return w.hash(p.id+s+a.ref)-w.hash(p.id+s+b.ref);});
return r.length?r[0].ref:null;
};


function otherClub(p){
var w=W(),mine=arr(p.offers).map(function(o){return o.team;});
return PD().CLUBS.map(function(c){return'club:'+c.id;}).filter(function(r){return mine.indexOf(r)<0&& !refused(p,r)&&info(p,r);})
.sort(function(a,b){return w.hash(p.id+p.season+a)-w.hash(p.id+p.season+b);})[0]||null;
}
function lgIdOf(o){return o.slot==='franchise'?'tpl':String(o.slot).indexOf('lg:')===0?o.lg||String(o.slot).slice(3):null;}
FR.info=function(p,id){
var o=offerOf(p,id);
if(!o|| !X()|| !W())return null;
var out={can:true,why:'',word:'SAY NO',q:'Say no to '+o.teamName+'?',yes:'SAY NO',no:'KEEP THE OFFER',lines:[],slot:o.slot,team:o.team};
var rest=p.offers.filter(function(x){return x.slot===o.slot&&x.id!==o.id;}),lg=lgIdOf(o),d;
if(o.slot==='domestic'){
d=active(p,'domestic',p.season+1);
if(o.ask&&(d||rest.length)){
out.word='STAY WHERE YOU ARE';out.yes='STAY';
out.q='Stay with '+nameOf(p,d?d.team:rest[0].team)+'?';
out.lines.push(o.teamName+' withdraw this offer. You can ask for a move again next season.');
return out;
}
if(rest.length)out.lines.push('You still have '+list(rest.map(function(x){return x.teamName;}))+' to choose from.');
else{
var now=active(p,'domestic'),alt=now&&S0(p).alt.domestic!==p.season?others(p,o.team):[];
if(alt.length)out.lines.push(list(alt.map(function(r){return r.name;}))+(alt.length>1?' make you an offer':' makes you an offer')+' straight away.');
else out.lines.push('No other province is asking. You start next season with '+nameOf(p,p.contracts.club.team)+', your club. A province can still call you up during the season.');

if(now&&now.team===o.team&&(!o.std||captainAt(p,o.team)))out.lines.push(o.std?'You lose the captaincy here.':'You lose the loyalty raise'+(captainAt(p,o.team)?' and the captaincy':'')+' here.');
}
out.lines.push('This offer does not come back.');
return out;
}
if(lg){
var A=PL()?PL().openInfo(p,lg):null,night=A&&A.join==='draft'?'draft':'auction',The=A?A.name.replace(/^the /i,''):'';
if(!A){out.lines.push('You have no side there next season.');return out;}
if(!A.ok){
out.lines.push('You would have no '+The+' side next season. '+A.line);
return out;
}
out.word='GO INTO THE '+night.toUpperCase();out.yes=out.word;out.no='KEEP THE OFFER';
out.q='Turn down '+o.teamName+' and go into the '+The+' '+night+'?';
out.lines.push(A.now?'The '+night+' is held straight away. Any side can '+(A.join==='draft'?'pick':'buy')+' you, this one too.'
:'The '+night+' is on '+cap(A.when)+' next season. Any side can '+(A.join==='draft'?'pick':'buy')+' you, this one too.');
out.lines.push('Your agent: '+A.word+' to '+(A.join==='draft'?'be picked':'sell')+(A.price?', for about '+money(A.price)+' a season':'')+'. This offer pays '+money(o.salary)+'.');
out.lines.push('If no side '+(A.join==='draft'?'picks you':'bids')+', you have no '+The+' side next season.'+(A.list?' You go on the replacement list, and you still play for your province.':''));
out.lines.push('This offer does not come back.');
out.read=A;
return out;
}
if(o.slot==='central'){
out.lines.push('The selectors can still pick you for every match.');
out.lines.push('You lose '+money(o.salary)+' for the year. The board offers again next season if you are still in the squad.');
return out;
}

if(!rest.length&&S0(p).alt.club===p.season){
out.can=false;
out.why='This is the last club asking. You need a side to play for.';
return out;
}
if(rest.length)out.lines.push('You still have '+list(rest.map(function(x){return x.teamName;}))+' to choose from.');
else{var c=otherClub(p);if(!c){out.can=false;out.why='This is the last club asking. You need a side to play for.';return out;}out.lines.push(nameOf(p,c)+' make you an offer instead.');}
out.lines.push('This offer does not come back.');
return out;
};

var MON={JAN:'January',FEB:'February',MAR:'March',APR:'April',MAY:'May',JUN:'June',JUL:'July',AUG:'August',SEP:'September',OCT:'October',NOV:'November',DEC:'December'};
function cap(t){return String(t).replace(/[A-Za-z]{3,}/,function(m){return MON[m.toUpperCase()]||m;});}
function captainAt(p,ref){var r=p.captaincy&&p.captaincy.roles?p.captaincy.roles.dom:null;return!!(r&&r.team===ref);}
FR.decline=function(p,id){
var o=offerOf(p,id),x=X(),I=o?FR.info(p,id):null;
if(!o|| !I)return{error:'offer'};
if(!I.can)return{error:'last',line:I.why};
var st=S(p),added=[],night=null,lg=lgIdOf(o),rest;
var stay= !!(o.ask&&(active(p,'domestic',p.season+1)||p.offers.some(function(y){return y.slot==='domestic'&&y.id!==o.id;})));
p.offers=p.offers.filter(function(y){return y.id!==o.id;});
st.no.push({s:p.season,slot:o.slot,ref:o.team});
st.no=st.no.slice(-24);
if(st.move&&st.move.ref===o.team)st.move=null;
rest=p.offers.filter(function(y){return y.slot===o.slot;});
if(o.slot==='domestic'&& !rest.length&& !stay&&active(p,'domestic')&&st.alt.domestic!==p.season){
st.alt.domestic=p.season;
added=others(p,o.team).map(function(r){return provOffer(p,r.ref,'alt','They heard you were leaving. They have a place and a peg for you.');});
}else if(o.slot==='club'&& !rest.length){
st.alt.club=p.season;
var c=otherClub(p);
if(c)added=[x.makeOffer(p,'club',c,0,1,'club',rngOf(p,c),'They heard you were looking for a club. There is a place in the side.')];
}else if(lg&&PL())night=PL().goOpen(p,lg);
added.forEach(function(a){p.offers.push(a);});
var line=stay?'You stay where you are. '+o.teamName+' withdrew their offer.'
:'You said no to '+o.teamName+'.'+(added.length?' '+list(added.map(function(a){return a.teamName;}))+(added.length>1?' have':' has')+' made you an offer.'
:lg?(night&&night.entered?' Your name is in the '+(I.read?I.read.name.replace(/^the /i,'')+(I.read.join==='draft'?' draft':' auction'):'auction')+'.':''):'');
Pro().addNews(p,'offer',line,'offer');
return{ok:true,slot:o.slot,team:o.teamName,stay:stay,added:added.map(function(a){return a.teamName;}),night:night&&night.night?night.night:null,entered: !!(night&&night.entered),left:p.offers.length,line:line};
};


function moveOf(p){var m=S0(p).move;return isObj(m)&&m.s===p.season?m:null;}
FR.move=function(p){
var out={can:false,why:null,line:'',ended:ended(p),here:null,hereName:'',until:null,ask:null,sides:[],loses:''};
if(!p|| !p.contracts|| !W()||p.retired){out.why='retired';return out;}
var d=active(p,'domestic',p.season+1)||active(p,'domestic'),plan=isObj(p.xr)&&isObj(p.xr.plan)?p.xr.plan:{};
if(!d||W().schoolNow(p)){out.why='none';out.line='You have no province yet. The first one to sign you is your first choice of side.';return out;}
out.here=d.team;out.hereName=nameOf(p,d.team);out.until=d.until;
if(plan.nat){out.why='nation';out.line='You are moving country after this season, so a move between provinces is off.';return out;}
if(plan.prov){out.why='agreed';out.line='You have already agreed a move to '+nameOf(p,plan.prov.ref)+' after this season.';return out;}

var now=active(p,'domestic');
if(out.ended&&now&&now.team!==d.team){out.why='done';out.line='You have signed for '+out.hereName+' from next season.';return out;}
var m=moveOf(p);
out.can=true;
out.sides=FR.sides(p);
out.ovr=Math.floor(W().selOvr(p));
out.ask=m?{ref:m.ref,name:nameOf(p,m.ref)}:null;
out.loses=captainAt(p,d.team)?'You give up the captaincy and the loyalty raise at '+out.hereName+'.':'You give up the loyalty raise at '+out.hereName+'.';
return out;
};
var ASK_BLURB='You asked for this move. They have a place for you. A plain renewal\'s money, no loyalty raise yet.';
FR.askMove=function(p,ref){
var M=FR.move(p);
if(!M.can)return{error:M.why||'none',line:M.line};
var r=M.sides.filter(function(x){return x.ref===ref;})[0];
if(!r||r.here|| !r.will)return{error:'side',line:'They have no place for you right now.'};
if(r.refused)return{error:'refused',line:'You already said no to them this season.'};
var st=S(p),old=st.move;
st.move={s:p.season,ref:ref};
if(!M.ended)return{ok:true,now:false,name:r.name};

if(old&&old.ref!==ref)p.offers=arr(p.offers).filter(function(o){return!(o.ask&&o.team===old.ref);});
if(!arr(p.offers).some(function(o){return o.slot==='domestic'&&o.team===ref;}))p.offers.push(provOffer(p,ref,'move',ASK_BLURB,true));
return{ok:true,now:true,name:r.name};
};
FR.cancelMove=function(p){
var m=moveOf(p);
if(!m)return{error:'none'};
S(p).move=null;
p.offers=arr(p.offers).filter(function(o){return!(o.ask&&o.team===m.ref);});
return{ok:true};
};

FR.offers=function(p,offers){
var m=moveOf(p);
if(!m|| !FR.move(p).can)return offers;
if(offers.some(function(o){return o.slot==='domestic'&&o.team===m.ref;}))return offers;
return offers.concat([provOffer(p,m.ref,'move',ASK_BLURB,true)]);
};

FR.agentSkips=function(p,o){return!!(o&&o.ask&&active(p,'domestic',p.season+1));};


FR.migrate=function(p){
if(!p||p.free===undefined)return p;
var f=p.free;
if(!isObj(f)||f.v!==1){delete p.free;return p;}
f.no=arr(f.no).filter(function(x){return isObj(x)&&typeof x.ref==='string'&&typeof x.s==='number';}).slice(-24);
if(!isObj(f.alt))f.alt={};
if(!isObj(f.move)||typeof f.move.ref!=='string'||typeof f.move.s!=='number'|| !info(p,f.move.ref))f.move=null;
return p;
};
TC.ProFreedom=FR;
})(window.TC=window.TC||{});
