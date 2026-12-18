












(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit)return;
var K=PUI.kit,h=K.h,label=K.label,upper=K.upper,str=K.str,num=K.num;

function Y(){var M=TC.ProU19;return M&&typeof M.history==='function'?M:null;}
function Pro(){return TC.Pro||null;}
function natName(code){var n=code&&K.nationOf?K.nationOf(code):null;return n?n.name:str(code);}
function flag(code,cls){return code?K.flag(code,'pw-flag '+(cls||'')):h('span','pw-flag pw-flag--none '+(cls||''));}
function cup(cls){
var WU=TC.ProWorldUI,T=TC.Tourney,t=T&&typeof T.trophy==='function'?T.trophy('u19wc'):null;
return WU&&typeof WU.trophyEl==='function'?WU.trophyEl(t||{shape:'urn',metal:'silver',name:'The Little Urn'},cls):h('span','pw-cup '+(cls||''));
}
function hist(p){var M=Y();if(!M|| !p)return null;try{return M.history(p);}catch(e){return null;}}


function honours(p){
var H=hist(p);
if(!H|| !H.hist|| !H.hist.length)return null;
var M=Y(),shown=M.eligible(p)||H.hist.some(function(x){return x.you;});
if(!shown)return null;
return[label('UNDER-19 WORLD CUP',h('span','pui-label-note',{text:'ROLL OF HONOUR'})),
h('ul','pw-honours pu19-honours',null,H.hist.slice(0,12).map(function(x,i){
var mine=x.c===p.nation;
return h('li','pw-honour tx-item'+(mine?' is-you':''),{style:{'--i':String(Math.min(i,12))}},[
h('span','pw-honour-s num',{text:'S'+x.s}),cup('pw-cup--xs'),
h('span','pw-honour-t',null,[h('small',null,{text:'UNDER-19 WORLD CUP'+(x.h?' · '+upper(natName(x.h)):'')}),
h('b',null,[flag('u19:'+x.c,'pw-flag--sm'),h('span',null,{text:upper(natName(x.c))+' U19'})]),
h('span',null,{text:'beat '+natName(x.r)+' U19'+(x.you?' · you played':'')}),

x.pot?h('span','pu19-pot',null,[h('span',null,{text:'Player of the Tournament: '}),TC.NameCard?TC.NameCard.btn({id:x.pot[2]!==undefined?x.pot[2]:null,name:str(x.pot[0]),world:true},K.nameEl('span',null,str(x.pot[0])),null,{kind:'pro'}):K.nameEl('span',null,str(x.pot[0]))]):null])
]);
}))];
}
function hasRecords(p){var M=Y();return!!(M&&M.on(p));}


function rows(rb){
var out=[];
var add=function(k,lab,x,val,who,code,vs,s,cd){if(x)out.push({k:k,label:lab,value:val,who:who,code:code,vs:vs,s:s,cd:Array.isArray(cd)?cd:null});};
add('hs','HIGHEST SCORE · YOUTH ODI',rb.hs,rb.hs&&rb.hs[0]+(rb.hs[1]?'*':''),rb.hs&&rb.hs[2],rb.hs&&rb.hs[3],rb.hs&&rb.hs[4],rb.hs&&rb.hs[5],rb.hs&&rb.hs[6]);
add('bb','BEST BOWLING · YOUTH ODI',rb.bb,rb.bb&&rb.bb[0]+'/'+rb.bb[1],rb.bb&&rb.bb[2],rb.bb&&rb.bb[3],rb.bb&&rb.bb[4],rb.bb&&rb.bb[5],rb.bb&&rb.bb[6]);
add('tt','HIGHEST TOTAL · YOUTH ODI',rb.tt,rb.tt&&rb.tt[0]+'/'+rb.tt[1],rb.tt&&natName(rb.tt[2])+' U19',rb.tt&&rb.tt[2],rb.tt&&rb.tt[3],rb.tt&&rb.tt[4],rb.tt&&rb.tt[5]);
add('ths','HIGHEST SCORE · YOUTH TEST',rb.ths,rb.ths&&rb.ths[0]+(rb.ths[1]?'*':''),rb.ths&&rb.ths[2],rb.ths&&rb.ths[3],rb.ths&&rb.ths[4],rb.ths&&rb.ths[5],rb.ths&&rb.ths[6]);

if(!rb.ev){
add('wr','MOST RUNS IN ONE UNDER-19 WORLD CUP',rb.wr,rb.wr&&String(rb.wr[0]),rb.wr&&rb.wr[1],rb.wr&&rb.wr[2],null,rb.wr&&rb.wr[3]);
add('ww','MOST WICKETS IN ONE UNDER-19 WORLD CUP',rb.ww,rb.ww&&String(rb.ww[0]),rb.ww&&rb.ww[1],rb.ww&&rb.ww[2],null,rb.ww&&rb.ww[3]);
}
return out;
}

