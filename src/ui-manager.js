























(function(TC){
'use strict';
var PUI=TC.ProUI,K=PUI&&PUI.kit;
if(!K){if(window.console)console.warn('[TC.ManagerUI] TC.ProUI.kit is missing: no manager screens');return;}
var h=K.h,append=K.append,setText=K.setText,toggle=K.toggle,removeEl=K.removeEl,upper=K.upper,str=K.str,num=K.num,
isNum=K.isNum,arr=K.arr,clamp=K.clamp,fmtInt=K.fmtInt,plural=K.plural,marks=K.marks,later=K.later,raf=K.raf,
sfx=K.sfx,nameEl=K.nameEl,fitName=K.fitName,pill=K.pill;
var hasOwn=Object.prototype.hasOwnProperty;
var MUI={};


function M(){return TC.Manager||null;}
function MD(){return TC.ManagerData||{};}
function FL(){return TC.ManagerFlow||null;}
function PD(){return TC.ProData||{};}
function mgr(){var f=FL();try{return f&&typeof f.mgr==='function'?f.mgr():null;}catch(e){return null;}}
function warn(msg,e){if(window.console)console.warn('[TC.ManagerUI] '+msg,e||'');}

function safe(fn,d){try{var v=fn();return v===undefined||v===null?(d===undefined?null:d):v;}catch(e){warn('model',e);return d===undefined?null:d;}}

function act(name){
var f=FL(),args=Array.prototype.slice.call(arguments,1);
if(!f||typeof f[name]!=='function'){warn('no flow action '+name);return undefined;}
try{return f[name].apply(f,args);}catch(e){if(window.console)console.error('[TC.ManagerUI] '+name,e);return{error:'failed'};}
}
function dirty(){act('dirty');}


function money(n){
n=Math.max(0,Math.round(num(n,0)));
if(n>=1e6)return'T$'+(Math.round(n/1e5)/10)+'M';
if(n>=1e4)return'T$'+Math.round(n/1e3)+'k';
return'T$'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
}



function ofCap(a,b){return money(a)+'/'+money(b);}


function weekWords(w){w=num(w,0);return w>0?'WEEK '+w:'PRE-SEASON';}
var WAGES_CAP='WAGES / CAP',BOOK_PURSE='BOOK / PURSE';
function ordinalUp(n){var s=['TH','ST','ND','RD'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
var ROLE={
batter:{ab:'BAT',name:'BATTER',icon:'bat',cat:'BA'},
pace:{ab:'PACE',name:'QUICK',icon:'ball',cat:'FA'},
spin:{ab:'SPIN',name:'SPINNER',icon:'spin',cat:'SP'},
allrounder_pace:{ab:'AR',name:'ALL-ROUNDER',icon:'allround_pace',cat:'AL'},
allrounder_spin:{ab:'AR',name:'ALL-ROUNDER',icon:'allround_spin',cat:'AL'}
};
function roleOf(r){return ROLE[r]||ROLE.batter;}

function roleAb(row){
if(!row)return'';
if(row.keeper)return'WK';
if(row.role==='allrounder_pace')return'AR · PACE';
if(row.role==='allrounder_spin')return'AR · SPIN';
return roleOf(row.role).ab;
}


function roleKey(row){
if(!row)return'bat';
if(row.keeper)return'wk';
if(row.role==='allrounder_pace'||row.role==='allrounder_spin')return'ar';
return row.role==='pace'?'pace':row.role==='spin'?'spin':'bat';
}
function roleBadge(row){return h('i','mg-role mg-role--'+roleKey(row),{text:roleAb(row).split(' · ')[0]});}
function roleRest(row){return roleAb(row).split(' · ').slice(1);}
var STYLE_WORD={fast:'FAST',medium:'MEDIUM',offspin:'OFF-SPIN',legspin:'LEG-SPIN'};
function styleWord(row){
if(!row|| !row.style)return'';

if(row.arm==='L'&&row.style==='offspin')return'LEFT-ARM ORTHODOX';
if(row.arm==='L'&&row.style==='legspin')return'LEFT-ARM WRIST SPIN';
return(row.arm==='L'?'LEFT-ARM ':'')+(STYLE_WORD[row.style]||upper(row.style));
}
var CAT_WORD={WK:'KEEPERS',BA:'BATTERS',AL:'ALL-ROUNDERS',FA:'QUICKS',SP:'SPINNERS'};

var POST_WORD={club:'CLUB',domestic:'DOMESTIC',franchise:'FRANCHISE',national:'NATIONAL'};
var POST_JOB={club:'CLUB COACH',domestic:'HEAD COACH',franchise:'FRANCHISE COACH',national:'NATIONAL COACH'};

var POST_SHORT={club:'CLUB',domestic:'DOM',franchise:'FRA',national:'NAT'};
var POST_LEVEL={club:'club',domestic:'domestic',franchise:'franchise',national:'international'};
var FK_WORD={T10:'T10',T20:'T20',FC:'FOUR-DAY',ODI:'ODI',TEST:'TEST'};
function fmtWord(fx){
if(!fx)return'';
if(fx.format==='TEST')return fx.level==='domestic'||fx.formatKey==='FC'?'FOUR-DAY':'TEST';
return upper(fx.format||'T20');
}
function tier(o){return o>=85?'elite':o>=75?'gold':o>=65?'lime':o>=50?'cyan':'base';}
function formBand(f){
f=num(f,50);
return f>=75?{id:'peak',t:'PEAK',ic:'flame'}:f>=60?{id:'hot',t:'HOT',ic:'flame'}:f>=40?{id:'steady',t:'STEADY',ic:'steady'}
:f>=25?{id:'cold',t:'COLD',ic:'snow'}:{id:'slump',t:'SLUMP',ic:'snow'};
}
var MOOD=[[85,'FULL CONFIDENCE'],[70,'CONTENT'],[55,'SATISFIED'],[40,'MONITORING'],[25,'WANTS TO TALK'],[0,'THE BIG MEETING ROOM']];
function mood(c){c=num(c,50);for(var i=0;i<MOOD.length;i++)if(c>=MOOD[i][0])return MOOD[i][1];return MOOD[MOOD.length-1][1];}
var AGG_CLS=['vdef','def','nor','agg','vagg'];
function aggShort(l){var A=MD().AGG||{};return(A.short||['V DEF','DEF','NOR','AGG','V AGG'])[clamp(num(l,0),-2,2)+2];}
function aggLabel(l){var A=MD().AGG||{};return(A.labels||['VERY DEFENSIVE','DEFENSIVE','NORMAL','AGGRESSIVE','VERY AGGRESSIVE'])[clamp(num(l,0),-2,2)+2];}
function aggNote(kind,l){var A=MD().AGG||{};return((kind==='bowl'?A.bowl:A.bat)||[])[clamp(num(l,0),-2,2)+2]||'';}


var SK=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
function svg(inner){return'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+inner+'</svg>';}
var MI={
squad:svg('<circle cx="8.2" cy="7.4" r="3.4"/><circle cx="16.6" cy="8.6" r="2.7"/><path d="M1.8 20.6c.5-4.7 3-7 6.4-7s5.9 2.3 6.4 7z"/><path d="M15.3 13.4c3.6-.5 6.4 1.6 6.9 7.2h-5.4"/>'),
clipboard:svg('<rect x="4.2" y="3.6" width="15.6" height="18" rx="2"'+SK+' stroke-width="2.2"/><rect x="8.4" y="1.8" width="7.2" height="3.8" rx="1.2"/><path d="M8 10.5l2.2 2.2L14.6 8M8 17h8"'+SK+' stroke-width="2"/>'),
gavel:svg('<rect x="9.2" y="2.4" width="9.6" height="5.6" rx="1.4" transform="rotate(45 14 5.2)"/><path d="M11.2 10.6L3.4 18.4"'+SK+' stroke-width="2.8"/><rect x="11.6" y="18.2" width="10" height="3.2" rx="1"/>'),
paddle:svg('<ellipse cx="12" cy="8.6" rx="6.6" ry="6.6"/><path d="M12 15.2v6.6"'+SK+' stroke-width="3"/><path d="M9.4 8.6h5.2" stroke="#0E1210" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>'),
table:svg('<rect x="3" y="4" width="18" height="16" rx="2"'+SK+' stroke-width="2.2"/><path d="M3 9h18M3 14.5h18M9.5 4v16"'+SK+' stroke-width="1.9"/>'),
board:svg('<rect x="2.6" y="7.4" width="18.8" height="12.6" rx="2"/><path d="M8.6 7.4V5.2a1.6 1.6 0 011.6-1.6h3.6a1.6 1.6 0 011.6 1.6v2.2"'+SK+' stroke-width="2"/><path d="M2.6 12.4h18.8" stroke="#0E1210" stroke-opacity=".45" stroke-width="1.8"/>'),
academy:svg('<path d="M12 21.2v-7.6"'+SK+' stroke-width="2.4"/><path d="M12 14.2c-4.8 0-7.4-2.8-7.6-7.4 4.4 0 7.4 2.6 7.6 7.4zM12 12.6c.3-4.3 2.8-6.9 7.3-7.1-.1 4.3-2.8 7-7.3 7.1z"/>'),
pen:svg('<path d="M15.6 3.6l4.8 4.8-10.6 10.6-6 1.2 1.2-6z"/><path d="M13.4 5.8l4.8 4.8" stroke="#0E1210" stroke-opacity=".45" stroke-width="1.8"/>'),
inbox:svg('<rect x="2.6" y="5" width="18.8" height="14" rx="2"'+SK+' stroke-width="2.2"/><path d="M3.4 6.2l8.6 6.6 8.6-6.6"'+SK+' stroke-width="2.1"/>'),
feed:svg('<path d="M4 4.4h16a1.6 1.6 0 011.6 1.6v9.4a1.6 1.6 0 01-1.6 1.6H11l-5 4v-4H4a1.6 1.6 0 01-1.6-1.6V6A1.6 1.6 0 014 4.4z"/><path d="M7 9h10M7 12.4h6.4" stroke="#0E1210" stroke-opacity=".45" stroke-width="1.7" stroke-linecap="round"/>'),
swap:svg('<path d="M4 8h13.5M14 4.5L17.5 8 14 11.5M20 16H6.5M10 12.5L6.5 16l3.5 3.5"'+SK+' stroke-width="2.4"/>'),
armband:svg('<path d="M3.4 8.4l17.2-2.6v8.8L3.4 17.2z"/><path d="M8.4 9.8c1.4-.8 3-.8 3.6.4.5 1.1-.4 2-1.6 2.4 1.3.2 2 1 1.7 2.1-.4 1.3-2.2 1.6-3.7.8" stroke="#0E1210" stroke-opacity=".55" stroke-width="1.5" fill="none" stroke-linecap="round"/>'),
drinks:svg('<path d="M8.6 2.6h6.8v3l1.6 2.6v12.2a1.4 1.4 0 01-1.4 1.4H8.4A1.4 1.4 0 017 20.4V8.2l1.6-2.6z"/><path d="M7.4 12.4h9.2" stroke="#0E1210" stroke-opacity=".45" stroke-width="1.8"/>'),
letter:svg('<rect x="3" y="5.4" width="18" height="13.2" rx="1.6"/><path d="M3.8 6.4L12 12.6l8.2-6.2" stroke="#0E1210" stroke-opacity=".5" stroke-width="1.8" fill="none" stroke-linecap="round"/>'),
slots:svg('<rect x="3.4" y="3.4" width="7.4" height="7.4" rx="1.4"/><rect x="13.2" y="3.4" width="7.4" height="7.4" rx="1.4"/><rect x="3.4" y="13.2" width="7.4" height="7.4" rx="1.4"/><rect x="13.2" y="13.2" width="7.4" height="7.4" rx="1.4" opacity=".45"/>'),

train:svg('<rect x="1.6" y="8.8" width="3.2" height="6.4" rx="1"/><rect x="4.6" y="6.6" width="3.6" height="10.8" rx="1.1"/><rect x="15.8" y="6.6" width="3.6" height="10.8" rx="1.1"/><rect x="19.2" y="8.8" width="3.2" height="6.4" rx="1"/><path d="M8.2 12h7.6"'+SK+' stroke-width="2.6"/>'),

mood0:svg('<circle cx="12" cy="12" r="10"/><circle cx="8.7" cy="9.6" r="1.35" fill="#0E1210" fill-opacity=".7"/><circle cx="15.3" cy="9.6" r="1.35" fill="#0E1210" fill-opacity=".7"/><path d="M7.9 17c1.1-1.8 2.5-2.7 4.1-2.7s3 .9 4.1 2.7" stroke="#0E1210" stroke-opacity=".7" stroke-width="1.9" fill="none" stroke-linecap="round"/>'),
mood1:svg('<circle cx="12" cy="12" r="10"/><circle cx="8.7" cy="9.6" r="1.35" fill="#0E1210" fill-opacity=".7"/><circle cx="15.3" cy="9.6" r="1.35" fill="#0E1210" fill-opacity=".7"/><path d="M8.4 15.9l7.2-1.4" stroke="#0E1210" stroke-opacity=".7" stroke-width="1.9" fill="none" stroke-linecap="round"/>'),
mood2:svg('<circle cx="12" cy="12" r="10"/><circle cx="8.7" cy="9.6" r="1.35" fill="#0E1210" fill-opacity=".7"/><circle cx="15.3" cy="9.6" r="1.35" fill="#0E1210" fill-opacity=".7"/><path d="M8.4 15.2h7.2" stroke="#0E1210" stroke-opacity=".7" stroke-width="1.9" fill="none" stroke-linecap="round"/>'),
mood3:svg('<circle cx="12" cy="12" r="10"/><circle cx="8.7" cy="9.6" r="1.35" fill="#0E1210" fill-opacity=".7"/><circle cx="15.3" cy="9.6" r="1.35" fill="#0E1210" fill-opacity=".7"/><path d="M7.9 14c1.1 1.8 2.5 2.7 4.1 2.7s3-.9 4.1-2.7" stroke="#0E1210" stroke-opacity=".7" stroke-width="1.9" fill="none" stroke-linecap="round"/>'),
mood4:svg('<circle cx="12" cy="12" r="10"/><path d="M7.4 10.2c.6-1 1.9-1 2.5 0M14.1 10.2c.6-1 1.9-1 2.5 0" stroke="#0E1210" stroke-opacity=".7" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M7.2 13.2h9.6c-.6 2.6-2.5 4.2-4.8 4.2s-4.2-1.6-4.8-4.2z" fill="#0E1210" fill-opacity=".7"/>'),
world:K.ICONS.globe||svg('<circle cx="12" cy="12" r="9.3"'+SK+' stroke-width="2.1"/>'),
gloves:K.ICONS.glove,
fixtures:K.ICONS.calendar,
trophy:K.ICONS.trophy
};


function saveLine(){
var ss=null;
try{ss=TC.PlayGames&&typeof TC.PlayGames.saveStatus==='function'?TC.PlayGames.saveStatus():null;}catch(e){ss=null;}
if(!ss|| !ss.text)return null;
return h('p','pw-cloud pui-hub-save pw-cloud--'+(ss.kind==='saved'?'saved':ss.kind==='waiting'?'waiting':'signin'),{role:'status','data-save':ss.kind},
[icon(ss.kind==='saved'?'check':'save','pw-cloud-ic'),h('span',null,{text:ss.text})]);
}
function icon(name,cls){
if(MI[name])return h('span','ic pui-ic '+(cls||''),{html:MI[name],'aria-hidden':'true'});
return K.icon(name,cls);
}


function ovrBox(v,cls){
v=Math.round(num(v,0));
return h('b','mg-ovr mg-ovr--'+tier(v)+' num '+(cls||''),{text:String(v),title:'Overall '+v});
}

function starsEl(n,cls){
n=clamp(Math.round(num(n,0)),0,5);
var s='';
for(var i=0;i<5;i++)s+='<path transform="translate('+(i*13)+' 0)" class="'+(i<n?'is-on':'is-off')+'" d="M6 .5l1.7 3.5 3.8.5-2.8 2.7.7 3.8L6 9.2 2.6 11l.7-3.8L.5 4.5l3.8-.5z"/>';
return h('span','mg-stars '+(cls||''),{role:'img','aria-label':n+' star potential',html:'<svg viewBox="0 0 64 11.5" aria-hidden="true" focusable="false">'+s+'</svg>'});
}

var PARTICLE={van:1,von:1,de:1,du:1,da:1,di:1,der:1,den:1,del:1,della:1,le:1,la:1,ter:1,ten:1,dos:1,das:1,al:1,el:1,bin:1,ibn:1,st:1};


function initialName(r){
var full=str(r&&r.name).trim(),sh=str(r&&r.short).trim();
if(/^[A-Za-z]\.\s+\S/.test(sh))return sh;
var w=full.split(/\s+/).filter(Boolean);
if(w.length<2)return full||sh;
var i=w.length-1;
while(i>1&&PARTICLE[w[i-1].toLowerCase()])i--;
return w[0].charAt(0)+'. '+w.slice(i).join(' ');
}


function rowName(r,mark,cls,keepFull){
var full=upper(str(r&&r.name))+(mark||''),short=keepFull?full:upper(initialName(r))+(mark||''),el=nameEl('span',null,full);
el.__t=full;
return h('b','tc-fit mg-prow-n'+(cls?' '+cls:''),short&&short!==full?{'data-full':full,'data-short':short}:null,el);
}



function fitRowName(col){
var full=col.getAttribute('data-full'),short=col.getAttribute('data-short');
if(!full|| !short|| !col.clientWidth)return;
var put=function(t){
var el=col.firstChild;
if(el&&el.__t===t)return el;
el=nameEl('span',null,t);
el.__t=t;
while(col.firstChild)col.removeChild(col.firstChild);
col.appendChild(el);
return el;
};
var el=put(full);
el.style.whiteSpace='nowrap';
el.style.fontSize='1em';
var over=el.scrollWidth>col.clientWidth+1;
el.style.whiteSpace='';
el.style.fontSize='';
if(over)put(short);
}


function fitNames(list){
if(!list)return list;
var ro=null,lastW= -1;
var run=function(){
if(!list.isConnected){if(ro){ro.disconnect();ro=null;}return;}
var cols=list.querySelectorAll('.mg-prow-n[data-short]');
for(var i=0;i<cols.length;i++)fitRowName(cols[i]);
};
if(typeof ResizeObserver==='function'){



ro=new ResizeObserver(function(){var w=list.clientWidth;if(!w||w===lastW)return;lastW=w;raf(run);});
ro.observe(list);
}
raf(function(){raf(run);});
return list;
}
function formChip(f,cls){
var b=formBand(f);
return h('span','mg-form mg-form--'+b.id+' '+(cls||''),{title:'Form '+Math.round(num(f,50))},[icon(b.ic),h('span',null,{text:b.t})]);
}

function injTag(row,cls){
var J=row&&row.injury;
if(!J)return null;
var W=((MD().PROG||{}).inj)||{};
return h('span','mg-inj-tag'+(J.bat?' is-bat':'')+(cls?' '+cls:''),{title:J.word||'','aria-label':(J.bat?'Fit to bat, not to bowl':'Injured')+', '+J.n+' more'},
[icon('plus','mg-inj-ic'),h('span',null,{text:(J.bat?W.chipBat||'BAT ONLY':W.chip||'INJURED')+' · '+J.n})]);
}

function moodFace(row,word,cls){
var M0=row&&row.morale;
if(!M0)return null;
var lv=clamp(num(M0.lv,2),0,4);
return h('span','mg-mood mg-mood--'+lv+(M0.ask?' is-ask':'')+(cls?' '+cls:''),{title:M0.word,'aria-label':'Mood: '+M0.word,role:'img'},
[icon('mood'+lv,'mg-mood-ic'),word?h('span','mg-mood-w',{text:M0.word}):null]);
}
function MWd(){return((MD().PROG||{}).mor)||{};}


function divWords(o){
if(!o|| !o.div)return'';
return o.divFc&&o.divFc!==o.div?' · T20 DIV '+o.div+' · 4-DAY DIV '+o.divFc:' · DIVISION '+o.div;
}

function pronW(t,who){return TC.Pron?TC.Pron.fill(str(t),TC.Pron.world?TC.Pron.world(who):who):str(t);}
function fillW(t,vars){return pronW(t,vars?(vars.pron!==undefined&&vars.pron!==null?vars.pron:vars.player):null).replace(/\{(\w+)\}/g,function(all,k){return vars&&vars[k]!==undefined&&vars[k]!==null?String(vars[k]):all;});}
function promisedOf(){var T=M()&&M().TUNE&&M().TUNE.mor;return T&&T.promised?T.promised:[3,4];}


function askActs(a,before){
var W=MWd(),first=function(){if(before)before();};
return h('div','mg-ask-acts',null,[
a.talked?null:K.btn('btn-secondary btn-sm',pronW(W.talk||'TALK TO {HIM}',a),function(){first();act('moodAnswer',a.id,'talk');},{fid:'ask-talk-'+a.id}),
K.btn('btn-secondary btn-sm',W.promise||'PROMISE GAMES',function(){first();act('moodAnswer',a.id,'promise');},{fid:'ask-promise-'+a.id}),
a.canGo===false?null:holdBtn('btn-ghost btn-sm mg-release',pronW(W.letGo||'LET {HIM} GO',a),function(){first();act('moodAnswer',a.id,'go');},
{fid:'ask-go-'+a.id,hint:pronW('HOLD TO LET {HIM} GO',a),busy:'GOING\u2026',label:pronW('Let {him} go',a)})
]);
}

function askNote(a){
var W=MWd(),P=promisedOf();
return note([fillW(W.promiseNote||'{need} of the next {of} matches. Break it and {he} goes at the season\'s end.',{need:P[0],of:P[1],pron:a}),
a.canGo===false?'':fillW(W.goNote||'{He} goes to another side now. Half {his} fee, {fee}, comes into the fund.',{fee:a.feeText,pron:a}),pronW(W.ignoreNote||'',a)].join(' ').replace(/\s+/g,' ').trim(),'mg-note--quiet mg-ask-note');
}


function SWd(){return(TC.ManagerStory&&TC.ManagerStory.WORDS)||{};}
function decisionOf(m){return safe(function(){return M().story?M().story.decision(m):null;},null);}
function decisionCard(m){
var d=decisionOf(m);
if(!d|| !d.open)return null;
var D=SWd().dec||{};
return card(D.title||'THE OPENER',null,[
h('small','mg-dec-who',{text:marks(D.who||'PAT CLIPBOARD · ASSISTANT MANAGER')}),
h('div','mg-dec-pair',null,[
h('span','mg-dec-man is-out',null,[h('small',null,{text:'OPENER'}),fitName('mg-dec-n',upper(d.out.name)),h('small','num',{text:'BAT '+d.out.ovr+' · '+d.r+(d.r===1?' RUN':' RUNS')})]),
h('span','mg-dec-man is-in',null,[h('small',null,{text:'ON THE BENCH'}),fitName('mg-dec-n',upper(d['in'].name)),h('small','num',{text:'BAT '+d['in'].ovr})])
]),
h('p','mg-ask-line mg-dec-line',{text:d.text}),
h('div','mg-ask-acts mg-dec-acts',null,[
K.btn('btn-secondary btn-sm',D.back||'BACK HIM',function(){act('storyDecide','back');},{fid:'dec-back'}),
K.btn('btn-secondary btn-sm',D.drop||'DROP HIM',function(){act('storyDecide','drop');},{fid:'dec-drop'})
]),
note('The next three match reports show how it went. Say nothing and the opener plays.','mg-note--quiet mg-ask-note')
],'mg-card--dec');
}

function asksCard(m){
var A=arr(safe(function(){return M().morale?M().morale.asks(m):[];},[]));
if(!A.length)return null;
var W=MWd();
return card(W.kicker||'WANTS TO TALK',h('b','num',{text:String(A.length)}),A.map(function(a){
return h('div','mg-ask',{'data-fid':'ask-'+a.id},[
h('div','mg-ask-head',null,[moodFace({morale:{lv:a.lv,word:a.word,ask:true}}),h('span',null,[nameEl('b','mg-ask-n',upper(a.name)),h('small',null,{text:upper(a.team)+' · '+a.word})])]),
h('p','mg-ask-line',{text:fillW(W.askLine||'Left out {n} {matches} running. {He} would like to play, or to leave.',{n:a.n,matches:a.n===1?'match':'matches',pron:a})}),
askActs(a),
askNote(a)
]);
}),'mg-card--asks');
}


function moodBlock(m,row,id){
var M0=row&&row.morale;
if(!M0)return null;
var W=MWd(),bits=[];
if(M0.home)bits.push(W.homeLine||'HOMEGROWN: STEADIER');
if(M0.promise)bits.push(fillW(W.promiseLine||'PROMISED GAMES · {got} OF {need} · {left} TO GO',M0.promise));
var top=h('p','mg-pc-mood',null,[moodFace(row),h('b',null,{text:(W.card||'MOOD')+' · '+M0.word}),bits.length?h('small',null,{text:marks(bits.join(' · '))}):null]);
var apb=apBlock(m,id);
if(apb)return h('div',null,[top,apb]);
if(!M0.ask)return top;
var a=null;
arr(safe(function(){return M().morale.asks(m);},[])).forEach(function(x){if(x.id===id)a=x;});
if(!a)return top;
return h('div','mg-pc-ask',null,[top,
h('p','mg-ask-line',null,[h('b',null,{text:(W.kicker||'WANTS TO TALK')+' · '}),h('span',null,{text:fillW(W.askLine||'Left out {n} {matches} running.',{n:a.n,matches:a.n===1?'match':'matches',pron:a})})]),
askActs(a,function(){closeSheet(true);}),askNote(a)]);
}


function DWd(){return MD().DERBY||{};}

function derbyPill(){return pill([icon('flame'),h('b',null,{text:'DERBY'})],'pui-pill--derby');}

function apActs(a,before){
var W=DWd().poach||{},first=function(){if(before)before();};
return h('div','mg-ask-acts',null,[
K.btn('btn-secondary btn-sm',pronW(W.keepBtn||'KEEP {HIM}',a),function(){first();act('approach',a.id,'keep');},{fid:'ap-keep-'+a.id}),
a.canSell===false?null:holdBtn('btn-ghost btn-sm mg-release',fillW(W.sellBtn||'SELL · {fee}',{fee:a.feeText}),function(){first();act('approach',a.id,'sell');},
{fid:'ap-sell-'+a.id,hint:'HOLD TO SELL',busy:'SELLING\u2026',label:pronW('Sell {him} to ',a)+(a.byName||'them')})
]);
}
function apLine(a){return fillW((DWd().poach||{}).line||'{opp} want {him}. They have offered {fee}.',{opp:a.byName||'They',fee:a.feeText,pron:a});}

function approachCard(m){
var A=arr(safe(function(){return M().derby?M().derby.approaches(m):[];},[]));
if(!A.length)return null;
var W=DWd().poach||{};
return card(W.kicker||'THE RIVAL CALLED',h('b','num',{text:String(A.length)}),A.map(function(a){
return h('div','mg-ask',{'data-fid':'ap-'+a.id},[
h('div','mg-ask-head',null,[icon('mic','mg-ap-ic'),h('span',null,[nameEl('b','mg-ask-n',upper(a.name)),h('small',null,{text:upper(a.team)})])]),
h('p','mg-ask-line',{text:apLine(a)}),
apActs(a),
note(pronW(W.note||'',a),'mg-note--quiet mg-ask-note')
]);
}),'mg-card--asks mg-card--ap');
}

function apBlock(m,id){
var a=null;
arr(safe(function(){return M().derby?M().derby.approaches(m):[];},[])).forEach(function(x){if(x.id===id)a=x;});
if(!a)return null;
var W=DWd().poach||{};
return h('div','mg-pc-ask mg-pc-ap',null,[h('p','mg-ask-line',null,[h('b',null,{text:(W.kicker||'THE RIVAL CALLED')+' · '}),h('span',null,{text:apLine(a)})]),
apActs(a,function(){closeSheet(true);})]);
}


function warSheet(w){
if(!w)return;
var W=DWd().war||{},P=((DWd().personas||{})[w.persona])||{};
var line=fillW((W.open||[])[0]||'{opp} want {player} too.',{opp:w.team,rival:w.coach,player:w.name,fee:w.feeText});
sheet(h('div','mg-warsheet',null,[
sheetTitle(pronW(W.title||'THEY WANT {HIM} TOO',w.name),line),
h('p','mg-war-coach',null,[h('small',null,{text:'THEIR COACH '}),nameEl('b',null,upper(w.coach||'')),P.name?h('span',null,{text:' · '+P.name}):null]),
h('div','mg-sumstrip mg-sumstrip--3',null,[kv('THEIR OFFER',w.feeText),kv('TO BEAT IT',w.oursText,w.can?'':'is-down'),kv('THE FUND',money(w.fund))]),
note(w.can?fillW(W.note||'',{fee:w.oursText,pron:w.name}):fillW(W.noFund||'',{fee:w.oursText,pron:w.name}),w.can?'mg-note--quiet':'mg-note--warn'),
h('div','mg-war-acts',null,[
K.btn('btn-secondary',W.walk||'WALK AWAY',function(){closeSheet(true);act('signWar',w.id,'walk');},{fid:'war-walk'}),
primary(holdBtn('btn-primary',[h('span',null,{text:fillW(W.outbid||'OUTBID · {fee}',{fee:w.oursText})})],function(){closeSheet(true);act('signWar',w.id,'outbid');},
{fid:'war-outbid',hint:'HOLD TO OUTBID',busy:'SIGNING\u2026',label:'Outbid, '+(w.oursText||'them'),disabled: !w.can}))
])
]),{label:'A bidding war',key:'war',cls:'mg-sheet--narrow'});
}
MUI.warSheet=warSheet;
function aggChip(level,own,cls){
var l=clamp(num(level,0),-2,2);
return h('span','mg-agg mg-agg--'+AGG_CLS[l+2]+(own?' is-own':'')+' '+(cls||''),{text:aggShort(l)});
}

function resChip(w,cls){
var k={W:'won',L:'lost',D:'drawn',T:'tied'}[w]||'nr';
return h('b','mg-res mg-res--'+k+' '+(cls||''),{text:w||'\u2013','aria-label':{won:'won',lost:'lost',drawn:'drawn',tied:'tied',nr:'no result'}[k]});
}


function teamOf(ref){
if(ref&&typeof ref==='object'){if(typeof ref.ref==='string'&&ref.kind&& !ref.shortName)return teamOf(ref.ref);return ref;}
var I=safe(function(){return M().teamInfo(ref);},null);
if(!I)return{name:str(ref),short:'?',ref:str(ref)};
return{ref:I.ref,kind:I.kind,name:I.name,short:I.code||I.short,code:I.code,kit:I.kit,nation:I.nation,level:I.level,city:I.city,ground:I.ground,shortName:I.short,
edited:I.edited||undefined};
}
function crestOf(ref,cls){var t=teamOf(ref);return K.crest(t,cls,t.level);}
function flag(code,cls){return K.flag(code,cls);}
function nationName(code){var n=PD().nation?PD().nation(code):null;return n?n.name:str(code);}

function stamp(text,right,cls){
return h('div','mg-cap '+(cls||''),null,[h('h3','mg-stamp',{text:text}),right?h('span','mg-cap-r',null,right):null]);
}

function card(title,right,kids,cls){
return h('section','mg-card '+(cls||''),{'aria-label':title||null},[title?stamp(title,right):null].concat(kids||[]));
}
function note(text,cls){return h('p','mg-note '+(cls||''),{text:text});}
function lbl(text,right){return K.label(text,right?(typeof right==='string'?h('span','pui-label-note',{text:right}):right):null);}
function kv(k,v,cls){return h('span','mg-kv '+(cls||''),null,[h('small',null,{text:k}),h('b','num',{text:v})]);}
function meter(frac,cls,label){return K.meter(frac,'mg-meter '+(cls||''),label);}


var HOLD_HOW='HOLD FOR A SECOND';

function holdBtn(cls,content,onDone,opts){
opts=opts||{};
var F=TC.UI&&TC.UI.fx,can= !!(F&&typeof F.hold==='function'),el;
el=K.btn(cls,content,function(){if(!can)onDone(el);},opts);
if(can)F.hold(el,{onDone:function(){onDone(el);},hint:opts.hint||'HOLD TO SIM',busy:opts.busy||'SIMMING\u2026',label:opts.label,tag:opts.tag});
return el;
}
function busyBtn(el,on){if(!el)return;toggle(el,'is-busy',!!on);if(on)el.setAttribute('aria-busy','true');else el.removeAttribute('aria-busy');}
function primary(el){if(el)el.setAttribute('data-primary','');return el;}
function vsName(t){
var n=upper(t),wl=4;
n.split(' ').forEach(function(w){if(w.length>wl)wl=w.length;});
return h('span','pui-vs-name',{text:n,style:{'--wl':String(wl),'--nl':String(Math.max(4,n.length))}});
}

function vsBlock(you,opp,cls){
var a=teamOf(you),b=teamOf(opp);
return h('div','pui-vs mg-vs '+(cls||''),null,[
h('div','pui-vs-side is-you',null,[K.crest(a,'pui-vs-badge',a.level),vsName(a.shortName||a.name||'YOUR XI')]),
h('span','pui-vs-v',{text:'V'}),
h('div','pui-vs-side',null,[K.crest(b,'pui-vs-badge',b.level),vsName(b.shortName||b.name||'TBC')])
]);
}

var LAZY_MS=4;
function clockMs(){return window.performance&&performance.now?performance.now():Date.now();}
function lazyList(tag,cls,items,make,first,per,attrs){
items=items||[];
var list=h(tag,cls,attrs||null),nav=S.navSeq,at=0,now=S.keepBuild||items.length<=first?items.length:first;
for(;at<now;at++)append(list,make(items[at],at));
var step=function(){
if(S.navSeq!==nav)return;
var frag=document.createDocumentFragment(),end=Math.min(items.length,at+(per||8)),t0=clockMs();
try{do{append(frag,make(items[at],at));at++;}while(at<end&&clockMs()-t0<LAZY_MS);}catch(e){warn('lazyList',e);return;}
list.appendChild(frag);
if(at<items.length)raf(step);
};
if(at<items.length)raf(step);
return list;
}


var S={
inited:false,root:null,layer:null,screens:null,top:null,toasts:null,screen:'none',screenEl:null,data:{},stack:[],
navSeq:0,ui:{},hidden:false,sheet:null,toastQ:[],toastCur:null,keepBuild:false,busy:null
};
var BUILDERS={},LABELS={},ROOTS={gate:1,slots:1,setup:1,letter:1,hub:1,report:1,review:1,over:1};
function init(){
if(S.inited){mount();return MUI;}
S.inited=true;
S.root=document.getElementById('ui-root')||document.body;
S.layer=h('div','tc-ui pui mg',{'data-mgr':''});
S.screens=h('div','mg-screens');
S.layer.appendChild(S.screens);
S.top=h('div','tc-ui pui mg-top',{'data-mgr-top':''});
S.toasts=h('div','mg-toasts',{'aria-live':'polite'});
S.top.appendChild(S.toasts);
mount();
try{if(typeof PUI.keepScroll==='function'){PUI.keepScroll(S.layer);PUI.keepScroll(S.top);}}catch(e){}
return MUI;
}
function mount(){
if(!S.layer)return;
if(!S.root|| !document.body.contains(S.root))S.root=document.getElementById('ui-root')||document.body;
if(S.layer.parentNode!==S.root)S.root.appendChild(S.layer);
if(S.top.parentNode!==S.root)S.root.appendChild(S.top);
}
function show(name,data,opts){
init();
opts=opts||{};
if(!BUILDERS[name]){warn('unknown screen '+name);return false;}
closeSheet(true);


if(!ROOTS[name]&& !opts.root&& !opts.replace&&TAB_OF[name]&&S.screen!==name&&(S.screen==='none'||tabRoot(S.screen)))opts.root=true;
if(ROOTS[name]||opts.root)S.stack=[];
else if(S.screen!=='none'&&S.screen!==name&& !opts.replace)S.stack.push({name:S.screen,data:S.data});
if(S.stack.length>12)S.stack.splice(0,S.stack.length-12);
setHidden(false);
render(name,data||{},{nav:opts.nav,instant: !!opts.instant});
return true;
}

function open(name,data){
data=data||{};
var more=act('provide',name,data);
if(more&&typeof more==='object')data=more;
return show(name,data);
}
function captureState(el){
var out={scroll:{}};
if(!el)return out;
var list=el.querySelectorAll('[data-scroll]');
for(var i=0;i<list.length;i++)out.scroll[list[i].getAttribute('data-scroll')]=[list[i].scrollTop,list[i].scrollLeft];
var a=document.activeElement;
if(a&&el.contains(a)&&a.getAttribute('data-fid'))out.focus=a.getAttribute('data-fid');
return out;
}
function restoreState(el,st){
if(!st)return;
var list=el.querySelectorAll('[data-scroll]');
for(var i=0;i<list.length;i++){
var v=st.scroll[list[i].getAttribute('data-scroll')];
if(v){list[i].scrollTop=v[0];list[i].scrollLeft=v[1];}
}
if(st.focus){var f=el.querySelector('[data-fid="'+st.focus.replace(/"/g,'')+'"]');if(f){try{f.focus({preventScroll:true});}catch(e){f.focus();}}}
}
function fallback(){
return h('div','pui-scrim-screen mg-scrim',null,h('div','pui-fail',null,[h('p',null,{text:'Something went wrong opening this screen. Go back and try again.'}),
K.btn('btn-secondary','BACK',function(){back();})]));
}
function render(name,data,opts){
opts=opts||{};
S.navSeq++;
var old=S.screenEl,keep=opts.keep?captureState(old):null,el;
S.screen=name;
S.data=data||{};
S.keepBuild= !!opts.keep;
try{el=BUILDERS[name](S.data);}catch(e){if(window.console)console.error('[TC.ManagerUI] building '+name+' failed',e);el=fallback();}
S.keepBuild=false;

if(TC.ManagerTour&&typeof TC.ManagerTour.screen==='function'){try{TC.ManagerTour.screen(name,el);}catch(eT){warn('tour',eT);}}

if(typeof MUI.onScreen==='function'){try{MUI.onScreen(name);}catch(eS){warn('season',eS);}}
el.classList.add('tc-screen','mg-screen','mg-screen--'+name);
var nav=opts.nav||(ROOTS[name]?'fade':'fwd');
if(!opts.instant)el.setAttribute('data-nav',nav);
el.setAttribute('role','dialog');
el.setAttribute('aria-label',LABELS[name]||name);
S.screens.appendChild(el);
S.screenEl=el;
syncTabs(name,el);
if(old){
if(opts.instant)removeEl(old);
else{
old.classList.remove('is-in');old.setAttribute('data-nav-out',nav);old.classList.add('is-leaving');old.setAttribute('aria-hidden','true');
later(function(){removeEl(old);},K.reducedMotion()?0:240);
}
}
if(opts.instant)el.classList.add('is-in','is-instant');
else{
try{TC.UI.calmIn(el);}catch(eC){}
void el.offsetWidth;el.classList.add('is-in');
}
toggle(S.layer,'has-screen',true);
if(!opts.keep)staleToasts();
if(keep)restoreState(el,keep);

else if(TC.A11y&&typeof TC.A11y.screen==='function'){try{TC.A11y.screen(el);}catch(eA){}}
if(typeof el.__mounted==='function')raf(function(){if(S.screenEl===el){try{el.__mounted(!keep);}catch(e){warn('mounted '+name,e);}}});


if(TC.HStrip&&typeof TC.HStrip.sweep==='function')raf(function(){if(S.screenEl===el){try{TC.HStrip.sweep(el);}catch(eH){}}});
if(!opts.instant){act('onScreen',name);stagePump();}
}
function refresh(){
if(S.screen==='none'|| !BUILDERS[S.screen])return;
render(S.screen,S.data,{instant:true,keep:true});
}
function hide(){
if(!S.inited)return;
S.navSeq++;
closeSheet(true);
var old=S.screenEl;
S.screenEl=null;S.screen='none';S.stack=[];
toggle(S.layer,'has-screen',false);
toggle(S.layer,'has-tabs',false);
staleToasts();
if(old){old.classList.remove('is-in');old.classList.add('is-leaving');later(function(){removeEl(old);},K.reducedMotion()?0:240);}
}

function setHidden(b){if(!S.inited)return;S.hidden= !!b;toggle(S.layer,'is-away',S.hidden);}
function back(){
if(!S.inited)return false;
if(S.busy){if(S.busy.onStop){S.busy.onStop();return true;}return true;}
if(typeof MUI.backFirst==='function'&&MUI.backFirst())return true;
if(stageSkip())return true;
if(closeSheet())return true;
if(S.screen==='none'||S.hidden)return false;
var el=S.screenEl;
if(el&&typeof el.__back==='function'){try{if(el.__back()===true)return true;}catch(e){warn('back',e);}}
sfx('ui_back');
goBack();
return true;
}
function goBack(){
var prev=S.stack.pop();
if(prev){render(prev.name,prev.data,{nav:'back'});return;}
act('onBack',S.screen);
}









var TABS=[
{id:'club',label:'CLUB',ic:'whistle',screen:'hub'},
{id:'squad',label:'SQUAD',ic:'squad',screen:'squad'},
{id:'fixtures',label:'FIXTURES',ic:'fixtures',screen:'fixtures'},
{id:'league',label:'LEAGUE',ic:'table',screen:'tables'},
{id:'inbox',label:'INBOX',ic:'inbox',screen:'inbox'}
];
var TAB_OF={hub:'club',squad:'squad',fixtures:'fixtures',tables:'league',inbox:'inbox',feed:'inbox'};

function tabRoot(name){return!!(TAB_OF[name]&& !S.stack.length&&mgr());}
function tabBadges(){
var m=mgr(),out={};
if(!m)return out;
out.inbox=arr(m.news).filter(function(n){return n&& !n.read&&num(n.s,0)>=num(m.season,0);}).length
+arr(safe(function(){return M().morale?M().morale.asks(m):[];},[])).length
+arr(safe(function(){return M().derby?M().derby.approaches(m):[];},[])).length
+(safe(function(){var d=decisionOf(m);return d&&d.open;},false)?1:0)
+(typeof MUI.momentOpen==='function'&&safe(function(){return MUI.momentOpen(m);},false)?1:0);
out.club=arr(m.offers).filter(function(o){return o&& !o.market;}).length;
return out;
}
function tabBar(){
if(S.tabBar){if(S.tabBar.parentNode!==S.layer)S.layer.appendChild(S.tabBar);return S.tabBar;}
var nav=h('nav','mg-tabbar',{'aria-label':'Manager career'});
S.tabBtns={};
S.tabNs={};
TABS.forEach(function(t){
var n=h('b','mg-tab-n num',{'aria-hidden':'true'});
var b=K.tap('mg-tab mg-tab--'+t.id,{'data-fid':'tab-'+t.id,'aria-label':t.label},[icon(t.ic,'mg-tab-ic'),h('span','mg-tab-t',{text:t.label}),n],
function(){goTab(t.id);});
S.tabBtns[t.id]=b;
S.tabNs[t.id]=n;
nav.appendChild(b);
});
S.layer.appendChild(nav);
S.tabBar=nav;
return nav;
}
function syncTabs(name,el){
var on=tabRoot(name),cur=on?TAB_OF[name]:null;
toggle(S.layer,'has-tabs',on);
if(el)toggle(el,'mg-tabroot',on);
if(!on&& !S.tabBar)return;
var n=on?tabBadges():{};
tabBar();
TABS.forEach(function(t){
var b=S.tabBtns[t.id],isOn=t.id===cur,c=isOn?0:num(n[t.id],0),badge=S.tabNs[t.id];
toggle(b,'is-on',isOn);
toggle(b,'has-n',c>0);
if(isOn)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
setText(badge,c?(c>9?'9+':String(c)):'');
b.setAttribute('aria-label',t.label+(c?', '+c+' new':''));
});
}


function goTab(id){
var t=null;
TABS.forEach(function(x){if(x.id===id)t=x;});
if(!t|| !mgr())return false;
closeSheet(true);
if(tabRoot(S.screen)&&TAB_OF[S.screen]===id&&(S.screen===t.screen||id!=='inbox')){
var list=S.screenEl?S.screenEl.querySelectorAll('[data-scroll]'):[];
for(var i=0;i<list.length;i++){try{list[i].scrollTo({top:0,behavior:K.reducedMotion()?'auto':'smooth'});}catch(e){list[i].scrollTop=0;}}
return true;
}
S.stack=[];
if(id==='club'&&FL()&&typeof FL().home==='function'){act('home');return true;}
var data=act('provide',t.screen,{});
return show(t.screen,data&&typeof data==='object'&& !data.error?data:{},{root:true,nav:'fade'});
}

function tabLinks(list,label){
var kids=arr(list).filter(Boolean).map(function(o){
return K.tap('mg-tablink mg-tablink--'+o.id,{'data-fid':o.fid||'link-'+o.id,'aria-label':o.t+(o.n?', '+o.n+' new':'')},[
icon(o.ic,'mg-tablink-ic'),
h('span','mg-tablink-t',null,[h('b',null,{text:o.t}),o.sub?h('small',null,null,o.sub):null]),
o.n?h('b','pui-badge-n mg-badge-n num',{text:o.n>9?'9+':String(o.n)}):null
],o.go);
});
return kids.length?h('div','mg-tablinks',{role:'group','aria-label':label||null},kids):null;
}









function anyKid(list){return arr(list).some(function(k){return Array.isArray(k)?anyKid(k): !!k&& !(k.nodeType===1&& !k.childNodes.length);});}
function panel(o){
var head=h('div','panel-head pui-head mg-head'+(str(o.title).length>12?' is-long':''),null,[
o.noBack?null:K.btn('btn-icon panel-back',icon('back'),function(){back();},{label:'Back',back:true,fid:'back'}),
h('h2','panel-title',{style:{'--n':String(Math.max(6,str(o.title).length))}},h('span','pui-head-t',{text:o.title})),
o.right?h('div','pui-head-right',null,o.right):null
]);
var key=o.scrollKey||'body',cols=o.cols&&anyKid(o.cols.a)&&anyKid(o.cols.b)?o.cols:null;
var kids=cols?[h('div','pls-col pls-col--a mg-col',{'data-scroll':key+'-a'},cols.a),h('div','pls-col pls-col--b mg-col',{'data-scroll':key+'-b'},cols.b)]
:o.cols?[o.cols.a,o.cols.b]:o.body;
if(o.dock)kids=arr(kids).concat([o.dock]);
var body=h('div','panel-body pui-body mg-body '+(o.bodyCls||''),{'data-scroll':key},kids);
var sub=o.sub?h('div','pui-sub mg-sub '+(o.subCls||''),null,o.sub):null;

var first=sub&&sub.children.length===1?sub.firstElementChild:null;
var tabsOnly= !!(first&&(first.getAttribute('role')==='tablist'||first.classList.contains('pui-chips')));
if(tabsOnly)sub.classList.add('is-tabs');
var pnl=h('div','panel pui-panel mg-panel '+(o.cls||'')+(tabsOnly?' has-tabs':'')+(o.foot?' has-foot':'')+(cols?' mg-panel--cols'+(cols.even?' mg-panel--even':''):''),null,[head,sub,body,
o.foot?h('div','panel-foot pui-foot mg-foot '+(o.footCls||'panel-foot--row'),null,o.foot):null]);
return h('div','pui-scrim-screen mg-scrim',null,pnl);
}
function topBar(title,left,right){return K.topBar(title,left,right,{tag:'MGR'});}



function sheet(content,o){
init();
o=o||{};
closeSheet(true);
var x=K.btn('btn-icon pui-modal-x mg-sheet-x',icon('close'),function(){closeSheet();},{label:'Close',back:true,fid:'sheet-x'});
var cardEl=h('div','pui-modal-card mg-sheet-card '+(o.cls||''),{role:'dialog','aria-modal':'true','aria-label':o.label||null,'data-scroll':'sheet-'+(o.key||'s')},[x,content]);
var el=h('div','pui-modal mg-sheet',null,cardEl);
el.addEventListener('click',function(ev){if(ev.target===el)closeSheet();});
cardEl.addEventListener('click',function(ev){ev.stopPropagation();});
S.top.appendChild(el);
S.sheet={el:el,onClose:o.onClose||null};
void el.offsetWidth;
el.classList.add('is-in');
S.sheet.ax=a11yDialog(cardEl,el);
return el;
}

function a11yDialog(card,wrap){var X=TC.A11y;if(X&&typeof X.dialog==='function'){try{return X.dialog(card,{wrap:wrap});}catch(e){warn('a11y',e);}}return{close:function(){}};}
function closeSheet(quiet){
var s=S.sheet;
if(!s)return false;
S.sheet=null;
var el=s.el;
if(s.ax){el.setAttribute('aria-hidden','true');s.ax.close();}
el.classList.remove('is-in');el.classList.add('is-leaving');
later(function(){removeEl(el);},quiet||K.reducedMotion()?0:200);
if(s.onClose){try{s.onClose(!!quiet);}catch(e){warn('sheet close',e);}}
if(!quiet)later(stagePump,260);
return true;
}
function sheetTitle(t,sub){return h('div','mg-sheet-head',null,[h('h3','pui-modal-t',{text:t}),sub?h('p','mg-sheet-sub',{text:sub}):null]);}


function otherToastUp(){
try{
if(TC.UI&&typeof TC.UI.toastBusy==='function'&&TC.UI.toastBusy())return true;
if(PUI&&typeof PUI.toastBusy==='function'&&PUI.toastBusy())return true;
}catch(e){}
return false;
}
function toast(t){
init();
if(!t)return;
if(typeof t==='string')t={text:t};
t={title:t.title,text:t.text,kind:t.kind||(t.title?'news':'info'),icon:t.icon,ms:t.ms,at:Date.now()};
t.key=upper(t.title)+'|'+str(t.text);
if(S.toastCur&& !S.toastCur.gone&&S.toastCur.key===t.key)return;
for(var i=0;i<S.toastQ.length;i++)if(S.toastQ[i].key===t.key)return;
S.toastQ.push(t);
if(S.toastQ.length>4)S.toastQ.splice(0,S.toastQ.length-4);
if(!S.toastCur)nextToast();
}
function nextToast(){
var t=S.toastQ.shift();
if(!t){S.toastCur=null;return;}
S.toastCur=t;
var go=function(){
if(S.toastCur!==t||t.gone)return;
if(otherToastUp()||ST.cur||ST.q.length||S.busy){later(go,200);return;}
showToast(t);
};
go();
}


function placeToast(box,noHead){
var scr=S.sheet||noHead?null:S.screenEl,head=scr?scr.querySelector('.panel-head'):null,r=head?head.getBoundingClientRect():null;
var lr=S.top.getBoundingClientRect();
if(r&&r.height>0){
box.setAttribute('data-slot','head');

var bk=head.querySelector('.panel-back'),br=bk?bk.getBoundingClientRect():null,skip=br&&br.width>0?Math.round(br.right-r.left+4):0;
box.style.top=Math.round(r.top-lr.top+4)+'px';box.style.left=Math.round(r.left-lr.left+4+skip)+'px';box.style.width=Math.round(r.width-8-skip)+'px';
box.style.bottom='';
}else{
box.setAttribute('data-slot','foot');
box.removeAttribute('data-upright');
box.style.top='';box.style.left='';box.style.width='';box.style.bottom='';box.style.transform='';


var tb=S.tabBar&&S.layer&&S.layer.classList.contains('has-tabs')&& !S.layer.classList.contains('is-away')?S.tabBar.getBoundingClientRect():null;
if(tb&&tb.width>0&&tb.height>0){
if(tb.width>=tb.height){box.style.bottom=Math.max(0,Math.round(lr.bottom-tb.top+10))+'px';box.setAttribute('data-upright','');}
else{
var room=lr.right-tb.right,w=Math.max(160,Math.min(460,Math.round(room-20)));
box.style.left=Math.round(tb.right-lr.left+Math.max(10,(room-w)/2))+'px';box.style.width=w+'px';box.style.transform='none';
}
}
}
}



function clearOfMain(box){
if(!box||box.getAttribute('data-slot')!=='foot'|| !S.screenEl|| !TC.Calm||typeof TC.Calm.toastSpot!=='function')return;
var lr=S.top.getBoundingClientRect(),br=box.getBoundingClientRect(),cta=null;
[].slice.call(S.screenEl.querySelectorAll('[data-primary]')).forEach(function(b){
var r=b.getBoundingClientRect();
if(cta|| !(r.width>0&&r.height>0&&r.bottom>lr.top&&r.top<lr.bottom))return;
var row=b.parentNode&&b.parentNode.classList&&b.parentNode.classList.contains('pui-next-foot')?b.parentNode.getBoundingClientRect():r;
cta={top:Math.min(r.top,row.top),bottom:Math.max(r.bottom,row.bottom),left:Math.min(r.left,row.left),right:Math.max(r.right,row.right)};
});
var tb=box.hasAttribute('data-upright')?S.tabBar.getBoundingClientRect():null,head=S.screenEl.querySelector('.pui-bar'),hr=head?head.getBoundingClientRect():null;
var at=TC.Calm.toastSpot({box:{h:br.height,top:br.top,bottom:br.bottom,left:br.left,right:br.right},screen:{top:lr.top,bottom:lr.bottom},
nav:tb?{top:tb.top}:null,cta:cta,head:hr&&hr.height>0?{bottom:hr.bottom}:null});
if(at.slot!=='top')return;
box.setAttribute('data-slot','top');
box.style.bottom='auto';box.style.top='max(calc(var(--sat, 0px) + 8px), '+at.top+'px)';
}
MUI._clearOfMain=clearOfMain;
function showToast(t){
var el=h('div','mg-toast mg-toast--'+t.kind,{role:'status'},[
h('span','mg-toast-ic',null,icon(t.icon||(t.kind==='info'?'info':'news'))),
h('div','mg-toast-txt',null,[t.title?h('b',null,{text:upper(t.title)}):null,t.text?h('span',null,{text:str(t.text)}):null])
]);
placeToast(S.toasts);
S.toasts.appendChild(el);
try{clearOfMain(S.toasts);}catch(eC){}


try{
var hd=S.toasts.getAttribute('data-slot')==='head'&&S.screenEl?S.screenEl.querySelector('.panel-head'):null,hdr=hd?hd.getBoundingClientRect():null;
if(hdr&&el.getBoundingClientRect().height>hdr.height+4){
var lr0=S.top.getBoundingClientRect();
S.toasts.setAttribute('data-slot','under');
S.toasts.style.top=Math.round(hdr.bottom-lr0.top+6)+'px';S.toasts.style.left=Math.round(hdr.left-lr0.left+4)+'px';S.toasts.style.width=Math.round(hdr.width-8)+'px';
}
}catch(eH){}
t.el=el;t.shownAt=Date.now();
raf(function(){if(!t.gone)el.classList.add('is-in');});
t.timer=later(function(){dismissToast(t);},num(t.ms,2600+Math.min(1800,str(t.text).length*18)));
el.addEventListener('click',function(){dismissToast(t,true);});
}
function dismissToast(t,quick){
if(!t||t.gone)return;
t.gone=true;
clearTimeout(t.timer);
var el=t.el;
if(el){el.classList.remove('is-in');el.classList.add('is-out');}
later(function(){removeEl(el);if(S.toastCur===t)nextToast();stagePump();},!el||K.reducedMotion()?0:quick?170:260);
}

function staleToasts(){
var now=Date.now();
S.toastQ=S.toastQ.filter(function(t){return now-t.at<=300;});
var c=S.toastCur;
if(c&& !c.gone&&now-c.at>300)dismissToast(c,true);
}
function dropToasts(){
S.toastQ=[];
if(S.toastCur)dismissToast(S.toastCur,true);
if(S.toasts)[].slice.call(S.toasts.children).forEach(function(el){el.classList.remove('is-in');el.classList.add('is-out');later(function(){removeEl(el);},180);});
}





var ST={q:[],cur:null,t:0,lastEnd:0};
function stagePush(item){
init();
if(!item||typeof item.run!=='function')return false;
item.from=Date.now()+Math.max(0,num(item.wait,0));
ST.q.push(item);
stagePump();
return true;
}
function stageLater(ms){clearTimeout(ST.t);ST.t=later(stagePump,Math.max(40,ms));}
function stagePump(){
clearTimeout(ST.t);ST.t=0;
if(ST.cur|| !ST.q.length)return;
var item=ST.q[0],now=Date.now();
if(item.screen&&S.screen!==item.screen){ST.q.shift();if(typeof item.drop==='function'){try{item.drop();}catch(e){warn('stage drop',e);}}stagePump();return;}
if(now<item.from){stageLater(item.from-now);return;}
if(S.sheet||S.busy){stageLater(250);return;}
var c=S.toastCur;
if(c&&c.el&& !c.gone){var left=2200-(now-c.shownAt);if(left>0){stageLater(left);return;}dismissToast(c,true);stageLater(420);return;}
if(otherToastUp()){stageLater(200);return;}
if(now-ST.lastEnd<420){stageLater(420-(now-ST.lastEnd));return;}
ST.q.shift();
ST.cur=item;
var finished=false;
var done=function(){if(finished)return;finished=true;if(ST.cur===item)ST.cur=null;ST.lastEnd=Date.now();stageLater(420);};
try{item.run(done);}catch(e){warn('stage',e);done();}
}
function stageClear(){
var cur=ST.cur,q=ST.q;
ST.q=[];clearTimeout(ST.t);ST.t=0;
q.forEach(function(it){if(typeof it.drop==='function'){try{it.drop();}catch(e){}}});
if(cur){ST.cur=null;if(typeof cur.cancel==='function'){try{cur.cancel();}catch(e){}}}
}
function stageSkip(){var cur=ST.cur;if(!cur||typeof cur.skip!=='function')return false;try{return cur.skip()!==false;}catch(e){return false;}}

function momentCard(o,done){
var closed=false,el;

var close=function(silent){
if(closed)return;
closed=true;
if(ax){el.setAttribute('aria-hidden','true');ax.close();}
el.classList.remove('is-in');el.classList.add('is-leaving');
later(function(){removeEl(el);},K.reducedMotion()?0:240);
if(o.onDone&&silent!==true){try{o.onDone();}catch(e){warn('moment',e);}}
done();
};
var ax=null;
var go=K.btn('btn-primary btn-block mg-moment-go',[h('span',null,{text:o.go||'CONTINUE'}),icon('next')],function(){close();},{fid:'moment-go'});
el=h('div','mg-moment '+(o.cls||''),{role:'dialog','aria-modal':'true','aria-label':o.label||'Moment'},[
h('div','mg-moment-scrim'),

o.flash?h('div','sc-flashes',{'aria-hidden':'true'},[h('i'),h('i'),h('i'),h('i'),h('i'),h('i'),h('i'),h('i')]):null,
h('div','mg-moment-card',null,(o.kids||[]).concat([primary(go)]))
]);
S.top.appendChild(el);
void el.offsetWidth;
el.classList.add('is-in');
ax=a11yDialog(el,el);
return{el:el,close:close};
}
function moment(o){
return stagePush({id:o.id,screen:o.screen,wait:o.wait,run:function(done){
var m=momentCard(o,done);
this.skip=function(){m.close();return true;};
this.cancel=function(){m.close(true);};
}});
}



function busy(text,frac,onStop){
init();
if(text===null||text===undefined){
if(S.busy){var old=S.busy.el;S.busy=null;old.classList.remove('is-in');later(function(){removeEl(old);},160);later(stagePump,200);}
return;
}
if(!S.busy){
var bar=h('span','mg-busy-fill'),t=h('b','mg-busy-t'),sub=h('small','mg-busy-sub num');
var stop=K.btn('btn-secondary btn-sm mg-busy-stop','STOP',function(){if(S.busy&&S.busy.onStop)S.busy.onStop();},{fid:'busy-stop'});


var el=h('div','mg-busy',null,[h('div','mg-busy-scrim'),h('div','mg-busy-card',null,[icon('sim','mg-busy-ic'),t,h('span','mg-busy-track',null,bar),sub,stop])]);
S.top.appendChild(el);
S.busy={el:el,bar:bar,t:t,sub:sub,stop:stop,onStop:null};
void el.offsetWidth;
el.classList.add('is-in');
}
var B=S.busy;
if(B.said!==upper(text)&&TC.A11y&&typeof TC.A11y.say==='function'&&TC.A11y.say(text,{key:'mg-busy',every:B.said?8000:0}))B.said=upper(text);
setText(B.t,upper(text));
B.bar.style.width=(isNum(frac)?clamp(frac,0,1)*100:0).toFixed(1)+'%';
toggle(B.el,'is-indeterminate',!isNum(frac));
B.onStop=typeof onStop==='function'?onStop:null;
B.stop.hidden= !B.onStop;
}
function busySub(text){if(S.busy)setText(S.busy.sub,text?upper(text):'');}


function postsOf(m){return m&&Array.isArray(m.posts)?m.posts:[];}


function curPost(m,d){
var ps=postsOf(m),want=(d&&d.post)||S.ui.post||null,i;
for(i=0;i<ps.length;i++)if(ps[i].ref===want)return ps[i];
var nx=S.ui.nextRef;
for(i=0;i<ps.length;i++)if(ps[i].ref===nx)return ps[i];
return ps[0]||null;
}
function postChips(m,cur,onPick){
var ps=postsOf(m);
if(ps.length<2)return null;
return K.chipRow(ps.map(function(p){return{id:p.ref,label:upper(teamOf(p.ref).shortName||p.short||p.name)+' · '+(POST_SHORT[p.kind]||(POST_WORD[p.kind]||'').slice(0,3))};}),cur?cur.ref:'',function(ref){
S.ui.post=ref;if(onPick)onPick(ref);refresh();
},'Post');
}
function fkList(m,p){return safe(function(){return M().formats(p);},['T20']);}



function offerAlong(m,o){
var ps=postsOf(m),W=((MD().PROG||{}).along)||{};
if(!o||o.call||o.bailout|| !ps.length)return null;
if(o.kind==='domestic'){
var club=ps.filter(function(p){return p.kind==='club';})[0];
return club?str(W.instead||'INSTEAD OF {team}').replace('{team}',upper(club.name||'')):null;
}
var keep=ps.filter(function(p){return p.kind!==o.kind;}).map(function(p){return upper(p.name||'');});
return keep.length?str(W.kick||'ALONGSIDE {team}').replace('{team}',keep.join(' AND ')):null;
}



BUILDERS.gate=function(d){
var E=TC.Entitlements,price=null;
try{price=E&&typeof E.price==='function'?E.price('manager'):null;}catch(e){price=null;}
var buy=E&&typeof E.buy==='function'?primary(K.btn('btn-primary btn-block',[h('span',null,{text:price?'UNLOCK · '+upper(price):'UNLOCK MANAGER CAREER'}),icon('next')],function(){act('buy');},{fid:'gate-buy'})):null;
var restore=E&&typeof E.restore==='function'?K.btn('btn-secondary','RESTORE',function(){act('restore');},{fid:'gate-restore'}):null;
var body=[
h('div','mg-gate-hero',null,[h('span','mg-gate-ic',null,icon('clipboard')),h('h3','mg-gate-t',{text:'MANAGER CAREER'}),
h('p','mg-gate-line',{text:'You pick the side and make the calls. The players do the rest.'})]),
card('WHAT YOU GET',null,[h('ul','mg-gate-list',null,[
['clipboard','RUN A SIDE','A province first. A franchise and your country when they call.'],
['squad','PICK THE XI','The batting order, the keeper, the field and the new-ball pair.'],
['sim','MOVE THE SLIDERS','Each batter and bowler, ball by ball, very defensive to very aggressive.'],
['gavel','THE AUCTION','The Premier T20 League auction, every season.'],
['board','KEEP THE BOARD','Meet the season\u2019s objectives and keep the board\u2019s confidence.']
].map(function(x){return h('li','mg-gate-row',null,[icon(x[0],'mg-gate-ric'),h('span',null,[h('b',null,{text:x[1]}),h('small',null,{text:x[2]})])]);}))]),
buy?null:note('Manager Career is in THE SHOP.','mg-gate-note')
];
return panel({title:'MANAGER CAREER',cls:'mg-panel--gate',body:body,foot:[restore,buy].filter(Boolean),scrollKey:'gate'});
};


BUILDERS.slots=function(d){
var list=safe(function(){return M().slots();},[]);
var rows=list.map(function(s){
var c=s.card,n=s.n;
if(!c){
var empty=s.damaged
?[h('b','mg-slot-t',{text:'A DAMAGED SAVE'}),h('small',null,{text:'It could not be read. It is kept aside, in case.'})]
:[h('b','mg-slot-t',{text:'EMPTY'}),h('small',null,{text:'Start a new career here.'})];
return h('li','mg-slot'+(s.active?' is-active':'')+(s.damaged?' is-damaged':' is-empty'),null,[
h('span','mg-slot-n num',{text:String(n)}),h('div','mg-slot-txt',null,empty),
h('div','mg-slot-acts',null,[s.damaged?K.confirmBtn('btn-secondary btn-sm','DELETE','TAP AGAIN',function(){act('deleteSlot',n);},{fid:'slot-del-'+n}):null,
primary(K.btn('btn-primary btn-sm',[h('span',null,{text:'NEW'}),icon('plus')],function(){act('newCareer',n);},{fid:'slot-new-'+n}))])
]);
}
var rec=c.record||{w:0,l:0,d:0};
var saved=c.savedAt?new Date(c.savedAt):null;
return h('li','mg-slot'+(s.active?' is-active':''),null,[
h('span','mg-slot-n num',{text:String(n)}),
h('div','mg-slot-txt',null,[
h('b','mg-slot-t tc-fit',null,nameEl('span',null,upper(c.name))),
h('span','mg-slot-team',null,[flag(c.nation,'mg-slot-flag'),h('span',null,{text:upper(c.team||'BETWEEN JOBS')})]),
h('small','num',{text:marks('SEASON '+c.season+' · W'+rec.w+' L'+rec.l+(rec.d?' D'+rec.d:'')+' · '+c.trophies+' '+plural(c.trophies,'TROPHY','TROPHIES')+
(saved?' · '+saved.toLocaleDateString(undefined,{day:'numeric',month:'short'}):''))})
]),
h('div','mg-slot-acts',null,[K.confirmBtn('btn-ghost btn-sm mg-slot-del','DELETE','TAP AGAIN',function(){act('deleteSlot',n);},{fid:'slot-del-'+n}),
primary(K.btn('btn-primary btn-sm',[h('span',null,{text:c.over?'LOOK BACK':'CONTINUE'}),icon('next')],function(){act('openSlot',n);},{fid:'slot-go-'+n}))])
]);
});
return panel({title:'MANAGER SAVES',cls:'mg-panel--slots',scrollKey:'slots',
body:[note('Three desks. Each with its own world: the same cricketers, their own careers.'),h('ol','mg-slots',null,rows),
note('Delete a career and its numbers stay in your Record Book.'),

TC.YourSaves&&typeof TC.YourSaves.open==='function'?h('p','mg-slots-ys',null,K.btn('btn-secondary btn-sm',[h('span',null,{text:'YOUR SAVES'}),icon('next')],
function(){TC.YourSaves.open('manager');},{fid:'slot-your-saves'})):null]});
};


function shuffledNations(order){
var codes=(PD().NATION_CODES||(PD().NATIONS||[]).map(function(n){return n.code;})).slice();
if(Array.isArray(order)&&order.length===codes.length&&codes.every(function(c){return order.indexOf(c)>=0;}))return order.slice();
for(var i=codes.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=codes[i];codes[i]=codes[j];codes[j]=x;}
return codes;
}
var FIRST=['Doug','Barry','Trevor','Gavin','Neville','Colin','Dale','Graeme','Morne','Deon','Hendrik','Ravi','Callum','Tariq','Bev','Lorraine','Wilf','Clive'];
var LAST=['Pettigrew','Fairweather','Kettleborough','Plimsoll','Gubbins','Stroebel','Mottram','Doonan','Crumb','Snell','Bramble','Hobday','Pratley','Dunmore'];
var FIRST_F=['Bev','Lorraine','Brenda','Sharon','Glenda','Maureen','Denise','Pauline','Marjorie','Yvonne','Hilary','Janet','Gail','Doreen'];

function randomName(g,keep){
var F=g==='f'?FIRST_F:g==='m'?FIRST.filter(function(f){return!(TC.Pron&&TC.Pron.ofFirst(f)==='f');}):FIRST;
return F[Math.floor(Math.random()*F.length)]+' '+(keep||LAST[Math.floor(Math.random()*LAST.length)]);
}
function cleanName(v){return str(v).replace(/[^A-Za-z0-9 .'\-]/g,'').replace(/\s+/g,' ').slice(0,24);}



function contractCard(dr,sigName){
var J=safe(function(){return M().jobsFor(dr.nation,dr.g==='f'?'f':'m');},null)||{},job=null;
['club','div2','domestic','franchise','national'].forEach(function(k){arr(J[k]).forEach(function(x){if(!job&&x.ref===dr.team)job=x;});});
var t=teamOf(dr.team),kind=String(dr.team||'').split(':')[0];
var post=POST_JOB[{club:'club',dom:'domestic',tpl:'franchise',nat:'national'}[kind]||'domestic'];
var chs=dr.start==='chal'&&typeof MUI.chalSum==='function'?MUI.chalSum(dr):null;
var row=function(k,v){return v?h('div','mg-contract-r',null,[h('dt',null,{text:k}),h('dd',null,v)]):null;};
return h('section','mg-contract',{'aria-label':'The contract'},[
h('div','mg-contract-head',null,[crestOf(dr.team,'mg-contract-badge'),h('span','mg-contract-id',null,[h('small',null,{text:'THE CONTRACT'}),h('b',null,{text:upper((job&&job.name)||t.name||'')}),
h('span','mg-contract-sub',{text:marks(upper(post)+' · '+upper(nationName(dr.nation)))})])]),
h('dl','mg-contract-rows',{'data-names':'plain'},[
chs?row('CHALLENGE',[h('span',null,{text:upper(chs)})]):null,
job?row('THE BOARD WANTS',[starsEl(job.stars,'mg-contract-stars'),h('span',null,{text:upper(job.expect||'')})]):null,
job&&job.fundText?row('FUND',[h('span','num',{text:job.fundText})]):null,
(job&&job.ground)||t.ground?row('GROUND',[h('span',null,{text:upper((job&&job.ground)||t.ground)})]):null,
job&&job.chairman?row('CHAIRMAN',[nameEl('span',null,upper(job.chairman))]):null
]),
h('div','mg-contract-sig',null,[h('small',null,{text:'SIGNED'}),sigName])
]);
}
BUILDERS.setup=function(d){
var dr=d.__draft||(d.__draft={step:1,order:shuffledNations(null),nation:null,team:null,name:randomName(),nameAuto:true,g:'m'});
if(!TC.WOMEN_CAREERS)dr.g='m';
if(!dr.nation)dr.nation=dr.order[0];
var stepper=h('ol','mg-steps',{'aria-label':'Step '+dr.step+' of 3'},['NATION',typeof M().jobsFor==='function'?'THE START':'YOUR TEAM','YOUR NAME'].map(function(t,i){
return h('li','mg-step'+(i+1===dr.step?' is-on':i+1<dr.step?' is-done':''),null,[h('b','num',{text:String(i+1)}),h('span',null,{text:t})]);
}));
var body=[stepper],foot=[];
var go=function(n){dr.step=n;refresh();};
if(dr.step===1){




body.push(note('You pick the team and the tactics. Play the matches, or manage from the\u00a0dugout.','mg-what'));
if(TC.WOMEN_CAREERS)body.push(h('div','mg-gender'+(dr.askG&& !dr.g?' is-ask':''),null,[K.label('YOU, THE MANAGER: MAN OR WOMAN'),
K.segmented([{id:'m',label:'MAN'},{id:'f',label:'WOMAN'}],dr.g,function(v){
dr.g=v;
if(dr.nameAuto){var parts=str(dr.name).trim().split(/\s+/);dr.name=randomName(v,parts.length>1?parts.slice(1).join(' '):null);}
refresh();
},'Man or woman','pui-handseg pui-genderseg'),dr.askG&& !dr.g?h('p','sec-note mg-gender-ask',{text:'Pick one first.',role:'status'}):null]));

body.push(note('Pick a country. You start at one of its provinces, at the bottom of the stairs.'));
body.push(h('div','pui-nats mg-nats',{role:'radiogroup','aria-label':'Nation'},dr.order.map(function(code){
var on=code===dr.nation,n=PD().nation?PD().nation(code):null;
return K.tap('pui-nat'+(on?' is-on':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'nat-'+code,'aria-label':n?n.name:code},[
flag(code),h('span','pui-nat-t',null,[h('b',null,{text:code}),h('span',null,{text:upper(n?n.name:code)})])
],function(){if(dr.nation!==code)dr.team=null;dr.nation=code;refresh();});
})));
foot.push(primary(K.btn('btn-primary btn-block',[h('span',null,{text:'NEXT'}),icon('next')],function(){
if(TC.WOMEN_CAREERS&&dr.g!=='f'&&dr.g!=='m'){dr.askG=true;refresh();return;}
go(2);
},{fid:'setup-next1'})));
if(TC.WOMEN_CAREERS&&dr.g!=='f'&&dr.g!=='m')foot[foot.length-1].classList.add('is-disabled');
}else if(dr.step===2&&typeof M().jobsFor==='function'){


var J=safe(function(){return M().jobsFor(dr.nation,dr.g==='f'?'f':'m');},null)||{};
dr.start=dr.start||'climb';
var clubs=arr(J.club),weakest=clubs[clubs.length-1]||null;

var two=arr(J.div2).length>0;
var tiers=[['club','CLUB'],['div2','DIVISION 2'],['domestic',two?'DIVISION 1':'PROVINCE'],['franchise','FRANCHISE'],['national','NATIONAL']].filter(function(x){return arr(J[x[0]]).length;});
if(!dr.tier|| !arr(J[dr.tier]).length)dr.tier='domestic';
var list=arr(J[dr.tier]);
if(dr.start==='climb')dr.team=weakest?weakest.ref:null;
else if(dr.start==='chal')dr.team=typeof MUI.chalTeam==='function'?safe(function(){return MUI.chalTeam(dr,J);},null):null;
else if(!dr.team|| !list.some(function(c){return c.ref===dr.team;}))dr.team=list.length?list[list.length-1].ref:null;
var startCard=function(id,title,line,chip){
var on=dr.start===id;
return K.tap('mg-startpick'+(on?' is-on':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'start-'+id},[
h('span','mg-startpick-t',null,[h('b',null,{text:title}),chip?h('small',null,{text:chip}):null]),h('span','mg-startpick-l',{text:line})
],function(){dr.start=id;dr.team=null;refresh();});
};


var jobCard=function(t,info){
var on=t.ref===dr.team,kit=t.kit||{};
var kids=[
crestOf(t.ref,'mg-teampick-badge'),
h('span','mg-teampick-txt',null,[
h('b',null,{text:upper(t.name)}),
h('span','mg-teampick-row',null,[starsEl(t.stars,'mg-teampick-stars'),h('small',null,{text:upper(t.expect||'')})]),
h('small','num',{text:marks('FUND '+(t.fundText||'')+(t.ground?' · '+upper(t.ground):''))}),
t.chairman?h('small','mg-teampick-chair',null,[h('span',null,{text:'CHAIRMAN '}),nameEl('span',null,upper(t.chairman))]):null
])
];
if(info)return h('li',null,h('div','mg-teampick mg-teampick--info',{'data-fid':'team-info',style:{'--kit':kit.shirt||'#1E3563','--kit2':kit.accent||'#3FD0E8'}},kids));
return h('li',null,K.tap('mg-teampick'+(on?' is-on':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'team-'+String(t.ref).replace(/[^a-z0-9]/gi,'-'),style:{'--kit':kit.shirt||'#1E3563','--kit2':kit.accent||'#3FD0E8'}},kids,
function(){dr.team=t.ref;refresh();}));
};
body.push(h('div','mg-starts',{role:'radiogroup','aria-label':'The start'},[
startCard('climb','CLIMB FROM THE BOTTOM',weakest?upper(weakest.name)+', the weakest of the club sides.':'A club side at the bottom.','LOCAL'),
startCard('any','PICK ANY JOB','A club, a side in either division, a franchise or '+nationName(dr.nation)+'. The bigger the job, the shorter the board\'s patience with a stranger.',null),
typeof MUI.chalRow==='function'?safe(function(){return MUI.chalRow(dr,refresh);},null):null
]));
if(dr.start==='chal'&&typeof MUI.chalPicked==='function')body.push(MUI.chalPicked(dr,refresh));
else if(dr.start==='any'){
body.push(K.chipRow(tiers.map(function(x){return{id:x[0],label:x[1]};}),dr.tier,function(v){dr.tier=v;dr.team=null;refresh();},'Tier'));
body.push(h('ul','mg-teams',{role:'radiogroup','aria-label':'The job'},list.map(function(t){return jobCard(t);})));
}else if(weakest){body.push(K.label('YOUR CLUB',null,'mg-teams-label'));body.push(h('ul','mg-teams mg-teams--info',{'data-names':'plain'},[jobCard(weakest,true)]));}
foot.push(K.btn('btn-secondary',[icon('back'),h('span',null,{text:'NATION'})],function(){go(1);},{fid:'setup-back2',back:true}));
foot.push(primary(K.btn('btn-primary',[h('span',null,{text:'NEXT'}),icon('next')],function(){if(dr.team)go(3);},{fid:'setup-next2',disabled: !dr.team})));
}else if(dr.step===2){
var teams=safe(function(){return M().teamsFor(dr.nation);},[]);
if(!dr.team&&teams.length)dr.team=teams[0].ref;
body.push(note('Six provinces of '+nationName(dr.nation)+', strongest first. The board sets its sights by the squad it gives you.'));
body.push(h('ul','mg-teams',{role:'radiogroup','aria-label':'Your team'},teams.map(function(t){
var on=t.ref===dr.team,kit=t.kit||{};
return h('li',null,K.tap('mg-teampick'+(on?' is-on':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'team-'+t.id,style:{'--kit':kit.shirt||'#1E3563','--kit2':kit.accent||'#3FD0E8'}},[
crestOf(t.ref,'mg-teampick-badge'),
h('span','mg-teampick-txt',null,[
h('b',null,{text:upper(t.name)}),
h('span','mg-teampick-row',null,[starsEl(t.stars,'mg-teampick-stars'),h('small',null,{text:upper(t.expect)})]),
h('small','num',{text:marks('WAGE CAP '+t.capText+' · FUND '+t.fundText)}),
h('small',null,{text:upper(t.ground)}),
h('small','mg-teampick-chair',null,[h('span',null,{text:'CHAIRMAN '}),nameEl('span',null,upper(t.chairman))])
])
],function(){dr.team=t.ref;refresh();}));
})));
foot.push(K.btn('btn-secondary',[icon('back'),h('span',null,{text:'NATION'})],function(){go(1);},{fid:'setup-back2',back:true}));
foot.push(primary(K.btn('btn-primary',[h('span',null,{text:'NEXT'}),icon('next')],function(){if(dr.team)go(3);},{fid:'setup-next2',disabled: !dr.team})));
}else{
var input=h('input','pui-input mg-input',{type:'text',value:dr.name,maxlength:'24',autocomplete:'off',autocapitalize:'words',spellcheck:'false','aria-label':'Your name',enterkeyhint:'done','data-fid':'setup-name'});
var sum=h('p','panel-summary mg-setup-sum');


var sigName=h('b','mg-contract-sig-n');
var paint=function(){
var t=teamOf(dr.team);
var kind=String(dr.team||'').split(':')[0],job=POST_JOB[{club:'club',dom:'domestic',tpl:'franchise',nat:'national'}[kind]||'domestic'];
var dv=kind==='dom'&&typeof M().divisionOf==='function'?safe(function(){return M().divisionOf(null,dr.team);},null):null;
var chs=dr.start==='chal'&&typeof MUI.chalSum==='function'?MUI.chalSum(dr):null;

var side=chs?upper(chs):upper(t.name||'')+(dv?' · DIVISION '+dv:''),natN=upper(nationName(dr.nation));
setText(sum,marks(upper(dr.name||'\u2014')+' · '+upper(job)+' · '+side+(side===natN?'':' · '+natN)));
setText(sigName,dr.name||'\u2014');
};
input.addEventListener('input',function(){dr.name=cleanName(input.value);dr.nameAuto=false;paint();});
input.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter')input.blur();});
input.addEventListener('blur',function(){dr.name=cleanName(input.value).trim();input.value=dr.name;paint();});
paint();
body.push(note('Your name, as the papers will print it. The feed calls you by your surname. It will not always be kind.'));

body.push(h('div','pui-namerow mg-namerow',null,[input,K.btn('btn-secondary mg-dice-b',[icon('dice'),h('span',null,{text:'RANDOM'})],function(){dr.name=randomName(dr.g);dr.nameAuto=true;input.value=dr.name;paint();},{fid:'setup-dice',label:'Random name'})]));
body.push(contractCard(dr,sigName));
foot.push(K.btn('btn-secondary',[icon('back'),h('span',null,{text:typeof M().jobsFor==='function'?'THE START':'TEAM'})],function(){go(2);},{fid:'setup-back3',back:true}));
foot.push(primary(K.btn('btn-primary mg-sign-b',[h('span',null,{text:'SIGN'}),icon('contract')],function(ev,el){


dr.name=cleanName(input.value).trim();
if(!dr.name){input.value='';try{input.focus();}catch(eF){}toast({text:'Type a name first, or roll the dice for one.'});paint();return;}
busyBtn(el,true);
act('create',{name:dr.name,g:dr.g,nation:dr.nation,team:dr.team,start:dr.start||null,slot:d.slot,chal:dr.start==='chal'?dr.chal||null:null});
},{fid:'setup-sign',label:'Sign the contract'})));
}
var scr=panel({title:'NEW CAREER',cls:'mg-panel--setup panel--wide',body:body,foot:foot,scrollKey:'setup-'+dr.step});
scr.__back=function(){if(dr.step>1){go(dr.step-1);return true;}return false;};
return scr;
};



function letterObjectives(m,p){
if(!m|| !p)return[];
var b=safe(function(){return M().board(m,p.ref);},null);
return arr(b&&b.objectives).filter(function(o){return o&&o.text&&o.status!=='met'&&o.status!=='failed';})
.sort(function(x,y){return num(y.weight,1)-num(x.weight,1);}).slice(0,2).map(function(o){return str(o.text);});
}
BUILDERS.letter=function(d){
var m=mgr(),p=m?postsOf(m)[0]:null,t=teamOf(p?p.ref:null);
var w=null;
if(m)arr(m.news).forEach(function(n){if(!w&&n.k==='welcome')w=n;});
var text=d.text||(w?w.t:'Welcome to '+(t.name||'the club')+'.');
var sig='',mm= /\s\u2014\s([^\u2014]+)$/.exec(text);
if(mm){sig=mm[1];text=text.slice(0,mm.index);}


var ms=sig?null: /\s+Signed, (.+?)\.?$/.exec(text);
if(ms){sig=ms[1];text=text.slice(0,ms.index);}
var go=primary(K.btn('btn-primary btn-block',[h('span',null,{text:'TO THE OFFICE'}),icon('next')],function(){act('home');},{fid:'letter-go'}));
return h('div','pui-scrim-screen mg-scrim mg-letter-screen',null,h('div','mg-letter tx-slide',{style:{'--kit':(t.kit&&t.kit.shirt)||'#1E3563'}},[
h('div','mg-letter-head',null,[crestOf(t.ref||t,'mg-letter-badge'),h('span',null,[h('b',null,{text:upper(t.name)}),h('small',null,{text:'FROM THE OFFICE OF THE CHAIRMAN'})])]),
h('p','mg-letter-dear',{text:'Dear '+(m?m.name:'Coach')+','}),
h('p','mg-letter-body',{text:text}),
h('p','mg-letter-sig',{text:sig||(p?p.chairman:'The Chairman')}),
typeof MUI.chalLetter==='function'?safe(function(){return MUI.chalLetter(m);},null):null,



(function(){
var objs=letterObjectives(m,p),chal= !!(typeof MUI.chalLetter==='function'&&safe(function(){return TC.ManagerChallenge&&m?TC.ManagerChallenge.status(m):null;},null));
if(!objs.length||chal)return h('p','mg-letter-ps',{text:'P.S. The objectives for the season are on a laminated card in your office. Please do not lose the laminated card.'});
return h('div','mg-letter-card',{role:'note','aria-label':'The laminated card. '+objs.join(' ')},[
h('small','mg-letter-card-k',{text:'THE SEASON\u2019S OBJECTIVES'}),
h('ul','mg-letter-card-l',null,objs.map(function(t){return h('li',null,{text:t});})),
h('p','mg-letter-ps',{text:'P.S. Please do not lose the laminated card.'})]);
})(),
go
]));
};



function stakes(m,nx,o){
if(!nx||nx.kind==='auction')return'';
if(nx.knockout==='final')return'THE FINAL. THE BOARD HAS IRONED A SHIRT.';
if(nx.knockout==='semi')return'A SEMI-FINAL. WIN IT AND THE FINAL IS NEXT.';
if(nx.knockout)return upper(nx.stage||'A KNOCKOUT')+'. LOSE AND IT IS OVER.';

if(nx.derby&& !(o&&o.noDerby))return upper(nx.derby.name)+(nx.derby.short?' · '+upper(nx.derby.short):'')+'.';
var tb=safe(function(){return M().table(m,nx.comp);},null);
var me=nx.team&&nx.team.ref;
if(Array.isArray(tb)){
var row=null;
tb.forEach(function(r){if(r.ref===me)row=r;});
if(!row)return'';
if(!row.p)return'THE FIRST MATCH OF THE '+upper(nx.competition||'SEASON')+'. EVERYONE IS STILL OPTIMISTIC.';

var ups=tb.filter(function(r){return r.zone==='up';}),downs=tb.filter(function(r){return r.zone==='down';}),at=ordinalUp(row.pos)+' OF '+tb.length;
if(row.zone==='up')return at+' · THE PROMOTION PLACE. HOLD ON TO IT.';
if(row.zone==='down'){var safe0=tb[tb.length-downs.length-1],g0=safe0?safe0.pts-row.pts:0;return at+' · THE RELEGATION PLACE. '+(g0>0?g0+' '+plural(g0,'POINT')+' FROM SAFETY.':'LEVEL WITH SAFETY.');}
if(ups.length){var top0=ups[ups.length-1],g1=top0.pts-row.pts;return at+' · '+(g1>0?g1+' '+plural(g1,'POINT')+' OFF':'LEVEL ON POINTS WITH')+' THE PROMOTION PLACE.';}
if(downs.length&&row.pos>=tb.length-downs.length-1){var g2=row.pts-downs[0].pts;return at+' · '+(g2>0?g2+' '+plural(g2,'POINT')+' CLEAR OF':'LEVEL WITH')+' THE RELEGATION PLACE.';}
var post=null,target=0;
postsOf(m).forEach(function(p){if(p.ref===me)post=p;});
(post&&post.board?post.board.objectives:[]).forEach(function(o){if(o.comp===nx.comp)target=o.kind==='tpl_top'?4:o.kind==='t20_final'?2:num(o.target,0);});
var pos=ordinalUp(row.pos)+' OF '+tb.length;
if(target&&row.pos<=target)return pos+' · IN THE PLACES THE BOARD WANTS. KEEP IT THAT WAY.';
if(target){var cut=tb[target-1],gap=cut?cut.pts-row.pts:0;return pos+' · '+(gap>0?gap+' '+plural(gap,'POINT')+' OFF':'LEVEL ON POINTS WITH')+' THE TOP '+target+'.';}
return pos+' · '+row.pts+' '+plural(row.pts,'POINT')+' SO FAR.';
}
if(tb&&tb.results){
var us=0,them=0,myRef=me;
arr(tb.results).forEach(function(r){if(r.winner===myRef)us++;else if(r.winner)them++;});
var left=num(tb.games,3)-arr(tb.results).length;
return'THE SERIES: '+us+'-'+them+' · '+left+' TO PLAY.';
}
if(tb&&tb.groups)return upper(tb.name||'THE EVENT')+': '+upper(tb.stage?tb.stage.label:'')+'.';
return'';
}
function hubTile(id,ic,title,sub,badge,onTap){
return K.tap('pui-tile mg-tile mg-tile--'+id,{'data-fid':'tile-'+id,'aria-label':title+(badge?', '+badge+' new':'')},[
h('span','pui-tile-ic',null,icon(ic)),
h('span','pui-tile-txt',null,[h('b','pui-tile-t',{text:title}),h('span','pui-tile-sub',null,sub)]),
badge?h('b','pui-badge-n mg-badge-n num',{text:Number(badge)>9?'9+':String(badge)}):null
],onTap);
}
function nextCard(m,sm){
var nx=sm?sm.next:null,live=S.ui.live||null;
if(sm&&sm.over){
return h('section','pui-next mg-next mg-next--done',{'aria-label':'The end'},[
h('div','pui-next-top',null,[K.lowerThird('club','THE PHONE HAS STOPPED RINGING')]),
h('p','pui-next-note',{text:'No side wants a coach this season. The tracksuit is in a bag in the hall. It still fits, which helps nobody.'}),
h('div','pui-next-foot',null,[primary(K.btn('btn-primary btn-block',[h('span',null,{text:'THE SAVES'}),icon('next')],function(){act('slots');},{fid:'hub-over'}))])
]);
}
if(sm&&sm.seasonOver){
return h('section','pui-next mg-next mg-next--done',{'aria-label':'Season complete'},[
h('div','pui-next-top',null,[K.lowerThird(POST_LEVEL[(postsOf(m)[0]||{}).kind]||'domestic','SEASON '+sm.season+' COMPLETE')]),
h('p','pui-next-note',{text:'The fixture list has run out. The board wants to see you. They say it\'s good news.'}),
h('div','pui-next-foot',null,[primary(K.btn('btn-primary btn-block',[h('span',null,{text:'SEASON REVIEW'}),icon('next')],function(){act('seasonReview');},{fid:'hub-review'}))])
]);
}
if(nx&&nx.kind==='auction'){
var A=sm.auction||nx;
return h('section','pui-next mg-next mg-next--auction',{'aria-label':'Auction day'},[
h('div','pls-col pui-next-info',{'data-scroll':'hub-next'},[
h('div','pui-next-top',null,[K.lowerThird('franchise',upper(A.competition||'PREMIER T20 LEAGUE')),h('span','pui-next-stage',{text:'WEEK '+(A.week||29)})]),
h('div','mg-auc-card',null,[icon('gavel','mg-auc-ic'),h('span',null,[h('b',null,{text:'AUCTION DAY'}),h('small',null,{text:marks(upper(A.stage||'THE AUCTION')+' · '+upper(A.team?A.team.name:''))})])]),
h('div','pui-next-meta',null,[pill([h('small',null,{text:'PURSE '}),h('b','num',{text:A.purseText||money(A.purse)})]),A.left!==null&&A.left!==undefined&&A.left!==A.purse?pill([h('small',null,{text:'LEFT '}),h('b','num',{text:money(A.left)})]):null]),
h('p','pui-next-note',{text:'Gordon Lott has the gavel. Eight owners bid for the players.'})
]),
h('div','pui-next-foot',null,[
holdBtn('btn-secondary pui-next-sim mg-next-auto',[icon('sim'),h('span',null,{text:'ASSISTANT'})],function(el){busyBtn(el,true);act('auctionAuto');},{fid:'hub-auc-auto',label:'Let the assistant do the auction',hint:'HOLD: THE ASSISTANT BIDS'}),
primary(K.btn('btn-primary pui-next-play',[h('span',null,{text:'ENTER THE ROOM'}),icon('next')],function(){act('auctionEnter');},{fid:'hub-auc-room'}))
])
]);
}
if(!nx&& !postsOf(m).length&&MUI.has('career')){

var bo=sm&&sm.phone?sm.phone:null,BW=((MD().PROG||{}).bail)||{};
return h('section','pui-next mg-next mg-next--done',{'aria-label':'Between jobs'},[
h('div','pui-next-top',null,[K.lowerThird(bo&&bo.kind!=='club'?'domestic':'club',bo?(BW.kicker||'THE PHONE RINGS'):'BETWEEN JOBS')]),
bo?h('div','mg-bail-card',null,[crestOf(bo.ref,'mg-bail-badge'),h('span',null,[h('b',null,{text:upper(bo.team)}),h('small',null,{text:bo.text||''})])]):null,
h('p','pui-next-note',{text:bo?'A side in worse trouble than yours, for the rest of the season. Or not now: the season goes on without you, and the boards ring at its end.'
:'No side, for now. The vacancies are on the market; the boards are waiting to be impressed.'}),
h('div','pui-next-foot',null,[
bo?K.btn('btn-secondary',[h('span',null,{text:'NOT NOW'})],function(){act('declineBail',bo.id);},{fid:'hub-bail-no'}):null,
bo?primary(K.btn('btn-primary',[h('span',null,{text:BW.take||'TAKE THE JOB'}),icon('next')],function(){act('acceptOffer',bo.id);},{fid:'hub-bail'}))
:primary(K.btn('btn-primary btn-block',[h('span',null,{text:'THE JOB MARKET'}),icon('next')],function(){act('career','market');},{fid:'hub-market'}))])
]);
}
if(!nx){
return h('section','pui-next mg-next mg-next--done',null,[h('p','pui-next-note',{text:'No fixture today. The groundsman is mowing stripes for nobody.'})]);
}
var lv=nx.level==='international'?'international':nx.level==='franchise'?'franchise':nx.level==='club'?'club':'domestic';
var st=stakes(m,nx),resume=live&&live.key===nx.key;
var mdB=primary(K.btn('btn-primary pui-next-play',[h('span',null,{text:resume?'RESUME':'MATCH DAY'}),icon(resume?'play':'next',resume?'btn-play-ic':'')],function(){act('matchDay');},{fid:'hub-matchday'}));
return h('section','pui-next mg-next',{'aria-label':'Next match'},[
h('div','pls-col pui-next-info',{'data-scroll':'hub-next'},[
h('div','pui-next-top',null,[K.lowerThird(lv,upper(nx.competition||'')),nx.stage?h('span','pui-next-stage',{text:upper(nx.stage)}):null]),
vsBlock(nx.team,nx.opponent),
h('div','pui-next-meta',null,[pill(h('b',null,{text:fmtWord(nx)+(nx.days&&nx.format==='TEST'?' · '+nx.days+' DAYS':'')}),'pui-pill--fmt'),
pill(h('b',null,{text:nx.neutral?'NEUTRAL':nx.home?'HOME':'AWAY'})),nx.derby?derbyPill():null,nx.venue?pill([icon('pin'),h('span',null,{text:upper(nx.venue.name)})],'pui-pill--venue'):null]),

(function(){
var o=safe(function(){return M().nextOdds(m);},null);
if(!o)return null;
var w=o.verdict>0?'THEY ARE THE STRONGER SIDE':o.verdict<0?'YOU ARE THE STRONGER SIDE':'EVENLY MATCHED';
return h('p','mg-next-odds '+(o.verdict>0?'is-them':o.verdict<0?'is-you':''),null,[h('small',null,{text:'THE OPPOSITION '}),h('b',null,{text:w}),





h('span','mg-next-odds-n num',{'aria-label':'Team rating, yours against theirs: batting '+o.you.bat+' against '+o.opp.bat+', bowling '+o.you.bowl+' against '+o.opp.bowl},
[h('small','mg-next-odds-k',{text:'TEAM RATING · '}),'BAT '+o.you.bat+' V '+o.opp.bat+' · BOWL '+o.you.bowl+' V '+o.opp.bowl])]);
})(),
resume?h('p','mg-next-live num',{text:'IN PROGRESS · '+upper(live.line||'')}):null,
st?h('p','mg-next-stakes',{text:marks(st)}):null,

arr(sm&&sm.injured).length?h('p','mg-next-inj',null,[icon('plus','mg-inj-ic'),h('span',null,{text:marks((((MD().PROG||{}).inj)||{}).out||'OUT INJURED')+': '+
sm.injured.slice(0,3).map(function(x){return upper(x.short||x.name)+' ('+(x.bat?'BAT ONLY, ':'')+x.n+')';}).join(' · ')+(sm.injured.length>3?' +'+(sm.injured.length-3):'')})]):null,

sm&&sm.shape&&arr(sm.shape.short).length?h('p','mg-next-inj mg-next-shape',null,[icon('squad','mg-inj-ic'),h('span',null,{text:'THE SQUAD IS SHORT OF '+upper(sm.shape.short.join(' and '))+': '+
sm.shape.bat+' '+plural(sm.shape.bat,'BATTER')+', '+sm.shape.keep+' '+plural(sm.shape.keep,'KEEPER')+', '+sm.shape.ar+' '+plural(sm.shape.ar,'ALL-ROUNDER')+', '+sm.shape.bowl+' '+plural(sm.shape.bowl,'BOWLER')+'. Sign one, or promote from the academy.'})]):null,

arr(sm&&sm.asks).length?K.tap('mg-next-ask',{'data-fid':'hub-asks','aria-label':(MWd().out||'WANTS TO TALK')+': open the inbox'},[icon('mood0','mg-mood-ic'),
h('span',null,{text:(MWd().out||'WANTS TO TALK')+': '+sm.asks.slice(0,2).map(function(x){return upper(x.short||x.name);}).join(' · ')+(sm.asks.length>2?' +'+(sm.asks.length-2):'')}),icon('next','mg-next-ask-go')],
function(){open('inbox',{});}):null,

arr(sm&&sm.approaches).length?K.tap('mg-next-ask mg-next-ap',{'data-fid':'hub-approach','aria-label':(DWd().hub||'THE RIVAL CALLED')+': open the inbox'},[icon('mic','mg-mood-ic'),
h('span',null,{text:(DWd().hub||'THE RIVAL CALLED')+': '+sm.approaches.slice(0,2).map(function(x){return upper(x.short||x.name);}).join(' · ')+(sm.approaches.length>2?' +'+(sm.approaches.length-2):'')}),icon('next','mg-next-ask-go')],
function(){open('inbox',{});}):null,

sm&&sm.decision&&sm.decision.open?K.tap('mg-next-ask mg-next-dec',{'data-fid':'hub-decision','aria-label':(SWd().dec||{}).kicker+': open the inbox'},[icon('pin','mg-mood-ic'),
h('span',null,{text:((SWd().dec||{}).kicker||'PAT HAS A QUESTION')+': '+upper(sm.decision.out.short||sm.decision.out.name)}),icon('next','mg-next-ask-go')],
function(){open('inbox',{});}):null,
sm&&sm.beat&&sm.beat.t?K.tap('mg-next-beat mg-next-beat--'+sm.beat.k,{'data-fid':'hub-beat','aria-label':(sm.beat.kick||'')+'. '+sm.beat.t+' Open the inbox.'},

[h('span','mg-next-beat-t',null,[sm.beat.kick&&str(sm.beat.t).toUpperCase().indexOf(sm.beat.kick)!==0?h('b',null,{text:sm.beat.kick+' '}):null,h('span',null,{text:sm.beat.t})]),icon('next','mg-next-ask-go')],
function(){open('inbox',{});}):null,

typeof MUI.nextLines==='function'?safe(function(){return MUI.nextLines(m,sm);},null):null
]),
h('div','pui-next-foot',null,[
holdBtn('btn-secondary pui-next-sim',[icon('sim'),h('span',null,['SIM',h('span','pui-next-sim-m',{text:' MATCH'})])],function(el){busyBtn(el,true);act('simMatch');},{fid:'hub-sim',label:'Sim match',hint:HOLD_HOW}),
K.btn('btn-secondary pui-next-simto',[h('span',null,{text:'SIM TO'}),icon('next')],function(){simToSheet(m,sm);},{fid:'hub-simto',label:'Sim to \u2026'}),
mdB
])
]);
}

function postForm(m,ref){
var out=[];
safe(function(){return M().fixtures(m,{mine:true});},[]).forEach(function(f){
if(!f.result||(f.a!==ref&&f.b!==ref))return;
var r=f.result;
out.push({w:num(f.week,0),r:r.winner===ref?'W':r.tied?'T':r.drawn?'D':r.winner?'L':'NR'});
});
out.sort(function(a,b){return a.w-b.w;});
return out.slice(-5).map(function(x){return x.r;});
}
function teamCard(m,sm,p){
if(!p){
return h('section','mg-teamcard is-none',null,[h('div','mg-tc-top',null,[h('span','mg-tc-id',null,[h('b','mg-tc-name',{text:'BETWEEN JOBS'}),h('small',null,{text:'THE OFFICE HAS BEEN CLEARED. THE KETTLE WENT WITH YOU.'})])])]);
}
var b=null;
arr(sm&&sm.posts).forEach(function(x){if(x.ref===p.ref)b=x;});
b=b||safe(function(){return M().board(m,p.ref);},null)||{confidence:50,budget:{}};
var t=teamOf(p.ref),B=b.budget||{},form=postForm(m,p.ref);

var overCap=num(B.wages,0)>num(B.cap,0)&&num(B.cap,0)>0,wagesKv=function(){return kv(overCap?WAGES_CAP+' · OVER':WAGES_CAP,ofCap(B.wages,B.cap),overCap?'is-down':'');};
var money1=p.kind==='domestic'
?[wagesKv(),kv('BANK',B.fundText||money(B.fund)),kv('SIGNINGS',num(B.signings,0)+'/'+num(B.signingsMax,3))]
:p.kind==='franchise'?[kv(BOOK_PURSE,ofCap(B.wages,B.cap)),kv('UNTIL','SEASON '+num(b.until,0))]
:p.kind==='club'?[wagesKv(),kv('BANK',B.fundText||money(B.fund))]
:[kv('SALARY',b.salaryText||money(b.salary)),kv('UNTIL','SEASON '+num(b.until,0))];
return h('section','mg-teamcard',{style:{'--kit':(t.kit&&t.kit.shirt)||'#1E3563','--kit2':(t.kit&&t.kit.accent)||'#3FD0E8'}},[
h('div','mg-tc-top',null,[crestOf(p.ref,'mg-tc-badge'),h('span','mg-tc-id',null,[
h('b','mg-tc-name',{text:upper(t.name)}),
h('span','mg-tc-sub',null,[h('small',null,{text:marks(POST_JOB[p.kind]+divWords(b)+' · '+weekWords(sm&&sm.week))}),
form.length?h('span','mg-formrow',{'aria-label':'The last '+form.length+' results'},form.map(function(w){return resChip(w);})):null])
])]),
h('div','mg-tc-board',null,[h('small',null,{text:'BOARD'}),meter(num(b.confidence,50)/100,'mg-conf mg-conf--'+(b.confidence<35?'low':b.confidence>=70?'high':'mid'),'Board confidence '+Math.round(num(b.confidence,50))),
h('b','num',{text:String(Math.round(num(b.confidence,50)))}),h('span','mg-tc-mood',{text:mood(b.confidence)})]),

(function(){
var open=arr(b.objectives).filter(function(o){return o.status!=='met'&&o.status!=='failed'&&o.text;}).sort(function(x,y){return num(y.weight,1)-num(x.weight,1);})[0];
return open?h('p','mg-tc-obj',null,[h('small',null,{text:'THE BOARD WANTS'}),h('b',null,{text:marks(open.text)})]):null;
})(),

b.loyalty?h('div','mg-tc-fans',null,[h('small',null,{text:'FANS'}),h('b',null,{text:b.loyalty.fansWord}),
b.loyalty.stand?h('span','mg-tc-stand',null,[icon('star'),h('span',null,{text:upper(b.loyalty.stand.name)})]):null]):null,
h('div','mg-tc-money',null,money1)
]);
}


function starterStrip(){
var F0=FL(),ac=F0&&typeof F0.access==='function'?safe(function(){return F0.access();},null):null;

if(!ac||ac.owned|| !ac.starter||ac.adOpen)return null;
var left=num(ac.left,0),other= !left&& !!ac.elsewhere,need=num(ac.need,3);



var t=left?'STARTER SEASON':other?'NO FREE SEASON HERE':'STARTER SEASON: DONE';
var sub=left?left+' OF '+ac.max+' FREE '+(ac.max===1?'MATCH':'MATCHES')+' LEFT':other?'IT WENT TO ANOTHER MANAGER CAREER':'WATCH '+need+' ADVERTS OR BUY TO PLAY ON';
return K.tap('mg-starter'+(left?'':' is-done'),{'data-fid':'hub-starter','aria-label':left?'Starter season: '+left+' free matches left':other?'No free season in this career: the one free season on this phone went to another Manager career':'The starter season is done'},[
h('span','mg-starter-t',null,[h('b',null,{text:t}),h('small',null,{text:sub})]),
icon('next','mg-starter-go')
],function(){if(left)starterSheet(ac);else act('gate');});
}

function starterSheet(ac){
var A=M()&&M().auction,S0=TC.Store,seen=S0&&S0.manager? !!S0.manager().preview:true;
var mp=null;
if(S0&&S0.products)S0.products().forEach(function(p){if(p.kind===(S0.has('full')?'upgrade':'manager'))mp=p;});
sheet(h('div','mg-startersheet',null,[

sheetTitle('THE STARTER SEASON',num(ac.left,0)+' of '+ac.max+' free matches left, played or simmed, and a look at the auction room. After that, each season opens with '+num(ac.need,3)+' adverts, or buy the Manager Career once: every season, no adverts.'),
A&&typeof A.preview==='function'?K.btn((seen?'btn-secondary':'btn-primary')+' btn-block',[icon('gavel'),h('span',null,{text:'AUCTION PREVIEW'})],function(){closeSheet(true);act('auctionPreview');},{fid:'starter-preview'}):null,
K.btn('btn-secondary btn-block',[h('span',null,{text:'THE FULL CAREER'+(mp?' · '+mp.price:'')})],function(){closeSheet(true);act('buy');},{fid:'starter-buy'})
]),{label:'The starter season',key:'starter',cls:'mg-sheet--narrow'});
}


function hubCalls(root){
var n=0;
(function walk(el){
[].slice.call(el&&el.children?el.children:[]).forEach(function(c){
var cl=c&&c.classList;
if(cl&&(cl.contains('mg-next-ask')||cl.contains('mgs-sum'))){n++;return;}
walk(c);
});
})(root);
return n;
}
MUI._hubCalls=hubCalls;
BUILDERS.hub=function(d){
var m=mgr();
if(!m)return panel({title:'MANAGER',body:[K.empty('No career is loaded.','info')]});



var fresh= !d.__drawn;
d.__drawn=true;
var sm=(fresh&&d.summary)||safe(function(){return M().summary(m);},null)||{next:null,posts:[],form:[]};
S.ui.nextRef=sm.next&&sm.next.team?sm.next.team.ref:null;
S.ui.nextKey=sm.next&&sm.next.key?sm.next.key:null;
var lv=fresh?d.live:act('liveInfo');
S.ui.live=lv&&typeof lv==='object'&& !lv.error?lv:null;
var p=curPost(m,d),sl=safe(function(){return M().slot();},1);
var bar=topBar('CAREER',K.iconBtn('home','Back to title',function(){act('toTitle');},'pui-home'),

h('span','pui-hub-right',null,[K.btn('btn-icon pui-iconbtn mg-slotsbtn',[icon('slots'),h('i','num',{text:'SLOT\u00a0'+sl})],function(){act('slots');},{label:'Saves (slot '+sl+')',fid:'hub-slots'}),
pill([h('small',null,{text:'SEASON'}),h('b','num',{text:String(sm.season||m.season)})],'pui-season')]));
var chips=postChips(m,p);
var tc=teamCard(m,sm,p),next=nextCard(m,sm);





if(typeof MUI.rivalLines==='function')safe(function(){return MUI.rivalLines(m,sm,next);},null);
if(typeof MUI.chalLine==='function')safe(function(){return MUI.chalLine(m,sm,next);},null);
if(typeof MUI.seasonStrip==='function')safe(function(){return MUI.seasonStrip(m,sm,S.ui.live,next);},null);
var strip=starterStrip();
if(strip){var info=next.querySelector('.pui-next-info')||next;info.insertBefore(strip,info.firstChild);}

try{
var tourHub=TC.ManagerTour&&typeof TC.ManagerTour.owns==='function'&&TC.ManagerTour.owns('hub');


var tip= !tourHub&&TC.UI&&TC.UI.tip?TC.UI.tip('mgr-hub','Pick your XI and tactics before the match. Then play it yourself, or manage it from the match centre.',{calls:hubCalls(next)}):null;
var tipHost=tip?next.querySelector('.pui-next-info'):null;
if(tipHost)tipHost.appendChild(tip);
}catch(eTip){}



var dynP=postsOf(m).some(function(x){return x.kind==='domestic'||x.kind==='club';});
var bd=null;
arr(sm.posts).forEach(function(x){if(p&&x.ref===p.ref)bd=x;});
var tiles=h('div','pui-tiles mg-tiles mg-tiles--club',{'data-scroll':'hub-tiles'},[


dynP&&MUI.has('club')?(function(){
var F=safe(function(){return M().dynasty.facilities(m,p&&(p.kind==='domestic'||p.kind==='club')?p.ref:undefined);},null),ac=null,can=0;
arr(F&&F.list).forEach(function(x){if(x.id==='academy')ac=x;if(x.affordable)can++;});

return hubTile('club','whistle','THE CLUB',ac?[h('span',null,{text:'ACADEMY '}),h('b','num',{text:'LV '+ac.level})]:'FACILITIES · STAFF',0,function(){open('club',{});});
})():null,

typeof MUI.officeTile==='function'?safe(function(){return MUI.officeTile(m,p,sm,hubTile);},null):null,
hubTile('board','board','THE BOARD',bd?[h('b','num',{text:String(Math.round(bd.confidence))}),'/100']:'NOBODY',0,function(){open('board',{});}),

MUI.has('mybook')?hubTile('book','book','MY BOOK','RECORDS · HISTORY · HONOURS',0,function(){open('mybook',{});}):null,

TC.ManagerLegendsUI&&TC.ManagerLegends?hubTile('legends','medal','LEGENDS',(function(){var r=safe(function(){return TC.ManagerLegends.record(m);},null);return r&&r.n?[h('b','num',{text:r.done+'/'+r.of}),' MOMENTS']:'ALL-TIME XIs';})(),0,function(){TC.ManagerLegendsUI.open();}):null,
MUI.has('career')?hubTile('career','contract','MY CAREER',num(sm.rep,0)>=70?'GLOBAL':num(sm.rep,0)>=35?'NATIONAL':'LOCAL',arr(m.offers).filter(function(o){return!o.market;}).length,function(){open('career',{});}):null
]);
[tc,next].concat([].slice.call(tiles.children)).forEach(function(el,i){el.classList.add('tx-item');el.style.setProperty('--i',String(Math.min(i,10)));});


var scr=h('div','pui-full pui-hub mg-hub',{'data-cover':'full'},[
h('div','pui-bg',{'aria-hidden':'true'}),
h('div','pui-hub-grid mg-hub-grid',null,[
h('div','pui-hub-a',null,[bar,h('div','pui-hub-me mg-hub-me',{'data-scroll':'hub-me'},[chips,tc])]),
h('div','pui-hub-b',{'data-scroll':'hub'},[next,saveLine(),tiles])
])
]);
scr.__back=function(){act('toTitle');return true;};
return scr;
};

function simToSheet(m,sm){
var nx=sm&&sm.next,comp=nx&&nx.competition?upper(nx.competition):'THIS COMPETITION';
var row=function(id,title,sub){
return holdBtn('btn-secondary btn-block mg-simto-b',[h('span','btn-2l-t',null,[h('span',null,{text:title}),h('small',null,{text:sub})]),icon('sim')],function(){closeSheet(true);act('simTo',id);},
{fid:'simto-'+id,label:'Sim to '+title.toLowerCase(),hint:HOLD_HOW+' TO SIM'});
};
sheet(h('div','mg-simto',null,[
sheetTitle('SIM TO \u2026','Every match is played ball by ball, using your plan and your sliders. It stops before a final and on auction day.'),
row('next','THE NEXT MATCH',nx&&nx.opponent?'V '+upper(teamOf(nx.opponent).shortName||nx.opponent.name):'ONE MATCH'),
row('comp','THE END OF THE ROUNDS',comp),
row('season','THE END OF THE SEASON','SEASON '+(sm?sm.season:m.season))
]),{label:'Sim to',key:'simto',cls:'mg-sheet--narrow'});
}



function quitWord(q){
q=arr(q);
if(!q.length)return'';

var W={TEST:'TESTS',ODI:'ODIs',T20:'T20Is'},left=['TEST','ODI','T20'].filter(function(f){return q.indexOf(f)<0;});
if(!left.length)return'RETIRED FROM INTERNATIONALS';
return'RETIRED FROM '+['TEST','ODI','T20'].filter(function(f){return q.indexOf(f)>=0;}).map(function(f){return W[f];}).join(' AND ');
}
function squadRow(row,opts){
opts=opts||{};
var c=row.contract,line=roleRest(row).concat([String(row.age)]);
if(row.nation&&opts.home&&row.nation!==opts.home)line.push(row.nation);
if(arr(row.quit).length)line.push(quitWord(row.quit));
if(c&&opts.post==='domestic')line.push((c.release?'GOES S':'TO S')+c.until+' · '+c.wageText);
else if(c&&c.auction)line.push(c.wageText+' TO S'+c.until);
if(opts.extra)line.push(opts.extra);
var ticks=opts.fks?h('span','mg-xiticks',null,opts.fks.map(function(fk){return h('i','mg-xitick'+(row.xi&&row.xi[fk]?' is-on':''),{text:FK_WORD[fk]==='FOUR-DAY'?'4D':fk,title:(row.xi&&row.xi[fk]?'In the ':'Not in the ')+FK_WORD[fk]+' XI'});})):null;
if(!opts.onTap&& !opts.card){var m=mgr(),p=curPost(m);opts.card={actions:contractActions(m,p,row.id)};}
return K.tap('mg-row mg-prow'+(c&&c.release?' is-going':'')+(opts.cls?' '+opts.cls:''),{'data-fid':'p-'+row.id,'aria-label':row.name+', '+roleAb(row)+', OVR '+row.ovr},[
ovrBox(row.ovr),
h('span','mg-prow-txt',null,[
h('b','tc-fit mg-prow-n',null,nameEl('span',null,upper(row.name))),
h('small','mg-prow-m num',null,[roleBadge(row),h('span',null,{text:marks(line.join(' · '))}),opts.noForm?null:formChip(row.form),injTag(row),moodFace(row),TC.ManagerRetireUI?TC.ManagerRetireUI.mark(mgr(),row):null])
]),
h('span','mg-prow-r',null,[opts.right||(row.scout&&MUI.starRange?MUI.starRange(row.scout):starsEl(row.stars)),ticks])
],function(){(opts.onTap||function(){playerCard(row.id,opts.card);})();});
}


function squadLinks(m,p){
if(!m|| !p)return null;
var dynP=postsOf(m).some(function(x){return x.kind==='domestic'||x.kind==='club';});
var local=p.kind==='domestic'||p.kind==='club'?p.ref:undefined;
var tac=safe(function(){return M().tactics(m,p.ref);},null),own=0;
if(tac&&tac.plan){
var pl=tac.plan;
['T20','ODI','TEST'].forEach(function(k){if(pl.toss&&pl.toss[k]!=='auto')own++;});
['pp','middle','death','test'].forEach(function(k){if(pl.field&&pl.field[k]!=='auto')own++;});
if((tac.bat&&tac.bat.def)||(tac.bowl&&tac.bowl.def))own++;
}
var T=dynP&&MUI.has('training')?safe(function(){return M().dynasty.training(m,local);},null):null;
var A0=dynP?safe(function(){return M().dynasty.academy(m);},null):null;
var youth=dynP?arr((safe(function(){return M().youth(m);},null)||{}).intake).filter(function(y){return!y.signed&&y.scout&&y.scout.available;}).length:0;
var dom=p.kind==='domestic'?p:null;
var bd=dom?safe(function(){return M().board(m,dom.ref);},null):null;
var fr=p.kind==='franchise',aucDone=fr? !!safe(function(){return M().auction.results(m);},null):false;
return tabLinks([
{id:'selection',ic:'clipboard',t:'SELECTION',sub:'THE XI',go:function(){open('selection',{});}},
{id:'tactics',ic:'pin',t:'TACTICS',sub:own?'YOUR BOOK':'ALL AUTO',go:function(){open('tactics',{});}},
dynP&&MUI.has('training')?{id:'training',ic:'train',t:'TRAINING',go:function(){open('training',{});},
sub:T&&T.gained?[h('b','num',{text:'+'+T.gained}),plural(T.gained,' POINT',' POINTS')]:T&&T.ground?[h('span',null,{text:'GROUND '}),h('b','num',{text:'LV '+T.ground.level})]:'THE SQUAD'}:null,
dynP&&MUI.has('academy')?{id:'academy',ic:'academy',t:'THE ACADEMY',n:youth&& !S.ui.youthSeen?youth:0,go:function(){S.ui.youthSeen=true;open('academy',{});},
sub:youth?[h('b','num',{text:String(youth)}),' TO SEE']:A0?[h('b','num',{text:A0.used+'/'+A0.places}),' PLACES']:'THE BOYS'}:null,
dom&&MUI.has('signings')?{id:'signings',ic:'pen',t:'SIGNINGS',sub:[h('b','num',{text:(bd&&bd.budget?num(bd.budget.signings,0):0)+'/3'}),' WINDOW'],go:function(){open('signings',{});}}:null,
fr?{id:'auction',ic:'gavel',t:'THE AUCTION',sub:aucDone?'THE RESULTS':'WEEK 29',go:function(){open('world',{tab:'auction'});}}:null
],'The squad\'s rooms');
}
BUILDERS.squad=function(d){
var m=mgr(),p=curPost(m,d);
if(!p)return panel({title:'SQUAD',body:[K.empty('No side yet.','squad')]});
var rows=safe(function(){return M().squad(m,p.ref);},[]),fks=fkList(m,p),home=(teamOf(p.ref).nation)||m.nation;
var groups=[['BATTERS',function(r){return r.role==='batter'&& !r.keeper;}],['KEEPERS',function(r){return r.keeper;}],
['ALL-ROUNDERS',function(r){return!r.keeper&&(r.role==='allrounder_pace'||r.role==='allrounder_spin');}],
['BOWLERS',function(r){return!r.keeper&&(r.role==='pace'||r.role==='spin');}]];
var avg=rows.length?Math.round(rows.reduce(function(s,r){return s+r.ovr;},0)/rows.length):0;
var b=safe(function(){return M().board(m,p.ref);},null),B=b?b.budget:{};
var head=h('div','mg-sumstrip mg-sumstrip--3',null,[kv('PLAYERS',rows.length+(p.kind==='national'?'':'/18')),kv('AVG OVR',String(avg)),
p.kind==='national'?kv('POOL','THE NATION'):kv(p.kind==='franchise'?BOOK_PURSE:WAGES_CAP,ofCap(B.wages,B.cap))]);


var sui=S.ui.squad||(S.ui.squad={view:'list'});

var viewSeg=K.segmented([{id:'list',label:'SQUAD'},{id:'season',label:'THIS SEASON'}],sui.view,function(v){sui.view=v;refresh();},'Squad','pui-tabs');
if(sui.view==='season'){
var sb=seasonBody(m,p);
return panel({title:'SQUAD',cls:'mg-panel--squad panel--wide',sub:[viewSeg],cols:{a:[postChips(m,p),squadLinks(m,p)].concat(sb.a),b:sb.b,even:true},scrollKey:'squad-season-'+p.ref});
}


var side=[postChips(m,p),head,squadLinks(m,p),
typeof MUI.squadTools==='function'?safe(function(){return MUI.squadTools(m,p);},null):null];
if(p.kind==='national')side.push(note('The national pool and the best of the rest. Nobody is under contract: the selectors are you now.'));
else if(p.kind==='franchise')side.push(note('The franchise signs and releases at the auction. The prices are this season\'s salaries.'));
else side.push(note('Tap a player for his card: his numbers, his contract, MARK FOR RELEASE.'));
var lists=[];
groups.forEach(function(g){
var list=rows.filter(g[1]);
if(!list.length)return;
lists.push(card(g[0],h('span','num',{text:String(list.length)}),[h('ol','mg-rows',null,list.map(function(r){return h('li',null,squadRow(r,{fks:fks,post:p.kind,home:home}));}))]));
});



var dock=rows.length?h('div','mg-pc-dock',{'aria-live':'polite'}):null;
if(dock){
if(!rows.some(function(r){return r.id===sui.pick;}))sui.pick=rows[0].id;
later(function(){if(dockOn(dock))playerCard(sui.pick,{actions:contractActions(m,p,sui.pick)});},0);
}
return panel({title:'SQUAD',cls:'mg-panel--squad panel--wide'+(dock?' mg-panel--dock':''),sub:[viewSeg],cols:{a:side,b:lists},dock:dock,scrollKey:'squad-'+p.ref});
};

function dockOn(el){
if(!el|| !document.body.contains(el)||S.sheet||S.screen!=='squad')return false;
try{return window.getComputedStyle(el).display!=='none';}catch(e){return false;}
}
function curDock(){
var el=S.screenEl&&S.screenEl.querySelector?S.screenEl.querySelector('.mg-pc-dock'):null;
return dockOn(el)?el:null;
}


function seasonOf(m,p){var L=M()&&M().legacy;return p&&L&&typeof L.season==='function'?safe(function(){return L.season(m,p.ref);},null):null;}
function seasonTable(key,cols,rows){
var head=h('div','mgs-row mgs-row--head',{'aria-hidden':'true'},[h('span','mgs-n',{text:cols[0]})].concat(cols.slice(1).map(function(c){return h('span','mgs-c',{text:c[0]});})));

var seen={};
rows.forEach(function(r){var k=upper(initialName(r));seen[k]=(seen[k]||0)+1;});
return fitNames(h('div','mgs-table mgs-table--'+key,{style:{'--cols':String(cols.length-1)}},[head].concat(rows.map(function(r){
return K.tap('mgs-row',{'data-fid':'ss-'+key+'-'+r.id,'aria-label':r.name+': '+cols.slice(1).map(function(c){return c[0]+' '+c[1](r);}).join(', ')},
[h('span','mgs-n',null,rowName(r,'',null,seen[upper(initialName(r))]>1))].concat(cols.slice(1).map(function(c){return h('span','mgs-c num',{text:c[1](r)});})),function(){playerCard(r.id);});
}))));
}

function seasonBody(m,p){
var V=seasonOf(m,p),bat=V?arr(V.bat).filter(function(r){return num(r.inns,0)>0;}):[],bowl=V?arr(V.bowl).filter(function(r){return parseFloat(r.overs)>0;}):[];
if(!V|| !num(V.matches,0)||(!bat.length&& !bowl.length))return{a:[],b:[K.empty('Nothing yet this season.','list')]};
var d1=function(v){return isNum(v)?(Math.round(v*10)/10).toFixed(1):'\u2013';};
return{a:[
h('div','mg-sumstrip mg-sumstrip--3',null,[kv('SEASON',String(V.season)),kv('MATCHES',String(V.matches)),kv('PLAYERS',String(Math.max(bat.length,bowl.length)))]),
bat.length?card('BATTING',h('span','num',{text:String(bat.length)}),[seasonTable('bat',['BATTER',['INNS',function(r){return String(r.inns);}],['RUNS',function(r){return String(r.runs);}],
['AVG',function(r){return d1(r.avg);}],['SR',function(r){return isNum(r.sr)?String(Math.round(r.sr)):'\u2013';}],['HS',function(r){return String(num(r.hs,0));}]],bat)]):null
],b:[
bowl.length?card('BOWLING',h('span','num',{text:String(bowl.length)}),[seasonTable('bowl',['BOWLER',['O',function(r){return String(r.overs);}],['WKTS',function(r){return String(r.wkts);}],
['ECON',function(r){return isNum(r.econ)?Number(r.econ).toFixed(2):'\u2013';}],['BEST',function(r){return r.best||'\u2013';}]],bowl)]):null,
note('The season so far, his matches only. A tap opens a player\'s card: his whole career is on it.','mg-note--quiet')
]};
}

function seasonLine(m,id){
var V=seasonOf(m,curPost(m,{}));
if(!V)return null;
var b=arr(V.bat).filter(function(r){return r.id===id;})[0],w=arr(V.bowl).filter(function(r){return r.id===id;})[0],bits=[];
if(b&&num(b.inns,0)){bits.push(b.inns+' INNS',b.runs+' RUNS');if(isNum(b.avg))bits.push('AVG '+(Math.round(b.avg*10)/10));}
if(w&&parseFloat(w.overs)>0){bits.push(num(w.wkts,0)+' '+plural(num(w.wkts,0),'WKT'));if(isNum(w.econ))bits.push('ECON '+Number(w.econ).toFixed(2));}
return bits.length?h('p','mg-pc-season num',null,[h('b',null,{text:'THIS SEASON'}),h('span',null,{text:marks(' · '+bits.join(' · '))})]):null;
}

function cardFmt(m){
var p=curPost(m,{}),sm=safe(function(){return M().summary(m);},null),nx=sm&&sm.next&&sm.next.kind!=='auction'?sm.next:null,fk=nx?nx.formatKey||nx.format:null;
if(!fk)safe(function(){return M().fixtures(m,{mine:true});},[]).forEach(function(f){if(f.result)fk=f.formatKey||f.format||fk;});
var nat=p&&p.kind==='national';
return fk==='TEST'||fk==='FC'?(nat?'Test':'FC'):fk==='ODI'?'ODI':fk==='T20'?(nat?'T20I':'T20'):null;
}
var RAT_BAT=[['timing','TIMING'],['power','POWER'],['placement','PLACEMENT'],['vsPace','V PACE'],['vsSpin','V SPIN'],['temperament','NERVE']];
var RAT_BOWL=[['accuracy','ACCURACY'],['pace','PACE'],['movement','MOVEMENT'],['variation','VARIATION'],['stamina','STAMINA'],['catching','CATCHING']];
function ratBars(R,list){
return h('ul','mg-rats',null,list.map(function(x){
var v=Math.round(num(R&&R[x[0]],0));
return h('li','mg-rat mg-rat--'+tier(v),null,[h('small',null,{text:x[1]}),h('span','mg-rat-bar',null,h('i',null,{style:{width:clamp(v,0,99)+'%'}})),h('b','num',{text:String(v)})]);
}));
}
var STAT_FMTS=[['T20','T20'],['FC','FIRST-CLASS'],['T20I','T20I'],['ODI','ODI'],['Test','TEST']];
function statGrid(s){
if(!s)return note('No numbers in this format yet.');
var bat=[['M',s.m],['RUNS',fmtInt(s.runs)],['AVG',isNum(s.avg)?s.avg.toFixed(1):'\u2014'],['SR',isNum(s.sr)?s.sr.toFixed(0):'\u2014'],['HS',num(s.inns,0)?s.hs+(s.hsNotOut?'*':''):'\u2014'],['50 / 100',num(s.fifties,0)+' / '+num(s.hundreds,0)]];
var bowl=[['WKTS',num(s.wkts,0)],['ECON',isNum(s.econ)?s.econ.toFixed(2):'\u2014'],['AVG',isNum(s.bAvg)?s.bAvg.toFixed(1):'\u2014'],['BEST',s.best||'\u2014']];
return h('div','mg-stats',null,[
h('div','mg-statrow',null,bat.map(function(x){return h('span','mg-stat',null,[h('small',null,{text:x[0]}),h('b','num',{text:String(x[1])})]);})),
num(s.bBalls,0)?h('div','mg-statrow',null,bowl.map(function(x){return h('span','mg-stat',null,[h('small',null,{text:x[0]}),h('b','num',{text:String(x[1])})]);})):null
]);
}



function productOf(m,id){
var D=M()&&M().dynasty,hit=null;
if(!m|| !D||typeof D.products!=='function')return null;
safe(function(){return D.products(m);},[]).forEach(function(pr){if(pr.id===id)hit=pr;});
return hit;
}
function playerCard(id,opts){
opts=opts||{};
var m=mgr();
var P=m?safe(function(){return M().player(m,id);},null):null;
if(!P|| !P.view){toast({text:'No card for that player.'});return;}
var v=P.view,row=P.row||{},ui={};
var fmts=STAT_FMTS.filter(function(x){return P.stats&&P.stats[x[0]];});

var want=cardFmt(m);
ui.fmt=fmts.some(function(x){return x[0]===want;})?want:fmts.length?fmts[0][0]:'T20';
var seasonP=seasonLine(m,id);

var planRow=null,Dy=M()&&M().dynasty;
if(Dy&&typeof Dy.plans==='function'&&typeof Dy.trainOptions==='function'&&MUI.trainSheet){
var pr=null;
arr(safe(function(){return Dy.plans(m);},{}).players).forEach(function(x){if(x.id===id)pr=x;});
if(pr){
var prow={id:pr.id,name:pr.name,plan:{set:pr.set,track:pr.track,trackName:pr.trackName,focus:pr.focus,focusName:pr.focusName}};
planRow=h('div','mg-pc-plan',null,[h('small',null,{text:'TRAINING'}),MUI.planChip?MUI.planChip(prow.plan):h('b',null,{text:upper(pr.focusName||'')}),
K.btn('btn-secondary btn-sm','CHANGE',function(){closeSheet(true);MUI.trainSheet(prow,function(){playerCard(id,opts);});},{fid:'pc-plan'})]);
}
}
var nat=PD().nation?PD().nation(v.nation):null,kit=(nat&&nat.kit)||{};
var face=h('div','pui-prof-face mg-face',{style:{'--kit':kit.shirt||'#1E3563','--kit2':kit.accent||'#3FD0E8'}},K.lazyPortrait(v.look,K.kitOf(nat||null),'mg-face-img'));
var tags=[];
if(v.keeper)tags.push(pill(h('b',null,{text:'KEEPER'})));
if(v.star)tags.push(pill(h('b',null,{text:'STAR'}),'mg-pill--gold'));
if(v.squad)tags.push(pill([icon('cap'),h('b',null,{text:'NATIONAL SQUAD'})]));
if(v.franchiseName)tags.push(pill([icon('gavel'),h('b',null,{text:upper(v.franchiseName)})]));

var prod=productOf(mgr(),id);
if(prod)tags.push(pill([icon('academy'),h('b',null,{text:'ACADEMY PRODUCT'+(prod.fromName?' · '+upper(prod.fromName):'')})],'mg-pill--acad'));
if(TC.ManagerRetireUI){var rmg=TC.ManagerRetireUI.cardTag(mgr(),id,pill);if(rmg)tags.push(rmg);}
if(typeof MUI.cardTags==='function')safe(function(){MUI.cardTags(v,row,tags);return true;},null);
var c=row.contract,contract=null;
if(c)contract=h('p','mg-pc-contract num',{text:marks(c.auction?'AUCTION PRICE '+c.wageText+' A SEASON · TO SEASON '+c.until:'CONTRACT TO SEASON '+c.until+' · '+c.wageText+' A SEASON'+(c.release?' · MARKED FOR RELEASE':''))});
var acts=typeof opts.actions==='function'?opts.actions(v,row):opts.actions;
var paint=function(){

var box=h('div','mg-pc mg-pc--'+tier(num(v.worth||row.ovr,0))+' mg-pc--'+roleKey(v),{style:{'--kit':kit.shirt||'#1E3563','--kit2':kit.accent||'#3FD0E8'}});
append(box,[
h('div','pui-prof-head mg-pc-head',null,[face,h('div','mg-pc-id',null,[
h('b','tc-fit mg-pc-name',null,nameEl('span',null,upper(v.name))),
h('small',null,{text:marks((v.keeper?'KEEPER · ':'')+roleOf(v.role).name+(v.role!=='batter'?' · '+styleWord(v):'')+' · '+(v.bat==='L'?'LEFT-HANDED':'RIGHT-HANDED'))}),
h('span','mg-pc-nat',null,[flag(v.nation,'mg-pc-flag'),h('span',null,{text:upper(nationName(v.nation))+' · AGE '+v.age})]),
h('span','mg-pc-row',null,[ovrBox(v.worth||row.ovr,'mg-pc-ovr'),roleBadge(v),row.scout&&MUI.starRange?MUI.starRange(row.scout):starsEl(row.stars||0),row.scout&&MUI.knowChip?MUI.knowChip(row.scout.confidence):null,formChip(v.form)])
])]),
tags.length?h('div','mg-pc-tags',null,tags):null,
contract,

row.injury?h('p','mg-pc-inj',null,[icon('plus','mg-inj-ic'),h('span',null,{text:marks(upper(row.injury.word)+' · '+(row.injury.bat?'CAN BAT, NOT BOWL · ':'OUT · ')+
row.injury.n+' MORE '+(row.injury.n===1?'MATCH':'MATCHES'))})]):null,

moodBlock(mgr(),row,id),
h('div','mg-pc-rats',null,[h('div',null,[h('h4','mg-pc-h',{text:'BATTING'}),ratBars(v.ratings,RAT_BAT)]),h('div',null,[h('h4','mg-pc-h',{text:'BOWLING · FIELD'}),ratBars(v.ratings,RAT_BOWL)])]),
seasonP,
planRow,
fmts.length?h('div','mg-pc-statsbox',null,[K.chipRow(fmts.map(function(x){return{id:x[0],label:x[1]};}),ui.fmt,function(f){ui.fmt=f;paintInto();},'Stats format'),statGrid(P.stats[ui.fmt])])
:note('No numbers yet.'),
acts&&acts.length?h('div','mg-pc-acts',null,acts):null
]);
return box;
};
var holder=h('div','mg-pc-holder');

var paintInto=function(){if(holder.firstChild)holder.classList.add('is-again');holder.innerHTML='';holder.appendChild(paint());};
paintInto();

var dock=curDock();
if(dock){
var sui=S.ui.squad||(S.ui.squad={view:'list'});
sui.pick=id;
dock.innerHTML='';
dock.setAttribute('aria-label',v.name);
dock.appendChild(holder);
dock.scrollTop=0;
[].forEach.call(S.screenEl.querySelectorAll('.mg-prow'),function(r){toggle(r,'is-picked',r.getAttribute('data-fid')==='p-'+id);});
return;
}
sheet(holder,{label:v.name,key:'pc',cls:'mg-sheet--pc',onClose:opts.onClose});
}

function contractActions(m,p,id){
return function(v,row){
if(!p||p.kind!=='domestic'|| !row.contract)return[];
var marked= !!row.contract.release;

var more=typeof MUI.cardActs==='function'?safe(function(){return MUI.cardActs(m,p,id,v,row);},null):null;
if(more&&more.only)return more.only;
return arr(more).concat([
K.btn('btn-secondary btn-sm',marked?pronW('KEEP {HIM}',v):'MARK FOR RELEASE',function(){
var r=safe(function(){return M().setContract(m,id,marked?'renew':'release');},{error:'player'});
if(r&&r.ok){dirty();toast({text:pronW(marked?'{He} stays.':'Marked. {He} goes when {his} contract ends at the season\'s close.',v)});}
closeSheet(true);refresh();
},{fid:'pc-mark'}),
holdBtn('btn-ghost btn-sm mg-release','RELEASE NOW',function(){closeSheet(true);act('release',id);},{fid:'pc-release',hint:'HOLD TO RELEASE',busy:'RELEASING\u2026',label:'Release now'})
]);
};
}




function rolesFor(m,p,fk,ids,squad){
if(typeof M().xiRoles==='function'){var r=safe(function(){return M().xiRoles(m,p.ref,fk);},null);if(r)return r;}
var by={};
squad.forEach(function(s){by[s.id]=s;});
var keeper=null;
ids.forEach(function(id){if(!keeper&&by[id]&&by[id].keeper)keeper=id;});
if(!keeper)keeper=ids[Math.min(4,ids.length-1)];
var cap=null,cs= -1;
ids.forEach(function(id){var s=by[id];if(!s||id===keeper)return;var sc=s.ovr+(s.age>28?3:0)+(s.star?4:0);if(sc>cs){cs=sc;cap=id;}});
var tw=null,ts= -1;
squad.forEach(function(s){if(ids.indexOf(s.id)>=0)return;var sc=s.ovr+0.1*(num(s.form,50)-50);if(sc>ts){ts=sc;tw=s.id;}});
return{keeper:keeper,captain:cap,twelfth:tw,set:{},derived:true};
}
function aggSheet(m,p,kind,id,name){
var aggWho=safe(function(){return TC.World.player(id);},null)||name||null;
var t=safe(function(){return M().tactics(m,p.ref);},null)||{bat:{def:0,ids:{}},bowl:{def:0,ids:{}}};
var side=t[kind]||{def:0,ids:{}},own=hasOwn.call(side.ids||{},id),cur=own?side.ids[id]:side.def;
var opts=[-2,-1,0,1,2].map(function(l){
var on=own&&l===cur;
return K.tap('mg-aggopt mg-aggopt--'+AGG_CLS[l+2]+(on?' is-on':''),{'aria-pressed':on?'true':'false','data-fid':'agg-'+l},[
aggChip(l),h('span',null,[h('b',null,{text:aggLabel(l)}),h('small',null,{text:aggNote(kind,l)})])
],function(){
var r=safe(function(){return M().setTactic(m,p.ref,kind+'.'+id,l);},{error:'x'});
if(r&&r.ok)dirty();
closeSheet(true);refresh();
});
});
var def=K.tap('mg-aggopt mg-aggopt--default'+(!own?' is-on':''),{'aria-pressed': !own?'true':'false','data-fid':'agg-def'},[
aggChip(side.def),h('span',null,[h('b',null,{text:'THE SIDE\'S DEFAULT'}),h('small',null,{text:'Whatever the tactics say for everyone: '+aggLabel(side.def).toLowerCase()+'.'})])
],function(){
var r=safe(function(){return M().setTactic(m,p.ref,kind+'.'+id,null);},{error:'x'});
if(r&&r.ok)dirty();
closeSheet(true);refresh();
});
sheet(h('div','mg-aggsheet',null,[sheetTitle(pronW(kind==='bowl'?'{HIS} BOWLING':'{HIS} BATTING',aggWho),name?upper(name)+pronW(': where {he} starts every match. In the middle you can move {him} ball by ball.',aggWho):''),
h('div','mg-aggopts',null,[def].concat(opts))]),{label:'Aggression',key:'agg',cls:'mg-sheet--narrow'});
}
function roleSheet(m,p,fk,ids,key,roles,squad){
var by={};
squad.forEach(function(s){by[s.id]=s;});
var cand=key==='twelfth'?squad.filter(function(s){return ids.indexOf(s.id)<0;}):ids.map(function(id){return by[id];}).filter(Boolean);
var title=key==='keeper'?'THE GLOVES':key==='captain'?'THE ARMBAND':'THE 12TH MAN';
var sub=key==='keeper'?'Who keeps wicket. A batter can. He will mention it.':key==='captain'?'Who tosses, talks to the umpires and gets the blame.':'He comes in first if anyone drops out. He also does the drinks.';
var pick=function(id){
var o={};o[key]=id;
var r=safe(function(){return M().setXI(m,p.ref,fk,ids,o);},{error:'x'});
if(r&&r.ok)dirty();else toast({text:(r&&r.errors&&r.errors[0]&&r.errors[0].text)||'Couldn\u2019t complete that.'});
closeSheet(true);refresh();
};
sheet(h('div','mg-rolesheet',null,[sheetTitle(title,sub),
h('ol','mg-rows',null,[h('li',null,K.tap('mg-row mg-rolepick'+(!roles.set|| !roles.set[key]?' is-on':''),{'data-fid':'role-auto'},[h('b',null,{text:'THE ASSISTANT\'S PICK'})],function(){pick(null);}))].concat(cand.map(function(s){
return h('li',null,K.tap('mg-row mg-rolepick'+(roles[key]===s.id&&roles.set&&roles.set[key]?' is-on':''),{'data-fid':'role-'+s.id},[ovrBox(s.ovr),h('b','tc-fit',null,nameEl('span',null,upper(s.name))),h('small',null,{text:roleAb(s)})],function(){pick(s.id);}));
})))]),{label:title,key:'role',cls:'mg-sheet--narrow'});
}
BUILDERS.selection=function(d){
var m=mgr(),p=curPost(m,d);
if(!p)return panel({title:'SELECTION',body:[K.empty('No side to pick.','clipboard')]});
var fks=fkList(m,p),ui=S.ui.sel||(S.ui.sel={});
if(d.fk&&fks.indexOf(d.fk)>=0&& !d.__fkSet){ui.fk=d.fk;d.__fkSet=true;}
if(fks.indexOf(ui.fk)<0)ui.fk=fks[0];
var fk=ui.fk,squad=safe(function(){return M().squad(m,p.ref);},[]),by={};
squad.forEach(function(s){by[s.id]=s;});
var ids=safe(function(){return M().xi(m,p.ref,fk);},[]).filter(function(id){return by[id];});
var tac=safe(function(){return M().tactics(m,p.ref);},null)||{bat:{def:0,ids:{}}};
var roles=rolesFor(m,p,fk,ids,squad),canRoles=typeof M().xiRoles==='function';
var check=safe(function(){return M().checkXI(m,p.ref,fk,ids);},{ok:true,errors:[],warnings:[]});

var hand=safe(function(){return typeof M().assistDiff==='function'?M().assistDiff(m,p.ref,fk,ids):[];},[])||[],handIn={},handOut={};
hand.forEach(function(x){handIn[x.id]=1;if(x.out)handOut[x.out]=1;});
var picked=ui.pick&&(ids.indexOf(ui.pick)>=0||by[ui.pick])?ui.pick:null;
var apply=function(next){
var r=safe(function(){return M().setXI(m,p.ref,fk,next);},{error:'x'});
ui.pick=null;
if(r&&r.ok){dirty();sfx('ui_toggle');}else toast({text:(r&&r.errors&&r.errors[0]&&r.errors[0].text)||'That XI doesn\u2019t add up.'});
refresh();
};
var tapRow=function(id){
if(!picked){ui.pick=id;refresh();return;}
if(picked===id){ui.pick=null;refresh();return;}
var a=ids.indexOf(picked),b=ids.indexOf(id),next=ids.slice();
if(a>=0&&b>=0){next[a]=id;next[b]=picked;apply(next);return;}
if(a>=0&&b<0){next[a]=id;apply(next);return;}
if(a<0&&b>=0){next[b]=picked;apply(next);return;}
ui.pick=id;refresh();
};
var xiRows=ids.map(function(id,i){
var s=by[id],own=hasOwn.call((tac.bat&&tac.bat.ids)||{},id),lv=own?tac.bat.ids[id]:num(tac.bat&&tac.bat.def,0);
var marks2=roleRest(s);
if(id===roles.keeper&& !s.keeper)marks2.push('KEEPS');
if(arr(s.quit).indexOf(fk)>=0)marks2.push('RETIRED FROM '+(FK_WORD[fk]==='TEST'?'TESTS':FK_WORD[fk]+'s'));
if(handOut[id])marks2.push('HE WOULD REST HIM');

return h('li','mg-xirow mg-xirow--2l'+(picked===id?' is-picked':''),null,[
K.tap('mg-row mg-xiplayer',{'data-fid':'xi-'+id,'aria-pressed':picked===id?'true':'false','aria-label':(i+1)+'. '+s.name+(picked?', tap to swap':', tap to move')},[
h('span','mg-prow-txt',null,[rowName(s,id===roles.captain?' (c)':''),

h('small','mg-prow-m',null,[h('b','mg-xi-n num',{text:String(i+1)}),id===roles.keeper?icon('gloves','mg-gl'):null,roleBadge(s),marks2.length?h('span','mg-xi-role',{text:marks(marks2.join(' · '))}):null,
s.injury?injTag(s):formChip(s.form,'mg-xi-form')])]),
ovrBox(s.ovr,'mg-xi-ovr')
],function(){tapRow(id);}),
K.tap('mg-aggbtn',{'data-fid':'xi-agg-'+id,'aria-label':s.name+': batting '+aggLabel(lv).toLowerCase()+'. Change.'},[aggChip(lv,own)],function(){aggSheet(m,p,'bat',id,s.name);})
]);
});
var bench=squad.filter(function(s){return ids.indexOf(s.id)<0;});
var benchRows=bench.map(function(s){
return h('li','mg-xirow mg-xirow--2l mg-benchrow'+(picked===s.id?' is-picked':''),null,K.tap('mg-row mg-xiplayer',{'data-fid':'bench-'+s.id,'aria-pressed':picked===s.id?'true':'false','aria-label':s.name+', on the bench'},[
h('span','mg-prow-txt',null,[rowName(s),h('small','mg-prow-m',null,[h('b','mg-xi-n mg-xi-n--b num',{text:s.id===roles.twelfth?'12':'\u2013'}),
roleBadge(s),h('span','mg-xi-role',{text:marks(roleRest(s).concat([String(s.age)]).join(' · ')+(s.id===roles.twelfth?' · 12TH MAN':'')+(handIn[s.id]?' · HE WOULD PICK HIM':'')+(arr(s.quit).indexOf(fk)>=0?' · RETIRED FROM '+(FK_WORD[fk]==='TEST'?'TESTS':FK_WORD[fk]+'s'):''))}),
s.injury?injTag(s):formChip(s.form,'mg-xi-form')])]),
ovrBox(s.ovr,'mg-xi-ovr')
],function(){tapRow(s.id);}));
});
var notes=check.errors.concat(check.warnings).concat(hand.map(function(x){return{text:x.text};}));
var noteBox=card('THE ASSISTANT\'S NOTES',null,[notes.length?h('ul','mg-notes',null,notes.map(function(n){return h('li',check.errors.indexOf(n)>=0?'is-err':'',{text:n.text});}))
:note(MD().ASSISTANT&&MD().ASSISTANT.ok||'No notes.','mg-note--ok')],'mg-card--notes');
var roleRow=h('div','mg-roles',null,[['keeper','gloves','GLOVES'],['captain','armband','ARMBAND'],['twelfth','drinks','12TH MAN']].map(function(x){
var s=by[roles[x[0]]],content=[icon(x[1]),h('span',null,[h('small',null,{text:x[2]}),s?fitName('mg-rolebtn-n',upper(s.short||s.name)):h('b',null,{text:'\u2014'})])];
return canRoles?K.tap('mg-rolebtn',{'data-fid':'role-'+x[0],'aria-label':x[2]+': '+(s?s.name:'none')+'. Change.'},content,function(){roleSheet(m,p,fk,ids,x[0],roles,squad);})
:h('div','mg-rolebtn is-static',null,content);
}));

var side=[
postChips(m,p),
note(picked?'Now tap where he goes: a place in the order, or a man on the bench to swap with.':'Tap a player, then another, to swap them. The order is the batting order. The chip is how he bats.',picked?'mg-note--live':''),
roleRow
];
var lists=[
card('THE XI · '+FK_WORD[fk],h('span','num',{text:'11'}),[fitNames(h('ol','mg-rows mg-xi',null,xiRows))]),
noteBox,
bench.length?card('THE BENCH',h('span','num',{text:String(bench.length)}),[fitNames(h('ol','mg-rows',null,benchRows))]):null
];
var sub=fks.length>1?K.segmented(fks.map(function(f){return{id:f,label:FK_WORD[f]};}),fk,function(f){ui.fk=f;ui.pick=null;refresh();},'Format','pui-tabs'):null;
var foot=[
K.btn('btn-secondary',[icon('dice'),h('span',null,{text:'PICK FOR ME'})],function(){
var auto=safe(function(){return M().autoXI(m,p.ref,fk);},null);
if(auto)apply(auto);
toast({text:'The assistant picked it. In pencil, so you can change it.'});
},{fid:'sel-auto'}),
primary(K.btn('btn-primary',[h('span',null,{text:'DONE'}),icon('check')],function(){back();},{fid:'sel-done'}))
];
var scr=panel({title:'SELECTION',cls:'mg-panel--sel panel--wide',sub:sub,cols:{a:side,b:lists},foot:foot,scrollKey:'sel-'+p.ref+'-'+fk});
scr.__back=function(){if(ui.pick){ui.pick=null;refresh();return true;}return false;};
return scr;
};


var FIELD_PHASES=[{id:'pp',label:'POWERPLAY'},{id:'middle',label:'MIDDLE'},{id:'death',label:'DEATH'},{id:'test',label:'LONG FORM'}];
var POS_LABEL={slip2:'SECOND SLIP',gully:'GULLY',shortLeg:'SHORT LEG',thirdMan:'THIRD MAN',fineLeg:'FINE LEG',deepSquareLeg:'DEEP SQ LEG',
deepMidwicket:'DEEP MIDWKT',longOn:'LONG-ON',longOff:'LONG-OFF',deepCover:'DEEP COVER',deepPoint:'DEEP POINT'};

function fieldSvg(preset,tweaks,own){
var Fi=TC.Fielding,C=TC.Config,P=Fi&&Fi.PRESETS&&Fi.PRESETS[preset];
var pts=P?P.map(function(f){return{id:f.id,x:f.x,z:f.z};}):[];

if(Array.isArray(own)&&own.length===9){pts=own.map(function(q){return{id:'own',x:q[0],z:q[1]};});tweaks=[];}
var POS=Fi&&Fi.POSITIONS;
(tweaks||[]).forEach(function(id){
if(!POS|| !POS[id]||pts.some(function(f){return f.id===id;}))return;
var spot=POS[id](),best= -1,bd=1e9;
pts.forEach(function(f,i){if(f.tw||f.id==='slip')return;var dd=Math.pow(f.x-spot.x,2)+Math.pow(f.z-spot.z,2);if(dd<bd){bd=dd;best=i;}});
if(best>=0)pts[best]={id:id,x:spot.x,z:spot.z,tw:true};
});
var R=C&&C.BOUNDARY_RADIUS?C.BOUNDARY_RADIUS:65,S0=C&&C.POS&&C.POS.STRIKER?C.POS.STRIKER:{x:0,z:10};

if(TC.FieldPlot&&TC.Util){
try{return TC.FieldPlot.svg({striker:S0,bat:'R',type:'pace',fielders:pts.map(function(f){return{id:f.id,label:f.id,x:f.x,z:f.z,out:TC.Util.outsideRing(f.x,f.z),moved: !!f.tw};})},{compact:true,cls:'pw-field',aria:'The field'}).outerHTML;}catch(eF){}
}
var sc=92/R;
var X=function(x){return(100+x*sc).toFixed(1);},Y=function(z){return(100-z*sc).toFixed(1);};
var dots=pts.map(function(f){return'<circle cx="'+X(f.x)+'" cy="'+Y(f.z)+'" r="'+(f.tw?6:5)+'" class="pw-fd'+(f.tw?' is-tw':'')+'"/>';}).join('');
return'<svg viewBox="0 0 200 200" class="pw-field mg-field" aria-hidden="true"><circle cx="100" cy="100" r="96" class="pw-field-grass"/><circle cx="100" cy="100" r="44" class="pw-field-ring"/>'+
'<rect x="96" y="'+Y(11)+'" width="8" height="'+(22*sc).toFixed(1)+'" class="pw-field-pitch"/>'+
'<circle cx="'+X(S0.x)+'" cy="'+Y(S0.z)+'" r="3.4" class="pw-field-bat"/>'+dots+'</svg>';
}


function bookEditor(m,p,ph,phWord,phRule,shown,ownF,fks){
var FE=TC.ManagerFieldUI,MFx=TC.ManagerFields;
if(!FE|| !MFx)return;
var start=ownF?MFx.unpack(ownF.p):MFx.bookField(shown,'medium',phRule?phRule.maxOut:null);
if(!start||start.length!==9)return;


var FCx=TC.FieldControl,my=FCx&&typeof FCx.my==='function'?FCx.my():null;
var list=function(){
var out=(safe(function(){return M().fields(m);},[])||[]).slice();
if(my)safe(function(){
my.sheet({type:'medium',rule:phRule,close:false}).forEach(function(x){
if(out.some(function(c){return c.name===x.name||FCx.same({p:c.p},{p:x.raw});}))return;
out.push({id:'dev:'+x.id,name:x.name,p:x.p,line:x.line,dev:true});
});
},null);
return out;
};
FE.open({
title:'SET FIELD',sub:'YOUR BOOK · THE '+phWord,rule:phRule,type:'pace',typePick:true,
field:start,name:ownF?ownF.name:null,savedId:ownF?ownF.id:null,presetId:ownF?null:shown,presetLabel:ownF?null:TC.Fielding.nameOf(shown)||null,test:ph==='test',
saved:list(),useLabel:'SAVE AND USE',
onSave:function(o){var r=safe(function(){return M().saveField(m,{name:o.name,p:o.p,rule:phRule});},{error:'x',text:'That did not save.'});if(r&&r.ok){dirty();if(my)safe(function(){my.keep({name:o.name,p:o.p});},null);}return r;},
reload:function(){return{saved:list()};},
onUse:function(id){var r=safe(function(){return M().setTactic(m,p.ref,'fields.'+ph,id);},null);if(r&&r.ok)dirty();else if(r&&r.text)toast({text:r.text});},
onDelete:function(id){
if(String(id).indexOf('dev:')===0)return my?my.remove(String(id).slice(4)):{error:'x'};
var gone=list().filter(function(c){return c.id===id;})[0];
var r=safe(function(){return M().deleteField(m,id);},{error:'x'});
if(r&&r.ok){dirty();if(my&&gone)safe(function(){my.drop({name:gone.name,p:gone.p});},null);}
return r;
},
onClose:function(){refresh();}
});
}
function bookRow(title,items,value,onPick,noteText,key){
return h('div','mg-bookrow',null,[h('small','mg-bookrow-l',{text:title}),
K.segmented(items.map(function(x){return{id:x[0],label:x[1]};}),value,onPick,'Book '+(key||title),'mg-bookseg'),
noteText?h('p','pui-fine mg-fine',{text:noteText}):null]);
}


function fieldPhasesFor(fks){
fks=Array.isArray(fks)?fks:[];
var long=fks.indexOf('FC')>=0||fks.indexOf('TEST')>=0,limited=fks.indexOf('T20')>=0||fks.indexOf('ODI')>=0||fks.indexOf('T10')>=0;
var out=FIELD_PHASES.filter(function(x){return x.id==='test'?long:limited;});
return out.length?out:FIELD_PHASES.filter(function(x){return x.id!=='test';});
}
BUILDERS.tactics=function(d){
var m=mgr(),p=curPost(m,d);
if(!p)return panel({title:'TACTICS',body:[K.empty('No side yet.','clipboard')]});
var t=safe(function(){return M().tactics(m,p.ref);},null);
if(!t)return panel({title:'TACTICS',body:[K.empty('Something went wrong opening this screen. Go back and try again.','clipboard')]});
var plan=t.plan,fks=fkList(m,p),ui=S.ui.tac||(S.ui.tac={phase:'pp'});
var long=fks.indexOf('FC')>=0||fks.indexOf('TEST')>=0,limited=fks.indexOf('T20')>=0||fks.indexOf('ODI')>=0||fks.indexOf('T10')>=0;
var phases=fieldPhasesFor(fks);
if(!phases.some(function(x){return x.id===ui.phase;}))ui.phase=phases[0].id;
var set=function(path,value){
var r=safe(function(){return M().setTactic(m,p.ref,path,value);},{error:'x'});
if(r&&r.ok){dirty();sfx('ui_toggle');}else toast({text:'Couldn\u2019t save that. Try again.'});
refresh();
};
var T3=[['auto','AUTO'],['bat','BAT'],['bowl','BOWL']];
var tossKey=function(fk){return fk==='FC'?'TEST':fk;};

var body=[postChips(m,p),note('The captain\'s book: what the side does without you shouting. AUTO is the assistant\'s call at the time.')];
body.push(card('THE TOSS',null,fks.map(function(fk){return bookRow('WIN IT IN A '+FK_WORD[fk],T3,plan.toss[tossKey(fk)]||'auto',function(v){set('plan.toss.'+tossKey(fk),v);},null,'toss-'+fk);})));

var ph=ui.phase,presets=(ph==='test'?['auto','test','test_old','attacking','defensive']:['auto','attacking','standard','defensive'])
.map(function(k){return[k,k==='auto'?'AUTO':TC.Fielding.nameOf(k)];});
var cur=plan.field[ph]||'auto',shown=cur!=='auto'?cur:ph==='pp'?'attacking':ph==='death'?'defensive':ph==='test'?'test':'standard';
var Cp=TC.ProCaptain,subs=(Cp&&Cp.FIELD_SUB)||{};
var tweaks=plan.field.tweak||[];

var MFx=TC.ManagerFields,myF=safe(function(){return M().fields(m);},[])||[],ownId=t.fields&&t.fields[ph]?t.fields[ph]:null;
var ownF=myF.filter(function(x){return x.id===ownId;})[0]||null,phRule=MFx?MFx.rule({phase:ph,formats:fks}):null;
var phWord=(phases.filter(function(x){return x.id===ph;})[0]||{label:ph}).label;
body.push(card('THE FIELD',null,[
phases.length>1?K.chipRow(phases,ph,function(id){ui.phase=id;refresh();},'Field phase'):null,
h('div','pw-field-wrap mg-field-wrap',null,[h('span','pw-field-svg',{html:fieldSvg(shown,tweaks,ownF?ownF.p:null)}),h('div','pw-field-side',null,[
K.segmented(presets.map(function(x){return{id:x[0],label:x[1]};}),ownF?null:cur,function(v){
if(ownF)safe(function(){return M().setTactic(m,p.ref,'fields.'+ph,null);});
set('plan.field.'+ph,v);
},'Field '+ph,'pw-book-seg pw-book-seg--col mg-bookseg'),
h('p','pui-fine mg-fine',{text:ownF?'YOUR OWN: '+ownF.name+'. '+ownF.brief.charAt(0).toUpperCase()+ownF.brief.slice(1)+'.':cur==='auto'?'AUTO: set to suit the moment. Shown: the usual.':subs[cur]||''})])]),
myF.length?h('small','mg-bookrow-l',{text:'YOUR OWN FOR THE '+phWord}):null,
myF.length?h('div','pui-chips mg-myfields',{'data-scroll':'myfields'},myF.map(function(x){
var on=x.id===ownId,ck=MFx&&phRule?MFx.check(MFx.unpack(x.p),phRule):{ok:true,errors:[]};
var b=h('button','pui-chipbtn'+(on?' is-on':''),{type:'button','aria-pressed':on?'true':'false','data-fid':'myfield-'+x.id,disabled:ck.ok||on?null:'',
'aria-label':x.name+': '+x.brief+(ck.ok?'':'. '+ck.errors[0].text)},x.name);
b.addEventListener('click',function(ev){ev.stopPropagation();set('fields.'+ph,on?null:x.id);});
return b;
})):null,
myF.length&&phRule&&myF.some(function(x){return MFx&& !MFx.check(MFx.unpack(x.p),phRule).ok;})?note('Greyed: more men out than the '+phWord.toLowerCase()+' allows ('+phRule.maxOut+').'):null,
TC.ManagerFieldUI?K.btn('btn-secondary btn-block mg-edfield',[h('span',null,{text:'SET FIELD'})],function(){bookEditor(m,p,ph,phWord,phRule,shown,ownF,fks);},{fid:'tac-editfield'}):null,
h('small','mg-bookrow-l',{text:'TWO POSITIONS YOU ALWAYS WANT'}),
h('div','pui-chips mg-tweaks',{'data-scroll':'tweaks'},(Cp&&Cp.OPTIONS?Cp.OPTIONS.tweaks:Object.keys(POS_LABEL)).map(function(id){
var on=tweaks.indexOf(id)>=0;
var b=h('button','pui-chipbtn'+(on?' is-on':''),{type:'button','aria-pressed':on?'true':'false','data-fid':'tweak-'+id},POS_LABEL[id]||id);
b.addEventListener('click',function(ev){ev.stopPropagation();var l=tweaks.slice();if(on)l.splice(l.indexOf(id),1);else{l.push(id);if(l.length>2)l.shift();}set('plan.field.tweak',l);});
return b;
}))
]));

var lim=fks.filter(function(f){return f!=='FC'&&f!=='TEST';})[0]||fks[0];
var xi=safe(function(){return M().xi(m,p.ref,lim);},[]),squad=safe(function(){return M().squad(m,p.ref);},[]),by={};
squad.forEach(function(s){by[s.id]=s;});
var bowlers=xi.map(function(id){return by[id];}).filter(function(s){return s&&s.role!=='batter';});
var pickRow=function(title,path,list){
return h('div','mg-bookrow',null,[h('small','mg-bookrow-l',{text:title}),h('div','pui-chips mg-bowlchips',{'data-scroll':'chips-'+path},bowlers.map(function(s){
var on=list.indexOf(s.id)>=0;
var b=h('button','pui-chipbtn'+(on?' is-on':''),{type:'button','aria-pressed':on?'true':'false','data-fid':path+'-'+s.id},nameEl('span',null,upper(s.short||s.name)));
b.addEventListener('click',function(ev){ev.stopPropagation();var l=list.slice();if(on)l.splice(l.indexOf(s.id),1);else{l.push(s.id);if(l.length>2)l.shift();}set(path,l);});
return b;
}))]);
};
body.push(card('THE BOWLING',null,[
bowlers.length?pickRow('THE NEW BALL','plan.bowl.newBall',plan.bowl.newBall||[]):null,
bowlers.length&&limited?pickRow('AT THE DEATH','plan.bowl.death',plan.bowl.death||[]):null,
bookRow('THE SPINNERS',[['early','EARLY'],['auto','AUTO'],['late','LATE']],plan.bowl.spin||'auto',function(v){set('plan.bowl.spin',v);},null,'spin'),
note('Picked from the '+FK_WORD[lim]+' XI. The captain still finds the matchups: a spinner turning away from the bat, a batter\'s weaker suit.')
]));
if(long)body.push(card('THE LONG GAME',null,[
bookRow('DECLARATIONS',[['auto','AUTO'],['attacking','EARLY'],['safe','LATE']],plan.declare||'auto',function(v){set('plan.declare',v);},null,'declare'),
bookRow('THE FOLLOW-ON',[['auto','AUTO'],['enforce','ENFORCE'],['bat','BAT AGAIN']],plan.followOn||'auto',function(v){set('plan.followOn',v);},null,'followon')
]));
body.push(card('REVIEWS',null,[bookRow('WHEN TO REVIEW',[['auto','AUTO'],['bold','BOLD'],['careful','CAREFUL']],plan.review||'auto',function(v){set('plan.review',v);},null,'review')]));

var lv=[-2,-1,0,1,2].map(function(l){return[l,aggShort(l)];});
var bowlRows=bowlers.map(function(s){
var own=hasOwn.call(t.bowl.ids||{},s.id),l=own?t.bowl.ids[s.id]:t.bowl.def;
return h('li','mg-xirow',null,[h('span','mg-row mg-xiplayer is-static',null,[ovrBox(s.ovr,'mg-xi-ovr'),h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,nameEl('span',null,upper(s.name))),h('small','mg-prow-m',{text:marks(roleAb(s)+' · '+styleWord(s))})])]),
K.tap('mg-aggbtn',{'data-fid':'bowl-agg-'+s.id,'aria-label':s.name+': bowling '+aggLabel(l).toLowerCase()+'. Change.'},[aggChip(l,own)],function(){aggSheet(m,p,'bowl',s.id,s.name);})]);
});
body.push(card('THE SLIDERS',null,[
note('How the side plays when nobody says otherwise. A batter or bowler of your own setting keeps it.'),
bookRow('THE BATTING',lv,t.bat.def,function(v){set('bat.def',Number(v));},aggNote('bat',t.bat.def),'batdef'),
bookRow('THE BOWLING',lv,t.bowl.def,function(v){set('bowl.def',Number(v));},aggNote('bowl',t.bowl.def),'bowldef'),
bowlRows.length?h('ol','mg-rows',null,bowlRows):null
]));
var foot=[K.confirmBtn('btn-secondary','AUTO-CAPTAIN','TAP AGAIN: ALL AUTO',function(){
var paths=['plan.field.pp','plan.field.middle','plan.field.death','plan.field.test','plan.bowl.spin','plan.declare','plan.review','plan.followOn'];
['T20','ODI','TEST'].forEach(function(k){paths.push('plan.toss.'+k);});
paths.forEach(function(path){safe(function(){return M().setTactic(m,p.ref,path,'auto');});});
safe(function(){return M().setTactic(m,p.ref,'plan.field.tweak',[]);});
['pp','middle','death','test'].forEach(function(k){safe(function(){return M().setTactic(m,p.ref,'fields.'+k,null);});});
safe(function(){return M().setTactic(m,p.ref,'plan.bowl.newBall',[]);});
safe(function(){return M().setTactic(m,p.ref,'plan.bowl.death',[]);});
dirty();toast({text:'Back to AUTO.'});refresh();
},{fid:'tac-auto'}),primary(K.btn('btn-primary',[h('span',null,{text:'DONE'}),icon('check')],function(){back();},{fid:'tac-done'}))];
return panel({title:'TACTICS',cls:'mg-panel--tac panel--wide',cols:{a:body.slice(0,4),b:body.slice(4)},foot:foot,scrollKey:'tac-'+p.ref});
};


function compShort(c){
var id=c.compId||c.key;
var base={nt20:'T20',fc:'FOUR-DAY',odc:'ONE-DAY CUP',cce:'MONSOON CUP',ccw:'ATLANTIC CUP',tpl:'TPL',t20i:'T20I',odi:'ODIS',test:'TESTS',t20wc:'T20 CUP',odiwc:'WORLD CUP',champions:'CHAMPIONS',tcfinal:'TEST FINAL'}[id]||upper(c.name||id);
return c.div?base+' · DIV '+c.div:base;
}
BUILDERS.fixtures=function(d){
var m=mgr(),ui=S.ui.fx||(S.ui.fx={mine:true});
var list=safe(function(){return M().fixtures(m,{mine:ui.mine});},[]);
var comps={},myRefs={};
safe(function(){return M().competitions(m);},[]).forEach(function(c){comps[c.key]=c;});
postsOf(m).forEach(function(p){myRefs[p.ref]=1;});
var nextKey=S.ui.nextKey||null;
list.sort(function(a,b){return a.week-b.week;});
var weekOf=null;
var make=function(f){
var mineSide=myRefs[f.a]?f.a:myRefs[f.b]?f.b:null,opp=mineSide?(mineSide===f.a?f.b:f.a):null;
var res=f.result,w=null;
if(res&&mineSide)w=res.winner===mineSide?'W':res.winner?'L':res.drawn?'D':res.tied?'T':'NR';
var title=mineSide?'v '+upper(teamOf(opp).shortName||teamOf(opp).name):upper(teamOf(f.a).shortName||f.aName)+' v '+upper(teamOf(f.b).shortName||f.bName);
var c=comps[f.comp]||{key:f.comp};
var showWeek=f.week!==weekOf;
weekOf=f.week;
return h('li','mg-fx'+(f.key===nextKey?' is-next':'')+(res?' is-done':'')+(f.derby?' is-derby':''),null,[
h('span','mg-fx-w num'+(showWeek?'':' is-same'),{text:'W'+f.week}),
mineSide?crestOf(opp,'mg-fx-badge'):crestOf(f.a,'mg-fx-badge'),

h('span','mg-fx-txt',null,[h('b',null,{text:title}),h('small',null,{text:marks(compShort(c)+' · '+upper(f.stage||'')+(mineSide?' · '+(f.neutral?'NEUTRAL':mineSide===(f.home||f.a)?'HOME':'AWAY'):''))}),
f.derby?h('small','mg-fx-dby',null,[icon('flame'),h('span',null,{text:upper(f.derby)})]):null]),
h('span','mg-fx-r',null,w?[resChip(w)]:res?[h('small','mg-fx-rt',{text:res.winner?upper((teamOf(res.winner).shortName||''))+' WON':res.drawn?'DRAWN':res.tied?'TIED':'N/R'})]
:f.key===nextKey?[h('b','mg-fx-next',{text:'NEXT'})]:[h('small','mg-fx-rt',{text:'TBC'})])
]);
};
var body=[list.length?lazyList('ol','mg-fxlist',list,make,24,10):K.empty('No fixtures yet.','calendar')];
var sub=K.segmented([{id:'mine',label:'MINE'},{id:'all',label:'EVERYONE'}],ui.mine?'mine':'all',function(v){ui.mine=v==='mine';refresh();},'Fixtures','pui-tabs');
var scr=panel({title:'FIXTURES',cls:'mg-panel--fx panel--wide',sub:sub,body:body,scrollKey:'fx-'+(ui.mine?'m':'a')});
scr.__mounted=function(fresh){
if(!fresh)return;
var nx=scr.querySelector('.mg-fx.is-next'),sc=scr.querySelector('.mg-body');
if(nx&&sc)sc.scrollTop=Math.max(0,nx.offsetTop-sc.clientHeight*0.3);
};
return scr;
};
function leagueTable(rows,fc,opts){

rows.forEach(function(r){if(r.zone)r.__cls='is-'+r.zone;});
var cols=[
{t:'TEAM',v:function(r){return h('span','mg-tt',null,[h('b','num',{text:String(r.pos)}),crestOf(r.ref,'mg-tt-badge'),h('span',null,{text:upper(r.short||r.name)}),
r.zone?h('span','mg-tt-zone mg-tt-zone--'+r.zone,{title:r.zone==='up'?'Goes up':'Goes down','aria-label':r.zone==='up'?'promotion place':'relegation place'},icon(r.zone)):null]);}},
{t:'P',k:'p'},{t:'W',k:'w'},{t:'L',k:'l'}
];


var anyTie=rows.some(function(r){return num(r.t,0)>0;});
if(fc)cols.push({t:'D',k:'d'});
else{
if(anyTie)cols.push({t:'T',title:'Tied',v:function(r){return num(r.t,0);}});
cols.push({t:'NR',title:'No result',v:function(r){return num(r.nr,0);}});
}
cols.push({t:'PTS',k:'pts',cls:'is-key'});
if(!fc)cols.push({t:'NRR',v:function(r){return(r.nrr>0?'+':'')+num(r.nrr,0).toFixed(2);}});
return K.table(cols,rows,{hi:function(r){return!!r.mine;},key:opts&&opts.key,compact:true,label:'Table'});
}


function leadersCard(m,c){
var L=safe(function(){return M().story?M().story.leaders(m,c.key,5):null;},null),W=SWd().lead||{};
if(!L)return null;
var list=function(rows,kind){
if(!rows.length)return h('p','mg-lead-none',{text:W.none||'No runs or wickets yet.'});
return h('ol','mg-lead-list',null,rows.map(function(r,i){
return h('li','mg-lead-row'+(r.mine?' is-mine':''),null,[K.tap('mg-lead-tap',{'data-fid':'lead-'+kind+'-'+i,'aria-label':(i+1)+'. '+r.name+', '+r.v+(kind==='runs'?' runs':' wickets')},[
h('b','mg-lead-pos num',{text:String(i+1)}),
h('span','mg-lead-txt',null,[fitName('mg-lead-n',upper(r.short||r.name)),h('small',null,{text:upper(r.teamShort||'')})]),
h('b','mg-lead-v num',{text:String(r.v)})
],function(){playerCard(r.id);})]);
}));
};
return card(W.title||'THE LEADERS',null,[
h('div','mg-lead',null,[
h('div','mg-lead-col',null,[h('small','mg-lead-k',{text:W.runs||'MOST RUNS'}),list(arr(L.runs),'runs')]),
h('div','mg-lead-col',null,[h('small','mg-lead-k',{text:W.wkts||'MOST WICKETS'}),list(arr(L.wkts),'wkts')])
]),
note(W.note||'','mg-note--quiet')
],'mg-card--leaders');
}


function roundLine(m,c){
var fx=safe(function(){return M().fixtures(m,{comp:c.key});},[]).filter(function(f){return!f.ko;}),weeks=[],by={};
fx.forEach(function(f){var w=num(f.week,0);if(!by[w]){by[w]=[];weeks.push(w);}by[w].push(f);});
if(weeks.length<2)return null;
weeks.sort(function(a,b){return a-b;});
for(var i=0;i<weeks.length;i++){
var R=by[weeks[i]],done=R.filter(function(f){return!!f.result;}).length;
if(done===R.length)continue;
var mine=R.filter(function(f){return f.mine&& !f.result;}).length;
return'ROUND '+(i+1)+' OF '+weeks.length+' · '+done+' OF '+R.length+' PLAYED'+(mine&&done?' · YOURS TO COME':'');
}
return'ALL '+weeks.length+' ROUNDS PLAYED';
}
var tbResizeOn=false;
BUILDERS.tables=function(d){
var m=mgr(),comps=safe(function(){return M().competitions(m);},[]),ui=S.ui.tb||(S.ui.tb={});

if(!comps.length)return panel({title:'LEAGUE',body:[K.empty('No competitions yet.','table')]});
if(!comps.some(function(c){return c.key===ui.key;})){var mine=comps.filter(function(c){return c.mine;})[0];ui.key=(d.comp&&comps.some(function(c){return c.key===d.comp;}))?d.comp:(mine||comps[0]).key;}
var c=comps.filter(function(x){return x.key===ui.key;})[0],tb=safe(function(){return M().table(m,c.key);},null),body=[];
body.push(h('div','mg-tb-head',null,[K.lowerThird(c.compId==='tpl'?'franchise':c.type==='league'?'domestic':'international',upper(c.name)),c.champion?pill([icon('trophy'),h('b',null,{text:upper(teamOf(c.champion).name)})],'mg-pill--gold'):null]));
var headN=1;
if(Array.isArray(tb)){


var rl=roundLine(m,c);
if(rl){body.push(h('p','mg-tb-round num',{text:rl}));headN=2;}
body.push(leagueTable(tb,c.compId==='fc',{key:c.key}));
var zoned=tb.some(function(r){return!!r.zone;}),dvOf=c.div;

body.push(note(c.compId==='fc'?(c.fcp?'A win is 6 points, or 7 by an innings or ten wickets. A draw is 3 for the side ahead on first innings, else 1.':'Twelve for a win, six for a tie, four for a draw. The four-day table ends on its points.')+(zoned?(dvOf===2?' The top side goes up to Division 1 of the four-day Championship.':' The bottom side goes down to Division 2 of the four-day Championship.'):'')

:c.compId==='tpl'?(c.playoff==='page'?'Two for a win. The top four make the playoffs: 1st v 2nd in Qualifier 1 (the winner to the final), 3rd v 4th in the Eliminator, then Qualifier 2.':'Two for a win. The top four play the semi-finals, the winners the final.')
:(c.playoff==='top3'?'Two for a win. First goes straight to the final; second plays third in the Eliminator for the other place.':'Two for a win. The top two meet in the final.')+(zoned?(dvOf===2?' The top side after the rounds goes up to Division 1.':' The bottom side after the rounds goes down to Division 2.'):'')));
var kos=safe(function(){return M().fixtures(m,{comp:c.key});},[]).filter(function(f){return f.ko;});
var KOW={final:'FINAL',semi:'SEMI',q1:'Q1',elim:'ELIM',q2:'Q2',qf:'QF'};
if(kos.length)body.push(card(c.playoff?'THE PLAYOFFS':'THE KNOCKOUTS',null,[h('ol','mg-fxlist',null,kos.map(function(f){
var r=f.result;
return h('li','mg-fx'+(r?' is-done':''),null,[h('span','mg-fx-w num',{text:KOW[f.ko]||'KO'}),crestOf(f.a,'mg-fx-badge'),
h('span','mg-fx-txt',null,[h('b',null,{text:upper(teamOf(f.a).shortName||f.aName)+' v '+upper(teamOf(f.b).shortName||f.bName)}),h('small',null,{text:r?upper(r.text||''):'WEEK '+f.week})])]);
}))]));
}else if(tb&&tb.groups){
tb.groups.forEach(function(g){
body.push(card(upper(g.label||g.key),null,[K.table([
{t:'TEAM',v:function(r){return h('span','mg-tt',null,[h('b','num',{text:String(r.rank||'')}),r.ref?crestOf(r.ref,'mg-tt-badge'):null,h('span',null,{text:upper(r.short||r.name||'')})]);}},
{t:'P',k:'p'},{t:'W',k:'w'},{t:'L',k:'l'},{t:'PTS',k:'pts',cls:'is-key'},{t:'NRR',v:function(r){return(r.nrr>0?'+':'')+num(r.nrr,0).toFixed(2);}}
],g.rows,{hi:function(r){return!!r.you;},key:'g-'+g.key,compact:true})]));
});
(tb.knockouts||[]).forEach(function(k){
body.push(card(upper(k.label),null,[h('ol','mg-fxlist',null,k.matches.map(function(f){
return h('li','mg-fx'+(f.played?' is-done':''),null,[h('span','mg-fx-txt',null,[h('b',null,{text:upper(f.aShort||f.aName||'?')+' v '+upper(f.bShort||f.bName||'?')}),h('small',null,{text:f.played?upper(f.text):'WEEK '+(f.week||'')})])]);
}))]));
});
if(tb.done&&tb.championName)body.push(note('Champions: '+tb.championName+'.'));
}else if(tb&&tb.results){
var us=0,them=0,me='nat:'+m.nation;
tb.results.forEach(function(r){if(r.winner===me)us++;else if(r.winner)them++;});
body.push(h('div','mg-series',null,[crestOf(me,'mg-series-badge'),h('b','num',{text:us+' - '+them}),crestOf('nat:'+tb.opp,'mg-series-badge')]));
body.push(note(tb.results.length+' of '+tb.games+' played'+(tb.summary&&tb.summary.drawn?', '+tb.summary.drawn+' drawn':'')+'.'));
}else body.push(K.empty('This one hasn\u2019t started yet.','table'));
body.push(leadersCard(m,c));


var links=tabLinks([
{id:'world',ic:'world',t:'THE WORLD',sub:'RANKINGS\u00a0· AUCTION\u00a0· NEWS',go:function(){open('world',{});}},
MUI.historyOpen?{id:'history',fid:'tb-history',ic:'timeline',t:'HISTORY',sub:'EVERY SEASON',go:function(){MUI.historyOpen(null,'history');}}:null,
MUI.historyOpen?{id:'honours',fid:'tb-honours',ic:'trophy',t:'HONOURS BOARD',sub:'HUNDREDS\u00a0· FIVE-FORS',go:function(){MUI.historyOpen(null,'board');}}:null
],'The league\'s rooms');
var chips=K.chipRow(comps.map(function(x){return{id:x.key,label:compShort(x)};}),ui.key,function(k){ui.key=k;refresh();},'Competition');


var scr=panel({title:'LEAGUE',cls:'mg-panel--tables panel--wide',sub:chips,cols:{a:body.slice(0,headN),b:body.slice(headN).concat([links])},scrollKey:'tb-'+ui.key});
var firstOfKey=ui.shown!==ui.key;
ui.shown=ui.key;
scr.__mounted=function(fresh){



if(typeof K.markChips==='function'){try{K.markChips(scr);}catch(eM){warn('tables chips',eM);}}
if(!tbResizeOn&&typeof K.markChips==='function'&&window.addEventListener){
tbResizeOn=true;
window.addEventListener('resize',function(){later(function(){if(S.screen==='tables'&&S.screenEl){try{K.markChips(S.screenEl);}catch(eR){}}},120);});
}
var on=fresh||firstOfKey?scr.querySelector('.pui-chips .pui-chipbtn.is-on'):null,cr=on?on.parentElement:null;
if(on&&cr&&cr.scrollWidth>cr.clientWidth+1){
var ca=on.getBoundingClientRect(),cb=cr.getBoundingClientRect();
if(ca.right>cb.right-36)cr.scrollLeft+=ca.right-cb.right+44;
else if(ca.left<cb.left)cr.scrollLeft-=cb.left-ca.left+12;
}
var row=fresh||firstOfKey?scr.querySelector('.pui-table tr.is-you'):null,sc=row?scrollerOf(row,scr):null;
if(!sc)return;
var rr=row.getBoundingClientRect(),sr=sc.getBoundingClientRect();
if(rr.bottom>sr.bottom-16)sc.scrollTop+=rr.bottom-sr.bottom+16+Math.min(40,sc.clientHeight*0.15);
};
return scr;
};

function scrollerOf(el,root){
for(var e=el.parentElement;e&&e!==root;e=e.parentElement){
var cs=getComputedStyle(e);
if((cs.overflowY==='auto'||cs.overflowY==='scroll')&&e.scrollHeight>e.clientHeight+1)return e;
}
return null;
}


var MKT_ROLES=[{id:'',label:'ALL'},{id:'batter',label:'BATTERS'},{id:'pace',label:'QUICKS'},{id:'spin',label:'SPINNERS'},{id:'allrounder_pace',label:'AR PACE'},{id:'allrounder_spin',label:'AR SPIN'}];
var MKT_AGE=[{id:0,label:'ANY AGE'},{id:23,label:'23 & UNDER'},{id:28,label:'28 & UNDER'}];
BUILDERS.signings=function(d){
var m=mgr(),dom=null;
postsOf(m).forEach(function(p){if(p.kind==='domestic')dom=p;});


var club=null;
postsOf(m).forEach(function(p){if(p.kind==='club')club=p;});
if(!dom&&club&&MUI.has('academy'))return panel({title:'SIGNINGS',body:[K.empty('A club does not sign players. Bring young ones up from the academy.','pen'),
K.btn('btn-primary btn-block',[h('span',null,{text:'TO THE ACADEMY'}),icon('next')],function(){open('academy',{});},{fid:'sign-academy'})]});
if(!dom)return panel({title:'SIGNINGS',body:[K.empty('Signings are a province\'s business. A franchise buys at the auction; a country picks.','pen')]});
var ui=S.ui.mkt||(S.ui.mkt={role:'',age:0});
var b=safe(function(){return M().board(m,dom.ref);},null)||{budget:{}},B=b.budget;
var list=safe(function(){return M().market(m,{ref:dom.ref,role:ui.role||undefined,maxAge:ui.age||undefined,n:40});},[]);
var head=h('div','mg-sumstrip mg-sumstrip--3',null,[kv('BANK',B.fundText||money(B.fund)),kv(WAGES_CAP,ofCap(B.wages,B.cap)),kv('WINDOW',num(B.signings,0)+'/'+num(B.signingsMax,3))]);
var make=function(r){
return h('li',null,squadRow(r,{noForm:false,extra:r.free?'FREE AGENT':upper(teamOf(r.from).shortName||r.fromName||''),right:h('span','mg-fee num',null,[h('b',null,{text:r.free?'FREE':r.feeText}),h('small',null,{text:r.wageText+'/S'})]),
card:{actions:function(){

if(typeof MUI.signActs==='function'){var sa=safe(function(){return MUI.signActs(m,dom,r);},null);if(sa)return sa;}
return[holdBtn('btn-primary btn-sm',[h('span',null,{text:r.free?'SIGN · WAGES ONLY':'SIGN · '+r.feeText})],function(){closeSheet(true);act('sign',r.id);},{fid:'pc-sign',hint:'HOLD TO SIGN',busy:'SIGNING\u2026',label:pronW('Sign {him}',r)})];}}}));
};
var body=[head,typeof MUI.signNote==='function'?safe(function(){return MUI.signNote(m,dom);},null):null,

typeof MUI.charterSignNote==='function'?safe(function(){return MUI.charterSignNote(m);},null):null,
note('The other provinces\' players and '+nationName(m.nation)+'\'s free agents. A free agent costs wages, no fee. A province keeps thirteen.'),
K.chipRow(MKT_ROLES,ui.role,function(v){ui.role=v;refresh();},'Role'),K.chipRow(MKT_AGE,ui.age,function(v){ui.age=Number(v);refresh();},'Age'),
list.length?lazyList('ol','mg-rows mg-mkt',list,make,14,8):K.empty('No players match.','pen')];

return panel({title:'SIGNINGS',cls:'mg-panel--mkt panel--wide',cols:{a:body.slice(0,6),b:body.slice(6)},scrollKey:'mkt'});
};
BUILDERS.academy=function(d){
var m=mgr(),y=safe(function(){return M().youth(m);},{season:0,intake:[]});
var dom=postsOf(m).filter(function(p){return p.kind==='domestic';})[0];
var rows=arr(y.intake).map(function(r){
return h('li','mg-yrow'+(r.signed?' is-signed':''),null,[
h('div','mg-yrow-top',null,[ovrBox(r.ovr),h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,nameEl('span',null,upper(r.name))),h('small','mg-prow-m',{text:marks(roleAb(r)+' · AGE '+r.age+(r.role!=='batter'?' · '+styleWord(r):''))})]),starsEl(r.stars)]),
h('p','mg-yrow-line',{text:'"'+r.line+'"'}),
h('div','mg-yrow-acts',null,[K.btn('btn-ghost btn-sm',pronW('{HIS} CARD',r),function(){playerCard(r.id);},{fid:'y-card-'+r.id}),
r.signed?h('b','mg-yrow-done',{text:'SIGNED'}):dom?primary(K.btn('btn-primary btn-sm',[h('span',null,{text:'SIGN'}),icon('pen')],function(){act('signYouth',r.id);},{fid:'y-sign-'+r.id})):null])
]);
});
var body=[note('The scouts bring four of '+nationName(m.nation)+'\'s best youngsters each season. A youth contract runs three seasons on a youth wage. The board likes a debut at 21 or under.'),
rows.length?h('ol','mg-yrows',null,rows):K.empty('No prospects this season. New ones arrive at the season\u2019s end.','academy')];
return panel({title:'ACADEMY',cls:'mg-panel--academy',body:body,scrollKey:'academy',right:pill([h('small',null,{text:'SEASON '}),h('b','num',{text:String(y.season||m.season)})])});
};




function voteCard(m,p,b){
var V=(b&&b.vote)||(p&&p.board&&p.board.vote)||null;
if(!V||V.season!==m.season)return null;
var done=V.done,left=num(V.left,0),pts=num(V.pts,0);
var line=done==='survived'?'Survived. The chairman shook your hand, firmly, and said nothing at all.'
:done==='failed'?'The board has made its decision. The parking space is being measured for someone else.'
:'The board has every confidence in you. It has said so in public, which is never a good sign.';
return card('THE VOTE OF CONFIDENCE',done?h('b','mg-verdict mg-verdict--'+(done==='survived'?'extend':'sacked'),{text:done==='survived'?'SURVIVED':'FAILED'}):null,[
h('p','mg-board-line',{text:line}),
done?null:h('div','mg-sumstrip mg-sumstrip--3',null,[kv('NEEDED','2 WINS'),kv('SO FAR',String(pts)),kv('MATCHES LEFT',String(left))]),
done?null:note('The next four matches decide it: two wins (in Tests, one win or two draws).','mg-note--warn')
],'mg-card--vote');
}
BUILDERS.board=function(d){
var m=mgr(),ps=postsOf(m);
if(!ps.length)return panel({title:'THE BOARD',body:[K.empty('No job right now.','board')]});
var p=curPost(m,d),b=safe(function(){return M().board(m,p.ref);},null);
if(!b)return panel({title:'THE BOARD',body:[K.empty('Something went wrong opening this screen. Go back and try again.','board')]});
var objs=arr(b.objectives).map(function(o){
var st=o.status==='met'?'met':o.status==='failed'?'failed':'open';
return h('li','mg-obj mg-obj--'+st,null,[h('span','mg-obj-ic',null,icon(st==='met'?'check':st==='failed'?'close':'pin')),h('span',null,{text:o.text}),
h('small','mg-obj-w',{text:st==='open'?(o.weight>=1?'MATTERS MOST':o.weight<0.5?'A BONUS':''):st==='met'?'MET':'MISSED'})]);
});
var B=b.budget||{};
var body=[postChips(m,p),
h('div','mg-board-top',null,[crestOf(p.ref,'mg-board-badge'),h('span',null,[h('b',null,{text:upper(b.team)}),h('small',null,[h('span',null,{text:'CHAIRMAN '}),nameEl('span',null,upper(b.chairman))])])]),
card('CONFIDENCE',h('b','num',{text:Math.round(b.confidence)+'/100'}),[
meter(b.confidence/100,'mg-conf mg-conf--big mg-conf--'+(b.confidence<35?'low':b.confidence>=70?'high':'mid'),'Board confidence'),
h('p','mg-board-line',{text:b.statement||''}),
b.confidence<35?note('Below 35 the board wants to see you. Below 25 at a season\'s end, the job goes (12 in your first season there).','mg-note--warn'):null
]),
voteCard(m,p,b),
barCard(b),
typeof MUI.aheadLink==='function'?safe(function(){return MUI.aheadLink(m,p);},null):null,

b.loyalty?card('YOUR SPELL',h('b','num',{text:b.loyalty.spell+' '+plural(b.loyalty.spell,'SEASON')}),[
h('div','mg-sumstrip mg-sumstrip--3',null,[kv('THE FANS',b.loyalty.fansWord),kv('TRUST','+'+Math.round(b.loyalty.trust*100)+'% SPONSOR'),kv('SEASON TICKETS',b.loyalty.gate?b.loyalty.gateText:'\u2014')]),
b.loyalty.stand?h('p','mg-rev-moved mg-rev-moved--stand',null,[icon('star'),h('b',null,{text:upper(b.loyalty.stand.name)})]):null,
note('Stay and it grows: a twentieth more from the sponsor each season, a four-season deal from the third, a stand after five with two honours, and a board slower to sack.','mg-note--quiet')
]):null,
ps.length>1?note('You hold '+ps.length+' jobs. At the season\'s end this board marks you down'+(b.attention&&num(b.attention.cost,0)?' '+(Math.round(num(b.attention.cost,0)*10)/10)+' confidence':'')+' for divided attention; a job on AUTO costs half. (MY CAREER, JOBS.)','mg-note--warn'):null,
card('THE OBJECTIVES',null,[objs.length?h('ul','mg-objs',null,objs):note('No objectives yet.')]),
card('THE CONTRACT',null,[h('div','mg-sumstrip',null,[kv('UNTIL','SEASON '+b.until),kv('SALARY',b.salaryText||money(b.salary))]),
p.kind!=='national'?h('div','mg-sumstrip',null,[kv(p.kind==='franchise'?'PURSE':'WAGE CAP',B.capText||money(B.cap)),kv(p.kind==='franchise'?'BOOK':'WAGES',B.wagesText||money(B.wages)),
p.kind==='domestic'?kv('BANK',B.fundText||money(B.fund)):null]):null])
];

return panel({title:'THE BOARD',cls:'mg-panel--board',cols:{a:body.slice(0,5),b:body.slice(5)},scrollKey:'board-'+p.ref});
};


function barCard(b){
var B=b&&b.bar;
if(!B|| !(b.kind==='domestic'||b.kind==='club'))return null;
var pips=h('span','mg-bar-pips',{role:'img','aria-label':'Expectation '+Math.floor(num(B.level,0))+' of '+num(B.max,4)});
for(var i=0;i<num(B.max,4);i++)pips.appendChild(h('i',i<Math.floor(num(B.level,0))?'is-on':''));
return card('WHAT THEY EXPECT',h('b',null,{text:B.word||''}),[pips,B.line?h('p','mg-board-line',{text:B.line}):null,
Math.floor(num(B.level,0))?note('Win, and the bar rises. A missed objective now costs more, and the board forgets good seasons faster.','mg-note--quiet'):null]);
}
var NEWS_IC={charter:'pen',result:'stats',signing:'pen',release:'down',youth:'academy',arrival:'up',retire:'cap',debut:'cap',champions:'trophy',sacked:'close',hired:'contract',
warning:'board',extend:'contract',offer:'contract',season:'calendar',welcome:'letter',auction:'gavel',world:'globe',expiring:'contract',

promoted:'up',relegated:'down',fans:'star',stayed:'contract',followed:'up',injury:'plus',fit:'check',unhappy:'mic',morale:'mic',training:'train',

derby:'flame',press:'mic',war:'pen',poach:'mic',

decision:'pin',beat:'calendar',

target:'pin',summer:'calendar',record:'medal',

rival:'mic',moment:'squad'};

function mailSeg(cur){
return K.segmented([{id:'inbox',label:'INBOX'},{id:'feed',label:'THE FEED'}],cur,function(v){
show(v,{},tabRoot(S.screen)?{root:true,nav:'fade'}:{replace:true,nav:'fade'});
},'Mail','pui-tabs');
}
BUILDERS.inbox=function(d){
var m=mgr(),list=safe(function(){return M().news(m,{limit:80});},[]);


var make=function(n){
var li=h('li','mg-news mg-news--open'+(n.k?' mg-news--'+String(n.k).replace(/[^a-z0-9_-]/gi,''):'')+(n.read||num(n.s,0)<num(m&&m.season,0)?'':' is-new'));
li.appendChild(K.tap('mg-news-open tx-press',{'data-fid':'news-open-'+String(n.id||'').replace(/[^a-z0-9_-]/gi,'')},[h('span','mg-news-ic',null,icon(NEWS_IC[n.k]||'news')),
h('span','mg-news-txt',null,[h('span',null,{text:n.t}),h('small','num',{text:'SEASON '+n.s+' · '+weekWords(n.w)})]),
h('span','mg-news-chev',{'aria-hidden':'true'},icon('next'))],function(){li.classList.remove('is-new');newsSheet(n);}));
return li;
};

var scr=panel({title:'INBOX',cls:'mg-panel--inbox',scrollKey:'inbox',sub:mailSeg('inbox'),body:[decisionCard(m),typeof MUI.momentCard==='function'?safe(function(){return MUI.momentCard(m);},null):null,approachCard(m),asksCard(m),list.length?lazyList('ol','mg-newslist',list,make,16,10):K.empty('No messages yet.','inbox')]});


var upTo=0;
list.forEach(function(n){var s=parseInt(String(n&&n.id||'').slice(1),10);if(isFinite(s)&&s>upTo)upTo=s;});
scr.__mounted=function(){if(list.length)act('newsRead',upTo||undefined);};
return scr;
};

function newsSheet(n){
n=n||{};
var close=K.btn('btn-primary btn-block mg-newssheet-close','CLOSE',function(){closeSheet();},{fid:'news-close',back:true});
return sheet(h('div','mg-newssheet'+(n.k?' mg-news--'+String(n.k).replace(/[^a-z0-9_-]/gi,''):''),null,[
h('div','mg-newssheet-head',null,[h('span','mg-news-ic',null,icon(NEWS_IC[n.k]||'news')),h('small','num',{text:'SEASON '+n.s+' · '+weekWords(n.w)})]),
h('p','mg-newssheet-t',{text:n.t}),
close
]),{cls:'mg-sheet--news',label:'Message',key:'news'});
}
BUILDERS.feed=function(d){
var m=mgr(),list=safe(function(){return M().feed(m,{limit:60});},[]);
var make=function(p){
var v=p.voice||{};
return h('li','mg-post',{style:{'--vc':v.color||'#3FD0E8'}},[
h('span','mg-post-av',{text:str(v.name||'?').charAt(0).toUpperCase()}),
h('div','mg-post-body',null,[h('span','mg-post-who',null,[h('b',null,{text:v.name||''}),v.verified?icon('check','mg-post-v'):null,h('small',null,{text:v.handle||''})]),
h('p','mg-post-t',{text:p.text}),h('small','mg-post-m num',{text:marks(p.when+' · '+fmtInt(p.likes)+' LIKES')})])
]);
};
return panel({title:'THE FEED',cls:'mg-panel--feed',scrollKey:'feed',sub:mailSeg('feed'),body:[list.length?lazyList('ol','mg-posts',list,make,12,8):K.empty('No posts yet.','feed')]});
};


var VERDICT={keep:['KEPT ON','The board renews its faith, quietly.'],extend:['EXTENDED','A longer contract. The chairman said "continuity", twice.'],
warning:['WARNED','Kept, for now. The board would like to see results. It said so slowly.'],sacked:['SACKED','The job has gone. The parking space has gone with it.'],
left:['LEFT','You have left this job for another one.']};
BUILDERS.review=function(d){
var m=mgr(),r=d.review||(m&&m.review)||null;
if(!r)return panel({title:'THE SEASON',body:[K.empty('The review isn\u2019t ready yet.','board')]});

var body=[h('div','mg-rev-head',null,[h('b',null,{text:'SEASON '+r.season}),h('small',null,{text:m?'THE REVIEW · COACH '+upper(m.short||m.name):'THE REVIEW'})])];

if(MUI.storyCardRow&&m&&m.review===r){var scRow=safe(function(){return MUI.storyCardRow(m);},null);if(scRow)body.push(scRow);}


var achEl=TC.UI&&typeof TC.UI.achLine==='function'?safe(function(){return TC.UI.achLine(d);},null):null;
if(achEl)body.push(achEl);
arr(r.posts).forEach(function(p){

var vk=p.verdict==='extend'&&p.extended===false?'keep':p.verdict;
var gone=m&&m.review===r&&vk!=='sacked'&& !postsOf(m).some(function(x){return x.ref===p.ref;});
if(gone)vk='left';
var v=VERDICT[vk]||VERDICT.keep,rec=p.record||{},sr=p.seasonRecord||null;
var vLine=gone?v[1]:p.verdictLine||v[1];
var recT=function(q){return'W'+num(q.w,0)+' L'+num(q.l,0)+(q.d?' D'+q.d:'')+(q.t?' T'+q.t:'');};
body.push(card(upper(p.team),h('b','mg-verdict mg-verdict--'+vk,{text:v[0]}),[

p.moved?h('p','mg-rev-moved mg-rev-moved--'+p.moved,null,[icon(p.moved),h('b',null,{text:(p.moved==='up'?'PROMOTED TO DIVISION 1':'RELEGATED TO DIVISION 2')+' · T20'})]):null,
p.movedFc?h('p','mg-rev-moved mg-rev-moved--'+p.movedFc,null,[icon(p.movedFc),h('b',null,{text:(p.movedFc==='up'?'PROMOTED TO DIVISION 1':'RELEGATED TO DIVISION 2')+' · FOUR-DAY'})]):null,

arr(p.notUp).length?h('p','mg-rev-moved mg-rev-moved--note',null,[icon('trophy'),h('span',null,{text:p.notUp.map(function(q){
return'Champions, but not promoted'+(q.fc?' (four-day)':' (T20)')+'. Promotion goes to the top of the table after the league rounds: '+q.up.join(' and ')+'.';
}).join(' ')})]):null,

p.loyalty&&p.loyalty.stand?h('p','mg-rev-moved mg-rev-moved--stand',null,[icon('star'),h('b',null,{text:upper(p.loyalty.stand.name)})]):null,
h('p','mg-rev-line',{text:vLine}),
p.loyalty?h('p','mg-rev-fans',null,[h('small',null,{text:'THE FANS '}),h('b',null,{text:p.loyalty.fansWord}),
p.loyalty.fansWas!==p.loyalty.fansWord?h('small',null,{text:' · WERE '+p.loyalty.fansWas}):null]):null,

p.derby&&p.derby.rights?h('p','mg-rev-dby mg-rev-dby--'+p.derby.rights,null,[icon('flame'),h('b',null,{text:upper(p.derby.name)+(p.derby.held?' · NEXT SEASON':' · W'+num(p.derby.w,0)+' L'+num(p.derby.l,0)+(num(p.derby.d,0)?' D'+p.derby.d:''))}),
h('small',null,{text:'BRAGGING RIGHTS: '+((DWd().rights||{})[p.derby.rights]||upper(p.derby.rights))})]):null,
h('div','mg-sumstrip',null,[sr?kv('THIS SEASON',recT(sr)):null,kv(sr&&num(sr.m,0)===num(rec.m,0)?'RECORD':'AT THE CLUB',recT(rec)),
kv('CONFIDENCE',Math.round(p.before)+' \u2192 '+Math.round(p.after))]),
arr(p.finishes).length?h('ul','mg-finishes',null,p.finishes.map(function(f){return h('li',f.champion?'is-champ':'',null,[f.champion?icon('trophy'):null,h('span',null,{text:upper(f.name)}),h('b',null,{text:upper(f.text)})]);})):null,
arr(p.objectives).length?h('ul','mg-objs',null,p.objectives.map(function(o){var st=o.status==='met'?'met':'failed';return h('li','mg-obj mg-obj--'+st,null,[h('span','mg-obj-ic',null,icon(st==='met'?'check':'close')),h('span',null,{text:o.text})]);})):null,
h('p','mg-board-line',{text:p.statement||''})
],'mg-card--rev'));
});

var dvs=r.divisions,dfc=dvs&&dvs.fc?dvs.fc:{up:[],down:[]};
if(dvs&&(arr(dvs.up).length||arr(dvs.down).length||arr(dfc.up).length||arr(dfc.down).length)){
var mineRefs={};
postsOf(m).forEach(function(p){mineRefs[p.ref]=1;});
arr(dvs.mine).forEach(function(x){mineRefs[x.ref]=1;});



var rows=[],byKey={};
var add=function(list,way,fmt){
arr(list).forEach(function(x){
var k=x.ref+':'+way;
if(!byKey[k]){byKey[k]={x:x,way:way,fmts:[]};rows.push(byKey[k]);}
byKey[k].fmts.push(fmt);
});
};

add(dvs.up,'up','T20');add(dvs.down,'down','T20');add(dfc.up,'up','FOUR-DAY');add(dfc.down,'down','FOUR-DAY');
var mv=function(r0){
var x=r0.x,way=r0.way;
return h('li','mg-divmove mg-divmove--'+way+(mineRefs[x.ref]?' is-you':''),null,[icon(way,'mg-divmove-ic'),crestOf(x.ref,'mg-divmove-badge'),
h('span','mg-divmove-t',null,[h('b',null,{text:upper(x.team||'')}),h('small',null,{text:(way==='up'?'UP TO DIVISION 1':'DOWN TO DIVISION 2')+' · '+r0.fmts.join(' AND ')})])]);
};
var mineRows=rows.filter(function(r0){return!!mineRefs[r0.x.ref];}),restRows=rows.filter(function(r0){return!mineRefs[r0.x.ref];});
var dKids=[note(nationName(m.nation)+'\u2019s domestic T20 and four-day leagues.','mg-note--quiet')];
if(mineRows.length)dKids.push(h('ul','mg-divmoves',null,mineRows.map(mv)));
if(restRows.length){
var dOpen= !!d.divOpen;
dKids.push(K.tap('mg-sc-head mg-divmore',{'aria-expanded':dOpen?'true':'false','data-fid':'rev-divmore'},[h('b',null,{text:mineRows.length?'THE OTHER SIDES':'WHO WENT UP AND DOWN'}),
h('span','num',{text:String(restRows.length)}),icon(dOpen?'up':'down','mg-sc-arr')],function(){d.divOpen= !dOpen;refresh();}));
if(dOpen)dKids.push(h('ul','mg-divmoves',null,restRows.map(mv)));
}
body.push(card('THE DIVISIONS',null,dKids));
}

if(typeof MUI.charterReviewCard==='function'&&m&&m.review===r){var chc=safe(function(){return MUI.charterReviewCard(m,r);},null);if(chc)body.push(chc);}
if(arr(r.awards).length)body.push(card('AWARDS',null,r.awards.map(function(a){return h('div','mg-award',null,[icon('trophy'),h('span',null,[h('b',null,{text:upper(a.name)}),h('small',null,{text:upper(a.text||'')})])]);})));
if(arr(r.expiring).length){

var RX=typeof MUI.renewRow==='function'?MUI.renewRow:null;
body.push(card('CONTRACTS ENDING',h('span','num',{text:String(r.expiring.length)}),[note(RX?'Untouched, each renews at what he asks. NEGOTIATE to haggle. The ones marked for release go.':'Renewed by default at their new worth. The ones marked for release go. Tap to change your mind.'),
h('ol','mg-rows',null,r.expiring.map(function(x){
var row=safe(function(){return M().player(m,x.id);},null),rel= !!(row&&row.row&&row.row.contract&&row.row.contract.release);
var rx=RX?safe(function(){return RX(m,x,rel);},null):null;
return h('li','mg-xirow'+(rx?' mg-xirow--deal':''),null,[h('span','mg-row mg-xiplayer is-static',null,[h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,nameEl('span',null,upper(x.name||x.id))),h('small','mg-prow-m num',{text:rx&&rx.sub?rx.sub:money(x.wage)+' A SEASON'})])]),
h('span','mg-renew-acts',null,[rx?rx.btn:null,K.btn('btn-sm '+(rel?'btn-ghost':'btn-secondary')+' mg-renew',rel?'RELEASE':'RENEW',function(){
var res=safe(function(){return M().setContract(m,x.id,rel?'renew':'release');},null);
if(res&&res.ok)dirty();
refresh();
},{fid:'renew-'+x.id})])]);
}))]));
}
var offers=arr(m&&m.offers);
if(offers.length){
body.push(card('OFFERS',h('span','num',{text:String(offers.length)}),offers.map(function(o){

var PW=(MD().PROG||{}),CW=PW.call||{},BW=PW.bail||{};
var acts=o.call?[K.btn('btn-secondary btn-sm',CW.stay||'STAY WITH YOUR PEOPLE',function(){act('stayCall',o.id);},{fid:'off-stay-'+o.id}),
K.btn('btn-secondary btn-sm',CW.accept||'ACCEPT',function(){act('acceptOffer',o.id);},{fid:'off-yes-'+o.id})]
:[K.confirmBtn('btn-ghost btn-sm','DECLINE','TAP AGAIN',function(){act('declineOffer',o.id);},{fid:'off-no-'+o.id}),
primary(K.btn('btn-primary btn-sm',[h('span',null,{text:o.bailout?BW.take||'TAKE THE JOB':'ACCEPT'}),icon('contract')],function(){act('acceptOffer',o.id);},{fid:'off-yes-'+o.id}))];
var along=offerAlong(m,o);
return h('div','mg-offer'+(o.call?' mg-offer--call':o.bailout?' mg-offer--bail':''),{style:{'--kit':(teamOf(o.ref).kit||{}).shirt||'#1E3563'}},[
o.call||o.bailout?h('small','mg-offer-kick',{text:o.call?(CW.offerKick||'A BIGGER CLUB CALLED'):(BW.kicker||'THE PHONE RINGS')})
:along?h('small','mg-offer-kick '+(o.kind==='domestic'?'mg-offer-kick--instead':'mg-offer-kick--along'),{text:along}):null,
h('div','mg-offer-top',null,[crestOf(o.ref,'mg-offer-badge'),h('span',null,[h('b',null,{text:upper(o.team)}),h('small',null,{text:marks(POST_JOB[o.kind]+' · '+o.salaryText+' A SEASON · '+o.length+' '+plural(o.length,'SEASON'))})])]),
h('p','mg-offer-t',{text:o.call||o.bailout?o.text:'"'+o.text+'"'}),
h('div','mg-offer-acts',null,acts)
]);
})));
}
if(!postsOf(m).length&& !offers.length)body.push(note('No posts and no offers. THE MARKET has the vacancies.','mg-note--warn'));

var F1=FL();
if(F1&&typeof F1.nextOk==='function'&&postsOf(m).length&& !safe(function(){return F1.nextOk();},true))body.push(note(str(wasFree()?((MD().PROG||{}).trial||{}).note||'Your free season ends here.':((MD().PROG||{}).trial||{}).noteNext||'NEXT SEASON asks for {need} adverts or the one-time Manager Career.').replace(/\{need\}/g,String(mgAds())),'mg-note--warn mg-sc-note'));
var unemployed= !postsOf(m).length&&offers.some(function(o){return o.kind==='domestic'||o.kind==='club';});
var foot=[primary(K.btn('btn-primary btn-block',[h('span',null,{text:unemployed?'TAKE A JOB FIRST': !postsOf(m).length?'THE END':'NEXT SEASON'}),icon('next')],function(){act('nextSeason');},{fid:'rev-next',disabled:unemployed}))];
var scr=panel({title:'SEASON REVIEW',cls:'mg-panel--review panel--wide',body:body,foot:foot,scrollKey:'review'});
scr.__back=function(){act('home');return true;};
return scr;
};

function rolloverSheet(res,onClose){
var m=mgr(),gone=arr(res&&res.departures),came=arr(res&&res.arrivals);


var row=function(id,txt){
var v=safe(function(){return TC.World.player(id);},null),nm=v?v.name:id;
return h('li',null,K.tap('mg-roll',{'data-fid':'roll-'+id,'aria-label':nm+': '+txt.toLowerCase()+'. Open the card'},[h('b','tc-fit',null,nameEl('span',null,upper(nm))),h('small',null,{text:txt})],function(){
playerCard(id,{onClose:function(quiet){if(!quiet)rolloverSheet(res,onClose);}});
}));
};
sheet(h('div','mg-rollover',null,[sheetTitle('SEASON '+(res?res.season:m.season),'The world has turned over: a year older, some retired, some new.'),
gone.length?h('h4','mg-pc-h',{text:'LEFT'}):null,
gone.length?h('ul','mg-rolls',null,gone.map(function(g){return row(g.id,g.why==='retired'?'RETIRED':g.why==='released'?'RELEASED':'MOVED ON');})):null,
came.length?h('h4','mg-pc-h',{text:'ARRIVED'}):null,
came.length?h('ul','mg-rolls',null,came.map(function(a){return row(a.id,'AGE '+(a.age||'?'));})):null,
!gone.length&& !came.length?note('No one came or went.'):null,
res&&res.intake?note(res.intake+' new prospects in the academy.'):null,
primary(K.btn('btn-primary btn-block',[h('span',null,{text:'TO THE OFFICE'}),icon('next')],function(){closeSheet();},{fid:'roll-go'}))
]),{label:'The new season',key:'roll',onClose:onClose});
}


BUILDERS.world=function(d){
var m=mgr(),ui=S.ui.world||(S.ui.world={tab:'auction'});
if(d.tab&& !d.__tabSet){ui.tab=d.tab;d.__tabSet=true;}
var tabs=[{id:'auction',label:'THE AUCTION'},{id:'rankings',label:'RANKINGS'},{id:'news',label:'THE NEWS'}];
var body=[];
if(ui.tab==='auction'){
var r=safe(function(){return M().auction.results(m);},null);
if(!r)body.push(K.empty('No auction yet. It\u2019s in week 29, after the domestic T20 final.','gavel'));
else{
body.push(h('div','mg-sumstrip',null,[kv('SEASON',String(r.season)),kv('KIND',upper(r.kind)),kv('SOLD',String(r.sold)),kv('SPENT',r.spendText)]));

if(TC.AuctionNightUI)body.push(K.btn('btn-secondary btn-block mg-night-btn',[icon('gavel'),h('span',null,{text:'WATCH AUCTION NIGHT'})],function(){act('auctionNight',{});},{fid:'world-night',label:'Watch auction night'}));
body.push(card('THE DEAREST',null,[h('ol','mg-rows',null,arr(r.top).slice(0,10).map(function(x,i){
return h('li',null,h('div','mg-row mg-aucrow is-static',null,[h('b','mg-xi-n num',{text:String(i+1)}),h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,nameEl('span',null,upper(x.name))),h('small','mg-prow-m',{text:marks(upper(x.teamName||'')+' · '+upper(x.set||''))})]),h('b','mg-price num',{text:x.priceText})]));
}))]));
if(r.steal)body.push(card('THE STEAL',null,[h('p','mg-rev-line',null,[nameEl('b',null,upper(r.steal.name)),h('span',null,{text:' to the '+r.steal.teamName+' for '+r.steal.priceText+'. Quietly done.'})])]));
if(r.unsoldBig)body.push(card('UNSOLD',null,[h('p','mg-rev-line',null,[nameEl('b',null,upper(r.unsoldBig.name)),h('span',null,{text:pronW(': nobody raised a paddle. {He} took the long way out.',r.unsoldBig)})])]));
if(arr(r.mine).length)body.push(card('YOUR BUYS',null,[h('ol','mg-rows',null,r.mine.map(function(x){return h('li',null,h('div','mg-row mg-aucrow is-static',null,[h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,nameEl('span',null,upper(x.name))),h('small','mg-prow-m',{text:upper(x.set||'')})]),h('b','mg-price num',{text:x.priceText})]));}))]));
}
}else if(ui.tab==='rankings'){
var Wd=TC.World,fmts=[['T20I','T20I'],['ODI','ODI'],['TEST','TEST']];
if(!ui.rk)ui.rk='T20I';
var rk=safe(function(){return Wd.teamRankings(ui.rk);},[]);
body.push(K.chipRow(fmts.map(function(x){return{id:x[0],label:x[1]};}),ui.rk,function(v){ui.rk=v;refresh();},'Ranking format'));

body.push(rk.length?(K.teamRankList?K.teamRankList(rk.slice(0,16),m.nation,ui.rk==='TEST'):h('ol','pui-wranks mg-ranks',null,rk.slice(0,16).map(function(x){
return h('li','pui-wrank'+(x.code===m.nation?' is-you':''),null,h('div','pui-wrank-btn',null,[h('b','pui-wrank-n num',{text:String(x.rank)}),flag(x.code,'pui-wrank-flag'),h('span','pui-wrank-name',{text:upper(x.name)}),h('b','pui-wrank-pts num',{text:String(Math.round(x.rating))})]));
}))):K.empty('No rankings yet.','rank'));
}else{
var ns=safe(function(){return TC.World.news();},[]).slice(0,40);
body.push(ns.length?lazyList('ol','mg-newslist',ns,function(n){return h('li','mg-news',null,[h('span','mg-news-ic',null,icon('globe')),h('span','mg-news-txt',null,[h('span',null,{text:n.text}),h('small','num',{text:'SEASON '+n.season+' · '+weekWords(n.week)})])]);},14,10)
:K.empty('No news from the wider world yet.','globe'));
}
return panel({title:'THE WORLD',cls:'mg-panel--world panel--wide',sub:K.segmented(tabs,ui.tab,function(v){ui.tab=v;refresh();},'World','pui-tabs'),body:body,scrollKey:'world-'+ui.tab});
};


function sackMoment(s){
moment({id:'sack',cls:'mg-moment--sack',label:'Sacked',go:'PICK UP THE BOX',kids:[
h('div','mg-moment-stamp',{text:'RELIEVED'}),
h('h3','mg-moment-t',{text:upper(s&&s.team?s.team:'THE CLUB')}),
h('p','mg-moment-line',{text:(s&&s.line)||'The board has relieved you of your duties.'}),
h('p','mg-moment-sub',{text:'Your other posts carry on. If there are none, the phone will ring. It always does.'})
]});
}



function divisionMoment(x){
if(!x)return;
var up=x.moved==='up',fc=x.fmt==='fc',P=((MD().PROG||{})[(up?'up':'down')+(fc?'Fc':'')])||{};
var say=function(t){return str(t).replace(/\{team\}/g,x.team||'The side');};
moment({id:'div-'+(up?'up':'down')+(fc?'-fc':''),cls:'mg-moment--div mg-moment--'+(up?'promoted':'relegated'),label:(up?'Promoted':'Relegated')+(fc?' in the four-day game':''),go:'CARRY ON',kids:[
h('div','mg-moment-stamp',{text:P.stamp||(up?'PROMOTED':'RELEGATED')}),
P.fmt?h('div','mg-moment-eyebrow',{text:P.fmt}):null,
crestOf(x.ref,'mg-moment-badge'),
h('h3','mg-moment-t',{text:upper(x.team||'')}),
h('p','mg-moment-line',{text:say(P.line||(up?'{team} go up to Division 1.':'{team} go down to Division 2.'))}),
P.sub?h('p','mg-moment-sub',{text:P.sub}):null
]});
}