function yours(p,k){
var R=Pro();
if(!R||typeof R.stats!=='function')return null;
var st=null;
try{st=R.stats(p,{level:'u19',format:k==='ths'?'TEST':'ODI'});}catch(e){st=null;}
if(!st|| !st.matches)return null;
if((k==='hs'||k==='ths')&&st.batting&&st.batting.inns)return st.batting.hsText;
if(k==='bb'&&st.bowling&&st.bowling.wkts)return st.bowling.bbi;
return null;
}
function records(p){
var H=hist(p),body=[];
if(!H)return[K.empty('No youth cricket in this career yet. The Under-19 book opens with the first youth international.','rank')];
body.push(h('p','sec-note',{text:'The youth game\'s own book: the Youth ODIs and Youth Tests every nation\'s Under-19 side plays, and each youth event\'s own records. Anyone can break them: a teammate\'s record goes in under his name.'}));
body.push(label('THE UNDER-19 BOOK',h('span','pui-label-note',{text:'YOUTH ODIS AND TESTS'})));
body.push(h('ul','pw-recs pu19-recs',null,rows(H.rb||{}).map(function(r,i){

var played=num(r.s,0)>0,me=played&&r.who===str(p.name),mine=yours(p,r.k),E=TC.EventRecords,yr=E&&typeof E.yearOf==='function'?E.yearOf(num(r.s,0),p.y0):0;
var li=h('li','pw-rec tx-item'+(me?' is-you':'')+(!played?' is-old':''),{style:{'--i':String(i)}},[
h('small','pw-rec-l',{text:r.label}),
h('b','pw-rec-v num',null,[h('span',null,{text:str(r.value)})]),
h('span','pw-rec-who',null,[r.code?flag(r.code,'pw-flag--sm'):null,h('span',null,[me?'YOU: ':null,K.nameEl('span',null,str(r.who))])]),
h('small','pw-rec-when',{text:(r.vs?'v '+natName(r.vs)+' · ':'')+yr}),
mine?h('small','pw-rec-you',{text:'YOUR BEST: '+mine}):null
]);

var WU0=TC.ProWorldUI;
return WU0&&typeof WU0.recOpen==='function'?WU0.recOpen(li,{key:r.k,label:r.label,value:str(r.value),unit:'',holder:{name:str(r.who),code:r.code},vs:r.vs,vsName:r.vs?natName(r.vs):'',
year:yr,season:num(r.s,0),old: !played,cd:r.cd},{format:r.k==='ths'?'TEST':'ODI',book:'YOUTH '+(r.k==='ths'?'TESTS':'ODIS')}):li;
})));

var WU=TC.ProWorldUI;
(H.books||[]).forEach(function(b){
if(!WU||typeof WU.bookRows!=='function')return;
body.push(label(upper(b.name)));
body.push(WU.bookRows(b,p));
var lg=WU.bookLog(b,3);
if(lg){body.push(label('RECENTLY BROKEN'));body.push(lg);}
});

var g=(H.grads||[]).slice(0,8);
if(g.length){
body.push(label('THE NEXT GENERATION',h('span','pui-label-note',{text:'NOW IN THE SENIOR GAME'})));
body.push(h('ul','pw-honours pu19-grads',null,g.map(function(x,i){
return h('li','pw-honour tx-item'+(x.code===p.nation?' is-you':''),{style:{'--i':String(Math.min(i,12))}},[
h('span','pw-honour-s num',{text:'S'+x.season}),flag(x.code,'pw-flag--sm'),
h('span','pw-honour-t',null,[(TC.NameCard?TC.NameCard.btn({id:x.world,name:x.name,world:true},h('b',null,[K.nameEl('span',null,str(x.name))]),'tc-nbtn--block',{kind:'pro'}):h('b',null,[K.nameEl('span',null,str(x.name))])),h('span',null,{text:natName(x.code)+' U19, now in the senior game'})])
]);
})));
}
return body;
}






function debugCareer(kind,o){
o=o||{};
var P=Pro(),PD=TC.ProData,PF=TC.ProFlow,M=Y();
if(!P|| !PD|| !PF||typeof PF._debugUse!=='function'|| !M)return null;
var two=kind==='wc'||kind==='wccall'||kind==='final';
var nation=o.nation||(two?'IND':'NAM'),role=o.role||'batter';
var p=P.newPlayer({name:o.name||'Tjaart Nel',nation:nation,role:role,style:PD.ROLES[role].styles[0],appearance:null,school:false},1761800000000+num(o.seed,0));
var good=function(q){
var m=Math.round(M.levelMean(q.nation)+10),w=PD.ROLES[role].weights;
Object.keys(q.ratings).forEach(function(k){if(w[k])q.ratings[k]=Math.max(q.ratings[k],m);});
q.form=64;
};
var sim=function(q,n,stop){
for(var i=0;i<n;i++){
var ev=P.nextEvent(q);
if(!ev||(stop&&stop(ev)))return ev;
P.completeMatch(q,P.quickSim(q,{event:ev,boost:6,seed:2000+i}),{simulated:true});
}
return null;
};
var seen=function(q,all){try{P.pendingCallups(q).forEach(function(c){if(all||c.level!=='u19')P.markCallupSeen(q,c.id);});}catch(e){}};
return PF._debugUse(p,function(q){
q.age=two?16:17;
good(q);
if(kind==='callup'||kind==='tour'){sim(q,80,function(ev){return ev.level==='u19';});seen(q,kind==='tour');return;}
if(kind==='q'){sim(q,160,function(ev){return ev.window==='u19q';});seen(q,true);return;}
sim(q,200);
seen(q,true);
P.endSeason(q);
var off=(q.offers||[]).filter(function(x){return x.team===q.startClub;})[0]||(q.offers||[])[0];
if(off)P.acceptOffer(q,off.id);
P.advanceSeason(q);
good(q);
sim(q,80,function(ev){return ev.window==='u19w'&&(kind!=='final'||ev.knockout==='final');});
seen(q,kind!=='wccall');
},kind==='callup'||kind==='wccall');
}

TC.ProU19UI={honours:honours,hasRecords:hasRecords,records:records,_debug:debugCareer};
})(window.TC=window.TC||{});