function choiceMoment(o){
return stagePush({id:o.id,screen:o.screen,run:function(done){
var closed=false,el,ax=null;
var close=function(fn){
if(closed)return;
closed=true;
if(ax){el.setAttribute('aria-hidden','true');ax.close();}
el.classList.remove('is-in');el.classList.add('is-leaving');
later(function(){removeEl(el);},K.reducedMotion()?0:240);
done();
if(typeof fn==='function'){try{fn();}catch(e){warn('choice',e);}}
};
var acts=(o.acts||[]).map(function(a){return K.btn((a.cls||'btn-secondary')+' mg-choice-b',[h('span',null,{text:a.text})],function(){close(a.run);},{fid:a.fid});});
el=h('div','mg-moment mg-moment--choice '+(o.cls||''),{role:'dialog','aria-modal':'true','aria-label':o.label||'A choice'},[
h('div','mg-moment-scrim'),
h('div','mg-moment-card',null,(o.kids||[]).concat([h('div','mg-choice-acts',null,acts)]))
]);
S.top.appendChild(el);
void el.offsetWidth;
el.classList.add('is-in');
ax=a11yDialog(el,el);
this.skip=function(){close(null);return true;};
this.cancel=function(){if(!closed){closed=true;if(ax)ax.close();removeEl(el);done();}};
}});
}



function phoneMoment(o,then){
var P=((MD().PROG||{}).phone)||{};
choiceMoment({id:o.id,cls:'mg-moment--phone '+(o.cls||''),label:'The phone rings',kids:[
h('div','mg-moment-eyebrow',{text:o.kicker||P.kicker||'THE PHONE RINGS'}),
h('div','mg-phone',{'aria-hidden':'true'},[
h('i','mg-phone-ring mg-phone-ring--l'),h('i','mg-phone-ring mg-phone-ring--r'),
h('div','mg-phone-body',null,[h('span','mg-phone-ear'),
h('div','mg-phone-screen',null,[crestOf(o.ref,'mg-phone-badge'),h('b','mg-phone-name',{text:upper(o.team||'')}),h('small','mg-phone-calling',{text:P.calling||'CALLING\u2026'})]),
h('span','mg-phone-home')])
]),
h('p','mg-moment-line mg-phone-line',{text:o.line||''})
],acts:[{text:P.answer||'ANSWER',fid:'phone-answer',cls:'btn-primary',run:function(){if(then)then();}}]});
}
function phoneSay(list,vars,seed){
var L=Array.isArray(list)?list:list?[list]:[];
if(!L.length)return'';
var s=String(seed),hs=0;
for(var i=0;i<s.length;i++)hs=(hs*31+s.charCodeAt(i))|0;
var t=L[Math.abs(hs)%L.length];
return str(t).replace(/\{(\w+)\}/g,function(all,k){return vars[k]!==undefined?String(vars[k]):all;});
}


function callMoment(o){
if(!o)return;
var W=((MD().PROG||{}).call)||{};
phoneMoment({id:'call-phone',ref:o.ref,team:o.team,cls:'mg-moment--callphone',kicker:(W.kicker||'THE PHONE RINGS')+(W.why&&W.why[o.why]?' · '+W.why[o.why]:''),
line:phoneSay(W.ring,{big:o.team||''},'ring:'+o.id)},function(){callOffer(o);});
}
function callOffer(o){
var m=mgr(),W=((MD().PROG||{}).call)||{},from=null;
postsOf(m).forEach(function(p){if(p.ref===o.from)from=p;});
var b=from?safe(function(){return M().board(m,from.ref);},null):null,L=b&&b.loyalty;
var names=arr(o.followers).map(function(id){var v=safe(function(){return TC.World.player(id);},null);return v?v.name:null;}).filter(Boolean);
choiceMoment({id:'call',cls:'mg-moment--call',label:'The offer',kids:[
h('div','mg-moment-eyebrow',{text:(W.offer||'THE OFFER')+(W.why&&W.why[o.why]?' · '+W.why[o.why]:'')}),
crestOf(o.ref,'mg-moment-badge'),
h('h3','mg-moment-t',{text:upper(o.team||'')}),
h('p','mg-moment-line',{text:o.text||''}),
o.quote?h('p','mg-moment-line mg-call-quote',{text:o.quote}):null,
h('p','mg-moment-sub num',{text:marks('SALARY '+(o.salaryText||'')+' · FUND '+(o.fundText||'')+' · '+num(o.length,3)+' '+plural(num(o.length,3),'SEASON'))}),
h('div','mg-call-people',null,[h('small',null,{text:W.people||'YOUR PEOPLE'}),
h('b',null,{text:marks(upper(o.fromTeam||(from?from.name:''))+(L?' · '+L.spell+' '+plural(L.spell,'SEASON')+' · '+L.fansWord:''))})]),
h('div','mg-call-people',null,[h('small',null,{text:W.follow||'WHO WOULD COME WITH YOU'}),
names.length?h('b',null,{text:upper(names.join(' · '))}):h('span',null,{text:W.none||'Nobody would follow.'})])
],acts:[
{text:W.accept||'ACCEPT',fid:'call-accept',cls:'btn-secondary',run:function(){act('acceptOffer',o.id);}},
{text:W.stay||'STAY WITH YOUR PEOPLE',fid:'call-stay',cls:'btn-secondary',run:function(){act('stayCall',o.id);}}
]});
}


function bailMoment(o){
if(!o)return;
var W=((MD().PROG||{}).bail)||{};
phoneMoment({id:'bail-phone',ref:o.ref,team:o.team,cls:'mg-moment--bailphone',kicker:W.kicker||'THE PHONE RINGS',line:phoneSay(W.ring,{team:o.team||''},'ring:'+o.id)},
function(){bailOffer(o);});
}
function bailOffer(o){
var W=((MD().PROG||{}).bail)||{};
choiceMoment({id:'bail',cls:'mg-moment--bail',label:'The offer',kids:[
h('div','mg-moment-eyebrow',{text:W.offer||'THE OFFER'}),
crestOf(o.ref,'mg-moment-badge'),
h('h3','mg-moment-t',{text:upper(o.team||'')}),
h('p','mg-moment-line',{text:o.text||''}),
h('p','mg-moment-sub num',{text:marks('SALARY '+(o.salaryText||'')+' · FUND '+(o.fundText||'')+' · '+num(o.length,2)+' '+plural(num(o.length,2),'SEASON'))}),
W.sub?h('p','mg-moment-sub',{text:W.sub}):null
],acts:[
{text:W.take||'TAKE THE JOB',fid:'bail-take',cls:'btn-primary',run:function(){act('acceptOffer',o.id);}},
{text:W.market||'THE MARKET',fid:'bail-market',cls:'btn-secondary',run:function(){if(MUI.has('career'))open('career',{tab:'market'});}}
]});
}


function standMoment(s){
if(!s)return;
var W=((MD().PROG||{}).stand)||{};
moment({id:'stand',cls:'mg-moment--stand',label:'A stand in your name',go:'CARRY ON',kids:[
h('div','mg-moment-eyebrow',{text:W.kicker||'A STAND IN YOUR NAME'}),
crestOf(s.ref,'mg-moment-badge'),
h('h3','mg-moment-t',{text:upper(s.name||'')}),
h('p','mg-moment-line',{text:str(W.line||'{team} have named a stand after you.').replace(/\{team\}/g,s.team||'The club')})
]});
}


function mgAds(){var S0=TC.Store;return S0&&S0.MGR_ADS>0?S0.MGR_ADS:3;}




function wasFree(){
var F0=FL(),ac=F0&&typeof F0.access==='function'?safe(function(){return F0.access();},null):null;
var m=F0&&typeof F0.mgr==='function'?safe(function(){return F0.mgr();},null):null;
if(!ac|| !m|| !m.id)return false;
var s0=m.s0>1?Math.floor(m.s0):1;
return ac.career===m.id&&ac.season===Math.max(1,(m.season||1)-s0+1);
}


function seasonCompleteMoment(st,o){
o=o||{};
var W=((MD().PROG||{}).trial)||{},rec=(st&&st.record)||{};
var say=function(t){return str(t).replace(/\{n\}/g,st?String(st.season):'').replace(/\{team\}/g,st?st.team:'your club').replace(/\{need\}/g,String(mgAds()));};
var fact=function(k,v){return h('li','mg-sc-fact',null,[h('small',null,{text:k}),h('b','num',null,v)]);};

var scName=function(r){var n=upper(str(r&&r.name));return n.length>13?upper(initialName(r)):n;};
var facts=st?[fact('RECORD',[h('span',null,{text:'W'+num(rec.w,0)+' L'+num(rec.l,0)+(rec.d?' D'+rec.d:'')+(rec.t?' T'+rec.t:'')})]),
st.topBat?fact('RUNS',[nameEl('span',null,scName(st.topBat)),h('span',null,{text:' '+st.topBat.runs})]):null,
st.topBowl?fact('WICKETS',[nameEl('span',null,scName(st.topBowl)),h('span',null,{text:' '+st.topBowl.wkts})]):null].filter(Boolean):[];
choiceMoment({id:'season-complete',cls:'mg-moment--complete',label:'Season complete',kids:[

wasFree()?h('div','mg-moment-eyebrow',{text:W.kicker||'THE FREE SEASON'}):null,
st?crestOf(st.ref,'mg-moment-badge'):null,
h('h3','mg-moment-t',{text:say(W.title||'SEASON {n} COMPLETE')}),
st?h('p','mg-moment-team',{text:marks(upper(st.team)+(arr(st.finishes)[0]?' · '+upper(st.finishes[0]):''))}):null,
facts.length?h('ul','mg-sc-facts',null,facts):null,
st&&arr(st.lines).length?h('p','mg-moment-line mg-sc-story',{text:st.lines.join(' ')}):null,
st&&st.next?h('p','mg-moment-sub',{text:upper(st.next)}):null,
h('p','mg-moment-line mg-sc-ask',{text:say(W.ask||'To carry on, watch {need} adverts or buy the Manager Career.')})
],acts:[
{text:W.buy||'CONTINUE YOUR CLUB',fid:'sc-buy',cls:'btn-primary',run:o.onBuy},
{text:W.later||'NOT NOW',fid:'sc-later',cls:'btn-secondary',run:o.onLater}
]});
}


MUI.seasonCompleteMoment=seasonCompleteMoment;
MUI.standMoment=standMoment;
MUI.choiceMoment=choiceMoment;
MUI.callMoment=callMoment;
MUI.bailMoment=bailMoment;
MUI.divisionMoment=divisionMoment;
MUI.init=init;
MUI.show=show;
MUI.open=open;
MUI.back=back;
MUI.hide=hide;
MUI.refresh=refresh;

MUI.update=function(data){if(S.screen==='none')return;if(data)S.data=data;refresh();};
MUI.current=function(){return S.screen;};

MUI.tab=goTab;
MUI.currentTab=function(){return S.inited&&tabRoot(S.screen)?TAB_OF[S.screen]:null;};
MUI.tabs=function(){return TABS.map(function(t){return{id:t.id,label:t.label,screen:t.screen};});};
MUI.isOpen=function(){return S.inited&&S.screen!=='none';};
MUI.isVisible=function(){return S.inited&&(S.screen!=='none'&& !S.hidden|| !!S.sheet|| !!ST.cur|| !!S.busy);};
MUI.setHidden=setHidden;
MUI.define=function(name,builder,label,root){if(typeof builder!=='function')return false;BUILDERS[name]=builder;if(label)LABELS[name]=label;if(root)ROOTS[name]=1;return true;};
MUI.has=function(name){return typeof BUILDERS[name]==='function';};
MUI.toast=toast;
MUI.dropToasts=dropToasts;
MUI.sheet=sheet;
MUI.closeSheet=closeSheet;
MUI.sheetOpen=function(){return!!S.sheet;};
MUI.stage={push:stagePush,clear:stageClear,busy:function(){return!!(ST.cur||ST.q.length);},skip:stageSkip};
MUI.moment=moment;
MUI.sackMoment=sackMoment;
MUI.rolloverSheet=rolloverSheet;
MUI.busy=busy;
MUI.busySub=busySub;
MUI.isBusy=function(){return!!S.busy;};
MUI.playerCard=playerCard;
MUI.S=S;
MUI.fieldPhasesFor=fieldPhasesFor;
MUI.builder=function(name){return BUILDERS[name]||null;};
MUI.kit={
h:h,append:append,setText:setText,toggle:toggle,removeEl:removeEl,upper:upper,str:str,num:num,isNum:isNum,arr:arr,clamp:clamp,
fmtInt:fmtInt,plural:plural,marks:marks,later:later,raf:raf,sfx:sfx,nameEl:nameEl,fitName:fitName,pill:pill,
rowName:rowName,fitNames:fitNames,initialName:initialName,
M:M,MD:MD,FL:FL,mgr:mgr,safe:safe,act:act,dirty:dirty,money:money,ofCap:ofCap,WAGES_CAP:WAGES_CAP,ordinalUp:ordinalUp,roleOf:roleOf,roleAb:roleAb,roleBadge:roleBadge,roleRest:roleRest,styleWord:styleWord,
CAT_WORD:CAT_WORD,POST_WORD:POST_WORD,POST_JOB:POST_JOB,POST_LEVEL:POST_LEVEL,FK_WORD:FK_WORD,fmtWord:fmtWord,tier:tier,formBand:formBand,
aggShort:aggShort,aggLabel:aggLabel,aggNote:aggNote,AGG_CLS:AGG_CLS,icon:icon,ovrBox:ovrBox,starsEl:starsEl,formChip:formChip,aggChip:aggChip,injTag:injTag,moodFace:moodFace,
resChip:resChip,teamOf:teamOf,crestOf:crestOf,flag:flag,nationName:nationName,stamp:stamp,card:card,note:note,lbl:lbl,kv:kv,meter:meter,
holdBtn:holdBtn,busyBtn:busyBtn,primary:primary,vsBlock:vsBlock,lazyList:lazyList,panel:panel,topBar:topBar,sheetTitle:sheetTitle,
curPost:curPost,postsOf:postsOf,postChips:postChips,offerAlong:offerAlong,stakes:stakes,squadRow:function(r,o){return squadRow(r,o);},aggSheet:aggSheet,derbyPill:derbyPill,
open:open,show:show,refresh:refresh,back:back,toast:toast,sheet:sheet,closeSheet:closeSheet,moment:moment,playerCard:playerCard,
state:function(){return S;},K:K
};

TC.ManagerUI=MUI;
})(window.TC=window.TC||{});
